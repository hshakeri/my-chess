# Stockfish 19 (lite, single-threaded)

`stockfish-19-lite-single.js` and `stockfish-19-lite-single.wasm` are unmodified files of the npm package
[`stockfish` 19.0.1](https://www.npmjs.com/package/stockfish), a build of the Stockfish chess engine by
Nathan Rugg. They are licensed under the GNU General Public License, version 3 (`COPYING.txt`).

Source: https://github.com/nmrugg/stockfish.js (tag v19.0.1) and https://github.com/official-stockfish/Stockfish

The app runs the engine as a separate worker and talks to it in UCI text (`src/engine/stockfish.ts`).
