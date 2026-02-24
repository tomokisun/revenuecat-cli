export interface ConfigFile {
  api_key?: string;
  project_id?: string;
  default_currency?: string;
  default_format?: "json" | "table";
}

export interface ResolvedConfig {
  apiKey: string;
  projectId: string;
  defaultCurrency?: string;
  defaultFormat: "json" | "table";
}

export interface CliOptions {
  apiKey?: string;
  projectId?: string;
  format?: "json" | "table";
}
