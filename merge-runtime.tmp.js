const fs = require('fs');
const { execFileSync } = require('child_process');
const caret = String.fromCharCode(94); // avoid shell eating ^
const get = (rev, path) =>
  JSON.parse(execFileSync('git', ['show', `${rev}:${path}`], { encoding: 'utf8', maxBuffer: 1e8 }));

const headH = get('HEAD', 'server/data/history.json');
const stashH = get('stash@{0}', 'server/data/history.json');
const seen = new Set();
const hMerged = [...headH, ...stashH]
  .filter((e) => {
    if (seen.has(e.id)) return false;
    seen.add(e.id);
    return true;
  })
  .sort((a, b) => new Date(b.at) - new Date(a.at));
fs.writeFileSync('server/data/history.json', JSON.stringify(hMerged, null, 2));

const headP = get('HEAD', 'server/data/plays.json');
const stashP = get('stash@{0}', 'server/data/plays.json');
const key = (e) => `${e.trackId}|${e.userId}|${e.at}`;
const seen2 = new Set();
const pMerged = [...headP, ...stashP]
  .filter((e) => {
    const k = key(e);
    if (seen2.has(k)) return false;
    seen2.add(k);
    return true;
  })
  .sort((a, b) => new Date(b.at) - new Date(a.at));
fs.writeFileSync('server/data/plays.json', JSON.stringify(pMerged, null, 2));

console.log(`history merged: ${headH.length} + ${stashH.length} -> ${hMerged.length}`);
console.log(`plays merged: ${headP.length} + ${stashP.length} -> ${pMerged.length}`);
