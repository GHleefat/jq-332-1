import { Wind } from 'lucide-react';
import { useGameStore } from '@/store/useGameStore';
import { PHYSICS_CONFIG } from '@/types/game';

export function WindIndicator() {
  const { windSpeed, windDirection } = useGameStore();

  const windPercent = ((windSpeed - 0.5) / (PHYSICS_CONFIG.baseWindSpeed + PHYSICS_CONFIG.windVariation - 0.5)) * 100;
  const windLevel = Math.round(windSpeed * 10) / 10;

  const getWindDescription = () => {
    if (windSpeed < 1) return '微风';
    if (windSpeed < 1.5) return '轻风';
    if (windSpeed < 2) return '和风';
    if (windSpeed < 2.5) return '清风';
    return '强风';
  };

  const getWindColor = () => {
    if (windSpeed < 1.5) return 'from-cyan-400 to-blue-500';
    if (windSpeed < 2.2) return 'from-blue-400 to-indigo-500';
    return 'from-indigo-400 to-purple-500';
  };

  const arrowRotation = Math.atan2(windDirection.z, windDirection.x) * (180 / Math.PI);

  return (
    <div className="bg-white/90 backdrop-blur-sm rounded-xl px-4 py-3 shadow-lg border border-white/50">
      <div className="flex items-center gap-2 mb-2">
        <div className={`w-10 h-10 rounded-full bg-gradient-to-br ${getWindColor()} flex items-center justify-center shadow-md`}>
          <Wind className="w-5 h-5 text-white" />
        </div>
        <div>
          <div className="text-xs text-gray-500 font-medium">风力</div>
          <div className="text-xl font-bold text-gray-800">
            {windLevel}
            <span className="text-sm font-normal text-gray-500 ml-1">级</span>
          </div>
        </div>
      </div>

      <div className="text-center text-sm font-medium text-gray-600 mb-2">
        {getWindDescription()}
      </div>

      <div className="relative w-full h-24 bg-gradient-to-b from-sky-100 to-sky-50 rounded-lg overflow-hidden">
        <div
          className="absolute inset-0 flex items-center justify-center transition-transform duration-300"
          style={{ transform: `rotate(${arrowRotation}deg)` }}
        >
          <div className="flex items-center gap-1">
            <div className="w-8 h-1 bg-gradient-to-r from-transparent via-blue-400 to-blue-600 rounded" />
            <div
              className="w-0 h-0 border-solid"
              style={{
                borderTopWidth: '6px',
                borderBottomWidth: '6px',
                borderLeftWidth: '10px',
                borderTopColor: 'transparent',
                borderBottomColor: 'transparent',
                borderLeftColor: '#2563eb',
              }}
            />
          </div>
        </div>

        <div className="absolute top-1 left-2 text-xs text-gray-400">N</div>
        <div className="absolute top-1 right-2 text-xs text-gray-400">S</div>
        <div className="absolute bottom-1 left-2 text-xs text-gray-400">W</div>
        <div className="absolute bottom-1 right-2 text-xs text-gray-400">E</div>
      </div>

      <div className="mt-2">
        <div className="flex justify-between text-xs text-gray-500 mb-1">
          <span>弱</span>
          <span>强</span>
        </div>
        <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
          <div
            className={`h-full bg-gradient-to-r ${getWindColor()} transition-all duration-300 rounded-full`}
            style={{ width: `${Math.min(windPercent, 100)}%` }}
          />
        </div>
      </div>
    </div>
  );
}
