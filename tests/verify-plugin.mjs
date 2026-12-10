import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import readline from "node:readline";
import test from "node:test";
import { fileURLToPath } from "node:url";

const PLUGIN_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SERVER_PATH = path.join(PLUGIN_ROOT, "servers", "codex-mcp-server.mjs");

function startMcpServer(extraEnv = {}) {
  const child = spawn(process.execPath, [SERVER_PATH], {
    cwd: PLUGIN_ROOT,
    env: { ...process.env, ...extraEnv },
    stdio: ["pipe", "pipe", "pipe"],
  });

  const pending = new Map();
  const rl = readline.createInterface({ input: child.stdout });
  rl.on("line", (line) => {
    const trimmed = line.trim();
    if (!trimmed) return;
    const msg = JSON.parse(trimmed);
    const key = String(msg.id);
    if (pending.has(key)) {
      const resolve = pending.get(key);
      pending.delete(key);
      resolve(msg);
    }
  });

  function sendRaw(rawLine) {
    child.stdin.write(`${rawLine}\n`);
  }

  function request(id, method, params = {}) {
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        pending.delete(String(id));
        reject(new Error(`Timed out waiting for response to id=${id} (${method})`));
      }, 10_000);
      pending.set(String(id), (msg) => {
        clearTimeout(timer);
        resolve(msg);
      });
      sendRaw(JSON.stringify({ jsonrpc: "2.0", id, method, params }));
    });
  }

  function close() {
    rl.close();
    child.stdin.end();
    child.kill("SIGTERM");
  }

  return { child, sendRaw, request, close };
}

test("Plugin hygiene: JSON, version sync, budgets, frontmatter, links, portability", () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(PLUGIN_ROOT, "plugin.json"), "utf8"));
  const mcpConfig = JSON.parse(fs.readFileSync(path.join(PLUGIN_ROOT, "mcp_config.json"), "utf8"));
  const serverSrc = fs.readFileSync(SERVER_PATH, "utf8");

  assert.equal(manifest.name, "dev-core");
  assert.match(serverSrc, new RegExp(`version:\\s*"${manifest.version.replace(/\./g, "\\.")}"`));
  assert.equal(mcpConfig.mcpServers["dev-core-codex"].command, "node");
  assert.deepEqual(mcpConfig.mcpServers["dev-core-codex"].args, ["servers/codex-mcp-server.mjs"]);

  // Check all 5 specialist agents exist and match YAML frontmatter name
  const expectedAgents = [
    "backend-engineer.md",
    "code-reviewer.md",
    "frontend-engineer.md",
    "qa-verifier.md",
    "researcher.md",
  ];
  const actualAgents = fs.readdirSync(path.join(PLUGIN_ROOT, "agents")).sort();
  assert.deepEqual(actualAgents, expectedAgents);
  for (const ag of actualAgents) {
    const content = fs.readFileSync(path.join(PLUGIN_ROOT, "agents", ag), "utf8");
    assert.ok(content.startsWith(`---\nname: ${ag.replace(/\.md$/, "")}\n`), `Bad frontmatter in ${ag}`);
  }

  // Check all SKILL.md files <= 95 lines and relative links resolve
  const skillsDir = path.join(PLUGIN_ROOT, "skills");
  for (const skill of fs.readdirSync(skillsDir)) {
    const mdPath = path.join(skillsDir, skill, "SKILL.md");
    if (!fs.existsSync(mdPath)) continue;
    const text = fs.readFileSync(mdPath, "utf8");
    const lines = text.split("\n").length;
    assert.ok(lines <= 95, `${skill}/SKILL.md exceeds 95 lines (${lines})`);
    assert.ok(text.startsWith(`---\nname: ${skill}\n`), `Bad frontmatter in ${skill}/SKILL.md`);
    for (const m of text.matchAll(/\]\((\.\/[^)]+)\)/g)) {
      const target = path.resolve(path.dirname(mdPath), m[1]);
      assert.ok(fs.existsSync(target), `Broken link in ${skill}/SKILL.md: ${m[1]}`);
    }
  }

  // Portability check: zero hardcoded machine user paths anywhere in plugin (excluding this test file)
  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.name === ".git" || entry.name === "node_modules" || full === fileURLToPath(import.meta.url)) continue;
      if (entry.isDirectory()) {
        walk(full);
      } else {
        const txt = fs.readFileSync(full, "utf8");
        assert.ok(!/\/Users\/|\/home\/[a-z0-9_-]+\/|C:\\Users\\/i.test(txt), `Hardcoded user path in ${full}`);
        if (entry.name !== "README.md") {
          assert.ok(!/~\/\.gemini\/config\/plugins\/dev-core/i.test(txt), `Hardcoded plugin dir in ${full}`);
        }
      }
    }
  };
  walk(PLUGIN_ROOT);
});

test("MCP bridge: protocol negotiation, crash resilience on null/bad JSON, and input validation", async () => {
  const srv = startMcpServer({ CODEX_BIN: "/nonexistent/codex-bin" });
  try {
    // Malformed lines & JSON null must never crash server
    srv.sendRaw("not-json");
    srv.sendRaw("null");
    srv.sendRaw("[]");
    srv.sendRaw("42");

    const initSupported = await srv.request(1, "initialize", { protocolVersion: "2025-06-18" });
    assert.equal(initSupported.result.protocolVersion, "2025-06-18");
    assert.equal(initSupported.result.serverInfo.name, "dev-core-codex");

    const initUnsupported = await srv.request(2, "initialize", { protocolVersion: "9999-01-01" });
    assert.equal(initUnsupported.result.protocolVersion, "2025-03-26");

    const list = await srv.request(3, "tools/list");
    assert.deepEqual(
      list.result.tools.map((t) => t.name),
      ["codex", "codex-reply"]
    );

    const badSandbox = await srv.request(4, "tools/call", {
      name: "codex",
      arguments: { prompt: "hi", cwd: os.tmpdir(), sandbox: "danger-full-access" },
    });
    assert.equal(badSandbox.result.isError, true);
    assert.match(badSandbox.result.content[0].text, /Invalid sandbox/);

    const missingBin = await srv.request(5, "tools/call", {
      name: "codex",
      arguments: { prompt: "hi", cwd: os.tmpdir() },
    });
    assert.equal(missingBin.result.isError, true);
    assert.match(missingBin.result.content[0].text, /CODEX_BIN/);
  } finally {
    srv.close();
  }
});

test("MCP bridge: mocked codex exec, threadId capture, codex-reply sandbox preservation & cancellation", async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "dev-core-test-"));
  const mockBin = path.join(tmpDir, "mock-codex.mjs");
  fs.writeFileSync(
    mockBin,
    `#!/usr/bin/env node
import fs from "node:fs";
const args = process.argv.slice(2);
const outIdx = args.indexOf("-o");
const outFile = outIdx !== -1 ? args[outIdx + 1] : null;
let prompt = "";
process.stdin.on("data", (d) => (prompt += d.toString()));
process.stdin.on("end", () => {
  if (prompt.includes("FAIL_RESUME")) {
    console.error("simulated resume failure");
    process.exit(2);
  }
  if (prompt.includes("SLEEP_FOREVER")) {
    setTimeout(() => {}, 60_000);
    return;
  }
  console.log(JSON.stringify({ type: "thread.started", thread_id: "thr_mock_1234" }));
  if (outFile) fs.writeFileSync(outFile, "ARGS=" + args.join(" ") + " PROMPT=" + prompt.trim());
  process.exit(0);
});
`,
    { mode: 0o755 }
  );

  const srv = startMcpServer({ CODEX_BIN: mockBin, DEV_CORE_CODEX_TIMEOUT_MS: "10000" });
  try {
    const r1 = await srv.request(10, "tools/call", {
      name: "codex",
      arguments: { prompt: "design auth", cwd: tmpDir, reasoning_effort: "medium" },
    });
    assert.ok(!r1.result.isError);
    assert.match(r1.result.content[0].text, /\[threadId: thr_mock_1234\]/);
    assert.match(r1.result.content[0].text, /-s read-only/);

    const r2 = await srv.request(11, "tools/call", {
      name: "codex-reply",
      arguments: { threadId: "thr_mock_1234", prompt: "follow up" },
    });
    assert.ok(!r2.result.isError);
    assert.match(r2.result.content[0].text, /sandbox_mode="read-only"/);

    // Failed codex-reply must NOT crash the server with an unhandled rejection
    const rFail = await srv.request(110, "tools/call", {
      name: "codex-reply",
      arguments: { threadId: "thr_mock_1234", prompt: "FAIL_RESUME" },
    });
    assert.equal(rFail.result.isError, true);
    assert.match(rFail.result.content[0].text, /simulated resume failure/);
    const pingAfterFail = await srv.request(111, "ping");
    assert.deepEqual(pingAfterFail.result, {});

    // Test client cancellation terminates active subprocess promptly
    const cancelPromise = srv.request(12, "tools/call", {
      name: "codex",
      arguments: { prompt: "SLEEP_FOREVER", cwd: tmpDir },
    });
    setTimeout(() => {
      srv.sendRaw(
        JSON.stringify({
          jsonrpc: "2.0",
          method: "notifications/cancelled",
          params: { requestId: 12, reason: "Unit test cancel" },
        })
      );
    }, 150);
    const rCancel = await cancelPromise;
    assert.equal(rCancel.result.isError, true);
    assert.match(rCancel.result.content[0].text, /Unit test cancel/);
  } finally {
    srv.close();
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
