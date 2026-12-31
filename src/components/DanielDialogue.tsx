import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { CastleRoom } from '../types/castle';
import { DanielPixelPortrait } from './EmbroideryOrnaments';

interface DanielDialogueProps {
  room: CastleRoom;
  lineIndex: number;
  onAdvanceLine: () => void;
  onPrevRoom: () => void;
  onNextRoom: () => void;
  canPrev: boolean;
  canNext: boolean;
}

export function DanielDialogue({
  room,
  lineIndex,
  onAdvanceLine,
  onPrevRoom,
  onNextRoom,
  canPrev,
  canNext,
}: DanielDialogueProps) {
  const safeIndex = lineIndex % room.danielLines.length;
  const currentLine = room.danielLines[safeIndex];
  const hasMultipleLines = room.danielLines.length > 1;

  return (
    <div className="bg-[#0f0b12] border border-[#561224] px-4 py-4 sm:px-6 sm:py-4 relative shadow-[0_16px_48px_-20px_rgba(0,0,0,0.9)]">
      {/* Subtle beaded top stitch */}
      <div className="embroidery-stitch-line absolute top-1.5 left-4 right-4 opacity-50 pointer-events-none" />

      <div className="flex items-start gap-4">
        <DanielPixelPortrait />

        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2 mb-1">
            <div className="flex items-center gap-2 text-xs text-[#cbbcaf]">
              <span className="font-pixel text-[11px] tracking-wider text-[#bfa0f0]">Daniel</span>
              <span aria-hidden="true">·</span>
              <span className="truncate">Sala {room.index} de V</span>
            </div>
            {hasMultipleLines && (
              <button
                type="button"
                onClick={onAdvanceLine}
                className="text-xs text-[#bfa0f0] hover:text-[#f2e9df] transition-colors whitespace-nowrap shrink-0 underline underline-offset-4 cursor-pointer min-h-[28px] px-1"
              >
                {safeIndex + 1}/{room.danielLines.length} · Continuar
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={onAdvanceLine}
            className="text-left w-full cursor-pointer group focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#bfa0f0]"
          >
            <p className="text-[17px] sm:text-lg leading-[1.5] text-[#f2e9df] transition-opacity duration-200">
              “{currentLine}”
            </p>
          </button>
        </div>
      </div>

      {/* Room step controls sized for comfortable mobile thumb taps */}
      <div className="mt-4 pt-3 border-t border-[#3d0c19] flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onPrevRoom}
          disabled={!canPrev}
          className="inline-flex items-center gap-2 min-h-[44px] px-4 text-sm text-[#dfd2c4] border border-[#3d0c19] bg-[#16101a] hover:bg-[#290710] hover:border-[#721931] disabled:opacity-35 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4 shrink-0" />
          <span>Anterior</span>
        </button>

        <span className="text-xs text-[#b8a799] hidden sm:inline whitespace-nowrap">
          Toque no cenário ou deslize para caminhar
        </span>

        <button
          type="button"
          onClick={onNextRoom}
          disabled={!canNext}
          className="inline-flex items-center gap-2 min-h-[44px] px-4 text-sm text-[#f2e9df] border border-[#8d5bd6] bg-[#3d0c19] hover:bg-[#561224] disabled:opacity-35 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span>{canNext ? 'Próxima sala' : 'Fim do tour'}</span>
          <ChevronRight className="w-4 h-4 shrink-0" />
        </button>
      </div>
    </div>
  );
}
