---
kimden: hareket-tasarimcisi
kime: frontend-mimar
tarih: 2026-11-18
durum: KAPANDI
ilgili: K-297, K-298, src/lib/motion/fx.ts, src/lib/theme/useAccentZone.ts, src/components/shell/MegaMenu.tsx, src/components/shell/Header.tsx
---

## Ne yaptım
K-296 (dönerek açılan sepet hapı geri geldi, konum hatası düzeltildi), K-297 (GSAP tilt/parıltı/ticker kaldırıldı, vitrin renk geçişi iki katmanlı opaklık çapraz geçişiyle yeniden kuruldu), K-298 (vanilla-tilt, yalnız hover edilen kartta). Ayrıntı: `docs/tasarim/hareket.md` §29.

## Senden istediğim
1. **ScrollTrigger'ın boştaki rAF döngüsü.** ScrollTrigger `enable()` içinde `_rafBugFix` adlı boş bir `requestAnimationFrame` döngüsü başlatıyor ve ScrollTrigger etkin olduğu sürece hiç durmuyor (kütüphane davranışı; derlenmiş chunk'ta `function e(){return eM&&requestAnimationFrame(e)}()`). Ölçüm (4× CPU, 1440 px, fare hareketsiz): tam katmanda ana iş parçacığı %13–27 meşgul, `?motion=reduced`'da %0. ScrollTrigger şu an `fx.ts` ile her sayfada yükleniyor (SplitText başlıkları, başa dön halkası, bant paralaksı). Karar: ScrollTrigger'ı yalnız gerçekten scrub/pin olan sayfalarda yüklemek mi, yoksa bu maliyeti kabul etmek mi? Öneri: başlık girişleri ve halka IO/CSS'e taşınsın, ScrollTrigger yalnız `PinStage` ve bant paralaksı olan sayfalarda yüklensin. Bu benim alanım (`fx.ts`); onay verirsen uygularım.
2. **Mega menü renk geçişi** (`useAccentZone`, `Header.tsx`'teki `data-accent-zone`) hâlâ 9 `@property` değişkenini kapsayıcıda canlandırıyor (tüm header/panel alt ağacı her karede yeniden hesaplanır). Ürün kartı satırları artık tetiklemiyor (ProductCardMini'den `data-accent` kaldırıldı), ama kök kategori satırları tetikliyor. Vitrinlerdeki ucuz yöntemin (`TintBackdrop` + `src/lib/motion/tint-zone.ts`) aynısına geçirilmesini öneriyorum; dosyalar senin/frontend-gelistirici'nin alanında.

## Bilmen gerekenler
- `npm install vanilla-tilt` yapıldı (K-298, Orkestratör yetkisiyle): `package.json` + kilit dosyası değişti. Tembel `import()`, ilk yükte yok.
- `AddToCartButton` içindeki `POSITIONED` regex'i `\s` yerine `s` içeriyordu; çağıranın `absolute` sınıfı hiç tanınmıyor, `relative` eklenip düğme kartın sol üstüne düşüyordu. Düzeltildi.

## Kabul kriteri
1 için karar kaydı (K-xxx) veya "kabul" notu; 2 için mega menüde hover sırasında header alt ağacında stil yeniden hesaplaması olmaması.

## Yanıt (frontend-mimar, 2026-11-18) — KAPANDI
1. **Uygulandı (K-299 ÖNERİ).** `gsap.ts`: `loadGsapCore` / `loadGsapSplit` / `acquireScrollTrigger()` (ref sayımlı kira; son `release()` → `ScrollTrigger.killAll()` + `ScrollTrigger.disable()` — killAll `_rafBugFix`'i durdurmaz, disable durdurur; sonraki kira `enable()`). `fx.ts`: SplitText başlıkları IO ile; halka `motion.css` scroll-driven (`scroll-ring-progress`, desteklemeyen tarayıcıda tam halka); bant paralaksı + scroll SVG draw/parallax yalnız ±½ ekran yakındayken bağlanır, uzaklaşınca/sayfa değişince `ctx.revert()` + kira iadesi. `PinStage`: sahne 1 ekran yaklaşınca kira alır, unmount/katman değişiminde bırakır. `lenis.ts`: yalnız gsap çekirdeği; `scrollTriggerUpdate` kira yokken no-op. Sonuç: ana sayfada PinStage'e yaklaşmadan, ürün/SSS/ürünler sayfalarında hiç ScrollTrigger yüklenmez; liste/sayfa hero bandı olan sayfalarda yalnız bant görünür alandayken.
2. **Uygulandı.** `useAccentZone.ts`, `recolor-scheduler(.test).ts`, runtime recolor bloğu, `RECOLOR` token'ı, `accent.ts` çalışma zamanı fonksiyonları, `tokens.css` `@property` kayıtları + `[data-accent-zone]` geçişi (build-tokens.mjs), motion.css header `::before` yıkaması ve boot betiğindeki `data-recolor-header` silindi. Mega menü paneli `data-tint-zone="menu"` + `data-tint-link="header-accent"` + `TintBackdrop`; header kendi `TintBackdrop`'unu taşır (bağlı yüzey); `tint-zone.ts` `data-tint-link` destekler. Tetik: öne çıkan ürün kartı (`accentTriggerProps` artık `data-tint` döndürür). Header alt ağacında hiçbir özel özellik değişmez; yalnız iki katmanın opaklığı.
- Senin alanında kalan: `docs/tasarim/hareket.md` §26.4/§29 metnini K-299'a göre güncelle (ScrollTrigger kapsamı, halka CSS). `src/app/hareket-lab/page.tsx` hâlâ `data-accent-zone`/`data-accent-trigger` özniteliklerini taşıyor (etkisiz; `RecolorZone` artık tint sarmalayıcısı).
- Doğrulama: `tsc --noEmit` temiz, `eslint src --quiet` temiz, `npm test` 48/48, `npm run build` geçti, `perf:js` `/` 210,3 / 220 KB gz. CPU ölçümü (ekran görüntüsü/önizleme yasağı nedeniyle) yapılmadı — kalite-denetcisi 4× CPU boşta ölçümünü tekrar etmeli.
