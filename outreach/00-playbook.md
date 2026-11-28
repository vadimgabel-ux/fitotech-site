# M60 Outreach Engine — Playbook

A founder + Claude run this like a small sales org. Claude does sourcing, enrichment,
drafting (EN/DE/FR), ROI proposals and follow-up tracking; the founder approves every
outbound message and runs the in-kitchen demos. Human-in-the-loop on all sends — chefs
and F&B directors respond to authenticity, not mass mail.

## Positioning (read first)
Sell **freshness + a verifiable sustainability story + supply independence** — NOT cost
savings. The honest economics: the €899 purchase pays back in ~2.5–3 years; the €179/mo
subscription is *more expensive* than buying greens wholesale and is sold on convenience,
guaranteed quality, zero capex and the ESG/guest story. Never promise "break-even <12
months" or a per-plate revenue uplift. The on-page ROI calculator (/m60 → "Run Your Own
Numbers") shows the real math; use it, don't oversell it.

## Ideal Customer Profile — segment priority
1. **Hotels & hospitality groups (primary).** ESG/CSRD reporting mandate + F&B budget +
   space + guest-story value. €179/mo is a rounding error for them. Land here first.
   Landing page: `/m60-hotels`.
2. **Wellness / clinics / premium institutional catering (schools, museums, corporate).**
   Stable budgets, freshness/nutrition narrative, predictable demand suits subscription.
3. **Fine dining (aspirational, not volume).** High interest and great for ambassador
   credibility, but thin margins and they often want *premium specialty* varieties
   (shiso, sorrel) the M60 doesn't specialise in. Use for proof and word-of-mouth.

Geography first: **Luxembourg + Belgium** (close enough to drive a demo unit). Then FR/DE.

## The funnel and where Claude plugs in

| Stage | Founder | Claude (me) |
|---|---|---|
| 1. Source | approve target list | build/enrich the LU/BE list (`03-target-list.csv`) — segment, city, website, sustainability signal, outreach language |
| 2. Outreach | review + send from own inbox | draft per-prospect cold email + 2 follow-ups in the prospect's language, referencing their real menu/sustainability signal (`01-email-templates.md`) |
| 3. Demo | run the in-property demo | suggest demo dates around kitchen lulls; geo-cluster visits per trip |
| 4. Proposal | present | generate a per-venue ROI brief from the honest calculator math (`02-roi-proposal-template.md`) |
| 5. Convert | day-25 check-in | draft the conversion message with the venue's personalised ROI snapshot |
| 6. Nurture | — | track not-yet-ready leads, draft seasonal/menu-relevant follow-ups so 3–6 month hotel/group cycles don't go cold |
| 7. Retain | — | watch cartridge reorder cadence as a churn signal; draft save-calls; prompt auto-reorder upsell |

## Cadence (per prospect)
- Day 0: Email 1 (cold, personalised). Optional same-day LinkedIn connect.
- Day 4: Email 2 (no reply) — one new angle, soft CTA.
- Day 9: Email 3 — break-up / "worth 15 minutes?" + link to `/m60-hotels`.
- Reply → book a **free 30-day in-property/in-kitchen demo** (the #1 conversion lever).
- Demo day 25: ROI brief + conversion ask.
- No reply after Email 3 → nurture list, revisit in ~8–12 weeks with a seasonal hook.

## Channels (ranked for a tiny team)
1. Demo/trial-led direct selling (free 30-day in-kitchen placement) — highest conversion.
2. Founder-led direct outreach (this kit) → demo.
3. 2–3 chef ambassadors (free/discounted units + referral) for peer credibility.
4. Distributor/partner program for FR/DE reach (`/m60p`).
5. One trade show: **Horeca Expo Ghent** — start as visitor/startup pavilion, not a full stand.

## Lead flow & CRM (action needed)
Inbound from the site (`Order Now`, demo CTAs, ROI calculator) posts to `/api/order`
and currently arrives as **email** (Resend → i@fitotech.lu). The `data-order` tags route
context, e.g. `M60 Hotels — In-property demo request`, `M60 — Demo request (ROI calculator)`.

To close the loop into **crm.fitotech.lu**, I need to know what it runs (e.g. self-hosted
CRM name + whether it has an API/webhook). Once known, options:
- add a CRM push alongside the email in `src/lib/email.ts` / `src/pages/api/order.ts`, and/or
- log outbound + replies to the CRM so the funnel above lives in one place.
