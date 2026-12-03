// TASK: the fixed seeds of a WORDCURRENT run, so a run is reproducible.
var WC_DEFAULT_SEED = 20261203;

// The seed a run starts from: ?seed= in the page address wins, else the default.
function wcRunSeed() {
  try {
    var m = /[?&]seed=(\d+)/.exec(window.location.search || '');
    if (m) return parseInt(m[1], 10) >>> 0;
  } catch (e) { /* no address bar (file drag-in): fall through to the default */ }
  return WC_DEFAULT_SEED;
}
