import { useEffect, useRef } from 'react';
import type { RoomId, SkyLantern } from '../types/castle';
import { castleAudio } from '../utils/audio';

interface CastleCanvasProps {
  room: RoomId;
  litPetals: number[];
  lanternBurstKey: number;
  externalMoveDir: -1 | 0 | 1;
  onSkyLanternLaunch?: () => void;
  onFloorTap?: (normalizedX: number) => void;
  className?: string;
  compact?: boolean;
}

const W = 320;
const H = 180;
const FLOOR_Y = 148;

// Strict 60-30-10 Palette
const C = {
  // 60% Preto (Obsidian / Void / Charcoal)
  void: '#07050a',
  nightDeep: '#0d0911',
  nightMid: '#150e1c',
  stoneDark: '#120d17',
  stoneMid: '#1d1624',
  stoneLight: '#2b2233',
  stoneHi: '#3d3047',
  floorDark: '#0b080e',
  floorMid: '#16111c',

  // 30% Vinho (Burgundy / Velvet / Wine Masonry)
  wineVoid: '#1f050c',
  wineDeep: '#330814',
  wineMid: '#4e1021',
  wineLight: '#731932',
  wineBright: '#9a2847',
  wineGlow: '#be3a5d',

  // 10% Roxo (Royal Plum / Violet Moon & Stained Glass Accent)
  violetDeep: '#2a1642',
  violetMid: '#512d80',
  violetBright: '#8956d4',
  violetPale: '#c4a8f5',

  // Minimal bone / lantern core highlight
  bone: '#ede2d6',
  boneSoft: '#cbbcaf',
  candleCore: '#f6cfab',
  obsidianCoat: '#150f1d',
};

interface RainDrop {
  x: number;
  y: number;
  speed: number;
  len: number;
  layer: 0 | 1;
}

interface Splash {
  x: number;
  y: number;
  life: number;
  maxLife: number;
}

interface Moth {
  x: number;
  y: number;
  baseX: number;
  baseY: number;
  phase: number;
  speed: number;
  radiusX: number;
  radiusY: number;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  life: number;
  maxLife: number;
}

function seededNoise(x: number, y: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return n - Math.floor(n);
}

export function CastleCanvas({
  room,
  litPetals,
  lanternBurstKey,
  externalMoveDir,
  onSkyLanternLaunch,
  onFloorTap,
  className = '',
}: CastleCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef({
    room,
    danielX: 98,
    targetX: 98,
    facing: 1 as 1 | -1,
    walkTimer: 0,
    stepAudioTimer: 0,
    time: 0,
    lightning: 0,
    nextLightning: 6 + Math.random() * 7,
    transitionAlpha: 0,
    litPetals: [...litPetals],
    externalMoveDir,
    lastBurstKey: lanternBurstKey,
    rain: [] as RainDrop[],
    splashes: [] as Splash[],
    moths: [] as Moth[],
    lanterns: [] as SkyLantern[],
    sparks: [] as Spark[],
    stars: [] as { x: number; y: number; tw: number; big: boolean }[],
    reducedMotion: false,
  });

  // Sync props into ref cleanly without restarting animation loop
  useEffect(() => {
    const s = stateRef.current;
    if (s.room !== room) {
      s.room = room;
      s.transitionAlpha = 0.85;
      const spawns: Record<RoomId, { x: number; f: 1 | -1 }> = {
        courtyard: { x: 96, f: 1 },
        letter: { x: 74, f: 1 },
        library: { x: 82, f: 1 },
        chapel: { x: 234, f: -1 },
        balcony: { x: 112, f: 1 },
      };
      s.danielX = spawns[room].x;
      s.targetX = spawns[room].x;
      s.facing = spawns[room].f;

      // Ambient rain intensity shifts softer indoors and gently clears on balcony
      if (room === 'courtyard') castleAudio.setRainIntensity(1.0);
      else if (room === 'balcony') castleAudio.setRainIntensity(0.45);
      else castleAudio.setRainIntensity(0.6);

      // Seed welcoming floating lanterns when entering the balcony
      if (room === 'balcony' && s.lanterns.length < 4) {
        for (let i = 0; i < 6; i += 1) {
          spawnLantern(
            52 + Math.random() * 216,
            64 + Math.random() * 68,
            i % 3 === 0 ? 'violet' : i % 3 === 1 ? 'wine' : 'parchment'
          );
        }
      }
    }
  }, [room]);

  useEffect(() => {
    stateRef.current.litPetals = [...litPetals];
  }, [litPetals]);

  useEffect(() => {
    stateRef.current.externalMoveDir = externalMoveDir;
  }, [externalMoveDir]);

  useEffect(() => {
    const s = stateRef.current;
    if (lanternBurstKey !== s.lastBurstKey) {
      s.lastBurstKey = lanternBurstKey;
      for (let i = 0; i < 4; i += 1) {
        spawnLantern(
          64 + Math.random() * 192,
          96 + Math.random() * 34,
          i % 2 === 0 ? 'violet' : 'wine'
        );
      }
      spawnSparks(160, 56, 18);
    }
  }, [lanternBurstKey]);

  function spawnLantern(x: number, y: number, hue: SkyLantern['hue']) {
    const s = stateRef.current;
    if (s.lanterns.length > 26) s.lanterns.shift();
    s.lanterns.push({
      id: Date.now() + Math.random(),
      x,
      y,
      vx: (Math.random() - 0.5) * 3.5,
      vy: -(9 + Math.random() * 7),
      hue,
      size: Math.random() > 0.45 ? 4 : 3,
      wobblePhase: Math.random() * Math.PI * 2,
      life: 1,
    });
  }

  function spawnSparks(x: number, y: number, count: number) {
    const s = stateRef.current;
    const palette = [C.violetPale, C.violetBright, C.wineGlow, C.candleCore];
    for (let i = 0; i < count; i += 1) {
      const ang = (Math.PI * 2 * i) / count + Math.random() * 0.35;
      const spd = 12 + Math.random() * 24;
      s.sparks.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        color: palette[i % palette.length],
        life: 0,
        maxLife: 0.7 + Math.random() * 0.6,
      });
    }
  }

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    const s = stateRef.current;
    s.reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

    // Seed stars once
    if (s.stars.length === 0) {
      for (let i = 0; i < 64; i += 1) {
        s.stars.push({
          x: Math.floor(Math.random() * W),
          y: Math.floor(Math.random() * 108),
          tw: Math.random() * Math.PI * 2,
          big: Math.random() > 0.84,
        });
      }
    }

    // Seed rain particles once
    if (s.rain.length === 0) {
      for (let i = 0; i < 95; i += 1) {
        const layer: 0 | 1 = i < 55 ? 0 : 1;
        s.rain.push({
          x: Math.random() * (W + 60) - 20,
          y: Math.random() * H,
          speed: layer === 1 ? 155 + Math.random() * 45 : 95 + Math.random() * 35,
          len: layer === 1 ? 8 : 5,
          layer,
        });
      }
    }

    // Seed moths drawn to candlelight
    if (s.moths.length === 0) {
      const anchors = [
        [72, 92],
        [248, 86],
        [160, 74],
        [130, 108],
        [198, 104],
      ];
      anchors.forEach(([bx, by], i) => {
        s.moths.push({
          x: bx,
          y: by,
          baseX: bx,
          baseY: by,
          phase: i * 1.4,
          speed: 1.4 + Math.random() * 1.1,
          radiusX: 10 + Math.random() * 8,
          radiusY: 5 + Math.random() * 5,
        });
      });
    }

    // Pre-bake richly textured masonry brick background buffer for speed
    const brickCanvas = document.createElement('canvas');
    brickCanvas.width = W;
    brickCanvas.height = H;
    const bctx = brickCanvas.getContext('2d');
    if (bctx) {
      bctx.fillStyle = C.stoneDark;
      bctx.fillRect(0, 0, W, H);
      for (let row = 0; row < 24; row += 1) {
        const y = row * 8;
        const offset = row % 2 === 0 ? 0 : 8;
        for (let col = -1; col < 22; col += 1) {
          const x = col * 16 + offset;
          const n = seededNoise(col + row * 3, row);
          bctx.fillStyle = n > 0.72 ? C.stoneLight : n > 0.35 ? C.stoneMid : C.stoneDark;
          bctx.fillRect(x + 1, y + 1, 14, 6);
          // Subtle top highlight & bottom shadow for carved relief
          bctx.fillStyle = n > 0.65 ? C.stoneHi : C.stoneMid;
          bctx.fillRect(x + 1, y + 1, 14, 1);
          // Occasional pixel mortar chip / moss-wine tint
          if (n > 0.88) {
            bctx.fillStyle = C.wineDeep;
            bctx.fillRect(x + 2, y + 5, 5, 2);
          }
          if (n < 0.14) {
            bctx.fillStyle = C.violetDeep;
            bctx.fillRect(x + 9, y + 2, 4, 2);
          }
        }
      }
    }

    const drawGlow = (x: number, y: number, r: number, color: string, alpha: number) => {
      ctx.save();
      const grad = ctx.createRadialGradient(x, y, 1, x, y, r);
      grad.addColorStop(0, color);
      grad.addColorStop(1, 'rgba(8,6,10,0)');
      ctx.globalAlpha = alpha;
      ctx.fillStyle = grad;
      ctx.fillRect(Math.floor(x - r), Math.floor(y - r), Math.ceil(r * 2), Math.ceil(r * 2));
      ctx.restore();
    };

    const drawCandle = (x: number, y: number, t: number, seed: number, tall = false) => {
      const f = Math.sin(t * 9.5 + seed) * 0.5 + Math.cos(t * 15 + seed * 2) * 0.3;
      const h = tall ? 10 : 6;
      // Wax body
      ctx.fillStyle = C.boneSoft;
      ctx.fillRect(x, y - h, 2, h);
      ctx.fillStyle = C.bone;
      ctx.fillRect(x, y - h, 1, h - 1);
      // Drip
      ctx.fillStyle = C.wineLight;
      ctx.fillRect(x + 1, y - h + 2, 1, 2);
      // Flame
      const fx = x + (f > 0.25 ? 1 : 0);
      ctx.fillStyle = C.wineGlow;
      ctx.fillRect(fx, y - h - 3, 2, 3);
      ctx.fillStyle = C.candleCore;
      ctx.fillRect(fx, y - h - 2, 1, 2);
      drawGlow(x + 1, y - h - 1, 26 + f * 3, C.wineGlow, 0.24);
      drawGlow(x + 1, y - h - 1, 14 + f * 2, C.violetBright, 0.14);
    };

    const drawFloor = (wet: boolean, carpet: boolean, t: number) => {
      ctx.fillStyle = C.floorDark;
      ctx.fillRect(0, FLOOR_Y, W, H - FLOOR_Y);

      // Perspective stone slabs
      for (let i = 0; i < 20; i += 1) {
        const x = i * 18;
        ctx.fillStyle = i % 2 === 0 ? C.floorMid : C.stoneDark;
        ctx.fillRect(x + 1, FLOOR_Y + 2, 16, 12);
        ctx.fillStyle = C.stoneLight;
        ctx.fillRect(x + 1, FLOOR_Y + 1, 16, 1);
        ctx.fillStyle = C.floorMid;
        ctx.fillRect(x - 6, FLOOR_Y + 16, 16, 14);
      }

      if (carpet) {
        // Royal burgundy velvet carpet runner
        ctx.fillStyle = C.wineDeep;
        ctx.fillRect(0, FLOOR_Y + 4, W, 16);
        ctx.fillStyle = C.wineMid;
        ctx.fillRect(0, FLOOR_Y + 5, W, 14);
        // Embroidered stitched border along carpet edges
        for (let x = 2; x < W; x += 6) {
          ctx.fillStyle = x % 12 === 0 ? C.violetPale : C.wineBright;
          ctx.fillRect(x, FLOOR_Y + 6, 2, 1);
          ctx.fillRect(x, FLOOR_Y + 17, 2, 1);
        }
      }

      if (wet) {
        // Puddles with soft violet/wine rain ripples
        const puddles = [
          [42, FLOOR_Y + 12, 34, 4],
          [134, FLOOR_Y + 14, 52, 5],
          [238, FLOOR_Y + 11, 38, 4],
        ];
        puddles.forEach(([px, py, pw, ph], idx) => {
          ctx.fillStyle = C.violetDeep;
          ctx.globalAlpha = 0.65;
          ctx.fillRect(px, py, pw, ph);
          ctx.fillStyle = C.wineLight;
          ctx.globalAlpha = 0.25 + Math.sin(t * 2 + idx) * 0.1;
          ctx.fillRect(px + 4, py + 1, Math.max(8, pw - 14), 1);
          ctx.fillStyle = C.violetPale;
          ctx.globalAlpha = 0.35;
          const rip = Math.floor((t * 14 + idx * 9) % (pw - 6));
          ctx.fillRect(px + 3 + rip, py + 2, 3, 1);
          ctx.globalAlpha = 1;
        });
      }
    };

    const drawGothicArch = (cx: number, topY: number, halfW: number, bottomY: number) => {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(cx - halfW, bottomY);
      ctx.lineTo(cx - halfW, topY + 26);
      ctx.quadraticCurveTo(cx - halfW, topY, cx, topY);
      ctx.quadraticCurveTo(cx + halfW, topY, cx + halfW, topY + 26);
      ctx.lineTo(cx + halfW, bottomY);
      ctx.closePath();
      ctx.clip();
    };

    const drawNightSky = (t: number, withMoon = true, castleSilhouette = true) => {
      // Deep obsidian to royal plum horizon
      const grad = ctx.createLinearGradient(0, 0, 0, FLOOR_Y);
      grad.addColorStop(0, C.void);
      grad.addColorStop(0.55, C.nightDeep);
      grad.addColorStop(0.84, C.violetDeep);
      grad.addColorStop(1, C.wineDeep);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, FLOOR_Y);

      // Lightning glow
      if (s.lightning > 0.02) {
        ctx.fillStyle = `rgba(196, 168, 245, ${s.lightning * 0.28})`;
        ctx.fillRect(0, 0, W, FLOOR_Y);
      }

      // Twinkling stars
      s.stars.forEach((st) => {
        const a = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(t * 2.1 + st.tw));
        ctx.fillStyle = st.big ? C.violetPale : C.boneSoft;
        ctx.globalAlpha = a;
        ctx.fillRect(st.x, st.y, 1, 1);
        if (st.big && a > 0.65) {
          ctx.fillRect(st.x - 1, st.y, 3, 1);
          ctx.fillRect(st.x, st.y - 1, 1, 3);
        }
      });
      ctx.globalAlpha = 1;

      if (withMoon) {
        // Pixel crescent moon with violet aura
        const mx = 248;
        const my = 34;
        drawGlow(mx, my, 46, C.violetBright, 0.22);
        ctx.fillStyle = C.bone;
        ctx.beginPath();
        ctx.arc(mx, my, 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = C.nightDeep;
        ctx.beginPath();
        ctx.arc(mx + 4, my - 2, 10, 0, Math.PI * 2);
        ctx.fill();
      }

      // Slow drifting pixel cloud bands
      const cOff = (t * 3.5) % (W + 120);
      ctx.fillStyle = C.nightMid;
      ctx.globalAlpha = 0.65;
      for (let i = 0; i < 4; i += 1) {
        const cx = ((i * 98 + cOff) % (W + 120)) - 60;
        const cy = 24 + (i % 3) * 18;
        ctx.fillRect(Math.floor(cx), cy, 48, 5);
        ctx.fillRect(Math.floor(cx) + 8, cy - 3, 30, 4);
      }
      ctx.globalAlpha = 1;

      if (castleSilhouette) {
        // Distant medieval spires echoing Rock Alarm cathedral
        ctx.fillStyle = '#09060d';
        ctx.fillRect(0, 108, W, 42);
        const drawSpire = (sx: number, sw: number, sh: number) => {
          ctx.fillStyle = '#09060d';
          ctx.fillRect(sx, FLOOR_Y - sh, sw, sh);
          ctx.beginPath();
          ctx.moveTo(sx - 2, FLOOR_Y - sh);
          ctx.lineTo(sx + sw / 2, FLOOR_Y - sh - 28);
          ctx.lineTo(sx + sw + 2, FLOOR_Y - sh);
          ctx.fill();
          // Tiny violet lit lancet windows
          ctx.fillStyle = C.violetBright;
          ctx.globalAlpha = 0.55;
          ctx.fillRect(sx + Math.floor(sw / 2) - 1, FLOOR_Y - sh + 8, 2, 6);
          ctx.globalAlpha = 1;
        };
        drawSpire(28, 18, 66);
        drawSpire(64, 14, 48);
        drawSpire(252, 22, 74);
        drawSpire(286, 16, 52);
      }
    };

    const drawCourtyard = (t: number) => {
      drawNightSky(t, true, true);

      // Grand distant cathedral facade behind the arched iron gate (inspired by Rock Alarm)
      ctx.fillStyle = C.stoneDark;
      ctx.fillRect(102, 48, 116, 100);
      ctx.fillStyle = C.stoneMid;
      ctx.fillRect(108, 54, 104, 94);
      // Twin cathedral spires
      [104, 198].forEach((sx) => {
        ctx.fillStyle = C.stoneDark;
        ctx.fillRect(sx, 26, 18, 122);
        ctx.beginPath();
        ctx.moveTo(sx - 2, 26);
        ctx.lineTo(sx + 9, 4);
        ctx.lineTo(sx + 20, 26);
        ctx.fill();
        ctx.fillStyle = C.wineMid;
        ctx.fillRect(sx + 8, 38, 2, 10);
      });
      // Center gable peak
      ctx.fillStyle = C.stoneDark;
      ctx.beginPath();
      ctx.moveTo(120, 54);
      ctx.lineTo(160, 14);
      ctx.lineTo(200, 54);
      ctx.fill();
      // Glowing miniature rose window on cathedral
      drawGlow(160, 62, 28, C.violetBright, 0.34);
      ctx.fillStyle = C.wineMid;
      ctx.beginPath();
      ctx.arc(160, 62, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = C.violetBright;
      for (let i = 0; i < 8; i += 1) {
        const a = (i * Math.PI) / 4;
        ctx.fillRect(
          Math.floor(160 + Math.cos(a) * 6) - 1,
          Math.floor(62 + Math.sin(a) * 6) - 1,
          3,
          3
        );
      }
      ctx.fillStyle = C.violetPale;
      ctx.fillRect(159, 61, 2, 2);

      // Foreground wrought-iron courtyard walls & arched gate
      ctx.fillStyle = C.void;
      ctx.fillRect(0, 88, 110, 62);
      ctx.fillRect(210, 88, 110, 62);
      // Stone pillars
      [104, 206].forEach((px) => {
        ctx.fillStyle = C.stoneLight;
        ctx.fillRect(px, 66, 12, 84);
        ctx.fillStyle = C.stoneHi;
        ctx.fillRect(px - 2, 64, 16, 4);
      });
      // Iron gate bars
      for (let x = 122; x < 204; x += 8) {
        ctx.fillStyle = '#09060c';
        ctx.fillRect(x, 82, 2, 68);
        ctx.fillStyle = C.wineDeep;
        ctx.fillRect(x, 80, 2, 2);
      }
      // Curved wrought arch over gate
      ctx.strokeStyle = C.stoneLight;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(160, 96, 50, Math.PI, 0, false);
      ctx.stroke();

      // Embroidered wine roses twining up the left and right gate pillars
      const roses = [
        [106, 76], [111, 90], [105, 108], [110, 126],
        [210, 78], [206, 96], [211, 114], [207, 130],
      ];
      roses.forEach(([rx, ry], idx) => {
        ctx.fillStyle = C.violetDeep;
        ctx.fillRect(rx - 2, ry + 1, 5, 2);
        ctx.fillStyle = idx % 3 === 0 ? C.wineGlow : C.wineLight;
        ctx.fillRect(rx, ry, 3, 3);
        ctx.fillStyle = C.violetPale;
        ctx.fillRect(rx + 1, ry, 1, 1);
      });

      // Twin iron courtyard gate lanterns
      [109, 211].forEach((lx, i) => {
        ctx.fillStyle = C.void;
        ctx.fillRect(lx - 3, 52, 6, 10);
        ctx.fillStyle = C.candleCore;
        ctx.fillRect(lx - 1, 55, 2, 4);
        drawGlow(lx, 57, 34 + Math.sin(t * 7 + i) * 3, C.wineGlow, 0.35);
        drawGlow(lx, 57, 18, C.violetBright, 0.16);
      });

      // Volumetric misty moonbeam behind gate
      ctx.save();
      ctx.globalAlpha = 0.08;
      ctx.fillStyle = C.violetPale;
      ctx.beginPath();
      ctx.moveTo(132, 0);
      ctx.lineTo(188, 0);
      ctx.lineTo(234, FLOOR_Y);
      ctx.lineTo(86, FLOOR_Y);
      ctx.fill();
      ctx.restore();

      drawFloor(true, false, t);
    };

    const drawLetterHall = (t: number) => {
      ctx.drawImage(brickCanvas, 0, 0);

      // Two tall pointed gothic rain windows
      [58, 262].forEach((wx) => {
        drawGothicArch(wx, 18, 22, 118);
        drawNightSky(t, wx === 262, false);
        // Window mullions
        ctx.fillStyle = C.stoneDark;
        ctx.fillRect(wx - 1, 18, 2, 102);
        ctx.fillRect(wx - 22, 64, 44, 2);
        ctx.fillRect(wx - 22, 92, 44, 2);
        // Rain streaks on glass
        ctx.fillStyle = C.violetPale;
        ctx.globalAlpha = 0.28;
        for (let r = 0; r < 8; r += 1) {
          const rx = wx - 18 + (r * 5);
          const ry = 24 + ((t * 48 + r * 17) % 88);
          ctx.fillRect(rx, Math.floor(ry), 1, 7);
        }
        ctx.globalAlpha = 1;
        ctx.restore();

        // Volumetric rainlight shaft across room
        ctx.save();
        ctx.fillStyle = C.violetBright;
        ctx.globalAlpha = 0.06;
        ctx.beginPath();
        ctx.moveTo(wx - 18, 30);
        ctx.lineTo(wx + 18, 30);
        ctx.lineTo(wx + (wx < 160 ? 52 : 12), FLOOR_Y);
        ctx.lineTo(wx - (wx < 160 ? 12 : 52), FLOOR_Y);
        ctx.fill();
        ctx.restore();
      });

      // Center monumental embroidered wine tapestry
      ctx.fillStyle = C.wineVoid;
      ctx.fillRect(112, 16, 96, 104);
      ctx.fillStyle = C.wineDeep;
      ctx.fillRect(116, 20, 88, 96);
      ctx.fillStyle = C.wineMid;
      ctx.fillRect(122, 26, 76, 84);
      // Stitched diamond embroidery
      for (let i = 0; i < 6; i += 1) {
        const y = 30 + i * 13;
        ctx.fillStyle = C.violetPale;
        ctx.globalAlpha = 0.45;
        ctx.fillRect(126, y, 2, 1);
        ctx.fillRect(192, y, 2, 1);
      }
      ctx.globalAlpha = 1;
      // Embroidered hearth heart/fleur crest
      ctx.fillStyle = C.wineGlow;
      ctx.fillRect(156, 48, 8, 8);
      ctx.fillStyle = C.violetPale;
      ctx.fillRect(159, 44, 2, 18);
      ctx.fillRect(152, 51, 16, 2);

      // Ornate stone pedestal holding a glowing wax-sealed parchment scroll
      ctx.fillStyle = C.stoneLight;
      ctx.fillRect(142, 122, 36, 26);
      ctx.fillStyle = C.stoneHi;
      ctx.fillRect(138, 118, 44, 5);
      // Scroll & crimson wax seal
      ctx.fillStyle = C.bone;
      ctx.fillRect(148, 113, 24, 5);
      ctx.fillStyle = C.wineBright;
      ctx.fillRect(158, 114, 4, 4);
      drawGlow(160, 112, 28, C.violetBright, 0.18);

      // Tall iron candelabra on either side of the tapestry
      [110, 210].forEach((cx, i) => {
        ctx.fillStyle = C.void;
        ctx.fillRect(cx - 1, 96, 2, 52);
        ctx.fillRect(cx - 6, 146, 12, 3);
        ctx.fillRect(cx - 8, 98, 16, 2);
        drawCandle(cx - 8, 98, t, i * 3 + 1);
        drawCandle(cx - 1, 95, t, i * 3 + 2, true);
        drawCandle(cx + 6, 98, t, i * 3 + 3);
      });

      drawFloor(false, true, t);
    };

    const drawLibrary = (t: number) => {
      ctx.drawImage(brickCanvas, 0, 0);

      // Three towering gothic bookshelves packed with textured wine/obsidian/violet spines
      const shelves = [16, 96, 232];
      shelves.forEach((sx, sIdx) => {
        const sw = sIdx === 1 ? 66 : 68;
        ctx.fillStyle = C.void;
        ctx.fillRect(sx, 14, sw, 134);
        ctx.fillStyle = '#180d16';
        ctx.fillRect(sx + 3, 18, sw - 6, 126);

        for (let shelf = 0; shelf < 5; shelf += 1) {
          const sy = 38 + shelf * 23;
          ctx.fillStyle = C.stoneLight;
          ctx.fillRect(sx + 2, sy, sw - 4, 3);
          let bx = sx + 5;
          while (bx < sx + sw - 9) {
            const n = seededNoise(bx, sy + sIdx);
            const bw = n > 0.65 ? 5 : 4;
            const bh = 12 + Math.floor(n * 7);
            ctx.fillStyle =
              n > 0.72
                ? C.wineMid
                : n > 0.48
                  ? C.wineDeep
                  : n > 0.28
                    ? C.violetDeep
                    : C.stoneMid;
            ctx.fillRect(bx, sy - bh, bw - 1, bh);
            // Tiny gold/bone spine embroidery stripe
            if (n > 0.4) {
              ctx.fillStyle = n > 0.75 ? C.violetPale : C.boneSoft;
              ctx.globalAlpha = 0.55;
              ctx.fillRect(bx, sy - bh + 3, bw - 1, 1);
              ctx.globalAlpha = 1;
            }
            bx += bw;
          }
        }
      });

      // Tall narrow arched rain window in between shelves
      drawGothicArch(197, 20, 18, 122);
      drawNightSky(t, true, false);
      ctx.fillStyle = C.stoneDark;
      ctx.fillRect(196, 20, 2, 102);
      ctx.fillRect(179, 68, 36, 2);
      ctx.restore();

      // Reading table with iconic Kissing Death stacked antique books!
      ctx.fillStyle = C.void;
      ctx.fillRect(126, 124, 68, 24);
      ctx.fillStyle = C.wineVoid;
      ctx.fillRect(122, 120, 76, 5);
      // Stack of 5 books on table
      const stack = [
        [142, 114, 34, 6, C.wineMid],
        [145, 109, 28, 5, C.stoneLight],
        [140, 104, 36, 5, C.violetDeep],
        [144, 99, 26, 5, C.wineLight],
        [146, 94, 22, 5, C.wineDeep],
      ] as const;
      stack.forEach(([x, y, w, h, col]) => {
        ctx.fillStyle = col;
        ctx.fillRect(x, y, w, h);
        ctx.fillStyle = C.bone;
        ctx.fillRect(x + w - 3, y + 1, 2, h - 2);
      });
      drawCandle(180, 120, t, 5, true);
      drawCandle(134, 120, t, 9, false);

      drawFloor(false, true, t);
    };

    const drawChapel = (t: number) => {
      ctx.drawImage(brickCanvas, 0, 0);

      // Majestic Cathedral Rose Window centered (dynamically reflects litPetals!)
      const rx = 160;
      const ry = 60;
      const litCount = s.litPetals.length;
      drawGlow(rx, ry, 46 + litCount * 4, C.violetBright, 0.14 + litCount * 0.045);

      ctx.fillStyle = C.void;
      ctx.beginPath();
      ctx.arc(rx, ry, 36, 0, Math.PI * 2);
      ctx.fill();

      // 8 stained-glass petals
      for (let i = 0; i < 8; i += 1) {
        const a = (i * Math.PI) / 4 - Math.PI / 2;
        const isLit = s.litPetals.includes(i);
        ctx.save();
        ctx.translate(rx, ry);
        ctx.rotate(a);
        ctx.fillStyle = isLit
          ? i % 2 === 0
            ? C.violetBright
            : C.wineGlow
          : C.stoneMid;
        ctx.beginPath();
        ctx.moveTo(0, -4);
        ctx.lineTo(-7, -19);
        ctx.quadraticCurveTo(0, -33, 7, -19);
        ctx.closePath();
        ctx.fill();
        if (isLit) {
          ctx.fillStyle = C.violetPale;
          ctx.fillRect(-1, -24, 2, 7);
        }
        ctx.restore();
      }
      // Inner core of rose window
      ctx.fillStyle = litCount === 8 ? C.violetPale : litCount > 0 ? C.wineBright : C.stoneDark;
      ctx.beginPath();
      ctx.arc(rx, ry, 7, 0, Math.PI * 2);
      ctx.fill();

      // God-ray beams streaming from lit rose window across chapel floor
      if (litCount > 0) {
        ctx.save();
        ctx.globalAlpha = 0.03 + litCount * 0.013;
        ctx.fillStyle = litCount === 8 ? C.violetPale : C.violetBright;
        ctx.beginPath();
        ctx.moveTo(rx - 28, ry + 10);
        ctx.lineTo(rx + 28, ry + 10);
        ctx.lineTo(rx + 88, FLOOR_Y + 24);
        ctx.lineTo(rx - 88, FLOOR_Y + 24);
        ctx.fill();
        ctx.restore();
      }

      // Flanking velvet banners & votive candle rows
      [56, 264].forEach((bx) => {
        ctx.fillStyle = C.wineDeep;
        ctx.fillRect(bx - 12, 22, 24, 72);
        ctx.fillStyle = C.wineMid;
        ctx.fillRect(bx - 8, 26, 16, 60);
        ctx.fillStyle = C.violetPale;
        ctx.globalAlpha = 0.55;
        ctx.fillRect(bx - 1, 36, 2, 26);
        ctx.fillRect(bx - 5, 44, 10, 2);
        ctx.globalAlpha = 1;
      });

      // Votive altar candles
      [124, 140, 180, 196].forEach((cx, i) => {
        ctx.fillStyle = C.stoneLight;
        ctx.fillRect(cx - 4, 134, 8, 14);
        drawCandle(cx - 1, 134, t, i * 2.3, i === 1 || i === 2);
      });

      // Wooden gothic pews in silhouette foreground left & right
      ctx.fillStyle = C.void;
      ctx.fillRect(14, 126, 48, 22);
      ctx.fillRect(18, 118, 40, 8);
      ctx.fillRect(258, 126, 48, 22);
      ctx.fillRect(262, 118, 40, 8);

      drawFloor(false, true, t);
    };

    const drawBalcony = (t: number) => {
      drawNightSky(t, true, true);

      // Subtle violet aurora shimmer celebrating New Year 2027
      ctx.save();
      ctx.globalAlpha = 0.14 + Math.sin(t * 1.1) * 0.04;
      ctx.fillStyle = C.violetBright;
      ctx.beginPath();
      ctx.ellipse(160, 62, 145, 22, -0.05, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Distant warm village lights below the balcony
      for (let i = 0; i < 18; i += 1) {
        const vx = 18 + i * 16 + (i % 3) * 3;
        const vy = 114 + (i % 4) * 3;
        ctx.fillStyle = i % 2 === 0 ? C.wineGlow : C.violetPale;
        ctx.globalAlpha = 0.45 + 0.35 * Math.sin(t * 3 + i);
        ctx.fillRect(vx, vy, 2, 1);
      }
      ctx.globalAlpha = 1;

      // Floating pixel sky lanterns rising gracefully
      s.lanterns.forEach((l) => {
        const lx = Math.floor(l.x + Math.sin(t * 1.8 + l.wobblePhase) * 2.5);
        const ly = Math.floor(l.y);
        const col =
          l.hue === 'violet'
            ? C.violetBright
            : l.hue === 'wine'
              ? C.wineGlow
              : C.candleCore;
        drawGlow(lx, ly, 15, col, 0.28);
        ctx.fillStyle = col;
        ctx.fillRect(lx - 2, ly - 3, l.size, l.size + 1);
        ctx.fillStyle = C.candleCore;
        ctx.fillRect(lx - 1, ly - 1, Math.max(1, l.size - 2), 2);
      });

      // Spark bursts
      s.sparks.forEach((sp) => {
        const a = Math.max(0, 1 - sp.life / sp.maxLife);
        ctx.fillStyle = sp.color;
        ctx.globalAlpha = a;
        ctx.fillRect(Math.floor(sp.x), Math.floor(sp.y), 2, 2);
      });
      ctx.globalAlpha = 1;

      // Grand stone balcony balustrade overlooking the valley
      ctx.fillStyle = C.stoneLight;
      ctx.fillRect(0, 122, W, 5);
      ctx.fillStyle = C.stoneHi;
      ctx.fillRect(0, 121, W, 1);
      for (let x = 6; x < W; x += 14) {
        ctx.fillStyle = C.stoneMid;
        ctx.fillRect(x, 127, 6, 21);
        ctx.fillStyle = C.stoneDark;
        ctx.fillRect(x + 6, 127, 2, 21);
      }
      // Corner stone torches with blooming flame
      [24, 296].forEach((tx, i) => {
        ctx.fillStyle = C.void;
        ctx.fillRect(tx - 2, 92, 4, 30);
        drawCandle(tx - 1, 92, t, i * 4 + 2, true);
      });

      drawFloor(true, false, t);
    };

    const drawDaniel = (t: number) => {
      const x = Math.floor(s.danielX);
      const isMoving = Math.abs(s.targetX - s.danielX) > 2 || s.externalMoveDir !== 0;
      const bob = isMoving ? Math.abs(Math.sin(s.walkTimer * 10)) * 2 : Math.sin(t * 2.6) > 0.65 ? 1 : 0;
      const y = Math.floor(FLOOR_Y + 6 - bob);
      const blink = Math.sin(t * 0.9) > 0.97;

      // Ground shadow
      ctx.fillStyle = 'rgba(0,0,0,0.55)';
      ctx.fillRect(x - 7, FLOOR_Y + 6, 14, 3);

      ctx.save();
      ctx.translate(x, y);
      ctx.scale(s.facing, 1);

      // Boots / walking legs
      const stride = isMoving ? Math.round(Math.sin(s.walkTimer * 12) * 3) : 0;
      ctx.fillStyle = '#0b080e';
      ctx.fillRect(-4 + stride, -6, 3, 6);
      ctx.fillRect(1 - stride, -6, 3, 6);

      // Flowing gothic cape/coat tail swaying subtly in breeze
      const sway = Math.round(Math.sin(t * 3.8) * 1.4) - (isMoving ? 2 : 0);
      ctx.fillStyle = C.wineDeep;
      ctx.fillRect(-8 + sway, -16, 6, 11);
      ctx.fillStyle = C.obsidianCoat;
      ctx.fillRect(-5, -18, 10, 13);
      // Burgundy embroidered lapel & scarf
      ctx.fillStyle = C.wineLight;
      ctx.fillRect(-1, -18, 3, 9);
      ctx.fillStyle = C.violetBright;
      ctx.fillRect(-4, -18, 8, 2);

      // Head & dark gothic hair
      ctx.fillStyle = '#dfc8bb';
      ctx.fillRect(-4, -26, 8, 8);
      ctx.fillStyle = '#0c0810';
      ctx.fillRect(-5, -28, 10, 4);
      ctx.fillRect(-5, -25, 2, 5);
      ctx.fillRect(3, -27, 2, 4);

      // Eyes
      if (!blink) {
        ctx.fillStyle = '#1b1122';
        ctx.fillRect(1, -23, 2, 2);
      }

      // Outstretched hand holding glowing wine-violet lantern!
      ctx.fillStyle = '#dfc8bb';
      ctx.fillRect(5, -15, 2, 2);
      ctx.fillStyle = C.void;
      ctx.fillRect(7, -14, 1, 3);
      ctx.fillRect(5, -11, 5, 6);
      ctx.fillStyle = C.candleCore;
      ctx.fillRect(6, -10, 3, 4);
      ctx.fillStyle = C.wineGlow;
      ctx.fillRect(6, -10, 3, 1);

      ctx.restore();

      // Dynamic lantern lighting following Daniel across every room
      const lx = x + s.facing * 8;
      const ly = y - 9;
      drawGlow(lx, ly, 42, C.wineGlow, 0.28);
      drawGlow(lx, ly, 24, C.violetBright, 0.14);
    };

    const drawMoths = (t: number) => {
      s.moths.forEach((m) => {
        const mx = Math.floor(m.baseX + Math.sin(t * m.speed + m.phase) * m.radiusX);
        const my = Math.floor(m.baseY + Math.cos(t * m.speed * 1.3 + m.phase) * m.radiusY);
        const flap = Math.sin(t * 22 + m.phase) > 0;
        ctx.fillStyle = C.bone;
        ctx.globalAlpha = 0.72;
        ctx.fillRect(mx, my, 1, 1);
        if (flap) {
          ctx.fillStyle = C.violetPale;
          ctx.fillRect(mx - 1, my - 1, 1, 1);
          ctx.fillRect(mx + 1, my - 1, 1, 1);
        } else {
          ctx.fillRect(mx - 1, my, 1, 1);
          ctx.fillRect(mx + 1, my, 1, 1);
        }
      });
      ctx.globalAlpha = 1;
    };

    const drawRain = () => {
      const outdoor = s.room === 'courtyard' || s.room === 'balcony';
      const rainAlphaMul = s.room === 'balcony' ? 0.35 : outdoor ? 0.85 : 0.35;

      s.rain.forEach((d) => {
        if (!outdoor && d.layer === 1 && d.x > 84 && d.x < 236 && s.room !== 'library') {
          return;
        }
        ctx.strokeStyle = d.layer === 1 ? C.violetPale : C.boneSoft;
        ctx.globalAlpha = (d.layer === 1 ? 0.34 : 0.16) * rainAlphaMul;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(Math.floor(d.x), Math.floor(d.y));
        ctx.lineTo(Math.floor(d.x - 2.4), Math.floor(d.y + d.len));
        ctx.stroke();
      });

      s.splashes.forEach((sp) => {
        const p = sp.life / sp.maxLife;
        ctx.fillStyle = C.violetPale;
        ctx.globalAlpha = (1 - p) * 0.5;
        const spread = Math.floor(p * 4);
        ctx.fillRect(Math.floor(sp.x - spread), Math.floor(sp.y), 1, 1);
        ctx.fillRect(Math.floor(sp.x + spread), Math.floor(sp.y), 1, 1);
      });
      ctx.globalAlpha = 1;
    };

    let rafId = 0;
    let prev = performance.now();

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - prev) / 1000);
      prev = now;

      if (!s.reducedMotion) {
        s.time += dt;
      }

      // Update Daniel movement
      const speed = 78;
      if (s.externalMoveDir !== 0) {
        s.danielX += s.externalMoveDir * speed * dt;
        s.danielX = Math.max(22, Math.min(W - 22, s.danielX));
        s.targetX = s.danielX;
        s.facing = s.externalMoveDir;
        s.walkTimer += dt;
        s.stepAudioTimer += dt;
      } else {
        const dx = s.targetX - s.danielX;
        if (Math.abs(dx) > 2) {
          const dir: 1 | -1 = dx > 0 ? 1 : -1;
          s.facing = dir;
          s.danielX += Math.sign(dx) * Math.min(Math.abs(dx), speed * dt);
          s.walkTimer += dt;
          s.stepAudioTimer += dt;
        }
      }

      if (s.stepAudioTimer > 0.28) {
        s.stepAudioTimer = 0;
        castleAudio.playStep();
      }

      // Lightning cadence in courtyard
      if (s.room === 'courtyard') {
        s.nextLightning -= dt;
        if (s.nextLightning <= 0) {
          s.lightning = 1;
          s.nextLightning = 6.5 + Math.random() * 9;
        }
      }
      s.lightning = Math.max(0, s.lightning - dt * 2.4);

      // Update rain
      if (!s.reducedMotion) {
        const wind = s.room === 'courtyard' ? -36 : -22;
        s.rain.forEach((d) => {
          d.y += d.speed * dt;
          d.x += wind * dt;
          if (d.y > FLOOR_Y + 6 + (d.layer === 1 ? 10 : 0)) {
            if ((s.room === 'courtyard' || s.room === 'balcony') && Math.random() > 0.58) {
              s.splashes.push({
                x: d.x,
                y: FLOOR_Y + 6 + Math.random() * 14,
                life: 0,
                maxLife: 0.35,
              });
            }
            d.y = -Math.random() * 16;
            d.x = Math.random() * (W + 70);
          }
          if (d.x < -12) d.x = W + 24;
        });

        s.splashes = s.splashes.filter((sp) => {
          sp.life += dt;
          return sp.life < sp.maxLife;
        });

        // Update lanterns
        s.lanterns = s.lanterns.filter((l) => {
          l.x += l.vx * dt;
          l.y += l.vy * dt;
          return l.y > -12;
        });

        // Update sparks
        s.sparks = s.sparks.filter((sp) => {
          sp.life += dt;
          sp.x += sp.vx * dt;
          sp.y += sp.vy * dt;
          sp.vy += 18 * dt;
          return sp.life < sp.maxLife;
        });
      }

      // Fade room transition gently
      s.transitionAlpha = Math.max(0, s.transitionAlpha - dt * 2.2);

      // Draw active room scene
      ctx.imageSmoothingEnabled = false;
      if (s.room === 'courtyard') drawCourtyard(s.time);
      else if (s.room === 'letter') drawLetterHall(s.time);
      else if (s.room === 'library') drawLibrary(s.time);
      else if (s.room === 'chapel') drawChapel(s.time);
      else drawBalcony(s.time);

      drawDaniel(s.time);
      drawMoths(s.time);
      drawRain();

      // Atmospheric dark vignette framing the pixel world
      const vig = ctx.createRadialGradient(W / 2, H / 2, W * 0.25, W / 2, H / 2, W * 0.68);
      vig.addColorStop(0, 'rgba(8,6,10,0)');
      vig.addColorStop(1, 'rgba(8,6,10,0.62)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, W, H);

      if (s.transitionAlpha > 0.01) {
        ctx.fillStyle = `rgba(8, 6, 10, ${s.transitionAlpha})`;
        ctx.fillRect(0, 0, W, H);
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    const vx = Math.max(22, Math.min(W - 22, nx * W));
    const vy = Math.max(12, Math.min(H - 12, ny * H));

    if (room === 'balcony' && ny < 0.72) {
      const hues: SkyLantern['hue'][] = ['violet', 'wine', 'parchment'];
      spawnLantern(vx, vy, hues[Math.floor(Math.random() * hues.length)]);
      spawnSparks(vx, vy, 14);
      castleAudio.playChime(Math.floor(nx * 8));
      onSkyLanternLaunch?.();
      return;
    }

    stateRef.current.targetX = vx;
    onFloorTap?.(nx);
  };

  return (
    <canvas
      ref={canvasRef}
      width={W}
      height={H}
      onPointerDown={handlePointerDown}
      aria-label="Cenário gótico em pixel art 2D do Castelo de Lyvia"
      className={`pixel-crisp block w-full h-full object-cover cursor-pointer select-none touch-manipulation ${className}`}
    />
  );
}
