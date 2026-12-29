/**
 * Repertoire lines that have an authored interactive lesson. Lines without an entry open a
 * lesson built from the line itself (`lessonFromRepertoireLine`). A line maps to the lesson
 * that contains its moves, directly or by transposition.
 */
export const REPERTOIRE_LINE_TO_LESSON: Record<string, string> = {
  'white-scandi-refutation': 'lesson-scandinavian-refutation-drill',
  'white-italian-evans-gambit': 'lesson-evans-gambit-destruction',
  'white-italian-vs-h6': 'lesson-italian-vs-h6',
  'white-italian-two-knights': 'lesson-two-knights-d4',
  'white-sicilian-nc6': 'lesson-white-sicilian-nc6-e6',
  'white-sicilian-d6': 'lesson-alapin-sicilian-centre',
  'white-sicilian-e6': 'lesson-white-sicilian-nc6-e6',
  'white-vs-modern': 'lesson-white-vs-pirc-modern',
  'white-vs-pirc': 'lesson-white-vs-pirc-modern',
  'white-vs-petrov': 'lesson-white-vs-petrov',
  'white-vs-french': 'lesson-white-vs-french',
  'white-french-chain': 'lesson-white-french-chain',
  'white-vs-philidor': 'lesson-white-vs-philidor',
  // The Scotch line has no authored lesson on the plan's own move order: it is built from the line
  'black-caro-kann-advance': 'lesson-black-caro-kann-advance',
  'black-caro-kann-classical': 'lesson-black-caro-kann-classical',
  'black-sicilian-quiet': 'lesson-black-sicilian-quiet',
  'black-sicilian-open': 'lesson-black-sicilian-open',
  'black-sicilian-c3': 'lesson-black-sicilian-c3',
  'black-slav-wall': 'lesson-black-slav-wall',
  'black-wall-vs-london': 'lesson-black-wall-vs-london',
  'black-wall-vs-nf3-bf4': 'lesson-black-wall-vs-london',
  'black-wall-vs-nf3-c4': 'lesson-black-slav-wall',
  'black-wall-vs-nc3': 'lesson-black-wall-vs-nc3-bg5',
  'black-wall-vs-bg5': 'lesson-black-wall-vs-nc3-bg5',
  'black-wall-vs-english': 'lesson-black-wall-vs-flank',
  'black-wall-vs-reti': 'lesson-black-wall-vs-flank',
};
