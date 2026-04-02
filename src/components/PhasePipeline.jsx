import { useStore, sel } from '../stores/store';
import { PHASE_NAMES, STATUS_ICONS, formatDuration } from '../lib/utils';

export default function PhasePipeline() {
  const phases = useStore(sel.phases);
  const selectedPhase = useStore(sel.selectedPhase);
  const setSelectedPhase = useStore((s) => s.setSelectedPhase);

  return (
    <div className="h-[60px] flex items-center gap-1 px-4 bg-surface-raised border-b border-surface-border shrink-0 overflow-x-auto">
      {[1, 2, 3, 4, 5, 6, 7].map((num, i) => {
        const phase = phases[num];
        const isSelected = selectedPhase === num;
        const duration =
          phase.startedAt && phase.completedAt
            ? formatDuration(new Date(phase.completedAt) - new Date(phase.startedAt))
            : phase.startedAt
              ? '...'
              : '';

        return (
          <div key={num} className="flex items-center">
            {i > 0 && (
              <div
                className={`w-6 h-px mx-1 ${
                  phase.status === 'done' || phase.status === 'active'
                    ? 'bg-accent/40'
                    : 'bg-surface-border'
                }`}
              />
            )}
            <button
              onClick={() => setSelectedPhase(num)}
              className={`flex flex-col items-center px-3 py-1.5 rounded-md text-xs transition-all min-w-[72px] ${
                isSelected
                  ? 'bg-accent/20 ring-1 ring-accent/50'
                  : phase.status === 'active'
                    ? 'bg-status-active/10 hover:bg-status-active/20'
                    : 'hover:bg-surface-overlay'
              }`}
            >
              <span className="text-sm leading-tight">
                {STATUS_ICONS[phase.status]} {num}
              </span>
              <span className="text-[10px] text-gray-400 mt-0.5">{PHASE_NAMES[num]}</span>
              {duration && <span className="text-[10px] text-gray-500">{duration}</span>}
            </button>
          </div>
        );
      })}
    </div>
  );
}
