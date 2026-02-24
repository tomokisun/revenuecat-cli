---
name: rc
description: Use the RevenueCat CLI (`rc`) to fetch chart data, overview metrics, and chart options from the RevenueCat API v2. Use when the user asks about RevenueCat metrics, revenue data, subscription analytics, MRR, churn, or wants to query RevenueCat charts programmatically.
---

# RevenueCat CLI (`rc`)

CLI for the RevenueCat REST API v2 Charts & Metrics endpoints.

## Setup

Run `rc config init` for interactive setup, or set env vars `REVENUECAT_API_KEY` and `REVENUECAT_PROJECT_ID`.

## Commands

| Command | Purpose |
|---------|---------|
| `rc overview` | Project summary metrics (MRR, revenue, active subs, etc.) |
| `rc chart <name>` | Time-series chart data for a specific metric |
| `rc chart-options <name>` | Available filters, segments, and resolutions for a chart |
| `rc config <sub>` | Manage CLI configuration |
| `rc skill <sub>` | Manage Claude Code skill installation |

## Workflow

1. Run `rc chart-options <chart>` to discover available filters, segments, and resolutions.
2. Use the discovered values with `rc chart <chart>` to query data.

## Details

Run `rc --help` or `rc <command> --help` for full option details and usage examples.
