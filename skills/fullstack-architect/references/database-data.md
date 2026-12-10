# Database, Indexing & Zero-Downtime Migrations

Production patterns for PostgreSQL, SQLite, Redis, and NoSQL data layers.

## 1. Zero-Downtime Schema Evolution (Expand-Contract Pattern)
Never run blocking `ALTER TABLE` renames or destructive drops directly on live traffic:
1. **Expand**: Add the new column/table as nullable (or metadata-only default). Never acquire long `ACCESS EXCLUSIVE` locks.
2. **Dual-Write & Throttled Backfill**: Deploy app v2 writing to both old and new columns while reading old (with fallback). Backfill historical rows in small throttled batches (e.g., 1,000 rows/tx) to avoid WAL/replication lag.
3. **Switch Reads**: Verify parity, deploy app v3 reading exclusively from the new column.
4. **Contract**: After v2 is completely retired, drop old columns/triggers/tables in a separate migration.

### PostgreSQL Migration Safety Guards
```sql
-- Fail fast instead of queueing behind long queries and stalling the pool
SET LOCAL lock_timeout = '2s';
SET LOCAL statement_timeout = '30s';

-- Non-blocking index creation (must run outside explicit BEGIN/COMMIT tx)
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_orders_tenant_created
  ON orders (tenant_id, created_at DESC)
  WHERE deleted_at IS NULL;
```

## 2. Indexing & Query Performance
- **Composite Index Column Order**: Equality predicates first, range/sort predicates last (`(tenant_id, status, created_at DESC)`).
- **Partial Indexes**: Index only active/hot rows (`WHERE status = 'pending'` or `WHERE deleted_at IS NULL`) to slash index size and write amplification.
- **Covering Indexes (`INCLUDE`)**: Enable index-only scans on high-QPS lookups.
- **Eliminate N+1 Queries**: Use `JOIN`, `WHERE id = ANY($1)` batching, or DataLoader; verify hot paths with `EXPLAIN (ANALYZE, BUFFERS)`.
- **Keyset Pagination**: `WHERE (created_at, id) < ($1, $2) ORDER BY created_at DESC, id DESC LIMIT $3` instead of deep `OFFSET`.

## 3. Transactions, Locking & Concurrency
- Keep transactions short — **never** hold a DB transaction open across external HTTP/API calls.
- Use **optimistic concurrency control** (`version` integer column + `WHERE id = $1 AND version = $2`) for user-edited records to prevent lost updates.
- Use `SELECT ... FOR UPDATE SKIP LOCKED` for PostgreSQL-backed job queues to allow lock-free parallel workers.
- Enforce invariants in the database (foreign keys, `UNIQUE`, `CHECK`, `NOT NULL`) — not only in application code.

## 4. Caching & Invalidation (Redis / In-Memory)
- **Cache-Aside**: Check cache → on miss, query DB → set with explicit TTL + jitter (prevents cache stampede / thundering herd).
- **Single-Flight / Mutex Lock**: Coalesce concurrent cache misses for expensive hot keys.
- **Never cache unauthenticated/cross-tenant data** under a shared key — always namespace keys by `tenant_id:entity:id:v1`.
- **SQLite / Mobile**: Enable WAL mode (`PRAGMA journal_mode=WAL`), wrap bulk inserts in explicit transactions, and always close cursors (`use {}` in Kotlin).
