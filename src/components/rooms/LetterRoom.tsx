import { useState } from 'react';
import { EXACT_NEW_YEAR_LETTER } from '../../data/castleContent';
import { castleAudio } from '../../utils/audio';
import { BeadedDivider, EmbroideredCorner, EmbroideredMoth, WaxSeal } from '../EmbroideryOrnaments';

export function LetterRoom() {
  const [sealedGlow, setSealedGlow] = useState(false);

  const handleToggleSeal = () => {
    setSealedGlow((prev) => !prev);
    castleAudio.playChime(sealedGlow ? 2 : 5);
  };

  return (
    <section
      aria-labelledby="letter-heading"
      className="animate-soft-enter max-w-3xl mx-auto w-full"
    >
      <div
        className={`embroidery-frame bg-[#18070f] px-6 py-8 sm:px-10 sm:py-12 transition-all duration-300 ${
          sealedGlow ? 'shadow-[0_0_52px_-12px_rgba(141,91,214,0.38)]' : ''
        }`}
      >
        {/* Four ornate embroidered rose & thorn corners (Kissing Death reference) */}
        <EmbroideredCorner position="tl" className="absolute top-2 left-2" />
        <EmbroideredCorner position="tr" className="absolute top-2 right-2" />
        <EmbroideredCorner position="bl" className="absolute bottom-2 left-2" />
        <EmbroideredCorner position="br" className="absolute bottom-2 right-2" />

        <div className="flex flex-col items-center text-center mb-6">
          <EmbroideredMoth className="mb-3 opacity-90" />
          <p className="text-xs tracking-[0.16em] text-[#cbbcaf] mb-2">
            Salão II · Carta de Ano Novo
          </p>
          <h2
            id="letter-heading"
            className="font-display text-4xl sm:text-5xl text-[#f2e9df] tracking-wide"
          >
            Feliz Ano Novo, Lyvia
          </h2>
          <p className="text-base italic text-[#cbbcaf] mt-2">
            Sobre tudo o que você significou pra mim neste ano
          </p>
        </div>

        <BeadedDivider className="mb-8" />

        {/* Verbatim user-requested text rendered with optimal reading measure and dark-mode comfort */}
        <blockquote className="max-w-[60ch] mx-auto text-left sm:text-center">
          <p className="text-[19px] sm:text-[22px] leading-[1.82] tracking-[0.01em] text-[#f2e9df] font-normal">
            {EXACT_NEW_YEAR_LETTER}
          </p>
        </blockquote>

        <BeadedDivider className="mt-8 mb-6" />

        <div className="flex flex-col items-center gap-3">
          <button
            type="button"
            onClick={handleToggleSeal}
            aria-pressed={sealedGlow}
            className="group inline-flex flex-col items-center gap-2 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#bfa0f0] cursor-pointer min-h-[44px] min-w-[44px]"
          >
            <span className="transition-transform duration-200 group-hover:scale-105 group-active:scale-95">
              <WaxSeal active={sealedGlow} />
            </span>
            <span className="text-xs text-[#cbbcaf] group-hover:text-[#dac9f8] transition-colors">
              {sealedGlow ? 'Selo iluminado · Com todo carinho, Daniel' : 'Toque no selo para guardar'}
            </span>
          </button>
        </div>
      </div>
    </section>
  );
}
