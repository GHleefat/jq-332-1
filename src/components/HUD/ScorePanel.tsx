import { Trophy, Zap } from 'lucide-react';
import { useGameStore } from '@/store/useGameStore';
import { useEffect, useState } from 'react';

export function ScorePanel() {
  const { score, combo, lastTrick } = useGameStore();
  const [displayScore, setDisplayScore] = useState(0);
  const [showTrick, setShowTrick] = useState(false);

  useEffect(() => {
    if (score > displayScore) {
      const diff = score - displayScore;
      const step = Math.ceil(diff / 10);
      const timer = setInterval(() => {
        setDisplayScore(prev => Math.min(prev + step, score));
      }, 30);
      return () => clearInterval(timer);
    } else {
      setDisplayScore(score);
    }
  }, [score, displayScore]);

  useEffect(() => {
    if (lastTrick) {
      setShowTrick(true);
      const timer = setTimeout(() => {
        setShowTrick(false);
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [lastTrick]);

  const comboMultiplier = combo > 0 ? 1 + Math.min(combo - 1, 5) * 0.5 : 1;

  return (
    <div className="relative">
      <div className="flex items-center gap-2 bg-white/90 backdrop-blur-sm rounded-xl px-6 py-3 shadow-lg border border-white/50">
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-yellow-400 to-amber-500 flex items-center justify-center shadow-md">
          <Trophy className="w-5 h-5 text-white" />
        </div>
        <div className="flex items-center gap-4">
          <div>
            <div className="text-xs text-gray-500 font-medium">得分</div>
            <div className="text-3xl font-bold text-gray-800 tabular-nums">
              {displayScore.toLocaleString()}
            </div>
          </div>
          {combo > 1 && (
            <div className="flex items-center gap-1 bg-gradient-to-r from-purple-500 to-pink-500 text-white px-3 py-1 rounded-full animate-pulse">
              <Zap className="w-4 h-4" />
              <span className="text-sm font-bold">×{comboMultiplier.toFixed(1)}</span>
            </div>
          )}
        </div>
      </div>

      {showTrick && lastTrick && (
        <div className="absolute -top-16 left-1/2 transform -translate-x-1/2 animate-bounce">
          <div className="bg-gradient-to-r from-purple-500 via-pink-500 to-red-500 text-white px-6 py-2 rounded-full shadow-xl">
            <div className="text-center">
              <div className="text-lg font-bold">
                {lastTrick.name}! +{lastTrick.points}
              </div>
              {combo > 1 && (
                <div className="text-xs opacity-90">
                  连击 ×{comboMultiplier.toFixed(1)}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
