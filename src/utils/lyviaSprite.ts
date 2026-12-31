import type {
  HairColorId,
  LyviaAppearance,
} from '../types/castle';

const HAIR_PALETTES: Record<HairColorId, { dark: string; mid: string; hi: string }> = {
  espresso: { dark: '#140c10', mid: '#2b1820', hi: '#522e39' }, // faithful to attached photo
  obsidian: { dark: '#08060c', mid: '#15101d', hi: '#322645' },
  wine: { dark: '#240710', mid: '#4b1121', hi: '#8a233f' },
  plum: { dark: '#1b0d2c', mid: '#3a1d5c', hi: '#7848b8' },
};

/**
 * Draws the customizable pixel-art Lyvia sprite centered at (x, y) where y is her feet.
 * Shared across the Character Customizer mirror and every CastleDuelArena battle!
 */
export function drawCustomizableLyvia(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  t: number,
  appearance: LyviaAppearance,
  opts: {
    scale?: number;
    hitShake?: number;
    casting?: boolean;
    facing?: 1 | -1;
  } = {}
) {
  const { scale = 1, hitShake = 0, casting = false, facing = 1 } = opts;
  const hair = HAIR_PALETTES[appearance.hairColor] ?? HAIR_PALETTES.espresso;

  const px = (dx: number, dy: number, w: number, h: number, color: string) => {
    ctx.fillStyle = color;
    ctx.fillRect(dx, dy, w, h);
  };

  const bob = Math.round(Math.sin(t * 4.0) * 0.8);
  const sway = Math.round(Math.sin(t * 4.8) * 1);
  const blink = Math.sin(t * 1.15) > 0.96;

  ctx.save();
  ctx.translate(Math.round(x + hitShake), Math.round(y + bob));
  ctx.scale(facing * scale, scale);

  // Soft ground shadow
  ctx.fillStyle = 'rgba(0,0,0,0.48)';
  ctx.fillRect(-10, -1, 20, 3);

  // === BACK HAIR LAYER ===
  if (appearance.hairStyle === 'wavy') {
    px(-10 + sway, -31, 20, 14, hair.dark);
    px(-11 + sway, -24, 5, 16, hair.dark);
    px(6 - sway, -24, 5, 14, hair.dark);
    px(-9 + sway, -22, 4, 12, hair.mid);
    px(-10 + sway, -16, 2, 7, hair.hi);
    px(8 - sway, -18, 2, 6, hair.hi);
  } else if (appearance.hairStyle === 'straight') {
    px(-9, -31, 18, 16, hair.dark);
    px(-10, -24, 4, 18, hair.dark);
    px(6, -24, 4, 18, hair.dark);
    px(-8, -22, 2, 14, hair.mid);
    px(6, -22, 2, 14, hair.mid);
    px(-9, -20, 1, 10, hair.hi);
  } else if (appearance.hairStyle === 'bun') {
    // High gothic bun silhouette with loose framing wisps
    px(-4, -39, 8, 6, hair.dark);
    px(-3, -38, 6, 3, hair.mid);
    px(-2, -38, 3, 1, hair.hi);
    px(-8, -32, 16, 8, hair.dark);
    px(-9, -26, 2, 7, hair.mid);
    px(7, -26, 2, 7, hair.mid);
  } else {
    // Shorter bob/bangs style
    px(-9, -31, 18, 14, hair.dark);
    px(-10, -25, 4, 10, hair.dark);
    px(6, -25, 4, 10, hair.dark);
    px(-8, -22, 2, 6, hair.hi);
  }

  // === BOOTS / SHOES ===
  px(-4, -3, 3, 3, '#0b080e');
  px(2, -3, 3, 3, '#0b080e');
  px(-4, -4, 3, 1, '#3d0c19');
  px(2, -4, 3, 1, '#3d0c19');

  // === BOTTOMS (Pants / Jeans / Skirts) ===
  if (appearance.bottomStyle === 'black_pants') {
    px(-5, -12, 4, 9, '#120e17');
    px(1, -12, 4, 9, '#120e17');
    px(-5, -12, 10, 3, '#1a1421');
    px(-4, -10, 1, 6, '#2a2034');
    px(2, -10, 1, 6, '#2a2034');
  } else if (appearance.bottomStyle === 'dark_jeans') {
    px(-5, -12, 4, 9, '#1d2238');
    px(1, -12, 4, 9, '#1d2238');
    px(-5, -12, 10, 3, '#28304d');
    px(-4, -10, 1, 5, '#3d4a75');
    px(2, -10, 1, 5, '#3d4a75');
  } else if (appearance.bottomStyle === 'wine_skirt') {
    // Legs
    px(-4, -7, 3, 4, '#efd6cc');
    px(2, -7, 3, 4, '#efd6cc');
    // Pleated burgundy skirt
    px(-6, -12, 12, 3, '#3d0c19');
    px(-7, -10, 14, 4, '#561224');
    px(-8, -7, 16, 2, '#721931');
    // Delicate pleated shading
    px(-4, -10, 1, 5, '#8c233f');
    px(0, -10, 1, 5, '#8c233f');
    px(4, -10, 1, 5, '#8c233f');
  } else {
    // Embroidered lace gothic skirt
    px(-4, -7, 3, 4, '#1a1421'); // dark tights
    px(2, -7, 3, 4, '#1a1421');
    px(-6, -12, 12, 3, '#16101d');
    px(-7, -10, 14, 4, '#241831');
    px(-8, -7, 16, 2, '#16101d');
    // Violet-bone lace hem scallops
    for (let lx = -7; lx <= 6; lx += 3) {
      px(lx, -6, 2, 1, '#bfa0f0');
    }
  }

  // === TOPS (Blouses / Corset / Sweater) ===
  if (appearance.topStyle === 'black_top') {
    px(-5, -20, 10, 9, '#100c14');
    px(-6, -19, 12, 6, '#100c14');
    px(-4, -20, 8, 2, '#22182b');
    px(-3, -18, 6, 1, '#561224');
  } else if (appearance.topStyle === 'wine_corset') {
    px(-5, -20, 10, 9, '#561224');
    px(-6, -19, 12, 6, '#3d0c19');
    px(-2, -19, 4, 7, '#721931');
    // Laced crisscross ribbon detail
    px(-1, -18, 2, 1, '#dfd2c4');
    px(-1, -16, 2, 1, '#dfd2c4');
    px(-1, -14, 2, 1, '#dfd2c4');
    px(-4, -20, 2, 2, '#120c18');
    px(2, -20, 2, 2, '#120c18');
  } else if (appearance.topStyle === 'violet_sweater') {
    px(-6, -20, 12, 9, '#39205d');
    px(-6, -19, 12, 6, '#4f2c80');
    px(-5, -13, 10, 2, '#2a1642'); // ribbed hem
    px(-4, -20, 8, 2, '#7d4ec2'); // cozy collar
  } else {
    // Embroidered lace gothic blouse
    px(-5, -20, 10, 9, '#241422');
    px(-6, -19, 12, 6, '#180f18');
    px(-3, -20, 6, 4, '#dfd2c4'); // ivory lace jabot
    px(-2, -16, 4, 2, '#dfd2c4');
    px(-1, -19, 2, 2, '#8c233f'); // tiny wine brooch
  }

  // === ARMS ===
  const sleeveColor =
    appearance.topStyle === 'violet_sweater'
      ? '#4f2c80'
      : appearance.topStyle === 'wine_corset'
        ? '#120c18'
        : '#100c14';
  if (casting) {
    px(-7, -19, 2, 6, sleeveColor);
    px(-7, -13, 2, 2, '#efd6cc');
    px(5, -19, 7, 3, sleeveColor);
    px(11, -19, 3, 3, '#efd6cc');
    px(13, -20, 3, 4, '#dac9f8');
  } else {
    px(-7, -19, 2, 5, sleeveColor);
    px(5, -19, 2, 5, sleeveColor);
    px(-7, -14, 2, 3, '#efd6cc');
    px(5, -14, 2, 3, '#efd6cc');
  }

  // === NECK & HEAD (faithful to attached photo!) ===
  px(-2, -22, 4, 3, '#cfa29a');
  px(-5, -31, 10, 10, '#efd6cc');
  px(-4, -22, 8, 2, '#cfa29a');
  px(-2, -31, 4, 2, '#f8e6de'); // forehead light
  // Signature soft rosy blush across cheeks & nose bridge
  px(-4, -25, 2, 1, '#c97082');
  px(2, -25, 2, 1, '#c97082');
  px(-1, -24, 2, 1, '#d17f8f');
  // Full rosy-wine lips
  px(-1, -23, 3, 1, '#b64a66');
  px(0, -23, 2, 1, '#d4748c');

  // Eyebrows
  px(-4, -29, 3, 1, hair.dark);
  px(1, -29, 3, 1, hair.dark);

  // Expressive eyes
  if (blink) {
    px(-3, -27, 2, 1, '#1a0f18');
    px(2, -27, 2, 1, '#1a0f18');
  } else {
    px(-3, -28, 2, 2, '#1a0f18');
    px(2, -28, 2, 2, '#1a0f18');
    px(-3, -28, 1, 1, '#f4eef7');
    px(2, -28, 1, 1, '#f4eef7');
  }

  // === GLASSES ===
  if (appearance.glasses !== 'none') {
    const rim =
      appearance.glasses === 'gold'
        ? '#e5c687'
        : appearance.glasses === 'gothic_black'
          ? '#0b080e'
          : '#d7cde3'; // silver translucent from photo
    px(-4, -28, 4, 1, rim);
    px(-4, -25, 4, 1, rim);
    px(-4, -27, 1, 2, rim);
    px(-1, -27, 1, 2, rim);

    px(1, -28, 4, 1, rim);
    px(1, -25, 4, 1, rim);
    px(1, -27, 1, 2, rim);
    px(4, -27, 1, 2, rim);
    px(0, -27, 1, 1, rim); // bridge

    if (appearance.glasses === 'thin_violet') {
      // Signature blue-violet shimmer inside lenses from attached photo!
      ctx.save();
      ctx.globalAlpha = 0.48;
      px(-3, -27, 2, 2, '#5d5fe0');
      px(2, -27, 2, 2, '#5d5fe0');
      ctx.globalAlpha = 0.85;
      px(-3, -27, 1, 1, '#c2d4ff');
      px(2, -27, 1, 1, '#c2d4ff');
      ctx.restore();
    }
  }

  // === FRONT HAIR / BANGS ===
  px(-6, -34, 12, 4, hair.dark);
  px(-6, -32, 2, 6, hair.dark);
  px(4, -32, 2, 5, hair.dark);
  if (appearance.hairStyle === 'bangs') {
    px(-4, -31, 8, 2, hair.dark);
    px(-3, -29, 2, 1, hair.mid);
    px(1, -29, 2, 1, hair.mid);
  } else {
    px(-4, -31, 2, 2, hair.dark);
    px(2, -31, 2, 2, hair.dark);
  }
  // Glossy hair highlight sheen
  px(-3, -33, 3, 1, hair.hi);
  px(1, -33, 3, 1, hair.hi);

  // === ACCESSORIES ===
  if (appearance.accessory === 'heart_necklace') {
    px(-2, -20, 4, 1, '#dfd2c4');
    px(-1, -19, 2, 2, '#be3a5d');
  } else if (appearance.accessory === 'wine_bow') {
    px(-5, -35, 3, 2, '#821c38');
    px(-1, -35, 3, 2, '#821c38');
    px(-2, -34, 2, 2, '#dac9f8');
  } else if (appearance.accessory === 'mini_crown') {
    px(-3, -36, 6, 2, '#bfa0f0');
    px(-3, -38, 1, 2, '#f2e9df');
    px(0, -39, 1, 3, '#f2e9df');
    px(2, -38, 1, 2, '#f2e9df');
    px(0, -36, 1, 1, '#be3a5d');
  }

  ctx.restore();
}
