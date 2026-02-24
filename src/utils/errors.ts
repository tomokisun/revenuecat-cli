export class RevenueCatError extends Error {
  public readonly code: string;

  constructor(message: string, code: string = "UNKNOWN_ERROR") {
    super(message);
    this.name = "RevenueCatError";
    this.code = code;
  }
}

export class AuthenticationError extends RevenueCatError {
  constructor(
    message: string = "Invalid or missing API key. Set REVENUECAT_API_KEY environment variable, use --api-key flag, or run `rc config init`."
  ) {
    super(message, "AUTH_ERROR");
    this.name = "AuthenticationError";
  }
}

export class ForbiddenError extends RevenueCatError {
  constructor(permission: string) {
    super(
      `Insufficient permissions. Required: ${permission}. Check your API key scopes in the RevenueCat dashboard.`,
      "FORBIDDEN"
    );
    this.name = "ForbiddenError";
  }
}

export class RateLimitError extends RevenueCatError {
  public readonly retryAfterMs: number;

  constructor(retryAfterMs: number) {
    super(
      `Rate limited. Retry after ${Math.ceil(retryAfterMs / 1000)} seconds.`,
      "RATE_LIMITED"
    );
    this.name = "RateLimitError";
    this.retryAfterMs = retryAfterMs;
  }
}

export class NotFoundError extends RevenueCatError {
  constructor(resource: string) {
    super(`Not found: ${resource}`, "NOT_FOUND");
    this.name = "NotFoundError";
  }
}

export class ConfigError extends RevenueCatError {
  constructor(message: string) {
    super(message, "CONFIG_ERROR");
    this.name = "ConfigError";
  }
}
