// DOM renderer. The stage is a fixed 1280x720 tower interior, scaled to fit
// the window; screenshots stage deterministic mid-run states through main.js.
// Every screen keeps the required elements readable at contact-sheet size:
// deck count, hand of cards, a labelled numeric energy counter beside the
// flame meter, enemies with intent badges, and the room map ending at the boss.

import { CARDS, RELICS, cardView } from './cards.js';
import { intentLabel } from './enemies.js';
import { NODE_INFO, reachableNodes } from './map.js';
import { enemyArt, keeperArt, cardArt, icon, iconSvg, intentIcon } from './art.js';
import { isBright, isDim, playable } from './engine.js';

const esc = (t) => String(t).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));

export function cardHtml(inst, opts = {}) {
  const card = cardView(inst);
  const flameBadge = card.flame > 0
    ? `<span class="flame-badge feed" title="Feeds the flame">▲${card.flame} flame</span>`
    : card.flame < 0
      ? `<span class="flame-badge starve" title="Starves the flame">▼${Math.abs(card.flame)} flame</span>`
      : '';
  const classes = ['card', `rarity-${card.rarity}`, `type-${card.type}`];
  if (opts.playable) classes.push('playable');
  if (opts.unplayable) classes.push('unplayable');
  if (opts.selected) classes.push('selected');
  if (opts.small) classes.push('small');
  const style = opts.style ? ` style="${opts.style}"` : '';
  const data = opts.data ? ` ${opts.data}` : '';
  return `<button type="button" class="${classes.join(' ')}"${style}${data}
      aria-label="${esc(card.name)}, cost ${card.cost}. ${esc(card.text(card))}">
    <span class="card-cost">${card.cost}</span>
    <span class="card-name">${esc(card.name)}${card.up ? '+' : ''}</span>
    <span class="card-art">${cardArt(card.art, card.type, card.rarity)}</span>
    <span class="card-type">${card.type} · ${card.rarity}</span>
    <span class="card-text">${esc(card.text(card))}</span>
    ${flameBadge}
  </button>`;
}

function relicRow(s) {
  if (!s.relics.length) return '<span class="relics-empty">no relics yet</span>';
  return s.relics.map((id) => `<span class="relic" title="${esc(RELICS[id].name)}: ${esc(RELICS[id].text)}">${icon(RELICS[id].icon, 'icon relic-icon')}<span>${esc(RELICS[id].name)}</span></span>`).join('');
}

function topBar(s) {
  const hpPct = Math.max(0, Math.round((s.hp / s.maxHp) * 100));
  return `<header class="topbar">
    <div class="brand">${icon('lantern', 'icon brand-icon')}<span>EMBERDECK</span></div>
    <div class="hud-hp" title="Health">
      ${icon('heart', 'icon hud-icon hp-icon')}
      <div class="hp-bar"><div class="hp-fill" style="width:${hpPct}%"></div>
      <span class="hp-text">${s.hp} / ${s.maxHp} HP</span></div>
    </div>
    <div class="hud-chip" title="Gold">${icon('coin', 'icon hud-icon gold-icon')}<b>${s.gold}</b> gold</div>
    <div class="hud-chip" title="Tower floor">Floor <b>${Math.min(s.floor || 1, 9)} / 9</b></div>
    <button type="button" class="hud-chip deck-chip" data-action="deck" title="View your deck (D)">
      ${icon('deck', 'icon hud-icon')}<b>DECK ${s.deck.length}</b> cards</button>
    <div class="relics">${relicRow(s)}</div>
    <button type="button" class="hud-btn" data-action="help" title="How to play (H)">?</button>
    <button type="button" class="hud-btn" data-action="mute" title="Mute (M)">${s.muted ? '✕' : '♪'}</button>
  </header>`;
}

function flameMeter(s) {
  const state = isBright(s) ? 'BRIGHT · attacks +2' : isDim(s) ? 'DIM · guard well' : 'steady';
  const segs = Array.from({ length: 10 }, (_, i) =>
    `<span class="flame-seg${i < s.flame ? ' lit' : ''}${i >= 7 ? ' bright-zone' : ''}"></span>`).join('');
  return `<div class="flame-meter ${isBright(s) ? 'is-bright' : isDim(s) ? 'is-dim' : ''}">
    <div class="flame-head">${icon('flame', 'icon flame-icon')}<span>FLAME ${s.flame}/10</span></div>
    <div class="flame-segs">${segs}</div>
    <div class="flame-state">${state}</div>
  </div>`;
}

function energyOrb(s) {
  const c = s.combat;
  return `<div class="energy-orb" title="Energy: spend it to play cards">
    <span class="energy-label">ENERGY</span>
    <span class="energy-num">${c.energy}<small>/${c.maxEnergy}</small></span>
  </div>`;
}

function statusChips(entity, isPlayer = false) {
  const chips = [];
  if (entity.block > 0) chips.push(`<span class="chip block-chip">${icon('shield', 'icon chip-icon')}${entity.block} Block</span>`);
  if (entity.strength > 0) chips.push(`<span class="chip buff-chip">+${entity.strength} Strength</span>`);
  if (entity.burn > 0) chips.push(`<span class="chip burn-chip">${icon('flame', 'icon chip-icon')}${entity.burn} Burn</span>`);
  if (entity.vuln > 0) chips.push(`<span class="chip debuff-chip">${entity.vuln} Vulnerable</span>`);
  if (entity.weak > 0) chips.push(`<span class="chip debuff-chip">${entity.weak} Weak</span>`);
  if (isPlayer && entity.plating > 0) chips.push(`<span class="chip buff-chip">${entity.plating} Plating</span>`);
  return chips.length ? `<div class="chips">${chips.join('')}</div>` : '';
}

function enemyHtml(s, enemy, index) {
  const dead = enemy.hp <= 0;
  const hpPct = Math.max(0, Math.round((enemy.hp / enemy.maxHp) * 100));
  const intent = enemy.intent;
  const intentKind = intent?.kind === 'attack' || intent?.kind === 'multi' ? 'intent-attack'
    : intent?.kind === 'block' ? 'intent-block' : 'intent-buff';
  const selected = s.selectedCard >= 0;
  return `<div class="enemy${dead ? ' dead' : ''}${selected && !dead ? ' targetable' : ''}"
      data-action="target" data-index="${index}" style="--scale:${enemy.scale}"
      title="${esc(enemy.name)}${intent ? ` — intends: ${esc(intentLabel(intent, enemy))}` : ''}">
    ${!dead && intent ? `<div class="intent ${intentKind}">${intentIcon(intent)}<span>${esc(intentLabel(intent, enemy))}</span></div>` : ''}
    <div class="enemy-figure">${enemyArt(enemy.art, enemy.hue)}</div>
    <div class="enemy-plate">
      <div class="enemy-name">${esc(enemy.name)}${enemy.elite ? ' ★' : ''}${enemy.boss ? ' ♛' : ''}</div>
      <div class="enemy-hp"><div class="enemy-hp-fill" style="width:${hpPct}%"></div>
        <span>${Math.max(0, enemy.hp)} / ${enemy.maxHp}</span></div>
      ${statusChips(enemy)}
    </div>
  </div>`;
}

function combatScreen(s) {
  const c = s.combat;
  const hand = c.hand.map((inst, i) => {
    const mid = (c.hand.length - 1) / 2;
    const rot = (i - mid) * 3.6;
    const lift = Math.abs(i - mid) * 4;
    const can = playable(s, i);
    return cardHtml(inst, {
      playable: can, unplayable: !can, selected: s.selectedCard === i,
      style: `--rot:${rot}deg;--lift:${lift}px;z-index:${i + 1}`,
      data: `data-action="card" data-index="${i}"`,
    });
  }).join('');
  const banner = c.banner ? `<div class="banner">${esc(c.banner)}</div>` : '';
  return `${topBar(s)}
  <main class="arena">
    ${banner}
    <section class="keeper-side">
      <div class="keeper-figure" data-floater-anchor="player">${keeperArt(s.flame)}</div>
      <div class="keeper-plate">
        <div class="keeper-name">The Lantern-Keeper</div>
        ${statusChips({ block: c.block, strength: c.strength, plating: c.plating,
          vuln: c.playerVuln ?? 0, weak: c.playerWeak ?? 0 }, true)}
      </div>
    </section>
    <section class="enemy-side">${c.enemies.map((e, i) => enemyHtml(s, e, i)).join('')}</section>
    <div class="log-line">${esc(s.log)}</div>
  </main>
  <footer class="hand-bar">
    <div class="hand-left">
      ${energyOrb(s)}
      ${flameMeter(s)}
      <div class="pile draw-pile" title="Draw pile">${icon('deck', 'icon pile-icon')}<b>${c.drawPile.length}</b><span>draw</span></div>
    </div>
    <div class="hand">${hand || '<div class="hand-empty">No cards in hand — end the turn.</div>'}</div>
    <div class="hand-right">
      <div class="pile discard-pile" title="Discard pile"><b>${c.discardPile.length}</b><span>discard</span></div>
      <div class="pile exhaust-pile" title="Exhausted"><b>${c.exhaustPile.length}</b><span>exhaust</span></div>
      <button type="button" class="end-turn" data-action="end-turn" ${c.phase !== 'player' ? 'disabled' : ''}>
        END TURN<small>turn ${c.turn} · E</small></button>
    </div>
  </footer>`;
}

function mapScreen(s) {
  const reachable = new Set(reachableNodes(s.map, s.currentNode).map((n) => n.id));
  const W = 880; const H = 520;
  const pos = (node) => ({ x: node.x * W, y: H - 44 - node.row * ((H - 96) / 8) });
  let ropes = '';
  for (const row of s.map.rows) {
    for (const node of row) {
      for (const nextId of node.next) {
        const target = s.map.rows.flat().find((n) => n.id === nextId);
        const a = pos(node); const b = pos(target);
        const travelled = s.path.includes(node.id) && s.path.includes(nextId);
        ropes += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" class="rope${travelled ? ' travelled' : ''}"/>`;
      }
    }
  }
  let nodes = '';
  for (const row of s.map.rows) {
    for (const node of row) {
      const p = pos(node);
      const info = NODE_INFO[node.type];
      const isHere = s.currentNode === node.id;
      const canGo = reachable.has(node.id);
      nodes += `<g class="map-node node-${node.type}${node.visited ? ' visited' : ''}${canGo ? ' reachable' : ''}${isHere ? ' here' : ''}"
          transform="translate(${p.x},${p.y})" ${canGo ? `data-action="node" data-id="${node.id}"` : ''}>
        <circle r="${node.type === 'boss' ? 30 : 23}" class="node-disc"/>
        ${iconSvg(info.icon, node.type === 'boss' ? -16 : -13, node.type === 'boss' ? -16 : -13, node.type === 'boss' ? 32 : 26, 'icon node-icon')}
        <text y="${node.type === 'boss' ? 47 : 38}" class="node-label">${info.label}</text>
        ${isHere ? '<text x="-42" y="-30" class="node-here">YOU ARE HERE</text>' : ''}
      </g>`;
    }
  }
  const legend = Object.entries(NODE_INFO).map(([type, info]) =>
    `<div class="legend-row node-${type}">${icon(info.icon, 'icon legend-icon')}<div><b>${info.label}</b><span>${info.blurb}</span></div></div>`).join('');
  return `${topBar(s)}
  <main class="map-main">
    <section class="map-panel">
      <h2 class="screen-title">The Burning Tower — choose your next room</h2>
      <svg class="map-svg" viewBox="0 0 ${W} ${H}" role="group" aria-label="Room map. The run ends at the Pyre Sovereign at the top.">
        ${ropes}${nodes}
      </svg>
      <div class="log-line static">${esc(s.log)}</div>
    </section>
    <aside class="map-side">
      <h3>Rooms of the tower</h3>
      ${legend}
      <div class="map-note">The map of rooms ends at the <b>Pyre Sovereign</b>. Beat her and the run is won; fall anywhere and the lantern goes out.</div>
      ${flameMeter(s)}
    </aside>
  </main>`;
}

function rewardScreen(s, treasure = false) {
  const r = s.reward ?? { gold: 0, relic: null, cards: [], picked: true };
  const spoils = [];
  if (r.gold) spoils.push(`<span class="spoil">${icon('coin', 'icon hud-icon gold-icon')}+${r.gold} gold</span>`);
  if (r.relic) spoils.push(`<span class="spoil relic-spoil">${icon(RELICS[r.relic].icon, 'icon hud-icon')}${esc(RELICS[r.relic].name)} — ${esc(RELICS[r.relic].text)}</span>`);
  const draft = !treasure && r.cards.length ? `
    <h3 class="draft-title">${r.picked ? 'Added to your deck' : 'Choose 1 card for your deck'}</h3>
    <div class="draft-row">${r.cards.map((id, i) => cardHtml({ id, up: false }, {
      playable: !r.picked, unplayable: r.picked && !s.deck.some((c) => c.id === id),
      data: `data-action="reward-card" data-index="${i}"`,
    })).join('')}</div>
    ${r.picked ? '' : '<button type="button" class="ghost-btn" data-action="reward-skip">Skip — keep the deck lean</button>'}` : '';
  return `${topBar(s)}
  <main class="panel-main">
    <section class="panel reward-panel">
      <h2 class="screen-title">${treasure ? 'Treasure room' : 'Victory — the stair is clear'}</h2>
      <div class="spoils">${spoils.join('') || '<span class="spoil">Ash and quiet.</span>'}</div>
      ${draft}
      <button type="button" class="primary-btn" data-action="to-map" ${!treasure && !r.picked ? 'disabled' : ''}>Climb on →</button>
      <div class="log-line static">${esc(s.log)}</div>
    </section>
  </main>`;
}

function restScreen(s) {
  const forgeable = s.deck.map((inst, i) => ({ inst, i })).filter(({ inst }) => !inst.up);
  const healAmt = Math.min(s.maxHp - s.hp, Math.round(s.maxHp * 0.3));
  return `${topBar(s)}
  <main class="panel-main">
    <section class="panel rest-panel">
      <h2 class="screen-title">${icon('camp', 'icon title-icon')} Rest landing</h2>
      <p class="panel-blurb">A sheltered landing, out of the wind. Heal by the lantern, or forge one card stronger in its flame.</p>
      <div class="rest-choices">
        <button type="button" class="choice-card" data-action="rest-heal">
          <b>Rest</b><span>Heal ${healAmt} HP (30% of max)</span></button>
        <div class="choice-card forge-box"><b>Forge a card</b><span>Pick one to upgrade (+)</span></div>
      </div>
      <div class="forge-row">${forgeable.slice(0, 10).map(({ inst, i }) =>
        cardHtml(inst, { small: true, playable: true, data: `data-action="rest-forge" data-index="${i}"` })).join('')}</div>
    </section>
  </main>`;
}

function shopScreen(s) {
  const shop = s.shop;
  const cards = shop.cards.map((item, i) => `
    <div class="shop-item${item.sold ? ' sold' : ''}">
      ${cardHtml({ id: item.id, up: false }, { small: true, playable: !item.sold && s.gold >= item.price })}
      <button type="button" class="price-btn" data-action="buy-card" data-index="${i}"
        ${item.sold || s.gold < item.price ? 'disabled' : ''}>${item.sold ? 'SOLD' : `${item.price} gold`}</button>
    </div>`).join('');
  const relic = shop.relic ? `
    <div class="shop-item${shop.relicSold ? ' sold' : ''}">
      <div class="shop-relic">${icon(RELICS[shop.relic].icon, 'icon shop-relic-icon')}
        <b>${esc(RELICS[shop.relic].name)}</b><span>${esc(RELICS[shop.relic].text)}</span></div>
      <button type="button" class="price-btn" data-action="buy-relic"
        ${shop.relicSold || s.gold < shop.relicPrice ? 'disabled' : ''}>${shop.relicSold ? 'SOLD' : `${shop.relicPrice} gold`}</button>
    </div>` : '';
  const removable = s.deck.map((inst, i) => ({ inst, i }));
  return `${topBar(s)}
  <main class="panel-main">
    <section class="panel shop-panel">
      <h2 class="screen-title">${icon('shop', 'icon title-icon')} The soot merchant</h2>
      <p class="panel-blurb">“Cards, relics, and I'll take a card off your hands. Gold only, keeper.” You carry <b>${s.gold} gold</b>.</p>
      <div class="shop-row">${cards}${relic}</div>
      <h3 class="draft-title">Remove a card from your deck — ${shop.removePrice} gold ${shop.removed ? '(done)' : ''}</h3>
      <div class="forge-row">${removable.slice(0, 10).map(({ inst, i }) =>
        cardHtml(inst, { small: true, playable: !shop.removed && s.gold >= shop.removePrice,
          data: `data-action="shop-remove" data-index="${i}"` })).join('')}</div>
      <button type="button" class="primary-btn" data-action="to-map">Leave the shop →</button>
    </section>
  </main>`;
}

function eventScreen(s) {
  const ev = s.event;
  const choices = ev.resolved
    ? `<p class="event-result">${esc(ev.resolved)}</p>
       <button type="button" class="primary-btn" data-action="to-map">Climb on →</button>`
    : ev.choices.map((choice, i) => `
      <button type="button" class="choice-card event-choice" data-action="event-choice" data-index="${i}"
        ${choice.can(s) ? '' : 'disabled'}><b>${esc(choice.label)}</b><span>${esc(choice.hint)}</span></button>`).join('');
  return `${topBar(s)}
  <main class="panel-main">
    <section class="panel event-panel">
      <h2 class="screen-title">${icon('event', 'icon title-icon')} ${esc(ev.title)}</h2>
      <p class="panel-blurb">${esc(ev.body)}</p>
      <div class="event-choices">${choices}</div>
    </section>
  </main>`;
}

function titleScreen(s) {
  const starter = ['ember_strike', 'ash_guard', 'kindle', 'lantern_swing']
    .map((id, i) => cardHtml({ id, up: false }, { style: `--rot:${(i - 1.5) * 5}deg;--lift:${Math.abs(i - 1.5) * 8}px` })).join('');
  return `<main class="title-main">
    <div class="title-left">
      <div class="title-brand">${icon('lantern', 'icon title-lantern')}<h1>EMBERDECK</h1></div>
      <p class="title-tag">A roguelike deckbuilder. Climb the burning tower, room by room,
        and keep the lantern lit: every card you play <b class="feed-text">feeds</b> or
        <b class="starve-text">starves</b> the flame.</p>
      <ul class="title-rules">
        <li><b>Deck &amp; hand</b> — draw 5, spend <b>energy</b>, draft a card after every fight.</li>
        <li><b>Flame meter</b> — 7+ is Bright (attacks +2); 2 or less is Dim. Starve it for power, feed it to live.</li>
        <li><b>Enemy intents</b> — the badge over each wraith is its next move. Plan around it.</li>
        <li><b>Room map</b> — 8 floors of combat, elites, rests, shops and events, ending at the Pyre Sovereign.</li>
      </ul>
      <button type="button" class="primary-btn big" data-action="start">Light the lantern — start the climb</button>
      <p class="title-keys">Mouse or keys 1–9 play cards · E ends turn · D deck · H help · M mute · seed ${s.seed}</p>
    </div>
    <div class="title-cards">${starter}</div>
  </main>`;
}

function endScreen(s, won) {
  return `${topBar(s)}
  <main class="panel-main">
    <section class="panel end-panel">
      <h2 class="screen-title end-title">${won ? '☀ DAWN OVER THE TOWER' : '✦ THE LANTERN GOES OUT'}</h2>
      <p class="panel-blurb">${won
        ? 'The Pyre Sovereign crumbles to kind ash. You carry the first light of morning down the stair.'
        : `The tower keeps your light on floor ${Math.min(s.floor, 9)}. The next keeper will find your deck in the ash.`}</p>
      <div class="end-stats">
        <span>Floor <b>${Math.min(s.floor, 9)}/9</b></span>
        <span>Wraiths felled <b>${s.kills}</b></span>
        <span>Cards played <b>${s.cardsPlayed}</b></span>
        <span>Deck <b>${s.deck.length}</b> cards</span>
        <span>Relics <b>${s.relics.length}</b></span>
        <span>Gold <b>${s.gold}</b></span>
      </div>
      <button type="button" class="primary-btn big" data-action="restart">New run — relight the lantern</button>
    </section>
  </main>`;
}

function overlayHtml(s) {
  if (s.overlay === 'deck') {
    const sorted = s.deck.slice().sort((a, b) =>
      CARDS[a.id].cost - CARDS[b.id].cost || CARDS[a.id].name.localeCompare(CARDS[b.id].name));
    return `<div class="overlay" data-action="close-overlay">
      <section class="overlay-panel" role="dialog" aria-label="Your deck">
        <h2>Your deck — ${s.deck.length} cards</h2>
        <div class="deck-grid">${sorted.map((inst) => cardHtml(inst, { small: true })).join('')}</div>
        <button type="button" class="primary-btn" data-action="close-overlay">Close (Esc)</button>
      </section></div>`;
  }
  if (s.overlay === 'help') {
    return `<div class="overlay" data-action="close-overlay">
      <section class="overlay-panel help-panel" role="dialog" aria-label="How to play">
        <h2>How to climb</h2>
        <ul class="help-list">
          <li><b>Goal:</b> cross 8 floors of rooms on the map and defeat the Pyre Sovereign at the top. That room ends the run — win or fall.</li>
          <li><b>Combat:</b> you have 3 energy a turn and draw 5 cards. Click a card, then click an enemy if it needs a target. Keys 1–9 select, E ends the turn.</li>
          <li><b>Intents:</b> the badge above each enemy is its next move — sword damage, shield block, flame buff, star debuff.</li>
          <li><b>Flame:</b> cards feed (▲) or starve (▼) the lantern. Flame 7–10 is Bright: attacks +2. Flame 0–2 is Dim: block cards that do not feed give half.</li>
          <li><b>Statuses:</b> Burn ticks at the enemy's turn, Vulnerable takes +50% damage, Weak deals −25%, Block absorbs damage and fades each turn.</li>
          <li><b>Between fights:</b> draft 1 of 3 cards, rest to heal or forge, spend gold in shops, gamble on events, collect relics from elites and treasure.</li>
        </ul>
        <button type="button" class="primary-btn" data-action="close-overlay">Close (Esc)</button>
      </section></div>`;
  }
  return '';
}

export function render(s) {
  let body = '';
  switch (s.screen) {
    case 'title': body = titleScreen(s); break;
    case 'map': body = mapScreen(s); break;
    case 'combat': body = combatScreen(s); break;
    case 'reward': body = rewardScreen(s); break;
    case 'treasure': body = rewardScreen(s, true); break;
    case 'rest': body = restScreen(s); break;
    case 'shop': body = shopScreen(s); break;
    case 'event': body = eventScreen(s); break;
    case 'victory': body = endScreen(s, true); break;
    case 'gameover': body = endScreen(s, false); break;
    default: body = titleScreen(s);
  }
  return `<div class="stage screen-${s.screen}${s.shake ? ' shake' : ''}">${body}${overlayHtml(s)}
    <div class="floaters" aria-hidden="true"></div></div>`;
}
