// The card pool. Every card is data: the engine interprets `fx`, the renderer
// prints `text`. The twist of EMBERDECK lives in `flame`: playing a card feeds
// the lantern (+flame) or starves it (-flame) for power. Flame 7+ is Bright
// (attacks +2), flame 2 or less is Dim (block cards give half, rounded up).
// `up` holds the upgraded values a rest-site forge writes over the base card.

export const CARDS = {
  // ---- starter kit -------------------------------------------------------
  ember_strike: { name: 'Ember Strike', cost: 1, type: 'attack', rarity: 'starter', target: 'enemy', flame: 1, art: 'slash',
    fx: { dmg: 6 }, up: { fx: { dmg: 9 } },
    text: (c) => `Deal ${c.fx.dmg} damage. Feed the flame.` },
  ash_guard: { name: 'Ash Guard', cost: 1, type: 'skill', rarity: 'starter', target: 'none', flame: 1, art: 'shield',
    fx: { block: 5 }, up: { fx: { block: 8 } },
    text: (c) => `Gain ${c.fx.block} Block. Feed the flame.` },
  kindle: { name: 'Kindle', cost: 0, type: 'skill', rarity: 'starter', target: 'none', flame: 2, art: 'kindle',
    fx: { draw: 1 }, up: { fx: { draw: 2 } },
    text: (c) => `Draw ${c.fx.draw} card${c.fx.draw > 1 ? 's' : ''}. Feed the flame.` },

  // ---- common ------------------------------------------------------------
  cinder_jab: { name: 'Cinder Jab', cost: 0, type: 'attack', rarity: 'common', target: 'enemy', flame: 0, art: 'jab',
    fx: { dmg: 4 }, up: { fx: { dmg: 6 } },
    text: (c) => `Deal ${c.fx.dmg} damage.` },
  twin_sparks: { name: 'Twin Sparks', cost: 1, type: 'attack', rarity: 'common', target: 'enemy', flame: 1, art: 'sparks',
    fx: { dmg: 3, hits: 2 }, up: { fx: { dmg: 4, hits: 2 } },
    text: (c) => `Deal ${c.fx.dmg} damage ${c.fx.hits} times. Feed the flame.` },
  soot_screen: { name: 'Soot Screen', cost: 1, type: 'skill', rarity: 'common', target: 'none', flame: 0, art: 'soot',
    fx: { block: 7, weak: 1 }, up: { fx: { block: 10, weak: 1 } },
    text: (c) => `Gain ${c.fx.block} Block. Apply 1 Weak to ALL enemies.` },
  oil_flask: { name: 'Oil Flask', cost: 1, type: 'skill', rarity: 'common', target: 'enemy', flame: 0, art: 'flask',
    fx: { burn: 3 }, up: { fx: { burn: 5 } },
    text: (c) => `Apply ${c.fx.burn} Burn.` },
  stoke: { name: 'Stoke the Coals', cost: 1, type: 'skill', rarity: 'common', target: 'none', flame: 3, art: 'stoke',
    fx: { energy: 1 }, up: { cost: 0 },
    text: () => `Gain 1 Energy. Feed the flame hard.` },
  low_sweep: { name: 'Low Sweep', cost: 1, type: 'attack', rarity: 'common', target: 'all', flame: 0, art: 'sweep',
    fx: { dmg: 5 }, up: { fx: { dmg: 8 } },
    text: (c) => `Deal ${c.fx.dmg} damage to ALL enemies.` },
  lantern_swing: { name: 'Lantern Swing', cost: 1, type: 'attack', rarity: 'common', target: 'enemy', flame: -1, art: 'lantern',
    fx: { dmg: 9 }, up: { fx: { dmg: 12 } },
    text: (c) => `Deal ${c.fx.dmg} damage. Starve the flame.` },
  patch_cloak: { name: 'Patch the Cloak', cost: 1, type: 'skill', rarity: 'common', target: 'none', flame: 1, art: 'cloak',
    fx: { block: 4, draw: 1 }, up: { fx: { block: 6, draw: 1 } },
    text: (c) => `Gain ${c.fx.block} Block. Draw 1 card. Feed the flame.` },
  expose: { name: 'Expose the Wick', cost: 1, type: 'skill', rarity: 'common', target: 'enemy', flame: 0, art: 'wick',
    fx: { vuln: 2 }, up: { fx: { vuln: 3 } },
    text: (c) => `Apply ${c.fx.vuln} Vulnerable.` },

  // ---- uncommon ----------------------------------------------------------
  pyre_arc: { name: 'Pyre Arc', cost: 2, type: 'attack', rarity: 'uncommon', target: 'all', flame: -1, art: 'arc',
    fx: { dmg: 8, burn: 2 }, up: { fx: { dmg: 11, burn: 2 } },
    text: (c) => `Deal ${c.fx.dmg} damage and apply 2 Burn to ALL enemies. Starve the flame.` },
  iron_bell: { name: 'Iron Bell', cost: 2, type: 'skill', rarity: 'uncommon', target: 'none', flame: 1, art: 'bell',
    fx: { block: 14 }, up: { fx: { block: 18 } },
    text: (c) => `Gain ${c.fx.block} Block. Feed the flame.` },
  grave_wind: { name: 'Grave Wind', cost: 1, type: 'attack', rarity: 'uncommon', target: 'enemy', flame: -2, art: 'wind',
    fx: { dmg: 14 }, up: { fx: { dmg: 18 } },
    text: (c) => `Deal ${c.fx.dmg} damage. Starve the flame.` },
  second_breath: { name: 'Second Breath', cost: 1, type: 'skill', rarity: 'uncommon', target: 'none', flame: 2, art: 'breath',
    fx: { draw: 2, block: 3 }, up: { fx: { draw: 3, block: 3 } },
    text: (c) => `Draw ${c.fx.draw} cards. Gain 3 Block. Feed the flame.` },
  ember_heart: { name: 'Ember Heart', cost: 1, type: 'power', rarity: 'uncommon', target: 'none', flame: 1, art: 'heart',
    fx: { strength: 2 }, up: { fx: { strength: 3 } },
    text: (c) => `Gain ${c.fx.strength} Strength. Feed the flame.` },
  ashfall: { name: 'Ashfall', cost: 1, type: 'skill', rarity: 'uncommon', target: 'all', flame: 0, art: 'ashfall',
    fx: { weak: 2, vuln: 1 }, up: { fx: { weak: 2, vuln: 2 } },
    text: (c) => `Apply 2 Weak and ${c.fx.vuln} Vulnerable to ALL enemies.` },
  siphon_spark: { name: 'Siphon Spark', cost: 1, type: 'attack', rarity: 'uncommon', target: 'enemy', flame: 2, art: 'siphon',
    fx: { dmg: 5, energy: 1 }, up: { fx: { dmg: 7, energy: 1 } },
    text: (c) => `Deal ${c.fx.dmg} damage. Gain 1 Energy. Feed the flame.` },
  wick_armor: { name: 'Wick Armor', cost: 1, type: 'power', rarity: 'uncommon', target: 'none', flame: 0, art: 'armor',
    fx: { plating: 3 }, up: { fx: { plating: 5 } },
    text: (c) => `At the start of your turn, gain ${c.fx.plating} Block.` },
  backdraft: { name: 'Backdraft', cost: 2, type: 'attack', rarity: 'uncommon', target: 'enemy', flame: -1, art: 'backdraft',
    fx: { dmg: 7, hits: 3 }, up: { fx: { dmg: 9, hits: 3 } },
    text: (c) => `Deal ${c.fx.dmg} damage ${c.fx.hits} times. Starve the flame.` },

  // ---- rare --------------------------------------------------------------
  dawn_bell: { name: 'Dawn Bell Toll', cost: 2, type: 'attack', rarity: 'rare', target: 'all', flame: 2, art: 'dawnbell',
    fx: { dmg: 12, vuln: 1 }, up: { fx: { dmg: 16, vuln: 1 } },
    text: (c) => `Deal ${c.fx.dmg} damage and apply 1 Vulnerable to ALL enemies. Feed the flame.` },
  inferno_pact: { name: 'Inferno Pact', cost: 0, type: 'skill', rarity: 'rare', target: 'none', flame: -3, art: 'pact',
    fx: { energy: 2, draw: 2, exhaust: true }, up: { fx: { energy: 2, draw: 3, exhaust: true } },
    text: (c) => `Gain 2 Energy. Draw ${c.fx.draw} cards. Starve the flame. Exhaust.` },
  phoenix_oil: { name: 'Phoenix Oil', cost: 1, type: 'skill', rarity: 'rare', target: 'none', flame: 3, art: 'phoenix',
    fx: { heal: 6, exhaust: true }, up: { fx: { heal: 10, exhaust: true } },
    text: (c) => `Heal ${c.fx.heal} HP. Feed the flame hard. Exhaust.` },
  keeper_rage: { name: "Keeper's Rage", cost: 2, type: 'power', rarity: 'rare', target: 'none', flame: -1, art: 'rage',
    fx: { strength: 4 }, up: { fx: { strength: 6 } },
    text: (c) => `Gain ${c.fx.strength} Strength. Starve the flame.` },
  comet_fall: { name: 'Comet Fall', cost: 3, type: 'attack', rarity: 'rare', target: 'enemy', flame: -2, art: 'comet',
    fx: { dmg: 24, burn: 4 }, up: { fx: { dmg: 32, burn: 4 } },
    text: (c) => `Deal ${c.fx.dmg} damage. Apply 4 Burn. Starve the flame.` },
  eternal_lantern: { name: 'Eternal Lantern', cost: 2, type: 'power', rarity: 'rare', target: 'none', flame: 2, art: 'eternal',
    fx: { flameFloor: 5 }, up: { cost: 1 },
    text: () => `Your flame never falls below 5. Feed the flame.` },
};

export const STARTER_DECK = [
  'ember_strike', 'ember_strike', 'ember_strike', 'ember_strike',
  'ash_guard', 'ash_guard', 'ash_guard', 'ash_guard',
  'kindle', 'lantern_swing',
];

export const REWARD_POOL = Object.keys(CARDS).filter((id) => CARDS[id].rarity !== 'starter');

export function rollRewardCards(rng, count = 3) {
  const picked = [];
  let guard = 0;
  while (picked.length < count && guard++ < 200) {
    const rarity = rng.weighted([['common', 58], ['uncommon', 32], ['rare', 10]]);
    const pool = REWARD_POOL.filter((id) => CARDS[id].rarity === rarity && !picked.includes(id));
    if (pool.length) picked.push(rng.pick(pool));
  }
  return picked;
}

// A card instance in a deck: { id, up } — `view` resolves upgraded values.
export function cardView(inst) {
  const base = CARDS[inst.id];
  if (!inst.up) return { ...base, id: inst.id, up: false };
  return {
    ...base, id: inst.id, up: true,
    cost: base.up?.cost ?? base.cost,
    fx: { ...base.fx, ...(base.up?.fx ?? {}) },
  };
}

export const RELICS = {
  brass_key: { name: 'Brass Key', icon: 'key', text: 'Start each combat with 6 Block.' },
  oil_can: { name: 'Oil Can', icon: 'oil', text: 'Your flame starts each combat at 7 (Bright).' },
  ember_charm: { name: 'Ember Charm', icon: 'charm', text: 'Burn you apply deals +1 damage.' },
  thick_gloves: { name: 'Thick Gloves', icon: 'gloves', text: 'Gain 1 extra Energy on turn 1.' },
  ash_amulet: { name: 'Ash Amulet', icon: 'amulet', text: 'Heal 4 HP after each combat.' },
  spare_wick: { name: 'Spare Wick', icon: 'wick', text: 'Draw 1 extra card on turn 1.' },
  coin_purse: { name: 'Coin Purse', icon: 'purse', text: 'Enemies drop 25% more gold.' },
  iron_lantern: { name: 'Iron Lantern', icon: 'lantern', text: 'Max HP +12. Heal 12 now.' },
};
