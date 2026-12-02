1. Analytics — you're flying blind

This is the gap I'd close first. The page's entire purpose is turning visitors into WhatsApp conversations, and there is currently no measurement of that at all. No idea how many people arrive, how far they scroll, or — critically — how many tap a CTA and whether they came from the hero, the nav, or the contact section.

Without it, every future decision about this site is guesswork. You've been making good calls on instinct all session (the mobile hero length, dropping the fluid field), but instinct plus data beats instinct.

What I'd use: Plausible or Umami — roughly 1–2 KB, cookieless, no consent banner needed. Then track the conversion event specifically: WhatsApp clicks tagged by source, so you learn whether the hero CTA or the contact section is doing the work. That's ~20 lines in lib/whatsapp.ts and the button component.

2. One real case study

Your strongest content lever. The Savior Children Foundationuine outcome — "before the site the home relied on word ofmouth… now findable and credible" — compressed into three lines on a card. Expanded into a page with the problem, what you decided and why, and what changed, it becomes the single most persuasive thing on the

It also fixes the current thinness: two projects, one of wh

One consequence worth knowing: a second route means this st which changes the experimental.inlineCss calculus Idocumented in next.config.ts. That flag pays off for first-time visitors and costs returning ones; once people navigate between pages, a shared
cached stylesheet wins. I'd re-measure and probably turn it

3. A pricing signal

Right now the FAQ deliberately declines to give numbers — Idefensible. But it means every visitor must contact you justto learn whether they can afford you. That filters out qualified leads who assume you're expensive, and wastes your time on ones who can't pay.

A "projects typically start from X" line, or three engagement shapes with floors, pre-qualifies hard. This is a business call, not a design one — but
agencies that publish ranges generally report better-qualifd calls.

4. A branded 404

Verified: you're serving Next.js's default. /does-not-existge could not be found." with no nav, no branding, no wayback. Any mistyped or stale link dead-ends there. This is 30 minutes of work and it's the cheapest item on the list.

5. Availability and response time

Two short lines near the contact section: "Currently taking projects from [month]" and "We usually reply within a few hours." For a WhatsApp-first
business this measurably reduces hesitation — the unspoken y answer?"

6. A privacy policy

Currently absent. Not urgent while nothing is collected — bment you add analytics, and its absence is a small negativesignal to any enterprise client doing due diligence.