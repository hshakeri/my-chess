import { describe, it, expect } from 'vitest';
import { Chess, type Square } from 'chess.js';
import { alapinSicilianCentre, antiSicilianLessons, sicilianCounterLesson } from '../../../src/curriculum/antiSicilian';
import { allCurriculumLessons, enumerateDecisions } from '../../../src/curriculum';
import { canonicalFenKey } from '../../../src/services/fenKey';
import type { CurriculumLesson, CurriculumMove } from '../../../src/types/curriculum';
import { gamesAt, movesAfter, points } from '../../fixtures/yearOpenings';

/**
 * White against the Sicilian, c3 and d4 behind hoot65's own 2.Nf3: every count the lessons state comes from
 * the games of the last year, and the facts the moves rest on are replayed here.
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
const sicilians = gamesAt('w', 'e4 c5');

describe('White against the Sicilian: the counts', () => {
  it('26 games, 11 points; 2.Nf3 in 22, 2.Bc4 in 4 for 2 points, and never c3 by move three', () => {
    expect([sicilians.length, points(sicilians)]).toEqual([26, 11]);
    expect(movesAfter('w', 'e4 c5')).toEqual({ Nf3: 22, Bc4: 4 });
    expect(points(sicilians.filter((g) => g.next === 'Bc4'))).toBe(2);
    expect(sicilians.some((g) => g.san.slice(0, 5).includes('c3'))).toBe(false);
    expect(alapinSicilianCentre.description).toContain('11 points in 26 games against the Sicilian in the last year');
  });

  it('the bishop on c4 by move three: 22 games, 11 points', () => {
    const early = sicilians.filter((g) => g.san.slice(0, 5).some((san, i) => i % 2 === 0 && san === 'Bc4'));
    expect([early.length, points(early)]).toEqual([22, 11]);
    let said = 0;
    for (const l of antiSicilianLessons) {
      eachMove(l, (_, move) => {
        if (/11 points in 22 games, exactly half/.test(move.wrongMoveFeedback?.Bc4 ?? '')) said++;
      });
    }
    expect(said).toBeGreaterThanOrEqual(3);
  });

  it('Black\'s second moves carry their counts; after 3.c3 nothing is counted, because hoot65 has not played it', () => {
    const tally = (san: string) => gamesAt('w', `e4 c5 Nf3 ${san}`);
    expect(['Nc6', 'd6', 'e6', 'a6', 'g6'].map((san) => tally(san).length)).toEqual([11, 5, 4, 1, 1]);
    expect([points(tally('Nc6')), points(tally('e6'))]).toEqual([6, 1]);
    expect(sicilianCounterLesson.description).toContain('11 of your 22 games with 2.Nf3 in the last year, 6 points. 2...e6 came 4 times, 1 point');
    for (const l of antiSicilianLessons) {
      eachMove(l, (path, move) => {
        if (path.length === 3) {
          expect(move.frequency, move.san).toBe(tally(move.san).length);
          for (const [reply, rest] of Object.entries(move.alternatives ?? {})) expect(rest[0].frequency, reply).toBe(tally(reply).length);
        } else if (path.length > 4) {
          expect(move.frequency, path.join(' ')).toBeUndefined();
        }
      });
    }
  });
});

describe('White against the Sicilian: one rule per question', () => {
  it('2.Nf3 and 3.c3 against every second move, and d4 by a pawn that takes back', () => {
    let c3 = 0;
    for (const l of antiSicilianLessons) {
      eachMove(l, (path, move) => {
        if (path.length === 2) expect(move.san).toBe('Nf3');
        if (path.length === 4) {
          expect(move.san, path.join(' ')).toBe('c3');
          c3++;
        }
        // Whenever Black takes on d4, the c-pawn takes back
        if (move.isUserMove && path.at(-1) === 'cxd4') expect(move.san, path.join(' ')).toBe('cxd4');
      });
    }
    expect(c3).toBe(5);
  });

  it('a knight that comes to f6 on move three: e5 when no black pawn is on d6, Be2 when one is', () => {
    const seen: string[] = [];
    for (const l of antiSicilianLessons) {
      eachMove(l, (path, move) => {
        if (path.length !== 6 || path[5] !== 'Nf6') return;
        const covered = play(path.join(' ')).get('d6' as Square)?.type === 'p';
        expect(move.san, path.join(' ')).toBe(covered ? 'Be2' : 'e5');
        seen.push(path[3]);
      });
    }
    expect(seen.sort()).toEqual(['Nc6', 'a6', 'd6', 'e6', 'g6']);
  });

  it('the bishop goes to c4 only when it hits a knight on d5, or when ...e5 has been played', () => {
    let hits = 0;
    for (const l of antiSicilianLessons) {
      eachMove(l, (path, move) => {
        if (!move.isUserMove || move.san !== 'Bc4') return;
        const c = play(path.join(' '));
        const knight = c.get('d5' as Square)?.type === 'n';
        const e5 = c.get('e5' as Square)?.type === 'p' && c.get('e5' as Square)?.color === 'b';
        expect(knight || e5, path.join(' ')).toBe(true);
        hits++;
      });
    }
    expect(hits).toBeGreaterThanOrEqual(5);
  });

  it('a position the two lessons share has one main answer, and the French ones match the French lesson', () => {
    const french = allCurriculumLessons.find((l) => l.id === 'lesson-white-vs-french')!;
    const main = new Map<string, Set<string>>();
    for (const l of [...antiSicilianLessons, french]) {
      for (const d of enumerateDecisions(l)) {
        const k = canonicalFenKey(d.fen);
        main.set(k, (main.get(k) ?? new Set()).add(d.acceptedSan[0]));
      }
    }
    expect([...main].filter(([, sans]) => sans.size > 1)).toEqual([]);
    expect(key('e4 c5 Nf3 e6 c3 d5 e5 Nc6 d4')).toBe(key('e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3'));
    expect(key('e4 c5 Nf3 Nc6 c3 e6 d4 d5 e5')).toBe(key('e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3'));
  });

  it('every move a warning names is legal where it is named', () => {
    for (const l of antiSicilianLessons) {
      eachMove(l, (path, move) => {
        for (const san of Object.keys(move.wrongMoveFeedback ?? {})) expect(play(path.join(' ')).moves(), `${path.join(' ')} ${san}`).toContain(san);
      });
    }
  });
});

describe('White against the Sicilian: the facts behind the moves', () => {
  it('4.Be2 guards e4 with a trick: Qa4+ is check and hits the knight, until a knight on c6 or castling takes the check away', () => {
    const c = play('e4 c5 Nf3 d6 c3 Nf6 Be2 Nxe4 Qa4+');
    expect(c.inCheck()).toBe(true);
    expect(attackers(c, 'e4', 'w')).toEqual(['a4']);
    expect(attackers(play('e4 c5 Nf3 d6 c3 Nf6 Be2'), 'e4', 'w')).toEqual([]);
    expect(play('e4 c5 Nf3 Nc6 c3 Nf6 Be2 Nxe4 Qa4').inCheck()).toBe(false);
    expect(play('e4 c5 Nf3 d6 c3 Nf6 Be2 g6 O-O Bg7 Bb5+ Nc6 Be2 O-O').get('g8' as Square)?.type).toBe('k');
    // With the white pawn already on d4 the queen sees nothing of e4
    const blocked = play('e4 c5 Nf3 d6 c3 Nf6 d4 Nxe4 Qa4+');
    expect(attackers(blocked, 'e4', 'w')).toEqual([]);
  });

  it('...Nxe4 after d4: d5 hits the knight that blocks the check', () => {
    for (const line of ['e4 c5 Nf3 d6 c3 Nf6 Be2 Nc6 d4 Nxe4 d5', 'e4 c5 Nf3 d6 c3 Nf6 Be2 Nc6 d4 cxd4 cxd4 Nxe4 d5']) {
      expect(attackers(play(line), 'c6', 'w'), line).toContain('d5');
      const c = play(`${line} Ne5 Qa4+`);
      expect(c.inCheck(), line).toBe(true);
      expect(attackers(c, 'e4', 'w'), line).toContain('a4');
    }
  });

  it('7.Be2 against the pin: after two captures the check on c6 leaves the queen on d4 without a guard', () => {
    const before = play('e4 c5 Nf3 Nc6 c3 d5 exd5 Qxd5 d4 cxd4 cxd4 Bg4 Be2 Bxf3 Bxf3 Qxd4');
    expect(attackers(before, 'd4', 'b')).toEqual(['c6']);
    before.move('Bxc6+');
    expect(before.inCheck()).toBe(true);
    expect(attackers(before, 'd4', 'b')).toEqual([]);
    expect(attackers(before, 'd4', 'w')).toEqual(['d1']);
  });
});

describe('White against the Sicilian: the exercises come from the games', () => {
  const fromGame: Array<[CurriculumLesson, string, string, string]> = [
    [alapinSicilianCentre, 'ex-sicilian-white-bxf7', 'e4 c5 Bc4 Nc6 Nf3 d6 O-O Bg4', 'd3'],
    [sicilianCounterLesson, 'ex-sicilian-white-nxe5', 'e4 c5 Nf3 Nc6 Bc4 Nf6 e5 Ng4 Qe2 d6 e6 Nge5', 'exf7+'],
    [sicilianCounterLesson, 'ex-sicilian-white-qb3', 'e4 c5 Nf3 Nc6 Bc4 h6 O-O e5 d4 cxd4 c3 dxc3 Nxc3 Nf6', 'Re1'],
    [sicilianCounterLesson, 'ex-sicilian-white-mate', 'e4 c5 Nf3 Nc6 Bc4 e5 d3 f6 O-O d6 Nc3 a6 Nd5 Rb8 Nh4 Nge7 Qh5+ g6', 'Qf3'],
  ];
  const exercise = (l: CurriculumLesson, id: string) => l.exercises.find((e) => e.id === id)!;

  it('each position was on the board in the last year, and another move was played', () => {
    for (const [l, id, line, played] of fromGame) {
      const e = exercise(l, id);
      expect(canonicalFenKey(e.fen), id).toBe(key(line));
      expect(Object.keys(movesAfter('w', line)), id).toContain(played);
      expect(played).not.toBe(e.solutionSan[0]);
      expect(e.explanation, id).toContain('In your game you');
    }
  });

  it('the pin that is none: the knight leaves with check and the queen takes g4; without a bishop there it fails', () => {
    const c = play(`${fromGame[0][2]} Bxf7+ Kxf7 Ng5+`);
    expect(c.inCheck()).toBe(true);
    expect(attackers(c, 'g4', 'w')).toEqual(['d1']);
    expect(gamesAt('w', 'e4 c5 Nf3 Nc6 Bc4 g6').filter((g) => g.next === 'Bxf7+').map((g) => g.score)).toEqual([0]);
  });

  it('7.Nxe5: if Black takes the queen, 9.Bb5+ and 10.exd7+ win one back', () => {
    const c = play(`${fromGame[1][2]} Nxe5 Nxe5 Qxe5 dxe5 Bb5+ Bd7 exd7+`);
    expect(c.inCheck()).toBe(true);
    for (const reply of c.moves()) {
      const after = new Chess(c.fen());
      after.move(reply);
      if (reply === 'Qxd7') expect(after.moves()).toContain('Bxd7+');
      else expect(reply).toMatch(/^K/);
    }
  });

  it('8.Qb3: two attackers on f7, and only the king guards it', () => {
    const c = play(`${fromGame[2][2]} Qb3`);
    expect(attackers(c, 'f7', 'w')).toEqual(['c4']);
    expect(attackers(c, 'f7', 'b')).toEqual(['e8']);
    c.remove('c4' as Square);
    expect(attackers(c, 'f7', 'w')).toEqual(['b3']);
  });

  it('10.Nxf6 is mate although the queen hangs', () => {
    const c = play(fromGame[3][2]);
    expect(attackers(c, 'h5', 'b')).toEqual(['g6']);
    c.move('Nxf6#');
    expect(c.isCheckmate()).toBe(true);
    expect(attackers(c, 'f7', 'w')).toEqual(['c4']);
    expect(attackers(c, 'd7', 'w')).toEqual(['f6']);
  });
});
