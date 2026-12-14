# Launcher to-do

Ideas and features that are planned but not built yet. Newest at the top.

---

## "Stuck? Draw a card" (Wild Cards)

**Status:** Idea, saved for later. Don't build it yet. It depends on another app that isn't built yet, so wait until we
know what this feature should reference.

**Goal:** help students get out of a creative rut on a project without changing what the assignment requires.

### How it works
- A **"Stuck? Draw a card"** button in the floating window deals 2–3 cards. Students can **lock** any card and **reroll** the rest.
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
- Match **CueCard**: Barlow font, and cards that flip or deal in.
- Chalkboard look in dark mode, whiteboard look in light mode.

### Constraints
- No student data, and nothing saved anywhere.
- Lightweight for Chromebooks (keep the animations simple and cheap).
- Use Oxford commas in all UI text (e.g. "sounds, sources, and feel").

### Open questions to settle before building
- [ ] Is CueCard the app this is based on? What should Wild Cards reference from it besides the look?
- [ ] Launcher uses the Cabin font everywhere else. Should Barlow be used only on the cards, or for the whole
      Wild Cards panel?
- [ ] Launcher doesn't follow the computer's dark/light setting today. What should pick chalkboard vs whiteboard:
      the Chromebook's own setting, or a toggle?
- [ ] Where does the button sit? (The Focus / Tools button hides the tool row; should Wild Cards hide with it, or stay
      visible like the gold Checklist button?)
- [ ] Should the AI helper know which cards the student drew, so it can help with them?

### Notes for whoever builds it (Claude)
- Reuse what's there: `detectDaw()` in `api/_lib/checklist.js` for Logic vs Soundtrap, the checklist parser, and the
  Gemini setup in `api/_lib/chat.js`. A new route (e.g. `api/wild-cards.js` + `api/_lib/wildcards.js`) would also need
  wiring into `server.ts`.
- The `Wild Cards: on/off` check should be plain code, not the AI, so the teacher override always works. Add tests in
  `tests/` for both `on` and `off`, and for a doc with neither line.
- The "enough wiggle room?" decision can come back in the same AI call that writes the cards, so it's one request.
- "Nothing saved" means locked cards live only in memory: closing the window clears them. No `localStorage` for this.
- Use CSS transforms for the flip/deal animation, and respect `prefers-reduced-motion`.
- Keep `index.html` and `public/index.html` in sync.
