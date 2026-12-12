// EMBERDECK boot + input. Mouse: click a card (then an enemy, if it needs a
// target), click map rooms, buttons everywhere. Keyboard: 1-9 select/play,
// E or Space ends the turn, D deck, H help, M mute, Esc closes/deselects.
// ?seed=N makes a run reproducible; ?shot=cover|map|reward|boss stages the
// deterministic mid-run states the screenshots are taken from.

import { makeRng, seedFromQuery } from './rng.js';
import { cardView } from './cards.js';
import { spawnEnemy } from './enemies.js';
import {
  newRun, enterNode, backToMap, playCard, endTurn, playable,
  pickRewardCard, skipRewardCard, restHeal, restForge,
  buyShopCard, buyShopRelic, shopRemoveCard, chooseEvent,
} from './engine.js';
import { render } from './render.js';
import { sfx, setMuted, isMuted } from './audio.js';

const app = document.getElementById('app');
const status = document.getElementById('status');
const seed = seedFromQuery();
let state = newRun(makeRng(seed), seed);
state.muted = false;
state.flame = 5;

// ---- staged screenshot states (real game state, seeded) -------------------
function stageCombat(s, { floor, enemies, hand, flame, energy, block, strength, turn, banner, log }) {
  s.floor = floor;
  s.screen = 'combat';
  s.flame = flame;
  s.combat = {
    kind: floor >= 9 ? 'boss' : 'combat',
    enemies,
    drawPile: Array.from({ length: 9 }, () => ({ id: 'ember_strike', up: false })),
    hand: hand.map((id) => ({ id, up: id.endsWith('+') })).map((c) => ({ id: c.id.replace('+', ''), up: c.up })),
    discardPile: Array.from({ length: 6 }, () => ({ id: 'ash_guard', up: false })),
    exhaustPile: [{ id: 'kindle', up: false }],
    energy, maxEnergy: 3, block, strength, plating: 0, flameFloor: 0,
    turn, phase: 'player', banner,
  };
  s.log = log;
}

function stageShot(name) {
  const s = state;
  s.hp = 62; s.maxHp = 80; s.gold = 137;
  s.deck = [
    ...s.deck,
    { id: 'pyre_arc', up: true }, { id: 'oil_flask', up: false },
    { id: 'iron_bell', up: false }, { id: 'twin_sparks', up: true },
    { id: 'ember_heart', up: false }, { id: 'grave_wind', up: false },
    { id: 'second_breath', up: false }, { id: 'expose', up: false },
  ];
  s.relics = ['brass_key', 'ember_charm', 'spare_wick'];
  if (name === 'cover') {
    const wraith = spawnEnemy(s.rng, 'bell_wraith');
    Object.assign(wraith, { hp: 26, maxHp: 36, burn: 3, vuln: 1, intent: { kind: 'attack', dmg: 9 } });
    const acolyte = spawnEnemy(s.rng, 'ash_acolyte');
    Object.assign(acolyte, { hp: 18, maxHp: 25, strength: 2, intent: { kind: 'buff', strength: 2 } });
    stageCombat(s, {
      floor: 5, enemies: [wraith, acolyte], flame: 8, energy: 2, block: 9, strength: 2, turn: 4,
      hand: ['pyre_arc+', 'ember_strike', 'iron_bell', 'kindle', 'grave_wind'],
      banner: null,
      log: 'Flame 8/10 — Bright, attacks +2. The Bell Wraith strikes for 9.',
    });
  } else if (name === 'map') {
    s.floor = 5; s.flame = 7;
    const rows = s.map.rows;
    const mid = (row) => row[Math.floor(row.length / 2)];
    const path = [mid(rows[0]), mid(rows[1]), mid(rows[2]), mid(rows[3]), mid(rows[4])].filter(Boolean);
    const pathTypes = ['combat', 'event', 'shop', 'combat', 'treasure'];
    path.forEach((n, i) => { n.type = pathTypes[i] ?? 'combat'; });
    const nextTypes = ['elite', 'rest', 'combat'];
    (path[path.length - 1]?.next ?? []).forEach((id, i) => {
      const node = rows.flat().find((n) => n.id === id);
      if (node) node.type = nextTypes[i] ?? 'combat';
    });
    // Rewire a clean travelled path through the seeded map.
    for (let i = 0; i < path.length - 1; i++) {
      if (!path[i].next.includes(path[i + 1].id)) path[i].next.push(path[i + 1].id);
    }
    path.forEach((n) => { n.visited = true; });
    s.path = path.map((n) => n.id);
    s.currentNode = path[path.length - 1].id;
    s.screen = 'map';
    s.log = 'Floor 5 cleared. The elite tolls above; a rest landing glows to the east.';
  } else if (name === 'reward') {
    s.floor = 6; s.flame = 8;
    s.screen = 'reward';
    s.reward = { gold: 58, relic: 'oil_can', cards: ['dawn_bell', 'backdraft', 'wick_armor'], picked: false };
    s.log = 'The Toll-Keeper pays his toll. Choose 1 card for your deck.';
  } else if (name === 'boss') {
    s.hp = 55;
    const boss = spawnEnemy(s.rng, 'pyre_sovereign');
    Object.assign(boss, { hp: 84, maxHp: 150, strength: 3, burn: 4, phase: 2, intent: { kind: 'multi', dmg: 4, hits: 4 } });
    const imp = spawnEnemy(s.rng, 'cinder_imp');
    Object.assign(imp, { hp: 14, maxHp: 21, intent: { kind: 'attack', dmg: 6 } });
    stageCombat(s, {
      floor: 9, enemies: [boss, imp], flame: 6, energy: 3, block: 12, strength: 4, turn: 7,
      hand: ['comet_fall', 'dawn_bell', 'ash_guard+', 'stoke', 'ember_strike+'],
      banner: 'THE BELL CRACKS — PHASE TWO',
      log: 'The Sovereign strikes 7×4. Burn ticks for 5. End it, keeper.',
    });
  }
}

const shot = new URLSearchParams(location.search).get('shot');
if (shot) stageShot(shot);

// ---- rendering + floaters -------------------------------------------------
function draw(floaters = []) {
  app.innerHTML = render(state);
  fitStage();
  status.textContent = state.log;
  if (floaters.length) showFloaters(floaters);
}

function fitStage() {
  const stage = app.querySelector('.stage');
  if (!stage) return;
  const scale = Math.min(innerWidth / 1280, innerHeight / 720);
  stage.style.transform = `scale(${scale})`;
}
addEventListener('resize', fitStage);

function showFloaters(floaters) {
  const layer = app.querySelector('.floaters');
  if (!layer) return;
  floaters.forEach((f, i) => {
    let anchor = null;
    if (f.target === 'player') anchor = app.querySelector('[data-floater-anchor="player"]');
    else if (state.combat) {
      const idx = state.combat.enemies.indexOf(f.target);
      anchor = app.querySelectorAll('.enemy')[idx];
    }
    const el = document.createElement('div');
    el.className = `floater ${f.kind}`;
    el.textContent = f.text;
    if (anchor) {
      const stageRect = app.querySelector('.stage').getBoundingClientRect();
      const r = anchor.getBoundingClientRect();
      const scale = stageRect.width / 1280;
      el.style.left = `${(r.left + r.width / 2 - stageRect.left) / scale + (i % 3 - 1) * 26}px`;
      el.style.top = `${(r.top + r.height * 0.32 - stageRect.top) / scale - Math.floor(i / 3) * 30}px`;
    } else {
      el.style.left = '50%'; el.style.top = '38%';
    }
    layer.appendChild(el);
    setTimeout(() => el.remove(), 1200);
  });
  if (state.shake) setTimeout(() => { state.shake = 0; }, 420);
}

// ---- actions --------------------------------------------------------------
function afterAction(floaters, sound) {
  if (sound) sound();
  draw(floaters);
}

function tryPlayCard(index, targetIndex = null) {
  const c = state.combat;
  if (!c || !playable(state, index)) return;
  const card = cardView(c.hand[index]);
  const living = c.enemies.map((e, i) => ({ e, i })).filter(({ e }) => e.hp > 0);
  if (card.target === 'enemy' && targetIndex === null && living.length > 1 && state.selectedCard !== index) {
    state.selectedCard = index;
    state.log = `${card.name}: choose a target.`;
    sfx.card();
    draw();
    return;
  }
  const target = targetIndex ?? (living[0]?.i ?? 0);
  const floaters = playCard(state, index, target);
  const big = floaters.some((f) => f.kind === 'big');
  afterAction(floaters, big ? sfx.bigHit : card.type === 'attack' ? sfx.hit : sfx.card);
  if (state.screen === 'reward') sfx.coin();
  if (state.screen === 'victory') sfx.win();
}

const actions = {
  start: () => { state.screen = 'map'; state.log = 'Three stairs up. Choose your first room, keeper.'; afterAction([], sfx.flame); },
  restart: () => {
    const nextSeed = Math.floor(Math.random() * 900000) + 1000;
    state = newRun(makeRng(nextSeed), nextSeed);
    state.muted = isMuted();
    state.flame = 5;
    state.screen = 'map';
    state.log = 'A new lantern, a new climb. Choose your first room.';
    afterAction([], sfx.flame);
  },
  node: (el) => afterAction(enterNode(state, el.dataset.id), sfx.click),
  card: (el) => tryPlayCard(Number(el.dataset.index)),
  target: (el) => {
    if (state.selectedCard >= 0) tryPlayCard(state.selectedCard, Number(el.dataset.index));
  },
  'end-turn': () => {
    const floaters = endTurn(state);
    afterAction(floaters, floaters.some((f) => f.kind === 'hurt' || f.kind === 'big') ? sfx.hurt : sfx.click);
    if (state.screen === 'gameover') sfx.lose();
    if (state.screen === 'reward') sfx.coin();
    if (state.combat?.banner?.includes('PHASE')) sfx.bigHit();
  },
  'reward-card': (el) => { pickRewardCard(state, Number(el.dataset.index)); afterAction([], sfx.card); },
  'reward-skip': () => { skipRewardCard(state); draw(); },
  'to-map': () => { backToMap(state); afterAction([], sfx.click); },
  'rest-heal': () => { restHeal(state); afterAction([], sfx.heal); },
  'rest-forge': (el) => { if (restForge(state, Number(el.dataset.index))) afterAction([], sfx.flame); },
  'buy-card': (el) => { if (buyShopCard(state, Number(el.dataset.index))) afterAction([], sfx.coin); },
  'buy-relic': () => { if (buyShopRelic(state)) afterAction([], sfx.coin); },
  'shop-remove': (el) => { if (shopRemoveCard(state, Number(el.dataset.index))) afterAction([], sfx.coin); },
  'event-choice': (el) => afterAction(chooseEvent(state, Number(el.dataset.index)), sfx.click),
  deck: () => { state.overlay = 'deck'; draw(); },
  help: () => { state.overlay = 'help'; draw(); },
  'close-overlay': () => { state.overlay = null; draw(); },
  mute: () => { state.muted = !state.muted; setMuted(state.muted); draw(); },
};

app.addEventListener('click', (event) => {
  const el = event.target.closest('[data-action]');
  if (!el) return;
  const action = actions[el.dataset.action];
  if (action) action(el, event);
});

addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === 'escape') {
    if (state.overlay) { state.overlay = null; draw(); }
    else if (state.selectedCard >= 0) { state.selectedCard = -1; draw(); }
    return;
  }
  if (state.overlay) return;
  if (key === 'd') return actions.deck();
  if (key === 'h') return actions.help();
  if (key === 'm') return actions.mute();
  if (state.screen === 'title' && (key === 'enter' || key === ' ')) return actions.start();
  if (state.screen !== 'combat') return;
  if (key === 'e' || key === ' ') { event.preventDefault(); return actions['end-turn'](); }
  const n = Number(key);
  if (n >= 1 && n <= 9) tryPlayCard(n - 1);
});

// ---- ember particles ------------------------------------------------------
const canvas = document.getElementById('embers');
const ctx2d = canvas.getContext('2d');
let embers = [];
function sizeCanvas() {
  canvas.width = innerWidth;
  canvas.height = innerHeight;
  embers = Array.from({ length: 70 }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    r: 0.8 + Math.random() * 2.2,
    vy: -(0.25 + Math.random() * 0.8),
    vx: (Math.random() - 0.5) * 0.35,
    a: 0.25 + Math.random() * 0.65,
  }));
}
sizeCanvas();
addEventListener('resize', sizeCanvas);
(function tick() {
  ctx2d.clearRect(0, 0, canvas.width, canvas.height);
  for (const p of embers) {
    p.y += p.vy; p.x += p.vx + Math.sin(p.y / 40) * 0.18;
    if (p.y < -6) { p.y = canvas.height + 6; p.x = Math.random() * canvas.width; }
    ctx2d.beginPath();
    ctx2d.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx2d.fillStyle = `rgba(255, ${150 + Math.floor(p.a * 70)}, 60, ${p.a * 0.75})`;
    ctx2d.fill();
  }
  requestAnimationFrame(tick);
})();

draw();
