# Hand-off prompt for continuing `my-chess` in another coding assistant

Copy everything below the line into a new session (Codex or similar) opened in a clone of
`https://github.com/hshakeri/my-chess` on the `main` branch.

---

You are continuing work on **my-chess**, a 100% client-side chess coach for the Chess.com player
**hoot65** (about 1150 rapid). Read `docs/pedagogy-audit.md` first (Sections 1, 7, 8 and the two
status notes near the top), then `docs/handoff-prompt.md` (this file). The app is deployed by the
GitHub Actions workflow in `.github/workflows/deploy.yml` to https://hshakeri.github.io/my-chess/
on every push to `main`, once the unit and browser suites pass (`.github/workflows/test.yml`, which
also runs on every push to another branch).

## Stack and hard constraints

- React 18 + Vite 6 + TypeScript (strict) + Tailwind; chess.js 1.4; Dexie 4 (IndexedDB); ts-fsrs 5
  for scheduling; maia3-js + onnxruntime-web in a Web Worker for the human-like engine.
- Tests: Vitest (`npm test`, 662 tests: SSR `renderToString` specs, jsdom interaction specs under
  `tests/unit/curriculum/lessons-view-interactions.spec.tsx`, fake-indexeddb for the database) and
  Playwright (`npm run test:e2e`, 130 tests incl. iPhone-viewport tests). Keep both green or update
  tests deliberately and say why. The board question before each lesson move (CL-5) is on by default:
  a test that plays lesson moves either answers it or sets localStorage `my_chess_cct_gate` to `off`
  first (`page.addInitScript` in e2e, the jsdom spec's beforeEach). No `if (await ...isVisible())` guards in specs: a missing control
  must fail, and every Chess.com request in a spec must be mocked.
- `npm run build` must pass (`tsc && vite build`). Base path is `/my-chess/`.
- Never commit a PDF: `.gitignore` excludes `*.pdf` and `book/`; run `git ls-files "*.pdf"` before
  every commit and expect no output. The printable lesson book is generated at deploy time
  (`npm run book` writes `book/lesson-book.html`, `npm run book:pdf` renders it on US Letter, or A4
  with `BOOK_PAPER=a4`) and served at https://hshakeri.github.io/my-chess/book/lesson-book.pdf.
  Branch CI builds it too and keeps the PDF as the `lesson-book` artifact for 7 days.
- Every lesson FEN and move is validated by `buildVerifiedLesson` in `src/curriculum/builder.ts`;
  never claim a chess fact in lesson text that you did not replay with chess.js.
- Lesson titles never print the answer. Opponent branches use `alternatives` on opponent moves with
  `frequency` taken from `src/data/seed_hoot65_games.json` (301 real games).
- Work on a feature branch, commit with clear messages, fast-forward `main` to publish.

## What exists today

- **The board** (`#/train`, `src/views/TrainerView.tsx`), the page the app opens on since 2026-12-26.
  hoot65 asked for a "very very minimal" site with "absolutely no verbosity", training on the board
  only: one picker (the openings, or "My mistakes"), the board, four buttons (back, forward, hint,
  next) and one menu that holds every other section. **Add no text to this page**; the lessons keep the
  explanations. How it works:
  - `src/curriculum/boardOpenings.ts` turns the lessons into lines: every main line, branch and exercise,
    weighted by how often the opponents go that way. The next line is the one with the most new or due
    review cards (`nextLine`), and a line with a mistake in it comes back after two others. The first
    correct answer in a position rates the lesson's own FSRS card; a hinted or shown one rates it Again.
  - `src/analytics/moveMark.ts` marks each move by the chance to win it gives away (Lichess's curve):
    !! a sound sacrifice, ! the only good move, a star for the best or the opening's own move, a tick for
    a good one, ?! ? ??, and a cross for a win let go. A mark that is not sound shows the reply in red
    and waits: back (or a tap on the board) takes the move back, forward plays the punishment on.
  - The hint draws up to four numbered arrows in the colours of their marks, the opening's own move
    first and then the engine's order. Choosing one plays it and shows the line behind it.
  - `src/engine/boardEngine.ts` runs the shipped Stockfish, the position on the board first, looking
    ahead while hoot65 thinks. A sound move outside the opening is accepted and the engine plays on.
- **Rematch** (`#/practice`, `src/views/PracticeView.tsx`, `src/services/rematch.ts`):
  hoot65 today against the hoot65 who played the game. "My mistakes" on the board plays the same pool
  and writes to the same record. The pool is the archive's 103
  positions from real games (the four drill sets and the missed wins of the tactics deck) and, before
  them, the mistakes of the latest games (next point). The board opens one move early,
  the opponent's move is played, and the first move made decides the point; the game's own move is
  answered with the reply that punished it. A set is eight positions; a lost one is back the next day,
  a won one after 3, 10, 30 and 90 days, and three new ones always get into a set. Results are kept in
  localStorage (`my_chess_rematch_v1`, in the backup) and also rate the drill's FSRS card or the tactic.
  Below the board: the longer exercises (review session, a game with both checks, ten tactics, warm-up,
  plans, a lesson), positions beaten out of the pool, and the week's practice days. No streaks and no
  count of what is overdue: the page shows what was won, not what is owed.
- **New games feed Rematch** (`src/services/recentMistakes.ts`, `src/analytics/mineGame.ts`,
  `src/engine/stockfish.ts`): "Get my new games" on the Rematch page, and Sync on the Games page, read
  the games since the last one searched; Stockfish 19 (the 1.8 MB lite single-threaded build in
  `public/engine`, GPL-3, in a worker of its own, loaded only for this) scores each game, and simple board
  checks name the mistakes a player could have seen. Finds are kept in localStorage
  (`my_chess_found_mistakes_v1`, in the backup). The app ships with the finds up to `through` in
  `src/data/recent_mistakes.json`; to move that date on, download the months
  (`scripts/game-analysis/download.mjs`) and run `scripts/recent-mistakes.ts` (same finder, full
  Stockfish). These positions have no lesson, item code or review card: only Rematch uses them.
- **Look**: one typeface (Archivo variable, condensed for scores through the `.poster` class), a green
  baize page, cream text, and brass (`bg-brass-400 text-ink`) for the one main action of a screen. The
  Tailwind colour names are mapped to these hues in `tailwind.config.js` (slate, sky and indigo are
  baize; amber is brass; emerald means right; rose means wrong), so use the names, not new hex values.
  Pieces glide (`piecesMoved` in `src/components/Chessboard.tsx`) unless reduced motion is asked for.
- **Sections** (`SECTIONS` in `src/App.tsx`): Board, Rematch, Play, Lessons, Games, Insights, Worksheets,
  Book, all in one menu (the three dots). Every page but the board has a slim bar with the way back to
  it. In e2e specs open a section with `openSection` (`tests/e2e/sections.ts`).
- **Play vs Maia** (worker engine with opening book, Maia neural net, heuristic fallback; a
  main-thread fallback answers within 4 s if the worker is slow). Phone layout has an engine strip
  above the board. The opening book is the archive opponents' moves; a practice clock (off by
  default) runs 10+0, 5+0 or 3+2 with a cue after 30 seconds on one move and the pace against the
  opponents; a switch asks the board question (what the engine's last move attacks) before each move.
- **Games** (the `database` route): Chess.com sync, PGN upload, replay, JSON export/import (schema v2 with FSRS
  cards and review log).
- **Insights** (the `diagnostics` route; `src/analytics/diagnostics.ts`, `repertoire.ts`): measured habit
  detectors (Scandinavian 2.e5, early queen sortie, ...Bg4 aftermath, Blackburne-Shilling
  handling, mated/lost on time while ahead), repertoire trees for both colours with first-divergence
  detection ("Where you leave the repertoire"), "Practice this" (one-decision drill from a deviation
  via `src/curriculum/factories.ts`) and "Adopt Repertoire". The first tab opens with "Where your
  points go" (the archive analysis's six habits, each linked to its drill). Tabs "Mistakes" (reviewed
  games counted, batch review, habit scorecard) and "Clock and endings" (time losses, pace against the
  opponents, how games ended, resignations playable on against Maia).
- **Lessons** (`src/views/LessonsView.tsx`): branching lessons, lesson tree beside the
  board (click a node to jump there), hint ladder theme/piece/square, refutation playback on
  mistakes, exercises, per-decision FSRS cards (`src/services/cards.ts`, `sessionQueue.ts`,
  `fenKey.ts`) with inferred ratings, review sessions of the due cards. Phone: lesson picker above the
  board. The default list ("My Lessons") is the study path in `src/curriculum/patternPath.ts`:
  four drill sets from hoot65's own games, then the core lessons in five groups (the last, "Finish
  the game", has the queen and rook mates, king and pawn against king and stalemate), each group
  repeating one pattern and headed by the check that catches it; the phone picker and Part I of the
  lesson book use the same order. The header holds today's routine and the trainers: warm-up,
  tactics deck, speed run, progress (with mastery by group), plan review.
- **Printable Worksheets** and the generated **lesson book** (`scripts/lesson-book.ts`).
- **Lesson Book** tab (`#/book`, `src/views/BookView.tsx`): every page of the deployed PDF, drawn by
  pdf.js (legacy build, loaded only on this tab) page by page as the reader scrolls, so the whole
  book shows on a phone too; the book's bookmarks as a contents menu, a page box, and the PDF to
  download or print. `/my-chess/book/` redirects to it. The dev server serves a locally built `book/`
  at the same path; without one the tab says the book is made at publish time.

## Maintainer decisions already taken (do not reopen)

1. 4.b4 (Evans Gambit) is the book move after 1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5.
2. Against 1.d4 Black plays the c6-d5 wall (Slav vs 2.c4, Caro-style vs the London), not the
   King's Indian.
3. Off-repertoire trap lessons stay as a hidden Pattern Library (`relevance: 'outside-repertoire'`).
4. No page references in book attributions (chapter names only).
5. Scheduler is FSRS, not SM-2.

## The opening study order (from hoot65's 301 games; score = wins + half draws)

Build lesson content and drills in this order. Each item names the line, the evidence and what
"done" means.

As White (1.e4):
1. Italian, Evans Gambit after 3...Bc5 (7 games, 86%): already a full lesson with branches. Done
   when the 4.b4 Bxb4 5.c3 lines are drilled and the Bb6 retreat branch is covered.
2. Italian vs 3...h6 (16 games, 50%) and 3...Nf6 Two Knights (12 games, 50%): branches exist in the
   Evans lesson (4.d4/4.c3 vs ...h6, 4.d3 vs ...Nf6). Done when each has 3-4 student decisions with
   annotations and an exercise.
3. Anti-Scandinavian 2.exd5 (17 games, 47%; 2.e5 played in 15): drill exists. Done when the
   3...Qd8 and 3...Qe6+ branches have exercises.
4. Blackburne-Shilling 3...Nd4 (5 games, 0%): branch exists (4.Nxd4!, never 4.Nxe5? Qg5). Done
   when the 4...exd4 5.c3 continuation is a card.
5. Anti-Sicilian (15 games, 43%, NO lesson yet): write one simple system (e.g. 2.Nc3 / 3.Bb5 or
   the Alapin 2.c3) as a new core lesson with archive-weighted branches.
6. Vs Caro-Kann (19 games, 68%) and French (10 games, 50%): keep; the Caro drill only fixes 3.h3?!.

As Black:
1. Vs 1.d4: the c6-d5 wall (30 games, 37%): repertoire lines exist in `repertoire.ts`
   (`black-slav-wall`, `black-wall-vs-london`, `black-wall-vs-nf3-*`). Write them as full lessons
   with branches (2.c4 7 games 29%; 2.Bf4 London 11 games 45%; 2.Nc3/2.Bg5 9 games 44%).
2. Caro-Kann Advance 3.e5 (14 games, 61%): repertoire line exists; make it a lesson with the 3...Bf5
   decision and the typical ...e6, ...c5, ...Nd7 plan.
3. Caro-Kann vs 2.Nf3 / 2.Nc3 (24 games, 58%): lesson on when ...Bg4 is safe (rank closed by a pawn
   on d4/e4) and when not.
4. Caro-Kann Classical 3.Nc3 dxe4 4.Nxe4 Bf5 (4 games, 25%): short line, drill until automatic.
5. Pirc/Philidor 1...d6 (41 games, 49%): no new content; fold into 1...c6 over time.
6. 1.c4 / 1.Nf3 (13 games, 46%): answer ...c6 and ...d5, same wall; a short lesson later.

Update (2026-12-25), from the last year's 544 games (25 December 2025 to 25 December 2026): White's
half of the order starts with what hoot65 plays most, the Italian, taught as one plan: castle, d4, e5.
- The study path opens its opening groups with "Castle, d4, e5" (`pattern-castle-d4-e5`): the new
  lessons against 3...h6 (`lesson-italian-vs-h6`, 26 games, 12 points) and 2...d6
  (`lesson-white-vs-philidor`, 25 games, 15 points) in `src/curriculum/italianPlan.ts`, then the Two
  Knights (31 games, 20 points) and the Evans.
- The lessons follow hoot65's own sound moves: 4.O-O against 3...h6 (26 of 26), 4.d4 against 3...Nf6
  (26 of 31) and 8.Bxf7+ in the Evans after 7...dxc3 (6 of 6; Stockfish +1.5 against +1.0 for 8.Qb3).
  Before this the Evans lesson taught 4.d4, 4.d3 and 8.Qb3 there.
- They correct the moves hoot65 repeated: 8.Re4 or 8.Nxd4 where 8.h3 or 8.exd6+ wins (3...h6 line),
  7.Bg5 and 6.b4 against 5...Bc5 and 7.Nxd4 against 5...Nxe4 (Two Knights), the missed 6.Qb3 against
  2...d6, 4.O-O against 3...Bc5 (1 point in 6; 4.b4 scored 9 in 12).
- Branch weights in these four lessons are the year's counts by position
  (`tests/fixtures/year-openings.json`, first twelve moves of each game); every count and fact is replayed in
  `tests/unit/curriculum/italian-plan.spec.ts`, which also checks that no two core lessons teach a
  different move in one position. Legal's mate now starts at the sacrifice (`startPly` 8) for that reason.
- Next, as Black: hoot65 changed defence twice in the year, 1...c6 until July (96 games, 53%), 1...d6
  from August to October (60 games, 48%) and 1...c5 in November and December (35 games, 47%), while the
  lessons cover only the Caro-Kann. hoot65 answered "Build the Sicilian" (next point).

Update (2026-12-26): the Sicilian as Black, three lessons in `src/curriculum/sicilianPlan.ts`, in the
study-path group "Three moves at d4" (`pattern-three-moves-at-d4`): ...g6, ...Bg7 and ...Nc6 look at d4,
and White's d-pawn decides the rest (quiet: ...e6, ...Nge7, ...d5; 3.d4: ...Nf6 and castle; c3: ...d5 at
once). It is hoot65's own set-up with one change of order, ...Nc6 before ...e6.
- The Caro-Kann lessons stay as they were: both defences are in the plan, and the review card after
  1.e4 accepts 1...c5 and 1...c6. The Caro-Kann scored better in the year (50.5 points in 96 games
  against 16.5 in 35), so do not remove it.
- Every decision was compared with Stockfish 19's best moves; counts and facts are replayed in
  `tests/unit/curriculum/sicilian-plan.spec.ts`.
- Ideas from an outside research note hoot65 shared (Italian, Caro-Kann and Pirc; web sources, numbers not
  checked by us): it argues for one Black structure, ...c6 and ...d5, which the wall already is. Not yet
  covered as White: the Pirc (1...d6 and 2...Nf6), the Petrov, the Alekhine. Check any line with the
  engine before using it.

Update (2026-12-27): "What is next, Pirc or Caro-Kann?" The Caro-Kann: 96 games in the year, the most of
any defence, and the best score (53%, against 48% for 1...d6 and 47% for 1...c5). Two lessons in
`src/curriculum/caroPlan.ts`, study-path group "Two captures in the Caro-Kann"
(`pattern-caro-two-captures`), first in the board's Caro-Kann:
- `lesson-black-caro-take-e4`: White guards e4 (Nc3, Nd2 or d3), take on e4. Not taken in 7 of 8 games, 1 point.
- `lesson-black-caro-h3-question`: h3 against the bishop on g4, take on f3. 28 positions, back to h5 in 20.
- Exercises from hoot65's games: two missed ...Bxf3 that win or keep a piece, one that keeps the balance,
  and three missed queen checks that win a loose piece (in the 2.f4 and the 2.e5/2.d3 lessons).
- The Advance lesson now answers 4.c4, 4.Nc3, 4.f4 and 4.h3. Every position of the Black Caro-Kann lessons
  has one main answer (`tests/unit/curriculum/caro-plan.spec.ts`); keep it so.

Update (2026-12-27): "Build 1.d4 lessons", from hoot65's own 1...Nf6 (51 of 56 games) instead of 1...d5. The
three lessons keep their ids and moved to `src/curriculum/wallPlan.ts`; the wall itself (decision 2) stands.
- Order: ...Nf6, ...c6, ...d5. One exception: 2.Nc3 d5 at once, because 2...c6 allows 3.e4 (played in 6 of 8
  games, 2 points).
- London: 3.e3 Qb6 hits b2 (Stockfish's first choice), then ...d5, ...Bf5, ...e6. 2.c4: take on c4 unless e3
  guards it. 2.Bg5 c6 3.e3? Qa5+ wins the bishop.
- hoot65's usual ...d6 is not called a mistake: against the London it is as good by the engine, and with ...d6 the
  year brought 19 points in 37 games against 2 in 8 with c6 and d5. The case for the wall is one structure with
  the Caro-Kann and the engine's verdict against 2.c4 and 2.Nc3; if hoot65 prefers ...d6 against the London, the
  lesson can follow that (3...Qb6 4.b3 d6 is sound).
- `repertoire.ts` has the new order and two new lines (2.Nc3, 2.Bg5), so Diagnostics no longer flags 1...Nf6 and
  flags 2.Nc3 c6 instead. Study-path group "One wall against 1.d4" (`pattern-one-wall`); 13 groups now.
- Counts and facts are replayed in `tests/unit/curriculum/wall-plan.spec.ts`.

Update (2026-12-27): White against the Sicilian, from hoot65's own 2.Nf3 (22 of 26 games) instead of 2.c3, which
hoot65 had not played once. `src/curriculum/antiSicilian.ts`, study-path group "c3 and d4 against the Sicilian"
(`pattern-c3-d4-sicilian`); 14 groups now.
- `lesson-alapin-sicilian-centre` (same id): 2...d6, 2...g6, 2...a6. 3.c3 and d4; against ...d6 and ...Nf6 4.Be2, because
  4...Nxe4 loses the knight to 5.Qa4+.
- `lesson-white-sicilian-nc6-e6` (new): 2...Nc6 (11 of 22 games) and 2...e6. ...Nf6 is met by e5, and Bc4 comes when
  it hits the knight on d5; after ...e6 and ...d5 the push e5 is the French Advance hoot65 already studies.
- Do not claim more than the evidence: with the bishop on c4 by move three hoot65 scored 11 points in 22 games,
  and against 2...d6 Stockfish rates 3.c3 and 3.Bc4 alike (0.0). The case for c3 is one plan for every reply.
- Four exercises from hoot65's games. Three White lines in `repertoire.ts`, so Diagnostics shows where the Sicilians
  leave the plan. Counts and facts: `tests/unit/curriculum/anti-sicilian.spec.ts`.
- The board now weighs a lesson's own line twice a side line where no reply is counted (`boardOpenings.ts`).
- Pirc, Modern and Petrov as White (2026-12-29), `src/curriculum/whitePlans.ts`, study-path group "Line up, then open the
  line" (`pattern-line-up`); 15 groups now. `lesson-white-vs-pirc-modern` keeps hoot65's own set-up (Nc3, d4, Be3, Qd2,
  O-O-O, h4: 10 points in 16 games) and answers ...Ng4 (Bg5), ...b5 (take) and ...c5 or ...e5 (take, the rook is on d1).
  `lesson-white-vs-petrov`: 3...Nxe4 4.Qe2, 3...Nc6 4.Nxc6 and 5.d3, 3...Qe7 and 3...d6 4.Nf3. Tests:
  `tests/unit/curriculum/white-plans.spec.ts`. With these every defence hoot65 met five times or more has a lesson.
- "Can we connect French defense ideas too?" (2026-12-29): the pawn chain d4-e5 against d5-e6 joins the French Advance, the
  Sicilian with ...e6 and the Caro-Kann Advance as Black: study-path group "One chain, both sides" (`pattern-one-chain`, in
  place of "Loose pieces on the long lines"). New `lesson-white-french-chain` (`src/curriculum/frenchChain.ts`): guard d4,
  Nc3 after the trade, Bxh7+ when Black castles early. hoot65 scored 12 points in 19 games with this chain, but only 2 of
  them were among the 17 French games (2.Nc3 10 games, 2.Nf3 5, 2.d4 1).
- The board links the openings of one side (`positionIn` in `boardOpenings.ts`): where a line ends in a position another
  opening knows, it is played on as that one, and the answers count for that lesson's cards. It also joins 1...Nc6 to
  the Italian and 1.c4 to the Slav.
- The French as Black was not added: the Caro-Kann Advance is the same chain with the c8 bishop already outside.
- Advice given to hoot65: play 20 to 30 games with the new lines, then sync and compare ...d5 with ...d6 against 1.d4
  and 3.c3 with 3.Bc4 against the Sicilian. On 2026-12-29 only one
  game had been played since the lessons went live (1.e4 e6 2.a3, lost), so nothing can be compared yet.

Status (2026-11-01): White 1-5 and Black 1-4 and 6 are done (Black 5 needs no new content).
Engine pass (2026-11-01): Stockfish 19 and Maia changed five lines (the reasons are in
`docs/pedagogy-audit.md`): the Blackburne-Shilling continuation is now 4...exd4 5.O-O, with 6.Bxf7+
and 7.Qh5+ against a bishop on c5; the Advance trades first, 7...cxd4 8.cxd4 Qb6; the Evans
Compromised Defence plays 9.Bg5; the Konikowski 9.Bf4 and the Elephant 7.Nxf6+ and 8.d4.
`npx tsx scripts/engine-audit.ts` re-checks every answer.
- White 1-3: the Evans lesson has a 5...Ba5 branch (6.d4 exd4 7.O-O Nge7 8.cxd4 d5 9.exd5 Nxd5
  10.Ba3), four decisions each against 3...h6 and 3...Nf6 with an exercise each, and the
  Scandinavian drill has exercises for 3...Qd8 and 3...Qe6+.
- White 4: `lesson-blackburne-shilling-drill` (weakness drill) has 4.Nxd4 exd4 5.c3 as its main
  line, with feedback for the 5.Qf3 played in all three archived games.
- White 5: `lesson-alapin-sicilian-centre` (`src/curriculum/antiSicilian.ts`), 2.c3 and 3.d4,
  branches weighted by Black's second move in the archived Sicilians.
- Black 1-4: six lessons in `src/curriculum/blackRepertoire.ts` (course `course-black-repertoire`):
  the wall vs the London, 2.c4 (Slav) and 2.Nc3/2.Bg5, and the Caro-Kann Advance, ...Bg4 timing vs
  2.Nf3/2.Nc3, and Classical. The repertoire lines open these lessons through
  `src/curriculum/repertoireLessons.ts`; the Advance plan line now mirrors the lesson.
- Black 6: `lesson-black-wall-vs-flank` answers 1.c4 and 1.Nf3 with ...c6 and ...d5. The main line
  (2.b3) keeps the plan without d4; 2.Nc3 d5 3.d4 reaches the Slav, 1.Nf3 c6 2.d4 d5 the 1.d4 wall
  lines and 2.e4 d5 the Caro-Kann. The Black plan has matching lines `black-wall-vs-english` and
  `black-wall-vs-reti`, so Diagnostics flags the 1.c4/1.Nf3 games that leave the wall.
- `tests/unit/curriculum/study-order.spec.ts` replays every archive count used as a branch weight
  and every fact the new exercises state.
- The lesson book's over-the-board practice now has blanks for every branch reply as well as the
  main line ("The other replies", answers in the key), and Black chapters say White moves first.
- Study path (2026-11-01): `src/curriculum/patternPath.ts` orders the core lessons in five groups
  that each repeat one pattern; `tests/unit/curriculum/pattern-path.spec.tsx` replays every fact a
  group states. Keep every core lesson in exactly one group when adding lessons.
- Archive analysis (2026-11-01): `docs/game-analysis.md` scores all 4,101 Chess.com games with Maia
  (toolkit in `scripts/game-analysis/`, its own `package.json`, not part of the build). It found no
  measurable cost in opening choices; the points go to loose pieces, unanswered threats, missed free
  pieces and the clock. Re-run it as more games are played.
- Game drills (2026-11-01): `src/curriculum/gameDrills.ts` turns `src/data/game_drills.json` (picked
  by `scripts/game-analysis/drills.mjs`) into 64 one-decision lessons: 16 positions where the
  opponent's last move attacked a piece that hoot65 left, 16 where an enemy piece could be won and
  was not, 16 where nothing was in danger until hoot65's own move left a piece to take, and 16 where
  hoot65's move let the opponent mate at once (scanned back to January 2024). Every set is vetted
  by Stockfish with `scripts/game-analysis/verify-drills.mjs` (no lost games, a game move that cost
  at least 1.5 pawns, answers within 1.5 pawns of the best or still winning by 3). Each accepts the
  moves that keep (or win) the material and pass that cut, plays out the punishment after the game
  move, and has its own review card.
  They open the study path as four rows of numbered tiles ("From Your Games" course), print as four
  one-page chapters of the newest 12 diagrams in the book, and
  `tests/unit/curriculum/game-drills.spec.ts` works out every fact their text states. Re-run the scan,
  `verify-drills.mjs vet` and `pick` as new games come in (`scripts/game-analysis/README.md`).
- Lesson book print layout (2026-11-01): printed double-sided, every page with questions is the
  front of a sheet whose back holds its answers, so each sheet can be used on its own. The four drill
  pages come first, each with its answers on the back; the lesson chapters are study pages; the
  practice for every lesson (the line and each reply as scoresheet rows with blanks, and the exercises)
  is gathered at the end as blocks that `npm run book:pdf` packs onto practice sheets in the browser,
  moving each sheet's answers to its back. Chromium cannot force a front page, so the PDF step renders
  a draft, reads from its bookmarks where each heading landed, puts a notes page wherever a sheet would
  start on a back (rendering again after each), fills in the page numbers (contents and each chapter's pointer to its
  practice), renders the book, and fails if any sheet is not a front page followed by its answers.
  96 US Letter pages, 28 sheets (the four drill sheets, three tactics sheets at the end of Part I,
  twenty-one practice sheets), 539 answers. Diagrams are SVG drawings with the app's
  piece set (`public/pieces`); the fonts are Times New Roman and Arial, whose metric twins Liberation
  Serif and Sans the Linux runner has, so pages break the same way there. All text is black and dark
  squares are a light grey.
- Mastery codes (2026-11-02, asked for by hoot65): every lesson (L), exercise (E), position from
  the games (G), tactic (T) and worksheet (W) has a code, given once by `npm run codes` and kept in
  `src/data/item_codes.json`. Codes are never renumbered or reused, so the code on an old printout
  still names the same item. The book prints it beside every chapter (and in the contents), practice,
  exercise, drill position and tactic; the app shows it on lesson cards and the lesson header,
  exercises, drill tiles (tooltip), tactics and worksheets. When hoot65 says they have mastered
  something, `npm run codes -- master L12 T40` puts the codes on `src/data/mastered.json` with the
  date, and the book and the app leave those items out: a lesson goes with its practice and its
  exercises, a drill sheet and the tactics sheets take the next positions, a mastered lesson's cards
  leave the sessions, and the Lessons tab keeps mastered lessons under "Mastered". Publishing
  rebuilds the deployed book and app. `npm run codes -- restore L12` undoes it and `npm run codes --
  list` prints every code. A new lesson, exercise or tactic fails
  `tests/unit/curriculum/item-codes.spec.ts` until `npm run codes` gives it a code.
Next: the roadmap below.

## Roadmap items not yet built (see `docs/pedagogy-audit.md` Section 7)

- QW-8 is done (2026-11-01): every refutation line must show what the mistake costs (a legality test
  checks mate, a lasting material gain or stalemate), superlatives are gone with every fact replayed,
  and the Schiller/Watson and Giddins attributions are corrected. QW-7 is done (2026-11-01): CI runs Vitest and Playwright on every
  branch push and before every deploy, `playwright.config.ts` reads `PLAYWRIGHT_EXECUTABLE_PATH`, the
  33 `isVisible` guards left in the specs are gone, and specs 03 and 09 mock every Chess.com request.
  QW-6 is done (2026-11-01): the tactical search
  generates each node's moves once as SAN and returns the same scores 2.5-4x faster (a fixture of 30
  game positions and 8 rule cases recorded before the change guards this), every Elo band of the
  heuristic opponent answers in about a second (1700 took 14 s and 1900 took 70 s), evaluations skip
  the 250 ms worker pause, move classes are mate-aware with evaluations clamped to 1000 cp, and
  `public/wasm` is gone: the runtime loads the one wasm Vite emits, so the site is 51 MB, not 150 MB.
  QW-5 is done (2026-11-01):
  the worksheet sheet names no answer (the full line, the narrative and the trap refutation are on
  the answer page), Black sheets are drawn from Black's side, squares print with
  `print-color-adjust: exact`, every exercise with its own position has a diagram, the Scotch
  exercise-2 FEN is fixed, and each sheet has a Date / Attempt / Score / Next review row.
- CL-3 done (2026-11-01). First slice: a game opened in the database can be reviewed (marks first,
  then Maia's critical moments named by `src/analytics/errorTaxonomy.ts`, in the engine worker), and
  each mistake with a material answer becomes a card that comes first among a session's new cards.
  Second slice: Diagnostics has a "Your Mistake Patterns" tab (`src/views/MistakePatternsPanel.tsx`,
  `src/analytics/mistakePatterns.ts`): every reviewed game counted per 100 of hoot65's moves by kind
  (with the check that catches it), by phase, by the time left on the clock and by month, and a batch
  review of the newest unreviewed games in the worker. Batch reviews are saved with `source: 'batch'`
  and no marks; opening such a game still asks for the marks first, then shows the batch result
  without running the engine. Reviews are in the JSON backup (a newer local review is kept). Not
  built: the Maia-in-Vitest spec (DC-7).
- CL-5 done (2026-11-01): a board question before every lesson and review decision (what the last
  move attacks, what is undefended, how many checks), a wrong answer rates the decision Hard, and a
  two-minute warm-up on positions from hoot65's games. The Play tab has the two archive habits as
  switches (2026-11-02): the board question before each of the student's moves against Maia, and a
  safety check before each move is played ("is it safe?", judged by the review's material search,
  `losesMaterial` in `src/analytics/errorTaxonomy.ts`, in the engine worker within 20,000 nodes);
  both belong to one position of one game; a safe move that leaves a loose enemy piece to take is held
  with the capture named (`missedCapture`). The warm-up's "Was it safe?" uses the same search within
  2,000 nodes and takes half its questions from 32 unsafe drill moves. Not built: the question about
  the opponent's likeliest reply after the student's move.
- CL-6 done (2026-11-01): play a finished lesson line on against Maia 1100/1300 from the Play tab,
  with plan goals (castle, develop, keep material, plus any `planMilestones`) and a review of the
  spar's moves; the engine worker is shared through `src/engine/EngineContext.tsx`. A game review's
  critical moments offer the same ("Play it again vs Maia", from the move before the mistake).
- Opening speed run done (2026-11-01): the Lessons header plays the current lesson's main line
  against the clock (`src/views/SpeedRunPanel.tsx`), the opponent's replies at once, three seconds a
  move as the target, the runs kept in localStorage.
- DC-5 done (2026-11-01): hash routes (`src/router.ts`: `#/lesson/<id>`, `#/play?fen=...`, one per
  tab, `#/game/<id>` for a stored game's replay and review) that the address bar follows, and a QR code to the lesson beside every chapter and drill sheet
  of the lesson book.
- DC-8 first slice done (2026-11-01): a Progress panel in the Lessons header (cards by state, recall
  today, the riskiest positions by `reachProb x (1 - recall)`, the moves mixed up, reviews due over
  two weeks), and a habit scorecard on the Diagnostics "Your Mistake Patterns" tab (castled by move
  10, minor pieces out by move 10, queen kept home, nothing left hanging in reviewed games).
- DC-4 first slice done (2026-11-01): the Worksheets tab prints the newest twelve mistakes of the
  reviewed games (`src/views/MistakeSheet.tsx`), the answers on a page of their own.
- CL-7 first slice done (2026-11-01): plan review, one FSRS idea card per opening lesson (the
  position the line reaches, the plan on demand, a self-grade), in localStorage. Not built: the
  automatic relation cues and idea cards in Today's session; multiple-choice plans were added on
  2026-11-02. The JSON backup
  carries the localStorage data too (`src/services/localData.ts`).
- DC-1 slice done (2026-11-02): the Progress panel shows mastery by study-path group (cards,
  reviewed, mastered = FSRS stability of a week or more, recall). Nothing is locked by it.
- DC-3 first slice done (2026-11-02): Diagnostics "Clock & Endings" tab (`src/analytics/clock.ts`,
  `src/analytics/endings.ts`, `src/views/ClockPanel.tsx`): time losses, games lost on time while
  ahead, the clock against the opponents after moves 10-40, long thinks; how every game ended, the
  games resigned with less than a rook down (no mate in one coming), each playable on against Maia,
  and stalemates given while ahead. A practice clock on the Play tab (`src/components/PracticeClock.tsx`,
  off by default; 10+0, 5+0, 3+2) with a cue after 30 seconds on one move. Every view fits a
  375-pixel phone (`tests/e2e/12-phone-width.spec.ts`).
- DC-2 slice done (2026-11-02): King and Pawn against King in "Finish the game"
  (`lesson-king-pawn-opposition`), checked by an exact retrograde solver
  (`scripts/game-analysis/kpk-solve.mjs`, its twin `tests/unit/curriculum/kpk-solver.ts`).
- DC-2 tactics deck done (2026-11-02): 234 tactics from the archive, right after a mistake by
  either player, one clearly winning move by Stockfish 19, plus 23 quiet control positions (nothing
  to win, several solid moves) and 23 keep-the-lead positions (ahead, several safe moves) (`scripts/game-analysis/tactics.mjs`,
  `tactics-pick.mjs`, `src/data/tactics_deck.json`), Woodpecker-lite on the Rematch page
  (`src/views/TacticsDeckPanel.tsx`): graded by solve time, Again first, retired after three Good
  solves in a row; a Worksheets sheet (also as "two moves ahead", a visualization format) and three
  lesson-book sheets. The Rematch page lists
  the day's longer exercises (warm-up, due cards, ten tactics, plans, and a game with the Play tab's two
  checks, done after thirty answers in games), each marked when done.
- A full archive stays responsive (2026-11-02, checked on all 4,097 of hoot65's games): Diagnostics
  reads the openings in 1.6 s instead of 10.7 (each position and move parsed once for the archive),
  in slices between frames beyond 800 games; the Games tab filters in memory and draws 50 rows at a
  time. The lesson book's "How to use" page carries a card of the checks in the order they come up
  at the board, with their points.
- DC-6 archive half done (2026-11-02): Maia's opening book is the archive opponents' moves
  (`scripts/game-analysis/opening-book.mjs`, 253 positions).
- DC-8 habit done (2026-11-02): "Kept a lead of 3 points for the next 10 moves" replaces "traded
  when ahead", which the archive does not support; king activity in the endgame was measured too and
  is not kept (see `docs/pedagogy-audit.md`).
- DC-1 re-scoped curriculum content for the lines above (this is where the opening order applies).
  Added 2026-11-02 from where the seed games leave the lessons: "Caro-Kann vs 2.Bc4"
  (`lesson-black-caro-vs-bc4`, 8 of the 67 Caro-Kann games), in the study-path group on loose
  pieces on long lines, and "Caro-Kann Exchange" (`lesson-black-caro-exchange`, 4 games), in the
  group on the Caro-Kann bishop; and as White "Two Knights with 4.d4" (`lesson-two-knights-d4`, the
  move hoot65 plays against 3...Nf6; since 2026-12-25 its drill starts at 4.d4 and it belongs to the group
  "Castle, d4, e5"), and
  "Against the Caro-Kann as White" (`lesson-white-vs-caro-kann`, 2.Nc3 d5 3.Nf3, the largest gap in
  the last year's 475 games), in the group on the Caro-Kann bishop, and "Caro-Kann vs 2.f4"
  (`lesson-black-caro-vs-f4`; hoot65 lost all six archive games against it), in the same group, and
  "Against 1...Nc6 as White" (`lesson-white-vs-nimzowitsch`) and "Against 2...f6 as White"
  (`lesson-white-vs-damiano`), in the group on the king in the centre, with "Caro-Kann vs 2.e5 and 2.d3"
  (`lesson-black-caro-vs-e5-d3`) after it: against 2.e5 the f-pawn stays home (the same Qh5+ pattern). Every
  stated fact is replayed in `tests/unit/curriculum/caro-*.spec.ts`, `two-knights-d4.spec.ts` and
  `white-vs-caro.spec.ts`.
  Other gaps that analysis showed, by seed games: 1.e4 e6 (10), 1.e4 g6 (7), 1.e4 Nc6 (5) as White
  (against 1...g6 hoot65 already scores 5 of 7); 2.d3 and 2.e5 (3 each) as Black now have a lesson, and so
  does the French: hoot65 chose the Advance, 2.d4 d5 3.e5, and "Against the French as White"
  (`lesson-white-vs-french`, in "Loose pieces on the long lines" after the Caro-Kann Advance) teaches
  ...c5 4.c3, ...Nc6 5.Nf3, and against ...Qb6 the c1 bishop staying home to guard b2 (6.a3 c4 7.Be2),
  with its seed counts taken by position, since five of the six games reaching 3.e5 came through
  1.e4 d5 2.e5 e6 3.d4 (`tests/unit/curriculum/white-vs-french.spec.ts`). hoot65's ten French games were
  not lost to the opening: the costly moves came at moves 6 to 11 (6.Nb5, 7.O-O-O, 9.Qh4, 9.Ng5). The Philidor (2...d6, 12 seed games, 7 points, always 3.Bc4) has its lesson since 2026-12-25; its
  losses in the seed games came at moves 7 to 10, three of them a sacrifice on f7 that did not work (10.Nxf7 twice,
  9.Bxf7+, 1.4 to 7 pawns by Stockfish 19): a candidate for a drill set from the games, "Does the
  sacrifice on f7 work?", vetted like the other four (`scripts/game-analysis/verify-drills.mjs`). The Italian against 3...d6 (4 games) and 3...f5
  (3 games) are now branches of the Evans lesson. Since 2026-12-25 every lesson
  plays 4.d4 against the Two Knights (3...Nf6), and the lesson covers 4...Bb4+, 4...d5, 4...Bd6 and
  4...Nxe4 too. Many
  exits are hoot65 leaving the plan themselves at move 1 as Black: 1...d6 in 41 of 108 games against
  1.e4 and 1...Nf6 in 29 of 30 against 1.d4 (the decided repertoire is the Caro-Kann and the c6-d5
  wall); the Diagnostics divergence list shows them.

## How to verify before pushing

```bash
npm ci
npm test
npx playwright install --with-deps chromium && npm run test:e2e
npm run build
git ls-files "*.pdf"   # must print nothing
```

Pushing the branch runs the same unit and browser suites in CI (`.github/workflows/test.yml`);
fast-forward `main` only once that run is green. The push to `main` runs them again before the deploy.
