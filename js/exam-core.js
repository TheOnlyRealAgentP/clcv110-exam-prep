/* =========================================================================
   CL CV 110 exam prep: shared core
   - EX.week() and EX.exam(): content files in data/ register themselves here
   - seeded random numbers, so a test code reproduces the same test
   - buildExam(): the full practice exam for one midterm
   - buildDrill(): a shorter test from chosen readings
   A "week" in the code is one reading block (Iliad 1-4, Medea, ...).
   - buildFromIds(): rebuild a saved test exactly
   Works in the browser (window.EX) and in Node (module.exports) for checks.
   ========================================================================= */
(function (root) {
  "use strict";

  const EX = root.EX || {};
  EX.weeks = EX.weeks || [];
  EX.exams = EX.exams || [];
  EX.week = (w) => EX.weeks.push(w);
  EX.exam = (e) => EX.exams.push(e);

  /* ---------- Seeded random (same generator as the GIS study hub) ---------- */
  function rng(seed) {
    let a = seed >>> 0;
    const next = () => {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    return {
      next,
      int: (lo, hi) => lo + Math.floor(next() * (hi - lo + 1)),
      pick: (arr) => arr[Math.floor(next() * arr.length)],
      shuffle: (arr) => {
        const a = arr.slice();
        for (let i = a.length - 1; i > 0; i--) {
          const j = Math.floor(next() * (i + 1));
          [a[i], a[j]] = [a[j], a[i]];
        }
        return a;
      },
    };
  }
  EX.rng = rng;
  EX.newSeed = () => Math.floor(Math.random() * 900000) + 100000;

  EX.weekById = (id) => EX.weeks.find((w) => w.id === id);
  EX.weekByNum = (n) => EX.weeks.find((w) => w.num === n);
  EX.examById = (id) => EX.exams.find((e) => e.id === id);
  EX.weeksOf = (exam) => exam.weeks.map(EX.weekByNum).filter(Boolean);

  // One test item, with choices shuffled by the test's own random sequence.
  // A generated hand calculation ({ type: "gen", gen: "idw" }) gets its numbers
  // from the same sequence, so a test code always gives the same numbers.
  function prepare(r, week, q, n) {
    const src = q.type === "gen" ? Object.assign({}, q, EX.gens[q.gen](r), { type: "mc" }) : q;
    const out = { n, week: week.num, id: q.id, type: src.type, prompt: src.prompt, detail: src.detail || "", explain: src.explain, from: q.from, source: q.source || "", figure: q.figure || null, gen: !!q.gen };
    if (src.type === "mc") {
      const order = r.shuffle(src.choices.map((_, k) => k));
      out.choices = order.map((k) => src.choices[k]);
      out.answer = order.indexOf(src.answer);
    } else {
      out.answer = src.answer;
    }
    return out;
  }

  // Near-duplicates share a `same` tag (a self-check question and the Learning
  // Suite question built from it, say). Keep only the first of each tag.
  function onePerGroup(list, taken) {
    taken = taken || new Set();
    return list.filter((q) => {
      if (!q.same) return true;
      if (taken.has(q.same)) return false;
      taken.add(q.same);
      return true;
    });
  }

  // Rebuild a test from its saved list of question ids and its seed, so a saved
  // exam or a missed-question drill always shows the same questions, even after
  // the question bank grows.
  EX.findQuestion = (id) => {
    for (const w of EX.weeks) {
      const q = w.questions.find((x) => x.id === id);
      if (q) return { w, q };
    }
    return null;
  };
  EX.buildFromIds = function (ids, seed) {
    const r = rng(seed);
    return ids.map(EX.findQuestion).filter(Boolean).map((it, n) => prepare(r, it.w, it.q, n));
  };

  /* ---------- The full practice exam ----------
     The course gives the question types (multiple choice, true/false,
     matching, short answer) but not the count or the split by reading, so each
     exam file sets a target per reading. A reading short of questions gives its
     extra places to the others, one at a time, so the total stays the same.
     Multiple choice and true/false are both real exam formats, so neither is
     preferred. */
  // `seen` (optional) maps question ids to how often you've answered them; the
  // least-seen questions go first, so back-to-back exams overlap as little as
  // the bank allows.
  EX.buildExam = function (examId, seed, seen) {
    const exam = EX.examById(examId);
    const r = rng(seed);
    const weeks = EX.weeksOf(exam);
    const pools = {};
    const taken = new Set();
    const times = (q) => (seen && seen[q.id] ? seen[q.id] : 0);
    weeks.forEach((w) => {
      const order = r.shuffle(w.questions).sort((a, b) => rank(b) - rank(a) || times(a) - times(b));
      pools[w.num] = onePerGroup(order, taken);
    });
    const take = {};
    let have = 0;
    weeks.forEach((w) => {
      take[w.num] = Math.min(exam.target[w.num] || 0, pools[w.num].length);
      have += take[w.num];
    });
    let moved = true;
    while (have < exam.format.questions && moved) {
      moved = false;
      for (const w of weeks) {
        if (have < exam.format.questions && take[w.num] < pools[w.num].length) {
          take[w.num]++;
          have++;
          moved = true;
        }
      }
    }
    // Pick the questions with this sequence, then build them from their ids, so
    // the same ids and seed always rebuild exactly this exam (see buildFromIds)
    const ids = [];
    weeks.forEach((w) => {
      r.shuffle(pools[w.num].slice(0, take[w.num])).forEach((q) => ids.push(q.id));
    });
    return { qs: EX.buildFromIds(ids, seed), take, ids };
  };
  const rank = () => 0;

  /* ---------- A drill from chosen weeks ----------
     Round-robin across the weeks so each shows up, then grouped by week. */
  EX.buildDrill = function ({ weekNums, count, seed, only }) {
    const r = rng(seed);
    const pools = weekNums
      .map((num) => {
        const w = EX.weekByNum(num);
        if (!w) return null;
        const qs = w.questions.filter((q) => !only || q.from === only);
        return { w, items: onePerGroup(r.shuffle(qs)).reverse() };
      })
      .filter((p) => p && p.items.length);
    const picked = [];
    let i = 0;
    while (picked.length < count && pools.some((p) => p.items.length)) {
      const p = pools[i % pools.length];
      if (p.items.length) picked.push({ w: p.w, q: p.items.pop() });
      i++;
    }
    picked.sort((a, b) => a.w.num - b.w.num);
    return picked.map((it, n) => prepare(r, it.w, it.q, n));
  };

  EX.grade = function (q, response) {
    if (response === undefined || response === null || response === "") return false;
    if (q.type === "mc") return Number(response) === q.answer;
    return String(response) === String(q.answer);
  };

  if (typeof module !== "undefined" && module.exports) module.exports = EX;
  else root.EX = EX;
})(typeof window !== "undefined" ? window : globalThis);
