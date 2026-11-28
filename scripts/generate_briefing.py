import json, os, sys, urllib.request
from datetime import datetime, timezone
from pathlib import Path
MARKET=Path("public/data/market.json"); MACRO=Path("public/data/macro.json"); OUT=Path("public/data/briefing.json")
def fallback(reason, macro=None, market=None):
 macro=macro or {}; market=market or {}
 flows=macro.get("fii_dii") or {}
 rows=flows.get("rows") or []
 fpi=next((x for x in rows if "FII" in x.get("category","").upper() or "FPI" in x.get("category","").upper()),None)
 dii=next((x for x in rows if "DII" in x.get("category","").upper()),None)
 flow_parts=[]
 if fpi: flow_parts.append(f"FII/FPI net ₹{fpi.get('net_value_cr',0):,.2f} crore")
 if dii: flow_parts.append(f"DII net ₹{dii.get('net_value_cr',0):,.2f} crore")
 flow_summary=(f"NSE provisional data for {flows.get('date')}: "+"; ".join(flow_parts)+".") if flow_parts else "NSE FII/FPI and DII flow values are unavailable."
 indicators=macro.get("indicators") or {}
 def observation(key):
  x=indicators.get(key) or {}
  if x.get("value") is None: return "unavailable"
  return f"{x.get('value')} {x.get('unit','')} (observation {x.get('observation_date','date unavailable')})"
 q=market.get("quotes") or {}
 usd=q.get("usd_inr") or {}; brent=q.get("brent") or {}
 inr_context=f"USD/INR quote: {usd.get('value','unavailable')} on {usd.get('session_date','date unavailable')}; India 10Y monthly yield: {observation('india_10y')}; US 10Y: {observation('us_10y')}; Brent quote: {brent.get('value','unavailable')} on {brent.get('session_date','date unavailable')}. These are context observations, not causal attribution."
 top=[{"headline":"Market-data-only briefing","so_what":reason,"action_items":["Use the dated quote and macro observations as context; do not infer an investment signal from incomplete feeds."]}]
 if flow_parts:
  top.append({"headline":"India institutional flows · provisional","so_what":flow_summary+" NSE states this dataset is provisional and may be revised.","action_items":["Compare with final NSDL/CDSL FPI records before treating the FPI figure as final."]})
 return {"date":datetime.now(timezone.utc).date().isoformat(),"data_releases":[],"regime":{"india":None,"us":None,"changed_since_last_week":None,"evidence":"Regime classification withheld: no verified release consensus or complete growth/inflation panel."},"policy_outlook":{"rbi":{"next_meeting":None,"expected_action":"Insufficient data","probability_shift":"Insufficient data","reasoning":"No verified policy-pricing data supplied."},"fed":{"next_meeting":None,"expected_action":"Insufficient data","probability_shift":"Insufficient data","reasoning":"No verified policy-pricing data supplied."}},"india_flows_and_currency":{"fpi_view":flow_summary,"inr_drivers":inr_context,"rbi_intervention_risk":null},"sector_analysis":[],"interaction_effects":"Insufficient verified sector breadth and release-consensus data for robust interaction analysis.","morning_brief":{"top_3":top,"sectors_to_watch":{"accumulate":[],"avoid":[]},"key_events_next_7_days":[],"net_sentiment":"NEUTRAL","sentiment_score":0},"data_quality":{"missing_fields":["India monthly CPI actual and consensus","PMI actuals and consensus","final confirmed FPI records","sector breadth and relative strength","official RBI/Fed policy pricing","verified economic calendar"],"stale_fields":macro.get("stale_fields",[]),"unverified_sources":["Yahoo Finance via yfinance is unofficial and may be delayed","NSE FII/FPI and DII figures are provisional until confirmed"],"limitations":[reason,"Annual World Bank figures are annual observations, not current monthly releases.","Research context only; not investment advice."]},"tomorrow_market_flip_factor":"Insufficient verified release and sector data to identify a reliable flip factor."}

def main():
 market=json.loads(MARKET.read_text()); macro=json.loads(MACRO.read_text()) if MACRO.exists() else {}; key=os.environ.get("ANTHROPIC_API_KEY","").strip()
 if not key:
  OUT.parent.mkdir(parents=True,exist_ok=True); OUT.write_text(json.dumps(fallback("ANTHROPIC_API_KEY is missing; AI briefing was not generated.",macro,market),indent=2)); return
 prompt="""Return ONLY valid JSON matching the required schema. Be a conservative institutional macro analyst. Use ONLY supplied snapshot. Never claim current events, economic releases, consensus, flows, policy meetings, sector performance or forecasts not in it. Yahoo Finance/yfinance is unofficial and may be delayed; session_date is quote date, not generated_at. data_releases=[]; sector_analysis=[]; india/us regime and changed_since_last_week=null; policy dates null and actions/probability say Insufficient data; set RBI intervention risk to null unless supported by evidence; use supplied NSE FII/FPI and DII flows only as provisional daily values; key_events_next_7_days=[]; sectors accumulate/avoid=[]; sentiment only from supplied quotes with low confidence; quote values exactly match snapshot; missing values unavailable; USD/INR rising means rupee weakening. List missing official macro, flow and sector datasets; identify Yahoo as unofficial. flip factor must be a supplied quote or say insufficient data.
Shape: {"date":"YYYY-MM-DD","data_releases":[],"regime":{"india":null,"us":null,"changed_since_last_week":null,"evidence":"..."},"policy_outlook":{"rbi":{"next_meeting":null,"expected_action":"...","probability_shift":"...","reasoning":"..."},"fed":{"next_meeting":null,"expected_action":"...","probability_shift":"...","reasoning":"..."}},"india_flows_and_currency":{"fpi_view":"...","inr_drivers":"...","rbi_intervention_risk":null},"sector_analysis":[],"interaction_effects":"...","morning_brief":{"top_3":[{"headline":"...","so_what":"...","action_items":["..."]}],"sectors_to_watch":{"accumulate":[],"avoid":[]},"key_events_next_7_days":[],"net_sentiment":"NEUTRAL","sentiment_score":0},"data_quality":{"missing_fields":[],"stale_fields":[],"unverified_sources":[],"limitations":[]},"tomorrow_market_flip_factor":"..."}
Market and macro snapshot; preserve every observation date and frequency, and never treat annual data as monthly:\n""" + json.dumps({"market":market,"macro":macro},ensure_ascii=False)
 body=json.dumps({"model":"claude-sonnet-4-5-20250929","max_tokens":3500,"temperature":0,"messages":[{"role":"user","content":prompt}]}).encode()
 req=urllib.request.Request("https://api.anthropic.com/v1/messages",data=body,headers={"x-api-key":key,"anthropic-version":"2023-06-01","content-type":"application/json"})
 try:
  with urllib.request.urlopen(req,timeout=90) as response: payload=json.loads(response.read())
  raw="".join(x.get("text","") for x in payload.get("content",[]) if x.get("type")=="text").strip()
  if raw.startswith("```"): raw=raw.split("\n",1)[1].rsplit("```",1)[0].strip()
  data=json.loads(raw); required=["data_releases","sector_analysis","morning_brief","policy_outlook","regime","data_quality","india_flows_and_currency","interaction_effects","tomorrow_market_flip_factor"]
  if not isinstance(data,dict) or any(k not in data for k in required): raise ValueError("AI response missing required fields")
  data["date"]=datetime.now(timezone.utc).date().isoformat()
  data["data_quality"].setdefault("unverified_sources",[]).append("Yahoo Finance via yfinance; unofficial/delayed snapshot only")
  data["data_quality"].setdefault("limitations",[]).append("No India monthly CPI/PMI consensus, sector breadth or official event calendar connected; NSE flows are provisional.")
  OUT.parent.mkdir(parents=True,exist_ok=True); OUT.write_text(json.dumps(data,indent=2,ensure_ascii=False),encoding="utf-8"); print("AI briefing generated.")
 except urllib.error.HTTPError as exc:
  reason="Anthropic API rejected the configured key (HTTP "+str(exc.code)+"). Create a fresh API key in the Anthropic Console and replace the ANTHROPIC_API_KEY GitHub secret."
  OUT.parent.mkdir(parents=True,exist_ok=True); OUT.write_text(json.dumps(fallback(reason,macro,market),indent=2),encoding="utf-8")
  print(reason+" Publishing market data with a clearly marked unavailable AI briefing.")
 except Exception as exc:
  reason="AI briefing generation failed: "+str(exc)[:220]
  OUT.parent.mkdir(parents=True,exist_ok=True); OUT.write_text(json.dumps(fallback(reason,macro,market),indent=2),encoding="utf-8")
  print(reason+" Publishing market data with a clearly marked unavailable AI briefing.")
if __name__=="__main__": main()
