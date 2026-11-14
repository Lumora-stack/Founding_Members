"""Market Scanner for NSE Equities.
Downloads data for Nifty 50 constituents in batches, computes technical indicators,
evaluates BUY / SELL / HOLD signals and strength scores, and saves to public/results.json.

Official constituents CSV source:
- https://www.niftyindices.com/indices/equity/broad-based-indices/nifty-50
- https://www.niftyindices.com/indices/equity/broad-based-indices/nifty-500
"""

import os
import sys
import time
import json
import csv
from datetime import datetime, timezone
from typing import List, Dict, Any, Optional
import numpy as np
import pandas as pd
import yfinance as yf

# Resolve project directories
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SYMBOLS_CSV = os.path.join(BASE_DIR, "scanner", "symbols.csv")
OUTPUT_JSON = os.path.join(BASE_DIR, "public", "results.json")


def load_symbols(csv_path: str = SYMBOLS_CSV) -> List[Dict[str, str]]:
    """Loads symbol list and company names from CSV."""
    symbols = []
    if not os.path.exists(csv_path):
        print(f"Warning: {csv_path} not found. Using default symbols.")
        return [
            {"symbol": "RELIANCE.NS", "name": "Reliance Industries Ltd."},
            {"symbol": "TCS.NS", "name": "Tata Consultancy Services Ltd."},
            {"symbol": "HDFCBANK.NS", "name": "HDFC Bank Ltd."},
            {"symbol": "INFY.NS", "name": "Infosys Ltd."},
            {"symbol": "ICICIBANK.NS", "name": "ICICI Bank Ltd."},
        ]

    with open(csv_path, mode="r", encoding="utf-8") as f:
        reader = csv.reader(f)
        for row in reader:
            if not row or not row[0] or row[0].startswith("#"):
                continue
            sym = row[0].strip().upper()
            if sym.lower() in ["symbol", "ticker"]:
                continue
            name = row[1].strip() if len(row) > 1 and row[1].strip() else sym
            if not sym.endswith(".NS") and not sym.endswith(".BO") and not "." in sym:
                sym = f"{sym}.NS"
            symbols.append({"symbol": sym, "name": name})

    return symbols


def compute_indicators(df: pd.DataFrame) -> pd.DataFrame:
    """Computes EMA 20/50, RSI 14, MACD (12,26,9), and ATR 14 manually."""
    df = df.copy()
    close = df["Close"].astype(float)
    high = df["High"].astype(float) if "High" in df.columns else close
    low = df["Low"].astype(float) if "Low" in df.columns else close

    # 1. EMA 20 & 50
    df["EMA_20"] = close.ewm(span=20, adjust=False).mean()
    df["EMA_50"] = close.ewm(span=50, adjust=False).mean()

    # 2. RSI 14 (Wilder's exponential smoothing)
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

    # 4. ATR 14
    prev_close = close.shift(1)
    tr1 = high - low
    tr2 = (high - prev_close).abs()
    tr3 = (low - prev_close).abs()
    tr = pd.concat([tr1, tr2, tr3], axis=1).max(axis=1)
    df["ATR"] = tr.ewm(com=13, min_periods=14, adjust=False).mean()

    return df


def evaluate_stock(symbol: str, name: str, df: pd.DataFrame) -> Optional[Dict[str, Any]]:
    """Evaluates latest signal, score, reason, and key levels for a stock."""
    if df is None or len(df) < 25 or "Close" not in df.columns:
        return None

    try:
        df = compute_indicators(df)
    except Exception as e:
        print(f"Error computing indicators for {symbol}: {e}")
        return None

    close_series = df["Close"].dropna()
    if len(close_series) < 20:
        return None

    # Latest & previous values
    c_close = float(close_series.iloc[-1])
    p_close = float(close_series.iloc[-2])
    m_close = float(close_series.iloc[-22]) if len(close_series) >= 22 else float(close_series.iloc[0])

    c_ema20 = float(df["EMA_20"].iloc[-1])
    p_ema20 = float(df["EMA_20"].iloc[-2])
    c_ema50 = float(df["EMA_50"].iloc[-1])
    p_ema50 = float(df["EMA_50"].iloc[-2])

    c_rsi = float(df["RSI"].iloc[-1]) if not pd.isna(df["RSI"].iloc[-1]) else 50.0
    c_macd = float(df["MACD"].iloc[-1]) if not pd.isna(df["MACD"].iloc[-1]) else 0.0
    p_macd = float(df["MACD"].iloc[-2]) if not pd.isna(df["MACD"].iloc[-2]) else 0.0
    c_sig = float(df["MACD_signal"].iloc[-1]) if not pd.isna(df["MACD_signal"].iloc[-1]) else 0.0
    p_sig = float(df["MACD_signal"].iloc[-2]) if not pd.isna(df["MACD_signal"].iloc[-2]) else 0.0

    c_atr = float(df["ATR"].iloc[-1]) if not pd.isna(df["ATR"].iloc[-1]) else (c_close * 0.02)
    low_series = df["Low"].dropna() if "Low" in df.columns else close_series
    support_20d = float(low_series.tail(20).min())

    # Crossovers
    ema_cross_above = (p_ema20 <= p_ema50) and (c_ema20 > c_ema50)
    ema_cross_below = (p_ema20 >= p_ema50) and (c_ema20 < c_ema50)
    macd_above_sig = c_macd > c_sig
    macd_cross_below = (p_macd >= p_sig) and (c_macd < c_sig)

    # % Changes
    change_1d = round(((c_close - p_close) / p_close) * 100.0, 2)
    change_1m = round(((c_close - m_close) / m_close) * 100.0, 2)

    # Signal Logic
    signal = "HOLD"
    if ema_cross_above and (c_rsi < 70) and macd_above_sig:
        signal = "BUY"
    elif ema_cross_below or ((c_rsi > 70) and macd_cross_below):
        signal = "SELL"

    # Strength Score (0 to 100)
    score = 50
    if c_ema20 > c_ema50:
        score += 15
    else:
        score -= 15

    if c_close > c_ema20:
        score += 10
    else:
        score -= 10

    if 48 <= c_rsi <= 65:
        score += 12
    elif c_rsi > 70:
        score -= 10
    elif c_rsi < 35:
        score -= 8

    if macd_above_sig:
        score += 10
    else:
        score -= 10

    # Signal multiplier adjustments
    if signal == "BUY":
        score = max(80, min(98, score + 20))
    elif signal == "SELL":
        score = min(25, max(5, score - 20))
    else:
        score = max(10, min(75, score))

    # Natural Language Reason
    if signal == "BUY":
        reason = f"EMA20 crossed above EMA50, RSI {c_rsi:.1f}, MACD bullish ({c_macd:.2f} > {c_sig:.2f})"
    elif signal == "SELL":
        if ema_cross_below:
            reason = f"EMA20 crossed below EMA50, RSI {c_rsi:.1f}, MACD below signal"
        else:
            reason = f"RSI overbought ({c_rsi:.1f}) & MACD crossed below signal"
    else:
        if c_close > c_ema20 and c_ema20 > c_ema50 and macd_above_sig:
            reason = f"Uptrend intact (Price > EMA20 > EMA50), RSI {c_rsi:.1f} healthy"
        elif c_close < c_ema20 and c_ema20 < c_ema50:
            reason = f"Downtrend (Price < EMA20 < EMA50), RSI {c_rsi:.1f}, awaiting setup"
        elif c_rsi > 68:
            reason = f"Approaching overbought zone (RSI {c_rsi:.1f}), watch for reversal"
        elif c_rsi < 35:
            reason = f"Oversold territory (RSI {c_rsi:.1f}), waiting for momentum cross"
        else:
            reason = f"Consolidating near EMA50, RSI {c_rsi:.1f} neutral"

    return {
        "symbol": symbol,
        "name": name,
        "signal": signal,
        "strength_score": int(score),
        "close": round(c_close, 2),
        "rsi": round(c_rsi, 1),
        "atr": round(c_atr, 2),
        "ema20": round(c_ema20, 2),
        "ema50": round(c_ema50, 2),
        "change_1d": change_1d,
        "change_1m": change_1m,
        "support_20d": round(support_20d, 2),
        "reason": reason,
        "date": str(df.index[-1])[:10]
    }


def run_scanner(batch_size: int = 50) -> Dict[str, Any]:
    """Runs batch download and analyzes all symbols."""
    symbols_data = load_symbols()
    print(f"Scanning {len(symbols_data)} symbols in batches of {batch_size}...")

    all_results = []
    symbol_name_map = {item["symbol"]: item["name"] for item in symbols_data}
    symbols_list = list(symbol_name_map.keys())

    for i in range(0, len(symbols_list), batch_size):
        batch = symbols_list[i : i + batch_size]
        print(f"Downloading batch {i // batch_size + 1} ({len(batch)} tickers)...")

        batch_df = None
        for attempt in range(3):
            try:
                batch_df = yf.download(
                    tickers=batch,
                    period="1y",
                    interval="1d",
                    group_by="ticker",
                    auto_adjust=True,
                    progress=False,
                    threads=True
                )
                if batch_df is not None and not batch_df.empty:
                    break
            except Exception as e:
                print(f"Retry {attempt + 1} for batch failed: {e}")
                time.sleep(2)

        if batch_df is None or batch_df.empty:
            print(f"Warning: Could not download batch starting at index {i}.")
            continue

        # Extract per-ticker DataFrames
        for sym in batch:
            try:
                if len(batch) == 1:
                    df = batch_df.copy()
                else:
                    if sym in batch_df.columns.levels[0]:
                        df = batch_df[sym].dropna(how="all")
                    else:
                        continue

                res = evaluate_stock(sym, symbol_name_map.get(sym, sym), df)
                if res:
                    all_results.append(res)
            except Exception as e:
                print(f"Error processing {sym}: {e}")

        # Short pause between batches to avoid rate limits
        time.sleep(1.0)

    # Sort results by strength_score descending
    all_results.sort(key=lambda x: x["strength_score"], reverse=True)

    summary = {
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "total_stocks": len(all_results),
        "buy_count": sum(1 for r in all_results if r["signal"] == "BUY"),
        "sell_count": sum(1 for r in all_results if r["signal"] == "SELL"),
        "hold_count": sum(1 for r in all_results if r["signal"] == "HOLD"),
        "results": all_results
    }

    # Write output to public/results.json
    os.makedirs(os.path.dirname(OUTPUT_JSON), exist_ok=True)
    with open(OUTPUT_JSON, "w", encoding="utf-8") as f:
        json.dump(summary, f, indent=2)

    print(f"Scan complete! Saved {len(all_results)} stock evaluations to {OUTPUT_JSON}")
    print(f"Summary: BUY={summary['buy_count']}, SELL={summary['sell_count']}, HOLD={summary['hold_count']}")
    return summary


if __name__ == "__main__":
    run_scanner()
