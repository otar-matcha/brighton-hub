// Small wrapper around localStorage. Keys keep the same "bha-" prefix as the
// original single-file page, so a saved team, photos and fitness carry over.
export const mem = {
  get(k, d) {
    try {
      return JSON.parse(localStorage.getItem('bha-' + k)) ?? d;
    } catch {
      return d;
    }
  },
  set(k, v) {
    try {
      localStorage.setItem('bha-' + k, JSON.stringify(v));
      return true;
    } catch {
      return false;
    }
  },
};
