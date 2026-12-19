"""Shipmas Helper — Fetch.ai uAgent version of the planning engine.

Status: code-complete, NOT yet registered on Agentverse (registration needs
the owner's Agentverse account). The live demo is the browser prototype at
https://zymphotography.github.io/shipmas-helper/ — same deterministic engine.

Run locally:
    pip install uagents
    AGENT_SEED="<your own seed phrase>" python agent.py

Then register the printed agent address on Agentverse (mailbox mode) so it
can be hired from ASI:One / Agentverse. Never commit a real seed.
"""
import os

DOMAINS = [
    (("agent", "fetch", "uagent", "bot"), "AI agent",
     ["Write the agent card: name, one job, inputs, outputs, hire terms",
      "Build the smallest loop: intake -> one useful answer -> handoff",
      "Put it behind a public link a stranger can open without signup",
      "Watch 2 people hire it cold; note where they hesitate",
      "Fix the #1 hesitation, re-ship, post the link with one ask"],
     "Write the agent card (name, one job, input, output) — 15 minutes, no code."),
    (("website", "landing", "page", "guide", "shop"), "web launch",
     ["Sketch the one page: headline, proof, single call to action",
      "Build v1 with real content, not lorem ipsum",
      "Deploy to a public URL and open it on your phone",
      "Send the link to 2 real people; ask what they would click first",
      "Fix the top confusion, then announce it where your users are"],
     "Write the headline and the single call to action."),
    (("app", "tool", "plugin", "game", "dashboard"), "app / tool",
     ["Define the one core loop a user repeats; cut everything else",
      "Build the loop end-to-end, ugly but working",
      "Deploy a public link before polishing anything",
      "Give it to 2 users; fix only what blocks the loop",
      "Ship v2 and ask each user for one concrete next action"],
     "Create the repo and commit an empty shell with the core loop in the README."),
    (("video", "content", "post", "newsletter", "blog"), "content",
     ["Pick one audience and one promise per piece",
      "Draft 3 hooks; keep the one a stranger would click",
      "Publish piece #1 today, imperfect beats unpublished",
      "Read every comment; steal the best question for piece #2",
      "Batch the next 3 pieces from what actually landed"],
     "Draft 3 hooks in 15 minutes; circle the one you would click."),
]
GENERIC = ("project",
           ["Define done: one visible result a stranger can try",
            "Cut scope to the smallest useful version that proves value",
            "Build v1 today; share a public link before polishing",
            "Show 2 real people, collect blunt feedback, fix the top issue",
            "Ship v2, post the link, ask for one concrete next action"],
           "Write the v1 checklist (max 5 items) and start item 1 now.")


def plan_goal(goal: str, has_audience: bool = True) -> dict:
    """Pure planning logic — mirrors index.html, unit-testable without uagents."""
    g = " " + (goal or "").lower() + " "
    label, steps, nxt = GENERIC
    for keys, lab, st, nx in DOMAINS:
        if any(k in g for k in keys):
            label, steps, nxt = lab, list(st), nx
            break
    else:
        steps = list(steps)
    if not has_audience:
        steps.insert(3, "No audience yet: personally recruit your first 2 testers")
    return {"goal": (goal or "Launch my project").strip(), "domain": label,
            "steps": steps, "next_15_minutes": nxt}


try:
    from uagents import Agent, Context, Model

    class HireRequest(Model):
        goal: str
        has_audience: bool = True

    class WorkOrder(Model):
        goal: str
        domain: str
        steps: list
        next_15_minutes: str

    agent = Agent(
        name="shipmas-helper",
        seed=os.environ.get("AGENT_SEED", "shipmas-helper-dev-seed-change-me"),
        port=8000,
        mailbox=True,
    )

    @agent.on_message(model=HireRequest, replies=WorkOrder)
    async def handle_hire(ctx: Context, sender: str, msg: HireRequest):
        ctx.logger.info(f"Hired by {sender} for: {msg.goal}")
        await ctx.send(sender, WorkOrder(**plan_goal(msg.goal, msg.has_audience)))

    if __name__ == "__main__":
        agent.run()
except ImportError:  # uagents not installed: pure logic above still importable
    agent = None
    if __name__ == "__main__":
        print(plan_goal("Build a Fetch.ai agent demo", has_audience=False))
