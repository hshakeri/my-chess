import { describe, it, expect } from 'vitest';
import { Chess, type Square } from 'chess.js';
import { allCurriculumLessons, enumerateDecisions } from '../../../src/curriculum';
import { caroPlanLessons, caroTakeE4Lesson, caroTakeF3Lesson } from '../../../src/curriculum/caroPlan';
import { boardOpenings } from '../../../src/curriculum/boardOpenings';
import { canonicalFenKey } from '../../../src/services/fenKey';
import type { CurriculumLesson, CurriculumMove } from '../../../src/types/curriculum';
import { gamesAt, movesAfter, points } from '../../fixtures/yearOpenings';

/**
 * The Caro-Kann's two captures: every count the lessons state comes from hoot65's games of the last year,
 * and the facts the moves rest on are replayed here.
 */
const play = (line: string) => {
  const c = new Chess();
  for (const san of line.split(' ')) c.move(san);
  return c;
};
const tally = (line: string, move?: (next?: string) => boolean) => {
  const list = gamesAt('b', line).filter((g) => !move || move(g.next));
  return [list.length, points(list)];
};
const attackers = (c: Chess, square: string, color: 'w' | 'b') => c.attackers(square as Square, color).sort();
const lesson = (id: string) => allCurriculumLessons.find((l) => l.id === id)!;
const exercise = (l: CurriculumLesson, id: string) => l.exercises.find((e) => e.id === id)!;
/** Every line of a lesson with the moves that lead to it. */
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

describe('The Caro-Kann: the counts', () => {
  it('every weight is the number of last year\'s games that reached the position after the reply', () => {
    // In the lesson on e4, White's second moves count only the games that went on to its subject
    const subject: Record<string, string[]> = {
      'e4 c6 d4': ['e4 c6 d4 d5 Nc3', 'e4 c6 d4 d5 Nd2'],
      'e4 c6 Nc3': ['e4 c6 d4 d5 Nc3', 'e4 c6 d4 d5 Nd2'],
      'e4 c6 Nf3': ['e4 c6 Nf3 d5 d3', 'e4 c6 Nf3 d5 Be2'],
    };
    const name = (g: { day: string; san: string[] }) => `${g.day} ${g.san.join(' ')}`;
    const count = (l: CurriculumLesson, line: string) => {
      const games = gamesAt('b', line);
      if (l !== caroTakeE4Lesson || !subject[line]) return games.length;
      const onward = new Set(subject[line].flatMap((s) => gamesAt('b', s).map(name)));
      return games.filter((g) => onward.has(name(g))).length;
    };
    let checked = 0;
    for (const l of caroPlanLessons) {
      eachMove(l, (path, move) => {
        for (const [reply, rest] of Object.entries(move.alternatives ?? {})) {
          const line = [...path, reply].join(' ');
          expect(rest[0].frequency ?? 0, `${l.id}: ${line}`).toBe(count(l, line));
          checked++;
        }
        if (!move.isUserMove && path.length >= 2) {
          const line = [...path, move.san].join(' ');
          expect(move.frequency ?? 0, `${l.id}: ${line}`).toBe(count(l, line));
          checked++;
        }
      });
    }
    expect(checked).toBeGreaterThan(70);
  });

  it('White guards e4 with a knight: 8 games, taken in 1; the other 7 brought 1 point', () => {
    const knight = ['e4 c6 d4 d5 Nc3', 'e4 c6 d4 d5 Nd2'];
    const all = knight.map((l) => tally(l));
    const left = knight.map((l) => tally(l, (next) => next !== 'dxe4'));
    expect(all[0][0] + all[1][0]).toBe(8);
    expect([left[0][0] + left[1][0], left[0][1] + left[1][1]]).toEqual([7, 1]);
    expect(caroTakeE4Lesson.description).toContain('in 8 games and took on e4 in only 1. The other 7 brought 1 point');
    // 3...Nf6 4.e5: 4 games, no point
    expect(tally('e4 c6 d4 d5 Nc3 Nf6 e5')).toEqual([4, 0]);
    let said = '';
    eachMove(caroTakeE4Lesson, (path, move) => {
      if (path.join(' ') === 'e4 c6 d4 d5 Nc3') said = move.wrongMoveFeedback?.Nf6 ?? '';
    });
    expect(said).toContain('The 4 games in which you met 4.e5 brought no point');
    // 2.Nf3 d5 3.Be2: the free pawn was there once, and 3...Bg4 was played
    expect(gamesAt('b', 'e4 c6 Nf3 d5 Be2').map((g) => g.next)).toEqual(['Bg4']);
  });

  it('h3 with the bishop on g4 and a knight on f3: 28 positions, back to h5 in 20, taken in 5', () => {
    const answers: string[] = [];
    for (const g of gamesAt('b', 'e4 c6')) {
      const c = new Chess();
      g.san.forEach((san, i) => {
        const bishop = c.get('g4' as Square);
        const knight = c.get('f3' as Square);
        const asked = i % 2 === 1 && g.san[i - 1] === 'h3' && bishop?.type === 'b' && bishop.color === 'b' && knight?.type === 'n' && knight.color === 'w';
        if (asked) answers.push(san);
        c.move(san);
      });
    }
    expect(answers.length).toBe(28);
    expect(answers.filter((san) => san === 'Bh5').length).toBe(20);
    expect(answers.filter((san) => san.startsWith('Bxf3')).length).toBe(5);
    expect(caroTakeF3Lesson.description).toMatch(/in 28 positions\. You went back to h5 in 20 of them and took in 5/);
  });
});

describe('The Caro-Kann: one answer per position', () => {
  it('no Caro-Kann lesson teaches a move that another one calls wrong, and a shared position has one main answer', () => {
    const ids = boardOpenings.find((o) => o.id === 'caro')!.lessonIds;
    const main = new Map<string, Map<string, string>>();
    const accepted = new Map<string, Set<string>>();
    const wrong: Array<{ key: string; san: string; id: string }> = [];
    for (const id of ids) {
      for (const d of enumerateDecisions(lesson(id))) {
        const key = canonicalFenKey(d.fen);
        if (!main.has(key)) main.set(key, new Map());
        main.get(key)!.set(id, d.acceptedSan[0]);
        if (!accepted.has(key)) accepted.set(key, new Set());
        d.acceptedSan.forEach((san) => accepted.get(key)!.add(san));
      }
      eachMove(lesson(id), (path, move) => {
        if (!move.isUserMove) return;
        const key = canonicalFenKey(play(path.join(' ')).fen());
        for (const san of Object.keys(move.wrongMoveFeedback ?? {})) wrong.push({ key, san, id });
      });
    }
    const clashes = [...main].filter(([, byLesson]) => new Set(byLesson.values()).size > 1).map(([key, byLesson]) => `${key}: ${[...byLesson].map((e) => e.join(' ')).join(', ')}`);
    expect(clashes).toEqual([]);
    for (const w of wrong) expect(accepted.get(w.key)?.has(w.san) ?? false, `${w.id}: ${w.san} at ${w.key}`).toBe(false);
  });

  it('whenever h3 asks the bishop on g4, every Caro-Kann lesson takes the knight', () => {
    const asked = new Set<string>();
    for (const id of boardOpenings.find((o) => o.id === 'caro')!.lessonIds) {
      eachMove(lesson(id), (path, move) => {
        if (!move.isUserMove || path.at(-1) !== 'h3') return;
        const c = play(path.join(' '));
        if (c.get('g4' as Square)?.type !== 'b' || c.get('f3' as Square)?.type !== 'n') return;
        expect(move.san, `${id}: ${path.join(' ')}`).toBe('Bxf3');
        asked.add(canonicalFenKey(c.fen()));
      });
    }
    expect(asked.size).toBe(9);
  });
});

describe('The Caro-Kann: the facts behind the moves', () => {
  it('taking on e4: the knight that takes back is hit by ...Bf5, and 4...Bg4 hangs the bishop', () => {
    for (const knight of ['Nc3', 'Nd2']) {
      const c = play(`e4 c6 d4 d5 ${knight} dxe4 Nxe4 Bf5`);
      expect(attackers(c, 'e4', 'b')).toEqual(['f5']);
      expect(attackers(play(`e4 c6 d4 d5 ${knight} dxe4 Nxe4 Bg4`), 'g4', 'w')).toEqual(['d1']);
    }
    expect(canonicalFenKey(play('e4 c6 d4 d5 Nc3 dxe4 Nxe4').fen())).toBe(canonicalFenKey(play('e4 c6 d4 d5 Nd2 dxe4 Nxe4').fen()));
  });

  it('2.Nf3 and 3.d3: the trade of queens ends White\'s castling; after 3.Be2 nothing guards e4', () => {
    const c = play('e4 c6 Nf3 d5 d3 dxe4 dxe4 Qxd1+ Kxd1');
    expect(c.getCastlingRights('w')).toEqual({ k: false, q: false });
    expect(attackers(play('e4 c6 Nf3 d5 Be2'), 'e4', 'w')).toEqual([]);
  });

  it('3...b5 loses a pawn, and 5.Bd3 Bxe4 6.Bxe4 Nf6 7.Bd3 leaves d4 to the queen', () => {
    expect(play('e4 c6 d4 d5 Nc3 b5 exd5 cxd5 Bxb5+').inCheck()).toBe(true);
    const c = play('e4 c6 d4 d5 Nd2 dxe4 Nxe4 Bf5 Bd3 Bxe4 Bxe4 Nf6 Bd3');
    expect(attackers(c, 'd4', 'w')).toEqual([]);
    expect(attackers(c, 'd4', 'b')).toEqual(['d8']);
  });

  it('taking on f3: the knight was a guard of d4, and after 4.c4 the pawn falls', () => {
    expect(attackers(play('e4 c6 Nf3 d5 exd5 cxd5 d4 Bg4 h3'), 'd4', 'w')).toEqual(['d1', 'f3']);
    const c = play('e4 c6 Nf3 d5 exd5 cxd5 d4 Bg4 c4 e6 Nc3 Nc6 h3 Bxf3 Qxf3');
    expect(attackers(c, 'd4', 'w')).toEqual([]);
    c.move('Nxd4');
    expect(attackers(c, 'f3', 'b')).toEqual(['d4']);
  });

  it('with a white knight on c3 the queen on f3 is the second attacker of d5: the pawn move comes first', () => {
    for (const line of ['e4 c6 Nf3 d5 exd5 cxd5 Nc3 Bg4 h3 Bxf3 Qxf3', 'e4 c6 Nf3 d5 exd5 cxd5 d4 Bg4 h3 Bxf3 Qxf3 Nc6 Nc3']) {
      expect(attackers(play(line), 'd5', 'w'), line).toEqual(['c3', 'f3']);
    }
  });

  it('4.c4 e6 5.Qa4+: a knight block meets Ne5, which hits both g4 and c6', () => {
    const c = play('e4 c6 Nf3 d5 exd5 cxd5 d4 Bg4 c4 e6 Qa4+ Nc6 Ne5');
    expect(attackers(c, 'c6', 'w')).toEqual(['a4', 'e5']);
    expect(attackers(c, 'g4', 'w')).toEqual(['e5']);
  });
});

describe('The Caro-Kann: the exercises come from the games', () => {
  const fromGame: Array<[CurriculumLesson, string, string, string]> = [
    [caroTakeF3Lesson, 'ex-caro-f3-bishop-g5', 'e4 c6 Nf3 d5 e5 Bf5 d4 e6 c3 c5 Bd3 Bg4 O-O Nc6 Bg5', 'Be7'],
    [caroTakeF3Lesson, 'ex-caro-f3-keep-the-piece', 'e4 c6 f4 d6 Bc4 Nf6 Bxf7+ Kxf7 d3 Bg4 Nf3 e5 f5 Qb6 h3', 'Bh5'],
    [caroTakeF3Lesson, 'ex-caro-f3-advance', 'e4 c6 d4 d5 e5 Bf5 c4 e6 Nc3 c5 Nf3 Bg4 h3', 'Bh5'],
    [lesson('lesson-black-caro-vs-f4'), 'ex-caro-f4-qb6-check', 'e4 c6 f4 d5 exd5 cxd5 Nf3 Bg4 Bb5+ Nc6 O-O', 'Qd6'],
    [lesson('lesson-black-caro-vs-f4'), 'ex-caro-f4-qc5-check', 'e4 c6 f4 d5 exd5 cxd5 Nf3 Bg4 Bb5+ Nc6 O-O Qd6 d3', 'a6'],
    [lesson('lesson-black-caro-vs-e5-d3'), 'ex-caro-d3-knight-a4', 'e4 c6 Qf3 d5 d3 Nf6 Nc3 Bg4 Qg3 Nbd7 h3 Bh5 Be2 d4 Na4 Bxe2 Nxe2', 'b5'],
  ];

  it('each position was on the board in the last year, and the move named was the one played', () => {
    for (const [l, id, line, played] of fromGame) {
      const e = exercise(l, id);
      expect(canonicalFenKey(e.fen), id).toBe(canonicalFenKey(play(line).fen()));
      const next = movesAfter('b', line);
      expect(Object.keys(next), id).toContain(played);
      expect(e.explanation, id).toContain(`you played ${Math.ceil((line.split(' ').length + 1) / 2)}...${played}`);
    }
  });

  it('8.Bg5: the f3 knight is the only guard of g5, and either way Black ends a knight up', () => {
    const c = play('e4 c6 Nf3 d5 e5 Bf5 d4 e6 c3 c5 Bd3 Bg4 O-O Nc6 Bg5');
    expect(attackers(c, 'g5', 'w')).toEqual(['f3']);
    const worth = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
    const balance = (b: Chess) => b.board().flat().reduce((sum, p) => sum + (p ? (p.color === 'b' ? 1 : -1) * worth[p.type] : 0), 0);
    expect(balance(play('e4 c6 Nf3 d5 e5 Bf5 d4 e6 c3 c5 Bd3 Bg4 O-O Nc6 Bg5 Bxf3 Bxd8 Bxd1 Rxd1 Rxd8'))).toBe(3);
    expect(balance(play('e4 c6 Nf3 d5 e5 Bf5 d4 e6 c3 c5 Bd3 Bg4 O-O Nc6 Bg5 Bxf3 Qxf3 Qxg5'))).toBe(3);
  });

  it('the queen checks hit a piece nothing guards, and whatever White answers the queen can take it', () => {
    for (const [id, target] of [['ex-caro-f4-qb6-check', 'b5'], ['ex-caro-f4-qc5-check', 'b5'], ['ex-caro-d3-knight-a4', 'a4']] as const) {
      const [l, , line] = fromGame.find((x) => x[1] === id)!;
      expect(attackers(play(line), target, 'w'), id).toEqual([]);
      const check = exercise(l, id).solutionSan[0];
      const after = play(`${line} ${check}`);
      expect(after.inCheck(), id).toBe(true);
      expect(attackers(after, target, 'b'), id).toHaveLength(1);
    }
  });

  it('the Advance: every early try of White\'s meets ...e6, and g4 sends the bishop to g6', () => {
    const advance = lesson('lesson-black-caro-kann-advance');
    const fourth = advance.moves[6];
    expect(Object.keys(fourth.alternatives!).sort()).toEqual(['Bd3', 'Nc3', 'c4', 'f4', 'h3']);
    for (const reply of ['c4', 'Nc3', 'f4', 'h3']) expect(fourth.alternatives![reply][0].san, reply).toBe('e6');
    for (const reply of ['Nc3', 'h3']) expect(fourth.alternatives![reply].at(-1)!.san, reply).toBe('Bg6');
  });
});
