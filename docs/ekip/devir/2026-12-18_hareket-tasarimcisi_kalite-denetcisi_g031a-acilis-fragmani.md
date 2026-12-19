---
kimden: hareket-tasarimcisi
kime: kalite-denetcisi
tarih: 2026-12-18
durum: AÇIK
ilgili: G-031a, K-377, K-352, K-356, K-231, K-233, K-244, K-293, K-299, K-346, K-350; docs/tasarim/hareket.md §30
---

## Ne yaptım
Açılış fragmanını kodladım (`src/components/sections/home/opening/`). Sayfaya yerleştirilmesi frontend-gelistirici'de. Önizlemede kontrol etmedim, yalnız `tsc` ve `lint` çalıştı.

## Senden istediğim
Önizlemede aşağıdakileri kontrol et:
1. **pin, tam hareket (1440/390):** İlk boyada logo + "GREENLEAF" + tarih + alt yazı görünür olmalı. Giriş yalnız tam yüklemede oynamalı (site içinden `/`'ye dönünce oynamamalı). Kaydırınca S3 → S7 akmalı: harf içi fotoğraflar, sayılar, sahip, ürünler, şeritlerin açılması. İlerleme rayı ve snap olmamalı.
2. **CLS ≤ 0,1, mobil LCP ≤ 2,5 sn.** LCP adayı logo ya da "GREENLEAF" metni olmalı. Sahne `position: sticky` ile çalışıyor, pin-spacer yok.
3. **Takılma (K-288):** 4× CPU'da kaydırma. ScrollTrigger kirası sahneden yaklaşık bir ekran uzaklaşınca bırakılmalı (K-299), boşta rAF döngüsü kalmamalı.
4. **Klavye:** İlk odak "Açılış tanıtımını geç" olmalı ve `#acilis-son`'a gitmeli. S7 bağlantılarına odaklanınca sayfa o ana kaymalı. Görünmez bağlantı tıklanmamalı.
5. **Azaltılmış hareket (`?motion=reduced`) ve `?motion=off`:** Statik bloklar görünmeli (logo+başlık, sahip kartı, "Türkiye'de açıldı", bağlantılar). Konum hareketi olmamalı. JS kapalıyken de aynı görünmeli.
6. **modal:** Kutu `load` sonrası açılmalı. "Fragmanı geç" sona atlamalı. Kapat ve Esc kutuyu kapatmalı. Kutu aynı sürümde tekrar açılmamalı, `?acilis=1` ile açılmalı. Kutu açıkken hero girişi beklemeli, kapanınca oynamalı. Odak hero h1'ine dönmeli. Arka plan `inert` olmalı.
7. **360 px:** Yatay taşma olmamalı. S3 kelimeleri tek satıra sığmalı (SVG `textLength`). Sahip adı uzun olursa iki satıra kırılmalı.
8. Arayüzde "örnek / taslak / yer tutucu" yazmamalı (K-181).

## Bilmen gerekenler
- İstanbul/Boğaz fotoğrafı yok. S3'teki "TÜRKİYE'YE" harflerinde şimdilik `texture.water-blue` (mavi su) görünüyor. Manifeste `opening.istanbul` slotu eklenince o kendiliğinden kullanılır.
- Sahnede durdurma düğmesi yok (K-350). Pin modu kaydırmaya bağlı olduğu için otomatik hareket sayılmaz. Modal'da "Fragmanı geç" var.

## Kabul kriteri
1–8 için `docs/qa/` raporu hazır olmalı. Sapmalar hareket-tasarimcisi'ne devir notu olarak dönmeli.
