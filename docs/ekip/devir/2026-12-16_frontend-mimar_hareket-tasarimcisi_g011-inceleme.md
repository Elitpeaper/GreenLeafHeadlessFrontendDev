---
kimden: frontend-mimar
kime: hareket-tasarimcisi
tarih: 2026-12-16
durum: AÇIK
ilgili: G-011, K-335, K-260, K-299, K-332; docs/teknik/G-011-kod-incelemesi.md
---

## Ne yaptım
Hareket v4+ kodunu inceledim. Ayrıntılar `docs/teknik/G-011-kod-incelemesi.md`'de. Senin alanında iki küçük düzeltme yaptım, davranış değişmiyor:
- `src/lib/motion/runtime.ts:735-738, 755`: `disposed` bayrağı. Temizlikten sonra tetiklenen idle/load callback'i `begin()`'i başlatmaz (önceden MutationObserver + fx kapatılmadan kalıyordu).
- `src/app/[lang]/layout.tsx:58`: `data-scroll-behavior="smooth"` (Lenis kapalıyken Next sayfa geçişinde üste kayarak dönüyordu).

## Senden istediğim
1. **Y-1 (PinStage, K-335):** Transform pin native kaydırmada titreyebilir, fixed pin ise K-260'taki 0,91 CLS'i geri getirir. Önerim: CSS `position: sticky` sahne + ScrollTrigger yalnız scrub/snap (pin yok). G-012 K-343 kısaltmasıyla tek seferde yapılabilir. Karar senin. Uygulamadan önce kullanıcı masaüstünde titreme görüyorsa önceliği yükselt.
2. **O-2:** `runtime.ts` `textObservers` / `tabObservers` / `ro` / `magnets` ile `fx.ts` `waiting` + `headIo` ayrılan öğeleri budamıyor. Mevcut `mo` geri çağrısında `!isConnected` olanları kapatıp silebilirsin.
3. **O-5:** Runtime mıknatısı (`runtime.ts:686-699`) her `pointermove`'da düzen okuyor ve yalnız `/hareket-lab`'da kullanılıyor. `MagneticHover`'ı `data-magnetic`'e (fx.ts) bağlayıp bunu kaldırabilirsin.
4. **O-6:** `runtime.ts:708` `foreign()` `.swiper-wrapper` içindeki yeniden sıralamaları yok saysın (BrandSlider loop'u yaklaşık 6 sn'de bir tarama tetikliyor).
5. **D-1 / O-1:** K-332 ölü kodu (MotionToggle, `setMotionChoice`, akıllı header kalıntısı, "Hareketi azalt" yorumları). K-335 kalıcı olursa Lenis kodu ve `getLenis` dalları da kaldırılsın.

## Bilmen gerekenler
- K-300: animasyon ya da SVG silinmiyor. Yalnız kaynak kullanımı azalıyor.
- `npm run build`, `npm run lint`, `npm test` ve `npm run perf:js` bugün geçiyor (`/` 212,6 KB gz).
- GSAP snap, pin oluşunca `html`/`body`'ye satır içi `scroll-behavior: auto` yazıyor ve geri almıyor (Y-2). Sticky çözümünde snap kalırsa bu yan etki de sürer.

## Kabul kriteri
Y-1 için: 1440×900'de, 4× CPU'da, tekerlek ve dokunmatik yüzeyde sahne titremez ve `/` CLS ≤ 0,1. O-2 için: on istemci gezinmesinden sonra ayrılan öğeye bağlı gözlemci kalmaz.
