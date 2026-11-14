"""signals.py

Logic for generating BUY/SELL/HOLD signals based on technical indicators:
- BUY when EMA20 crosses above EMA50 AND RSI is below 70 AND MACD line is above the signal line
- SELL when EMA20 crosses below EMA50 OR (RSI is above 70 with MACD crossing below the signal line)
- Otherwise HOLD
"""

import pandas as pd


def evaluate_signal_rule(
    curr_ema20: float,
    curr_ema50: float,
    prev_ema20: float,
    prev_ema50: float,
    curr_rsi: float,
    curr_macd: float,
    curr_macd_sig: float,
    prev_macd: float,
    prev_macd_sig: float
) -> str:
    """Evaluates technical criteria for a single candle to return BUY, SELL, or HOLD.

    This rule function is isolated for ease of customization and testing.

    Parameters:
        curr_ema20: Current EMA 20
        curr_ema50: Current EMA 50
        prev_ema20: Previous EMA 20
        prev_ema50: Previous EMA 50
        curr_rsi: Current RSI (14)
        curr_macd: Current MACD line
        curr_macd_sig: Current MACD signal line
        prev_macd: Previous MACD line
        prev_macd_sig: Previous MACD signal line

    Returns:
        str: 'BUY', 'SELL', or 'HOLD'
    """
    # 1. EMA 20 & 50 crossovers
    ema_crossover_above = (prev_ema20 <= prev_ema50) and (curr_ema20 > curr_ema50)
    ema_crossover_below = (prev_ema20 >= prev_ema50) and (curr_ema20 < curr_ema50)

    # 2. RSI thresholds
    rsi_below_70 = curr_rsi < 70
    rsi_above_70 = curr_rsi > 70

    # 3. MACD relationships
    macd_above_signal = curr_macd > curr_macd_sig
    macd_crossed_below_signal = (prev_macd >= prev_macd_sig) and (curr_macd < curr_macd_sig)

    # BUY Logic:
    # EMA20 crosses above EMA50 AND RSI is below 70 AND MACD line is above signal line
    if ema_crossover_above and rsi_below_70 and macd_above_signal:
        return 'BUY'

    # SELL Logic:
    # EMA20 crosses below EMA50 OR (RSI is above 70 with MACD crossing below signal line)
    if ema_crossover_below or (rsi_above_70 and macd_crossed_below_signal):
        return 'SELL'

    return 'HOLD'


def generate_signals(df: pd.DataFrame) -> pd.DataFrame:
    """Iterates through indicator data and computes the signal for each timestamp.

    Parameters:
        df (pd.DataFrame): DataFrame with columns EMA_20, EMA_50, RSI, MACD, MACD_signal.

    Returns:
        pd.DataFrame: DataFrame with new 'Signal' column ('BUY', 'SELL', 'HOLD').
    """
    df = df.copy()
    signals = ['HOLD'] * len(df)

    # Required columns
    required = ['EMA_20', 'EMA_50', 'RSI', 'MACD', 'MACD_signal']
    for col in required:
        if col not in df.columns:
            raise ValueError(f"Missing required indicator column: {col}")

    # We need at least one previous row to check crossovers
    for i in range(1, len(df)):
        curr_ema20 = df['EMA_20'].iloc[i]
        curr_ema50 = df['EMA_50'].iloc[i]
        prev_ema20 = df['EMA_20'].iloc[i - 1]
        prev_ema50 = df['EMA_50'].iloc[i - 1]

        curr_rsi = df['RSI'].iloc[i]

        curr_macd = df['MACD'].iloc[i]
        curr_macd_sig = df['MACD_signal'].iloc[i]
        prev_macd = df['MACD'].iloc[i - 1]
        prev_macd_sig = df['MACD_signal'].iloc[i - 1]

        # Check for NaN values before evaluating
        values = [curr_ema20, curr_ema50, prev_ema20, prev_ema50, curr_rsi, curr_macd, curr_macd_sig, prev_macd, prev_macd_sig]
        if any(pd.isna(v) for v in values):
            signals[i] = 'HOLD'
            continue

        signals[i] = evaluate_signal_rule(
            curr_ema20, curr_ema50,
            prev_ema20, prev_ema50,
            curr_rsi,
            curr_macd, curr_macd_sig,
            prev_macd, prev_macd_sig
        )

    df['Signal'] = signals
    return df
