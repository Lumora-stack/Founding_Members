"""chart.py

Creates interactive Plotly charts:
- Subplot 1: Candlestick chart overlaid with EMA20, EMA50, and BUY/SELL triangle markers
- Subplot 2: RSI(14) with 30/70 reference lines
- Subplot 3: MACD line, signal line, and colored histogram bars
"""

import os
import webbrowser
import pandas as pd
import plotly.graph_objects as go
from plotly.subplots import make_subplots


def create_chart_figure(df: pd.DataFrame, ticker: str = "Stock") -> go.Figure:
    """Builds the 3-row interactive Plotly figure.

    Parameters:
        df (pd.DataFrame): DataFrame with OHLCV data, indicators, and 'Signal' column.
        ticker (str): Ticker symbol for chart titles and annotations.

    Returns:
        go.Figure: Configured Plotly figure.
    """				
    fig = make_subplots(
        rows=3,
        cols=1,
        shared_xaxes=True,
        vertical_spacing=0.03,
        row_heights=[0.60, 0.20, 0.20],
        subplot_titles=(
            f"{ticker} Price & Signals (EMA 20 & 50)",
            "Relative Strength Index (RSI 14)",
            "MACD (12, 26, 9)"
        )
    )

    # Convert timestamps/indices to clean string format for Plotly x-axis
    dates = [str(d)[:10] for d in df.index]

    # --- ROW 1: Candlestick & Overlays ---
    fig.add_trace(
        go.Candlestick(
            x=dates,
            open=df['Open'],
            high=df['High'],
            low=df['Low'],
            close=df['Close'],
            name="OHLC",
            increasing_line_color="#26a69a",
            decreasing_line_color="#ef5350"
        ),
        row=1, col=1
    )

    # EMA 20
    if 'EMA_20' in df.columns:
        fig.add_trace(
            go.Scatter(
                x=dates,
                y=df['EMA_20'],
                mode='lines',
                name='EMA 20',
                line=dict(color='#ff9800', width=1.5)
            ),
            row=1, col=1
        )

    # EMA 50
    if 'EMA_50' in df.columns:
        fig.add_trace(
            go.Scatter(
                x=dates,
                y=df['EMA_50'],
                mode='lines',
                name='EMA 50',
                line=dict(color='#2196f3', width=1.5)
            ),
            row=1, col=1
        )

    # BUY Markers: Green triangle-up below candle
    buy_mask = df['Signal'] == 'BUY'
    if buy_mask.any():
        buy_dates = [dates[i] for i, val in enumerate(buy_mask) if val]
        buy_prices = (df.loc[buy_mask, 'Low'] * 0.985).values
        close_prices = df.loc[buy_mask, 'Close'].values
        fig.add_trace(
            go.Scatter(
                x=buy_dates,
                y=buy_prices,
                mode='markers',
                name='BUY Signal',
                marker=dict(
                    symbol='triangle-up',
                    size=12,
                    color='#00e676',
                    line=dict(width=1, color='#003300')
                ),
                text=[f"BUY @ {p:.2f}" for p in close_prices],
                hoverinfo='text+x'
            ),
            row=1, col=1
        )

    # SELL Markers: Red triangle-down above candle
    sell_mask = df['Signal'] == 'SELL'
    if sell_mask.any():
        sell_dates = [dates[i] for i, val in enumerate(sell_mask) if val]
        sell_prices = (df.loc[sell_mask, 'High'] * 1.015).values
        close_prices = df.loc[sell_mask, 'Close'].values
        fig.add_trace(
            go.Scatter(
                x=sell_dates,
                y=sell_prices,
                mode='markers',
                name='SELL Signal',
                marker=dict(
                    symbol='triangle-down',
                    size=12,
                    color='#ff1744',
                    line=dict(width=1, color='#4d0000')
                ),
                text=[f"SELL @ {p:.2f}" for p in close_prices],
                hoverinfo='text+x'
            ),
            row=1, col=1
        )

    # --- ROW 2: RSI ---
    if 'RSI' in df.columns:
        fig.add_trace(
            go.Scatter(
                x=dates,
                y=df['RSI'],
                mode='lines',
                name='RSI (14)',
                line=dict(color='#ab47bc', width=1.5)
            ),
            row=2, col=1
        )
        # Reference horizontal threshold lines
        fig.add_hline(y=70, line_dash="dash", line_color="#ef5350", line_width=1, row=2, col=1)
        fig.add_hline(y=30, line_dash="dash", line_color="#26a69a", line_width=1, row=2, col=1)

    # --- ROW 3: MACD ---
    if 'MACD' in df.columns and 'MACD_signal' in df.columns:
        # MACD Line
        fig.add_trace(
            go.Scatter(
                x=dates,
                y=df['MACD'],
                mode='lines',
                name='MACD Line',
                line=dict(color='#29b6f6', width=1.5)
            ),
            row=3, col=1
        )
        # Signal Line
        fig.add_trace(
            go.Scatter(
                x=dates,
                y=df['MACD_signal'],
                mode='lines',
                name='Signal Line',
                line=dict(color='#ffa726', width=1.5)
            ),
            row=3, col=1
        )
        # Histogram
        if 'MACD_hist' in df.columns:
            hist_colors = ['#26a69a' if val >= 0 else '#ef5350' for val in df['MACD_hist']]
            fig.add_trace(
                go.Bar(
                    x=dates,
                    y=df['MACD_hist'],
                    name='MACD Hist',
                    marker_color=hist_colors,
                    opacity=0.75
                ),
                row=3, col=1
            )

    # Overall layout styling
    fig.update_layout(
        template='plotly_dark',
        height=850,
        margin=dict(l=50, r=40, t=50, b=40),
        xaxis_rangeslider_visible=False,
        legend=dict(
            orientation="h",
            yanchor="bottom",
            y=1.02,
            xanchor="right",
            x=1
        ),
        hovermode="x unified"
    )

    # Ensure yaxes look crisp
    fig.update_yaxes(title_text="Price", row=1, col=1)
    fig.update_yaxes(title_text="RSI", range=[0, 100], row=2, col=1)
    fig.update_yaxes(title_text="MACD", row=3, col=1)

    return fig


def save_and_open_chart(fig: go.Figure, output_file: str = "chart.html", auto_open: bool = True) -> str:
    """Saves the figure as an interactive HTML file and optionally opens it in the browser."""
    fig.write_html(output_file, include_plotlyjs="cdn")
    full_path = os.path.abspath(output_file)
    if auto_open:
        try:
            webbrowser.open(f"file://{full_path}")
        except Exception:
            pass
    return full_path
