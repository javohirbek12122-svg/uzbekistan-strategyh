// Original 50 practical and startup project briefs recovered from the Yoshlar-Ishi source.
// Original titles, goals, steps and acceptance tests are retained as authored in the source.
const originalProjects = [
{id:"001",title:"Mavzu bo‘yicha bilim testi",cat:"Ta’lim va mustaqil o‘rganish",level:"A",levelName:"Asosiy",ref:"006",startup:false,engine:"quiz",goal:"O‘quvchiga darsdan oldin bilimini tekshirishga yordam beradigan veb-sayt yarating.",steps:["Bitta mavzuda beshta savol bering.","Har savolga javob tanlash mumkin bo‘lsin.","Yakunlash tugmasi natijani hisoblansin.","To‘g‘ri javoblar va qisqa izohlar chiqsin."],test:"Beshta savoldan uchtasiga to‘g‘ri javob berilsa, 3/5 natija chiqsin."},
{id:"002",title:"Imtihonga tayyorgarlik rejalashtirgichi",cat:"Ta’lim va mustaqil o‘rganish",level:"B",levelName:"O‘rta",ref:"Startap g‘oyasi",startup:true,engine:"study-plan",goal:"Imtihonga tayyorlanayotgan o‘quvchiga vaqtni mavzular bo‘yicha taqsimlash va bajarilgan ishni kuzatishga yordam beradigan xizmat prototipini yarating.",client:"O‘quvchi va uning o‘qituvchisi.",revenue:"O‘quvchi uchun bir nechta o‘quvchi rejasini kuzatish obunasi.",steps:["Kunlar soni, kunlik daqiqa va oltita mavzu kiriting.","Mavzularni kunlarga imkon qadar teng taqsimlang: nol kunni rad eting.","Har kunning mavzulari va ajratilgan umumiy vaqtini ko‘rsating.","Mavzularni bajarilgan deb belgilash, umumiy bajarilish foizi va rejani saqlash ishlasin."],test:"6 mavzu, 3 kun va kuniga 60 daqiqada har kunga 2 mavzu chiqsin; 3 mavzu bajarilsa, natija 50 foiz bo‘lsin."},
{id:"003",title:"O‘zlashtirish jadvali",cat:"Ta’lim va mustaqil o‘rganish",level:"B",levelName:"O‘rta",ref:"010",startup:false,engine:"mastery",goal:"O‘quvchiga qaysi mavzuni ko‘proq takrorlashni bilishga yordam beradigan veb-sayt yarating.",steps:["Bitta mavzu ro‘yxatini bering.","Har biriga 1 dan 5 gacha tayyorgarlik bahosi kiritilsin.","Mavzular past bahodan yuqoriga saralansin.","Baholarini o‘zgartirish va saqlash mumkin bo‘lsin."],test:"Algebra 2, geometriya 4 bo‘lsa, algebra oldin chiqsin; algebra 5 ga o‘zgartirilsa, tartib yangilansin."},
{id:"004",title:"Dars jadvalidagi vaqt to‘qnashuvlari",cat:"Ta’lim va mustaqil o‘rganish",level:"B",levelName:"O‘rta",ref:"011",startup:false,engine:"schedule",goal:"O‘quvchiga bir vaqtda qo‘yilgan darslarni aniqlashga yordam beradigan veb-sayt yarating.",steps:["Dars nomi, boshlanish va tugash vaqtini kiriting.","Kiritilgan darslar jadvalda ko‘rinsin.","Vaqti kesishgan darslar ajratilsin.","Tugash boshlanishidan oldin bo‘lsa, tushunarli xabar chiqsin."],test:"09:00–10:00 va 09:30–10:30 darslari to‘qnashsin, 10:30–11:00 darsi ular bilan to‘qnashmasin."},
{id:"005",title:"Gap tartibini tiklash",cat:"Tillar va yozma muloqot",level:"A",levelName:"Asosiy",ref:"024",startup:false,engine:"sentence",goal:"Til o‘rganuvchiga gap tuzishni mashq qilishga yordam beradigan veb-sayt yarating.",steps:["Beshta gapning so‘zlarini aralashtirib bering.","So‘z tugmalarini bosib gap yig‘sin.","Tekshirish tugmasi tartibni baholasin.","Qayta boshlash tugmasi tanlovni tozalasin."],test:"“Men / kitob / o‘qiyman” tartibi to‘g‘ri deb chiqsin; qayta boshlanganda gap bo‘shasin.",note:"Manba matnidagi “Men / kitob / o‘ynaman” namunasi grammatik jihatdan shubhali. Mashq uchun mazmunan to‘g‘ri “o‘qiyman” shakli qo‘llandi."},
{id:"006",title:"Matn takrorlarini topish",cat:"Tillar va yozma muloqot",level:"B",levelName:"O‘rta",ref:"030",startup:false,engine:"word-count",goal:"Matn muallifiga ko‘p takrorlangan so‘zlarni ko‘rishga yordam beradigan veb-sayt yarating.",steps:["Matn kiritish maydonini yarating.","So‘zlarni kichik harfga o‘tkazib, tinish belgilarini hisobdan chiqaring.","Har so‘zning takrorini sanang.","Eng ko‘p uchragan beshtasini soni bilan ko‘rsating."],test:"“Kitob, kitob va daftar” matnida “kitob” 2, “va” 1, “daftar” 1 marta chiqsin."},
{id:"007",title:"Shaxsiy kitob javoni",cat:"Kitoblar va axborot izlash",level:"B",levelName:"O‘rta",ref:"050",startup:false,engine:"bookshelf",goal:"Kitobxonga shaxsiy kitoblar ro‘yxatini yuritishga yordam beradigan veb-sayt yarating.",steps:["Kitob nomi va muallifini qo‘shing.","Keyinroq, o‘qilmoqda va tugallangan holatlarini bering.","Holat bo‘yicha filtr yarating.","Kitoblar va o‘zgarishlar saqlansin."],test:"Kitob tugallangan holatiga o‘tkazilsa, “O‘qimoqda” filtridan chiqib, “Tugallangan” filtrida ko‘rinsin."},
{id:"008",title:"Kitob almashish xizmati",cat:"Kitoblar va axborot izlash",level:"B",levelName:"O‘rta",ref:"Startap g‘oyasi",startup:true,engine:"book-exchange",goal:"O‘qigan kitobini boshqasiga almashtirmoqchi bo‘lgan kitobxon uchun yaqin hududdagi kitoblarni topish va almashish so‘rovini qayd etadigan xizmat prototipini yarating.",client:"O‘qigan kitobini almashtirmoqchi bo‘lgan kitobxon.",revenue:"Kitob do‘konlari uchun pullik e’lon joylashtirish.",steps:["Sakkizta namuna kitobga janr, hudud va mavjudlik holatini bering.","Hudud va janr bo‘yicha qidiruvga filtrlang.","Mavjud kitobga almashish so‘rovini qayd eting; bir kitobga takroriy so‘rovni cheklang.","So‘rovni bekor qilish va ro‘yxatni brauzerda saqlash ishlasin."],test:"Bir kitobga ikki marta bosilganda bitta so‘rov qolsin; bekor qilingach qayta so‘rash mumkin bo‘lsin."},
{id:"009",title:"O‘quvchilar uchun amaliyot topish",cat:"Kasb va ishga tayyorgarlik",level:"B",levelName:"O‘rta",ref:"Startap g‘oyasi",startup:true,engine:"internship",goal:"Yoshlarga o‘z ko‘nikmalariga mos namunaviy amaliyotni topishga yordam beradigan xizmat prototipini yarating.",client:"Tajriba izlayotgan yoshlar va amaliyotni qabul qiluvchi tashkilotlar.",revenue:"Tashkilotlar uchun amaliyot e’lonini joylashtirish to‘lovi.",steps:["Oltita namuna amaliyotga yo‘nalish, hudud va talab qilinadigan ko‘nikmalarni yozing.","Foydalanuvchi o‘z ko‘nikmalari va hududini tanlasin.","Mos hududdagi e’lonlarni ko‘nikmalar mosligi foizi bo‘yicha saralang; yetishmagan ko‘nikmalarni ko‘rsating."],test:"4 talabadan 3 tasi mos bo‘lsa, 75 foiz va yetishmagan bitta ko‘nikma ko‘rinsin."},
{id:"010",title:"Vazifalar taxtasi",cat:"Jamoa va ishni tashkil etish",level:"B",levelName:"O‘rta",ref:"080",startup:false,engine:"kanban",goal:"Jamoaga vazifalar bajarilishini kuzatishga yordam beradigan veb-sayt yarating.",steps:["Vazifa nomini qo‘shing.","Yangi, bajarilmoqda va tugagan ustunlarini yarating.","Tugmalar orqali holatni almashtiring.","Har ustundagi son va vazifalar saqlansin."],test:"Yangi vazifa bajarilmoqda holatiga o‘tsa, yangi soni 1 ga kamayib, bajarilmoqda soni 1 ga oshsin."},
{id:"011",title:"Ish yukini taqsimlash",cat:"Jamoa va ishni tashkil etish",level:"B",levelName:"O‘rta",ref:"090",startup:false,engine:"workload",goal:"Jamoa yetakchisiga ish yukini taqsimlashga yordam beradigan veb-sayt yarating.",steps:["To‘rtta namuna a’zo kiriting.","Vazifa va soatni a’zoga biriktiring.","Har a’zoning jami soatini hisoblang.","Belgilangan soat chegarasidan oshganini ajrating."],test:"Chegara 8 bo‘lsa, 5 va 4 soatli vazifasi bor a’zo 9 soat bilan ortiqcha yuk deb chiqsin."},
{id:"012",title:"Qaror variantlarini solishtirish",cat:"Jamoa va ishni tashkil etish",level:"B",levelName:"O‘rta",ref:"091",startup:false,engine:"decision",goal:"Jamoaga qaror variantlarini ball orqali solishtirishga yordam beradigan veb-sayt yarating.",steps:["Uch variantga qulaylik ballarini kiriting.","Xarajat, vaqt va foyda uchun 30, 30, 40 foiz vazn qo‘llang.","Har mezonda 10 eng yaxshi ekanini yozing.","Vaznli natijalar bo‘yicha saralab ko‘rsating."],test:"Barcha mezonda 8 ball olgan variantning yakuniy natijasi 8 bo‘lsin."},
{id:"013",title:"Mahalla takliflari ovozi",cat:"Mahalla va jamoat makonlari",level:"B",levelName:"O‘rta",ref:"109",startup:false,engine:"voting",goal:"Aholiga obodonlashtirish g‘oyasini tanlashga yordam beradigan veb-sayt yarating.",steps:["Beshta g‘oya va namuna ovozlarini bering.","Bitta g‘oyaga ovoz berilsin.","Natijalar soni yangilansin.","Tanlov almashtirilganda eski ovoz ayrilib, yangisi qo‘shilsin."],test:"A dan B ga o‘tsa, A soni 1 kamayib, B soni 1 oshsin."},
{id:"014",title:"Mahallada usta topish",cat:"Mahalla va jamoat makonlari",level:"B",levelName:"O‘rta",ref:"Startap g‘oyasi",startup:true,engine:"local-master",goal:"Aholiga xizmat turi va hudud bo‘yicha usta topib, buyurtma qoralamasini tuzishga yordam beradigan xizmat prototipini yarating.",client:"Uydagi nosozlik uchun usta izlayotgan aholi va mahalliy ustalar.",revenue:"Ustalar uchun xizmat profilini yuritish obunasi.",steps:["Oltita xayoliy ustaga xizmat turi, hudud va namunaviy boshlang‘ich narx bering.","Xizmat turi va hudud bo‘yicha birgalikda filtrlang.","Usta tanlab, muammo tavsifi va istalgan sanani kiritish shaklini yarating.","Bo‘sh tavsifni rad eting, buyurtma qoralamasini saqlash va bekor qilish ishlasin."],test:"Elektrik va A hudud tanlansa, ikkala shartga mos ustalar chiqsin; bo‘sh tavsif bilan buyurtma saqlanmasin."},
{id:"015",title:"Xona uchun bo‘yoq hisobi",cat:"Uy va kundalik turmush",level:"B",levelName:"O‘rta",ref:"131",startup:false,engine:"paint",goal:"Uy egasiga bo‘yoq miqdorini hisoblashga yordam beradigan veb-sayt yarating.",steps:["Devor maydoni va bir litr bo‘yoq qoplaydigan maydonni kiriting.","Idish sig‘imini litrda yozing.","Kerakli litrni hisoblang.","Idish sonini yuqoriga yaxlitlab chiqaring."],test:"30 m² devor, 10 m²/litr qoplash va 2 litrli idish uchun 3 litr hamda 2 idish chiqsin."},
{id:"016",title:"Chiqindini qayta ishlashga topshirish",cat:"Atrof-muhit va resurslar",level:"B",levelName:"O‘rta",ref:"Startap g‘oyasi",startup:true,engine:"recycling",goal:"Aholiga chiqindi turi va miqdoriga mos qabul punktini topishga yordam beradigan xizmat prototipini yarating.",client:"Qog‘oz yoki plastik topshiruvchi aholi va qabul punktlari.",revenue:"Qabul punktlari uchun e’lonlarni boshqarish obunasi.",steps:["Uchta namuna punktiga qabul qilinadigan material, manzil va eng kam vazn bering.","Foydalanuvchi material turi va kilogrammdagi vaznini kiritsin.","Material va minimal vazn shartlariga mos punktlarni ko‘rsating.","Punkt hamda sana tanlab, topshirish arizasini brauzerda saqlang; bekor qilish ishlasin."],test:"Qog‘oz uchun eng kam vazni 5 kg bo‘lgan punkt 3 kg uchun mos chiqmasin, 5 kg uchun mos chiqsin."},
{id:"017",title:"Elektr energiyasi sarfi hisoblagichi",cat:"Atrof-muhit va resurslar",level:"B",levelName:"O‘rta",ref:"155",startup:false,engine:"energy",goal:"Uy egasiga jihozlarning elektr sarfini ko‘rishga yordam beradigan veb-sayt yarating.",steps:["Uch jihozning quvvatini vattda kiriting.","Ishlash soatini belgilang.","Vatt × soat / 1000 orqali kVt·soatni hisoblang.","Eng ko‘p sarflagan jihozni ajrating."],test:"1000 vattli jihoz 2 soat ishlasa, 2 kVt·soat sarf ko‘rsatsin."},
{id:"018",title:"Ekish oralig‘i hisobi",cat:"Bog‘dorchilik va qishloq xo‘jaligi",level:"B",levelName:"O‘rta",ref:"169",startup:false,engine:"planting",goal:"Bog‘bonga qatorga nechta ko‘chat joylashishini hisoblashga yordam beradigan veb-sayt yarating.",steps:["Qator uzunligini santimetrda kiriting.","Ko‘chat oralig‘ini belgilang.","Birinchi ko‘chat qator boshida deb hisoblang.","Pastga yaxlitlangan uzunlik/oraliq + 1 formulasini ko‘rsating."],test:"100 sm qator va 25 sm oraliqda 5 ko‘chat chiqsin, nol oraliq rad etilsin."},
{id:"019",title:"Tomorqa maydoni rejasi",cat:"Bog‘dorchilik va qishloq xo‘jaligi",level:"B",levelName:"O‘rta",ref:"173",startup:false,engine:"garden",goal:"Tomorqa maydonini ekinlarga taqsimlashga yordam beradigan veb-sayt yarating.",steps:["Umumiy maydonni kiriting.","Uch ekinga ajratiladigan maydonni yozing.","Ajratmalar yig‘indisi va qolgan joyni hisoblang.","Jami maydondan oshsa, ogohlantiring."],test:"100 m² dan 30, 20 va 40 m² ajratilsa, 10 m² qolsin."},
{id:"020",title:"Safar byudjeti",cat:"Sayohat va mahalliy turizm",level:"B",levelName:"O‘rta",ref:"190",startup:false,engine:"travel-budget",goal:"Sayohatchiga guruh safari xarajatini rejalashtirishga yordam beradigan veb-sayt yarating.",steps:["Umumiy transport va tunash summalarini kiriting.","Bir kishining kunlik ovqat summasi, kun va odam sonini yozing.","Jami safar xarajatini hisoblang.","Jami summani odam soniga bo‘lib ko‘rsating."],test:"Transport 100, tunash 200, ovqat 50, 2 kun va 2 kishi uchun jami 500, kishiga 250 chiqsin."},
{id:"021",title:"Yo‘nalishlar taqqoslovi",cat:"Sayohat va mahalliy turizm",level:"B",levelName:"O‘rta",ref:"191",startup:false,engine:"routes",goal:"Sayohatchiga cheklovlariga mos yo‘nalishni tanlashga yordam beradigan veb-sayt yarating.",steps:["Uch namuna yo‘nalishga masofa, vaqt va narx bering.","Foydalanuvchi eng katta qiymatlarini kiritsin.","Uch shartga mos yo‘nalishlarni ajrating.","Variantlarni taqqoslash jadvalida ko‘rsating."],test:"Narx chegarasi 100 bo‘lsa, 120 narxli yo‘nalish mos deb ko‘rsatilmasin."},
{id:"022",title:"Tadbir xarajatlari rejasi",cat:"Tadbirlar va uchrashuvlar",level:"B",levelName:"O‘rta",ref:"231",startup:false,engine:"event-budget",goal:"Tashkilotchiga tadbir xarajatlarini rejalashtirishga yordam beradigan veb-sayt yarating.",steps:["Umumiy byudjetni kiriting.","Xona, jihoz va material xarajatini yozing.","Jami xarajatni hisoblang.","Qolgan summa yoki byudjetdan oshishni chiqaring."],test:"Byudjet 1000, xarajatlar 300, 200, 100 bo‘lsa, 400 qolsin."},
{id:"023",title:"Turnir ochkolari jadvali",cat:"Sport va faol dam olish",level:"B",levelName:"O‘rta",ref:"251",startup:false,engine:"league",goal:"Turnir tashkilotchisiga jamoa ochkolarini hisoblashga yordam beradigan veb-sayt yarating.",steps:["To‘rtta jamoaning g‘alaba, durang va mag‘lubiyatini kiriting.","G‘alabaga 3, durangga 1 ball bering.","Jami ochkoni hisoblang.","Jadvalni ochko kamayishi bo‘yicha saralang."],test:"2 g‘alaba va 1 durang 7 ochko bersin, tenglar bir xil ball bilan ko‘rinsin."},
{id:"024",title:"O‘yinchilarni guruhlarga ajratish",cat:"Sport va faol dam olish",level:"B",levelName:"O‘rta",ref:"255",startup:false,engine:"groups",goal:"O‘yin tashkilotchisiga teng guruhlar tuzishga yordam beradigan veb-sayt yarating.",steps:["Sakkizta namuna ism kiriting.","Tasodifiy ajratish tugmasini yarating.","Har birida to‘rttadan odamli ikki guruh chiqaring.","Natijani saqlash va qayta aralashtirish ishlasin."],test:"Har guruhda 4 kishi bo‘lsin, hech bir ism takrorlanmasin yoki yo‘qolmasin."},
{id:"025",title:"Tasvir o‘lchami va tomonlar nisbati",cat:"Ijod va kontent tayyorlash",level:"B",levelName:"O‘rta",ref:"271",startup:false,engine:"aspect",goal:"Dizaynerga tasvir nisbatini va ramkalarni ko‘rishga yordam beradigan veb-sayt yarating.",steps:["En va bo‘yni pikselda kiriting.","Nisbatni eng katta umumiy bo‘luvchi bilan qisqartiring.","Namuna tasvirni 1:1, 4:5 va 16:9 ramkalarda ko‘rsating.","Kesiladigan joylar farqini ko‘rsating."],test:"1920 × 1080 kiritilganda 16:9 chiqsin; kvadrat ramka keng tasvirni kesib ko‘rsatsin.",multimodal:"Rasm yuklang: fayl qurilmada qoladi, o‘lcham va kesish oldindan ko‘rsatiladi."},
{id:"026",title:"Bosmaxonaga onlayn buyurtma",cat:"Xizmatlar va ustaxonalar",level:"B",levelName:"O‘rta",ref:"Startap g‘oyasi",startup:true,engine:"printing",goal:"Mijozga chop etish narxini oldindan bilish va buyurtma qoralamasini tayyorlash imkonini beradigan xizmat prototipini yarating.",client:"Material chop ettirmoqchi bo‘lgan o‘quvchilar va kichik bosmaxonalar.",revenue:"Bosmaxonalar uchun buyurtmalarni boshqarish obunasi.",steps:["Sahifa va nusxa sonini kiriting; oq-qora yoki rangli chop etishni tanlang.","Bir sahifa uchun mos ravishda 500 va 1500 so‘m namunaviy tarifni ko‘rsating.","Sahifa × nusxa × tarif orqali jami narxni hisoblang.","Olib ketish sanasini tanlab, buyurtmani saqlash va bekor qilishni yarating."],test:"10 sahifa, 2 nusxa va oq-qora chop etish 10 000 so‘m bo‘lsin; rangliga o‘tganda 30 000 so‘m chiqsin."},
{id:"027",title:"Mahalliy mahsulotlar bozori",cat:"Savdo va kichik biznes",level:"B",levelName:"O‘rta",ref:"Startap g‘oyasi",startup:true,engine:"market",goal:"Mahalliy sotuvchilar mahsulotlarini taqqoslash va xarid qoralamasini yig‘ish uchun xizmat prototipini yarating.",client:"Yaqin hududdan mahsulot oluvchi xaridorlar va mahalliy ishlab chiqaruvchilar.",revenue:"Sotuvchilar uchun katalogda mahsulot joylashtirish obunasi.",steps:["Uchta namuna sotuvchining jami sakkizta mahsulotiga narx va mavjud dona sonini bering.","Sotuvchi bo‘yicha filtrlash va mahsulotlarni savatga qo‘shish ishlasin.","Savatdagi miqdorni o‘zgartiring, mahsulotni o‘chiring; mavjuddan ortiq miqdorni rad eting.","Har mahsulot summasi va umumiy summani hisoblang; savatni saqlang."],test:"10 000 so‘mlik mahsulotdan 3 dona 30 000 so‘m bo‘lsin; zaxira 4 bo‘lsa, 5 dona tanlash rad etilsin."},
{id:"028",title:"Chegirma taqqoslagichi",cat:"Savdo va kichik biznes",level:"B",levelName:"O‘rta",ref:"310",startup:false,engine:"discount",goal:"Xaridorga ikki chegirma variantini hisoblashga yordam beradigan veb-sayt yarating.",steps:["Asl narxni kiriting.","Ikkita alohida chegirma foizini yozing.","Har birini asl narxga alohida qo‘llang.","Yakuniy narxlar va farqni ko‘rsating."],test:"100 000 so‘mga 10 va 20 foiz uchun 90 000 va 80 000, farq 10 000 chiqsin."},
{id:"029",title:"Kichik do‘kon uchun zaxira yordamchisi",cat:"Savdo va kichik biznes",level:"B",levelName:"O‘rta",ref:"Startap g‘oyasi",startup:true,engine:"inventory",goal:"Mahsulot qoldig‘ini yuritish va tugayotgan mahsulotni vaqtida ko‘paytirishga yordam beradigan xizmat prototipini yarating.",client:"Mahsulot qoldig‘ini daftar orqali kuzatayotgan kichik do‘kon egasi.",revenue:"Do‘konlar uchun oylik hisob yuritish obunasi.",steps:["Oltita mahsulotga boshlang‘ich qoldiq va eng kam zaxira chegarasini bering.","Har mahsulot uchun kirim va chiqim yozuvlarini qo‘shing.","Jami qoldiqni hisoblang; mavjuddan ortiq chiqimni rad eting.","Chegaradan past qoldiqni ajrating; yozuvlar tarixi va qoldig‘ini saqlang."],test:"Qoldiq 10, chiqim 7 va chegara 5 bo‘lsa, 3 dona hamda zaxira kamligi ko‘rinsin; yana 4 dona chiqim rad etilsin."},
{id:"030",title:"Yetkazib berish xizmatlarini solishtirish",cat:"Savdo va kichik biznes",level:"B",levelName:"O‘rta",ref:"Startap g‘oyasi",startup:true,engine:"shipping",goal:"Sotuvchiga yuk vazni va hududga mos yetkazish xizmatlarini narx bo‘yicha solishtirish imkonini beradigan prototip yarating.",client:"Buyurtma yuboruvchi kichik sotuvchilar va mahalliy kuryer xizmatlari.",revenue:"Kuryerlar uchun xizmat taklifini joylashtirish to‘lovi.",steps:["Uchta namuna xizmatga hudud, asosiy tarif va kilogramm uchun tarif bering.","Yetkazish hududi va yuk vaznini kiriting.","Mos xizmatlar uchun asosiy tarif + vazn × kilogramm tarif bo‘yicha narxni hisoblang.","Narxni o‘sish tartibida ko‘rsating; tanlangan xizmat va hisobni saqlang."],test:"Asosiy tarif 10 000 so‘m, kilogramm tarifi 2 000 so‘m va vazn 2 kg bo‘lsa, 14 000 so‘m chiqsin."},
{id:"031",title:"Birlik narxini solishtirish",cat:"Savdo va kichik biznes",level:"B",levelName:"O‘rta",ref:"315",startup:false,engine:"unit-price",goal:"Xaridorga turli qadoqlarning birlik narxini solishtirishga yordam beradigan veb-sayt yarating.",steps:["Uch qadoqning miqdori va narxini kiriting.","Barchasi uchun kilogramm yoki litr tanlang.","Narxni miqdorga bo‘ling.","Birlik narxini kichikdan kattaga ko‘rsating."],test:"0,5 kg uchun 10 000 va 1 kg uchun 18 000 bo‘lsa, birlik narxlar 20 000 hamda 18 000 chiqsin."},
{id:"032",title:"Porsiya hisoblagichi",cat:"Oziq-ovqat va oshxona",level:"B",levelName:"O‘rta",ref:"329",startup:false,engine:"portion",goal:"Uy oshpaziga retsept miqdorini porsiyaga moslashga yordam beradigan veb-sayt yarating.",steps:["Asosiy porsiya va masalliqlar miqdorini bering.","Yangi porsiya sonini kiriting.","Har miqdorni yangi/asosiy porsiya nisbatiga ko‘paytiring.","Birliklari bilan yangi ro‘yxat chiqaring."],test:"2 porsiyaga 100 g guruch bo‘lsa, 6 porsiyaga 300 g chiqsin."},
{id:"033",title:"Uyda bor masalliqlardan taom topish",cat:"Oziq-ovqat va oshxona",level:"B",levelName:"O‘rta",ref:"Startap g‘oyasi",startup:true,engine:"recipes",goal:"Oilaga mavjud masalliqlarga mos retseptlarni topish va yetishmagan mahsulotlarni ajratishga yordam beradigan prototip yarating.",client:"Bor mahsulotdan foydalanib, ortiqcha xaridni kamaytirmoqchi bo‘lgan oilalar.",revenue:"Haftalik menyu va xarid rejasini tuzish uchun pullik xizmat.",steps:["Sakkizta namuna retsepti va ularning masalliqlari ro‘yxatini bering.","Foydalanuvchi uyda bor masalliqlarni belgilasin.","Retseptlarni mavjud masalliqlar ulushi bo‘yicha saralang; yetishmaganlarini ko‘rsating.","Tanlangan retseptning yetishmagan masalliqlaridan xarid ro‘yxati tuzing va saqlang."],test:"3 masalliqdan 2 tasi bor bo‘lsa, moslik 2/3 chiqsin; xarid ro‘yxatiga faqat yetishmagan bitta masalliq tushsin."},
{id:"034",title:"Uy oshpazi uchun buyurtma narxlash",cat:"Oziq-ovqat va oshxona",level:"B",levelName:"O‘rta",ref:"Startap g‘oyasi",startup:true,engine:"chef-pricing",goal:"Uy oshpaziga masalliq va qadoqlash xarajatidan kelib chiqib sotuv narxini belgilashga yordam beradigan prototip yarating.",client:"Uyda taom tayyorlab sotadigan oshpazlar.",revenue:"Retsept va buyurtma hisoblarini yuritish obunasi.",steps:["To‘rtta masalliqning kilogrammdagi miqdori va bir kilogramm narxini kiriting.","Umumiy qadoqlash xarajati, porsiya soni va ustama foizini kiriting.","Jami xarajatni va jami xarajat × (1 + ustama / 100) orqali tavsiya narxini hisoblang.","Bir porsiya tannarxi va sotuv narxini ko‘rsating; hisobni saqlang va porsiya soni nol bo‘lishini rad eting."],test:"Masalliqlar 50 000, qadoq 10 000 so‘m, 6 porsiya va 20 foiz ustamada jami 72 000, bir porsiya tannarxi 10 000 va tavsiya sotuv narxi 12 000 so‘m chiqsin."},
{id:"035",title:"Oshxona taymerlari",cat:"Oziq-ovqat va oshxona",level:"B",levelName:"O‘rta",ref:"334",startup:false,engine:"timers",goal:"Oshpazga bir nechta jarayon vaqtini kuzatishga yordam beradigan veb-sayt yarating.",steps:["Uchta taymerga nom va soniyalarda davomiylik bering.","Har taymerni alohida boshlang.","To‘xtatish va davom ettirish ishlasin.","Vaqt tugaganda tugadi holati chiqsin."],test:"Bir taymer to‘xtatilsa, boshqasi davom etsin; 0 da tugadi deb ko‘rinsin."},
{id:"036",title:"Yo‘l vaqtini hisoblash",cat:"Transport va yetkazish",level:"B",levelName:"O‘rta",ref:"340",startup:false,engine:"travel-time",goal:"Sayohatchiga taxminiy yo‘l vaqtini hisoblashga yordam beradigan veb-sayt yarating.",steps:["Masofa va o‘rtacha tezlikni kiriting.","Tanaffus daqiqasini yozing.","Masofa / tezlik × 60 + tanaffusni hisoblang.","Nol tezlikni rad etib, vaqtni chiqaring."],test:"120 km, 60 km/soat va 15 daqiqa tanaffus uchun 135 daqiqa chiqsin."},
{id:"037",title:"Yukning hajmiy vazni",cat:"Transport va yetkazish",level:"B",levelName:"O‘rta",ref:"351",startup:false,engine:"volumetric",goal:"Jo‘natuvchiga qutining hisobiy hajmiy vaznini topishga yordam beradigan veb-sayt yarating.",steps:["En, bo‘y va balandlikni santimetrda kiriting.","Haqiqiy kilogrammni yozing.","Hajmni 5000 test koeffitsiyentiga bo‘ling.","Hajmiy va haqiqiy vazndan kattasini ko‘rsating."],test:"50 × 40 × 30 sm uchun 12 kg; haqiqiy vazn 8 kg bo‘lsa, kattasi 12 kg chiqsin."},
{id:"038",title:"Detal o‘lchovi nazorati",cat:"Muhandislik va ustachilik",level:"B",levelName:"O‘rta",ref:"373",startup:false,engine:"tolerance",goal:"O‘quvchiga detal o‘lchamini belgilangan chegarada tekshirishga yordam beradigan veb-sayt yarating.",steps:["Nominal o‘lchamni kiriting.","Ruxsat etilgan ± farqni belgilang.","Beshta namuna o‘lchovni yozing.","Chegara ichidagi va tashqarisidagi qiymatni ajrating."],test:"10 ± 0,2 uchun 9,8 mos, 10,3 mos emas bo‘lsin."},
{id:"039",title:"Namuna matndagi shaxsiy ma’lumotni niqoblash",cat:"Raqamli savodxonlik va AI bilan ishlash",level:"B",levelName:"O‘rta",ref:"413",startup:false,engine:"mask",goal:"O‘quvchiga namuna matndagi shaxsiy ma’lumotni yashirishni mashq qilishga yordam beradigan veb-sayt yarating.",steps:["Xayoliy ism va telefonlar ro‘yxatini bering.","Ular qatnashgan test matnini kiriting.","Aynan ro‘yxatdagi qiymatlarni toping.","Niqoblash tugmasi ularni [ISM] va [TELEFON] bilan almashtirsin."],test:"Ro‘yxatdagi ism ikki marta uchrasa, ikkala joy ham niqoblansin, boshqa so‘z o‘zgarmasin."},
{id:"040",title:"Tajriba o‘lchov jadvali",cat:"Fan va tajribalar",level:"B",levelName:"O‘rta",ref:"430",startup:false,engine:"measurements",goal:"O‘quvchiga takroriy o‘lchovlarni tahlil qilishga yordam beradigan veb-sayt yarating.",steps:["Beshta sonli o‘lchovni kiriting.","Yig‘indini beshga bo‘lib o‘rtachani hisoblang.","Eng kichik qiymatni toping.","Eng katta qiymat va barcha natijalarni saqlang."],test:"2, 4, 6, 8, 10 uchun o‘rtacha 6, eng kichik 2, eng katta 10 bo‘lsin."},
{id:"041",title:"Aralashma ulushlari",cat:"Fan va tajribalar",level:"B",levelName:"O‘rta",ref:"436",startup:false,engine:"mixture",goal:"O‘quvchiga ikki hajmning ulushini ko‘rishga yordam beradigan veb-sayt yarating.",steps:["Ikki rangli namuna suyuqlik hajmini ml da kiriting.","Jami hajmni hisoblang.","Har hajmni jamiga bo‘lib foizini toping.","Foizlarni matn va rangli ustunda ko‘rsating."],test:"100 ml va 300 ml uchun jami 400 ml, ulushlar 25 va 75 foiz bo‘lsin."},
{id:"042",title:"Ikki ro‘yxat taqqoslovi",cat:"Ma’lumotlar va oddiy raqamli vositalar",level:"A",levelName:"Asosiy",ref:"445",startup:false,engine:"list-diff",goal:"Foydalanuvchiga ikki ro‘yxat farqini topishiga yordam beradigan veb-sayt yarating.",steps:["Ikkita matnli ro‘yxatni satrma-satr kiriting.","Chet bo‘shliqlarni olib tashlang.","Ikkalasida bor elementlarni chiqaring.","Faqat birinchi va faqat ikkinchisidagi elementlarni ajrating."],test:"A: olma, nok; B: nok, uzum bo‘lsa, umumiy nok, farqlar olma va uzum bo‘lsin.",multimodal:"Ikki TXT faylni yuklash yoki matnni joylash mumkin."},
{id:"043",title:"Sana oralig‘i",cat:"Ma’lumotlar va oddiy raqamli vositalar",level:"A",levelName:"Asosiy",ref:"446",startup:false,engine:"date-diff",goal:"Foydalanuvchiga ikki sana orasidagi kunni hisoblashga yordam beradigan veb-sayt yarating.",steps:["Boshlanish sanasini kiriting.","Tugash sanasini yozing.","O‘tgan kunlar farqini hisoblang.","Teskari sana uchun xabar chiqaring."],test:"1-sentabrdan 4-sentabrgacha 3 kun, bir xil sanada 0 kun chiqsin."},
{id:"044",title:"CSV jadval ko‘ruvchisi",cat:"Ma’lumotlar va oddiy raqamli vositalar",level:"B",levelName:"O‘rta",ref:"449",startup:false,engine:"csv",goal:"Foydalanuvchiga oddiy CSV ma’lumotni jadvalda ko‘rishga yordam beradigan veb-sayt yarating.",steps:["Nom, toifa, son ustunli CSV matnini kiriting.","Oddiy vergulli satrlarni jadvalga aylantiring.","Nom bo‘yicha qidiruv yarating.","Son ustunini raqam sifatida saralang."],test:"2 va 10 sonlari o‘sish tartibida 2, 10 chiqsin; qo‘shtirnoqli murakkab kataklar talab qilinmasin.",multimodal:"CSV fayl yuklanadi; murakkab qo‘shtirnoqli CSV formatlash ushbu soddalashtirilgan mashq doirasiga kirmaydi."},
{id:"045",title:"Takror yozuvlarni topish",cat:"Ma’lumotlar va oddiy raqamli vositalar",level:"B",levelName:"O‘rta",ref:"450",startup:false,engine:"duplicates",goal:"Foydalanuvchiga takror kodli yozuvlarni topishga yordam beradigan veb-sayt yarating.",steps:["Nom va kodi bor namuna ro‘yxat kiriting.","Aynan bir xil kodlarni aniqlang.","Takrorlarni ajratib ko‘rsating.","Tozalashda birinchi nusxani qoldirib, natijani saqlang."],test:"A01 kodi uch marta bo‘lsa, tozalangan ro‘yxatda bittasi qolsin.",multimodal:"CSV fayl yuklash va tozalangan jadvalni eksport qilish mumkin."},
{id:"046",title:"So‘rovnoma natijalari",cat:"Ma’lumotlar va oddiy raqamli vositalar",level:"B",levelName:"O‘rta",ref:"451",startup:false,engine:"survey",goal:"So‘rovnoma tashkilotchisiga javoblarni hisoblashga yordam beradigan veb-sayt yarating.",steps:["Beshta savol va namuna javoblar jadvalini bering.","Foydalanuvchi savol tanlasin.","Variantlar bo‘yicha javoblarni sanang.","Har variantning foizini ko‘rsating."],test:"Tanlangan savolga 4 javobdan 3 tasi A bo‘lsa, A 75 foiz chiqsin."},
{id:"047",title:"Birliklar konvertori",cat:"Ma’lumotlar va oddiy raqamli vositalar",level:"B",levelName:"O‘rta",ref:"452",startup:false,engine:"converter",goal:"Foydalanuvchiga kundalik o‘lchov birliklarini aylantirishga yordam beradigan veb-sayt yarating.",steps:["Metr–santimetr, kilogramm–gramm va litr–millilitr juftlarini bering.","O‘lchov turini tanlang.","Qiymat va yo‘nalishni kiriting.","To‘g‘ri birlik natijasini chiqaring."],test:"2,5 kg grammga aylantirilsa, 2500 g chiqsin."},
{id:"048",title:"Xizmatga navbat band qilish",cat:"Ma’lumotlar va oddiy raqamli vositalar",level:"B",levelName:"O‘rta",ref:"Startap g‘oyasi",startup:true,engine:"booking",goal:"Mijozga xizmat vaqtini tanlash va biznesda takroriy band qilishni oldini olish imkonini beradigan prototip yarating.",client:"Navbat kutishni kamaytirmoqchi bo‘lgan mijoz va xizmat ko‘rsatuvchi kichik biznes.",revenue:"Bizneslar uchun navbat jadvalini boshqarish obunasi.",steps:["Bitta namunaviy kun uchun oltita teng davomiylikdagi vaqt oralig‘ini bering.","Mijoz namuna ismini yozib, bo‘sh vaqtni tanlasin.","Band vaqtni boshqa buyurtma uchun yopib qo‘ying; bo‘sh va band holatlarini ajrating.","Band qilishni bekor etganda vaqt yana ochilsin, barcha holatlar saqlansin."],test:"14:00 band bo‘lsa, shu vaqtga ikkinchi yozuv yaratilmasin; bekor qilingach yana tanlash mumkin bo‘lsin."},
{id:"049",title:"Juft kartalarni topish",cat:"Mantiq va ijodiy hordiq",level:"A",levelName:"Asosiy",ref:"481",startup:false,engine:"memory",goal:"O‘yinchiga juft kartalarni topish o‘yinini o‘ynashga yordam beradigan veb-sayt yarating.",steps:["Oltita juftdan 12 yopiq karta yarating.","Bir urinishda ikki kartani oching.","Mos juft ochiq qolsin, mos bo‘lmagan juft yopilsin.","Urinishlarni sanab, barcha juft topilganda yakun chiqaring."],test:"Bir juft qayta bosilganda hisob oshmasin; oltita juft topilganda o‘yin tugasin."},
{id:"050",title:"Interaktiv krossvord",cat:"Mantiq va ijodiy hordiq",level:"B",levelName:"O‘rta",ref:"492",startup:false,engine:"crossword",goal:"O‘yinchiga kichik krossvord yechishga yordam beradigan veb-sayt yarating.",steps:["Beshta so‘zli tayyor kesishuvchi kataklar sxemasini bering.","Har so‘zga savol yozing.","Kataklarga harf kiritish mumkin bo‘lsin.","Tekshirish xatolarni ko‘rsatsin, tozalash javoblarni o‘chirsin."],test:"Kesishgan katak bitta umumiy harf saqlasin; tozalashdan so‘ng barcha javob kataklari bo‘shasin."}
];

const referenceSites = {
  "001": {
    "name": "Quizlet",
    "domain": "quizlet.com",
    "logoDomain": "quizlet.com",
    "url": "https://quizlet.com/",
    "kind": "O‘quv testi va kartochkalar",
    "summary": "Mavzu bo‘yicha savol-javob va takrorlash kartochkalari yaratish uchun ta’lim platformasi.",
    "availabilityNote": ""
  },
  "002": {
    "name": "MyStudyLife",
    "domain": "mystudylife.com",
    "logoDomain": "mystudylife.com",
    "url": "https://mystudylife.com/",
    "kind": "O‘quv rejalashtirgichi",
    "summary": "Dars jadvali, uy vazifalari va imtihonlarni bitta o‘quv rejasida kuzatish vositasi.",
    "availabilityNote": ""
  },
  "003": {
    "name": "Anki",
    "domain": "ankiweb.net",
    "logoDomain": "ankiweb.net",
    "url": "https://apps.ankiweb.net/",
    "kind": "Spaced-repetition kartochkalari",
    "summary": "Ma’lumotni vaqt oralig‘i bilan takrorlashga mo‘ljallangan kartochkalar tizimi.",
    "availabilityNote": ""
  },
  "004": {
    "name": "WebUntis",
    "domain": "untis.at",
    "logoDomain": "untis.at",
    "url": "https://www.untis.at/en/products/webuntis/online-timetable-scheduling",
    "kind": "Dars jadvali boshqaruvi",
    "summary": "Maktab dars jadvallarini tuzish, solishtirish va vaqt to‘qnashuvlarini aniqlashga yordam beradigan tizim.",
    "availabilityNote": ""
  },
  "005": {
    "name": "Wordwall",
    "domain": "wordwall.net",
    "logoDomain": "wordwall.net",
    "url": "https://wordwall.net/",
    "kind": "Interaktiv til mashqlari",
    "summary": "So‘zlar tartibini tiklash kabi interaktiv mashqlar va o‘quv o‘yinlarini yaratish platformasi.",
    "availabilityNote": ""
  },
  "006": {
    "name": "America.edu — Word Frequency",
    "domain": "america.edu",
    "logoDomain": "america.edu",
    "url": "https://america.edu/educational-tools/word-frequency/",
    "kind": "So‘z chastotasi tahlili",
    "summary": "Matndagi so‘zlar takrorlanish soni va ulushini ko‘rsatadigan brauzer vositasi.",
    "availabilityNote": ""
  },
  "007": {
    "name": "Goodreads",
    "domain": "goodreads.com",
    "logoDomain": "goodreads.com",
    "url": "https://www.goodreads.com/",
    "kind": "Shaxsiy kitob javoni",
    "summary": "O‘qilgan, o‘qilayotgan va keyin o‘qiladigan kitoblarni javonlarga ajratish va kuzatish platformasi.",
    "availabilityNote": ""
  },
  "008": {
    "name": "BookCrossing",
    "domain": "bookcrossing.com",
    "logoDomain": "bookcrossing.com",
    "url": "https://www.bookcrossing.com/home",
    "kind": "Kitob almashish hamjamiyati",
    "summary": "Kitoblarni boshqalar bilan ulashish, kitob sayohatini kuzatish va kitobxonlar hamjamiyatini bog‘lash loyihasi.",
    "availabilityNote": ""
  },
  "009": {
    "name": "Forage",
    "domain": "theforage.com",
    "logoDomain": "theforage.com",
    "url": "https://www.theforage.com/",
    "kind": "Virtual kasbiy simulyatsiyalar",
    "summary": "Turli kasblardagi vazifalarni virtual simulyatsiyalar orqali o‘rganish uchun platforma.",
    "availabilityNote": "Tashqi platformaning yosh, hudud va ro‘yxatdan o‘tish talablarini alohida tekshiring; bu TALQERIN orqali ishga joylashish va’dasi emas."
  },
  "010": {
    "name": "Trello",
    "domain": "trello.com",
    "logoDomain": "trello.com",
    "url": "https://trello.com/",
    "kind": "Kanban vazifalar taxtasi",
    "summary": "Vazifalarni ustunlar va kartalar orqali rejalash, holatini o‘zgartirish va jamoa ishini ko‘rish vositasi.",
    "availabilityNote": ""
  },
  "011": {
    "name": "Asana",
    "domain": "asana.com",
    "logoDomain": "asana.com",
    "url": "https://asana.com/resources/asana-tips-workload",
    "kind": "Jamoa ish yukini boshqarish",
    "summary": "Jamoa a’zolari, vazifalar va ish sig‘imini bir joyda ko‘rib, yuklamani muvozanatlash platformasi.",
    "availabilityNote": "Ayrim workload imkoniyatlari tarif yoki tashkilot obunasiga bog‘liq bo‘lishi mumkin."
  },
  "012": {
    "name": "Miro",
    "domain": "miro.com",
    "logoDomain": "miro.com",
    "url": "https://miro.com/templates/decision-matrix/",
    "kind": "Qaror matritsasi",
    "summary": "Variantlarni mezonlar bo‘yicha ballash, vazn berish va jamoa bilan solishtirish uchun vizual shablonlar.",
    "availabilityNote": ""
  },
  "013": {
    "name": "Decidim",
    "domain": "decidim.org",
    "logoDomain": "decidim.org",
    "url": "https://decidim.org/",
    "kind": "Fuqarolar ishtiroki platformasi",
    "summary": "Jamoatchilik takliflari, muhokamalar va ishtirokchi qaror jarayonlarini tashkil etishga mo‘ljallangan ochiq platforma.",
    "availabilityNote": ""
  },
  "014": {
    "name": "Taskrabbit",
    "domain": "taskrabbit.com",
    "logoDomain": "taskrabbit.com",
    "url": "https://www.taskrabbit.com/",
    "kind": "Mahalliy xizmatlar bozori",
    "summary": "Uy ta’miri, yig‘ish va boshqa kundalik xizmatlar uchun mutaxassis topish va buyurtma berish platformasi.",
    "availabilityNote": "Xizmat qamrovi mamlakat va shaharga bog‘liq; bu havola O‘zbekistonda xizmat mavjudligini anglatmaydi."
  },
  "015": {
    "name": "Sherwin-Williams Paint Calculator",
    "domain": "sherwin-williams.com",
    "logoDomain": "sherwin-williams.com",
    "url": "https://www.sherwin-williams.com/en-us/color/color-tools/paint-calculator",
    "kind": "Bo‘yoq miqdori kalkulyatori",
    "summary": "Xona yoki sirt o‘lchamlaridan kelib chiqib taxminiy bo‘yoq miqdorini hisoblash vositasi.",
    "availabilityNote": ""
  },
  "016": {
    "name": "Earth911",
    "domain": "earth911.com",
    "logoDomain": "earth911.com",
    "url": "https://search.earth911.com/",
    "kind": "Qayta ishlash punktlari qidiruvi",
    "summary": "Material turi bo‘yicha qayta ishlash va topshirish punktlarini qidirishga yordam beradigan katalog.",
    "availabilityNote": "Katalog asosan Shimoliy Amerika punktlariga yo‘naltirilgan; O‘zbekiston bo‘yicha natijalar bo‘lmasligi mumkin."
  },
  "017": {
      "name": "RapidTables — Electricity Bill Calculator",
      "domain": "rapidtables.com",
      "logoDomain": "rapidtables.com",
      "url": "https://www.rapidtables.com/calc/electric/electricity-calculator.html",
      "kind": "Elektr energiyasi sarfi va xarajati kalkulyatori",
      "summary": "Jihozning quvvati, kunlik ishlatish vaqti va kWh tarifidan elektr sarfi hamda taxminiy kunlik, oylik va yillik xarajatni hisoblaydi.",
      "availabilityNote": "Tarifni o‘zingizning elektr hisobingizdagi qiymat bilan kiriting; saytdagi namunaviy tariflar O‘zbekiston tarifi o‘rnini bosmaydi."
  },
  "018": {
    "name": "Plant Spacing Calculator",
    "domain": "plantspacingcalculator.com",
    "logoDomain": "plantspacingcalculator.com",
    "url": "https://plantspacingcalculator.com/",
    "kind": "Ko‘chat oralig‘i kalkulyatori",
    "summary": "O‘simlik turi, qator va ekish oralig‘iga qarab joylashuv hamda kerakli ko‘chat sonini hisoblash vositasi.",
    "availabilityNote": ""
  },
  "019": {
    "name": "GrowVeg Garden Planner",
    "domain": "growveg.com",
    "logoDomain": "growveg.com",
    "url": "https://www.growveg.com/garden-planner-intro.aspx",
    "kind": "Tomorqa rejalashtirgichi",
    "summary": "Bog‘ maydonini chizish, ekinlarni joylashtirish, oraliqlar va ekish taqvimini rejalash platformasi.",
    "availabilityNote": "Sinov muddati va pullik rejalar mavjud bo‘lishi mumkin; foydalanish shartlarini tekshiring."
  },
  "020": {
    "name": "Wanderlog",
    "domain": "wanderlog.com",
    "logoDomain": "wanderlog.com",
    "url": "https://wanderlog.com/",
    "kind": "Safar rejalashtirish va byudjet",
    "summary": "Safar yo‘nalishlari, xarajatlar, xarita va guruh xarajatlarini bir rejada boshqarish vositasi.",
    "availabilityNote": ""
  },
  "021": {
    "name": "ViaMichelin",
    "domain": "viamichelin.com",
    "logoDomain": "viamichelin.com",
    "url": "https://www.viamichelin.com/routes",
    "kind": "Yo‘nalishlar taqqoslovchisi",
    "summary": "Marshrutlarni masofa, vaqt va safar xarajatlari bo‘yicha taqqoslash imkonini beradigan yo‘l rejalashtirgichi.",
    "availabilityNote": ""
  },
  "022": {
    "name": "Eventtia",
    "domain": "eventtia.com",
    "logoDomain": "eventtia.com",
    "url": "https://www.eventtia.com/",
    "kind": "Tadbirlarni boshqarish",
    "summary": "Tadbirlarni rejalash, ro‘yxatdan o‘tkazish va tashkiliy jarayonlarni boshqarish platformasi.",
    "availabilityNote": ""
  },
  "023": {
      "name": "Sportwey",
      "domain": "sportwey.com",
      "logoDomain": "sportwey.com",
      "url": "https://www.sportwey.com/",
      "kind": "Turnir va liga natijalari boshqaruvi",
      "summary": "Sport turnirlarida jamoalar, o‘yin jadvali, natijalar, ochkolar va reytinglarni boshqarish platformasi.",
      "availabilityNote": "Bu sport tashkilotchilari uchun boshqaruv xizmati; TALQERIN faqat o‘rganish uchun tashqi misolni ko‘rsatadi."
  },
  "024": {
    "name": "Zerethon Random Group Generator",
    "domain": "zerethon.com",
    "logoDomain": "zerethon.com",
    "url": "https://tools.zerethon.com/random-group-generator",
    "kind": "Tasodifiy guruh generatori",
    "summary": "Ismlar ro‘yxatini belgilangan guruhlar soni yoki guruh hajmiga ko‘ra bo‘lib beradigan brauzer vositasi.",
    "availabilityNote": ""
  },
  "025": {
    "name": "Adobe Express Image Resizer",
    "domain": "adobe.com",
    "logoDomain": "adobe.com",
    "url": "https://www.adobe.com/express/feature/image/resize",
    "kind": "Tasvir o‘lchami va formatlari",
    "summary": "Rasm o‘lchamini ijtimoiy tarmoqlar va boshqa formatlarga moslashtirish uchun onlayn dizayn vositasi.",
    "availabilityNote": ""
  },
  "026": {
    "name": "VistaPrint",
    "domain": "vistaprint.com",
    "logoDomain": "vistaprint.com",
    "url": "https://www.vistaprint.com/",
    "kind": "Onlayn bosmaxona",
    "summary": "Vizitka, flayer, broshyura va boshqa bosma mahsulotlarni tayyorlash va buyurtma qilish xizmati.",
    "availabilityNote": "Mahsulotlar, narxlar va yetkazish hududlari mamlakatga qarab farq qiladi."
  },
  "027": {
    "name": "Etsy",
    "domain": "etsy.com",
    "logoDomain": "etsy.com",
    "url": "https://www.etsy.com/",
    "kind": "Mahalliy va qo‘l mehnati bozori",
    "summary": "Mustaqil sotuvchilar mahsulotlarini katalog, do‘kon va savat orqali taqdim etadigan global marketplace.",
    "availabilityNote": ""
  },
  "028": {
      "name": "Taqqoz",
      "domain": "taqqoz.uz",
      "logoDomain": "taqqoz.uz",
      "url": "https://taqqoz.uz/uz/about",
      "kind": "O‘zbekistondagi narxlarni taqqoslash",
      "summary": "O‘zbekiston internet-do‘konlaridagi mahsulot narxlari va takliflarini bir sahifada solishtirish xizmati."
  },
  "029": {
    "name": "Zoho Inventory",
    "domain": "zoho.com",
    "logoDomain": "zoho.com",
    "url": "https://www.zoho.com/us/inventory/",
    "kind": "Ombor va zaxira boshqaruvi",
    "summary": "Mahsulot qoldig‘i, kirim-chiqim va buyurtmalarni kuzatish uchun inventar boshqaruv tizimi.",
    "availabilityNote": ""
  },
  "030": {
    "name": "Easyship",
    "domain": "easyship.com",
    "logoDomain": "easyship.com",
    "url": "https://www.easyship.com/",
    "kind": "Yetkazib berish tariflari",
    "summary": "Bir nechta kuryer xizmatlarining yetkazish narxi va shartlarini taqqoslash hamda jo‘natmalarni boshqarish platformasi.",
    "availabilityNote": "Tashuvchilar, narxlar va qamrov yuboruvchi hamda qabul qiluvchi mamlakatga bog‘liq."
  },
  "031": {
      "name": "AZRS — Grocery Price Comparison Calculator",
      "domain": "azrscorp.com",
      "logoDomain": "azrscorp.com",
      "url": "https://www.azrscorp.com/features/grocery-price-comparison-calculator/",
      "kind": "Mahsulot birligi narxini taqqoslash kalkulyatori",
      "summary": "Turli qadoqdagi mahsulotlar narxini umumiy o‘lchov birligiga keltirib, gramm, kilogramm, millilitr yoki litr uchun eng tejamkor variantni ko‘rsatadi."
  },
  "032": {
      "name": "Toolyoga — Recipe Scaler",
      "domain": "toolyoga.com",
      "logoDomain": "toolyoga.com",
      "url": "https://toolyoga.com/t/recipe-scaler",
      "kind": "Retsept porsiyasini moslashtirish kalkulyatori",
      "summary": "Boshlang‘ich va kerakli porsiya sonini kiritib, masalliqlar miqdorini mos ravishda qayta hisoblashga yordam beradi.",
      "availabilityNote": "Sayt bu vositani brauzerda ishlashini bildiradi; maxfiy retsept yoki shaxsiy ma’lumot kiritishdan avval maxfiylik shartlarini tekshiring."
  },
  "033": {
    "name": "Supercook",
    "domain": "supercook.me",
    "logoDomain": "supercook.me",
    "url": "https://www.supercook.me/en/supercook/recipes/",
    "kind": "Masalliqlardan retsept topish",
    "summary": "Uyda mavjud masalliqlarni belgilab, mos retseptlarni qidirish va xarid ro‘yxatini shakllantirishga yordam beradigan xizmat.",
    "availabilityNote": ""
  },
  "034": {
    "name": "meez",
    "domain": "getmeez.com",
    "logoDomain": "getmeez.com",
    "url": "https://www.getmeez.com/costing",
    "kind": "Retsept tannarxi va narxlash",
    "summary": "Professional oshxonalar uchun masalliq xarajati, porsiya tannarxi, retsept miqdori va menyu marjasini hisoblash dasturi.",
    "availabilityNote": "Professional biznes uchun mo‘ljallangan tijoriy xizmat; ayrim funksiyalar pullik rejada."
  },
  "035": {
      "name": "Lab Laps — Multi Timer",
      "domain": "lablaps.com",
      "logoDomain": "lablaps.com",
      "url": "https://www.lablaps.com/multi-timer",
      "kind": "Bir nechta mustaqil taymer",
      "summary": "Nomlangan bir nechta taymerni parallel ishga tushirish, ularni alohida pauza qilish yoki qayta sozlash uchun brauzer vositasi."
  },
  "036": {
    "name": "Travelmath Driving Time",
    "domain": "travelmath.com",
    "logoDomain": "travelmath.com",
    "url": "https://www.travelmath.com/driving-time/",
    "kind": "Yo‘l vaqtini hisoblash",
    "summary": "Ikki manzil orasida avtomobil bilan yurish vaqtini va safar ma’lumotlarini hisoblash xizmati.",
    "availabilityNote": ""
  },
  "037": {
    "name": "DHL Dimensional Weight Help",
    "domain": "dhl.com",
    "logoDomain": "dhl.com",
    "url": "https://dct.dhl.com/help",
    "kind": "Hajmiy vazn qo‘llanmasi",
    "summary": "Jo‘natma hajmiy vaznini o‘lchamlar asosida aniqlash va haqiqiy vazn bilan solishtirish qoidalari.",
    "availabilityNote": ""
  },
  "038": {
      "name": "Precision Tolerance Fit Calculator",
      "domain": "tolerancecalculator.online",
      "logoDomain": "tolerancecalculator.online",
      "url": "https://tolerancecalculator.online/en",
      "kind": "ISO 286 o‘lcham va moslik toleransi kalkulyatori",
      "summary": "Nominal o‘lcham va teshik/val tolerans sinflaridan ruxsat chegaralari, bo‘shliq yoki siqilma moslikni hisoblaydi.",
      "availabilityNote": "Bu muhandislik ma’lumotnoma vositasi. Real ishlab chiqarish va sifat nazoratida amaldagi standart, kalibrlangan o‘lchov va mutaxassis tasdig‘i shart."
  },
  "039": {
    "name": "Microsoft Presidio",
    "domain": "microsoft.github.io",
    "logoDomain": "microsoft.github.io",
    "url": "https://microsoft.github.io/presidio/",
    "kind": "PII aniqlash va niqoblash kutubxonasi",
    "summary": "Matn va tasvirlardagi shaxsiy ma’lumotlarni aniqlash hamda anonimlashtirish uchun ochiq kodli dasturiy vositalar to‘plami.",
    "availabilityNote": "Bu tayyor brauzer muharriri emas: dasturchilar uchun Python/Docker asosidagi loyiha. Namuna mashqida faqat xayoliy ma’lumot ishlating."
  },
  "040": {
    "name": "Vernier Graphical Analysis",
    "domain": "vernier.com",
    "logoDomain": "vernier.com",
    "url": "https://www.vernier.com/product/graphical-analysis/",
    "kind": "Tajriba ma’lumotlari tahlili",
    "summary": "Tajriba o‘lchovlarini jadval va grafikda ko‘rish, tahlil qilish hamda ilmiy natijalarni taqdim etish vositasi.",
    "availabilityNote": ""
  },
  "041": {
    "name": "Omni Calculator — Mixture",
    "domain": "omnicalculator.com",
    "logoDomain": "omnicalculator.com",
    "url": "https://www.omnicalculator.com/chemistry/mixture",
    "kind": "Aralashma ulushlari kalkulyatori",
    "summary": "Ikki qismli aralashma uchun miqdor va konsentratsiya nisbatlarini matematik hisoblash vositasi.",
    "availabilityNote": ""
  },
  "042": {
    "name": "Diffchecker",
    "domain": "diffchecker.com",
    "logoDomain": "diffchecker.com",
    "url": "https://www.diffchecker.com/",
    "kind": "Ikki matn farqini topish",
    "summary": "Ikki matn yoki fayl orasidagi qo‘shilgan, o‘chirilgan va o‘zgargan qismlarni yonma-yon ko‘rsatish xizmati.",
    "availabilityNote": "Haqiqiy maxfiy matnlarni tashqi saytga kiritmang; mashq uchun xayoliy matndan foydalaning."
  },
  "043": {
    "name": "Timeanddate Date Duration",
    "domain": "timeanddate.com",
    "logoDomain": "timeanddate.com",
    "url": "https://www.timeanddate.com/date/duration.php",
    "kind": "Sana oralig‘i kalkulyatori",
    "summary": "Ikki sana orasidagi kun, oy va yil farqini, kerak bo‘lsa vaqt zonasini ham hisoblash vositasi.",
    "availabilityNote": ""
  },
  "044": {
    "name": "ConvertCSV",
    "domain": "convertcsv.com",
    "logoDomain": "convertcsv.com",
    "url": "https://www.convertcsv.com/csv-viewer-editor.htm",
    "kind": "CSV jadval ko‘ruvchi",
    "summary": "CSV faylni yuklash yoki matn joylash, ustunlarni saralash, tahrirlash va qayta eksport qilish vositasi.",
    "availabilityNote": "Ommaviy yoki shaxsiy ma’lumotlarni yuklashdan oldin saytning maxfiylik shartlarini tekshiring."
  },
  "045": {
    "name": "OpenRefine",
    "domain": "openrefine.org",
    "logoDomain": "openrefine.org",
    "url": "https://openrefine.org/",
    "kind": "Ma’lumotlarni tozalash",
    "summary": "Tartibsiz jadval ma’lumotlarini tozalash, guruhlash, o‘xshash va takror yozuvlarni aniqlash uchun bepul ochiq kodli vosita.",
    "availabilityNote": "Bu odatda kompyuterga o‘rnatiladigan dastur; faqat brauzerga kirish bilan to‘liq ishlamaydi."
  },
  "046": {
    "name": "SurveyMonkey",
    "domain": "surveymonkey.com",
    "logoDomain": "surveymonkey.com",
    "url": "https://www.surveymonkey.com/",
    "kind": "So‘rovnoma va natijalar tahlili",
    "summary": "So‘rovnoma javoblarini yig‘ish, savollar kesimida foizlar va grafiklar orqali tahlil qilish platformasi.",
    "availabilityNote": "Ayrim tahlil va eksport imkoniyatlari obuna turiga bog‘liq bo‘lishi mumkin."
  },
  "047": {
    "name": "UnitConverters.net",
    "domain": "unitconverters.net",
    "logoDomain": "unitconverters.net",
    "url": "https://www.unitconverters.net/",
    "kind": "O‘lchov birliklari konvertori",
    "summary": "Uzunlik, massa, hajm va boshqa o‘lchov birliklarini turli tizimlar o‘rtasida aylantirish kalkulyatorlari.",
    "availabilityNote": ""
  },
  "048": {
    "name": "Calendly",
    "domain": "calendly.com",
    "logoDomain": "calendly.com",
    "url": "https://calendly.com/",
    "kind": "Uchrashuv vaqtini band qilish",
    "summary": "Xizmat ko‘rsatuvchi belgilagan bo‘sh vaqtlarni ko‘rsatish va uchrashuvga vaqt band qilish platformasi.",
    "availabilityNote": ""
  },
  "049": {
    "name": "Puzzel.org Memory Game",
    "domain": "puzzel.org",
    "logoDomain": "puzzel.org",
    "url": "https://puzzel.org/en/memory/build",
    "kind": "Juft kartalar xotira o‘yini",
    "summary": "Matn, rasm yoki audio juftliklardan xotira o‘yini tuzish va havola orqali ulashish vositasi.",
    "availabilityNote": ""
  },
  "050": {
    "name": "Crossword Labs",
    "domain": "crosswordlabs.com",
    "logoDomain": "crosswordlabs.com",
    "url": "https://crosswordlabs.com/",
    "kind": "Interaktiv krossvord yaratuvchi",
    "summary": "So‘zlar va izohlar ro‘yxatidan krossvord yaratish, yechish va ulashish platformasi.",
    "availabilityNote": ""
  }
};

export const projects = originalProjects.map((project) => ({
  ...project,
  reference: referenceSites[project.id],
}));

export const projectCategories = [...new Set(projects.map((project) => project.cat))];
