import { Command } from "commander";
import { RevenueCatClient } from "../api/client.js";
import { resolveConfig } from "../config/loader.js";
import { formatOutput } from "../formatters/index.js";
import type { CurrencyCode } from "../api/types.js";
import { CURRENCY_CODES } from "../utils/constants.js";

export function createOverviewCommand(): Command {
  const cmd = new Command("overview")
    .description(
      `Fetch overview metrics for a project.
Returns key metrics: Active Trials, Active Subscriptions, MRR, Revenue (28d), New Customers, Active Users.
Each metric includes its current value, measurement period, and last updated timestamp.`
    )
    .option(
      "--currency <code>",
      `Convert monetary values to this currency.\nSupported: ${CURRENCY_CODES.join(", ")}`
    )
    .action(async (options, command) => {
      const globalOpts = command.optsWithGlobals();
      const config = await resolveConfig({
        apiKey: globalOpts.apiKey,
        projectId: globalOpts.projectId,
        format: globalOpts.format,
      });

      const client = new RevenueCatClient({
        apiKey: config.apiKey,
        verbose: globalOpts.verbose,
      });

      const data = await client.getOverviewMetrics(config.projectId, {
        currency: options.currency as CurrencyCode | undefined,
      });

      console.log(formatOutput(data, "overview", config.defaultFormat));
    });

  cmd.addHelpText(
    "after",
    `
Examples:
  $ rc overview                        # Show all metrics in table format
  $ rc overview --format json           # Output raw JSON response
  $ rc overview --currency JPY          # Show monetary values in JPY

Output (table format):
  ┌──────────────────────┬────────────┬────────┬──────────────────────────┐
  │ Metric               │ Value      │ Period │ Last Updated             │
  ├──────────────────────┼────────────┼────────┼──────────────────────────┤
  │ Active Trials        │ 1,234      │ P0D    │ 2025-01-15 09:00:00 UTC  │
  │ MRR                  │ $56,789    │ P0D    │ 2025-01-15 09:00:00 UTC  │
  │ Revenue              │ $123,456   │ P28D   │ 2025-01-15 09:00:00 UTC  │
  └──────────────────────┴────────────┴────────┴──────────────────────────┘

Notes:
  - Period "P0D" = point-in-time metric, "P28D" = last 28 days
  - Revenue and MRR update in near real-time; New Customers and Active Users may lag 1-2 hours
`
  );

  return cmd;
}
