import { Ruler } from 'lucide-react';
import { useGameStore } from '@/store/useGameStore';
import { PHYSICS_CONFIG } from '@/types/game';

export function LineLengthMeter() {
  const { lineLength, lineTension } = useGameStore();
  const length = Math.round(lineLength);
  const tensionPercent = Math.round(lineTension * 100);

  const getTensionColor = () => {
    if (lineTension >= PHYSICS_CONFIG.warningTension) {
      return 'text-red-500';
    }
    if (lineTension >= PHYSICS_CONFIG.warningTension * 0.7) {
      return 'text-yellow-500';
    }
    return 'text-green-500';
  };

  return (
    <div className="flex items-center gap-2 bg-white/90 backdrop-blur-sm rounded-xl px-4 py-3 shadow-lg border border-white/50">
      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center shadow-md">
        <Ruler className="w-5 h-5 text-white" />
      </div>
      <div>
        <div className="text-xs text-gray-500 font-medium">线长 / 拉力</div>
        <div className="flex items-center gap-2">
          <span className="text-2xl font-bold text-gray-800">
            {length}
            <span className="text-sm font-normal text-gray-500 ml-1">米</span>
          </span>
          <span className={`text-sm font-bold ${getTensionColor()}`}>
            {tensionPercent}%
          </span>
        </div>
        <div className="w-24 h-1.5 bg-gray-200 rounded-full mt-1 overflow-hidden">
          <div
            className={`h-full transition-all duration-200 rounded-full ${
              lineTension >= PHYSICS_CONFIG.warningTension
                ? 'bg-red-500'
                : lineTension >= PHYSICS_CONFIG.warningTension * 0.7
                ? 'bg-yellow-500'
                : 'bg-green-500'
            }`}
            style={{ width: `${Math.min(tensionPercent, 100)}%` }}
          />
        </div>
      </div>
    </div>
  );
}
