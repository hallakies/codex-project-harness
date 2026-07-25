#!/usr/bin/env node

import { access, lstat, mkdir, readFile, realpath, readdir, readlink, symlink, unlink, writeFile } from "node:fs/promises";
import { constants } from "node:fs";
import { homedir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { mergeHookConfig, mergeMarkerSection, pathExists } from "./harness.mjs";

const SCRIPT_PATH = await realpath(fileURLToPath(import.meta.url));
const HARNESS_ROOT = resolve(dirname(SCRIPT_PATH), "..");
const START_MARKER = "<!-- CODEX-PROJECT-HARNESS:START -->";
const END_MARKER = "<!-- CODEX-PROJECT-HARNESS:END -->";

function parseArguments(argv) {
  const command = argv[0] ?? "install";
  const homeIndex = argv.indexOf("--home");
  const targetHome =
    homeIndex >= 0 && argv[homeIndex + 1]
      ? resolve(argv[homeIndex + 1])
      : homedir();
  return { command, targetHome };
}

async function ensureSymlink(target, linkPath) {
  await mkdir(dirname(linkPath), { recursive: true });
  if (await entryExists(linkPath)) {
    const stats = await lstat(linkPath);
    if (!stats.isSymbolicLink()) {
      throw new Error(`Refusing to replace non-symlink: ${linkPath}`);
    }
    const currentTarget = resolve(dirname(linkPath), await readlink(linkPath));
    if (currentTarget === target) {
      return;
    }
    await unlink(linkPath);
  }
  await symlink(target, linkPath);
}

async function entryExists(path) {
  try {
    await lstat(path);
    return true;
  } catch {
    return false;
  }
}

function globalHookDefinition(stableRoot) {
  return {
    matcher: "Edit|Write",
    hooks: [
      {
        type: "command",
        command: `node "${join(stableRoot, "scripts", "post-edit-check.mjs")}"`,
        timeout: 10,
        statusMessage: "Checking project guardrails",
      },
    ],
  };
}

function mergeGlobalHooks(existing, stableRoot) {
  const config = mergeHookConfig(existing);
  const localCommand =
    'node "$(git rev-parse --show-toplevel)/.codex-harness/scripts/post-edit-check.mjs"';
  config.hooks.PostToolUse = config.hooks.PostToolUse.filter(
    (group) => !group?.hooks?.some((hook) => hook.command === localCommand),
  );
  const definition = globalHookDefinition(stableRoot);
  const command = definition.hooks[0].command;
  if (
    !config.hooks.PostToolUse.some((group) =>
      group?.hooks?.some((hook) => hook.command === command),
    )
  ) {
    config.hooks.PostToolUse.push(definition);
  }
  return config;
}

async function install(targetHome) {
  const codexDirectory = join(targetHome, ".codex");
  const agentsSkills = join(targetHome, ".agents", "skills");
  const stableRoot = join(codexDirectory, "project-harness", "current");
  await ensureSymlink(HARNESS_ROOT, stableRoot);

  const skillEntries = (await readdir(join(HARNESS_ROOT, "skills"), {
    withFileTypes: true,
  })).filter((entry) => entry.isDirectory() && entry.name.startsWith("harness-"));
  for (const entry of skillEntries) {
    await ensureSymlink(
      join(stableRoot, "skills", entry.name),
      join(agentsSkills, entry.name),
    );
  }

  const guidance = await readFile(
    join(HARNESS_ROOT, "assets", "global-guidance.md"),
    "utf8",
  );
  const agentsPath = join(codexDirectory, "AGENTS.md");
  const agentsExisting = (await pathExists(agentsPath))
    ? await readFile(agentsPath, "utf8")
    : "";
  await mkdir(dirname(agentsPath), { recursive: true });
  await writeFile(agentsPath, mergeMarkerSection(agentsExisting, guidance.trim()));

  const hooksPath = join(codexDirectory, "hooks.json");
  const hooksExisting = (await pathExists(hooksPath))
    ? JSON.parse(await readFile(hooksPath, "utf8"))
    : {};
  await writeFile(
    hooksPath,
    `${JSON.stringify(mergeGlobalHooks(hooksExisting, stableRoot), null, 2)}\n`,
  );

  const binaryPath = join(targetHome, ".local", "bin", "codex-harness");
  await ensureSymlink(join(stableRoot, "scripts", "harness.mjs"), binaryPath);

  process.stdout.write(
    [
      `Installed ${skillEntries.length} skills.`,
      `Guidance: ${agentsPath}`,
      `Hooks: ${hooksPath}`,
      `CLI: ${binaryPath}`,
      "Review the new global hook with /hooks.",
      "Start a new Codex task so the new skills are discovered.",
    ].join("\n") + "\n",
  );
}

async function removeSymlinkIfOwned(path, expectedFragment) {
  if (!(await entryExists(path))) {
    return false;
  }
  const stats = await lstat(path);
  if (!stats.isSymbolicLink()) {
    return false;
  }
  const target = await readlink(path);
  if (!target.includes(expectedFragment)) {
    return false;
  }
  await unlink(path);
  return true;
}

function removeMarkerSection(existing) {
  const start = existing.indexOf(START_MARKER);
  const end = existing.indexOf(END_MARKER);
  if (start === -1 || end === -1 || end < start) {
    return existing;
  }
  return `${existing.slice(0, start)}${existing.slice(
    end + END_MARKER.length,
  )}`.replace(/\n{3,}/g, "\n\n").trimEnd() + "\n";
}

async function uninstall(targetHome) {
  const codexDirectory = join(targetHome, ".codex");
  const agentsSkills = join(targetHome, ".agents", "skills");
  const skillNames = (await pathExists(agentsSkills))
    ? await readdir(agentsSkills)
    : [];
  let removedSkills = 0;
  for (const skillName of skillNames.filter((name) => name.startsWith("harness-"))) {
    if (
      await removeSymlinkIfOwned(
        join(agentsSkills, skillName),
        "project-harness/current/skills/",
      )
    ) {
      removedSkills += 1;
    }
  }

  const agentsPath = join(codexDirectory, "AGENTS.md");
  if (await pathExists(agentsPath)) {
    await writeFile(
      agentsPath,
      removeMarkerSection(await readFile(agentsPath, "utf8")),
    );
  }

  const hooksPath = join(codexDirectory, "hooks.json");
  if (await pathExists(hooksPath)) {
    const config = JSON.parse(await readFile(hooksPath, "utf8"));
    if (config?.hooks?.PostToolUse) {
      config.hooks.PostToolUse = config.hooks.PostToolUse.filter(
        (group) =>
          !group?.hooks?.some((hook) =>
            hook.command?.includes("/project-harness/current/"),
          ),
      );
      await writeFile(hooksPath, `${JSON.stringify(config, null, 2)}\n`);
    }
  }

  await removeSymlinkIfOwned(
    join(targetHome, ".local", "bin", "codex-harness"),
    "project-harness/current/scripts/harness.mjs",
  );
  await removeSymlinkIfOwned(
    join(codexDirectory, "project-harness", "current"),
    HARNESS_ROOT,
  );
  process.stdout.write(`Removed ${removedSkills} harness skill links and global markers.\n`);
}

async function status(targetHome) {
  const paths = [
    join(targetHome, ".codex", "project-harness", "current"),
    join(targetHome, ".codex", "AGENTS.md"),
    join(targetHome, ".codex", "hooks.json"),
    join(targetHome, ".local", "bin", "codex-harness"),
  ];
  for (const path of paths) {
    process.stdout.write(`${(await pathExists(path)) ? "OK" : "MISSING"} ${path}\n`);
  }
}

async function main() {
  const { command, targetHome } = parseArguments(process.argv.slice(2));
  if (command === "install") {
    await install(targetHome);
    return;
  }
  if (command === "uninstall") {
    await uninstall(targetHome);
    return;
  }
  if (command === "status") {
    await status(targetHome);
    return;
  }
  throw new Error("Usage: install-global.mjs [install|status|uninstall] [--home PATH]");
}

main().catch((error) => {
  process.stderr.write(`Global install failed: ${error.message}\n`);
  process.exitCode = 1;
});
