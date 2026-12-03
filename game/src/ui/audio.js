// TASK: tiny synthesized sound — WebAudio beeps made in code, no audio
// files, created only after the player's first gesture.
var wcAudio = {
  ctx: null,
  ensure: function () {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    } catch (e) { this.ctx = null; }
  },
  beep: function (freq, dur, type, delay) {
    if (!this.ctx) return;
    var t0 = this.ctx.currentTime + (delay || 0);
    var osc = this.ctx.createOscillator();
    var gain = this.ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    gain.gain.setValueAtTime(0.12, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  },
  valid: function () { this.beep(523, 0.09, 'sine', 0); this.beep(784, 0.12, 'sine', 0.07); },
  invalid: function () { this.beep(140, 0.18, 'sawtooth', 0); },
  wave: function () { this.beep(392, 0.1, 'triangle', 0); this.beep(587, 0.1, 'triangle', 0.09); this.beep(880, 0.16, 'triangle', 0.18); },
  win: function () { this.beep(523, 0.12, 'triangle', 0); this.beep(659, 0.12, 'triangle', 0.11); this.beep(784, 0.12, 'triangle', 0.22); this.beep(1046, 0.22, 'triangle', 0.33); },
  click: function () { this.beep(660, 0.05, 'square', 0); },
};
