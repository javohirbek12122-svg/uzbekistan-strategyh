import { useEffect, useMemo, useState } from "react";
import { articleTopics, articles } from "./data/editorial-articles.js";
import { libraryCategories, libraryItems } from "./data/editorial-library.js";
import { mediaFormats, mediaItems } from "./data/editorial-media.js";
import "./independent-spaces.css";

function useRouteFocus() {
  useEffect(() => {
    document.getElementById("main-content")?.focus({ preventScroll: true });
  }, []);
}

function SpaceHeading({ id, number, label, title, description, count }) {
  return (
    <>
      <div className="space-topline">
        <span>{number} / TALQERIN {label}</span>
        <span>{String(count).padStart(2, "0")} CATALOG RECORDS</span>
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

const PAGE_SIZE = 12;

function ResultsStatus({ shown, total, noun }) {
  return (
    <p className="space-results-count" aria-live="polite">
      Ko‘rsatilmoqda <strong>{shown}</strong> / {total} ta {noun}
    </p>
  );
}

function LoadMore({ shown, total, onClick, noun }) {
  if (shown >= total) return null;
  return (
    <div className="space-load-more">
      <span>{total - shown} ta {noun} qoldi</span>
      <button type="button" onClick={onClick}>
        Yana {Math.min(PAGE_SIZE, total - shown)} ta ko‘rsatish <span aria-hidden="true">↓</span>
      </button>
    </div>
  );
}

function EmptySpace({ title, description, code, onReset }) {
  return (
    <div className="space-empty" role="status">
      <span className="space-empty-code">{code} / 00</span>
      <div className="space-empty-mark" aria-hidden="true">⌕</div>
      <h2>{title}</h2>
      <p>{description}</p>
      <button className="space-reset-button" type="button" onClick={onReset}>Qidiruv va filtrlarni tozalash</button>
    </div>
  );
}

export function MediaPage() {
  useRouteFocus();
  const [query, setQuery] = useState("");
  const [format, setFormat] = useState("all");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const filtered = useMemo(() => {
    const term = query.trim().toLocaleLowerCase("uz");
    return mediaItems.filter((item) => {
      const formatMatches = format === "all" || item.format === format;
      const searchText = [item.title, item.summary, item.series, item.sourceType, ...(item.tags || [])].join(" ").toLocaleLowerCase("uz");
      return formatMatches && (!term || searchText.includes(term));
    });
  }, [query, format]);

  const filters = [{ id: "all", label: "Barchasi" }, ...mediaFormats.map(({ id, label }) => ({ id, label }))];
  const formatCounts = Object.fromEntries(mediaFormats.map((item) => [item.id, mediaItems.filter((entry) => entry.format === item.id).length]));
  const visibleItems = filtered.slice(0, visibleCount);
  const reset = () => { setQuery(""); setFormat("all"); setVisibleCount(PAGE_SIZE); };

  return (
    <main id="main-content" className="editorial-route-main" tabIndex="-1">
      <section className="editorial-page section-wrap" data-space="media" aria-labelledby="media-title">
        <SpaceHeading
          id="media-title"
          number="01"
          label="MEDIA"
          title={<>Tasvir. Ovoz.<br /><em>Harakat.</em></>}
          description="TALQERIN Media — 100 ta saralangan tashqi media va interaktiv manbalar katalogi. Video, podkast va simulyatsiyalar asl platformada ochiladi; TALQERIN bu fayllarni joylashtirmaydi."
          count={mediaItems.length}
        />
        <div className="space-manifest">
          {mediaFormats.map((item, index) => (
            <article className="space-manifest-card" key={item.id}>
              <span>0{index + 1} / FORMAT · {String(formatCounts[item.id]).padStart(2, "0")} TA</span>
              <h2>{item.label}</h2>
              <p>{item.description}</p>
            </article>
          ))}
        </div>
        <div className="space-toolbar">
          <SpaceSearch
            value={query}
            onChange={(value) => { setQuery(value); setVisibleCount(PAGE_SIZE); }}
            label="MEDIA QIDIRUV"
            placeholder="Video, podkast yoki mavzuni qidiring..."
          />
          <SpaceFilters
            items={filters}
            value={format}
            onChange={(value) => { setFormat(value); setVisibleCount(PAGE_SIZE); }}
            label="Media formatini tanlash"
          />
        </div>
        {filtered.length ? (
          <>
            <ResultsStatus shown={visibleItems.length} total={filtered.length} noun="manba" />
            <div className="space-media-grid">
              {visibleItems.map((item) => (
                <article className="space-media-card" key={item.id}>
                  <div className={"space-media-art space-media-art-" + item.format} aria-hidden="true">
                    <span>{item.format.toUpperCase()}</span>
                    <strong>{item.format === "video" ? "VIDEO" : item.format === "audio" ? "AUDIO" : "VISUAL"}</strong>
                    <small>EXTERNAL SOURCE</small>
                  </div>
                  <div className="space-card-meta"><span>{item.series || "TALQERIN MEDIA"}</span><span>{item.duration || "—"}</span></div>
                  <h2>{item.title}</h2>
                  <p>{item.summary}</p>
                  <span className="space-media-source-type">{item.sourceType}</span>
                  {item.url && (
                    <a href={item.url} target="_blank" rel="noopener noreferrer" aria-label={item.title + " — asl tashqi manbani yangi oynada ochish"}>
                      Asl manbani ochish <span aria-hidden="true">↗</span>
                    </a>
                  )}
                </article>
              ))}
            </div>
            <LoadMore
              shown={visibleItems.length}
              total={filtered.length}
              noun="manba"
              onClick={() => setVisibleCount((current) => Math.min(current + PAGE_SIZE, filtered.length))}
            />
          </>
        ) : (
          <EmptySpace
            code="MEDIA"
            title="Mos media manbasi topilmadi"
            description="Qidiruv so‘zini yoki tanlangan formatni o‘zgartirib ko‘ring."
            onReset={reset}
          />
        )}
        <div className="space-boundary-note">
          <strong>BO‘LIM CHEGARASI</strong>
          <p>Bu sahifa ichki video player emas, saralangan manbalar katalogidir. Tashqi media asl platformada ochiladi; maqolalar Maqolalar bo‘limida, kitob va hujjatlar esa Kutubxonada joylashadi.</p>
        </div>
      </section>
    </main>
  );
}

export function ArticlesPage() {
  useRouteFocus();
  const [query, setQuery] = useState("");
  const [topic, setTopic] = useState("all");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const filtered = useMemo(() => {
    const term = query.trim().toLocaleLowerCase("uz");
    return articles.filter((item) => {
      const topicMatches = topic === "all" || item.topic === topic;
      const searchText = [item.title, item.summary, item.author, item.publisher, ...(item.tags || [])].join(" ").toLocaleLowerCase("uz");
      return topicMatches && (!term || searchText.includes(term));
    });
  }, [query, topic]);

  const filters = [{ id: "all", label: "Barchasi" }, ...articleTopics];
  const visibleItems = filtered.slice(0, visibleCount);
  const reset = () => { setQuery(""); setTopic("all"); setVisibleCount(PAGE_SIZE); };

  return (
    <main id="main-content" className="editorial-route-main" tabIndex="-1">
      <section className="editorial-page section-wrap" data-space="articles" aria-labelledby="articles-title">
        <SpaceHeading
          id="articles-title"
          number="02"
          label="ARTICLES"
          title={<>Fikr. Tahlil.<br /><em>Mustaqil qarash.</em></>}
          description="TALQERIN Maqolalar — ishonchli birlamchi manbalarga tayangan 100 ta o‘zbekcha tahliliy qayd. Izohlar original; asl maqola yoki hujjat mualliflik huquqi saqlangan holda nashriyot saytida ochiladi."
          count={articles.length}
        />
        <div className="space-article-principles">
          <div><span>01</span><strong>Original qayd</strong><p>Qisqa izoh va tahlillar TALQERIN tomonidan o‘zbek tilida yozilgan.</p></div>
          <div><span>02</span><strong>Asl manba</strong><p>Nashriyot yoki ilmiy tashkilot sahifasiga to‘g‘ridan-to‘g‘ri havola beriladi.</p></div>
          <div><span>03</span><strong>Ko‘chirma emas</strong><p>Tashqi maqolalarning to‘liq matni nusxalanmaydi va muallifi almashtirilmaydi.</p></div>
        </div>
        <div className="space-toolbar">
          <SpaceSearch
            value={query}
            onChange={(value) => { setQuery(value); setVisibleCount(PAGE_SIZE); }}
            label="MAQOLA QIDIRUV"
            placeholder="Sarlavha, muallif, nashriyot yoki mavzuni qidiring..."
          />
          <SpaceFilters
            items={filters}
            value={topic}
            onChange={(value) => { setTopic(value); setVisibleCount(PAGE_SIZE); }}
            label="Maqola mavzusini tanlash"
          />
        </div>
        {filtered.length ? (
          <>
            <ResultsStatus shown={visibleItems.length} total={filtered.length} noun="qayd" />
            <div className="space-article-list">
              {visibleItems.map((item) => (
                <article className="space-article-card" key={item.id}>
                  <div className="space-article-meta"><span>{item.topicLabel || "MAQOLA"}</span><span>{item.publishedAt}</span><span>{item.readingTime || "—"} daqiqa</span></div>
                  <h2>{item.title}</h2>
                  <p>{item.summary}</p>
                  <div className="space-article-byline">{item.author} · Asl manba: {item.publisher}</div>
                  {item.url && <a href={item.url} target="_blank" rel="noopener noreferrer">Asl manbani o‘qish <span aria-hidden="true">↗</span></a>}
                </article>
              ))}
            </div>
            <LoadMore
              shown={visibleItems.length}
              total={filtered.length}
              noun="qayd"
              onClick={() => setVisibleCount((current) => Math.min(current + PAGE_SIZE, filtered.length))}
            />
          </>
        ) : (
          <EmptySpace
            code="ARTICLES"
            title="Mos qayd topilmadi"
            description="Boshqa qidiruv so‘zi yoki mavzuni tanlang."
            onReset={reset}
          />
        )}
        <div className="space-boundary-note">
          <strong>BO‘LIM CHEGARASI</strong>
          <p>Maqolalar — original qisqa tahliliy qaydlar. Video va audio Media’da, kitoblar, qo‘llanmalar hamda hujjatlar Kutubxonada saqlanadi.</p>
        </div>
      </section>
    </main>
  );
}

function LibraryCard({ item }) {
  const categoryLabel = libraryCategories.find((category) => category.id === item.category)?.label || item.category;
  return (
    <article className="space-library-card">
      <div className="space-library-card-top"><span>{categoryLabel}</span><span>{item.language} · {item.resourceType}</span></div>
      <div className="space-library-symbol" aria-hidden="true">▤</div>
      <h2>{item.title}</h2>
      <p>{item.description}</p>
      <div className="space-library-meta"><span>{item.publisher}</span><span>{item.resourceType} · {item.level}</span></div>
      <a href={item.url} target="_blank" rel="noopener noreferrer" aria-label={item.title + " — asl resursni yangi oynada ochish"}>
        Asl resursni ochish <span aria-hidden="true">↗</span>
      </a>
    </article>
  );
}

export function LibraryPage() {
  useRouteFocus();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const filtered = useMemo(() => {
    const term = query.trim().toLocaleLowerCase("uz");
    return libraryItems.filter((item) => {
      const categoryMatches = category === "all" || item.category === category;
      const searchText = [item.title, item.publisher, item.resourceType, item.description, item.level, item.language, item.category].join(" ").toLocaleLowerCase("uz");
      return categoryMatches && (!term || searchText.includes(term));
    });
  }, [query, category]);

  const filters = [{ id: "all", label: "Barchasi" }, ...libraryCategories];
  const visibleItems = filtered.slice(0, visibleCount);
  const reset = () => { setQuery(""); setCategory("all"); setVisibleCount(PAGE_SIZE); };

  return (
    <main id="main-content" className="editorial-route-main" tabIndex="-1">
      <section className="editorial-page section-wrap" data-space="library" aria-labelledby="library-title">
        <SpaceHeading
          id="library-title"
          number="03"
          label="LIBRARY"
          title={<>Bilim manbalari.<br /><em>Tartibli fond.</em></>}
          description="TALQERIN Kutubxona — kitoblar, rasmiy qo‘llanmalar, tadqiqotlar va hujjatlar katalogi. Har bir yozuv asl nashriyot sahifasiga bog‘langan."
          count={libraryItems.length}
        />
        <div className="space-library-trust">
          <span>CURATED SOURCES / 100</span>
          <p>100 ta resurs 10 yo‘nalishga ajratildi: rasmiy hujjatlar, bepul kurslar, ochiq darsliklar, ilmiy arxivlar va interaktiv o‘quv vositalari. “Havola ochiq” asl sahifaga havola borligini bildiradi; barcha xizmat va materiallarning bepul ekanini kafolatlamaydi.</p>
        </div>
        <div className="space-toolbar">
          <SpaceSearch
            value={query}
            onChange={(value) => { setQuery(value); setVisibleCount(PAGE_SIZE); }}
            label="KUTUBXONA QIDIRUV"
            placeholder="Kitob, qo‘llanma, nashriyot yoki mavzuni qidiring..."
          />
          <SpaceFilters
            items={filters}
            value={category}
            onChange={(value) => { setCategory(value); setVisibleCount(PAGE_SIZE); }}
            label="Kutubxona yo‘nalishini tanlash"
          />
        </div>
        {filtered.length ? (
          <>
            <ResultsStatus shown={visibleItems.length} total={filtered.length} noun="resurs" />
            <div className="space-library-grid">
              {visibleItems.map((item) => <LibraryCard item={item} key={item.id} />)}
            </div>
            <LoadMore
              shown={visibleItems.length}
              total={filtered.length}
              noun="resurs"
              onClick={() => setVisibleCount((current) => Math.min(current + PAGE_SIZE, filtered.length))}
            />
          </>
        ) : (
          <EmptySpace
            code="LIBRARY"
            title="Mos manba topilmadi"
            description="Qidiruv so‘zini yoki tanlangan yo‘nalishni o‘zgartirib ko‘ring."
            onReset={reset}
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
