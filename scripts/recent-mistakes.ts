/**
 * Rebuilds src/data/recent_mistakes.json: the Rematch positions the app ships from hoot65's games since
 * the archive analysis. It runs the app's own finder (src/analytics/mineGame.ts) with the engine the app
 * ships, and the full Stockfish, deeper, then has to agree with each find and sets its answers.
 *
 *   npx tsx scripts/recent-mistakes.ts <folder of YYYY-MM.json months> <since YYYY-MM-DD> [out.json] [shard n]
 *   npx tsx scripts/recent-mistakes.ts merge <out.json> <part.json...>
 *
 * The months come from scripts/game-analysis/download.mjs, and the engines from the `stockfish` package
 * installed there. DEPTH (18) is the depth of the full engine. With `shard n` it does every n-th game, so
 * several can run at once; `merge` puts the parts together.
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { mineGame } from '../src/analytics/mineGame';
import { Stockfish, type UciPort } from '../src/engine/stockfish';
import { parseChessComGame, type ChessComRawGame } from '../src/services/chesscom';
import { gamesToSearch, mistakesOf, type RecentMistake } from '../src/services/recentMistakes';

const OUT = 'src/data/recent_mistakes.json';
const write = (file: string, through: number, positions: RecentMistake[]) =>
  fs.writeFileSync(file, JSON.stringify({ through, positions: positions.sort((a, b) => b.date.localeCompare(a.date) || a.id.localeCompare(b.id)) }, null, 1) + '\n');

const args = process.argv.slice(2);
if (args[0] === 'merge') {
  const parts = args.slice(2).map((f) => JSON.parse(fs.readFileSync(f, 'utf8')) as { through: number; positions: RecentMistake[] });
  const positions = parts.flatMap((p) => p.positions);
  write(args[1], Math.max(...parts.map((p) => p.through)), positions);
  console.log(`${positions.length} positions in ${args[1]}`);
  process.exit(0);
}

const [folder, since, out = OUT, shard = '0', shards = '1'] = args;
if (!folder || !since) throw new Error('usage: npx tsx scripts/recent-mistakes.ts <folder> <since YYYY-MM-DD> [out.json] [shard n]');

const { findEngine } = createRequire(process.env.STOCKFISH_FROM ?? path.resolve('scripts/game-analysis/package.json'))('stockfish');
function childPort(engine: string): UciPort {
  const child = spawn(process.execPath, [findEngine(engine)], { stdio: 'pipe' });
  let listener: (line: string) => void = () => undefined;
  let buffer = '';
  child.stdout.on('data', (data) => {
    const lines = (buffer + data).split('\n');
    buffer = lines.pop()!;
    lines.forEach((l) => listener(l.trim()));
  });
  return { send: (line) => child.stdin.write(`${line}\n`), onLine: (l) => (listener = l), onError: (l) => child.on('error', l), close: () => child.kill() };
}

const look = new Stockfish(childPort('lite-single'));
const full = new Stockfish(childPort('single'), { depth: Number(process.env.DEPTH ?? 18), maxMs: 30_000, options: { Hash: 256 } });
await Promise.all([look.start(), full.start()]);

const raw = fs
  .readdirSync(folder)
  .filter((f) => /^\d{4}-\d{2}\.json$/.test(f))
  .flatMap((f) => JSON.parse(fs.readFileSync(path.join(folder, f), 'utf8')).games as ChessComRawGame[])
  .filter((g) => (g.rules ?? 'chess') === 'chess');
const games = gamesToSearch(raw.map((g) => parseChessComGame(g)), Date.parse(`${since}T00:00:00Z`) - 1);
const positions: RecentMistake[] = [];
for (const [k, game] of games.entries()) {
  if (k % Number(shards) !== Number(shard)) continue;
  positions.push(...mistakesOf(game, await mineGame(game.movesSan, game.userColor!, look.scoreMoves, { confirm: full.scoreMoves })));
  write(out, games[games.length - 1].timestamp, positions);
  console.log(`${k + 1}/${games.length}: ${positions.length} positions`);
}
look.quit();
full.quit();
process.exit(0);
