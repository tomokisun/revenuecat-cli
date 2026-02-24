import { Command } from "commander";
import { loadConfigFile, saveConfigFile, getConfigPath } from "../config/loader.js";
import type { ConfigFile } from "../config/types.js";
import chalk from "chalk";
import * as readline from "node:readline/promises";

const VALID_KEYS = ["api_key", "project_id", "default_currency", "default_format"] as const;
type ConfigKey = (typeof VALID_KEYS)[number];

export function createConfigCommand(): Command {
  const cmd = new Command("config")
    .description(
      `Manage CLI configuration (API key, project ID, defaults).
Config is stored at ~/.config/revenuecat/config.json.
Settings can also be provided via environment variables or CLI flags.
Priority: CLI flags > env vars (REVENUECAT_API_KEY, REVENUECAT_PROJECT_ID) > config file.`
    );

  cmd
    .command("set")
    .description("Set a config value. Valid keys: api_key, project_id, default_currency, default_format")
    .argument("<key>", `Config key: ${VALID_KEYS.join(", ")}`)
    .argument("<value>", "Value to set")
    .action(async (key: string, value: string) => {
      if (!VALID_KEYS.includes(key as ConfigKey)) {
        console.error(`Invalid key: "${key}". Valid keys: ${VALID_KEYS.join(", ")}`);
        process.exit(1);
      }
      const config = (await loadConfigFile()) ?? {};
      (config as Record<string, string>)[key] = value;
      await saveConfigFile(config);
      console.log(chalk.green(`Set ${key} successfully.`));
    });

  cmd
    .command("get")
    .description("Get a single config value by key")
    .argument("<key>", `Config key: ${VALID_KEYS.join(", ")}`)
    .action(async (key: string) => {
      if (!VALID_KEYS.includes(key as ConfigKey)) {
        console.error(`Invalid key: "${key}". Valid keys: ${VALID_KEYS.join(", ")}`);
        process.exit(1);
      }
      const config = await loadConfigFile();
      if (!config) {
        console.error("No config file found. Run `rc config init` first.");
        process.exit(1);
      }
      const value = (config as Record<string, string | undefined>)[key];
      if (value === undefined) {
        console.log(chalk.dim("(not set)"));
      } else {
        console.log(value);
      }
    });

  cmd
    .command("list")
    .description("Display all config values (API key is masked for security)")
    .action(async () => {
      const config = await loadConfigFile();
      if (!config) {
        console.log(chalk.dim("No config file found. Run `rc config init` to create one."));
        return;
      }
      for (const key of VALID_KEYS) {
        const value = (config as Record<string, string | undefined>)[key];
        if (key === "api_key" && value) {
          const masked = value.slice(0, 6) + "..." + value.slice(-4);
          console.log(`${chalk.bold(key)}: ${masked}`);
        } else {
          console.log(`${chalk.bold(key)}: ${value ?? chalk.dim("(not set)")}`);
        }
      }
    });

  cmd
    .command("init")
    .description("Interactive setup wizard — prompts for API key and project ID")
    .action(async () => {
      const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout,
      });

      try {
        const existingConfig = (await loadConfigFile()) ?? {};

        console.log(chalk.bold("RevenueCat CLI Configuration"));
        console.log(chalk.dim("Press Enter to keep existing value.\n"));

        const apiKey = await rl.question(
          `API Key${existingConfig.api_key ? ` [${existingConfig.api_key.slice(0, 6)}...${existingConfig.api_key.slice(-4)}]` : ""}: `
        );
        const projectId = await rl.question(
          `Project ID${existingConfig.project_id ? ` [${existingConfig.project_id}]` : ""}: `
        );
        const defaultCurrency = await rl.question(
          `Default Currency${existingConfig.default_currency ? ` [${existingConfig.default_currency}]` : " (optional)"}: `
        );
        const defaultFormat = await rl.question(
          `Default Format (json/table)${existingConfig.default_format ? ` [${existingConfig.default_format}]` : " [table]"}: `
        );

        const newConfig: ConfigFile = {
          api_key: apiKey || existingConfig.api_key,
          project_id: projectId || existingConfig.project_id,
          default_currency: defaultCurrency || existingConfig.default_currency,
          default_format: (defaultFormat as "json" | "table") || existingConfig.default_format || "table",
        };

        await saveConfigFile(newConfig);
        console.log(chalk.green(`\nConfig saved to ${getConfigPath()}`));
      } finally {
        rl.close();
      }
    });

  cmd
    .command("path")
    .description("Print the config file path")
    .action(() => {
      console.log(getConfigPath());
    });

  cmd.addHelpText(
    "after",
    `
Config File Keys:
  api_key           RevenueCat API secret key (starts with sk_). Required.
                    Get it from: RevenueCat Dashboard > Settings > API keys
  project_id        RevenueCat project ID (starts with proj). Required.
                    Get it from: RevenueCat Dashboard > Projects
  default_currency  Default currency for monetary values (e.g. USD, JPY). Optional.
  default_format    Default output format: json or table. Optional (default: table).

Environment Variables:
  REVENUECAT_API_KEY       Equivalent to api_key in config
  REVENUECAT_PROJECT_ID    Equivalent to project_id in config

Examples:
  $ rc config init                              # Interactive setup
  $ rc config set api_key sk_xxxxxxxxxxxx       # Set API key directly
  $ rc config set project_id proj1ab2c3d4       # Set project ID
  $ rc config set default_currency JPY          # Always show JPY
  $ rc config list                              # Show current config
  $ rc config get project_id                    # Get single value
  $ rc config path                              # Show config file location
`
  );

  return cmd;
}
