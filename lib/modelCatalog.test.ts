import { existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import catalog from "./generated/openrouterModels.json";
import { DEFAULT_AGENT_PROFILES } from "./agentProfiles";
import { availableModels, FEATURED_MODELS, MORE_MODELS } from "./modelCatalog";

describe("featured models", () => {
  it("are all in the OpenRouter catalog", () => {
    const ids = new Set(catalog.models.map((model) => model.id));
    expect(FEATURED_MODELS.length).toBeGreaterThan(3);
    for (const model of FEATURED_MODELS) expect(ids.has(model.id), model.id).toBe(true);
  });

  it("are not repeated in the longer list", () => {
    const featured = new Set(FEATURED_MODELS.map((model) => model.id));
    expect(MORE_MODELS.some((model) => featured.has(model.id))).toBe(false);
  });

  it("drops a retired model, and keeps the list if the catalog is empty", () => {
    const curated = [
      { id: "a/live", label: "Live", price: "$" as const },
      { id: "a/gone", label: "Gone", price: "$" as const }
    ];
    expect(availableModels(curated, new Set(["a/live"])).map((model) => model.id)).toEqual(["a/live"]);
    expect(availableModels(curated, new Set())).toEqual(curated);
  });
});

describe("avatars", () => {
  it("exist for every built-in character", () => {
    for (const profile of DEFAULT_AGENT_PROFILES) {
      if (profile.avatarUrl?.startsWith("/")) {
        expect(existsSync(path.join(__dirname, "../public", profile.avatarUrl)), profile.avatarUrl).toBe(true);
      }
    }
  });
});
