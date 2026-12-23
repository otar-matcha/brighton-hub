// Pure helpers: squad building, form scores, formations, odds and table maths.
// Every function takes the data object (D) it works on, so nothing is global.

export const US = 'Brighton';

export const cl = (v, a, b) => Math.max(a, Math.min(b, v));
export const num = (v) => (v == null ? '–' : v);
export const safeUrl = (u) => (/^https:\/\//.test(u) ? u : '#news');

export const plain = (t) =>
  t
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/ı/g, 'i')
    .replace(/ß/g, 'ss')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');

/* ---------- form: one score per game, then a weighted average over six games ---------- */
export const back = (p) => /GK|B$/.test(p.pos);

export function rate(p, m) {
  const x = m.p[p.id];
  if (!x) return null;
  const [st, min, g, a, y, r] = x;
  const w = min / 90;
  let v = 44 + (st ? 8 : 0) + 10 * w + 15 * g + 10 * a - 5 * y - 28 * r + (m.gf > m.ga ? 8 : m.gf < m.ga ? -9 : 0);
  if (min > 44) v += m.ga === 0 ? (back(p) ? 13 : 4) : back(p) ? -3 * (m.ga - 1) : 0;
  return Math.round(cl(v, 0, 100));
}

export function form(D, p) {
  let s = 0, w = 0, min = 0;
  const R6 = D.recent.slice(0, 6);
  R6.forEach((m, i) => {
    const v = rate(p, m);
    if (v == null) return;
    const k = (1 - i * 0.1) * (0.4 + (0.6 * m.p[p.id][1]) / 90);
    s += v * k;
    w += k;
    min += m.p[p.id][1];
  });
  if (!w) return null;
  const f = min / (R6.length * 90);
  return Math.round(cl((s / w) * (0.8 + 0.25 * Math.min(1, f * 1.25)), 0, 100));
}

/** Build the player map from the data plus the user's own fitness overrides. */
export function buildSquad(D, own) {
  const q = D.squad;
  const rm = new Set(q.removed || []);
  const P = {};
  for (const p of [...D.players, ...(q.added || [])]) {
    if (p && p.id && !rm.has(p.id)) {
      P[p.id] = { career: [], pos: 'CM', ...p, short: p.short || p.name, ...(q.stats?.[p.id] || {}) };
    }
  }
  for (const p of Object.values(P)) {
    if (own[p.id] != null) p.status = own[p.id] === 'fit' ? '' : own[p.id];
    p.form = form(D, p);
    p.cards = D.cards[p.id];
  }
  return P;
}

/** Form tier: top 70+, good 55–69, fair 45–54, low below 45. */
export const tier = (v) => (v == null ? 'none' : v >= 70 ? 'top' : v >= 55 ? 'good' : v >= 45 ? 'fair' : 'low');
/** Position line colour: keepers amber, defenders blue, midfielders violet, forwards coral. */
export const PC = (p) => (p.pos === 'GK' ? '#f0b429' : back(p) ? '#5b9dff' : /M$/.test(p.pos) ? '#b392ff' : '#ff7a6b');

/* ---------- formations ---------- */
export const F = {
  '4-2-3-1': 'GK50,95 RB86,75 CB63,80 CB37,80 LB14,75 DM65,57 DM35,57 RW84,35 AM50,38 LW16,35 ST50,14',
  '4-3-3': 'GK50,95 RB86,75 CB63,80 CB37,80 LB14,75 CM75,51 DM50,58 RW84,24 CM25,51 LW16,24 ST50,14',
  '4-4-2': 'GK50,95 RB86,75 CB63,80 CB37,80 LB14,75 CM62,51 CM38,51 RM87,47 ST64,17 LM13,47 ST36,17',
  '3-4-2-1': 'GK50,95 CB78,78 CB50,81 CB22,78 LM12,50 CM62,55 CM38,55 RM88,50 AM69,32 AM31,32 ST50,13',
  '3-5-2': 'GK50,95 CB78,78 CB50,81 CB22,78 LM11,46 CM70,52 DM50,60 RM89,46 CM30,52 ST36,17 ST64,17',
};
export const slots = (f) =>
  F[f].split(' ').map((s) => {
    const m = s.match(/([A-Z]+)(\d+),(\d+)/);
    return { r: m[1], x: +m[2], y: +m[3] };
  });
export const fresh = (D) => ({ f: '4-2-3-1', xi: [...D.squad.lastXI], at: slots('4-2-3-1') });
export const ok = (S, P) =>
  S && F[S.f] && S.at?.length === 11 && S.xi?.length === 11 && new Set(S.xi).size === 11 && S.xi.every((i) => P[i]);

/** The status line under the pitch. */
export function sayText(S, P, D, t) {
  const c = S.xi.filter((i) => !D.squad.lastXI.includes(i)).length;
  const out = S.xi.filter((i) => P[i].status === 'out').map((i) => P[i].short);
  return [
    t,
    c ? `${c} change${c > 1 ? 's' : ''} from the last XI.` : `This is the last XI, ${D.squad.lastXILabel}.`,
    P[S.xi[0]].pos !== 'GK' ? `${P[S.xi[0]].short} is in goal!` : '',
    out.length ? `Injured: ${out.join(', ')}.` : '',
  ]
    .filter(Boolean)
    .join(' ');
}

/** Put eleven names into 4-2-3-1 by moving each close to his usual spot. */
export function place(P, ids) {
  const at = slots('4-2-3-1');
  const C = { GK: [50, 300], RB: [86, 75], CB: [50, 80], LB: [14, 75], DM: [50, 57], CM: [50, 50], AM: [50, 38], RW: [84, 33], LW: [16, 33], ST: [50, 14] };
  const c = (id, k) => {
    const q = C[P[id].pos] || C.CM;
    return Math.hypot(q[0] - at[k].x, q[1] - (k ? at[k].y : 300));
  };
  const o = [...ids];
  for (let z = 1; z; ) {
    z = 0;
    for (let i = 0; i < 11; i++)
      for (let k = i + 1; k < 11; k++)
        if (c(o[i], k) + c(o[k], i) < c(o[i], i) + c(o[k], k) - 0.01) {
          [o[i], o[k]] = [o[k], o[i]];
          z = 1;
        }
  }
  return o;
}

/* ---------- dates ---------- */
export const day = (t, o = { weekday: 'short', day: 'numeric', month: 'short' }) => new Date(t).toLocaleDateString('en-GB', o);
export const hm = (t) => new Date(t).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
export const ord = (n) => n + (n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');

/* ---------- matches ---------- */
export const fin = (g) => g.hs != null && g.as != null && !g.live;
export const res = (g) => {
  const u = g.h === US ? g.hs - g.as : g.as - g.hs;
  return u > 0 ? 'W' : u < 0 ? 'L' : 'D';
};
export const opp = (g) => (g.h === US ? g.a : g.h);
export const all = (D) => [...D.fixtures.games].sort((a, b) => new Date(a.ko) - new Date(b.ko));
export const upcoming = (D) => all(D).filter((g) => !fin(g) && new Date(g.ko).getTime() + 84e5 > Date.now());
export const nextG = (D) => upcoming(D)[0];

/* decimal odds: bookmaker price, else a fair price from a goals model */
export function model(D, g) {
  const T = D.table.rows;
  const gp = (r) => r.w + r.d + r.l;
  const avg = T.reduce((s, r) => s + r.f, 0) / T.reduce((s, r) => s + gp(r), 0);
  const H = T.find((r) => r.t === g.h), A = T.find((r) => r.t === g.a);
  if (!H || !A || !avg) return null;
  const k = (r, c) => (r[c] + 8 * avg) / (gp(r) + 8) / avg;
  const lh = avg * 1.12 * k(H, 'f') * k(A, 'a');
  const la = avg * 0.88 * k(A, 'f') * k(H, 'a');
  const ps = (l, n) => {
    let v = Math.exp(-l);
    for (let i = 1; i <= n; i++) v *= l / i;
    return v;
  };
  const p = [0, 0, 0];
  for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) p[i > j ? 0 : i === j ? 1 : 2] += ps(lh, i) * ps(la, j);
  return p.map((v) => 1 / v);
}

export function price(D, g) {
  if (Array.isArray(g.odds)) return { o: g.odds.slice(0, 3).map(Number), by: g.odds[3] || 'Bookmaker' };
  if (Array.isArray(g.prob)) {
    const p = g.h === US ? g.prob : [...g.prob].reverse();
    return { o: p.map((v) => 100 / v), by: 'Estimate' };
  }
  const m = model(D, g);
  return m && { o: m, by: 'Estimate' };
}

/* ---------- table ---------- */
export const pts = (r) => r.w * 3 + r.d;
export const gd = (r) => r.f - r.a;
export const sorted = (D) => [...D.table.rows].sort((a, b) => pts(b) - pts(a) || gd(b) - gd(a) || b.f - a.f);

/** Shrink a picked image to a 200×200 JPEG data URL. */
export async function shrink(f) {
  const b = await createImageBitmap(f);
  const s = Math.min(b.width, b.height);
  const c = document.createElement('canvas');
  c.width = c.height = 200;
  c.getContext('2d').drawImage(b, (b.width - s) / 2, 0, s, s, 0, 0, 200, 200);
  return c.toDataURL('image/jpeg', 0.8);
}
