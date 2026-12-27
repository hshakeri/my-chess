import { describe, it, expect } from 'vitest';
import { Chess, type Square } from 'chess.js';
import { allCurriculumLessons, enumerateDecisions, positionKey } from '../../../src/curriculum';
import { italianVsH6Lesson, philidorForWhiteLesson } from '../../../src/curriculum/italianPlan';
import { evansGambitDestruction, twoKnightsD4Lesson } from '../../../src/curriculum/openings';
import { legalsMate } from '../../../src/curriculum/traps';
import { patternPath } from '../../../src/curriculum/patternPath';
import type { CurriculumMove } from '../../../src/types/curriculum';
import { gamesAt, movesAfter, points, yearGames } from '../../fixtures/yearOpenings';

/**
 * The shared plan against 1...e5 (castle, d4, e5): every count the four lessons state comes from
 * hoot65's games of the last year, and every chess fact is replayed here.
 */

const play = (line: string) => {
  const c = new Chess();
  for (const san of line.split(' ')) c.move(san);
  return c;
};
const attackers = (c: Chess, square: string, color: 'w' | 'b') => c.attackers(square as Square, color).sort();
const VALUE = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 } as const;
const balance = (c: Chess) => c.board().flat().reduce((n, p) => n + (p ? (p.color === 'w' ? 1 : -1) * VALUE[p.type] : 0), 0);
const score = (line: string) => [gamesAt('w', line).length, points(gamesAt('w', line))];
/** Games and points of the games in which hoot65 answered `line` with `move`. */
const scoreOf = (line: string, move: string) => {
  const list = gamesAt('w', line).filter((g) => g.next === move);
  return [list.length, points(list)];
};

const ITALIAN = 'e4 e5 Nf3 Nc6 Bc4';
const H6 = `${ITALIAN} h6`;
const E5 = `${H6} O-O Nf6 d4 exd4 e5`;
const NG4 = `${E5} Ng4 Re1`;
const TWO = `${ITALIAN} Nf6 d4 exd4 O-O`;
const PHIL = 'e4 e5 Nf3 d6';
const B3 = `${PHIL} Bc4 Bg4 h3 Bxf3 Qxf3 Nf6 Qb3`;
const planLessons = [italianVsH6Lesson, twoKnightsD4Lesson, philidorForWhiteLesson, evansGambitDestruction];

describe('One plan against 1...e5: the counts', () => {
  it('every branch weight is the number of last year\'s games that reached the position after the reply', () => {
    expect(yearGames).toBe(544);
    let checked = 0;
    for (const lesson of planLessons) {
      const walk = (moves: CurriculumMove[], before: string[]) => {
        const path = [...before];
        for (const move of moves) {
          for (const [reply, continuation] of Object.entries(move.alternatives ?? {})) {
            const line = [...path, reply].join(' ');
            expect(continuation[0].frequency ?? 0, `${lesson.id}: ${line}`).toBe(gamesAt('w', line).length);
            checked++;
            walk(continuation, [...path, reply]);
          }
          path.push(move.san);
          // From the reply that makes the lesson's opening: 2...d6, or Black's third move
          if (!move.isUserMove && path.length >= (lesson === philidorForWhiteLesson ? 4 : 6)) {
            expect(move.frequency ?? 0, `${lesson.id}: ${path.join(' ')}`).toBe(gamesAt('w', path.join(' ')).length);
            checked++;
          }
        }
      };
      walk(lesson.moves, []);
    }
    expect(checked).toBeGreaterThan(80);
  });

  it('against 3...h6: 26 games, 12 points, castling every time, 7.Re1 five times for one point', () => {
    expect(score(H6)).toEqual([26, 12]);
    expect(movesAfter('w', H6)).toEqual({ 'O-O': 26 });
    expect([scoreOf(`${H6} O-O Nf6`, 'Re1'), scoreOf(`${H6} O-O Nf6`, 'd4')]).toEqual([[7, 2], [15, 7]]);
    expect(movesAfter('w', `${H6} O-O Nf6 d4 exd4`)).toEqual({ e5: 9, Re1: 3 });
    expect([score(`${E5} Ng4`), movesAfter('w', `${E5} Ng4`)]).toEqual([[5, 1], { Re1: 5 }]);
    // Your eighth move after each reply: 8.Nxd4 three times, 8.exd6+ once, 8.Re4 in all three with ...Bc5
    for (const reply of ['Be7', 'd6', 'h5']) expect(movesAfter('w', `${NG4} ${reply}`), reply).toEqual({ Nxd4: 1 });
    expect(movesAfter('w', `${NG4} d5`)).toEqual({ 'exd6+': 1 });
    expect(scoreOf(`${NG4} Bc5`, 'Re4')).toEqual([3, 1]);
    expect(movesAfter('w', `${H6} O-O Bc5`)).toEqual({ Re1: 4, d4: 1 });
    expect(movesAfter('w', `${E5} Nh7`)).toEqual({ Nxd4: 1, Re1: 1 });
    expect(scoreOf(`${E5} d5`, 'exd6')).toEqual([1, 0]);
    expect(movesAfter('w', `${E5} Nd5`)).toEqual({ Bxd5: 1 });
    expect(movesAfter('w', `${H6} O-O Nf6 d4 Nxe4`)).toEqual({ Re1: 1 });
  });

  it('against 3...Nf6: the most common reply, 20 points in 31, and three moves repeated', () => {
    const replies = movesAfter('w', ITALIAN);
    expect(Math.max(...Object.values(replies))).toBe(replies.Nf6);
    expect([score(`${ITALIAN} Nf6`), scoreOf(`${ITALIAN} Nf6`, 'd4'), scoreOf(`${ITALIAN} Nf6`, 'O-O')[0]]).toEqual([[31, 20], [26, 17.5], 5]);
    expect(movesAfter('w', `${ITALIAN} Nf6 d4 exd4`)).toEqual({ 'O-O': 12, e5: 6 });
    expect(movesAfter('w', `${TWO} Bc5`)).toEqual({ e5: 6, b4: 3, Re1: 1 });
    expect(scoreOf(`${TWO} Bc5 e5 Ng4`, 'Bg5')).toEqual([4, 1]);
    expect(movesAfter('w', `${TWO} Nxe4 Re1 d5`)).toEqual({ Nxd4: 3 });
    expect(movesAfter('w', `${TWO} d6`)).toEqual({ Re1: 2 });
    expect(movesAfter('w', `${ITALIAN} Nf6 d4 d5`)).toEqual({ exd5: 3 });
    expect(scoreOf(`${ITALIAN} Nf6 d4 Bd6`, 'Bxf7+')).toEqual([1, 1]);
  });

  it('against 2...d6: 25 games, 15 points, and 6.Qb3 missed both times', () => {
    expect([score(PHIL), scoreOf(PHIL, 'Bc4')[0]]).toEqual([[25, 15], 24]);
    expect(movesAfter('w', `${PHIL} Bc4`)).toMatchObject({ Bg4: 10, h6: 8, Be7: 2, Nf6: 1 });
    expect(movesAfter('w', `${PHIL} Bc4 Bg4`)).toEqual({ 'O-O': 5, h3: 4, c3: 1 });
    expect(movesAfter('w', `${PHIL} Bc4 Bg4 h3 Bxf3 Qxf3 Nf6`)).toEqual({ g4: 1, d3: 1 });
    expect(scoreOf(`${PHIL} Bc4 Bg4 h3 Bh5`, 'g4')).toEqual([1, 1]);
    expect(movesAfter('w', `${PHIL} Bc4 Bg4 h3 Nf6`)).toEqual({ hxg4: 1 });
    expect(movesAfter('w', `${PHIL} Bc4 Bg4 O-O Bxf3 Qxf3 Nf6`)).toEqual({ Re1: 1 });
    expect(movesAfter('w', `${PHIL} Bc4 h6`)).toEqual({ 'O-O': 7, d4: 1 });
    expect(movesAfter('w', `${PHIL} Bc4 h6 O-O Nf6`)).toEqual({ Re1: 2, d4: 1, Nc3: 1 });
    expect(movesAfter('w', `${PHIL} Bc4 h6 O-O Nf6 d4 exd4`)).toEqual({ Qxd4: 1 });
    expect(movesAfter('w', `${PHIL} Bc4 Be7`)).toEqual({ 'O-O': 2 });
  });

  it('the Evans: 9 points in 12 with 4.b4 against 1 in 6 with 4.O-O, and 8.Bxf7+ six times for five points', () => {
    const pre = `${ITALIAN} Bc5`;
    expect([scoreOf(pre, 'b4'), scoreOf(pre, 'O-O')]).toEqual([[12, 9], [6, 1]]);
    const c3 = `${pre} b4 Bxb4 c3 Bc5 d4 exd4 O-O dxc3`;
    expect([movesAfter('w', c3), score(c3)]).toEqual([{ 'Bxf7+': 6 }, [6, 5]]);
    expect(movesAfter('w', `${c3} Bxf7+ Kxf7`)).toEqual({ 'Qd5+': 5 });
    // The one loss of the six is the game with 10.Ng5
    expect(scoreOf(`${c3} Bxf7+ Kxf7 Qd5+ Kf8`, 'Ng5')).toEqual([1, 0]);
    expect(movesAfter('w', `${c3} Bxf7+ Kxf7 Qd5+ Ke8`)).toEqual({ 'Qh5+': 4 });
    // 5.Qf3 against the Blackburne-Shilling knight: four games, four losses
    expect(scoreOf(`${ITALIAN} Nd4 Nxd4 exd4`, 'Qf3')).toEqual([4, 0]);
  });
});

describe('One plan against 1...e5: one answer for one position', () => {
  it('no two core lessons teach a different move in the same position', () => {
    // White's old drill against the Caro-Kann keeps its own second move. The pair in the Exchange was settled on
    // 2026-12-27 with 4...Bf5 (caro-plan.spec.ts allows no difference among the Black lessons).
    // Against 1.e4 there are two defences since 2026-12-26: the card accepts 1...c5 and 1...c6
    const known = ['e4 c6: lesson-caro-kann-discipline-drill'];
    const taught = new Map<string, { san: string; lesson: string }>();
    let shared = 0;
    for (const lesson of allCurriculumLessons.filter((l) => l.relevance !== 'outside-repertoire')) {
      for (const d of enumerateDecisions(lesson)) {
        const key = positionKey(d.fen);
        const first = taught.get(key);
        const twoDefences = d.path.join(' ') === 'e4' && ['c5', 'c6'].includes(d.acceptedSan[0]);
        if (first && first.lesson !== lesson.id && !twoDefences && !known.includes(`${d.path.join(' ')}: ${lesson.id}`)) {
          shared++;
          expect(d.acceptedSan.includes(first.san), `${d.path.join(' ')}: ${first.lesson} plays ${first.san}, ${lesson.id} plays ${d.acceptedSan.join('/')}`).toBe(true);
        }
        if (!first) taught.set(key, { san: d.acceptedSan[0], lesson: lesson.id });
      }
    }
    expect(shared).toBeGreaterThan(10);
  });

  it('castle, d4 and e5 stand on the board in all three lessons of the plan, against a king on e8', () => {
    for (const line of [E5, `${TWO} Bc5 e5`, `${PHIL} Bc4 h6 O-O Nf6 d4 exd4 e5`]) {
      const c = play(line);
      expect(c.get('g1')).toMatchObject({ type: 'k', color: 'w' });
      expect(c.get('e8')).toMatchObject({ type: 'k', color: 'b' });
      expect(c.get('f6')).toMatchObject({ type: 'n', color: 'b' });
      expect(attackers(c, 'f6', 'w')).toEqual(['e5']);
    }
  });

  it('the group comes first among the openings, and the headers give no answer away', () => {
    const group = patternPath.find((g) => g.id === 'pattern-castle-d4-e5')!;
    expect(group.lessonIds).toEqual(planLessons.map((l) => l.id));
    expect(patternPath.indexOf(group)).toBe(patternPath.findIndex((g) => g.id === 'pattern-does-your-move-allow-mate') + 1);
    for (const lesson of [italianVsH6Lesson, twoKnightsD4Lesson, philidorForWhiteLesson]) {
      for (const header of [lesson.title, lesson.subtitle ?? '']) expect(header, lesson.id).not.toMatch(/O-O|castle|\bd4\b|\be5\b|\bh3\b|\d\.[A-Za-z]|Qb3|Bxf7/i);
    }
  });
});

describe('Against 3...h6: the knight on g4', () => {
  it('with the pawn on h6, 8.h3 leaves the knight no square that is not covered', () => {
    for (const reply of ['Bc5', 'Be7']) {
      const c = play(`${NG4} ${reply} h3`);
      expect(attackers(c, 'g4', 'w')).toContain('h3');
      expect(c.get('h6')).toMatchObject({ type: 'p', color: 'b' });
      const targets = c.moves({ square: 'g4' as Square, verbose: true }).map((m) => m.to);
      expect(targets.length).toBeGreaterThan(0);
      expect(targets).not.toContain('h6');
      for (const to of targets) {
        const after = new Chess(c.fen());
        after.move({ from: 'g4', to });
        expect(after.moves({ verbose: true }).some((m) => m.to === to && m.captured === 'n'), `${reply}: ...N${to}`).toBe(true);
      }
    }
    // Without ...h6 (the Two Knights) the same knight can go back to h6
    expect(play(`${TWO} Bc5 e5 Ng4 Bf4 O-O h3`).moves({ square: 'g4' as Square })).toContain('Nh6');
  });

  it('8...Ngxe5 costs a knight for two pawns, with check on the open file when the bishop left e7 free', () => {
    const c = play(`${NG4} Bc5 h3 Ngxe5 Nxe5 Nxe5 Rxe5+`);
    expect(c.inCheck()).toBe(true);
    expect(balance(c)).toBe(1);
    expect(balance(play(`${NG4} Be7 h3 Ngxe5 Nxe5 Nxe5 Rxe5`))).toBe(1);
    expect(balance(play(`${NG4} Be7 h3 Nxf2 Kxf2`))).toBe(1);
  });

  it('a d-pawn that has just moved is taken with check, and 8.h3? instead leaves the knight guarded', () => {
    for (const reply of ['d6', 'd5']) expect(play(`${NG4} ${reply} exd6+`).inCheck(), reply).toBe(true);
    expect(positionKey(play(`${NG4} d6 exd6+`).fen())).toBe(positionKey(play(`${NG4} d5 exd6+`).fen()));
    expect(attackers(play(`${NG4} d6 h3 Ngxe5`), 'e5', 'b')).toContain('d6');
    const blocked = play(`${NG4} d5 exd6+ Be6 Bxe6 fxe6 Rxe6+`);
    expect(blocked.inCheck()).toBe(true);
  });

  it('the other tricks: ...d3+ opens the c5 bishop, 8.Nxd4 loses the queen there, and 9.cxd3 Nxf2 hits it', () => {
    expect(play(`${NG4} Bc5 h3 Nxf2 Kxf2 d3+`).inCheck()).toBe(true);
    expect(play(`${NG4} Bc5 h3 Nxf2 Kxf2 d3+`).attackers('f2', 'b')).toEqual(['c5']);
    const lost = play(`${NG4} Bc5 Nxd4 Bxd4 Qxd4`);
    expect(lost.move('Nxd4').captured).toBe('q');
    expect(attackers(play(`${NG4} Bc5 h3 d3 cxd3 Nxf2`), 'd1', 'b')).toEqual(['f2']);
    expect(attackers(play(`${NG4} h5 Nxd4 Bc5`), 'd4', 'b')).toEqual(['c5', 'c6']);
  });

  it('if Black does not take on d4: 8.Bxf7+ wins the queen or a pawn, but not while a knight stands on c6', () => {
    const base = `${H6} O-O Nf6 d4 d6 dxe5`;
    const c = play(`${base} Nxe5 Nxe5 dxe5`);
    expect(attackers(c, 'd8', 'b')).toEqual(['e8']);
    expect(attackers(c, 'd8', 'w')).toEqual(['d1']);
    expect(play(`${base} Nxe5 Nxe5 dxe5 Bxf7+ Kxf7`).move('Qxd8').captured).toBe('q');
    expect(attackers(play(`${base} Nxe5 Nxe5 dxe5 Bxf7+ Kxf7 Qxd8`), 'd8', 'b')).toEqual([]);
    expect(balance(play(`${base} Nxe5 Nxe5 dxe5 Bxf7+ Ke7 Qxd8+ Kxd8`))).toBe(1);
    // 6...dxe5 keeps the knight on c6: it takes the queen back
    expect(play(`${base} dxe5 Bxf7+ Kxf7 Qxd8`).move('Nxd8').captured).toBe('q');
    expect(balance(play(`${base} dxe5 Qxd8+ Kxd8 Bxf7`))).toBe(1);
    expect(balance(play(`${base} dxe5 Qxd8+ Nxd8 Nxe5`))).toBe(1);
  });

  it('6...Nh7, 6...d5, 6...Nd5 and 6...Ne4', () => {
    const pinned = play(`${E5} Nh7 Nxd4 Nxe5 Re1`);
    expect(pinned.moves({ square: 'e5' as Square })).toEqual([]);
    expect(pinned.attackers('e5', 'w')).toEqual(['e1']);
    expect(play(`${E5} d5 Bb5`).moves({ square: 'c6' as Square })).toEqual([]);
    // The c6 knight was the only piece that guarded d4
    expect(attackers(play(`${E5} d5 Bb5 Nd7`), 'd4', 'b')).toEqual(['c6']);
    expect(attackers(play(`${E5} d5 Bb5 Nd7 Bxc6 bxc6`), 'd4', 'b')).toEqual([]);
    expect(attackers(play(`${E5} d5 Bb5 Nd7 Bxc6 bxc6 Nxd4`), 'c6', 'w')).toEqual(['d4']);
    expect(attackers(play(`${E5} d5 Bb5 Ne4 Nxd4`), 'c6', 'w')).toEqual(['b5', 'd4']);
    // The h6 pawn guards g5, which it does not in the Two Knights
    expect(attackers(play(`${E5} d5`), 'g5', 'b')).toContain('h6');
    expect(attackers(play(`${TWO} Bc5 e5 d5`), 'g5', 'b')).toEqual([]);
    expect(attackers(play(`${E5} Nd5`), 'd5', 'b')).toEqual([]);
    expect(attackers(play(`${E5} Ne4 Re1`), 'e4', 'w')).toEqual(['e1']);
    const ep = play(`${E5} Ne4 Re1 d5 exd6`);
    expect(ep.moves({ square: 'e4' as Square })).toEqual([]);
  });

  it('4...Bc5 and 4...Qf6', () => {
    expect(attackers(play(`${H6} O-O Bc5 c3 Nf6 d4`), 'c5', 'w')).toEqual(['d4']);
    const centre = play(`${H6} O-O Bc5 c3 Nf6 d4 exd4 cxd4`);
    expect([centre.get('d4')?.type, centre.get('e4')?.type]).toEqual(['p', 'p']);
    const d5 = play(`${H6} O-O Qf6 Nc3 a6 Nd5`);
    for (const sq of ['f6', 'c7']) expect(attackers(d5, sq, 'w')).toContain('d5');
  });
});

describe('The Two Knights without ...h6', () => {
  it('7.Bf4 guards e5; 7.Bg5 Be7 trades the bishops and leaves it bare; 7.Re1 d3 opens the diagonal to f2', () => {
    expect(attackers(play(`${TWO} Bc5 e5 Ng4`), 'e5', 'b')).toEqual(['c6', 'g4']);
    expect(attackers(play(`${TWO} Bc5 e5 Ng4 Bf4`), 'e5', 'w')).toEqual(['f3', 'f4']);
    expect(attackers(play(`${TWO} Bc5 e5 Ng4 Bg5 Be7 Bxe7 Qxe7`), 'e5', 'b')).toEqual(['c6', 'e7', 'g4']);
    expect(attackers(play(`${TWO} Bc5 e5 Ng4 Bg5 Be7 Bxe7 Qxe7`), 'e5', 'w')).toEqual(['f3']);
    expect(attackers(play(`${TWO} Bc5 e5 Ng4 Re1`), 'f2', 'b')).toEqual(['g4']);
    expect(attackers(play(`${TWO} Bc5 e5 Ng4 Re1 d3`), 'f2', 'b')).toEqual(['c5', 'g4']);
    expect(play(`${TWO} Bc5 e5 Ng4 Bf4 d6 exd6 Bxd6 Re1+`).inCheck()).toBe(true);
    expect(play(`${TWO} Bc5 e5 Ng4 h3`).move('Ngxe5').captured).toBe('p');
  });

  it('the fourth moves: 4...Bb4+ 5.c3 hits the bishop, 4.Nc3 Nxe4 wins the piece back, 5.Nxd4 loses e4', () => {
    expect(attackers(play(`${ITALIAN} Nf6 d4 Bb4+ c3`), 'b4', 'w')).toEqual(['c3']);
    expect(attackers(play(`${ITALIAN} Nf6 Nc3 Nxe4 Nxe4 d5`), 'd5', 'b')).toEqual(['d8']);
    for (const sq of ['c4', 'e4']) expect(attackers(play(`${ITALIAN} Nf6 Nc3 Nxe4 Nxe4 d5`), sq, 'b')).toEqual(['d5']);
    expect(play(`${ITALIAN} Nf6 d4 exd4 Nxd4`).move('Nxe4').captured).toBe('p');
    expect(balance(play(`${ITALIAN} Nf6 d4 Bd6 Bxf7+ Kxf7`))).toBe(-2);
  });
});

describe('Against 2...d6', () => {
  it('the queen on b3 hits b7 and f7, and Black\'s natural replies hold only one of them', () => {
    const c = play(B3);
    expect(attackers(c, 'b7', 'w')).toEqual(['b3']);
    expect(attackers(c, 'b7', 'b')).toEqual([]);
    expect(attackers(c, 'f7', 'w')).toEqual(['c4']);
    expect(play(`${B3} Nc6 Bxf7+`).moves().sort()).toEqual(['Kd7', 'Ke7']);
    for (const king of ['Ke7', 'Kd7']) {
      expect(play(`${B3} Nc6 Bxf7+ ${king} Qe6#`).isCheckmate(), king).toBe(true);
    }
    expect(play(`${B3} Nxe4 Bxf7+ Ke7 Qe6#`).isCheckmate()).toBe(true);
    for (const guard of ['Qd7', 'Qe7']) {
      expect(attackers(play(`${B3} ${guard}`), 'f7', 'b')).toContain(guard === 'Qd7' ? 'd7' : 'e7');
      expect(attackers(play(`${B3} ${guard} Qxb7`), 'a8', 'w')).toEqual(['b7']);
    }
    expect(play(`${B3} b6 Bxf7+ Kd7`).fen().split(' ')[2]).not.toMatch(/[kq]/);
    // 7...Qc6 8.Bb5 pins the queen, and taking the bishop costs it
    const pin = play(`${B3} Qd7 Qxb7 Qc6 Bb5`);
    expect(pin.moves({ square: 'c6' as Square, verbose: true }).every((m) => ['b5', 'd7'].includes(m.to))).toBe(true);
    expect(play(`${B3} Qd7 Qxb7 Qc6 Bb5 Qxb5`).move('Qxb5+').captured).toBe('q');
    for (const sq of ['f7', 'b7']) expect(attackers(play(`${B3} d5 Bxd5`), sq, 'w').length, sq).toBeGreaterThan(0);
  });

  it('5.Qxf3 threatens mate on f7, and 5...Qf6 leaves b7 to the queen all the same', () => {
    const c = play(`${PHIL} Bc4 Bg4 h3 Bxf3 Qxf3 a6`);
    expect(c.move('Qxf7#').san).toBe('Qxf7#');
    expect(attackers(play(`${PHIL} Bc4 Bg4 h3 Bxf3 Qxf3 Qf6 Qb3`), 'b7', 'b')).toEqual([]);
    expect(attackers(play(`${PHIL} Bc4 Bg4 h3 Bxf3 Qxf3 Qd7`), 'f7', 'b')).toEqual(['d7', 'e8']);
  });

  it('4...Bh5 5.Nc3: the knight on f3 moves anyway, unless Black\'s knight guards d5', () => {
    const base = `${PHIL} Bc4 Bg4 h3 Bh5`;
    expect(play(`${base} Nc3 Nc6 Nxe5 Bxd1 Bxf7+`).moves()).toEqual(['Ke7']);
    expect(play(`${base} Nc3 Nc6 Nxe5 Bxd1 Bxf7+ Ke7 Nd5#`).isCheckmate()).toBe(true);
    expect(play(`${base} Nxe5 Bxd1 Bxf7+ Ke7`).moves().some((m) => m.endsWith('#'))).toBe(false);
    expect(attackers(play(`${base} Nc3 Nf6`), 'd5', 'b')).toEqual(['f6']);
    const fork = play(`${base} Nc3 Nc6 Nxe5 Nxe5 Qxh5 Nxc4 Qb5+`);
    expect(fork.inCheck()).toBe(true);
    expect(attackers(fork, 'c4', 'w')).toEqual(['b5']);
    expect(balance(play(`${base} Nc3 Nc6 Nxe5 Nxe5 Qxh5 Nxc4 Qb5+ c6 Qxc4`))).toBe(1);
  });

  it('4.Bxf7+? and 4.Nxe5?? against the pin', () => {
    const check = play(`${PHIL} Bc4 Bg4 Bxf7+ Kxf7 Ng5+`);
    expect(attackers(check, 'g4', 'w')).toEqual(['d1']);
    check.move('Qxg5');
    expect(attackers(check, 'g4', 'b')).toEqual(['g5']);
    expect(play(`${PHIL} Bc4 Bg4 Nxe5`).move('Bxd1').captured).toBe('q');
    expect(attackers(play(`${PHIL} Bc4 Bg4 h3 Nf6`), 'g4', 'b')).toEqual(['f6']);
    expect(balance(play(`${PHIL} Bc4 Bg4 h3 Nf6 hxg4 Nxg4`))).toBe(2);
  });

  it('3...h6: after 7.Nxe5 knight and bishop hit f7, 8.Nxf7 forks, and 5.Bb5+ comes with the knight still attacked', () => {
    const base = `${PHIL} Bc4 h6 O-O Nf6 d4 exd4`;
    expect(attackers(play(`${base} e5 dxe5 Nxe5`), 'f7', 'w')).toEqual(['c4', 'e5']);
    for (const reply of ['Be7', 'Bd6']) {
      const fork = play(`${base} e5 dxe5 Nxe5 ${reply} Nxf7`);
      for (const sq of ['d8', 'h8']) expect(attackers(fork, sq, 'w'), reply).toContain('f7');
      expect(attackers(fork, 'f7', 'w')).toEqual(['c4']);
    }
    expect(play(`${base} e5 dxe5 Nxe5 Be6 Bxe6 fxe6 Qd3 a6`).moves()).toContain('Qg6+');
    const check = play(`${base} e5 d5 Bb5+`);
    expect(check.inCheck()).toBe(true);
    expect(attackers(check, 'f6', 'w')).toEqual(['e5']);
    expect(attackers(play(`${base} Qxd4 Nc6`), 'd4', 'b')).toEqual(['c6']);
  });

  it('Legal\'s mate starts at the sacrifice, so it never shares the decision after 3...Bg4', () => {
    expect(legalsMate.startPly).toBe(8);
    expect(enumerateDecisions(legalsMate)[0].acceptedSan).toEqual(['Nxe5']);
  });
});

describe('The Evans with 8.Bxf7+', () => {
  const c3 = `${ITALIAN} Bc5 b4 Bxb4 c3 Bc5 d4 exd4 O-O dxc3`;
  it('nothing defends the c5 bishop, and each queen check attacks it', () => {
    expect(attackers(play(c3), 'c5', 'b')).toEqual([]);
    for (const line of [`${c3} Bxf7+ Kxf7 Qd5+`, `${c3} Bxf7+ Kxf7 Qd5+ Ke8 Qh5+`]) {
      const c = play(line);
      expect(c.inCheck()).toBe(true);
      expect(attackers(c, 'c5', 'w')).toEqual([line.slice(-3, -1)]);
    }
    for (const line of [`${c3} Bxf7+ Kxf7 Qd5+ Kf8 Qxc5+`, `${c3} Bxf7+ Kxf7 Qd5+ Ke8 Qh5+ Kf8 Qxc5+`, `${c3} Bxf7+ Kf8 Nxc3 Kxf7 Qd5+`]) {
      expect(play(line).inCheck()).toBe(true);
    }
    const end = play(`${c3} Bxf7+ Kxf7 Qd5+ Ke8 Qh5+ g6 Qxc5 d6 Qxc3`);
    expect(attackers(end, 'h8', 'w')).toEqual(['c3']);
    expect(balance(end)).toBe(-1);
    expect(end.fen().split(' ')[2]).toBe('-');
    // 4...d6 leaves the bishop to the b-pawn
    expect(play(`${ITALIAN} Bc5 b4 d6`).move('bxc5').captured).toBe('b');
  });
});

describe('The new exercises', () => {
  it('sit on the positions their comments name', () => {
    const lines: Record<string, string> = {
      'ex-italian-h6-trapped-knight': `${NG4} Be7`,
      'ex-italian-h6-d-pawn-moved': `${NG4} d6`,
      'ex-italian-h6-queen-and-king': `${H6} O-O Nf6 d4 d6 dxe5 Nxe5 Nxe5 dxe5`,
      'ex-philidor-qb3-castled': `${PHIL} Bc4 Bg4 O-O Bxf3 Qxf3 Nf6`,
      'ex-philidor-h6-fork': `${PHIL} Bc4 h6 O-O Nf6 d4 exd4 e5 dxe5 Nxe5 Bd6`,
      'ex-italian-h6-bishop': `${H6} O-O Nf6 d4 Bc5`,
    };
    const exercises = planLessons.flatMap((l) => l.exercises);
    for (const [id, line] of Object.entries(lines)) expect(exercises.find((e) => e.id === id)?.fen, id).toBe(play(line).fen());
    // The games the comments name
    expect(gamesAt('w', `${NG4} Be7`).map((g) => g.day)).toEqual(['2026-12-06']);
    expect(gamesAt('w', `${NG4} d6`).map((g) => g.day)).toEqual(['2026-11-26']);
    expect(gamesAt('w', `${PHIL} Bc4 Bg4 O-O Bxf3 Qxf3 Nf6`).map((g) => g.day)).toEqual(['2026-02-15']);
    expect(play(lines['ex-italian-h6-bishop']).attackers('c5', 'b')).toEqual([]);
  });
});
