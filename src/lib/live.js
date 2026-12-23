// Live data: ESPN's free public feed, read by the browser. No key, no server.
// Each job fills one part of a copy of the data; the caller swaps it in afterwards.
import { US, cl, plain, fin, opp, all, day, place } from './logic.js';

const E = 'https://site.api.espn.com/apis/';
const SOC = E + 'site/v2/sports/soccer/';
const TID = '331';

const NM = {
  'Brighton & Hove Albion': US,
  'Manchester City': 'Man City',
  'Manchester United': 'Man United',
  'AFC Bournemouth': 'Bournemouth',
  'Newcastle United': 'Newcastle',
  'Tottenham Hotspur': 'Tottenham',
  'Nottingham Forest': 'Nottm Forest',
  'Leeds United': 'Leeds',
  'Coventry City': 'Coventry',
  'Ipswich Town': 'Ipswich',
  'AS Monaco': 'Monaco',
  'Universitatea Craiova': 'Univ. Craiova',
};
const nm = (t) => NM[t] || t;

const J = async (u) => {
  const c = new AbortController();
  const t = setTimeout(() => c.abort(), 12e3);
  try {
    const r = await fetch(u, { signal: c.signal });
    if (!r.ok) throw Error(r.status);
    return await r.json();
  } finally {
    clearTimeout(t);
  }
};

const cp = (l) => {
  const s = l?.slug || '';
  return s === 'eng.1'
    ? 'PL'
    : s.startsWith('uefa.europa.conf')
      ? 'UECL'
      : s === 'eng.fa'
        ? 'FA Cup'
        : s === 'eng.league_cup'
          ? 'League Cup'
          : /friend/i.test(s + (l?.name || ''))
            ? null
            : l?.abbreviation || l?.name || 'Cup';
};
const val = (v) => (v == null ? null : Number(typeof v === 'object' ? v.value ?? v.displayValue : v));
const dec = (m) => {
  m = m === 'EVEN' ? 100 : Number(m);
  return Number.isFinite(m) && m ? (m > 0 ? 1 + m / 100 : 1 + 100 / -m) : null;
};

function game(e) {
  const c = e.competitions?.[0];
  const t = (k) => c?.competitors?.find((x) => x.homeAway === k);
  const h = t('home'), a = t('away'), comp = cp(e.league);
  const s = c?.status?.type?.state || e.status?.type?.state;
  if (!h || !a || !comp || isNaN(new Date(e.date))) return null;
  const on = s === 'in' || s === 'post';
  return {
    id: String(e.id),
    slug: e.league?.slug,
    ko: e.date,
    comp,
    h: nm(h.team.displayName),
    a: nm(a.team.displayName),
    hs: on ? val(h.score) : null,
    as: on ? val(a.score) : null,
    live: s === 'in' ? c.status.displayClock || 'Live' : '',
    note: '',
    prob: null,
    odds: null,
  };
}

function odds(o) {
  if (!o) return null;
  const m = o.moneyline;
  const g = (k) => dec(m?.[k]?.close?.odds ?? m?.[k]?.open?.odds ?? (k === 'draw' ? o.drawOdds : o[k + 'TeamOdds'])?.moneyLine);
  const r = ['home', 'draw', 'away'].map(g);
  return r.every(Boolean) ? [...r, o.provider?.name || 'Bookmaker'] : null;
}

const did = (v) => v === true || v?.didSub === true;

/** The jobs, in the same order and with the same names as the original page. */
export function makeJobs(D, P) {
  const find = (n, name) =>
    Object.values(P).find((p) => String(p.n) === String(n)) ||
    Object.values(P).find((p) => plain(name || '').includes(plain(p.short)));

  function played(j, g) {
    const r = j.rosters?.find((x) => String(x.team?.id) === TID)?.roster;
    if (!r?.length) return null;
    const p = {}, xi = [];
    for (const x of r) {
      const q = find(x.jersey, x.athlete?.displayName);
      if (!q) continue;
      const st = !!x.starter, sin = did(x.subbedIn);
      if (st) xi.push(q.id);
      if (!st && !sin) continue;
      const v = (n) => Number(x.stats?.find((s) => s.name === n)?.value) || 0;
      const c = x.plays?.find((y) => y.substitution)?.clock?.displayValue;
      const m = c ? cl(parseInt(c), 1, 90) : 70;
      p[q.id] = [+st, st ? (did(x.subbedOut) ? m : 90) : Math.max(1, 90 - m), v('totalGoals'), v('goalAssists'), v('yellowCards'), v('redCards')];
    }
    const home = g.h === US;
    return Object.keys(p).length > 8
      ? { xi, m: { id: g.id, ko: g.ko, comp: g.comp, opp: opp(g), gf: home ? g.hs : g.as, ga: home ? g.as : g.hs, p } }
      : null;
  }

  return {
    async Table() {
      const j = await J(E + 'v2/sports/soccer/eng.1/standings');
      const rows = j.children[0].standings.entries.map((e) => {
        const v = (n) => Number(e.stats.find((s) => s.name === n)?.value);
        return { t: nm(e.team.displayName), w: v('wins'), d: v('ties'), l: v('losses'), f: v('pointsFor'), a: v('pointsAgainst') };
      });
      if (rows.length !== 20 || rows.some((r) => [r.w, r.d, r.l, r.f, r.a].some((x) => !Number.isFinite(x)))) throw 0;
      D.table = { asOf: new Date().toISOString(), source: 'ESPN', rows };
    },

    async Matches() {
      const R = (
        await Promise.allSettled([J(SOC + 'all/teams/' + TID + '/schedule'), J(SOC + 'all/teams/' + TID + '/schedule?fixture=true')])
      ).filter((r) => r.status === 'fulfilled');
      if (!R.length) throw 0;
      const near = (a, b) => a.h === b.h && a.a === b.a && a.comp === b.comp && Math.abs(new Date(a.ko) - new Date(b.ko)) < 864e5 * 3;
      const G = [...D.fixtures.games];
      for (const g of R.flatMap((r) => (r.value.events || []).map(game))) {
        if (!g) continue;
        const i = G.findIndex((o) => o.id === g.id || near(o, g));
        if (i < 0) G.push(g);
        else if (!(fin(G[i]) && g.hs == null)) G[i] = { ...g, note: G[i].note, odds: G[i].odds, prob: G[i].prob };
      }
      D.fixtures = { asOf: new Date().toISOString(), games: G.filter((g, i) => !G.slice(0, i).some((o) => (o.id && o.id === g.id) || near(o, g))) };

      await Promise.allSettled(
        all(D)
          .filter((g) => !fin(g) && g.id && g.slug && new Date(g.ko) > Date.now() - 84e5)
          .slice(0, 4)
          .map(async (g) => {
            const j = await J(`${SOC}${g.slug}/summary?event=${g.id}`);
            const o = odds(j.pickcenter?.[0] || j.odds?.[0] || j.header?.competitions?.[0]?.odds?.[0]);
            if (o) g.odds = o;
          }),
      );

      const last = all(D).filter((g) => fin(g) && g.id).slice(-6).reverse();
      const got = (
        await Promise.allSettled(
          last.map(async (g) => D.recent.find((m) => m.id === g.id) || played(await J(`${SOC}${g.slug}/summary?event=${g.id}`), g)),
        )
      )
        .map((r) => r.value)
        .filter(Boolean);
      const rec = got.map((x) => x.m || x);
      const old = D.recent.filter((m) => !rec.some((r) => r.opp === m.opp && Math.abs(new Date(r.ko) - new Date(m.ko)) < 864e5 * 2));
      if (rec.length) D.recent = [...rec, ...old].sort((a, b) => new Date(b.ko) - new Date(a.ko)).slice(0, 6);
      const n = got.find((x) => x.xi);
      if (n && n.xi.length === 11 && new Date(n.m.ko) > new Date('2026-12-21'))
        D.squad = { ...D.squad, lastXI: place(P, n.xi), lastXILabel: `v ${n.m.opp}, ${day(n.m.ko, { day: 'numeric', month: 'short' })}` };
    },

    async Squad() {
      const j = await J(SOC + 'eng.1/teams/' + TID + '/roster');
      const stats = { ...D.squad.stats }, added = [...(D.squad.added || [])];
      if (!j.athletes?.length) throw 0;
      D.cards = { ...D.cards };
      for (const x of j.athletes) {
        const S1 = Object.fromEntries((x.statistics?.splits?.categories || []).flatMap((c) => c.stats.map((s) => [s.name, Number(s.value)])));
        if (!('appearances' in S1)) continue;
        let p = find(x.jersey, x.displayName);
        if (p && !plain(x.displayName).includes(plain(p.short))) p = Object.values(P).find((q) => plain(x.displayName).includes(plain(q.short)));
        if (!p) {
          if (!S1.appearances || added.some((q) => q.id === 'e' + x.id)) continue;
          p = {
            id: 'e' + x.id,
            n: x.jersey,
            name: x.displayName,
            short: x.displayName.split(' ').at(-1),
            pos: { G: 'GK', D: 'CB', F: 'ST' }[(x.position?.name || '')[0]] || 'CM',
            nat: x.citizenship || '',
            dob: (x.dateOfBirth || '').slice(0, 10),
            career: [],
          };
          added.push(p);
        }
        if (S1.appearances < (p.apps || 0)) continue;
        stats[p.id] = { apps: S1.appearances, g: S1.totalGoals || 0, a: S1.goalAssists || 0 };
        D.cards[p.id] = [S1.yellowCards || 0, S1.redCards || 0];
        const w = x.injuries?.[0];
        if (w) {
          stats[p.id].status = 'out';
          stats[p.id].note = String(w.type?.description || w.details?.type || w.status || 'Injured');
        }
      }
      D.squad = { ...D.squad, stats, added };
    },

    async News() {
      const j = await J(SOC + 'eng.1/news?limit=20&team=' + TID);
      const N = (j.articles || [])
        .filter((a) => a.headline && a.published)
        .map((a) => ({
          tag: /Recap|Preview/.test(a.type)
            ? 'Match'
            : /injur|ruled out|fitness/i.test(a.headline)
              ? 'Injuries'
              : /transfer|sign|loan|bid/i.test(a.headline)
                ? 'Transfers'
                : /h[uü]rzeler|coach|manager/i.test(a.headline)
                  ? 'Coach'
                  : 'Club',
          title: a.headline,
          src: 'ESPN',
          date: a.published.slice(0, 10),
          url: (a.links?.web?.href || '').replace(/^http:/, 'https:'),
        }));
      if (!N.length) throw 0;
      const u = new Set(N.map((n) => n.url));
      D.news = {
        asOf: new Date().toISOString(),
        items: [...N, ...D.news.items.filter((n) => !u.has(n.url))].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 15),
      };
    },
  };
}

export const KEEP = ['table', 'fixtures', 'recent', 'news', 'cards', 'squad'];
