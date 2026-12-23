// How each person looks: a real photo where a freely licensed one exists, and
// the traits used to draw a game-style avatar for everyone.

// Cropped headshots from Wikimedia Commons, bundled so they work offline.
const files = import.meta.glob('../assets/players/*.jpg', { eager: true, query: '?url', import: 'default' });
export const PHOTO = Object.fromEntries(Object.entries(files).map(([k, v]) => [k.split('/').pop().replace('.jpg', ''), v]));

// Who took each photo. CC BY and CC BY-SA ask for this credit; the crops are changes to the originals.
export const CREDITS = [
  ['kostoulas', 'Timmy96', 'CC0', 'Charalampos_Kostoulas_24012026_(2).jpg'],
  ['ferguson', 'YantsImages', 'CC BY-SA 4.0', 'Evan_Ferguson_YantsImages_-_Asatur_Yesayants_626_(cropped).jpg'],
  ['coach', 'Timmy96', 'CC0', 'Fabian_Hürzeler_24012026_(8).jpg'],
  ['azeez', 'Timmy96', 'CC0', 'Femi_Azeez_12042025_(2).jpg'],
  ['kadioglu', 'Serkan Yakın, sekoloji.com', 'CC BY 3.0', 'Ferdi_Kadıoğlu_2024.jpg'],
  ['rutter', 'Egghead06', 'CC BY-SA 4.0', 'Georginio_Rutter_(cropped).jpeg'],
  ['hinshelwood', 'Timmy96', 'CC0', 'Jack_Hinshelwood_24012026_(2).jpg'],
  ['hadjam', 'Supporterhéninois', 'CC0', 'RC_Lens_-_FC_Nantes_(28-10-2023)_10.jpg'],
  ['mitoma', 'Timmy96', 'CC BY-SA 4.0', 'Kaoru_Mitoma_2026.jpg'],
  ['dunk', 'jamesboyes', 'CC BY 2.0', 'BHA_5_v_Espanyol_1_pre_season_30_07_2022_03.jpg'],
  ['vuskovic', 'Bryan Berlin', 'CC BY-SA 4.0', 'Luka_Vuskovic_Croatia_v_Portugal_2_July_2026-020.jpg'],
  ['wieffer', 'Werner100359', 'CC BY-SA 4.0', 'FC_RB_Salzburg_gegen_Feyenoord_Rotterdam_(Testspiel_2022-07-09)_39_(cropped).jpg'],
  ['oriley', 'pantkiewicz', 'CC BY-SA 2.0', '2023.07.19_Yokohama_F._Marinos_-_Celtic_Glasgow_(6-4)_-_53062949186_(Matt_Oriley).jpg'],
  ['decuyper', 'Bryan Berlin', 'CC BY-SA 4.0', 'Maxim_De_Cuyper_USMNT_v_Belgium_Mar_28_2026-79_(cropped).jpg'],
  ['boscagli', 'Timmy96', 'CC0', 'Olivier_Boscagli_24012026_(1)_(cropped).jpg'],
  ['gross', 'Bryan Berlin', 'CC BY-SA 4.0', 'Pascal_Gross_Ecuador_v_Germany_25_June_2026-065.jpg'],
  ['struijk', 'Timmy96', 'CC0', 'Pascal_Struijk_15032025_(1)_(cropped).jpg'],
  ['david', 'Bryan Berlin', 'CC BY-SA 4.0', 'Promise_David_Canada_v_Qatar_18_June_2026-018.jpg'],
  ['ayari', 'Mikael Hervestad', 'CC BY-SA 4.0', 'Yasin_Ayari_-_Sweden_-_Greece20_(cropped).jpg'],
  ['verbruggen', 'elisfkc3', 'CC BY-SA 4.0', 'Netherlands_v_Tunisia_2026_World_Cup_-_55374687329.jpg'],
  ['minteh', 'Timmy96', 'CC0', 'Yankuba_Minteh_24012026_(4).jpg'],
  ['osman', 'Werner100359', 'CC BY-SA 4.0', 'Ibrahim_Osman_(footballer,_born_2004).jpg'],
  ['steele', 'Jon Candy', 'CC BY-SA 2.0', 'Jason_Steele.jpg'],
  ['svoboda', 'Werner100359', 'CC BY-SA 4.0', 'FC_RB_Salzburg_gegen_WSG_Swarowski_Tirol_(7._Dezember_2019)_62_(Michael_Svoboda).jpg'],
  ['gomez', 'Bryan Berlin', 'CC BY-SA 4.0', 'Diego_Gomez_France_v_Paraguay_4_July_2026-024.jpg'],
];

const SKIN = { 1: '#f2d0b8', 2: '#e6b894', 3: '#d29a6e', 4: '#b67a4c', 5: '#8c5a37', 6: '#5f3b24', 7: '#44291a' };
const HAIR = { black: '#17120f', dark: '#33221a', brown: '#55361f', light: '#86603a', blond: '#c49a5e' };

// [skin 1–7, hair colour, hair style, beard]. Drawn from photos and match footage; approximate.
const T = {
  verbruggen: [2, 'light', 'fade', 'none'],
  steele: [2, 'dark', 'short', 'stubble'],
  mcgill: [2, 'brown', 'short', 'short'],
  hadjam: [3, 'black', 'slick', 'stubble'],
  struijk: [2, 'black', 'long', 'goatee'],
  dunk: [2, 'brown', 'buzz', 'stubble'],
  costinha: [3, 'black', 'short', 'full'],
  boscagli: [2, 'dark', 'long', 'stubble'],
  kadioglu: [2, 'dark', 'curly', 'stubble'],
  wieffer: [2, 'dark', 'curly', 'none'],
  decuyper: [1, 'brown', 'curly', 'none'],
  svoboda: [2, 'brown', 'short', 'short'],
  vuskovic: [2, 'light', 'fade', 'none'],
  hinshelwood: [1, 'light', 'short', 'none'],
  gross: [2, 'brown', 'short', 'stubble'],
  andres: [3, 'dark', 'short', 'stubble'],
  gomez: [4, 'black', 'fade', 'stubble'],
  ayari: [3, 'black', 'curly', 'none'],
  oriley: [2, 'dark', 'curly', 'stubble'],
  yalcouye: [6, 'black', 'buzz', 'none'],
  mitoma: [2, 'black', 'fringe', 'none'],
  osman: [6, 'black', 'buzz', 'none'],
  minteh: [6, 'black', 'twists', 'none'],
  yohanna: [6, 'black', 'buzz', 'none'],
  azeez: [5, 'black', 'afro', 'goatee'],
  rutter: [5, 'dark', 'curly', 'short'],
  kostoulas: [2, 'dark', 'curly', 'none'],
  david: [6, 'black', 'braids', 'stubble'],
  tzimas: [3, 'dark', 'short', 'stubble'],
  ferguson: [1, 'brown', 'fade', 'none'],
  coach: [2, 'dark', 'short', 'stubble'],
};

/** Avatar traits for a person; players added from the live feed get a neutral default. */
export function look(id) {
  const t = T[id] || [3, 'dark', 'short', 'none'];
  return { skin: SKIN[t[0]], hair: HAIR[t[1]], style: t[2], beard: t[3] };
}
