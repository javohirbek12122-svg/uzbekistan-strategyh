export const chipManufacturingStages = Object.freeze([
  {
    id: "architecture",
    number: "01",
    phase: "DESIGN",
    phaseTitle: "Loyihalash",
    title: "Arxitektura va chip dizayni",
    summary: "Avval chip qaysi vazifani bajarishi, qaysi bloklardan tuzilishi va ular qanday bog‘lanishi rejalashtiriladi.",
    whatHappens: "Muhandislar protsessor, xotira, aloqa interfeyslari va quvvat boshqaruvi kabi funksional bloklarni belgilaydi. Mantiqiy arxitektura tranzistorlar darajasigacha bosqichma-bosqich aniqlashtiriladi.",
    whyItMatters: "Dizayn xatosi keyingi barcha bosqichlarga ta’sir qiladi. Shu sababli fizik ishlab chiqarish boshlanishidan ancha oldin talablar, quvvat sarfi, tezlik va issiqlik cheklovlari muvofiqlashtiriladi.",
    output: "Chipning tekshiriladigan mantiqiy arxitekturasi va loyihalash spetsifikatsiyasi.",
    detail: "Bu bosqichda hali kremniy plastinada tayyor chip yo‘q. Muhandislar avval raqamli sxemaning qanday ishlashini aniqlaydi."
  },
  {
    id: "verification",
    number: "02",
    phase: "DESIGN",
    phaseTitle: "Loyihalash",
    title: "EDA, simulyatsiya va verifikatsiya",
    summary: "Maxsus elektron loyihalash dasturlari sxemani tekshiradi, joylashtirish va ulanishlarni hisoblaydi.",
    whatHappens: "RTL tavsifi mantiqiy elementlarga sintez qilinadi. EDA vositalari vaqt diagrammalari, quvvat, signal yaxlitligi va fizik joylashuvni modellashtiradi; verifikatsiya testlari kutilmagan holatlarni izlaydi.",
    whyItMatters: "Kremniyga ko‘chirilgan xatoni tuzatish juda qimmat. Simulyatsiya va formal tekshiruv muammolarni ishlab chiqarishdan oldin topishga yordam beradi.",
    output: "Tekshirilgan netlist, fizik layout va ishlab chiqarish uchun tayyor dizayn ma’lumotlari.",
    detail: "EDA — Electronic Design Automation. Bu dasturiy vositalar milliardlab elementli sxemalarni boshqariladigan loyihaga aylantiradi."
  },
  {
    id: "reticle",
    number: "03",
    phase: "MASK",
    phaseTitle: "Fotomaska",
    title: "Fotomaska va reticle tayyorlash",
    summary: "Chip naqshlari yorug‘lik orqali plastinaga ko‘chirilishi uchun maxsus fotomaskalar tayyorlanadi.",
    whatHappens: "Loyihadagi qatlam naqshlari reticle deb ataladigan yuqori aniqlikdagi maskalarga aylantiriladi. Har bir maska ma’lum bir qatlamning geometrik naqshini tashiydi va litografiya tizimida ishlatiladi.",
    whyItMatters: "Tranzistorlar va ularni bog‘laydigan elementlar juda mayda bo‘lgani sabab naqshning aniqligi chipning ishlashiga bevosita ta’sir qiladi.",
    output: "Turli ishlab chiqarish qatlamlari uchun maskalar to‘plami.",
    detail: "Bitta chip uchun ko‘plab maskalar talab qilinishi mumkin. Ularning soni texnologik jarayon va chip murakkabligiga bog‘liq."
  },
  {
    id: "wafer",
    number: "04",
    phase: "WAFER",
    phaseTitle: "Kremniy plastina",
    title: "Kremniy plastinani tayyorlash",
    summary: "Yuqori tozalikdagi kremniydan tekis, silliq va bir xil xususiyatli dumaloq plastina olinadi.",
    whatHappens: "Monokristall kremniy ingotidan yupqa plastinalar kesiladi, sirt nuqsonlari kamaytiriladi va juda tekis holatga keltiriladi. Ishlab chiqarish davomida plastina ko‘plab chip nusxalari uchun asos bo‘ladi.",
    whyItMatters: "Sirtning tekisligi va material tozaligi keyingi mikroskopik qatlamlarning bir xil hosil bo‘lishi uchun zarur.",
    output: "Toza va tekis kremniy wafer — kelajakdagi chiplar joylashadigan asos.",
    detail: "Wafer odatda dumaloq bo‘ladi. Uning ustiga bir vaqtning o‘zida o‘nlab yoki yuzlab chip nusxalari joylashtirilishi mumkin."
  },
  {
    id: "deposition",
    number: "05",
    phase: "FRONT-END",
    phaseTitle: "Tranzistor qatlamlari",
    title: "Yupqa qatlamlarni hosil qilish",
    summary: "Kremniy yuzasiga izolyator, yarimo‘tkazgich yoki boshqa funksional materiallarning juda yupqa qatlamlari qo‘shiladi.",
    whatHappens: "Jarayonga qarab oksidlash, kimyoviy bug‘ fazasidan cho‘ktirish (CVD), fizik bug‘ fazasidan cho‘ktirish (PVD) yoki atom qatlamli cho‘ktirish (ALD) kabi usullar qo‘llanadi.",
    whyItMatters: "Tranzistorning darvozasi, izolyatsiyasi va boshqa mikroskopik qismlari kerakli elektr xususiyatiga ega qatlamlardan tuziladi.",
    output: "Keyingi naqsh tushirish uchun tayyor yupqa material qatlami.",
    detail: "Qatlam qalinligi va tarkibi mahsulot arxitekturasiga bog‘liq. Bu yerda real zavod retseptlari yoki parametrlar emas, jarayonning vazifasi ko‘rsatilgan."
  },
  {
    id: "lithography",
    number: "06",
    phase: "LITHOGRAPHY",
    phaseTitle: "Litografiya",
    title: "Fotorezist va yorug‘lik naqshi",
    summary: "Yorug‘lik yordamida maskadagi naqsh plastina ustidagi sezgir qatlamga ko‘chiriladi.",
    whatHappens: "Wafer yuzasiga fotorezist qatlami surtiladi. Litografiya tizimi maskadagi naqshni DUV yoki ayrim ilg‘or jarayonlarda EUV yorug‘ligi yordamida fotorezistga proyeksiya qiladi.",
    whyItMatters: "Litografiya tranzistorlar va ulanishlar qayerda paydo bo‘lishini belgilovchi asosiy naqshlash bosqichidir.",
    output: "Fotorezist yuzasida keyingi ishlov uchun tayyor naqsh.",
    detail: "DUV — chuqur ultrabinafsha, EUV — ekstremal ultrabinafsha. Qaysi tizim ishlatilishi texnologik avlodga bog‘liq."
  },
  {
    id: "etch",
    number: "07",
    phase: "PATTERNING",
    phaseTitle: "Naqshni shakllantirish",
    title: "Rivojlantirish va o‘yish",
    summary: "Fotorezistdagi naqsh asosida kerakli joylar ochiladi va ostidagi material qatlamiga shakl beriladi.",
    whatHappens: "Fotorezistning kerakli qismlari rivojlantirish bosqichida olib tashlanadi. Keyin quruq yoki ho‘l o‘yish jarayoni ochilgan joylarda materialni tanlab olib, kerakli geometrik naqshni hosil qiladi.",
    whyItMatters: "Faqat kerakli joylarda material qolishi yoki olib tashlanishi tranzistor va ulanishlarning shaklini belgilaydi.",
    output: "Kremniy yoki yupqa qatlamda litografiya naqshiga mos fizik struktura.",
    detail: "Litografiya va o‘yish ko‘pincha birgalikda ishlaydi: biri naqshni belgilaydi, ikkinchisi materialga ko‘chiradi."
  },
  {
    id: "doping",
    number: "08",
    phase: "TRANSISTOR",
    phaseTitle: "Tranzistor hosil qilish",
    title: "Legirlash va elektr xususiyatlarini sozlash",
    summary: "Kremniyning ayrim hududlariga boshqarilgan aralashmalar kiritilib, ularning elektr xususiyatlari o‘zgartiriladi.",
    whatHappens: "Ion implantatsiyasi kabi usullar orqali tanlangan hududlarda dopant atomlari joylashtiriladi. Keyingi termik ishlov kristall tuzilmani tiklash va kerakli elektr xususiyatlarini faollashtirishga xizmat qiladi.",
    whyItMatters: "N- va P-turdagi hududlar tranzistorning tokni boshqarish xususiyatlarini hosil qilishda muhim rol o‘ynaydi.",
    output: "Elektr xususiyatlari boshqarilgan tranzistor elementlari va ularning kontakt hududlari.",
    detail: "Bu tushuntirish fizik prinsipni ko‘rsatadi. Ion energiyasi, doza yoki termik rejim kabi zavod parametrlarini bermaydi."
  },
  {
    id: "planarization",
    number: "09",
    phase: "REPEAT",
    phaseTitle: "Qatlamlarni takrorlash",
    title: "Tozalash, tekislash va ko‘p qatlamli sikl",
    summary: "Har bir naqshlash siklidan keyin sirt tozalanadi va keyingi qatlam uchun tekislanadi.",
    whatHappens: "Sirt iflosliklardan tozalanadi. Kimyoviy-mexanik tekislash (CMP) ortiqcha materialni olib tashlab, keyingi qatlamga tayyor tekis yuzani yaratadi. Depozitsiya, litografiya, o‘yish va tozalash sikllari ko‘p marta takrorlanishi mumkin.",
    whyItMatters: "Yangi qatlamlar avvalgi qatlamlar ustiga aniq joylashishi kerak. Juda kichik notekislik ham keyingi bosqichlarda xato keltirib chiqarishi mumkin.",
    output: "Keyingi ishlab chiqarish sikli uchun tekislangan va tozalangan ko‘p qatlamli struktura.",
    detail: "Mikrochip ishlab chiqarish bitta chiziqli ketma-ketlik emas. Bir nechta bosqichlar qatlamma-qatlam takrorlanadi."
  },
  {
    id: "interconnect",
    number: "10",
    phase: "BACK-END",
    phaseTitle: "Metall ulanishlar",
    title: "BEOL: tranzistorlarni ulash",
    summary: "Tayyor tranzistorlar metall yo‘llar va izolyatsiya qatlamlari orqali murakkab sxemaga ulanadi.",
    whatHappens: "BEOL — Back End of Line bosqichida ko‘p qatlamli metall o‘tkazgichlar, kontaktlar va dielektrik qatlamlar hosil qilinadi. Ular tranzistorlar o‘rtasida elektr signallarini uzatadi.",
    whyItMatters: "Tranzistorlar alohida ishlay olmaydi. Ularni to‘g‘ri ulash chipning hisoblash, xotira va aloqa funksiyalarini bir tizimga birlashtiradi.",
    output: "Metall ulanishlar tarmog‘i va himoya qatlamlariga ega yakunlanayotgan chip strukturalari.",
    detail: "FEOL asosan tranzistorlarni yaratishga, BEOL esa ularni o‘zaro ulashga qaratiladi."
  },
  {
    id: "wafer-test",
    number: "11",
    phase: "TEST",
    phaseTitle: "Wafer sinovi",
    title: "Elektr sinovi va sifat xaritasi",
    summary: "Plastina hali kesilmagan paytda har bir chip nusxasi elektr jihatdan tekshiriladi.",
    whatHappens: "Wafer probing uskunasi maxsus kontaktlar orqali har bir die’ning belgilangan elektr sinovlarini bajaradi. Natijalar xaritaga tushirilib, ishlaydigan va nosoz nusxalar ajratiladi.",
    whyItMatters: "Qadoqlashga faqat kerakli sinovlardan o‘tgan chiplarni yuborish vaqt va material sarfini kamaytiradi.",
    output: "Wafer xaritasi, sinov natijalari va saralangan chip nusxalari.",
    detail: "Yield — ishlab chiqarilgan umumiy chip nusxalaridan talabga javob berganlarining ulushi. U chip narxi va ishlab chiqarish samaradorligiga ta’sir qiladi."
  },
  {
    id: "packaging",
    number: "12",
    phase: "FINISH",
    phaseTitle: "Qadoqlash va yakuniy sinov",
    title: "Kesish, korpuslash va yakuniy tekshiruv",
    summary: "Wafer alohida chiplar — die’larga kesiladi, korpusga joylanadi va yana sinovdan o‘tkaziladi.",
    whatHappens: "Plastina alohida die’larga bo‘linadi. Har bir tanlangan die substratga yoki korpusga o‘rnatilib, elektr kontaktlari ulanadi, himoyalovchi qoplama bilan yakunlanadi va yakuniy testlardan o‘tkaziladi.",
    whyItMatters: "Korpus chipni tashqi muhitdan himoya qiladi, sovitish va plata bilan elektr aloqasini ta’minlaydi.",
    output: "Tekshiruvdan o‘tgan, qurilmaga o‘rnatishga tayyor mikrochip.",
    detail: "Yakuniy sinov tezlik, quvvat sarfi, harorat va ishonchlilik talablarini tekshirishi mumkin."
  }
]);

export const chipManufacturingDisclaimer =
  "Bu ta’limiy model ishlab chiqarishning 12 yirik bosqichini ko‘rsatadi. Haqiqiy chip texnologiyasi mahsulot va texnologik avlodga qarab yuzlab operatsiyalar, takroriy qatlam sikllari va qo‘shimcha sinovlardan iborat bo‘lishi mumkin.";

export const chipGlossary = Object.freeze([
  { term: "Wafer", meaning: "Ko‘plab chip nusxalari tayyorlanadigan dumaloq kremniy plastina." },
  { term: "Photolithography", meaning: "Maskadagi naqshni fotorezist qatlamiga yorug‘lik orqali ko‘chirish jarayoni." },
  { term: "EUV / DUV", meaning: "Yarimo‘tkazgich naqshlarini hosil qilishda ishlatiladigan ultrabinafsha litografiya diapazonlari." },
  { term: "CMP", meaning: "Kimyoviy-mexanik tekislash: sirtni keyingi qatlamga tayyorlash usuli." },
  { term: "FEOL / BEOL", meaning: "FEOL tranzistorlarni, BEOL esa ularni bog‘laydigan metall qatlamlarni shakllantiradi." },
  { term: "Yield", meaning: "Ishlab chiqarilgan chiplar ichida sifat sinovlaridan o‘tgan nusxalar ulushi." }
]);
