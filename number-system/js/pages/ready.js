// What a learner can open today. A new chapter, game or page: add it here and it appears on the map, the doors and the family page.
// (test/pages.test.mjs checks that this list and the pages agree.)
export const READY = { chapters: [1, 2], games: ['cage', 'goat', 'gap', 'loader'], pages: [] };             // pages: 'practice', 'daily', 'shop'
export const chapterReady = n => READY.chapters.includes(n), gameReady = id => READY.games.includes(id), pageReady = id => READY.pages.includes(id);
// The nine games of world.md, section 5, with their chapter and the level behind the puzzle door.
export const GAMES = { loader: [1, 'Night Loader', 'रात की लदाई'], cage: [2, 'The Cage', 'पिंजरा'], stride: [3, 'Stride', 'क़दम'], goat: [4, 'Goat Bridge', 'बकरी का पुल'], lens: [5, 'Lens Cutter', 'लेंस की कटाई'],
  dive: [6, 'Tenth Dive', 'दसवाँ गोता'], drop: [7, 'Last Drop', 'आख़िरी बूँद'], gap: [8, 'The Gap Game', 'बीच का खेल'], thread: [9, 'Thread & Squeeze', 'धागा और शिकंजा'] };
export const HARD = [['cage', 4, 'cage-door'], ['goat', 2, 'goat-door'], ['thread', 9, 'thread-9']];
const p = (d, x = '') => `<path d="${d}" ${x}/>`, svg = s => `<svg class="gart" viewBox="0 0 64 64" aria-hidden="true">${s}</svg>`, F = 'class="f"', A = 'class="a"';
export const gameArt = { loader: svg(p('M12 40h40v14H12z', F) + p('M18 26h28v14H18zM25 12h14v14H25z', F) + p('M32 40v14M32 26v14')),
  cage: svg(p('M32 6v12M18 18h28v32H18zM25 18v32M32 18v32M39 18v32') + p('M10 14c5 0 7 4 7 7s-3 8-7 8-7-5-7-8 2-7 7-7zM10 29v9', A) + p('M50 40h11v11H50z', F)), stride: svg(p('M4 46h56M12 46V38M28 46V38M44 46V38M60 46V38') + p('M12 34c4-12 12-12 16 0 4-12 12-12 16 0', A)),
  goat: svg(p('M2 44h20v18H2zM42 44h20v18H42z', F) + p('M20 44h24', A) + p('M21 42V30h15v12M26 42v-5M31 42v-5M21 30l-4 3M36 31l3-9 8 1 1 4-7 1-3 6', F) + p('M40 22c-1-5-4-7-8-7M43 22c0-4-2-7-5-9M44 28v4')), lens: svg(p('M14 18 34 10l18 8v26l-20 10-18-10zM14 18l18 8 20-8M32 26v28', F) + p('M23 14v26M42 22v26', A)),
  dive: svg(p('M4 14h56M10 14v-6M22 14v-6M34 14v-6M46 14v-6M58 14v-6') + p('M34 14 8 44M46 14l12 30', A) + p('M4 44h56M10 44v-6M22 44v-6M34 44v-6M46 44v-6M58 44v-6')), drop: svg(p('M8 26h14v28H8zM32 26h24v28H32z') + p('M8 42h14v12H8zM32 42h24v12H32z', F) + p('M20 4c4 6 6 8 6 11a6 6 0 0 1-12 0c0-3 2-5 6-11z', A)),
  gap: svg(p('M4 52h56M14 52V18l12 6-12 6M50 52V18l12 6-12 6') + p('M32 52V28l10 5-10 5', A)), thread: svg(p('M8 48h48M14 48V22M50 48V22') + p('M4 30c14-12 20 14 30 2s14-6 26-4', A) + p('M22 38h6v10h-6zM36 38h6v10h-6z', F)) };
