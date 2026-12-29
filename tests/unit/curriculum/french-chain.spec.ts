import { describe, it, expect } from 'vitest';
import { Chess, type Square } from 'chess.js';
import { frenchChainLesson } from '../../../src/curriculum/frenchChain';
import { frenchAdvanceForWhiteLesson } from '../../../src/curriculum/openings';
import { enumerateDecisions } from '../../../src/curriculum';
import { canonicalFenKey } from '../../../src/services/fenKey';
import type { CurriculumMove } from '../../../src/types/curriculum';
import { gamesAt, movesAfter, points } from '../../fixtures/yearOpenings';

/** The French pawn chain: the counts from hoot65's last year, and the facts the attack on h7 rests on. */
const play = (line: string) => {
  const c = new Chess();
  for (const san of line.split(' ')) c.move(san);
  return c;
};
const key = (line: string) => canonicalFenKey(play(line).fen());
const attackers = (c: Chess, square: string, color: 'w' | 'b') => c.attackers(square as Square, color).sort();
const eachMove = (visit: (path: string[], move: CurriculumMove) => void) => {
  const walk = (moves: CurriculumMove[], before: string[]) => {
    const path = [...before];
    for (const move of moves) {
      visit(path, move);
      for (const [reply, rest] of Object.entries(move.alternatives ?? {})) walk(rest, [...path, reply]);
      path.push(move.san);
    }
  };
  walk(frenchChainLesson.moves, []);
};
const CHAIN = 'e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3';
const CASTLED = `${CHAIN} cxd4 cxd4 Bb4+ Nc3 Nge7 Bd3 O-O`;

describe('The French chain: the counts', () => {
  it('pawns on d4 and e5 against d5 and e6: 19 games, 12 points, only 2 of them French', () => {
    const chain = gamesAt('w', 'e4').filter((g) => {
      const c = new Chess();
      const pawn = (square: string, color: string) => c.get(square as Square)?.type === 'p' && c.get(square as Square)?.color === color;
      return g.san.some((san) => {
        c.move(san);
        return pawn('d4', 'w') && pawn('e5', 'w') && pawn('d5', 'b') && pawn('e6', 'b');
      });
    });
    expect([chain.length, points(chain)]).toEqual([19, 12]);
    expect(chain.filter((g) => g.san[1] === 'e6')).toHaveLength(2);
    expect(frenchChainLesson.description).toMatch(/19 games of the last year, and you scored 12 points\. But only 2 of those were French games/);
  });

  it('1...e6: 17 games, 7.5 points; 2.Nc3 10 for 5, 2.Nf3 5 for half a point, 2.d4 once', () => {
    const french = gamesAt('w', 'e4 e6');
    expect([french.length, points(french)]).toEqual([17, 7.5]);
    expect(movesAfter('w', 'e4 e6')).toEqual({ Nc3: 10, Nf3: 5, d4: 1, Bc4: 1 });
    expect([points(french.filter((g) => g.next === 'Nc3')), points(french.filter((g) => g.next === 'Nf3'))]).toEqual([5, 0.5]);
    const advance = gamesAt('w', 'e4 e6 d4 d5 e5');
    expect([advance.length, points(advance), advance.filter((g) => g.san[1] === 'd5').length]).toEqual([6, 5, 5]);
    expect(frenchAdvanceForWhiteLesson.description).toContain('17 of your games in the last year, 7.5 points: 2.Nc3 in 10 (5 points), 2.Nf3 in 5 (half a point), 2.d4 only once');
  });

  it('none of the lesson\'s own lines occurred, so none carries a count', () => {
    eachMove((path, move) => {
      if (path.length < 9) return;
      expect(move.frequency, path.join(' ')).toBeUndefined();
      if (!move.isUserMove) expect(gamesAt('w', [...path, move.san].join(' ')), [...path, move.san].join(' ')).toEqual([]);
    });
  });
});

describe('The French chain: one position, three openings', () => {
  it('the Sicilian with ...e6 and the 2.Nf3 move order reach the same chain', () => {
    expect(key('e4 c5 Nf3 e6 c3 d5 e5 Nc6 d4')).toBe(key(CHAIN));
    expect(key('e4 c5 Nf3 Nc6 c3 e6 d4 d5 e5')).toBe(key(CHAIN));
    expect(key('e4 e6 Nf3 d5 e5 c5 c3 Nc6 d4')).toBe(key(CHAIN));
  });

  it('no position has another main answer here than in the French Advance lesson', () => {
    const main = new Map<string, Set<string>>();
    for (const l of [frenchAdvanceForWhiteLesson, frenchChainLesson]) {
      for (const d of enumerateDecisions(l)) {
        const k = canonicalFenKey(d.fen);
        main.set(k, (main.get(k) ?? new Set()).add(d.acceptedSan[0]));
      }
    }
    expect([...main].filter(([, sans]) => sans.size > 1)).toEqual([]);
  });

  it('whenever Black trades on d4, the pawn takes back and the knight goes to c3', () => {
    let knights = 0;
    eachMove((path, move) => {
      if (!move.isUserMove || path.length < 9) return;
      if (path.at(-1) === 'cxd4') expect(move.san, path.join(' ')).toBe('cxd4');
      if (path.at(-2) === 'cxd4' && path.at(-3) === 'cxd4') {
        expect(move.san, path.join(' ')).toBe('Nc3');
        knights++;
      }
    });
    expect(knights).toBeGreaterThanOrEqual(6);
  });
});

describe('The French chain: the attack on h7', () => {
  it('the pawn on e5 takes f6 from the knight, and after castling only the king guards h7', () => {
    const c = play(CASTLED);
    expect(attackers(c, 'f6', 'w')).toEqual(['e5']);
    expect(attackers(c, 'h7', 'b')).toEqual(['g8']);
    expect(attackers(c, 'h7', 'w')).toEqual(['d3']);
    // The knight reaches g5 (c1 bishop and f3 knight look there, Black's queen is shut off by e7), the queen h5
    expect(attackers(play(`${CASTLED} Bxh7+ Kxh7 Ng5+`), 'g5', 'b')).toEqual([]);
    expect(play(`${CASTLED} Bxh7+ Kxh7 Ng5+ Kg8`).moves()).toContain('Qh5');
  });

  it('after 7...Bd7 8.Bd3 one black piece attacks d4 and the knight guards it; nothing in the lesson says h7 is unguarded', () => {
    const c = play(`${CHAIN} cxd4 cxd4 Bb4+ Nc3 Bd7 Bd3`);
    expect([attackers(c, 'd4', 'b'), attackers(c, 'd4', 'w')]).toEqual([['c6'], ['f3']]);
    expect(JSON.stringify(frenchChainLesson)).not.toMatch(/nothing guards (h7|it when)/i);
  });

  it('every king move after 10.Ng5+ is answered in the lesson, and the mates are mates', () => {
    const answered = new Set<string>();
    eachMove((path, move) => {
      if (path.length === 19 && path.join(' ').endsWith('Ng5+')) {
        answered.add(move.san);
        Object.keys(move.alternatives ?? {}).forEach((san) => answered.add(san));
      }
      if (move.san.endsWith('#')) expect(play([...path, move.san].join(' ')).isCheckmate(), path.join(' ')).toBe(true);
    });
    expect([...answered].sort()).toEqual(play(`${CASTLED} Bxh7+ Kxh7 Ng5+`).moves().sort());
  });

  it('10...Kg6 11.h4 Nf5 12.h5+ Kh6 13.Nxf7+ is check from two pieces and hits the queen', () => {
    const c = play(`${CASTLED} Bxh7+ Kxh7 Ng5+ Kg6 h4 Nf5 h5+ Kh6 Nxf7+`);
    expect(attackers(c, 'h6', 'w')).toEqual(['c1', 'f7']);
    expect(attackers(c, 'd8', 'w')).toEqual(['f7']);
  });
});

describe('The French chain: the exercises', () => {
  it('9.Bb5+: whatever Black answers, the queen on d4 falls to the queen on d1', () => {
    const e = frenchChainLesson.exercises[0];
    expect(canonicalFenKey(e.fen)).toBe(key(`${CHAIN} Qb6 Bd3 cxd4 cxd4 Nxd4 Nxd4 Qxd4`));
    const c = new Chess(e.fen);
    c.move('Bb5+');
    expect(attackers(c, 'd4', 'w')).toEqual(['d1']);
    for (const reply of c.moves()) {
      const after = new Chess(c.fen());
      after.move(reply);
      expect(after.move('Qxd4').captured, reply).toBe('q');
    }
  });

  it('12.Bxf6 comes from the game of 21 June, where 12.Ng6 was played; every way of taking back is mated', () => {
    const line = 'e4 d5 e5 Bf5 d4 e6 Nc3 c5 Bd3 Bxd3 Qxd3 c4 Qg3 f6 Nf3 h5 exf6 Nxf6 Bg5 Be7 Ne5 Nbd7';
    expect(canonicalFenKey(frenchChainLesson.exercises[1].fen)).toBe(key(line));
    expect(gamesAt('w', line).map((g) => [g.day, g.next])).toEqual([['2026-06-21', 'Ng6']]);
    const takes = play(`${line} Bxf6`).moves().filter((san) => san.endsWith('xf6'));
    expect(takes.sort()).toEqual(['Bxf6', 'Nxf6', 'gxf6']);
    for (const take of takes) expect(play(`${line} Bxf6 ${take} Qg6+ Kf8 Qf7+`).isCheckmate(), take).toBe(true);
    expect(play(`${line} Bxf6 Bxf6 Qg6+ Ke7 Qf7+ Kd6 Nb5+`).isCheckmate()).toBe(true);
    for (const take of ['Nxf6', 'gxf6']) expect(play(`${line} Bxf6 ${take} Qg6+`).moves(), take).toEqual(['Kf8']);
  });
});
