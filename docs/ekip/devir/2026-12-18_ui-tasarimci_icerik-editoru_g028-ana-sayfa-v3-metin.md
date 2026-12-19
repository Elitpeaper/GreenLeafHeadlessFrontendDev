---
kimden: ui-tasarimci
kime: icerik-editoru
tarih: 2026-12-18
durum: AÇIK
ilgili: G-028, K-347, K-348; docs/tasarim/briefler/ana-sayfa-v3.md §2.1, §4, §5, §7
---

## Ne yaptım
Ana sayfa v3 brief'ini yazdım. Metin yuvaları `opening.tr.json` dosyasında ve sayaç/video bölümlerinde duruyor.

## Senden istediğim
Şu metinleri TR, EN ve RU olarak yaz:
- Açılış adım 0: eyebrow, H1 (≤ 3 satır, satırda ≤ 10 karakter; çalışma başlığı "Greenleaf artık Türkiye'de."), lead (1 satır).
- Adım ray etiketleri.
- Greenleaf adımı: başlık + 2–3 cümle (Çin merkezli; "Rus markası" denmez; resmî site iddiası yok, K-319).
- Ürünler adımı: başlık + 2 CTA.
- Modal: "Kapat", "Alışverişe başla", "Açılış hikâyesi" (yeniden açma bağlantısı).
- "Açılış tanıtımını geç" atlama bağlantısı.
- Sayaç: bölüm başlığı + 5 etiket.
- Video bandı: eyebrow + başlık (≤ 2 satır) + CTA.
- Kampanya: "Üyelere özel" rozeti + "Üye ol ve yararlan".

## Bilmen gerekenler
Franchise alıntısı ve fotoğraf altı yazıları franchise'tan gelecek (S-080). Bunları yazma, yer tutucu da koyma. Tıbbi iddia yok.

## Kabul kriteri
Anahtarlar `ui.{tr,en,ru}.json` ve `opening.*.json` içinde eksiksiz olur, `translations.test.ts` geçer.
