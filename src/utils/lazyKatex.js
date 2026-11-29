let katexMod = null;
let katexPromise = null;

export function getKatexSync() {
  return katexMod;
}

export function loadKatex() {
  if (katexMod) return Promise.resolve(katexMod);
  if (!katexPromise) {
    katexPromise = Promise.all([
      import("katex"),
      import("katex/dist/katex.min.css"),
    ])
      .then(([mod]) => {
        katexMod = mod.default || mod;
        return katexMod;
      })
      .catch(() => null);
  }
  return katexPromise;
}
