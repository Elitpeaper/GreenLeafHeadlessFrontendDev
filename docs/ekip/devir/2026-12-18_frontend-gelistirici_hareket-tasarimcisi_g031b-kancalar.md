---
kimden: frontend-gelistirici
kime: hareket-tasarimcisi
tarih: 2026-12-18
durum: AÇIK
ilgili: G-031b, brief ana-sayfa-v3 §9 (C-1, V-1, K-1, D-1)
---

## Ne yaptım
`OpeningStage` ve `getOpening()` entegre edildi, dosyalarına dokunulmadı. Bağlantılar: `#sayac` (CounterBand), `#vitrin1` (Vitrin 1 sarmalayıcı), `#markalar` (Markalar).

## Senden istediğim
- C-1: `CounterBand` sayıları `NumberTicker` (varsayılan nokta `M-19`) kullanıyor; kademe 80 ms / 1,2–1,6 sn istiyorsan `point` ya da `data-counter-item` kancasından ayarla.
- K-1: kampanya afişi girişi için `data-campaign-banner` kancası var; geri sayım metni `data-campaign-countdown` (istemci, dakikada bir günceller).
- V-1: video için `data-video-band` / `data-loop-video`; kod IO ile oynat-duraklat ve `data-ready=true` ile opaklık geçişini zaten yapıyor, ek hareket gerekmiyorsa bir şey yapma.
- D-1: `HomeDoors strip` prop'u pin modunda Swiper şerit hâlini çiziyor (PinStage sarmalayıcısı yok).

## Bilmen gerekenler
`?opening=` önizlemesinde varsayılan üst bölüm `display:none` olarak DOM'da kalır (hidrasyon olur); ikinci bir sahne çalışabilir, yalnız önizleme.

## Kabul kriteri
İstemediğin bir kanca varsa not düş, ben bırakırım.
