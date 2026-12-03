/* ===========================================================================
   QUILLMOOR ACADEMY · THE OBSERVATORY — student.js  (IELTS Writing Task 1)
   The student console: sign-in, the Map Room (story.js paints it), the
   classes, the Duelling Hall, the Scriptorium, My Spellbook and the Spellbook
   Workshop (template.js / lab.js), the Exemplar Archive, the Mending Room,
   the Report Card and Your Trunk. Ported in Oct 2026 from the Task 2 console
   (IELTS-WT2/student.js) onto Chart Control's Task 1 content: charts instead
   of prompt cards, four modes instead of five question types, a 20-minute
   clock, and reports marked by T.Chris (with an optional AI estimate).
   All ids, cc.* localStorage keys and API payloads of Chart Control are
   unchanged, so progress made before the upgrade carries over.
   =========================================================================== */
(function () {
  'use strict';
  var C = window.CONTENT, E = window.Engine, P = E.Progress, api = window.API, W = window.Writer, CH = window.Charts, T = window.Template, ST = window.Story;
  var $ = function (s) { return document.querySelector(s); };
  var esc = E.esc;

  var S = {
    p: null, sessItems: 0, sessCorrect: 0,
    run: null, write: null, simple: false, sysOpen: null, mapPainted: false, returnTo: 'map', celebrateTimer: null,
    filters: { type: 'all', level: 'all', mode: 'all' }, uiMode: 'low', reports: null, assignments: [], modelOpen: null, modelMode: 'read', labMode: null
  };
  /* Where "back" goes after a lesson or a gate: the Classes, the Map Room or the chapter page. */
  /* After a lesson opened from the Classes list, the way back is the map (T.Chris, Oct 2026). */
  function homeView() { return { story: 'story', faults: 'faults' }[S.returnTo] || 'plan'; }
  function homeLabel() { return { story: 'Chapter', faults: 'Mending Room' }[S.returnTo] || 'Map Room'; }

  /* ------------------------------------------------------------- helpers */
  function toast(msg, ms) {
    $('#toast-slot').innerHTML = '<div class="toast">' + esc(msg) + '</div>';
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { $('#toast-slot').innerHTML = ''; }, ms || 2600);
  }
  /* A toast with one action link: { label, go } (WP4: "Design it in the Workshop →"). */
  function toastLink(msg, link, ms) {
    $('#toast-slot').innerHTML = '<div class="toast toast-link">' + esc(msg) + ' <button type="button" class="toast-act" id="toast-act">' + esc(link.label) + '</button></div>';
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { $('#toast-slot').innerHTML = ''; }, ms || 6000);
    var b = $('#toast-act'); if (b) b.addEventListener('click', function () { clearTimeout(toast._t); $('#toast-slot').innerHTML = ''; link.go(); });
  }
  function modal(html) {
    var slot = $('#modal-slot');
    slot.innerHTML = '<div class="modal"><div class="modal-card">' + html + '</div></div>';
    slot.querySelector('.modal').addEventListener('click', function (ev) { if (ev.target === this) slot.innerHTML = ''; });
    var b = slot.querySelector('[data-close]');
    if (b) b.addEventListener('click', function () { slot.innerHTML = ''; });
  }
  function pct(x) { return Math.round((x || 0) * 100); }
  function mmss(sec) { var m = Math.floor(sec / 60), s = sec % 60; return m + ':' + (s < 10 ? '0' : '') + s; }
  function uid(pre) { return pre + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
  function typeName(t) { return { line: 'Line graph', bar: 'Bar chart', pie: 'Pie chart', table: 'Table', process: 'Process', map: 'Map', mixed: 'Two visuals' }[t] || t; }
  function promptOf(id) { return CH.prompt(id) || null; }
  function modelFor(promptId) { return (C.MODELS || []).filter(function (m) { return m.promptId === promptId; })[0] || null; }
  function fmtBand(b) { return b == null ? '—' : (Math.round(b * 2) / 2).toFixed(1); }
  /* The track: B1 (aim Band 6 first), B2 (Band 7), C1 (Band 7.5–8). It sets the default level of a new spellbook page. */
  var TRACKS = { B1: 'Band 6 track', B2: 'Band 7 track', C1: 'Band 7.5+ track' };
  function tier() { var t = S.p && S.p.tier; return t === 'C1' || t === 'B1' ? t : 'B2'; }
  /* The Scriptorium's CEFR level (19 Nov 2026, T.Chris): B1, B2 or C1 for the step-by-step questions, their options and
     the report they build. Starts at her Track; her own choice is saved on the progress object (scrCefr). */
  function scrCefr() { var c = S.p && S.p.scrCefr; return c === 'B1' || c === 'B2' || c === 'C1' ? c : tier(); }

  /* --------------------------------------------------------------- sync */
  function sync() {
    if (!S.p) return Promise.resolve();
    S.p._readiness = P.readiness(S.p);
    S.p._gates = P.gateReadiness(S.p);
    S.p._rank = P.rank(S.p).name;
    return api.save(S.p).then(function (r) { authCheck(r); return r; }).catch(function () { return { ok: false }; });
  }
  /* Oct 2026 (review): a save the server refuses is never silent.
     stale → the server holds a copy this save was older than. Oct 2026 (P1, lost lesson): that copy
     can itself be older than this device (a slow save answered late), so it is MERGED into S.p, never
     swapped in: every lesson, gate, mock and keepsake on either copy is kept, then saved again.
     Not signed in → the sign-in expired (e.g. logged out on another device): ask for the password once. */
  var reauthOpen = false;
  function authCheck(r) {
    if (!r || r.ok || !S.p) return;
    if (r.stale && r.progress) {
      var added = api.mergeProgress(S.p, r.progress);
      if (ST) ST.ensure(S.p);
      paintHeader();
      if (added) {
        toast('Progress from your other device has been added here.', 4200);
        if (!S.run && !S.write) { try { show(String(location.hash || '#plan').replace('#', '') === 'write' ? 'writer' : 'plan'); } catch (e) {} }
      }
      syncSoon();
      return;
    }
    if (/not signed in/i.test(r.error || '') && !reauthOpen) {
      reauthOpen = true;
      modal('<p class="kicker">Sign in again</p><h3 style="font-size:1.2rem">Your sign-in has expired</h3><p class="tiny">Enter your password to keep saving. Nothing is lost: your work is waiting on this device.</p><input id="re-pw" type="password" autocomplete="current-password" style="width:100%;margin:8px 0" placeholder="Password"><p class="tiny" id="re-msg"></p><button class="btn primary wide" id="re-go">Sign in</button>');
      var go2 = function () {
        api.login(S.p.studentId, $('#re-pw').value).then(function (x) {
          if (!x || !x.ok) { $('#re-msg').textContent = (x && x.error) || 'That did not work. Try again.'; return; }
          reauthOpen = false; $('#modal-slot').innerHTML = ''; toast('Signed in again. Saving now.'); sync(); api.flushReports();
        });
      };
      $('#re-go').addEventListener('click', go2);
      $('#re-pw').addEventListener('keydown', function (e) { if (e.key === 'Enter') go2(); });
      var mo = document.querySelector('#modal-slot .modal'); if (mo) mo.addEventListener('click', function () { reauthOpen = false; });
    }
  }
  var syncSoon = (function () { var t; return function () { clearTimeout(t); t = setTimeout(sync, 10000); }; })();
  api.onModeChange = function () {};
  api.onRetry = sync;   /* handover item 1: api.js retries a failed save through sync(), so authCheck sees the reply */
  /* What the Spellbook Workshop (lab.js) and the story engine (story.js) may use from this console. */
  window.PCHost = {
    get p() { return S.p; },
    get assignments() { return openAssignments(); },
    sync: sync, syncSoon: syncSoon, toast: toast, modal: modal, esc: esc, tier: tier,
    celebrate: function (b, rest) { celebrate(b, rest); },
    paintHeader: function () { if (S.p) paintHeader(); },
    show: function (v) { show(v); },
    setReturn: function (v) { S.returnTo = v; if (v === 'story') S.trail = true; },
    /* 10 Nov 2026: a writing mission opens the Scriptorium already set for it */
    missionWriter: function (m) { missionWriter(m); },
    /* 10 Nov 2026: a room that finishes a mission (the Workshop on Save page) offers the next one */
    onward: function (msg) { var o = onwardInfo(); if (o) toastLink(msg || 'Mission done.', { label: 'Next: ' + o.label + ' →', go: goOnward }, 9000); },
    openSub: function (id) { openSub(id); },
    startCheck: function (levelId) { startCheck(levelId); },
    startAssignment: function (id) { startAssignment(id); },
    podInfo: function (topicId) { var t = E.Bank.topic(topicId), md = mdOf(topicId); return t ? { has: !!t.podcast, done: !!md.done, seconds: md.seconds || 0, code: t.code, name: t.name, video: !!t.video, watched: !!md.videoOpens } : null; },
    playVid: function (topicId) { playVideo(E.Bank.topic(topicId)); },
    togglePod: function (drop, topicId) { togglePodcast(drop, E.Bank.topic(topicId)); },
    /* The Spellbook Workshop's "Open in the Scriptorium": the cast report, loaded into a 20-minute guided write. */
    openWriter: function (promptId, text) { startWrite({ promptId: promptId, uiMode: 'low', minutes: 20, kind: 'practice', text: text || '' }); },
    /* 12 Nov 2026: a report at a named level. 'spellbook' (her own page in the boxes) is no longer a choice in the Scriptorium;
       it is reached from a template assignment and from here. */
    openWriterAt: function (promptId, uiMode) { startWrite({ promptId: promptId, uiMode: uiMode || 'low', minutes: 20, kind: 'practice' }); },
    /* A chapter mission that names a mode ("Design your TREND page") asks the Workshop to start there. */
    labMode: function (mode) { S.labMode = mode; try { window.LAB_START_MODE = mode; } catch (e) {} }
  };
  /* 30 Oct 2026: while the class server is not answering, try again after 15, 30, 60, then every
     120 s, not every 15 s: a busy server catches up instead of being sent more and more requests. */
  var backoff = { wait: 15000, next: 0 };
  setInterval(function () {
    if (!S.p) return;
    if (api.mode !== 'cloud') {
      if (Date.now() < backoff.next) return;
      backoff.next = Date.now() + backoff.wait; backoff.wait = Math.min(backoff.wait * 2, 120000);
      api.retryCloud();
    } else { backoff.wait = 15000; backoff.next = 0; }
    if (api.pendingCount()) sync();
    if (api.pendingReports && api.pendingReports()) api.flushReports().then(function (r) { authCheck(r); });
  }, 15000);

  /* =====================================================================
     LOGIN
     ===================================================================== */
  var mode = 'in', fastGroup = null;
  var groups = (typeof ROSTER_GROUPS !== 'undefined' && ROSTER_GROUPS) ? ROSTER_GROUPS.filter(function (g) { return g.students.length; }) : [];
  (function buildTabs() {
    var tabs = $('#login-tabs');
    groups.slice().reverse().forEach(function (g) {
      var b = document.createElement('button');
      b.className = 'tab'; b.id = 'tab-' + g.key; b.textContent = g.label; b.setAttribute('role', 'tab');
      b.addEventListener('click', function () { setMode('fast', g); });
      tabs.insertBefore(b, tabs.firstChild);
    });
  })();
  function fillRoster(g) {
    var sel = $('#f-pick');
    sel.innerHTML = '<option value="">Choose your name…</option>';
    /* Oct 2026 (WS-G roster): names stay in roster.js order, which is the class register order,
       so a student finds herself by her class number as well as her name. */
    var list = g.students.slice();
    var seen = {}; list.forEach(function (r) { seen[r.name] = (seen[r.name] || 0) + 1; });
    list.forEach(function (r) {
      var o = document.createElement('option');
      o.value = String(r.id).toLowerCase(); o.textContent = seen[r.name] > 1 ? r.name + '  ·  ' + r.id : r.name; o.dataset.name = r.name;
      sel.appendChild(o);
    });
  }
  function setMode(m, g) {
    mode = m; fastGroup = g || null;
    document.querySelectorAll('#login-tabs .tab').forEach(function (t) { t.classList.remove('on'); });
    if (m === 'fast') { $('#tab-' + g.key).classList.add('on'); fillRoster(g); }
    else $('#tab-' + m).classList.add('on');
    $('#wrap-pick').classList.toggle('hidden', m !== 'fast');
    $('#wrap-id').classList.toggle('hidden', m === 'fast');
    $('#wrap-name').classList.toggle('hidden', m !== 'new');
    $('#btn-go').textContent = m === 'in' ? 'Log in' : m === 'new' ? 'Create my account' : 'Go';
    $('#f-pw').setAttribute('autocomplete', m === 'in' ? 'current-password' : 'new-password');
    $('#login-tip').textContent = m === 'fast'
      ? 'Pick your name, then set a password the first time. After that it is the password you sign in with. Your teacher never sees it.'
      : 'Your ID and password are yours to choose. Your teacher can see your progress, never your password.';
    say('');
  }
  function say(text, bad) {
    var m = $('#login-msg');
    m.className = 'msg ' + (bad ? 'bad' : 'info') + (text ? '' : ' hidden');
    m.textContent = text;
  }
  $('#tab-in').addEventListener('click', function () { setMode('in'); });
  $('#tab-new').addEventListener('click', function () { setMode('new'); });
  if (groups.length) setMode('fast', groups[0]); else setMode('in');

  function go() {
    var pick = $('#f-pick'), fast = mode === 'fast';
    var id = fast ? pick.value : $('#f-id').value.trim().toLowerCase();
    var pw = $('#f-pw').value;
    var code = ''; /* 30 Oct 2026: the Class code field was removed from the sign-in screen */
    var name = fast ? (pick.selectedIndex > 0 ? pick.options[pick.selectedIndex].dataset.name : '') : $('#f-name').value.trim();
    if (fast && !id) return say('Find your name in the list first.', true);
    if (!id) return say('Enter a student ID.', true);
    if (!/^[a-z0-9._-]{3,24}$/.test(id)) return say('Use 3-24 letters, numbers, dots or dashes, with no spaces.', true);
    if (pw.length < 4) return say('Your password needs at least 4 characters.', true);
    if (mode === 'new' && !name) return say('Enter the name your teacher will see.', true);
    $('#btn-go').disabled = true;
    say(mode === 'new' ? 'Creating your account…' : 'Checking…');
    var slow = setTimeout(function () { say('Still working — the class server is waking up. This can take a few seconds.'); }, 4000);
    /* Oct 2026 (review): when a class server is set but does not answer, never fall back to a blank
       account on this device: that blank copy would later overwrite the real progress. */
    var wantCloud = api.intendsCloud ? api.intendsCloud() && api.mode === 'cloud' : false;
    function lostServer() { if (wantCloud && api.mode !== 'cloud') { clearTimeout(slow); $('#btn-go').disabled = false; api.retryCloud(); say('The class server did not answer. Wait a few seconds and press the button again.', true); return true; } return false; }
    function done(r) { clearTimeout(slow); $('#btn-go').disabled = false; var pr = r.progress || P.blank(id, name || id); if (fastGroup && !pr.cohort) pr.cohort = fastGroup.cohort; start(pr); }
    function failed(msg) { clearTimeout(slow); $('#btn-go').disabled = false; say(msg || 'Something went wrong. Try again.', true); }
    function crashed(e) { clearTimeout(slow); $('#btn-go').disabled = false; say('Could not reach the server: ' + e.message, true); }
    if (fast) {
      api.login(id, pw).then(function (r) {
        if (lostServer()) return;
        if (r && r.ok) return done(r);
        if (!(r && /No account/.test(r.error || ''))) return failed(r && r.error);
        api.register(id, pw, name, code).then(function (r2) { if (lostServer()) return; if (r2 && r2.ok) return done(r2); failed(r && r.error && !/No account/.test(r.error) ? r.error : (r2 && r2.error) || (r && r.error)); }).catch(crashed);
      }).catch(crashed);
      return;
    }
    var req = mode === 'new' ? api.register(id, pw, name, code) : api.login(id, pw);
    req.then(function (r) { if (lostServer()) return; if (!r || !r.ok) return failed(r && r.error); done(r); }).catch(crashed);
  }
  $('#btn-go').addEventListener('click', go);
  ['f-id', 'f-pw', 'f-name'].forEach(function (k) { $('#' + k).addEventListener('keydown', function (e) { if (e.key === 'Enter') go(); }); });
  $('#f-pick').addEventListener('change', function () { say(''); if (this.value) $('#f-pw').focus(); });

  /* =====================================================================
     START
     ===================================================================== */
  function start(progress) {
    S.p = progress;
    ['stats', 'review', 'badges', 'subs', 'checks', 'mocks', 'reports', 'modes'].forEach(function (k) {
      if (!S.p[k]) S.p[k] = (k === 'badges' || k === 'reports') ? [] : (k === 'stats' ? { seen: 0, correct: 0, byTag: {} } : {});
    });
    if (!S.p.tier) S.p.tier = 'B2';
    if (!S.p.cohort) { var rr = (typeof ROSTER !== 'undefined' ? ROSTER : []).filter(function (x) { return String(x.id).toLowerCase() === String(S.p.studentId).toLowerCase(); })[0]; if (rr) S.p.cohort = rr.cohort; }
    if (!S.p.media) S.p.media = {};
    if (ST) { ST.ensure(S.p); ST.init(window.PCHost); }
    var newDay = P.touchDay(S.p);
    $('#screen-login').classList.add('hidden');
    $('#screen-app').classList.remove('hidden');
    paintHeader();
    var want = String(location.hash || '').replace('#', '');
    /* 3 Dec 2026: #comparewords opens C1 Words on its COMPARE set (#trendwords keeps the saved set) */
    if (want === 'comparewords' && window.TrendWords) { if (window.TrendWords.setSet) window.TrendWords.setSet('compare'); want = 'trendwords'; }
    show(VIEWS.indexOf(want) >= 0 && want !== 'play' && want !== 'write' && want !== 'bootrun' && want !== 'story' && visibleViews().indexOf(want) >= 0 ? want : 'plan');
    api.startSession(S.p.studentId);
    api.reports(S.p.studentId).then(function (r) { if (r && r.ok && absorbMarks(r.reports)) { P.checkBadges(S.p); paintHeader(); syncSoon(); } });
    api.assignments('list').then(function (r) { S.assignments = (r && r.assignments) || []; takeUnlocks(); if ($('#view-plan') && !$('#view-plan').classList.contains('hidden')) paintPlan(); paintHeader(); });
    var earned = P.checkBadges(S.p);
    sync();
    if (newDay && S.p.streak > 1) toast('Day ' + S.p.streak + ' in a row. Your candles are still lit.');
    if (earned.length) S.celebrateTimer = setTimeout(function () { celebrate(earned[0]); }, 900);
  }
  /* Teacher unlocks ride in the assignments list as {kind:'unlock'} rows. */
  function takeUnlocks() { if (ST && S.p && ST.applyUnlocks(S.p, S.assignments)) syncSoon(); }
  function logout() {
    if (S.write && !confirm('You are in the middle of a report. Leaving now will lose it. Log out anyway?')) return;
    api.endSession(S.p.studentId, S.sessItems, S.sessCorrect);
    sync().then(function () { api.clearToken(); document.documentElement.removeAttribute('data-house'); location.reload(); });
  }
  $('#btn-out').addEventListener('click', logout);
  function flushOnExit() { if (!S.p) return; api.endSession(S.p.studentId, S.sessItems, S.sessCorrect); if (!api.flushBeacon(S.p)) sync(); }
  window.addEventListener('pagehide', flushOnExit);
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden' && S.p && api.pendingCount()) api.flushBeacon(S.p); });

  /* ----------------------------------------------------------- header UI */
  function paintHeader() {
    var p = S.p, r = P.rank(p), g = P.gateReadiness(p);
    var ready = Math.round((g.TA + g.CC + g.LR + g.GRA) / 4);
    var h = ST ? ST.house(p) : null;
    $('#hdr-name').textContent = p.displayName;
    $('#hdr-rank').textContent = r.name + (h ? ' of ' + h.name : '') + ' · ' + P.checksCleared(p) + '/' + E.Bank.coreLevels().length + ' classes · ' + TRACKS[tier()];
    /* WP29 (20 Oct 2026): the gauge is the share of class work passed until the examiners have marked a report;
       only then does it read as a verdict, blended from the released bands (Engine.gateReadiness). */
    var marked = (p.reports || []).some(function (r) { return r.bands; });
    var lbl = $('#hdr-ready-lbl'); if (lbl) lbl.textContent = marked ? "The examiners' verdict" : 'Classes passed';
    $('#hdr-ready').textContent = ready + '%';
    $('#hdr-bar').style.width = ready + '%';
    $('#hdr-streak').textContent = p.streak || 0;
    $('#hdr-xp').textContent = p.xp || 0;
    var due = P.dueReview(p).length;
    $('#nav-faults').textContent = due ? ' (' + due + ')' : '';
    var open = openAssignments().length;
    $('#nav-record').textContent = open ? ' •' : '';
    applyTabs();
  }
  /* Which rooms are on her map: the story engine decides (chapters reached,
     what her progress already earned, owl post, the Mending Room when it fills). */
  function visibleViews() {
    var v = ST && S.p ? ST.visibleViews(S.p, openAssignments()) : VIEWS;
    /* The Orrery opens with the Scriptorium (chapter 2) or the Workshop */
    if (window.Orrery && window.Orrery.mount && v.indexOf('orrery') < 0 && (v.indexOf('writer') >= 0 || v.indexOf('lab') >= 0)) v = v.concat(['orrery']);
    /* 1 Dec 2026: C1 Words (trend-words.js; was Trend Words, TREND | COMPARE since 3 Dec 2026) is on the map with the Orrery */
    if (window.TrendWords && v.indexOf('trendwords') < 0 && v.indexOf('orrery') >= 0) v = v.concat(['trendwords']);
    /* WS-C */ if (window.Tickets && v.indexOf('tickets') < 0) v = v.concat(['tickets']); /* the Tickets room is always on the map: codes arrive in class from L1 */ /* /WS-C */
    return v;
  }
  /* Phone bottom bar: the first PRIMARY rooms that are visible stay on the bar;
     the rest sit behind More. On wider screens every tab shows as before. */
  var PRIMARY = ['plan', 'map', 'writer', 'faults', 'record', 'bootcamp', 'template', 'lab'];
  /* WS-C */ PRIMARY.splice(1, 0, 'tickets'); /* on a phone the Tickets tab stays on the bar during class */ /* /WS-C */
  function applyTabs() {
    if (!S.p) return;
    var vis = visibleViews();
    var hasVideo = window.MEDIA && Object.keys(window.MEDIA).some(function (k) { return window.MEDIA[k] && window.MEDIA[k].video; });
    var hasPod = window.MEDIA && Object.keys(window.MEDIA).some(function (k) { return window.MEDIA[k] && window.MEDIA[k].podcast; });
    var nav = document.querySelector('.nav'), shown = [];
    nav.querySelectorAll('button[data-view]').forEach(function (b) {
      var v = b.dataset.view, hide = vis.indexOf(v) < 0 || (v === 'vids' && !hasVideo) || (v === 'pods' && !hasPod);
      b.classList.toggle('hidden', hide);
      if (!hide) shown.push(b);
    });
    var cur = (location.hash || '').replace('#', ''), curNav = NAV_OF[cur] || cur;
    var primary = PRIMARY.filter(function (v) { return shown.some(function (b) { return b.dataset.view === v; }); }).slice(0, shown.length > 5 ? 4 : 5);
    if (shown.length > 5 && primary.indexOf(curNav) < 0 && shown.some(function (b) { return b.dataset.view === curNav; })) primary[primary.length - 1] = curNav;
    shown.forEach(function (b) { b.classList.toggle('nav-overflow', shown.length > 5 && primary.indexOf(b.dataset.view) < 0); });
    var more = nav.querySelector('.nav-more');
    if (!more) {
      more = document.createElement('button'); more.className = 'nav-more'; more.type = 'button'; more.setAttribute('aria-expanded', 'false');
      more.addEventListener('click', function () { var open = nav.classList.toggle('open'); more.setAttribute('aria-expanded', String(open)); more.textContent = open ? 'Close' : 'More'; });
      nav.appendChild(more);
    }
    more.textContent = nav.classList.contains('open') ? 'Close' : 'More';
    more.classList.toggle('hidden', shown.length <= 5);
  }

  /* --------------------------------------------------------------- views */
  var VIEWS = ['plan', 'story', 'map', 'play', 'bootcamp', 'bootrun', 'writer', 'write', 'template', 'lab', 'models', 'vids', 'pods', 'faults', 'record', 'settings', 'live'];
  /* WS-C */ VIEWS.push('tickets'); /* the Tickets room (tickets.js): launch quizzes and exit tickets by code */ /* /WS-C */
  VIEWS.push('trendwords'); /* 1 Dec 2026: C1 Words (view id kept): TREND | COMPARE sets of 15 word cards with live app charts, Signal → word practice, podcast */
  VIEWS.push('orrery'); /* 27 Nov 2026: the Orrery (orrery.js): the 13 TREND variables as a program, Band 6/7/8, four guidance levels */
  var NAV_OF = { write: 'writer', play: 'map', bootrun: 'bootcamp', story: 'plan' };
  function show(v) {
    clearTimeout(S.celebrateTimer);
    if (v !== 'lab' && window.Lab) window.Lab.leave();
    if (v !== 'orrery' && window.Orrery && window.Orrery.leave) window.Orrery.leave();
    if (v !== 'trendwords' && window.TrendWords) window.TrendWords.leave();
    /* WS-C */ if (v !== 'tickets' && window.Tickets) window.Tickets.leave(); /* /WS-C */
    $('#modal-slot').innerHTML = '';
    stopAllAudio();
    lsayStop();
    VIEWS.forEach(function (x) { $('#view-' + x).classList.toggle('hidden', x !== v); });
    /* 19 Nov 2026 (T.Chris): while a report is open the header (name, progress, Merits) and the room menu are hidden */
    document.body.classList.toggle('writing', v === 'write');
    document.querySelectorAll('.nav button[data-view]').forEach(function (b) { b.classList.toggle('on', b.dataset.view === v || NAV_OF[v] === b.dataset.view); });
    var navEl = document.querySelector('.nav'); if (navEl && navEl.classList.contains('open')) { navEl.classList.remove('open'); var mb = navEl.querySelector('.nav-more'); if (mb) { mb.textContent = 'More'; mb.setAttribute('aria-expanded', 'false'); } }
    try { if (location.hash.replace('#', '') !== v) history.replaceState(null, '', '#' + v); } catch (e) {}
    if (ST && S.p) ST.markVisited(v);
    applyTabs();
    if (v === 'map') paintMap();
    if (v === 'story' && ST) ST.resume();
    if (v === 'plan') { paintPlan(); api.assignments('list').then(function (r) { var list = (r && r.assignments) || []; if (JSON.stringify(list) !== JSON.stringify(S.assignments)) { S.assignments = list; takeUnlocks(); if (!$('#view-plan').classList.contains('hidden')) { paintPlan(); paintHeader(); } } }); }
    if (v === 'writer') paintWriter();
    if (v === 'template') paintTemplate();
    if (v === 'lab' && window.Lab) window.Lab.mount($('#view-lab'), window.PCHost);
    if (v === 'orrery' && window.Orrery && window.Orrery.mount) window.Orrery.mount($('#view-orrery'), window.PCHost);
    if (v === 'trendwords' && window.TrendWords) window.TrendWords.mount($('#view-trendwords'), window.PCHost);
    if (v === 'models') paintModels();
    if (v === 'vids') paintVids();
    if (v === 'pods') paintPods();
    if (v === 'faults') paintFaults();
    if (v === 'record') paintRecord();
    if (v === 'settings') paintSettings();
    if (v === 'live') paintLive();
    /* WS-B */ else if (window.Assembly && window.Assembly.unmountLive) window.Assembly.unmountLive(); /* /WS-B */
    if (v === 'bootcamp') paintBootcamp();
    /* WS-C */ if (v === 'tickets' && window.Tickets) window.Tickets.mount($('#view-tickets'), window.PCHost); /* /WS-C */
    window.scrollTo({ top: 0 });
  }
  document.querySelectorAll('.nav button[data-view]').forEach(function (b) {
    b.addEventListener('click', function () {
      if (S.write && !confirm('Leave the report? Your text so far will be lost.')) return;
      if (S.write) { S.write.stop(); S.write = null; }
      if (S.boot && !confirm('Leave the duel? Points so far will be lost.')) return;
      /* WS-C */ if (window.Tickets && window.Tickets.running() && b.dataset.view !== 'tickets' && !confirm('Leave the ticket? It will not count as completed.')) return; /* /WS-C */
      if (window.Orrery && window.Orrery.running && window.Orrery.running() && b.dataset.view !== 'orrery' && !confirm('Leave the program? This run will not be saved.')) return;
      if (window.TrendWords && window.TrendWords.running() && b.dataset.view !== 'trendwords' && !confirm('Leave the practice? Your score so far will be lost.')) return;
      S.boot = null;
      S.returnTo = b.dataset.view === 'plan' ? 'plan' : 'map';
      S.trail = false; S.writerMission = null;
      show(b.dataset.view);
    });
  });

  /* =====================================================================
     THE MAP ROOM (story.js paints it; this console supplies the next step)
     ===================================================================== */
  function openAssignments() {
    var mine = (S.p.cohort || '');
    var done = {}; (S.p.reports || []).forEach(function (r) { if (r.assignmentId) done[r.assignmentId] = 1; });
    return (S.assignments || []).filter(function (a) {
      if (ST && ST.isUnlockRow(a)) return false;
      if (a.studentId && a.studentId !== S.p.studentId) return false;
      if (a.cohort && a.cohort !== 'all' && !a.studentId && a.cohort !== mine) return false;
      return !done[a.id];
    });
  }
  function nextAction(p) {
    var due = P.dueReview(p);
    if (due.length >= 5) return { kind: 'faults', kicker: 'The Mending Room', label: due.length + ' faults are waiting', sub: 'Mend them first. A question you get right twice leaves the room for good.', go: 'Mend →' };
    var open = openAssignments();
    if (open.length) return { kind: 'assign', kicker: 'Owl post', id: open[0].id, label: open[0].title || 'From T.Chris', sub: open[0].note || 'Set by T.Chris. It opens in the Scriptorium.', go: 'Open →' };
    for (var i = 0; i < C.TOPICS.length; i++) {
      var t = C.TOPICS[i], lv = t.levels[0];
      for (var j = 0; j < lv.subs.length; j++) {
        var s = lv.subs[j], rec = p.subs[s.id];
        if (!rec || rec.best < E.PASS_SUB) return { kind: 'sub', kicker: 'Next lesson', id: s.id, t: t, label: t.code + ' · ' + s.name, sub: t.name + ' — ' + (rec ? 'take it again to pass it' : 'not started'), go: 'Start →' };
      }
      var ck = p.checks[lv.check.id];
      if (!ck || ck.best < E.PASS_CHECK) return { kind: 'check', kicker: 'Next gate', id: lv.id, t: t, label: t.code + ' · the examiner\'s gate', sub: 'Pass the gate to finish ' + t.name + '.', go: 'Go →' };
    }
    return null;
  }
  /* The one next step for the Map Room: faults and owl post first, then the
     current chapter's next mission, then anything the old plan still finds. */
  function nextStep(p) {
    var due = P.dueReview(p);
    if (due.length >= 5 || openAssignments().length) return nextAction(p);
    var nm = ST ? ST.nextMission(p) : null;
    if (nm && nm.mission) {
      var m = nm.mission, i = m._info;
      var kick = { sub: 'Next lesson', check: 'Next gate', view: 'Next room', writing: 'In the Scriptorium', event: 'Chapter ' + nm.chapter.n }[m.kind] || 'Next';
      return { kind: 'mission', chapter: nm.chapter, mission: m, kicker: kick, label: i.label, sub: i.sub, go: m.kind === 'sub' ? 'Start →' : 'Open →' };
    }
    if (nm && nm.gate) return { kind: 'gate', chapter: nm.chapter, kicker: 'Chapter ' + nm.chapter.n, label: 'Pass the gate', sub: nm.chapter.gate.intro || '', go: 'Go →' };
    /* When only the 7.5 mark is missing, or every chapter is done, the path continues as
       one timed examination a week (Bangkok week, Monday to Sunday) on a chart not yet written. */
    if (!nm || (nm.gateItem && nm.gateItem.id === 'best-band')) {
      var wk = weeklyExam(p);
      if (wk) return wk;
    }
    if (nm && nm.gateItem) return { kind: 'gateitem', chapter: nm.chapter, item: nm.gateItem, kicker: 'Still needed for chapter ' + nm.chapter.n, label: nm.gateItem.label, sub: nm.gateItem.note || nm.gateItem.detail || '', go: 'Open →' };
    return nextAction(p);
  }
  function weekKey(iso) { var d = new Date(iso + 'T00:00:00Z'), day = (d.getUTCDay() + 6) % 7; d.setUTCDate(d.getUTCDate() - day); return d.toISOString().slice(0, 10); }
  function weeklyExam(p) {
    var thisWeek = weekKey(E.today()), sent = (p.reports || []).filter(function (r) { return r.ts && weekKey(String(r.ts).slice(0, 10)) === thisWeek; }).length;
    var written = {}; (p.reports || []).forEach(function (r) { written[r.promptId] = 1; });
    var pool = C.PROMPTS.filter(function (pr) { return !written[pr.id]; });
    if (!pool.length) pool = C.PROMPTS.slice();
    var pick = pool[Math.floor(((p.studentId || '').length + Number(thisWeek.replace(/-/g, ''))) % pool.length)];
    if (sent >= 1) return { kind: 'weekdone', kicker: 'The Examination Hall', label: 'This week\'s examination is sent', sub: 'One timed report a week keeps the spellbook sharp. The next one opens on Monday; the Mending Room and the elective classes are open meanwhile.', go: 'Mending Room →' };
    return { kind: 'weekexam', promptId: pick.id, kicker: 'The Examination Hall', label: 'This week\'s examination: ' + (pick.title || typeName(pick.type)), sub: 'Twenty minutes, a blank page and the clock, on a chart you have not written about. Then send it to the examiners.', go: 'Sit it →' };
  }
  function goNext(next) {
    if (!next) return;
    if (next.kind === 'weekexam') { startWrite({ promptId: next.promptId, uiMode: 'exam', minutes: 20, kind: 'weekly' }); return; }
    if (next.kind === 'weekdone') { show('faults'); return; }
    if (next.kind === 'sub') { S.returnTo = 'plan'; openSub(next.id); }
    else if (next.kind === 'check') { S.returnTo = 'plan'; startCheck(next.id); }
    else if (next.kind === 'faults') show('faults');
    else if (next.kind === 'assign') startAssignment(next.id);
    else if (next.kind === 'mission' || next.kind === 'gate') ST.open(next.chapter.n, next.kind === 'gate' ? 'ending' : undefined);
    else if (next.kind === 'gateitem') {
      var it = next.item;
      if (it.kind === 'check') { S.returnTo = 'plan'; var lv = E.Bank.level(it.id); if (lv && P.checkUnlocked(S.p, lv)) startCheck(it.id); else ST.open(next.chapter.n, 'chapter'); }
      else if (it.id === 'lab-design') { window.PCHost.labMode(it.mode || null); show('lab'); }
      else if (it.id === 'report-sent' || it.id === 'essay-sent' || it.id === 'best-band') show('writer');
      else if (it.id === 'faults-under-5') show('faults');
      else ST.open(next.chapter.n, 'chapter');
    }
  }
  /* Oct 2026: partner apps and the band ladder (data in partners.js). */
  /* The student's five most frequent fault families (names), for the Landing Check. */
  function topFaultTags() {
    var count = {}; Object.keys((S.p && S.p.review) || {}).forEach(function (id) { var it = E.Bank.item(id); if (it && it.tag) count[it.tag] = (count[it.tag] || 0) + 1; });
    return Object.keys(count).sort(function (a, b) { return count[b] - count[a]; }).slice(0, 5).map(function (t) { return (C.REMEDIATION[t] || {}).name || t; });
  }
  function myShare() { try { var v = Number(localStorage.getItem('cc.share.' + S.p.studentId)); return v ? v / 100 : null; } catch (e) { return null; } }
  function partnerLink(tag) {
    var ps = C.partnerFor ? C.partnerFor(tag) : [];
    if (!ps.length) return '';
    return ' <a class="tiny" href="' + esc(ps[0].url) + '" target="_blank" rel="noopener" title="' + esc(ps[0].use) + '">· practise in ' + esc(ps[0].name) + ' ↗</a>';
  }
  function ladderCard(p) {
    if (!C.LADDER) return '';
    var best = p.bestBand || 0, target = tier() === 'C1' ? 7.5 : tier() === 'B1' ? 6 : 7;
    var rows = C.LADDER.map(function (r) {
      var b = parseFloat(String(r.band).split('–')[0]), goal = b === target;
      var apps = (r.apps || []).map(function (id) { var a = C.partner(id); return a ? '<a href="' + esc(a.url) + '" target="_blank" rel="noopener">' + esc(a.name) + ' ↗</a>' : ''; }).filter(Boolean).join(' · ');
      return '<tr' + (goal ? ' style="background:rgba(200,160,60,.12)"' : '') + '><td style="white-space:nowrap;vertical-align:top;padding:8px 10px 8px 4px;border-top:1px solid var(--line)"><b>Band ' + esc(r.band) + '</b><br><span class="pill">' + esc(r.cefr) + '</span>' + (goal ? '<br><span class="pill gold">your track</span>' : '') + '</td>' +
        '<td style="vertical-align:top;padding:8px 4px 8px 0;border-top:1px solid var(--line)"><span>' + esc(r.gate) + '</span><br><span class="tiny"><b>Language:</b> ' + esc(r.lang) + (apps ? ' · ' + apps : '') + '</span></td></tr>';
    }).join('');
    return '<div class="card" style="padding:14px 16px;margin-bottom:16px"><div class="sect-h" style="margin-bottom:6px"><div><h2 style="font-size:1.05rem">Your band ladder</h2><p>Each step with the CEFR level IELTS aligns it with: Bands 4–5 around B1, 5.5–6.5 around B2, 7–8 around C1. ' + (best ? 'Your best marked report so far: Band ' + esc(best) + '. ' : '') + 'Your spellbook gives you the four paragraphs; the gate and the language line are what move you up a step.</p></div></div>' +
      '<div style="overflow-x:auto"><table style="width:100%;border-collapse:collapse;font-size:.9rem">' + rows + '</table></div></div>';
  }
  function partnersCard() {
    if (!C.PARTNERS) return '';
    return '<div class="card" style="padding:14px 16px;margin-bottom:16px"><div class="sect-h" style="margin-bottom:6px"><div><h2 style="font-size:1.05rem">Elective classes</h2><p>Grammar and vocabulary are taught in the elective classes outside the castle. The Mending Room points to the right one when a fault keeps coming back.</p></div></div>' +
      '<div style="display:flex;flex-direction:column;gap:8px">' + C.PARTNERS.map(function (a) {
        return '<a class="pcard" style="text-decoration:none" href="' + esc(a.url) + '" target="_blank" rel="noopener"><span class="pcard-t">' + esc(a.name) + ' ↗</span><span class="pcard-m"><span class="pill gold">' + esc(a.topic) + '</span><span class="pill">' + esc(a.format) + '</span></span><span class="pcard-r">' + esc(a.use) + '</span></a>';
      }).join('') + '</div></div>';
  }
  function paintPlan() {
    var p = S.p, next = nextStep(p);
    if (ST && window.STORY) {
      ST.paintMap($('#view-plan'), { next: next, assignments: openAssignments(), ladderHtml: ladderCard(p), electivesHtml: partnersCard(), onResume: goNext });
      /* WS-J */ wingMapRoom($('#view-plan')); /* /WS-J */
      wireMedia($('#view-plan'));
      return;
    }
    /* No story content loaded: a plain list of the fifteen classes. */
    var html = '';
    if (next) html += '<button class="resume" id="resume"><span class="resume-t"><span class="kicker">' + esc(next.kicker || 'Next') + '</span><span class="resume-n">' + esc(next.label) + '</span><span class="resume-s">' + esc(next.sub || '') + '</span></span><span class="resume-go">' + esc(next.go || 'Go →') + '</span></button>';
    html += ladderCard(p);
    html += '<div class="sect-h"><div><h2>Fifteen classes</h2><p>' + esc(P.rank(p).note) + '</p></div><span class="pill on">' + P.checksCleared(p) + ' of ' + E.Bank.coreLevels().length + ' passed</span></div>';
    html += '<div class="plan-grid">';
    C.TOPICS.forEach(function (t) {
      var lv = t.levels[0], tp = P.topicPct(p, t), ck = p.checks[lv.check.id], green = ck && ck.best >= E.PASS_CHECK;
      html += '<div class="step' + (green ? ' done' : '') + '"><div class="step-h"><span class="step-n">' + t.n + '</span><span class="step-t"><span class="step-name">' + esc(t.name) + '</span><span class="step-s">' + esc(t.blurb) + '</span></span><span class="step-pct' + (green ? ' good' : '') + '">' + tp + '%</span></div>' +
        '<div class="step-b"><div class="ckgroup">' + mediaDrop('plan-' + t.id) + '<div class="ckgrid">' + ckMedia(t, 'plan-' + t.id) + '<div class="ckstack">' + lv.subs.map(function (s) {
          var rec = p.subs[s.id], done = rec && rec.best >= E.PASS_SUB;
          return '<button class="ckrow' + (done ? ' done' : '') + '" data-sub="' + s.id + '"><span class="ck-box">' + (done ? '✓' : '') + '</span><span class="ck-txt"><span class="ck-name">' + esc(s.name) + '</span><span class="ck-sub">' + esc(s.cefr) + ' · ' + s.items.length + ' questions' + (rec ? ' · best ' + pct(rec.best) + '%' : '') + '</span></span><span class="ck-go">' + (done ? 'again' : 'open') + ' →</span></button>';
        }).join('') +
        '<button class="ckrow' + (green ? ' done' : '') + '" data-check="' + lv.id + '"' + (P.checkUnlocked(p, lv) ? '' : ' disabled') + '><span class="ck-box">' + (green ? '✓' : '') + '</span><span class="ck-txt"><span class="ck-name">The examiner\'s gate</span><span class="ck-sub">' + (P.checkUnlocked(p, lv) ? lv.check.items.length + ' questions · pass at 75%' : 'pass the three lessons first') + (ck ? ' · best ' + pct(ck.best) + '%' : '') + '</span></span><span class="ck-go">go →</span></button>' +
        '</div></div></div>' +
        '</div></div>';
    });
    html += '</div>';
    $('#view-plan').innerHTML = html;
    var res = $('#resume');
    if (res) res.addEventListener('click', function () { goNext(next); });
    $('#view-plan').querySelectorAll('[data-sub]').forEach(function (b) { b.addEventListener('click', function () { S.returnTo = 'plan'; openSub(b.dataset.sub); }); });
    $('#view-plan').querySelectorAll('[data-check]').forEach(function (b) { b.addEventListener('click', function () { S.returnTo = 'plan'; startCheck(b.dataset.check); }); });
    wireMedia($('#view-plan'));
  }

  /* =====================================================================
     ONWARD (10 Nov 2026): every result screen offers the next step, so a
     student does not walk back to the chapter page to find it.
     S.trail is true while she is following chapter missions (set when a
     mission is launched, cleared when she picks a room from the tabs).
     ===================================================================== */
  function onTrail() { return !!(ST && ST.onward && (S.trail || S.returnTo === 'story' || S.returnTo === 'plan')); }
  function onwardInfo() { return onTrail() ? ST.onward(S.p) : null; }
  function goOnward() { S.run = null; S.boot = null; S.writerMission = null; S.returnTo = 'story'; S.trail = true; ST.goOnward(); }
  function onwardBtn(o, plain) { return o ? '<button class="btn' + (plain ? '' : ' primary') + '" id="r-next">Next: ' + esc(o.label) + ' →</button>' : ''; }
  function wireOnward() { var b = $('#r-next'); if (b) b.addEventListener('click', goOnward); }
  /* From the Classes tab: the next lesson of the same class that is not passed, then its gate. */
  function classNext(topicId, afterSubId) {
    var t = E.Bank.topic(topicId); if (!t) return null;
    var lv = t.levels[0], subs = lv.subs, from = 0, i;
    for (i = 0; i < subs.length; i++) if (subs[i].id === afterSubId) from = i + 1;
    for (i = from; i < subs.length; i++) { var rec = S.p.subs[subs[i].id]; if (!rec || rec.best < E.PASS_SUB) return { sub: subs[i].id, label: subs[i].name }; }
    if (P.checkUnlocked(S.p, lv) && !gatePassed(lv.check.id)) return { check: lv.id, label: 'The examiner\'s gate' };
    return null;
  }
  /* The chart a mission or a room suggests: her mode, not yet used, nearest her track's level. */
  function suggestPrompt(mode, used) {
    var pref = { B1: ['A2', 'B1', 'B2', 'C1'], B2: ['B1', 'B2', 'A2', 'C1'], C1: ['B2', 'C1', 'B1', 'A2'] }[tier()];
    var pool = C.PROMPTS.filter(function (pr) { return (!mode || pr.mode === mode) && !used[pr.id]; });
    if (!pool.length) pool = C.PROMPTS.filter(function (pr) { return !mode || pr.mode === mode; });
    pool = pool.slice().sort(function (a, b) { return (pref.indexOf(a.level) - pref.indexOf(b.level)) || a.title.localeCompare(b.title); });
    return pool[0] || null;
  }
  function missionWriter(m) {
    S.writerMission = m; S.trail = true;
    S.filters.mode = m.mode || 'all'; S.filters.type = 'all'; S.filters.level = 'all';
    if (!m.mock && S.uiMode === 'exam') S.uiMode = 'low';   /* 12 Nov 2026: a mission keeps the guidance level she chose; only Exam steps down to Low */
    show('writer');
  }

  /* =====================================================================
     MODULES
     ===================================================================== */
  function paintMap() {
    var p = S.p, next = nextAction(p);
    if (!S.mapPainted) { S.mapPainted = true; if (S.sysOpen === null && next && next.t) S.sysOpen = next.t.id; }
    var html = '<div class="sect-h"><div><h2>Classes</h2><p>Three lessons and an examiner\'s gate each. Every class is open from day one; the gate waits for its three lessons.</p></div></div>';
    html += '<div class="modes">' + Object.keys(C.MODES).map(function (k) { return '<span class="modechip' + ((p.modes || {})[k] ? ' on' : '') + '" title="' + esc(C.MODES[k].q + ' ' + C.MODES[k].kit) + '">' + k + ((p.modes || {})[k] ? ' ✓' : '') + '</span>'; }).join('') + '</div>';
    html += '<div class="systems">';
    /* WS-J */ var wingShown = false; /* /WS-J */
    C.TOPICS.forEach(function (t) {
      var lv = t.levels[0], tp = P.topicPct(p, t), ck = p.checks[lv.check.id], green = ck && ck.best >= E.PASS_CHECK, open = S.sysOpen === t.id;
      /* WS-J */ if (!wingShown && window.Companion && window.Companion.isCompanion(t.id)) { wingShown = true; html += '</div>' + wingHeadHtml() + '<div class="systems">'; } /* /WS-J */
      html += '<div class="sys' + (green ? ' done' : '') + (open ? ' exp' : '') + '"><button class="sys-head" data-sys="' + t.id + '">' + E.artBand(t.art, 'sys-art') +
        '<span class="sys-meta"><span class="sys-line1"><span class="sys-code">' + esc(t.code) + '</span><span class="sys-name">' + esc(t.name) + '</span><span class="pill">' + esc(t.cefr) + '</span>' + (green ? '<span class="pill good">Passed</span>' : '') + '</span>' +
        '<span class="sys-blurb">' + esc(t.blurb) + '</span><span class="sys-prog"><span class="bar-line"><span style="width:' + tp + '%"></span></span><span class="sys-pct">' + tp + '%</span></span></span><span class="caret">›</span></button>';
      html += resStrip(t);
      if (open) {
        html += '<div class="sys-body">' + podRow(t, 'row-' + t.id, 'mrow') + lv.subs.map(function (s) {
          var rec = p.subs[s.id], done = rec && rec.best >= E.PASS_SUB;
          return '<button class="mrow' + (done ? ' done' : '') + '" data-sub="' + s.id + '"><span class="mrow-tick"></span><span class="mrow-txt"><span class="mrow-name">' + esc(s.name) + '</span><span class="mrow-sub">' + esc(s.cefr) + ' · ' + s.items.length + ' questions</span></span><span class="mrow-score">' + (rec ? pct(rec.best) + '%' : '') + '</span></button>';
        }).join('');
        var cu = P.checkUnlocked(p, lv);
        html += '<button class="mrow check' + (green ? ' done' : '') + '" data-check="' + lv.id + '"' + (cu ? '' : ' disabled') + '><span class="mrow-tick"></span><span class="mrow-txt"><span class="mrow-name">The examiner\'s gate</span><span class="mrow-sub">' + (cu ? lv.check.items.length + ' questions · pass at 75%' : 'Pass all three lessons to open the gate') + '</span></span><span class="mrow-score">' + (ck ? pct(ck.best) + '%' : '') + '</span></button></div>';
      }
      html += '</div>';
    });
    html += '</div>';
    $('#view-map').innerHTML = html;
    $('#view-map').querySelectorAll('[data-sys]').forEach(function (b) { b.addEventListener('click', function () { S.sysOpen = S.sysOpen === b.dataset.sys ? null : b.dataset.sys; paintMap(); }); });
    $('#view-map').querySelectorAll('[data-sub]').forEach(function (b) { b.addEventListener('click', function () { S.returnTo = 'map'; openSub(b.dataset.sub); }); });
    $('#view-map').querySelectorAll('[data-check]').forEach(function (b) { b.addEventListener('click', function () { S.returnTo = 'map'; startCheck(b.dataset.check); }); });
    wireMedia($('#view-map'));
  }

  /* =====================================================================
     MODULE MEDIA — the podcast and the video for each module (media.js).
     The same players are mounted in four places: the class header on the
     Classes screen, each class card on the plain plan, each class group in
     the Mending Room, and the Memory Basin / Castle Wireless tabs. Listening is tracked on
     the progress object (p.media[moduleId]) wherever it happens, so the
     Staff Room sees who has heard what.
     ===================================================================== */
  function mediaRec(topicId) {
    if (!S.p.media) S.p.media = {};
    return S.p.media[topicId] || (S.p.media[topicId] = { plays: 0, seconds: 0, done: false });
  }
  function mdOf(topicId) { return (S.p.media || {})[topicId] || {}; }
  function ytId(url) {
    var m = String(url || '').match(/(?:youtu\.be\/|[?&]v=|\/embed\/|\/shorts\/|\/live\/)([A-Za-z0-9_-]{6,})/);
    return m ? m[1] : '';
  }
  function stopAllAudio() { document.querySelectorAll('audio').forEach(function (a) { try { a.pause(); } catch (e) {} }); }
  function mediaDrop(key) { return '<div class="res-drop" id="drop-' + key + '"></div>'; }

  /* The podcast row that sits before a class's lessons (Classes list). */
  function podRow(t, key, cls) {
    if (!t.podcast) return '';
    var md = mdOf(t.id);
    return '<div class="podpair"><button class="' + cls + ' podrow-btn' + (md.done ? ' done' : '') + '" data-pod="' + t.id + '" data-drop="' + key + '"><span class="mrow-tick"></span><span class="mrow-txt"><span class="mrow-name">Podcast: ' + esc(t.name) + '</span><span class="mrow-sub">Castle Wireless · listen before the lessons' + (md.done ? ' · listened' : md.seconds ? ' · ' + Math.round(md.seconds / 60) + ' min in' : '') + '</span></span><span class="mrow-score">' + (md.done ? '✓' : '♪') + '</span></button>' + vidBtn(t) + '</div>' + mediaDrop(key);
  }
  /* The Video button that sits in the same row as a podcast row (Classes, chapter missions). */
  function vidBtn(t) {
    if (!t.video) return '';
    var md = mdOf(t.id);
    return '<button class="vidbtn' + (md.videoOpens ? ' done' : '') + '" type="button" data-vid="' + t.id + '" title="' + esc(t.name) + ' — in the Memory Basin"><span class="res-i">▶</span><span>Video</span></button>';
  }
  /* The pill strip under a class header on the Classes screen. */
  function resStrip(t) {
    var md = mdOf(t.id), lv = t.levels[0];
    var doneSubs = P.subsDone ? P.subsDone(S.p, lv) : lv.subs.filter(function (sb) { var r = S.p.subs[sb.id]; return r && r.best >= E.PASS_SUB; }).length;
    var h = '<div class="sys-res">';
    if (t.podcast) h += '<button class="res' + (md.done ? ' done' : '') + '" data-pod="' + t.id + '" data-drop="map-' + t.id + '"><span class="res-i">' + (md.done ? '✓' : '♪') + '</span>Podcast' +
      (!md.done && md.seconds ? '<span class="res-x">' + Math.round(md.seconds / 60) + 'm in</span>' : '') + '</button>';
    if (t.video) h += '<button class="res' + (md.videoOpens ? ' done' : '') + '" data-vid="' + t.id + '"><span class="res-i">▶</span>Video</button>';
    h += '<button class="res go' + (doneSubs === lv.subs.length ? ' done' : '') + '" data-sysopen="' + t.id + '"><span class="res-i">' + (doneSubs === lv.subs.length ? '✓' : '▤') + '</span>Lessons<span class="res-x">' + doneSubs + ' of ' + lv.subs.length + '</span></button>';
    return h + mediaDrop('map-' + t.id) + '</div>';
  }
  /* The tall buttons beside a checklist group (plain plan, Mending Room). */
  function ckMedia(t, key) {
    if (!t.podcast && !t.video) return '';
    var md = mdOf(t.id), h = '<div class="ckmedia">';
    if (t.podcast) h += '<button class="ckpod' + (md.done ? ' done' : '') + '" data-pod="' + t.id + '" data-drop="' + key + '" title="' + esc(t.name) + ' — on the wireless"><span class="res-i">' + (md.done ? '✓' : '♪') + '</span><span class="ckpod-l">Podcast</span></button>';
    if (t.video) h += '<button class="ckpod' + (md.videoOpens ? ' done' : '') + '" data-vid="' + t.id + '" title="' + esc(t.name) + ' — in the Memory Basin"><span class="res-i">▶</span><span class="ckpod-l">Video</span></button>';
    return h + '</div>';
  }
  /* WS-J · The Grammar Wing — three companion classes (Modules 15–17) imported from
     T.Chris's grammar apps (companion-engine.js). A header on the Classes screen, a
     card in the Map Room after the examiners' gate list, and the source apps' extra
     lesson tabs (ภาษาไทย · the exam trap · an analogy) on a lesson page. */
  function wingHeadHtml() {
    var CM = window.Companion ? window.Companion.MODULES : {};
    return '<div class="wing-head" id="grammar-wing"><h3>The Grammar Wing</h3><p>Three companion classes on the grammar every report runs on: comparing, tense by the dates, and active or passive. They count as classes, and the story opens them as missions in chapters 4, 5 and 6.</p>' +
      '<div class="wing-src">' + Object.keys(CM).map(function (k) { return '<span>' + esc(CM[k].app) + ' → ' + esc(k.replace('m', 'Module ')) + '</span>'; }).join('') + '</div></div>';
  }
  function wingMapRoom(root) {
    if (!root || !window.Companion) return;
    var p = S.p, mods = window.Companion.modules(); if (!mods.length) return;
    var card = document.createElement('div'); card.className = 'card wing-card'; card.id = 'wing-maproom';
    card.innerHTML = '<p class="kicker">The Grammar Wing</p><h3>Companion classes</h3><p class="tiny">Comparing · Tense by the Dates · Active or Passive. The story sets them as missions; you can also open them here.</p><div class="wing-rows">' +
      mods.map(function (t) {
        var lv = t.levels[0], tp = P.topicPct(p, t), ck = p.checks[lv.check.id], green = ck && ck.best >= E.PASS_CHECK;
        return '<button class="wing-row" type="button" data-wing-sys="' + t.id + '"><span><b>' + esc(t.code) + ' · ' + esc(t.name) + '</b><br><small>' + esc(t.cefr) + (green ? ' · passed' : '') + '</small></span><span class="bar-line"><span style="width:' + tp + '%"></span></span><span class="ck-go">open →</span></button>';
      }).join('') + '</div>';
    var ex = root.querySelector('.examiners');
    if (ex && ex.parentNode) ex.parentNode.insertBefore(card, ex.nextSibling); else root.appendChild(card);
    card.querySelectorAll('[data-wing-sys]').forEach(function (b) { b.addEventListener('click', function () { S.sysOpen = b.dataset.wingSys; show('map'); paintMap(); var h = document.getElementById('grammar-wing'); if (h) h.scrollIntoView({ behavior: 'smooth', block: 'start' }); }); });
  }
  function wingLessonExtras(s, t) {
    var th = s.theory || {}; if (!th.thai && !th.trap && !th.analogy && !(t && t.source)) return '';
    var html = '<div class="cmp-tabs">';
    if (th.thai) html += '<details><summary>ภาษาไทย</summary><div class="cmp-body thai">' + String(th.thai).split(/\n\s*\n/).map(function (x) { return '<p>' + esc(x) + '</p>'; }).join('') + '</div></details>';
    if (th.trap) html += '<details><summary>The exam trap</summary><div class="cmp-body"><p>' + th.trap + '</p></div></details>';
    if (th.analogy) html += '<details><summary>An analogy' + (th.analogy.title ? ': ' + esc(th.analogy.title) : '') + '</summary><div class="cmp-body"><p>' + th.analogy.text + '</p></div></details>';
    if (t && t.source) html += '<p class="tiny">From T.Chris\'s <b>' + esc(t.source.app) + '</b> app, re-set for Task 1.</p>';
    return html + '</div>';
  }
  /* /WS-J */

  function wireMedia(root) {
    if (!root) return;
    root.querySelectorAll('[data-pod]').forEach(function (b) {
      b.addEventListener('click', function (ev) { ev.stopPropagation(); togglePodcast($('#drop-' + b.dataset.drop), E.Bank.topic(b.dataset.pod)); });
    });
    root.querySelectorAll('[data-vid]').forEach(function (b) {
      b.addEventListener('click', function (ev) { ev.stopPropagation(); playVideo(E.Bank.topic(b.dataset.vid)); });
    });
    root.querySelectorAll('[data-sysopen]').forEach(function (b) {
      b.addEventListener('click', function (ev) {
        ev.stopPropagation();
        S.sysOpen = S.sysOpen === b.dataset.sysopen ? null : b.dataset.sysopen;
        paintMap();
      });
    });
  }

  /* The listening bookkeeping, shared by every player in the app. */
  function wirePodAudio(a, topicId, onMissing) {
    var mark = 0, r = mdOf(topicId);
    function rec() { r = mediaRec(topicId); return r; }
    a.addEventListener('error', function () { a.style.display = 'none'; if (onMissing) onMissing(); });
    if (r.seconds && !r.done) {
      a.addEventListener('loadedmetadata', function () {
        if (r.seconds < a.duration - 5) { a.currentTime = r.seconds; mark = r.seconds; }
      });
    }
    a.addEventListener('play', function () {
      document.querySelectorAll('audio').forEach(function (o) { if (o !== a) o.pause(); });
      rec(); r.plays = (r.plays || 0) + 1; r.last = new Date().toISOString(); syncSoon();
    });
    a.addEventListener('seeked', function () { mark = a.currentTime; });
    a.addEventListener('pause', syncSoon);
    a.addEventListener('timeupdate', function () {
      if (a.currentTime - mark < 10) return;
      rec(); r.seconds = Math.round((r.seconds || 0) + (a.currentTime - mark));
      mark = a.currentTime;
    });
    a.addEventListener('ended', function () { rec(); r.done = true; r.seconds = Math.round(a.duration || r.seconds || 0); sync(); });
  }

  /* The inline player, toggled open under whichever button asked for it. */
  function togglePodcast(drop, t) {
    if (!drop || !t || !t.podcast) return;
    if (drop.dataset.open === 'pod') { stopAllAudio(); drop.dataset.open = ''; drop.innerHTML = ''; return; }
    var r = mdOf(t.id);
    drop.dataset.open = 'pod';
    drop.innerHTML = '<div class="pod"><div class="pod-t">' +
      '<span class="pod-n">' + esc(t.code) + ' · ' + esc(t.name) + ' — on the wireless</span>' +
      '<span class="pod-s">' + (r.done ? 'You have listened to this one' : r.seconds ? 'Picking up ' + Math.round(r.seconds / 60) + ' min in' : 'Listen before the questions') + '</span></div>' +
      '<audio class="pod-a" controls preload="none" src="' + esc(t.podcast) + '"></audio></div>';
    var a = drop.querySelector('audio');
    wirePodAudio(a, t.id, function () { drop.querySelector('.pod-s').textContent = 'This episode has not been uploaded yet'; });
    a.addEventListener('ended', function () { toast('Episode finished. Now try the lesson.'); });
    a.play().catch(function () {});
  }

  /* Opening a video is tracked the same way, whichever button started it. */
  function playVideo(t) {
    if (!t || !t.video) return;
    var r = mediaRec(t.id);
    r.videoOpens = (r.videoOpens || 0) + 1;
    r.last = new Date().toISOString();
    syncSoon();
    stopAllAudio();
    var id = ytId(t.video);
    modal('<p class="kicker">' + esc(t.code) + ' · video</p>' +
      '<h3 style="font-size:1.2rem">' + esc(t.name) + '</h3>' +
      (id ? '<div class="ytbox"><iframe src="https://www.youtube-nocookie.com/embed/' + esc(id) + '?rel=0&autoplay=1" ' +
        'title="' + esc(t.name) + '" frameborder="0" allowfullscreen ' +
        'allow="accelerometer; autoplay; encrypted-media; picture-in-picture"></iframe></div>' : '<p class="tiny">This video link could not be read.</p>') +
      '<a class="btn wide" href="' + esc(t.video) + '" target="_blank" rel="noopener">Open on YouTube</a>' +
      '<button class="btn ghost wide" data-close>Close</button>');
  }

  /* ------------------------------------------------------------ VIDEOS tab */
  function paintVids() {
    var withVideo = C.TOPICS.filter(function (t) { return t.video; });
    var html = '<div class="sect-h"><div><h2>Memory Basin</h2><p>' + (withVideo.length
      ? 'Watch a class explained. The memories play here, so there is no need to leave the castle.'
      : 'The class videos are on their way. Each one will appear here and on its class header as soon as it is added.') + '</p></div></div>';
    html += '<div class="vidlist">';
    withVideo.forEach(function (t) {
      var md = mdOf(t.id), id = ytId(t.video);
      html += '<div class="vidrow' + (md.videoOpens ? ' done' : '') + '"><h3><span>' + esc(t.code) + '</span>' + esc(t.name) + '</h3>' +
        (id ? '<div class="ytbox"><iframe loading="lazy" src="https://www.youtube-nocookie.com/embed/' + esc(id) + '?rel=0" title="' + esc(t.name) + '" frameborder="0" allowfullscreen allow="accelerometer; encrypted-media; picture-in-picture" data-vid-topic="' + t.id + '"></iframe></div>'
            : '<p class="vid-soon">This video link could not be read.</p>') + '</div>';
    });
    html += '</div>';
    $('#view-vids').innerHTML = html;
    /* An embedded player gives no play event across origins, so count the
       first time a student puts a finger or pointer on it. */
    $('#view-vids').querySelectorAll('iframe[data-vid-topic]').forEach(function (f) {
      var once = false;
      function mark() {
        if (once) return; once = true;
        var r = mediaRec(f.dataset.vidTopic);
        r.videoOpens = (r.videoOpens || 0) + 1; r.last = new Date().toISOString(); syncSoon();
      }
      f.addEventListener('mouseenter', mark);
      f.addEventListener('touchstart', mark, { passive: true });
    });
  }

  /* ---------------------------------------------------------- PODCASTS tab */
  function paintPods() {
    var html = '<div class="sect-h"><div><h2>Castle Wireless</h2><p>One episode for each class. Nothing to answer: put them on for the ride to school.</p></div>' +
      '<a class="btn sm" href="podcasts.html">Open without signing in</a></div>';
    html += '<div class="podlist">';
    C.TOPICS.forEach(function (t) {
      if (!t.podcast) return;
      var md = mdOf(t.id);
      html += '<div class="podrow' + (md.done ? ' done' : '') + '"><h3><span>' + esc(t.code) + (md.done ? ' · LISTENED ✓' : md.seconds ? ' · ' + Math.round(md.seconds / 60) + ' MIN IN' : '') + '</span>' + esc(t.name) + '</h3>' +
        '<audio class="pod-a" controls preload="none" data-pod-topic="' + t.id + '" src="' + esc(t.podcast) + '"></audio>' +
        '<p class="podrow-miss">This episode has not been uploaded yet.</p></div>';
    });
    html += '</div>';
    $('#view-pods').innerHTML = html;
    $('#view-pods').querySelectorAll('audio[data-pod-topic]').forEach(function (a) {
      wirePodAudio(a, a.dataset.podTopic, function () { var row = a.closest('.podrow'); if (row) row.classList.add('missing'); });
    });
  }

  /* ---------------------------------------------------- LESSON READ-ALOUD
     The Listen button on each lesson reads the name, the key sentence and the
     explanation at the level the student has chosen (A1–C1). Recorded audio
     comes from audio/lessons (tools/build-lesson-audio.py: Microsoft neural
     en-GB-SoniaNeural, the story's narration voice, one clip per lesson per
     level); a lesson edited since the last build falls back to the browser's
     voice, Sonia first if the device has her. lessonSpeech() must stay
     identical to the copy in that tool. */
  var LSAY = { audio: null, h: null };
  function lfnv(s) { var h = 0x811c9dc5; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return ('0000000' + h.toString(16)).slice(-8); }
  function plainSpeech(h) { return String(h || '').replace(/<s>[\s\S]*?<\/s>/g, '').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/→/g, ' to ').replace(/\s+/g, ' ').trim(); }
  /* Levelled explanations (lesson-levels.js, as in the Task 2 app): A1 · A2 · B1 · B2 versions of
     every lesson's key, explanation and example notes. C1 is the original full text in the topic
     files. The choice is kept on the profile (it follows the student to another device) and on
     this device. The old "Explain this more simply" switch maps to B1. */
  var LVLS = ['A1', 'A2', 'B1', 'B2', 'C1'];
  function explainLevel() {
    var v = S.p && S.p.explainLevel;
    if (!v) { try { v = localStorage.getItem('cc.explain.lvl'); } catch (e) {} }
    if (!v && S.simple) v = 'B1';
    return LVLS.indexOf(v) >= 0 ? v : 'C1';
  }
  function setExplainLevel(v) {
    if (LVLS.indexOf(v) < 0) return;
    if (S.p) S.p.explainLevel = v;
    try { localStorage.setItem('cc.explain.lvl', v); } catch (e) {}
    syncSoon();
  }
  function lessonText(s, lvl) {
    var L = (window.QM_LESSON_LEVELS || {})[s.id], x = lvl !== 'C1' && L && L[lvl];
    if (x && x.body && x.body.length) return { key: x.key || s.theory.key, body: x.body, gloss: x.examples || [], lvl: lvl };
    return { key: s.theory.key, body: s.theory.body, gloss: [], lvl: 'C1' };
  }
  function lvlBar(cur) {
    return '<div class="lvl-bar" role="group" aria-label="Choose the level of this explanation"><span class="lvl-lbl">Read it at my level:</span>' +
      LVLS.map(function (l) { return '<button type="button" class="lvl-btn' + (l === cur ? ' on' : '') + '" data-lvl="' + l + '" aria-pressed="' + (l === cur) + '"' + (l === 'C1' ? ' title="The full explanation"' : '') + '>' + l + '</button>'; }).join('') + '</div>';
  }
  /* Level notes may use <em> and <strong> only; everything else is escaped. */
  function glossHtml(t) { return esc(t).replace(/&lt;(\/?)(em|strong)&gt;/g, '<$1$2>'); }
  function paraHtml(x) { return /^\s*<p[\s>]/.test(x) ? x : '<p>' + x + '</p>'; }
  function lessonSpeech(s, lvl) { var t = lessonText(s, lvl); return [plainSpeech(s.name) + '.', plainSpeech(t.key)].concat(t.body.map(plainSpeech)).join('\n'); }
  function lsaySlow() { try { return localStorage.getItem('qm.lsay.slow') === '1'; } catch (e) { return false; } }
  function lsayStop() {
    if (LSAY.audio) { try { LSAY.audio.pause(); } catch (e) {} LSAY.audio = null; }
    try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (e) {}
    LSAY.h = null;
    document.querySelectorAll('.lsay').forEach(function (b) { b.classList.remove('playing'); b.querySelector('.lsay-ico').textContent = '▶'; b.querySelector('.lsay-lbl').textContent = 'Listen to this lesson'; });
  }
  function lsayPlay(btn, text) {
    var h = lfnv(text);
    if (LSAY.h === h) { lsayStop(); return; }
    lsayStop(); stopAllAudio();
    LSAY.h = h; btn.classList.add('playing'); btn.querySelector('.lsay-ico').textContent = '❚❚'; btn.querySelector('.lsay-lbl').textContent = 'Stop reading';
    var A = window.QM_LESSON_AUDIO, rate = lsaySlow() ? 0.85 : 1;
    function browserVoice() {
      try {
        var ss = window.speechSynthesis; if (!ss) { lsayStop(); toast('This browser cannot read aloud.'); return; }
        var u = new SpeechSynthesisUtterance(text.replace(/\n/g, ' ')); u.lang = 'en-GB'; u.rate = 0.95 * rate;
        var vs = ss.getVoices() || [], gb = vs.filter(function (x) { return /^en[-_]GB/i.test(x.lang); });
        var v = gb.filter(function (x) { return /sonia/i.test(x.name); })[0] || gb.filter(function (x) { return /female|libby|serena|kate|martha|stephanie/i.test(x.name); })[0] || gb[0]; if (v) u.voice = v;
        u.onend = function () { if (LSAY.h === h) lsayStop(); };
        ss.speak(u);
      } catch (e) { lsayStop(); }
    }
    if (A && A.files && A.files[h]) {
      var a = new Audio(A.base + h + '.mp3'); LSAY.audio = a; a.playbackRate = rate;
      a.addEventListener('ended', function () { if (LSAY.h === h) lsayStop(); });
      a.addEventListener('error', function () { if (LSAY.h === h && LSAY.audio === a) { LSAY.audio = null; browserVoice(); } });
      a.play().catch(function () { if (LSAY.h === h && LSAY.audio === a) { LSAY.audio = null; browserVoice(); } });
    } else browserVoice();
  }
  function lsayBar() {
    var slow = lsaySlow();
    return '<div class="lsay-bar"><button class="lsay" type="button" id="p-say" aria-label="Listen to this lesson read aloud"><span class="lsay-ico" aria-hidden="true">▶</span><span class="lsay-lbl">Listen to this lesson</span></button>' +
      '<button class="lsay-opt' + (slow ? ' on' : '') + '" type="button" id="p-say-slow" aria-pressed="' + slow + '">Slower</button></div>';
  }

  function openSub(subId) {
    lsayStop();
    var s = E.Bank.sub(subId), t = E.Bank.topic(s.topicId);
    var lvl = explainLevel(), tx = lessonText(s, lvl);
    var html = '<div class="play"><div class="play-top"><button class="btn ghost sm" id="p-back">← ' + homeLabel() + '</button><span style="flex:1"></span><span class="qcount">' + esc(t.code) + '</span></div>' +
      '<div class="card theory">' + E.artBand(t.art) + '<p class="kicker">' + esc(s.cefr) + ' · ' + esc(t.name) + '</p><h3>' + esc(s.name) + '</h3>' + lvlBar(tx.lvl) + lsayBar() + '<p class="key">' + tx.key + '</p>' +
      '<div class="prose" data-explain-level="' + tx.lvl + '">' + tx.body.map(paraHtml).join('') + '</div>';
    if (s.theory.examples && s.theory.examples.length) html += '<div class="exlist">' + s.theory.examples.map(function (x, i) { return '<div><div class="s">' + x.s + '</div><div class="g">' + (tx.gloss[i] ? glossHtml(tx.gloss[i]) : esc(x.g)) + '</div></div>'; }).join('') + '</div>';
    /* WS-J */ html += wingLessonExtras(s, t); /* /WS-J */
    html += '<button class="btn primary wide" id="p-start">Start the ' + s.items.length + ' questions →</button></div></div>';
    $('#view-play').innerHTML = html;
    show('play');
    $('#p-back').addEventListener('click', function () { lsayStop(); show(homeView()); });
    $('#view-play').querySelectorAll('[data-lvl]').forEach(function (b) { b.addEventListener('click', function () {
      var y = window.scrollY; setExplainLevel(b.dataset.lvl); openSub(subId); try { window.scrollTo(0, y); } catch (e) {}
      var nb = $('#view-play [data-lvl="' + b.dataset.lvl + '"]'); if (nb) nb.focus();
    }); });
    $('#p-start').addEventListener('click', function () { lsayStop(); startRun('module', s.items, { subId: subId, title: s.name }); });
    $('#p-say').addEventListener('click', function () { lsayPlay($('#p-say'), lessonSpeech(s, explainLevel())); });
    $('#p-say-slow').addEventListener('click', function () {
      var on = !lsaySlow(); try { localStorage.setItem('qm.lsay.slow', on ? '1' : '0'); } catch (e) {}
      this.classList.toggle('on', on); this.setAttribute('aria-pressed', on);
      if (LSAY.audio) LSAY.audio.playbackRate = on ? 0.85 : 1;
    });
  }

  /* =====================================================================
     PRACTICE RUNNER (inherited)
     ===================================================================== */
  function startRun(kind, items, meta) {
    S.run = { kind: kind, items: items.slice(), i: 0, results: [], subId: meta.subId, checkId: meta.checkId, title: meta.title, hintedAny: false, t0: 0, missedFirst: (meta.missedIds || []).length };
    /* WP25: a gate retry asks the questions she missed last time first; a first try is shuffled */
    if (kind === 'check') S.run.items = meta.missedIds && meta.missedIds.length ? E.Bank.gateRetryOrder(S.run.items, meta.missedIds) : E.shuffle(S.run.items);
    /* WP25: an examiner's gate keeps its key until the gate is passed (ported from the Task 2 app) */
    if (kind === 'check') S.run.keyHidden = !gatePassed(meta.checkId);
    show('play'); renderQ();
  }
  function startCheck(levelId, opts) {
    var lv = E.Bank.level(levelId), rec = S.p.checks && S.p.checks[lv.check.id];
    /* a retry (this sitting or a later one) asks last time's misses first, until the gate is passed */
    var missed = (opts && opts.missedIds) || (rec && !gatePassed(lv.check.id) ? rec.lastMiss : null) || [];
    startRun('check', lv.check.items, { checkId: lv.check.id, title: 'The examiner\'s gate', missedIds: missed });
  }
  function gatePassed(checkId) { var c = checkId && S.p.checks && S.p.checks[checkId]; return !!(c && c.best >= E.PASS_CHECK); }
  /* Is the key hidden for this item? Gate items stay keyless until their gate is passed,
     in the gate itself and when they come back in the Mending Room. Lessons always show the key. */
  function keyHiddenFor(r, item) {
    if (r.kind === 'check') return !!r.keyHidden;
    if (r.kind === 'faults') { var ck = E.Bank.checkOf ? E.Bank.checkOf(item.id) : ''; return !!ck && !gatePassed(ck); }
    return false;
  }
  function ruleOnlyHtml(item) {
    var rem = C.REMEDIATION[item.tag] || {};
    return '<div class="verdict-exp">The examiner keeps the answer until you pass the gate. Check this rule and try again.</div>' +
      '<div class="verdict-w"><b>' + esc(rem.name || 'The rule') + '</b>' + (item.hint || rem.principle ? ': ' + esc(item.hint || rem.principle) : '') + '</div>';
  }
  var TIMED_TYPES = { choose: 1, judge: 1, spot: 1 };
  var FREE_TYPES = { overview: 1, claimnum: 1, para: 1 };

  function renderQ() {
    var r = S.run, item = r.items[r.i];
    if (r.cleanup) { r.cleanup(); r.cleanup = null; }
    var prog = Math.round(100 * r.i / r.items.length);
    var canHint = r.kind === 'module' || r.kind === 'faults';
    var timed = !!TIMED_TYPES[item.type] && !item.chart;
    var combo = r.combo || 0;
    $('#view-play').innerHTML = '<div class="play"><div class="play-top"><button class="btn ghost sm" id="p-quit">✕</button><div class="bar-line thin"><span style="width:' + prog + '%"></span></div>' +
      (combo >= 3 ? '<span class="combo">▲ ' + combo + ' in a row</span>' : '') + '<span class="qcount">' + (r.i + 1) + ' / ' + r.items.length + '</span>' +
      (timed ? '<div class="timer" id="timer" title="Answer inside 7 seconds for a time bonus"><svg width="38" height="38" viewBox="0 0 38 38"><circle class="track" cx="19" cy="19" r="15" fill="none" stroke-width="4"></circle><circle class="run" id="timer-run" cx="19" cy="19" r="15" fill="none" stroke-width="4" stroke-linecap="round" stroke-dasharray="94.2" stroke-dashoffset="0"></circle></svg><b id="timer-n">7</b></div>' : '') +
      '</div>' + (r.i === 0 && r.missedFirst && r.keyHidden ? '<p class="tiny retry-note" id="p-retrynote">Retry: the ' + (r.missedFirst === 1 ? 'question' : r.missedFirst + ' questions') + ' you missed last time ' + (r.missedFirst === 1 ? 'comes' : 'come') + ' first. The examiner keeps the answers until you pass.</p>' : '') + '<div class="card qcard"><div class="qtype"><span>' + esc(E.TYPE_LABEL[item.type] || 'Question') + '</span><span class="lv">' + esc(item.level) + '</span></div><div id="qhost"></div><div id="feedback" role="status" aria-live="polite"></div>' +
      '<div class="qfoot">' + (canHint ? '<button class="btn sm" id="p-hint">Hint</button>' : '') + '<span class="grow"></span><button class="btn primary" id="p-check" disabled>Check</button></div></div></div>';
    var host = $('#qhost');
    var view = E.mount(item, host);
    r.t0 = Date.now();
    var answered = false, tick = null;
    if (timed) {
      var ring = $('#timer-run'), num = $('#timer-n'), box = $('#timer'), CIRC = 94.2;
      tick = setInterval(function () {
        var left = Math.max(0, E.SPEED_MS - (Date.now() - r.t0));
        ring.setAttribute('stroke-dashoffset', String(CIRC * (1 - left / E.SPEED_MS)));
        if (left > 0) num.textContent = Math.ceil(left / 1000); else { box.classList.add('cold'); num.textContent = '—'; clearInterval(tick); tick = null; }
      }, 100);
    }
    function stopTimer() { if (tick) { clearInterval(tick); tick = null; } }
    host.addEventListener('respond', function () { if (!answered) $('#p-check').disabled = !view.hasResponse(); });
    $('#p-quit').addEventListener('click', function () {
      if (r.results.length && !confirm('Leave now? This attempt will not be saved.')) return;
      stopTimer(); S.run = null; show(homeView());
    });
    var hintBtn = $('#p-hint');
    if (hintBtn) hintBtn.addEventListener('click', function () {
      var rem = C.REMEDIATION[item.tag] || {};
      hintBtn.disabled = true; r.hintedAny = true; r.thisHinted = true;
      $('#feedback').innerHTML = '<div class="verdict" style="background:var(--gold-soft);border:1px solid var(--gold)"><div class="verdict-h" style="color:var(--gold)">' + (item.hint ? 'Hint' : 'The principle behind this one') + '</div><div class="verdict-w">' + esc(item.hint || rem.principle || '') + '</div></div>';
    });
    $('#p-check').addEventListener('click', function () {
      if (answered) return next();
      answered = true;
      var ms = Date.now() - r.t0; stopTimer();
      var hideKey = keyHiddenFor(r, item);
      var out = view.check(); view.lock({ hideKey: hideKey });
      var hinted = !!r.thisHinted; r.thisHinted = false;
      var fast = timed && !hinted && out.correct && ms <= E.SPEED_MS;
      var row = P.recordAttempt(S.p, item, out.correct, ms, hinted, fast);
      row.given = String(out.givenText).slice(0, 400); row.expected = String(out.expectedText).slice(0, 300); row.mode = r.kind;
      api.enqueue([row]);
      S.sessItems++;
      if (out.correct) { S.sessCorrect++; r.combo = (r.combo || 0) + 1; } else r.combo = 0;
      var free = !!FREE_TYPES[item.type];
      var keyless = hideKey && !out.correct && !free;
      r.results.push({ item: item, correct: out.correct, given: out.givenText, expected: out.expectedText, hidden: keyless });
      $('#feedback').innerHTML = '<div class="verdict ' + (out.correct ? 'ok' : 'no') + '"><div class="verdict-h">' + (out.correct ? '✓ ' + (free ? 'Passes every rule' : 'Correct') : '✕ ' + (free ? 'Not yet' : 'Not quite')) + (fast ? '<span class="bonus-note">time bonus +' + E.XP_SPEED + '</span>' : '') + '</div>' +
        (keyless ? ruleOnlyHtml(item) : (out.correct || free ? '' : '<div class="verdict-exp">You chose: ' + esc(out.givenText) + '<br>Answer: ' + esc(out.expectedText) + '</div>') + '<div class="verdict-w">' + item.why + '</div>') + '</div>';
      if (out.correct && S.p.lastGain) { var f = E.el('span', 'xpfloat' + (fast ? '' : ' plain'), '+' + S.p.lastGain); $('.qfoot').appendChild(f); setTimeout(function () { if (f.parentNode) f.parentNode.removeChild(f); }, 1200); }
      var btn = $('#p-check'); btn.textContent = r.i + 1 >= r.items.length ? 'See your result' : 'Next →'; btn.disabled = false;
      paintHeader(); syncSoon();
      $('#feedback').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    });
    function next() { stopTimer(); r.i++; if (r.i >= r.items.length) finishRun(); else renderQ(); }
    function onKey(e) { if (e.key !== 'Enter' || e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return; var btn = $('#p-check'); if (btn && !btn.disabled) { e.preventDefault(); btn.click(); } }
    document.addEventListener('keydown', onKey);
    r.cleanup = function () { document.removeEventListener('keydown', onKey); };
  }

  function finishRun() {
    var r = S.run;
    if (r.cleanup) { r.cleanup(); r.cleanup = null; }
    var correct = r.results.filter(function (x) { return x.correct; }).length, score = correct / r.results.length, passed, head, note;
    if (r.kind === 'module') {
      P.finishSub(S.p, r.subId, score); passed = score >= E.PASS_SUB;
      head = passed ? 'Lesson passed' : 'Not yet: take it again';
      note = passed ? 'You need 60% to pass a lesson, and you have it. Anything you missed has gone to the Mending Room and will come back.' : 'You need 60% to pass this one. Read the explanation again and retry: the misses are worth studying.';
    } else if (r.kind === 'check') {
      P.finishCheck(S.p, r.checkId, score, r.hintedAny, r.results.filter(function (x) { return !x.correct; }).map(function (x) { return x.item.id; })); passed = score >= E.PASS_CHECK;
      head = score >= 1 ? 'A perfect gate. The examiner bows.' : passed ? 'Gate passed' : 'The gate stays shut';
      note = passed ? 'That class is passed. Your year has been recalculated.' : 'You need 75% to pass an examiner\'s gate. The principles you lost marks on are listed below.';
    } else { passed = true; head = 'Mending done'; note = 'A question you get right twice in a row leaves the Mending Room for good.'; }
    var misses = r.results.filter(function (x) { return !x.correct; });
    /* WP25: the review shows the answers only once the gate is passed (this try or an earlier one). */
    var reviewOpen = function (m) { return r.kind === 'check' ? passed || !r.keyHidden : !m.hidden || gatePassed(E.Bank.checkOf ? E.Bank.checkOf(m.item.id) : ''); };
    var anyKeyless = misses.some(function (m) { return !reviewOpen(m); });
    var againLabel = r.kind === 'check' && misses.length && !passed ? (misses.length === 1 ? 'Try again: the one you missed comes first' : 'Try again: the ' + misses.length + ' you missed come first') : 'Try again';
    var html = '<div class="play"><div class="card result"><div class="score-ring" style="--p:' + pct(score) + '"><i>' + pct(score) + '%</i></div><h3>' + esc(head) + '</h3><p>' + esc(note) + '</p>';
    if (anyKeyless) html += '<p class="tiny">The examiner keeps the answers until you pass the gate. Here are the rules to check before you try again.</p>';
    if (misses.length) html += '<div class="misslist">' + misses.map(function (m) {
      var rem = C.REMEDIATION[m.item.tag] || {};
      if (!reviewOpen(m)) return '<div class="miss"><b>' + esc(rem.name || m.item.tag) + '</b>' + esc(m.item.hint || rem.principle || '') + '</div>';
      return '<div class="miss"><b>' + esc(rem.name || m.item.tag) + '</b>' + m.item.why + '</div>';
    }).join('') + '</div>';
    /* 10 Nov 2026: the result screen leads on. Passed → "Next: …" (the chapter's next mission, or the next
       lesson / gate of this class when she came from the Classes tab). Not passed → "Try again" leads, and a
       lesson offers "Read the lesson again" (the note has always told her to). */
    var onw = passed && r.kind !== 'faults' ? onwardInfo() : (r.kind === 'faults' && S.trail && ST && ST.onward ? ST.onward(S.p) : null);
    if (onw && onw.kind === 'view' && onw.view === 'faults' && r.kind === 'faults') onw = null;
    var cn = !onw && passed && S.returnTo === 'map' && r.kind === 'module' ? classNext(E.Bank.sub(r.subId).topicId, r.subId) : null;
    var lead = onw || cn, retry = !passed && (r.kind === 'module' || r.kind === 'check');
    html += '<div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center">' +
      (onw ? onwardBtn(onw) : cn ? '<button class="btn primary" id="r-cnext">Next: ' + esc(cn.label) + ' →</button>' : '') +
      (retry ? '<button class="btn primary" id="r-again">' + esc(againLabel) + '</button>' + (r.kind === 'module' ? '<button class="btn" id="r-read">Read the lesson again</button>' : '') : '') +
      '<button class="btn' + (lead || retry ? '' : ' primary') + '" id="r-map">' + (S.returnTo === 'story' ? 'Back to the chapter' : S.returnTo === 'faults' ? 'Back to the Mending Room' : 'Back to the map') + '</button>' +
      (!retry && (r.kind === 'module' || r.kind === 'check') ? '<button class="btn" id="r-again">' + esc(againLabel) + '</button>' : '') + '</div></div></div>';
    $('#view-play').innerHTML = html;
    var earned = P.checkBadges(S.p);
    paintHeader(); sync();
    $('#r-map').addEventListener('click', function () { S.run = null; show(homeView()); });
    wireOnward();
    var cnb = $('#r-cnext'); if (cnb) cnb.addEventListener('click', function () { S.run = null; if (cn.sub) openSub(cn.sub); else startCheck(cn.check); });
    var rd = $('#r-read'); if (rd) rd.addEventListener('click', function () { S.run = null; openSub(r.subId); });
    var again = $('#r-again');
    if (again) again.addEventListener('click', function () {
      if (r.kind === 'module') startRun('module', E.Bank.sub(r.subId).items, { subId: r.subId, title: r.title });
      else startRun('check', r.items, { checkId: r.checkId, title: r.title, missedIds: misses.map(function (m) { return m.item.id; }) });
    });
    if (earned.length) S.celebrateTimer = setTimeout(function () { celebrate(earned[0], earned.slice(1)); }, 600);
  }
  function celebrate(badge, rest) {
    modal('<div class="seal">★</div><p class="kicker">Keepsake earned</p><h3 style="font-size:1.4rem">' + esc(badge.name) + '</h3><p style="color:var(--ink-2);font-size:.95rem">' + esc(badge.perk) + '</p><p class="tiny">' + esc(badge.how) + '</p><button class="btn primary wide" data-close>Collect</button>');
    if (rest && rest.length) document.querySelector('[data-close]').addEventListener('click', function () { S.celebrateTimer = setTimeout(function () { celebrate(rest[0], rest.slice(1)); }, 260); });
  }

  /* =====================================================================
     THE SCRIPTORIUM (the Writer)
     ===================================================================== */
  function paintWriter() {
    var p = S.p, done = {};
    (p.reports || []).forEach(function (r) { done[r.promptId] = (done[r.promptId] || 0) + 1; });
    var types = ['all', 'line', 'bar', 'pie', 'table', 'mixed', 'process', 'map'], levels = ['all', 'A2', 'B1', 'B2', 'C1'], modes = ['all', 'TREND', 'COMPARE', 'SEQUENCE', 'SPACE'];
    var pages = T && T.framesFor ? modes.slice(1).filter(function (m) { return T.framesFor(p, m); }) : [];
    var cefr = scrCefr(), GDL = window.Guide;
    var someNoGuide = !!GDL && C.PROMPTS.some(function (q) { return !GDL.has(q.id, cefr); });
    var GD = window.Guide, UIM = { high: 'High guidance', medium: 'Medium guidance', low: 'Low guidance', exam: 'Exam mode' };
    var html = '<div class="sect-h"><div><h2>Scriptorium</h2><p>One chart, four paragraphs. Choose how much help you want: <b>High guidance</b> asks one multiple-choice question for every decision and builds the report as you answer; <b>Medium guidance</b> asks the same questions and you type the answers; <b>Low guidance</b> gives you the plan, the four boxes and the pattern cards; <b>Exam mode</b> is a blank page and the twenty-minute clock. When you send a report, T.Chris marks it (with the examiners\' estimate when it is switched on).</p></div></div>';
    /* 10 Nov 2026: arriving from a chapter mission, the Scriptorium says what the mission needs and offers one chart to start on. */
    var wm = S.writerMission, sug = wm && !wm.mock ? suggestPrompt(wm.mode, done) : null;
    if (wm) html += '<div class="card" id="w-mission" style="padding:14px 16px;margin-bottom:16px;border-color:var(--gold)"><p class="kicker">Chapter mission</p><h3 style="font-size:1.1rem;margin:2px 0 6px">' + esc(wm.label) + '</h3><p style="color:var(--ink-2);font-size:.93rem;margin:0 0 10px">' + esc(wm.note) + '</p>' +
      (wm.mock ? '<button class="btn primary" id="w-mgo">Go to the mock examinations ↓</button>'
        : sug ? '<button class="btn primary" id="w-mgo">Start with: ' + esc(sug.title) + ' →</button> <span class="tiny">' + typeName(sug.type) + ' · ' + sug.mode + ' · ' + sug.level + ' · ' + (UIM[S.uiMode] || 'Low guidance') + '. Or choose any ' + (wm.mode ? wm.mode + ' ' : '') + 'chart below.</span>' : '') + '</div>';
    html += '<div class="modechoice" role="radiogroup" aria-label="Guidance level">' +
      [['high', 'High guidance', 'every decision is a multiple-choice question'], ['medium', 'Medium guidance', 'the same questions, you type the answers'], ['low', 'Low guidance', 'the plan, four boxes and pattern cards'], ['exam', 'Exam mode', 'one page, no help, 20 minutes']].map(function (m) {
        return '<label><input type="radio" name="uim" value="' + m[0] + '"' + (S.uiMode === m[0] ? ' checked' : '') + '> <span><b>' + m[1] + '</b><small>' + m[2] + '</small></span></label>';
      }).join('') + '</div>';
    /* 19 Nov 2026 (T.Chris): the CEFR level, under the guidance level */
    html += '<p class="tiny" style="margin:-4px 0 4px"><b>Your level</b>: the questions, the options and the report they build are written for it (High and Medium guidance).</p>' +
      '<div class="modechoice levels cefr" role="radiogroup" aria-label="CEFR level">' + [['B1', 'Band 4.0–5.0'], ['B2', 'Band 5.5–6.5'], ['C1', 'Band 7.0–8.0']].map(function (c) {
        return '<label><input type="radio" name="cefr" value="' + c[0] + '"' + (cefr === c[0] ? ' checked' : '') + '> <span><b>' + c[0] + '</b><small>' + c[1] + '</small></span></label>';
      }).join('') + '</div>' +
      (someNoGuide ? '<p class="tiny" id="w-gdnote" style="margin:-6px 0 12px">At ' + cefr + ', High and Medium guidance work on the charts with a "step by step" label. Any other chart opens ' + (C.PROMPTS.some(function (q) { return GDL.hasAny(q.id) && !GDL.has(q.id, cefr); }) ? 'at the level that is ready (a note says which) or in Low guidance.' : 'in Low guidance.') + '</p>' : '');
    html += '<div class="filters" id="f-mode">' + modes.map(function (m) { return '<button data-m="' + m + '"' + (S.filters.mode === m ? ' class="on"' : '') + '>' + (m === 'all' ? 'All modes' : m) + '</button>'; }).join('') + '</div>';
    html += '<div class="filters" id="f-type">' + types.map(function (t) { return '<button data-t="' + t + '"' + (S.filters.type === t ? ' class="on"' : '') + '>' + (t === 'all' ? 'All types' : typeName(t)) + '</button>'; }).join('') + '</div>';
    html += '<div class="filters" id="f-level">' + levels.map(function (l) { return '<button data-l="' + l + '"' + (S.filters.level === l ? ' class="on"' : '') + '>' + (l === 'all' ? 'All levels' : l) + '</button>'; }).join('') + '</div>';
    var list = C.PROMPTS.filter(function (pr) { return (S.filters.type === 'all' || pr.type === S.filters.type) && (S.filters.level === 'all' || pr.level === S.filters.level) && (S.filters.mode === 'all' || pr.mode === S.filters.mode); });
    html += '<div class="promptgrid">' + list.map(function (pr) {
      return '<button class="pcard' + (done[pr.id] ? ' done' : '') + '" data-p="' + pr.id + '"><span class="pcard-t">' + esc(pr.title) + '</span><span class="pcard-m"><span class="pill">' + typeName(pr.type) + '</span><span class="pill gold">' + pr.mode + '</span><span class="pill">' + pr.level + '</span>' + (GD && GD.has(pr.id, cefr) && someNoGuide ? '<span class="pill gd-pill" title="High and Medium guidance are ready for this chart at ' + cefr + '">step by step</span>' : '') + (done[pr.id] ? '<span class="pill good">written ' + done[pr.id] + '×</span>' : '') + '</span><span class="pcard-r">' + esc(pr.rubric) + '</span></button>';
    }).join('') + '</div>';
    html += '<p style="margin:14px 0"><button class="btn sm" id="w-live">Join the Assembly (class game) →</button></p>';
    html += '<div class="sect-h" id="w-mocks" style="margin-top:26px"><div><h2>Mock examinations</h2><p>Exam mode, twenty minutes, marked by T.Chris. Sit one when every class you need is passed.</p></div></div>';
    html += '<div class="promptgrid">' + C.MOCKS.map(function (m) {
      var pr = promptOf(m.promptId), rec = (p.mocks || {})[m.id];
      return '<button class="pcard' + (rec ? ' done' : '') + '" data-mock="' + m.id + '"><span class="pcard-t">' + esc(m.name) + '</span><span class="pcard-m"><span class="pill">' + (pr ? typeName(pr.type) : '') + '</span><span class="pill gold">' + m.minutes + ' min</span><span class="pill">' + m.level + '</span>' + (rec ? '<span class="pill good">sat</span>' : '') + '</span><span class="pcard-r">' + esc(m.blurb) + '</span></button>';
    }).join('') + '</div>';
    $('#view-writer').innerHTML = html;
    $('#w-live').addEventListener('click', function () { show('live'); });
    var mgo = $('#w-mgo'); if (mgo) mgo.addEventListener('click', function () {
      if (wm.mock) { try { $('#w-mocks').scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) {} return; }
      startWrite({ promptId: sug.id, uiMode: S.uiMode, minutes: 20, kind: 'practice' });
    });
    $('#view-writer').querySelectorAll('input[name=uim]').forEach(function (r) { r.addEventListener('change', function () { S.uiMode = r.value; }); });
    $('#view-writer').querySelectorAll('input[name=cefr]').forEach(function (r) { r.addEventListener('change', function () { S.p.scrCefr = r.value; sync(); paintWriter(); }); });
    $('#f-mode').querySelectorAll('button').forEach(function (b) { b.addEventListener('click', function () { S.filters.mode = b.dataset.m; paintWriter(); }); });
    $('#f-type').querySelectorAll('button').forEach(function (b) { b.addEventListener('click', function () { S.filters.type = b.dataset.t; paintWriter(); }); });
    $('#f-level').querySelectorAll('button').forEach(function (b) { b.addEventListener('click', function () { S.filters.level = b.dataset.l; paintWriter(); }); });
    $('#view-writer').querySelectorAll('[data-p]').forEach(function (b) { b.addEventListener('click', function () { startWrite({ promptId: b.dataset.p, uiMode: S.uiMode, minutes: 20, kind: 'practice' }); }); });
    $('#view-writer').querySelectorAll('[data-mock]').forEach(function (b) { b.addEventListener('click', function () {
      var m = C.MOCKS.filter(function (x) { return x.id === b.dataset.mock; })[0];
      modal('<p class="kicker">Before you start</p><h3 style="font-size:1.25rem">' + esc(m.name) + '</h3><p style="color:var(--ink-2);font-size:.93rem">' + m.minutes + ' minutes, exam mode, no spellbook and no pattern cards. The clock runs from the moment you press start and the report submits itself when time is up.</p><button class="btn primary wide" id="mock-start">Start the clock</button><button class="btn ghost wide" data-close>Not now</button>');
      $('#mock-start').addEventListener('click', function () { $('#modal-slot').innerHTML = ''; startWrite({ promptId: m.promptId, uiMode: 'exam', minutes: m.minutes, kind: 'mock', mockId: m.id }); });
    }); });
  }
  function startAssignment(id) {
    var a = (S.assignments || []).filter(function (x) { return x.id === id; })[0];
    if (!a) return;
    /* WS-C */
    /* A template assignment (kind 'template': Spellbook page for a mode + one report): the page comes first.
       Until her page for that mode is designed, the owl opens the Workshop on that mode; after that it opens the
       Scriptorium in spellbook mode on the set chart. The report's assignmentId marks the owl done, as before. */
    if (a.kind === 'template' && a.mode) {
      var designed = ST ? ST.labDesigned(S.p, a.mode) : true;
      if (!designed) { toast('Design your ' + a.mode + ' spellbook page first, then come back to the owl for the report.', 5000); window.PCHost.labMode(a.mode); show('lab'); return; }
    }
    /* /WS-C */
    startWrite({ promptId: a.promptId, uiMode: !a.uiMode || a.uiMode === 'guided' ? 'low' : a.uiMode, minutes: a.timed === false ? 60 : (a.minutes || 20), kind: 'assignment', assignmentId: a.id, cards: a.cards !== false });
  }
  function startWrite(cfg) {
    var host = $('#view-write'), pr = promptOf(cfg.promptId) || {};
    if (cfg.uiMode === 'guided') cfg.uiMode = 'low';
    /* 12 Nov 2026: High and Medium guidance need a script for the chart (guide-content.js); without one the report runs at Low guidance. */
    var stepwise = cfg.uiMode === 'high' || cfg.uiMode === 'medium', GD = window.Guide;
    cfg.cefr = cfg.cefr || scrCefr();
    /* 19 Nov 2026: the script at her level; while one is missing, the base level stands in (with a note) */
    if (stepwise && GD && !GD.has(cfg.promptId, cfg.cefr) && GD.has(cfg.promptId)) {
      toast('The ' + cfg.cefr + ' version of this chart is not ready yet, so it opens at ' + GD.base() + '.', 5000); cfg.cefr = GD.base();
    }
    if (stepwise && GD && GD.has(cfg.promptId, cfg.cefr) && !GD.ready(cfg.promptId, cfg.cefr)) {
      /* the chart's script is fetched the first time it is needed, then this runs again */
      if (!cfg.gdTried) { cfg.gdTried = 1; show('write'); host.innerHTML = '<div class="card empty">Opening the step-by-step guide…</div>'; GD.load(cfg.promptId, cfg.cefr, function () { if (!host.classList.contains('hidden')) startWrite(cfg); }); return; }
      toast('The step-by-step guide for this chart could not be loaded (check the connection), so it opens in Low guidance.', 6000);
      cfg.uiMode = 'low'; stepwise = false;
    }
    if (stepwise && !(GD && GD.ready(cfg.promptId, cfg.cefr))) {
      toast((cfg.uiMode === 'high' ? 'High' : 'Medium') + ' guidance is not ready for this chart yet, so it opens in Low guidance.', 6000);
      cfg.uiMode = 'low'; stepwise = false;
    }
    var frames = cfg.uiMode === 'spellbook' && T && T.framesFor ? T.framesFor(S.p, pr.mode) : null;
    if (cfg.uiMode === 'spellbook' && !frames) {
      /* WP4: no page for this mode. This write runs guided, the Scriptorium's radio
         moves to Guided, and the toast (once per mode a session) links to the Workshop. */
      cfg.uiMode = 'low'; S.uiMode = 'low';
      var rad = $('#view-writer input[name=uim][value=low]'); if (rad) rad.checked = true;
      S.fallbackToasted = S.fallbackToasted || {};
      var md = pr.mode || '';
      if (!S.fallbackToasted[md]) {
        S.fallbackToasted[md] = 1;
        toastLink('No ' + md + ' spellbook page yet, so this report is at Low guidance.', { label: 'Design it in the Workshop →', go: function () { if (S.write && S.write.stop) { try { S.write.stop(); } catch (e) {} } S.write = null; window.PCHost.labMode(md); show('lab'); } }, 7000);
      }
    }
    show('write');
    S.write = W.mount(host, { prompt: cfg.promptId, mode: cfg.uiMode, cefr: cfg.cefr, minutes: cfg.minutes, cards: cfg.cards,
      frames: frames, text: cfg.text || '', share: myShare(), faultTags: topFaultTags(), studentId: S.p.studentId,
      check: stepwise && cfg.uiMode === 'medium' && api.guideCheck ? function (payload) { return api.guideCheck(payload); } : null,
      onResume: function (i, n) { toast('Welcome back: you are at step ' + Math.min(i + 1, n) + ' of ' + n + '. Your answers were kept on this device.', 4500); },
      onQuit: function (kept) { S.write = null; show('writer'); if (kept && kept.saved) toast('Kept on this device: step ' + kept.step + ' of ' + kept.of + '. Open the same chart at the same level to carry on.', 5000); },
      onSubmit: function (res) { S.write = null; submitReport(cfg, res); } });
  }
  function submitReport(cfg, res) {
    var p = S.p, pr = promptOf(cfg.promptId) || {};
    var rep = { id: uid('R'), studentId: p.studentId, name: p.displayName, cohort: p.cohort || '', ts: new Date().toISOString(),
      promptId: cfg.promptId, type: pr.type, mode: pr.mode, tier: tier(), kind: cfg.kind, mockId: cfg.mockId || '', assignmentId: cfg.assignmentId || '', uiMode: cfg.uiMode,
      text: res.text, words: res.words, seconds: res.seconds, timedOut: res.timedOut, revision: res.revision, firstText: res.firstText,
      preflight: { bad: res.preflight.bad, warn: res.preflight.warn, rows: res.preflight.rows.map(function (r) { var o = { id: r.id, status: r.status, label: r.label, tag: r.tag }; if (r.capped) o.capped = true; return o; }) },
      plan: res.plan, landing: res.landing || null, promptDesc: CH.describe(pr), status: 'submitted', released: false };
    P.recordReport(p, rep);
    api.submitReport(rep).then(function (r) { if (!r || !r.ok) { toast('Kept safely on this device; it will be sent to T.Chris as soon as the connection (or your sign-in) is back.', 4200); authCheck(r); } });
    var earned = P.checkBadges(p);
    paintHeader(); sync();
    var model = modelFor(cfg.promptId);
    var html = '<div class="play"><div class="card result"><div class="score-ring" style="--p:' + (res.preflight.bad ? 40 : res.preflight.warn ? 75 : 100) + '"><i>' + res.words + '<small style="font-size:.9rem">w</small></i></div>' +
      '<h3>' + (res.timedOut ? 'Time. The owl has taken the report' : 'The owl has taken the report') + '</h3><p>' + esc(res.preflight.sentSummary || res.preflight.summary) + ' Written in ' + mmss(res.seconds) + '. ' + (cfg.kind === 'mock' ? 'T.Chris will mark this one.' : cfg.uiMode === 'high' ? 'This report was built from your choices, so T.Chris sees it but the examiners do not give it a band. Next, try the same chart at Medium guidance, in your own words.' : 'The examiners are marking it now. Your marks appear on your Report Card when T.Chris returns them.') + '</p>' +
      '<div class="misslist">' + res.preflight.rows.filter(function (r) { return r.status !== 'ok'; }).map(function (r) { return '<div class="miss"><b>' + esc(r.label) + '</b>' + esc(r.note) + '</div>'; }).join('') + '</div>' +
      '<div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center">' + (model ? '<button class="btn primary" id="w-model">Compare with the model →</button>' : '') +
      /* 10 Nov 2026: on the chapter trail the owl screen leads on; if this report did not finish the writing mission, it says so and leads back to the chapter */
      (function () {
        if (!S.trail || !ST || !ST.onward) return '';
        var o = ST.onward(p), same = o && o.kind === 'writing' && S.writerMission && o.key === S.writerMission.key;
        if (same) return '<button class="btn" id="w-chap">Back to the chapter</button>';
        return o ? onwardBtn(o, !!model) : '<button class="btn" id="w-chap">Back to the chapter</button>';
      })() +
      '<button class="btn" id="w-copy">Copy report</button><button class="btn" id="w-record">See my report card</button><button class="btn ghost" id="w-another">Write another</button></div></div></div>';
    $('#view-write').innerHTML = html;
    var wm = $('#w-model');
    if (wm) wm.addEventListener('click', function () { S.modelOpen = model.id; S.modelMode = 'compare'; S.compareText = res.text; if (ST && S.p) { ST.ensure(S.p).visited.models = new Date().toISOString(); } show('models'); });
    $('#w-copy').addEventListener('click', function () { try { navigator.clipboard.writeText(res.text); toast('Report copied.'); } catch (e) { prompt('Copy your report', res.text); } });
    $('#w-record').addEventListener('click', function () { show('record'); });
    wireOnward();
    var wch = $('#w-chap'); if (wch) wch.addEventListener('click', function () { S.returnTo = 'story'; show('story'); });
    $('#w-another').addEventListener('click', function () { show('writer'); });
    if (earned.length) S.celebrateTimer = setTimeout(function () { celebrate(earned[0], earned.slice(1)); }, 600);
  }

  /* =====================================================================
     MY SPELLBOOK (template.js paints it)
     ===================================================================== */
  function paintTemplate() {
    if (T && T.mount) { T.mount($('#view-template'), window.PCHost); return; }
    $('#view-template').innerHTML = '<div class="card empty">My Spellbook could not be loaded. Reload the page.</div>';
  }

  /* =====================================================================
     THE EXEMPLAR ARCHIVE (model answers)
     ===================================================================== */
  function markup(text) {
    return esc(text).replace(/\b(\d[\d,.]*%?|\$\d[\d,.]*)/g, '<span class="num">$1</span>')
      .replace(/\b(than|whereas|while|compared with|compared to|respectively|twice|three times|five times|doubled|halved|in contrast|by contrast|both|the (?:highest|lowest|largest|smallest|most|least))\b/gi, '<span class="cmp">$1</span>');
  }
  var ROLE_NAME = { intro: 'Introduction', overview: 'Overview', detail: 'Detail', conclusion: 'Conclusion' };
  function paintModels() {
    var html = '<div class="sect-h"><div><h2>Exemplar Archive</h2><p><span class="pill">AI-written</span> One Band 8 model for every chart in the Scriptorium, written by AI for teaching and checked figure by figure against the data. Each band is the level the model was written to show, not an examiner\'s mark. Read one, then dissect it: find the four paragraphs, the figures and the comparisons. Then rebuild it from the chart with the model hidden.</p></div></div>';
    if (!S.modelOpen) {
      var modes = ['all', 'TREND', 'COMPARE', 'SEQUENCE', 'SPACE'], fm = S.modelFilter || 'all';
      html += '<div class="filters" id="m-mode">' + modes.map(function (m) { return '<button data-mf="' + m + '"' + (fm === m ? ' class="on"' : '') + '>' + (m === 'all' ? 'All modes' : m) + '</button>'; }).join('') + '</div>';
      html += '<div class="mgrid">' + C.MODELS.filter(function (m) { var pr = promptOf(m.promptId) || {}; return fm === 'all' || pr.mode === fm; }).map(function (m) {
        var pr = promptOf(m.promptId) || {};
        return '<button class="pcard" data-m="' + m.id + '"><span class="pcard-t">' + esc(m.title || pr.title) + '</span><span class="pcard-m"><span class="pill">' + typeName(pr.type) + '</span><span class="pill gold">' + esc(pr.mode || '') + '</span><span class="pill">Band ' + esc(m.band) + '</span><span class="pill">' + m.words + ' words</span>' + (m.contrast ? '<span class="pill bad">+ Band ' + esc(m.contrast.band) + ' contrast</span>' : '') + '</span><span class="pcard-r">' + esc(pr.rubric) + '</span></button>';
      }).join('') + '</div>';
      $('#view-models').innerHTML = html;
      $('#view-models').querySelectorAll('[data-mf]').forEach(function (b) { b.addEventListener('click', function () { S.modelFilter = b.dataset.mf; paintModels(); }); });
      $('#view-models').querySelectorAll('[data-m]').forEach(function (b) { b.addEventListener('click', function () { S.modelOpen = b.dataset.m; S.modelMode = 'read'; paintModels(); }); });
      return;
    }
    var m = C.MODELS.filter(function (x) { return x.id === S.modelOpen; })[0], pr = promptOf(m.promptId);
    var modesList = ['read', 'dissect', 'rebuild'].concat(m.contrast ? ['contrast'] : []).concat(S.compareText ? ['compare'] : []);
    if (modesList.indexOf(S.modelMode) < 0) S.modelMode = 'read';
    html += '<div class="play-top"><button class="btn ghost sm" id="m-back">← The archive</button><span style="flex:1"></span>' +
      modesList.map(function (k) { return '<button class="btn sm' + (S.modelMode === k ? ' primary' : '') + '" data-mm="' + k + '">' + (k === 'compare' ? 'Mine vs model' : k.charAt(0).toUpperCase() + k.slice(1)) + '</button>'; }).join('') + '</div>';
    html += '<div id="m-chart"></div>';
    var paras = S.modelMode === 'contrast' ? m.contrast.paragraphs : m.paragraphs;
    if (S.modelMode === 'read' || S.modelMode === 'contrast') {
      html += '<div class="model">' + paras.map(function (pg) { return '<div class="mpara ' + pg.role + '"><span class="role">' + esc(ROLE_NAME[pg.role] || pg.role) + '</span>' + esc(pg.text) + '</div>'; }).join('');
      if (S.modelMode === 'read') html += '<div class="patterns">' + (m.patterns || []).map(function (x) { return '<span class="pill gold">' + esc(x) + '</span>'; }).join('') + '<span class="pill">' + m.words + ' words</span><span class="pill">Band ' + esc(m.band) + '</span></div><ul class="notes">' + (m.notes || []).map(function (n) { return '<li>' + esc(n) + '</li>'; }).join('') + '</ul>';
      else html += '<p class="kicker" style="margin-top:12px">Why this is Band ' + esc(m.contrast.band) + '</p><ul class="notes">' + m.contrast.faults.map(function (f) { var rem = C.REMEDIATION[f.tag] || {}; return '<li><b>' + esc(rem.name || f.tag) + '</b> — ' + esc(f.note) + '</li>'; }).join('') + '</ul>';
      html += '</div>';
    } else if (S.modelMode === 'compare') {
      var mine = W.paragraphs(S.compareText || '');
      html += '<div class="model"><p class="tiny" style="margin-bottom:10px">Your report on the left, the model on the right. Look for three things: what the model put in its overview, which figures it chose, and how it compared.</p><div class="rebuild-grid"><div>' +
        mine.map(function (t) { return '<div class="diffpara"><b>Yours</b>' + markup(t) + '</div>'; }).join('') + '</div><div>' +
        m.paragraphs.map(function (pg) { return '<div class="diffpara" style="background:var(--ok-soft)"><b>Model · ' + esc(ROLE_NAME[pg.role] || pg.role) + '</b>' + markup(pg.text) + '</div>'; }).join('') + '</div></div></div>';
    } else if (S.modelMode === 'dissect') {
      html += '<div class="model"><p class="tiny" style="margin-bottom:10px">Tap the role of each paragraph. Figures are highlighted; comparison words are underlined.</p>' + paras.map(function (pg, i) {
        return '<div class="mpara hide" data-i="' + i + '"><span class="role">' + esc(ROLE_NAME[pg.role] || pg.role) + '</span>' + markup(pg.text) + '<div class="rolepick">' + ['intro', 'overview', 'detail'].map(function (r) { return '<button data-role="' + r + '" data-i="' + i + '">' + esc(ROLE_NAME[r]) + '</button>'; }).join('') + '</div></div>';
      }).join('') + '<p class="tiny" id="m-score"></p></div>';
    } else if (S.modelMode === 'rebuild') {
      html += '<div class="model"><p class="tiny" style="margin-bottom:10px">The model is hidden. Write the four paragraphs from the chart, then compare.</p><div class="rebuild-grid"><div>' +
        ['Introduction', 'Overview', 'Detail A', 'Detail B'].map(function (l, i) { return '<div class="wr-box"><div class="wr-boxh"><b>' + l + '</b></div><textarea id="rb' + i + '" rows="' + (i < 2 ? 3 : 5) + '" spellcheck="false"></textarea></div>'; }).join('') +
        '<button class="btn primary wide" id="rb-go">Compare with the model</button></div><div id="rb-out"></div></div></div>';
    }
    $('#view-models').innerHTML = html;
    CH.render($('#m-chart'), pr, { compact: true });
    $('#m-back').addEventListener('click', function () { S.modelOpen = null; S.compareText = null; paintModels(); });
    $('#view-models').querySelectorAll('[data-mm]').forEach(function (b) { b.addEventListener('click', function () { S.modelMode = b.dataset.mm; paintModels(); }); });
    if (S.modelMode === 'dissect') {
      var right = 0, tries = 0;
      $('#view-models').querySelectorAll('[data-role]').forEach(function (b) {
        b.addEventListener('click', function () {
          var i = +b.dataset.i, box = $('#view-models').querySelector('.mpara[data-i="' + i + '"]');
          if (!box.classList.contains('hide')) return;
          tries++;
          var ok = paras[i].role === b.dataset.role;
          b.classList.add(ok ? 'right' : 'wrong');
          if (ok) { right++; box.classList.remove('hide'); box.classList.add(paras[i].role); }
          $('#m-score').textContent = right + ' of ' + paras.length + ' paragraphs identified' + (tries > right ? ' (' + (tries - right) + ' wrong taps)' : '') + '.';
        });
      });
    }
    if (S.modelMode === 'rebuild') {
      $('#rb-go').addEventListener('click', function () {
        var mine = [0, 1, 2, 3].map(function (i) { return $('#rb' + i).value.trim(); });
        var pre = W.preflight(mine.filter(Boolean).join('\n\n'), pr);
        $('#rb-out').innerHTML = paras.map(function (pg, i) { return '<div class="diffpara"><b>Yours · ' + esc(ROLE_NAME[pg.role] || pg.role) + '</b>' + esc(mine[i] || '—') + '</div><div class="diffpara" style="background:var(--ok-soft)"><b>Model · ' + esc(ROLE_NAME[pg.role] || pg.role) + '</b>' + esc(pg.text) + '</div>'; }).join('') +
          '<div class="card preflight"><div class="pf-h"><b>The Ten Wards on your version</b><span class="pill ' + (pre.bad ? 'bad' : pre.warn ? 'gold' : 'good') + '">' + esc(pre.summary) + '</span></div>' + pre.rows.filter(function (r) { return r.status !== 'ok'; }).map(function (r) { return '<div class="pf-row ' + r.status + '"><span class="pf-dot"></span><div><b>' + esc(r.label) + '</b><p>' + esc(r.note) + '</p></div></div>'; }).join('') + '</div>';
      });
    }
  }

  /* =====================================================================
     FAULT LIST
     ===================================================================== */
  /* Which sub-module an item belongs to. A systems-check question is sent to
     the sub-module of its module that teaches the same error tag. */
  var ITEM_SUB = null;
  function itemSubId(id) {
    if (!ITEM_SUB) {
      ITEM_SUB = {};
      C.TOPICS.forEach(function (t) {
        t.levels.forEach(function (lv) {
          var tagSub = {};
          lv.subs.forEach(function (sb) { sb.items.forEach(function (it) { ITEM_SUB[it.id] = sb.id; if (!tagSub[it.tag]) tagSub[it.tag] = sb.id; }); });
          (lv.check.items || []).forEach(function (it) { ITEM_SUB[it.id] = tagSub[it.tag] || lv.subs[0].id; });
        });
      });
    }
    return ITEM_SUB[id];
  }
  /* The lessons to go back to, built from the questions this student missed:
     one group per module (the costliest first), the module's podcast and
     video beside it, and a row for each sub-module with its missed count. */
  function faultChecklist(all, due) {
    var dueSet = {}; due.forEach(function (id) { dueSet[id] = 1; });
    var byTopic = {}, order = [];
    all.forEach(function (id) {
      var sb = E.Bank.sub(itemSubId(id));
      if (!sb) return;
      var tid = sb.topicId;
      if (!byTopic[tid]) { byTopic[tid] = { n: 0, subs: {}, subOrder: [] }; order.push(tid); }
      var g = byTopic[tid]; g.n++;
      if (!g.subs[sb.id]) { g.subs[sb.id] = { n: 0, due: 0 }; g.subOrder.push(sb.id); }
      g.subs[sb.id].n++; if (dueSet[id]) g.subs[sb.id].due++;
    });
    if (!order.length) return '';
    order.sort(function (a, b) { return byTopic[b].n - byTopic[a].n; });
    var html = '<div class="sect-h" style="margin-top:22px"><div><h2 style="font-size:1.1rem">Lessons to go back to</h2><p>Built from the questions you missed. Listen to the class on the wireless first, then reopen the lesson.</p></div></div><div class="fx-groups">';
    order.forEach(function (tid) {
      var t = E.Bank.topic(tid), g = byTopic[tid];
      if (!t) return;
      html += '<div class="step"><div class="step-h"><span class="step-n">' + t.n + '</span><span class="step-t"><span class="step-name">' + esc(t.name) + '</span><span class="step-s">' + g.n + (g.n === 1 ? ' question' : ' questions') + ' in the Mending Room</span></span></div>' +
        '<div class="step-b"><div class="ckgroup">' + mediaDrop('fx-' + tid) + '<div class="ckgrid">' + ckMedia(t, 'fx-' + tid) + '<div class="ckstack">' +
        g.subOrder.map(function (sid) {
          var sb = E.Bank.sub(sid), c = g.subs[sid];
          return '<button class="ckrow" data-fx-sub="' + sid + '"><span class="ck-box"></span><span class="ck-txt"><span class="ck-name">' + esc(sb.name) + '</span><span class="ck-sub">' + esc(t.code) + ' · ' + c.n + (c.n === 1 ? ' question' : ' questions') + ' missed' + (c.due ? ' · ' + c.due + ' due now' : '') + '</span></span><span class="ck-go">open →</span></button>';
        }).join('') + '</div></div></div></div></div>';
    });
    return html + '</div>';
  }

  function paintFaults() {
    var due = P.dueReview(S.p), all = Object.keys(S.p.review).filter(function (id) { return E.Bank.item(id); });
    var html = '<div class="sect-h"><div><h2>Mending Room</h2><p>Every question you get wrong is brought here and comes back a day or two later. Get one right twice in a row and it is mended for good. The gap is the point.</p></div></div>';
    if (!all.length) html += '<div class="card empty">The workbench is empty. Every question you have answered wrong has been mended.</div>';
    else {
      html += '<div class="card" style="padding:var(--pad);display:flex;flex-direction:column;gap:12px"><div style="display:flex;gap:14px;flex-wrap:wrap"><span class="pill' + (due.length ? ' bad' : ' good') + '">' + due.length + ' due now</span><span class="pill">' + all.length + ' on the bench</span><span class="pill gold">' + (S.p.reclaimed || 0) + ' mended</span></div>';
      var tagCount = {}; all.forEach(function (id) { var t = E.Bank.item(id).tag; tagCount[t] = (tagCount[t] || 0) + 1; });
      html += '<div style="display:flex;flex-direction:column;gap:7px">' + Object.keys(tagCount).sort(function (a, b) { return tagCount[b] - tagCount[a]; }).map(function (t) { return '<div style="display:flex;justify-content:space-between;gap:12px;font-size:.9rem"><span>' + esc((C.REMEDIATION[t] || {}).name || t) + partnerLink(t) + '</span><span style="color:var(--ink-3);font-family:var(--f-mono);font-size:.82rem">' + tagCount[t] + '</span></div>'; }).join('') + '</div>';
      html += due.length ? '<button class="btn primary wide" id="fx-go">Mend ' + Math.min(due.length, 12) + ' now</button>' : '<p class="tiny">Nothing is due yet. Questions come back after a day or two.</p>';
      html += '</div>';
      html += faultChecklist(all, due);
    }
    $('#view-faults').innerHTML = html;
    wireMedia($('#view-faults'));
    $('#view-faults').querySelectorAll('[data-fx-sub]').forEach(function (b) { b.addEventListener('click', function () { S.returnTo = 'faults'; openSub(b.dataset.fxSub); }); });
    var g = $('#fx-go');
    if (g) g.addEventListener('click', function () { S.returnTo = 'faults'; startRun('faults', E.shuffle(due).slice(0, 12).map(E.Bank.item), { title: 'Mending Room' }); });
  }

  /* =====================================================================
     THE REPORT CARD
     ===================================================================== */
  function trackTarget() { return tier() === 'C1' ? 7.5 : tier() === 'B1' ? 6 : 7; }
  function trajectory(reports) {
    var pts = reports.filter(function (r) { return r.bands && r.bands.overall; });
    if (pts.length < 2) return '';
    var W_ = 600, H_ = 150, padL = 34, padB = 22, padT = 10, target = trackTarget();
    var x = function (i) { return padL + (W_ - padL - 10) * i / (pts.length - 1); }, y = function (b) { return padT + (H_ - padT - padB) * (1 - (b - 4) / 5); };
    var html = '<svg class="trajectory" viewBox="0 0 ' + W_ + ' ' + H_ + '">';
    [4, 5, 6, 7, 8, 9].forEach(function (b) { html += '<line x1="' + padL + '" x2="' + (W_ - 10) + '" y1="' + y(b) + '" y2="' + y(b) + '" stroke="var(--rule-soft)"/><text x="' + (padL - 6) + '" y="' + (y(b) + 4) + '" font-size="10" text-anchor="end" fill="var(--ink-3)" font-family="var(--f-mono)">' + b + '</text>'; });
    html += '<line x1="' + padL + '" x2="' + (W_ - 10) + '" y1="' + y(target) + '" y2="' + y(target) + '" stroke="var(--gold)" stroke-dasharray="4 4"/><text x="' + (W_ - 12) + '" y="' + (y(target) - 4) + '" font-size="9" text-anchor="end" fill="var(--gold)" font-family="var(--f-mono)">track target ' + target.toFixed(1) + '</text>';
    if (target < 7.5) html += '<line x1="' + padL + '" x2="' + (W_ - 10) + '" y1="' + y(7.5) + '" y2="' + y(7.5) + '" stroke="var(--rule)" stroke-dasharray="2 5"/><text x="' + (W_ - 12) + '" y="' + (y(7.5) - 4) + '" font-size="9" text-anchor="end" fill="var(--ink-3)" font-family="var(--f-mono)">Almanac 7.5</text>';
    html += '<path d="' + pts.map(function (r, i) { return (i ? 'L' : 'M') + x(i) + ' ' + y(r.bands.overall); }).join('') + '" fill="none" stroke="var(--accent)" stroke-width="2.5"/>';
    pts.forEach(function (r, i) { html += '<circle cx="' + x(i) + '" cy="' + y(r.bands.overall) + '" r="4.5" fill="var(--accent)"><title>' + esc(typeName(r.type) + ' · ' + fmtBand(r.bands.overall)) + '</title></circle>'; });
    return html + '</svg>';
  }
  /* Only marks T.Chris has released count towards the best band, merits and the story gates;
     an AI estimate he lets her see is shown, never counted (review, Oct 2026). */
  function absorbMarks(reps) {
    var changed = false;
    (reps || []).forEach(function (rp) { if (rp.released && rp.teacher && rp.teacher.bands) { if (P.applyBands(S.p, rp.id, rp.teacher.bands)) changed = true; } });
    return changed;
  }
  function bandsOf(rp) { return rp.released && rp.teacher && rp.teacher.bands ? rp.teacher.bands : (rp.aiVisible && rp.ai && rp.ai.bands ? rp.ai.bands : null); }
  /* Official ielts.org CEFR alignment for a band (no finer splits). */
  function cefrOf(b) { b = Number(b) || 0; return b >= 8.5 ? 'C2' : b >= 7 ? 'C1' : b >= 5.5 ? 'B2' : b >= 4 ? 'B1' : 'below B1'; }
  function paintRecord() {
    var p = S.p;
    var html = '<div class="sect-h"><div><h2>Report Card</h2><p>Your reports, the bands the examiners gave them, every class, and every keepsake.</p></div></div>';
    html += '<div class="card" style="padding:var(--pad);margin-bottom:14px"><h3 style="margin-bottom:8px">Reports</h3><div id="rec-list" class="replist"><p class="tiny">Loading…</p></div></div>';
    html += '<div class="card" style="padding:var(--pad);margin-bottom:14px"><h3 style="margin-bottom:10px">Classes</h3><div class="sysgrid">' + C.TOPICS.map(function (t) { var lv = t.levels[0], ck = p.checks[lv.check.id], green = ck && ck.best >= E.PASS_CHECK; return '<div class="systile' + (green ? ' done' : '') + '"><b>' + esc(t.name) + '</b><span>' + esc(t.code) + ' · ' + P.topicPct(p, t) + '%</span></div>'; }).join('') + '</div></div>';
    html += (ST && window.STORY ? '<div class="card" style="padding:var(--pad);margin-bottom:14px"><h3 style="margin-bottom:10px">Keepsakes from the story</h3>' + ST.keepsakesHtml(p) + '</div>' : '');
    html += '<div class="card" style="padding:var(--pad)"><h3 style="margin-bottom:10px">Keepsakes</h3><div class="awards">' + C.BADGES.map(function (b) { var got = p.badges.indexOf(b.id) >= 0; return '<div class="award ' + (got ? 'got' : 'locked') + '"><span class="award-i">' + (got ? '★' : '·') + '</span><span><span class="award-n">' + esc(b.name) + '</span><span class="award-p">' + esc(b.perk) + '</span><span class="award-h">' + esc(b.how) + '</span></span></div>'; }).join('') + '</div></div>';
    $('#view-record').innerHTML = html;
    /* Oct 2026 (handover item 6): the list is painted at once from this device's copy (the report summaries on
       the progress object, plus any report still waiting in the send queue), then replaced by the class server's
       list, which carries the marks. On the live Sheet that reply takes 4–6 s; nothing waits for it now. */
    var local = localReportList(p);
    paintRecList(local, true);
    api.reports(p.studentId).then(function (r) {
      var host = $('#rec-list'); if (!host || !document.body.contains(host)) return;
      if (!r || !r.reports) { var note = $('#rec-sync'); if (note) note.textContent = 'The class server did not answer: this is the copy on this device. Marks appear when it answers.'; return; }
      var reps = r.reports.slice().sort(function (a, b) { return a.ts < b.ts ? 1 : -1; });
      /* a report still in the send queue is not on the server yet: keep it in the list */
      var have = {}; reps.forEach(function (x) { have[x.id] = 1; });
      local.forEach(function (x) { if (x._queued && !have[x.id]) reps.push(x); });
      reps.sort(function (a, b) { return a.ts < b.ts ? 1 : -1; });
      S.reports = reps;
      if (absorbMarks(reps)) { P.checkBadges(p); paintHeader(); syncSoon(); }
      paintRecList(reps, false);
    });
  }
  function localReportList(p) {
    var q = (api.queuedReports ? api.queuedReports() : []).filter(function (x) { return x && x.studentId === p.studentId; });
    var byId = {}, out = [];
    q.forEach(function (x) { var o = {}, k; for (k in x) o[k] = x[k]; o._queued = true; byId[o.id] = o; out.push(o); });
    (p.reports || []).forEach(function (sm) {
      if (!sm || !sm.id || byId[sm.id]) return;
      out.push({ id: sm.id, ts: sm.ts, promptId: sm.promptId, type: sm.type, mode: sm.mode, words: sm.words, seconds: sm.seconds, kind: sm.kind, uiMode: sm.uiMode,
        preflight: { bad: sm.bad || 0, warn: sm.warn || 0 }, _local: true, _bands: sm.bands || null });
    });
    out.sort(function (a, b) { return String(a.ts) < String(b.ts) ? 1 : -1; });
    S.reports = out;
    return out;
  }
  function recBands(rp) { return bandsOf(rp) || rp._bands || null; }
  function paintRecList(reps, fromDevice) {
    var host = $('#rec-list'); if (!host) return;
    var sync = fromDevice && api.intendsCloud && api.intendsCloud() ? '<p class="tiny" id="rec-sync" role="status">Checking for marks…</p>' : '';
    if (!reps.length) { host.innerHTML = fromDevice && sync ? sync : '<p class="tiny">No reports yet. Open the Scriptorium and write one.</p>'; return; }
    host.innerHTML = sync + trajectory(reps.slice().reverse().map(function (rp) { return { type: rp.type, bands: recBands(rp) }; })) +
      reps.map(function (rp) {
        var bands = recBands(rp), pr = promptOf(rp.promptId) || {};
        return '<button class="rep" data-r="' + esc(rp.id) + '"><span class="rep-t"><span class="rep-n">' + esc(pr.title || rp.promptId) + '</span><span class="rep-s">' + esc(String(rp.ts).slice(0, 10) + ' · ' + typeName(rp.type) + ' · ' + (rp.mode || pr.mode || '') + ' · ' + rp.words + ' words · ' + mmss(rp.seconds || 0) + ' · ' + (rp.kind || 'practice') + (rp.preflight ? ' · ' + rp.preflight.bad + ' red' : '') + (rp._queued ? ' · waiting to send' : '')) + '</span></span><span class="rep-b">' + (bands ? fmtBand(bands.overall) : (rp.status === 'submitted' || rp._local || rp._queued ? '…' : '—')) + '</span></button>';
      }).join('');
    host.querySelectorAll('[data-r]').forEach(function (b) { b.addEventListener('click', function () {
      var rp = (S.reports || []).filter(function (x) { return x.id === b.dataset.r; })[0];
      if (rp && rp._local && !rp.text) { toast('This report is still coming from the class server. Try again in a moment.'); return; }
      openReport(b.dataset.r);
    }); });
  }
  /* 12 Nov 2026 (docs/AI-PANEL-MARKING.md §6): the feedback from the examiners' panel, as T.Chris returned it.
     One card per criterion, her strengths and what to improve (her own words quoted), the quoted errors,
     the next gate and the comment. Empty fields are skipped; everything is plain text. */
  var CRIT_NAME = { ta: 'Task Achievement', cc: 'Coherence and Cohesion', lr: 'Lexical Resource', gra: 'Grammatical Range and Accuracy' };
  function fbText(s) { return s == null ? '' : String(s).trim(); }
  function richFeedback(mark, errsHtml) {
    var b = mark.bands || {}, crit = mark.criteria || {}, h = '';
    ['ta', 'cc', 'lr', 'gra'].forEach(function (k) {
      var c = crit[k] || {}, met = fbText(c.met), notMet = fbText(c.notMet), toNext = fbText(c.toNext);
      if (!met && !notMet && !toNext) return;
      var band = c.band != null ? Number(c.band) : Number(b[k]);
      var nx = c.next != null ? Number(c.next) : (band >= 9 ? 9 : Math.floor(band) + 1);
      var nxs = isFinite(nx) ? String(nx) : '';
      h += '<div class="fb-crit"><div class="fb-crit-h"><b>' + CRIT_NAME[k] + '</b><span>Band ' + fmtBand(isFinite(band) ? band : null) + '</span></div>' +
        (met ? '<p><i>What you did</i>' + esc(met) + '</p>' : '') +
        (notMet ? '<p><i>Why not Band ' + esc(nxs) + ' yet</i>' + esc(notMet) + '</p>' : '') +
        (toNext ? '<p><i>To reach Band ' + esc(nxs) + '</i>' + esc(toNext) + '</p>' : '') + '</div>';
    });
    var st = (mark.strengths || []).filter(function (x) { return x && (fbText(x.point) || fbText(x.quote)); });
    if (st.length) h += '<h4 class="fb-h">Your strengths</h4><ul class="fb-list">' + st.map(function (x) { return '<li>' + esc(fbText(x.point)) + (fbText(x.quote) ? '<q>' + esc(fbText(x.quote)) + '</q>' : '') + '</li>'; }).join('') + '</ul>';
    var im = (mark.improvements || []).filter(function (x) { return x && (fbText(x.point) || fbText(x.quote) || fbText(x.fix)); });
    if (im.length) h += '<h4 class="fb-h">To improve</h4><ul class="fb-list">' + im.map(function (x) { return '<li>' + esc(fbText(x.point)) + (fbText(x.quote) ? '<q>' + esc(fbText(x.quote)) + '</q>' : '') + (fbText(x.fix) ? '<span class="fb-fix">Try: ' + esc(fbText(x.fix)) + '</span>' : '') + '</li>'; }).join('') + '</ul>';
    if (errsHtml) h += '<h4 class="fb-h">Mistakes to fix</h4>' + errsHtml;
    if (fbText(mark.nextGate)) h += '<p class="tiny" style="margin-top:10px"><b>Your next step:</b> ' + esc(fbText(mark.nextGate)) + '</p>';
    if (fbText(mark.comment)) h += '<div class="comment" style="margin-top:10px">' + esc(mark.comment) + '</div>';
    return h;
  }
  function openReport(id) {
    var rp = (S.reports || []).filter(function (x) { return x.id === id; })[0];
    if (!rp) return;
    var pr = promptOf(rp.promptId) || {}, model = modelFor(rp.promptId);
    var mark = rp.released && rp.teacher && rp.teacher.bands ? rp.teacher : (rp.aiVisible && rp.ai ? rp.ai : null);
    var html = '<div class="play"><div class="play-top"><button class="btn ghost sm" id="rp-back">← Report Card</button><span style="flex:1"></span><span class="qcount">' + esc(String(rp.ts).slice(0, 10)) + '</span></div><div id="rp-chart"></div>' +
      '<div class="model">' + W.paragraphs(rp.text).map(function (t) { return '<div class="mpara">' + esc(t) + '</div>'; }).join('') + '</div>';
    if (mark) {
      var b = mark.bands;
      var errsHtml = mark.errors && mark.errors.length ? '<div class="errs" style="margin-top:10px">' + mark.errors.map(function (e) { var rem = C.REMEDIATION[e.tag] || {}; return '<div class="err"><b>' + esc(rem.name || e.tag) + '</b><q>' + esc(e.quote) + '</q> → ' + esc(e.fix) + partnerLink(e.tag) + '</div>'; }).join('') + '</div>' : '';
      html += '<div class="card preflight"><div class="pf-h"><b>' + (rp.released ? 'Marked by T.Chris' : 'The examiners\' estimate') + '</b><span class="pill gold">around ' + esc(cefrOf(b.overall)) + '</span></div><div class="bands">' +
        ['ta', 'cc', 'lr', 'gra'].map(function (k) { return '<div class="band"><b>' + fmtBand(b[k]) + '</b><span>' + k.toUpperCase() + '</span></div>'; }).join('') + '<div class="band overall"><b>' + fmtBand(b.overall) + '</b><span>Overall</span></div></div>' +
        (mark.criteria ? richFeedback(mark, errsHtml) :
        (mark.nextGate ? '<p class="tiny" style="margin-top:8px"><b>Next gate:</b> ' + esc(mark.nextGate) + '</p>' : '') +
        (mark.comment ? '<div class="comment">' + esc(mark.comment) + '</div>' : '') + errsHtml) + '</div>';
    } else {
      html += '<div class="card preflight"><div class="pf-h"><b>The Ten Wards at submission</b><span class="pill ' + (rp.preflight && rp.preflight.bad ? 'bad' : 'good') + '">' + (rp.preflight ? rp.preflight.bad + ' red · ' + rp.preflight.warn + ' amber' : '') + '</span></div>' + ((rp.preflight && rp.preflight.rows) || []).filter(function (r) { return r.status !== 'ok'; }).map(function (r) { return '<div class="pf-row ' + r.status + '"><span class="pf-dot"></span><div><b>' + esc(r.label) + '</b></div></div>'; }).join('') + '<p class="tiny" style="margin-top:8px">T.Chris has not released a mark for this report yet.</p></div>';
    }
    html += '<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:12px">' + (model ? '<button class="btn primary" id="rp-model">Compare with the model →</button>' : '') + '<button class="btn" id="rp-copy">Copy report</button><button class="btn ghost" id="rp-again">Write it again</button></div></div>';
    $('#view-record').innerHTML = html;
    CH.render($('#rp-chart'), pr, { compact: true });
    $('#rp-back').addEventListener('click', paintRecord);
    var rm = $('#rp-model'); if (rm) rm.addEventListener('click', function () { S.modelOpen = model.id; S.modelMode = 'compare'; S.compareText = rp.text; show('models'); });
    $('#rp-copy').addEventListener('click', function () { try { navigator.clipboard.writeText(rp.text); toast('Report copied.'); } catch (e) { prompt('Copy your report', rp.text); } });
    $('#rp-again').addEventListener('click', function () { startWrite({ promptId: rp.promptId, uiMode: 'exam', minutes: 20, kind: 'practice' }); });
    window.scrollTo({ top: 0 });
  }

  /* =====================================================================
     THE DUELLING HALL (bootcamp.js): the four-paragraph plan applied to one chart, step by step
     ===================================================================== */
  var BC = window.Bootcamp;
  function bootState() { if (!S.p.bootcamp) S.p.bootcamp = { points: 0, missions: {} }; return S.p.bootcamp; }
  function paintBootcamp() {
    var bs = bootState(), rank = BC.rankFor(bs.points), nxt = BC.nextRank(bs.points);
    var cleared = Object.keys(bs.missions).filter(function (k) { return bs.missions[k].passed; }).length;
    var html = '<div class="sect-h"><div><h2>Duelling Hall</h2><p>One chart, the whole plan, one decision at a time: the clock, triage, the big picture, grouping, the introduction, the overview, the details and the Ten Wards. Every question is a drop-down. Hints cost ' + BC.POINTS.hint + ' points; a correct second choice earns ' + BC.POINTS.second + '. Win a duel at ' + Math.round(BC.POINTS.pass * 100) + '%; answering every question at 50% or more completes the chapter mission.</p></div></div>';
    html += '<div class="gates" style="grid-template-columns:repeat(2,1fr)"><div class="gate"><span>Duelling rank</span><b>' + esc(rank.name) + '</b><small>' + bs.points + ' points' + (nxt ? ' · ' + (nxt.min - bs.points) + ' to ' + esc(nxt.name) : ' · top rank') + '</small><div class="bar-line gold"><span style="width:' + (nxt ? Math.round(100 * (bs.points - rank.min) / (nxt.min - rank.min)) : 100) + '%"></span></div></div><div class="gate"><span>Duels won</span><b>' + cleared + '</b><small>of ' + C.PROMPTS.length + ' charts · win at ' + Math.round(BC.POINTS.pass * 100) + '%</small></div></div>';
    html += '<div class="card" style="padding:14px 16px;margin-bottom:16px"><p class="kicker">The Ten Wards</p><ol class="bc-list">' + BC.CHECKLIST.map(function (c) { return '<li>' + esc(c) + '</li>'; }).join('') + '</ol></div>';
    /* 10 Nov 2026: one suggested duel on top (a chart not yet won, nearest her track's level), so she does not scan the whole list */
    var wonMap = {}; Object.keys(bs.missions).forEach(function (k) { if (bs.missions[k].passed) wonMap[k] = 1; });
    var sgd = suggestPrompt('', wonMap);
    if (sgd && !wonMap[sgd.id]) html += '<button class="resume" id="bc-suggest"><span class="resume-t"><span class="kicker">' + (cleared ? 'Your next duel' : 'Your first duel') + '</span><span class="resume-n">' + esc(sgd.title) + '</span><span class="resume-s">' + typeName(sgd.type) + ' · ' + sgd.mode + ' · ' + sgd.level + '. Or choose any chart below.</span></span><span class="resume-go">Duel →</span></button>';
    var order = C.PROMPTS.slice().sort(function (a, b) { var L = { A2: 0, B1: 1, B2: 2, C1: 3 }; return (L[a.level] - L[b.level]) || a.title.localeCompare(b.title); });
    html += '<div class="promptgrid">' + order.map(function (pr) {
      var m = bs.missions[pr.id];
      return '<button class="pcard' + (m && m.passed ? ' done' : '') + '" data-bc="' + pr.id + '"><span class="pcard-t">' + esc(pr.title) + '</span><span class="pcard-m"><span class="pill">' + typeName(pr.type) + '</span><span class="pill gold">' + pr.mode + '</span><span class="pill">' + pr.level + '</span>' + (m ? '<span class="pill' + (m.passed ? ' good' : ' bad') + '">best ' + m.best + '%</span>' : '') + '</span><span class="pcard-r">' + esc(pr.rubric) + '</span></button>';
    }).join('') + '</div>';
    $('#view-bootcamp').innerHTML = html;
    var bsg = $('#bc-suggest'); if (bsg) bsg.addEventListener('click', function () { startBootcamp(sgd.id); });
    $('#view-bootcamp').querySelectorAll('[data-bc]').forEach(function (b) { b.addEventListener('click', function () { startBootcamp(b.dataset.bc); }); });
  }
  function startBootcamp(promptId) {
    show('bootrun');
    S.boot = BC.mount($('#view-bootrun'), { prompt: promptId,
      onQuit: function () { S.boot = null; show('bootcamp'); },
      onAnswer: function (a) {
        var t = S.p.stats.byTag[a.tag] || (S.p.stats.byTag[a.tag] = { a: 0, c: 0 });
        t.a++; if (a.correct) t.c++;
        S.p.stats.seen++; if (a.correct) S.p.stats.correct++;
        S.p.xp += a.gain; S.sessItems++; if (a.correct) S.sessCorrect++;
        api.enqueue([{ ts: new Date().toISOString(), studentId: S.p.studentId, itemId: 'bc-' + a.promptId + '-' + a.id, topic: 'bootcamp', level: '', type: 'choose', tag: a.tag, cefr: '', correct: a.correct ? 1 : 0, ms: 0, hinted: a.hinted ? 1 : 0, fast: 0, mode: 'bootcamp', given: a.second ? 'second choice' : 'first choice', expected: '' }]);
        paintHeader(); syncSoon();
      },
      onDone: function (res) {
        S.boot = null;
        var bs = bootState(), pctScore = Math.round(100 * res.points / res.total);
        var m = bs.missions[res.promptId] || (bs.missions[res.promptId] = { best: 0, attempts: 0 });
        m.attempts++; if (pctScore > m.best) m.best = pctScore; m.passed = m.passed || res.passed; m.at = new Date().toISOString();
        /* WP14: a duel taken through every step is COMPLETED; the story's first-duel mission and the Duelling Champion badge accept completed && best >= 50 (story.js / engine.js) */
        if (res.completed) m.completed = true;
        var before = BC.rankFor(bs.points).name;
        bs.points += res.points;
        var after = BC.rankFor(bs.points);
        if (res.passed) S.p.xp += 60;
        var earned = P.checkBadges(S.p);
        paintHeader(); sync();
        var pr = promptOf(res.promptId) || {};
        $('#view-bootrun').innerHTML = '<div class="play"><div class="card result"><div class="score-ring" style="--p:' + pctScore + '"><i>' + pctScore + '%</i></div><h3>' + (res.passed ? 'Duel won' : res.counts ? 'Duel completed: fight it again to win' : 'Duel lost: fight it again') + '</h3><p>' + res.points + ' of ' + res.total + ' points on ' + esc(pr.title) + '. ' + (res.passed ? '' : res.counts ? 'You need ' + Math.round(BC.POINTS.pass * 100) + '% to win; ' + pctScore + '% completes the chapter mission. ' : 'You need ' + Math.round(BC.POINTS.pass * 100) + '% to win and ' + Math.round((BC.POINTS.complete || 0.5) * 100) + '% to complete the chapter mission. ') + (after.name !== before ? 'You are now ' + esc(after.name) + '!' : 'Duelling rank: ' + esc(after.name) + ' (' + bs.points + ' points).') + '</p>' +
          (function () { var seen = {}, miss = res.log.filter(function (l) { if (l.correct || seen[l.tag]) return false; seen[l.tag] = 1; return true; }); return miss.length ? '<div class="misslist">' + miss.map(function (l) { var rem = C.REMEDIATION[l.tag] || {}; return '<div class="miss"><b>' + esc(rem.name || l.tag) + '</b>' + esc(rem.principle || '') + '</div>'; }).join('') + '</div>' : ''; })() +
          '<div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center">' + (function () { var o = S.trail && ST && ST.onward ? ST.onward(S.p) : null; if (o && o.kind === 'view' && o.view === 'bootcamp') o = null; S.bootOnward = !!o; return o ? onwardBtn(o) : ''; })() + '<button class="btn' + (S.bootOnward ? '' : ' primary') + '" id="bc-back">Back to the Duelling Hall</button><button class="btn" id="bc-again">Duel again</button><button class="btn" id="bc-write">Write this report in the Scriptorium</button></div></div></div>';
        $('#bc-back').addEventListener('click', function () { show('bootcamp'); });
        wireOnward();
        $('#bc-again').addEventListener('click', function () { startBootcamp(res.promptId); });
        $('#bc-write').addEventListener('click', function () { startWrite({ promptId: res.promptId, uiMode: 'low', minutes: 20, kind: 'practice' }); });
        if (earned.length) S.celebrateTimer = setTimeout(function () { celebrate(earned[0], earned.slice(1)); }, 600);
      } });
  }

  /* =====================================================================
     ASSEMBLY (projector games)
     ===================================================================== */
  var L = { round: null, team: '', posts: 0 };
  function paintLive() {
    /* WS-B */ /* Assembly v2 (assembly.js): round engine with choice / post / data-checked / bid / checklist rounds.
       The text-only Assembly below stays as the fallback when assembly.js is not loaded. */
    if (window.Assembly && window.Assembly.mountLive) { window.Assembly.mountLive($('#view-live'), window.PCHost, { api: api, toast: toast }); return; }
    /* /WS-B */
    var html = '<div class="sect-h"><div><h2>Assembly</h2><p>T.Chris shows a chart on the projector and a round code. Enter the code and your team name, then post your team\'s sentences.</p></div></div>';
    if (!L.round) {
      html += '<div class="card settings"><div class="field"><label for="lv-code">Round code</label><input id="lv-code" type="text" placeholder="e.g. L7K2Q" spellcheck="false" style="text-transform:uppercase"></div><div class="field"><label for="lv-team">Team name</label><input id="lv-team" type="text" placeholder="e.g. Team Compass" value="' + esc(L.team) + '"></div><div id="lv-msg" class="msg bad hidden"></div><button class="btn primary" id="lv-join">Join</button></div>';
      $('#view-live').innerHTML = html;
      $('#lv-join').addEventListener('click', function () {
        var code = $('#lv-code').value.trim().toUpperCase(), team = $('#lv-team').value.trim();
        if (!code || !team) { $('#lv-msg').classList.remove('hidden'); $('#lv-msg').textContent = 'Enter the code and a team name.'; return; }
        api.projector('list', { round: code }).then(function (r) {
          var rd = ((r && r.posts) || []).filter(function (x) { return x.kind === 'round' && x.round === code; })[0];
          if (!rd) { $('#lv-msg').classList.remove('hidden'); $('#lv-msg').textContent = 'No live round with that code. Check the projector.'; return; }
          L.round = rd; L.team = team; L.posts = 0; paintLive();
        });
      });
      return;
    }
    var pr = promptOf(L.round.promptId);
    html += '<div class="card settings"><p class="kicker">Round ' + esc(L.round.round) + ' · ' + esc(L.round.game) + ' · ' + esc(L.team) + '</p><div id="lv-chart"></div><div class="field"><label for="lv-text">Your sentence(s)</label><textarea id="lv-text" class="ftext" rows="4" spellcheck="false"></textarea></div><div style="display:flex;gap:8px"><button class="btn primary" id="lv-post">Post to the projector</button><button class="btn ghost" id="lv-leave">Leave</button></div><p class="tiny" id="lv-n">' + (L.posts ? L.posts + ' posted.' : '') + '</p></div>';
    $('#view-live').innerHTML = html;
    CH.render($('#lv-chart'), pr, { compact: true });
    $('#lv-post').addEventListener('click', function () {
      var t = $('#lv-text').value.trim(); if (!t) return;
      api.projector('post', { kind: 'post', id: uid('P'), round: L.round.round, team: L.team, studentId: S.p.studentId, text: t.slice(0, 900), ts: new Date().toISOString() }).then(function (res) { if (res && res.ok === false) { toast('Not posted: ' + (res.error || 'try again')); return; } L.posts++; $('#lv-text').value = ''; $('#lv-n').textContent = L.posts + ' posted.'; toast('Posted.'); });
    });
    $('#lv-leave').addEventListener('click', function () { L.round = null; paintLive(); });
  }

  /* =====================================================================
     YOUR TRUNK (settings)
     ===================================================================== */
  function paintSettings() {
    var theme = document.documentElement.getAttribute('data-theme') || 'auto';
    var THEME_NAME = { auto: 'Follow the device', light: 'Parchment', dark: 'Night castle' };
    var h = ST ? ST.house(S.p) : null, ss = ST ? ST.ensure(S.p) : null;
    var unlocked = ss && ss.unlockedTo >= (ST.chapters().length || 8);
    $('#view-settings').innerHTML = '<div class="sect-h"><div><h2>Your Trunk</h2><p>Your track, the look of the castle, and the things T.Chris set for you.</p></div></div><div class="card settings">' +
      (h ? '<div class="field"><label>Your house</label><p style="display:flex;align-items:center;gap:10px">' + ST.crestSvg(h.id, 32) + '<span><b>' + esc(h.name) + '</b> · ' + esc(h.critName) + ' · ' + esc(h.values) + '<br><span class="tiny">' + (ss.sort && ss.sort.carried ? 'Carried over from last term' : 'Sorted ' + esc(String((ss.sort || {}).at || '').slice(0, 10))) + ' · ' + esc(h.head) + '</span></span></p></div>' : '') +
      (ST ? '<div class="field"><label>Your story</label><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn sm' + (!ST.returning(S.p) ? ' primary' : '') + '" data-ret="0">New to Quillmoor</button><button class="btn sm' + (ST.returning(S.p) ? ' primary' : '') + '" data-ret="1">Back for a second term</button></div><p class="tiny">Students who studied Task 2 at Quillmoor see the "second term" pages in chapter 1. Your progress is the same either way.</p></div>' : '') +
      '<div class="field"><label>Track</label><div style="display:flex;gap:8px;flex-wrap:wrap">' + ['B1', 'B2', 'C1'].map(function (t) { return '<button class="btn sm' + (tier() === t ? ' primary' : '') + '" data-tier-set="' + t + '">' + esc(TRACKS[t]) + ' (' + t + ')</button>'; }).join('') + '</div><p class="tiny">The track sets the level of a new spellbook page and the target line on your Report Card. Everyone aims at 7.5 in the end; T.Chris may ask you to change track.</p></div>' +
      '<div class="field"><label>Look</label><div style="display:flex;gap:8px;flex-wrap:wrap">' + ['auto', 'light', 'dark'].map(function (t) { return '<button class="btn sm' + (theme === t ? ' primary' : '') + '" data-theme-set="' + t + '">' + THEME_NAME[t] + '</button>'; }).join('') + '</div></div>' +
      '<div class="field"><label>AI coaching in the Workshop</label><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn sm' + (!S.p.labAiOff ? ' primary' : '') + '" data-ai-set="1">On</button><button class="btn sm' + (S.p.labAiOff ? ' primary' : '') + '" data-ai-set="0">Off</button></div><p class="tiny">Off means the Spellbook Workshop uses its quick checks and data checks only, with no AI coach. T.Chris may ask you to switch it.</p></div>' +
      '<div class="field"><label>Lesson explanations</label><div style="display:flex;gap:8px;flex-wrap:wrap">' + LVLS.map(function (l) { return '<button class="btn sm' + (explainLevel() === l ? ' primary' : '') + '" data-lvl-set="' + l + '">' + l + '</button>'; }).join('') + '</div><p class="tiny">The level of English used to explain each lesson, and read aloud by Sonia. C1 is the full explanation. You can also change it on any lesson page.</p></div>' +
      '<div class="field"><label for="s-url">Class server address</label><input id="s-url" type="text" placeholder="https://script.google.com/macros/s/…/exec" value="' + esc(api.url || '') + '" spellcheck="false"><p class="tiny">Set by T.Chris. ' + (api.pendingCount() ? api.pendingCount() + ' answers are waiting to be sent.' : 'Everything is up to date.') + '</p><button class="btn sm" id="s-save">Save address</button></div>' +
      (ST ? '<div class="field"><label for="s-pin">Teacher key</label>' + (unlocked ? '<p class="tiny">Every chapter on this account is unlocked. The map still glows where your progress is.</p>' : '<div style="display:flex;gap:8px;flex-wrap:wrap"><input id="s-pin" type="password" placeholder="T.Chris\'s PIN" autocomplete="off" style="flex:1 1 160px"><button class="btn sm" id="s-unlock">Unlock every chapter</button></div><p class="tiny" id="s-pin-msg">For T.Chris only: opens every room on this account\'s map.</p>') + '</div>' : '') +
      '<p class="tiny">Quillmoor Academy · The Observatory · IELTS Academic Writing Task 1 · T.Chris</p></div>';
    var pinBtn = $('#s-unlock');
    if (pinBtn) pinBtn.addEventListener('click', function () {
      var pin = $('#s-pin').value.trim(), msg = $('#s-pin-msg');
      if (!pin) { msg.textContent = 'Enter the PIN first.'; return; }
      pinBtn.disabled = true; msg.textContent = 'Checking…';
      api.teacherLogin(pin).then(function (r) {
        pinBtn.disabled = false;
        if (!r || !r.ok) { msg.textContent = (r && r.error) || 'That is not the teacher key.'; return; }
        ST.unlockAll(S.p); sync(); paintHeader(); paintSettings(); toast('Every chapter is open on this account.');
      }).catch(function (e) { pinBtn.disabled = false; msg.textContent = 'Could not reach the server: ' + e.message; });
    });
    var pinIn = $('#s-pin'); if (pinIn) pinIn.addEventListener('keydown', function (e) { if (e.key === 'Enter') pinBtn.click(); });
    $('#view-settings').querySelectorAll('[data-ret]').forEach(function (b) { b.addEventListener('click', function () { ST.setReturning(S.p, b.dataset.ret === '1'); syncSoon(); paintSettings(); toast(b.dataset.ret === '1' ? 'Welcome back to Quillmoor.' : 'Welcome to Quillmoor.'); }); });
    $('#view-settings').querySelectorAll('[data-tier-set]').forEach(function (b) { b.addEventListener('click', function () { S.p.tier = b.dataset.tierSet; paintHeader(); sync(); paintSettings(); toast('Track set to ' + TRACKS[S.p.tier] + '.'); }); });
    $('#view-settings').querySelectorAll('[data-theme-set]').forEach(function (b) { b.addEventListener('click', function () {
      var t = b.dataset.themeSet;
      if (t === 'auto') document.documentElement.removeAttribute('data-theme'); else document.documentElement.setAttribute('data-theme', t);
      try { localStorage.setItem('cc.theme', t); } catch (e) {}
      paintSettings();
    }); });
    $('#view-settings').querySelectorAll('[data-ai-set]').forEach(function (b) { b.addEventListener('click', function () { S.p.labAiOff = b.dataset.aiSet === '0'; if (window.Lab && window.Lab.leave) window.Lab.leave(); sync(); paintSettings(); toast(S.p.labAiOff ? 'AI coaching is off: quick checks only.' : 'AI coaching is on.'); }); });
    $('#view-settings').querySelectorAll('[data-lvl-set]').forEach(function (b) { b.addEventListener('click', function () { setExplainLevel(b.dataset.lvlSet); paintSettings(); toast('Lessons will be explained at ' + b.dataset.lvlSet + '.'); }); });
    $('#s-save').addEventListener('click', function () { api.setUrl($('#s-url').value.trim()); toast('Saved. ' + (api.mode === 'cloud' ? 'Connected to the class server.' : 'Working on this device only.')); });
  }
  try { var th = localStorage.getItem('cc.theme'); if (th && th !== 'auto') document.documentElement.setAttribute('data-theme', th); } catch (e) {}
})();
