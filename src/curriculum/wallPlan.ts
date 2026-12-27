import { CurriculumLesson } from '../types/curriculum';
import { buildVerifiedLesson } from './builder';

/**
 * Black against 1.d4: the c6-d5 wall, reached from hoot65's own 1...Nf6 (51 of the last year's 56 games).
 * Until 2026-12-27 these three lessons began with 1...d5, which hoot65 had played once in the year.
 *
 * One order serves everything: ...Nf6, ...c6, ...d5. One exception: a knight on c3 prepares e4, so 2.Nc3 is
 * met by 2...d5 at once. The bishop comes out before ...e6, as in the Caro-Kann.
 *
 * `frequency` counts hoot65's games of the last year (25 December 2025 to 25 December 2026). White's second and
 * third moves are counted over the 51 games with 1.d4 Nf6, whatever Black's second move was: hoot65 mostly
 * played ...d6 where the lessons play ...c6, and the opponents are the same. Later moves are counted by
 * position. After 2.Nc3 d5 nothing is counted, because hoot65 has not played it yet. A reply without a count
 * weighs 1. Counts and points are replayed by tests/unit/curriculum/wall-plan.spec.ts. Evaluations are Stockfish
 * 19's at depth 16 to 20, in pawns, from Black's side: a plus is good for you.
 */

const SOURCE = {
  sourceBook: 'Chess.com Live Archive',
  author: 'hoot65 Diagnostic Analysis',
  publicationYear: 2026,
  category: 'opening' as const,
  targetColor: 'black' as const,
  targetRatingBand: 'beginner' as const,
  relevance: 'core' as const,
};

/** The other first moves hoot65 has tried. */
const AGAINST_D4 = {
  d5: '1...d5 can reach the same wall. This course starts with your own move, 1...Nf6: 51 of your 56 games against 1.d4 in the last year.',
  c6: '1...c6 can reach the same wall. This course starts with your own move, 1...Nf6: 51 of your 56 games against 1.d4 in the last year.',
};
const FIRST = 'Your own move. It stops e4 for now; ...c6 and ...d5 come next.';

export const londonWallLesson: CurriculumLesson = buildVerifiedLesson({
  ...SOURCE,
  id: 'lesson-black-wall-vs-london',
  title: 'The Wall Against the London',
  subtitle: 'The bishop has left c1: what did it guard?',
  eco: 'A45',
  description:
    'The London is what you meet most after 1.d4: 21 of your 56 games in the last year, 10 points. Keep your 1...Nf6 and play ...c6, which gives the queen the square b6. The bishop has left c1, so nothing guards b2, and White has to answer. Then comes the wall you know from the Caro-Kann: ...d5, ...Bf5, ...e6. Your usual ...d6 is just as sound here (you had it in all 21 games); the wall gives you one structure to learn instead of two. Three exercises come from those games.',
  thematicObjective: '...Nf6, ...c6, then ...Qb6 at b2. After that the wall: ...d5, ...Bf5, ...e6, and castle.',
  keyTacticalMotif: 'The b2 pawn after the bishop has left c1; a queen on a5 that sees g5 when the e-pawn steps forward',
  planMilestones: [{ kind: 'castle' }],
  moves: [
    { san: 'd4', isUserMove: false },
    { san: 'Nf6', isUserMove: true, annotation: FIRST, wrongMoveFeedback: AGAINST_D4 },
    { san: 'Bf4', isUserMove: false, frequency: 21, annotation: 'The London. The bishop has left c1.' },
    {
      san: 'c6',
      isUserMove: true,
      annotation: 'The first stone of the wall, and a square for the queen on b6.',
      hintTheme: 'Build the wall from the c-pawn',
      wrongMoveFeedback: {
        d6: '2...d6 is sound, and you know it well. This course plays ...c6 first, so the pawn can still go to d5 and the queen to b6.',
      },
    },
    {
      san: 'e3',
      isUserMove: false,
      frequency: 13,
      alternatives: {
        Nf3: [
          { san: 'Qb6', isUserMove: true, frequency: 5, annotation: 'The bishop has left c1: hit b2.', hintTheme: 'What did the c1 bishop guard?' },
          {
            san: 'b3',
            isUserMove: false,
            alternatives: {
              Qc1: [
                { san: 'd5', isUserMove: true, annotation: 'The queen has gone to c1 to guard a pawn. Now the wall.' },
                { san: 'e3', isUserMove: false },
                { san: 'Bf5', isUserMove: true, annotation: 'Out before ...e6.', hintTheme: 'Bishop out before ...e6' },
              ],
            },
          },
          { san: 'd5', isUserMove: true, annotation: 'White has spent a move on b2. Now the wall.' },
          { san: 'e3', isUserMove: false },
          { san: 'Bf5', isUserMove: true, annotation: 'Out before ...e6.', hintTheme: 'Bishop out before ...e6' },
        ],
        c3: [
          { san: 'Qb6', isUserMove: true, frequency: 2, annotation: 'The bishop has left c1: hit b2.', hintTheme: 'What did the c1 bishop guard?' },
          { san: 'Qb3', isUserMove: false, annotation: 'White guards b2 and offers a trade.' },
          {
            san: 'd5',
            isUserMove: true,
            annotation: 'Leave the queens. If White takes on b6, your a-pawn takes back and the a8 rook has an open file.',
            hintTheme: 'Who gains if the queens are traded?',
          },
          {
            san: 'e3',
            isUserMove: false,
            alternatives: {
              Qxb6: [{ san: 'axb6', isUserMove: true, annotation: 'The a-file is open for the rook (Stockfish +0.2).' }],
            },
          },
          { san: 'Bf5', isUserMove: true, annotation: 'Out before ...e6.', hintTheme: 'Bishop out before ...e6' },
        ],
        Nc3: [
          { san: 'd5', isUserMove: true, annotation: 'A knight on c3 prepares e4: stop it.', hintTheme: 'What does a knight on c3 prepare?' },
          { san: 'e3', isUserMove: false },
          { san: 'Bf5', isUserMove: true, annotation: 'Out before ...e6.', hintTheme: 'Bishop out before ...e6' },
          { san: 'Nf3', isUserMove: false },
          { san: 'e6', isUserMove: true, annotation: 'The wall is complete, with the bishop outside it.', accept: { san: ['Nbd7'] } },
        ],
      },
    },
    {
      san: 'Qb6',
      isUserMove: true,
      annotation: 'The bishop has left c1: hit b2. White has to spend a move on it.',
      hintTheme: 'What did the c1 bishop guard?',
      arrows: [{ from: 'b6', to: 'b2', color: 'red' }],
      wrongMoveFeedback: {
        d6: '3...d6 is just as sound: you had the pawn on d6 in all 21 London games. This course hits b2 first and then puts the pawn on d5, as in the Caro-Kann.',
        d5: '3...d5 is sound, but it leaves b2 alone. Hit the pawn first, while nothing guards it; ...d5 comes next.',
      },
    },
    {
      san: 'b3',
      isUserMove: false,
      alternatives: {
        Qc1: [
          { san: 'd5', isUserMove: true, annotation: 'The queen has gone to c1 to guard a pawn. Now the wall.' },
          { san: 'Nf3', isUserMove: false },
          { san: 'Bf5', isUserMove: true, annotation: 'Out before ...e6.', hintTheme: 'Bishop out before ...e6' },
          { san: 'c4', isUserMove: false },
          { san: 'e6', isUserMove: true, annotation: 'The wall is complete, with the bishop outside it.' },
          { san: 'c5', isUserMove: false },
          { san: 'Qd8', isUserMove: true, annotation: 'The queen goes home. She has done her work: the white queen stands on c1.', hintTheme: 'The queen is attacked: which square is calm?' },
        ],
        Nf3: [
          { san: 'Qxb2', isUserMove: true, annotation: 'White left b2 alone: take it.', hintTheme: 'Take what is free' },
          { san: 'Nbd2', isUserMove: false },
          { san: 'Qb6', isUserMove: true, annotation: 'Take the pawn and go home, before Rb1 or Nc4 can hit the queen.', hintTheme: 'Bring the queen home', accept: { san: ['Nd5', 'd6', 'd5'] } },
        ],
        Bd3: [
          { san: 'Qxb2', isUserMove: true, frequency: 1, annotation: 'White left b2 alone: take it (Stockfish +0.2).', hintTheme: 'Take what is free' },
          { san: 'Nd2', isUserMove: false, frequency: 1 },
          { san: 'Qb6', isUserMove: true, annotation: 'Take the pawn and go home, before Rb1 or Nc4 can hit the queen.', hintTheme: 'Bring the queen home', accept: { san: ['Nd5', 'Qa3'] } },
        ],
        Nc3: [
          { san: 'Qxb2', isUserMove: true, annotation: 'Take it: the knight on c3 has lost its pawn cover too (Stockfish +0.9).', hintTheme: 'Take what is free' },
          { san: 'Nge2', isUserMove: false },
          { san: 'Qb6', isUserMove: true, annotation: 'Go home with the pawn.', hintTheme: 'Bring the queen home', accept: { san: ['Qa3', 'Qb4', 'd5'] } },
        ],
      },
    },
    {
      san: 'd5',
      isUserMove: true,
      annotation: 'White has spent a move on b2. Now the wall.',
      wrongMoveFeedback: {
        d6: '4...d6 is just as sound. This course puts the pawn on d5, as in the Caro-Kann.',
      },
    },
    {
      san: 'Nf3',
      isUserMove: false,
      alternatives: {
        Bd3: [
          { san: 'Bg4', isUserMove: true, annotation: 'White took f5 away, so the bishop goes to g4 and hits the queen.', hintTheme: 'f5 is taken: where else?', accept: { san: ['g6', 'c5'] } },
        ],
      },
    },
    {
      san: 'Bf5',
      isUserMove: true,
      annotation: 'Out before ...e6.',
      hintTheme: 'Bishop out before ...e6',
      wrongMoveFeedback: {
        e6: '5...e6 shuts the c8 bishop in. Bring it to f5 first; ...e6 comes next.',
      },
    },
    { san: 'Bd3', isUserMove: false, annotation: 'White offers a trade.' },
    { san: 'Bxd3', isUserMove: true, annotation: 'Take: White\'s attacking bishop is gone.', hintTheme: 'Trade the bishop that attacks' },
    { san: 'Qxd3', isUserMove: false },
    { san: 'e6', isUserMove: true, annotation: 'The wall is complete: c6, d5, e6.' },
    { san: 'O-O', isUserMove: false },
    { san: 'Nbd7', isUserMove: true, annotation: 'Develop. c6 stays free for the pawn.' },
    { san: 'c4', isUserMove: false },
    { san: 'Be7', isUserMove: true, annotation: 'The f4 bishop covers d6, so e7 is the square.' },
    { san: 'Nc3', isUserMove: false },
    { san: 'O-O', isUserMove: true, annotation: 'Castled behind the wall. White is a little better at most (Stockfish -0.3).' },
  ],
  exercises: [
    {
      id: 'ex-london-queen-pin',
      title: 'Guarding b2 the Wrong Way',
      // By another move order: 1.d4 d5 2.Bf4 c6 3.e3 Bf5 4.Nf3 e6 5.Bd3 Bxd3 6.Qxd3 Qb6 7.Qc3
      fen: 'rn2kbnr/pp3ppp/1qp1p3/3p4/3P1B2/2Q1PN2/PPP2PPP/RN2K2R b KQkq - 2 7',
      turn: 'b',
      difficultyRating: 2,
      prompt: 'Black to play. White answered ...Qb6 by guarding b2 with 7.Qc3. What does Black play?',
      solutionSan: ['Bb4'],
      explanation:
        '7...Bb4 pins the queen to the king on e1 (d2 is empty). The queen can only take on b4, where the b6 queen takes back with check, or step to d2, where the bishop takes it: either way White loses the queen for a bishop. 7.b3 or 7.Qc2 deal with b2 safely.',
    },
    {
      id: 'ex-london-fifth-rank',
      title: 'The Fifth Rank',
      // Your game: 1.d4 Nf6 2.Bf4 d6 3.e3 c6 4.Bd3 Bg4 5.Nf3 Nbd7 6.h3 Bxf3 7.Qxf3 e5 8.dxe5 dxe5 9.Bg5
      fen: 'r2qkb1r/pp1n1ppp/2p2n2/4p1B1/8/3BPQ1P/PPP2PP1/RN2K2R b KQkq - 1 9',
      turn: 'b',
      difficultyRating: 3,
      prompt: 'Black to play. The bishop went from f4 to g5. What does Black play?',
      solutionSan: ['Qa5+', 'c3', 'e4'],
      explanation:
        '9...Qa5+ comes with check, and only the pawn on e5 stands between the queen and the bishop on g5. After any answer 10...e4 opens the fifth rank: the pawn hits the queen on f3 and the bishop on d3, and the queen hits g5. White loses a piece (Stockfish +6). In your game you played 9...Be7.',
    },
    {
      id: 'ex-london-fifth-rank-take',
      title: 'The Line You Opened',
      // Your game: 1.d4 Nf6 2.Bf4 c6 3.Nf3 d6 4.e3 Bg4 5.h3 Bxf3 6.Qxf3 Nbd7 7.Bd3 e5 8.Bg5 Qa5+ 9.c3 e4 10.Bxe4
      fen: 'r3kb1r/pp1n1ppp/2pp1n2/q5B1/3PB3/2P1PQ1P/PP3PP1/RN2K2R b KQkq - 0 10',
      turn: 'b',
      difficultyRating: 2,
      prompt: 'Black to play. White took on e4 with the bishop. Which piece do you take?',
      solutionSan: ['Qxg5'],
      explanation:
        '10...Qxg5 wins a bishop (Stockfish +5). Your own ...e4 opened the fifth rank from a5 to g5. In your game you took the other bishop with 10...Nxe4, and 11.Qxe4+ came with check: White was winning.',
    },
    {
      id: 'ex-london-e5-fork',
      title: 'Two Steps for the e-Pawn',
      // Your game: 1.d4 Nf6 2.Bf4 c6 3.e3 d6 4.Bd3 Bg4 5.Nf3 Nbd7 6.O-O Qb6 7.b3
      fen: 'r3kb1r/pp1npppp/1qpp1n2/8/3P1Bb1/1P1BPN2/P1P2PPP/RN1Q1RK1 b kq - 0 7',
      turn: 'b',
      difficultyRating: 3,
      prompt: 'Black to play. The f3 knight is pinned. What does Black play?',
      solutionSan: ['e5', 'dxe5', 'dxe5', 'Bg3', 'e4'],
      explanation:
        '7...e5 hits the bishop on f4 and has a second step in mind: after 8.dxe5 dxe5 9.Bg3 the pawn goes to e4 and forks the bishop on d3 and the pinned knight. White loses a piece (Stockfish +5). In your game you played 7...Nd5.',
    },
  ],
});

export const slavWallLesson: CurriculumLesson = buildVerifiedLesson({
  ...SOURCE,
  id: 'lesson-black-slav-wall',
  title: 'The Wall Against 2.c4 (Slav)',
  subtitle: 'What guards c4?',
  eco: 'D17',
  description:
    'Against 2.c4 you scored 3 points in 11 games in the last year, 27% against 45% over all your 1.d4 games. Your first two moves are right: 1...Nf6 and 2...c6. The third should be ...d5. It puts the pawn next to c6, where White can no longer push past it, and it attacks c4. One question then decides your next move: does White guard c4 with e3? If not, take it, and hold it with ...b5. If yes, bring the bishop out to f5 before ...e6.',
  thematicObjective: '...Nf6, ...c6, ...d5. No e3: take on c4. After e3: ...Bf5, then ...e6.',
  keyTacticalMotif: 'The c4 pawn that nothing guards; the bishop outside the pawn chain',
  planMilestones: [{ kind: 'castle' }],
  moves: [
    { san: 'd4', isUserMove: false },
    { san: 'Nf6', isUserMove: true, annotation: FIRST, wrongMoveFeedback: AGAINST_D4 },
    { san: 'c4', isUserMove: false, frequency: 11, annotation: 'White wants the whole centre.' },
    {
      san: 'c6',
      isUserMove: true,
      annotation: 'Prepare ...d5, so that a pawn takes back there.',
      hintTheme: 'Build the wall from the c-pawn',
      wrongMoveFeedback: {
        d5: '2...d5 comes one move early: after 3.cxd5 no pawn takes back, and 3...Nxd5 4.e4 or 3...Qxd5 4.Nc3 gains a move for White. First ...c6.',
        d6: '2...d6 leaves White the centre. Your 3 games with it brought 1 point. Play ...c6 and then ...d5.',
      },
    },
    {
      san: 'Nc3',
      isUserMove: false,
      frequency: 7,
      alternatives: {
        Nf3: [
          { san: 'd5', isUserMove: true, frequency: 2, annotation: 'The wall.', hintTheme: 'Claim the centre' },
          {
            san: 'Nc3',
            isUserMove: false,
            annotation: 'The same position as 3.Nc3 d5 4.Nf3.',
            alternatives: {
              e3: [
                { san: 'Bf5', isUserMove: true, annotation: 'e3 guards c4 and shuts in White\'s own bishop. Yours comes out.', hintTheme: 'Bishop out before ...e6' },
                {
                  san: 'Nc3',
                  isUserMove: false,
                  alternatives: {
                    Qb3: [{ san: 'Qb6', isUserMove: true, annotation: 'The bishop has left b7. Guard it and offer a trade.', hintTheme: 'What did the c8 bishop guard?', accept: { san: ['Qc7'] } }],
                  },
                },
                { san: 'e6', isUserMove: true, annotation: 'The wall is complete, with the bishop outside it.', accept: { san: ['Nbd7', 'a6'] } },
              ],
              Bf4: [
                { san: 'dxc4', isUserMove: true, frequency: 1, annotation: 'No e3: take it.', hintTheme: 'What guards c4?' },
                { san: 'e3', isUserMove: false, frequency: 1 },
                { san: 'b5', isUserMove: true, annotation: 'Hold the pawn (Stockfish +0.4).', hintTheme: 'Keep the extra pawn' },
                { san: 'a4', isUserMove: false },
                { san: 'e6', isUserMove: true, annotation: 'Let White take on b5: your c-pawn takes back.', hintTheme: 'Who takes back on b5?' },
              ],
              cxd5: [
                { san: 'cxd5', isUserMove: true, frequency: 1, annotation: 'Take back with the c-pawn.' },
                { san: 'Nc3', isUserMove: false, frequency: 1 },
                { san: 'Nc6', isUserMove: true, annotation: 'With the c-pawn gone, the knight gets its best square.' },
                { san: 'Bf4', isUserMove: false },
                { san: 'Bf5', isUserMove: true, annotation: 'Out before ...e6.', hintTheme: 'Bishop out before ...e6', accept: { san: ['a6'] } },
              ],
            },
          },
          { san: 'dxc4', isUserMove: true, annotation: 'No e3: take it.', hintTheme: 'What guards c4?' },
        ],
        d5: [
          { san: 'cxd5', isUserMove: true, frequency: 1, annotation: 'Take: the pawn has run too far.' },
          { san: 'cxd5', isUserMove: false },
          {
            san: 'e6',
            isUserMove: true,
            annotation: 'Hit the pawn again. It has moved twice and has no friends.',
            hintTheme: 'Attack the pawn that went too far',
          },
          {
            san: 'Nc3',
            isUserMove: false,
            alternatives: {
              dxe6: [{ san: 'fxe6', isUserMove: true, annotation: 'Take toward the centre: ...d5 comes next (Stockfish +0.5).', hintTheme: 'Take toward the centre' }],
            },
          },
          { san: 'Bb4', isUserMove: true, annotation: 'Pin the knight that guards d5.', hintTheme: 'Pin the guard' },
          { san: 'dxe6', isUserMove: false },
          { san: 'fxe6', isUserMove: true, annotation: 'Take toward the centre: ...d5 comes next.', hintTheme: 'Take toward the centre', accept: { san: ['dxe6'] } },
        ],
        c5: [
          { san: 'b6', isUserMove: true, frequency: 1, annotation: 'Break the chain at its tip.', hintTheme: 'Attack the pawn that went too far' },
          {
            san: 'cxb6',
            isUserMove: false,
            alternatives: {
              b4: [
                {
                  san: 'a5',
                  isUserMove: true,
                  frequency: 1,
                  annotation: 'Hit the pawn that holds c5 (Stockfish +1.7).',
                  hintTheme: 'Hit the base of the chain',
                  wrongMoveFeedback: {
                    b5: '4...b5 was your move in this position. It locks the queenside and leaves White the extra space. 4...a5 breaks the chain: b4 holds c5, so hit b4.',
                  },
                },
              ],
            },
          },
          { san: 'axb6', isUserMove: true, annotation: 'The a8 rook has an open file, and White has lost time.' },
        ],
        e3: [
          { san: 'd5', isUserMove: true, annotation: 'The wall.', hintTheme: 'Claim the centre' },
          { san: 'Nf3', isUserMove: false },
          { san: 'Bf5', isUserMove: true, annotation: 'e3 guards c4 and shuts in White\'s own bishop. Yours comes out.', hintTheme: 'Bishop out before ...e6' },
        ],
      },
    },
    {
      san: 'd5',
      isUserMove: true,
      annotation: 'The wall. The pawn stops e4 and attacks c4.',
      hintTheme: 'Claim the centre',
      wrongMoveFeedback: {
        Qa5: '3...Qa5 develops the queen before the wall stands: White gets e4 and is almost a pawn better (Stockfish -0.9). Play ...d5.',
        d6: '3...d6 allows 4.e4, and White has the whole centre (Stockfish -0.8). Play ...d5.',
      },
    },
    {
      san: 'Nf3',
      isUserMove: false,
      alternatives: {
        e3: [
          { san: 'Bf5', isUserMove: true, frequency: 1, annotation: 'e3 guards c4 and shuts in White\'s own bishop. Yours comes out.', hintTheme: 'Bishop out before ...e6' },
          {
            san: 'Nf3',
            isUserMove: false,
            alternatives: {
              Qb3: [{ san: 'Qb6', isUserMove: true, annotation: 'The bishop has left b7. Guard it and offer a trade (Stockfish 0.0).', hintTheme: 'What did the c8 bishop guard?' }],
              cxd5: [
                { san: 'cxd5', isUserMove: true, annotation: 'Take back with the c-pawn.' },
                { san: 'Qb3', isUserMove: false },
                {
                  san: 'Bc8',
                  isUserMove: true,
                  annotation: 'White hits b7 and d5 at once. The bishop goes home and guards b7; nothing is lost.',
                  hintTheme: 'What did the c8 bishop guard?',
                  accept: { san: ['Nc6'] },
                },
              ],
            },
          },
          { san: 'e6', isUserMove: true, annotation: 'The wall is complete, with the bishop outside it.' },
          { san: 'Nh4', isUserMove: false },
          { san: 'Bg6', isUserMove: true, annotation: 'Let White trade: your h-pawn takes back, and the h8 rook has an open file.', accept: { san: ['Be4'] } },
        ],
        cxd5: [
          { san: 'cxd5', isUserMove: true, annotation: 'Take back with the c-pawn.' },
          { san: 'Nf3', isUserMove: false, frequency: 1 },
          { san: 'Nc6', isUserMove: true, annotation: 'With the c-pawn gone, the knight gets its best square.' },
          { san: 'Bf4', isUserMove: false },
          { san: 'Bf5', isUserMove: true, annotation: 'Copy White: out before ...e6.', hintTheme: 'Bishop out before ...e6' },
          { san: 'e3', isUserMove: false },
          { san: 'e6', isUserMove: true, annotation: 'Everything stands as in the Caro-Kann. The game is level.' },
        ],
        Bg5: [
          { san: 'dxc4', isUserMove: true, annotation: 'No e3: take it (Stockfish +0.3).', hintTheme: 'What guards c4?' },
          { san: 'e3', isUserMove: false },
          { san: 'b5', isUserMove: true, annotation: 'Hold the pawn.', hintTheme: 'Keep the extra pawn' },
        ],
        Bf4: [
          { san: 'dxc4', isUserMove: true, annotation: 'No e3: take it (Stockfish +0.4).', hintTheme: 'What guards c4?' },
          { san: 'e3', isUserMove: false },
          { san: 'b5', isUserMove: true, annotation: 'Hold the pawn.', hintTheme: 'Keep the extra pawn' },
        ],
      },
    },
    {
      san: 'dxc4',
      isUserMove: true,
      annotation: 'No e3: take it.',
      hintTheme: 'What guards c4?',
      wrongMoveFeedback: {
        Bf5: '4...Bf5 is one move early: 5.cxd5 cxd5 6.Qb3 hits b7 and d5. Take on c4 first; the bishop comes next.',
      },
    },
    {
      san: 'a4',
      isUserMove: false,
      annotation: 'White stops ...b5.',
      alternatives: {
        e3: [{ san: 'b5', isUserMove: true, annotation: 'Hold the pawn: White did not stop it.', hintTheme: 'Keep the extra pawn' }],
        e4: [{ san: 'b5', isUserMove: true, annotation: 'Hold the pawn: White did not stop it.', hintTheme: 'Keep the extra pawn' }],
      },
    },
    {
      san: 'Bf5',
      isUserMove: true,
      annotation: '...b5 is stopped, so give the pawn back and bring the bishop out. It also keeps e4 from White.',
      hintTheme: 'Bishop out before ...e6',
      wrongMoveFeedback: {
        e6: '5...e6 shuts the c8 bishop in. Bring it to f5 first; ...e6 comes next.',
      },
    },
    { san: 'e3', isUserMove: false },
    { san: 'e6', isUserMove: true, annotation: 'The wall is complete, with the bishop outside it.' },
    { san: 'Bxc4', isUserMove: false },
    {
      san: 'Bb4',
      isUserMove: true,
      annotation: 'a4 left a hole on b4: no white pawn can chase the bishop from there.',
      hintTheme: 'Which square did a4 give away?',
    },
    { san: 'O-O', isUserMove: false },
    { san: 'O-O', isUserMove: true, annotation: 'Castled, with every piece on a good square.' },
  ],
  exercises: [
    {
      id: 'ex-slav-bishop-diagonal',
      title: 'The Bishop Outside the Chain',
      // 1.d4 Nf6 2.c4 c6 3.Nc3 d5 4.Nf3 dxc4 5.a4 Bf5 6.e3 e6 7.Bxc4 Bb4 8.O-O O-O 9.Qc2
      fen: 'rn1q1rk1/pp3ppp/2p1pn2/5b2/PbBP4/2N1PN2/1PQ2PPP/R1B2RK1 b - - 4 9',
      turn: 'b',
      difficultyRating: 1,
      prompt: 'Black to play. White put the queen on c2 to prepare e4. What does Black play?',
      solutionSan: ['Bxc2'],
      explanation:
        '9...Bxc2 wins the queen: c2 lies on the f5 bishop\'s diagonal (e4 and d3 are empty) and nothing defends it. This is why the bishop comes out before ...e6: from f5 it watches c2, d3 and e4.',
    },
    {
      id: 'ex-slav-e5-fork',
      title: 'The Same Two Steps',
      // Your game: 1.d4 Nf6 2.c4 c6 3.Nc3 Qa5 4.Bf4 d6 5.e3 Bg4 6.Qc2 Bf5 7.Bd3 Bxd3 8.Qxd3 Nbd7 9.Nf3
      fen: 'r3kb1r/pp1npppp/2pp1n2/q7/2PP1B2/2NQPN2/PP3PPP/R3K2R b KQkq - 2 9',
      turn: 'b',
      difficultyRating: 3,
      prompt: 'Black to play. White\'s queen is on d3, the knight on f3, the bishop on f4. What does Black play?',
      solutionSan: ['e5', 'dxe5', 'dxe5', 'Bg3', 'e4'],
      explanation:
        '9...e5 hits the bishop on f4. After 10.dxe5 dxe5 11.Bg3 the pawn steps to e4 and forks the queen and the knight (Stockfish +6). White does best to give the bishop with 10.O-O. In your game you played 9...O-O-O.',
    },
  ],
});

export const wallVsNc3Bg5Lesson: CurriculumLesson = buildVerifiedLesson({
  ...SOURCE,
  id: 'lesson-black-wall-vs-nc3-bg5',
  title: 'The Wall Against 2.Nc3, 2.Bg5 and 2.Nf3',
  subtitle: 'One exception, one trap, and the quiet moves',
  eco: 'D00',
  description:
    'Here is the one exception to ...c6. A knight on c3 prepares e4, so 2.Nc3 is met by 2...d5 at once. You played 2...c6 in all 8 of these games; 3.e4 followed in 6, and those brought 2 points. After 2...d5 the bishop goes to f5, whatever White does. Against 2.Bg5 and the quiet moves ...c6 comes first again, and 2.Bg5 c6 3.e3 loses the bishop: it won you a game in December.',
  thematicObjective: '2.Nc3: ...d5 at once, then ...Bf5. 2.Bg5: ...c6 and look for ...Qa5+. 2.Nf3 and 2.e3: ...c6 and ...d5.',
  keyTacticalMotif: 'A queen check from a5 that also hits a loose bishop on g5',
  planMilestones: [{ kind: 'castle' }],
  moves: [
    { san: 'd4', isUserMove: false },
    { san: 'Nf6', isUserMove: true, annotation: FIRST, wrongMoveFeedback: AGAINST_D4 },
    {
      san: 'Nc3',
      isUserMove: false,
      frequency: 8,
      annotation: 'White wants e4 next.',
      alternatives: {
        Bg5: [
          {
            san: 'c6',
            isUserMove: true,
            frequency: 4,
            annotation: 'The wall, and a small trap: the queen can now reach a5.',
            hintTheme: 'Build the wall from the c-pawn',
            wrongMoveFeedback: {
              Nc6: '2...Nc6 stands in the way of the c-pawn. Play ...c6: it opens the way for the queen to a5.',
            },
          },
          {
            san: 'e3',
            isUserMove: false,
            frequency: 2,
            alternatives: {
              Nf3: [
                { san: 'Qb6', isUserMove: true, annotation: 'The bishop has left c1: hit b2.', hintTheme: 'What did the c1 bishop guard?', accept: { san: ['d5'] } },
              ],
              Bxf6: [
                { san: 'exf6', isUserMove: true, frequency: 1, annotation: 'Take back and open the way for the f8 bishop. You have the two bishops.' },
                { san: 'e3', isUserMove: false },
                { san: 'd5', isUserMove: true, annotation: 'The wall.' },
                { san: 'Bd3', isUserMove: false },
                { san: 'Bd6', isUserMove: true, annotation: 'Develop and castle (Stockfish +0.2).', accept: { san: ['Nd7', 'g6', 'f5'] } },
              ],
              Nc3: [{ san: 'd5', isUserMove: true, frequency: 1, annotation: 'A knight on c3 prepares e4: stop it.', hintTheme: 'What does a knight on c3 prepare?' }],
            },
          },
          {
            san: 'Qa5+',
            isUserMove: true,
            annotation: 'Check, and the bishop on g5 has no guard: e3 cut off its way back.',
            hintTheme: 'A check that hits a loose piece',
          },
          { san: 'c3', isUserMove: false, frequency: 1 },
          { san: 'Qxg5', isUserMove: true, annotation: 'A bishop for nothing.' },
          { san: 'Nf3', isUserMove: false },
          { san: 'Qa5', isUserMove: true, annotation: 'Home again, a piece up.', hintTheme: 'Bring the queen home', accept: { san: ['Qf5', 'Qh5', 'Qg4', 'Qh6', 'Qd5', 'Qg6'] } },
        ],
        Nf3: [
          { san: 'c6', isUserMove: true, frequency: 5, annotation: 'The wall. 3.c4 is now the Slav lesson and 3.Bf4 the London lesson.', hintTheme: 'Build the wall from the c-pawn' },
          {
            san: 'g3',
            isUserMove: false,
            frequency: 2,
            alternatives: {
              e3: [
                { san: 'd5', isUserMove: true, frequency: 1, annotation: 'The wall.' },
                { san: 'Bd3', isUserMove: false },
                { san: 'Bg4', isUserMove: true, annotation: 'White took f5 away, so the bishop goes to g4 and pins the knight.', hintTheme: 'f5 is taken: where else?' },
                { san: 'h3', isUserMove: false },
                { san: 'Bxf3', isUserMove: true, annotation: 'h3 asks: take, as in the Caro-Kann.', hintTheme: 'h3 asks the bishop' },
                { san: 'Qxf3', isUserMove: false },
                { san: 'Nbd7', isUserMove: true, annotation: 'Develop and get ready for ...e5. The game is level.', accept: { san: ['e6'] } },
              ],
              Bg5: [
                { san: 'Qb6', isUserMove: true, annotation: 'The bishop has left c1: hit b2.', hintTheme: 'What did the c1 bishop guard?', accept: { san: ['d5'] } },
              ],
            },
          },
          { san: 'd5', isUserMove: true, annotation: 'The wall.' },
          { san: 'Bg2', isUserMove: false, frequency: 1 },
          { san: 'Bf5', isUserMove: true, annotation: 'Out before ...e6.', hintTheme: 'Bishop out before ...e6' },
          { san: 'O-O', isUserMove: false },
          { san: 'e6', isUserMove: true, annotation: 'The wall is complete, with the bishop outside it.', accept: { san: ['h6', 'Nbd7'] } },
        ],
        e3: [
          { san: 'c6', isUserMove: true, frequency: 2, annotation: 'The wall.', hintTheme: 'Build the wall from the c-pawn' },
          { san: 'f4', isUserMove: false, frequency: 1, annotation: 'White builds a wall too, but shuts in the c1 bishop.' },
          { san: 'd5', isUserMove: true, annotation: 'The wall (Stockfish +0.2).' },
          { san: 'Nf3', isUserMove: false },
          { san: 'Bf5', isUserMove: true, annotation: 'Out before ...e6. White\'s bishop on c1 has no such way out.', hintTheme: 'Bishop out before ...e6' },
        ],
      },
    },
    {
      san: 'd5',
      isUserMove: true,
      annotation: 'The exception: ...d5 at once, because White wants e4.',
      hintTheme: 'What does a knight on c3 prepare?',
      wrongMoveFeedback: {
        c6: '2...c6 lets White have 3.e4 (Stockfish -0.9). It was your move in all 8 games; 3.e4 came in 6 of them, and those brought 2 points. Stop it with ...d5.',
        d6: '2...d6 lets White have 3.e4. Stop it with ...d5.',
        g6: '2...g6 lets White have 3.e4. Stop it with ...d5.',
      },
    },
    {
      san: 'Bf4',
      isUserMove: false,
      alternatives: {
        Bg5: [
          { san: 'Bf5', isUserMove: true, annotation: 'Out before ...e6, and it looks at e4.', hintTheme: 'Bishop out before ...e6' },
          {
            san: 'e3',
            isUserMove: false,
            alternatives: {
              Bxf6: [{ san: 'exf6', isUserMove: true, annotation: 'Take back and open the way for the f8 bishop.', accept: { san: ['gxf6'] } }],
            },
          },
          { san: 'e6', isUserMove: true, annotation: 'Guard d5. ...Be7 and castling come next. The game is level.', accept: { san: ['Nbd7', 'c6'] } },
        ],
        Nf3: [
          { san: 'Bf5', isUserMove: true, annotation: 'Out before ...e6, and it looks at e4.', hintTheme: 'Bishop out before ...e6' },
          { san: 'Bf4', isUserMove: false },
          { san: 'c6', isUserMove: true, annotation: 'Keep the knight out of b5.', hintTheme: 'Where can the c3 knight jump?', accept: { san: ['e6', 'a6'] } },
        ],
        e3: [
          { san: 'Bf5', isUserMove: true, annotation: 'White shut in the c1 bishop. Yours comes out.', hintTheme: 'Bishop out before ...e6' },
          { san: 'Bd3', isUserMove: false },
          { san: 'e6', isUserMove: true, annotation: 'Guard f5 and d5. The game is level.' },
        ],
        e4: [
          { san: 'dxe4', isUserMove: true, annotation: 'White gives a pawn: take it.', hintTheme: 'Take what is free' },
          {
            san: 'f3',
            isUserMove: false,
            alternatives: {
              Bg5: [{ san: 'Bf5', isUserMove: true, annotation: 'Guard the extra pawn and develop (Stockfish +0.7).', hintTheme: 'Develop and keep the pawn' }],
              Bc4: [{ san: 'Bf5', isUserMove: true, annotation: 'Guard the extra pawn and develop (Stockfish +0.7).', hintTheme: 'Develop and keep the pawn' }],
            },
          },
          { san: 'exf3', isUserMove: true, annotation: 'Take again.', hintTheme: 'Take what is free' },
          { san: 'Nxf3', isUserMove: false },
          { san: 'Bf5', isUserMove: true, annotation: 'Out before ...e6.', hintTheme: 'Bishop out before ...e6' },
          { san: 'Bc4', isUserMove: false },
          { san: 'e6', isUserMove: true, annotation: 'Close the bishop\'s line to f7. You are a pawn up (Stockfish +0.8).', hintTheme: 'What does the c4 bishop look at?', accept: { san: ['c6', 'Nbd7'] } },
        ],
      },
    },
    { san: 'Bf5', isUserMove: true, annotation: 'Out before ...e6, and it looks at e4.', hintTheme: 'Bishop out before ...e6' },
    { san: 'e3', isUserMove: false },
    {
      san: 'c6',
      isUserMove: true,
      annotation: 'Now ...c6: it keeps the knight out of b5, where it would hit c7 with the f4 bishop.',
      hintTheme: 'Where can the c3 knight jump?',
    },
    { san: 'Nf3', isUserMove: false },
    { san: 'e6', isUserMove: true, annotation: 'The wall is complete, with the bishop outside it.' },
    { san: 'Bd3', isUserMove: false },
    { san: 'Nbd7', isUserMove: true, annotation: 'Develop. If White takes on f5, your e-pawn takes back and holds e4. The game is level.', accept: { san: ['Bg6', 'Be7'] } },
  ],
  exercises: [
    {
      id: 'ex-wall-qa5-e5',
      title: 'The Pawn on the Fifth Rank',
      // Your game: 1.d4 Nf6 2.Bf4 d6 3.Nd2 c6 4.e4 Bg4 5.Ngf3 Bxf3 6.Qxf3 Nbd7 7.e5 dxe5 8.dxe5 Nd5 9.Bc4 e6 10.Ne4 Nxf4 11.Qxf4
      fen: 'r2qkb1r/pp1n1ppp/2p1p3/4P3/2B1NQ2/8/PPP2PPP/R3K2R b KQkq - 0 11',
      turn: 'b',
      difficultyRating: 2,
      prompt: 'Black to play. White\'s king is still on e1. Which check wins something?',
      solutionSan: ['Qa5+', 'c3', 'Qxe5'],
      explanation:
        '11...Qa5+ checks along the a5-e1 diagonal and looks along the fifth rank at the pawn on e5. White answers the check, and the queen takes it (Stockfish +1.7). It is the idea of 2.Bg5 c6 3.e3 Qa5+: one check, two directions. In your game you played 11...Bb4+, and after 12.c3 the bishop had to go back.',
    },
  ],
});

export const wallPlanLessons: CurriculumLesson[] = [londonWallLesson, slavWallLesson, wallVsNc3Bg5Lesson];
