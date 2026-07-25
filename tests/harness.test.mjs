import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import {
  mkdir,
  mkdtemp,
  readFile,
  readdir,
  realpath,
  symlink,
  writeFile,
} from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import {
  initializeProject,
  mergeHookConfig,
  mergeMarkerSection,
} from "../scripts/harness.mjs";

const harnessRoot = resolve(fileURLToPath(new URL("..", import.meta.url)));

test("mergeMarkerSection preserves existing guidance and stays idempotent", () => {
  const original = "# Existing\n\nKeep this.\n";
  const section =
    "<!-- CODEX-PROJECT-HARNESS:START -->\nHarness\n<!-- CODEX-PROJECT-HARNESS:END -->";
  const first = mergeMarkerSection(original, section);
  const second = mergeMarkerSection(first, section);

  assert.match(first, /Keep this\./);
  assert.equal(first, second);
  assert.equal(
    first.match(/CODEX-PROJECT-HARNESS:START/g)?.length,
    1,
  );
});

test("mergeHookConfig preserves hooks and does not duplicate harness hook", () => {
  const existing = {
    hooks: {
      SessionStart: [{ hooks: [{ type: "command", command: "echo existing" }] }],
    },
  };
  const first = mergeHookConfig(existing);
  const second = mergeHookConfig(first);

  assert.equal(second.hooks.SessionStart.length, 1);
  assert.equal(second.hooks.PostToolUse.length, 1);
});

test("portable initialization detects commands and preserves existing files", async () => {
  const projectRoot = await mkdtemp(join(tmpdir(), "codex-harness-project-"));
  execFileSync("git", ["init", "-q", projectRoot]);
  await writeFile(
    join(projectRoot, "package.json"),
    JSON.stringify({
      packageManager: "pnpm@9.0.0",
      scripts: {
        "type-check": "tsc --noEmit",
        lint: "eslint .",
        test: "vitest run",
        build: "vite build",
      },
    }),
  );
  await writeFile(join(projectRoot, "AGENTS.md"), "# Existing rules\n\nPreserve me.\n");

  const first = await initializeProject({
    target: projectRoot,
    portable: true,
  });
  const second = await initializeProject({
    target: projectRoot,
    portable: true,
  });

  assert.equal(first.projectRoot, await realpath(projectRoot));
  assert.equal(first.skillCount, 12);
  assert.equal(second.skillCount, 12);

  const agents = await readFile(join(projectRoot, "AGENTS.md"), "utf8");
  assert.match(agents, /Preserve me\./);
  assert.equal(
    agents.match(/CODEX-PROJECT-HARNESS:START/g)?.length,
    1,
  );

  const config = JSON.parse(
    await readFile(join(projectRoot, ".codex-harness", "config.json"), "utf8"),
  );
  assert.deepEqual(
    config.verification.commands.map(({ command }) => command),
    [
      "pnpm type-check",
      "pnpm lint",
      "pnpm test",
      "pnpm build",
      "git diff --check",
    ],
  );

  const skills = await readdir(join(projectRoot, ".agents", "skills"));
  assert.equal(skills.filter((name) => name.startsWith("harness-")).length, 12);
  assert.match(
    await readFile(join(projectRoot, ".codex", "hooks.json"), "utf8"),
    /post-edit-check\.mjs/,
  );
  assert.match(
    await readFile(join(projectRoot, "spec", "MISSION_TEMPLATE.md"), "utf8"),
    /# Mission/,
  );
});

test("global installer preserves user guidance and uninstalls owned entries", async () => {
  const targetHome = await mkdtemp(join(tmpdir(), "codex-harness-home-"));
  const codexDirectory = join(targetHome, ".codex");
  execFileSync("mkdir", ["-p", codexDirectory]);
  await writeFile(
    join(codexDirectory, "AGENTS.md"),
    "# Personal rules\n\nNever remove me.\n",
  );
  const binaryDirectory = join(targetHome, ".local", "bin");
  await mkdir(binaryDirectory, { recursive: true });
  await symlink(
    join(targetHome, "missing-harness"),
    join(binaryDirectory, "codex-harness"),
  );

  const install = spawnSync(
    process.execPath,
    [join(harnessRoot, "scripts", "install-global.mjs"), "install", "--home", targetHome],
    { encoding: "utf8" },
  );
  assert.equal(install.status, 0, install.stderr);
  assert.match(
    await readFile(join(codexDirectory, "AGENTS.md"), "utf8"),
    /Never remove me\./,
  );
  assert.equal(
    (await readdir(join(targetHome, ".agents", "skills"))).filter((name) =>
      name.startsWith("harness-"),
    ).length,
    12,
  );

  const uninstall = spawnSync(
    process.execPath,
    [join(harnessRoot, "scripts", "install-global.mjs"), "uninstall", "--home", targetHome],
    { encoding: "utf8" },
  );
  assert.equal(uninstall.status, 0, uninstall.stderr);
  const agentsAfter = await readFile(join(codexDirectory, "AGENTS.md"), "utf8");
  assert.match(agentsAfter, /Never remove me\./);
  assert.doesNotMatch(agentsAfter, /CODEX-PROJECT-HARNESS:START/);
});
