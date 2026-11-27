/** Small deterministic random number generator, so a paper can be reproduced. */

export function hashString(text) {
  let hash = 2166136261;
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function mulberry32(seed) {
  let state = seed >>> 0;
  return function next() {
    state = (state + 0x6D2B79F5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

export function createRng(seed) {
  const numeric = typeof seed === 'number' ? seed : hashString(String(seed ?? 'default-seed'));
  const next = mulberry32(numeric);
  return {
    seed: numeric,
    next,
    shuffle(items) {
      const copy = [...items];
      for (let index = copy.length - 1; index > 0; index -= 1) {
        const pick = Math.floor(next() * (index + 1));
        [copy[index], copy[pick]] = [copy[pick], copy[index]];
      }
      return copy;
    },
    pick(items) {
      return items[Math.floor(next() * items.length)];
    },
  };
}
