# AI Isn’t Killing Software Engineering — It’s Raising the Abstraction Layer

There’s a panic spreading through tech right now.

GitHub Copilot finishes your code. Claude writes entire modules. Cursor refactors codebases while you sit there and watch it happen. And somewhere in the middle of all this, a question keeps getting louder:

**Are developers being replaced?**

I’ve been thinking about that question a lot, and I honestly think it’s the wrong question.

Not because AI isn’t powerful. It is. I use it all the time. It’s useful. It saves time. It can write code, explain errors, scaffold features, and get you unstuck way faster than before.

But I think the panic around AI replacing developers reveals something deeper.

It reveals that a lot of people — including a lot of people in tech — still misunderstand what software engineering actually is.

Because if you think software engineering is mostly about typing code, then yeah, AI looks terrifying.

But if software engineering is really about understanding problems, making tradeoffs, and designing systems that work under real-world constraints… then AI looks a lot less like an extinction event and a lot more like the next abstraction layer.

And that’s the argument I want to make.

---

## Who we think we are

I think part of the confusion starts with the way we talk about software work.

People use words like **coder**, **programmer**, **developer**, and **software engineer** almost interchangeably. And I get why. In casual conversation they blur together.

But I actually think the difference matters here.

A **coder** writes syntax. You give them a clear instruction, and they can express it in a language the machine understands.

A **programmer** solves problems with code. They’re thinking about logic, edge cases, efficiency, what happens when the input isn’t what you expected.

A **developer** builds things. They take ownership of features, products, systems. They care about whether something actually works for the user, not just whether it compiles.

And a **software engineer** thinks in systems. They think about scale, failure, tradeoffs, maintainability, architecture, reliability, the humans using the system, and the humans who’ll have to maintain it later.

Now obviously these aren’t rigid boxes. Real careers don’t work that neatly.

But the progression matters because it points to something important:

**The farther you go in software, the less the job is about typing code, and the more it becomes about thinking.**

Thinking about systems. Thinking about failure. Thinking about tradeoffs. Thinking about what should be built in the first place.

And that’s why I think a lot of the AI conversation is off.

Because people keep acting like the essence of software engineering is code production.

I don’t think it is.

I think code is just the current medium through which the work gets expressed.

---

## The abstraction layer has always been rising

And this is the part that makes the current panic feel a little strange to me.

Because software has _always_ moved through abstraction.

At one point, programming meant writing machine code — raw binary. Then assembly came along and abstracted that. Then high-level languages abstracted assembly. Then frameworks abstracted repetitive implementation. Then cloud platforms abstracted infrastructure. Then no-code tools abstracted chunks of software assembly.

And now AI is abstracting portions of implementation itself.

That’s not a break from the history of software.

That _is_ the history of software.

Every major leap in software has made some lower-level work less central and pushed the important thinking higher up the stack.

When high-level languages arrived, people no longer had to think in machine instructions all day. When frameworks matured, you didn’t need to hand-roll every solved problem from scratch. When cloud platforms became normal, teams stopped buying servers and wiring infrastructure in the same way they used to.

Each layer removed friction from lower-level work.

But every time that happened, something else happened too:

**the bottleneck moved upward.**

Once implementation gets easier, the harder questions become more visible.

What should we build?

How should systems interact?

What happens when this fails?

What tradeoff are we making here?

How do we make this maintainable?

How do we align technical decisions with actual human needs?

The complexity never disappears. It just moves.

And I think software engineering has always been the discipline of navigating that complexity as it moves.

That’s why I don’t see AI coding tools as some total rupture in software history.

I see them as the next line in a story that’s been going on for decades.

---

## And this pattern isn’t unique to software

You can see versions of the same thing in other fields too.

Think about writing and publishing.

We moved from manual copying, to printing technology, to typewriters, to word processors, to modern digital publishing. Every step made producing text faster, cheaper, and more accessible.

But those tools didn’t eliminate the need for people who could actually think, write, edit, structure ideas, or communicate clearly.

What changed was the production process.

What became cheap changed. What became fast changed. What required human effort changed.

And I think AI is doing something similar to software development.

It’s making certain parts of implementation dramatically cheaper.

But making code cheaper to produce is not the same thing as eliminating the need for people who understand the problem, the system, and the tradeoffs.

---

## The no-code proof

We don’t even have to go far back to see this.

No-code tools have existed for years.

WordPress. Wix. Webflow. Bubble. Squarespace.

These tools let non-technical people build things that used to require a developer — websites, landing pages, internal tools, online stores, even full businesses in some cases.

Did they kill software development?

No.

They shifted it.

Developers stopped spending time hand-coding things that had already been solved and started spending more time on the problems those tools couldn’t solve well.

And good developers used those tools too when they were the right tool for the job.

If a developer builds a client’s marketing site in Webflow in a day instead of hand-coding the whole thing from scratch, that’s not some failure of engineering.

That’s good judgment.

That’s someone choosing the right abstraction for the problem.

And I think AI coding tools fit into that same pattern.

They’re a higher-level abstraction over parts of implementation.

A developer using AI to generate a boilerplate API or scaffold a component isn’t being replaced.

They’re doing what engineers have always done.

They’re using better tools and spending their energy where it matters more.

---

## So what does AI actually replace?

I think it’s important to be honest here.

AI _is_ replacing some things.

Or maybe a better way to say it is: it’s reducing the value of some kinds of work.

It’s very good at syntax. Very good at patterns. Very good at taking a clear instruction and expressing it in code.

It can write boilerplate. Scaffold components. Draft queries. Explain error messages. Generate tests. Refactor repetitive code. Give you a quick starting point for a feature.

And that matters.

Because a lot of developer work — especially early in your career, but honestly not only early in your career — can involve a lot of repetitive implementation.

A lot of turning already-clear instructions into predictable code.

So if your entire value is in the mechanical translation of a decision that has already been made into code that expresses it… yes, that work is under pressure.

I don’t think there’s any point pretending otherwise.

But I also think that’s exactly where the conversation gets misleading.

Because software engineering was never just the mechanical translation layer.

That was never the whole job.

---

## What software engineering actually looks like

One of the clearest examples of this for me came while I was designing a health information routing system for environments with unreliable internet connectivity.

And from the outside, someone could reduce that project to something very simple.

They could say, “Oh, you built a health service.”

But that misses almost everything that made the work difficult.

The hard part wasn’t writing endpoints.

The hard part was designing a system that could continue functioning even when the environment itself was unreliable.

Because in a lot of healthcare environments, especially in resource-constrained settings, you can’t assume stable internet. You can’t assume the central server is always reachable. You can’t assume bandwidth is good. You can’t assume infrastructure is reliable.

And the moment you accept that, the problem changes completely.

Now the question isn’t “how do I build this API?”

The question becomes:

**How do you design a distributed system that still works when the network itself can’t be trusted?**

That immediately pushes you into a completely different kind of work.

Now you’re thinking about offline persistence. Local message queues. Retry behavior. Audit logging. Duplicate delivery. Synchronization. Trust between nodes. Routing decisions. Interoperability between systems. Failure modes. Recovery.

You’re asking things like:

- Should routing decisions happen locally or centrally?
    
- What happens when a facility is offline for hours?
    
- How do you prevent duplicate message delivery?
    
- How do you preserve audit integrity?
    
- How do you establish trust between systems?
    
- How do you make sure messages don’t disappear during outages?
    

None of those are fundamentally coding problems.

They’re architecture problems.  
Reliability problems.  
Systems-design problems.  
Governance problems.  
Operational problems.

Even choices that look small from the outside stop being small.

For example, choosing a database isn’t just “which database do I like?”

It becomes a reliability decision.

Do I need strong transactional guarantees because messages can’t disappear?  
Do I need local persistence because connectivity is unstable?  
Do I need audit logs that survive outages and retries and resynchronization?

That’s what software engineering actually looks like in the real world.

Not just translating instructions into syntax.

But understanding the environment deeply enough to make good decisions under messy constraints.

And that’s the part I don’t think AI replaces.

At least not in the way people keep talking about.

---

## Because AI is strongest at the least interesting layer

AI is very good at the mechanical parts of implementation.

But it still doesn’t decide what to build.

It doesn’t sit with stakeholders who all want different things and figure out what the actual problem is.

It doesn’t understand why users are abandoning a flow unless a human frames the problem, interprets the context, and decides what matters.

It doesn’t weigh the tradeoff between a solution that ships in two weeks and one that stays maintainable for the next two years in the context of your team, your product, your constraints, and your business reality.

It doesn’t own the consequences of architectural decisions.

And that matters because systems don’t exist in a vacuum.

They exist inside business constraints, operational constraints, human constraints, political constraints, product constraints.

That’s where engineering judgment lives.

So when people say “AI can code, therefore software engineers are in trouble,” I think they’re collapsing the entire profession into the least interesting layer of it.

They’re treating software engineering as if it’s mostly about typing.

I don’t think it is.

I think typing was always just the visible part.

---

## Coding was a means, not the end

This is the part of the argument that matters most to me.

I don’t think software engineering exists because of coding.

I think coding exists because of software engineering.

We didn’t discover code and then wonder what to do with it.

We had problems to solve.

We wanted to automate things.  
Process information.  
Coordinate systems.  
Scale human capability.  
Build tools.  
Handle complexity.

Coding became the medium through which we expressed those solutions.

But the discipline itself — the practice of understanding human problems deeply enough to design systems that solve them reliably and maintainably — is bigger than the current medium.

Code is not the discipline.

It’s the current instrument.

And if one day software is built mostly through natural language, diagrams, visual tools, or something we haven’t even imagined yet, software engineering still won’t disappear.

The implementation medium will have changed.

The need for people who can think clearly about systems will not.

---

## So who should actually worry?

I think the honest answer is: not nobody.

If your entire value as a developer has been the ability to type code faster than average, and you’ve never really developed the habit of thinking about systems, tradeoffs, failure, architecture, users, maintainability — then yes, that specific kind of value is being automated.

But I don’t think that’s a eulogy for the profession.

I think it’s a push to inhabit the profession more fully.

Because the developers who are going to thrive in this environment are the ones who were already moving beyond raw implementation.

The ones asking better questions.  
The ones thinking in systems.  
The ones using code to express decisions, not confusing code for the decision itself.

And honestly, for people earlier in their careers, I don’t even think this is all bad news.

If anything, it might be an accelerant.

Because the path from junior developer to stronger engineer has always involved moving up levels of abstraction.

Learning how systems fit together.  
Learning how to debug.  
Learning how to reason about architecture.  
Learning how to understand tradeoffs instead of just shipping tasks.

AI can compress some of the lower-level implementation work.

And if you use it well, that can free up time and attention for the part that matters more.

---

## So is software development dead?

I don’t think so.

I think that question was always pointing in the wrong direction.

The better question is:

**What was software development really?**

If your answer is “typing code,” then AI looks like a threat to the whole profession.

But if your answer is “turning messy human problems into reliable systems under real-world constraints,” then AI looks different.

It looks like another abstraction layer.

Another tool.

Another shift upward.

And just like every major shift before it, it makes some lower-level work less central and makes higher-level thinking more valuable.

The hammer got better.

The architect became even more necessary.

And I think that’s what’s actually happening right now.

Not the death of software engineering.

Just the next version of it.


---
