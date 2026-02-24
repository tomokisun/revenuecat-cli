import { CHART_NAMES, CURRENCY_CODES, AGGREGATE_TYPES } from "../utils/constants.js";

// ---- Derived Types ----
export type ChartName = (typeof CHART_NAMES)[number];
export type CurrencyCode = (typeof CURRENCY_CODES)[number];
export type AggregateType = (typeof AGGREGATE_TYPES)[number];

// ---- Filter Types ----
export interface ChartFilter {
  name: string;
  values: string[];
}

// ---- Request Params ----
export interface OverviewParams {
  currency?: CurrencyCode;
}

export interface ChartParams {
  start_date?: string;
  end_date?: string;
  resolution?: string;
  segment?: string;
  currency?: CurrencyCode;
  aggregate?: AggregateType[];
  realtime?: boolean;
  filters?: string; // JSON string of ChartFilter[]
  selectors?: string; // JSON string
}

export interface ChartOptionsParams {
  realtime?: boolean;
}

// ---- Response Types ----

// Overview Metrics
export interface OverviewMetric {
  object: "overview_metric";
  id: string;
  name: string;
  description: string;
  unit: string;
  period: string;
  value: number;
  last_updated_at: number;
  last_updated_at_iso8601: string;
}

export interface OverviewMetricsResponse {
  object: "overview_metrics";
  metrics: OverviewMetric[];
}

// Chart Data
export interface ChartDataResponse {
  object: "chart_data";
  category: string;
  display_type: string;
  display_name: string;
  description: string;
  documentation_link: string;
  last_computed_at: number;
  start_date: number;
  end_date: number;
  yaxis_currency: string;
  filtering_allowed: boolean;
  segmenting_allowed: boolean;
  resolution: string;
  values: unknown[][];
  summary: Record<string, unknown>;
  yaxis: string;
  segments: ChartSegment[];
  segments_limit: number;
  measures: unknown[];
  user_selectors: Record<string, string>;
  unsupported_params: {
    filters: string[];
    segment: string;
  };
}

export interface ChartSegment {
  id: string;
  display_name: string;
}

// Chart Options
export interface ChartOptionsResponse {
  object: "chart_options";
  resolutions: ChartOptionItem[];
  segments: ChartSegmentOption[];
  filters: ChartFilterOption[];
  user_selectors: Record<string, ChartSelectorOption>;
}

export interface ChartOptionItem {
  id: string;
  display_name: string;
}

export interface ChartSegmentOption {
  id: string;
  display_name: string;
  group_display_name: string;
}

export interface ChartFilterOption {
  id: string;
  display_name: string;
  group_display_name: string;
  options: ChartOptionItem[];
}

export interface ChartSelectorOption {
  default: string;
  display_name: string;
  options: ChartOptionItem[];
}

// Error
export interface ApiErrorResponse {
  type: string;
  message: string;
  retryable: boolean;
  doc_url?: string;
}
