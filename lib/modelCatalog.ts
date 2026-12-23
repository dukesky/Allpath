import generatedCatalog from "@/lib/generated/openrouterModels.json";

export type PriceTier = "$" | "$$" | "$$$";

export interface CatalogModel {
  id: string;
  label: string;
  price: PriceTier;
  created?: number;
  variantCount?: number;
}

/* The models offered first in Group Chat. Checked against OpenRouter's live
   list on 2026-12-23. `FEATURED_MODELS` below drops any that later disappear
   from the auto-refreshed catalog, so a retired model stops being offered
   without a code change. */
const CURATED_MODELS: CatalogModel[] = [
  { id: "openai/gpt-6-luna", label: "GPT-6 Luna", price: "$" },
  { id: "openai/gpt-6.2-sol", label: "GPT-6.2 Sol", price: "$$" },
  { id: "anthropic/claude-haiku-5.5", label: "Claude Haiku 5.5", price: "$" },
  { id: "anthropic/claude-sonnet-5.6", label: "Claude Sonnet 5.6", price: "$$" },
  { id: "google/gemini-3.8-flash", label: "Gemini 3.8 Flash", price: "$$" },
  { id: "deepseek/deepseek-v4.1-flash", label: "DeepSeek V4.1 Flash", price: "$" },
  { id: "x-ai/grok-4.7", label: "Grok 4.7", price: "$$" },
  { id: "qwen/qwen3.8-flash", label: "Qwen3.8 Flash", price: "$" }
];

const NEW_WINDOW_DAYS = 60;

export function isNew(model: CatalogModel): boolean {
  if (!model.created) return false;
  const cutoffSec = Date.now() / 1000 - NEW_WINDOW_DAYS * 86400;
  return model.created >= cutoffSec;
}

export function isPopular(model: CatalogModel): boolean {
  return (model.variantCount ?? 0) >= 3;
}

export function providerFromId(modelId: string): string {
  return modelId.split("/")[0] ?? modelId;
}

const PROVIDER_LABELS: Record<string, string> = {
  openai: "OpenAI",
  anthropic: "Anthropic",
  google: "Google",
  "meta-llama": "Meta",
  deepseek: "DeepSeek",
  mistralai: "Mistral",
  qwen: "Qwen",
  "x-ai": "xAI",
  cohere: "Cohere",
  "01-ai": "01.AI",
  microsoft: "Microsoft",
  nvidia: "NVIDIA",
  minimax: "MiniMax",
  "z-ai": "Z.AI",
  moonshotai: "Moonshot",
};

export function providerLabel(provider: string): string {
  return PROVIDER_LABELS[provider] ?? provider;
}

const generatedModels = ((generatedCatalog as { models?: CatalogModel[] }).models ?? []).filter(
  (model) => !!model?.id && !!model?.label && !!model?.price
);
const catalogIds = new Set(generatedModels.map((model) => model.id));

/** The curated models that are in the given catalog; all of them if it is empty. */
export function availableModels(curated: CatalogModel[], ids: ReadonlySet<string>): CatalogModel[] {
  return ids.size === 0 ? curated : curated.filter((model) => ids.has(model.id));
}

export const FEATURED_MODELS: CatalogModel[] = availableModels(CURATED_MODELS, catalogIds);
const featuredIds = new Set(FEATURED_MODELS.map((model) => model.id));

export const MORE_MODELS: CatalogModel[] = generatedModels.filter((model) => !featuredIds.has(model.id));

export function modelPriceTag(modelId: string): PriceTier | "?" {
  const found = [...FEATURED_MODELS, ...MORE_MODELS].find((model) => model.id === modelId);
  return found?.price ?? "?";
}
