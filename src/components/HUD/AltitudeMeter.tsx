import { ArrowUp } from 'lucide-react';
import { useGameStore } from '@/store/useGameStore';

export function AltitudeMeter() {
  const { kitePosition } = useGameStore();
  const altitude = Math.max(0, Math.round(kitePosition.y - 1.5));

  return (
    <div className="flex items-center gap-2 bg-white/90 backdrop-blur-sm rounded-xl px-4 py-3 shadow-lg border border-white/50">
      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center shadow-md">
        <ArrowUp className="w-5 h-5 text-white" />
      </div>
      <div>
        <div className="text-xs text-gray-500 font-medium">高度</div>
        <div className="text-2xl font-bold text-gray-800">
          {altitude}
          <span className="text-sm font-normal text-gray-500 ml-1">米</span>
        </div>
      </div>
    </div>
  );
}
