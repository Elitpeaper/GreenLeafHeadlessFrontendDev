# Açılış fragmanı — senaryo (K-377)

> Yazan: Orkestratör · 2026-12-18 · `ana-sayfa-v3.md` §2'nin (K-354) yerini alır; §1 sıra, §3 modal kuralları, §7 içerik yuvaları geçerli, aşağıdaki farklarla.
> His: Ziyaretçi bir mağazaya değil, **bir film fragmanına** giriyor. Karanlıkta başlar, yapraklar toplanır, logo doğar, dev başlıklar ekranı kesip geçer, sonunda ışık açılır ve mağaza görünür.

## 0. Temel kurallar
- **İlerleme rayı, adım numarası, nokta yok.** Tek ilerleme göstergesi: alt sinema şeridindeki ince timecode (`00:00:04 / GREENLEAF TÜRKİYE`), dekoratif, `aria-hidden`.
- **Sinema şeritleri (letterbox):** sahne boyunca üstte ve altta forest-950 şeritler (masaüstü 6vh, mobil 4vh). Son sahnede şeritler açılır (scaleY → 0) = "ışıklar yandı, mağaza başladı".
- **Film greni:** mevcut grain dokusu, %6; hafif vinyet.
- **Renk:** forest-950/900 zemin; yapraklarda brand green / lime / blue; başlıklar cream-100; vurgu kelimede lime-300 (≥ 7:1 forest-950 üstünde). Fiyat hiçbir sahnede yok; ürün sahnesinde yalnız PV yok bile — saf görsel.
- **Logo çizimi değişmez (K-009):** yapraklar logonun parçası değildir; ayrı kâğıt yapraklardır (`SceneHeroLeaves` ailesi). Logo yalnız kendi beyaz diskiyle, bütün hâlde belirir/ölçeklenir/döner (K-233 istisnası).
- **İki oynatıcı, tek zaman çizelgesi:** bir GSAP timeline kurulur.
  - `pin` modu: timeline ScrollTrigger `scrub` ile kaydırmaya bağlı, sahne CSS `sticky` (K-346), toplam ≈ 6 ekran kaydırma (sahne başına ≈ 1). Snap yok (fragman akıcı aksın).
  - `modal` modu: aynı timeline zamanla oynar (≈ 22 sn), "Fragmanı geç" düğmesi sağ üstte her an; Esc kapatır; bitince otomatik kapanmaz, son sahnedeki CTA bekler.
- **Hareket bütçesi:** yalnız transform/opacity/clip-path; ekranda aynı anda ≤ 14 yaprak; görseller `next/image`, ilk sahne dışındakiler tembel.
- **Ses yok.**

## 1. Sahneler

| # | Ad | Görünen | Hareket | Dev başlık |
|---|---|---|---|---|
| S0 | Karartma | Tam siyah-orman. Ortada tek ince lime çizgi (ufuk). Sağ altta timecode başlar. | Çizgi yatay büyür (scaleX 0→1); ekranın kenarlarından 3–4 yaprak süzülür | — (küçük üst yazı: `16 KASIM 2026`, tracking geniş, cream-200) |
| S1 | Toplanma | Dağınık 12–14 kâğıt yaprak (üç marka rengi) ekranın dışından döne döne merkeze uçar, bir girdap çizer | rotate + translate, kademeli (stagger 40 ms); girdabın merkezinde ışık patlaması (radial lime %30 → 0) | — |
| S2 | Logo doğuşu | Işığın içinden **resmî Greenleaf logosu** (beyaz disk) belirir; yapraklar dışa doğru savrulup çerçeveden çıkar | logo scale 0.6→1 + rotate −90°→0 (yuvarlanarak oturur), opacity; yapraklar radyal dağılır | Logonun altında harf harf (SplitText chars): **GREENLEAF** |
| S3 | Yolculuk | Ekranı kesen dev tipografi: **SUZHOU'DAN** — harflerin içinden (clip/mask) fabrika/doğa fotoğrafı akar. Sonra kelime sola kayar, sağdan **TÜRKİYE'YE** gelir; harflerin içinde Boğaz/İstanbul fotoğrafı | metin maskeli görsel (background-clip: text değil, SVG mask veya clip-path ile; erişilebilir metin ayrıca sr-only) ; yatay geçiş xPercent | SUZHOU'DAN → TÜRKİYE'YE (`colossal` ölçek) |
| S4 | Büyüklük | Siyah zeminde peş peşe flaş gibi üç sayı: **1.686** ürün · **12** kategori · **N** marka (sayılar veriden, K-358 ile aynı kaynak). Her sayının arkasında bir ürün kategorisinin fotoğrafı 300 ms parlayıp söner | sayılar kayarak sayar (counter), her biri ekranı doldurur sonra sola fırlar; flaş = fotoğraf opacity 0→0.5→0 | Sayı + altında tek kelime (`ÜRÜN`, `KATEGORİ`, `MARKA`) |
| S5 | Yüz | Franchise sahibi: sağda portre (dikey, yaprak kesimli çerçeve, alttan perde gibi açılır), solda dev isim **MEHMET DÖNMEZ** (`site.ts`), altında unvan ve tek cümle alıntı (örnek içerik) | perde clip-path inset(100% 0 0 0)→0; isim satır maskesiyle yükselir (y 100%→0); portre hafif Ken Burns (scale 1.08→1) | İsim |
| S6 | Ürünler | Resmî packshot'lar (6–8, TR'de satışta, görselli) yaprak gibi döne döne yukarıdan düşer ve yarım daire raf hâlinde dizilir | y/rotate stagger, sonunda hafif yüzme yok (bir kez) | **TÜRKİYE'DE** (küçük) / **AÇILDI.** (`ultra`, nokta lime) |
| S7 | Işıklar | Sinema şeritleri açılır, zemin forest-950'den sayfa zeminine geçer; CTA'lar belirir; aşağı ok | şeritler scaleY→0, overlay opacity→0 | Alt yazı + CTA: "Mağazayı keşfet" (→ Vitrin 1 çapası) · "Hikâyemiz" (→ /hakkimizda/biz-kimiz) |

## 2. Örnek içerik (K-378)
Hepsi `data/content/opening.tr.json` (en/ru karşılıkları), tek yerde; panel gelince yerini gerçek veri alır. Arayüzde "örnek" yazmaz.
- `date`: `2026-11-16` → üst yazı "16 KASIM 2026"
- `origin`: "Suzhou'dan" · `destination`: "Türkiye'ye"
- `tagline`: "Doğanın gücü, şimdi Türkiye'de."
- `owner.name`: `site.ts › seller.name` · `owner.title`: "Greenleaf Türkiye Franchise Sahibi"
- `owner.quote`: "Greenleaf'i yıllardır kullanan biri olarak bu markayı Türkiye'ye getirmek benim için bir hayaldi. Şimdi kapımız herkese açık."
- `owner.photo`: yoksa K-355 tipografik portre (baş harfler) — fragmanda büyük "MD" monogramı yaprak çerçevede
- `photos.origin` / `photos.destination` / `photos.flash[]`: lisanslı stok (K-102, `stock-images.json`); İstanbul/Boğaz fotoğrafı yoksa ui-tasarimci manifestine Unsplash'tan eklenir
- `cta.primary`, `cta.secondary`

## 3. Mobil ve azaltılmış hareket
- Mobilde de `pin` (sticky) çalışır, sahne başına ≈ 0,8 ekran; S3 tek satıra sığmazsa kelimeler alt alta gelir; S6'da 4 packshot.
- "Açılış tanıtımını geç" bağlantısı S0'da sol altta (klavye ilk odak), sahnenin sonuna atlar.
- Azaltılmış harekette (`data-motion=reduced`): timeline yok; S2 logo + başlık, S5 sahip kartı, S6 "Türkiye'de açıldı" alt alta statik bloklar, yumuşak opaklık (K-231).
- JS'siz/ilk boya: S0 + S2 son hâli görünür (H1 = "Greenleaf Türkiye'de açıldı", sr-only tam cümle), LCP metin.

## 4. Kapılar (S-077)
Fragman pin olduğu sürece Kapılar bölümü pin almaz, Swiper şerit hâli kullanılır (sayfada tek uzun sahne). Kullanıcı yanıtı netleşmedi; önizlemede gösterilip sorulur.
