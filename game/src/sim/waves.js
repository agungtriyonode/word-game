// TASK: the five waves of one round and the beacon energy economy.
// A wave is cleared by reaching its score target; the beacon drains all the
// time and words refill it. Escalation is drain + target + board pressure,
// never raw speed: refills are instant and turn-based.
var WC_WAVES = [
  { target: 170, drain: 1.2 },
  { target: 240, drain: 1.7 },
  { target: 330, drain: 2.2 },
  { target: 450, drain: 2.7 },
  { target: 600, drain: 3.2 },
];
var WC_ENERGY_MAX = 100;
var WC_ENERGY_RESTORE = { 3: 6, 4: 10, 5: 16, 6: 24 };
var WC_INVALID_PENALTY = 5;

function wcWaveDef(wave) {
  return WC_WAVES[Math.min(wave, WC_WAVES.length) - 1];
}

function wcEnergyOnWord(len) {
  return WC_ENERGY_RESTORE[len] || 0;
}
