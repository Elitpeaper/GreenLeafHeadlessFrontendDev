# G-011 — Hareket v4+ kod incelemesi ve ilk yük JS bütçesi

> frontend-mimar · 2026-12-16 · kapsam: `src/lib/motion/`, `src/components/motion/`, `src/components/sections/home/`, `src/components/product/` (kart hover/tilt), K-335 (Lenis kapalı) sonrası durum.
> Yöntem: yalnız kod okuma + `tsc`, `eslint`, `npm test`, `next build`, `npm run perf:js`. Tarayıcı, dev sunucusu ve ekran görüntüsü kullanılmadı. Gerçek cihaz ölçümü gerektiren maddeler ayrıca işaretli.
> Not: K-335 henüz KARAR-KAYDI'nda yok. Orkestratörün eklemesi gerekiyor.

## 0. Özet

| | Sonuç |
|---|---|
| `npm run build` | geçti (düzeltmelerden sonra yeniden çalıştırıldı) |
| `npm run lint` | 0 hata, 7 uyarı (hepsi `scripts/data/*` ve `site-nav.test.ts`; incelenen kodda uyarı yok) |
| `tsc --noEmit` | temiz |
| `npm test` | 57/57 geçti |
| İlk yük JS (K-263 ≤ 220 KB gz) | 5/5 sayfa bütçe içinde, en yüksek `/` **212,6 KB** |
| Uygulama payı (K-263 ≤ 52 KB) | 5/5 içinde, en yüksek `/` **45,0 KB** (K-263 tabanı 167,6'ya göre) |

En önemli 3 risk: (1) Lenis kapalıyken `PinStage` transform pin'i native kaydırmada takılabilir, (2) Lenis'in kapanmasıyla CSS `scroll-behavior: smooth` masaüstünde de açıldı ve Next sayfa geçişlerinde üste kayarak dönüyordu (**düzeltildi**), (3) `/` HTML'i 100 KB gz, bunun 65,8 KB'ı RSC verisi. Bu, JS bütçesinin dışında kalan ve gözden kaçan bir hidrasyon/ayrıştırma maliyeti.

---

## 1. Bu görevde yapılan küçük düzeltmeler (davranış değişmez)

| # | Dosya:satır | Düzeltme | Neden |
|---|---|---|---|
| D-1 | `src/app/[lang]/layout.tsx:58` | `<html data-scroll-behavior="smooth">` eklendi | Next 16, CSS'teki smooth scroll'u sayfa geçişinde yalnız bu bayrak varsa kapatıyor (chunk'ta doğrulandı: `if("smooth"!==r.dataset.scrollBehavior)return`). `globals.css:177` `html[data-motion="on"]:not(.lenis){scroll-behavior:smooth}` kuralı Lenis açıkken masaüstünü etkilemiyordu. K-335 sonrası her masaüstü istemci gezinmesinde sayfa eski konumdan üste **kayarak** dönüyordu (dokunmatikte bu hata zaten vardı). Çapa bağlantılarındaki yumuşak kayma aynen kalır. |
| D-2 | `src/components/sections/home/HeroSwiper.tsx:142` | Swiper `import()` zincirine `.catch(() => {})` eklendi | Chunk yüklenemezse (çevrimdışı ya da deploy sırasında chunk değişimi) yakalanmamış promise reddi oluşuyordu. Slayt 1 zaten sunucu çıktısıyla görünür. |
| D-3 | `src/lib/motion/runtime.ts:735-738, 755` | `disposed` bayrağı: temizlikten sonra tetiklenen `requestIdleCallback`/`load` artık `begin()` çalıştırmaz | `begin()` içindeki idle callback kimliği saklanmıyordu. Runtime kaldırıldıktan sonra tetiklenirse `MutationObserver(body, subtree)` + `fx` hiç kapatılmadan başlıyordu (sızıntı). Prod'da nadir (MotionRoot kök düzende), dev StrictMode'da olası. |

Hareket alanı dosyaları (D-2, D-3) için sahiplere devir notu bırakıldı.

---

## 2. Bulgular (önem sırasıyla)

Önem: **Y** yüksek (kullanıcının fark edeceği hata veya ölçülür performans etkisi) · **O** orta · **D** düşük (temizlik veya teorik risk).

### Y-1 · PinStage: Lenis kapalıyken `pinType: "transform"` (K-335 değerlendirmesi)
- **Yer:** `src/components/motion/PinStage.tsx:106-114` (+ `:9` sorgu yorumu)
- **Sorun:** Transform pin'de sahneyi ScrollTrigger yerinde tutar. Her `scroll` olayında ana iş parçacığında `translateY` yazar. Lenis varken kaydırmayı da JS yaptığı için ikisi aynı karede ilerliyordu. Native kaydırmada ise sayfa compositor iş parçacığında kayar, transform düzeltmesi ana iş parçacığından bir kare (yük altında daha fazla) sonra gelir. Sonuç: sahne kaydırma yönünde birkaç piksel kayıp geri sıçrar (titreme). Pin süresi uzun olduğu için (≈ 4,4 ekran, bkz. G-012 K-343) etki geniş bir alana yayılır. Risk en çok Windows'ta tekerlek ve dokunmatik yüzeyde, 4× yavaş CPU'da ve `scrub: 2` + `snap` sırasında. `anticipatePin: 1` yalnız fixed pin'e yarar, burada etkisiz.
- **Fixed pin seçeneği:** K-260'ta Chrome fixed pin için ≈ 0,91 CLS raporladı. Pin'in `position: fixed` ↔ akış geçişi Chrome'da düzen kayması olarak sayılıyor. Bu ölçümü değiştirecek bir şey olmadı. "fixed"e dönmek titremeyi çözer ama büyük olasılıkla K-034'ü (CLS ≤ 0,1) yeniden bozar.
- **Öneri (sıralı):**
  1. **Önerilen: CSS `position: sticky` sahne + ScrollTrigger yalnız scrub/snap (pin yok).** `data-pin-host` yüksekliği `100svh + (n−1)·0,85·100svh` (bugünkü `end` ile aynı), sahne `sticky; top: var(--pin-top)`. Timeline'ın `trigger`'ı host, `start: "top top+=header"`, `end: "bottom bottom"`. Kaydırmayı compositor yapar, kare başına transform yazımı olmaz, pin-spacer ve fixed geçişi de olmaz. Bu yüzden ne titreme ne CLS beklenir (sticky ofseti kaydırma kaynaklıdır, CLS'e sayılmaz). Ek kazanç: `runtime.ts:709` pin-spacer istisnasına gerek kalmaz. Ön koşul: hiçbir atada `overflow: hidden|auto` olmamalı (`clip` sorun değil). Tahmini iş: PinStage + motion.css içinde yaklaşık 40 satır. Sahibi hareket-tasarimcisi. G-012 K-343 kısaltmasıyla birlikte yapılırsa tek seferde biter.
  2. Geçici: transform kalsın, kullanıcı masaüstünde titreme görürse 1. maddeye geçilsin. "fixed" ancak CLS yeniden ölçülürse denensin.
  3. `PIN_STAGE_QUERY` yorumu (`:8`, "fine pointer so Lenis drives the transform pin") artık geçersiz. Sticky çözümünde ince işaretçi şartı kaldırılabilir.
- pinType kodda değiştirilmedi (görev kısıtı).

### Y-2 · CSS smooth scroll ile GSAP snap ve Next etkileşimi
- **Yer:** `src/app/globals.css:176-179`, GSAP `ScrollTrigger.js:1094` (snap'li tetikleyici oluşunca `html`/`body`'ye satır içi `scroll-behavior: auto` yazar ve geri almaz)
- **Sorun:** (a) Sayfa geçişindeki kayma D-1 ile düzeldi. (b) Ana sayfada pin oluştuktan sonra `html.style.scrollBehavior = "auto"` kalıcı oluyor, `release()`/`disable()` sonrası da duruyor. Yani `/`'de çapa bağlantıları pin'den önce yumuşak, sonra anlık kayıyor (tutarsız davranış). (c) Pin'in `snap` tween'i her karede `scrollTo` yazar. GSAP bunu bilerek `auto`'ya çeviriyor, yani (b) bunun yan etkisi.
- **Öneri:** Lenis kalıcı olarak kapalı kalacaksa (K-335 kesinleşirse) çapa yumuşaklığını CSS yerine `motionScrollTo` (açık `behavior`) ile sağlayın ve `globals.css:177` kuralını kaldırın. Böylece GSAP'ın satır içi yazımı fark yaratmaz. Y-1'deki sticky çözümünde snap kalırsa aynı yan etki sürer. Bu durumda `scroll-snap` yerine GSAP snap kullanmanın gerekip gerekmediği de yeniden düşünülmeli.

### Y-3 · `/` belgesi: 100 KB gz HTML, bunun 65,8 KB'ı RSC verisi
- **Ölçüm** (`.next/server/app/tr.html`): 761 KB ham / 100 KB gz. `self.__next_f` (RSC flight) 475 KB ham / **65,8 KB gz**. İlk HTML'de 1.988 element var (K-295 hedefi 1.500, tavan 2.500). Flight içinde 457 `path`, 396 `d=`, 1.235 `className` geçiyor: sunucu bileşenlerinin satır içi SVG'leri ve sınıf listeleri hem HTML'de hem flight'ta (iki kez) taşınıyor. Karşılaştırma: `/urunler` 13 KB gz, `/sss` 48 KB gz (flight 185 KB ham).
- **Etki:** JS bütçesine girmiyor ama tarayıcı bu metni ayrıştırıp hidrasyonda React ağacına çeviriyor. Mobilde TBT/INP'ye doğrudan yük.
- **Öneri (K-300'e uygun, görsel aynı kalır):**
  1. Etkileşimsiz dekor SVG'leri (`TextureGrain`, `PatternLeafVeinEmboss`, `PatternLeafLines`, ayırıcılar) `public/svg/*.svg` dosyasına taşınıp CSS `background-image` veya `<img>` olarak verilsin. `data-svg-interact` taşıyanlar satır içi kalır. Önce flight içinde bileşen bazlı payın ölçülmesi gerekiyor (sahibi frontend-gelistirici + ui-tasarimci).
  2. Sepet kataloğu (aşağıda O-3) her sayfada ≈ 19 KB ham flight ekliyor.
  3. Dekoratif tekrarlar (aynı SVG'nin birden çok kopyası) `<symbol>` + `<use>` ile tek tanıma indirilsin.

### O-1 · Lenis kapalıyken ölü ve yanıltıcı kod yolları
- **Yer:** `src/lib/motion/lenis.ts:16-24, 35-184` · `helpers.ts:65-66` · `PinStage.tsx:5, 154-156` · `motion.css:1870-1878` · `globals.css:177` (`:not(.lenis)`) · `runtime.ts:73`
- **Durum:** Doğruluk hatası yok. `getLenis()` her yerde null kontrolüyle kullanılıyor (`helpers.ts:66`, `PinStage.tsx:155`) ve native yola düşüyor. `startSmoothScroll()` erken döndüğü için MutationObserver'lar, çapa tıklama yakalayıcısı ve `lenis` chunk'ı hiç devreye girmiyor. Ölü kod runtime chunk'ında (≈ 8,7 KB gz) yaklaşık 1–1,2 KB gz yer kaplıyor ve `stripLocale` içe aktarımını taşıyor. K-304 `NATIVE_ROUTES` artık anlamsız.
- **Dikkat:** `motionScrollTo` (`helpers.ts:62-70`) native yolda `onDone`'u kaydırma **başlarken** çağırıyor, bitişte değil. Başa dön düğmesi odağı `preventScroll` ile taşıdığı için sorun çıkmıyor. Ama "bitince bir şey yap" bekleyen yeni çağrılar yanılır. Native yolda `scrollend` olayı (desteklenmiyorsa zaman aşımı) beklenmeli.
- **Öneri:** K-335 kalıcı olursa `lenis.ts`'i `anchorOffset` + `nativeScrollRoute`'a indirin. `getLenis` dalları, `lenis` bağımlılığı (package.json), motion.css Lenis kuralları ve K-258/K-281/K-304 kayıtları kaldırılsın veya İPTAL edilsin. Geçici kalacaksa bugünkü bayrak doğru ve yeterli.

### O-2 · Uzun oturumda gözlemci ve referans birikimi (istemci gezinmesi)
- **Yer:** `runtime.ts:158-176` (`textObservers`), `:315-320, :358-364` (`tabObservers`, `ro`), `:48, :369` (`magnets` Set) · `fx.ts:48, :79-81, :258-262` (`waiting` Set + `headIo` hedefleri)
- **Sorun:** `bump`/`tick`/`pop`/`tabs` öğeleri sayfadan ayrılınca MutationObserver/ResizeObserver kapatılmıyor, Set'ler budanmıyor. Ayrılan DOM alt ağaçları sayfa ömrü boyunca bellekte kalıyor. SPA gezinmesinde her ürün detayı (`BuyActions` `tick`), bulucu (`pop`) ve sekmeli vitrin ziyareti birikim ekliyor. Sadece `scrollers`, `svgHosts`, `pending` ve `fx` scrub listeleri budanıyor.
- **Öneri:** Gözlemcileri `Map<Element, Observer>` içinde tutun ve mevcut `mo` geri çağrısında (`runtime.ts:723-726`, svgHosts budaması zaten orada) `!el.isConnected` olanları kapatıp silin. `fx.ts` `scanInto` başında `waiting` için de aynısını yapın (`headIo.unobserve`). Tahmini iş 15–20 satır, sahibi hareket-tasarimcisi.

### O-3 · Sepet kataloğu her sayfanın HTML'inde
- **Yer:** `src/components/shell/StoreChrome.tsx:30` → `src/lib/cart/CartProvider.tsx:16` (`getCartCatalog()`, `src/lib/products.ts:396`)
- **Sorun:** Satıştaki tüm ürünlerin özeti (ad, görsel, fiyatlar) her sayfada prop olarak RSC'ye gömülüyor: bugün ≈ 19 KB ham flight (51 ürün). TR ürün sayısı arttıkça doğrusal büyür. Sepeti hiç açmayan ziyaretçi de bu maliyeti ödüyor.
- **Öneri (frontend-mimar sahipliği, ayrı iş):** Sunucu yalnız satılabilir kod listesini (budama için) gönderir. Tam katalog statik `GET /api/cart-catalog` (derlemede ön render, K-294'teki `/api/menu` deseni) ile sepet dolu olduğunda veya drawer açılırken bir kez gelir. Kazanç: her sayfada yaklaşık 3–4 KB gz HTML ve hidrasyon. K-031 kuralı (ad/fiyat veriden) korunur.

### O-4 · Fiyat ve PV çipi her kartta istemci bileşeni
- **Yer:** `src/components/product/Price.tsx:1` (`"use client"`, yalnız `useT` için), `PvChip.tsx:38-61`
- **Sorun:** Her ürün kartında `PriceBlock` + `PvChip` hidrasyona giriyor. `/urunler`'de 24–48 kart için 50–100 istemci örneği ve her biri flight'ta ayrı referans demek. K-333 ile PV açıklama baloncuğu kapalı olduğu halde `PvChip` yine `useState` + `useEffect` + `useId` çalıştırıyor (kancalar erken dönüşten önce).
- **Öneri:** `Price` direktifsiz (izomorfik) bileşen olsun, metinler `t()` ile sunucuda çözülsün. Sepet drawer gibi istemci yerleri aynı bileşeni istemci bağlamında kullanmaya devam eder. `PvChip` ikiye ayrılsın: statik çip (sunucu) + yalnız `info` açıkken `PvChipInfo` (istemci). Tahmini kazanç: ilk yük JS'inde yaklaşık 1–2 KB gz, asıl kazanç listelemede hidrasyon süresi. Sahibi frontend-gelistirici.

### O-5 · Runtime "magnetic" yolu her `pointermove`'da düzen okuyor
- **Yer:** `runtime.ts:686-699`
- **Sorun:** `getBoundingClientRect()` her olayda okunuyor ve önbellek yok (fx.ts'teki P-09 önbelleği burada uygulanmamış). Bugün yalnız `/hareket-lab` kullanıyor (`MagneticHover`). Site mıknatısları `fx.ts`'te önbellekli. İki ayrı mıknatıs uygulaması var, bir öğe ikisine birden uyarsa (`data-motion~="magnetic"` + `rounded-pill min-h-control-lg`) iki kaynak `translate` ve `transform` yazar.
- **Öneri:** Runtime'daki mıknatıs kaldırılsın, `MagneticHover` `data-magnetic` üretsin (fx.ts tek kaynak olur).

### O-6 · BrandSlider döngüsü runtime MutationObserver'ını sürekli besliyor
- **Yer:** `BrandSlider.tsx:311-321` (`loop: true`, `delay: 0`, `speed: 6000`) ↔ `runtime.ts:713-727`
- **Sorun:** Swiper loop kipinde her geçiş sonunda `loopFix` slaytları DOM'da yeniden sıralıyor. Bu, görünür olduğu sürece yaklaşık 6 sn'de bir `childList` kaydı üretiyor. Runtime her taşınan logo için `scan` + `autoReveal` + `fx.scan` (her birinde `querySelectorAll`) çalıştırıyor. Maliyet küçük ama sürekli.
- **Öneri:** `runtime.ts` `foreign()` (`:708`) `.swiper-wrapper` içindeki taşımaları yok saysın (taşınan düğümler zaten `seen` kümesinde). Tek satırlık değişiklik, sahibi hareket-tasarimcisi.
- Ek: `build()` (`:305-323`) iki katman değişimi üst üste gelirse iki Swiper örneği kurabilir. K-332 sonrası katman çalışma zamanında yalnız `?motion=` ile değiştiği için pratikte önemsiz.

### D-1 · K-332 sonrası ölü kod ve eskimiş yorumlar
- `src/components/motion/MotionToggle.tsx` (hiçbir yerde kullanılmıyor), `preference.ts:24-32` `setMotionChoice` + `KEY`, `index.ts:30` dışa aktarımı.
- `fx.ts:277, 412-414` (K-292 ile emekliye ayrılan akıllı header kalıntısı), `fx.ts:2-3`, `lenis.ts:7`, `runtime.ts:118-119`, `MotionRoot.tsx:202, 205-206`, `card-tilt.ts:341-342`: "footer 'Hareketi azalt'" ve "GSAP scrub ring" yorumları güncel değil.
- `runtime.ts:7` "Budget ~5 kB gz": runtime chunk'ı bugün ≈ 8,7 KB gz.

### D-2 · Hidrasyon koruması React iç anahtarına bağlı
- **Yer:** `runtime.ts:376`, `fx.ts:56` (`Object.keys(el).some(k => k.startsWith("__reactFiber$"))`)
- **Durum:** React 19.3 ile çalışıyor ama özel bir API değil, React güncellemesinde sessizce bozulabilir (10 sn güvenlik zaman aşımı ile "hep sonra" gibi davranır). Ayrıca her çağrıda öğenin tüm anahtarları diziye çevriliyor.
- **Öneri:** `package.json` React sürümü yükseltilirken bu iki satır test edilsin. İsteğe bağlı: tek yardımcı fonksiyona (`isReactOwned(el)`) taşınsın.

### D-3 · Kart tilt (`card-tilt.ts`) doğru, küçük notlar
- Örnek ömrü doğru (hover niyetinde init, ayrılıştan 1.100 ms sonra destroy). Chunk gecikirse `live.has` kontrolü var. `reset()` → `onMouseEnter()` → `updateElementPosition()` sırası yapıcıda ölçüm yapıyor (vanilla-tilt kaynağında doğrulandı). Sızıntı yok.
- `onOver` (`:399`) her `pointerover`'da `live` haritasını tarıyor. Harita en fazla birkaç öğe olduğu için önemsiz.
- `fx.ts:402` mıknatıs ve SVG eğilme dinleyicileri yalnız GSAP yüklendiği andaki `fine()` sonucuna göre bağlanıyor. Sonradan fare takılan 2'si 1 arada cihazlarda çalışmaz (tilt ise canlı kontrol ediyor). Önemi düşük.

### D-4 · HeroSwiper / MountWhen
- `HeroSwiper.tsx:84-85` idle callback iptal edilmiyor ama `live` ile korunuyor, sorun yok. `autoplayTimeLeft` (`:119`) her karede çağrılıyor ama yalnız sapma > 120 ms olunca yazıyor ve ekran dışında autoplay duruyor (P-07). Uygun.
- `MountWhen.tsx:288` `queueMicrotask` + `flushSync` (K-326) doğru. Etkin bileşen kaldırılırsa `live` koruması var.

---

## 3. İlk yük JS bütçesi (K-263)

`npm run build` + `npm run perf:js` (gzip seviye 9, ön render HTML'in referans verdiği chunk'lar). `en`/`ru` aynı sayfalarda birebir aynı sonucu verdi (`/en` 212,6, `/en/urunler` 207,6): dil sözlükleri JS'e değil RSC verisine giriyor, K-263'teki "ui.tr.json istemciye gitmesin" maddesi yapılmış.

| Sayfa | İlk yük (≤ 220) | Uygulama payı K-263 tabanı 167,6 ile (≤ 52) | Chunk bazlı uygulama payı* |
|---|---|---|---|
| `/` | **212,6** ✓ | **45,0** ✓ | 42,1 |
| `/urunler` | 207,6 ✓ | 40,0 ✓ | 37,1 |
| `/urun/…` (PDP) | 207,9 ✓ | 40,3 ✓ | 37,4 |
| `/sss` | 209,0 ✓ | 41,4 ✓ | 38,5 |
| `/hakkimizda/greenleaf` | 204,8 ✓ | 37,2 ✓ | 34,3 |

\* Bugünkü çerçeve chunk'ları toplamı 170,5 KB gz (`3iz8…` react-dom 69,9 · `1wg4…` 44,2 · `0cz1…` 38,6 · `3z8yk…` 8,5 · turbopack çalışma zamanı 3,8 · `0wj0…` 3,5 · `1pcw…` 2,0). Next 16.4.6 tabanı K-263 ölçümünden yaklaşık 3 KB büyümüş. `3zlrynff…` (10,2) karışık: next/image + not-found + web-vitals adları + ≈ 36 Lucide ikonu. Bu yüzden uygulama payına sayıldı.

**Uygulama chunk'ları (`/`):**

| Chunk | KB gz | İçerik (parmak izi) | Nerede |
|---|---|---|---|
| `1jxqdxzm92252` | 11,7 | Header arama kutusu, kapsam seçici, anlık arama paneli, dil seçici, tint katmanı | tüm sayfalar |
| `3zlrynff_o8g1` | 10,2 | next/image + not-found + Lucide ikon seti | tüm sayfalar |
| `3e2ygln0og6wd` | 7,5 | Kart istemci parçaları (sepete ekle, favori), HeroSwiper, PinStage, SwiperStrip, BrandSlider | yalnız `/` |
| `2ym1lbx0x9k6k` | 7,1 | zustand + persist sepet deposu, `Price`, `PvChip` | tüm sayfalar |
| `3740ittwlwp2k` | 3,1 | HeaderActions, menü tetikleri, tembel panel yükleyicileri | tüm sayfalar |
| `0fyvl554qbs2p` | 1,9 | Yazı tipi değişkenleri / düzen | tüm sayfalar |
| sayfaya özgü | 2,8–4,2 | `/urunler` 2,8 · PDP 3,0 · `/sss` 4,2 | tek sayfa |

**Tembel chunk'lar (ilk yüke girmiyor, K-262 ile uyumlu):** GSAP çekirdeği 26,7 · ScrollTrigger 17,1 · Swiper 25,6 · motion runtime 8,7 · fx (SplitText sahneleri) 3,0 · vanilla-tilt 2,6 KB gz. Lenis chunk'ı K-335 ile hiç indirilmiyor.

### Somut azaltma adımları (öncelik sırasıyla)

| # | Adım | Dosya | Tahmini kazanç |
|---|---|---|---|
| B-1 | Anlık arama paneli ve kapsam seçici listbox'ı ilk odak/girişte tembel yüklensin. SSR'da `<form action="/arama">` + giriş + Ara kalır, JS'siz de çalışır. K-290'daki "odakta mega menü" zaten odak niyetine bağlı | `src/components/shell/SearchBox.tsx`, `ScopeSelect.tsx`, `HeaderSearch.tsx` | tüm sayfalarda −5…7 KB gz |
| B-2 | `lucide.tsx` içinde her `icon(...)` çağrısı `/*#__PURE__*/` ile işaretlensin. Modül düzeyindeki JSX + çağrı yan etkili sayıldığı için kullanılmayan ikonlar (Instagram, Mail, Phone, Award, Gem, Sprout…) istemci chunk'ına giriyor | `src/components/ui/lucide.tsx` | −1…2 KB gz |
| B-3 | `Price` izomorfik, `PvChip` statik + istemci baloncuğu olarak ayrılsın (O-4) | `src/components/product/Price.tsx`, `PvChip.tsx` | −1…2 KB gz + listelemede hidrasyon |
| B-4 | Sepet kataloğu tembel (O-3). JS değil HTML/hidrasyon kazancı | `StoreChrome.tsx`, `CartProvider.tsx`, yeni `app/api/cart-catalog` | sayfa başı −3…4 KB gz HTML |
| B-5 | K-335 kalıcı olursa Lenis kodu silinsin (O-1). Tembel runtime chunk'ını küçültür | `lenis.ts`, `helpers.ts`, `PinStage.tsx`, `package.json` | runtime −1 KB gz |
| B-6 | `/` RSC verisi: etkileşimsiz dekor SVG'leri dosyaya taşınsın (Y-3). Önce bileşen bazlı ölçüm | `src/components/illustrations/*`, ana sayfa bölümleri | flight 65,8 KB gz'nin önemli bir kısmı (ölçülmeli) |

B-1 + B-2 + B-3 birlikte `/`'yi yaklaşık 203–205 KB'a, uygulama payını yaklaşık 36–38 KB'a indirir. Bütçe şu an aşılmıyor. Bu adımlar mobil TBT/INP payı içindir.

---

## 4. Ölçülemeyenler (gerçek tarayıcı gerekir)
- Y-1 titremesinin görünürlüğü ve sticky çözümünün CLS/kare süresi: Pixel 7 / 4× CPU, masaüstü tekerlek + dokunmatik yüzey.
- Y-3 flight payının TBT'ye etkisi (Performance panelinde "Parse HTML" + hidrasyon).
- D-1 düzeltmesinin doğrulanması: `/` alt kısmından bir ürüne istemci gezinmesi, yeni sayfa kaymadan üstte açılmalı.
