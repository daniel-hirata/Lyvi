import { RotateCcw, Sparkles } from 'lucide-react';
import { BeadedDivider, EmbroideredCorner, EmbroideredMoth } from '../EmbroideryOrnaments';

interface BalconyRoomProps {
  lanternCount: number;
  onReleaseLanterns: () => void;
  onRestartTour: () => void;
  onReplayIntro: () => void;
}

export function BalconyRoom({
  lanternCount,
  onReleaseLanterns,
  onRestartTour,
  onReplayIntro,
}: BalconyRoomProps) {
  return (
    <section
      aria-labelledby="balcony-heading"
      className="animate-soft-enter max-w-3xl mx-auto w-full"
    >
      <div className="embroidery-frame bg-[#120714] px-6 py-8 sm:px-10 sm:py-12 text-center relative">
        <EmbroideredCorner position="tl" className="absolute top-2 left-2" />
        <EmbroideredCorner position="tr" className="absolute top-2 right-2" />
        <EmbroideredCorner position="bl" className="absolute bottom-2 left-2" />
        <EmbroideredCorner position="br" className="absolute bottom-2 right-2" />

        <div className="flex justify-center mb-4">
          <EmbroideredMoth className="animate-gentle-float" />
        </div>

        {/* Embroidered L · 2027 Crest inspired by Magic History / Requiem */}
        <div className="inline-flex flex-col items-center justify-center border border-[#8c233f] bg-[#290710]/70 px-6 py-4 mb-6">
          <span className="font-display text-4xl sm:text-5xl text-[#f2e9df] leading-none">
            L · 2027
          </span>
          <span className="text-xs tracking-[0.2em] text-[#dac9f8] mt-1">
            Com carinho · Daniel
          </span>
        </div>

        <h2
          id="balcony-heading"
          className="font-display text-4xl sm:text-5xl text-[#f2e9df] tracking-wide mb-3"
        >
          Um Novo Ano Sob as Estrelas
        </h2>

        <p className="text-[19px] sm:text-xl leading-[1.68] text-[#dfd2c4] max-w-[50ch] mx-auto">
          Que cada noite deste ano novo tenha a calma dessa varanda, e que você nunca esqueça o quanto é especial, incrível e amada.
        </p>

        <BeadedDivider className="my-8" />

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <button
            type="button"
            onClick={onReleaseLanterns}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 min-h-[48px] px-6 bg-[#3d0c19] border border-[#bfa0f0] text-[#f2e9df] text-base hover:bg-[#561224] active:scale-[0.98] transition-all cursor-pointer"
          >
            <Sparkles className="w-4 h-4 shrink-0" />
            <span>Soltar lanternas no céu</span>
          </button>

          <button
            type="button"
            onClick={onRestartTour}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 min-h-[48px] px-6 bg-[#0f0b12] border border-[#561224] text-[#dfd2c4] text-base hover:bg-[#290710] hover:border-[#8c233f] active:scale-[0.98] transition-all cursor-pointer"
          >
            <RotateCcw className="w-4 h-4 shrink-0" />
            <span>Voltar ao portão</span>
          </button>
        </div>

        <p className="text-xs text-[#cbbcaf] mt-6 tabular-nums">
          {lanternCount > 0
            ? `${lanternCount} ${lanternCount === 1 ? 'lanterna solta' : 'lanternas soltas'} nesta noite · Toque no céu do castelo para enviar mais`
            : 'Dica: toque diretamente no céu pixelado acima para soltar lanternas'}
        </p>

        <button
          type="button"
          onClick={onReplayIntro}
          className="mt-4 inline-flex items-center justify-center min-h-[40px] px-3 text-xs text-[#bfa0f0] hover:text-[#f2e9df] underline underline-offset-4 transition-colors cursor-pointer"
        >
          Rever abertura do coração
        </button>
      </div>
    </section>
  );
}
