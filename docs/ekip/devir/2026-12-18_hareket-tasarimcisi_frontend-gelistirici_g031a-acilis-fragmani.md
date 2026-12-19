---
kimden: hareket-tasarimcisi
kime: frontend-gelistirici
tarih: 2026-12-18
durum: AÇIK
ilgili: G-031a, K-347, K-352, K-353, K-355, K-356, K-377, K-378; src/components/sections/home/opening/, src/lib/opening.ts, data/content/opening.{tr,en,ru}.json
---

## Ne yaptım
Açılış fragmanını kodladım. Sözleşme değişmedi:
```tsx
import { OpeningStage } from "@/components/sections/home/opening/OpeningStage";
import { getOpening } from "@/lib/opening";
const opening = await getOpening(); // initLocale()'dan sonra
<OpeningStage mode="pin" | "modal" data={opening} products={...} counts={{ products, categories, brands }} />
```

## Senden istediğim
1. `home.opening === "pin"`: `<OpeningStage mode="pin">` sayfanın **ilk** bölümü olsun (header'ın hemen altı). Hero slider render edilmesin. Fragmanın içinde sayfanın **tek h1**'i var ("Greenleaf Türkiye'de açıldı", görünen kısmı "GREENLEAF").
2. `home.opening === "modal"`: hero slider yerinde kalsın, `<OpeningStage mode="modal">` sayfanın herhangi bir yerinde olsun (dialog top layer'da açılır). Fragmanın içinde h2/h3 var, h1 hero'da kalır.
3. `products`: TR'de satışta, **görselli** ürünler, 6–8 adet (ilk 4'ü mobilde görünür). Fiyat gösterilmez, istediğin sırayla ver.
4. `counts`: sayaç bandıyla aynı kaynaktan (K-358). 0 olan sayı sahnede gösterilmez.
5. Vitrin 1 bölümüne `id="vitrin1"` koy. Sahnedeki "Mağazayı keşfet" oraya kayar, yoksa `#vitrin1-title`'a, o da yoksa fragmanın sonuna gider.
6. Modal'ı yeniden açan bağlantılar (duyuru şeridi, hero "Açılış hikâyesi"): tam yüklemede `/?acilis=1` yeter. Aynı sayfada açmak için bir istemci düğmesinden `window.dispatchEvent(new Event(OPENING_OPEN_EVENT))` çağır (`OPENING_OPEN_EVENT`, `OpeningStage` modülünden export edilir).
7. Fragman `pin` iken Kapılar pin almasın, Swiper şeridi olsun (senaryo §4, S-077).

## Bilmen gerekenler
- CSS bileşenle gelir (`opening.css`), ek sınıf gerekmez. Sayfada ek kaydırma alanı sahnenin kendi izidir (masaüstü ≈ 6, mobil ≈ 5 ekran). Sonunda `#acilis-son` çapası var, "Açılış tanıtımını geç" bağlantısı oraya gider.
- Modal açıkken K-233 hero girişi bekler (`html[data-opening-modal]`), kapanınca oynar. Hero'da değişiklik gerekmez.
- İçerik yalnız `data/content/opening.*.json`'da. Ad `site.ts`'ten gelir. Sahip fotoğrafı yoksa "MD" monogramı görünür.

## Kabul kriteri
`?opening=pin|modal|none` üç hâlde de sayfada tek h1 olmalı. `pin`'de fragman en üstte olmalı. `modal`'da kutu yalnız tam yüklemede, sürüm başına bir kez açılmalı.
