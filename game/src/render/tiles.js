// TASK: drawing one letter tile — the same tile the board, the how-to-play
// steps and every screenshot are made of. Fresh tiles glow gold, selected
// tiles turn cyan, so a player can read the CATCH bonus at a glance.
function wcDrawTileAt(ctx, x, y, size, letter, opts) {
  opts = opts || {};
  ctx.save();
  if (opts.fresh) {
    ctx.shadowColor = WC_PALETTE.fresh;
    ctx.shadowBlur = 16;
  }
  wcRoundRect(ctx, x, y, size, size, Math.round(size * 0.16));
  ctx.fillStyle = opts.selected ? WC_PALETTE.selected : WC_PALETTE.tile;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.lineWidth = opts.fresh ? 4 : 2;
  ctx.strokeStyle = opts.fresh ? WC_PALETTE.fresh : WC_PALETTE.tileEdge;
  ctx.stroke();
  wcDrawText(
    ctx, letter, x + size / 2, y + size / 2 + 1, Math.round(size * 0.52),
    opts.selected ? WC_PALETTE.selectedInk : WC_PALETTE.tileInk, 'center',
  );
  if (opts.fresh) {
    // A small sun-dot marks a fresh tile even in a tiny screenshot.
    ctx.beginPath();
    ctx.arc(x + size - size * 0.16, y + size * 0.16, size * 0.07, 0, Math.PI * 2);
    ctx.fillStyle = WC_PALETTE.fresh;
    ctx.fill();
    wcDrawText(ctx, 'NEW', x + size / 2, y + size * 0.85, Math.round(size * 0.17), WC_PALETTE.freshInk, 'center');
  }
  ctx.restore();
}

// An arrow glyph inside a disc, used for CURRENT and NEXT CURRENT.
function wcDrawDirDisc(ctx, cx, cy, radius, dir, color, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha == null ? 1 : alpha;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fillStyle = '#0a2438';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = color;
  ctx.stroke();
  wcDrawText(ctx, wcArrowFor(dir), cx, cy + 1, Math.round(radius * 1.15), color, 'center');
  ctx.restore();
}
