import { useCallback, useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  Castle,
  ChevronLeft,
  ChevronRight,
  ScrollText,
  Sparkles,
  Sun,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { CastleCanvas } from './components/CastleCanvas';
import { CastleDuelArena } from './components/CastleDuelArena';
import { DanielDialogue } from './components/DanielDialogue';
import {
  EmbroideredMoth,
  FiligreeCrestDivider,
  GothicLaceArchFrame,
  GothicLaceTrim,
  LaceCornerMedallion,
  RosaryBeadSideRail,
} from './components/EmbroideryOrnaments';
import { HeartLoadingScreen } from './components/HeartLoadingScreen';
import { LyviaCustomizer } from './components/LyviaCustomizer';
import { BalconyRoom } from './components/rooms/BalconyRoom';
import { ChapelRoom } from './components/rooms/ChapelRoom';
import { LetterRoom } from './components/rooms/LetterRoom';
import { LibraryRoom } from './components/rooms/LibraryRoom';
import { CASTLE_ROOMS, DUEL_CHALLENGES, ROSE_PETAL_WISHES } from './data/castleContent';
import {
  DEFAULT_LYVIA_APPEARANCE,
  type ChapelWish,
  type LyviaAppearance,
  type RoomId,
} from './types/castle';
import { castleAudio } from './utils/audio';

const STORAGE_WISHES_KEY = 'castelo_lyvia_wishes_v1';
const STORAGE_PETALS_KEY = 'castelo_lyvia_petals_v1';
const STORAGE_DEFEATED_KEY = 'castelo_lyvia_defeated_v1';
const STORAGE_APPEARANCE_KEY = 'castelo_lyvia_appearance_v1';

const ROOM_ICONS = {
  courtyard: Castle,
  letter: ScrollText,
  library: BookOpen,
  chapel: Sun,
  balcony: Sparkles,
} as const;

function loadStoredWishes(): ChapelWish[] {
  try {
    const raw = localStorage.getItem(STORAGE_WISHES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function loadStoredPetals(): number[] {
  try {
    const raw = localStorage.getItem(STORAGE_PETALS_KEY);
    if (!raw) return [0, 3];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [0, 3];
  } catch {
    return [0, 3];
  }
}

function clearStaleDefeatedStorage(): void {
  try {
    localStorage.removeItem(STORAGE_DEFEATED_KEY);
  } catch {
    // ignore storage errors
  }
}

function loadStoredAppearance(): LyviaAppearance {
  try {
    const raw = localStorage.getItem(STORAGE_APPEARANCE_KEY);
    if (!raw) return DEFAULT_LYVIA_APPEARANCE;
    return { ...DEFAULT_LYVIA_APPEARANCE, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_LYVIA_APPEARANCE;
  }
}

export default function App() {
  const [showIntro, setShowIntro] = useState(true);
  const [showCustomizer, setShowCustomizer] = useState(false);
  const [lyviaAppearance, setLyviaAppearance] = useState<LyviaAppearance>(loadStoredAppearance);
  const [activeRoomId, setActiveRoomId] = useState<RoomId>('courtyard');
  const [lineIndex, setLineIndex] = useState(0);
  const [soundOn, setSoundOn] = useState(false);
  const [litPetals, setLitPetals] = useState<number[]>(loadStoredPetals);
  const [savedWishes, setSavedWishes] = useState<ChapelWish[]>(loadStoredWishes);
  const [defeatedRooms, setDefeatedRooms] = useState<Exclude<RoomId, 'courtyard'>[]>([]);
  const [openedLetters, setOpenedLetters] = useState<Exclude<RoomId, 'courtyard'>[]>([]);
  const [lanternBurstKey, setLanternBurstKey] = useState(0);
  const [lanternCount, setLanternCount] = useState(0);
  const [moveDir, setMoveDir] = useState<-1 | 0 | 1>(0);

  const touchStartXRef = useRef<number | null>(null);
  const roomIndex = CASTLE_ROOMS.findIndex((r) => r.id === activeRoomId);
  const activeRoom = CASTLE_ROOMS[roomIndex] ?? CASTLE_ROOMS[0];

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_WISHES_KEY, JSON.stringify(savedWishes));
    } catch {
      // ignore storage errors
    }
  }, [savedWishes]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PETALS_KEY, JSON.stringify(litPetals));
    } catch {
      // ignore storage errors
    }
  }, [litPetals]);

  useEffect(() => {
    clearStaleDefeatedStorage();
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_APPEARANCE_KEY, JSON.stringify(lyviaAppearance));
    } catch {
      // ignore storage errors
    }
  }, [lyviaAppearance]);

  const handleDuelWin = (roomId: Exclude<RoomId, 'courtyard'>) => {
    setDefeatedRooms((prev) => (prev.includes(roomId) ? prev : [...prev, roomId]));
  };

  const handleOpenLetter = (roomId: Exclude<RoomId, 'courtyard'>) => {
    setOpenedLetters((prev) => (prev.includes(roomId) ? prev : [...prev, roomId]));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleReplayDuel = (roomId: Exclude<RoomId, 'courtyard'>) => {
    setDefeatedRooms((prev) => prev.filter((id) => id !== roomId));
    setOpenedLetters((prev) => prev.filter((id) => id !== roomId));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateToRoom = useCallback((id: RoomId) => {
    setShowCustomizer(false);
    setActiveRoomId(id);
    setLineIndex(0);
    castleAudio.playChime(CASTLE_ROOMS.findIndex((r) => r.id === id));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handlePrevRoom = useCallback(() => {
    if (roomIndex > 0) {
      navigateToRoom(CASTLE_ROOMS[roomIndex - 1].id);
    }
  }, [navigateToRoom, roomIndex]);

  const handleNextRoom = useCallback(() => {
    if (roomIndex < CASTLE_ROOMS.length - 1) {
      navigateToRoom(CASTLE_ROOMS[roomIndex + 1].id);
    }
  }, [navigateToRoom, roomIndex]);

  const handleToggleSound = () => {
    const enabled = castleAudio.toggle();
    setSoundOn(enabled);
  };

  const handleTogglePetal = (id: number) => {
    setLitPetals((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id].sort((a, b) => a - b)
    );
  };

  const handleLightAllPetals = () => {
    setLitPetals(ROSE_PETAL_WISHES.map((p) => p.id));
  };

  const handleAddWish = (text: string) => {
    const dateLabel = new Intl.DateTimeFormat('pt-BR', {
      day: '2-digit',
      month: 'short',
    }).format(new Date());
    setSavedWishes((prev) => [
      { id: `${Date.now()}`, text, createdAt: dateLabel },
      ...prev,
    ]);
  };

  const handleReleaseLanterns = () => {
    setLanternBurstKey((k) => k + 1);
    setLanternCount((c) => c + 4);
    castleAudio.playChime(6);
  };

  // Keyboard walking (Left/Right arrows or A/D)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        setMoveDir(-1);
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        setMoveDir(1);
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (
        e.key === 'ArrowLeft' ||
        e.key === 'a' ||
        e.key === 'A' ||
        e.key === 'ArrowRight' ||
        e.key === 'd' ||
        e.key === 'D'
      ) {
        setMoveDir(0);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  // Touch swipe between castle rooms on mobile viewport stage
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartXRef.current = e.touches[0]?.clientX ?? null;
  };
  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartXRef.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartXRef.current;
    const delta = endX - touchStartXRef.current;
    touchStartXRef.current = null;
    if (Math.abs(delta) > 72) {
      if (delta < 0) handleNextRoom();
      else handlePrevRoom();
    }
  };

  const isHero = activeRoomId === 'courtyard';

  return (
    <div className="min-h-[100svh] bg-[#08060a] text-[#f2e9df] relative flex flex-col">
      {/* Animated pixel-art loading screen revealing the live castle through an expanding heart portal */}
      {showIntro && <HeartLoadingScreen onComplete={() => setShowIntro(false)} />}

      {/* Subtle etched poster grain overlay echoing Requiem / Kissing Death */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 etched-grain opacity-45 z-40"
      />

      {/* Minimal 3-zone Top Bar Contract (compact 48px on mobile for sticky budget) */}
      <header className="sticky top-0 z-30 h-12 md:h-14 bg-[#08060a]/88 backdrop-blur-md border-b border-[#3d0c19]/80 px-4 md:px-8 flex items-center justify-between gap-8 pt-safe">
        {/* Zone 1: Single wordmark */}
        <button
          type="button"
          onClick={() => navigateToRoom('courtyard')}
          className="font-display text-xl md:text-2xl tracking-wide text-[#f2e9df] hover:text-[#dac9f8] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Castelo de Lyvia
        </button>

        {/* Zone 2: 5 concise single-line text links (desktop) */}
        <nav aria-label="Salas do castelo" className="hidden md:flex items-center gap-6">
          {CASTLE_ROOMS.map((r) => {
            const active = r.id === activeRoomId;
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => navigateToRoom(r.id)}
                className={`text-sm tracking-wide transition-colors whitespace-nowrap shrink-0 cursor-pointer pb-0.5 border-b ${
                  active
                    ? 'text-[#f2e9df] border-[#bfa0f0]'
                    : 'text-[#cbbcaf] border-transparent hover:text-[#f2e9df] hover:border-[#721931]'
                }`}
              >
                {r.shortLabel}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action (ambient audio toggle) */}
        <button
          type="button"
          onClick={handleToggleSound}
          aria-pressed={soundOn}
          aria-label={soundOn ? 'Silenciar chuva e música' : 'Ativar chuva e música'}
          className="inline-flex items-center gap-2 min-h-[36px] md:min-h-[40px] px-3 border border-[#561224] bg-[#16101a] hover:bg-[#290710] hover:border-[#8d5bd6] text-xs text-[#dfd2c4] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {soundOn ? (
            <Volume2 className="w-4 h-4 text-[#bfa0f0] shrink-0" />
          ) : (
            <VolumeX className="w-4 h-4 text-[#cbbcaf] shrink-0" />
          )}
          <span>{soundOn ? 'Som ativo' : 'Ativar som'}</span>
        </button>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col">
        {showCustomizer ? (
          /* Pre-challenge Character Customization screen based on Lyvia's photo */
          <LyviaCustomizer
            appearance={lyviaAppearance}
            onChange={setLyviaAppearance}
            onConfirm={() => {
              setShowCustomizer(false);
              navigateToRoom('letter');
            }}
          />
        ) : isHero ? (
          /* ROOM I: Pure Hero ONLY wishing Happy New Year over full-bleed pixel castle courtyard */
          <section
            aria-label="Feliz Ano Novo"
            className="relative flex-1 min-h-[calc(100svh-48px-60px)] md:min-h-[calc(100svh-56px)] w-full overflow-hidden flex items-center justify-center"
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            {/* Full-bleed living pixel-art castle courtyard in rain */}
            <div className="absolute inset-0">
              <CastleCanvas
                room="courtyard"
                litPetals={litPetals}
                lanternBurstKey={lanternBurstKey}
                externalMoveDir={moveDir}
              />
            </div>

            {/* Measured dark contrast scrim + woven damask brocade texture + lithograph edge */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#08060a]/62 via-[#120714]/32 to-[#08060a]/86"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 velvet-brocade-texture opacity-75"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 lithograph-vignette"
            />

            {/* Top & bottom scalloped crocheted gothic lace borders */}
            <GothicLaceTrim side="top" className="absolute top-0 left-0 right-0 z-10 opacity-90" />
            <GothicLaceTrim side="bottom" className="absolute bottom-0 left-0 right-0 z-10 opacity-85" />

            {/* Left & right vertical rosary pearl & lace stitching rails */}
            <RosaryBeadSideRail side="left" className="absolute top-0 bottom-0 left-0 z-10 opacity-75 sm:opacity-90" />
            <RosaryBeadSideRail side="right" className="absolute top-0 bottom-0 right-0 z-10 opacity-75 sm:opacity-90" />

            {/* Four richly layered gothic lace corner medallions */}
            <LaceCornerMedallion position="tl" className="absolute top-2 left-2 z-10 w-[72px] h-[72px] sm:w-[96px] sm:h-[96px] opacity-90" />
            <LaceCornerMedallion position="tr" className="absolute top-2 right-2 z-10 w-[72px] h-[72px] sm:w-[96px] sm:h-[96px] opacity-90" />
            <LaceCornerMedallion position="bl" className="absolute bottom-2 left-2 z-10 w-[72px] h-[72px] sm:w-[96px] sm:h-[96px] opacity-90" />
            <LaceCornerMedallion position="br" className="absolute bottom-2 right-2 z-10 w-[72px] h-[72px] sm:w-[96px] sm:h-[96px] opacity-90" />

            {/* Hero Focal Anchor: Pointed cathedral lace arch framing ONLY Feliz Ano Novo */}
            <div className="relative z-10 text-center px-6 py-12 sm:px-10 sm:py-16 max-w-xl w-[90%] sm:w-auto mx-auto flex flex-col items-center justify-center">
              {/* Ornate lace & beaded arch backdrop */}
              <GothicLaceArchFrame className="absolute inset-0 w-full h-full scale-[1.08] sm:scale-[1.18] opacity-95" />

              {/* Delicate fluttering embroidered moths perched above the headline */}
              <div
                aria-hidden="true"
                className="relative z-10 flex items-center justify-center gap-6 mb-3 opacity-90"
              >
                <EmbroideredMoth className="w-6 h-4 -rotate-12 animate-gentle-float" />
                <EmbroideredMoth className="w-8 h-5 animate-gentle-float" />
                <EmbroideredMoth className="w-6 h-4 rotate-12 animate-gentle-float" />
              </div>

              <h1 className="relative z-10 font-display text-[clamp(3.15rem,10.5vw,6rem)] leading-[0.96] text-[#f2e9df] tracking-wide drop-shadow-[0_6px_28px_rgba(8,6,10,0.96)]">
                Feliz Ano Novo
              </h1>

              <FiligreeCrestDivider className="relative z-10 mt-5 mb-6 max-w-[200px] sm:max-w-[220px]" />

              <div className="relative z-10">
                <button
                  type="button"
                  onClick={() => {
                    castleAudio.playChime(3);
                    setShowCustomizer(true);
                  }}
                  className="stitched-cta inline-flex items-center justify-center gap-2 min-h-[48px] px-8 bg-[#3d0c19]/92 border border-[#bfa0f0] text-[#f2e9df] text-base tracking-wide hover:bg-[#561224] active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap"
                >
                  <span>Entrar no castelo</span>
                  <ChevronRight className="w-4 h-4 shrink-0" />
                </button>
              </div>
            </div>
          </section>
        ) : !openedLetters.includes(activeRoomId) ? (
          /* Single no-scroll castle screen: room scenery + Daniel + Lyvia + opponent + challenge all visible at once */
          <CastleDuelArena
            room={activeRoom}
            challenge={DUEL_CHALLENGES[activeRoomId]}
            appearance={lyviaAppearance}
            alreadyWon={defeatedRooms.includes(activeRoomId)}
            canPrev={roomIndex > 0}
            canNext={roomIndex < CASTLE_ROOMS.length - 1}
            onPrevRoom={handlePrevRoom}
            onNextRoom={handleNextRoom}
            onOpenCustomizer={() => setShowCustomizer(true)}
            onWin={() => handleDuelWin(activeRoomId)}
            onViewLetter={() => handleOpenLetter(activeRoomId)}
          />
        ) : (
          /* UNLOCKED ROOM: Show the opened letter/card IMMEDIATELY at the top of the screen! */
          <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 md:px-8 pt-6 pb-24 md:pb-16 flex flex-col gap-6 sm:gap-8">
            {/* Unlocked embroidered letter / artistic room card FIRST so "Ver carta" reveals it instantly */}
            <div className="flex flex-col gap-6">
              {activeRoomId === 'letter' && <LetterRoom />}
              {activeRoomId === 'library' && <LibraryRoom />}
              {activeRoomId === 'chapel' && (
                <ChapelRoom
                  litPetals={litPetals}
                  onTogglePetal={handleTogglePetal}
                  onLightAll={handleLightAllPetals}
                  savedWishes={savedWishes}
                  onAddWish={handleAddWish}
                />
              )}
              {activeRoomId === 'balcony' && (
                <BalconyRoom
                  lanternCount={lanternCount}
                  onReleaseLanterns={handleReleaseLanterns}
                  onRestartTour={() => navigateToRoom('courtyard')}
                  onReplayIntro={() => {
                    navigateToRoom('courtyard');
                    setShowIntro(true);
                  }}
                />
              )}

              {/* Quick actions right under the revealed card */}
              <div className="flex flex-wrap items-center justify-center gap-3">
                {roomIndex > 0 && (
                  <button
                    type="button"
                    onClick={handlePrevRoom}
                    className="inline-flex items-center gap-2 min-h-[44px] px-4 text-sm text-[#dfd2c4] border border-[#3d0c19] bg-[#16101a] hover:bg-[#290710] hover:border-[#721931] transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4 shrink-0" />
                    <span>Sala anterior</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => handleReplayDuel(activeRoomId)}
                  className="min-h-[44px] px-4 text-xs text-[#cbbcaf] hover:text-[#dac9f8] border border-[#3d0c19] bg-[#0f0b12] transition-colors cursor-pointer"
                >
                  Rever desafio
                </button>

                {roomIndex < CASTLE_ROOMS.length - 1 && (
                  <button
                    type="button"
                    onClick={handleNextRoom}
                    className="inline-flex items-center gap-2 min-h-[44px] px-5 text-sm text-[#f2e9df] border border-[#bfa0f0] bg-[#3d0c19] hover:bg-[#561224] transition-colors cursor-pointer"
                  >
                    <span>Próxima sala</span>
                    <ChevronRight className="w-4 h-4 shrink-0" />
                  </button>
                )}
              </div>
            </div>

            {/* Live explorable pixel castle scene & Daniel's dialogue right below the opened card */}
            <div
              className="relative bg-[#0f0b12] border border-[#561224] shadow-[0_24px_64px_-24px_rgba(0,0,0,0.92)] overflow-hidden"
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
            >
              <div className="relative w-full aspect-[16/9] max-h-[420px]">
                <CastleCanvas
                  room={activeRoomId}
                  litPetals={litPetals}
                  lanternBurstKey={lanternBurstKey}
                  externalMoveDir={moveDir}
                  onSkyLanternLaunch={() => setLanternCount((c) => c + 1)}
                />

                <div className="pointer-events-none absolute top-3 left-3 bg-[#08060a]/78 border border-[#561224]/80 px-3 py-1.5 backdrop-blur-xs">
                  <span className="font-pixel text-[10px] sm:text-[11px] text-[#dac9f8] tracking-wide">
                    {activeRoom.index} · {activeRoom.label}
                  </span>
                </div>

                <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between pointer-events-none">
                  <button
                    type="button"
                    aria-label="Andar para a esquerda"
                    onPointerDown={() => setMoveDir(-1)}
                    onPointerUp={() => setMoveDir(0)}
                    onPointerLeave={() => setMoveDir(0)}
                    onPointerCancel={() => setMoveDir(0)}
                    className="pointer-events-auto w-11 h-11 flex items-center justify-center bg-[#08060a]/72 border border-[#721931] text-[#f2e9df] active:bg-[#3d0c19] active:border-[#bfa0f0] transition-colors cursor-pointer touch-none"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Andar para a direita"
                    onPointerDown={() => setMoveDir(1)}
                    onPointerUp={() => setMoveDir(0)}
                    onPointerLeave={() => setMoveDir(0)}
                    onPointerCancel={() => setMoveDir(0)}
                    className="pointer-events-auto w-11 h-11 flex items-center justify-center bg-[#08060a]/72 border border-[#721931] text-[#f2e9df] active:bg-[#3d0c19] active:border-[#bfa0f0] transition-colors cursor-pointer touch-none"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>

            <DanielDialogue
              room={activeRoom}
              lineIndex={lineIndex}
              onAdvanceLine={() => {
                setLineIndex((i) => i + 1);
                castleAudio.playChime(lineIndex + 1);
              }}
              onPrevRoom={handlePrevRoom}
              onNextRoom={handleNextRoom}
              canPrev={roomIndex > 0}
              canNext={roomIndex < CASTLE_ROOMS.length - 1}
            />
          </div>
        )}
      </main>

      {/* Compact mobile fixed bottom navigation bar (~60px tall, under 15% combined mobile sticky cap) */}
      <nav
        aria-label="Navegação do castelo"
        className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-[#08060a]/94 backdrop-blur-md border-t border-[#561224] pb-safe"
      >
        <div className="grid grid-cols-5 h-[56px]">
          {CASTLE_ROOMS.map((r) => {
            const Icon = ROOM_ICONS[r.id];
            const active = r.id === activeRoomId;
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => navigateToRoom(r.id)}
                aria-current={active ? 'page' : undefined}
                className={`flex flex-col items-center justify-center gap-0.5 min-h-[44px] transition-colors cursor-pointer ${
                  active
                    ? 'text-[#dac9f8] bg-[#290710]/70 border-t-2 border-[#bfa0f0]'
                    : 'text-[#cbbcaf] hover:text-[#f2e9df] border-t-2 border-transparent'
                }`}
              >
                <Icon className="w-[18px] h-[18px]" />
                <span className="text-[11px] leading-none font-medium tracking-tight truncate max-w-full px-1">
                  {r.shortLabel}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
