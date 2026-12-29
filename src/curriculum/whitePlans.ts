import { CurriculumLesson } from '../types/curriculum';
import { buildVerifiedLesson } from './builder';

/**
 * White against 1...d6 and 1...g6, and against the Petrov: the last defences hoot65 meets without a lesson.
 *   - Pirc and Modern: hoot65's own set-up, Nc3, d4, Be3, Qd2 and O-O-O, which scored 10 points in 16 games of
 *     the last year. The lesson keeps it and answers the moments that cost games (pircModernLesson).
 *   - Petrov: 3.Nxe5, which hoot65 plays every time, and the answer to each third move (petrovLesson).
 *
 * `frequency` is the number of hoot65's games of the last year (25 December 2025 to 25 December 2026) that
 * reached the position after the reply, by any move order; a reply without a count did not occur and weighs 1.
 * Counts and points are replayed by tests/unit/curriculum/white-plans.spec.ts. Evaluations are Stockfish
 * 19's at depth 16 to 20, in pawns, from White's side.
 */

const SOURCE = {
  sourceBook: 'Chess.com Live Archive',
  author: 'hoot65 Diagnostic Analysis',
  publicationYear: 2026,
  category: 'opening' as const,
  targetColor: 'white' as const,
  targetRatingBand: 'beginner' as const,
  relevance: 'core' as const,
};

const SECOND = {
  d4: '2.d4 leads to the same set-up. This course starts with your own move, 2.Nc3 (15 of these 22 games).',
  Nf3: '2.Nf3 is sound, but the knight stands in the way of f3 and of the queen\'s file. Your set-up starts with 2.Nc3; this knight can wait.',
};

export const pircModernLesson: CurriculumLesson = buildVerifiedLesson({
  ...SOURCE,
  id: 'lesson-white-vs-pirc-modern',
  title: 'Your Attack Against 1...d6 and 1...g6',
  subtitle: 'Castle long, then the h-pawn',
  eco: 'B07',
  startPly: 1,
  description:
    'You do well here: 14 points in 22 games in the last year. Your set-up is right, and Stockfish gives it almost a pawn: Nc3, d4, Be3, Qd2 and castle long, then h4 and h5 at the king. When you got all of it in, you scored 10 points in 16 games. The lost ones turned on single moments, and this lesson is about those: a knight on g4 that hits your bishop, a pawn on b5 that is free, and a pawn on c5 or e5 that opens the d-file for your rook.',
  thematicObjective: 'Nc3, d4, Be3, Qd2, O-O-O, then h4. ...Ng4: Bg5. ...b5: take it if nothing guards it. ...c5 or ...e5 after you castled: take, the rook on d1 looks at the queen.',
  keyTacticalMotif: 'The rook on d1 against the queen on d8; the open h-file with Bh6 and Qxh7',
  planMilestones: [{ kind: 'castle' }, { kind: 'pawn_to', square: 'h5', label: 'Push the h-pawn to h5' }],
  moves: [
    { san: 'e4', isUserMove: true },
    {
      san: 'g6',
      isUserMove: false,
      frequency: 12,
      alternatives: {
        d6: [
          { san: 'Nc3', isUserMove: true, frequency: 10, annotation: 'Your set-up starts with this knight.', hintTheme: 'Your own set-up', wrongMoveFeedback: SECOND },
          {
            san: 'Nf6',
            isUserMove: false,
            frequency: 3,
            alternatives: {
              g6: [{ san: 'd4', isUserMove: true, frequency: 2, annotation: 'Take the centre.', hintTheme: 'Your own set-up' }],
              e5: [
                { san: 'd4', isUserMove: true, annotation: 'Hit e5 at once.', hintTheme: 'Take the centre', accept: { san: ['Nf3', 'Bc4', 'Nge2'] } },
              ],
            },
          },
          { san: 'd4', isUserMove: true, annotation: 'Take the centre.', hintTheme: 'Your own set-up' },
          {
            san: 'g6',
            isUserMove: false,
            frequency: 2,
            alternatives: {
              e5: [{ san: 'Nf3', isUserMove: true, annotation: 'Keep the centre and develop. This is the one case where the king\'s knight comes first (Stockfish +0.5).', accept: { san: ['dxe5', 'Nge2'] } }],
              c6: [{ san: 'Nf3', isUserMove: true, frequency: 1, annotation: 'Black has not decided on ...g6 yet: develop, and bring out Be3 when the pawn moves.', accept: { san: ['f4', 'Be3', 'h3', 'a4'] } }],
            },
          },
          { san: 'Be3', isUserMove: true, annotation: 'The bishop makes room for the queen on d2.', hintTheme: 'Your own set-up' },
          {
            san: 'Bg7',
            isUserMove: false,
            frequency: 5,
            alternatives: {
              Ng4: [{ san: 'Bg5', isUserMove: true, annotation: 'The bishop steps past the knight, and Black has lost time (Stockfish +1.0).', hintTheme: 'Step past the knight', accept: { san: ['Bf4'] } }],
            },
          },
          { san: 'Qd2', isUserMove: true, annotation: 'Queen and bishop look at h6.', hintTheme: 'Your own set-up' },
          {
            san: 'Ng4',
            isUserMove: false,
            frequency: 1,
            annotation: 'The knight wants your bishop.',
            alternatives: {
              'O-O': [{ san: 'O-O-O', isUserMove: true, frequency: 3, annotation: 'Castle long: your king is safe there, and the h-pawn is free to run.', hintTheme: 'Your own set-up' }],
            },
          },
          {
            san: 'Bg5',
            isUserMove: true,
            annotation: 'The bishop steps past the knight.',
            hintTheme: 'Step past the knight',
            wrongMoveFeedback: {
              Bf4: '6.Bf4 was your move here in November. It walks into 6...e5 with a gain of time. From g5 the bishop looks at e7 instead.',
            },
          },
          { san: 'h6', isUserMove: false },
          { san: 'Bh4', isUserMove: true, annotation: 'Keep the bishop. Next h3 sends the knight home (Stockfish +1.1).', hintTheme: 'Keep the bishop' },
        ],
      },
    },
    { san: 'Nc3', isUserMove: true, annotation: 'Your set-up starts with this knight.', hintTheme: 'Your own set-up', wrongMoveFeedback: SECOND },
    {
      san: 'Bg7',
      isUserMove: false,
      frequency: 8,
      alternatives: {
        d6: [{ san: 'd4', isUserMove: true, frequency: 2, annotation: 'Take the centre.', hintTheme: 'Your own set-up' }],
        c5: [{ san: 'Nf3', isUserMove: true, annotation: 'This is a Sicilian now: prepare d4.', accept: { san: ['d4', 'Nge2'] } }],
        d5: [{ san: 'Nxd5', isUserMove: true, annotation: 'A free pawn: ...c6 only drives the knight home (Stockfish +1.6).', hintTheme: 'Does anything guard d5 well?', accept: { san: ['exd5'] } }],
      },
    },
    { san: 'd4', isUserMove: true, annotation: 'Take the centre.', hintTheme: 'Your own set-up' },
    {
      san: 'd6',
      isUserMove: false,
      frequency: 7,
      alternatives: {
        c6: [
          { san: 'Be3', isUserMove: true, frequency: 1, annotation: 'The set-up goes on.', hintTheme: 'Your own set-up' },
          { san: 'd5', isUserMove: false },
          { san: 'e5', isUserMove: true, annotation: 'Close the centre: the g7 bishop looks at a wall (Stockfish +0.8).', hintTheme: 'Shut the bishop in' },
        ],
        c5: [
          { san: 'Be3', isUserMove: true, annotation: 'Guard d4 and develop.', hintTheme: 'Guard d4 and develop' },
          { san: 'cxd4', isUserMove: false },
          { san: 'Bxd4', isUserMove: true, annotation: 'Offer a trade of bishops: the black king will miss his (Stockfish +0.8).' },
        ],
        e6: [
          { san: 'Be3', isUserMove: true, frequency: 3, annotation: 'The set-up goes on.', hintTheme: 'Your own set-up' },
          { san: 'Ne7', isUserMove: false, frequency: 2 },
          { san: 'Qd2', isUserMove: true, annotation: 'Queen and bishop look at h6 (Stockfish +1.1).', hintTheme: 'Your own set-up', accept: { san: ['h4', 'Nf3'] } },
        ],
      },
    },
    { san: 'Be3', isUserMove: true, annotation: 'The bishop makes room for the queen on d2.', hintTheme: 'Your own set-up' },
    {
      san: 'Nf6',
      isUserMove: false,
      frequency: 5,
      alternatives: {
        Nc6: [{ san: 'Qd2', isUserMove: true, frequency: 1, annotation: 'Queen and bishop look at h6.', hintTheme: 'Your own set-up', accept: { san: ['Nf3', 'h4'] } }],
        c6: [
          { san: 'Qd2', isUserMove: true, annotation: 'Queen and bishop look at h6.', hintTheme: 'Your own set-up' },
          { san: 'b5', isUserMove: false, frequency: 1 },
          { san: 'Nf3', isUserMove: true, annotation: 'Black plays on the side where you want to castle: develop first (Stockfish +0.7).', accept: { san: ['Bd3', 'a3', 'O-O-O'] } },
        ],
        a6: [
          { san: 'Qd2', isUserMove: true, annotation: 'Queen and bishop look at h6.', hintTheme: 'Your own set-up' },
          { san: 'b5', isUserMove: false },
          { san: 'O-O-O', isUserMove: true, annotation: 'Black has no piece out on that side yet: castle and be faster (Stockfish +0.6).', hintTheme: 'Your own set-up', accept: { san: ['h4', 'f3'] } },
        ],
        Nd7: [{ san: 'Qd2', isUserMove: true, frequency: 1, annotation: 'Queen and bishop look at h6.', hintTheme: 'Your own set-up', accept: { san: ['Nf3', 'Be2'] } }],
      },
    },
    { san: 'Qd2', isUserMove: true, annotation: 'Queen and bishop look at h6.', hintTheme: 'Your own set-up' },
    { san: 'O-O', isUserMove: false, frequency: 3 },
    { san: 'O-O-O', isUserMove: true, annotation: 'Castle long: your king is safe there, and the h-pawn is free to run.', hintTheme: 'Your own set-up' },
    {
      san: 'c6',
      isUserMove: false,
      annotation: 'Black prepares ...b5.',
      alternatives: {
        b5: [
          {
            san: 'Bxb5',
            isUserMove: true,
            frequency: 1,
            annotation: 'Nothing guards it: take it (Stockfish +1.9).',
            hintTheme: 'Does anything guard b5?',
            wrongMoveFeedback: {
              h4: '7.h4 was your move here in October. The attack can wait one move: the pawn on b5 has no guard, and if it stays it goes to b4 and costs you e4.',
            },
          },
          {
            san: 'c6',
            isUserMove: false,
            alternatives: {
              Nxe4: [{ san: 'Nxe4', isUserMove: true, annotation: 'The c3 knight guarded e4: a piece for a pawn.', hintTheme: 'Who guards e4?' }],
            },
          },
          { san: 'Ba4', isUserMove: true, annotation: 'Step back. You are a pawn up, and the attack goes on.' },
        ],
        c5: [
          {
            san: 'dxc5',
            isUserMove: true,
            frequency: 1,
            annotation: 'Take: the d-file opens, and your rook looks at the black queen (Stockfish +1.4).',
            hintTheme: 'What does the rook on d1 look at?',
            wrongMoveFeedback: {
              Be2: '7.Be2 was your move here in November. It lets Black trade on d4 and gain time on your pieces. Take on c5: the rook on d1 comes to life.',
            },
          },
          {
            san: 'Qa5',
            isUserMove: false,
            alternatives: {
              dxc5: [{ san: 'Qxd8', isUserMove: true, annotation: 'The pawn left d6, and the queen is lost: the rook on d1 stands behind yours.', hintTheme: 'What opened?' }],
              Ng4: [{ san: 'cxd6', isUserMove: true, annotation: 'Take on: the d-file is yours.', accept: { san: ['Nf3', 'Bc4', 'Nge2'] } }],
            },
          },
          { san: 'cxd6', isUserMove: true, annotation: 'Take on: the d-file is yours (Stockfish +2).', hintTheme: 'Open the d-file' },
        ],
        e5: [
          { san: 'dxe5', isUserMove: true, annotation: 'Take: the d-file opens, and your rook looks at the black queen (Stockfish +3).', hintTheme: 'What does the rook on d1 look at?' },
          {
            san: 'Ng4',
            isUserMove: false,
            alternatives: {
              dxe5: [{ san: 'Qxd8', isUserMove: true, annotation: 'The pawn left d6, and the queen is lost: the rook on d1 stands behind yours.', hintTheme: 'What opened?' }],
            },
          },
          { san: 'Bg5', isUserMove: true, annotation: 'Step past the knight and hit the queen.', hintTheme: 'Step past the knight' },
        ],
        Nc6: [
          { san: 'h4', isUserMove: true, frequency: 2, annotation: 'The h-pawn runs. h5 opens the file at the king.', hintTheme: 'Start the attack' },
          { san: 'e5', isUserMove: false },
          { san: 'd5', isUserMove: true, annotation: 'The knight is hit and the centre is closed: now the side attack is worth double (Stockfish +0.9).', hintTheme: 'Hit the c6 knight' },
        ],
        a5: [
          { san: 'h4', isUserMove: true, frequency: 1, annotation: 'The h-pawn runs. It is one step ahead of the a-pawn.', hintTheme: 'Start the attack' },
          { san: 'a4', isUserMove: false },
          { san: 'h5', isUserMove: true, annotation: 'Go on: if the knight takes, the h-file opens for your rook (Stockfish +2).', hintTheme: 'Open the h-file' },
        ],
        Ng4: [
          { san: 'Bg5', isUserMove: true, annotation: 'The bishop steps past the knight.', hintTheme: 'Step past the knight', accept: { san: ['Bf4', 'h4'] } },
        ],
        Bg4: [
          { san: 'f3', isUserMove: true, annotation: 'Send the bishop back; the pawn also guards e4 (Stockfish +2).', hintTheme: 'Gain time on the bishop' },
          { san: 'Bd7', isUserMove: false },
          { san: 'h4', isUserMove: true, annotation: 'The h-pawn runs.', hintTheme: 'Start the attack', accept: { san: ['e5', 'g4'] } },
        ],
      },
    },
    {
      san: 'h4',
      isUserMove: true,
      annotation: 'The h-pawn runs. With h4 in your set-up you scored 7 points in 9 games.',
      hintTheme: 'Start the attack',
    },
    {
      san: 'b5',
      isUserMove: false,
      annotation: 'Black wants ...b4 to chase the knight that guards e4.',
      alternatives: {
        h5: [{ san: 'f3', isUserMove: true, annotation: 'Black stopped the h-pawn. Prepare g4 to open the file by force (Stockfish +1.1).', hintTheme: 'Prepare g4', accept: { san: ['Bh6', 'Kb1'] } }],
        Qa5: [{ san: 'Bh6', isUserMove: true, annotation: 'Trade the bishop that guards the king (Stockfish +1.8).', hintTheme: 'Trade the guard', accept: { san: ['Kb1', 'h5', 'f3'] } }],
      },
    },
    {
      san: 'f3',
      isUserMove: true,
      annotation: 'Now guard e4 with a pawn, before ...b4 drives the knight away. It also closes g4.',
      hintTheme: 'What will guard e4 after ...b4?',
      wrongMoveFeedback: {
        h5: '8.h5 is too fast: 8...b4 drives the knight away, and then ...Nxe4 comes with a hit on your queen. First f3.',
      },
    },
    {
      san: 'b4',
      isUserMove: false,
      alternatives: {
        Nbd7: [{ san: 'Bh6', isUserMove: true, annotation: 'Trade the bishop that guards the king.', hintTheme: 'Trade the guard', accept: { san: ['g4', 'h5', 'Kb1'] } }],
      },
    },
    { san: 'Nce2', isUserMove: true, annotation: 'The knight joins the king\'s side: g3 and f4 are waiting.', hintTheme: 'Where does the knight help the attack?' },
    { san: 'Qa5', isUserMove: false },
    { san: 'Kb1', isUserMove: true, annotation: 'One quiet move guards a2. Then h5, g4 and Bh6 (Stockfish +1.3).', hintTheme: 'What does the queen on a5 hit?' },
  ],
  exercises: [
    {
      id: 'ex-pirc-qxh7',
      title: 'What the h-File Is For',
      // Your game: 1.e4 g6 2.d4 Bg7 3.Nc3 d6 4.Be3 e6 5.Qd2 Ne7 6.O-O-O Nd7 7.h4 O-O 8.h5 f5 9.Bh6 Bxh6 10.Qxh6 fxe4 11.hxg6 Nxg6
      fen: 'r1bq1rk1/pppn3p/3pp1nQ/8/3Pp3/2N5/PPP2PP1/2KR1BNR w - - 0 12',
      turn: 'w',
      difficultyRating: 1,
      prompt: 'White to play. You found this in February. Can you find it again?',
      solutionSan: ['Qxh7#'],
      explanation:
        '12.Qxh7 is mate: the rook on h1 stands behind the queen. The whole plan in one picture: castle long, h4 and h5, trade the bishop with Bh6, take on g6, and the h-file is open.',
    },
    {
      id: 'ex-pirc-e5',
      title: 'Hit the Guard First',
      // Your game: 1.e4 d6 2.Nc3 g6 3.d4 Bg7 4.Be3 Nf6 5.Qd2 O-O 6.O-O-O a5 7.h4 b5 8.Bxb5 Bd7 9.Be2 a4 10.g4 Bxg4
      fen: 'rn1q1rk1/2p1ppbp/3p1np1/8/p2PP1bP/2N1B3/PPPQBP2/2KR2NR w - - 0 11',
      turn: 'w',
      difficultyRating: 3,
      prompt: 'White to play. Black took on g4 with the bishop. What does White play?',
      solutionSan: ['e5'],
      explanation:
        '11.e5 hits the knight on f6, the only guard of the bishop on g4 (Stockfish +4.9). Black loses material whatever happens: after 11...Bxe2 12.exf6 the pawn hits the bishop on g7 as well. In your game you played 11.Bh6, and the chance was gone.',
    },
    {
      id: 'ex-pirc-gxf3',
      title: 'Which Way to Take?',
      // Your game: 1.e4 d6 2.Nf3 g6 3.Nc3 Bg7 4.d4 Nd7 5.Be3 c6 6.Qd2 Qc7 7.O-O-O Ngf6 8.Be2 O-O 9.h4 Nb6 10.h5 Bg4 11.Bh6 Bxf3
      fen: 'r4rk1/ppq1ppbp/1npp1npB/7P/3PP3/2N2b2/PPPQBPP1/2KR3R w - - 0 12',
      turn: 'w',
      difficultyRating: 2,
      prompt: 'White to play. The bishop or the pawn can take on f3. Which one, when your king is on c1?',
      solutionSan: ['gxf3'],
      explanation:
        '12.gxf3 opens the g-file, a second road to the black king (Stockfish +3). Your own king is far away, so the doubled pawns do not matter. In your game you played 12.Bxf3, which lets the knight come to c4 with a gain of time.',
    },
  ],
});

export const petrovLesson: CurriculumLesson = buildVerifiedLesson({
  ...SOURCE,
  id: 'lesson-white-vs-petrov',
  title: 'Against the Petrov: Take on e5, Then What?',
  subtitle: 'One answer to each third move of Black\'s',
  eco: 'C42',
  startPly: 4,
  description:
    'The Petrov, 2...Nf6, came up in 5 of your games in the last year: 2 points. You took on e5 every time, and that is right. What was missing is the next move. If Black takes back at once with the knight, 4.Qe2 hits it, and it cannot simply run: a check from c6 would win the queen. If Black offers a pawn with 3...Nc6, take the knight and stay calm. If the queen comes to e7, go home to f3. And after 3...d6, the best reply, go home as well and build your centre.',
  thematicObjective: '3.Nxe5. 3...Nxe4: 4.Qe2. 3...Nc6: 4.Nxc6 and 5.d3. 3...Qe7: 4.Nf3 and castle fast. 3...d6: 4.Nf3 and 5.d4.',
  keyTacticalMotif: 'A knight that moves off the e-file uncovers the queen on e2: Nc6+ wins the black queen',
  planMilestones: [{ kind: 'castle' }],
  moves: [
    { san: 'e4', isUserMove: true },
    { san: 'e5', isUserMove: false, frequency: 139 },
    { san: 'Nf3', isUserMove: true },
    { san: 'Nf6', isUserMove: false, frequency: 5, annotation: 'The Petrov: Black does not guard e5, he hits e4.' },
    {
      san: 'Nxe5',
      isUserMove: true,
      annotation: 'Take it. You did so in all 5 games.',
      hintTheme: 'Take what is free',
      wrongMoveFeedback: {
        d3: '3.d3 guards e4 and gives up the chance (Stockfish 0.0). The pawn on e5 has no guard: take it.',
        d4: '3.d4 is a good move too (Stockfish +0.3). This course takes the pawn, as you do.',
        Nc3: '3.Nc3 is sound and quiet. This course takes the pawn, as you do.',
      },
    },
    {
      san: 'Nxe4',
      isUserMove: false,
      frequency: 2,
      annotation: 'Black takes back at once. This is a mistake.',
      alternatives: {
        Qe7: [
          {
            san: 'Nf3',
            isUserMove: true,
            frequency: 2,
            annotation: 'Go home. Black gets the pawn back, but the queen stands in front of her own king.',
            hintTheme: 'Who loses time after ...Qxe4+?',
            wrongMoveFeedback: {
              Ng4: '4.Ng4 was your move in March. Black takes on e4 with check and is level (Stockfish 0.0). From f3 the knight helps you to castle fast.',
              d4: '4.d4 is a good move too (Stockfish +0.9), but after 4...d6 5.Nf3 Nxe4 the pin on the e-file gave you trouble in June. 4.Nf3 is simpler.',
            },
          },
          {
            san: 'Qxe4+',
            isUserMove: false,
            alternatives: {
              Nxe4: [{ san: 'Be2', isUserMove: true, annotation: 'Close the e-file, then castle and hit the knight with d3.', hintTheme: 'Close the file to your king' }],
            },
          },
          { san: 'Be2', isUserMove: true, annotation: 'Close the e-file. The queen on e4 is your target now.', hintTheme: 'Close the file to your king' },
          {
            san: 'Be7',
            isUserMove: false,
            alternatives: {
              Nc6: [{ san: 'O-O', isUserMove: true, annotation: 'Castle. Re1 hits the queen next (Stockfish +1.1).', hintTheme: 'Castle and gain time', accept: { san: ['Nc3', 'd4'] } }],
            },
          },
          { san: 'O-O', isUserMove: true, annotation: 'Castle. Re1 and Nc3 gain time on the queen (Stockfish +0.7).', hintTheme: 'Castle and gain time', accept: { san: ['d4', 'c4'] } },
        ],
        Nc6: [
          {
            san: 'Nxc6',
            isUserMove: true,
            frequency: 1,
            annotation: 'Take the knight. Black gives a pawn for quick pieces, and hopes that you hurry.',
            hintTheme: 'Take, then stay calm',
            wrongMoveFeedback: {
              d4: '4.d4 was your move in October. It is playable, but 4.Nxc6 is much stronger (Stockfish +1.9 against +0.7).',
            },
          },
          {
            san: 'dxc6',
            isUserMove: false,
            alternatives: {
              bxc6: [{ san: 'Nc3', isUserMove: true, annotation: 'Guard e4 and develop. You are a pawn up (Stockfish +2).', accept: { san: ['e5', 'd3'] } }],
            },
          },
          {
            san: 'd3',
            isUserMove: true,
            annotation: 'Guard e4 and stay calm (Stockfish +2).',
            hintTheme: 'Guard first, attack later',
            wrongMoveFeedback: {
              e5: '5.e5 looks active and gives the advantage away: 5...Nd5 or 5...Ne4, and Black\'s pieces pour out (Stockfish -1). Guard e4 with d3.',
            },
          },
          { san: 'Bc5', isUserMove: false },
          {
            san: 'Be2',
            isUserMove: true,
            annotation: 'Close the e-file and watch g4.',
            hintTheme: 'Watch g4 and f2',
            wrongMoveFeedback: {
              Bg5: '6.Bg5 falls into the trap: 6...Nxe4! and if 7.Bxd8 Bxf2+ 8.Ke2 Bg4 is mate. Play 6.Be2.',
            },
          },
          {
            san: 'h5',
            isUserMove: false,
            alternatives: {
              Ng4: [
                { san: 'Bxg4', isUserMove: true, annotation: 'Trade the attacker at once.', hintTheme: 'Trade the attacker' },
                { san: 'Qh4', isUserMove: false },
                { san: 'Qf3', isUserMove: true, annotation: 'Guard f2 and the bishop. The queens go, and the extra pawn stays (Stockfish +2).', hintTheme: 'Guard f2 and g4' },
              ],
            },
          },
          { san: 'c3', isUserMove: true, annotation: 'Prepare d4: it shuts out the bishop on c5 (Stockfish +3).', hintTheme: 'Shut out the c5 bishop' },
          { san: 'Ng4', isUserMove: false },
          { san: 'd4', isUserMove: true, annotation: 'The bishop has to go, and the attack is over.', hintTheme: 'Shut out the c5 bishop' },
        ],
        d6: [
          {
            san: 'Nf3',
            isUserMove: true,
            annotation: 'Go home: the best answer to the best defence.',
            hintTheme: 'The knight is hit: go home',
            wrongMoveFeedback: {
              Nxf7: '4.Nxf7 gives a knight for two pawns and an open king. It is a famous gamble (Stockfish -0.8). Go home to f3.',
            },
          },
          { san: 'Nxe4', isUserMove: false },
          { san: 'd4', isUserMove: true, annotation: 'Take the centre.', hintTheme: 'Take the centre' },
          {
            san: 'd5',
            isUserMove: false,
            alternatives: {
              Nf6: [{ san: 'Bd3', isUserMove: true, annotation: 'Develop and castle. You have more space (Stockfish +0.5).', accept: { san: ['c4', 'h3'] } }],
              Be7: [{ san: 'Bd3', isUserMove: true, annotation: 'Hit the knight on e4.', hintTheme: 'Develop with tempo' }],
            },
          },
          { san: 'Bd3', isUserMove: true, annotation: 'Hit the knight on e4.', hintTheme: 'Develop with tempo' },
          {
            san: 'Nc6',
            isUserMove: false,
            alternatives: {
              Bd6: [{ san: 'O-O', isUserMove: true, annotation: 'Castle. c4 comes next and hits d5.' }],
              Bg4: [{ san: 'O-O', isUserMove: true, annotation: 'Castle. c4 comes next and hits d5.', accept: { san: ['h3'] } }],
            },
          },
          { san: 'O-O', isUserMove: true, annotation: 'Castle. c4 or Re1 comes next (Stockfish +0.4).' },
        ],
        Bc5: [{ san: 'd4', isUserMove: true, annotation: 'Take the centre with a gain of time on the bishop (Stockfish +1.9).', hintTheme: 'Gain time on the bishop' }],
      },
    },
    {
      san: 'Qe2',
      isUserMove: true,
      annotation: 'Hit the knight. It is pinned by a threat: if it leaves the e-file, your own knight gives a check.',
      hintTheme: 'Line up on the e-file',
      wrongMoveFeedback: {
        Qf3: '4.Qf3 was your move in both games. It hits the knight too, but it does not look at the king: 4...Nf6 or 4...Ng5 gets away (Stockfish 0.0 or less). From e2 the queen looks down the e-file.',
        d4: '4.d4 is sound (Stockfish +0.3), but 4.Qe2 asks the harder question: every natural knight move loses the queen.',
      },
    },
    {
      san: 'Qe7',
      isUserMove: false,
      annotation: 'The best defence: Black gives the knight back to break the pin.',
      alternatives: {
        Nf6: [{ san: 'Nc6+', isUserMove: true, annotation: 'The knight uncovers the check from e2 and hits the queen on d8: she is lost (Stockfish +8).', hintTheme: 'A discovered check' }],
        Ng5: [{ san: 'Nc6+', isUserMove: true, annotation: 'The knight uncovers the check from e2 and hits the queen on d8: she is lost.', hintTheme: 'A discovered check' }],
        Nc5: [{ san: 'Nc6+', isUserMove: true, annotation: 'The knight uncovers the check from e2 and hits the queen on d8: she is lost.', hintTheme: 'A discovered check' }],
        d5: [
          { san: 'd3', isUserMove: true, annotation: 'Hit the knight again. It still cannot run.', hintTheme: 'Hit the pinned piece again' },
          {
            san: 'Qe7',
            isUserMove: false,
            alternatives: {
              Nf6: [{ san: 'Nc6+', isUserMove: true, annotation: 'The same check: the queen is lost.', hintTheme: 'A discovered check' }],
              Nc5: [{ san: 'Nc6+', isUserMove: true, annotation: 'The same check: the queen is lost.', hintTheme: 'A discovered check' }],
            },
          },
          { san: 'dxe4', isUserMove: true, annotation: 'Take the knight.' },
          { san: 'Qxe5', isUserMove: false },
          { san: 'exd5', isUserMove: true, annotation: 'A clean pawn up (Stockfish +1.5).', hintTheme: 'Take what is left' },
        ],
      },
    },
    { san: 'Qxe4', isUserMove: true, annotation: 'Take the knight. Now your own knight is pinned, and Black wins it back.' },
    { san: 'd6', isUserMove: false },
    { san: 'd4', isUserMove: true, annotation: 'Guard the knight: when it falls, a pawn takes back.', hintTheme: 'Guard the pinned knight' },
    {
      san: 'dxe5',
      isUserMove: false,
      alternatives: {
        f6: [{ san: 'Nc3', isUserMove: true, annotation: 'Let the knight go: Nd5 is coming and will hit the queen and c7 (Stockfish +3.6).', hintTheme: 'What does the black queen fear?' }],
      },
    },
    { san: 'dxe5', isUserMove: true, annotation: 'You are a pawn up.' },
    { san: 'Nc6', isUserMove: false },
    { san: 'Nc3', isUserMove: true, annotation: 'Develop. Black gets the pawn back, but you are ahead.', hintTheme: 'Develop first' },
    { san: 'Qxe5', isUserMove: false },
    { san: 'Qxe5+', isUserMove: true, annotation: 'Trade the queens.' },
    { san: 'Nxe5', isUserMove: false },
    { san: 'Bf4', isUserMove: true, annotation: 'Hit the knight and c7, and castle long next. The better game without risk (Stockfish +0.5).', hintTheme: 'Develop with tempo', accept: { san: ['Nb5'] } },
  ],
  exercises: [
    {
      id: 'ex-petrov-qxe5',
      title: 'Check First',
      // Your game: 1.e4 e5 2.Nf3 Nf6 3.Nxe5 Nc6 4.d4 Nxe4 5.Qf3 Ng5 6.Qf4 Nxe5
      fen: 'r1bqkb1r/pppp1ppp/8/4n1n1/3P1Q2/8/PPP2PPP/RNB1KB1R w KQkq - 0 7',
      turn: 'w',
      difficultyRating: 2,
      prompt: 'White to play. Two pieces can take on e5. Which one?',
      solutionSan: ['Qxe5+', 'Be7', 'Bxg5'],
      explanation:
        '7.Qxe5+ takes with check, so Black has no time to save the other knight: 7...Be7 8.Bxg5 wins a piece (Stockfish +4.9). In your game you took with the pawn, 7.dxe5, and the knight on g5 got away with a hit on your queen.',
    },
  ],
});

export const whitePlanLessons: CurriculumLesson[] = [pircModernLesson, petrovLesson];
