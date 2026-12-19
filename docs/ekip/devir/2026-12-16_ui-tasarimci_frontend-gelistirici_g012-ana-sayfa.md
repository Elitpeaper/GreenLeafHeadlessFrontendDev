---
kimden: ui-tasarimci
kime: frontend-gelistirici
tarih: 2026-12-16
durum: KAPANDI   # K-347 ile geçersiz (K-342…K-345 İPTAL); yerine ana-sayfa-v3.md
ilgili: G-012, K-184, K-072, K-240, K-250, K-342…K-345 (ÖNERİ); docs/tasarim/inceleme/G-012-ana-sayfa-inceleme.md §1
---

## Ne yaptım
Ana sayfayı (360 / 768 / 1024 / 1440) koddan tasarım kurallarına karşı inceledim. Tablo, dosya:satır ve düzeltme önerileri inceleme belgesinin §1'inde.

## Senden istediğim
Şimdi uygulanacaklar (onay beklemez, kural sapması):
- **A-1** `src/components/product/price.css`: bilet `dt` 12 px; metnin arkasındaki `::before` beyaz parlama kalksın (yerine üst kenarda 1 px iç ışık). Üye rozeti oranı 5.35'e dönsün (K-072).
- **A-2** `HomeHero.tsx:306`: `md` aralığında H1 ≤ 3 satır (genişliğe bağlı clamp ya da `md`'de tek sütun).
- **A-3** `HeroSwiper.tsx:214-224`: 640 px altında dokunma hedefleri ≥ 44 px (sayaç + oklar).
- **A-4** `HeroSwiper.tsx:211`: alçak ekranda kontroller CTA'nın üstüne binmesin.
- **A-5** `Shelves.tsx:80`: mobil satır `minmax(7.5rem,auto)` (RU/EN adları kırpılıyor).
- **A-8 … A-13**: eyebrow 15 px, sayaç kontrastı, marka karosunda `motion-safe:`, Vitrin 1 `sizes`, kabuk yüksekliği değişkeni, Kapılar başlık tutarlılığı.

Onaydan sonra uygulanacaklar: **A-6 / K-343** (pasif hedefli modül render edilmez) ve **K-342** sırası. Orkestratör bunları kullanıcıya sunacak; ONAYLI olmadan başlama.

## Bilmen gerekenler
- Fiyat kuralları, kart anatomisi (K-296, K-303, K-305) ve hero girişi (K-233/K-243) değişmez.
- Hareket kısmı (Kapılar pin uzunluğu, A-7) hareket-tasarimcisi'nde.

## Kabul kriteri
A-1…A-5 ve A-8…A-13 kapanmış olur. 360 px'te RU dilinde raf karolarında kırpılma olmaz. 768 px'te hero H1 en çok 3 satırdır. Bilet etiketi ≥ 12 px ve oranı 5.35'tir.
