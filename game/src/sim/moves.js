// TASK: moves — selecting letters, submitting a word, and the refill that
// slides the surviving tiles along the current and deals fresh tiles in
// from the opposite edge. The logical change is instant; the slide the
// player sees is only an animation over it.

// The current the board will follow if the player releases right now.
// Wave 1 keeps its teaching current (south); from wave 2 the swipe steers.
function wcNextCurrent(world, path) {
  if (world.wave < 2) return world.currentDir;
  return wcDirectionFromPath(path, world.currentDir);
}

function wcStartSelection(world, cell) {
  if (!cell) return;
  world.selection = [cell];
}

function wcAppendCell(world, cell) {
  var path = world.selection;
  if (!cell || path.length === 0) return;
  var last = path[path.length - 1];
  if (cell === last) return;
  // Dragging back onto the previous tile undoes the last step.
  if (path.length >= 2 && cell === path[path.length - 2]) {
    path.pop();
    return;
  }
  for (var i = 0; i < path.length; i++) if (path[i] === cell) return;
  if (Math.abs(cell.col - last.col) > 1 || Math.abs(cell.row - last.row) > 1) return;
  if (path.length >= 6) return;
  path.push(cell);
}

function wcClearSelection(world) {
  world.selection = [];
}

// Slide survivors along dir, deal fresh tiles from the opposite edge, and
// guarantee the result still holds at least WC_MIN_WORDS valid words.
function wcRefillBoard(world, removedCells, dir) {
  var rng = wcMakeRng(wcStreamSeed(world.seed, world.wave, world.refillNo, 1));
  world.refillNo++;
  var removed = new Set(removedCells);
  var moves = [];
  var freshCells = [];

  function placeLine(line) {
    // line: the 6 cells of one row/column, ordered against the slide
    // direction (index 0 sits at the edge the tiles slide towards).
    // Capture the target coordinates first: cells are mutated as they move.
    var targets = line.map(function (cell) { return { col: cell.col, row: cell.row }; });
    var survivors = [];
    for (var i = 0; i < line.length; i++) if (!removed.has(line[i])) survivors.push(line[i]);
    var placed = [];
    var s;
    for (s = 0; s < survivors.length; s++) placed.push(survivors[s]);
    while (placed.length < 6) placed.push(null); // gaps at the entry edge
    // placed[0] is at the slide-to edge; walk positions from that edge.
    for (var k = 0; k < 6; k++) {
      var pos = targets[k]; // line is ordered from the slide-to edge already
      var cell = placed[k];
      if (cell === null) {
        var nc = wcMakeCell(wcDrawLetter(rng), pos.col, pos.row, true);
        nc.fromCol = pos.col - WC_DIR4[dir].dx * (6 - k);
        nc.fromRow = pos.row - WC_DIR4[dir].dy * (6 - k);
        world.board[pos.row * WC_COLS + pos.col] = nc;
        moves.push(nc);
        freshCells.push(nc);
      } else if (cell.col !== pos.col || cell.row !== pos.row) {
        cell.fromCol = cell.col;
        cell.fromRow = cell.row;
        world.board[pos.row * WC_COLS + pos.col] = cell;
        cell.col = pos.col;
        cell.row = pos.row;
        cell.fresh = false;
        moves.push(cell);
      } else {
        cell.fresh = false;
        cell.fromCol = cell.col;
        cell.fromRow = cell.row;
      }
    }
  }

  var r, c, line;
  if (dir === 'E' || dir === 'W') {
    for (r = 0; r < WC_ROWS; r++) {
      line = [];
      if (dir === 'E') { for (c = WC_COLS - 1; c >= 0; c--) line.push(world.board[r * WC_COLS + c]); }
      else { for (c = 0; c < WC_COLS; c++) line.push(world.board[r * WC_COLS + c]); }
      placeLine(line);
    }
  } else {
    for (c = 0; c < WC_COLS; c++) {
      line = [];
      if (dir === 'S') { for (r = WC_ROWS - 1; r >= 0; r--) line.push(world.board[r * WC_COLS + c]); }
      else { for (r = 0; r < WC_ROWS; r++) line.push(world.board[r * WC_COLS + c]); }
      placeLine(line);
    }
  }
  world.animMoves = moves;
  world.animT = 0;

  // Playability guarantee: redraw the fresh letters until the solver is
  // satisfied; the verified fallback board is the last resort.
  var tries = 0;
  while (wcCountWordsOnBoard(world.board) < WC_MIN_WORDS && tries < 40) {
    for (var f = 0; f < freshCells.length; f++) freshCells[f].L = wcDrawLetter(rng);
    tries++;
  }
  if (wcCountWordsOnBoard(world.board) < WC_MIN_WORDS) {
    world.board = wcBoardFromStrings(WC_FALLBACK_ROWS, null);
    world.animMoves = [];
    world.animT = 1;
  }
}

// Submit the current selection. Returns an event string for sound/feedback.
function wcSubmitSelection(world) {
  var path = world.selection.slice();
  if (path.length === 0) return 'none';
  var preview = wcScorePreview(path, world.board);
  wcClearSelection(world);
  if (preview.len < 3) {
    world.message = 'TOO SHORT — words need 3 to 6 letters.';
    return 'short';
  }
  if (!preview.valid) {
    world.energy = Math.max(0, world.energy - WC_INVALID_PENALTY);
    world.shakeT = 0.35;
    world.flashWord = preview.word;
    world.flashT = 0.9;
    world.message = preview.word + ' is not in the dictionary. -' + WC_INVALID_PENALTY + ' energy.';
    world.events.push({ type: 'invalid', word: preview.word });
    if (world.energy <= 0) { world.status = 'lost'; world.screen = 'complete'; }
    return 'invalid';
  }
  var nextDir = wcNextCurrent(world, path);
  var turned = nextDir !== world.currentDir;
  world.currentDir = nextDir;
  world.score += preview.total;
  world.waveScore += preview.total;
  world.energy = Math.min(WC_ENERGY_MAX, world.energy + wcEnergyOnWord(preview.len));
  world.words.push(preview.word);
  if (preview.word.length > world.longestWord.length) world.longestWord = preview.word;
  world.lastWord = {
    word: preview.word, total: preview.total, fresh: preview.fresh,
    mult: preview.mult, dir: nextDir, turned: turned,
  };
  world.message = preview.word + ' +' + preview.total +
    (preview.fresh > 0 ? ' (CATCH x' + preview.mult.toFixed(2) + ')' : '') +
    ' — current ' + (turned ? 'turns ' : 'flows ') + WC_DIR4[nextDir].name + '.';
  world.events.push({ type: 'submit', word: preview.word, total: preview.total, dir: nextDir });
  wcRefillBoard(world, path, world.currentDir);
  var def = wcWaveDef(world.wave);
  if (world.waveScore >= def.target) {
    if (world.wave >= WC_WAVES.length) {
      world.status = 'won';
      world.screen = 'complete';
      world.events.push({ type: 'win' });
      return 'win';
    }
    world.wave++;
    world.waveScore = 0;
    world.energy = Math.min(WC_ENERGY_MAX, world.energy + 10);
    world.message = 'WAVE ' + world.wave + ' — the beacon drains faster. Reach ' +
      wcWaveDef(world.wave).target + '.';
    world.events.push({ type: 'wave', wave: world.wave });
    return 'wave';
  }
  return 'valid';
}
