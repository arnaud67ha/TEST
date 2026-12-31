const test = require('node:test');
const assert = require('node:assert/strict');
const E = require('../engine.js');
const PACKS = require('../words.js');

const roster = n => Array.from({ length: n }, (_, i) => ({ id: 'p' + i, name: 'J' + i, av: i }));
const make = (roles, extra = {}) => {
  const g = E.create(roster(roles.length), { u: 1, w: 0 }, ['Café', 'Thé']);
  g.players.forEach((p, i) => { p.role = roles[i]; p.power = null; Object.assign(p, extra[i]); });
  g.civil = 'Café'; g.under = 'Thé';
  E.startRound(g);
  return g;
};

test('les paires sont valides et uniques', () => {
  const seen = new Set();
  for (const p of PACKS) for (const pair of p.pairs) {
    assert.equal(pair.length, 2, pair.join('/'));
    assert.ok(pair[0].trim() && pair[1].trim() && pair[0] !== pair[1]);
    const k = [...pair].sort().join('/');
    assert.ok(!seen.has(k), 'doublon ' + k);
    seen.add(k);
    assert.ok(!E.matches(pair[0], pair[1]), 'mots trop proches pour Mr. White : ' + k);
  }
  assert.ok(seen.size >= 250, 'total ' + seen.size);
});

test('les compositions gardent une majorité de civils', () => {
  for (let n = E.MIN; n <= E.MAX; n++) {
    const s = E.suggest(n);
    assert.deepEqual(E.clampRoles(n, s.u, s.w), s);
    for (let u = 0; u < 12; u++) for (let w = 0; w < 12; w++) {
      const c = E.clampRoles(n, u, w);
      assert.ok(c.u + c.w >= 1 && c.u + c.w < n - c.u - c.w);
    }
  }
});

test('Mr. White ne parle jamais en premier', () => {
  const g = make('CWCUC');
  for (let i = 0; i < 200; i++) { E.startRound(g); assert.notEqual(g.order[0], 'p1'); assert.equal(g.order.length, 5); }
});

test('les civils gagnent quand le dernier infiltré sort', () => {
  const g = make('CCCU');
  E.eliminate(g, 'p3'); assert.equal(g.phase, 'out');
  E.advance(g); assert.equal(g.winner, 'C');
  assert.deepEqual(g.points, { p0: 2, p1: 2, p2: 2, p3: 0 });
});

test("les infiltrés gagnent quand il reste un civil", () => {
  const g = make('CCU');
  E.eliminate(g, 'p0'); E.advance(g);
  assert.equal(g.winner, 'I'); assert.equal(g.points.p2, 10);
});

test('Mr. White devine ou échoue', () => {
  let g = make('CCCW');
  E.eliminate(g, 'p3'); E.advance(g); assert.equal(g.phase, 'guess');
  assert.equal(E.guess(g, 'thé'), false);
  E.advance(g); assert.equal(g.winner, 'C');
  g = make('CCCW');
  E.eliminate(g, 'p3'); E.advance(g);
  assert.equal(E.guess(g, 'le cafe'), true);
  assert.equal(g.winner, 'W'); assert.equal(g.points.p3, 6);
});

test('amoureux, vengeance et bouffon', () => {
  let g = make('CCCCUU', { 0: { lover: 'p4', power: 'lover' }, 4: { lover: 'p0', power: 'lover' } });
  E.eliminate(g, 'p0');
  assert.equal(E.byId(g, 'p4').alive, false);
  E.advance(g); assert.equal(g.step.cause, 'love');
  E.advance(g); assert.equal(g.phase, 'talk'); assert.equal(g.round, 2);

  g = make('CCCCU', { 0: { power: 'revenge' } });
  E.eliminate(g, 'p0'); E.advance(g); assert.equal(g.phase, 'revenge');
  E.eliminate(g, 'p4', 'revenge'); E.advance(g); assert.equal(g.winner, 'C');

  g = make('CCCCU', { 0: { power: 'fool' } });
  E.eliminate(g, 'p0'); E.advance(g); E.eliminate(g, 'p4'); E.advance(g);
  assert.equal(g.points.p0, 6);
});

test('dépouillement et égalité', () => {
  assert.deepEqual(E.tally(['a', 'b', 'a']).top, ['a']);
  assert.deepEqual(E.tally(['a', 'b']).top, ['a', 'b']);
});

test('aucune paire ne revient avant épuisement', () => {
  const pool = [['a', 'b'], ['c', 'd'], ['e', 'f']];
  let used = []; const got = new Set();
  for (let i = 0; i < 3; i++) { const r = E.pickPair(pool, used); used = r.used; got.add(E.key(r.pair)); }
  assert.equal(got.size, 3);
  assert.equal(E.pickPair(pool, used).used.length, 1);
});

test('2000 parties au hasard se terminent toujours', () => {
  for (let k = 0; k < 2000; k++) {
    const n = 3 + k % 18, s = E.suggest(n);
    const g = E.create(roster(n), { ...s, lovers: k % 2, revenge: k % 3, fool: 1, mime: 1 }, ['x', 'y']);
    E.startRound(g);
    let guard = 0;
    while (g.phase !== 'end') {
      assert.ok(++guard < 200);
      const a = E.alive(g), t = a[Math.floor(Math.random() * a.length)];
      if (g.phase === 'talk') E.eliminate(g, t.id);
      else if (g.phase === 'revenge') E.eliminate(g, t.id, 'revenge');
      else E.advance(g);
    }
    assert.ok(['C', 'I'].includes(g.winner));
  }
});
