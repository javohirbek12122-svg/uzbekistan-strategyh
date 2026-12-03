# TALQERIN LAB — Workbench

TALQERIN LAB har bir PROJECT 001–050 uchun mustaqil ish maydonini beradi. Maqsad — reference platformaning umumiy funksional yondashuvini o‘rganish, so‘ng o‘z kodingiz orqali original yechim yaratish.

## Ish jarayoni

1. **PROJECT sahifasi** — asl topshiriq, qabul mezonlari va reference platformani ko‘ring.
2. **Open Workbench** — `#studio/001` … `#studio/050` route orqali mustaqil editor sahifasini oching.
3. **Reference** — tegishli tashqi saytni yangi oynada yoki, sayt ruxsat bersa, ichki iframe’da oching. Lokal REA capture va script export’ni Evidence Bridge panelidan import qiling.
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
- ZIP import faqat sizga tegishli yoki litsenziyasi qayta ishlatishga ruxsat beradigan kod uchun. Importdan oldin joriy workspace snapshot qilinadi. Import oynasidagi tasdiqni bering. Maxfiy kalitlar, `.env`, yashirin fayllar, `node_modules`, `.git`, `dist`, `build` va path traversal yo‘llari rad etiladi.
- Hozirgi limitlar: 30 ta fayl, 14 KB/fayl, 280 KB umumiy matn, 2 MB ZIP.
- Export ZIP sizning workspace fayllaringizni saqlaydi. Reference saytning fayllari yoki aktivlari ZIP’ga qo‘shilmaydi.

## Saqlash va hisob

### Lokal
Fayllar brauzer localStorage’iga autosave bo‘ladi. Lokal snapshot history alohida saqlanadi va oxirgi 5 snapshot bilan cheklangan. Brauzer ma’lumotlarini tozalash local workspace’ni o‘chirishi mumkin; muhim loyihani ZIP yoki cloud’ga saqlang.

### Cloud
Email magic-link bilan kirgandan keyin:
- Cloud Save — user-owned workspace’ni Supabase’ga saqlaydi;
- Cloud Load — o‘zingizning saqlangan workspace’ingizni yuklaydi; almashtirishdan oldin lokal snapshot avtomatik olinadi;
- version history — manual save’larning oldingi revision’larini ko‘rsatadi.

Supabase’da `talqerin_lab_workspaces` va `talqerin_lab_workspace_versions` jadvallari RLS bilan himoyalangan. Foydalanuvchi faqat o‘zining `owner_id` yozuvlarini o‘qiydi, yaratadi va yangilaydi. Jadvallar project ID bo‘yicha workspace’ni ajratadi.

Sayt manzili Supabase Auth > URL Configuration > Redirect URLs ro‘yxatiga kiritilgan bo‘lishi kerak. Magic link qaytishi sozlanmagan bo‘lsa, cloud login ishlamasligi mumkin; lokal autosave va ZIP export bunga bog‘liq emas.

## AI Rebuild

AI so‘rovi faqat foydalanuvchi “AI bilan kod taklifini yaratish” tugmasini bosganda yuboriladi. Server quyidagilarni Groq API’ga yuboradi:
- foydalanuvchi yozgan vazifa;
- workspace’dagi tanlangan kod fayllari;
- Reference Inspector qaytargan metadata va texnologiya hintlari.

**Kod Groq AI xizmati tomonidan qayta ishlanadi.** Maxfiy kalit, parol, shaxsiy email/telefon, production database export yoki boshqa maxfiy ma’lumotlarni yubormang. Server ayrim secret/PII ko‘rinishlarini rad etadi, lekin bu to‘liq DLP kafolati emas. Foydalanuvchi o‘z kodini yuborishga haqli ekanini va maxfiy ma’lumot yo‘qligini o‘zi tekshirishi kerak.

AI natijasi — ko‘rib chiqiladigan mustaqil kod taklifi. U avtomatik bajarilmaydi. Har bir fayl uchun eski va yangi satrlar diff ko‘rinishida beriladi; yangi yoki o‘zgartirilgan fayllarni alohida tanlab qo‘llash mumkin. Katta fayllarda diff ixchamlanadi va to‘liq kodni editor’da solishtirish kerak. AI taklifini qo‘llashdan oldin joriy workspace avtomatik lokal snapshot qilinadi. Diffni ko‘ring, Snapshot oling, tanlangan fayllarni Apply qiling, Preview/test bilan tekshiring.

### Server secret sozlash

AI uchun Supabase Dashboard > Edge Functions > Secrets’da `GROQ_API_KEY` qo‘shilishi kerak. Bu kalit repository’ga, `.env` committed fayliga yoki Vite frontend env’iga hech qachon yozilmaydi. Edge Function kalitni `Deno.env.get("GROQ_API_KEY")` orqali serverda o‘qiydi.

Ixtiyoriy `GROQ_MODEL` berilmasa, server `openai/gpt-oss-20b` modelini ishlatadi. Groq’ning joriy model ro‘yxatida bu model JSON mode’ni qo‘llab-quvvatlaydi:
- https://console.groq.com/docs/models
- https://console.groq.com/docs/tool-use/overview

Secret sozlanmagan bo‘lsa, AI endpoint `AI_PROVIDER_NOT_CONFIGURED` bilan 503 qaytaradi; bu holatda editor, preview, local save va ZIP eksport baribir ishlaydi.

### Limitlar

- AI: har bir hisob uchun 2 so‘rov/daqiqada.
- Reference Inspector: har bir hisob uchun 8 so‘rov/daqiqada.
- AI input: 30 tagacha tanlangan fayl, 14 KB/fayl, 42 KB umumiy kod va 2,600 belgigacha prompt. REA Evidence summary va 8 tagacha imported-source metama’lumoti reference konteksti sifatida uzatiladi.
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

### Windows Local Companion

Windows 10/11 uchun portativ beta helper: [tools/talqerin-companion](../tools/talqerin-companion/README.md). U o‘z kompyuteringda loopback-only local panel ochadi, alohida Chrome/Edge profilini ishga tushiradi va ruxsatli, tanlangan page’ni REA CLI orqali kuzatadi.

Talablar: Node.js 22.23.4+ (yoki REA qo‘llaydigan 24/26 liniyasi), Chrome/Edge/Brave va rasmiy `rea-agents@7.0.0`. Companion REA’ni o‘zi o‘rnatmaydi. Windows ZIP’ni GitHub Actions’dagi `talqerin-local-companion-windows` artifact’dan oling; extracted folder ichida `Start-TALQERIN-Companion.cmd`ni ishga tushiring.

Companion:
- faqat `127.0.0.1`ga bind qiladi va bir-run token/Origin/Host tekshiruvlaridan foydalanadi;
- alohida, yangi browser profile ishlatadi; asosiy Chrome profili va undagi login sessiyalariga ulanmaydi;
- siz tanlagan target’ni passiv kuzatadi; page’da avtomatik navigatsiya, click yoki JavaScript execution qilmaydi;
- raw Evidence capture’ni vaqtinchalik saqlab, export’dan keyin o‘chiradi;
- machine-specific absolute path’larni olib tashlagan REA manifest va SHA-256/byte count bilan qayta tekshirilgan kichik source fayllarni ZIP’ga joylaydi.

Companion’ning local paneli yakunida `REA-EVIDENCE.json` va, export qilinadigan manba bo‘lsa, `REA-SCRIPTS.zip` beradi. Ularni Workbench’dagi mos import tugmalari orqali qo‘lda yuklang. Source fayllarda token, shaxsiy ma’lumot yoki ichki URL bo‘lishi mumkin; upload yoki AI’dan oldin tekshiring. Companion native signed installer emas — hozircha Windows uchun Node asosidagi portable beta.

### REA Evidence’ni Workbench’ga olib kirish

REA lokal capture va export tayyor bo‘lgach, tegishli loyiha sahifasidagi **Open Workbench → REA Evidence Bridge** panelidan foydalaning.

**1. Evidence JSON — kuzatuv xulosasi**

Agar REA CLI yoki MCP’dan `inspect_web_page` uchun to‘liq Evidence JSON saqlagan bo‘lsangiz, `REA Evidence JSON import` tugmasini tanlang. Workbench raw capture’ni saqlamaydi. U faqat operation, Evidence ID, target title/URL (query va fragment olib tashlanadi), DOM/accessibility/script/resource/network/console/worker count’lari, script URL ro‘yxati va limitations’ni sanitizatsiya qilingan `REA-EVIDENCE.json` hamda `REA-EVIDENCE.md` hisobotlariga aylantiradi. DOM matni, console text, network body, cookie/storage qiymatlari va script source content’lari bu summary’ga ko‘chirilmaydi.

REA’ning qisqa `inspect_web_page` summary JSON’i ham qabul qilinadi; unda script URL ro‘yxati bo‘lmasa, Workbench uni o‘ylab topmaydi.

**2. Script Export ZIP — source fayllarni editor’ga olib kirish**

REA qo‘llanmasidagi export oqimini bajaring:

```bash
rea list-browser-targets http://127.0.0.1:9222 --json
rea inspect-web-page http://127.0.0.1:9222 TARGET_ID --observation-ms 1000 --include-script-sources --json > capture.json
rea export-web-scripts capture.json exported-scripts --json
rea analyze-javascript-application exported-scripts/files --json
```

Agar sizda to‘liq capture Evidence allaqachon bo‘lsa, `inspect-web-page`ni qayta ishlatish shart emas — `export-web-scripts`ni shu faylga qo‘llang. `--include-script-sources` kod manbalarini Evidence’ga qo‘shishi mumkin; uni ishlatishdan oldin sahifada maxfiy token, shaxsiy ma’lumot yoki litsenziya bilan cheklangan kod yo‘qligini tekshiring. CDP faqat loopback `127.0.0.1`da qolsin; portni LAN yoki internetga ochmang.

`exported-scripts` papkasining ichidagi `manifest.json` va `files/` papkasini bitta ZIP’ga, o‘zaro nisbiy tuzilishini saqlagan holda joylang. Workbench’da **REA script export ZIP import** tugmasini tanlang. Import:
- manifestdagi `relative_path` va archive’dagi `files/` fayllarini moslaydi;
- manifest SHA-256 digest bergan bo‘lsa, source byte’larini tekshiradi;
- path traversal, yashirin yo‘l va symbolic link’larni rad etadi;
- faqat UTF-8 matnli source’larni `rea-evidence/` papkasiga saqlaydi;
- limitdan katta, topilmagan, binary yoki tekshiruvdan o‘tmagan manbalarni skip qilib, sababini hisobotda ko‘rsatadi.

Hozirgi REA import limitlari: ZIP 2 MB, bitta source 14 KB, jami workspace 280 KB, 30 ta umumiy workspace fayli va bir importda ko‘pi bilan 22 ta source. Katta bundle’ni to‘liq import qilishga da’vo qilinmaydi; kattaroq fayllar chetlatiladi va REA’ning o‘z lokal export/analyzer natijasida qoladi.

**3. O‘rganilgan kodni xavfsiz qayta yaratish**

Import qilingan `rea-evidence/` fayllari editor’da ko‘rinadi va tahrirlanadi, lekin izolyatsiyalangan Preview’da avtomatik bajarilmaydi. Ularni AI uchun manba konteksti sifatida tanlab yuborish mumkin. AI’ga yuborishdan oldin secret/PII’ni tekshiring; 14 KB/fayl va 42 KB umumiy input limiti amal qiladi. AI `rea-evidence/` fayllarini ustidan yozmaydi — mustaqil implementatsiyani odatiy loyiha fayllariga taklif qiladi. Natijani ko‘rib, Snapshot oling, Apply qiling, so‘ng Preview yoki o‘zingizning development muhitida test qiling.

Bu import manba fayllarni “saytning to‘liq kodi”ga aylantirmaydi. Backend, private API, server-side logic, yetishmagan chunk’lar, binary assets va runtime-only xatti-harakatlar faqat mavjud Evidence orqali aniqlanadi; noma’lum bo‘lgan qism noma’lum deb qoladi.

**Ruxsat va rasmiy download:** faqat o‘zingiz boshqaradigan Chrome/browser va tahlil qilish/tahrirlashga haqli bo‘lgan sahifalarni tekshiring. REA’ni faqat rasmiy `morluto/rea` GitHub repository, `rea.tools` yoki shu rasmiy repository ko‘rsatgan `rea-agents` npm paketidan oling. O‘xshash nomdagi fork, ZIP yoki noma’lum executable’ni o‘rnatmang; videoda ko‘rsatilgan fake-copy/malware xavfi sabab source va release manbasini tekshiring.

Rasmiy yo‘riqnomalar:
- [Browser observation with CDP](https://github.com/morluto/rea/blob/main/docs/guides/web/browser-observation.md)
- [Captured website scripts and static JavaScript analysis](https://github.com/morluto/rea/blob/main/docs/guides/web/website-script-export.md)

**Maxfiylik eslatmasi:** import qilingan REA source fayllar ichida tokenlar, ichki URL yoki shaxsiy ma’lumot bo‘lishi mumkin. Cloud/AI’ga yuborishdan oldin fayllarni tekshiring; avtomatik secret scan to‘liq himoya bermaydi.
