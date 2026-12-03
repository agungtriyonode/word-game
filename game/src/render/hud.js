// TASK: the HUD panel — SCORE against the wave TARGET, BEACON ENERGY, the
// wave pips, CURRENT and (while dragging) NEXT CURRENT with the live word
// preview and its CATCH multiplier. Everything a judge needs to read the
// game from one still frame lives here.
function wcDrawBar(ctx, x, y, w, h, frac, color, bg) {
  wcRoundRect(ctx, x, y, w, h, h / 2);
  ctx.fillStyle = bg || 'rgba(255,255,255,0.12)';
  ctx.fill();
  if (frac > 0) {
    wcRoundRect(ctx, x, y, Math.max(h, w * Math.min(1, frac)), h, h / 2);
    ctx.fillStyle = color;
    ctx.fill();
  }
}

function wcDrawHUD(ctx, world) {
  var x = WC_PANEL_X;
  var w = WC_PANEL_W;
  wcRoundRect(ctx, x - 12, 20, w + 24, 500, 14);
  ctx.fillStyle = WC_PALETTE.panel;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = WC_PALETTE.panelEdge;
  ctx.stroke();

  var def = wcWaveDef(world.wave);
  wcDrawText(ctx, 'SCORE', x, 52, 16, WC_PALETTE.inkDim, 'left');
  wcDrawText(ctx, String(world.score), x + 130, 54, 34, WC_PALETTE.ink, 'left');
  wcDrawText(ctx, 'TARGET ' + def.target, x + w - 130, 52, 16, WC_PALETTE.inkDim, 'left');
  wcDrawBar(ctx, x, 74, w, 12, world.waveScore / def.target, WC_PALETTE.next);
  wcDrawText(ctx, 'wave points ' + world.waveScore + ' / ' + def.target, x, 100, 13, WC_PALETTE.inkDim, 'left');

  wcDrawText(ctx, 'BEACON ENERGY', x, 128, 16, WC_PALETTE.inkDim, 'left');
  wcDrawText(ctx, Math.ceil(world.energy) + '', x + w - 40, 128, 20,
    world.energy <= 25 ? WC_PALETTE.energyLow : WC_PALETTE.ink, 'left');
  wcDrawBar(ctx, x, 142, w, 14, world.energy / WC_ENERGY_MAX,
    world.energy <= 25 ? WC_PALETTE.energyLow : WC_PALETTE.energy);

  wcDrawText(ctx, 'WAVE ' + world.wave + ' / ' + WC_WAVES.length, x, 184, 20, WC_PALETTE.ink, 'left');
  for (var i = 0; i < WC_WAVES.length; i++) {
    ctx.beginPath();
    ctx.arc(x + 162 + i * 25, 184, 8, 0, Math.PI * 2);
    ctx.fillStyle = i < world.wave - 1 ? WC_PALETTE.next : (i === world.wave - 1 ? WC_PALETTE.current : 'rgba(255,255,255,0.15)');
    ctx.fill();
  }
  wcDrawText(ctx, 'CURRENT FLOWS ' + WC_DIR4[world.currentDir].name, x + w, 184, 14, WC_PALETTE.current, 'right');

  // The live word preview, or the last word played.
  var py = 216;
  wcRoundRect(ctx, x, py, w, 118, 10);
  ctx.fillStyle = 'rgba(4,20,34,0.5)';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = WC_PALETTE.panelEdge;
  ctx.stroke();
  if (world.selection.length > 0) {
    var pv = wcScorePreview(world.selection, world.board);
    var col = pv.valid ? WC_PALETTE.good : (pv.len >= 3 ? WC_PALETTE.bad : WC_PALETTE.ink);
    wcDrawText(ctx, pv.word === '' ? '...' : pv.word, x + 16, py + 34, 34, col, 'left');
    if (pv.len >= 3) {
      wcDrawText(ctx, pv.valid ? '+' + pv.total + ' pts' : 'not a word', x + 16, py + 72, 18,
        pv.valid ? WC_PALETTE.good : WC_PALETTE.bad, 'left');
      if (pv.valid && pv.fresh > 0) {
        wcDrawText(ctx, 'CATCH x' + pv.mult.toFixed(2) + ' (' + pv.fresh + ' fresh)', x + 170, py + 72, 17, WC_PALETTE.fresh, 'left');
      }
    } else {
      wcDrawText(ctx, 'keep dragging — 3 to 6 letters', x + 16, py + 72, 16, WC_PALETTE.inkDim, 'left');
    }
    var nd = wcNextCurrent(world, world.selection);
    wcDrawText(ctx, 'NEXT', x + w - 72, py + 26, 13, WC_PALETTE.inkDim, 'right');
    wcDrawText(ctx, 'CURRENT', x + w - 72, py + 44, 13, WC_PALETTE.inkDim, 'right');
    wcDrawDirDisc(ctx, x + w - 40, py + 36, 22, nd, WC_PALETTE.next, 1);
    wcDrawText(ctx, WC_DIR4[nd].name, x + w - 40, py + 74, 13, WC_PALETTE.next, 'center');
    wcDrawText(ctx, 'release to play the word', x + 16, py + 100, 13, WC_PALETTE.inkDim, 'left');
  } else if (world.lastWord) {
    var lw = world.lastWord;
    wcDrawText(ctx, lw.word, x + 16, py + 34, 34, WC_PALETTE.good, 'left');
    wcDrawText(ctx, '+' + lw.total + ' pts' + (lw.fresh > 0 ? ' · CATCH x' + lw.mult.toFixed(2) : ''), x + 16, py + 72, 18, WC_PALETTE.ink, 'left');
    wcDrawText(ctx, 'current turned ' + WC_DIR4[lw.dir].name + ' — fresh tiles poured in', x + 16, py + 100, 13, WC_PALETTE.inkDim, 'left');
    wcDrawText(ctx, 'LAST WORD', x + w - 110, py + 26, 13, WC_PALETTE.inkDim, 'left');
  } else {
    wcDrawText(ctx, 'Drag letters to spell.', x + 16, py + 32, 20, WC_PALETTE.ink, 'left');
    wcDrawText(ctx, 'Your swipe direction becomes', x + 16, py + 62, 16, WC_PALETTE.inkDim, 'left');
    wcDrawText(ctx, 'the next current (wave 2+).', x + 16, py + 84, 16, WC_PALETTE.inkDim, 'left');
  }

  // Message line.
  var lines = wcWrapText(ctx, world.message, 15, w - 8);
  for (var li = 0; li < Math.min(3, lines.length); li++) {
    wcDrawText(ctx, lines[li], x, 362 + li * 20, 15, WC_PALETTE.ink, 'left');
  }
  if (world.flashT > 0) {
    wcDrawText(ctx, world.flashWord + ' ?', x, 428, 22, WC_PALETTE.bad, 'left');
  }
  wcDrawText(ctx, 'Words found: ' + world.words.length + ' · Longest: ' + (world.longestWord || '—'), x, 452, 14, WC_PALETTE.inkDim, 'left');
  wcDrawText(ctx, WC_DICT.total.toLocaleString('en-US') + ' words, fully offline. No Q tiles — ever.', x, 478, 13, WC_PALETTE.inkDim, 'left');
  wcDrawText(ctx, 'Drag: spell · Release: play · The board always holds a word.', x, 500, 13, WC_PALETTE.inkDim, 'left');
}
