
import { useState } from "react";
import {
  MapPin, CalendarDays, Clock, Compass, Sparkles,
  CheckCircle2, AlertCircle, Sun, Sunset, Moon,
  Navigation, Lightbulb
} from "lucide-react";
import "../App.css";

const API_URL = "http://127.0.0.1:8000";

function cleanText(value = "") {
  return String(value)
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\*\*/g, "")
    .replace(/__/g, "")
    .replace(/`/g, "")
    .trim();
}

function isSeparator(line) {
  return /^[\s|:-]+$/.test(line);
}

function isHeaderRow(cells) {
  const text = cells.join(" ").toLowerCase();
  return (
    text.includes("activity") &&
    (text.includes("time") || text.includes("why"))
  );
}

function parseItinerary(value) {
  let raw = "";

  if (typeof value === "string") {
    raw = value;
  } else if (Array.isArray(value)) {
    raw = value.map(item =>
      typeof item === "string" ? item : JSON.stringify(item)
    ).join("\n");
  } else if (value && typeof value === "object") {
    raw = Object.entries(value)
      .map(([key, item]) => `${key}: ${item}`)
      .join("\n");
  } else {
    raw = String(value ?? "");
  }

  const lines = cleanText(raw)
    .replace(/\r/g, "")
    .split("\n")
    .map(line => line.trim())
    .filter(Boolean);

  const days = [];
  let currentDay = null;

  function ensureDay() {
    if (!currentDay) {
      currentDay = { title: "Your Heritage Journey", items: [] };
      days.push(currentDay);
    }
  }

  function addItem(text, description = "") {
    const cleaned = cleanText(text);
    if (!cleaned || isSeparator(cleaned)) return;

    ensureDay();

    const timeMatch = cleaned.match(
      /^(Early Morning|Morning|Mid-Morning|Late Morning|Afternoon|Late Afternoon|Evening|Night|\d{1,2}(?::\d{2})?\s?(?:AM|PM))\s*[-–:|]?\s*/i
    );

    const time = timeMatch ? timeMatch[1] : "Activity";
    const title = timeMatch
      ? cleaned.slice(timeMatch[0].length).trim()
      : cleaned;

    currentDay.items.push({
      time,
      title: title || cleaned,
      description: cleanText(description)
    });
  }

  lines.forEach(line => {
    const dayMatch = line.match(
      /^(?:#{1,4}\s*)?(Day\s*(?:\d+|one|two|three|four|five|six|seven)\b.*|Chapter\s*\d+.*|दिन\s*\d+.*)/i
    );

    if (dayMatch) {
      currentDay = {
        title: cleanText(line.replace(/^#{1,4}\s*/, "")),
        items: []
      };
      days.push(currentDay);
      return;
    }

    if (isSeparator(line)) return;

    if (line.includes("|")) {
      const cells = line
        .split("|")
        .map(cell => cleanText(cell))
        .filter(Boolean);

      if (!cells.length || isSeparator(cells.join(""))) return;
      if (isHeaderRow(cells)) return;

      if (cells.length >= 2) {
        const time = cells[0];
        const activity = cells[1];
        const description = cells.slice(2).join(" — ");

        if (/^(time|activity|why|details)$/i.test(time)) return;

        addItem(`${time} — ${activity}`, description);
        return;
      }
    }

    const cleaned = line
      .replace(/^#{1,6}\s*/, "")
      .replace(/^[-*•]\s*/, "")
      .trim();

    if (/^(practical tips|travel tips|important tips|tips for day)/i.test(cleaned)) {
      ensureDay();
      currentDay.items.push({
        time: "Travel tip",
        title: cleaned,
        description: ""
      });
      return;
    }

    addItem(cleaned);
  });

  return days;
}

function getActivityIcon(time) {
  const value = time.toLowerCase();

  if (value.includes("morning")) return Sun;
  if (value.includes("afternoon")) return Sun;
  if (value.includes("evening")) return Sunset;
  if (value.includes("night")) return Moon;
  if (value.includes("tip")) return Lightbulb;
  if (value.includes("travel")) return Navigation;

  return MapPin;
}

function Itinerary() {
  const [destination, setDestination] = useState("Raigad Fort");
  const [days, setDays] = useState("2");
  const [travelStyle, setTravelStyle] = useState("Heritage and history");
  const [itinerary, setItinerary] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function generateItinerary(event) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setItinerary("");

    try {
      const response = await fetch(`${API_URL}/plan-itinerary`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          destination: destination.trim(),
          days: Number(days),
          travel_style: travelStyle
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          typeof data.detail === "string"
            ? data.detail
            : "Unable to generate your itinerary. Please try again."
        );
      }

      const result = data.itinerary ?? data.answer ?? data;

      setItinerary(
        typeof result === "string"
          ? result
          : JSON.stringify(result, null, 2)
      );
    } catch (err) {
      setError(err.message || "Could not connect to the server.");
    } finally {
      setLoading(false);
    }
  }

  const sections = parseItinerary(itinerary);

  return (
    <main className="itinerary-page">
      <section className="itinerary-heading">
        <span className="itinerary-eyebrow">
          <Compass size={16} /> YOUR JOURNEY, THOUGHTFULLY PLANNED
        </span>
        <h1>
          Your next <span>great journey.</span>
        </h1>
        <p>
          Build a personalised Maharashtra heritage trip, one day at a time.
        </p>
      </section>

      <section className="itinerary-layout">
        <form className="itinerary-form" onSubmit={generateItinerary}>
          <div className="itinerary-card-heading">
            <span className="itinerary-icon">
              <MapPin size={21} />
            </span>
            <div>
              <h2>Plan your journey</h2>
              <p>Tell us what your trip should look like.</p>
            </div>
          </div>

          <label htmlFor="destination">Destination or starting point</label>
          <input
            id="destination"
            value={destination}
            onChange={e => setDestination(e.target.value)}
            placeholder="e.g. Raigad Fort, Pune"
            required
          />

          <label htmlFor="days">Trip duration</label>
          <select
            id="days"
            value={days}
            onChange={e => setDays(e.target.value)}
          >
            <option value="1">1 day</option>
            <option value="2">2 days</option>
            <option value="3">3 days</option>
            <option value="4">4 days</option>
            <option value="5">5 days</option>
            <option value="7">7 days</option>
          </select>

          <label htmlFor="travelStyle">Travel style</label>
          <select
            id="travelStyle"
            value={travelStyle}
            onChange={e => setTravelStyle(e.target.value)}
          >
            <option>Heritage and history</option>
            <option>Adventure and trekking</option>
            <option>Nature and photography</option>
            <option>Family-friendly</option>
            <option>Relaxed exploration</option>
          </select>

          <button className="itinerary-submit" type="submit" disabled={loading}>
            <Sparkles size={17} />
            {loading ? "Planning your journey..." : "Generate My Itinerary"}
          </button>

          <p className="itinerary-form-note">
            <CheckCircle2 size={15} />
            Personalised planning powered by AI
          </p>
        </form>

        <section className="itinerary-results">
          <div className="itinerary-results-heading">
            <div>
              <span className="itinerary-eyebrow">YOUR TRAVEL BLUEPRINT</span>
              <h2>Your itinerary</h2>
              <p>Your journey, organised into clear daily steps.</p>
            </div>
            <span className="itinerary-icon">
              <CalendarDays size={22} />
            </span>
          </div>

          {error && (
            <div className="itinerary-error" role="alert">
              <AlertCircle size={19} />
              <span>{error}</span>
            </div>
          )}

          {loading && (
            <div className="itinerary-empty">
              <span className="itinerary-loader">
                <Sparkles size={24} />
              </span>
              <h3>Crafting your journey</h3>
              <p>Finding a useful flow for your heritage adventure...</p>
            </div>
          )}

          {!loading && !itinerary && !error && (
            <div className="itinerary-empty">
              <span className="itinerary-empty-icon">
                <MapPin size={29} />
              </span>
              <h3>Your journey starts here</h3>
              <p>
                Choose your destination and preferences, then generate your
                personalised day-by-day plan.
              </p>
            </div>
          )}

          {!loading && itinerary && (
            <div className="itinerary-timeline">
              <div className="journey-summary">
                <span>YOUR DESTINATION</span>
                <h2>{destination}</h2>
                <p>
                  {days} {Number(days) === 1 ? "day" : "days"} · {travelStyle}
                </p>
              </div>

              {sections.map((section, index) => (
                <article className="itinerary-day" key={`${section.title}-${index}`}>
                  <div className="itinerary-day-marker">
                    <span>{String(index + 1).padStart(2, "0")}</span>
                    {index !== sections.length - 1 && (
                      <div className="itinerary-day-line" />
                    )}
                  </div>

                  <div className="itinerary-day-content">
                    <span className="itinerary-day-label">
                      JOURNEY · {String(index + 1).padStart(2, "0")}
                    </span>
                    <h3>{section.title}</h3>

                    <div className="itinerary-activities">
                      {section.items.map((item, itemIndex) => {
                        const Icon = getActivityIcon(item.time);

                        return (
                          <div
                            className="itinerary-activity"
                            key={`${item.title}-${itemIndex}`}
                          >
                            <span className="activity-icon">
                              <Icon size={19} />
                            </span>

                            <div className="activity-content">
                              <span className="activity-time">
                                {item.time}
                              </span>
                              <h4>{item.title}</h4>
                              {item.description && (
                                <p>{item.description}</p>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </article>
              ))}

              <div className="itinerary-tip">
                <Lightbulb size={20} />
                <p>
                  <strong>Before you travel</strong>
                  <br />
                  Check local conditions, opening arrangements and trekking
                  safety. Travel times and access may vary.
                </p>
              </div>
            </div>
          )}
        </section>
      </section>
    </main>
  );
}

export default Itinerary;
