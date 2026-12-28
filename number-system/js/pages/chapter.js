// #ch2, #ch2-s3: a chapter of the story.
import { playChapter } from '../player/player.js';
const READY = [1, 2];
export default async function (root, params, app) {
  const [ch, scene] = decodeURIComponent(location.hash.slice(1)).split('-'), id = +ch.slice(2);
  if (!READY.includes(id)) return (await import('./soon.js')).default(root, params, app);
  const { default: chapter } = await import(`../chapters/ch${id}.js`);
  return playChapter(root, chapter, { scene, app });
}
