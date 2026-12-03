// TALQERIN media katalogi: asl media fayllarini ko‘chirmaydi, faqat original manbaga yo‘naltiradi.
export const mediaFormats = [
  { id: "video", label: "Video", description: "Ilmiy ma’ruza, texnologik lavha va ta’limiy videolar." },
  { id: "audio", label: "Audio", description: "Ilmiy podkastlar, intervyular va audio hikoyalar." },
  { id: "visual", label: "Vizual", description: "Interaktiv simulyatsiyalar, 3D xaritalar va ma’lumot grafiklari." }
];

const make = (id, title, format, publisher, url, summary, tags, duration = "Kolleksiya") => ({
  id, title, format, series: publisher, duration, url, summary, tags,
  sourceType: format === "audio" ? "Podkast / audio arxiv" : format === "visual" ? "Interaktiv vizual manba" : "Video / ma’ruza kolleksiyasi"
});

const video = [
  ["nasa","NASA — ilmiy va kosmik videolar","NASA","https://www.youtube.com/@NASA","Kosmik missiyalar, Yer kuzatuvi va astronomiya bo‘yicha rasmiy media.","NASA kosmos fan"],
  ["jpl","NASA JPL — robot missiyalar","NASA Jet Propulsion Laboratory","https://www.youtube.com/@NASAJPL","Mars, asteroidlar va robot missiyalarni muhandislar bilan o‘rganish.","JPL Mars robototexnika"],
  ["esa","ESA — Yevropa kosmik agentligi","European Space Agency","https://www.youtube.com/@EuropeanSpaceAgency","Kosmik missiyalar, sun’iy yo‘ldoshlar va ilmiy kuzatuvlar.","ESA kosmos"],
  ["esaedu","ESA Education — STEM va kosmos","ESA Education","https://www.youtube.com/@esaeducation","Talabalar uchun kosmik fan, STEM izohlari va mini-hujjatli lavhalar.","STEM ta’lim ESA"],
  ["cern","CERN — zarralar fizikasi videolari","CERN","https://videos.cern.ch/","Katta adron kollayderi, Higgs bozoni va fundamental fizika bo‘yicha arxiv.","CERN fizika"],
  ["mit","MIT OpenCourseWare — ochiq ma’ruzalar","MIT OpenCourseWare","https://www.youtube.com/@mitocw","Matematika, kompyuter fanlari va muhandislik bo‘yicha universitet ma’ruzalari.","MIT kurs universitet"],
  ["cs50","Harvard CS50 — computer science","Harvard University","https://www.youtube.com/@cs50","Dasturlash va kompyuter fanlarini amaliy topshiriqlar bilan o‘rganish.","CS50 dasturlash"],
  ["stanford","Stanford Online — ochiq ma’ruzalar","Stanford University","https://www.youtube.com/@stanfordonline","Texnologiya, muhandislik va tadqiqot bo‘yicha Stanford materiallari.","Stanford ma’ruza"],
  ["yale","YaleCourses — universitet kurslari","Yale University","https://www.youtube.com/@YaleCourses","Universitet darajasidagi to‘liq ochiq kurslar va ma’ruzalar.","Yale kurs"],
  ["3b1b","3Blue1Brown — matematika vizual tilda","3Blue1Brown","https://www.3blue1brown.com/","Chiziqli algebra, analiz va neyron tarmoqlarni animatsiya bilan tushuntirish.","matematika vizualizatsiya AI"],
  ["computerphile","Computerphile — kompyuter fanlari","Computerphile","https://www.youtube.com/@Computerphile","Dasturlash, kompyuter arxitekturasi va algoritmlar bo‘yicha suhbatlar.","software hardware"],
  ["numberphile","Numberphile — matematik g‘oyalar","Numberphile","https://www.youtube.com/@numberphile","Sonlar, matematik masalalar va matematiklar bilan ilmiy suhbatlar.","matematika sonlar"],
  ["veritasium","Veritasium — fan va muhandislik","Veritasium","https://www.youtube.com/@veritasium","Ilmiy savollar, tajriba natijalari va ekspert intervyulari.","science engineering"],
  ["teded","TED-Ed — animatsion darslar","TED-Ed","https://ed.ted.com/","Fan, texnologiya, dizayn va tafakkur bo‘yicha qisqa animatsion darslar.","TED ta’lim"],
  ["ted","TED Talks — g‘oyalar va innovatsiya","TED","https://www.ted.com/talks","Olimlar, muhandislar va ijodkorlarning fan va texnologiya haqidagi chiqishlari.","g‘oyalar innovatsiya"],
  ["khan","Khan Academy — fanlar bo‘yicha darslar","Khan Academy","https://www.youtube.com/@khanacademy","Matematika, fizika, biologiya va informatika bo‘yicha tizimli videodarslar.","Khan Academy STEM"],
  ["crashcourse","Crash Course — fanlar seriyasi","Crash Course","https://www.youtube.com/@crashcourse","Biologiya, tarix, informatika va iqtisod bo‘yicha kurs shaklidagi videolar.","kurs fan"],
  ["kurzgesagt","Kurzgesagt — ilmiy animatsiyalar","Kurzgesagt","https://www.youtube.com/@kurzgesagt","Koinot, biologiya va kelajak haqidagi mavzularni animatsiya orqali yoritish.","animatsiya kosmos"],
  ["smarter","SmarterEveryDay — muhandislik hodisalari","SmarterEveryDay","https://www.youtube.com/@smartereveryday","Tabiat va texnologiya hodisalarini kuzatuv va izohlar bilan tushuntirish.","fizika muhandislik"],
  ["realeng","Real Engineering — muhandislik tizimlari","Real Engineering","https://www.youtube.com/@RealEngineering","Aviatsiya, energetika va transport tizimlari qanday ishlashini o‘rganish.","engineering aviatsiya"],
  ["practicaleng","Practical Engineering — infratuzilma","Practical Engineering","https://www.youtube.com/@PracticalEngineeringChannel","Ko‘priklar, suv tizimlari va infratuzilma yechimlari haqida darslar.","infratuzilma qurilish"],
  ["scishow","SciShow — ilmiy savollarga javoblar","SciShow","https://www.youtube.com/@SciShow","Tabiiy fanlar va texnologiya bo‘yicha kundalik ilmiy savollarga izoh.","science biologiya"],
  ["rigb","Royal Institution — ilmiy ma’ruzalar","The Royal Institution","https://www.youtube.com/@TheRoyalInstitution","Olimlarning ommabop ma’ruzalari va ilmiy tushuntirishlari.","ma’ruza tajriba"],
  ["googledev","Google for Developers — texnik videolar","Google Developers","https://www.youtube.com/@GoogleDevelopers","Web, Android, cloud va AI vositalari bo‘yicha rasmiy texnik videolar.","Google developer"],
  ["deepmind","Google DeepMind — AI tadqiqotlari","Google DeepMind","https://deepmind.google/discover/videos/","Sun’iy intellekt tadqiqotlari va ularning ilmiy asoslari haqida videolar.","AI research"],
  ["freecodecamp","freeCodeCamp — dasturlash kurslari","freeCodeCamp","https://www.youtube.com/@freecodecamp","Web dasturlash, Python va ma’lumotlar bazasi bo‘yicha uzun kurslar.","programming course"],
  ["pytorch","PyTorch — deep learning video darslari","PyTorch","https://pytorch.org/tutorials/beginner/introyt/introyt_index.html","PyTorch va chuqur o‘rganish ish jarayonlarini video orqali tanishtirish.","PyTorch AI"],
  ["tensorflow","TensorFlow — ML video darslari","TensorFlow","https://www.youtube.com/@TensorFlow","TensorFlow, modellar va mashinaviy o‘rganish amaliyoti bo‘yicha rasmiy videolar.","TensorFlow ML"],
  ["dw","DW Documentary — fan va jamiyat","DW Documentary","https://www.youtube.com/@DWDocumentary","Fan, innovatsiya, ekologiya va jamiyat haqida hujjatli filmlar.","documentary global"],
  ["engineeringtech","Engineering Technology Simulations","Engineering Technology Simulation Learning Videos","https://www.youtube.com/@engineeringtechsims","Avtomatika, elektr boshqaruv, sanoat robotlari va texnik chizmalar bo‘yicha qisqa darslar.","automation robotics"],
  ["nasa-artemis","NASA — Artemis va Oy missiyalari","NASA Image and Video Library","https://images.nasa.gov/search?q=Artemis","Artemis dasturi va Oy tadqiqotlari bo‘yicha NASA rasmiy video hamda tasvirlar qidiruvi.","Artemis Oy"],
  ["nasa-webb","NASA — James Webb teleskopi","NASA Image and Video Library","https://images.nasa.gov/search?q=James%20Webb","James Webb teleskopi va chuqur koinot kuzatuvlari bo‘yicha media to‘plami.","Webb astronomiya"],
  ["nasa-mars","NASA — Mars Perseverance missiyasi","NASA Image and Video Library","https://images.nasa.gov/search?q=Mars%20Perseverance","Perseverance roveri va Mars sirtini o‘rganish bo‘yicha rasmiy media.","Mars rover"],
  ["nasa-earth","NASA — Yer kuzatuvi","NASA Image and Video Library","https://images.nasa.gov/search?q=Earth%20observation","Yer atmosferasi, okeanlar va sun’iy yo‘ldosh kuzatuvlari bo‘yicha media.","Yer climate"],
  ["nasa-hubble","NASA — Hubble teleskopi","NASA Image and Video Library","https://images.nasa.gov/search?q=Hubble%20Space%20Telescope","Hubble kuzatuvlari va astronomik obyektlar haqidagi NASA vizual materiallari.","Hubble galaxies"],
  ["nasa-iss","NASA — Xalqaro kosmik stansiya","NASA Image and Video Library","https://images.nasa.gov/search?q=International%20Space%20Station","ISS, orbitadagi ilmiy ishlar va kosmonavtlar faoliyatiga oid media.","ISS orbit"],
  ["nasa-sun","NASA — Quyosh va kosmik ob-havo","NASA Image and Video Library","https://images.nasa.gov/search?q=Sun%20Solar%20Dynamics","Quyosh faolligi va kosmik ob-havo kuzatuvlari bo‘yicha tasvirlar va videolar.","Quyosh atmosfera"],
  ["nasa-blackholes","NASA — qora tuynuklar","NASA Image and Video Library","https://images.nasa.gov/search?q=black%20holes","Qora tuynuklar va yuqori energiyali astrofizika bo‘yicha media qidiruvi.","black holes"],
  ["nasa-exoplanets","NASA — ekzosayyoralar","NASA Image and Video Library","https://images.nasa.gov/search?q=exoplanets","Quyosh tizimidan tashqaridagi sayyoralar va ularni izlash missiyalari.","exoplanets"],
  ["nasa-asteroids","NASA — asteroidlar va kometalar","NASA Image and Video Library","https://images.nasa.gov/search?q=asteroids","Asteroidlar va kichik osmon jismlarini o‘rganish bo‘yicha rasmiy media.","asteroid"],
  ["cern-edu","CERN — video va animatsiyalar","CERN Education","https://educational-resources.web.cern.ch/videos-and-animations/","Zarralar fizikasi va laboratoriya hodisalarini tushuntiruvchi o‘quv videolari.","CERN animation"],
  ["mit-courses","MIT OpenCourseWare — video kurslar","MIT OpenCourseWare","https://ocw.mit.edu/","Ochiq kurslar tarkibida ma’ruza videolari, vazifalar va o‘quv materiallari.","MIT engineering"]
];

const audio = [
  ["nasa-podcast","Curious Universe — NASA podkasti","NASA","https://www.nasa.gov/podcasts/curious-universe/","NASA olimlari bilan kosmos, Yer va tadqiqot missiyalari haqida suhbatlar.","NASA kosmos"],
  ["nature-podcast","Nature Podcast","Nature","https://www.nature.com/nature/podcasts","Ilmiy maqolalar ortidagi tadqiqotchilar, kashfiyotlar va ilmiy bahslar.","Nature research"],
  ["nature-longread","Nature — Audio Long Read","Nature","https://www.nature.com/nature/podcasts","Ilmiy mavzularni hikoya shaklida chuqurroq yoritadigan audio maqolalar.","Nature audio"],
  ["babbage","Babbage — Science and Technology","The Economist","https://podcasts.apple.com/us/podcast/babbage-from-the-economist/id508376907","AI, genetika, fizika va kosmik tadqiqotlar haqida ekspert intervyulari.","Economist technology"],
  ["deepmind-podcast","Google DeepMind: The Podcast","Google DeepMind","https://deepmind.google/the-podcast/","Matematika va sun’iy intellekt tadqiqotlarini olimlar bilan sodda tilda muhokama qilish.","DeepMind AI"],
  ["monkey-cage","The Infinite Monkey Cage","BBC Radio 4","https://podcasts.apple.com/uz/podcast/the-infinite-monkey-cage/id343580439","Ilmiy mavzularni olimlar va boshlovchilar bilan qiziqarli suhbatlarda o‘rganish.","BBC science"],
  ["ieee-future","Fixing the Future","IEEE Spectrum","https://spectrum.ieee.org/podcasts/","Muhandislik va texnologiyadagi muammolarga yechim izlaydigan mutaxassislar suhbati.","IEEE engineering"],
  ["ieee-chatbot","Chatbot — Robotics Conversations","IEEE Spectrum","https://spectrum.ieee.org/podcasts/","Robototexnika va aqlli mashinalar haqida texnik suhbatlar.","robotics IEEE"],
  ["expedition-sound","Expedition Sound — koinotni tinglash","European Space Agency","https://www.esa.int/articles/about-us/directorates/science/expedition-sound-podcast-series","Astronomik ma’lumotlarni tovushga aylantirish va kosmosni audio orqali anglash.","ESA sonification"],
  ["numberphile-podcast","The Numberphile Podcast","Numberphile","https://www.numberphile.com/podcast-transcripts","Matematiklar bilan uzoq suhbatlar va matematik g‘oyalar tarixi.","Numberphile mathematics"],
  ["bluebrown-podcast","The 3Blue1Brown Podcast","3Blue1Brown","https://www.3blue1brown.com/","Matematika va ilmiy tafakkur haqida suhbatlar va intervyular.","matematika audio"],
  ["science-friday","Science Friday","Science Friday","https://www.sciencefriday.com/","Fan, texnologiya va atrof-muhit bo‘yicha jurnalistik suhbatlar.","science audio"],
  ["quanta-podcast","Quanta Magazine — ilmiy audio hikoyalar","Quanta Magazine","https://www.quantamagazine.org/","Matematika, fizika va biologiyadagi g‘oyalarni chuqur va tushunarli hikoya qilish.","Quanta science"],
  ["naked-scientists","The Naked Scientists","The Naked Scientists","https://www.thenakedscientists.com/","Tabiiy fanlar va texnologiya savollariga olimlar ishtirokidagi audio izohlar.","science interview"],
  ["talk-python","Talk Python To Me","Talk Python","https://talkpython.fm/","Python ekotizimi, dasturiy muhandislik va dasturchilar tajribasi haqida suhbat.","Python software"],
  ["python-bytes","Python Bytes","Python Bytes","https://pythonbytes.fm/","Python tilidagi yangiliklar, kutubxonalar va dasturchilar vositalari.","Python programming"],
  ["syntax","Syntax — Web Development Podcast","Syntax","https://syntax.fm/","Frontend, web platformalar va zamonaviy dasturlash amaliyoti.","frontend web"],
  ["codenewbie","CodeNewbie Podcast","CodeNewbie","https://www.codenewbie.org/podcast","Dasturlashni o‘rganayotganlar va texnologiya sohasidagi tajribalar haqida suhbat.","coding career"],
  ["data-skeptic","Data Skeptic","Data Skeptic","https://dataskeptic.com/","Ma’lumotlar tahlili, statistika va mashinaviy o‘rganishga tanqidiy yondashuv.","data statistics"],
  ["economist-podcast","The Economist — Technology Podcasts","The Economist","https://www.economist.com/podcasts","Raqamli iqtisodiyot, texnologik siyosat va global innovatsiyalar tahlili.","economics technology"],
  ["guardian-science","Science Weekly","The Guardian","https://www.theguardian.com/science/series/science","Ilmiy tadqiqotlar, ekologiya va texnologiyaning jamiyatga ta’siri haqida suhbatlar.","science society"],
  ["sciam","60-Second Science","Scientific American","https://www.scientificamerican.com/podcast/60-second-science/","Yangi ilmiy topilmalar va tushunchalarga qisqa audio izohlar.","science short"],
  ["in-our-time","In Our Time","BBC Radio 4","https://www.bbc.co.uk/programmes/b006qykl","Fan va gumanitar mavzularni mutaxassislar bilan tarixiy kontekstda muhokama qilish.","BBC history science"],
  ["royal-society","The Royal Society Podcast","The Royal Society","https://royalsociety.org/podcasts/","Ilmiy tadqiqotlar, akademik kashfiyotlar va ilm-fanning jamiyatdagi roli.","Royal Society research"],
  ["esa-sound","ESA — Expedition Sound arxivi","European Space Agency","https://www.esa.int/articles/about-us/directorates/science/expedition-sound-podcast-series","ESA teleskoplari va missiyalaridan olingan tovushli ma’lumotlar haqidagi audio turkum.","ESA astronomy"]
];

const visual = [
  ["eyes-solar","Eyes on the Solar System","NASA Eyes","https://science.nasa.gov/eyes/","Sayyoralar, yo‘ldoshlar va NASA missiyalarini vaqt bo‘ylab 3D muhitda kuzatish.","NASA 3D"],
  ["eyes-asteroids","Eyes on Asteroids","NASA Eyes","https://science.nasa.gov/eyes/","Yerga yaqin asteroidlar va orbitalarni ilmiy ma’lumotlar asosida o‘rganish.","asteroid 3D"],
  ["eyes-earth","Eyes on Earth","NASA Eyes","https://science.nasa.gov/eyes/","Yer fanlari missiyalari va sun’iy yo‘ldosh kuzatuvlarini 3D muhitda ko‘rish.","Earth 3D"],
  ["eyes-exoplanets","Eyes on Exoplanets","NASA","https://science.nasa.gov/exoplanets/eyes-on-exoplanets-web/","Ekzosayyora tizimlarini ilmiy ma’lumotlar asosida interaktiv o‘rganish.","exoplanet 3D"],
  ["eyes-dsn","Deep Space Network Now","NASA","https://eyes.nasa.gov/dsn/dsn.html","NASA apparatlari va Yer stansiyalari o‘rtasidagi aloqani kuzatish.","space communication"],
  ["nasa-interactive","NASA Games and Interactives","NASA","https://www.nasa.gov/interactives/","NASA ta’limiy 3D ilovalari, simulyatsiyalar va kosmik interaktiv tajribalar to‘plami.","NASA interactive"],
  ["nasa-worldview","NASA Worldview","NASA Earthdata","https://worldview.earthdata.nasa.gov/","Yerning sun’iy yo‘ldosh tasvirlarini sana va qatlamlar bo‘yicha ko‘rish.","Earth satellite"],
  ["nasa-gibs","NASA Global Imagery Browse Services","NASA","https://www.earthdata.nasa.gov/data/tools/gibs","Yer kuzatuvi qatlamlarini xaritada ko‘rish va tahlil qilish.","GIBS Earth"],
  ["nasa-library","NASA Image and Video Library","NASA","https://images.nasa.gov/","NASA missiyalaridan olingan rasm, video va audio materiallarni izlash.","media archive"],
  ["cern-animations","CERN — Videos and Animations","CERN Education","https://educational-resources.web.cern.ch/videos-and-animations/","Zarralar fizikasi va laboratoriya hodisalarini animatsiyalar bilan anglash.","CERN physics"],
  ["cern-videos","CERN Document Server — Videos","CERN","https://videos.cern.ch/","CERN ma’ruzalari, laboratoriya videolari va ilmiy konferensiyalar arxivi.","CERN video"],
  ["phet","PhET Interactive Simulations","University of Colorado Boulder","https://phet.colorado.edu/en/simulations/browse?locale=en","Fizika, matematika, kimyo, biologiya va Yer fanlari uchun bepul simulyatsiyalar.","PhET STEM"],
  ["geogebra","GeoGebra — matematik vizualizatsiya","GeoGebra","https://www.geogebra.org/","Geometriya, algebra, grafik va 3D matematik modellarni interaktiv qurish.","GeoGebra mathematics"],
  ["desmos","Desmos Graphing Calculator","Desmos","https://www.desmos.com/calculator","Funksiyalar va tenglamalarni interaktiv grafikda tekshirish.","Desmos graph"],
  ["wolfram","Wolfram Demonstrations Project","Wolfram","https://demonstrations.wolfram.com/","Matematika, fizika va muhandislik uchun interaktiv namoyishlar.","Wolfram science"],
  ["gapminder","Gapminder Tools","Gapminder","https://www.gapminder.org/tools/","Mamlakatlar statistikasi va vaqt bo‘yicha global o‘zgarishlarni grafikda ko‘rish.","data world"],
  ["owid","Our World in Data — Grapher","Our World in Data","https://ourworldindata.org/grapher","Global muammolar bo‘yicha ochiq grafiklar va ma’lumotlar to‘plami.","data visualization"],
  ["earth-timelapse","Google Earth Timelapse","Google Earth","https://earthengine.google.com/timelapse/","Sun’iy yo‘ldosh tasvirlari orqali Yer yuzasidagi ko‘p yillik o‘zgarishlarni kuzatish.","Earth timelapse"],
  ["earth-nullschool","Earth Nullschool","Earth Nullschool","https://earth.nullschool.net/","Shamol, okean oqimlari va atmosfera hodisalarini interaktiv globusda ko‘rish.","weather ocean"],
  ["globalforest","Global Forest Watch Map","Global Forest Watch","https://www.globalforestwatch.org/map/","O‘rmon qoplami va ekologik o‘zgarishlarni geografik ma’lumotlar bilan tahlil qilish.","forest map"],
  ["noaa","NOAA Climate Data Visualizations","NOAA","https://www.noaa.gov/education/resource-collections/data/climate","Iqlim, atmosfera va okean ma’lumotlarini grafik va xaritalarda ko‘rish.","NOAA climate"],
  ["three-examples","Three.js Examples Gallery","Three.js","https://threejs.org/examples/","WebGL va WebGPU asosidagi 3D grafika, animatsiya va compute misollari.","Three.js WebGPU"],
  ["blender-showcase","Blender — 3D Showcase","Blender","https://www.blender.org/features/","3D modellashtirish, animatsiya va vizual effekt imkoniyatlari namoyishlari.","Blender 3D"],
  ["d3-gallery","D3 Gallery","D3.js","https://observablehq.com/@d3/gallery","Interaktiv xarita, grafik va ma’lumot hikoyalari namunalari.","D3 data"],
  ["observable","Observable Notebooks","Observable","https://observablehq.com/","Ma’lumotlar bilan ishlash va interaktiv vizualizatsiyalarni brauzerda o‘rganish.","Observable notebook"],
  ["vega","Vega-Lite Examples","Vega","https://vega.github.io/vega-lite/examples/","Deklarativ grafiklar va ma’lumot vizualizatsiyasi misollari.","Vega graph"],
  ["datawrapper","Datawrapper","Datawrapper","https://www.datawrapper.de/","Ma’lumotlarni xarita, jadval va tushunarli grafiklar ko‘rinishida taqdim etish.","chart data"],
  ["mapchart","MapChart — Interactive Maps","MapChart","https://www.mapchart.net/","Geografik ma’lumotlarni xaritada belgilash va vizual taqdimot tayyorlash.","map geography"],
  ["gltf","Khronos glTF Sample Viewer","Khronos Group","https://github.khronos.org/glTF-Sample-Viewer-Release/","glTF 3D modellarini brauzerda ko‘rish va material ko‘rinishini tekshirish.","glTF PBR"],
  ["sketchfab","Sketchfab — 3D Model Gallery","Sketchfab","https://sketchfab.com/","Brauzerda ko‘rish mumkin bo‘lgan 3D obyektlar va interaktiv modellar.","3D model"],
  ["smithsonian","Smithsonian Open Access","Smithsonian Institution","https://www.si.edu/openaccess","Muzey kolleksiyalaridagi ochiq tasvirlar va 3D obyektlarni ko‘rib chiqish.","museum open access"],
  ["loc-maps","Library of Congress — Maps","Library of Congress","https://www.loc.gov/maps/","Tarixiy xaritalar, geografik hujjatlar va vizual kolleksiyalar katalogi.","maps history"],
  ["arts-culture","Google Arts & Culture Experiments","Google Arts & Culture","https://artsandculture.google.com/experiment","Madaniyat va san’at kolleksiyalarini interaktiv raqamli tajribalar orqali ko‘rish.","arts interactive"],
  ["commons-media","Wikimedia Commons — Featured Media","Wikimedia Commons","https://commons.wikimedia.org/wiki/Commons:Featured_media","Litsenziya va manbasi ko‘rsatilgan ochiq rasm, audio va video namunalar.","commons license"]
];

const makeVideo = ([id,title,publisher,url,summary,tags]) => make("media-video-"+id,title,"video",publisher,url,summary,tags);
const makeAudio = ([id,title,publisher,url,summary,tags]) => make("media-audio-"+id,title,"audio",publisher,url,summary,tags,"Audio seriya");
const makeVisual = ([id,title,publisher,url,summary,tags]) => make("media-visual-"+id,title,"visual",publisher,url,summary,tags,"Interaktiv");

export const mediaItems = [...video.map(makeVideo),...audio.map(makeAudio),...visual.map(makeVisual)];
if (mediaItems.length !== 100) throw new Error("Media katalogi 100 ta materialdan iborat bo‘lishi shart.");
