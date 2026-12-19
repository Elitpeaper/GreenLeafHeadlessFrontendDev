# G-012 — Ana sayfa tasarım incelemesi (K-184) ve UX değerlendirmesi

> ui-tasarimci · 2026-12-16 · Yöntem: yalnız kod okuma (dev sunucusu, tarayıcı ve ekran görüntüsü kullanılmadı). Ölçüler token'lardan ve sınıflardan hesaplandı, bu yüzden ± birkaç piksel sapabilir.
> Kapsam: `src/app/[lang]/(magaza)/page.tsx`, `src/components/sections/home/*`, kabuk (`shell/Header`, `AnnouncementBar`, `HeaderSearch`, `Footer`), `product/ProductCard*`, `product/price.css`, `styles/tokens.css`. Ölçüt: `tasarim-kurallari.md` v1.4, `tokens.json`, `briefler/ana-sayfa-maximalist.md`, K-178 … K-338.
> K-336 gereği içerik eksikleri (lorem ipsum, "Çok yakında" metinleri, eksik görsel) bulgu sayılmadı. Yalnız **sistem** davranışı değerlendirildi.

---

## 1. Spesifikasyon sapmaları ve kırılım hataları

Önem: **Y** yüksek (her ziyaretçiyi etkiler ya da bir kuralı çiğner) · **O** orta · **D** düşük.
Sahip: **FG** frontend-gelistirici · **HT** hareket-tasarimcisi.

| # | Önem | Kırılım | Dosya:satır | Sorun | Düzeltme önerisi | Sahip |
|---|---|---|---|---|---|---|
| A-1 | Y | tümü | `src/components/product/price.css:31-38`, `:44` | Üye fiyatı biletinde `dt` 11 px (0.6875rem). Kural en küçük metni 12 px tutar (§4.1). Ayrıca `::before` beyaz parlama (%14 → 0) metnin **arkasında** duruyor. Bu katman beyaz metnin oranını K-072'deki değişmez 5.35'ten etiket üst kenarında yaklaşık **4.4–4.7**'ye indiriyor. En kötü durum dar kart (360 px, 2 sütun): orada etiket biletin üst yarısına çıkıyor. Bilet her kartta olduğu için bu en yaygın sapma. | `dt` için `font-size: 0.75rem`. Parlamayı metnin arkasından kaldır: `::before` yerine `box-shadow: inset 0 1px 0 rgb(255 255 255 / .18)` gibi yalnız üst kenarda 1 px ışık kullan. Gradyanın en açık ucu `#2F7A22` kalsın. | FG |
| A-2 | Y | 768–1023 | `src/components/sections/home/HomeHero.tsx:306` (+ `:294-295`) | `md` aralığında H1 `text-ultra` hiçbir sınır almıyor; yükseklik clamp'i yalnız `lg`'de var. 768 px'te H1 ≈ 85 px, metin sütunu ≈ 408 px (7/12). Slayt 5'in "olanı bul." satırı sığmadığı için H1 **4 satıra** çıkıyor; kural "en çok 3 satır" (§3, K-240). Sığmayan tek kelime kolaj sütununa da taşabilir. Bu durumda metin görselin üstüne biner (§15.2). | `md` için genişliğe bağlı clamp: `md:text-[clamp(3.5rem,8.5vw,5.5rem)]`. Ya da `md` aralığında H1'i tam satıra (`md:col-span-12`) alıp kolajı alta indir; iki sütun `lg`'de başlasın. | FG |
| A-3 | Y | 360–639 | `src/components/sections/home/HeroSwiper.tsx:214-224` | Mobil sayfalamada 5 numaralı düğme ve 2 ok aynı satırda duruyor. Her numaralı düğme yaklaşık **36 px** genişlikte kalıyor (328 − 2×48 − aralıklar, 5'e bölünce). Dokunma alt sınırı 44 px (§4.3, K-034). | 640 px altında yalnız "2 / 5" sayacı + önceki/sonraki okları göster. Numaralı liste `sm:` ile başlasın. Ya da listeyi okların üstüne ayrı satıra al; her düğme ≥ 44 px olsun. | FG |
| A-4 | O | ≥ 768, alçak ekran (yatay telefon 844×390, küçük tablet) | `HeroSwiper.tsx:211` (`md:absolute md:bottom-6`) + `HomeHero.tsx:294` | Kontroller `md`'den itibaren slaytın üstüne mutlak konumlanıyor. Kolaj sütununa `md:mb-16` boşluk ayrılmış, metin sütununa ayrılmamış. H1 4 satıra çıktığında (A-2) ya da ekran alçaksa metin bloğu min-h'yi aşar ve CTA kontrollerin altında kalır. | Metin sütununa da `md:pb-24` ekle. Ya da mutlak konumu yalnız `[@media(min-height:720px)]` koşulunda uygula, altında kontroller akışta kalsın. | FG |
| A-5 | O | 360, EN/RU | `src/components/sections/home/Shelves.tsx:80`, `:126` | Mobilde satır yüksekliği sabit `auto-rows-[7.5rem]`; tek hücrelik karoda metin genişliği yaklaşık 77 px. Uzun kök adları (RU "Гигиена и бумажная продукция", "Здоровый образ жизни и БАД"; EN "Hygiene and Paper Products") 4 satıra çıkıyor. Ad `line-clamp-3` ile kesiliyor ve 12 + 48 (ikon) + 3×19 + 12 ≈ 130 px > 120 olduğu için `overflow-hidden` alt satırı da kırpıyor. K-321 ile bu diller canlı. | `auto-rows-[minmax(7.5rem,auto)]` kullan. Mobilde tek hücrelik karoda ikonu `size-10`'a indir. Ya da UX önerisi §2.3'teki mobil ray düzenine geç; bu sorun orada kendiliğinden kalkar. | FG |
| A-6 | O | tümü | `HomeHero.tsx:143-166`, `page.tsx:67-73`, `HomeDoors.tsx:125-127` | Hedefi pasif olan modüller (K-314: `/pv-nedir`, `/uye-ol`) ana sayfada yine render ediliyor. Hero'nun 5 slaytından biri (PV) CTA'sız, yalnız "Çok yakında" rozetiyle dönüyor. Kapılar'ın 5 kapısından ikisi (PV, Üye ol) çıkışsız. Bu bir içerik eksiği değil, sistem kuralı eksiği: modül, gidebileceği yer yokken gösteriliyor. | Ana sayfa modülleri (hero slaytı, kapı, tanıtım kartı) `isPagePassive(href)` ise **hiç render edilmesin**. "Çok yakında" rozeti menülerde kalsın (K-266/K-182). Öneri K-343. | FG |
| A-7 | O | ≥ 901, ince işaretçi | `src/components/motion/PinStage.tsx:105`, `:112` | Kapılar pin'i kapı başına `0.85 × innerHeight` kaydırma istiyor. 5 kapıda bu sahnenin kendisi + yaklaşık 3,4 ekran kaydırma, toplam ≈ 4,4 ekran ediyor. Buna snap ekleniyor. 1440×900'de bu, sayfanın yaklaşık **%40**'ı demek ve iki ürün vitrininin arasında duruyor (bkz. §2.1). | Adım başına `0.5 × innerHeight`, en çok 4 kapı (A-6 ile pasifler düşünce 3). Toplam ≈ 2–2,5 ekran olur. Yerleşim değişikliği §2.3'te. Öneri K-344, onaydan sonra uygulanır. | HT |
| A-8 | D | tümü | `src/components/sections/parts.tsx:48`, `HomeHero.tsx:301`, `HomeDoors.tsx:110`, `:169` | Comfortaa eyebrow `text-sm` (14 px) kullanıyor; kural ≥ 15 px (§3). `Eyebrow` ortak bileşen olduğu için tüm bölümleri etkiliyor. | `text-[0.9375rem]` (15 px), satır yüksekliği aynı kalsın. | FG |
| A-9 | D | ≥ 901 | `HomeDoors.tsx:118` | Sayaç "/ 05" `text-cream-100/50` ile 14 px; forest-deep zeminde ≈ 4.39:1 (AA için 4.5 gerekir). | `text-cream-100/70` (≈ 7:1). | FG |
| A-10 | D | tümü | `StoryBrands.tsx:406` | Marka karosunda `hover:-translate-y-1` `motion-safe:` almamış, süre 300 ms. K-250 bileşen kuralına göre hover kayması `motion-safe:` ile yazılır, varsayılan süre 250 ms'dir. | `motion-safe:hover:-translate-y-1 duration-250`. | FG |
| A-11 | D | 640–1023 | `Showcase.tsx:155` | Kart `sizes="(min-width:1024px) 290px, 78vw"`, ama 640–1023 aralığında kart %46 genişlikte. Gereğinden büyük görsel iniyor. | `"(min-width:1024px) 290px, (min-width:640px) 46vw, 78vw"`. | FG |
| A-12 | D | tümü | `HomeHero.tsx:294` | Hero yüksekliği kabuk yüksekliğini sabit sayılarla düşüyor (`100svh-14.5rem` / `13.5rem`). Duyuru şeridi kapatılınca ya da 360 px'te 3 satıra kırılınca (≈ 64 px) gerçek kabuk yüksekliği değişiyor ve hesap tutmuyor. | Kabuk yüksekliği tek CSS değişkeni olsun (`--chrome-h`, header + duyuru). Header ve duyuru şeridi bunu `ResizeObserver` ya da sabit token toplamıyla yazsın; hero yalnız onu okusun. | FG |
| A-13 | D | ≥ 901 | `HomeDoors.tsx:111` ↔ `:170` | Aynı bölüm başlığı pin modunda `text-4xl`, şerit modunda `text-display` alıyor. Aynı sayfanın iki hâli farklı hiyerarşi kuruyor. | İkisi de `text-display` (brief §6). Pin sahnesinde yer darsa `text-4xl` ile tek tip yap. | FG |

**Kontrol edilip uygun bulunanlar (bulgu değil):** hero metni hiçbir zaman fotoğraf üstünde değil (360–1023'te kolaj altta, ≥ 1024'te ayrı sütunda) · cream-200 H1 / lime-200 eyebrow orman zeminde ≥ 7:1 · sayfalama numaraları `cream-100/55` ≈ 4.7:1 · raf fotoğraf karolarında scrim forest-950 %70–85 · kartta fiyat, üye bileti ve PV daima beyaz yüzeyde (K-186) · sepete ekle düğmesi her zaman görünür ve 44 px (K-296) · favori 44 px · mobil header'da yalnız menü, logo, arama ve sepet var, 360'ta taşma yok · 1024'te header ana satırı ≈ 800 px ile sığıyor (pasif üyelik CTA'sı yalnız `xl`) · Vitrin 2'de mobil 2 sütun, kart 5–8 yalnız ≥ 768 · footer `-mt-9` ile marka bölümünün `-mb-[2.25rem]` değeri birbirini tutuyor.

---

## 2. Ana sayfa UX değerlendirmesi

### 2.1 Bugünkü durum (koddan ölçüm)

Sıra: Duyuru → Header (+ alt satır) → **Hero "Mühür"** (5 slayt) → **Raflar** (12 kategori karosu) → **Vitrin 1** "Türkiye'de satışta" (8 kart) → yaprak ayırıcı → **Kapılar** (pin, 5 kapı) → **Vitrin 2** "Keşfet" (4 sekme × 8 kart) → **Markalarımız** → footer.

| Ölçüt | 1440 × 900 | 360 × 740 |
|---|---|---|
| İlk ekranda ne var | Logo işareti, eyebrow, 3 satır dev H1, bir cümle, 1 CTA, kolaj. **Ürün yok, fiyat yok, arama alanı yok** (arama yalnız header kapsülünde). | Logo işareti, eyebrow, H1, gövde metni. CTA yaklaşık 590 px'te, sınırda. Kolaj ekranın altında. Arama yalnız ikon. |
| İlk fiyatın göründüğü yer | ≈ 1.700 px (≈ 2 ekran; araya 12 karoluk raf duvarı giriyor) | ≈ 2.000 px ve sonrası (≈ 3 ekran; raf duvarı tek başına ≈ 780 px) |
| Sayfa uzunluğu | ≈ 9.500 px. Kapılar pin'i ≈ 4.000 px (**≈ %40**), ürün vitrinleri ≈ %30 | ≈ 6.000 px |
| Çıkışsız modül | Hero slayt 4 (PV), Kapılar'da PV + Üye ol | aynı |

### 2.2 Teşhis

1. **Alışveriş geride kalıyor.** MEMORY §7 ve K-032'nin ilkesi "alışveriş önde" idi. Bugün ilk fiyat 2–3 ekran aşağıda. Ziyaretçi ürünle karşılaşmadan önce bir marka sahnesinden ve 12 karoluk bir kategori duvarından geçmek zorunda. Sitede satılabilir ürün az (≈ 41 / 1.676), bu yüzden "ne alabilirim?" sorusu en önemli soru. O sorunun cevabı (Vitrin 1) ise üçüncü sırada.
2. **En ağır blok tanıtım.** Kapılar pin'i masaüstünde sayfanın yaklaşık %40'ı ve iki ürün vitrininin arasına giriyor. Kaydırma yaklaşık 4 ekran boyunca kilitli gibi hissettiriyor (snap). Beş kapının ikisi çıkışsız.
3. **Tekrar.** Hero'nun 5 slaytından 3'ü (Altın seri, PV, cilt tipi) Kapılar'da birebir tekrar ediyor. Brief bunu bilinçli kabul etmişti (`?hero=static` alternatifi). Sonuçta aynı üç mesaj bir sayfada iki kez anlatılıyor, biri de pasif. "Tüm ürünler" bağlantısı hero slayt 2'de ve raf başlığında iki kez geçiyor.
4. **Başlıklar bilgi vermiyor.** "Raflar", "Daha fazlası", "Keşfet" gibi başlıklar şiirsel ama taranmıyor: kullanıcı bölümün ne içerdiğini başlıktan anlayamıyor. "Keşfet" sözcüğü dört farklı şey için kullanılıyor: Vitrin 2 başlığı, Kapılar'ın dev kelimesi, "Keşfetmeye devam" eyebrow'u ve header'daki "Keşfet" sayfa paneli. Bu bir gezinme belirsizliği yaratıyor.
5. **Fiyat modeli açıklanmıyor.** Her kartta yeşil "Üye fiyatı" bileti var. Ama ana sayfada üyeliğe ya da fiyat modeline giden her yol pasif (K-314, K-337 bekliyor). Kullanıcı neden iki fiyat gördüğünü ve hangisini ödeyeceğini öğrenemiyor. Aynı şekilde ödeme kapalı, ama bunu ana sayfada yalnız kapatılabilir duyuru şeridi söylüyor.
6. **Mobil akış uzun ve aramasız.** Hero mobilde bir ekrandan uzun. Ardından ≈ 780 px'lik kategori duvarı geliyor. 1.676 ürünlük bir katalogda arama birincil araç, ama sayfanın gövdesinde hiç arama alanı yok.
7. **Güçlü yanlar (korunmalı):** hero sahnesinin marka gücü (K-233/K-243), beyaz ve eksiksiz ürün kartı, Vitrin 2'nin sekmeli ve tekrarsız yapısı, markalar şeridi, açık/orman yüzey ritmi.

### 2.3 Öneri — Ana sayfa sırası v3 (ÖNERİ K-342)

İlke: **ilk kaydırmada ürün, ikinci kaydırmada kategori, tanıtım alışverişin arkasında.** K-233/K-243 (hero girişi), K-172 (slider), K-257/K-265 (pin sahnesi), K-307 (markalar) ve fiyat kuralları korunur. Yalnız sıra, uzunluk ve filtre değişir.

| # | Bölüm | Amaç | Kısa wireframe tarifi |
|---|---|---|---|
| 0 | Duyuru şeridi | Ödeme durumunu dürüstçe bildirmek | Bugünkü hâliyle kalır. |
| 1 | **Hero "Mühür"** (kısaltılmış) | Marka ilk izlenimi + tek alışveriş CTA'sı | Kalıcı katman ve logo girişi aynen kalır. Slaytlar **yalnız alışveriş hedefli 3 slayt** olur: ① Türkiye'de satışta → koleksiyon, ② Setler / Altın seri → premium koleksiyon, ③ Tüm katalog → `/urunler`. PV ve cilt tipi slaytları çıkar (Kapılar'da zaten var). Pasif hedefli slayt render edilmez (K-343). **Mobil:** kolaj 160 px'lik yatay bir şeride iner. CTA'nın altında tam genişlik arama hapı yer alır ("Ürün, marka ya da kod ara", `MobileSearch`'ü açar). CTA ve arama ilk ekranda kalır. **Masaüstü (S-076):** yükseklik `100svh − kabuk − 96 px` olur; Vitrin 1 başlığı hero'nun altından görünür ve aşağıda içerik olduğunu ima eder. |
| 2 | **Vitrin 1 — "Türkiye'de satışta"** (yukarı taşınır) | "Ne alabilirim?" sorusunun cevabı | Bugünkü 4×2 ızgara (mobilde 1,25 kartlık ray) kalır. Başlık satırında solda eyebrow + H2, sağda "Tümünü gör (N)". Başlığın altında **tek satırlık fiyat açıklama yuvası** olur: "Fiyat / Üye fiyatı nedir?" ve ⓘ. İçerik ve hedef yapılandırmadan gelir (K-337 netleşince doldurulur). Hedef yoksa yuva gizlenir. |
| 3 | **Kategoriler** (Raflar'ın yeni adı, kompakt) | Kataloğa geniş giriş | Masaüstü: 6×2 karo, satır yüksekliği 176 yerine 132 px. Bento tek büyük karo (Cilt Bakımı) ile korunur. Mobil: **2 satırlı yatay kaydırma rayı** (karo 112×112, fotoğraf + ad), ≈ 260 px (bugün ≈ 780). Sağ üstte "Tüm ürünler →". |
| 4 | **Nasıl alışveriş yaparım?** (yeni, ince bant, `section-tight`) | Ödeme kapalıyken beklentiyi yönetmek, güven vermek | Beyaz zemin, 3 adım yan yana (mobilde dikey): "Sepetini hazırla" · "Fiyatları karşılaştır" · "Online ödeme çok yakında". Her adımda ikon + 1 satır. Adımlar yapılandırmadan gelir; ödeme açılınca 3. adım kendiliğinden değişir. Kazanç dili yok. |
| 5 | **Vitrin 2 — "Kategorilerde öne çıkanlar"** | Kategoriye göre derinlik | Bugünkü sekmeli yapı aynen kalır, yalnız başlık değişir ("Keşfet" header paneline bırakılır). |
| 6 | **Kapılar** (pin korunur, kısalır, aşağı iner) | Rehber ve marka içeriklerine geçiş | Pin sahnesi (K-257/K-265) kalır, ama yalnız **etkin** hedefler gösterilir (bugün: cilt tipine göre, Altın seri, haberler/blog; PV ve Üye ol açılınca kendiliğinden eklenir). En çok 4 kapı. Adım başına 0,5 ekran, toplam ≈ 2–2,5 ekran (K-344). Başlık "Rehberler ve koleksiyonlar". Hikâye bağlantısı ("Hikâyemiz →") bölümün altında. |
| 7 | **Markalarımız** | Katalog genişliği ve güven | Bugünkü hâliyle kalır. |
| 8 | Footer | — | Bugünkü hâliyle kalır. |

**Beklenen etki (tahmini, koddan):**
- İlk fiyat masaüstünde ≈ 850 px'e gelir (ilk kaydırma; S-076 onaylanırsa başlığı ilk ekranda görünür). Mobilde ≈ 1 ekran sonra görünür.
- Masaüstü sayfa ≈ 9.500 → ≈ 7.000 px olur. Ürün vitrinlerinin payı ≈ %30 → ≈ %45'e çıkar.
- Çıkışsız modül kalmaz.
- Aynı mesaj iki kez anlatılmaz.

**Yüzey ritmi (§2.3):** orman (hero) → beyaz (Vitrin 1) → cream-50 (Kategoriler) → beyaz (Nasıl) → cream-50 (Vitrin 2) → orman (Kapılar) → cream-50 (Markalar) → orman (footer). Yan yana iki orman bölümü gelmez. Ardışık iki tint bölümün arasına beyaz bir bölüm girer.

**Başlık sözlüğü önerisi (K-345, metin sahibi icerik-editoru):** Raflar → "Kategoriler" · Daha fazlası → "Rehberler ve koleksiyonlar" · Keşfet (Vitrin 2) → "Kategorilerde öne çıkanlar". "Keşfet" tek anlamda, header'daki tüm sayfalar panelinde kalır. Kapılar'ın dev dekor kelimesi "KEŞFET" yerine "REHBER" olur.

### 2.4 Hareket noktaları (→ hareket-tasarimcisi, onaydan sonra)
- Kapılar: adım uzunluğu ve kapı sayısı değişir (A-7, K-344). Pasif kapı filtrelendiğinde sol çentik sayısı da dinamik olur.
- Hero: 3 slayt. Mobilde kolaj şeridi küçüldüğü için giriş katmanlarının `--from-*` uzaklıkları yeniden ayarlanmalı.
- Kategoriler mobil rayı: kaydırma ipucu (ilk görünüşte hafif kayma) olabilir mi, hareket-tasarimcisi karar verir.
- "Nasıl alışveriş yaparım?" bandı: bölüm girişi (mevcut `reveal`). Yeni bir ilkel gerekmez.
