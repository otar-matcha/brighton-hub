import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import SEED from './seed.js';
import { mem } from './lib/storage.js';
import { buildSquad, fresh, ok, slots, sayText, nextG, hm, plain, shrink } from './lib/logic.js';
import { makeJobs, KEEP } from './lib/live.js';
import Header, { Nav } from './components/Header.jsx';
import Team from './components/Team.jsx';
import { FormInjuries, TableMatches, News, Coach, Transfers, Ground } from './components/Sections.jsx';
import PlayerDialog from './components/PlayerDialog.jsx';
import Videos from './components/Videos.jsx';
import Footer from './components/Footer.jsx';
import { LookCtx } from './components/bits.jsx';

// Inside a Claude artifact the page shows its saved data only; anywhere else
// (GitHub Pages included) it reads ESPN's live feed.
const art = typeof window !== 'undefined' && !!window.claude;

function startState() {
  const D = { ...SEED };
  if (!art) {
    const c = mem.get('live2', null);
    if (c && KEEP.every((k) => c[k])) for (const k of KEEP) D[k] = c[k];
  }
  const own = mem.get('status', {});
  const photos = mem.get('photos', {});
  const P = buildSquad(D, own);
  let S = mem.get('team');
  if (!ok(S, P)) S = fresh(D);
  return { D, own, photos, S, say: sayText(S, P, D, '') };
}

const NEAR = { RB: ['RB', 'CB'], LB: ['LB', 'CB'], CB: ['CB', 'RB'], DM: ['DM', 'CM'], CM: ['CM', 'DM', 'AM'], AM: ['AM', 'CM'], RW: ['RW', 'CM'], LW: ['LW', 'RW', 'CM'], RM: ['RW', 'RB'], LM: ['LW', 'LB'], ST: ['ST'], GK: ['GK'] };

export default function App() {
  const init = useRef(null);
  if (!init.current) init.current = startState();
  const i0 = init.current;

  const [D, setD] = useState(i0.D);
  const [own, setOwn] = useState(i0.own);
  const [photos, setPhotos] = useState(i0.photos);
  const [S, setS] = useState(i0.S);
  const [hist, setHist] = useState([]);
  const [say, setSay] = useState(i0.say);
  const [status, setStatus] = useState(art ? 'Saved data, 22 Dec 2026' : 'Loading the latest data');
  const [busy, setBusy] = useState(false);
  const [dlgId, setDlgId] = useState(null);
  const [tag, setTag] = useState('All');
  const [look, setLook] = useState(() => (mem.get('look', 'photo') === 'avatar' ? 'avatar' : 'photo'));
  const chooseLook = (v) => {
    setLook(v);
    mem.set('look', v);
  };

  const P = useMemo(() => buildSquad(D, own), [D, own]);
  const base = useRef([...i0.D.squad.lastXI]);
  const picFor = useRef(null);
  const pic = useRef(null), pics = useRef(null);

  /* ---------- team changes ---------- */
  const pushed = () => [...hist, JSON.stringify(S)].slice(-40);
  const commit = (nS, nHist, t) => {
    setS(nS);
    setHist(nHist);
    mem.set('team', nS);
    setSay(sayText(nS, P, D, t));
  };

  const swap = (a, b) => {
    if (a === b) return;
    const i = S.xi.indexOf(a), j = S.xi.indexOf(b);
    if (i < 0 && j < 0) return;
    const xi = [...S.xi];
    if (i >= 0) xi[i] = b;
    if (j >= 0) xi[j] = a;
    const t = i >= 0 && j >= 0 ? `${P[a].short} and ${P[b].short} swapped.` : `${P[i < 0 ? a : b].short} on, ${P[i < 0 ? b : a].short} off.`;
    commit({ ...S, xi }, pushed(), t);
  };

  const moveSlot = (i, x, y, t) => {
    const at = S.at.map((s, k) => (k === i ? { ...s, x, y } : s));
    commit({ ...S, at }, pushed(), t);
  };

  const dropOnSlot = (id, x, y) => {
    let k = 0, m = 1e9;
    S.at.forEach((s, j) => {
      const q = Math.hypot(s.x - x, s.y - y);
      if (q < m) {
        m = q;
        k = j;
      }
    });
    swap(id, S.xi[k]);
  };

  const shape = (f) => commit({ ...S, f, at: slots(f) }, pushed(), `Now playing ${f}.`);

  const undo = () => {
    const h = [...hist];
    let s = JSON.parse(h.pop());
    if (!ok(s, P)) s = fresh(D);
    commit(s, h, 'Undone.');
  };

  const reset = () => {
    const s = fresh(D);
    if (!ok(s, P)) s.xi = Object.keys(P).slice(0, 11);
    commit(s, pushed(), '');
  };

  const best = () => {
    const xi = [...S.xi];
    let n = 0;
    xi.forEach((id, i) => {
      if (P[id].status !== 'out') return;
      for (const r of NEAR[S.at[i].r] || []) {
        const s = Object.values(P)
          .filter((p) => p.pos === r && !p.status && !xi.includes(p.id))
          .sort((a, b) => (b.apps || 0) - (a.apps || 0))[0];
        if (s) {
          xi[i] = s.id;
          n++;
          break;
        }
      }
    });
    commit({ ...S, xi }, n ? pushed() : hist, n ? `${n} injured player${n > 1 ? 's' : ''} replaced.` : 'Everyone in your XI is fit.');
  };

  const sayNow = (t) => setSay(sayText(S, P, D, t));

  /* ---------- fitness and photos ---------- */
  const fitness = (id, v) => {
    const o = { ...own, [id]: v };
    setOwn(o);
    mem.set('status', o);
  };

  const pick = (id) => {
    picFor.current = id;
    pic.current.value = '';
    pic.current.click();
  };

  const onPic = async (e) => {
    const f = e.target.files[0];
    if (!f) return;
    const id = picFor.current;
    try {
      const ph = { ...photos, [id]: await shrink(f) };
      setPhotos(ph);
      const k = mem.set('photos', ph);
      if (id !== 'coach') setDlgId(id);
      if (!k) sayNow('Photo shown, but this browser could not save it.');
    } catch {
      sayNow('That image could not be read. Try a JPG or PNG.');
    }
  };

  const onPics = async (e) => {
    let n = 0;
    const ph = { ...photos };
    for (const f of e.target.files) {
      const k = plain(f.name.replace(/\.\w+$/, ''));
      const p = Object.values(P).find((p) => k.includes(plain(p.short)) || k === String(p.n));
      const id = p?.id || (k.includes('hurzeler') ? 'coach' : '');
      if (id)
        try {
          ph[id] = await shrink(f);
          n++;
        } catch {
          /* skip unreadable files */
        }
    }
    setPhotos(ph);
    const k = mem.set('photos', ph);
    sayNow(
      n
        ? `${n} photo${n > 1 ? 's' : ''} matched by name or number.${k ? '' : ' This browser could not save them.'}`
        : 'No file name matched. Name each file after the player or his number, such as mitoma.jpg.',
    );
  };

  const removePhoto = (id) => {
    const ph = { ...photos };
    delete ph[id];
    setPhotos(ph);
    mem.set('photos', ph);
  };

  /* ---------- live updates ---------- */
  const latest = useRef();
  latest.current = { D, P, S, hist, own };
  const busyRef = useRef(false);

  const live = useCallback(async () => {
    if (busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    setStatus('Checking for updates');
    const d = structuredClone(latest.current.D);
    const jobs = makeJobs(d, latest.current.P);
    const n = Object.keys(jobs);
    const r = await Promise.allSettled(n.map((k) => jobs[k]()));
    const bad = n.filter((k, i) => r[i].status === 'rejected');
    if (bad.length < n.length) {
      try {
        // Repaint: keep the user's own team unless it was still the last XI.
        const { S, hist, own } = latest.current;
        const wasLast = JSON.stringify(S.xi) === JSON.stringify(base.current) && !hist.length;
        const nP = buildSquad(d, own);
        const nS = wasLast || !ok(S, nP) ? fresh(d) : S;
        base.current = [...d.squad.lastXI];
        setD(d);
        setS(nS);
        if (!hist.length) setSay(sayText(nS, nP, d, ''));
      } catch (e) {
        console.error(e);
      }
      mem.set('live2', { at: Date.now(), ...Object.fromEntries(KEEP.map((k) => [k, d[k]])) });
    }
    setStatus(
      bad.length === n.length
        ? 'Live feed not reachable. Showing saved data.'
        : `Updated ${hm(Date.now())} from ESPN: ${n
            .filter((k) => !bad.includes(k))
            .join(', ')
            .toLowerCase()}${bad.length ? `. Failed: ${bad.join(', ').toLowerCase()}` : ''}`,
    );
    busyRef.current = false;
    setBusy(false);
  }, []);

  useEffect(() => {
    if (art) return;
    live();
    // Check every minute while the page is visible; every 10 minutes unless kick-off is near.
    let c = 0;
    const t = setInterval(() => {
      if (document.hidden) return;
      const n = nextG(latest.current.D);
      const left = n ? new Date(n.ko) - Date.now() : 9e9;
      if (++c % (left < 6e5 ? 1 : 10) === 0) live();
    }, 6e4);
    return () => clearInterval(t);
  }, [live]);

  return (
    <LookCtx.Provider value={look}>
      <Nav />
      <Header D={D} P={P} onOpen={setDlgId} status={status} showRefresh={!art} busy={busy} onRefresh={live} />
      <Team
        D={D}
        P={P}
        look={look}
        onLook={chooseLook}
        S={S}
        photos={photos}
        say={say}
        canUndo={hist.length > 0}
        onShape={shape}
        onUndo={undo}
        onReset={reset}
        onBest={best}
        onBulk={() => {
          pics.current.value = '';
          pics.current.click();
        }}
        onSwap={swap}
        onMoveSlot={moveSlot}
        onDropOnSlot={dropOnSlot}
        onSay={sayNow}
        onOpen={setDlgId}
      />
      <FormInjuries D={D} P={P} photos={photos} onOpen={setDlgId} />
      <TableMatches D={D} />
      <Videos D={D} />
      <News D={D} tag={tag} onTag={setTag} />
      <Coach D={D} photos={photos} onPick={pick} />
      <Transfers D={D} />
      <Ground D={D} />
      <PlayerDialog
        id={dlgId}
        D={D}
        P={P}
        S={S}
        photos={photos}
        onClose={() => setDlgId(null)}
        onSwap={swap}
        onFitness={fitness}
        onPick={pick}
        onRemovePhoto={removePhoto}
      />
      <input type="file" id="pic" accept="image/*" hidden ref={pic} onChange={onPic} />
      <input type="file" id="pics" accept="image/*" multiple hidden ref={pics} onChange={onPics} />
      <Footer P={P} />
    </LookCtx.Provider>
  );
}
