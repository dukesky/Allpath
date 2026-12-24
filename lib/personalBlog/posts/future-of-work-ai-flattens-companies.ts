import type { PersonalBlogPost } from "../../personalBlog";

/**
 * First published on Medium on 2026-04-06; lightly edited for this site.
 * The body is Markdown (see `lib/miniMarkdown.ts`). A single newline inside a
 * paragraph is a deliberate line break.
 */
const post: PersonalBlogPost = {
  slug: "future-of-work-ai-flattens-companies",
  title: "Future of Work: AI Will Flatten Companies and Expand Individual Scope",
  summary:
    "AI agents are becoming part of the company's structure, not just its tools. Companies get flatter, each person's scope gets bigger, and the tradeoffs are real.",
  date: "2026-04-06",
  tags: ["AI agents", "future of work", "organizations"],
  originallyPublished: {
    venue: "Medium",
    url: "https://medium.com/@0tianzhang0/future-of-work-ai-will-flatten-companies-and-expand-individual-scope-a26a92b2bd30"
  },
  scene: "flatten",
  body: `
For years, the conversation about the future of work has sounded like this: AI will automate tasks, people will become more productive, and companies will move faster.

That is probably true.

But I think the biggest shift is something else.

The real change is not just that AI helps people work. It is that AI agents will become part of the company's structure itself.

We are moving from "people using tools" to organizations where humans and AI agents work together as a system — where AI acts as an execution layer, a coordination layer, and in some cases even part of the management layer.

And when that happens, the shape of companies changes.

They get flatter.

## A normal workday in the near future

Imagine an engineer logging in after a long vacation.

They are not opening Slack to sort through 200 unread messages.
They are not joining three status meetings just to understand what happened last week.
They are not manually chasing updates across documents, tickets, dashboards, and chat threads.

Instead, they begin the day with a team of agents.

One agent has been monitoring production metrics while they were away, and has a summary ready when they come online.
Another has summarized customer feedback and grouped it into themes.
Another has drafted a proposal for the next product iteration.

The human is still in charge. But the human is no longer working alone.

After going through the status updates from their agents, the engineer receives a high-priority request through the coordination layer. It comes from the CEO: DAU has been dropping over the past month, and leadership wants to understand why.

But the engineer is not being asked to start from zero. By the time the request reaches them, the AI coordination agents have already gathered the most relevant context: traffic dashboards, recent experiment launches, incident notes, campaign activity, external market signals, and prior internal discussions. The engineer sees not just the question, but a compact package of evidence, likely hypotheses, and the reason the issue matters now.

That changes the workflow completely. Instead of spending hours tracing who asked what, finding the right dashboards, and piecing together context from meetings, docs, and chat threads, the engineer can focus on what they uniquely know: how the system actually works. They apply domain knowledge, verify the most likely explanation, identify the true driver of the drop, and send a direct answer back up.

The result is not just a faster answer for the CEO. It is a better use of the engineer's time. Their expertise is applied where it matters most, without being diluted by layers of translation. And the company moves faster because the path between the question and the person who can answer it is much shorter.

In this world, an individual contributor is not just an executor. They are more like the leader of a small digital organization.

## The company gets flatter

Today, many companies rely on multiple human layers to move information upward and decisions downward.

That structure exists for a reason. As organizations grow, someone has to summarize, translate, prioritize, and escalate information. Without that, the company becomes chaotic.

But AI agents are getting good at exactly those tasks.

They can summarize progress, detect risks, route information, draft decisions, and preserve context across systems. That means some of the work historically done by middle layers of management can increasingly be done by software.

I do not think this means all managers disappear. But I do think it means fewer human layers are needed to keep the company aligned.

## The IC becomes a manager, even without becoming "a manager"

One of the most interesting shifts is that the line between IC and manager starts to blur.

Traditionally, an IC is someone who contributes directly, while a manager coordinates people.

But in an agent-structured company, many ICs will coordinate agents every day:

- assigning work
- reviewing outputs
- checking quality
- integrating results
- escalating decisions

That sounds a lot like management.

The difference is that they are not necessarily managing more humans. They are managing a system of agents.

This creates a new kind of role: the agent-augmented IC.

This person still builds, designs, analyzes, or launches. But they also orchestrate a set of digital workers around them. Their leverage comes not only from skill, but from how well they direct their agents.

In other words, the future star employee may not be the person who does the most work by hand. It may be the person who can best turn agents into reliable output.

## What about managers?

Managers do not disappear in this future. But their role changes.

A large part of traditional management is coordination overhead: collecting updates, passing context between layers, making sure work is visible, and keeping teams aligned. If AI coordination agents take over more of that burden, managers will spend less time acting as human routers for information.

That pushes management toward the work that is harder to automate: setting direction, making tradeoffs across teams, coaching people, resolving conflict, building trust, and deciding where the organization should invest attention.

So the future manager may supervise fewer communication loops, but make more real judgments.

In that sense, AI does not eliminate management. It compresses low-leverage management work and makes high-leverage management work more important.

The managers who thrive will likely be those strongest at strategy, people development, prioritization, and organizational design — not just status collection and meeting coordination.

## AI agents will also become part of the reporting chain

This is the part that feels most futuristic, but I think it is more realistic than it sounds.

In many companies today, middle layers are partly there to aggregate information. They answer questions like:

- What is happening across the team?
- What matters most?
- What should leadership know?
- Which issues need escalation?

Now imagine an agent sitting between an IC and a manager.

It gathers updates automatically.
It tracks project health.
It notices delays, risks, and dependencies.
It answers routine questions.
It escalates only when necessary.

That agent becomes a kind of operational filter.

Then imagine similar agents supporting directors. They aggregate not just one person's work, but the state of an entire function. They convert activity into signals. They distinguish local noise from strategic patterns.

By the time information reaches an executive, it may already have passed through multiple layers of machine summarization and machine prioritization, with humans stepping in where judgment, conflict resolution, or strategic tradeoffs are required.

In that structure, a director might have:

- humans reporting to them directly
- agents reporting signals, summaries, and risks
- agent layers that coordinate work across teams

And the CEO might be only one or two human layers away from a very large part of the company.

That is not just "AI at work." That is AI as part of the org chart.

## Why companies will want this

There are at least three reasons this model is attractive.

### 1. Less communication drag

A lot of organizational work is not real creation. It is translation.

People translate details into summaries.
They translate updates into priorities.
They translate local problems into executive language.

This is necessary, but expensive. It also slows everything down.

If agents can handle part of that translation layer, organizations can move faster with fewer meetings and fewer handoffs.

### 2. Larger scope per person

Great employees are often bottlenecked not by talent, but by bandwidth.

If one person can effectively direct five or ten useful agents, their scope expands dramatically. One IC may be able to operate at the level that previously required a small team.

This makes companies more efficient, but also raises the bar for what "strong individual contribution" means.

### 3. Faster signal flow from edge to center

In large companies, critical information often dies in the hierarchy.

Customers complain.
Frontline teams notice patterns.
Engineers see technical debt building.
But by the time that signal travels upward, it is delayed, softened, or lost.

Agents can compress that delay. They can preserve more context and route signals upward much faster.

In theory, that gives leadership a clearer view of reality.

## But this is not automatically a better world

It is tempting to describe this future as obviously better. I do not think it is that simple.

A flatter company can also become a harsher one.

If every IC is expected to own a broader scope, manage agents, make more decisions, and move faster, the job becomes more mentally demanding. There may be fewer excuses, fewer buffers, and fewer places to hide.

The pressure shifts from "Can you execute your task?" to "Can you run a system?"

There is also the question of human connection.

Middle layers do not only move information. Good managers coach, protect, interpret emotion, resolve conflict, and create trust. Agents may simulate some of that, but they will not replace it well in every context.

And then there is accountability.

If an important decision was influenced by three agents, two dashboards, and one human manager, who is actually responsible when something goes wrong?

That question will matter more than people think.

So I do not see this future as a simple upgrade. I see it as a new operating model with real strengths and real tradeoffs.

## What will humans still do?

If agents become execution and coordination layers, human value shifts upward.

Humans will increasingly be responsible for:

- deciding what matters
- defining goals clearly
- making tradeoffs under uncertainty
- judging quality
- handling ambiguity
- setting direction
- building trust
- taking responsibility

The most valuable work becomes less about raw output and more about judgment, taste, and ownership.

That does not mean humans stop doing detailed work. It means the highest-leverage humans become the ones who can combine detailed understanding with strong orchestration.

## What should we do now?

If this direction is even partially right, preparing for the future of work is not just about learning AI tools.

It is about learning a new mode of operating.

First, get good at working with agents. Not casually. Seriously. Learn how to scope tasks, evaluate outputs, spot hallucinations, chain workflows, and create repeatable systems.

Second, strengthen your judgment. In an agent-rich environment, execution gets cheaper. Good judgment becomes more valuable.

Third, improve your communication. When AI becomes part of the reporting structure, clarity matters even more. Vague thinking creates noisy systems.

Fourth, expand your ownership. The future likely belongs to people who can own a problem end-to-end, not just complete a narrow slice of it.

Finally, do not define yourself too tightly by your current role title. The future org chart may care less about whether you are "IC" or "manager," and more about whether you can operate effectively with humans and agents together.

## My bet

My bet is that the future company will not be a pyramid of humans.

It will look more like a system:

- ICs working with teams of agents
- agent layers handling coordination, summarization, and routing
- managers and directors guiding broader strategy across both humans and AI systems
- executives receiving faster, richer signals from much closer to the edge

The org chart will not disappear. But it will change shape.

Fewer human layers.
Faster information flow.
Bigger scope per person.

In a sense, the org chart starts to look less like a hierarchy — and more like a network with an AI-powered routing layer.

And in that system, the most valuable people are not just the ones who can do the work.

They are the ones who can design the work, direct the agents, and make sense of the results.

The future of work is not just AI-assisted productivity.

It is a new organizational architecture.
`
};

export default post;
