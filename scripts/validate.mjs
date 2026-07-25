#!/usr/bin/env node

import { readFile, readdir } from "node:fs/promises";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(fileURLToPath(new URL("..", import.meta.url)));
const errors = [];

function check(condition, message) {
  if (!condition) {
    errors.push(message);
  }
}

const manifest = JSON.parse(
  await readFile(join(root, ".codex-plugin", "plugin.json"), "utf8"),
);
check(manifest.name === "codex-project-harness", "Plugin name is invalid.");
check(/^\d+\.\d+\.\d+/.test(manifest.version), "Plugin version is not semver.");
check(manifest.skills === "./skills/", "Plugin skills path is invalid.");

JSON.parse(await readFile(join(root, "hooks", "hooks.json"), "utf8"));

const skillsDirectory = join(root, "skills");
const skillNames = (await readdir(skillsDirectory, { withFileTypes: true }))
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name);
check(skillNames.length >= 10, "Expected at least ten lifecycle skills.");

for (const skillName of skillNames) {
  const skillPath = join(skillsDirectory, skillName, "SKILL.md");
  const content = await readFile(skillPath, "utf8");
  const frontmatter = content.match(/^---\n([\s\S]*?)\n---/);
  check(Boolean(frontmatter), `${skillName}: missing YAML frontmatter.`);
  check(
    frontmatter?.[1].includes(`name: ${skillName}`),
    `${skillName}: frontmatter name mismatch.`,
  );
  check(
    /^description:\s+\S/m.test(frontmatter?.[1] ?? ""),
    `${skillName}: missing description.`,
  );
  check(!content.includes("[TODO:"), `${skillName}: contains TODO placeholder.`);

  const metadata = await readFile(
    join(skillsDirectory, skillName, "agents", "openai.yaml"),
    "utf8",
  );
  check(
    metadata.includes(`$${skillName}`),
    `${skillName}: default prompt must mention the skill.`,
  );
}

if (errors.length) {
  for (const error of errors) {
    process.stderr.write(`- ${error}\n`);
  }
  process.exitCode = 1;
} else {
  process.stdout.write(
    `Validated plugin manifest, hooks, and ${skillNames.length} skills.\n`,
  );
}
