import { describe, it, expect } from "bun:test";
import {
  BASE_URL,
  CHART_NAMES,
  CURRENCY_CODES,
  AGGREGATE_TYPES,
} from "../src/utils/constants.js";
import {
  RevenueCatError,
  AuthenticationError,
  ForbiddenError,
  RateLimitError,
  NotFoundError,
  ConfigError,
} from "../src/utils/errors.js";
import { endpoints } from "../src/api/endpoints.js";

describe("constants", () => {
  it("BASE_URL points to RevenueCat API v2", () => {
    expect(BASE_URL).toBe("https://api.revenuecat.com/v2");
  });

  it("CHART_NAMES contains 21 chart names", () => {
    expect(CHART_NAMES).toHaveLength(21);
  });

  it("CHART_NAMES includes core chart types", () => {
    expect(CHART_NAMES).toContain("mrr");
    expect(CHART_NAMES).toContain("revenue");
    expect(CHART_NAMES).toContain("actives");
    expect(CHART_NAMES).toContain("churn");
    expect(CHART_NAMES).toContain("trials");
  });

  it("CURRENCY_CODES contains 12 currencies", () => {
    expect(CURRENCY_CODES).toHaveLength(12);
  });

  it("CURRENCY_CODES includes major currencies", () => {
    expect(CURRENCY_CODES).toContain("USD");
    expect(CURRENCY_CODES).toContain("EUR");
    expect(CURRENCY_CODES).toContain("GBP");
    expect(CURRENCY_CODES).toContain("JPY");
  });

  it("AGGREGATE_TYPES contains average and total", () => {
    expect(AGGREGATE_TYPES).toEqual(["average", "total"]);
  });
});

describe("errors", () => {
  it("RevenueCatError sets name and code", () => {
    const err = new RevenueCatError("test message", "TEST_CODE");
    expect(err).toBeInstanceOf(Error);
    expect(err.name).toBe("RevenueCatError");
    expect(err.code).toBe("TEST_CODE");
    expect(err.message).toBe("test message");
  });

  it("RevenueCatError defaults code to UNKNOWN_ERROR", () => {
    const err = new RevenueCatError("something went wrong");
    expect(err.code).toBe("UNKNOWN_ERROR");
  });

  it("AuthenticationError has AUTH_ERROR code", () => {
    const err = new AuthenticationError();
    expect(err).toBeInstanceOf(RevenueCatError);
    expect(err.name).toBe("AuthenticationError");
    expect(err.code).toBe("AUTH_ERROR");
  });

  it("ForbiddenError includes permission in message", () => {
    const err = new ForbiddenError("charts:read");
    expect(err).toBeInstanceOf(RevenueCatError);
    expect(err.name).toBe("ForbiddenError");
    expect(err.code).toBe("FORBIDDEN");
    expect(err.message).toContain("charts:read");
  });

  it("RateLimitError stores retryAfterMs", () => {
    const err = new RateLimitError(5000);
    expect(err).toBeInstanceOf(RevenueCatError);
    expect(err.name).toBe("RateLimitError");
    expect(err.code).toBe("RATE_LIMITED");
    expect(err.retryAfterMs).toBe(5000);
    expect(err.message).toContain("5 seconds");
  });

  it("NotFoundError includes resource in message", () => {
    const err = new NotFoundError("project abc123");
    expect(err).toBeInstanceOf(RevenueCatError);
    expect(err.name).toBe("NotFoundError");
    expect(err.code).toBe("NOT_FOUND");
    expect(err.message).toContain("project abc123");
  });

  it("ConfigError has CONFIG_ERROR code", () => {
    const err = new ConfigError("missing config");
    expect(err).toBeInstanceOf(RevenueCatError);
    expect(err.name).toBe("ConfigError");
    expect(err.code).toBe("CONFIG_ERROR");
    expect(err.message).toBe("missing config");
  });
});

describe("endpoints", () => {
  it("overviewMetrics builds correct path", () => {
    const path = endpoints.overviewMetrics("proj_abc");
    expect(path).toBe("/projects/proj_abc/metrics/overview");
  });

  it("chartData builds correct path", () => {
    const path = endpoints.chartData("proj_abc", "mrr");
    expect(path).toBe("/projects/proj_abc/charts/mrr");
  });

  it("chartOptions builds correct path", () => {
    const path = endpoints.chartOptions("proj_abc", "revenue");
    expect(path).toBe("/projects/proj_abc/charts/revenue/options");
  });
});
