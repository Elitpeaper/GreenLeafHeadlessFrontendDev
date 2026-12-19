# Görev Panosu

**Aktif faz:** FAZ 2–3 sürekli yineleme (K-338: Kapı 2 tek seferlik değil) · 2026-12-16: Lenis kapalı (K-335), içerik backend sonrası elle (K-336), sitenin kendi üyeliği (K-337); G-011 ve G-012 yeniden başladı

| ID | Görev | Sahip | Bağımlılık | Durum |
|---|---|---|---|---|
| G-001 | Greenleaf resmî mağaza tasarım dili + bilgi mimarisi analizi | pazar-arastirmaci | — | TAMAM |
| G-002 | İlham sitelerinin analizi (11 site) | pazar-arastirmaci | — | TAMAM (kısmi: bazı sayfalar 429/JS nedeniyle okunamadı) |
| G-003 | Yerel kaynak envanteri + şema taslağı | veri-muhendisi | — | TAMAM (brandbook metni okunamadı) |
| G-004 | global.green-leaf.shop haritası + TR eşleştirme (34/41) | veri-muhendisi | G-003 | TAMAM |
| G-005 | greenleaf-global.com panel API'sinden TR ürün verisi | veri-muhendisi | kaynaklar/panel (62 kayıt) | ERTELENDİ (K-336) |
| G-006 | Boşluk analizi → soru listesi | proje-yoneticisi | — | TAMAM |
| G-007 | Brandbook PDF görsel incelemesi | Orkestratör | poppler kuruldu | TAMAM (docs/tasarim/brandbook-analizi.md) |
| G-008 | Devir notları: şema → frontend-mimar; content_ru + iddia uyarıları → icerik-editoru; slug yönlendirme → seo-uzmani | Orkestratör | Kapı 0 | KAPANDI (eskidi) |
| G-009 | Maksimalist ana sayfa (K-233…K-244) | frontend-gelistirici (B) | brief | TAMAM (inceleme bekliyor) |
| G-010 | Hareket v4: Lenis, GSAP pin, Swiper hero (K-256/K-257) | hareket-tasarimcisi | K-256 | TAMAM (inceleme bekliyor) |
| G-011 | Hareket v4+ kod incelemesi + ilk yük JS bütçesi (Lenis kapalı hâliyle) | frontend-mimar | K-335 | TAMAM (devir notları açık) |
| G-012 | Ana sayfa tasarım incelemesi (360–1440, koddan) + UX önerisi | ui-tasarimci | K-338 | TAMAM (K-342…K-345 onay bekliyor) |
| G-013 | Kart hover geri + tilt fotoğraf alanında + fiyat bileti (K-302, K-303, K-305) | Orkestratör | — | TAMAM (önizleme onayı bekliyor) |
| G-014 | Ürün sayfalarında doğal kaydırma, lazy load, konsol uyarıları (K-304, K-306) | Orkestratör | — | TAMAM (18+2 sayfa masaüstü/mobil konsol temiz) |
| G-015 | Markalar logo slider'ı (K-307) + orman perdesi yükleme ekranı (K-308) + hero slider (K-309) | Orkestratör | — | TAMAM (önizleme onayı bekliyor) |
| G-016 | Eksik sayfalar: Hesabım, yasal şablon, sertifikalar, iletişim (K-310…K-313) | Orkestratör | — | TAMAM (önizleme onayı bekliyor) |
| G-017 | Yasal metinler (KVKK, çerez, kullanım koşulları, e-posta rızası) → `data/content/legal.tr.json` | icerik-editoru + uzman | K-019 | ERTELENDİ (K-340) |
| G-018 | Sertifika PDF'leri, iletişim bilgileri, iş fırsatı içeriği | Kullanıcı | — | FRANCHISE (K-336) |
| G-019 | Üye ol + PV nedir pasif; Hakkımızda → Greenleaf \| Biz Kimiz, galerili şablon (K-314…K-318) | Orkestratör | — | TAMAM (önizleme onayı bekliyor) |
| G-020 | Biz Kimiz içeriği ve fotoğrafları (S-071) | Kullanıcı | G-019 | FRANCHISE (K-336) |
| G-021 | Dil altyapısı, dil seçici, arayüz/SSS/blog çevirileri, Rusça katalog (K-321…K-325) | Orkestratör | — | TAMAM (önizleme onayı bekliyor) |
| G-022 | İngilizce katalog: kalan 1.631 ürün | Ekip (backend sonrası elle) | K-336 | ERTELENDİ |

| G-023 | Pasif ödeme, set fiyatı, iletişim, hareket düğmeleri, PV ipucu, Instagram (K-326…K-334) | Orkestratör | — | TAMAM (2026-12-05) |
| G-024 | Lenis kapatma (K-335) | Orkestratör | — | TAMAM |
| G-025 | Sitenin kendi üyelik arayüzü (K-337) | — | K-349 | G-030 ile birleşti |
| G-026 | Cilt tipi bulucu algoritması baştan (K-339) | — | ayrı oturum | BEKLİYOR |
| G-027 | Franchise soru listesi (Word) | Orkestratör | son | BEKLİYOR |
| G-028 | Ana sayfa v3 brief: franchise açılış sahnesi A (pin) / B (modal), döngülü video, sayaç, kampanya alanı (K-347, K-348) | ui-tasarimci + hareket-tasarimcisi | — | TAMAM (onay bekliyor) |
| G-029 | Üyelik + forum + kampanya altyapısı teknik tasarımı (hesap cephesi, yerel taklit, özellik anahtarları) (K-349) | frontend-mimar | — | TAMAM (onay bekliyor) |
| G-030 | Üyelik sayfaları ve akışları: kayıt, giriş, şifre sıfırlama, Hesabım + profil fotoğrafı, forum (K-349) | frontend-gelistirici | G-029 | TAMAM (önizleme onayı bekliyor) |
| G-031 | Ana sayfa v3 kodlaması | frontend-gelistirici + hareket-tasarimcisi | G-028 | TAMAM (önizleme onayı; İstanbul fotoğrafı eklendi 2026-12-19) |

Durumlar: BEKLİYOR · DEVAM · İNCELEMEDE · TAMAM · BLOKE · ERTELENDİ · FRANCHISE
