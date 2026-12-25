// @vitest-environment jsdom
import 'fake-indexeddb/auto';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, waitFor } from '@testing-library/react';
import { Chess } from 'chess.js';
import { PracticeView } from '../../../src/views/PracticeView';
import { db } from '../../../src/db/database';
import { canonicalFenKey } from '../../../src/services/fenKey';
import { archivePool, readRematchLog, type RematchPosition } from '../../../src/services/rematch';
import { readTacticStates } from '../../../src/services/tacticsDeck';

const drill = archivePool.find((p) => p.kind === 'hang' && p.refutation && p.lesson)!;
const tactic = archivePool.find((p) => p.tactic && !p.answers[0].includes('='))!;

const phase = () => document.querySelector('[data-view="practice"]')?.getAttribute('data-phase');
const score = () => document.querySelector('[data-score]')?.getAttribute('data-score');
const play = (p: RematchPosition, san: string) => {
  const m = new Chess(p.fen).move(san);
  fireEvent.click(document.querySelector(`[data-square="${m.from}"]`)!);
  fireEvent.click(document.querySelector(`[data-square="${m.to}"]`)!);
};
const action = (name: string) => document.querySelector(`[data-action="${name}"]`) as HTMLButtonElement | null;
const ready = () => waitFor(() => expect(phase()).toBe('think'), { timeout: 3000 });

describe('Rematch, on the board', () => {
  beforeEach(async () => {
    localStorage.clear();
    await db.cards.clear();
    await db.revlog.clear();
  });
  afterEach(() => cleanup());

  it('a right first move takes the point, tells the story of the game, and rates the review card', async () => {
    render(<PracticeView pool={[drill]} />);
    expect(score()).toBe('0-0');
    await ready();
    play(drill, drill.answers[0]);
    await waitFor(() => expect(score()).toBe('1-0'));
    expect(document.querySelector('[data-feedback="correct"]')?.textContent).toContain('Your point');
    expect(document.querySelector('[data-feedback="correct"]')?.textContent).toContain(drill.right);
    expect(readRematchLog()).toMatchObject([{ id: drill.id, won: true, san: drill.answers[0] }]);
    await waitFor(async () => expect(await db.revlog.where('cardId').equals(canonicalFenKey(drill.fen)).count()).toBe(1), { timeout: 3000 });
  });

  it('the move of the game loses the point, the reply is played out, and a second try cannot win it back', async () => {
    render(<PracticeView pool={[drill]} />);
    await ready();
    play(drill, drill.playedSan);
    await waitFor(() => expect(score()).toBe('0-1'));
    expect(document.querySelector('[data-feedback="wrong"]')?.textContent).toContain('Same move as last time');
    const punished = new Chess(drill.fen);
    punished.move(drill.playedSan);
    const reply = punished.move(drill.refutation!);
    await waitFor(() => expect(document.querySelector(`[data-square="${reply.to}"] img`)?.getAttribute('alt')).toBe(`${reply.color === 'w' ? 'White' : 'Black'} ${reply.piece}`), { timeout: 3000 });

    fireEvent.click(action('rematch-retry')!);
    await ready();
    play(drill, drill.answers[0]);
    await waitFor(() => expect(document.querySelector('[data-feedback="correct"]')).toBeTruthy());
    expect(score()).toBe('0-1');
    expect(readRematchLog()).toHaveLength(1);
  });

  it('"Show me" plays the answer; the end of the set lists each position and offers more', async () => {
    const onPlay = vi.fn();
    render(<PracticeView pool={[drill, tactic]} onPlayWithChecks={onPlay} />);
    await ready();
    const first = document.querySelector('[data-rematch]')?.getAttribute('data-rematch');
    const [a, b] = first === drill.id ? [drill, tactic] : [tactic, drill];
    play(a, a.playedSan);
    await waitFor(() => expect(action('rematch-show')).toBeTruthy());
    fireEvent.click(action('rematch-show')!);
    expect(document.querySelector('[data-feedback="correct"]')?.textContent).toContain(`The move is ${a.answers[0]}`);
    fireEvent.click(action('rematch-next')!);
    await ready();
    play(b, b.answers[0]);
    await waitFor(() => expect(action('rematch-next')?.textContent).toContain('See the score'));
    fireEvent.click(action('rematch-next')!);

    expect(phase()).toBe('done');
    expect(document.querySelector('[data-section="set-done"] h1')?.textContent).toBe('A draw.');
    expect([...document.querySelectorAll('[data-set-row]')].map((r) => r.getAttribute('data-set-row'))).toEqual(['lost', 'won']);
    expect(document.querySelector('[data-beaten]')?.getAttribute('data-beaten')).toBe('1');
    expect(document.querySelector('[data-week]')?.getAttribute('data-week')).toBe('1');
    expect(readTacticStates()[tactic.tactic!.id]).toBeTruthy();
    fireEvent.click(action('rematch-play')!);
    expect(onPlay).toHaveBeenCalledOnce();
  });

  it('a hint asks the question that finds the move and keeps the point open', async () => {
    render(<PracticeView pool={[drill]} />);
    await ready();
    fireEvent.click(action('rematch-hint')!);
    expect(document.querySelector('[data-rematch]')?.textContent).toContain(drill.question);
    play(drill, drill.answers[0]);
    await waitFor(() => expect(score()).toBe('1-0'));
  });

  it('a set under way is still there after leaving the page', async () => {
    const pool = [drill, tactic];
    render(<PracticeView pool={pool} />);
    await ready();
    const p = pool.find((x) => x.id === document.querySelector('[data-rematch]')?.getAttribute('data-rematch'))!;
    play(p, p.answers[0]);
    await waitFor(() => expect(score()).toBe('1-0'));
    cleanup();
    render(<PracticeView pool={pool} />);
    expect(score()).toBe('1-0');
    expect(document.querySelector('[data-rematch]')?.getAttribute('data-rematch')).toBe(pool.find((x) => x !== p)!.id);
  });
});
