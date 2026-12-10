# Documentation Quality & Code-Sync Rules

Standards to keep documentation trustworthy, concise, and permanently aligned with source code.

## 1. Zero-Hallucination Accuracy Rules
1. **Verify every symbol**: Every file path, CLI command, flag, HTTP route, status code, and env var MUST be confirmed directly in the repo before writing it.
2. **Test quickstart commands**: Copy-pasteable install/run/test commands in a README must match actual `package.json`, `Makefile`, `build.gradle.kts`, or `pyproject.toml` scripts.
3. **Explicit defaults & units**: Always state default values and units (`timeout_ms = 5000`, `max_mb = 10`).

## 2. Scannability & Visual Clarity
- Start every doc with a 2-sentence **What & Why** summary.
- Prefer compact Markdown tables over multi-paragraph prose for configuration, endpoints, and error codes.
- Use valid Mermaid diagrams (`flowchart TD/LR`, `sequenceDiagram`, `erDiagram`, `stateDiagram-v2`) with quoted labels containing special characters.
- Avoid duplicating code comments into long prose; link directly to authoritative source files.

## 3. Keeping Docs in Sync
- Treat doc updates as part of the Definition of Done for any PR that changes API contracts, env vars, migrations, or architecture.
- Maintain `CHANGELOG.md` using **Keep a Changelog** headings (`Added`, `Changed`, `Deprecated`, `Removed`, `Fixed`, `Security`).
