// EMBERDECK run engine: deck, hand, energy, flame, enemies with intents, and
// the room map that ends the run. Pure state transitions — the renderer reads
// `state`, main.js wires clicks and keys to these actions. Every action
// returns floaters ({target, text, kind}) the renderer animates.

import { CARDS, STARTER_DECK, RELICS, cardView, rollRewardCards } from './cards.js';
import { ENEMIES, encounterFor, spawnEnemy, rollIntent } from './enemies.js';
import { generateMap, nodeById, reachableNodes } from './map.js';

export const FLAME_MAX = 10;
export const isBright = (s) => s.flame >= 7;
export const isDim = (s) => s.flame <= 2;

export function newRun(rng, seed) {
  return {
    seed, rng,
    screen: 'title',
    hp: 80, maxHp: 80, gold: 99,
    deck: STARTER_DECK.map((id) => ({ id, up: false })),
    relics: [],
    map: generateMap(rng),
    currentNode: null,
    path: [],
    floor: 0,
    combat: null,
    reward: null,
    shop: null,
    event: null,
    log: 'The tower is burning. Climb, keeper.',
    kills: 0, cardsPlayed: 0, turns: 0,
    overlay: null, // 'deck' | 'help' | null
    selectedCard: -1,
    shake: 0,
  };
}

const hasRelic = (s, id) => s.relics.includes(id);

function gainRelic(s, id, floaters) {
  if (!id || hasRelic(s, id)) return;
  s.relics.push(id);
  if (id === 'iron_lantern') { s.maxHp += 12; s.hp = Math.min(s.maxHp, s.hp + 12); }
  floaters.push({ target: 'player', text: RELICS[id].name, kind: 'relic' });
}

function rollRelic(s) {
  const pool = Object.keys(RELICS).filter((id) => !hasRelic(s, id));
  return pool.length ? s.rng.pick(pool) : null;
}

// ---- map movement ---------------------------------------------------------
export function enterNode(s, nodeId) {
  const node = nodeById(s.map, nodeId);
  if (!node) return [];
  const reachable = reachableNodes(s.map, s.currentNode).some((n) => n.id === nodeId);
  if (!reachable) return [];
  node.visited = true;
  s.currentNode = nodeId;
  s.path.push(nodeId);
  s.floor = node.row + 1;
  const floaters = [];
  if (node.type === 'combat' || node.type === 'elite' || node.type === 'boss') {
    startCombat(s, node.type);
  } else if (node.type === 'rest') {
    s.screen = 'rest';
    s.log = 'A sheltered landing. The flame steadies.';
  } else if (node.type === 'shop') {
    openShop(s);
  } else if (node.type === 'treasure') {
    const relic = rollRelic(s);
    gainRelic(s, relic, floaters);
    s.screen = 'treasure';
    s.reward = { relic, gold: 0, cards: [], picked: true };
    s.log = relic ? `The chest holds the ${RELICS[relic].name}.` : 'The chest is empty but for ash.';
  } else if (node.type === 'event') {
    openEvent(s);
  }
  return floaters;
}

export function backToMap(s) {
  s.screen = 'map';
  s.combat = null;
  s.reward = null;
  s.shop = null;
  s.event = null;
  s.selectedCard = -1;
  s.log = s.floor >= 8 ? 'One room remains. The Sovereign waits.' : 'Choose the next room, keeper.';
}

// ---- combat ---------------------------------------------------------------
function startCombat(s, kind) {
  const ids = encounterFor(s.rng, s.floor, kind);
  const enemies = ids.map((id) => spawnEnemy(s.rng, id));
  enemies.forEach((e) => rollIntent(s.rng, e));
  s.combat = {
    kind,
    enemies,
    drawPile: s.rng.shuffle(s.deck.map((c) => ({ ...c }))),
    hand: [], discardPile: [], exhaustPile: [],
    energy: 3, maxEnergy: 3,
    block: hasRelic(s, 'brass_key') ? 6 : 0,
    strength: 0, plating: 0, flameFloor: 0,
    turn: 1, phase: 'player',
    banner: kind === 'boss' ? 'THE PYRE SOVEREIGN' : kind === 'elite' ? 'ELITE — THE TOLL-KEEPER' : null,
  };
  s.flame = hasRelic(s, 'oil_can') ? 7 : 5;
  if (hasRelic(s, 'thick_gloves')) s.combat.energy += 1;
  drawCards(s, 5 + (hasRelic(s, 'spare_wick') ? 1 : 0));
  s.screen = 'combat';
  s.selectedCard = -1;
  s.log = kind === 'boss'
    ? 'The Sovereign turns. Every intent is a sentence.'
    : `${enemies.map((e) => e.name).join(' and ')} block${enemies.length === 1 ? 's' : ''} the stair.`;
}

function drawCards(s, n) {
  const c = s.combat;
  for (let i = 0; i < n; i++) {
    if (c.hand.length >= 10) return;
    if (c.drawPile.length === 0) {
      if (c.discardPile.length === 0) return;
      c.drawPile = s.rng.shuffle(c.discardPile);
      c.discardPile = [];
    }
    c.hand.push(c.drawPile.pop());
  }
}

function setFlame(s, delta) {
  const floor = s.combat?.flameFloor ?? 0;
  s.flame = Math.max(floor, Math.min(FLAME_MAX, s.flame + delta));
}

function damageEnemy(s, enemy, raw, floaters, source = 'card') {
  let dmg = raw;
  if (source === 'card') {
    dmg += s.combat.strength;
    if (isBright(s)) dmg += 2;
    if (s.combat.playerWeak > 0) dmg = Math.floor(dmg * 0.75);
  }
  if (enemy.vuln > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(enemy.block, dmg);
  enemy.block -= blocked;
  const dealt = dmg - blocked;
  enemy.hp -= dealt;
  floaters.push({
    target: enemy, text: blocked && !dealt ? 'Blocked' : `-${dealt}`,
    kind: dealt >= 16 ? 'big' : 'dmg',
  });
  if (dealt >= 16) s.shake = 1;
  return dealt;
}

function damagePlayer(s, raw, floaters) {
  const c = s.combat;
  if (c.playerVuln > 0) raw = Math.floor(raw * 1.5);
  const blocked = Math.min(c.block, raw);
  c.block -= blocked;
  const dealt = raw - blocked;
  s.hp -= dealt;
  floaters.push({ target: 'player', text: dealt ? `-${dealt}` : 'Blocked', kind: dealt >= 12 ? 'big' : 'hurt' });
  if (dealt >= 12) s.shake = 1;
  return dealt;
}

export function playable(s, handIndex) {
  const c = s.combat;
  if (!c || c.phase !== 'player') return false;
  const inst = c.hand[handIndex];
  if (!inst) return false;
  return cardView(inst).cost <= c.energy;
}

// Play hand[handIndex] at enemies[targetIndex] (ignored for untargeted cards).
export function playCard(s, handIndex, targetIndex = 0) {
  const c = s.combat;
  const floaters = [];
  if (!playable(s, handIndex)) return floaters;
  const inst = c.hand[handIndex];
  const card = cardView(inst);
  const living = c.enemies.filter((e) => e.hp > 0);
  if (card.target === 'enemy' && !living.length) return floaters;
  let target = c.enemies[targetIndex];
  if (card.target === 'enemy' && (!target || target.hp <= 0)) target = living[0];

  c.energy -= card.cost;
  c.hand.splice(handIndex, 1);
  s.cardsPlayed++;
  setFlame(s, card.flame);
  const fx = card.fx;

  const targets = card.target === 'all' ? living : card.target === 'enemy' ? [target] : [];
  for (const enemy of targets) {
    const hits = fx.hits ?? 1;
    for (let h = 0; h < hits && enemy.hp > 0; h++) {
      if (fx.dmg) damageEnemy(s, enemy, fx.dmg, floaters);
    }
    if (fx.burn) { enemy.burn += fx.burn; floaters.push({ target: enemy, text: `${fx.burn} Burn`, kind: 'burn' }); }
    if (fx.vuln) { enemy.vuln += fx.vuln; floaters.push({ target: enemy, text: `${fx.vuln} Vulnerable`, kind: 'debuff' }); }
    if (fx.weak) { enemy.weak += fx.weak; floaters.push({ target: enemy, text: `${fx.weak} Weak`, kind: 'debuff' }); }
  }
  if (card.target === 'none' && (fx.weak || fx.vuln)) {
    for (const enemy of living) {
      if (fx.weak) enemy.weak += fx.weak;
      if (fx.vuln) enemy.vuln += fx.vuln;
    }
  }
  if (fx.block) {
    const gained = isDim(s) && card.flame <= 0 ? Math.ceil(fx.block / 2) : fx.block;
    c.block += gained;
    floaters.push({ target: 'player', text: `+${gained} Block`, kind: 'block' });
  }
  if (fx.energy) { c.energy += fx.energy; floaters.push({ target: 'player', text: `+${fx.energy} Energy`, kind: 'energy' }); }
  if (fx.draw) drawCards(s, fx.draw);
  if (fx.strength) { c.strength += fx.strength; floaters.push({ target: 'player', text: `+${fx.strength} Strength`, kind: 'buff' }); }
  if (fx.plating) { c.plating += fx.plating; floaters.push({ target: 'player', text: `+${fx.plating} Plating`, kind: 'buff' }); }
  if (fx.flameFloor) { c.flameFloor = Math.max(c.flameFloor, fx.flameFloor); setFlame(s, 0); }
  if (fx.heal) {
    const healed = Math.min(s.maxHp - s.hp, fx.heal);
    s.hp += healed;
    floaters.push({ target: 'player', text: `+${healed} HP`, kind: 'heal' });
  }
  if (card.type === 'power' || fx.exhaust) c.exhaustPile.push(inst);
  else c.discardPile.push(inst);

  s.log = `${card.name}. Flame ${s.flame}/10${isBright(s) ? ' — Bright, attacks +2.' : isDim(s) ? ' — Dim, guard well.' : '.'}`;
  s.selectedCard = -1;
  checkCombatEnd(s, floaters);
  return floaters;
}

export function endTurn(s) {
  const c = s.combat;
  const floaters = [];
  if (!c || c.phase !== 'player') return floaters;
  c.phase = 'enemy';
  s.selectedCard = -1;
  const vulnWasActive = (c.playerVuln ?? 0) > 0;
  if (c.playerWeak > 0) c.playerWeak--;
  c.discardPile.push(...c.hand);
  c.hand = [];
  s.turns++;

  for (const enemy of [...c.enemies]) {
    if (enemy.hp <= 0) continue;
    // Burn ticks before the wraith acts; ember charm makes it bite harder.
    if (enemy.burn > 0) {
      const tick = enemy.burn + (hasRelic(s, 'ember_charm') ? 1 : 0);
      enemy.hp -= tick;
      floaters.push({ target: enemy, text: `-${tick} Burn`, kind: 'burn' });
      enemy.burn = Math.max(0, enemy.burn - 1);
      if (enemy.hp <= 0) continue;
    }
    enemy.block = 0;
    const intent = enemy.intent;
    if (intent) {
      if (intent.kind === 'attack' || intent.kind === 'multi') {
        const hits = intent.hits ?? 1;
        for (let h = 0; h < hits; h++) {
          let dmg = intent.dmg + enemy.strength;
          if (enemy.weak > 0) dmg = Math.floor(dmg * 0.75);
          damagePlayer(s, dmg, floaters);
          if (s.hp <= 0) break;
        }
      } else if (intent.kind === 'block') {
        enemy.block += intent.block;
        floaters.push({ target: enemy, text: `+${intent.block} Block`, kind: 'block' });
      } else if (intent.kind === 'buff') {
        enemy.strength += intent.strength;
        floaters.push({ target: enemy, text: `+${intent.strength} Strength`, kind: 'buff' });
      } else if (intent.kind === 'debuff') {
        if (intent.vuln) { c.playerVuln = (c.playerVuln ?? 0) + intent.vuln; floaters.push({ target: 'player', text: `${intent.vuln} Vulnerable`, kind: 'debuff' }); }
        if (intent.weak) { c.playerWeak = (c.playerWeak ?? 0) + intent.weak; floaters.push({ target: 'player', text: `${intent.weak} Weak`, kind: 'debuff' }); }
      }
    }
    if (s.hp <= 0) break;
    if (enemy.vuln > 0) enemy.vuln--;
    if (enemy.weak > 0) enemy.weak--;
    rollIntent(s.rng, enemy);
    // The Sovereign's bell cracks at half health: phase two, imps answer.
    if (enemy.boss && enemy.phase === 1 && enemy.hp <= enemy.maxHp / 2) {
      enemy.phase = 2;
      enemy.strength += 3;
      c.banner = 'THE BELL CRACKS — PHASE TWO';
      const imp = spawnEnemy(s.rng, 'cinder_imp');
      rollIntent(s.rng, imp);
      c.enemies.push(imp);
      floaters.push({ target: enemy, text: 'Phase Two!', kind: 'big' });
    }
  }

  if (s.hp <= 0) {
    s.hp = 0;
    s.screen = 'gameover';
    s.log = 'The lantern goes out on the stair.';
    return floaters;
  }
  if (checkCombatEnd(s, floaters)) return floaters;

  // New keeper turn.
  c.turn++;
  c.phase = 'player';
  c.block = c.plating;
  c.energy = c.maxEnergy;
  if (vulnWasActive && c.playerVuln > 0) c.playerVuln--;
  drawCards(s, 5);
  s.log = `Turn ${c.turn}. Flame ${s.flame}/10. Read the intents, keeper.`;
  return floaters;
}

function checkCombatEnd(s, floaters) {
  const c = s.combat;
  if (!c || c.enemies.some((e) => e.hp > 0)) return false;
  s.kills += c.enemies.length;
  if (c.kind === 'boss') {
    s.screen = 'victory';
    s.log = 'Dawn breaks over the tower. The lantern can rest.';
    return true;
  }
  let gold = c.kind === 'elite' ? s.rng.int(45, 65) : s.rng.int(16, 30);
  if (hasRelic(s, 'coin_purse')) gold = Math.round(gold * 1.25);
  s.gold += gold;
  if (hasRelic(s, 'ash_amulet')) s.hp = Math.min(s.maxHp, s.hp + 4);
  const relic = c.kind === 'elite' ? rollRelic(s) : null;
  if (relic) gainRelic(s, relic, floaters);
  s.reward = { gold, relic, cards: rollRewardCards(s.rng, 3), picked: false };
  s.screen = 'reward';
  s.log = 'The stair is clear. Take your spoils.';
  return true;
}

export function pickRewardCard(s, index) {
  if (!s.reward || s.reward.picked) return;
  const id = s.reward.cards[index];
  if (id) s.deck.push({ id, up: false });
  s.reward.picked = true;
}

export function skipRewardCard(s) {
  if (s.reward) s.reward.picked = true;
}

// ---- rest / shop / event --------------------------------------------------
export function restHeal(s) {
  const healed = Math.min(s.maxHp - s.hp, Math.round(s.maxHp * 0.3));
  s.hp += healed;
  s.log = `You rest. +${healed} HP.`;
  backToMap(s);
  return healed;
}

export function restForge(s, deckIndex) {
  const inst = s.deck[deckIndex];
  if (!inst || inst.up) return false;
  inst.up = true;
  s.log = `Forged: ${CARDS[inst.id].name}+.`;
  backToMap(s);
  return true;
}

function openShop(s) {
  const cards = rollRewardCards(s.rng, 3).map((id) => ({
    id, price: { common: 48, uncommon: 72, rare: 130 }[CARDS[id].rarity] + s.rng.int(-6, 8), sold: false,
  }));
  s.shop = { cards, relic: rollRelic(s), relicPrice: 145, relicSold: false, removePrice: 75, removed: false };
  s.screen = 'shop';
  s.log = 'A soot-faced merchant fans her wares.';
}

export function buyShopCard(s, index) {
  const item = s.shop?.cards[index];
  if (!item || item.sold || s.gold < item.price) return false;
  s.gold -= item.price;
  item.sold = true;
  s.deck.push({ id: item.id, up: false });
  return true;
}

export function buyShopRelic(s) {
  const shop = s.shop;
  if (!shop?.relic || shop.relicSold || s.gold < shop.relicPrice) return false;
  s.gold -= shop.relicPrice;
  shop.relicSold = true;
  gainRelic(s, shop.relic, []);
  return true;
}

export function shopRemoveCard(s, deckIndex) {
  const shop = s.shop;
  if (!shop || shop.removed || s.gold < shop.removePrice || !s.deck[deckIndex]) return false;
  s.gold -= shop.removePrice;
  shop.removed = true;
  s.deck.splice(deckIndex, 1);
  return true;
}

const EVENTS = [
  {
    id: 'shrine', title: 'Shrine of the First Keeper',
    body: 'A stone keeper kneels in ash, lantern raised. Offerings of oil and gold blacken the bowl.',
    choices: [
      { label: 'Offer 40 gold', hint: 'Gain a relic', can: (s) => s.gold >= 40, apply: (s, f) => { s.gold -= 40; gainRelic(s, rollRelic(s), f); return 'The stone lantern flares. Something is yours now.'; } },
      { label: 'Pray quietly', hint: 'Heal 10 HP', can: () => true, apply: (s) => { s.hp = Math.min(s.maxHp, s.hp + 10); return 'Warmth, briefly. +10 HP.'; } },
      { label: 'Walk on', hint: 'Nothing happens', can: () => true, apply: () => 'The ash keeps its secrets.' },
    ],
  },
  {
    id: 'forge', title: 'Abandoned Forge',
    body: 'Coals still breathe under the bellows. One card could come out of this fire changed.',
    choices: [
      { label: 'Forge a random card', hint: 'Upgrade 1 card', can: (s) => s.deck.some((c) => !c.up), apply: (s) => { const pool = s.deck.filter((c) => !c.up); const inst = s.rng.pick(pool); inst.up = true; return `${CARDS[inst.id].name} comes out brighter.`; } },
      { label: 'Take the coal', hint: 'Gain 35 gold', can: () => true, apply: (s) => { s.gold += 35; return 'Good coal sells. +35 gold.'; } },
      { label: 'Walk on', hint: 'Nothing happens', can: () => true, apply: () => 'The bellows sigh behind you.' },
    ],
  },
  {
    id: 'mirror', title: 'The Ash Mirror',
    body: 'Your reflection holds a lantern that burns the wrong colour. It mouths an offer.',
    choices: [
      { label: 'Trade blood for power', hint: 'Lose 8 HP, gain a rare card', can: (s) => s.hp > 8, apply: (s) => { s.hp -= 8; const rares = Object.keys(CARDS).filter((id) => CARDS[id].rarity === 'rare'); const id = s.rng.pick(rares); s.deck.push({ id, up: false }); return `The mirror gives you ${CARDS[id].name}.`; } },
      { label: 'Shatter it', hint: 'Gain 25 gold', can: () => true, apply: (s) => { s.gold += 25; return 'Shards glitter like coin. +25 gold.'; } },
      { label: 'Walk on', hint: 'Nothing happens', can: () => true, apply: () => 'Your reflection keeps smiling a moment too long.' },
    ],
  },
];

function openEvent(s) {
  s.event = { ...s.rng.pick(EVENTS), resolved: null };
  s.screen = 'event';
  s.log = s.event.title;
}

export function chooseEvent(s, index) {
  const ev = s.event;
  if (!ev || ev.resolved) return [];
  const choice = ev.choices[index];
  if (!choice || !choice.can(s)) return [];
  const floaters = [];
  ev.resolved = choice.apply(s, floaters);
  s.log = ev.resolved;
  return floaters;
}

export { ENEMIES, RELICS };
