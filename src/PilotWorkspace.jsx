import { useMemo, useState } from "react";
import "./pilot-workspace.css";

const INITIAL_DRAFT = {
  title: "",
  problem: "",
  audience: "",
  workaround: "",
  evidence: "",
  experiment: "",
  successMetric: "",
  owner: "",
  timebox: "2–4 hafta",
  permissionConfirmed: false
};

const INTERVIEW_QUESTIONS = [
  "Oxirgi marta bu muammoga duch kelganingiz qachon bo‘ldi? Vaziyatni eslab aytib bera olasizmi?",
  "O‘sha vaziyatda ishni qanday boshladingiz va qadam-baqadam nima qildingiz?",
  "Qaysi qadam eng ko‘p vaqt yoki kuch oldi? Nima sababdan?",
  "Hozir bu vazifani bajarish uchun qaysi vosita yoki yordamdan foydalanasiz?",
  "Jarayon muvaffaqiyatli tugaganini qaysi belgi orqali bilasiz?",
  "Agar shu jarayonni kuzatsak, qaysi natija sizga haqiqiy yengillik berganini ko‘rsatadi?"
];

function buildPilotMarkdown(draft, readiness) {
  const value = (input) => input.trim() || "Hozircha aniqlanmagan";
  const checklist = readiness.map((item) => "- [" + (item.ready ? "x" : " ") + "] " + item.label).join("\n");
  const questions = INTERVIEW_QUESTIONS.map((question, index) => (index + 1) + ". " + question).join("\n");

  return [
    "# TALQERIN — Pilot charter",
    "",
    "Tayyorlangan sana: " + new Date().toLocaleDateString("uz-UZ"),
    "Ishchi nom: " + value(draft.title),
    "",
    "## 1. Muammo va auditoriya",
    "- Muammo: " + value(draft.problem),
    "- Maqsadli foydalanuvchi guruhi: " + value(draft.audience),
    "- Hozirgi yechim / workaround: " + value(draft.workaround),
    "- Muammo bo‘yicha mavjud dalil: " + value(draft.evidence),
    "",
    "## 2. Birinchi sinov",
    "- Sinov gipotezasi va eng kichik tajriba: " + value(draft.experiment),
    "- Muvaffaqiyat mezoni (baseline, target, o‘lchash usuli): " + value(draft.successMetric),
    "- Mas’ul rol yoki jamoa: " + value(draft.owner),
    "- Rejalashtirilgan muddat: " + draft.timebox,
    "",
    "## 3. Tayyorgarlik tekshiruvi",
    "- Bajarilgan mezonlar: " + readiness.filter((item) => item.ready).length + "/" + readiness.length,
    checklist,
    "",
    "## 4. Foydalanuvchi bilan suhbat savollari",
    questions,
    "",
    "## 5. Qaror qoidasi",
    "- Davom etish: oldindan kelishilgan asosiy mezon bajarildi, foydalanuvchi vazifani mustaqil bajara oldi va xavfsizlik/ruxsat talablari bajarildi.",
    "- Qayta ko‘rib chiqish: muammo tasdiqlandi, ammo yechim yoki tajriba dizayni natija bermadi; keyingi sinov uchun bitta aniq o‘zgarish belgilanadi.",
    "- To‘xtatish: muammo yetarli dalil bilan tasdiqlanmadi, foydalanuvchiga qiymat ko‘rinmadi yoki ruxsat/xavfsizlik shartlari bajarilmadi.",
    "",
    "## 6. Chegaralar va maxfiylik",
    "- Ishtirokchilar roziligi va ma’lumotga kirish kelishuvi: " + (draft.permissionConfirmed ? "Tasdiqlangan deb belgilandi — amalda hujjat bilan tekshiring" : "Hali tasdiqlanmagan"),
    "- Ushbu fayl rejalashtirish shablonidir; shartnoma, rasmiy ruxsat yoki pilotni boshlash tasdig‘i emas.",
    "- Ishtirokchilarning ism-familiyasi, telefon raqami, emaili yoki maxfiy ma’lumotlarini bu faylga kiritmang.",
    "- 7/7 natija faqat ichki muhokamaga tayyorlikni anglatadi; tashkilot roziligi, huquqiy talablar va real access alohida tasdiqlanadi.",
    "",
    "---",
    "TALQERIN / IDEAS INTO IMPACT"
  ].join("\n");
}

export default function PilotWorkspace() {
  const [draft, setDraft] = useState(INITIAL_DRAFT);
  const [notice, setNotice] = useState("");

  const readiness = useMemo(() => [
    { label: "Muammo aniq va tekshiriladigan tarzda yozilgan", ready: draft.problem.trim().length >= 20 },
    { label: "Kim foydalanishi aniq belgilangan", ready: draft.audience.trim().length >= 3 },
    { label: "Muammo bo‘yicha real kuzatuv yoki dalil bor", ready: draft.evidence.trim().length >= 12 },
    { label: "Kichik va bajariladigan birinchi sinov tanlangan", ready: draft.experiment.trim().length >= 12 },
    { label: "Baseline, target va o‘lchash usuli ko‘rsatilgan", ready: draft.successMetric.trim().length >= 16 },
    { label: "Mas’ul rol yoki jamoa belgilangan", ready: draft.owner.trim().length >= 3 },
    { label: "Rozilik, access va ma’lumot qoidalari kelishilgan", ready: draft.permissionConfirmed }
  ], [draft]);

  const readyCount = readiness.filter((item) => item.ready).length;
  const progress = Math.round((readyCount / readiness.length) * 100);
  const statusLabel = readyCount === readiness.length ? "MUHOKAMA UCHUN TAYYOR" : readyCount >= 4 ? "ANIQLASHTIRISH DAVOM ETMOQDA" : "DRAFT / DALIL YIG‘ISH";

  const update = (event) => {
    const { name, value, checked, type } = event.target;
    setDraft((current) => ({ ...current, [name]: type === "checkbox" ? checked : value }));
    setNotice("");
  };

  const copyText = async (text, successMessage) => {
    try {
      await navigator.clipboard.writeText(text);
      setNotice(successMessage);
    } catch {
      setNotice("Clipboard ruxsati yo‘q. Markdown faylini yuklab oling yoki matnni qo‘lda tanlang.");
    }
  };

  const markdown = buildPilotMarkdown(draft, readiness);

  const downloadPlan = () => {
    const blob = new Blob([markdown], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "talqerin-pilot-charter.md";
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setNotice("Pilot charter Markdown fayli yuklab olishga tayyor.");
  };

  const reset = () => {
    setDraft(INITIAL_DRAFT);
    setNotice("Ishchi maydon tozalandi.");
  };

  return (
    <section className="pilot-workspace section-wrap" id="pilot-workspace" aria-labelledby="pilot-workspace-title" data-testid="pilot-workspace">
      <div className="section-heading">
        <span className="eyebrow">06 / PILOT OPERATIONS</span>
        <span className="section-note">DISCOVER · TEST · DECIDE</span>
      </div>

      <div className="pilot-intro">
        <div>
          <span className="eyebrow eyebrow-acid">A PRACTICAL DISCOVERY TOOL</span>
          <h2 id="pilot-workspace-title">Turn the next step<br /><em>into a pilot plan.</em></h2>
        </div>
        <p>G‘oyani darhol katta platformaga aylantirmang. Avval muammo kimda borligini, dalilni, eng kichik sinovni va muvaffaqiyat mezonini yozing. Reja ushbu sahifada lokal ishlaydi.</p>
      </div>

      <div className="pilot-layout">
        <div className="pilot-canvas">
          <div className="pilot-panel-head">
            <div><span className="eyebrow">01 / PILOT CHARTER</span><h3>Muammoni aniqlang.</h3></div>
            <span className="pilot-local-mark"><i /> LOCAL ONLY</span>
          </div>

          <label className="pilot-field">
            <span>ISHCHI NOM <small>ixtiyoriy</small></span>
            <input name="title" value={draft.title} onChange={update} maxLength={100} placeholder="Masalan: Talabalar uchun imkoniyat qidiruvi" />
          </label>

          <label className="pilot-field">
            <span>MUAMMO / QAYSI VAZIFA QIYIN? <small>majburiy mezon</small></span>
            <textarea name="problem" value={draft.problem} onChange={update} rows={3} maxLength={600} placeholder="Foydalanuvchi qaysi vaziyatda nimaga qiynaladi? Taxmin emas, kuzatilgan vaziyatni yozing." />
          </label>

          <div className="pilot-field-pair">
            <label className="pilot-field">
              <span>MAQSADLI FOYDALANUVCHI</span>
              <input name="audience" value={draft.audience} onChange={update} maxLength={180} placeholder="Masalan: texnikum talabalari" />
            </label>
            <label className="pilot-field">
              <span>MAS’UL ROL / JAMOA</span>
              <input name="owner" value={draft.owner} onChange={update} maxLength={160} placeholder="Masalan: loyiha koordinatori" />
            </label>
          </div>

          <label className="pilot-field">
            <span>HOZIRGI YECHIM / WORKAROUND <small>ixtiyoriy</small></span>
            <textarea name="workaround" value={draft.workaround} onChange={update} rows={2} maxLength={500} placeholder="Odamlar hozir bu vazifani qanday bajaryapti?" />
          </label>

          <label className="pilot-field">
            <span>MUAMMO BO‘YICHA DALIL</span>
            <textarea name="evidence" value={draft.evidence} onChange={update} rows={3} maxLength={600} placeholder="Suhbatlar, takrorlangan holatlar yoki kuzatuvlar. Shaxsiy ma’lumotlarni yozmang." />
          </label>

          <label className="pilot-field">
            <span>ENG KICHIK BIRINCHI SINOV</span>
            <textarea name="experiment" value={draft.experiment} onChange={update} rows={3} maxLength={600} placeholder="Qanday sodda prototip yoki vazifa bilan taxminni tekshirasiz? Kim va qanday bajaradi?" />
          </label>

          <label className="pilot-field">
            <span>MUVAFFAQIYAT MEZONI</span>
            <textarea name="successMetric" value={draft.successMetric} onChange={update} rows={3} maxLength={600} placeholder="Mezon + boshlang‘ich qiymat (baseline) + maqsad (target) + o‘lchash usuli + muddat." />
          </label>

          <div className="pilot-field-pair pilot-field-pair-bottom">
            <label className="pilot-field">
              <span>SINOV MUDDATI</span>
              <select name="timebox" value={draft.timebox} onChange={update}>
                <option>1 hafta</option>
                <option>2–4 hafta</option>
                <option>1–2 oy</option>
                <option>Kelishiladi</option>
              </select>
            </label>
            <div className="pilot-consent">
              <label>
                <input type="checkbox" name="permissionConfirmed" checked={draft.permissionConfirmed} onChange={update} />
                <span>Sinovdan oldin ishtirokchilar roziligi, zarur access va ma’lumotdan foydalanish qoidalari kelishilgan.</span>
              </label>
            </div>
          </div>

          <div className="pilot-actions">
            <button type="button" className="button button-acid" onClick={downloadPlan}>Markdown rejasini yuklab olish ↗</button>
            <button type="button" className="pilot-secondary-action" onClick={() => copyText(markdown, "Pilot charter nusxalandi.")}>Rejani nusxalash</button>
            <button type="button" className="pilot-reset" onClick={reset}>Tozalash ↺</button>
          </div>
          <p className="pilot-notice" role="status" aria-live="polite">{notice}</p>
        </div>

        <aside className="pilot-side">
          <div className="pilot-readiness">
            <div className="pilot-side-head"><span className="eyebrow">02 / READINESS GATE</span><span className="pilot-count" data-testid="pilot-readiness-count">{readyCount}/7</span></div>
            <strong className="pilot-readiness-status" data-testid="pilot-readiness-status">{statusLabel}</strong>
            <div className="pilot-progress-track" role="progressbar" aria-label="Pilot rejasining tayyorlik mezonlari" aria-valuemin="0" aria-valuemax="7" aria-valuenow={readyCount}><span style={{ width: progress + "%" }} /></div>
            <p className="pilot-readiness-copy">{readyCount === 7 ? "Asosiy savollar javoblangan. Endi reja mas’ul tomon bilan ko‘rib chiqilishi mumkin." : "Har bir bandni faqat dalil yoki kelishuv mavjud bo‘lganda bajaring. Bo‘sh joylarni to‘ldirishning o‘zi dalil hisoblanmaydi."}</p>
            <ul className="pilot-gate-list">
              {readiness.map((item, index) => <li key={item.label} className={item.ready ? "is-done" : ""}><span>{item.ready ? "✓" : String(index + 1).padStart(2, "0")}</span>{item.label}</li>)}
            </ul>
            <p className="pilot-gate-caveat">7/7 — ichki muhokamaga tayyorlik xolos. Bu rasmiy ruxsat, shartnoma yoki pilotni boshlash tasdig‘i emas.</p>
          </div>

          <div className="pilot-interview">
            <div className="pilot-side-head"><span className="eyebrow">03 / USER INTERVIEW</span><span className="pilot-side-tag">NO LEADING QUESTIONS</span></div>
            <h3>Odamni emas,<br /><em>muammoni tinglang.</em></h3>
            <p className="pilot-interview-intro">Suhbat boshida maqsadni tushuntiring, yozib olish uchun alohida rozilik oling va shaxsiy ma’lumot yig‘mang.</p>
            <ol className="pilot-question-list">
              {INTERVIEW_QUESTIONS.slice(0, 5).map((question, index) => <li key={question}><span>0{index + 1}</span>{question}</li>)}
            </ol>
            <button type="button" className="pilot-secondary-action" onClick={() => copyText(INTERVIEW_QUESTIONS.map((question, index) => (index + 1) + ". " + question).join("\n"), "Intervyu savollari nusxalandi.")}>Savollarni nusxalash ↗</button>
          </div>

          <div className="pilot-decision">
            <span className="eyebrow">04 / DECISION RULE</span>
            <div><strong>CONTINUE</strong><p>Asosiy mezon bajarildi va foydalanuvchi vazifani bajara oldi.</p></div>
            <div><strong>REVISE</strong><p>Muammo tasdiqlandi, lekin yechim yoki sinov dizaynini o‘zgartirish kerak.</p></div>
            <div><strong>STOP</strong><p>Muammo dalil bilan tasdiqlanmadi yoki ruxsat/xavfsizlik shartlari bajarilmadi.</p></div>
          </div>
        </aside>
      </div>

      <div className="pilot-privacy-note"><span className="eyebrow">DATA BOUNDARY</span><p>Ushbu ishchi maydon ma’lumotni brauzer xotirasida ushlab turadi; serverga yoki Supabase’ga yubormaydi va sahifa yangilanganda tozalanadi. Yuklab olingan fayl sizning qurilmangizda qoladi. Ism, telefon, email, maxfiy yoki boshqa shaxsni aniqlovchi ma’lumotlarni kiritmang.</p></div>
    </section>
  );
}
