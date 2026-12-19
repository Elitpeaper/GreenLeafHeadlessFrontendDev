# Brief: Ana sayfa v3 "Türkiye'de açıldı" (G-028)

> Kararlar: K-347, K-348, K-349, K-350, K-351, K-352 (ONAYLI). Korunanlar: K-233/K-243/K-244 (logo girişi), K-265/K-282 (pin dili), K-307 (markalar), K-036 (fiyat), K-102 (görsel kaynağı), K-181/K-182 (iç not ve boş bağlantı yok), K-300 (silme değil sadeleştirme), K-335 (Lenis kapalı, native kaydırma). Reddedilen K-342…K-345 yeniden önerilmez.
> Bu brief'teki yeni öneriler: K-353…K-359. ⟡ = hareket-tasarimcisi'ne giden yer (bu belge hareketi tarif etmez).

## 0. Amaç
1. **İlk iş:** açılışı duyurmak. "Greenleaf Türkiye'de açıldı" haberi büyük ve önemli görünmeli. Franchise sahibi (satıcı) ön planda olmalı.
2. **İkinci iş:** alışverişe geçmek. Sayaç, vitrin ve kampanya sırayla ürüne bağlar.
3. **Çeşitlilik:** sayfa art arda aynı karo ızgarası olmaz. Sırayla pin sahnesi, büyük sayılar, ürün ızgarası, video, kampanya, sekmeli vitrin ve kayan logolar gelir. Her bölüm ayrı bir etkileşim türüdür.

## 1. Bölüm sırası (`home.opening`, K-352)

| # | `pin` (varsayılan) | `modal` | `none` | Zemin |
|---|---|---|---|---|
| 1 | **Açılış sahnesi** (pin, §2) — tek `h1` | Hero slider (K-243, `h1`) + **açılış kutusu** (§3) | Hero slider (`h1`) | orman |
| 2 | Sayaç bandı (§5) | Sayaç bandı | Sayaç bandı | cream-50 |
| 3 | Vitrin 1 "Türkiye'de satışta" | aynı | aynı | beyaz |
| 4 | Video bandı (§4) | aynı | aynı | video + forest-950 scrim |
| 5 | Kampanya alanı (§6) | aynı | aynı | kampanya teması / beyaz |
| 6 | Vitrin 2 (sekmeli) | aynı | aynı | cream-50 |
| 7 | Kapılar: **şerit** (pin yok, S-077) | Kapılar: pin sahnesi (K-282) | Kapılar: pin sahnesi | orman |
| 8 | Markalar slider'ı (K-307, durdur düğmesi yok K-350) | aynı | aynı | krem |
| 9 | footer | footer | footer | forest-deep |

- Raflar (`Shelves.tsx`) kullanılmaz (K-351). `HomeHero` `pin` modunda render edilmez ama kodda durur (K-352).
- Önizleme anahtarı: `?opening=pin|modal|none` yalnız oturum boyunca geçerlidir (K-150 deseni). Kullanıcı müşteriye üç hâli de gösterebilir.
- Zemin ritmi açık ve koyu bölümleri dönüşümlü dizer. İki koyu bölüm yan yana gelmez. Kampanya yokken video bandının ardından cream-50 gelir, bu da uygundur.
- Bir ekranda en fazla bir imza bandı bulunur. Yalnız açılış sahnesinin alt kenarında bir bant olur (§9.1 `signature`).
- Gerekçe: Açılış haberinin hemen ardından "büyüklük" sayılarla kanıtlanır. Ardından ürün gelir. Video, iki ürün bloğu arasında nefes alanı olur. Kampanya, ikinci vitrinden önce bir alışveriş nedeni sunar.

## 2. Açılış sahnesi: pin varyantı (A)

### 2.1 Adımlar (sol ilerleme rayı · orta metin · sağ fotoğraf perdesi)
| Adım | Ray etiketi | Metin (orta) | Görsel (sağ çerçeve) | Yuva (§7) |
|---|---|---|---|---|
| 0 Açılış | Açılış | logo işareti (K-233 girişi) → eyebrow "16 Kasım 2026" → **H1** "Greenleaf artık Türkiye'de." → 1 satır gövde → "Kaydır" ipucu | açılış fotoğrafı ya da videosu | `launch.*` |
| 1 Franchise | Biz | satıcı adı (`site.sellerName`) `4xl` + unvan (`site.sellerTitle`) + 2–3 cümlelik alıntı + isteğe bağlı imza görseli + bağlantı "Biz kimiz →" | sahibin dikey portresi 4:5 | `owner.*` |
| 2 Açılışın büyüklüğü | Açılış günü | açılıştan 1 cümle + en çok 3 fotoğraf altı yazısı | açılış galerisi (2–4 kare, perde ile birbirini izler) | `launch.gallery[]` |
| 3 Marka | Greenleaf | Greenleaf'in kim olduğu (Suzhou merkezli üretici, 2–3 cümle) + en çok 3 doğrulanmış olgu | resmî marka/fabrika fotoğrafı | `brand.*` |
| 4 Ürünler | Ürünler | başlık + CTA "Ürünleri keşfet" → `/urunler` + ikincil "Türkiye'de satışta" → koleksiyon | 3 resmî packshot krem podyumda, **fiyat yok, yalnız PV** (hero istisnası K-062; orman zeminde fiyat yasağı) | `products.codes[]` |

- Adım 2 için `launch.gallery` boşsa adım **hiç oluşmaz**, 4 adım kalır. Pin uzunluğu adım sayısından hesaplanır.
- Adım 4'ün altında sahne pinden çıkar, alt kenarındaki imza bandı görünür olur ve Sayaç bandı başlar.
- **Atlama bağlantısı:** sahnenin başında, odaklanınca görünen "Açılış tanıtımını geç" bağlantısı bulunur ve `#sayac`'a gider. Bu bir durdurma düğmesi değil, bağlantıdır (K-350 ile çelişmez).
- Tüm adım metinleri DOM'da sırayla durur. Her adım bir `h2`'dir, adım 0 ise `h1`'dir. Klavye odağı bir adıma gelince o adıma kaydırılır (mevcut `PinStage` davranışı). Kaydırma scrub'ı içeriğe erişimin ön koşulu değildir.

### 2.2 Düzen
- **Sahne yüksekliği:** `100svh − header`. Header yapışkan kalır (K-292). Pin uzunluğu adım başına 0,75 ekrandır, 5 adımda ≈ 3 ekran olur. Her adım snap ile oturur.
- **1440 / ≥ 1024:** 12 sütun. Sütun 1'de ilerleme rayı bulunur (64 px, adım çentikleri + etiket, işaretçi). Sütun 2–6 metin bloğudur (H1 `ultra`, `h2` `display`; cream-200/100). Sütun 7–12 fotoğraf çerçevesidir (`radius.panel`, −2°, `shadow.long`). Arkada dev kontur kelime "TÜRKİYE" (`colossal`, `aria-hidden`) durur. Zemin `gradient.forest-hero` + grain'dir.
- **901–1023:** iki sütun (6/6) kullanılır. Ray, metnin üstünde yatay çentik şeridine döner.
- **360–900 ve dokunmatik (pin yok):** dikey **yığılan kartlar** kullanılır. Her adım `position: sticky; top: header` olan bir karttır (min 88svh). Bir sonraki kart öncekinin üstüne kayar. Bu yöntem JS'siz ve native kaydırmayla çalışır. Kartın içinde fotoğraf üstte 4:5 durur (390'da ≈ 46svh, kırpım `focal` ile), metin altta düz orman zemindedir. Adım 0'da logo + H1 ilk ekrana sığar, açılış fotoğrafı altta 40svh şerit olarak durur.
- **360 sınırı:** H1 `ultra` 56 px ve en çok 4 satırdır. Satıcı adı `3xl` olur, uzun adlarda iki satıra kırılır (kesilmez).
- Metin fotoğrafın **yanında** durur, üstünde durmaz. Mobilde fotoğraf üstte, metin altta olur. Fotoğraf üstü metin hiç yoktur, scrim de gerekmez.

### 2.3 İçerik gelmeden önce (boş yuva davranışı, K-181)
Arayüzde hiçbir zaman "fotoğraf gelecek", lorem ipsum veya yer tutucu metni görünmez. Her adımın gerçek içerikle oluşan bir asgari hâli vardır:
| Yuva boş | Davranış |
|---|---|
| `launch.photo` / `launch.video` | `launch.fallbackSlot` lisanslı doğa fotoğrafı gösterilir (K-102). Alt yazı konmaz, böylece etkinlik fotoğrafıymış gibi sunulmaz |
| `owner.photo` | **Tipografik portre** gösterilir: forest-800 karo üstünde ad baş harfleri (Jost 700, `colossal` ölçeğinden 220 px, kontur) + `LeafCluster`. Sahte fotoğraf kullanılmaz |
| `owner.quote` | Alıntı bloğu gizlenir. Ad, unvan ve "Biz kimiz →" kalır |
| `owner.signature` | Gizlenir |
| `launch.gallery` | Adım 2 oluşmaz (§2.1) |
| `brand.photo` | `brand.story.1` stok yuvası kullanılır (S-051 ile aynı yedek) |
| `brand.facts` | Olgu satırı gizlenir. Gövde metni kalır |
| `products.codes` | `home.heroCodes` kullanılır, o da yoksa `turkiyede-satista` koleksiyonunun görselli ilk 3 ürünü |
- **Biz Kimiz ile ilişki (K-315, K-320):** Ad ve unvan her zaman `src/config/site.ts`'ten gelir, tek kaynaktır. `owner.photo` ve alıntı önce `opening` dosyasından, yoksa `data/content/biz-kimiz.tr.json › owner.photo / owner.message[0]`'dan alınır. **Ancak `biz-kimiz.placeholder === true` iken Biz Kimiz'den hiçbir metin alınmaz**, çünkü lorem ipsum ana sayfaya taşınmamalıdır. Fotoğraf ise ikisinde de aynı dosyadır, bir kez yüklenir.

## 3. Açılış kutusu: modal varyantı (B)
- **İçerik:** §2.1'deki adımlarla birebir aynıdır, aynı veri ve aynı bileşen parçaları kullanılır. Kaydırma yerine **adım adım** ilerlenir. Swiper (fade) kullanılır ve **otomatik geçiş yoktur**. Ziyaretçi ilerletir, bu yüzden durdurma ihtiyacı da doğmaz (K-350). Gezinme: numaralı sekmeler 01–05 (K-309 dili), önceki/sonraki okları, kaydırma ve klavye ←/→. Son adımda iki CTA bulunur: "Alışverişe başla" (kutuyu kapatır, `#vitrin1`'e gider) ve "Biz kimiz".
- **Düzen:** tam ekran, orman zemin. ≥ 1024'te metin solda, fotoğraf sağda olur (pin ile aynı ızgara, ray yerine üstte sekmeler). < 1024'te fotoğraf üstte 45svh, metin altta olur, sekmeler altta yapışkan durur.
- **Kapatma:** sağ üstte 48 px krem daire "Kapat" düğmesi (her adımda görünür), Esc, son adımdaki CTA. Kapanınca odak sayfanın başına (hero `h1`'e) döner. Dialog `aria-modal`, odak tuzağı ve kaydırma kilidi ortak modal katmanıyla sağlanır (K-293).
- **Ne zaman açılır:** yalnız `/` (her dil) tam yüklemesinde ve bu cihazda bu içerik sürümü daha önce kapatılmamışsa. Önyükleme betiği bu kararı ilk boyamadan önce verir (`html[data-opening-modal]`). Böylece kutu varken hero logo girişi bekletilir ve kutu kapanınca oynar (⟡ M-3). Kutu ziyaretçinin "kapıdan girişi" olur.
- **Tekrar kuralı:** `localStorage gl-opening = { v: <contentVersion>, closedAt }`. Kutu aynı sürümde bir daha açılmaz. Franchise içeriği güncellenip `contentVersion` artınca bir kez daha açılır. `?acilis=1` kutuyu her zaman açar. Duyuru şeridinde ve hero slayt 1'in ikincil bağlantısında "Açılış hikâyesi" yer alır ve kutuyu yeniden açar. localStorage yoksa kutu oturum başına bir kez açılır (`sessionStorage` yedeği).
- **Performans:** kutunun JS'i ve görselleri tembel yüklenir (`load` sonrası). İlk HTML'de yalnız önyükleme bayrağı bulunur. LCP hero'da kalır.

## 4. Video bandı (K-348)
- **Yer:** Vitrin 1'in hemen altı. Tam genişlik, 72svh (masaüstü) / 64svh (mobil), en az 440 px.
- **Katmanlar:** döngülü video (`object-cover`) → soldan forest-950 %70 scrim gradyanı (metin bölgesi; en kötü durumda kontrast 5.85, tasarım kuralları §8.2) → metin bloğu: eyebrow + `display` başlık (en çok 2 satır) + 1 CTA (krem hap) → `/urunler` veya bir koleksiyon. Fiyat ve ürün kartı yoktur.
- **Konu (K-102):** güneşli ve canlı yeşil doğa. Rüzgârda yapraklar, ters ışıkta bitki, su ya da gökyüzü. Tanınabilir yüz, yazı, logo, başka marka ürünü yoktur. Moody, bej veya muted ton kullanılmaz. Kesintisiz döngü olmalıdır (ilk ve son kare uyumlu ya da çapraz kesme).
- **Kaynak:** yalnız açık ticari lisanslı stok (Pexels License tercih edilir). Her dosya `docs/tasarim/gorsel-kaynaklari.md`'ye kaynak, lisans ve indirme tarihiyle yazılır. Seçimi ui-tasarimci yapar (bu brief'ten sonraki adım).
- **Dosya bütçesi:**
  | Sürüm | Çözünürlük | Kodlama | Süre | Boyut |
  |---|---|---|---|---|
  | masaüstü | 1920 × 1080 | WebM (AV1 veya VP9) + MP4 (H.264) yedeği, 24–30 fps, **ses izi silinmiş** | 10–20 sn | ≤ 4 MB |
  | mobil | 720 × 1280 dikey kırpım (yoksa 960 × 540) | aynı | aynı | ≤ 1,5 MB |
  | poster | video ilk karesi, webp | — | — | ≤ 120 KB + blurDataURL |
  Dosyalar `public/videos/home/` altına konur ve `data/content/stock-images.json` tarzı bir manifestte (`stock-videos.json`: src, type, width, height, poster, alt-yerine `label`) kaydedilir.
- **Oynatma kuralları:** `muted playsinline loop`, `preload="none"`. Video bölüm ekrana bir ekran yaklaşınca yüklenir. Görünürken oynar, ekran dışında, gizli sekmede ve açık modal/drawer varken duraklar (bunlar performans içindir, düğme yoktur). İlk kare hazır olana kadar poster durur. `Save-Data`, yavaş bağlantı (`effectiveType` 2g/3g) veya `?motion=off` durumunda yalnız poster gösterilir. Mobilde de oynar, mobil dosya kullanılır.
- **Erişilebilirlik:** video dekoratiftir (`aria-hidden`, kontrol yok). Anlamı başlık taşır.

## 5. Sayaç bandı (K-348)
- **Yer:** açılış sahnesinin ya da hero'nun hemen altı (`id="sayac"`). Gerekçe: açılışın "büyüklüğü" sayılarla kanıtlanır.
- **Sayılar (yalnız veriden, derleme/istek anında sunucuda hesaplanır):**
  | Anahtar | Kaynak (`src/lib/products.ts`) | Etiket önerisi | Bağlantı |
  |---|---|---|---|
  | `trProducts` | satışta + yayına hazır TR ürün sayısı | Türkiye'de satışta ürün | koleksiyon `turkiyede-satista` |
  | `products` | listelenen tüm ürünler | ürünlük katalog | `/urunler` |
  | `categories` | ürünü olan alt kategori sayısı (boş düğüm hariç) | kategori | `/urunler` |
  | `brands` | ürünü olan marka sayısı | marka | `#markalar` |
  | `daysOpen` (isteğe bağlı) | bugün − `openingDate` (Europe/Istanbul) | gündür Türkiye'deyiz | — |
- **Kurallar:** Uydurma, yuvarlanmış veya "+"lı sayı kullanılmaz. Gösterilen sayı tam değerdir, `tr-TR` biçimindedir (1.676). Sayı 0 ise ya da yapılandırmadaki `min` eşiğinin altındaysa o öğe gizlenir. Gizlenince kalan 3 öğe ortalanır. Sayılar ISR/derlemeyle yenilenir. `daysOpen` günlük yeniden doğrulama ister, yoksa kapalı kalır.
- **Düzen:** cream-50 zemin. ≥ 1024'te 4 sütun, 768–1023'te 2×2, < 768'de 2×2 (360'ta da 2 sütun, sayı `3xl`). Sayı `display`/`4xl` forest-900 renkte ve `tabular-nums`'tır (sayma sırasında genişlik oynamaz, CLS 0). Etiket `sm` ink. Her öğenin üstünde 6 px kısa bir renk çubuğu bulunur, sırayla brand-green / lime / blue / green (motif; metin değildir). Bölüm başlığı (`h2`) kısa olur, metni icerik-editoru yazar.
- **SSR:** HTML'de **son değer** yazılıdır. Sayma yalnız görseldir (⟡ C-1). Ekran okuyucu ve JS'siz ziyaretçi doğrudan son değeri görür.

## 6. Kampanya alanı (K-348, K-349)
- **Yer:** video bandı ile Vitrin 2 arası (`id="kampanya"`).
- **Veri:** `data/content/campaigns.{tr,en,ru}.json` dosyası, veri katmanı `getActiveCampaigns({ now, viewer })` üzerinden okunur (frontend-mimar). Backend gelince yalnız adaptör değişir.
  ```ts
  type Campaign = {
    id: string;                       // stabil, analitik ve sürüm için
    status: "active" | "draft";       // draft hiçbir yerde render edilmez
    audience: "all" | "members";      // K-349: üyelere özel
    startsAt: string;                 // ISO, Europe/Istanbul
    endsAt: string | null;            // null = süresiz; geri sayım yalnız gerçek bitişle
    priority: number;                 // büyük olan önce
    eyebrow?: string; title: string; body?: string;
    media: { src: string; alt: string; focal?: [number, number] } | null; // resmî veya lisanslı (K-102)
    theme?: "brand" | "lime" | "blue" | "gold";  // gold = K-082 premium tema
    cta: { label: string; href: string };        // boş/# href yasak (K-182)
    target?: { kind: "collection" | "category" | "products"; key?: string; codes?: string[] }; // en çok 4 ürün kartı
    showCountdown?: boolean;          // yalnız endsAt varsa ve ≤ 14 gün kaldıysa
  };
  ```
- **Gösterim:** Aktif kampanyalar `now ∈ [startsAt, endsAt)` aralığında, `status: active` ve `priority`'ye göre sıralıdır.
  - 1 kampanya: tam genişlik **bölünmüş afiş** olur (görsel 7/12 + metin plakası 5/12, `radius.tile`). `target` varsa altında 4 beyaz ürün kartı (tam fiyat + üye fiyatı + PV, K-036) bulunur.
  - 2–3 kampanya: 1 büyük afiş + yanında en çok 2 dikey karo kullanılır. Mobilde hepsi alt alta durur, ürün kartları yatay ray olur.
  - Renk bloğu temaları (lime/blue) üstünde metin yalnız forest-950'dir (K-236). Afişte fiyat, yüzde veya üstü çizili fiyat yoktur. Fiyat yalnız beyaz ürün kartlarında yer alır.
- **Üyelere özel (`audience: members`):** Backend yokken ziyaretçi her zaman "üye değil" sayılır. Afiş görünür ve üzerinde "Üyelere özel" rozeti (green-700 + beyaz, 5.35) bulunur. CTA "Üye ol ve yararlan" → kayıt sayfasıdır. Kayıt akışı pasifse (K-314/K-349 durumu) bu CTA "Çok yakında" rozetli pasif düğme olur (K-208 deseni). Kampanya ayrıntısı (kod, ürün listesi) yalnız `viewer.isMember` iken açılır. Arayüz iki durumu da şimdiden çizer.
- **Kampanya yokken:** Bölüm **boş kalmaz, iç not da göstermez**. `home.campaignFallback` devreye girer:
  - `"premium-collection"` (öneri, S-078): aynı afiş düzeninde Altın seri koleksiyonu (`premium-gold`, gold tema, K-082) gösterilir. Rozet kullanılmaz, "kampanya" denmez. Bu gerçek bir koleksiyon tanıtımıdır.
  - `"none"`: bölüm hiç render edilmez.
- **Geri sayım:** yalnız `showCountdown` açıksa, `endsAt` gerçekse ve ≤ 14 gün kaldıysa gösterilir. Gün/saat/dakika çözünürlüktedir (saniye yoktur). Sahte aciliyet yasağı (kurallar §14) bu sayede korunur. Süre dolunca kampanya bir sonraki render'da düşer. İstemcide sıfıra inerse afiş "Sona erdi" demez, sessizce yedek içeriğe geçer.

## 7. İçerik yuvaları: `data/content/opening.{tr,en,ru}.json`
Site metinleri (başlıklar, CTA'lar) icerik-editoru tarafından gerçek metin olarak yazılır. **FRANCHISE** etiketli alanlar franchise'tan gelir ve gelene kadar `null` kalır (§2.3 davranışı).
```jsonc
{
  "contentVersion": 1,                    // modal tekrar kuralı (§3); içerik değişince +1
  "openingDate": "2026-11-16",            // MEMORY §1; FRANCHISE teyidi
  "launch": {
    "eyebrow": "…", "title": "…", "lead": "…",          // site metni
    "photo": null,                        // FRANCHISE: yatay ≥ 2400 px, açılış/mağaza
    "video": null,                        // FRANCHISE (isteğe bağlı): açılış videosu, §4 bütçesiyle
    "fallbackSlot": "nature.bright-sky",  // stok yedek (stock-images.json)
    "gallery": []                         // FRANCHISE: [{ src, alt, caption? }] 2–4 kare, kişilerin izniyle
  },
  "owner": {
    "photo": null,                        // FRANCHISE: dikey 4:5 ≥ 1600 px (Biz Kimiz ile ortak dosya)
    "quote": [],                          // FRANCHISE: 2–3 cümle
    "signature": null                     // FRANCHISE (isteğe bağlı): şeffaf SVG/PNG
    // ad ve unvan: src/config/site.ts (sellerName, ui › site.sellerTitle)
  },
  "brand": {
    "title": "…", "body": ["…"],          // site metni (Çin merkezli; "Rus markası" yok)
    "photo": null,                        // resmî görsel varsa (S-051), yoksa brand.story.1
    "facts": []                           // [{ value, label, source }] yalnız kaynağı olan olgular
  },
  "products": { "title": "…", "codes": [] },
  "cta": { "primary": { "label": "…", "href": "/urunler" }, "secondary": { "label": "…", "href": "/hakkimizda/biz-kimiz" } }
}
```
Görseller `public/images/acilis/` altına konur. Kişi fotoğraflarında yazılı izin franchise sorumluluğundadır (S-080).

## 8. Yapılandırma (frontend-mimar, `src/config/storefront.ts › home`)
```ts
opening: "pin" as "pin" | "modal" | "none",   // K-352
openingModal: { storageKey: "gl-opening" },
counters: { items: ["trProducts", "products", "categories", "brands"], min: { brands: 3, categories: 5 }, daysOpen: false },
video: { manifestKey: "home.loop" },
campaignFallback: "premium-collection" as "premium-collection" | "none",
```

## 9. Hareket yerleri (⟡, sahibi hareket-tasarimcisi)
| Kod | Yer | Not |
|---|---|---|
| P-1 | Açılış sahnesi adım 0 | K-233 logo yuvarlanması + H1 opaklık girişi aynen, yalnız tam yüklemede (K-244) |
| P-2 | Adımlar arası | Sağda fotoğraf perdesi, ortada metin geçişi, rayda işaretçi, kontur kelime çizimi, snap. Yöntem: K-346 önerisi gibi `position: sticky` + ScrollTrigger yalnız scrub/snap (Lenis kapalı, K-335) |
| P-3 | Mobil yığılan kartlar | CSS sticky. İsteğe bağlı olarak alttaki kartın hafif küçülmesi/kararması (transform/opacity) |
| M-1 | Modal açılış/kapanış | tam ekran perde (K-308 perde diliyle uyumlu) |
| M-2 | Modal adım geçişi | Swiper fade, otomatik geçiş yok |
| M-3 | Modal varken hero girişi | `html[data-opening-modal]` iken K-233 girişi bekler, kutu kapanınca oynar. JS çalışmazsa CSS zaman aşımıyla oynar (içerik asla gizli kalmaz) |
| C-1 | Sayaç | görünür alana girince bir kez 0 → değer sayılır (≈ 1,2–1,6 sn, ease-out), kademe 80 ms. Azaltılmış katmanda yalnız son değer |
| V-1 | Video | poster → video çapraz geçişi. IO ile oynat/duraklat |
| K-1 | Kampanya | afiş girişi (`collage` ilkelinden), geri sayım dakikada bir güncellenir (yalnız görünürken) |
| D-1 | Kapılar `pin` modunda | pin yok, mevcut Swiper şerit hâli kullanılır (S-077) |

## 10. Kabul (görsel)
- `?opening=pin|modal|none` üç hâlde de sayfada tek `h1` vardır ve bölüm sırası §1 ile birebir aynıdır.
- 360, 390, 768, 1024, 1280, 1440 genişliklerinde açılış sahnesinde yatay taşma yoktur ve fotoğraf üstünde metin yoktur.
- Franchise yuvaları boşken ekranda lorem ipsum, "yakında gelecek fotoğraf" türü metin veya kırık görsel yoktur (§2.3).
- Sayaç HTML'inde son değerler yazılıdır. Veri değişince sayı kendiliğinden değişir. Sabit (elle yazılmış) sayı yoktur.
- Video `Save-Data` açıkken indirilmez. İlk yükte video ağ isteği yoktur.
- Kampanya JSON'u boşken yedek gösterilir ya da bölüm yoktur. `status: draft` kampanya görünmez. Bitmiş kampanya görünmez.
- Hiçbir slider'da ve videoda durdurma düğmesi yoktur (K-350).
