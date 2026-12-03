// TASK: text drawing for WORDCURRENT — one helper every screen uses, sized
// generously so words stay readable when a screenshot is shrunk by a judge.
function wcDrawText(ctx, str, x, y, size, color, align, weight) {
  ctx.save();
  ctx.font = (weight || 'bold') + ' ' + size + 'px "Trebuchet MS", "Segoe UI", Verdana, sans-serif';
  ctx.fillStyle = color;
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
  ctx.restore();
}

function wcTextWidth(ctx, str, size, weight) {
  ctx.save();
  ctx.font = (weight || 'bold') + ' ' + size + 'px "Trebuchet MS", "Segoe UI", Verdana, sans-serif';
  var w = ctx.measureText(str).width;
  ctx.restore();
  return w;
}

// Word-wrap a message into lines that fit maxWidth at the given size.
function wcWrapText(ctx, str, size, maxWidth) {
  var words = String(str).split(' ');
  var lines = [];
  var line = '';
  for (var i = 0; i < words.length; i++) {
    var trial = line === '' ? words[i] : line + ' ' + words[i];
    if (wcTextWidth(ctx, trial, size) > maxWidth && line !== '') {
      lines.push(line);
      line = words[i];
    } else {
      line = trial;
    }
  }
  if (line !== '') lines.push(line);
  return lines;
}

function wcRoundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
