# Üyelik, Forum ve Kampanya — Teknik Tasarım (G-029)

> v1 · 2026-12-18 · frontend-mimar. Uygulayan: frontend-gelistirici (G-030), kampanya alanı görseli ui-tasarimci (G-028) + ana sayfa kodlaması (G-031).
> Bağlayıcı kararlar: K-337, K-348, K-349, K-036, K-018, K-090, K-120, K-122, K-181/K-182, K-256, K-263, K-314/K-316, K-323, K-336.
> Bu belgedeki seçimler **K-370…K-379** olarak `ÖNERİ`.
> Tip sözleşmeleri yazıldı (derleniyor, henüz kullanılmıyor): `src/lib/account/types.ts`, `src/lib/forum/types.ts`, `src/lib/campaigns/types.ts`. Anahtarlar: `src/config/features.ts`.

## 0. Özet
- Üç ayrı cephe: **hesap** (`src/lib/account/`), **forum** (`src/lib/forum/`), **kampanya** (`src/lib/campaigns/`). Arayüz yalnız cepheyi çağırır, adaptörü bilmez. K-120 deseninin aynısı: backend gelince **yalnız adaptör dosyası** değişir.
- Bugün hesap ve forum **tarayıcı içi taklit adaptör** ile çalışır (IndexedDB + localStorage). Hiçbir veri sunucuya gitmez: Server Action yok, bizim API'mize `fetch` yok.
- Forum ayrı cephe çünkü Medusa'da da Shopify'da da forum yok: forum backend'i (ör. Discourse/Supabase/özel) hesap backend'inden bağımsız seçilebilir.
- Özellik anahtarları `src/config/features.ts`: `ACCOUNT_ENABLED`, `FORUM_ENABLED`, `FORUM_POSTING_ENABLED`, `AVATAR_UPLOAD_ENABLED`, `CAMPAIGNS_ENABLED`, `MEMBER_PRICE_AUDIENCE`.
- Yeni bağımlılıklar (K-256, hepsi küçük, yalnız ilgili rotalarda): `idb-keyval`, `zod` (`zod/mini`), `react-easy-crop`. Global ilk yüke ekleme ≤ 1,5 KB gz.

## 1. Katmanlar

```
Sayfa (RSC: initLocale, metadata, copy prop'ları)
  └─ "use client" yaprak: form / panel / forum bileşeni
        └─ hook'lar: useSession(), useRequireMember(), useForumTopics() …   (src/lib/account/hooks.ts, src/lib/forum/hooks.ts)
              └─ CEPHE  src/lib/account/index.ts  ·  src/lib/forum/index.ts
                    └─ ADAPTÖR (tek import satırı seçer)
                         bugün:  account/local-adapter.ts   forum/local-adapter.ts   (IndexedDB + localStorage)
                         sonra:  account/medusa-adapter.ts | shopify-adapter.ts      forum/<servis>-adapter.ts

Sunucu tarafı:  src/lib/campaigns/index.ts  ─►  campaigns/json-source.ts  ─►  data/content/campaigns.{tr,en,ru}.json
                                              (sonra: medusa-promotions.ts / shopify-discounts.ts)
```

Kurallar:
1. Bileşen `local-adapter`, `idb-keyval` veya `localStorage` anahtarlarını **doğrudan kullanmaz**; yalnız cephe/hook.
2. Cephe fonksiyonları `async` ve `AccountResult<T>` döner (beklenen hata fırlatılmaz). Hata kodu → `auth.error.<kod>` ui-text anahtarı.
3. Hesap/forum verisi bugün **istemci tarafında** okunur (veri tarayıcıda). Backend adaptörü aynı imzaları `fetch` ile karşılar; sayfa dosyaları değişmez. Forum konularını SEO için sunucuda render etmek backend sonrası isteğe bağlı bir iyileştirmedir (o zaman konu sayfası değişir; bilinçli kabul).
4. Kampanya verisi **sunucuda** okunur (statik içerik, `"use cache"`); üyeye özel ayrıntı istemcide uygunluk kontrolünden sonra hesap cephesinden gelir (§7.2).
5. **Server Action yasak** (`"use server"` hesap/forum/kampanya klasörlerinde yok): bir form yanlışlıkla sunucuya veri göndermesin (K-349). Formlar React 19 `<form action={clientFn}>` + `useActionState` ile istemci fonksiyonu çağırır.

## 2. Özellik anahtarları (`src/config/features.ts`) — K-371

| Anahtar | Varsayılan | `false` iken |
|---|---|---|
| `ACCOUNT_ENABLED` | `true` | `/giris`, `/sifremi-unuttum`, `/sifre-yenile`, `/uye-ol/dogrula`, `/hesap/*` alt sayfaları 404; `/hesap` bugünkü cihaz görünümüne (K-310) döner; header hesap paneli giriş satırlarını göstermez |
| `FORUM_ENABLED` | `true` | `/forum/**` → `notFound()`; `siteNav`'da forum satırı yok (Çok yakında **da yok**); `/hesap/forum` sekmesi yok; sitemap'te yok; ürün sayfasındaki "Forumda sor" bağlantısı yok |
| `FORUM_POSTING_ENABLED` | `true` | Okuma sürer; "Yeni konu", yanıt kutusu, düzenle yerine nötr satır: "Forum şu an yalnız okunabilir." |
| `AVATAR_UPLOAD_ENABLED` | `true` | Yalnız baş harf avatarı; yükleme düğmesi render edilmez |
| `CAMPAIGNS_ENABLED` | `true` | Tüm kampanya yerleşimleri `null` render eder; `/kampanyalar` 404 |
| `MEMBER_PRICE_AUDIENCE` | `"site"` | S-074(a) açık — §4 |

`page-status.ts` ile fark: page-status = sayfa var ama "Çok yakında" (pasif satır, panel). features = özellik **yok** (iptal edilebilir forum için doğru davranış: iptal edilen şey "yakında" diye vaat edilmez).
Uygulama: rota dosyasında `if (!FORUM_ENABLED) notFound();` (dosyanın en başında, `initLocale()`'den sonra); `site-nav.ts` `getSiteNav()` satırı `FORUM_ENABLED`'e göre ekler; `site-nav.test.ts`'e "kapalıyken satır yok" testi.

## 3. Hesap cephesi (`src/lib/account/`) — K-370

### 3.1 Dosyalar
| Dosya | İçerik |
|---|---|
| `types.ts` | **yazıldı** — `Member`, `Session`, `SessionHint`, `MembershipLevel`, `Address`, `Order*`, `AccountAdapter`, `AccountResult`, `AccountErrorCode`, `AccountCapabilities` |
| `index.ts` | Cephe: `account` nesnesi = seçili adaptör (`export { localAccountAdapter as adapter } from "./local-adapter"` — **tek değişen satır**) + `membershipLevelOf(member)`, `canUseMemberPrice(level)`, `safeReturnTo(param)` saf yardımcılar |
| `session-store.ts` | zustand (persist **yok**): `status: "unknown" \| "guest" \| "member"`, `session`, `refresh()`. Mount sonrası `adapter.getSession()` ile dolar; `adapter.subscribe` ile güncellenir |
| `session-hint.ts` | **Hafif** (adaptör import etmez): `gl-session-v1` localStorage okuma/yazma + `storage` olayı. Header bunu kullanır |
| `hooks.ts` | `useSession()`, `useMember()`, `useMembershipLevel()`, `useRequireMember(returnTo)`, `useRedirectIfMember(to)` |
| `schemas.ts` | `zod/mini` şemaları: e-posta, şifre, ad, görünen ad, telefon, adres, forum gövdeleri. Backend adaptörü de aynı şemaları kullanır |
| `avatar.ts` | İstemci görsel hattı (§3.5) |
| `local-adapter.ts` | Taklit adaptör (§3.3) |
| `local-crypto.ts` | PBKDF2 türetme/karşılaştırma (WebCrypto) |
| `*.test.ts` | `membershipLevelOf`, `canUseMemberPrice`, `safeReturnTo`, şemalar, `local-crypto` (node:test, WebCrypto Node'da var) |

### 3.2 Oturum ve hidrasyon
- Sunucu render'ı ve ilk istemci render'ı **oturumu bilmez** (`status: "unknown"`); sepet/favorilerle aynı desen (K-122). Bilinmeyen durumda iskelet; misafir/üye görünümü hidrasyondan sonra. CLS olmaması için iskelet aynı yükseklikte.
- **Header** yalnız `session-hint.ts`'i okur (`displayName`, `avatarThumb`, `level`): IndexedDB ve adaptör ilk yüke girmez. Hint yetkili değildir; hesap sayfaları adaptörden doğrular, süresi geçmiş/silinmiş hesapta hint temizlenir.
- "Beni hatırla": işaretli → 30 gün, hint `localStorage`; değilse oturum `sessionStorage`'da (tarayıcı kapanınca biter).
- Sekmeler arası: `storage` olayı (hint) + `BroadcastChannel("gl-account")` (profil/avatar değişikliği).

### 3.3 Taklit adaptör (bugün)
Depolama (`idb-keyval`, özel store `createStore("gl-account", "kv")`):

| Anahtar | Değer |
|---|---|
| `members` | `Record<id, Member>` |
| `cred:<id>` | `{ salt, hash, iterations }` — şifrenin kendisi **asla** |
| `email:<normalize>` | `id` (küçük harf + trim; Türkçe İ/ı `toLocaleLowerCase("tr")` **değil**, `toLowerCase()` — e-posta ASCII kabul edilir, IDN `punycode` gerekmez) |
| `avatar:<id>` | `Blob` (512 px webp) |
| `addresses:<id>` | `Address[]` |
| `verify:<email>` | `{ code, expiresAt }` |
| `reset:<token>` | `{ memberId, expiresAt }` (30 dk) |
| `forum:*` | §5.4 |

`capabilities = { outboundEmail: false, serverSession: false, sharedData: false, orders: false }`.

- **Şifre:** `crypto.subtle` PBKDF2-SHA256, 16 bayt rastgele tuz, 210 000 tekrar, 32 bayt; karşılaştırma sabit süreli. Bu bir güvenlik sınırı değildir (cihaza erişen herkes IndexedDB'yi okur); amaç düz metin saklamamak ve gerçek akışı (yanlış şifre hatası) taklit etmektir.
- **Kayıt → doğrulama:** `register` 6 haneli kod üretir, `verify:<email>`'e yazar. `outboundEmail: false` olduğundan e-posta gönderilemez → doğrulama ekranı kodu istemez, tek düğme "Hesabımı etkinleştir" ile `verifyEmail({ email, code })` çağrılır (kod ekran durumunda tutulur, gösterilmez). Backend adaptörüyle aynı ekran 6 haneli kod alanına döner (`capabilities.outboundEmail` belirler).
- **Şifre sıfırlama:** `requestPasswordReset` her zaman "gönderildi" der (hesap varlığı sızdırılmaz). Yerelde `deviceToken` döner → ekran doğrudan `/sifre-yenile?token=…`'a geçer (aynı cihazdaki hesap; başka bir şeyin kilidini açmaz). Backend'de token e-postadaki bağlantıyla gelir.
- **Hız sınırı:** yerelde 5 başarısız girişten sonra 60 sn bekleme (`rate-limited`), backend kendi sınırını uygular.
- **Siparişler:** checkout kapalı → `listOrders` boş dizi. Örnek sipariş verisi yalnız testlerde (`fixtures.ts`), arayüzde asla (K-018 ruhu: uydurma kayıt yok).
- **Favoriler ve sepet:** cihaz geneli kalır (`gl-fav-v1`, `gl-cart-v1`); hesaba bağlanmaz. Backend gelince adaptöre `mergeDeviceState({ favorites, cart })` eklenir ve giriş sonrası bir kez çağrılır (tip sözleşmesine şimdi eklenmedi, backend kararına bağlı).
- **Çok hesap:** aynı cihazda birden çok hesap açılabilir; oturum tek.

### 3.4 Backend'e geçiş
| Konu | Medusa v2 | Shopify Storefront |
|---|---|---|
| Kayıt/giriş | `/auth/customer/emailpass/register` + `/store/customers`; JWT veya oturum çerezi | `customerCreate`, `customerAccessTokenCreate` (veya yeni Customer Account API, OAuth) |
| Doğrulama/sıfırlama | auth reset-password + kendi e-posta modülü | `customerRecover`, `customerReset` |
| Adres/sipariş | `/store/customers/me/addresses`, `/store/orders` | `customer.addresses`, `customer.orders` |
| Avatar | Dosya modülü + müşteri `metadata.avatar` | Customer metafield + dosya (sınırlı) |
| Greenleaf bağı / üyelik düzeyi | Customer Group ("greenleaf-approved") | Customer tag + segment |
| Rol (moderatör) | metadata / ayrı admin | tag |

Geçiş adımı: yeni adaptör dosyası + `index.ts`'teki tek satır. `capabilities.serverSession: true` olduğunda korumalı sayfalar isteğe bağlı olarak `proxy.ts` ile sunucuda da korunabilir (bugün istemci korumalı, §4.3).

### 3.5 Profil fotoğrafı hattı (`avatar.ts`)
1. `<input type="file" accept="image/jpeg,image/png,image/webp">`; > 10 MB veya başka tür → `file-too-large` / `file-type` (HEIC kabul edilmez: çoğu tarayıcı çözemez; ipucu metni "JPG, PNG veya WEBP").
2. `createImageBitmap(file, { imageOrientation: "from-image" })`.
3. Kırpma: `react-easy-crop` (yuvarlak maske, yakınlaştırma; klavye ile oklar + `+/-`), kırpma diyaloğu `modal-layer` ile (K-293) açılır, bileşen `next/dynamic` ile yalnız diyalog açılınca yüklenir.
4. Canvas'a çiz → `toBlob("image/webp", 0.85)` 512×512; ayrıca 96×96 → data URL (`thumb`, ≤ 6 KB, header için).
5. Yeniden kodlama **EXIF/GPS verisini siler** (KVKK: konum sızmaz). Ham dosya hiçbir yerde saklanmaz.
6. `adapter.setAvatar({ image, thumb })`. Görüntülemede `getAvatarUrl()` → `URL.createObjectURL`, bileşen unmount'ta `revokeObjectURL`.
7. Avatar `next/image` ile değil düz `<img>` ile (blob URL; optimizer'a gitmez). Boyut sabit, `alt=""` (adın yanında dekoratif) veya ad yoksa `alt={displayName}`.

### 3.6 Güvenlik sınırları
- Tarayıcıdaki rol/üyelik düzeyi **görsel**dir; üye fiyatıyla satış, üyeye özel kupon, moderasyon yetkisi backend'de doğrulanır. Statik HTML'e üyeye özel kod/ayrıntı konmaz (§7.2).
- `?donus=` yönlendirmesi `safeReturnTo`: yalnız `/` ile başlayan, `//` ve `/\` ile başlamayan, protokolsüz iç yol; aksi `/hesap` (açık yönlendirme yok).
- Formlar: doğru `autocomplete` (`email`, `current-password`, `new-password`, `given-name`, `family-name`, `tel`, `address-line1`, `postal-code`), şifre göster/gizle düğmesi, `minlength=8`, üst sınır 128; şifre kuralı yalnız uzunluk + "e-postayla aynı olamaz" (NIST 800-63B; karmaşıklık zorlaması yok).
- Hiçbir şifre/e-posta analitik olayına, `console`'a veya URL'ye yazılmaz. Analitik olayları yalnız olay adı (`sign_up`, `login`, `forum_post`).
- UGC asla HTML olarak render edilmez (`dangerouslySetInnerHTML` forum/hesap klasörlerinde yasak; lint kuralı önerisi §9).

### 3.7 KVKK notları
- Kayıt formunda: aydınlatma metni bağlantısı (`/yasal/kvkk` — metin gelene kadar "Çok yakında" rozetli, K-182), **ayrı, işaretsiz** ticari ileti onayı (K-090 ile aynı ilke). Onay metin sürümü (`privacyNoticeVersion`) kaydedilir.
- Veri yalnız bu cihazda: kayıt formu ve forum yazma kutusunda tek satır şeffaflık notu önerilir (S-084).
- Hesabım → "Verilerim": **Verilerimi indir** (JSON, `exportData`) + **Hesabımı sil** (şifre onaylı, tüm IndexedDB kayıtları, avatar ve oturum silinir; forum gönderileri "Silinmiş üye" yazarına devredilir — backend'de politika ayrıca belirlenir).
- Forum: e-posta, soyad ve telefon hiçbir zaman yazar kartında yok; görünen ad ayrı alan.
- Backend'e geçmeden önce: aydınlatma metni, açık rıza metni, saklama süreleri, yurt dışı aktarım (barındırma yeri) uzman kontrolünden geçer (K-019). Yerel adaptörde kişisel veri işleyen taraf ziyaretçinin kendi tarayıcısıdır.

## 4. Üyelik düzeyi ve üye fiyatı (S-074a açık) — K-374
- `MembershipLevel = "guest" | "site" | "greenleaf"`; `membershipLevelOf(member)` = `greenleaf.status === "approved" ? "greenleaf" : "site"`.
- `canUseMemberPrice(level) = MEMBER_PRICE_AUDIENCE === "site" ? level !== "guest" : level === "greenleaf"`.
- **Gösterilen fiyatlar değişmez** (K-036: herkes "Fiyat" + "Üye fiyatı"nı görür). Anahtar yalnız şunları sürer: kart/PDP'de "Senin fiyatın" vurgusu (yalnız uygun üyede), sepette "Üye fiyatıyla toplam" satırının vurgusu, profilde "Greenleaf üyeliğimi bağla" bölümü (`MEMBER_PRICE_AUDIENCE === "greenleaf"` iken gösterilir; `site` iken de isteğe bağlı bölüm olarak kalabilir — ui-tasarimci).
- Greenleaf bağlama akışı: üye no girilir → `requestGreenleafLink` → durum `pending` ("Onay bekleniyor"). Yerelde sonsuza dek `pending` kalır; onay franchise/backend işidir.
- S-074(a) cevaplanınca yalnız `MEMBER_PRICE_AUDIENCE` değişir.

## 5. Rotalar ve akışlar — K-375

### 5.1 Rota listesi (hepsi `src/app/[lang]/(magaza)/` altında; yol adları her dilde aynı, K-323)
| Yol | İçerik | İndeks | Erişim |
|---|---|---|---|
| `/uye-ol` | Kısa fayda anlatımı + kayıt formu (S-074c önerisi; bugünkü Greenleaf yönlendirme içeriği yerine) | index (sayfa aktifken) | Misafir; üye → `/hesap` |
| `/uye-ol/dogrula?eposta=` | Doğrulama ekranı | noindex | Kayıt sonrası |
| `/giris?donus=` | Giriş | noindex | Misafir; üye → `donus` |
| `/sifremi-unuttum` | E-posta iste | noindex | Herkes |
| `/sifre-yenile?token=` | Yeni şifre | noindex | Token'lı |
| `/hesap` | Misafir: giriş/kayıt kartı + cihaz sepeti/favoriler (bugünkü K-310). Üye: panel (selam, avatar, özet kartları, kampanyalar, son forum etkinliği) | noindex | Herkes |
| `/hesap/profil` | Ad, görünen ad, telefon, avatar, şifre değiştir, Greenleaf bağı, iletişim izni | noindex | Üye |
| `/hesap/adresler` | Adres listesi + ekle/düzenle (diyalog) | noindex | Üye |
| `/hesap/siparisler` · `/hesap/siparisler/[no]` | Liste (bugün boş durum) / ayrıntı | noindex | Üye |
| `/hesap/favoriler` | `FavoritesList` (cihaz favorileri) — `/favoriler` herkese açık kalır | noindex | Üye |
| `/hesap/kampanyalar` | Uygun kampanyalar + kodlar | noindex | Üye |
| `/hesap/forum` | Konularım / yanıtlarım | noindex | Üye, `FORUM_ENABLED` |
| `/hesap/verilerim` | Verilerimi indir, hesabımı sil | noindex | Üye |
| `/forum` | Kategoriler + son konular + arama | noindex (yerel adaptör), backend'de index | Herkes |
| `/forum/[kategori]` | Konu listesi (sıralama, sayfalama K-201 bileşeniyle) | aynı | Herkes |
| `/forum/[kategori]/[konu]` | `konu = {slug}-{id}`; eski slug → doğru adrese `redirect` | aynı | Herkes; yanıt için üye |
| `/forum/yeni-konu?kategori=&urun=` | Konu açma | noindex | Üye |
| `/kampanyalar` · `/kampanyalar/[slug]` | Aktif kampanyalar / ayrıntı | index (yalnız `audience: all` ayrıntıları) | Herkes |

- `/kayit`, `/uyelik` → `/uye-ol` (307); `/hesabim` → `/hesap`.
- Sayfa iskeleti statik (Cache Components); `searchParams` okuyan kısımlar `<Suspense>` içinde. `generateStaticParams`: forum kategorileri (config'den); konu sayfaları istekte render (yerelde kabuk + istemci veri).
- noindex: `robots: { index: false, follow: true }` (mevcut `/hesap` deseni). Forumun indekslenmesi `forumAdapter.capabilities.sharedData`'ya bağlı tek yardımcıdan (`forumRobots()`), seo-uzmani'ne devir.
- Menü (K-266): `siteNav`'a "Forum" (rehber grubu, `FORUM_ENABLED`), "Kampanyalar" (alışveriş, `CAMPAIGNS_ENABLED`); hesap satırı mevcut. Header hesap paneli: misafir → "Giriş yap" + "Üye ol"; üye → avatar + görünen ad, "Hesabım", "Profil", "Forum", "Çıkış yap".
- `/uye-ol` bugün K-314 ile pasif. G-030 tamamlanınca `page-status.ts`'te `"/uye-ol": true` yapılması Orkestratör/kullanıcı kararıdır (S-085). Pasifken `/giris` ve kayıt bağlantıları da "Çok yakında" gösterir (`isPagePassive("/uye-ol")` tek kaynak).

### 5.2 Korumalı sayfa davranışı
- `useRequireMember(returnTo)`: `unknown` → iskelet; `guest` → `router.replace("/giris?donus=" + encode(returnTo))`; `member` → içerik. Yönlendirme `replace` (geri tuşu döngüsü yok), dil öneki `localizeHref` ile korunur.
- `useRedirectIfMember("/hesap")`: `/giris`, `/uye-ol`, `/sifremi-unuttum` üyeyi panele gönderir (`donus` varsa ona).
- Forum yazma: misafir "Yanıtla"ya basarsa satır içi kart "Yanıt yazmak için giriş yap" + `donus` ile; yazılmış taslak `sessionStorage` (`gl-forum-draft:<konu>`) korunur, girişten sonra geri yüklenir.
- Oturum süresi biterse açık formda veri kaybolmaz: gönderimde `not-signed-in` → aynı taslak mekanizması.

### 5.3 Akış diyagramları
```
KAYIT
/uye-ol ──form geçerli──► adapter.register ──ok──► /uye-ol/dogrula?eposta=…
   │  email-taken ──► alan hatası + "Giriş yap" / "Şifremi unuttum" bağlantıları
   ▼
/uye-ol/dogrula
   outboundEmail=false: "Hesabımı etkinleştir" ──► verifyEmail ──► oturum açılır ──► /hesap (hoş geldin şeridi, profil fotoğrafı ekle önerisi)
   outboundEmail=true : 6 haneli kod / e-posta bağlantısı ──► verifyEmail ──► /hesap ; "Kodu tekrar gönder" (60 sn bekleme)

GİRİŞ
/giris?donus=X ──► signIn ──ok──► safeReturnTo(X) ?? /hesap
   invalid-credentials ──► form üstü genel hata (hangi alanın yanlış olduğu söylenmez)
   email-not-verified  ──► /uye-ol/dogrula?eposta=…
   rate-limited        ──► bekleme süresi mesajı

ŞİFRE SIFIRLAMA
/sifremi-unuttum ──► requestPasswordReset ──► "E-posta adresin kayıtlıysa bağlantı gönderdik" (her durumda aynı)
   outboundEmail=false ve deviceToken var ──► doğrudan /sifre-yenile?token=…
/sifre-yenile?token= ──► resetPassword ──ok──► /giris (başarı şeridi) ; token-expired ──► /sifremi-unuttum'a dön bağlantısı

ÇIKIŞ: signOut ──► hint silinir ──► BroadcastChannel ──► korumalı sayfadaki sekmeler /giris'e
```

## 6. Forum — K-372

### 6.1 Veri modeli (`src/lib/forum/types.ts`, yazıldı)
- `ForumCategory` (config: `src/config/forum.ts` → slug, sıra, `staffOnly`; başlık/açıklama `forum.category.<slug>.*` ui-text). Başlangıç önerisi: `duyurular` (staffOnly), `cilt-bakimi`, `sac-ve-vucut`, `ev-ve-temizlik`, `setler-ve-kullanim`, `siparis-ve-uyelik`, `genel`. Son liste içerik işidir (FRANCHISE), yapı şimdi kurulur.
- `ForumTopic` (başlık, düz metin gövde, `locale`, `pinned`, `locked`, `answered` + `acceptedReplyId` — soru-cevap, `productCodes` ≤ 3 ürün kartı, `helpfulCount`), `ForumReply` (düz liste, iç içe yanıt yok), `ForumAuthor` (yalnız görünen ad, avatar, düzey, rol, `official`).
- Durumlar: `published | pending | hidden | deleted`; gizli/silinmiş gönderi yerinde "Bu ileti kaldırıldı" satırı (konu akışı bozulmaz).
- Sınırlar `FORUM_LIMITS` (başlık 10–120, gövde 20–5000, yanıt 2–3000, 10 dakikada 5 gönderi).

### 6.2 Gövde biçimi
Düz metin; satır sonları korunur (`whitespace-pre-line`); URL'ler `rel="ugc nofollow noopener" target="_blank"` bağlantıya çevrilir (küçük saf fonksiyon `linkify.ts`, test'li; bağımlılık yok). Markdown/HTML yok. Ürün bahsi yalnız `productCodes` ile (yazma kutusunda arama `/api/arama` üzerinden ürün seçici).

### 6.3 Moderasyon ve şikayet (yer tutucu)
- Her gönderide "Bildir" → diyalog: sebep (`spam`, `hakaret`, `saglik-iddiasi`, `kisisel-veri`, `satis-reklam`, `diger`) + isteğe bağlı not → `report`. Yerelde kaydedilir, kimseye ulaşmaz; teşekkür mesajı nötr.
- Forum kuralları sayfası/kutusu (ilk gönderiden önce kabul, `forumTermsVersion`): tıbbi/tedavi iddiası yok (TİTCK, CLAUDE.md kural 6 forum için de geçerli), satış/WhatsApp yönlendirmesi yok (K-010), kişisel veri paylaşımı yok. Metin icerik-editoru'nda.
- `premoderation` yeteneği: açıkken yeni gönderi `pending`, yazarına "Onay bekliyor" rozeti. Moderatör arayüzü bu fazda yok; `moderate?()` imzası ayrıldı.
- Hız sınırı + aynı metni tekrar gönderme engeli (istemci) — backend kendi korumasını kurar.

### 6.4 Taklit forum adaptörü
- Aynı IndexedDB store'u, `forum:topics`, `forum:replies:<topicId>`, `forum:reports`, `forum:helpful:<memberId>` anahtarları. `capabilities = { sharedData: false, premoderation: false }`.
- **Uydurma üye/konuşma yok** (K-018 ruhu). Tek tohum: `duyurular` kategorisinde `official: true` yazarlı "Foruma hoş geldin / kurallar" sabitlenmiş konusu (metin içerik işi; yoksa tohum yok). Boş kategorilerde tasarlanmış boş durum ("İlk soruyu sen sor").
- `sharedData: false` iken forum sayfaları noindex ve yazma kutusunda S-084 şeffaflık satırı.

### 6.5 Forum hareket/performans
Forum sayfaları animasyon ağırlığı taşımaz (mevcut `data-motion` girişleri yeterli); liste sayfaları DOM bütçesi K-295 (sayfa başına 20 konu).

## 7. Üyelere özel kampanyalar — K-373
ui-tasarimci K-359 (`docs/tasarim/briefler/ana-sayfa-v3.md` §6) ile hizalıdır: alan adları ve gösterim kuralları oradan; bu bölüm veri katmanını ekler.

### 7.1 Model (`src/lib/campaigns/types.ts`, yazıldı)
- `CampaignDef` (K-359 şekli): `id`, `status` (`active`/`draft`), `audience`, `startsAt`/`endsAt` (Europe/Istanbul ofsetli ISO, bitiş hariç, `null` = süresiz), `priority`, `eyebrow`, `title`, `teaser`, `body`, `media` (K-102), `theme`, `cta { label, href }` (iç yol; boş/`#` doğrulama hatası, K-182), `target` (`products` ≤ 4 kod / `category` / `collection`), `showCountdown`, `code`.
- **Eklemeler (K-359'u genişletir):** `audience` için üçüncü değer `greenleaf` (S-074a: yalnız onaylı Greenleaf üyeleri); `placements` (`home` varsayılan, `mega`, `announcement`, `account`, `listing`); `teaser` (kilitli kartta herkese görünen kısa metin); `code` (kupon, yalnız uygun üyeye).
- Kaynak: `data/content/campaigns.{tr,en,ru}.json` (dil başına tam kayıt, mevcut sss/blog deseni). Dosyalar arasında id, tarih, audience, target aynı olmalı → `campaigns.test.ts`. Gerçek kampanyalar FRANCHISE listesine (K-336); bugün boş dizi.
- `benefit` alanı **yok**: indirim yüzdesi/tutarı şimdilik yalnız metin (S-079 açık). Backend gelince kural backend'de yaşar, kart yalnız metni gösterir.

### 7.2 Cephe (`src/lib/campaigns/index.ts` + saf `select.ts`)
- Sunucu: `getCampaignCards(placement)` → `CampaignCard[]`. `"use cache"` + `cacheLife("hours")` + `cacheTag("campaigns")`. `draft` ve önizleme saatinde zaten bitmiş kayıtlar düşer; `target` çözülür (satışta olmayan ürün kodu düşer, `regulatedCategories` hedefi doğrulama hatası, K-095); `media` boyut/blur `stock-images.json`'dan.
- **Statik güvenlik:** `audience !== "all"` kartta `body = null`, `code` hiç yok. Ayrıntı yalnız hesap cephesinden: `account.getMemberCampaignDetails(id)` (bugün json'dan — yerel üyelik görsel olduğundan buradaki ayrıntı sır değildir; backend'de kimlikli uç nokta ve gerçek kupon doğrulaması).
- İstemci (saf, test'li): `getActiveCampaigns(cards, { now, viewer })` — `now ∈ [startsAt, endsAt)`, `priority` azalan, sonra `startsAt` azalan; `viewer.level` yalnız kilitli/açık görünümü belirler, kartı gizlemez (üyelere özel kampanya misafire teaser olarak görünür, K-359).
- Neden iki aşama: Cache Components ön-render'ında sunucu `Date.now()` okuyamaz (okursa sayfa dinamikleşir) ve ön-render saati bayatlar. Sunucu adayları daraltır, istemci hidrasyonda kesin filtreyi uygular. Hidrasyondan önce sunucunun sıraladığı ilk kart çizilir (CLS 0); istemci filtresi onu düşürürse yedek içeriğe yumuşak geçiş.
- Backend: Medusa Promotions + Campaigns (customer group kuralı), Shopify Discounts + customer segment. Adaptör `CampaignDef` üretir; kart sözleşmesi değişmez.

### 7.3 Ana sayfa kampanya alanı (K-348; görsel K-359/G-028)
- Sunucu: `const cards = await getCampaignCards("home")` → istemci `CampaignSlot cards={cards} fallback={home.campaignFallback}` (`storefront.ts › home.campaignFallback: "premium-collection" | "none"`, S-078; anahtarı G-030'da frontend-mimar ekler).
- Görünüm (`useMembershipLevel()` + `canSeeCampaign(audience, level)`):
  - `all` → tam kart.
  - `members`/`greenleaf` + uygun üye → tam kart; `body` + `code` istemcide yüklenir ("Kodu kopyala").
  - Uygun değil → "Üyelere özel" rozeti + teaser + CTA: misafire "Üye ol ve yararlan" (`/uye-ol` pasifse "Çok yakında" rozetli pasif düğme, K-208) ve ikincil "Giriş yap"; `site` düzeyindeki üyeye `greenleaf` kampanyasında "Greenleaf üyeliğini bağla" → `/hesap/profil#greenleaf`.
- Geri sayım (`showCountdown`, ≤ 14 gün, dakika çözünürlüğü) istemci yaprağında; sıfıra inince sessizce yedeğe geçer.
- Diğer yerleşimler (`mega` = bugünkü `megaCampaign` yuvasının yerini alır, `announcement`, `account`, `listing`) aynı kart sözleşmesiyle; G-030 `home` (G-031 ile ortak), `account` ve `/kampanyalar`'ı kurar.

## 8. Bağımlılıklar — K-376 (K-256 gereği hazır küçük kütüphaneler)
| Paket | Boyut (gz, yaklaşık) | Nerede | Gerekçe / alternatif |
|---|---|---|---|
| `idb-keyval` ^6 | ~0,6 KB | yalnız `local-adapter` (tembel; adaptör hesap/forum rotalarında yüklenir) | Avatar `Blob`'u localStorage'a sığmaz (5 MB, string); ham IndexedDB API'si için elle sarmalayıcı yazmak yerine en küçük hazır paket. `dexie` (~25 KB) gereksiz ağır |
| `zod` ^4 (`zod/mini` girişi) | ~2–4 KB (kullanılan doğrulayıcılar) | `schemas.ts` (form rotaları + adaptör) | Şemalar backend adaptörüyle paylaşılır (Medusa da zod kullanır). `react-hook-form` **eklenmez**: React 19 `useActionState` + yerel `<form>` + şema yeterli; tek bir `useFormErrors` yardımcısı. `valibot` (~1 KB) eşdeğer alternatif |
| `react-easy-crop` ^5 | ~6 KB | yalnız avatar kırpma diyaloğu (`next/dynamic`) | Dokunma/sürükleme/yakınlaştırmalı kırpma elle yazılmaz. Küçültme/yeniden kodlama canvas ile (`browser-image-compression` ~20 KB gereksiz) |

Göreli tarih (`Intl.RelativeTimeFormat`), metin bağlantılama, PBKDF2 (WebCrypto) için paket yok. Ekleme G-030'da frontend-gelistirici tarafından `npm i idb-keyval zod react-easy-crop` ile yapılır; bu belge gerekçe kaydıdır (TEKNIK-TASARIM §1'e G-030 sonunda satır eklenecek — frontend-mimar).

## 9. Performans ve kalite
- Global ilk yük JS'ine ek: yalnız `session-hint.ts` + header hesap düğmesindeki avatar/ad (≤ 1,5 KB gz). `npm run perf:js` ile ölçülür, K-263 tavanı (≤ 220 KB gz) korunur.
- Hesap/forum rotaları: rota başına uygulama payı ≤ +15 KB gz (kırpıcı hariç, o tembel).
- Erişilebilirlik: her alan görünür `<label>`; hata `aria-describedby` + `aria-invalid`; gönderim sonrası ilk hatalı alana odak; özet hata bölgesi `role="alert"`; şifre göster/gizle `aria-pressed`; doğrulama kodu alanı tek `<input inputmode="numeric" autocomplete="one-time-code">` (6 kutu değil); sıralı başlık hiyerarşisi; forum yanıt sayısı ve "Cevap" rozetleri metinle (yalnız renk değil).
- i18n: tüm metinler `auth.*`, `account.*`, `forum.*`, `campaign.*` ui-text anahtarlarında, üç dilde (`translations.test.ts` eksik yakalar); UGC çevrilmez, konu `locale` alanıyla etiketlenir, liste varsayılan olarak geçerli dili gösterir + "Tüm diller" seçeneği; tarihler `INTL_TAGS`.
- Lint önerisi: `src/lib/account`, `src/lib/forum`, `src/components/account`, `src/components/forum` için `no-restricted-syntax` ile `dangerouslySetInnerHTML` ve `"use server"` yasağı; bileşenlerde `@/lib/account/local-adapter` importu yasağı (`no-restricted-imports`). G-030 sonunda frontend-mimar ekler.
- Testler (node:test): şemalar, `safeReturnTo`, `membershipLevelOf`/`canUseMemberPrice`, `linkify`, kampanya tarih/hedef seçimi (`campaigns/select.ts` saf fonksiyon), PBKDF2 doğrula/yanlış.

## 10. Açık noktalar
- **S-074(a)** üye fiyatı kapsamı — `MEMBER_PRICE_AUDIENCE` ile iki durum destekli.
- **S-084** "Bilgilerin şimdilik yalnız bu cihazda saklanır" şeffaflık satırı (kayıt + forum yazma) — öneri: evet.
- **S-085** `/uye-ol`'un K-314 pasifliğinden çıkması ve site kayıt formuna dönüşmesi — öneri: G-030 bitince açılsın.
- Backend seçimi (Medusa/Shopify) ve forum servisi seçimi — backend fazında; bu tasarım ikisini de bekler.
