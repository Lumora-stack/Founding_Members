"""backtest.py

A simple trading backtester that buys on BUY signals and sells on SELL signals.
Computes strategy return, buy-and-hold return, win rate, and trade statistics.
"""

from typing import Dict, Any, List
import pandas as pd


def run_backtest(df: pd.DataFrame, initial_capital: float = 10000.0) -> Dict[str, Any]:
    """Runs a simple backtest on a DataFrame that contains 'Close' and 'Signal' columns.

    Simulation logic:
    - On BUY signal: if not in position, buy with all available cash.
    - On SELL signal: if in position, sell all shares.
    - If in position on the final day, mark-to-market using the last close price.

    Parameters:
        df (pd.DataFrame): DataFrame with 'Close' and 'Signal' ('BUY', 'SELL', 'HOLD').
        initial_capital (float): Starting portfolio cash (default $10,000).

    Returns:
        dict: Backtest summary statistics and trade log.
    """
    if df.empty or 'Close' not in df.columns or 'Signal' not in df.columns:
        return {
            "initial_capital": initial_capital,
            "final_value": initial_capital,
            "strategy_return_pct": 0.0,
            "buy_hold_return_pct": 0.0,
            "total_trades": 0,
            "winning_trades": 0,
            "losing_trades": 0,
            "win_rate_pct": 0.0,
            "trades": []
        }

    # Ensure Close is float
    close_prices = df['Close'].astype(float).values
    signals = df['Signal'].values
    dates = [str(d)[:10] for d in df.index]

    cash = float(initial_capital)
    shares = 0.0
    in_position = False
    entry_price = 0.0
    entry_date = ""

    trades: List[Dict[str, Any]] = []

    for i in range(len(df)):
        price = close_prices[i]
        sig = signals[i]
        date_str = dates[i]

        if sig == 'BUY' and not in_position:
            # Buy shares
            shares = cash / price
            entry_price = price
            entry_date = date_str
            cash = 0.0
            in_position = True

        elif sig == 'SELL' and in_position:
            # Sell shares
            exit_price = price
            cash = shares * exit_price
            pnl = cash - (shares * entry_price)
            return_pct = ((exit_price - entry_price) / entry_price) * 100.0
            trades.append({
                "entry_date": entry_date,
                "exit_date": date_str,
                "entry_price": round(float(entry_price), 2),
                "exit_price": round(float(exit_price), 2),
                "pnl": round(float(pnl), 2),
                "return_pct": round(float(return_pct), 2),
                "is_win": bool(return_pct > 0)
            })
            shares = 0.0
            in_position = False

    # Mark to market if still holding at the end
    if in_position and shares > 0:
        final_price = close_prices[-1]
        cash = shares * final_price
        pnl = cash - (shares * entry_price)
        return_pct = ((final_price - entry_price) / entry_price) * 100.0
        trades.append({
            "entry_date": entry_date,
            "exit_date": f"{dates[-1]} (Open/Hold)",
            "entry_price": round(float(entry_price), 2),
            "exit_price": round(float(final_price), 2),
            "pnl": round(float(pnl), 2),
            "return_pct": round(float(return_pct), 2),
            "is_win": bool(return_pct > 0)
        })

    final_portfolio_value = cash
    strategy_return_pct = ((final_portfolio_value - initial_capital) / initial_capital) * 100.0

    # Buy and hold return
    first_close = close_prices[0]
    last_close = close_prices[-1]
    buy_hold_return_pct = ((last_close - first_close) / first_close) * 100.0 if first_close > 0 else 0.0

    total_trades = len(trades)
    winning_trades = sum(1 for t in trades if t["is_win"])
    losing_trades = total_trades - winning_trades
    win_rate_pct = (winning_trades / total_trades * 100.0) if total_trades > 0 else 0.0

    return {
        "initial_capital": round(initial_capital, 2),
        "final_value": round(final_portfolio_value, 2),
        "strategy_return_pct": round(strategy_return_pct, 2),
        "buy_hold_return_pct": round(buy_hold_return_pct, 2),
        "total_trades": total_trades,
        "winning_trades": winning_trades,
        "losing_trades": losing_trades,
        "win_rate_pct": round(win_rate_pct, 2),
        "trades": trades
    }
