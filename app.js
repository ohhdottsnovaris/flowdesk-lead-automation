import { enrichLead, pipelineStats, toCsv, STAGES } from "./scoring.js";

const KEY = "flowdesk-leads-v1";
const seed = [
  { name: "Amara Chen", company: "Northwind Clinics", service: "AI automation", budget: 6000, urgency: "This week", companySize: "51+", channel: "Referral" },
  { name: "Jonas Weber", company: "Weber Logistics", service: "Software / SaaS", budget: 3500, urgency: "This month", companySize: "11–50", channel: "Website form" },
  { name: "Priya Nair", company: "Bloom Yoga Studios", service: "Website design", budget: 1200, urgency: "This month", companySize: "2–10", channel: "WhatsApp" },
  { name: "Tom Alvarez", company: "Alvarez Fitness", service: "Animation", budget: 800, urgency: "This quarter", companySize: "Solo", channel: "Social DM" },
  { name: "Sara Lindqvist", company: "Nordhaus Interiors", service: "Graphic design", budget: 450, urgency: "Just researching", companySize: "2–10", channel: "Website form" },
].map(enrichLead);

let leads;
try { leads = JSON.parse(localStorage.getItem(KEY)) || seed; }
catch { leads = seed; }

const $ = (s) => document.querySelector(s);
const money = (n) => "$" + Number(n || 0).toLocaleString("en-US");
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

function save() { localStorage.setItem(KEY, JSON.stringify(leads)); }

function renderStats() {
  const s = pipelineStats(leads);
  $("#stats").innerHTML = [
    [s.total, "Leads captured"],
    [s.hot, "Hot — reply within 1 hour"],
    [money(s.pipelineValue), "Open pipeline value"],
    [s.avgScore + " / 100", "Average lead score"],
  ].map(([v, label]) => `<div class="stat"><b>${esc(v)}</b><span>${esc(label)}</span></div>`).join("");
}

function leadCard(lead, index) {
  const stageIdx = STAGES.indexOf(lead.stage);
  return `<article class="lead">
    <div class="top"><strong>${esc(lead.name)}</strong><span class="score ${esc(lead.priority)}" title="${esc(lead.priority)} lead">${lead.score}</span></div>
    <p class="company">${esc(lead.company)}</p>
    <div class="meta">${esc(lead.service)} · ${money(lead.budget)}<br>${esc(lead.queue)}</div>
    <div>${(lead.reasons || []).map((r) => `<span class="chip">${esc(r)}</span>`).join("")}</div>
    <div class="move">
      <button data-move="-1" data-i="${index}" ${stageIdx === 0 ? "disabled" : ""}>← Back</button>
      <button data-move="1" data-i="${index}" ${stageIdx === STAGES.length - 1 ? "disabled" : ""}>Advance →</button>
    </div>
  </article>`;
}

function renderBoard() {
  const q = $("#search").value.trim().toLowerCase();
  const visible = leads.map((lead, i) => ({ lead, i }))
    .filter(({ lead }) => !q || [lead.name, lead.company, lead.service].join(" ").toLowerCase().includes(q));
  $("#board").innerHTML = STAGES.map((stage) => {
    const inStage = visible.filter(({ lead }) => lead.stage === stage);
    return `<section class="column"><h3>${esc(stage)}<span>${inStage.length}</span></h3>${
      inStage.length ? inStage.map(({ lead, i }) => leadCard(lead, i)).join("") : `<p class="empty">No leads here yet.</p>`
    }</section>`;
  }).join("");
}

function render() { renderStats(); renderBoard(); save(); }

$("#leadForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(e.target).entries());
  data.budget = Number(data.budget);
  const lead = enrichLead(data);
  leads.unshift(lead);
  e.target.reset();
  $("#formHint").textContent = `${lead.name} scored ${lead.score}/100 (${lead.priority}) → ${lead.stage}. Queue: ${lead.queue}.`;
  render();
});

$("#board").addEventListener("click", (e) => {
  const btn = e.target.closest("[data-move]");
  if (!btn || btn.disabled) return;
  const lead = leads[Number(btn.dataset.i)];
  const next = STAGES.indexOf(lead.stage) + Number(btn.dataset.move);
  if (next >= 0 && next < STAGES.length) { lead.stage = STAGES[next]; render(); }
});

$("#search").addEventListener("input", renderBoard);

$("#exportBtn").addEventListener("click", () => {
  const blob = new Blob([toCsv(leads)], { type: "text/csv" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "flowdesk-leads.csv";
  a.click();
  URL.revokeObjectURL(a.href);
});

render();
