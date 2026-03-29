import { describe, expect, it } from "vitest";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const PROMPT_BUILDER_PATH = pathToFileURL(
  resolve(__dirname, "../agent-templates/_prompt-builder.mjs"),
).href;

describe("Prompt Builder", () => {
  it("#then buildDelegationTable includes specified agents", async () => {
    const { buildDelegationTable } = await import(PROMPT_BUILDER_PATH);
    const table = buildDelegationTable(["oracle", "librarian", "explore"]);
    expect(table).toContain("oracle");
    expect(table).toContain("librarian");
    expect(table).toContain("explore");
  });

  it("#then buildDelegationTable excludes unspecified agents", async () => {
    const { buildDelegationTable } = await import(PROMPT_BUILDER_PATH);
    const table = buildDelegationTable(["oracle", "librarian", "explore"]);
    expect(table).not.toContain("hephaestus");
  });

  it("#then buildAntiDuplicationSection returns non-empty string", async () => {
    const { buildAntiDuplicationSection } = await import(PROMPT_BUILDER_PATH);
    const section = buildAntiDuplicationSection();
    expect(typeof section).toBe("string");
    expect(section.length).toBeGreaterThan(100);
  });

  it("#then buildCategoryGuide includes specified categories", async () => {
    const { buildCategoryGuide } = await import(PROMPT_BUILDER_PATH);
    const guide = buildCategoryGuide(["deep", "quick"]);
    expect(guide).toContain("deep");
    expect(guide).toContain("quick");
  });
});
