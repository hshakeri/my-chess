import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { openSection } from './sections';

const shipped: { through: number } = JSON.parse(readFileSync('src/data/recent_mistakes.json', 'utf8'));
const API = 'https://api.chess.com/pub/player/hoot65/games';
const month = new Date(shipped.through).toISOString().slice(0, 7).replace('-', '/');
const headers = { 'Access-Control-Allow-Origin': '*' };

/** A game hoot65 lost to the scholar's mate an hour after the last one the app ships with. */
const loss = {
  url: 'https://www.chess.com/game/live/900000000001',
  pgn: '[Event "Live Chess"]\n[White "test_rival"]\n[Black "hoot65"]\n[Result "1-0"]\n\n1. e4 e5 2. Bc4 Nc6 3. Qh5 Nf6 4. Qxf7# 1-0',
  time_control: '600',
  end_time: Math.floor(shipped.through / 1000) + 3600,
  rated: true,
  uuid: 'new-game-uuid-001',
  time_class: 'rapid',
  rules: 'chess',
  white: { rating: 1120, result: 'win', username: 'test_rival' },
  black: { rating: 1125, result: 'checkmated', username: 'hoot65' },
};

test.describe('15. New games feed Rematch', () => {
  // The engine has to load and search a game, which a slow machine may take a while over
  test.setTimeout(90_000);

  test('"Get my new games" reads the games since, Stockfish finds the mistake, and it can be played at once', async ({ page }) => {
    const asked: string[] = [];
    await page.route('https://api.chess.com/**', (route) => {
      const url = route.request().url();
      asked.push(url);
      if (url === `${API}/archives`) return route.fulfill({ json: { archives: [`${API}/2019/01`, `${API}/${month}`] }, headers });
      if (url === `${API}/${month}`) return route.fulfill({ json: { games: [loss] }, headers });
      return route.fulfill({ status: 404, headers, body: '' });
    });
    await page.goto('/#/practice');
    const box = page.locator('[data-section="new-games"]');
    await expect(box).toHaveAttribute('data-step', 'idle');
    const pool = Number((await page.locator('[data-beaten]').innerText()).replace(/^.* of /s, ''));

    await box.locator('[data-action="get-new-games"]').click();
    await expect(box).toHaveAttribute('data-step', 'done', { timeout: 60_000 });
    await expect(box).toContainText('1 new game read. 1 position added.');
    // Only the months since the last search are read, not the whole archive
    expect(asked).toEqual([`${API}/archives`, `${API}/${month}`]);
    await expect(page.locator('[data-beaten]')).toContainText(`of ${pool + 1}`);

    // It is in the next set, with its own story
    await box.locator('[data-action="play-new"]').click();
    const view = page.locator('[data-view="practice"]');
    await expect(view).toHaveAttribute('data-phase', 'think');
    const ids: string[] = await page.evaluate(() => JSON.parse(localStorage.getItem('my_chess_rematch_set_v1')!).ids);
    expect(ids).toContain('recent:mate-900000000001-5');

    // The find is kept: a reload still counts it, and there is nothing more to read
    await page.reload();
    await expect(page.locator('[data-beaten]')).toContainText(`of ${pool + 1}`);
    await box.locator('[data-action="get-new-games"]').click();
    await expect(box).toContainText('No new games since', { timeout: 15_000 });
  });

  test('when Chess.com does not answer, the page says so and offers another try', async ({ page }) => {
    await page.route('https://api.chess.com/**', (route) => route.fulfill({ status: 429, headers, body: '' }));
    await page.goto('/#/practice');
    const box = page.locator('[data-section="new-games"]');
    await box.locator('[data-action="get-new-games"]').click();
    await expect(box).toHaveAttribute('data-step', 'failed');
    await expect(box).toContainText('That did not work');
    await expect(box.locator('[data-action="get-new-games"]')).toHaveText('Try again');
  });

  test('Sync on the Games page feeds Rematch too', async ({ page }) => {
    await page.route('https://api.chess.com/**', (route) =>
      route.request().url().endsWith('/archives')
        ? route.fulfill({ json: { archives: [`${API}/${month}`] }, headers })
        : route.fulfill({ json: { games: [loss] }, headers })
    );
    await page.goto('/#/database');
    await page.locator('button[data-action="sync-chesscom"]').click();
    const dialog = page.locator('[data-modal="feedback"]');
    await expect(dialog).toContainText('Rematch: Stockfish is looking through 1 new game', { timeout: 15_000 });
    await dialog.locator('[data-action="dismiss-feedback"]').click();
    await openSection(page, 'practice');
    await expect(page.locator('[data-section="new-games"]')).toContainText('1 position added', { timeout: 60_000 });
  });
});
