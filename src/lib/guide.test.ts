import { globSync, readFileSync } from "fs";
import { expect, it } from "vitest";
import { GUIDES } from "./guide";
import { HOME, TOOLS } from "./tools";

it("has a guide for every page", () => {
  expect(Object.keys(GUIDES).sort()).toEqual([HOME, ...TOOLS].map((t) => t.href).sort());
});

// a step whose element is gone is skipped without a word, so a renamed or deleted attribute has to fail here
it("points every step at an element that exists", () => {
  const source = globSync("src/**/*.tsx").map((file) => readFileSync(file, "utf8")).join();
  const missing = Object.values(GUIDES).flat().filter((step) => !source.includes(`data-guide="${step.target}"`));
  expect(missing).toEqual([]);
});
