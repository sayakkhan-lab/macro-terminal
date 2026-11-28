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

SECTOR_SYMBOLS = {
    "banking": ("^NSEBANK", "Banks / Financials"),
    "it": ("^CNXIT", "IT / Technology"),
    "auto": ("^CNXAUTO", "Auto / Ancillaries"),
    "pharma": ("^CNXPHARMA", "Pharma / Healthcare"),
    "fmcg": ("^CNXFMCG", "FMCG / Consumer"),
    "metals": ("^CNXMETAL", "Metals / Mining"),
    "energy": ("^CNXENERGY", "Energy / Oil & Gas"),
    "realty": ("^CNXREALTY", "Realty"),
    "psu_banks": ("^CNXPSUBANK", "PSU Banks"),
    "infrastructure": ("^CNXINFRA", "Infrastructure"),
    "financial_services": ("^CNXFIN", "Financial Services"),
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


# Sector indices: daily history supports 1D, 1W, 1M momentum and relative strength.
sector_results = {}
try:
    nifty_hist = yf.Ticker("^NSEI").history(period="2mo", interval="1d", auto_adjust=False).dropna(subset=["Close"])
    nifty_5d = (float(nifty_hist["Close"].iloc[-1]) / float(nifty_hist["Close"].iloc[-6]) - 1) * 100 if len(nifty_hist) >= 6 else None
except Exception:
    nifty_5d = None

for key, (symbol, label) in SECTOR_SYMBOLS.items():
    try:
        hist = yf.Ticker(symbol).history(period="2mo", interval="1d", auto_adjust=False).dropna(subset=["Close"])
        if len(hist) < 2:
            raise ValueError("Insufficient daily history")
        last = float(hist["Close"].iloc[-1])
        prev = float(hist["Close"].iloc[-2])
        close_5d = float(hist["Close"].iloc[-6]) if len(hist) >= 6 else None
        close_1m = float(hist["Close"].iloc[-21]) if len(hist) >= 21 else None
        change_1d = (last / prev - 1) * 100 if prev else None
        change_5d = (last / close_5d - 1) * 100 if close_5d else None
        change_1m = (last / close_1m - 1) * 100 if close_1m else None
        relative_5d = change_5d - nifty_5d if change_5d is not None and nifty_5d is not None else None
        # Transparent screening score; not a forecast or investment recommendation.
        score = round(max(0, min(100, 50 + 3 * change_5d + 1.5 * change_1m + 3 * relative_5d)), 1) if change_5d is not None and change_1m is not None and relative_5d is not None else None
        sector_results[key] = {
            "label": label, "symbol": symbol, "value": last,
            "change_1d_percent": change_1d, "change_5d_percent": change_5d,
            "change_1m_percent": change_1m, "relative_strength_5d_percent": relative_5d,
            "score_0_100": score, "observation_date": hist.index[-1].date().isoformat(),
            "source": "Yahoo Finance via yfinance (unofficial daily index history)",
            "status": "delayed"
        }
    except Exception as exc:
        errors.append({"symbol": symbol, "error": str(exc)[:240]})
        sector_results[key] = {
            "label": label, "symbol": symbol, "value": None,
            "change_1d_percent": None, "change_5d_percent": None,
            "change_1m_percent": None, "relative_strength_5d_percent": None,
            "score_0_100": None, "observation_date": None,
            "source": "Yahoo Finance via yfinance (unofficial daily index history)",
            "status": "unavailable"
        }

payload = {
    "generated_at_utc": now,
    "source": "Yahoo Finance via yfinance 15-minute bars when available (unofficial; delayed and not exchange-grade realtime)",
    "data_status": "partial" if errors else "available",
    "quotes": results,
    "sector_indices": sector_results,
    "sector_score_method": "0-100 screening score = 50 + 3×5-day return + 1.5×1-month return + 3×5-day relative strength versus NIFTY 50; clipped to 0-100. Momentum-only proxy, not breadth, flows, or a forecast.",
    "errors": errors,
    "disclaimer": "Quotes use the latest available 15-minute bar when supplied, with daily-close fallback. Data may be delayed or unavailable and is not exchange-grade realtime. Macro releases, flows and policy feeds are collected separately. Missing values are not estimated.",
}
out = Path("public/data/market.json")
out.parent.mkdir(parents=True, exist_ok=True)
out.write_text(json.dumps(payload, indent=2), encoding="utf-8")
print(f"Wrote {out}; {len(results)-len(errors)}/{len(results)} quotes available")
