# FlowDesk — Lead Automation

**Every enquiry scored, routed and followed up — automatically.**

A working lead-intake automation demo by [Ohhdotts Novaris](https://www.behance.net/ohhdottsnovaris): the moment a lead arrives, FlowDesk scores it, routes it to the right queue, and places it on a live pipeline board — so no hot enquiry sits unanswered while a competitor replies first.

**Live demo:** https://ohhdottsnovaris.github.io/flowdesk-lead-automation/

## The problem

Small teams lose deals in the gap between “message received” and “someone replied”. Enquiries land across website forms, WhatsApp and social DMs; nobody knows which one is worth $6,000 and which is just researching, so the urgent, high-budget lead waits in the same pile as everyone else.

## The solution

- **Instant scoring (0–100)** from budget, timeline, team size and channel — with the reasons shown on every lead card, never a black box.
- **Automatic routing**: hot leads (75+) go straight to *Discovery call* with a “reply within 1 hour” queue; warm leads to *Qualified*; cooler leads into nurture with a case study or newsletter.
- **Live pipeline board**: New → Qualified → Discovery call → Proposal → Won, with one-click stage moves.
- **Pipeline stats at a glance**: leads captured, hot count, open pipeline value, average score.
- **Search + CSV export** for reporting or importing into a CRM.
- **Zero backend**: state persists in `localStorage`; the scoring engine is pure, dependency-free JavaScript.

## Tech stack

- Vanilla JavaScript (ES modules) — no framework, no build step
- Semantic HTML + modern CSS (custom properties, grid, sticky header)
- Node's built-in test runner for unit tests
- GitHub Pages for hosting

## How it works

```
scoring.js   Pure scoring + routing engine (scoreLead, routeLead,
                 enrichLead, pipelineStats, toCsv) — fully unit-tested
app.js           UI wiring: form intake, board rendering, search, export
index.html       Page structure
styles.css       Design system
scoring.test.js  node --test suite for the scoring engine
```

Scoring weights: budget up to 40 points, timeline up to 25, team size up to 20, channel up to 15. The rules live in one small file, so a client version can retune them per business in minutes.

## Run it locally

```bash
git clone https://github.com/ohhdottsnovaris/flowdesk-lead-automation.git
cd flowdesk-lead-automation
npm start        # serves on http://localhost:4173
npm test         # runs the scoring-engine unit tests
```

Or open `index.html` through any static file server (ES modules need `http://`, not `file://`).

## Roadmap

- [ ] Webhook intake (website form / WhatsApp / Meta leads → one inbox)
- [ ] Auto-reply templates per priority band
- [ ] CRM sync (HubSpot / Pipedrive) and email notifications
- [ ] Per-client scoring profiles

## Work with us

Ohhdotts Novaris builds software engineering, AI automation, web design, animation, app & SaaS development, video editing, graphic design and AI video for clients worldwide. Want lead automation like this wired into your business?

- WhatsApp: [+234 705 533 6723](https://wa.me/2347055336723)
- Behance: [behance.net/ohhdottsnovaris](https://www.behance.net/ohhdottsnovaris)
- Adobe Portfolio: [ohhdottsnovaris.myportfolio.com](https://ohhdottsnovaris.myportfolio.com)
- LinkedIn: [linkedin.com/in/iyanu-matthew-ohhdotts](https://www.linkedin.com/in/iyanu-matthew-ohhdotts)

## License

[MIT](LICENSE) © 2027 Ohhdotts Novaris
