
import { useState } from "react";
import {
  ArrowLeftRight,
  Mountain,
  Sparkles,
  History,
  Landmark,
  MapPin,
  Footprints,
  Lightbulb,
  CheckCircle2,
  AlertCircle
} from "lucide-react";

const API = "http://127.0.0.1:8000";

function cleanCell(value = "") {
  return String(value)
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/\*\*/g, "")
    .replace(/__/g, "")
    .replace(/`/g, "")
    .replace(/^\s*[-•]\s*/, "")
    .trim();
}

function isSeparatorRow(line) {
  return /^\s*\|?[\s:|-]+\|?\s*$/.test(line) &&
    line.includes("-");
}

function parseComparison(rawText) {
  if (!rawText) return [];

  // IMPORTANT: Split table rows BEFORE replacing <br> tags.
  const lines = String(rawText)
    .replace(/\r/g, "")
    .split("\n")
    .map(line => line.trim())
    .filter(Boolean);

  const sections = [];
  let overview = [];

  lines.forEach(line => {
    if (isSeparatorRow(line)) return;

    if (line.includes("|")) {
      const cells = line
        .split("|")
        .map(cell => cell.trim());

      // Remove empty cells caused by leading/trailing pipes.
      if (cells[0] === "") cells.shift();
      if (cells[cells.length - 1] === "") cells.pop();

      if (cells.length < 3) return;

      const aspect = cleanCell(cells[0]);

      // Skip the table header.
      if (/^(aspect|feature|category)$/i.test(aspect)) return;

      const fortAContent = cleanCell(cells[1]);
      const fortBContent = cleanCell(cells.slice(2).join(" | "));

      if (!aspect || (!fortAContent && !fortBContent)) return;

      sections.push({
        title: aspect,
        fortA: fortAContent,
        fortB: fortBContent
      });

      return;
    }

    const text = cleanCell(line);

    if (!text) return;

    // Keep introductory text separately.
    if (
      /^\*\*.*\*\*$/.test(line) ||
      /^#{1,6}\s/.test(line)
    ) {
      const heading = text.replace(/^#+\s*/, "");
      if (heading) overview.push(heading);
    } else {
      overview.push(text);
    }
  });

  // If no Markdown table was returned, show readable fallback content.
  if (sections.length === 0 && overview.length > 0) {
    return [{
      title: "Comparison Overview",
      fortA: "",
      fortB: "",
      overview: overview.join("\n\n")
    }];
  }

  if (overview.length > 0) {
    sections.unshift({
      title: "Overview",
      fortA: "",
      fortB: "",
      overview: overview.join("\n\n")
    });
  }

  return sections;
}

function getSectionIcon(title = "") {
  const value = title.toLowerCase();

  if (value.includes("histor") || value.includes("significance"))
    return History;

  if (value.includes("architect") || value.includes("structure"))
    return Landmark;

  if (value.includes("location") || value.includes("geograph"))
    return MapPin;

  if (value.includes("trek") || value.includes("access"))
    return Footprints;

  if (
    value.includes("tip") ||
    value.includes("conclusion") ||
    value.includes("suitable")
  )
    return Lightbulb;

  return Mountain;
}

function ComparisonColumn({ title, content }) {
  return (
    <div className="comparison-column">
      <h4>{title}</h4>
      <p>{content || "Information not provided."}</p>
    </div>
  );
}

export default function Compare() {
  const [fortA, setFortA] = useState("Raigad Fort");
  const [fortB, setFortB] = useState("Sinhagad Fort");
  const [comparison, setComparison] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function compare(e) {
    e.preventDefault();

    if (fortA.trim().toLowerCase() === fortB.trim().toLowerCase()) {
      setError("Please select two different forts.");
      return;
    }

    setLoading(true);
    setError("");
    setComparison("");

    try {
      const response = await fetch(`${API}/compare-forts`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          fort_a: fortA.trim(),
          fort_b: fortB.trim()
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || "Could not compare forts. Please try again."
        );
      }

      const result =
        typeof data === "string"
          ? data
          : data.comparison ||
            data.result ||
            data.answer ||
            JSON.stringify(data, null, 2);

      setComparison(
        typeof result === "string"
          ? result
          : JSON.stringify(result, null, 2)
      );
    } catch (err) {
      setError(err.message || "Could not connect to the backend.");
    } finally {
      setLoading(false);
    }
  }

  const sections = parseComparison(comparison);

  return (
    <main className="page-container compare-page">
      <div className="page-header">
        <span className="eyebrow">
          <ArrowLeftRight size={15} />
          DISCOVER THE DIFFERENCES
        </span>

        <h1>
          Two Forts. Two Legacies.{" "}
          <span className="gold-text">One Journey.</span>
        </h1>

        <p>
          Explore the stories, architecture, geography and heritage
          of Maharashtra's legendary forts.
        </p>
      </div>

      <form className="compare-form content-card" onSubmit={compare}>
        <div className="comparison-grid">
          <label>
            <span className="fort-field-label">
              <Mountain size={17} />
              FIRST FORT
            </span>

            <input
              value={fortA}
              onChange={e => setFortA(e.target.value)}
              placeholder="Enter first fort"
              required
            />
          </label>

          <div className="versus">VS</div>

          <label>
            <span className="fort-field-label">
              <Mountain size={17} />
              SECOND FORT
            </span>

            <input
              value={fortB}
              onChange={e => setFortB(e.target.value)}
              placeholder="Enter second fort"
              required
            />
          </label>
        </div>

        <button className="primary-button compare-submit" disabled={loading}>
          <Sparkles size={17} />
          {loading ? "Analysing both forts..." : "Compare Forts"}
        </button>
      </form>

      {error && (
        <div className="error-message comparison-message">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {loading && (
        <div className="compare-loading">
          <Sparkles size={28} />
          <h3>Exploring two remarkable legacies</h3>
          <p>
            Analysing their history, architecture and unique features...
          </p>
        </div>
      )}

      {comparison && !loading && (
        <section className="comparison-result">
          <div className="compare-result-title">
            <span className="eyebrow">YOUR HERITAGE GUIDE</span>
            <h2>Discover the difference</h2>
            <p>
              A closer look at {fortA} and {fortB}.
            </p>
          </div>

          <div className="compare-fort-names">
            <div className="compare-fort-card">
              <span>FORT 01</span>
              <Mountain size={25} />
              <h3>{fortA}</h3>
            </div>

            <div className="compare-vs-circle">VS</div>

            <div className="compare-fort-card">
              <span>FORT 02</span>
              <Mountain size={25} />
              <h3>{fortB}</h3>
            </div>
          </div>

          <div className="compare-sections">
            {sections.map((section, index) => {
              const Icon = getSectionIcon(section.title);

              return (
                <article
                  className="compare-section-card"
                  key={`${section.title}-${index}`}
                >
                  <div className="compare-section-heading">
                    <span className="compare-section-icon">
                      <Icon size={21} />
                    </span>
                    <h3>{section.title}</h3>
                  </div>

                  {section.overview ? (
                    <p className="comparison-overview">
                      {section.overview}
                    </p>
                  ) : (
                    <div className="comparison-columns">
                      <ComparisonColumn
                        title={fortA}
                        content={section.fortA}
                      />

                      <ComparisonColumn
                        title={fortB}
                        content={section.fortB}
                      />
                    </div>
                  )}
                </article>
              );
            })}
          </div>

          <div className="compare-note">
            <CheckCircle2 size={20} />
            <p>
              <strong>Keep exploring</strong>
              <br />
              Every fort has a unique story. Explore both destinations
              to experience Maharashtra's rich heritage.
            </p>
          </div>
        </section>
      )}

      {!comparison && !loading && !error && (
        <div className="empty-state compare-empty">
          <Mountain size={38} />
          <h3>Discover what makes each fort unique</h3>
          <p>
            Choose two forts above to generate a historical comparison.
          </p>
        </div>
      )}
    </main>
  );
}
