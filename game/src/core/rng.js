// TASK: deterministic randomness (mulberry32) — no Math.random anywhere in sim.
function wcMakeRng(seed) {
  var a = seed >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) >>> 0;
    var t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Mix several small integers into one seed for a named stream (letters, fx...).
function wcStreamSeed(runSeed, wave, refillNo, stream) {
  var h = (runSeed >>> 0) ^ 0x9e3779b9;
  h = Math.imul(h ^ (wave * 2654435761), 2246822519);
  h = Math.imul(h ^ (refillNo * 3266489917 + stream * 668265263), 3266489917);
  h ^= h >>> 15;
  return h >>> 0;
}
