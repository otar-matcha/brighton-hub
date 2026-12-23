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
          {['Win', 'Draw', 'Lose'].map((t, i) => (
            <i key={t} className={t} style={{ width: p[i] + '%' }}>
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
      <a href="#videos">Watch highlights</a>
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

const WORD = ['Top', 'Second', 'Third', 'Fourth', 'Fifth', 'Sixth', 'Seventh', 'Eighth', 'Ninth', 'Tenth'];
const HERO = ['kostoulas', 'mitoma', 'hinshelwood'];
const files = import.meta.glob('../assets/hero/*.jpg', { eager: true, query: '?url', import: 'default' });

/** Headline built from the live table and the next fixture. */
function headline(D) {
  const i = sorted(D).findIndex((r) => r.t === US), n = nextG(D);
  const rank = i < 0 ? 'Brighton.' : i === 0 ? 'Top of the league.' : `${WORD[i] || ord(i + 1)} in the league.`;
  if (!n) return [rank, 'Next game to be confirmed.', ''];
  const q = price(D, n), away = n.a === US;
  const w = q && q.o.map((x) => 1 / x);
  const p = w && Math.round((w[away ? 2 : 0] / (w[0] + w[1] + w[2])) * 100);
  const when = day(n.ko, { weekday: 'long', day: 'numeric', month: 'long' });
  return [
    rank,
    `${away ? n.h : n.a} ${n.live ? 'now' : 'next'}.`,
    `${when} at ${hm(n.ko)}, ${away ? 'away' : 'at home'}.${p ? ` Brighton have a ${p}% chance of winning.` : ''}`,
  ];
}

export default function Header({ D, P, status, showRefresh, busy, onRefresh, onOpen }) {
  const [rank, next, text] = headline(D);
  return (
    <header id="top">
      <div className="hero band">
        <div>
          <h1>
            {rank} <span>{next}</span>
          </h1>
          <p>{text}</p>
          <div className="cta">
            <a className="btn" href="#team">
              Pick your team
            </a>
            <a className="btn line" href="#games">
              See all matches
            </a>
          </div>
        </div>
        <div className="tiles">
          {HERO.filter((id) => P[id]).map((id) => (
            <button key={id} onClick={() => onOpen(id)} aria-label={`Open ${P[id].name}`}>
              <img alt="" src={files[`../assets/hero/${id}.jpg`]} />
              <span>{P[id].short}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="strip band">
        <div className="score">
          <Next D={D} />
          <Last D={D} />
          <Rank D={D} />
        </div>
        <div className="upd">
          <span id="when" role="status">
            {status}
          </span>
          <button id="refresh" hidden={!showRefresh} disabled={busy} onClick={onRefresh}>
            <I n="refresh-cw" /> Update now
          </button>
        </div>
      </div>
    </header>
  );
}

export function Nav() {
  const links = [
    ['team', 'Team'],
    ['form', 'Form'],
    ['table', 'Table'],
    ['games', 'Matches'],
  ['videos', 'Highlights'],
    ['news', 'News'],
    ['coach', 'Coach'],
    ['moves', 'Transfers'],
    ['ground', 'Stadium'],
  ];
  return (
    <nav aria-label="Sections">
      <a className="brand" href="#top">
        Brighton fan hub
      </a>
      <div className="scroll">
        {links.map(([id, label]) => (
          <a key={id} href={'#' + id}>
            {label}
          </a>
        ))}
      </div>
    </nav>
  );
}
