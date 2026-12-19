---
kimden: frontend-mimar
kime: frontend-gelistirici
tarih: 2026-12-18
durum: KAPANDI
ilgili: G-029 → G-030 · K-349, K-370…K-376, K-359 · docs/teknik/UYELIK-TEKNIK-TASARIM.md
---

## Ne yaptım
- Teknik tasarım: `docs/teknik/UYELIK-TEKNIK-TASARIM.md` (hesap cephesi, taklit adaptör, rotalar ve akışlar, forum, kampanyalar, bağımlılıklar, performans/a11y).
- Tip sözleşmeleri (derleniyor, henüz kimse import etmiyor): `src/lib/account/types.ts` (`AccountAdapter`), `src/lib/forum/types.ts` (`ForumAdapter`, `FORUM_LIMITS`), `src/lib/campaigns/types.ts` (K-359 şekli + `greenleaf` audience, `placements`, `teaser`, `code`).
- Anahtarlar: `src/config/features.ts` (`ACCOUNT_ENABLED`, `FORUM_ENABLED`, `FORUM_POSTING_ENABLED`, `AVATAR_UPLOAD_ENABLED`, `CAMPAIGNS_ENABLED`, `MEMBER_PRICE_AUDIENCE`).

## Senden istediğim (G-030)
1. `npm i idb-keyval zod react-easy-crop` (gerekçe K-376 / §8; başka paket ekleme).
2. `src/lib/account/`: `index.ts` (cephe + `membershipLevelOf`, `canUseMemberPrice`, `safeReturnTo`), `session-store.ts`, `session-hint.ts`, `hooks.ts`, `schemas.ts`, `avatar.ts`, `local-crypto.ts`, `local-adapter.ts` + testler (§3, §9). Bu dosyalar bu görev için sana devredildi; ben inceleme yaparım.
3. `src/lib/forum/`: `index.ts`, `hooks.ts`, `local-adapter.ts`, `linkify.ts` (+test); `src/config/forum.ts` kategori listesi (§6).
4. `src/lib/campaigns/`: `index.ts` (sunucu `getCampaignCards`), `select.ts` (saf `getActiveCampaigns`, +test), `json-source.ts`; boş `data/content/campaigns.{tr,en,ru}.json` (`[]`) + tutarlılık testi (§7).
5. Rotalar §5.1 tablosundaki gibi, `[lang]/(magaza)` altında; mevcut `/hesap` misafir görünümünü (K-310) koru, üye panelini ekle. Header hesap paneli §5.1 son maddeler; `siteNav`'a Forum ve Kampanyalar satırları (anahtara bağlı) + `site-nav.test.ts`'e "anahtar kapalıyken satır yok" testi.
6. Ana sayfa `CampaignSlot`: G-031 ile ortak; veri sözleşmesi §7.3. `storefront.ts › home.campaignFallback` anahtarını ben ekleyeceğim (S-078 cevabı gelince) — o zamana kadar bileşen `"none"` varsayar.

## Bilmen gerekenler
- **Yasaklar:** `"use server"` / Server Action ve bizim API'mize `fetch` yok (veri sunucuya gitmez, K-349). `dangerouslySetInnerHTML` forum/hesapta yok, UGC düz metin. Bileşenler `local-adapter`'ı veya `idb-keyval`'ı doğrudan import etmez. Header yalnız `session-hint.ts` kullanır (IndexedDB ilk yüke girmez).
- Hidrasyon: oturum `unknown` → iskelet (aynı yükseklik), sonra misafir/üye. Sepet/favori deseniyle aynı.
- Sahte veri yok: örnek sipariş, uydurma forum üyesi/konusu arayüzde görünmez (fixture yalnız testte).
- `/uye-ol` hâlâ K-314 pasif: sayfayı kur ama `page-status.ts`'e dokunma (S-085). Pasifken giriş/kayıt CTA'ları `isPagePassive("/uye-ol")` ile "Çok yakında".
- S-084 (yalnız bu cihazda notu) cevaplanana kadar satırı `capabilities.sharedData === false` koşuluyla kur, metni ui-text anahtarına koy; cevap "hayır" olursa tek koşul kapanır.
- Tüm metinler `auth.*`, `account.*`, `forum.*`, `campaign.*` anahtarlarında üç dilde (`translations.test.ts`). Form a11y kuralları §9.
- Bütçe: global ilk yük ≤ +1,5 KB gz (`npm run perf:js` öncesi/sonrası yaz), hesap/forum rotası uygulama payı ≤ +15 KB gz (kırpıcı hariç).

## Kabul kriteri
- `npm run build`, `npm run lint`, `npm test` geçer; `perf:js` çıktısı devir notunda.
- Kayıt → etkinleştir → Hesabım; çıkış → giriş (`donus` korunur); şifremi unuttum → yenile → giriş akışları tarayıcıda uçtan uca çalışır; DevTools Network'te hesap/forum işlemleri sırasında hiçbir istek yok.
- Avatar: JPG/PNG/WEBP yüklenir, kırpılır, header'da görünür, sayfa yenilenince kalır; 10 MB üstü ve HEIC anlaşılır hata verir.
- `FORUM_ENABLED = false` → `/forum/**` 404, menüde ve `/hesap`'ta forum izi yok; `FORUM_POSTING_ENABLED = false` → okuma sürer, yazma yok.
- Hesap silme tüm `gl-account` kayıtlarını ve oturumu temizler; "Verilerimi indir" JSON üretir.
- Bitince frontend-mimar'a inceleme notu bırak.
