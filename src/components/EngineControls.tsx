import React from 'react';
import { HumanElo } from '../types/engine';
import { Activity } from 'lucide-react';

export interface EngineControlsProps {
  elo: HumanElo;
  onChangeElo: (elo: HumanElo) => void;
  engineColor: 'w' | 'b' | 'none';
  onChangeEngineColor: (color: 'w' | 'b' | 'none') => void;
  isThinking: boolean;
  tierUsed?: 'human_opening_book' | 'maia_neural' | 'heuristic_fallback';
  centipawns?: number;
  modelLoaded: boolean;
  onRequestEngineMove?: () => void;
  canRequestEngineMove?: boolean;
  className?: string;
}

const ELO_OPTIONS: Array<{ value: HumanElo; label: string; desc: string }> = [
  { value: 1100, label: '1100 Elo', desc: 'Casual Club' },
  { value: 1300, label: '1300 Elo', desc: 'Intermediate' },
  { value: 1500, label: '1500 Elo', desc: 'Advanced Club' },
  { value: 1700, label: '1700 Elo', desc: 'Expert' },
  { value: 1900, label: '1900 Elo', desc: 'Candidate Master' },
];

export const EngineControls: React.FC<EngineControlsProps> = ({
  elo,
  onChangeElo,
  engineColor,
  onChangeEngineColor,
  isThinking,
  tierUsed,
  centipawns,
  modelLoaded,
  onRequestEngineMove,
  canRequestEngineMove = false,
  className = '',
}) => {
  // Format centipawns into standard +1.5 / -2.3 format
  const formattedEval =
    centipawns !== undefined
      ? `${centipawns >= 0 ? '+' : ''}${(centipawns / 100).toFixed(1)}`
      : null;

  return (
    <div
      className={`engine-controls-panel bg-slate-800/90 border border-slate-700 rounded-lg p-3 text-slate-200 shadow-lg ${className}`}
    >
      {/* Header with Maia branding & status */}
      <div className="flex items-center justify-between pb-2 border-b border-slate-700 mb-3">
        <div className="flex items-center gap-2">
          <span className="text-base font-bold text-white">Maia</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span
            className={`w-2 h-2 rounded-full ${
              modelLoaded ? 'bg-emerald-400' : 'bg-amber-400'
            }`}
          />
          <span className="text-xs text-slate-400" data-model={modelLoaded ? 'ready' : 'loading'}>
            {modelLoaded ? 'Plays like a person' : 'Loading; opening moves only'}
          </span>
        </div>
      </div>

      {/* Opponent & Color selection */}
      <div className="hidden lg:grid grid-cols-2 gap-3 mb-3">
        <div>
          <label className="block text-[11px] font-medium text-slate-400 mb-1">
            You play
          </label>
          <div className="flex rounded-md bg-slate-900 p-0.5 border border-slate-700">
            <button
              type="button"
              data-engine-color="b"
              onClick={() => onChangeEngineColor('b')}
              className={`flex-1 py-1 text-xs font-medium rounded transition-colors ${
                engineColor === 'b'
                  ? 'bg-slate-700 text-white font-semibold shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              White
            </button>
            <button
              type="button"
              data-engine-color="w"
              onClick={() => onChangeEngineColor('w')}
              className={`flex-1 py-1 text-xs font-medium rounded transition-colors ${
                engineColor === 'w'
                  ? 'bg-slate-700 text-white font-semibold shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Black
            </button>
            <button
              type="button"
              data-engine-color="none"
              onClick={() => onChangeEngineColor('none')}
              className={`flex-1 py-1 text-xs font-medium rounded transition-colors ${
                engineColor === 'none'
                  ? 'bg-slate-700 text-white font-semibold shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Both
            </button>
          </div>
        </div>

        {/* Human Elo rating tier selector */}
        <div>
          <label className="block text-[11px] font-medium text-slate-400 mb-1">
            Its rating
          </label>
          <select
            data-select="elo"
            value={elo}
            onChange={(e) => onChangeElo(Number(e.target.value) as HumanElo)}
            className="w-full bg-slate-900 border border-slate-700 rounded-md py-1 px-2 text-xs text-white focus:outline-none focus:ring-1 focus:ring-emerald-500 cursor-pointer"
          >
            {ELO_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label} — {opt.desc}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Engine Status / Thinking Banner */}
      <div className="flex items-center justify-between p-2 rounded bg-slate-900/60 border border-slate-700/60 text-xs mb-2">
        <div className="flex items-center gap-2">
          {isThinking ? (
            <>
              <div className="w-3.5 h-3.5 border-2 border-brass-400 border-t-transparent rounded-full animate-spin" />
              <span className="text-brass-300 font-medium">Maia is thinking</span>
            </>
          ) : (
            <>
              <span className="text-slate-300">
                {engineColor === 'none'
                  ? 'You move both sides'
                  : `You have ${engineColor === 'w' ? 'Black' : 'White'}`}
              </span>
            </>
          )}
        </div>

        {formattedEval && (
          <div className="flex items-center gap-1 font-mono text-[11px] px-1.5 py-0.5 rounded bg-slate-800 text-emerald-400 border border-slate-700">
            <Activity className="w-3 h-3" />
            <span>{formattedEval}</span>
          </div>
        )}
      </div>

      {/* Active Tier badge & Force move button */}
      <div className="flex items-center justify-between text-[11px]">
        <div className="flex items-center gap-1 text-slate-400">
          <span>
            {tierUsed === 'human_opening_book' && 'Last move: from the openings your opponents play'}
            {tierUsed === 'maia_neural' && 'Last move: Maia'}
            {tierUsed === 'heuristic_fallback' && 'Last move: a quick search, Maia was busy'}
          </span>
        </div>

        {onRequestEngineMove && (
          <button
            type="button"
            data-action="engine-move-now"
            disabled={!canRequestEngineMove || isThinking}
            onClick={onRequestEngineMove}
            className="flex items-center gap-1 px-2 py-1 rounded bg-slate-700/70 hover:bg-slate-700 disabled:opacity-30 disabled:hover:bg-slate-700/70 text-slate-300 hover:text-white transition-colors"
          >
            <span>Make Maia move</span>
          </button>
        )}
      </div>
    </div>
  );
};
