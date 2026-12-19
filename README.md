# Shipmas Helper Agent 🎄

**Hire a planning agent in 60 seconds.** Give Elfred a fuzzy goal; he interviews you,
cuts the scope, and hands back a dated work order with a tracked checklist and one
15-minute next action.

- ▶ **Live demo:** https://zymphotography.github.io/shipmas-helper/
- 📦 **Repo:** https://github.com/zymphotography/shipmas-helper
- 💸 **Price to hire:** $0 · no signup · no API key · your plan never leaves your browser

## 60-second demo

1. Open the live link and click **▶ Sample: agent demo** (or type your own goal).
2. Answer the 4 intake questions: goal, definition of done, deadline + hours/day, what you already have.
3. Get a **work order**: ticket number, domain-specific steps dated backward from your
   deadline, budget estimate, out-of-scope list, top risk, and the next 15-minute action.
4. Tick steps off (progress bar + confetti at 100%), copy/download the plan as Markdown,
   or copy a share link that pre-fills the hire form for someone else.
5. Talk to the agent console: `/status`, `/next`, `/export`, `/help`.
   Your plan auto-saves in `localStorage` and resumes on refresh.

## What it does

| Stage | What happens |
|---|---|
| Agent card | Name, role, capabilities, deliverable, hire terms, constraints, live state |
| Hire request | 4-question intake (goal / done / deadline+hours / assets) |
| Scoping | Deterministic engine: domain detection (agent, web, app, content, event), scope cut, risk call |
| Engagement | Backward-dated steps, capacity check (estimated hours vs. hours available) |
| Deliverable | Tracked checklist, Markdown export, share link, print view, feedback tally |

## Contest mapping (Merry Shipmas)

- **Main — Fetch.ai “Get your agent hired” ($1,500):** this is a browser-native
  prototype of the hiring pattern — agent card → hire request → scoped engagement →
  tracked deliverable. A machine-readable card is in [`agent-card.json`](agent-card.json).
- **Power-Up — Nebius:** public GitHub repo (this one).
- **Power-Up — Shelled AI:** terminal-style agent console (`/status`, `/next`, `/export`)
  as an inspired-by interface.

## Honest limitations

- **Not** registered on Fetch.ai Agentverse; no uAgent, no on-chain hire, no FET.
- No LLM or sponsor API calls — planning is a deterministic rule engine in vanilla JS.
- Nebius/Shelled are **not integrated**; see mapping above for exactly what is claimed.
- Single-user, single-browser: persistence is `localStorage` only.

## Fetch.ai uAgent (code included, registration pending)

[`agent/agent.py`](agent/agent.py) is the same engine as a Fetch.ai uAgent:
it accepts a `HireRequest {goal, has_audience}` message and replies with a
`WorkOrder {goal, domain, steps, next_15_minutes}`. It is **not yet registered
on Agentverse** — that needs the owner's account:

```bash
pip install -r agent/requirements.txt
AGENT_SEED="<your own seed phrase>" python agent/agent.py   # mailbox mode
# then register the printed address on Agentverse to hire it from ASI:One
```

## Roadmap

1. Register Elfred on Agentverse (above) so the same intake runs on ASI:One.
2. Optional model backend (Nebius-hosted inference) for free-form goal parsing, with the rule engine as fallback.
3. Multi-hire history and shareable read-only work orders.

## Run locally

```bash
open index.html        # no build step, no dependencies
node test.mjs          # 8 regression tests for the planning engine
```

## Tech

Single-file vanilla HTML/CSS/JS (~25 KB). All user input is rendered via
`textContent` (no `innerHTML` with user data — covered by a regression test).

## Feedback

Built in a weekend for Merry Shipmas — blunt feedback wanted. Use the 👍/👎 on the
live page or open an issue in this repo.
