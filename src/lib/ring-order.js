// Orders portfolio cards for the Work ring so neighbours never come from the same
// project or share the same kind of card. Same input always gives the same order.

function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function clashes(a, b) {
  return a.project.id === b.project.id || a.kind === b.kind;
}

function search(order, rest, gapRule, rand, budget) {
  if (budget.left-- <= 0) return null;
  if (!rest.length) {
    const n = order.length;
    for (let i = 0; i < n; i++) {
      const a = order[i];
      if (clashes(a, order[(i + 1) % n])) return null;
      if (gapRule && n > 2 && a.kind === order[(i + 2) % n].kind) return null;
    }
    return order;
  }
  const counts = {};
  rest.forEach((c) => (counts[c.kind] = (counts[c.kind] || 0) + 1));
  const options = rest
    .map((c) => ({c, r: rand()}))
    .sort((x, y) => counts[y.c.kind] - counts[x.c.kind] || x.r - y.r)
    .map((x) => x.c);
  for (const c of options) {
    const last = order[order.length - 1];
    const before = order[order.length - 2];
    if (last && clashes(last, c)) continue;
    if (gapRule && before && before.kind === c.kind) continue;
    const found = search(
      [...order, c],
      rest.filter((x) => x !== c),
      gapRule,
      rand,
      budget,
    );
    if (found) return found;
  }
  return null;
}

export function arrangeCards(cards) {
  for (const gapRule of [true, false]) {
    const found = search([], cards, gapRule, seeded(7), {left: 20000});
    if (found) return found;
  }
  return cards;
}
