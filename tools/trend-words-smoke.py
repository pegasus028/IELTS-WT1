#!/usr/bin/env python3
"""Smoke test for Trend Words (C1) (trend-words.js), offline/demo mode.
   python3 tools/trend-words-smoke.py        (Playwright + Chromium; screenshots in tools/shots/,
                                              or in $SHOTS_DIR when set)
Checks: the tab is on the map with the Orrery; the Orrery landing button opens the room;
each part shows 5 cards and every card's chart is drawn by Charts.render (15 in all);
the Signal -> word practice gives feedback with a reason on each item, a score, +30 merits
once at >= 60 % and none on a second run; the podcast player is preload="none" and the
transcript opens; no console errors; no sideways overflow at 390 px."""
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
    total = page.evaluate("TREND_WORDS.practice.length")
    for i in range(total):
        stem = page.text_content('#tw-panel .tw-stem')
        k = page.evaluate("(function(s){var q=TREND_WORDS.practice.filter(function(x){return x.stem===s})[0];return q.answer})(%r)" % stem)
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

    step('the Trend Words tab is on the map with the Orrery')
    page.evaluate("window.PCHost.show('plan')"); page.wait_for_timeout(200)
    assert page.evaluate("!document.querySelector('.nav button[data-view=trendwords]').classList.contains('hidden')"), 'tab hidden'
    assert page.evaluate("!document.querySelector('.nav button[data-view=orrery]').classList.contains('hidden')")

    step('the Orrery landing button opens the room')
    page.evaluate("window.PCHost.show('orrery')"); page.wait_for_timeout(300)
    shot(page, 'tw-0-orrery-entry-1280.png', False)
    page.click('#orr-tw'); page.wait_for_timeout(400)
    assert not page.evaluate("document.querySelector('#view-trendwords').classList.contains('hidden')"), 'room not shown'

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

    b.close()
httpd.shutdown()
if errors:
    print('console errors:'); [print('  ', e) for e in errors]
    raise SystemExit(1)
print('trend-words-smoke: ok · 15 charts drawn, 0 console errors · shots in', SHOTS)
