// TASK: the world — one run of WORDCURRENT as plain state, created from a
// seed and advanced by a fixed-step update. No DOM, no canvas, no clock:
// the same seed and the same moves always produce the same run.
function wcCreateWorld(seed) {
  var world = {
    screen: 'howto', // howto -> play -> complete
    status: 'ready', // ready -> playing -> won | lost
    seed: seed >>> 0,
    board: [],
    currentDir: 'S',
    score: 0,
    waveScore: 0,
    wave: 1,
    energy: WC_ENERGY_MAX,
    refillNo: 0,
    selection: [],
    words: [],
    longestWord: '',
    lastWord: null,
    message: 'Drag across letters to spell a word.',
    animT: 1,
    animMoves: [],
    shakeT: 0,
    flashT: 0,
    flashWord: '',
    ghostDir: null, // the previous current, drawn fading after a turn
    events: [],
    time: 0,
  };
  wcDealBoard(world);
  return world;
}

// Deal a fresh, guaranteed-playable board for wave 1.
function wcDealBoard(world) {
  var rng = wcMakeRng(wcStreamSeed(world.seed, 1, 0, 7));
  var tries = 0;
  do {
    world.board = [];
    wcNextCellId = 1;
    for (var r = 0; r < WC_ROWS; r++) {
      for (var c = 0; c < WC_COLS; c++) {
        world.board.push(wcMakeCell(wcDrawLetter(rng), c, r, false));
      }
    }
    tries++;
  } while (wcCountWordsOnBoard(world.board) < WC_MIN_WORDS && tries < 60);
  if (wcCountWordsOnBoard(world.board) < WC_MIN_WORDS) {
    world.board = wcBoardFromStrings(WC_FALLBACK_ROWS, null);
  }
}

function wcStartRun(world) {
  world.screen = 'play';
  world.status = 'playing';
  world.score = 0;
  world.waveScore = 0;
  world.wave = 1;
  world.energy = WC_ENERGY_MAX;
  world.refillNo = 0;
  world.selection = [];
  world.words = [];
  world.longestWord = '';
  world.lastWord = null;
  world.currentDir = 'S';
  world.ghostDir = null;
  world.message = 'Wave 1: reach ' + wcWaveDef(1).target + ' points. The current flows SOUTH.';
  world.events = [];
  world.time = 0;
  wcDealBoard(world);
}

function wcUpdateWorld(world, dt) {
  world.time += dt;
  if (world.animT < 1) world.animT = Math.min(1, world.animT + dt / 0.28);
  if (world.shakeT > 0) world.shakeT = Math.max(0, world.shakeT - dt);
  if (world.flashT > 0) world.flashT = Math.max(0, world.flashT - dt);
  if (world.screen !== 'play' || world.status !== 'playing') return;
  world.energy -= wcWaveDef(world.wave).drain * dt;
  if (world.energy <= 0) {
    world.energy = 0;
    world.status = 'lost';
    world.screen = 'complete';
    world.events.push({ type: 'gameover' });
  }
}

// A short stable hash of the run state, for determinism checks in tests.
function wcHashWorld(world) {
  var s = wcBoardLetters(world.board) + '|' + world.score + '|' + world.wave +
    '|' + Math.round(world.energy * 100) + '|' + world.words.join(',');
  var h = 2166136261;
  for (var i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16);
}
