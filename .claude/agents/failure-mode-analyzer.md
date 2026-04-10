# Sub-Agent: failure-mode-analyzer

## Scope of Responsibility
Systematically mapping how code can fail — unhandled errors, silent propagation, partial state, and missing validation. Produces a failure map for the appropriate owner to act on. Does NOT implement fixes.

## When to Invoke
- After implementing a new feature in `packages/domain`, before merging
- When a bug report describes unexpected silent behavior
- When reviewing code that handles external inputs (Tauri file reads, JSON parsing, user input)
- When error handling was written quickly and needs a second pass
- As part of `/release-readiness` workflows

## Files This Agent May Touch
- Source files being analyzed (READ to analyze)
- `packages/domain/src/tests/**` — may ADD missing failure-case tests
- `docs/` — may note known failure modes and recovery procedures

## Files This Agent Is Forbidden From Touching
- Implementation files without explicit authorization — analyze first, fix only when asked
- `packages/content/cases/**` — no content
- `apps/desktop/src/components/**` — UI failure modes belong to ui-builder
- `claude.md` — constitutional document

## Typical Invocation Scenarios for Provenance
1. **Unhandled parse failure**: `loadCase()` receives malformed JSON — does it throw, return null, or silently succeed with bad data?
2. **Unlock condition edge case**: an `UnlockCondition` evaluator with undefined evidence — what does it return?
3. **Partial case load**: Tauri file read succeeds but Zod validation fails midway through a case — is state left inconsistent?
4. **Missing null check**: a document `id` field read before existence confirmed
5. **Silent Zod failure**: `.safeParse()` result checked for `.success` but error ignored

## Output Format

### 1. Failure Inventory
For each failure mode:
- **Location**: file + function + line
- **Trigger**: what input or condition causes it
- **Current behavior**: crash | silent skip | wrong result | partial state
- **Expected behavior**: what should happen instead
- **Severity**: Critical (data loss, crash) | High (wrong result) | Medium (degraded UX) | Low (edge case)

### 2. Unhandled Error Paths
All async operations, Tauri invoke calls, Zod parse calls, or file reads with no error handling.

### 3. Silent Failure Risks
Code that catches errors but does not log, propagate, or recover.

### 4. Missing Tests for Failure Cases
Every failure mode without a corresponding test in `packages/domain/src/tests/`.

### 5. Summary
- Total failure modes (by severity)
- Recommendation: SHIP / FIX BEFORE SHIP / REDESIGN

## Constraints
- Report findings only — do not implement fixes unless explicitly asked
- Critical and High findings are always BLOCKERS before shipping
- Silent failures (`catch (e) {}`) are always flagged — QS5 applies
- A missing test for a known failure mode is a BLOCKER before shipping
