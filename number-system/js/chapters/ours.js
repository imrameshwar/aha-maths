// Marks the words that are not the script's, so that a test can skip them and a Hindi speaker can read them.
//   const { tr, own, ours } = marker();   tr: English from the script, Hindi ours · own: both ours
export function marker() {
  const ours = [];
  const keep = kind => (en, hi) => { const p = [en, hi]; ours.push({ kind, pair: p }); return p; };
  return { tr: keep('hindi'), own: keep('both'), ours };
}
