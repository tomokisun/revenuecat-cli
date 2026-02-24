import { join } from "node:path";
import { homedir } from "node:os";
import { mkdir, readlink, rm, symlink, lstat } from "node:fs/promises";
import chalk from "chalk";
import { Command } from "commander";
import { EMBEDDED_SKILL_CONTENT } from "../skills/embedded.js";

const SKILLS_DIR = join(homedir(), ".claude", "skills");
const TARGET_SKILL_DIR = join(SKILLS_DIR, "rc");

async function resolveSkillSource(): Promise<{
  mode: "symlink" | "copy";
  sourcePath: string | null;
}> {
  const projectRoot = join(import.meta.dir, "..", "..");
  const skillSourceDir = join(projectRoot, "skills", "rc");
  const skillSourceFile = join(skillSourceDir, "SKILL.md");

  const file = Bun.file(skillSourceFile);
  if (await file.exists()) {
    return { mode: "symlink", sourcePath: skillSourceDir };
  }

  return { mode: "copy", sourcePath: null };
}

async function getTargetInfo(): Promise<{
  exists: boolean;
  isSymlink: boolean;
  symlinkTarget: string | null;
}> {
  try {
    const stats = await lstat(TARGET_SKILL_DIR);
    const isSymlink = stats.isSymbolicLink();
    let symlinkTarget: string | null = null;
    if (isSymlink) {
      symlinkTarget = await readlink(TARGET_SKILL_DIR);
    }
    return { exists: true, isSymlink, symlinkTarget };
  } catch {
    return { exists: false, isSymlink: false, symlinkTarget: null };
  }
}

export function createSkillCommand(): Command {
  const cmd = new Command("skill").description(
    "Manage Claude Code skills for RevenueCat CLI"
  );

  cmd
    .command("install")
    .description("Install RevenueCat CLI skills to ~/.claude/skills/rc")
    .option("--force", "Overwrite existing skill installation")
    .action(async (options: { force?: boolean }) => {
      const source = await resolveSkillSource();
      const target = await getTargetInfo();

      if (target.exists && !options.force) {
        if (target.isSymlink) {
          console.error(
            chalk.red("Error:"),
            `Skills already installed as symlink to ${target.symlinkTarget}`
          );
        } else {
          console.error(
            chalk.red("Error:"),
            `${TARGET_SKILL_DIR} already exists`
          );
        }
        console.error(chalk.dim("Use --force to overwrite."));
        process.exit(1);
      }

      if (target.exists) {
        await rm(TARGET_SKILL_DIR, { recursive: true, force: true });
      }

      await mkdir(SKILLS_DIR, { recursive: true });

      if (source.mode === "symlink" && source.sourcePath) {
        await symlink(source.sourcePath, TARGET_SKILL_DIR);
        console.log(chalk.green("✓"), "Skills installed (symlink)");
        console.log(
          chalk.dim(`  ${TARGET_SKILL_DIR} → ${source.sourcePath}`)
        );
      } else {
        await mkdir(TARGET_SKILL_DIR, { recursive: true });
        await Bun.write(
          join(TARGET_SKILL_DIR, "SKILL.md"),
          EMBEDDED_SKILL_CONTENT
        );
        console.log(chalk.green("✓"), "Skills installed (copy)");
        console.log(chalk.dim(`  ${TARGET_SKILL_DIR}/SKILL.md`));
        console.log(
          chalk.yellow("Note:"),
          "Installed from compiled binary. Skills won't auto-update."
        );
      }
    });

  cmd
    .command("uninstall")
    .description("Remove RevenueCat CLI skills from ~/.claude/skills/rc")
    .action(async () => {
      const target = await getTargetInfo();

      if (!target.exists) {
        console.log(chalk.dim("Skills not installed. Nothing to do."));
        return;
      }

      await rm(TARGET_SKILL_DIR, { recursive: true, force: true });
      console.log(chalk.green("✓"), "Skills uninstalled");
      console.log(chalk.dim(`  Removed ${TARGET_SKILL_DIR}`));
    });

  cmd
    .command("status")
    .description("Show skill installation status")
    .action(async () => {
      const target = await getTargetInfo();
      const source = await resolveSkillSource();

      console.log(chalk.bold("RevenueCat CLI Skills Status"));
      console.log();

      if (!target.exists) {
        console.log(`  Status:  ${chalk.yellow("Not installed")}`);
        console.log(`  Path:    ${chalk.dim(TARGET_SKILL_DIR)}`);
        console.log();
        console.log(chalk.dim('Run "rc skill install" to install.'));
        return;
      }

      if (target.isSymlink) {
        console.log(`  Status:  ${chalk.green("Installed")} (symlink)`);
        console.log(`  Path:    ${TARGET_SKILL_DIR}`);
        console.log(`  Target:  ${target.symlinkTarget}`);
      } else {
        console.log(`  Status:  ${chalk.green("Installed")} (copy)`);
        console.log(`  Path:    ${TARGET_SKILL_DIR}`);
      }

      const skillFile = Bun.file(join(TARGET_SKILL_DIR, "SKILL.md"));
      if (await skillFile.exists()) {
        console.log(`  Valid:   ${chalk.green("✓")} SKILL.md found`);
      } else {
        console.log(
          `  Valid:   ${chalk.red("✗")} SKILL.md not found`
        );
      }

      console.log();
      console.log(
        `  Source:  ${source.mode === "symlink" ? source.sourcePath : chalk.dim("embedded (compiled binary)")}`
      );
    });

  cmd.addHelpText(
    "after",
    `
Skill Installation:
  Skills are installed to ~/.claude/skills/rc/ so Claude Code can discover them.
  When running from source (bun link), a symlink is created for live updates.
  When running from a compiled binary, skill files are copied.

Examples:
  $ rc skill install                  # Install skills for Claude Code
  $ rc skill install --force          # Overwrite existing installation
  $ rc skill uninstall                # Remove skills
  $ rc skill status                   # Check installation status

Claude Code Plugin:
  This project is also a Claude Code plugin. Install via:
  $ claude plugin install github:tomokisun/revenuecat-cli
`
  );

  return cmd;
}
