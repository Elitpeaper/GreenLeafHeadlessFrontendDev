/**
 * SAMPLE forum content (K-378): pseudonymous members and conversations so the forum is not empty while there is no
 * backend. One file, replaced by real data when the forum service arrives. No real names, no health claims, no sales
 * talk (the forum rules forbid them). Read-only: the local adapter merges it with what the visitor writes.
 */
import { slugify } from "./slug";
import type { ForumAuthor, ForumLocale } from "./types";
import type { StoredReply, StoredTopic } from "./stored";

const joined = "2026-11-20T09:00:00+03:00";
const author = (id: string, displayName: string, official = false): ForumAuthor => ({
  id,
  displayName,
  avatarUrl: null,
  level: "site",
  roles: official ? ["moderator"] : ["member"],
  official,
  joinedAt: joined,
});

export const SAMPLE_AUTHORS: Record<string, ForumAuthor> = Object.fromEntries(
  [
    author("official", "Greenleaf Türkiye", true),
    author("s1", "YesilYaprak"),
    author("s2", "SabahCayi"),
    author("s3", "CiltDostu"),
    author("s4", "GunesliGun"),
    author("s5", "RafKomsusu"),
    author("s6", "GreenSprout"),
    author("s7", "MorningDew"),
    author("s8", "QuietPine"),
    author("s9", "Зелёный_лист"),
    author("s10", "Утренняя_роса"),
    author("s11", "Тихая_сосна"),
  ].map((a) => [a.id, a]),
);

type T = [id: string, cat: string, locale: ForumLocale, authorId: string, createdAt: string, title: string, body: string, opts?: Partial<StoredTopic>];
type R = [id: string, topicId: string, authorId: string, createdAt: string, body: string, helpful?: number];

const TOPICS: T[] = [
  ["t001", "duyurular", "tr", "official", "2026-12-01T10:00:00+03:00", "Foruma hoş geldin: kısa kurallar",
    "Burası Greenleaf ürünlerini kullananların soru sorduğu ve deneyim paylaştığı alan.\n\n1. Saygılı ol; kişileri değil fikirleri tartış.\n2. Ürünler için tedavi edici veya hastalık iddiası içeren yorumlar yazma; sağlık sorunların için bir uzmana başvur.\n3. Satış, reklam veya özel mesaj/telefon yönlendirmesi yapma.\n4. Kendi veya başkasının kişisel bilgilerini (telefon, adres, e-posta) paylaşma.\n\nUygunsuz bir ileti görürsen \"Bildir\" bağlantısını kullanabilirsin.", { pinned: true, locked: true, helpful: 12 }],
  ["t002", "cilt-bakimi", "tr", "s1", "2026-12-04T09:20:00+03:00", "Karma cilt için sabah rutini nasıl olmalı?",
    "Alnım ve burnum gün içinde parlıyor, yanaklarım ise normal. Sabahları sade bir rutin kurmak istiyorum. Siz hangi adımları, hangi sırayla uyguluyorsunuz?", { acceptedReplyId: "r002", helpful: 4 }],
  ["t003", "sac-ve-vucut", "tr", "s2", "2026-12-06T18:05:00+03:00", "Duş sonrası vücut bakımında hangi sırayı izliyorsunuz?",
    "Duştan sonra havluyla hafifçe kurulanıp hemen nemlendirici sürüyorum. Sizin alışkanlıklarınız nasıl? Kış aylarında değiştirdiğiniz bir şey var mı?", { helpful: 2 }],
  ["t004", "setler-ve-kullanim", "tr", "s4", "2026-12-09T12:40:00+03:00", "Hediye için set seçerken nelere bakıyorsunuz?",
    "Arkadaşıma doğum günü hediyesi olarak bir bakım seti almayı düşünüyorum. İçerik, ambalaj, fiyat... Sizce hangisi daha önemli?", { helpful: 3 }],
  ["t005", "siparis-ve-uyelik", "tr", "s5", "2026-12-12T16:15:00+03:00", "Üye fiyatı ne zaman geçerli olacak?",
    "Ürün sayfalarında hem fiyatı hem üye fiyatını görüyorum. Satın alma ne zaman açılacak, üye fiyatından nasıl yararlanacağız?", { acceptedReplyId: "r008", helpful: 6 }],
  ["t006", "ev-ve-temizlik", "tr", "s3", "2026-12-15T20:30:00+03:00", "Çamaşır ve bulaşık ürünlerinde deneyimlerinizi paylaşır mısınız?",
    "Ev temizliği kategorisindeki ürünleri denemek istiyorum. Kullanan varsa köpürme, koku ve kullanım miktarı hakkında ne düşünüyor?", { helpful: 1 }],

  ["t101", "duyurular", "en", "official", "2026-12-01T10:05:00+03:00", "Welcome to the forum: short rules",
    "This is the place where people using Greenleaf products ask questions and share experiences.\n\n1. Be respectful; discuss ideas, not people.\n2. Do not post therapeutic or disease claims about products; see a professional for health concerns.\n3. No sales, advertising or requests to move to private messages or phone.\n4. Do not share personal details (phone, address, e-mail), yours or anyone else's.\n\nIf you see an inappropriate post, use the \"Report\" link.", { pinned: true, locked: true, helpful: 7 }],
  ["t102", "cilt-bakimi", "en", "s6", "2026-12-05T08:45:00+03:00", "Layering a morning routine for combination skin",
    "My forehead gets shiny by noon while my cheeks stay comfortable. I want a light morning routine. Which steps do you use, and in what order?", { acceptedReplyId: "r102", helpful: 3 }],
  ["t103", "siparis-ve-uyelik", "en", "s8", "2026-12-11T14:10:00+03:00", "When does member pricing apply?",
    "Product pages show both the price and the member price. When will ordering open, and how do we get the member price?", { acceptedReplyId: "r104", helpful: 4 }],

  ["t201", "duyurular", "ru", "official", "2026-12-01T10:10:00+03:00", "Добро пожаловать на форум: краткие правила",
    "Здесь пользователи продукции Greenleaf задают вопросы и делятся опытом.\n\n1. Уважайте собеседников: обсуждайте идеи, а не людей.\n2. Не пишите о лечебном действии продуктов и о заболеваниях; по вопросам здоровья обращайтесь к специалисту.\n3. Без продаж, рекламы и просьб перейти в личные сообщения или на телефон.\n4. Не публикуйте личные данные (телефон, адрес, e-mail) — свои и чужие.\n\nЕсли заметили неуместное сообщение, воспользуйтесь ссылкой «Пожаловаться».", { pinned: true, locked: true, helpful: 5 }],
  ["t202", "cilt-bakimi", "ru", "s9", "2026-12-07T10:30:00+03:00", "Как составить утренний уход для комбинированной кожи?",
    "Лоб и нос к обеду блестят, а щёки остаются комфортными. Хочется лёгкий утренний уход. Какие шаги и в каком порядке вы используете?", { acceptedReplyId: "r202", helpful: 2 }],
  ["t203", "siparis-ve-uyelik", "ru", "s11", "2026-12-13T11:20:00+03:00", "Когда начнёт действовать цена для участников?",
    "На страницах товаров вижу и обычную цену, и цену для участников. Когда откроется оформление заказа и как получить цену для участников?", { acceptedReplyId: "r204", helpful: 3 }],
];

const REPLIES: R[] = [
  ["r001", "t002", "s3", "2026-12-04T11:00:00+03:00", "Ben sırayla yüz temizleme, tonik, hafif bir nemlendirici ve gündüz kremi kullanıyorum. Parlayan bölgelere az, yanaklara biraz daha fazla ürün sürmek işime yarıyor."],
  ["r002", "t002", "s2", "2026-12-04T13:25:00+03:00", "Sade başla: temizleyici, nemlendirici, güneş koruyucu. Üç adım yeterli. Ürün eklemeyi bir hafta arayla, teker teker yap; hangisinin sana uyduğunu daha net görürsün.", 5],
  ["r003", "t002", "s1", "2026-12-04T15:00:00+03:00", "Teşekkürler, bu hafta üç adımla deniyorum."],
  ["r004", "t003", "s4", "2026-12-06T19:10:00+03:00", "Ben de aynısını yapıyorum. Kışın daha yoğun kıvamlı bir krem tercih ediyorum, özellikle dirsek ve dizlere."],
  ["r005", "t003", "s5", "2026-12-07T08:00:00+03:00", "Suyun çok sıcak olmaması da fark yaratıyor, bunu da ekleyeyim."],
  ["r006", "t004", "s2", "2026-12-09T13:30:00+03:00", "Bence kişinin alışkanlığına uygun olması en önemlisi. Günlük kullandığı adımlardan oluşan bir set daha çok işe yarar."],
  ["r007", "t004", "s3", "2026-12-09T17:45:00+03:00", "Ambalajı özenli bir set hediyede fark yaratıyor, ama içerik listesine de bakmanı öneririm."],
  ["r008", "t005", "official", "2026-12-12T17:30:00+03:00", "Merhaba! Online sipariş altyapısı hazırlanıyor; açıldığında bu sitede duyuracağız. Üye fiyatını şimdiden her ürün sayfasında görebilirsin.", 4],
  ["r009", "t005", "s5", "2026-12-12T18:05:00+03:00", "Anladım, teşekkürler. Takipteyim."],
  ["r101", "t102", "s7", "2026-12-05T10:00:00+03:00", "I do cleanser, a light moisturiser and sunscreen. Adding one product at a time helps you see what works for you."],
  ["r102", "t102", "s8", "2026-12-05T12:20:00+03:00", "Keep it to three steps in the morning: cleanse gently, moisturise, protect from the sun. You can add a toner later if you miss it.", 3],
  ["r103", "t103", "official", "2026-12-11T15:00:00+03:00", "Hello! The ordering system is being prepared; we will announce it on this site when it opens.", 2],
  ["r104", "t103", "s6", "2026-12-11T16:40:00+03:00", "Thanks, I will keep an eye on the announcements."],
  ["r201", "t202", "s10", "2026-12-07T12:00:00+03:00", "Я использую очищение, лёгкий крем и средство с SPF. Новые продукты добавляю по одному."],
  ["r202", "t202", "s11", "2026-12-07T14:10:00+03:00", "Начните с трёх шагов: мягкое очищение, увлажнение, защита от солнца. Остальное можно добавить позже.", 2],
  ["r203", "t203", "official", "2026-12-13T12:00:00+03:00", "Здравствуйте! Система оформления заказов готовится; мы сообщим на сайте, когда она откроется.", 2],
  ["r204", "t203", "s9", "2026-12-13T13:15:00+03:00", "Спасибо, буду следить за новостями."],
];

export const SAMPLE_TOPICS: StoredTopic[] = TOPICS.map(([id, categorySlug, locale, authorId, createdAt, title, body, opts]) => ({
  id,
  slugBase: slugify(title),
  categorySlug,
  title,
  body,
  authorId,
  locale,
  status: "published",
  pinned: false,
  locked: false,
  acceptedReplyId: null,
  productCodes: [],
  helpful: 0,
  createdAt,
  editedAt: null,
  ...opts,
}));

export const SAMPLE_REPLIES: StoredReply[] = REPLIES.map(([id, topicId, authorId, createdAt, body, helpful]) => ({
  id,
  topicId,
  authorId,
  body,
  status: "published",
  helpful: helpful ?? 0,
  createdAt,
  editedAt: null,
}));
