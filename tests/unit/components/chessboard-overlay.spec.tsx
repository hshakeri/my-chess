import { describe, it, expect } from 'vitest';
import { renderToString } from 'react-dom/server';
import { Chessboard, MAX_BOARD_CUES } from '../../../src/components/Chessboard';
import { RulesEngine } from '../../../src/engine/rules';

function renderBoard(props: Partial<React.ComponentProps<typeof Chessboard>> = {}) {
  const engine = new RulesEngine();
  return renderToString(
    <Chessboard board={engine.getBoard()} position={engine.getPosition()} interactive={false} {...props} />
  );
}

describe('Chessboard coaching overlay (arrows and highlights)', () => {
  it('renders no overlay when there are no cues', () => {
    const html = renderBoard();
    expect(html).not.toContain('data-overlay="cues"');
    expect(html).toContain('data-square="e4"');
  });

  it('draws an arrow and a highlight in an 8x8 viewBox without touching the square grid', () => {
    const html = renderBoard({
      arrows: [{ from: 'c3', to: 'd5', color: 'red' }],
      highlights: [{ square: 'f7', color: 'yellow' }],
    });
    expect(html).toContain('data-overlay="cues"');
    expect(html).toContain('viewBox="0 0 8 8"');
    expect(html).toContain('pointer-events-none');
    expect(html).toContain('data-arrow="c3d5"');
    expect(html).toContain('data-square-cue="f7"');
    // Grid contract used by the E2E suite is intact: 64 squares
    expect((html.match(/data-square="/g) || []).length).toBe(64);
  });

  it('places arrow endpoints at square centres and respects the board orientation', () => {
    // From White's side: c3 is file index 2, rank index 5 (ranks 8..1) -> centre (2.5, 5.5)
    const white = renderBoard({ arrows: [{ from: 'c3', to: 'd5' }] });
    expect(white).toMatch(/x1="2\.5"/);
    expect(white).toMatch(/y1="5\.5"/);
    // From Black's side the same square is mirrored: file index 5, rank index 2 -> centre (5.5, 2.5)
    const black = renderBoard({ orientation: 'b', arrows: [{ from: 'c3', to: 'd5' }] });
    expect(black).toMatch(/x1="5\.5"/);
    expect(black).toMatch(/y1="2\.5"/);
  });

  it('numbers a hint\'s arrows in their own colours, and lets the hint show more than three', () => {
    const arrows = ['e2e4', 'd2d4', 'g1f3', 'c2c4'].map((s, k) => ({ from: s.slice(0, 2), to: s.slice(2), color: '#6fa83a', label: String(k + 1) }));
    const html = renderBoard({ arrows, maxArrows: 4 });
    expect([...html.matchAll(/data-arrow-label="(\d)"/g)].map((m) => m[1])).toEqual(['1', '2', '3', '4']);
    expect(html).toContain('stroke="#6fa83a"');
    // The arrowhead's id must be usable in url(#...)
    expect(html).toMatch(/marker-end="url\(#arrowhead-[^#)]+\)"/);
  });

  it('keeps the numbers of arrows on one line apart: one step and two steps of a pawn, two bishop moves on a diagonal', () => {
    const numbers = (moves: string[]) => {
      const html = renderBoard({ orientation: 'b', maxArrows: 4, arrows: moves.map((s, k) => ({ from: s.slice(0, 2), to: s.slice(2), label: String(k + 1) })) });
      return [...html.matchAll(/data-arrow-label="(\d)"><circle cx="([\d.]+)" cy="([\d.]+)"/g)].map((m) => ({ x: Number(m[2]), y: Number(m[3]) }));
    };
    for (const moves of [['d8b6', 'd7d6', 'g7g6', 'd7d5'], ['d7d5', 'd7d6'], ['c8g4', 'c8f5'], ['e2e4', 'd2d4', 'e2e3', 'd2d3']]) {
      const at = numbers(moves);
      expect(at, moves.join(' ')).toHaveLength(moves.length);
      at.forEach((p, i) => at.slice(i + 1).forEach((q) => expect(Math.hypot(p.x - q.x, p.y - q.y), moves.join(' ')).toBeGreaterThanOrEqual(0.4)));
    }
  });

  it('puts a move\'s mark on the corner of its square, inside the board at the edge', () => {
    const html = renderBoard({ badge: { square: 'h8', sign: '!!', color: '#1baca6' } });
    expect(html).toContain('data-badge="!!"');
    expect(html).toContain('data-badge-square="h8"');
    expect(html).toMatch(/cx="7\.72" cy="0\.28"/);
    expect(renderBoard({ badge: null })).not.toContain('data-overlay');
  });

  it('caps the number of cues so coaching stays sparse', () => {
    const arrows = ['a1a2', 'b1b2', 'c1c2', 'd1d2', 'e1e2'].map((s) => ({ from: s.slice(0, 2), to: s.slice(2) }));
    const html = renderBoard({ arrows });
    expect(MAX_BOARD_CUES).toBe(3);
    expect((html.match(/data-cue="arrow"/g) || []).length).toBe(3);
  });

  it('ignores cues on squares that do not exist', () => {
    const html = renderBoard({ arrows: [{ from: 'z9', to: 'e4' }], highlights: [{ square: 'i1' }] });
    expect(html).not.toContain('data-cue="arrow"');
    expect(html).not.toContain('data-cue="highlight"');
  });
});
