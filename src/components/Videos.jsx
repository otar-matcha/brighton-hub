import { useState } from 'react';
import { day } from '../lib/logic.js';
import { highlights, watch, thumb, search, result } from '../lib/videos.js';
import { Kit } from './bits.jsx';

const Play = () => (
  <svg className="pl" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M8 5v14l11-7z" />
  </svg>
);
// Same key before and after a live update, which changes ids and exact kick-off times.
const key = (g) => `${g.h}-${g.a}-${g.comp}`;
const score = (g) => `${g.h} ${g.hs}–${g.as} ${g.a}`;

function Screen({ x, on, onPlay }) {
  const { g, play, club } = x;
  if (on && play)
    return (
      <iframe
        className="scr"
        src={`https://www.youtube-nocookie.com/embed/${play[0]}?autoplay=1&rel=0`}
        title={`${score(g)} highlights`}
        allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
        referrerPolicy="strict-origin-when-cross-origin"
        allowFullScreen
      />
    );
  const id = (play || club)?.[0];
  const inner = (
    <>
      {id && <img alt="" src={thumb(id)} />}
      <span className="go">
        <Play /> {play ? 'Play highlights' : club ? 'Watch on YouTube' : 'Find on YouTube'}
      </span>
    </>
  );
  return play ? (
    <button className="scr" onClick={onPlay}>
      {inner}
    </button>
  ) : (
    <a className="scr" href={club ? watch(club[0]) : search(g)} target="_blank" rel="noopener">
      {inner}
    </a>
  );
}

export default function Videos({ D }) {
  const L = highlights(D);
  const [sel, setSel] = useState(null);
  const [on, setOn] = useState(false);
  if (!L.length) return null;
  const x = L.find((v) => key(v.g) === sel) || L[0];
  const { g, play, club, full } = x;
  const choose = (v) => {
    setSel(key(v.g));
    setOn(!!v.play);
  };
  return (
    <section id="videos" className="band">
      <h2>Match highlights</h2>
      <div className="vid">
        <div>
          <Screen
            key={key(g)}
            x={x}
            on={on}
            onPlay={() => {
              setSel(key(g));
              setOn(true);
            }}
          />
          <div className="cap">
            <h3>{score(g)}</h3>
            <p>
              {g.comp} · {day(g.ko)}
              {play && ` · ${play[1]} · Video: ${play[2]}`}
              {!play && club && ` · ${club[1]} · Brighton only allow this video on YouTube`}
            </p>
            {play && club && (
              <a href={watch(club[0])} target="_blank" rel="noopener">
                Brighton’s own video on YouTube ({club[1]})
              </a>
            )}
            {full && (
              <p>
                <a href={watch(full[0])} target="_blank" rel="noopener">
                  The whole match on YouTube ({full[1]})
                </a>
              </p>
            )}
          </div>
        </div>
        <ul className="vl">
          {L.map((v) => (
            <li key={key(v.g)}>
              <button aria-pressed={v === x} onClick={() => choose(v)}>
                <span className="th">{(v.play || v.club) && <img alt="" loading="lazy" src={thumb((v.play || v.club)[0])} />}</span>
                <span>
                  <b>
                    <Kit t={v.g.h} /> {v.g.hs}–{v.g.as} <Kit t={v.g.a} /> {v.g.h === 'Brighton' ? v.g.a : v.g.h}
                  </b>
                  <small>
                    {v.g.comp} · {day(v.g.ko)} · {v.play ? v.play[1] : 'on YouTube'}
                  </small>
                </span>
                <i className={`res ${result(v.g)}`}>{result(v.g)}</i>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
