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
- Checklist: the doc's checklist goes at the bottom of the doc. Checked items slide to the bottom.
  It starts at a "Checklist" heading, or at a line that begins with "Your", contains "must", and ends with a colon
  (e.g. "Your final result must address these problems:"). Short forms like "Your Song must" work without the colon.
  It ends at the next heading or the first blank line. Rules live in `parseChecklist` in `api/_lib/checklist.js`.
- Zoom (1x / 1.5x / 2x) uses CSS `zoom` on the doc iframe. Don't switch back to `transform: scale`, which made the
  Google Doc blurry on Chromebooks.
- Focus / Tools button hides the tool row; the gold Checklist button always stays visible.
- The AI is limited to audio and music-production topics, and it's told its Logic and Soundtrap knowledge may be out of date.

## Workflow
- Tests: `npm test` (node unit tests in `tests/`). Run them before pushing.
- Usually: branch → PR → Vercel preview → owner tries it → merge when he says so. Small, obvious fixes can go straight to `main` if he says so.
- He's wary of shipping while students are using the app; merging after class ends is preferred for bigger changes.
