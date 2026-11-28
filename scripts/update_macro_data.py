"""Collect official macroeconomic observations from FRED CSV exports and World Bank API.
FRED graph CSV is a public download endpoint (not the authenticated JSON API); it is
convenient but not a formal API contract. Every observation retains its source date.
World Bank values are annual and must not be mistaken for monthly releases.
"""
import csv, io, json, urllib.request, requests
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone
from pathlib import Path

FRED = {
    "us_cpi_index": ("CPIAUCSL", "US CPI index", "index", "monthly"),
    "us_core_cpi_index": ("CPILFESL", "US Core CPI index", "index", "monthly"),
    "us_unemployment": ("UNRATE", "US unemployment rate", "%", "monthly"),
    "fed_funds": ("FEDFUNDS", "Fed funds effective rate", "%", "monthly"),
    "us_10y": ("DGS10", "US 10Y Treasury yield", "%", "daily"),
    "us_real_gdp": ("GDPC1", "US real GDP", "USD bn, chained 2017", "quarterly"),
    "us_industrial_production": ("INDPRO", "US industrial production index", "index", "monthly"),
    "us_pce_price_index": ("PCEPI", "US PCE price index", "index", "monthly"),
    "us_payrolls": ("PAYEMS", "US nonfarm payrolls", "thousands", "monthly"),
    "india_10y": ("INDIRLTLT01STM", "India 10Y government bond yield (OECD monthly)", "%", "monthly"),
    "india_real_gdp": ("NGDPRNSAXDCINQ", "India real GDP", "INR million, not seasonally adjusted", "quarterly"),
}

def get(url):
    req = urllib.request.Request(url, headers={"User-Agent": "MacroTerminal/1.0 research dashboard"})
    with urllib.request.urlopen(req, timeout=30) as r:
        return r.read().decode("utf-8")

def fred_series(series_id):
    raw = get("https://fred.stlouisfed.org/graph/fredgraph.csv?id=" + series_id)
    rows = list(csv.DictReader(io.StringIO(raw)))
    if not rows:
        raise ValueError("FRED returned no rows")
    key = series_id
    clean = []
    for row in rows:
        val = (row.get(key) or "").strip()
        if val and val != ".":
            try: clean.append({"date": row.get("observation_date") or row.get("DATE"), "value": float(val)})
            except ValueError: pass
    if not clean: raise ValueError("No valid FRED observations")
    return clean

def latest_record(points, label, unit, source, frequency, derived=None):
    latest = points[-1]
    previous = points[-2] if len(points) > 1 else None
    return {
        "label": label, "value": latest["value"], "unit": unit,
        "observation_date": latest["date"],
        "previous_value": previous["value"] if previous else None,
        "previous_date": previous["date"] if previous else None,
        "change": (latest["value"] - previous["value"]) if previous else None,
        "change_percent": ((latest["value"] / previous["value"] - 1) * 100) if previous and previous["value"] else None,
        "frequency": frequency, "source": source, "status": "available",
        "calculation": derived or "Reported observation; no transformation."
    }

def yoy_record(points, label, unit, source, frequency, lag):
    if len(points) <= lag: raise ValueError("Insufficient history for year-over-year calculation")
    latest, prior = points[-1], points[-1-lag]
    return {
        "label": label, "value": (latest["value"] / prior["value"] - 1) * 100 if prior["value"] else None,
        "unit": unit, "observation_date": latest["date"], "previous_value": None,
        "previous_date": prior["date"], "change": None, "change_percent": None,
        "frequency": frequency, "source": source, "status": "available",
        "calculation": "Calculated year-over-year from reported index values."
    }

def world_bank_batch(indicator):
    countries = ["IND", "CHN", "USA", "DEU", "SAU"]
    joined = ";".join(countries)
    url = f"https://api.worldbank.org/v2/country/{joined}/indicator/{indicator}?format=json&per_page=500"
    payload = json.loads(get(url))
    rows = payload[1] if isinstance(payload, list) and len(payload) > 1 and payload[1] else []
    grouped = {code: [] for code in countries}
    for item in rows:
        code = item.get("countryiso3code")
        if code in grouped and item.get("value") is not None:
            grouped[code].append({"date": str(item["date"]), "value": float(item["value"])})
    return grouped

def fetch_nse_fii_dii():
    headers = {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36",
        "Accept": "application/json, text/plain, */*",
        "Accept-Language": "en-US,en;q=0.9",
        "Referer": "https://www.nseindia.com/reports/fii-dii",
    }
    session = requests.Session()
    session.headers.update(headers)
    session.get("https://www.nseindia.com", timeout=15)
    session.get("https://www.nseindia.com/reports/fii-dii", timeout=15)
    response = session.get("https://www.nseindia.com/api/fiidiiTradeReact", timeout=15)
    response.raise_for_status()
    rows = response.json()
    if not isinstance(rows, list) or not rows:
        raise ValueError("NSE returned an empty or unexpected FII/DII response")
    parsed = []
    for row in rows:
        date_raw = str(row.get("date", ""))
        try:
            date_iso = datetime.strptime(date_raw, "%d-%b-%Y").date().isoformat()
        except Exception:
            date_iso = date_raw
        parsed.append({
            "date": date_iso,
            "category": str(row.get("category", "")).strip(),
            "buy_value_cr": float(row.get("buyValue", 0) or 0),
            "sell_value_cr": float(row.get("sellValue", 0) or 0),
            "net_value_cr": float(row.get("netValue", 0) or 0),
        })
    latest_date = max((x["date"] for x in parsed), default=None)
    latest = [x for x in parsed if x["date"] == latest_date]
    if not latest:
        raise ValueError("Could not identify the latest NSE FII/DII date")
    return {"date": latest_date, "rows": latest, "source": "NSE India official website (provisional daily trading activity)", "status": "provisional"}

def main():
    previous_data = {}
    try:
        previous_data = json.loads(Path("public/data/macro.json").read_text(encoding="utf-8"))
    except Exception:
        previous_data = {}
    previous_indicators = previous_data.get("indicators", {})
    indicators, errors = {}, []
    raw = {}
    def fetch_fred_item(item):
        key, (sid, label, unit, freq) = item
        try:
            return key, fred_series(sid), None
        except Exception as e:
            return key, None, str(e)[:200]
    with ThreadPoolExecutor(max_workers=4) as pool:
        fetched = list(pool.map(fetch_fred_item, FRED.items()))
    for key, points, error in fetched:
        sid, label, unit, freq = FRED[key]
        if error:
            errors.append({"indicator": key, "error": error})
            old = previous_indicators.get(key)
            indicators[key] = ({**old, "status": "stale", "last_fetch_error": error} if old and old.get("value") is not None else {"label": label, "value": None, "unit": unit, "observation_date": None, "source": "FRED", "status": "unavailable", "frequency": freq})
        else:
            raw[key] = points
            source_name = "OECD via FRED" if key == "india_10y" else "IMF via FRED" if key.startswith("india_real_gdp") else "FRED / underlying US statistical agency"
            indicators[key] = latest_record(points, label, unit, source_name, freq)
    for key, source_key, label, lag in [
        ("us_cpi_yoy", "us_cpi_index", "US CPI inflation (YoY)", 12),
        ("us_core_cpi_yoy", "us_core_cpi_index", "US core CPI inflation (YoY)", 12),
        ("us_industrial_production_yoy", "us_industrial_production", "US industrial production (YoY)", 12),
        ("us_real_gdp_yoy", "us_real_gdp", "US real GDP (YoY)", 4),
        ("us_pce_yoy", "us_pce_price_index", "US PCE inflation (YoY)", 12),
        ("us_payroll_change", "us_payrolls", "US nonfarm payroll change", 1),
        ("india_real_gdp_yoy", "india_real_gdp", "India real GDP growth (YoY)", 4),
    ]:
        try:
            pts = raw[source_key]
            if key == "us_payroll_change":
                a, b = pts[-1], pts[-2]
                indicators[key] = {"label": label, "value": a["value"]-b["value"], "unit": "thousands", "observation_date": a["date"], "previous_date": b["date"], "source": "FRED / US BLS", "frequency": "monthly", "status": "available", "calculation": "Change from previous reported month."}
            else:
                freq = "quarterly" if lag == 4 else "monthly"
                source_name = "OECD via FRED" if key == "india_10y" else "IMF via FRED" if key.startswith("india_real_gdp") else "FRED / underlying US statistical agency"
                indicators[key] = yoy_record(pts, label, "%", source_name, freq, lag)
        except Exception as e:
            errors.append({"indicator": key, "error": str(e)[:200]})
            old = previous_indicators.get(key)
            if old and old.get("value") is not None:
                indicators[key] = {**old, "status": "stale", "last_fetch_error": str(e)[:200]}
            else:
                source_name = "IMF via FRED" if key.startswith("india_real_gdp") else "FRED / underlying US statistical agency"
                indicators[key] = {"label": label, "value": None, "unit": "%" if key != "us_payroll_change" else "thousands", "observation_date": None, "source": source_name, "frequency": "quarterly" if lag == 4 else "monthly", "status": "unavailable"}
    countries = [("IND","India"),("CHN","China"),("USA","United States"),("DEU","Germany"),("SAU","Saudi Arabia")]
    for suffix, wb_id, label_suffix in [
        ("gdp_growth", "NY.GDP.MKTP.KD.ZG", "GDP growth"),
        ("inflation", "FP.CPI.TOTL.ZG", "CPI inflation"),
    ]:
        try:
            grouped = world_bank_batch(wb_id)
            for country, country_name in countries:
                key = f"{country.lower()}_{suffix}"
                points = sorted(grouped.get(country, []), key=lambda x: x["date"])
                if not points: raise ValueError(f"No World Bank observations for {country}")
                indicators[key] = latest_record(points, f"{country_name} {label_suffix}", "%", "World Bank Open Data", "annual", "Annual observation; latest year may lag the current date.")
        except Exception as e:
            errors.append({"indicator": f"world_bank_{suffix}", "error": str(e)[:200]})
            for country, country_name in countries:
                key = f"{country.lower()}_{suffix}"
                old = previous_indicators.get(key)
                indicators[key] = ({**old, "status": "stale", "last_fetch_error": str(e)[:200]} if old and old.get("value") is not None else {"label": f"{country_name} {label_suffix}", "value": None, "unit": "%", "observation_date": None, "source": "World Bank Open Data", "frequency": "annual", "status": "unavailable"})
    try:
        fii_dii = fetch_nse_fii_dii()
    except Exception as e:
        old_flows = previous_data.get("fii_dii") or {}
        fii_dii = ({**old_flows, "status": "stale", "error": str(e)[:240]} if old_flows.get("rows") else {"date": None, "rows": [], "source": "NSE India", "status": "unavailable", "error": str(e)[:240]})
        errors.append({"indicator": "india_fii_dii", "error": str(e)[:200]})
    result = {
        "generated_at_utc": datetime.now(timezone.utc).isoformat(),
        "fii_dii": fii_dii,
        "status": "partial" if errors else "available",
        "indicators": indicators,
        "errors": errors,
        "stale_fields": [key for key, value in indicators.items() if value.get("status") == "stale"] + (["india_fii_dii"] if fii_dii.get("status") == "stale" else []),
        "methodology": "US monthly/quarterly series from FRED CSV downloads; India 10Y yield is an OECD series via FRED and India quarterly real GDP is an IMF series via FRED. US YoY inflation/growth rates are calculated from published index observations. India, China, US, Germany and Saudi Arabia annual GDP growth and CPI inflation are from World Bank Open Data. Daily FII/FPI and DII flows are from NSE India and marked provisional. Annual World Bank observations are not current monthly prints and may lag.",
        "limitations": ["No consensus estimates or surprise calculations are supplied.", "No India monthly CPI, PMI, official event calendar, or RBI policy probability feed is connected yet.", "FRED graph CSV is a public download route rather than the authenticated FRED API; it may change.", "NSE FII/FPI and DII data are provisional and may be revised; final FPI records are published by NSDL/CDSL."]
    }
    Path("public/data").mkdir(parents=True, exist_ok=True)
    Path("public/data/macro.json").write_text(json.dumps(result, indent=2), encoding="utf-8")
    print(f"Wrote public/data/macro.json: {len(indicators)-len(errors)}/{len(indicators)} indicators available; {len(errors)} fetch errors")

if __name__ == "__main__":
    main()
