#!/usr/bin/env bun

import { Command } from "commander";
import chalk from "chalk";
import { createOverviewCommand } from "./commands/overview.js";
import { createChartCommand } from "./commands/chart.js";
import { createChartOptionsCommand } from "./commands/chart-options.js";
import { createConfigCommand } from "./commands/config.js";
import { createSkillCommand } from "./commands/skill.js";
import {
  RevenueCatError,
  AuthenticationError,
  RateLimitError,
  ForbiddenError,
  NotFoundError,
} from "./utils/errors.js";

const program = new Command();

program
  .name("rc")
  .description(
    `RevenueCat API v2 CLI — Charts & Metrics

Fetch chart data, overview metrics, and chart options from the RevenueCat REST API v2.
Requires an API key (sk_xxx) with charts_metrics permissions.`
  )
  .version("1.0.0")
  .option("--format <format>", "Output format: \"json\" outputs raw API response, \"table\" outputs human-readable table (default: \"table\")")
  .option("--project-id <id>", "RevenueCat project ID (e.g. proj1ab2c3d4). Overrides REVENUECAT_PROJECT_ID env var and config file")
  .option("--api-key <key>", "RevenueCat API secret key (sk_xxx). Overrides REVENUECAT_API_KEY env var and config file")
  .option("--verbose", "Print HTTP request URL and response status to stderr for debugging");

program.addCommand(createOverviewCommand());
program.addCommand(createChartCommand());
program.addCommand(createChartOptionsCommand());
program.addCommand(createConfigCommand());
program.addCommand(createSkillCommand());

program.addHelpText(
  "after",
  `
Configuration:
  Config file:    ~/.config/revenuecat/config.json
  Env vars:       REVENUECAT_API_KEY, REVENUECAT_PROJECT_ID
  Priority:       CLI flags > environment variables > config file

Getting Started:
  $ rc config init                          # Interactive setup (API key + project ID)
  $ rc overview                             # View project metrics summary
  $ rc chart revenue --start-date 2025-01-01 --end-date 2025-01-31
  $ rc chart-options revenue                # See available filters, segments, resolutions
  $ rc skill install                           # Install Claude Code skills

Rate Limits:
  RevenueCat Charts API allows 5 requests per minute. The CLI automatically
  retries on 429 responses (up to 3 times) with Retry-After backoff.
`
);

function handleError(error: unknown): never {
  if (error instanceof AuthenticationError) {
    console.error(chalk.red("Authentication Error:"), error.message);
    process.exit(1);
  }
  if (error instanceof ForbiddenError) {
    console.error(chalk.red("Permission Error:"), error.message);
    process.exit(1);
  }
  if (error instanceof RateLimitError) {
    console.error(chalk.yellow("Rate Limited:"), error.message);
    process.exit(2);
  }
  if (error instanceof NotFoundError) {
    console.error(chalk.red("Not Found:"), error.message);
    process.exit(1);
  }
  if (error instanceof RevenueCatError) {
    console.error(chalk.red("Error:"), error.message);
    process.exit(1);
  }
  if (error instanceof Error) {
    console.error(chalk.red("Error:"), error.message);
    process.exit(1);
  }
  console.error(chalk.red("Unexpected error:"), error);
  process.exit(1);
}

program.parseAsync(process.argv).catch(handleError);
