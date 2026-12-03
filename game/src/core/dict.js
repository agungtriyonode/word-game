// TASK: the offline dictionary — word set and prefix set built once at boot
// from the packed strings in game/data/wordlist.js. No network, ever.
var WC_DICT = (function () {
  var words = new Set();
  var prefixes = new Set();
  var packed = { 3: WC_WORDS_3, 4: WC_WORDS_4, 5: WC_WORDS_5, 6: WC_WORDS_6 };
  for (var len = 3; len <= 6; len++) {
    var s = packed[len];
    for (var i = 0; i + len <= s.length; i += len) {
      var w = s.slice(i, i + len);
      words.add(w.toUpperCase());
      for (var k = 1; k < len; k++) prefixes.add(w.slice(0, k).toUpperCase());
    }
  }
  return { words: words, prefixes: prefixes, total: words.size };
})();

function wcIsWord(w) {
  return w.length >= 3 && w.length <= 6 && WC_DICT.words.has(w);
}

function wcIsPrefix(p) {
  return p.length < 3 ? true : WC_DICT.prefixes.has(p) || WC_DICT.words.has(p);
}
