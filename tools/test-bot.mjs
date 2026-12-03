// TASK: headless checks for WORDCURRENT — dictionary sanity, the solver's
// playability guarantee over many boards, a greedy bot playing full rounds
// (the tuning proof), and byte-level determinism of a scripted run.
// Run: node tools/test-bot.mjs
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const files = [
  'game/data/wordlist.js',
  'game/src/seed.js',
  'game/src/core/consts.js',
  'game/src/core/rng.js',
  'game/src/core/letterbag.js',
  'game/src/core/dict.js',
  'game/src/sim/current.js',
  'game/src/sim/board.js',
  'game/src/sim/score.js',
  'game/src/sim/solver.js',
  'game/src/sim/waves.js',
  'game/src/sim/moves.js',
  'game/src/sim/world.js',
];
const ctx = { window: { location: { search: '' } }, console, performance };
vm.createContext(ctx);
for (const f of files) vm.runInContext(readFileSync(join(repoRoot, f), 'utf8'), ctx, { filename: f });

const run = (code) => vm.runInContext(code, ctx);
let failures = 0;
function check(name, ok, detail) {
  console.log((ok ? 'PASS' : 'FAIL') + ' ' + name + (detail ? ' — ' + detail : ''));
  if (!ok) failures++;
}

// 1. Dictionary sanity.
check('dict: STAR is a word', run(`wcIsWord('STAR')`) === true);
check('dict: STREAM is a word', run(`wcIsWord('STREAM')`) === true);
check('dict: ZXQWV is not a word', run(`wcIsWord('ZXQWV')`) === false);
check('dict: bundled size > 25000', run('WC_DICT.total') > 25000, 'total=' + run('WC_DICT.total'));

// 2. CATCH multiplier: base only, cap x2 (Yuuki's revision of Mecha point 5).
check('catch: 0 fresh = x1', run('wcScoreFor(4, 0)') === 20);
check('catch: 2 fresh on a 4 = 30', run('wcScoreFor(4, 2)') === 30);
check('catch: 9 fresh on a 6 caps at 160', run('wcScoreFor(6, 9)') === 160);

// 3. Direction from path, including the diagonal tie rule.
check('dir: east swipe', run(`wcDirectionFromPath([{col:0,row:0},{col:3,row:0}], 'S')`) === 'E');
check('dir: diagonal tie turns 90cw from S to W', run(`wcDirectionFromPath([{col:0,row:0},{col:2,row:2}], 'S')`) === 'W');

// 4. Solver guarantee: fallback board and 200 dealt/refilled boards.
check('solver: fallback board has >= 4 words',
  run(`wcCountWordsOnBoard(wcBoardFromStrings(WC_FALLBACK_ROWS, null)) >= WC_MIN_WORDS`),
  'words=' + run(`wcFindWordsOnBoard(wcBoardFromStrings(WC_FALLBACK_ROWS, null), 99).length`));
const solverStats = run(`(function () {
  var bad = 0, minSeen = 99;
  for (var s = 1; s <= 200; s++) {
    var w = wcCreateWorld(1000 + s);
    wcStartRun(w);
    for (var m = 0; m < 12; m++) {
      var found = wcFindWordsOnBoard(w.board, 24);
      if (found.length < WC_MIN_WORDS) { bad++; break; }
      if (found.length < minSeen) minSeen = found.length;
      w.selection = found[0].path.slice();
      wcSubmitSelection(w);
      if (w.screen === 'complete') break;
      var after = wcCountWordsOnBoard(w.board);
      if (after < WC_MIN_WORDS) { bad++; break; }
      if (after < minSeen) minSeen = after;
    }
  }
  return { bad: bad, minSeen: minSeen };
})()`);
check('solver: 200 runs x 12 moves never dead', solverStats.bad === 0, JSON.stringify(solverStats));

// 5. Greedy bot: best word each turn, 3 s of drain between moves.
//    Tuning target: clears waves 1-3 comfortably, struggles at wave 5.
const botResult = run(`(function () {
  var world = wcCreateWorld(424242);
  wcStartRun(world);
  var moves = 0;
  while (world.screen === 'play' && moves < 400) {
    wcUpdateWorld(world, 3); // thinking time drains the beacon
    if (world.screen !== 'play') break;
    var found = wcFindWordsOnBoard(world.board, 99);
    if (found.length === 0) break;
    found.sort(function (a, b) {
      var fa = 0, fb = 0;
      a.path.forEach(function (c) { if (c.fresh) fa++; });
      b.path.forEach(function (c) { if (c.fresh) fb++; });
      return wcScoreFor(b.word.length, fb) - wcScoreFor(a.word.length, fa);
    });
    world.selection = found[0].path.slice();
    wcSubmitSelection(world);
    moves++;
  }
  return { status: world.status, wave: world.wave, score: world.score, moves: moves, words: world.words.length };
})()`);
console.log('bot:', JSON.stringify(botResult));
check('bot: reaches at least wave 3', botResult.wave >= 3 || botResult.status === 'won');
check('bot: plays a real number of words', botResult.words >= 10, 'words=' + botResult.words);

// 6. Determinism: the same seed and the same solver-chosen moves, twice.
const det = run(`(function () {
  function play() {
    var w = wcCreateWorld(777);
    wcStartRun(w);
    for (var i = 0; i < 25; i++) {
      var f = wcFindWordsOnBoard(w.board, 24);
      if (!f.length) break;
      w.selection = f[i % f.length].path.slice();
      wcSubmitSelection(w);
      wcUpdateWorld(w, 1.5);
      if (w.screen === 'complete') break;
    }
    return wcHashWorld(w);
  }
  return [play(), play()];
})()`);
check('determinism: two identical runs hash equal', det[0] === det[1], det.join(' vs '));

console.log(failures === 0 ? 'ALL CHECKS PASSED' : failures + ' CHECKS FAILED');
process.exit(failures === 0 ? 0 : 1);
