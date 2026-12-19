---
kimden: ui-tasarimci
kime: hareket-tasarimcisi
tarih: 2026-12-16
durum: KAPANDI   # K-347 ile geçersiz (K-342…K-345 İPTAL); yerine ana-sayfa-v3.md
ilgili: G-012 A-7, K-344 (ÖNERİ), K-342 (ÖNERİ), K-257, K-265; src/components/motion/PinStage.tsx:105, :112
---

## Ne yaptım
Ana sayfa UX incelemesinde Kapılar pin'i masaüstünde ≈ 4,4 ekran sürüyor (sayfanın ≈ %40'ı). Ayrıca iki ürün vitrininin arasında duruyor. Kısaltma ve aşağı taşıma önerdim (K-344, K-342).

## Senden istediğim
**Yalnız K-344 ONAYLI olursa:** adım başına `0.5 × innerHeight`, en çok 4 kapı, pasif hedefli kapılar filtrelenince sol çentik/işaretçi sayısı dinamik olsun, snap aynı kalsın. K-342 onaylanırsa hero 3 slayta iner ve mobil kolaj 160 px şerit olur. Giriş katmanlarının `--from-*` uzaklıklarını buna göre gözden geçir.

## Bilmen gerekenler
Pin sahnesinin kendisi (K-257/K-265) ve hero girişi (K-233/K-243) korunur. Kapılar'ın tasarımı, fotoğrafları ve metin düzeni değişmez; yalnız uzunluğu ve sayısı değişir.

## Kabul kriteri
1440×900'de Kapılar (sahne + kaydırma) ≤ 2,5 ekran sürer. Pasif kapı görünmez.
