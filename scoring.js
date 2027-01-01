// FlowDesk lead scoring + routing — pure logic, no DOM, fully testable.
// A lead is scored 0–100 from budget, urgency, company size and channel,
// then routed to a pipeline stage and an owner queue.

export const STAGES = ["New", "Qualified", "Discovery call", "Proposal", "Won"];

const BUDGET_POINTS = [
  { min: 5000, points: 40, label: "$5,000+ budget" },
  { min: 2000, points: 32, label: "$2,000+ budget" },
  { min: 1000, points: 24, label: "$1,000+ budget" },
  { min: 500, points: 16, label: "$500+ budget" },
  { min: 1, points: 8, label: "Budget stated" },
];

const URGENCY_POINTS = { "This week": 25, "This month": 18, "This quarter": 10, "Just researching": 3 };
const SIZE_POINTS = { "51+": 20, "11–50": 16, "2–10": 11, "Solo": 6 };
const CHANNEL_POINTS = { "Referral": 15, "Website form": 11, "WhatsApp": 11, "Social DM": 7, "Cold outreach": 4 };

export function scoreLead(lead) {
  const reasons = [];
  let score = 0;

  const budget = BUDGET_POINTS.find((b) => Number(lead.budget) >= b.min);
  if (budget) { score += budget.points; reasons.push(budget.label); }

  const urgency = URGENCY_POINTS[lead.urgency] ?? 0;
  if (urgency) { score += urgency; reasons.push(`${lead.urgency} timeline`); }

  const size = SIZE_POINTS[lead.companySize] ?? 0;
  if (size) { score += size; reasons.push(`${lead.companySize} team`); }

  const channel = CHANNEL_POINTS[lead.channel] ?? 0;
  if (channel) { score += channel; reasons.push(`Via ${lead.channel}`); }

  return { score: Math.min(score, 100), reasons };
}

export function routeLead(score) {
  if (score >= 75) return { stage: "Discovery call", queue: "Priority — reply within 1 hour", priority: "Hot" };
  if (score >= 50) return { stage: "Qualified", queue: "Sales — reply same day", priority: "Warm" };
  if (score >= 30) return { stage: "New", queue: "Nurture — send case study", priority: "Cool" };
  return { stage: "New", queue: "Nurture — monthly newsletter", priority: "Cold" };
}

export function enrichLead(lead) {
  const { score, reasons } = scoreLead(lead);
  return { ...lead, score, reasons, ...routeLead(score) };
}

export function pipelineStats(leads) {
  const byStage = Object.fromEntries(STAGES.map((s) => [s, 0]));
  let pipelineValue = 0;
  for (const lead of leads) {
    if (lead.stage in byStage) byStage[lead.stage] += 1;
    if (lead.stage !== "Won") pipelineValue += Number(lead.budget) || 0;
  }
  const hot = leads.filter((l) => l.priority === "Hot").length;
  const avgScore = leads.length
    ? Math.round(leads.reduce((sum, l) => sum + (l.score || 0), 0) / leads.length)
    : 0;
  return { total: leads.length, byStage, pipelineValue, hot, avgScore };
}

export function toCsv(leads) {
  const head = "name,company,service,budget,urgency,channel,score,priority,stage,queue";
  const esc = (v) => `"${String(v ?? "").replaceAll('"', '""')}"`;
  const rows = leads.map((l) =>
    [l.name, l.company, l.service, l.budget, l.urgency, l.channel, l.score, l.priority, l.stage, l.queue]
      .map(esc).join(","));
  return [head, ...rows].join("\n");
}
