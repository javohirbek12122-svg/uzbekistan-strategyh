# TALQERIN LAB — Workbench

TALQERIN LAB har bir PROJECT 001–050 uchun mustaqil ish maydonini beradi. Maqsad — reference platformaning umumiy funksional yondashuvini o‘rganish, so‘ng o‘z kodingiz orqali original yechim yaratish.

## Ish jarayoni

1. **PROJECT sahifasi** — asl topshiriq, qabul mezonlari va reference platformani ko‘ring.
2. **Open Workbench** — `#studio/001` … `#studio/050` route orqali mustaqil editor sahifasini oching.
3. **Reference** — tegishli tashqi saytni yangi oynada yoki, sayt ruxsat bersa, ichki iframe’da oching.
4. **Inspect site** — login talab qiladigan server funksiyasi reference HTML metadata va same-origin JavaScript/CSS URL inventarini yig‘adi.
5. **Edit** — CodeMirror 6 orqali o‘z fayllaringizni tahrirlang, fayllar qo‘shing yoki olib tashlang.
6. **Run Preview** — izolyatsiyalangan iframe’da HTML/CSS/classic JavaScript prototipini tekshiring.
7. **Save** — lokal autosave, lokal snapshots, ZIP export yoki email magic-link bilan cloud save.
8. **AI Rebuild** — o‘z fayllaringiz va reference metadata asosida original kod taklifini oling. Taklifni ko‘rib, Apply tugmasini bosmaguningizcha u workspace’ga qo‘llanmaydi.

## Muhim farq: reference observation ≠ original source code

TALQERIN Reference Inspector hozircha quyidagilarni qaytaradi:

- HTTP status va content type;
- sahifa title, meta description, generator va canonical;
- HTML ichida aniqlangan same-origin JavaScript/CSS URL’lari;
- React, Next.js, Vue, Angular, Svelte, Astro, Vite, WordPress, Webflow, Shopify, Nuxt va Tailwind belgilariga asoslangan taxminiy texnologiya hintlari.

Bu **passiv HTTP HTML observation**. Inspector:
- JavaScript yoki CSS fayllarning to‘liq matnini yuklab bermaydi;
- DOM yoki JS runtime’ni bajarmaydi;
- foydalanuvchi harakatlarini yozib olmaydi;
- backend, database, private API yoki server-side source code’ni ko‘rmaydi;
- faqat ushbu 50 ta katalogdagi oldindan tasdiqlangan HTTPS domenlardan foydalanadi.

Texnologiya hintlari HTML belgilari asosidagi evristika, to‘liq audit emas. Tashqi sayt iframe’ni CSP yoki X-Frame-Options bilan bloklashi mumkin; bunday vaziyatda yangi oynadagi reference havolasidan foydalaning.

## REA bilan bog‘liqlik

Video’dagi REA — Reverse Engineer Anything — alohida, ochiq manbali MCP/CLI reverse-engineering vositasi. Rasmiy manba: https://github.com/morluto/rea

REA’ning browser observation yo‘riqnomasi: https://github.com/morluto/rea/blob/main/docs/guides/web/browser-observation.md

REA user-owned Chrome-family brauzeriga CDP orqali ulanib, DOM/accessibility/script/resource observation va Evidence to‘plashi mumkin. Bu TALQERIN hosted Edge Function’iga teng emas: chuqur CDP kuzatuvi lokal, o‘zingizga tegishli Chrome sessiyasi va alohida REA konfiguratsiyasini talab qiladi. TALQERIN hozircha REA’ni ichiga embed qilmagan; rasmiy manbaga va yo‘riqnomaga havola beradi.

REA ham original saytning yashirin backend kodini avtomatik qaytarib bermaydi. Observation dalillari to‘liq bo‘lmasligi mumkin; shu dalillardan mustaqil implementatsiya yaratish kerak.

## Editor, preview va import xavfsizligi

- CodeMirror 6 HTML, CSS, JavaScript/TypeScript/JSX/TSX va JSON tahrirlash rejimlarini beradi.
- Starter workspace oddiy HTML, CSS va classic JavaScript’ga asoslangan.
- Preview iframe `sandbox="allow-scripts"` bilan ishlaydi. U parent sahifa origin’i, cookie va tarmoq so‘rovlariga ruxsat bermaydi; external assetlar ataylab bloklangan.
- Preview HTML/CSS/classic JavaScript uchun mo‘ljallangan. Vite, ES module importlari, React/TSX bundling bu preview ichida avtomatik kompilyatsiya qilinmaydi. Bunday loyihani ZIP qilib eksport qiling va o‘zingizning development muhitida build qiling.
- ZIP import faqat sizga tegishli yoki litsenziyasi qayta ishlatishga ruxsat beradigan kod uchun. Import oynasidagi tasdiqni bering. Maxfiy kalitlar, `.env`, yashirin fayllar, `node_modules`, `.git`, `dist`, `build` va path traversal yo‘llari rad etiladi.
- Hozirgi limitlar: 30 ta fayl, 14 KB/fayl, 280 KB umumiy matn, 2 MB ZIP.
- Export ZIP sizning workspace fayllaringizni saqlaydi. Reference saytning fayllari yoki aktivlari ZIP’ga qo‘shilmaydi.

## Saqlash va hisob

### Lokal
Fayllar brauzer localStorage’iga autosave bo‘ladi. Lokal snapshot history alohida saqlanadi va oxirgi 5 snapshot bilan cheklangan. Brauzer ma’lumotlarini tozalash local workspace’ni o‘chirishi mumkin; muhim loyihani ZIP yoki cloud’ga saqlang.

### Cloud
Email magic-link bilan kirgandan keyin:
- Cloud Save — user-owned workspace’ni Supabase’ga saqlaydi;
- Cloud Load — o‘zingizning saqlangan workspace’ingizni yuklaydi;
- version history — manual save’larning oldingi revision’larini ko‘rsatadi.

Supabase’da `talqerin_lab_workspaces` va `talqerin_lab_workspace_versions` jadvallari RLS bilan himoyalangan. Foydalanuvchi faqat o‘zining `owner_id` yozuvlarini o‘qiydi, yaratadi va yangilaydi. Jadvallar project ID bo‘yicha workspace’ni ajratadi.

Sayt manzili Supabase Auth > URL Configuration > Redirect URLs ro‘yxatiga kiritilgan bo‘lishi kerak. Magic link qaytishi sozlanmagan bo‘lsa, cloud login ishlamasligi mumkin; lokal autosave va ZIP export bunga bog‘liq emas.

## AI Rebuild

AI so‘rovi faqat foydalanuvchi “AI bilan kod taklifini yaratish” tugmasini bosganda yuboriladi. Server quyidagilarni Groq API’ga yuboradi:
- foydalanuvchi yozgan vazifa;
- workspace’dagi tanlangan kod fayllari;
- Reference Inspector qaytargan metadata va texnologiya hintlari.

**Kod Groq AI xizmati tomonidan qayta ishlanadi.** Maxfiy kalit, parol, shaxsiy email/telefon, production database export yoki boshqa maxfiy ma’lumotlarni yubormang. Server ayrim secret/PII ko‘rinishlarini rad etadi, lekin bu to‘liq DLP kafolati emas. Foydalanuvchi o‘z kodini yuborishga haqli ekanini va maxfiy ma’lumot yo‘qligini o‘zi tekshirishi kerak.

AI natijasi — ko‘rib chiqiladigan mustaqil kod taklifi. U avtomatik bajarilmaydi. Diffni ko‘ring, Snapshot oling, Apply qiling, Preview/test bilan tekshiring.

### Server secret sozlash

AI uchun Supabase Dashboard > Edge Functions > Secrets’da `GROQ_API_KEY` qo‘shilishi kerak. Bu kalit repository’ga, `.env` committed fayliga yoki Vite frontend env’iga hech qachon yozilmaydi. Edge Function kalitni `Deno.env.get("GROQ_API_KEY")` orqali serverda o‘qiydi.

Ixtiyoriy `GROQ_MODEL` berilmasa, server `openai/gpt-oss-20b` modelini ishlatadi. Groq’ning joriy model ro‘yxatida bu model JSON mode’ni qo‘llab-quvvatlaydi:
- https://console.groq.com/docs/models
- https://console.groq.com/docs/tool-use/overview

Secret sozlanmagan bo‘lsa, AI endpoint `AI_PROVIDER_NOT_CONFIGURED` bilan 503 qaytaradi; bu holatda editor, preview, local save va ZIP eksport baribir ishlaydi.

### Limitlar

- AI: har bir hisob uchun 2 so‘rov/daqiqada.
- Reference Inspector: har bir hisob uchun 8 so‘rov/daqiqada.
- AI input: 30 tagacha fayl, 14 KB/fayl, 42 KB umumiy kod va 2,600 belgigacha prompt.
- AI output: 12 tagacha fayl, 14 KB/fayl va 70 KB umumiy javob.

## Edge Functions va SQL

Manba kod:
- `supabase/functions/talqerin-reference-inspect/index.ts`
- `supabase/functions/talqerin-lab-ai/index.ts`

SQL migration:
- `supabase/migrations/202612020001_create_talqerin_lab_workspaces.sql`

Har ikki Edge Function JWT tekshiruvi bilan deploy qilinadi. Service/secret key faqat server muhitida ishlatiladi; frontendga chiqarilmaydi.

## Chuqur script tahlili — REA bilan

Agar sizda saytni tahlil qilishga ruxsat bo‘lsa va JavaScript manbalarini chuqurroq o‘rganish kerak bo‘lsa, buni o‘zingizning kompyuteringizda REA bilan bajaring:

1. REA’ni faqat rasmiy manbadan oling: https://github.com/morluto/rea
2. O‘zingiz boshqaradigan Chrome/Chromium brauzer sessiyasiga lokal CDP orqali ulang. CDP portini internet yoki lokal tarmoqda ochiq qoldirmang; faqat loopback/local host’dan foydalaning.
3. REA inspect_web_page observation’ida include_script_sources: true parametrini tanlang. Bu sahifaning Debugger ko‘rsatgan script manbalarini capture Evidence’ga kiritadi.
4. To‘liq capture Evidence’ni lokal JSON faylga saqlang. Keyin quyidagi buyruqlarni ishlating:

    rea export-web-scripts /analysis/capture.json /analysis/exported-scripts --json
    rea analyze-javascript-application /analysis/exported-scripts/files --json

5. Export qilingan fayllarni TALQERIN Workbench’ga ZIP orqali faqat ularga egalik qilsangiz yoki litsenziya/egasining ruxsati tahrirlashga imkon bersa import qiling.

REA export URL manzillarni qayta fetch qilmaydi va JavaScript’ni ishga tushirmaydi; u oldindan olingan capture’dagi Debugger sources’ni eksport qiladi. Export to‘liq sayt manbasi yoki backend kodini anglatmaydi. Dinamik/import-map/runtime xatti-harakatlari va yetishmayotgan source’lar alohida noma’lum bo‘lib qolishi mumkin. Source map’lar export bosqichida avtomatik fetch qilinmaydi.

Rasmiy yo‘riqnomalar:
- Browser observation: https://github.com/morluto/rea/blob/main/docs/guides/web/browser-observation.md
- Captured website script export: https://github.com/morluto/rea/blob/main/docs/guides/web/website-script-export.md

TALQERIN hosted serveri foydalanuvchining Chrome CDP portiga ulanmaydi. Hosted inspector faqat ruxsat etilgan 50 reference saytdan passiv HTML metadata yig‘adi; chuqur capture va script export lokal REA’da bajariladi.