# ⚡ Stock Signal App & Nifty Market Scanner

A modern, high-performance web application and market scanning engine for Indian equities (NSE/BSE) and US stocks. It computes real-time technical indicators (EMA 20/50, RSI 14, MACD 12/26/9, ATR 14), generates automated **BUY / SELL / HOLD** signals, features an automated daily market scanner across Nifty 50 constituents, and provides a **100% private, browser-based portfolio & trailing stop-loss tracker**.

---

## 🚀 Key Features

### 1. Market Scanner (Nifty 50)
- **Batch Processing**: Scans index constituents using `yfinance` in batches with retries and rate-limit safeguards.
- **Strength Scoring (0–100)**: Quantitative scoring reflecting trend alignment, RSI momentum sweet-spots, and MACD divergence.
- **One-Line Plain Explanations**: Generates natural-language reasoning for every stock's signal (e.g. *"EMA20 crossed above EMA50, RSI 61.7, MACD bullish"*).
- **Automated Daily GitHub Action**: Scans the market weekdays at 11:00 UTC (post-market close at 3:30 PM IST), commits updated `results.json` back to the repository, and triggers automated Vercel redeployment.
- **Easily Extensible**: Add more symbols to `scanner/symbols.csv` (e.g. from [Nifty Indices](https://www.niftyindices.com/indices/equity/broad-based-indices/nifty-50)).

### 2. My Holdings & Exit Suggestions (100% Private)
- **Local Storage Only**: Portfolio holdings are stored **exclusively in your browser's `localStorage`** (key `holdings`). No broker API keys, no server-side database, no accounts, and no data tracking.
- **Automated Exit Rules**:
  - **SELL**: Triggered if the technical signal turns SELL, or current price closes below the **trailing stop** (highest close minus $2 \times \text{ATR}$), or P&L falls below the **-8% stop-loss limit**.
  - **BOOK PROFIT**: Suggested when P&L reaches **+15%** and RSI reaches overbought (**> 70**).
  - **HOLD**: When trend remains positive and stop-loss levels are unbreached.
- **Configurable Thresholds**: Stop loss, profit target, and ATR multiplier are defined in a clean configuration object in `scanner.html`.
- **Export & Import**: Full JSON backup and restore capabilities for your portfolio.

### 3. Interactive Plotly.js Visualizations
- 3-panel synchronized candlestick chart with EMA 20 & 50 overlays, green up-triangles (`▲`) for BUY, red down-triangles (`▼`) for SELL.
- Synchronized RSI subplot with 30/70 reference bands.
- MACD line, signal line, and color-coded histogram bars.
- Clicking any stock row in the scanner opens the interactive technical chart in a modal.

---

## 📁 Project Structure

```text
Indicator_App/
├── .github/
│   └── workflows/
│       └── scan.yml        # Daily GitHub Action workflow (weekdays at 11:00 UTC)
├── api/
│   └── index.py            # FastAPI backend (indicators, signals, backtest, /api endpoints)
├── public/
│   ├── scanner.html        # Main Market Scanner & Holdings Tracker dashboard
│   ├── index.html          # Single Stock Deep-Dive Candlestick view
│   └── results.json        # Output of the market scanner
├── scanner/
│   ├── scan.py             # Batch scanner script
│   └── symbols.csv         # Nifty 50 constituents list
├── requirements.txt        # Pinned lightweight dependencies
├── vercel.json             # Vercel serverless routing configuration
├── .gitignore              # Ignores venv, caches, and environment files
└── README.md               # Documentation and guides
```

---

## 🛠️ Local Development

### 1. Setup Virtual Environment

```bash
# Clone the repository
git clone https://github.com/Lumora-stack/Indicator_App.git
cd Indicator_App

# Create and activate virtual environment
python -m venv venv
# On Windows (PowerShell):
.\venv\Scripts\Activate.ps1
# On macOS / Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt
```

### 2. Run Market Scanner Locally

```bash
python scanner/scan.py
```
This downloads Nifty 50 constituents, runs indicator calculations, and generates `public/results.json`.

### 3. Run Web Server

```bash
uvicorn api.index:app --reload --port 8000
```

Open your browser at:
- **Market Scanner & Holdings**: `http://localhost:8000/scanner.html` (or `http://localhost:8000/`)
- **Single Stock View**: `http://localhost:8000/index.html`
- **Health Check**: `http://localhost:8000/api/health`
- **Signal API**: `http://localhost:8000/api/signal?ticker=TCS.NS`

---

## ⚙️ Enabling GitHub Actions Daily Scan

To allow the daily scanner workflow to commit `results.json` back to your GitHub repository:

1. Open your repository on GitHub: `https://github.com/Lumora-stack/Indicator_App`
2. Go to **Settings** > **Actions** > **General**.
3. Scroll down to **Workflow permissions**.
4. Select **Read and write permissions** and check **Allow GitHub Actions to create and approve pull requests**.
5. Click **Save**.
6. Go to the **Actions** tab on GitHub, click **Daily Market Scanner**, and click **Run workflow** to perform the initial scan!

---

## 🌐 Deploying to Vercel

Run from your terminal:
```bash
vercel --prod
```
Vercel automatically detects the Python runtime from `api/index.py` and serves static files from `public/`.

---

## ⚠️ Disclaimer

*This application is for educational and informational purposes only. It is not financial or investment advice. Always conduct your own independent research before making investment decisions.*
