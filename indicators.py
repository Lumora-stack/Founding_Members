"""indicators.py

Computes technical indicators for stock data:
- EMA (Exponential Moving Average): 20 and 50 periods
- RSI (Relative Strength Index): 14 periods
- MACD (Moving Average Convergence Divergence): 12, 26, 9
"""

import pandas as pd

try:
    from ta.trend import EMAIndicator, MACD
    from ta.momentum import RSIIndicator
    HAS_TA = True
except ImportError:
    HAS_TA = False


def clean_ohlcv_dataframe(df: pd.DataFrame) -> pd.DataFrame:
    """Flattens MultiIndex columns if present and cleans column names."""
    df = df.copy()
    if isinstance(df.columns, pd.MultiIndex):
        # In newer yfinance versions, df.columns can be MultiIndex ('Close', 'TICKER')
        df.columns = df.columns.get_level_values(0)
    
    # Ensure standard required columns exist
    df.columns = [str(c).strip().capitalize() for c in df.columns]
    return df


def compute_indicators(df: pd.DataFrame) -> pd.DataFrame:
    """Computes technical indicators and appends them to the DataFrame.

    Parameters:
        df (pd.DataFrame): OHLCV data containing at least 'Close' column.

    Returns:
        pd.DataFrame: Original DataFrame with added indicator columns:
            - 'EMA_20'
            - 'EMA_50'
            - 'RSI'
            - 'MACD'
            - 'MACD_signal'
            - 'MACD_hist'
    """
    df = clean_ohlcv_dataframe(df)

    if 'Close' not in df.columns:
        raise ValueError("DataFrame must contain a 'Close' column.")

    close_series = df['Close'].astype(float)

    if HAS_TA:
        # EMA 20 & 50
        df['EMA_20'] = EMAIndicator(close=close_series, window=20).ema_indicator()
        df['EMA_50'] = EMAIndicator(close=close_series, window=50).ema_indicator()

        # RSI 14
        df['RSI'] = RSIIndicator(close=close_series, window=14).rsi()

        # MACD (12, 26, 9)
        macd = MACD(close=close_series, window_slow=26, window_fast=12, window_sign=9)
        df['MACD'] = macd.macd()
        df['MACD_signal'] = macd.macd_signal()
        df['MACD_hist'] = macd.macd_diff()
    else:
        # Robust pandas fallback calculation
        df['EMA_20'] = close_series.ewm(span=20, adjust=False).mean()
        df['EMA_50'] = close_series.ewm(span=50, adjust=False).mean()

        # RSI
        delta = close_series.diff()
        gain = (delta.where(delta > 0, 0.0)).rolling(window=14).mean()
        loss = ((-delta).where(delta < 0, 0.0)).rolling(window=14).mean()
        rs = gain / (loss.replace(0, 1e-9))
        df['RSI'] = 100.0 - (100.0 / (1.0 + rs))

        # MACD
        ema_12 = close_series.ewm(span=12, adjust=False).mean()
        ema_26 = close_series.ewm(span=26, adjust=False).mean()
        df['MACD'] = ema_12 - ema_26
        df['MACD_signal'] = df['MACD'].ewm(span=9, adjust=False).mean()
        df['MACD_hist'] = df['MACD'] - df['MACD_signal']

    return df
