// A game-style portrait drawn in SVG: skin tone, hair colour and style, beard,
// and the club shirt. It blinks, glances around and breathes a little.
import { useId } from 'react';
import { look } from '../lib/looks.js';

/** Lighten (k > 0) or darken (k < 0) a #rrggbb colour. */
function tone(hex, k) {
  const n = parseInt(hex.slice(1), 16);
  const f = (c) => Math.round(k < 0 ? c * (1 + k) : c + (255 - c) * k);
  return '#' + [n >> 16, (n >> 8) & 255, n & 255].map((c) => f(c).toString(16).padStart(2, '0')).join('');
}

const hash = (s) => [...String(s)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

// Hair drawn in front of the head. Head spans x 32–68, y 24–68.
const TOP = {
  buzz: 'M32 44C31 28 40 22.5 50 22.5S69 28 68 44C66 36 63 31.5 50 31S34 36 32 44Z',
  short: 'M31 45C29 26 39 19 50 19S71 26 69 45C67 37 65 33 61 31C55 33 44 33 39 31C35 33 33 38 31 45Z',
  fade: 'M33 40C32 24 41 17.5 51 17.5S68 24 67 40C66 34 64 30.5 61 29.5C55 31 45 31 39 29.5C36 31 34 35 33 40Z',
  slick: 'M31 44C28 24 38 15 52 15.5S71 24 69 44C67 34 64 29 60 27.5C53 29 45 28 40 27C35 30 33 36 31 44Z',
  fringe: 'M31 46C28 25 39 18 50 18S72 25 69 46C67 40 66 36 64 34L61 37.5 58 33.5 54 37.5 50 33 46 37.5 42 33.5 38 37.5 35 34C33 37 32 41 31 46Z',
  long: 'M31 44C29 24 39 16 51 16S71 24 69 44C67 36 63 30 57 29C50 31 41 32 36 34C33 37 32 40 31 44Z',
  curly: 'M31 45C29 27 39 21 50 21S71 27 69 45C67 37 65 33 61 31C55 33 44 33 39 31C35 33 33 38 31 45Z',
  afro: 'M32 44C31 28 40 24 50 24S69 28 68 44C66 37 63 33 50 32.5S34 37 32 44Z',
  twists: 'M32 44C31 28 40 22.5 50 22.5S69 28 68 44C66 36 63 31.5 50 31S34 36 32 44Z',
  braids: 'M32 44C31 28 40 22 50 22S69 28 68 44C66 36 63 31 50 30.5S34 36 32 44Z',
};

// Points on an arc over the head, for curls and twists.
const arc = (n, rx, ry, cy, a0 = 200, a1 = 340) =>
  Array.from({ length: n }, (_, i) => {
    const a = ((a0 + ((a1 - a0) * i) / (n - 1)) * Math.PI) / 180;
    return [50 + rx * Math.cos(a), cy + ry * Math.sin(a)];
  });

const JAW = 'M32 48C32 62 40 70.5 50 70.5S68 62 68 48C66 56 62 60 58 61.5C55 59 45 59 42 61.5C38 60 34 56 32 48Z';
const CHIN = 'M44 62.5C45.5 69.5 54.5 69.5 56 62.5C53 64.5 47 64.5 44 62.5Z';
const MOUSTACHE = 'M43 57.2C46 55.2 54 55.2 57 57.2C54 58.4 46 58.4 43 57.2Z';

export default function Avatar({ p, gk = p?.pos === 'GK', className = 'im' }) {
  const L = look(p?.id);
  const u = useId().replace(/[^a-zA-Z0-9]/g, '');
  const h = hash(p?.id);
  const dark = tone(L.skin, -0.22), hairHi = tone(L.hair, 0.28);
  const st = L.style;
  const shirt = gk ? '#f0b429' : '#0057b8';

  return (
    <svg className={`${className} av`} viewBox="13 9 74 74" aria-hidden="true" style={{ '--d': `${-(h % 50) / 10}s`, '--e': `${-(h % 37) / 10}s` }}>
      <defs>
        <radialGradient id={`s${u}`} cx="42%" cy="36%" r="70%">
          <stop offset="0" stopColor={tone(L.skin, 0.16)} />
          <stop offset=".62" stopColor={L.skin} />
          <stop offset="1" stopColor={dark} />
        </radialGradient>
        <linearGradient id={`h${u}`} x2="0" y2="1">
          <stop offset="0" stopColor={hairHi} />
          <stop offset=".55" stopColor={L.hair} />
        </linearGradient>
        <clipPath id={`c${u}`}>
          <path d="M6 100C8 83 22 76 38 73H62C78 76 92 83 94 100Z" />
        </clipPath>
      </defs>

      {/* shirt */}
      <g clipPath={`url(#c${u})`}>
        <rect x="0" y="70" width="100" height="30" fill={shirt} />
        {!gk && [14, 30, 46, 62, 78].map((x) => <rect key={x} x={x} y="70" width="8" height="30" fill="#f4f6fa" />)}
        {gk && <path d="M0 88H100V92H0Z" fill="#1b1a17" opacity=".55" />}
        <path d="M6 100C8 83 22 76 38 73H62C78 76 92 83 94 100" fill="none" stroke="#0005" strokeWidth="1.2" />
      </g>
      <path d="M40 73L50 83 60 73" fill="none" stroke={gk ? '#1b1a17' : '#003b80'} strokeWidth="2.4" strokeLinejoin="round" />

      <g className="hd">
        {/* hair behind the head */}
        {st === 'long' && <path d="M29 46C27 24 38 15 50 15S73 24 71 46C72 56 70 62 67 64L66 46H34L33 64C30 62 28 56 29 46Z" fill={L.hair} />}
        {st === 'afro' && (
          <>
            <ellipse cx="50" cy="30" rx="24" ry="17" fill={L.hair} />
            {arc(9, 23, 16, 31, 180, 360).map(([x, y], i) => (
              <circle key={i} cx={x} cy={y} r="5.5" fill={L.hair} />
            ))}
          </>
        )}

        {/* neck, ears, head */}
        <path d="M42 58H58V74C53 78 47 78 42 74Z" fill={dark} />
        <ellipse cx="32.2" cy="48" rx="3.4" ry="5.4" fill={dark} />
        <ellipse cx="67.8" cy="48" rx="3.4" ry="5.4" fill={dark} />
        <ellipse cx="50" cy="46" rx="18" ry="22.5" fill={`url(#s${u})`} />
        <ellipse cx="45" cy="33" rx="9" ry="4" fill="#fff" opacity=".1" />

        {/* beard */}
        {L.beard === 'stubble' && <path d={JAW} fill={L.hair} opacity=".26" />}
        {L.beard === 'short' && <path d={JAW} fill={L.hair} opacity=".72" />}
        {L.beard === 'full' && <path d={JAW} fill={L.hair} />}
        {L.beard === 'goatee' && <path d={CHIN} fill={L.hair} />}
        {L.beard !== 'none' && L.beard !== 'stubble' && <path d={MOUSTACHE} fill={L.hair} />}

        {/* eyes */}
        <g className="eyes">
          {[43, 57].map((x) => (
            <g key={x}>
              <ellipse cx={x} cy="47" rx="3.6" ry="2.5" fill="#fbfaf7" />
              <g className="iris">
                <circle cx={x} cy="47.1" r="1.95" fill="#2e2119" />
                <circle cx={x + 0.6} cy="46.4" r=".6" fill="#fff" />
              </g>
              <path d={`M${x - 3.8} 46.6Q${x} 43.6 ${x + 3.8} 46.6`} fill="none" stroke={tone(L.skin, -0.45)} strokeWidth=".9" strokeLinecap="round" />
            </g>
          ))}
        </g>
        <path d="M38 42.6Q43 40 47 42M53 42Q57 40 62 42.6" fill="none" stroke={L.hair} strokeWidth="1.9" strokeLinecap="round" />

        {/* nose and mouth */}
        <path d="M50.4 47.5 48.4 54.2Q50 55.6 52.2 54.4" fill="none" stroke={tone(L.skin, -0.3)} strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M45.2 59.6Q50 62.3 54.8 59.6" fill="none" stroke={tone(L.skin, -0.5)} strokeWidth="1.4" strokeLinecap="round" />

        {/* hair in front */}
        <path d={TOP[st] || TOP.short} fill={`url(#h${u})`} />
        {st === 'fade' && <path d={TOP.buzz} fill={L.hair} opacity=".45" />}
        {st === 'slick' && <path d="M40 22Q50 18 61 22M38 26Q50 21 64 26" fill="none" stroke={hairHi} strokeWidth=".9" opacity=".7" />}
        {st === 'curly' &&
          arc(8, 17, 11, 30).map(([x, y], i) => <circle key={i} cx={x} cy={y} r={i % 2 ? 4.6 : 5.2} fill={`url(#h${u})`} stroke={tone(L.hair, -0.35)} strokeWidth=".5" />)}
        {st === 'twists' &&
          arc(7, 15, 9, 29).map(([x, y], i) => <ellipse key={i} cx={x} cy={y - 2} rx="2.3" ry="4.6" fill={i % 2 ? hairHi : L.hair} />)}
        {st === 'braids' && (
          <>
            {[38, 44, 50, 56, 62].map((x) => (
              <path key={x} d={`M${x} 31Q${x + (x - 50) * 0.1} 25 ${50 + (x - 50) * 0.5} 21.5`} fill="none" stroke={hairHi} strokeWidth="1.1" />
            ))}
            {[38, 44, 56, 62].map((x) => (
              <circle key={x} cx={x} cy="31.5" r="1.3" fill="#e0465a" />
            ))}
          </>
        )}
      </g>
    </svg>
  );
}
