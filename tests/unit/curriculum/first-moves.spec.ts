import { describe, it, expect } from 'vitest';
import { allCurriculumLessons } from '../../../src/curriculum';
import { wallPlanLessons } from '../../../src/curriculum/wallPlan';
import seedGamesRaw from '../../../src/data/seed_hoot65_games.json';
import type { StoredGame } from '../../../src/types/db';
import { gamesAt, points as pointsOf } from '../../fixtures/yearOpenings';

const seed = seedGamesRaw as unknown as StoredGame[];
const points = (games: StoredGame[]) => games.reduce((n, g) => n + (g.userResult === 'win' ? 1 : g.userResult === 'draw' ? 0.5 : 0), 0);
const games = (color: 'white' | 'black', prefix: string[]) => seed.filter((g) => g.userColor === color && prefix.every((m, k) => g.movesSan[k] === m));
const lesson = (id: string) => allCurriculumLessons.find((l) => l.id === id)!;

describe('The moves hoot65 plays instead of the repertoire\'s, answered with the seed games\' numbers', () => {
  it('as Black: 1...d6 against 1.e4 in every Caro-Kann lesson; against 1.d4 the lessons start with hoot65\'s own 1...Nf6', () => {
    expect([games('black', ['e4', 'd6']).length, points(games('black', ['e4', 'd6']))]).toEqual([41, 20]);
    expect([games('black', ['e4', 'c6']).length, points(games('black', ['e4', 'c6']))]).toEqual([67, 36]);
    expect([games('black', ['d4', 'Nf6']).length, games('black', ['d4']).length, points(games('black', ['d4', 'Nf6']))]).toEqual([29, 30, 11]);
    const caro = allCurriculumLessons.filter((l) => l.targetColor === 'black' && l.relevance === 'core' && l.moves[0]?.san === 'e4' && l.moves[1]?.san === 'c6');
    const wall = wallPlanLessons;
    // Nine Caro-Kann lessons since the two captures, on e4 and on f3 (2026-12-27)
    expect(caro.length).toBe(9);
    expect(wall.length).toBe(3);
    for (const l of caro) expect(l.moves[1].wrongMoveFeedback?.d6, l.id).toMatch(/41 of your games, 20 points; the Caro-Kann scored 36 in 67/);
    // Since 2026-12-27 the wall starts with 1...Nf6 (51 of the last year's 56 games)
    expect([gamesAt('b', 'd4').length, gamesAt('b', 'd4').filter((g) => g.next === 'Nf6').length]).toEqual([56, 51]);
    for (const l of wall) {
      expect(l.moves[1].san, l.id).toBe('Nf6');
      expect(l.moves[1].wrongMoveFeedback?.d5, l.id).toMatch(/1\.\.\.Nf6: 51 of your 56 games/);
    }
  });

  it('as White, in the last year: 4.O-O against 3...Bc5 scored 1 in 6 and the Evans 9 in 12', () => {
    const pre = ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Bc5'];
    const played = (san: string) => gamesAt('w', pre.join(' ')).filter((g) => g.next === san);
    expect([played('b4').length, pointsOf(played('b4'))]).toEqual([12, 9]);
    expect([played('O-O').length, pointsOf(played('O-O'))]).toEqual([6, 1]);
    const evans = lesson('lesson-evans-gambit-destruction');
    const b4 = evans.moves.find((m, k) => m.san === 'b4' && pre.every((p, j) => evans.moves[j].san === p) && k === pre.length)!;
    expect(b4.wrongMoveFeedback?.['O-O']).toMatch(/4\.b4 scored 9 points in 12 and 4\.O-O 1 point in 6/);
  });
});
