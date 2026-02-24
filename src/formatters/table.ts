import Table from "cli-table3";
import chalk from "chalk";
import type {
  OverviewMetricsResponse,
  ChartDataResponse,
  ChartOptionsResponse,
} from "../api/types.js";

export function formatOverviewTable(data: OverviewMetricsResponse): string {
  const table = new Table({
    head: [
      chalk.bold("Metric"),
      chalk.bold("Value"),
      chalk.bold("Period"),
      chalk.bold("Last Updated"),
    ],
    style: { head: [] },
  });

  for (const metric of data.metrics) {
    table.push([
      metric.name,
      metric.unit === "$"
        ? `${metric.unit}${metric.value.toLocaleString()}`
        : metric.value.toLocaleString(),
      metric.period,
      metric.last_updated_at_iso8601,
    ]);
  }

  return table.toString();
}

export function formatChartTable(data: ChartDataResponse): string {
  const lines: string[] = [];

  // Header info
  lines.push(chalk.bold(data.display_name));
  if (data.description) {
    lines.push(chalk.dim(data.description));
  }
  lines.push(chalk.dim(`Resolution: ${data.resolution}`));
  lines.push("");

  // Data table
  if (data.values.length > 0) {
    const table = new Table({
      head: [chalk.bold("Date"), chalk.bold("Value")],
      style: { head: [] },
    });

    for (const row of data.values) {
      if (Array.isArray(row) && row.length >= 2) {
        const date = typeof row[0] === "number"
          ? new Date(row[0] * 1000).toISOString().split("T")[0]
          : String(row[0]);
        const value = typeof row[1] === "number"
          ? data.yaxis === "$"
            ? `$${row[1].toLocaleString()}`
            : row[1].toLocaleString()
          : String(row[1]);
        table.push([date, value]);
      }
    }

    lines.push(table.toString());
  } else {
    lines.push(chalk.yellow("No data available for the specified range."));
  }

  // Summary
  if (data.summary && Object.keys(data.summary).length > 0) {
    lines.push("");
    lines.push(chalk.bold("Summary:"));
    for (const [key, value] of Object.entries(data.summary)) {
      lines.push(`  ${key}: ${value}`);
    }
  }

  return lines.join("\n");
}

export function formatChartOptionsTable(data: ChartOptionsResponse): string {
  const lines: string[] = [];

  // Resolutions
  if (data.resolutions && data.resolutions.length > 0) {
    lines.push(chalk.bold("Resolutions:"));
    const resTable = new Table({
      head: [chalk.bold("ID"), chalk.bold("Name")],
      style: { head: [] },
    });
    for (const r of data.resolutions) {
      resTable.push([r.id, r.display_name]);
    }
    lines.push(resTable.toString());
    lines.push("");
  }

  // Segments
  if (data.segments && data.segments.length > 0) {
    lines.push(chalk.bold("Segments:"));
    const segTable = new Table({
      head: [chalk.bold("ID"), chalk.bold("Name"), chalk.bold("Group")],
      style: { head: [] },
    });
    for (const s of data.segments) {
      segTable.push([s.id, s.display_name, s.group_display_name]);
    }
    lines.push(segTable.toString());
    lines.push("");
  }

  // Filters
  if (data.filters && data.filters.length > 0) {
    lines.push(chalk.bold("Filters:"));
    const filterTable = new Table({
      head: [chalk.bold("ID"), chalk.bold("Name"), chalk.bold("Group"), chalk.bold("Options Count")],
      style: { head: [] },
    });
    for (const f of data.filters) {
      filterTable.push([f.id, f.display_name, f.group_display_name, String(f.options.length)]);
    }
    lines.push(filterTable.toString());
    lines.push("");
  }

  // User Selectors
  if (data.user_selectors && Object.keys(data.user_selectors).length > 0) {
    lines.push(chalk.bold("Selectors:"));
    const selTable = new Table({
      head: [chalk.bold("Name"), chalk.bold("Display Name"), chalk.bold("Default"), chalk.bold("Options")],
      style: { head: [] },
    });
    for (const [key, sel] of Object.entries(data.user_selectors)) {
      selTable.push([
        key,
        sel.display_name,
        sel.default,
        sel.options.map((o) => o.display_name).join(", "),
      ]);
    }
    lines.push(selTable.toString());
  }

  return lines.join("\n");
}
