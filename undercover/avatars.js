// Douze suspects dessinés en SVG. `suspect(i)` renvoie le contenu d'un dessin de 100 × 120.
var Avatars = (() => {
  const K = '#17130f';
  const LIST = [
    ['#f2b98f', '#5b2c17', '#e5331f', 'fedora', 'shades'], ['#8a5234', '#1c1210', '#1f6fd6', 'curly', 'round'],
    ['#ffd2b0', '#d9541e', '#0c7c66', 'long', 'lips'], ['#c98558', '#241510', '#f08bb0', 'beanie', 'beard'],
    ['#f6c7a0', '#c9c2b8', '#6a3fb5', 'bun', 'round'], ['#6f3f28', '#17100d', '#f28a1c', 'bald', 'moustache'],
    ['#e9ad80', '#2a1a12', '#2b2b33', 'short', 'mask'], ['#ffdcc2', '#f0c04a', '#d92b6b', 'beret', 'lips'],
    ['#a5673f', '#2b1811', '#59a5e8', 'long', 'shades'], ['#f2b98f', '#8b4a1f', '#3f7d2c', 'short', 'beard'],
    ['#7a472d', '#120c0a', '#ece4d4', 'fedora', 'moustache'], ['#ffd2b0', '#1e1a24', '#17a3a3', 'curly', 'patch'],
  ];
  const back = { long: h => `<path d="M23 50c0-22 9-33 27-33s27 11 27 33v36H23z" fill="${h}"/>` };
  const hair = {
    bald: () => '',
    short: h => `<path d="M26 48c-3-20 8-30 25-30s25 11 23 30c-3-8-6-11-9-12-9 2-22 2-29-2-5 3-8 7-10 14z" fill="${h}"/>`,
    long: h => `<path d="M27 48c-1-18 8-28 23-28s24 10 23 28c-4-6-9-11-14-14-8 7-20 9-32 14z" fill="${h}"/>`,
    curly: h => `<g fill="${h}"><circle cx="30" cy="36" r="10"/><circle cx="39" cy="26" r="11"/><circle cx="53" cy="23" r="12"/><circle cx="66" cy="29" r="10"/><circle cx="72" cy="40" r="8"/></g>`,
    bun: h => `<circle cx="50" cy="13" r="9" fill="${h}"/><path d="M27 46c-2-17 8-27 23-27s25 10 23 27c-6-3-13-9-15-14-8 8-19 13-31 14z" fill="${h}"/>`,
    beanie: (h, c) => `<path d="M26 38c0-18 9-27 24-27s24 9 24 27z" fill="${c}"/><rect x="23" y="32" width="54" height="10" rx="5" fill="${K}"/><circle cx="50" cy="9" r="6" fill="${K}"/>`,
    beret: (h, c) => `<path d="M27 48c-1-12 3-20 10-22h26c8 3 11 11 10 22-7-4-12-9-14-14-9 7-20 11-32 14z" fill="${h}"/><path d="M20 28c0-13 17-19 33-17s29 12 25 20c-14 3-45 5-58-3z" fill="${c}"/><path d="M52 12l3-7" stroke="${K}" stroke-width="3" stroke-linecap="round"/>`,
    fedora: h => `<path d="M27 46v-14h46v14l-5-8H32z" fill="${h}"/><path d="M29 31l5-20c5-5 11 0 16 0s11-5 16 0l5 20z" fill="${K}"/><path d="M30 26h40l1 6H29z" fill="#e5331f"/><ellipse cx="50" cy="32" rx="35" ry="5" fill="${K}"/>`,
  };
  const extra = {
    shades: () => `<path d="M30 45h40v5c0 6-3 9-8 9s-9-4-10-9h-4c-1 5-5 9-10 9s-8-3-8-9z" fill="${K}"/><path d="M34 48h7M56 48h7" stroke="#fff" stroke-width="2" stroke-linecap="round"/>`,
    round: () => `<g fill="#fff" fill-opacity=".45" stroke="${K}" stroke-width="2.6"><circle cx="40" cy="51" r="7.5"/><circle cx="60" cy="51" r="7.5"/><path d="M47.5 50q2.5-2 5 0" fill="none"/></g>`,
    lips: () => `<circle cx="28" cy="61" r="2.6" fill="#fff"/><circle cx="72" cy="61" r="2.6" fill="#fff"/>`,
    beard: h => `<path d="M28 54c4 5 9 6 13 5 6-2 12-2 18 0 4 1 9 0 13-5 1 15-7 25-22 25S27 69 28 54z" fill="${h}"/><path d="M44 66h12" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`,
    moustache: h => `<path d="M50 60c4-4 11-2 15 3-5 3-11 3-15 0-4 3-10 3-15 0 4-5 11-7 15-3z" fill="${h}"/>`,
    mask: () => `<path fill-rule="evenodd" d="M27 44q23-5 46 0v7c-5 8-16 9-23 3-7 6-18 5-23-3zM36 50a4.5 3.5 0 1 0 9 0 4.5 3.5 0 1 0-9 0zM55 50a4.5 3.5 0 1 0 9 0 4.5 3.5 0 1 0-9 0z" fill="${K}"/>`,
    patch: () => `<path d="M28 40l44 16" stroke="${K}" stroke-width="2.6"/><circle cx="60" cy="51" r="7" fill="${K}"/>`,
  };
  const suspect = i => {
    const [skin, h, top, style, acc] = LIST[i % LIST.length];
    const mouth = acc === 'lips' ? `<path d="M43 65q7 7 14 0-7-4-14 0z" fill="#c21f2f"/>` : acc === 'beard' ? '' : `<path d="M44 ${acc === 'moustache' ? 68 : 66}q6 4 12-1" fill="none" stroke="${K}" stroke-width="2.6" stroke-linecap="round"/>`;
    return `${back[style] ? back[style](h) : ''}<path d="M8 120c0-25 16-37 42-37s42 12 42 37z" fill="${top}"/><path d="M62 84c18 3 30 14 30 36H72c1-15-2-27-10-36z" fill="${K}" opacity=".18"/>
<path d="M41 68h18v16c-4 7-14 7-18 0z" fill="${skin}"/><path d="M41 74c6 6 13 6 18 0v5c-6 5-13 4-18-1z" fill="${K}" opacity=".18"/><circle cx="27.5" cy="53" r="5" fill="${skin}"/><circle cx="72.5" cy="53" r="5" fill="${skin}"/>
<rect x="28" y="24" width="44" height="54" rx="22" fill="${skin}"/><path d="M50 24a22 22 0 0 1 22 22v10a22 22 0 0 1-22 22c8-5 13-14 13-27s-5-22-13-27z" fill="${K}" opacity=".1"/>
<g fill="${K}"><circle cx="40" cy="51" r="2.8"/><circle cx="60" cy="51" r="2.8"/></g><path d="M50 53l-2 6h4" fill="none" stroke="${K}" stroke-opacity=".45" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>${mouth}${hair[style](h, top)}${extra[acc](h)}`;
  };
  const svg = i => `<svg class="av" viewBox="0 0 100 120" aria-hidden="true">${suspect(i)}</svg>`;

  // Le tapissage de l'accueil : cinq suspects devant la toise, trois sur un écran étroit.
  const WIDE = { w: 1000, who: [[4, 118, .98, 'CAFÉ'], [0, 300, 1.32, 'CAFÉ'], [6, 500, 1.14, 'THÉ'], [2, 690, 1.3, 'CAFÉ'], [5, 880, 1.06, '?']] };
  const NARROW = { w: 440, who: [[0, 82, .98, 'CAFÉ'], [6, 226, .82, 'THÉ'], [2, 364, .92, '?']] };
  const scene = ({ w, who }, cls) => {
    const lines = [40, 100, 160, 220, 280].map((y, k) => `<path d="M-800 ${y}h2600" stroke="${K}" stroke-width="${k % 2 ? 2 : 4}" opacity=".5"/>${(w > 500 ? [-300, 22, 960, 1280] : [8]).map(x => `<text x="${x}" y="${y - 7}">${190 - k * 10}</text>`).join('')}`).join('');
    const one = ([i, x, s, word], n) => {
      const y = 361 - 120 * s * 1.65, k = s * 1.65;
      return `<g transform="translate(${x - 50 * k} ${y}) scale(${k})"><path transform="translate(13 3)" d="M8 125c0-25 14-34 33-40-9-6-14-16-14-34 0-22 8-33 23-33s23 11 23 33c0 18-5 28-14 34 19 6 33 15 33 40z" fill="${K}" opacity=".16"/>${suspect(i)}
<g transform="rotate(${[-3, 2, -2, 3, -2][n]} 50 105)"><rect x="25" y="94" width="50" height="23" rx="2" fill="${word === 'THÉ' ? '#e5331f' : '#fff'}" stroke="${K}" stroke-width="2.5"/><text x="50" y="111" text-anchor="middle" style="font-size:15px;opacity:1;fill:${word === 'THÉ' ? '#fff' : K}">${word}</text></g></g>`;
    };
    return `<svg class="lineup ${cls}" viewBox="0 0 ${w} 360" preserveAspectRatio="xMidYMax slice" role="img" aria-label="Des suspects alignés devant une toise. Leurs pancartes disent café, sauf une qui dit thé et une autre qui porte un point d'interrogation.">${lines}${who.map(one).join('')}</svg>`;
  };
  const lineup = () => scene(WIDE, 'wide') + scene(NARROW, 'narrow');
  return { count: LIST.length, svg, lineup, color: i => LIST[i % LIST.length][2] };
})();
