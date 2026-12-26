import { describe, it, expect } from 'vitest';
import { Chess, type Square } from 'chess.js';
import { allCurriculumLessons, enumerateDecisions } from '../../../src/curriculum';
import { sicilianC3Lesson, sicilianOpenLesson, sicilianPlanLessons, sicilianQuietLesson } from '../../../src/curriculum/sicilianPlan';
import { getRecommendedBlackRepertoire } from '../../../src/analytics/repertoire';
import type { CurriculumMove } from '../../../src/types/curriculum';
import { gamesAt, movesAfter, points } from '../../fixtures/yearOpenings';

/**
 * The Sicilian as Black: every count the three lessons state comes from hoot65's games of the last
 * year, and the facts the moves rest on are replayed here.
 */
const play = (line: string) => {
  const c = new Chess();
  for (const san of line.split(' ')) c.move(san);
  return c;
};
const score = (line: string) => [gamesAt('b', line).length, points(gamesAt('b', line))];
const scoreOf = (line: string, move: string) => {
  const list = gamesAt('b', line).filter((g) => g.next === move);
  return [list.length, points(list)];
};
const attackers = (c: Chess, square: string, color: 'w' | 'b') => c.attackers(square as Square, color).sort();

const QUIET = 'e4 c5 Bc4 g6 Nf3 Bg7 O-O Nc6 Nc3 e6 d3 Nge7 Be3 d5 exd5 exd5 Bb3 d4';

describe('The Sicilian: the counts', () => {
  it('every weight is the number of last year\'s games that reached the position after the reply', () => {
    // In the c3 lesson White's second moves count only the games that went on with c3 while the centre was closed
    const withC3: Record<string, number> = { 'e4 c5 Nf3': 1, 'e4 c5 d4': 0, 'e4 c5 Bc4': 2, 'e4 c5 Bc4 g6 Nf3': 0 };
    let checked = 0;
    for (const lesson of sicilianPlanLessons) {
      const check = (line: string, frequency = 0) => {
        const expected = lesson === sicilianC3Lesson && line in withC3 ? withC3[line] : gamesAt('b', line).length;
        expect(frequency, `${lesson.id}: ${line}`).toBe(expected);
        checked++;
      };
      const walk = (moves: CurriculumMove[], before: string[]) => {
        const path = [...before];
        for (const move of moves) {
          for (const [reply, continuation] of Object.entries(move.alternatives ?? {})) {
            check([...path, reply].join(' '), continuation[0].frequency);
            walk(continuation, [...path, reply]);
          }
          path.push(move.san);
          if (!move.isUserMove && path.length >= 3) check(path.join(' '), move.frequency);
        }
      };
      walk(lesson.moves, []);
    }
    expect(checked).toBeGreaterThan(150);
  });

  it('the three defences to 1.e4: 35 Sicilians for 16.5 points, all since 8 November; 1...c6 scored better', () => {
    expect([score('e4 c5'), score('e4 c6'), score('e4 d6')]).toEqual([[35, 16.5], [96, 50.5], [60, 29]]);
    expect(gamesAt('b', 'e4 c5').map((g) => g.day).sort()[0]).toBe('2026-11-08');
    expect(sicilianQuietLesson.description).toContain('since 8 November: 35 games, 16.5 points');
    expect(sicilianQuietLesson.moves[1].wrongMoveFeedback?.c6).toContain('50.5 points in 96 games');
    expect(sicilianQuietLesson.moves[1].wrongMoveFeedback?.d6).toContain('29 points in 60 games');
  });

  it('the set-up with ...e6 and ...Ne7 scored 9 in 13 when White had not played d4 before the knight move', () => {
    const closed = gamesAt('b', 'e4 c5').filter((g) => {
      const black = g.san.filter((_, k) => k % 2 === 1);
      const built = ['g6', 'Bg7', 'e6'].every((m) => black.includes(m)) && black.some((m) => m === 'Ne7' || m === 'Nge7');
      const firstD4 = g.san.findIndex((m, k) => k % 2 === 0 && m === 'd4');
      const knight = g.san.findIndex((m, k) => k % 2 === 1 && (m === 'Ne7' || m === 'Nge7'));
      return built && (firstD4 < 0 || firstD4 > knight);
    });
    expect([closed.length, points(closed)]).toEqual([13, 9]);
    expect(sicilianQuietLesson.description).toContain('9 points in the 13 games');
  });

  it('your own moves in the lines: 2...e6 against 2.Bc4, 3...g6 against 2.Nf3, and the open centre', () => {
    expect([scoreOf('e4 c5 Bc4', 'e6'), scoreOf('e4 c5 Bc4', 'Nf6'), scoreOf('e4 c5 Bc4', 'g6')]).toEqual([[3, 3], [2, 0], [5, 3]]);
    expect([score('e4 c5 Nf3'), movesAfter('b', 'e4 c5 Nf3').g6]).toEqual([[15, 5.5], 11]);
    expect(score('e4 c5 Nf3 g6 d4')).toEqual([7, 2.5]);
    // The two games of the exception: a bishop on c4, c3, and ...e6
    expect(scoreOf('e4 c5 Bc4 g6 Nf3 Bg7 c3', 'e6')).toEqual([2, 2]);
    // The two games with an early c3 and no bishop on c4
    expect([score('e4 c5 c3'), score('e4 c5 Nf3 g6 c3')]).toEqual([[1, 0], [1, 0]]);
  });
});

describe('The Sicilian: the facts', () => {
  it('three moves look at d4: a knight that lands there too early is lost', () => {
    const c = play('e4 c5 Bc4 g6 Nf3 Bg7 O-O Nc6');
    c.move('d4');
    expect(attackers(c, 'd4', 'b')).toEqual(['c5', 'c6', 'g7']);
    expect(attackers(c, 'd4', 'w')).toEqual(['d1', 'f3']);
    // ...cxd4 Nxd4 Nxd4 Qxd4 Bxd4: Black has won a piece
    const d = play('e4 c5 Bc4 g6 Nf3 Bg7 O-O Nc6 d4 cxd4 Nxd4 Nxd4 Qxd4 Bxd4');
    expect(d.moves().some((m) => m.includes('xd4'))).toBe(false);
  });

  it('...d5 and then ...d4 hit two pieces at once', () => {
    const c = play(QUIET);
    for (const square of ['c3', 'e3']) expect(attackers(c, square, 'b'), square).toContain('d4');
    expect(attackers(play('e4 c5 Bc4 g6 Nf3 Bg7 O-O Nc6 Nc3 e6 d3 Nge7 Be3 d5'), 'c4', 'b')).toEqual(['d5']);
  });

  it('after ...d5 against c3 no knight can chase the queen: the pawn stands on its square', () => {
    const c = play('e4 c5 c3 d5 exd5 Qxd5');
    expect(c.get('c3')).toMatchObject({ type: 'p', color: 'w' });
    expect(c.moves({ square: 'b1' })).toEqual(['Na3']);
  });

  it('the main lines join: 2.Nf3 with 3.Nc3 or 3.d4 give one position, and 2.d4 with 3.c3 the c3 main line', () => {
    const key = (line: string) => play(line).fen().split(' ').slice(0, 4).join(' ');
    expect(key('e4 c5 Nf3 g6 Nc3 Bg7 d4 cxd4 Nxd4 Nc6')).toBe(key('e4 c5 Nf3 g6 d4 cxd4 Nxd4 Bg7 Nc3 Nc6'));
    expect(key('e4 c5 d4 cxd4 c3 d5 exd5 Qxd5 cxd4 Nc6 Nf3 Bg4 Be2 e6')).toBe(key('e4 c5 c3 d5 exd5 Qxd5 d4 Nc6 Nf3 Bg4 Be2 cxd4 cxd4 e6'));
  });

  it('every exercise plays through, and Black is to move in each', () => {
    const exercises = sicilianPlanLessons.flatMap((l) => l.exercises);
    expect(exercises).toHaveLength(11);
    for (const ex of exercises) {
      const c = new Chess(ex.fen);
      expect(c.turn(), ex.id).toBe('b');
      for (const san of ex.solutionSan) expect(c.move(san).san, ex.id).toBe(san);
    }
  });
});

describe('The Sicilian in the repertoire', () => {
  it('stands beside the Caro-Kann: both first moves are in the plan and neither lesson is set aside', () => {
    const plan = getRecommendedBlackRepertoire();
    const ids = plan.lines.map((l) => l.id);
    for (const id of ['black-sicilian-quiet', 'black-sicilian-open', 'black-sicilian-c3', 'black-caro-kann-advance', 'black-caro-kann-classical']) expect(ids).toContain(id);
    for (const [lineId, lesson] of [['black-sicilian-quiet', sicilianQuietLesson], ['black-sicilian-open', sicilianOpenLesson], ['black-sicilian-c3', sicilianC3Lesson]] as const) {
      const line = plan.lines.find((l) => l.id === lineId)!;
      expect(line.movesSan).toEqual(lesson.moves.slice(0, line.movesSan.length).map((m) => m.san));
    }
    for (const lesson of sicilianPlanLessons) expect(allCurriculumLessons.find((l) => l.id === lesson.id)?.relevance).toBe('core');
  });

  it('headers give no answer away', () => {
    for (const lesson of sicilianPlanLessons) {
      for (const header of [lesson.title, lesson.subtitle ?? '']) expect(header, lesson.id).not.toMatch(/\.\.\.[a-h]|\bd5\b|\bNc6\b|Bg7/);
      expect(enumerateDecisions(lesson).length).toBeGreaterThan(40);
    }
  });
});
