# Craft: structure, pacing, shots, style

Distilled from studying a well-made 61-second code-made reel (a "7 tools" listicle) frame by frame, plus
general motion design practice. Use it to make decisions in the storyboard step.

## Contents
1. Structure templates
2. Pacing numbers
3. The persistent frame
4. Shot vocabulary (name one per beat)
5. Motion rules
6. Style direction and presets
7. Pre-render checklist

## 1. Structure templates

**Listicle / "N things" (social)** — the reference video's shape:

| Part | Length | What happens |
|---|---|---|
| Hook: the problem | 0–5 s | Show the pain, literally. (The quoted lazy prompt, then three identical grey cards stacking up, then a red "SAME LOOK" stamp.) |
| Promise | 2–3 s | One huge number + three-word label ("7 / FREE GITHUB REPOS"), then a preview row of all N icons popping in one by one. |
| Items ×N | 5–8 s each | Same layout every time: index number, icon, name, source line, then a mini-demo unique to that item. |
| CTA | 3–5 s | Action in two words ("save this"), secondary line, recap row of all N icons, handle/logo held alone for the final 2 s. |

**Explainer:** question → why it's confusing → the mechanism built up piece by piece on one persistent
diagram → the answer restated → what to do next.

**Product promo:** the problem in the user's words → product reveal → 3 features, each shown working on a
real screenshot → proof (number, logo wall, quote) → name + CTA.

**Launch teaser (≤15 s):** one intriguing detail → faster cuts of 3–4 details → name/date slam → hold.

**Data story:** the surprising number first → where it comes from (chart builds) → comparison → implication.

## 2. Pacing numbers

- Speech runs ~2.5–3 words/second. 150 words ≈ 60 s. Write the script to the time, not the reverse.
- First visual change within 0.5 s; the hook's point lands by 3 s. Something new enters at least every 1–1.5 s.
- An item/scene is 5–8 s. Under 4 s can't be read; over 9 s without a new idea drags.
- Entrances 0.3–0.6 s. Stagger siblings 0.06–0.15 s apart. Exits faster than entrances (0.2–0.3 s).
- Words on screen stay at least `0.3 s × word count`, and at least 1 s after the VO finishes saying them.
- Hold the final frame 1.5–2 s with nothing moving.
- The element appears **as the voice says the word**, not before the sentence starts. Reveal order follows
  speech order: number → icon → name → source → demo.

## 3. The persistent frame

Things that stay put across scenes make a sequence feel like one film and let viewers orient instantly:

- **Fixed layout slots.** Index, icon, title, subtitle and demo area sit at the same coordinates in every item
  scene. Only the content changes. This is why a 7-item video reads easily at speed.
- **Progress indicator.** A row of N dots, filled up to the current item. Tiny, always there.
- **Signature / watermark.** Small logo + handle, low contrast, in a corner; it can drift between two positions
  so it never sits under a demo. It becomes the hero in the final scene.
- **One accent color.** Black/near-black ground, white for names, grey for secondary, and a single accent
  (the reference used a hot orange with a soft glow) reserved for: the index number, the active state, and
  the one thing per demo you want the eye on. A second or third hue appears only as data (e.g. three
  category chips), never as decoration.

Keep content inside the safe area: on 9:16, leave ~8% top, ~18% bottom and ~6% sides free of anything
essential, because platform UI covers them.

## 4. Shot vocabulary

Give every beat one of these names in the storyboard (or invent a name — the point is to commit to a
specific move). Each is a few lines of CSS/JS in the built-in engine.

**Text and numbers**
- *Count-up hero* — a big number rolls from ~0 to its value in ~1 s, small caps label under it.
- *Type-on prompt* — text typed into a terminal/chat box with a block cursor, then a green check. For "you just ask for it".
- *Stamp* — a rotated, outlined label slams in at 130% scale and settles. For verdicts ("SAME LOOK", "SOLD OUT").
- *Two-tone slam* — two words, one in accent, one white, entering on consecutive beats.
- *Kinetic line* — a sentence appearing word by word in sync with VO, key word in accent.
- *Chip stack* — pill tags with icon + word popping in one per spoken example.

**Quantity and structure**
- *Grid fill* — N small cells lighting up in reading order while a counter climbs. For "99 of something".
- *Card grid + pick* — a 3×3 of small cards builds, all dim except one that gets an accent border and glow. For "choose one from a library".
- *Clone stack* — identical cards stacking to show sameness or repetition.
- *Icon roll-call* — a row of icons popping in left to right; reuse it in the CTA as a recap.

**Relationships and process**
- *Connector* — two labelled nodes, a line drawing between them with a small tag on the line. For "A talks to B".
- *Layer peel* — stacked isometric planes separating with labels on leader lines; the top one fills with accent.
- *Step rail* — a horizontal timeline with markers dropping onto it.
- *Before/after wipe* — a vertical line sweeps across, replacing one state with the other.

**Data**
- *Line draw* — a chart line drawing left to right with a dot riding its tip and a value label at the end.
- *Bar pulse* — bars growing from a baseline; the significant ones are accent and glow.
- *Equation build* — terms appearing one at a time, the result in accent.

**Space and physics**
- *Drop and settle* — objects fall onto a labelled ground bar, bounce and rest. For weight, arrival, physicality.
- *Push-in* — the whole scene scales 100→106% slowly across its duration; gives static layouts life.
- *Parallax drift* — foreground and background move at different speeds.

**Transitions** (pick one or two for the whole film, not a new one each cut)
- *Hard cut on the beat* (default, strongest), *index flip* (the big number changes and everything below
  rebuilds), *wipe*, *zoom-through*, *match cut* (an element stays put and becomes part of the next scene).

## 5. Motion rules

- Ease out for entrances (`cubic-bezier(.2,.8,.2,1)`), ease in for exits. Linear only for continuous things
  (progress, drifting, counters' underlying time).
- Things arrive from somewhere: 20–40 px of travel plus opacity beats opacity alone. A fade with no
  movement is the signature of the flat look.
- One overshoot per scene at most (pop/stamp). If everything bounces, nothing does.
- Stagger groups; never bring a grid in all at once.
- Animate the property that carries meaning: a number counts, a line draws, a bar grows, a border lights up.
- Give long holds a slow push-in or a subtle idle loop so the frame is never frozen until the final hold.

## 6. Style direction

Write the style as one line before coding, covering five decisions:

> **Ground** (color/texture) · **Type** (family + how it's set) · **Accent** (one color + how it glows/prints)
> · **Shape language** (radius, borders, fills) · **Motion character** (snappy / heavy / floaty / mechanical)

Presets to start from (adapt, and prefer the user's brand when given):

| Name | Ground | Type | Accent | Shapes | Motion |
|---|---|---|---|---|---|
| **Terminal Noir** (the reference) | pure black | bold monospace, small-caps labels | hot orange with soft glow | hairline-bordered dark cards, 8 px radius | snappy, staggered, typed text |
| **Editorial Paper** | warm off-white with grain | high-contrast serif headlines, grotesk captions | ink red | rules, no cards, generous margins | slow wipes, masked reveals |
| **Swiss Grid** | white or signal color | tight grotesk, huge sizes, flush left | black + one primary | hard rectangles, visible grid | fast slides on axis, no bounce |
| **Blueprint** | deep navy, faint grid | condensed sans + mono annotations | cyan line | outlines only, leader lines, dimensions | lines draw, labels tick in |
| **Soft Product** | light gradient | rounded geometric sans | brand color | large radius, soft shadows, glass | gentle springs, floaty parallax |
| **Neon Arcade** | near-black with scanlines | pixel or chunky display | magenta + cyan (as a pair) | pixel edges, CRT glow | steppy, frame-held, shakes on hits |
| **Brutalist Poster** | flat saturated color | ultra-bold condensed, overlapping | black | huge type as shape, cropped edges | hard cuts, slams, no easing frills |
| **Chalk Lesson** | dark slate | handwritten + clean math | yellow chalk | hand-drawn strokes | strokes draw on, things get circled |

A style is real when it constrains you: if any layout or animation would fit equally well in a different
style, the style isn't doing anything yet. For a richer ready-made library of looks, see lemo-opuscar in
`toolkit.md`.

Type sizes for 1080-wide vertical video (scale ×1.78 for 1920-wide): hero numbers 200–320 px, titles
64–96 px, body 40–52 px, labels/captions 26–34 px. Nothing essential under 26 px — it is watched on a phone.

## 7. Pre-render checklist

- Can the message be understood with the sound off? With eyes closed (if there's VO)?
- Does every beat have a named shot and a visual proof, not just words?
- Is there exactly one accent color, used for meaning?
- Do repeated scenes share fixed slots, with a progress indicator?
- Does each reveal coincide with its spoken word; do cuts sit on beats if there's music?
- Is all essential content inside the safe area and ≥ 26 px?
- Does the film end on a clean held frame with the CTA and brand?
