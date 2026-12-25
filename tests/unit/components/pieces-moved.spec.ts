import { describe, expect, it } from 'vitest';
import { piecesMoved } from '../../../src/components/Chessboard';
import { RulesEngine } from '../../../src/engine/rules';

type Pieces = Parameters<typeof piecesMoved>[0];
const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

/** The pieces of a position, as the board keeps them. */
function pieces(fen: string): Pieces {
  const out = new Map() as Pieces;
  fen.split(' ')[0].split('/').forEach((row, r) => {
    let file = 0;
    for (const c of row) {
      if (/\d/.test(c)) file += Number(c);
      else out.set(`${'abcdefgh'[file++]}${8 - r}` as never, { type: c.toLowerCase(), color: c === c.toLowerCase() ? 'b' : 'w' } as never);
    }
  });
  return out;
}
const after = (fen: string, san: string) => {
  const rules = new RulesEngine(fen);
  expect(rules.makeMove(san).success).toBe(true);
  return rules.getFen();
};
const glide = (fen: string, san: string) => piecesMoved(pieces(fen), pieces(after(fen, san)));

describe('Which pieces glide', () => {
  it('a move, a capture and castling move the pieces they should', () => {
    expect(glide(START, 'e4')).toEqual([{ from: 'e2', to: 'e4' }]);
    expect(glide('rnbqkbnr/ppp1pppp/8/3p4/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2', 'exd5')).toEqual([{ from: 'e4', to: 'd5' }]);
    expect(glide('4k3/8/8/8/8/8/8/4K2R w K - 0 1', 'O-O')).toEqual(expect.arrayContaining([{ from: 'e1', to: 'g1' }, { from: 'h1', to: 'f1' }]));
  });

  it('a takeback glides home, the same board and another position do not move', () => {
    expect(piecesMoved(pieces(after(START, 'e4')), pieces(START))).toEqual([{ from: 'e4', to: 'e2' }]);
    expect(piecesMoved(pieces(START), pieces(START))).toEqual([]);
    expect(piecesMoved(pieces(START), pieces('8/8/4k3/8/8/4K3/4P3/8 w - - 0 1'))).toEqual([]);
  });
});
