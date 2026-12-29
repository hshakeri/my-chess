import { CurriculumLesson } from '../types/curriculum';
import { missedThreatLessons, freePieceLessons, hangingMoveLessons, allowedMateLessons } from './gameDrills';

/**
 * The study path: the core lessons grouped by the pattern they repeat, in the order to learn them.
 *
 * Each group holds lessons whose exercises and plans turn on the same idea, so the second and third
 * lessons of a group practise what the first one introduced, from the other colour or in another
 * opening. A group names the one question that catches the pattern at the board.
 *
 * Group order follows docs/game-analysis.md, which measured hoot65's archive with the Maia model:
 * the costliest board checks in recent games are a piece left where it can be taken, a threat not
 * answered and a free piece not taken, then allowing mate in one (rarer, but the costliest single
 * error). The path opens with those checks drilled on positions from hoot65's own games
 * (src/curriculum/gameDrills.ts), in the order they are made at the board: what the opponent's move
 * attacks, what can be taken, whether the move about to be played leaves anything to take, and
 * whether it allows mate. The openings start with what hoot65 plays most, the Italian and its one
 * shared plan, then the two loose-piece groups follow, then the king in
 * the centre (knight mates against a king that has not castled), the structure group and finishing
 * technique.
 */
export interface PatternGroup {
  id: string;
  title: string;
  /** The idea the lessons in the group repeat. */
  idea: string;
  /** The question to ask at the board before moving. */
  check: string;
  /** Lesson ids in study order. */
  lessonIds: string[];
}

export const patternPath: PatternGroup[] = [
  {
    id: 'pattern-what-does-it-attack',
    title: 'What does the last move attack?',
    idea:
      'Positions from your own recent games: the opponent\'s move attacked one of your pieces, and it stayed where it was. Move it, guard it, or take the attacker.',
    check: 'After every opponent move: what does it attack, and is that piece defended?',
    lessonIds: missedThreatLessons.map((l) => l.id),
  },
  {
    id: 'pattern-take-what-is-free',
    title: 'Take what is free',
    idea:
      'Positions from your own recent games: a piece of the opponent\'s could be won, because nothing defended it or something cheaper of yours attacked it, and it was not taken.',
    check: 'Before every move: is a piece of theirs undefended, or attacked by something cheaper?',
    lessonIds: freePieceLessons.map((l) => l.id),
  },
  {
    id: 'pattern-is-your-move-safe',
    title: 'Is your move safe?',
    idea:
      'Positions from your own recent games: nothing was in danger, and your move left a piece where it could be taken, because nothing defended it or something cheaper attacked it.',
    check: 'Before every move: after it, what could your opponent take?',
    lessonIds: hangingMoveLessons.map((l) => l.id),
  },
  {
    id: 'pattern-does-your-move-allow-mate',
    title: 'Does your move allow mate?',
    idea:
      'Positions from your own games: the game was still open, and your move let your opponent give mate on the next move.',
    check: 'Before every move: after it, which checks would your opponent have, and is one of them mate?',
    lessonIds: allowedMateLessons.map((l) => l.id),
  },
  {
    id: 'pattern-castle-d4-e5',
    title: 'Castle, d4, e5',
    idea:
      'One plan against 1...e5, whatever Black answers: castle, open the centre with d4, and push e5 when a knight stands on f6. It works against 3...h6, 3...Nf6 and 2...d6, and the Evans is the same idea with a pawn thrown in. The rook then comes to e1 against a king that is still on e8. One detail decides what to do next: with a black pawn on h6 a knight on g4 cannot go home, so h3 wins it; without that pawn it can, so guard e5 with Bf4.',
    check: 'Is Black\'s king still on e8? Then ask: can I castle, can I play d4, can I hit the f6 knight with e5?',
    lessonIds: ['lesson-italian-vs-h6', 'lesson-two-knights-d4', 'lesson-white-vs-philidor', 'lesson-evans-gambit-destruction'],
  },
  {
    id: 'pattern-c3-d4-sicilian',
    title: 'c3 and d4 against the Sicilian',
    idea:
      'Keep your 2.Nf3 and build the centre of the Italian: 3.c3, then d4, and the c-pawn takes back. When a knight comes to f6, look at d6. No black pawn there: push e5. A pawn there: 4.Be2, and the check on a4 guards e4 for you. The bishop goes to c4 when it hits something, a knight on d5 or f7 after ...e5. After ...e6 and ...d5 push e5, and you are in your French Advance.',
    check: 'A knight on f6: is there a black pawn on d6? And would a bishop on c4 hit something?',
    lessonIds: ['lesson-alapin-sicilian-centre', 'lesson-white-sicilian-nc6-e6'],
  },
  {
    id: 'pattern-one-chain',
    title: 'One chain, both sides',
    idea:
      'White pawns on d4 and e5 against d5 and e6: the French Advance, your Sicilian after ...e6, and the Caro-Kann Advance are one pawn chain. As White you guard its base: c3 and Nf3 hold d4, and the c1 bishop stays home while a queen on b6 looks at b2. The tip on e5 keeps the knight off f6, so look at h7. As Black you do the opposite: hit the base with ...c5, ...Nc6 and ...Qb6, with your bishop already outside the chain.',
    check: 'Who attacks d4, and who guards it? Does the queen on b6 also see b2?',
    lessonIds: ['lesson-white-vs-french', 'lesson-white-french-chain', 'lesson-black-caro-kann-advance'],
  },
  {
    id: 'pattern-line-up',
    title: 'Line up, then open the line',
    idea:
      'Put a piece opposite something valuable while the line is still closed, and then open it. Against 1...d6 and 1...g6 you castle long, and the rook on d1 looks at the queen on d8: when Black plays ...c5 or ...e5, take. The rook on h1 waits behind the h-pawn in the same way. In the Petrov the queen on e2 looks at the king on e8, with two knights in between: when Black\'s leaves, yours gives a discovered check from c6 and wins the queen.',
    check: 'Which of your pieces stands opposite the king or the queen, and what has to move to open the line?',
    lessonIds: ['lesson-white-vs-pirc-modern', 'lesson-white-vs-petrov'],
  },
  {
    id: 'pattern-three-moves-at-d4',
    title: 'Three moves at d4',
    idea:
      'One plan for the Sicilian as Black: ...g6, ...Bg7 and ...Nc6 all look at d4. White\'s d-pawn decides the rest. If it stays at home or stops on d3, play ...e6, ...Nge7 and ...d5. If it goes to d4 and a piece takes back there, play ...Nf6 and castle. If c3 prepares it, strike with ...d5.',
    check: 'Where is White\'s d-pawn, and is there a pawn on c3?',
    lessonIds: ['lesson-black-sicilian-quiet', 'lesson-black-sicilian-open', 'lesson-black-sicilian-c3'],
  },
  {
    id: 'pattern-caro-two-captures',
    title: 'Two captures in the Caro-Kann',
    idea:
      'Two moments decide most of your Caro-Kann games, and the answer to both is a capture. When White guards e4 with a knight or a pawn, take on e4: the knight that takes back is hit by ...Bf5. When h3 asks your bishop on g4, take on f3: the knight that guarded d4 is gone, and ...Nc6 hits the pawn.',
    check: 'Does White guard e4? Did h3 just ask the bishop on g4? Then look at the capture first.',
    lessonIds: ['lesson-black-caro-take-e4', 'lesson-black-caro-h3-question'],
  },
  {
    id: 'pattern-one-wall',
    title: 'One wall against 1.d4',
    idea:
      'Keep your 1...Nf6 and build the same wall every time: ...c6, ...d5, the bishop out to f5, then ...e6. Three questions find the exceptions. Is a knight on c3 before ...d5 is played? Then ...d5 at once, because e4 is coming. Has the c1 bishop left home? Then ...Qb6 hits b2, and a check on a5 may hit g5. Is there a pawn on c4 that e3 does not guard? Then take it. Against 1.c4 and 1.Nf3 the c-pawn moves first.',
    check: 'Knight on c3? Bishop gone from c1? Pawn on c4 without e3?',
    lessonIds: ['lesson-black-wall-vs-london', 'lesson-black-slav-wall', 'lesson-black-wall-vs-nc3-bg5', 'lesson-black-wall-vs-flank'],
  },
  {
    id: 'pattern-queen-takes-on-g4',
    title: 'The undefended piece on g4',
    idea:
      'Once e2 and f3 are empty, the queen on d1 sees g4; from a4 it sees g4 along an open fourth rank. A bishop or knight on g4 that nothing defends is simply taken: the answer is Qxg4 in both lessons.',
    check: 'Before a piece goes to g4 (or g5), or when one arrives there: does anything defend it?',
    lessonIds: ['lesson-scandinavian-refutation-drill', 'lesson-black-caro-bg4-timing'],
  },
  {
    id: 'pattern-king-in-the-centre',
    title: 'The king in the centre',
    idea:
      'A king that has not castled can be mated by a knight check. In Legal\'s mate nothing can take the knight on d5; against Nf3# in the Blackburne-Shilling the only piece that could take it is pinned. Against 1...Nc6 a knight on b5 eyes a check on c7 that forks king and rook, and against 2...f6 the queen checks on h5 along the diagonal the f-pawn opened, which is why, as Black against 2.e5 in the Caro-Kann, the f-pawn stays home; there the queen checks on a5 instead and takes the loose e5 pawn.',
    check: 'With a king still on e1 or e8: which knight checks are possible, and can each checking knight be taken?',
    lessonIds: [
      'lesson-white-vs-nimzowitsch',
      'lesson-white-vs-damiano',
      'lesson-black-caro-vs-e5-d3',
      'lesson-legals-mate',
      'lesson-blackburne-shilling-drill',
    ],
  },
  {
    id: 'pattern-caro-bishop-both-sides',
    title: 'The Caro-Kann bishop from both sides',
    idea:
      'The same Classical line twice: as Black the bishop goes f5, g6 and h7 ahead of the h-pawn, and as White Ng3 and h4 chase it to gain time. In the Exchange the bishop on f5 meets Bd3 by trading or going back to g6, and as White against 3...Bg4, h3 and g4 chase it. Against 2.Bc4 the loose bishop is White\'s: on b5 nothing guards it, and a queen check from a5 hits it.',
    check: 'When a piece is chased: where is its next safe square, and does the chasing move also develop?',
    lessonIds: ['lesson-black-caro-kann-classical', 'lesson-caro-kann-discipline-drill', 'lesson-black-caro-exchange', 'lesson-black-caro-vs-f4', 'lesson-black-caro-vs-bc4', 'lesson-white-vs-caro-kann'],
  },
  {
    id: 'pattern-finish-the-game',
    title: 'Finish the game',
    idea: 'With a queen or a rook against a lone king, keep it in a box on the edge, bring your king up, and give mate rather than stalemate. With a lone pawn, your king goes first and takes the opposition, and the pawn advances when your king guards its path.',
    check: 'Before a quiet move near the enemy king: does the king still have a legal move?',
    lessonIds: ['lesson-queen-cage-box-mate', 'lesson-rook-back-rank-mate', 'lesson-king-pawn-opposition', 'lesson-stalemate-catastrophes'],
  },
];

/** The study-path group a lesson belongs to, if any. */
export function patternGroupOf(lessonId: string): PatternGroup | undefined {
  return patternPath.find((g) => g.lessonIds.includes(lessonId));
}

/** The given lessons in study-path order; lessons outside the path keep their order at the end. */
export function inPatternOrder(lessons: CurriculumLesson[]): CurriculumLesson[] {
  const rank = new Map<string, number>();
  patternPath.flatMap((g) => g.lessonIds).forEach((id, i) => rank.set(id, i));
  return lessons
    .map((l, i) => ({ l, i }))
    .sort((a, b) => (rank.get(a.l.id) ?? 1000 + a.i) - (rank.get(b.l.id) ?? 1000 + b.i))
    .map(({ l }) => l);
}
