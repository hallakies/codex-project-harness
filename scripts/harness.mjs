#!/usr/bin/env node

import { access, cp, mkdir, readFile, realpath, readdir, writeFile } from "node:fs/promises";
import { constants } from "node:fs";
import { execFileSync } from "node:child_process";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const START_MARKER = "<!-- CODEX-PROJECT-HARNESS:START -->";
const END_MARKER = "<!-- CODEX-PROJECT-HARNESS:END -->";
const SCRIPT_PATH = await realpath(fileURLToPath(import.meta.url));
const HARNESS_ROOT = resolve(dirname(SCRIPT_PATH), "..");

export async function pathExists(path) {
  try {
    await access(path, constants.F_OK);
    return true;
  } catch {
    return false;
  }
}

function parseArguments(argv) {
  const flags = new Set();
  const positionals = [];

  for (const value of argv) {
    if (value.startsWith("--")) {
      flags.add(value);
    } else {
      positionals.push(value);
    }
  }

  return {
    command: positionals[0] ?? "help",
    target: positionals[1] ?? ".",
    portable: flags.has("--portable"),
    refresh: flags.has("--refresh"),
  };
}

function detectRepositoryRoot(target) {
  const absoluteTarget = resolve(target);

  try {
    return execFileSync(
      "git",
      ["-C", absoluteTarget, "rev-parse", "--show-toplevel"],
      { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] },
    ).trim();
  } catch {
    return absoluteTarget;
  }
}

async function readJson(path) {
  return JSON.parse(await readFile(path, "utf8"));
}

async function detectPackageManager(projectRoot, packageJson) {
  const declared = packageJson?.packageManager?.split("@")[0];
  if (["pnpm", "npm", "yarn", "bun"].includes(declared)) {
    return declared;
  }

  const lockfiles = [
    ["pnpm-lock.yaml", "pnpm"],
    ["bun.lockb", "bun"],
    ["bun.lock", "bun"],
    ["yarn.lock", "yarn"],
    ["package-lock.json", "npm"],
  ];

  for (const [lockfile, manager] of lockfiles) {
    if (await pathExists(join(projectRoot, lockfile))) {
      return manager;
    }
  }

  return "npm";
}

function packageScriptCommand(manager, scriptName) {
  if (manager === "npm" || manager === "bun") {
    return `${manager} run ${scriptName}`;
  }
  return `${manager} ${scriptName}`;
}

async function detectVerification(projectRoot) {
  const commands = [];
  const packagePath = join(projectRoot, "package.json");

  if (await pathExists(packagePath)) {
    const packageJson = await readJson(packagePath);
    const manager = await detectPackageManager(projectRoot, packageJson);
    const scripts = packageJson.scripts ?? {};
    const orderedScripts = [
      ["type-check", ["type-check", "typecheck", "check:types"]],
      ["lint", ["lint"]],
      ["test", ["test", "test:run"]],
      ["build", ["build"]],
    ];

    for (const [name, candidates] of orderedScripts) {
      const scriptName = candidates.find((candidate) => scripts[candidate]);
      if (scriptName) {
        commands.push({
          name,
          command: packageScriptCommand(manager, scriptName),
        });
      }
    }
  }

  const pyprojectPath = join(projectRoot, "pyproject.toml");
  if (await pathExists(pyprojectPath)) {
    const pyproject = await readFile(pyprojectPath, "utf8");
    const python = (await pathExists(join(projectRoot, ".venv", "bin", "python")))
      ? ".venv/bin/python"
      : "python3";
    if (pyproject.includes("[tool.ruff")) {
      commands.push({ name: "ruff", command: `${python} -m ruff check .` });
    }
    if (pyproject.includes("[tool.mypy")) {
      commands.push({ name: "mypy", command: `${python} -m mypy .` });
    }
    if (
      pyproject.includes("[tool.pytest") ||
      (await pathExists(join(projectRoot, "tests")))
    ) {
      commands.push({ name: "pytest", command: `${python} -m pytest` });
    }
  }

  if (await pathExists(join(projectRoot, "Cargo.toml"))) {
    commands.push(
      { name: "rustfmt", command: "cargo fmt --check" },
      {
        name: "clippy",
        command: "cargo clippy --all-targets --all-features -- -D warnings",
      },
      { name: "cargo-test", command: "cargo test" },
    );
  }

  if (await pathExists(join(projectRoot, "go.mod"))) {
    commands.push(
      { name: "go-vet", command: "go vet ./..." },
      { name: "go-test", command: "go test ./..." },
    );
  }

  commands.push({ name: "diff-check", command: "git diff --check" });

  return commands.filter(
    (item, index, all) =>
      all.findIndex((candidate) => candidate.command === item.command) === index,
  );
}

function projectGuidance(commands) {
  const verificationList = commands
    .map(({ command }) => `  - \`${command}\``)
    .join("\n");

  return `${START_MARKER}
## Codex Project Harness

### Lifecycle

- Define or update \`spec/mission.md\` with \`$harness-interview\` before major
  product-direction work.
- Define the active feature in \`spec/spec.md\` with \`$harness-spec\` before
  implementation.
- Implement only the approved scope with \`$harness-implement\`.
- Run \`$harness-verify\`, then \`$harness-review\`, before
  \`$harness-ship\`.
- Use \`$harness-help\` when the next step is unclear.

### Working agreements

- Read active decisions and relevant learnings before changing related code.
- Keep changes small, reviewable, and reversible.
- Preserve existing behavior with regression tests before risky refactors.
- Do not claim completion until the configured checks pass.
- Record reusable debugging lessons in \`learnings/\` and material choices in
  \`decisions/\`.
- Prefer the simplest design that satisfies the current spec.

### Verification commands

Run through \`node .codex-harness/scripts/verify-project.mjs\`:
${verificationList}

### Completion evidence

Final reports must state changed files, checks run and results, known gaps, and
remaining risks.
${END_MARKER}`;
}

export function mergeMarkerSection(existing, section) {
  const start = existing.indexOf(START_MARKER);
  const end = existing.indexOf(END_MARKER);

  if (start === -1 && end === -1) {
    const prefix = existing.trimEnd();
    return prefix ? `${prefix}\n\n${section}\n` : `${section}\n`;
  }

  if (start === -1 || end === -1 || end < start) {
    throw new Error("AGENTS.md contains an incomplete Codex harness marker block.");
  }

  const endOffset = end + END_MARKER.length;
  return `${existing.slice(0, start)}${section}${existing.slice(endOffset)}`;
}

async function writeIfMissing(source, destination, refresh) {
  if ((await pathExists(destination)) && !refresh) {
    return false;
  }

  await mkdir(dirname(destination), { recursive: true });
  await cp(source, destination, { recursive: true, force: refresh });
  return true;
}

function localHookDefinition() {
  return {
    matcher: "Edit|Write",
    hooks: [
      {
        type: "command",
        command:
          'node "$(git rev-parse --show-toplevel)/.codex-harness/scripts/post-edit-check.mjs"',
        timeout: 10,
        statusMessage: "Checking project guardrails",
      },
    ],
  };
}

export function mergeHookConfig(existing) {
  const config =
    existing && typeof existing === "object" && !Array.isArray(existing)
      ? structuredClone(existing)
      : {};
  config.description ??= "Project-local Codex lifecycle hooks.";
  config.hooks ??= {};
  config.hooks.PostToolUse ??= [];

  const command = localHookDefinition().hooks[0].command;
  const alreadyInstalled = config.hooks.PostToolUse.some((group) =>
    group?.hooks?.some((hook) => hook.command === command),
  );

  if (!alreadyInstalled) {
    config.hooks.PostToolUse.push(localHookDefinition());
  }

  return config;
}

async function ensureGitignore(projectRoot) {
  const path = join(projectRoot, ".gitignore");
  const existing = (await pathExists(path)) ? await readFile(path, "utf8") : "";
  const entry = ".codex-harness/last-verify.json";
  if (!existing.split(/\r?\n/).includes(entry)) {
    const prefix = existing.trimEnd();
    await writeFile(path, `${prefix ? `${prefix}\n` : ""}${entry}\n`);
  }
}

async function installPortableSkills(projectRoot, refresh) {
  const source = join(HARNESS_ROOT, "skills");
  if (!(await pathExists(source))) {
    throw new Error(
      "Portable refresh requires the original codex-project-harness repository.",
    );
  }

  const destination = join(projectRoot, ".agents", "skills");
  await mkdir(destination, { recursive: true });
  const skillNames = (await readdir(source, { withFileTypes: true }))
    .filter((entry) => entry.isDirectory() && entry.name.startsWith("harness-"))
    .map((entry) => entry.name);

  for (const skillName of skillNames) {
    await writeIfMissing(
      join(source, skillName),
      join(destination, skillName),
      refresh,
    );
  }

  return skillNames.length;
}

export async function initializeProject({
  target = ".",
  portable = false,
  refresh = false,
} = {}) {
  const projectRoot = detectRepositoryRoot(target);
  await mkdir(projectRoot, { recursive: true });
  const commands = await detectVerification(projectRoot);

  const harnessDirectory = join(projectRoot, ".codex-harness");
  const scriptDirectory = join(harnessDirectory, "scripts");
  await mkdir(scriptDirectory, { recursive: true });
  await writeFile(
    join(harnessDirectory, "config.json"),
    `${JSON.stringify(
      {
        version: 1,
        installedMode: portable ? "portable" : "global",
        verification: { commands },
        coverage: {
          roots: ["lib", "server", "core", "domain", "src"],
          extensions: [".js", ".jsx", ".mjs", ".cjs", ".ts", ".tsx", ".py", ".rs", ".go"],
        },
      },
      null,
      2,
    )}\n`,
  );

  const projectScripts = ["verify-project.mjs", "post-edit-check.mjs"];
  for (const scriptName of projectScripts) {
    await writeIfMissing(
      join(HARNESS_ROOT, "scripts", scriptName),
      join(scriptDirectory, scriptName),
      true,
    );
  }

  const agentsPath = join(projectRoot, "AGENTS.md");
  const agentsExisting = (await pathExists(agentsPath))
    ? await readFile(agentsPath, "utf8")
    : "";
  await writeFile(
    agentsPath,
    mergeMarkerSection(agentsExisting, projectGuidance(commands)),
  );

  const templateDirectory = join(HARNESS_ROOT, "assets", "project-templates");
  const templateTargets = [
    ["MISSION_TEMPLATE.md", join(projectRoot, "spec", "MISSION_TEMPLATE.md")],
    ["SPEC_TEMPLATE.md", join(projectRoot, "spec", "SPEC_TEMPLATE.md")],
    ["DECISION_TEMPLATE.md", join(projectRoot, "decisions", "TEMPLATE.md")],
    ["LEARNING_TEMPLATE.md", join(projectRoot, "learnings", "TEMPLATE.md")],
  ];
  for (const [sourceName, destination] of templateTargets) {
    await writeIfMissing(join(templateDirectory, sourceName), destination, false);
  }

  const hooksPath = join(projectRoot, ".codex", "hooks.json");
  await mkdir(dirname(hooksPath), { recursive: true });
  const hooksExisting = (await pathExists(hooksPath))
    ? await readJson(hooksPath)
    : {};
  await writeFile(
    hooksPath,
    `${JSON.stringify(mergeHookConfig(hooksExisting), null, 2)}\n`,
  );
  await ensureGitignore(projectRoot);

  const skillCount = portable
    ? await installPortableSkills(projectRoot, refresh)
    : 0;

  return { projectRoot, commands, portable, skillCount };
}

async function projectStatus(target) {
  const projectRoot = detectRepositoryRoot(target);
  const checks = [
    ["AGENTS marker", join(projectRoot, "AGENTS.md")],
    ["Harness config", join(projectRoot, ".codex-harness", "config.json")],
    ["Codex hooks", join(projectRoot, ".codex", "hooks.json")],
    ["Mission template", join(projectRoot, "spec", "MISSION_TEMPLATE.md")],
  ];

  const results = [];
  for (const [name, path] of checks) {
    results.push({ name, present: await pathExists(path), path });
  }

  const configPath = join(projectRoot, ".codex-harness", "config.json");
  const config = (await pathExists(configPath)) ? await readJson(configPath) : null;
  return { projectRoot, results, config };
}

function printHelp() {
  process.stdout.write(`Codex Project Harness

Usage:
  codex-harness init [--portable] [--refresh] [project]
  codex-harness status [project]

Examples:
  codex-harness init .
  codex-harness init --portable /path/to/project
  codex-harness init --portable --refresh /path/to/project
`);
}

async function main() {
  const args = parseArguments(process.argv.slice(2));

  if (args.command === "init") {
    const result = await initializeProject(args);
    process.stdout.write(
      [
        `Initialized: ${result.projectRoot}`,
        `Mode: ${result.portable ? "portable" : "global"}`,
        `Verification commands: ${result.commands.length}`,
        result.portable ? `Copied skills: ${result.skillCount}` : null,
        "Open a new Codex task, review /hooks, then run $harness-help.",
      ]
        .filter(Boolean)
        .join("\n") + "\n",
    );
    return;
  }

  if (args.command === "status") {
    const status = await projectStatus(args.target);
    process.stdout.write(`Project: ${status.projectRoot}\n`);
    for (const result of status.results) {
      process.stdout.write(`${result.present ? "OK" : "MISSING"} ${result.name}\n`);
    }
    if (status.config) {
      for (const command of status.config.verification.commands) {
        process.stdout.write(`CHECK ${command.command}\n`);
      }
    }
    return;
  }

  printHelp();
}

const invokedPath = process.argv[1] ? await realpath(process.argv[1]).catch(() => "") : "";
if (invokedPath === SCRIPT_PATH) {
  main().catch((error) => {
    process.stderr.write(`codex-harness: ${error.message}\n`);
    process.exitCode = 1;
  });
}
