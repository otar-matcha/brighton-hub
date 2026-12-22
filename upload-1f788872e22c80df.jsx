// Small presentational pieces shared across sections.
import { num, res, price } from '../lib/logic.js';

/** Icon from the SVG sprite in index.html. */
export const I = ({ n, c = '' }) => (
  <svg className={`i ${c}`} aria-hidden="true">
    <use href={`#i-${n}`} />
  </svg>
);

export function Shirt({ p }) {
  const gk = p.pos === 'GK';
  return (
    <svg className="im" viewBox="0 0 64 64" aria-hidden="true">
      <g clipPath="url(#tee)">
        <rect width="64" height="64" fill={gk ? '#ffd84d' : '#fff'} />
        {!gk && [4, 16, 28, 40, 52].map((x) => <rect key={x} x={x} width="8" height="64" fill="#0a66d0" />)}
        <rect x="19" y="21" width="26" height="22" rx="2" fill={gk ? '#ffd84d' : '#0a4fa8'} />
        <path d="M48 0h16v64H48Z" fill="#00235533" />
      </g>
      <text x="32" y="39" textAnchor="middle" fontFamily="Barlow Condensed,Arial Narrow,sans-serif" fontWeight="800" fontSize="20" fill={gk ? '#3a2b00' : '#fff'}>
        {num(p.n)}
      </text>
    </svg>
  );
}

/** Player photo if the user added one, otherwise his shirt. */
export const Face = ({ p, photos }) => (photos[p.id] ? <img className="im" alt="" src={photos[p.id]} /> : <Shirt p={p} />);

export const Flag = ({ D, n }) => (D.flags[n] ? <img className="flag" alt="" src={D.flags[n]} /> : null);

/** Small yellow/red card counts used on tokens. */
export const Cards = ({ p }) =>
  p.cards ? (
    <>
      {p.cards[0] ? (
        <>
          <i className="cy"></i>
          {p.cards[0]}
        </>
      ) : null}
      {p.cards[1] ? (
        <>
          {' '}
          <i className="cr"></i>
          {p.cards[1]}
        </>
      ) : null}
    </>
  ) : null;

const KIT = {
  Arsenal: ['#e0162b', '#fff'], 'Man City': ['#6cc0ee', '#6cc0ee'], Brighton: ['#0a5fc4', '#fff'], Liverpool: ['#c8102e', '#c8102e'],
  Leeds: ['#fff', '#1d428a'], Brentford: ['#e0162b', '#111'], 'Aston Villa': ['#7a1f3d', '#95bfe5'], Newcastle: ['#111', '#fff'],
  'Hull City': ['#f59a1b', '#111'], Chelsea: ['#1546a0', '#1546a0'], Bournemouth: ['#d5121e', '#111'], Tottenham: ['#fff', '#132257'],
  'Nottm Forest': ['#dd0000', '#fff'], Everton: ['#0b3fa0', '#fff'], Coventry: ['#74c2ec', '#fff'], Sunderland: ['#eb172b', '#fff'],
  Fulham: ['#fff', '#111'], 'Crystal Palace': ['#1b458f', '#c4122e'], Ipswich: ['#1f4ea8', '#fff'], 'Man United': ['#da1a20', '#111'],
  Monaco: ['#e0162b', '#fff'], Panathinaikos: ['#0b7a3b', '#fff'], 'Univ. Craiova': ['#1c62b8', '#fff'],
};

export function Kit({ t }) {
  const k = KIT[t] || ['#94a3b8', '#fff'];
  return (
    <svg className="kit" viewBox="0 0 64 64" aria-hidden="true">
      <path d="M20 6 8 11 1 27l10 6 3-5v32h36V28l3 5 10-6-7-16-12-5c-4 6-20 6-24 0Z" fill={k[1]} stroke="#64748b" strokeWidth="3" />
      <path d="M20 7c4 6 20 6 24 0v51H20Z" fill={k[0]} />
    </svg>
  );
}

/** 1 / X / 2 decimal odds, either the compact row under a fixture ("od") or the header version ("odds"). */
export function Three({ D, g, c }) {
  const q = price(D, g);
  if (!q)
    return c === 'od' ? (
      <div className="od">
        <small style={{ gridColumn: '1/5', textAlign: 'left' }}>No odds yet</small>
      </div>
    ) : null;
  const m = Math.min(...q.o);
  const n = ['1', 'X', '2'];
  const By = c === 'od' ? 'small' : 'em';
  return (
    <div className={c}>
      {q.o.map((v, i) => (
        <span key={i} className={v === m ? 'fav' : ''}>
          {n[i]} <b>{v.toFixed(2)}</b>
        </span>
      ))}
      <By>{q.by}</By>
    </div>
  );
}

export const Res = ({ g }) => (
  <i className={`res ${res(g)}`} style={{ fontStyle: 'normal' }} title={{ W: 'Won', D: 'Drew', L: 'Lost' }[res(g)]}>
    {res(g)}
  </i>
);

