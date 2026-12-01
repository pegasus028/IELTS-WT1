#!/usr/bin/env node
/* ===========================================================================
   QUILLMOOR · THE OBSERVATORY — tools/trend-words-test.js  (1 Dec 2026)
   Checks the data of Trend Words (C1) (trend-words-content.js):
     1  15 words, unique ids, 5 per part (parts 1–3), every card field filled
     2  every chart_id is a prompt of this app with mode TREND
     3  syn / ant have three entries (B1, B2, C1); trap reads "✗ … → ✓ …"
     4  practice: 15–20 items, unique ids, 4 unique options, answer in range,
        a reason, any word reference exists; key positions are spread
     5  podcast: the MP3 is in the repo and the transcript has lines
     6  index.html loads the content before trend-words.js, both with ?v=
   Exit code 1 on any error.
   =========================================================================== */
'use strict';
var fs = require('fs'), path = require('path'), vm = require('vm');
var ROOT = path.resolve(__dirname, '..');
var ctx = { console: console }; ctx.window = ctx; vm.createContext(ctx);
function load(f) { vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), ctx, { filename: f }); }
['content.js', 'prompts.js', 'prompts-2.js', 'prompts-3.js', 'trend-words-content.js'].forEach(load);
var errs = [];
function err(m) { errs.push(m); }
var T = ctx.TREND_WORDS, P = ctx.CONTENT.PROMPTS, byId = {};
P.forEach(function (p) { byId[p.id] = p; });

/* 1 */
if (!T || !T.words) { console.error('trend-words-test: window.TREND_WORDS missing'); process.exit(1); }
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
  else if (p.mode !== 'TREND') err(w.id + ' ' + w.word + ': chart ' + w.chart_id + ' has mode ' + p.mode + ', not TREND');
  /* 3 */
  ['syn', 'ant'].forEach(function (k) { if (!w[k] || w[k].length !== 3 || w[k].some(function (x) { return !x; })) err(w.id + ': ' + k + ' needs B1, B2, C1'); });
  if (!/✗.+→.*✓/.test(w.trap)) err(w.id + ': trap not in the form ✗ … → ✓ …');
});
[1, 2, 3].forEach(function (n) { if (perPart[n] !== 5) err('part ' + n + ' has ' + (perPart[n] || 0) + ' words, expected 5'); });
if (!T.parts || T.parts.length !== 3) err('expected 3 parts');

/* 4 */
var Q = T.practice || [], qids = {}, pos = [0, 0, 0, 0];
if (Q.length < 15 || Q.length > 20) err('practice has ' + Q.length + ' items, expected 15–20');
Q.forEach(function (q) {
  if (qids[q.id]) err('duplicate practice id ' + q.id); qids[q.id] = 1;
  if (!q.stem) err(q.id + ': no stem');
  if (!q.options || q.options.length !== 4) err(q.id + ': needs 4 options');
  else {
    var low = q.options.map(function (o) { return String(o).toLowerCase().trim(); });
    if (low.some(function (o, i) { return low.indexOf(o) !== i; })) err(q.id + ': duplicate options');
  }
  if (!(q.answer >= 0 && q.answer < (q.options || []).length)) err(q.id + ': answer index out of range');
  else pos[q.answer]++;
  if (!q.reason) err(q.id + ': no reason');
  if (q.word && !ids[q.word]) err(q.id + ': word ' + q.word + ' not in the cards');
});
var maxPos = Math.max.apply(null, pos);
if (Q.length && maxPos > Math.ceil(Q.length / 2)) err('key positions bunched: ' + pos.join('/'));

/* 5 */
var pod = T.podcast || {};
if (!pod.src || !fs.existsSync(path.join(ROOT, pod.src))) err('podcast file missing: ' + pod.src);
if (!pod.transcript || pod.transcript.length < 20) err('podcast transcript too short');

/* 6 */
var html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
var a = html.search(/trend-words-content\.js\?v=\d{8}[a-z]/), b = html.search(/trend-words\.js\?v=\d{8}[a-z]/), c = html.search(/trend-words\.css\?v=\d{8}[a-z]/);
if (a < 0 || b < 0 || c < 0) err('index.html must load trend-words-content.js, trend-words.js and trend-words.css with ?v=');
else if (a > b) err('index.html loads trend-words.js before its content');
if (!/data-view="trendwords"/.test(html) || !/id="view-trendwords"/.test(html)) err('index.html: no Trend Words tab or view');

if (errs.length) { errs.forEach(function (e) { console.error('✗ ' + e); }); console.error('trend-words-test: ' + errs.length + ' error(s)'); process.exit(1); }
console.log('trend-words-test: ok · ' + T.words.length + ' words (5/5/5), ' + T.words.length + ' TREND charts found, ' + Q.length + ' practice items (keys ' + pos.join('/') + '), transcript ' + pod.transcript.length + ' lines');
