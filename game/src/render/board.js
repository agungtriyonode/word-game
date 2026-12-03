// TASK: drawing the play scene — sea background with current streaks, the
// board frame, entry chevrons on the edge fresh tiles pour in from, the
// sliding tiles, the selection path, and the big CURRENT arrow.
function wcDrawBackground(ctx, world) {
  var g = ctx.createLinearGradient(0, 0, 0, WC_H);
  g.addColorStop(0, WC_PALETTE.deep2);
  g.addColorStop(1, WC_PALETTE.deep);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, WC_W, WC_H);
  // Flow streaks along the current direction, subtle and slow.
  var d = WC_DIR4[world.currentDir];
  ctx.save();
  ctx.strokeStyle = 'rgba(80,180,220,0.13)';
  ctx.lineWidth = 3;
  var drift = (world.time * 24) % 48;
  for (var i = 0; i < 14; i++) {
    var base = i * 74 + drift - 48;
    ctx.beginPath();
    if (d.dx !== 0) {
      var y = 30 + i * 38;
      ctx.moveTo(base, y);
      ctx.lineTo(base + 44 * d.dx, y);
    } else {
      var x = 24 + i * 68;
      ctx.moveTo(x, base);
      ctx.lineTo(x, base + 44 * d.dy);
    }
    ctx.stroke();
  }
  ctx.restore();
}

function wcDrawEntryChevrons(ctx, world) {
  // Fresh tiles enter from the edge opposite the current's flow.
  var entry = wcOpposite(world.currentDir);
  var pulse = 0.65 + 0.35 * Math.sin(world.time * 5);
  ctx.save();
  ctx.globalAlpha = pulse;
  ctx.fillStyle = WC_PALETTE.fresh;
  var i, cx, cy;
  for (i = 0; i < 6; i++) {
    var cellPos = i * WC_STEP + WC_TILE / 2;
    if (entry === 'W') { cx = WC_BOARD_X - 16; cy = WC_BOARD_Y + cellPos; }
    else if (entry === 'E') { cx = WC_BOARD_X + WC_BOARD_W + 16; cy = WC_BOARD_Y + cellPos; }
    else if (entry === 'N') { cx = WC_BOARD_X + cellPos; cy = WC_BOARD_Y - 14; }
    else { cx = WC_BOARD_X + cellPos; cy = WC_BOARD_Y + WC_BOARD_H + 14; }
    var a = WC_DIR4[world.currentDir]; // chevrons point along the flow
    ctx.beginPath();
    ctx.moveTo(cx + a.dx * 8, cy + a.dy * 8);
    ctx.lineTo(cx - a.dy * 7 - a.dx * 4, cy - a.dx * 7 - a.dy * 4);
    ctx.lineTo(cx + a.dy * 7 - a.dx * 4, cy + a.dx * 7 - a.dy * 4);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function wcDrawBoardScene(ctx, world) {
  wcDrawBackground(ctx, world);
  // Header
  wcDrawText(ctx, 'WORDCURRENT', 36, 32, 34, WC_PALETTE.ink, 'left');
  wcDrawText(ctx, 'MAKE WORDS. MOVE THE WORLD.', 38, 62, 15, WC_PALETTE.inkDim, 'left');
  // Big current arrow at the board's top right, ghost of the old one beside it.
  wcDrawText(ctx, 'CURRENT', WC_BOARD_X + WC_BOARD_W - 14, 20, 12, WC_PALETTE.inkDim, 'center');
  wcDrawDirDisc(ctx, WC_BOARD_X + WC_BOARD_W - 14, 50, 16, world.currentDir, WC_PALETTE.current, 1);
  if (world.ghostDir && world.ghostDir !== world.currentDir) {
    wcDrawDirDisc(ctx, WC_BOARD_X + WC_BOARD_W - 58, 50, 11, world.ghostDir, WC_PALETTE.inkDim, 0.45);
  }

  // Board frame
  ctx.save();
  if (world.shakeT > 0) {
    var sh = Math.sin(world.time * 60) * 4 * world.shakeT;
    ctx.translate(sh, 0);
  }
  wcRoundRect(ctx, WC_BOARD_X - 10, WC_BOARD_Y - 10, WC_BOARD_W + 20, WC_BOARD_H + 20, 14);
  ctx.fillStyle = 'rgba(4,20,34,0.55)';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = WC_PALETTE.panelEdge;
  ctx.stroke();
  wcDrawEntryChevrons(ctx, world);

  // Selection path under the tiles.
  var sel = world.selection;
  if (sel.length > 1) {
    ctx.beginPath();
    for (var i = 0; i < sel.length; i++) {
      var ctr = wcCellCenter(sel[i].col, sel[i].row);
      if (i === 0) ctx.moveTo(ctr.x, ctr.y); else ctx.lineTo(ctr.x, ctr.y);
    }
    ctx.strokeStyle = WC_PALETTE.selected;
    ctx.lineWidth = 10;
    ctx.lineJoin = 'round';
    ctx.globalAlpha = 0.55;
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  // Tiles, with the refill slide animation interpolated.
  var t = world.animT;
  var ease = 1 - (1 - t) * (1 - t);
  var selectedSet = new Set(sel);
  for (var k = 0; k < world.board.length; k++) {
    var cell = world.board[k];
    var fc = cell.fromCol == null ? cell.col : cell.fromCol;
    var fr = cell.fromRow == null ? cell.row : cell.fromRow;
    var col = fc + (cell.col - fc) * ease;
    var row = fr + (cell.row - fr) * ease;
    var x = WC_BOARD_X + col * WC_STEP;
    var y = WC_BOARD_Y + row * WC_STEP;
    wcDrawTileAt(ctx, x, y, WC_TILE, cell.L, {
      fresh: cell.fresh,
      selected: selectedSet.has(cell),
    });
  }
  ctx.restore();
}
