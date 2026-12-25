import { spawn, type ChildProcess } from 'node:child_process';
import { copyFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { Chess } from 'chess.js';
import { mineGame, mistakeAt } from '../../../src/analytics/mineGame';
import { MATE, Stockfish, type ScoredMove, type UciPort } from '../../../src/engine/stockfish';

/** A game's positions and moves from a list of moves. */
function game(moves: string) {
  const chess = new Chess();
  const fens = [chess.fen()];
  const sans = moves.split(' ').map((m) => {
    const san = chess.move(m).san;
    fens.push(chess.fen());
    return san;
  });
  return { fens, sans };
}
/** Scores for every legal move of a position: the ones given, and `rest` for the others. */
const scores = (fen: string, given: Record<string, number>, rest: number): ScoredMove[] =>
  new Chess(fen)
    .moves()
    .map((san) => ({ san, score: given[san] ?? rest, line: [san] }))
    .sort((a, b) => b.score - a.score);

describe('mistakeAt: what kind of mistake a move was', () => {
  // 3...Nf6 allows 4.Qxf7#
  const scholar = game('e4 e5 Bc4 Nc6 Qh5 Nf6 Qxf7#');

  it('a move that allows mate in one: every answer stops it, and the mate of the game is the punishment', () => {
    const found = mistakeAt(scholar.fens, scholar.sans, 5, scores(scholar.fens[5], { g6: 30, Qe7: 10, Qf6: -60, Nh6: -90, Nf6: -MATE + 1 }, -900));
    expect(found).toMatchObject({ kind: 'mate', played: 'Nf6', refutation: 'Qxf7#', refutationPlayed: true, target: 'f7', lastSan: 'Qh5' });
    expect(found!.accepted).toEqual(['g6', 'Qe7', 'Qf6', 'Nh6']);
  });

  it('a game that was lost already, still won easily, or barely changed gives nothing', () => {
    const at = (best: number, played: number) => mistakeAt(scholar.fens, scholar.sans, 5, scores(scholar.fens[5], { g6: best, Nf6: played }, played - 1));
    expect(at(-300, -MATE + 1)).toBeNull();
    expect(at(900, 400)).toBeNull();
    expect(at(30, -100)).toBeNull();
  });

  // 2...Qg5 puts the queen where the knight takes it
  const queen = game('e4 e5 Nf3 Qg5 Nxg5');
  it('a piece moved to where it can be taken, when nothing was in danger before', () => {
    const found = mistakeAt(queen.fens, queen.sans, 3, scores(queen.fens[3], { Nc6: -30, Nf6: -40, d6: -50, Qg5: -900 }, -400));
    expect(found).toMatchObject({ kind: 'hang', target: 'g5', refutation: 'Nxg5', refutationPlayed: true });
    expect(found!.accepted).toEqual(['Nc6', 'Nf6', 'd6']);
  });
  it('a move as good as the best is right even when it fails the board check', () => {
    // Pretend the engine liked 2...Ke7 as much: it leaves nothing in danger; 2...Qh4 does, and is still accepted at the same score
    const found = mistakeAt(queen.fens, queen.sans, 3, scores(queen.fens[3], { Nc6: -30, Qh4: -40, Qf6: -170, Qg5: -900 }, -400));
    expect(found!.accepted).toEqual(['Nc6', 'Qf6', 'Qh4']);
  });

  // 3.Bb5 a6 4.Nc3 leaves the bishop where the pawn takes it
  const bishop = game('e4 e5 Nf3 Nc6 Bb5 a6 Nc3 axb5');
  it('a piece the last move attacked, left where it was: an answer must save it', () => {
    const given = { Ba4: 30, Bxc6: 20, Bc4: -20, Be2: -40, Nc3: -300 };
    const found = mistakeAt(bishop.fens, bishop.sans, 6, scores(bishop.fens[6], given, -320));
    expect(found).toMatchObject({ kind: 'threat', target: 'b5', lastSan: 'a6', refutation: 'axb5', refutationPlayed: true });
    expect(found!.accepted).toEqual(['Ba4', 'Bxc6', 'Bc4', 'Be2']);
  });

  // 2...Qg5 and White castles instead of taking the queen
  const missed = game('e4 e5 Nf3 Qg5 Bc4 Qxg2');
  it('a piece that could be taken and was not', () => {
    const found = mistakeAt(missed.fens, missed.sans, 4, scores(missed.fens[4], { Nxg5: 900, Bc4: 50 }, 0));
    expect(found).toMatchObject({ kind: 'free', target: 'g5', accepted: ['Nxg5'], reply: 'Qxg2' });
  });

  it('a clear win that is none of these is a win; two moves that win as well are not a clear one', () => {
    const { fens, sans } = game('e4 e5 Nf3 Nc6 Bc4 h6 a3 a6');
    const win = mistakeAt(fens, sans, 6, scores(fens[6], { 'Bxf7+': 400, a3: 0 }, 50));
    expect(win).toMatchObject({ kind: 'win', target: '', accepted: ['Bxf7+'], line: ['Bxf7+'] });
    expect(mistakeAt(fens, sans, 6, scores(fens[6], { 'Bxf7+': 400, Nxe5: 350, a3: 0 }, 50))).toBeNull();
    const mate = mistakeAt(fens, sans, 6, scores(fens[6], { 'Bxf7+': MATE - 3, d4: MATE - 5, a3: 0 }, 50));
    expect(mate).toMatchObject({ kind: 'win', mateIn: 3, accepted: ['Bxf7+', 'd4'] });
    expect(mistakeAt(fens, sans, 6, scores(fens[6], { 'Bxf7+': MATE - 5, a3: 0 }, 50))).toBeNull();
  });
});

describe('mineGame with the engine the app ships', () => {
  let dir = '';
  let child: ChildProcess;
  let engine: Stockfish;

  beforeAll(async () => {
    // Node reads a .js file of this repository as an ES module, and the engine is CommonJS: run a copy outside it
    dir = mkdtempSync(path.join(tmpdir(), 'stockfish-'));
    for (const ext of ['js', 'wasm']) copyFileSync(`public/engine/stockfish-19-lite-single.${ext}`, path.join(dir, `stockfish-19-lite-single.${ext}`));
    child = spawn(process.execPath, [path.join(dir, 'stockfish-19-lite-single.js')], { stdio: 'pipe' });
    let listener: (line: string) => void = () => undefined;
    let buffer = '';
    child.stdout!.on('data', (data) => {
      const lines = (buffer + data).split('\n');
      buffer = lines.pop()!;
      lines.forEach((l) => listener(l.trim()));
    });
    const port: UciPort = { send: (l) => child.stdin!.write(`${l}\n`), onLine: (l) => (listener = l), onError: (l) => child.on('error', l), close: () => child.kill() };
    engine = new Stockfish(port);
    await engine.start();
  }, 60_000);
  afterAll(() => {
    engine?.quit();
    if (dir) rmSync(dir, { recursive: true, force: true });
  });

  it('scores every legal move, best first', async () => {
    const fen = game('e4 e5 Bc4 Nc6 Qh5').fens[5];
    const scored = await engine.scoreMoves(fen);
    expect(scored.map((m) => m.san).sort()).toEqual(new Chess(fen).moves().sort());
    expect(scored[0].score).toBeGreaterThan(-100);
    // 3...Nf6 is mated at once
    expect(scored.find((m) => m.san === 'Nf6')).toMatchObject({ score: -MATE + 1, line: ['Nf6', 'Qxf7#'] });
    expect(await engine.scoreMoves(fen, 2)).toHaveLength(2);
  }, 30_000);

  it('finds the mate that was allowed, for the side that allowed it only', async () => {
    const moves = 'e4 e5 Bc4 Nc6 Qh5 Nf6 Qxf7#'.split(' ');
    const seen: number[] = [];
    const black = await mineGame(moves, 'black', engine.scoreMoves, { onProgress: (done) => seen.push(done) });
    expect(black).toHaveLength(1);
    expect(black[0]).toMatchObject({ kind: 'mate', ply: 5, played: 'Nf6', refutation: 'Qxf7#' });
    expect(black[0].accepted).toContain('g6');
    expect(black[0].accepted).not.toContain('Nf6');
    expect(seen).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
    expect(await mineGame(moves, 'white', engine.scoreMoves)).toEqual([]);
  }, 60_000);

  it('stops when asked', async () => {
    let asked = 0;
    const found = await mineGame('e4 e5 Bc4 Nc6 Qh5 Nf6 Qxf7#'.split(' '), 'black', engine.scoreMoves, { isCancelled: () => ++asked > 2 });
    expect(found).toEqual([]);
    expect(asked).toBe(3);
  }, 30_000);
});
