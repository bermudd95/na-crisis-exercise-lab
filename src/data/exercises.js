/**
 * Synthetic North America exercise schedule seed data.
 * Not real Accenture or third-party sites.
 */

export const PROPERTY_TYPES = [
  "Office",
  "Production Studio",
  "IndustryX",
  "Retail",
  "Data Center",
];

export const STATUS_OPTIONS = ["All", "Planned", "Completed", "Overdue"];

/** @typedef {'Planned' | 'Completed' | 'Overdue'} ExerciseStatus */

/**
 * Derive status from next due date relative to a reference day (YYYY-MM-DD).
 * Completed = last exercised on/after the planned window and next due is future
 * Overdue = next due is before reference and not marked complete for this cycle
 * Planned = next due is on/after reference
 */
export function deriveStatus(row, today = "2026-12-31") {
  if (row.forceStatus) return row.forceStatus;
  const due = row.nextDue;
  if (!due) return "Planned";
  if (due < today) return "Overdue";
  if (row.lastExercised && row.lastExercised >= row.cycleStart) return "Completed";
  return "Planned";
}

export const EXERCISES = [
  {
    id: "EX-SEA-01",
    site: "Seattle 2nd Ave Campus (synthetic)",
    region: "Seattle Metro",
    propertyType: "Office",
    scenario: "Medical emergency / mass casualty near high-population floor",
    cycleStart: "2026-10-01",
    lastExercised: "2026-10-14",
    nextDue: "2027-04-14",
    facilitator: "Regional RPS",
    forceStatus: "Completed",
  },
  {
    id: "EX-SEA-02",
    site: "Kirkland Lakeside Office (synthetic)",
    region: "Seattle Metro",
    propertyType: "Office",
    scenario: "Severe weather / prolonged power loss",
    cycleStart: "2026-07-01",
    lastExercised: "2026-07-22",
    nextDue: "2027-01-22",
    facilitator: "Regional RPS",
    forceStatus: "Planned",
  },
  {
    id: "EX-RED-01",
    site: "Redmond Campus Annex (synthetic)",
    region: "Seattle Metro",
    propertyType: "Office",
    scenario: "Civil disturbance near campus perimeter",
    cycleStart: "2026-01-01",
    lastExercised: "2025-11-03",
    nextDue: "2026-11-03",
    facilitator: "Regional RPS",
    forceStatus: "Overdue",
  },
  {
    id: "EX-BEA-01",
    site: "Beaverton Design Hub (synthetic)",
    region: "Pacific Northwest",
    propertyType: "Office",
    scenario: "Active threat lockdown tabletop",
    cycleStart: "2026-09-01",
    lastExercised: null,
    nextDue: "2027-02-15",
    facilitator: "Regional RPS",
    forceStatus: "Planned",
  },
  {
    id: "EX-LA-01",
    site: "LA Production Studio Lot B (synthetic)",
    region: "West Coast",
    propertyType: "Production Studio",
    scenario: "Talent-on-site medical + media attention",
    cycleStart: "2026-06-01",
    lastExercised: "2026-08-19",
    nextDue: "2027-02-19",
    facilitator: "West Coast RPS",
    forceStatus: "Completed",
  },
  {
    id: "EX-NY-01",
    site: "NYC Studio Stage 3 (synthetic)",
    region: "Northeast",
    propertyType: "Production Studio",
    scenario: "Evacuation with cast/crew accountability",
    cycleStart: "2026-03-01",
    lastExercised: "2026-04-02",
    nextDue: "2026-10-02",
    facilitator: "Northeast RPS",
    forceStatus: "Overdue",
  },
  {
    id: "EX-IX-01",
    site: "IndustryX Prototype Lab — Austin (synthetic)",
    region: "South Central",
    propertyType: "IndustryX",
    scenario: "High-value prototype theft / insider risk drill",
    cycleStart: "2026-08-01",
    lastExercised: null,
    nextDue: "2027-01-30",
    facilitator: "Regional RPS",
    forceStatus: "Planned",
  },
  {
    id: "EX-IX-02",
    site: "IndustryX Pilot Line — Chicago (synthetic)",
    region: "Midwest",
    propertyType: "IndustryX",
    scenario: "Hazardous materials spill near R&D floor",
    cycleStart: "2026-02-01",
    lastExercised: "2026-03-11",
    nextDue: "2026-09-11",
    facilitator: "Midwest RPS",
    forceStatus: "Overdue",
  },
  {
    id: "EX-RTL-01",
    site: "Flagship Retail — Downtown Seattle (synthetic)",
    region: "Seattle Metro",
    propertyType: "Retail",
    scenario: "Public exposure / bomb threat evacuation",
    cycleStart: "2026-05-01",
    lastExercised: "2026-06-18",
    nextDue: "2026-12-18",
    facilitator: "Regional RPS",
    forceStatus: "Overdue",
  },
  {
    id: "EX-RTL-02",
    site: "Retail Hub — Toronto Eaton Corridor (synthetic)",
    region: "Canada",
    propertyType: "Retail",
    scenario: "Crowded store medical emergency",
    cycleStart: "2026-09-01",
    lastExercised: "2026-10-05",
    nextDue: "2027-04-05",
    facilitator: "Canada RPS",
    forceStatus: "Completed",
  },
  {
    id: "EX-DC-01",
    site: "PNW Data Center A (synthetic)",
    region: "Pacific Northwest",
    propertyType: "Data Center",
    scenario: "Fuel supply disruption / generator failover",
    cycleStart: "2026-07-01",
    lastExercised: "2026-09-09",
    nextDue: "2027-03-09",
    facilitator: "Critical Sites Lead",
    forceStatus: "Completed",
  },
  {
    id: "EX-DC-02",
    site: "East Data Center Cluster (synthetic)",
    region: "Northeast",
    propertyType: "Data Center",
    scenario: "Utility outage + cooling failure cascade",
    cycleStart: "2026-04-01",
    lastExercised: null,
    nextDue: "2026-12-01",
    facilitator: "Critical Sites Lead",
    forceStatus: "Overdue",
  },
];
