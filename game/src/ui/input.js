// TASK: pointer and cell mapping — drag across letters to select, release
// to submit. Coordinates are mapped through the canvas's CSS box so HiDPI
// and page scaling stay correct, and a release outside the canvas still
// submits the word.
function wcCellFromPoint(world, x, y) {
  var relX = x - WC_BOARD_X;
  var relY = y - WC_BOARD_Y;
  if (relX < 0 || relY < 0) return null;
  var col = Math.floor(relX / WC_STEP);
  var row = Math.floor(relY / WC_STEP);
  if (col >= WC_COLS || row >= WC_ROWS) return null;
  var lx = relX - col * WC_STEP;
  var ly = relY - row * WC_STEP;
  if (lx > WC_TILE + 3 || ly > WC_TILE + 3) return null;
  return wcCellAt(world.board, col, row);
}

function wcCanvasPoint(canvas, ev) {
  var rect = canvas.getBoundingClientRect();
  return {
    x: (ev.clientX - rect.left) * (WC_W / rect.width),
    y: (ev.clientY - rect.top) * (WC_H / rect.height),
  };
}

function wcAttachInput(canvas, world, hooks) {
  var selecting = false;
  canvas.addEventListener('pointerdown', function (ev) {
    ev.preventDefault();
    wcAudio.ensure();
    var p = wcCanvasPoint(canvas, ev);
    if (world.screen === 'howto') { hooks.onStart(); return; }
    if (world.screen === 'complete') {
      var r = WC_PLAY_AGAIN_RECT;
      if (p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h) hooks.onStart();
      return;
    }
    var cell = wcCellFromPoint(world, p.x, p.y);
    if (cell) {
      selecting = true;
      wcStartSelection(world, cell);
      try { canvas.setPointerCapture(ev.pointerId); } catch (e) { /* capture is a nicety */ }
    }
  });
  canvas.addEventListener('pointermove', function (ev) {
    if (!selecting || world.screen !== 'play') return;
    var p = wcCanvasPoint(canvas, ev);
    var cell = wcCellFromPoint(world, p.x, p.y);
    if (cell) wcAppendCell(world, cell);
  });
  function finish(ev) {
    if (!selecting) return;
    selecting = false;
    if (world.screen === 'play') hooks.onSubmit();
    else wcClearSelection(world);
  }
  canvas.addEventListener('pointerup', finish);
  window.addEventListener('pointerup', finish);
  canvas.addEventListener('pointercancel', function () {
    selecting = false;
    wcClearSelection(world);
  });
}
