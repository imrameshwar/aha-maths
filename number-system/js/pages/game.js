// #cage-4: any game, any level. #cage-door is the puzzle door's wordless way in.
const READY = ['cage', 'goat', 'gap', 'loader'], DOOR = { cage: 4, goat: 2 };   // the level behind the puzzle door
export default async function (root, params, app) {
  const [id, at] = decodeURIComponent(location.hash.slice(1)).split('-');
  if (!READY.includes(id)) return (await import('./soon.js')).default(root, params, app);
  await Promise.all([app.css('games/frame'), app.css(`games/${id}`)]);
  const { default: mount } = await import(`../games/${id}/index.js`);
  return mount(root, { level: at === 'door' ? DOOR[id] : Math.max(1, +at || 1), door: at === 'door', story: false, app, solved() {}, leave: () => app.go('start') });
}
