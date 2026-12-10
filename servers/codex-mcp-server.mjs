#!/usr/bin/env node
/**
 * dev-core-codex: Hardened, portable local stdio MCP server wrapping OpenAI Codex CLI (`codex exec`).
 * Zero external dependencies. Supports macOS, Linux, and Windows.
 */
import { spawn } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import readline from "node:readline";

const SERVER_INFO = { name: "dev-core-codex", version: "1.3.0" };
const DEFAULT_PROTOCOL_VERSION = "2025-03-26";
const SUPPORTED_PROTOCOL_VERSIONS = new Set(["2024-11-05", "2025-03-26", "2025-06-18"]);

const RAW_TIMEOUT = Number(process.env.DEV_CORE_CODEX_TIMEOUT_MS || 150_000);
const DEFAULT_TIMEOUT_MS = Number.isFinite(RAW_TIMEOUT)
  ? Math.max(5_000, Math.min(175_000, RAW_TIMEOUT))
  : 150_000;
const RAW_CONCURRENCY = Number(process.env.DEV_CORE_CODEX_MAX_CONCURRENT || 2);
const MAX_CONCURRENT = Number.isFinite(RAW_CONCURRENCY)
  ? Math.max(1, Math.min(8, Math.floor(RAW_CONCURRENCY)))
  : 2;
const MAX_QUEUE = 8;
const MAX_STDOUT_TAIL = 32_768;
const MAX_STDERR_BYTES = 16_384;
const MAX_OUTPUT_BYTES = 2 * 1024 * 1024;

const ALLOWED_SANDBOXES = new Set(["read-only", "workspace-write"]);
const ALLOWED_EFFORTS = new Set(["low", "medium", "high", "xhigh"]);
const SAFE_ID_RE = /^[a-zA-Z0-9_-]{4,128}$/;
const SAFE_MODEL_RE = /^[a-zA-Z0-9._:/-]{1,100}$/;

const activeRequests = new Map(); // requestIdKey -> { cancel: (reason) => void }
const threadLocks = new Map(); // threadId -> settled Promise
const threadWaitCounts = new Map(); // threadId -> pending waiter count
const threadMeta = new Map(); // threadId -> { sandbox, cwd }

let runningCount = 0;
const waitQueue = [];

const TOOLS = [
  {
    name: "codex",
    description:
      "Start a fresh local OpenAI Codex CLI session for system design, planning, cross-model code/OWASP review, root-cause debugging, or opt-in disjoint edits. Defaults to sandbox='read-only'.",
    inputSchema: {
      type: "object",
      properties: {
        prompt: {
          type: "string",
          description: "Self-contained task brief, verified context, constraints, and return format.",
        },
        cwd: {
          type: "string",
          description: "Absolute path to the workspace/project root directory.",
        },
        sandbox: {
          type: "string",
          enum: ["read-only", "workspace-write"],
          default: "read-only",
          description: "Sandbox mode. Default 'read-only'; use 'workspace-write' only when explicitly approved in a plan on disjoint files.",
        },
        model: {
          type: "string",
          description: "Optional Codex model override (omit to use ~/.codex/config.toml default).",
        },
        reasoning_effort: {
          type: "string",
          enum: ["low", "medium", "high", "xhigh"],
          description: "Optional reasoning effort override (use 'medium' for multi-file plans/audits; 'high' for narrow 1-5 file reviews/bugs).",
        },
        ephemeral: {
          type: "boolean",
          default: false,
          description: "If true, runs without persisting a local rollout file in ~/.codex/sessions.",
        },
      },
      required: ["prompt", "cwd"],
      additionalProperties: false,
    },
  },
  {
    name: "codex-reply",
    description:
      "Continue an existing local Codex CLI session using the threadId returned by a previous codex call.",
    inputSchema: {
      type: "object",
      properties: {
        threadId: {
          type: "string",
          description: "Session/thread ID returned by a prior codex tool call.",
        },
        prompt: {
          type: "string",
          description: "Follow-up prompt, review question, or next step.",
        },
        cwd: {
          type: "string",
          description: "Optional working directory for the resumed session.",
        },
        model: {
          type: "string",
          description: "Optional Codex model override.",
        },
        reasoning_effort: {
          type: "string",
          enum: ["low", "medium", "high", "xhigh"],
          description: "Optional reasoning effort override.",
        },
      },
      required: ["threadId", "prompt"],
      additionalProperties: false,
    },
  },
];

function sendMessage(msg) {
  process.stdout.write(`${JSON.stringify(msg)}\n`);
}

function sendResult(id, result) {
  sendMessage({ jsonrpc: "2.0", id, result });
}

function sendError(id, code, message) {
  sendMessage({ jsonrpc: "2.0", id, error: { code, message } });
}

function isExecutableFile(filePath) {
  try {
    const stat = fs.statSync(filePath);
    if (!stat.isFile()) return false;
    if (process.platform !== "win32") {
      fs.accessSync(filePath, fs.constants.X_OK);
    }
    return true;
  } catch {
    return false;
  }
}

function findInPath(names) {
  const pathEnv = process.env.PATH || "";
  const dirs = pathEnv.split(path.delimiter).filter(Boolean);
  for (const dir of dirs) {
    for (const name of names) {
      const candidate = path.join(dir, name);
      if (isExecutableFile(candidate)) return candidate;
    }
  }
  return null;
}

function listNvmCodexCandidates(home) {
  const nvmDir = path.join(home, ".nvm", "versions", "node");
  try {
    if (!fs.existsSync(nvmDir)) return [];
    return fs
      .readdirSync(nvmDir)
      .sort((a, b) => b.localeCompare(a, undefined, { numeric: true }))
      .map((ver) => path.join(nvmDir, ver, "bin", "codex"));
  } catch {
    return [];
  }
}

function resolveCodexBin() {
  const override = process.env.CODEX_BIN;
  if (override) {
    if (path.isAbsolute(override)) {
      if (isExecutableFile(override)) return override;
      throw new Error(`CODEX_BIN does not point to an executable file: ${override}`);
    }
    const foundOverride = findInPath([override]);
    if (foundOverride) return foundOverride;
    throw new Error(`CODEX_BIN "${override}" was not found on PATH.`);
  }

  const binNames = process.platform === "win32" ? ["codex.exe", "codex.cmd", "codex"] : ["codex"];
  const inPath = findInPath(binNames);
  if (inPath) return inPath;

  const home = os.homedir();
  const candidates =
    process.platform === "win32"
      ? [
          path.join(process.env.APPDATA || "", "npm", "codex.cmd"),
          path.join(process.env.LOCALAPPDATA || "", "Programs", "codex", "codex.exe"),
        ]
      : [
          "/opt/homebrew/bin/codex",
          "/usr/local/bin/codex",
          path.join(home, ".local", "bin", "codex"),
          path.join(home, ".npm-global", "bin", "codex"),
          path.join(home, ".volta", "bin", "codex"),
          path.join(home, ".fnm", "current", "bin", "codex"),
          ...listNvmCodexCandidates(home),
        ];

  for (const candidate of candidates) {
    if (candidate && isExecutableFile(candidate)) return candidate;
  }

  throw new Error(
    "Codex CLI not found. Install with `npm i -g @openai/codex` and run `codex login` (or set CODEX_BIN). Per dev-core fallback rules, continue without Codex."
  );
}

function buildChildEnv(codexBin) {
  const env = { ...process.env };
  const binDir = path.dirname(codexBin);
  const currentPath = env.PATH || "";
  const parts = currentPath.split(path.delimiter).filter(Boolean);
  if (binDir && !parts.includes(binDir)) {
    env.PATH = [binDir, ...parts].join(path.delimiter);
  }
  return env;
}

function validateDirectory(dirPath) {
  if (typeof dirPath !== "string" || !path.isAbsolute(dirPath)) {
    throw new Error("`cwd` must be an absolute directory path.");
  }
  let stat;
  try {
    stat = fs.statSync(dirPath);
  } catch {
    throw new Error(`Working directory does not exist: ${dirPath}`);
  }
  if (!stat.isDirectory()) {
    throw new Error(`Working directory is not a directory: ${dirPath}`);
  }
}

function killProcessTree(child) {
  if (!child || child.pid === undefined || child.killed) return;
  if (process.platform === "win32") {
    try {
      spawn("taskkill", ["/pid", String(child.pid), "/T", "/F"], { stdio: "ignore", shell: false });
    } catch {
      try {
        child.kill();
      } catch {}
    }
    return;
  }

  try {
    process.kill(-child.pid, "SIGTERM");
  } catch {
    try {
      child.kill("SIGTERM");
    } catch {}
  }
  const killTimer = setTimeout(() => {
    try {
      process.kill(-child.pid, "SIGKILL");
    } catch {
      try {
        child.kill("SIGKILL");
      } catch {}
    }
  }, 2_000);
  killTimer.unref();
}

function acquireSlot(requestKey) {
  if (runningCount < MAX_CONCURRENT) {
    runningCount += 1;
    return Promise.resolve();
  }
  if (waitQueue.length >= MAX_QUEUE) {
    return Promise.reject(
      new Error(`Codex server busy (max ${MAX_CONCURRENT} concurrent, queue limit ${MAX_QUEUE} reached). Retry shortly.`)
    );
  }
  return new Promise((resolve, reject) => {
    const entry = { resolve, reject, requestKey, cancelled: false };
    waitQueue.push(entry);
    if (requestKey !== null) {
      activeRequests.set(requestKey, {
        cancel(reason) {
          entry.cancelled = true;
          const idx = waitQueue.indexOf(entry);
          if (idx !== -1) waitQueue.splice(idx, 1);
          reject(new Error(reason));
        },
      });
    }
  });
}

function releaseSlot() {
  runningCount = Math.max(0, runningCount - 1);
  while (waitQueue.length > 0 && runningCount < MAX_CONCURRENT) {
    const next = waitQueue.shift();
    if (!next.cancelled) {
      runningCount += 1;
      next.resolve();
      return;
    }
  }
}

function withThreadLock(threadId, requestKey, fn) {
  const waiting = threadWaitCounts.get(threadId) || 0;
  if (waiting >= MAX_QUEUE) {
    return Promise.reject(
      new Error(`Thread "${threadId}" busy (max ${MAX_QUEUE} queued follow-ups reached).`)
    );
  }
  threadWaitCounts.set(threadId, waiting + 1);

  let cancelledReason = null;
  if (requestKey !== null) {
    activeRequests.set(requestKey, {
      cancel(reason) {
        cancelledReason = reason;
      },
    });
  }

  const prev = threadLocks.get(threadId) || Promise.resolve();
  const run = prev.then(() => {
    const nextCount = (threadWaitCounts.get(threadId) || 1) - 1;
    if (nextCount <= 0) threadWaitCounts.delete(threadId);
    else threadWaitCounts.set(threadId, nextCount);

    if (cancelledReason) {
      if (requestKey !== null) activeRequests.delete(requestKey);
      throw new Error(cancelledReason);
    }
    return fn();
  });

  // Never leave an unhandled rejection on the lock chain itself.
  const settledTail = run.then(
    () => undefined,
    () => undefined
  );
  threadLocks.set(threadId, settledTail);
  settledTail.then(() => {
    if (threadLocks.get(threadId) === settledTail) {
      threadLocks.delete(threadId);
    }
  });

  return run;
}

function resolveWindowsSpawn(codexBin, fullArgs) {
  if (process.platform !== "win32" || !/\.(cmd|bat)$/i.test(codexBin)) {
    return { cmd: codexBin, args: fullArgs };
  }
  // Avoid cmd.exe injection by resolving npm's JS entrypoint directly via Node (`shell: false`).
  const npmJs = path.join(path.dirname(codexBin), "node_modules", "@openai", "codex", "bin", "codex.js");
  if (fs.existsSync(npmJs)) {
    return { cmd: process.execPath, args: [npmJs, ...fullArgs] };
  }
  throw new Error(
    `Refusing unsafe cmd.exe invocation for "${codexBin}". Set CODEX_BIN to codex.exe or codex.js directly.`
  );
}

function runCodex(args, prompt, cwd, requestKey) {
  const codexBin = resolveCodexBin();
  const childEnv = buildChildEnv(codexBin);

  return new Promise((resolve, reject) => {
    const tmpFile = path.join(
      os.tmpdir(),
      `dev-core-codex-${Date.now()}-${crypto.randomBytes(6).toString("hex")}.txt`
    );
    const fullArgs = [...args, "-o", tmpFile, "-"];
    const { cmd: spawnCmd, args: spawnArgs } = resolveWindowsSpawn(codexBin, fullArgs);

    const child = spawn(spawnCmd, spawnArgs, {
      cwd,
      env: childEnv,
      shell: false,
      detached: process.platform !== "win32",
      stdio: ["pipe", "pipe", "pipe"],
    });

    let stdoutTail = "";
    let stderrBuf = "";
    let threadId = null;
    let lastAgentMessage = "";
    let settled = false;
    let cancelReason = null;

    const cleanupTmp = () => {
      try {
        fs.rmSync(tmpFile, { force: true });
      } catch {}
    };

    const finish = (fn, val) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      if (requestKey !== null) activeRequests.delete(requestKey);
      cleanupTmp();
      fn(val);
    };

    const cancel = (reason) => {
      if (settled) return;
      cancelReason = reason;
      killProcessTree(child);
    };

    if (requestKey !== null) {
      activeRequests.set(requestKey, { cancel });
    }

    const timer = setTimeout(() => {
      cancel(
        `Codex CLI timed out after ${Math.round(DEFAULT_TIMEOUT_MS / 1000)}s. Narrow the file scope or use reasoning_effort='medium'.`
      );
    }, DEFAULT_TIMEOUT_MS);
    timer.unref();

    const rlOut = readline.createInterface({ input: child.stdout });
    rlOut.on("line", (line) => {
      const trimmed = line.length > MAX_OUTPUT_BYTES ? line.slice(0, MAX_OUTPUT_BYTES) : line.trim();
      if (!trimmed) return;
      stdoutTail += `${trimmed}\n`;
      if (stdoutTail.length > MAX_STDOUT_TAIL) {
        stdoutTail = stdoutTail.slice(-MAX_STDOUT_TAIL);
      }
      try {
        const evt = JSON.parse(trimmed);
        if (evt && typeof evt === "object") {
          if (!threadId) {
            const candidate = evt.thread_id || evt.threadId || evt.session_id;
            if (typeof candidate === "string" && candidate.length > 0) {
              threadId = candidate;
            }
          }
          if (
            evt.type === "item.completed" &&
            evt.item?.type === "agent_message" &&
            typeof evt.item?.text === "string"
          ) {
            lastAgentMessage = evt.item.text.slice(0, MAX_OUTPUT_BYTES);
          }
        }
      } catch {
        // Non-JSON status lines are ignored; final message is read from -o tmpFile.
      }
    });

    child.stderr.on("data", (chunk) => {
      if (stderrBuf.length < MAX_STDERR_BYTES) {
        stderrBuf += chunk.toString("utf8").slice(0, MAX_STDERR_BYTES - stderrBuf.length);
      }
    });

    child.stdin.on("error", () => {
      // Ignore EPIPE when child exits before consuming stdin; close handler reports the exit code.
    });

    child.on("error", (err) => {
      finish(reject, new Error(`Failed to launch Codex CLI (${codexBin}): ${err.message}`));
    });

    child.on("close", (code, signal) => {
      if (cancelReason) {
        finish(reject, new Error(cancelReason));
        return;
      }

      let finalText = "";
      try {
        if (fs.existsSync(tmpFile)) {
          const stat = fs.statSync(tmpFile);
          if (stat.size <= MAX_OUTPUT_BYTES) {
            finalText = fs.readFileSync(tmpFile, "utf8").trim();
          } else {
            const fd = fs.openSync(tmpFile, "r");
            try {
              const buf = Buffer.alloc(MAX_OUTPUT_BYTES);
              const bytesRead = fs.readSync(fd, buf, 0, MAX_OUTPUT_BYTES, 0);
              finalText = `${buf.subarray(0, bytesRead).toString("utf8").trim()}\n...[truncated]`;
            } finally {
              fs.closeSync(fd);
            }
          }
        }
      } catch {}

      if (!finalText && lastAgentMessage) {
        finalText = lastAgentMessage.trim();
      }

      if (code !== 0) {
        const rawErr = stderrBuf.trim() || finalText || stdoutTail.slice(-1000).trim() || `signal ${signal}`;
        const authHint = /login|auth|unauthorized|token|credential/i.test(rawErr)
          ? " Run `codex login` in your terminal to authenticate."
          : "";
        finish(reject, new Error(`Codex CLI exited with code ${code}: ${rawErr}${authHint}`));
        return;
      }

      finish(resolve, { threadId, text: finalText || "(Codex completed with empty output)" });
    });

    child.stdin.write(prompt);
    child.stdin.end();
  });
}

async function handleToolCall(name, args, requestKey) {
  if (!args || typeof args !== "object" || Array.isArray(args)) {
    throw new Error("Tool `arguments` must be a JSON object.");
  }

  if (name === "codex") {
    const {
      prompt,
      cwd,
      sandbox = "read-only",
      model,
      reasoning_effort,
      ephemeral = false,
    } = args;

    if (typeof prompt !== "string" || !prompt.trim()) {
      throw new Error("`prompt` must be a non-empty string.");
    }
    validateDirectory(cwd);
    if (!ALLOWED_SANDBOXES.has(sandbox)) {
      throw new Error(`Invalid sandbox "${sandbox}". Allowed: read-only, workspace-write.`);
    }
    if (typeof ephemeral !== "boolean") {
      throw new Error("`ephemeral` must be a boolean.");
    }

    const cliArgs = ["exec", "--json", "--skip-git-repo-check", "-s", sandbox, "-C", cwd];
    if (ephemeral) cliArgs.push("--ephemeral");
    if (model !== undefined) {
      if (typeof model !== "string" || !SAFE_MODEL_RE.test(model)) {
        throw new Error("Invalid `model` format.");
      }
      cliArgs.push("-m", model);
    }
    if (reasoning_effort !== undefined) {
      if (!ALLOWED_EFFORTS.has(reasoning_effort)) {
        throw new Error("Invalid `reasoning_effort`. Allowed: low, medium, high, xhigh.");
      }
      cliArgs.push("-c", `model_reasoning_effort="${reasoning_effort}"`);
    }

    await acquireSlot(requestKey);
    try {
      const { threadId, text } = await runCodex(cliArgs, prompt, cwd, requestKey);
      if (threadId) {
        threadMeta.set(threadId, { sandbox, cwd });
      }
      const header = threadId ? `[threadId: ${threadId}]\n\n` : "";
      return { content: [{ type: "text", text: `${header}${text}` }] };
    } finally {
      releaseSlot();
    }
  }

  if (name === "codex-reply") {
    const { threadId, prompt, cwd, model, reasoning_effort } = args;
    if (typeof threadId !== "string" || !SAFE_ID_RE.test(threadId)) {
      throw new Error("Invalid `threadId` format.");
    }
    if (typeof prompt !== "string" || !prompt.trim()) {
      throw new Error("`prompt` must be a non-empty string.");
    }

    const saved = threadMeta.get(threadId);
    const runCwd = cwd || saved?.cwd || process.cwd();
    validateDirectory(runCwd);
    const enforcedSandbox = saved?.sandbox || "read-only";

    const cliArgs = [
      "exec",
      "resume",
      "--json",
      "--skip-git-repo-check",
      "-c",
      `sandbox_mode="${enforcedSandbox}"`,
    ];
    if (model !== undefined) {
      if (typeof model !== "string" || !SAFE_MODEL_RE.test(model)) {
        throw new Error("Invalid `model` format.");
      }
      cliArgs.push("-m", model);
    }
    if (reasoning_effort !== undefined) {
      if (!ALLOWED_EFFORTS.has(reasoning_effort)) {
        throw new Error("Invalid `reasoning_effort`. Allowed: low, medium, high, xhigh.");
      }
      cliArgs.push("-c", `model_reasoning_effort="${reasoning_effort}"`);
    }
    cliArgs.push(threadId);

    return withThreadLock(threadId, requestKey, async () => {
      await acquireSlot(requestKey);
      try {
        const { threadId: returnedId, text } = await runCodex(cliArgs, prompt, runCwd, requestKey);
        const activeId = returnedId || threadId;
        if (!threadMeta.has(activeId)) {
          threadMeta.set(activeId, { sandbox: enforcedSandbox, cwd: runCwd });
        }
        return { content: [{ type: "text", text: `[threadId: ${activeId}]\n\n${text}` }] };
      } finally {
        releaseSlot();
      }
    });
  }

  throw new Error(`Unknown tool: ${name}`);
}

function shutdownAll(reason, exitAfter = false) {
  const hadActive = activeRequests.size > 0;
  for (const [, handle] of activeRequests) {
    try {
      handle.cancel(reason);
    } catch {}
  }
  activeRequests.clear();
  if (exitAfter) {
    if (!hadActive) {
      process.exit(0);
    } else {
      // Keep timer referenced so delayed process-group SIGKILL fires before exit.
      setTimeout(() => process.exit(0), 2_200);
    }
  }
}

process.on("SIGINT", () => shutdownAll("Server shutting down (SIGINT).", true));
process.on("SIGTERM", () => shutdownAll("Server shutting down (SIGTERM).", true));

const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
rl.on("close", () => {
  shutdownAll("Client disconnected (stdin closed).", true);
});

rl.on("line", async (line) => {
  const trimmed = line.trim();
  if (!trimmed) return;

  let msg;
  try {
    msg = JSON.parse(trimmed);
  } catch {
    return;
  }

  if (msg === null || typeof msg !== "object" || Array.isArray(msg)) {
    return;
  }

  const { id, method, params } = msg;
  const isRequest = id !== undefined && id !== null;
  if (typeof method !== "string") {
    if (isRequest) sendError(id, -32600, "Invalid Request: missing string method.");
    return;
  }

  try {
    if (method === "initialize") {
      const requested = params?.protocolVersion;
      const protocolVersion =
        typeof requested === "string" && SUPPORTED_PROTOCOL_VERSIONS.has(requested)
          ? requested
          : DEFAULT_PROTOCOL_VERSION;
      if (isRequest) {
        sendResult(id, {
          protocolVersion,
          capabilities: { tools: {} },
          serverInfo: SERVER_INFO,
        });
      }
      return;
    }

    if (method === "notifications/initialized") {
      return;
    }

    if (method === "notifications/cancelled") {
      const targetId = params?.requestId;
      if (targetId !== undefined && targetId !== null) {
        const handle = activeRequests.get(String(targetId));
        if (handle) {
          handle.cancel(params?.reason || "Request cancelled by client.");
        }
      }
      return;
    }

    if (method === "ping") {
      if (isRequest) sendResult(id, {});
      return;
    }

    if (method === "tools/list") {
      if (isRequest) sendResult(id, { tools: TOOLS });
      return;
    }

    if (method === "tools/call") {
      if (!isRequest) return;
      const requestKey = String(id);
      try {
        const result = await handleToolCall(params?.name, params?.arguments, requestKey);
        sendResult(id, result);
      } catch (err) {
        sendResult(id, {
          isError: true,
          content: [{ type: "text", text: err instanceof Error ? err.message : String(err) }],
        });
      }
      return;
    }

    if (isRequest) {
      sendError(id, -32601, `Method not found: ${method}`);
    }
  } catch (err) {
    if (isRequest) {
      sendError(id, -32603, err instanceof Error ? err.message : String(err));
    }
  }
});
