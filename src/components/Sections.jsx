// The read-mostly sections: form and injuries, table and matches, news, coach,
// transfers and the stadium.
import { I, Kit, Flag, Three, Res } from './bits.jsx';
import { US, fc, num, safeUrl, all, fin, res, upcoming, day, hm, sorted, pts, gd, ord } from '../lib/logic.js';

/* ---------- form and injuries ---------- */
export function FormInjuries({ D, P, onOpen }) {
  const L = Object.values(P).sort((a, b) => (b.form ?? -1) - (a.form ?? -1));
  const J = L.filter((p) => p.status).sort((a, b) => b.status.localeCompare(a.status));
  return (
    <section id="form" className="band">
      <div className="two">
        <div>
          <h2 style={{ '--c': 'var(--gt)' }}>
            <I n="trending-up" /> Player form and cards
          </h2>
          <div id="fl">
            {L.map((p) => (
              <button key={p.id} className="fr" data-id={p.id} onClick={() => onOpen(p.id)}>
                {D.flags[p.nat] ? <Flag D={D} n={p.nat} /> : <i></i>}
                <span>
                  {p.short}
                  {p.status ? (
                    <>
                      {' '}
                      <I n="cross" c={p.status === 'out' ? 'neg' : ''} />
                    </>
                  ) : null}
                </span>
                <span className="tr">
                  <i style={{ width: `${p.form || 0}%`, '--f': fc(p.form) }}></i>
                </span>
                <b style={{ color: `light-dark(${fc(p.form)},#fff)` }}>{num(p.form)}</b>
                <span className="n">
                  {p.cards ? (
                    <>
                      <i className="cy"></i>
                      {+p.cards[0]}
                    </>
                  ) : (
                    '–'
                  )}
                </span>
                <span className="n">
                  {p.cards ? (
                    <>
                      <i className="cr"></i>
                      {+p.cards[1]}
                    </>
                  ) : (
                    '–'
                  )}
                </span>
              </button>
            ))}
          </div>
          <p className="sm" style={{ marginTop: 12 }}>
            Form comes from the last six games: starting, minutes, goals, assists, clean sheets and results add points; cards, goals conceded and defeats take
            them away. Newer games count more. A dash means he did not play. Cards are league only.
          </p>
        </div>
        <div>
          <h2 style={{ '--c': 'var(--rt)' }}>
            <I n="cross" /> Injuries
          </h2>
          <div id="il">
            {J.length ? (
              J.map((p) => (
                <div key={p.id} className={`inj ${p.status}`}>
                  <I n={p.status === 'out' ? 'cross' : 'triangle-alert'} />
                  <div>
                    <b>
                      {p.name} · {p.status === 'out' ? 'Out' : 'Doubtful'}
                    </b>
                    {p.note || 'Set by you.'}
                  </div>
                </div>
              ))
            ) : (
              <p>Nobody is listed as injured.</p>
            )}
            <p className="sm" style={{ marginTop: 12 }}>
              Injury news as of 22 Dec. To correct a player, open his card and change his fitness.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- table and matches ---------- */
const Cmp = ({ c }) => (
  <i className={`cmp ${String(c).split(' ')[0]}`} style={{ fontStyle: 'normal' }}>
    {c}
  </i>
);

function GameRow({ D, g }) {
  const done = fin(g);
  return (
    <>
      <div className={`g ${done ? '' : 'up'}`}>
        <small>
          {day(g.ko, { day: 'numeric', month: 'short' })}
          <br />
          <Cmp c={g.comp} />
        </small>
        <span className={g.h === US ? 'bha' : ''}>
          {g.h} <Kit t={g.h} />
        </span>
        <b className={g.live ? 'live' : ''}>{g.hs != null ? `${g.hs}–${g.as}` : hm(g.ko)}</b>
        <span className={g.a === US ? 'bha' : ''}>
          <Kit t={g.a} /> {g.a}
        </span>
        <small>
          {g.live ? (
            g.live
          ) : done ? (
            <Res g={g} />
          ) : (
            <>
              <I n={g.h === US ? 'house' : 'map-pin'} /> {day(g.ko, { weekday: 'short' })}
            </>
          )}
        </small>
      </div>
      {!done && <Three D={D} g={g} c="od" />}
    </>
  );
}

export function TableMatches({ D }) {
  const T = sorted(D);
  const i = T.findIndex((r) => r.t === US);
  const gap = i >= 0 ? pts(T[0]) - pts(T[i]) : 0;
  const title = i < 0 ? 'Premier League table' : i ? `Brighton are ${ord(i + 1)}, ${gap} point${gap === 1 ? '' : 's'} off the top` : 'Brighton are top of the league';
  const A = all(D), done = A.filter(fin);
  const up = upcoming(D).slice(0, 8);
  return (
    <section id="table" className="band">
      <div className="two">
        <div>
          <h2 style={{ '--c': 'light-dark(#b07800,#ffd84d)' }}>
            <I n="trophy" /> <span id="tt">{title}</span>
          </h2>
          <table>
            <thead>
              <tr>
                <th></th>
                <th>Team</th>
                <th>P</th>
                <th>W</th>
                <th>D</th>
                <th>L</th>
                <th>GD</th>
                <th>Pts</th>
              </tr>
            </thead>
            <tbody id="tb">
              {T.map((r, k) => (
                <tr key={r.t} className={`${k < 4 ? 'cl' : k === 4 ? 'el' : k > 16 ? 'rel' : ''}${r.t === US ? ' us' : ''}`}>
                  <td>
                    <i>{k + 1}</i>
                  </td>
                  <td>
                    <Kit t={r.t} />
                    {r.t}
                  </td>
                  <td>{r.w + r.d + r.l}</td>
                  <td>{+r.w}</td>
                  <td>{+r.d}</td>
                  <td>{+r.l}</td>
                  <td className={gd(r) > 0 ? 'pos' : gd(r) < 0 ? 'neg' : ''}>
                    {gd(r) > 0 ? '+' : ''}
                    {gd(r)}
                  </td>
                  <td>{pts(r)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="sm" style={{ marginTop: 10 }}>
            Blue: Champions League. Orange: Europa League. Red: relegation.{' '}
            <span id="tsrc">
              Source: {D.table.source || 'web'}, {day(D.table.asOf)}.
            </span>
          </p>
        </div>
        <div id="games">
          <h2 style={{ '--c': 'var(--gt)' }}>
            <I n="pitch" /> Matches
          </h2>
          <h3>
            <I n="calendar-days" /> Coming up
          </h3>
          <div id="up">{up.length ? up.map((g) => <GameRow key={g.id || g.ko} D={D} g={g} />) : <p>No fixtures loaded yet.</p>}</div>
          <h3 style={{ marginTop: 26 }}>
            <I n="clock" /> Results
          </h3>
          <div id="res">
            {done
              .slice(-9)
              .reverse()
              .map((g) => (
                <GameRow key={g.id || g.ko} D={D} g={g} />
              ))}
          </div>
          <p className="sm" style={{ marginTop: 10 }}>
            Times are in your own time zone. Odds are decimal (European): 1 is a home win, X a draw, 2 an away win. “Estimate” means no bookmaker price was
            found, so the page works out a fair price from goals scored and conceded.
          </p>
        </div>
      </div>
    </section>
  );
}

/* ---------- news ---------- */
const NEWS_ICON = { Transfers: 'arrow-left-right', Injuries: 'cross', Coach: 'user-round', Match: 'pitch', Squad: 'shirt' };

export function News({ D, tag, onTag }) {
  const T = ['All', ...new Set(D.news.items.map((n) => n.tag))];
  const t = T.includes(tag) ? tag : 'All';
  const items = D.news.items.filter((n) => t === 'All' || n.tag === t).sort((a, b) => String(b.date).localeCompare(String(a.date)));
  return (
    <section id="news" className="band">
      <h2 style={{ '--c': 'var(--link)' }}>
        <I n="newspaper" /> Latest news
      </h2>
      <div className="chips scroll" id="chips" aria-label="Filter news">
        {T.map((x) => (
          <button key={x} aria-pressed={x === t} data-t={x} onClick={() => onTag(x)}>
            {x}
          </button>
        ))}
      </div>
      <div id="nl">
        {items.map((n, k) => (
          <a key={n.url + k} href={safeUrl(n.url)} target="_blank" rel="noopener">
            <span>
              <I n={NEWS_ICON[n.tag] || 'newspaper'} /> {n.tag} · {day(n.date + 'T12:00', { day: 'numeric', month: 'short' })}
            </span>
            <h3>{n.title}</h3>
            <span>{n.src}</span>
          </a>
        ))}
      </div>
    </section>
  );
}

/* ---------- coach ---------- */
export const Timeline = ({ c }) => (
  <ol className="tl">
    {(c || []).map((r, k) => (
      <li key={k}>
        <span>{r[0]}</span>
        <div>
          <b>{r[1]}</b>
          {r[2]}
        </div>
      </li>
    ))}
  </ol>
);

export function Coach({ D, photos, onPick }) {
  const c = D.coach;
  return (
    <section id="coach" className="band">
      <div className="two">
        <div>
          <h2 style={{ '--c': 'light-dark(#c2560c,#ffb27a)' }}>
            <I n="user-round" /> The head coach
          </h2>
          <div id="boss">
            <div className="boss">
              <button className="ph" id="cph" aria-label="Add a photo of the coach" onClick={() => onPick('coach')}>
                {photos.coach ? (
                  <img alt="" src={photos.coach} />
                ) : (
                  <svg viewBox="0 0 120 120">
                    <rect x="30" y="20" width="60" height="80" rx="5" fill="#fff" />
                    <rect x="38" y="30" width="44" height="60" fill="#2f9148" />
                    <path d="M38 60h44M52 30v9h16v-9M52 90v-9h16v9" stroke="#fff" strokeWidth="2" fill="none" />
                    <circle cx="50" cy="70" r="4" fill="#fff" />
                    <path d="M53 67q14-4 17-18m-5 3 5-4 3 6" stroke="#fff" strokeWidth="2.5" fill="none" />
                    <rect x="48" y="14" width="24" height="11" rx="3" fill="#a9d0f7" />
                  </svg>
                )}
              </button>
              <div>
                <h3 style={{ fontSize: 32 }}>{c.name}</h3>
                {c.role}
                <br />
                Contract to {c.until}
              </div>
            </div>
            <div className="facts">
              {(c.facts || []).map((f, k) => (
                <div key={k}>
                  <b>{f[0]}</b>
                  {f[1]}
                </div>
              ))}
            </div>
            <p>
              {c.status}{' '}
              {c.statusUrl && (
                <a href={safeUrl(c.statusUrl)} target="_blank" rel="noopener">
                  Read the report
                </a>
              )}
            </p>
            <Timeline c={c.career} />
            <p className="sm" style={{ marginTop: 12 }}>
              {c.staff}.
            </p>
          </div>
        </div>
        <div>
          <h2 style={{ '--c': 'light-dark(#c2560c,#ffb27a)' }}>
            <I n="history" /> If he ever left
          </h2>
          <p className="sm" id="cnote">
            {c.candNote}
          </p>
          <div id="cands">
            {(c.cands || []).map((k) => (
              <div key={k.name} className="cand">
                <h3>{k.name}</h3>
                <span className="dots" role="img" aria-label={`Fit ${+k.fit} out of 5`}>
                  {[1, 2, 3, 4, 5].map((i) => (
                    <i key={i} className={i <= k.fit ? 'on' : ''}></i>
                  ))}
                </span>
                <span className="sm">{k.src}</span>
                <p>{k.why}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- transfers ---------- */
function Side({ L, c, m }) {
  const paid = L.filter((r) => +r[2]);
  const rest = L.filter((r) => !+r[2]);
  return (
    <>
      {paid.map((r, k) => (
        <div key={k} className={`mv ${c}`.trim()}>
          <span>
            <strong>{r[0]}</strong> · {r[1]}
          </span>
          <b>£{+r[2]}m</b>
          <i style={{ width: `${(r[2] / m) * 100}%` }}></i>
        </div>
      ))}
      <p className="rest">
        {rest.map((r, k) => (
          <span key={k}>
            {k ? '; ' : ''}
            <strong>{r[0]}</strong>, {r[1]}
            {/^(Loan|Free)$/.test(r[2]) && r[1] !== 'Released' ? ` (${String(r[2]).toLowerCase()})` : ''}
          </span>
        ))}
      </p>
    </>
  );
}

export function Transfers({ D }) {
  const t = D.transfers;
  const m = Math.max(...[...t.in, ...t.out].map((r) => +r[2] || 0));
  return (
    <section id="moves" className="band">
      <h2 style={{ '--c': 'light-dark(#7a3fc4,#d3b5ff)' }}>
        <I n="arrow-left-right" /> Summer 2026 transfers
      </h2>
      <div className="two">
        <div>
          <h3 style={{ '--c': 'var(--gt)' }}>
            <I n="arrow-left-right" /> In
          </h3>
          <div id="min">
            <Side L={t.in} c="" m={m} />
          </div>
        </div>
        <div>
          <h3 style={{ '--c': 'var(--rt)' }}>
            <I n="arrow-left-right" /> Out
          </h3>
          <div id="mout">
            <Side L={t.out} c="o" m={m} />
          </div>
        </div>
      </div>
      <p className="sm" id="msrc" style={{ marginTop: 16 }}>
        Fees as reported by {t.source}. Main moves only.
      </p>
    </section>
  );
}

/* ---------- stadium ---------- */
export function Ground({ D }) {
  const h = all(D).filter(fin).filter((g) => g.h === US);
  const count = (r) => h.filter((g) => res(g) === r).length;
  return (
    <section id="ground">
      <svg viewBox="0 0 1200 380" preserveAspectRatio="xMidYMax slice" role="img" aria-label="Drawing of a stadium with two arched roofs under the South Downs">
        <defs>
          <linearGradient id="sky" x2="0" y2="1">
            <stop stopColor="#5fb0f2" />
            <stop offset="1" stopColor="#d5ecfc" />
          </linearGradient>
          <pattern id="seat" width="10" height="9" patternUnits="userSpaceOnUse">
            <rect width="10" height="9" fill="#0054b4" />
            <rect x="2" y="2" width="6" height="4" rx="1" fill="#6fb0f5" />
          </pattern>
        </defs>
        <rect width="1200" height="380" fill="url(#sky)" />
        <circle cx="960" cy="80" r="34" fill="#fff8d6" />
        <path d="M0 210Q220 110 470 190T900 150T1200 200V380H0Z" fill="#8fc48c" />
        <path d="M0 260Q260 180 560 240T1200 230V380H0Z" fill="#5da364" />
        <path d="M170 330Q600 60 1030 330Z" fill="#eef5fb" />
        <path d="M170 330Q600 60 1030 330" fill="none" stroke="#fff" strokeWidth="12" />
        <path d="M170 330Q600 96 1030 330Z" fill="#b9cfe4" />
        <path d="M215 330Q600 150 985 330Z" fill="url(#seat)" />
        <path d="M130 345Q600 215 1070 345V380H130Z" fill="#dbe8f4" />
        <path d="M130 345Q600 215 1070 345" fill="none" stroke="#fff" strokeWidth="9" />
        <path d="M200 380V346M330 380V322M460 380V304M600 380V296M740 380V304M870 380V322M1000 380V346" stroke="#7fa3c7" strokeWidth="7" />
        <path d="M250 330V120M950 330V120" stroke="#f4f8fc" strokeWidth="7" />
        <path d="M225 100h50v26h-50ZM925 100h50v26h-50Z" fill="#fff" />
        <rect y="366" width="1200" height="14" fill="#3b7d49" />
      </svg>
      <div className="band">
        <div>
          <div id="cap">{D.stadium.cap.toLocaleString('en-GB')}</div>
          <p style={{ fontWeight: 600 }}>seats</p>
        </div>
        <div>
          <h2 style={{ marginBottom: 8, '--c': '#ffd84d' }}>
            <I n="landmark" /> Amex Stadium, Falmer
          </h2>
          <p>
            <I n="map-pin" /> Also called Falmer Stadium. Home since 2011, after the Goldstone Ground was sold in 1997 and the club spent years at Gillingham
            and Withdean.
          </p>
          <p id="homeRec">
            {h.length ? `Last ${h.length} home games here: ${count('W')} won, ${count('D')} drawn, ${count('L')} lost.` : ''}
          </p>
        </div>
      </div>
    </section>
  );
}
