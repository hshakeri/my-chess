import { CurriculumLesson } from '../types/curriculum';
import { buildVerifiedLesson } from './builder';

/**
 * The Sicilian, hoot65's defence to 1.e4 since November 2026, as one plan. Three moves aim at d4:
 * ...g6, ...Bg7 and ...Nc6. What White does with the d-pawn decides the rest:
 *   - it stays at home or goes to d3: ...e6, ...Nge7, ...d5 (sicilianQuietLesson)
 *   - it goes to d4 and a piece takes back there: ...Nf6 and castle (sicilianOpenLesson)
 *   - c3 prepares it: ...d5, after ...e6 when a bishop stands on c4 (sicilianC3Lesson)
 *
 * The set-up is the one hoot65 plays; the change is the order, ...Nc6 before ...e6.
 *
 * `frequency` is the number of hoot65's games of the last year (25 December 2025 to 25 December 2026)
 * that reached the position after the reply, by any move order; a reply without a count did not occur
 * and weighs 1. In sicilianC3Lesson White's second moves count only the games that went on with c3.
 * Points and "your move in" counts are from the same games (tests/fixtures/year-openings.json,
 * replayed by tests/unit/curriculum/sicilian-plan.spec.ts). Evaluations are Stockfish 19's, in pawns,
 * at depth 16 to 21, and are given from Black's side: a plus is good for you.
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

export const sicilianQuietLesson: CurriculumLesson = buildVerifiedLesson({
  ...SOURCE,
  id: 'lesson-black-sicilian-quiet',
  title: 'Sicilian: White Keeps It Quiet',
  subtitle: 'Your own set-up, one change in the order, and the pawn that hits two pieces',
  eco: 'B20',
  description:
    'You have played the Sicilian since 8 November: 35 games, 16.5 points. Your set-up of ...g6, ...Bg7, ...e6, ...Ne7 and ...d5 is sound while the centre stays closed: 9 points in the 13 games in which White had not played d4 before ...Ne7. This lesson keeps it and changes one thing, the order: the b8 knight goes to c6 before ...e6. Then the pawn on c5, the bishop on g7 and the knight all look at d4, and a white knight that lands there too early is lost. With a white bishop on c4 and another on e3, ...d5 comes with a gain of time, and ...d4 follows.',
  thematicObjective:
    'Three moves at d4: ...g6, ...Bg7, ...Nc6. If White plays d3, go on with ...e6, ...Nge7 and ...d5, which hits the bishop on c4.',
  keyTacticalMotif: 'A pawn on d4 that attacks a knight on c3 and a bishop on e3 at once',
  planMilestones: [
    { kind: 'castle' },
    { kind: 'pawn_to', square: 'd5', label: 'Strike with ...d5' },
  ],
  moves: [
    { san: 'e4', isUserMove: false },
    {
      san: 'c5',
      isUserMove: true,
      annotation: 'The Sicilian. The pawn attacks d4 before White has anything there.',
      hintTheme: 'Attack d4 from the side',
      wrongMoveFeedback: {
        c6: '1...c6 is sound, and you scored 50.5 points in 96 games with it last year. These lessons build the defence you play now, 1...c5.',
        d6: '1...d6 is playable: 29 points in 60 games last year. These lessons build the defence you play now, 1...c5.',
        e5: '1...e5 is sound, but it is another opening. These lessons build 1...c5.',
        e6: '1...e6 is the French, and it is sound. These lessons build 1...c5.',
      },
    },
    {
      san: 'Bc4',
      isUserMove: false,
      frequency: 10,
      annotation: 'The bishop looks at f7. It also stands where a pawn on d5 will hit it.',
      alternatives: {
        f4: [
          { san: 'g6', isUserMove: true, frequency: 2, annotation: 'The same three moves: ...g6, ...Bg7, ...Nc6.', hintTheme: 'The same three moves' },
          { san: 'Nf3', isUserMove: false },
          { san: 'Bg7', isUserMove: true, annotation: 'The bishop looks at d4 and along the long diagonal.' },
          { san: 'Bc4', isUserMove: false, frequency: 1 },
          { san: 'Nc6', isUserMove: true, annotation: 'The third piece that looks at d4.', hintTheme: 'The third move at d4' },
          { san: 'O-O', isUserMove: false },
          { san: 'e6', isUserMove: true, annotation: 'The pawn closes the bishop\'s line to f7 and gets ready to support ...d5.', hintTheme: 'Close the line to f7' },
          { san: 'd3', isUserMove: false },
          { san: 'Nge7', isUserMove: true, annotation: 'The knight supports ...d5 and leaves the g7 bishop\'s diagonal open.' },
          { san: 'Nc3', isUserMove: false },
          { san: 'd5', isUserMove: true, annotation: 'Now ...d5 hits the bishop on c4, as in the main line.', hintTheme: 'Hit the bishop on c4' },
          { san: 'exd5', isUserMove: false },
          { san: 'exd5', isUserMove: true, annotation: 'The pawn takes back and hits the bishop again.' },
          { san: 'Bb3', isUserMove: false },
          {
            san: 'O-O',
            isUserMove: true,
            annotation: 'Look before you push: with the bishop still on c1, ...d4 would hit only the knight, and it steps to e4. Castle first (Stockfish +1.8).',
            hintTheme: 'How many pieces would ...d4 hit?',
            wrongMoveFeedback: {
              d4: '9...d4 hits only one piece here, because White\'s bishop is still on c1. The knight goes to e4 and White is better (Stockfish -0.5). Castle first.',
            },
          },
        ],
        d3: [
          { san: 'g6', isUserMove: true, frequency: 2, annotation: 'The same three moves: ...g6, ...Bg7, ...Nc6.', hintTheme: 'The same three moves' },
          { san: 'Nf3', isUserMove: false },
          { san: 'Bg7', isUserMove: true },
          { san: 'Be2', isUserMove: false },
          { san: 'Nc6', isUserMove: true, annotation: 'The third piece that looks at d4.' },
          { san: 'O-O', isUserMove: false },
          {
            san: 'e6',
            isUserMove: true,
            annotation: 'White has shown no plan with d4, so the quiet set-up goes on: ...Nge7, castle and ...d5.',
            hintTheme: 'The quiet set-up',
            accept: { san: ['d6', 'Nf6'] },
          },
        ],
        Nc3: [
          { san: 'g6', isUserMove: true, frequency: 1, annotation: 'The same three moves: ...g6, ...Bg7, ...Nc6.', hintTheme: 'The same three moves' },
          { san: 'Nf3', isUserMove: false },
          { san: 'Bg7', isUserMove: true },
          { san: 'Bc4', isUserMove: false },
          { san: 'Nc6', isUserMove: true, annotation: 'The third piece that looks at d4.' },
          { san: 'd3', isUserMove: false },
          { san: 'e6', isUserMove: true, annotation: 'Close the bishop\'s line to f7 and get ready to support ...d5.' },
          { san: 'O-O', isUserMove: false },
          { san: 'Nge7', isUserMove: true, annotation: 'The main line by another move order. ...d5 comes next.' },
        ],
      },
    },
    {
      san: 'g6',
      isUserMove: true,
      annotation: 'The first of the three moves at d4: the bishop goes to g7.',
      hintTheme: 'Your bishop belongs on the long diagonal',
      wrongMoveFeedback: {
        e6: '2...e6 is just as good (Stockfish even puts it a little higher), and you scored 3 points in 3 games with it. This lesson plays 2...g6, so that one set-up works against every second move.',
        Nc6: '2...Nc6 is just as good. This lesson plays 2...g6 first, so that one set-up works against every second move.',
        Nf6: '2...Nf6 brought no point in your two games with it. It is playable, but 3.e5 hits the knight at once. 2...g6 starts your set-up.',
        d6: '2...d6 is playable. This lesson plays 2...g6, so that one set-up works against every second move.',
      },
    },
    {
      san: 'Nf3',
      isUserMove: false,
      frequency: 6,
      annotation: 'You also get this position from 2.Nf3 g6 3.Bc4.',
      alternatives: {
        Qf3: [
          {
            san: 'e6',
            isUserMove: true,
            frequency: 1,
            annotation: 'White threatens mate on f7. The pawn closes the bishop\'s line, and it is a move you want to play anyway.',
            hintTheme: 'What does White threaten?',
            wrongMoveFeedback: {
              Bg7: '3...Bg7?? allows 4.Qxf7 mate. When a queen and a bishop both look at f7, answer that first.',
              Nc6: '3...Nc6?? allows 4.Qxf7 mate. When a queen and a bishop both look at f7, answer that first.',
              Nf6: '3...Nf6 also stops the mate and is playable. 3...e6 is a move of your set-up, and it shuts the bishop out for good.',
            },
          },
          { san: 'Nc3', isUserMove: false },
          { san: 'Nc6', isUserMove: true, annotation: 'Now ...Nd4 is in the air: it would hit the queen and the c2 pawn.', hintTheme: 'Look at d4 and c2' },
          { san: 'd3', isUserMove: false },
          {
            san: 'Nd4',
            isUserMove: true,
            annotation: 'The knight attacks the queen and c2, so the queen goes back to d1. You have gained time, and ...Bg7 comes next (Stockfish +0.5).',
            hintTheme: 'Attack the queen and c2',
            accept: { san: ['Bg7'] },
          },
        ],
      },
    },
    {
      san: 'Bg7',
      isUserMove: true,
      annotation: 'The second move: the bishop looks at d4.',
      hintTheme: 'The second move at d4',
      wrongMoveFeedback: {
        e6: '3...e6 was your move in one game, and you lost it. It lets White play 4.d4 while your bishop is still on f8 (Stockfish -0.9). Finish the bishop\'s move first.',
      },
    },
    {
      san: 'O-O',
      isUserMove: false,
      alternatives: {
        Ng5: [
          {
            san: 'e6',
            isUserMove: true,
            frequency: 3,
            annotation: 'Your own move, three times of three. The pawn closes the bishop\'s line to f7, and your queen now sees the knight on g5 (Stockfish +0.8).',
            hintTheme: 'Close one line, open another',
            wrongMoveFeedback: {
              Nh6: '4...Nh6 holds f7 too, and is playable. 4...e6 is better: it opens your queen\'s line to the knight on g5.',
            },
          },
          {
            san: 'd3',
            isUserMove: false,
            frequency: 2,
            annotation: 'The bishop on c1 now guards g5.',
            alternatives: {
              Qf3: [
                {
                  san: 'Qxg5',
                  isUserMove: true,
                  frequency: 1,
                  annotation: 'Nothing guards the knight, and with the pawn on e6 there is no mate on f7. Take it.',
                  hintTheme: 'Is the knight guarded?',
                },
                { san: 'd4', isUserMove: false, frequency: 1, annotation: 'The bishop on c1 now attacks your queen.' },
                {
                  san: 'Qxc1+',
                  isUserMove: true,
                  annotation: 'The bishop attacks your queen, so your queen attacks the bishop, and nothing guards it. Take it with check: two pieces up (Stockfish +10).',
                  hintTheme: 'What does your queen attack?',
                  wrongMoveFeedback: {
                    Ne7: '6...Ne7?? was your move on 5 December, and 7.Bxg5 took your queen. Your queen is attacked: move it, and look first at what it can take.',
                    cxd4: 'Your queen on g5 is attacked by the bishop on c1. Look at what your queen can take.',
                  },
                },
              ],
              'O-O': [
                {
                  san: 'Qxg5',
                  isUserMove: true,
                  annotation: 'The pawn on d2 still blocks the c1 bishop, so nothing guards the knight. Take it (Stockfish +5.7).',
                  hintTheme: 'Is the knight guarded?',
                },
                { san: 'd4', isUserMove: false },
                { san: 'Qe7', isUserMove: true, annotation: 'The bishop attacks the queen, and this time the queen on d1 guards c1. Step back a piece up.', accept: { san: ['Qd8', 'Qf6', 'Qh4', 'Qh5'] } },
              ],
            },
          },
          {
            san: 'Ne7',
            isUserMove: true,
            annotation: 'The knight guards g8 and gets ready to castle.',
            hintTheme: 'Get ready to castle',
            wrongMoveFeedback: {
              h6: '5...h6 is as good; you won with it on 19 November. This lesson plays 5...Ne7 first and castles.',
              Nc6: '5...Nc6 is as good. This lesson plays 5...Ne7 first, because castling is what f7 needs.',
              Nf6: '5...Nf6 lets 6.e5 hit the knight. 5...Ne7 stands behind the pawn on e6 and leaves the diagonal open.',
            },
          },
          { san: 'Qf3', isUserMove: false, frequency: 1, annotation: 'The queen and the knight both look at f7: 7.Qxf7 would be mate.' },
          {
            san: 'O-O',
            isUserMove: true,
            annotation: 'Castling brings the rook to f8, which guards f7 (Stockfish +1.8).',
            hintTheme: 'What does White threaten?',
            wrongMoveFeedback: {
              Nbc6: '6...Nbc6?? allows 7.Qxf7 mate. Two white pieces look at f7 and only your king guards it.',
              h6: '6...h6?? allows 7.Qxf7 mate. Answer the threat first.',
              d5: '6...d5?? allows 7.Qxf7+, and your king has to run. Castle first.',
            },
          },
        ],
        c3: [
          {
            san: 'e6',
            isUserMove: true,
            frequency: 2,
            annotation: 'White gets ready for d4. Get ready for ...d5: the pawn on e6 will support it. You won both games in which you played this.',
            hintTheme: 'White prepares d4. What do you prepare?',
            wrongMoveFeedback: {
              Nc6: '4...Nc6 is playable, but after 5.d4 cxd4 6.cxd4 a white pawn stands on d4 and can hit the knight with d5 (Stockfish -0.6 against -0.3). Against c3, get ...d5 ready first.',
              d5: '4...d5 is too early: White takes on d5 with the pawn, and a bishop on c4 stands behind it. Prepare it with 4...e6.',
            },
          },
          { san: 'd4', isUserMove: false },
          { san: 'cxd4', isUserMove: true, annotation: 'Trade first, so that White cannot take on c5.', hintTheme: 'Trade before you strike' },
          { san: 'cxd4', isUserMove: false },
          {
            san: 'd5',
            isUserMove: true,
            annotation: 'The strike: it stops White\'s centre and hits the bishop on c4 (Stockfish -0.2).',
            hintTheme: 'Stop the centre, hit the bishop',
            wrongMoveFeedback: {
              Ne7: '6...Ne7 is playable, but strike while you can: 6...d5 hits the bishop at once.',
            },
          },
          { san: 'exd5', isUserMove: false },
          { san: 'exd5', isUserMove: true, annotation: 'Level. White\'s pawn on d4 is as weak as yours on d5, and your g7 bishop looks at it.' },
        ],
        d4: [
          {
            san: 'cxd4',
            isUserMove: true,
            annotation: 'White opens the centre, so trade.',
            hintTheme: 'White opens the centre',
            wrongMoveFeedback: {
              e6: '4...e6 lets White take on c5 (Stockfish -0.8). Trade on d4 first.',
            },
          },
          { san: 'Nxd4', isUserMove: false, frequency: 2 },
          {
            san: 'Nc6',
            isUserMove: true,
            annotation: 'The third piece that looks at d4. The next lesson, on the open centre, goes on from here.',
            hintTheme: 'The third move at d4',
            wrongMoveFeedback: {
              e6: '5...e6 was your move in one of the two games that reached this position. With the c-pawn gone, nothing covers d6, and 6.Nb5 heads for it (Stockfish -2.2).',
            },
          },
        ],
      },
    },
    {
      san: 'Nc6',
      isUserMove: true,
      annotation: 'The third move, and the change from your usual order. The pawn on c5, the bishop and the knight all look at d4.',
      hintTheme: 'The third move at d4',
      arrows: [
        { from: 'c6', to: 'd4', color: 'green' },
        { from: 'g7', to: 'd4', color: 'green' },
        { from: 'c5', to: 'd4', color: 'green' },
      ],
      wrongMoveFeedback: {
        e6: '4...e6 is your usual order, and it is playable. But the knight belongs on c6 first: then d4 is covered before White plays there (Stockfish -0.3 against -0.6).',
        d6: '4...d6 is as good. This lesson plays 4...Nc6, the third move at d4.',
        Nf6: '4...Nf6 lets 5.e5 chase the knight (Stockfish -0.7). Look at d4 first with 4...Nc6.',
      },
    },
    {
      san: 'Nc3',
      isUserMove: false,
      alternatives: {
        c3: [
          {
            san: 'e6',
            isUserMove: true,
            annotation: 'The same answer as on the fourth move: against c3, prepare ...d5.',
            hintTheme: 'White prepares d4. What do you prepare?',
          },
          { san: 'd4', isUserMove: false },
          { san: 'cxd4', isUserMove: true, annotation: 'Trade first, so that White cannot take on c5.' },
          { san: 'cxd4', isUserMove: false },
          {
            san: 'd5',
            isUserMove: true,
            annotation: 'It stops White\'s d5, which would hit your knight, and it attacks the bishop on c4.',
            hintTheme: 'Stop d5, hit the bishop',
            wrongMoveFeedback: {
              Nge7: '7...Nge7 lets White play 8.d5 and hit the knight on c6 (Stockfish -1.1). Put your own pawn on d5 first.',
              d6: '7...d6 lets White play 8.d5 and hit the knight on c6 (Stockfish -1.2). Put your own pawn on d5 first.',
            },
          },
          { san: 'exd5', isUserMove: false },
          { san: 'exd5', isUserMove: true, annotation: 'Level (Stockfish 0.0). Next come ...Nge7 and castling.' },
        ],
        d4: [
          { san: 'cxd4', isUserMove: true, annotation: 'Trade, and look at who takes back.', hintTheme: 'White opens the centre' },
          {
            san: 'Nxd4',
            isUserMove: false,
            annotation: 'Natural, and it loses the knight.',
            alternatives: {
              c3: [
                {
                  san: 'dxc3',
                  isUserMove: true,
                  annotation: 'White offers a pawn for quick development. Take it.',
                  hintTheme: 'A free pawn',
                },
                { san: 'Nxc3', isUserMove: false },
                {
                  san: 'd6',
                  isUserMove: true,
                  annotation: 'The pawn covers e5 and lets the c8 bishop out. You are a pawn up (Stockfish +0.2).',
                  hintTheme: 'Cover e5',
                  wrongMoveFeedback: {
                    e6: '7...e6 leaves a hole on d6, and 8.Nb5 heads for it (Stockfish -2.2).',
                    Nf6: '7...Nf6 lets 8.e5 chase the knight (Stockfish -0.7). Cover e5 first.',
                  },
                },
              ],
            },
          },
          {
            san: 'Nxd4',
            isUserMove: true,
            annotation: 'Count: your knight and your bishop attack d4, and only the queen guards it. You win a knight (Stockfish +6.5).',
            hintTheme: 'Count attackers and defenders of d4',
            accept: { san: ['Bxd4'] },
          },
        ],
        e5: [
          { san: 'Nxe5', isUserMove: true, annotation: 'Two of your pieces look at e5, and one white knight guards it. Take the pawn.', hintTheme: 'Count attackers and defenders of e5' },
          { san: 'Nxe5', isUserMove: false },
          { san: 'Bxe5', isUserMove: true, annotation: 'A clean pawn up (Stockfish +1.3).' },
        ],
        d3: [
          { san: 'e6', isUserMove: true, annotation: 'The quiet set-up: close the line to f7 and get ready for ...d5.', hintTheme: 'The quiet set-up', accept: { san: ['d6', 'Nf6'] } },
        ],
      },
    },
    {
      san: 'e6',
      isUserMove: true,
      annotation: 'The pawn closes the bishop\'s line to f7 and gets ready to support ...d5.',
      hintTheme: 'Close the line to f7',
      wrongMoveFeedback: {
        d6: '5...d6 is as good. This lesson plays 5...e6, because ...d5 is coming.',
        Nf6: '5...Nf6 is as good. This lesson keeps the knight for e7, where it supports ...d5.',
        a6: '5...a6 is as good. This lesson plays 5...e6, because ...d5 is coming.',
      },
    },
    {
      san: 'd3',
      isUserMove: false,
      annotation: 'White stays quiet.',
      alternatives: {
        d4: [
          { san: 'cxd4', isUserMove: true, annotation: 'Trade, and look at who takes back.', hintTheme: 'White opens the centre' },
          { san: 'Nb5', isUserMove: false, annotation: 'The knight heads for d6. (After 7.Nxd4 Nxd4 you win a knight.)' },
          {
            san: 'd6',
            isUserMove: true,
            annotation: 'Close the door on d6 (Stockfish -0.2). White takes the pawn back on d4, and you go on with ...Nf6 and castling.',
            hintTheme: 'Where does the knight want to go?',
          },
        ],
        e5: [
          { san: 'Nxe5', isUserMove: true, annotation: 'Two of your pieces look at e5, and one white knight guards it. Take the pawn (Stockfish +1.3).', hintTheme: 'Count attackers and defenders of e5' },
        ],
      },
    },
    {
      san: 'Nge7',
      isUserMove: true,
      annotation: 'The knight supports ...d5 and keeps the g7 bishop\'s diagonal open.',
      hintTheme: 'Support ...d5, keep the diagonal open',
      wrongMoveFeedback: {
        d6: '6...d6 is as good, but it gives up the idea of ...d5. This lesson plays 6...Nge7.',
        Nf6: '6...Nf6 is playable, but it stands in the bishop\'s way. From e7 the knight supports ...d5 just as well.',
      },
    },
    {
      san: 'Be3',
      isUserMove: false,
      annotation: 'The bishop attacks c5. Look at what a pawn on d4 would now hit.',
      alternatives: {
        Bg5: [
          {
            san: 'h6',
            isUserMove: true,
            annotation: 'Ask the bishop where it wants to go. It has to decide before you play ...d5.',
            hintTheme: 'Ask the bishop a question',
            wrongMoveFeedback: {
              'O-O': '7...O-O is playable, but White then plays Qd2 and Bh6. Ask the bishop first with 7...h6.',
              d5: '7...d5 is early: the bishop on g5 can take the knight that supports it (Stockfish -1.2). First 7...h6.',
            },
          },
          {
            san: 'Be3',
            isUserMove: false,
            annotation: 'Back to the square where ...d4 will hit it.',
            alternatives: {
              Bh4: [
                {
                  san: 'g5',
                  isUserMove: true,
                  annotation: 'The knight on e7 stands between the bishop and your queen. Chase the bishop before you do anything else.',
                  hintTheme: 'Break the line to your queen',
                  wrongMoveFeedback: {
                    'O-O': '8...O-O is just as good. This lesson chases the bishop at once: while it looks at your queen through the knight on e7, that knight cannot move.',
                    d5: '8...d5 is early: the knight on e7 has to stay in front of your queen, so it does not really support d5 (Stockfish -1.1). First 8...g5.',
                  },
                },
                { san: 'Bg3', isUserMove: false },
                { san: 'd5', isUserMove: true, annotation: 'Now the knight on e7 is free and supports the strike (Stockfish +0.6).', hintTheme: 'The strike' },
              ],
              Bxe7: [
                { san: 'Qxe7', isUserMove: true, annotation: 'White has given up the bishop that could trade yours on g7 (Stockfish +1.0).' },
              ],
              Bd2: [
                { san: 'O-O', isUserMove: true, annotation: 'The bishop has lost time. Castle, then ...d5 or ...b6 (Stockfish +0.8).', accept: { san: ['b6', 'd5', 'a6'] } },
              ],
            },
          },
          { san: 'd5', isUserMove: true, annotation: 'The same strike as in the main line: ...d4 is next (Stockfish +2.9).', hintTheme: 'The strike' },
        ],
        Bf4: [
          { san: 'd5', isUserMove: true, annotation: 'The strike is good here too. On f4 the bishop is out of the d-pawn\'s reach, so this time ...d4 hits only one piece.', hintTheme: 'The strike' },
          { san: 'exd5', isUserMove: false },
          { san: 'exd5', isUserMove: true, annotation: 'The pawn takes back and hits the bishop again (Stockfish +0.5).' },
          { san: 'Bb3', isUserMove: false },
          { san: 'O-O', isUserMove: true, annotation: 'Castle. ...d4 is not a fork with the bishop on f4.', hintTheme: 'How many pieces would ...d4 hit?', accept: { san: ['h6', 'Bf5'] } },
        ],
        a3: [
          { san: 'O-O', isUserMove: true, annotation: 'Castle. ...d5 is next.', accept: { san: ['b6', 'h6', 'd6', 'd5'] } },
        ],
        Re1: [
          { san: 'O-O', isUserMove: true, annotation: 'Castle first: with a rook on e1, a pawn trade opens the e-file against your king.', hintTheme: 'A rook looks down the e-file', accept: { san: ['d6', 'a6', 'h6'] } },
        ],
      },
    },
    {
      san: 'd5',
      isUserMove: true,
      annotation: 'It hits the bishop on c4 and threatens ...d4, which would hit two pieces. The c5 pawn does not matter: if a bishop takes it, you take on c4 (Stockfish +2.5).',
      hintTheme: 'Hit one bishop, then look at the other',
      arrows: [
        { from: 'd5', to: 'c4', color: 'green' },
        { from: 'd5', to: 'd4', color: 'blue' },
      ],
      wrongMoveFeedback: {
        'O-O': '7...O-O is playable, and White can take on c5. 7...d5 answers the threat with a bigger one (Stockfish +2.5 against +0.4).',
        b6: '7...b6 guards the pawn and is playable. But 7...d5 does not need to guard it: it attacks (Stockfish +2.5 against +0.2).',
        d6: '7...d6 guards the pawn and is playable. But 7...d5 does not need to guard it: it attacks (Stockfish +2.5 against +0.2).',
      },
    },
    {
      san: 'exd5',
      isUserMove: false,
      alternatives: {
        Bb3: [
          { san: 'd4', isUserMove: true, annotation: 'The bishop moved away, so the pawn goes on and hits the knight and the other bishop. One of them is lost (Stockfish +6).', hintTheme: 'One pawn, two pieces' },
        ],
        Bxc5: [
          { san: 'dxc4', isUserMove: true, annotation: 'White took a pawn, you take a bishop (Stockfish +4).', hintTheme: 'Count what each side takes' },
        ],
      },
    },
    {
      san: 'exd5',
      isUserMove: true,
      annotation: 'Take back with the pawn, so that it hits the bishop again.',
      hintTheme: 'Which recapture hits the bishop?',
      wrongMoveFeedback: {
        Nxd5: '8...Nxd5 loses a pawn: the bishop takes on d5 and the other one takes on c5 (Stockfish -2.7). The pawn must take back, so that ...d4 stays in the air.',
      },
    },
    {
      san: 'Bb3',
      isUserMove: false,
      alternatives: {
        Bb5: [
          { san: 'd4', isUserMove: true, annotation: 'The same fork: the knight on c3 and the bishop on e3 (Stockfish +5.8).', hintTheme: 'One pawn, two pieces' },
        ],
        Bxc5: [
          { san: 'dxc4', isUserMove: true, annotation: 'White took a pawn, you take a bishop (Stockfish +4.8).', hintTheme: 'Count what each side takes' },
        ],
        Nxd5: [
          { san: 'Nxd5', isUserMove: true, annotation: 'Take the knight. White gets two pawns for it.', hintTheme: 'Count what each side takes' },
          { san: 'Bxc5', isUserMove: false },
          {
            san: 'Be6',
            isUserMove: true,
            annotation: 'The knight on d5 needs a second guard, and the bishop also covers f7. A piece for two pawns (Stockfish +2.5).',
            hintTheme: 'Guard the knight on d5',
          },
        ],
      },
    },
    {
      san: 'd4',
      isUserMove: true,
      annotation: 'One pawn, two pieces: the knight on c3 and the bishop on e3. White can save only one (Stockfish +5).',
      hintTheme: 'One pawn, two pieces',
      arrows: [
        { from: 'd4', to: 'c3', color: 'green' },
        { from: 'd4', to: 'e3', color: 'green' },
      ],
      wrongMoveFeedback: {
        'O-O': '9...O-O misses it. Look at what a pawn on d4 would attack.',
        c4: '9...c4 is good, but there is something much better. Look at what a pawn on d4 would attack.',
        b6: '9...b6 guards the pawn, but look at what a pawn on d4 would attack.',
      },
    },
    {
      san: 'Ne4',
      isUserMove: false,
      alternatives: {
        Bxd4: [
          { san: 'cxd4', isUserMove: true, annotation: 'Take the bishop, and the pawn hits the knight again (Stockfish +6.6).', accept: { san: ['Nxd4', 'Bxd4'] } },
        ],
        'Bxf7+': [
          { san: 'Kxf7', isUserMove: true, annotation: 'Take it. After 11.Ng5+ the king steps to g8, and White has nothing for the pieces (Stockfish +7).', hintTheme: 'Is the bishop guarded?' },
        ],
        Bg5: [
          { san: 'dxc3', isUserMove: true, annotation: 'The bishop got away, so take the knight (Stockfish +6.2).', hintTheme: 'Which piece stayed?' },
        ],
      },
    },
    {
      san: 'dxe3',
      isUserMove: true,
      annotation: 'A bishop up (Stockfish +5). Castle next.',
      hintTheme: 'Which piece stayed?',
    },
  ],
  exercises: [
    {
      // The set-up in hoot65's own order: 1.e4 c5 2.Bc4 g6 3.Nf3 Bg7 4.O-O e6 5.Nc3 Ne7 6.d3 O-O 7.Be3
      id: 'ex-sicilian-fork-own-order',
      title: 'Your Own Order',
      prompt: 'You used your old order: ...e6 and ...Ne7 first, and you have castled. White has just played Be3. Black to move. Play the next three moves for Black.',
      fen: 'rnbq1rk1/pp1pnpbp/4p1p1/2p5/2B1P3/2NPBN2/PPP2PPP/R2Q1RK1 b - - 2 7',
      turn: 'b',
      difficultyRating: 3,
      solutionSan: ['d5', 'exd5', 'exd5', 'Bb3', 'd4'],
      explanation: 'The idea does not depend on the order. ...d5 hits the bishop on c4, the pawn takes back and hits it again, and ...d4 then attacks the knight on c3 and the bishop on e3 (Stockfish +5).',
    },
    {
      // hoot65's game of 5 December 2026: 1.e4 c5 2.Bc4 g6 3.Nf3 Bg7 4.Ng5 e6 5.Qf3 Qxg5 6.d4, and 6...Ne7 lost the queen
      id: 'ex-sicilian-queen-attacked',
      title: 'Your Queen Is Attacked',
      prompt: 'From your game of 5 December. You have just won a knight, and White\'s move d4 opened the bishop\'s line to your queen. Black to move.',
      fen: 'rnb1k1nr/pp1p1pbp/4p1p1/2p3q1/2BPP3/5Q2/PPP2PPP/RNB1K2R b KQkq d3 0 6',
      turn: 'b',
      difficultyRating: 2,
      solutionSan: ['Qxc1+'],
      explanation: 'The line works in both directions: the bishop attacks your queen, and your queen attacks the bishop, which nothing guards. 6...Qxc1+ wins a second piece. In the game you played 6...Ne7 and lost the queen.',
    },
    {
      // hoot65's game of 29 November 2026: 1.e4 c5 2.Bc4 g6 3.Nf3 e6 4.Nc3 Bg7 5.d3 Ne7 6.O-O d5 7.exd5 exd5 8.Bb3 O-O 9.Bg5 h6 10.Bh4, and 10...Nf5 lost the queen
      id: 'ex-sicilian-line-to-the-queen',
      title: 'The Knight in Front of the Queen',
      prompt: 'From your game of 29 November. The bishop has gone back to h4. Black to move.',
      fen: 'rnbq1rk1/pp2npb1/6pp/2pp4/7B/1BNP1N2/PPP2PPP/R2Q1RK1 b - - 1 10',
      turn: 'b',
      difficultyRating: 2,
      solutionSan: ['g5'],
      explanation: 'The knight on e7 stands between the bishop and your queen, so it cannot move yet. 10...g5 chases the bishop and breaks the line (Stockfish +1.4). In the game you played 10...Nf5, and 11.Bxd8 took your queen.',
    },
    {
      // 1.e4 c5 2.Nc3 g6 3.Bc4 Bg7 4.Qf3
      id: 'ex-sicilian-queen-and-bishop',
      title: 'Queen and Bishop on f7',
      prompt: 'White has just played Qf3. Black to move.',
      fen: 'rnbqk1nr/pp1pppbp/6p1/2p5/2B1P3/2N2Q2/PPPP1PPP/R1B1K1NR b KQkq - 3 4',
      turn: 'b',
      difficultyRating: 1,
      solutionSan: ['e6'],
      explanation: 'White threatens Qxf7 mate. 4...e6 closes the bishop\'s line, and it is a move of your set-up. The queen on f3 will be hit later by ...Nc6 and ...Nd4.',
    },
  ],
});

export const sicilianOpenLesson: CurriculumLesson = buildVerifiedLesson({
  ...SOURCE,
  id: 'lesson-black-sicilian-open',
  title: 'Sicilian: White Opens the Centre',
  subtitle: 'The same first three moves, and another square for the king\'s knight',
  eco: 'B34',
  startPly: 2,
  description:
    'White\'s most common plan is 2.Nf3 and 3.d4. You met it in 7 games after 2...g6 and scored 2.5 points, because you went on with the quiet set-up. Once the c-pawns are gone, a pawn on e6 leaves a hole on d6, and a white knight jumps to b5 and d6. So keep your first three moves, ...g6, ...Bg7 and ...Nc6, and then bring the knight to f6 instead of e7. Everything you have looks at d4 and e4, and those two squares decide every line here.',
  thematicObjective:
    'When White plays d4, trade there. Then ...Bg7, ...Nc6, ...Nf6 and castle; no ...e6. If the queen takes on d4, hit it: ...Nf6, and after e5 ...Nc6.',
  keyTacticalMotif: 'Counting attackers and defenders of the knight on d4',
  planMilestones: [{ kind: 'castle' }],
  moves: [
    { san: 'e4', isUserMove: false },
    { san: 'c5', isUserMove: true },
    {
      san: 'Nf3',
      isUserMove: false,
      frequency: 15,
      alternatives: {
        d4: [
          {
            san: 'cxd4',
            isUserMove: true,
            frequency: 1,
            annotation: 'White opens the centre at once. Trade.',
            hintTheme: 'White opens the centre',
          },
          {
            san: 'Qxd4',
            isUserMove: false,
            frequency: 1,
            alternatives: {
              c3: [
                {
                  san: 'd5',
                  isUserMove: true,
                  annotation: 'A pawn on c3 means ...d5. The next lesson is about this.',
                  hintTheme: 'White played c3',
                  wrongMoveFeedback: {
                    dxc3: '3...dxc3 wins a pawn and is good too (Stockfish even puts it a little higher), but White develops quickly for it. This plan answers every early c3 with ...d5.',
                  },
                },
              ],
              Nf3: [
                { san: 'g6', isUserMove: true, annotation: 'Your set-up again. 4.Nxd4 Bg7 is the main line of this lesson.', hintTheme: 'The same three moves' },
              ],
            },
          },
          { san: 'Nc6', isUserMove: true, annotation: 'The queen came out early, and the knight comes out with a gain of time.', hintTheme: 'Hit the queen' },
          { san: 'Qe3', isUserMove: false, frequency: 1 },
          { san: 'g6', isUserMove: true, annotation: 'Then ...Bg7, ...Nf6 and castle, as always.', hintTheme: 'The same set-up', accept: { san: ['Nf6', 'e6', 'd6'] } },
        ],
      },
    },
    {
      san: 'g6',
      isUserMove: true,
      annotation: 'Your own move in 11 of 15 games, and the same first move as in the quiet lines.',
      hintTheme: 'The same first move',
      wrongMoveFeedback: {
        Nc6: '2...Nc6 is sound, and Stockfish even puts it a little higher. This lesson plays your own 2...g6, so that you know one set-up well.',
        d6: '2...d6 is sound, and Stockfish even puts it a little higher. This lesson plays your own 2...g6, so that you know one set-up well.',
        e6: '2...e6 is just as good. This lesson plays your own 2...g6, so that you know one set-up well.',
      },
    },
    {
      san: 'd4',
      isUserMove: false,
      frequency: 7,
      annotation: 'White opens the centre.',
      alternatives: {
        Bc4: [
          { san: 'Bg7', isUserMove: true, frequency: 6, annotation: 'No d4 yet, so this is the quiet lesson by another move order.', hintTheme: 'The second move at d4' },
          { san: 'O-O', isUserMove: false },
          { san: 'Nc6', isUserMove: true, annotation: 'The third move at d4. ...e6, ...Nge7 and ...d5 come next.', hintTheme: 'The third move at d4' },
        ],
        Nc3: [
          { san: 'Bg7', isUserMove: true, annotation: 'The same moves in the same order.', hintTheme: 'The second move at d4' },
          { san: 'd4', isUserMove: false },
          { san: 'cxd4', isUserMove: true, annotation: 'White plays d4: trade.' },
          { san: 'Nxd4', isUserMove: false, frequency: 1 },
          { san: 'Nc6', isUserMove: true, annotation: 'The main line by another move order.', hintTheme: 'The third move at d4' },
        ],
        c3: [
          {
            san: 'd5',
            isUserMove: true,
            frequency: 1,
            annotation: 'A pawn on c3 means ...d5. The next lesson is about this.',
            hintTheme: 'White played c3',
            wrongMoveFeedback: {
              Bg7: '3...Bg7 was your move in one game, which you lost. It lets White build pawns on d4 and e4 (Stockfish -0.7 against -0.4). Strike first with 3...d5.',
            },
          },
        ],
      },
    },
    {
      san: 'cxd4',
      isUserMove: true,
      annotation: 'Trade at once. White takes back with a piece, and that piece becomes a target.',
      hintTheme: 'White opens the centre',
      wrongMoveFeedback: {
        Bg7: '3...Bg7 lets White take on c5 or push d5 (Stockfish -0.7 against -0.4). Trade first.',
        d6: '3...d6 loses castling: White takes on c5 and trades queens on d8, and your king takes back (Stockfish -2).',
        e6: '3...e6 leaves d6 weak, and White can take on c5 (Stockfish -1.8). Trade first.',
      },
    },
    {
      san: 'Nxd4',
      isUserMove: false,
      frequency: 4,
      alternatives: {
        Qxd4: [
          {
            san: 'Nf6',
            isUserMove: true,
            frequency: 3,
            annotation: 'The queen looks at your rook on h8. The knight closes the diagonal and attacks e4.',
            hintTheme: 'What does the queen on d4 look at?',
            wrongMoveFeedback: {
              Bg7: '4...Bg7?? was your move on 21 November, and 5.Qxg7 took the bishop. Nothing guards g7: the rook on h8 does not, and the king is too far away.',
              f6: '4...f6 closes the diagonal too, and you won a game with it, but it weakens your king and takes f6 from the knight (Stockfish -1.4 against -0.3).',
              e5: '4...e5?? loses the rook: the queen takes on e5 with check, and then on h8.',
            },
          },
          {
            san: 'e5',
            isUserMove: false,
            frequency: 1,
            annotation: 'The pawn attacks the knight.',
            alternatives: {
              Nc3: [
                { san: 'Nc6', isUserMove: true, annotation: 'Hit the queen and develop. Then ...Bg7 and castle.', hintTheme: 'Hit the queen' },
              ],
              Bg5: [
                {
                  san: 'Nc6',
                  isUserMove: true,
                  annotation: 'Hit the queen. If the bishop takes on f6, your knight takes the queen (Stockfish +0.1).',
                  hintTheme: 'Hit the queen',
                },
              ],
            },
          },
          {
            san: 'Nc6',
            isUserMove: true,
            annotation: 'Do not move the attacked knight: attack the queen. If White takes on f6, you take the queen.',
            hintTheme: 'Answer an attack with a bigger one',
            arrows: [
              { from: 'c6', to: 'd4', color: 'green' },
              { from: 'e5', to: 'f6', color: 'red' },
            ],
            wrongMoveFeedback: {
              Nh5: '5...Nh5 was your move on 22 November, and you lost. On the edge the knight is out of play (Stockfish -1.5 against -0.2). Attack the queen instead.',
              Ng8: '5...Ng8 undoes your last move (Stockfish -2.4). Attack the queen instead.',
              Nd5: '5...Nd5?? loses the knight: the queen takes it.',
            },
          },
          {
            san: 'Qc3',
            isUserMove: false,
            annotation: 'The queen no longer looks at g4.',
            alternatives: {
              Qe3: [
                {
                  san: 'Ng4',
                  isUserMove: true,
                  annotation: 'The knight hits the queen, and e5 falls next (Stockfish +0.7).',
                  hintTheme: 'Can the queen see g4?',
                },
              ],
              Qd1: [
                {
                  san: 'Ng4',
                  isUserMove: true,
                  annotation: 'The knight on f3 blocks the queen\'s view of g4. Two of your knights attack e5, and one white knight guards it.',
                  hintTheme: 'Can the queen see g4?',
                },
                { san: 'h3', isUserMove: false },
                { san: 'Ngxe5', isUserMove: true, annotation: 'Take the pawn.', hintTheme: 'Count attackers and defenders of e5' },
                { san: 'Nxe5', isUserMove: false },
                {
                  san: 'Nxe5',
                  isUserMove: true,
                  annotation: 'A pawn up (Stockfish +1.3). It works because the queen went home: from c3 it would guard e5, and then you need a pin instead.',
                  hintTheme: 'Does the queen guard e5?',
                  accept: { san: ['Qa5+'] },
                },
              ],
              Qf4: [
                {
                  san: 'Nh5',
                  isUserMove: true,
                  annotation: 'The queen covers g4, so the knight hits it from h5 instead (Stockfish +0.2).',
                  hintTheme: 'Can the queen see g4?',
                  accept: { san: ['Nd5'] },
                  wrongMoveFeedback: {
                    Ng4: '6...Ng4?? loses the knight: the queen on f4 takes it. Look first at what the queen covers.',
                  },
                },
              ],
              Qa4: [
                {
                  san: 'Nd5',
                  isUserMove: true,
                  annotation: 'From a4 the queen looks along the fourth rank at g4, so the knight goes to the middle (Stockfish -0.2).',
                  hintTheme: 'Can the queen see g4?',
                  wrongMoveFeedback: {
                    Ng4: '6...Ng4?? loses the knight: the queen takes it along the fourth rank.',
                  },
                },
              ],
            },
          },
          {
            san: 'Ng4',
            isUserMove: true,
            annotation: 'Now two of your knights attack e5, and ...Bg7 adds a third piece.',
            hintTheme: 'Can the queen see g4?',
            wrongMoveFeedback: {
              Ne4: '6...Ne4 is just as good: it hits the queen. This lesson uses one idea for all these queen moves: is g4 free?',
              Nd5: '6...Nd5 is just as good: it hits the queen. This lesson uses one idea for all these queen moves: is g4 free?',
              Nh5: '6...Nh5 puts the knight on the edge. From g4 it attacks e5.',
            },
          },
          {
            san: 'h3',
            isUserMove: false,
            alternatives: {
              Bf4: [
                { san: 'Bg7', isUserMove: true, annotation: 'The third attacker of e5. The pawn falls (Stockfish +1.3).', hintTheme: 'Bring the third attacker' },
              ],
            },
          },
          { san: 'Ngxe5', isUserMove: true, annotation: 'Take the pawn, and look ahead: the queen on c3 stands on your bishop\'s diagonal.', hintTheme: 'Look along the long diagonal' },
          { san: 'Nxe5', isUserMove: false },
          {
            san: 'Bg7',
            isUserMove: true,
            annotation: 'The knight on e5 is pinned to the queen on c3, and you win it back. A pawn up (Stockfish +1.7).',
            hintTheme: 'Pin the knight to the queen',
            arrows: [{ from: 'g7', to: 'c3', color: 'green' }],
            wrongMoveFeedback: {
              Nxe5: '8...Nxe5?? 9.Qxe5 loses a knight and hits your rook on h8. Pin the knight first with 8...Bg7.',
              Qa5: '8...Qa5 trades queens, and White keeps an extra knight. Look along the long diagonal.',
            },
          },
        ],
      },
    },
    {
      san: 'Bg7',
      isUserMove: true,
      annotation: 'The bishop attacks the knight on d4.',
      hintTheme: 'Attack d4',
      wrongMoveFeedback: {
        Nc6: '4...Nc6 is just as good. This lesson plays 4...Bg7 first, the order you know.',
        Nf6: '4...Nf6 is just as good. This lesson plays 4...Bg7 first, the order you know.',
        e6: '4...e6 was your move on 20 December, and you lost. With the c-pawn gone it leaves a hole on d6 (Stockfish -1.4 against -0.5).',
      },
    },
    {
      san: 'Nc3',
      isUserMove: false,
      frequency: 1,
      alternatives: {
        Bc4: [
          {
            san: 'Nc6',
            isUserMove: true,
            frequency: 2,
            annotation: 'The second attacker of d4. White has to answer it.',
            hintTheme: 'A second attacker of d4',
            wrongMoveFeedback: {
              e6: '5...e6 was your move on 23 November, and you lost. It leaves a hole on d6, and 6.Nb5 heads for it (Stockfish -2.2 against -0.1).',
              Nf6: '5...Nf6 is as good; you drew with it on 30 November. This lesson attacks d4 first.',
            },
          },
          {
            san: 'Nxc6',
            isUserMove: false,
            alternatives: {
              Be3: [
                { san: 'Nf6', isUserMove: true, annotation: 'Attack e4 and get ready to castle. 7.Nc3 O-O is the main line.', hintTheme: 'Attack e4', accept: { san: ['Qa5+'] } },
              ],
              c3: [
                { san: 'Nf6', isUserMove: true, annotation: 'Attack e4 and get ready to castle. ...d5 is coming (Stockfish +0.1).', hintTheme: 'Attack e4', accept: { san: ['d6', 'Qc7'] } },
              ],
            },
          },
          {
            san: 'bxc6',
            isUserMove: true,
            annotation: 'Take with the b-pawn: it goes toward the centre and will support ...d5.',
            hintTheme: 'Take toward the centre',
          },
          { san: 'O-O', isUserMove: false },
          { san: 'Nf6', isUserMove: true, annotation: 'Then castle and play ...d5 or ...d6. The game is level.', hintTheme: 'Attack e4', accept: { san: ['d6'] } },
        ],
        Be3: [
          {
            san: 'Nc6',
            isUserMove: true,
            annotation: 'The third piece on the same square. 6.Nc3 is the main line.',
            hintTheme: 'The third move at d4',
            accept: { san: ['Nf6'] },
          },
        ],
        c3: [
          { san: 'Nc6', isUserMove: true, annotation: 'The same move. The pawn on c3 guards d4, but it stands on the square the b1 knight wants.', hintTheme: 'The third move at d4', accept: { san: ['Nf6'] } },
        ],
      },
    },
    {
      san: 'Nc6',
      isUserMove: true,
      annotation: 'The move that was missing in your games. Two pieces attack d4, and only the queen guards it.',
      hintTheme: 'A second attacker of d4',
      arrows: [
        { from: 'c6', to: 'd4', color: 'green' },
        { from: 'g7', to: 'd4', color: 'green' },
      ],
      wrongMoveFeedback: {
        e6: '5...e6 was your move on 12 December. You won, but it leaves a hole on d6: 6.Nb5 heads for it and your king gets stuck in the middle (Stockfish -4 against -0.3).',
        Nf6: '5...Nf6 lets 6.e5 chase the knight (Stockfish -1.3). Attack d4 first with 5...Nc6.',
        d6: '5...d6 is playable (Stockfish -0.7). 5...Nc6 is better, because White has to answer it.',
      },
    },
    {
      san: 'Be3',
      isUserMove: false,
      annotation: 'White guards d4 a second time.',
      alternatives: {
        Nxc6: [
          {
            san: 'bxc6',
            isUserMove: true,
            annotation: 'Take with the b-pawn: it goes toward the centre and will support ...d5.',
            hintTheme: 'Take toward the centre',
            wrongMoveFeedback: {
              dxc6: '6...dxc6 trades queens on d8, and you cannot castle any more (Stockfish -0.7 against -0.1). Take with the b-pawn.',
              'Bxc3+': '6...Bxc3+ gives up the bishop that guards your king\'s side (Stockfish -0.8 against -0.1). Take with the b-pawn.',
            },
          },
          { san: 'Bc4', isUserMove: false },
          { san: 'Nf6', isUserMove: true, annotation: 'Then castle and play ...d5 or ...d6. The game is level.', hintTheme: 'Attack e4', accept: { san: ['d6'] } },
        ],
        Bc4: [
          {
            san: 'Nxd4',
            isUserMove: true,
            annotation: 'Two attackers, one defender: White forgot to guard the knight. You win a piece (Stockfish +5.5).',
            hintTheme: 'Count attackers and defenders of d4',
            accept: { san: ['Bxd4'] },
          },
        ],
      },
    },
    {
      san: 'Nf6',
      isUserMove: true,
      annotation: 'In the open centre the knight belongs on f6: it attacks e4 and gets ready to castle.',
      hintTheme: 'Another square for the king\'s knight',
      wrongMoveFeedback: {
        e6: '6...e6 and ...Nge7 are for the closed centre. Here 7.Nb5 heads for the hole on d6 (Stockfish -3).',
        d6: '6...d6 is playable. 6...Nf6 develops and attacks e4.',
        Nxd4: '6...Nxd4 brings White\'s bishop to d4, where it takes over your long diagonal (Stockfish -2.3). Keep the tension and develop.',
      },
    },
    {
      san: 'Bc4',
      isUserMove: false,
      alternatives: {
        f3: [
          { san: 'O-O', isUserMove: true, annotation: 'King first.', hintTheme: 'King first' },
          { san: 'Qd2', isUserMove: false },
          {
            san: 'd5',
            isUserMove: true,
            annotation: 'White spent two moves on f3 and Qd2, and the king is still on e1. Open the centre (Stockfish +0.2).',
            hintTheme: 'White\'s king is still in the centre',
          },
        ],
        Qd2: [
          {
            san: 'Ng4',
            isUserMove: true,
            annotation: 'The knight attacks the bishop that guards d4 (Stockfish 0.0).',
            hintTheme: 'Attack the defender of d4',
            accept: { san: ['O-O'] },
          },
        ],
        Be2: [
          { san: 'O-O', isUserMove: true, annotation: 'King first.', hintTheme: 'King first' },
          { san: 'O-O', isUserMove: false },
          { san: 'd5', isUserMove: true, annotation: 'With the bishop on e2 nothing stops ...d5, and the game is level (Stockfish -0.1).', hintTheme: 'The strike', accept: { san: ['d6', 'a6'] } },
        ],
        Nxc6: [
          { san: 'bxc6', isUserMove: true, annotation: 'Toward the centre, as always.', hintTheme: 'Take toward the centre' },
          { san: 'e5', isUserMove: false },
          {
            san: 'Ng8',
            isUserMove: true,
            annotation: 'It looks odd, but the knight comes back by way of h6 and f5, and the pawn on e5 becomes weak (Stockfish 0.0).',
            hintTheme: 'One step back, then h6 and f5',
            wrongMoveFeedback: {
              Nd5: '8...Nd5 loses a pawn: after the trade on d5 the queen takes the pawn there (Stockfish -0.8 against 0.0).',
              Nh5: '8...Nh5 leaves the knight on the edge, where 9.g4 catches it (Stockfish -2.7).',
            },
          },
        ],
      },
    },
    {
      san: 'O-O',
      isUserMove: true,
      annotation: 'King first. The tactics on e4 and d4 work only when your king is safe.',
      hintTheme: 'King first',
      wrongMoveFeedback: {
        Nxe4: '7...Nxe4 is the right idea one move early: your king is still on e8 (Stockfish -3.7). Castle first.',
        d6: '7...d6 is playable. Castle first: it makes a trick on e4 possible.',
        Ng4: '7...Ng4 looks at e3, but the queen on d1 sees g4 and takes the knight (Stockfish -1). Castle first.',
      },
    },
    {
      san: 'O-O',
      isUserMove: false,
      alternatives: {
        f3: [
          {
            san: 'Qb6',
            isUserMove: true,
            annotation: 'The queen looks at b2 and, behind the knight on d4, at the bishop on e3 (Stockfish +0.1).',
            hintTheme: 'Look at b2 and through d4',
            arrows: [
              { from: 'b6', to: 'e3', color: 'green' },
              { from: 'b6', to: 'b2', color: 'green' },
            ],
            wrongMoveFeedback: {
              d6: '8...d6 is playable (Stockfish -0.5). 8...Qb6 is sharper: f3 has weakened the bishop on e3.',
              d5: '8...d5 is just as good. This lesson plays 8...Qb6, because it sets the trap you will remember.',
            },
          },
          {
            san: 'Bb3',
            isUserMove: false,
            annotation: 'The bishop guards b2. It looks safe.',
            alternatives: {
              Qd2: [
                {
                  san: 'Nxe4',
                  isUserMove: true,
                  annotation: 'The same blow: the knight hits the queen on d2, and the pawn on f3 cannot take it without losing d4 (Stockfish +1.6).',
                  hintTheme: 'A blow on e4',
                },
              ],
            },
          },
          {
            san: 'Nxe4',
            isUserMove: true,
            annotation: 'The blow. If the f-pawn takes, your bishop takes on d4. If the knight takes on c6, your queen takes on e3 with check.',
            hintTheme: 'A blow on e4',
            wrongMoveFeedback: {
              d6: '9...d6 is too quiet (Stockfish -1.9). Look at what happens when your knight leaves f6: the bishop on g7 wakes up.',
            },
          },
          {
            san: 'Nxc6',
            isUserMove: false,
            annotation: 'White attacks your queen.',
            alternatives: {
              fxe4: [
                { san: 'Bxd4', isUserMove: true, annotation: 'You win the piece back. After the trades on d4 you are a pawn up (Stockfish +1.1).', hintTheme: 'Take back on d4' },
              ],
            },
          },
          {
            san: 'Qxe3+',
            isUserMove: true,
            annotation: 'With the knight gone from d4 the line to e3 is open: check, and White\'s position falls apart (Stockfish +8.7).',
            hintTheme: 'The line to e3 is open',
            wrongMoveFeedback: {
              bxc6: '10...bxc6?? lets the bishop on e3 take your queen. Look at what your queen can take.',
              Qxc6: '10...Qxc6 loses your knight on e4. There is a check.',
            },
          },
        ],
        Qd2: [
          {
            san: 'Ng4',
            isUserMove: true,
            annotation: 'The knight attacks the bishop that guards d4 (Stockfish +0.4).',
            hintTheme: 'Attack the defender of d4',
            accept: { san: ['Nxe4', 'Na5'] },
          },
        ],
      },
    },
    {
      san: 'Nxe4',
      isUserMove: true,
      annotation: 'Give the knight for a moment: ...d5 will hit two pieces and win one back.',
      hintTheme: 'A blow on e4',
      wrongMoveFeedback: {
        d6: '8...d6 is as good and quieter. This lesson plays the blow on e4, which trades White\'s centre pawn.',
        d5: 'The right idea in the wrong order. Take on e4 first, then ...d5 hits two pieces.',
      },
    },
    {
      san: 'Nxe4',
      isUserMove: false,
      alternatives: {
        Nxc6: [
          { san: 'bxc6', isUserMove: true, annotation: 'Take the piece that attacks your queen, toward the centre.', hintTheme: 'Take toward the centre' },
          { san: 'Nxe4', isUserMove: false },
          { san: 'd5', isUserMove: true, annotation: 'The pawn hits the knight on e4 and the bishop on c4 (Stockfish 0.0).', hintTheme: 'One pawn, two pieces' },
        ],
        'Bxf7+': [
          { san: 'Rxf7', isUserMove: true, annotation: 'Take with the rook. White takes your knight back, and the game is level.', hintTheme: 'Which piece takes?' },
        ],
      },
    },
    {
      san: 'd5',
      isUserMove: true,
      annotation: 'One pawn, two pieces, as in the quiet lesson: the knight on e4 and the bishop on c4. You win one back (Stockfish 0.0).',
      hintTheme: 'One pawn, two pieces',
      arrows: [
        { from: 'd5', to: 'e4', color: 'green' },
        { from: 'd5', to: 'c4', color: 'green' },
      ],
      wrongMoveFeedback: {
        Na5: '9...Na5 leaves White a knight up (Stockfish -3.6). Look for the pawn move that hits two pieces.',
      },
    },
    {
      san: 'Nxc6',
      isUserMove: false,
      alternatives: {
        Bd3: [
          {
            san: 'Bxd4',
            isUserMove: true,
            annotation: 'White saved the bishop, but three white pieces hang on two squares. Take the knight on d4 first, then the one on e4: you come out a piece ahead (Stockfish +3.3).',
            hintTheme: 'Count attackers and defenders of d4',
            wrongMoveFeedback: {
              dxe4: '10...dxe4 wins the piece back and is level (Stockfish +0.1). There is more: count the attackers of d4 first.',
            },
          },
        ],
      },
    },
    { san: 'bxc6', isUserMove: true, annotation: 'Take back first. The fork is still there.', hintTheme: 'Take toward the centre' },
    { san: 'Bd3', isUserMove: false },
    {
      san: 'dxe4',
      isUserMove: true,
      annotation: 'Level material, an open game, and your bishop on g7 has a long diagonal.',
    },
  ],
  exercises: [
    {
      // hoot65's games of 21 and 22 November 2026: 1.e4 c5 2.Nf3 g6 3.d4 cxd4 4.Qxd4
      id: 'ex-sicilian-queen-on-d4',
      title: 'The Queen Takes on d4',
      prompt: 'You had this position three times in the last year. White will answer your first move with e5. Black to move: play the next two moves for Black.',
      fen: 'rnbqkbnr/pp1ppp1p/6p1/8/3QP3/5N2/PPP2PPP/RNB1KB1R b KQkq - 0 4',
      turn: 'b',
      difficultyRating: 2,
      solutionSan: ['Nf6', 'e5', 'Nc6'],
      explanation: '4...Nf6 closes the diagonal to your rook. After 5.e5 do not move the knight: 5...Nc6 attacks the queen, and if the pawn takes on f6 you take the queen.',
    },
    {
      // 1.e4 c5 2.Nf3 g6 3.d4 cxd4 4.Nxd4 Bg7 5.Nc3 Nc6 6.Be2
      id: 'ex-sicilian-count-d4',
      title: 'Count the Square',
      prompt: 'White has just developed the bishop to e2. Black to move.',
      fen: 'r1bqk1nr/pp1pppbp/2n3p1/8/3NP3/2N5/PPP1BPPP/R1BQK2R b KQkq - 3 6',
      turn: 'b',
      difficultyRating: 1,
      solutionSan: ['Nxd4'],
      explanation: 'Your knight and your bishop attack d4, and only the queen guards it. 6...Nxd4 wins a knight (Stockfish +6.5).',
    },
    {
      // 1.e4 c5 2.Nf3 g6 3.d4 cxd4 4.Nxd4 Bg7 5.Nc3 Nc6 6.Be3 Nf6 7.f3 O-O 8.Bc4: the lesson's f3 line by another move order
      id: 'ex-sicilian-f3-weakness',
      title: 'What f3 Weakens',
      prompt: 'White has played f3 and Bc4. Black to move. Play the next three moves for Black.',
      fen: 'r1bq1rk1/pp1pppbp/2n2np1/8/2BNP3/2N1BP2/PPP3PP/R2QK2R b KQ - 0 8',
      turn: 'b',
      difficultyRating: 4,
      solutionSan: ['Qb6', 'Bb3', 'Nxe4', 'Nxc6', 'Qxe3+'],
      explanation: 'The queen on b6 looks through d4 at the bishop on e3. After ...Nxe4 the white knight on d4 is attacked and also holds that line closed. When it takes on c6, the line opens and your queen takes on e3 with check.',
    },
    {
      // 1.e4 c5 2.Nf3 g6 3.d4 cxd4 4.Qxd4 Nf6 5.e5 Nc6 6.Qc3 Ng4 7.h3 Ngxe5 8.Nxe5
      id: 'ex-sicilian-long-diagonal',
      title: 'Down a Knight for One Move',
      prompt: 'You took on e5, and White took back. Black to move.',
      fen: 'r1bqkb1r/pp1ppp1p/2n3p1/4N3/8/2Q4P/PPP2PP1/RNB1KB1R b KQkq - 0 8',
      turn: 'b',
      difficultyRating: 3,
      solutionSan: ['Bg7'],
      explanation: '8...Bg7 pins the knight on e5 to the queen on c3. You take it next, and you are a pawn up. 8...Nxe5 would lose to 9.Qxe5.',
    },
  ],
});

export const sicilianC3Lesson: CurriculumLesson = buildVerifiedLesson({
  ...SOURCE,
  id: 'lesson-black-sicilian-c3',
  title: 'Sicilian: White Plays c3',
  subtitle: 'What the pawn on c3 takes away from White\'s own knight',
  eco: 'B22',
  startPly: 2,
  description:
    'White plays c3 to take back on d4 with a pawn and keep two pawns in the centre. If you develop quietly, White gets them. The pawn on c3 has a price: the b1 knight cannot use that square. So strike in the centre at once, and when your queen takes back on d5, no knight can chase it. One exception: with a white bishop on c4, prepare the strike with ...e6. You had two games in which White played an early c3 without that bishop, developed quietly in both, and lost both.',
  thematicObjective:
    'Against c3 play ...d5 at once; the queen is safe on d5 while a pawn stands on c3. With a white bishop on c4, first ...e6. Then attack d4 with ...Nc6 and ...Bg4, and trade there: White\'s d-pawn stands alone.',
  keyTacticalMotif: 'A queen on d5 that no knight can attack, and pressure on the d4 pawn',
  planMilestones: [
    { kind: 'castle' },
    { kind: 'pawn_to', square: 'd5', label: 'Strike with ...d5' },
  ],
  moves: [
    { san: 'e4', isUserMove: false },
    { san: 'c5', isUserMove: true },
    {
      san: 'c3',
      isUserMove: false,
      frequency: 1,
      annotation: 'White wants d4 next, and to take back there with the pawn.',
      alternatives: {
        Nf3: [
          { san: 'g6', isUserMove: true, frequency: 1, annotation: 'Your set-up.', hintTheme: 'Your first move' },
          { san: 'c3', isUserMove: false, frequency: 1 },
          {
            san: 'd5',
            isUserMove: true,
            annotation: 'A pawn on c3 means ...d5, whatever came before.',
            hintTheme: 'White played c3',
            wrongMoveFeedback: {
              Bg7: '3...Bg7 was your move on 8 December, and you lost. White gets pawns on d4 and e4 (Stockfish -0.7 against -0.4). Strike first.',
              Nf6: '3...Nf6 is playable, but 4.e5 hits the knight. Strike with 3...d5.',
            },
          },
          {
            san: 'exd5',
            isUserMove: false,
            alternatives: {
              e5: [
                { san: 'Nc6', isUserMove: true, annotation: 'Look at d4 and e5.', hintTheme: 'Attack the centre pawns' },
                { san: 'd4', isUserMove: false },
                { san: 'Bg4', isUserMove: true, annotation: 'The bishop pins a defender of d4 (Stockfish -0.4). Then ...e6 and ...Nge7.', hintTheme: 'Attack a defender of d4', accept: { san: ['cxd4'] } },
              ],
            },
          },
          { san: 'Qxd5', isUserMove: true, annotation: 'The pawn on c3 keeps the knight away from your queen.' },
          { san: 'd4', isUserMove: false },
          {
            san: 'Bg7',
            isUserMove: true,
            annotation: 'The bishop adds pressure on d4, together with the queen and the c5 pawn (Stockfish -0.4).',
            hintTheme: 'More pressure on d4',
            accept: { san: ['cxd4'] },
          },
        ],
        d4: [
          { san: 'cxd4', isUserMove: true, annotation: 'White opens the centre: trade.', hintTheme: 'White opens the centre' },
          { san: 'c3', isUserMove: false, annotation: 'White offers a pawn.' },
          {
            san: 'd5',
            isUserMove: true,
            annotation: 'The same answer to c3. It also stops White\'s quick development.',
            hintTheme: 'White played c3',
            wrongMoveFeedback: {
              dxc3: '3...dxc3 wins a pawn and is good too (Stockfish even puts it a little higher), but White develops quickly for it. This plan answers every early c3 with ...d5.',
            },
          },
          {
            san: 'exd5',
            isUserMove: false,
            alternatives: {
              e5: [
                {
                  san: 'dxc3',
                  isUserMove: true,
                  annotation: 'White did not take on d5, so your centre stands. Now the pawn on c3 is free (Stockfish +0.6).',
                  hintTheme: 'A free pawn',
                  wrongMoveFeedback: { Nc6: '4...Nc6 is playable, but the pawn on c3 is free now (Stockfish -0.1 against +0.6).' },
                },
              ],
              cxd4: [
                { san: 'dxe4', isUserMove: true, annotation: 'White left the e-pawn, so take it (Stockfish +0.5).', hintTheme: 'A pawn left alone' },
              ],
            },
          },
          { san: 'Qxd5', isUserMove: true, annotation: 'Take back in the middle.' },
          { san: 'cxd4', isUserMove: false, annotation: 'Now the pawn has left c3, and the knight can go there.' },
          { san: 'Nc6', isUserMove: true, annotation: 'Attack d4 a second time (Stockfish -0.3).', hintTheme: 'More pressure on d4', wrongMoveFeedback: { e5: '5...e5 is as good. This lesson attacks d4 with the knight first.' } },
          {
            san: 'Nf3',
            isUserMove: false,
            alternatives: {
              Nc3: [
                {
                  san: 'Qxd4',
                  isUserMove: true,
                  annotation: 'Your queen is attacked, but look at what it can take: only the white queen guards d4, and your knight guards it for you. A pawn up (Stockfish +0.4).',
                  hintTheme: 'Count attackers and defenders of d4',
                  wrongMoveFeedback: {
                    Qd8: '6...Qd8 lets 7.d5 chase your knight (Stockfish -2.2). First look at what your queen can take.',
                    Qa5: '6...Qa5 lets 7.d5 chase your knight (Stockfish -2.1). First look at what your queen can take.',
                  },
                },
              ],
            },
          },
          { san: 'Bg4', isUserMove: true, annotation: 'The bishop pins the knight that guards d4.', hintTheme: 'Attack a defender of d4', wrongMoveFeedback: { e5: '6...e5 is as good. This lesson pins the defender of d4 first.' } },
          { san: 'Be2', isUserMove: false },
          {
            san: 'e6',
            isUserMove: true,
            annotation: 'The bishop is already outside, so ...e6 shuts nothing in. This is the same position as in the main line with 2.c3 (Stockfish -0.2).',
            hintTheme: 'Guard d5, let the f8 bishop out',
          },
        ],
        Bc4: [
          { san: 'g6', isUserMove: true, frequency: 2, annotation: 'Your set-up.', hintTheme: 'Your first move' },
          { san: 'Nf3', isUserMove: false },
          { san: 'Bg7', isUserMove: true },
          { san: 'c3', isUserMove: false, frequency: 2 },
          {
            san: 'e6',
            isUserMove: true,
            annotation: 'The exception: the bishop on c4 covers d5, so prepare the strike. You won both games in which you played this.',
            hintTheme: 'Who covers d5?',
            wrongMoveFeedback: {
              d5: '4...d5 is too early here: the bishop on c4 covers d5 (Stockfish -0.7 against -0.2). Prepare it with 4...e6.',
              Nf6: '4...Nf6 lets 5.e5 chase the knight (Stockfish -0.8). Prepare ...d5 with 4...e6.',
            },
          },
          { san: 'd4', isUserMove: false },
          { san: 'cxd4', isUserMove: true, annotation: 'Trade first, so that White cannot take on c5.', hintTheme: 'Trade before you strike' },
          { san: 'cxd4', isUserMove: false },
          { san: 'd5', isUserMove: true, annotation: 'The strike, with a gain of time on the bishop.', hintTheme: 'The strike' },
          { san: 'exd5', isUserMove: false },
          { san: 'exd5', isUserMove: true, annotation: 'The pawn takes back and hits the bishop again.' },
          { san: 'Bb5+', isUserMove: false },
          { san: 'Bd7', isUserMove: true, annotation: 'Offer a trade. The game is level (Stockfish 0.0); ...Ne7, ...O-O and ...Nc6 come next.', hintTheme: 'Meet the check by developing', accept: { san: ['Nc6'] } },
        ],
      },
    },
    {
      san: 'd5',
      isUserMove: true,
      annotation: 'Strike before White gets two pawns in the centre.',
      hintTheme: 'What can White\'s b1 knight no longer do?',
      wrongMoveFeedback: {
        g6: '2...g6 was your move on 20 November, and you lost. White gets pawns on d4 and e4 (Stockfish -0.5 against -0.2). Against c3, strike first.',
        Nf6: '2...Nf6 is just as good. This lesson plays 2...d5, because one answer then works against every early c3.',
        e6: '2...e6 prepares the strike and is playable. You do not need to prepare it: no bishop stands on c4.',
        Nc6: '2...Nc6 is playable. Strike at once: no bishop stands on c4.',
        d6: '2...d6 lets White build pawns on d4 and e4. Strike first.',
      },
    },
    {
      san: 'exd5',
      isUserMove: false,
      alternatives: {
        e5: [
          { san: 'Nc6', isUserMove: true, annotation: 'Look at d4 and e5 (Stockfish 0.0).', hintTheme: 'Attack the centre pawns' },
          { san: 'd4', isUserMove: false },
          {
            san: 'Bf5',
            isUserMove: true,
            annotation: 'The bishop comes out before ...e6 closes the door, as in your lines against 1.d4 (Stockfish +0.1).',
            hintTheme: 'Bishop out before ...e6',
            wrongMoveFeedback: {
              e6: '4...e6 is playable, but it shuts in the c8 bishop. Bring it out first.',
              Bg4: '4...Bg4?? loses the bishop: White\'s e-pawn has left e2, so the queen on d1 sees g4 and takes it (Stockfish -7). 4...Bf5 is safe.',
            },
          },
          {
            san: 'Nf3',
            isUserMove: false,
            alternatives: {
              Bd3: [
                { san: 'Bxd3', isUserMove: true, annotation: 'Trade: White\'s good bishop is gone, and yours was the one ...e6 would shut in (Stockfish +0.1).', hintTheme: 'Trade the bishop ...e6 would shut in' },
              ],
            },
          },
          { san: 'e6', isUserMove: true, annotation: 'Now the pawn chain is solid and the bishop stands outside it (Stockfish 0.0).', hintTheme: 'Now close the chain' },
        ],
        d4: [
          { san: 'dxe4', isUserMove: true, annotation: 'White left the e-pawn alone, so take it (Stockfish +0.6).', hintTheme: 'A pawn left alone' },
          { san: 'dxc5', isUserMove: false },
          { san: 'Qxd1+', isUserMove: true, annotation: 'White loses the right to castle, and your pawn on e4 stays (Stockfish +0.7).', hintTheme: 'Who loses castling?' },
        ],
      },
    },
    {
      san: 'Qxd5',
      isUserMove: true,
      annotation: 'Normally Nc3 would chase the queen and gain time. Here a white pawn stands on c3, so the queen is safe.',
      hintTheme: 'What usually chases a queen on d5?',
      highlights: [{ square: 'c3', color: 'yellow' }],
      wrongMoveFeedback: {
        Nf6: '3...Nf6 gives a pawn for quick development. You do not need to: the queen is safe on d5.',
      },
    },
    {
      san: 'd4',
      isUserMove: false,
      alternatives: {
        Nf3: [
          { san: 'Nc6', isUserMove: true, annotation: 'Develop and look at d4. 5.d4 Bg4 is the main line.', hintTheme: 'More pressure on d4', accept: { san: ['Bg4', 'Nf6', 'e6'] } },
        ],
      },
    },
    {
      san: 'Nc6',
      isUserMove: true,
      annotation: 'The third attacker of d4, after the pawn and the queen.',
      hintTheme: 'More pressure on d4',
      wrongMoveFeedback: {
        cxd4: '4...cxd4 is as good, and after 5.cxd4 Nc6 6.Nf3 Bg4 you reach the same position. This lesson develops first, so that your queen stays safe on d5 for longer.',
        Nf6: '4...Nf6 is as good. This lesson attacks d4 first.',
        e6: '4...e6 is as good, but it shuts in the c8 bishop. That bishop is needed on g4.',
      },
    },
    {
      san: 'Nf3',
      isUserMove: false,
      alternatives: {
        dxc5: [
          { san: 'Qxd1+', isUserMove: true, annotation: 'White\'s king takes back and cannot castle, and the pawn on c5 is weak (Stockfish -0.1).', hintTheme: 'Who loses castling?', accept: { san: ['Nf6'] } },
        ],
        Be3: [
          { san: 'cxd4', isUserMove: true, annotation: 'With the bishop on e3, trade now.', hintTheme: 'Look at the bishop on e3' },
          { san: 'cxd4', isUserMove: false },
          { san: 'e5', isUserMove: true, annotation: 'The point: the d4 pawn is attacked again, and your f8 bishop comes out to b4 (Stockfish +0.1).', hintTheme: 'Attack d4 again', accept: { san: ['e6'] } },
        ],
      },
    },
    {
      san: 'Bg4',
      isUserMove: true,
      annotation: 'The bishop pins the knight that guards d4. Everything you have looks at that pawn.',
      hintTheme: 'Attack a defender of d4',
      arrows: [
        { from: 'd5', to: 'd4', color: 'green' },
        { from: 'c6', to: 'd4', color: 'green' },
        { from: 'g4', to: 'f3', color: 'green' },
      ],
      wrongMoveFeedback: {
        Nf6: '5...Nf6 is as good. This lesson brings the bishop out first, before ...e6 shuts it in.',
        e6: '5...e6 is playable, but it shuts in the c8 bishop. Bring it out first.',
        cxd4: '5...cxd4 is as good, and after 6.cxd4 Bg4 you reach the same position.',
      },
    },
    {
      san: 'Be2',
      isUserMove: false,
      alternatives: {
        dxc5: [
          { san: 'Qxd1+', isUserMove: true, annotation: 'White\'s king takes back and cannot castle, and ...e6 will attack the pawn on c5 (Stockfish -0.2).', hintTheme: 'Who loses castling?' },
        ],
      },
    },
    {
      san: 'cxd4',
      isUserMove: true,
      annotation: 'Now trade. If the pawn takes back, White\'s d-pawn stands alone and needs guarding for the rest of the game.',
      hintTheme: 'Leave White\'s d-pawn alone',
      wrongMoveFeedback: {
        e6: '6...e6 is playable, but after 7.h3 Bh5 8.c4 the pawn hits your queen (Stockfish -0.6 against -0.2). Trade first: then White\'s c-pawn is gone.',
      },
    },
    {
      san: 'cxd4',
      isUserMove: false,
      alternatives: {
        Nxd4: [
          {
            san: 'Bxe2',
            isUserMove: true,
            annotation: 'On f3 the knight stood in the way of two of your pieces: the bishop now takes on e2, and the queen looks at g2 (Stockfish +2.2).',
            hintTheme: 'What did the knight on f3 block?',
            wrongMoveFeedback: {
              Nxd4: '7...Nxd4 is level. The knight on f3 stood in the way of two of your pieces. Which lines are open now?',
              Bd7: '7...Bd7 steps back when you could win a pawn. Which lines did the knight open when it left f3?',
            },
          },
          { san: 'Qxe2', isUserMove: false },
          {
            san: 'Qxg2',
            isUserMove: true,
            annotation: 'A pawn up, and the rook on h1 is attacked too.',
            hintTheme: 'The long diagonal from d5',
            wrongMoveFeedback: { Nxd4: '8...Nxd4 is good (Stockfish +1.3). Taking on g2 first is better: the pawn falls and the rook on h1 is attacked.' },
          },
        ],
      },
    },
    {
      san: 'e6',
      isUserMove: true,
      annotation: 'The bishop is outside, so ...e6 shuts nothing in. It guards d5 and lets the f8 bishop out.',
      hintTheme: 'The bishop is already out',
      wrongMoveFeedback: {
        Nf6: '7...Nf6 is as good. This lesson guards d5 first.',
        Bxf3: '7...Bxf3 gives up the pin, and White\'s bishop takes back with a hit on your queen (Stockfish -2).',
      },
    },
    {
      san: 'Nc3',
      isUserMove: false,
      alternatives: {
        'O-O': [
          { san: 'Nf6', isUserMove: true, annotation: 'Develop, and get ready to castle (Stockfish -0.2).', hintTheme: 'Get ready to castle' },
        ],
        h3: [
          { san: 'Bh5', isUserMove: true, annotation: 'Keep the pin.', hintTheme: 'Keep the pin', accept: { san: ['Bxf3'] } },
        ],
      },
    },
    {
      san: 'Qa5',
      isUserMove: true,
      annotation: 'The pawn has left c3, so the knight can hit your queen now. Step aside to a5: the queen stays active, and ...Bb4 can attack the knight next.',
      hintTheme: 'The pawn has left c3',
      wrongMoveFeedback: {
        Bb4: '8...Bb4 pins the knight and is as good. This lesson moves the queen first.',
        Qd7: '8...Qd7 is as good. This lesson puts the queen on a5, where ...Bb4 can follow.',
        Qd8: '8...Qd8 is playable, but the queen does nothing there (Stockfish -0.6 against -0.3).',
        Qd6: '8...Qd6 is playable, but a white knight on b5 can hit the queen again.',
      },
    },
    { san: 'O-O', isUserMove: false },
    {
      san: 'Nf6',
      isUserMove: true,
      annotation: 'Develop. One more move and you castle.',
      hintTheme: 'Get ready to castle',
      wrongMoveFeedback: {
        Bb4: '9...Bb4 is as good. This lesson brings the knight out first.',
      },
    },
    { san: 'h3', isUserMove: false },
    {
      san: 'Bh5',
      isUserMove: true,
      annotation: 'Keep the pin. ...Be7 and castling come next. The game is level, and the lone pawn on d4 needs guarding (Stockfish -0.2).',
      hintTheme: 'Keep the pin',
      accept: { san: ['Bxf3'] },
    },
  ],
  exercises: [
    {
      // hoot65's game of 8 December 2026: 1.e4 c5 2.Nf3 g6 3.c3, and 3...Bg7 4.d4 gave White the centre
      id: 'ex-sicilian-c3-strike',
      title: 'White Prepares d4',
      prompt: 'From your game of 8 December. White has just played c3. Black to move.',
      fen: 'rnbqkbnr/pp1ppp1p/6p1/2p5/4P3/2P2N2/PP1P1PPP/RNBQKB1R b KQkq - 0 3',
      turn: 'b',
      difficultyRating: 1,
      solutionSan: ['d5'],
      explanation: 'Strike before White has two pawns in the centre. If White takes, your queen takes back, and the pawn on c3 keeps the knight from chasing it.',
    },
    {
      // 1.e4 c5 2.d4 cxd4 3.c3 d5 4.exd5 Qxd5 5.cxd4 Nc6 6.Nc3 Qxd4 7.Be3
      id: 'ex-sicilian-c3-queen-home',
      title: 'The Queen Has Eaten',
      prompt: 'Your queen has taken the pawn on d4, and White attacks it with the bishop. Black to move.',
      fen: 'r1b1kbnr/pp2pppp/2n5/8/3q4/2N1B3/PP3PPP/R2QKBNR b KQkq - 1 7',
      turn: 'b',
      difficultyRating: 2,
      solutionSan: ['Qxd1+'],
      explanation: 'A pawn up, trade queens: 7...Qxd1+ (Stockfish +0.5). Any queen retreat gives White time to develop with your king still in the centre.',
    },
    {
      // hoot65's game of 7 December 2026: 1.e4 c5 2.Bc4 g6 3.Nf3 Bg7 4.c3 e6 5.O-O Ne7 6.d4 O-O 7.Bg5 h6 8.Bh4 g5 9.Bg3 cxd4 10.cxd4 d5 11.Bd3
      id: 'ex-sicilian-c3-two-bishops',
      title: 'Two Bishops in a Row',
      prompt: 'From your game of 7 December. White\'s bishop has just stepped back to d3. Black to move. Play the next two moves for Black.',
      fen: 'rnbq1rk1/pp2npb1/4p2p/3p2p1/3PP3/3B1NB1/PP3PPP/RN1Q1RK1 b - - 1 11',
      turn: 'b',
      difficultyRating: 4,
      solutionSan: ['dxe4', 'Bxe4', 'f5'],
      explanation: 'The pawn on f5 hits the bishop on e4, and ...f4 will then trap the bishop on g3 (Stockfish +4). In the game you played 11...Nbc6, which is level.',
    },
  ],
});

/** The Sicilian in the order to learn it: what the opponents play most first. */
export const sicilianPlanLessons: CurriculumLesson[] = [sicilianQuietLesson, sicilianOpenLesson, sicilianC3Lesson];
