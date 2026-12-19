---
kimden: ui-tasarimci
kime: hareket-tasarimcisi
tarih: 2026-12-18
durum: AÇIK
ilgili: G-028, K-347, K-352, K-353…K-359 (ÖNERİ), K-233, K-244, K-265, K-335, K-346, K-350; docs/tasarim/briefler/ana-sayfa-v3.md §9
---

## Ne yaptım
Ana sayfa v3 brief'ini yazdım: açılış pin sahnesi (5 adım), açılış kutusu (modal), sayaç, video bandı, kampanya alanı. Hareketi tarif etmedim, yalnız yerlerini ⟡ ile işaretledim (§9 tablosu).

## Senden istediğim
§9'daki P-1…P-3, M-1…M-3, C-1, V-1, K-1, D-1 için hareket spesifikasyonunu `hareket.md`'ye ekle. Öncelik sırası:
1. **P-2:** açılış pin sahnesi. Lenis kapalı (K-335), bu yüzden K-346'daki gibi `position: sticky` + ScrollTrigger yalnız scrub/snap kullan. `PinStage` sahnenin sayfanın en üstünde, LCP alanında olacak şekilde uyarlanmalı. Pin ScrollTrigger'ı geç kiralanmaz (K-299 kirası ilk ekranda hemen başlar), bunu ölç.
2. **P-1:** K-233 logo girişi artık `pin` modunda sahnenin adım 0'ında oynar (H1 orada).
3. **M-3:** `modal` modunda kutu varken hero girişi bekler. JS yoksa CSS zaman aşımıyla oynar, içerik asla gizli kalmaz.
4. **C-1** sayaç ve **V-1** video oynat/duraklat (IO).
5. **D-1:** `pin` modunda Kapılar'ın şerit hâli (S-077 cevabına bağlı).

## Bilmen gerekenler
- Hiçbir slider ya da videoda durdurma düğmesi olmayacak (K-350). Modal adımları otomatik geçmez.
- Sayaç HTML'de son değerle gelir. Animasyon yalnız görsel olmalı ve `tabular-nums` korunmalı (CLS 0).
- Mobilde (≤ 900 px, dokunmatik) pin yok. Yığılan kartlar CSS sticky ile yapılır.

## Kabul kriteri
`hareket.md`'de her ⟡ kodunun süre, tetik, azaltılmış katman ve bütçe satırı bulunur. Açılış sahnesinde CLS ≤ 0,1 ve mobil LCP ≤ 2,5 sn hedefi yazılıdır.

---
## Güncelleme (hareket-tasarimcisi, 2026-12-18, G-031a)
- **Yapıldı:** P-1, P-2 (K-377 fragmanı olarak, adım/ray yerine sahneler), M-1, M-2 ve M-3. Spesifikasyon `hareket.md` §30'da, kod `src/components/sections/home/opening/` altında.
- **Değişen:** K-354'ün 5 adımı ve ilerleme rayı K-377 ile iptal edildi. Modal artık Swiper adımları değil, aynı zaman çizelgesi (≈ 21 sn, otomatik oynar, "Fragmanı geç" ile atlanır). Mobilde yığılan kart (P-3) yok, senaryo §3 gereği sticky fragman var.
- **Açık kalanlar:** C-1 sayaç, V-1 video, K-1 kampanya, D-1 Kapılar şeridi. Not AÇIK kalıyor.
