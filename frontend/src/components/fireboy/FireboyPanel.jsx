import { useEffect, useMemo, useState } from "react";
import { askFirePulse } from "../../api/client";
import { getWatchlist } from "../../services/watchlistService";
import ReactMarkdown from "react-markdown";

function useTypingText(text, speed = 8, enabled = true) {
  const [display, setDisplay] = useState("");

  useEffect(() => {
    const safeText = String(text || "");

    if (!enabled) {
      setDisplay(safeText);
      return;
    }

    setDisplay("");

    if (!safeText) return;

    let i = 0;
    const interval = window.setInterval(() => {
      i += 1;
      setDisplay(safeText.slice(0, i));

      if (i >= safeText.length) {
        window.clearInterval(interval);
      }
    }, speed);

    return () => window.clearInterval(interval);
  }, [text, speed, enabled]);

  return display;
}

function normalizeWatchlistItems(items) {
  if (!Array.isArray(items)) return [];

  const out = [];
  for (const item of items) {
    const symbol =
      typeof item === "string"
        ? item
        : item?.symbol || item?.ticker || item?.code || "";

    const cleaned = String(symbol || "").trim().toUpperCase();
    if (cleaned && !out.includes(cleaned)) {
      out.push(cleaned);
    }
  }

  return out.slice(0, 25);
}

function arraysEqual(a = [], b = []) {
  if (a === b) return true;
  if (!Array.isArray(a) || !Array.isArray(b)) return false;
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i += 1) {
    if (a[i] !== b[i]) return false;
  }
  return true;
}

function FirePulsePanel({
  title = "FirePulse Intelligence",
  subtitle = "AI-powered decision insights",
  summary = {},
  symbol = "",
  compareSymbols = null,
  portfolio = null,
  watchlist = null,
}) {
  const [mode, setMode] = useState("chat");
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState(null);
  const [error, setError] = useState("");
  const [latestAnswer, setLatestAnswer] = useState("");
  const [watchlistState, setWatchlistState] = useState(
    normalizeWatchlistItems(watchlist)
  );

  const typedAnswer = useTypingText(latestAnswer, 7, !!latestAnswer);

  useEffect(() => {
    if (!Array.isArray(watchlist)) return;

    const normalized = normalizeWatchlistItems(watchlist);

    setWatchlistState((prev) => {
      if (arraysEqual(prev, normalized)) return prev;
      return normalized;
    });
  }, [watchlist]);

  useEffect(() => {
    let cancelled = false;

    async function loadWatchlist() {
      try {
        const data = await getWatchlist();
        if (cancelled) return;

        const rawItems = Array.isArray(data)
          ? data
          : Array.isArray(data?.items)
          ? data.items
          : Array.isArray(data?.watchlist)
          ? data.watchlist
          : [];

        const normalized = normalizeWatchlistItems(rawItems);

        setWatchlistState((prev) => {
          if (arraysEqual(prev, normalized)) return prev;
          return normalized;
        });
      } catch (err) {
        console.warn("Failed to load watchlist for FirePulse:", err);
      }
    }

    loadWatchlist();

    const interval = window.setInterval(() => {
      loadWatchlist();
    }, 30000);

    return () => {
      cancelled = true;
      window.clearInterval(interval);
    };
  }, []);

  const normalizedCompareSymbols = useMemo(() => {
    if (!Array.isArray(compareSymbols)) return [];
    return [
      ...new Set(
        compareSymbols
          .map((s) => String(s || "").trim().toUpperCase())
          .filter(Boolean)
      ),
    ].slice(0, 2);
  }, [compareSymbols]);

  const portfolioCount = Array.isArray(portfolio) ? portfolio.length : 0;
  const watchlistCount = Array.isArray(watchlistState)
    ? watchlistState.length
    : 0;
  const isCompareMode = normalizedCompareSymbols.length === 2;
  const isPortfolioMode = !isCompareMode && portfolioCount > 0;
  const activeModeLabel = isCompareMode
    ? "compare"
    : isPortfolioMode
    ? "portfolio"
    : symbol
    ? "single"
    : "general";

  const summaryText = useMemo(() => {
    if (isCompareMode) {
      return `FirePulse Compare is ready for ${normalizedCompareSymbols.join(
        " vs "
      )}. Ask for a winner, valuation gap, risks, or long-term outlook.`;
    }

    if (isPortfolioMode) {
      return `FirePulse Portfolio is ready to analyze ${portfolioCount} holdings for diversification, concentration, and rebalance ideas.`;
    }

    const best = summary?.best || "No best move yet";
    const risk = summary?.risk || "Risk not available";
    const top = summary?.top || "No top signal";
    const avoid = summary?.avoid || "No avoid signal";
    return `FirePulse AI indicates ${best}. Risk: ${risk}. Signal: ${top}. Avoid: ${avoid}.`;
  }, [
    summary,
    isCompareMode,
    isPortfolioMode,
    normalizedCompareSymbols,
    portfolioCount,
  ]);

  const quickPrompts = useMemo(() => {
    if (isCompareMode) {
      return [
        `Which is the better investment: ${normalizedCompareSymbols[0]} or ${normalizedCompareSymbols[1]}?`,
        `Compare the risks of ${normalizedCompareSymbols[0]} and ${normalizedCompareSymbols[1]}.`,
        "Which stock looks more fairly valued right now?",
        "Give me a final verdict between these two stocks.",
      ];
    }

    if (isPortfolioMode) {
      return [
        "What are the biggest risks in my portfolio?",
        "Should I rebalance this portfolio?",
        "How diversified is my portfolio?",
        "Which holding looks weakest right now?",
      ];
    }

    return [
      "What is the investment verdict for this stock?",
      "Explain the main risks in this stock.",
      "Is this stock overvalued or fairly valued?",
      "Summarize the business and outlook.",
    ];
  }, [isCompareMode, isPortfolioMode, normalizedCompareSymbols]);

  const quickInsights = useMemo(() => {
    if (isCompareMode) {
      return [
        { key: "mode", label: "Mode", value: "Compare 2 stocks" },
        {
          key: "symbols",
          label: "Comparing",
          value: normalizedCompareSymbols.join(" vs ") || "—",
        },
        {
          key: "focus",
          label: "AI focus",
          value: "Winner • risks • valuation",
        },
      ];
    }

    if (isPortfolioMode) {
      return [
        { key: "mode", label: "Mode", value: "Portfolio analysis" },
        { key: "holdings", label: "Holdings", value: String(portfolioCount) },
        {
          key: "focus",
          label: "AI focus",
          value: "Risk • diversification • rebalance",
        },
      ];
    }

    return [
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
        key: "watchlist",
        label: "Watchlist",
        value: watchlistCount ? `${watchlistCount} tracked` : "No tracked stocks",
      },
    ];
  }, [
    isCompareMode,
    isPortfolioMode,
    portfolioCount,
    summary,
    watchlistCount,
    normalizedCompareSymbols,
  ]);

  const handleAsk = async (forcedQuestion = "") => {
    const finalQuestion = (forcedQuestion || question).trim();
    if (!finalQuestion) return;

    try {
      setLoading(true);
      setError("");
      setLatestAnswer("");
      setResponse(null);

      const res = await askFirePulse(
        finalQuestion,
        symbol || null,
        isCompareMode ? normalizedCompareSymbols : null,
        isPortfolioMode ? portfolio : null,
        watchlistState
      );

      setResponse(res);
      setLatestAnswer(res?.answer || "");
      setQuestion(finalQuestion);
      setMode("chat");
    } catch (err) {
      console.error(err);
      setError(err.message || "Failed to get FirePulse response");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="section-card ultra-firepulse-card ultra-firepulse-panel-v2">
      <div className="firepulse-bg-glow" />

      <div className="firepulse-header firepulse-header-v2">
        <div className="firepulse-header-left">
          <div className="firepulse-icon firepulse-icon-v2">🔥</div>

          <div className="firepulse-heading-block">
            <span className="section-kicker">LIVE AI ENGINE</span>
            <h3 className="firepulse-title">{title}</h3>
            <p className="firepulse-subtitle">{subtitle}</p>
          </div>
        </div>

        <div className="firepulse-badges firepulse-badges-v2">
          {symbol ? <span className="fp-badge">{symbol}</span> : null}

          {isCompareMode ? (
            <span className="fp-badge green">
              {normalizedCompareSymbols.join(" vs ")}
            </span>
          ) : null}

          {isPortfolioMode ? (
            <span className="fp-badge purple">
              Portfolio • {portfolioCount} holdings
            </span>
          ) : null}

          {watchlistCount > 0 ? (
            <span className="fp-badge blue">Watchlist • {watchlistCount}</span>
          ) : null}

          <span className="fp-badge subtle">{activeModeLabel} mode</span>
        </div>
      </div>

      <div className="firepulse-summary-bar firepulse-summary-bar-v2">
        <span className={`pulse-dot ${loading ? "loading" : ""}`} />
        <p>{loading ? "FirePulse is analyzing..." : summaryText}</p>
      </div>

      <div className="firepulse-mode-switch firepulse-mode-switch-v2">
        <button
          type="button"
          className={`firepulse-tab ${mode === "chat" ? "active green" : ""}`}
          onClick={() => setMode("chat")}
        >
          Ask AI
        </button>

        <button
          type="button"
          className={`firepulse-tab ${mode === "summary" ? "active orange" : ""}`}
          onClick={() => setMode("summary")}
        >
          Summary
        </button>

        <button
          type="button"
          className={`firepulse-tab ${mode === "actions" ? "active blue" : ""}`}
          onClick={() => setMode("actions")}
        >
          Actions
        </button>
      </div>

      <div className="firepulse-content">
        {mode === "chat" ? (
          <div className="firepulse-chat-shell firepulse-chat-shell-v2">
            <div className="firepulse-chat-grid">
              <div className="firepulse-chat-composer">
                <div className="firepulse-composer-head">
                  <span className="firepulse-composer-kicker">Prompt Builder</span>
                  <h4 className="firepulse-composer-title">Ask FirePulse</h4>
                </div>

                <textarea
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder={
                    isCompareMode
                      ? `Ask FirePulse to compare ${normalizedCompareSymbols.join(
                          " and "
                        )}...`
                      : isPortfolioMode
                      ? "Ask FirePulse about diversification, risk, or rebalancing..."
                      : symbol
                      ? `Ask FirePulse about ${symbol}...`
                      : "Ask FirePulse about valuation, risks, outlook, or business..."
                  }
                  rows={4}
                  className="firepulse-textarea firepulse-textarea-v2"
                />

                <div className="firepulse-quick-prompts firepulse-quick-prompts-v2">
                  {quickPrompts.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => handleAsk(prompt)}
                      className="firepulse-prompt-chip firepulse-prompt-chip-v2"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>

                <div className="firepulse-chat-footer firepulse-chat-footer-v2">
                  <div className="firepulse-context-note">
                    {isCompareMode
                      ? `FirePulse will compare ${normalizedCompareSymbols.join(
                          " vs "
                        )} using structured data + RAG context`
                      : isPortfolioMode
                      ? "FirePulse will use portfolio context + watchlist context + RAG knowledge"
                      : symbol
                      ? `FirePulse will use live stock data + watchlist context + RAG context for ${symbol}`
                      : "FirePulse will use available stock context, watchlist context, and knowledge base"}
                  </div>

                  <button
                    type="button"
                    onClick={() => handleAsk()}
                    disabled={loading || !question.trim()}
                    className="firepulse-ask-btn firepulse-ask-btn-v2"
                  >
                    {loading ? "Thinking..." : "Ask FirePulse"}
                  </button>
                </div>
              </div>

              <div className="firepulse-chat-response">
                <div className="firepulse-response-head">
                  <span className="firepulse-composer-kicker">AI Response</span>
                  <h4 className="firepulse-composer-title">FirePulse Output</h4>
                </div>

                {error ? <div className="firepulse-error-box">{error}</div> : null}

                {(loading || typedAnswer) ? (
                  <div className="firepulse-answer-block firepulse-answer-block-v2">
                    <div className="firepulse-answer-box firepulse-answer-box-v2">
                      <div className="firepulse-markdown">
                        <ReactMarkdown>
                          {typedAnswer ||
                            (loading
                              ? "FirePulse is preparing your answer..."
                              : "")}
                        </ReactMarkdown>
                      </div>

                      {(loading ||
                        (typedAnswer && typedAnswer.length < latestAnswer.length)) ? (
                        <span className="firepulse-caret">|</span>
                      ) : null}
                    </div>
                  </div>
                ) : (
                  <div className="firepulse-empty-state">
                    <div className="firepulse-empty-icon">✦</div>
                    <p>Ask a question to generate an AI insight, verdict, or risk summary.</p>
                  </div>
                )}
              </div>
            </div>

            {!loading &&
            Array.isArray(response?.sources) &&
            response.sources.length > 0 ? (
              <div className="firepulse-sources-block firepulse-sources-block-v2">
                <div className="firepulse-sources-heading">AI SOURCES</div>

                <div className="firepulse-sources-grid firepulse-sources-grid-v2">
                  {response.sources.map((src, idx) => (
                    <div
                      key={src.id || `${src.label || "src"}-${idx}`}
                      className="firepulse-source-card firepulse-source-card-v2"
                    >
                      <div className="firepulse-source-top">
                        <b>{src.label || "Source"}</b>

                        {src.topic ? (
                          <span className="firepulse-source-topic">{src.topic}</span>
                        ) : null}
                      </div>

                      {src.preview ? (
                        <p className="firepulse-source-preview">{src.preview}</p>
                      ) : null}

                      {typeof src.score === "number" ? (
                        <div className="firepulse-source-score">
                          Match score: {src.score.toFixed(3)}
                        </div>
                      ) : null}
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        ) : null}

        {mode === "summary" ? (
          <div className="firepulse-summary-grid">
            <div className="firepulse-stat-card">
              <div className="firepulse-stat-label">
                {isCompareMode ? "Mode" : "Best Move"}
              </div>
              <b>{isCompareMode ? "Compare analysis" : summary.best || "—"}</b>
            </div>

            <div className="firepulse-stat-card">
              <div className="firepulse-stat-label">
                {isPortfolioMode ? "Portfolio" : "Risk"}
              </div>
              <b>
                {isPortfolioMode ? `${portfolioCount} holdings` : summary.risk || "—"}
              </b>
            </div>

            <div className="firepulse-stat-card highlight">
              <div className="firepulse-stat-label">
                {isCompareMode ? "Stocks" : "Top Pick"}
              </div>
              <b>
                {isCompareMode
                  ? normalizedCompareSymbols.join(" vs ")
                  : summary.top || "—"}
              </b>
            </div>

            <div className="firepulse-stat-card">
              <div className="firepulse-stat-label">
                {isPortfolioMode ? "AI focus" : "Watchlist"}
              </div>
              <b>
                {isPortfolioMode
                  ? "Rebalance guidance"
                  : watchlistCount
                  ? `${watchlistCount} tracked`
                  : "None"}
              </b>
            </div>
          </div>
        ) : null}

        {mode === "actions" ? (
          <div className="firepulse-actions-grid">
            {quickInsights.map((item) => (
              <div key={item.key} className="firepulse-stat-card">
                <div className="firepulse-stat-label">{item.label}</div>
                <b>{item.value}</b>
              </div>
            ))}
          </div>
        ) : null}
      </div>

      <style>
        {`
          @keyframes firepulseBlink {
            0%, 100% { opacity: 1; }
            50% { opacity: 0.25; }
          }

          .firepulse-markdown h1,
          .firepulse-markdown h2,
          .firepulse-markdown h3,
          .firepulse-markdown h4,
          .firepulse-markdown p {
            margin: 0 0 12px;
          }

          .firepulse-markdown ul,
          .firepulse-markdown ol {
            margin: 0 0 12px 18px;
            padding: 0;
          }

          .firepulse-markdown li {
            margin-bottom: 6px;
          }

          .firepulse-markdown strong {
            color: #ffffff;
            font-weight: 800;
          }

          .firepulse-markdown em {
            color: #cfe8ff;
          }
        `}
      </style>
    </section>
  );
}

export default FirePulsePanel;