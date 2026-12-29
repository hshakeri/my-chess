# Where hoot65's points go: the archive analysed with the Maia simulator

**Question.** Across all of hoot65's Chess.com games, weighted toward recent ones, which simple
changes would gain the most points? And in what order should the lessons be studied?

**Data.** All 4,101 games in the Chess.com archive on 2026-11-01 (2,563 blitz, 1,107 rapid,
427 bullet, 4 daily). The 4 daily games are left out. A game's weight halves every 180 days, so the
436 rapid games of 2026 (10 minutes, no increment, rating 872 to 1151) carry most of the weight and
the 2022-2025 blitz games add evidence about habits.

**Method.** The toolkit is in `scripts/game-analysis/` (its README has the commands).

1. Maia, the human-move model the app already uses for play, scored all 230,051 positions. Maia
   is conditioned on both players' ratings, so its value head gives the expected score for players
   of those ratings. The change in hoot65's expected score across a move is what that move cost or
   gained.
2. Every move was described with checks a player can make at the board: was a piece left where it
   can be taken, was a threat ignored, was a free piece or a mate in one missed, how much time was
   left and how much was spent.
3. A two-stage learning step found the situations that cost points. A context model (gradient
   boosting on game stage, evaluation and material, fitted on both players' moves) predicts what a
   typical move costs in each situation. A shallow regression tree on the checks a player controls
   then explains what the context model cannot; its splits are the rules. Every rule was also
   compared with the opponents, who are players of the same rating in the same games.
4. For every recent decision, Maia's six most likely human moves were scored. A rule's gain is the
   expected score of the best of those moves minus that of the move played, summed over the
   positions where the rule applies and divided by the number of games.
5. The simulator replayed recent positions where each rule applied: Maia played both sides forward
   at their ratings, once after the move played and once after the better move, and the outcomes
   were compared.

Maia was trained on Lichess games, so Chess.com ratings were raised by 400 points before being
passed to it.

## The tweaks, ranked

Points per 100 games if the tweak is applied every time it applies (one point per 100 games is
about 7 rating points near a 50% score). The board checks overlap: together they are worth about
10 points per 100 games, roughly 70 rating points, if applied every time.

| Tweak | How often it applies | Points per 100 games |
|---|---|---:|
| Before every move, check that nothing you leave can be taken for free | 1.2 times a game | 5.7 |
| After every opponent move, ask what it attacks, then move or guard that piece | 1.3 times a game | 4.1 to 4.9 |
| Before every move, look for an enemy piece that nothing defends, and take it | 1.1 times a game | 2.6 to 3.6 |
| Keep pace with the clock: play prepared opening moves at once, cap a think at 30 seconds | 8% of games are lost on time | 3.1 |
| Do not resign unless a rook or more down | 11% of games are resigned that early | 1.7 |
| Before every move, check whether the opponent has a mate in one | once in 7 games | 1.3 to 1.8 |

Two thirds of the pieces left where they can be taken were already attacked before the move, so
the second check catches most of the first. The clock figure assumes hoot65 would lose on time only
as often as the opponents do (1.6% of games instead of 8.1%). The resignation figure is Maia's
expected score in the positions where hoot65 resigned while down less than a rook.

## Results

**hoot65 errs like the opponents, move for move.** Per move, blunders and mistakes come at the
same rate and cost as for the opponents (players of the same rating in the same games). Neither
side loses much in the first ten moves. The points are lost in the middlegame and endgame.

**Two things are specific to hoot65: the clock and resignations.** In the 10-minute games:

| Clock (weighted means) | hoot65 | Opponents |
|---|---:|---:|
| Seconds per move, moves 1-10 | 8.1 | 5.7 |
| Seconds per move, moves 11-30 | 13.9 | 11.4 |
| Thinks over 30 seconds per game | 2.3 | 1.3 |
| Clock left after move 30 | 4:01 | 5:20 |
| Moves played under 60 seconds, per game (90-day half-life) | 1.21 | 0.39 |

In the last year, 8.1% of hoot65's (weighted) games were lost on time and 1.6% were won on time.
Almost half of the time losses (16 of 38 games, 3.8% of all games by weight) came from positions
Maia scores as better for hoot65, at a median of move 45. Separately, hoot65 resigned 28.6% of the
games. In the 5% of games resigned while down at most 3 points of material, Maia still gave hoot65
about 17% expected score.

**The board checks that cost the most.** A gain is what playing the best of Maia's six likeliest
moves would add where the check applies. Taking the best of six noisy estimates looks better than
the move played even when nothing was wrong, so the value-head column subtracts what the same
calculation gives on quiet moves at the same stage of the game (0.02 to 0.03 per move). The
simulator played 12 games from each of 368 recent positions, once after the move played and once
after the better move, for 14 half-moves, and Maia scored where each game stood. Its games are independent of the
estimate that chose the better move, so it needs no such correction: on 80 quiet positions the
better move gained nothing (-0.002 ± 0.012 per move), which confirms the bias. On the positions where
a check applied, the two estimates agree:

| Check | Per game | A better move exists | Value head, points per 100 games | Simulator, points per 100 games (± 1 se) |
|---|---:|---:|---:|---:|
| Leaves a minor piece or more where it can be taken | 1.16 | 63% | 5.7 | 5.7 (± 1.6) |
| Leaves a threatened piece where it is | 1.30 | 64% | 4.9 | 4.1 (± 1.5) |
| Does not take a free piece | 1.10 | 56% | 2.6 | 3.6 (± 1.1) |
| Allows mate in one | 0.14 | 72% | 1.3 | 1.8 (± 0.3) |

The regression tree found the same order on its own: its first split is a minor piece or more left
where it can be taken, its second is allowing mate in one. The opponents make each of these errors
about as often as hoot65 does, so these gains are what anyone at this rating leaves on the board.
Giving checks that capture nothing is the one board habit hoot65 has more than the opponents (2.1
against 1.7 a game), but it costs little (about 2 points per 100 games, within the noise).

**Openings are not where the points are.** After removing the selection bias, no recurring opening
position in the last year is worth even 0.005 points per game: the moves played there are as good
as Maia's likely alternatives for players of this rating. The openings cost time instead (24
seconds more than the opponents by move 10), which is what the lessons can save.

**How the games end (checked 2026-11-02).** In the 301 seed games of 2026, hoot65 resigned 89
times, 42 of them with less than a rook's worth of material down on the board. Stockfish 19
(depth 16) calls 41 of those 42 positions lost: 34 at five pawns or worse and 7 with a forced mate
against, 4 of them mate in one. Maia's value head, at the two players' ratings, still gives hoot65
a mean expected score of 16% in them (median 13%), close to the archive's 17%: the case for
playing on is practical, not objective, since the opponent still has to win the game. The four
mate-in-one positions are left out of the Diagnostics list (`src/analytics/endings.ts`). Over the
whole archive, 24 games ended in stalemate, 20 of them with hoot65 three points or more ahead and 22
of them by hoot65's own move; none since 2024-11.

**Habits measured before building them (2026-11-02).** Three habits the roadmap proposed were
checked in the archive first:

- *Trading pieces when ahead.* In the 1,634 games where hoot65 was three points of material ahead
  after move 8, the score was about 82% whenever the lead was still there ten moves later, with or
  without trades, and 35% in the 27% of games where it was gone. Keeping the lead is what matters;
  the scorecard counts that instead.
- *The king in the centre in the endgame.* In 751 endgames (no queens, at most a rook and two minor
  pieces a side), a king that reached c3-f6 within ten moves went with no better score: 43% against
  44% in level endgames, 54% against 65% when ahead. Not on the scorecard.
- *Fast moves at critical moments.* In the 27,608 moves of the 10+0 games from move 6 on, a move
  costing 0.2 or more of Maia's expected score came 3.0% of the time after under 3 seconds and 4.3%
  after over 30 seconds (3.4% against 5.3% in positions with a threat, a check or a capture just
  made). Quick moves are not the costly ones, so there is no flag for them.

**The tactics deck.** `tactics.mjs` scanned the 1,118 moments of the archive where a move cost its
player 0.3 or more of Maia's expected score (either player, the other not already clearly winning):
Stockfish 19 finds one clearly winning reply in 725. After the picks and a deeper check, the app's
deck holds 234 of them, and 24 quiet control positions where nothing was to be won
(`tactics-quiet.mjs`: 24 of 195 such positions scored). Maia's players of the game's ratings find
the winning move a median 70% of the time.

**King and pawn against king.** An exact retrograde solver of the ending
(`scripts/game-analysis/kpk-solve.mjs`) checked the 15 archive games in which hoot65 had a lone
pawn against a lone king: 13 were won positions when the ending arose and hoot65 won 6 of them.
Four of the other seven ended in stalemate after the pawn promoted, and three lost the win with a
wrong king or pawn move. The ending is rare (about one game in 270), so it ranks below the board
checks.

## The lesson order

The default lesson list ("My Lessons"), the phone picker and Part I of the lesson book follow
`src/curriculum/patternPath.ts`: after the drill sets from the games, six groups whose lessons repeat one pattern, so the second and
third lesson of a group practise what the first introduced, often from the other colour. Each group
heading shows the check that catches the pattern at the board.

0. **Castle, d4, e5** (since 2026-12-25, and first because hoot65 plays it most). The Italian against
   3...h6, the Two Knights, 2...d6, and the Evans. One plan against 1...e5; the pawn on h6 decides whether
   a knight on g4 is trapped (h3) or can go home (Bf4 guards e5).
   After it stand **c3 and d4 against the Sicilian** as White and **Line up, then open the line** (the Pirc, the Modern and
   the Petrov), then **One chain, both sides**
   (the French Advance, the French chain, the Caro-Kann Advance), then the Sicilian as Black, "Three moves at d4", and since 2026-12-27 **Two captures in the
   Caro-Kann**: take on e4 when White guards it, take on f3 when h3 asks the bishop. Then **One wall against
   1.d4**: the London, 2.c4, 2.Nc3 and the quiet moves, 1.c4 and 1.Nf3.
1. **The undefended piece on g4.** The Scandinavian drill and the Caro-Kann lesson on when ...Bg4 is safe. The
   answer is Qxg4 in both.
2. **The king in the centre.** Legal's mate and the Blackburne-Shilling drill: knight mates against a king that has not castled.
3. **The Caro-Kann bishop from both sides.** The Classical as Black, then the same line as White.
4. **Finish the game.** Mate with the queen, mate with the rook (rook on the seventh, king to the
   sixth, a waiting move, mate on the back rank), and mate rather than stalemate.

The first two groups train the most expensive checks in the games: a piece left where it can be
taken, a threat not answered, a free piece not taken. The third trains the costliest single error,
allowing mate in one.

## The Italian in the last year's games

What the last year's 544 games (25 December 2025 to 25 December 2026) show about hoot65's most played
opening, by position. Evaluations are Stockfish 19's, depth 16 to 24.

| Position | Games | Points | hoot65 played | Better |
|---|---|---|---|---|
| 3...h6 4.O-O Nf6 | 22 | 9 | 5.Re1 in 7 (2 points), 5.d4 in 15 (7) | 5.d4 (+0.6 against +0.2) |
| ... 5.d4 exd4 6.e5 Ng4 | 5 | 1 | 7.Re1 in all, then 8.Nxd4 in 3, 8.Re4 against ...Bc5 | 8.h3 (+2.6 to +4), or 8.exd6+ if the d-pawn moved (+4.7) |
| 3...Nf6 4.d4 exd4 5.O-O Bc5 | 10 | 3 | 6.e5 in 6, 6.b4 in 3, 6.Re1 in 1 | 6.e5 (+0.2 against -0.9 and -0.8) |
| ... 6.e5 Ng4 | 4 | 1 | 7.Bg5 in all | 7.Bf4 (+0.6 against 0.0) |
| ... 5...Nxe4 6.Re1 d5 | 3 | 2 | 7.Nxd4 in all | 7.Bxd5 (-0.1 against -0.9) |
| 3...Bc5 | 20 | 11 | 4.b4 in 12 (9 points), 4.O-O in 6 (1) | about equal by the engine; the points decide |
| Evans, 7.O-O dxc3 | 6 | 5 | 8.Bxf7+ in all | right: +1.5, 8.Qb3 +1.0 |
| 3...Nd4 4.Nxd4 exd4 | 4 | 0 | 5.Qf3 in all | 5.O-O |
| 2...d6 3.Bc4 Bg4 4.h3 Bxf3 5.Qxf3 Nf6 | 2 | 1 | 6.g4, 6.d3 | 6.Qb3 (+1.7) |

## The Sicilian in the last year's games

hoot65 has played 1...c5 since 8 November 2026. By position, over the same 544 games:

| Position | Games | Points |
|---|---|---|
| 1.e4 c6 (the Caro-Kann, for comparison) | 96 | 50.5 |
| 1.e4 d6 | 60 | 29 |
| 1.e4 c5 | 35 | 16.5 |
| ... 2.Nf3 | 15 | 5.5 |
| ... 2.Nf3 g6 3.d4 | 7 | 2.5 |
| ... 2.Bc4 | 10 | 6 |
| ...g6, ...Bg7, ...e6 and ...Ne7 with White's d-pawn not yet on d4 | 13 | 9 |

The set-up does well while the centre stays closed and badly once White plays d4, where ...e6 leaves a hole
on d6. The lessons keep the set-up for the first case and teach ...Nc6 and ...Nf6 for the second. 35 games
are too few to say that the Sicilian is worse than the Caro-Kann.

## The Caro-Kann in the last year's games

All 96 games (50.5 points), the first twelve moves of each, scored move by move with Stockfish 19 at depth
16 to 20. By position:

| Position | Games | Points |
|---|---|---|
| 2.Nf3 | 28 | 18 |
| 2.d4 d5 3.e5 | 19 | 11.5 |
| 2.Bc4 | 10 | 6.5 |
| 2.d4 d5 3.exd5 | 7 | 4 |
| 2.d4 d5 3.Nc3 or 3.Nd2 | 8 | 1 |
| 2.Nc3 | 5 | 1 |
| 2.f4 | 5 | 0 |
| 2.d3 | 5 | 2 |

What was missed, and what the lessons teach:

- **White guards e4: take it.** hoot65 took in 1 of the 8 games with a knight on c3 or d2. The other 7
  brought 1 point. 3...Nf6 4.e5 (4 games, no point) is -1.4 for Black; taking is about -0.3.
- **h3 asks the bishop on g4: take on f3.** 28 positions with a knight on f3; Stockfish's first choice was to
  take in 20 of them. hoot65 went back to h5 in 20 and took in 5. The points do not show the difference (10
  in the 20, 1 in the 5), so the reason for the lesson is the engine's verdict, not the score.
- **A loose piece on b5 or a4: look for a queen check.** Five chances in the year, none taken; three are
  exercises now, and one was already.

## 1.d4 as Black in the last year's games

56 games, 25 points; 51 of them with 1...Nf6. The first twelve moves of each were scored with Stockfish 19 at depth
16 to 20. White's second move after 1.d4 Nf6:

| White's second move | Games | Points |
|---|---|---|
| 2.Bf4 (London) | 21 | 10 |
| 2.c4 | 11 | 3 |
| 2.Nc3 | 8 | 4 |
| 2.Nf3 | 5 | 3 |
| 2.Bg5 | 4 | 2 |
| 2.e3 | 2 | 0 |

- By set-up within six moves: a pawn on d6 in 37 games (19 points), pawns on c6 and d5 in 8 (2 points), neither
  in 11 (4 points). Eight games are too few to judge the wall by.
- After twelve moves 28 games stood at half a pawn or more against hoot65; they brought 6 points.
- **2.Nc3 c6 allows 3.e4** (Stockfish -0.9): 6 of the 8 games, 2 points. 2...d5 is level.
- **2.c4 c6 3.Nc3:** 3...d5 -0.2, 3...d6 -0.8, 3...Qa5 -0.9.
- **The fifth rank.** A queen on a5 sees a white piece on g5 or e5 once the pawns are out of the way. Two games
  missed ...e4 or the capture on g5 (about +5), one a pawn on e5 (+1.7).
- **Two steps for the e-pawn.** ...e5 against a bishop on f4, then ...e4 with a fork on d3 and f3: missed in two
  games (+3 to +5).

## White against the Sicilian in the last year's games

26 games, 11 points: 2.Nf3 in 22 (9 points), 2.Bc4 in 4 (2 points), never 2.c3 or 3.c3. The first twelve moves were scored
with Stockfish 19 at depth 16 to 20.

| After 2.Nf3 | Games | Points |
|---|---|---|
| 2...Nc6 | 11 | 6 |
| 2...d6 | 5 | 1 |
| 2...e6 | 4 | 1 |
| 2...a6 | 1 | 1 |
| 2...g6 | 1 | 0 |

- With the bishop on c4 by move three: 22 games, 11 points. The other four games brought none.
- After twelve moves 11 games stood at a pawn and a half or more against hoot65; they brought 1 point. The causes are
  single moves, not the opening: a queen or a piece left where it could be taken, 4.Bxf7+ without a follow-up.
- Stockfish on 3.c3 and 3.Bc4: about the same against 2...Nc6 (+0.1 and 0.0) and 2...d6 (0.0 both).
- Missed: mate in one with Nxf6 behind a hanging queen, 7.Nxe5 (+4.8), 8.Qb3 (+2.8), 5.Bxf7+ with a loose bishop on
  g4 (+2.4). All four are exercises now.

## White against the Pirc, the Modern and the Petrov in the last year's games

| Defence | Games | Points |
|---|---|---|
| 1...g6 | 12 | 8 |
| 1...d6 | 10 | 6 |
| 2...Nf6 (Petrov) | 5 | 2 |

- Against 1...d6 and 1...g6 hoot65 has one set-up, Nc3, d4, Be3, Qd2 and O-O-O: 16 games, 10 points; with h4 in it 9
  games, 7 points. Stockfish gives it +0.7 to +1.1.
- What it lost to: ...Ng4 answered by Bf4 instead of Bg5, a free pawn on b5 left alone, ...c5 not taken with the rook on
  d1. Missed: 11.e5 (+4.9), 12.gxf3 (+3.1).
- The Petrov: 3.Nxe5 in all five games, then another fourth move each time than the best one. 4.Qe2 after 3...Nxe4 (+0.5,
  and the natural replies lose the queen), 4.Nxc6 after 3...Nc6 (+1.9). Missed: 7.Qxe5+ (+4.9).

## The French, and its pawn chain, in the last year's games

1...e6: 17 games, 7.5 points. 2.Nc3 10 games (5 points), 2.Nf3 5 (half a point), 2.d4 1 (1), 2.Bc4 1 (1). The lesson's
2.d4 was played once.

The French chain itself, White pawns on d4 and e5 against d5 and e6, stood on the board in 19 games within twelve moves:
12 points.

| How it came about | Games | Points |
|---|---|---|
| 1...d5 2.e5 | 9 | 6 |
| 1...c6 | 5 | 3 |
| 1...Nc6 | 2 | 1 |
| 1...e6 | 2 | 1 |
| 1...g6 | 1 | 1 |

As Black the same chain stood against hoot65 in 35 games, 19.5 points, 33 of them Caro-Kanns. The natural
5...cxd4 6.cxd4 Bb4+ 7.Nc3 Nge7 8.Bd3 O-O loses to 9.Bxh7+ (+5.2). Missed in a game: 12.Bxf6 (+7.0).

## Drills from the games

The study path now opens with four drill sets made from hoot65's own positions
(`src/data/game_drills.json`, picked by `scripts/game-analysis/drills.mjs` and vetted by Stockfish 19
with `scripts/game-analysis/verify-drills.mjs`), in the order the checks are made at the board. The
first three come from a scan of the last year (144 candidates; 92 sound by Stockfish, see below):

1. **What does the last move attack?** Sixteen positions (March to October 2026) where the
   opponent's move put a piece in danger (a minor piece or more, undefended or attacked by something
   cheaper) and hoot65 left it there: five queens, four rooks, four knights and three bishops. In
   fourteen of the games the opponent took it on the next move.
2. **Take what is free.** Sixteen positions (May to October 2026) where an enemy piece could be won
   and hoot65 did not take it: nine knights, three queens (one on d1, attacked by a bishop on g4),
   three bishops and a rook. Seven came right after the opponent had taken a piece, so the free
   piece was a recapture.
3. **Is your move safe?** Sixteen positions (August to October 2026) where nothing of either side
   was in danger until hoot65's own move left a piece where it could be taken: seven bishops, six
   knights, two rooks and a queen. Seven of those moves took a pawn and gave up the piece for it:
   three bishop captures on f7, knights on a6 and d4, and rooks on g3 and e5. In ten of the games
   the opponent took the piece on the next move.
4. **Does your move allow mate?** Sixteen positions where hoot65's own move let the opponent give mate
   at once, while the game was still open: Maia's expected score between 15% and 85%, and Stockfish
   19 no worse than -2.5 for hoot65 before the move. Allowed mates are rarer than loose pieces, so
   this scan reaches back to January 2024 (54 positions, 22 of them in open games; the sixteen newest
   are used, from 2024-06-08 to 2026-10-10). Twelve of the mates were by the queen and four by a
   rook; the opponent found the mate in fifteen of the sixteen games. In ten of the positions hoot65
   stood five pawns or more ahead by Stockfish's count (once with a forced mate of their own) before
   the move that allowed it.

Each position is a one-decision lesson with its own review card. The opponent's last move is
replayed first, then every move that keeps the material (threats, safe moves, moves that allow no
mate) or wins it (free pieces) is accepted, measured by a material search over every legal move and
checked again one ply deeper. Stockfish 19 then vetted every candidate (depth 16, the picks again at
18, `scripts/game-analysis/verify-drills.mjs`): it dropped the positions from games that were already
lost (below -2.5 for hoot65; 39 of the 144 threat, free and hang candidates), those where the move
played cost less than 1.5 pawns (7), those left with no sound answer or no capture to replay (4), and
two whose facts the app's own tests reject (a capture that is taken straight back, an answer that no
longer saves the attacked piece); and it cut the accepted moves to those within 1.5 pawns of its best
move or still winning by 3 pawns, best first. Of the 36 drills on the path before, 27 survived: seven
came from games that were already lost (in one of them the move played was even Stockfish's first
choice), one cost less than 1.5 pawns at depth 18, and one gave way to a later position of the same
game. In the mate set the cut removed 44 of the moves the material search had accepted: each stops
the mate in one but scores at least 1.5 pawns below Stockfish's best and below +3 (in one position
four of them let a lead of 8.8 pawns fall to about 0). A wrong move that passes the drill's check
(it saves the piece, leaves nothing to take, or stops the mate) is told so, and that a stronger move
exists; the others get the drill's question again.
Playing the move from the game shows what it cost: the capture that followed (or the mate) is
played out on the board. The sixteen newest positions of each kind are kept, one per game (the
threat set has no more sound positions than that); the book prints the newest twelve of each on one
sheet. Re-run the scan, the vetting and `pick` as more games are played.

## Mistakes from new games

The drill sets stop at the end of October 2026. Later games feed Rematch without a new analysis: the app
reads them from Chess.com and looks for mistakes itself (`src/analytics/mineGame.ts`), with Stockfish 19
in its lite single-threaded build. For each game it scores every position (depth 11). Where a move of
hoot65's gave up 1.5 pawns or more, in a game that was not lost before it (-2.5) nor still easily won
after it (+3), simple board checks ask what a player could have seen: a mate allowed, a piece to take, a
threat left standing, a piece left hanging, or else one clearly winning move (or a mate in three or
fewer) that was missed. Only then is every legal move scored (depth 12); an answer passes the board
check and comes within 1.5 pawns of the best move or still wins by 3, and any move within half a pawn of
the best is right as well. A mistake that is none of these is left out: there would be no question to
ask about it. At most one position of each kind is kept per game, the costliest.

Two earlier versions show why the engine is there. The material search of the drill scan, run on the
moves Maia flagged, found 22 positions in 177 games (October to December 2026), and the full Stockfish
found a flaw in 11 of them: an answer that loses, or a game that was lost already. With the lite engine
checking those finds, 19 were left. With the lite engine looking for the mistakes too, there are 68, at
about three seconds a game. The full Stockfish 19 (depth 16, up to 20 seconds a position) then scored
every legal move of all 68: each one was a real mistake (at least one pawn), the main answer was never
more than two pawns below the best move unless it still won by three, 340 of the 362 accepted answers
met the same bar, one position was below -3 for hoot65 before the move, and in one a move as good as the
best was refused. A rule added after that check leaves out wins missed while in check (3 of the 68).

The positions the app ships with (`src/data/recent_mistakes.json`, from the 114 games of 31 October to
25 December 2026) come from the same finder, and the full Stockfish had to agree with each find
and set its answers (`scripts/recent-mistakes.ts`). There are 44: 19 missed wins, 13 pieces
left hanging, 8 free pieces not taken, 3 threats missed and 1 mate allowed. Five of the 13 hanging
pieces took a pawn first, three of them a bishop on f7, the same mistake as in the archive's third set.

On 26 December the engine wrapper was corrected: a move that led at the first depth and then dropped out of
the top few kept its first score and could come back as the best (5.Bb5+ in a Scandinavian, +5.7 instead of
about 0). A second run with the correction found 39 of the 42 again and two new missed wins. The three it did
not find were scored once more by the full Stockfish (depth 22) and are sound, so they stay.
