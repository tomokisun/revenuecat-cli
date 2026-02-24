import { formatJson } from "./json.js";
import {
  formatOverviewTable,
  formatChartTable,
  formatChartOptionsTable,
} from "./table.js";
import type {
  OverviewMetricsResponse,
  ChartDataResponse,
  ChartOptionsResponse,
} from "../api/types.js";

export type OutputFormat = "json" | "table";
export type DataType = "overview" | "chart" | "chart-options";

export function formatOutput(
  data: OverviewMetricsResponse | ChartDataResponse | ChartOptionsResponse,
  dataType: DataType,
  format: OutputFormat
): string {
  if (format === "json") {
    return formatJson(data);
  }

  switch (dataType) {
    case "overview":
      return formatOverviewTable(data as OverviewMetricsResponse);
    case "chart":
      return formatChartTable(data as ChartDataResponse);
    case "chart-options":
      return formatChartOptionsTable(data as ChartOptionsResponse);
  }
}
