import { useEffect, useMemo, useState } from "react";

function useTyping(text, speed = 12) {
  const [display, setDisplay] = useState("");

  useEffect(() => {
    const safeText = String(text || "");
    setDisplay("");

    if (!safeText) return;

    let i = 0;
    const interval = setInterval(() => {
      i++;
      setDisplay(safeText.slice(0, i));
      if (i >= safeText.length) clearInterval(interval);
    }, speed);

    return () => clearInterval(interval);
  }, [text, speed]);

  return display;
}

function buildDynamicSummary(summary) {
  const best = summary?.best || "no clear opportunity";
  const risk = summary?.risk || "no major risk";
  const top = summary?.top || "no standout";
  const avoid = summary?.avoid || "no weak signal";

  return `FirePulse analysis: ${best} leads the setup. Watch ${risk}. Strongest signal is ${top}. Avoid ${avoid} for now.`;
}

function FirePulsePanel({
  title = "FirePulse Intelligence",
  subtitle = "AI-powered decision insights",
  summary = {},
}) {
  const [mode, setMode] = useState("summary");

  const summaryText = useMemo(
    () => buildDynamicSummary(summary),
    [summary]
  );

  const typed = useTyping(summaryText);

  const quickInsights = [
    {
      key: "what",
      label: "What should I do?",
      value: summary.top || "Hold",
    },
    {
      key: "risk",
      label: "Biggest risk?",
      value: summary.risk || "Low risk",
    },
    {
      key: "avoid",
      label: "What to avoid?",
      value: summary.avoid || "Nothing critical",
    },
  ];

  return (
    <section className="firepulse-panel premium-firepulse-panel ultra-firepulse">
      
      {/* HEADER */}
      <div className="firepulse-header">
        <div className="firepulse-header-left">
          <div className="firepulse-avatar glow">🔥</div>

          <div>
            <p className="firepulse-kicker">LIVE AI ENGINE</p>
            <h3>{title}</h3>
            <p className="firepulse-subtitle">{subtitle}</p>
          </div>
        </div>

        <div className="firepulse-badge pulse">FirePulse AI</div>
      </div>

      {/* LIVE OUTPUT */}
      <div className="firepulse-live-line">
        <span className="firepulse-live-dot pulse" />
        <p>{typed}</p>
      </div>

      {/* MODE SWITCH */}
      <div className="firepulse-mode-switch">
        <button
          className={mode === "summary" ? "active" : ""}
          onClick={() => setMode("summary")}
        >
          Summary
        </button>
        <button
          className={mode === "actions" ? "active" : ""}
          onClick={() => setMode("actions")}
        >
          Actions
        </button>
      </div>

      {/* CONTENT */}
      {mode === "summary" ? (
        <div className="firepulse-grid">
          <div className="firepulse-card green">
            <span>Best Move</span>
            <strong>{summary.best || "—"}</strong>
          </div>

          <div className="firepulse-card blue">
            <span>Risk</span>
            <strong>{summary.risk || "—"}</strong>
          </div>

          <div className="firepulse-card highlight">
            <span>Top Pick</span>
            <strong>{summary.top || "—"}</strong>
          </div>

          <div className="firepulse-card red">
            <span>Avoid</span>
            <strong>{summary.avoid || "—"}</strong>
          </div>
        </div>
      ) : (
        <div className="firepulse-actions">
          {quickInsights.map((item) => (
            <div key={item.key} className="firepulse-action-card">
              <span>{item.label}</span>
              <strong>{item.value}</strong>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export default FirePulsePanel;