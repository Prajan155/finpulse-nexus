<div align="center">

# 📈 FinPulse Nexus

### AI-Powered Stock Intelligence and Portfolio Analytics Platform

A prototype full-stack platform that unifies real-time streamed market data, fundamental analysis, portfolio tracking, ARIMA forecasting, and a RAG-powered AI assistant (**FirePulse**) for Indian and US equity markets.

![Status](https://img.shields.io/badge/Status-Prototype-orange)
![License](https://img.shields.io/badge/License-All%20Rights%20Reserved-red)
![React](https://img.shields.io/badge/React-18.2-61DAFB?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-5.0-646CFF?logo=vite&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind-3.4-06B6D4?logo=tailwindcss&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-0.104-009688?logo=fastapi&logoColor=white)
![Python](https://img.shields.io/badge/Python-3.11-3776AB?logo=python&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15.4-4169E1?logo=postgresql&logoColor=white)
![Redis](https://img.shields.io/badge/Redis-7.2-DC382D?logo=redis&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white)

</div>

---

## 📖 About

Retail investors usually juggle half a dozen tools to research a single stock: one app for prices, another for financial statements, another for news, and another for comparisons. Raw numbers like P/E or EV/EBITDA also mean little without context.

**FinPulse Nexus** brings all of this into one interface and adds an AI layer that turns data into insight. This repository contains a working **prototype** that demonstrates the core idea.

> ⚠️ **Disclaimer:** FinPulse Nexus is a prototype and an analytical aid, not regulated financial advice. AI outputs and forecasts are statistical or generative estimates and may deviate materially from actual market outcomes. The platform does **not** support live trade execution.

---

## 🚫 Project Status

This project is **not planned for public launch or deployment**. It is a prototype built to demonstrate the idea and the engineering behind it, and it is shared here for viewing and learning purposes only. It is not a live service, and no hosted version will be offered.

All rights reserved. Please do not copy, redistribute, or build products from this code or its concepts without written permission.

---

## ✨ Features

| Module | Description |
|---|---|
| 👀 **Watchlist & Real-Time Tracker** | Multiple named watchlists, live streamed prices via WebSocket, change %, intraday range, volume, and price alerts |
| 📊 **Financial Ratio Analysis** | 12 ratios across valuation, profitability, leverage, and efficiency, shown against sector benchmarks with 8-quarter sparklines |
| 💼 **Portfolio Management** | Holdings, real-time P&L, sector and geographic allocation donut charts, and performance attribution |
| 🤖 **FirePulse AI Assistant** | RAG-based chat assistant (Gemini + ChromaDB) for stock Q&A, concept explanations, comparisons, portfolio analysis, and research summaries |
| ⚖️ **Stock Comparison** | Compare up to 4 stocks with ratio tables, rebased price charts, a radar chart, and an AI summary |
| 🔮 **Price Forecasting** | ARIMA with automatic order selection (AIC): 30-day forecast with 95% confidence intervals. Backtested average MAPE of ~1.98% and ~67% directional accuracy across 20 stocks |
| 🔐 **Security** | JWT access/refresh tokens, bcrypt hashing, rate limiting, CORS, and per-user data isolation |

**Markets covered:** 🇮🇳 NSE (via Upstox, Yahoo Finance) and 🇺🇸 NYSE/NASDAQ (via Finnhub, Yahoo Finance)

---

---

## 📸 Screenshots

### Dashboard & Watchlist & Login page 
![Dashboard]
<img width="1894" height="902" alt="Screenshot 2026-07-24 175358" src="https://github.com/user-attachments/assets/bcce21a6-62d2-4677-bd17-fb37ee548311" />
<img width="1903" height="905" alt="Screenshot 2026-07-24 175428" src="https://github.com/user-attachments/assets/3409fb99-24c1-42e4-bdc7-783c880945b0" />
<img width="1756" height="882" alt="Screenshot 2026-07-24 182051" src="https://github.com/user-attachments/assets/ed4ca618-6eb5-4f91-ae82-c5d430ed16a0" />
<img width="1897" height="908" alt="Screenshot 2026-07-24 182317" src="https://github.com/user-attachments/assets/c91c54d7-7fad-455b-882e-496868eef59c" />
<img width="1696" height="577" alt="Screenshot 2026-07-24 182350" src="https://github.com/user-attachments/assets/2f7a4a61-0cf3-4b2a-88a9-94c5f58a34f8" />


### Financial Ratio Analysis
![Financial Ratios]
<img width="1754" height="895" alt="Screenshot 2026-07-24 182428" src="https://github.com/user-attachments/assets/367ac878-d6d2-4265-b443-4af9b14612fd" />
<img width="1637" height="739" alt="Screenshot 2026-07-24 182703" src="https://github.com/user-attachments/assets/32a3d706-728f-4973-a023-cee2b8071c7a" />
<img width="1897" height="908" alt="Screenshot 2026-07-24 182317" src="https://github.com/user-attachments/assets/8fe8a276-4015-409d-b904-8283c92ea8ac" />


### Portfolio Management
![Portfolio]
<img width="1642" height="587" alt="Screenshot 2026-07-24 182719" src="https://github.com/user-attachments/assets/278510f1-7cf5-4288-bc63-40373c323735" />
<img width="1641" height="835" alt="Screenshot 2026-07-24 182730" src="https://github.com/user-attachments/assets/374ed4b7-44a7-46f2-b103-2838d3e9583c" />
<img width="1635" height="613" alt="Screenshot 2026-07-24 182744" src="https://github.com/user-attachments/assets/606cc4f6-0fb8-4143-8806-b53f6891b5ff" />
<img width="1625" height="554" alt="Screenshot 2026-07-24 182832" src="https://github.com/user-attachments/assets/6e2759a0-010b-4d68-8200-88b469fde691" />
<img width="1663" height="843" alt="Screenshot 2026-07-24 182911" src="https://github.com/user-attachments/assets/93e7056e-0aed-4a02-8ffa-fe553464199f" />
<img width="1650" height="845" alt="Screenshot 2026-07-24 182925" src="https://github.com/user-attachments/assets/a4b36d81-f416-4f69-9a1f-aca30b6a3b8b" />


### FirePulse AI Assistant
![FirePulse]
<img width="1633" height="429" alt="Screenshot 2026-07-24 182515" src="https://github.com/user-attachments/assets/1bdfe60f-7523-4028-bd33-fa0c3258f43a" />
<img width="1609" height="854" alt="Screenshot 2026-07-24 182938" src="https://github.com/user-attachments/assets/476ea9fe-281a-4be5-b1cb-1d8584097940" />


### Stock Comparison
![Stock Comparison]
<img width="1663" height="843" alt="Screenshot 2026-07-24 182911" src="https://github.com/user-attachments/assets/113e014f-15de-4ac3-af36-7364e0c1d73b" />
<img width="1650" height="845" alt="Screenshot 2026-07-24 182925" src="https://github.com/user-attachments/assets/f68bdbb0-29d7-40c3-b0f3-2d72932942f0" />
<img width="1603" height="639" alt="Screenshot 2026-07-24 182955" src="https://github.com/user-attachments/assets/563c5cb4-cf74-4e4a-a340-29761fc74496" />


### Price Forecasting
![Forecast]
<img width="1603" height="639" alt="Screenshot 2026-07-24 182955" src="https://github.com/user-attachments/assets/6d36e200-3c8f-4d54-b8e7-d835cd586e13" />
<img width="1696" height="577" alt="Screenshot 2026-07-24 182350" src="https://github.com/user-attachments/assets/00da3784-b3e8-4b31-8cbb-8d4a414b0072" />
<img width="1897" height="908" alt="Screenshot 2026-07-24 182317" src="https://github.com/user-attachments/assets/bf3f6b86-4bb6-4a71-a64d-e0160de0d774" />


## 🏗️ Architecture

FinPulse Nexus follows a three-tier architecture:

```
┌──────────────────────────────────────────────────────┐
│  CLIENT LAYER        React + Vite + Tailwind + Recharts │
│  Dashboard · Portfolio · FirePulse Chat Widget         │
└───────────────────────┬──────────────────────────────┘
                        │  HTTPS / REST / WebSocket
┌───────────────────────▼──────────────────────────────┐
│  APPLICATION LAYER   FastAPI (Python 3.11)             │
│  Auth · Market Data · Portfolio · AI Engine · Forecast │
│  Celery workers (background jobs)                      │
└───────────────────────┬──────────────────────────────┘
                        │
┌───────────────────────▼──────────────────────────────┐
│  DATA LAYER   PostgreSQL · ChromaDB (vectors) · Redis  │
└───────────────────────┬──────────────────────────────┘
                        │
┌───────────────────────▼──────────────────────────────┐
│  EXTERNAL SERVICES   Finnhub · Upstox · Yahoo Finance  │
│                      Google Gemini API                 │
└──────────────────────────────────────────────────────┘
```

### FirePulse RAG Pipeline

1. Sanitize the query, detect intent, and extract stock symbols
2. Embed the query with `text-embedding-gecko` (768-dim)
3. Retrieve the top-5 similar documents from ChromaDB (relevance > 0.75)
4. Assemble the prompt: system prompt + context + live stock data + portfolio context
5. Call Gemini 1.5 Pro (temperature 0.2, max tokens 2048, streaming)
6. Post-process the response, append the disclaimer, and log it to PostgreSQL

### Forecasting Pipeline

1. Fetch the last 252 trading days of closing prices
2. Run the Augmented Dickey-Fuller test and difference if non-stationary
3. Grid search ARIMA(p, d, q) with p∈{0–3}, d∈{0,1}, q∈{0–3}, selecting by AIC
4. Fit with maximum likelihood estimation
5. Return a 30-day forecast with 95% confidence intervals

---

## 🧰 Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18.2, Vite 5.0, Tailwind CSS 3.4, Recharts 2.8, Axios 1.6 |
| Backend | FastAPI 0.104, SQLAlchemy 2.0, Pydantic, Celery 5.3 |
| Databases | PostgreSQL 15.4, ChromaDB 0.4, Redis 7.2 |
| AI / ML | Google Gemini 1.5 Pro, text-embedding-gecko, Statsmodels (ARIMA) 0.14 |
| Auth | PyJWT, bcrypt (cost factor 12) |
| Market Data | Finnhub API, yfinance, Upstox API v2 |
| DevOps | Docker, Docker Compose, nginx |
| Testing | pytest, Vitest, React Testing Library, Locust |

---

## 🗄️ Database Design

Core entities: `users`, `portfolios`, `holdings`, `stocks`, `watchlist_items`, `price_history`, `price_forecasts`, `ai_queries`, `query_context`.

```
users ──< portfolios ──< holdings >── stocks ──< price_history
  │                                      │──< price_forecasts
  ├──< watchlist_items >─────────────────┘
  └──< ai_queries ──< query_context
```

---

## 🚀 Getting Started

> **Note:** Replace the placeholders below with your actual repo URL, folder names, and commands.

### Prerequisites

- Python 3.11+
- Node.js 18+
- PostgreSQL 15+
- Redis 7+
- Docker and Docker Compose (optional, recommended)
- API keys: **Finnhub**, **Upstox**, **Google Gemini**

### 1. Clone the repository

```bash
git clone https://github.com/<your-username>/<your-repo>.git
cd <your-repo>
```

### 2. Configure environment variables

Create a `.env` file in the backend directory:

```env
# Database
DATABASE_URL=postgresql://user:password@localhost:5432/finpulse
REDIS_URL=redis://localhost:6379/0

# Auth
JWT_SECRET_KEY=your_secret_key
ACCESS_TOKEN_EXPIRE_MINUTES=15
REFRESH_TOKEN_EXPIRE_DAYS=7

# External APIs
FINNHUB_API_KEY=your_finnhub_key
UPSTOX_API_KEY=your_upstox_key
GEMINI_API_KEY=your_gemini_key

# CORS
FRONTEND_ORIGIN=http://localhost:5173
```

### 3a. Run with Docker (recommended)

```bash
docker-compose up --build
```

### 3b. Run manually

**Backend**

```bash
cd backend
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload
```

**Celery worker**

```bash
celery -A app.worker worker --loglevel=info
```

**Frontend**

```bash
cd frontend
npm install
npm run dev
```

- Frontend: `http://localhost:5173`
- API docs (Swagger): `http://localhost:8000/docs`

---

## 🔌 API Endpoints

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| POST | `/auth/register` | Create a new account | ✅ |
| POST | `/auth/login` | Log in and receive tokens | ✅ |
| POST | `/auth/refresh` | Refresh the access token | Refresh token |
| GET | `/stocks/search?q={query}` | Search by name or ticker | ✅ |
| GET | `/stocks/{ticker}/quote` | Real-time quote | ✅ |
| GET | `/stocks/{ticker}/history` | Historical OHLCV data | ✅ |
| GET | `/stocks/{ticker}/ratios` | Financial ratios | ✅ |
| GET | `/stocks/{ticker}/forecast` | ARIMA price forecast | ✅ |
| GET | `/portfolios` | List portfolios | ✅ |
| POST | `/portfolios` | Create a portfolio | ✅ |
| GET | `/portfolios/{id}` | Portfolio with holdings and P&L | ✅ |
| POST | `/portfolios/{id}/holdings` | Add a holding | ✅ |
| PUT | `/portfolios/{id}/holdings/{hid}` | Update a holding | ✅ |
| DELETE | `/portfolios/{id}/holdings/{hid}` | Remove a holding | ✅ |
| POST | `/ai/query` | Submit a FirePulse query | ✅ |
| GET | `/ai/history` | AI query history | ✅ |
| GET | `/watchlist` | Get watchlists | ✅ |
| POST | `/watchlist/items` | Add a stock to a watchlist | ✅ |

---

## 🔒 Security

- **Auth:** stateless JWT with a 15-minute access token and a 7-day refresh token
- **Passwords:** bcrypt, cost factor 12
- **Transport:** HTTPS with HSTS
- **Validation:** Pydantic models on all endpoints
- **SQL injection:** SQLAlchemy parameterized queries
- **Rate limiting:** nginx, 100 req/min (authenticated) and 10 req/min (unauthenticated) per IP
- **Data isolation:** every portfolio and holdings query is filtered by the authenticated `user_id`
- **Resilience:** exponential backoff (1s, 2s, 4s) with a circuit breaker and Redis cache fallback

---

## 🧪 Testing

```bash
# Backend
cd backend && pytest --cov

# Frontend
cd frontend && npm run test
```

**Results:** 286 tests, 100% pass rate, 93% overall coverage.

### ARIMA Validation (90/10 train–test split, 20 stocks)

| Stock | Market | MAPE | Directional Accuracy |
|---|---|---|---|
| Reliance Industries | NSE | 2.31% | 64% |
| Infosys | NSE | 1.87% | 67% |
| HDFC Bank | NSE | 2.05% | 65% |
| TCS | NSE | 1.94% | 68% |
| Apple Inc. | NASDAQ | 1.62% | 71% |
| Microsoft Corp. | NASDAQ | 1.54% | 72% |
| Alphabet Inc. | NASDAQ | 1.79% | 69% |
| **Average (all 20)** | Mixed | **1.98%** | **67%** |

---

## 📊 Performance

Load tested with Locust (10–500 concurrent users):

| Endpoint | Avg (100 users) | P95 (100 users) | P95 (500 users) | Error Rate |
|---|---|---|---|---|
| Watchlist / Quote | 87 ms | 142 ms | 389 ms | 0.01% |
| Portfolio Dashboard | 134 ms | 218 ms | 512 ms | 0.02% |
| Financial Ratios | 195 ms | 341 ms | 678 ms | 0.04% |
| AI Query (FirePulse) | 1,240 ms | 2,100 ms | 3,800 ms | 0.15% |
| Price Forecast (ARIMA) | 2,340 ms | 3,900 ms | 7,200 ms | 0.08% |
| Stock Search | 68 ms | 112 ms | 287 ms | 0.00% |

**Usability study (12 participants):** 92–100% task success rates, with satisfaction scores of 4.3–4.9 out of 5.

---

## 🗺️ Roadmap

**Phase 2**
- [x] WebSocket real-time streaming
- [ ] LSTM and ensemble forecasting models
- [ ] News and social sentiment analysis
- [ ] React Native mobile app

**Phase 3**
- [ ] Read-only broker integration (Zerodha, Upstox, Angel One)
- [ ] Multi-tenant SaaS / white-labelling
- [ ] Options analytics (Greeks, IV surfaces)
- [ ] Tax-loss harvesting assistant

---

## ⚠️ Limitations

- Prototype: not production-hardened
- No live trade execution
- No derivatives, fixed income, commodities, or crypto (yet)
- AI responses are bounded by the Gemini context window and the ChromaDB knowledge base
- Forecasts are statistical projections based on historical prices. They are not guarantees, and actual prices may differ materially

---

## 👤 Author

**Prajan S**

---

## 📚 Key References

- Box & Jenkins (1976). *Time Series Analysis: Forecasting and Control.*
- Lewis et al. (2020). *Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks.* NeurIPS.
- Lopez de Prado (2018). *Advances in Financial Machine Learning.*
- Hochreiter & Schmidhuber (1997). *Long Short-Term Memory.*

---

## 📄 License

Copyright © 2026 S Prajan. All rights reserved. See the [LICENSE](LICENSE) file for details.
