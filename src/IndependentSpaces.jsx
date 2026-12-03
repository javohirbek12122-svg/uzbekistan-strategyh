import { useMemo, useState } from "react";
import { articleTopics, articles } from "./data/editorial-articles.js";
import { libraryCategories, libraryItems } from "./data/editorial-library.js";
import { mediaFormats, mediaItems } from "./data/editorial-media.js";
import "./independent-spaces.css";

function SpaceHeading({ id, number, label, title, description, count }) {
  return (
    <>
      <div className="space-topline">
        <span>{number} / TALQERIN {label}</span>
        <span>{String(count).padStart(2, "0")} PUBLISHED ITEMS</span>
      </div>
      <div className="space-heading">
        <div>
          <span className="space-kicker">MUSTAQIL BO‘LIM / {label}</span>
          <h1 id={id}>{title}</h1>
        </div>
        <p>{description}</p>
      </div>
    </>
  );
}

function SpaceSearch({ value, onChange, placeholder, label }) {
  return (
    <label className="space-search">
      <span>{label}</span>
      <input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
      />
    </label>
  );
}

function SpaceFilters({ items, value, onChange, label }) {
  return (
    <div className="space-filters" role="group" aria-label={label}>
      {items.map((item) => (
        <button
          type="button"
          key={item.id}
          className={value === item.id ? "is-active" : ""}
          aria-pressed={value === item.id}
          onClick={() => onChange(item.id)}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}

function EmptySpace({ title, description, code }) {
  return (
    <div className="space-empty" role="status">
      <span className="space-empty-code">{code} / 00</span>
      <div className="space-empty-mark" aria-hidden="true">＋</div>
      <h2>{title}</h2>
      <p>{description}</p>
      <span className="space-empty-foot">NASHRGA TAYYOR MATERIALLAR TASDIQDAN SO‘NG JOYLANADI</span>
    </div>
  );
}

export function MediaPage() {
  const [query, setQuery] = useState("");
  const [format, setFormat] = useState("all");
  const filtered = useMemo(() => {
    const term = query.trim().toLocaleLowerCase("uz");
    return mediaItems.filter((item) => {
      const formatMatches = format === "all" || item.format === format;
      const searchText = [item.title, item.summary, item.series, ...(item.tags || [])].join(" ").toLocaleLowerCase("uz");
      return formatMatches && (!term || searchText.includes(term));
    });
  }, [query, format]);

  const filters = [{ id: "all", label: "Barchasi" }, ...mediaFormats.map(({ id, label }) => ({ id, label }))];

  return (
    <main id="main-content" className="editorial-route-main">
      <section className="editorial-page section-wrap" data-space="media" aria-labelledby="media-title">
        <SpaceHeading
          id="media-title"
          number="01"
          label="MEDIA"
          title={<>Tasvir. Ovoz.<br /><em>Harakat.</em></>}
          description="TALQERIN Media — 100 ta saralangan video, podkast va interaktiv vizual resurs. Fayllar original platformada qoladi; bu yerda tavsif, mavzu va manba havolasi beriladi."
          count={filtered.length}
        />
        <div className="space-manifest">
          {mediaFormats.map((item, index) => (
            <article className="space-manifest-card" key={item.id}>
              <span>0{index + 1} / FORMAT</span>
              <h2>{item.label}</h2>
              <p>{item.description}</p>
            </article>
          ))}
        </div>
        <div className="space-toolbar">
          <SpaceSearch value={query} onChange={setQuery} label="MEDIA QIDIRUV" placeholder="Video, audio yoki mavzuni qidiring..." />
          <SpaceFilters items={filters} value={format} onChange={setFormat} label="Media formatini tanlash" />
        </div>
        {filtered.length ? (
          <div className="space-media-grid" aria-live="polite">
            {filtered.map((item) => (
              <article className="space-media-card" key={item.id}>
                <div className="space-media-art"><span>{item.format?.toUpperCase()}</span><b>▶</b></div>
                <div className="space-card-meta"><span>{item.series || "TALQERIN MEDIA"}</span><span>{item.duration || "—"}</span></div>
                <h2>{item.title}</h2>
                <p>{item.summary}</p>
                {item.url && <a href={item.url} target="_blank" rel="noreferrer">Asl materialni ochish ↗</a>}
              </article>
            ))}
          </div>
        ) : (
          <EmptySpace
            code="MEDIA"
            title={query || format !== "all" ? "Mos material topilmadi" : "Birinchi media materiallari tayyorlanmoqda"}
            description={query || format !== "all"
              ? "Qidiruv so‘zini yoki format filtrini o‘zgartirib ko‘ring."
              : "Bu bo‘lim video, audio va vizual materiallar bilan alohida to‘ldiriladi. Hozircha nashr qilingan media mavjud emas."}
          />
        )}
        <div className="space-boundary-note">
          <strong>BO‘LIM CHEGARASI</strong>
          <p>Media sahifasida faqat audiovizual materiallar turadi. Ularning tavsifi va manbasi beriladi; uzun tahliliy matnlar Maqolalar bo‘limiga, kitob va hujjatlar esa Kutubxonaga tegishli.</p>
        </div>
      </section>
    </main>
  );
}

export function ArticlesPage() {
  const [query, setQuery] = useState("");
  const [topic, setTopic] = useState("all");
  const filtered = useMemo(() => {
    const term = query.trim().toLocaleLowerCase("uz");
    return articles.filter((item) => {
      const topicMatches = topic === "all" || item.topic === topic;
      const searchText = [item.title, item.summary, item.author, ...(item.tags || [])].join(" ").toLocaleLowerCase("uz");
      return topicMatches && (!term || searchText.includes(term));
    });
  }, [query, topic]);

  const filters = [{ id: "all", label: "Barchasi" }, ...articleTopics];

  return (
    <main id="main-content" className="editorial-route-main">
      <section className="editorial-page section-wrap" data-space="articles" aria-labelledby="articles-title">
        <SpaceHeading
          id="articles-title"
          number="02"
          label="ARTICLES"
          title={<>Fikr. Tahlil.<br /><em>Mustaqil qarash.</em></>}
          description="TALQERIN Maqolalar — internetdagi ishonchli birlamchi manbalarga tayangan 100 ta o‘zbekcha tahliliy qayd. Har bir yozuvning izohi original, asl maqola yoki hujjat esa mualliflik huquqi saqlangan holda o‘z saytida ochiladi."
          count={filtered.length}
        />
        <div className="space-article-principles">
          <div><span>01</span><strong>Original qayd</strong><p>100 ta qisqa izoh va tahlil o‘zbek tilida qayta yozilgan.</p></div>
          <div><span>02</span><strong>Asl manba</strong><p>Nashriyot yoki ilmiy tashkilotning original sahifasiga havola beriladi.</p></div>
          <div><span>03</span><strong>Ko‘chirma emas</strong><p>Tashqi maqolalarning to‘liq matni nusxalanmaydi va muallifi almashtirilmaydi.</p></div>
        </div>
        <div className="space-toolbar">
          <SpaceSearch value={query} onChange={setQuery} label="MAQOLA QIDIRUV" placeholder="Sarlavha, muallif yoki mavzuni qidiring..." />
          <SpaceFilters items={filters} value={topic} onChange={setTopic} label="Maqola mavzusini tanlash" />
        </div>
        {filtered.length ? (
          <div className="space-article-list" aria-live="polite">
            {filtered.map((item) => (
              <article className="space-article-card" key={item.id}>
                <div className="space-article-meta"><span>{item.topicLabel || "MAQOLA"}</span><span>{item.publishedAt}</span><span>{item.readingTime || "—"} daqiqa</span></div>
                <h2>{item.title}</h2>
                <p>{item.summary}</p>
                <div className="space-article-byline">{item.author} · Asl manba: {item.publisher}</div>
                {item.url && <a href={item.url} target="_blank" rel="noreferrer">Asl manbani o‘qish ↗</a>}
              </article>
            ))}
          </div>
        ) : (
          <EmptySpace
            code="ARTICLES"
            title={query || topic !== "all" ? "Mos maqola topilmadi" : "Birinchi maqolalar tahrir qilinmoqda"}
            description={query || topic !== "all"
              ? "Boshqa qidiruv so‘zi yoki mavzuni tanlang."
              : "Katalogdagi 100 tahliliy qaydning barchasi yuklanishi kerak. Qidiruv yoki filtrni o‘zgartirib ko‘ring."}
          />
        )}
        <div className="space-boundary-note">
          <strong>BO‘LIM CHEGARASI</strong>
          <p>Maqolalar — mustaqil yozma materiallar. Video va audio Media’da, kitoblar, qo‘llanmalar hamda hujjatlar Kutubxonada saqlanadi.</p>
        </div>
      </section>
    </main>
  );
}

function LibraryCard({ item }) {
  return (
    <article className="space-library-card">
      <div className="space-library-card-top"><span>{item.resourceType}</span><span>{item.language}</span></div>
      <div className="space-library-symbol" aria-hidden="true">▤</div>
      <h2>{item.title}</h2>
      <p>{item.description}</p>
      <div className="space-library-meta"><span>{item.publisher}</span><span>{item.level} · {item.access}</span></div>
      <a href={item.url} target="_blank" rel="noreferrer">Asl resursni ochish ↗</a>
    </article>
  );
}

export function LibraryPage() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const filtered = useMemo(() => {
    const term = query.trim().toLocaleLowerCase("uz");
    return libraryItems.filter((item) => {
      const categoryMatches = category === "all" || item.category === category;
      const searchText = [item.title, item.publisher, item.resourceType, item.description, item.level, item.language].join(" ").toLocaleLowerCase("uz");
      return categoryMatches && (!term || searchText.includes(term));
    });
  }, [query, category]);

  const filters = [{ id: "all", label: "Barchasi" }, ...libraryCategories];

  return (
    <main id="main-content" className="editorial-route-main">
      <section className="editorial-page section-wrap" data-space="library" aria-labelledby="library-title">
        <SpaceHeading
          id="library-title"
          number="03"
          label="LIBRARY"
          title={<>Bilim manbalari.<br /><em>Tartibli fond.</em></>}
          description="TALQERIN Kutubxona — kitoblar, rasmiy qo‘llanmalar, tadqiqotlar va hujjatlar katalogi. Media fayllari yoki mualliflik maqolalari bilan aralashtirilmaydi."
          count={filtered.length}
        />
        <div className="space-library-trust">
          <span>CURATED SOURCES / 100</span>
          <p>100 ta resurs 10 yo‘nalishga ajratildi: rasmiy hujjatlar, bepul kurslar, ochiq darsliklar, ilmiy arxivlar va interaktiv o‘quv vositalari. Har bir karta asl nashriyot sahifasiga olib boradi; yopiq yoki pullik fayl nusxalanmagan.</p>
        </div>
        <div className="space-toolbar">
          <SpaceSearch value={query} onChange={setQuery} label="KUTUBXONA QIDIRUV" placeholder="Kitob, qo‘llanma yoki manbani qidiring..." />
          <SpaceFilters items={filters} value={category} onChange={setCategory} label="Kutubxona yo‘nalishini tanlash" />
        </div>
        {filtered.length ? (
          <div className="space-library-grid" aria-live="polite">
            {filtered.map((item) => <LibraryCard item={item} key={item.id} />)}
          </div>
        ) : (
          <EmptySpace
            code="LIBRARY"
            title="Mos manba topilmadi"
            description="Qidiruv so‘zini yoki tanlangan yo‘nalishni o‘zgartirib ko‘ring."
          />
        )}
        <div className="space-boundary-note">
          <strong>BO‘LIM CHEGARASI</strong>
          <p>Kutubxona materiallari kataloglanadi va asl muallif yoki nashriyot manbasiga havola beriladi. Ruxsatsiz kitob yoki pullik material nusxasi joylashtirilmaydi.</p>
        </div>
      </section>
    </main>
  );
}
