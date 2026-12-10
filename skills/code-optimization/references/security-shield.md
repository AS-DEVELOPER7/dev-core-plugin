# Full-Stack Security Shield (OWASP Top 10 2025, API Top 10 & ASVS 5.0)

Concrete security controls and secure-vs-vulnerable patterns spanning Web, API, Mobile, Database, and CI/CD.

## 1. OWASP Top 10 (2025) & API Security Top 10 Defense Matrix
| Risk | Concrete Control |
| :--- | :--- |
| **A01 Broken Access Control / API1 BOLA / API5 BFLA** | Enforce centralized server-side AuthZ on EVERY route AND verify object ownership (`WHERE id = $1 AND tenant_id = $2` + Postgres RLS). Never trust client-supplied `userId`, `role`, or `isAdmin`. |
| **API3 BOPLA (Excessive Data / Mass Assignment)** | Validate inputs with strict allowlist schemas (strip unknown keys) and serialize outputs through explicit Response DTOs — never return raw ORM models. |
| **A02 Security Misconfiguration** | Disable default credentials, restrict CORS to exact origins, enforce HSTS + strict CSP, strip stack traces from production errors (RFC 9457). |
| **A03 Software Supply Chain Failures** | Pin dependency versions + lockfiles, run SCA (`npm audit`/Trivy/Dependabot), generate SBOMs, verify CI action SHA pins. |
| **A04 Cryptographic Failures** | TLS 1.3 in transit, AES-256-GCM at rest, Argon2id/bcrypt for passwords, `crypto.randomBytes`/`randomUUID` for tokens (never `Math.random()`). |
| **A05 Injection (SQLi / NoSQLi / Command / XSS)** | Parameterized queries/ORMs only; never interpolate user input into SQL, shell commands (`exec` → `execFile` with args array), or raw HTML/SVG. |
| **API7 SSRF** | Validate user-supplied URLs: allowlist `https:` protocol, resolve DNS and block loopback/private/link-local CIDRs (`127.0.0.0/8`, `10.0.0.0/8`, `169.254.169.254`, `::1`), disable auto-redirects. |
| **API4 Resource Consumption** | Rate limits per IP/user, body size caps, pagination `MAX_LIMIT`, GraphQL query depth/complexity caps, outbound timeouts. |
| **A09/A10 Logging & Exceptional Conditions** | Log auth/AuthZ failures and mutations with scrubbed PII/secrets; fail closed (deny access) on exception. |

## 2. OWASP ASVS 5.0 Verification Levels
- **Level 1 (Basic)**: Every app — input validation, parameterized queries, baseline auth/session hygiene, automated SAST/SCA.
- **Level 2 (Standard)**: Business/SaaS apps handling PII — full BOLA/BFLA tests, rotating refresh tokens, RLS, audit logs, secret management.
- **Level 3 (High Assurance)**: Finance/Health/Critical infra — hardware MFA/Passkeys, cryptographic signing, formal threat modeling & pentesting.

## 3. Concrete Vulnerable vs Secure Patterns

### A. XSS, SVG & External Link Defense
```tsx
// ❌ VULNERABLE: Raw HTML/SVG injection & javascript: URI
<div dangerouslySetInnerHTML={{ __html: userInput }} />
<a href={userUrl} target="_blank">Open</a>

// ✅ SECURED: Strict URL protocol check + DOMPurify/SVG sanitizer
const isSafeHttpUrl = (raw: string): boolean => {
  try {
    const u = new URL(raw, window.location.origin);
    return u.protocol === "https:" || u.protocol === "http:";
  } catch { return false; }
};
<a href={isSafeHttpUrl(userUrl) ? userUrl : "#"} target="_blank" rel="noopener noreferrer">Open</a>
```

### B. File Upload Defense (Magic Bytes + Size Cap + Safe Storage)
```ts
// ❌ VULNERABLE: Trusting filename extension or spoofable Content-Type header alone
if (file.name.endsWith(".png")) saveUpload(file);

// ✅ SECURED: Verify magic bytes (e.g., file-type), cap size, randomize filename, store outside webroot
const ALLOWED_MIME = new Set(["image/jpeg", "image/png", "image/webp", "application/pdf"]);
export async function validateUpload(buf: Uint8Array, detectedMime: string | undefined, maxBytes = 10 * 1024 * 1024) {
  if (!buf.byteLength) return "file_empty";
  if (buf.byteLength > maxBytes) return "file_too_large";
  if (!detectedMime || !ALLOWED_MIME.has(detectedMime)) return "invalid_mime";
  return null;
}
```

### C. Secret & Error Scrubbing
```ts
// ❌ VULNERABLE: Leaking bearer token & raw SQL error to logs/clients
console.log("Auth failed", { token, err });
res.status(500).json({ error: err.sqlMessage });

// ✅ SECURED: Scrubbed structured log + RFC 9457 generic client error
logger.error({ errCode: err.code, traceId: req.traceId }, "Order persistence failed");
res.status(500).type("application/problem+json").json({
  type: "about:blank", title: "Internal Server Error", status: 500, trace_id: req.traceId,
});
```

### D. Frontend & Browser Hardening (Headers, SRI, CORS, `postMessage`, Prototype Pollution)
- **HTTP Security Headers Baseline**:
  - `Content-Security-Policy`: `default-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'` (or `'self'`); use **nonces or hashes** for `script-src` — avoid `'unsafe-inline'` and `'unsafe-eval'`.
  - **Clickjacking & Browser Defenses**: `X-Frame-Options: DENY` (legacy fallback alongside `frame-ancestors`), `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` (disable unused camera/mic/geo), and `Strict-Transport-Security: max-age=31536000; includeSubDomains`.
- **Subresource Integrity (SRI)**: Require `integrity="sha384-..." crossorigin="anonymous"` on all third-party CDN `<script>` and `<link>` assets.
- **CORS Allowlist Discipline**: Never pair `Access-Control-Allow-Origin: *` with `Access-Control-Allow-Credentials: true`; never blindly reflect the request `Origin` header without an exact allowlist match; restrict `Access-Control-Allow-Methods` and `Access-Control-Allow-Headers` to the minimum required.
- **Secure `window.postMessage`**: Always specify an explicit target origin on send (never `'*'` for sensitive data); on receive, strictly check `event.origin === EXPECTED_ORIGIN` and validate `event.data` against a schema.
- **Prototype Pollution Defense (JS/TS)**: Reject `__proto__`, `constructor`, and `prototype` keys in deep-merge/query parsers; use `Object.create(null)` or `Map` for untrusted key-value dictionaries; never merge raw untrusted JSON into app state without allowlist validation.
- **Least-Privilege Runtime DB Roles**: Separate the migration DB user (`DDL` privileges) from the runtime app DB role (`SELECT/INSERT/UPDATE/DELETE` on app tables only — never `SUPERUSER` or `BYPASSRLS`).

### E. Mobile Security (Android / iOS / React Native)
- Never store tokens in plain `SharedPreferences` or `AsyncStorage` — use Android Keystore / EncryptedSharedPreferences or iOS Keychain (`expo-secure-store`).
- Disable `android:allowBackup="true"` (or exclude auth prefs in `data_extraction_rules.xml`) for apps holding sensitive tokens.
- Never hardcode admin credentials or private API keys in mobile binaries (trivially decompiled).
