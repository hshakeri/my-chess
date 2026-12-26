import { enumerateDecisions } from '../curriculum/builder';
import { CardService } from './cards';
import { readTacticStates, recordSolve } from './tacticsDeck';
import type { RematchPosition } from './rematch';

/** Rate the position where it also lives: the drill's review card, or the tactics deck. */
export async function rateElsewhere(p: RematchPosition, won: boolean, san: string, ms: number, hinted: boolean): Promise<void> {
  if (p.tactic) {
    recordSolve(readTacticStates(), p.tactic.id, won, ms);
    return;
  }
  if (!p.lesson) return;
  try {
    const [card] = await CardService.ensureCards(enumerateDecisions(p.lesson));
    if (!card) return;
    const now = Date.now();
    const rating = CardService.inferRating({
      wrongFirstTry: !won,
      hintLevel: hinted ? 1 : 0,
      responseMs: ms,
      meanMs: card.responseStats?.meanMs ?? 0,
      state: card.state,
      retrievability: CardService.retrievability(card, now),
      reps: card.reps,
    });
    await CardService.review(card.id, rating, {
      now,
      responseMs: ms,
      hintLevel: hinted ? 1 : 0,
      wrongSan: won ? undefined : san,
      lessonId: p.lesson.id,
      sessionId: 'rematch',
    });
  } catch (err) {
    console.warn('Could not rate the review card:', err);
  }
}
