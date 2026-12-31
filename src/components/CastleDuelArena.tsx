import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, ScrollText, ShieldAlert, Swords, Trophy } from 'lucide-react';
import type { CastleRoom, DuelChallenge, LyviaAppearance, OpponentKind, RoomId } from '../types/castle';
import { castleAudio } from '../utils/audio';
import { drawCustomizableLyvia } from '../utils/lyviaSprite';
import { EmbroideredCorner } from './EmbroideryOrnaments';

interface CastleDuelArenaProps {
  room: CastleRoom;
  challenge: DuelChallenge;
  appearance: LyviaAppearance;
  alreadyWon: boolean;
  canPrev: boolean;
  canNext: boolean;
  onPrevRoom: () => void;
  onNextRoom: () => void;
  onOpenCustomizer: () => void;
  onWin: () => void;
  onViewLetter: () => void;
}

type BattlePhase = 'idle' | 'attacking' | 'victory' | 'wrong';

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  life: number;
  maxLife: number;
}

interface RainDrop {
  x: number;
  y: number;
  speed: number;
  len: number;
}

const AW = 320;
const AH = 160;
const GROUND_Y = 128;

const C = {
  void: '#07050a',
  obsidian: '#0f0b12',
  stoneDark: '#16101c',
  stoneMid: '#23192b',
  stoneHi: '#342740',
  wineVoid: '#1f050c',
  wineDeep: '#330814',
  wineMid: '#561224',
  wineLight: '#821c38',
  wineGlow: '#be3a5d',
  violetDeep: '#2e1948',
  violetBright: '#8d5bd6',
  violetPale: '#dac9f8',
  bone: '#f2e9df',
  boneSoft: '#cbbcaf',
  candleCore: '#f6cfab',
  // Lyvia sprite palette
  hairDark: '#140c10',
  hairMid: '#2b1820',
  hairHi: '#4f2c38',
  skinBase: '#efd6cc',
  skinShadow: '#cfa29a',
  blush: '#c97082',
  lip: '#b64a66',
  glassRim: '#d7cde3',
  glassTint: '#5d5fe0',
  outfitDark: '#100c14',
};

function seededNoise(x: number, y: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return n - Math.floor(n);
}

function drawRoomBackdrop(
  ctx: CanvasRenderingContext2D,
  roomId: RoomId,
  t: number
) {
  // Base textured masonry
  ctx.fillStyle = C.stoneDark;
  ctx.fillRect(0, 0, AW, AH);
  for (let r = 0; r < 16; r += 1) {
    const y = r * 8;
    const off = r % 2 === 0 ? 0 : 8;
    for (let c = -1; c < 22; c += 1) {
      const x = c * 16 + off;
      const v = seededNoise(c + r * 3, r);
      ctx.fillStyle = v > 0.72 ? C.stoneMid : v > 0.34 ? C.stoneDark : C.obsidian;
      ctx.fillRect(x + 1, y + 1, 14, 6);
      if (v > 0.88) {
        ctx.fillStyle = C.wineVoid;
        ctx.fillRect(x + 2, y + 4, 4, 2);
      }
    }
  }

  // Room-specific gothic architecture behind the duel
  if (roomId === 'letter') {
    // Tall velvet wine tapestry & pointed rain windows
    [48, 272].forEach((wx) => {
      ctx.fillStyle = C.void;
      ctx.fillRect(wx - 16, 16, 32, 82);
      ctx.fillStyle = C.violetDeep;
      ctx.globalAlpha = 0.5;
      ctx.fillRect(wx - 14, 18, 28, 78);
      ctx.globalAlpha = 1;
      ctx.fillStyle = C.stoneDark;
      ctx.fillRect(wx - 1, 16, 2, 82);
      ctx.fillRect(wx - 16, 52, 32, 2);
    });
    ctx.fillStyle = C.wineVoid;
    ctx.fillRect(116, 12, 88, 86);
    ctx.fillStyle = C.wineDeep;
    ctx.fillRect(122, 18, 76, 74);
    ctx.fillStyle = C.wineMid;
    ctx.fillRect(128, 24, 64, 62);
    // Stitched crest
    ctx.fillStyle = C.violetPale;
    ctx.globalAlpha = 0.55;
    ctx.fillRect(159, 40, 2, 24);
    ctx.fillRect(151, 48, 18, 2);
    ctx.globalAlpha = 1;
  } else if (roomId === 'library') {
    // Tall bookshelves packed with wine/plum/obsidian spines
    [16, 92, 184, 250].forEach((sx, si) => {
      const sw = 54;
      ctx.fillStyle = C.void;
      ctx.fillRect(sx, 14, sw, 114);
      for (let sh = 0; sh < 4; sh += 1) {
        const sy = 36 + sh * 24;
        ctx.fillStyle = C.stoneMid;
        ctx.fillRect(sx + 2, sy, sw - 4, 2);
        for (let bx = sx + 4; bx < sx + sw - 6; bx += 5) {
          const v = seededNoise(bx, sy + si);
          ctx.fillStyle = v > 0.65 ? C.wineMid : v > 0.35 ? C.violetDeep : C.stoneHi;
          ctx.fillRect(bx, sy - 12 - Math.floor(v * 6), 4, 12 + Math.floor(v * 6));
        }
      }
    });
  } else if (roomId === 'chapel') {
    // Majestic glowing stained-glass rose window
    const rx = 160;
    const ry = 54;
    const glow = ctx.createRadialGradient(rx, ry, 4, rx, ry, 58);
    glow.addColorStop(0, 'rgba(141, 91, 214, 0.38)');
    glow.addColorStop(1, 'rgba(7, 5, 10, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(rx - 60, ry - 60, 120, 120);
    ctx.fillStyle = C.void;
    ctx.beginPath();
    ctx.arc(rx, ry, 34, 0, Math.PI * 2);
    ctx.fill();
    for (let i = 0; i < 8; i += 1) {
      ctx.save();
      ctx.translate(rx, ry);
      ctx.rotate((i * Math.PI) / 4);
      ctx.fillStyle = i % 2 === 0 ? C.violetBright : C.wineGlow;
      ctx.beginPath();
      ctx.moveTo(0, -4);
      ctx.lineTo(-6, -18);
      ctx.quadraticCurveTo(0, -30, 6, -18);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = C.violetPale;
    ctx.beginPath();
    ctx.arc(rx, ry, 6, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Balcony starry clearing sky + distant stone parapet
    const sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
    sky.addColorStop(0, C.void);
    sky.addColorStop(0.65, C.violetDeep);
    sky.addColorStop(1, C.wineDeep);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, AW, GROUND_Y);
    for (let i = 0; i < 42; i += 1) {
      const sx = Math.floor(seededNoise(i, 2) * AW);
      const sy = Math.floor(seededNoise(i, 7) * 90);
      ctx.fillStyle = i % 3 === 0 ? C.violetPale : C.bone;
      ctx.globalAlpha = 0.35 + 0.55 * Math.sin(t * 2 + i);
      ctx.fillRect(sx, sy, 1, 1);
    }
    ctx.globalAlpha = 1;
    // Crescent moon
    ctx.fillStyle = C.bone;
    ctx.beginPath();
    ctx.arc(160, 36, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = C.violetDeep;
    ctx.beginPath();
    ctx.arc(164, 34, 9, 0, Math.PI * 2);
    ctx.fill();
    // Parapet wall
    ctx.fillStyle = C.stoneHi;
    ctx.fillRect(0, 102, AW, 4);
    for (let x = 8; x < AW; x += 14) {
      ctx.fillStyle = C.stoneMid;
      ctx.fillRect(x, 106, 6, 22);
    }
  }

  // Twin flickering candelabras framing the duel
  [36, 284].forEach((cx, i) => {
    const f = Math.sin(t * 10 + i * 3) > 0 ? 1 : 0;
    ctx.fillStyle = C.void;
    ctx.fillRect(cx - 1, 86, 2, 42);
    ctx.fillRect(cx - 6, 126, 12, 2);
    ctx.fillStyle = C.bone;
    ctx.fillRect(cx - 1, 80, 2, 6);
    ctx.fillStyle = C.wineGlow;
    ctx.fillRect(cx - 1 + f, 77, 2, 3);
    ctx.fillStyle = C.candleCore;
    ctx.fillRect(cx - 1 + f, 78, 1, 2);

    const g = ctx.createRadialGradient(cx, 78, 1, cx, 78, 28);
    g.addColorStop(0, 'rgba(190, 58, 93, 0.3)');
    g.addColorStop(1, 'rgba(7, 5, 10, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(cx - 28, 50, 56, 56);
  });

  // Stone floor with burgundy velvet embroidered runner
  ctx.fillStyle = C.obsidian;
  ctx.fillRect(0, GROUND_Y, AW, AH - GROUND_Y);
  ctx.fillStyle = C.wineDeep;
  ctx.fillRect(0, GROUND_Y + 4, AW, 18);
  ctx.fillStyle = C.wineMid;
  ctx.fillRect(0, GROUND_Y + 6, AW, 14);
  for (let x = 4; x < AW; x += 8) {
    ctx.fillStyle = x % 16 === 0 ? C.violetPale : C.wineGlow;
    ctx.globalAlpha = 0.45;
    ctx.fillRect(x, GROUND_Y + 7, 2, 1);
    ctx.fillRect(x, GROUND_Y + 18, 2, 1);
  }
  ctx.globalAlpha = 1;
}

/** Tiny Daniel cheering quietly beside the archway in the same duel room */
function drawDanielCompanion(ctx: CanvasRenderingContext2D, x: number, y: number, t: number) {
  const bob = Math.sin(t * 2.8) > 0.5 ? -1 : 0;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.fillRect(-5, 0, 10, 2);
  ctx.fillStyle = '#0b080e';
  ctx.fillRect(-3, -5, 2, 5);
  ctx.fillRect(1, -5, 2, 5);
  ctx.fillStyle = C.wineDeep;
  ctx.fillRect(-6, -14, 4, 9);
  ctx.fillStyle = '#150f1d';
  ctx.fillRect(-4, -15, 8, 10);
  ctx.fillStyle = C.wineLight;
  ctx.fillRect(-1, -15, 2, 7);
  ctx.fillStyle = '#dfc8bb';
  ctx.fillRect(-3, -22, 6, 7);
  ctx.fillStyle = '#0c0810';
  ctx.fillRect(-4, -24, 8, 3);
  ctx.fillRect(1, -19, 1, 1);
  // Little glowing lantern
  ctx.fillStyle = C.candleCore;
  ctx.fillRect(5, -10, 2, 3);
  ctx.restore();

  const lg = ctx.createRadialGradient(x + 6, y - 9, 1, x + 6, y - 9, 20);
  lg.addColorStop(0, 'rgba(190, 58, 93, 0.3)');
  lg.addColorStop(1, 'rgba(7, 5, 10, 0)');
  ctx.fillStyle = lg;
  ctx.fillRect(x - 14, y - 29, 40, 40);
}

function drawOpponent(
  ctx: CanvasRenderingContext2D,
  kind: OpponentKind,
  x: number,
  y: number,
  t: number,
  hurtFlash: number,
  dissolve: number
) {
  if (dissolve >= 1) return;
  const px = (dx: number, dy: number, w: number, h: number, col: string) => {
    ctx.fillStyle = hurtFlash > 0.2 ? C.violetPale : col;
    ctx.fillRect(dx, dy, w, h);
  };
  const floatY = Math.round(Math.sin(t * 3.1) * 2.5);
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y + floatY - dissolve * 14));
  ctx.globalAlpha = Math.max(0, 1 - dissolve);

  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.fillRect(-12, -floatY, 24, 3);

  if (kind === 'phantom') {
    px(-10, -28, 20, 22, C.wineDeep);
    px(-8, -32, 16, 20, C.wineMid);
    px(-12, -16, 24, 10, C.wineDeep);
    px(-5, -36, 10, 5, C.wineDeep);
    px(-10, -6, 4, 4, C.wineDeep);
    px(-3, -6, 5, 5, C.wineDeep);
    px(5, -6, 4, 4, C.wineDeep);
    px(-5, -28, 10, 8, C.void);
    px(-3, -25, 2, 2, C.violetPale);
    px(2, -25, 2, 2, C.violetPale);
    px(-15, -21, 7, 9, C.wineLight);
    px(-14, -20, 5, 7, C.wineGlow);
    px(-12, -18, 2, 3, C.bone);
  } else if (kind === 'owl') {
    px(-10, -26, 20, 20, C.stoneHi);
    px(-14, -22, 5, 13, C.wineMid);
    px(9, -22, 5, 13, C.wineMid);
    px(-7, -30, 3, 5, C.stoneHi);
    px(4, -30, 3, 5, C.stoneHi);
    px(-6, -22, 12, 12, C.obsidian);
    px(-5, -21, 4, 4, C.violetBright);
    px(1, -21, 4, 4, C.violetBright);
    px(-4, -20, 2, 2, C.bone);
    px(2, -20, 2, 2, C.bone);
    px(-1, -17, 2, 3, C.wineGlow);
  } else if (kind === 'gargoyle') {
    px(-16, -30, 8, 14, C.stoneMid);
    px(8, -30, 8, 14, C.stoneMid);
    px(-9, -26, 18, 22, C.stoneHi);
    px(-7, -32, 14, 8, C.stoneHi);
    px(-9, -35, 3, 4, C.violetBright);
    px(6, -35, 3, 4, C.violetBright);
    px(-4, -29, 3, 2, C.wineGlow);
    px(2, -29, 3, 2, C.wineGlow);
    px(-4, -18, 8, 6, C.wineMid);
  } else {
    px(-8, -30, 16, 24, C.stoneMid);
    px(-10, -24, 20, 14, C.wineDeep);
    px(-6, -35, 12, 7, C.stoneHi);
    px(-4, -32, 8, 2, C.violetPale);
    px(-14, -34, 2, 30, C.stoneHi);
    px(-16, -36, 6, 5, C.wineGlow);
    px(-14, -35, 2, 3, C.bone);
  }

  ctx.restore();
}

export function CastleDuelArena({
  room,
  challenge,
  appearance,
  alreadyWon,
  canPrev,
  canNext,
  onPrevRoom,
  onNextRoom,
  onOpenCustomizer,
  onWin,
  onViewLetter,
}: CastleDuelArenaProps) {
  const [phase, setPhase] = useState<BattlePhase>(alreadyWon ? 'victory' : 'idle');
  const [selectedOption, setSelectedOption] = useState<string | null>(
    alreadyWon ? challenge.correctAnswer : null
  );
  const [opponentHp, setOpponentHp] = useState<number>(alreadyWon ? 0 : 100);
  const [lyviaHp, setLyviaHp] = useState<number>(100);
  const [feedback, setFeedback] = useState<string>('');

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const winTimeoutRef = useRef<number | null>(null);
  const appearanceRef = useRef(appearance);
  useEffect(() => {
    appearanceRef.current = appearance;
  }, [appearance]);
  const animRef = useRef({
    phase: (alreadyWon ? 'victory' : 'idle') as BattlePhase,
    phaseTime: 0,
    time: 0,
    spellProgress: 0,
    hurtFlash: 0,
    lyviaShake: 0,
    opponentDissolve: alreadyWon ? 1 : 0,
    sparks: [] as Spark[],
    rain: Array.from({ length: 48 }, () => ({
      x: Math.random() * AW,
      y: Math.random() * AH,
      speed: 95 + Math.random() * 55,
      len: 6,
    })) as RainDrop[],
  });

  useEffect(() => {
    if (winTimeoutRef.current !== null) {
      window.clearTimeout(winTimeoutRef.current);
      winTimeoutRef.current = null;
    }
    const initialPhase: BattlePhase = alreadyWon ? 'victory' : 'idle';
    setPhase(initialPhase);
    setSelectedOption(alreadyWon ? challenge.correctAnswer : null);
    setOpponentHp(alreadyWon ? 0 : 100);
    setLyviaHp(100);
    setFeedback('');
    animRef.current.phase = initialPhase;
    animRef.current.phaseTime = 0;
    animRef.current.spellProgress = 0;
    animRef.current.hurtFlash = 0;
    animRef.current.lyviaShake = 0;
    animRef.current.opponentDissolve = alreadyWon ? 1 : 0;
    animRef.current.sparks = [];
    return () => {
      if (winTimeoutRef.current !== null) {
        window.clearTimeout(winTimeoutRef.current);
        winTimeoutRef.current = null;
      }
    };
    // Only reset battle state when entering a different room
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [challenge.roomId]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let prev = performance.now();

    const spawnBurst = (bx: number, by: number, count: number, palette: string[]) => {
      for (let i = 0; i < count; i += 1) {
        const ang = (Math.PI * 2 * i) / count + Math.random() * 0.3;
        const spd = 22 + Math.random() * 62;
        animRef.current.sparks.push({
          x: bx,
          y: by,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          color: palette[i % palette.length],
          size: i % 3 === 0 ? 3 : 2,
          life: 0,
          maxLife: 0.55 + Math.random() * 0.4,
        });
      }
    };

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - prev) / 1000);
      prev = now;
      const a = animRef.current;
      a.time += dt;
      a.phaseTime += dt;

      if (a.phase === 'attacking') {
        a.spellProgress = Math.min(1, a.phaseTime / 0.56);
        if (a.spellProgress >= 1) {
          a.hurtFlash = 1;
          a.phase = 'victory';
          a.phaseTime = 0;
          spawnBurst(234, 96, 36, [C.violetPale, C.violetBright, C.wineGlow, C.bone]);
        }
      }

      if (a.phase === 'victory') {
        a.opponentDissolve = Math.min(1, a.opponentDissolve + dt * 1.45);
      }

      a.hurtFlash = Math.max(0, a.hurtFlash - dt * 2.8);
      a.lyviaShake = Math.max(0, a.lyviaShake - dt * 3.5);

      ctx.imageSmoothingEnabled = false;
      drawRoomBackdrop(ctx, challenge.roomId, a.time);

      // Ambient drifting moths
      for (let m = 0; m < 4; m += 1) {
        const mx = 66 + m * 64 + Math.sin(a.time * 1.5 + m) * 12;
        const my = 32 + (m % 2) * 20 + Math.cos(a.time * 2 + m) * 5;
        ctx.fillStyle = C.violetPale;
        ctx.globalAlpha = 0.65;
        ctx.fillRect(Math.floor(mx), Math.floor(my), 2, 1);
      }
      ctx.globalAlpha = 1;

      // Daniel cheering softly from the left side of the same castle room
      drawDanielCompanion(ctx, 56, GROUND_Y + 6, a.time);

      // Lyvia casting / standing right inside the castle room with her customized outfit!
      const lyviaX = a.phase === 'attacking' ? 104 + Math.sin(a.spellProgress * Math.PI) * 18 : 104;
      const shakeX = a.lyviaShake > 0 ? Math.sin(a.time * 55) * 3 * a.lyviaShake : 0;
      drawCustomizableLyvia(ctx, lyviaX, GROUND_Y + 8, a.time, appearanceRef.current, {
        scale: 1,
        hitShake: shakeX,
        casting: a.phase === 'attacking',
      });

      // Guardian Opponent facing Lyvia inside the same room
      drawOpponent(
        ctx,
        challenge.opponentKind,
        234,
        GROUND_Y + 8,
        a.time,
        a.hurtFlash,
        a.opponentDissolve
      );

      // Pixel heart-bolt spell projectile
      if (a.phase === 'attacking') {
        const bx = lyviaX + 18 + (226 - (lyviaX + 18)) * a.spellProgress;
        const by = 104 - Math.sin(a.spellProgress * Math.PI) * 18;
        for (let k = 0; k < 5; k += 1) {
          ctx.fillStyle = k % 2 === 0 ? C.violetPale : C.wineGlow;
          ctx.globalAlpha = 0.85 - k * 0.16;
          ctx.fillRect(Math.floor(bx - k * 6), Math.floor(by + Math.sin(a.time * 20 + k) * 2), 4, 3);
        }
        ctx.globalAlpha = 1;
        ctx.fillStyle = C.violetPale;
        ctx.fillRect(Math.floor(bx - 3), Math.floor(by - 3), 3, 3);
        ctx.fillRect(Math.floor(bx + 1), Math.floor(by - 3), 3, 3);
        ctx.fillStyle = C.wineGlow;
        ctx.fillRect(Math.floor(bx - 4), Math.floor(by - 1), 9, 3);
        ctx.fillRect(Math.floor(bx - 2), Math.floor(by + 2), 5, 2);
        ctx.fillRect(Math.floor(bx - 1), Math.floor(by + 4), 3, 1);
      }

      // Explosion sparks
      for (let i = a.sparks.length - 1; i >= 0; i -= 1) {
        const sp = a.sparks[i];
        sp.life += dt;
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;
        sp.vy += 42 * dt;
        const alpha = Math.max(0, 1 - sp.life / sp.maxLife);
        if (alpha <= 0) {
          a.sparks.splice(i, 1);
        } else {
          ctx.fillStyle = sp.color;
          ctx.globalAlpha = alpha;
          ctx.fillRect(Math.floor(sp.x), Math.floor(sp.y), sp.size, sp.size);
        }
      }
      ctx.globalAlpha = 1;

      // Soft diagonal rain atmosphere
      ctx.strokeStyle = C.violetPale;
      a.rain.forEach((d) => {
        d.y += d.speed * dt;
        d.x -= 22 * dt;
        if (d.y > AH) {
          d.y = -6;
          d.x = Math.random() * (AW + 40);
        }
        ctx.globalAlpha = 0.14;
        ctx.beginPath();
        ctx.moveTo(Math.floor(d.x), Math.floor(d.y));
        ctx.lineTo(Math.floor(d.x - 2), Math.floor(d.y + d.len));
        ctx.stroke();
      });
      ctx.globalAlpha = 1;

      // Atmospheric dark vignette
      const vig = ctx.createRadialGradient(AW / 2, AH / 2, AW * 0.25, AW / 2, AH / 2, AW * 0.65);
      vig.addColorStop(0, 'rgba(7,5,10,0)');
      vig.addColorStop(1, 'rgba(7,5,10,0.58)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, AW, AH);

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafId);
  }, [challenge.roomId, challenge.opponentKind]);

  const handleChooseOption = (option: string) => {
    if (phase === 'attacking' || phase === 'victory') return;
    setSelectedOption(option);

    if (option === challenge.correctAnswer) {
      setFeedback('');
      setPhase('attacking');
      animRef.current.phase = 'attacking';
      animRef.current.phaseTime = 0;
      animRef.current.spellProgress = 0;
      castleAudio.playChime(5);

      if (winTimeoutRef.current !== null) {
        window.clearTimeout(winTimeoutRef.current);
      }
      winTimeoutRef.current = window.setTimeout(() => {
        winTimeoutRef.current = null;
        setOpponentHp(0);
        setPhase('victory');
        castleAudio.playChime(7);
        onWin();
      }, 600);
    } else {
      setPhase('wrong');
      setLyviaHp((hp) => Math.max(40, hp - 15));
      setFeedback(challenge.wrongHint);
      animRef.current.phase = 'wrong';
      animRef.current.lyviaShake = 1;
      castleAudio.playStep();
    }
  };

  return (
    /* Single full-viewport no-scroll stage: Castle + Daniel + Lyvia + Opponent + Challenge ALL visible at once */
    <div className="h-[calc(100svh-48px-56px)] md:h-[calc(100svh-56px)] w-full max-w-5xl mx-auto px-3 sm:px-6 py-2 sm:py-4 flex flex-col justify-between gap-2 sm:gap-3 overflow-hidden">
      {/* Top Living Pixel-Art Castle Stage (fills remaining space nicely) */}
      <div className="relative flex-1 min-h-[160px] border border-[#721931] bg-[#08060a] overflow-hidden shadow-[0_18px_48px_-20px_rgba(0,0,0,0.95)]">
        <canvas
          ref={canvasRef}
          width={AW}
          height={AH}
          aria-label={`Duelo dentro da sala ${room.label} entre Lyvia e ${challenge.opponentName}`}
          className="pixel-crisp block w-full h-full object-cover"
        />

        {/* Room badge + Prev/Next compact corners directly on canvas */}
        <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2 pointer-events-none">
          <div className="bg-[#08060a]/82 border border-[#561224] px-2.5 py-1 backdrop-blur-xs">
            <span className="font-pixel text-[10px] text-[#dac9f8] whitespace-nowrap">
              {room.index} · {room.label}
            </span>
          </div>

          <div className="flex items-center gap-1.5 pointer-events-auto">
            <button
              type="button"
              onClick={onOpenCustomizer}
              className="h-9 px-2.5 bg-[#08060a]/82 border border-[#721931] text-[11px] text-[#dac9f8] hover:border-[#bfa0f0] transition-colors cursor-pointer whitespace-nowrap"
            >
              Visual
            </button>
            <button
              type="button"
              onClick={onPrevRoom}
              disabled={!canPrev}
              aria-label="Sala anterior"
              className="w-9 h-9 flex items-center justify-center bg-[#08060a]/82 border border-[#561224] text-[#f2e9df] hover:border-[#bfa0f0] disabled:opacity-30 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onNextRoom}
              disabled={!canNext}
              aria-label="Próxima sala"
              className="w-9 h-9 flex items-center justify-center bg-[#08060a]/82 border border-[#561224] text-[#f2e9df] hover:border-[#bfa0f0] disabled:opacity-30 cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Compact HP Overlay along bottom edge of the castle scene */}
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-[#08060a]/95 via-[#08060a]/65 to-transparent px-3 pt-6 pb-2">
          <div className="grid grid-cols-2 gap-3 max-w-xl mx-auto tabular-nums">
            <div>
              <div className="flex items-center justify-between text-[11px] mb-1">
                <span className="font-pixel text-[10px] text-[#dac9f8]">Lyvia</span>
                <span className="text-[#f2e9df]">{lyviaHp}/100</span>
              </div>
              <div className="h-2 bg-[#08060a] border border-[#561224]">
                <div
                  className="h-full bg-[#8d5bd6] transition-all duration-300"
                  style={{ width: `${lyviaHp}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-[11px] mb-1">
                <span className="font-pixel text-[10px] text-[#cbbcaf] truncate pr-1">
                  {challenge.opponentName}
                </span>
                <span className="text-[#f2e9df]">{opponentHp}/100</span>
              </div>
              <div className="h-2 bg-[#08060a] border border-[#561224]">
                <div
                  className="h-full bg-[#9a2847] transition-all duration-300"
                  style={{ width: `${opponentHp}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Embroidered Challenge Panel (always visible inside viewport — ZERO scroll!) */}
      <div className="relative shrink-0 embroidery-frame bg-[#120714] px-4 py-3.5 sm:px-6 sm:py-5">
        <EmbroideredCorner position="tl" className="absolute top-1 left-1 w-7 h-7 opacity-80" />
        <EmbroideredCorner position="tr" className="absolute top-1 right-1 w-7 h-7 opacity-80" />

        <div className="text-center mb-3">
          <p className="text-[11px] text-[#bfa0f0] inline-flex items-center gap-1.5 mb-1">
            {phase === 'victory' ? (
              <Trophy className="w-3.5 h-3.5 shrink-0" />
            ) : (
              <Swords className="w-3.5 h-3.5 shrink-0" />
            )}
            <span>
              {phase === 'victory'
                ? 'Oponente vencido · Carta liberada'
                : 'Complete a frase para vencer'}
            </span>
          </p>

          <p className="text-[19px] sm:text-[24px] leading-[1.3] text-[#f2e9df] font-medium">
            {challenge.promptBefore}{' '}
            <span
              className={`inline-block min-w-[74px] px-2 border-b-2 transition-colors ${
                phase === 'victory'
                  ? 'border-[#bfa0f0] text-[#dac9f8]'
                  : selectedOption && phase === 'wrong'
                    ? 'border-[#be3a5d] text-[#be3a5d]'
                    : 'border-[#dfd2c4]/65 text-[#cbbcaf]'
              }`}
            >
              {selectedOption ?? '_____'}
            </span>
            {challenge.promptAfter ? ` ${challenge.promptAfter}` : ''}.
          </p>
        </div>

        {phase !== 'victory' ? (
          <div>
            <div className="grid grid-cols-3 gap-2 sm:gap-3">
              {challenge.options.map((opt) => {
                const isWrong = phase === 'wrong' && selectedOption === opt;
                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={phase === 'attacking'}
                    onClick={() => handleChooseOption(opt)}
                    className={`min-h-[46px] sm:min-h-[50px] px-2 sm:px-4 border text-[15px] sm:text-base transition-all cursor-pointer active:scale-[0.97] disabled:opacity-60 truncate ${
                      isWrong
                        ? 'bg-[#290710] border-[#be3a5d] text-[#f2e9df]'
                        : 'bg-[#16101a] border-[#721931] text-[#f2e9df] hover:bg-[#3d0c19] hover:border-[#bfa0f0]'
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>

            <div className="min-h-[22px] mt-2 flex items-center justify-center">
              {feedback ? (
                <p role="alert" className="text-xs text-[#e8a6b5] flex items-center gap-1.5 text-center">
                  <ShieldAlert className="w-3.5 h-3.5 shrink-0 text-[#be3a5d]" />
                  <span>{feedback}</span>
                </p>
              ) : (
                <p className="text-xs italic text-[#cbbcaf] text-center truncate">
                  Daniel: “{room.danielLines[0]}”
                </p>
              )}
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2.5 animate-soft-enter">
            <p className="text-sm italic text-[#dac9f8] text-center">
              {challenge.victoryLine}
            </p>
            <button
              type="button"
              onClick={() => {
                castleAudio.playChime(6);
                onViewLetter();
              }}
              className="stitched-cta w-full sm:w-auto inline-flex items-center justify-center gap-2 min-h-[48px] px-10 bg-[#3d0c19] border border-[#bfa0f0] text-[#f2e9df] text-base sm:text-lg tracking-wide hover:bg-[#561224] active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap"
            >
              <ScrollText className="w-5 h-5 shrink-0 text-[#dac9f8]" />
              <span>{challenge.buttonLabel}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
