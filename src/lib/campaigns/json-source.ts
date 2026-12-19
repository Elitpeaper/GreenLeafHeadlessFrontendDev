/**
 * Campaign JSON adapter — the ONLY module that reads data/content/campaigns.*.json (K-373, K-378).
 * The files hold example campaigns until the panel/backend arrives (Medusa Promotions or Shopify discounts): replace
 * this file with an adapter returning the same CampaignDef[]; src/lib/campaigns/index.ts and the UI stay unchanged.
 */
import tr from "@data/content/campaigns.tr.json";
import en from "@data/content/campaigns.en.json";
import ru from "@data/content/campaigns.ru.json";
import type { Locale } from "@/lib/i18n/config";
import type { CampaignDef } from "./types";

const files: Record<Locale, { campaigns: unknown }> = { tr, en, ru };

export function readCampaignDefs(locale: Locale): CampaignDef[] {
  return files[locale].campaigns as CampaignDef[];
}
