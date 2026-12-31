export type RoomId = 'courtyard' | 'letter' | 'library' | 'chapel' | 'balcony';

export interface CastleRoom {
  id: RoomId;
  index: string;
  label: string;
  shortLabel: string;
  title: string;
  danielLines: string[];
  /** Default spawn X position in virtual 320px canvas coordinates */
  spawnX: number;
  /** Default facing direction on room enter */
  facing: 1 | -1;
}

export interface MemoryBook {
  id: string;
  roman: string;
  spineTitle: string;
  subtitle: string;
  quote: string;
  note: string;
  color: 'wine' | 'obsidian' | 'violet';
  offsetPx: number;
  widthPct: number;
}

export interface RosePetalWish {
  id: number;
  word: string;
  blessing: string;
}

export interface SkyLantern {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  hue: 'violet' | 'wine' | 'parchment';
  size: number;
  wobblePhase: number;
  life: number;
}

export interface ChapelWish {
  id: string;
  text: string;
  createdAt: string;
}

export type OpponentKind = 'phantom' | 'owl' | 'gargoyle' | 'sentinel';

export interface DuelChallenge {
  roomId: Exclude<RoomId, 'courtyard'>;
  opponentName: string;
  opponentKind: OpponentKind;
  promptBefore: string;
  promptAfter: string;
  options: [string, string, string];
  correctAnswer: string;
  victoryLine: string;
  buttonLabel: string;
  wrongHint: string;
}

export type HairStyle = 'wavy' | 'straight' | 'bun' | 'bangs';
export type HairColorId = 'espresso' | 'obsidian' | 'wine' | 'plum';
export type GlassesStyle = 'thin_violet' | 'gothic_black' | 'gold' | 'none';
export type TopStyle = 'black_top' | 'wine_corset' | 'violet_sweater' | 'lace_blouse';
export type BottomStyle = 'black_pants' | 'wine_skirt' | 'dark_jeans' | 'lace_skirt';
export type AccessoryStyle = 'heart_necklace' | 'wine_bow' | 'mini_crown' | 'none';

export interface LyviaAppearance {
  hairStyle: HairStyle;
  hairColor: HairColorId;
  glasses: GlassesStyle;
  topStyle: TopStyle;
  bottomStyle: BottomStyle;
  accessory: AccessoryStyle;
}

export const DEFAULT_LYVIA_APPEARANCE: LyviaAppearance = {
  hairStyle: 'wavy',
  hairColor: 'espresso',
  glasses: 'thin_violet',
  topStyle: 'black_top',
  bottomStyle: 'black_pants',
  accessory: 'heart_necklace',
};
