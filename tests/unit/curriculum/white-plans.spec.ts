import { describe, it, expect } from 'vitest';
import { Chess, type Square } from 'chess.js';
import { petrovLesson, pircModernLesson, whitePlanLessons } from '../../../src/curriculum/whitePlans';
import { enumerateDecisions } from '../../../src/curriculum';
import { canonicalFenKey } from '../../../src/services/fenKey';
import type { CurriculumLesson, CurriculumMove } from '../../../src/types/curriculum';
import { gamesAt, movesAfter, points } from '../../fixtures/yearOpenings';

/**
 * White against the Pirc, the Modern and the Petrov: every count the lessons state comes from hoot65's games
 * of the last year, and the facts the moves rest on are replayed here.
 */
const play = (line: string) => {
  const c = new Chess();
  for (const san of line.split(' ')) c.move(san);
  return c;
};
const key = (line: string) => canonicalFenKey(play(line).fen());
const attackers = (c: Chess, square: string, color: 'w' | 'b') => c.attackers(square as Square, color).sort();
const eachMove = (l: CurriculumLesson, visit: (path: string[], move: CurriculumMove) => void) => {
  const walk = (moves: CurriculumMove[], before: string[]) => {
    const path = [...before];
    for (const move of moves) {
      visit(path, move);
      for (const [reply, rest] of Object.entries(move.alternatives ?? {})) walk(rest, [...path, reply]);
      path.push(move.san);
    }
  };
  walk(l.moves, []);
};
const flank = [...gamesAt('w', 'e4 d6'), ...gamesAt('w', 'e4 g6')];
const CASTLED = 'e4 g6 Nc3 Bg7 d4 d6 Be3 Nf6 Qd2 O-O O-O-O';

describe('The Pirc, the Modern and the Petrov: the counts', () => {
  it('every weight is the number of last year\'s games that reached the position after the reply', () => {
    let checked = 0;
    for (const l of whitePlanLessons) {
      eachMove(l, (path, move) => {
        for (const [reply, rest] of Object.entries(move.alternatives ?? {})) {
          const line = [...path, reply].join(' ');
          expect(rest[0].frequency ?? 0, line).toBe(gamesAt('w', line).length);
          checked++;
        }
        if (!move.isUserMove) {
          const line = [...path, move.san].join(' ');
          expect(move.frequency ?? 0, line).toBe(gamesAt('w', line).length);
          checked++;
        }
      });
    }
    expect(checked).toBeGreaterThan(80);
  });

  it('1...d6 and 1...g6: 22 games, 14 points; the full set-up 10 in 16, and with h4 7 in 9', () => {
    const setUp = flank.filter((g) => ['Nc3', 'd4', 'Be3', 'Qd2', 'O-O-O'].every((san) => g.san.includes(san)));
    const withH4 = setUp.filter((g) => g.san.includes('h4'));
    expect([[flank.length, points(flank)], [setUp.length, points(setUp)], [withH4.length, points(withH4)]]).toEqual([[22, 14], [16, 10], [9, 7]]);
    expect(flank.filter((g) => g.san[2] === 'Nc3')).toHaveLength(15);
    expect(pircModernLesson.description).toMatch(/14 points in 22 games in the last year.*10 points in 16 games/s);
  });

  it('the Petrov: 5 games, 2 points, 3.Nxe5 in all of them', () => {
    const petrov = gamesAt('w', 'e4 e5 Nf3 Nf6');
    expect([petrov.length, points(petrov)]).toEqual([5, 2]);
    expect(movesAfter('w', 'e4 e5 Nf3 Nf6')).toEqual({ Nxe5: 5 });
    expect(petrovLesson.description).toContain('5 of your games in the last year: 2 points');
  });

  it('the warnings that name a game: the move was played there, in that month', () => {
    const cases: Array<[CurriculumLesson, string, string, RegExp, string[]]> = [
      [pircModernLesson, 'e4 d6 Nc3 Nf6 d4 g6 Be3 Bg7 Qd2 Ng4', 'Bf4', /in November/, ['2026-11']],
      [pircModernLesson, `${CASTLED} b5`, 'h4', /in October/, ['2026-10']],
      [pircModernLesson, `${CASTLED} c5`, 'Be2', /in November/, ['2026-11']],
      [petrovLesson, 'e4 e5 Nf3 Nf6 Nxe5 Qe7', 'Ng4', /in March/, ['2026-03']],
      [petrovLesson, 'e4 e5 Nf3 Nf6 Nxe5 Qe7', 'd4', /in June/, ['2026-06']],
      [petrovLesson, 'e4 e5 Nf3 Nf6 Nxe5 Nc6', 'd4', /in October/, ['2026-10']],
      [petrovLesson, 'e4 e5 Nf3 Nf6 Nxe5 Nxe4', 'Qf3', /in both games/, ['2026-11', '2026-12']],
    ];
    for (const [l, line, san, said, months] of cases) {
      expect(gamesAt('w', line).filter((g) => g.next === san).map((g) => g.day.slice(0, 7)).sort(), `${line} ${san}`).toEqual(months);
      let found = '';
      eachMove(l, (path, move) => {
        if (move.isUserMove && path.join(' ') === line) found ||= move.wrongMoveFeedback?.[san] ?? '';
      });
      expect(found, `${line} ${san}`).toMatch(said);
    }
  });
});

describe('The Pirc, the Modern and the Petrov: one answer per position', () => {
  it('a position reached by two move orders has one main answer, and no accepted move is called wrong', () => {
    for (const l of whitePlanLessons) {
      const main = new Map<string, Set<string>>();
      const accepted = new Map<string, Set<string>>();
      for (const d of enumerateDecisions(l)) {
        const k = canonicalFenKey(d.fen);
        main.set(k, (main.get(k) ?? new Set()).add(d.acceptedSan[0]));
        accepted.set(k, new Set([...(accepted.get(k) ?? []), ...d.acceptedSan]));
      }
      expect([...main].filter(([, sans]) => sans.size > 1)).toEqual([]);
      eachMove(l, (path, move) => {
        for (const san of Object.keys(move.wrongMoveFeedback ?? {})) {
          expect(play(path.join(' ')).moves(), `${path.join(' ')} ${san}`).toContain(san);
          expect(accepted.get(key(path.join(' ')))?.has(san), `${path.join(' ')} ${san}`).toBeFalsy();
        }
      });
    }
    expect(key('e4 d6 Nc3 Nf6 d4 g6 Be3 Bg7 Qd2 O-O O-O-O')).toBe(key(CASTLED));
  });

  it('a knight that comes to g4 is always met by Bg5', () => {
    let met = 0;
    eachMove(pircModernLesson, (path, move) => {
      if (!move.isUserMove || path.at(-1) !== 'Ng4') return;
      if (play(path.join(' ')).get('e3' as Square)?.type !== 'b' || path.includes('dxc5')) return;
      expect(move.san, path.join(' ')).toBe('Bg5');
      met++;
    });
    expect(met).toBeGreaterThanOrEqual(4);
  });
});

describe('The Pirc and the Modern: the facts behind the moves', () => {
  it('...b5 without ...c6 has no guard, and the knight on c3 guards e4', () => {
    const c = play(`${CASTLED} b5`);
    expect(attackers(c, 'b5', 'b')).toEqual([]);
    expect(attackers(play(`${CASTLED} b5 Bxb5 Nxe4`), 'e4', 'w')).toEqual(['c3']);
  });

  it('...c5 or ...e5, taken, and taken back by the d-pawn: the queen on d8 falls to the queen and the rook behind her', () => {
    for (const [push, take] of [['c5', 'dxc5'], ['e5', 'dxe5']]) {
      const c = play(`${CASTLED} ${push} ${take} ${take}`);
      expect(attackers(c, 'd8', 'w')).toEqual(['d2']);
      const after = play(`${CASTLED} ${push} ${take} ${take} Qxd8 Rxd8 Rxd8+`);
      expect(after.inCheck()).toBe(true);
      expect(after.board().flat().filter((p) => p?.type === 'q' && p.color === 'b')).toEqual([]);
    }
  });

  it('after ...b4 the knight leaves e4, and f3 guards it; the queen on a5 hits a2, and Kb1 guards that', () => {
    const c = play(`${CASTLED} c6 h4 b5 f3 b4 Nce2`);
    expect(attackers(c, 'e4', 'w')).toEqual(['f3']);
    const queen = play(`${CASTLED} c6 h4 b5 f3 b4 Nce2 Qa5`);
    expect(attackers(queen, 'a2', 'b')).toEqual(['a5']);
    expect(attackers(queen, 'a2', 'w')).toEqual([]);
    expect(attackers(play(`${CASTLED} c6 h4 b5 f3 b4 Nce2 Qa5 Kb1`), 'a2', 'w')).toEqual(['b1']);
  });
});

describe('The Petrov: the facts behind the moves', () => {
  it('a knight that leaves e4 for f6, g5 or c5 allows Nc6+: a discovered check that hits the queen', () => {
    for (const line of ['Nf6', 'Ng5', 'Nc5', 'd5 d3 Nf6', 'd5 d3 Nc5']) {
      const c = play(`e4 e5 Nf3 Nf6 Nxe5 Nxe4 Qe2 ${line} Nc6+`);
      expect(c.inCheck(), line).toBe(true);
      expect(attackers(c, 'd8', 'w'), line).toEqual(['c6']);
      expect(attackers(c, 'e8', 'w'), line).toEqual(['e2']);
    }
  });

  it('the trap after 3...Nc6: 6.Bg5 Nxe4 7.Bxd8 Bxf2+ 8.Ke2 Bg4 is mate', () => {
    expect(play('e4 e5 Nf3 Nf6 Nxe5 Nc6 Nxc6 dxc6 d3 Bc5 Bg5 Nxe4 Bxd8 Bxf2+ Ke2 Bg4#').isCheckmate()).toBe(true);
    // 6.Be2 watches g4
    expect(attackers(play('e4 e5 Nf3 Nf6 Nxe5 Nc6 Nxc6 dxc6 d3 Bc5 Be2'), 'g4', 'w')).toEqual(['e2']);
    // 8.Qf3 guards f2 and g4
    const c = play('e4 e5 Nf3 Nf6 Nxe5 Nc6 Nxc6 dxc6 d3 Bc5 Be2 Ng4 Bxg4 Qh4 Qf3');
    expect(attackers(c, 'f2', 'w')).toContain('f3');
    expect(attackers(c, 'g4', 'w')).toContain('f3');
  });
});

describe('The Pirc, the Modern and the Petrov: the exercises come from the games', () => {
  const fromGame: Array<[CurriculumLesson, string, string, string]> = [
    [pircModernLesson, 'ex-pirc-qxh7', 'e4 g6 d4 Bg7 Nc3 d6 Be3 e6 Qd2 Ne7 O-O-O Nd7 h4 O-O h5 f5 Bh6 Bxh6 Qxh6 fxe4 hxg6 Nxg6', 'Qxh7#'],
    [pircModernLesson, 'ex-pirc-e5', 'e4 d6 Nc3 g6 d4 Bg7 Be3 Nf6 Qd2 O-O O-O-O a5 h4 b5 Bxb5 Bd7 Be2 a4 g4 Bxg4', 'Bh6'],
    [pircModernLesson, 'ex-pirc-gxf3', 'e4 d6 Nf3 g6 Nc3 Bg7 d4 Nd7 Be3 c6 Qd2 Qc7 O-O-O Ngf6 Be2 O-O h4 Nb6 h5 Bg4 Bh6 Bxf3', 'Bxf3'],
    [petrovLesson, 'ex-petrov-qxe5', 'e4 e5 Nf3 Nf6 Nxe5 Nc6 d4 Nxe4 Qf3 Ng5 Qf4 Nxe5', 'dxe5'],
  ];
  const exercise = (l: CurriculumLesson, id: string) => l.exercises.find((e) => e.id === id)!;

  it('each position was on the board in the last year, with the move the text names', () => {
    for (const [l, id, line, played] of fromGame) {
      const e = exercise(l, id);
      expect(canonicalFenKey(e.fen), id).toBe(key(line));
      expect(Object.keys(movesAfter('w', line)), id).toEqual([played]);
      if (id !== 'ex-pirc-qxh7') expect(e.explanation, id).toContain(`${line.split(' ').length / 2 + 1}.${played}`);
    }
    // The mate was found, on 8 February
    expect(gamesAt('w', fromGame[0][2]).map((g) => [g.day, g.score])).toEqual([['2026-02-08', 1]]);
    expect(play(`${fromGame[0][2]} Qxh7#`).isCheckmate()).toBe(true);
  });

  it('11.e5 hits the only guard of g4; after 11...Bxe2 12.exf6 the pawn hits g7', () => {
    const c = play(fromGame[1][2]);
    expect(attackers(c, 'g4', 'b')).toEqual(['f6']);
    expect(attackers(c, 'g4', 'w')).toEqual(['e2']);
    expect(attackers(play(`${fromGame[1][2]} e5`), 'f6', 'w')).toEqual(['e5']);
    expect(attackers(play(`${fromGame[1][2]} e5 Bxe2 exf6`), 'g7', 'w')).toContain('f6');
  });

  it('7.Qxe5+ is check, and after 7...Be7 the knight on g5 falls', () => {
    const c = play(`${fromGame[3][2]} Qxe5+`);
    expect(c.inCheck()).toBe(true);
    c.move('Be7');
    c.move('Bxg5');
    expect(c.get('g5' as Square)).toMatchObject({ type: 'b', color: 'w' });
  });
});
