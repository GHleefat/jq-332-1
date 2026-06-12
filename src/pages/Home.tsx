import { GameCanvas } from '@/components/GameCanvas';
import { AltitudeMeter } from '@/components/HUD/AltitudeMeter';
import { LineLengthMeter } from '@/components/HUD/LineLengthMeter';
import { WindIndicator } from '@/components/HUD/WindIndicator';
import { ScorePanel } from '@/components/HUD/ScorePanel';
import { ControlHint } from '@/components/HUD/ControlHint';
import { GameOverModal } from '@/components/GameOverModal';

export default function Home() {
  return (
    <div className="w-full h-screen overflow-hidden relative bg-sky-300">
      <GameCanvas />

      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-4 left-4 flex flex-col gap-3 pointer-events-auto">
          <AltitudeMeter />
          <LineLengthMeter />
        </div>

        <div className="absolute top-4 right-4 pointer-events-auto">
          <WindIndicator />
        </div>

        <div className="absolute top-4 left-1/2 transform -translate-x-1/2 pointer-events-auto">
          <ScorePanel />
        </div>

        <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 pointer-events-auto">
          <ControlHint />
        </div>
      </div>

      <GameOverModal />
    </div>
  );
}
