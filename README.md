# @tomokisun/revenuecat-cli

CLI for the RevenueCat REST API v2 Charts & Metrics endpoints.

## Install

Requires [Bun](https://bun.sh/) runtime.

```bash
npm install -g @tomokisun/revenuecat-cli
```

## Setup

```bash
rc config init
```

Or set environment variables `REVENUECAT_API_KEY` and `REVENUECAT_PROJECT_ID`.

## Commands

| Command | Description |
|---------|-------------|
| `rc overview` | Project summary metrics (MRR, revenue, active subs, etc.) |
| `rc chart <name>` | Time-series chart data |
| `rc chart-options <name>` | Available filters, segments, and resolutions |
| `rc config <sub>` | Manage CLI configuration |
| `rc skill <sub>` | Manage Claude Code skill installation |

Run `rc --help` or `rc <command> --help` for details.

## Claude Code Integration

Install the skill for Claude Code:

```bash
rc skill install
```

Or install as a Claude Code plugin:

```bash
claude plugin install github:tomokisun/revenuecat-cli
```

## License

MIT
