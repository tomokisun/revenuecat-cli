import { Command } from "commander";
import { RevenueCatClient } from "../api/client.js";
import { resolveConfig } from "../config/loader.js";
import { formatOutput } from "../formatters/index.js";
import { CHART_NAMES } from "../utils/constants.js";
import type { ChartName } from "../api/types.js";

export function createChartOptionsCommand(): Command {
  const cmd = new Command("chart-options")
    .description(
      `List available options (resolutions, segments, filters, selectors) for a chart.
Use this command to discover valid parameter values before querying chart data.
Returns the available resolutions (day/week/month), segment dimensions (country/store/product),
filter fields and their allowed values, and chart-specific selectors.`
    )
    .argument("<chart_name>", "Chart name (same values as \"rc chart\" command)")
    .option("--realtime", "Get options for realtime charts (default)")
    .option("--no-realtime", "Get options for non-realtime (legacy) charts")
    .action(async (chartName: string, options, command) => {
      if (!CHART_NAMES.includes(chartName as ChartName)) {
        console.error(`Error: Invalid chart name "${chartName}".`);
        console.error("Run \"rc chart --help\" to see all available chart names.");
        process.exit(1);
      }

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

      const data = await client.getChartOptions(
        config.projectId,
        chartName as ChartName,
        { realtime: options.realtime }
      );

      console.log(formatOutput(data, "chart-options", config.defaultFormat));
    });

  cmd.addHelpText(
    "after",
    `
Examples:
  $ rc chart-options revenue                     # List options for revenue chart
  $ rc chart-options mrr --format json           # Output as JSON
  $ rc chart-options actives --no-realtime       # Options for legacy chart version

Typical output (table format):
  Resolutions:
    ID  | Name
    0   | day
    1   | week
    2   | month

  Segments:
    ID              | Name            | Group
    country         | Country         | Geography
    store           | Store           | Platform
    product_duration| Duration        | Product

  Filters:
    ID              | Name            | Group           | Options Count
    country         | Country         | Geography       | 50
    store           | Store           | Platform        | 3

Usage with "rc chart":
  $ rc chart-options revenue                             # Step 1: discover options
  $ rc chart revenue --resolution 2 --segment country    # Step 2: use discovered IDs
`
  );

  return cmd;
}
