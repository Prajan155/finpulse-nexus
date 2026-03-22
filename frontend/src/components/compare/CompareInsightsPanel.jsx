import { useMemo, useState } from "react";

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
      answer: `${best} looks strongest overall right now because it leads the basket on the model recommendation score.`,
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
    <section className="section-card compare-insights-card premium-firepulse-card">
      <div className="firepulse-header premium-firepulse-header">
        <div className="firepulse-avatar premium-firepulse-avatar">
          <div className="firepulse-core">◉</div>
        </div>

        <div>
          <div className="section-kicker">AI Decision Engine</div>
          <h3>FirePulse AI Intelligence</h3>
          <p>Actionable picks from your comparison basket.</p>
        </div>
      </div>

      <div className="compare-decision-grid">
        {cards.map((card) => (
          <div key={card.label} className="compare-decision-card">
            <div className="compare-decision-label">{card.label}</div>
            <div className={`compare-decision-value ${card.tone}`}>
              {card.symbol}
            </div>
            <p>{card.description}</p>
          </div>
        ))}
      </div>

      {summary && (
        <div className="compare-summary-box">
          <div className="compare-summary-headline">{summary.headline}</div>
          <p>{summary.text}</p>
        </div>
      )}

      <div className="firepulse-interactive-panel">
        <div className="firepulse-interactive-header">
          <div className="firepulse-mini-badge">Ask FirePulse</div>
          <span>Quick investor-style prompts</span>
        </div>

        <div className="firepulse-prompt-grid">
          {Object.entries(replies).map(([key, item]) => (
            <button
              key={key}
              type="button"
              className={`firepulse-prompt-chip ${
                activePrompt === key ? "active" : ""
              }`}
              onClick={() => setActivePrompt(key)}
            >
              {item.question}
            </button>
          ))}
        </div>

        <div className="firepulse-response-box">
          <div className="firepulse-response-question">
            {activeReply?.question}
          </div>
          <div className="firepulse-response-answer">
            {activeReply?.answer}
          </div>
        </div>
      </div>
    </section>
  );
}

export default CompareInsightsPanel;