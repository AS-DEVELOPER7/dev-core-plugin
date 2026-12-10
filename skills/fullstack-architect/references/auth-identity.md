# Modern Authentication, Authorization & Multi-Tenancy

Zero-trust identity architecture combining OAuth 2.1, Passkeys/WebAuthn, rotating tokens, and database-enforced PostgreSQL Row-Level Security (RLS).

## 1. OAuth 2.1 Baseline (RFC 9700)
- **Mandatory PKCE (`S256`)** for **all** authorization code clients (web, mobile, confidential, and public). `plain` method is forbidden.
- **Banned legacy flows**: Never implement Implicit Grant or Resource Owner Password Credentials (ROPC).
- **Exact Redirect URI matching**: No wildcards or partial prefixes (blocks open-redirect token theft).
- **Bearer token hygiene**: Pass tokens only via `Authorization: Bearer <token>` header — never in URL query strings (leaks into proxy/access logs).

## 2. Passwordless First: Passkeys (WebAuthn)
- Prefer Passkeys/WebAuthn as primary auth: asymmetric keypair bound to origin + biometric/PIN makes login immune to phishing and credential stuffing.
- Where passwords are still required: hash with **Argon2id** (preferred) or `bcrypt` (cost ≥ 12), check against breached password lists, enforce MFA for admin/privileged roles, and apply stricter per-account + per-IP rate limiting on `/login`, `/reset-password`, and `/otp`.
- **Enumeration & Timing-Attack Defense**: Use constant-time comparison (`crypto.timingSafeEqual`) for secret/token checks, and return uniform error responses and timing across invalid-email vs wrong-password paths on login, signup, and password reset.

## 3. Session & Token Lifecycle
- **Access JWT**: Short-lived (**5–15 minutes**), asymmetric signing (`EdDSA` / `RS256` / `ES256`), validate `iss`, `aud`, `exp`, `nbf`, and explicit allowed `alg` (blocks `alg: none` and RS256→HS256 confusion).
- **Web Storage & CSRF Defense**: Never store refresh tokens or sensitive JWTs in `localStorage`/`sessionStorage` (XSS-stealable). Use `HttpOnly; Secure; SameSite=Strict` (or `Lax` for OAuth redirects) cookies paired with explicit **anti-CSRF verification** (Synchronizer Token / Signed Double-Submit Cookie, or `Origin` + `Sec-Fetch-Site` check) on every cookie-authenticated state-changing route (`POST/PUT/PATCH/DELETE`).
- **Rotating Refresh Tokens + Reuse Detection**:
  1. Every refresh issues a new refresh token and invalidates the previous one.
  2. If an already-used refresh token is presented again, treat as theft and **revoke the entire token family** immediately.
- **API Keys**: Store only SHA-256/HMAC hashes in DB with short visible prefix (`sk_live_abc...`), scoped permissions, and expiration/rotation support.

## 4. Authorization: RBAC/ABAC + PostgreSQL Row-Level Security (RLS)
Never rely solely on application `WHERE tenant_id = ?` clauses — enforce tenant isolation inside the database kernel too:

```sql
-- 1. Enable RLS (FORCE ensures table owners obey policies too)
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders FORCE ROW LEVEL SECURITY;

-- 2. Policy driven by per-transaction JWT context
CREATE POLICY tenant_isolation_select ON orders
FOR SELECT USING (
  tenant_id = current_setting('request.jwt.claim.tenant_id', true)::uuid
);

CREATE POLICY tenant_admin_delete ON orders
FOR DELETE USING (
  tenant_id = current_setting('request.jwt.claim.tenant_id', true)::uuid
  AND current_setting('request.jwt.claim.role', true) = 'tenant_admin'
);
```
In backend middleware, wrap each request's DB session/transaction with `SELECT set_config('request.jwt.claim.tenant_id', $1, true);` (`is_local = true` scopes strictly to the current transaction, safe for connection pooling!).
