# Project Launcher (FloatDoc): notes for Claude

Mr. Comiskey's Project Launcher, live at https://launcher.mrcomiskey.com (Vercel, deploys from `main`).
Students (high school, on Chromebooks, via Google Classroom) pick an assignment Google Doc, and it opens in a
floating Document Picture-in-Picture window beside Logic Pro or Soundtrap. The window has the doc, a checklist pulled
from the doc, an AI helper, and music-tech tools (shortcuts, Mix Tips, FX library, chords, drum patterns, and more).

The owner vibecodes and has very little coding background. Explain changes in plain words. No student data may be
stored anywhere (no names, no backend storage). Browser-local storage in the student's own browser is fine.

## Where things live
- `index.html` and `public/index.html`: the whole app (one big file, HTML + CSS + JS). **Keep both copies in sync.**
  They differ on purpose in exactly one spot: the image lightbox (`window.open(imgSrc...)` vs the in-window lightbox).
- `api/*.js`: Vercel serverless routes. The logic is shared in `api/_lib/` and also used by `server.ts` (local dev),
  so update both when a route's response shape changes.
  - `get-docs` → `_lib/docs.js`: lists Google Docs in the Drive folders that fill the homepage dropdowns.
  - `fetch-checklist` → `_lib/checklist.js`: reads the doc's checkbox list; also `detectDaw()` (Logic vs Soundtrap).
  - `chat` → `_lib/chat.js`: Gemini helper; `buildSystemInstruction(daw)`, Logic-first, adapts for Soundtrap.
  - `download-midi`
  - `wild-cards` → `_lib/wildcards.js`: CueCards (CueCard's cards in the floating window; the code still says "Wild Cards").
    Reads the doc, checks the `CueCards:` line, picks a CueCard deck, and makes one Gemini call that decides whether the button shows and drops
    cards that would clash with a requirement. Cards come live from `cuecard.mrcomiskey.com/cards.json` (cached 10 minutes),
    with a built-in backup in `_lib/cuecard-cards.js` (refresh it with `node scripts/sync-cuecard-cards.mjs`; don't hand-edit).
- `src/` (React): mostly unused leftovers from the original AI Studio template; the real app is index.html.
- Icons: `public/favicon.ico`, `favicon-32.png`, `favicon-192.png`, `apple-touch-icon.png`, `icon.svg` (rocket-fader icon).
  Google Classroom needs these real files. It caches link icons for days or weeks.

## Homepage dropdowns (Drive folders, listed with an API key, so folders must be "Anyone with the link can view")
- 🎛 Sound Engineering: `SE_FOLDER_ID` `15pkshnr9luUQY9oZfpyxSZ4wI9oH4Bge` (has a built-in backup list)
- 🎹 Advanced Music Production: `AMP_FOLDER_ID` `1EvIPUXvf5PiSenapOKapb_N8QWUDuxMp` (has a built-in backup list)
- ✍️ Songwriting: `SW_FOLDER_ID` `1wDXQwNnc1TaBdg_wJDnKHNNNlydhtOdb` ("SW All Project Docs"). Also looks in subfolders
  (2 levels deep). No backup list: it shows "Songwriting projects unavailable" if Drive fails.
- Only Google Docs count (not Slides or PDFs). Links are always converted to `docs.google.com/document/d/<id>/view`.
- Claude's Google Drive connection is the owner's personal account, not CPS, so Claude usually can't see these folders.

## Behaviors worth knowing
- Checklist (the rules live in `parseChecklist` in `api/_lib/checklist.js`; tests in `tests/checklist.test.mjs`):
  - Put it at the bottom of the assignment doc. Launcher reads the doc's plain text, not its formatting.
  - **Where it starts:** a "Checklist" heading or a line ending in a colon that contains "checklist", OR a lead-in line that
    begins with "Your", contains "must", and ends with a colon (e.g. "Your final result must address these problems:").
    The short forms "Your Song must" and "Your Beat must include" also work without the colon. A normal sentence such as
    "Your project must be turned in on time." has no trailing colon, so it does not start a checklist.
  - **Where it ends:** at the next heading, or at the first blank line after at least one item. Blank lines before the first
    item are ignored. Several lead-ins in one doc are merged into one list.
  - **What counts as an item:** if any line has a real checkbox marker (☐ ☑ ☒ [ ] [x]), only marked lines count. Otherwise every
    line in the section counts, with bullets stripped. The lead-in line itself, "Checklist" lines, share-instruction lines,
    and Google's published-page footer are skipped. Duplicates are removed, and there is a cap of 100 items.
  - Checked items slide to the bottom in the floating window. The AI helper also sees the checklist and nudges when it's complete.
  - If you change these rules, add a test in `tests/checklist.test.mjs` for both a line that should trigger and one that shouldn't.
- Zoom (1x / 1.5x / 2x) uses CSS `zoom` on the doc iframe. Don't switch back to `transform: scale`, which made the
  Google Doc blurry on Chromebooks.
- Floating window layout (December 2026 design pass): row 1 has the gold Checklist button (shows "2/6"), Ask AI, Focus, Zoom, and Doc.
  Row 2 has the tools in three soft color families: learn (teal: Shortcuts, Mix Tips, Glossary), make (clay: Chords,
  Patterns, BPM, and CueCards when the doc gets them), and help (plum: Ask AI). Gold is for the Checklist only. Focus hides row 2; Checklist and Ask AI stay visible.
- The checklist panel sits BELOW the doc (never on top of it). Folding it shows one line with progress and the next step,
  and the fold is remembered. The Checklist button rings 3 times when the window opens, then stops.
- Esc closes the top window, chat, or picture; C opens the checklist and / opens the helper (when not typing).
  A one-time tip shows the first time the window opens (`floatdoc_seen_hint` in the browser).
- Error messages are plain language for students; technical details go to the browser console only.
- The AI is limited to audio and music-production topics, and it's told its Logic and Soundtrap knowledge may be out of date.

## Workflow
- Tests: `npm test` (node unit tests in `tests/`). Run them before pushing.
- Usually: branch → PR → Vercel preview → owner tries it → merge when he says so. Small, obvious fixes can go straight to `main` if he says so.
- He's wary of shipping while students are using the app; merging after class ends is preferred for bigger changes.

## Testing notes
- Only the unit tests in `tests/` are in the repo. The browser (Playwright) checks used in earlier sessions were throwaway
  scripts that stubbed `documentPictureInPicture` and mocked Google and Gemini. They were not saved, so write a new one if needed.
- Claude can't open the Vercel preview or live site from a cloud session, and has never seen the app run against a real
  Google Doc or real Gemini. The owner is the real tester. Say plainly what was and wasn't verified.

## CueCards (built December 2026 as "Wild Cards"; imported from CueCard, `mr-comiskey-music-ed/cuecard`)
- Students see it as **CueCards**. File names, the `/api/wild-cards` route, and code names (`wc`) keep the old name.
- A clay "make" tool button, 🃏 CueCards ("Cards" when even the short tool names don't fit on one line), at the end of the tool row. It stays hidden
  until `/api/wild-cards` says this doc gets cards, and it hides with Focus like the other tools.
- Deals 3 cards, each from a different category. Lock and Reroll on each card, plus "Reroll N cards", "Copy as text", and "Open CueCard ↗"
  (opens cuecard.mrcomiskey.com in a new tab with the same deck, cards, and locks, using CueCard's `?deck=&cards=&lock=` link).
  CueCard's "no quick repeats" rule is kept. The hand lives only in the window's memory: nothing is saved.
- **Deck:** a `CueCards: <deck name>` doc line, else the homepage list (AMP → Music Production, SW → Songwriting), else a
  guess from the doc's words. SE docs pick between Sound Engineering and Music Production by their words (`deckScores`),
  because SE also does beat projects (e.g. "Project #3: Drums & Loops" gets Music Production); a tie stays Sound Engineering. Any CueCard deck name works, including Project and the spirals.
- **Teacher override (plain code, tested):** `CueCards: off` always hides it (and skips the AI). `CueCards: on` or a deck
  name always shows it. `CueCard:`, `Cue Cards:`, and the older `Wild Cards:` work the same. A value that isn't on, off, or a deck name is ignored. If any line says off, off wins.
- **AI check:** one Gemini call per doc (CDN-cached 10 minutes, so a class shares it) decides show/hide and blocks clashing
  cards or whole categories. If the AI fails, the button stays hidden unless the doc says on (then cards are unfiltered).
  The AI helper chat doesn't know which cards were drawn. Why it was shown or hidden is logged to the window's console.
- Look: Launcher colors and Cabin, CueCard's paper cards, band colors, and metal pin, on CueCard's fabric photo tinted green
  (`public/wildcards/`). The deal flip respects reduced motion.
- Teacher preview still happens in a Claude session: give Claude a doc, and Claude shows a sample hand and the on/off call.

## Open follow-ups (as of December 2026)
- Check that the ✍️ Songwriting dropdown lists docs on the live site. If it says "unavailable," the Drive folder isn't shared as "Anyone with the link can view."
- Check the "Your ... must ...:" checklist rule on a real assignment doc (the mixing project: "Your final result must address these problems:").
- Google Classroom link preview may still show a globe instead of the rocket icon (Google caches icons for days or weeks). If it persists after a couple of weeks, look at whether anything blocks Google from fetching `/favicon.ico`.
