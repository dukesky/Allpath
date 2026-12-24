import type { PersonalBlogPost } from "../../personalBlog";

/** The body is Markdown (see `lib/miniMarkdown.ts`). */
const post: PersonalBlogPost = {
  slug: "when-robots-become-cheaper-than-humans",
  title: "When Robots Become Cheaper Than Humans, What Happens to the Economy?",
  summary:
    "A thought experiment on embodied AI, ownership, and what stays scarce once a machine can do a whole job for less than a person.",
  date: "2026-12-23",
  tags: ["embodied AI", "economy", "future of work"],
  body: `
*A thought experiment on embodied AI, ownership, and what stays scarce.*

**TL;DR**

- Once a robot can take over a complete piece of work for less than a person costs, that work stops being bought by the hour and starts being bought as a machine. The income moves from the worker to the owner.
- Being able to produce almost anything does not make everyone well off. Who owns the production decides that.
- Owning robots is not the answer either. If anyone can buy them, competition flattens the return.
- Value moves to what is still hard to copy: attention, experiences that are limited in number, and places people want to live.

Most conversations about AI and work stop at one question: will AI take my job?

I think that question is too small.

I work on AI and information retrieval systems. I am not a robotics researcher and I am not an economist. This post is a thought experiment from an engineer who wants to understand where the next ten or twenty years might go.

Here is the setup. It is an assumption, not a forecast.

## The $80,000 robot

Imagine that sometime in the next decade a general-purpose robot goes on sale.

It does not have to look like a human. It could look like R2-D2. What matters is that it can understand instructions, plan, and do useful physical work reliably.

Assume it costs $80,000, lasts seven years, and costs $8,000 a year to run and maintain. Assume a human worker in the same role costs the employer $50,000 a year.

The math is simple:

- Robot: $80,000 ÷ 7 + $8,000 ≈ $19,400 a year
- Human: $50,000 a year

That is about 61% cheaper, and the robot pays for itself in under two years.

And the robot does not have to be as good as a person to win. Suppose it only does half of a worker's job, so you need two robots to replace one person. That is about $39,000 a year, still cheaper than $50,000.

But the work has to come off someone's plate completely. If a robot does half the tasks and a person still has to be on site all day for the rest, the employer saves nothing.

So the real threshold is this:

A machine can reliably take over a complete, separable piece of work at a lower all-in cost than a person.

That could happen in a warehouse, in commercial cleaning, or in the back of a restaurant kitchen long before a robot folds laundry at home.

Once that threshold is crossed somewhere, what happens next?

## When labor becomes capital

The first company to deploy gets a cost advantage.

Its competitors follow, including the ones that would rather keep their people. A company that refuses gets underpriced by one that does not.

Then prices fall.

The part I want to point at is quieter. Work that used to be bought by the hour from a person is now bought once, as a machine. Labor has become capital. And the income from that work now goes to whoever owns the machine.

For most of modern history, most people earned a living by selling their time.

I do not think this means all wages fall. People whose work becomes more valuable next to a machine may earn more. But the split between what goes to workers and what goes to owners could move, and that split matters more than any headline about unemployment.

## Will new jobs appear?

History says yes.

The economists Daron Acemoglu and Pascual Restrepo describe three forces. Automation displaces people from existing tasks. Higher productivity raises demand elsewhere. And new technology creates new tasks that people do. For decades after the Second World War, the new tasks roughly kept up with the lost ones in the United States. Since the late 1980s, they have not kept up as well.

What could be different this time is that the machine can both think and act. A new industry does not automatically mean new human jobs.

So the question I care about is not "will new jobs appear?"

It is: how long does a new human task stay valuable before a machine takes that one too?

If a new job takes three years to train for and is automated after two, it cannot absorb people the way factory work or office work once did.

## The paradox of abundance

A society that can produce almost anything is not automatically a society where everyone is well off.

Production solves supply. Ownership and distribution decide who gets it.

The money a company saves does not vanish. It shows up as lower prices, higher profits, or new investment. The risk is that income concentrates with people who spend a smaller share of it, and lower prices do not make up for the wages ordinary households lost.

It also depends on what gets cheaper. AI entertainment may be close to free. Housing and healthcare may not be.

I can see four ways ordinary households keep their purchasing power:

- wages, from work that machines make more valuable
- ownership, through dividends and funds that hold productive assets
- taxes and transfers, including public services
- owning the machine yourself

The last one is interesting. A robot that cooks and cleans for your family raises your standard of living without raising your income. How well people live and how much money they earn could drift apart.

Sam Altman's 2021 essay "Moore's Law for Everything" already connected much of this chain, from falling costs to shared ownership of companies and land. What I am trying to add is an engineer's version: start from the economics of one real deployment and follow the savings to see who ends up with them.

## Owning robots is not the same as getting rich

This is where I had to correct my own first instinct.

If labor's share falls, capital wins. So the answer is to own robots?

Not so fast. If robots can be mass-produced, every competitor buys them, capacity grows, and prices get pushed down. The robot becomes an ordinary asset with an ordinary return. Most of the gain may reach consumers as low prices. The rest may go to whoever holds the one piece that is hard to replace: a component, a distribution channel, a license, a customer relationship.

So "who owns the productivity?" needs a second question behind it.

Who owns something that competition cannot easily wear down?

## What stays scarce

This is the idea that ties the rest together for me.

When productive capacity becomes easy to copy, value moves toward what is still hard to copy, and toward whoever controls access to it.

Three examples.

**Attention.** This is the part I know from my own work. When the cost of making an app, a film or a game falls, there will be a hundred times more of them. People still have 24 hours in a day. Anyone who has worked on ranking knows the constraint is the few slots on the screen, not the supply of things to put there. More content does not mean more income for each creator. It means more value for whatever sits between the content and the person: distribution, communities, and stories people already love.

**Experience.** Imagine physical places where AI and robots change the environment and the story in real time, in response to you. Westworld is the picture, not the business case. What I think holds is this: experiences that can be copied get cheaper, and experiences that are limited in number, like a live final or a real person in the room, may keep their premium.

**Land.** Robots can build houses. They cannot make more coastline. But if people no longer commute every day, they can also choose from many more places, and that works like new supply. So technology reshuffles which locations carry a premium. It does not simply raise all of them. My own test is to look for places people would still want to live if nobody had to go to work.

## Shared prosperity or cyberpunk

The same technology can produce two very different societies.

In one, the basics get cheap, the gains are widely shared, working hours fall, and people spend more of their lives creating, learning and being with each other.

In the other, the technology is just as advanced, but ownership is concentrated. Ordinary people lose purchasing power and standing, and the best land and resources are held by a few.

The difference may have little to do with how smart the AI is. It has to do with ownership, competition, government, and how the gains are distributed. There is a lot of room between the two.

## My bet

My bet is that the defining question of the next twenty years is not how much AI can produce.

Technology can solve problems of production. Distribution remains an economic and institutional challenge.

The defining economic question may not be how much value AI can create, but who will own that value and what humanity will choose to do with it.

---

*Nothing in this post is investment advice.*

**References**

- Sam Altman, "Moore's Law for Everything" (2021): [moores.samaltman.com](https://moores.samaltman.com/)
- Daron Acemoglu and Pascual Restrepo, "Automation and New Tasks: How Technology Displaces and Reinstates Labor," *Journal of Economic Perspectives* 33(2), 2019: [doi.org/10.1257/jep.33.2.3](https://doi.org/10.1257/jep.33.2.3)
`
};

export default post;
