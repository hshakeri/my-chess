import { Chess } from 'chess.js';
import { RepertoirePlan, RepertoireLine, RepertoireMove } from '../types/diagnostics';

/**
 * Helper to construct verified legal move sequences with FEN tracking.
 */
function buildMoveChain(
  movesSan: string[],
  initialFen: string = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
  annotations: Record<number, { commentary?: string; annotation?: string; tacticalMotif?: string; isKeyMove?: boolean }> = {}
): RepertoireMove[] {
  const chess = new Chess(initialFen);
  const moves: RepertoireMove[] = [];

  for (let i = 0; i < movesSan.length; i++) {
    const san = movesSan[i];
    const ply = i + 1;
    const moveRes = chess.move(san);
    if (!moveRes) {
      throw new Error(`Illegal move in repertoire specification: ${san} at ply ${ply}`);
    }
    const fen = chess.fen();
    const meta = annotations[ply] || {};

    moves.push({
      ply,
      san,
      fen,
      commentary: meta.commentary,
      annotation: meta.annotation,
      tacticalMotif: meta.tacticalMotif,
      isKeyMove: meta.isKeyMove,
    });
  }

  return moves;
}

/** Standard PGN move text for a verified SAN list, e.g. "1. d4 d5 2. c4 c6". */
function toPgn(movesSan: string[]): string {
  const out: string[] = [];
  for (let i = 0; i < movesSan.length; i++) {
    if (i % 2 === 0) out.push(`${i / 2 + 1}.`);
    out.push(movesSan[i]);
  }
  return out.join(' ');
}

/**
 * White Repertoire: Italian Game, Scotch Gambit & Anti-Scandinavian Refutation (2.exd5!)
 */
export function getRecommendedWhiteRepertoire(): RepertoirePlan {
  const initialFen = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

  // Line 1: Anti-Scandinavian Refutation (Directly patches hoot65's 2.e5?! leak)
  const scandiMoves = [
    'e4', 'd5', 'exd5', 'Qxd5', 'Nc3', 'Qa5', 'd4', 'Nf6', 'Nf3', 'c6',
    'Bc4', 'Bf5', 'Bd2', 'e6', 'Nd5', 'Qd8', 'Nxf6+', 'Qxf6', 'Qe2', 'Nd7'
  ];
  const scandiAnnotations: Record<number, { commentary?: string; annotation?: string; tacticalMotif?: string; isKeyMove?: boolean }> = {
    1: { commentary: 'The best first move, controlling d5 and f5 and opening lines for the queen and bishop.', isKeyMove: true },
    3: { commentary: 'CRITICAL REFUTATION: Take the pawn! Never play 2.e5?! against the Scandinavian. Capturing forces Black to expose their Queen.', annotation: '!', tacticalMotif: 'Central Liquidation', isKeyMove: true },
    5: { commentary: 'Develop with tempo! The knight attacks the queen on d5, gaining a development lead for White.', annotation: '!', tacticalMotif: 'Tempo Gain', isKeyMove: true },
    7: { commentary: 'Stake a claim in the center and open diagonals for the dark-squared bishop.', isKeyMove: true },
    11: { commentary: 'Active development eyeing the vulnerable f7 square.', isKeyMove: true },
    13: { commentary: 'Unpinning and preparing discovered attacks against the Black Queen on a5.', tacticalMotif: 'Discovered Attack Threat' },
    15: { commentary: 'Tactical strike in the center, threatening the c7 fork and attacking the Queen.', annotation: '!', tacticalMotif: 'Tactical Fork & Outpost', isKeyMove: true },
  };

  const scandiLine: RepertoireLine = {
    id: 'white-scandi-refutation',
    name: 'Anti-Scandinavian Refutation (2.exd5!)',
    eco: 'B01',
    movesSan: scandiMoves,
    description: 'The master-level refutation of the Scandinavian Defense (1.e4 d5). By playing 2.exd5! followed by 3.Nc3!, White immediately punishes Black\'s premature Queen outing and gains overwhelming developmental advantage.',
    keyIdeas: [
      'Play 2.exd5! strictly — never 2.e5?!',
      'Gain tempo on the black Queen with 3.Nc3',
      'Build a strong pawn center with d4 and develop rapidly with Nf3 and Bc4',
      'Look for Nd5 tactical discoveries exploiting Black\'s exposed Queen'
    ],
    moves: buildMoveChain(scandiMoves, initialFen, scandiAnnotations),
    pgn: '1. e4 d5 2. exd5! Qxd5 3. Nc3! Qa5 4. d4 Nf6 5. Nf3 c6 6. Bc4 Bf5 7. Bd2 e6 8. Nd5 Qd8 9. Nxf6+ Qxf6 10. Qe2 Nd7'
  };

  // Line 2: Italian Game - Evans Gambit, the main line after 3...Bc5 (hoot65: 9 points in 12 games with 4.b4 in the last year).
  // Mirrors the moves of lesson-evans-gambit-destruction so the plan and the lesson agree.
  const evansMoves = [
    'e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Bc5', 'b4', 'Bxb4', 'c3', 'Bc5',
    'd4', 'exd4', 'O-O', 'd6', 'cxd4', 'Bb6', 'Nc3'
  ];
  const evansAnnotations: Record<number, { commentary?: string; annotation?: string; tacticalMotif?: string; isKeyMove?: boolean }> = {
    7: { commentary: 'The Evans Gambit, the main line after 3...Bc5 and hoot65\'s best-scoring White line (9 points in 12 games of the last year): the b-pawn is offered to gain time on the bishop for c3 and d4.', annotation: '!?', tacticalMotif: 'Wing pawn sacrifice for tempo', isKeyMove: true },
    9: { commentary: 'Hit the bishop again; every bishop move is a free move for the pawn centre.', isKeyMove: true },
    11: { commentary: 'The centre pawn arrives with tempo on the c5 bishop.', isKeyMove: true },
    13: { commentary: 'Castle before recapturing on d4: the king is safe while Black\'s is still in the centre.', isKeyMove: true },
    15: { commentary: 'Recapture: pawns on d4 and e4 and both bishops on open diagonals.' },
    17: { commentary: 'Develop with the centre intact. White is a pawn down for two centre pawns, a castled king and open lines; Black cannot castle yet.', isKeyMove: true }
  };

  const evansLine: RepertoireLine = {
    id: 'white-italian-evans-gambit',
    name: 'Italian Game: Evans Gambit (4.b4)',
    eco: 'C51',
    movesSan: evansMoves,
    description: 'The main line after 3...Bc5. White offers the b-pawn to drive the bishop around with c3 and d4, castles before recapturing on d4, and gets two centre pawns, a safe king and open lines for the pawn.',
    keyIdeas: [
      '4.b4 after 3...Bc5; 4.c3 is the quiet alternative',
      'c3 and d4 with tempo on the bishop',
      'Castle before recapturing on d4',
      'Develop the queen knight behind the d4-e4 centre'
    ],
    moves: buildMoveChain(evansMoves, initialFen, evansAnnotations),
    pgn: toPgn(evansMoves)
  };

  // Line 3: Italian Game - Giuoco Piano (4.c3), the quiet alternative after 3...Bc5
  const italianMoves = [
    'e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Bc5', 'c3', 'Nf6', 'd4', 'exd4',
    'cxd4', 'Bb4+', 'Bd2', 'Bxd2+', 'Nbxd2', 'd5', 'exd5', 'Nxd5', 'O-O', 'O-O'
  ];
  const italianAnnotations: Record<number, { commentary?: string; annotation?: string; tacticalMotif?: string; isKeyMove?: boolean }> = {
    5: { commentary: 'Italian Game! Developing the bishop to c4 puts direct pressure on Black\'s weakest square: f7.', annotation: '!', isKeyMove: true },
    7: { commentary: 'Preparing the classical central pawn push with d2-d4.', isKeyMove: true },
    9: { commentary: 'Seize the full pawn center with d4!', annotation: '!', tacticalMotif: 'Center Breakthrough', isKeyMove: true },
    19: { commentary: 'Castling ensures king safety while connecting rooks.', isKeyMove: true }
  };

  const italianLine: RepertoireLine = {
    id: 'white-italian-giuoco-piano',
    name: 'Italian Game (Giuoco Piano Classical Center)',
    eco: 'C53',
    movesSan: italianMoves,
    description: 'The cornerstone of White\'s 1.e4 repertoire. White establishes an imposing classical center with c3 and d4, while maintaining active kingside piece pressure.',
    keyIdeas: [
      'Occupy the center with e4 and Nf3',
      'Develop the light-squared bishop actively to c4',
      'Prepare the d4 center strike with c3',
      'Castle quickly and dominate central files'
    ],
    moves: buildMoveChain(italianMoves, initialFen, italianAnnotations),
    pgn: '1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. c3 Nf6 5. d4 exd4 6. cxd4 Bb4+ 7. Bd2 Bxd2+ 8. Nbxd2 d5 9. exd5 Nxd5 10. O-O O-O'
  };

  // Lines 4 to 6: the shared plan against 1...e5 (castle, d4, e5). Each mirrors the main moves of the
  // lesson it maps to (src/curriculum/repertoireLessons.ts), so the plan and the lesson agree. There is no
  // line for 2...d6 3.Bc4 h6: White's fourth and fifth moves have sound alternatives there, and Insights
  // would report them as mistakes.
  const planLine = (id: string, name: string, eco: string, line: string, description: string, keyIdeas: string[], notes: Parameters<typeof buildMoveChain>[2]): RepertoireLine => {
    const movesSan = line.split(' ');
    return { id, name, eco, movesSan, description, keyIdeas, moves: buildMoveChain(movesSan, initialFen, notes), pgn: toPgn(movesSan) };
  };
  const castleD4E5Lines: RepertoireLine[] = [
    planLine(
      'white-italian-vs-h6',
      'Italian Game against 3...h6',
      'C50',
      'e4 e5 Nf3 Nc6 Bc4 h6 O-O Nf6 d4 exd4 e5 Ng4 Re1 Bc5 h3 Ngxe5 Nxe5 Nxe5 Rxe5+',
      'Castle, open the centre with d4 and hit the knight with e5. A knight that goes to g4 is lost, because Black\'s own pawn stands on h6.',
      ['Castle first, then d4', 'e5 when the knight stands on f6', 'After ...Ng4: Re1, then h3', 'If Black\'s d-pawn moves, take it with check from e1'],
      {
        9: { commentary: 'Open the centre while Black\'s king is still in it.', isKeyMove: true },
        11: { commentary: 'Hit the knight on f6.', tacticalMotif: 'Gain time on the knight', isKeyMove: true },
        15: { commentary: 'The knight cannot go back: h6 is taken by Black\'s own pawn.', tacticalMotif: 'Trapped piece', isKeyMove: true },
      }
    ),
    planLine(
      'white-italian-two-knights',
      'Two Knights Defence',
      'C55',
      'e4 e5 Nf3 Nc6 Bc4 Nf6 d4 exd4 O-O Nxe4 Re1 d5 Bxd5 Qxd5 Nc3 Qa5 Nxe4',
      'The same plan against 3...Nf6: d4 and castle. If Black takes on e4, the rook pins the knight to the king.',
      ['4.d4 at once, then castle', 'Re1 pins a knight on e4', 'Bxd5 takes the knight\'s defender', 'After 5...Bc5 play e5 and guard it with Bf4'],
      {
        9: { commentary: 'Castle before taking back.', isKeyMove: true },
        11: { commentary: 'The rook pins the knight to the king.', tacticalMotif: 'Pin on the e-file', isKeyMove: true },
        13: { commentary: 'Take the pawn that defends the knight.', tacticalMotif: 'Remove the defender', isKeyMove: true },
      }
    ),
    planLine(
      'white-vs-philidor',
      'Against 2...d6 with 3...Bg4',
      'C41',
      'e4 e5 Nf3 d6 Bc4 Bg4 h3 Bxf3 Qxf3 Nf6 Qb3 Nc6 Bxf7+ Ke7 Qe6#',
      'Ask the pinning bishop with h3. Once it has taken on f3, nothing guards b7, and the queen on b3 hits b7 and f7 together.',
      ['h3 at once against ...Bg4', 'Take back with the queen', 'Qb3 hits f7 and b7'],
      {
        7: { commentary: 'Ask the bishop at once.', isKeyMove: true },
        11: { commentary: 'Two targets, f7 and b7: Black can guard only one.', tacticalMotif: 'Double attack', isKeyMove: true },
      }
    ),
  ];

  // Line 7: Scotch Gambit
  const scotchMoves = [
    'e4', 'e5', 'Nf3', 'Nc6', 'd4', 'exd4', 'Bc4', 'Nf6', 'e5', 'd5',
    'Bb5', 'Ne4', 'Nxd4', 'Bd7', 'Bxc6', 'bxc6', 'O-O', 'Bc5', 'f3', 'Ng5'
  ];
  const scotchAnnotations: Record<number, { commentary?: string; annotation?: string; tacticalMotif?: string; isKeyMove?: boolean }> = {
    5: { commentary: 'Immediate strike in the center, blowing open the d-file.', annotation: '!', isKeyMove: true },
    7: { commentary: 'Scotch Gambit! Instead of recapturing immediately on d4, White develops Bc4 with rapid attacking threats.', annotation: '!', tacticalMotif: 'Gambit Development', isKeyMove: true },
    9: { commentary: 'Pushing the e-pawn forward to evict Black\'s knight from f6.', isKeyMove: true },
    13: { commentary: 'Recapturing on d4 with knight dominance in the center.', isKeyMove: true }
  };

  const scotchLine: RepertoireLine = {
    id: 'white-scotch-gambit',
    name: 'Scotch Gambit (Dynamic Central Attack)',
    eco: 'C44',
    movesSan: scotchMoves,
    description: 'An explosive gambit line against 1...e5. White sacrifices a pawn tempo to open central lines, accelerate piece development, and launch kingside attacks.',
    keyIdeas: [
      'Open the center with 3.d4',
      'Develop Bc4 rapidly rather than recapturing immediately',
      'Harass the f6 knight with e5',
      'Pin the c6 knight with Bb5 and seize central squares'
    ],
    moves: buildMoveChain(scotchMoves, initialFen, scotchAnnotations),
    pgn: '1. e4 e5 2. Nf3 Nc6 3. d4 exd4 4. Bc4 Nf6 5. e5 d5 6. Bb5 Ne4 7. Nxd4 Bd7 8. Bxc6 bxc6 9. O-O Bc5 10. f3 Ng5'
  };

  // The Sicilian: c3 and d4 behind hoot65's own 2.Nf3, main lines of the two lessons in src/curriculum/antiSicilian.ts
  const shortLine = (id: string, name: string, eco: string, line: string, description: string, keyIdeas: string[]): RepertoireLine => {
    const movesSan = line.split(' ');
    return { id, name, eco, movesSan, description, keyIdeas, moves: buildMoveChain(movesSan, initialFen, {}), pgn: toPgn(movesSan) };
  };
  // The Pirc, the Modern and the Petrov: main lines of the lessons in src/curriculum/whitePlans.ts
  const lateLines = [
    shortLine(
      'white-vs-modern',
      'Your attack against 1...g6 and 1...d6',
      'B07',
      'e4 g6 Nc3 Bg7 d4 d6 Be3 Nf6 Qd2 O-O O-O-O c6 h4 b5 f3 b4 Nce2 Qa5 Kb1',
      'Nc3, d4, Be3, Qd2 and castle long, then the h-pawn. f3 comes when ...b4 is about to drive the knight away from e4.',
      ['The same five moves against both defences', 'Bg5 when a knight comes to g4', 'Take on b5, c5 or e5 when Black offers']
    ),
    shortLine(
      'white-vs-pirc',
      'Against the Pirc with ...Ng4',
      'B07',
      'e4 d6 Nc3 Nf6 d4 g6 Be3 Bg7 Qd2 Ng4 Bg5 h6 Bh4',
      'The knight goes for the bishop on e3. The bishop steps past it to g5, and Black has lost time.',
      ['Bg5, not Bf4', 'Keep the bishop with Bh4', 'h3 sends the knight home']
    ),
    shortLine(
      'white-vs-french',
      'Against the French: the Advance',
      'C02',
      'e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6 a3 c4 Be2',
      'The pawns on d4 and e5 take space, and c3 and Nf3 guard the base on d4. The c1 bishop stays home while the queen on b6 looks at b2.',
      ['2.d4 and 3.e5', 'c3 and Nf3 guard d4', 'The c1 bishop guards b2']
    ),
    shortLine(
      'white-french-chain',
      'The French chain and the open h7',
      'C02',
      'e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 cxd4 cxd4 Bb4+ Nc3 Nge7 Bd3 O-O Bxh7+ Kxh7 Ng5+ Kg8 Qh5',
      'The pawn on e5 keeps the knight off f6. If Black castles early, the bishop takes on h7 and the knight and the queen follow.',
      ['Nc3 as soon as Black trades on d4', 'Bd3 looks at h7', 'Bxh7+, Ng5+ and Qh5']
    ),
    shortLine(
      'white-vs-petrov',
      'Against the Petrov',
      'C42',
      'e4 e5 Nf3 Nf6 Nxe5 Nxe4 Qe2 Qe7 Qxe4 d6 d4 dxe5 dxe5 Nc6 Nc3 Qxe5 Qxe5+ Nxe5 Bf4',
      'Take on e5. If Black takes back at once, the queen on e2 hits the knight, and a knight that runs allows Nc6+ with a discovered check.',
      ['4.Qe2 after 3...Nxe4', '4.Nxc6 and 5.d3 after 3...Nc6', '4.Nf3 after 3...d6 and 3...Qe7']
    ),
  ];
  const sicilianLines = [
    shortLine(
      'white-sicilian-nc6',
      'Sicilian: c3 and d4 vs 2...Nc6',
      'B22',
      'e4 c5 Nf3 Nc6 c3 Nf6 e5 Nd5 d4 cxd4 cxd4 d6 Bc4 Nb6 Bb5 dxe5 Nxe5 Bd7 Nxd7 Qxd7 O-O',
      'White prepares d4 with the c-pawn. When the knight hits e4 the pawn pushes past it, and the bishop comes to c4 with a gain of time on the knight on d5.',
      ['3.c3 and 4.d4 behind your own 2.Nf3', '...Nf6 is met by e5: no pawn covers it', 'Bc4 when it hits the knight on d5']
    ),
    shortLine(
      'white-sicilian-d6',
      'Sicilian: c3 and d4 vs 2...d6',
      'B50',
      'e4 c5 Nf3 d6 c3 Nf6 Be2 Nc6 d4 cxd4 cxd4 d5 e5 Ne4 O-O',
      'With a pawn on d6 the push e5 is not possible yet. 4.Be2 guards e4 with a trick: 4...Nxe4 5.Qa4+ wins the knight. Then d4 comes.',
      ['4.Be2: the e4 pawn is guarded by Qa4+', 'd4 as soon as ...Nc6 blocks the check', 'e5 once the d-pawn has left d6']
    ),
    shortLine(
      'white-sicilian-e6',
      'Sicilian: c3 and d4 vs 2...e6',
      'B40',
      'e4 c5 Nf3 e6 c3 d5 e5 Nc6 d4',
      'After 2...e6 a bishop on c4 would look at a wall. 3.c3 d5 4.e5 and 5.d4 is the French Advance by another move order.',
      ['No Bc4 against ...e6', '4.e5 and 5.d4: the French Advance', 'The French lesson goes on from here']
    ),
  ];

  return {
    id: 'repertoire-white-italian-scandi',
    color: 'white',
    name: 'Italian Game & Anti-Scandinavian Refutation (2.exd5!)',
    description: 'A tailored 1.e4 repertoire engineered specifically for hoot65. Grounded in hoot65\'s natural strength in open Italian/Bc4 structures, combined with an ironclad refutation of the Scandinavian Defense (2.exd5! instead of 2.e5?!) to eradicate hoot65\'s most severe White leak.',
    targetOpponentResponses: ['1...e5 (Open Games)', '1...d5 (Scandinavian Defense)', '1...c5 (Sicilian Defense)', '1...d6 and 1...g6 (Pirc and Modern)'],
    keyThemes: [
      'Eradicate 2.e5?! against Scandinavian — play 2.exd5! strictly for immediate +0.8 advantage',
      'One plan against 3...h6, 3...Nf6 and 2...d6: castle, d4, e5',
      'Evans Gambit 4.b4 as the Italian main line after 3...Bc5; 4.c3 as the quiet alternative',
      'Italian Game c3-d4 classical center dominance',
      'Pirc and Modern: Nc3, d4, Be3, Qd2, castle long and push the h-pawn',
      'The Sicilian: 2.Nf3, 3.c3 and d4, the same centre; after ...e6 and ...d5 it is the French Advance',
      'Dynamic Scotch Gambit attacking options',
      'Rapid kingside castling and open-file piece activity'
    ],
    rootFen: initialFen,
    lines: [scandiLine, evansLine, italianLine, ...castleD4E5Lines, ...sicilianLines, ...lateLines, scotchLine],
    pgn: [scandiLine, evansLine, italianLine, ...castleD4E5Lines, ...sicilianLines, ...lateLines, scotchLine].map((l) => l.pgn).join('\n\n'),
    sourceReferences: [
      'TacticsInJuniorOpenings.pdf (Italian Game, Scotch Gambit, and Scandinavian Refutation chapters)',
      'Chess-Openings.pdf (King\'s Pawn Openings)',
      'null-101 Chess Opening Traps (Gambit Chess)'
    ]
  };
}

/**
 * Black Repertoire: Disciplined Caro-Kann Defense (3...Bf5!) and the c6-d5 wall vs 1.d4
 * (Slav against 2.c4, Caro-style set-up against the London and 2.Nf3).
 */
export function getRecommendedBlackRepertoire(): RepertoirePlan {
  const initialFen = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

  // Line 1: Caro-Kann Advance Variation (Disciplined 3...Bf5!)
  // Mirrors the main line of lesson-black-caro-kann-advance so the plan and the lesson agree
  // (5.c3 is the archive's most common fifth move, with 5.Bd3).
  const advanceMoves = [
    'e4', 'c6', 'd4', 'd5', 'e5', 'Bf5', 'Nf3', 'e6', 'c3', 'c5',
    'Be2', 'Nc6', 'O-O', 'cxd4', 'cxd4', 'Qb6'
  ];
  const advanceAnnotations: Record<number, { commentary?: string; annotation?: string; tacticalMotif?: string; isKeyMove?: boolean }> = {
    2: { commentary: 'Caro-Kann Defense! A rock-solid defense preparing d5 with a protected pawn structure.', isKeyMove: true },
    4: { commentary: 'Striking in the center to challenge White\'s e4 pawn.', isKeyMove: true },
    6: { commentary: 'DISCIPLINED BISHOP PLACEMENT: Play 3...Bf5! outside the pawn chain BEFORE playing ...e6. Crucially avoid premature ...Bg4?! which allows White to trap the bishop with f3 and g4.', annotation: '!', tacticalMotif: 'Prophylaxis & Piece Placement', isKeyMove: true },
    8: { commentary: 'Now Black securely locks the center with ...e6, with the light-squared bishop safely active outside the pawn chain.', isKeyMove: true },
    10: { commentary: 'The thematic Caro-Kann counter-strike against White\'s pawn base at d4!', annotation: '!', tacticalMotif: 'Pawn Chain Undermining', isKeyMove: true },
    12: { commentary: 'Piling up heavy pressure on the d4 pawn.', isKeyMove: true },
    14: { commentary: 'Trade on d4 before the queen comes out: with the c-pawns gone White cannot answer ...Qb6 with dxc5.', isKeyMove: true },
    16: { commentary: 'The queen hits b2 and d4 at once.', isKeyMove: true }
  };

  const advanceLine: RepertoireLine = {
    id: 'black-caro-kann-advance',
    name: 'Caro-Kann Advance (Disciplined 3...Bf5!)',
    eco: 'B12',
    movesSan: advanceMoves,
    description: 'The essential antidote to premature ...Bg4 errors. Against White\'s 3.e5 Advance, Black develops the light-squared bishop cleanly to f5 outside the pawn chain, seals the position with ...e6, and systematically demolishes White\'s pawn chain with ...c5 and ...Nc6.',
    keyIdeas: [
      'Play 3...Bf5! outside the pawn chain strictly — never premature ...Bg4?!',
      'Follow up with ...e6 once the bishop is safely placed',
      'Undermine White\'s center with the thematic ...c5 break',
      'Put relentless pressure on the d4 pawn base'
    ],
    moves: buildMoveChain(advanceMoves, initialFen, advanceAnnotations),
    pgn: '1. e4 c6 2. d4 d5 3. e5 Bf5! 4. Nf3 e6 5. c3 c5 6. Be2 Nc6 7. O-O cxd4 8. cxd4 Qb6'
  };

  // Line 2: Caro-Kann Classical Variation (Capablanca 4...Bf5!)
  const classicalMoves = [
    'e4', 'c6', 'd4', 'd5', 'Nc3', 'dxe4', 'Nxe4', 'Bf5', 'Ng3', 'Bg6',
    'h4', 'h6', 'Nf3', 'Nd7', 'h5', 'Bh7', 'Bd3', 'Bxd3', 'Qxd3', 'e6'
  ];
  const classicalAnnotations: Record<number, { commentary?: string; annotation?: string; tacticalMotif?: string; isKeyMove?: boolean }> = {
    8: { commentary: 'Capablanca\'s classical maneuver: develop the bishop with tempo, attacking the e4 knight.', annotation: '!', isKeyMove: true },
    10: { commentary: 'Tucking the bishop to g6 away from the knight.', isKeyMove: true },
    12: { commentary: 'Creating an escape hatch on h7 before White\'s h-pawn can trap the bishop.', annotation: '!', tacticalMotif: 'Prophylactic Luft', isKeyMove: true },
    16: { commentary: 'Bishop safely rests on h7 with zero weaknesses.', isKeyMove: true }
  };

  const classicalLine: RepertoireLine = {
    id: 'black-caro-kann-classical',
    name: 'Caro-Kann Classical (Capablanca 4...Bf5)',
    eco: 'B18',
    movesSan: classicalMoves,
    description: 'The immortal Capablanca variation against 3.Nc3. Black eliminates White\'s e-pawn, develops the light-squared bishop actively to f5, and achieves an impervious defensive structure.',
    keyIdeas: [
      'Liquidate e4 with 3...dxe4 and develop 4...Bf5',
      'Preserve the bishop via ...Bg6 and ...h6 followed by ...Bh7',
      'Trade light-squared bishops cleanly on d3',
      'Achieve a completely safe endgame structure with no pawn weaknesses'
    ],
    moves: buildMoveChain(classicalMoves, initialFen, classicalAnnotations),
    pgn: '1. e4 c6 2. d4 d5 3. Nc3 dxe4 4. Nxe4 Bf5! 5. Ng3 Bg6 6. h4 h6 7. Nf3 Nd7 8. h5 Bh7 9. Bd3 Bxd3 10. Qxd3 e6'
  };

  // Lines 3 to 6b: the c6-d5 wall against 1.d4, from hoot65's own 1...Nf6 (the order is ...Nf6, ...c6, ...d5;
  // only 2.Nc3 is met by 2...d5 at once). Main lines of the three lessons in src/curriculum/wallPlan.ts.
  const slavMoves = [
    'd4', 'Nf6', 'c4', 'c6', 'Nc3', 'd5', 'Nf3', 'dxc4', 'a4', 'Bf5',
    'e3', 'e6', 'Bxc4', 'Bb4', 'O-O', 'O-O'
  ];
  const slavAnnotations: Record<number, { commentary?: string; annotation?: string; tacticalMotif?: string; isKeyMove?: boolean }> = {
    2: { commentary: 'Your own first move. It stops e4 for now.', isKeyMove: true },
    4: { commentary: 'c6 prepares ...d5, so that a pawn takes back there.', isKeyMove: true },
    6: { commentary: 'The wall. The pawn stops e4 and attacks c4.', isKeyMove: true },
    8: { commentary: 'White has not played e3, so nothing guards c4: take it. White spends a move on 5.a4 to stop ...b5; otherwise 5...b5 holds the pawn.', tacticalMotif: 'Central capture', isKeyMove: true },
    10: { commentary: 'The bishop comes out before ...e6, the Caro-Kann idea in a Slav shape. a4 has given up the b4 square, which the f8 bishop will use.', isKeyMove: true },
    12: { commentary: 'Now ...e6 shuts nothing in: the bishop is already outside the pawn chain.' },
    14: { commentary: 'The bishop comes to the b4 square that a4 gave away and pins the c3 knight against the king on e1 (d2 is empty).', tacticalMotif: 'Pin on the c3 knight', isKeyMove: true },
    16: { commentary: 'Castled with both bishops and the f6 knight developed and no pawn weaknesses; ...Nbd7 and ...Bg6 (if the bishop is hit) come next.', isKeyMove: true }
  };

  const slavLine: RepertoireLine = {
    id: 'black-slav-wall',
    name: 'Slav Defence: the c6-d5 wall vs 2.c4',
    eco: 'D17',
    movesSan: slavMoves,
    description: 'Against 1.d4 Black builds the same c6-d5 wall as in the Caro-Kann, starting with 1...Nf6. After 2.c4 c6 3.Nc3 d5 4.Nf3 Black takes on c4, waits for 5.a4 and develops the light-squared bishop to f5 before playing ...e6, exactly as against 1.e4. The bishop then uses the b4 square that a4 gave up.',
    keyIdeas: [
      '...Nf6, ...c6, ...d5: one structure for both of White\'s first moves',
      'Take on c4 unless e3 guards it; 5.a4 costs White a move',
      '...Bf5 before ...e6 so the bishop stays outside the pawn chain',
      '...Bb4 pins the c3 knight on the square a4 gave up, then castle'
    ],
    moves: buildMoveChain(slavMoves, initialFen, slavAnnotations),
    pgn: toPgn(slavMoves)
  };

  // Line 4: the wall against the London (2.Bf4): ...Qb6 at b2 first, then ...d5, ...Bf5 and the bishop trade
  const londonMoves = [
    'd4', 'Nf6', 'Bf4', 'c6', 'e3', 'Qb6', 'b3', 'd5', 'Nf3', 'Bf5', 'Bd3', 'Bxd3',
    'Qxd3', 'e6', 'O-O', 'Nbd7', 'c4', 'Be7', 'Nc3', 'O-O'
  ];
  const londonAnnotations: Record<number, { commentary?: string; annotation?: string; tacticalMotif?: string; isKeyMove?: boolean }> = {
    2: { commentary: 'Your own first move, as against everything after 1.d4.' },
    4: { commentary: 'The first stone of the wall, and a square for the queen on b6.', isKeyMove: true },
    6: { commentary: 'The bishop has left c1, so nothing defends b2: the queen hits it, and White must spend a move on it.', tacticalMotif: 'Attack on the loose b2 pawn', isKeyMove: true },
    8: { commentary: 'White has spent the move. Now the wall.', isKeyMove: true },
    10: { commentary: 'Bishop out before ...e6, mirroring White\'s own set-up and preparing to trade the light-squared bishops.', isKeyMove: true },
    12: { commentary: 'Trade when offered: it removes White\'s attacking bishop.', isKeyMove: true },
    14: { commentary: 'The wall is complete: c6, d5 and e6.' },
    16: { commentary: 'The knight goes to d7, keeping c6 for the pawn; ...Be7 and ...O-O follow.' },
    18: { commentary: 'Develop before reacting in the centre: d5 is covered by the c6 and e6 pawns and the f6 knight.' },
    20: { commentary: 'Castled with the wall intact and every piece developed; Black has no pawn weaknesses to defend.', isKeyMove: true }
  };

  const londonLine: RepertoireLine = {
    id: 'black-wall-vs-london',
    name: 'The c6-d5 wall vs the London (2.Bf4)',
    eco: 'A45',
    movesSan: londonMoves,
    description: 'Against the London System Black plays ...Nf6 and ...c6, and then ...Qb6: the bishop has left c1, so nothing defends b2 and White has to spend a move on it. Then comes the Caro-Kann set-up: ...d5, ...Bf5 before ...e6, and a trade of the light-squared bishops on d3.',
    keyIdeas: [
      '...Qb6 hits the undefended b2 pawn once the bishop has left c1',
      '...d5 and ...Bf5 before ...e6 so the bishop is never shut in',
      'Trade the light-squared bishops on d3 when offered',
      'Develop ...Nbd7, ...Be7 and castle; no pawn weaknesses'
    ],
    moves: buildMoveChain(londonMoves, initialFen, londonAnnotations),
    pgn: toPgn(londonMoves)
  };

  // Line 5: 2.Nf3 c6 3.Bf4, transposing into the London line by another move order
  const nf3LondonMoves = ['d4', 'Nf6', 'Nf3', 'c6', 'Bf4', 'Qb6', 'b3', 'd5', 'e3', 'Bf5'];
  const nf3LondonAnnotations: Record<number, { commentary?: string; annotation?: string; tacticalMotif?: string; isKeyMove?: boolean }> = {
    4: { commentary: 'Against the quiet 2.Nf3 the wall is the same: c6 first, and see where White\'s bishop goes.', isKeyMove: true },
    6: { commentary: 'The London bishop is met the same way: it has left c1, so hit b2.', isKeyMove: true },
    8: { commentary: 'Now the wall.' },
    10: { commentary: 'This is the London line by another move order; 6.Bd3 Bxd3 7.Qxd3 e6 follows.', isKeyMove: true }
  };

  const nf3LondonLine: RepertoireLine = {
    id: 'black-wall-vs-nf3-bf4',
    name: 'The c6-d5 wall vs 2.Nf3 and 3.Bf4',
    eco: 'A46',
    movesSan: nf3LondonMoves,
    description: 'After 2.Nf3 Black plays 2...c6 and waits. When the bishop comes to f4, ...Qb6, ...d5 and ...Bf5 reach the London line by transposition.',
    keyIdeas: [
      '2...c6 keeps the wall and commits to nothing',
      '...Qb6 as soon as the bishop has left c1',
      'The position after 5...Bf5 is the London line: ...Bxd3 and ...e6 follow'
    ],
    moves: buildMoveChain(nf3LondonMoves, initialFen, nf3LondonAnnotations),
    pgn: toPgn(nf3LondonMoves)
  };

  // Line 6: 2.Nf3 c6 3.c4 d5, transposing into the Slav line
  const nf3SlavMoves = ['d4', 'Nf6', 'Nf3', 'c6', 'c4', 'd5', 'Nc3', 'dxc4', 'a4', 'Bf5'];
  const nf3SlavAnnotations: Record<number, { commentary?: string; annotation?: string; tacticalMotif?: string; isKeyMove?: boolean }> = {
    4: { commentary: 'Against 2.Nf3 the wall is the same: c6 commits to nothing.', isKeyMove: true },
    6: { commentary: 'With c4 on the board this is the Slav: after 4.Nc3 it is the main line by transposition.', isKeyMove: true },
    8: { commentary: 'No e3, so nothing guards c4: take it, as in the main line.' },
    10: { commentary: 'Bishop out before ...e6; from here the Slav line continues with 6.e3 e6 7.Bxc4 Bb4 8.O-O O-O.', isKeyMove: true }
  };

  const nf3SlavLine: RepertoireLine = {
    id: 'black-wall-vs-nf3-c4',
    name: 'The c6-d5 wall vs 2.Nf3 and 3.c4',
    eco: 'D11',
    movesSan: nf3SlavMoves,
    description: 'After 2.Nf3 c6 3.c4 d5 the game is a Slav by transposition: 4.Nc3 reaches the same position as 2.c4 c6 3.Nc3 d5 4.Nf3, and the plan with ...dxc4, ...Bf5 and ...Bb4 is unchanged.',
    keyIdeas: [
      '2...c6; 3.c4 d5 is the Slav by transposition',
      'Take on c4 unless e3 guards it',
      '...Bf5 before ...e6, then ...Bb4 and castle'
    ],
    moves: buildMoveChain(nf3SlavMoves, initialFen, nf3SlavAnnotations),
    pgn: toPgn(nf3SlavMoves)
  };

  // Line 6a: the one exception to ...c6: a knight on c3 prepares e4
  const nc3Moves = ['d4', 'Nf6', 'Nc3', 'd5', 'Bf4', 'Bf5', 'e3', 'c6', 'Nf3', 'e6'];
  const nc3Annotations: Record<number, { commentary?: string; annotation?: string; tacticalMotif?: string; isKeyMove?: boolean }> = {
    4: { commentary: 'The one exception to ...c6: White wants e4, so ...d5 comes at once.', isKeyMove: true },
    6: { commentary: 'Bishop out before ...e6, and it looks at e4.', isKeyMove: true },
    8: { commentary: 'Now ...c6: it keeps the knight out of b5.' },
    10: { commentary: 'The wall is complete, with the bishop outside it.' }
  };

  const nc3Line: RepertoireLine = {
    id: 'black-wall-vs-nc3',
    name: 'The c6-d5 wall vs 2.Nc3',
    eco: 'D00',
    movesSan: nc3Moves,
    description: 'Against 2.Nc3 the d-pawn moves first: 2...c6 would allow 3.e4. After 2...d5 the bishop comes to f5, and ...c6 and ...e6 complete the wall.',
    keyIdeas: [
      'A knight on c3 prepares e4: stop it with ...d5 at once',
      '...Bf5 before ...e6, whatever White plays',
      '...c6 keeps the knight out of b5'
    ],
    moves: buildMoveChain(nc3Moves, initialFen, nc3Annotations),
    pgn: toPgn(nc3Moves)
  };

  // Line 6b: 2.Bg5 c6, and 3.e3 loses the bishop
  const bg5Moves = ['d4', 'Nf6', 'Bg5', 'c6', 'e3', 'Qa5+', 'c3', 'Qxg5'];
  const bg5Annotations: Record<number, { commentary?: string; annotation?: string; tacticalMotif?: string; isKeyMove?: boolean }> = {
    4: { commentary: 'The wall, and the way to a5 is open for the queen.', isKeyMove: true },
    6: { commentary: 'Check, and the bishop on g5 has no guard: e3 cut off its way back.', tacticalMotif: 'A check that hits a loose piece', isKeyMove: true },
    8: { commentary: 'A bishop for nothing.', isKeyMove: true }
  };

  const bg5Line: RepertoireLine = {
    id: 'black-wall-vs-bg5',
    name: 'The c6-d5 wall vs 2.Bg5',
    eco: 'A45',
    movesSan: bg5Moves,
    description: 'Against 2.Bg5 Black plays 2...c6. If White answers 3.e3, the queen checks on a5 and takes the bishop.',
    keyIdeas: ['2...c6 opens the way to a5', '3.e3 loses the bishop to ...Qa5+', 'Otherwise ...d5, and ...Qb6 at b2'],
    moves: buildMoveChain(bg5Moves, initialFen, bg5Annotations),
    pgn: toPgn(bg5Moves)
  };

  // Line 7: the wall against 1.c4, the main line of lesson-black-wall-vs-flank
  const englishMoves = ['c4', 'c6', 'b3', 'd5', 'Bb2', 'Nf6', 'Nf3', 'Bf5', 'e3', 'e6', 'Be2', 'Nbd7', 'O-O', 'Bd6'];
  const englishAnnotations: Record<number, { commentary?: string; annotation?: string; tacticalMotif?: string; isKeyMove?: boolean }> = {
    2: { commentary: 'The c-pawn first: if White takes on d5 later, ...cxd5 keeps a pawn there.', isKeyMove: true },
    4: { commentary: 'Now ...d5, supported by the c6 pawn.' },
    8: { commentary: 'Bishop out before ...e6, as against the London and the Slav; from f5 it watches c2, d3 and e4.', isKeyMove: true },
    10: { commentary: 'Now ...e6 shuts nothing in: the bishop is already outside.' },
    14: { commentary: 'The bishop aims at h2 next to the castled king; castle next. White never played d4, and the plan did not change.', isKeyMove: true }
  };

  const englishLine: RepertoireLine = {
    id: 'black-wall-vs-english',
    name: 'The c6-d5 wall vs 1.c4',
    eco: 'A11',
    movesSan: englishMoves,
    description: 'Against the English Black plays ...c6 first and ...d5 next, so that cxd5 is answered by ...cxd5. After 2.Nc3 d5 3.d4 Nf6 the game is the Slav; without d4 the plan does not change: ...Nf6, ...Bf5 before ...e6, ...Nbd7, ...Bd6 and castle.',
    keyIdeas: [
      '1...c6 first, so cxd5 is answered by ...cxd5',
      '...Bf5 before ...e6, as in every wall line',
      '2.Nc3 d5 3.d4 Nf6 is the Slav by transposition'
    ],
    moves: buildMoveChain(englishMoves, initialFen, englishAnnotations),
    pgn: toPgn(englishMoves)
  };

  // Line 8: 1.Nf3 c6 2.d4 Nf6, the position of 1.d4 Nf6 2.Nf3 c6 (lines 5 and 6 continue from it)
  const retiMoves = ['Nf3', 'c6', 'd4', 'Nf6'];
  const retiAnnotations: Record<number, { commentary?: string; annotation?: string; tacticalMotif?: string; isKeyMove?: boolean }> = {
    2: { commentary: 'The same first move as against 1.c4; ...d5 comes next. After 2.e4 d5 it is the Caro-Kann.', isKeyMove: true },
    4: { commentary: 'The same position as 1.d4 Nf6 2.Nf3 c6: 3.Bf4 leads to the London line, 3.c4 to the Slav.', isKeyMove: true }
  };

  const retiLine: RepertoireLine = {
    id: 'black-wall-vs-reti',
    name: 'The c6-d5 wall vs 1.Nf3',
    eco: 'D02',
    movesSan: retiMoves,
    description: 'Against 1.Nf3 Black plays 1...c6 as well. After 2.d4 Nf6 the position is 1.d4 Nf6 2.Nf3 c6, so the London and Slav lines take over; after 2.e4 d5 it is the Caro-Kann against 2.Nf3.',
    keyIdeas: [
      '1...c6 against 1.Nf3 too',
      '2.d4 Nf6 transposes to the 2.Nf3 lines against 1.d4',
      '2.e4 d5 is the Caro-Kann'
    ],
    moves: buildMoveChain(retiMoves, initialFen, retiAnnotations),
    pgn: toPgn(retiMoves)
  };

  // The Sicilian, the other defence to 1.e4: the main lines of its three lessons
  const sicilian = (id: string, name: string, eco: string, movesSan: string[], description: string, keyIdeas: string[]): RepertoireLine => ({
    id,
    name,
    eco,
    movesSan,
    description,
    keyIdeas,
    moves: buildMoveChain(movesSan, initialFen, {}),
    pgn: toPgn(movesSan),
  });
  const sicilianLines = [
    sicilian(
      'black-sicilian-quiet',
      'Sicilian: White plays Bc4 and d3',
      'B20',
      ['e4', 'c5', 'Bc4', 'g6', 'Nf3', 'Bg7', 'O-O', 'Nc6', 'Nc3', 'e6', 'd3', 'Nge7', 'Be3', 'd5', 'exd5', 'exd5', 'Bb3', 'd4'],
      'Three moves look at d4: ...g6, ...Bg7 and ...Nc6. While the d-pawn stays on d3, ...e6 and ...Nge7 prepare ...d5, which hits the bishop on c4.',
      ['...Nc6 before ...e6', '...d5 hits the bishop on c4', '...d4 attacks the knight on c3 and the bishop on e3']
    ),
    sicilian(
      'black-sicilian-open',
      'Sicilian: White plays d4',
      'B34',
      ['e4', 'c5', 'Nf3', 'g6', 'd4', 'cxd4', 'Nxd4', 'Bg7', 'Nc3', 'Nc6', 'Be3', 'Nf6', 'Bc4', 'O-O'],
      'White takes back on d4 with a piece. The bishop on g7 and the knight on c6 both attack it, and Black castles before anything else.',
      ['Take on d4 at once', '...Bg7 and ...Nc6 attack the knight on d4', 'Castle']
    ),
    sicilian(
      'black-sicilian-c3',
      'Sicilian: White plays c3',
      'B22',
      ['e4', 'c5', 'c3', 'd5', 'exd5', 'Qxd5', 'd4', 'Nc6', 'Nf3', 'Bg4', 'Be2', 'cxd4', 'cxd4', 'e6', 'Nc3', 'Qa5'],
      'The pawn on c3 takes the b1 knight\'s square, so the queen can stand on d5. Black attacks the pawn on d4.',
      ['Strike with ...d5', 'The queen is safe on d5 while a pawn stands on c3', '...Nc6 and ...Bg4 look at d4']
    ),
  ];

  const lines = [advanceLine, classicalLine, ...sicilianLines, slavLine, londonLine, nf3LondonLine, nf3SlavLine, nc3Line, bg5Line, englishLine, retiLine];

  return {
    id: 'repertoire-black-caro-kann-wall',
    color: 'black',
    name: 'Caro-Kann & the c6-d5 Wall',
    description: 'One structure for Black against everything: the pawns go to c6 and d5, the light-squared bishop comes out to f5 before ...e6, and every piece finds its square behind the pawns. Against 1.e4 that is the disciplined Caro-Kann (3...Bf5 and 4...Bf5, never a premature ...Bg4); against 1.d4 the order is ...Nf6, ...c6 and ...d5, which gives the Slav after 2.c4 and a Caro-style set-up against the London and 2.Nf3, with ...d5 first against 2.Nc3; against 1.c4 and 1.Nf3 Black plays ...c6 first and ...d5 next.',
    targetOpponentResponses: ['1.e4 (Caro-Kann Defence or Sicilian)', '1.d4 2.c4 (Slav Defence)', '1.d4 2.Bf4 or 2.Nf3 (London and quiet systems)', '1.d4 2.Nc3 (...d5 at once) and 2.Bg5', '1.c4 and 1.Nf3 (...c6 first, then ...d5)'],
    keyThemes: [
      'Pawns on c6 and d5 against every first move; the light-squared bishop goes to f5 before ...e6',
      'Against 1.d4: ...Nf6, ...c6, ...d5; a knight on c3 before ...d5 means ...d5 at once',
      'Against the Advance 3.e5 play 3...Bf5, not ...Bg4; against 3.Nc3 take on e4 and play 4...Bf5',
      'The Sicilian against 1.e4: ...g6, ...Bg7 and ...Nc6 look at d4, and White\'s d-pawn decides between ...Nf6 and ...d5',
      'Slav after 2.c4: ...c6, ...d5, ...dxc4 unless e3 guards the pawn, and ...Bf5 once 5.a4 has stopped ...b5',
      'London: ...Qb6 hits the loose b2 pawn as soon as the bishop has left c1, then ...d5 and ...Bf5',
      '1.c4 and 1.Nf3: ...c6 first, then ...d5; d4 leads into the Slav and London lines, and without d4 the plan is unchanged'
    ],
    rootFen: initialFen,
    lines,
    pgn: lines.map((l) => l.pgn).join('\n\n'),
    sourceReferences: [
      'TacticsInJuniorOpenings.pdf (Caro-Kann Defense: Trapping the bishop & Removing the guard)',
      'Chess-Openings.pdf (Semi-Open & Closed Games)',
      'kupdf.net_modern-chess-openings-15th-edition.pdf (Caro-Kann & Slav Defence)',
      'hoot65 Chess.com archive (c6-d5 structures, 2026)'
    ]
  };
}

/**
 * Returns all recommended repertoires.
 */
export function getAllRecommendedRepertoires(): RepertoirePlan[] {
  return [getRecommendedWhiteRepertoire(), getRecommendedBlackRepertoire()];
}

/**
 * Find repertoire by ID.
 */
export function getRepertoireById(id: string): RepertoirePlan | undefined {
  return getAllRecommendedRepertoires().find(rep => rep.id === id);
}

/**
 * Matches a game move history against lines in a repertoire plan.
 */
export function findMatchingLine(
  repertoire: RepertoirePlan,
  moveHistorySan: string[]
): { line: RepertoireLine; matchingPlies: number } | null {
  if (!moveHistorySan || moveHistorySan.length === 0) return null;

  let bestMatch: { line: RepertoireLine; matchingPlies: number } | null = null;

  for (const line of repertoire.lines) {
    let matchCount = 0;
    const len = Math.min(line.movesSan.length, moveHistorySan.length);
    for (let i = 0; i < len; i++) {
      if (line.movesSan[i] === moveHistorySan[i]) {
        matchCount++;
      } else {
        break;
      }
    }
    if (matchCount > 0 && (!bestMatch || matchCount > bestMatch.matchingPlies)) {
      bestMatch = { line, matchingPlies: matchCount };
    }
  }

  return bestMatch;
}

/**
 * A node of the repertoire tree: the move that led here, the position after it,
 * and the plan's continuations. Transpositions are merged by position: when two
 * move orders reach the same position, both entry nodes share one `children`
 * array and one `lineIds` array (every line through the position), while each
 * keeps the `san` and annotation of its own move order.
 */
export interface RepertoireNode {
  san: string;
  fen: string;
  children: RepertoireNode[];
  lineIds: string[];
  annotation?: string;
  isStudentMove: boolean;
}

/**
 * Position key: the first four FEN fields (placement, side to move, castling,
 * en passant), so the same position reached by different move orders shares a
 * key. Module A's `canonicalFenKey` additionally normalises the en-passant
 * field; the lead unifies the two after integration.
 */
export function fenKey(fen: string): string {
  return fen.trim().split(/\s+/).slice(0, 4).join(' ');
}

/** The child of `node` whose position matches `fen` (by position key), if any. */
export function findChildByFen(node: RepertoireNode, fen: string): RepertoireNode | undefined {
  const key = fenKey(fen);
  return node.children.find((c) => fenKey(c.fen) === key);
}

/**
 * Build the plan's lines into one tree rooted at `rootFen`, replaying every move
 * with chess.js (an illegal move throws) and merging transpositions by position
 * key. `isStudentMove` is true on moves played by the plan's colour.
 */
export function buildRepertoireTree(plan: RepertoirePlan): RepertoireNode {
  const root: RepertoireNode = { san: '', fen: plan.rootFen, children: [], lineIds: [], isStudentMove: false };
  // One record per position: the continuations and the lines through it are shared by every entry node
  const positions = new Map<string, { children: RepertoireNode[]; lineIds: string[] }>([
    [fenKey(plan.rootFen), { children: root.children, lineIds: root.lineIds }],
  ]);
  const student: 'w' | 'b' = plan.color === 'white' ? 'w' : 'b';

  for (const line of plan.lines) {
    const chess = new Chess(plan.rootFen);
    let node = root;
    if (!root.lineIds.includes(line.id)) root.lineIds.push(line.id);

    for (const move of line.moves) {
      const mover = chess.turn();
      let played;
      try {
        played = chess.move(move.san);
      } catch {
        played = null;
      }
      if (!played) {
        throw new Error(`Illegal move '${move.san}' at ply ${move.ply} in repertoire line '${line.id}'. FEN: ${chess.fen()}`);
      }
      const fen = chess.fen();
      const key = fenKey(fen);

      let child = node.children.find((c) => fenKey(c.fen) === key);
      if (!child) {
        let position = positions.get(key);
        if (!position) {
          position = { children: [], lineIds: [] };
          positions.set(key, position);
        }
        child = {
          san: played.san,
          fen,
          children: position.children,
          lineIds: position.lineIds,
          annotation: move.commentary,
          isStudentMove: mover === student,
        };
        node.children.push(child);
      }
      if (!child.lineIds.includes(line.id)) child.lineIds.push(line.id);
      if (!child.annotation && move.commentary) child.annotation = move.commentary;
      node = child;
    }
  }

  return root;
}
