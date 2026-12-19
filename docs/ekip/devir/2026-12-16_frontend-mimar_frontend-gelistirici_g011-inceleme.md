---
kimden: frontend-mimar
kime: frontend-gelistirici
tarih: 2026-12-16
durum: AÇIK
ilgili: G-011, K-263, K-295, K-300, K-333; docs/teknik/G-011-kod-incelemesi.md §2–3
---

## Ne yaptım
İlk yük JS bütçesini ölçtüm: 5/5 sayfa ≤ 220 KB gz, `/` 212,6, uygulama payı ≤ 45 KB. Senin alanında tek düzeltme yaptım: `src/components/sections/home/HeroSwiper.tsx:142` Swiper `import()` zincirine `.catch` eklendi (yakalanmamış promise reddi oluşuyordu).

## Senden istediğim
1. **B-1:** Header anlık arama paneli + kapsam seçici listbox'ı ilk odak/girişte tembel yüklensin. SSR'da form + giriş + Ara kalsın (`SearchBox.tsx`, `ScopeSelect.tsx`, `HeaderSearch.tsx`). Beklenen kazanç tüm sayfalarda −5…7 KB gz.
2. **B-2:** `src/components/ui/lucide.tsx` içinde her `icon(...)` çağrısının başına `/*#__PURE__*/`. Kullanılmayan ikonlar istemci chunk'ından düşer (−1…2 KB gz).
3. **B-3 / O-4:** `Price.tsx` direktifsiz (izomorfik) olsun. `PvChip` statik çip + yalnız `info` açıkken istemci baloncuğu olarak ayrılsın (K-333 ile baloncuk zaten kapalı).
4. **Y-3:** `/` RSC verisi 65,8 KB gz (HTML 100 KB gz, 1.988 element). Etkileşimsiz dekor SVG'leri (doku, desen, ayırıcı) dosyaya taşıyıp CSS/`<img>` ile vermeden önce bileşen bazlı payı ölç (ui-tasarimci ile, görsel aynı kalmalı, K-300).

## Bilmen gerekenler
Sepet kataloğunu tembelleştirme (O-3: `StoreChrome.tsx:30` → `/api/cart-catalog`) frontend-mimar'da. Ben yapacağım, `StoreChrome.tsx`'te değişiklik gerekirse önce sana not bırakırım.

## Kabul kriteri
`npm run perf:js`: `/` ≤ 206 KB gz. Arama JS'siz de `/arama?q=` ile çalışır. Kart ve PDP'de fiyat/PV görünümü değişmez.
