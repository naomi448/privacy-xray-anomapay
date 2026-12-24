import { useMemo, useState } from "react";
import { LEAK_ITEMS, leakReportText, scoreLeaks } from "../lib/xray";

export default function LeakChecklist() {
  const [selected, setSelected] = useState<string[]>(["same-amount", "close-timing"]);
  const [copied, setCopied] = useState(false);
  const result = useMemo(() => scoreLeaks(selected), [selected]);

  const toggle = (id: string) =>
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  const copyReport = async () => {
    await navigator.clipboard.writeText(leakReportText(selected, result));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadJson = () => {
    const payload = {
      tool: "Privacy X-Ray for AnomaPay",
      score: result.score,
      level: result.level,
      headline: result.headline,
      conditions: LEAK_ITEMS.filter((i) => selected.includes(i.id)).map((i) => i.id),
      recommendations: result.recommendations,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "privacy-xray-checklist.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section id="checklist" className="section">
      <h2>Leak checklist</h2>
      <p className="section-lede">
        Shielding hides the middle of the payment. Your public edges — deposit and withdrawal —
        can still give the game away. Tick what applies to your situation.
      </p>

      <div className="checklist-grid">
        <div className="card">
          {LEAK_ITEMS.map((item) => (
            <label key={item.id} className="check-item">
              <input
                type="checkbox"
                checked={selected.includes(item.id)}
                onChange={() => toggle(item.id)}
              />
              <span>
                <span className="check-label">{item.label}</span>
                <span className="check-detail">{item.detail}</span>
              </span>
              <span className="check-weight">+{item.weight}</span>
            </label>
          ))}
        </div>

        <div className={`card score-card score-${result.level}`}>
          <div className="score-number">
            {result.score}
            <span>/100</span>
          </div>
          <div className="score-level">Linkability: {result.level}</div>
          <p className="score-headline">{result.headline}</p>
          {result.recommendations.length > 0 ? (
            <ul className="recommendations">
              {result.recommendations.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
          ) : (
            <p className="score-headline">No leak conditions selected. Keep it that way.</p>
          )}
          <div className="button-row">
            <button className="btn" onClick={copyReport}>
              {copied ? "Copied" : "Copy report"}
            </button>
            <button className="btn btn-ghost" onClick={downloadJson}>
              Download JSON
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
