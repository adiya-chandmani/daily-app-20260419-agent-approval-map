# Agent Approval Map

A fast daily-build app inspired by the April 2026 spike in AI workflow automation, agent ops tooling, and human-in-the-loop approval patterns.

## Today's trend

**Chosen trend:** AI workflow automation and agent operations are trending across Product Hunt, Product Hunt weekly recaps, workflow tooling blogs, and GitHub trend roundups.

### Why this trend won

- It appeared across multiple fresh sources in the last week, not just one launch site.
- The recurring pattern was not "bigger autonomous agents" but "safer, more observable workflows".
- It is realistically buildable in one day as a scoped planning tool instead of a full automation platform.

## Problem

Teams want AI workflows now, but most early ideas still blur the line between draft assistance and fully autonomous actions.

## Solution

Agent Approval Map turns a workflow idea into a compact approval map, risk review, and launch brief for a guarded v1.

## Core features

1. Score whether a workflow is approval-ready for a first pilot.
2. Generate a stage-by-stage approval map that shows who must review what.
3. Highlight failure hotspots, guardrails, and explicit v1 scope cuts.

## Scope cuts

- No live AI, CRM, email, or database integrations.
- No autonomous sending, publishing, or spending.
- No auth, billing, or durable workflow engine.

## Tech stack

- React
- TypeScript
- Vite
- Vitest
- ESLint

## Run locally

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

## Test

```bash
npm run test
npm run lint
```
