// Zustandsauswertung nach vorsatzStand() des lifetracker-Prototyps.
export function verschiebe(datum, tage) {
  const [j,m,t] = datum.split('-').map(Number);
  const d = new Date(Date.UTC(j,m-1,t+tage));
  return d.toISOString().slice(0,10);
}
export function vorsatzStand(v, heute, log, habit) {
  if (!v) return null;
  const getanAm = d => habit.type === 'count' ? (log[d]?.[v.hid] || 0) >= habit.target : !!log[d]?.[v.hid];
  if (v.ab > heute) return {zustand:'morgen', getan:0};
  let getan = 0;
  for (let d = v.ab; d < heute; d = verschiebe(d, 1)) {
    if (getanAm(d)) { if (++getan >= v.n) return {zustand:'erfuellt', getan}; }
    else if (!log[d]?.bereit) return {zustand:'verfallen', getan, offen:d};
  }
  if (getanAm(heute)) return {zustand:++getan >= v.n ? 'erfuellt' : 'laeuft', getan, heuteGetan:true};
  return {zustand:'laeuft', getan, heuteGeschrieben:!!log[heute]?.bereit};
}
