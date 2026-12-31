import { useEffect, useRef, useState } from 'react';
import { EmbroideredCorner } from './EmbroideryOrnaments';

interface HeartLoadingScreenProps {
  onComplete: () => void;
}

interface VortexParticle {
  angle: number;
  dist: number;
  speed: number;
  size: number;
  color: string;
  alpha: number;
  pullRate: number;
}

interface HeartBurstParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  life: number;
  maxLife: number;
}

interface PixelMoth {
  angle: number;
  dist: number;
  speed: number;
  phase: number;
}

const P = {
  // 60% Preto
  void: '#07050a',
  obsidian: '#0f0b12',
  stoneDark: '#17111d',
  stoneMid: '#241a2b',

  // 30% Vinho
  wineVoid: '#23060f',
  wineDeep: '#3d0c19',
  wineMid: '#5a1326',
  wineLight: '#821c38',
  wineGlow: '#b83256',

  // 10% Roxo
  violetDeep: '#2e1948',
  violetMid: '#58318c',
  violetBright: '#8d5bd6',
  violetPale: '#dac9f8',

  // Lyvia pixel sprite palette (faithfully derived from attached photo)
  hairDark: '#140c10',
  hairMid: '#2b1820',
  hairHi: '#4f2c38',
  skinBase: '#efd6cc',
  skinLight: '#f8e6de',
  skinShadow: '#cfa29a',
  blush: '#c97082',
  lipDark: '#9e3e56',
  lipLight: '#c95f78',
  eyeDark: '#1a0f18',
  eyeHi: '#f4eef7',
  glassRim: '#d7cde3',
  glassTint: '#5d5fe0', // signature blue-violet lens shimmer from the photo
  glassGlint: '#c2d4ff',
  outfitDark: '#100c14',
  outfitTrim: '#561224',
};

/** Exact mathematical heart path centered at (cx, cy) with given scale */
function traceHeart(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale: number
) {
  ctx.beginPath();
  const steps = 64;
  for (let i = 0; i <= steps; i += 1) {
    const t = (i / steps) * Math.PI * 2;
    const x = 16 * Math.pow(Math.sin(t), 3);
    const y = -(
      13 * Math.cos(t) -
      5 * Math.cos(2 * t) -
      2 * Math.cos(3 * t) -
      Math.cos(4 * t)
    );
    const px = cx + x * scale;
    const py = cy + y * scale;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

/**
 * Hand-crafted pixel-art sprite of the woman from the user's attached photo (Lyvia):
 * long dark wavy hair, fair rosy skin, signature thin-rimmed glasses with blue-violet
 * lens reflection, rosy lips, and dark gothic top.
 */
function drawLyviaPixelSprite(
  ctx: CanvasRenderingContext2D,
  time: number,
  pullProgress: number
) {
  const px = (x: number, y: number, w: number, h: number, color: string) => {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  };

  // Hair sway increases dramatically as she gets pulled into the heart
  const sway = Math.round(Math.sin(time * (5 + pullProgress * 10)) * (1 + pullProgress * 2));
  const stretch = Math.round(pullProgress * 4);

  // Back long dark wavy hair silhouette (flowing downward during ascent)
  px(-11, -18, 22, 16, P.hairDark);
  px(-12, -13, 24, 15 + stretch, P.hairDark);
  px(-13 + sway, -3, 6, 16 + stretch, P.hairDark);
  px(7 - sway, -3, 6, 16 + stretch, P.hairDark);
  px(-10, -10, 20, 18 + stretch, P.hairMid);
  // Subtle wine-tinted hair sheen waves
  px(-11, -12, 2, 9, P.hairHi);
  px(9, -11, 2, 8, P.hairHi);
  px(-8 + sway, 4 + stretch, 2, 7, P.hairHi);
  px(6 - sway, 3 + stretch, 2, 8, P.hairHi);

  // Floating pixel hair strands pulled upward/trailing
  if (pullProgress > 0.15) {
    px(-12 - sway, 14 + stretch, 2, 4, P.hairMid);
    px(10 + sway, 13 + stretch, 2, 5, P.hairMid);
    px(-6, 18 + stretch, 2, 3, P.violetBright);
    px(4, 17 + stretch, 2, 3, P.wineGlow);
  }

  // Shoulders & gothic black outfit with subtle burgundy/violet edge embroidery
  px(-9, 3, 18, 12, P.outfitDark);
  px(-10, 5, 2, 10, P.outfitDark);
  px(8, 5, 2, 10, P.outfitDark);
  // Subtle collar / lace trim
  px(-5, 3, 10, 2, P.outfitTrim);
  px(-4, 4, 2, 1, P.violetPale);
  px(2, 4, 2, 1, P.violetPale);
  px(-1, 5, 2, 2, P.wineGlow); // tiny pendant heart at collar

  // Soft skirt/lower floating silhouette tapering down during suction
  px(-8, 14, 16, 6 + stretch, P.outfitDark);
  px(-7, 15, 3, 4 + stretch, P.wineVoid);
  px(4, 15, 3, 4 + stretch, P.wineVoid);
  if (pullProgress < 0.75) {
    // Reaching arms raised gently toward the glowing heart above
    const armLift = Math.round(pullProgress * 5);
    px(-11, 4 - armLift, 3, 7, P.skinBase);
    px(8, 4 - armLift, 3, 7, P.skinBase);
    px(-11, 2 - armLift, 2, 3, P.skinLight);
    px(9, 2 - armLift, 2, 3, P.skinLight);
  }

  // Neck
  px(-3, -1, 6, 5, P.skinShadow);
  px(-2, -1, 4, 4, P.skinBase);

  // Face oval (warm rosy fair complexion)
  px(-7, -14, 14, 13, P.skinBase);
  px(-6, -15, 12, 15, P.skinBase);
  px(-5, -1, 10, 2, P.skinShadow); // soft jawline shading
  px(-7, -8, 1, 5, P.skinShadow);
  px(6, -8, 1, 5, P.skinShadow);

  // Highlight forehead & nose bridge
  px(-3, -14, 6, 2, P.skinLight);
  px(-1, -9, 2, 3, P.skinLight);
  // Cute rosy blush across cheeks and nose (distinctive from photo!)
  px(-6, -7, 3, 2, P.blush);
  px(3, -7, 3, 2, P.blush);
  px(-1, -6, 2, 1, P.blush);

  // Full rosy-wine lips
  px(-2, -4, 4, 1, P.lipDark);
  px(-2, -3, 4, 1, P.lipLight);
  px(-1, -3, 2, 1, '#e0899d');

  // Eyebrows
  px(-6, -12, 4, 1, P.hairDark);
  px(2, -12, 4, 1, P.hairDark);

  // Expressive dark eyes (periodic blink)
  const blink = Math.sin(time * 1.45) > 0.96 && pullProgress < 0.4;
  if (blink) {
    px(-5, -9, 3, 1, P.eyeDark);
    px(2, -9, 3, 1, P.eyeDark);
  } else {
    px(-5, -10, 3, 3, P.eyeDark);
    px(2, -10, 3, 3, P.eyeDark);
    px(-4, -10, 1, 1, P.eyeHi);
    px(3, -10, 1, 1, P.eyeHi);
  }

  // Signature thin-rimmed translucent glasses with glowing blue-violet lens shimmer!
  const glintShift = Math.floor((time * 4) % 3);
  // Left lens rim
  px(-7, -11, 6, 1, P.glassRim);
  px(-7, -7, 6, 1, P.glassRim);
  px(-7, -10, 1, 3, P.glassRim);
  px(-1, -10, 1, 3, P.glassRim);
  // Right lens rim
  px(1, -11, 6, 1, P.glassRim);
  px(1, -7, 6, 1, P.glassRim);
  px(1, -10, 1, 3, P.glassRim);
  px(7, -10, 1, 3, P.glassRim);
  // Glasses bridge
  px(-1, -9, 2, 1, P.glassRim);
  // Translucent blue-violet reflection inside lenses (homage to photo!)
  ctx.save();
  ctx.globalAlpha = 0.48;
  px(-6, -10, 4, 2, P.glassTint);
  px(2, -10, 4, 2, P.glassTint);
  ctx.globalAlpha = 0.78;
  px(-6 + glintShift, -10, 1, 2, P.glassGlint);
  px(2 + ((glintShift + 1) % 3), -10, 1, 2, P.glassGlint);
  ctx.restore();

  // Top dark wavy hair crown & side-part bangs framing forehead
  px(-8, -19, 16, 4, P.hairDark);
  px(-9, -17, 4, 6, P.hairDark);
  px(5, -17, 4, 6, P.hairDark);
  px(-5, -16, 3, 3, P.hairDark);
  px(2, -16, 3, 3, P.hairDark);
  // Glossy hair highlight band across crown
  px(-5, -18, 4, 1, P.hairHi);
  px(1, -18, 4, 1, P.hairHi);
  px(-7, -16, 1, 2, P.violetPale); // faint moonlight rim on hair
}

export function HeartLoadingScreen({ onComplete }: HeartLoadingScreenProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [phaseLabel, setPhaseLabel] = useState('Abrindo o castelo...');
  const [closing, setClosing] = useState(false);
  const completedRef = useRef(false);

  const finishNow = () => {
    if (completedRef.current) return;
    completedRef.current = true;
    setClosing(true);
    window.setTimeout(() => onComplete(), 160);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion =
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

    // Pick crisp square pixel scale based on viewport so mobile & desktop are both super sharp
    const pixelScale = window.innerWidth < 640 ? 3 : 4;
    let vw = Math.max(120, Math.floor(window.innerWidth / pixelScale));
    let vh = Math.max(180, Math.floor(window.innerHeight / pixelScale));
    canvas.width = vw;
    canvas.height = vh;

    const resize = () => {
      const s = window.innerWidth < 640 ? 3 : 4;
      vw = Math.max(120, Math.floor(window.innerWidth / s));
      vh = Math.max(180, Math.floor(window.innerHeight / s));
      canvas.width = vw;
      canvas.height = vh;
    };
    window.addEventListener('resize', resize);

    // Pre-seed swirling gothic vortex particles pulled toward the heart
    const palette = [P.wineGlow, P.wineLight, P.violetBright, P.violetPale, '#e6d8cf'];
    const particles: VortexParticle[] = Array.from({ length: 82 }, (_, i) => ({
      angle: Math.random() * Math.PI * 2,
      dist: 18 + Math.random() * Math.max(vw, vh) * 0.65,
      speed: 0.7 + Math.random() * 1.4,
      size: i % 5 === 0 ? 2 : 1,
      color: palette[i % palette.length],
      alpha: 0.35 + Math.random() * 0.6,
      pullRate: 12 + Math.random() * 26,
    }));

    // Floating pixel moths orbiting the heart
    const moths: PixelMoth[] = Array.from({ length: 6 }, (_, i) => ({
      angle: (i * Math.PI * 2) / 6,
      dist: 34 + (i % 3) * 14,
      speed: 0.8 + (i % 2) * 0.45,
      phase: i * 1.1,
    }));

    const burstParticles: HeartBurstParticle[] = [];
    let burstFired = false;

    const totalDuration = reducedMotion ? 1.4 : 5.2;
    let elapsed = 0;
    let prev = performance.now();
    let rafId = 0;
    let lastPhaseText = '';

    const drawTexturedStoneOverlay = () => {
      // Subtle stitched masonry grid background
      ctx.fillStyle = P.void;
      ctx.fillRect(0, 0, vw, vh);

      const brickW = 16;
      const brickH = 8;
      for (let row = 0; row * brickH < vh; row += 1) {
        const offset = row % 2 === 0 ? 0 : 8;
        for (let col = -1; col * brickW < vw + brickW; col += 1) {
          const n = Math.sin(col * 17.3 + row * 41.7) * 43758.5;
          const v = n - Math.floor(n);
          const bx = col * brickW + offset;
          const by = row * brickH;
          ctx.fillStyle = v > 0.75 ? P.stoneMid : v > 0.3 ? P.stoneDark : P.obsidian;
          ctx.fillRect(bx + 1, by + 1, brickW - 2, brickH - 2);
          if (v > 0.9) {
            ctx.fillStyle = P.wineVoid;
            ctx.fillRect(bx + 2, by + 4, 4, 2);
          }
        }
      }
    };

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - prev) / 1000);
      prev = now;
      elapsed += dt;

      const t = elapsed;
      const cx = Math.floor(vw / 2);
      const heartY = Math.floor(vh * 0.38);

      // Animation timeline (0 -> 5.2s)
      const appearEnd = reducedMotion ? 0.5 : 1.35;
      const pullEnd = reducedMotion ? 0.8 : 3.55;
      const burstEnd = reducedMotion ? 1.0 : 4.1;

      const pullProgress =
        t < appearEnd ? 0 : Math.min(1, (t - appearEnd) / (pullEnd - appearEnd));
      const easedPull = pullProgress * pullProgress * (3 - 2 * pullProgress);

      const expandProgress =
        t < burstEnd ? 0 : Math.min(1, (t - burstEnd) / (totalDuration - burstEnd));
      const easedExpand = Math.pow(expandProgress, 2.35);

      // Update discreet Portuguese stage caption
      const nextText =
        t < appearEnd
          ? 'Uma presença se aproxima...'
          : t < pullEnd
            ? 'Levando você para dentro do meu coração'
            : 'Feliz Ano Novo, Lyvia';
      if (nextText !== lastPhaseText) {
        lastPhaseText = nextText;
        setPhaseLabel(nextText);
      }

      // Clear and draw richly textured castle backdrop
      ctx.clearRect(0, 0, vw, vh);
      ctx.save();
      drawTexturedStoneOverlay();

      // Atmospheric deep radial vignette (wine -> obsidian)
      const bgGlow = ctx.createRadialGradient(
        cx,
        heartY,
        4,
        cx,
        heartY,
        Math.max(vw, vh) * 0.65
      );
      bgGlow.addColorStop(0, `rgba(141, 91, 214, ${0.24 + easedPull * 0.25})`);
      bgGlow.addColorStop(0.32, `rgba(114, 25, 49, ${0.32 + easedPull * 0.2})`);
      bgGlow.addColorStop(1, 'rgba(7, 5, 10, 0.88)');
      ctx.fillStyle = bgGlow;
      ctx.fillRect(0, 0, vw, vh);

      // Diagonal falling rain drawn toward the heart gravity
      ctx.strokeStyle = P.violetPale;
      for (let i = 0; i < 38; i += 1) {
        const seed = i * 97.3;
        const rx = ((seed + t * 18) % (vw + 30)) - 15;
        const ry = ((seed * 1.7 + t * 92) % (vh + 20)) - 10;
        const pullX = rx + (cx - rx) * easedPull * 0.28;
        const pullY = ry + (heartY - ry) * easedPull * 0.28;
        ctx.globalAlpha = 0.14 + (i % 3) * 0.06;
        ctx.beginPath();
        ctx.moveTo(Math.floor(pullX), Math.floor(pullY));
        ctx.lineTo(Math.floor(pullX - 1.5), Math.floor(pullY + 5));
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      // Spiraling vortex dust & magic threads pulled straight into the heart
      particles.forEach((p) => {
        p.angle += p.speed * dt * (1 + easedPull * 3.8);
        p.dist -= p.pullRate * dt * (0.45 + easedPull * 3.2);
        if (p.dist < 4) {
          p.dist = 36 + Math.random() * Math.max(vw, vh) * 0.55;
          p.angle = Math.random() * Math.PI * 2;
        }
        const x = Math.floor(cx + Math.cos(p.angle) * p.dist);
        const y = Math.floor(heartY + Math.sin(p.angle) * p.dist * 0.72);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.alpha;
        ctx.fillRect(x, y, p.size, p.size);
      });
      ctx.globalAlpha = 1;

      // Subtle embroidered rotating halo rings around the heart
      const pulse = 1 + Math.sin(t * (t < appearEnd ? 6.2 : 12)) * (0.08 + easedPull * 0.08);
      const heartScale = (1.65 + easedPull * 0.7) * pulse;

      // Expanding heartbeat shockwaves
      for (let r = 0; r < 3; r += 1) {
        const wave = ((t * 1.1 + r * 0.33) % 1);
        const radius = 16 + wave * 68;
        ctx.strokeStyle = r % 2 === 0 ? P.violetBright : P.wineGlow;
        ctx.globalAlpha = (1 - wave) * (0.28 + easedPull * 0.3);
        ctx.lineWidth = 1;
        traceHeart(ctx, cx, heartY, (radius / 18) * 1.0);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      // Draw textured glowing vortex beams pulling upward from Lyvia toward the heart
      if (t >= appearEnd && t < pullEnd) {
        ctx.save();
        ctx.strokeStyle = P.violetPale;
        ctx.lineWidth = 1;
        for (let s = -2; s <= 2; s += 1) {
          ctx.globalAlpha = 0.25 + easedPull * 0.35;
          const startX = cx + s * 10 * (1 - easedPull * 0.85);
          const startY = vh * 0.76 - easedPull * (vh * 0.38);
          ctx.beginPath();
          ctx.moveTo(startX, startY);
          ctx.quadraticCurveTo(
            cx + Math.sin(t * 7 + s) * 18,
            (startY + heartY) / 2,
            cx,
            heartY + 2
          );
          ctx.stroke();
        }
        ctx.restore();
      }

      // Orbiting pixel moths circling the heart
      moths.forEach((m) => {
        m.angle += m.speed * dt * (1 + easedPull * 2.2);
        const rad = m.dist * (1 - easedPull * 0.65);
        const mx = Math.floor(cx + Math.cos(m.angle) * rad);
        const my = Math.floor(heartY + Math.sin(m.angle) * rad * 0.55);
        const flap = Math.sin(t * 24 + m.phase) > 0;
        ctx.fillStyle = P.violetPale;
        ctx.fillRect(mx, my, 1, 1);
        ctx.fillStyle = P.skinLight;
        if (flap) {
          ctx.fillRect(mx - 1, my - 1, 1, 1);
          ctx.fillRect(mx + 1, my - 1, 1, 1);
        } else {
          ctx.fillRect(mx - 1, my, 1, 1);
          ctx.fillRect(mx + 1, my, 1, 1);
        }
      });

      // Draw central embroidered gothic pixel heart
      if (t < burstEnd) {
        // Outer luminous aura
        const hGlow = ctx.createRadialGradient(cx, heartY, 2, cx, heartY, 44 * pulse);
        hGlow.addColorStop(0, 'rgba(218, 201, 248, 0.82)');
        hGlow.addColorStop(0.38, 'rgba(141, 91, 214, 0.52)');
        hGlow.addColorStop(0.7, 'rgba(114, 25, 49, 0.32)');
        hGlow.addColorStop(1, 'rgba(8, 6, 10, 0)');
        ctx.fillStyle = hGlow;
        ctx.fillRect(cx - 56, heartY - 56, 112, 112);

        // Heart outer wine fill + violet portal inner depth
        traceHeart(ctx, cx, heartY, heartScale * 1.15);
        ctx.fillStyle = P.wineLight;
        ctx.fill();
        ctx.strokeStyle = P.violetPale;
        ctx.lineWidth = 1.2;
        ctx.stroke();

        // Swirling deep core inside the heart pulling Lyvia in
        traceHeart(ctx, cx, heartY, heartScale * 0.82);
        const coreGrad = ctx.createRadialGradient(cx, heartY, 1, cx, heartY, 18 * heartScale);
        coreGrad.addColorStop(0, '#09040e');
        coreGrad.addColorStop(0.55, P.violetDeep);
        coreGrad.addColorStop(1, P.wineGlow);
        ctx.fillStyle = coreGrad;
        ctx.fill();
        // Tiny cross-stitch sparkle inside heart
        ctx.fillStyle = P.violetPale;
        ctx.fillRect(cx - 1, heartY - 6, 2, 1);
        ctx.fillRect(cx - 5, heartY - 4, 1, 2);
      }

      // Draw Lyvia's pixel-art character sprite getting gently pulled & sucked right into the heart!
      if (t < pullEnd) {
        const startY = vh * 0.72;
        const bob = Math.sin(t * 3.8) * 3.5;
        const lyviaY = startY + (heartY - startY) * easedPull + bob * (1 - easedPull);
        const lyviaX =
          cx + Math.sin(t * 8.5) * 6 * Math.sin(easedPull * Math.PI);
        const spriteScale =
          (window.innerWidth < 640 ? 1.55 : 1.75) *
          (1 - Math.pow(easedPull, 1.35) * 0.94);
        const tilt = Math.sin(easedPull * Math.PI) * 0.28 + easedPull * 0.45;
        const spriteAlpha = easedPull > 0.76 ? (1 - easedPull) / 0.24 : 1;

        ctx.save();
        ctx.translate(lyviaX, lyviaY);
        ctx.rotate(tilt);
        ctx.scale(spriteScale, spriteScale);
        ctx.globalAlpha = Math.max(0, spriteAlpha);
        drawLyviaPixelSprite(ctx, t, easedPull);
        ctx.restore();

        // Pixel trail sparkles pulled upward from her feet into the heart
        if (easedPull > 0.08) {
          for (let k = 0; k < 5; k += 1) {
            const tx = lyviaX + Math.sin(t * 14 + k * 2.1) * (6 + k);
            const ty = lyviaY + 12 * (1 - easedPull) + k * 4;
            ctx.fillStyle = k % 2 === 0 ? P.violetPale : P.wineGlow;
            ctx.globalAlpha = (1 - k * 0.16) * 0.7;
            ctx.fillRect(Math.floor(tx), Math.floor(ty), 2, 2);
          }
          ctx.globalAlpha = 1;
        }
      }

      // Trigger explosive heart sparkle burst right when she enters the heart!
      if (t >= pullEnd && !burstFired) {
        burstFired = true;
        const burstColors = [P.violetPale, P.violetBright, P.wineGlow, P.wineLight, P.skinLight];
        for (let i = 0; i < 42; i += 1) {
          const ang = (Math.PI * 2 * i) / 42 + Math.random() * 0.2;
          const spd = 24 + Math.random() * 68;
          burstParticles.push({
            x: cx,
            y: heartY,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd,
            color: burstColors[i % burstColors.length],
            size: i % 4 === 0 ? 3 : 2,
            life: 0,
            maxLife: 0.7 + Math.random() * 0.45,
          });
        }
      }

      // Render burst particles
      for (let i = burstParticles.length - 1; i >= 0; i -= 1) {
        const bp = burstParticles[i];
        bp.life += dt;
        bp.x += bp.vx * dt;
        bp.y += bp.vy * dt;
        bp.vx *= 0.96;
        bp.vy *= 0.96;
        const a = Math.max(0, 1 - bp.life / bp.maxLife);
        if (a <= 0) {
          burstParticles.splice(i, 1);
        } else {
          ctx.fillStyle = bp.color;
          ctx.globalAlpha = a;
          ctx.fillRect(Math.floor(bp.x), Math.floor(bp.y), bp.size, bp.size);
        }
      }
      ctx.globalAlpha = 1;

      // Heartbeat white-violet flash right at suction moment
      if (t >= pullEnd && t < burstEnd) {
        const flashP = (t - pullEnd) / (burstEnd - pullEnd);
        const flashAlpha = Math.sin(flashP * Math.PI) * 0.65;
        ctx.fillStyle = `rgba(218, 201, 248, ${flashAlpha})`;
        ctx.fillRect(0, 0, vw, vh);

        // Glowing pulsing heart growing slightly before portal opens
        const grow = 2.1 + flashP * 1.4;
        traceHeart(ctx, cx, heartY, grow);
        ctx.fillStyle = P.wineGlow;
        ctx.fill();
        ctx.strokeStyle = P.violetPale;
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }

      ctx.restore();

      // PHASE 4: The heart EXPANDS as a giant cutout portal revealing the real castle website underneath!
      if (t >= burstEnd) {
        const maxScale = Math.hypot(vw, vh) / 9.5;
        const cutoutScale = 1.6 + easedExpand * maxScale;

        ctx.save();
        ctx.globalCompositeOperation = 'destination-out';
        traceHeart(ctx, cx, heartY, cutoutScale);
        ctx.fillStyle = '#000';
        ctx.fill();
        ctx.restore();

        // Luminous embroidered glowing heart rim framing the expanding reveal!
        if (expandProgress < 0.92) {
          ctx.save();
          traceHeart(ctx, cx, heartY, cutoutScale);
          ctx.strokeStyle = P.violetPale;
          ctx.lineWidth = 2.2;
          ctx.globalAlpha = 1 - expandProgress * 0.9;
          ctx.stroke();

          traceHeart(ctx, cx, heartY, cutoutScale * 1.03);
          ctx.strokeStyle = P.wineGlow;
          ctx.lineWidth = 1.4;
          ctx.globalAlpha = (1 - expandProgress) * 0.75;
          ctx.stroke();
          ctx.restore();
        }
      }

      if (elapsed >= totalDuration) {
        finishNow();
        return;
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Carregando o Castelo de Lyvia"
      className={`fixed inset-0 z-50 transition-opacity duration-200 ${
        closing ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Full-viewport crisp pixel-art animation canvas */}
      <canvas
        ref={canvasRef}
        className="pixel-crisp block w-full h-full"
      />

      {/* Subtle etched grain & corner embroidery framing the loading experience */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 etched-grain opacity-40"
      />
      <EmbroideredCorner position="tl" className="fixed top-4 left-4 opacity-70" />
      <EmbroideredCorner position="tr" className="fixed top-4 right-4 opacity-70" />
      <EmbroideredCorner position="bl" className="fixed bottom-4 left-4 opacity-70" />
      <EmbroideredCorner position="br" className="fixed bottom-4 right-4 opacity-70" />

      {/* Quiet caption + skip affordance in mobile thumb zone */}
      <div className="fixed bottom-6 left-0 right-0 flex flex-col items-center gap-3 px-6 pb-safe">
        <p className="font-serif text-base sm:text-lg italic tracking-wide text-[#f2e9df] drop-shadow-[0_2px_10px_rgba(0,0,0,0.95)] text-center">
          {phaseLabel}
        </p>
        <button
          type="button"
          onClick={finishNow}
          className="min-h-[40px] px-4 text-xs tracking-wider text-[#dac9f8] border border-[#561224] bg-[#08060a]/75 hover:bg-[#290710] hover:border-[#bfa0f0] transition-colors cursor-pointer whitespace-nowrap"
        >
          Pular abertura
        </button>
      </div>
    </div>
  );
}
