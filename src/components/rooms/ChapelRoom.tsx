import { useState, type FormEvent } from 'react';
import { Sparkles } from 'lucide-react';
import { ROSE_PETAL_WISHES } from '../../data/castleContent';
import type { ChapelWish } from '../../types/castle';
import { castleAudio } from '../../utils/audio';
import { BeadedDivider, EmbroideredCorner } from '../EmbroideryOrnaments';

interface ChapelRoomProps {
  litPetals: number[];
  onTogglePetal: (id: number) => void;
  onLightAll: () => void;
  savedWishes: ChapelWish[];
  onAddWish: (text: string) => void;
}

export function ChapelRoom({
  litPetals,
  onTogglePetal,
  onLightAll,
  savedWishes,
  onAddWish,
}: ChapelRoomProps) {
  const [selectedPetal, setSelectedPetal] = useState<number>(0);
  const [draftWish, setDraftWish] = useState('');

  const allLit = litPetals.length === ROSE_PETAL_WISHES.length;
  const activeWish = ROSE_PETAL_WISHES[selectedPetal] ?? ROSE_PETAL_WISHES[0];

  const handlePetalClick = (id: number) => {
    setSelectedPetal(id);
    onTogglePetal(id);
    castleAudio.playChime(id);
  };

  const handleSubmitWish = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = draftWish.trim();
    if (!cleaned) return;
    onAddWish(cleaned);
    setDraftWish('');
    castleAudio.playChime(7);
  };

  return (
    <section aria-labelledby="chapel-heading" className="animate-soft-enter max-w-5xl mx-auto w-full">
      <div className="text-center mb-8">
        <p className="text-xs tracking-[0.16em] text-[#cbbcaf] mb-2">
          Salão IV · Votos para 2027
        </p>
        <h2
          id="chapel-heading"
          className="font-display text-4xl sm:text-5xl text-[#f2e9df] tracking-wide"
        >
          Capela dos Vitrais
        </h2>
        <p className="text-base italic text-[#cbbcaf] mt-2">
          Toque nas oito pétalas da rosácea para acender cada desejo no vitral acima
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        {/* Interactive Gothic Cathedral Rose Window (Rock Alarm reference) */}
        <div className="lg:col-span-6 bg-[#0f0b12] border border-[#561224] p-6 sm:p-8 flex flex-col items-center justify-center relative">
          <EmbroideredCorner position="tl" className="absolute top-1.5 left-1.5 opacity-80" />
          <EmbroideredCorner position="tr" className="absolute top-1.5 right-1.5 opacity-80" />

          <div className="relative w-full max-w-[290px] aspect-square flex items-center justify-center">
            <svg viewBox="0 0 240 240" className="w-full h-full select-none" role="group" aria-label="Vitral rosácea interativo">
              {/* Outer beaded lace ring */}
              <circle cx="120" cy="120" r="110" fill="none" stroke="#721931" strokeWidth="1.5" />
              <circle
                cx="120"
                cy="120"
                r="102"
                fill="none"
                stroke="#bfa0f0"
                strokeWidth="1"
                strokeDasharray="3 5"
                opacity={allLit ? '0.95' : '0.45'}
              />
              <circle cx="120" cy="120" r="92" fill="#08060a" stroke="#561224" strokeWidth="2" />

              {ROSE_PETAL_WISHES.map((petal, idx) => {
                const angleDeg = idx * 45 - 90;
                const isLit = litPetals.includes(petal.id);
                const isSelected = selectedPetal === petal.id;
                const fillColor = isLit
                  ? idx % 2 === 0
                    ? '#8d5bd6'
                    : '#8c233f'
                  : '#1e1623';
                const strokeColor = isSelected ? '#f2e9df' : isLit ? '#dac9f8' : '#561224';

                return (
                  <g
                    key={petal.id}
                    transform={`rotate(${angleDeg} 120 120)`}
                    onClick={() => handlePetalClick(petal.id)}
                    className="cursor-pointer focus:outline-none"
                    role="button"
                    tabIndex={0}
                    aria-label={`Acender voto: ${petal.word}`}
                    aria-pressed={isLit}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handlePetalClick(petal.id);
                      }
                    }}
                  >
                    <path
                      d="M120 100 L102 64 Q120 26 138 64 Z"
                      fill={fillColor}
                      stroke={strokeColor}
                      strokeWidth={isSelected ? '2.2' : '1.4'}
                      className="transition-all duration-200 hover:brightness-125"
                    />
                    <circle
                      cx="120"
                      cy="62"
                      r="5"
                      fill={isLit ? '#f2e9df' : '#3d0c19'}
                      opacity={isLit ? '0.92' : '0.6'}
                    />
                  </g>
                );
              })}

              {/* Central medallion */}
              <circle
                cx="120"
                cy="120"
                r="26"
                fill={allLit ? '#58318c' : '#290710'}
                stroke={allLit ? '#dac9f8' : '#8c233f'}
                strokeWidth="2"
              />
              <text
                x="120"
                y="126"
                textAnchor="middle"
                fill="#f2e9df"
                fontFamily="Pirata One, Georgia, serif"
                fontSize="20"
              >
                {litPetals.length}/8
              </text>
            </svg>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            {ROSE_PETAL_WISHES.map((petal) => {
              const isLit = litPetals.includes(petal.id);
              return (
                <button
                  key={petal.id}
                  type="button"
                  onClick={() => handlePetalClick(petal.id)}
                  className={`min-h-[38px] px-3 text-xs border transition-colors cursor-pointer whitespace-nowrap ${
                    isLit
                      ? 'bg-[#3d0c19] border-[#bfa0f0] text-[#f2e9df]'
                      : 'bg-[#16101a] border-[#3d0c19] text-[#cbbcaf] hover:border-[#721931]'
                  }`}
                >
                  {petal.word}
                </button>
              );
            })}
          </div>

          {!allLit && (
            <button
              type="button"
              onClick={() => {
                onLightAll();
                castleAudio.playChime(6);
              }}
              className="mt-4 inline-flex items-center gap-2 min-h-[44px] px-4 text-xs text-[#dac9f8] border border-[#58318c] bg-[#2a1642] hover:bg-[#381d57] transition-colors cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              <span>Acender todo o vitral</span>
            </button>
          )}
        </div>

        {/* Active Blessing & Personal Saved Wishes */}
        <div className="lg:col-span-6 embroidery-frame bg-[#18070f] p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div>
            <p className="text-xs text-[#bfa0f0] mb-2">
              {allLit ? 'Rosácea completa · 8 de 8 votos acesos' : `Pétala selecionada · ${activeWish.word}`}
            </p>
            <h3 className="font-display text-3xl sm:text-4xl text-[#f2e9df] mb-3">
              {activeWish.word}
            </h3>
            <p className="text-[19px] leading-[1.65] text-[#f2e9df]">
              {activeWish.blessing}
            </p>

            {allLit && (
              <p className="mt-4 text-base italic text-[#dac9f8]">
                A capela inteira está iluminada em vinho e roxo pra você. Que 2027 seja o ano mais bonito da sua vida, Lyvia.
              </p>
            )}
          </div>

          <div>
            <BeadedDivider className="mb-6" />
            <h4 className="font-display text-2xl text-[#f2e9df] mb-2">
              Guarde um desejo neste altar
            </h4>
            <p className="text-sm text-[#cbbcaf] mb-4">
              Escreva algo que você quer viver em 2027. Fica salvo só neste aparelho.
            </p>

            <form onSubmit={handleSubmitWish} className="flex flex-col sm:flex-row gap-2">
              <label htmlFor="chapel-wish-input" className="sr-only">
                Seu desejo para 2027
              </label>
              <input
                id="chapel-wish-input"
                type="text"
                maxLength={120}
                value={draftWish}
                onChange={(e) => setDraftWish(e.target.value)}
                placeholder="Ex.: viajar em paz, sorrir mais..."
                className="flex-1 min-h-[44px] px-4 bg-[#0f0b12] border border-[#561224] text-[#f2e9df] placeholder:text-[#b8a799]/65 text-base focus:outline-none focus:border-[#bfa0f0]"
              />
              <button
                type="submit"
                className="min-h-[44px] px-5 bg-[#3d0c19] border border-[#8d5bd6] text-[#f2e9df] text-sm hover:bg-[#561224] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Guardar voto
              </button>
            </form>

            {savedWishes.length > 0 && (
              <ul className="mt-4 divide-y divide-[#3d0c19]">
                {savedWishes.slice(0, 4).map((w) => (
                  <li key={w.id} className="py-2.5 flex items-baseline justify-between gap-4">
                    <span className="text-[16px] text-[#f2e9df]">{w.text}</span>
                    <span className="text-xs text-[#cbbcaf] whitespace-nowrap shrink-0">
                      {w.createdAt}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
