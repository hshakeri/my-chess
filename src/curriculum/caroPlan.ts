import { CurriculumLesson } from '../types/curriculum';
import { AGAINST_E4 } from './blackRepertoire';
import { buildVerifiedLesson } from './builder';

/**
 * The Caro-Kann, hoot65's most played defence to 1.e4, around the two captures that were missed most
 * often in the last year's 96 games:
 *   - a knight (or a pawn on d3) guards e4: take on e4 (caroTakeE4Lesson)
 *   - h3 asks the bishop on g4: take on f3 (caroTakeF3Lesson)
 * The lines agree with the older Caro-Kann lessons in blackRepertoire.ts, which go on from here.
 *
 * `frequency` is the number of hoot65's games of the last year (25 December 2025 to 25 December 2026)
 * that reached the position after the reply, by any move order; a reply without a count did not occur and
 * weighs 1. In the lesson on e4, White's second moves count only the games that went on to its subject.
 * Counts and points are replayed by tests/unit/curriculum/caro-plan.spec.ts. Evaluations are
 * Stockfish 19's at depth 16 to 20, in pawns, from Black's side: a plus is good for you.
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

export const caroTakeE4Lesson: CurriculumLesson = buildVerifiedLesson({
  ...SOURCE,
  id: 'lesson-black-caro-take-e4',
  title: 'Caro-Kann: When White Guards e4',
  subtitle: 'One answer to Nc3, Nd2 and d3',
  eco: 'B15',
  description:
    'White plays d4 and guards e4 with a knight on c3 or d2. In the last year you had this position in 8 games and took on e4 in only 1. The other 7 brought 1 point: 3...Nf6 lets 4.e5 chase the knight, and White is more than a pawn better (Stockfish -1.4). Take on e4 every time. The knight that takes back stands in the open, and your bishop comes to f5 and hits it. Against 2.Nf3 and 3.d3 the same capture trades the queens and stops White from castling.',
  thematicObjective: 'White guards e4: take it. When a knight takes back, ...Bf5 hits it.',
  keyTacticalMotif: 'A knight on e4 that your bishop attacks with a gain of time',
  planMilestones: [{ kind: 'castle' }],
  moves: [
    { san: 'e4', isUserMove: false },
    { san: 'c6', isUserMove: true, annotation: 'The Caro-Kann: ...d5 comes next.', wrongMoveFeedback: AGAINST_E4 },
    {
      san: 'd4',
      isUserMove: false,
      frequency: 7,
      alternatives: {
        Nc3: [
          { san: 'd5', isUserMove: true, frequency: 1 },
          { san: 'd4', isUserMove: false, frequency: 6, annotation: 'The same position as 2.d4 d5 3.Nc3.' },
          { san: 'dxe4', isUserMove: true, annotation: 'White guards e4: take it.', hintTheme: 'White guards e4' },
          { san: 'Nxe4', isUserMove: false, frequency: 1 },
          { san: 'Bf5', isUserMove: true, annotation: 'The bishop comes out and hits the knight.', hintTheme: 'Develop with tempo' },
        ],
        Nf3: [
          { san: 'd5', isUserMove: true, frequency: 4 },
          {
            san: 'd3',
            isUserMove: false,
            frequency: 3,
            alternatives: {
              Be2: [
                {
                  san: 'dxe4',
                  isUserMove: true,
                  frequency: 1,
                  annotation: 'White left e4 without a guard: this pawn is free (Stockfish +1.3).',
                  hintTheme: 'Does anything guard e4?',
                  wrongMoveFeedback: {
                    Bg4: '3...Bg4 was your move in this position. It develops, but the pawn on e4 has no guard: 3...dxe4 wins it.',
                  },
                },
                {
                  san: 'Ne5',
                  isUserMove: false,
                  alternatives: {
                    Ng5: [{ san: 'Bf5', isUserMove: true, annotation: 'Guard the pawn and develop. You stay a pawn up (Stockfish +1.6).', hintTheme: 'Keep the extra pawn' }],
                  },
                },
                { san: 'Nf6', isUserMove: true, annotation: 'Guard the pawn and develop. You stay a pawn up.', hintTheme: 'Keep the extra pawn' },
              ],
            },
          },
          { san: 'dxe4', isUserMove: true, annotation: 'The same capture against a pawn on d3.', hintTheme: 'White guards e4' },
          { san: 'dxe4', isUserMove: false },
          {
            san: 'Qxd1+',
            isUserMove: true,
            annotation: 'Trade the queens. The king has to take back, and it can no longer castle.',
            hintTheme: 'Who loses the right to castle?',
          },
          { san: 'Kxd1', isUserMove: false },
          { san: 'Nf6', isUserMove: true, annotation: 'Develop and hit e4.' },
          { san: 'Nbd2', isUserMove: false },
          { san: 'Nbd7', isUserMove: true, annotation: 'The knight goes on to c5 or guards e5. The game is about level, without risk for you.', accept: { san: ['a5', 'Bg4'] } },
        ],
      },
    },
    { san: 'd5', isUserMove: true, annotation: 'Hit e4 at once.' },
    {
      san: 'Nc3',
      isUserMove: false,
      frequency: 6,
      annotation: 'White guards e4 with a knight. 3.Nc3 and 3.Nd2 lead to the same position.',
      alternatives: {
        Nd2: [
          {
            san: 'dxe4',
            isUserMove: true,
            frequency: 2,
            annotation: 'White guards e4: take it.',
            hintTheme: 'White guards e4',
            wrongMoveFeedback: {
              Nf6: '3...Nf6 4.e5 chases the knight, and White is better. Take on e4 first.',
              Qa5: '3...Qa5 pins the knight only until c3, and the queen has lost a move. Take on e4.',
              e6: '3...e6 is playable, but it shuts in the c8 bishop. Take on e4, and the bishop gets f5.',
            },
          },
          { san: 'Nxe4', isUserMove: false, frequency: 1 },
          { san: 'Bf5', isUserMove: true, annotation: 'The bishop comes out and hits the knight.', hintTheme: 'Develop with tempo' },
        ],
      },
    },
    {
      san: 'dxe4',
      isUserMove: true,
      annotation: 'White guards e4: take it.',
      hintTheme: 'White guards e4',
      wrongMoveFeedback: {
        Nf6: '3...Nf6 4.e5 chases the knight, and White is more than a pawn better (Stockfish -1.4). The 4 games in which you met 4.e5 brought no point. Take on e4 first.',
        b5: '3...b5 leaves d5 with one guard fewer: 4.exd5 cxd5 5.Bxb5+ wins a pawn. Take on e4.',
        e6: '3...e6 is playable, but it shuts in the c8 bishop. Take on e4, and the bishop gets f5.',
      },
    },
    {
      san: 'Nxe4',
      isUserMove: false,
      frequency: 1,
      alternatives: {
        f3: [
          { san: 'exf3', isUserMove: true, annotation: 'White offers a pawn: take it.', hintTheme: 'Take what is free' },
          { san: 'Nxf3', isUserMove: false },
          { san: 'Nf6', isUserMove: true, annotation: 'Develop. You are a pawn up (Stockfish +0.6).' },
          { san: 'Bc4', isUserMove: false },
          { san: 'Bf5', isUserMove: true, annotation: 'The bishop comes out before ...e6.' },
        ],
        Bc4: [
          { san: 'Nf6', isUserMove: true, annotation: 'Guard the extra pawn and develop.' },
          { san: 'Nge2', isUserMove: false },
          { san: 'Bf5', isUserMove: true, annotation: 'Guard the pawn once more. ...e6 comes next.', accept: { san: ['b5', 'Bg4'] } },
        ],
      },
    },
    {
      san: 'Bf5',
      isUserMove: true,
      annotation: 'The bishop comes out and hits the knight.',
      hintTheme: 'Develop with tempo',
      wrongMoveFeedback: {
        Bg4: '4...Bg4?? hangs the bishop: the queen on d1 takes it. From f5 it hits the knight.',
      },
    },
    {
      san: 'Ng3',
      isUserMove: false,
      annotation: 'The knight hits the bishop back.',
      alternatives: {
        Nc3: [
          { san: 'e6', isUserMove: true, annotation: 'The bishop is out, so ...e6 shuts nothing in.' },
          { san: 'Nf3', isUserMove: false },
          { san: 'Nf6', isUserMove: true, annotation: 'Develop.' },
          { san: 'Bd3', isUserMove: false },
          { san: 'Bxd3', isUserMove: true, annotation: 'Trade: the bishop has done its work.' },
          { san: 'Qxd3', isUserMove: false },
          { san: 'Be7', isUserMove: true, annotation: 'Castle next. The game is level.', accept: { san: ['Nbd7', 'Qc7'] } },
        ],
        Bd3: [
          {
            san: 'Bxe4',
            isUserMove: true,
            annotation: 'Take the knight. The bishop that takes back can be hit at once.',
            hintTheme: 'Two pieces on one line',
          },
          { san: 'Bxe4', isUserMove: false },
          { san: 'Nf6', isUserMove: true, annotation: 'Develop and hit the bishop.', hintTheme: 'Develop with tempo' },
          {
            san: 'Bf3',
            isUserMove: false,
            alternatives: {
              Bd3: [{ san: 'Qxd4', isUserMove: true, annotation: 'The bishop closed the queen\'s line to d4: the pawn is free.', hintTheme: 'What does d4 still have?' }],
            },
          },
          { san: 'Nbd7', isUserMove: true, annotation: 'Develop. ...e5 or ...e6 comes next.', accept: { san: ['e6', 'g6'] } },
        ],
        Nc5: [
          { san: 'b6', isUserMove: true, annotation: 'Send the knight away.', hintTheme: 'Chase the knight' },
          { san: 'Nb3', isUserMove: false },
          { san: 'e6', isUserMove: true, annotation: 'The wall, with the bishop outside it.', accept: { san: ['Nf6', 'a5'] } },
        ],
        f3: [{ san: 'e6', isUserMove: true, annotation: 'Guard the bishop and open the way for the other one.', accept: { san: ['Nf6', 'Nd7'] } }],
        Qf3: [
          {
            san: 'e6',
            isUserMove: true,
            annotation: 'The queen hits f5 behind the knight. The pawn guards it.',
            hintTheme: 'What does the queen hit?',
            accept: { san: ['Bg6'] },
          },
        ],
      },
    },
    { san: 'Bg6', isUserMove: true, annotation: 'Step back and keep the diagonal.' },
    {
      san: 'Nf3',
      isUserMove: false,
      annotation: 'White wants Ne5. With 6.h4 instead, make room with ...h6: the Classical lesson goes on from there.',
      alternatives: {
        Bc4: [
          { san: 'e6', isUserMove: true, annotation: 'Close the bishop\'s line to f7.' },
          { san: 'Nf3', isUserMove: false },
          { san: 'Nd7', isUserMove: true, annotation: 'Guard e5 and get ready for ...Ngf6.', accept: { san: ['Nf6', 'Bd6'] } },
        ],
      },
    },
    { san: 'Nd7', isUserMove: true, annotation: 'Guard e5.', hintTheme: 'Where does the f3 knight want to go?' },
    { san: 'Bd3', isUserMove: false },
    { san: 'Bxd3', isUserMove: true, annotation: 'Trade: the bishop has done its work.' },
    { san: 'Qxd3', isUserMove: false },
    { san: 'e6', isUserMove: true, annotation: 'The wall is complete.' },
    { san: 'O-O', isUserMove: false },
    { san: 'Ngf6', isUserMove: true, annotation: 'Then ...Be7 and castle. The game is about level (Stockfish -0.2).' },
  ],
  exercises: [
    {
      id: 'ex-caro-take-e4-g5-knight',
      title: 'The Knight That Stayed',
      // 1.e4 c6 2.d4 d5 3.Nc3 dxe4 4.Nxe4 Bf5 5.Ng5 h6 6.N1f3
      fen: 'rn1qkbnr/pp2ppp1/2p4p/5bN1/3P4/5N2/PPP2PPP/R1BQKB1R b KQkq - 1 6',
      turn: 'b',
      difficultyRating: 1,
      prompt: 'Black to play. You asked the g5 knight with ...h6, and White developed. What now?',
      solutionSan: ['hxg5'],
      explanation: '6...hxg5 wins the knight (Stockfish +5). White takes the pawn on g5 with 7.Nxg5 or 7.Bxg5 and gets no more.',
    },
  ],
});

export const caroTakeF3Lesson: CurriculumLesson = buildVerifiedLesson({
  ...SOURCE,
  id: 'lesson-black-caro-h3-question',
  title: 'Caro-Kann: When h3 Asks the Bishop',
  subtitle: 'The bishop on g4 has one job',
  eco: 'B10',
  description:
    '...Bg4 is one of your favourite moves, and the question comes next. In the first twelve moves of the last year\'s Caro-Kann games, h3 hit your bishop on g4 with a white knight on f3 in 28 positions. You went back to h5 in 20 of them and took in 5; Stockfish\'s first choice was to take in 20. Going back invites g4 and a chase. Taking removes the knight that guards d4 and e5, and costs no time. The same answer works after 3.exd5, after 3.e5 and when a check on b5 comes first.',
  thematicObjective: 'h3 asks the bishop on g4: take on f3. Then ...Nc6 hits d4, and ...e6 completes the wall.',
  keyTacticalMotif: 'The knight on f3 guards d4 and e5; when it is gone, both are weaker',
  planMilestones: [{ kind: 'castle' }],
  moves: [
    { san: 'e4', isUserMove: false },
    { san: 'c6', isUserMove: true, annotation: 'The Caro-Kann: ...d5 comes next.', wrongMoveFeedback: AGAINST_E4 },
    { san: 'Nf3', isUserMove: false, frequency: 28 },
    { san: 'd5', isUserMove: true, annotation: 'Hit e4 at once.' },
    {
      san: 'exd5',
      isUserMove: false,
      frequency: 13,
      alternatives: {
        e5: [
          { san: 'Bg4', isUserMove: true, frequency: 10, annotation: 'Pin the knight.', hintTheme: 'Pin the knight' },
          { san: 'Be2', isUserMove: false, frequency: 2 },
          { san: 'e6', isUserMove: true, annotation: 'The wall, with the bishop outside it.' },
          { san: 'h3', isUserMove: false },
          { san: 'Bxf3', isUserMove: true, annotation: 'h3 asks: take.', hintTheme: 'h3 asks the bishop' },
          { san: 'Bxf3', isUserMove: false },
          { san: 'Ne7', isUserMove: true, annotation: 'Develop. The knight goes on to f5 or g6.' },
          { san: 'd4', isUserMove: false },
          { san: 'c5', isUserMove: true, annotation: 'Hit d4: no knight on f3 guards it any more.', hintTheme: 'Hit the base of the chain' },
        ],
      },
    },
    { san: 'cxd5', isUserMove: true, annotation: 'Take back with the c-pawn.' },
    {
      san: 'd4',
      isUserMove: false,
      frequency: 7,
      alternatives: {
        'Bb5+': [
          { san: 'Nc6', isUserMove: true, frequency: 3, annotation: 'Block with the knight that belongs on c6.', hintTheme: 'Block and develop' },
          { san: 'O-O', isUserMove: false },
          { san: 'Bg4', isUserMove: true, annotation: 'Pin the knight.' },
          { san: 'h3', isUserMove: false },
          { san: 'Bxf3', isUserMove: true, annotation: 'h3 asks: take.', hintTheme: 'h3 asks the bishop' },
          { san: 'Qxf3', isUserMove: false },
          { san: 'e6', isUserMove: true, annotation: 'Guard d5. The game is level.', accept: { san: ['a6', 'Nf6'] } },
        ],
        d3: [
          { san: 'Nc6', isUserMove: true, frequency: 2, annotation: 'Develop. White has left d4 alone, so the centre is yours.', hintTheme: 'Who wants the centre?' },
          { san: 'Be2', isUserMove: false },
          { san: 'e5', isUserMove: true, annotation: 'Two pawns side by side in the centre (Stockfish +0.6).', hintTheme: 'Take the centre', accept: { san: ['Bf5', 'Nf6', 'd4'] } },
        ],
        Nc3: [
          { san: 'Bg4', isUserMove: true, frequency: 1, annotation: 'Pin the knight.' },
          { san: 'h3', isUserMove: false },
          { san: 'Bxf3', isUserMove: true, annotation: 'h3 asks: take.', hintTheme: 'h3 asks the bishop' },
          { san: 'Qxf3', isUserMove: false },
          {
            san: 'e6',
            isUserMove: true,
            annotation: 'The queen and the c3 knight both hit d5. The pawn guards it.',
            hintTheme: 'How often is d5 attacked?',
          },
          { san: 'Bb5+', isUserMove: false },
          { san: 'Nc6', isUserMove: true, annotation: 'Block with the knight that belongs on c6.' },
        ],
      },
    },
    {
      san: 'Bg4',
      isUserMove: true,
      annotation: 'Pin the knight. It guards d4, and that is why it matters.',
      hintTheme: 'Pin the guard of d4',
    },
    {
      san: 'h3',
      isUserMove: false,
      frequency: 1,
      annotation: 'The question: take, or go back?',
      alternatives: {
        'Bb5+': [
          { san: 'Nc6', isUserMove: true, frequency: 1, annotation: 'Block with the knight that belongs on c6.', hintTheme: 'Block and develop' },
          { san: 'h3', isUserMove: false },
          {
            san: 'Bxf3',
            isUserMove: true,
            annotation: 'h3 asks: take.',
            hintTheme: 'h3 asks the bishop',
            wrongMoveFeedback: {
              Bh5: '6...Bh5 7.g4 Bg6 8.Ne5 piles up on c6 while the b5 bishop pins the knight. Take on f3.',
            },
          },
          { san: 'Qxf3', isUserMove: false },
          { san: 'e6', isUserMove: true, annotation: 'Guard d5.' },
          { san: 'O-O', isUserMove: false },
          { san: 'Nf6', isUserMove: true, annotation: 'Then ...Be7 and castle. The game is about level.', accept: { san: ['a6', 'Bd6', 'Be7'] } },
        ],
        c4: [
          { san: 'e6', isUserMove: true, frequency: 1, annotation: 'Guard d5 with a pawn.', hintTheme: 'Guard d5' },
          {
            san: 'Nc3',
            isUserMove: false,
            alternatives: {
              'Qa4+': [
                {
                  san: 'Qd7',
                  isUserMove: true,
                  annotation: 'Offer the queen trade. The knight blocks lose time to Ne5, which hits g4 and c6 (Stockfish -1.4 or worse).',
                  hintTheme: 'Block and offer a trade',
                },
              ],
              cxd5: [{ san: 'Qxd5', isUserMove: true, annotation: 'The queen takes back and looks at d4 and f3.', accept: { san: ['Bb4+', 'Bxf3'] } }],
              c5: [{ san: 'Bxf3', isUserMove: true, annotation: 'Take, then ...Nc6 hits d4.', accept: { san: ['Nc6'] } }],
            },
          },
          { san: 'Nc6', isUserMove: true, annotation: 'Hit d4.' },
          { san: 'h3', isUserMove: false },
          { san: 'Bxf3', isUserMove: true, annotation: 'h3 asks: take. The knight guarded d4.', hintTheme: 'h3 asks the bishop' },
          { san: 'Qxf3', isUserMove: false },
          { san: 'Nxd4', isUserMove: true, annotation: 'Now d4 has no guard: the pawn falls, and the queen on f3 is hit.', hintTheme: 'What did the f3 knight guard?' },
        ],
        Nc3: [
          { san: 'e6', isUserMove: true, frequency: 1, annotation: 'Guard d5 with a pawn.', hintTheme: 'Guard d5' },
          { san: 'h3', isUserMove: false },
          { san: 'Bxf3', isUserMove: true, annotation: 'h3 asks: take.', hintTheme: 'h3 asks the bishop' },
          { san: 'Qxf3', isUserMove: false },
          { san: 'Nc6', isUserMove: true, annotation: 'Hit d4. The game is level.', hintTheme: 'What did the f3 knight guard?' },
        ],
      },
    },
    {
      san: 'Bxf3',
      isUserMove: true,
      annotation: 'Take. The knight that guarded d4 is gone, and you have lost no time.',
      hintTheme: 'h3 asks the bishop',
      wrongMoveFeedback: {
        Bh5: '5...Bh5 invites g4 and a chase: the bishop goes to g6 and White gains moves on the kingside. Take on f3.',
      },
    },
    {
      san: 'Qxf3',
      isUserMove: false,
      alternatives: {
        gxf3: [{ san: 'Nc6', isUserMove: true, annotation: 'White\'s kingside is broken. Develop and hit d4 (Stockfish +0.5).', accept: { san: ['e6', 'Nf6', 'g6'] } }],
      },
    },
    { san: 'Nc6', isUserMove: true, annotation: 'Hit d4: the f3 knight guarded it.', hintTheme: 'What did the f3 knight guard?' },
    {
      san: 'c3',
      isUserMove: false,
      alternatives: {
        Bb5: [{ san: 'e6', isUserMove: true, annotation: 'Guard d5 and develop. The game is level.', accept: { san: ['a6', 'Nf6'] } }],
        Be3: [{ san: 'e6', isUserMove: true, annotation: 'The wall is complete.', accept: { san: ['Nf6'] } }],
        Nc3: [
          {
            san: 'e6',
            isUserMove: true,
            annotation: 'The queen and the c3 knight both hit d5. Guard it first.',
            hintTheme: 'How often is d5 attacked?',
            accept: { san: ['Nf6'] },
          },
        ],
      },
    },
    { san: 'e6', isUserMove: true, annotation: 'The wall is complete, and the light bishop is not behind it.' },
    { san: 'Bd3', isUserMove: false },
    { san: 'Nf6', isUserMove: true, annotation: 'Develop.' },
    { san: 'O-O', isUserMove: false },
    { san: 'Bd6', isUserMove: true, annotation: 'Castle next. White is a little better at most (Stockfish -0.4).', accept: { san: ['h6', 'Be7', 'Rc8'] } },
  ],
  exercises: [
    {
      id: 'ex-caro-f3-bishop-g5',
      title: 'Two Bishops, One Knight',
      // Your game: 1.e4 c6 2.Nf3 d5 3.e5 Bf5 4.d4 e6 5.c3 c5 6.Bd3 Bg4 7.O-O Nc6 8.Bg5
      fen: 'r2qkbnr/pp3ppp/2n1p3/2ppP1B1/3P2b1/2PB1N2/PP3PPP/RN1Q1RK1 b kq - 5 8',
      turn: 'b',
      difficultyRating: 2,
      prompt: 'Black to play. White has just attacked your queen with 8.Bg5. What does Black play?',
      solutionSan: ['Bxf3'],
      explanation:
        '8...Bxf3 wins a piece (Stockfish +5). The f3 knight was the only guard of g5, so 9.Qxf3 Qxg5 takes the bishop, and after 9.Bxd8 Bxd1 both queens are gone and you are a knight up. In your game you played 8...Be7.',
    },
    {
      id: 'ex-caro-f3-keep-the-piece',
      title: 'A Piece Up, and Asked',
      // Your game: 1.e4 c6 2.f4 d6 3.Bc4 Nf6 4.Bxf7+ Kxf7 5.d3 Bg4 6.Nf3 e5 7.f5 Qb6 8.h3
      fen: 'rn3b1r/pp3kpp/1qpp1n2/4pP2/4P1b1/3P1N1P/PPP3P1/RNBQK2R b KQ - 0 8',
      turn: 'b',
      difficultyRating: 1,
      prompt: 'Black to play. You are a piece up, and h3 asks the bishop. What does Black play?',
      solutionSan: ['Bxf3'],
      explanation:
        '8...Bxf3 keeps the extra piece (Stockfish +4). In your game you played 8...Bh5, and 9.g4 trapped the bishop: with a pawn on f5 it has no square on the diagonal that is safe.',
    },
    {
      id: 'ex-caro-f3-advance',
      title: 'The Question in the Advance',
      // Your game: 1.e4 c6 2.d4 d5 3.e5 Bf5 4.c4 e6 5.Nc3 c5 6.Nf3 Bg4 7.h3
      fen: 'rn1qkbnr/pp3ppp/4p3/2ppP3/2PP2b1/2N2N1P/PP3PP1/R1BQKB1R b KQkq - 0 7',
      turn: 'b',
      difficultyRating: 2,
      prompt: 'Black to play. White hits d5 and has just played 7.h3. What does Black play?',
      solutionSan: ['Bxf3'],
      explanation:
        '7...Bxf3 8.Qxf3 cxd4 is level. In your game you played 7...Bh5, and after 8.cxd5 exd5 9.Qb3 the queen hits d5 and b7 at once (Stockfish -2.8).',
    },
  ],
});

export const caroPlanLessons: CurriculumLesson[] = [caroTakeE4Lesson, caroTakeF3Lesson];
