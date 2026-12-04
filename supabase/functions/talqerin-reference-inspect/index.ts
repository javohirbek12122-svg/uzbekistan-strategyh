import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Content-Type": "application/json; charset=utf-8",
  "Cache-Control": "no-store"
};
const REFERENCES: Record<string, any> = {"001":{"name":"Quizlet","domain":"quizlet.com","logoDomain":"quizlet.com","url":"https://quizlet.com/","kind":"O‘quv testi va kartochkalar","summary":"Mavzu bo‘yicha savol-javob va takrorlash kartochkalari yaratish uchun ta’lim platformasi.","availabilityNote":""},"002":{"name":"MyStudyLife","domain":"mystudylife.com","logoDomain":"mystudylife.com","url":"https://mystudylife.com/","kind":"O‘quv rejalashtirgichi","summary":"Dars jadvali, uy vazifalari va imtihonlarni bitta o‘quv rejasida kuzatish vositasi.","availabilityNote":""},"003":{"name":"Anki","domain":"ankiweb.net","logoDomain":"ankiweb.net","url":"https://apps.ankiweb.net/","kind":"Spaced-repetition kartochkalari","summary":"Ma’lumotni vaqt oralig‘i bilan takrorlashga mo‘ljallangan kartochkalar tizimi.","availabilityNote":""},"004":{"name":"WebUntis","domain":"untis.at","logoDomain":"untis.at","url":"https://www.untis.at/en/products/webuntis/online-timetable-scheduling","kind":"Dars jadvali boshqaruvi","summary":"Maktab dars jadvallarini tuzish, solishtirish va vaqt to‘qnashuvlarini aniqlashga yordam beradigan tizim.","availabilityNote":""},"005":{"name":"Wordwall","domain":"wordwall.net","logoDomain":"wordwall.net","url":"https://wordwall.net/","kind":"Interaktiv til mashqlari","summary":"So‘zlar tartibini tiklash kabi interaktiv mashqlar va o‘quv o‘yinlarini yaratish platformasi.","availabilityNote":""},"006":{"name":"America.edu — Word Frequency","domain":"america.edu","logoDomain":"america.edu","url":"https://america.edu/educational-tools/word-frequency/","kind":"So‘z chastotasi tahlili","summary":"Matndagi so‘zlar takrorlanish soni va ulushini ko‘rsatadigan brauzer vositasi.","availabilityNote":""},"007":{"name":"Goodreads","domain":"goodreads.com","logoDomain":"goodreads.com","url":"https://www.goodreads.com/","kind":"Shaxsiy kitob javoni","summary":"O‘qilgan, o‘qilayotgan va keyin o‘qiladigan kitoblarni javonlarga ajratish va kuzatish platformasi.","availabilityNote":""},"008":{"name":"BookCrossing","domain":"bookcrossing.com","logoDomain":"bookcrossing.com","url":"https://www.bookcrossing.com/home","kind":"Kitob almashish hamjamiyati","summary":"Kitoblarni boshqalar bilan ulashish, kitob sayohatini kuzatish va kitobxonlar hamjamiyatini bog‘lash loyihasi.","availabilityNote":""},"009":{"name":"Forage","domain":"theforage.com","logoDomain":"theforage.com","url":"https://www.theforage.com/","kind":"Virtual kasbiy simulyatsiyalar","summary":"Turli kasblardagi vazifalarni virtual simulyatsiyalar orqali o‘rganish uchun platforma.","availabilityNote":"Tashqi platformaning yosh, hudud va ro‘yxatdan o‘tish talablarini alohida tekshiring; bu TALQERIN orqali ishga joylashish va’dasi emas."},"010":{"name":"Trello","domain":"trello.com","logoDomain":"trello.com","url":"https://trello.com/","kind":"Kanban vazifalar taxtasi","summary":"Vazifalarni ustunlar va kartalar orqali rejalash, holatini o‘zgartirish va jamoa ishini ko‘rish vositasi.","availabilityNote":""},"011":{"name":"Asana","domain":"asana.com","logoDomain":"asana.com","url":"https://asana.com/resources/asana-tips-workload","kind":"Jamoa ish yukini boshqarish","summary":"Jamoa a’zolari, vazifalar va ish sig‘imini bir joyda ko‘rib, yuklamani muvozanatlash platformasi.","availabilityNote":"Ayrim workload imkoniyatlari tarif yoki tashkilot obunasiga bog‘liq bo‘lishi mumkin."},"012":{"name":"Miro","domain":"miro.com","logoDomain":"miro.com","url":"https://miro.com/templates/decision-matrix/","kind":"Qaror matritsasi","summary":"Variantlarni mezonlar bo‘yicha ballash, vazn berish va jamoa bilan solishtirish uchun vizual shablonlar.","availabilityNote":""},"013":{"name":"Decidim","domain":"decidim.org","logoDomain":"decidim.org","url":"https://decidim.org/","kind":"Fuqarolar ishtiroki platformasi","summary":"Jamoatchilik takliflari, muhokamalar va ishtirokchi qaror jarayonlarini tashkil etishga mo‘ljallangan ochiq platforma.","availabilityNote":""},"014":{"name":"Taskrabbit","domain":"taskrabbit.com","logoDomain":"taskrabbit.com","url":"https://www.taskrabbit.com/","kind":"Mahalliy xizmatlar bozori","summary":"Uy ta’miri, yig‘ish va boshqa kundalik xizmatlar uchun mutaxassis topish va buyurtma berish platformasi.","availabilityNote":"Xizmat qamrovi mamlakat va shaharga bog‘liq; bu havola O‘zbekistonda xizmat mavjudligini anglatmaydi."},"015":{"name":"Sherwin-Williams Paint Calculator","domain":"sherwin-williams.com","logoDomain":"sherwin-williams.com","url":"https://www.sherwin-williams.com/en-us/color/color-tools/paint-calculator","kind":"Bo‘yoq miqdori kalkulyatori","summary":"Xona yoki sirt o‘lchamlaridan kelib chiqib taxminiy bo‘yoq miqdorini hisoblash vositasi.","availabilityNote":""},"016":{"name":"Earth911","domain":"earth911.com","logoDomain":"earth911.com","url":"https://search.earth911.com/","kind":"Qayta ishlash punktlari qidiruvi","summary":"Material turi bo‘yicha qayta ishlash va topshirish punktlarini qidirishga yordam beradigan katalog.","availabilityNote":"Katalog asosan Shimoliy Amerika punktlariga yo‘naltirilgan; O‘zbekiston bo‘yicha natijalar bo‘lmasligi mumkin."},"017":{"name":"RapidTables — Electricity Bill Calculator","domain":"rapidtables.com","logoDomain":"rapidtables.com","url":"https://www.rapidtables.com/calc/electric/electricity-calculator.html","kind":"Elektr energiyasi sarfi va xarajati kalkulyatori","summary":"Jihozning quvvati, kunlik ishlatish vaqti va kWh tarifidan elektr sarfi hamda taxminiy kunlik, oylik va yillik xarajatni hisoblaydi.","availabilityNote":"Tarifni o‘zingizning elektr hisobingizdagi qiymat bilan kiriting; saytdagi namunaviy tariflar O‘zbekiston tarifi o‘rnini bosmaydi."},"018":{"name":"Plant Spacing Calculator","domain":"plantspacingcalculator.com","logoDomain":"plantspacingcalculator.com","url":"https://plantspacingcalculator.com/","kind":"Ko‘chat oralig‘i kalkulyatori","summary":"O‘simlik turi, qator va ekish oralig‘iga qarab joylashuv hamda kerakli ko‘chat sonini hisoblash vositasi.","availabilityNote":""},"019":{"name":"GrowVeg Garden Planner","domain":"growveg.com","logoDomain":"growveg.com","url":"https://www.growveg.com/garden-planner-intro.aspx","kind":"Tomorqa rejalashtirgichi","summary":"Bog‘ maydonini chizish, ekinlarni joylashtirish, oraliqlar va ekish taqvimini rejalash platformasi.","availabilityNote":"Sinov muddati va pullik rejalar mavjud bo‘lishi mumkin; foydalanish shartlarini tekshiring."},"020":{"name":"Wanderlog","domain":"wanderlog.com","logoDomain":"wanderlog.com","url":"https://wanderlog.com/","kind":"Safar rejalashtirish va byudjet","summary":"Safar yo‘nalishlari, xarajatlar, xarita va guruh xarajatlarini bir rejada boshqarish vositasi.","availabilityNote":""},"021":{"name":"ViaMichelin","domain":"viamichelin.com","logoDomain":"viamichelin.com","url":"https://www.viamichelin.com/routes","kind":"Yo‘nalishlar taqqoslovchisi","summary":"Marshrutlarni masofa, vaqt va safar xarajatlari bo‘yicha taqqoslash imkonini beradigan yo‘l rejalashtirgichi.","availabilityNote":""},"022":{"name":"Eventtia","domain":"eventtia.com","logoDomain":"eventtia.com","url":"https://www.eventtia.com/","kind":"Tadbirlarni boshqarish","summary":"Tadbirlarni rejalash, ro‘yxatdan o‘tkazish va tashkiliy jarayonlarni boshqarish platformasi.","availabilityNote":""},"023":{"name":"Sportwey","domain":"sportwey.com","logoDomain":"sportwey.com","url":"https://www.sportwey.com/","kind":"Turnir va liga natijalari boshqaruvi","summary":"Sport turnirlarida jamoalar, o‘yin jadvali, natijalar, ochkolar va reytinglarni boshqarish platformasi.","availabilityNote":"Bu sport tashkilotchilari uchun boshqaruv xizmati; TALQERIN faqat o‘rganish uchun tashqi misolni ko‘rsatadi."},"024":{"name":"Zerethon Random Group Generator","domain":"zerethon.com","logoDomain":"zerethon.com","url":"https://tools.zerethon.com/random-group-generator","kind":"Tasodifiy guruh generatori","summary":"Ismlar ro‘yxatini belgilangan guruhlar soni yoki guruh hajmiga ko‘ra bo‘lib beradigan brauzer vositasi.","availabilityNote":""},"025":{"name":"Adobe Express Image Resizer","domain":"adobe.com","logoDomain":"adobe.com","url":"https://www.adobe.com/express/feature/image/resize","kind":"Tasvir o‘lchami va formatlari","summary":"Rasm o‘lchamini ijtimoiy tarmoqlar va boshqa formatlarga moslashtirish uchun onlayn dizayn vositasi.","availabilityNote":""},"026":{"name":"VistaPrint","domain":"vistaprint.com","logoDomain":"vistaprint.com","url":"https://www.vistaprint.com/","kind":"Onlayn bosmaxona","summary":"Vizitka, flayer, broshyura va boshqa bosma mahsulotlarni tayyorlash va buyurtma qilish xizmati.","availabilityNote":"Mahsulotlar, narxlar va yetkazish hududlari mamlakatga qarab farq qiladi."},"027":{"name":"Etsy","domain":"etsy.com","logoDomain":"etsy.com","url":"https://www.etsy.com/","kind":"Mahalliy va qo‘l mehnati bozori","summary":"Mustaqil sotuvchilar mahsulotlarini katalog, do‘kon va savat orqali taqdim etadigan global marketplace.","availabilityNote":""},"028":{"name":"Taqqoz","domain":"taqqoz.uz","logoDomain":"taqqoz.uz","url":"https://taqqoz.uz/uz/about","kind":"O‘zbekistondagi narxlarni taqqoslash","summary":"O‘zbekiston internet-do‘konlaridagi mahsulot narxlari va takliflarini bir sahifada solishtirish xizmati."},"029":{"name":"Zoho Inventory","domain":"zoho.com","logoDomain":"zoho.com","url":"https://www.zoho.com/us/inventory/","kind":"Ombor va zaxira boshqaruvi","summary":"Mahsulot qoldig‘i, kirim-chiqim va buyurtmalarni kuzatish uchun inventar boshqaruv tizimi.","availabilityNote":""},"030":{"name":"Easyship","domain":"easyship.com","logoDomain":"easyship.com","url":"https://www.easyship.com/","kind":"Yetkazib berish tariflari","summary":"Bir nechta kuryer xizmatlarining yetkazish narxi va shartlarini taqqoslash hamda jo‘natmalarni boshqarish platformasi.","availabilityNote":"Tashuvchilar, narxlar va qamrov yuboruvchi hamda qabul qiluvchi mamlakatga bog‘liq."},"031":{"name":"AZRS — Grocery Price Comparison Calculator","domain":"azrscorp.com","logoDomain":"azrscorp.com","url":"https://www.azrscorp.com/features/grocery-price-comparison-calculator/","kind":"Mahsulot birligi narxini taqqoslash kalkulyatori","summary":"Turli qadoqdagi mahsulotlar narxini umumiy o‘lchov birligiga keltirib, gramm, kilogramm, millilitr yoki litr uchun eng tejamkor variantni ko‘rsatadi."},"032":{"name":"Toolyoga — Recipe Scaler","domain":"toolyoga.com","logoDomain":"toolyoga.com","url":"https://toolyoga.com/t/recipe-scaler","kind":"Retsept porsiyasini moslashtirish kalkulyatori","summary":"Boshlang‘ich va kerakli porsiya sonini kiritib, masalliqlar miqdorini mos ravishda qayta hisoblashga yordam beradi.","availabilityNote":"Sayt bu vositani brauzerda ishlashini bildiradi; maxfiy retsept yoki shaxsiy ma’lumot kiritishdan avval maxfiylik shartlarini tekshiring."},"033":{"name":"Supercook","domain":"supercook.me","logoDomain":"supercook.me","url":"https://www.supercook.me/en/supercook/recipes/","kind":"Masalliqlardan retsept topish","summary":"Uyda mavjud masalliqlarni belgilab, mos retseptlarni qidirish va xarid ro‘yxatini shakllantirishga yordam beradigan xizmat.","availabilityNote":""},"034":{"name":"meez","domain":"getmeez.com","logoDomain":"getmeez.com","url":"https://www.getmeez.com/costing","kind":"Retsept tannarxi va narxlash","summary":"Professional oshxonalar uchun masalliq xarajati, porsiya tannarxi, retsept miqdori va menyu marjasini hisoblash dasturi.","availabilityNote":"Professional biznes uchun mo‘ljallangan tijoriy xizmat; ayrim funksiyalar pullik rejada."},"035":{"name":"Lab Laps — Multi Timer","domain":"lablaps.com","logoDomain":"lablaps.com","url":"https://www.lablaps.com/multi-timer","kind":"Bir nechta mustaqil taymer","summary":"Nomlangan bir nechta taymerni parallel ishga tushirish, ularni alohida pauza qilish yoki qayta sozlash uchun brauzer vositasi."},"036":{"name":"Travelmath Driving Time","domain":"travelmath.com","logoDomain":"travelmath.com","url":"https://www.travelmath.com/driving-time/","kind":"Yo‘l vaqtini hisoblash","summary":"Ikki manzil orasida avtomobil bilan yurish vaqtini va safar ma’lumotlarini hisoblash xizmati.","availabilityNote":""},"037":{"name":"DHL Dimensional Weight Help","domain":"dhl.com","logoDomain":"dhl.com","url":"https://dct.dhl.com/help","kind":"Hajmiy vazn qo‘llanmasi","summary":"Jo‘natma hajmiy vaznini o‘lchamlar asosida aniqlash va haqiqiy vazn bilan solishtirish qoidalari.","availabilityNote":""},"038":{"name":"Precision Tolerance Fit Calculator","domain":"tolerancecalculator.online","logoDomain":"tolerancecalculator.online","url":"https://tolerancecalculator.online/en","kind":"ISO 286 o‘lcham va moslik toleransi kalkulyatori","summary":"Nominal o‘lcham va teshik/val tolerans sinflaridan ruxsat chegaralari, bo‘shliq yoki siqilma moslikni hisoblaydi.","availabilityNote":"Bu muhandislik ma’lumotnoma vositasi. Real ishlab chiqarish va sifat nazoratida amaldagi standart, kalibrlangan o‘lchov va mutaxassis tasdig‘i shart."},"039":{"name":"Microsoft Presidio","domain":"microsoft.github.io","logoDomain":"microsoft.github.io","url":"https://microsoft.github.io/presidio/","kind":"PII aniqlash va niqoblash kutubxonasi","summary":"Matn va tasvirlardagi shaxsiy ma’lumotlarni aniqlash hamda anonimlashtirish uchun ochiq kodli dasturiy vositalar to‘plami.","availabilityNote":"Bu tayyor brauzer muharriri emas: dasturchilar uchun Python/Docker asosidagi loyiha. Namuna mashqida faqat xayoliy ma’lumot ishlating."},"040":{"name":"Vernier Graphical Analysis","domain":"vernier.com","logoDomain":"vernier.com","url":"https://www.vernier.com/product/graphical-analysis/","kind":"Tajriba ma’lumotlari tahlili","summary":"Tajriba o‘lchovlarini jadval va grafikda ko‘rish, tahlil qilish hamda ilmiy natijalarni taqdim etish vositasi.","availabilityNote":""},"041":{"name":"Omni Calculator — Mixture","domain":"omnicalculator.com","logoDomain":"omnicalculator.com","url":"https://www.omnicalculator.com/chemistry/mixture","kind":"Aralashma ulushlari kalkulyatori","summary":"Ikki qismli aralashma uchun miqdor va konsentratsiya nisbatlarini matematik hisoblash vositasi.","availabilityNote":""},"042":{"name":"Diffchecker","domain":"diffchecker.com","logoDomain":"diffchecker.com","url":"https://www.diffchecker.com/","kind":"Ikki matn farqini topish","summary":"Ikki matn yoki fayl orasidagi qo‘shilgan, o‘chirilgan va o‘zgargan qismlarni yonma-yon ko‘rsatish xizmati.","availabilityNote":"Haqiqiy maxfiy matnlarni tashqi saytga kiritmang; mashq uchun xayoliy matndan foydalaning."},"043":{"name":"Timeanddate Date Duration","domain":"timeanddate.com","logoDomain":"timeanddate.com","url":"https://www.timeanddate.com/date/duration.php","kind":"Sana oralig‘i kalkulyatori","summary":"Ikki sana orasidagi kun, oy va yil farqini, kerak bo‘lsa vaqt zonasini ham hisoblash vositasi.","availabilityNote":""},"044":{"name":"ConvertCSV","domain":"convertcsv.com","logoDomain":"convertcsv.com","url":"https://www.convertcsv.com/csv-viewer-editor.htm","kind":"CSV jadval ko‘ruvchi","summary":"CSV faylni yuklash yoki matn joylash, ustunlarni saralash, tahrirlash va qayta eksport qilish vositasi.","availabilityNote":"Ommaviy yoki shaxsiy ma’lumotlarni yuklashdan oldin saytning maxfiylik shartlarini tekshiring."},"045":{"name":"OpenRefine","domain":"openrefine.org","logoDomain":"openrefine.org","url":"https://openrefine.org/","kind":"Ma’lumotlarni tozalash","summary":"Tartibsiz jadval ma’lumotlarini tozalash, guruhlash, o‘xshash va takror yozuvlarni aniqlash uchun bepul ochiq kodli vosita.","availabilityNote":"Bu odatda kompyuterga o‘rnatiladigan dastur; faqat brauzerga kirish bilan to‘liq ishlamaydi."},"046":{"name":"SurveyMonkey","domain":"surveymonkey.com","logoDomain":"surveymonkey.com","url":"https://www.surveymonkey.com/","kind":"So‘rovnoma va natijalar tahlili","summary":"So‘rovnoma javoblarini yig‘ish, savollar kesimida foizlar va grafiklar orqali tahlil qilish platformasi.","availabilityNote":"Ayrim tahlil va eksport imkoniyatlari obuna turiga bog‘liq bo‘lishi mumkin."},"047":{"name":"UnitConverters.net","domain":"unitconverters.net","logoDomain":"unitconverters.net","url":"https://www.unitconverters.net/","kind":"O‘lchov birliklari konvertori","summary":"Uzunlik, massa, hajm va boshqa o‘lchov birliklarini turli tizimlar o‘rtasida aylantirish kalkulyatorlari.","availabilityNote":""},"048":{"name":"Calendly","domain":"calendly.com","logoDomain":"calendly.com","url":"https://calendly.com/","kind":"Uchrashuv vaqtini band qilish","summary":"Xizmat ko‘rsatuvchi belgilagan bo‘sh vaqtlarni ko‘rsatish va uchrashuvga vaqt band qilish platformasi.","availabilityNote":""},"049":{"name":"Puzzel.org Memory Game","domain":"puzzel.org","logoDomain":"puzzel.org","url":"https://puzzel.org/en/memory/build","kind":"Juft kartalar xotira o‘yini","summary":"Matn, rasm yoki audio juftliklardan xotira o‘yini tuzish va havola orqali ulashish vositasi.","availabilityNote":""},"050":{"name":"Crossword Labs","domain":"crosswordlabs.com","logoDomain":"crosswordlabs.com","url":"https://crosswordlabs.com/","kind":"Interaktiv krossvord yaratuvchi","summary":"So‘zlar va izohlar ro‘yxatidan krossvord yaratish, yechish va ulashish platformasi.","availabilityNote":""}};

function json(status: number, value: Record<string, unknown>) {
  return new Response(JSON.stringify(value), { status, headers: cors });
}
function serviceKey(): string {
  const legacy = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (legacy) return legacy;
  try {
    const keys = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") || "{}");
    if (typeof keys.default === "string") return keys.default;
    const value = Object.values(keys).find((x) => typeof x === "string");
    return typeof value === "string" ? value : "";
  } catch { return ""; }
}
function clean(value: string, max = 320): string {
  return value.replace(/<[^>]*>/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim().slice(0, max);
}

async function readRequestBody(request: Request, maxBytes: number): Promise<string | null> {
  const reader = request.body?.getReader();
  if (!reader) return "";
  const chunks: Uint8Array[] = [];
  let total = 0;
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      if (!value) continue;
      if (total + value.byteLength > maxBytes) {
        await reader.cancel();
        return null;
      }
      chunks.push(value);
      total += value.byteLength;
    }
  } catch {
    return null;
  }
  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return new TextDecoder().decode(bytes);
}
function attrs(tag: string): Record<string, string> {
  const result: Record<string, string> = {};
  for (const match of tag.matchAll(/([a-zA-Z:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)) {
    result[match[1].toLowerCase()] = match[2] ?? match[3] ?? "";
  }
  return result;
}
function meta(html: string, key: string, attr = "name"): string {
  for (const match of html.matchAll(/<meta\b[^>]*>/gi)) {
    const a = attrs(match[0]);
    if ((a[attr] || "").toLowerCase() === key.toLowerCase()) return clean(a.content || "", 320);
  }
  return "";
}
function sameOrigin(raw: string, base: URL): string | null {
  try {
    const u = new URL(raw, base);
    if (u.protocol !== "https:" || u.origin !== base.origin) return null;
    u.hash = "";
    return u.href;
  } catch { return null; }
}
function collect(html: string, base: URL) {
  const scriptTags = [...html.matchAll(/<script\b[^>]*\bsrc=["']([^"']+)["']/gi)];
  const linkTags = [...html.matchAll(/<link\b[^>]*>/gi)];
  const scripts = scriptTags.map((m) => sameOrigin(m[1], base)).filter((x): x is string => !!x);
  const stylesheets = linkTags
    .filter((m) => (attrs(m[0]).rel || "").toLowerCase().split(/\s+/).includes("stylesheet"))
    .map((m) => sameOrigin(attrs(m[0]).href || "", base)).filter((x): x is string => !!x);
  return {
    scripts: [...new Set(scripts)].slice(0, 40),
    stylesheets: [...new Set(stylesheets)].slice(0, 30)
  };
}
function hints(html: string, generator: string): string[] {
  const text = (html + " " + generator).toLowerCase();
  const patterns: [string, RegExp][] = [
    ["Next.js", /__next_data__|_next|next\.router/],
    ["React", /reactroot|react-dom|data-reactroot|__reactfiber/],
    ["Vue", /data-v-app|__vue__|vue\.runtime/],
    ["Angular", /ng-version|ng-reflect-|angular/],
    ["Svelte", /svelte-[a-z0-9]+|__svelte/],
    ["Astro", /astro-island|astro/],
    ["Vite", /@vite|vite/],
    ["WordPress", /wp-content|wp-includes/],
    ["Webflow", /webflow\.js|data-wf-page/],
    ["Shopify", /cdn\.shopify\.com|shopify-section/],
    ["Nuxt", /__nuxt|_nuxt/],
    ["Tailwind CSS", /tailwindcss|--tw-ring/]
  ];
  return patterns.filter(([, pattern]) => pattern.test(text)).map(([name]) => name);
}
async function readBounded(response: Response, max = 320000) {
  const reader = response.body?.getReader();
  if (!reader) return { text: "", bytes: 0, truncated: false };
  const chunks: Uint8Array[] = [];
  let total = 0;
  let truncated = false;
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    if (!value) continue;
    const remaining = max - total;
    if (value.byteLength > remaining) {
      chunks.push(value.slice(0, Math.max(0, remaining)));
      total += Math.max(0, remaining);
      truncated = true;
      await reader.cancel();
      break;
    }
    chunks.push(value);
    total += value.byteLength;
    if (total >= max) {
      truncated = true;
      await reader.cancel();
      break;
    }
  }
  const all = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) { all.set(chunk, offset); offset += chunk.byteLength; }
  return { text: new TextDecoder().decode(all), bytes: total, truncated };
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json(405, { error: "Faqat POST so‘rovi qabul qilinadi." });
  const token = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "").trim();
  if (!token) return json(401, { error: "Reference tahlili uchun hisobga kiring." });
  const supabaseUrl = Deno.env.get("SUPABASE_URL") || "";
  const key = serviceKey();
  if (!supabaseUrl || !key) return json(503, { error: "Server sozlamasi to‘liq emas." });
  const admin = createClient(supabaseUrl, key, { auth: { autoRefreshToken: false, persistSession: false } });
  const auth = await admin.auth.getUser(token);
  if (auth.error || !auth.data.user) return json(401, { error: "Sessiya haqiqiy emas. Qayta kiring." });
  const declaredLength = Number(req.headers.get("content-length") || 0);
  if (Number.isFinite(declaredLength) && declaredLength > 2000) {
    return json(413, { error: "Reference so‘rovi hajmi me’yordan oshdi." });
  }
  const rawBody = await readRequestBody(req, 2000);
  if (rawBody === null) return json(413, { error: "Reference so‘rovi hajmi me’yordan oshdi." });
  let body: Record<string, unknown>;
  try {
    body = JSON.parse(rawBody);
    if (!body || typeof body !== "object" || Array.isArray(body)) throw new Error("Invalid body");
  } catch {
    return json(400, { error: "JSON ma’lumot kutilgan." });
  }
  const projectId = String(body.projectId || "");
  const reference = REFERENCES[projectId];
  if (!/^\d{3}$/.test(projectId) || !reference) return json(400, { error: "Loyiha raqami topilmadi." });

  const minuteBucket = new Date(Math.floor(Date.now() / 60000) * 60000).toISOString();
  const quota = await admin.rpc("consume_talqerin_lab_inspect_quota", {
    p_owner_id: auth.data.user.id,
    p_minute_bucket: minuteBucket
  });
  if (quota.error) return json(503, { error: "Tahlil kvotasi tekshirilmadi." });
  if (quota.data !== true) return json(429, { error: "Bir daqiqada 8 ta reference tahlili limiti bor." });

  let target = new URL(reference.url);
  if (target.protocol !== "https:" || !(target.hostname === reference.domain || target.hostname.endsWith("." + reference.domain))) {
    return json(400, { error: "Ruxsat etilgan HTTPS domen noto‘g‘ri." });
  }
  let response: Response | null = null;
  try {
    for (let hop = 0; hop <= 2; hop++) {
      response = await fetch(target, {
        method: "GET", redirect: "manual",
        headers: { "Accept": "text/html,application/xhtml+xml;q=0.9", "User-Agent": "TALQERIN-ReferenceInspector/1.0" },
        signal: AbortSignal.timeout(12000)
      });
      if ([301, 302, 303, 307, 308].includes(response.status)) {
        const location = response.headers.get("location");
        if (!location || hop === 2) return json(502, { error: "Sayt yo‘naltirishini cheklov doirasida yakunlamadi." });
        const next = new URL(location, target);
        if (next.protocol !== "https:" || !(next.hostname === reference.domain || next.hostname.endsWith("." + reference.domain))) {
          return json(403, { error: "Tashqi yo‘naltirish xavfsizlik sabab to‘xtatildi." });
        }
        target = next;
        continue;
      }
      break;
    }
  } catch {
    return json(502, { error: "Reference sayt javob bermadi yoki vaqt chegarasi tugadi." });
  }
  if (!response) return json(502, { error: "Reference sayt javob bermadi." });
  const contentType = response.headers.get("content-type") || "";
  if (!contentType.toLowerCase().includes("text/html")) {
    return json(415, { error: "Reference HTML sahifa emas.", httpStatus: response.status });
  }
  const read = await readBounded(response);
  const html = read.text;
  const title = clean(html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] || "", 220);
  const description = meta(html, "description");
  const generator = meta(html, "generator");
  const canonicalTag = [...html.matchAll(/<link\b[^>]*>/gi)].map((m) => attrs(m[0]))
    .find((a) => (a.rel || "").toLowerCase() === "canonical");
  const canonical = canonicalTag?.href ? sameOrigin(canonicalTag.href, target) : null;
  const assets = collect(html, target);

  return json(200, {
    projectId,
    fetchedAt: new Date().toISOString(),
    reference: { name: reference.name, domain: reference.domain, url: reference.url, kind: reference.kind },
    observation: {
      httpStatus: response.status,
      contentType: contentType.split(";")[0],
      bytesRead: read.bytes,
      sourceTruncated: read.truncated,
      finalUrl: target.href,
      title,
      description,
      generator,
      canonical,
      sameOriginScriptUrls: assets.scripts,
      sameOriginStylesheetUrls: assets.stylesheets,
      scriptCountObserved: assets.scripts.length,
      stylesheetCountObserved: assets.stylesheets.length,
      technologyHints: hints(html, generator)
    },
    limitations: [
      "Bu passiv HTTP HTML kuzatuvi; DOM yoki JavaScript bajarilishini kuzatmaydi.",
      "Server-side source code, auth bilan himoyalangan ma’lumot va backend algoritmlari olinmaydi.",
      "JavaScript/CSS fayllar matni olinmaydi; faqat same-origin URL inventari ko‘rsatiladi.",
      "Framework belgilari evristika, to‘liq texnologik audit emas.",
      "Reference saytdan ilhomlaning, uning kodini yoki dizayn aktivlarini ko‘chirmang."
    ]
  });
});
