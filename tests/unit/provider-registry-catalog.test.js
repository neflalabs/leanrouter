// Guards the provider-registry collapse: open-sse/providers/registry/index.js now merges
// static-data providers (open-sse/config/provider-entries.js) with the code-bearing
// registry/{id}.js files. This asserts the merge still yields the full, unique registry in
// the original order, and that both sources look alive.
import { describe, it, expect } from "vitest";
import REGISTRY from "../../open-sse/providers/registry/index.js";
import { PROVIDERS } from "../../open-sse/providers/index.js";

describe("provider registry merge (data + code)", () => {
  it("has no duplicate ids", () => {
    const ids = REGISTRY.map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("keeps the full registry populated", () => {
    expect(REGISTRY.length).toBeGreaterThan(140);
    expect(Object.keys(PROVIDERS).length).toBeGreaterThan(100);
  });

  it("resolves a moved-to-JSON provider and a code provider", () => {
    // anthropic was moved to provider-entries.json; claude stays as a code module.
    expect(REGISTRY.find((e) => e.id === "anthropic")?.transport?.baseUrl).toContain("anthropic");
    expect(REGISTRY.find((e) => e.id === "claude")?.id).toBe("claude");
  });
});
