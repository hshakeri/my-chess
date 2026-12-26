import { CurriculumLesson } from '../types/curriculum';
import { buildVerifiedLesson } from './builder';

/**
 * One plan against 1...e5: castle, play d4, then e5 hits the knight on f6. These two lessons carry it
 * into the replies hoot65 meets most often that had no lesson of their own, 3...h6 and 2...d6; the
 * Evans and Two Knights lessons (openings.ts) hold the other two.
 *
 * `frequency` is the number of hoot65's games of the last year (25 December 2025 to 25 December 2026)
 * that reached the position after the reply, by any move order; a reply without a count did not occur
 * and weighs 1. Points and "your move in" counts are from the same games
 * (tests/fixtures/year-openings.json, replayed by tests/unit/curriculum/italian-plan.spec.ts).
 * Evaluations are Stockfish 19's, in pawns, at depth 16 to 20.
 */

export const italianVsH6Lesson: CurriculumLesson = buildVerifiedLesson({
  id: 'lesson-italian-vs-h6',
  title: 'Against 3...h6: The Knight with No Way Home',
  subtitle: 'What the pawn on h6 takes away from Black\'s own knight',
  category: 'opening',
  sourceBook: 'Chess.com Live Archive',
  author: 'hoot65 Diagnostic Analysis',
  publicationYear: 2026,
  eco: 'C50',
  targetColor: 'white',
  targetRatingBand: 'beginner',
  relevance: 'core',
  startPly: 6,
  description:
    'You met 3...h6 in 26 games of the last year and scored 12 points. You castled in all 26, and the plan behind it is sound: castle, d4, e5. After 6.e5 the knight went to g4 in five games. You found 7.Re1 every time and scored one point of five, because the next move was missing. A knight on g4 normally goes back to h6; here Black\'s own pawn stands there. So 8.h3 wins it, unless a black d-pawn has just moved: then take that pawn and the rook gives check.',
  thematicObjective:
    '4.O-O Nf6 5.d4 exd4 6.e5. Against 6...Ng4: 7.Re1 and then 8.h3, or 8.exd6+ if the d-pawn moved. If Black does not take on d4, take on e5.',
  keyTacticalMotif: 'A knight on g4 trapped by the pawn on h6, with the rook on e1 behind the e5 pawn',
  planMilestones: [
    { kind: 'castle' },
    { kind: 'pawn_to', square: 'd4', label: 'Open the centre with d4' },
    { kind: 'pawn_to', square: 'e5', label: 'Push e5' },
  ],
  moves: [
    { san: 'e4', isUserMove: true },
    { san: 'e5', isUserMove: false },
    { san: 'Nf3', isUserMove: true },
    { san: 'Nc6', isUserMove: false },
    { san: 'Bc4', isUserMove: true },
    { san: 'h6', isUserMove: false, frequency: 26, annotation: 'Black spends a move to keep your knight out of g5.' },
    {
      san: 'O-O',
      isUserMove: true,
      annotation: 'Your own move, 26 times of 26. The king is safe, and the rook is one step from the e-file.',
      hintTheme: 'King first, rook near the e-file',
      wrongMoveFeedback: {
        d4: '4.d4 is just as good (Stockfish +0.6 against +0.4). This lesson castles first, as you always do: the rook is then ready when the e-file opens.',
        c3: '4.c3 is sound. This lesson castles first, as you always do.',
      },
    },
    {
      san: 'Nf6',
      isUserMove: false,
      frequency: 22,
      annotation: 'Black attacks e4.',
      alternatives: {
        Bc5: [
          {
            san: 'c3',
            isUserMove: true,
            frequency: 5,
            annotation: 'Prepare d4, which will hit the bishop. The pawn on c3 takes back on d4, so White keeps two pawns in the centre.',
            hintTheme: 'Prepare d4',
            wrongMoveFeedback: {
              Re1: '5.Re1 was your move in four of these five games. It is sound (Stockfish +0.3), but 5.c3 prepares d4 with a gain of time on the bishop (+0.9).',
              d4: '5.d4 is as good. This lesson prepares it with 5.c3, so that a pawn takes back on d4.',
              b4: '5.b4 is the Evans idea and is playable (Stockfish +0.4), but the calm 5.c3 is better here (+0.9).',
            },
          },
          { san: 'Nf6', isUserMove: false },
          {
            san: 'd4',
            isUserMove: true,
            annotation: 'The centre opens, and the pawn attacks the bishop on c5.',
            hintTheme: 'Strike in the centre',
          },
          { san: 'exd4', isUserMove: false },
          {
            san: 'cxd4',
            isUserMove: true,
            annotation: 'The pawn takes back and attacks the bishop again. Two pawns stand side by side on d4 and e4, and e5 or d5 comes next (Stockfish +4).',
          },
        ],
        d6: [
          {
            san: 'd4',
            isUserMove: true,
            annotation: 'The same plan: castle, then d4.',
            hintTheme: 'The same plan',
            accept: { san: ['c3'] },
          },
        ],
        Qf6: [
          {
            san: 'Nc3',
            isUserMove: true,
            frequency: 1,
            annotation: 'Develop with an idea: from d5 the knight would attack the queen on f6 and the c7 pawn (Stockfish +1.7).',
            hintTheme: 'A knight looking at d5',
            accept: { san: ['d4'] },
          },
        ],
      },
    },
    {
      san: 'd4',
      isUserMove: true,
      annotation: 'Open the centre while Black\'s king is still in it.',
      hintTheme: 'Strike in the centre',
      wrongMoveFeedback: {
        Re1: '5.Re1 was your move in 7 of these 22 games and brought 2 points; 5.d4 brought 7 points in 15. The rook move is sound (Stockfish +0.2), but it gives Black time. 5.d4 opens the centre at once (+0.6).',
        d3: '5.d3 guards e4 and is sound, but it is slow. Black has just spent a move on ...h6: use it with 5.d4.',
        Nc3: '5.Nc3 is sound, but 5.d4 uses the move Black spent on ...h6.',
      },
    },
    {
      san: 'exd4',
      isUserMove: false,
      frequency: 12,
      alternatives: {
        Nxe4: [
          {
            san: 'dxe5',
            isUserMove: true,
            frequency: 1,
            annotation: 'Black did not take on d4, so take on e5. The pawn takes f6 and d6 from Black\'s pieces, and the knight on e4 stands alone (Stockfish +1.6).',
            hintTheme: 'Black did not take on d4',
            accept: { san: ['Nxe5'] },
            wrongMoveFeedback: {
              Re1: '6.Re1 was your move in the one game that went this way. Stockfish rates 6.dxe5 more than a pawn higher: take the pawn first.',
            },
          },
        ],
        Bd6: [
          {
            san: 'dxe5',
            isUserMove: true,
            frequency: 1,
            annotation: 'Black did not take on d4, so take on e5 (Stockfish +1.2).',
            hintTheme: 'Black did not take on d4',
            accept: { san: ['c3', 'Re1'] },
          },
        ],
        d6: [
          {
            san: 'dxe5',
            isUserMove: true,
            annotation: 'Black did not take on d4, so take on e5. Now watch the two queens: the d-file is open.',
            hintTheme: 'Black did not take on d4',
          },
          {
            san: 'Nxe5',
            isUserMove: false,
            annotation: 'The natural recapture, and a mistake.',
            alternatives: {
              dxe5: [
                {
                  san: 'Qxd8+',
                  isUserMove: true,
                  annotation: 'Trade queens and win a pawn: 7...Kxd8 8.Bxf7, or 7...Nxd8 8.Nxe5 (Stockfish +1.6).',
                  hintTheme: 'The open d-file',
                  wrongMoveFeedback: {
                    'Bxf7+': '7.Bxf7+? fails here: after 7...Kxf7 8.Qxd8 the knight on c6 takes your queen. The trick works only when that knight has left c6.',
                  },
                },
              ],
            },
          },
          { san: 'Nxe5', isUserMove: true, annotation: 'Trade the knights: now nothing but the king guards Black\'s queen.', hintTheme: 'Remove the guard of the queen' },
          { san: 'dxe5', isUserMove: false },
          {
            san: 'Bxf7+',
            isUserMove: true,
            annotation: 'The king has to leave the queen\'s side: 8...Kxf7 9.Qxd8 wins the queen for a bishop, and after 8...Ke7 the queens come off with White a pawn up (Stockfish +2.4).',
            hintTheme: 'Pull the king away from the queen',
          },
        ],
      },
    },
    {
      san: 'e5',
      isUserMove: true,
      annotation: 'Hit the knight. The e4 pawn was attacked; now it attacks.',
      hintTheme: 'Gain time on the knight',
      wrongMoveFeedback: {
        Re1: '6.Re1 was your move in three of these twelve games. It guards e4, but 6.e5 makes the knight move and is stronger (Stockfish +0.6 against +0.3).',
        Nxd4: '6.Nxd4 takes the pawn back, but it lets the knight stay on f6. 6.e5 hits it first; the d4 pawn is not going anywhere.',
      },
    },
    {
      san: 'Ng4',
      isUserMove: false,
      frequency: 5,
      annotation: 'The most common reply. Look at the squares behind this knight.',
      alternatives: {
        Nh7: [
          {
            san: 'Nxd4',
            isUserMove: true,
            frequency: 2,
            annotation: 'The knight on h7 is out of play, so take the pawn back.',
            hintTheme: 'Take the pawn back',
            wrongMoveFeedback: {
              Re1: '7.Re1 was your move in one of these two games. It holds e5, but 7.Nxd4 takes the pawn back and is stronger (Stockfish +1.1 against +0.3).',
              c3: '7.c3 is good too (Stockfish +0.8). 7.Nxd4 simply takes the pawn back (+1.1).',
            },
          },
          { san: 'Nxe5', isUserMove: false, annotation: 'The knight takes the e5 pawn and attacks your bishop.' },
          {
            san: 'Re1',
            isUserMove: true,
            annotation: 'The rook pins the knight to the king, so your bishop is safe and f4 wins the knight next (Stockfish +4).',
            hintTheme: 'The open e-file',
          },
        ],
        d5: [
          {
            san: 'Bb5',
            isUserMove: true,
            frequency: 1,
            annotation: 'Your bishop was attacked: step away and pin the c6 knight to the king.',
            hintTheme: 'Move the bishop with a pin',
            wrongMoveFeedback: {
              exd6: '7.exd6 was your move in the one game that went this way, and you lost it. Stockfish rates 7.Bb5 almost a pawn higher.',
              exf6: '7.exf6? dxc4 leaves Black better (Stockfish -2). In the Two Knights without ...h6 that trade works, because your knight can go to g5; here the h6 pawn guards that square.',
            },
          },
          { san: 'Nd7', isUserMove: false, alternatives: { Ne4: [{ san: 'Nxd4', isUserMove: true, annotation: 'Take the pawn back: now two pieces attack the knight on c6.' }] } },
          { san: 'Bxc6', isUserMove: true, annotation: 'Trade first: the knight on c6 was the piece that guarded d4.', hintTheme: 'Remove the guard of d4' },
          { san: 'bxc6', isUserMove: false },
          { san: 'Nxd4', isUserMove: true, annotation: 'The pawn is back, and the knight attacks c6 (Stockfish +0.5).' },
        ],
        Nd5: [
          { san: 'Bxd5', isUserMove: true, frequency: 1, annotation: 'Nothing defends the knight on d5: take it, as you did in your game.', hintTheme: 'What is free?' },
        ],
        Ne4: [
          { san: 'Re1', isUserMove: true, annotation: 'The rook attacks the knight (Stockfish +1.7).', hintTheme: 'The e-file again' },
          { san: 'd5', isUserMove: false },
          {
            san: 'exd6',
            isUserMove: true,
            annotation: 'Take en passant: the pawn leaves the e-file, so the rook attacks the knight, which is pinned to the king (Stockfish +5).',
            hintTheme: 'Open the e-file',
          },
        ],
      },
    },
    {
      san: 'Re1',
      isUserMove: true,
      annotation: 'You found this in all five games. The rook guards e5 and looks down the e-file at the king.',
      hintTheme: 'Guard e5 from behind',
      wrongMoveFeedback: {
        h3: '7.h3 at once is just as strong: the knight has no good square either way. This lesson keeps your 7.Re1 and plays h3 next.',
        Nxd4: '7.Nxd4 Ngxe5 gives the e5 pawn away and lets the knight out.',
      },
    },
    {
      san: 'Bc5',
      isUserMove: false,
      frequency: 3,
      annotation: 'Black aims at f2. You had this position in three games.',
      alternatives: {
        Be7: [
          {
            san: 'h3',
            isUserMove: true,
            frequency: 1,
            annotation: 'Ask the knight: it has nowhere to go. f6 is covered by your e5 pawn, and h6 is taken by Black\'s own.',
            hintTheme: 'Where can the knight go?',
            wrongMoveFeedback: {
              Nxd4: '8.Nxd4 was your move here. Black can then take the e5 pawn and the knight is out. 8.h3 wins a piece (Stockfish +2.6 against -0.1).',
            },
          },
          {
            san: 'h5',
            isUserMove: false,
            annotation: 'The toughest reply: the pawn guards the knight and clears h6.',
            alternatives: {
              Nxf2: [{ san: 'Kxf2', isUserMove: true, annotation: 'A knight for two pawns (Stockfish +4).' }],
            },
          },
          {
            san: 'hxg4',
            isUserMove: true,
            annotation: 'Take the knight. After 9...hxg4 play 10.Nxd4 (Stockfish +2.5). The quiet 9.c3 is also strong.',
            accept: { san: ['c3', 'Nbd2'] },
          },
        ],
        d6: [
          {
            san: 'exd6+',
            isUserMove: true,
            frequency: 1,
            annotation: 'The d-pawn moved, so take it: the e-file opens and the rook gives check (Stockfish +4.7).',
            hintTheme: 'The d-pawn moved: is there a check?',
            wrongMoveFeedback: {
              h3: '8.h3? works only when no d-pawn has moved: here 8...Ngxe5 leaves the knight guarded by the d6 pawn (Stockfish -1). Take the d-pawn with check.',
              Nxd4: '8.Nxd4 was your move here, and Black took on e5 with a guarded knight. 8.exd6+ opens the e-file with check (Stockfish +4.7 against -0.6).',
            },
          },
        ],
        d5: [
          {
            san: 'exd6+',
            isUserMove: true,
            frequency: 1,
            annotation: 'En passant, with check from the rook. You found this one in your game.',
            hintTheme: 'The d-pawn moved: is there a check?',
            wrongMoveFeedback: {
              Bb5: '8.Bb5 saves the bishop, but there is a check: 8.exd6+ opens the e-file.',
            },
          },
          { san: 'Be6', isUserMove: false, frequency: 1 },
          { san: 'Bxe6', isUserMove: true, annotation: 'Trade the piece that blocks the rook.', hintTheme: 'Remove the blocker' },
          { san: 'fxe6', isUserMove: false, frequency: 1 },
          {
            san: 'Rxe6+',
            isUserMove: true,
            annotation: 'Another check. After 10...Kf7 take on c7 with the pawn: 11.dxc7 (Stockfish +2.8). In your game 11.Qe2 let Black back in.',
            accept: { san: ['Nxd4'] },
          },
        ],
        h5: [
          {
            san: 'h3',
            isUserMove: true,
            frequency: 1,
            annotation: 'The same answer: ask the knight. 8.Ng5, hitting f7, is even stronger (Stockfish +4.2 against +2.8).',
            hintTheme: 'Where can the knight go?',
            accept: { san: ['Ng5'] },
            wrongMoveFeedback: {
              Nxd4: '8.Nxd4 was your move here. 8...Bc5 then attacks the knight, with f2 behind it (Stockfish -2.5). Ask the knight first with 8.h3.',
            },
          },
        ],
      },
    },
    {
      san: 'h3',
      isUserMove: true,
      annotation:
        'Now ask the knight. It cannot go home: your pawn covers f6 and Black\'s own pawn stands on h6. Every other square costs a piece (Stockfish +4).',
      hintTheme: 'Where can the knight go?',
      wrongMoveFeedback: {
        Re4: '8.Re4 was your move in all three of these games, for one point. It guards against ...Bxf2+ but gives the knight time (Stockfish +0.5). 8.h3 wins a piece: +4.',
        Nxd4: '8.Nxd4? Bxd4 9.Qxd4 Nxd4 loses the queen.',
      },
    },
    {
      san: 'Ngxe5',
      isUserMove: false,
      annotation: 'Black takes a pawn before the knight is lost.',
      alternatives: {
        Nxf2: [
          { san: 'Kxf2', isUserMove: true, annotation: 'Take it.' },
          { san: 'd3+', isUserMove: false, annotation: 'The bishop gives check along the diagonal that the pawn opened.' },
          {
            san: 'Be3',
            isUserMove: true,
            annotation: 'Block with the bishop, which develops at the same time (Stockfish +5.6).',
            hintTheme: 'Block and develop',
            accept: { san: ['Kf1', 'Kg3'] },
          },
        ],
        h5: [
          {
            san: 'hxg4',
            isUserMove: true,
            annotation: 'Take it. After 9...hxg4 the knight jumps to g5, which the h-pawn no longer guards, and hits f7 (Stockfish +6).',
            hintTheme: 'Take what is free',
          },
        ],
        d3: [
          {
            san: 'hxg4',
            isUserMove: true,
            annotation: 'Take the knight. The bishop now sees f2, but it needs the knight\'s help there (Stockfish +7).',
            hintTheme: 'Which piece makes the threat on f2?',
            wrongMoveFeedback: {
              cxd3: '9.cxd3? Nxf2 and the knight that you were winning attacks your queen (Stockfish -3.6). Take the knight.',
              Rf1: '9.Rf1? leaves the knight on the board (Stockfish -1.3). Take it: 9.hxg4.',
            },
          },
        ],
      },
    },
    { san: 'Nxe5', isUserMove: true, annotation: 'Take back with the knight and keep the rook on the file.', hintTheme: 'Open the e-file' },
    { san: 'Nxe5', isUserMove: false },
    {
      san: 'Rxe5+',
      isUserMove: true,
      annotation: 'With check. White has won a knight for two pawns, and the black king is still on e8 (Stockfish +6).',
      hintTheme: 'The open e-file',
    },
  ],
  exercises: [
    {
      id: 'ex-italian-h6-trapped-knight',
      title: 'Where Can the Knight Go?',
      // 1.e4 e5 2.Nf3 Nc6 3.Bc4 h6 4.O-O Nf6 5.d4 exd4 6.e5 Ng4 7.Re1 Be7 (your game of 6 December 2026, where you played 8.Nxd4)
      fen: 'r1bqk2r/ppppbpp1/2n4p/4P3/2Bp2n1/5N2/PPP2PPP/RNBQR1K1 w kq - 3 8',
      turn: 'w',
      difficultyRating: 1,
      prompt: 'White to play. Count the squares the knight on g4 can go back to. What does White play?',
      solutionSan: ['h3', 'Ngxe5', 'Nxe5', 'Nxe5', 'Rxe5'],
      explanation:
        '8.h3! wins the knight: f6 is covered by the e5 pawn and h6 is taken by Black\'s own pawn. After 8...Ngxe5 9.Nxe5 Nxe5 10.Rxe5 White has a knight for two pawns (Stockfish +4.7).',
    },
    {
      id: 'ex-italian-h6-d-pawn-moved',
      title: 'The d-Pawn Has Just Moved',
      // 1.e4 e5 2.Nf3 Nc6 3.Bc4 h6 4.O-O Nf6 5.d4 exd4 6.e5 Ng4 7.Re1 d6 (your game of 26 November 2026, where you played 8.Nxd4)
      fen: 'r1bqkb1r/ppp2pp1/2np3p/4P3/2Bp2n1/5N2/PPP2PPP/RNBQR1K1 w kq - 0 8',
      turn: 'w',
      difficultyRating: 2,
      prompt: 'White to play. This time Black answered 7.Re1 with 7...d6. Is h3 still the move?',
      solutionSan: ['exd6+'],
      explanation:
        '8.exd6+! opens the e-file, and the rook gives check from e1 (Stockfish +4.7). 8.h3? Ngxe5 leaves the knight on e5 guarded by the d6 pawn, and Black is better (Stockfish -1).',
    },
    {
      id: 'ex-italian-h6-queen-and-king',
      title: 'The Queen Has One Guard',
      // 1.e4 e5 2.Nf3 Nc6 3.Bc4 h6 4.O-O Nf6 5.d4 d6 6.dxe5 Nxe5 7.Nxe5 dxe5
      fen: 'r1bqkb1r/ppp2pp1/5n1p/4p3/2B1P3/8/PPP2PPP/RNBQ1RK1 w kq - 0 8',
      turn: 'w',
      difficultyRating: 2,
      prompt: 'White to play. The d-file is open and only the king guards Black\'s queen. How does White use that?',
      solutionSan: ['Bxf7+', 'Kxf7', 'Qxd8'],
      explanation:
        '8.Bxf7+! pulls the king away from the queen: 8...Kxf7 9.Qxd8. If 8...Ke7, the queens come off and White has won a pawn. With a knight still on c6 this does not work, because the knight takes back on d8.',
    },
  ],
});

export const philidorForWhiteLesson: CurriculumLesson = buildVerifiedLesson({
  id: 'lesson-white-vs-philidor',
  title: 'Against 2...d6: Two Targets for One Queen',
  subtitle: 'When Black gives up the bishop that guards b7',
  category: 'opening',
  sourceBook: 'Chess.com Live Archive',
  author: 'hoot65 Diagnostic Analysis',
  publicationYear: 2026,
  eco: 'C41',
  targetColor: 'white',
  targetRatingBand: 'beginner',
  relevance: 'core',
  startPly: 4,
  description:
    'You met 2...d6 in 25 games of the last year and scored 15 points. You answered 3.Bc4 in 24 of them, and Black\'s usual replies were 3...Bg4 (10 games) and 3...h6 (8). Against the pin, ask the bishop with 4.h3. If it takes on f3, nothing guards b7 any more, and your queen goes to b3 to hit b7 and f7 together: Black cannot hold both. You had that chance in both games with 4.h3 Bxf3 5.Qxf3 Nf6 and played 6.g4 and 6.d3. Against 3...h6 it is the plan you know: castle, d4, e5.',
  thematicObjective:
    '3.Bc4 Bg4 4.h3 Bxf3 5.Qxf3, and after 5...Nf6 or 5...Qf6 the queen goes to b3. Against 3...h6: 4.O-O Nf6 5.d4 exd4 6.e5.',
  keyTacticalMotif: 'A double attack on f7 and b7 by the queen on b3',
  planMilestones: [
    { kind: 'castle' },
    { kind: 'pawn_to', square: 'd4', label: 'Open the centre with d4' },
  ],
  moves: [
    { san: 'e4', isUserMove: true },
    { san: 'e5', isUserMove: false },
    { san: 'Nf3', isUserMove: true },
    { san: 'd6', isUserMove: false, frequency: 25, annotation: 'The pawn guards e5, and shuts in the f8 bishop.' },
    {
      san: 'Bc4',
      isUserMove: true,
      annotation: 'Your move in 24 of these 25 games: the bishop looks at f7.',
      hintTheme: 'Look at f7',
      wrongMoveFeedback: {
        d4: '3.d4 is good too. This lesson keeps your 3.Bc4 and plays d4 a move or two later.',
        Nc3: '3.Nc3 is sound. This lesson keeps your 3.Bc4, which looks at f7 at once.',
      },
    },
    {
      san: 'Bg4',
      isUserMove: false,
      frequency: 10,
      annotation: 'The pin. The bishop has left b7 behind.',
      alternatives: {
        h6: [
          {
            san: 'O-O',
            isUserMove: true,
            frequency: 8,
            annotation: 'The same plan as against 2...Nc6 and 3...h6: castle, d4, e5.',
            hintTheme: 'The same plan as against 3...h6',
            wrongMoveFeedback: {
              d4: '4.d4 is as good (Stockfish +0.7 against +0.6). This lesson castles first, as you did in seven of these eight games.',
            },
          },
          {
            san: 'Nf6',
            isUserMove: false,
            frequency: 4,
            alternatives: {
              Bg4: [
                { san: 'h3', isUserMove: true, frequency: 2, annotation: 'Ask the bishop.', hintTheme: 'Ask the pinning bishop', accept: { san: ['d4', 'c3'] } },
              ],
              g5: [{ san: 'd4', isUserMove: true, frequency: 1, annotation: 'Black moves pawns in front of the king: open the centre.', hintTheme: 'Open the centre' }],
              c6: [{ san: 'd4', isUserMove: true, frequency: 1, annotation: 'The same plan.', hintTheme: 'The same plan', accept: { san: ['Nc3'] } }],
            },
          },
          {
            san: 'd4',
            isUserMove: true,
            annotation: 'Open the centre while Black\'s king is still in it.',
            hintTheme: 'Strike in the centre',
            wrongMoveFeedback: {
              Re1: '5.Re1, your move in two of these four games, is as good by Stockfish. This lesson plays 5.d4 at once, so that the plan is the same everywhere.',
              Nc3: '5.Nc3, your move in one of these four games, is sound. This lesson plays 5.d4 at once, so that the plan is the same everywhere.',
            },
          },
          { san: 'exd4', isUserMove: false, frequency: 1 },
          {
            san: 'e5',
            isUserMove: true,
            annotation: 'Hit the knight again (Stockfish +1.1).',
            hintTheme: 'Gain time on the knight',
            wrongMoveFeedback: {
              Qxd4: '6.Qxd4 was your move in the one game that went this way: 6...Nc6 then hits the queen. 6.e5 hits Black\'s knight instead (Stockfish +1.1 against +0.2).',
              Nxd4: '6.Nxd4 is sound, but 6.e5 hits the knight first (Stockfish +1.1 against +0.5).',
            },
          },
          {
            san: 'dxe5',
            isUserMove: false,
            annotation: 'The natural reply, and a big mistake.',
            alternatives: {
              d5: [
                {
                  san: 'Bb5+',
                  isUserMove: true,
                  annotation: 'The bishop moves away with check, and the f6 knight is still attacked (Stockfish +2.2).',
                  hintTheme: 'Move the bishop with check',
                  accept: { san: ['exf6'] },
                },
              ],
              Ng4: [
                {
                  san: 'exd6',
                  isUserMove: true,
                  annotation: 'Take the pawn; h3 comes next (Stockfish +1).',
                  accept: { san: ['e6'] },
                },
              ],
            },
          },
          {
            san: 'Nxe5',
            isUserMove: true,
            annotation: 'Knight and bishop both hit f7 now (Stockfish +5).',
            hintTheme: 'Two pieces against f7',
          },
          {
            san: 'Be7',
            isUserMove: false,
            alternatives: {
              Be6: [
                { san: 'Bxe6', isUserMove: true, annotation: 'Take the piece that guards f7.', hintTheme: 'Remove the guard' },
                { san: 'fxe6', isUserMove: false },
                { san: 'Qd3', isUserMove: true, annotation: 'The queen heads for g6 with check, and Black\'s king has no shelter (Stockfish +4.8).', hintTheme: 'The open diagonal to g6' },
              ],
            },
          },
          {
            san: 'Nxf7',
            isUserMove: true,
            annotation: 'The knight attacks the queen on d8 and the rook on h8, and the bishop on c4 guards it (Stockfish +8).',
            hintTheme: 'A fork on f7',
            accept: { san: ['Bxf7+'] },
          },
        ],
        Be7: [
          { san: 'O-O', isUserMove: true, frequency: 2, annotation: 'Castle, as in both of your games; d4 comes next.', hintTheme: 'The same plan', accept: { san: ['d4'] } },
        ],
        Nf6: [
          {
            san: 'Nc3',
            isUserMove: true,
            frequency: 1,
            annotation: 'Black attacks e4 before you have castled: guard it with a developing move.',
            hintTheme: 'Guard e4 and develop',
            accept: { san: ['O-O', 'd3'] },
          },
        ],
      },
    },
    {
      san: 'h3',
      isUserMove: true,
      annotation: 'Ask the bishop at once.',
      hintTheme: 'Ask the pinning bishop',
      wrongMoveFeedback: {
        'O-O': '4.O-O was your move in five of these ten games. It is sound (Stockfish +0.5); 4.h3 makes the bishop decide at once (+0.9).',
        c3: '4.c3 is sound (Stockfish +0.4); 4.h3 makes the bishop decide at once (+0.9).',
        Nc3: '4.Nc3 sets the trap of the Legal\'s mate lesson. 4.h3 first is better: after 4...Bh5 5.Nc3 the same trap is there.',
        Nxe5: '4.Nxe5?? Bxd1 loses the queen: there is no knight on c3 yet to give mate.',
        'Bxf7+': '4.Bxf7+? Kxf7 5.Ng5+ Qxg5: the queen takes the knight and guards the bishop on g4.',
      },
    },
    {
      san: 'Bxf3',
      isUserMove: false,
      frequency: 2,
      annotation: 'Black gives up the bishop. Nothing guards b7 any more.',
      alternatives: {
        Bh5: [
          {
            san: 'Nc3',
            isUserMove: true,
            frequency: 1,
            annotation: 'Develop, and set a trap: with this knight ready for d5, the pin on f3 is no longer real.',
            hintTheme: 'Develop with an idea on d5',
            wrongMoveFeedback: {
              g4: '5.g4 was your move in the one game that went this way (a win), and it is as good. This lesson develops first and sets a trap.',
              d4: '5.d4 is as good. This lesson develops first and sets a trap.',
              Nxe5: '5.Nxe5? Bxd1 6.Bxf7+ Ke7 and there is no mate, because no knight is ready for d5. Play 5.Nc3 first.',
            },
          },
          {
            san: 'Nc6',
            isUserMove: false,
            annotation: 'A natural move, but it does nothing about the trap.',
            alternatives: {
              Nf6: [
                { san: 'g4', isUserMove: true, annotation: 'From f6 the knight guards d5, so the trap is off. Chase the bishop instead.', hintTheme: 'Is the trap still on?', accept: { san: ['d3', 'd4', 'a3'] } },
              ],
            },
          },
          {
            san: 'Nxe5',
            isUserMove: true,
            annotation: 'The pinned knight moves anyway: it uncovers your queen against the bishop on h5.',
            hintTheme: 'Is the pin real?',
          },
          {
            san: 'Nxe5',
            isUserMove: false,
            annotation: 'The best reply.',
            alternatives: {
              Bxd1: [
                { san: 'Bxf7+', isUserMove: true, annotation: 'Check, and the king has one square.', hintTheme: 'Check first' },
                { san: 'Ke7', isUserMove: false },
                { san: 'Nd5#', isUserMove: true, annotation: 'Checkmate, the same as in the Legal\'s mate lesson.', hintTheme: 'The second knight' },
              ],
            },
          },
          { san: 'Qxh5', isUserMove: true, annotation: 'The queen takes the bishop.', hintTheme: 'Take what is free' },
          { san: 'Nxc4', isUserMove: false },
          { san: 'Qb5+', isUserMove: true, annotation: 'Check, and the knight on c4 falls next: White comes out a pawn up (Stockfish +2.3).', hintTheme: 'A check that attacks something else' },
        ],
        Nf6: [
          { san: 'hxg4', isUserMove: true, frequency: 1, annotation: 'Black left the bishop where it was: take it, as you did in your game.', hintTheme: 'Take what is free' },
        ],
      },
    },
    {
      san: 'Qxf3',
      isUserMove: true,
      annotation: 'Take back with the queen, with a threat: Qxf7 is mate.',
      hintTheme: 'Take back with a threat',
      wrongMoveFeedback: {
        gxf3: '5.gxf3 breaks up the pawns in front of your king. 5.Qxf3 threatens mate on f7.',
      },
    },
    {
      san: 'Nf6',
      isUserMove: false,
      frequency: 2,
      annotation: 'Black blocks the f-file.',
      alternatives: {
        Qf6: [
          {
            san: 'Qb3',
            isUserMove: true,
            annotation: 'The same square: b7 and f7 (Stockfish +2.7).',
            hintTheme: 'Two targets',
          },
        ],
        Qd7: [
          {
            san: 'O-O',
            isUserMove: true,
            annotation: 'The queen on d7 guards f7, so just castle; you have both bishops (Stockfish +1.1).',
            hintTheme: 'Which targets are left?',
            accept: { san: ['Qb3', 'd3', 'Nc3'] },
          },
        ],
      },
    },
    {
      san: 'Qb3',
      isUserMove: true,
      annotation: 'Two targets at once: with the bishop the queen hits f7, and down the b-file it hits b7. Black has one move (Stockfish +1.7).',
      hintTheme: 'Two targets',
      wrongMoveFeedback: {
        d3: '6.d3 was your move in one of these two games. It is sound (Stockfish +1), but 6.Qb3 hits f7 and b7 at once.',
        g4: '6.g4 was your move in one of these two games. It only makes a hole in front of your own king (Stockfish +0.4); 6.Qb3 hits f7 and b7 at once.',
        Nc3: '6.Nc3 is sound (Stockfish +0.6), but 6.Qb3 hits f7 and b7 at once.',
        'O-O': '6.O-O is sound, but 6.Qb3 hits f7 and b7 at once.',
      },
    },
    {
      san: 'Nc6',
      isUserMove: false,
      annotation: 'Black develops and leaves f7 alone.',
      alternatives: {
        Qd7: [
          { san: 'Qxb7', isUserMove: true, annotation: 'f7 is guarded, so take b7: the rook in the corner is next (Stockfish +8).', hintTheme: 'Black can guard only one' },
          { san: 'Qc6', isUserMove: false, annotation: 'Black offers the queens to save the rook.' },
          { san: 'Bb5', isUserMove: true, annotation: 'The bishop pins the queen to the king, and 8...Qxb5 9.Qxb5+ costs Black the queen for it (Stockfish +9).', hintTheme: 'Pin the queen' },
        ],
        Qe7: [
          { san: 'Qxb7', isUserMove: true, annotation: 'f7 is guarded, so take b7: the rook in the corner is next (Stockfish +8).', hintTheme: 'Black can guard only one' },
        ],
        b6: [
          { san: 'Bxf7+', isUserMove: true, annotation: 'b7 is guarded, so take f7: a pawn, and the king can no longer castle (Stockfish +4.3).', hintTheme: 'Black can guard only one' },
        ],
        Nxe4: [
          { san: 'Bxf7+', isUserMove: true, annotation: 'Take f7 with check first.', hintTheme: 'Check first' },
          { san: 'Ke7', isUserMove: false },
          { san: 'Qe6#', isUserMove: true, annotation: 'Checkmate: the queen on e6 is guarded by the bishop on f7.', hintTheme: 'Look for mate' },
        ],
        d5: [
          { san: 'Bxd5', isUserMove: true, annotation: 'Black shuts the diagonal to f7: take the pawn, and both targets are attacked again (Stockfish +1.4).', hintTheme: 'Open the diagonal again', accept: { san: ['exd5', 'Qxb7'] } },
        ],
      },
    },
    { san: 'Bxf7+', isUserMove: true, annotation: 'Take f7 with check. The king has to come out.', hintTheme: 'Check first' },
    { san: 'Ke7', isUserMove: false },
    {
      san: 'Qe6#',
      isUserMove: true,
      annotation: 'Checkmate: the queen on e6 is guarded by the bishop on f7, and Black\'s own pieces fill the squares around the king.',
      hintTheme: 'Look for mate',
    },
  ],
  exercises: [
    {
      id: 'ex-philidor-qb3-castled',
      title: 'Two Targets',
      // 1.e4 e5 2.Nf3 d6 3.Bc4 Bg4 4.O-O Bxf3 5.Qxf3 Nf6 (your game of 15 February 2026, where you played 6.Re1)
      fen: 'rn1qkb1r/ppp2ppp/3p1n2/4p3/2B1P3/5Q2/PPPP1PPP/RNB2RK1 w kq - 1 6',
      turn: 'w',
      difficultyRating: 2,
      prompt: 'White to play. Black\'s light-squared bishop is gone. Which two pawns did it leave without a guard, and which move attacks both?',
      solutionSan: ['Qb3', 'Nc6', 'Bxf7+', 'Ke7', 'Qe6#'],
      explanation:
        '6.Qb3! attacks b7 and, with the bishop, f7 (Stockfish +2.6). Black cannot hold both: 6...Nc6 7.Bxf7+ Ke7 8.Qe6 is mate, and after 6...Qd7 7.Qxb7 the rook on a8 falls.',
    },
    {
      id: 'ex-philidor-h6-fork',
      title: 'Two Pieces against f7',
      // 1.e4 e5 2.Nf3 d6 3.Bc4 h6 4.O-O Nf6 5.d4 exd4 6.e5 dxe5 7.Nxe5 Bd6
      fen: 'rnbqk2r/ppp2pp1/3b1n1p/4N3/2Bp4/8/PPP2PPP/RNBQ1RK1 w kq - 1 8',
      turn: 'w',
      difficultyRating: 1,
      prompt: 'White to play. The knight on e5 and the bishop on c4 both look at f7. What does White play?',
      solutionSan: ['Nxf7'],
      explanation:
        '8.Nxf7! attacks the queen on d8 and the rook on h8, and the king cannot take because the bishop guards the knight (Stockfish +8).',
    },
  ],
});

export const italianPlanLessons: CurriculumLesson[] = [italianVsH6Lesson, philidorForWhiteLesson];
