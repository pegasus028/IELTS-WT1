#!/usr/bin/env node
/* ===========================================================================
   QUILLMOOR · THE OBSERVATORY — tools/trend-words-test.js  (1 Dec 2026; 3 Dec 2026)
   Checks the data of both C1 Words sets: TREND (trend-words-content.js,
   window.TREND_WORDS) and COMPARE (compare-words-content.js, window.COMPARE_WORDS):
     1  15 words, unique ids, 5 per part (parts 1–3), every card field filled
     2  every chart_id is a prompt of this app with the set's mode (TREND / COMPARE);
        COMPARE: no trend verb on a card (the trap's wrong half excepted) or in
        a right answer (no rising or falling across categories)
     3  syn / ant have three entries (B1, B2, C1); trap reads "✗ … → ✓ …"
     4  practice: TREND 15–20 items, COMPARE 15–20 (6 deck checks + Blooket A fill-ins), unique ids, 4 unique options, answer in range,
        a reason, any word reference exists; key positions are spread
     5  podcast: TREND: the MP3 is in the repo and the transcript has lines;
        COMPARE: src is '' (no Podcast tab) or a file in the repo with a transcript
     6  index.html loads both contents before trend-words.js, all with ?v=;
        the tab reads "C1 Words" and keeps the view id "trendwords"
     7  the engine: both sets, the switch and per-set saves (p.trendWords /
        p.compareWords), run in a stub DOM-free check of trend-words.js source
   Exit code 1 on any error.
   =========================================================================== */
'use strict';
var fs = require('fs'), path = require('path'), vm = require('vm');
var ROOT = path.resolve(__dirname, '..');
var ctx = { console: console }; ctx.window = ctx; vm.createContext(ctx);
function load(f) { vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), ctx, { filename: f }); }
['content.js', 'prompts.js', 'prompts-2.js', 'prompts-3.js', 'trend-words-content.js', 'compare-words-content.js'].forEach(load);
var errs = [];
var P = ctx.CONTENT.PROMPTS, byId = {};
P.forEach(function (p) { byId[p.id] = p; });
var TREND_VERB = /\b(ris(e|es|en|ing)|rose|f[ae]ll(s|en|ing)?|increas\w*|decreas\w*|gr(ew|ow|ows|own|owing)|declin\w*|dropp?\w*|climb\w*|surg\w*|soar\w*|plung\w*|plummet\w*|peak\w*|went up|go(es)? up|went down|go(es)? down)\b/i;
var SUM = [];

function checkSet(name, T, mode, minQ, needPod) {
var pre = name + ': ';
function err(m) { errs.push(pre + m); }
if (!T || !T.words) { errs.push('window.' + name + ' missing'); return; }
/* 1 */
if (T.words.length !== 15) err('expected 15 words, found ' + T.words.length);
var ids = {}, perPart = {};
T.words.forEach(function (w) {
  if (ids[w.id]) err('duplicate word id ' + w.id); ids[w.id] = 1;
  perPart[w.part] = (perPart[w.part] || 0) + 1;
  ['word', 'pos', 'cefr', 'meaning_b1', 'grammar', 'chart_id', 'chart_evidence', 'example', 'trap'].forEach(function (k) { if (!w[k] || !String(w[k]).trim()) err(w.id + ': empty ' + k); });
  if (!w.signals || !w.signals.length) err(w.id + ': no signals');
  if (!w.family || !w.family.length) err(w.id + ': no family');
  /* 2 */
  var p = byId[w.chart_id];
  if (!p) err(w.id + ' ' + w.word + ': chart_id ' + w.chart_id + ' is not a prompt of this app');
  else if (p.mode !== mode) err(w.id + ' ' + w.word + ': chart ' + w.chart_id + ' has mode ' + p.mode + ', not ' + mode);
  if (mode === 'COMPARE') {
    Object.keys(w).forEach(function (k) {
      [].concat(w[k]).forEach(function (v) {
        var s = String(v); if (k === 'trap') s = s.split('→').pop();
        var m = s.match(TREND_VERB); if (m) err(w.id + ' ' + w.word + ': trend verb "' + m[0] + '" in ' + k);
      });
    });
  }
  /* 3 */
  ['syn', 'ant'].forEach(function (k) { if (!w[k] || w[k].length !== 3 || w[k].some(function (x) { return !x; })) err(w.id + ': ' + k + ' needs B1, B2, C1'); });
  if (!/✗.+→.*✓/.test(w.trap)) err(w.id + ': trap not in the form ✗ … → ✓ …');
});
[1, 2, 3].forEach(function (n) { if (perPart[n] !== 5) err('part ' + n + ' has ' + (perPart[n] || 0) + ' words, expected 5'); });
if (!T.parts || T.parts.length !== 3) err('expected 3 parts');

/* 4 */
var Q = T.practice || [], qids = {}, pos = [0, 0, 0, 0];
if (Q.length < minQ || Q.length > 20) err('practice has ' + Q.length + ' items, expected ' + minQ + '–20');
Q.forEach(function (q) {
  if (qids[q.id]) err('duplicate practice id ' + q.id); qids[q.id] = 1;
  if (!q.stem) err(q.id + ': no stem');
  if (!q.options || q.options.length !== 4) err(q.id + ': needs 4 options');
  else {
    var low = q.options.map(function (o) { return String(o).toLowerCase().trim(); });
    if (low.some(function (o, i) { return low.indexOf(o) !== i; })) err(q.id + ': duplicate options');
  }
  if (!(q.answer >= 0 && q.answer < (q.options || []).length)) err(q.id + ': answer index out of range');
  else {
    pos[q.answer]++;
    if (mode === 'COMPARE') { var m = String(q.options[q.answer]).match(TREND_VERB); if (m) err(q.id + ': trend verb "' + m[0] + '" in the right answer'); }
  }
  if (!q.reason) err(q.id + ': no reason');
  if (q.word && !ids[q.word]) err(q.id + ': word ' + q.word + ' not in the cards');
});
var maxPos = Math.max.apply(null, pos);
if (Q.length && maxPos > Math.ceil(Q.length / 2)) err('key positions bunched: ' + pos.join('/'));

/* 5 */
var pod = T.podcast || {};
if (needPod || pod.src) {
  if (!pod.src || !fs.existsSync(path.join(ROOT, pod.src))) err('podcast file missing: ' + pod.src);
  if (!pod.transcript || pod.transcript.length < 20) err('podcast transcript too short');
} else if (pod.src !== '') err('podcast src must be \'\' until the MP3 is in the repo');
[].concat(pod.videos || [], pod.links || []).forEach(function (v) { var u = v && (v[1] || v.url || v.href); if (!/^https:\/\//.test(u || '')) err('podcast link without an https URL'); });
SUM.push(name + ' ' + T.words.length + ' words (5/5/5), ' + T.words.length + ' ' + mode + ' charts, ' + Q.length + ' practice (keys ' + pos.join('/') + '), podcast ' + (pod.src ? pod.transcript.length + ' transcript lines' : 'not yet'));
}
checkSet('TREND_WORDS', ctx.TREND_WORDS, 'TREND', 15, true);
checkSet('COMPARE_WORDS', ctx.COMPARE_WORDS, 'COMPARE', 15, false);
function err(m) { errs.push(m); }

/* 6 */
var html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
var a = html.search(/trend-words-content\.js\?v=\d{8}[a-z]/), a2 = html.search(/compare-words-content\.js\?v=\d{8}[a-z]/), b = html.search(/trend-words\.js\?v=\d{8}[a-z]/), c = html.search(/trend-words\.css\?v=\d{8}[a-z]/);
if (a < 0 || a2 < 0 || b < 0 || c < 0) err('index.html must load trend-words-content.js, compare-words-content.js, trend-words.js and trend-words.css with ?v=');
else if (a > b || a2 > b) err('index.html loads trend-words.js before its content');
if (!/data-view="trendwords"/.test(html) || !/id="view-trendwords"/.test(html)) err('index.html: no C1 Words tab or view (id trendwords)');
if (!/<button data-view="trendwords">C1 Words<\/button>/.test(html)) err('index.html: the tab must read "C1 Words"');

/* 7 engine: run trend-words.js with a tiny stub and switch sets */
(function () {
  var store = {};
  var e = { console: console, TREND_WORDS: ctx.TREND_WORDS, COMPARE_WORDS: ctx.COMPARE_WORDS,
    localStorage: { getItem: function (k) { return store[k] || null; }, setItem: function (k, v) { store[k] = String(v); } },
    document: { querySelectorAll: function () { return []; }, querySelector: function () { return null; }, body: { contains: function () { return false; } } } };
  e.window = e; vm.createContext(e);
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'trend-words.js'), 'utf8'), e, { filename: 'trend-words.js' });
  var TW = e.TrendWords;
  if (!TW || e.C1Words !== TW) { err('trend-words.js: TrendWords / C1Words missing'); return; }
  if (TW.set() !== 'trend') err('engine: default set should be trend, is ' + TW.set());
  if (TW.sets().join() !== 'trend,compare') err('engine: sets() = ' + TW.sets().join());
  if (!TW.setSet('compare') || TW.set() !== 'compare') err('engine: setSet(compare) failed');
  if (store['cc.c1words.set'] !== 'compare') err('engine: the chosen set is not remembered');
  if (TW.data() !== ctx.COMPARE_WORDS || TW.data('trend') !== ctx.TREND_WORDS) err('engine: data() does not follow the set');
  if (TW.setSet('nope') !== false || TW.set() !== 'compare') err('engine: an unknown set must be refused');
  var src = fs.readFileSync(path.join(ROOT, 'trend-words.js'), 'utf8');
  if (!/save: 'trendWords'/.test(src) || !/save: 'compareWords'/.test(src)) err('engine: saves must be p.trendWords and p.compareWords');
})();
if (errs.length) { errs.forEach(function (e) { console.error('✗ ' + e); }); console.error('trend-words-test: ' + errs.length + ' error(s)'); process.exit(1); }
console.log('trend-words-test: ok · ' + SUM.join(' · ') + ' · engine switch ok');
