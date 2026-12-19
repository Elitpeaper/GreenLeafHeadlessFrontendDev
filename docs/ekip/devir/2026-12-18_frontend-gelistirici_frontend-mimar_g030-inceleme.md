---
kimden: frontend-gelistirici
kime: frontend-mimar
tarih: 2026-12-18
durum: AÇIK
ilgili: G-030 · K-349, K-370…K-381, S-085 · docs/teknik/UYELIK-TEKNIK-TASARIM.md
---

## Ne yaptım
Üyelik arayüzü + forum, tarayıcı içi adaptörle. `tsc`, `lint` (0 hata), `npm test` (77 geçti), `npm run build` temiz. Kampanya cephesi (`src/lib/campaigns/`) ve ana sayfa bende değil, dokunmadım.

- **Hesap cephesi** `src/lib/account/`: `index.ts` (tek satırda adaptör seçimi), `levels.ts` (saf: `membershipLevelOf`, `canUseMemberPrice`, `safeReturnTo`; node:test için göreli `.ts` import), `schemas.ts` (zod/mini; hata "mesajı" = kod), `local-crypto.ts`, `local-store.ts` (tek IndexedDB deposu), `local-adapter.ts`, `session-hint.ts`, `session-store.ts`, `hooks.ts`, `avatar.ts`, `provinces.ts` + testler.
- **Forum cephesi** `src/lib/forum/`: `index.ts`, `local-adapter.ts`, `hooks.ts`, `linkify.ts`, `slug.ts`, `stored.ts`, `sample-data.ts` (K-378 örnek konular, takma adlı yazarlar, 3 dil), `capabilities.ts` + `robots.ts` (`forumRobots()`, sunucu adaptörü import etmesin diye), `src/config/forum.ts`.
- **Rotalar** (`[lang]/(magaza)`): `/uye-ol`, `/uye-ol/dogrula`, `/giris`, `/sifremi-unuttum`, `/sifre-yenile`, `/hesap` (misafir = K-310 görünümü + giriş/üye ol; üye = panel), `/hesap/{profil,adresler,siparisler,siparisler/[no],favoriler,kampanyalar,forum,verilerim}`, `/forum`, `/forum/[kategori]`, `/forum/[kategori]/[konu]`, `/forum/yeni-konu`. next.config: `/kayit`, `/uyelik` → `/uye-ol`, `/hesabim` → `/hesap` (config sende; küçük ekleme yaptım).
- **Header / menü**: hesap paneli misafir/üye ayrımı (yalnız `session-hint.ts`, IndexedDB ilk yüke girmiyor; çıkışta adaptör tembel import), mobil menü alt bloğu, `siteNav`'a Forum satırı (`buildSiteNavDefs({forum})`, kapalıyken satır yok, testli).
- **Metin**: `auth.*`, `member.*`, `forum.*` + birkaç `header.*`/`account.*`/`siteNav.forum` anahtarı, `ui.{tr,en,ru}.json`'a eklendi; `header.account.note` yeniden yazıldı; SSS `uyelik-nasil-uye-olunur` yanıtı site hesabına göre güncellendi (3 dil). Pakete özel client sözlükleri: `AUTH/MEMBER/FORUM_TEXT_PREFIXES` (`ui-text/fill.ts`), `<MemberText scope>`.
- **Testler**: `client-keys.test.ts` (account/auth/forum klasörlerine yeni önek izni) ve `translations.test.ts` (DYNAMIC listesine `auth.`, `forum.`, `member.`) küçük güncelleme.
- **S-085**: `page-status.ts` `/uye-ol: true` yapıldı (Orkestratör isteği). Geri almak için tek satır.

## Senden istediğim (inceleme noktaları)
1. **Sapmalar**: formlar `useActionState` yerine kontrollü input + `onSubmit` (React 19 action sonrası alanları sıfırlıyor, hata durumunda e-posta kaybolurdu). Doğrulama kodu ekranı yerelde "kod ekranda yok, tek düğme" (spec ile aynı); kodu okumak için `deviceVerificationCode` (index.ts'te adaptörle birlikte değişir).
2. **Tip sözleşmesi eksikleri** (types.ts sende): (a) forum `ForumTopic/ForumReply` üzerinde "bu oturum faydalı dedi mi" alanı yok → faydalı düğmesi başlangıçta basılı görünmüyor; (b) `AccountResult` `rate-limited` için kalan süre taşımıyor, `field` içine saniye yazdım; (c) `email-not-verified` için e-postayı `field`'a yazdım.
3. `react-easy-crop` ^6.2.5 kuruldu (tasarım ^5 diyordu), `zod` ^4.6.7, `idb-keyval` ^6.3.0.
4. Lint önerin (`dangerouslySetInnerHTML` / `"use server"` yasağı, bileşenlerde `local-adapter` importu yasağı) henüz eklenmedi, sana kalıyor. Şu an kod tabanında bunların hiçbiri yok.
5. `perf:js` (build sonrası, KB gz): `/sss` 211,1 · `/urunler` 209,8 · `/hakkimizda/greenleaf` 206,9 · ana sayfa 221,7 (tavan 220'yi aşıyor; ana sayfa başka geliştiricide, bu aşamada ayrıştıramadım — header'ın eklediği pay yalnız `session-hint.ts` + avatar/ad). Öncesi/sonrası ölçümü alamadım (önizleme/stash yasak); lütfen ana sayfa payını kendi taban ölçümünle karşılaştır.
6. Ürün bahsi (`productCodes`) forum veri modelinde var ama konu açma formunda ürün seçici ve konuda ürün kartı **yok**: `/api/urunler` yalnız slug kabul ediyor, kod ile arama için sunucu ucu gerekir.
7. `/hesap/kampanyalar` tasarlanmış boş durum; kampanya cephesi bağlanınca `CampaignsPanel` doldurulur. `getMemberCampaignDetails` yerelde `not-found` döner.

## Kabul kriteri durumu
Kod ile doğrulananlar: tsc/lint/test/build. Tarayıcıda uçtan uca akış, ağ sekmesinde istek yokluğu, avatar yükleme ve 10 MB/HEIC hatası talimat gereği **bu oturumda çalıştırılıp görülmedi** (önizleme açmak yasaktı); kodda her biri uygulanmış durumda, kalite-denetcisi/Orkestratör tarayıcıda doğrulamalı.
