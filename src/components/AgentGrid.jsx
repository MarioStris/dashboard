import { useStore, sel } from '../stores/store';
import { PHASE_NAMES } from '../lib/utils';
import AgentCard from './AgentCard';

export default function AgentGrid() {
  const agents = useStore(sel.agents);
  const phases = useStore(sel.phases);
  const selectedPhase = useStore(sel.selectedPhase);

  const phaseNums = selectedPhase ? [selectedPhase] : [1, 2, 3, 4, 5, 6, 7];

  return (
    <div className="w-[250px] shrink-0 border-r border-surface-border overflow-y-auto bg-surface">
      {phaseNums.map((num) => {
        const phase = phases[num];
        const phaseAgents = Object.values(agents).filter((a) => a.phase === num);
        if (phaseAgents.length === 0 && !selectedPhase) return null;

        return (
          <div key={num}>
            <div className="sticky top-0 z-10 bg-surface px-3 py-1.5 text-[10px] font-medium text-gray-500 uppercase tracking-wider border-b border-surface-border">
              Phase {num} ({phase.status}) &mdash; {PHASE_NAMES[num]}
            </div>
            <div className="p-2 space-y-2">
              {phaseAgents.length === 0 && (
                <div className="text-xs text-gray-600 text-center py-3">No agents yet</div>
              )}
              {phaseAgents.map((agent) => (
                <AgentCard key={agent.name} agent={agent} />
              ))}
            </div>
          </div>
        );
      })}
      {Object.keys(agents).length === 0 && (
        <div className="flex flex-col items-center justify-center h-full text-gray-600 text-xs p-6 text-center">
          <div className="mb-4 text-4xl opacity-20">🤖</div>
          <p className="font-medium text-gray-500 mb-2">No agents running</p>
          <p className="text-[10px] text-gray-600 leading-relaxed">
            Start backend server with:<br />
            <code className="bg-surface-overlay px-2 py-0.5 rounded mt-1 inline-block text-accent">npm run dev</code>
          </p>
        </div>
      )}
    </div>
  );
}
