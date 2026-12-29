import { describe, expect, it } from 'vitest';
import { Chess } from 'chess.js';
import { allCurriculumLessons, enumerateDecisions } from '../../../src/curriculum';
import { boardOpenings, nextLine, openingBook, positionIn, type BoardLine } from '../../../src/curriculum/boardOpenings';
import { canonicalFenKey } from '../../../src/services/fenKey';
import { fenAt, newGame, noted, placeBefore, play, turnAt } from '../../../src/services/boardGame';

describe('The openings on the board', () => {
  it('every opening lesson of the repertoire is in exactly one of them', () => {
    const listed = boardOpenings.flatMap((o) => o.lessonIds);
    expect(new Set(listed).size).toBe(listed.length);
    const openings = allCurriculumLessons
      .filter((l) => l.relevance === 'core' && l.initialFen === new Chess().fen())
      .map((l) => l.id)
      // The Caro-Kann main line as White: the lesson against it plays 2.Nc3 instead
      .filter((id) => id !== 'lesson-caro-kann-discipline-drill');
    expect([...listed].sort()).toEqual([...openings].sort());
  });

  it('every line is legal, starts where its opening does, and asks the student something', () => {
    for (const opening of boardOpenings) {
      const { lines, positions } = openingBook(opening);
      expect(lines.length, opening.id).toBeGreaterThan(3);
      expect(new Set(lines.map((l) => l.id)).size, opening.id).toBe(lines.length);
      for (const line of lines) {
        const board = new Chess(line.fen);
        line.moves.forEach((san, k) => {
          const mine = board.turn() === line.color;
          const here = positions.get(canonicalFenKey(board.fen()));
          if (mine && k >= line.start) expect(here?.mine, `${line.id} at ${san}`).toContain(san);
          board.move(san);
        });
        expect(line.cards.length, line.id).toBeGreaterThan(0);
        if (line.fen === new Chess().fen()) expect(line.color, line.id).toBe(opening.color);
      }
      for (const [key, { mine, replies }] of positions) {
        const legal = new Chess(`${key} 0 1`).moves();
        for (const san of [...mine, ...replies.map((r) => r.san)]) expect(legal, key).toContain(san);
      }
    }
  });

  it('the decisions it counts are the lessons\' own review cards', () => {
    const opening = boardOpenings.find((o) => o.id === 'sicilian')!;
    const cards = new Set(
      allCurriculumLessons.filter((l) => opening.lessonIds.includes(l.id)).flatMap((l) => enumerateDecisions(l).map((d) => canonicalFenKey(d.fen)))
    );
    const asked = new Set(openingBook(opening).lines.filter((l) => !l.id.includes('#')).flatMap((l) => l.cards));
    for (const card of asked) expect(cards.has(card), card).toBe(true);
    // Only the first move, which is on the board already, is not asked
    expect([...cards].filter((c) => !asked.has(c))).toEqual([canonicalFenKey('rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1')]);
  });
});

describe('One opening runs on into another', () => {
  const after = (moves: string) => {
    const c = new Chess();
    for (const san of moves.split(' ')) c.move(san);
    return c.fen();
  };
  const book = (id: string) => openingBook(boardOpenings.find((o) => o.id === id)!);

  it('a Sicilian that has become a French Advance is known to the Sicilian book, with the French lessons\' answers', () => {
    const chain = after('e4 c5 Nf3 e6 c3 d5 e5 Nc6 d4');
    expect(book('vs-sicilian').positions.has(canonicalFenKey(chain))).toBe(false);
    expect(positionIn(book('vs-sicilian'), chain)!.replies.map((r) => r.san)).toEqual(expect.arrayContaining(['Qb6', 'cxd4', 'Bd7']));
    const queen = positionIn(book('vs-sicilian'), after('e4 c5 Nf3 e6 c3 d5 e5 Nc6 d4 Qb6'))!;
    expect([queen.mine[0], queen.lessonId]).toEqual(['a3', 'lesson-white-vs-french']);
  });

  it('1...Nc6 runs on into the Italian and 1.c4 into the Slav; an opening\'s own answer comes first, and the sides stay apart', () => {
    expect(positionIn(book('vs-nimzowitsch'), after('e4 Nc6 Nf3 e5 Bc4 h6'))!.mine[0]).toBe('O-O');
    expect(positionIn(book('flank'), after('c4 c6 Nc3 d5 d4 Nf6 Nf3'))!.mine[0]).toBe('dxc4');
    // Black has two defences to 1.e4: each opening gives its own
    expect(positionIn(book('caro'), after('e4'))!.mine[0]).toBe('c6');
    expect(positionIn(book('sicilian'), after('e4'))!.mine[0]).toBe('c5');
    // A position of White's openings is unknown to Black's, and a book without a side (a position of a real game) stays alone
    expect(positionIn(book('caro'), after('e4 e6 d4 d5'))).toBeUndefined();
    expect(positionIn({ lines: [], positions: new Map() }, after('e4'))).toBeUndefined();
  });
});

describe('Which line comes next', () => {
  const line = (id: string, reach: number, cards: string[]): BoardLine => ({ id, reach, cards, lessonId: '', color: 'w', fen: '', moves: [], start: 0 });
  const lines = [line('common', 0.5, ['a', 'b']), line('rare', 0.1, ['c', 'd', 'e']), line('usual', 0.3, ['a', 'f'])];

  it('the one met most with the most to learn, each once before any comes back', () => {
    const seen = new Set<string>();
    const order = lines.map(() => {
      const next = nextLine(lines, () => 1, seen)!;
      seen.add(next.id);
      return next.id;
    });
    expect(order).toEqual(['common', 'usual', 'rare']);
    expect(nextLine(lines, () => 1, seen)!.id).toBe('common');
  });

  it('where no reply is counted, the lesson\'s own line weighs twice a side line, so a visit starts with a main line', () => {
    // After 2.Nf3 Nc6 3.c3 none of Black's five replies has a count: 3...Nf6, the lesson's line, gets two parts of six
    const sicilian = openingBook(boardOpenings.find((o) => o.id === 'vs-sicilian')!);
    const from = (moves: string) => sicilian.lines.filter((l) => l.moves.join(' ').startsWith(moves)).reduce((sum, l) => sum + l.reach, 0);
    expect(from('e4 c5 Nf3 Nc6 c3 Nf6 ') / from('e4 c5 Nf3 Nc6 c3 ')).toBeCloseTo(2 / 6, 5);
    expect(from('e4 c5 Nf3 Nc6 c3 d5 ') / from('e4 c5 Nf3 Nc6 c3 ')).toBeCloseTo(1 / 6, 5);
    // Counted replies keep their counts: 2...Nc6 11, 2...e6 4
    expect(from('e4 c5 Nf3 Nc6 ') / from('e4 c5 Nf3 e6 ')).toBeCloseTo(11 / 4, 5);
    const first = nextLine(sicilian.lines, () => 1, new Set())!;
    const main = allCurriculumLessons.find((l) => l.id === first.lessonId)!.moves.map((m) => m.san);
    expect(first.moves).toEqual(main);
  });

  it('known lines wait for the ones with something new or due', () => {
    expect(nextLine(lines, (c) => (['a', 'b', 'f'].includes(c) ? 0 : 1), new Set())!.id).toBe('rare');
    expect(nextLine([], () => 1, new Set())).toBeUndefined();
  });
});

describe('The game on the board', () => {
  const start = new Chess().fen();
  const after = (moves: string) => moves.split(' ').reduce((g, san) => play(g, san, 'w')!, newGame(start));

  it('plays, steps back to the student\'s move and forward again without losing the rest', () => {
    const g = after('e4 e5 Nf3 Nc6');
    expect([g.at, turnAt(g), placeBefore(g, 'w')]).toEqual([4, 'w', 2]);
    const back = { ...g, at: 2 };
    expect(play(back, { from: 'g1', to: 'f3' }, 'w')).toEqual({ ...g, at: 3 });
    // Another move there starts afresh
    const other = play(back, 'Bc4', 'w')!;
    expect(other.moves.map((m) => m.san)).toEqual(['e4', 'e5', 'Bc4']);
    expect(placeBefore({ ...g, at: 0 }, 'w')).toBeNull();
    expect(placeBefore({ ...g, at: 1 }, 'b')).toBeNull();
  });

  it('refuses an illegal move, and keeps what is said about a move', () => {
    const g = after('e4 d5 exd5');
    expect(play(g, 'Ke7', 'w')).toBeNull();
    expect(g.moves[2]).toMatchObject({ san: 'exd5', from: 'e4', to: 'd5', captured: true, mine: true });
    expect(noted(g, 2, { mark: 'best' }).moves[2].mark).toBe('best');
    expect(fenAt(g, 0)).toBe(start);
  });
});
