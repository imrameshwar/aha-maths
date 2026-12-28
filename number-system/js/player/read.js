// Read to me: only voices that live on the phone. A voice that needs the internet can fail in silence, so it is not used.
export function speakable(text, lang) {
  const w = lang === 'hi' ? { minus: ' माइनस ', times: ' गुणा ', eq: ' बराबर ', to: ' से ', plus: ' प्लस ' } : { minus: ' minus ', times: ' times ', eq: ' equals ', to: ' to ', plus: ' plus ' };
  let t = text.replace(/[\u00a0]/g, ' ').replace(/−/g, w.minus).replace(/×/g, w.times).replace(/=/g, w.eq).replace(/→/g, w.to).replace(/\+/g, w.plus).replace(/[()“”"]/g, ' ').replace(/^\.\.\./, '').replace(/(\d),(\d{3})/g, '$1$2').replace(/\s+/g, ' ').replace(/ ([.,?!।])/g, '$1').trim();
  if (/[A-Z]{3}/.test(t) && t === t.toUpperCase()) t = t.toLowerCase();        // a wire in capitals would be spelled out
  return t.replace(/\bPAKKA\b/g, 'Pakka');
}
export const pickVoice = (voices, lang) => {
  const mine = voices.filter(v => v.localService && v.lang.replace('_', '-').toLowerCase().startsWith(lang));
  return mine.find(v => /-in/i.test(v.lang.replace('_', '-'))) || mine[0] || null;
};
const synth = () => globalThis.speechSynthesis;
export function voices(ms = 1500) {                                         // some browsers load the list late
  if (!synth()) return Promise.resolve([]);
  const now = synth().getVoices();
  if (now.length) return Promise.resolve(now);
  return new Promise(done => {
    const end = () => { synth().removeEventListener?.('voiceschanged', end); done(synth().getVoices()); };
    synth().addEventListener?.('voiceschanged', end); setTimeout(end, ms);
  });
}
// reader.say(['…'], 'hi') → 'ok' | 'none' (no voice) | 'stuck' (did not start)
export function makeReader() {
  let turn = 0;
  const stop = () => { turn++; try { synth()?.cancel(); } catch { /* no speech here */ } };
  async function say(texts, lang) {
    stop();
    const me = turn, voice = pickVoice(await voices(), lang);
    if (me !== turn) return 'ok';
    if (!voice) return 'none';
    return new Promise(done => {
      let begun = false;
      const said = texts.filter(Boolean).map(x => speakable(x, lang)).filter(Boolean);
      if (!said.length) return done('ok');
      said.forEach((x, i) => {
        const u = new SpeechSynthesisUtterance(x);
        u.voice = voice; u.lang = voice.lang; u.rate = 0.92;
        if (!i) u.onstart = () => { begun = true; done('ok'); };
        u.onerror = e => { if (!begun && !['canceled', 'interrupted'].includes(e.error)) done('stuck'); };
        synth().speak(u);
      });
      setTimeout(() => done(begun || me !== turn ? 'ok' : 'stuck'), 2500);
    });
  }
  return { say, stop };
}
