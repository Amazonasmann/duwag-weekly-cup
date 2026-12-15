export function addDay(table, rows) {
  for (const r of rows) {
    const s = table[r.name] ??= { pts: 0, cups: 0, wins: 0, pod: 0 };
    s.pts += r.pts; s.cups += Number(r.cup); s.wins += r.wins; s.pod += r.pod;
  }
  return table;
}

export function ranked(table) {
  return Object.entries(table).sort(([a, x], [b, y]) =>
    y.pts - x.pts || y.cups - x.cups || y.wins - x.wins || y.pod - x.pod || a.localeCompare(b, 'en'));
}

export function standings(days) {
  const totals = {};
  days.sort((a,b) => a.day - b.day).forEach(d => addDay(totals, d.rows));
  return ranked(totals).map(([name, stats]) => ({ name, ...stats }));
}
