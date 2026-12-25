import { expect, test, type Page } from '@playwright/test';
import { Chess } from 'chess.js';
import { readFileSync } from 'node:fs';
import type { GameDrill } from '../../src/curriculum/gameDrills';

type Position = Pick<GameDrill, 'id' | 'fenBefore' | 'lastSan' | 'accepted' | 'played' | 'opponent'>;
const gameDrills: Record<string, Position[]> = JSON.parse(readFileSync('src/data/game_drills.json', 'utf8'));
const latest: { positions: Position[] } = JSON.parse(readFileSync('src/data/recent_mistakes.json', 'utf8'));

/** The mistakes of the latest games and the drills of the archive by id: enough to answer the page without looking inside the app. */
const drills = new Map(
  [...latest.positions, ...['threat', 'free', 'hang', 'mate'].flatMap((kind) => gameDrills[kind])]
    .map((d) => {
      const board = new Chess(d.fenBefore);
      board.move(d.lastSan);
      return [d.id, { ...d, fen: board.fen() }] as const;
    })
);

const drillOnBoard = async (page: Page) => {
  const id = (await page.locator('[data-rematch]').getAttribute('data-rematch'))!;
  return [...drills.values()].find((d) => id.endsWith(d.id));
};
const play = async (page: Page, fen: string, san: string) => {
  const m = new Chess(fen).move(san);
  await page.locator(`[data-square="${m.from}"]`).click();
  await page.locator(`[data-square="${m.to}"]`).click();
};

test.describe('14. Rematch, the page the app opens on', () => {
  test('opens on a playable position from a real game; right takes the point, the old move loses it, and a reload keeps the score', async ({ page }) => {
    await page.goto('/');
    const view = page.locator('[data-view="practice"]');
    await expect(view).toHaveAttribute('data-phase', 'think');
    await expect(page).toHaveURL(/#\/practice$/);
    await expect(page.locator('[data-tab="practice"]')).toHaveAttribute('aria-current', 'page');

    // A first set opens with the latest games
    const first = (await drillOnBoard(page))!;
    expect(latest.positions.map((p) => p.id)).toContain(first.id);
    await expect(view.locator('h1')).toContainText(first.opponent);
    await play(page, first.fen, first.accepted[0]);
    await expect(view.locator('[data-score]')).toHaveAttribute('data-score', '1-0');
    await expect(view.locator('[data-feedback="correct"]')).toContainText('Your point');
    await view.locator('[data-action="rematch-next"]').click();

    await expect(view).toHaveAttribute('data-phase', 'think');
    const second = (await drillOnBoard(page))!;
    expect(second.id).not.toBe(first.id);
    await play(page, second.fen, second.played);
    await expect(view.locator('[data-score]')).toHaveAttribute('data-score', '1-1');
    await expect(view.locator('[data-feedback="wrong"]')).toContainText('Same move as last time');
    await view.locator('[data-action="rematch-show"]').click();
    await expect(view.locator('[data-feedback="correct"]')).toContainText('The move is');

    await page.reload();
    await expect(view.locator('[data-score]')).toHaveAttribute('data-score', '1-1');
    await expect(view.locator('[data-pip="won"]')).toHaveCount(1);
    await expect(view.locator('[data-pip="lost"]')).toHaveCount(1);
    await expect(view.locator('[data-beaten]')).toHaveAttribute('data-beaten', '1');
    await expect(view.locator('[data-week]')).toHaveAttribute('data-week', '1');
  });

  test('the longer exercises open from here: the review session, a trainer, a game with the checks', async ({ page }) => {
    await page.goto('/');
    await page.locator('[data-today="cards"]').click();
    await expect(page.locator('[data-session-progress]')).toContainText('card 1 of', { timeout: 15000 });

    await page.locator('[data-tab="practice"]').click();
    await page.locator('[data-today="warmup"]').click();
    await expect(page.locator('[data-modal="warmup"]')).toBeVisible();
    await page.locator('[data-action="warmup-close"]').click();

    await page.locator('[data-today="game"]').click();
    await expect(page.locator('input[data-toggle="play-gate"]')).toBeChecked();
    await expect(page.locator('input[data-toggle="play-safety"]')).toBeChecked();
  });
});

test.describe('14. On a phone', () => {
  test.use({ viewport: { width: 375, height: 667 } });

  test('the board and what to do are on the first screen, and the sections sit in a bar at the foot', async ({ page }) => {
    await page.goto('/');
    const view = page.locator('[data-view="practice"]');
    await expect(view).toHaveAttribute('data-phase', 'think');
    const bar = (await page.locator('.app-navbar').boundingBox())!;
    expect(bar.y + bar.height).toBeCloseTo(667, 0);
    const board = (await page.locator('[data-square="a1"], [data-square="h8"]').first().boundingBox())!;
    expect(board.y).toBeGreaterThan(0);
    for (const corner of ['a1', 'h1', 'a8', 'h8']) {
      const box = (await page.locator(`[data-square="${corner}"]`).boundingBox())!;
      expect(box.y + box.height, corner).toBeLessThan(bar.y);
    }
    const title = (await view.locator('h1').boundingBox())!;
    expect(title.y + title.height).toBeLessThan(bar.y);

    // The rest of the sections wait behind "More", which closes once one is chosen
    await expect(page.locator('[data-tab="diagnostics"]')).toBeHidden();
    await page.locator('[data-action="more-sections"]').click();
    await page.locator('[data-tab="worksheets"]').click();
    await expect(page.locator('[data-view="worksheets"]')).toBeVisible();
    await expect(page.locator('[data-tab="worksheets"]')).toBeHidden();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
  });
});
