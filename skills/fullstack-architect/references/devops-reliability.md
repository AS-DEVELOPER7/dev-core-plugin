# DevOps & Production Reliability

Checklist and patterns for shipping services that stay up, fail gracefully, and recover cleanly.

## 1. 12-Factor & Container Hygiene
- **Immutable Builds**: Build once, promote the exact artifact/container image across `dev → staging → prod` with config injected strictly via env vars/secret manager.
- **Hardened Containers**: Multi-stage Dockerfiles, pinned base image digests, non-root `USER`, minimal runtime image (distroless/alpine), `.dockerignore` excluding `.env`, `.git`, `node_modules`.

## 2. Health Probes & Graceful Shutdown
- **`/healthz` (Liveness)**: Lightweight process-alive check (no external DB calls — prevents cascading restart storms when DB blips).
- **`/readyz` (Readiness)**: Verifies critical dependencies (DB pool, cache) before accepting load-balancer traffic.
- **Graceful Shutdown**: Trap `SIGTERM` / `SIGINT`: stop accepting new requests → drain in-flight HTTP/queue work up to grace period → close DB/Redis pools cleanly → exit `0`.

## 3. Deployment & Rollback Safety
- **Feature Flags**: Decouple code deploy from feature release; gate risky migrations/integrations with kill switches.
- **Backward-Compatible Deploys**: During rolling updates, old and new versions run simultaneously — APIs, queues, caches, and DB schemas MUST remain mutually compatible across N and N-1 versions.
- **Automated Rollback Criteria**: Trigger rollback on elevated 5xx rate, p99 latency spike, or failing smoke checks.

## 4. Observability & SLOs (Golden Signals)
Track the 4 Golden Signals per service/route:
1. **Latency** (p50, p95, p99 — distinguish success vs error latency).
2. **Traffic** (RPS, active WebSocket connections, queue depth).
3. **Errors** (5xx rate, failed job DLQ count, auth failure spikes).
4. **Saturation** (CPU, memory, DB connection pool utilization, disk I/O).

## 5. Shift-Left DevSecOps & Secrets Lifecycle
- **Secret Scanning & Vaults**: Run automated secret scanning (`gitleaks` / pre-commit + CI) to block committed keys; use a dedicated secret manager (AWS Secrets Manager, HashiCorp Vault, Doppler) in production instead of static `.env` files.
- **Automated CI Security Gates**: Combine SCA (`npm audit`/Trivy/Dependabot) with **SAST** (Semgrep/CodeQL) on every PR and periodic **DAST** / API security checks against staging.
- **Internal Encryption**: Enforce TLS/mTLS on internal service-to-service and DB connections — not just public ingress.

## 6. Backups & Disaster Recovery
- Automated point-in-time recovery (PITR) for production databases + encrypted off-region backups.
- Periodically test restoring a backup into an isolated staging environment — an untested backup is not a backup.
