"""FastAPI backend for Stock BUY/SELL Signal Web App.
Endpoints:
- GET /api/health (and /health) -> {"status": "ok"}
- GET /api/signal (and /signal) -> detailed indicator arrays, signals, and backtest stats
"""

import os
from typing import Dict, Any, List, Optional
import numpy as np
import pandas as pd
import yfinance as yf
from fastapi import FastAPI, HTTPException, Query, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse, JSONResponse

app = FastAPI(
    title="Stock BUY/SELL Signal API",
    description="Stock indicator computation, signal evaluation, and backtesting API",
    version="1.1.0",
    docs_url="/docs",
    openapi_url="/openapi.json"
)

# Enable CORS for local and deployed frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.middleware("http")
async def normalize_vercel_paths(request: Request, call_next):
    """Normalizes path variations that Vercel serverless rewrites may pass."""
    path = request.scope.get("path", "")
    for prefix in ["/api/index.py", "/index.py"]:
        if path.startswith(prefix):
            remainder = path[len(prefix):]
            if not remainder.startswith("/"):
                remainder = "/" + remainder
            request.scope["path"] = remainder
            break
    return await call_next(request)


def evaluate_signal_rule(
    curr_ema20: float,
    curr_ema50: float,
    prev_ema20: float,
    prev_ema50: float,
    curr_rsi: float,
    curr_macd: float,
    curr_macd_sig: float,
    prev_macd: float,
    prev_macd_sig: float,
) -> str:
    """Evaluates technical criteria for a single candle to return BUY, SELL, or HOLD.
    
    Rules:
    - BUY: EMA20 crosses above EMA50 AND RSI < 70 AND MACD line > signal line
    - SELL: EMA20 crosses below EMA50 OR (RSI > 70 AND MACD crosses below signal)
    - Otherwise HOLD
    """
    values = [
        curr_ema20, curr_ema50, prev_ema20, prev_ema50,
        curr_rsi, curr_macd, curr_macd_sig, prev_macd, prev_macd_sig
    ]
    if any(v is None or pd.isna(v) for v in values):
        return "HOLD"

    ema_cross_above = (prev_ema20 <= prev_ema50) and (curr_ema20 > curr_ema50)
    ema_cross_below = (prev_ema20 >= prev_ema50) and (curr_ema20 < curr_ema50)

    macd_above_signal = curr_macd > curr_macd_sig
    macd_crossed_below_signal = (prev_macd >= prev_macd_sig) and (curr_macd < curr_macd_sig)

    if ema_cross_above and (curr_rsi < 70) and macd_above_signal:
        return "BUY"
    elif ema_cross_below or ((curr_rsi > 70) and macd_crossed_below_signal):
        return "SELL"

    return "HOLD"


def compute_indicators(df: pd.DataFrame) -> pd.DataFrame:
    """Computes technical indicators manually using pandas:
    - EMA 20 and EMA 50
    - RSI (14) with Wilder's smoothing
    - MACD (12, 26, 9) with histogram
    - ATR (14) Average True Range
    """
    df = df.copy()

    # Normalize MultiIndex columns if present (from recent yfinance versions)
    if isinstance(df.columns, pd.MultiIndex):
        df.columns = df.columns.get_level_values(0)

    # Clean column names
    col_map = {c: str(c).strip().capitalize() for c in df.columns}
    df = df.rename(columns=col_map)

    if "Close" not in df.columns:
        raise ValueError("Price data must contain a 'Close' column.")

    close = df["Close"].astype(float)
    high = df["High"].astype(float) if "High" in df.columns else close
    low = df["Low"].astype(float) if "Low" in df.columns else close

    # 1. EMA 20 & 50
    df["EMA_20"] = close.ewm(span=20, adjust=False).mean()
    df["EMA_50"] = close.ewm(span=50, adjust=False).mean()

    # 2. RSI (14) using Wilder's Exponential Smoothing (alpha=1/14, com=13)
    delta = close.diff()
    gain = delta.clip(lower=0.0)
    loss = (-delta).clip(lower=0.0)
    avg_gain = gain.ewm(com=13, min_periods=14, adjust=False).mean()
    avg_loss = loss.ewm(com=13, min_periods=14, adjust=False).mean()
    rs = avg_gain / avg_loss.replace(0, 1e-9)
    df["RSI"] = 100.0 - (100.0 / (1.0 + rs))

    # 3. MACD (12, 26, 9)
    ema12 = close.ewm(span=12, adjust=False).mean()
    ema26 = close.ewm(span=26, adjust=False).mean()
    df["MACD"] = ema12 - ema26
    df["MACD_signal"] = df["MACD"].ewm(span=9, adjust=False).mean()
    df["MACD_hist"] = df["MACD"] - df["MACD_signal"]

    # 4. ATR (14)
    prev_close = close.shift(1)
    tr1 = high - low
    tr2 = (high - prev_close).abs()
    tr3 = (low - prev_close).abs()
    tr = pd.concat([tr1, tr2, tr3], axis=1).max(axis=1)
    df["ATR"] = tr.ewm(com=13, min_periods=14, adjust=False).mean()

    # Generate signals
    signals = ["HOLD"] * len(df)
    for i in range(1, len(df)):
        signals[i] = evaluate_signal_rule(
            curr_ema20=df["EMA_20"].iloc[i],
            curr_ema50=df["EMA_50"].iloc[i],
            prev_ema20=df["EMA_20"].iloc[i - 1],
            prev_ema50=df["EMA_50"].iloc[i - 1],
            curr_rsi=df["RSI"].iloc[i],
            curr_macd=df["MACD"].iloc[i],
            curr_macd_sig=df["MACD_signal"].iloc[i],
            prev_macd=df["MACD"].iloc[i - 1],
            prev_macd_sig=df["MACD_signal"].iloc[i - 1],
        )

    df["Signal"] = signals
    return df


def run_backtest(df: pd.DataFrame, initial_capital: float = 10000.0) -> Dict[str, Any]:
    """Simple backtester:
    - BUY on BUY signal (if not already holding)
    - SELL on SELL signal (if currently holding)
    - Mark to market on the final candle if still in position
    """
    if df.empty or "Close" not in df.columns or "Signal" not in df.columns:
        return {
            "total_return_pct": 0.0,
            "buy_and_hold_return_pct": 0.0,
            "win_rate": 0.0,
            "number_of_trades": 0,
            "trades": []
        }

    close_prices = df["Close"].astype(float).values
    signals = df["Signal"].values
    dates = [str(d)[:10] for d in df.index]

    cash = float(initial_capital)
    shares = 0.0
    in_pos = False
    entry_price = 0.0
    entry_date = ""
    trades = []

    for i in range(len(df)):
        price = close_prices[i]
        sig = signals[i]
        d_str = dates[i]

        if sig == "BUY" and not in_pos and price > 0:
            shares = cash / price
            entry_price = price
            entry_date = d_str
            cash = 0.0
            in_pos = True
        elif sig == "SELL" and in_pos and price > 0:
            exit_price = price
            cash = shares * exit_price
            pnl = cash - (shares * entry_price)
            ret_pct = ((exit_price - entry_price) / entry_price) * 100.0
            trades.append({
                "entry_date": entry_date,
                "exit_date": d_str,
                "entry_price": round(float(entry_price), 2),
                "exit_price": round(float(exit_price), 2),
                "pnl": round(float(pnl), 2),
                "return_pct": round(float(ret_pct), 2),
                "is_win": bool(ret_pct > 0)
            })
            shares = 0.0
            in_pos = False

    # Mark to market if holding at end
    final_price = close_prices[-1] if len(close_prices) > 0 else 0.0
    if in_pos and shares > 0 and final_price > 0:
        cash = shares * final_price
        pnl = cash - (shares * entry_price)
        ret_pct = ((final_price - entry_price) / entry_price) * 100.0
        trades.append({
            "entry_date": entry_date,
            "exit_date": f"{dates[-1]} (Open)",
            "entry_price": round(float(entry_price), 2),
            "exit_price": round(float(final_price), 2),
            "pnl": round(float(pnl), 2),
            "return_pct": round(float(ret_pct), 2),
            "is_win": bool(ret_pct > 0)
        })

    num_trades = len(trades)
    winning_trades = sum(1 for t in trades if t["is_win"])
    win_rate = round(float(winning_trades / num_trades * 100.0), 2) if num_trades > 0 else 0.0
    total_return_pct = round(float((cash - initial_capital) / initial_capital * 100.0), 2)

    first_close = float(close_prices[0]) if len(close_prices) > 0 and close_prices[0] > 0 else 1.0
    buy_hold_return_pct = round(float((final_price - first_close) / first_close * 100.0), 2)

    return {
        "total_return_pct": total_return_pct,
        "buy_and_hold_return_pct": buy_hold_return_pct,
        "win_rate": win_rate,
        "number_of_trades": num_trades,
        "trades": trades
    }


def clean_list(arr, decimals: int = 2) -> List[Optional[float]]:
    """Converts numpy/pandas series to JSON-safe list with NaN/Inf mapped to None (null in JSON)."""
    clean = []
    for val in arr:
        if val is None or pd.isna(val) or np.isneginf(val) or np.isposinf(val):
            clean.append(None)
        else:
            clean.append(round(float(val), decimals))
    return clean


# Register health check on /api/health and /health
@app.get("/api/health")
@app.get("/health")
def health_check() -> Dict[str, str]:
    return {"status": "ok"}


# Register signal endpoint on /api/signal and /signal
@app.get("/api/signal")
@app.get("/signal")
def get_signal(
    ticker: str = Query("TCS.NS", description="Stock ticker symbol (e.g. TCS.NS, RELIANCE.NS, AAPL)"),
    period: str = Query("1y", pattern="^(1mo|3mo|6mo|1y|2y|5y|max)$", description="Data period"),
    interval: str = Query("1d", pattern="^(1d|1wk|1mo)$", description="Data interval")
) -> Dict[str, Any]:
    ticker_clean = ticker.strip().upper()
    if not ticker_clean:
        raise HTTPException(status_code=400, detail="Ticker symbol must not be empty.")

    try:
        ticker_obj = yf.Ticker(ticker_clean)
        df = ticker_obj.history(period=period, interval=interval, auto_adjust=True)
    except Exception as e:
        raise HTTPException(
            status_code=502,
            detail=f"Failed to fetch data for ticker '{ticker_clean}' from Yahoo Finance: {str(e)}"
        )

    if df is None or df.empty or len(df) < 5:
        raise HTTPException(
            status_code=404,
            detail=f"No sufficient historical data found for ticker '{ticker_clean}'. Please verify the symbol (e.g., TCS.NS for NSE, TCS.BO for BSE, or AAPL for US)."
        )

    try:
        df = compute_indicators(df)
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Error computing technical indicators: {str(e)}"
        )

    backtest_stats = run_backtest(df)

    # Dates formatted as YYYY-MM-DD
    dates = [str(d)[:10] for d in df.index]

    # Arrays
    open_arr = clean_list(df["Open"])
    high_arr = clean_list(df["High"])
    low_arr = clean_list(df["Low"])
    close_arr = clean_list(df["Close"])
    ema20_arr = clean_list(df["EMA_20"])
    ema50_arr = clean_list(df["EMA_50"])
    rsi_arr = clean_list(df["RSI"])
    macd_arr = clean_list(df["MACD"])
    macd_sig_arr = clean_list(df["MACD_signal"])
    macd_hist_arr = clean_list(df["MACD_hist"])
    atr_arr = clean_list(df["ATR"])

    # Buy and sell points for chart overlay
    buy_points = []
    sell_points = []
    for i in range(len(df)):
        sig = df["Signal"].iloc[i]
        price = close_arr[i]
        d = dates[i]
        if sig == "BUY" and price is not None:
            buy_points.append({"date": d, "price": price})
        elif sig == "SELL" and price is not None:
            sell_points.append({"date": d, "price": price})

    # Latest signal information
    latest_idx = -1
    latest_signal = df["Signal"].iloc[latest_idx]
    latest_date = dates[latest_idx]
    latest_close = close_arr[latest_idx]
    latest_atr = atr_arr[latest_idx] if len(atr_arr) > 0 else None

    # Last 10 signals (most recent 10 sessions evaluated)
    last_10_signals = []
    start_idx = max(0, len(df) - 10)
    for i in range(len(df) - 1, start_idx - 1, -1):
        last_10_signals.append({
            "date": dates[i],
            "signal": df["Signal"].iloc[i],
            "close": close_arr[i],
            "ema20": ema20_arr[i],
            "ema50": ema50_arr[i],
            "rsi": rsi_arr[i],
            "macd": macd_arr[i],
            "atr": atr_arr[i],
        })

    return {
        "ticker": ticker_clean,
        "latest_signal": latest_signal,
        "date": latest_date,
        "close_price": latest_close,
        "atr": latest_atr,
        "last_10_signals": last_10_signals,
        "backtest_stats": backtest_stats,
        "dates": dates,
        "open": open_arr,
        "high": high_arr,
        "low": low_arr,
        "close": close_arr,
        "ema20": ema20_arr,
        "ema50": ema50_arr,
        "rsi": rsi_arr,
        "macd": macd_arr,
        "macd_signal": macd_sig_arr,
        "macd_hist": macd_hist_arr,
        "atr_series": atr_arr,
        "buy_points": buy_points,
        "sell_points": sell_points,
    }


# Mount public folder for static assets (for local uvicorn development)
public_path = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "public")
if os.path.exists(public_path):
    @app.get("/")
    def serve_index():
        scanner_file = os.path.join(public_path, "scanner.html")
        if os.path.exists(scanner_file):
            return FileResponse(scanner_file)
        index_file = os.path.join(public_path, "index.html")
        if os.path.exists(index_file):
            return FileResponse(index_file)
        return {"status": "ok", "message": "Stock Signal API is active"}

    app.mount("/", StaticFiles(directory=public_path, html=True), name="public")
