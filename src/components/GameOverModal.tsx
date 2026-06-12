import { RefreshCw, Trophy, AlertTriangle } from 'lucide-react';
import { useGameStore } from '@/store/useGameStore';

export function GameOverModal() {
  const { status, score, lineBroken, resetGame, kitePosition } = useGameStore();

  if (status !== 'gameover') return null;

  const altitude = Math.max(0, Math.round(kitePosition.y - 1.5));

  const handleRestart = () => {
    resetGame();
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50 bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-3xl p-8 shadow-2xl max-w-md w-full mx-4 transform animate-bounce-in">
        <div className="text-center">
          <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gradient-to-br from-red-400 to-orange-500 flex items-center justify-center shadow-lg">
            {lineBroken ? (
              <AlertTriangle className="w-10 h-10 text-white" />
            ) : (
              <Trophy className="w-10 h-10 text-white" />
            )}
          </div>

          <h2 className="text-3xl font-bold text-gray-800 mb-2">
            {lineBroken ? '线断了！' : '游戏结束'}
          </h2>

          <p className="text-gray-500 mb-6">
            {lineBroken
              ? '风筝飞得太猛，线承受不住拉力断了...'
              : '你的风筝落地了！'}
          </p>

          <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-2xl p-6 mb-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center">
                <div className="text-sm text-gray-500 mb-1">最终得分</div>
                <div className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  {score.toLocaleString()}
                </div>
              </div>
              <div className="text-center">
                <div className="text-sm text-gray-500 mb-1">最高高度</div>
                <div className="text-4xl font-bold bg-gradient-to-r from-green-600 to-teal-600 bg-clip-text text-transparent">
                  {altitude}
                  <span className="text-lg font-normal">米</span>
                </div>
              </div>
            </div>
          </div>

          <div className="text-sm text-gray-400 mb-6">
            {lineBroken
              ? '提示：注意观察拉力指示器，拉力过高时及时放线！'
              : '提示：尝试完成更多特技动作来获得高分！'}
          </div>

          <button
            onClick={handleRestart}
            className="w-full py-4 px-8 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 text-white text-lg font-bold rounded-2xl shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300 flex items-center justify-center gap-2"
          >
            <RefreshCw className="w-5 h-5" />
            再来一次
          </button>
        </div>
      </div>
    </div>
  );
}
