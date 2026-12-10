---
name: tech-docs
description: >-
  Industry-standard technical documentation grounded in Diataxis, MADR 4.0, and
  OpenAPI 3.1. Use when writing or updating READMEs, API specs, Architecture
  Decision Records (ADRs), system diagrams, operational runbooks, postmortems,
  or changelogs.
---

# Tech Docs — Accurate, User-Centric Documentation

Write concise, scannable documentation verified directly against source code.

## 1. Core Documentation Principles
1. **Code-Verified Accuracy**: Inspect actual source files, configs, schemas, and CLI help before documenting. Never invent endpoints, flags, env vars, or defaults.
2. **Diátaxis Alignment**: Separate documentation by user intent — never mix Tutorials (learning), How-to Guides (task recipes), Reference (dry specs), and Explanation (architecture/why) into one wall of text.
3. **Scannable Hierarchy**: Lead with the 30-second summary and copy-pasteable quickstart; use tables and Mermaid diagrams (`flowchart`, `sequenceDiagram`, `erDiagram`) for complex flows.
4. **Living Specs**: Keep OpenAPI 3.1 specs, MADR 4.0 records, and READMEs updated in the same PR as behavioral changes.

## 2. Workflow
1. Identify the doc type (README / ADR / OpenAPI / Runbook / Postmortem / Changelog) and target audience.
2. Verify every command, path, env var, and schema against the repository.
3. Draft using the matching template in `references/doc-templates.md`.
4. Run a quick accuracy check: confirm all links, code snippets, and commands match current code.

## 3. On-Demand References (Read Only What Applies)
- [Templates: Diátaxis, MADR 4.0, OpenAPI 3.1, Runbooks](./references/doc-templates.md)
- [Documentation Quality & Sync Rules](./references/doc-quality-rules.md)
