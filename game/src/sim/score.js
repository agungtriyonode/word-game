// TASK: scoring — base points by word length, and the CATCH bonus: a word
// that uses freshly refilled (glowing) tiles multiplies its BASE score by
// 1 + 0.25 per fresh tile, capped at x2. The multiplier never touches any
// other bonus; base score is all it ever multiplies.
var WC_BASE_SCORE = { 3: 10, 4: 20, 5: 40, 6: 80 };

function wcBaseScore(len) {
  return WC_BASE_SCORE[len] || 0;
}

function wcCatchMultiplier(freshCount) {
  return Math.min(2, 1 + 0.25 * freshCount);
}

function wcScoreFor(len, freshCount) {
  return Math.round(wcBaseScore(len) * wcCatchMultiplier(freshCount));
}

// Everything the HUD preview needs while the player is still dragging.
function wcScorePreview(path, board) {
  var word = '';
  var fresh = 0;
  for (var i = 0; i < path.length; i++) {
    word += path[i].L;
    if (path[i].fresh) fresh++;
  }
  var len = word.length;
  var valid = len >= 3 && wcIsWord(word);
  return {
    word: word,
    len: len,
    fresh: fresh,
    base: wcBaseScore(len),
    mult: wcCatchMultiplier(fresh),
    total: valid ? wcScoreFor(len, fresh) : 0,
    valid: valid,
    isPrefix: len < 3 || wcIsPrefix(word),
  };
}
