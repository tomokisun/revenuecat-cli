import { Command } from "commander";
import { RevenueCatClient } from "../api/client.js";
import { resolveConfig } from "../config/loader.js";
import { formatOutput } from "../formatters/index.js";
import { CHART_NAMES } from "../utils/constants.js";
import type { ChartName, ChartFilter, ChartParams, AggregateType } from "../api/types.js";

function parseFilter(filterStr: string): ChartFilter {
  const eqIndex = filterStr.indexOf("=");
  if (eqIndex === -1) {
    throw new Error(`Invalid filter format: "${filterStr}". Expected: name=value1,value2`);
  }
  const name = filterStr.slice(0, eqIndex);
  const values = filterStr.slice(eqIndex + 1).split(",").map((v) => v.trim());
  return { name, values };
}

function collectFilter(value: string, previous: string[]): string[] {
  return previous.concat([value]);
}

const CHART_NAMES_HELP = `Chart name to query. Available charts grouped by category:

  Revenue:        revenue, arr, mrr, mrr_movement
  Subscriptions:  actives, actives_movement, actives_new, subscription_status
  Trials:         trials, trials_movement, trials_new
  Customers:      customers_new, customers_active
  Conversion:     conversion_to_paying, trial_conversion_rate
  Churn:          churn, refund_rate
  LTV:            ltv_per_customer, ltv_per_paying_customer
  Retention:      subscription_retention, cohort_explorer`;

export function createChartCommand(): Command {
  const cmd = new Command("chart")
    .description(
      `Fetch time-series chart data for a specific metric.
Returns data points (date + value pairs), optional segment breakdowns, and summary statistics.
Use "rc chart-options <chart_name>" to discover available filters, segments, and resolutions for each chart.`
    )
    .argument("<chart_name>", CHART_NAMES_HELP)
    .option("--start-date <date>", "Start date in ISO 8601 format (e.g. 2025-01-01)")
    .option("--end-date <date>", "End date in ISO 8601 format (e.g. 2025-12-31)")
    .option("--resolution <id>", "Time bucket resolution. Run \"rc chart-options <chart>\" to list available IDs (e.g. 0=day, 1=week, 2=month)")
    .option("--segment <id>", "Group data by dimension (e.g. country, store, product_duration). Run \"rc chart-options <chart>\" to list available segments")
    .option("--currency <code>", "Convert monetary values to this currency (e.g. USD, JPY, EUR)")
    .option("--aggregate <types...>", "Return only aggregate values instead of time-series. Values: average, total")
    .option("--realtime", "Use realtime chart data (default)")
    .option("--no-realtime", "Use non-realtime (legacy) chart data")
    .option(
      "--filter <name=values>",
      `Filter chart data. Repeatable. Format: name=value1,value2
                                 Available filter names depend on chart (use "rc chart-options <chart>")
                                 Example: --filter country=US,UK --filter store=app_store`,
      collectFilter,
      []
    )
    .option(
      "--custom-filter <name=values>",
      `Filter by custom subscriber attribute (experimental). Repeatable.
                                 Format: attribute_name=value1,value2
                                 Example: --custom-filter plan_type=premium`,
      collectFilter,
      []
    )
    .option("--selectors <json>", "Chart-specific selectors as raw JSON string (e.g. '{\"revenue_type\":\"proceeds\"}')")
    .action(async (chartName: string, options, command) => {
      if (!CHART_NAMES.includes(chartName as ChartName)) {
        console.error(`Error: Invalid chart name "${chartName}".`);
        console.error("");
        console.error("Available chart names:");
        console.error("  Revenue:        revenue, arr, mrr, mrr_movement");
        console.error("  Subscriptions:  actives, actives_movement, actives_new, subscription_status");
        console.error("  Trials:         trials, trials_movement, trials_new");
        console.error("  Customers:      customers_new, customers_active");
        console.error("  Conversion:     conversion_to_paying, trial_conversion_rate");
        console.error("  Churn:          churn, refund_rate");
        console.error("  LTV:            ltv_per_customer, ltv_per_paying_customer");
        console.error("  Retention:      subscription_retention, cohort_explorer");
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

      const filters: ChartFilter[] = [];
      for (const f of options.filter as string[]) {
        filters.push(parseFilter(f));
      }
      for (const f of options.customFilter as string[]) {
        filters.push(parseFilter(f));
      }

      const params: ChartParams = {
        start_date: options.startDate,
        end_date: options.endDate,
        resolution: options.resolution,
        segment: options.segment,
        currency: options.currency,
        aggregate: options.aggregate as AggregateType[] | undefined,
        realtime: options.realtime,
        selectors: options.selectors,
      };

      if (filters.length > 0) {
        params.filters = JSON.stringify(filters);
      }

      const data = await client.getChartData(
        config.projectId,
        chartName as ChartName,
        params
      );

      console.log(formatOutput(data, "chart", config.defaultFormat));
    });

  cmd.addHelpText(
    "after",
    `
Examples:
  Basic usage:
    $ rc chart revenue                                         # Revenue chart with defaults
    $ rc chart mrr --start-date 2025-01-01 --end-date 2025-06-30

  With resolution and segment:
    $ rc chart revenue --resolution 2 --segment country        # Monthly revenue by country
    $ rc chart actives --resolution 0                          # Daily active subscriptions

  With filters:
    $ rc chart revenue --filter country=US,UK                  # Only US and UK
    $ rc chart mrr --filter store=app_store --filter country=JP

  With custom attribute filter (experimental):
    $ rc chart revenue --custom-filter plan_type=premium       # Filter by custom attribute

  Aggregate only (no time-series, just summary):
    $ rc chart revenue --aggregate total average               # Total and average revenue

  JSON output for piping:
    $ rc chart revenue --format json | jq '.values'
    $ rc chart mrr --format json --start-date 2025-01-01 > mrr_data.json

Workflow:
  1. Run "rc chart-options <chart>" to see available filters, segments, and resolutions
  2. Use the IDs from chart-options as values for --resolution, --segment, and --filter
  3. Combine multiple --filter flags to narrow down data
`
  );

  return cmd;
}
