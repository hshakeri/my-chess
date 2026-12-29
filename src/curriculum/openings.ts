import { CurriculumLesson } from '../types/curriculum';
import { buildVerifiedLesson } from './builder';
import { frenchChainLesson } from './frenchChain';
import { italianPlanLessons } from './italianPlan';

/**
 * Opening Lessons: Scotch Gambit & Italian Attack, Evans Gambit, and Adams Attack
 * Sources: TacticsInJuniorOpenings.pdf (Dave), Chess-Openings.pdf (Schiller & Watson), 7500.pdf (Amanov & Kavutskiy)
 */

export const scotchGambitBreakthrough: CurriculumLesson = buildVerifiedLesson({
  id: 'lesson-scotch-gambit-breakthrough',
  title: 'The Scotch Gambit: Punishing Early Passivity',
  subtitle: 'Punish Black\'s slow play with a rapid central sacrifice and double attack on f7',
  category: 'opening',
  sourceBook: 'Tactics in Junior Openings',
  author: 'Dave',
  publicationYear: 2009,
  pagesRef: 'Scotch Gambit chapter',
  eco: 'C44',
  targetColor: 'white',
  targetRatingBand: 'beginner',
  // hoot65 plays 3.Bc4 in every Italian game; the 3.d4 move order has never occurred.
  relevance: 'outside-repertoire',
  description:
    'The Scotch Gambit (1.e4 e5 2.Nf3 Nc6 3.d4 exd4 4.Bc4) is a sharp answer to 1...e5. White sacrifices a pawn to seize the center, open diagonal lines toward Black’s vulnerable f7 square, and punish pawn grabbing.',
  thematicObjective: 'Rip open the center, exploit the weak f7 square, and coordinate Queen and Bishop before Black can castle.',
  keyTacticalMotif: 'f7 weakness, rapid development, double attack with Qd5',
  moves: [
    {
      san: 'e4',
      annotation: 'Seize the center and open diagonals for the Queen and light-squared Bishop.',
      hintPiece: 'King Pawn',
      hintSquare: 'e4',
      hintTheme: 'Occupy the center',
    },
    {
      san: 'e5',
      annotation: 'Black mirrors White, establishing an equal share of the center.',
    },
    {
      san: 'Nf3',
      annotation: 'Develop the knight with tempo, putting immediate pressure on Black\'s e5 pawn.',
      hintPiece: 'King Knight',
      hintSquare: 'f3',
      hintTheme: 'Develop with threat',
    },
    {
      san: 'Nc6',
      annotation: 'Black defends the e5 pawn naturally with knight development.',
    },
    {
      san: 'd4',
      annotation: 'The Scotch strike! White challenges Black\'s central pawn directly on move 3.',
      hintPiece: 'Queen Pawn',
      hintSquare: 'd4',
      hintTheme: 'Open the center',
    },
    {
      san: 'exd4',
      annotation: 'Black captures, relinquishing the central stronghold.',
    },
    {
      san: 'Bc4',
      annotation: 'The Scotch Gambit! Instead of recapturing immediately on d4, White develops the bishop with an eye trained on the tender f7 square.',
      hintPiece: 'Light-squared Bishop',
      hintSquare: 'c4',
      hintTheme: 'Aim at f7',
    },
    {
      san: 'Be7',
      annotation: 'A passive developing move. Club players more often answer 4...Nf6 or 4...Bc5; this line shows what happens when Black neglects the center.',
    },
    {
      san: 'c3',
      annotation: 'Offer a second pawn to open lines for White’s queen and queen’s knight.',
      hintPiece: 'c-Pawn',
      hintSquare: 'c3',
      hintTheme: 'Gambit for tempo',
    },
    {
      san: 'dxc3',
      annotation: 'Black takes a second pawn.',
    },
    {
      san: 'Qd5',
      annotation: '6.Qd5, backed by the c4 bishop, threatens Qxf7#.',
      hintPiece: 'White Queen',
      hintSquare: 'd5',
      hintTheme: 'Mate threat on f7',
      arrows: [{ from: 'd5', to: 'f7', color: 'red' }, { from: 'c4', to: 'f7', color: 'red' }],
      // Stockfish 19 at depth 22: 6.Nxc3 +1.13, 6.Qd5 +0.41; the lesson drills the mate threat
      wrongMoveFeedback: {
        Nxc3: "6.Nxc3 is Stockfish's choice and a good move: for the pawn, White has three pieces out to Black's two and the better game. This lesson plays 6.Qd5 instead, which threatens mate at once; play it here.",
      },
    },
    {
      san: 'Nh6',
      annotation: 'Black\'s most stubborn defence of f7. 6...Ne5 and 6...d6 also stop the mate but lose material.',
    },
    {
      san: 'Bxh6',
      annotation: 'Eliminate the defender of f7. Now mate on f7 is threatened again!',
      hintPiece: 'Dark-squared Bishop',
      hintSquare: 'h6',
      hintTheme: 'Remove the guard',
      arrows: [{ from: 'h6', to: 'f7', color: 'red' }],
    },
    {
      san: 'O-O',
      annotation: 'Black castles; now the f8 rook defends f7 as well.',
    },
    {
      san: 'Bxg7',
      annotation: 'Take the g7 pawn in front of Black’s king.',
      hintPiece: 'Dark-squared Bishop',
      hintSquare: 'g7',
      hintTheme: 'Take a pawn from the king’s cover',
    },
    {
      san: 'Kxg7',
      annotation: 'Black recaptures.',
    },
    {
      san: 'Nxc3',
      annotation: '9.Nxc3 restores material balance, and Black’s king has lost the g7 pawn that sheltered it.',
      hintPiece: 'Queen Knight',
      hintSquare: 'c3',
      hintTheme: 'Win back the second pawn',
    },
  ],
  exercises: [
    {
      id: 'ex-scotch-1',
      title: 'Find White\'s Threat Against f7',
      fen: 'r1bqk1nr/ppppbppp/2n5/8/2B1P3/2p2N2/PP3PPP/RNBQK2R w KQkq - 0 6',
      turn: 'w',
      difficultyRating: 2,
      prompt: 'White to play. Black just played 5...dxc3, taking a second pawn. Find the queen move into the centre that threatens mate in one.',
      solutionSan: ['Qd5', 'Nh6', 'Bxh6'],
      explanation: '6.Qd5! threatens Qxf7#, the c4 bishop backing the queen (6.Qb3 threatens the same mate). Against the best defence Stockfish prefers 6.Nxc3, but here 6...Nh6 is the only move that holds, and Maia expects about four in ten players at your level to miss it. After 6...Nh6, White removes the defender with 7.Bxh6!',
      sourceGame: {
        white: 'Sanchez Jimenez',
        black: 'Tofe Mata',
        year: 2004,
        eco: 'C44',
      },
    },
  ],
  mistakesAndTraps: [
    {
      plyIndex: 10,
      attemptedSan: 'bxc3',
      isTrap: false,
      severity: 'inaccuracy',
      explanatoryFeedback: 'Recapturing quietly with 6.bxc3 is playable, but it misses 6.Qd5!, which threatens Qxf7# and forces Black into an awkward defence.',
      refutationSanList: [],
      punishmentSummary: 'After 6.bxc3 White is still a pawn down, while 6.Qd5 Nh6 7.Bxh6 O-O 8.Bxg7 Kxg7 9.Nxc3 wins both pawns back.',
    },
  ],
});

export const evansGambitDestruction: CurriculumLesson = buildVerifiedLesson({
  id: 'lesson-evans-gambit-destruction',
  title: 'The Evans Gambit: Rapid Wing Sacrifice',
  subtitle: 'A pawn sacrifice for a quick pawn centre and early castling',
  category: 'opening',
  sourceBook: 'Tactics in Junior Openings',
  author: 'Dave',
  publicationYear: 2009,
  pagesRef: 'Evans Gambit chapter',
  eco: 'C51',
  targetColor: 'white',
  targetRatingBand: 'intermediate',
  // hoot65's best-scoring White line (9 points in 12 games with 4.b4 in the last year).
  relevance: 'core',
  description:
    'Captain William Evans introduced 4.b4! in the 1820s. By deflecting Black’s bishop from c5, White gains crucial tempi with c3 and d4, seizing the center and keeping Black’s king trapped in the middle.',
  thematicObjective: 'Build an ideal pawn center (c3+d4), gain development tempi, and pin or open the e-file.',
  keyTacticalMotif: 'Wing pawn sacrifice for rapid central dominance and king hunt',
  // `frequency` is the number of hoot65's games of the last year (tests/fixtures/year-openings.json) that
  // reached the position after the reply, by any move order. A reply without a count was not observed
  // and weighs 1. The counts in the 3...d6 and 3...f5 texts come from the archive
  // (src/data/seed_hoot65_games.json, 150 games as White).
  moves: [
    { san: 'e4', isUserMove: true },
    { san: 'e5', isUserMove: false },
    { san: 'Nf3', isUserMove: true },
    { san: 'Nc6', isUserMove: false },
    { san: 'Bc4', isUserMove: true },
    {
      san: 'Bc5',
      isUserMove: false,
      // After 3.Bc4: ...Nf6 31, ...h6 26, ...Bc5 20, ...Nd4 7, ...d6 5, ...f5 3.
      frequency: 20,
      annotation: 'The Giuoco Piano move. Black develops the bishop to its most active square, and the Evans Gambit is on.',
      alternatives: {
        Nf6: [
          {
            san: 'd4',
            isUserMove: true,
            frequency: 31,
            annotation: 'Your move against the Two Knights in 26 of 31 games: open the centre at once. The Two Knights lesson goes on from here.',
            hintTheme: 'Strike in the centre',
            wrongMoveFeedback: {
              d3: '4.d3 is sound and quiet. This repertoire keeps your 4.d4, so that the plan is the same as against 3...h6.',
              'O-O': '4.O-O, your move in 5 of these 31 games, lets Black take on e4. 4.d4 opens the centre first.',
              Ng5: '4.Ng5 hits f7, but 4...d5 5.exd5 Na5 6.Bb5+ c6 7.dxc6 bxc6 8.Be2 gives Black active play for the pawn and is a lot to remember. This repertoire keeps your 4.d4.',
            },
          },
          { san: 'exd4', isUserMove: false, frequency: 18 },
          {
            san: 'O-O',
            isUserMove: true,
            annotation: 'Castle before taking back: the rook is ready for the e-file, and e5 comes next.',
            hintTheme: 'King to safety, rook to the centre',
          },
        ],
        Nd4: [
          {
            san: 'Nxd4',
            isUserMove: true,
            frequency: 7,
            annotation:
              'The Blackburne-Shilling knight. Take it: 4.Nxd4 exd4 leaves Black with an isolated pawn on d4 and nothing developed. Castle next; c3 goes after that pawn.',
            hintTheme: 'Remove the knight before it causes trouble',
            wrongMoveFeedback: {
              Nxe5: '4.Nxe5? is what the knight move invites: 4...Qg5 attacks the knight on e5 and the pawn on g2 at once. 5.Nxf7 Qxg2 6.Rf1 Qxe4+ 7.Be2 Nf3# is mate, and 5.Bxf7+ Ke7 6.O-O Qxe5 7.Bxg8 Rxg8 leaves Black a piece for two pawns.',
              c3: '4.c3 is also fine (4...Nxf3+ 5.Qxf3), but this lesson keeps the structure simple with 4.Nxd4.',
            },
          },
          { san: 'exd4', isUserMove: false, frequency: 4, annotation: 'Black recaptures. The pawn on d4 is isolated and, for the moment, defended by nothing.' },
          {
            san: 'O-O',
            isUserMove: true,
            annotation: 'Castle first. The king is safe before any line opens, and c3 against the d4 pawn, which nothing defends, can come next.',
            hintTheme: 'King safe first, then the d4 pawn',
            wrongMoveFeedback: {
              Qf3: '5.Qf3 was your move in all four games of the last year that reached this position, and all four were lost. It threatens Qxf7#, but a single defensive move stops that (...Qe7 and ...f6 were the replies in your games), and then the queen is out early with no target left. Castle instead; c3 against the d4 pawn comes next.',
              c3: '5.c3 is good too: it attacks the d4 pawn at once. Castling first is a little stronger, and c3 can follow.',
            },
          },
          {
            san: 'Bc5',
            isUserMove: false,
            annotation: 'The bishop comes out, but on c5 nothing defends it.',
            alternatives: {
              d6: [
                {
                  san: 'c3',
                  isUserMove: true,
                  annotation: 'Now c3: the king is safe, and the pawn attacks d4, which nothing defends.',
                  hintTheme: 'Attack the undefended pawn',
                },
              ],
              Nf6: [
                {
                  san: 'Re1',
                  isUserMove: true,
                  annotation: 'The knight hits e4, which nothing defends, so the rook guards it; c3 against the d4 pawn comes next.',
                  hintTheme: 'Guard e4 first',
                },
              ],
            },
          },
          {
            san: 'Bxf7+',
            isUserMove: true,
            annotation: 'Give up the bishop for the f7 pawn. The king must take it or step aside, and nothing defends the bishop on c5.',
            hintTheme: 'Check first: the c5 bishop has no defender',
            wrongMoveFeedback: {
              c3: '6.c3 is natural, but look at the c5 bishop first: nothing defends it. 6.Bxf7+ Kxf7 7.Qh5+ checks the king and attacks the bishop at the same time.',
            },
          },
          {
            san: 'Kxf7',
            isUserMove: false,
            annotation: 'The king takes the bishop.',
            alternatives: {
              Kf8: [
                {
                  san: 'Bb3',
                  isUserMove: true,
                  annotation: 'The bishop goes back. White is a pawn up, and the black king can no longer castle.',
                },
              ],
            },
          },
          {
            san: 'Qh5+',
            isUserMove: true,
            annotation: 'Check from h5, and along the fifth rank the queen also attacks the c5 bishop.',
            hintTheme: 'A check that attacks something else',
          },
          {
            san: 'g6',
            isUserMove: false,
            alternatives: {
              Kf8: [
                {
                  san: 'Qxc5+',
                  isUserMove: true,
                  annotation: 'The bishop falls with check. White is a pawn up, and the black king can no longer castle.',
                },
              ],
            },
          },
          {
            san: 'Qxc5',
            isUserMove: true,
            annotation: 'The bishop is back: White is a pawn up, the black king can no longer castle, and the queen attacks the d4 pawn.',
          },
        ],
        h6: [
          {
            san: 'O-O',
            isUserMove: true,
            frequency: 26,
            annotation: 'You castle here every time, and it is right. The lesson against 3...h6 goes on from here.',
            hintTheme: 'King first, rook near the e-file',
            wrongMoveFeedback: {
              d4: '4.d4 is just as good (Stockfish +0.6 against +0.4). This repertoire castles first, as you always do.',
            },
          },
          { san: 'Nf6', isUserMove: false, frequency: 22 },
          { san: 'd4', isUserMove: true, annotation: 'Open the centre while Black\'s king is still in it.', hintTheme: 'Strike in the centre' },
          { san: 'exd4', isUserMove: false, frequency: 12 },
          { san: 'e5', isUserMove: true, annotation: 'Hit the knight: castle, d4, e5 is the plan you share between 3...h6, 3...Nf6 and 2...d6.', hintTheme: 'Gain time on the knight' },
        ],
        // Stockfish 19 at depth 20-22: 4.O-O +0.37 (4.d4 +0.39, 4.c3 +0.43); after 4...Bg4, 5.h3 +0.53 and
        // 5.Re1 +0.16, after which 5...Nd4 leaves 6.Be2 (+0.20) as the only move that holds
        d6: [
          {
            san: 'O-O',
            isUserMove: true,
            frequency: 5,
            annotation: '3...d6 blocks the f8 bishop\'s diagonal: it can only come out to e7. Castle, as you did in three of your four games with 3...d6.',
            wrongMoveFeedback: {
              d4: '4.d4 is as good (Stockfish rates it about the same). This lesson castles first, as you do.',
              c3: '4.c3 is as good (Stockfish rates it about the same). This lesson castles first, as you do.',
            },
          },
          {
            san: 'Bg4',
            isUserMove: false,
            // After 4.O-O: ...Bg4 4 (two by another move order), ...Be6 1.
            frequency: 4,
            annotation: 'The bishop pins the f3 knight to your queen. Nothing defends it on g4.',
            alternatives: {
              Be6: [
                {
                  san: 'Bxe6',
                  isUserMove: true,
                  frequency: 1,
                  annotation: 'Trade the bishops, as in your game: after ...fxe6 Black has two pawns on the e-file.',
                },
                { san: 'fxe6', isUserMove: false, frequency: 1 },
                {
                  san: 'd4',
                  isUserMove: true,
                  annotation: 'Open the centre: Black has only the c6 knight out, and the king is still on e8.',
                  accept: { san: ['c3'] },
                },
              ],
            },
          },
          {
            san: 'h3',
            isUserMove: true,
            annotation: 'Ask the bishop at once: it takes on f3, keeps the pin from h5, or goes back.',
            hintTheme: 'Ask the pinning bishop',
            wrongMoveFeedback: {
              Re1: '5.Re1?! was your move in both of these games, and you lost both. After 5...Nd4 the knight and the bishop both hit f3, and only 6.Be2 holds: 6.Re3? Bxf3 7.Rxf3 Nxf3+ loses the exchange, and 6.c3? Nxf3+ 7.gxf3 Bh3 breaks open your king. Ask the bishop first.',
            },
          },
          {
            san: 'Bh5',
            isUserMove: false,
            annotation: 'The bishop keeps the pin.',
            alternatives: {
              Bxf3: [
                {
                  san: 'Qxf3',
                  isUserMove: true,
                  frequency: 1,
                  annotation: 'Take back with the queen: with the c4 bishop it threatens Qxf7#, and you keep the two bishops.',
                },
              ],
            },
          },
          {
            san: 'c3',
            isUserMove: true,
            annotation: 'Prepare d4, with the c3 pawn to support it. Stockfish rates 6.Nc3 about the same.',
            accept: { san: ['Nc3'] },
          },
        ],
        // Stockfish 19 at depth 20-22: 4.d4 +1.47, 4.d3 +1.11, 4.exf5 -0.07 (after 4...e4 only 5.Nd4, -0.07;
        // 5.Ng1 -0.52, 5.Qe2 -1.52), 4.Nc3?? -2.18, 4.O-O?? -2.68; after 4.d3 Nf6, 5.O-O +1.32 (5.Nc3 +0.31);
        // after 4.d3 fxe4, 5.dxe4 +1.90 (5.Ng5? -2.19)
        f5: [
          {
            san: 'd3',
            isUserMove: true,
            frequency: 3,
            annotation:
              '3...f5 hits the e4 pawn, which nothing defends: hold it with a pawn. The c4 bishop keeps the diagonal that ...f5 opened to g8.',
            hintTheme: 'Hold the attacked pawn',
            wrongMoveFeedback: {
              exf5: '4.exf5, your move in all three of these games, gives the advantage away: after 4...e4, which hits the f3 knight, only 5.Nd4 keeps the balance, and your 5.Qe2 and 5.Ng1 both lost. 4.d3 keeps e4 and White clearly better (Stockfish +1.1 against 0.0).',
              d4: '4.d4 is even stronger (Stockfish +1.5), but sharper. This lesson holds e4 with 4.d3 (+1.1).',
              'O-O': '4.O-O?? fxe4 hits the f3 knight, and every way out costs: 5.Ng5 Qxg5 and 5.Nxe5? Nxe5 lose the knight, and after 5.Ne1 d5 Black\'s pawns take the centre (Stockfish -2.6 or worse).',
              Nc3: '4.Nc3?? fxe4 hits the f3 knight, as after 4.O-O (Stockfish -2.2). Hold e4 first with 4.d3.',
            },
          },
          {
            san: 'Nf6',
            isUserMove: false,
            annotation: 'Black develops the knight.',
            alternatives: {
              fxe4: [
                {
                  san: 'dxe4',
                  isUserMove: true,
                  annotation: 'Take back with the pawn (Stockfish +1.9).',
                  wrongMoveFeedback: {
                    Ng5: '5.Ng5? d5 hits the c4 bishop, and Black keeps the e4 pawn (Stockfish -2.2).',
                  },
                },
              ],
            },
          },
          {
            san: 'O-O',
            isUserMove: true,
            annotation: 'Castle: Stockfish rates 5.O-O a full pawn above 5.Nc3 or 5.Ng5.',
          },
        ],
      },
    },
    {
      san: 'b4',
      isUserMove: true,
      annotation: 'The Evans Gambit! White gives up the b4 pawn to deflect the bishop and prepare c3 followed by d4.',
      hintPiece: 'b-Pawn',
      hintSquare: 'b4',
      hintTheme: 'Wing sacrifice for central tempo',
      wrongMoveFeedback: {
        'O-O': '4.O-O is sound (Stockfish even rates it a little higher), but this repertoire plays the Evans Gambit: in your games of the last year 4.b4 scored 9 points in 12 and 4.O-O 1 point in 6.',
      },
    },
    {
      san: 'Bxb4',
      isUserMove: false,
      // After 4.b4: ...Bxb4 10, ...Bb6 1, ...d6 1.
      frequency: 10,
      annotation: 'Black accepts the pawn, as happened in ten of your twelve Evans games of the last year.',
      alternatives: {
        d6: [
          {
            san: 'bxc5',
            isUserMove: true,
            frequency: 1,
            annotation: 'Black left the bishop where the b-pawn attacks it: take it.',
            hintTheme: 'What does your last move attack?',
          },
        ],
        Bb6: [
          {
            san: 'a4',
            isUserMove: true,
            frequency: 1,
            annotation:
              'The Evans Gambit Declined. 5.a4 threatens 6.a5, when the bishop on b6 has no retreat square: a7 is blocked by its own pawn, and c5 and d4 are covered by the b4 pawn and the f3 knight.',
            hintTheme: 'Threaten to trap the bishop',
          },
          {
            san: 'a6',
            isUserMove: false,
            annotation: 'Black makes room on a7 for the bishop and stops b5 from hitting the c6 knight.',
          },
          { san: 'Nc3', isUserMove: true, annotation: 'Develops and prepares Nd5.' },
          { san: 'Nf6', isUserMove: false },
          {
            san: 'Nd5',
            isUserMove: true,
            annotation: 'The knight attacks the bishop on b6 and the knight on f6. After 7...Nxd5 8.exd5 the c6 knight is attacked too and has to move again.',
          },
        ],
      },
    },
    {
      san: 'c3',
      isUserMove: true,
      annotation: 'Gain a tempo attacking the bishop and establishing support for the d4 advance.',
      hintPiece: 'c-Pawn',
      hintSquare: 'c3',
    },
    {
      san: 'Bc5',
      isUserMove: false,
      // After 5.c3: ...Bc5 in all 10 games. The book retreat 5...Ba5 has not been seen yet (weight 1).
      frequency: 10,
      alternatives: {
        Ba5: [
          {
            san: 'd4',
            isUserMove: true,
            annotation:
              'The bishop went to a5, out of reach of d4 and still eyeing c3. The plan does not change: strike in the centre.',
            hintTheme: 'Same plan against every retreat',
          },
          { san: 'exd4', isUserMove: false },
          {
            san: 'O-O',
            isUserMove: true,
            annotation: 'As in the main line: castle first and recapture on d4 afterwards.',
          },
          { san: 'Nge7', isUserMove: false, annotation: 'Black develops the knight and prepares ...d5 to free the c8 bishop.' },
          {
            san: 'cxd4',
            isUserMove: true,
            annotation: 'Take back with the c-pawn: White has pawns on d4 and e4, and with b2 empty the c1 bishop can reach a3 in one move.',
          },
          { san: 'd5', isUserMove: false },
          {
            san: 'exd5',
            isUserMove: true,
            annotation: 'Take the pawn. After ...Nxd5 the e-file and the a3-f8 diagonal are both open next to Black\'s king.',
          },
          { san: 'Nxd5', isUserMove: false },
          {
            san: 'Ba3',
            isUserMove: true,
            annotation:
              'Black is a pawn up, but the bishop now covers f8, the square the king crosses to castle short, so Black can no longer castle kingside and the king stays in the centre.',
            hintTheme: 'Keep the king in the centre',
            arrows: [{ from: 'a3', to: 'f8', color: 'red' }],
          },
        ],
      },
    },
    {
      san: 'd4',
      isUserMove: true,
      annotation: 'Strike the center! Black cannot easily maintain the pawn on e5.',
      hintPiece: 'Queen Pawn',
      hintSquare: 'd4',
    },
    // After 6.d4: ...exd4 in 9 of 10 games.
    { san: 'exd4', isUserMove: false, frequency: 9 },
    {
      san: 'O-O',
      isUserMove: true,
      annotation: 'Castle before recapturing! King safety is secured while Black\'s king remains exposed.',
      hintPiece: 'King',
      hintSquare: 'g1',
      hintTheme: 'Rapid king safety',
    },
    {
      san: 'd6',
      isUserMove: false,
      // After 7.O-O every game (6 of 6) went 7...dxc3; the book reply 7...d6 has not been seen yet.
      annotation: 'The book reply: Black returns a pawn to free the c8 bishop and keep the king safe.',
      alternatives: {
        dxc3: [
          {
            san: 'Bxf7+',
            isUserMove: true,
            frequency: 6,
            annotation:
              'Your own move, six times of six, for five points. Nothing defends the bishop on c5: give up yours on f7 and win it back with checks (Stockfish +1.5).',
            hintTheme: 'Check first: the c5 bishop has no defender',
            wrongMoveFeedback: {
              Qb3: '8.Qb3 is the older book move and is good (Stockfish +1.0). Your own 8.Bxf7+ is rated higher (+1.5) and is easier to play: every move is a check or a capture.',
              Nxc3: '8.Nxc3 develops, but it lets Black catch up (Stockfish +0.3). There is a check first.',
              Qd5: '8.Qd5? is met by 8...Qe7, and Black holds everything (Stockfish -1.3).',
            },
          },
          {
            san: 'Kxf7',
            isUserMove: false,
            frequency: 5,
            alternatives: {
              Kf8: [
                {
                  san: 'Nxc3',
                  isUserMove: true,
                  frequency: 1,
                  annotation: 'The king cannot castle any more. Take the pawn and develop: 9...Kxf7 10.Qd5+ still wins the bishop back (Stockfish +2.3).',
                  hintTheme: 'Develop: the check on d5 stays',
                  accept: { san: ['Bxg8'] },
                },
              ],
            },
          },
          {
            san: 'Qd5+',
            isUserMove: true,
            annotation: 'Check, and the queen attacks the bishop on c5 at the same time.',
            hintTheme: 'A check that attacks something else',
            wrongMoveFeedback: {
              'Ng5+': '9.Ng5+ checks, but it wins nothing back (Stockfish -4). The queen check on d5 also attacks the bishop.',
              Nxc3: '9.Nxc3 leaves White a bishop down (Stockfish -2.8). First the check that wins it back.',
            },
          },
          {
            san: 'Ke8',
            isUserMove: false,
            frequency: 4,
            alternatives: {
              Kf8: [
                {
                  san: 'Qxc5+',
                  isUserMove: true,
                  frequency: 1,
                  annotation: 'Take the bishop, with check again (Stockfish +1.4).',
                  hintTheme: 'Win the piece back',
                  wrongMoveFeedback: {
                    Ng5: '10.Ng5? was your move in the one game that went this way, the only one of the six you lost. It leaves you a bishop down (Stockfish -6). Take the bishop first.',
                  },
                },
              ],
            },
          },
          {
            san: 'Qh5+',
            isUserMove: true,
            annotation: 'One more check, and along the fifth rank the queen still attacks the bishop. If Black blocks with the g-pawn, the long diagonal to h8 opens.',
            hintTheme: 'One more check, same target',
            wrongMoveFeedback: {
              Qxc5: '10.Qxc5 is good too (Stockfish +1.3). Your 10.Qh5+ gives Black a chance to go wrong with 10...g6, as happened in all four games.',
            },
          },
          {
            san: 'g6',
            isUserMove: false,
            frequency: 4,
            alternatives: {
              Kf8: [{ san: 'Qxc5+', isUserMove: true, annotation: 'Take the bishop, with check again (Stockfish +1.4).', hintTheme: 'Win the piece back' }],
            },
          },
          { san: 'Qxc5', isUserMove: true, annotation: 'The bishop is back (Stockfish +3.3).', hintTheme: 'Win the piece back' },
          { san: 'd6', isUserMove: false, frequency: 3 },
          {
            san: 'Qxc3',
            isUserMove: true,
            annotation:
              'The queen takes a pawn and looks down the long diagonal at the rook on h8. Black is a pawn up, but the king has lost its cover and can no longer castle (Stockfish +3.4).',
            hintTheme: 'The long diagonal',
          },
        ],
      },
    },
    {
      san: 'cxd4',
      isUserMove: true,
      annotation: 'Recapture on d4 with a towering pawn center on d4 and e4.',
      hintPiece: 'c-Pawn',
      hintSquare: 'd4',
    },
    { san: 'Bb6', isUserMove: false },
    {
      san: 'Nc3',
      isUserMove: true,
      annotation: 'Develop the queen knight, securing total control over central squares.',
      hintPiece: 'Queen Knight',
      hintSquare: 'c3',
    },
  ],
  exercises: [
    {
      id: 'ex-evans-1',
      title: 'Castling Before Recapture in the Evans',
      fen: 'r1bqk1nr/pppp1ppp/2n5/2b5/2BpP3/2P2N2/P4PPP/RNBQK2R w KQkq - 0 7',
      turn: 'w',
      difficultyRating: 2,
      prompt: 'White to play. Black just played 6...exd4. How does White prioritize rapid development and king safety over hasty pawn grabbing?',
      solutionSan: ['O-O', 'd6', 'cxd4'],
      explanation: '7.O-O! leaves Black’s king stranded in the center and activates the f1 rook for central operations before recapturing on d4.',
    },
    {
      id: 'ex-italian-h6-bishop',
      title: 'A Familiar Developing Move on the Wrong Square',
      // 1.e4 e5 2.Nf3 Nc6 3.Bc4 h6 4.O-O Nf6 5.d4 Bc5
      fen: 'r1bqk2r/pppp1pp1/2n2n1p/2b1p3/2BPP3/5N2/PPP2PPP/RNBQ1RK1 w kq - 1 6',
      turn: 'w',
      difficultyRating: 1,
      prompt:
        'White to play. After 3...h6 4.O-O Nf6 you met 5.d4 with the bishop developing to its usual Italian square, 5...Bc5. What does White play?',
      solutionSan: ['dxc5'],
      explanation:
        '6.dxc5 wins a whole bishop: the d4 pawn attacks c5 and no black piece can take back on c5. When your pawn reaches d4 before Black\'s bishop comes out, the usual ...Bc5 is no longer available.',
    },
    {
      id: 'ex-italian-d6-two-on-f3',
      title: 'Two Pieces on f3',
      // 1.e4 e5 2.Nf3 Nc6 3.Bc4 d6 4.O-O Bg4 5.Re1 Nd4
      fen: 'r2qkbnr/ppp2ppp/3p4/4p3/2BnP1b1/5N2/PPPP1PPP/RNBQR1K1 w kq - 4 6',
      turn: 'w',
      difficultyRating: 2,
      prompt: 'White to play. After 5.Re1 Nd4 the knight and the bishop both hit your f3 knight. Which move holds?',
      solutionSan: ['Be2', 'Nxe2+', 'Qxe2'],
      explanation:
        '6.Be2! lets the bishop take back on f3, so your g-pawn stays home: 6...Nxf3+ 7.Bxf3, or 6...Nxe2+ 7.Qxe2, and the game is level (Stockfish +0.2). 6.Re3? Bxf3 7.Rxf3 Nxf3+ 8.Qxf3 loses the exchange; 6.c3? or 6.h3? Nxf3+ 7.gxf3 breaks open your king (after 6.h3, 7...Bxh3 also takes a pawn); and 6.Nxd4?? Bxd1 loses the queen.',
    },
  ],
  mistakesAndTraps: [
    {
      // Reachable in the 3...Nd4 branch: the position after 1.e4 e5 2.Nf3 Nc6 3.Bc4 Nd4
      triggerFen: 'r1bqkbnr/pppp1ppp/8/4p3/2BnP3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4',
      attemptedSan: 'Nxe5',
      isTrap: true,
      severity: 'trap_victim',
      explanatoryFeedback:
        '4.Nxe5? is the move the Blackburne-Shilling knight is fishing for. 4...Qg5 attacks the knight on e5 and the pawn on g2 at the same time: 5.Nxf7 Qxg2 6.Rf1 Qxe4+ 7.Be2 Nf3# is checkmate, and 5.Bxf7+ Ke7 6.O-O Qxe5 7.Bxg8 Rxg8 leaves Black a piece for two pawns. 4.Nxd4 exd4 5.O-O keeps everything under control.',
      refutationSanList: ['Qg5', 'Nxf7', 'Qxg2', 'Rf1', 'Qxe4+', 'Be2', 'Nf3#'],
      punishmentSummary: 'Checkmate by queen and knight on f3; the knight that took on f7 never comes back.',
    },
  ],
});

export const adamsAttackSicilian: CurriculumLesson = buildVerifiedLesson({
  id: 'lesson-adams-attack-sicilian',
  title: 'Open Sicilian: Adams Attack (6.h3)',
  subtitle: 'Conquer the Najdorf and Open Sicilian with the aggressive 6.h3 kingside expansion',
  category: 'opening',
  sourceBook: 'Modernized: The Open Sicilian',
  author: 'IM Zhanibek Amanov & FM Kostya Kavutskiy',
  publicationYear: 2015,
  pagesRef: 'Najdorf 6.h3 chapter',
  eco: 'B90',
  targetColor: 'white',
  targetRatingBand: 'intermediate',
  // Requires an Open Sicilian with 5...a6; hoot65 has never reached this move order.
  relevance: 'outside-repertoire',
  description:
    'Against Black’s popular Najdorf Sicilian (5...a6), the Adams Attack (6.h3) prepares g4, creating an immediate kingside pawn storm while avoiding heavily analyzed theoretical main lines.',
  thematicObjective: 'Push g4, control the d5 square, and overwhelm Black’s kingside before queenside counterplay manifests.',
  keyTacticalMotif: 'Kingside flank expansion (h3/g4), central outpost on d5',
  moves: [
    { san: 'e4', isUserMove: true },
    { san: 'c5', isUserMove: false },
    { san: 'Nf3', isUserMove: true },
    { san: 'd6', isUserMove: false },
    { san: 'd4', isUserMove: true },
    { san: 'cxd4', isUserMove: false },
    { san: 'Nxd4', isUserMove: true },
    { san: 'Nf6', isUserMove: false },
    { san: 'Nc3', isUserMove: true },
    { san: 'a6', isUserMove: false },
    {
      san: 'h3',
      isUserMove: true,
      annotation: 'The Adams Attack! White readies 7.g4, intending to kick the f6 knight and roll forward.',
      hintPiece: 'h-Pawn',
      hintSquare: 'h3',
      hintTheme: 'Prepare kingside storm with g4',
    },
    { san: 'e5', isUserMove: false },
    {
      san: 'Nde2',
      isUserMove: true,
      annotation: 'Retreat the knight to e2: it keeps the f-pawn free and lets White follow with g3 and Bg2 on the long diagonal.',
      hintPiece: 'Knight on d4',
      hintSquare: 'e2',
    },
    { san: 'h5', isUserMove: false },
    {
      san: 'g3',
      isUserMove: true,
      annotation: 'Fianchetto preparation. White controls the light squares on the kingside.',
      hintPiece: 'g-Pawn',
      hintSquare: 'g3',
    },
    { san: 'Be6', isUserMove: false },
    {
      san: 'Bg2',
      isUserMove: true,
      annotation: 'The bishop exerts immense pressure down the long diagonal toward b7 and d5.',
      hintPiece: 'Bishop on f1',
      hintSquare: 'g2',
    },
    { san: 'Nbd7', isUserMove: false },
    {
      san: 'a4',
      isUserMove: true,
      annotation: 'Clamp down on Black\'s queenside expansion (...b5), cementing White\'s strategic advantage.',
      hintPiece: 'a-Pawn',
      hintSquare: 'a4',
    },
  ],
  exercises: [
    {
      id: 'ex-adams-1',
      title: 'Initiate the Adams Attack against the Najdorf',
      fen: 'rnbqkb1r/1p2pppp/p2p1n2/8/3NP3/2N5/PPP2PPP/R1BQKB1R w KQkq - 0 6',
      turn: 'w',
      difficultyRating: 2,
      prompt: 'White to play. Black chose the Najdorf with 5...a6. How does White launch the Adams Attack?',
      solutionSan: ['h3', 'e5', 'Nde2'],
      explanation: '6.h3 prepares the immediate g4 expansion. When Black pushes 6...e5, White repositions the knight to e2, maintaining flexibility for f4.',
    },
  ],
});

/**
 * The Two Knights with 4.d4, the move hoot65 plays against 3...Nf6. The Evans lesson's branch plays
 * the same moves up to 5.O-O. Evaluations are Stockfish 19's at depth 16 to 20; `frequency` is the
 * number of hoot65's games of the last year that reached the position after the reply, by any move
 * order (tests/fixtures/year-openings.json).
 */
export const twoKnightsD4Lesson: CurriculumLesson = buildVerifiedLesson({
  id: 'lesson-two-knights-d4',
  title: 'The Two Knights: The Pin on the e-File',
  subtitle: 'The open e-file, with Black\'s king still on e8',
  category: 'opening',
  sourceBook: 'Chess.com Live Archive',
  author: 'hoot65 Diagnostic Analysis',
  publicationYear: 2026,
  eco: 'C55',
  targetColor: 'white',
  targetRatingBand: 'beginner',
  relevance: 'core',
  startPly: 6,
  description:
    'You met 3...Nf6 in 31 games of the last year, more than any other reply, and scored 20 points. You played 4.d4 in 26 of them (17.5 points), and it fits the rest of your plan: d4, castle, e5. Three moves cost you afterwards, each more than once. After 5...Bc5 you played 6.b4 in three games, where 6.e5 hits the knight. After 6.e5 Ng4 you played 7.Bg5 in all four games and scored one point; 7.Bf4 guards the pawn. After 5...Nxe4 6.Re1 d5 you played 7.Nxd4 in all three games; 7.Bxd5 wins the piece back.',
  thematicObjective:
    'Against 5...Nxe4: 6.Re1 d5 7.Bxd5! Qxd5 8.Nc3 wins the piece back. Against 5...Bc5: 6.e5, and 6...Ng4 7.Bf4 or 6...d5 7.exf6 dxc4 8.Re1+. Against 5...d6: take the pawn back with 6.Nxd4.',
  keyTacticalMotif: 'A knight on e4 pinned to the king by the rook on e1, attacked again by Nc3',
  planMilestones: [
    { kind: 'castle' },
    { kind: 'pawn_to', square: 'd4', label: 'Open the centre with d4' },
  ],
  moves: [
    { san: 'e4', isUserMove: true },
    { san: 'e5', isUserMove: false },
    { san: 'Nf3', isUserMove: true },
    { san: 'Nc6', isUserMove: false },
    { san: 'Bc4', isUserMove: true },
    { san: 'Nf6', isUserMove: false, frequency: 31, annotation: 'Black attacks e4.' },
    {
      san: 'd4',
      isUserMove: true,
      annotation: 'Open the centre at once.',
      hintTheme: 'Strike in the centre',
      wrongMoveFeedback: {
        d3: '4.d3 is sound and quiet. This repertoire keeps your 4.d4, so that the plan is the same as against 3...h6.',
        'O-O': '4.O-O, your move in 5 of these 31 games, lets Black take on e4. 4.d4 opens the centre first.',
        Ng5: '4.Ng5 hits f7, but 4...d5 5.exd5 Na5 6.Bb5+ c6 7.dxc6 bxc6 8.Be2 gives Black active play for the pawn and is a lot to remember. This repertoire keeps your 4.d4.',
        Nc3: '4.Nc3 allows 4...Nxe4 5.Nxe4 d5, which wins the piece back. 4.d4 opens the centre first.',
      },
    },
    {
      san: 'exd4',
      isUserMove: false,
      frequency: 18,
      alternatives: {
        d5: [
          { san: 'exd5', isUserMove: true, frequency: 3, annotation: 'Take, as you did in all three games.' },
          { san: 'Nxd5', isUserMove: false, frequency: 2 },
          {
            san: 'O-O',
            isUserMove: true,
            annotation: 'Castle: the e-file is about to open, and Black\'s king is still on it (Stockfish +1.1).',
            hintTheme: 'King to safety, rook to the centre',
            accept: { san: ['dxe5'] },
          },
        ],
        Bd6: [
          {
            san: 'dxe5',
            isUserMove: true,
            frequency: 2,
            annotation: 'Black did not take on d4, so take on e5: the same rule as against 3...h6. The bishop on d6 also blocks Black\'s own d-pawn. Castling first is just as good (Stockfish +0.8 and +1.0).',
            hintTheme: 'Black did not take on d4',
            accept: { san: ['O-O', 'c3'] },
            wrongMoveFeedback: {
              'Bxf7+': '5.Bxf7+? was your move in one of these two games. It gives a bishop for a pawn (Stockfish -3), even though you won that game.',
            },
          },
        ],
        Nxe4: [
          {
            san: 'dxe5',
            isUserMove: true,
            frequency: 1,
            annotation: 'Black did not take on d4, so take on e5 (Stockfish +0.7).',
            hintTheme: 'Black did not take on d4',
          },
        ],
        'Bb4+': [
          {
            san: 'c3',
            isUserMove: true,
            frequency: 1,
            annotation: 'Block the check and hit the bishop (Stockfish +1.6).',
            hintTheme: 'Block with a threat',
          },
        ],
      },
    },
    {
      san: 'O-O',
      isUserMove: true,
      annotation: 'Castle before taking back: the rook is ready for the e-file.',
      hintTheme: 'King to safety, rook to the centre',
      wrongMoveFeedback: {
        e5: '5.e5, your move in 6 of these 18 games, is just as good by Stockfish. This lesson castles first, so that the rook comes to e1 against the king.',
        Nxd4: '5.Nxd4 Nxe4 gives a pawn away for nothing (Stockfish -0.6). Castle first: then the rook meets a knight on e4.',
        Ng5: '5.Ng5 moves the same piece twice, and 5...d5 answers it (Stockfish -0.8).',
      },
    },
    {
      san: 'Nxe4',
      isUserMove: false,
      frequency: 3,
      alternatives: {
        Bc5: [
          {
            san: 'e5',
            isUserMove: true,
            frequency: 10,
            annotation: 'Hit the f6 knight at once.',
            hintTheme: 'Gain time on the knight',
            wrongMoveFeedback: {
              b4: '6.b4 was your move in three of these ten games; Stockfish rates it more than a pawn worse than 6.e5, which hits the f6 knight at once.',
              Re1: '6.Re1 was your move in one of these ten games; Stockfish rates it almost a pawn worse than 6.e5, which hits the f6 knight at once.',
            },
          },
          {
            san: 'Ng4',
            isUserMove: false,
            frequency: 4,
            annotation: 'The knight attacks e5 and looks at f2. There is no pawn on h6 this time, so it can go home.',
            alternatives: {
              d5: [
                { san: 'exf6', isUserMove: true, frequency: 1, annotation: 'Take the knight.' },
                { san: 'dxc4', isUserMove: false },
                {
                  san: 'Re1+',
                  isUserMove: true,
                  annotation: 'Check first, with the king still on e8. 8...Be7?? 9.fxe7 takes the bishop and attacks the queen.',
                  hintTheme: 'Check on the open file',
                  accept: { san: ['fxg7'] },
                },
              ],
              Ng8: [
                {
                  san: 'Re1',
                  isUserMove: true,
                  frequency: 1,
                  annotation: 'The knight went home, so every black piece but two is still asleep. Bring the rook to the file of the king (Stockfish +2.4).',
                  hintTheme: 'The e-file again',
                  accept: { san: ['c3'] },
                },
              ],
            },
          },
          {
            san: 'Bf4',
            isUserMove: true,
            annotation: 'Guard e5 with a developing move (Stockfish +0.6).',
            hintTheme: 'Guard the pawn that is attacked',
            wrongMoveFeedback: {
              Bg5: '7.Bg5 was your move in all four of these games, for one point. After 7...Be7 the bishops come off and nothing guards e5 (Stockfish 0.0). 7.Bf4 guards it.',
              Re1: '7.Re1 is the answer when Black has a pawn on h6. Here 7...d3 opens the bishop\'s diagonal to f2, and Black is better (Stockfish -1.4).',
              h3: '7.h3 wins the knight when Black has a pawn on h6. Here 7...Ngxe5 simply takes a pawn (Stockfish -1).',
              c3: '7.c3 is playable (Stockfish +0.3), but it leaves e5 to be guarded later. 7.Bf4 guards it now.',
            },
          },
          {
            san: 'd6',
            isUserMove: false,
            annotation: 'Black attacks e5 again.',
            alternatives: {
              'O-O': [
                {
                  san: 'h3',
                  isUserMove: true,
                  annotation: 'With e5 guarded, h3 sends the knight to the edge: after 8...Nh6 9.Bxh6 Black\'s king loses its cover (Stockfish +0.6).',
                  hintTheme: 'Now ask the knight',
                },
              ],
            },
          },
          { san: 'exd6', isUserMove: true, annotation: 'Take: the e-file opens in front of the king.', hintTheme: 'The d-pawn moved: open the e-file' },
          { san: 'Bxd6', isUserMove: false },
          {
            san: 'Re1+',
            isUserMove: true,
            annotation: 'The rook comes with check (Stockfish +0.7).',
            hintTheme: 'Check on the open file',
          },
        ],
        d6: [
          {
            san: 'Nxd4',
            isUserMove: true,
            frequency: 2,
            annotation: 'Take the pawn back: White has the centre and the freer game. 6.Re1, your move in both of these games, is nearly as good.',
            hintTheme: 'Win back the pawn',
            accept: { san: ['Re1'] },
          },
        ],
      },
    },
    { san: 'Re1', isUserMove: true, annotation: 'The rook comes to the e-file with the knight on e4 in front of the king.', hintTheme: 'The open e-file' },
    { san: 'd5', isUserMove: false, frequency: 3, annotation: 'Black defends the knight with the pawn and attacks the bishop.' },
    {
      san: 'Bxd5',
      isUserMove: true,
      annotation: 'Take the defender: after 7...Qxd5 the knight on c3 comes with an attack on the queen and on the pinned knight.',
      hintTheme: 'Remove the defender',
      wrongMoveFeedback: {
        Nxd4: '7.Nxd4 was your move in all three of these games; Stockfish rates it almost a pawn worse than 7.Bxd5, which gets the piece back.',
      },
    },
    { san: 'Qxd5', isUserMove: false },
    {
      san: 'Nc3',
      isUserMove: true,
      annotation: 'The knight attacks the queen and the knight on e4, which cannot move: it shields the king from the rook.',
      hintTheme: 'Attack the pinned piece',
    },
    { san: 'Qa5', isUserMove: false, annotation: 'The queen steps away and keeps an eye on the c3 knight.' },
    { san: 'Nxe4', isUserMove: true, annotation: 'The piece is back, and the knight stays on the e-file in front of the rook.' },
  ],
  exercises: [
    {
      id: 'ex-two-knights-remove-defender',
      title: 'The Knight on e4',
      // 1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6 4.d4 exd4 5.O-O Nxe4 6.Re1 d5 (your three games, where you played 7.Nxd4)
      fen: 'r1bqkb1r/ppp2ppp/2n5/3p4/2Bpn3/5N2/PPP2PPP/RNBQR1K1 w kq - 0 7',
      turn: 'w',
      difficultyRating: 2,
      prompt: 'White to play. The knight on e4 is pinned to the king. How does White win it back?',
      solutionSan: ['Bxd5'],
      explanation: '7.Bxd5! takes the pawn that defends the knight. After 7...Qxd5 8.Nc3 the knight on c3 attacks the queen and the pinned knight on e4, and White gets the piece back.',
    },
  ],
});

/**
 * White against the Caro-Kann along hoot65's own games: 2.Nc3 and 3.Nf3, the knights first (the
 * plan in docs/pedagogy-audit.md, DC-1: keep what scores). Evaluations are Stockfish 19's at depth
 * 20; the counts are the seed games' in this move order.
 */
export const caroKannForWhiteLesson: CurriculumLesson = buildVerifiedLesson({
  id: 'lesson-white-vs-caro-kann',
  title: 'Against the Caro-Kann as White',
  subtitle: 'When Black pins with the bishop',
  category: 'opening',
  sourceBook: 'Chess.com Live Archive',
  author: 'hoot65 Diagnostic Analysis',
  publicationYear: 2026,
  eco: 'B11',
  targetColor: 'white',
  targetRatingBand: 'beginner',
  relevance: 'core',
  startPly: 2,
  description:
    '1...c6 came up in 19 of your White games. You answered 2.Nc3 in 10 of them, 2.Nf3 in 8 and 2.h3 once. After 2.Nc3 d5 3.Nf3 Black played 3...Bg4 in 3 games and 3...dxe4 in 2, and you scored 4 points of 5. When the bishop pins the knight, ask it with h3; if it retreats to h5, take on d5 first and then chase it with g4.',
  thematicObjective:
    '2.Nc3 d5 3.Nf3 Bg4 4.h3: after 4...Bxf3 5.Qxf3 White has the two bishops; after 4...Bh5 5.exd5 cxd5 6.g4 Bg6 7.Ne5 the knight attacks the bishop on g6.',
  keyTacticalMotif: 'A bishop chased by h3 and g4, with 6...Bxg4?? 7.hxg4 losing it',
  moves: [
    { san: 'e4', isUserMove: true },
    { san: 'c6', isUserMove: false },
    {
      san: 'Nc3',
      isUserMove: true,
      annotation: 'Develop the knight and guard e4.',
      hintTheme: 'Develop and guard e4',
      wrongMoveFeedback: {
        Nf3: '2.Nf3 is good too (you played it 8 times): after 2...d5 3.Nc3 it is the same position. This lesson plays 2.Nc3 first.',
        d4: '2.d4 is good too, and leads to the main lines. This lesson keeps the knights\' plan you play.',
      },
    },
    // After 2.Nc3: 2...d5 9, 2...d6 1.
    { san: 'd5', isUserMove: false, frequency: 9, annotation: 'Black attacks e4.' },
    {
      san: 'Nf3',
      isUserMove: true,
      annotation: 'The second knight.',
      hintTheme: 'The second knight',
      wrongMoveFeedback: {
        h3: '3.h3?! spends a move before Black\'s bishop has come out; 3.Nf3 develops, and Stockfish rates it about a third of a pawn higher. You lost the game with 3.h3.',
        d4: '3.d4 is good too, and leads to the main lines. This lesson keeps the knights\' plan you play.',
      },
    },
    {
      san: 'Bg4',
      isUserMove: false,
      // After 3.Nf3: 3...Bg4 3, 3...dxe4 2.
      frequency: 3,
      annotation: 'The bishop pins the knight to the queen.',
      alternatives: {
        dxe4: [
          { san: 'Nxe4', isUserMove: true, frequency: 2, annotation: 'Take back.' },
          // After 4.Nxe4: 4...Nf6 1, 4...Bg4 1.
          { san: 'Nf6', isUserMove: false, frequency: 1 },
          {
            san: 'Nxf6+',
            isUserMove: true,
            annotation: 'Trade the knights: after 5...exf6 Black\'s f-pawns are doubled.',
            wrongMoveFeedback: {
              Qe2: '5.Qe2 is a good move too (Stockfish even prefers it slightly). This lesson trades on f6.',
            },
          },
          { san: 'exf6', isUserMove: false, frequency: 1 },
          {
            san: 'Bc4',
            isUserMove: true,
            annotation: 'Develop: the bishop on c4 aims at f7.',
            accept: { san: ['d4', 'Be2'] },
          },
        ],
      },
    },
    {
      san: 'h3',
      isUserMove: true,
      annotation: 'Ask the bishop at once: take on f3 or retreat.',
      hintTheme: 'Ask the bishop',
    },
    {
      san: 'Bh5',
      isUserMove: false,
      // After 4.h3: 4...Bh5 2.
      frequency: 2,
      annotation: 'Black keeps the bishop, but on h5 it can be chased.',
      alternatives: {
        Bxf3: [
          { san: 'Qxf3', isUserMove: true, annotation: 'Take back with the queen: White has the two bishops.' },
          { san: 'e6', isUserMove: false },
          {
            san: 'g3',
            isUserMove: true,
            annotation: 'A quiet plan: Bg2 and castling, with the two bishops.',
            accept: { san: ['d4', 'Be2', 'a3'] },
          },
        ],
      },
    },
    {
      san: 'exd5',
      isUserMove: true,
      annotation: 'Take on d5 first.',
      hintTheme: 'Exchange before you chase',
      wrongMoveFeedback: {
        g4: '5.g4 at once, your move in both of these games, is playable; Stockfish rates 5.exd5 cxd5 first stronger by about a third of a pawn.',
      },
    },
    { san: 'cxd5', isUserMove: false },
    {
      san: 'g4',
      isUserMove: true,
      annotation: 'Now chase the bishop: 6...Bxg4?? 7.hxg4 would lose it.',
      hintTheme: 'Chase the bishop',
      wrongMoveFeedback: {
        'Bb5+': '6.Bb5+ is playable, but Stockfish rates 6.g4 first stronger by about half a pawn.',
      },
    },
    { san: 'Bg6', isUserMove: false },
    {
      san: 'Ne5',
      isUserMove: true,
      annotation: 'The knight attacks the bishop on g6: after Nxg6 hxg6 White has the two bishops.',
    },
  ],
  exercises: [
    {
      id: 'ex-white-caro-bxg4',
      title: 'The Bishop on g4',
      // 1.e4 c6 2.Nc3 d5 3.Nf3 Bg4 4.h3 Bh5 5.exd5 cxd5 6.g4 Bxg4??
      fen: 'rn1qkbnr/pp2pppp/8/3p4/6b1/2N2N1P/PPPP1P2/R1BQKB1R w KQkq - 0 7',
      turn: 'w',
      difficultyRating: 1,
      prompt: 'White to play. Black has just taken on g4. What does White play?',
      solutionSan: ['hxg4'],
      explanation: '7.hxg4 takes the bishop: the h3 pawn guards g4, and Black has only a pawn for the piece.',
    },
  ],
});

/**
 * White against 1...Nc6 along hoot65's 2.Nf3: 2...e5 is the Italian, and against 2...d5 the
 * Scandinavian idea (take on d5 and hit the queen with Nc3). Evaluations are Stockfish 19's at depth
 * 20; the counts are the seed games'.
 */
export const nimzowitschForWhiteLesson: CurriculumLesson = buildVerifiedLesson({
  id: 'lesson-white-vs-nimzowitsch',
  title: 'Against 1...Nc6 as White',
  subtitle: "When Black's queen comes out early",
  category: 'opening',
  sourceBook: 'Chess.com Live Archive',
  author: 'hoot65 Diagnostic Analysis',
  publicationYear: 2026,
  eco: 'B00',
  targetColor: 'white',
  targetRatingBand: 'beginner',
  relevance: 'core',
  startPly: 2,
  description:
    '1...Nc6 came up in 5 of your White games (2 points), and you answered 2.Nf3 every time. Against 2...e5 that is your Italian (2 games). Against 2...d5 you played 3.e5 both times (1 point), but taking on d5 is stronger: as against the Scandinavian, the queen that takes back is hit by Nc3 and has to move again.',
  thematicObjective:
    '2.Nf3 d5 3.exd5 Qxd5 4.Nc3 and 5.d4. If the queen goes to a5, pin with 5.Bb5; if it goes to h5, 5.Nb5 eyes c7.',
  keyTacticalMotif: 'Developing with an attack on the queen; a knight check on c7 that forks the king and the rook',
  moves: [
    { san: 'e4', isUserMove: true },
    { san: 'Nc6', isUserMove: false },
    {
      san: 'Nf3',
      isUserMove: true,
      annotation: 'Develop: against 2...e5 this is your Italian.',
      hintTheme: 'Develop toward the centre',
      wrongMoveFeedback: {
        d4: '2.d4 is good too (Stockfish even rates it higher). 2.Nf3 lets 2...e5 bring the game into your Italian.',
      },
    },
    {
      san: 'd5',
      isUserMove: false,
      // After 2.Nf3: 2...d5 2, 2...e5 2, 2...a6 1.
      frequency: 2,
      annotation: 'Black attacks e4 at once.',
      alternatives: {
        e5: [
          { san: 'Bc4', isUserMove: true, frequency: 2, annotation: 'The Italian: the lessons on 3.Bc4 take over from here.', accept: { san: ['Bb5', 'd4'] } },
        ],
        a6: [
          { san: 'd4', isUserMove: true, frequency: 1, annotation: 'Take the centre.', accept: { san: ['Nc3'] } },
        ],
      },
    },
    {
      san: 'exd5',
      isUserMove: true,
      annotation: 'Take: the queen that takes back will be hit.',
      hintTheme: 'Take, then hit the queen',
      wrongMoveFeedback: {
        e5: '3.e5 was your move in both of these games (1 point). Stockfish rates 3.exd5 about two thirds of a pawn higher: as against the Scandinavian, the queen that takes back is hit by Nc3.',
      },
    },
    { san: 'Qxd5', isUserMove: false },
    { san: 'Nc3', isUserMove: true, annotation: 'Develop with an attack on the queen.', hintTheme: 'Develop with a gain of time' },
    {
      san: 'Qd6',
      isUserMove: false,
      annotation: 'The queen steps back.',
      alternatives: {
        Qa5: [
          { san: 'Bb5', isUserMove: true, annotation: 'Pin the knight to the king on e8.', accept: { san: ['d4'] } },
        ],
        Qh5: [
          {
            san: 'Nb5',
            isUserMove: true,
            annotation: 'The knight eyes c7: Nxc7+ would fork the king and the rook.',
            hintTheme: 'A knight check on c7',
          },
        ],
        Qd8: [
          { san: 'd4', isUserMove: true, annotation: 'Take the centre.', accept: { san: ['Bb5'] } },
        ],
      },
    },
    { san: 'd4', isUserMove: true, annotation: 'Take the centre with the pawn.' },
  ],
  exercises: [
    {
      id: 'ex-white-nimzowitsch-qh5',
      title: 'The Queen on h5',
      // 1.e4 Nc6 2.Nf3 d5 3.exd5 Qxd5 4.Nc3 Qh5
      fen: 'r1b1kbnr/ppp1pppp/2n5/7q/8/2N2N2/PPPP1PPP/R1BQKB1R w KQkq - 2 5',
      turn: 'w',
      difficultyRating: 2,
      prompt: 'White to play. The queen went to h5. What does White play?',
      solutionSan: ['Nb5'],
      explanation:
        '5.Nb5 attacks c7, which nothing defends: Nxc7+ would fork the king on e8 and the rook on a8, so Black has to meet the threat.',
    },
  ],
});

/**
 * White against 2...f6, the Damiano: the pawn leaves e5 with one defender and opens the e8-h5
 * diagonal. Evaluations are Stockfish 19's at depth 20; the counts are the seed games'.
 */
export const damianoForWhiteLesson: CurriculumLesson = buildVerifiedLesson({
  id: 'lesson-white-vs-damiano',
  title: 'Against 2...f6 as White',
  subtitle: 'From your two games against it',
  category: 'opening',
  sourceBook: 'Chess.com Live Archive',
  author: 'hoot65 Diagnostic Analysis',
  publicationYear: 2026,
  eco: 'C40',
  targetColor: 'white',
  targetRatingBand: 'beginner',
  relevance: 'core',
  startPly: 4,
  description:
    '2...f6 came up in 2 of your White games, and you lost both after 3.Bc4. The move defends e5 with the f-pawn alone and opens the diagonal from h5 to the king on e8, so the knight can take on e5 at once: if the pawn takes back, the queen checks on h5 and comes to e5 with another check.',
  thematicObjective: '3.Nxe5! Against 3...fxe5?? 4.Qh5+ and 5.Qxe5+; against 3...Qe7, retreat with 4.Nf3, and after 4...Qxe4+ block with 5.Be2.',
  keyTacticalMotif: 'The queen check on h5 along the diagonal the f-pawn opened',
  moves: [
    { san: 'e4', isUserMove: true },
    { san: 'e5', isUserMove: false },
    { san: 'Nf3', isUserMove: true },
    // After 2.Nf3: 2...Nc6 53, 2...d6 12, 2...f6 2, and one game each of 2...Nf6, 2...d5, 2...Qf6, 2...Bc5.
    { san: 'f6', isUserMove: false, frequency: 2, annotation: 'The f-pawn defends e5 and opens the diagonal from h5 to e8.' },
    {
      san: 'Nxe5',
      isUserMove: true,
      annotation: 'Take: if the f-pawn takes back, 4.Qh5+ wins the pawn back with check, along the diagonal to the king that 2...f6 opened.',
      hintTheme: 'Take the pawn',
      wrongMoveFeedback: {
        Bc4: '3.Bc4 was your move in both of these games, and you lost both. It is a good move (Stockfish +1.9), but 3.Nxe5! is stronger (+2.3).',
      },
    },
    {
      san: 'Qe7',
      isUserMove: false,
      annotation: 'The best defence: the queen attacks the knight, and behind it the e4 pawn.',
      alternatives: {
        fxe5: [
          { san: 'Qh5+', isUserMove: true, annotation: 'Check along the diagonal the f-pawn opened.', hintTheme: 'Check on the open diagonal' },
          {
            san: 'Ke7',
            isUserMove: false,
            alternatives: {
              g6: [
                { san: 'Qxe5+', isUserMove: true, annotation: 'Check, and the queen attacks the rook on h8.' },
              ],
            },
          },
          { san: 'Qxe5+', isUserMove: true, annotation: 'Check again: the king is driven up the board.' },
          { san: 'Kf7', isUserMove: false },
          { san: 'Bc4+', isUserMove: true, annotation: 'The bishop joins with check; Stockfish rates White about five pawns ahead.' },
        ],
      },
    },
    {
      san: 'Nf3',
      isUserMove: true,
      annotation: 'Retreat: the knight is safe on f3.',
      hintTheme: 'Save the knight',
      wrongMoveFeedback: {
        'Qh5+': '4.Qh5+?? g6 5.Nxg6 Qxe4+! 6.Be2 Qxg6: the check on e4 frees the queen to take the knight on g6.',
      },
    },
    {
      san: 'Qxe4+',
      isUserMove: false,
      annotation: 'The queen takes the pawn with check.',
      alternatives: {
        d5: [
          {
            san: 'd3',
            isUserMove: true,
            annotation: 'The queen on e7 pins the e4 pawn to your king, so it cannot take on d5: hold it with a pawn, which also opens the c1 bishop\'s diagonal.',
            hintTheme: 'Hold the pinned pawn',
            // Stockfish 19 at depth 22: 5.d3 +2.44, 5.Be2 +0.47, 5.Nc3 +0.06, 5.Qe2 -0.04
            wrongMoveFeedback: {
              Nc3: '5.Nc3? dxe4: the pinned pawn falls, and the pawn that takes it hits the f3 knight. Only 5.d3 keeps the extra pawn (Stockfish +2.4 against +0.1).',
              Be2: '5.Be2? dxe4: the pinned pawn falls, and the pawn that takes it hits the f3 knight. Only 5.d3 keeps the extra pawn (Stockfish +2.4 against +0.5).',
              Qe2: '5.Qe2? dxe4: the pawn falls anyway, and the pawn that takes it hits the f3 knight. Only 5.d3 keeps the extra pawn (Stockfish +2.4 against 0.0).',
            },
          },
        ],
      },
    },
    {
      san: 'Be2',
      isUserMove: true,
      annotation: 'Block with a developing move: Black\'s queen has moved twice, and the king is still on e8.',
    },
  ],
  exercises: [
    {
      id: 'ex-white-damiano-qh5',
      title: 'The Pawn Takes Back',
      // 1.e4 e5 2.Nf3 f6 3.Nxe5 fxe5??
      fen: 'rnbqkbnr/pppp2pp/8/4p3/4P3/8/PPPP1PPP/RNBQKB1R w KQkq - 0 4',
      turn: 'w',
      difficultyRating: 2,
      prompt: 'White to play. Black has taken the knight on e5. What does White play?',
      solutionSan: ['Qh5+', 'Ke7', 'Qxe5+'],
      explanation:
        '4.Qh5+ Ke7 5.Qxe5+: the queen checks along the diagonal the f-pawn opened and takes e5 with another check, and the king is driven up the board (5...Kf7 6.Bc4+). After 4...g6 instead, 5.Qxe5+ checks and attacks the rook on h8.',
    },
  ],
});

/**
 * White against the French: the Advance, 2.d4 d5 3.e5 (hoot65's choice of system, 2026-11-02).
 * Black attacks d4, the base of the chain, with ...c5, ...Nc6 and ...Qb6; c3 and Nf3 hold it, and
 * the c1 bishop stays at home while the queen on b6 eyes b2. Evaluations are Stockfish 19's at
 * depth 22. The counts are the seed games' by position: five of the six games that reached the
 * position after 3.e5 came through 1.e4 d5 2.e5 e6 3.d4.
 */
export const frenchAdvanceForWhiteLesson: CurriculumLesson = buildVerifiedLesson({
  id: 'lesson-white-vs-french',
  title: 'Against the French as White',
  subtitle: 'When Black strikes at the pawn chain',
  category: 'opening',
  sourceBook: 'Chess.com Live Archive',
  author: 'hoot65 Diagnostic Analysis',
  publicationYear: 2026,
  eco: 'C02',
  targetColor: 'white',
  targetRatingBand: 'beginner',
  relevance: 'core',
  startPly: 2,
  description:
    '1...e6 came up in 17 of your games in the last year, 7.5 points: 2.Nc3 in 10 (5 points), 2.Nf3 in 5 (half a point), 2.d4 only once. Yet the position after 2.d4 d5 3.e5 suits you: it came up in 6 games, five of them through 1.e4 d5 2.e5 e6 3.d4, and you scored 5 points. So start with 2.d4 here too. Black attacks d4, the base of your pawn chain, with ...c5, ...Nc6 and ...Qb6: hold it with c3 and Nf3, and keep the c1 bishop at home while the queen on b6 eyes b2.',
  thematicObjective:
    '2.d4 d5 3.e5 c5 4.c3 Nc6 5.Nf3 Qb6 6.a3 c4 7.Be2: c3, Nf3 and the queen hold d4, and the c1 bishop guards b2 (6.Be3? Qxb2; 7.Bf4?? Qxb2; 7.Bd3?? cxd3).',
  keyTacticalMotif: 'The b2 pawn, guarded only by the c1 bishop, against the queen on b6',
  moves: [
    { san: 'e4', isUserMove: true },
    { san: 'e6', isUserMove: false },
    {
      san: 'd4',
      isUserMove: true,
      annotation: 'A second pawn in the centre.',
      hintTheme: 'A second centre pawn',
      wrongMoveFeedback: {
        Nc3: '2.Nc3 is good too, and was your move in 10 of the last year\'s 17 games (5 points), but the Advance needs the c-pawn: after 2...d5 3.e5 the knight stands on c3, where the pawn has to go to support d4, and Stockfish rates 3.e5 there 0.9 pawns below 3.d4. This lesson plays 2.d4.',
        Nf3: '2.Nf3 (5 games in the last year, half a point) can lead to the same chain with 2...d5 3.e5 c5 4.c3 and 5.d4. This lesson plays 2.d4, which takes the centre at once.',
      },
    },
    // After 2.d4: 2...d5 1.
    { san: 'd5', isUserMove: false, frequency: 1, annotation: 'Black attacks e4.' },
    {
      san: 'e5',
      isUserMove: true,
      annotation: 'The Advance: the pawn gains space and takes f6 from the g8 knight. The chain runs from d4 to e5, and d4, its base, is what Black will attack.',
      hintTheme: 'Push past the attack',
      wrongMoveFeedback: {
        Nc3: '3.Nc3 is good too and leads to the main lines (Stockfish rates it a tenth of a pawn higher). This lesson plays the Advance.',
        Nd2: '3.Nd2 is good too. This lesson plays the Advance.',
        exd5: '3.exd5 is playable, but after 3...exd5 Black\'s c8 bishop is free: the e6 pawn no longer blocks it. This lesson plays the Advance.',
      },
    },
    {
      san: 'c5',
      isUserMove: false,
      // After 3.e5, by either move order: 3...c5 3, and one game each of 3...f6, 3...Bd7 and 3...a6.
      frequency: 3,
      annotation: 'Black strikes at d4, the base of the chain.',
      arrows: [{ from: 'c5', to: 'd4', color: 'red' }],
      alternatives: {
        f6: [
          {
            san: 'Bd3',
            isUserMove: true,
            frequency: 1,
            annotation: '3...f6 opens the diagonal from h5 to the king on e8. The bishop aims at g6, and the queen can check on h5.',
            hintTheme: 'The diagonal to e8',
            wrongMoveFeedback: {
              Nf3: '4.Nf3, your move in this game, is good too (Stockfish +0.5), but 4.Bd3! is stronger (+1.2): the bishop aims at g6, and the queen can check on h5.',
            },
          },
          {
            san: 'Be7',
            isUserMove: false,
            annotation: 'Black develops, but the diagonal from h5 to e8 is still open.',
            alternatives: {
              fxe5: [
                {
                  san: 'Qh5+',
                  isUserMove: true,
                  annotation: 'Check along the open diagonal.',
                  hintTheme: 'Check on the open diagonal',
                  wrongMoveFeedback: {
                    dxe5: '5.dxe5 is good too (Stockfish +0.8), but 5.Qh5+! is stronger (+2.0).',
                    Nf3: '5.Nf3?? e4 forks the bishop and the knight.',
                  },
                },
                { san: 'g6', isUserMove: false },
                {
                  san: 'Bxg6+',
                  isUserMove: true,
                  annotation: 'The bishop takes with check: 6...hxg6?? 7.Qxh8 wins the rook, so the king has to walk.',
                },
              ],
            },
          },
          {
            san: 'Qh5+',
            isUserMove: true,
            annotation: 'Check: 5...g6?? 6.Bxg6+ loses (6...hxg6 7.Qxh8 takes the rook), so the king has to move and can no longer castle.',
            hintTheme: 'Check on the open diagonal',
            wrongMoveFeedback: {
              Nf3: '5.Nf3 is good too. This lesson plays the check, 5.Qh5+.',
              c3: '5.c3 is just as good. This lesson plays the check, 5.Qh5+.',
              Qg4: '5.Qg4 is just as good. This lesson plays the check, 5.Qh5+.',
            },
          },
        ],
        Bd7: [
          {
            san: 'c3',
            isUserMove: true,
            frequency: 1,
            annotation: 'The same plan: c3, then Nf3, to hold d4 when ...c5 comes.',
            wrongMoveFeedback: {
              Nf3: '4.Nf3 is just as good. This lesson keeps the order of the main line: c3 first, then Nf3.',
              Be2: '4.Be2 is just as good. This lesson keeps the order of the main line: c3 first, then Nf3.',
              c4: '4.c4, your move in this game (you won it), is playable, but Stockfish rates 4.c3 about half a pawn higher.',
            },
          },
          { san: 'c5', isUserMove: false },
          { san: 'Nf3', isUserMove: true, annotation: 'A third defender of d4, with the c3 pawn and the queen.' },
          { san: 'Nc6', isUserMove: false },
          {
            san: 'Be2',
            isUserMove: true,
            accept: { san: ['a3'] },
            annotation: 'Develop and castle next.',
          },
        ],
        a6: [
          {
            san: 'c3',
            isUserMove: true,
            frequency: 1,
            annotation: 'The pawn goes to c3 first, ready to support d4 when ...c5 comes.',
            wrongMoveFeedback: {
              Nc3: '4.Nc3, your move in this game (you lost it), puts the knight on the square the c-pawn needs: after ...c5 no pawn can support d4. Stockfish rates 4.c3 about 0.4 pawns higher.',
              Nf3: '4.Nf3 is just as good. This lesson plays c3 first, as in the main line.',
              Bd3: '4.Bd3 is just as good. This lesson plays c3 first, as in the main line.',
            },
          },
          { san: 'c5', isUserMove: false },
          { san: 'Nf3', isUserMove: true, accept: { san: ['Bd3'] }, annotation: 'A third defender of d4, with the c3 pawn and the queen, as in the main line.' },
        ],
      },
    },
    {
      san: 'c3',
      isUserMove: true,
      annotation: 'Support d4 with a second pawn: if Black takes on d4, the c-pawn takes back and the chain stands.',
      hintTheme: 'Support the base of the chain',
      wrongMoveFeedback: {
        Nf3: '4.Nf3, your move in 2 of these 3 games (you won both), allows 4...cxd4 5.Nxd4: a knight takes back, and the e5 pawn has no pawn behind it. Stockfish rates 4.c3 about a quarter of a pawn higher.',
        'Bb5+': '4.Bb5+, your move in the third game, is met by 4...Nc6, which blocks with a developing move and adds an attacker on d4. Stockfish rates 4.c3 about half a pawn higher.',
        dxc5: '4.dxc5? gives up the base of the chain: nothing defends e5 any more. Stockfish rates 4.c3 about half a pawn higher.',
        Nc3: '4.Nc3? puts the knight on the square the c-pawn needs. Stockfish rates 4.c3 about 0.9 pawns higher.',
      },
    },
    {
      san: 'Nc6',
      isUserMove: false,
      annotation: 'A second attacker on d4.',
      alternatives: {
        cxd4: [
          {
            san: 'cxd4',
            isUserMove: true,
            annotation: 'Take back with the pawn: the chain stands. If the bishop checks on b4, block with 6.Nc3, which develops.',
            wrongMoveFeedback: {
              Qxd4: '5.Qxd4? brings the queen out early, where 5...Nc6 hits it with a developing move. Stockfish rates 5.cxd4 about 1.4 pawns higher.',
              Nf3: '5.Nf3? dxc3 6.Nxc3 leaves you a pawn down. Take back with the pawn.',
            },
          },
        ],
        Qb6: [
          {
            san: 'Nf3',
            isUserMove: true,
            accept: { san: ['a3'] },
            annotation: 'The queen hits b2 and lines up behind the c5 pawn against d4. Develop the knight to defend d4; the c1 bishop stays at home, since it is the only piece guarding b2.',
            wrongMoveFeedback: {
              Be3: '5.Be3? Qxb2 6.Nd2 Qxc3: the bishop was the only guard of b2, and Black is two pawns up.',
            },
          },
        ],
      },
    },
    {
      san: 'Nf3',
      isUserMove: true,
      annotation: 'Now d4 has three defenders: the c3 pawn, the knight and the queen.',
      hintTheme: 'Count on d4',
      wrongMoveFeedback: {
        Be3: '5.Be3 defends d4 too, but it takes the bishop off c1, the only piece that guards b2, and 5...Qb6 hits b2 at once. Stockfish rates 5.Nf3 about half a pawn higher.',
        Bd3: '5.Bd3 stands in front of the queen on the d-file, so the queen no longer guards d4. Stockfish rates 5.Nf3 about 0.6 pawns higher.',
      },
    },
    {
      san: 'Qb6',
      isUserMove: false,
      annotation: 'The queen hits b2 and lines up behind the c5 pawn against d4. Only the c1 bishop guards b2.',
      arrows: [{ from: 'b6', to: 'b2', color: 'red' }],
    },
    {
      san: 'a3',
      isUserMove: true,
      annotation: 'Prepare b4, to gain space on the queenside; after a trade on d4 the pawn also keeps Black\'s pieces off b4. The c1 bishop stays at home.',
      hintTheme: 'Space on the queenside',
      wrongMoveFeedback: {
        Be3: '6.Be3? Qxb2: the bishop was the only guard of b2. Stockfish rates Black about a pawn ahead.',
        Bd2: '6.Bd2?? Qxb2: the bishop was the only guard of b2, and the queen also hits the a1 rook. Stockfish rates Black more than four pawns ahead. In one of your games the bishop went to d2 like this, and the queen took b2 and then the rook.',
        Bf4: '6.Bf4?? Qxb2: the bishop was the only guard of b2. Stockfish rates Black about three pawns ahead.',
        Bg5: '6.Bg5?? Qxb2: the bishop was the only guard of b2. Stockfish rates Black more than three pawns ahead.',
        dxc5: '6.dxc5? Bxc5 gives up the base of the chain, and the bishop on c5 hits f2. Stockfish rates 6.a3 about 0.9 pawns higher.',
        Be2: '6.Be2 is good too. This lesson plays 6.a3.',
        Bd3: '6.Bd3 is good too. The bishop blocks the queen\'s guard of d4, but after 6...cxd4 7.cxd4 Nxd4? 8.Nxd4 Qxd4?? 9.Bb5+ the bishop moves away with check and the queen on d1 takes the queen on d4. This lesson plays 6.a3.',
      },
    },
    {
      san: 'c4',
      isUserMove: false,
      annotation: 'Black closes the queenside. The c-pawn no longer attacks d4, which has two attackers, the knight and the queen, against three defenders.',
      alternatives: {
        Bd7: [
          {
            san: 'b4',
            isUserMove: true,
            annotation: 'Now b4: the pawn hits c5.',
            hintTheme: 'Space on the queenside',
          },
          { san: 'cxd4', isUserMove: false },
          {
            san: 'cxd4',
            isUserMove: true,
            annotation: 'Take back with the pawn.',
            wrongMoveFeedback: {
              Nxd4: '8.Nxd4?? Nxe5: with the d4 pawn gone nothing defends e5. Take back with the pawn.',
            },
          },
          { san: 'Rc8', isUserMove: false, annotation: 'The rook takes the open c-file.' },
          {
            san: 'Bb2',
            isUserMove: true,
            accept: { san: ['Be3'] },
            annotation: 'Now the bishop can leave c1: the b4 pawn shields b2 from the queen, and on b2 the bishop guards d4.',
            wrongMoveFeedback: {
              Bd3: '9.Bd3?? Nxd4: the bishop blocks the queen\'s guard of d4, and the pawn falls (Stockfish: Black more than a pawn ahead).',
            },
          },
        ],
        cxd4: [
          {
            san: 'cxd4',
            isUserMove: true,
            annotation: 'Take back with the pawn: the chain stands, and a3 keeps Black\'s pieces off b4.',
            wrongMoveFeedback: {
              b4: '7.b4? dxc3 8.Nxc3 leaves you a pawn down. Take back with the pawn: Stockfish rates 7.cxd4 about 0.8 pawns higher.',
            },
          },
        ],
      },
    },
    {
      san: 'Be2',
      isUserMove: true,
      accept: { san: ['Nbd2'] },
      annotation: 'Develop and castle next. The c1 bishop stays at home: it guards b2, which the queen still hits.',
      hintTheme: 'Develop the other bishop',
      wrongMoveFeedback: {
        Bf4: '7.Bf4?? Qxb2: with the bishop gone nothing guards b2, and after 8.Nbd2 Qxc3 Black is two pawns up and hits the a1 rook. Stockfish rates Black more than five pawns ahead.',
        Be3: '7.Be3?? Qxb2: with the bishop gone nothing guards b2, and after 8.Nbd2 Qxc3 Black is two pawns up and hits the a1 rook. Stockfish rates Black nearly five pawns ahead.',
        Bg5: '7.Bg5?? Qxb2: with the bishop gone nothing guards b2, and after 8.Nbd2 Qxc3 Black is two pawns up and hits the a1 rook. Stockfish rates Black more than five pawns ahead.',
        Bd3: '7.Bd3?? cxd3: the c4 pawn guards d3, and the bishop is lost for a pawn.',
      },
    },
  ],
  exercises: [
    {
      id: 'ex-white-french-qh5',
      title: 'The Bishop on d6',
      // 1.e4 d5 2.e5 e6 3.d4 f6 4.Nf3 fxe5 5.Nxe5 Bd6 (your game, where you played 6.Qh5+)
      fen: 'rnbqk1nr/ppp3pp/3bp3/3pN3/3P4/8/PPP2PPP/RNBQKB1R w KQkq - 1 6',
      turn: 'w',
      difficultyRating: 2,
      prompt: 'White to play. Black\'s f-pawn has gone (3...f6 4.Nf3 fxe5 5.Nxe5), and the bishop on d6 attacks the knight on e5. What does White play?',
      solutionSan: ['Qh5+', 'g6', 'Nxg6'],
      explanation:
        '6.Qh5+ g6 7.Nxg6: the queen checks along the diagonal that ...f6 opened, and 6...g6 is forced (6...Ke7 or 6...Kf8 7.Qf7#). Then the knight takes the pawn: 7...hxg6?? 8.Qxh8 wins the rook, and the knight on g6 attacks it anyway; Stockfish rates White more than four pawns ahead. You found this in your game.',
    },
  ],
});

export const openingLessons: CurriculumLesson[] = [
  scotchGambitBreakthrough,
  ...italianPlanLessons,
  twoKnightsD4Lesson,
  evansGambitDestruction,
  caroKannForWhiteLesson,
  nimzowitschForWhiteLesson,
  damianoForWhiteLesson,
  frenchAdvanceForWhiteLesson,
  frenchChainLesson,
  adamsAttackSicilian,
];
