// Small presentational pieces shared across sections.
import { createContext, useContext } from 'react';
import { num, res, price } from '../lib/logic.js';
import { PHOTO } from '../lib/looks.js';
import Avatar from './Avatar.jsx';

/** 'photo' shows real headshots where there is one; 'avatar' draws everyone game-style. */
export const LookCtx = createContext('photo');

/** Icon from the SVG sprite in index.html. */
export const I = ({ n, c = '' }) => (
  <svg className={`i ${c}`} aria-hidden="true">
    <use href={`#i-${n}`} />
  </svg>
);

/**
 * A face: the user's own photo first, then a bundled headshot, then a drawn avatar.
 * In avatar mode everyone is drawn, so the squad looks like one game.
 */
export function Face({ p, photos }) {
  const mode = useContext(LookCtx);
  const src = mode === 'avatar' ? null : photos[p.id] || PHOTO[p.id];
  return src ? <img className="im" alt="" src={src} draggable="false" /> : <Avatar p={p} />;
}

export const Flag = ({ D, n, c = 'flag' }) => (D.flags[n] ? <img className={c} alt="" title={n} src={D.flags[n]} /> : null);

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

