// Kutubxona — asl nashriyot/manba sahifalariga havola beruvchi 100 ta ochiq resurs katalogi.
export const libraryCategories = [
  { id: "frontend", label: "Frontend" },
  { id: "backend", label: "Backend" },
  { id: "ai", label: "AI va ML" },
  { id: "data", label: "Data va tahlil" },
  { id: "3d", label: "3D va grafik" },
  { id: "design", label: "Dizayn va UX" },
  { id: "security", label: "Xavfsizlik" },
  { id: "opensource", label: "Open source" },
  { id: "science", label: "Fan va tadqiqot" },
  { id: "math", label: "Matematika" }
];

const rows = [
  // FRONTEND — 10
  ["mdn-learn","Learn web development","MDN Web Docs","frontend","O‘quv yo‘li","EN","Boshlang‘ich","https://developer.mozilla.org/en-US/docs/Learn_web_development","HTML, CSS, JavaScript va web-platforma asoslarini ketma-ket o‘rgatuvchi rasmiy ta’lim yo‘li."],
  ["mdn-curriculum","MDN Curriculum","Mozilla","frontend","O‘quv dasturi","EN","Boshlang‘ich","https://developer.mozilla.org/en-US/curriculum/","Frontend dasturchi uchun zarur ko‘nikmalar, modullar va o‘quv natijalari jamlanmasi."],
  ["html-standard","HTML Living Standard","WHATWG","frontend","Texnik standart","EN","Ilg‘or","https://html.spec.whatwg.org/","HTML tilining amaldagi spetsifikatsiyasi va brauzerlar uchun normativ qoidalar."],
  ["mdn-css","CSS Reference","MDN Web Docs","frontend","Rasmiy hujjat","EN","O‘rta","https://developer.mozilla.org/en-US/docs/Web/CSS","CSS selektorlar, xususiyatlar, layout va vizual uslublar bo‘yicha qo‘llanma."],
  ["mdn-js","JavaScript Guide","MDN Web Docs","frontend","Rasmiy qo‘llanma","EN","O‘rta","https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide","JavaScript sintaksisi, funksiyalar, obyektlar, modullar va asinxron dasturlash asoslari."],
  ["typescript-handbook","TypeScript Handbook","TypeScript","frontend","Rasmiy qo‘llanma","EN","O‘rta","https://www.typescriptlang.org/docs/handbook/","JavaScript ustiga statik tip tizimini qo‘shish va katta kod bazasini tartibli yuritish."],
  ["react-learn","Learn React","React","frontend","Rasmiy qo‘llanma","EN","Boshlang‘ich","https://react.dev/learn","Komponentlar, props, state va React yordamida interfeys qurish asoslari."],
  ["vite-guide","Getting Started with Vite","Vite","frontend","Rasmiy qo‘llanma","EN","Boshlang‘ich","https://vite.dev/guide/","Frontend loyihasini yaratish, dev server, build va konfiguratsiyani o‘rganish."],
  ["webdev-learn","web.dev Learn","Google Chrome Team","frontend","O‘quv yo‘li","EN","Boshlang‘ich","https://web.dev/learn/","Zamonaviy web, CSS, responsive dizayn, accessibility va performance bo‘yicha kurslar."],
  ["web-platform","Web Platform APIs","MDN Web Docs","frontend","Ma’lumotnoma","EN","O‘rta","https://developer.mozilla.org/en-US/docs/Web/API","Brauzer API’lari, DOM, media, storage, graphics va tarmoq imkoniyatlari."],

  // BACKEND — 10
  ["python-tutorial","The Python Tutorial","Python Software Foundation","backend","Rasmiy qo‘llanma","EN","Boshlang‘ich","https://docs.python.org/3/tutorial/","Python tilining asosiy konstruksiyalari, ma’lumot tuzilmalari va modullariga kirish."],
  ["node-learn","Learn Node.js","Node.js","backend","Rasmiy qo‘llanma","EN","O‘rta","https://nodejs.org/en/learn","Node.js runtime, event loop, asinxron I/O va server ilovalari asoslari."],
  ["express-guide","Express Guide","Express.js","backend","Rasmiy qo‘llanma","EN","O‘rta","https://expressjs.com/en/guide/routing.html","Node.js uchun Express yordamida marshrutlar va server logikasini tashkil qilish."],
  ["django-tutorial","Django Tutorial","Django","backend","Rasmiy qo‘llanma","EN","Boshlang‘ich","https://docs.djangoproject.com/en/stable/intro/tutorial01/","Python asosida ma’lumotlar modeli, admin panel va web-ilova yaratishga kirish."],
  ["fastapi-tutorial","FastAPI Tutorial","FastAPI","backend","Rasmiy qo‘llanma","EN","O‘rta","https://fastapi.tiangolo.com/tutorial/","Python’da tiplar asosida tezkor API yozish, validatsiya va hujjatlashtirish."],
  ["flask-quickstart","Flask Quickstart","Pallets","backend","Rasmiy qo‘llanma","EN","Boshlang‘ich","https://flask.palletsprojects.com/en/stable/quickstart/","Yengil Python web framework bilan marshrutlar, shablonlar va so‘rovlarni boshqarish."],
  ["rust-book","The Rust Programming Language","Rust Project","backend","Elektron kitob","EN","O‘rta","https://doc.rust-lang.org/book/","Rust sintaksisi, ownership, borrowing va xavfsiz tizimli dasturlashga bosqichma-bosqich kirish."],
  ["go-tour","A Tour of Go","The Go Authors","backend","Interaktiv qo‘llanma","EN","Boshlang‘ich","https://go.dev/tour/","Go tilining sintaksisi, metodlar, interfeyslar va concurrency asoslarini brauzerda o‘rganish."],
  ["postgres-tutorial","PostgreSQL Tutorial","PostgreSQL Global Development Group","backend","Rasmiy qo‘llanma","EN","O‘rta","https://www.postgresql.org/docs/current/tutorial.html","Relatsion ma’lumotlar bazasi, SQL, jadvallar, JOIN, agregatlar va tranzaksiyalar."],
  ["supabase-react","Use Supabase with React","Supabase","backend","Rasmiy qo‘llanma","EN","O‘rta","https://supabase.com/docs/guides/getting-started/quickstarts/reactjs","React ilovasini Supabase loyihasi, ma’lumotlar bazasi va autentifikatsiya bilan ulash."],

  // AI AND MACHINE LEARNING — 10
  ["google-mlcc","Machine Learning Crash Course","Google for Developers","ai","Bepul kurs","EN","O‘rta","https://developers.google.com/machine-learning/crash-course","ML tushunchalari, chiziqli regressiya, klassifikatsiya, embedding va amaliy mashqlar."],
  ["google-ml-exercises","ML Crash Course Exercises","Google for Developers","ai","Interaktiv mashqlar","EN","O‘rta","https://developers.google.com/machine-learning/crash-course/exercises","Model parametrlarini interaktiv o‘rganish, tasniflash va ma’lumot tayyorlash mashqlari."],
  ["pytorch-tutorials","PyTorch Tutorials","PyTorch","ai","Rasmiy qo‘llanma","EN","O‘rta","https://docs.pytorch.org/tutorials/","Tensorlar, ma’lumot yuklash, neyron tarmoqlar va model treningi bo‘yicha darslar."],
  ["pytorch-basics","Learn the Basics — PyTorch","PyTorch","ai","Bosqichma-bosqich kurs","EN","Boshlang‘ich","https://docs.pytorch.org/tutorials/beginner/basics/intro.html","ML ish jarayonini ma’lumotlardan modelni o‘qitish va saqlashgacha amalda bajarish."],
  ["hf-course","Hugging Face Course","Hugging Face","ai","Bepul kurs","EN","O‘rta","https://huggingface.co/learn","Transformers, tokenizatsiya, dataset va ochiq AI modellaridan foydalanishni o‘rganish."],
  ["fastai-course","Practical Deep Learning for Coders","fast.ai","ai","Bepul kurs","EN","O‘rta","https://course.fast.ai/","Amaliy loyihalar orqali deep learning, kompyuter ko‘rishi va NLP asoslari."],
  ["tensorflow-tutorials","TensorFlow Tutorials","TensorFlow","ai","Rasmiy qo‘llanma","EN","O‘rta","https://www.tensorflow.org/tutorials","TensorFlow’da model qurish, tasvir va matn ma’lumotlarini qayta ishlash."],
  ["sklearn-mooc","Scikit-learn MOOC","Inria / scikit-learn","ai","Ochiq kurs","EN","O‘rta","https://inria.github.io/scikit-learn-mooc/","Mashinaviy o‘rganishning amaliy algoritmlari va model baholash jarayoni."],
  ["kaggle-learn","Kaggle Learn","Kaggle","ai","Mikro-kurslar","EN","Boshlang‘ich","https://www.kaggle.com/learn","Python, pandas, ML va data science bo‘yicha qisqa interaktiv darslar."],
  ["openai-docs","OpenAI API Documentation","OpenAI","ai","Rasmiy hujjat","EN","Ilg‘or","https://platform.openai.com/docs/","AI modellarini dasturga ulash, API, xavfsizlik va ishlab chiquvchi qo‘llanmalari."],

  // DATA AND ANALYTICS — 10
  ["pandas-getting-started","Getting started with pandas","pandas","data","Rasmiy qo‘llanma","EN","Boshlang‘ich","https://pandas.pydata.org/docs/getting_started/index.html","Jadval ma’lumotlarini tozalash, filtrlash, guruhlash va tahlil qilish."],
  ["numpy-learn","NumPy Learn","NumPy","data","O‘quv manbasi","EN","O‘rta","https://numpy.org/learn/","Massivlar, vektorlashtirish va ilmiy hisoblashga kirish."],
  ["matplotlib-tutorials","Matplotlib Tutorials","Matplotlib","data","Rasmiy qo‘llanma","EN","O‘rta","https://matplotlib.org/stable/tutorials/index.html","Python yordamida grafiklar, diagrammalar va ilmiy vizualizatsiyalar yaratish."],
  ["d3-gallery","D3 Gallery","D3.js","data","Namuna galereyasi","EN","Ilg‘or","https://observablehq.com/@d3/gallery","Brauzerda interaktiv grafik va xaritalar yaratish uchun namuna kodlar."],
  ["vega-lite","Vega-Lite Documentation","Vega","data","Rasmiy qo‘llanma","EN","O‘rta","https://vega.github.io/vega-lite/","JSON deklaratsiyasi orqali grafiklar va interaktiv vizualizatsiyalarni ifodalash."],
  ["observable","Observable Documentation","Observable","data","Rasmiy qo‘llanma","EN","O‘rta","https://observablehq.com/documentation/","Interaktiv notebook, reaktiv hujjat va data storytelling yaratish."],
  ["owid","Our World in Data","Our World in Data","data","Ochiq ma’lumot portali","EN","O‘rta","https://ourworldindata.org/","Global muammolar bo‘yicha izohlangan grafiklar, datasetlar va tahlillar."],
  ["worldbank-data","World Bank Open Data","World Bank","data","Ochiq ma’lumot portali","EN","O‘rta","https://data.worldbank.org/","Mamlakatlar kesimida iqtisod, ta’lim, aholi va rivojlanish ko‘rsatkichlari."],
  ["nasa-earthdata","NASA Earthdata","NASA","data","Ochiq ilmiy ma’lumot","EN","Ilg‘or","https://www.earthdata.nasa.gov/","Yer kuzatuvi, iqlim va sun’iy yo‘ldosh ma’lumotlariga kirish."],
  ["r4ds","R for Data Science","Hadley Wickham, Mine Çetinkaya-Rundel, Garrett Grolemund","data","Ochiq elektron kitob","EN","O‘rta","https://r4ds.hadley.nz/","R yordamida ma’lumot importi, transformatsiya, vizualizatsiya va hisobot tayyorlash."],

  // 3D AND GRAPHICS — 10
  ["three-docs","Three.js Documentation","Three.js","3d","Rasmiy hujjat","EN","O‘rta","https://threejs.org/docs/","WebGL va WebGPU asosida 3D sahna, kamera, material va geometriya yaratish."],
  ["three-examples","Three.js Examples","Three.js","3d","Namuna galereyasi","EN","Ilg‘or","https://threejs.org/examples/","Animatsiya, shader, compute va 3D rendering bo‘yicha ishlaydigan misollar."],
  ["blender-manual","Blender Manual","Blender Foundation","3d","Rasmiy qo‘llanma","EN","O‘rta","https://docs.blender.org/manual/en/latest/","3D modellashtirish, materiallar, yoritish, animatsiya va render jarayoni."],
  ["blender-tutorials","Blender Tutorials","Blender Foundation","3d","O‘quv resurslari","EN","Boshlang‘ich","https://www.blender.org/support/tutorials/","Blender dasturini o‘rganish uchun tanlangan rasmiy qo‘llanmalar va darslar."],
  ["mdn-webgl","WebGL API","MDN Web Docs","3d","Rasmiy hujjat","EN","Ilg‘or","https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API","Brauzerda GPU yordamida 2D va 3D grafika chizish asoslari."],
  ["mdn-webgpu","WebGPU API","MDN Web Docs","3d","Rasmiy hujjat","EN","Ilg‘or","https://developer.mozilla.org/en-US/docs/Web/API/WebGPU_API","WebGPU arxitekturasi, GPU qurilmasi va zamonaviy brauzer compute imkoniyatlari."],
  ["gltf-spec","glTF Specification","Khronos Group","3d","Texnik standart","EN","Ilg‘or","https://registry.khronos.org/glTF/","3D sahna va model ma’lumotlarini samarali almashish uchun ochiq format spetsifikatsiyasi."],
  ["godot-docs","Godot Documentation","Godot Engine","3d","Rasmiy qo‘llanma","EN","O‘rta","https://docs.godotengine.org/en/stable/","2D va 3D interaktiv ilovalar hamda o‘yinlar yaratish bo‘yicha qo‘llanma."],
  ["p5js-learn","p5.js Learn","Processing Foundation","3d","O‘quv qo‘llanma","EN","Boshlang‘ich","https://p5js.org/learn/","JavaScript orqali generativ san’at, animatsiya va vizual dasturlashga kirish."],
  ["processing-ref","Processing Reference","Processing Foundation","3d","Rasmiy hujjat","EN","O‘rta","https://processing.org/reference/","Kod orqali vizual san’at va interaktiv grafikalar yaratish funksiyalari."],

  // DESIGN AND UX — 10
  ["material-design","Material Design","Google","design","Dizayn tizimi","EN","O‘rta","https://m3.material.io/","Raqamli interfeyslar uchun komponentlar, rang, tipografiya va interaction tamoyillari."],
  ["apple-hig","Human Interface Guidelines","Apple","design","Dizayn qo‘llanma","EN","O‘rta","https://developer.apple.com/design/human-interface-guidelines/","Apple platformalari uchun qulay, tushunarli va izchil interfeys ishlab chiqish."],
  ["ibm-carbon","Carbon Design System","IBM","design","Dizayn tizimi","EN","O‘rta","https://carbondesignsystem.com/","Katta raqamli mahsulotlar uchun komponentlar, patternlar va accessibility qoidalari."],
  ["govuk-design","GOV.UK Design System","UK Government","design","Dizayn tizimi","EN","O‘rta","https://design-system.service.gov.uk/","Davlat xizmatlari uchun sodda, tushunarli va tekshirilgan dizayn komponentlari."],
  ["figma-learn","Figma Learn","Figma","design","O‘quv resurslari","EN","Boshlang‘ich","https://help.figma.com/hc/en-us/categories/360002051613-Learn-design","Interfeys dizayni, prototiplash va hamkorlikdagi dizayn jarayoniga kirish."],
  ["wai-intro","Introduction to Web Accessibility","W3C WAI","design","Accessibility qo‘llanma","EN","Boshlang‘ich","https://www.w3.org/WAI/fundamentals/accessibility-intro/","Veb-kontentni turli ehtiyoj va imkoniyatlarga ega foydalanuvchilar uchun qulay qilish."],
  ["a11y-project","The A11Y Project","The A11Y Project","design","Amaliy qo‘llanma","EN","O‘rta","https://www.a11yproject.com/","Web accessibility bo‘yicha checklist, amaliy maslahatlar va tushuntirishlar."],
  ["webdev-responsive","Responsive Web Design","web.dev","design","O‘quv qo‘llanma","EN","O‘rta","https://web.dev/learn/design/","Turli ekran o‘lchamlari uchun moslashuvchan, foydalanishga qulay interfeyslar."],
  ["nngroup","Nielsen Norman Group Articles","Nielsen Norman Group","design","UX maqolalar arxivi","EN","O‘rta","https://www.nngroup.com/articles/","Foydalanuvchi tadqiqoti, usability, axborot arxitekturasi va UX metodlari."],
  ["uswds","U.S. Web Design System","U.S. General Services Administration","design","Dizayn tizimi","EN","O‘rta","https://designsystem.digital.gov/","Davlat raqamli xizmatlari uchun komponentlar, patternlar va accessibility standartlari."],

  // SECURITY — 10
  ["owasp-top10","OWASP Top 10","OWASP Foundation","security","Xavfsizlik standarti","EN","O‘rta","https://owasp.org/www-project-top-ten/","Veb-ilovalarda uchraydigan muhim xavfsizlik xatarlari va ularni tushunish."],
  ["owasp-cheatsheets","OWASP Cheat Sheet Series","OWASP Foundation","security","Amaliy qo‘llanmalar","EN","O‘rta","https://cheatsheetseries.owasp.org/","Autentifikatsiya, sessiya, ma’lumot validatsiyasi va xavfsiz dasturlash bo‘yicha tavsiyalar."],
  ["owasp-asvs","Application Security Verification Standard","OWASP Foundation","security","Tekshiruv standarti","EN","Ilg‘or","https://owasp.org/www-project-application-security-verification-standard/","Ilova xavfsizligini baholash uchun talablar va tekshirish mezonlari."],
  ["mdn-security","Web Security","MDN Web Docs","security","Rasmiy qo‘llanma","EN","O‘rta","https://developer.mozilla.org/en-US/docs/Web/Security","Brauzer xavfsizlik mexanizmlari, origin, CSP va xavfsiz web amaliyotlari."],
  ["nist-csf","Cybersecurity Framework 2.0","NIST","security","Standart va yo‘riqnoma","EN","Ilg‘or","https://www.nist.gov/cyberframework","Tashkilotlarda kiberxavfsizlik risklarini aniqlash va boshqarish uchun asos."],
  ["github-security","GitHub Security Documentation","GitHub","security","Rasmiy qo‘llanma","EN","O‘rta","https://docs.github.com/en/code-security","Kod, dependency va repository xavfsizligini boshqarish bo‘yicha GitHub hujjatlari."],
  ["cisa-secure-design","Secure by Design","CISA","security","Xavfsizlik qo‘llanma","EN","O‘rta","https://www.cisa.gov/securebydesign","Dasturiy mahsulotlarni loyihalash bosqichidayoq xavfsizlik va maxfiylikni hisobga olish."],
  ["letsencrypt","Let’s Encrypt Documentation","Internet Security Research Group","security","Rasmiy hujjat","EN","O‘rta","https://letsencrypt.org/docs/","HTTPS va TLS sertifikatlarini boshqarish hamda xavfsiz ulanish asoslari."],
  ["webdev-https","HTTPS","web.dev","security","O‘quv qo‘llanma","EN","Boshlang‘ich","https://web.dev/learn/privacy/","Web ilovalarda maxfiylik, xavfsiz ulanish va foydalanuvchi ma’lumotlarini himoya qilish."],
  ["mozilla-security","Mozilla Security Guidelines","Mozilla","security","Xavfsizlik qo‘llanma","EN","O‘rta","https://infosec.mozilla.org/guidelines/","Xizmatlar va dasturiy tizimlar uchun xavfsiz konfiguratsiya bo‘yicha Mozilla tavsiyalari."],

  // OPEN SOURCE — 10
  ["progit","Pro Git Book","Scott Chacon and Ben Straub","opensource","Ochiq elektron kitob","EN","Boshlang‘ich","https://git-scm.com/book/en/v2","Git versiya nazorati, branch, merge va hamkorlikdagi kod boshqaruvi."],
  ["github-docs","GitHub Documentation","GitHub","opensource","Rasmiy hujjat","EN","Boshlang‘ich","https://docs.github.com/en","Repository, issue, pull request, project va kod hamkorligi bo‘yicha hujjatlar."],
  ["github-skills","GitHub Skills","GitHub","opensource","Interaktiv kurs","EN","Boshlang‘ich","https://skills.github.com/","GitHub’da amaliy loyihalar orqali repository va hamkorlik jarayonlarini o‘rganish."],
  ["github-actions","GitHub Actions Documentation","GitHub","opensource","Rasmiy qo‘llanma","EN","O‘rta","https://docs.github.com/en/actions","CI/CD workflow, avtomatik test va deployment jarayonlarini tashkil qilish."],
  ["gitlab-docs","GitLab Documentation","GitLab","opensource","Rasmiy hujjat","EN","O‘rta","https://docs.gitlab.com/","DevOps, repository, issue va CI/CD jarayonlarini tushunish."],
  ["linux-journey","Linux Journey","Linux Journey Community","opensource","Bepul kurs","EN","Boshlang‘ich","https://linuxjourney.com/","Linux terminali, fayl tizimi, jarayonlar va tizim boshqaruvi asoslari."],
  ["freecodecamp","freeCodeCamp Curriculum","freeCodeCamp","opensource","Bepul o‘quv dasturi","EN","Boshlang‘ich","https://www.freecodecamp.org/learn/","Web development, JavaScript, Python va amaliy dasturlash yo‘nalishlari."],
  ["opensource-guide","Open Source Guides","GitHub","opensource","Hamkorlik qo‘llanma","EN","O‘rta","https://opensource.guide/","Ochiq kodli loyihani boshlash, jamoani boshqarish va hissa qo‘shish tamoyillari."],
  ["choose-license","Choose a License","GitHub","opensource","Litsenziya qo‘llanma","EN","O‘rta","https://choosealicense.com/","Dasturiy loyihaga mos open-source litsenziyani tanlash bo‘yicha tushuntirish."],
  ["opensource-initiative","Open Source Initiative","OSI","opensource","Tashkilot resurslari","EN","O‘rta","https://opensource.org/","Ochiq kod ta’rifi, litsenziyalar va ochiq ekotizim tamoyillari."],

  // SCIENCE AND RESEARCH — 10
  ["mit-ocw","MIT OpenCourseWare","MIT","science","Ochiq kurslar katalogi","EN","O‘rta","https://ocw.mit.edu/","MIT kurslari bo‘yicha bepul ma’ruzalar, topshiriqlar va o‘quv materiallari."],
  ["openstax","OpenStax Textbooks","Rice University","science","Ochiq darsliklar","EN","Boshlang‘ich","https://openstax.org/subjects","Peer-reviewed va bepul onlayn darsliklar: fan, matematika va ijtimoiy fanlar."],
  ["phet-science","PhET Interactive Simulations","University of Colorado Boulder","science","Interaktiv simulyatsiyalar","EN","Boshlang‘ich","https://phet.colorado.edu/","Ilmiy tushunchalarni xavfsiz, virtual simulyatsiyalar orqali o‘rganish."],
  ["nasa-open-science","NASA Open Science","NASA","science","Ochiq ilmiy resurs","EN","Ilg‘or","https://science.nasa.gov/open-science/","NASA tadqiqotlari, ochiq ma’lumot, kod va ilmiy natijalarga kirish."],
  ["nasa-stem","NASA STEM Resources","NASA","science","STEM resurslari","EN","Boshlang‘ich","https://www.nasa.gov/learning-resources/","O‘quvchilar va o‘qituvchilar uchun kosmik fan hamda muhandislik resurslari."],
  ["cern-education","CERN Educational Resources","CERN","science","Ta’lim resurslari","EN","O‘rta","https://educational-resources.web.cern.ch/","Zarralar fizikasi, ilmiy tajribalar va o‘qituvchilar uchun materiallar."],
  ["esa-education","ESA Education","European Space Agency","science","Ta’lim resurslari","EN","Boshlang‘ich","https://www.esa.int/Education","Kosmik fan, STEM faoliyati va talaba loyihalari uchun ESA resurslari."],
  ["noaa-climate","NOAA Climate Data Resources","NOAA","science","Ochiq ma’lumotlar","EN","O‘rta","https://www.noaa.gov/education/resource-collections/data/climate","Atmosfera, okean va iqlim ko‘rsatkichlarini o‘rganish uchun ma’lumotlar."],
  ["arxiv","arXiv — Open Research Archive","Cornell University Library","science","Ilmiy maqolalar arxivi","EN","Ilg‘or","https://arxiv.org/","Fizika, matematika, kompyuter fanlari va boshqa sohalardagi ilmiy preprintlar."],
  ["science-open","Science.gov","U.S. Government","science","Ilmiy qidiruv portali","EN","O‘rta","https://www.science.gov/","AQSh davlat ilmiy tashkilotlari resurslari va tadqiqot ma’lumotlarini qidirish."],

  // MATHEMATICS — 10
  ["khan-math","Khan Academy — Math","Khan Academy","math","Bepul kurs","EN","Boshlang‘ich","https://www.khanacademy.org/math","Arifmetika, algebra, geometriya, statistika va analiz bo‘yicha mashqlar."],
  ["openstax-precalc","Precalculus","OpenStax","math","Ochiq darslik","EN","O‘rta","https://openstax.org/details/books/precalculus-2e","Funksiyalar, trigonometriya, algebra va analizga tayyorgarlik bo‘yicha darslik."],
  ["openstax-calculus","Calculus Volume 1","OpenStax","math","Ochiq darslik","EN","O‘rta","https://openstax.org/details/books/calculus-volume-1","Limit, hosila va integral tushunchalarini universitet darajasida o‘rganish."],
  ["geogebra","GeoGebra","GeoGebra","math","Interaktiv vosita","EN","Boshlang‘ich","https://www.geogebra.org/","Geometriya, algebra, funksiyalar va 3D matematik modellar bilan tajriba."],
  ["desmos","Desmos Graphing Calculator","Desmos","math","Interaktiv vosita","EN","Boshlang‘ich","https://www.desmos.com/calculator","Funksiya grafiklari va tenglamalarni o‘zgaruvchilar orqali o‘rganish."],
  ["mathigon","Mathigon","Mathigon","math","Interaktiv darslik","EN","Boshlang‘ich","https://mathigon.org/","Matematik g‘oyalarni interaktiv tushuntirish, vizual tajriba va masalalar."],
  ["3b1b-lessons","3Blue1Brown Lessons","3Blue1Brown","math","Video darslar","EN","O‘rta","https://www.3blue1brown.com/topics/linear-algebra","Chiziqli algebra va matematik g‘oyalarni animatsiyalar orqali chuqur anglash."],
  ["wolfram-mathworld","Wolfram MathWorld","Wolfram","math","Ma’lumotnoma","EN","Ilg‘or","https://mathworld.wolfram.com/","Matematik tushunchalar, formulalar va nazariy mavzular ensiklopediyasi."],
  ["nrich","NRICH Mathematics","University of Cambridge","math","Masalalar va qo‘llanma","EN","O‘rta","https://nrich.maths.org/","Mantiqiy fikrlash, matematik muammolar va ijodiy topshiriqlar."],
  ["project-euler","Project Euler","Project Euler","math","Masalalar arxivi","EN","Ilg‘or","https://projecteuler.net/","Matematika va dasturlashni birlashtiruvchi algoritmik muammolar."]
  ]
];

export const libraryItems = rows.map(([id,title,publisher,category,resourceType,language,level,url,description]) => ({
  id, title, publisher, category, resourceType, language, level, url, description,
  access: "Havola ochiq", provenance: "Asl nashriyot yoki loyiha sahifasi"
}));

if (libraryItems.length !== 100) throw new Error("Kutubxona katalogida 100 ta resurs bo‘lishi shart.");
