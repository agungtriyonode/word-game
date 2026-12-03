// TASK: screenshot scripts — deterministic staged scenes rendered by the
// game's own code (the ?shot= mode). Each script builds a world, sets the
// exact state a player could reach, and the main loop draws one frame.
var WC_SHOT_SCRIPTS = {
  // The cover: wave 4, STAR selected mid-drag, NEXT CURRENT showing EAST,
  // fresh gold tiles on the board, the current flowing south.
  cover: function (world) {
    world.screen = 'play';
    world.status = 'playing';
    world.board = wcBoardFromStrings(
      ['STAREN', 'OPALMS', 'NESTLE', 'GRAINS', 'TOWELS', 'BRICKS'],
      [[0, 5], [3, 5], [5, 0]],
    );
    world.wave = 4;
    world.score = 1180;
    world.waveScore = 210;
    world.energy = 62;
    world.currentDir = 'S';
    world.words = ['STREAM', 'OPAL', 'NEST', 'GRAIN', 'TOWEL', 'BRICK', 'CAST', 'LION', 'MARE', 'SORT', 'PLAN', 'REST'];
    world.longestWord = 'STREAM';
    world.selection = [world.board[0], world.board[1], world.board[2], world.board[3]];
    world.message = 'STAR is worth 20 — release and the current turns EAST.';
    world.animT = 1;
  },
  // The how-to-play screen itself.
  howto: function (world) {
    world.screen = 'howto';
    world.status = 'ready';
  },
  // Just after STAR was played: the current turned EAST, survivors slid,
  // fresh tiles poured in from the west edge, CATCH was paid.
  steer: function (world) {
    world.screen = 'play';
    world.status = 'playing';
    world.board = wcBoardFromStrings(
      ['PSTARE', 'OPALMS', 'NESTLE', 'GRAINS', 'TOWELS', 'BRICKS'],
      [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [5, 0]],
    );
    for (var i = 0; i < world.board.length; i++) {
      var cell = world.board[i];
      cell.fromCol = cell.fresh ? -1 : cell.col - 1;
      cell.fromRow = cell.row;
    }
    world.animT = 0.45;
    world.wave = 3;
    world.score = 640;
    world.waveScore = 120;
    world.energy = 74;
    world.currentDir = 'E';
    world.ghostDir = 'S';
    world.words = ['OPAL', 'NEST', 'GRAIN', 'STAR'];
    world.longestWord = 'GRAIN';
    world.lastWord = { word: 'STAR', total: 50, fresh: 2, mult: 1.5, dir: 'E', turned: true };
    world.message = 'STAR +50 (CATCH x1.50) — current turns EAST. Fresh tiles poured in from the west.';
  },
  // The end of a won round.
  complete: function (world) {
    world.screen = 'complete';
    world.status = 'won';
    world.score = 1745;
    world.wave = 5;
    world.energy = 34;
    world.words = ['STAR', 'NEST', 'GRAIN', 'TOWEL', 'BRICK', 'OPAL', 'STREAM', 'CAST', 'PLAN', 'REST', 'MARE', 'LION'];
    world.longestWord = 'STREAM';
  },
};

function wcShotName() {
  try {
    var m = /[?&]shot=([a-z]+)/.exec(window.location.search || '');
    return m ? m[1] : null;
  } catch (e) {
    return null;
  }
}
