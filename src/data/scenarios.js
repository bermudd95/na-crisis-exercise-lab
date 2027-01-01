/**
 * Synthetic tabletop scenarios for the inject runner.
 * Not real sites, not operational playbooks.
 */

export const STAKEHOLDERS = [
  { id: "rps", label: "RPS (Regional Protective Services)" },
  { id: "resiliency", label: "Business Resiliency" },
  { id: "whs", label: "Workplace Health & Safety" },
  { id: "btat", label: "BTAT liaison (awareness / referral only)" },
  { id: "le", label: "Local LE / public safety liaison" },
];

export const SCENARIOS = [
  {
    id: "SEA-OFFICE-CIVIL",
    title: "Civil disturbance near downtown office campus",
    propertyType: "Office",
    site: "Seattle 2nd Ave Campus (synthetic)",
    region: "Seattle Metro",
    durationHint: "~45–60 min facilitated",
    objectives: [
      "Practice notification and activation without waiting for perfect information",
      "Coordinate RPS, Workplace, Resiliency, and LE liaison roles",
      "Document decisions and open actions for AAR",
    ],
    injects: [
      {
        id: "I1",
        title: "Initial report",
        minutesSuggested: 5,
        body: "Facilities reports a growing crowd on the sidewalk and street adjacent to the main lobby. Social posts mention a planned demonstration. Building occupancy is normal for a weekday morning. No confirmed violence. Lobby glass line is clear so far.",
        prompt:
          "Who do you notify first, and what is your initial protective posture for the lobby and primary entrances?",
        stakeholdersSuggested: ["rps", "whs"],
      },
      {
        id: "I2",
        title: "Access pressure",
        minutesSuggested: 5,
        body: "Badge readers show elevated tailgating attempts at the visitor entrance. A contractor group is arguing with reception about delayed escort. Local media is setting up across the street.",
        prompt:
          "How do you balance visitor/contractor access with perimeter control? What guidance goes to reception and contract security?",
        stakeholdersSuggested: ["rps", "le"],
      },
      {
        id: "I3",
        title: "Executive movement",
        minutesSuggested: 5,
        body: "An executive support contact asks whether a senior leader scheduled for an on-site customer meeting should still arrive in 40 minutes via the main porte-cochère.",
        prompt:
          "Do you adjust arrival, delay, or relocate the meeting? Who owns the recommendation to executive support?",
        stakeholdersSuggested: ["rps", "resiliency"],
      },
      {
        id: "I4",
        title: "Medical call",
        minutesSuggested: 6,
        body: "A floor warden reports an employee with acute medical distress on floor 12 near the glass line overlooking the street. Crowd noise is audible. EMS has not yet been confirmed en route.",
        prompt:
          "Outline medical response steps, vertical movement/evacuation considerations, and how you keep the medical event separate from the street situation in communications.",
        stakeholdersSuggested: ["whs", "rps", "le"],
      },
      {
        id: "I5",
        title: "Information stress",
        minutesSuggested: 5,
        body: "Employees are posting internal photos of the street from upper floors. A manager asks for an all-hands message. Rumors claim the building is on lockdown; it is not.",
        prompt:
          "What do you communicate, through which channel, and what do you explicitly not say? Who approves external-facing language if media calls?",
        stakeholdersSuggested: ["rps", "resiliency"],
      },
      {
        id: "I6",
        title: "LE interface",
        minutesSuggested: 5,
        body: "Local LE liaison advises the demonstration may move closer to the secondary egress used for loading and ADA access. They request a building POC and a single radio/phone path.",
        prompt:
          "Name your liaison model, what information you share, and what you need from LE to keep egress viable.",
        stakeholdersSuggested: ["le", "rps"],
      },
      {
        id: "I7",
        title: "Decision log pressure",
        minutesSuggested: 5,
        body: "Regional leadership wants a 3-minute voice brief: current posture, worst credible near-term risk, and one ask.",
        prompt:
          "Deliver the brief structure. List decisions already made and open questions that still need owners.",
        stakeholdersSuggested: ["rps", "resiliency", "whs"],
      },
      {
        id: "I8",
        title: "Stabilization & handoff",
        minutesSuggested: 5,
        body: "Crowd disperses over 90 minutes. EMS cleared the medical event earlier. One secondary door remains on restricted entry as a precaution. Staff ask when ‘normal’ resumes.",
        prompt:
          "Define stand-down criteria, residual controls, employee messaging, and what you capture immediately for the after-action review.",
        stakeholdersSuggested: ["rps", "resiliency", "whs", "le"],
      },
    ],
  },
  {
    id: "DC-FUEL",
    title: "Data center fuel / power disruption",
    propertyType: "Data Center",
    site: "PNW Data Center A (synthetic)",
    region: "Pacific Northwest",
    durationHint: "~40–50 min facilitated",
    objectives: [
      "Practice critical-site escalation paths",
      "Align facilities, resiliency, and protective services on access and vendor control",
      "Document decisions for AAR under infrastructure stress",
    ],
    injects: [
      {
        id: "D1",
        title: "Fuel shortfall warning",
        minutesSuggested: 5,
        body: "Facilities reports on-site generator fuel below the internal planning threshold after a regional supply delay. Utility power is stable. A maintenance window is open on one redundant path.",
        prompt: "What is your notification tree and what protective or access implications do you consider while facilities owns fuel logistics?",
        stakeholdersSuggested: ["rps", "resiliency"],
      },
      {
        id: "D2",
        title: "Vendor congestion",
        minutesSuggested: 5,
        body: "Two fuel vendors and a generator technician arrive within the same hour. Gate staff report incomplete paperwork on one driver.",
        prompt: "How do you sequence site access, identity checks, and escort rules without blocking a legitimate fuel delivery?",
        stakeholdersSuggested: ["rps", "le"],
      },
      {
        id: "D3",
        title: "Partial utility flicker",
        minutesSuggested: 6,
        body: "A brief utility flicker causes automatic transfer chatter. No confirmed sustained outage. Remote hands ask whether to hold a planned non-critical delivery.",
        prompt: "What is your posture on non-essential traffic and who consolidates status for leadership?",
        stakeholdersSuggested: ["resiliency", "rps", "whs"],
      },
      {
        id: "D4",
        title: "Stand-down criteria",
        minutesSuggested: 5,
        body: "Fuel delivery completes. Levels return above threshold. Leadership wants confirmation that protective controls can relax.",
        prompt: "Define stand-down checks, residual monitoring, and AAR inputs (what worked, what to change).",
        stakeholdersSuggested: ["rps", "resiliency"],
      },
    ],
  },
];

export function getScenario(id) {
  return SCENARIOS.find((s) => s.id === id) || SCENARIOS[0];
}
