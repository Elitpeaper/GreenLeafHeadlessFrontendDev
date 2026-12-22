/**
 * Feature switches for membership, forum and campaigns. Isomorphic, no imports: safe in client
 * components, next.config and node:test. Difference from config/page-status.ts:
 *  - page-status = page exists but is "Çok yakında" (passive menu row, coming-soon panel);
 *  - features   = the feature does not exist at all when off (404, no menu row, no "Çok yakında", not in sitemap).
 */

/** Site membership UI: /giris, /uye-ol form, /sifremi-unuttum, /sifre-yenile, signed-in /hesap/*. */
export const ACCOUNT_ENABLED = true;

/** Forum (risky, may be cancelled). false -> /forum/** 404, menu rows and /hesap/forum tab disappear. */
export const FORUM_ENABLED = true;

/** Read-only forum (emergency brake): reading stays, composer/reply/edit are replaced by a neutral notice. */
export const FORUM_POSTING_ENABLED = true;

/** Profile photo upload. false -> initials avatar only. */
export const AVATAR_UPLOAD_ENABLED = true;

/** Campaign placements (home slot, account tab, /kampanyalar). false -> all placements render nothing. */
export const CAMPAIGNS_ENABLED = true;

/**
 * (a) is OPEN: who may buy at "Üye fiyatı" once checkout opens.
 *  - "site": every signed-in site member · "greenleaf": only members whose Greenleaf link the franchise approved.
 * Displayed prices do NOT change with this switch (both prices stay visible to everyone); it only drives
 * "your price" highlights, cart total emphasis and whether the Greenleaf link section is shown in the profile.
 */
export const MEMBER_PRICE_AUDIENCE: "site" | "greenleaf" = "site";
