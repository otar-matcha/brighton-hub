import { useEffect, useRef } from 'react';
import { I, Face, Flag } from './bits.jsx';
import { Timeline } from './Sections.jsx';
import { tier, num, rate } from '../lib/logic.js';

function age(p) {
  if (!p.dob) return null;
  const [y, m, q] = p.dob.split('-').map(Number), n = new Date();
  return n.getFullYear() - y - (n.getMonth() + 1 < m || (n.getMonth() + 1 === m && n.getDate() < q) ? 1 : 0);
}

/** Player card in a native <dialog>: form per game, career, swap, fitness and photo. */
export default function PlayerDialog({ id, D, P, S, photos, onClose, onSwap, onFitness, onPick, onRemovePhoto }) {
  const ref = useRef(null);
  const p = id ? P[id] : null;

  useEffect(() => {
    const d = ref.current;
    if (p && !d.open) d.showModal();
    if (!p && d.open) d.close();
  }, [p]);

  let body = null;
  if (p) {
    const on = S.xi.includes(id), n = new Date();
    const bd = p.dob && p.dob.slice(5) === String(n.getMonth() + 1).padStart(2, 0) + '-' + String(n.getDate()).padStart(2, 0);
    const opts = on ? Object.values(P).filter((q) => q.id !== id) : S.xi.map((i) => P[i]);
    body = (
      <>
        <div className="dh">
          <span className={`pic t-${tier(p.form)}`}>
            <Face p={p} photos={photos} />
            <span className="fm">{num(p.form)}</span>
          </span>
          <div>
            <span className="eyebrow">
              No. {num(p.n)} · {p.pos}
            </span>
            <h2 id="dn">{p.name}</h2>
            <span className="nat">
              <Flag D={D} n={p.nat} /> {p.nat || 'Nationality unknown'}
            </span>
          </div>
          <button id="x" aria-label="Close" onClick={onClose}>
            <I n="x" />
          </button>
        </div>
        <div className="db">
          {(p.note || bd) && (
            <p className="warn">
              <I n={bd ? 'cake' : p.status ? 'cross' : 'trending-up'} /> {[bd ? 'It is his birthday today.' : '', p.note].filter(Boolean).join(' ')}
            </p>
          )}
          <div className="facts">
            <div>
              <b>{num(age(p))}</b>age
            </div>
            <div>
              <b>{num(p.apps)}</b>league games
            </div>
            <div>
              <b>{num(p.g)}</b>league goals
            </div>
            <div>
              <b>{num(p.a)}</b>league assists
            </div>
          </div>
          <h3 style={{ marginBottom: 8, '--c': 'var(--gt)' }}>
            <I n="trending-up" /> Form {num(p.form)}
            {p.form != null ? ' out of 100' : ''} ·{' '}
            {p.cards ? (
              <>
                <i className="cy"></i>
                {+p.cards[0]} <i className="cr"></i>
                {+p.cards[1]}
              </>
            ) : (
              'cards unknown'
            )}
          </h3>
          <div className="rx">
            {D.recent.slice(0, 6).map((m, k) => {
              const v = rate(p, m), x = m.p[p.id];
              return (
                <span key={k}>
                  <b className={`fm t-${tier(v)}`}>{num(v)}</b>
                  {m.opp}
                  <br />
                  {x ? `${+x[1]} min${x[2] ? `, ${+x[2]}G` : ''}${x[3] ? `, ${+x[3]}A` : ''}` : 'Did not play'}
                </span>
              );
            })}
          </div>
          <h3 style={{ marginBottom: 8 }}>
            <I n="history" /> Career and transfers
          </h3>
          <Timeline c={p.career} />
          <div className="act">
            <select
              id="sw"
              aria-label="Swap with"
              value=""
              onChange={(e) => {
                if (e.target.value) {
                  onSwap(id, e.target.value);
                  onClose();
                }
              }}
            >
              <option value="">{on ? 'Swap with' : 'Bring on for'}…</option>
              {opts.map((q) => (
                <option key={q.id} value={q.id}>
                  {q.name} ({q.pos})
                </option>
              ))}
            </select>
            <select id="fit" aria-label="Fitness" value={p.status || 'fit'} onChange={(e) => onFitness(id, e.target.value)}>
              {[
                ['fit', 'Fit'],
                ['doubt', 'Doubtful'],
                ['out', 'Out injured'],
              ].map(([v, t]) => (
                <option key={v} value={v}>
                  {t}
                </option>
              ))}
            </select>
            <button id="ph" onClick={() => onPick(id)}>
              {photos[id] ? 'Change' : 'Add'} photo
            </button>
            {photos[id] && (
              <button id="px" onClick={() => onRemovePhoto(id)}>
                Remove photo
              </button>
            )}
          </div>
          <p className="sm" style={{ margin: '12px 0 0' }}>
            “About” fees and earlier career dates are approximate. A dash means no figure found.
          </p>
        </div>
      </>
    );
  }

  return (
    <dialog
      id="dlg"
      ref={ref}
      aria-labelledby="dn"
      onClose={onClose}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
    >
      {body}
    </dialog>
  );
}
