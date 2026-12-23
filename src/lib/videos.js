// Official match highlights on YouTube, newest first. Checked 23 Dec 2026.
// Brighton's own channel blocks most of its videos on other sites, so:
//   play: [video id, length, channel] - an official video that may be embedded
//   club: [video id, length]          - Brighton's own video, opened on YouTube
//   full: [video id, length]          - the whole match, where it is officially online
import { US, all, fin, opp } from './logic.js';

const V = [
  ['Ipswich', '2026-12-20', ['Tp4xTWFcYgs', '2:01', 'Ipswich Town FC'], ['PVMg-zO45rc', '10:20']],
  ['Panathinaikos', '2026-12-17', ['58MrOnuoEUQ', '4:13', 'CANAL+ Sport Austria'], ['eOb5GKXTofo', '2:06']],
  ['Everton', '2026-12-13', null, ['Q2AYwIWAjfU', '9:35']],
  ['Monaco', '2026-12-10', null, ['RmtviOW7GeM', '2:01']],
  ['Nottm Forest', '2026-12-05', ['QmpnwaXovC4', '7:32', 'Nottingham Forest FC'], ['-46bD_-3Sk8', '7:59']],
  ['Bournemouth', '2026-12-02', ['baILuh9H2eU', '2:16', 'AFC Bournemouth'], ['ff7si1leoUg', '9:27']],
  ['Newcastle', '2026-11-29', ['tgwu1anVcPk', '10:18', 'Newcastle United'], ['Hql7EeiQMj4', '9:31']],
  ['Univ. Craiova', '2026-11-26', null, ['jW3rd4oc5ao', '2:01']],
  ['Hull City', '2026-11-22', ['FKCFZFOT3Tc', '2:00', 'Hull City'], ['-6ABR4NKEQE', '10:27']],
  ['Brentford', '2026-11-08', ['UvkMo7NHt2A', '2:04', 'Brentford Football Club'], ['xVToV41jGKo', '9:17']],
  ['Getafe', '2026-11-05', null, ['bJ0fQ7caLsE', '1:59']],
  ['Man City', '2026-10-31', ['ubqfOQUcWAk', '8:52', 'Man City'], ['17hc9VTEAjU', '10:09']],
  ['Man City (cup)', '2026-10-28', ['e9T4cngiGaw', '11:33', 'EFL'], ['u8AgNM4r9qQ', '13:56']],
  ['Liverpool', '2026-10-25', ['oQ801H0LOT8', '9:59', 'Liverpool FC'], ['DBFCO-atnfk', '6:44']],
  ['Jablonec', '2026-10-22', null, ['KUjZbLs0lgU', '2:06']],
  ['Crystal Palace', '2026-10-18', ['_6xir8xv6bI', '2:01', 'Crystal Palace FC'], ['CJy4j-bOJnU', '10:12']],
  ['Kauno Zalgiris', '2026-10-15', ['C5tKQHkWsbE', '2:10', 'beIN SPORTS Asia'], ['IPu2tHCPvyg', '9:45']],
  ['Sunderland', '2026-10-10', ['4J0-ApSH9VI', '10:04', 'Sunderland AFC'], ['67dmHqnHch4', '9:51']],
  ['Arsenal', '2026-09-19', null, ['wxLAoSyE0AE', '10:34']],
  ['Man United', '2026-09-16', ['jeufDM7xkvo', '10:48', 'EFL'], ['nqNUeIquQJc', '10:22'], ['4_tDhuFaZuc', '2:15:00']],
  ['Coventry', '2026-09-13', null, ['VcWCVawzyfk', '10:11']],
  ['Leeds', '2026-09-05', ['bSAqAlq_QdE', '10:27', 'Brighton & Hove Albion'], null],
  ['Chelsea', '2026-08-30', ['Lk2SR87K8ss', '10:16', 'Chelsea Football Club'], ['y5BBNsY82tw', '10:12']],
  ['Tromso (home)', '2026-08-27', null, ['7-7cVqRoVkc', '8:32']],
  ['Aston Villa', '2026-08-23', null, ['H2Q7mKG0sOE', '10:23']],
  ['Tromso (away)', '2026-08-20', ['rszlISg6C7Y', '8:39', 'Brighton & Hove Albion'], null],
];
const CHANNEL = 'https://www.youtube.com/channel/UCf-cpC9WAdOsas19JHipukA';

export const watch = (id) => `https://www.youtube.com/watch?v=${id}`;
export const thumb = (id) => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
export const search = (g) => `${CHANNEL}/search?query=${encodeURIComponent('highlights ' + opp(g))}`;

/** Finished games with their videos, newest first. Games newer than the list above get a search link. */
export function highlights(D) {
  const newest = new Date(V[0][1]).getTime() + 2 * 864e5;
  return all(D)
    .filter(fin)
    .map((g) => {
      const t = new Date(g.ko).getTime();
      const v = V.find(([, d]) => Math.abs(new Date(d + 'T17:00Z') - t) < 864e5);
      return v ? { g, play: v[2], club: v[3], full: v[4] } : t > newest ? { g, play: null, club: null } : null;
    })
    .filter(Boolean)
    .reverse();
}
export const result = (g) => {
  const d = g.h === US ? g.hs - g.as : g.as - g.hs;
  return d > 0 ? 'W' : d < 0 ? 'L' : 'D';
};
