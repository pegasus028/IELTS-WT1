/* ===========================================================================
   QUILLMOOR · THE OBSERVATORY — trend-words.js  (1 Dec 2026; C1 Words 3 Dec 2026)
   C1 Words: one engine, two word sets behind a TREND | COMPARE switch.
     TREND    window.TREND_WORDS   (trend-words-content.js)   saved in p.trendWords
     COMPARE  window.COMPARE_WORDS (compare-words-content.js) saved in p.compareWords
   Each set has the same shape {parts, words, practice, podcast {src, transcript,
   videos|links}, meritAt, merit} and earns its own +30 merits once.
   Each set is a self-study room of 15 C1 words.
     Parts 1–3  word cards (5 each): word · POS · CEFR, meaning, SIGNALS (the
                cue in the chart), grammar pattern, example, the word's real
                app chart drawn live by Charts.render with its evidence line,
                synonyms / opposites at B1 · B2 · C1, word family, trap ✗ → ✓
     Practice   "Signal → word": 20 multiple-choice items with instant
                feedback and a reason, then a score; +30 merits once at ≥ 60 %
     Podcast    audio/t1-tv.mp3 (preload none) with an expandable transcript
   The Podcast tab shows only when the set has a podcast src.
   Entry: the "C1 Words" tab (view id "trendwords", on the map with the Orrery)
   and a button on the Orrery landing; #trendwords and #comparewords deep links.
   The chosen set is remembered per device (cc.c1words.set). No pictures. ES5.
   =========================================================================== */
(function (global) {
  'use strict';
  var TW = {};
  var H = null, EL = null, Q = null;
  var SETS = {
    trend: { key: 'trend', label: 'TREND', global: 'TREND_WORDS', save: 'trendWords', mode: 'TREND', name: 'Trend Words (C1)',
      intro: 'Fifteen C1 words for TREND charts. Each card shows the <b>signal</b> in the chart that calls for the word, the grammar it takes and a real chart from the Observatory where it fits.',
      pod: 'Two hosts talk through the fifteen words. Their examples are new charts, not the ones on the cards: listen for the signal before each word.',
      toast: 'you read the signals in Trend Words (C1).' },
    compare: { key: 'compare', label: 'COMPARE', global: 'COMPARE_WORDS', save: 'compareWords', mode: 'COMPARE', name: 'Compare Words (C1)',
      intro: 'Fifteen C1 words for COMPARE charts: bars, pies and tables where you set categories side by side. Each card shows the <b>signal</b> in the chart that calls for the word, the grammar it takes and a real chart from the Observatory where it fits. Compare the categories: never say one category "rose" to the next.',
      pod: 'Two hosts talk through the fifteen words. Their examples are new charts, not the ones on the cards: listen for the signal before each word.',
      toast: 'you read the signals in Compare Words (C1).' }
  };
  var ORDER = ['trend', 'compare'];
  var cur = 'trend', TABS = { trend: 'p1', compare: 'p1' }, tab = 'p1';
  try { var ls = global.localStorage && global.localStorage.getItem('cc.c1words.set'); if (SETS[ls]) cur = ls; } catch (e) {}
  tab = TABS[cur];

  function S() { return SETS[cur]; }
  function D() { var d = global[S().global]; return d && d.words ? d : { words: [], practice: [], parts: [], podcast: {} }; }
  function has(k) { var d = global[SETS[k].global]; return !!(d && d.words && d.words.length); }
  function hasPod() { var P = D().podcast || {}; return !!P.src; }
  function links(P) {   /* podcast videos / links: [label, url] or {label|title, url|href} */
    return (P.videos || []).concat(P.links || []).map(function (v) {
      return Object.prototype.toString.call(v) === '[object Array]' ? v : [v.label || v.title || v.url || v.href, v.url || v.href];
    }).filter(function (v) { return v[1]; });
  }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function prompt(id) { var P = (global.CONTENT && global.CONTENT.PROMPTS) || []; for (var i = 0; i < P.length; i++) if (P[i].id === id) return P[i]; return null; }
  function prof() { return H && H.p; }
  function saved() { var p = prof(); if (!p) return {}; var k = S().save; p[k] = p[k] || { best: 0, runs: 0, merit: false }; return p[k]; }
  function wordById(id) { var W = D().words; for (var i = 0; i < W.length; i++) if (W[i].id === id) return W[i]; return null; }
  function stopAudio() { if (!EL) return; $$('audio', EL).forEach(function (a) { try { a.pause(); } catch (e) {} }); }

  /* ------------------------------------------------------------- frame */
  function paint() {
    if (!has(cur)) { cur = 'trend'; tab = TABS[cur]; }
    var d = D(), o = saved();
    if (tab === 'pod' && !hasPod()) tab = TABS[cur] = 'p1';
    var tabs = d.parts.map(function (p) { return ['p' + p.n, p.n + ' · ' + p.name]; }).concat([['quiz', 'Signal → word']]).concat(hasPod() ? [['pod', 'Podcast']] : []);
    var h = '<div class="tw tw-set-' + cur + '">';
    h += '<div class="sect-h"><div><div class="tw-title"><h2>C1 Words</h2>' +
      '<div class="tw-switch" role="radiogroup" aria-label="Word set">' + ORDER.filter(has).map(function (k) {
        return '<button type="button" role="radio" class="tw-sw' + (k === cur ? ' on' : '') + '" data-set="' + k + '" aria-checked="' + (k === cur) + '">' + esc(SETS[k].label) + '</button>';
      }).join('') + '</div></div>' +
      '<p>' + S().intro + ' Read a part, then try <b>Signal → word</b>.' + (o.best ? ' <span class="pill good">Best ' + o.best + '%</span>' : '') + '</p></div></div>';
    h += '<div class="tw-tabs" role="tablist">' + tabs.map(function (t) {
      return '<button type="button" role="tab" class="tw-tab pill' + (t[0] === tab ? ' on' : '') + '" data-tab="' + t[0] + '" aria-selected="' + (t[0] === tab) + '">' + esc(t[1]) + '</button>';
    }).join('') + '</div><div id="tw-panel"></div></div>';
    EL.innerHTML = h;
    $$('.tw-sw', EL).forEach(function (b) {
      b.addEventListener('click', function () {
        var k = b.getAttribute('data-set');
        if (k === cur) return;
        if (Q && !Q.done && Q.i > 0 && !global.confirm('Leave the practice? Your score so far will be lost.')) return;
        TW.setSet(k);
      });
    });
    $$('.tw-tab', EL).forEach(function (b) {
      b.addEventListener('click', function () {
        if (Q && !Q.done && Q.i > 0 && b.dataset.tab !== 'quiz' && !global.confirm('Leave the practice? Your score so far will be lost.')) return;
        if (b.dataset.tab !== 'quiz') Q = null;
        tab = TABS[cur] = b.dataset.tab;
        $$('.tw-tab', EL).forEach(function (x) { var on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-selected', String(on)); });
        panel();
      });
    });
    panel();
  }
  function panel() {
    stopAudio();
    var host = $('#tw-panel', EL);
    if (tab === 'quiz') return quiz(host);
    if (tab === 'pod') return podcast(host);
    var n = +tab.slice(1), d = D(), list = d.words.filter(function (w) { return w.part === n; });
    host.innerHTML = list.map(function (w) { return card(w, d.words.indexOf(w) + 1, d.words.length); }).join('') +
      '<div class="tw-go">' + (n < d.parts.length ? '<button type="button" class="btn" data-next="p' + (n + 1) + '">Part ' + (n + 1) + ': ' + esc(d.parts[n].name) + ' →</button>' : '') +
      '<button type="button" class="btn primary" data-next="quiz">Practise: Signal → word →</button></div>';
    $$('.tw-chart', host).forEach(function (c) {
      try { global.Charts.render(c, c.getAttribute('data-pid'), {}); }
      catch (e) { c.innerHTML = '<p class="tiny">Chart not available.</p>'; if (global.console) console.error('C1 Words chart ' + c.getAttribute('data-pid') + ': ' + e.message); }
    });
    $$('[data-next]', host).forEach(function (b) { b.addEventListener('click', function () { go(b.getAttribute('data-next')); }); });
  }
  function go(t) {
    tab = TABS[cur] = t;
    $$('.tw-tab', EL).forEach(function (x) { var on = x.dataset.tab === t; x.classList.toggle('on', on); x.setAttribute('aria-selected', String(on)); });
    panel();
    var top = $('.tw-tabs', EL); if (top && top.scrollIntoView) top.scrollIntoView({ block: 'start' });
  }

  /* -------------------------------------------------------------- cards */
  function card(w, i, n) {
    var p = prompt(w.chart_id) || { title: w.chart_id };
    var trap = String(w.trap || '').split('→');
    var row = function (name, arr, note) {
      return '<tr><th>' + name + (note ? '<small>' + esc(note) + '</small>' : '') + '</th>' + [0, 1, 2].map(function (k) { return '<td>' + esc(arr[k] || '—') + '</td>'; }).join('') + '</tr>';
    };
    return '<article class="card tw-card" id="tw-' + w.id + '">' +
      '<div class="tw-head"><h3 class="tw-word">' + esc(w.word) + '</h3><span class="tw-pos">' + esc(w.pos) + '</span><span class="pill gold">' + esc(w.cefr) + '</span><span class="tw-num">' + i + ' / ' + n + '</span></div>' +
      '<p class="tw-mean">' + esc(w.meaning_b1) + '</p>' +
      '<div class="tw-grid"><div class="tw-text">' +
        '<p class="kicker">Signals · what you see in the chart</p><ul class="tw-sig">' + w.signals.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ul>' +
        '<p class="kicker">Grammar pattern</p><p class="tw-gram">' + esc(w.grammar) + '</p>' +
        '<p class="kicker">Example</p><p class="tw-ex">' + esc(w.example) + '</p>' +
      '</div><figure class="tw-fig"><figcaption><span class="kicker">The chart</span> ' + esc(p.title) + '</figcaption>' +
        '<div class="tw-chart" data-pid="' + esc(w.chart_id) + '"></div>' +
        (w.highlight ? '<p class="tw-hl"><b>Look at:</b> ' + esc(w.highlight) + '</p>' : '') +
        '<p class="tw-ev"><b>Evidence:</b> ' + esc(w.chart_evidence) + '</p></figure></div>' +
      '<div class="tw-more"><div class="tw-tw"><table class="tw-sa"><thead><tr><th></th><th>B1</th><th>B2</th><th>C1</th></tr></thead><tbody>' +
        row('Similar', w.syn) + row('Opposite', w.ant, w.ant_note) + '</tbody></table></div>' +
        '<div><p class="kicker">Word family</p><div class="tw-fam">' + w.family.map(function (f) { return '<span class="tw-chip">' + esc(f) + '</span>'; }).join('') + '</div></div>' +
        '<p class="tw-trap"><span class="kicker">Trap</span> <span class="no">' + esc((trap[0] || '').trim()) + '</span>' + (trap[1] ? ' <i aria-hidden="true">→</i> <span class="ok">' + esc(trap[1].trim()) + '</span>' : '') + '</p>' +
      '</div></article>';
  }

  /* ----------------------------------------------------------- practice */
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function quiz(host) {
    var items = D().practice;
    if (!Q) Q = { order: shuffle(items.map(function (x, i) { return i; })), i: 0, right: 0, missed: [], answered: false, done: false, t0: Date.now() };
    if (Q.done) return result(host);
    var it = items[Q.order[Q.i]];
    var h = '<div class="card tw-q"><div class="tw-qtop"><span class="pill">Question ' + (Q.i + 1) + ' of ' + items.length + '</span><span class="pill good">✓ ' + Q.right + '</span></div>' +
      '<p class="tw-stem">' + esc(it.stem) + '</p><div class="opts">' + it.options.map(function (o, k) {
        return '<button type="button" class="opt" data-k="' + k + '"><span class="opt-k">' + 'ABCD'.charAt(k) + '</span><span class="opt-t">' + esc(o) + '</span></button>';
      }).join('') + '</div><div id="tw-fb" aria-live="polite"></div></div>';
    host.innerHTML = h;
    $$('.opt', host).forEach(function (b) {
      b.addEventListener('click', function () {
        if (Q.answered) return;
        Q.answered = true;
        var k = +b.getAttribute('data-k'), ok = k === it.answer;
        if (ok) Q.right++; else Q.missed.push(it);
        $$('.opt', host).forEach(function (x) { var xk = +x.getAttribute('data-k'); x.disabled = true; if (xk === it.answer) x.classList.add('right'); else if (xk === k) x.classList.add('wrong'); });
        var w = it.word ? wordById(it.word) : null, last = Q.i === items.length - 1;
        $('#tw-fb', host).innerHTML = '<div class="tw-fb ' + (ok ? 'ok' : 'no') + '"><b>' + (ok ? 'Right.' : 'Not quite: ' + esc(it.options[it.answer]) + '.') + '</b> ' + esc(it.reason) + '</div>' +
          '<div class="tw-go">' + (w ? '<button type="button" class="btn ghost" id="tw-see">See the card: ' + esc(w.word) + '</button>' : '') +
          '<button type="button" class="btn primary" id="tw-nextq">' + (last ? 'See my score →' : 'Next →') + '</button></div>';
        $('.tw-qtop .good', host).textContent = '✓ ' + Q.right;
        $('#tw-nextq', host).addEventListener('click', function () { Q.i++; Q.answered = false; if (Q.i >= items.length) Q.done = true; quiz(host); });
        if (w) $('#tw-see', host).addEventListener('click', function () { seeCard(w); });
        try { $('#tw-nextq', host).focus({ preventScroll: true }); } catch (e) {}
      });
    });
  }
  function seeCard(w) {
    var html = card(w, D().words.indexOf(w) + 1, D().words.length);
    var box = document.createElement('div');
    box.className = 'tw-pop'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Word card: ' + w.word);
    box.innerHTML = '<div class="tw-pop-in"><button type="button" class="orr-x tw-pop-x" aria-label="Close">✕</button>' + html + '</div>';
    document.body.appendChild(box);
    var close = function () { if (box.parentNode) box.parentNode.removeChild(box); };
    $('.tw-pop-x', box).addEventListener('click', close);
    box.addEventListener('click', function (e) { if (e.target === box) close(); });
    var c = $('.tw-chart', box); try { global.Charts.render(c, w.chart_id, {}); } catch (e) {}
  }
  function result(host) {
    var items = D().practice, total = items.length, pct = Math.round(100 * Q.right / total), o = saved(), gain = 0;
    if (!Q.counted) {
      Q.counted = true;
      o.runs = (o.runs || 0) + 1; o.best = Math.max(o.best || 0, pct); o.at = new Date().toISOString();
      if (!o.merit && pct >= Math.round(100 * (D().meritAt || 0.6))) { gain = D().merit || 30; o.merit = true; var p = prof(); if (p) p.xp = (p.xp || 0) + gain; }
      Q.gain = gain;
      try { if (H.paintHeader) H.paintHeader(); if (H.syncSoon) H.syncSoon(); } catch (e) {}
      if (gain && H.toast) H.toast('+' + gain + ' merits: ' + S().toast);
    }
    gain = Q.gain;
    var h = '<div class="card result tw-res"><div class="score-ring" style="--p:' + pct + '"><i>' + pct + '%</i></div><h3>' + (pct >= 60 ? 'You read the signals' : 'Read the cards and try again') + '</h3>' +
      '<p>' + Q.right + ' of ' + total + ' right' + (gain ? ' · +' + gain + ' merits' : o.merit ? ' · merits are earned once, at 60 % or more' : ' · 60 % earns ' + (D().merit || 30) + ' merits, once') + '.</p></div>';
    if (Q.missed.length) {
      h += '<div class="card"><h3>To look at again</h3><ul class="tw-miss">' + Q.missed.map(function (it) {
        return '<li><p>' + esc(it.stem) + '</p><p><b>' + esc(it.options[it.answer]) + '</b> · ' + esc(it.reason) + '</p></li>';
      }).join('') + '</ul></div>';
    }
    h += '<div class="tw-go"><button type="button" class="btn" id="tw-cards">Back to the cards</button><button type="button" class="btn primary" id="tw-again">Try again</button></div>';
    host.innerHTML = h;
    $('#tw-again', host).addEventListener('click', function () { Q = null; quiz(host); });
    $('#tw-cards', host).addEventListener('click', function () { Q = null; go('p1'); });
  }

  /* ------------------------------------------------------------ podcast */
  function podcast(host) {
    var P = D().podcast || {};
    host.innerHTML = '<div class="card tw-pod"><p class="kicker">Castle Wireless · ' + esc(P.length || '') + '</p><h3>' + esc(P.title || 'Podcast') + '</h3>' +
      '<p class="tiny">' + esc(P.note || S().pod) + '</p>' +
      '<audio controls preload="none" src="' + esc(P.src) + '" id="tw-audio"></audio>' +
      (links(P).length ? '<p class="tw-vids">' + links(P).map(function (v) {
        return '<a class="btn ghost" href="' + esc(v[1]) + '" target="_blank" rel="noopener">&#9654; ' + esc(v[0]) + '</a>';
      }).join(' ') + '</p>' : '') +
      '<details class="tw-tr"><summary>Transcript</summary><div class="tw-lines">' + (P.transcript || []).map(function (l) {
        return '<p><button type="button" class="tw-ts" data-t="' + esc(l[0]) + '" title="Play from here">' + esc(l[0]) + '</button> ' + esc(l[1]) + '</p>';
      }).join('') + '</div></details></div>';
    var au = $('#tw-audio', host);
    $$('.tw-ts', host).forEach(function (b) {
      b.addEventListener('click', function () {
        var t = b.getAttribute('data-t').split(':'), s = (+t[0]) * 60 + (+t[1]);
        try { au.currentTime = s; var pr = au.play(); if (pr && pr.catch) pr.catch(function () {}); } catch (e) {}
      });
    });
  }

  TW.mount = function (el, host) { H = host; EL = el; paint(); };
  TW.leave = function () { stopAudio(); $$('.tw-pop').forEach(function (b) { if (b.parentNode) b.parentNode.removeChild(b); }); };
  TW.running = function () { return !!(Q && !Q.done && Q.i > 0); };
  /* open(tab[, set]): open the room, optionally on a set ('trend' | 'compare') and tab */
  TW.open = function (t, set) {
    if (set) choose(set);
    if (t) tab = TABS[cur] = t;
    var h = H || global.PCHost;
    if (h && h.show) h.show('trendwords');
  };
  function choose(k) {
    if (!SETS[k] || !has(k)) return false;
    if (k !== cur) Q = null;
    cur = k; tab = TABS[k];
    try { global.localStorage.setItem('cc.c1words.set', k); } catch (e) {}
    return true;
  }
  /* setSet(k): switch TREND | COMPARE (repaints when the room is on screen) */
  TW.setSet = function (k) {
    if (!choose(k)) return false;
    stopAudio();
    if (EL && document.body.contains(EL) && !EL.classList.contains('hidden')) { paint(); var top = $('.tw-switch', EL); if (top && top.scrollIntoView) top.scrollIntoView({ block: 'nearest' }); }
    return true;
  };
  TW.set = function () { return cur; };
  TW.sets = function () { return ORDER.filter(has); };
  TW.data = function (k) { return global[(SETS[k] || S()).global] || null; };
  global.TrendWords = TW;
  global.C1Words = TW;
})(window);
