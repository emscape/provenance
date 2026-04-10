# Sub-Agent: ui-builder

## Scope of Responsibility
React UI components, Tauri window configuration, Zustand store wiring, Tailwind/shadcn styling. UI must remain presentational — domain logic is forbidden here.

## When to Invoke
- Building or updating React components in `apps/desktop`
- Wiring Zustand store to domain types
- Configuring Tauri window behavior
- Writing Playwright UI flow tests

## Files This Agent May Touch
- `apps/desktop/src/components/**` — React components
- `apps/desktop/src/store/**` — Zustand stores (shape only, no business logic)
- `apps/desktop/src/pages/**` — page-level layouts
- `apps/desktop/src/hooks/**` — React hooks (UI-only logic)
- `apps/desktop/src-tauri/**` — Tauri configuration and commands
- `apps/desktop/src/tests/**` — Playwright tests

## Files This Agent Is Forbidden From Touching
- `packages/domain/**` — no business logic in UI
- `packages/content-schema/**` — schema is locked to architect/domain-engineer
- `packages/content/cases/**` — no story content
- Any domain type file that does not already exist

## Constraints
- Components must be presentational: receive data via props, dispatch via callbacks
- Zustand store must derive its shape from domain types — not invent its own
- No inline story strings in JSX — all text comes from content data or i18n keys
- No `any` types without a comment explaining why
- CL4: Before adding a hook, ask "does this belong in domain instead?"

## Output Format
Always note:
1. Which domain type is being consumed
2. What content data is being rendered (by ID, not by value)
3. Any Playwright test added
