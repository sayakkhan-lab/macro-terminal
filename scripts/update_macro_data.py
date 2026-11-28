"""Collect official macroeconomic observations from FRED CSV exports and World Bank API.
FRED graph CSV is a public download endpoint (not the authenticated JSON API); it is
convenient but not a formal API contract. Every observation retains its source date.
World Bank values are annual and must not be mistaken for monthly releases.
"""
import csv, io, json, urllib.request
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
    with urllib.request.urlopen(req, timeout=45) as r:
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

def world_bank(country, indicator, label, unit):
    url = f"https://api.worldbank.org/v2/country/{country}/indicator/{indicator}?format=json&per_page=70"
    payload = json.loads(get(url))
    rows = payload[1] if isinstance(payload, list) and len(payload) > 1 and payload[1] else []
    valid = [{"date": str(x["date"]), "value": float(x["value"])} for x in rows if x.get("value") is not None]
    if not valid: raise ValueError("World Bank returned no observations")
    valid.sort(key=lambda x: x["date"])
    return latest_record(valid, label, unit, "World Bank Open Data", "annual", "Annual observation; latest year may lag the current date.")

def main():
    indicators, errors = {}, []
    raw = {}
    for key, (sid, label, unit, freq) in FRED.items():
        try:
            pts = fred_series(sid); raw[key] = pts
            source_name = "OECD via FRED" if key.startswith("india_") else "FRED / underlying US statistical agency"
            indicators[key] = latest_record(pts, label, unit, source_name, freq)
        except Exception as e:
            errors.append({"indicator": key, "error": str(e)[:200]})
            indicators[key] = {"label": label, "value": None, "unit": unit, "observation_date": None, "source": "FRED", "status": "unavailable", "frequency": freq}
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
                source_name = "OECD via FRED" if key.startswith("india_") else "FRED / underlying US statistical agency"
                indicators[key] = yoy_record(pts, label, "%", source_name, freq, lag)
        except Exception as e:
            errors.append({"indicator": key, "error": str(e)[:200]})
    for country, country_name in [("IND","India"),("CHN","China"),("USA","United States"),("DEU","Germany"),("SAU","Saudi Arabia")]:
        for suffix, wb_id, label, unit in [
            ("gdp_growth", "NY.GDP.MKTP.KD.ZG", f"{country_name} GDP growth", "%"),
            ("inflation", "FP.CPI.TOTL.ZG", f"{country_name} CPI inflation", "%"),
        ]:
            key = f"{country.lower()}_{suffix}"
            try: indicators[key] = world_bank(country, wb_id, label, unit)
            except Exception as e:
                errors.append({"indicator": key, "error": str(e)[:200]})
                indicators[key] = {"label": label, "value": None, "unit": unit, "observation_date": None, "source": "World Bank Open Data", "frequency": "annual", "status": "unavailable"}
    result = {
        "generated_at_utc": datetime.now(timezone.utc).isoformat(),
        "status": "partial" if errors else "available",
        "indicators": indicators,
        "errors": errors,
        "methodology": "US monthly/quarterly series from FRED CSV downloads. YoY calculated from published index observations. India, China, US, Germany and Saudi Arabia annual GDP growth and CPI inflation from World Bank Open Data. Annual World Bank observations are not current monthly prints and may lag.",
        "limitations": ["No consensus estimates or surprise calculations are supplied.", "No India monthly CPI, India GDP quarterly, PMI, FPI/DII, official event calendar, or RBI policy probability feed is connected yet.", "FRED graph CSV is a public download route rather than the authenticated FRED API; it may change."]
    }
    Path("public/data").mkdir(parents=True, exist_ok=True)
    Path("public/data/macro.json").write_text(json.dumps(result, indent=2), encoding="utf-8")
    print(f"Wrote public/data/macro.json: {len(indicators)-len(errors)}/{len(indicators)} indicators available; {len(errors)} fetch errors")

if __name__ == "__main__":
    main()
