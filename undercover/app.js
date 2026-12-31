{
const KEY = 'undercover-v1';
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const uid = () => Math.random().toString(36).slice(2, 9);
const plural = (n, w) => `${n} ${w}${n > 1 ? 's' : ''}`;
const ICON = {
  back: 'M15 5l-7 7 7 7', close: 'M6 6l12 12M18 6L6 18', up: 'M12 19V5M6 11l6-6 6 6',
};
const icon = (name, act, label, arg = '', off = '') => `<button class="icon" data-a="${act}" data-v="${arg}" aria-label="${esc(label)}" ${off}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[name]}"/></svg></button>`;
const EYE = '<svg class="eye" viewBox="0 0 48 30" aria-hidden="true"><path d="M3 15C10 5 17 2 24 2s14 3 21 13c-7 10-14 13-21 13S10 25 3 15z"/><circle cx="24" cy="15" r="6.5" fill="currentColor"/></svg>';
const ROLE = { C: 'Civil', U: 'Undercover', W: 'Mr. White' };
const POWER = {
  lover: ['Amoureux', 'Deux personnes sont liées : si l’une sort, l’autre sort aussi.'],
  revenge: ['Vengeance', 'En sortant, cette personne en élimine une autre.'],
  fool: ['Bouffon', `Se faire éliminer par le vote dès le premier tour rapporte ${Engine.POINTS.fool} points.`],
};

const fresh = () => ({
  screen: 'home', games: 0, custom: [], used: [], gagesUsed: [], game: null,
  roster: Array.from({ length: 5 }, (_, i) => ({ id: uid(), name: '', av: i, score: 0, wins: 0 })),
  cfg: { auto: true, u: 1, w: 1, packs: PACKS.filter(p => p.id !== 'soiree' && !p.adult).map(p => p.id), adult: false, gages: true, lovers: false, revenge: false, fool: false, mime: false, secret: false, timer: 0 },
});
const read = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } };
let S = fresh();
// État d'écran qui n'a pas besoin de survivre à un rechargement.
let ui = { pick: null, seen: false, left: 0, tick: null, ready: false };
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* stockage indisponible : on joue sans mémoire */ } };

const label = r => r.name.trim() || `Joueur ${S.roster.indexOf(r) + 1}`;
const G = () => S.game;
const who = id => Engine.byId(G(), id);
const packs = () => PACKS.filter(p => !p.adult || S.cfg.adult);
const pool = () => [...packs().filter(p => S.cfg.packs.includes(p.id)).flatMap(p => p.pairs), ...(S.cfg.packs.includes('custom') ? S.custom : [])];
const fixRoles = () => Object.assign(S.cfg, S.cfg.auto ? Engine.suggest(S.roster.length) : Engine.clampRoles(S.roster.length, S.cfg.u, S.cfg.w));

const top = (title, act = 'go', arg = 'home') => `<div class="top">${icon('back', act, 'Retour', arg)}<span class="grow">${title}</span></div>`;
const gameTop = text => `<div class="top"><span class="grow">${text}</span>${icon('close', 'quit', 'Quitter la partie')}</div>`;
const suspects = list => `<div class="grid" role="group" aria-label="Suspects">${list.map(p => `<button class="sus" data-a="pick" data-v="${p.id}" aria-pressed="${ui.pick === p.id}">${Avatars.svg(p.av)}<span>${esc(p.name)}</span></button>`).join('')}</div>`;
const sw = (k, title, text, off) => `<label class="opt"><div class="grow"><b>${title}</b><span>${text}</span></div><input type="checkbox" role="switch" class="sw" id="sw-${k}" data-c="${k}" ${S.cfg[k] ? 'checked' : ''} ${off ? 'disabled' : ''}></label>`;

const V = {
  home: () => ['', `${Avatars.lineup()}<div class="col home">
    <h1 tabindex="-1">Undercover</h1>
    ${S.cfg.adult ? '<p><b class="tag big">Extrême 18+</b></p><p>Mots crus, gages osés. Chacun peut refuser un gage, sans se justifier.</p>' : '<p>Tout le monde a le même mot, sauf les infiltrés. Un indice chacun, puis on vote.</p>'}
    <div class="stack">
      ${G() && G().phase !== 'end' ? `<button class="btn hot" data-a="go" data-v="game">Reprendre la partie</button><button class="btn" data-a="go" data-v="setup">Nouvelle partie</button>` : `<button class="btn" data-a="go" data-v="setup">Jouer</button>`}
      <div class="nav"><button class="btn alt" data-a="go" data-v="rules">Règles</button><button class="btn alt" data-a="go" data-v="scores">Scores</button><button class="btn alt" data-a="go" data-v="words">Mes mots</button></div>
      <button class="btn line" data-a="adult">${S.cfg.adult ? 'Revenir au mode classique' : 'Mode extrême 18+'}</button>
    </div></div>`],

  setup: () => {
    const n = S.roster.length, c = S.cfg, few = n < Engine.MIN_POWERS, total = pool().length;
    const count = (k, name, text) => `<div class="opt"><div class="grow"><b>${name}</b><span>${text}</span></div><div class="count"><button data-a="role" data-v="${k}-" aria-label="Moins de ${name}" ${Engine.clampRoles(n, c.u - (k === 'u'), c.w - (k === 'w'))[k] >= c[k] ? 'disabled' : ''}>−</button><output>${c[k]}</output><button data-a="role" data-v="${k}+" aria-label="Plus de ${name}" ${c.u + c.w >= Engine.maxInfiltrators(n) ? 'disabled' : ''}>+</button></div></div>`;
    return ['', `<div class="col setup">${top('Nouvelle partie')}
    <h1 tabindex="-1">Qui joue ce soir ?</h1>
    <div class="cols"><div class="stack">
      <section class="card"><h2>${plural(n, 'joueur')}, dans l’ordre autour de la table</h2>
        <ul>${S.roster.map((r, i) => `<li class="seat"><button class="face" data-a="face" data-v="${r.id}" aria-label="Changer le personnage de ${esc(label(r))}">${Avatars.svg(r.av)}</button>
          <input type="text" id="n-${r.id}" data-name="${r.id}" value="${esc(r.name)}" placeholder="Joueur ${i + 1}" maxlength="16" autocomplete="off" autocapitalize="words" enterkeyhint="next" aria-label="Nom du joueur ${i + 1}">
          ${icon('up', 'up', `Monter ${label(r)}`, r.id, i ? '' : 'disabled')}${icon('close', 'del', `Retirer ${label(r)}`, r.id, n > Engine.MIN ? '' : 'disabled')}</li>`).join('')}</ul>
        <button class="btn" style="width:100%;margin-top:12px" data-a="add" ${n >= Engine.MAX ? 'disabled' : ''}>Ajouter un joueur</button></section>
      <section class="card"><h2>${plural(n - c.u - c.w, 'civil')}, ${plural(c.u + c.w, 'infiltré')}</h2>
        ${count('u', 'Undercover', 'Reçoit un mot proche, sans le savoir.')}${count('w', 'Mr. White', 'Ne reçoit aucun mot et le sait.')}
        ${c.auto ? '<p class="small">Répartition conseillée pour ce nombre de joueurs.</p>' : '<button class="link" data-a="auto">Revenir à la répartition conseillée</button>'}</section>
    </div><div class="stack">
      <section class="card"><h2>${plural(total, 'paire')} de mots</h2><div class="seg">${packs().map(p => [p.id, p.name]).concat(S.custom.length ? [['custom', `Mes mots (${S.custom.length})`]] : []).map(([id, name]) => `<button class="chip" data-a="pack" data-v="${id}" aria-pressed="${c.packs.includes(id)}">${name}</button>`).join('')}</div></section>
      <section class="card"><h2>Pouvoirs et variantes</h2>
        ${few ? `<p class="small">Les trois pouvoirs demandent au moins ${Engine.MIN_POWERS} joueurs.</p>` : ''}
        ${['lovers', 'revenge', 'fool'].map(k => sw(k, ...POWER[k === 'lovers' ? 'lover' : k], few)).join('')}
        ${c.adult ? sw('gages', 'Gages osés', 'Chaque personne éliminée reçoit un gage, qu’elle peut refuser.') : ''}
        ${sw('mime', 'Mime', 'À chaque tour, une personne au hasard mime son indice.')}
        ${sw('secret', 'Vote secret', 'Le téléphone passe de main en main pour voter.')}
        <div class="opt" style="display:block"><b style="margin-bottom:8px">Minuteur de débat</b><div class="seg">${[0, 1, 2, 3, 5].map(m => `<button class="chip" data-a="timer" data-v="${m}" aria-pressed="${c.timer === m}">${m ? m + ' min' : 'Aucun'}</button>`).join('')}</div></div></section>
    </div></div>
    <div class="foot"><button class="btn hot" data-a="start" ${total ? '' : 'disabled'}>${total ? 'Distribuer les mots' : 'Choisissez au moins un thème'}</button></div></div>`];
  },

  words: () => ['', `<div class="col">${top('Mes mots')}<h1 tabindex="-1">Vos propres paires</h1>
    <p>Deux mots proches mais différents. La personne qui les écrit connaît la réponse : mieux vaut qu’elle anime cette partie sans jouer.</p>
    <form class="card stack" id="pair-form"><input class="box" type="text" id="wa" maxlength="28" placeholder="Premier mot" aria-label="Premier mot" autocomplete="off"><input class="box" type="text" id="wb" maxlength="28" placeholder="Mot proche" aria-label="Mot proche" autocomplete="off"><button class="btn">Ajouter la paire</button></form>
    ${S.custom.length ? `<section class="card"><h2>${plural(S.custom.length, 'paire')}</h2><ul>${S.custom.map((p, i) => `<li class="seat"><span class="grow">${esc(p[0])} / ${esc(p[1])}</span>${icon('close', 'delpair', `Supprimer ${p.join(' et ')}`, i)}</li>`).join('')}</ul></section>` : ''}</div>`],

  scores: () => {
    const list = [...S.roster].sort((a, b) => b.score - a.score);
    return ['', `<div class="col">${top('Scores')}<h1 tabindex="-1">${S.games ? `Après ${plural(S.games, 'partie')}` : 'Aucune partie jouée'}</h1>
    <section class="card"><ol class="order">${list.map(r => `<li><span class="face">${Avatars.svg(r.av)}</span><b>${esc(label(r))}<span class="small" style="display:block;font-weight:500">${plural(r.wins, 'victoire')}</span></b><span class="pts">${plural(r.score, 'pt')}</span></li>`).join('')}</ol></section>
    ${S.games ? '<button class="btn line" data-a="reset">Remettre les scores à zéro</button>' : '<p>Les points s’ajoutent ici à la fin de chaque partie.</p>'}</div>`];
  },

  rules: () => ['', `<div class="col">${top('Règles')}<h1 tabindex="-1">Démasquez les infiltrés</h1>
    <section class="card"><h2>Une partie</h2><ol class="rules">
      <li><b>Le mot.</b> Le téléphone passe de main en main. Chacun maintient la fiche pour lire son mot, seul.</li>
      <li><b>L’indice.</b> À tour de rôle, chacun donne un mot ou une courte expression. Assez clair pour rassurer les siens, assez vague pour ne pas aider Mr. White.</li>
      <li><b>Le vote.</b> On débat, puis le groupe élimine une personne. Son rôle est révélé, jamais son mot.</li>
      <li><b>On recommence</b> jusqu’à la victoire d’un camp.</li></ol></section>
    <section class="card"><h2>Les rôles et leurs victoires</h2><ul class="rules">
      <li><b>Civils : ${Engine.POINTS.C} points chacun.</b> Ils ont le même mot et gagnent quand tous les infiltrés sont sortis, même s’ils ont été éliminés.</li>
      <li><b>Undercover : ${Engine.POINTS.U} points.</b> Son mot est proche de celui des civils, et rien ne l’en avertit. Il gagne s’il est encore là quand il ne reste qu’un civil.</li>
      <li><b>Mr. White : ${Engine.POINTS.W} points.</b> Il n’a pas de mot et improvise. Il gagne comme l’undercover, ou en devinant le mot des civils quand il est éliminé.</li></ul></section>
    <section class="card"><h2>Les pouvoirs, en option</h2><ul class="rules">${Object.values(POWER).map(p => `<li><b>${p[0]}.</b> ${p[1]}</li>`).join('')}</ul></section></div>`],

  game: () => P[G().phase](G()),
};

const holdCard = p => `<button class="secret" id="hold" data-p="${p.id}">${EYE}<b>Maintenez pour lire</b><span class="small">Relâchez pour cacher</span></button>`;
const secretHTML = p => `${p.role === 'W' ? '<span>Vous êtes</span><span class="word">Mr. White</span><span>Aucun mot pour vous. Improvisez !</span>' : `<span>Votre mot</span><span class="word" lang="fr">${esc(p.word)}</span>`}${p.power ? `<span class="pow"><b>${POWER[p.power][0]}.</b> ${p.power === 'lover' ? `Votre moitié : ${esc(who(p.lover).name)}. Si l’un sort, l’autre aussi.` : p.power === 'revenge' ? 'Si vous sortez, vous éliminez quelqu’un.' : `Sortez par le vote au premier tour : ${Engine.POINTS.fool} points.`}</span>` : ''}`;

const P = {
  deal: g => {
    const p = g.players[g.deal], last = g.deal === g.players.length - 1;
    return ['', `<div class="col">${gameTop(`Fiche ${g.deal + 1} sur ${g.players.length}`)}<div class="col mid" style="padding:0">
      <div class="hero">${Avatars.svg(p.av)}</div><h1 tabindex="-1">Au tour de ${esc(p.name)}</h1>${holdCard(p)}
      <button class="btn" id="next" data-a="dealt" ${ui.seen ? '' : 'disabled'}>${last ? 'C’est lu, on commence' : 'C’est lu, je passe le téléphone'}</button></div></div>`];
  },
  talk: g => {
    const out = g.players.filter(p => !p.alive), inf = Engine.alive(g).filter(p => p.role !== 'C').length;
    return ['', `<div class="col">${gameTop(`Tour ${g.round}`)}
      <h1 tabindex="-1">${esc(who(g.order[0]).name)} commence</h1>
      <p>Un indice chacun, dans cet ordre. Il reste ${plural(inf, 'infiltré')} parmi vous.</p>
      <section class="card"><ol class="order">${g.order.map(id => { const p = who(id); return `<li><span class="face">${Avatars.svg(p.av)}</span><b>${esc(p.name)}</b>${g.mime === id ? '<span class="tag">Mime</span>' : ''}</li>`; }).join('')}</ol></section>
      ${S.cfg.timer ? `<section class="card clock" id="clock"><output>${mmss(ui.left)}</output><button class="chip grow" data-a="clock">${ui.tick ? 'Pause' : ui.left ? 'Lancer le débat' : 'Relancer'}</button></section>` : ''}
      <button class="link" data-a="forgot">J’ai oublié mon mot</button>
      ${out.length ? `<section class="card"><h2>Déjà sortis</h2><ul class="order">${out.map(p => `<li class="gone"><b>${esc(p.name)}</b>${ROLE[p.role]}</li>`).join('')}</ul></section>` : ''}
      <div class="foot"><button class="btn hot" data-a="vote">Passer au vote</button></div></div>`];
  },
  vote: g => {
    const b = g.ballot;
    if (b && b.voters.length) {
      const p = who(b.voters[b.i]);
      if (!ui.ready) return ['red', `<div class="col">${gameTop(`Vote ${b.i + 1} sur ${b.voters.length}`)}<div class="col mid" style="padding:0"><div class="hero">${Avatars.svg(p.av)}</div><h1 tabindex="-1">Passez le téléphone à ${esc(p.name)}</h1>${b.revote ? '<p>Égalité : on revote entre les ex æquo.</p>' : ''}<button class="btn" data-a="ready">Voter en secret</button></div></div>`];
      const list = (b.among || Engine.alive(g).map(x => x.id)).filter(id => id !== p.id).map(who);
      return ['red', `<div class="col">${gameTop('Vote secret')}<h1 tabindex="-1">${esc(p.name)}, qui accusez-vous ?</h1>${suspects(list)}<div class="foot"><button class="btn" id="go-vote" data-a="cast" ${ui.pick ? '' : 'disabled'}>Valider mon vote</button></div></div>`];
    }
    return ['red', `<div class="col">${gameTop(`Tour ${g.round}`)}<h1 tabindex="-1">Qui éliminez-vous ?</h1><p>À trois, pointez tous quelqu’un du doigt, puis touchez la personne la plus visée.</p>${suspects(Engine.alive(g))}
      <div class="foot stack"><button class="btn" id="go-vote" data-a="elim" ${ui.pick ? '' : 'disabled'}>Éliminer</button><div class="row"><button class="link grow" data-a="back">Reprendre le débat</button><button class="link grow" data-a="none">Égalité, personne ne sort</button></div></div></div>`];
  },
  tally: g => {
    const { counts, top: t } = Engine.tally(g.ballot.votes), max = Math.max(...Object.values(counts));
    const tie = t.length > 1, again = tie && !g.ballot.revote;
    return ['red', `<div class="col">${gameTop('Dépouillement')}<h1 tabindex="-1">${tie ? 'Égalité !' : `Le vote désigne ${esc(who(t[0]).name)}`}</h1>
      <section class="card">${Object.entries(counts).sort((a, b) => b[1] - a[1]).map(([id, n]) => `<div class="bar"><span>${esc(who(id).name)}</span><i style="width:${n / max * 100}%"></i><span>${n}</span></div>`).join('')}</section>
      <div class="foot"><button class="btn" data-a="tallied">${again ? 'Revoter entre les ex æquo' : tie ? 'Personne ne sort, tour suivant' : 'Révéler son rôle'}</button></div></div>`];
  },
  out: g => {
    const p = who(g.step.id), c = g.step.cause;
    return ['dark', `<div class="col">${gameTop(`Tour ${g.round}`)}<div class="col mid" style="padding:0"><div class="hero">${Avatars.svg(p.av)}</div>
      <h1 tabindex="-1">${esc(p.name)} ${c === 'love' ? 'sort par amour' : c === 'revenge' ? 'est victime de la vengeance' : 'quitte la partie'}</h1><div class="stamp">${ROLE[p.role]}</div>
      ${p.power ? `<p>Pouvoir : ${POWER[p.power][0].toLowerCase()}.${p.foolWin ? ` Coup réussi, ${Engine.POINTS.fool} points !` : ''}</p>` : ''}<p>${p.role === 'C' ? 'Aïe, c’était quelqu’un de votre camp.' : p.role === 'U' ? 'Bien vu, un infiltré de moins.' : 'Il lui reste une chance : deviner le mot des civils.'}</p>
      ${g.step.gage ? `<section class="card gage"><h2>Gage pour ${esc(p.name)}</h2><p>${g.step.gage}</p><button class="link" data-a="gage">Un autre gage</button></section>` : ''}
      <button class="btn" data-a="next">${g.step.gage ? 'Gage fait ou refusé' : 'Continuer'}</button></div></div>`];
  },
  guess: g => {
    const p = who(g.step.id);
    return ['dark', g.step.wrong != null ? `<div class="col">${gameTop('Dernière chance')}<div class="col mid" style="padding:0"><h1 tabindex="-1">« ${esc(g.step.wrong)} », ce n’est pas ça</h1><p>Si les civils jugent la réponse assez proche, ils peuvent l’accepter.</p><div class="stack"><button class="btn" data-a="next">Continuer</button><button class="btn line" data-a="accept">Les civils l’acceptent</button></div></div></div>`
      : `<div class="col">${gameTop('Dernière chance')}<div class="col mid" style="padding:0"><div class="hero">${Avatars.svg(p.av)}</div><h1 tabindex="-1">${esc(p.name)}, quel est le mot des civils ?</h1><form class="stack" id="guess-form"><input class="box" type="text" id="guess" maxlength="40" placeholder="Votre réponse" aria-label="Votre réponse" autocomplete="off" autocapitalize="sentences"><button class="btn">Tenter ce mot</button></form></div></div>`];
  },
  revenge: g => ['red', `<div class="col">${gameTop('Vengeance')}<h1 tabindex="-1">${esc(who(g.step.id).name)} emporte quelqu’un</h1><p>Choisissez qui sort aussi.</p>${suspects(Engine.alive(g))}<div class="foot"><button class="btn" id="go-vote" data-a="avenge" ${ui.pick ? '' : 'disabled'}>Se venger</button></div></div>`],
  end: g => {
    const w = g.winner, inf = g.players.filter(p => p.role !== 'C' && p.alive);
    const title = w === 'C' ? 'Les civils ont gagné' : w === 'W' ? `${esc(who(g.guesser).name)} a trouvé le mot !` : inf.length > 1 ? 'Les infiltrés ont gagné' : `${esc(inf[0].name)} vous a tous eus`;
    return ['', `<div class="col">${gameTop(plural(g.round, 'tour'))}<h1 tabindex="-1">${title}</h1>
      <div class="pair"><div>Mot des civils<strong lang="fr">${esc(g.civil)}</strong></div><div>Mot undercover<strong lang="fr">${esc(g.under)}</strong></div></div>
      <section class="card"><ul class="order">${[...g.players].sort((a, b) => g.points[b.id] - g.points[a.id]).map(p => `<li><span class="face">${Avatars.svg(p.av)}</span><b>${esc(p.name)}<span class="small" style="display:block;font-weight:500">${ROLE[p.role]}${p.power ? `, ${POWER[p.power][0].toLowerCase()}` : ''}</span></b><span class="pts">${g.points[p.id] ? "+" : ""}${g.points[p.id]}</span></li>`).join('')}</ul></section>
      <div class="foot stack"><button class="btn hot" data-a="start">Rejouer avec un nouveau mot</button><div class="row"><button class="link grow" data-a="go" data-v="setup">Changer les réglages</button><button class="link grow" data-a="go" data-v="scores">Voir les scores</button></div></div></div>`];
  },
};
const mmss = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

const render = (move = false) => {
  if (S.screen === 'game' && !G()) S.screen = 'home';
  fixRoles();
  const [cls, html] = V[S.screen]();
  const keep = document.activeElement?.closest('#app') && !move ? document.activeElement : null;
  const sel = keep?.id ? '#' + CSS.escape(keep.id) : keep?.dataset.a ? `[data-a="${keep.dataset.a}"][data-v="${keep.dataset.v ?? ''}"]` : null;
  document.body.className = cls || (S.cfg.adult ? 'hard' : '');
  $('#app').innerHTML = html;
  if (move) { scrollTo(0, 0); $('h1')?.focus({ preventScroll: true }); } else if (sel) $(sel)?.focus({ preventScroll: true });
  save();
};
const show = screen => { S.screen = screen; ui.pick = null; render(true); };
// Un gage ne revient pas avant que tous soient passés.
const drawGage = () => {
  let left = GAGES.filter(x => !S.gagesUsed.includes(x));
  if (!left.length) { S.gagesUsed = []; left = GAGES; }
  G().step.gage = Engine.shuffle(left)[0];
  S.gagesUsed.push(G().step.gage);
};
const step = () => { stopClock(); Object.assign(ui, { pick: null, seen: false, ready: false, left: S.cfg.timer * 60 }); if (G()?.phase === 'out' && S.cfg.adult && S.cfg.gages) drawGage(); bank(); render(true); };
// Les points sont versés une seule fois, à l'arrivée sur l'écran de fin.
const bank = () => {
  const g = G();
  if (g?.phase !== 'end' || g.banked) return;
  g.banked = true; S.games++;
  g.players.forEach(p => {
    const r = S.roster.find(x => x.id === p.id);
    if (!r) return;
    r.score += g.points[p.id];
    if ((g.winner === 'C' && p.role === 'C') || (g.winner === 'I' && p.role !== 'C' && p.alive) || g.guesser === p.id) r.wins++;
  });
};

let toastT;
const toast = t => { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('on'), 2600); };
const ask = html => { const d = $('#dlg'); d.innerHTML = html; if (!d.open) d.showModal(); };
const confirmBox = (title, text, yes, act) => ask(`<h2 id="dlg-t">${title}</h2><p>${text}</p><div class="stack"><button class="btn hot" data-a="${act}">${yes}</button><button class="btn alt" style="box-shadow:inset 0 0 0 2px" data-a="shut">Annuler</button></div>`);
const buzz = ms => navigator.vibrate?.(ms);

const paintClock = () => { const c = $('#clock'); if (!c) return; c.classList.toggle('late', ui.left <= 10); c.children[0].textContent = mmss(ui.left); c.children[1].textContent = ui.tick ? 'Pause' : ui.left ? 'Lancer le débat' : 'Relancer'; };
const stopClock = () => { clearInterval(ui.tick); ui.tick = null; };
const startClock = () => {
  if (!ui.left) ui.left = S.cfg.timer * 60;
  const end = Date.now() + ui.left * 1000;
  ui.tick = setInterval(() => {
    ui.left = Math.max(0, Math.round((end - Date.now()) / 1000));
    if (!ui.left) { stopClock(); buzz([200, 100, 200]); toast('Temps écoulé, votez !'); }
    paintClock();
  }, 250);
};
const stayAwake = async () => { try { await navigator.wakeLock?.request('screen'); } catch { /* refusé : sans conséquence */ } };

const start = () => {
  const names = S.roster.map(label);
  const twin = names.find((n, i) => names.findIndex(m => m.toLowerCase() === n.toLowerCase()) !== i);
  if (twin) return toast(`Deux joueurs s’appellent ${twin}.`);
  const words = pool();
  if (!words.length) return show('setup');
  const { pair, used } = Engine.pickPair(words, S.used);
  S.used = used;
  S.game = Engine.create(S.roster.map((r, i) => ({ id: r.id, name: names[i], av: r.av })), S.cfg, pair);
  S.screen = 'game';
  stayAwake(); step();
};

const A = {
  go: v => show(v),
  adult: () => {
    if (!S.cfg.adult) return confirmBox('Réservé aux adultes', 'Mots sexuels explicites, humour noir et gages osés. Tout le monde autour de la table a 18 ans ou plus et accepte de jouer ainsi ?', 'Oui, tous majeurs et d’accord', 'adultOn');
    S.cfg.adult = false;
    S.cfg.packs = S.cfg.softPacks || fresh().cfg.packs;
    render(true);
  },
  adultOn: () => { $('#dlg').close(); S.cfg.softPacks = S.cfg.packs; S.cfg.adult = true; S.cfg.packs = ['soiree', 'hard', 'extreme']; render(true); },
  gage: () => { drawGage(); render(); },
  shut: () => $('#dlg').close(),
  start: () => (G() && G().phase !== 'end' ? confirmBox('Une partie est en cours', 'Elle sera abandonnée, sans aucun point.', 'Nouvelle partie', 'restart') : start()),
  restart: () => { $('#dlg').close(); start(); },
  quit: () => (G().phase === 'end' ? show('home') : confirmBox('Quitter la partie ?', 'Elle reste en pause : vous pourrez la reprendre depuis l’accueil.', 'Quitter', 'leave')),
  leave: () => { $('#dlg').close(); stopClock(); show('home'); },
  add: () => {
    const free = [...Array(Avatars.count).keys()].filter(i => !S.roster.some(r => r.av === i));
    const r = { id: uid(), name: '', av: free.length ? free[0] : S.roster.length % Avatars.count, score: 0, wins: 0 };
    S.roster.push(r); render(); $('#n-' + r.id).focus();
  },
  del: v => { S.roster = S.roster.filter(r => r.id !== v); render(); },
  up: v => { const i = S.roster.findIndex(r => r.id === v); if (i > 0) [S.roster[i - 1], S.roster[i]] = [S.roster[i], S.roster[i - 1]]; render(); },
  face: v => {
    const r = S.roster.find(x => x.id === v);
    for (let k = 1; k <= Avatars.count; k++) { const a = (r.av + k) % Avatars.count; if (!S.roster.some(x => x.av === a) || k === Avatars.count) { r.av = S.roster.length >= Avatars.count ? (r.av + 1) % Avatars.count : a; break; } }
    render();
  },
  role: v => { S.cfg.auto = false; S.cfg[v[0]] += v[1] === '+' ? 1 : -1; render(); },
  auto: () => { S.cfg.auto = true; render(); },
  pack: v => { const p = S.cfg.packs; S.cfg.packs = p.includes(v) ? p.filter(x => x !== v) : [...p, v]; render(); },
  timer: v => { S.cfg.timer = +v; render(); },
  delpair: v => { S.custom.splice(+v, 1); if (!S.custom.length) S.cfg.packs = S.cfg.packs.filter(x => x !== 'custom'); render(); },
  reset: () => confirmBox('Tout remettre à zéro ?', 'Les points et les victoires de tous les joueurs seront effacés.', 'Effacer les scores', 'wipe'),
  wipe: () => { S.roster.forEach(r => { r.score = r.wins = 0; }); S.games = 0; $('#dlg').close(); render(true); },
  dealt: () => { const g = G(); if (++g.deal >= g.players.length) Engine.startRound(g); step(); },
  clock: () => { if (ui.tick) stopClock(); else startClock(); paintClock(); },
  forgot: () => ask(`<h2 id="dlg-t">Qui a oublié son mot ?</h2><p>Prenez le téléphone à l’abri des regards.</p><div class="stack">${Engine.alive(G()).map(p => `<button class="chip" data-a="recall" data-v="${p.id}">${esc(p.name)}</button>`).join('')}<button class="link" data-a="shut">Fermer</button></div>`),
  recall: v => ask(`<h2 id="dlg-t">Pour ${esc(who(v).name)} seulement</h2><div class="stack">${holdCard(who(v))}<button class="btn" data-a="shut">C’est bon</button></div>`),
  vote: () => { const g = G(); if (g.secret) Engine.startVote(g); else { g.phase = 'vote'; g.ballot = null; } step(); },
  back: () => { G().phase = 'talk'; step(); },
  none: () => { Engine.startRound(G()); step(); },
  ready: () => { ui.ready = true; render(true); },
  pick: v => { ui.pick = v; document.querySelectorAll('.sus').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v)); const b = $('#go-vote'); b.disabled = false; if (b.dataset.a === 'elim') b.textContent = `Éliminer ${who(v).name}`; },
  cast: () => { Engine.castVote(G(), ui.pick); step(); },
  tallied: () => {
    const g = G(), { top: t } = Engine.tally(g.ballot.votes);
    if (t.length === 1) Engine.eliminate(g, t[0]); else if (!g.ballot.revote) Engine.startVote(g, t); else Engine.startRound(g);
    step();
  },
  elim: () => { buzz(60); Engine.eliminate(G(), ui.pick); step(); },
  avenge: () => { Engine.eliminate(G(), ui.pick, 'revenge'); step(); },
  next: () => { Engine.advance(G()); step(); },
  accept: () => { Engine.acceptGuess(G()); step(); },
};

document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && !b.disabled) A[b.dataset.a](b.dataset.v); });
document.addEventListener('input', e => {
  const t = e.target;
  if (t.dataset.name) { S.roster.find(r => r.id === t.dataset.name).name = t.value; save(); }
  if (t.dataset.c) { S.cfg[t.dataset.c] = t.checked; save(); }
});
document.addEventListener('submit', e => {
  e.preventDefault();
  if (e.target.id === 'guess-form') {
    const v = $('#guess').value.trim();
    if (!v) return $('#guess').focus();
    Engine.guess(G(), v); step();
  } else {
    const pair = [$('#wa').value.trim(), $('#wb').value.trim()];
    if (!pair[0] || !pair[1]) return toast('Il faut deux mots.');
    if (pair[0].toLowerCase() === pair[1].toLowerCase()) return toast('Les deux mots doivent être différents.');
    if (S.custom.some(p => Engine.key(p) === Engine.key(pair))) return toast('Cette paire existe déjà.');
    S.custom.unshift(pair);
    if (!S.cfg.packs.includes('custom')) S.cfg.packs.push('custom');
    render(true); $('#wa').focus();
  }
});

// Lecture du secret : le mot n'est dans la page que pendant l'appui.
let held = null;
const open = el => { if (held) return; held = el; el.classList.add('open'); el.innerHTML = secretHTML(who(el.dataset.p)); buzz(15); };
const hide = () => {
  if (!held) return;
  held.classList.remove('open');
  held.innerHTML = `${EYE}<b>Maintenez pour relire</b><span class="small">Relâchez pour cacher</span>`;
  held = null;
  ui.seen = true;
  const n = $('#next'); if (n) n.disabled = false;
};
document.addEventListener('pointerdown', e => { const h = e.target.closest('#hold'); if (h && e.isPrimary && !e.button) { try { h.setPointerCapture(e.pointerId); } catch { /* pointeur déjà relâché */ } open(h); } });
for (const t of ['pointerup', 'pointercancel']) document.addEventListener(t, hide);
document.addEventListener('keydown', e => {
  if (e.target.id === 'hold' && [' ', 'Enter'].includes(e.key)) { e.preventDefault(); open(e.target); }
  if (e.target.dataset?.name && e.key === 'Enter') { const all = [...document.querySelectorAll('[data-name]')]; (all[all.indexOf(e.target) + 1] || e.target).focus(); }
});
document.addEventListener('keyup', e => { if ([' ', 'Enter'].includes(e.key)) hide(); });
document.addEventListener('contextmenu', e => { if (e.target.closest('#hold')) e.preventDefault(); });
addEventListener('blur', hide);
document.addEventListener('visibilitychange', () => { if (document.hidden) hide(); else if (S.screen === 'game') stayAwake(); });
$('#dlg').addEventListener('close', () => { hide(); $('#dlg').innerHTML = ''; });

const boot = d => {
  const saved = d?.S || read();
  if (saved?.roster) { const f = fresh(); S = { ...f, ...saved, cfg: { ...f.cfg, ...saved.cfg } }; }
  ui.left = S.cfg.timer * 60;
  render();
};
const hot = window.claude?.hot;
hot?.snapshot?.(() => ({ S }));
if (hot?.ready) hot.ready(boot); else boot(hot?.data);
if ('serviceWorker' in navigator && location.protocol === 'https:' && !window.claude) navigator.serviceWorker.register('sw.js').catch(() => {});
}
