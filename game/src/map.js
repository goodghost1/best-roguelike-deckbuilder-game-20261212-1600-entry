// The tower map: 8 branching floors of rooms, then the Pyre Sovereign at the
// top. The run ends at the boss room — win there and the lantern dawns, die
// anywhere and the tower keeps your light. Node types: combat, elite, rest,
// shop, event, treasure, boss. Paths are drawn as ropes between lanterns.

export const NODE_INFO = {
  combat: { icon: 'swords', label: 'Combat', blurb: 'Ash wraiths bar the stair.' },
  elite: { icon: 'skull', label: 'Elite', blurb: 'A toll-keeper. Rich reward, real danger.' },
  rest: { icon: 'camp', label: 'Rest', blurb: 'Heal, or forge a card stronger.' },
  shop: { icon: 'shop', label: 'Shop', blurb: 'Spend gold on cards, a relic, or a removal.' },
  event: { icon: 'event', label: 'Event', blurb: 'Something glitters in the ash.' },
  treasure: { icon: 'chest', label: 'Treasure', blurb: 'A relic sleeps here.' },
  boss: { icon: 'crown', label: 'Pyre Sovereign', blurb: 'The top of the tower. The run ends here.' },
};

export const FLOORS = 8;

export function generateMap(rng) {
  const rows = [];
  for (let r = 0; r < FLOORS; r++) {
    const count = r === 0 ? 3 : rng.int(2, 4);
    const row = [];
    for (let i = 0; i < count; i++) {
      row.push({
        id: `r${r}n${i}`, row: r, col: i,
        x: count === 1 ? 0.5 : 0.14 + (0.72 * i) / (count - 1) + rng.int(-3, 3) / 100,
        type: 'combat', next: [], visited: false,
      });
    }
    rows.push(row);
  }
  const boss = { id: 'boss', row: FLOORS, col: 0, x: 0.5, type: 'boss', next: [], visited: false };
  rows.push([boss]);

  // Wire each node to 1-2 nearest nodes on the floor above; guarantee every
  // upper node has at least one rope down.
  for (let r = 0; r < FLOORS; r++) {
    const cur = rows[r];
    const up = rows[r + 1];
    for (const node of cur) {
      const sorted = up.slice().sort((a, b) => Math.abs(a.x - node.x) - Math.abs(b.x - node.x));
      node.next = [sorted[0].id];
      if (sorted[1] && rng.chance(0.45)) node.next.push(sorted[1].id);
    }
    for (const upNode of up) {
      if (!cur.some((n) => n.next.includes(upNode.id))) {
        const nearest = cur.slice().sort((a, b) => Math.abs(a.x - upNode.x) - Math.abs(b.x - upNode.x))[0];
        if (!nearest.next.includes(upNode.id)) nearest.next.push(upNode.id);
      }
    }
  }

  // Room types with pacing rules: gentle first floor, a rest before the
  // boss, elites only once the deck can answer them.
  for (let r = 0; r < FLOORS; r++) {
    for (const node of rows[r]) {
      if (r === 0) node.type = 'combat';
      else if (r === FLOORS - 1) node.type = rng.weighted([['rest', 3], ['shop', 2], ['elite', 1]]);
      else if (r === 3) node.type = rng.weighted([['treasure', 2], ['combat', 3], ['event', 2], ['shop', 1]]);
      else node.type = rng.weighted([
        ['combat', 46], ['event', 16], ['rest', 12], ['shop', 10],
        ['elite', r >= 2 ? 12 : 0], ['treasure', 4],
      ]);
    }
  }
  // At least one rest and one shop somewhere in the middle floors.
  const mid = rows.slice(2, FLOORS - 1).flat();
  if (!mid.some((n) => n.type === 'rest')) rng.pick(mid).type = 'rest';
  if (!mid.some((n) => n.type === 'shop')) rng.pick(mid).type = 'shop';

  return { rows, bossId: 'boss' };
}

export function nodeById(map, id) {
  for (const row of map.rows) {
    const found = row.find((n) => n.id === id);
    if (found) return found;
  }
  return null;
}

// Nodes the keeper may step to next: row 0 at the start, then the ropes out
// of the current room.
export function reachableNodes(map, currentId) {
  if (!currentId) return map.rows[0];
  const cur = nodeById(map, currentId);
  return (cur?.next ?? []).map((id) => nodeById(map, id)).filter(Boolean);
}
