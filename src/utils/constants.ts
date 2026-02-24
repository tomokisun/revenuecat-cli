export const BASE_URL = "https://api.revenuecat.com/v2";

export const CHART_NAMES = [
  "actives",
  "actives_movement",
  "actives_new",
  "arr",
  "churn",
  "cohort_explorer",
  "conversion_to_paying",
  "customers_new",
  "ltv_per_customer",
  "ltv_per_paying_customer",
  "mrr",
  "mrr_movement",
  "refund_rate",
  "revenue",
  "subscription_retention",
  "subscription_status",
  "trials",
  "trials_movement",
  "trials_new",
  "customers_active",
  "trial_conversion_rate",
] as const;

export const CURRENCY_CODES = [
  "USD", "EUR", "GBP", "AUD", "CAD", "JPY",
  "BRL", "KRW", "CNY", "MXN", "SEK", "PLN",
] as const;

export const AGGREGATE_TYPES = ["average", "total"] as const;
