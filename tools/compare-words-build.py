#!/usr/bin/env python3
"""Build compare-words-content.js (window.COMPARE_WORDS) for the C1 Words room, COMPARE set.
   Adapted from the vocab toolkit's build_tw_content.py (which built trend-words-content.js).

   python3 tools/compare-words-build.py                     # default inputs below
   python3 tools/compare-words-build.py --link "Podcast video|https://youtu.be/..." --link "Review video|https://youtu.be/..."

Inputs (all optional except words + questions; a missing one is skipped, not an error):
   /home/claude/tv/out/V0/words.json        15 cards, ids w01-w15, parts 1-3          (required)
   /home/claude/tv/out/V0/questions.json    deck checks -> Signal -> word practice      (required)
   /home/claude/tv/out/BL/*Blooket-A*.csv   Blooket set A + its *-key.csv: the fill-in (signal -> word)
                                            items are added to the practice (cap 20 items in all)
   audio/t1-cv-compare-c1.mp3               the podcast (in the repo); src stays '' until it exists,
                                            so the room shows no Podcast tab
   /home/claude/tv/out/V1/transcript.txt    lines "[m:ss] text" (or "m:ss text")
   --link "label|url"                       YouTube links under the player (repeatable)
Env overrides: CW_WORDS, CW_QUESTIONS, CW_BL_DIR, CW_TRANSCRIPT, CW_VERSION.

Guards (the build stops): 15 words, 5 per part; every chart_id is a COMPARE prompt of this app;
no trend verb (rose, fell, increased, ...) on a card (trap's wrong half excepted) or in a correct answer.
After a build: node tools/trend-words-test.js && python3 tools/trend-words-smoke.py, bump
compare-words-content.js?v= in index.html, commit."""
import csv, glob, json, os, re, subprocess, sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
WORDS = os.environ.get('CW_WORDS', '/home/claude/tv/out/V0/words.json')
QUESTIONS = os.environ.get('CW_QUESTIONS', '/home/claude/tv/out/V0/questions.json')
BL_DIR = os.environ.get('CW_BL_DIR', '/home/claude/tv/out/BL')
TRANSCRIPT = os.environ.get('CW_TRANSCRIPT', '/home/claude/tv/out/V1/transcript.txt')
MP3 = 'audio/t1-cv-compare-c1.mp3'
VERSION = os.environ.get('CW_VERSION', '20261203a')
OUT = os.path.join(ROOT, 'compare-words-content.js')
PARTS = [{'n': 1, 'name': 'Shares and proportions'}, {'n': 2, 'name': 'Bigger, smaller, the same'}, {'n': 3, 'name': 'Ranking and exceptions'}]
MAX_PRACTICE = 20
TREND_VERB = re.compile(r"\b(ris(?:e|es|en|ing)|rose|f[ae]ll(?:s|en|ing)?|increas\w*|decreas\w*|gr(?:ew|ow|ows|own|owing)|declin\w*|dropp?\w*|climb\w*|surg\w*|soar\w*|plung\w*|plummet\w*|peak\w*|went up|go(?:es)? up|went down|go(?:es)? down)\b", re.I)

links = []
args = sys.argv[1:]
while args:
    a = args.pop(0)
    if a == '--link' and args:
        lab, _, url = args.pop(0).partition('|'); links.append([lab.strip(), url.strip()])
    else:
        sys.exit('unknown argument: ' + a)

def load_prompts():
    js = ("var window={};" + ''.join(open(os.path.join(ROOT, f), encoding='utf-8').read() for f in ['content.js', 'prompts.js', 'prompts-2.js', 'prompts-3.js']) +
          ";console.log(JSON.stringify(window.CONTENT.PROMPTS.map(function(p){return [p.id,p.type,p.mode]})))")
    out = subprocess.run(['node', '-e', js], capture_output=True, text=True, check=True).stdout
    return {i: (t, m) for i, t, m in json.loads(out)}

W = json.load(open(WORDS, encoding='utf-8'))
Q = json.load(open(QUESTIONS, encoding='utf-8'))
P = load_prompts()
errs = []

words = []
for w in W:
    d = {k: w[k] for k in ['id', 'part', 'word', 'pos', 'cefr', 'meaning_b1', 'signals', 'grammar', 'chart_id', 'chart_evidence', 'example', 'family', 'trap', 'syn', 'ant']}
    for k in ('ant_note', 'highlight'):
        if w.get(k): d[k] = w[k]
    words.append(d)
    if w['chart_id'] not in P: errs.append('%s: chart_id %s is not a prompt of this app' % (w['id'], w['chart_id']))
    elif P[w['chart_id']][1] != 'COMPARE': errs.append('%s: chart %s has mode %s, not COMPARE' % (w['id'], w['chart_id'], P[w['chart_id']][1]))
    for k, v in d.items():
        for s in (v if isinstance(v, list) else [v]):
            s = str(s)
            if k == 'trap': s = s.split('→')[-1]
            m = TREND_VERB.search(s)
            if m: errs.append('%s %s: trend verb "%s" in %s: %s' % (w['id'], w['word'], m.group(0), k, s[:120]))
if len(words) != 15: errs.append('expected 15 words, found %d' % len(words))
for n in (1, 2, 3):
    c = sum(1 for w in words if w['part'] == n)
    if c != 5: errs.append('part %d has %d words' % (n, c))
def norm(t): return re.sub(r'\s+', ' ', t.replace('...', '…').strip().lower())
wid = {norm(w['word']): w['id'] for w in W}

practice = []
for q in Q:
    practice.append({'id': 'cw-' + q['id'], 'src': 'deck', 'stem': q['stem'], 'options': list(q['options']), 'answer': q['answer_index'], 'reason': q['reason']})
    if q.get('word') in [w['id'] for w in W]: practice[-1]['word'] = q['word']

# Blooket set A: the fill-in items (signal -> word), when the files are there
bl = [f for f in sorted(glob.glob(os.path.join(BL_DIR, '*Blooket-A*.csv'))) if not f.endswith('-key.csv')]
nbl = 0
cand = []
if bl:
    keyf = bl[0][:-4] + '-key.csv'
    rows = list(csv.reader(open(bl[0], encoding='utf-8-sig')))[2:]   # Blooket import CSV: 2 header rows
    keys = list(csv.reader(open(keyf, encoding='utf-8-sig')))[1:] if os.path.exists(keyf) else []
    keyby = {k[0]: k for k in keys if k}
    for r in rows:
        if not r or not r[0] or r[0] not in keyby: continue
        k = keyby[r[0]]
        if not k[1].startswith('A '): continue          # A = fill-in / signal -> word items only
        opts = [x for x in r[2:6] if x]
        ans = int(r[7]) - 1
        if len(opts) != 4 or opts[ans] != k[4]: errs.append('Blooket row %s: key does not match options' % r[0]); continue
        it = {'id': 'cw-bA%02d' % int(r[0]), 'src': 'blooket-A', 'stem': r[1], 'options': opts, 'answer': ans, 'reason': k[6] if len(k) > 6 else ''}
        if wid.get(norm(k[2])): it['word'] = wid[norm(k[2])]
        it['_concept'] = norm(k[2]); cand.append(it)
# over the cap: drop from the concept with the most items (its last item first), so every word keeps its items
while len(practice) + len(cand) > MAX_PRACTICE:
    cnt = {}
    for it in cand: cnt[it['_concept']] = cnt.get(it['_concept'], 0) + 1
    top = max(cnt.values()); drop = [it for it in cand if cnt[it['_concept']] == top][-1]
    print('note: over %d items, left out %s (%s)' % (MAX_PRACTICE, drop['id'], drop['_concept'])); cand.remove(drop)
for it in cand:
    del it['_concept']; practice.append(it); nbl += 1
for q in practice:
    m = TREND_VERB.search(q['options'][q['answer']])
    if m: errs.append('%s: trend verb "%s" in the right answer' % (q['id'], m.group(0)))
    m = TREND_VERB.search(q['stem'])
    if m: print('note: %s stem has "%s" (check it is not a trend across categories)' % (q['id'], m.group(0)))

# spread the key over A-D: move the right option to a target place by a swap
for i, q in enumerate(practice):
    t = [1, 3, 0, 2][i % 4]
    o = q['options']; a = q['answer']
    o[a], o[t] = o[t], o[a]; q['answer'] = t

lines = []
if os.path.exists(TRANSCRIPT):
    for ln in open(TRANSCRIPT, encoding='utf-8'):
        m = re.match(r'^\[?(\d+:\d\d)\]?\s*(.*)$', ln.strip())
        if m and m.group(2): lines.append([m.group(1), m.group(2)])
mp3 = os.path.exists(os.path.join(ROOT, MP3))
length = ''
if mp3:
    try:
        sec = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', os.path.join(ROOT, MP3)], capture_output=True, text=True).stdout.strip())
        length = '%d:%02d' % (sec // 60, round(sec % 60))
    except Exception:
        length = lines[-1][0] if lines else ''

if errs:
    print('\n'.join('✗ ' + e for e in errs)); sys.exit('compare-words-build: %d error(s), nothing written' % len(errs))

data = {
    'version': VERSION,
    'mode': 'COMPARE',
    'parts': PARTS,
    'words': words, 'practice': practice,
    'podcast': {'src': MP3 if mp3 else '', 'title': 'Fifteen C1 words for comparison charts', 'length': length, 'links': links, 'transcript': lines},
    'meritAt': 0.6, 'merit': 30
}
js = json.dumps(data, ensure_ascii=False, indent=1)
open(OUT, 'w', encoding='utf-8').write(
    "/* ===========================================================================\n"
    "   QUILLMOOR · THE OBSERVATORY — compare-words-content.js  (3 Dec 2026)\n"
    "   C1 Words, COMPARE set: 15 C1 words for COMPARE charts (bar, pie, table,\n"
    "   mixed), each tied to a real COMPARE prompt of this app (chart_id), the\n"
    "   Signal -> word practice (deck checks + Blooket A fill-ins when present)\n"
    "   and the T1-CV podcast (src '' until the MP3 is in audio/).\n"
    "   GENERATED by tools/compare-words-build.py: edit the inputs, not this file.\n"
    "   Data only; trend-words.js draws the room.\n"
    "   =========================================================================== */\n"
    "window.COMPARE_WORDS = " + js + ";\n")
print('compare-words-build: %d words, %d practice (%d deck + %d Blooket A), podcast %s, transcript %d lines, %d links -> %s'
      % (len(words), len(practice), len(Q), nbl, MP3 if mp3 else "'' (no MP3 yet)", len(lines), len(links), os.path.relpath(OUT, ROOT)))
