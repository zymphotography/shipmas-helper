// Regression tests for the Shipmas Helper planning engine.
// Extracts the <script> from index.html and runs the pure functions in Node.
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import vm from "node:vm";
import assert from "node:assert";

const html = readFileSync(new URL("./index.html", import.meta.url), "utf8");
const script = html.match(/<script>\n([\s\S]*?)\n<\/script>/)[1];
const sandbox = { module: { exports: {} }, console };
vm.runInNewContext(script, sandbox);
const { buildPlan, planToMarkdown, detectDomain, allInBudget } = sandbox.module.exports;

let passed = 0;
const t = (name, fn) => { fn(); passed++; console.log("ok -", name); };
const NOW = new Date(2026, 11, 20, 0, 33); // local Dec 20, timezone-independent

t("domain detection: agent / web / content / generic", () => {
  assert.equal(detectDomain("Build a Fetch.ai agent demo").id, "agent");
  assert.equal(detectDomain("Launch my gift guide landing page").id, "web");
  assert.equal(detectDomain("Make a video content plan").id, "content");
  assert.equal(detectDomain("Organize my garage").id, "generic");
});

t("plan has dated steps ending by deadline, ticket, risk, next action", () => {
  const p = buildPlan({ goal: "Build a Fetch.ai agent demo", done: "stranger can hire it",
    deadline: "2026-12-26", hours: 4, hasCode: true, hasAudience: true, hasAssets: true }, NOW);
  assert.match(p.ticket, /^S-\d{4}$/);
  assert.equal(p.daysLeft, 6);
  assert.ok(p.steps.length >= 5 && p.steps.every(s => s.date && s.text && s.done === false));
  assert.ok(p.next.length > 10 && p.risk.length > 10 && p.outScope.length > 10);
});

t("no audience inserts tester-recruitment step; no assets inserts gathering step", () => {
  const p = buildPlan({ goal: "Launch a landing page", deadline: "2026-12-27", hours: 2,
    hasCode: false, hasAudience: false, hasAssets: false }, NOW);
  assert.ok(p.steps.some(s => /recruit your first 2 testers/.test(s.text)));
  assert.ok(p.steps.some(s => /Gather raw material/.test(s.text)));
});

t("tight deadline cuts to 4 steps and flags critical scope risk", () => {
  const p = buildPlan({ goal: "Ship the app", deadline: "2026-12-20", hours: 2,
    hasCode: true, hasAudience: true, hasAssets: true }, NOW);
  assert.equal(p.steps.length, 4);
  assert.match(p.risk, /critical/);
});

t("empty goal falls back, invalid deadline falls back, hours clamped", () => {
  const p = buildPlan({ goal: "  ", deadline: "not-a-date", hours: 99 }, NOW);
  assert.equal(p.goal, "Launch my project");
  assert.equal(p.hours, 12);
  assert.ok(p.daysLeft >= 6 && p.daysLeft <= 8);
});

t("markdown export contains checklist, budget, done-definition", () => {
  const p = buildPlan({ goal: "Launch gift guide", done: "buy in 1 min",
    deadline: "2026-12-25", hours: 2, hasAudience: true, hasAssets: true, hasCode: true }, NOW);
  p.steps[0].done = true;
  const md = planToMarkdown(p);
  assert.match(md, /# Work order S-\d{4} — Launch gift guide/);
  assert.match(md, /- \[x\]/); assert.match(md, /Done when: buy in 1 min/);
});

t("XSS regression: user input never assigned via innerHTML in page source", () => {
  assert.ok(!/innerHTML\s*=/.test(html), "innerHTML assignment found");
  assert.ok(html.includes("textContent"), "textContent rendering missing");
});

t("honesty copy present; no false sponsor claims", () => {
  assert.match(html, /not<\/b> registered on Agentverse/);
  assert.ok(!/powered by Fetch\.ai/i.test(html));
  assert.ok(!/Nebius (AI|cloud|GPU)/i.test(html));
  assert.match(html, /inspired-by, not integrated/);
});

t("all-in budget total includes shipping and hidden costs", () => {
  const b = allInBudget({ budgetItems: 100, budgetShipping: 15, budgetHidden: 10 });
  assert.deepEqual(b, { items: 100, shipping: 15, hidden: 10, allIn: 125 });
  const p = buildPlan({ goal: "Launch gift guide", deadline: "2026-12-25", hours: 2,
    budgetItems: "100", budgetShipping: "15.50", budgetHidden: "9.50" }, NOW);
  assert.equal(p.budget.allIn, 125);
  const md = planToMarkdown(p);
  assert.match(md, /All-in money budget: \$125\.00 total = \$100\.00 items \+ \$15\.50 shipping \+ \$9\.50 hidden costs/);
  assert.match(md, /total already includes shipping and hidden costs/);
  assert.match(html, /All-in budget — total includes shipping & hidden costs/);
});

t("all-in budget clamps negative/invalid money to zero, rounds cents", () => {
  assert.deepEqual(allInBudget({ budgetItems: -5, budgetShipping: "x", budgetHidden: undefined }),
    { items: 0, shipping: 0, hidden: 0, allIn: 0 });
  assert.equal(allInBudget({ budgetItems: 0.1, budgetShipping: 0.2, budgetHidden: 0 }).allIn, 0.3);
});

console.log(`\n${passed}/10 tests passed`);
