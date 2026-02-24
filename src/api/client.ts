import { BASE_URL } from "../utils/constants.js";
import {
  AuthenticationError,
  ForbiddenError,
  NotFoundError,
  RateLimitError,
  RevenueCatError,
} from "../utils/errors.js";
import type {
  ApiErrorResponse,
  ChartDataResponse,
  ChartName,
  ChartOptionsParams,
  ChartOptionsResponse,
  ChartParams,
  OverviewMetricsResponse,
  OverviewParams,
} from "../api/types.js";
import { endpoints } from "./endpoints.js";

interface ClientOptions {
  apiKey: string;
  baseUrl?: string;
  verbose?: boolean;
}

export class RevenueCatClient {
  private readonly apiKey: string;
  private readonly baseUrl: string;
  private readonly verbose: boolean;

  constructor(options: ClientOptions) {
    this.apiKey = options.apiKey;
    this.baseUrl = options.baseUrl ?? BASE_URL;
    this.verbose = options.verbose ?? false;
  }

  private async request<T>(
    path: string,
    queryParams?: Record<string, string | string[] | boolean | undefined>
  ): Promise<T> {
    const url = new URL(`${this.baseUrl}${path}`);

    if (queryParams) {
      for (const [key, value] of Object.entries(queryParams)) {
        if (value === undefined) continue;
        if (Array.isArray(value)) {
          url.searchParams.set(key, value.join(","));
        } else if (typeof value === "boolean") {
          url.searchParams.set(key, String(value));
        } else {
          url.searchParams.set(key, value);
        }
      }
    }

    const maxRetries = 3;

    for (let attempt = 0; attempt < maxRetries; attempt++) {
      if (this.verbose) {
        console.error(`[revenuecat] ${attempt > 0 ? `(retry ${attempt}) ` : ""}GET ${url.toString()}`);
      }

      const response = await fetch(url.toString(), {
        method: "GET",
        headers: {
          Authorization: `Bearer ${this.apiKey}`,
          Accept: "application/json",
        },
      });

      if (this.verbose) {
        console.error(`[revenuecat] HTTP ${response.status}`);
      }

      if (response.ok) {
        return (await response.json()) as T;
      }

      if (response.status === 401) {
        throw new AuthenticationError();
      }

      if (response.status === 403) {
        throw new ForbiddenError("charts_metrics");
      }

      if (response.status === 404) {
        throw new NotFoundError(path);
      }

      if (response.status === 429) {
        const retryAfterHeader = response.headers.get("Retry-After");
        const retryAfterSeconds = retryAfterHeader
          ? parseInt(retryAfterHeader, 10)
          : 60;
        const retryAfterMs = retryAfterSeconds * 1000;

        if (attempt < maxRetries - 1) {
          if (this.verbose) {
            console.error(
              `[revenuecat] Rate limited. Retrying after ${retryAfterSeconds}s...`
            );
          }
          await Bun.sleep(retryAfterMs);
          continue;
        }

        throw new RateLimitError(retryAfterMs);
      }

      // Other errors
      let errorMessage = `HTTP ${response.status}`;
      try {
        const errorBody = (await response.json()) as ApiErrorResponse;
        if (errorBody.message) {
          errorMessage = errorBody.message;
        }
      } catch {
        // ignore parse errors
      }

      throw new RevenueCatError(errorMessage);
    }

    // Should not reach here, but TypeScript needs a return
    throw new RevenueCatError("Unexpected error: max retries exceeded");
  }

  async getOverviewMetrics(
    projectId: string,
    params?: OverviewParams
  ): Promise<OverviewMetricsResponse> {
    const path = endpoints.overviewMetrics(projectId);
    return this.request<OverviewMetricsResponse>(path, {
      currency: params?.currency,
    });
  }

  async getChartData(
    projectId: string,
    chartName: ChartName,
    params?: ChartParams
  ): Promise<ChartDataResponse> {
    const path = endpoints.chartData(projectId, chartName);
    return this.request<ChartDataResponse>(path, {
      start_date: params?.start_date,
      end_date: params?.end_date,
      resolution: params?.resolution,
      segment: params?.segment,
      currency: params?.currency,
      aggregate: params?.aggregate,
      realtime: params?.realtime,
      filters: params?.filters,
      selectors: params?.selectors,
    });
  }

  async getChartOptions(
    projectId: string,
    chartName: ChartName,
    params?: ChartOptionsParams
  ): Promise<ChartOptionsResponse> {
    const path = endpoints.chartOptions(projectId, chartName);
    return this.request<ChartOptionsResponse>(path, {
      realtime: params?.realtime,
    });
  }
}
