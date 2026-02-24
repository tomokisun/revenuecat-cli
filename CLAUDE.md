# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

RevenueCat CLI (`rc`) - A TypeScript CLI for RevenueCat REST API v2 Charts & Metrics endpoints. Built with Bun runtime and Commander.js.

## Build & Development Commands

```bash
# Install dependencies
bun install

# Run in development (with watch mode)
bun run dev

# Run directly
bun run start

# Type checking
bun run typecheck

# Run tests
bun test

# Build compiled binary (runs prebuild to embed skills first)
bun run build

# Link for local development
bun run link
```

The `prebuild` step (`bun run scripts/embed-skills.ts`) reads `skills/rc/SKILL.md` and generates `src/skills/embedded.ts`. This file is auto-generated — edit `SKILL.md` instead.

## Architecture

### Layers

1. **Entry Point** (`src/index.ts`) — Registers Commander.js commands, global options (`--format`, `--project-id`, `--api-key`, `--verbose`), and centralized error handling. Exit codes: 0 success, 1 error, 2 rate limit.

2. **Commands** (`src/commands/`) — Each file exports a Commander `Command`. Pattern: resolve config (CLI args > env vars > config file), create API client, call API, format output.
   - `overview.ts` — Project summary metrics (MRR, active subscriptions, etc.)
   - `chart.ts` — Time-series chart data with filters/segments
   - `chart-options.ts` — Discover available filters, segments, resolutions
   - `config.ts` — Manage `~/.config/revenuecat/config.json`
   - `skill.ts` — Install/uninstall Claude Code skills

3. **API Client** (`src/api/client.ts`) — `RevenueCatClient` class with three methods: `getOverviewMetrics()`, `getChartData()`, `getChartOptions()`. Includes automatic retry on HTTP 429 with exponential backoff (max 3 attempts, respects Retry-After header). Uses native Bun fetch.

4. **API Types & Endpoints** (`src/api/types.ts`, `src/api/endpoints.ts`) — Request/response types and URL builders for base URL `https://api.revenuecat.com/v2`.

5. **Configuration** (`src/config/`) — Resolution order: CLI flags > env vars (`REVENUECAT_API_KEY`, `REVENUECAT_PROJECT_ID`) > config file (`~/.config/revenuecat/config.json`). Uses `Bun.file()` for file I/O.

6. **Formatters** (`src/formatters/`) — Two output formats: `json` (raw) and `table` (cli-table3 ASCII tables). Dispatched via `src/formatters/index.ts`.

7. **Error Handling** (`src/utils/errors.ts`) — Custom error hierarchy: `RevenueCatError` base, with `AuthenticationError` (401), `ForbiddenError` (403), `NotFoundError` (404), `RateLimitError` (429), `ConfigError`.

8. **Constants** (`src/utils/constants.ts`) — 21 chart names, 12 currency codes, aggregate types.

### Claude Code Integration

- Skill definition lives in `skills/rc/SKILL.md` (source of truth)
- `scripts/embed-skills.ts` embeds it into `src/skills/embedded.ts` at build time
- Installable via `rc skill install` or `claude plugin install github:tomokisun/revenuecat-cli`

## Key Conventions

- **Runtime:** Bun (>= 1.0.0) — not Node.js
- **Module system:** ESNext modules with `.js` extensions in imports
- **Strict TypeScript** with `bundler` module resolution
- **Async/await** for all I/O operations
- **chalk** for terminal colors (green=success, yellow=warning, red=error)
- **No tests or CI currently exist** — test infrastructure is configured but empty
