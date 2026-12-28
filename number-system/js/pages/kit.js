// #kit: every control in every state, in both languages. Look here first; copy from here.
import { el, T, get, set } from '../core.js';
import * as ui from '../ui/index.js';
const railPic = '<svg viewBox="0 0 80 60" fill="none" stroke-width="3" stroke-linecap="round"><path d="M4 14h72"/><path d="M20 14v14M44 14v14"/><circle cx="20" cy="36" r="8" fill="#F08A5D"/><path d="M36 28h16v14H36z" fill="#8FA0B0"/></svg>';

function column(L) {
  const lab = t => el('p.lab', {}, t), box = (t, ...k) => el('section.set', {}, el('h2', {}, t), ...k);
  const state = (o, cls) => { const b = ui.button(o); if (cls) b.classList.add(cls); return b; };
  const busy = ui.button({ text: ['Go', 'चलाइए'] }); busy.busy(true);
  const chosen = ui.choices({ items: [['It stops at 0', '0 पर रुक जाएगा'], ['2 floors below 0', '0 से 2 मंज़िल नीचे'], ['Floor 2', 'मंज़िल 2']], chosen: 1 });
  const locked = ui.choices({ items: [{ big: '−5' }, { big: '−1' }, { big: '5' }], across: true, chosen: 0 }); locked.lock();
  const waiting = ui.sureness({ onpick() {} }); waiting.lock();
  const s = ui.strip({ from: -2, to: 2, marks: [-2, -1, 0, 1, 2], dark: [[-2, -1], [1, 2]], metres: '1,000', line: ['on one side or the other', 'इधर या उधर, किसी एक तरफ़'] });
  let small = false;
  const col = el('div.col', { lang: L },
    box(T('Buttons', 'बटन'), lab(T('main: rest, pressed, busy, disabled', 'मुख्य: सामान्य, दबा हुआ, रुकिए, बंद')), ui.button({ text: ['Go', 'चलाइए'], wide: true }), ui.row(state({ text: ['Go', 'चलाइए'] }, 'is-down'), busy, ui.button({ text: ['Go', 'चलाइए'], disabled: true })),
      lab(T('quiet, text, icon', 'शांत, लिखावट, निशान')), ui.row(ui.button({ text: ['Show me again', 'फिर से दिखाइए'], kind: 'quiet' }), ui.button({ text: ['Go', 'चलाइए'], kind: 'quiet', disabled: true })),
      ui.row(ui.button({ text: ['Skip story', 'कहानी छोड़ें'], kind: 'text' }), ui.iconButton({ icon: 'hint', label: ['Hint', 'इशारा'] }), ui.iconButton({ icon: 'undo', label: ['Undo', 'वापस लीजिए'] }), ui.iconButton({ icon: 'undo', label: ['Undo', 'वापस लीजिए'], disabled: true }), ui.iconButton({ icon: 'read', label: ['Read to me', 'पढ़कर सुनाइए'], pressed: true })),
      lab(T("Pakka's offer", 'पक्का की पेशकश')), ui.verdict({ onpick() {} }),
      lab(T('plates: rest, pressed, chosen, empty', 'प्लेट: सामान्य, दबी, चुनी, ख़ाली')), plates()),
    box(T('Voices', 'आवाज़ें'), ui.say({ who: 'vahida', text: ['Not a mystery. Paperwork.', 'रहस्य नहीं है। काग़ज़ी कार्रवाई है।'] }), ui.say({ who: 'pakka', text: ['No balloons, no up. PAKKA!', 'गुब्बारे नहीं, तो ऊपर जाना नहीं। पक्का!'] }), ui.say({ who: 'wire', text: ['I AM NOT A FAULT. I HAVE BISCUITS.', 'मैं ख़राबी नहीं हूँ। मेरे पास बिस्कुट हैं।'] }),
      ui.say({ who: 'noor', text: ['Here.', 'यहीं।'] }), ui.say({ who: 'narrator', text: ['Baaki studies the leftover.', 'बाक़ी ग़ौर से देखती है कि क्या बचा है।'] }), el('p', {}, T('Each balloon on this ', 'इस '), ui.term(['rail', 'रेल'], { pic: railPic, means: ['A bar that things hang from.', 'वह डंडा, जिस पर चीज़ें टाँगी जाती हैं।'] }), T(' winds the cage up.', ' का हर गुब्बारा पिंजरे को ऊपर खींचता है।')),
      ui.task(['Hang 5 stones, one by one.', '5 पत्थर टाँगिए, एक-एक करके।']), ui.sum(['−5 − ', { lit: '(−2)' }, ' = ', { mine: '−3' }])),
    box(T('Choosing', 'चुनना'), chosen, lab(T('after the answer', 'जवाब के बाद')), locked, ui.sureness({ onpick() {} }), lab(T('waiting for an answer', 'जवाब का इंतज़ार')), waiting, ui.paths({ value: 'work' }),
      lab(T('put in order', 'क्रम में रखिए')), ui.order({ items: [['Pull off their 2 stones.', 'उनके 2 पत्थर हटाओ।'], ['Hang 2 pairs. The floor has not changed.', '2 जोड़ियाँ टाँगो। मंज़िल वही रही।']] })),
    box(T('Numbers', 'संख्याएँ'), ui.dial({ value: -2, min: -10, max: 10 }), ui.dials(ui.dial({ value: 6, small: true }), ui.dial({ value: -6, small: true })), ui.slider({ label: ['Steps from 0', '0 से क़दम'], min: -5, max: 5, value: -3, ends: ['−5', '5'] }), ui.keypad({ minus: true, point: true })),
    box(T('Where am I', 'मैं कहाँ हूँ'), ui.progress({ stops: ['scene', 'scene', 'rest', 'scene', 'rest', 'scene', 'rest'], at: 3 }), ui.levels({ count: 10, now: 4, done: [1, 2] }), ui.log([['The Finder is awake on 298 light-cubes. It locks only at whole lamps.', 'फ़ाइंडर 298 रोशनी-घनों पर जाग गया है। यह सिर्फ़ पूरे लैंपों पर टिकता है।'], ['Lamps run both ways from the Depot. The light is between 1 and 2 away. Fog hides which side.', 'डिपो से लैंप दोनों तरफ़ जाते हैं। रोशनी 1 और 2 के बीच की दूरी पर है। किस तरफ़, यह कोहरे में छिपा है।']]),
      s, ui.button({ text: ['Shrink the dark', 'अँधेरा घटाइए'], kind: 'quiet', onclick() { small = !small; small ? s.shrink([[1, 2]], { metres: '1,000', line: ['one side only', 'सिर्फ़ एक तरफ़'] }) : s.shrink([[-2, -1], [1, 2]], { metres: '1,000' }); } }),
      ui.rest({ stop: 2, of: 3, text: ['Good place to rest: stop 2 of 3. The light is not going anywhere.', 'रुकने की अच्छी जगह: पड़ाव 2, कुल 3। रोशनी कहीं नहीं जा रही। आराम से।'], onNext() {}, onStop() {} })),
    box(T('This phone', 'यह फ़ोन'), ui.marks({ value: 'kite' }), ui.lever({ text: ['Sound', 'आवाज़'], on: true }), ui.lever({ text: ['Flat picture', 'सपाट तस्वीर'], note: ['Same numbers, no 3D', 'वही संख्याएँ, 3D के बिना'] })));
  function plates() {
    const a = [ui.plate({ sign: '+', art: ui.stoneArt, label: ['Hang', 'टाँगिए'], count: 5 }), ui.plate({ sign: '−', art: ui.stoneArt, label: ['Pull off', 'हटाइए'] }), ui.plate({ sign: '+', art: ui.balloonArt, label: ['Hang', 'टाँगिए'], count: 2 }), ui.plate({ sign: '+', art: ui.balloonArt, label: ['Hang', 'टाँगिए'], count: 0, disabled: true })];
    a[1].classList.add('is-down'); a[2].setAttribute('aria-pressed', 'true'); return el('div.plates', {}, a);
  }
  return col;
}
export default async function (root, params, app) {
  const was = get('lang', undefined), cols = ['en', 'hi'].map(L => { set('lang', L); return column(L); });
  set('lang', was ?? 'en');
  const C = [['night0', 1], ['night1', 1], ['night2', 1], ['night3', 1], ['amber'], ['lampcore'], ['chalk'], ['chalk2'], ['teal'], ['rust'], ['stone'], ['vermilion'], ['paper'], ['ember'], ['night4'], ['pakka']];
  root.append(el('div.kit', {}, el('h1', {}, 'One night, one lamp'), el('div.sw', {}, C.map(([n, dark]) => el('div', { style: `background:var(--${n});color:${dark ? '#F4EDDD' : '#1a1208'};${dark ? 'box-shadow:inset 0 0 0 1px var(--night3)' : ''}` }, n))),
    ui.button({ text: ['Open the settings sheet', 'सेटिंग खोलिए'], kind: 'quiet', act: 'settings', onclick: () => ui.openSettings(app) }), el('div.cols', {}, cols)));
}
