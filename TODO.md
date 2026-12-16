# Launcher to-do

Ideas and features that are planned but not built yet. Newest at the top.

---

## Wild Cards ("Draw a card")

**Status:** Idea, saved for later. Don't build it yet. It's based on **CueCard**, which now exists but is still in
development. Wait until CueCard settles before borrowing anything from it.

**Goal:** help students get out of a creative rut on a project without changing what the assignment requires.

### How it works
- A new **tool button in the top tool row** of the floating window (next to Mix Tips, FX, Chords, and the rest)
  deals 2–3 cards. Like the other tools, it hides when the student uses Focus. Students can **lock** any card and **reroll** the rest.
- The AI writes the cards from the open project doc and its checklist (Launcher already reads both).
- Cards only shape **creative choices**: sounds, sources, feel, structure, a twist. They never remove, replace, or
  contradict a checklist item or requirement.
  - Example: if the doc requires two samples, a card can say *"make one of your samples from a sound in your backpack,"*
    not *"use only one sample."*
- Cards should be:
  - short (one sentence)
  - specific
  - school-appropriate
  - doable in the class's DAW (Logic or Soundtrap, whichever the doc names)
  - a little playful

### Button name
- Avoid "Stuck?" in the label. Students could read it as "I'm stuck on something technical," which is the AI helper's
  job. The name should say "creative idea," not "help." Something like "🃏 Wild Card" or "Draw a card"; pick the
  final wording when building.

### When it shows up
- The AI decides whether the project has enough creative wiggle room. If the doc is mostly step-by-step with little
  choice, the button is hidden.
- **Teacher override**, with a line anywhere in the doc:
  - `Wild Cards: off` always hides it.
  - `Wild Cards: on` always shows it.

### Teacher preview
- A way for me to open a doc and see a sample hand of cards plus the AI's on/off decision, so I can check its flavor
  and add an override line if needed.
- This doesn't need to be part of the app. It can be done in a Claude session and checked there before deploying:
  I give Claude a doc, Claude shows a sample hand and the on/off decision (and why), and I decide whether to add
  `Wild Cards: on` or `Wild Cards: off` to the doc.

### Look
- Match the **current Launcher look** (its colors and Cabin font). No separate dark/light, chalkboard, or whiteboard themes.
- Cards can still flip or deal in, CueCard-style, if it stays light on Chromebooks.

### Constraints
- No student data, and nothing saved anywhere.
- Lightweight for Chromebooks (keep the animations simple and cheap).
- Use Oxford commas in all UI text (e.g. "sounds, sources, and feel").

### Open questions to settle before building
- [ ] Once CueCard is finished: what should Wild Cards borrow from it (card wording style, deck ideas, the flip animation)?
- [ ] Final button name (see "Button name" above).

### Notes for whoever builds it (Claude)
- Reuse what's there: `detectDaw()` in `api/_lib/checklist.js` for Logic vs Soundtrap, the checklist parser, and the
  Gemini setup in `api/_lib/chat.js`. A new route (e.g. `api/wild-cards.js` + `api/_lib/wildcards.js`) would also need
  wiring into `server.ts`.
- The `Wild Cards: on/off` check should be plain code, not the AI, so the teacher override always works. Add tests in
  `tests/` for both `on` and `off`, and for a doc with neither line.
- The "enough wiggle room?" decision can come back in the same AI call that writes the cards, so it's one request.
- "Nothing saved" means locked cards live only in memory: closing the window clears them. No `localStorage` for this.
- Use CSS transforms for the flip/deal animation, and respect `prefers-reduced-motion`.
- The AI helper does **not** need to know which cards a student drew. Keep Wild Cards separate from the chat.
- Keep `index.html` and `public/index.html` in sync.
