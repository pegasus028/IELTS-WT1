#!/usr/bin/env python3
"""Smoke test for C1 Words (trend-words.js: TREND | COMPARE sets), offline/demo mode.
   python3 tools/trend-words-smoke.py        (Playwright + Chromium; screenshots in tools/shots/,
                                              or in $SHOTS_DIR when set)
Checks: the tab is on the map with the Orrery; the Orrery landing button opens the room;
each part shows 5 cards and every card's chart is drawn by Charts.render (15 in all);
the Signal -> word practice gives feedback with a reason on each item, a score, +30 merits
once at >= 60 % and none on a second run; the podcast player is preload="none" and the
transcript opens; no console errors; no sideways overflow at 390 px.
3 Dec 2026, C1 Words: the tab reads "C1 Words"; the TREND | COMPARE switch shows the COMPARE set
(5 cards a part, bar / pie / table / mixed charts drawn), its own practice with +30 merits once
in p.compareWords (p.trendWords untouched), no Podcast tab while its src is '', the set is
remembered, the Orrery COMPARE button and the #trendwords / #comparewords deep links open it.
APP_SHOTS=<dir> also saves the three 1280x800 review shots there."""
import os, http.server, threading, socketserver, functools, glob
from playwright.sync_api import sync_playwright
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
SHOTS = os.environ.get('SHOTS_DIR') or os.path.join(ROOT, 'tools', 'shots'); os.makedirs(SHOTS, exist_ok=True)
PORT = int(os.environ.get('PORT', '8798'))
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
socketserver.TCPServer.allow_reuse_address = True
httpd = socketserver.TCPServer(('127.0.0.1', PORT), functools.partial(Quiet, directory=ROOT))
threading.Thread(target=httpd.serve_forever, daemon=True).start()
BASE = 'http://127.0.0.1:%d/' % PORT
errors = []
def step(m): print('·', m)
def chrome():
    exe = os.environ.get('CHROME')
    if exe and os.path.exists(exe): return exe
    hits = sorted(glob.glob('/opt/pw-browsers/chromium-*/chrome-linux*/chrome')) + sorted(glob.glob(os.path.expanduser('~/.cache/ms-playwright/chromium-*/chrome-linux*/chrome')))
    return hits[-1] if hits else None
def overflow(page): return page.evaluate("document.documentElement.scrollWidth-document.documentElement.clientWidth")
def shot(page, name, full=True): page.screenshot(path=os.path.join(SHOTS, name), full_page=full)
def shot_el(page, sel, name):
    bb = page.evaluate("(function(e){var r=e.getBoundingClientRect();return {x:r.left+scrollX,y:r.top+scrollY,width:r.width,height:r.height}})(document.querySelector(%r))" % sel)
    page.evaluate("document.querySelectorAll('.nav').forEach(function(n){n.style.visibility='hidden'})")
    page.screenshot(path=os.path.join(SHOTS, name), full_page=True, clip=bb)
    page.evaluate("document.querySelectorAll('.nav').forEach(function(n){n.style.visibility=''})")
def login(page):
    page.goto(BASE + 'index.html'); page.wait_for_timeout(400)
    page.evaluate("localStorage.setItem('cc.apiUrl','off')"); page.reload(); page.wait_for_timeout(700)
    page.click('#tab-m41'); page.wait_for_timeout(150)
    val = page.evaluate("Array.from(document.querySelectorAll('#f-pick option')).filter(o=>o.dataset.name==='Proud')[0].value")
    page.select_option('#f-pick', val); page.fill('#f-pw', 'test1234'); page.click('#btn-go')
    page.wait_for_selector('#screen-app:not(.hidden)', timeout=8000); page.wait_for_timeout(400)
    page.evaluate("window.PCHost.p.story.house='bridge'")
    page.evaluate("Story.unlockAll(window.PCHost.p); window.PCHost.p.displayName='C1-Student'; window.PCHost.paintHeader()"); page.wait_for_timeout(200)
    page.evaluate("var m=document.querySelector('#modal-slot'); if(m) m.innerHTML=''")
def charts_drawn(page):
    return page.evaluate("Array.from(document.querySelectorAll('#tw-panel .tw-chart')).filter(function(c){return c.querySelector('svg, canvas, table') && c.offsetWidth>100}).length")
def part(page, n):
    page.click('.tw-tab[data-tab=p%d]' % n); page.wait_for_timeout(350)
    cards = page.evaluate("document.querySelectorAll('#tw-panel .tw-card').length")
    drawn = charts_drawn(page)
    assert cards == 5, ('part', n, 'cards', cards)
    assert drawn == 5, ('part', n, 'charts drawn', drawn)
    return drawn
def run_quiz(page, wrong_first=0, snap=None):
    page.click('.tw-tab[data-tab=quiz]'); page.wait_for_timeout(250)
    total = page.evaluate("TrendWords.data().practice.length")
    for i in range(total):
        stem = page.text_content('#tw-panel .tw-stem')
        k = page.evaluate("(function(s){var q=TrendWords.data().practice.filter(function(x){return x.stem===s})[0];return q.answer})(%r)" % stem)
        pick = (k + 1) % 4 if i < wrong_first else k
        page.click('#tw-panel .opt[data-k="%d"]' % pick); page.wait_for_timeout(60)
        fb = page.text_content('#tw-fb .tw-fb')
        assert fb and len(fb) > 12, ('no feedback', i)
        assert page.evaluate("document.querySelectorAll('#tw-panel .opt.right').length") == 1
        if i == 1 and snap: shot(page, snap, False)
        page.click('#tw-nextq'); page.wait_for_timeout(60)
    return total

with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=chrome())
    ctx = b.new_context(viewport={'width': 1280, 'height': 900})
    page = ctx.new_page()
    page.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('dialog', lambda d: d.accept())
    login(page)

    step('the C1 Words tab is on the map with the Orrery (view id trendwords)')
    page.evaluate("window.PCHost.show('plan')"); page.wait_for_timeout(200)
    assert page.text_content('.nav button[data-view=trendwords]').strip() == 'C1 Words'
    assert page.evaluate("TrendWords.set()") == 'trend', 'default set should be TREND'

    assert page.evaluate("!document.querySelector('.nav button[data-view=trendwords]').classList.contains('hidden')"), 'tab hidden'
    assert page.evaluate("!document.querySelector('.nav button[data-view=orrery]').classList.contains('hidden')")

    step('the Orrery landing button opens the room')
    page.evaluate("window.PCHost.show('orrery')"); page.wait_for_timeout(300)
    shot(page, 'tw-0-orrery-entry-1280.png', False)
    page.click('#orr-tw'); page.wait_for_timeout(400)
    assert not page.evaluate("document.querySelector('#view-trendwords').classList.contains('hidden')"), 'room not shown'
    assert page.evaluate("document.querySelectorAll('.tw-sw').length") == 2, 'no TREND | COMPARE switch'
    assert page.text_content('.tw-sw.on').strip() == 'TREND'

    step('three parts, 5 cards each, every chart drawn live')
    total = 0
    for n in (1, 2, 3):
        total += part(page, n)
        shot(page, 'tw-%d-part%d-1280.png' % (n, n))
    assert total == 15, total
    print('   charts drawn:', total)
    page.click('.tw-tab[data-tab=p1]'); page.wait_for_timeout(300)
    shot_el(page, '#tw-w01', 'tw-4-card-surge-1280.png')

    step('practice: feedback, score, +30 merits once at >= 60 %')
    xp0 = page.evaluate("window.PCHost.p.xp||0")
    n = run_quiz(page, wrong_first=3, snap='tw-5-practice-1280.png')
    ring = page.text_content('#tw-panel .score-ring i')
    exp = round(100 * (n - 3) / n)
    assert ring.strip() == '%d%%' % exp, (ring, exp)
    xp1 = page.evaluate("window.PCHost.p.xp||0")
    assert xp1 - xp0 == 30, ('merit', xp1 - xp0)
    assert page.evaluate("document.querySelectorAll('#tw-panel .tw-miss li').length") == 3
    shot(page, 'tw-6-score-1280.png')
    page.click('#tw-again'); page.wait_for_timeout(150)
    run_quiz(page)
    assert page.evaluate("window.PCHost.p.xp||0") == xp1, 'merits given twice'
    assert page.evaluate("window.PCHost.p.trendWords.best") == 100
    print('   score %s, +%d merits once, best 100 on the second run' % (ring, xp1 - xp0))

    step('a card opens from a practice answer')
    page.click('#tw-again'); page.wait_for_timeout(150)
    for _ in range(20):
        if page.query_selector('#tw-see'): break
        stem = page.text_content('#tw-panel .tw-stem')
        k = page.evaluate("(function(s){return TREND_WORDS.practice.filter(function(x){return x.stem===s})[0].answer})(%r)" % stem)
        page.click('#tw-panel .opt[data-k="%d"]' % k); page.wait_for_timeout(60)
        if page.query_selector('#tw-see'): break
        page.click('#tw-nextq'); page.wait_for_timeout(60)
    page.click('#tw-see'); page.wait_for_timeout(300)
    assert page.evaluate("document.querySelector('.tw-pop .tw-chart').children.length > 0")
    page.click('.tw-pop-x'); page.wait_for_timeout(100)
    assert not page.query_selector('.tw-pop')

    step('podcast: preload none, transcript opens')
    page.click('.tw-tab[data-tab=pod]'); page.wait_for_timeout(250)
    assert page.get_attribute('#tw-audio', 'preload') == 'none'
    assert page.get_attribute('#tw-audio', 'src') == 'audio/t1-tv.mp3'
    page.click('.tw-tr summary'); page.wait_for_timeout(150)
    assert page.evaluate("document.querySelectorAll('.tw-lines p').length") >= 100
    shot(page, 'tw-7-podcast-1280.png', False)
    st = page.evaluate("fetch('audio/t1-tv.mp3',{method:'HEAD'}).then(function(r){return r.status})")
    assert st == 200, st

    step('phone 390 px: no sideways overflow')
    ph = ctx.new_page(); ph.set_viewport_size({'width': 390, 'height': 844})
    ph.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
    ph.on('pageerror', lambda e: errors.append(str(e)))
    login(ph)
    ph.evaluate("window.PCHost.show('trendwords')"); ph.wait_for_timeout(400)
    for n in (1, 2, 3):
        part(ph, n)
        assert overflow(ph) <= 0, ('phone part', n, overflow(ph))
        shot(ph, 'tw-8-phone-part%d-390.png' % n)
    ph.click('.tw-tab[data-tab=p1]'); ph.wait_for_timeout(300)
    shot_el(ph, '#tw-w01', 'tw-9-phone-card-surge-390.png')
    ph.click('.tw-tab[data-tab=quiz]'); ph.wait_for_timeout(200)
    ph.click('#tw-panel .opt[data-k="0"]'); ph.wait_for_timeout(100)
    assert overflow(ph) <= 0, ('phone quiz', overflow(ph))
    shot(ph, 'tw-10-phone-practice-390.png', False)
    ph.evaluate("window.PCHost.show('plan')"); ph.wait_for_timeout(100)
    ph.close()

    step('COMPARE: the switch, 3 parts x 5 cards, bar / pie / table / mixed charts drawn')
    APP = os.environ.get('APP_SHOTS')
    if APP: os.makedirs(APP, exist_ok=True)
    def app_shot(pg, name, full=False):
        if APP: pg.screenshot(path=os.path.join(APP, name), full_page=full)
    page.set_viewport_size({'width': 1280, 'height': 800})
    page.evaluate("window.PCHost.show('trendwords')"); page.wait_for_timeout(300)
    tr_saved = page.evaluate("JSON.stringify(window.PCHost.p.trendWords)")
    page.click('.tw-sw[data-set=compare]'); page.wait_for_timeout(400)
    assert page.evaluate("TrendWords.set()") == 'compare'
    assert page.text_content('.tw-sw.on').strip() == 'COMPARE'
    assert page.evaluate("document.querySelector('.tw').classList.contains('tw-set-compare')")
    assert page.evaluate("localStorage.getItem('cc.c1words.set')") == 'compare'
    assert bool(page.query_selector('.tw-tab[data-tab=pod]')) == page.evaluate("!!COMPARE_WORDS.podcast.src"), 'Podcast tab must follow the src'
    names = page.evaluate("COMPARE_WORDS.parts.map(function(p){return p.n+' · '+p.name})")
    tabs = page.evaluate("Array.from(document.querySelectorAll('.tw-tab')).map(function(b){return b.textContent})")
    assert tabs[:3] == names, (tabs, names)
    page.evaluate("window.scrollTo(0,0)"); page.wait_for_timeout(100)
    app_shot(page, 'cw-2-switch-1280x800.png')
    total, types = 0, set()
    for n in (1, 2, 3):
        total += part(page, n)
        types |= set(page.evaluate("Array.from(document.querySelectorAll('#tw-panel .tw-chart')).map(function(c){return Charts.prompt(c.getAttribute('data-pid')).type})"))
        assert page.evaluate("Array.from(document.querySelectorAll('#tw-panel .tw-chart')).every(function(c){return Charts.prompt(c.getAttribute('data-pid')).mode==='COMPARE'})")
        shot(page, 'cw-part%d-1280.png' % n)
    assert total == 15, total
    assert {'bar', 'pie', 'table', 'mixed'} <= types, types
    print('   COMPARE charts drawn:', total, sorted(types))
    page.click('.tw-tab[data-tab=p1]'); page.wait_for_timeout(400)
    if page.evaluate("COMPARE_WORDS.words.some(function(w){return w.highlight})"):
        assert page.evaluate("document.querySelectorAll('#tw-panel .tw-hl').length") >= 1, 'no Look at line'
    page.evaluate("var t=document.querySelector('#tw-panel .tw-card').getBoundingClientRect().top+scrollY; window.scrollTo(0,t-222)"); page.wait_for_timeout(150)
    app_shot(page, 'cw-1-compare-part1-cards-1280x800.png')

    step('COMPARE practice: < 60 % no merits, then +30 once, saved in p.compareWords')
    xp0 = page.evaluate("window.PCHost.p.xp||0")
    nq = page.evaluate("COMPARE_WORDS.practice.length")
    run_quiz(page, wrong_first=(nq + 1) // 2)
    assert page.evaluate("window.PCHost.p.xp||0") == xp0, 'merits under 60 %'
    page.click('#tw-again'); page.wait_for_timeout(150)
    for i in range(nq):
        stem = page.text_content('#tw-panel .tw-stem')
        k = page.evaluate("(function(s){return TrendWords.data().practice.filter(function(x){return x.stem===s})[0].answer})(%r)" % stem)
        page.click('#tw-panel .opt[data-k="%d"]' % k); page.wait_for_timeout(80)
        if i == 1:
            page.evaluate("var t=document.querySelector('.tw-switch').getBoundingClientRect().top+scrollY; window.scrollTo(0,t-222)"); page.wait_for_timeout(80)
            app_shot(page, 'cw-3-signal-word-quiz-1280x800.png')
        page.click('#tw-nextq'); page.wait_for_timeout(60)
    xp1 = page.evaluate("window.PCHost.p.xp||0")
    assert xp1 - xp0 == 30, ('compare merit', xp1 - xp0)
    page.click('#tw-again'); page.wait_for_timeout(150)
    run_quiz(page)
    assert page.evaluate("window.PCHost.p.xp||0") == xp1, 'compare merits given twice'
    cw = page.evaluate("window.PCHost.p.compareWords")
    assert cw['best'] == 100 and cw['merit'] is True and cw['runs'] == 3, cw
    assert page.evaluate("JSON.stringify(window.PCHost.p.trendWords)") == tr_saved, 'TREND save changed by COMPARE'
    shot(page, 'cw-score-1280.png')
    print('   +30 once in p.compareWords', cw)

    step('COMPARE podcast: tab only with a src, preload none, transcript, file served')
    if page.evaluate("!!COMPARE_WORDS.podcast.src"):
        page.click('.tw-tab[data-tab=pod]'); page.wait_for_timeout(250)
        src = page.evaluate("COMPARE_WORDS.podcast.src")
        assert page.get_attribute('#tw-audio', 'preload') == 'none'
        assert page.get_attribute('#tw-audio', 'src') == src
        page.click('.tw-tr summary'); page.wait_for_timeout(150)
        assert page.evaluate("document.querySelectorAll('.tw-lines p').length") == page.evaluate("COMPARE_WORDS.podcast.transcript.length")
        assert page.evaluate("document.querySelectorAll('.tw-vids a').length") == page.evaluate("(COMPARE_WORDS.podcast.links||[]).length"), 'dead link buttons'
        st = page.evaluate("fetch(%r,{method:'HEAD'}).then(function(r){return r.status})" % src)
        assert st == 200, st
        shot(page, 'cw-podcast-1280.png', False)
        print('   podcast', src, 'transcript lines', page.evaluate("COMPARE_WORDS.podcast.transcript.length"))
    else:
        print('   no podcast src yet: no Podcast tab')

    step('switch back to TREND and back again; the set and its tab are remembered')
    page.click('.tw-tab[data-tab=p2]'); page.wait_for_timeout(200)
    page.click('.tw-sw[data-set=trend]'); page.wait_for_timeout(300)
    assert page.evaluate("TrendWords.set()") == 'trend'
    page.click('.tw-tab[data-tab=p1]'); page.wait_for_timeout(300)
    assert page.evaluate("document.querySelector('#tw-w01 .tw-word').textContent") == page.evaluate("TREND_WORDS.words[0].word")
    assert page.query_selector('.tw-tab[data-tab=pod]'), 'TREND lost its Podcast tab'
    page.click('.tw-sw[data-set=compare]'); page.wait_for_timeout(300)
    assert page.evaluate("document.querySelector('.tw-tab.on').dataset.tab") == 'p2', 'COMPARE tab not kept'
    page.evaluate("window.PCHost.show('plan')"); page.wait_for_timeout(100)
    page.evaluate("window.PCHost.show('trendwords')"); page.wait_for_timeout(300)
    assert page.evaluate("TrendWords.set()") == 'compare'

    step('phone 390 px: COMPARE parts have no sideways overflow')
    page.set_viewport_size({'width': 390, 'height': 844}); page.wait_for_timeout(300)
    for n in (1, 2, 3):
        part(page, n)
        assert overflow(page) <= 0, ('phone compare part', n, overflow(page))
    shot(page, 'cw-phone-part3-390.png')
    page.set_viewport_size({'width': 1280, 'height': 800}); page.wait_for_timeout(200)

    step('Orrery COMPARE button; #trendwords and #comparewords deep links')
    page.evaluate("TrendWords.setSet('trend'); window.PCHost.show('orrery')"); page.wait_for_timeout(300)
    page.click('#orr-cw'); page.wait_for_timeout(400)
    assert page.evaluate("TrendWords.set()") == 'compare' and page.text_content('.tw-sw.on').strip() == 'COMPARE'
    page.evaluate("TrendWords.setSet('trend')")
    for h, want in (('trendwords', 'trend'), ('comparewords', 'compare')):
        page.evaluate("location.hash=%r" % ('#' + h)); page.reload(); page.wait_for_timeout(1000)
        if page.evaluate("document.querySelector('#screen-app').classList.contains('hidden')"):
            page.click('#tab-m41'); page.wait_for_timeout(150)
            val = page.evaluate("Array.from(document.querySelectorAll('#f-pick option')).filter(o=>o.dataset.name==='Proud')[0].value")
            page.select_option('#f-pick', val); page.fill('#f-pw', 'test1234'); page.click('#btn-go')
            page.wait_for_selector('#screen-app:not(.hidden)', timeout=8000); page.wait_for_timeout(500)
        assert not page.evaluate("document.querySelector('#view-trendwords').classList.contains('hidden')"), ('deep link not opened', h)
        assert page.evaluate("TrendWords.set()") == want, (h, page.evaluate("TrendWords.set()"))
    print('   deep links ok')

    b.close()
httpd.shutdown()
if errors:
    print('console errors:'); [print('  ', e) for e in errors]
    raise SystemExit(1)
print('trend-words-smoke: ok · TREND 15 + COMPARE 15 charts drawn, switch, saves, deep links, 0 console errors · shots in', SHOTS)
