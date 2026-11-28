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
        hist = yf.Ticker(symbol).history(period="5d", interval="1d", auto_adjust=False)
        hist = hist.dropna(subset=["Close"])
        if hist.empty:
            raise ValueError("No recent quote returned")
        latest = float(hist["Close"].iloc[-1])
        previous = float(hist["Close"].iloc[-2]) if len(hist) > 1 else None
        change = ((latest / previous) - 1) * 100 if previous else None
        results[key] = {
            "symbol": symbol, "label": label, "unit": unit,
            "value": latest, "previous_close": previous,
            "change_percent": change,
            "session_date": hist.index[-1].date().isoformat(),
            "status": "delayed" if key in {"brent", "gold", "dxy", "us_10y"} else "available",
        }
    except Exception as exc:
        errors.append({"symbol": symbol, "error": str(exc)[:240]})
        results[key] = {"symbol": symbol, "label": label, "unit": unit, "value": None,
                        "previous_close": None, "change_percent": None,
                        "session_date": None, "status": "unavailable"}

payload = {
    "generated_at_utc": now,
    "source": "Yahoo Finance via yfinance (unofficial; may be delayed or unavailable)",
    "data_status": "partial" if errors else "available",
    "quotes": results,
    "errors": errors,
    "disclaimer": "Market quotes only. This feed does not provide verified CPI/GDP releases, FPI/DII flows, central-bank decisions, or investment recommendations. Missing values are not estimated.",
}
out = Path("public/data/market.json")
out.parent.mkdir(parents=True, exist_ok=True)
out.write_text(json.dumps(payload, indent=2), encoding="utf-8")
print(f"Wrote {out}; {len(results)-len(errors)}/{len(results)} quotes available")
