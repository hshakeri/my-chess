import { spawn } from 'node:child_process';
import { copyFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { Stockfish, type UciPort } from '../../src/engine/stockfish';

/** The engine the app ships, run by Node. `quit` ends it and removes its copy. */
export async function startShippedEngine(settings?: ConstructorParameters<typeof Stockfish>[1]): Promise<{ engine: Stockfish; quit: () => void }> {
  // Node reads a .js file of this repository as an ES module, and the engine is CommonJS: run a copy outside it
  const dir = mkdtempSync(path.join(tmpdir(), 'stockfish-'));
  for (const ext of ['js', 'wasm']) copyFileSync(`public/engine/stockfish-19-lite-single.${ext}`, path.join(dir, `stockfish-19-lite-single.${ext}`));
  const child = spawn(process.execPath, [path.join(dir, 'stockfish-19-lite-single.js')], { stdio: 'pipe' });
  let listener: (line: string) => void = () => undefined;
  let buffer = '';
  child.stdout.on('data', (data) => {
    const lines = (buffer + data).split('\n');
    buffer = lines.pop()!;
    lines.forEach((l) => listener(l.trim()));
  });
  const port: UciPort = { send: (l) => child.stdin.write(`${l}\n`), onLine: (l) => (listener = l), onError: (l) => child.on('error', l), close: () => child.kill() };
  const engine = new Stockfish(port, settings);
  await engine.start();
  return {
    engine,
    quit: () => {
      engine.quit();
      rmSync(dir, { recursive: true, force: true });
    },
  };
}
