import yfinance as yf
import pandas as pd
import requests
import plotly.graph_objects as go
from plotly.subplots import make_subplots
from datetime import datetime, timedelta
import os

def get_nifty50():
    try:
        # Fetching 2 years to have enough data for 200 SMA
        nifty = yf.Ticker("^NSEI")
        hist = nifty.history(period="2y")
        if hist.empty:
            return None
        hist.index = hist.index.tz_localize(None)
        df = hist[['Close']].copy()
        df['SMA50'] = df['Close'].rolling(window=50).mean()
        df['SMA100'] = df['Close'].rolling(window=100).mean()
        df['SMA200'] = df['Close'].rolling(window=200).mean()
        return df
    except Exception as e:
        print(f"Error fetching Nifty 50: {e}")
        return None

def get_hdfc_small_cap():
    try:
        # HDFC Small Cap Fund - Direct Plan - Growth: 119063
        url = "https://api.mfapi.in/mf/119063"
        response = requests.get(url)
        data = response.json()
        df = pd.DataFrame(data['data'])
        df['date'] = pd.to_datetime(df['date'], dayfirst=True)
        df['nav'] = df['nav'].astype(float)
        df = df.sort_values('date')
        
        df.set_index('date', inplace=True)
        df['SMA50'] = df['nav'].rolling(window=50).mean()
        df['SMA100'] = df['nav'].rolling(window=100).mean()
        df['SMA200'] = df['nav'].rolling(window=200).mean()
        return df
    except Exception as e:
        print(f"Error fetching HDFC Small Cap: {e}")
        return None

def create_report(nifty_df, hdfc_df):
    if nifty_df is None or hdfc_df is None:
        print("Missing data to create report.")
        return

    # Filter for the last 6 months to display on chart
    six_months_ago = datetime.now() - timedelta(days=180)
    n_display = nifty_df[nifty_df.index >= six_months_ago]
    h_display = hdfc_df[hdfc_df.index >= six_months_ago]

    # Create subplot with secondary y-axis
    fig = make_subplots(specs=[[{"secondary_y": True}]])

    # --- Nifty 50 Group ---
    fig.add_trace(
        go.Scatter(x=n_display.index, y=n_display['Close'], name="Nifty 50",
                   line=dict(color='#00d2ff', width=3),
                   fill='tozeroy', fillcolor='rgba(0, 210, 255, 0.05)'),
        secondary_y=False,
    )
    fig.add_trace(
        go.Scatter(x=n_display.index, y=n_display['SMA50'], name="Nifty 50 SMA",
                   line=dict(color='#00aaff', width=1.5, dash='dash'),
                   visible='legendonly'),
        secondary_y=False,
    )
    fig.add_trace(
        go.Scatter(x=n_display.index, y=n_display['SMA100'], name="Nifty 100 SMA",
                   line=dict(color='#0088ff', width=1.5, dash='dot'),
                   visible='legendonly'),
        secondary_y=False,
    )
    fig.add_trace(
        go.Scatter(x=n_display.index, y=n_display['SMA200'], name="Nifty 200 SMA",
                   line=dict(color='#0055ff', width=2),
                   visible='legendonly'),
        secondary_y=False,
    )

    # --- HDFC Small Cap Group ---
    fig.add_trace(
        go.Scatter(x=h_display.index, y=h_display['nav'], name="HDFC Small Cap",
                   line=dict(color='#9D50BB', width=3),
                   fill='tozeroy', fillcolor='rgba(157, 80, 187, 0.05)'),
        secondary_y=True,
    )
    fig.add_trace(
        go.Scatter(x=h_display.index, y=h_display['SMA50'], name="HDFC 50 SMA",
                   line=dict(color='#D6A2E8', width=1.5, dash='dash'),
                   visible='legendonly'),
        secondary_y=True,
    )
    fig.add_trace(
        go.Scatter(x=h_display.index, y=h_display['SMA100'], name="HDFC 100 SMA",
                   line=dict(color='#B33771', width=1.5, dash='dot'),
                   visible='legendonly'),
        secondary_y=True,
    )
    fig.add_trace(
        go.Scatter(x=h_display.index, y=h_display['SMA200'], name="HDFC 200 SMA",
                   line=dict(color='#6D214F', width=2),
                   visible='legendonly'),
        secondary_y=True,
    )

    # Update layout for premium look
    fig.update_layout(
        title={
            'text': "Market Analysis: Index vs Mutual Fund with Moving Averages",
            'y':0.95,
            'x':0.5,
            'xanchor': 'center',
            'yanchor': 'top',
            'font': dict(size=24, color='#ffffff')
        },
        paper_bgcolor='rgba(15, 15, 26, 1)',
        plot_bgcolor='rgba(15, 15, 26, 1)',
        legend=dict(
            orientation="h",
            yanchor="bottom",
            y=1.02,
            xanchor="right",
            x=1,
            font=dict(color='#ffffff', size=10),
            bgcolor='rgba(0,0,0,0)'
        ),
        xaxis=dict(
            showgrid=True,
            gridcolor='rgba(255, 255, 255, 0.05)',
            tickfont=dict(color='#ffffff'),
            title_font=dict(color='#ffffff'),
            rangeslider=dict(visible=False),
            type='date'
        ),
        yaxis=dict(
            title="Nifty 50 Index",
            showgrid=True,
            gridcolor='rgba(255, 255, 255, 0.1)',
            tickfont=dict(color='#00d2ff'),
            title_font=dict(color='#00d2ff')
        ),
        yaxis2=dict(
            title="HDFC Small Cap NAV",
            showgrid=False,
            tickfont=dict(color='#9D50BB'),
            title_font=dict(color='#9D50BB')
        ),
        margin=dict(l=50, r=50, t=120, b=50),
        hovermode="x unified",
        template="plotly_dark",
        height=700
    )

    # Calculate returns for the stats section
    n_start = n_display['Close'].iloc[0]
    n_end = n_display['Close'].iloc[-1]
    n_perf = ((n_end - n_start) / n_start) * 100

    h_start = h_display['nav'].iloc[0]
    h_end = h_display['nav'].iloc[-1]
    h_perf = ((h_end - h_start) / h_start) * 100

    # Generate HTML content
    chart_html = fig.to_html(full_html=False, include_plotlyjs='cdn')
    
    html_template = f"""
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Daily Alpha Report</title>
        <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;600&display=swap" rel="stylesheet">
        <style>
            body {{
                margin: 0;
                padding: 0;
                background-color: #0d0d12;
                color: #ffffff;
                font-family: 'Outfit', sans-serif;
                display: flex;
                flex-direction: column;
                align-items: center;
                min-height: 100vh;
            }}
            .container {{
                width: 95%;
                max-width: 1400px;
                margin-top: 40px;
                padding: 30px;
                background: rgba(255, 255, 255, 0.02);
                backdrop-filter: blur(20px);
                border: 1px solid rgba(255, 255, 255, 0.08);
                border-radius: 32px;
                box-shadow: 0 40px 100px -20px rgba(0, 0, 0, 0.7);
            }}
            .header {{
                text-align: center;
                margin-bottom: 40px;
            }}
            h1 {{
                font-size: 3rem;
                margin: 0;
                background: linear-gradient(135deg, #00d2ff 0%, #9D50BB 100%);
                -webkit-background-clip: text;
                -webkit-text-fill-color: transparent;
                letter-spacing: -1.5px;
            }}
            .date {{
                color: #666;
                font-size: 1.2rem;
                margin-top: 5px;
            }}
            .stats {{
                display: grid;
                grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
                gap: 25px;
                margin-bottom: 40px;
            }}
            .stat-card {{
                background: linear-gradient(145deg, rgba(255,255,255,0.05), rgba(255,255,255,0.01));
                padding: 30px;
                border-radius: 24px;
                border: 1px solid rgba(255, 255, 255, 0.1);
                position: relative;
                overflow: hidden;
            }}
            .stat-card::before {{
                content: '';
                position: absolute;
                top: 0; left: 0; width: 4px; height: 100%;
            }}
            .nifty-card::before {{ background: #00d2ff; }}
            .hdfc-card::before {{ background: #9D50BB; }}
            
            .stat-label {{
                font-size: 0.9rem;
                color: #888;
                text-transform: uppercase;
                letter-spacing: 2px;
                margin-bottom: 12px;
            }}
            .stat-value {{
                font-size: 2.2rem;
                font-weight: 600;
                margin-bottom: 8px;
            }}
            .stat-change {{
                font-size: 1.1rem;
                font-weight: 500;
                display: flex;
                align-items: center;
                gap: 8px;
            }}
            .up {{ color: #00ffa3; }}
            .down {{ color: #ff3c78; }}
            
            .sma-info {{
                margin-top: 15px;
                padding-top: 15px;
                border-top: 1px solid rgba(255,255,255,0.05);
                font-size: 0.85rem;
                color: #666;
            }}

            #chart-container {{
                width: 100%;
                border-radius: 24px;
                overflow: hidden;
                border: 1px solid rgba(255, 255, 255, 0.05);
                background: rgba(0,0,0,0.2);
            }}
            .footer {{
                margin-top: 40px;
                padding: 30px;
                color: #333;
                font-size: 0.8rem;
                text-align: center;
                letter-spacing: 1px;
            }}
            .instruction {{
                text-align: center;
                color: #555;
                font-size: 0.9rem;
                margin-bottom: 20px;
            }}
        </style>
    </head>
    <body>
        <div class="container">
            <div class="header">
                <h1>Market Alpha Report</h1>
                <div class="date">{datetime.now().strftime('%A, %d %B %Y')}</div>
            </div>
            
            <div class="stats">
                <div class="stat-card nifty-card">
                    <div class="stat-label">Nifty 50 Index</div>
                    <div class="stat-value">{n_end:,.2f}</div>
                    <div class="stat-change {'up' if n_perf >=0 else 'down'}">
                        {'▲' if n_perf >=0 else '▼'} {abs(n_perf):.2f}% <span style="color:#666; font-size:0.8rem">(6m)</span>
                    </div>
                </div>
                <div class="stat-card hdfc-card">
                    <div class="stat-label">HDFC Small Cap NAV</div>
                    <div class="stat-value">{h_end:,.2f}</div>
                    <div class="stat-change {'up' if h_perf >=0 else 'down'}">
                        {'▲' if h_perf >=0 else '▼'} {abs(h_perf):.2f}% <span style="color:#666; font-size:0.8rem">(6m)</span>
                    </div>
                </div>
            </div>

            <div class="instruction">💡 Click on SMA labels in the legend to toggle moving averages</div>

            <div id="chart-container">
                {chart_html}
            </div>
        </div>
        <div class="footer">
            PRECISION MARKET INTELLIGENCE • DATA REFRESHED DAILY
        </div>
    </body>
    </html>
    """
    
    path = os.path.join(os.getcwd(), 'market_report.html')
    with open(path, 'w', encoding='utf-8') as f:
        f.write(html_template)
    print(f"Report fully updated with Moving Averages: {path}")

if __name__ == "__main__":
    print("Fetching Nifty 50 data...")
    n_df = get_nifty50()
    print("Fetching HDFC Small Cap data...")
    h_df = get_hdfc_small_cap()
    
    if n_df is not None and h_df is not None:
        create_report(n_df, h_df)
    else:
        print("Failed to fetch necessary data.")
