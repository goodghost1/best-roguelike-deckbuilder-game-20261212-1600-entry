// Ash wraiths of the burning tower. Each enemy telegraphs its next move as an
// intent badge above its head — sword + number, shield, flame buff, or a
// debuff sigil — so a screenshot always shows what is about to happen.
// Moves: { kind: 'attack'|'multi'|'block'|'buff'|'debuff'|'summon', ... }.

export const ENEMIES = {
  cinder_imp: {
    name: 'Cinder Imp', hp: [18, 23], art: 'imp', hue: 18, scale: 0.82,
    moves: [
      { kind: 'attack', dmg: 5, w: 3 },
      { kind: 'attack', dmg: 4, hits: 2, w: 2 },
      { kind: 'buff', strength: 2, w: 1 },
    ],
  },
  soot_hound: {
    name: 'Soot Hound', hp: [24, 30], art: 'hound', hue: 265, scale: 0.9,
    moves: [
      { kind: 'attack', dmg: 6, w: 3 },
      { kind: 'debuff', weak: 1, w: 1 },
      { kind: 'attack', dmg: 9, w: 1 },
    ],
  },
  ash_acolyte: {
    name: 'Ash Acolyte', hp: [22, 27], art: 'acolyte', hue: 190, scale: 0.95,
    moves: [
      { kind: 'buff', strength: 2, w: 2 },
      { kind: 'attack', dmg: 7, w: 3 },
      { kind: 'block', block: 9, w: 1 },
    ],
  },
  bell_wraith: {
    name: 'Bell Wraith', hp: [33, 39], art: 'wraith', hue: 45, scale: 1.0,
    moves: [
      { kind: 'attack', dmg: 8, w: 2 },
      { kind: 'debuff', vuln: 2, w: 1 },
      { kind: 'multi', dmg: 3, hits: 3, w: 2 },
    ],
  },
  coal_golem: {
    name: 'Coal Golem', hp: [44, 52], art: 'golem', hue: 8, scale: 1.12,
    moves: [
      { kind: 'block', block: 12, w: 1 },
      { kind: 'attack', dmg: 11, w: 3 },
      { kind: 'buff', strength: 3, w: 1 },
    ],
  },
  smoke_dancer: {
    name: 'Smoke Dancer', hp: [27, 33], art: 'dancer', hue: 320, scale: 0.95,
    moves: [
      { kind: 'multi', dmg: 2, hits: 4, w: 2 },
      { kind: 'attack', dmg: 9, w: 2 },
      { kind: 'debuff', weak: 2, w: 1 },
    ],
  },
  // Elite: the toll-keeper of the middle floors.
  toll_keeper: {
    name: 'The Toll-Keeper', hp: [80, 88], art: 'tollkeeper', hue: 36, scale: 1.25, elite: true,
    moves: [
      { kind: 'attack', dmg: 12, w: 3 },
      { kind: 'block', block: 16, w: 1 },
      { kind: 'multi', dmg: 5, hits: 3, w: 2 },
      { kind: 'buff', strength: 2, w: 1 },
    ],
  },
  // Boss at the tower top: two phases, summons imps when the bell cracks.
  pyre_sovereign: {
    name: 'Pyre Sovereign', hp: [150, 150], art: 'sovereign', hue: 14, scale: 1.27, boss: true,
    moves: [
      { kind: 'attack', dmg: 14, w: 3 },
      { kind: 'multi', dmg: 4, hits: 4, w: 2 },
      { kind: 'debuff', vuln: 2, w: 1 },
      { kind: 'buff', strength: 3, w: 1 },
      { kind: 'block', block: 20, w: 1 },
    ],
  },
};

// Encounter tables by floor band (1-based rows of the map).
export function encounterFor(rng, floor, kind) {
  if (kind === 'boss') return ['pyre_sovereign'];
  if (kind === 'elite') return floor >= 6 ? ['toll_keeper', 'cinder_imp'] : ['toll_keeper'];
  if (floor <= 2) return rng.pick([['cinder_imp'], ['soot_hound'], ['cinder_imp', 'cinder_imp'], ['ash_acolyte']]);
  if (floor <= 4) return rng.pick([
    ['soot_hound', 'cinder_imp'], ['bell_wraith'], ['ash_acolyte', 'cinder_imp'],
    ['smoke_dancer'], ['coal_golem'],
  ]);
  return rng.pick([
    ['bell_wraith', 'ash_acolyte'], ['coal_golem', 'cinder_imp'], ['smoke_dancer', 'soot_hound'],
    ['bell_wraith', 'smoke_dancer'], ['coal_golem', 'ash_acolyte'],
  ]);
}

export function spawnEnemy(rng, id) {
  const def = ENEMIES[id];
  const hp = rng.int(def.hp[0], def.hp[1]);
  return {
    id, name: def.name, art: def.art, hue: def.hue, scale: def.scale,
    elite: !!def.elite, boss: !!def.boss,
    hp, maxHp: hp, block: 0, strength: 0, burn: 0, vuln: 0, weak: 0,
    intent: null, lastMove: -1, phase: 1,
  };
}

// Pick the next telegraphed move; never the same buff twice in a row.
export function rollIntent(rng, enemy) {
  const def = ENEMIES[enemy.id];
  let idx = 0;
  for (let tries = 0; tries < 8; tries++) {
    const move = rng.weighted(def.moves.map((m, i) => [i, m.w ?? 1]));
    idx = move;
    if (idx !== enemy.lastMove || def.moves[idx].kind === 'attack') break;
  }
  enemy.lastMove = idx;
  enemy.intent = { ...def.moves[idx] };
  return enemy.intent;
}

export function intentLabel(intent, enemy) {
  if (!intent) return '';
  const str = enemy?.strength ?? 0;
  switch (intent.kind) {
    case 'attack': return `${intent.dmg + str}`;
    case 'multi': return `${intent.dmg + str}×${intent.hits}`;
    case 'block': return `${intent.block}`;
    case 'buff': return `+${intent.strength} STR`;
    case 'debuff': return intent.vuln ? `${intent.vuln} VULN` : `${intent.weak} WEAK`;
    default: return '';
  }
}
