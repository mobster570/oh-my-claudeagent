import { afterAll, describe, expect, it } from "vitest";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { existsSync, mkdirSync, readFileSync, rmSync } from "node:fs";

const execFileAsync = promisify(execFile);
const __dirname = dirname(fileURLToPath(import.meta.url));
const RENDER_SCRIPT = resolve(__dirname, "../agent-templates/_render.mjs");
const TEST_OUTPUT_DIR = resolve(__dirname, "../../.test-agents");

afterAll(() => {
  rmSync(TEST_OUTPUT_DIR, { recursive: true, force: true });
});

describe("Rendering Engine", () => {
  it("#then renders a single agent template to .md file", async () => {
    mkdirSync(TEST_OUTPUT_DIR, { recursive: true });
    const { stdout } = await execFileAsync("node", [
      RENDER_SCRIPT,
      "--agent",
      "test-agent",
      "--output-dir",
      TEST_OUTPUT_DIR,
    ]);

    expect(stdout).toContain("test-agent.md");
    const outputPath = resolve(TEST_OUTPUT_DIR, "test-agent.md");
    expect(existsSync(outputPath)).toBe(true);

    const content = readFileSync(outputPath, "utf-8");
    expect(content).toContain("---");
    expect(content).toContain("agent-routing name:test-agent");
    expect(content).toContain("Hello");
  });

  it("#then renders all templates with --all flag", async () => {
    mkdirSync(TEST_OUTPUT_DIR, { recursive: true });
    const { stdout } = await execFileAsync("node", [
      RENDER_SCRIPT,
      "--all",
      "--output-dir",
      TEST_OUTPUT_DIR,
    ]);

    expect(stdout).toContain("Rendered");
    expect(existsSync(resolve(TEST_OUTPUT_DIR, "test-agent.md"))).toBe(true);
  });
});
