# Poliklinika DaVinci: design package

Built for a real clinic: Poliklinika DaVinci, Rr. Dardania 202, Fushë Kosovë. Every fact on the site comes from their current site (davinci-ks.com): services, staff, prices, hours and contacts. Photos are their own. No AI imagery, so no disclosure line is needed.

**Pipeline decision.** There is no Higgsfield account, and the owner chose not to pay for AI video. The hero is a drawn, scroll-scrubbed SVG film built from the clinic's own logo geometry. It costs no credits, weighs a few KB, stays sharp on any screen, and has no AI anatomy to break. Because there is no video file, the Blob fetch, seek gating and loading ring don't apply. The rAF lerp that rests, delta-gated writes, band pacing, the legibility system and the reduced-motion static hero all still apply. Phones get the drawn journey too, with its own layout, because it weighs almost nothing. The only static-hero gate is reduced motion.

## 1. Brand premise

**Ekuilibër (balance).** The DaVinci logo is an abstract Vitruvian Man: a head, raised arms, outstretched arms and legs. Leonardo drew it around 1490 as the human body in perfect proportion. The site teaches one idea: Leonardo drew the body in balance, and DaVinci keeps yours that way. Every section serves it. The hero draws the Vitruvian construction (circle, square, proportion ticks), and the limbs converge from two poses into one balanced figure, which becomes the logo. The circle-and-square geometry returns across the page as the signature line motif.

Patients' real pains in Kosovo (research): queueing for a number at dawn, waiting lists, and the cost of checkups and tests. DaVinci answers each one: open every day 07:00 to 23:00, prices published, and labs, CT and pharmacy under one roof.

## 2. Palette (from the logo and the clinic's own interiors)

```css
:root{
  --canvas:#f1f6f5;      /* clinic white walls, tinted toward the teal */
  --panel:#fbfdfc;       /* cards */
  --ink:#0c2b30;         /* text primary */
  --text-secondary:#46605f;
  --teal:#20878e;        /* the logo teal, large type and fills */
  --teal-deep:#126a70;   /* CTA background, small teal text (passes 4.5:1) */
  --night:#061f23;       /* hero and diagnostics sections */
  --mint:#49b7b1;        /* accent at whisper level: lines, glows */
  --pulse:#ff7a59;       /* rare: the live "open now" dot only */
}
```

## 3. Type

- Display: **Bricolage Grotesque** 600 and 700 (warm, characterful, full Albanian glyphs ë ç).
- Body: **Figtree** 400, 500 and 600.
- Mono: **JetBrains Mono** 500 for labels, prices and readouts, so prices read like a lab printout.

## 4. Band map (hero is 300vh on desktop and 260vh on phones; shortened at the owner's request)

On arrival, the construction (circle, square, axes, ticks and two ghost poses) draws itself in about 2 seconds, so the first screen is complete before any scrolling. Scroll then assembles the figure, drops the head, blooms the teal disk with two ripple rings, and settles into a slow breathing pulse.

| Band | Range (starting point) | Drawing moment | Copy (verbatim) | Entrance |
|---|---|---|---|---|
| 1 | 0.00 to 0.31 | construction complete, ghost poses spread | kicker "Poliklinika DaVinci · Fushë Kosovë" / "Cili është kuptimi i jetës, nëse nuk kemi trup të shëndetshëm?" / cue "Rrëshqit poshtë" | blur-to-sharp, settled on load |
| 2 | 0.33 to 0.66 | poses converge, figure fills, head lands | kicker "Rreth vitit 1490" / "Leonardo e vizatoi trupin në ekuilibër." / "Ne kujdesemi që i yti ta ruajë atë ekuilibër." | halves meeting (limbs converging) |
| 3 | 0.68 to 1.00 | disk blooms, ripples, settled logo | "Duart që përkujdesen për mirëqenien tënde." / "20 shërbime, laborator, CT dhe farmaci. Hapur çdo ditë, 07:00 deri 23:00." / CTA "Cakto terminin" + "049 607 040" | word-by-word rise, staged settle |

Flick test at this length: bands 1 and 2 hold for 4 normal flicks and band 3 for 7. None can be skipped at 360px steps. That's a deliberate trade for a shorter hero.

## 5. Static hero (reduced motion)

The settled composition (logo on the teal disk inside the drawn construction). Headline: "Duart që përkujdesen për mirëqenien tënde." Subline: "Hapur çdo ditë, nga 07:00 deri në 23:00. Edhe të dielën." CTAs as band 5.

## 6. Below the fold (one CTA: #termini)

1. **Pse DaVinci.** "Pa radhë që në agim. Pa vrap nga një adresë te tjetra." Three points: hours, public prices, one building. Counters: 20 shërbime, 18 specialistë, 374 çmime publike, 16 orë në ditë.
2. **Shërbimet.** "Një mjek për çdo pjesë të trupit." 20 services in three groups, expandable rows with the clinic's own descriptions.
3. **Diagnostika** (night section). "Të shohim qartë, që të vendosim saktë." CT, DEXA, RTG, Ortopan 3D, Ultrazë 5D over their CT photo; a slow scan line is the living element.
4. **Laboratori.** "Nga gjaku te përgjigjja, në katër hapa." Their four steps with a self-drawing connector, plus the four analysis families.
5. **Interactive moment: Çmimorja.** "Sa kushton? Shkruaje dhe shiko." Live, accent-insensitive search over all 374 prices with category chips and quick picks. Price 0 shows "Pyet në recepcion". Transparency is performed, not claimed.
6. **Mjekët.** "Njerëzit pas çdo diagnoze." 18 specialists, duotone teal portraits that bloom to color on hover.
7. **Familja dhe farmacia.** Pediatrics photo with their line "Fëmijët na mësojnë se shërimi fillon me një buzëqeshje." Pharmacy photo, and home visits at 15 € in town and 20 € outside it.
8. **Pacientët.** Their five real reviews, verbatim, in their own dialect.
9. **Pyetje.** Six answers to real objections (appointment, cost, home visits, weekends, location, tests in one visit).
10. **#termini.** Booking form: name, phone, service, preferred day, note. Handling: a **mailto** to davincipoliklinika@gmail.com, built from the fields, with honest microcopy that it opens the visitor's email app. A phone call is the equal alternative. A live open-now status uses Kosovo time.
11. **Footer.** Logo, slogan, nav, contacts, hours, Facebook, Instagram, LinkedIn.

## 7. Vector layer

- The hero construction: circle, square, proportion ticks, axes and ghost limbs, all drawn by hand from the logo paths.
- Section dividers: a Vitruvian arc and tick ruler that draw themselves on entry.
- Lab connector line drawing through the four steps.
- Logo bars reused as bullets.
- A fixed background environment: one huge faint circle and square that drift and rotate over 90 seconds, plus grain.
- Reduced motion: every line shown drawn, all drives stopped.

## 8. Engineering list

rAF lerp normalized with dt that rests when converged and when off-screen; delta-gated DOM writes (`--k` at 0.008, opacity cached); smoothstep band ramps with the flick test; legibility scrims behind every band over the drawing; live reduced-motion gate in CSS and JS with pin and unpin; complete without JS (no-JS shows the static hero and all content); semantic landmarks, a skip link, focus-visible, 44px touch targets; `overflow-x: clip` on html and body; staggered entrances with retired delays; body.paused on hidden tabs; og tags marked `<!-- DEPLOY STEP -->`.

## 9. Copy gate

Every line above ships verbatim. Before anyone sees it, the page must pass: zero em dashes, zero stock words (leverage, seamless, empower, unlock, robust, actionable, data-driven, solutions), and the sweep for AI tells. Reviews stay exactly as the patients wrote them.
