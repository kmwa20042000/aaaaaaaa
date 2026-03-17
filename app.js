/**
 * CEO TOOLKIT — APP LOGIC
 * QSR Strategic Expansion · MGMT5410 · Group 13 · HKUST
 *
 * Requires: React 18, ReactDOM 18, Babel standalone (for JSX)
 * Entry:    index.html → <script type="text/babel" src="app.js">
 * Styles:   styles.css (linked in index.html)
 */

const { useState } = React;

/* ─────────────────────────────────────────────────────────────────
   COLOUR PALETTE
   Mirrors CSS custom properties; used for dynamic inline styles
   (agent-specific accent colours that cannot be statically classed).
───────────────────────────────────────────────────────────────── */
const C = {
  green:        "#00a060",
  greenLight:   "#eaf5f0",
  greenBorder:  "#00c87a33",
  blue:         "#4a6cf7",
  blueLight:    "#eef1ff",
  blueBorder:   "#4a6cf733",
  orange:       "#d4621a",
  orangeLight:  "#fff3eb",
  orangeBorder: "#ff8c4233",
  purple:       "#7c3aed",
  purpleLight:  "#f3eeff",
  purpleBorder: "#c678ff33",
  red:          "#dc3545",
  redLight:     "#fff0f0",
  redBorder:    "#dc354533",
  teal:         "#0891b2",
  tealLight:    "#ecfeff",
  tealBorder:   "#0891b233",
  grey:         "#6b7280",
  greyLight:    "#f5f4f0",
  greyBorder:   "#e0ddd6",
  white:        "#ffffff",
  bg:           "#f5f4f0",
  text:         "#1a1a1a",
  muted:        "#888",
};

/* ─────────────────────────────────────────────────────────────────
   13-AGENT STAGE DEFINITIONS
───────────────────────────────────────────────────────────────── */
const STAGES = [
  {
    stage: "Stage 1: Context & User Data Input",
    accent: C.green,
    agents: [
      {
        id: "1.0",
        name: "User Company Profile Input",
        framework: "Structured Data Collection",
        tool: "GPT-4o / RISE",
        color: C.green,
        hitlReviewer: "CEO/User",
        systemPrompt: (d) =>
`You are a strategic AI analyst. Your role is Agent 1.0: structured data intake for a QSR strategic planning session.

COMPANY DATA PROVIDED:
- Brand: ${d.brandName} | Cuisine: ${d.cuisineType} | Concept: ${d.concept}
- Location(s): ${d.district} | Target audience: ${d.audience} | Price point: ${d.pricePoint}
- Current stores: ${d.currentStores} | Avg. daily sales: HKD ${d.dailySales || "N/A"} | Net margin: ${d.netMargin || "N/A"}%
- Labour cost: ${d.labourCost || "N/A"}% | Capital available: HKD ${d.capital}
- Key strengths: ${d.strengths}
- Differentiators: ${d.differentiators}
- Mission / Vision: ${d.missionVision || "Not provided"}
- Supply chain: ${d.supplyChain || "N/A"} | Technology: ${d.technology || "N/A"}
- Staff training: ${d.staffTraining || "N/A"} | Order time: ${d.orderTime || "N/A"}
- Delivery capability: ${d.deliveryCapability || "N/A"}
- Challenges: ${d.challenges}

TASK: Produce a structured JSON: User_Company_Profile. Include all fields above, note any gaps, and compute:
1. Input_Clarity_Score (0-1): checks for ambiguous or missing entries per field type.
2. Data_Completeness_Score (0-1): ratio of provided required fields to total required fields.

AI SELF-EVALUATION: After generating the JSON, critically assess both scores. If Data_Completeness_Score < 0.80, explicitly list the missing critical fields and ask the CEO to provide them before proceeding.

Format your response with clear headers: USER_COMPANY_PROFILE_JSON | DATA_GAPS | SELF-EVALUATION SCORES`,
        pivotQ: "Is the data complete and accurate? Are there any critical fields (financials, operational metrics, brand assets) still missing before we proceed to market analysis?",
      },
      {
        id: "1.1",
        name: "Industry Context Document Generation",
        framework: "Industry Environment Synthesis",
        tool: "NotebookLM / RISE & CRIT",
        color: C.green,
        hitlReviewer: "CEO/User",
        systemPrompt: (d) =>
`You are a strategic AI analyst (Agent 1.1). Using the User_Company_Profile from Agent 1.0, generate a foundational HK QSR industry context document.

Company context: ${d.brandName} — ${d.cuisineType} QSR, ${d.pricePoint} positioning, targeting ${d.audience}.

TASK: Produce JSON: HK_QSR_Industry_Context covering:
- market_size_2025 and growth_rate (estimate from known data)
- key_trends: list 5 specific HK QSR trends (e.g., digitalisation, delivery demand, health consciousness, labour automation, sustainability)
- regulatory_environment: 3 key HK-specific regulatory factors (labour ordinance, food licensing, rental regulations)
- competitive_density: assessment of QSR saturation by district type (CBD, MTR, residential)
- consumer_shifts: 3 post-pandemic behaviour changes in HK dining

Compute:
1. Insight_Density_Score (0-1): number of distinct actionable insights per 1000 words.
2. Relevance_Score (0-1): keyword overlap with 'HK QSR' strategic terminology for ${d.brandName}'s segment.

AI SELF-EVALUATION: Flag any market dynamics that may be outdated or uncertain, and note 2 areas where the CEO should validate against recent local knowledge.

Format: HK_QSR_INDUSTRY_CONTEXT_JSON | KEY_UNCERTAINTIES | SELF-EVALUATION SCORES`,
        pivotQ: "Does this industry context accurately reflect the current HK QSR landscape? Are there any major market shifts, regulatory changes, or competitive moves not captured here?",
      },
    ],
  },

  {
    stage: "Stage 2: External Environmental Scan",
    accent: C.blue,
    agents: [
      {
        id: "2.1",
        name: "PESTEL Analysis (HK QSR)",
        framework: "PESTEL Analysis",
        tool: "NotebookLM / CRIT",
        color: C.blue,
        hitlReviewer: "Mr. Lee (CEO)",
        systemPrompt: (d) =>
`You are Agent 2.1. Using HK_QSR_Industry_Context (Agent 1.1) as your primary source, perform a PESTEL Analysis for ${d.brandName}'s expansion in Hong Kong.

Brand context: ${d.pricePoint} QSR, ${d.cuisineType}, targeting ${d.audience}, based in ${d.district || "HK"}.

TASK: Produce JSON: PESTEL_Factors — an array of objects, each with:
{ "factor": "...", "type": "Political|Economic|Social|Technological|Environmental|Legal",
  "description": "...", "impact_score": 1-5, "probability_score": 1-5, "actionability_score": 1-5 }

Cover at minimum 2 factors per PESTEL category. Be HK-specific (e.g., HK National Security Law impacts, Mandatory Provident Fund costs, ageing demographics, Octopus/FPS payment tech, food waste ordinance, SFO licensing).

Compute:
1. Coverage_Score (0-1): ≥2 factors per category = 1.0
2. Impact_Score (1-5): average impact score across all factors.

AI SELF-EVALUATION: Identify the top 3 highest-severity threats and top 2 opportunities. Flag any factor where your confidence is low due to rapidly changing conditions (e.g., political/regulatory).

Format: PESTEL_FACTORS_JSON | TOP_THREATS_AND_OPPORTUNITIES | SELF-EVALUATION SCORES`,
        pivotQ: "Do these PESTEL factors accurately reflect what you observe on the ground in HK? Are there any high-priority threats or local regulatory nuances the AI may have missed?",
      },
      {
        id: "2.2",
        name: "Porter's Five Forces Analysis (HK QSR)",
        framework: "Porter's Five Forces",
        tool: "NotebookLM / CRIT",
        color: C.blue,
        hitlReviewer: "Mr. Lee (CEO)",
        systemPrompt: (d) =>
`You are Agent 2.2. Using HK_QSR_Industry_Context (Agent 1.1) and PESTEL_Factors (Agent 2.1), perform Porter's Five Forces Analysis for ${d.brandName}.

Key rivals: ${d.rivals || "Cafe de Coral, Fairwood, Maxims, McDonald's, Tsui Wah, specialty chains"}.
${d.brandName} positioning: ${d.pricePoint}, ${d.cuisineType}, ${d.differentiators}.

TASK: Produce JSON: Five_Forces_Analysis with scores and rationale for:
- rivalry_intensity_score (1-5): drivers include competitor density, price wars, switching costs
- buyer_power_score (1-5): HK consumer price sensitivity, app-based alternatives
- supplier_power_score (1-5): HK fresh ingredient supply, import dependency
- threat_new_entrants_score (1-5): capital requirements, licensing barriers
- threat_substitutes_score (1-5): convenience stores, home delivery apps, meal kits

Derive: Industry_Attractiveness_Score (1-5) as composite weighted score.

Compute:
1. Consistency_Score (0-1): internal coherence — do force scores align with the overall attractiveness rating?
2. Industry_Attractiveness_Score (1-5): final composite.

AI SELF-EVALUATION: Note which 2 forces pose the greatest threat to ${d.brandName} specifically (not industry generically) and why.

Format: FIVE_FORCES_JSON | BRAND-SPECIFIC THREATS | SELF-EVALUATION SCORES`,
        pivotQ: "Do these force intensity scores match your experience of the HK QSR competitive landscape? Specifically, does the overall Industry_Attractiveness_Score reflect your own assessment of expansion viability?",
      },
    ],
  },

  {
    stage: "Stage 3: Internal Capability Assessment",
    accent: C.orange,
    agents: [
      {
        id: "3.1",
        name: "VRIO Analysis (Company Specific)",
        framework: "VRIO Analysis",
        tool: "GPT-4 / RISE & CITE",
        color: C.orange,
        hitlReviewer: "Mr. Lee (CEO)",
        systemPrompt: (d) =>
`You are Agent 3.1. Using User_Company_Profile (Agent 1.0) and HK_QSR_Industry_Context (Agent 1.1), perform a VRIO Analysis for ${d.brandName}.

Company strengths: ${d.strengths}
Differentiators: ${d.differentiators}
Concept: ${d.concept}
Cuisine: ${d.cuisineType} | Price: ${d.pricePoint} | Current stores: ${d.currentStores}

TASK: Identify 5-7 key resources/capabilities and evaluate each with:
{ "resource": "...", "VRIO": { "V": "Yes/No", "R": "Yes/No", "I": "Yes/No/Partly", "O": "Yes/No" },
  "competitive_implication": "Competitive Disadvantage|Parity|Temporary Advantage|Sustainable Competitive Advantage",
  "confidence_level": "High|Medium|Low" }

Produce JSON: VRIO_Capabilities

Compute:
1. Completeness_Score (0-1): covers key functional areas — operations, marketing, finance, HR, technology.
2. Competitive_Advantage_Score (0-1): proportion of resources yielding Temporary or Sustainable Advantage.

AI SELF-EVALUATION: Identify the single most defensible competitive advantage ${d.brandName} possesses, and flag any resource currently rated "No" on Imitability that competitors could replicate within 18 months.

Format: VRIO_CAPABILITIES_JSON | KEY_ADVANTAGE_ASSESSMENT | SELF-EVALUATION SCORES`,
        pivotQ: "Are these VRIO ratings accurate? Are there any hidden capabilities (e.g., customer relationships, institutional knowledge, supplier networks) not yet captured?",
      },
      {
        id: "3.2",
        name: "Value Chain Analysis (Company Specific)",
        framework: "Porter's Value Chain Analysis",
        tool: "GPT-4 / RISE & TRACE",
        color: C.orange,
        hitlReviewer: "Operations Manager",
        systemPrompt: (d) =>
`You are Agent 3.2. Using User_Company_Profile (Agent 1.0) and VRIO_Capabilities (Agent 3.1), perform a Value Chain Analysis for ${d.brandName}.

Operational data:
- Order time: ${d.orderTime || "Not specified"} | Supply chain: ${d.supplyChain || "Not specified"}
- Technology: ${d.technology || "Not specified"} | Staff training: ${d.staffTraining || "Not specified"}
- Delivery capability: ${d.deliveryCapability || "Not specified"}

TASK: Analyse Primary and Support Activities. For each produce:
{ "activity": "...", "type": "Primary|Support",
  "current_state": "...", "value_contribution_score": 1-5, "cost_efficiency_score": 1-5,
  "strength_weakness": "Strength|Weakness|Neutral",
  "scale_up_opportunity": "...", "competitive_advantage_potential": "High|Medium|Low" }

Produce JSON: Value_Chain_Activities

Compute:
1. Overall_Efficiency_Score (1-5): average cost efficiency across primary activities.
2. Interdependency_Score (0-1): identifies >3 interdependencies between primary and support activities.

AI SELF-EVALUATION: Highlight the top 3 value chain levers that would have the greatest impact on multi-store expansion. Flag any single activity whose weakness could become a bottleneck when scaling from ${d.currentStores} to ${d.storeTarget || "target"} stores.

Format: VALUE_CHAIN_ACTIVITIES_JSON | TOP_3_LEVERS | SCALE-UP_BOTTLENECKS | SELF-EVALUATION SCORES`,
        pivotQ: "Are the value contribution and cost efficiency scores accurate for each activity? What process improvements have you been considering that the AI may not have captured?",
      },
    ],
  },

  {
    stage: "Stage 4: Strategic Options Generation",
    accent: C.purple,
    agents: [
      {
        id: "4.1",
        name: "SWOT Synthesis & Key Strategic Issues",
        framework: "SWOT Analysis / TOWS Matrix",
        tool: "GPT-4 / CRIT",
        color: C.purple,
        hitlReviewer: "Mr. Lee (CEO)",
        systemPrompt: (d) =>
`You are Agent 4.1. Synthesise all prior analysis into a SWOT for ${d.brandName}.

Draw from:
- PESTEL_Factors (Agent 2.1) → Opportunities & Threats
- Five_Forces_Analysis (Agent 2.2) → Threats
- VRIO_Capabilities (Agent 3.1) → Strengths
- Value_Chain_Activities (Agent 3.2) → Strengths & Weaknesses

TASK: Produce JSON: SWOT_Summary with 4-5 items per quadrant, each with:
{ "desc": "...", "source_agent": "2.1|2.2|3.1|3.2", "significance_score": 1-5 }

Then apply basic TOWS Matrix logic to identify 3 key strategic issues (SO, WO, ST, WT combinations) most relevant to expansion.

Compute:
1. Synthesis_Clarity_Score (0-1): logical flow and direct linkage from input agents.
2. Alignment_Score (0-1): S/W align with VRIO/Value Chain; O/T align with PESTEL/Porter's.

AI SELF-EVALUATION: List the 2 most critical strategic issues ${d.brandName} must address before expanding. Flag any contradictions between the prior agents' outputs that reduce your confidence.

Format: SWOT_SUMMARY_JSON | TOWS_KEY_ISSUES | CRITICAL_CONTRADICTIONS | SELF-EVALUATION SCORES`,
        pivotQ: "Does this SWOT accurately capture the most critical strategic issues? Which items require re-weighting based on your strategic priorities and personal experience of the business?",
      },
      {
        id: "4.2",
        name: "Ansoff Matrix Options Generation",
        framework: "Ansoff Matrix",
        tool: "GPT-4 / RISE",
        color: C.purple,
        hitlReviewer: "Mr. Lee (CEO)",
        systemPrompt: (d) =>
`You are Agent 4.2. Using SWOT_Summary (Agent 4.1) and HK_QSR_Industry_Context (Agent 1.1), generate Ansoff Matrix growth options for ${d.brandName}.

Growth context: ${d.storeTarget} new stores in ${d.timeline} months | Capital: HKD ${d.capital} | Model: ${d.expansionModel} | Risk appetite: ${d.riskAppetite} | Districts: ${d.targetDistricts || "TBD"}

TASK: Produce JSON: Ansoff_Options — 2 concrete growth strategies per quadrant:
{ "strategy": "...", "quadrant": "Market Penetration|Product Development|Market Development|Diversification",
  "description": "...", "initial_feasibility_score": 1-5, "growth_potential_score": 1-5,
  "capital_requirement": "Low (<1M HKD)|Medium (1-3M)|High (>3M)",
  "alignment_with_swot": "..." }

Compute:
1. Option_Diversity_Score (0-1): strategies generated across ≥3 Ansoff quadrants.
2. Feasibility_Consistency_Score (0-1): feasibility scores align with SWOT strengths/weaknesses.

AI SELF-EVALUATION: Recommend the top 2 quadrants to prioritise given the CEO's ${d.riskAppetite} risk appetite and HKD ${d.capital} capital. Flag any quadrant where the gap between growth potential and feasibility is largest.

Format: ANSOFF_OPTIONS_JSON | RECOMMENDED_QUADRANTS | SELF-EVALUATION SCORES`,
        pivotQ: "Which 2-3 Ansoff options feel most aligned with your long-term vision? Are there any you'd eliminate immediately based on operational realities or market timing?",
      },
      {
        id: "4.3",
        name: "Blue Ocean Strategy Ideas",
        framework: "Blue Ocean Strategy (ERCC Grid)",
        tool: "GPT-4o / RISE & Creative Prompting",
        color: C.purple,
        hitlReviewer: "Mr. Lee (CEO)",
        systemPrompt: (d) =>
`You are Agent 4.3. Using Five_Forces_Analysis (Agent 2.2) and Ansoff_Options (Agent 4.2), apply Blue Ocean Strategy (ERCC Grid) for ${d.brandName}.

Competitors: ${d.rivals || "Cafe de Coral, Fairwood, Tsui Wah, local chains"}
Brand: ${d.brandName} — ${d.cuisineType}, ${d.pricePoint}, differentiators: ${d.differentiators}

TASK: Apply the Eliminate-Reduce-Raise-Create (ERCC) framework to HK QSR competitive factors, then generate 3 Blue Ocean ideas:
{ "idea": "...", "ercc_logic": "What is eliminated/reduced/raised/created",
  "novelty_score": 1-5, "customer_value_score": 1-5, "implementation_complexity_score": 1-5,
  "revenue_model": "...", "hk_market_fit": "High|Medium|Low" }

Produce JSON: Blue_Ocean_Ideas

Compute:
1. Distinctiveness_Score (0-1): ideas are clearly distinct from all competitors listed in Agent 2.2.
2. Novelty_Score (1-5): average novelty across all ideas.

AI SELF-EVALUATION: Identify the single most promising Blue Ocean idea for ${d.brandName} considering its current operational capabilities (from Agent 3.2). Flag any idea that could cannibalize existing revenue.

Format: BLUE_OCEAN_IDEAS_JSON | TOP_IDEA_RECOMMENDATION | SELF-EVALUATION SCORES`,
        pivotQ: "Which Blue Ocean idea most resonates with your long-term vision for the brand? Which feels too operationally complex given your current capabilities?",
      },
    ],
  },

  {
    stage: "Stage 5: Option Evaluation & Prioritization",
    accent: C.red,
    agents: [
      {
        id: "5.1",
        name: "Strategic Option Scenario Development",
        framework: "Scenario Planning",
        tool: "GPT-4 / RISE & TRACE",
        color: C.red,
        hitlReviewer: "Mr. Lee (CEO)",
        systemPrompt: (d) =>
`You are Agent 5.1. Using Selected_Ansoff_Options (Agent 4.2), Selected_Blue_Ocean_Ideas (Agent 4.3), and HK_QSR_Industry_Context (Agent 1.1), develop 3 strategic expansion scenarios for ${d.brandName}.

Expansion parameters: ${d.storeTarget} stores in ${d.timeline} months | Capital: HKD ${d.capital} | Model: ${d.expansionModel} | Risk: ${d.riskAppetite}

TASK: Produce JSON: Strategic_Scenarios — 3 scenarios ranging from conservative to aggressive:
{ "scenario_name": "...", "tagline": "...",
  "store_count": ..., "location_types": "MTR|CBD|Mall|Residential|Hybrid",
  "key_assumptions": ["..."], "capital_requirement_hkd": "...",
  "revenue_projection_yr1": "...", "risk_level": "Low|Medium|High",
  "ansoff_alignment": "...", "blue_ocean_element": "...",
  "key_success_factors": ["..."],
  "scenario_plausibility_score": 0-1 }

Compute:
1. Coherence_Score (0-1): all elements internally consistent and linked to prior agents.
2. Scenario_Plausibility_Score (0-1): average across scenarios.

AI SELF-EVALUATION: Grade each scenario against 3 constraints: (1) Is capital HKD ${d.capital} sufficient? (2) Is the ${d.timeline}-month timeline realistic? (3) Are dependencies clearly sequenced? Flag any scenario where 2+ constraints fail.

Format: STRATEGIC_SCENARIOS_JSON | CONSTRAINT_CHECKS | SELF-EVALUATION SCORES`,
        pivotQ: "Which scenario best aligns with your risk appetite and long-term vision? What assumptions feel most uncertain to you, and how might you want to refine the capital or timeline figures?",
      },
      {
        id: "5.2",
        name: "Risk Assessment & Mitigation",
        framework: "Risk Matrix / P.A.R.S.",
        tool: "GPT-4 / CRIT",
        color: C.red,
        hitlReviewer: "Mr. Lee / COO",
        systemPrompt: (d) =>
`You are Agent 5.2. Using Strategic_Scenarios (Agent 5.1), conduct a Risk Assessment for ${d.brandName}'s preferred expansion scenario.

Brand context: ${d.brandName}, ${d.pricePoint} ${d.cuisineType} QSR, challenges: ${d.challenges}

TASK: Apply the P.A.R.S. framework (Probability, actionability, Response, Severity) to identify 8-10 risks across categories: Financial, Operational, Market, Regulatory, Reputational.

Produce JSON: Risk_Register:
{ "risk": "...", "category": "Financial|Operational|Market|Regulatory|Reputational",
  "probability_score": 1-5, "impact_score": 1-5, "overall_risk_score": probability × impact,
  "mitigation_strategy": "...", "mitigation_effectiveness_score": 1-5,
  "owner": "CEO|COO|CFO|Operations|Marketing",
  "trigger_indicator": "Early warning signal to watch for" }

Compute:
1. Risk_Coverage_Score (0-1): covers all 5 risk categories.
2. Mitigation_Feasibility_Score (0-1): proposed mitigations are realistic and actionable.

AI SELF-EVALUATION: Highlight the top 3 risks by overall_risk_score. Flag any risk with a mitigation_effectiveness_score ≤ 2 — these represent unresolved vulnerabilities requiring CEO attention before proceeding.

Format: RISK_REGISTER_JSON | TOP_3_CRITICAL_RISKS | UNRESOLVED_VULNERABILITIES | SELF-EVALUATION SCORES`,
        pivotQ: "Are these risks and mitigations comprehensive? Are there operational or relationship-based risks (e.g., key staff retention, supplier dependencies) that the AI may have underweighted?",
      },
    ],
  },

  {
    stage: "Stage 6: Implementation & Monitoring",
    accent: C.teal,
    agents: [
      {
        id: "6.1",
        name: "High-Level OKR Definition",
        framework: "Objectives & Key Results (OKRs)",
        tool: "GPT-4 / RISE",
        color: C.teal,
        hitlReviewer: "Mr. Lee (CEO)",
        isPivot: true,
        systemPrompt: (d) =>
`You are Agent 6.1. Using the Preferred_Strategic_Scenario (Agent 5.1) and Risk_Register (Agent 5.2), define OKRs for ${d.brandName}'s expansion.

Target: ${d.storeTarget} stores in ${d.timeline} months | Model: ${d.expansionModel}

TASK: Produce JSON: High_Level_OKRs — 3 Objectives, each with 3 Key Results:
{ "objective": "...", "dimension": "Growth|Customer Experience|Operational Excellence",
  "key_results": [
    { "KR": "...", "metric": "...", "baseline": "...", "target": "...",
      "measurement_frequency": "Weekly|Monthly|Quarterly",
      "linked_risk": "Risk ID from Agent 5.2" }
  ] }

OKRs must be SMART. At least one KR must be a leading indicator to detect expansion stall early.

Compute:
1. OKR_Quality_Score (0-1): composite of clarity, measurability, and ambition.
2. Alignment_Score (0-1): KRs directly support the objective and derive from chosen scenario.

⚡ AI PIVOT POINT: If OKR_Quality_Score < 0.80, do NOT simply present OKRs for approval. Instead, explicitly ask the CEO 2 targeted trade-off questions, e.g.:
- "KR1 targets ${d.storeTarget} stores in ${d.timeline} months. Given the high rivalry score from Agent 2.2, should we set a phased milestone (e.g., 1 store in 6 months, then 2 more by month ${d.timeline}) rather than a single end-date target?"
- "Are these KRs aggressive enough given the market growth rate identified in Agent 1.1, or should we prioritise profitability per store over store count?"

Format: HIGH_LEVEL_OKRS_JSON | PIVOT_QUESTIONS (if score < 0.80) | SELF-EVALUATION SCORES`,
        pivotQ: "Are these OKRs ambitious yet achievable? The AI has flagged potential trade-offs above — resolve them before proceeding to the implementation roadmap.",
      },
      {
        id: "6.2",
        name: "Resource Allocation & Implementation Roadmap",
        framework: "Gantt Chart / Resource Planning",
        tool: "Claude / CRIT",
        color: C.teal,
        hitlReviewer: "COO / CFO",
        systemPrompt: (d) =>
`You are Agent 6.2. Using High_Level_OKRs (Agent 6.1) and User_Company_Profile (Agent 1.0), create an Implementation Roadmap for ${d.brandName}.

Parameters: ${d.storeTarget} stores | ${d.timeline} months | HKD ${d.capital} | Model: ${d.expansionModel}

TASK: Break OKRs into actionable initiatives organised into phases (Foundation → Pilot → Scale). Produce JSON: Implementation_Roadmap:
{ "phase": "Foundation|Pilot|Scale",
  "duration_months": ...,
  "tasks": [
    { "task": "...", "owner": "CEO|COO|CFO|Operations|Marketing|HR",
      "start_month": ..., "end_month": ...,
      "budget_estimate_hkd": ..., "dependencies": ["task name"],
      "go_no_go_criteria": "...",
      "trigger_event": "e.g., Open Store 1 → trigger central kitchen setup" }
  ] }

Compute:
1. Resource_Feasibility_Score (0-1): total budget estimates vs. available HKD ${d.capital}.
2. Dependency_Clarity_Score (0-1): interdependencies between tasks are clearly defined.

AI SELF-EVALUATION: Grade the roadmap against 3 constraints:
(1) Capital: does total budget exceed HKD ${d.capital}? Flag shortfall amount.
(2) Timeline: is ${d.timeline} months realistic given task dependencies?
(3) Sequencing: are any critical tasks scheduled in parallel when they should be sequential?
Flag all failures and ask the COO/CFO 2 targeted questions to resolve trade-offs.

Format: IMPLEMENTATION_ROADMAP_JSON | BUDGET_SUMMARY | CONSTRAINT_FAILURES | SELF-EVALUATION SCORES`,
        pivotQ: "Does this resource plan align with your operational capacity? Are there budget items that need reallocation, or tasks whose timing must shift based on lease negotiations, staff availability, or capital drawdown schedules?",
      },
    ],
  },
];

const ALL_AGENTS = STAGES.flatMap((s) => s.agents);

/* ─────────────────────────────────────────────────────────────────
   SMALL UI COMPONENTS
───────────────────────────────────────────────────────────────── */

/** Coloured badge pill */
function Badge({ color, children }) {
  return (
    <span
      className="badge"
      style={{ background: color + "20", color }}
    >
      {children}
    </span>
  );
}

/** ALL-CAPS field label */
function Label({ children }) {
  return <div className="field-label">{children}</div>;
}

/** Two-column form grid */
function Grid2({ children }) {
  return <div className="grid-2">{children}</div>;
}

/** Left-bordered section card used on the form screen */
function Section({ title, color, icon, children }) {
  return (
    <div
      className="section-card"
      style={{ borderLeft: `4px solid ${color}` }}
    >
      <div className="section-card__title" style={{ color }}>
        <span>{icon}</span> {title}
      </div>
      {children}
    </div>
  );
}

/** Controlled text input or textarea */
function Inp({ val, onChange, placeholder, rows }) {
  if (rows) {
    return (
      <textarea
        className="form-textarea"
        value={val}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        rows={rows}
      />
    );
  }
  return (
    <input
      className="form-input"
      value={val}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
    />
  );
}

/** Controlled <select> */
function SelectField({ val, onChange, options }) {
  return (
    <select
      className="form-select"
      value={val}
      onChange={(e) => onChange(e.target.value)}
    >
      {options.map((o) => (
        <option key={o} value={o}>
          {o}
        </option>
      ))}
    </select>
  );
}

/* ─────────────────────────────────────────────────────────────────
   MAIN APP COMPONENT
───────────────────────────────────────────────────────────────── */
function App() {
  /* ── State ── */
  const [screen, setScreen] = useState("form");
  const [formData, setFormData] = useState({
    brandName: "", cuisineType: "", concept: "", district: "", audience: "",
    pricePoint: "Mid-range", differentiators: "", missionVision: "",
    dailySales: "", netMargin: "", labourCost: "", capital: "",
    currentStores: "1", strengths: "", orderTime: "", supplyChain: "",
    technology: "", staffTraining: "", deliveryCapability: "",
    storeTarget: "", timeline: "", targetDistricts: "",
    expansionModel: "Corporate-owned", riskAppetite: "Moderate",
    rivals: "", challenges: "",
  });
  const [results, setResults]     = useState({});
  const [activeAgent, setActiveAgent] = useState(null);
  const [runningId, setRunningId] = useState(null);
  const [hitlNotes, setHitlNotes] = useState({});
  const [hitlDone, setHitlDone]   = useState({});

  /* ── Derived values ── */
  const set           = (k) => (v) => setFormData((p) => ({ ...p, [k]: v }));
  const completedCount = Object.values(results).filter((r) => r.status === "done").length;
  const progress       = Math.round((completedCount / ALL_AGENTS.length) * 100);
  const formComplete   =
    formData.brandName && formData.concept && formData.capital &&
    formData.storeTarget && formData.timeline;

  /* ── API call ── */
  const runAgent = async (agent) => {
    setRunningId(agent.id);
    setResults((p) => ({ ...p, [agent.id]: { status: "loading", text: "" } }));
    setActiveAgent(agent.id);
    try {
      const prompt = agent.systemPrompt(formData);
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1500,
          system:
            "You are an expert strategic management consultant specialising in Hong Kong's QSR industry. " +
            "Produce structured, JSON-anchored outputs with clear section headers. " +
            "Include measurable self-evaluation scores for every output. " +
            "Be specific, data-grounded, and HK-market precise. Never give generic advice.",
          messages: [{ role: "user", content: prompt }],
        }),
      });
      const data = await res.json();
      const text =
        data.content?.map((b) => b.text || "").join("") || "No response received.";
      setResults((p) => ({ ...p, [agent.id]: { status: "done", text } }));
    } catch (e) {
      setResults((p) => ({
        ...p,
        [agent.id]: { status: "error", text: "Error: " + e.message },
      }));
    }
    setRunningId(null);
  };

  const runAll = async () => {
    for (const agent of ALL_AGENTS) await runAgent(agent);
  };

  /* ────────────────────────────────────────────────────────────────
     FORM SCREEN
  ──────────────────────────────────────────────────────────────── */
  if (screen === "form") return (
    <div className="page">

      {/* Top bar */}
      <div className="topbar">
        <div>
          <div className="topbar__brand-sub">MGMT5410 · Group 13 · HKUST</div>
          <h1 className="topbar__title">
            QSR Strategic Expansion{" "}
            <span className="topbar__title-accent">CEO Toolkit</span>
          </h1>
        </div>
        <div className="topbar__meta">13-Agent AI Chain · 6 Stages · Hong Kong</div>
      </div>

      {/* Form body */}
      <div className="form-page__inner">

        {/* How it works banner */}
        <div className="intro-banner">
          <div className="eyebrow eyebrow--green" style={{ marginBottom: "8px" }}>
            How it works
          </div>
          <div className="intro-banner__body">
            Complete your company profile below. The toolkit runs{" "}
            <strong>13 atomic AI agents</strong> across 6 strategic stages — each
            agent taking structured JSON from the last — to produce a complete,
            measurable expansion plan. Every agent includes AI self-evaluation
            scores. Human-in-the-Loop checkpoints prompt you to validate, correct,
            and confirm before the chain proceeds.
          </div>
          <div className="intro-banner__pipeline">
            {[
              { label: "1 · Context & Data",      color: C.green  },
              { label: "2 · External Scan",        color: C.blue   },
              { label: "3 · Internal Assessment",  color: C.orange },
              { label: "4 · Strategy Options",     color: C.purple },
              { label: "5 · Evaluation",           color: C.red    },
              { label: "6 · Implementation",       color: C.teal   },
            ].map((s) => (
              <span
                key={s.label}
                className="pipeline-tag"
                style={{ background: s.color + "18", color: s.color }}
              >
                {s.label}
              </span>
            ))}
          </div>
        </div>

        {/* Section 1 — Company Profile */}
        <Section title="Company Profile" color={C.green} icon="🏪">
          <Label>Brand Name *</Label>
          <Inp val={formData.brandName} onChange={set("brandName")} placeholder="e.g. Wok & Roll" />
          <Grid2>
            <div>
              <Label>Cuisine Type</Label>
              <Inp val={formData.cuisineType} onChange={set("cuisineType")}
                placeholder="e.g. Cantonese noodles, BBQ, Cha chaan teng" />
            </div>
            <div>
              <Label>Price Positioning</Label>
              <SelectField val={formData.pricePoint} onChange={set("pricePoint")}
                options={["Budget", "Mid-range", "Premium", "Luxury"]} />
            </div>
          </Grid2>
          <Label>Concept Description *</Label>
          <Inp val={formData.concept} onChange={set("concept")}
            placeholder="e.g. Authentic Cantonese noodles, made-to-order, targeting office workers & tourists"
            rows={2} />
          <Grid2>
            <div>
              <Label>Current District(s)</Label>
              <Inp val={formData.district} onChange={set("district")}
                placeholder="e.g. Causeway Bay, Central" />
            </div>
            <div>
              <Label>Target Audience</Label>
              <Inp val={formData.audience} onChange={set("audience")}
                placeholder="e.g. Office workers, expats, families" />
            </div>
          </Grid2>
          <Label>Key Differentiators</Label>
          <Inp val={formData.differentiators} onChange={set("differentiators")}
            placeholder="e.g. Proprietary noodle recipe, 15-min order time, HK-inspired fusion flavours"
            rows={2} />
          <Label>Mission / Vision (optional)</Label>
          <Inp val={formData.missionVision} onChange={set("missionVision")}
            placeholder="e.g. To be Hong Kong's most beloved noodle chain by 2028"
            rows={2} />
        </Section>

        {/* Section 2 — Financial Data */}
        <Section title="Financial Data" color={C.blue} icon="💰">
          <Grid2>
            <div>
              <Label>Avg. Daily Sales (HKD)</Label>
              <Inp val={formData.dailySales} onChange={set("dailySales")} placeholder="e.g. 15,000" />
            </div>
            <div>
              <Label>Net Profit Margin (%)</Label>
              <Inp val={formData.netMargin} onChange={set("netMargin")} placeholder="e.g. 12" />
            </div>
            <div>
              <Label>Labour Cost (%)</Label>
              <Inp val={formData.labourCost} onChange={set("labourCost")} placeholder="e.g. 30" />
            </div>
            <div>
              <Label>Capital Available (HKD) *</Label>
              <Inp val={formData.capital} onChange={set("capital")} placeholder="e.g. 3,000,000" />
            </div>
          </Grid2>
        </Section>

        {/* Section 3 — Operational Capabilities */}
        <Section title="Operational Capabilities" color={C.orange} icon="⚙️">
          <Label>Current No. of Stores</Label>
          <Inp val={formData.currentStores} onChange={set("currentStores")} placeholder="e.g. 1" />
          <Label>Internal Strengths</Label>
          <Inp val={formData.strengths} onChange={set("strengths")}
            placeholder="e.g. Proprietary recipe, experienced head chef, efficient kitchen layout"
            rows={2} />
          <Grid2>
            <div>
              <Label>Avg. Order Fulfillment Time</Label>
              <Inp val={formData.orderTime} onChange={set("orderTime")} placeholder="e.g. 15 minutes" />
            </div>
            <div>
              <Label>Delivery Capability</Label>
              <Inp val={formData.deliveryCapability} onChange={set("deliveryCapability")}
                placeholder="e.g. Foodpanda/Deliveroo, in-house delivery" />
            </div>
          </Grid2>
          <Label>Supply Chain Description</Label>
          <Inp val={formData.supplyChain} onChange={set("supplyChain")}
            placeholder="e.g. Local wet market suppliers, central prep kitchen in Kwun Tong" />
          <Grid2>
            <div>
              <Label>Technology Systems</Label>
              <Inp val={formData.technology} onChange={set("technology")}
                placeholder="e.g. POS, no online ordering yet" />
            </div>
            <div>
              <Label>Staff Training Approach</Label>
              <Inp val={formData.staffTraining} onChange={set("staffTraining")}
                placeholder="e.g. In-house manual, 2-week onboarding" />
            </div>
          </Grid2>
        </Section>

        {/* Section 4 — Growth Aspirations */}
        <Section title="Growth Aspirations" color={C.purple} icon="🚀">
          <Grid2>
            <div>
              <Label>New Stores Targeted *</Label>
              <Inp val={formData.storeTarget} onChange={set("storeTarget")} placeholder="e.g. 3" />
            </div>
            <div>
              <Label>Timeline (months) *</Label>
              <Inp val={formData.timeline} onChange={set("timeline")} placeholder="e.g. 24" />
            </div>
          </Grid2>
          <Label>Target Districts / Location Types</Label>
          <Inp val={formData.targetDistricts} onChange={set("targetDistricts")}
            placeholder="e.g. MTR stations, CBD (Central, Admiralty), shopping malls" />
          <Grid2>
            <div>
              <Label>Expansion Model</Label>
              <SelectField val={formData.expansionModel} onChange={set("expansionModel")}
                options={["Corporate-owned", "Franchise", "Joint venture", "Mixed (owned + franchise)"]} />
            </div>
            <div>
              <Label>Risk Appetite</Label>
              <SelectField val={formData.riskAppetite} onChange={set("riskAppetite")}
                options={["Conservative", "Moderate", "Aggressive"]} />
            </div>
          </Grid2>
        </Section>

        {/* Section 5 — Competitive Context */}
        <Section title="Competitive Context" color={C.red} icon="🎯">
          <Label>Key Rivals</Label>
          <Inp val={formData.rivals} onChange={set("rivals")}
            placeholder="e.g. Cafe de Coral, Fairwood, Tsui Wah, local noodle chains"
            rows={2} />
          <Label>Current Challenges</Label>
          <Inp val={formData.challenges} onChange={set("challenges")}
            placeholder="e.g. Rising rental costs, difficulty hiring skilled kitchen staff, increasing competition"
            rows={3} />
        </Section>

        {/* Validation warning */}
        {!formComplete && (
          <div className="validation-warning">
            ⚠ Required: Brand Name, Concept Description, Capital Available, Store Target, Timeline
          </div>
        )}

        {/* Launch button */}
        <button
          className="btn btn--primary"
          disabled={!formComplete}
          onClick={() => { if (formComplete) setScreen("chain"); }}
        >
          Launch 13-Agent Strategy Chain →
        </button>
      </div>
    </div>
  );

  /* ────────────────────────────────────────────────────────────────
     CHAIN SCREEN
  ──────────────────────────────────────────────────────────────── */
  return (
    <div className="page">

      {/* Top bar */}
      <div className="topbar topbar--chain">
        <div>
          <div className="topbar__chain-sub">Strategy Chain — {formData.brandName}</div>
          <div className="topbar__chain-title">
            QSR Expansion{" "}
            <span className="topbar__title-accent">CEO Toolkit</span>
          </div>
        </div>

        <div className="topbar-actions">
          <div className="progress-wrap">
            <div className="progress-label">
              {completedCount} / {ALL_AGENTS.length} agents complete
            </div>
            <div className="progress-track">
              <div className="progress-fill" style={{ width: `${progress}%` }} />
            </div>
          </div>

          <button className="btn btn--outline" onClick={() => setScreen("form")}>
            ← Edit Inputs
          </button>

          <button
            className="btn btn--green"
            disabled={!!runningId}
            onClick={runAll}
          >
            {runningId ? "Running..." : completedCount > 0 ? "Re-run All" : "▶ Run All Agents"}
          </button>
        </div>
      </div>

      {/* Two-panel layout */}
      <div className="chain-layout">

        {/* ── Left sidebar: agent list ── */}
        <div
          className="chain-sidebar"
          style={{
            width: activeAgent ? "38%" : "100%",
            borderRight: activeAgent ? `1px solid ${C.greyBorder}` : "none",
          }}
        >
          {STAGES.map((stage, si) => (
            <div key={si} className="stage-group">
              <div
                className="stage-label"
                style={{
                  color: stage.accent,
                  borderLeft: `3px solid ${stage.accent}`,
                }}
              >
                {stage.stage}
              </div>

              {stage.agents.map((agent) => {
                const res        = results[agent.id];
                const isActive   = activeAgent === agent.id;
                const isRunning  = runningId === agent.id;
                const isDone     = res?.status === "done";
                const isHitlDone = hitlDone[agent.id];

                return (
                  <div key={agent.id} className="agent-row">
                    <div
                      className="agent-row__inner"
                      onClick={() => setActiveAgent(isActive ? null : agent.id)}
                      style={{
                        background: isActive ? agent.color + "10" : C.white,
                        border: `1px solid ${isActive ? agent.color : C.greyBorder}`,
                      }}
                    >
                      {/* Avatar circle */}
                      <div
                        className="agent-row__avatar"
                        style={{
                          background: isDone
                            ? agent.color
                            : isRunning
                            ? agent.color + "44"
                            : agent.color + "18",
                          border: `2px solid ${agent.color}`,
                          color: isDone ? C.white : agent.color,
                        }}
                      >
                        {isRunning ? "⏳" : isDone ? "✓" : agent.id}
                      </div>

                      {/* Name + badges */}
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div className="agent-row__name">{agent.name}</div>
                        <div className="agent-row__badges">
                          <Badge color={agent.color}>{agent.framework}</Badge>
                          <Badge color="#777">{agent.hitlReviewer}</Badge>
                          {isDone && !isHitlDone && (
                            <Badge color="#b07800">⚠ Awaiting HITL</Badge>
                          )}
                          {isDone && isHitlDone && (
                            <Badge color={C.green}>✓ HITL Complete</Badge>
                          )}
                          {agent.isPivot && (
                            <Badge color={C.teal}>⚡ Pivot Point</Badge>
                          )}
                        </div>
                      </div>

                      {/* Run button + chevron */}
                      <div className="agent-row__actions">
                        <button
                          className="btn--run-inline"
                          disabled={!!runningId}
                          onClick={(e) => { e.stopPropagation(); runAgent(agent); }}
                          style={{
                            background: isRunning ? "#eee" : agent.color + "18",
                            color: agent.color,
                            cursor: runningId ? "not-allowed" : "pointer",
                          }}
                        >
                          {isRunning ? "..." : isDone ? "Re-run" : "Run"}
                        </button>
                        <span className="agent-row__chevron">
                          {isActive ? "▲" : "▼"}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ))}

          {/* All-done banner */}
          {completedCount === ALL_AGENTS.length && (
            <div className="complete-banner">
              <div
                className="eyebrow eyebrow--green"
                style={{ marginBottom: "8px" }}
              >
                🎉 All 13 Agents Complete
              </div>
              <div className="complete-banner__title">
                Strategic Expansion Plan for {formData.brandName} is ready.
              </div>
              <div className="complete-banner__sub">
                Review outputs and HITL notes in the right panel.
              </div>
            </div>
          )}
        </div>

        {/* ── Right panel: agent detail ── */}
        {activeAgent && (() => {
          const agent = ALL_AGENTS.find((a) => a.id === activeAgent);
          const res   = results[activeAgent];
          if (!agent) return null;

          return (
            <div className="chain-detail">

              {/* Agent header */}
              <div className="detail-header">
                <div
                  className="detail-avatar"
                  style={{ background: agent.color }}
                >
                  {agent.id}
                </div>
                <div>
                  <div className="detail-name">{agent.name}</div>
                  <div className="detail-meta">
                    {agent.framework} · {agent.tool} · HITL: {agent.hitlReviewer}
                    {agent.isPivot && (
                      <span className="detail-meta__pivot">⚡ Pivot Point</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Not run yet */}
              {!res && (
                <div className="state-empty">
                  <div className="state-empty__hint">
                    This agent hasn't run yet.
                  </div>
                  <button
                    className="btn btn--run-agent"
                    onClick={() => runAgent(agent)}
                    style={{ background: agent.color }}
                  >
                    ▶ Run Agent {agent.id}
                  </button>
                </div>
              )}

              {/* Loading */}
              {res?.status === "loading" && (
                <div className="state-loading">
                  <div className="state-loading__icon">⏳</div>
                  <div className="state-loading__text">
                    Agent {agent.id} is processing your data...
                  </div>
                </div>
              )}

              {/* Done */}
              {res?.status === "done" && (
                <>
                  {/* Output */}
                  <div className="output-card">
                    <div className="output-card__eyebrow">📊 Agent Output</div>
                    <div className="output-card__text">{res.text}</div>
                  </div>

                  {/* HITL checkpoint */}
                  <div className="hitl-card">
                    <div className="hitl-card__header">
                      <div className="eyebrow eyebrow--amber">
                        👤 HITL Checkpoint
                      </div>
                      <Badge color="#b07800">{agent.hitlReviewer}</Badge>
                    </div>
                    <div className="hitl-card__question">
                      "{agent.pivotQ}"
                    </div>
                    <div className="hitl-card__notes-label">
                      Your Strategic Judgment / Notes
                    </div>
                    <textarea
                      className="hitl-textarea"
                      rows={4}
                      value={hitlNotes[agent.id] || ""}
                      onChange={(e) =>
                        setHitlNotes((p) => ({ ...p, [agent.id]: e.target.value }))
                      }
                      placeholder="Validate AI scores, add corrections, resolve trade-offs, or confirm to proceed..."
                    />
                    <button
                      className="btn btn--amber"
                      onClick={() =>
                        setHitlDone((p) => ({ ...p, [agent.id]: true }))
                      }
                    >
                      ✓ Confirm HITL Review
                    </button>
                    {hitlDone[agent.id] && (
                      <span className="hitl-card__reviewed">✓ Reviewed</span>
                    )}
                  </div>

                  {/* Pivot point banner */}
                  {agent.isPivot && (
                    <div className="pivot-banner">
                      <div className="pivot-banner__eyebrow">
                        ⚡ AI Pivot Point — Agent 6.1
                      </div>
                      <div className="pivot-banner__body">
                        If the OKR_Quality_Score is below 0.80, this agent has
                        surfaced targeted trade-off questions rather than
                        requesting simple approval. Review the questions above
                        and use the HITL box to resolve strategic choices before
                        the final implementation roadmap is generated.
                      </div>
                    </div>
                  )}
                </>
              )}

              {/* Error */}
              {res?.status === "error" && (
                <div className="state-error">
                  <div className="state-error__text">{res.text}</div>
                  <button
                    className="btn btn--red"
                    onClick={() => runAgent(agent)}
                  >
                    Retry
                  </button>
                </div>
              )}
            </div>
          );
        })()}
      </div>
    </div>
  );
}

/* ── Mount ── */
ReactDOM.render(<App />, document.getElementById("root"));
