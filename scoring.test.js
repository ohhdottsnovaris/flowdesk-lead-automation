import { test } from "node:test";
import assert from "node:assert/strict";
import { scoreLead, routeLead, enrichLead, pipelineStats, toCsv } from "./scoring.js";

const hotLead = {
  name: "Amara Chen", company: "Northwind Clinics", service: "AI automation",
  budget: 6000, urgency: "This week", companySize: "51+", channel: "Referral",
};

test("a high-budget, urgent referral scores 100 and routes to a discovery call", () => {
  const { score, reasons } = scoreLead(hotLead);
  assert.equal(score, 100);
  assert.equal(reasons.length, 4);
  assert.deepEqual(routeLead(score).stage, "Discovery call");
  assert.equal(routeLead(score).priority, "Hot");
});

test("a small researching lead stays in nurture", () => {
  const lead = enrichLead({ budget: 200, urgency: "Just researching", companySize: "Solo", channel: "Social DM" });
  assert.ok(lead.score < 30);
  assert.equal(lead.stage, "New");
  assert.equal(lead.priority, "Cold");
});

test("score is capped at 100 and unknown fields score zero", () => {
  assert.equal(scoreLead({ budget: 99999, urgency: "?", companySize: "?", channel: "?" }).score, 40);
  assert.equal(scoreLead({}).score, 0);
});

test("pipeline stats count stages and exclude won deals from pipeline value", () => {
  const leads = [
    enrichLead(hotLead),
    { ...enrichLead({ budget: 1000, urgency: "This month", companySize: "2–10", channel: "Website form" }), stage: "Won" },
  ];
  const stats = pipelineStats(leads);
  assert.equal(stats.total, 2);
  assert.equal(stats.byStage["Discovery call"], 1);
  assert.equal(stats.byStage.Won, 1);
  assert.equal(stats.pipelineValue, 6000);
  assert.equal(stats.hot, 1);
});

test("CSV export escapes quotes and keeps one row per lead", () => {
  const csv = toCsv([enrichLead({ ...hotLead, company: 'Say "Hi" Ltd' })]);
  const lines = csv.split("\n");
  assert.equal(lines.length, 2);
  assert.match(lines[1], /"Say ""Hi"" Ltd"/);
});
