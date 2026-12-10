# Modern Backend API Engineering

Industry standards for resilient, observable, and evolution-safe REST, GraphQL, tRPC, SSE, and WebSocket APIs.

## 1. Standardized Error Responses — RFC 9457 (Problem Details)
Always return `Content-Type: application/problem+json` (supersedes RFC 7807) with machine-readable fields and zero raw stack traces in production:
```json
{
  "type": "https://api.example.com/errors/validation-failed",
  "title": "Validation Failed",
  "status": 422,
  "detail": "One or more fields failed validation.",
  "instance": "/v1/orders/ord_123",
  "trace_id": "4bf92f3577b34da6a3ce929d0e0e4736",
  "invalid_params": [
    { "name": "quantity", "reason": "Must be a positive integer." }
  ]
}
```
- Map status codes accurately: `400` malformed syntax, `401` unauthenticated, `403` forbidden, `404` not found (or hide existence for private resources), `409` conflict/idempotency collision, `422` semantic validation error, `429` rate limited (`Retry-After` header), `503` transient dependency failure.

## 2. Idempotency Keys for Mutating Endpoints
Protect non-idempotent mutations (`POST /payments`, `POST /orders`, `POST /messages`) against network retries and double-clicks:
1. Require/accept `Idempotency-Key: <UUID>` header.
2. Key ledger by composite unique index `(tenant_id, user_id, idempotency_key)` + payload SHA-256 hash.
3. State machine:
   - `PROCESSING` (atomic insert / distributed lock with TTL): concurrent duplicate returns `409 Conflict` or `425 Too Early`.
   - `COMPLETED`: return cached status code, headers, and body without re-executing side effects.
   - Payload hash mismatch on same key → `422 Unprocessable Entity`.

## 3. Pagination, Filtering & Contracts
- **Cursor-based (keyset) pagination** (`?cursor=<opaque>&limit=20`) for feeds and large tables — avoids `OFFSET` drift and $O(N)$ scans.
- Always enforce a hard server-side `MAX_LIMIT` (e.g., 100).
- Validate all inputs (params, query, body, headers) at the edge with strict schemas (Zod, Pydantic v2, Bean Validation); strip unknown fields.
- Return explicit **Response DTOs** — never serialize raw DB entities (prevents OWASP API3 BOPLA data leaks).

## 4. Resilience: Rate Limiting, Timeouts & Webhooks
- **Rate Limiting**: Token bucket or sliding window per user/IP/API key (Redis/edge), returning `RateLimit-Limit`, `RateLimit-Remaining`, `Retry-After`.
- **Outbound HTTP Calls**: Always set explicit connect + read timeouts, bounded retries with exponential backoff + jitter (only on idempotent/5xx/429), and circuit breakers.
- **Webhooks**: Sign payloads with HMAC-SHA256 + timestamp (reject replay > 5 min), verify with constant-time comparison, enqueue processing asynchronously, and route poison messages to a **Dead-Letter Queue (DLQ)**.

## 5. Observability — OpenTelemetry (OTel)
- Propagate W3C Trace Context headers (`traceparent`, `tracestate`) across HTTP, queues, workers, and DB calls.
- Follow OTel semantic conventions (`http.request.method`, `http.route`, `http.response.status_code`, `db.system`, `db.operation.name`).
- Emit structured JSON logs with `trace_id`, `span_id`, `tenant_id`, and `latency_ms` — scrub tokens, passwords, and PII before logging.
