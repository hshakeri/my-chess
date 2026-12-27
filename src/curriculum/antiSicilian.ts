import { CurriculumLesson } from '../types/curriculum';
import { buildVerifiedLesson } from './builder';

/**
 * White against the Sicilian: the c3-d4 centre behind hoot65's own 2.Nf3. Until 2026-12-27 the lesson
 * taught 2.c3, which hoot65 had not played once in the last year's 26 Sicilians; 2.Nf3 came in 22.
 *
 * One plan: 2.Nf3, 3.c3, 4.d4, and the c-pawn takes back. It is the centre of the Italian and the Evans, and
 * against 2...e6 it leads into the French Advance (lesson-white-vs-french). Two answers when a knight hits e4:
 *   - e5 is free: push past the knight (2...Nc6, 2...e6: sicilianCounterLesson)
 *   - a pawn on d6 covers e5: 4.Be2, because 4...Nxe4 loses the knight to 5.Qa4+ (alapinSicilianCentre)
 *
 * `frequency` is the number of hoot65's games of the last year (25 December 2025 to 25 December 2026) that
 * reached the position after Black's second move. hoot65 has not played 3.c3, so later replies have no count and
 * weigh 1. Against 2...d6 the engine rates 3.c3 and 3.Bc4 alike (0.0; 3.d4 is +0.4): the case for c3 is one plan
 * for every reply and the French Advance after ...e6, not a better score. Counts are replayed by tests/unit/curriculum/anti-sicilian.spec.ts. Evaluations are Stockfish 19's
 * at depth 16 to 20, in pawns, from White's side.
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
  c3: '2.c3 leads to the same centre. This course keeps your own move, 2.Nf3 (22 of your 26 Sicilians in the last year), and plays c3 next.',
  Bc4: '2.Bc4 is met by ...e6, and the bishop looks at a wall. Your 4 games with it brought 2 points. Start with the knight; c3 and d4 come next.',
};
const THIRD_BC4 =
  '3.Bc4 is playable: with the bishop on c4 by move three you scored 11 points in 22 games, exactly half. But ...e6 closes its line. Build the centre first, and let the bishop come to c4 when it hits something.';

export const alapinSicilianCentre: CurriculumLesson = buildVerifiedLesson({
  ...SOURCE,
  id: 'lesson-alapin-sicilian-centre',
  title: 'Meeting the Sicilian: One Plan for the Centre',
  subtitle: 'Who takes back on d4, a piece or a pawn?',
  eco: 'B50',
  startPly: 2,
  description:
    'You scored 11 points in 26 games against the Sicilian in the last year. Keep your 2.Nf3 and change one move: 3.c3 instead of 3.Bc4. It is not a stronger move by the engine; it gives you one plan against every reply. d4 follows, and when Black takes, the c-pawn takes back: two pawns stand side by side in the centre, as in your Italian. This lesson is about 2...d6, 2...g6 and 2...a6. With a pawn on d6 you cannot push e5 when a knight hits e4, and you need not: after 4.Be2 the pawn is guarded by a trick.',
  thematicObjective: '2.Nf3, 3.c3, then d4, and take back with the c-pawn. With ...d6 and ...Nf6 on the board: 4.Be2, and 4...Nxe4 5.Qa4+ wins the knight.',
  keyTacticalMotif: 'A queen check on a4 that also hits a knight on e4',
  planMilestones: [{ kind: 'castle' }],
  moves: [
    { san: 'e4', isUserMove: true },
    { san: 'c5', isUserMove: false },
    { san: 'Nf3', isUserMove: true, annotation: 'Your own move. It supports d4.', hintTheme: 'Your usual knight', wrongMoveFeedback: SECOND },
    {
      san: 'd6',
      isUserMove: false,
      frequency: 5,
      alternatives: {
        g6: [
          { san: 'c3', isUserMove: true, frequency: 1, annotation: 'Prepare d4: the pawn will take back there.', hintTheme: 'Prepare the centre' },
          {
            san: 'Bg7',
            isUserMove: false,
            alternatives: {
              d5: [
                { san: 'exd5', isUserMove: true, annotation: 'Take: the queen has to come out.' },
                { san: 'Qxd5', isUserMove: false },
                { san: 'd4', isUserMove: true, annotation: 'The centre, already guarded by the c-pawn.', hintTheme: 'Take the centre' },
              ],
              Nf6: [{ san: 'e5', isUserMove: true, annotation: 'The knight hit e4: push past it (Stockfish +0.6).', hintTheme: 'A knight on f6: is e5 free?' }],
            },
          },
          { san: 'd4', isUserMove: true, annotation: 'Take the centre.', hintTheme: 'Take the centre' },
          { san: 'cxd4', isUserMove: false },
          { san: 'cxd4', isUserMove: true, annotation: 'Two pawns side by side. The bishop on g7 looks at a guarded pawn.', hintTheme: 'Take back with the pawn' },
          {
            san: 'd6',
            isUserMove: false,
            alternatives: {
              d5: [{ san: 'e5', isUserMove: true, annotation: 'Close the centre: the g7 bishop is shut in (Stockfish +0.8).', hintTheme: 'Shut the bishop in' }],
            },
          },
          { san: 'Nc3', isUserMove: true, annotation: 'The c-pawn has left c3, so the knight gets its square. It guards e4 (Stockfish +0.7).', accept: { san: ['Be2', 'h3', 'Be3', 'Bd3'] } },
        ],
        a6: [
          { san: 'c3', isUserMove: true, frequency: 1, annotation: 'Prepare d4: the pawn will take back there.', hintTheme: 'Prepare the centre' },
          {
            san: 'd5',
            isUserMove: false,
            alternatives: {
              e6: [
                { san: 'd4', isUserMove: true, annotation: 'Take the centre.', hintTheme: 'Take the centre' },
                { san: 'd5', isUserMove: false },
                { san: 'e5', isUserMove: true, annotation: 'Close the centre. This is your French Advance (Stockfish +0.5).', hintTheme: 'Which opening is this now?' },
              ],
              Nf6: [{ san: 'e5', isUserMove: true, annotation: 'The knight hit e4: push past it (Stockfish +0.7).', hintTheme: 'A knight on f6: is e5 free?' }],
              b5: [{ san: 'd4', isUserMove: true, annotation: 'Black plays on the side: take the centre (Stockfish +0.9).', hintTheme: 'Take the centre' }],
            },
          },
          { san: 'exd5', isUserMove: true, annotation: 'Take: the queen has to come out.' },
          { san: 'Qxd5', isUserMove: false },
          { san: 'd4', isUserMove: true, annotation: 'The centre, already guarded by the c-pawn.', hintTheme: 'Take the centre', accept: { san: ['Na3', 'Be2'] } },
        ],
      },
    },
    {
      san: 'c3',
      isUserMove: true,
      annotation: 'Prepare d4: when Black takes there, this pawn takes back.',
      hintTheme: 'Prepare the centre',
      wrongMoveFeedback: {
        Bc4: THIRD_BC4,
        d4: '3.d4 is a good move too (Stockfish +0.3), but after 3...cxd4 a piece has to take back, and Black gets a centre pawn for a side pawn. This course prepares it with c3, so that a pawn takes back.',
      },
    },
    {
      san: 'Nf6',
      isUserMove: false,
      annotation: 'The knight hits e4, and the pawn on d6 covers e5.',
      alternatives: {
        Nc6: [
          { san: 'd4', isUserMove: true, annotation: 'Take the centre.', hintTheme: 'Take the centre' },
          { san: 'cxd4', isUserMove: false },
          { san: 'cxd4', isUserMove: true, annotation: 'Two pawns side by side.', hintTheme: 'Take back with the pawn' },
          { san: 'Nf6', isUserMove: false },
          { san: 'Nc3', isUserMove: true, annotation: 'The c-pawn has left c3, so the knight gets its square and guards e4 (Stockfish +0.8).', hintTheme: 'Guard e4 with a developing move' },
        ],
        Bg4: [
          { san: 'd4', isUserMove: true, annotation: 'Do not mind the pin: take the centre.', hintTheme: 'Take the centre' },
          {
            san: 'cxd4',
            isUserMove: false,
            alternatives: {
              Bxf3: [{ san: 'Qxf3', isUserMove: true, annotation: 'The queen takes back and looks at b7 (Stockfish +1.6).' }],
            },
          },
          { san: 'cxd4', isUserMove: true, annotation: 'Two pawns side by side.', hintTheme: 'Take back with the pawn' },
          { san: 'Nf6', isUserMove: false },
          { san: 'Nc3', isUserMove: true, annotation: 'Guard e4. Qb3 comes next: the bishop has left b7 (Stockfish +1.2).', hintTheme: 'Guard e4 with a developing move', accept: { san: ['Qb3', 'Bb5+', 'h3'] } },
        ],
        g6: [
          { san: 'd4', isUserMove: true, annotation: 'Take the centre.', hintTheme: 'Take the centre' },
          { san: 'cxd4', isUserMove: false },
          { san: 'cxd4', isUserMove: true, annotation: 'Two pawns side by side.', hintTheme: 'Take back with the pawn' },
          { san: 'Nf6', isUserMove: false },
          { san: 'Nc3', isUserMove: true, annotation: 'The c-pawn has left c3, so the knight gets its square and guards e4.', hintTheme: 'Guard e4 with a developing move', accept: { san: ['Bd3', 'Bb5+'] } },
        ],
        e5: [
          { san: 'Bc4', isUserMove: true, annotation: 'Now your bishop: after ...e5 no pawn can close its line to f7 on e6 (Stockfish +0.9).', hintTheme: 'Which line did ...e5 leave open?', accept: { san: ['d4'] } },
        ],
      },
    },
    {
      san: 'Be2',
      isUserMove: true,
      annotation: 'Your pawn stands on the knight\'s square c3, so e4 has no guard. It needs none: a trick protects it.',
      hintTheme: 'What happens if the knight takes e4?',
      wrongMoveFeedback: {
        e5: '4.e5 is met by 4...dxe5, and after 5.Nxe5 the centre you wanted to build is gone (Stockfish 0.0 or less). A pawn on d6 means: do not push. Play 4.Be2.',
        d4: '4.d4 really loses the pawn: after 4...Nxe4 the check 5.Qa4+ does not help, because your own pawn on d4 blocks the fourth rank. Play 4.Be2 first.',
      },
    },
    {
      san: 'Nc6',
      isUserMove: false,
      annotation: 'The knight blocks the check on a4 before it comes. Now e4 is in danger, so it is time for d4.',
      alternatives: {
        Nxe4: [
          { san: 'Qa4+', isUserMove: true, annotation: 'Check, and along the fourth rank the queen hits the knight.', hintTheme: 'A check that hits a loose piece' },
          { san: 'Nc6', isUserMove: false },
          { san: 'Qxe4', isUserMove: true, annotation: 'A knight for a pawn (Stockfish +4).' },
        ],
        g6: [
          { san: 'O-O', isUserMove: true, annotation: 'Castle. The trick still guards e4.' },
          {
            san: 'Bg7',
            isUserMove: false,
            alternatives: {
              Nxe4: [
                { san: 'Qa4+', isUserMove: true, annotation: 'Check, and along the fourth rank the queen hits the knight.', hintTheme: 'A check that hits a loose piece' },
              ],
            },
          },
          { san: 'Re1', isUserMove: true, annotation: 'Black can castle now, and then the check is gone. Guard e4 with the rook.', hintTheme: 'The trick runs out: guard e4', accept: { san: ['Bb5+', 'h3', 'Qc2'] } },
        ],
        e6: [
          { san: 'O-O', isUserMove: true, annotation: 'Castle. The trick still guards e4.' },
          { san: 'Be7', isUserMove: false },
          { san: 'Re1', isUserMove: true, annotation: 'Black can castle now, and then the check is gone. Guard e4 with the rook.', hintTheme: 'The trick runs out: guard e4', accept: { san: ['d3'] } },
        ],
        Bg4: [{ san: 'O-O', isUserMove: true, annotation: 'Castle. The trick still guards e4 (Stockfish +0.4).', accept: { san: ['Qb3', 'h3'] } }],
      },
    },
    {
      san: 'd4',
      isUserMove: true,
      annotation: 'Take the centre. The next step d5 will hit the c6 knight.',
      hintTheme: 'Take the centre',
    },
    {
      san: 'cxd4',
      isUserMove: false,
      alternatives: {
        Nxe4: [
          { san: 'd5', isUserMove: true, annotation: 'Hit the c6 knight. When it moves, Qa4+ is check again and takes the knight on e4 (Stockfish +3).', hintTheme: 'Chase the piece that blocks the check' },
          { san: 'Ne5', isUserMove: false },
          { san: 'Qa4+', isUserMove: true, annotation: 'The knight on e4 falls.', hintTheme: 'A check that hits a loose piece' },
        ],
      },
    },
    {
      san: 'cxd4',
      isUserMove: true,
      annotation: 'Two pawns side by side.',
      hintTheme: 'Take back with the pawn',
      wrongMoveFeedback: {
        Nxd4: '6.Nxd4 gives up the second centre pawn and leaves e4 to the knight. The c3 pawn was put there to take back.',
      },
    },
    {
      san: 'd5',
      isUserMove: false,
      alternatives: {
        Nxe4: [
          { san: 'd5', isUserMove: true, annotation: 'Hit the c6 knight: it blocks your check on a4.', hintTheme: 'Chase the piece that blocks the check' },
          {
            san: 'Ne5',
            isUserMove: false,
            alternatives: {
              'Qa5+': [
                { san: 'Nc3', isUserMove: true, annotation: 'Block and develop. Black has to give a piece back or fall behind (Stockfish +0.8).' },
                { san: 'Nxc3', isUserMove: false },
                { san: 'bxc3', isUserMove: true, annotation: 'The c6 knight is still hit. Castle next; the open lines are yours.' },
              ],
            },
          },
          { san: 'Qa4+', isUserMove: true, annotation: 'Check, and the knight on e4 falls (Stockfish +6).', hintTheme: 'A check that hits a loose piece' },
          { san: 'Bd7', isUserMove: false },
          { san: 'Qxe4', isUserMove: true, annotation: 'A piece up.' },
        ],
        g6: [{ san: 'Nc3', isUserMove: true, annotation: 'The c-pawn has left c3, so the knight gets its square and guards e4.', hintTheme: 'Guard e4 with a developing move', accept: { san: ['d5', 'O-O'] } }],
      },
    },
    { san: 'e5', isUserMove: true, annotation: 'The d-pawn has left d6, so e5 is free: push past the knight.', hintTheme: 'A knight on f6: is e5 free?' },
    { san: 'Ne4', isUserMove: false },
    { san: 'O-O', isUserMove: true, annotation: 'Castle. You have more space and an easy game (Stockfish +0.7).', accept: { san: ['Nc3', 'Be3'] } },
  ],
  exercises: [
    {
      id: 'ex-alapin-e4-guard',
      title: 'Who Guards e4?',
      // By another move order: 1.e4 c5 2.c3 d6 3.d4 cxd4 4.cxd4 Nf6 5.Nc3 Nxe4
      fen: 'rnbqkb1r/pp2pppp/3p4/8/3Pn3/2N5/PP3PPP/R1BQKBNR w KQkq - 0 6',
      turn: 'w',
      difficultyRating: 1,
      prompt: 'White to play. After 5.Nc3 Black took the e4 pawn anyway with the knight. What does White play?',
      solutionSan: ['Nxe4'],
      explanation:
        '6.Nxe4 wins a knight for a pawn: the c3 knight was guarding e4 all along. Before you develop a knight, look at what it defends; before your opponent takes, count the defenders.',
    },
    {
      id: 'ex-alapin-knight-to-g4',
      title: 'The Open Diagonal',
      // By another move order: 1.e4 c5 2.c3 Nf6 3.e5 Ng4
      fen: 'rnbqkb1r/pp1ppppp/8/2p1P3/6n1/2P5/PP1P1PPP/RNBQKBNR w KQkq - 1 4',
      turn: 'w',
      difficultyRating: 1,
      prompt: 'White to play. After 3.e5 the knight jumped forward to g4, eyeing e5. What does White play?',
      solutionSan: ['Qxg4'],
      explanation:
        '4.Qxg4 wins the knight. The e-pawn has left e2, so the d1-h5 diagonal is open, and nothing defends g4. The same diagonal punishes an early ...Bg4 before White has a knight on f3.',
    },
    {
      id: 'ex-sicilian-white-bxf7',
      title: 'The Pin That Is None',
      // Your game: 1.e4 c5 2.Bc4 Nc6 3.Nf3 d6 4.O-O Bg4
      fen: 'r2qkbnr/pp2pppp/2np4/2p5/2B1P1b1/5N2/PPPP1PPP/RNBQ1RK1 w kq - 2 5',
      turn: 'w',
      difficultyRating: 2,
      prompt: 'White to play. Black has pinned your knight with ...Bg4, and nothing guards that bishop. What does White play?',
      solutionSan: ['Bxf7+', 'Kxf7', 'Ng5+', 'Ke8', 'Qxg4'],
      explanation:
        '5.Bxf7+ Kxf7 6.Ng5+: the knight leaves the pin with check, and the queen takes the bishop on g4 next. You are a pawn up, and the black king cannot castle (Stockfish +2.4). In your game you played 5.d3. Without a loose bishop on g4 the sacrifice fails: against 3...g6 you tried 4.Bxf7+, and it lost a piece.',
    },
  ],
});

export const sicilianCounterLesson: CurriculumLesson = buildVerifiedLesson({
  ...SOURCE,
  id: 'lesson-white-sicilian-nc6-e6',
  title: 'Meeting the Sicilian: When Black Hits Back',
  subtitle: 'The same centre against 2...Nc6 and 2...e6',
  eco: 'B22',
  startPly: 2,
  description:
    '2...Nc6 is the reply you meet most: 11 of your 22 games with 2.Nf3 in the last year, 6 points. 2...e6 came 4 times, 1 point. The plan stays: 3.c3 and d4. Black has two ways to hit back. If the knight comes to f6, push e5; it goes to d5, and there your bishop on c4 finally hits something. If the pawn comes to d5, take it, and the queen stands in the way of your pieces. Against 2...e6 the push e5 turns the game into the French Advance, which you already know.',
  thematicObjective: '3.c3 and d4. ...Nf6: push e5, and Bc4 hits the knight on d5. ...d5: take it; after ...e6 push e5 instead, and it is your French Advance.',
  keyTacticalMotif: 'Gaining time on a knight on d5 and a queen on d5; the check Bxc6+ that wins the queen on d4',
  planMilestones: [{ kind: 'castle' }],
  moves: [
    { san: 'e4', isUserMove: true },
    { san: 'c5', isUserMove: false },
    { san: 'Nf3', isUserMove: true, annotation: 'Your own move. It supports d4.', hintTheme: 'Your usual knight', wrongMoveFeedback: SECOND },
    {
      san: 'Nc6',
      isUserMove: false,
      frequency: 11,
      annotation: 'The reply you meet most.',
      alternatives: {
        e6: [
          { san: 'c3', isUserMove: true, frequency: 4, annotation: 'Prepare d4. With ...e6 played, a bishop on c4 would look at a wall.', hintTheme: 'Prepare the centre', wrongMoveFeedback: { Bc4: THIRD_BC4 } },
          {
            san: 'd5',
            isUserMove: false,
            alternatives: {
              Nf6: [
                { san: 'e5', isUserMove: true, annotation: 'The knight hit e4: push past it.', hintTheme: 'A knight on f6: is e5 free?' },
                { san: 'Nd5', isUserMove: false },
                { san: 'd4', isUserMove: true, annotation: 'Take the centre.', hintTheme: 'Take the centre' },
                { san: 'cxd4', isUserMove: false },
                { san: 'cxd4', isUserMove: true, annotation: 'Two pawns side by side.', hintTheme: 'Take back with the pawn' },
                { san: 'd6', isUserMove: false },
                { san: 'Bc4', isUserMove: true, annotation: 'Now the bishop hits something: the knight on d5.', hintTheme: 'What can the bishop hit?', accept: { san: ['Nc3', 'Bd3', 'a3'] } },
              ],
              a6: [
                { san: 'd4', isUserMove: true, annotation: 'Take the centre.', hintTheme: 'Take the centre' },
                { san: 'd5', isUserMove: false },
                { san: 'e5', isUserMove: true, annotation: 'Close the centre. This is your French Advance.', hintTheme: 'Which opening is this now?' },
              ],
            },
          },
          { san: 'e5', isUserMove: true, annotation: 'Close the centre. After d4 this is your French Advance.', hintTheme: 'Which opening is this now?' },
          { san: 'Nc6', isUserMove: false },
          { san: 'd4', isUserMove: true, annotation: 'The French Advance, move for move. The French lesson goes on from here.', hintTheme: 'Take the centre' },
        ],
      },
    },
    {
      san: 'c3',
      isUserMove: true,
      annotation: 'Prepare d4: when Black takes there, this pawn takes back.',
      hintTheme: 'Prepare the centre',
      wrongMoveFeedback: {
        Bc4: THIRD_BC4,
        Bb5: '3.Bb5 is a good move too (Stockfish +0.4). This course uses one plan against every reply: c3 and d4.',
        d4: '3.d4 is a good move too (Stockfish +0.3), but after 3...cxd4 a piece has to take back. This course prepares it with c3, so that a pawn takes back.',
      },
    },
    {
      san: 'Nf6',
      isUserMove: false,
      annotation: 'The knight hits e4, and no pawn covers e5.',
      alternatives: {
        d5: [
          { san: 'exd5', isUserMove: true, annotation: 'Take: the queen has to come out.', hintTheme: 'Bring the queen out early' },
          { san: 'Qxd5', isUserMove: false },
          { san: 'd4', isUserMove: true, annotation: 'The centre, already guarded by the c-pawn.', hintTheme: 'Take the centre' },
          {
            san: 'cxd4',
            isUserMove: false,
            alternatives: {
              Bg4: [{ san: 'Be2', isUserMove: true, annotation: 'Break the pin and get ready to castle.', hintTheme: 'Break the pin' }],
              Nf6: [{ san: 'Be2', isUserMove: true, annotation: 'Develop and get ready to castle.', accept: { san: ['Be3'] } }],
            },
          },
          { san: 'cxd4', isUserMove: true, annotation: 'Now c3 is free, and Nc3 will hit the queen.', hintTheme: 'Take back with the pawn' },
          {
            san: 'Bg4',
            isUserMove: false,
            annotation: 'Black pins the knight and eyes d4.',
            alternatives: {
              Nf6: [{ san: 'Nc3', isUserMove: true, annotation: 'Hit the queen (Stockfish +1.7).', hintTheme: 'Gain time on the queen' }],
              e6: [{ san: 'Nc3', isUserMove: true, annotation: 'Hit the queen.', hintTheme: 'Gain time on the queen', accept: { san: ['Bd3', 'a3'] } }],
              e5: [{ san: 'Nc3', isUserMove: true, annotation: 'Hit the queen; the pawn on e5 can wait.', hintTheme: 'Gain time on the queen' }],
            },
          },
          { san: 'Be2', isUserMove: true, annotation: 'Break the pin. The pawn on d4 looks loose, but look what happens if Black goes for it.', hintTheme: 'Break the pin' },
          {
            san: 'Bxf3',
            isUserMove: false,
            alternatives: {
              e6: [{ san: 'O-O', isUserMove: true, annotation: 'Castle; Nc3 hits the queen next.', accept: { san: ['Nc3'] } }],
            },
          },
          { san: 'Bxf3', isUserMove: true, annotation: 'The bishop takes back and hits the queen.' },
          { san: 'Qxd4', isUserMove: false },
          { san: 'Bxc6+', isUserMove: true, annotation: 'Check, and the queen on d4 has lost her guard: she falls (Stockfish +9).', hintTheme: 'What guards the queen on d4?' },
        ],
        e5: [
          { san: 'Bc4', isUserMove: true, annotation: 'Now your bishop: after ...e5 no pawn can close its line to f7 on e6.', hintTheme: 'Which line did ...e5 leave open?' },
          {
            san: 'Be7',
            isUserMove: false,
            alternatives: {
              Nf6: [{ san: 'd3', isUserMove: true, annotation: 'Guard e4 and castle next. The game is a quiet Italian.', accept: { san: ['Ng5'] } }],
            },
          },
          { san: 'O-O', isUserMove: true, annotation: 'Castle first, as in the Italian.' },
          { san: 'Nf6', isUserMove: false },
          { san: 'd4', isUserMove: true, annotation: 'Castle, d4: the Italian plan again (Stockfish +0.4).', hintTheme: 'Your Italian plan' },
        ],
        e6: [
          { san: 'd4', isUserMove: true, annotation: 'Take the centre.', hintTheme: 'Take the centre' },
          {
            san: 'd5',
            isUserMove: false,
            alternatives: {
              cxd4: [
                { san: 'cxd4', isUserMove: true, annotation: 'Two pawns side by side.', hintTheme: 'Take back with the pawn' },
                { san: 'd5', isUserMove: false },
                { san: 'e5', isUserMove: true, annotation: 'Close the centre, as in your French Advance.', hintTheme: 'Which opening is this now?' },
              ],
            },
          },
          { san: 'e5', isUserMove: true, annotation: 'The French Advance, move for move. The French lesson goes on from here.', hintTheme: 'Which opening is this now?' },
        ],
        g6: [
          { san: 'd4', isUserMove: true, annotation: 'Take the centre.', hintTheme: 'Take the centre' },
          { san: 'cxd4', isUserMove: false },
          { san: 'cxd4', isUserMove: true, annotation: 'Two pawns side by side.', hintTheme: 'Take back with the pawn' },
          {
            san: 'Bg7',
            isUserMove: false,
            alternatives: {
              d5: [
                { san: 'exd5', isUserMove: true, annotation: 'Take: the queen has to come out.' },
                { san: 'Qxd5', isUserMove: false },
                { san: 'Nc3', isUserMove: true, annotation: 'Hit the queen (Stockfish +3).', hintTheme: 'Gain time on the queen' },
              ],
            },
          },
          { san: 'Nc3', isUserMove: true, annotation: 'Develop and guard e4. The step d5 comes next (Stockfish +0.9).', accept: { san: ['d5', 'Be2'] } },
        ],
      },
    },
    {
      san: 'e5',
      isUserMove: true,
      annotation: 'Push past the knight: it has to move again.',
      hintTheme: 'A knight on f6: is e5 free?',
      wrongMoveFeedback: {
        Be2: '4.Be2 is the move against ...d6. Here the knight on c6 blocks the check on a4, so 4...Nxe4 simply wins the pawn (Stockfish -1.1). No pawn on d6 means: push.',
        d3: '4.d3 guards e4, but the pawn wanted to go to d4. Nothing covers e5: push.',
      },
    },
    {
      san: 'Nd5',
      isUserMove: false,
      alternatives: {
        Ng4: [{ san: 'd4', isUserMove: true, annotation: 'Guard e5 and take the centre. The knight on g4 has no future (Stockfish +1.5).', hintTheme: 'Take the centre' }],
      },
    },
    { san: 'd4', isUserMove: true, annotation: 'Guard e5 and take the centre.', hintTheme: 'Take the centre' },
    { san: 'cxd4', isUserMove: false },
    { san: 'cxd4', isUserMove: true, annotation: 'Two pawns, one of them on e5.', hintTheme: 'Take back with the pawn' },
    {
      san: 'd6',
      isUserMove: false,
      alternatives: {
        e6: [{ san: 'Bc4', isUserMove: true, annotation: 'Now the bishop hits something: the knight on d5.', hintTheme: 'What can the bishop hit?', accept: { san: ['a3', 'Be2', 'Nc3'] } }],
      },
    },
    { san: 'Bc4', isUserMove: true, annotation: 'Now the bishop hits something: the knight on d5. This is the moment for your Bc4.', hintTheme: 'What can the bishop hit?' },
    {
      san: 'Nb6',
      isUserMove: false,
      alternatives: {
        e6: [{ san: 'O-O', isUserMove: true, annotation: 'Castle. You have the space (Stockfish +0.4).', accept: { san: ['Qe2', 'a3', 'Bd2'] } }],
      },
    },
    { san: 'Bb5', isUserMove: true, annotation: 'The knight hit the bishop; it goes on and pins the other knight.', hintTheme: 'Pin the c6 knight' },
    { san: 'dxe5', isUserMove: false },
    { san: 'Nxe5', isUserMove: true, annotation: 'Take back. The pinned knight is hit twice.' },
    { san: 'Bd7', isUserMove: false },
    { san: 'Nxd7', isUserMove: true, annotation: 'Take the bishop: you keep the better pieces.' },
    { san: 'Qxd7', isUserMove: false },
    { san: 'O-O', isUserMove: true, annotation: 'Castle; Nc3 and Qg4 come next. White is a little better (Stockfish +0.1).', accept: { san: ['Nc3'] } },
  ],
  exercises: [
    {
      id: 'ex-sicilian-white-nxe5',
      title: 'Which Capture?',
      // Your game: 1.e4 c5 2.Nf3 Nc6 3.Bc4 Nf6 4.e5 Ng4 5.Qe2 d6 6.e6 Nge5
      fen: 'r1bqkb1r/pp2pppp/2npP3/2p1n3/2B5/5N2/PPPPQPPP/RNB1K2R w KQkq - 1 7',
      turn: 'w',
      difficultyRating: 3,
      prompt: 'White to play. You can take on f7 or on e5. What does White play?',
      solutionSan: ['Nxe5'],
      explanation:
        '7.Nxe5 wins (Stockfish +4.8). After 7...dxe5 8.exf7+ the king has to come out, and after 7...Nxe5 8.Qxe5 you are a knight up. The queen is safe there: 8...dxe5 9.Bb5+ Bd7 10.exd7+ wins the black queen back, and more. In your game you took on f7 first, and 7...Nxf7 held everything together.',
    },
    {
      id: 'ex-sicilian-white-qb3',
      title: 'Two on f7',
      // Your game: 1.e4 c5 2.Nf3 Nc6 3.Bc4 h6 4.O-O e5 5.d4 cxd4 6.c3 dxc3 7.Nxc3 Nf6
      fen: 'r1bqkb1r/pp1p1pp1/2n2n1p/4p3/2B1P3/2N2N2/PP3PPP/R1BQ1RK1 w kq - 1 8',
      turn: 'w',
      difficultyRating: 2,
      prompt: 'White to play. You gave a pawn for open lines. How do you use them?',
      solutionSan: ['Qb3'],
      explanation:
        '8.Qb3 brings a second attacker to f7, and only the king guards it (Stockfish +2.8). After 8...Qe7 9.Nb5 threatens a check on c7. In your game you played 8.Re1, which is level.',
    },
    {
      id: 'ex-sicilian-white-mate',
      title: 'Never Mind the Queen',
      // Your game: 1.e4 c5 2.Nf3 Nc6 3.Bc4 e5 4.d3 f6 5.O-O d6 6.Nc3 a6 7.Nd5 Rb8 8.Nh4 Nge7 9.Qh5+ g6
      fen: '1rbqkb1r/1p2n2p/p1np1pp1/2pNp2Q/2B1P2N/3P4/PPP2PPP/R1B2RK1 w k - 0 10',
      turn: 'w',
      difficultyRating: 2,
      prompt: 'White to play. Black blocked your check with the g-pawn, which now attacks your queen. What does White play?',
      solutionSan: ['Nxf6#'],
      explanation:
        '10.Nxf6 is mate. The queen is attacked, but Black has no time to take her: the knight gives check, nothing can take it, and the king has no square. The bishop on c4 covers f7 and the knight covers d7. In your game you moved the queen with 10.Qf3 and won later.',
    },
  ],
});

export const antiSicilianLessons: CurriculumLesson[] = [alapinSicilianCentre, sicilianCounterLesson];
