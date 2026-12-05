# DakiyBuilds — Social Media Themes & Anti-Repetition Guide

> **Two Pillars Only — Zero contractor ERP SaaS, zero demo/sandbox pitches, zero generic construction trivia.**
>
> - **Pillar 1 — Landlord & Client Build Companion (`dakiybuilds.app`):** Stages, milestone payment protection, red-flag site checklists.
> - **Pillar 2 — Free Structural & Material Calculator (`dakiybuilds.online`):** Concrete, rebar, blocks, mortar, drywall, excavation, and local price estimating.

---

## Automated 8-Theme Rotation (Built for 3–4 Posts/Day)

Automated runs via `runSocialPostCycle` rotate across **8 distinct sub-themes** using Least-Recently-Used selection, excluding the last 3 cycles' themes, deduplicating the last ~30 cycles from `social_posts`, scoring 10 scenario angles per theme, and running an automated similarity check + regeneration loop if a draft overlaps recent posts:

### Pillar 1 — Landlord & Client Companion (`dakiybuilds.app`)
1. **`landlord_pain_point`** *(Card: Blueprint)* — Real site financial mistakes (front-loading 60–70% mobilization, skipped soil tests, diaspora remote blindspots, unverified steel, concealed pipe coverups).
2. **`milestone_payment_guard`** *(Card: Bold)* — Keeping mobilization ≤ 20%, tying tranches strictly to inspected physical deliverables, logging scope variations upfront, retention snags.
3. **`stage_clarity`** *(Card: Blueprint)* — What happens in each build phase (Due Diligence → Foundation/DPC → Blockwork/Lintel/Roofing → MEP/Finishing) and why shortcuts hurt later.
4. **`site_inspection_red_flags`** *(Card: Site Inspection Check)* — Practical physical checks clients can verify themselves (cover blocks, sharp sand silt test, plumb lines, galvanized roof straps, 24hr pipe pressure test, bathroom floor slope bucket test, hollow tile tap test).
5. **`founder_story`** *(Card: Quote)* — Builder & ground-up project management perspective (`Abass Olanrewaju`) on why everyday building clients needed a free, zero-login companion.
6. **`client_mindset_myth`** *(Card: Bold)* — Busting common building myths ("My family referred the builder so we don't need written milestones", "Visiting every Saturday catches defects", "Lowest quote saves money").

### Pillar 2 — Free Structural & Material Calculator (`dakiybuilds.online`)
7. **`concrete_rebar_math`** *(Card: Check Your Numbers)* — Slab cement bag counts, Y10–Y20 rebar weights, column volumes, strip footings, realistic waste margins.
8. **`estimating_and_waste`** *(Card: Blueprint)* — CMU block & mortar counts, drywall sheets, excavation haulage swell, and catching inflated supplier quotes before paying.

---

## Manual Prompt Rules (3–4 Posts/Day Without Repeating)

When posting 3–4 times a day manually or via `buildInstagramPrompt`, `buildLinkedInPrompt`, `buildXPrompt`:

1. **Slot 1 (Morning):** `landlord_pain_point` OR `client_mindset_myth` → `dakiybuilds.app`
2. **Slot 2 (Midday):** `concrete_rebar_math` OR `estimating_and_waste` → `dakiybuilds.online`
3. **Slot 3 (Afternoon):** `site_inspection_red_flags` OR `stage_clarity` → `dakiybuilds.app`
4. **Slot 4 (Evening):** `milestone_payment_guard` OR `founder_story` → `dakiybuilds.app`

Never repeat the same opening sentence structure, scenario, or numeric example twice in the same week.

---

## Example Manual Prompts

### Instagram (Pillar 1 — Build Companion)
```
Generate an original Instagram carousel for DakiyBuilds.
Theme: site_inspection_red_flags (or stage_clarity / milestone_payment_guard)
Angle: [Pick one specific concrete site check, e.g., 24-hour pipe pressure test before tiling]
- Slide 1: Bold hook under 7 words (never reuse old hooks)
- Slides 2–4: What to check, why contractors skip it, and what to require before paying
- Slide 5: "Start your free build checklist at dakiybuilds.app (link in bio)"
- Caption: 80–130 words, plain English, max 6 hashtags (#Landlord #HomeOwner #BuildingTips #DakiyBuilds)
```

### LinkedIn (Founder-Led Storytelling)
```
Generate an original LinkedIn post from a builder & ground-up project manager perspective.
Theme: founder_story (or landlord_pain_point / milestone_payment_guard)
Angle: [Pick a specific moment on site you observed]
- Opening line: One concrete moment or blunt observation (no clichés)
- 3 short paragraphs: What goes wrong -> What protects the client -> Free link
- CTA: "Use the free Client Build Companion (no sign-up): dakiybuilds.app"
- 3–5 hashtags max: #Landlord #RealEstate #Construction #DakiyBuilds
```

### X / Twitter (Punchy Single or 4-Tweet Thread)
```
Single (≤ 230 chars): One sharp safeguard or material-check math tip + URL (dakiybuilds.app or dakiybuilds.online) + 1–2 hashtags.
Thread:
1/ Bold specific observation or mistake (end with 🧵)
2/ Why it costs clients money on site
3/ The exact checkpoint or formula to verify first
4/ "Free at dakiybuilds.app (or dakiybuilds.online) — no sign-up."
```
