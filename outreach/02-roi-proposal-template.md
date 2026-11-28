# M60 Per-Venue ROI Brief — Template & Generator

A one-page brief to hand a prospect after a demo (or attach to Email 2/3). It uses the same
**honest** math as the on-page calculator (`/m60` → "Run Your Own Numbers"). Never inflate.

## Inputs (ask the venue, or estimate and label as estimate)
- `modules` — how many M60 modules (1–5; a 5-stack column is one floor tile)
- `variety` — radish / mixed / pea (yield per module per month 2.0 / 1.5 / 0.9 kg; cartridges per module per month 8 / 7 / 6)
- `price_per_kg` — what they pay now for microgreens (€/kg; foodservice wholesale ≈ €65–85 for 100 g packs, €90–120 for 25–30 g packs of single varieties, winter spikes higher)
- `waste_pct` — their monthly spoilage of fresh greens (realistic 10–20%; don't assume 35%)
- `segment` — hotel / fine_dining / wellness / institutional

## Formulas (identical to the live calculator)
```
need_kg          = modules × yield[variety]                           # 2.0 / 1.5 / 0.9 kg per module
carts            = modules × carts[variety]                           # 8 / 7 / 6 cartridges per module
wholesale_spend  = need_kg / (1 − waste_pct/100) × price_per_kg      # €/month buying in
electricity      = modules × 4                                       # €/month (~18 W/module)
m60_running      = carts × 10 + electricity                          # purchase model €/month (€10/cartridge)
monthly_diff     = wholesale_spend − m60_running                     # +ve ⇒ M60 cheaper to run
hardware         = (modules == 5) ? 3999 : modules × 899             # one-time, € (column = bundle)
payback_months   = (monthly_diff > 0) ? hardware / monthly_diff : —  # else: no running-cost saving
nocapex          = carts × 15 + electricity                          # no-investment plan €/month (€15/cartridge, €0 upfront)
nc_vs_wholesale  = nocapex − wholesale_spend                         # +ve ⇒ costs more than buying in
```
Round to whole euros. If `monthly_diff ≤ 0`, say so plainly: the value is freshness/ESG, not price.

## Brief structure (fill and send)

**For: {{venue}}, {{city}} — prepared by Fitotech**

**1. Your starting point**
You currently buy ~{{need_kg}} kg of microgreens a month at ~€{{price_per_kg}}/kg with ~{{waste_pct}}%
spoilage — about **€{{wholesale_spend}}/month**, dependent on supplier schedules and winter price spikes.

**2. Purchase model — the honest numbers**
- M60 running cost (cartridges + electricity): **€{{m60_running}}/month**
- Difference vs buying in: **{{cheaper_or_higher}} by €{{abs_monthly_diff}}/month**
- Hardware ({{modules}} module(s), €{{hardware}}) pays back in **~{{payback}}** — then runs cheaper than buying in.
  *(If no saving at your inputs: the case here is freshness and sustainability, not price.)*

**3. No-investment plan — nothing upfront**
- €0 upfront: the module stays Fitotech's and stands in your kitchen; you pay €15 per cartridge, minimum 18 per quarter per module, billed quarterly in advance; 12 months, then monthly.
- At your usage that is **€{{nocapex}}/month**, €{{nc_diff}}/month {{more_or_less}} than buying in — the same greens, module and installation included, no purchase decision. For a hotel F&B budget it is a rounding error.

**4. The real return (both models)**
- **30-minute harvest-to-plate freshness** no delivery can match.
- **Verifiable on-site production data** for CSRD / local-sourcing reporting *(emphasise for hotels & institutional)*.
- **Supply independence** — flat-packed cartridges, no cold chain, no seasonal price spikes.
- **A living guest story** *(emphasise for hotels & fine dining)*.

**5. Recommended next step**
A **free 14-day in-property demo**: we install {{recommended_config}}, train your team, and
return with your real per-portion numbers. No commitment.

---

## Generator prompt (give this to Claude)
> "Generate an M60 ROI brief for **{{venue}} in {{city}}** (segment: {{segment}}).
> Inputs: modules={{n}}, variety={{radish|mixed|pea}}, price_per_kg={{€}}, waste_pct={{%}}. Known facts: {{paste menu/
> sustainability signal/any context}}. Use `02-roi-proposal-template.md` math, keep it
> honest, lead with the value points that fit a {{segment}}, and write it in {{language}}."

Claude returns the filled one-pager. Founder reviews, then sends or hands over at the demo.
