import { useState } from 'react';
import { BookOpen } from 'lucide-react';
import { MEMORY_BOOKS } from '../../data/castleContent';
import type { MemoryBook } from '../../types/castle';
import { castleAudio } from '../../utils/audio';
import { BeadedDivider, EmbroideredCorner, EmbroideredMoth } from '../EmbroideryOrnaments';

export function LibraryRoom() {
  const [selectedId, setSelectedId] = useState<string>(MEMORY_BOOKS[0].id);
  const activeBook: MemoryBook =
    MEMORY_BOOKS.find((b) => b.id === selectedId) ?? MEMORY_BOOKS[0];

  const handleSelect = (book: MemoryBook, index: number) => {
    setSelectedId(book.id);
    castleAudio.playChime(index);
  };

  const spineStyles: Record<MemoryBook['color'], string> = {
    wine: 'bg-[#4e1021] border-[#8c233f] text-[#f2e9df] hover:bg-[#61152a]',
    obsidian: 'bg-[#120d17] border-[#561224] text-[#f2e9df] hover:bg-[#1e1526]',
    violet: 'bg-[#2a1642] border-[#8d5bd6] text-[#f2e9df] hover:bg-[#381d57]',
  };

  return (
    <section aria-labelledby="library-heading" className="animate-soft-enter max-w-5xl mx-auto w-full">
      <div className="text-center mb-8">
        <p className="text-xs tracking-[0.16em] text-[#cbbcaf] mb-2">
          Salão III · Acervo do Castelo
        </p>
        <h2
          id="library-heading"
          className="font-display text-4xl sm:text-5xl text-[#f2e9df] tracking-wide"
        >
          Biblioteca das Memórias
        </h2>
        <p className="text-base italic text-[#cbbcaf] mt-2">
          Toque em uma lombada da pilha para abrir a lembrança guardada
        </p>
      </div>

      {/* Desktop 2-column split (Kissing Death stacked books + open embroidered page); stacks cleanly on mobile */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        {/* Stacked antique books column */}
        <div className="lg:col-span-6 flex flex-col items-center justify-center bg-[#0f0b12] border border-[#3d0c19] p-6 sm:p-8 relative">
          <EmbroideredCorner position="tl" className="absolute top-1.5 left-1.5 opacity-75" />
          <EmbroideredCorner position="br" className="absolute bottom-1.5 right-1.5 opacity-75" />

          <EmbroideredMoth className="mb-4 animate-gentle-float opacity-85" />

          <div className="w-full max-w-sm flex flex-col items-center gap-2 py-2">
            {MEMORY_BOOKS.map((book, idx) => {
              const isSelected = book.id === selectedId;
              return (
                <button
                  key={book.id}
                  type="button"
                  onClick={() => handleSelect(book, idx)}
                  aria-pressed={isSelected}
                  style={{
                    width: `${book.widthPct}%`,
                    transform: isSelected
                      ? `translateX(${book.offsetPx + 10}px)`
                      : `translateX(${book.offsetPx}px)`,
                  }}
                  className={`relative min-h-[54px] px-4 py-3 border text-left transition-all duration-200 cursor-pointer flex items-center justify-between gap-3 ${spineStyles[book.color]} ${
                    isSelected
                      ? 'ring-1 ring-[#bfa0f0] shadow-[0_8px_24px_-8px_rgba(141,91,214,0.45)]'
                      : 'opacity-88 hover:opacity-100'
                  }`}
                >
                  {/* Vertical stitched rib detail mimicking antique leather spines */}
                  <span
                    aria-hidden="true"
                    className="absolute left-2 top-1.5 bottom-1.5 w-px bg-[#dfd2c4]/30"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute right-8 top-1.5 bottom-1.5 w-px bg-[#dfd2c4]/25"
                  />

                  <div className="pl-2 min-w-0">
                    <span className="font-display text-xl leading-none tracking-wide block truncate">
                      {book.spineTitle}
                    </span>
                    <span className="text-xs text-[#dfd2c4]/85 block truncate mt-0.5">
                      {book.subtitle}
                    </span>
                  </div>

                  <span className="font-pixel text-[11px] text-[#dac9f8] shrink-0">
                    {book.roman}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Stone shelf base */}
          <div className="w-full max-w-sm h-3 bg-[#1d1624] border-t border-[#721931] mt-2" />
          <p className="text-xs text-[#b8a799] mt-4">
            5 volumes guardados · Volume {activeBook.roman} aberto
          </p>
        </div>

        {/* Open illuminated book page */}
        <article className="lg:col-span-6 embroidery-frame bg-[#18070f] p-6 sm:p-8 flex flex-col justify-between relative">
          <EmbroideredCorner position="tr" className="absolute top-2 right-2 opacity-80" />
          <EmbroideredCorner position="bl" className="absolute bottom-2 left-2 opacity-80" />

          <div>
            <div className="flex items-center gap-2 text-xs text-[#bfa0f0] mb-3">
              <BookOpen className="w-4 h-4 shrink-0" />
              <span>Volume {activeBook.roman} · {activeBook.subtitle}</span>
            </div>

            <h3 className="font-display text-3xl sm:text-4xl text-[#f2e9df] mb-4">
              {activeBook.spineTitle}
            </h3>

            <BeadedDivider className="mb-6" />

            <p className="text-xl italic leading-[1.6] text-[#dac9f8] mb-6">
              {activeBook.quote}
            </p>

            <p className="text-[18px] leading-[1.7] text-[#f2e9df]">
              {activeBook.note}
            </p>
          </div>

          <div className="mt-8 pt-4 border-t border-[#3d0c19] flex items-center justify-between text-xs text-[#cbbcaf]">
            <span>Arquivo de Daniel para Lyvia</span>
            <span className="font-pixel text-[11px]">{activeBook.roman}/V</span>
          </div>
        </article>
      </div>
    </section>
  );
}
