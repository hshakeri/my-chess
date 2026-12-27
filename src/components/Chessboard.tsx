import React, { useState, useMemo, useId, useEffect, useLayoutEffect, useRef } from 'react';
import {
  Square,
  PieceInfo,
  PieceColor,
  ChessPosition,
} from '../types/chess';
import { ChessPiece } from './ChessPiece';
import { PromotionModal } from './PromotionModal';

/**
 * Semantic cue colours for coaching overlays:
 * red = attacker to target / the move that went wrong, green = the plan move,
 * yellow = a weak or key square, blue = a defender or supporting piece.
 */
export type BoardCueColor = 'green' | 'red' | 'yellow' | 'blue';

export interface BoardArrow {
  from: string;
  to: string;
  /** One of the cue colours, or any CSS colour (a hint's arrow has the colour of its mark). */
  color?: BoardCueColor | (string & {});
  /** A short label on the arrow: a hint's place in the order. */
  label?: string;
}

/** A sign in the corner of a square: the mark of the move that went there. */
export interface BoardBadge {
  square: string;
  sign: string;
  color: string;
}

export interface BoardHighlight {
  square: string;
  color?: BoardCueColor;
}

/** At most this many arrows and this many highlights are drawn (sparse cues), unless `maxArrows` allows more. */
export const MAX_BOARD_CUES = 3;

type Point = { x: number; y: number };
const LABEL_RADIUS = 0.2;

/**
 * Where the number of each arrow goes, in squares: past the middle, where two arrows from one square or to one
 * square are apart, and ahead of a short arrow, which it would cover. The shortest arrow chooses first; a longer
 * one on the same line (d7-d5 over d7-d6) moves its number along when the place is taken.
 */
export function labelPlaces(arrows: Array<{ from: Point | null; to: Point | null } | null>): Array<Point | null> {
  const length = (k: number) => {
    const a = arrows[k];
    return a?.from && a.to ? Math.hypot(a.to.x - a.from.x, a.to.y - a.from.y) : 0;
  };
  const places: Array<Point | null> = arrows.map(() => null);
  const order = arrows.map((_, k) => k).filter((k) => length(k) > 0).sort((a, b) => length(a) - length(b));
  for (const k of order) {
    const { from, to } = arrows[k] as { from: Point; to: Point };
    const len = length(k);
    const ahead = 1 + 0.27 / len;
    const options = (len < 1.5 ? [ahead, 0.55] : [0.55, ahead, 0.75, 0.35]).map((t) => ({ x: from.x + (to.x - from.x) * t, y: from.y + (to.y - from.y) * t }));
    const free = (p: Point) => places.every((q) => !q || Math.hypot(p.x - q.x, p.y - q.y) >= LABEL_RADIUS * 2);
    places[k] = options.find(free) ?? options[0];
  }
  return places;
}

const CUE_FILL: Record<string, string> = {
  green: '#15803d',
  red: '#dc2626',
  yellow: '#ca8a04',
  blue: '#2563eb',
};

export interface ChessboardProps {
  board: (PieceInfo | null)[][];
  position: ChessPosition;
  orientation?: PieceColor;
  lastMove?: { from: Square; to: Square } | null;
  onMove?: (move: { from: Square; to: Square; promotion?: 'q' | 'r' | 'b' | 'n' }) => void;
  interactive?: boolean;
  getLegalMovesForSquare?: (square: Square) => Array<{ to: Square; san: string; promotion?: string }>;
  customSquareStyles?: Record<string, string>;
  /** Coaching arrows drawn as an SVG overlay (first three are used). */
  arrows?: BoardArrow[];
  /** Coaching square highlights drawn as an SVG overlay (first three are used). */
  highlights?: BoardHighlight[];
  maxArrows?: number;
  badge?: BoardBadge | null;
  /** When set, a click on any square answers a board question (CL-5) instead of moving a piece. */
  onSquarePick?: (square: Square) => void;
  className?: string;
}

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'] as const;
const RANKS = ['8', '7', '6', '5', '4', '3', '2', '1'] as const;

const GLIDE_MS = 190;
/** A new position (another puzzle, a jump in the tree) changes more squares than any single move does. */
const MOST_SQUARES_A_MOVE_CHANGES = 4;

/** The pieces that went from one square to another between two boards: one move, or its undoing. */
export function piecesMoved(before: Map<Square, PieceInfo>, after: Map<Square, PieceInfo>): Array<{ from: Square; to: Square }> {
  const same = (a?: PieceInfo, b?: PieceInfo) => a?.type === b?.type && a?.color === b?.color;
  const squares = new Set<Square>([...before.keys(), ...after.keys()]);
  const changed = [...squares].filter((s) => !same(before.get(s), after.get(s)));
  if (changed.length === 0 || changed.length > MOST_SQUARES_A_MOVE_CHANGES) return [];
  const left = changed.filter((s) => before.has(s));
  const moved: Array<{ from: Square; to: Square }> = [];
  for (const to of changed) {
    const piece = after.get(to);
    if (!piece) continue;
    const k = left.findIndex((s) => s !== to && same(before.get(s), piece));
    if (k >= 0) moved.push({ from: left.splice(k, 1)[0], to });
  }
  return moved;
}

export const Chessboard: React.FC<ChessboardProps> = ({
  board,
  position,
  orientation = 'w',
  lastMove = null,
  onMove,
  interactive = true,
  getLegalMovesForSquare,
  customSquareStyles = {},
  arrows = [],
  highlights = [],
  maxArrows = MAX_BOARD_CUES,
  badge = null,
  onSquarePick,
  className = '',
}) => {
  const overlayId = useId().replace(/:/g, '');
  // Pieces are dragged with a mouse; on touch screens they move by tapping (no HTML5 drag)
  const [canDrag, setCanDrag] = useState<boolean>(false);
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(pointer: fine)');
    const update = () => setCanDrag(mq.matches);
    update();
    mq.addEventListener?.('change', update);
    return () => mq.removeEventListener?.('change', update);
  }, []);
  const [selectedSquare, setSelectedSquare] = useState<Square | null>(null);
  const [draggedSquare, setDraggedSquare] = useState<Square | null>(null);
  const [pendingPromotion, setPendingPromotion] = useState<{
    from: Square;
    to: Square;
    color: PieceColor;
  } | null>(null);

  // Map 8x8 board matrix into a quick Square -> PieceInfo dictionary
  const pieceMap = useMemo(() => {
    const map = new Map<Square, PieceInfo>();
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const item = board[r]?.[c];
        if (item) {
          map.set(item.square, item);
        }
      }
    }
    return map;
  }, [board]);

  // Compute legal destination squares for the currently selected square
  const legalTargets = useMemo(() => {
    if (!selectedSquare || !getLegalMovesForSquare) return new Map<Square, { isPromotion: boolean }>();
    const moves = getLegalMovesForSquare(selectedSquare);
    const map = new Map<Square, { isPromotion: boolean }>();
    for (const m of moves) {
      map.set(m.to, { isPromotion: !!m.promotion });
    }
    return map;
  }, [selectedSquare, getLegalMovesForSquare]);

  // A move slides its piece across instead of making it appear; a dropped piece is already there
  const gridRef = useRef<HTMLDivElement>(null);
  const shownRef = useRef<Map<Square, PieceInfo> | null>(null);
  const droppedOnRef = useRef<Square | null>(null);
  useLayoutEffect(() => {
    const before = shownRef.current;
    shownRef.current = pieceMap;
    const dropped = droppedOnRef.current;
    droppedOnRef.current = null;
    if (!before || before === pieceMap || !gridRef.current) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const sign = orientation === 'w' ? 1 : -1;
    for (const { from, to } of piecesMoved(before, pieceMap)) {
      if (to === dropped) continue;
      const cell = gridRef.current.querySelector<HTMLElement>(`[data-square="${to}"]`);
      const piece = cell?.querySelector<HTMLElement>('[data-glide]');
      if (!cell || !piece?.animate) continue;
      const dx = (from.charCodeAt(0) - to.charCodeAt(0)) * 100 * sign;
      const dy = (Number(to[1]) - Number(from[1])) * 100 * sign;
      cell.style.zIndex = '5';
      const glide = piece.animate([{ transform: `translate(${dx}%, ${dy}%)` }, { transform: 'none' }], {
        duration: GLIDE_MS,
        easing: 'cubic-bezier(.2,.7,.3,1)',
      });
      const settle = () => {
        cell.style.zIndex = '';
      };
      glide.onfinish = settle;
      glide.oncancel = settle;
    }
    // Turning the board is not a move
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pieceMap]);

  const displayRanks = orientation === 'w' ? RANKS : [...RANKS].reverse();
  const displayFiles = orientation === 'w' ? FILES : [...FILES].reverse();

  // Square -> SVG centre in an 8x8 viewBox, respecting the board orientation.
  const squareCentre = (square: string): { x: number; y: number } | null => {
    const file = square[0];
    const rank = square[1];
    const fx = (displayFiles as readonly string[]).indexOf(file);
    const ry = (displayRanks as readonly string[]).indexOf(rank);
    if (fx < 0 || ry < 0) return null;
    return { x: fx + 0.5, y: ry + 0.5 };
  };

  const visibleArrows = arrows.slice(0, maxArrows);
  const visibleHighlights = highlights.slice(0, MAX_BOARD_CUES);
  const hasOverlay = visibleArrows.length > 0 || visibleHighlights.length > 0 || !!badge;
  const cueColors = Array.from(
    new Set([...visibleArrows, ...visibleHighlights].map((c) => c.color || 'green'))
  );

  const handleSquareClick = (square: Square) => {
    if (onSquarePick) {
      onSquarePick(square);
      return;
    }
    if (!interactive) return;

    const clickedPiece = pieceMap.get(square);

    // If already selected a piece
    if (selectedSquare) {
      if (selectedSquare === square) {
        // Deselect on clicking the same square
        setSelectedSquare(null);
        return;
      }

      // Check if clicked square is a legal target
      if (legalTargets.has(square)) {
        triggerMove(selectedSquare, square);
        return;
      }

      // If clicked another friendly piece, switch selection
      if (clickedPiece && clickedPiece.color === position.turn) {
        setSelectedSquare(square);
        return;
      }

      // Otherwise deselect
      setSelectedSquare(null);
      return;
    }

    // No piece currently selected: select if piece belongs to side to move
    if (clickedPiece && clickedPiece.color === position.turn) {
      setSelectedSquare(square);
    }
  };

  const triggerMove = (from: Square, to: Square) => {
    const movingPiece = pieceMap.get(from);
    if (!movingPiece) return;

    const isPawn = movingPiece.type === 'p';
    const toRank = to[1];
    const isPromotion =
      isPawn &&
      ((movingPiece.color === 'w' && toRank === '8') ||
        (movingPiece.color === 'b' && toRank === '1'));

    if (isPromotion) {
      setPendingPromotion({ from, to, color: movingPiece.color });
      setSelectedSquare(null);
    } else {
      setSelectedSquare(null);
      if (onMove) {
        onMove({ from, to });
      }
    }
  };

  const handlePromotionSelect = (promotion: 'q' | 'r' | 'b' | 'n') => {
    if (!pendingPromotion) return;
    const { from, to } = pendingPromotion;
    setPendingPromotion(null);
    if (onMove) {
      onMove({ from, to, promotion });
    }
  };

  // Drag and drop handlers
  const handleDragStart = (e: React.DragEvent, square: Square) => {
    if (!interactive) return;
    const piece = pieceMap.get(square);
    if (!piece || piece.color !== position.turn) {
      e.preventDefault();
      return;
    }
    setDraggedSquare(square);
    setSelectedSquare(square);
    e.dataTransfer.setData('text/plain', square);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent) => {
    if (!interactive || !draggedSquare) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e: React.DragEvent, toSquare: Square) => {
    if (!interactive || !draggedSquare) return;
    e.preventDefault();
    const fromSquare = (e.dataTransfer.getData('text/plain') as Square) || draggedSquare;
    setDraggedSquare(null);

    if (fromSquare === toSquare) return;
    droppedOnRef.current = toSquare;

    if (getLegalMovesForSquare) {
      const moves = getLegalMovesForSquare(fromSquare);
      const isLegal = moves.some((m) => m.to === toSquare);
      if (isLegal) {
        triggerMove(fromSquare, toSquare);
      }
    } else {
      triggerMove(fromSquare, toSquare);
    }
  };

  const handleDragEnd = () => {
    setDraggedSquare(null);
  };

  return (
    <div className={`relative aspect-square max-w-[var(--board-max,560px)] w-full select-none touch-manipulation ${className}`}>
      {/* 8x8 Grid */}
      <div ref={gridRef} className="grid grid-cols-8 grid-rows-8 w-full h-full rounded overflow-hidden shadow-2xl bg-slate-800">
        {displayRanks.map((rank, rankIdx) =>
          displayFiles.map((file, fileIdx) => {
            const square = `${file}${rank}` as Square;
            const piece = pieceMap.get(square);

            const fileNumber = 'abcdefgh'.indexOf(file);
            const rankNumber = parseInt(rank) - 1;
            const isDark = (fileNumber + rankNumber) % 2 === 0;

            const isSelected = selectedSquare === square;
            const isLastMoveFrom = lastMove?.from === square;
            const isLastMoveTo = lastMove?.to === square;
            const isLastMove = isLastMoveFrom || isLastMoveTo;

            const isKingInCheck =
              position.isCheck &&
              piece?.type === 'k' &&
              piece.color === position.turn;

            const isLegalTarget = legalTargets.has(square);
            const isCaptureTarget = isLegalTarget && (!!piece || (selectedSquare && pieceMap.get(selectedSquare)?.type === 'p' && selectedSquare[0] !== square[0]));

            const showRankCoord = fileIdx === 0;
            const showFileCoord = rankIdx === 7;

            // Base square color
            let squareBg = isDark ? 'bg-[#b58863]' : 'bg-[#f0d9b5]';
            if (isLastMove) {
              squareBg = isDark ? 'bg-[#d6a84a]' : 'bg-[#f7dc8c]';
            }
            if (isSelected) {
              squareBg = 'bg-[#e9b440]';
            }

            return (
              <div
                key={square}
                data-square={square}
                data-piece={piece ? `${piece.color}${piece.type}` : undefined}
                className={`relative flex items-center justify-center chess-square transition-colors duration-75 cursor-pointer ${squareBg} ${
                  customSquareStyles[square] || ''
                }`}
                onClick={() => handleSquareClick(square)}
                onDragOver={handleDragOver}
                onDrop={(e) => handleDrop(e, square)}
              >
                {/* Check radial highlight */}
                {isKingInCheck && (
                  <div className="absolute inset-0 king-check-glow pointer-events-none" />
                )}

                {/* Rank coordinate (top-left of left-most squares) */}
                {showRankCoord && (
                  <span
                    className={`absolute top-0.5 left-1 text-[11px] font-bold leading-none select-none pointer-events-none ${
                      isDark ? 'text-[#f0d9b5]' : 'text-[#b58863]'
                    }`}
                  >
                    {rank}
                  </span>
                )}

                {/* File coordinate (bottom-right of bottom-most squares) */}
                {showFileCoord && (
                  <span
                    className={`absolute bottom-0.5 right-1 text-[11px] font-bold leading-none select-none pointer-events-none ${
                      isDark ? 'text-[#f0d9b5]' : 'text-[#b58863]'
                    }`}
                  >
                    {file}
                  </span>
                )}

                {/* Piece Image */}
                {piece && (
                  <div
                    draggable={canDrag && interactive && piece.color === position.turn}
                    onDragStart={(e) => handleDragStart(e, square)}
                    onDragEnd={handleDragEnd}
                    data-glide
                    className={`w-full h-full p-0.5 flex items-center justify-center transition-transform ${
                      interactive && piece.color === position.turn
                        ? 'cursor-grab active:cursor-grabbing hover:scale-[1.03]'
                        : 'cursor-default'
                    } ${draggedSquare === square ? 'opacity-30' : ''}`}
                  >
                    <ChessPiece type={piece.type} color={piece.color} />
                  </div>
                )}

                {/* Legal Move Target Marker */}
                {isLegalTarget && !isCaptureTarget && (
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <div className="legal-move-dot" />
                  </div>
                )}

                {/* Legal Capture Target Ring */}
                {isCaptureTarget && (
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <div className="legal-capture-ring" />
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Coaching overlay: arrows and square highlights. pointer-events-none keeps
          every data-square click and drag target hit-testable underneath. */}
      {hasOverlay && (
        <svg
          className="board-overlay absolute inset-0 w-full h-full pointer-events-none"
          viewBox="0 0 8 8"
          data-overlay="cues"
          aria-hidden="true"
        >
          <defs>
            {cueColors.map((color) => (
              <marker
                key={color}
                id={`arrowhead-${overlayId}-${color.replace('#', '')}`}
                viewBox="0 0 10 10"
                refX="7"
                refY="5"
                markerWidth="2.2"
                markerHeight="2.2"
                orient="auto"
                markerUnits="strokeWidth"
              >
                <path d="M 0 0 L 10 5 L 0 10 z" fill={CUE_FILL[color] || color} />
              </marker>
            ))}
          </defs>
          {visibleHighlights.map((h, idx) => {
            const c = squareCentre(h.square);
            if (!c) return null;
            const color = h.color || 'yellow';
            return (
              <rect
                key={`hl-${idx}`}
                data-cue="highlight"
                data-square-cue={h.square}
                x={c.x - 0.5}
                y={c.y - 0.5}
                width={1}
                height={1}
                fill={CUE_FILL[color] || color}
                opacity={0.45}
              />
            );
          })}
          {visibleArrows.map((a, idx) => {
            const from = squareCentre(a.from);
            const to = squareCentre(a.to);
            if (!from || !to) return null;
            const dx = to.x - from.x;
            const dy = to.y - from.y;
            const len = Math.hypot(dx, dy) || 1;
            // Leave room for the arrowhead so its tip lands on the square centre.
            const headRoom = 0.32;
            const x2 = to.x - (dx / len) * headRoom;
            const y2 = to.y - (dy / len) * headRoom;
            const color = a.color || 'green';
            return (
              <line
                key={`ar-${idx}`}
                data-cue="arrow"
                data-arrow={`${a.from}${a.to}`}
                x1={from.x}
                y1={from.y}
                x2={x2}
                y2={y2}
                stroke={CUE_FILL[color] || color}
                strokeWidth={0.17}
                strokeLinecap="round"
                opacity={0.85}
                markerEnd={`url(#arrowhead-${overlayId}-${color.replace('#', '')})`}
              />
            );
          })}
          {labelPlaces(visibleArrows.map((a) => (a.label ? { from: squareCentre(a.from), to: squareCentre(a.to) } : null))).map((at, idx) => {
            if (!at) return null;
            const a = visibleArrows[idx];
            return (
              <g key={`no-${idx}`} data-arrow-label={a.label}>
                <circle cx={at.x} cy={at.y} r={LABEL_RADIUS} fill={CUE_FILL[a.color || 'green'] || a.color} stroke="#fff" strokeWidth={0.035} />
                <text x={at.x} y={at.y} dy="0.09" textAnchor="middle" fontSize={0.27} fontWeight={800} fill="#fff">
                  {a.label}
                </text>
              </g>
            );
          })}
          {badge &&
            (() => {
              const c = squareCentre(badge.square);
              if (!c) return null;
              // On the corner of the square, and inside the board at its edges
              const x = Math.min(c.x + 0.42, 7.72);
              const y = Math.max(c.y - 0.42, 0.28);
              return (
                <g data-badge={badge.sign} data-badge-square={badge.square} className="board-badge" style={{ transformOrigin: `${x}px ${y}px` }}>
                  <circle cx={x} cy={y} r={0.25} fill={badge.color} stroke="#fff" strokeWidth={0.04} />
                  <text x={x} y={y} dy="0.105" textAnchor="middle" fontSize={0.3} fontWeight={800} fill="#fff">
                    {badge.sign}
                  </text>
                </g>
              );
            })()}
        </svg>
      )}

      {/* Promotion Dialog Modal */}
      {pendingPromotion && (
        <PromotionModal
          color={pendingPromotion.color}
          onSelect={handlePromotionSelect}
          onCancel={() => setPendingPromotion(null)}
        />
      )}
    </div>
  );
};
