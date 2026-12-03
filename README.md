# clcv110-exam-prep

Study page for BYU CL CV 110 (Intro to Greek & Roman Literature), Fall 2026: a study guide for each of the three midterms and practice tests for their Testing Lab half. Plain HTML, CSS and JavaScript with no build step, built from the [ce414-exam-prep](https://github.com/TheOnlyRealAgentP/ce414-exam-prep) template and using the same theme.

Live at https://theonlyrealagentp.github.io/clcv110-exam-prep/. The page asks search engines not to index it (`noindex` in `index.html`).

## Structure

```
index.html                  page shell: loads core, content, then the app
css/style.css               theme tokens (top of file) and base
css/exam.css                hub, guide and test styles
js/exam-core.js             EX.week()/EX.exam() registry, seeded random, buildExam(), buildDrill(), buildFromIds(), grade()
js/exam-app.js              hub, study guide, full exam, results and drill views

data/exam1.js … exam3.js    one file per midterm: what it covers, dates, facts, written-response prompts, mix-ups, questions per reading
data/w01.js … w14.js        one file per reading block: notes for the guide and its questions (see below)
validate.py                 checks every content file: python validate.py
```

The code still calls a reading block a "week" (`EX.week`, `w01`), left over from the template. Each one is a reading, not a calendar week:

| Exam | Files | Readings |
|---|---|---|
| 1 | w01–w04 | Iliad 1–4, 5–12, 13–20, 21–24 |
| 2 | w05–w08 | Odyssey 1–4, 5–12, 13–20, 21–24 |
| 3 | w09–w14 | Aeneid 1–2, Aeneid 4 & 6, Metamorphoses 1–3, Metamorphoses 4–6/8/10, Antigone, Medea |

Lucretius and Romans aren't on any exam (per the syllabus), so they aren't here.

## What's on the page

- **Study guides** (`#/guide/3`): exam facts, notes per reading, the take-home written response prompts, and the easy mix-ups (two Creons, two Eurydices, Roman vs. Greek god names). `#/guide/3/w13` jumps to Antigone.
- **Practice exam** (`#/exam/3`): 40 questions grouped by reading, 60 minutes, one question at a time with a question grid and flags. The course doesn't post the Testing Lab half's length or time limit, so the count and clock are practice settings. The exam in progress is saved in this browser.
- **Results** (`#/results/3`): score by reading, every question with the right answer and explanation, and a drill of the ones missed.
- **Drills** (`#/drill?w=13,14&n=20&seed=123456&instant=1`): any readings, 10 to 50 questions, from all sources or one (`only=quiz`, `slides` or `reading`).
- **Missed last time**: every exam and drill records, in this browser only, whether each question was right, and offers a drill of the misses.

## Question sources

Every question has `from` and `source`:

- `quiz`: my graded Canvas reading quizzes (Quizzes 2–7 and 9–12). The syllabus says some quiz questions show up on the exams. Short-answer quiz questions are turned into multiple choice. Quiz 8 (Odyssey 21–24, Aeneid 1–2) has no attempt to review, so those readings use the other two sources.
- `slides`: points covered on Prof. Haney's lecture slides (discussion questions, spot passages, terms).
- `reading`: reading checks written for this page on plot points from the assigned texts. For Exam 3 they're written from the course's own translations (Bartsch's Aeneid, Miller's Ovid for the assigned line ranges, Nisetich's Antigone, Kitzinger's Medea), so names and wording match what was assigned.

The real Testing Lab half also has matching and short-answer questions; this page only does multiple choice and true/false.

## Editing content

Each reading is one file in `data/` that calls `EX.week({...})`:

```js
EX.week({
  id: "w13", num: 13, short: "Antigone", exam: 3,
  title: "Sophocles' Antigone", reading: "Antigone (trans. Frank Nisetich)", lab: "",
  blurb: "One line for the card.",
  notes: ["A guide bullet", { text: "A bullet with children", sub: ["child", "child"] }],
  questions: [
    { id: "w13-q01", from: "quiz", source: "Canvas Quiz 11: Antigone",
      type: "mc", prompt: "...", choices: ["...", "..."], answer: 0, explain: "..." },
    { id: "w13-q05", from: "reading", source: "Reading check: Antigone",
      type: "tf", prompt: "...", answer: true, explain: "..." }
  ]
});
```

- `answer` is the index of the right choice for `mc`, or `true`/`false` for `tf`. Choices are shuffled on every test, so don't write "all of the above" or "both A and B".
- Strings must use double quotes (`validate.py` reads the files as JSON). Use curly quotes “ ” inside text.
- Notes and prompts take `**bold**`, `*italic*` and `` `code` ``.
- After editing, run `python validate.py`.

## Run locally

```bash
python -m http.server 8000
# open http://localhost:8000
```

Saved progress lives in the browser's local storage under `clcv110:` keys.

## Deploy to GitHub Pages

Push to `main`; Pages serves the repo root (`.nojekyll` makes it serve the files as they are).

## License

My notes and code are © 2026 Harrison Stewart. The Canvas quiz questions belong to the CL CV 110 course and aren't licensed for reuse.
