# Code Quality Automation

This document describes the automated quality checks that run at every stage of development in the rmint RWA v4 project. There are four layers, each catching different classes of issues at different points in the workflow.

---

## Overview

```mermaid
flowchart LR
    subgraph L0 ["Layer 0: Generation"]
        rules["Cursor Rules<br/>5 .mdc files"]
    end

    subgraph L05 ["Layer 0.5: Hooks"]
        postTool["PostToolUse<br/>Biome auto-fix per file"]
        stopHook["Stop<br/>Full lint + type check"]
    end

    subgraph L1 ["Layer 1: Commit"]
        husky["Husky + lint-staged<br/>Biome on staged files"]
    end

    subgraph L2 ["Layer 2: PR"]
        rabbit["CodeRabbit<br/>AI review on every PR"]
    end

    rules --> postTool
    postTool --> stopHook
    stopHook --> husky
    husky --> rabbit
```

| Layer | When | What | Automated | Config File |
|-------|------|------|-----------|-------------|
| 0 | AI generates code | Cursor project rules guide generation | Yes (passive) | `.cursor/rules/*.mdc` |
| 0.5 | AI writes/edits a file | Claude Code hooks run Biome + tsc | Yes (active) | `.claude/settings.json` |
| 1 | `git commit` | Husky pre-commit runs lint-staged + Biome | Yes (blocking) | `.husky/pre-commit`, `package.json` |
| 2 | PR opened/updated | CodeRabbit reviews changes | Yes (comments on PR) | `.coderabbit.yaml` |

---

## Layer 0: Cursor Rules

Cursor project rules are markdown files in `.cursor/rules/` that the AI agent reads automatically when working with matching files. They guide code generation toward project conventions.

### Rule Files

| File | Scope | What It Enforces |
|------|-------|-----------------|
| `project-standards.mdc` | Always applies | Bun runtime, path aliases, naming conventions, code style |
| `elysia-api.mdc` | `src/server/**/*.ts` | Auth plugin usage, TypeBox validation, centralized error handling |
| `react-components.mdc` | `src/**/*.tsx` | Server-first components, React Query, shadcn/ui, react-hook-form |
| `drizzle-database.mdc` | `src/db/**/*.ts` | Drizzle query builder, migration workflow, TypeBox bridge |
| `security.mdc` | Always applies | No hardcoded secrets, wallet lowercase, HMAC cookies, input validation |

### How to Add a New Rule

1. Create a `.mdc` file in `.cursor/rules/`:

```yaml
---
description: Brief description shown in rule picker
globs: src/features/**/*.tsx    # or use alwaysApply: true
alwaysApply: false
---

# Rule Title

- Your conventions here
- Include concrete examples with good/bad patterns
```

2. Keep rules under 50 lines. One concern per rule.
3. Commit the file -- rules in `.cursor/rules/` are tracked in git for team sharing.

---

## Layer 0.5: Claude Code Hooks

Claude Code hooks are shell commands that Cursor executes automatically at specific lifecycle points during AI code generation. Unlike Cursor rules (which are suggestions), hooks are **deterministic** -- they always run.

**Prerequisite**: Enable **Cursor Settings -> Features -> Third-party skills** (one-time toggle).

### Config Location

`.claude/settings.json` (project-level, shared via git)

### Hooks Defined

| Hook | Event | Trigger | Command | Blocks |
|------|-------|---------|---------|--------|
| Biome auto-fix | PostToolUse | AI writes/edits a `.ts`/`.tsx`/`.js`/`.jsx` file | `bunx biome check --write {file}` | No (auto-fixes) |
| Full lint gate | Stop | AI finishes its turn | `bunx biome ci src/` | No (warns only*) |
| Type check | Stop | AI finishes its turn | `bunx tsc --noEmit` | No (warns only*) |
| Dangerous cmd guard | PreToolUse | AI runs a shell command | Pattern match against blocklist | Yes (exit 2) |

### How It Works

1. **PostToolUse** fires after every file write/edit. It runs Biome on that single file to auto-fix formatting, import ordering, and style issues. Latency is ~75ms (Biome is Rust-based).

2. **Stop** fires when the AI completes its full response. It runs two checks:
   - `bunx biome ci src/` -- full project lint. Shows the last few lines of output so you can see any issues.
   - `bunx tsc --noEmit` -- TypeScript type check. Shows the last few lines of output.
   - Both are currently **non-blocking** (warn only) because there are pre-existing issues in the codebase. Once `bun run lint:biome` passes cleanly and `ignoreBuildErrors` is removed from `next.config.js`, update the Stop hook in `.claude/settings.json` to use `exit 2` on failure to make it blocking.

3. **PreToolUse** fires before the AI executes any shell command. It pattern-matches against a blocklist of dangerous commands (`rm -rf /`, `git push --force`, `DROP TABLE`, `DROP DATABASE`, etc.) and blocks them with exit code 2.

### How to Add a New Hook

Edit `.claude/settings.json` and add an entry under the appropriate event:

```json
{
  "hooks": {
    "PostToolUse": [
      {
        "matcher": "Write|Edit",
        "hooks": [
          {
            "type": "command",
            "command": "your-command-here",
            "description": "What this hook does"
          }
        ]
      }
    ]
  }
}
```

Available events: `PreToolUse`, `PostToolUse`, `PostToolUseFailure`, `Stop`, `TaskCompleted`, `PreCompact`.

---

## Layer 1: Pre-Commit Gate

Every `git commit` triggers a Husky pre-commit hook that runs lint-staged, which runs Biome on all staged files. Commits are **blocked** if lint checks fail.

### How It Works

```mermaid
sequenceDiagram
    participant D as Developer
    participant G as git commit
    participant H as Husky
    participant LS as lint-staged
    participant B as Biome

    D->>G: git commit -m "..."
    G->>H: pre-commit hook fires
    H->>LS: bunx lint-staged
    LS->>B: biome check --write (staged .ts/.tsx/.js/.jsx)
    LS->>B: biome format --write (staged .json/.css/.md)
    B-->>LS: Pass or fail
    LS-->>H: Exit code
    H-->>G: Allow commit or block
```

### Configuration

**Husky hook** (`.husky/pre-commit`):
```bash
bunx lint-staged
```

**lint-staged config** (`package.json`):
```json
{
  "lint-staged": {
    "*.{ts,tsx,js,jsx}": [
      "bunx biome check --write --no-errors-on-unmatched --files-ignore-unknown=true"
    ],
    "*.{json,css,md}": [
      "bunx biome format --write --no-errors-on-unmatched --files-ignore-unknown=true"
    ]
  }
}
```

### What Biome Checks

The full Biome configuration is in `biome.json`. Key rules enabled:

| Category | Rules | Severity |
|----------|-------|----------|
| Correctness | Unused imports, unused variables, exhaustive deps | warn |
| Style | `useConst`, `useImportType`, no non-null assertion | warn/error |
| Complexity | Cognitive complexity limit (20), no forEach | warn |
| Security | No `dangerouslySetInnerHTML` | error |
| Performance | No accumulating spread, no delete operator | warn |
| Formatting | 2-space indent, double quotes, semicolons, trailing commas | auto-fix |
| Imports | Organize and sort imports alphabetically | auto-fix |

### Bypassing (Emergency Only)

```bash
git commit --no-verify -m "emergency fix"
```

This skips the pre-commit hook. Use only for genuine emergencies and follow up with a proper commit.

---

## Layer 2: PR-Level AI Review (CodeRabbit)

CodeRabbit automatically reviews every pull request opened against the repository. It posts inline comments, a PR summary, sequence diagrams of changes, and a walkthrough.

### Configuration

`.coderabbit.yaml` in the repo root. Key settings:

| Setting | Value | Purpose |
|---------|-------|---------|
| `profile` | `assertive` | Focuses on real bugs, not nits |
| `request_changes_workflow` | `true` | Requests changes (not just comments) for real issues |
| `high_level_summary` | `true` | Auto-generates a PR summary |
| `sequence_diagrams` | `true` | Generates sequence diagrams of changes |
| `tone_instructions` | Concise, skip style nits Biome catches | Avoids duplicating Biome's job |

### Path-Specific Review Instructions

CodeRabbit has tailored instructions for different parts of the codebase:

| Path | Review Focus |
|------|-------------|
| `src/server/**` | Missing authPlugin, missing TypeBox validation, SQL injection, wallet not lowercased |
| `src/db/**` | Missing indexes, missing timestamps, raw SQL usage |
| `src/app/**/*.tsx` | Unnecessary `"use client"`, missing error boundaries, hardcoded env vars |
| `src/lib/**` | Secrets not in env vars, missing validation, `any` types |

### Interacting with CodeRabbit

- **Trigger full review**: Comment `@coderabbitai full review` on any PR
- **Ask about changes**: Comment `@coderabbitai explain this change` on specific lines
- **Resolve suggestions**: Click "Resolve" on CodeRabbit comments after fixing
- **Chat**: Reply to any CodeRabbit comment to ask follow-up questions

### Adding Path Instructions

Edit `.coderabbit.yaml` under `reviews.path_instructions`:

```yaml
path_instructions:
  - path: "src/new-feature/**"
    instructions: |
      Check for:
      - Specific concern for this feature
      - Another concern
```

---

## Developer Checklist

### Before You Code

- [ ] Cursor rules are active (check `.cursor/rules/` has 5 `.mdc` files)
- [ ] Third-party skills enabled in Cursor settings (for hooks)
- [ ] Dev server running: `bun run dev`

### Before You Commit

- [ ] Run `bun run lint:biome` to check the full project
- [ ] Run `bunx tsc --noEmit` to verify no new type errors
- [ ] Review your changes: `git diff` for unstaged, `git diff --cached` for staged
- [ ] Husky pre-commit hook will auto-run on `git commit` (don't skip it)

### Before You Merge

- [ ] PR has been reviewed by CodeRabbit (automatic)
- [ ] All CodeRabbit suggestions addressed or resolved
- [ ] No unresolved conversations on the PR
- [ ] CI checks pass (if configured)

---

## Commands Reference

| Command | What It Does |
|---------|-------------|
| `bun run lint` | Run Next.js ESLint |
| `bun run lint:biome` | Run Biome check + auto-fix on entire project |
| `bun run lint:biome:ci` | Run Biome in CI mode (no auto-fix, exit code on errors) |
| `bun run format` | Run Biome formatter on entire project |
| `bunx biome check --write src/server/` | Lint + format a specific directory |
| `bunx biome check --write src/server/index.ts` | Lint + format a single file |
| `bunx tsc --noEmit` | TypeScript type check (no output files) |
| `git commit --no-verify` | Skip pre-commit hook (emergency only) |

---

## Configuration Files Map

| File | Purpose | Shared in Git |
|------|---------|---------------|
| `.cursor/rules/*.mdc` | AI generation guidance (5 rule files) | Yes |
| `.claude/settings.json` | Claude Code hooks (PostToolUse, Stop, PreToolUse) | Yes |
| `biome.json` | Biome linter + formatter config (300+ rules) | Yes |
| `.husky/pre-commit` | Git pre-commit hook (runs lint-staged) | Yes |
| `package.json` (lint-staged) | Defines which files get which Biome checks | Yes |
| `.coderabbit.yaml` | CodeRabbit AI review config + path instructions | Yes |
| `eslint.config.mjs` | ESLint config (Next.js core-web-vitals) | Yes |

---

## Adding New Quality Rules

### Cursor Rule
Create `.cursor/rules/my-rule.mdc` with frontmatter (`description`, `globs` or `alwaysApply`). Keep under 50 lines.

### Biome Rule
Edit `biome.json` under `linter.rules.<category>`. See [Biome rules reference](https://biomejs.dev/linter/rules/).

### CodeRabbit Path Instruction
Edit `.coderabbit.yaml` under `reviews.path_instructions`. Add a `path` glob and `instructions` block.

### Claude Code Hook
Edit `.claude/settings.json`. Add a hook under the appropriate event (`PreToolUse`, `PostToolUse`, `Stop`). Use exit code 2 to block on failure.

### Pre-Commit Check
Edit `package.json` under `lint-staged` to add new file patterns or commands. The Husky hook in `.husky/pre-commit` runs `bunx lint-staged` which reads this config.
