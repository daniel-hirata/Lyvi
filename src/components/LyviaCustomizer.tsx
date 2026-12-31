import { useEffect, useRef, useState } from 'react';
import { ChevronRight, Shuffle, Sparkles } from 'lucide-react';
import type {
  AccessoryStyle,
  BottomStyle,
  GlassesStyle,
  HairColorId,
  HairStyle,
  LyviaAppearance,
  TopStyle,
} from '../types/castle';
import { castleAudio } from '../utils/audio';
import { drawCustomizableLyvia } from '../utils/lyviaSprite';
import { EmbroideredCorner } from './EmbroideryOrnaments';

interface LyviaCustomizerProps {
  appearance: LyviaAppearance;
  onChange: (next: LyviaAppearance) => void;
  onConfirm: () => void;
}

type CategoryId = 'hair' | 'color' | 'glasses' | 'top' | 'bottom' | 'extra';

const CATEGORIES: { id: CategoryId; label: string }[] = [
  { id: 'hair', label: 'Cabelo' },
  { id: 'color', label: 'Cor' },
  { id: 'glasses', label: 'Óculos' },
  { id: 'top', label: 'Roupa' },
  { id: 'bottom', label: 'Calça' },
  { id: 'extra', label: 'Extra' },
];

const HAIR_OPTIONS: { id: HairStyle; label: string; hint: string }[] = [
  { id: 'wavy', label: 'Ondulado', hint: 'Igual à foto' },
  { id: 'straight', label: 'Liso longo', hint: 'Clássico' },
  { id: 'bun', label: 'Coque alto', hint: 'Gótico' },
  { id: 'bangs', label: 'Com franja', hint: 'Fofo' },
];

const COLOR_OPTIONS: { id: HairColorId; label: string; swatch: string }[] = [
  { id: 'espresso', label: 'Castanho', swatch: '#2b1820' },
  { id: 'obsidian', label: 'Preto', swatch: '#15101d' },
  { id: 'wine', label: 'Vinho', swatch: '#561224' },
  { id: 'plum', label: 'Ameixa', swatch: '#4a2376' },
];

const GLASSES_OPTIONS: { id: GlassesStyle; label: string; swatch: string }[] = [
  { id: 'thin_violet', label: 'Fino violeta', swatch: '#5d5fe0' },
  { id: 'gothic_black', label: 'Preto gótico', swatch: '#140f1a' },
  { id: 'gold', label: 'Dourado', swatch: '#d6b672' },
  { id: 'none', label: 'Sem óculos', swatch: '#3d0c19' },
];

const TOP_OPTIONS: { id: TopStyle; label: string; swatch: string }[] = [
  { id: 'black_top', label: 'Blusa preta', swatch: '#18121f' },
  { id: 'wine_corset', label: 'Corpete vinho', swatch: '#561224' },
  { id: 'violet_sweater', label: 'Suéter roxo', swatch: '#4f2c80' },
  { id: 'lace_blouse', label: 'Camisa renda', swatch: '#dfd2c4' },
];

const BOTTOM_OPTIONS: { id: BottomStyle; label: string; swatch: string }[] = [
  { id: 'black_pants', label: 'Calça preta', swatch: '#17121f' },
  { id: 'dark_jeans', label: 'Jeans escuro', swatch: '#28304d' },
  { id: 'wine_skirt', label: 'Saia vinho', swatch: '#721931' },
  { id: 'lace_skirt', label: 'Saia renda', swatch: '#bfa0f0' },
];

const EXTRA_OPTIONS: { id: AccessoryStyle; label: string; swatch: string }[] = [
  { id: 'heart_necklace', label: 'Colar coração', swatch: '#be3a5d' },
  { id: 'wine_bow', label: 'Laço vinho', swatch: '#821c38' },
  { id: 'mini_crown', label: 'Coroa roxa', swatch: '#bfa0f0' },
  { id: 'none', label: 'Nenhum', swatch: '#241a2b' },
];

interface Sparkle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  life: number;
  maxLife: number;
}

export function LyviaCustomizer({
  appearance,
  onChange,
  onConfirm,
}: LyviaCustomizerProps) {
  const [category, setCategory] = useState<CategoryId>('hair');
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const appearanceRef = useRef(appearance);
  const sparksRef = useRef<Sparkle[]>([]);

  useEffect(() => {
    appearanceRef.current = appearance;
  }, [appearance]);

  const burstSparkles = () => {
    const colors = ['#dac9f8', '#8d5bd6', '#be3a5d', '#f2e9df'];
    for (let i = 0; i < 16; i += 1) {
      const ang = (Math.PI * 2 * i) / 16 + Math.random() * 0.2;
      const spd = 14 + Math.random() * 28;
      sparksRef.current.push({
        x: 64,
        y: 52,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        color: colors[i % colors.length],
        life: 0,
        maxLife: 0.45 + Math.random() * 0.28,
      });
    }
  };

  const applyPatch = (patch: Partial<LyviaAppearance>, chimeIdx: number) => {
    onChange({ ...appearance, ...patch });
    burstSparkles();
    castleAudio.playChime(chimeIdx);
  };

  const handleRandomize = () => {
    const pick = <T,>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)];
    onChange({
      hairStyle: pick(HAIR_OPTIONS).id,
      hairColor: pick(COLOR_OPTIONS).id,
      glasses: pick(GLASSES_OPTIONS).id,
      topStyle: pick(TOP_OPTIONS).id,
      bottomStyle: pick(BOTTOM_OPTIONS).id,
      accessory: pick(EXTRA_OPTIONS).id,
    });
    burstSparkles();
    castleAudio.playChime(6);
  };

  // Live animated gothic mirror pixel preview canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 128;
    const H = 104;
    let rafId = 0;
    let prev = performance.now();
    let time = 0;

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - prev) / 1000);
      prev = now;
      time += dt;

      ctx.imageSmoothingEnabled = false;
      ctx.fillStyle = '#09060d';
      ctx.fillRect(0, 0, W, H);

      // Subtle textured castle stone behind the arched mirror
      for (let r = 0; r < 14; r += 1) {
        const y = r * 8;
        const off = r % 2 === 0 ? 0 : 8;
        for (let c = -1; c < 10; c += 1) {
          const v = Math.sin(c * 19.3 + r * 31.1) * 43758.5;
          const n = v - Math.floor(v);
          ctx.fillStyle = n > 0.72 ? '#1e1626' : '#120d17';
          ctx.fillRect(c * 16 + off + 1, y + 1, 14, 6);
        }
      }

      // Soft arched gothic mirror halo in wine & violet
      const grad = ctx.createRadialGradient(64, 52, 6, 64, 52, 54);
      grad.addColorStop(0, 'rgba(141, 91, 214, 0.34)');
      grad.addColorStop(0.55, 'rgba(114, 25, 49, 0.28)');
      grad.addColorStop(1, 'rgba(8, 6, 10, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      // Pointed gothic mirror alcove behind Lyvia
      ctx.fillStyle = '#1b0914';
      ctx.beginPath();
      ctx.moveTo(32, 92);
      ctx.lineTo(32, 34);
      ctx.quadraticCurveTo(32, 10, 64, 8);
      ctx.quadraticCurveTo(96, 10, 96, 34);
      ctx.lineTo(96, 92);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#8c233f';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Tiny twin candles flanking the mirror
      [24, 104].forEach((cx, i) => {
        const flick = Math.sin(time * 9 + i * 3) > 0 ? 1 : 0;
        ctx.fillStyle = '#dfd2c4';
        ctx.fillRect(cx - 1, 78, 2, 10);
        ctx.fillStyle = '#be3a5d';
        ctx.fillRect(cx - 1 + flick, 74, 2, 4);
        ctx.fillStyle = '#f6cfab';
        ctx.fillRect(cx - 1 + flick, 75, 1, 2);
      });

      // Tiny burgundy embroidered pedestal rug
      ctx.fillStyle = '#3d0c19';
      ctx.fillRect(36, 90, 56, 8);
      ctx.fillStyle = '#561224';
      ctx.fillRect(38, 91, 52, 6);
      for (let x = 40; x < 88; x += 6) {
        ctx.fillStyle = '#dac9f8';
        ctx.globalAlpha = 0.55;
        ctx.fillRect(x, 92, 2, 1);
        ctx.fillRect(x, 95, 2, 1);
      }
      ctx.globalAlpha = 1;

      // Floating pixel moths orbiting the mirror
      for (let m = 0; m < 3; m += 1) {
        const mx = 64 + Math.sin(time * 1.4 + m * 2.1) * 28;
        const my = 26 + Math.cos(time * 1.9 + m * 1.7) * 12;
        ctx.fillStyle = '#dac9f8';
        ctx.globalAlpha = 0.72;
        ctx.fillRect(Math.floor(mx), Math.floor(my), 2, 1);
      }
      ctx.globalAlpha = 1;

      // Draw Lyvia large & crisp in the center of the mirror!
      drawCustomizableLyvia(ctx, 64, 93, time, appearanceRef.current, { scale: 1.9 });

      // Outfit-change sparkle burst
      for (let i = sparksRef.current.length - 1; i >= 0; i -= 1) {
        const sp = sparksRef.current[i];
        sp.life += dt;
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;
        const a = Math.max(0, 1 - sp.life / sp.maxLife);
        if (a <= 0) sparksRef.current.splice(i, 1);
        else {
          ctx.fillStyle = sp.color;
          ctx.globalAlpha = a;
          ctx.fillRect(Math.floor(sp.x), Math.floor(sp.y), 2, 2);
        }
      }
      ctx.globalAlpha = 1;

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const renderOptions = () => {
    if (category === 'hair') {
      return HAIR_OPTIONS.map((o, i) => {
        const active = appearance.hairStyle === o.id;
        return (
          <button
            key={o.id}
            type="button"
            onClick={() => applyPatch({ hairStyle: o.id }, i)}
            aria-pressed={active}
            className={`min-h-[48px] px-3 py-2 border text-left transition-colors cursor-pointer ${
              active
                ? 'bg-[#3d0c19] border-[#bfa0f0] text-[#f2e9df]'
                : 'bg-[#16101a] border-[#561224] text-[#dfd2c4] hover:border-[#8c233f]'
            }`}
          >
            <span className="block text-[15px] leading-tight truncate">{o.label}</span>
            <span className="block text-[11px] text-[#cbbcaf] truncate">{o.hint}</span>
          </button>
        );
      });
    }
    if (category === 'color') {
      return COLOR_OPTIONS.map((o, i) => {
        const active = appearance.hairColor === o.id;
        return (
          <button
            key={o.id}
            type="button"
            onClick={() => applyPatch({ hairColor: o.id }, i)}
            aria-pressed={active}
            className={`min-h-[48px] px-3 py-2 border flex items-center gap-2.5 text-left transition-colors cursor-pointer ${
              active
                ? 'bg-[#3d0c19] border-[#bfa0f0] text-[#f2e9df]'
                : 'bg-[#16101a] border-[#561224] text-[#dfd2c4] hover:border-[#8c233f]'
            }`}
          >
            <span
              className="w-5 h-5 shrink-0 border border-[#dfd2c4]/60"
              style={{ backgroundColor: o.swatch }}
              aria-hidden="true"
            />
            <span className="text-[15px] truncate">{o.label}</span>
          </button>
        );
      });
    }
    if (category === 'glasses') {
      return GLASSES_OPTIONS.map((o, i) => {
        const active = appearance.glasses === o.id;
        return (
          <button
            key={o.id}
            type="button"
            onClick={() => applyPatch({ glasses: o.id }, i)}
            aria-pressed={active}
            className={`min-h-[48px] px-3 py-2 border flex items-center gap-2.5 text-left transition-colors cursor-pointer ${
              active
                ? 'bg-[#3d0c19] border-[#bfa0f0] text-[#f2e9df]'
                : 'bg-[#16101a] border-[#561224] text-[#dfd2c4] hover:border-[#8c233f]'
            }`}
          >
            <span
              className="w-4 h-4 shrink-0 border border-[#dfd2c4]/60"
              style={{ backgroundColor: o.swatch }}
              aria-hidden="true"
            />
            <span className="text-[15px] truncate">{o.label}</span>
          </button>
        );
      });
    }
    if (category === 'top') {
      return TOP_OPTIONS.map((o, i) => {
        const active = appearance.topStyle === o.id;
        return (
          <button
            key={o.id}
            type="button"
            onClick={() => applyPatch({ topStyle: o.id }, i)}
            aria-pressed={active}
            className={`min-h-[48px] px-3 py-2 border flex items-center gap-2.5 text-left transition-colors cursor-pointer ${
              active
                ? 'bg-[#3d0c19] border-[#bfa0f0] text-[#f2e9df]'
                : 'bg-[#16101a] border-[#561224] text-[#dfd2c4] hover:border-[#8c233f]'
            }`}
          >
            <span
              className="w-4 h-4 shrink-0 border border-[#dfd2c4]/60"
              style={{ backgroundColor: o.swatch }}
              aria-hidden="true"
            />
            <span className="text-[15px] truncate">{o.label}</span>
          </button>
        );
      });
    }
    if (category === 'bottom') {
      return BOTTOM_OPTIONS.map((o, i) => {
        const active = appearance.bottomStyle === o.id;
        return (
          <button
            key={o.id}
            type="button"
            onClick={() => applyPatch({ bottomStyle: o.id }, i)}
            aria-pressed={active}
            className={`min-h-[48px] px-3 py-2 border flex items-center gap-2.5 text-left transition-colors cursor-pointer ${
              active
                ? 'bg-[#3d0c19] border-[#bfa0f0] text-[#f2e9df]'
                : 'bg-[#16101a] border-[#561224] text-[#dfd2c4] hover:border-[#8c233f]'
            }`}
          >
            <span
              className="w-4 h-4 shrink-0 border border-[#dfd2c4]/60"
              style={{ backgroundColor: o.swatch }}
              aria-hidden="true"
            />
            <span className="text-[15px] truncate">{o.label}</span>
          </button>
        );
      });
    }
    return EXTRA_OPTIONS.map((o, i) => {
      const active = appearance.accessory === o.id;
      return (
        <button
          key={o.id}
          type="button"
          onClick={() => applyPatch({ accessory: o.id }, i)}
          aria-pressed={active}
          className={`min-h-[48px] px-3 py-2 border flex items-center gap-2.5 text-left transition-colors cursor-pointer ${
            active
              ? 'bg-[#3d0c19] border-[#bfa0f0] text-[#f2e9df]'
              : 'bg-[#16101a] border-[#561224] text-[#dfd2c4] hover:border-[#8c233f]'
          }`}
        >
          <span
            className="w-4 h-4 shrink-0 border border-[#dfd2c4]/60"
            style={{ backgroundColor: o.swatch }}
            aria-hidden="true"
          />
          <span className="text-[15px] truncate">{o.label}</span>
        </button>
      );
    });
  };

  return (
    /* No-scroll mobile & desktop customizer fitting neatly inside the viewport */
    <div className="h-[calc(100svh-48px-56px)] md:h-[calc(100svh-56px)] w-full max-w-5xl mx-auto px-3 sm:px-6 py-2 sm:py-6 flex flex-col lg:grid lg:grid-cols-12 lg:items-center gap-3 sm:gap-6 overflow-hidden">
      {/* Live Animated Mirror Stage */}
      <div className="relative flex-1 min-h-[168px] lg:col-span-6 lg:h-[440px] embroidery-frame bg-[#0f0b12] overflow-hidden flex items-center justify-center">
        <canvas
          ref={canvasRef}
          width={128}
          height={104}
          aria-label="Prévia animada da personagem pixelada da Lyvia"
          className="pixel-crisp block w-full h-full object-contain"
        />

        <EmbroideredCorner position="tl" className="absolute top-1.5 left-1.5 w-8 h-8 opacity-80" />
        <EmbroideredCorner position="tr" className="absolute top-1.5 right-1.5 w-8 h-8 opacity-80" />

        <div className="pointer-events-none absolute top-2.5 left-1/2 -translate-x-1/2 bg-[#08060a]/80 border border-[#561224] px-3 py-1">
          <span className="font-pixel text-[10px] text-[#dac9f8] whitespace-nowrap">
            Camarim da Lyvia
          </span>
        </div>

        <button
          type="button"
          onClick={handleRandomize}
          aria-label="Sortear visual aleatório"
          className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1.5 min-h-[36px] px-3 bg-[#08060a]/82 border border-[#721931] text-xs text-[#f2e9df] hover:bg-[#3d0c19] hover:border-[#bfa0f0] transition-colors cursor-pointer whitespace-nowrap"
        >
          <Shuffle className="w-3.5 h-3.5 shrink-0" />
          <span>Aleatório</span>
        </button>
      </div>

      {/* Category Tabs + Selection Grid + Confirm CTA */}
      <div className="shrink-0 lg:col-span-6 embroidery-frame bg-[#120714] px-4 py-3.5 sm:px-6 sm:py-6 flex flex-col gap-3 sm:gap-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="text-[11px] text-[#bfa0f0] inline-flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              <span>Antes do primeiro desafio</span>
            </p>
            <h2 className="font-display text-2xl sm:text-4xl text-[#f2e9df] leading-none mt-1">
              Personalize a Lyvia
            </h2>
          </div>
        </div>

        {/* Clean single-line scrollable category tabs on narrow phones */}
        <div
          role="tablist"
          aria-label="Categorias de personalização"
          className="flex items-center gap-1.5 overflow-x-auto pb-1 -mx-1 px-1"
        >
          {CATEGORIES.map((cat) => {
            const active = category === cat.id;
            return (
              <button
                key={cat.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => {
                  setCategory(cat.id);
                  castleAudio.playChime(1);
                }}
                className={`min-h-[38px] px-3 text-xs tracking-wide border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#3d0c19] border-[#bfa0f0] text-[#f2e9df]'
                    : 'bg-[#16101a] border-[#3d0c19] text-[#cbbcaf] hover:border-[#721931]'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        {/* 2x2 Selection Grid */}
        <div className="grid grid-cols-2 gap-2.5">{renderOptions()}</div>

        {/* Primary CTA advancing to the first challenge & letter */}
        <button
          type="button"
          onClick={() => {
            castleAudio.playChime(5);
            onConfirm();
          }}
          className="stitched-cta w-full inline-flex items-center justify-center gap-2 min-h-[48px] px-6 bg-[#3d0c19] border border-[#bfa0f0] text-[#f2e9df] text-base tracking-wide hover:bg-[#561224] active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap"
        >
          <span>Ir para o desafio</span>
          <ChevronRight className="w-4 h-4 shrink-0" />
        </button>
      </div>
    </div>
  );
}
