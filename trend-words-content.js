/* ===========================================================================
   QUILLMOOR · THE OBSERVATORY — trend-words-content.js  (1 Dec 2026)
   Trend Words (C1): 15 C1 words for TREND charts, each tied to a real TREND
   prompt of this app (chart_id), the Signal -> word practice (6 deck checks +
   the 14 fill-in items of Blooket set A) and the T1-TV podcast transcript.
   Built from the vocab package (words.json, questions.json, Blooket A + key,
   t1-tv-transcript.txt). Data only; trend-words.js draws the room.
   =========================================================================== */
window.TREND_WORDS = {
 "version": "20261201a",
 "parts": [
  {
   "n": 1,
   "name": "Size and speed"
  },
  {
   "n": 2,
   "name": "Turning points"
  },
  {
   "n": 3,
   "name": "Patterns, two lines, the future"
  }
 ],
 "words": [
  {
   "id": "w01",
   "part": 1,
   "word": "surge",
   "pos": "verb / noun",
   "cefr": "C1",
   "meaning_b1": "to go up suddenly and by a large amount",
   "signals": [
    "rise of 50%+ in 1–2 time steps",
    "the line is much steeper here than in the steps before",
    "the jump follows a flat or slow period (Orrery pace: jumpy, not steady)"
   ],
   "grammar": "X surged to N / from N to N / by N; a surge in X",
   "chart_id": "p-line-ev",
   "chart_evidence": "China: 6.2% (2021) → 25.6% (2023); before that only 1.0 → 2.2 → 4.7 → 6.2 (2015–2021)",
   "example": "After years of slow growth, electric car sales in China surged from 6.2% of new cars in 2021 to 25.6% in 2023.",
   "family": [
    "a surge in sales",
    "surge to a high of",
    "a sudden surge",
    "surge ahead"
   ],
   "trap": "✗ a surge of sales → ✓ a surge in sales",
   "syn": [
    "jump",
    "shoot up",
    "rocket"
   ],
   "ant": [
    "drop fast",
    "plunge",
    "plummet"
   ]
  },
  {
   "id": "w02",
   "part": 1,
   "word": "soar",
   "pos": "verb",
   "cefr": "C1",
   "meaning_b1": "to rise very quickly to a very high level",
   "signals": [
    "big rise that keeps climbing and ends at the highest level on the chart",
    "final value is at least double the value 1–2 steps earlier",
    "the line never turns down; each step is bigger than the last"
   ],
   "grammar": "X soared to N / from N to N; soaring prices (no noun 'a soar')",
   "chart_id": "p-bar-emoto",
   "chart_evidence": "Electric motorbikes sold (thousands): 2 (2019), 16 (2023), 28 (2024), 45 (2025)",
   "example": "Sales of electric motorbikes soared from 16,000 in 2023 to 45,000 in 2025, by far the highest figure on the chart.",
   "family": [
    "soar to a record high",
    "soaring demand",
    "soar above",
    "soar past"
   ],
   "trap": "✗ There was a soar in sales → ✓ Sales soared",
   "syn": [
    "rise fast",
    "climb steeply",
    "skyrocket"
   ],
   "ant": [
    "fall fast",
    "tumble",
    "nosedive"
   ]
  },
  {
   "id": "w03",
   "part": 1,
   "word": "plummet",
   "pos": "verb",
   "cefr": "C1",
   "meaning_b1": "to fall suddenly and very far",
   "signals": [
    "drop to half or less between two points (Orrery: collapse)",
    "happens in 1–2 time steps, not slowly",
    "the lowest point is close to the bottom of the chart"
   ],
   "grammar": "X plummeted to N / from N to N / by N%",
   "chart_id": "p-bar-tourists",
   "chart_evidence": "Arrivals (millions): 39.9 (2019) → 6.7 (2020) → 0.4 (2021)",
   "example": "Tourist arrivals in Thailand plummeted from 39.9 million in 2019 to 6.7 million in 2020 and just 0.4 million in 2021.",
   "family": [
    "plummet to a low of",
    "plummet by 80%",
    "plummeting sales",
    "a sharp plunge (noun partner)"
   ],
   "trap": "✗ plummeted down slightly → ✓ plummeted (never with 'slightly' or 'down')",
   "syn": [
    "drop fast",
    "plunge",
    "nosedive"
   ],
   "ant": [
    "jump",
    "shoot up",
    "soar"
   ]
  },
  {
   "id": "w04",
   "part": 1,
   "word": "dwindle",
   "pos": "verb",
   "cefr": "C1",
   "meaning_b1": "to slowly become smaller until very little is left",
   "signals": [
    "falls at every point across three or more steps",
    "ends at a quarter or less of its starting value, near the bottom of the chart",
    "no single dramatic drop: the fall is gradual (student's judgement)"
   ],
   "grammar": "X dwindled to N / from N to N; dwindling numbers",
   "chart_id": "p-line-phones",
   "chart_evidence": "Basic phone: 80% (2010), 65, 40, 20 (2019), 10 (2022), 5% (2025)",
   "example": "Ownership of basic phones dwindled from 80% of teenagers in 2010 to only 5% in 2025, falling at every point.",
   "family": [
    "dwindle to almost nothing",
    "dwindle away",
    "dwindling numbers",
    "a dwindling share"
   ],
   "trap": "✗ fell and dwindled suddenly in 2019 → ✓ gradually dwindled to 5%",
   "syn": [
    "get smaller",
    "shrink",
    "taper off"
   ],
   "ant": [
    "grow",
    "build up",
    "swell"
   ]
  },
  {
   "id": "w05",
   "part": 1,
   "word": "marginal",
   "pos": "adjective (adverb: marginally)",
   "cefr": "C1",
   "meaning_b1": "very small; so small it is hardly important",
   "signals": [
    "change under about 5% of the starting value",
    "pies: a change of fewer than 3 percentage points",
    "the bars or points look almost the same height"
   ],
   "grammar": "a marginal rise / fall in X (of N); X rose / fell marginally (from N to N)",
   "chart_id": "p-table-rent",
   "chart_evidence": "Tokyo (US$ per month): 980 (2010), 960, 990, 1,010 (2025) = +$30, about 3%",
   "example": "Rents in Tokyo saw only a marginal rise, from $980 in 2010 to $1,010 in 2025, while Singapore climbed to $2,350.",
   "family": [
    "a marginal increase",
    "a marginal difference",
    "rise marginally",
    "marginally higher than"
   ],
   "trap": "✗ rose marginal → ✓ rose marginally / a marginal rise",
   "syn": [
    "small",
    "slight",
    "negligible"
   ],
   "ant": [
    "big",
    "significant",
    "substantial"
   ]
  },
  {
   "id": "w06",
   "part": 2,
   "word": "peak at",
   "pos": "verb + preposition (noun: a peak)",
   "cefr": "B2+",
   "meaning_b1": "to reach the highest point, then go down",
   "signals": [
    "the highest value on the line is in the middle, not at the first or last point",
    "the line rises before it and falls after it",
    "one clear top, not several similar highs"
   ],
   "grammar": "X peaked at N in YEAR; X reached a peak of N",
   "chart_id": "p-bar-bags",
   "chart_evidence": "Plastic bags (millions): 92 (2016), 95 (2017), 97 (2018), then 60 (2019) … 20 (2024)",
   "example": "Plastic bag use peaked at 97 million in 2018 before dropping to 60 million the following year.",
   "family": [
    "peak at 97 million",
    "reach a peak of",
    "peak in 2018",
    "at its peak"
   ],
   "trap": "✗ peaked to 97 million → ✓ peaked at 97 million",
   "syn": [
    "be highest at",
    "hit a high",
    "top out at"
   ],
   "ant": [
    "be lowest at",
    "hit a low",
    "bottom out at"
   ]
  },
  {
   "id": "w07",
   "part": 2,
   "word": "bottom out",
   "pos": "phrasal verb",
   "cefr": "C1",
   "meaning_b1": "to reach the lowest point and stop falling",
   "signals": [
    "the lowest value on the line is in the middle, not at the end",
    "the line falls for 2+ steps before it, then stops falling or turns up (Orrery class: dip)",
    "if the line is still falling at the last point, do not use it"
   ],
   "grammar": "X bottomed out at N in YEAR (before recovering)",
   "chart_id": "p-line-clubs",
   "chart_evidence": "Badminton members: 90 (2016), 85, 70, 55, 40 (2020), then 45, 60, 75, 85 (2024)",
   "example": "Badminton membership fell for four years and bottomed out at 40 in 2020, before climbing back to 85 by 2024.",
   "family": [
    "bottom out at",
    "bottom out in 2020",
    "reach its lowest point",
    "hit a low of"
   ],
   "trap": "✗ bottomed out to 40 → ✓ bottomed out at 40",
   "syn": [
    "stop falling",
    "hit a low",
    "reach a trough"
   ],
   "ant": [
    "stop rising",
    "reach a high",
    "top out"
   ]
  },
  {
   "id": "w08",
   "part": 2,
   "word": "rebound",
   "pos": "verb / noun",
   "cefr": "C1",
   "meaning_b1": "to rise again after a big fall",
   "signals": [
    "a rise that comes straight after a sharp fall",
    "wins back at least half of what was lost",
    "usually within 1–3 time steps of the low point"
   ],
   "grammar": "X rebounded to N / from N to N; a rebound in X",
   "chart_id": "p-mixed-park",
   "chart_evidence": "Foreign visitors (thousands): 240 (2019) → 20 (2021) → 150 (2023) → 220 (2025)",
   "example": "Foreign visitor numbers collapsed to 20,000 in 2021 but rebounded to 150,000 in 2023 and 220,000 in 2025.",
   "family": [
    "rebound strongly",
    "rebound to",
    "a sharp rebound in",
    "rebound from a low of"
   ],
   "trap": "✗ rebounded back again → ✓ rebounded ('back' is already in the word)",
   "syn": [
    "go back up",
    "bounce back",
    "rally"
   ],
   "ant": [
    "fall again",
    "slip back",
    "slump"
   ],
   "ant_note": "near-opposites"
  },
  {
   "id": "w09",
   "part": 2,
   "word": "plateau",
   "pos": "verb / noun",
   "cefr": "C1",
   "meaning_b1": "to stop rising and stay at the same level",
   "signals": [
    "after a clear rise (or fall), three or more points stay within about 5 points of each other",
    "the flat part comes after a change, not at the very start",
    "Orrery class changes from up to flat"
   ],
   "grammar": "X plateaued at N; X reached a plateau (of N)",
   "chart_id": "p-line-internet",
   "chart_evidence": "Sweden (% of households): 70 (2005), 85 (2010), 92 (2015), 95 (2020), 97 (2025)",
   "example": "Internet access in Sweden rose from 70% of households in 2005 to 92% in 2015, then plateaued at about 95% until 2025.",
   "family": [
    "plateau at",
    "reach a plateau",
    "plateaued (past form)",
    "remain on a plateau"
   ],
   "trap": "✗ plateaued up to 95% → ✓ plateaued at about 95%",
   "syn": [
    "stop rising",
    "level off",
    "stabilise"
   ],
   "ant": [
    "keep rising",
    "take off",
    "escalate"
   ],
   "ant_note": "near-opposites"
  },
  {
   "id": "w10",
   "part": 2,
   "word": "hover around",
   "pos": "verb + preposition",
   "cefr": "C1",
   "meaning_b1": "to stay close to one number, moving only a little",
   "signals": [
    "every point stays within about 5% of one middle value",
    "no overall rise or fall from first point to last",
    "small moves in both directions (Orrery class: flat)"
   ],
   "grammar": "X hovered around / at about N (throughout the period)",
   "chart_id": "p-bar-languages",
   "chart_evidence": "Japanese (thousand students): 60 (2010), 62 (2015), 65 (2020), 63 (2025)",
   "example": "The number of students taking Japanese hovered around 62,000 throughout, never falling below 60,000 or rising above 65,000.",
   "family": [
    "hover around 62,000",
    "hover at about",
    "hover just above",
    "hover between 60,000 and 65,000"
   ],
   "trap": "✗ hovered around from 60 to 65 → ✓ hovered around 62",
   "syn": [
    "stay near",
    "remain close to",
    "sit at around"
   ],
   "ant": [
    "change a lot",
    "swing widely",
    "fluctuate wildly"
   ],
   "ant_note": "near-opposites"
  },
  {
   "id": "w11",
   "part": 3,
   "word": "fluctuate",
   "pos": "verb (noun: fluctuation)",
   "cefr": "C1",
   "meaning_b1": "to keep going up and down, with no clear direction",
   "signals": [
    "the line changes direction three or more times (Orrery class: fluctuating)",
    "the up-and-down moves are easy to see: about 10%+ of the value",
    "no steady direction: the line keeps changing direction"
   ],
   "grammar": "X fluctuated between N and N / around N; fluctuations in X",
   "chart_id": "p-line-air",
   "chart_evidence": "Bangkok PM2.5 (micrograms per cubic metre): 24, 26, 25, 29, 23, 28, 30 (2012–2024)",
   "example": "Unlike Beijing's continuous fall, Bangkok's PM2.5 level fluctuated between 23 and 30 micrograms per cubic metre from 2012 to 2024.",
   "family": [
    "fluctuate between … and …",
    "fluctuate around",
    "fluctuate widely",
    "slight fluctuations in"
   ],
   "trap": "✗ fluctuated from 23 to 30 → ✓ fluctuated between 23 and 30",
   "syn": [
    "rise and fall",
    "vary",
    "oscillate"
   ],
   "ant": [
    "stay the same",
    "remain steady",
    "stabilise"
   ]
  },
  {
   "id": "w12",
   "part": 3,
   "word": "overtake",
   "pos": "verb (overtook, overtaken)",
   "cefr": "B2+",
   "meaning_b1": "to pass another line or group and become higher than it",
   "signals": [
    "lines cross: A was below B, ends above",
    "the two lines stay swapped after the crossing",
    "the subject is the line that moved more"
   ],
   "grammar": "A overtook B in YEAR (no preposition); A was overtaken by B",
   "chart_id": "p-line-museums",
   "chart_evidence": "Science Museum 470 vs Art Gallery 590 (2012); 570 vs 560 (2014); 760 vs 520 (2020), in thousands",
   "example": "The Science Museum overtook the Art Gallery in 2014, with 570,000 visitors against 560,000, and stayed ahead for the rest of the period.",
   "family": [
    "overtake B in 2014",
    "be overtaken by",
    "overtake B as the most popular",
    "overtook (past)"
   ],
   "trap": "✗ overtaked over the Art Gallery → ✓ overtook the Art Gallery",
   "syn": [
    "pass",
    "move ahead of",
    "surpass"
   ],
   "ant": [
    "fall behind",
    "lag behind",
    "trail"
   ],
   "ant_note": "near-opposites"
  },
  {
   "id": "w13",
   "part": 3,
   "word": "widen",
   "pos": "verb (the gap widens / narrows)",
   "cefr": "B2+",
   "meaning_b1": "(of a gap between two lines) to become bigger",
   "signals": [
    "the difference between two series grows at each point",
    "find the gap at the start and at the end: subtract",
    "use narrow when the difference shrinks; if the lines cross, use overtake"
   ],
   "grammar": "the gap between A and B widened / narrowed (from N to N); a widening gap",
   "chart_id": "p-table-schools",
   "chart_evidence": "Riverside vs Hilltop students: 800 vs 600 in 2010 (gap 200), 900 vs 600, 1,000 vs 600, 1,100 vs 600 in 2025 (gap 500)",
   "example": "The gap between Riverside and Hilltop widened steadily, from 200 students in 2010 to 500 in 2025, while Hilltop remained at 600.",
   "family": [
    "the gap widened to",
    "a widening gap",
    "the gap narrowed",
    "widen considerably"
   ],
   "trap": "✗ the gap of A and B → ✓ the gap between A and B",
   "syn": [
    "get bigger",
    "grow",
    "broaden"
   ],
   "ant": [
    "get smaller",
    "close",
    "narrow"
   ]
  },
  {
   "id": "w14",
   "part": 3,
   "word": "threefold",
   "pos": "adjective / adverb",
   "cefr": "C1",
   "meaning_b1": "three times as big or as much",
   "signals": [
    "end value ÷ start value is about 3 (2.8–3.2)",
    "use it for a rise; for a fall say 'fell to a third'",
    "other multiples: twofold, fourfold, fivefold"
   ],
   "grammar": "a threefold increase / rise in X; X rose / increased threefold (from N to N)",
   "chart_id": "p-line-cities",
   "chart_evidence": "Lagos (millions): 4.8 (1990) → 14.4 (2020); 14.4 ÷ 4.8 = 3.0",
   "example": "Lagos saw a threefold increase in its population, from 4.8 million in 1990 to 14.4 million in 2020.",
   "family": [
    "a threefold increase in",
    "rise threefold",
    "increase threefold",
    "twofold / fourfold"
   ],
   "trap": "✗ increased three fold times → ✓ increased threefold",
   "syn": [
    "three times as much",
    "triple (verb: tripled)",
    "treble (verb: trebled)"
   ],
   "ant": [
    "a third of",
    "one-third as much",
    "a two-thirds fall"
   ],
   "ant_note": "near-opposites"
  },
  {
   "id": "w15",
   "part": 3,
   "word": "be projected to",
   "pos": "passive verb + to-infinitive",
   "cefr": "C1",
   "meaning_b1": "to be expected to happen in the future, based on present data",
   "signals": [
    "the years come after the dotted line (Orrery: projection)",
    "the rubric says projections, forecast or predicted",
    "the year is in the future: never use the past simple for it"
   ],
   "grammar": "X is projected to reach / rise to / fall to N by YEAR; projected figures",
   "chart_id": "p-line-music",
   "chart_evidence": "Streaming (million dollars): 620 (2022, last real figure) → 720 (2026) → 780 (2030), projectedFrom 2022",
   "example": "Streaming revenue is projected to climb from $620 million in 2022 to $780 million by 2030, while CD revenue is expected to fall to $30 million.",
   "family": [
    "is projected to reach",
    "is projected to fall to",
    "the projected figure",
    "projections show that"
   ],
   "trap": "✗ will be projected to reached → ✓ is projected to reach",
   "syn": [
    "be likely to",
    "be expected to",
    "be forecast to"
   ],
   "ant": [
    "be unlikely to",
    "not be expected to",
    "be forecast not to"
   ],
   "ant_note": "near-opposites"
  }
 ],
 "practice": [
  {
   "id": "tw-q1",
   "src": "deck",
   "stem": "A park's foreign visitors: 240,000 in 2019, then 20,000 in 2021. Which word fits this signal?",
   "options": [
    "dwindled",
    "plummeted",
    "plateaued",
    "fluctuated"
   ],
   "answer": 1,
   "reason": "One step and a drop to under a tenth = plummet; dwindle is slow and gradual."
  },
  {
   "id": "tw-q2",
   "src": "deck",
   "stem": "Art Gallery visitors went from 560,000 in 2014 to 570,000 in 2016. This was a ___ rise.",
   "options": [
    "threefold",
    "soaring",
    "surging",
    "marginal"
   ],
   "answer": 3,
   "reason": "A change of under 2% is hardly visible, so the size word is marginal."
  },
  {
   "id": "tw-q3",
   "src": "deck",
   "stem": "Tourist arrivals: 39.9 million (2019), 0.4 million (2021), 36.5 million (2025). From 2021, arrivals ___ to 36.5 million.",
   "options": [
    "rebounded",
    "bottomed out",
    "hovered",
    "peaked"
   ],
   "answer": 0,
   "reason": "A strong rise straight after a collapse, winning back most of the loss = rebound; 'bottomed out to' and 'peaked to' are wrong forms."
  },
  {
   "id": "tw-q4",
   "src": "deck",
   "stem": "Football club members: 120, 125, 118, 122, 120, 115, 121, 124, 120. Membership ___ 120 for the whole period.",
   "options": [
    "peaked at",
    "plateaued to",
    "hovered around",
    "overtook"
   ],
   "answer": 2,
   "reason": "Every point is within 5 of 120 with no overall change = hover around."
  },
  {
   "id": "tw-q5",
   "src": "deck",
   "stem": "Rent in Ho Chi Minh City: $430 (2020), $560 (2025). Bangkok: $520 (2020), $540 (2025). Ho Chi Minh City ___ Bangkok.",
   "options": [
    "widened",
    "overtook",
    "fluctuated",
    "rebounded"
   ],
   "answer": 1,
   "reason": "It was below Bangkok and ended above it: the lines cross = overtake."
  },
  {
   "id": "tw-q6",
   "src": "deck",
   "stem": "After the dotted line, Lagos goes from 16.5 million (2025) to 24.0 million (2040). Its population ___ 24 million by 2040.",
   "options": [
    "was soaring to",
    "reached",
    "has peaked at",
    "is projected to reach"
   ],
   "answer": 3,
   "reason": "Years after the dotted line are forecasts, so use be projected to + verb."
  },
  {
   "id": "tw-bA02",
   "src": "blooket-A",
   "word": "w07",
   "stem": "Sales fell to 40 in 2020, then climbed again. In 2020, sales ___.",
   "options": [
    "bottomed out",
    "rebounded",
    "peaked",
    "levelled off"
   ],
   "answer": 0,
   "reason": "Lowest point, then no further fall = bottom out; the rebound came later."
  },
  {
   "id": "tw-bA08",
   "src": "blooket-A",
   "word": "w13",
   "stem": "In 2015 the gap was 100 visitors; by 2025 it was 400. The gap ___.",
   "options": [
    "levelled off",
    "narrowed",
    "widened",
    "doubled"
   ],
   "answer": 2,
   "reason": "The gap grew from 100 to 400 = widened; it did not narrow or level off."
  },
  {
   "id": "tw-bA09",
   "src": "blooket-A",
   "word": "w11",
   "stem": "Rainfall ___ between 20 and 45 mm, changing direction four times.",
   "options": [
    "plateaued",
    "fluctuated",
    "dwindled",
    "hovered"
   ],
   "answer": 1,
   "reason": "Big swings up and down = fluctuate; hover means tiny moves."
  },
  {
   "id": "tw-bA10",
   "src": "blooket-A",
   "word": "w04",
   "stem": "Members fell steadily every year, from 60 to 12 in a decade. They ___.",
   "options": [
    "plummeted",
    "soared",
    "peaked",
    "dwindled"
   ],
   "answer": 3,
   "reason": "Small falls every year to a fifth = dwindle; plummet is sudden."
  },
  {
   "id": "tw-bA12",
   "src": "blooket-A",
   "word": "w05",
   "stem": "Rent rose only ___, from $500 to $510 a month.",
   "options": [
    "marginally",
    "steadily",
    "sharply",
    "considerably"
   ],
   "answer": 0,
   "reason": "A 2% change is tiny = marginally."
  },
  {
   "id": "tw-bA17",
   "src": "blooket-A",
   "word": "w10",
   "stem": "Prices moved only between 60 and 65 throughout the period. Prices ___ 62.",
   "options": [
    "bottomed out at",
    "peaked at",
    "hovered around",
    "plateaued at"
   ],
   "answer": 2,
   "reason": "Small moves round one value, no earlier rise = hover around."
  },
  {
   "id": "tw-bA20",
   "src": "blooket-A",
   "word": "w02",
   "stem": "Downloads doubled each year, from 5,000 to 40,000, the chart's highest point. Downloads ___.",
   "options": [
    "dwindled",
    "soared",
    "fluctuated",
    "rebounded"
   ],
   "answer": 1,
   "reason": "Keeps climbing to the highest level = soar; no earlier fall to rebound from."
  },
  {
   "id": "tw-bA23",
   "src": "blooket-A",
   "word": "w01",
   "stem": "After a flat period, rentals went from 12,000 to 31,000 in one year: they ___.",
   "options": [
    "plateaued",
    "rebounded",
    "dwindled",
    "surged"
   ],
   "answer": 3,
   "reason": "Big sudden jump after flat years = surge; rebound needs a fall first."
  },
  {
   "id": "tw-bA33",
   "src": "blooket-A",
   "word": "w03",
   "stem": "Ticket sales fell from 80,000 to 9,000 within twelve months. Sales ___.",
   "options": [
    "plummeted",
    "rebounded",
    "dwindled",
    "plateaued"
   ],
   "answer": 0,
   "reason": "A huge fall in one step = plummet; dwindle is slow."
  },
  {
   "id": "tw-bA34",
   "src": "blooket-A",
   "word": "w08",
   "stem": "After crashing from 300 to 20, flights climbed back to 250. Flights ___ strongly.",
   "options": [
    "fluctuated",
    "dwindled",
    "rebounded",
    "bottomed out"
   ],
   "answer": 2,
   "reason": "A strong rise straight after a big fall = rebound."
  },
  {
   "id": "tw-bA35",
   "src": "blooket-A",
   "word": "w12",
   "stem": "Until 2019 tea sold less than coffee; after that, more. In 2019, tea ___ coffee.",
   "options": [
    "mirrored",
    "overtook",
    "trailed",
    "fell behind"
   ],
   "answer": 1,
   "reason": "The lines cross and tea ends above = overtake."
  },
  {
   "id": "tw-bA38",
   "src": "blooket-A",
   "word": "w09",
   "stem": "After years of growth, users stayed at about 19 million until 2025. Users ___.",
   "options": [
    "bottomed out",
    "dwindled",
    "rebounded",
    "plateaued"
   ],
   "answer": 3,
   "reason": "Rise, then flat at the top = plateau."
  },
  {
   "id": "tw-bA43",
   "src": "blooket-A",
   "word": "w14",
   "stem": "Members rose from 2,000 to 6,000: a ___ increase.",
   "options": [
    "threefold",
    "fourfold",
    "sixfold",
    "twofold"
   ],
   "answer": 0,
   "reason": "6,000 / 2,000 = 3, so threefold."
  },
  {
   "id": "tw-bA44",
   "src": "blooket-A",
   "word": "w15",
   "stem": "The forecast shows that sales ___ reach 900 units by 2035.",
   "options": [
    "projected to",
    "were projected",
    "are projected to",
    "are projecting to"
   ],
   "answer": 2,
   "reason": "Future forecast = is/are projected to + base verb."
  }
 ],
 "podcast": {
  "src": "audio/t1-tv.mp3",
  "videos": [
   ["Podcast video (with the slides)", "https://youtu.be/yK2R_fbPMMs"],
   ["Review video: Ploy's Data Day (guess the word)", "https://youtu.be/DZ3qwtesvWk"]
  ],
  "title": "Fifteen C1 words for trend charts",
  "length": "5:58",
  "transcript": [
   [
    "0:00",
    "Imagine you hand your teacher or, you know, your boss a report."
   ],
   [
    "0:04",
    "Um, you used all your creative writing skills to describe a data chart."
   ],
   [
    "0:08",
    "Right."
   ],
   [
    "0:08",
    "But instead of being impressed, they are just confused."
   ],
   [
    "0:13",
    "Because when it comes to data, well, creativity is actually your enemy."
   ],
   [
    "0:18",
    "Precision is your best friend."
   ],
   [
    "0:19",
    "So today we are upgrading how you describe charts."
   ],
   [
    "0:22",
    "Yeah."
   ],
   [
    "0:23",
    "Our mission is simple."
   ],
   [
    "0:24",
    "We want to replace basic words with exact vocabulary."
   ],
   [
    "0:27",
    "I mean, a top -tier report reads a chart like a computer program reads data."
   ],
   [
    "0:33",
    "So you do not just describe the ink on the page?"
   ],
   [
    "0:37",
    "No, you look for a signal."
   ],
   [
    "0:38",
    "You ask, like, how big is the change?"
   ],
   [
    "0:41",
    "How fast is it?"
   ],
   [
    "0:42",
    "What shape does the line make?"
   ],
   [
    "0:44",
    "And then you match that signal to an exact word, right?"
   ],
   [
    "0:47",
    "Kind of like using specific tools for specific jobs."
   ],
   [
    "0:50",
    "Exactly."
   ],
   [
    "0:51",
    "Precision controls how people understand your data."
   ],
   [
    "0:53",
    "So, let's measure how fast and how far the data moves."
   ],
   [
    "0:58",
    "Say I see a big rise in a short time, like it went up 50% in one or two years."
   ],
   [
    "1:03",
    "Right."
   ],
   [
    "1:03",
    "So the exact word for that signal is surge."
   ],
   [
    "1:06",
    "Think of a sudden wave of water pushing forward."
   ],
   [
    "1:09",
    "Oh, I like that image, surge."
   ],
   [
    "1:12",
    "Yeah."
   ],
   [
    "1:12",
    "For example, you could write that bubble tea sales in Bangkok surged from 20,000 cups to 45,000 in a single year."
   ],
   [
    "1:20",
    "20,000 to 45,000."
   ],
   [
    "1:22",
    "Wow."
   ],
   [
    "1:22",
    "Okay, what if the line climbs to a very high level, or hits a record?"
   ],
   [
    "1:28",
    "That is a different signal."
   ],
   [
    "1:29",
    "For that, you would use soar."
   ],
   [
    "1:32",
    "Surge is about speed, but soar is about height, like a bird flying high into the sky."
   ],
   [
    "1:37",
    "So soar is for breaking the ceiling?"
   ],
   [
    "1:39",
    "Yes."
   ],
   [
    "1:40",
    "Like, the number of electric cars soared to a record 500,000 by 2025."
   ],
   [
    "1:46",
    "500,000."
   ],
   [
    "1:48",
    "Got it."
   ],
   [
    "1:48",
    "Now, let's look at a steep fall in a short time."
   ],
   [
    "1:52",
    "My brain always wants to write that it plummeted down."
   ],
   [
    "1:56",
    "Oh, I have to stop you there."
   ],
   [
    "1:57",
    "Never say plummeted down."
   ],
   [
    "1:59",
    "Wait, really?"
   ],
   [
    "2:00",
    "Yeah."
   ],
   [
    "2:01",
    "Why not?"
   ],
   [
    "2:02",
    "Because plummet already means moving straight down."
   ],
   [
    "2:04",
    "It is like dropping a heavy rock."
   ],
   [
    "2:07",
    "Just say cinema visits plummeted from 9 million to 2 million in 2020."
   ],
   [
    "2:12",
    "Just plummeted."
   ],
   [
    "2:12",
    "Just plummeted."
   ],
   [
    "2:13",
    "Good to know."
   ],
   [
    "2:14",
    "What if it is a slow, steady fall until very little is left, like a trend just slowly bleeding out over time?"
   ],
   [
    "2:21",
    "For that slow fade, you use dwindle."
   ],
   [
    "2:25",
    "Letters sent by post dwindled from 10 million to under 1 million over 20 years."
   ],
   [
    "2:29",
    "10 million to under 1 million."
   ],
   [
    "2:31",
    "That is dwindling."
   ],
   [
    "2:32",
    "And if there is just a tiny, maybe 1 to 3 percent change?"
   ],
   [
    "2:36",
    "The exact tool for that is marginal."
   ],
   [
    "2:38",
    "So a marginal rise in rice exports from 7.5 to 7.6 million tonnes."
   ],
   [
    "2:45",
    "Right, from 7.5 to 7.6, very marginal."
   ],
   [
    "2:48",
    "Okay, so we measured speed."
   ],
   [
    "2:50",
    "Now we must spot exactly where the lines change direction."
   ],
   [
    "2:54",
    "Exactly, because no market moves in one direction forever."
   ],
   [
    "2:58",
    "So what if a line hits its highest point and then falls on both sides?"
   ],
   [
    "3:03",
    "That mountaintop signal is peak at, note the preposition, peak at."
   ],
   [
    "3:08",
    "Visitor numbers peaked at 80,000 in 2018."
   ],
   [
    "3:11",
    "Peaked at 80,000."
   ],
   [
    "3:12",
    "And the reverse, the fall stops at its lowest point and then goes flat or climbs."
   ],
   [
    "3:17",
    "We call that bottom -out."
   ],
   [
    "3:19",
    "Right."
   ],
   [
    "3:19",
    "It implies hitting the floor and just staying there in a static state."
   ],
   [
    "3:23",
    "Ticket sales bottomed out at 2,000 in 2021 before recovering."
   ],
   [
    "3:28",
    "Bottomed out at 2,000."
   ],
   [
    "3:30",
    "Okay, but what if there is a quick recovery right after that fall?"
   ],
   [
    "3:33",
    "Then you use rebound."
   ],
   [
    "3:34",
    "Mm -hmm."
   ],
   [
    "3:34",
    "Tourist arrivals rebounded to 28 million in 2024."
   ],
   [
    "3:39",
    "So bottom out is hitting the floor, but rebound is the actual bounce back."
   ],
   [
    "3:43",
    "What if a rise or fall stops and stays totally flat?"
   ],
   [
    "3:46",
    "The word is plateau."
   ],
   [
    "3:48",
    "Smartphone ownership plateaued at around 90% after 2022."
   ],
   [
    "3:53",
    "Plateau at 90%."
   ],
   [
    "3:54",
    "But what if it is mostly flat but with tiny ups and downs close to one single value?"
   ],
   [
    "3:59",
    "That signal is hover around."
   ],
   [
    "4:01",
    "Like a bee near a flower."
   ],
   [
    "4:03",
    "The unemployment rate hovered around 1% throughout the decade."
   ],
   [
    "4:07",
    "Hovered around 1%."
   ],
   [
    "4:08",
    "Okay, let's look at messy patterns."
   ],
   [
    "4:10",
    "Repeated ups and downs with no clear direction."
   ],
   [
    "4:14",
    "For that chaos, use fluctuate."
   ],
   [
    "4:16",
    "The price of durian fluctuated between 80 and 150 baht a kilo."
   ],
   [
    "4:21",
    "Fluctuated between 80 and 150."
   ],
   [
    "4:23",
    "Okay, what about when two lines cross, like the lower one ends above the other?"
   ],
   [
    "4:29",
    "The word you need is overtake."
   ],
   [
    "4:30",
    "Online shopping overtook shopping in stores in 2023 overtook much stronger than just crossed and if two lines simply move apart or move closer together we describe the space between them we say the gap widens or the gap narrows the gap between city and rural internet use narrowed from 40 points to 10 narrowed from 40 to 10 got it now what if the final figure is exactly three times the first."
   ],
   [
    "4:58",
    "Use the word threefold."
   ],
   [
    "5:00",
    "A threefold increase in cycling from 2,000 to 6,000 trips."
   ],
   [
    "5:05",
    "2,000 to 6,000 is threefold."
   ],
   [
    "5:07",
    "Last one."
   ],
   [
    "5:08",
    "The chart shows future years."
   ],
   [
    "5:10",
    "Predictions."
   ],
   [
    "5:11",
    "I always see people write that sales will reach 20 million."
   ],
   [
    "5:15",
    "Be very careful there."
   ],
   [
    "5:17",
    "Never write will reach is a fact."
   ],
   [
    "5:19",
    "The correct phrase is be projected to."
   ],
   [
    "5:22",
    "Because it is only a guess about the future."
   ],
   [
    "5:24",
    "Right."
   ],
   [
    "5:25",
    "The number of older people is projected to reach 20 million by 2040."
   ],
   [
    "5:30",
    "Projected to reach 20 million."
   ],
   [
    "5:33",
    "So to succeed, always find the signal first."
   ],
   [
    "5:35",
    "Yes."
   ],
   [
    "5:36",
    "Ask three questions."
   ],
   [
    "5:37",
    "How big?"
   ],
   [
    "5:38",
    "How fast?"
   ],
   [
    "5:39",
    "What shape?"
   ],
   [
    "5:40",
    "Then choose the exact word and verify its preposition like surge to or peak at."
   ],
   [
    "5:45",
    "Perfect."
   ],
   [
    "5:46",
    "So next time you see a chart in the news or on social media, do not just stare at the lines."
   ],
   [
    "5:51",
    "Ask yourself if you had to write the exact code to describe the shape which precise word would you program it to say?"
   ]
  ]
 },
 "meritAt": 0.6,
 "merit": 30
};
