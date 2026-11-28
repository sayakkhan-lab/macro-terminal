"""Fetch latest available market quotes from Yahoo Finance via yfinance.
This is an unofficial public feed; values are delayed/subject to provider availability.
"""
from datetime import datetime, timezone
from pathlib import Path
import json
import yfinance as yf

SYMBOLS = {
    "nifty": ("^NSEI", "NIFTY 50", "index"),
    "sensex": ("^BSESN", "SENSEX", "index"),
    "banknifty": ("^NSEBANK", "BANK NIFTY", "index"),
    "usd_inr": ("INR=X", "USD/INR", "currency"),
    "brent": ("BZ=F", "Brent crude", "USD/bbl"),
    "gold": ("GC=F", "Gold futures", "USD/oz"),
    "dxy": ("DX-Y.NYB", "US Dollar Index", "index"),
    "us_10y": ("^TNX", "US 10Y yield", "%"),
    "india_vix": ("^INDIAVIX", "India VIX", "index"),
}

now = datetime.now(timezone.utc).isoformat()
results, errors = {}, []
for key, (symbol, label, unit) in SYMBOLS.items():
    try:
        ticker = yf.Ticker(symbol)
        daily = ticker.history(period="5d", interval="1d", auto_adjust=False).dropna(subset=["Close"])
        intraday = ticker.history(period="5d", interval="15m", auto_adjust=False).dropna(subset=["Close"])
        if not daily.empty and not intraday.empty:
            latest_row = intraday.iloc[-1]
            latest_index = intraday.index[-1]
            latest = float(latest_row["Close"])
            previous = float(daily["Close"].iloc[-2]) if len(daily) > 1 else None
            interval = "15m"
        elif not daily.empty:
            latest_index = daily.index[-1]
            latest = float(daily["Close"].iloc[-1])
            previous = float(daily["Close"].iloc[-2]) if len(daily) > 1 else None
            interval = "1d"
        else:
            raise ValueError("No recent intraday or daily quote returned")
        change = ((latest / previous) - 1) * 100 if previous else None
        results[key] = {
            "symbol": symbol, "label": label, "unit": unit,
            "value": latest, "previous_close": previous,
            "change_percent": change,
            "session_date": latest_index.date().isoformat(),
            "quote_time": latest_index.isoformat(),
            "quote_interval": interval,
            "status": "delayed" if key in {"brent", "gold", "dxy", "us_10y"} or interval == "15m" else "available",
        }
    except Exception as exc:
        errors.append({"symbol": symbol, "error": str(exc)[:240]})
        results[key] = {"symbol": symbol, "label": label, "unit": unit, "value": None,
                        "previous_close": None, "change_percent": None,
                        "session_date": None, "quote_time": None, "quote_interval": None,
                        "status": "unavailable"}

payload = {
    "generated_at_utc": now,
    "source": "Yahoo Finance via yfinance 15-minute bars when available (unofficial; delayed and not exchange-grade realtime)",
    "data_status": "partial" if errors else "available",
    "quotes": results,
    "errors": errors,
    "disclaimer": "Quotes use the latest available 15-minute bar when supplied, with daily-close fallback. Data may be delayed or unavailable and is not exchange-grade realtime. Macro releases, flows and policy feeds are collected separately. Missing values are not estimated.",
}
out = Path("public/data/market.json")
out.parent.mkdir(parents=True, exist_ok=True)
out.write_text(json.dumps(payload, indent=2), encoding="utf-8")
print(f"Wrote {out}; {len(results)-len(errors)}/{len(results)} quotes available")
