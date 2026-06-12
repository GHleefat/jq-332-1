import { Keyboard, MousePointer2 } from 'lucide-react';

export function ControlHint() {
  return (
    <div className="bg-white/80 backdrop-blur-sm rounded-xl px-6 py-3 shadow-lg border border-white/50">
      <div className="flex items-center justify-center gap-8">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center">
            <Keyboard className="w-4 h-4 text-white" />
          </div>
          <div className="text-sm">
            <div className="font-medium text-gray-700">键盘控制</div>
            <div className="text-xs text-gray-500">
              <span className="inline-block px-2 py-0.5 bg-gray-200 rounded mr-1">W</span>
              <span className="inline-block px-2 py-0.5 bg-gray-200 rounded mr-1">S</span>
              收放线
              <span className="mx-2">|</span>
              <span className="inline-block px-2 py-0.5 bg-gray-200 rounded mr-1">A</span>
              <span className="inline-block px-2 py-0.5 bg-gray-200 rounded mr-1">D</span>
              左右移动
            </div>
          </div>
        </div>

        <div className="w-px h-8 bg-gray-300" />

        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-pink-400 to-rose-500 flex items-center justify-center">
            <MousePointer2 className="w-4 h-4 text-white" />
          </div>
          <div className="text-sm">
            <div className="font-medium text-gray-700">鼠标控制</div>
            <div className="text-xs text-gray-500">
              拖拽鼠标上下收放线，左右移动
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
