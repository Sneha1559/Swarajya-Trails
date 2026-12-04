
import { useState, useEffect, useRef } from "react";
import { BrowserRouter, Routes, Route, NavLink, Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import {
  Mountain, Map, BookOpen, Sparkles, ArrowRight, ArrowUpRight,
  MapPin, CalendarDays, Compass, Menu, X, Send,
  LoaderCircle, ScrollText, GitCompareArrows, AlertCircle, Landmark, Search,
  Plus, Check, Trash2, ArrowLeft, Route as RouteIcon, Printer, Utensils
} from "lucide-react";
import "./App.css";
import maharashtraOutline from "./assets/maharashtra-outline.svg";

const API = "http://127.0.0.1:8000";
const ATLAS_BOUNDS = {
  west: 72.6546083841,
  east: 80.8983569088,
  south: 15.6061250884,
  north: 22.0338092523
};

// Real photographs of Maharashtra forts from Wikimedia Commons.
const forts = [
  {
    slug: "raigad",
    region: "Raigad",
    coordinates: [18.234, 73.444],
    atlasOffset: [2.4, 8.9],
    name: "Raigad Fort",
    place: "Raigad district",
    category: "Capital of Swarajya",
    difficulty: "Moderate",
    description: "The historic capital associated with Chhatrapati Shivaji Maharaj.",
    image: "https://commons.wikimedia.org/wiki/Special:FilePath/Raigad%20Fort%2C%20Maharashtra%20%282018%29.jpg?width=1000"
  },
  {
    slug: "sinhagad",
    region: "Pune",
    coordinates: [18.366, 73.755],
    atlasOffset: [9.7, -7.1],
    name: "Sinhagad Fort",
    place: "Near Pune",
    category: "Battle of Sinhagad",
    difficulty: "Moderate",
    description: "A celebrated hill fort associated with Tanaji Malusare.",
    image: "https://commons.wikimedia.org/wiki/Special:FilePath/Sinhagad%20Fort%20%2847642%29.jpg?width=1000"
  },
  {
    slug: "pratapgad",
    region: "Satara",
    coordinates: [17.936, 73.580],
    atlasOffset: [-2.2, 14.2],
    name: "Pratapgad Fort",
    place: "Satara district",
    category: "Maratha history",
    difficulty: "Moderate",
    description: "A historic fort near Mahabaleshwar, known for the encounter of 1659.",
    image: "https://commons.wikimedia.org/wiki/Special:FilePath/Pratapgad%20fort%20in%20Maharashtra.jpg?width=1000"
  },
  {
    slug: "torna",
    region: "Pune",
    coordinates: [18.276, 73.621],
    atlasOffset: [1.3, -8.5],
    name: "Torna Fort",
    place: "Pune district",
    category: "Mountain adventure",
    difficulty: "Difficult",
    description: "A prominent Sahyadri fort associated with Shivaji Maharaj's early conquests.",
    image: "https://commons.wikimedia.org/wiki/Special:FilePath/A%20view%20of%20fort%20torna%20in%20monsoon.jpg?width=1000"
  },
  {
    slug: "shivneri",
    region: "Pune",
    coordinates: [19.209, 73.875],
    atlasOffset: [2.2, -3.9],
    name: "Shivneri Fort",
    place: "Junnar, Pune district",
    category: "Birthplace of Shivaji Maharaj",
    difficulty: "Moderate",
    description: "A hill fort near Junnar, celebrated as the birthplace of Chhatrapati Shivaji Maharaj.",
    image: "https://commons.wikimedia.org/wiki/Special:FilePath/Shivneri_Fort.jpg?width=1000"
  },
  {
    slug: "rajgad",
    region: "Pune",
    coordinates: [18.247, 73.682],
    atlasOffset: [7, 4],
    name: "Rajgad Fort",
    place: "Pune district",
    category: "First capital of Swarajya",
    difficulty: "Difficult",
    description: "A vast hill fort that served as an early capital of the Maratha kingdom.",
    image: "https://commons.wikimedia.org/wiki/Special:FilePath/Rajgad_Fort.jpg?width=1000"
  },
  {
    slug: "lohagad",
    region: "Pune",
    coordinates: [18.710, 73.480],
    atlasOffset: [-4, -8],
    name: "Lohagad Fort",
    place: "Lonavala, Pune district",
    category: "The Vinchu Kata ridge",
    difficulty: "Moderate",
    description: "A popular Sahyadri fort known for its long ridge and sweeping views near Lonavala.",
    image: "https://commons.wikimedia.org/wiki/Special:FilePath/Lohagad_Fort_Vinchu_Kata_6.jpg?width=1000"
  },
  {
    slug: "panhala",
    region: "Kolhapur",
    coordinates: [16.812, 74.113],
    name: "Panhala Fort",
    place: "Kolhapur district",
    category: "Fortress above Kolhapur",
    difficulty: "Moderate",
    description: "A historic hilltop stronghold with commanding views over the Kolhapur region.",
    image: "https://commons.wikimedia.org/wiki/Special:FilePath/Hill_fort_of_Panhala.jpg?width=1000"
  },
  {
    slug: "sindhudurg",
    region: "Sindhudurg",
    coordinates: [16.040, 73.460],
    name: "Sindhudurg Fort",
    place: "Malvan, Sindhudurg district",
    category: "Island sea fort",
    difficulty: "Easy",
    description: "A sea fort built on an island off Malvan, surrounded by the Arabian Sea.",
    image: "https://commons.wikimedia.org/wiki/Special:FilePath/Sindhudurg_Fort%2C_Back_Wall.jpg?width=1000"
  },
  {
    slug: "daulatabad",
    region: "Chhatrapati Sambhajinagar",
    coordinates: [19.940, 75.220],
    name: "Daulatabad Fort",
    place: "Chhatrapati Sambhajinagar district",
    category: "Hilltop citadel",
    difficulty: "Moderate",
    description: "A formidable hill fort known for its steep approach and layered defensive works.",
    image: "https://commons.wikimedia.org/wiki/Special:FilePath/Daulatabad_Fort_vrvbajel0924_%28388%29.jpg?width=1000"
  },
  {
    slug: "salher",
    region: "Nashik",
    coordinates: [20.720, 73.930],
    name: "Salher Fort",
    place: "Nashik district",
    category: "High Sahyadri summit",
    difficulty: "Difficult",
    description: "A high mountain fort in the Baglan range, reached by a demanding Sahyadri trek.",
    image: "https://commons.wikimedia.org/wiki/Special:FilePath/Salher_Fort.jpg?width=1000"
  },
  {
    slug: "murud-janjira",
    region: "Raigad",
    coordinates: [18.300, 72.970],
    name: "Murud-Janjira Fort",
    place: "Murud, Raigad district",
    category: "Island fortress",
    difficulty: "Easy",
    description: "A celebrated island fortress reached by boat from the coast near Murud.",
    image: "https://commons.wikimedia.org/wiki/Special:FilePath/Murud-Janjira_Fort%2C_Raigad%2C_India.jpg?width=1000"
  }
];

const fortRegions = [...new Set(forts.map(fort => fort.region))].sort();
const heroImage = forts[0].image;
const TRAIL_STORAGE_KEY = "swarajya_trail_forts";

function getAtlasPosition(fort) {
  const [latitude, longitude] = fort.coordinates;
  const actualX = ((longitude - ATLAS_BOUNDS.west) / (ATLAS_BOUNDS.east - ATLAS_BOUNDS.west)) * 100;
  const actualY = ((ATLAS_BOUNDS.north - latitude) / (ATLAS_BOUNDS.north - ATLAS_BOUNDS.south)) * 100;
  const [offsetX, offsetY] = fort.atlasOffset || [0, 0];
  return {
    x: actualX + offsetX,
    y: actualY + offsetY,
    actualX,
    actualY
  };
}

// One browser session is shared by itinerary generation and Shivdoot chat.
function getSessionId() {
  let sessionId = localStorage.getItem("swarajya_session_id");

  if (!sessionId) {
    sessionId = typeof crypto !== "undefined" && crypto.randomUUID
      ? crypto.randomUUID()
      : `swarajya-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    localStorage.setItem("swarajya_session_id", sessionId);
  }

  return sessionId;
}

async function postData(path, body) {
  const needsSession = path === "/chat" || path === "/plan-itinerary";
  const payload = needsSession
    ? { ...body, session_id: getSessionId() }
    : body;

  const response = await fetch(`${API}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      typeof data.detail === "string"
        ? data.detail
        : "The request could not be completed."
    );
  }

  return data;
}

function getText(data, keys) {
  for (const key of keys) {
    if (data?.[key] !== undefined && data[key] !== null) {
      return typeof data[key] === "string"
        ? data[key]
        : JSON.stringify(data[key], null, 2);
    }
  }
  return typeof data === "string" ? data : JSON.stringify(data, null, 2);
}

function getSavedTrail() {
  const slugs = (localStorage.getItem(TRAIL_STORAGE_KEY) || "").split(",").filter(Boolean);
  return slugs.filter(slug => forts.some(fort => fort.slug === slug));
}

function FortAtlas({ items = forts, selectedSlug, onSelect, compact = false }) {
  const selectedFort = items.find(fort => fort.slug === selectedSlug) || items[0];

  return (
    <aside className={`fort-atlas${compact ? " fort-atlas-compact" : ""}`}>
      <div className="atlas-heading">
        <div>
          <span className="eyebrow">THE SAHYADRI RANGE</span>
          <h3>Field atlas</h3>
        </div>
        <Map size={19} />
      </div>
      <div className="atlas-map" role="group" aria-label="Map of Maharashtra with approximate fort locations">
        <div className="atlas-geography">
          <img className="atlas-land" src={maharashtraOutline} alt="" />
          <svg className="atlas-leaders" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            {items.filter(fort => fort.atlasOffset).map(fort => {
              const position = getAtlasPosition(fort);
              return (
                <g key={fort.slug}>
                  <line x1={position.actualX} y1={position.actualY} x2={position.x} y2={position.y} />
                  <circle cx={position.actualX} cy={position.actualY} r=".7" />
                </g>
              );
            })}
          </svg>
          {items.map((fort, index) => {
            const position = getAtlasPosition(fort);
            return (
              <button
                type="button"
                className={`atlas-pin difficulty-${fort.difficulty.toLowerCase()}${selectedFort?.slug === fort.slug ? " selected" : ""}`}
                key={fort.slug}
                style={{ left: `${position.x}%`, top: `${position.y}%` }}
                onClick={() => onSelect?.(fort)}
                aria-label={`Select ${fort.name} on the map`}
                aria-pressed={selectedFort?.slug === fort.slug}
                title={fort.name}
              >
                <span>{String(index + 1).padStart(2, "0")}</span>
              </button>
            );
          })}
        </div>
        {selectedFort && (
          <Link className="atlas-selection" to={`/forts/${selectedFort.slug}`}>
            <img src={selectedFort.image} alt="" loading="lazy" />
            <span><small>SELECTED TRAIL</small><b>{selectedFort.name}</b></span>
            <ArrowUpRight size={16} />
          </Link>
        )}
        {!items.length && <p className="atlas-empty">No forts match these filters.</p>}
      </div>
      <p className="atlas-disclaimer">
        Fort locations are approximate, not for navigation. Boundary data:{" "}
        <a href="https://projects.datameet.org/maps/states/" target="_blank" rel="noreferrer">DataMeet India (CC BY 2.5 IN)</a>.
      </p>
    </aside>
  );
}

function Header() {
  const [open, setOpen] = useState(false);
  const links = [
    ["/", "Home"],
    ["/forts", "Explore Forts"],
    ["/history", "शिवदूत"],
    ["/itinerary", "Itinerary"],
    ["/stories", "Stories"],
    ["/compare", "Compare Forts"]
  ];

  return (
    <header className="site-header">
      <div className="nav-inner">
        <Link className="brand" to="/" onClick={() => setOpen(false)}>
          <span className="brand-mark"><Mountain size={25} /></span>
          <span>Swarajya <b>Trails</b></span>
        </Link>
        <button className="mobile-menu" onClick={() => setOpen(!open)} aria-label="Toggle navigation">
          {open ? <X /> : <Menu />}
        </button>
        <nav className={open ? "nav-links nav-open" : "nav-links"}>
          {links.map(([path, label]) => (
            <NavLink end={path === "/"} key={path} to={path} onClick={() => setOpen(false)}>
              {label}
            </NavLink>
          ))}
        </nav>
        <Link className="nav-cta" to="/forts">Begin Exploring <ArrowUpRight size={16} /></Link>
      </div>
    </header>
  );
}

function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-main">
        <div className="footer-about">
          <Link className="brand footer-brand" to="/">
            <span className="brand-mark"><Mountain size={25} /></span>
            <span>Swarajya <b>Trails</b></span>
          </Link>
          <p>Discover Maharashtra's forts, uncover their stories and plan a journey through Maratha heritage.</p>
          <span className="footer-location"><MapPin size={16} /> Maharashtra, India</span>
        </div>
        <div className="footer-column">
          <h3>Explore</h3>
          <Link to="/forts">Explore Forts</Link>
          <Link to="/itinerary">Plan a Journey</Link>
          <Link to="/compare">Compare Forts</Link>
        </div>
        <div className="footer-column">
          <h3>Discover History</h3>
          <Link to="/history">Ask शिवदूत</Link>
          <Link to="/stories">Historical Stories</Link>
          <Link to="/">Home</Link>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} Swarajya Trails</span>
        <span>Rooted in history. Made for explorers.</span>
        <a href="#top">Back to top <ArrowUpRight size={15} /></a>
      </div>
    </footer>
  );
}

function PageHeading({ eyebrow, title, accent, description }) {
  return (
    <div className="page-heading">
      <span className="eyebrow"><Sparkles size={15} /> {eyebrow}</span>
      <h1>{title} <span>{accent}</span></h1>
      <p>{description}</p>
    </div>
  );
}

function Message({ error }) {
  if (!error) return null;
  return <div className="error-message" role="alert"><AlertCircle size={19} /><span>{error}</span></div>;
}

function ResultPanel({ title, subtitle, icon: Icon = Sparkles, children }) {
  return (
    <section className="panel result-panel">
      <div className="panel-heading">
        <span className="icon-tile"><Icon size={21} /></span>
        <div><h2>{title}</h2><p>{subtitle}</p></div>
      </div>
      {children}
    </section>
  );
}

function EmptyState({ title, text }) {
  return <div className="empty-state"><span><Mountain size={27} /></span><h3>{title}</h3><p>{text}</p></div>;
}

function LoadingState({ text }) {
  return <div className="loading-state"><LoaderCircle className="spin" size={25} /><p>{text}</p></div>;
}

function stripMarkdown(line) {
  return line
    .replace(/^\s{0,3}#{1,6}\s*/, "")
    .replace(/\*\*|__|~~|`/g, "")
    .replace(/^\s*[-*•]\s*/, "")
    .trim();
}

function renderInlineMarkdown(text) {
  const parts = text.split(/(\*\*[^*]+\*\*|__[^_]+__|\*[^*]+\*|_[^_]+_|`[^`]+`)/g);

  return parts.map((part, index) => {
    if ((part.startsWith("**") && part.endsWith("**")) || (part.startsWith("__") && part.endsWith("__"))) {
      return <strong key={index}>{part.slice(2, -2)}</strong>;
    }
    if ((part.startsWith("*") && part.endsWith("*")) || (part.startsWith("_") && part.endsWith("_"))) {
      return <em key={index}>{part.slice(1, -1)}</em>;
    }
    if (part.startsWith("`") && part.endsWith("`")) {
      return <code key={index}>{part.slice(1, -1)}</code>;
    }

    return part.replace(/([*_`])(?=\s|$)/g, "").replace(/(^|\s)[*_`](?=\S)/g, "$1");
  });
}

function parseActivityLine(line) {
  const content = line.replace(/^\s*[-*•]\s*/, "").trim();
  const plainContent = stripMarkdown(content);
  const timedActivity = plainContent.match(
    /^(\d{1,2}(?::[0-5]\d)?\s*(?:a\.?m\.?|p\.?m\.?)?)(?:\s*[-–—|]\s*|\s*:\s+)(.+)$/i
  );

  return timedActivity
    ? { time: timedActivity[1].trim(), text: content.replace(timedActivity[1], "").replace(/^\s*[-–—|:]\s*/, "").trim() }
    : { time: "", text: content };
}

function parseItinerary(text) {
  const summary = [];
  const sections = [];
  let currentSection = null;

  text.split(/\r?\n/).forEach(rawLine => {
    const line = rawLine.trim();
    if (!line || /^(?:-{2,}|_{2,}|\*{2,})$/.test(line) || /^```/.test(line)) return;

    const heading = line.match(/^(#{1,6})\s*(.*?)\s*#*$/);
    const headingLevel = heading?.[1].length;
    const content = heading ? heading[2].trim() : line;
    const plainContent = stripMarkdown(content);
    const isDay = /^day\s*(?:0?\d+|one|two|three|four|five|six|seven|eight|nine|ten)\b/i.test(plainContent);

    if (isDay) {
      currentSection = { title: content, items: [] };
      sections.push(currentSection);
    } else if (!currentSection) {
      summary.push(content);
    } else if (heading || /^(?:early\s+morning|morning|late morning|afternoon|evening|night)\s*(?:[-:–—]|$)/i.test(plainContent)) {
      currentSection.items.push({ type: "heading", text: content, level: headingLevel || 3 });
    } else {
      currentSection.items.push({ type: "activity", ...parseActivityLine(line) });
    }
  });

  if (!sections.length && summary.length) {
    sections.push({
      title: "Your Heritage Journey",
      items: summary.map(line => ({ type: "activity", ...parseActivityLine(line) }))
    });
    summary.length = 0;
  }

  return { summary, sections };
}

function getActivityIcon(text) {
  if (/\b(food|breakfast|lunch|dinner|meal|tea)\b/i.test(text)) return Utensils;
  if (/\b(fort|temple|heritage|museum|palace|explore|visit)\b/i.test(text)) return Landmark;
  if (/\b(travel|drive|depart|return|reach|route|walk|trek)\b/i.test(text)) return MapPin;
  return Compass;
}

function FortCard({ fort, directory = false }) {
  if (directory) {
    return (
      <article className="directory-card">
        <Link to={`/forts/${fort.slug}`} aria-label={`Open field journal for ${fort.name}`}>
          <div className="directory-image">
            <img src={fort.image} alt={`${fort.name}, Maharashtra`} loading="lazy" />
            <span className="image-location"><MapPin size={13} /> {fort.place}</span>
          </div>
          <div className="directory-copy">
            <span className="eyebrow">{fort.category}</span>
            <h3>{fort.name}</h3>
            <p>{fort.description}</p>
            <span className={`pill difficulty-pill difficulty-${fort.difficulty.toLowerCase()}`}>{fort.difficulty} trek</span>
            <span className="directory-open">Open field journal <ArrowUpRight size={15} /></span>
          </div>
        </Link>
      </article>
    );
  }

  return (
    <Link className="fort-card" to={`/forts/${fort.slug}`} key={fort.name}>
      <img src={fort.image} alt={`${fort.name}, Maharashtra`} loading="lazy" />
      <div className="fort-card-overlay" />
      <div className="fort-card-copy">
        <span className="fort-category">{fort.category}</span>
        <h3>{fort.name}</h3>
        <p><MapPin size={14} /> {fort.place}</p>
        <span className={`fort-difficulty difficulty-${fort.difficulty.toLowerCase()}`}>{fort.difficulty} trek</span>
      </div>
    </Link>
  );
}

function Home() {
  const navigate = useNavigate();

  return (
    <>
      <section className="hero">
        <img className="hero-image" src={heroImage} alt="Raigad Fort, Maharashtra" />
        <div className="hero-shade" />
        <div className="hero-content">
          <span className="hero-eyebrow">THE LAND OF CHHATRAPATI SHIVAJI MAHARAJ</span>
          <h1>Walk Through<br /><span>Maratha History.</span></h1>
          <p>Explore Maharashtra's legendary forts, uncover the stories of Swarajya and plan your own heritage journey with AI.</p>
          <div className="hero-actions">
            <button className="button button-gold" onClick={() => navigate("/forts")}>
              <Compass size={19} /> Explore Forts <ArrowRight size={18} />
            </button>
            <button className="button button-outline-light" onClick={() => navigate("/history")}>
              <BookOpen size={19} /> Ask शिवदूत
            </button>
          </div>
          <div className="hero-highlights" aria-label="Explore Swarajya Trails">
            <span><Mountain size={17} /><b>Fort trails</b><small>Find your next climb</small></span>
            <span><BookOpen size={17} /><b>Living history</b><small>Stories behind the stones</small></span>
            <span><Map size={17} /><b>Trip planning</b><small>Make the journey yours</small></span>
          </div>
        </div>
        <div className="hero-caption"><span /> RAIGAD FORT · MAHARASHTRA</div>
        <div className="hero-quote">Every stone holds<br />a story of Swarajya.</div>
      </section>

      <section className="intro-section section-wrap">
        <div className="intro-art">
          <img src={forts[1].image} alt="Sinhagad Fort in the Sahyadri mountains" loading="lazy" />
          <div className="art-label"><Landmark size={18} /> THE SAHYADRI LEGACY</div>
        </div>
        <div className="intro-copy">
          <span className="eyebrow">MORE THAN DESTINATIONS</span>
          <h2>Discover the legacy<br />behind every fort.</h2>
          <p>From stone gateways and mountain strongholds to the stories of Maratha courage, explore Maharashtra's heritage with a little help from AI.</p>
          <Link className="text-link" to="/history">Discover the history <ArrowRight size={17} /></Link>
        </div>
      </section>

      <section className="features-section section-wrap">
        <div className="section-title-row">
          <div><span className="eyebrow">YOUR HERITAGE COMPANION</span><h2>Explore. Learn. Experience.</h2></div>
        </div>
        <div className="feature-grid">
          {[
            { icon: Mountain, title: "Explore Forts", text: "Discover forts by region, history and trekking difficulty.", link: "/forts", cta: "Discover forts" },
            { icon: Map, title: "Plan Itinerary", text: "Build a personalised travel plan for your next adventure.", link: "/itinerary", cta: "Plan your trip" },
            { icon: BookOpen, title: "Ask शिवदूत", text: "Ask questions and explore Maharashtra's historic past.", link: "/history", cta: "Ask history" },
            { icon: ScrollText, title: "Historic Stories", text: "Explore stories and events linked to legendary forts.", link: "/stories", cta: "Read stories" }
          ].map(({ icon: Icon, title, text, link, cta }) => (
            <Link className="feature-card" to={link} key={title}>
              <span className="feature-icon"><Icon size={26} /></span>
              <h3>{title}</h3><p>{text}</p>
              <span className="feature-link">{cta} <ArrowRight size={16} /></span>
            </Link>
          ))}
        </div>
      </section>

      <section className="featured-section section-wrap">
        <div className="section-title-row">
          <div><span className="eyebrow">FORTS OF SWARAJYA</span><h2>Explore these legends</h2><p>Discover four remarkable forts of Maharashtra.</p></div>
          <Link className="text-link" to="/forts">Explore all <ArrowRight size={17} /></Link>
        </div>
        <div className="fort-card-grid">
          {forts.slice(0, 4).map(fort => <FortCard fort={fort} key={fort.name} />)}
        </div>
      </section>

      <section className="trail-steps section-wrap">
        <div className="trail-steps-heading">
          <span className="eyebrow">YOUR NEXT CHAPTER</span>
          <h2>One trail. <span>Many ways to explore.</span></h2>
          <p>Start with a fort, follow a story, and shape a journey that feels like yours.</p>
        </div>
        <div className="trail-steps-grid">
          {[
            { number: "01", icon: Mountain, title: "Choose a fort", text: "Browse the Sahyadri's storied hill forts." },
            { number: "02", icon: BookOpen, title: "Uncover its story", text: "Meet the people and moments behind the place." },
            { number: "03", icon: Map, title: "Plan your route", text: "Turn inspiration into a practical itinerary." },
            { number: "04", icon: Compass, title: "Take the trail", text: "Set out ready to experience Maharashtra." }
          ].map(({ number, icon: Icon, title, text }) => (
            <article className="trail-step" key={number}>
              <span className="trail-step-number">{number}</span>
              <span className="trail-step-icon"><Icon size={20} /></span>
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="closing-banner section-wrap">
        <div><span className="eyebrow">YOUR NEXT CHAPTER BEGINS HERE</span><h2>Let the trails of Maharashtra lead you into history.</h2></div>
        <Link className="button button-gold" to="/itinerary">Plan your journey <ArrowRight size={17} /></Link>
      </section>
    </>
  );
}

function cleanRecommendationCell(value = "") {
  return String(value)
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/\*\*/g, "")
    .replace(/__/g, "")
    .replace(/`/g, "")
    .trim();
}

function parseFortRecommendations(text = "") {
  const lines = String(text)
    .replace(/\r/g, "")
    .split("\n")
    .map(line => line.trim())
    .filter(Boolean);

  let headers = [];
  const cards = [];
  const introduction = [];

  lines.forEach(line => {
    if (!line.includes("|")) {
      introduction.push(cleanRecommendationCell(line));
      return;
    }

    let cells = line.split("|").map(cell => cell.trim());

    if (!cells[0]) cells.shift();
    if (!cells[cells.length - 1]) cells.pop();

    if (cells.length < 2) return;

    // Ignore Markdown table separator rows.
    if (cells.every(cell => /^:?-+:?$/.test(cell))) return;

    if (
      headers.length === 0 &&
      /^(fort|name|destination)$/i.test(cleanRecommendationCell(cells[0]))
    ) {
      headers = cells.map(cleanRecommendationCell);
      return;
    }

    if (headers.length === 0) {
      headers = cells.map((_, index) => `Detail ${index + 1}`);
    }

    const card = {};

    headers.forEach((header, index) => {
      card[header] = cleanRecommendationCell(cells[index] || "");
    });

    if (Object.values(card).some(value => value.trim())) {
      cards.push(card);
    }
  });

  return {
    cards,
    introduction: introduction
      .filter(Boolean)
      .join("\n\n")
  };
}

function formatRecommendationLabel(label = "") {
  return label
    .replace(/\([^)]*\)/g, "")
    .replace(/&/g, "and")
    .trim()
    .replace(/:$/, "");
}

function FortRecommendationResults({ text }) {
  const parsed = parseFortRecommendations(text);

  if (parsed.cards.length > 0) {
    const headers = Object.keys(parsed.cards[0]);
    const nameHeader = headers.find(header => /^(fort|fort name|name|destination)$/i.test(header.trim())) || headers[0];

    return (
      <div className="fort-recommendation-results">
        {parsed.introduction && (
          <p className="recommendation-intro-text">{renderInlineMarkdown(parsed.introduction)}</p>
        )}
        <div className="fort-recommendation-grid">
          {parsed.cards.map((card, index) => {
            const fortName = card[nameHeader] || `Recommendation ${index + 1}`;
            const details = Object.entries(card).filter(([label, value]) => label !== nameHeader && value);

            return (
              <article className="fort-recommendation-card" key={`${fortName}-${index}`}>
                <div className="recommendation-card-top">
                  <span className="recommendation-number">{String(index + 1).padStart(2, "0")}</span>
                  <span className="eyebrow">SHIVDOOT'S PICK</span>
                </div>
                <h3>{renderInlineMarkdown(fortName)}</h3>
                {details.length > 0 ? (
                  <div className="recommendation-details">
                    {details.map(([label, value]) => (
                      <div className="recommendation-detail" key={label}>
                        <span>{formatRecommendationLabel(label)}</span>
                        <p>{renderInlineMarkdown(value)}</p>
                      </div>
                    ))}
                  </div>
                ) : null}
              </article>
            );
          })}
        </div>
      </div>
    );
  }

  const lines = String(text || "")
    .replace(/<br\s*\/?>/gi, "\n")
    .split(/\r?\n/)
    .map(line => line.trim())
    .filter(Boolean);

  return (
    <div className="fort-recommendation-fallback">
      {lines.map((line, index) => {
        const isHeading = /^#{1,3}\s/.test(line) || /^\*\*.+\*\*$/.test(line);
        const isListItem = /^[-*•]\s+/.test(line);
        const content = line.replace(/^[-*•]\s+/, "").replace(/^#{1,3}\s*/, "");
        return isHeading
          ? <h3 key={index}>{renderInlineMarkdown(content)}</h3>
          : isListItem
            ? <p className="recommendation-fallback-item" key={index}><span>•</span>{renderInlineMarkdown(content)}</p>
            : <p key={index}>{renderInlineMarkdown(content)}</p>;
      })}
    </div>
  );
}

function Forts() {
  const [interest, setInterest] = useState("History and architecture");
  const [difficulty, setDifficulty] = useState("Moderate");
  const [region, setRegion] = useState("Any region");
  const [searchTerm, setSearchTerm] = useState("");
  const [regionFilter, setRegionFilter] = useState("All regions");
  const [difficultyFilter, setDifficultyFilter] = useState("All levels");
  const [selectedAtlasSlug, setSelectedAtlasSlug] = useState(forts[0].slug);
  const [result, setResult] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const visibleForts = forts.filter(fort => {
    const search = searchTerm.trim().toLowerCase();
    const matchesSearch = !search || [fort.name, fort.place, fort.category, fort.description]
      .some(value => value.toLowerCase().includes(search));
    const matchesRegion = regionFilter === "All regions"
      || fort.region === regionFilter;
    const matchesDifficulty = difficultyFilter === "All levels"
      || fort.difficulty === difficultyFilter;
    return matchesSearch && matchesRegion && matchesDifficulty;
  });

  async function recommend(e) {
    e.preventDefault(); setLoading(true); setError(""); setResult("");
    try {
      const data = await postData("/recommend-forts", { interests: interest, difficulty, region });
      setResult(getText(data, ["recommendations", "answer", "result"]));
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }

  return (
    <main className="page-shell">
      <PageHeading eyebrow="DISCOVER MAHARASHTRA" title="Find your next fort" accent="adventure." description="Choose your interests and trekking comfort to get personalised fort recommendations." />
      <section className="fort-explorer">
        <div className="fort-explorer-heading">
          <div>
            <span className="eyebrow">THE FORT DIRECTORY</span>
            <h2>Find a place to begin.</h2>
            <p>Search by fort, district, or the kind of trail you want.</p>
          </div>
          <span className="fort-result-count">{visibleForts.length} {visibleForts.length === 1 ? "fort" : "forts"}</span>
        </div>
        <div className="fort-filter-bar">
          <label className="fort-search">
            <span className="sr-only">Search forts</span>
            <input
              type="search"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              placeholder="Search forts, districts, or history..."
            />
            <Search size={19} aria-hidden="true" />
          </label>
          <label className="fort-filter">
            <span>Region</span>
            <select value={regionFilter} onChange={e => setRegionFilter(e.target.value)} aria-label="Filter by region">
              <option>All regions</option>
              {fortRegions.map(fortRegion => <option key={fortRegion}>{fortRegion}</option>)}
            </select>
          </label>
          <label className="fort-filter">
            <span>Difficulty</span>
            <select value={difficultyFilter} onChange={e => setDifficultyFilter(e.target.value)} aria-label="Filter by difficulty">
              <option>All levels</option><option>Easy</option><option>Moderate</option><option>Difficult</option>
            </select>
          </label>
          {(searchTerm || regionFilter !== "All regions" || difficultyFilter !== "All levels") && (
            <button
              type="button"
              className="fort-clear-filters"
              onClick={() => { setSearchTerm(""); setRegionFilter("All regions"); setDifficultyFilter("All levels"); }}
            >
              Clear filters
            </button>
          )}
        </div>
        <div className="fort-explorer-content">
          {visibleForts.length ? (
            <div className="fort-directory-grid">
              {visibleForts.map(fort => <FortCard fort={fort} directory key={fort.name} />)}
            </div>
          ) : (
            <div className="fort-no-results">
              <Mountain size={27} />
              <h3>No forts match those filters yet</h3>
              <p>Try a different search or clear the filters to see all forts.</p>
            </div>
          )}
          <FortAtlas
            items={visibleForts}
            selectedSlug={selectedAtlasSlug}
            onSelect={fort => setSelectedAtlasSlug(fort.slug)}
          />
        </div>
      </section>

      <section className="recommendation-section">
        <div className="recommendation-intro">
          <span className="eyebrow">LET SHIVDOOT GUIDE YOU</span>
          <h2>Want a recommendation <span>made for you?</span></h2>
          <p>Share what you enjoy and Shivdoot will suggest a fort to match your kind of adventure.</p>
        </div>
        <div className="workspace two-column">
          <form className="panel form-panel" onSubmit={recommend}>
            <h2>Personalise your journey</h2><p className="panel-description">Tell us what kind of experience you want.</p>
            <label>What interests you?
              <select value={interest} onChange={e => setInterest(e.target.value)}>
                <option>History and architecture</option><option>Photography and nature</option><option>Trekking and adventure</option><option>Family sightseeing</option>
              </select>
            </label>
            <label>Preferred difficulty
              <select value={difficulty} onChange={e => setDifficulty(e.target.value)}>
                <option>Easy</option><option>Moderate</option><option>Difficult</option>
              </select>
            </label>
            <label>Preferred region
              <select value={region} onChange={e => setRegion(e.target.value)}>
                <option>Any region</option><option>Pune</option><option>Raigad</option><option>Satara</option><option>Nashik</option><option>Kolhapur</option>
                <option>Sindhudurg</option><option>Chhatrapati Sambhajinagar</option>
              </select>
            </label>
            <button className="button button-dark full-button" disabled={loading}>{loading ? <LoaderCircle className="spin" size={18} /> : <Sparkles size={18} />}{loading ? "Finding forts..." : "Recommend Forts"}</button>
          </form>
          <ResultPanel title="Your recommendations" subtitle="Suggestions based on your preferences" icon={Compass}>
            <Message error={error} />
            {loading && <LoadingState text="Finding forts for your preferences..." />}
            {!loading && !result && !error && <EmptyState title="Your adventure starts here" text="Choose your preferences and request your recommendations." />}
            {!loading && result && <FortRecommendationResults text={result} />}
          </ResultPanel>
        </div>
      </section>
    </main>
  );
}

function FortDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const fort = forts.find(item => item.slug === slug);
  const [trail, setTrail] = useState(getSavedTrail);

  if (!fort) return <NotFound />;

  const isSaved = trail.includes(fort.slug);

  function toggleTrail() {
    const updatedTrail = isSaved
      ? trail.filter(item => item !== fort.slug)
      : [...trail, fort.slug];
    localStorage.setItem(TRAIL_STORAGE_KEY, updatedTrail.join(","));
    setTrail(updatedTrail);
  }

  return (
    <main className="page-shell fort-detail-shell">
      <Link to="/forts" className="back-to-atlas"><ArrowLeft size={17} /> Back to the fort atlas</Link>
      <section className="fort-detail-hero">
        <img src={fort.image} alt={`${fort.name}, Maharashtra`} />
        <div className="fort-detail-shade" />
        <div className="fort-detail-copy">
          <span className="fort-detail-stamp"><Landmark size={15} /> FIELD JOURNAL · {fort.category}</span>
          <h1>{fort.name}</h1>
          <p><MapPin size={17} /> {fort.place} <span>·</span> {fort.difficulty} trail</p>
          <div className="fort-detail-actions">
            <button type="button" className="button button-gold" onClick={toggleTrail} aria-pressed={isSaved}>
              {isSaved ? <Check size={18} /> : <Plus size={18} />}
              {isSaved ? "Added to your trail" : "Add to my trail"}
            </button>
            <Link className="button button-outline-light" to={`/itinerary?destination=${encodeURIComponent(fort.name)}`}>
              <CalendarDays size={18} /> Plan this visit
            </Link>
          </div>
        </div>
        <span className="fort-detail-caption">MAHARASHTRA · SAHYADRI FIELD NOTES</span>
      </section>

      <div className="fort-detail-layout">
        <article className="fort-journal-entry">
          <span className="eyebrow">A NOTE FROM THE TRAIL</span>
          <h2>More than a destination.</h2>
          <p className="journal-lead">{fort.description}</p>
          <p>Every fort carries its own landscape, memories, and ways to explore. Use this field note as a starting point, then ask Shivdoot for more context before you set out.</p>
          <Link className="text-link" to={`/stories?fort=${encodeURIComponent(fort.name)}`}>
            Read the story of {fort.name} <ArrowRight size={17} />
          </Link>
        </article>
        <aside className="fort-fact-card">
          <span className="eyebrow">TRAIL NOTES</span>
          <div><MapPin size={18} /><span><small>Location</small><b>{fort.place}</b></span></div>
          <div><Mountain size={18} /><span><small>Trek difficulty</small><b>{fort.difficulty}</b></span></div>
          <div><BookOpen size={18} /><span><small>Known for</small><b>{fort.category}</b></span></div>
          <p>Conditions and access can change. Check local guidance before travelling.</p>
        </aside>
      </div>

      <section className="detail-atlas-section">
        <div className="section-title-row">
          <div><span className="eyebrow">KEEP EXPLORING</span><h2>Find another trail</h2></div>
          <Link className="text-link" to="/forts">All forts <ArrowRight size={17} /></Link>
        </div>
        <FortAtlas
          selectedSlug={fort.slug}
          onSelect={selectedFort => navigate(`/forts/${selectedFort.slug}`)}
          compact
        />
      </section>
    </main>
  );
}

function getChatResponseText(data) {
  if (data?.intent === "clarification") {
    return data.clarification || "Could you clarify what you would like help with?";
  }

  const result = data?.result;
  if (typeof result === "string") return result;
  if (!result || typeof result !== "object") {
    throw new Error("The assistant returned an empty response.");
  }

  const sections = [];
  if (typeof result.answer === "string") sections.push(result.answer);
  if (typeof result.recommendations === "string") {
    sections.push(`Fort recommendations\n${result.recommendations}`);
  }
  if (typeof result.itinerary === "string") {
    const heading = result.destination
      ? `Itinerary for ${result.destination}${result.days ? ` (${result.days} days)` : ""}`
      : "Itinerary";
    sections.push(`${heading}\n${result.itinerary}`);
  } else if (result.itinerary && typeof result.itinerary === "object") {
    const plan = result.itinerary;
    const heading = plan.destination
      ? `Itinerary for ${plan.destination}${plan.days ? ` (${plan.days} days)` : ""}`
      : "Itinerary";
    sections.push(`${heading}\n${plan.itinerary || JSON.stringify(plan, null, 2)}`);
  }
  if (typeof result.story === "string") sections.push(result.story);
  if (typeof result.comparison === "string") {
    sections.push(`Comparison: ${result.fort_a} and ${result.fort_b}\n${result.comparison}`);
  }

  return sections.length ? sections.join("\n\n") : JSON.stringify(result, null, 2);
}

function History() {
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const pendingRef = useRef(false);
  const messagesEndRef = useRef(null);
  const samples = [
    "Tell me about the historical importance of Raigad Fort.",
    "Suggest forts in Maharashtra for trekking.",
    "Plan a 2-day trip to Raigad Fort.",
    "Tell me an interesting story about Sinhagad Fort.",
    "Compare Raigad Fort and Sinhagad Fort."
  ];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView?.({ behavior: "smooth" });
  }, [messages, loading]);

  async function ask(q = question) {
    const query = q.trim();
    if (!query || pendingRef.current) return;

    pendingRef.current = true;
    setQuestion(query);
    setMessages(current => [...current, { role: "user", content: query }]);
    setLoading(true);
    setError("");
    try {
      const data = await postData("/chat", { query });
      const content = getChatResponseText(data);
      setMessages(current => [...current, {
        role: "assistant",
        content,
        sources: Array.isArray(data.sources) ? data.sources : [],
        intent: data.intent
      }]);
      setQuestion("");
    } catch (err) {
      const message = err instanceof TypeError
        ? "Could not reach the Swarajya Trails server. Check that the backend is running at 127.0.0.1:8000."
        : err.message || "The request could not be completed. Please try again.";
      setError(message);
    } finally {
      pendingRef.current = false;
      setLoading(false);
    }
  }

  const recentQuestions = messages
    .filter(message => message.role === "user")
    .slice(-4)
    .reverse();

  return (
    <main className="page-shell">
      <PageHeading eyebrow="SHIVDOOT, YOUR HERITAGE COMPANION" title="Ask" accent="Shivdoot." description="Ask naturally about Maharashtra's history, forts, travel plans, stories or comparisons. Shivdoot will find the right guide for your request." />
      <div className="workspace two-column">
        <aside className="panel prompt-panel">
          <span className="eyebrow">SHIVDOOT'S ARCHIVE</span>
          <span className="large-icon"><BookOpen size={25} /></span>
          <h2>Field notes for curious minds.</h2>
          <p>Write what you want to know or plan. You do not need to choose an agent.</p>
          <div className="archive-session">
            <h3>This session</h3>
            {recentQuestions.length ? recentQuestions.map((message, index) => (
              <button
                type="button"
                key={`${message.content}-${index}`}
                onClick={() => setQuestion(message.content)}
              >
                <span>{message.content}</span><ArrowUpRight size={14} />
              </button>
            )) : <p>Your questions will be gathered here as you explore.</p>}
          </div>
          <h3>Try asking</h3>
          <div className="sample-list">
            {samples.map(q => <button key={q} onClick={() => ask(q)} disabled={loading}>{q}<ArrowUpRight size={15} /></button>)}
          </div>
        </aside>
        <ResultPanel title="Shivdoot Chat" subtitle="Ask about history, forts and heritage travel" icon={Sparkles}>
          <div className="orchestrator-chat">
            <div className="chat-thread" role="log" aria-label="Conversation with Shivdoot" aria-live="polite" aria-relevant="additions">
              {!messages.length && !loading && <p className="chat-empty">Your conversation will appear here. Try one of the suggestions or ask in your own words.</p>}
              {messages.map((message, index) => (
                <article className={`chat-message ${message.role}`} key={`${message.role}-${index}`}>
                  <span className="chat-sender">
                    {message.role === "user" ? "You" : "Shivdoot"}
                    {message.role === "assistant" && message.intent && (
                      <span className="chat-intent">{message.intent.replace(/_/g, " ")}</span>
                    )}
                  </span>
                  <div className={`chat-bubble${message.role === "assistant" ? " assistant-note" : ""}`}>
                    {message.role === "assistant" && <span className="answer-label">FIELD NOTE · SHIVDOOT</span>}
                    <span>{message.content}</span>
                  </div>
                  {message.role === "assistant" && message.sources?.length > 0 && (
                    <div className="chat-sources">
                      <b>Sources consulted</b>
                      <div>{message.sources.map(source => <span className="source-tag" key={source}>{source}</span>)}</div>
                    </div>
                  )}
                </article>
              ))}
              {loading && (
                <div className="chat-message assistant" role="status">
                  <span className="chat-sender">Shivdoot</span>
                  <div className="chat-bubble chat-loading"><LoaderCircle className="spin" size={17} /> Thinking through your request...</div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
            <Message error={error} />
            <form className="question-form chat-compose" onSubmit={e => { e.preventDefault(); ask(); }}>
              <textarea
                value={question}
                onChange={e => setQuestion(e.target.value)}
                onKeyDown={e => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    ask();
                  }
                }}
                placeholder="Ask a question or describe the trip you have in mind..."
                aria-label="Message Shivdoot"
                rows={3}
                disabled={loading}
                required
              />
              <div className="chat-compose-footer">
                <span>Enter to send · Shift+Enter for a new line</span>
                <button type="submit" className="button button-dark" disabled={loading || !question.trim()}>
                  {loading ? <LoaderCircle className="spin" size={17} /> : <Send size={17} />}
                  {loading ? "Sending..." : "Send"}
                </button>
              </div>
            </form>
          </div>
        </ResultPanel>
      </div>
    </main>
  );
}
function Itinerary() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [selectedTrail, setSelectedTrail] = useState(getSavedTrail);
  const [destination, setDestination] = useState(() => {
    const savedDestination = searchParams.get("destination");
    const trailDestination = getSavedTrail()
      .map(slug => forts.find(fort => fort.slug === slug)?.name)
      .filter(Boolean)
      .join(", ");
    return savedDestination || trailDestination || "Raigad Fort";
  });
  const [days, setDays] = useState("2");
  const [style, setStyle] = useState("Heritage and history");
  const [interests, setInterests] = useState("Maratha history and architecture");
  const [difficulty, setDifficulty] = useState("Moderate");
  const [region, setRegion] = useState("Konkan");
  const [constraints, setConstraints] = useState("Budget friendly");
  const [result, setResult] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const selectedForts = selectedTrail
    .map(slug => forts.find(fort => fort.slug === slug))
    .filter(Boolean);
  const itineraryFort = selectedForts[0]
    || forts.find(fort => fort.name.toLowerCase() === destination.trim().toLowerCase());

  function removeTrailFort(slug) {
    const updatedTrail = selectedTrail.filter(item => item !== slug);
    localStorage.setItem(TRAIL_STORAGE_KEY, updatedTrail.join(","));
    setSelectedTrail(updatedTrail);
    setDestination(
      updatedTrail
        .map(item => forts.find(fort => fort.slug === item)?.name)
        .filter(Boolean)
        .join(", ") || "Raigad Fort"
    );
  }

  function clearTrail() {
    localStorage.removeItem(TRAIL_STORAGE_KEY);
    setSelectedTrail([]);
    setDestination("Raigad Fort");
  }

  async function generate(e) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setResult("");

    try {
      const data = await postData("/plan-itinerary", {
        destination,
        days: Number(days),
        travel_style: style,
        interests,
        difficulty,
        region,
        constraints: constraints
          .split(",")
          .map(item => item.trim())
          .filter(Boolean)
      });
      setResult(getText(data, ["itinerary", "answer", "result"]));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  const { summary, sections } = parseItinerary(result);

  return (
    <main className="page-shell">
      <PageHeading eyebrow="YOUR JOURNEY, THOUGHTFULLY PLANNED" title="Plan your" accent="journey." description="Create a personalised Maharashtra heritage trip, organised into daily steps." />
      <section className="itinerary-trail-builder">
        <div className="trail-builder-heading">
          <span className="trail-step-icon"><RouteIcon size={20} /></span>
          <div>
            <span className="eyebrow">YOUR FIELD ROUTE</span>
            <h2>{selectedForts.length ? "Your saved trail" : "Build a trail before you go"}</h2>
          </div>
          {selectedForts.length > 0 && (
            <button type="button" className="clear-trail-button" onClick={clearTrail}>
              <Trash2 size={15} /> Clear trail
            </button>
          )}
        </div>
        {selectedForts.length ? (
          <>
            <div className="trail-route-stops">
              {selectedForts.map((fort, index) => (
                <article className="trail-route-stop" key={fort.slug}>
                  <span className="route-stop-number">{String(index + 1).padStart(2, "0")}</span>
                  <div>
                    <Link to={`/forts/${fort.slug}`}>{fort.name}</Link>
                    <small>{fort.place}</small>
                  </div>
                  <button type="button" onClick={() => removeTrailFort(fort.slug)} aria-label={`Remove ${fort.name} from your trail`}>
                    <X size={16} />
                  </button>
                </article>
              ))}
            </div>
            <div className="itinerary-route-map">
              <FortAtlas
                items={selectedForts}
                selectedSlug={selectedForts[0]?.slug}
                onSelect={fort => navigate(`/forts/${fort.slug}`)}
                compact
              />
            </div>
          </>
        ) : (
          <div className="trail-builder-empty">
            <p>Save forts from their field journals and they’ll appear here as stops for your next trip.</p>
            <Link to="/forts" className="text-link">Browse the fort atlas <ArrowRight size={16} /></Link>
          </div>
        )}
      </section>
      <div className="workspace itinerary-layout">
        <form className="panel form-panel" onSubmit={generate}>
          <div className="panel-heading"><span className="icon-tile"><MapPin size={21} /></span><div><h2>Your trip details</h2><p>Start with the basics.</p></div></div>
          <label>Destination or starting point<input required value={destination} onChange={e => setDestination(e.target.value)} placeholder="e.g. Raigad Fort, Pune" /></label>
          <label>Trip duration<select value={days} onChange={e => setDays(e.target.value)}><option value="1">1 day</option><option value="2">2 days</option><option value="3">3 days</option><option value="4">4 days</option><option value="5">5 days</option><option value="7">7 days</option></select></label>
          <label>Travel style<select value={style} onChange={e => setStyle(e.target.value)}><option>Heritage and history</option><option>Adventure and trekking</option><option>Nature and photography</option><option>Family-friendly</option><option>Relaxed exploration</option></select></label>
          <label>Your interests<input value={interests} onChange={e => setInterests(e.target.value)} placeholder="e.g. Maratha history, architecture" /></label>
          <label>Trekking difficulty<select value={difficulty} onChange={e => setDifficulty(e.target.value)}><option>Any</option><option>Easy</option><option>Moderate</option><option>Difficult</option></select></label>
          <label>Preferred region<input value={region} onChange={e => setRegion(e.target.value)} placeholder="e.g. Konkan, Pune, Satara" /></label>
          <label>Travel constraints<input value={constraints} onChange={e => setConstraints(e.target.value)} placeholder="e.g. Budget friendly, family friendly" /><small className="form-note">Separate multiple constraints with commas.</small></label>
          <button className="button button-dark full-button" disabled={loading}>{loading ? <LoaderCircle className="spin" size={18} /> : <Sparkles size={18} />}{loading ? "Planning your journey..." : "Generate My Itinerary"}</button>
          <p className="form-note"><span className="check-dot">✓</span> Personalised planning powered by AI</p>
        </form>
        <ResultPanel title="Your itinerary" subtitle="Your travel blueprint, day by day" icon={CalendarDays}>
          <Message error={error} />
          {loading && <LoadingState text="Crafting your heritage journey..." />}
          {!loading && !result && !error && <EmptyState title="Your journey starts here" text="Choose your destination and generate a daily plan." />}
          {!loading && result && (
            <section className="trip-journal">
              <header className="expedition-pass">
                <div className="expedition-pass-copy">
                  <span className="expedition-stamp"><Compass size={15} /> PERSONAL FIELD ITINERARY</span>
                  <h2>{destination}</h2>
                  <p>A heritage route shaped around your travel preferences.</p>
                  <div className="expedition-meta">
                    <span><CalendarDays size={14} /> {days} {Number(days) === 1 ? "day" : "days"}</span>
                    <span><Mountain size={14} /> {difficulty} trail</span>
                    <span><BookOpen size={14} /> {style}</span>
                  </div>
                </div>
                <div className="expedition-visual">
                  {itineraryFort && (
                    <div className="expedition-photo">
                      <img src={itineraryFort.image} alt="" />
                      <span><MapPin size={13} /> {itineraryFort.name}</span>
                    </div>
                  )}
                  <button type="button" className="print-itinerary" onClick={() => window.print()}>
                    <Printer size={16} /> Print / Save PDF
                  </button>
                </div>
              </header>
              <div className="route-overview">
                <div>
                  <span className="eyebrow">THE JOURNEY</span>
                  <h3>{sections.length} {sections.length === 1 ? "chapter" : "chapters"} in your trail</h3>
                </div>
                <span className="route-overview-mark"><RouteIcon size={20} /></span>
              </div>
              <div className="timeline">
                {summary.length > 0 && (
                  <div className="itinerary-summary">
                    {summary.map((line, index) => (
                      <p className={index === 0 ? "itinerary-summary-title" : "itinerary-summary-detail"} key={`${line}-${index}`}>
                        {renderInlineMarkdown(line)}
                      </p>
                    ))}
                  </div>
                )}
                {sections.map((section, i) => <article className="timeline-day" key={`${section.title}-${i}`}>
                  <div className="timeline-marker"><span>{String(i + 1).padStart(2, "0")}</span>{i < sections.length - 1 && <i />}</div>
                  <div className="timeline-content">
                    <span className="eyebrow">DAY {String(i + 1).padStart(2, "0")}</span>
                    <h3>{renderInlineMarkdown(section.title)}</h3>
                    <div className="day-activities">
                      {section.items.map((item, j) => {
                        if (item.type === "heading") {
                          return <h4 className="activity-heading" key={`${item.text}-${j}`}>{renderInlineMarkdown(item.text)}</h4>;
                        }

                        const ActivityIcon = getActivityIcon(item.text);
                        return (
                          <article className="timeline-item" key={`${item.text}-${j}`}>
                            <span className="activity-icon"><ActivityIcon size={17} /></span>
                            <div>
                              {item.time && <time className="activity-time">{item.time}</time>}
                              <p>{renderInlineMarkdown(item.text)}</p>
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  </div>
                </article>)}
                <div className="travel-tip"><Sparkles size={18} /><p><b>Field note</b><br />Check fort access, local weather and trekking safety before leaving.</p></div>
              </div>
            </section>
          )}
        </ResultPanel>
      </div>
    </main>
  );
}

function Stories() {
  const [searchParams] = useSearchParams();
  const [fort, setFort] = useState(() => searchParams.get("fort") || "Raigad Fort");
  const [story, setStory] = useState("");
  const [sources, setSources] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const selectedFort = forts.find(item => item.name.toLowerCase() === fort.trim().toLowerCase());

  async function tell(e) {
    e.preventDefault(); setLoading(true); setError(""); setStory(""); setSources([]);
    try {
      const data = await postData("/tell-story", { fort });
      setStory(getText(data, ["story", "answer", "result"]));
      setSources(Array.isArray(data.sources) ? data.sources : []);
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }

  return (
    <main className="page-shell">
      <PageHeading eyebrow="THE LEGACY LIVES ON" title="Stories etched in" accent="stone." description="Discover legends, historical events and the legacy of Maharashtra's forts." />
      <section className="story-banner">
        <img src={(selectedFort || forts[2]).image} alt={`${selectedFort?.name || "Pratapgad Fort"} in Maharashtra`} />
        <div className="story-banner-overlay" />
        <div><span className="eyebrow">A JOURNEY INTO THE PAST</span><h2>{selectedFort?.name || "History is more than dates."}<br />A story written in stone.</h2><p>Choose a fort and open its field chronicle.</p></div>
      </section>
      <div className="workspace two-column">
        <form className="panel form-panel" onSubmit={tell}>
          <span className="large-icon"><BookOpen size={24} /></span><h2>Choose your story</h2><p className="panel-description">Select or enter a fort name.</p>
          <label>Fort name<input list="story-fort-options" value={fort} onChange={e => setFort(e.target.value)} required placeholder="Enter fort name" /></label>
          <datalist id="story-fort-options">{forts.map(item => <option key={item.slug} value={item.name} />)}</datalist>
          <button className="button button-dark full-button" disabled={loading}>{loading ? <LoaderCircle className="spin" size={18} /> : <Sparkles size={18} />}{loading ? "Writing your story..." : "Tell Me the Story"}</button>
        </form>
        <ResultPanel title="The chronicle" subtitle="A journey into the past" icon={ScrollText}>
          <Message error={error} />
          {loading && <LoadingState text="Bringing history to life..." />}
          {!loading && !story && !error && <EmptyState title="A story is waiting" text="Choose a fort and select Tell Me the Story." />}
          {!loading && story && (
            <article className="chronicle-sheet">
              <span className="chronicle-kicker">FIELD CHRONICLE · {fort}</span>
              <div className="ai-result story-result">{story}</div>
              {sources.length > 0 && (
                <div className="chronicle-sources">
                  <b>Sources consulted</b>
                  <div>{sources.map(source => <span className="source-tag" key={source}>{source}</span>)}</div>
                </div>
              )}
            </article>
          )}
        </ResultPanel>
      </div>
    </main>
  );
}
function parseFortComparison(text = "") {
  const lines = String(text)
    .replace(/\r/g, "")
    .split("\n")
    .filter(line => line.trim());

  const rows = [];
  let introduction = "";

  lines.forEach(line => {
    const trimmed = line.trim();

    if (
      trimmed.startsWith("|") &&
      trimmed.includes("|", 1)
    ) {
      const cells = trimmed
        .split("|")
        .map(cell => cell.trim());

      if (!cells[0]) cells.shift();
      if (!cells[cells.length - 1]) cells.pop();

      if (
        cells.length < 3 ||
        /^:?-+:?$/.test(cells[0])
      ) return;

      if (/^(aspect|feature|category)$/i.test(cells[0])) return;

      rows.push({
        aspect: cells[0],
        fortA: cells[1],
        fortB: cells.slice(2).join(" | ")
      });
    } else if (!trimmed.startsWith("|")) {
      introduction += (introduction ? "\n" : "") + trimmed;
    }
  });

  return { rows, introduction };
}

function formatComparisonText(text = "") {
  return String(text)
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/\*\*/g, "")
    .replace(/\*/g, "")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .trim();
}

function Compare() {
  const [fortA, setFortA] = useState("Raigad Fort");
  const [fortB, setFortB] = useState("Sinhagad Fort");
  const [result, setResult] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const knownFortA = forts.find(
    fort => fort.name.toLowerCase() === fortA.trim().toLowerCase()
  );

  const knownFortB = forts.find(
    fort => fort.name.toLowerCase() === fortB.trim().toLowerCase()
  );

  async function compare(e) {
    e.preventDefault();

    if (fortA.trim().toLowerCase() === fortB.trim().toLowerCase()) {
      setError("Please select two different forts.");
      return;
    }

    setLoading(true);
    setError("");
    setResult("");

    try {
      const data = await postData("/compare-forts", {
        fort_a: fortA.trim(),
        fort_b: fortB.trim()
      });

      setResult(getText(data, ["comparison", "answer", "result"]));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  const parsed = parseFortComparison(result);

  return (
    <main className="page-shell">
      <PageHeading
        eyebrow="DISCOVER THE DIFFERENCES"
        title="Two forts. Two legacies."
        accent="One journey."
        description="Compare historic forts and explore their history, setting, architecture and visitor experience."
      />

      <form className="panel compare-form" onSubmit={compare}>
        <div className="compare-inputs">
          <label>
            <Mountain size={17} />
            First fort
            <input
              list="compare-fort-options"
              value={fortA}
              onChange={e => setFortA(e.target.value)}
              required
            />
          </label>

          <span className="versus">VS</span>

          <label>
            <Mountain size={17} />
            Second fort
            <input
              list="compare-fort-options"
              value={fortB}
              onChange={e => setFortB(e.target.value)}
              required
            />
          </label>
        </div>

        <datalist id="compare-fort-options">
          {forts.map(fort => (
            <option key={fort.slug} value={fort.name} />
          ))}
        </datalist>

        <button className="button button-dark" disabled={loading}>
          {loading ? (
            <LoaderCircle className="spin" size={18} />
          ) : (
            <GitCompareArrows size={18} />
          )}
          {loading ? "Comparing..." : "Compare Forts"}
        </button>
      </form>

      {knownFortA && knownFortB && (
        <section className="comparison-at-a-glance">
          <div className="comparison-table-heading">
            <span className="eyebrow">FIELD GUIDE · QUICK REFERENCE</span>
            <h2>At a glance</h2>
          </div>

          <div className="comparison-table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Trail notes</th>
                  <th>{knownFortA.name}</th>
                  <th>{knownFortB.name}</th>
                </tr>
              </thead>

              <tbody>
                <tr>
                  <th>District</th>
                  <td>{knownFortA.place}</td>
                  <td>{knownFortB.place}</td>
                </tr>
                <tr>
                  <th>Known for</th>
                  <td>{knownFortA.category}</td>
                  <td>{knownFortB.category}</td>
                </tr>
                <tr>
                  <th>Trek difficulty</th>
                  <td>{knownFortA.difficulty}</td>
                  <td>{knownFortB.difficulty}</td>
                </tr>
                <tr>
                  <th>Field note</th>
                  <td>{knownFortA.description}</td>
                  <td>{knownFortB.description}</td>
                </tr>
                <tr>
                  <th>Journal</th>
                  <td>
                    <Link to={`/forts/${knownFortA.slug}`}>
                      Open details <ArrowUpRight size={14} />
                    </Link>
                  </td>
                  <td>
                    <Link to={`/forts/${knownFortB.slug}`}>
                      Open details <ArrowUpRight size={14} />
                    </Link>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      )}

      {error && (
        <ResultPanel
          title="Comparison error"
          subtitle="Something went wrong"
          icon={GitCompareArrows}
        >
          <Message error={error} />
        </ResultPanel>
      )}

      {loading && (
        <ResultPanel
          title="Your comparison"
          subtitle={`${fortA} and ${fortB}`}
          icon={GitCompareArrows}
        >
          <LoadingState text="Comparing the two forts..." />
        </ResultPanel>
      )}

      {!loading && result && (
        <section className="ai-comparison">
          <div className="comparison-table-heading">
            <span className="eyebrow">AI-POWERED HERITAGE ANALYSIS</span>
            <h2>{fortA} vs. {fortB}</h2>
            <p>A detailed comparison of both destinations.</p>
          </div>

          {parsed.introduction && (
            <div className="comparison-intro">
              {formatComparisonText(parsed.introduction)}
            </div>
          )}

          {parsed.rows.length > 0 ? (
            <div className="comparison-table-scroll ai-comparison-table">
              <table>
                <thead>
                  <tr>
                    <th>Aspect</th>
                    <th>{fortA}</th>
                    <th>{fortB}</th>
                  </tr>
                </thead>

                <tbody>
                  {parsed.rows.map((row, index) => (
                    <tr key={index}>
                      <th scope="row">
                        {formatComparisonText(row.aspect)}
                      </th>
                      <td>
                        {formatComparisonText(row.fortA)}
                      </td>
                      <td>
                        {formatComparisonText(row.fortB)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="comparison-intro">
              {formatComparisonText(result)}
            </div>
          )}
        </section>
      )}

      <div className="compare-note">
        <Landmark size={22} />
        <div>
          <h3>Every fort has its own legacy.</h3>
          <p>
            Compare historical context and visitor considerations
            before planning your journey.
          </p>
        </div>
      </div>
    </main>
  );
}


function NotFound() {
  return <main className="page-shell not-found"><Mountain size={42} /><h1>Trail not found</h1><p>Let's get you back to exploring Maharashtra.</p><Link className="button button-dark" to="/">Return home <ArrowRight size={17} /></Link></main>;
}

function SiteLayout() {
  return <>
    <Header />
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/forts" element={<Forts />} />
      <Route path="/forts/:slug" element={<FortDetail />} />
      <Route path="/history" element={<History />} />
      <Route path="/itinerary" element={<Itinerary />} />
      <Route path="/stories" element={<Stories />} />
      <Route path="/compare" element={<Compare />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
    <Footer />
  </>;
}

export default function App() {
  return <BrowserRouter><SiteLayout /></BrowserRouter>;
}
