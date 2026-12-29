import { CurriculumLesson } from '../types/curriculum';
import { buildVerifiedLesson } from './builder';

/**
 * The French pawn chain, White's pawns on d4 and e5 against d5 and e6, after it stands: what it points at and
 * what guards its base. It goes on from the French Advance (frenchAdvanceForWhiteLesson, openings.ts), and the
 * same position comes from the Sicilian with ...e6 (antiSicilian.ts). The Caro-Kann Advance is the chain from
 * Black's side.
 *
 * hoot65 reached the chain as White in 19 games of the last year, 12 points, but in only 2 of the 17 French
 * games. The lines here did not occur, so no reply has a count. The facts are replayed by
 * tests/unit/curriculum/french-chain.spec.ts. Evaluations are Stockfish 19's at depth 16 to 20, in pawns, from
 * White's side.
 */
export const frenchChainLesson: CurriculumLesson = buildVerifiedLesson({
  id: 'lesson-white-french-chain',
  title: 'The French Chain: What It Points At',
  subtitle: 'The pawn on e5 took a square from the black knight. Which one?',
  category: 'opening',
  sourceBook: 'Chess.com Live Archive',
  author: 'hoot65 Diagnostic Analysis',
  publicationYear: 2026,
  eco: 'C02',
  targetColor: 'white',
  targetRatingBand: 'beginner',
  relevance: 'core',
  startPly: 9,
  description:
    'You know this pawn chain better than you think: d4 and e5 against d5 and e6 stood on your board in 19 games of the last year, and you scored 12 points. But only 2 of those were French games; the others began as a Scandinavian, a Caro-Kann or something else. The chain points at the king\'s side. The pawn on e5 keeps the black knight off f6, and without a knight on f6 only the king guards h7. So the plan is always the same: guard the base on d4, develop, and look at h7 when Black castles.',
  thematicObjective: 'Guard d4. When Black trades on d4, the knight gets c3 and the bishop d3. When Black castles, look at Bxh7+ with Ng5+ and Qh5.',
  keyTacticalMotif: 'The bishop sacrifice on h7: Bxh7+, Ng5+ and Qh5',
  planMilestones: [{ kind: 'castle' }],
  moves: [
    { san: 'e4', isUserMove: true },
    { san: 'e6', isUserMove: false },
    { san: 'd4', isUserMove: true },
    { san: 'd5', isUserMove: false },
    { san: 'e5', isUserMove: true },
    { san: 'c5', isUserMove: false },
    { san: 'c3', isUserMove: true },
    { san: 'Nc6', isUserMove: false },
    { san: 'Nf3', isUserMove: true, annotation: 'The chain stands, and three pieces guard d4. Your Sicilian with ...e6 leads to this position too.' },
    {
      san: 'cxd4',
      isUserMove: false,
      annotation: 'Black trades at once. That gives your knight the square c3.',
      alternatives: {
        Bd7: [
          { san: 'Be2', isUserMove: true, annotation: 'Develop. With the bishop on d3 the queen would no longer guard d4.', hintTheme: 'Develop, but keep d4 guarded' },
          {
            san: 'Nge7',
            isUserMove: false,
            alternatives: {
              f6: [{ san: 'O-O', isUserMove: true, annotation: 'Black hits the tip of the chain. Castle: the open lines help the side that is ready (Stockfish +0.4).', hintTheme: 'Black opens the centre: is your king safe?' }],
            },
          },
          { san: 'O-O', isUserMove: true, annotation: 'Castle. The knight on its way to f5 is no threat yet.' },
          { san: 'cxd4', isUserMove: false },
          { san: 'cxd4', isUserMove: true, annotation: 'Take back with the pawn: the chain stands.', hintTheme: 'Take back with the pawn' },
          { san: 'Nf5', isUserMove: false },
          { san: 'Nc3', isUserMove: true, annotation: 'The c-pawn has left c3, so the knight gets its best square (Stockfish +0.3).', hintTheme: 'Which square did the trade give you?', accept: { san: ['Na3'] } },
        ],
        Nge7: [
          { san: 'Na3', isUserMove: true, annotation: 'The knight wants to go to f5 and hit d4. Yours goes to c2 and guards it: the fourth guard.', hintTheme: 'A fourth guard for d4' },
          { san: 'Nf5', isUserMove: false },
          { san: 'Nc2', isUserMove: true, annotation: 'Now d4 stands like a rock (Stockfish +0.4).', hintTheme: 'A fourth guard for d4' },
        ],
        Nh6: [
          { san: 'Bxh6', isUserMove: true, annotation: 'Take: Black\'s king\'s side is broken for good. Watch b2 now.', hintTheme: 'Break the king\'s side' },
          {
            san: 'gxh6',
            isUserMove: false,
            alternatives: {
              Qb6: [{ san: 'Bc1', isUserMove: true, annotation: 'Black hits b2 instead of taking back. Go home: you keep the knight and the pawn (Stockfish +6.8).', hintTheme: 'What does the queen hit?' }],
            },
          },
          { san: 'Bb5', isUserMove: true, annotation: 'Pin the knight that hits d4 (Stockfish +0.7).', hintTheme: 'Pin the attacker of d4', accept: { san: ['Be2', 'Qd2'] } },
        ],
        f6: [
          { san: 'Bb5', isUserMove: true, annotation: 'Black hits the tip on e5. Pin the knight that hits it too.', hintTheme: 'Pin the attacker of e5' },
          {
            san: 'fxe5',
            isUserMove: false,
            alternatives: {
              Bd7: [{ san: 'O-O', isUserMove: true, annotation: 'Castle: the centre is about to open (Stockfish +0.8).', accept: { san: ['Bxc6'] } }],
            },
          },
          { san: 'Nxe5', isUserMove: true, annotation: 'The knight stands in the middle, and the pinned one cannot take it (Stockfish +1.7).', hintTheme: 'Can the pinned knight take?' },
        ],
        Be7: [{ san: 'Bd3', isUserMove: true, annotation: 'Nothing hits d4 yet a third time, so the bishop may look at h7 (Stockfish +0.6).', hintTheme: 'Look at h7', accept: { san: ['Be2', 'a3'] } }],
        c4: [{ san: 'b3', isUserMove: true, annotation: 'Black closed the side and took the pressure off d4. Hit the tip of his chain (Stockfish +0.9).', hintTheme: 'Hit the tip of Black\'s chain', accept: { san: ['Be2', 'Qc2'] } }],
      },
    },
    { san: 'cxd4', isUserMove: true, annotation: 'Take back with the pawn: the chain stands.', hintTheme: 'Take back with the pawn' },
    {
      san: 'Bb4+',
      isUserMove: false,
      annotation: 'A natural check. But this bishop leaves the king\'s side.',
      alternatives: {
        Nge7: [{ san: 'Nc3', isUserMove: true, annotation: 'The trade gave you this square.', hintTheme: 'Which square did the trade give you?', accept: { san: ['Na3', 'Bb5'] } }],
        Qb6: [{ san: 'Nc3', isUserMove: true, annotation: 'Develop. Na4 will hit the queen (Stockfish +0.7).', hintTheme: 'Which square did the trade give you?', accept: { san: ['a3'] } }],
        Bd7: [{ san: 'Nc3', isUserMove: true, annotation: 'The trade gave you this square (Stockfish +0.9).', hintTheme: 'Which square did the trade give you?' }],
        f6: [{ san: 'Nc3', isUserMove: true, annotation: 'Develop first; the tip on e5 is guarded twice.', hintTheme: 'Which square did the trade give you?', accept: { san: ['Bd3', 'Bb5'] } }],
      },
    },
    { san: 'Nc3', isUserMove: true, annotation: 'Block and develop.', hintTheme: 'Block and develop' },
    {
      san: 'Nge7',
      isUserMove: false,
      annotation: 'The knight cannot go to f6: the pawn on e5 sees to that.',
      alternatives: {
        Bd7: [{ san: 'Bd3', isUserMove: true, annotation: 'Look at h7. Only one black piece attacks d4, and the knight on f3 guards it (Stockfish +1).', hintTheme: 'Look at h7' }],
      },
    },
    { san: 'Bd3', isUserMove: true, annotation: 'Look at h7. After castling only the king guards it.', hintTheme: 'What will guard h7 after castling?' },
    {
      san: 'O-O',
      isUserMove: false,
      annotation: 'It looks safe. It loses.',
      alternatives: {
        Nf5: [{ san: 'O-O', isUserMove: true, annotation: 'Now a knight guards the king. Castle; you have the space (Stockfish +1.2).', accept: { san: ['a3', 'h4', 'Bg5'] } }],
        Bd7: [{ san: 'O-O', isUserMove: true, annotation: 'Castle and wait: if Black castles too, h7 is loose.', accept: { san: ['h4', 'Bd2'] } }],
        h6: [{ san: 'O-O', isUserMove: true, annotation: 'Black saw it coming. Castle; you have the space (Stockfish +1.2).', accept: { san: ['h4', 'h3'] } }],
      },
    },
    {
      san: 'Bxh7+',
      isUserMove: true,
      annotation: 'The classic sacrifice. Check three things first: no black knight can come to f6, your knight reaches g5, your queen reaches h5.',
      hintTheme: 'No knight on f6: what is loose?',
    },
    {
      san: 'Kxh7',
      isUserMove: false,
      alternatives: {
        Kh8: [{ san: 'Ng5', isUserMove: true, annotation: 'A pawn up, and Qh5 is coming (Stockfish +7).', hintTheme: 'Bring the knight', accept: { san: ['Bc2', 'Bb1', 'a3'] } }],
      },
    },
    { san: 'Ng5+', isUserMove: true, annotation: 'The knight comes with check and opens the way for the queen.', hintTheme: 'Bring the knight with check' },
    {
      san: 'Kg8',
      isUserMove: false,
      alternatives: {
        Kg6: [
          { san: 'h4', isUserMove: true, annotation: 'The king came out. h5+ is the threat (Stockfish +3.6).', hintTheme: 'Bring one more attacker' },
          { san: 'Nf5', isUserMove: false },
          { san: 'h5+', isUserMove: true, annotation: 'The pawn drives the king on.', hintTheme: 'Go on with check' },
          { san: 'Kh6', isUserMove: false },
          { san: 'Nxf7+', isUserMove: true, annotation: 'Check from the knight and from the bishop on c1: the queen on d8 falls (Stockfish +8).', hintTheme: 'A double check' },
        ],
        Kh8: [
          { san: 'Qh5+', isUserMove: true, annotation: 'Check on the open h-file.', hintTheme: 'Bring the queen' },
          { san: 'Kg8', isUserMove: false },
          { san: 'Qh7#', isUserMove: true, annotation: 'Mate: the knight guards the queen.', hintTheme: 'Finish it' },
        ],
        Kh6: [{ san: 'Qg4', isUserMove: true, annotation: 'The knight moves next and the bishop on c1 gives check: mate is near.', hintTheme: 'Prepare a discovered check', accept: { san: ['Qd3', 'Nxf7+', 'Nxe6+'] } }],
      },
    },
    { san: 'Qh5', isUserMove: true, annotation: 'The threat is mate on h7.', hintTheme: 'Bring the queen' },
    {
      san: 'Re8',
      isUserMove: false,
      annotation: 'The king makes room on f8.',
      alternatives: {
        Nf5: [{ san: 'Qh7#', isUserMove: true, annotation: 'Mate: the knight on g5 guards the queen, and the rook on f8 blocks the king.', hintTheme: 'Finish it' }],
      },
    },
    { san: 'Qh7+', isUserMove: true, annotation: 'Drive the king out.', hintTheme: 'Drive the king out' },
    { san: 'Kf8', isUserMove: false },
    { san: 'Qh8+', isUserMove: true, annotation: 'Again with check.', hintTheme: 'Every move with check' },
    { san: 'Ng8', isUserMove: false },
    { san: 'Nh7+', isUserMove: true, annotation: 'The knight clears the way for the bishop on c1.', hintTheme: 'Clear the way for the last piece' },
    { san: 'Ke7', isUserMove: false },
    { san: 'Bg5+', isUserMove: true, annotation: 'The last piece joins with check, and the black queen stands behind her king (Stockfish +7).', hintTheme: 'The last piece joins' },
  ],
  exercises: [
    {
      id: 'ex-french-chain-queen-d4',
      title: 'The Pawn That Bites',
      // 1.e4 e6 2.d4 d5 3.e5 c5 4.c3 Nc6 5.Nf3 Qb6 6.Bd3 cxd4 7.cxd4 Nxd4 8.Nxd4 Qxd4
      fen: 'r1b1kbnr/pp3ppp/4p3/3pP3/3q4/3B4/PP3PPP/RNBQK2R w KQkq - 0 9',
      turn: 'w',
      difficultyRating: 2,
      prompt: 'White to play. Black took the pawn on d4 with the queen. What does White play?',
      solutionSan: ['Bb5+'],
      explanation:
        '9.Bb5+ is check, and the bishop has left the d-file: the queen on d1 now looks at the queen on d4. Whatever Black answers, 10.Qxd4 takes her (Stockfish +9).',
    },
    {
      id: 'ex-french-chain-bxf6',
      title: 'Which Piece Guards the King?',
      // Your game: 1.e4 d5 2.e5 Bf5 3.d4 e6 4.Nc3 c5 5.Bd3 Bxd3 6.Qxd3 c4 7.Qg3 f6 8.Nf3 h5 9.exf6 Nxf6 10.Bg5 Be7 11.Ne5 Nbd7
      fen: 'r2qk2r/pp1nb1p1/4pn2/3pN1Bp/2pP4/2N3Q1/PPP2PPP/R3K2R w KQkq - 4 12',
      turn: 'w',
      difficultyRating: 3,
      prompt: 'White to play. Black\'s king is still on e8, and the square g6 is weak. What does White play?',
      solutionSan: ['Bxf6'],
      explanation:
        '12.Bxf6 wins (Stockfish +7). Whatever takes back on f6, 13.Qg6+ follows. After 13...Kf8 14.Qf7 is mate, and after 12...Bxf6 13.Qg6+ Ke7 14.Qf7+ Kd6 15.Nb5 is mate. Black\'s best is to give the knight on f6. In your game you went for the fork with 12.Ng6, and the attack was over.',
    },
  ],
});
