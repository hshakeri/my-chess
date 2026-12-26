import { expect, test, type Page } from '@playwright/test';
import { Chess } from 'chess.js';
import { openSection } from './sections';

/**
 * The board the app opens on. The opponent's choice and the engine's are the app's own; what is tested is
 * what a visitor sees: the marks, the arrows, the lines and the way back.
 */
const trainer = (page: Page) => page.locator('[data-view="train"]');
const phase = (page: Page, value: string | RegExp) => expect(trainer(page)).toHaveAttribute('data-phase', value, { timeout: 15_000 });

/** The opening, chosen before the page loads. */
const open = async (page: Page, opening: string) => {
  await page.addInitScript((id) => window.localStorage.setItem('my_chess_board_opening_v1', id), opening);
  await page.goto('/');
  await phase(page, 'yours');
};
/** The line on the board, from its id: "lesson:moves". */
const lineOf = async (page: Page) => (await trainer(page).getAttribute('data-line'))!.split(':')[1].split(' ');
const move = async (page: Page, played: string[], san: string) => {
  const board = new Chess();
  for (const m of played) board.move(m);
  const m = board.move(san);
  await page.locator(`[data-square="${m.from}"]`).click();
  await page.locator(`[data-square="${m.to}"]`).click();
  return m;
};
const action = (page: Page, name: string) => page.locator(`[data-action="${name}"]`);

test.describe('16. The board', () => {
  test('is the whole page: an opening, a board, four buttons and one menu', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveURL(/#\/train$/);
    await phase(page, 'yours');
    await expect(page.locator('[data-square]')).toHaveCount(64);
    await expect(trainer(page).locator('button:visible')).toHaveCount(5);
    await expect(page.locator('[data-tab="lessons"]')).toBeHidden();
    // No text but the names in the picker
    const words = await trainer(page).evaluate((el) => {
      const copy = el.cloneNode(true) as HTMLElement;
      copy.querySelectorAll('select, nav, [data-square]').forEach((x) => x.remove());
      return copy.textContent;
    });
    expect(words).toBe('');
    await openSection(page, 'lessons');
    await expect(page.locator('[data-view="lessons"], .lessons-view').first()).toBeVisible();
    await action(page, 'to-board').click();
    await phase(page, 'yours');
  });

  test('a line is played through move by move: a star for each of yours, the opponent answers, and the next line waits', async ({ page }) => {
    await open(page, 'vs-french');
    const line = await lineOf(page);
    const played = line.slice(0, 2);
    while (played.length < line.length) {
      await phase(page, 'yours');
      const mine = await move(page, played, line[played.length]);
      played.push(mine.san);
      await expect(page.locator('[data-badge]')).toHaveAttribute('data-badge', /★|!/);
      await expect(page.locator('[data-badge]')).toHaveAttribute('data-badge-square', mine.to);
      if (played.length < line.length) played.push(line[played.length]);
    }
    await phase(page, 'done');
    // Every first answer was right: the moves count as learned
    await expect(page.locator('[role="progressbar"]')).not.toHaveAttribute('aria-valuenow', '0');
    const before = await trainer(page).getAttribute('data-line');
    await action(page, 'next').click();
    await phase(page, 'yours');
    expect(await trainer(page).getAttribute('data-line')).not.toBe(before);
  });

  test('the hint draws the best moves in order as arrows; choosing one plays it and shows its line', async ({ page }) => {
    await open(page, 'vs-caro');
    const line = await lineOf(page);
    await action(page, 'hint').click();
    const options = page.locator('[data-option]');
    await expect(options.first()).toBeVisible({ timeout: 15_000 });
    const count = await options.count();
    expect(count).toBeGreaterThan(1);
    expect(count).toBeLessThanOrEqual(4);
    await expect(page.locator('[data-arrow]')).toHaveCount(count);
    expect(await page.locator('[data-arrow-label]').evaluateAll((all) => all.map((x) => x.getAttribute('data-arrow-label')))).toEqual(['1', '2', '3', '4'].slice(0, count));
    // The opening's own move leads
    await expect(options.first()).toHaveAttribute('data-option', line[2]);
    await expect(options.first()).toHaveAttribute('data-mark', /best|great|brilliant/);

    const second = (await options.nth(1).getAttribute('data-option'))!;
    await options.nth(1).click();
    const moves = page.locator('[data-line-move]');
    await expect(moves.first()).toHaveText(second);
    await expect.poll(() => moves.count(), { timeout: 15_000 }).toBeGreaterThan(5);
    // The opponent answers with the line's move, and Forward plays yours
    await phase(page, 'yours');
    const sans = await moves.allInnerTexts();
    const board = new Chess();
    for (const m of [...line.slice(0, 2), ...sans]) board.move(m);
    await action(page, 'forward').click();
    await expect(page.locator('[data-badge]')).toBeVisible({ timeout: 15_000 });
    // Back twice, and the first position is there again
    await phase(page, 'yours');
    await action(page, 'back').click();
    await action(page, 'back').click();
    await expect(action(page, 'back')).toBeDisabled();
    await expect(page.locator('[data-square="e4"] img[alt="White p"]')).toBeVisible();
  });

  test('a blunder is marked with the answer to it in red, and a tap on the board takes it back', async ({ page }) => {
    await open(page, 'vs-scandinavian');
    const line = await lineOf(page);
    expect(line.slice(0, 3)).toEqual(['e4', 'd5', 'exd5']);
    // 2.Qg4 leaves the queen to the bishop on c8
    await move(page, ['e4', 'd5'], 'Qg4');
    await phase(page, 'slipped');
    await expect(page.locator('[data-badge]')).toHaveAttribute('data-badge', '??');
    await expect(page.locator('[data-arrow="c8g4"]')).toHaveAttribute('stroke', '#dc2626');
    await page.locator('[data-square="a4"]').click();
    await phase(page, 'yours');
    await expect(page.locator('[data-square="d1"] img[alt="White q"]')).toBeVisible();
    await expect(page.locator('[data-badge]')).toHaveCount(0);
    // The right move goes on with the line
    await move(page, ['e4', 'd5'], 'exd5');
    await expect(page.locator('[data-badge]')).toHaveAttribute('data-badge', /★|!/);
    await phase(page, 'yours');
  });

  test('a hint opened and closed again still counts as help', async ({ page }) => {
    await open(page, 'mistakes');
    const id = await trainer(page).getAttribute('data-line');
    await action(page, 'hint').click();
    const best = page.locator('[data-option]').first();
    await expect(best).toBeVisible({ timeout: 15_000 });
    const arrow = (await page.locator('[data-arrow]').first().getAttribute('data-arrow'))!;
    await action(page, 'hint').click();
    await expect(page.locator('[data-option]')).toHaveCount(0);
    await page.locator(`[data-square="${arrow.slice(0, 2)}"]`).click();
    await page.locator(`[data-square="${arrow.slice(2)}"]`).click();
    await phase(page, 'done');
    expect(await page.evaluate(() => JSON.parse(localStorage.getItem('my_chess_rematch_v1')!))).toMatchObject([{ id, won: false }]);
  });

  test('as Black the board turns, the opponent opens, and the choice is kept', async ({ page }) => {
    await page.goto('/');
    await phase(page, 'yours');
    await page.locator('[data-field="opening"]').selectOption('sicilian');
    await expect(trainer(page)).toHaveAttribute('data-line', /^lesson-black-sicilian/);
    await phase(page, 'yours');
    await expect(page.locator('[data-square="c5"] img[alt="Black p"]')).toBeVisible();
    const h8 = (await page.locator('[data-square="h8"]').boundingBox())!;
    const h1 = (await page.locator('[data-square="h1"]').boundingBox())!;
    expect(h8.y).toBeGreaterThan(h1.y);
    await page.reload();
    await expect(page.locator('[data-field="opening"]')).toHaveValue('sicilian');
  });

  test('"My mistakes" brings back a position of a real game, and the answer counts in Rematch', async ({ page }) => {
    await open(page, 'mistakes');
    const id = await trainer(page).getAttribute('data-line');
    await action(page, 'forward').click();
    await phase(page, 'done');
    const log = await page.evaluate(() => JSON.parse(localStorage.getItem('my_chess_rematch_v1')!));
    // Shown, not found: it is not a win
    expect(log).toMatchObject([{ id, won: false }]);
  });
});

test.describe('16. The board on a phone', () => {
  test.use({ viewport: { width: 375, height: 667 }, hasTouch: true, isMobile: true });

  test('everything fits one screen without scrolling, the board from edge to edge', async ({ page }) => {
    await page.goto('/');
    await phase(page, 'yours');
    const size = await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.scrollHeight]);
    expect(size).toEqual([375, 667]);
    const a1 = (await page.locator('[data-square="a1"]').boundingBox())!;
    const h1 = (await page.locator('[data-square="h1"]').boundingBox())!;
    expect(h1.x + h1.width - a1.x).toBeGreaterThan(370);
    for (const name of ['back', 'forward', 'hint', 'next']) {
      const box = (await action(page, name).boundingBox())!;
      expect(box.y + box.height, name).toBeLessThanOrEqual(667);
      expect(Math.min(box.width, box.height), name).toBeGreaterThanOrEqual(44);
    }
  });
});
