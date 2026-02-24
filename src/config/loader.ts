import { join } from "node:path";
import { homedir } from "node:os";
import { mkdir } from "node:fs/promises";
import type { ConfigFile, ResolvedConfig, CliOptions } from "./types.js";

const CONFIG_DIR = join(homedir(), ".config", "revenuecat");
const CONFIG_FILE = join(CONFIG_DIR, "config.json");

export function getConfigPath(): string {
  return CONFIG_FILE;
}

export async function loadConfigFile(): Promise<ConfigFile | null> {
  try {
    const file = Bun.file(CONFIG_FILE);
    const exists = await file.exists();
    if (!exists) return null;
    const text = await file.text();
    return JSON.parse(text) as ConfigFile;
  } catch {
    return null;
  }
}

export async function saveConfigFile(config: ConfigFile): Promise<void> {
  await mkdir(CONFIG_DIR, { recursive: true });
  await Bun.write(CONFIG_FILE, JSON.stringify(config, null, 2) + "\n");
}

export async function resolveConfig(cliOptions: CliOptions): Promise<ResolvedConfig> {
  const configFile = await loadConfigFile();

  const apiKey =
    cliOptions.apiKey ??
    process.env.REVENUECAT_API_KEY ??
    configFile?.api_key;

  if (!apiKey) {
    throw new Error(
      "API key not found. Set REVENUECAT_API_KEY environment variable, use --api-key flag, or run `rc config init`."
    );
  }

  const projectId =
    cliOptions.projectId ??
    process.env.REVENUECAT_PROJECT_ID ??
    configFile?.project_id;

  if (!projectId) {
    throw new Error(
      "Project ID not found. Set REVENUECAT_PROJECT_ID environment variable, use --project-id flag, or run `rc config init`."
    );
  }

  const defaultFormat =
    cliOptions.format ??
    configFile?.default_format ??
    "table";

  const defaultCurrency = configFile?.default_currency;

  return {
    apiKey,
    projectId,
    defaultCurrency,
    defaultFormat,
  };
}
