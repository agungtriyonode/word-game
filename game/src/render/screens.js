// TASK: the how-to-play and round-complete screens. Both are drawn with the
// same tile renderer as the live board (drawTileAt), so the screenshots of
// these screens are proof of the real game, not an illustration of it.
var WC_PLAY_AGAIN_RECT = { x: 360, y: 428, w: 240, h: 56 };

function wcMiniBoard(ctx, x, y, size, rows, selectedIdx, freshIdx) {
  var gap = 4;
  for (var r = 0; r < rows.length; r++) {
    for (var c = 0; c < rows[r].length; c++) {
      var key = r + ',' + c;
      wcDrawTileAt(ctx, x + c * (size + gap), y + r * (size + gap), size, rows[r].charAt(c), {
        selected: selectedIdx && selectedIdx.indexOf(key) >= 0,
        fresh: freshIdx && freshIdx.indexOf(key) >= 0,
      });
    }
  }
}

function wcDrawHowTo(ctx, world) {
  wcDrawBackground(ctx, world);
  wcDrawText(ctx, 'WORDCURRENT', WC_W / 2, 52, 46, WC_PALETTE.ink, 'center');
  wcDrawText(ctx, 'MAKE WORDS. MOVE THE WORLD.', WC_W / 2, 92, 19, WC_PALETTE.current, 'center');
  wcDrawText(ctx, 'A word game where every word you make steers the board itself.', WC_W / 2, 120, 16, WC_PALETTE.inkDim, 'center');

  var cardY = 146;
  var cardW = 288;
  var cardH = 264;
  var xs = [24, 336, 648];
  var titles = ['1 · SWIPE', '2 · STEER', '3 · CATCH'];
  for (var i = 0; i < 3; i++) {
    wcRoundRect(ctx, xs[i], cardY, cardW, cardH, 12);
    ctx.fillStyle = WC_PALETTE.panel;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = WC_PALETTE.panelEdge;
    ctx.stroke();
    wcDrawText(ctx, titles[i], xs[i] + cardW / 2, cardY + 28, 24, WC_PALETTE.ink, 'center');
  }
  // Step 1: a swiped word on a mini board, drawn with the real tile code.
  wcMiniBoard(ctx, xs[0] + 70, cardY + 50, 44, ['CAT', 'DOG', 'RES'], ['0,0', '0,1', '0,2'], null);
  wcDrawText(ctx, 'Drag across touching', xs[0] + cardW / 2, cardY + 208, 15, WC_PALETTE.inkDim, 'center');
  wcDrawText(ctx, 'letters: 3-6 make a word.', xs[0] + cardW / 2, cardY + 228, 15, WC_PALETTE.inkDim, 'center');
  // Step 2: the current turning.
  wcDrawDirDisc(ctx, xs[1] + 84, cardY + 120, 34, 'S', WC_PALETTE.inkDim, 0.45);
  wcDrawText(ctx, '\u2192', xs[1] + cardW / 2, cardY + 120, 34, WC_PALETTE.ink, 'center');
  wcDrawDirDisc(ctx, xs[1] + cardW - 84, cardY + 120, 40, 'E', WC_PALETTE.next, 1);
  wcDrawText(ctx, 'Your swipe sets the NEXT', xs[1] + cardW / 2, cardY + 208, 15, WC_PALETTE.inkDim, 'center');
  wcDrawText(ctx, 'CURRENT. Tiles slide that', xs[1] + cardW / 2, cardY + 228, 15, WC_PALETTE.inkDim, 'center');
  wcDrawText(ctx, 'way; new letters pour in.', xs[1] + cardW / 2, cardY + 248, 15, WC_PALETTE.inkDim, 'center');
  // Step 3: fresh tiles in a word.
  wcMiniBoard(ctx, xs[2] + 70, cardY + 50, 44, ['SUN', 'ART', 'OWL'], ['0,0', '1,1', '2,2'], ['0,0', '1,1', '2,2']);
  wcDrawText(ctx, 'Glowing NEW tiles boost', xs[2] + cardW / 2, cardY + 208, 15, WC_PALETTE.fresh, 'center');
  wcDrawText(ctx, 'the base score: x1.25 each,', xs[2] + cardW / 2, cardY + 228, 15, WC_PALETTE.inkDim, 'center');
  wcDrawText(ctx, 'up to CATCH x2.', xs[2] + cardW / 2, cardY + 248, 15, WC_PALETTE.inkDim, 'center');

  wcDrawText(ctx, 'Clear 5 waves of score targets before the beacon energy dies. Words restore energy; wrong words cost 5.', WC_W / 2, 430, 16, WC_PALETTE.ink, 'center');
  wcRoundRect(ctx, 330, 452, 300, 54, 12);
  ctx.fillStyle = WC_PALETTE.current;
  ctx.fill();
  wcDrawText(ctx, 'CLICK OR PRESS SPACE TO PLAY', WC_W / 2, 480, 19, '#402a00', 'center');
}

function wcDrawComplete(ctx, world) {
  wcDrawBackground(ctx, world);
  var won = world.status === 'won';
  wcDrawText(ctx, won ? 'ROUND COMPLETE' : 'THE BEACON WENT DARK', WC_W / 2, 84, 44,
    won ? WC_PALETTE.next : WC_PALETTE.bad, 'center');
  wcDrawText(ctx, won ? 'BEACON RESTORED — the current carries your words home.'
    : 'The energy ran out. The words remain in the current.', WC_W / 2, 124, 17, WC_PALETTE.inkDim, 'center');

  wcDrawText(ctx, 'FINAL SCORE', WC_W / 2, 176, 18, WC_PALETTE.inkDim, 'center');
  wcDrawText(ctx, String(world.score), WC_W / 2, 226, 64, WC_PALETTE.ink, 'center');

  var rows = [
    ['Waves cleared', (won ? WC_WAVES.length : world.wave - 1) + ' / ' + WC_WAVES.length],
    ['Words played', String(world.words.length)],
    ['Longest word', world.longestWord || '—'],
    ['Beacon energy left', Math.ceil(world.energy) + ' / ' + WC_ENERGY_MAX],
  ];
  for (var i = 0; i < rows.length; i++) {
    var y = 278 + i * 32;
    wcDrawText(ctx, rows[i][0], WC_W / 2 - 170, y, 18, WC_PALETTE.inkDim, 'left');
    wcDrawText(ctx, rows[i][1], WC_W / 2 + 170, y, 18, WC_PALETTE.ink, 'right');
  }
  if (world.words.length > 0) {
    var recent = world.words.slice(-6).join(' · ');
    wcDrawText(ctx, recent, WC_W / 2, 404, 14, WC_PALETTE.inkDim, 'center');
  }
  var r = WC_PLAY_AGAIN_RECT;
  wcRoundRect(ctx, r.x, r.y, r.w, r.h, 12);
  ctx.fillStyle = WC_PALETTE.current;
  ctx.fill();
  wcDrawText(ctx, 'PLAY AGAIN', r.x + r.w / 2, r.y + r.h / 2 + 1, 22, '#402a00', 'center');
}
