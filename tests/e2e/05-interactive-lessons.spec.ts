import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { Chess } from 'chess.js';
import type { GameDrill } from '../../src/curriculum/gameDrills';
import type { TacticPosition } from '../../src/services/tacticsDeck';

// Read as a file: the test runner loads specs as ES modules, where a JSON import needs an attribute
const gameDrills: { threat: GameDrill[]; free: GameDrill[]; hang: GameDrill[]; mate: GameDrill[] } = JSON.parse(readFileSync('src/data/game_drills.json', 'utf8'));
const tacticsDeck: TacticPosition[] = JSON.parse(readFileSync('src/data/tactics_deck.json', 'utf8'));

test.describe('05. Interactive Lessons, Feedback Loops & Spaced Repetition (F16 - F18)', () => {
  test.beforeEach(async ({ page }) => {
    // These tests drive lesson moves; the board question before each move (CL-5) is tested on its own, with it on
    await page.addInitScript(() => window.localStorage.setItem('my_chess_cct_gate', 'off'));
    await page.goto('/');
    const lessonTab = page.locator('button:has-text("Interactive Lessons"), button:has-text("Lessons"), [data-tab="lessons"]').first();
    await expect(lessonTab).toBeVisible();
    await lessonTab.click();
    await expect(page.locator('.lessons-view, [data-view="lessons"]').first()).toBeVisible({ timeout: 10000 });
  });

  test('Displays curriculum lessons with source book attribution from local PDFs', async ({ page }) => {
    const view = page.locator('.lessons-view, [data-view="lessons"]').first();

    // Verify lessons list or cards are present
    const lessonItems = page.locator('.lesson-card, [data-lesson-id], button.lesson-item');
    await expect(lessonItems.first()).toBeVisible({ timeout: 10000 });

    // Verify book source attribution text (e.g. Tactics in Junior Openings, 101 Traps, LearningChess)
    await expect(view.getByText(/Tactics in Junior Openings|101|Schiller|Pinter|MCO/i).first()).toBeVisible();
  });

  test('Executes interactive drill: wrong move triggers shake, explanation, refutation playback and auto-rollback', async ({ page }) => {
    // The Scandinavian drill opens at its drill point (after 1.e4 d5) with a White pawn on e4
    await page.locator('[data-lesson-id="lesson-scandinavian-refutation-drill"]').click();
    const e4Pawn = page.locator('[data-square="e4"]');
    await expect(e4Pawn.locator('img')).toBeVisible();

    // Deliberate WRONG move: 2. e5?!  The board shakes at once...
    await e4Pawn.click();
    await page.locator('[data-square="e5"]').click();
    await expect(page.locator('.animate-shake')).toHaveCount(1);

    // ...specific instructional feedback names the game the habit comes from...
    const feedback = page.locator('.wrong-move-feedback, [data-feedback="wrong"]').first();
    await expect(feedback).toBeVisible({ timeout: 5000 });
    await expect(feedback).toContainText(/meny_26/);

    // ...then the refutation (2...d4) is played out before everything rolls back
    await expect(page.locator('[data-square="d4"] img')).toBeVisible({ timeout: 3000 });
    await expect(page.locator('[data-square="e4"] img')).toBeVisible({ timeout: 5000 });
    await expect(page.locator('[data-square="d5"] img')).toBeVisible();
    await expect(page.locator('[data-run-stats]')).toContainText(/1 slip/);
  });

  test('Drill positions from your games: a tile opens one, the game move shows its capture, a right move leads on', async ({ page }) => {
    // The newest threat drill, worked out from the data so a refreshed drill set keeps this test valid
    const d = gameDrills.threat[0];
    const board = new Chess(d.fenBefore);
    const last = board.move(d.lastSan);
    const played = new Chess(board.fen()).move(d.played);
    const right = new Chess(board.fen()).move(d.accepted[0]);
    const alt = (m: { color: string; piece: string }) => `${m.color === 'w' ? 'White' : 'Black'} ${m.piece}`;

    // The study path opens with the four sets as rows of numbered tiles
    const tiles = page.locator('[data-drill-set] [data-lesson-id]');
    await expect(tiles).toHaveCount(gameDrills.threat.length + gameDrills.free.length + gameDrills.hang.length + gameDrills.mate.length);
    await tiles.first().click();

    // The opponent's move is replayed; there is no lesson tree, which would print the answer
    await expect(page.locator(`[data-square="${last.to}"] img[alt="${alt(last)}"]`)).toBeVisible({ timeout: 3000 });
    await expect(page.locator('[data-tree-root="lesson"]')).toHaveCount(0);
    await expect(page.locator('[data-feedback="opponent-idea"]')).toContainText('What does it attack?');

    // The move from the game is answered with what it cost, then rolled back
    await page.locator(`[data-square="${played.from}"]`).click();
    await page.locator(`[data-square="${played.to}"]`).click();
    await expect(page.locator('.wrong-move-feedback, [data-feedback="wrong"]').first()).toContainText(d.opponent, { timeout: 5000 });
    await expect(page.locator(`[data-square="${played.from}"] img[alt="${alt(played)}"]`)).toBeVisible({ timeout: 5000 });

    // A right answer finishes the position and offers the next one
    await page.locator(`[data-square="${right.from}"]`).click();
    await page.locator(`[data-square="${right.to}"]`).click();
    await expect(page.locator('[data-section="drill-next"]')).toContainText(`Position 1 of ${gameDrills.threat.length}`, { timeout: 5000 });
    await page.locator('button[data-action="next-drill"]').click();
    await expect(tiles.nth(1)).toHaveAttribute('data-selected', 'true');
  });

  test('Playing correct move triggers positive feedback, auto-plays the opponent reply and shows its idea', async ({ page }) => {
    await page.locator('[data-lesson-id="lesson-scandinavian-refutation-drill"]').click();
    const e4Pawn = page.locator('[data-square="e4"]');
    await expect(e4Pawn.locator('img')).toBeVisible();

    // Correct move 2. exd5!
    await e4Pawn.click();
    await page.locator('[data-square="d5"]').click();

    await expect(page.locator('text=/Correct|Well done|Great move/i').first()).toBeVisible({ timeout: 5000 });

    // Opponent auto-replies 2...Qxd5 (Black queen on d5) and the scripted reply is explained
    await expect(page.locator('[data-square="d5"] img[alt="Black q"]')).toBeVisible({ timeout: 3000 });
    await expect(page.locator('[data-feedback="opponent-idea"]')).toContainText(/queen/i);

    // Playing 3.Nc3 reveals the authored arrow on the board after the move
    await page.locator('[data-square="b1"]').click();
    await page.locator('[data-square="c3"]').click();
    await expect(page.locator('[data-overlay="cues"] [data-arrow="c3d5"]')).toBeVisible({ timeout: 3000 });
  });

  test('Progressive hints go theme, then piece, then square, and never print the move', async ({ page }) => {
    await page.locator('[data-lesson-id="lesson-scandinavian-refutation-drill"]').click();
    await expect(page.locator('[data-square="e4"] img')).toBeVisible();

    const hintBtn = page.locator('button[data-action="hint"]').first();
    await hintBtn.click();
    const hint = page.locator('.hint-content, [data-hint="active"]').first();
    await expect(hint).toBeVisible();
    await expect(hint).toHaveAttribute('data-hint-level', '1');
    await expect(hint).not.toContainText('exd5');

    await hintBtn.click();
    await expect(hint).toHaveAttribute('data-hint-level', '2');
    await expect(hint).toContainText(/Pawn on e4/);
    await expect(hint).not.toContainText('exd5');

    await hintBtn.click();
    await expect(hint).toHaveAttribute('data-hint-level', '3');
    await expect(hint).toContainText('d5');
    await expect(hint).not.toContainText('exd5');
  });

  test('Spaced repetition: each decision is scheduled on its own card as it is played, and the schedule persists across reload', async ({ page }) => {
    // No self-grade bar: the rating is inferred from the run
    await expect(page.locator('[data-grade]')).toHaveCount(0);

    // Every card starts due today (the count appears once the cards have been created and counted)
    const dueBtn = page.locator('button[data-action="review-due"]');
    await expect(dueBtn.locator('[data-due-count]')).toHaveAttribute('data-due-count', /^[1-9]\d*$/);
    const dueBefore = Number(await dueBtn.locator('[data-due-count]').getAttribute('data-due-count'));

    // Complete the one-move stalemate lesson: 1.Qd8# from d6, then its exercise, then finish
    await page.locator('[data-lesson-id="lesson-stalemate-catastrophes"]').click();
    await expect(page.locator('[data-lesson-cards]')).toHaveAttribute('data-lesson-cards', '1');
    await expect(page.locator('[data-square="d6"] img[alt="White q"]')).toBeVisible();
    await page.locator('[data-square="d6"]').click();
    await page.locator('[data-square="d8"]').click();
    await expect(page.locator('text=/Correct|Well done|Great move/i').first()).toBeVisible({ timeout: 5000 });

    // The decision was reviewed the moment it was played: a clean first try is Good
    await expect(page.locator('[data-review-log] [data-rating="good"]')).toHaveCount(1);
    await expect(page.locator('[data-srs-message]')).toContainText(/Good: next review in/);

    await expect(page.locator('[data-exercise]')).toBeVisible();
    await page.locator('[data-square="d6"]').click();
    await page.locator('[data-square="d8"]').click();
    await page.locator('button[data-action="next-exercise"]').click();
    await expect(page.getByText('Lesson Completed!')).toBeVisible();
    // The exercise is not a card: still exactly one review this run
    await expect(page.locator('[data-review-log] [data-rating]')).toHaveCount(1);
    await expect(page.locator('[data-section="srs"]')).toContainText('1 decision scheduled this run: 1 good.');

    // Reload: the review survives in IndexedDB, so the card is no longer due and the queue is one shorter
    await page.reload();
    const lessonTab = page.locator('button:has-text("Interactive Lessons"), [data-tab="lessons"]').first();
    await lessonTab.click();
    await expect(page.locator('button[data-action="review-due"] [data-due-count]')).toHaveAttribute('data-due-count', String(dueBefore - 1));
    await page.locator('[data-lesson-id="lesson-stalemate-catastrophes"]').click();
    await expect(page.locator('[data-lesson-id="lesson-stalemate-catastrophes"]')).not.toContainText(/\bdue\b/);
    await expect(page.locator('[data-section="srs"]')).toContainText('Each decision you play is scheduled on its own card');
  });

  test("Today's session presents due positions one at a time and can be ended", async ({ page }) => {
    const dueBtn = page.locator('button[data-action="review-due"]');
    await expect(dueBtn.locator('[data-due-count]')).toHaveAttribute('data-due-count', /^[1-9]\d*$/);
    const due = Number(await dueBtn.locator('[data-due-count]').getAttribute('data-due-count'));
    // The button names the size of the sitting, not the whole pile
    const sitting = Number((await dueBtn.textContent())!.match(/Review (\d+) position/)![1]);

    await dueBtn.click();
    // The session is capped (at most 8 new cards and 30 reviews per day), so it holds at most `due` cards
    await expect(page.locator('[data-session-progress]')).toContainText(/card 1 of [1-9]\d*/);
    const total = Number((await page.locator('[data-session-progress]').textContent())!.match(/of (\d+)/)![1]);
    expect(total).toBe(sitting);
    expect(total).toBeLessThanOrEqual(due);
    // A review card shows a position to solve, not a lesson title or the lesson tree
    await expect(page.locator('[data-square="e4"]').first()).toBeVisible();
    await expect(page.locator('[data-tree="lesson"]')).toHaveCount(0);
    await expect(page.locator('[data-section="lesson-title"]')).toContainText(/to move/);
    // No second start while one runs
    await expect(dueBtn).toHaveCount(0);

    await page.locator('button[data-action="end-session"]').first().click();
    await expect(page.locator('[data-session-progress]')).toHaveCount(0);
    await expect(page.locator('[data-tree="lesson"]')).toBeVisible();
  });

  test('Opponent branches: the lesson tree lists the archive replies and the walk-through follows one of them', async ({ page }) => {
    await page.locator('[data-lesson-id="lesson-evans-gambit-destruction"]').click();
    const tree = page.locator('[data-tree="lesson"]');
    await expect(tree).toBeVisible();
    // After 3.Bc4 the archive's replies are branches with their shares
    await expect(tree.locator('[data-node="Nd4"][data-branch="true"]')).toHaveCount(1);
    await expect(tree.locator('[data-node="Nf6"][data-branch="true"]')).toHaveCount(1);
    await expect(tree.locator('[data-share]').first()).toBeVisible();

    // Play 1.e4 e5 2.Nf3 Nc6 3.Bc4: the reply is one of the known branches or the main line
    await page.locator('[data-square="e2"]').click();
    await page.locator('[data-square="e4"]').click();
    await expect(page.locator('[data-square="e5"] img')).toBeVisible({ timeout: 3000 });
    await page.locator('[data-square="g1"]').click();
    await page.locator('[data-square="f3"]').click();
    await expect(page.locator('[data-square="c6"] img')).toBeVisible({ timeout: 3000 });
    await page.locator('[data-square="f1"]').click();
    await page.locator('[data-square="c4"]').click();
    // The first walk-through follows the scripted main line, so the reply is 3...Bc5 and the tree marks it
    const replyNode = page.locator('[data-tree="lesson"] [data-current="true"][data-role="opponent"]');
    await expect(replyNode).toHaveCount(1, { timeout: 3000 });
    await expect(replyNode).toHaveAttribute('data-node', 'Bc5');
    await expect(page.locator('[data-tree="lesson"] [data-current="true"]')).toHaveCount(1);

    // A restart re-rolls the opponent's replies by frequency: whatever comes after 3.Bc4 is a known reply
    await page.locator('button[data-action="restart"]').click();
    await expect(page.locator('[data-square="e2"] img[alt="White p"]')).toBeVisible();
    await page.locator('[data-square="e2"]').click();
    await page.locator('[data-square="e4"]').click();
    await expect(page.locator('[data-square="e5"] img')).toBeVisible({ timeout: 3000 });
    await page.locator('[data-square="g1"]').click();
    await page.locator('[data-square="f3"]').click();
    await expect(page.locator('[data-square="c6"] img')).toBeVisible({ timeout: 3000 });
    await page.locator('[data-square="f1"]').click();
    await page.locator('[data-square="c4"]').click();
    await expect(replyNode).toHaveCount(1, { timeout: 3000 });
    expect(['Bc5', 'Nf6', 'Nd4', 'h6', 'd6', 'f5']).toContain(await replyNode.getAttribute('data-node'));
  });

  test('The lesson tree sits beside the board and clicking a node jumps to that position', async ({ page }) => {
    await page.locator('[data-lesson-id="lesson-evans-gambit-destruction"]').click();
    const board = page.locator('[data-section="board-column"]');
    const side = page.locator('[data-section="side-panel"]');
    await expect(board).toBeVisible();
    await expect(side.locator('[data-tree="lesson"]')).toBeVisible();
    // Side by side on a desktop viewport: the panel starts to the right of the board column
    const b = (await board.boundingBox())!;
    const s = (await side.boundingBox())!;
    expect(s.x).toBeGreaterThan(b.x + b.width - 1);

    await side.locator('[data-node="Nd4"] button[data-action="select-node"]').click();
    await expect(page.locator('[data-square="d4"] img[alt="Black n"]')).toBeVisible();
    await expect(page.locator('[data-tree="lesson"] [data-current="true"]')).toHaveAttribute('data-node', 'Nd4');
    await expect(page.getByText(/Your turn: find White/)).toBeVisible();
    await page.locator('[data-square="f3"]').click();
    await page.locator('[data-square="d4"]').click();
    await expect(page.locator('.correct-feedback')).toBeVisible();
  });

  test('Switching lesson during the exercise phase starts the new lesson cleanly on its own line', async ({ page }) => {
    await page.locator('[data-lesson-id="lesson-stalemate-catastrophes"]').click();
    await page.locator('[data-square="d6"]').click();
    await page.locator('[data-square="d8"]').click();
    await expect(page.locator('[data-exercise]')).toBeVisible();

    await page.locator('[data-lesson-id="lesson-evans-gambit-destruction"]').click();

    // The Evans lesson starts from the initial position in the line phase: nothing completed, grades gated
    await expect(page.locator('[data-square="e2"] img[alt="White p"]')).toBeVisible();
    await expect(page.locator('[data-exercise]')).toHaveCount(0);
    await expect(page.getByText('Lesson Completed!')).toHaveCount(0);
    await expect(page.locator('[data-review-log] [data-rating]')).toHaveCount(0);
    await page.locator('[data-square="e2"]').click();
    await page.locator('[data-square="e4"]').click();
    await expect(page.locator('.correct-feedback')).toBeVisible();
  });

  test('Caro-Kann vs 2.Bc4: the line from your games, 3...Qxd5?? answered, and the Qa5+ exercise', async ({ page }) => {
    await page.goto('/#/lesson/lesson-black-caro-vs-bc4');
    const move = async (from: string, to: string) => {
      await page.locator(`[data-square="${from}"]`).click();
      await page.locator(`[data-square="${to}"]`).click();
    };
    const yourTurn = page.getByText(/Your turn: find Black/);
    await expect(page.locator('[data-square="e4"] img[alt="White p"]')).toBeVisible({ timeout: 5000 });
    await expect(yourTurn).toBeVisible();
    await move('c7', 'c6');
    await expect(page.locator('[data-square="c4"] img[alt="White b"]')).toBeVisible({ timeout: 5000 });
    await move('d7', 'd5');
    await expect(page.locator('[data-square="d5"] img[alt="White p"]')).toBeVisible({ timeout: 5000 });
    // The queen may not take back: the c4 bishop sees d5
    await move('d8', 'd5');
    await expect(page.locator('.wrong-move-feedback, [data-feedback="wrong"]').first()).toContainText('takes the queen', { timeout: 5000 });
    await expect(page.locator('[data-square="d8"] img[alt="Black q"]')).toBeVisible({ timeout: 8000 });
    await expect(yourTurn).toBeVisible({ timeout: 8000 });
    await move('c6', 'd5');
    for (const [check, from, to] of [
      ['b5', 'b8', 'c6'],
      ['f3', 'a7', 'a6'],
      ['c6', 'b7', 'c6'],
      ['d4', 'e7', 'e6'],
    ] as const) {
      await expect(page.locator(`[data-square="${check}"] img[alt^="White"]`)).toBeVisible({ timeout: 5000 });
      await expect(yourTurn).toBeVisible({ timeout: 5000 });
      await move(from, to);
    }
    // The exercise: 5.d3? and the check that wins the b5 bishop
    await expect(page.locator('[data-square="b5"] img[alt="White b"]')).toBeVisible({ timeout: 10000 });
    await expect(page.locator('[data-square="d3"] img[alt="White p"]')).toBeVisible();
    await move('d8', 'a5');
    await expect(page.locator('.correct-feedback').first()).toContainText('5...Qa5+ checks along a5-e1', { timeout: 10000 });
    // Seven decisions scheduled: the slip on move 3 rated Again, the rest Good
    await expect(page.getByText(/7 decisions scheduled this run: 1 again, 6 good/)).toBeVisible();
  });

  test('Caro-Kann Exchange: the knight before ...e6, and the block on c6 against Bb5+', async ({ page }) => {
    await page.goto('/#/lesson/lesson-black-caro-exchange');
    const move = async (from: string, to: string) => {
      await page.locator(`[data-square="${from}"]`).click();
      await page.locator(`[data-square="${to}"]`).click();
    };
    const yourTurn = page.getByText(/Your turn: find Black/);
    for (const [check, from, to] of [
      ['e4', 'c7', 'c6'],
      ['d4', 'd7', 'd5'],
      ['d5', 'c6', 'd5'],
      ['c3', 'c8', 'f5'],
    ] as const) {
      await expect(page.locator(`[data-square="${check}"] img[alt^="White"]`)).toBeVisible({ timeout: 5000 });
      await expect(yourTurn).toBeVisible({ timeout: 5000 });
      await move(from, to);
    }
    // After 5.Nf3, ...e6 would let Bb5+ come with check: the lesson wants the knight first
    await expect(page.locator('[data-square="f3"] img[alt="White n"]')).toBeVisible({ timeout: 5000 });
    await move('e7', 'e6');
    await expect(page.locator('.wrong-move-feedback, [data-feedback="wrong"]').first()).toContainText('6.Bb5+', { timeout: 5000 });
    await expect(page.locator('[data-square="e7"] img[alt="Black p"]')).toBeVisible({ timeout: 8000 });
    await expect(yourTurn).toBeVisible({ timeout: 8000 });
    await move('b8', 'c6');
    for (const [check, from, to] of [
      ['b5', 'a7', 'a6'],
      ['c6', 'b7', 'c6'],
    ] as const) {
      await expect(page.locator(`[data-square="${check}"] img[alt^="White"]`)).toBeVisible({ timeout: 5000 });
      await expect(yourTurn).toBeVisible({ timeout: 5000 });
      await move(from, to);
    }
    // The exercise: block 6.Bb5+ with the knight that belongs on c6
    await expect(page.locator('[data-square="e6"] img[alt="Black p"]')).toBeVisible({ timeout: 10000 });
    await move('b8', 'c6');
    await expect(page.locator('.correct-feedback').first()).toContainText('6...Nc6 blocks', { timeout: 10000 });
  });

  test('Two Knights with 4.d4: castle, pin on the e-file, and take the defender on d5', async ({ page }) => {
    await page.goto('/#/lesson/lesson-two-knights-d4');
    const move = async (from: string, to: string) => {
      await page.locator(`[data-square="${from}"]`).click();
      await page.locator(`[data-square="${to}"]`).click();
    };
    const yourTurn = page.getByText(/Your turn: find White/);
    // The drill starts after 3...Nf6
    await expect(page.locator('[data-square="f6"] img[alt="Black n"]')).toBeVisible({ timeout: 5000 });
    await expect(yourTurn).toBeVisible({ timeout: 5000 });
    await move('d2', 'd4');
    await expect(page.locator('[data-square="d4"] img[alt="Black p"]')).toBeVisible({ timeout: 5000 });
    await expect(yourTurn).toBeVisible({ timeout: 5000 });
    await move('e1', 'g1');
    await expect(page.locator('[data-square="e4"] img[alt="Black n"]')).toBeVisible({ timeout: 5000 });
    await expect(yourTurn).toBeVisible({ timeout: 5000 });
    await move('f1', 'e1');
    await expect(page.locator('[data-square="d5"] img[alt="Black p"]')).toBeVisible({ timeout: 5000 });
    await expect(yourTurn).toBeVisible({ timeout: 5000 });
    // Your move in all three games: answered, and the position comes back
    await move('f3', 'd4');
    await expect(page.locator('.wrong-move-feedback, [data-feedback="wrong"]').first()).toContainText('7.Nxd4 was your move', { timeout: 5000 });
    await expect(page.locator('[data-square="f3"] img[alt="White n"]')).toBeVisible({ timeout: 8000 });
    await expect(yourTurn).toBeVisible({ timeout: 8000 });
    await move('c4', 'd5');
    await expect(page.locator('[data-square="d5"] img[alt="Black q"]')).toBeVisible({ timeout: 5000 });
    await expect(yourTurn).toBeVisible({ timeout: 5000 });
    await move('b1', 'c3');
    await expect(page.locator('[data-square="a5"] img[alt="Black q"]')).toBeVisible({ timeout: 5000 });
    await expect(yourTurn).toBeVisible({ timeout: 5000 });
    await move('c3', 'e4');
    // The exercise: the same position, without the line before it
    await expect(page.locator('[data-square="c4"] img[alt="White b"]')).toBeVisible({ timeout: 10000 });
    await expect(page.locator('[data-square="e4"] img[alt="Black n"]')).toBeVisible({ timeout: 10000 });
    await move('c4', 'd5');
    await expect(page.locator('.correct-feedback').first()).toContainText('7.Bxd5! takes the pawn', { timeout: 10000 });
  });

  test('Against the Caro-Kann as White: ask the bishop, take on d5 first, then chase it', async ({ page }) => {
    await page.goto('/#/lesson/lesson-white-vs-caro-kann');
    const move = async (from: string, to: string) => {
      await page.locator(`[data-square="${from}"]`).click();
      await page.locator(`[data-square="${to}"]`).click();
    };
    const yourTurn = page.getByText(/Your turn: find White/);
    await expect(page.locator('[data-square="c6"] img[alt="Black p"]')).toBeVisible({ timeout: 5000 });
    for (const [check, from, to] of [
      ['c6', 'b1', 'c3'],
      ['d5', 'g1', 'f3'],
      ['g4', 'h2', 'h3'],
    ] as const) {
      await expect(page.locator(`[data-square="${check}"] img[alt^="Black"]`)).toBeVisible({ timeout: 5000 });
      await expect(yourTurn).toBeVisible({ timeout: 5000 });
      await move(from, to);
    }
    // 4...Bh5: chasing at once is your habit; the lesson takes on d5 first
    await expect(page.locator('[data-square="h5"] img[alt="Black b"]')).toBeVisible({ timeout: 5000 });
    await move('g2', 'g4');
    await expect(page.locator('.wrong-move-feedback, [data-feedback="wrong"]').first()).toContainText('5.g4 at once', { timeout: 5000 });
    await expect(page.locator('[data-square="g2"] img[alt="White p"]')).toBeVisible({ timeout: 8000 });
    await expect(yourTurn).toBeVisible({ timeout: 8000 });
    await move('e4', 'd5');
    for (const [check, from, to] of [
      ['d5', 'g2', 'g4'],
      ['g6', 'f3', 'e5'],
    ] as const) {
      await expect(page.locator(`[data-square="${check}"] img[alt^="Black"]`)).toBeVisible({ timeout: 5000 });
      await expect(yourTurn).toBeVisible({ timeout: 5000 });
      await move(from, to);
    }
    // The exercise: 6...Bxg4?? and the pawn that takes it
    await expect(page.locator('[data-square="g4"] img[alt="Black b"]')).toBeVisible({ timeout: 10000 });
    await move('h3', 'g4');
    await expect(page.locator('.correct-feedback').first()).toContainText('7.hxg4 takes the bishop', { timeout: 10000 });
  });

  test('Caro-Kann vs 2.f4: the usual plan, and the queen check that punishes ...f6', async ({ page }) => {
    await page.goto('/#/lesson/lesson-black-caro-vs-f4');
    const move = async (from: string, to: string) => {
      await page.locator(`[data-square="${from}"]`).click();
      await page.locator(`[data-square="${to}"]`).click();
    };
    const yourTurn = page.getByText(/Your turn: find Black/);
    for (const [check, from, to] of [
      ['e4', 'c7', 'c6'],
      ['f4', 'd7', 'd5'],
      ['e5', 'c8', 'f5'],
      ['d4', 'e7', 'e6'],
      ['f3', 'c6', 'c5'],
      ['c3', 'b8', 'c6'],
    ] as const) {
      await expect(page.locator(`[data-square="${check}"] img[alt^="White"]`)).toBeVisible({ timeout: 5000 });
      await expect(yourTurn).toBeVisible({ timeout: 5000 });
      await move(from, to);
    }
    // The exercise, from White's side: 4...f6?? and the three moves that win the rook
    await expect(page.locator('[data-square="f6"] img[alt="Black p"]')).toBeVisible({ timeout: 10000 });
    await move('d1', 'h5');
    await expect(page.locator('[data-square="g6"] img[alt="Black p"]')).toBeVisible({ timeout: 5000 });
    await move('e5', 'g6');
    await expect(page.locator('.correct-feedback').first()).toContainText('7.Qxh8 wins it', { timeout: 10000 });
  });

  test('Against 1...Nc6 as White: take on d5 and hit the queen, and the knight that eyes c7', async ({ page }) => {
    await page.goto('/#/lesson/lesson-white-vs-nimzowitsch');
    const move = async (from: string, to: string) => {
      await page.locator(`[data-square="${from}"]`).click();
      await page.locator(`[data-square="${to}"]`).click();
    };
    const yourTurn = page.getByText(/Your turn: find White/);
    await expect(page.locator('[data-square="c6"] img[alt="Black n"]')).toBeVisible({ timeout: 5000 });
    await expect(yourTurn).toBeVisible({ timeout: 5000 });
    await move('g1', 'f3');
    await expect(page.locator('[data-square="d5"] img[alt="Black p"]')).toBeVisible({ timeout: 5000 });
    // Your move in both games, answered
    await move('e4', 'e5');
    await expect(page.locator('.wrong-move-feedback, [data-feedback="wrong"]').first()).toContainText('3.e5 was your move', { timeout: 5000 });
    await expect(page.locator('[data-square="e4"] img[alt="White p"]')).toBeVisible({ timeout: 8000 });
    await expect(yourTurn).toBeVisible({ timeout: 8000 });
    await move('e4', 'd5');
    await expect(page.locator('[data-square="d5"] img[alt="Black q"]')).toBeVisible({ timeout: 5000 });
    await expect(yourTurn).toBeVisible({ timeout: 5000 });
    await move('b1', 'c3');
    await expect(page.locator('[data-square="d6"] img[alt="Black q"]')).toBeVisible({ timeout: 5000 });
    await expect(yourTurn).toBeVisible({ timeout: 5000 });
    await move('d2', 'd4');
    // The exercise: 4...Qh5 and 5.Nb5
    await expect(page.locator('[data-square="h5"] img[alt="Black q"]')).toBeVisible({ timeout: 10000 });
    await move('c3', 'b5');
    await expect(page.locator('.correct-feedback').first()).toContainText('5.Nb5 attacks c7', { timeout: 10000 });
  });

  test('Against 2...f6 as White: take on e5, and the queen check if the pawn takes back', async ({ page }) => {
    await page.goto('/#/lesson/lesson-white-vs-damiano');
    const move = async (from: string, to: string) => {
      await page.locator(`[data-square="${from}"]`).click();
      await page.locator(`[data-square="${to}"]`).click();
    };
    const yourTurn = page.getByText(/Your turn: find White/);
    await expect(page.locator('[data-square="f6"] img[alt="Black p"]')).toBeVisible({ timeout: 5000 });
    await expect(yourTurn).toBeVisible({ timeout: 5000 });
    // Your move in all three games: answered, then the knight takes
    await move('f1', 'c4');
    await expect(page.locator('.wrong-move-feedback, [data-feedback="wrong"]').first()).toContainText('3.Bc4 was your move', { timeout: 5000 });
    await expect(page.locator('[data-square="f1"] img[alt="White b"]')).toBeVisible({ timeout: 8000 });
    await expect(yourTurn).toBeVisible({ timeout: 8000 });
    await move('f3', 'e5');
    await expect(page.locator('[data-square="e7"] img[alt="Black q"]')).toBeVisible({ timeout: 5000 });
    await expect(yourTurn).toBeVisible({ timeout: 5000 });
    await move('e5', 'f3');
    await expect(page.locator('[data-square="e4"] img[alt="Black q"]')).toBeVisible({ timeout: 5000 });
    await expect(yourTurn).toBeVisible({ timeout: 5000 });
    await move('f1', 'e2');
    // The exercise: 3...fxe5?? and the two queen checks
    await expect(page.locator('[data-square="f3"] img')).toHaveCount(0, { timeout: 10000 });
    await move('d1', 'h5');
    await expect(page.locator('[data-square="e7"] img[alt="Black k"]')).toBeVisible({ timeout: 5000 });
    await move('h5', 'e5');
    await expect(page.locator('.correct-feedback').first()).toContainText('4.Qh5+ Ke7 5.Qxe5+', { timeout: 10000 });
  });

  test('Caro-Kann vs 2.e5: hit the pawn at once, and the queen check that wins it after 3.d4', async ({ page }) => {
    await page.goto('/#/lesson/lesson-black-caro-vs-e5-d3');
    const move = async (from: string, to: string) => {
      await page.locator(`[data-square="${from}"]`).click();
      await page.locator(`[data-square="${to}"]`).click();
    };
    const yourTurn = page.getByText(/Your turn: find Black/);
    for (const [check, from, to] of [
      ['e4', 'c7', 'c6'],
      ['e5', 'd7', 'd6'],
      ['d6', 'e7', 'd6'],
      ['d4', 'd6', 'd5'],
    ] as const) {
      await expect(page.locator(`[data-square="${check}"] img[alt^="White"]`)).toBeVisible({ timeout: 5000 });
      await expect(yourTurn).toBeVisible({ timeout: 5000 });
      await move(from, to);
    }
    // The exercise: after 3.d4 dxe5 4.dxe5, the check that wins the e5 pawn
    await expect(page.locator('[data-square="d5"] img')).toHaveCount(0, { timeout: 10000 });
    await expect(page.locator('[data-square="e5"] img[alt="White p"]')).toBeVisible();
    await move('d8', 'a5');
    await expect(page.locator('[data-square="c3"] img[alt="White n"]')).toBeVisible({ timeout: 5000 });
    await move('a5', 'e5');
    await expect(page.locator('.correct-feedback').first()).toContainText('5...Qxe5+ takes it with check', { timeout: 10000 });
  });

  test('Against the French as White: the Advance, and the c1 bishop stays home while the queen eyes b2', async ({ page }) => {
    await page.goto('/#/lesson/lesson-white-vs-french');
    const move = async (from: string, to: string) => {
      await page.locator(`[data-square="${from}"]`).click();
      await page.locator(`[data-square="${to}"]`).click();
    };
    const yourTurn = page.getByText(/Your turn: find White/);
    const wrong = page.locator('.wrong-move-feedback, [data-feedback="wrong"]').first();
    await expect(page.locator('[data-square="e6"] img[alt="Black p"]')).toBeVisible({ timeout: 5000 });
    await expect(yourTurn).toBeVisible({ timeout: 5000 });
    // Your usual 2.Nc3 is answered, then the Advance
    await move('b1', 'c3');
    await expect(wrong).toContainText('2.Nc3 is good too', { timeout: 5000 });
    await expect(page.locator('[data-square="b1"] img[alt="White n"]')).toBeVisible({ timeout: 8000 });
    await expect(yourTurn).toBeVisible({ timeout: 8000 });
    for (const [check, from, to] of [
      ['e6', 'd2', 'd4'],
      ['d5', 'e4', 'e5'],
      ['c5', 'c2', 'c3'],
      ['c6', 'g1', 'f3'],
    ] as const) {
      await expect(page.locator(`[data-square="${check}"] img[alt^="Black"]`)).toBeVisible({ timeout: 5000 });
      await expect(yourTurn).toBeVisible({ timeout: 5000 });
      await move(from, to);
    }
    // The queen on b6: the c1 bishop may not leave b2
    await expect(page.locator('[data-square="b6"] img[alt="Black q"]')).toBeVisible({ timeout: 5000 });
    await expect(yourTurn).toBeVisible({ timeout: 5000 });
    await move('c1', 'e3');
    await expect(wrong).toContainText('6.Be3? Qxb2', { timeout: 5000 });
    await expect(page.locator('[data-square="c1"] img[alt="White b"]')).toBeVisible({ timeout: 8000 });
    await expect(yourTurn).toBeVisible({ timeout: 8000 });
    await move('a2', 'a3');
    await expect(page.locator('[data-square="c4"] img[alt="Black p"]')).toBeVisible({ timeout: 5000 });
    await expect(yourTurn).toBeVisible({ timeout: 5000 });
    await move('f1', 'e2');
    // The exercise from your game: 3...f6 4.Nf3 fxe5 5.Nxe5 Bd6, and the check on h5
    await expect(page.locator('[data-square="d6"] img[alt="Black b"]')).toBeVisible({ timeout: 10000 });
    await expect(page.locator('[data-square="e5"] img[alt="White n"]')).toBeVisible();
    await move('d1', 'h5');
    await expect(page.locator('[data-square="g6"] img[alt="Black p"]')).toBeVisible({ timeout: 5000 });
    await move('e5', 'g6');
    await expect(page.locator('.correct-feedback').first()).toContainText('6.Qh5+ g6 7.Nxg6', { timeout: 10000 });
  });

  test('Black-perspective lessons play the opponent\'s first move for the student', async ({ page }) => {
    await page.locator('[data-course="pattern-library"]').click();
    await page.locator('[data-lesson-id="lesson-siberian-trap"]').click();

    // 1.e4 is played automatically; Black (the student) is to move and the board is flipped
    await expect(page.locator('[data-square="e4"] img[alt="White p"]')).toBeVisible({ timeout: 3000 });
    await expect(page.getByText(/Your turn: find Black/)).toBeVisible();
  });

  test('With the switch on, a board question comes before each move: the board waits for the answer (CL-5)', async ({ page }) => {
    await page.locator('input[data-toggle="cct-gate"]').check();
    await page.locator('[data-lesson-id="lesson-scandinavian-refutation-drill"]').click();
    const question = page.locator('[data-section="board-question"]');
    await expect(question).toHaveAttribute('data-question-kind', 'attacks');
    await expect(question).toContainText('which of your pieces does d5 attack?');

    // The board waits for the answer
    await page.locator('[data-square="e4"]').click();
    await page.locator('[data-square="d5"]').click();
    await expect(page.locator('[data-square="e4"] img[alt="White p"]')).toBeVisible();

    // 1...d5 attacks only a pawn: the answer is Nothing
    await question.locator('button[data-action="question-none"]').click();
    await expect(question).toHaveAttribute('data-question-status', 'right');
    await page.locator('[data-square="e4"]').click();
    await page.locator('[data-square="d5"]').click();
    await expect(page.locator('.correct-feedback')).toBeVisible();

    // After the reply the next decision opens with a question about 2...Qxd5
    await expect(question).toHaveAttribute('data-question-status', 'asking', { timeout: 5000 });
    await expect(question).toContainText('Qxd5');
  });

  test('The two-minute warm-up asks board questions on positions from your games (CL-5)', async ({ page }) => {
    await page.locator('[data-tab="practice"]').click();
    await page.locator('[data-today="warmup"]').click();
    const modal = page.locator('[data-modal="warmup"]');
    await expect(modal).toBeVisible();
    const question = modal.locator('[data-section="board-question"]');
    await expect(question).toHaveAttribute('data-question-status', 'asking', { timeout: 10000 });
    // The kind of question is chosen at random: answer whichever it is
    const kind = await question.getAttribute('data-question-kind');
    expect(['knight', 'loose', 'safe', 'checks']).toContain(kind);
    if (kind === 'safe') await question.locator('button[data-answer="yes"]').click();
    else if (kind === 'checks') await question.locator('button[data-answer="0"]').click();
    else if (kind === 'loose') await question.locator('button[data-action="question-none"]').click();
    else {
      await modal.locator('[data-square="a1"]').click();
      await question.locator('button[data-action="question-done"]').click();
    }
    await expect(question).toHaveAttribute('data-question-status', /right|wrong/);
    await expect(modal.locator('[data-warmup-score]')).toContainText('of 1 right so far');
    await question.locator('button[data-action="question-next"]').click();
    await expect(question).toHaveAttribute('data-question-status', 'asking');
    await modal.locator('button[data-action="warmup-close"]').click();
    await expect(modal).toHaveCount(0);
  });

  test('Tactics deck: a position from your games, the winning move graded by time, and a wrong one shown the answer (DC-2)', async ({ page }) => {
    // The Rematch page lists the longer exercises: nothing done in a fresh profile; the tactics open the deck
    await page.locator('[data-tab="practice"]').click();
    await expect(page.locator('[data-section="today"] [data-today]')).toHaveCount(6);
    await expect(page.locator('[data-section="today"]')).toHaveAttribute('data-done', '0');
    await page.locator('[data-today="tactics"]').click();
    const modal = page.locator('[data-modal="tactics"]');
    await expect(modal.locator('[data-tactics-deck]')).toHaveAttribute('data-tactics-deck', String(tacticsDeck.length));
    await modal.locator('button[data-action="tactics-start"]').click();
    // A fresh profile starts with the deck's first position
    const first = tacticsDeck[0];
    await expect(modal.locator(`[data-tactic="${first.id}"]`)).toBeVisible();
    const m = new Chess(first.fen).move(first.solution);
    await modal.locator(`[data-square="${m.from}"]`).click();
    await modal.locator(`[data-square="${m.to}"]`).click();
    const PIECE: Record<string, string> = { q: 'Queen', r: 'Rook', b: 'Bishop', n: 'Knight' };
    if (m.promotion) await page.getByRole('button', { name: `${m.color === 'w' ? 'White' : 'Black'} ${m.promotion} ${PIECE[m.promotion]}` }).click();
    const result = modal.locator('[data-tactic-result]');
    await expect(result).toHaveAttribute('data-correct', 'true');
    await expect(result).toHaveAttribute('data-tactic-result', /good|hard|again/);
    await modal.locator('button[data-action="tactics-next"]').click();
    // The second: a wrong move (any legal move outside the accepted ones) is Again, and the answer goes on the board
    const id = await modal.locator('[data-tactic]').getAttribute('data-tactic');
    const second = tacticsDeck.find((t) => t.id === id)!;
    const wrong = new Chess(second.fen).moves({ verbose: true }).find((mv) => !second.accepted.includes(mv.san) && !mv.promotion)!;
    await modal.locator(`[data-square="${wrong.from}"]`).click();
    await modal.locator(`[data-square="${wrong.to}"]`).click();
    await expect(result).toHaveAttribute('data-tactic-result', 'again');
    await expect(result).toContainText(`The move is ${second.solution}.`);
    if (second.motif !== 'mate-in-one') {
      // The won position can be played out against Maia, from after the winning move
      await modal.locator('button[data-action="tactics-spar"]').click();
      await expect(page.locator('[data-section="spar"]')).toContainText('win it from here');
    } else {
      await modal.locator('button[data-action="tactics-close"]').click();
    }
    await expect(modal).toHaveCount(0);
    const states = await page.evaluate(() => JSON.parse(window.localStorage.getItem('my_chess_tactics_v1') ?? '{}'));
    expect(Object.keys(states).sort()).toEqual([first.id, second.id].sort());
  });

  test('King and pawn: the king takes the opposition, the pawn runs, and it promotes (Finish the game)', async ({ page }) => {
    await page.locator('[data-lesson-id="lesson-king-pawn-opposition"]').click();
    await expect(page.locator('[data-square="e6"] img[alt="White p"]')).toBeVisible();
    const play = async (from: string, to: string) => {
      await page.locator(`[data-square="${from}"]`).click();
      await page.locator(`[data-square="${to}"]`).click();
    };
    await play('d5', 'd6');
    await expect(page.locator('.correct-feedback')).toBeVisible();
    await expect(page.locator('[data-square="e8"] img[alt="Black k"]')).toBeVisible();
    await play('e6', 'e7');
    await expect(page.locator('[data-square="f7"] img[alt="Black k"]')).toBeVisible();
    await play('d6', 'd7');
    await expect(page.locator('[data-square="f6"] img[alt="Black k"]')).toBeVisible();
    await play('e7', 'e8');
    await page.getByRole('button', { name: 'White q Queen' }).click();
    await expect(page.locator('[data-square="e8"] img[alt="White q"]')).toBeVisible();
    await expect(page.locator('.correct-feedback')).toBeVisible();
  });

  test('Speed run: the lesson\'s line against the clock, the replies at once', async ({ page }) => {
    await page.locator('[data-lesson-id="lesson-scandinavian-refutation-drill"]').click();
    await page.locator('button[data-action="speed-run"]').click();
    const modal = page.locator('[data-modal="speed-run"]');
    await expect(modal).toHaveAttribute('data-speed-phase', 'ready');
    await modal.locator('button[data-action="speed-start"]').click();
    // The drill starts after 1.e4 d5: the student plays 2.exd5, and 2...Qxd5 comes at once
    await modal.locator('[data-square="e4"]').click();
    await modal.locator('[data-square="d5"]').click();
    await expect(modal.locator('[data-speed-move]')).toHaveCount(1);
    await expect(modal.locator('[data-square="d5"] img[alt="Black q"]')).toBeVisible();
    await modal.locator('button[data-action="speed-close"]').click();
    await expect(modal).toHaveCount(0);
  });

  test('Progress: a decision played is a reviewed card, with the reviews due over two weeks (DC-8)', async ({ page }) => {
    await page.locator('[data-lesson-id="lesson-scandinavian-refutation-drill"]').click();
    await expect(page.locator('[data-square="e4"] img[alt="White p"]')).toBeVisible();
    await page.locator('[data-square="e4"]').click();
    await page.locator('[data-square="d5"]').click();
    await expect(page.locator('.correct-feedback')).toBeVisible();
    await page.locator('button[data-action="progress"]').click();
    const summary = page.locator('[data-modal="progress"] [data-section="progress-summary"]');
    await expect(summary).toBeVisible();
    await expect(summary).toHaveAttribute('data-reviewed', '1');
    await expect(summary.locator('[data-due-day]')).toHaveCount(14);
    // Mastery by study-path group: one row per group, and a card played once is not mastered yet
    // (ten since the group "Castle, d4, e5" of 2026-12-25)
    await expect(summary.locator('[data-mastery-group]')).toHaveCount(10);
    await expect(summary.locator('[data-mastery-group="pattern-castle-d4-e5"]')).toHaveAttribute('data-mastered', '0');
    await expect(summary.locator('[data-mastery-group="pattern-queen-takes-on-g4"]')).toHaveAttribute('data-mastered', '0');
    // The tactics deck in one line: nothing seen yet in a fresh profile
    await expect(page.locator('[data-modal="progress"] [data-section="tactics-progress"]')).toHaveAttribute('data-seen', '0');
    await page.locator('[data-action="progress-close"]').click();
    await expect(page.locator('[data-modal="progress"]')).toHaveCount(0);
  });

  test('Plan review: the position a line reaches, the plan on demand, and the student\'s own grade (CL-7)', async ({ page }) => {
    await page.locator('[data-tab="practice"]').click();
    const button = page.locator('[data-today="plans"]');
    await button.click();
    const modal = page.locator('[data-modal="plans"]');
    await expect(modal).toHaveAttribute('data-plans-left', /^\d+$/);
    const due = Number(await modal.getAttribute('data-plans-left'));
    expect(due).toBeGreaterThan(5);
    await modal.locator('[data-action="plans-show"]').click();
    await expect(modal.locator('[data-section="plan-answer"]')).toBeVisible();
    await modal.locator('[data-grade="good"]').click();
    await expect(modal).toHaveAttribute('data-plans-left', String(due - 1));
    await modal.locator('[data-action="plans-close"]').click();
    // The graded plan is no longer due
    await button.click();
    await expect(modal).toHaveAttribute('data-plans-left', String(due - 1));
  });

  test('Spar: the finished Scandinavian line is played on against Maia, with the plan goals and a review (CL-6)', async ({ page }) => {
    test.setTimeout(150_000);
    await page.locator('[data-lesson-id="lesson-scandinavian-refutation-drill"]').click();
    // The lesson's main line after 1.e4 d5 (its unit tests replay it); Black's replies are played by the lesson
    const line = ['exd5', 'Qxd5', 'Nc3', 'Qa5', 'd4', 'Nf6', 'Nf3', 'c6', 'Bc4', 'Bf5', 'Bd2', 'e6', 'Nd5', 'Qd8', 'Nxf6+', 'Qxf6', 'Qe2'];
    const mirror = new Chess();
    mirror.move('e4');
    mirror.move('d5');
    for (const san of line) {
      const move = mirror.move(san);
      if (move.color === 'w') {
        await page.locator(`[data-square="${move.from}"]`).click();
        await page.locator(`[data-square="${move.to}"]`).click();
      }
      await expect(page.locator(`[data-square="${move.to}"] img[alt="${move.color === 'w' ? 'White' : 'Black'} ${move.piece}"]`)).toBeVisible({ timeout: 5000 });
    }

    // The line is done: play its last position on against Maia 1100
    await page.locator('button[data-action="spar"][data-elo="1100"]').click();
    await expect(page.locator('[data-square="e2"] img[alt="White q"]')).toBeVisible();
    const panel = page.locator('[data-section="spar"]');
    await expect(panel).toContainText('Weakness Drill: Meeting the Scandinavian Defense');
    await expect(panel.locator('[data-milestone="Castle"]')).toHaveAttribute('data-status', 'missed');
    await expect(panel.locator('[data-milestone="Bring out every knight and bishop"]')).toHaveAttribute('data-status', 'already');
    // Maia answers 10.Qe2 (the game so far is 19 plies)
    await expect(page.locator('button[data-ply="20"]').first()).toBeVisible({ timeout: 30000 });

    // One move of White's, chosen from the board: a legal quiet move
    const placement = await page.evaluate(() => {
      const rows: string[] = [];
      for (let r = 8; r >= 1; r--) {
        let row = '';
        let empty = 0;
        for (const f of 'abcdefgh') {
          const piece = document.querySelector(`[data-square="${f}${r}"]`)?.getAttribute('data-piece');
          if (!piece) {
            empty++;
            continue;
          }
          if (empty) row += String(empty);
          empty = 0;
          row += piece[0] === 'w' ? piece[1].toUpperCase() : piece[1];
        }
        rows.push(row + (empty ? String(empty) : ''));
      }
      return rows.join('/');
    });
    const position = new Chess(`${placement} w - - 0 11`);
    const quiet = position.moves({ verbose: true }).filter((m) => !m.captured && m.piece !== 'k');
    const pick = quiet.find((m) => m.piece === 'p') ?? quiet[0];
    await page.locator(`[data-square="${pick.from}"]`).click();
    await page.locator(`[data-square="${pick.to}"]`).click();
    await expect(panel).toHaveAttribute('data-spar-moves', '1');
    await expect(page.locator('button[data-ply="22"]').first()).toBeVisible({ timeout: 30000 });

    // The review: the goals and the moves that cost expected score
    await panel.locator('button[data-action="spar-review"]').click();
    await expect(panel.locator('[data-section="spar-review"]')).toBeVisible({ timeout: 60000 });
    await expect(panel.locator('[data-milestone="Castle"]')).toHaveAttribute('data-status', /met|missed/);
    const log = await page.evaluate(() => JSON.parse(window.localStorage.getItem('my_chess_spar_log_v1') || '[]'));
    expect(log).toHaveLength(1);
    expect(log[0]).toMatchObject({ lessonId: 'lesson-scandinavian-refutation-drill', elo: 1100, studentColor: 'w' });
    expect(log[0].moves).toHaveLength(3);
  });
});

test.describe('05b. Lessons on a phone (iPhone viewport)', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  test('The lesson picker sits above the board and an opening drill can be played by tapping', async ({ page }) => {
    await page.goto('/');
    await page.locator('[data-tab="lessons"]').tap();
    await expect(page.locator('.lessons-view, [data-view="lessons"]').first()).toBeVisible({ timeout: 10000 });

    const picker = page.locator('select[data-select="lesson-mobile"]');
    await expect(picker).toBeVisible();
    // The card list is hidden on a phone; the picker replaces it
    await expect(page.locator('[data-lesson-id="lesson-evans-gambit-destruction"]')).toBeHidden();
    const pickerBox = (await picker.boundingBox())!;
    const boardBox = (await page.locator('[data-square="a8"]').boundingBox())!;
    expect(pickerBox.y).toBeLessThan(boardBox.y);
    const widths = await page.evaluate(() => ({ doc: document.documentElement.scrollWidth, win: window.innerWidth }));
    expect(widths.doc).toBeLessThanOrEqual(widths.win);

    await picker.selectOption('lesson-scandinavian-refutation-drill');
    await expect(page.locator('[data-square="d5"] img[alt="Black p"]')).toBeVisible();
    // The board question before the move (CL-5, on by default) works by tapping too: 1...d5 attacks no piece
    const question = page.locator('[data-section="board-question"]');
    await expect(question).toHaveAttribute('data-question-kind', 'attacks');
    await question.locator('button[data-action="question-none"]').tap();
    await expect(question).toHaveAttribute('data-question-status', 'right');
    await page.locator('[data-square="e4"]').tap();
    await page.locator('[data-square="d5"]').tap();
    await expect(page.locator('.correct-feedback')).toBeVisible({ timeout: 5000 });
    await expect(page.locator('[data-square="d5"] img[alt="Black q"]')).toBeVisible({ timeout: 3000 });
  });
});
