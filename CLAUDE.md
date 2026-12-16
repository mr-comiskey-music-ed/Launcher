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
  Row 2 has the six tools in three soft color families: learn (teal: Shortcuts, Mix Tips, Glossary), make (clay: Chords,
  Patterns, BPM), and help (plum: Ask AI). Gold is for the Checklist only. Focus hides row 2; Checklist and Ask AI stay visible.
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

## Planned features (not built yet; full write-up and open questions in `TODO.md`)
- **Wild Cards ("Draw a card").** Based on CueCard, which exists but is still in development. On hold: don't
  borrow from CueCard or build this until he says so.
  - A new tool button in the top tool row (hides with Focus like the other tools) deals 2–3 AI-written cards from the open doc and its checklist. Students can lock
    cards and reroll the rest. Cards shape only creative choices (sounds, sources, feel, structure, a twist) and must never
    remove, replace, or contradict a requirement. One sentence each, specific, school-appropriate, doable in the doc's DAW,
    and a little playful.
  - The AI hides the button when a doc has little creative choice. A doc line `Wild Cards: off` or `Wild Cards: on`
    always overrides it (check that line in plain code, with tests).
  - Separate from the AI helper: the chat doesn't need to know which cards were drawn.
  - Don't put "Stuck?" in the button label: it reads as technical help, which is the AI helper's job.
  - Teacher preview happens in a Claude session, not in the app: he gives Claude a doc, and Claude shows a sample hand and
    the on/off decision with a reason, so he can decide whether to add an override line.
  - Look: match the current Launcher UI (no dark/light themes). Cards may flip or deal in, CueCard-style.
  - No student data, nothing saved (locked cards live in memory only), lightweight for Chromebooks, and Oxford commas in
    all UI text.

## Open follow-ups (as of December 2026)
- Check that the ✍️ Songwriting dropdown lists docs on the live site. If it says "unavailable," the Drive folder isn't shared as "Anyone with the link can view."
- Check the "Your ... must ...:" checklist rule on a real assignment doc (the mixing project: "Your final result must address these problems:").
- Google Classroom link preview may still show a globe instead of the rocket icon (Google caches icons for days or weeks). If it persists after a couple of weeks, look at whether anything blocks Google from fetching `/favicon.ico`.
