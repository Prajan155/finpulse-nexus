import { useMemo, useState } from "react";
import SectionCard from "../common/SectionCard";
import AppButton from "../common/AppButton";

function getDecisionCards(companies = [], metricWinners = {}) {
  if (!companies.length) return [];

  const bySymbol = Object.fromEntries(
    companies.map((item) => [item.symbol, item])
  );

  return [
    {
      label: "Best Overall",
      symbol: metricWinners.recommendation,
      tone: "positive",
      description: "Highest overall model score",
    },
    {
      label: "Value Pick",
      symbol: metricWinners.pe_ratio,
      tone: "neutral",
      description: "Lowest valuation (P/E)",
    },
    {
      label: "Stable Pick",
      symbol: metricWinners.debt_to_equity,
      tone: "positive",
      description: "Strong balance sheet",
    },
    {
      label: "Profit Leader",
      symbol: metricWinners.roe,
      tone: "positive",
      description: "Best capital efficiency",
    },
  ].filter((card) => card.symbol && bySymbol[card.symbol]);
}

function getSummary(companies = [], metricWinners = {}) {
  if (!companies.length) return null;

  const best = metricWinners.recommendation;
  const value = metricWinners.pe_ratio;
  const safe = metricWinners.debt_to_equity;

  return {
    headline: best
      ? `${best} stands out as the strongest overall pick.`
      : "Comparison summary unavailable.",
    text: [
      value ? `${value} looks more attractive on valuation.` : "",
      safe ? `${safe} appears steadier on balance-sheet quality.` : "",
      "Use the mix based on whether you want growth, value, or stability.",
    ]
      .filter(Boolean)
      .join(" "),
  };
}

function buildFirePulseReplies(companies = [], metricWinners = {}) {
  const symbols = companies.map((item) => item.symbol).filter(Boolean);
  const fallback = symbols[0] || "this basket";

  const best = metricWinners.recommendation || fallback;
  const value = metricWinners.pe_ratio || best;
  const stable = metricWinners.debt_to_equity || best;
  const profit = metricWinners.roe || best;

  return {
    overall: {
      question: "Which stock looks strongest overall?",
      answer: `${best} dominates this basket with the highest composite score — combining momentum, profitability, and relative strength.`,
    },
    safest: {
      question: "Which one looks safest?",
      answer: `${stable} appears safer from a balance-sheet perspective and looks better suited for a lower-risk stance.`,
    },
    value: {
      question: "Which one looks cheapest?",
      answer: `${value} stands out on valuation with the lowest P/E among the selected stocks.`,
    },
    profitability: {
      question: "Which one is operationally strongest?",
      answer: `${profit} leads on ROE, which suggests stronger capital efficiency versus peers.`,
    },
    allocation: {
      question: "How would FirePulse split this basket?",
      answer: `A simple approach would be to anchor with ${best}, add ${stable} for stability, and consider ${value} if you want valuation support in the mix.`,
    },
    avoid: {
      question: "Which one should I be more careful with?",
      answer: `Be more selective with names that do not lead in recommendation, leverage, or profitability. In this basket, ${best} is the cleanest benchmark and the weaker names should be judged against it.`,
    },
    momentum: {
      question: "Which one has momentum?",
      answer: `${best} currently shows the strongest momentum relative to peers.`,
    },
  };
}

function getToneStyle(tone) {
  if (tone === "positive") {
    return {
      color: "#7dd3fc",
      background:
        "linear-gradient(135deg, rgba(14,165,233,0.16), rgba(249,115,22,0.10))",
      border: "1px solid rgba(125,211,252,0.16)",
      boxShadow: "inset 0 1px 0 rgba(255,255,255,0.04)",
    };
  }

  if (tone === "neutral") {
    return {
      color: "#fdba74",
      background:
        "linear-gradient(135deg, rgba(249,115,22,0.14), rgba(59,130,246,0.08))",
      border: "1px solid rgba(251,146,60,0.14)",
      boxShadow: "inset 0 1px 0 rgba(255,255,255,0.04)",
    };
  }

  return {
    color: "#fda4af",
    background:
      "linear-gradient(135deg, rgba(244,63,94,0.12), rgba(59,130,246,0.06))",
    border: "1px solid rgba(251,113,133,0.12)",
    boxShadow: "inset 0 1px 0 rgba(255,255,255,0.04)",
  };
}

function CompareInsightsPanel({ companies = [], metricWinners = {} }) {
  const cards = useMemo(
    () => getDecisionCards(companies, metricWinners),
    [companies, metricWinners]
  );

  const summary = useMemo(
    () => getSummary(companies, metricWinners),
    [companies, metricWinners]
  );

  const replies = useMemo(
    () => buildFirePulseReplies(companies, metricWinners),
    [companies, metricWinners]
  );

  const [activePrompt, setActivePrompt] = useState("overall");

  if (!companies.length) return null;

  const activeReply = replies[activePrompt];

  return (
    <SectionCard
      title="FirePulse AI Command Center"
      subtitle="Real-time intelligence derived from your comparison basket."
      variant="firepulse"
      className="compare-insights-card premium-firepulse-card"
    >
      <div
        style={{
          position: "relative",
          overflow: "hidden",
          borderRadius: "24px",
          padding: "22px",
          background:
            "radial-gradient(circle at top left, rgba(249,115,22,0.18), transparent 24%), radial-gradient(circle at top right, rgba(59,130,246,0.22), transparent 28%), linear-gradient(135deg, #071633 0%, #081a3a 42%, #0b2046 100%)",
          border: "1px solid rgba(96,165,250,0.12)",
          boxShadow:
            "0 18px 40px rgba(2, 6, 23, 0.38), inset 0 1px 0 rgba(255,255,255,0.04)",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: "-40px",
            left: "-20px",
            width: "150px",
            height: "150px",
            background:
              "radial-gradient(circle, rgba(249,115,22,0.22), transparent 62%)",
            filter: "blur(14px)",
            pointerEvents: "none",
          }}
        />

        <div
          style={{
            position: "absolute",
            top: "-30px",
            right: "-20px",
            width: "180px",
            height: "180px",
            background:
              "radial-gradient(circle, rgba(59,130,246,0.20), transparent 64%)",
            filter: "blur(18px)",
            pointerEvents: "none",
          }}
        />

        <div
          className="firepulse-header premium-firepulse-header"
          style={{
            display: "grid",
            gridTemplateColumns: "84px minmax(0, 1fr)",
            gap: "18px",
            alignItems: "center",
            marginBottom: "20px",
            position: "relative",
            zIndex: 1,
          }}
        >
          <div
            className="firepulse-avatar premium-firepulse-avatar"
            style={{
              width: "74px",
              height: "74px",
              borderRadius: "22px",
              display: "grid",
              placeItems: "center",
              background:
                "linear-gradient(135deg, rgba(249,115,22,0.92), rgba(59,130,246,0.96))",
              boxShadow:
                "0 12px 28px rgba(249,115,22,0.22), 0 8px 24px rgba(59,130,246,0.22), inset 0 1px 0 rgba(255,255,255,0.22)",
              border: "1px solid rgba(255,255,255,0.12)",
            }}
          >
            <div
              className="firepulse-core"
              style={{
                width: "46px",
                height: "46px",
                borderRadius: "16px",
                display: "grid",
                placeItems: "center",
                fontSize: "22px",
                background:
                  "radial-gradient(circle at 30% 30%, rgba(255,255,255,0.72), rgba(255,255,255,0.08))",
                boxShadow: "inset 0 1px 0 rgba(255,255,255,0.3)",
              }}
            >
              🔥
            </div>
          </div>

          <div style={{ minWidth: 0 }}>
            <div
              className="section-kicker"
              style={{
                marginBottom: "6px",
                fontSize: "11px",
                fontWeight: 800,
                letterSpacing: "0.14em",
                textTransform: "uppercase",
                color: "#7dd3fc",
              }}
            >
              AI Decision Engine
            </div>
            <h3
              style={{
                margin: 0,
                fontSize: "2rem",
                lineHeight: 1.04,
                fontWeight: 800,
                color: "#f8fbff",
                textShadow: "0 2px 16px rgba(37,99,235,0.18)",
              }}
            >
              FirePulse AI Intelligence
            </h3>
            <p
              style={{
                margin: "8px 0 0",
                fontSize: "1rem",
                lineHeight: 1.6,
                color: "rgba(226,232,240,0.92)",
              }}
            >
              Actionable picks from your comparison basket.
            </p>
          </div>
        </div>

        <div
          className="compare-decision-grid"
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
            gap: "14px",
            marginBottom: "18px",
            position: "relative",
            zIndex: 1,
          }}
        >
          {cards.map((card) => (
            <div
              key={card.label}
              className="compare-decision-card"
              style={{
                padding: "16px 16px 14px",
                borderRadius: "18px",
                background:
                  "linear-gradient(180deg, rgba(12,31,66,0.88), rgba(10,25,52,0.96))",
                border: "1px solid rgba(96,165,250,0.10)",
                boxShadow:
                  "0 10px 24px rgba(2,6,23,0.20), inset 0 1px 0 rgba(255,255,255,0.03)",
              }}
            >
              <div
                className="compare-decision-label"
                style={{
                  fontSize: "0.95rem",
                  fontWeight: 700,
                  color: "#f8fafc",
                  marginBottom: "8px",
                }}
              >
                {card.label}
              </div>
              <div
                className={`compare-decision-value ${card.tone}`}
                style={{
                  ...getToneStyle(card.tone),
                  display: "inline-flex",
                  alignItems: "center",
                  padding: "6px 10px",
                  borderRadius: "999px",
                  fontWeight: 800,
                  fontSize: "0.98rem",
                  marginBottom: "10px",
                }}
              >
                {card.symbol}
              </div>
              <p
                style={{
                  margin: 0,
                  color: "rgba(226,232,240,0.92)",
                  lineHeight: 1.55,
                  fontSize: "0.98rem",
                }}
              >
                {card.description}
              </p>
            </div>
          ))}
        </div>

        {summary && (
          <div
            className="compare-summary-box"
            style={{
              position: "relative",
              zIndex: 1,
              marginBottom: "20px",
              padding: "18px 18px 16px",
              borderRadius: "18px",
              background:
                "linear-gradient(135deg, rgba(8,36,64,0.96), rgba(5,27,48,0.94))",
              border: "1px solid rgba(34,211,238,0.22)",
              boxShadow:
                "0 12px 30px rgba(2,6,23,0.22), inset 0 0 0 1px rgba(249,115,22,0.06)",
            }}
          >
            <div
              className="compare-summary-headline"
              style={{
                fontWeight: 800,
                fontSize: "1.05rem",
                color: "#f8fbff",
                marginBottom: "8px",
              }}
            >
              {summary.headline}
            </div>
            <p
              style={{
                margin: 0,
                color: "rgba(226,232,240,0.95)",
                lineHeight: 1.7,
                fontSize: "1rem",
              }}
            >
              {summary.text}
            </p>
          </div>
        )}

        <div
          className="firepulse-interactive-panel"
          style={{
            position: "relative",
            zIndex: 1,
            borderRadius: "22px",
            padding: "18px",
            background:
              "linear-gradient(180deg, rgba(10,23,49,0.98), rgba(7,19,41,0.98))",
            border: "1px solid rgba(96,165,250,0.12)",
            boxShadow:
              "0 12px 30px rgba(2,6,23,0.24), inset 0 1px 0 rgba(255,255,255,0.03)",
          }}
        >
          <div
            className="firepulse-interactive-header"
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: "12px",
              flexWrap: "wrap",
              marginBottom: "16px",
            }}
          >
            <div
              className="firepulse-mini-badge"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "8px",
                padding: "8px 14px",
                borderRadius: "999px",
                background:
                  "linear-gradient(135deg, rgba(30,64,175,0.42), rgba(249,115,22,0.18))",
                color: "#dbeafe",
                border: "1px solid rgba(96,165,250,0.16)",
                fontWeight: 700,
                fontSize: "0.92rem",
              }}
            >
              Ask FirePulse
            </div>

            <span
              style={{
                color: "#e2e8f0",
                fontWeight: 600,
                fontSize: "1rem",
              }}
            >
              Quick investor-style prompts
            </span>
          </div>

          <div
            className="firepulse-prompt-grid"
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "10px",
              marginBottom: "18px",
            }}
          >
            {Object.entries(replies).map(([key, item]) => (
              <AppButton
                key={key}
                type="button"
                variant={activePrompt === key ? "primary" : "secondary"}
                className={`firepulse-prompt-chip ${
                  activePrompt === key ? "active" : ""
                }`}
                onClick={() => setActivePrompt(key)}
              >
                {item.question}
              </AppButton>
            ))}
          </div>

          <div
            className="firepulse-response-box"
            style={{
              padding: "18px",
              borderRadius: "18px",
              background:
                "linear-gradient(180deg, rgba(17,24,39,0.72), rgba(15,23,42,0.86))",
              border: "1px solid rgba(96,165,250,0.10)",
              boxShadow: "inset 0 1px 0 rgba(255,255,255,0.03)",
            }}
          >
            <div
              className="firepulse-response-question"
              style={{
                color: "#93c5fd",
                fontSize: "1.02rem",
                fontWeight: 800,
                marginBottom: "10px",
              }}
            >
              {activeReply?.question}
            </div>
            <div
              className="firepulse-response-answer"
              style={{
                color: "#e2e8f0",
                lineHeight: 1.75,
                fontSize: "1rem",
                fontWeight: 500,
              }}
            >
              {activeReply?.answer}
            </div>
          </div>
        </div>
      </div>
    </SectionCard>
  );
}

export default CompareInsightsPanel;