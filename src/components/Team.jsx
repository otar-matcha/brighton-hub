import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { I, Face, Cards, Flag } from './bits.jsx';
import { F, tier, PC, num } from '../lib/logic.js';

const ORDER = 'GK RB CB LB DM CM AM RW LW ST'.split(' ');

function Status({ p }) {
  if (p.status === 'out')
    return (
      <span className="st">
        <I n="cross" />
        Out
      </span>
    );
  if (p.status === 'doubt')
    return (
      <span className="st doubt">
        <I n="cross" />
        Doubt
      </span>
    );
  return null;
}

/** One player card: form rating, flag, face, name and role, like a card in a football game. */
export function Tok({ D, p, r, style, photos, className = '', id }) {
  return (
    <button
      className={`tok t-${tier(p.form)} ${className}`.trim()}
      id={id}
      data-id={p.id}
      style={style}
      aria-label={`${p.name}, ${r}, ${p.nat || 'nationality unknown'}, form ${p.form ?? 'unknown'}`}
    >
      <span className="fm">{num(p.form)}</span>
      <Flag D={D} n={p.nat} c="tf" />
      <span className="pic">
        <Face p={p} photos={photos} />
      </span>
      <b>{p.short}</b>
      <small style={{ '--pc': PC(p) }}>
        <i className="pd"></i>
        {r} <Cards p={p} />
      </small>
      <Status p={p} />
    </button>
  );
}

export default function Team({ D, P, S, photos, look, onLook, say, canUndo, onShape, onUndo, onReset, onBest, onBulk, onSwap, onMoveSlot, onDropOnSlot, onSay, onOpen }) {
  const pitch = useRef(null);
  const drag = useRef(null); // { id, x, y, pid, started }
  const moved = useRef(false);
  const [ghost, setGhost] = useState(null); // { id, x, y }
  const [over, setOver] = useState(null);

  // Keep the latest props for the document-level pointer listeners.
  const latest = useRef();
  latest.current = { S, onSwap, onMoveSlot, onDropOnSlot, onSay, P };

  useEffect(() => {
    const end = () => {
      drag.current = null;
      setGhost(null);
      setOver(null);
    };
    const move = (e) => {
      const d = drag.current;
      if (!d || e.pointerId !== d.pid) return;
      if (!d.started) {
        if (Math.hypot(e.clientX - d.x, e.clientY - d.y) < 7) return;
        moved.current = true;
        d.started = true;
      }
      setGhost({ id: d.id, x: e.clientX, y: e.clientY });
      const t = document.elementFromPoint(e.clientX, e.clientY)?.closest('.tok');
      setOver(t && t.dataset.id !== d.id && t.id !== 'ghost' ? t.dataset.id : null);
    };
    const up = (e) => {
      const d = drag.current;
      if (!d || e.pointerId !== d.pid) return;
      if (d.started) {
        const { S, onSwap, onMoveSlot, onDropOnSlot, onSay, P } = latest.current;
        const h = document.elementFromPoint(e.clientX, e.clientY);
        const t = h?.closest('.tok');
        const id = d.id, i = S.xi.indexOf(id);
        if (t && t.dataset.id !== id) onSwap(id, t.dataset.id);
        else if (h?.closest('#pitch')) {
          const r = pitch.current.getBoundingClientRect();
          const x = ((e.clientX - r.left) / r.width) * 100;
          const y = (((e.clientY - r.top) / r.height) * 100) / 0.96;
          if (i >= 0) {
            if (i) onMoveSlot(i, Math.max(9, Math.min(91, x)), Math.max(9, Math.min(93, y)), `${P[id].short} moved.`);
            else onSay('The goalkeeper stays in goal.');
          } else onDropOnSlot(id, x, y);
        }
      }
      end();
    };
    const cancel = (e) => {
      if (drag.current && e.pointerId === drag.current.pid) {
        moved.current = false;
        end();
      }
    };
    addEventListener('pointermove', move);
    addEventListener('pointerup', up);
    addEventListener('pointercancel', cancel);
    return () => {
      removeEventListener('pointermove', move);
      removeEventListener('pointerup', up);
      removeEventListener('pointercancel', cancel);
    };
  }, []);

  const onPointerDown = (e) => {
    const t = e.target.closest('.tok');
    moved.current = false;
    if (!t || e.button) return;
    drag.current = { id: t.dataset.id, x: e.clientX, y: e.clientY, pid: e.pointerId, started: false };
  };

  const onClick = (e) => {
    const t = e.target.closest('.tok');
    if (!t) return;
    if (moved.current && e.detail) {
      moved.current = false;
      return;
    }
    onOpen(t.dataset.id);
  };

  const cls = (id) => [over === id ? 'over' : '', ghost?.id === id ? 'drag' : ''].filter(Boolean).join(' ');

  const bench = Object.values(P)
    .filter((p) => !S.xi.includes(p.id))
    .sort((a, b) => (a.status === 'out') - (b.status === 'out') || ORDER.indexOf(a.pos) - ORDER.indexOf(b.pos));

  return (
    <section id="team" className="band" onPointerDown={onPointerDown} onClick={onClick} onDragStart={(e) => e.preventDefault()}>
      <div className="bar">
        <h2>Pick your team</h2>
        <div className="seg" role="group" aria-label="Faces">
          <button aria-pressed={look === 'photo'} onClick={() => onLook('photo')}>
            Photos
          </button>
          <button aria-pressed={look === 'avatar'} onClick={() => onLook('avatar')}>
            Avatars
          </button>
        </div>
        <select id="shape" aria-label="Formation" value={S.f} onChange={(e) => onShape(e.target.value)}>
          {Object.keys(F).map((f) => (
            <option key={f}>{f}</option>
          ))}
        </select>
        <button id="undo" disabled={!canUndo} onClick={onUndo}>
          <I n="undo-2" /> Undo
        </button>
        <button id="reset" onClick={onReset}>
          <I n="rotate-ccw" /> Last XI
        </button>
        <button id="best" onClick={onBest}>
          <I n="heart-pulse" /> Fit only
        </button>
        <button id="bulk" onClick={onBulk}>
          <I n="images" /> Add photos
        </button>
      </div>
      <div className="play">
        <div>
          <div id="pitch" ref={pitch}>
            <svg viewBox="0 0 100 110" preserveAspectRatio="none" aria-hidden="true">
              <path d="M3 3h94v104H3ZM3 55h94M22 3v17h56V3M37 3v6h26V3M22 107V90h56v17M37 107v-6h26v6M40 20c4 6 16 6 20 0M40 90c4-6 16-6 20 0" />
              <ellipse cx="50" cy="55" rx="11" ry="11" />
            </svg>
            <div id="xi">
              {S.xi.map((id, i) => (
                <Tok
                  D={D}
                  key={id}
                  p={P[id]}
                  r={S.at[i].r}
                  photos={photos}
                  className={cls(id)}
                  style={{ left: `${S.at[i].x}%`, top: `${S.at[i].y * 0.96}%` }}
                />
              ))}
            </div>
          </div>
          <p id="say" role="status">
            {say}
          </p>
        </div>
        <div>
          <h3>Substitutes and squad</h3>
          <p className="sm" style={{ margin: '6px 0 10px' }}>
            The number in the corner is form out of 100. Drag a player onto another to swap them, or drag someone around the pitch to move him. Tap for his
            history. Your team is saved in this browser.
          </p>
          <ul className="legend" aria-label="Form tiers">
            <li className="t-top"><span className="fm">70+</span> In form</li>
            <li className="t-good"><span className="fm">55</span> Steady</li>
            <li className="t-fair"><span className="fm">45</span> Patchy</li>
            <li className="t-low"><span className="fm">&lt;45</span> Out of form</li>
          </ul>
          <div id="bench">
            {bench.map((p) => (
              <Tok D={D} key={p.id} p={p} r={p.pos} photos={photos} className={cls(p.id)} />
            ))}
          </div>
        </div>
      </div>
      {ghost &&
        P[ghost.id] &&
        createPortal(
          <Tok
            D={D}
            id="ghost"
            p={P[ghost.id]}
            r={S.xi.includes(ghost.id) ? S.at[S.xi.indexOf(ghost.id)].r : P[ghost.id].pos}
            photos={photos}
            style={{ left: ghost.x + 'px', top: ghost.y + 'px' }}
          />,
          document.body,
        )}
    </section>
  );
}
