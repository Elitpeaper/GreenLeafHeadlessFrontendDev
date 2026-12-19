---
kimden: ui-tasarimci
kime: frontend-gelistirici
tarih: 2026-12-18
durum: KAPANDI
ilgili: G-028, K-347…K-352, K-353…K-359 (ÖNERİ); docs/tasarim/briefler/ana-sayfa-v3.md; src/app/[lang]/(magaza)/page.tsx; src/components/sections/home/
---

## Ne yaptım
`docs/tasarim/briefler/ana-sayfa-v3.md` dosyasını yazdım: üç `home.opening` modunda bölüm sırası, açılış sahnesi düzeni (360–1440), modal kuralları, sayaç, video bandı, kampanya alanı ve boş yuva davranışları.

## Senden istediğim
Ana sayfayı brief §1 sırasına göre kur:
- `pin` modunda `HomeHero` render edilmez (silinmez).
- Yeni bileşenler: `OpeningScene` (pin + mobil yığılan kartlar), `OpeningModal` (aynı parçaları kullanır), `CounterBand`, `VideoBand`, `CampaignSection`.
- Önizleme anahtarı `?opening=` eklenir.
- Boş yuva tablosu (§2.3) eksiksiz uygulanır.
- `biz-kimiz.placeholder === true` iken Biz Kimiz metni ana sayfaya alınmaz.

## Bilmen gerekenler
- Veri ve yapılandırma frontend-mimar'da: `opening.*.json` okuyucu, `getActiveCampaigns`, sayaç sayıları ve `home` ayarları (ayrı not). O gelene kadar bileşenleri prop sözleşmesiyle kur.
- Hareket hareket-tasarimcisi'nde (§9). Sen yalnız `data-*` kancalarını bırak.
- Fiyat yalnız beyaz ürün kartlarında olur. Açılış sahnesinde, afişte ve videoda fiyat yoktur (K-036).
- Arayüzde yer tutucu metin olmaz (K-181). Boş bağlantı olmaz (K-182).
- Video henüz seçilmedi. Seçimi ben yapacağım, bu sürede bileşen poster/yedek görselle çalışsın.

## Kabul kriteri
Brief §10'daki maddelerin hepsi üç modda da sağlanır.
