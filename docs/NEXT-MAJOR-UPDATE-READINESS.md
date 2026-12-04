# TALQERIN — Next Major Update Readiness

**Tayyorlangan:** 3 December 2026  
**Holat:** Arxitektura tayyorgarligi; implementatsiya boshlanmagan  
**Ishchi nom:** TALQERIN Platform Core

## 1. Keyingi bosqichning maqsadi

TALQERIN bugun Studio va portfolio, 50 ta loyiha topshirig‘i va Workbench, Media/Articles/Library kataloglari, ProofLab hamda Technology Observatory kabi mustaqil modullarni birlashtiradi.

Keyingi katta yangilanishning maqsadi yana ko‘proq alohida sahifa qo‘shish emas. Maqsad — mavjud modullarni foydalanuvchi, jamoa, loyiha, dalil va natijalar atrofida bog‘laydigan umumiy platforma asosini yaratish.

**Mahsulot yo‘nalishi:** TALQERIN — g‘oyadan dalilga, prototipdan ishlaydigan mahsulotgacha bo‘lgan jarayonni boshqaradigan mustaqil raqamli innovatsiya muhiti.

Bu hujjat texnik loyiha rejasi. Unda ko‘rsatilgan imkoniyatlar hali ishlab chiqilgan yoki ishga tushirilgan deb hisoblanmaydi.

## 2. Hozirgi holat va o‘zgarmas chegaralar

### Mavjud asos

- React + Vite, route-level lazy loading va yagona visual token tizimi.
- Three.js sahnalari, WebGL/CSS fallback va reduced-motion qo‘llab-quvvatlashi.
- Rust/WASM compute core va TypeScript fallback.
- Supabase Auth va Edge Functions.
- talqerin_lab_workspaces hamda talqerin_lab_workspace_versions cloud jadvallari.
- Lokal autosave, snapshot, ZIP import/export va sandbox preview.
- 50 ta loyiha topshirig‘i, uchta editorial katalog, ProofLab va Technology Observatory.
- GitHub Actions: Node type-check, Deno Edge Function type-check, Rust test/build, to‘liq npm audit, production smoke-test va Chromium Playwright suite.

### Saqlanishi shart bo‘lgan chegaralar

1. public.nova_contact_messages — amaldagi legacy contact jadvali. Uning nomi, schema va RLS siyosatlari alohida migration review’siz o‘zgartirilmaydi.
2. talqerin_lab_workspaces va talqerin_lab_workspace_versions — mavjud cloud Workbench ma’lumotlari. Yangi schema ularga mos migratsiya rejasiz ustidan yozilmaydi.
3. Anonymous/public foydalanuvchi private workspace, draft yoki jamoa ma’lumotlarini o‘qiy olmaydi.
4. AI provider secret’lari faqat server-side Edge Function secrets’da qoladi. Frontend bundle, VITE_* va Git repository’ga secret yozilmaydi.
5. Reference saytlar learning source sifatida ko‘rsatiladi; hamkorlik yoki endorsement deb taqdim etilmaydi. Uchinchi tomon kodi va aktivlari ruxsatsiz ko‘chirilmaydi.
6. Mavjud 50 loyiha, 300 editorial resurs, ProofLab tarixi va foydalanuvchi workspace’lari yo‘qotilmasligi kerak.

## 3. Taklif etilayotgan platforma modeli

### 3.1. Asosiy obyektlar

| Obyekt | Vazifasi | Muhim qoida |
|---|---|---|
| User profile | Foydalanuvchi profili | Auth identity bilan bog‘lanadi; maxfiy maydonlar public emas |
| Organization | Jamoa, ta’lim muassasasi yoki loyiha guruhi | Har bir tashkilot alohida data boundary’ga ega |
| Membership | User va organization orasidagi rol | Rol faqat trusted server-side oqim orqali boshqariladi |
| Project | Muammo, maqsad, owner, status va deadline | Workspace va evidence bilan bog‘lanadi |
| Project membership | Loyiha bo‘yicha ruxsat | Organization a’zoligi barcha loyihalarga avtomatik ruxsat bermaydi |
| Workspace | Editor fayllari va faol holat | Mavjud Workbench schema bilan bosqichma-bosqich moslashtiriladi |
| Workspace version | Qayta tiklanadigan revision | Revision raqami va snapshot izchil saqlanadi |
| Artifact | ZIP, hisobot, rasm, prototip yoki eksport | Private storage va permission bilan himoyalanadi |
| Evidence record | Manba, kuzatuv, test natijasi va cheklov | Provenance, sana, muallif va verifikatsiya holati saqlanadi |
| Activity event | Muhim o‘zgarishlar auditi | Append-only; maxfiy qiymatlar log’ga yozilmaydi |

### 3.2. Rollar

Boshlang‘ich role modeli:

- **Owner** — tashkilotni va uning a’zolarini boshqaradi.
- **Admin** — a’zolar, loyihalar va sozlamalarni boshqaradi; ownership’ni o‘zboshimchalik bilan o‘zgartirmaydi.
- **Editor** — ruxsat berilgan loyiha va materiallarni tahrirlaydi.
- **Reviewer** — natija, dalil va draft’larni ko‘rib chiqadi; qarori auditga yoziladi.
- **Member** — biriktirilgan loyihada ishlaydi.
- **Viewer** — faqat o‘qish huquqiga ega.

Rollar UI’da tugmalarni yashirish bilan cheklanmaydi. Ular database RLS va server-side authorization orqali majburiy qilinadi. Frontend faqat ruxsat holatini aks ettiradi; u xavfsizlik chegarasi emas.

## 4. Texnik arxitektura qarorlari

### 4.1. Frontend: module registry va aniq chegaralar

Har bir katta modul quyidagi shartnomaga ega bo‘lishi kerak:

- barqaror route va module ID;
- alohida lazy entry point;
- o‘ziga tegishli data model va validation;
- loading, empty, error va offline holatlari;
- maxfiy bo‘lmagan, versiyalangan analytics event nomlari;
- boshqa modullar bilan hujjatlashtirilgan interface.

Birinchi bosqichda yangi global state framework yoki micro-frontend kiritish shart emas. Mavjud React arxitekturasi yetarli. Umumiy state faqat takroriy ehtiyoj isbotlanganda markazlashtiriladi.

### 4.2. Backend: Supabase va RLS

Taklif etilayotgan yangi jadvallar (migration dizaynidan keyin):

- talqerin_profiles
- talqerin_organizations
- talqerin_organization_members
- talqerin_projects
- talqerin_project_members
- talqerin_project_artifacts
- talqerin_evidence_records
- talqerin_activity_events

Bu nomlar taklif; mavjud schema tekshirilmasdan migration yozilmaydi.

RLS siyosati har bir jadval uchun alohida yoziladi. Organization va project membership permission’lari indekslangan authorization helper’lari bilan loyihalanadi. service_role faqat server-side, eng kichik zarur amallar uchun ishlatiladi.

**Majburiy xavfsizlik sinovlari:**

- User A User B’ning workspace’ini SELECT qila olmaydi.
- Boshqa organization a’zosi private project’ni ko‘ra olmaydi.
- Viewer UPDATE/DELETE qila olmaydi.
- Revoked membership keyingi request’dan boshlab ruxsat bermaydi.
- Draft va private artifact public URL orqali ochilmaydi.
- Anonymous rol faqat aniq public/published yozuvlarni o‘qiy oladi.

### 4.3. File storage va revision

Project artifact’lari public bucket’da saqlanmaydi. Private storage, ownership check, qisqa muddatli signed URL va file type/size validation ishlatiladi.

Cloud workspace revision yozish jarayoni atomar bo‘lishi kerak: workspace revision’i va unga tegishli version snapshot’idan biri saqlanib, ikkinchisi yiqilib qoladigan holatga yo‘l qo‘yilmaydi. Buning uchun server-side RPC/transaction yoki ekvivalent xavfsiz amaliyot tanlanadi.

Mavjud workspace’lar yangi Project modeliga quyidagi ketma-ketlikda ko‘chiriladi:

1. Eski owner va project ID’larini inventarizatsiya qilish.
2. Har bir yozuv uchun mos organization/project mapping yaratish.
3. Eski JSON fayllarining checksum va byte hajmini tekshirish.
4. Yangi mapping’ni shadow/read-only rejimda solishtirish.
5. Rollback nuqtasini saqlab, kichik cohort’da migratsiyani sinash.
6. Ikki tomonlama tekshiruvdan keyingina yangi oqimni asosiy qilish.

### 4.4. Evidence va provenance

Evidence record quyidagi maydonlarga ega bo‘lishi kerak:

- source URL yoki ichki artifact ID;
- evidence turi: observation, document, experiment, prototype yoki review;
- kuzatilgan/yaratilgan sana;
- muallif va tegishli project;
- checksum yoki source version;
- status: unverified, reviewed, accepted yoki rejected;
- limitations va context.

AI xulosasi evidence o‘rnini bosmaydi. AI yaratgan material AI-generated draft sifatida belgilanadi va inson review’isiz verified maqomini olmaydi.

### 4.5. AI va integratsiyalar

AI chaqiruvlari Edge Function orqali bajariladi. Har bir request:

- foydalanuvchi va project authorization’dan o‘tadi;
- input/output schema validation qiladi;
- UTF-8 byte limitlari va rate limit’ga ega;
- secret/PII filtrlari bilan tekshiriladi;
- model, prompt version, token sarfi va natija statusini maxfiy bo‘lmagan metadata sifatida qayd etadi.

AI javobi production data’ni bevosita o‘zgartirmaydi. U review qilinadigan proposal bo‘ladi; Apply/Publish amali alohida foydalanuvchi tasdig‘i bilan bajariladi.

### 4.6. PWA va offline

Offline rejim bosqichma-bosqich kiritiladi:

- public katalog va maqolalarning oxirgi muvaffaqiyatli nusxasini read-only ko‘rsatish;
- Workbench draft’larini lokal saqlash;
- offline yozuvlarni sync queue’da saqlash va conflict bo‘lsa foydalanuvchiga tanlov berish;
- private ma’lumotlarni umumiy cache’ga kiritmaslik;
- logout bo‘lganda user-specific cache’ni tozalash.

Service Worker authenticated API yoki private response’ni umumiy cache’ga yozmasligi kerak.

## 5. Yetkazib berish bosqichlari

### Phase 0 — Stability baseline

**Holat: ushbu yangilanish doirasida bajarildi.**

- Umumiy visual system va responsive regressiya testlari.
- Workbench path/size/secret validation, sandbox preview va ZIP import himoyasi.
- Supabase Edge Function type-check va server-side input validation.
- Technology Observatory: WebGL fallback, keyboard controls, reduced-motion/offscreen rendering.
- Dependency audit, production smoke va Playwright CI.

### Phase 1 — Platform Core

**Keyingi implementatsiya bosqichi.**

- Module registry va yagona route/navigation contract.
- User profile va session lifecycle UI.
- Platform notification/error model.
- Typed API boundary va shared validation.
- Audit event’lar uchun minimal schema.
- Feature flags faqat yangi modulni cohort asosida sinash ehtiyoji bo‘lsa.

**Exit criteria:** modul qo‘shish mavjud modullarni buzmaydi; route-level loading/error holatlari test bilan qoplanadi; authenticated va anonymous holatlar aniq ajratiladi.

### Phase 2 — Team & Project Graph

- Organization yaratish va taklifnoma oqimi.
- Membership role’lari.
- Project create/detail/status/milestone.
- Project member permissions.
- Workbench’ni project’ga ulash.
- Private artifact va revision tarixini serverda boshqarish.

**Exit criteria:** ikki mustaqil test user va ikki organization bilan RLS cross-access testlarining barchasi pass; revoke, restore va conflict oqimlari E2E bilan tekshirilgan.

### Phase 3 — Evidence Workflow

- Evidence registry va source provenance.
- Prototype/demo artifact biriktirish.
- Reviewer comment va decision.
- ProofLab natijasini project evidence’ga eksport qilish.
- AI proposal’ni draft sifatida saqlash, review va approval.

**Exit criteria:** concept, prototype, pilot va production holatlari UI hamda data layer’da farqlanadi; verified status faqat ruxsatli inson review’i bilan beriladi.

### Phase 4 — Editorial CMS

- Media, Articles va Library uchun alohida editor form’lar.
- Draft → in_review → approved → scheduled → published → archived.
- Role-based preview va audit trail.
- Rights/provenance, captions va alt-text majburiy tekshiruvi.
- Anonymous uchun faqat published yozuvlar.

**Exit criteria:** anonymous user draft’ni o‘qiy olmaydi; role va storage-policy testlari to‘liq; restore va audit trail tekshirilgan.

### Phase 5 — Applied Lab

- ProofLab uchun reviewed statistika implementatsiyalari va sample-size/power planning.
- Chip/technology observatory uchun interaktiv modul shartnomasi.
- Reusable 3D scene lifecycle, memory/performance budget va fallback standard.
- LAB mashqlari uchun acceptance-test registry.

**Exit criteria:** ilmiy hisoblar mustaqil reference testlar bilan solishtirilgan; 3D modul reduced-motion, low-end fallback va WebGL context-loss testidan o‘tgan.

### Phase 6 — Production operations

- Backup/restore drill.
- Error monitoring va performance telemetry.
- Release manifest, migration checklist va rollback procedure.
- Cross-browser E2E: Chromium, Firefox, WebKit.
- PWA offline/sync conflict testlari.
- Accessibility audit va keyboard-only smoke test.

**Exit criteria:** release checklist, rollback sinovi, backup restore va critical-flow E2E tasdiqlangan.

## 6. Birinchi katta yangilanish uchun tavsiya

Eng maqbul yo‘l — darhol to‘liq CMS yoki katta AI agent qurish emas. Dastlab **Project Graph + Team Access** asosini yaratish.

Sababi: hozir 50 loyiha, Workbench, Evidence Bridge, ProofLab va keyingi editorial workflow bir-biridan mustaqil. Ularni organization/project/membership modeli bog‘lasa, keyingi funksiyalar alohida login va data storage yaratmasdan umumiy platformaga ulanadi.

### Birinchi MVP scope

1. Profile/session sahifasi.
2. Bitta shaxsiy workspace (organization’siz ham ishlaydi).
3. Project create va project detail.
4. Project’ga Workbench’ni ulash.
5. Project activity timeline.
6. Invite va team role’lari — faqat RLS migration va testlardan keyin.
7. Existing local/cloud workspace’ni yo‘qotmasdan project modeliga ko‘chirish.

**MVP’da bo‘lmaydi:** real-time multiplayer editor, public social feed, marketplace, to‘liq CRM va noma’lum uchinchi tomon AI agentlari. Ular alohida discovery va xavfsizlik tekshiruvidan keyin ko‘riladi.

## 7. Keyingi versiya uchun release gate

- [ ] DB migration production schema bilan diff qilingan.
- [ ] Rollback migration yoki tiklash rejasi sinovdan o‘tgan.
- [ ] RLS cross-user/cross-organization testlari pass.
- [ ] Private file URL’lari ruxsatsiz ochilmaydi.
- [ ] Secret’lar repository va browser bundle’da yo‘q.
- [ ] npm audit high/critical vulnerability topmaydi.
- [ ] Edge Function type-check va integration testlari pass.
- [ ] Node/unit, Rust, WASM va browser testlari pass.
- [ ] 320px dan 1440px gacha responsive overflow testlari pass.
- [ ] Keyboard, reduced motion va screen-reader labels tekshirilgan.
- [ ] Offline cache’da private response yo‘q.
- [ ] Backup restore va rollback drill bajarilgan.
- [ ] Production deploy’dan keyin asset, PWA va WASM smoke-test o‘tgan.

## 8. Implementatsiyadan oldingi ochiq qarorlar

1. Platforma birinchi navbatda yakka foydalanuvchilar uchunmi yoki tashkilot/jamoalar uchunmi?
2. Organization taklifnomalari email link bilanmi yoki administrator tomonidan qo‘shish bilanmi?
3. Birinchi beta cohort kimlar: TALQERIN ichki jamoasi, ta’lim jamoasi yoki tashqi pilot hamkorlarmi?
4. Project artifact’lari uchun storage kvotasi va ruxsat etilgan file turlari qanday bo‘ladi?
5. Qaysi project’lar private, qaysilari public showcase bo‘lishi mumkin?
6. AI proposal’larni kim review qiladi va model xarajatlari uchun limit kim tomonidan belgilanadi?

Bu qarorlar aniqlanmasdan to‘liq multi-tenant CMS yoki real-time collaboration’ni boshlash scope va xavfsizlik qarzini oshiradi.

---

**Tayyorlik xulosasi:** hozirgi barqarorlashtirish branch’i keyingi platform bosqichiga poydevor tayyorlaydi. Birinchi katta implementatsiya sifatida Project Graph + Team Access tanlandi; ushbu hujjat production deploy yoki database migration’ni avtomatik boshlamaydi.
