// Règles du jeu, sans aucun affichage. Toutes les fonctions modifient l'objet `g` sérialisable.
var Engine = (() => {
  const rnd = n => Math.floor(Math.random() * n);
  const shuffle = a => {
    a = [...a];
    for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  };
  const POINTS = { C: 2, U: 10, W: 6, fool: 4 };
  const MIN = 3, MAX = 20, MIN_POWERS = 5;

  // Les civils restent toujours strictement majoritaires au départ.
  const maxInfiltrators = n => Math.floor((n - 1) / 2);
  const suggest = n => {
    const w = n >= 12 ? 2 : n >= 5 ? 1 : 0;
    return { u: Math.max(1, Math.min(maxInfiltrators(n), Math.round(n / 2.8)) - w), w };
  };
  const clampRoles = (n, u, w) => {
    const m = maxInfiltrators(n);
    w = Math.min(Math.max(0, w), m);
    u = Math.min(Math.max(0, u), m - w);
    if (u + w === 0) u = 1;
    return { u, w };
  };

  const key = pair => pair.join('/');
  // Tire une paire jamais jouée ; quand tout est épuisé, on repart de zéro.
  const pickPair = (pool, used) => {
    let left = pool.filter(p => !used.includes(key(p)));
    if (!left.length) { const keys = pool.map(key); used = used.filter(k => !keys.includes(k)); left = pool; }
    const pair = left[rnd(left.length)];
    return { pair, used: [...used, key(pair)] };
  };

  const byId = (g, id) => g.players.find(p => p.id === id);
  const alive = g => g.players.filter(p => p.alive);

  const create = (roster, cfg, pair) => {
    const n = roster.length;
    const { u, w } = clampRoles(n, cfg.u, cfg.w);
    const roles = shuffle([...Array(u).fill('U'), ...Array(w).fill('W'), ...Array(n - u - w).fill('C')]);
    const [civil, under] = shuffle(pair);
    const players = roster.map((r, i) => ({
      id: r.id, name: r.name, av: r.av, role: roles[i], alive: true, power: null,
      word: roles[i] === 'C' ? civil : roles[i] === 'U' ? under : null,
    }));
    if (n >= MIN_POWERS) {
      const free = shuffle(players);
      if (cfg.lovers) { const a = free.pop(), b = free.pop(); a.power = b.power = 'lover'; a.lover = b.id; b.lover = a.id; }
      if (cfg.revenge) free.pop().power = 'revenge';
      if (cfg.fool) free.pop().power = 'fool';
    }
    return { players, civil, under, u, w, mimeOn: !!cfg.mime, secret: !!cfg.secret, round: 0, phase: 'deal', deal: 0, queue: [], log: [], winner: null };
  };

  // Tour de table depuis une personne au hasard, jamais Mr. White en premier.
  const startRound = g => {
    const a = alive(g);
    const starts = a.map((p, i) => i).filter(i => a[i].role !== 'W');
    const s = starts.length ? starts[rnd(starts.length)] : 0;
    g.order = [...a.slice(s), ...a.slice(0, s)].map(p => p.id);
    g.mime = g.mimeOn ? g.order[rnd(g.order.length)] : null;
    g.round++;
    g.phase = 'talk';
    g.ballot = null;
  };

  const outcome = g => {
    const a = alive(g), civ = a.filter(p => p.role === 'C').length, inf = a.length - civ;
    return inf === 0 ? 'C' : civ <= 1 ? 'I' : null;
  };

  const startVote = (g, among) => {
    g.phase = 'vote';
    g.ballot = { voters: alive(g).map(p => p.id), i: 0, votes: [], among: among || null, revote: !!among };
  };
  const castVote = (g, target) => { g.ballot.votes.push(target); g.ballot.i++; if (g.ballot.i >= g.ballot.voters.length) g.phase = 'tally'; };
  const tally = votes => {
    const c = {};
    votes.forEach(v => { c[v] = (c[v] || 0) + 1; });
    const max = Math.max(...Object.values(c));
    return { counts: c, top: votes.filter((v, i) => c[v] === max && votes.indexOf(v) === i) };
  };

  const kill = (g, id, cause) => {
    const p = byId(g, id);
    if (!p.alive) return;
    p.alive = false;
    g.log.push({ round: g.round, id, cause });
    if (p.power === 'fool' && cause === 'vote' && g.round === 1) p.foolWin = true;
    g.queue.push({ t: 'out', id, cause });
    if (p.role === 'W') g.queue.push({ t: 'guess', id });
    if (p.power === 'revenge') g.queue.push({ t: 'revenge', id });
    if (p.lover) kill(g, p.lover, 'love');
  };

  const finish = (g, winner) => {
    g.winner = winner;
    g.phase = 'end';
    g.queue = [];
    g.points = {};
    g.players.forEach(p => {
      let n = p.foolWin ? POINTS.fool : 0;
      if (winner === 'C' && p.role === 'C') n += POINTS.C;
      if (winner === 'I' && p.role !== 'C' && p.alive) n += POINTS[p.role];
      if (winner === 'W' && p.id === g.guesser) n += POINTS.W;
      g.points[p.id] = n;
    });
  };

  // Passe à l'étape suivante de la file, sinon fin de partie ou nouveau tour.
  const advance = g => {
    for (;;) {
      const step = g.queue.shift();
      if (!step) break;
      if (step.t === 'revenge' && outcome(g)) continue;
      g.phase = step.t;
      g.step = step;
      return;
    }
    const o = outcome(g);
    if (o) finish(g, o); else startRound(g);
  };
  const eliminate = (g, id, cause = 'vote') => { kill(g, id, cause); advance(g); };

  const norm = s => s.toLowerCase().replace(/œ/g, 'oe').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ').trim().replace(/^(le|la|les|l|un|une|des|du|de la)\s+/, '')
    .split(' ').map(w => (w.length > 3 ? w.replace(/[sx]$/, '') : w)).join('');
  const distance = (a, b) => {
    let row = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) {
      const next = [i];
      for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] !== b[j - 1]));
      row = next;
    }
    return row[b.length];
  };
  const matches = (guess, word) => {
    const a = norm(guess), b = norm(word);
    return !!a && distance(a, b) <= (b.length >= 9 ? 2 : b.length >= 5 ? 1 : 0);
  };
  const guess = (g, text) => {
    const ok = matches(text, g.civil) && !(norm(text) === norm(g.under));
    if (ok) acceptGuess(g); else g.step.wrong = text;
    return ok;
  };
  const acceptGuess = g => { g.guesser = g.step.id; finish(g, 'W'); };

  return { MIN, MAX, MIN_POWERS, POINTS, shuffle, maxInfiltrators, suggest, clampRoles, key, pickPair, byId, alive, create, startRound, outcome, startVote, castVote, tally, eliminate, advance, matches, guess, acceptGuess };
})();
if (typeof module !== 'undefined') module.exports = Engine;
