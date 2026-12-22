import { useEffect, useState } from 'react';
import { I, Kit, Three } from './bits.jsx';
import { US, all, fin, nextG, price, day, hm, res, sorted, pts, ord } from '../lib/logic.js';

/** Live countdown to the next kick-off, ticking every second. */
function Countdown({ D }) {
  const [, setNow] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const n = nextG(D);
  if (!n) return <time id="cd"></time>;
  let s = Math.floor((new Date(n.ko) - Date.now()) / 1e3);
  let text;
  if (s <= 0) text = n.live ? 'Live now: ' + n.live : 'Kick-off time has passed. Waiting for the score.';
  else {
    const d = Math.floor(s / 86400);
    s %= 86400;
    text = `Starts in ${d ? d + 'd ' : ''}${Math.floor(s / 3600)}h ${String(Math.floor((s % 3600) / 60)).padStart(2, 0)}m ${String(s % 60).padStart(2, 0)}s`;
  }
  return <time id="cd">{text}</time>;
}

function Next({ D }) {
  const n = nextG(D);
  if (!n)
    return (
      <div id="next">
        <span>Next game</span>
        <b>To be confirmed</b>
      </div>
    );
  const q = price(D, n);
  let p = null;
  if (q) {
    const v = q.o.map((x) => 1 / x), t = v[0] + v[1] + v[2];
    p = v.map((x) => (x / t) * 100);
    if (n.h !== US) p.reverse();
  }
  return (
    <div id="next">
      <span>
        <I n="calendar-days" /> Next game · {n.comp} · {day(n.ko)} <I n="clock" /> {hm(n.ko)}
      </span>
      <b>
        <Kit t={n.h} /> {n.h} {n.live ? `${n.hs}–${n.as}` : 'v'} <Kit t={n.a} /> {n.a}
      </b>
      <Countdown D={D} />
      <Three D={D} g={n} c="odds" />
      {p && (
        <div className="prob" role="img" aria-label={`Chance: Brighton win ${Math.round(p[0])}%, draw ${Math.round(p[1])}%, lose ${Math.round(p[2])}%`}>
          {[['Win', '#15803d'], ['Draw', '#64748b'], ['Lose', '#c81e3a']].map(([t, c], i) => (
            <i key={t} style={{ width: p[i] + '%', background: c }}>
              {t} {Math.round(p[i])}%
            </i>
          ))}
        </div>
      )}
    </div>
  );
}

function Last({ D }) {
  const l = all(D).filter(fin).at(-1);
  if (!l) return <div id="last"></div>;
  return (
    <div id="last">
      <span>
        <I n="pitch" /> Last game · {l.comp} · {day(l.ko)}
      </span>
      <b>
        <Kit t={l.h} /> {l.h} {l.hs}–{l.as} {l.a} <Kit t={l.a} />
      </b>
      <span>{l.note}</span>
    </div>
  );
}

function Rank({ D }) {
  const T = sorted(D), i = T.findIndex((r) => r.t === US);
  if (i < 0) return <div id="rank"></div>;
  const f = all(D).filter(fin).slice(-5);
  return (
    <div id="rank">
      <span>
        <I n="trophy" /> League position
      </span>
      <b>
        {ord(i + 1)} · {pts(T[i])} pts
      </b>
      <span className="form" aria-label="Last five results">
        {f.map((g, k) => (
          <i key={k} className={res(g)}>
            {res(g)}
          </i>
        ))}
      </span>
    </div>
  );
}

export default function Header({ D, status, showRefresh, busy, onRefresh }) {
  return (
    <header className="band">
      <div className="top">
        <h1>Brighton fan hub</h1>
        <div className="upd">
          <span id="when" role="status">
            {status}
          </span>
          <button id="refresh" hidden={!showRefresh} disabled={busy} onClick={onRefresh}>
            <I n="refresh-cw" /> Update now
          </button>
        </div>
      </div>
      <div className="score">
        <Next D={D} />
        <Last D={D} />
        <Rank D={D} />
      </div>
    </header>
  );
}

export function Nav() {
  const links = [
    ['team', '#7cc4ff', 'shirt', 'Team'],
    ['form', '#6ee7a0', 'trending-up', 'Form'],
    ['table', '#ffd84d', 'trophy', 'Table'],
    ['games', '#6ee7a0', 'pitch', 'Matches'],
    ['news', '#7cc4ff', 'newspaper', 'News'],
    ['coach', '#ffb27a', 'user-round', 'Coach'],
    ['moves', '#d3b5ff', 'arrow-left-right', 'Transfers'],
    ['ground', '#ffd84d', 'landmark', 'Stadium'],
  ];
  return (
    <nav className="scroll" aria-label="Sections">
      {links.map(([id, c, icon, label]) => (
        <a key={id} href={'#' + id} style={{ '--c': c }}>
          <I n={icon} /> {label}
        </a>
      ))}
    </nav>
  );
}
