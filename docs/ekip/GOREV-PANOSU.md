# Görev Panosu

**Aktif faz:** FAZ 2 — Tasarım (kodda) · 2026-11-24: kart/fiyat/marka/yükleme ekranı (K-302…K-309) ve eksik sayfalar (K-310…K-313) kodda; kullanıcı önizleme onayı bekleniyor

| ID | Görev | Sahip | Bağımlılık | Durum |
|---|---|---|---|---|
| G-001 | Greenleaf resmî mağaza tasarım dili + bilgi mimarisi analizi | pazar-arastirmaci | — | TAMAM |
| G-002 | İlham sitelerinin analizi (11 site) | pazar-arastirmaci | — | TAMAM (kısmi: bazı sayfalar 429/JS nedeniyle okunamadı) |
| G-003 | Yerel kaynak envanteri + şema taslağı | veri-muhendisi | — | TAMAM (brandbook metni okunamadı) |
| G-004 | global.green-leaf.shop haritası + TR eşleştirme (34/41) | veri-muhendisi | G-003 | TAMAM |
| G-005 | greenleaf-global.com panel API'sinden TR ürün verisi | veri-muhendisi | kaynaklar/panel (62 kayıt) | DEVAM |
| G-006 | Boşluk analizi → soru listesi | proje-yoneticisi | — | TAMAM |
| G-007 | Brandbook PDF görsel incelemesi | Orkestratör | poppler kuruldu | TAMAM (docs/tasarim/brandbook-analizi.md) |
| G-008 | Devir notları: şema → frontend-mimar; content_ru + iddia uyarıları → icerik-editoru; slug yönlendirme → seo-uzmani | Orkestratör | Kapı 0 | BEKLİYOR |
| G-009 | Maksimalist ana sayfa (K-233…K-244) | frontend-gelistirici (B) | brief | TAMAM (inceleme bekliyor) |
| G-010 | Hareket v4: Lenis, GSAP pin, Swiper hero (K-256/K-257) | hareket-tasarimcisi | K-256 | TAMAM (inceleme bekliyor) |
| G-011 | Hareket v4 kod incelemesi + `/` JS bütçesi (230 KB gz > 170) | frontend-mimar | G-010 | DEVAM |
| G-012 | K-184 tasarım incelemesi (ana sayfa 360–1440) | ui-tasarimci | G-009, G-010 | DEVAM |
| G-013 | Kart hover geri + tilt fotoğraf alanında + fiyat bileti (K-302, K-303, K-305) | Orkestratör | — | TAMAM (önizleme onayı bekliyor) |
| G-014 | Ürün sayfalarında doğal kaydırma, lazy load, konsol uyarıları (K-304, K-306) | Orkestratör | — | TAMAM (18+2 sayfa masaüstü/mobil konsol temiz) |
| G-015 | Markalar logo slider'ı (K-307) + orman perdesi yükleme ekranı (K-308) + hero slider (K-309) | Orkestratör | — | TAMAM (önizleme onayı bekliyor) |
| G-016 | Eksik sayfalar: Hesabım, yasal şablon, sertifikalar, iletişim (K-310…K-313) | Orkestratör | — | TAMAM (önizleme onayı bekliyor) |
| G-017 | Yasal metinler (KVKK, çerez, kullanım koşulları, e-posta rızası) → `data/content/legal.tr.json` | icerik-editoru + uzman | K-019 | BEKLİYOR (metin) |
| G-018 | Sertifika PDF'leri, iletişim bilgileri, iş fırsatı içeriği | Kullanıcı | — | BEKLİYOR |
| G-019 | Üye ol + PV nedir pasif; Hakkımızda → Greenleaf \| Biz Kimiz, galerili şablon (K-314…K-318) | Orkestratör | — | TAMAM (önizleme onayı bekliyor) |
| G-020 | Biz Kimiz içeriği ve fotoğrafları (S-071) | Kullanıcı | G-019 | BEKLİYOR |
| G-021 | Dil altyapısı, dil seçici, arayüz/SSS/blog çevirileri, Rusça katalog (K-321…K-325) | Orkestratör | — | TAMAM (önizleme onayı bekliyor) |
| G-022 | İngilizce katalog: kalan 1.631 ürün | Orkestratör | S-072 | BEKLİYOR (çeviri yöntemi) |

Durumlar: BEKLİYOR · DEVAM · İNCELEMEDE · TAMAM · BLOKE
