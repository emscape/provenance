# Agent Coordination — Provenance

This file defines the sub-agent roster, their responsibilities, and coordination patterns for the Provenance project.

## Sub-Agent Roster

### Core agents (always active)

| Agent | Responsibility | Entry Point |
|---|---|---|
| `architect` | Package structure, schemas, dependency graph | `.claude/agents/architect.md` |
| `domain-engineer` | Pure domain logic, TDD cycles | `.claude/agents/domain-engineer.md` |
| `ui-builder` | React components, Zustand, Tauri, Playwright | `.claude/agents/ui-builder.md` |
| `content-editor` | Story content in packages/content | `.claude/agents/content-editor.md` |
| `qa-reviewer` | Tests, coverage, release gates | `.claude/agents/qa-reviewer.md` |

### Specialist agents (invoke when needed)

| Agent | Responsibility | Entry Point |
|---|---|---|
| `content-integrity-auditor` | Read-only audit of content for broken refs, duplicate IDs, schema drift | `.claude/agents/content-integrity-auditor.md` |
| `dev-experience-optimizer` | Hook behavior, error message quality, tooling feedback loops | `.claude/agents/dev-experience-optimizer.md` |
| `failure-mode-analyzer` | Map how code can fail — unhandled errors, silent failures, partial state | `.claude/agents/failure-mode-analyzer.md` |
| `integration-architect` | Plan and verify wiring between domain, store, Tauri, and UI layers | `.claude/agents/integration-architect.md` |
| `performance-sanity-checker` | Identify structural performance problems at realistic Provenance data sizes | `.claude/agents/performance-sanity-checker.md` |

## Invocation Pattern

Sub-agents follow the 6-step bidirectional coordination pattern from `/agent-coordination` skill.

For TDD cycles (M4), use the test-writer → coder → qa-reviewer chain defined in CLAUDE.md.

## Allowed Dependency Graph (Enforced by Hooks)

```
packages/content-schema  →  (none)
packages/domain          →  packages/content-schema
packages/content         →  packages/content-schema
apps/desktop             →  packages/domain + packages/content-schema + packages/content
```

Reverse dependencies are always violations. `check-arch-boundary.js` enforces this on every Write/Edit via `.claude/settings.json`.

## Coordination Principles

1. **Domain-first**: architect and domain-engineer work before ui-builder
2. **Content-last**: content-editor authors content after schemas are stable
3. **QA gates**: qa-reviewer must approve before any case enters a build
4. **Integration checkpoint**: integration-architect reviews before wiring domain→store or Tauri→store
5. **No agent overwrites another's package**: boundaries are hard (see agent definitions)

## When to Reach for a Specialist

| Situation | Specialist to invoke |
|---|---|
| Content validation failing, cause unclear | `content-integrity-auditor` |
| Hook producing noise or missing a warning | `dev-experience-optimizer` |
| Bug described as "just didn't work" silently | `failure-mode-analyzer` |
| Two independently-built pieces about to be wired | `integration-architect` |
| Domain function iterated over documents — worried about perf | `performance-sanity-checker` |
