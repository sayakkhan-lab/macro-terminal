import json, os, sys, urllib.request
from datetime import datetime, timezone
from pathlib import Path
MARKET=Path("public/data/market.json"); MACRO=Path("public/data/macro.json"); OUT=Path("public/data/briefing.json")
def fallback(reason):
 return {"date":datetime.now(timezone.utc).date().isoformat(),"data_releases":[],"regime":{"india":None,"us":None,"changed_since_last_week":None,"evidence":reason},"policy_outlook":{"rbi":{"next_meeting":None,"expected_action":"Insufficient data","probability_shift":"Insufficient data","reasoning":"No verified official releases or policy pricing supplied."},"fed":{"next_meeting":None,"expected_action":"Insufficient data","probability_shift":"Insufficient data","reasoning":"No verified official releases or policy pricing supplied."}},"india_flows_and_currency":{"fpi_view":"Insufficient data — FPI/DII feed not connected.","inr_drivers":"Only USD/INR quote supplied; other drivers unverified.","rbi_intervention_risk":"Low"},"sector_analysis":[],"interaction_effects":"Insufficient verified sector and macro data for robust interaction analysis.","morning_brief":{"top_3":[{"headline":"Market-data-only briefing","so_what":reason,"action_items":["Verify official releases and market quotes before portfolio decisions."]}],"sectors_to_watch":{"accumulate":[],"avoid":[]},"key_events_next_7_days":[],"net_sentiment":"NEUTRAL","sentiment_score":0},"data_quality":{"missing_fields":["CPI/GDP/PMI actuals and consensus","FPI/DII flows","India 10Y yield","sector breadth and relative strength","official RBI/Fed policy pricing","verified economic calendar"],"stale_fields":[],"unverified_sources":["Yahoo Finance via yfinance is unofficial and may be delayed"],"limitations":[reason,"Research context only; not investment advice."]},"tomorrow_market_flip_factor":"Insufficient verified data to identify a reliable flip factor."}
def main():
 market=json.loads(MARKET.read_text()); macro=json.loads(MACRO.read_text()) if MACRO.exists() else {}; key=os.environ.get("ANTHROPIC_API_KEY","").strip()
 if not key:
  OUT.parent.mkdir(parents=True,exist_ok=True); OUT.write_text(json.dumps(fallback("ANTHROPIC_API_KEY is missing; AI briefing was not generated."),indent=2)); return
 prompt="""Return ONLY valid JSON matching the required schema. Be a conservative institutional macro analyst. Use ONLY supplied snapshot. Never claim current events, economic releases, consensus, flows, policy meetings, sector performance or forecasts not in it. Yahoo Finance/yfinance is unofficial and may be delayed; session_date is quote date, not generated_at. data_releases=[]; sector_analysis=[]; india/us regime and changed_since_last_week=null; policy dates null and actions/probability say Insufficient data; FPI/DII unavailable; key_events_next_7_days=[]; sectors accumulate/avoid=[]; sentiment only from supplied quotes with low confidence; quote values exactly match snapshot; missing values unavailable; USD/INR rising means rupee weakening. List missing official macro, flow and sector datasets; identify Yahoo as unofficial. flip factor must be a supplied quote or say insufficient data.
Shape: {"date":"YYYY-MM-DD","data_releases":[],"regime":{"india":null,"us":null,"changed_since_last_week":null,"evidence":"..."},"policy_outlook":{"rbi":{"next_meeting":null,"expected_action":"...","probability_shift":"...","reasoning":"..."},"fed":{"next_meeting":null,"expected_action":"...","probability_shift":"...","reasoning":"..."}},"india_flows_and_currency":{"fpi_view":"...","inr_drivers":"...","rbi_intervention_risk":"Low"},"sector_analysis":[],"interaction_effects":"...","morning_brief":{"top_3":[{"headline":"...","so_what":"...","action_items":["..."]}],"sectors_to_watch":{"accumulate":[],"avoid":[]},"key_events_next_7_days":[],"net_sentiment":"NEUTRAL","sentiment_score":0},"data_quality":{"missing_fields":[],"stale_fields":[],"unverified_sources":[],"limitations":[]},"tomorrow_market_flip_factor":"..."}
Market and macro snapshot; preserve every observation date and frequency, and never treat annual data as monthly:\n""" + json.dumps({"market":market,"macro":macro},ensure_ascii=False) body=json.dumps({"model":"claude-sonnet-4-5-20250929","max_tokens":3500,"temperature":0,"messages":[{"role":"user","content":prompt}]}).encode()
 req=urllib.request.Request("https://api.anthropic.com/v1/messages",data=body,headers={"x-api-key":key,"anthropic-version":"2023-06-01","content-type":"application/json"})
 try:
  with urllib.request.urlopen(req,timeout=90) as response: payload=json.loads(response.read())
  raw="".join(x.get("text","") for x in payload.get("content",[]) if x.get("type")=="text").strip()
  if raw.startswith("```"): raw=raw.split("\n",1)[1].rsplit("```",1)[0].strip()
  data=json.loads(raw); required=["data_releases","sector_analysis","morning_brief","policy_outlook","regime","data_quality","india_flows_and_currency","interaction_effects","tomorrow_market_flip_factor"]
  if not isinstance(data,dict) or any(k not in data for k in required): raise ValueError("AI response missing required fields")
  data["date"]=datetime.now(timezone.utc).date().isoformat()
  data["data_quality"].setdefault("unverified_sources",[]).append("Yahoo Finance via yfinance; unofficial/delayed snapshot only")
  data["data_quality"].setdefault("limitations",[]).append("No verified official macro releases, FPI/DII flows, sector breadth or event calendar connected.")
  OUT.parent.mkdir(parents=True,exist_ok=True); OUT.write_text(json.dumps(data,indent=2,ensure_ascii=False),encoding="utf-8"); print("AI briefing generated.")
 except urllib.error.HTTPError as exc:
  reason="Anthropic API rejected the configured key (HTTP "+str(exc.code)+"). Create a fresh API key in the Anthropic Console and replace the ANTHROPIC_API_KEY GitHub secret."
  OUT.parent.mkdir(parents=True,exist_ok=True); OUT.write_text(json.dumps(fallback(reason),indent=2),encoding="utf-8")
  print(reason+" Publishing market data with a clearly marked unavailable AI briefing.")
 except Exception as exc:
  reason="AI briefing generation failed: "+str(exc)[:220]
  OUT.parent.mkdir(parents=True,exist_ok=True); OUT.write_text(json.dumps(fallback(reason),indent=2),encoding="utf-8")
  print(reason+" Publishing market data with a clearly marked unavailable AI briefing.")
if __name__=="__main__": main()
