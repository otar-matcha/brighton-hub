import { CREDITS } from '../lib/looks.js';

const LIC = {
  CC0: 'https://creativecommons.org/publicdomain/zero/1.0/',
  'CC BY 2.0': 'https://creativecommons.org/licenses/by/2.0/',
  'CC BY 3.0': 'https://creativecommons.org/licenses/by/3.0/',
  'CC BY-SA 2.0': 'https://creativecommons.org/licenses/by-sa/2.0/',
  'CC BY-SA 4.0': 'https://creativecommons.org/licenses/by-sa/4.0/',
};

const who = { coach: 'Fabian Hürzeler' };
const title = (f) => decodeURIComponent(f).replace(/_/g, ' ').replace(/\.\w+$/, '');

/** Page footer with the photo credits the licences ask for. */
export default function Footer({ P }) {
  return (
    <footer className="band">
      <div className="foot">
        <span className="brand">
          Brighton fan hub
        </span>
        <span className="sm">An unofficial fan page. Not linked to Brighton &amp; Hove Albion.</span>
      </div>
      <details>
        <summary>Photo credits</summary>
        <p className="sm">
          Headshots are cropped from photos on Wikimedia Commons. Players without a free photo are drawn as avatars from their look in match
          footage; the drawings are approximate.
        </p>
        <ul className="credits">
          {CREDITS.map(([id, by, lic, file]) => (
            <li key={id}>
              <a href={'https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(file)} target="_blank" rel="noopener">
                {who[id] || P[id]?.name || title(file)}
              </a>{' '}
              by {by},{' '}
              <a href={LIC[lic]} target="_blank" rel="noopener">
                {lic}
              </a>
              , cropped
            </li>
          ))}
        </ul>
      </details>
    </footer>
  );
}
