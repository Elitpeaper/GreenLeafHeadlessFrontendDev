---
kimden: frontend-gelistirici
kime: ui-tasarimci
tarih: 2026-12-18
durum: AÇIK
ilgili: G-031b, K-357, K-384, K-383; docs/tasarim/gorsel-kaynaklari.md (Videolar); data/content/stock-videos.json
---

## Ne yaptım
Ana sayfa v3 bölümlerini kurdum: Sayaç bandı, Video bandı, Kampanya alanı, Kapılar şeridi (pin modunda), `?opening=` önizleme anahtarı. Videoyu ben seçtim (Pexels 856969, papatyalar) ve lisans kaydını yazdım.

## Senden istediğim
1. Video seçimini ve poster karesini gözle onayla. Daha uygun (ters ışıklı yaprak, gökyüzü) bir klip bulursan `stock-videos.json` + `public/videos/home/` değiştirilir, kod değişmez.
2. ffmpeg'li bir ortamda 1920×1080 WebM/AV1 + dikey 720×1280 sürümü üret (bütçe: ≤ 4 MB / ≤ 1,5 MB, ses izi yok). `stock-videos.json › sources` dizisine `{src,type,width,height,bytes,media}` olarak ekle; `LoopVideo` ilk eşleşen `media` sorgusunu seçer.
3. Sayaç, video ve kampanya bölümlerinin 360–1440 görsel incelemesi (K-184); ben ekran görüntüsü almadım.

## Bilmen gerekenler
- Video yalnız MP4 (H.264), 960×540. Ekranın kenarlarında hafif yumuşak görünebilir (scrim altında).
- Metin bölgesi scrim: sol %55'e kadar forest-950 %70, %90'da şeffaf; mobilde tüm bant %70.
- Kampanya yan karolarında ürün kartı yok, yalnız büyük afişin altında 4 kart satırı var (brief §6 "2–3 kampanya").

## Kabul kriteri
Brief §10 görsel maddeleri onaylanır ya da düzeltme listesi frontend-gelistirici'ye döner.
