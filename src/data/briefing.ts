// ---------------------------------------------------------------------------
// Types + demo briefing for the "Chief Macro Strategist" briefing schema.
//
// Every value here is DEMO only and clearly labeled as such. The schema
// requires that missing data be represented as null and surfaced as
// "Insufficient data" / "N/A — source down" in the UI — never fabricated.
// ---------------------------------------------------------------------------

export type Region = 'India' | 'United States' | 'China' | 'Middle East' | 'Europe' | 'Global Markets';

export type Surprise = 'beat' | 'miss' | 'inline' | null;
export type Horizon = '1D' | '1M' | '3-6M';
export type Confidence = 'High' | 'Medium' | 'Low';
export type IndiaRegime = 'Goldilocks' | 'Reflation' | 'Stagflation' | 'Slowdown';
export type NetSentiment = 'RISK-ON' | 'NEUTRAL' | 'RISK-OFF';
export type RbiInterventionRisk = 'Low' | 'Medium' | 'High';
export type Stance = 'Overweight' | 'Neutral' | 'Underweight';
export type RrgQuadrant = 'Leading' | 'Weakening' | 'Lagging' | 'Improving';

export interface AssetImpacts {
  Nifty?: number | null;
  Bank_Nifty?: number | null;
  India_10Y_yield?: number | null;
  INR?: number | null;
  US_10Y?: number | null;
  DXY?: number | null;
  Gold?: number | null;
  Brent?: number | null;
  India_VIX?: number | null;
  [k: string]: number | null | undefined;
}

export interface SectorImpacts {
  Banking?: number | null;
  IT?: number | null;
  Pharma?: number | null;
  FMCG?: number | null;
  Auto?: number | null;
  Metals?: number | null;
  Energy?: number | null;
  Realty?: number | null;
  Capital_Goods?: number | null;
  Telecom?: number | null;
  Infra?: number | null;
  [k: string]: number | null | undefined;
}

export interface DataRelease {
  indicator: string;
  region: Region | string;
  actual: number | string | null;
  consensus: number | string | null;
  previous: number | string | null;
  surprise: Surprise;
  significance: number | null;
  interpretation: string;
  impacts: {
    assets: AssetImpacts;
    sectors: SectorImpacts;
  };
  horizon: Horizon;
  confidence: Confidence;
}

export interface SectorAnalysis {
  sector: string;
  score_0_100: number | null;
  stance: Stance;
  rrg_quadrant: RrgQuadrant | null;
  why: string;
  entry_trigger: string;
  exit_or_risk_trigger: string;
}

export interface Top3Item {
  headline: string;
  so_what: string;
  action_items: string[];
}

export interface PolicyOutlookEntry {
  next_meeting: string | null;
  expected_action: string;
  probability_shift: string;
  reasoning: string;
}

export interface MacroBriefing {
  date: string | null;
  data_releases: DataRelease[];
  regime: {
    india: IndiaRegime | null;
    us: IndiaRegime | null;
    changed_since_last_week: boolean | null;
    evidence: string;
  };
  policy_outlook: {
    rbi: PolicyOutlookEntry;
    fed: PolicyOutlookEntry;
  };
  india_flows_and_currency: {
    fpi_view: string;
    inr_drivers: string;
    rbi_intervention_risk: RbiInterventionRisk | null;
  };
  sector_analysis: SectorAnalysis[];
  interaction_effects: string;
  morning_brief: {
    top_3: Top3Item[];
    sectors_to_watch: {
      accumulate: string[];
      avoid: string[];
    };
    key_events_next_7_days: string[];
    net_sentiment: NetSentiment;
    sentiment_score: number;
  };
  data_quality: {
    missing_fields: string[];
    stale_fields: string[];
    unverified_sources: string[];
    limitations: string[];
  };
  tomorrow_market_flip_factor: string;
}

// --- Demo briefing ----------------------------------------------------------
// Every numerical value is DEMO and marked null where the schema would expect
// a real source to supply it. This shape demonstrates every field the renderer
// handles; replace with a live strategist-generated briefing when available.

export const demoBriefing: MacroBriefing = {
  date: '2026-11-28',
  data_releases: [
    {
      indicator: 'India Q2 GDP (demo)',
      region: 'India',
      actual: null,
      consensus: null,
      previous: null,
      surprise: null,
      significance: null,
      interpretation:
        'DEMO ENTRY. No actual data supplied. Awaiting verified release. Confidence reduced due to missing data.',
      impacts: {
        assets: {
          Nifty: null,
          Bank_Nifty: null,
          India_10Y_yield: null,
          INR: null,
          US_10Y: null,
          DXY: null,
          Gold: null,
          Brent: null,
          India_VIX: null,
        },
        sectors: {
          Banking: null,
          IT: null,
          Pharma: null,
          FMCG: null,
          Auto: null,
          Metals: null,
          Energy: null,
          Realty: null,
          Capital_Goods: null,
          Telecom: null,
          Infra: null,
        },
      },
      horizon: '1D',
      confidence: 'Low',
    },
  ],
  regime: {
    india: null,
    us: null,
    changed_since_last_week: null,
    evidence: 'DEMO. Regime classification unavailable without verified releases.',
  },
  policy_outlook: {
    rbi: {
      next_meeting: null,
      expected_action: 'Insufficient data',
      probability_shift: 'Insufficient data',
      reasoning: 'DEMO. Cannot assess without current inflation/growth prints.',
    },
    fed: {
      next_meeting: null,
      expected_action: 'Insufficient data',
      probability_shift: 'Insufficient data',
      reasoning: 'DEMO. Cannot assess without current US inflation/employment prints.',
    },
  },
  india_flows_and_currency: {
    fpi_view: 'Insufficient data',
    inr_drivers: 'DEMO. No flow or rate-differential data supplied.',
    rbi_intervention_risk: 'Low',
  },
  sector_analysis: [
    {
      sector: 'Banking (demo)',
      score_0_100: null,
      stance: 'Neutral',
      rrg_quadrant: null,
      why: 'DEMO. No relative-strength data supplied; stance defaults to Neutral.',
      entry_trigger: 'Insufficient data',
      exit_or_risk_trigger: 'Insufficient data',
    },
  ],
  interaction_effects: 'DEMO. Interaction analysis requires verified cross-asset data.',
  morning_brief: {
    top_3: [
      {
        headline: 'DEMO: Awaiting verified macro releases',
        so_what: 'No actionable conclusion until real data is supplied. Confidence: Low.',
        action_items: ['Load a strategist briefing via JSON to populate this view.'],
      },
    ],
    sectors_to_watch: {
      accumulate: [],
      avoid: [],
    },
    key_events_next_7_days: [],
    net_sentiment: 'NEUTRAL',
    sentiment_score: 0,
  },
  data_quality: {
    missing_fields: ['all numerical values', 'policy meeting dates', 'flow data'],
    stale_fields: [],
    unverified_sources: [],
    limitations: [
      'This is a demo briefing. All values are null/default and must not be treated as real market data.',
    ],
  },
  tomorrow_market_flip_factor:
    'DEMO. The single data point that could reverse today\u2019s view is unspecified until a real briefing is loaded.',
};

// Sample briefing with illustrative (still demo) values to show the renderer
// with populated fields. Clearly labeled as demo throughout.
export const sampleBriefing: MacroBriefing = {
  date: '2026-11-28',
  data_releases: [
    {
      indicator: 'India CPI (demo)',
      region: 'India',
      actual: 4.85,
      consensus: 4.9,
      previous: 4.95,
      surprise: 'beat',
      significance: 3,
      interpretation:
        'DEMO. Inflation cooler than consensus. First-order: real rates rise. Second-order: RBI on-hold case strengthens. Third-order: rate-sensitive sectors supported.',
      impacts: {
        assets: {
          Nifty: 1,
          Bank_Nifty: 2,
          India_10Y_yield: -1,
          INR: 0,
          US_10Y: null,
          DXY: null,
          Gold: 1,
          Brent: null,
          India_VIX: -1,
        },
        sectors: {
          Banking: 2,
          IT: 0,
          Pharma: 1,
          FMCG: 1,
          Auto: 2,
          Metals: -1,
          Energy: -1,
          Realty: 2,
          Capital_Goods: 1,
          Telecom: 0,
          Infra: 1,
        },
      },
      horizon: '1D',
      confidence: 'Medium',
    },
    {
      indicator: 'US Core PCE (demo)',
      region: 'United States',
      actual: null,
      consensus: null,
      previous: null,
      surprise: null,
      significance: null,
      interpretation: 'DEMO. Release pending. Impact assessment withheld pending verified data.',
      impacts: {
        assets: {
          Nifty: null,
          Bank_Nifty: null,
          India_10Y_yield: null,
          INR: null,
          US_10Y: null,
          DXY: null,
          Gold: null,
          Brent: null,
          India_VIX: null,
        },
        sectors: {},
      },
      horizon: '1D',
      confidence: 'Low',
    },
  ],
  regime: {
    india: 'Goldilocks',
    us: 'Reflation',
    changed_since_last_week: false,
    evidence:
      'DEMO. India: cooling inflation + above-trend growth. US: sticky inflation with firm growth. Illustrative only.',
  },
  policy_outlook: {
    rbi: {
      next_meeting: '2026-12-05',
      expected_action: 'Hold',
      probability_shift: 'Slightly higher odds of prolonged pause',
      reasoning: 'DEMO. Cooling CPI supports an extended on-hold stance.',
    },
    fed: {
      next_meeting: '2026-12-18',
      expected_action: 'Insufficient data',
      probability_shift: 'Insufficient data',
      reasoning: 'DEMO. Core PCE pending; cannot assess.',
    },
  },
  india_flows_and_currency: {
    fpi_view: 'DEMO. Tentative net inflows into financials and autos; metals seeing outflows.',
    inr_drivers: 'DEMO. DXY firmness offset by soft oil; range-bound near 83.4.',
    rbi_intervention_risk: 'Low',
  },
  sector_analysis: [
    {
      sector: 'Banking',
      score_0_100: 68,
      stance: 'Overweight',
      rrg_quadrant: 'Leading',
      why: 'DEMO. Cooling inflation supports rate-sensitive earnings; breadth improving.',
      entry_trigger: 'Insufficient data',
      exit_or_risk_trigger: 'Insufficient data',
    },
    {
      sector: 'Auto',
      score_0_100: 64,
      stance: 'Overweight',
      rrg_quadrant: 'Improving',
      why: 'DEMO. Rural demand recovery + lower input cost drag.',
      entry_trigger: 'Insufficient data',
      exit_or_risk_trigger: 'Insufficient data',
    },
    {
      sector: 'Metals',
      score_0_100: 38,
      stance: 'Underweight',
      rrg_quadrant: 'Lagging',
      why: 'DEMO. Weak global demand + China drag; flows negative.',
      entry_trigger: 'Insufficient data',
      exit_or_risk_trigger: 'Insufficient data',
    },
    {
      sector: 'IT',
      score_0_100: 49,
      stance: 'Neutral',
      rrg_quadrant: 'Weakening',
      why: 'DEMO. US growth firm but spending uncertainty; flows mixed.',
      entry_trigger: 'Insufficient data',
      exit_or_risk_trigger: 'Insufficient data',
    },
  ],
  interaction_effects:
    'DEMO. Cooler India CPI + firm DXY = mixed INR; RBI on-hold supports rate-sensitives; soft oil aids OMCs and current account but pressures upstream.',
  morning_brief: {
    top_3: [
      {
        headline: 'India CPI beats to the downside (demo)',
        so_what: 'Strengthens RBI on-hold case; rate-sensitives favored.',
        action_items: ['Monitor banking breadth', 'Watch auto relative strength'],
      },
      {
        headline: 'Brent softer on demand doubts (demo)',
        so_what: 'Positive for OMC margins and current account; negative for upstream.',
        action_items: ['Review OMC vs upstream pair'],
      },
      {
        headline: 'US Core PCE pending (demo)',
        so_what: 'Key for DXY trajectory and FPI flows into EM.',
        action_items: ['Hedged exposure into the print'],
      },
    ],
    sectors_to_watch: {
      accumulate: ['Banking', 'Auto', 'Realty'],
      avoid: ['Metals'],
    },
    key_events_next_7_days: [
      '2026-11-28 US Core PCE',
      '2026-12-02 India FX Reserves',
      '2026-12-03 US ISM Manufacturing',
      '2026-12-05 RBI Policy Decision',
      '2026-12-06 US Nonfarm Payrolls',
    ],
    net_sentiment: 'RISK-ON',
    sentiment_score: 2,
  },
  data_quality: {
    missing_fields: ['US Core PCE actual', 'FPI/DII flow numbers', 'fed probability_shift'],
    stale_fields: [],
    unverified_sources: ['All demo values are illustrative'],
    limitations: [
      'This is a SAMPLE demo briefing. Values are illustrative and must not be treated as real market data.',
    ],
  },
  tomorrow_market_flip_factor:
    'DEMO. Tomorrow\u2019s flip factor: US Core PCE \u2014 a hot print would re-rate DXY, pressure INR and FPI flows, and challenge the risk-on tilt.',
};
