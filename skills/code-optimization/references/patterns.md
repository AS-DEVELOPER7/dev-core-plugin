# Cross-Stack Refactoring & DRY Patterns

Concrete simplification patterns for TypeScript/React, Python, and Kotlin/Android that reduce lines of code and cognitive overhead with zero behavioral change.

## 1. Consolidate Repeated Styles into Semantic Variant Maps
```tsx
// ❌ ANTI-PATTERN: Copy-pasting 10+ classes across variants
<button className="inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium bg-card text-primary shadow-xs">Active</button>
<button className="inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium text-muted hover:text-main">Inactive</button>

// ✅ OPTIMIZED: Centralized token map
const TAB_BASE = "inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors";
const TAB_STATE = { active: "bg-card text-primary shadow-xs", inactive: "text-muted hover:text-main" } as const;
<button className={`${TAB_BASE} ${TAB_STATE[isActive ? "active" : "inactive"]}`}>{label}</button>
```

## 2. Replace Nested Ternaries / Long If-Else Chains with Lookup Maps
```ts
// ❌ ANTI-PATTERN: 4-level nested ternary
const badge = status === "FAILED" ? "error" : status === "PENDING" ? "warning" : status === "DONE" ? "success" : "neutral";

// ✅ OPTIMIZED: Constant-time declarative map
const STATUS_BADGE: Record<string, BadgeVariant> = { FAILED: "error", PENDING: "warning", DONE: "success" };
const badge = STATUS_BADGE[status] ?? "neutral";
```

## 3. Collapse Prop-Drilling & Loose Variable Sprawl into Pure Helpers
```ts
// ❌ ANTI-PATTERN: 15 boolean flags computed inline and passed as 15 props
// ✅ OPTIMIZED: Single pure domain helper returning a cohesive capability object
const capabilities = deriveComposerCapabilities({ policy, draft, busy, recording });
<ComposerToolbar capabilities={capabilities} onAction={handleAction} />
```

## 4. Unify Near-Duplicate Create/Edit Forms (Web & Android Kotlin)
```kotlin
// ✅ OPTIMIZED: One parameterized form instead of duplicated showAddForm() + showEditForm()
private fun showEntityForm(existing: Facility? = null) {
    val titleRes = if (existing == null) R.string.adm_dialog_add else R.string.adm_dialog_edit
    // prefill fields when existing != null; branch only on insert vs update
}
```

## 5. Dead-Code Removal Safety Protocol
Before deleting any export, function, prop, or resource:
1. Run repo-wide search (`grep -rn "symbolName" src/`) including tests, dynamic imports, XML layouts, and reflection/DI registries.
2. Confirm 0 live callers (or orphaned prop always `undefined`).
3. Delete cleanly and re-run compiler/typecheck + full test suite.
