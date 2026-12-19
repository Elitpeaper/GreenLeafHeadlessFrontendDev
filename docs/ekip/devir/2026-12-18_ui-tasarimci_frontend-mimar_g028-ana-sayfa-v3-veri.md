---
kimden: ui-tasarimci
kime: frontend-mimar
tarih: 2026-12-18
durum: KAPANDI
ilgili: G-028, K-352, K-355, K-358, K-359 (ÖNERİ), K-349; docs/tasarim/briefler/ana-sayfa-v3.md §5–§8
---

## Ne yaptım
Ana sayfa v3 brief'inde açılış içeriği, sayaç ve kampanya için veri şekillerini önerdim.

## Senden istediğim
1. `src/config/storefront.ts › home`: `opening`, `openingModal`, `counters`, `video`, `campaignFallback` alanları (§8).
2. `data/content/opening.{tr,en,ru}.json` okuyucusu (§7 şeması). Biz Kimiz'den yedek alma kuralı da burada olur: `placeholder: true` iken metin alınmaz.
3. Sayaç sayıları: `trProducts`, `products`, `categories` (ürünü olan alt kategori), `brands` (ürünü olan marka), isteğe bağlı `daysOpen` (Europe/Istanbul). Hepsi sunucuda hesaplanır.
4. `campaigns.{lang}.json` + `getActiveCampaigns({ now, viewer })` (§6 tipi). Üyelik sistemi (K-349) `viewer.isMember` sağlayana kadar bu değer false olur.
5. Video manifesti `stock-videos.json` (src, type, width, height, poster, blurDataURL).

## Bilmen gerekenler
Kampanya süre filtresi istek anında çalışmalı (ISR/yeniden doğrulama süresi). Bitmiş kampanya statik sayfada kalmamalı.

## Kabul kriteri
Ana sayfa bileşenleri yalnız bu fonksiyonlardan/ayarlardan beslenir. Sabit sayı ya da sabit kampanya yoktur.
