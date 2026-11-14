# ⚡ Stock Signal App (BUY / SELL Technical Indicator Web App)

A modern, high-performance web application that computes real-time stock technical indicators (EMA 20/50, RSI 14, MACD 12/26/9), generates automated **BUY / SELL / HOLD** signals, runs a trading backtest, and visualizes interactive multi-panel candlestick charts.

---

## 🚀 Features

- **Automated Technical Indicator Engine**:
  - **EMA 20 & EMA 50**: Trend detection and crossover tracking.
  - **RSI (14)**: Relative Strength Index using Wilder's exponential smoothing with 30/70 thresholds.
  - **MACD (12, 26, 9)**: Convergence/divergence line, signal line, and colored volume histogram.
- **Rule-Based Signal Strategy**:
  - **BUY**: EMA 20 crosses above EMA 50 **AND** RSI < 70 **AND** MACD line > signal line.
  - **SELL**: EMA 20 crosses below EMA 50 **OR** (RSI > 70 **AND** MACD crosses below signal line).
  - **HOLD**: Otherwise.
- **Trading Backtest Simulator**:
  - Calculates Strategy Return %, Buy & Hold Return %, Win Rate %, and total completed trades.
- **Interactive Plotly.js Multi-Panel Chart**:
  - Candlestick price chart with overlayed EMA lines and distinct green up-triangles (BUY) and red down-triangles (SELL).
  - Synchronized RSI subplot with overbought/oversold levels.
  - MACD subplot with signal line and dynamic histogram bars.
- **Last 10 Signals Table**:
  - History of recent market sessions with technical indicator values.
- **Global & Indian Stock Market Support**:
  - Supports NSE stocks (`.NS`), BSE stocks (`.BO`), and US equities (`AAPL`, `MSFT`, `TSLA`, etc.).
- **Zero-Build Lightweight Frontend**:
  - Pure HTML5, modern CSS, and vanilla JavaScript powered by Plotly.js CDN.
  - Mobile-responsive dark mode UI.

---

## 📁 Project Structure

```text
Indicator_App/
├── api/
│   └── index.py            # FastAPI backend (indicators, signals, backtest, REST endpoints)
├── public/
│   └── index.html          # Interactive dark-theme dashboard with Plotly.js
├── requirements.txt        # Pinned Python dependencies (lightweight, no bloated libraries)
├── vercel.json             # Vercel serverless routing configuration
├── .gitignore              # Ignores venv, caches, and environment files
└── README.md               # Documentation and deployment guide
```

---

## 🛠️ Local Development

### 1. Prerequisites
- Python 3.9+ installed
- Git installed

### 2. Setup Virtual Environment

```bash
# Clone the repository
git clone https://github.com/Lumora-stack/Indicator_App.git
cd Indicator_App

# Create virtual environment
python -m venv venv

# Activate virtual environment
# On Windows (PowerShell):
.\venv\Scripts\Activate.ps1
# On macOS / Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt
```

### 3. Run the Application

```bash
uvicorn api.index:app --reload --port 8000
```

Open your browser and navigate to:
- **Web Dashboard**: `http://localhost:8000/`
- **Health Check API**: `http://localhost:8000/api/health`
- **Signal API**: `http://localhost:8000/api/signal?ticker=TCS.NS&period=1y&interval=1d`
- **Interactive Swagger Docs**: `http://localhost:8000/docs`

---

## 🌐 Deploying to Vercel

### Option A: Using Vercel CLI (Recommended)

1. Install Vercel CLI if you haven't already:
   ```bash
   npm install -g vercel
   ```
2. Log in to Vercel:
   ```bash
   vercel login
   ```
3. Deploy to production:
   ```bash
   vercel --prod
   ```
   Accept default options (Vercel automatically detects the Python runtime from `api/index.py` and serves `public/` as static assets).

### Option B: Deploy via Vercel Dashboard (GitHub Integration)

1. Push your repository to GitHub: `https://github.com/Lumora-stack/Indicator_App`
2. Go to [vercel.com/new](https://vercel.com/new).
3. Import the `Indicator_App` repository.
4. Leave Framework Preset as **Other** and root directory as `./`.
5. Click **Deploy**.

---

## 📡 API Reference

### `GET /api/health`
Returns system status.
```json
{
  "status": "ok"
}
```

### `GET /api/signal`
Query Parameters:
- `ticker` (string, default: `TCS.NS`): Ticker symbol. Use `.NS` for NSE stocks, `.BO` for BSE, or plain symbol for US stocks (e.g. `AAPL`).
- `period` (string, default: `1y`): Time horizon (`1mo`, `3mo`, `6mo`, `1y`, `2y`, `5y`, `max`).
- `interval` (string, default: `1d`): Data interval (`1d`, `1wk`, `1mo`).

Response includes:
- `ticker`, `latest_signal`, `date`, `close_price`
- `backtest_stats`: strategy return %, buy & hold return %, win rate %, trade log
- `last_10_signals`: historical signals & indicator values
- Numerical series arrays: `dates`, `open`, `high`, `low`, `close`, `ema20`, `ema50`, `rsi`, `macd`, `macd_signal`, `macd_hist`
- `buy_points` & `sell_points`: coordinates for chart overlays

---

## ⚠️ Disclaimer

*This application is for educational and informational purposes only. It is not financial or investment advice. Always conduct your own research before making financial decisions.*
