// Line drawings, 24 x 24, one pen: 2 px, round ends. Add new ones here only.
import { icon } from '../core.js';
const svg = (body, extra = '') => `<svg class="ico" viewBox="0 0 24 24" ${extra}>${body}</svg>`;
export const art = {
  back: svg('<path d="M15 4.5 7.5 12l7.5 7.5"/>'),
  next: svg('<path d="M4 12h15M13 5.5l6.5 6.5-6.5 6.5"/>'),
  down: svg('<path d="M5 9.5 12 16l7-6.500"/>'),
  close: svg('<path d="m5.5 5.5 13 13m0-13-13 13"/>'),
  settings: svg('<path d="M4 7h9m5 0h2M4 17h2m5 0h9"/><circle cx="15.5" cy="7" r="2.5"/><circle cx="8.5" cy="17" r="2.5"/>'),
  map: svg('<path d="M3 7c5-3 7 2 10 0s4-3 8-1M3 17c4 1 6-3 9-2s5 3 9 1"/><circle cx="12" cy="11.5" r="1.4" fill="currentColor"/>'),
  soundOn: svg('<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM15.5 9c1.4 1.6 1.4 4.4 0 6M18.5 6.5c2.8 3 2.8 8 0 11"/>'),
  soundOff: svg('<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM16 9.5l5 5m0-5-5 5"/>'),
  read: svg('<path d="M3.5 5.5c3-1 6-.6 8.5 1.3v12c-2.500-1.800-5.500-2.200-8.500-1.300zM20.500 12.200v5.300c-3-.9-6-.5-8.500 1.300M15 8.500c1 .9 1 2.300 0 3.200M17.500 6c2.300 2 2.300 6.200 0 8.200"/>'),
  undo: svg('<path d="M8.500 4.500 4 9l4.500 4.500M4.500 9H14a5.500 5.500 0 0 1 0 11h-4"/>'),
  hint: svg('<path d="M9 21V12.500l-2.200-1.600c-1.500-1.100-.3-3.100 1.400-2.400L9 9V4.500a1.700 1.700 0 0 1 3.400 0V10l4.900 1.300c1.200.3 1.900 1.400 1.700 2.600L18 21M9 21h9"/><path d="M5.500 4.500 4 3.300M15.500 4.500 17 3.300"/>'),
  hand: svg('<path d="M8 13V6.500a1.500 1.500 0 0 1 3 0V11m0-5.500V4.500a1.500 1.500 0 0 1 3 0V11m0-5a1.500 1.500 0 0 1 3 0v6m-9 1-1.800-2.300c-1.300-1.500-3.200-.2-2.300 1.500L8 18.500c1 1.700 2.300 2.500 4.500 2.500 3.500 0 5.500-2 5.500-5.500V8.500"/>'),
  chalk: svg('<path d="M4 20c4-1.500 5-4 8-4s4 2.500 8 1"/><path d="m9 12.500 7.500-8 3 2.800-7.500 8z"/>'),
  crack: svg('<path d="M4 5h16v14H4z"/><path d="m13 5-3 5 4 2.500L11 19"/>'),
  lantern: svg('<path d="M9 7h6l1.500 9.500h-9zM8 20h8M10 7V5a2 2 0 0 1 4 0v2"/><path d="M12 10.500c1.300 1.400 1.300 3.300 0 3.600-1.300-.3-1.300-2.200 0-3.600z" fill="currentColor"/>'),
  stamp: svg('<path d="M9.500 13.500 10.500 9a3 3 0 1 1 3 0l1 4.500M5 13.500h14v3.500H5zM6 20.500h12"/>'),
  wire: svg('<path d="M3 17h18M7 17v-4M5 13h9l4.500-2.500M14 13v4"/><circle cx="19" cy="9.800" r="1.600" fill="currentColor"/>'),
  person: svg('<circle cx="12" cy="8" r="3.500"/><path d="M5 20c.8-4.500 3.500-6 7-6s6.200 1.500 7 6"/>'),
  send: svg('<path d="M20 8.500H9A5 5 0 0 0 9 19h6M15.500 4 20 8.500 15.500 13"/>', 'style="transform:scaleX(-1)"'),
  tick: svg('<path d="m5 12.500 4.500 4.500L19 7"/>', 'stroke-width="3"').replace('class="ico"', 'class="ico tick"'),
  home: svg('<path d="M4 11 12 4.500 20 11M6.500 9.500V19.500h11V9.500M10.500 19.500V14h3v5.500"/>'),
  family: svg('<circle cx="8" cy="7.500" r="2.800"/><circle cx="16.500" cy="10.500" r="2.200"/><path d="M2.500 19.500c.5-4.500 2.500-6 5.500-6 2 0 3.600.7 4.500 2.500M12.500 19.500c.4-3 1.700-4.300 4-4.300s3.700 1.300 4.200 4.300"/>'),
};
export const ico = name => icon(art[name], 'ic').firstElementChild;
