// Refreshes Launcher's built-in copy of the CueCard decks (api/_lib/cuecard-cards.js).
//
// Launcher normally reads the cards live from https://cuecard.mrcomiskey.com/cards.json, so card edits made in
// CueCard show up in Wild Cards on their own. The built-in copy is only the backup for when CueCard can't be reached.
// Run this now and then to keep the backup fresh:
//
//   node scripts/sync-cuecard-cards.mjs                       (downloads from the live CueCard site)
//   node scripts/sync-cuecard-cards.mjs ../cuecard/cards.json  (or copies from a local CueCard folder)
import fs from 'node:fs';
import { checkCardsData } from '../api/_lib/wildcards.js';

const src = process.argv[2];
let data;
if (src) {
  data = JSON.parse(fs.readFileSync(src, 'utf8'));
} else {
  const res = await fetch('https://cuecard.mrcomiskey.com/cards.json');
  if (!res.ok) throw new Error(`CueCard answered ${res.status}`);
  data = await res.json();
}
const problem = checkCardsData(data);
if (problem) throw new Error(`These cards don't look right: ${problem}`);

const out = `// Built-in backup copy of CueCard's cards.json (https://github.com/mr-comiskey-music-ed/cuecard).
// Don't edit cards here: edit them in CueCard, then run  node scripts/sync-cuecard-cards.mjs
// Copied on ${new Date().toISOString().slice(0, 10)}.
export default ${JSON.stringify(data, null, 2)};
`;
fs.writeFileSync(new URL('../api/_lib/cuecard-cards.js', import.meta.url), out);
console.log('Updated api/_lib/cuecard-cards.js');
