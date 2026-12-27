import { describe, it, expect } from 'vitest';
import { Chess, type Square } from 'chess.js';
import { allCurriculumLessons, enumerateDecisions } from '../../../src/curriculum';
import { londonWallLesson, slavWallLesson, wallPlanLessons, wallVsNc3Bg5Lesson } from '../../../src/curriculum/wallPlan';
import { canonicalFenKey } from '../../../src/services/fenKey';
import type { CurriculumLesson, CurriculumMove } from '../../../src/types/curriculum';
import { gamesAt, movesAfter, points } from '../../fixtures/yearOpenings';

/**
 * The c6-d5 wall against 1.d4, from hoot65's own 1...Nf6: every count the lessons state comes from the
 * games of the last year, and the facts the moves rest on are replayed here.
 */
const play = (line: string) => {
  const c = new Chess();
  for (const san of line.split(' ')) c.move(san);
  return c;
};
const tally = (line: string, move?: string) => {
  const list = gamesAt('b', line).filter((g) => !move || g.next === move);
  return [list.length, points(list)];
};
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
const answer = (l: CurriculumLesson, line: string) => {
  let found: CurriculumMove | undefined;
  eachMove(l, (path, move) => {
    if (move.isUserMove && path.join(' ') === line) found ??= move;
  });
  return found!;
};

describe('The wall against 1.d4: the counts', () => {
  it('every weight is a count: White\'s second and third moves over the 51 games with 1.d4 Nf6, later moves by position', () => {
    const own = gamesAt('b', 'd4').filter((g) => g.san[0] === 'd4' && g.san[1] === 'Nf6');
    expect(own).toHaveLength(51);
    const count = (path: string[], reply: string) => {
      if (path.length === 2) return own.filter((g) => g.san[2] === reply).length;
      // After 2.Nc3 the lesson answers 2...d5, which hoot65 has not played: nothing to count
      if (path.length === 4) return path[2] === 'Nc3' ? 0 : own.filter((g) => g.san[2] === path[2] && g.san[4] === reply).length;
      return gamesAt('b', [...path, reply].join(' ')).length;
    };
    let checked = 0;
    for (const l of wallPlanLessons) {
      eachMove(l, (path, move) => {
        for (const [reply, rest] of Object.entries(move.alternatives ?? {})) {
          const line = [...path, reply].join(' ');
          expect(rest[0].frequency ?? 0, `${l.id}: ${line}`).toBe(count(path, reply));
          checked++;
        }
        if (!move.isUserMove && path.length >= 2) {
          const line = [...path, move.san].join(' ');
          expect(move.frequency ?? 0, `${l.id}: ${line}`).toBe(count(path, move.san));
          checked++;
        }
      });
    }
    expect(checked).toBeGreaterThan(110);
  });

  it('1.d4: 56 games for 25 points, 51 of them with 1...Nf6', () => {
    expect(tally('d4')).toEqual([56, 25]);
    expect(movesAfter('b', 'd4').Nf6).toBe(51);
    for (const l of wallPlanLessons) expect(l.moves[1].san).toBe('Nf6');
  });

  it('the London: 21 games, 10 points, a pawn on d6 in all of them', () => {
    const london = gamesAt('b', 'd4 Nf6 Bf4');
    expect([london.length, points(london)]).toEqual([21, 10]);
    expect(london.every((g) => g.san.slice(0, 12).includes('d6'))).toBe(true);
    expect(londonWallLesson.description).toMatch(/21 of your 56 games in the last year, 10 points/);
    expect(londonWallLesson.description).toMatch(/you had it in all 21 games/);
  });

  it('2.c4: 3 points in 11 games, and 2...d6 brought 1 point in 3', () => {
    expect(tally('d4 Nf6 c4')).toEqual([11, 3]);
    expect(tally('d4 Nf6 c4', 'd6')).toEqual([3, 1]);
    expect(slavWallLesson.description).toContain('3 points in 11 games in the last year, 27% against 45%');
    expect(gamesAt('b', 'd4 Nf6 c4 c6 c5 b6 b4').map((g) => g.next)).toEqual(['b5']);
  });

  it('2.Nc3: 2...c6 in all 8 games; 3.e4 came in 6 and brought 2 points', () => {
    expect(movesAfter('b', 'd4 Nf6 Nc3')).toEqual({ c6: 8 });
    expect(tally('d4 Nf6 Nc3 c6', 'e4')).toEqual([6, 2]);
    expect(wallVsNc3Bg5Lesson.description).toContain('You played 2...c6 in all 8 of these games; 3.e4 followed in 6, and those brought 2 points');
    // 2.Bg5 c6 3.e3: won on 5 December
    expect(gamesAt('b', 'd4 Nf6 Bg5 c6 e3').map((g) => [g.day, g.next, g.score])).toEqual([['2026-12-05', 'Qa5+', 1]]);
  });
});

describe('The wall against 1.d4: one rule per question', () => {
  it('...Nf6, then ...c6; a knight on c3 is met by ...d5 at once', () => {
    let asked = 0;
    for (const l of wallPlanLessons) {
      eachMove(l, (path, move) => {
        if (!move.isUserMove || path.length < 3) return;
        const c = play(path.join(' '));
        const at = (square: string, type: string, color: string) => c.get(square as Square)?.type === type && c.get(square as Square)?.color === color;
        if (path.length === 3) expect(move.san, path.join(' ')).toBe(path[2] === 'Nc3' ? 'd5' : 'c6');
        if (path.at(-1) === 'Nc3' && at('d7', 'p', 'b') && at('e2', 'p', 'w') && !c.get('d5' as Square) && !at('b6', 'q', 'b')) {
          expect(move.san, path.join(' ')).toBe('d5');
          asked++;
        }
      });
    }
    expect(asked).toBeGreaterThanOrEqual(3);
  });

  it('with ...d5 played and c4 attacked, the lesson takes on c4 unless e3 guards it or the pawns have been traded', () => {
    let taken = 0;
    eachMove(slavWallLesson, (path, move) => {
      if (!move.isUserMove || path.at(-2) !== 'd5') return;
      const c = play(path.join(' '));
      if (c.get('c4' as Square)?.type !== 'p' || c.get('d5' as Square)?.color !== 'b' || path.at(-1) === 'cxd5') return;
      const guarded = attackers(c, 'c4', 'w').length > 0;
      expect(move.san, path.join(' ')).toBe(guarded ? 'Bf5' : 'dxc4');
      if (!guarded) taken++;
    });
    expect(taken).toBeGreaterThanOrEqual(3);
  });

  it('the bishop comes out before ...e6 in every line where both happen', () => {
    for (const l of wallPlanLessons) {
      eachMove(l, (path, move) => {
        if (move.san !== 'e6' || !move.isUserMove) return;
        const c = play([...path, 'e6'].join(' '));
        // Not in the lines where the c8 bishop has nothing to wait for: 3.d5 e6 hits the pawn, 4...dxc4 is held by ...b5
        if (path.includes('d5') && path[path.indexOf('d5')] === 'd5' && path.indexOf('d5') % 2 === 0) return;
        if (path.includes('b5')) return;
        expect(c.get('c8' as Square), path.join(' ')).toBeFalsy();
      });
    }
  });

  it('a position shared by the wall lessons has one main answer, and none is called wrong elsewhere', () => {
    const lessons = [...wallPlanLessons, ...allCurriculumLessons.filter((l) => l.id === 'lesson-black-wall-vs-flank')];
    expect(lessons).toHaveLength(4);
    const main = new Map<string, Map<string, string>>();
    const accepted = new Map<string, Set<string>>();
    const wrong: Array<{ key: string; san: string; id: string }> = [];
    for (const l of lessons) {
      for (const d of enumerateDecisions(l)) {
        const key = canonicalFenKey(d.fen);
        if (!main.has(key)) main.set(key, new Map());
        main.get(key)!.set(`${l.id} ${d.path.join(' ')}`, d.acceptedSan[0]);
        if (!accepted.has(key)) accepted.set(key, new Set());
        d.acceptedSan.forEach((san) => accepted.get(key)!.add(san));
      }
      eachMove(l, (path, move) => {
        for (const san of Object.keys(move.wrongMoveFeedback ?? {})) wrong.push({ key: canonicalFenKey(play(path.join(' ') || 'd4').fen()), san, id: l.id });
      });
    }
    const clashes = [...main].filter(([, by]) => new Set(by.values()).size > 1).map(([key, by]) => `${key}: ${[...by].map((e) => e.join(' ')).join(', ')}`);
    expect(clashes).toEqual([]);
    for (const w of wrong) expect(accepted.get(w.key)?.has(w.san) ?? false, `${w.id}: ${w.san}`).toBe(false);
  });

  it('every move a warning names is legal where it is named', () => {
    for (const l of wallPlanLessons) {
      eachMove(l, (path, move) => {
        for (const san of Object.keys(move.wrongMoveFeedback ?? {})) expect(play(path.join(' ')).moves(), `${path.join(' ')} ${san}`).toContain(san);
      });
    }
  });
});

describe('The wall against 1.d4: the facts behind the moves', () => {
  it('once the bishop has left c1 nothing guards b2, and the four careless replies lose it', () => {
    for (const line of ['d4 Nf6 Bf4 c6 e3 Qb6', 'd4 Nf6 Bf4 c6 Nf3 Qb6', 'd4 Nf6 Bg5 c6 Nf3 Qb6']) {
      expect(attackers(play(line), 'b2', 'w'), line).toEqual([]);
      expect(attackers(play(line), 'b2', 'b'), line).toEqual(['b6']);
    }
    for (const reply of ['Nf3', 'Bd3', 'Nc3']) expect(answer(londonWallLesson, `d4 Nf6 Bf4 c6 e3 Qb6 ${reply}`).san).toBe('Qxb2');
  });

  it('5.Bd3 takes f5 from the bishop, and on g4 it hits the queen; the f6 knight guards it', () => {
    const c = play('d4 Nf6 Bf4 c6 e3 Qb6 b3 d5 Bd3');
    expect(attackers(c, 'f5', 'w')).toEqual(['d3']);
    c.move('Bg4');
    expect(attackers(c, 'g4', 'b')).toEqual(['f6']);
    expect(attackers(c, 'd1', 'b')).toEqual(['g4']);
  });

  it('2.Bg5 c6 3.e3: the bishop has no guard, no way back to d2, and the check hits it', () => {
    const c = play('d4 Nf6 Bg5 c6 e3 Qa5+');
    expect(c.inCheck()).toBe(true);
    expect(attackers(c, 'g5', 'w')).toEqual([]);
    expect(attackers(c, 'g5', 'b')).toEqual(['a5']);
    expect(c.moves()).not.toContain('Bd2');
  });

  it('the Slav: c4 has no guard before e3, and a4 leaves b4 to the bishop', () => {
    for (const line of ['d4 Nf6 c4 c6 Nc3 d5 Nf3', 'd4 Nf6 c4 c6 Nc3 d5 Bf4', 'd4 Nf6 c4 c6 Nc3 d5 Bg5', 'd4 Nf6 c4 c6 Nf3 d5 Bf4']) expect(attackers(play(line), 'c4', 'w'), line).toEqual([]);
    expect(attackers(play('d4 Nf6 c4 c6 Nc3 d5 e3'), 'c4', 'w')).toEqual(['f1']);
    const c = play('d4 Nf6 c4 c6 Nc3 d5 Nf3 dxc4 a4 Bf5 e3 e6 Bxc4 Bb4');
    expect(c.board().flat().filter((p) => p?.type === 'p' && p.color === 'w' && ['a', 'c'].includes(p.square[0])).map((p) => p!.square)).toEqual(['a4']);
    // 5.Qb3 and 6.Qb3 hit b7, which the c8 bishop used to guard
    expect(attackers(play('d4 Nf6 c4 c6 Nc3 d5 e3 Bf5 Qb3'), 'b7', 'b')).toEqual([]);
    expect(attackers(play('d4 Nf6 c4 c6 Nc3 d5 e3 Bf5 cxd5 cxd5 Qb3 Bc8'), 'b7', 'b')).toEqual(['c8']);
  });

  it('2.c4 d5 comes early: after 3.cxd5 no pawn can take back', () => {
    expect(play('d4 Nf6 c4 d5 cxd5').moves({ verbose: true }).filter((m) => m.to === 'd5').map((m) => m.piece).sort()).toEqual(['n', 'q']);
  });

  it('2.Nc3 d5 3.Bf4 Bf5 4.e3: the knight on b5 would hit c7 together with the f4 bishop; ...c6 covers b5', () => {
    const c = play('d4 Nf6 Nc3 d5 Bf4 Bf5 e3 e6 Nb5');
    expect(attackers(c, 'c7', 'w')).toEqual(['b5', 'f4']);
    expect(attackers(play('d4 Nf6 Nc3 d5 Bf4 Bf5 e3 c6'), 'b5', 'b')).toContain('c6');
  });

  it('2.Nf3 c6 leads into the other two lessons', () => {
    const key = (line: string) => canonicalFenKey(play(line).fen());
    expect(key('d4 Nf6 Nf3 c6 Bf4')).toBe(key('d4 Nf6 Bf4 c6 Nf3'));
    expect(key('d4 Nf6 Nf3 c6 c4')).toBe(key('d4 Nf6 c4 c6 Nf3'));
  });
});

describe('The wall against 1.d4: the exercises come from the games', () => {
  const fromGame: Array<[CurriculumLesson, string, string, string]> = [
    [londonWallLesson, 'ex-london-fifth-rank', 'd4 Nf6 Bf4 d6 e3 c6 Bd3 Bg4 Nf3 Nbd7 h3 Bxf3 Qxf3 e5 dxe5 dxe5 Bg5', 'Be7'],
    [londonWallLesson, 'ex-london-fifth-rank-take', 'd4 Nf6 Bf4 c6 Nf3 d6 e3 Bg4 h3 Bxf3 Qxf3 Nbd7 Bd3 e5 Bg5 Qa5+ c3 e4 Bxe4', 'Nxe4'],
    [londonWallLesson, 'ex-london-e5-fork', 'd4 Nf6 Bf4 c6 e3 d6 Bd3 Bg4 Nf3 Nbd7 O-O Qb6 b3', 'Nd5'],
    [slavWallLesson, 'ex-slav-e5-fork', 'd4 Nf6 c4 c6 Nc3 Qa5 Bf4 d6 e3 Bg4 Qc2 Bf5 Bd3 Bxd3 Qxd3 Nbd7 Nf3', 'O-O-O'],
    [wallVsNc3Bg5Lesson, 'ex-wall-qa5-e5', 'd4 Nf6 Bf4 d6 Nd2 c6 e4 Bg4 Ngf3 Bxf3 Qxf3 Nbd7 e5 dxe5 dxe5 Nd5 Bc4 e6 Ne4 Nxf4 Qxf4', 'Bb4+'],
  ];
  const exercise = (l: CurriculumLesson, id: string) => l.exercises.find((e) => e.id === id)!;

  it('each position was on the board in the last year, and the move named was the one played', () => {
    for (const [l, id, line, played] of fromGame) {
      const e = exercise(l, id);
      expect(canonicalFenKey(e.fen), id).toBe(canonicalFenKey(play(line).fen()));
      expect(Object.keys(movesAfter('b', line)), id).toContain(played);
      const move = `${Math.ceil((line.split(' ').length + 1) / 2)}...${played}`;
      expect(e.explanation, id).toMatch(new RegExp(`you (played|took the other bishop with) ${move.replace(/[.+]/g, '\\$&')}`));
    }
  });

  it('the fifth rank: after ...e4 the queen on a5 sees g5, whatever White answered to the check', () => {
    const line = fromGame[0][2];
    for (const reply of play(`${line} Qa5+`).moves()) {
      const c = play(`${line} Qa5+ ${reply}`);
      if (c.get('g5' as Square)?.type !== 'b') continue; // White gave the bishop up at once
      c.move('e4');
      if (c.get('a5' as Square)?.type === 'q') expect(attackers(c, 'g5', 'b'), reply).toContain('a5');
      expect(attackers(c, 'f3', 'b'), reply).toContain('e4');
      expect(attackers(c, 'd3', 'b'), reply).toContain('e4');
    }
    // In the other game 10...Nxe4 allowed a queen check
    expect(play(`${fromGame[1][2]} Nxe4 Qxe4+`).inCheck()).toBe(true);
  });

  it('two steps for the e-pawn: the fork on e4 hits d3 and f3', () => {
    for (const [l, id, line] of [fromGame[2], fromGame[3]]) {
      const c = play(`${line} ${exercise(l, id).solutionSan.join(' ')}`);
      expect(attackers(c, 'd3', 'b'), id).toContain('e4');
      expect(attackers(c, 'f3', 'b'), id).toContain('e4');
    }
  });

  it('the check from a5 also looks at e5, and the queen can take there', () => {
    const c = play(`${fromGame[4][2]} Qa5+`);
    expect(c.inCheck()).toBe(true);
    expect(attackers(c, 'e5', 'b')).toEqual(['a5', 'd7']);
    expect(attackers(c, 'e5', 'w')).toEqual(['f4']);
    expect(play(`${fromGame[4][2]} Bb4+ c3`).get('b4' as Square)?.type).toBe('b');
  });
});
