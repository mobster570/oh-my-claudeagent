#!/usr/bin/env node
/**
 * Template rendering engine for oh-my-claudeagent agent templates.
 *
 * Usage:
 *   node _render.mjs --agent NAME [--output-dir PATH] [--config PATH]
 *   node _render.mjs --all [--output-dir PATH] [--config PATH]
 */

import { mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { basename, dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));

const args = process.argv.slice(2);
const agentArg = args.find((_, i) => args[i - 1] === "--agent");
const renderAll = args.includes("--all");
const outputDirArg = args.find((_, i) => args[i - 1] === "--output-dir");
const configArg = args.find((_, i) => args[i - 1] === "--config");

const outputDir = outputDirArg
  ? resolve(process.cwd(), outputDirArg)
  : resolve(__dirname, "../agents");

async function loadConfig() {
  if (configArg) {
    try {
      const { readJsoncFile } = await import(
        pathToFileURL(resolve(__dirname, "../lib/shared/jsonc-parser.js")).href
      );
      return readJsoncFile(resolve(process.cwd(), configArg)) ?? {};
    } catch {
      return {};
    }
  }

  try {
    const { loadConfig: loadPluginConfig } = await import(
      pathToFileURL(resolve(__dirname, "../lib/shared/config/index.js")).href
    );
    return loadPluginConfig(process.cwd());
  } catch {
    return {
      default_agent: "sisyphus",
      disabled_agents: [],
      agents: {},
      categories: {},
    };
  }
}

function getAgentTemplates() {
  return readdirSync(__dirname)
    .filter((file) => file.endsWith(".mjs") && !file.startsWith("_"))
    .map((file) => basename(file, ".mjs"));
}

function filterDisabledAgents(agentNames, config) {
  const disabled = new Set((config?.disabled_agents ?? []).map((name) => String(name).trim()));
  return agentNames.filter((name) => !disabled.has(name));
}

async function renderAgent(agentName, config) {
  const templatePath = resolve(__dirname, `${agentName}.mjs`);
  try {
    const mod = await import(pathToFileURL(templatePath).href);
    if (typeof mod.default !== "function") {
      throw new Error(`Template ${agentName}.mjs must export a default function`);
    }
    return mod.default(config);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    process.stderr.write(`Error rendering ${agentName}: ${message}\n`);
    return null;
  }
}

async function main() {
  const config = await loadConfig();
  mkdirSync(outputDir, { recursive: true });

  if (renderAll) {
    const allTemplates = getAgentTemplates();
    const agents = filterDisabledAgents(allTemplates, config);
    let success = 0;
    let failed = 0;

    for (const agentName of agents) {
      const content = await renderAgent(agentName, config);
      if (typeof content === "string" && content.length > 0) {
        const outputPath = resolve(outputDir, `${agentName}.md`);
        writeFileSync(outputPath, content, "utf-8");
        process.stdout.write(`Rendered: ${agentName}.md\n`);
        success += 1;
      } else {
        failed += 1;
      }
    }

    process.stdout.write(`Done: ${success} rendered, ${failed} failed\n`);
    return;
  }

  if (agentArg) {
    const content = await renderAgent(agentArg, config);
    if (typeof content === "string" && content.length > 0) {
      const outputPath = resolve(outputDir, `${agentArg}.md`);
      writeFileSync(outputPath, content, "utf-8");
      process.stdout.write(`Rendered: ${agentArg}.md -> ${outputPath}\n`);
      return;
    }
    process.exit(1);
  }

  process.stderr.write(
    "Usage: node _render.mjs --agent NAME | --all [--output-dir PATH] [--config PATH]\n",
  );
  process.exit(1);
}

main().catch((error) => {
  const message = error instanceof Error ? error.message : String(error);
  process.stderr.write(`Fatal error: ${message}\n`);
  process.exit(1);
});
