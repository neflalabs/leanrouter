// The dashboard editor loads Monaco from a CDN, not node_modules (see
// src/shared/constants/monaco.js). monaco-editor is not a dependency, so this keeps
// the pinned CDN version and the loader path in step.
import { describe, expect, it } from "vitest";
import { MONACO_VERSION, MONACO_VS_PATH } from "@/shared/constants/monaco.js";

describe("Monaco editor CDN pin", () => {
  it("pins a concrete version", () => {
    expect(MONACO_VERSION).toMatch(/^\d+\.\d+\.\d+$/);
  });

  it("loads that exact version's AMD build from jsdelivr", () => {
    expect(MONACO_VS_PATH).toBe(`https://cdn.jsdelivr.net/npm/monaco-editor@${MONACO_VERSION}/min/vs`);
  });
});
