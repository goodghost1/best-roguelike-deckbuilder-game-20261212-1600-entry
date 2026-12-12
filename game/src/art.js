// All art is hand-drawn inline SVG: hooded ash wraiths, the lantern-keeper,
// card illustrations, map-room glyphs and intent badges. No image files, no
// network — the tower is painted with paths and gradients.

const uid = (() => { let n = 0; return () => `g${++n}`; })();

// ---- enemy figures --------------------------------------------------------
// One wraith body, dressed per kind: horns, hound ears, a bell, stone bulk,
// dancer ribbons, a toll key, a sovereign crown.
export function enemyArt(kind, hue) {
  const g = uid();
  const body = `hsl(${hue} 32% 22%)`;
  const dark = `hsl(${hue} 38% 13%)`;
  const glow = `hsl(${hue} 95% 64%)`;
  const extras = {
    imp: `<path d="M38 34 Q26 12 14 10 Q26 26 30 40Z" fill="${dark}"/><path d="M82 34 Q94 12 106 10 Q94 26 90 40Z" fill="${dark}"/>`,
    hound: `<path d="M34 36 L24 6 L48 24Z" fill="${dark}"/><path d="M86 36 L96 6 L72 24Z" fill="${dark}"/><ellipse cx="60" cy="66" rx="13" ry="9" fill="${dark}"/>`,
    acolyte: `<path d="M60 4 Q92 22 88 52 L32 52 Q28 22 60 4Z" fill="${dark}"/><circle cx="60" cy="96" r="7" fill="none" stroke="${glow}" stroke-width="3"/>`,
    wraith: `<path d="M46 18 Q60 4 74 18 L78 34 L42 34Z" fill="hsl(45 70% 42%)"/><circle cx="60" cy="40" r="5" fill="hsl(45 90% 60%)"/>`,
    golem: `<path d="M22 70 L34 34 L86 34 L98 70 L92 128 L28 128Z" fill="${dark}"/><path d="M40 60 L56 84 L44 108 M78 54 L66 86 L82 112" stroke="${glow}" stroke-width="3" fill="none" opacity=".8"/>`,
    dancer: `<path d="M28 60 Q4 84 14 118 Q26 92 38 84Z" fill="${glow}" opacity=".55"/><path d="M92 60 Q116 84 106 118 Q94 92 82 84Z" fill="${glow}" opacity=".55"/>`,
    tollkeeper: `<circle cx="96" cy="96" r="11" fill="none" stroke="hsl(45 85% 55%)" stroke-width="5"/><path d="M96 107 L96 128 M96 118 L108 118 M96 128 L106 128" stroke="hsl(45 85% 55%)" stroke-width="5"/><path d="M44 16 Q60 2 76 16 L80 32 L40 32Z" fill="hsl(45 70% 42%)"/>`,
    sovereign: `<path d="M34 30 L42 6 L54 24 L60 2 L66 24 L78 6 L86 30Z" fill="hsl(42 92% 52%)"/><circle cx="60" cy="34" r="5" fill="hsl(8 95% 58%)"/><path d="M18 78 Q2 108 16 140 Q26 108 34 96Z" fill="hsl(14 90% 48%)" opacity=".7"/><path d="M102 78 Q118 108 104 140 Q94 108 86 96Z" fill="hsl(14 90% 48%)" opacity=".7"/>`,
  }[kind] ?? '';
  const bulky = kind === 'golem' || kind === 'sovereign' || kind === 'tollkeeper';
  const cloak = bulky
    ? 'M60 26 Q96 34 100 78 L106 142 L88 130 L74 146 L60 132 L46 146 L32 130 L14 142 L20 78 Q24 34 60 26Z'
    : 'M60 24 Q88 32 90 72 L96 140 L80 128 L68 144 L60 130 L52 144 L40 128 L24 140 L30 72 Q32 32 60 24Z';
  return `<svg viewBox="0 0 120 150" class="figure" aria-hidden="true">
    <defs><radialGradient id="${g}" cx="50%" cy="38%" r="65%">
      <stop offset="0%" stop-color="${glow}" stop-opacity=".38"/>
      <stop offset="70%" stop-color="${glow}" stop-opacity="0"/>
    </radialGradient></defs>
    <ellipse cx="60" cy="78" rx="56" ry="70" fill="url(#${g})"/>
    ${extras}
    <path d="${cloak}" fill="${body}" stroke="${dark}" stroke-width="3"/>
    <ellipse cx="60" cy="52" rx="21" ry="24" fill="${dark}"/>
    <circle cx="52" cy="50" r="3.6" fill="${glow}"/><circle cx="68" cy="50" r="3.6" fill="${glow}"/>
    <path d="M50 66 Q60 71 70 66" stroke="${glow}" stroke-width="2.4" fill="none" opacity=".85"/>
    <path d="M34 88 Q18 104 22 122 M86 88 Q102 104 98 122" stroke="${dark}" stroke-width="7" fill="none" stroke-linecap="round"/>
    <path d="M44 96 Q60 106 76 96" stroke="${glow}" stroke-width="2.4" fill="none" opacity=".5"/>
  </svg>`;
}

// ---- the lantern-keeper ---------------------------------------------------
export function keeperArt(flame) {
  const g = uid();
  const bright = flame >= 7;
  const dim = flame <= 2;
  const glowR = dim ? 26 : bright ? 58 : 42;
  return `<svg viewBox="0 0 140 170" class="figure keeper" aria-hidden="true">
    <defs><radialGradient id="${g}" cx="72%" cy="58%" r="60%">
      <stop offset="0%" stop-color="#ffd27a" stop-opacity=".95"/>
      <stop offset="45%" stop-color="#ff9a3c" stop-opacity=".45"/>
      <stop offset="100%" stop-color="#ff9a3c" stop-opacity="0"/>
    </radialGradient></defs>
    <circle cx="101" cy="99" r="${glowR}" fill="url(#${g})"/>
    <path d="M58 30 Q86 38 88 84 L94 156 L76 144 L64 160 L52 144 L36 156 L40 84 Q42 38 58 30Z"
      fill="#274b5c" stroke="#12262f" stroke-width="3"/>
    <path d="M58 30 Q86 38 88 84 L90 118 Q64 104 40 118 L40 84 Q42 38 58 30Z" fill="#2f5d72"/>
    <ellipse cx="60" cy="56" rx="17" ry="19" fill="#f2c99a"/>
    <path d="M42 52 Q44 30 62 28 Q82 30 80 54 Q72 40 60 40 Q48 40 42 52Z" fill="#5a3a26"/>
    <circle cx="54" cy="56" r="2.4" fill="#26303a"/><circle cx="67" cy="56" r="2.4" fill="#26303a"/>
    <path d="M54 67 Q60 70 67 67" stroke="#8a5a3a" stroke-width="2" fill="none"/>
    <path d="M40 92 Q60 100 84 92 L84 104 Q60 112 40 104Z" fill="#c9572e"/>
    <path d="M84 88 Q98 86 101 76" stroke="#f2c99a" stroke-width="7" fill="none" stroke-linecap="round"/>
    <path d="M101 76 L101 84" stroke="#3a3f4a" stroke-width="3"/>
    <rect x="90" y="84" width="22" height="30" rx="4" fill="#2b2f38" stroke="#c9a24d" stroke-width="2.5"/>
    <path d="M101 90 Q108 99 101 108 Q94 99 101 90Z" fill="${dim ? '#c96a2e' : '#ffc44d'}"/>
    <circle cx="101" cy="101" r="3.4" fill="#fff3cf"/>
  </svg>`;
}

// ---- card illustrations ---------------------------------------------------
// Small painted scenes: a gradient sky over tower silhouettes, one bold glyph.
const GLYPHS = {
  slash: '<path d="M22 78 L78 22 M58 16 L84 16 L84 42" stroke="#ffe9b0" stroke-width="7" fill="none" stroke-linecap="round"/>',
  jab: '<path d="M18 60 L70 44 M58 30 L76 42 L62 58" stroke="#ffe9b0" stroke-width="7" fill="none" stroke-linecap="round"/>',
  sparks: '<path d="M30 24 L38 46 L18 40 L36 56 L28 78 M66 18 L72 38 L54 34 L70 48 L64 70" stroke="#ffd27a" stroke-width="5" fill="none" stroke-linecap="round"/>',
  shield: '<path d="M50 14 L78 24 L78 52 Q78 76 50 88 Q22 76 22 52 L22 24Z" fill="#7fd4c1" stroke="#eafff8" stroke-width="3"/><path d="M50 26 L66 32 L66 52 Q66 66 50 74 Q34 66 34 52 L34 32Z" fill="#2f7d6b"/>',
  kindle: '<path d="M50 84 Q26 62 38 36 Q44 50 50 44 Q48 24 62 12 Q64 30 72 40 Q84 64 62 84Z" fill="#ff9a3c"/><path d="M50 80 Q40 64 50 48 Q60 64 50 80Z" fill="#ffd27a"/>',
  flask: '<path d="M42 14 L58 14 L58 34 L72 62 Q78 84 50 84 Q22 84 28 62 L42 34Z" fill="#9fe8ff" opacity=".85"/><path d="M33 62 Q50 52 67 62 Q72 80 50 80 Q28 80 33 62Z" fill="#ff7a2e"/><circle cx="44" cy="70" r="3" fill="#ffd27a"/><circle cx="56" cy="74" r="2.4" fill="#ffd27a"/>',
  stoke: '<path d="M24 78 Q50 60 76 78 L70 88 L30 88Z" fill="#4a3226"/><path d="M50 70 Q30 50 42 28 Q48 40 52 32 Q52 16 64 8 Q66 26 74 36 Q82 58 62 70Z" fill="#ff9a3c"/>',
  sweep: '<path d="M14 72 Q50 40 86 72 M24 84 Q50 58 76 84" stroke="#ffe9b0" stroke-width="7" fill="none" stroke-linecap="round"/>',
  lantern: '<rect x="34" y="26" width="32" height="46" rx="6" fill="#2b2f38" stroke="#c9a24d" stroke-width="4"/><path d="M50 36 Q60 49 50 62 Q40 49 50 36Z" fill="#ffc44d"/><path d="M42 26 Q50 12 58 26 M38 82 L62 82" stroke="#c9a24d" stroke-width="4" fill="none"/>',
  cloak: '<path d="M50 12 Q78 24 80 52 L86 88 L64 78 L50 90 L36 78 L14 88 L20 52 Q22 24 50 12Z" fill="#7a4a8c" stroke="#e6ccff" stroke-width="3"/>',
  wick: '<path d="M50 88 L50 52" stroke="#e8dcc0" stroke-width="6"/><path d="M50 52 Q62 38 50 20 Q38 38 50 52Z" fill="#ffc44d"/><path d="M28 88 L72 88" stroke="#c9a24d" stroke-width="5"/>',
  soot: '<circle cx="36" cy="44" r="20" fill="#5a6472"/><circle cx="62" cy="36" r="16" fill="#454e5c"/><circle cx="58" cy="62" r="22" fill="#39424e"/>',
  arc: '<path d="M12 80 Q50 6 88 80" stroke="#ff9a3c" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M24 80 Q50 30 76 80" stroke="#ffd27a" stroke-width="5" fill="none"/>',
  bell: '<path d="M50 14 Q72 22 72 52 L78 70 L22 70 L28 52 Q28 22 50 14Z" fill="#e8b64c" stroke="#fff0c0" stroke-width="3"/><circle cx="50" cy="80" r="7" fill="#c98f2e"/>',
  wind: '<path d="M14 36 Q48 24 72 36 Q86 44 76 56 Q66 66 56 56 M14 62 Q44 52 82 62" stroke="#bfe8ff" stroke-width="6" fill="none" stroke-linecap="round"/>',
  breath: '<circle cx="50" cy="50" r="26" fill="none" stroke="#9fe8d4" stroke-width="6"/><path d="M50 32 Q62 50 50 68 Q38 50 50 32Z" fill="#9fe8d4"/>',
  heart: '<path d="M50 84 Q16 58 24 34 Q30 16 50 28 Q70 16 76 34 Q84 58 50 84Z" fill="#e84a4a"/><path d="M50 62 Q40 48 50 34 Q60 48 50 62Z" fill="#ffd27a"/>',
  ashfall: '<circle cx="28" cy="26" r="4" fill="#cfd6de"/><circle cx="52" cy="18" r="3" fill="#aeb8c2"/><circle cx="74" cy="30" r="4.4" fill="#cfd6de"/><circle cx="38" cy="52" r="3.4" fill="#aeb8c2"/><circle cx="64" cy="58" r="3" fill="#cfd6de"/><circle cx="48" cy="78" r="4" fill="#8e99a5"/>',
  siphon: '<path d="M20 80 Q44 44 80 20 M62 16 L82 18 L80 38" stroke="#ffd27a" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="26" cy="74" r="7" fill="#ff9a3c"/>',
  armor: '<path d="M50 12 L76 22 L72 56 L50 88 L28 56 L24 22Z" fill="#8a97a8" stroke="#e8f2ff" stroke-width="3"/><path d="M50 24 L50 76 M34 38 L66 38" stroke="#5a6a7c" stroke-width="4"/>',
  backdraft: '<path d="M84 30 Q44 20 26 48 Q14 68 34 80 M22 62 L34 82 L52 68" stroke="#ff9a3c" stroke-width="7" fill="none" stroke-linecap="round"/>',
  dawnbell: '<circle cx="50" cy="34" r="18" fill="#ffd27a"/><path d="M50 58 Q68 64 68 80 L74 90 L26 90 L32 80 Q32 64 50 58Z" fill="#e8b64c"/>',
  pact: '<circle cx="50" cy="50" r="32" fill="none" stroke="#c95a8c" stroke-width="4"/><path d="M50 24 L62 62 L30 40 L70 40 L38 62Z" fill="none" stroke="#ff9ac4" stroke-width="3.4"/>',
  phoenix: '<path d="M50 86 Q34 58 44 36 Q30 40 20 28 Q36 22 44 10 Q48 24 58 16 Q56 32 68 26 Q60 44 66 58 Q70 78 50 86Z" fill="#ff7a2e"/><circle cx="52" cy="40" r="4" fill="#fff3cf"/>',
  rage: '<path d="M50 88 Q18 62 32 30 Q40 46 48 36 Q46 14 64 6 Q64 26 76 36 Q90 64 64 88Z" fill="#e84a2e"/><path d="M50 82 Q38 62 50 44 Q62 62 50 82Z" fill="#ffc44d"/>',
  comet: '<circle cx="68" cy="66" r="14" fill="#ffd27a"/><path d="M60 56 L18 18 M70 52 L34 12 M56 66 L14 42" stroke="#ff9a3c" stroke-width="6" stroke-linecap="round"/>',
  eternal: '<rect x="32" y="22" width="36" height="52" rx="7" fill="#2b2f38" stroke="#ffd27a" stroke-width="4"/><path d="M50 32 Q62 47 50 62 Q38 47 50 32Z" fill="#ffc44d"/><path d="M20 48 Q50 30 80 48" stroke="#ffd27a" stroke-width="3" fill="none" opacity=".7"/>',
};

const ART_HUES = {
  attack: [16, 36], skill: [188, 160], power: [272, 320], starter: [24, 44],
};

export function cardArt(art, type, rarity) {
  const g = uid();
  const [h1, h2] = ART_HUES[type] ?? ART_HUES.skill;
  const rare = rarity === 'rare';
  return `<svg viewBox="0 0 100 100" class="card-art-svg" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
    <defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="hsl(${h2} 62% ${rare ? 30 : 24}%)"/>
      <stop offset="100%" stop-color="hsl(${h1} 70% 13%)"/>
    </linearGradient></defs>
    <rect width="100" height="100" fill="url(#${g})"/>
    <path d="M0 100 L0 74 L16 60 L16 100Z M84 100 L84 56 L100 68 L100 100Z" fill="hsl(${h1} 45% 9%)" opacity=".8"/>
    <circle cx="80" cy="18" r="7" fill="#ffe9b0" opacity=".9"/>
    ${GLYPHS[art] ?? GLYPHS.kindle}
  </svg>`;
}

// ---- small glyphs: intents, rooms, relics, HUD ----------------------------
const ICONS = {
  sword: '<path d="M6 26 L24 8 M18 4 L28 4 L28 14 M10 22 L14 26" stroke="currentColor" stroke-width="3.4" fill="none" stroke-linecap="round"/>',
  shield: '<path d="M16 3 L27 7 L27 16 Q27 25 16 29 Q5 25 5 16 L5 7Z" fill="currentColor"/>',
  buff: '<path d="M16 3 Q24 12 20 20 Q27 16 26 8 Q32 18 26 26 Q16 31 8 24 Q3 14 10 6 Q11 13 15 15 Q13 8 16 3Z" fill="currentColor"/>',
  debuff: '<path d="M16 4 L20 13 L29 13 L22 19 L24 28 L16 22 L8 28 L10 19 L3 13 L12 13Z" fill="currentColor"/>',
  swords: '<path d="M7 25 L23 9 M25 25 L9 9 M18 5 L27 5 L27 14 M5 5 L14 5 L5 14" stroke="currentColor" stroke-width="3" fill="none" stroke-linecap="round"/>',
  skull: '<path d="M16 3 Q27 3 27 15 Q27 21 22 24 L22 29 L10 29 L10 24 Q5 21 5 15 Q5 3 16 3Z" fill="currentColor"/><circle cx="11" cy="15" r="3" fill="#1a1420"/><circle cx="21" cy="15" r="3" fill="#1a1420"/>',
  camp: '<path d="M16 5 L29 27 L3 27Z" fill="none" stroke="currentColor" stroke-width="3"/><path d="M16 17 Q21 22 16 27 Q11 22 16 17Z" fill="currentColor"/>',
  shop: '<path d="M5 12 L8 4 L24 4 L27 12 Q27 17 21 16 Q16 19 11 16 Q5 17 5 12Z" fill="currentColor"/><path d="M8 20 L24 20 L24 28 L8 28Z" fill="currentColor" opacity=".75"/>',
  event: '<path d="M16 3 L19 12 L28 12 L21 18 L23 27 L16 21 L9 27 L11 18 L4 12 L13 12Z" fill="currentColor"/>',
  chest: '<rect x="4" y="12" width="24" height="15" rx="2" fill="currentColor"/><path d="M4 12 Q16 3 28 12Z" fill="currentColor" opacity=".8"/><rect x="13" y="15" width="6" height="7" fill="#1a1420"/>',
  crown: '<path d="M4 24 L6 9 L13 16 L16 6 L19 16 L26 9 L28 24Z" fill="currentColor"/>',
  key: '<circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="3.4"/><path d="M16 16 L27 27 M22 22 L27 22 M25 25 L28 25" stroke="currentColor" stroke-width="3.4"/>',
  oil: '<path d="M12 4 L20 4 L20 10 L24 26 L8 26 L12 10Z" fill="currentColor"/>',
  charm: '<circle cx="16" cy="18" r="9" fill="none" stroke="currentColor" stroke-width="3.2"/><path d="M16 11 Q21 17 16 23 Q11 17 16 11Z" fill="currentColor"/>',
  gloves: '<path d="M9 28 L9 13 Q9 7 13 8 L13 5 Q17 4 17 9 L21 7 Q25 8 24 14 L23 28Z" fill="currentColor"/>',
  amulet: '<path d="M8 4 Q16 14 24 4" stroke="currentColor" stroke-width="2.6" fill="none"/><circle cx="16" cy="20" r="8" fill="currentColor"/>',
  wick: '<path d="M16 28 L16 16" stroke="currentColor" stroke-width="3.4"/><path d="M16 16 Q22 9 16 3 Q10 9 16 16Z" fill="currentColor"/>',
  purse: '<path d="M11 8 L21 8 L25 14 Q28 26 16 28 Q4 26 7 14Z" fill="currentColor"/><path d="M11 8 Q16 3 21 8" stroke="currentColor" stroke-width="2.6" fill="none"/>',
  lantern: '<rect x="9" y="8" width="14" height="18" rx="3" fill="none" stroke="currentColor" stroke-width="3"/><path d="M16 12 Q20 17 16 21 Q12 17 16 12Z" fill="currentColor"/>',
  heart: '<path d="M16 27 Q4 18 7 9 Q10 3 16 8 Q22 3 25 9 Q28 18 16 27Z" fill="currentColor"/>',
  coin: '<circle cx="16" cy="16" r="11" fill="currentColor"/><circle cx="16" cy="16" r="6.5" fill="none" stroke="#7a5210" stroke-width="2.4"/>',
  deck: '<rect x="6" y="4" width="17" height="24" rx="3" fill="currentColor" opacity=".55"/><rect x="10" y="4" width="17" height="24" rx="3" fill="currentColor"/>',
  flame: '<path d="M16 29 Q6 20 11 10 Q13 15 16 13 Q15 6 20 3 Q20 10 24 14 Q28 22 21 29Z" fill="currentColor"/>',
  drop: '<path d="M16 3 Q24 14 24 20 Q24 28 16 28 Q8 28 8 20 Q8 14 16 3Z" fill="currentColor"/>',
};

export function icon(name, cls = 'icon') {
  return `<svg viewBox="0 0 32 32" class="${cls}" aria-hidden="true">${ICONS[name] ?? ICONS.flame}</svg>`;
}

// Sized nested SVG for use inside another SVG (the room map): CSS pixel
// sizes do not apply to nested svg elements, width/height attributes do.
export function iconSvg(name, x, y, size, cls = 'icon') {
  return `<svg x="${x}" y="${y}" width="${size}" height="${size}" viewBox="0 0 32 32" class="${cls}" aria-hidden="true">${ICONS[name] ?? ICONS.flame}</svg>`;
}

export function intentIcon(intent) {
  if (!intent) return '';
  const name = intent.kind === 'attack' || intent.kind === 'multi' ? 'sword'
    : intent.kind === 'block' ? 'shield'
    : intent.kind === 'buff' ? 'buff' : 'debuff';
  return icon(name, 'icon intent-icon');
}
