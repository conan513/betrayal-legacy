import React, { useState, useEffect } from 'react';
import { useGame } from '../context/GameContext';
import { rollBetrayalDice, DiceRollResult } from '../utils/dice';
import { soundManager } from '../utils/audio';
import omenCardBack from '../assets/images/omen_card_back_1791229445991.jpg';
import itemCardBack from '../assets/images/item_card_back_1791229437140.jpg';
import eventCardBack from '../assets/images/event_card_back_1791229427282.jpg';
import { 
  Skull, 
  Sparkles, 
  Shield, 
  Dices, 
  Award, 
  Check, 
  BookOpen, 
  CheckSquare, 
  Eye, 
  RotateCw,
  Tag,
  CheckCircle2,
  MapPin,
} from 'lucide-react';

export const CardModal: React.FC = () => {
  const {
    pendingCard,
    setPendingCard,
    activePlayer,
    resolveEventCard,
    makeHauntRoll,
    heirloomItem,
    tallyCard,
    openBleakJournalEntry,
    campaign,
    familiesHeirloomedThisChapter,
    activePlayerTile,
    applyTileSticker,
    setShowStickerModal,
  } = useGame();

  const [rollResult, setRollResult] = useState<DiceRollResult | null>(null);
  const [hasRolled, setHasRolled] = useState(false);
  const [selectedHeirloomFamily, setSelectedHeirloomFamily] = useState(false);
  const [stickerApplied, setStickerApplied] = useState(false);

  // Flip state: false = card back visible (face down); true = card front visible (face up)
  const [isFlipped, setIsFlipped] = useState(false);
  const [isRollingAnimation, setIsRollingAnimation] = useState(false);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    if (pendingCard) {
      // Always reset to face-down on arrival
      setIsFlipped(false);
      setRollResult(null);
      setHasRolled(false);
      setSelectedHeirloomFamily(false);
      setStickerApplied(false);
      setImgError(false);

      // If active player is AI, animate the flip after 700ms so humans can witness the card back and flip
      if (activePlayer.isAI) {
        const timer = setTimeout(() => {
          triggerFlip();
        }, 700);
        return () => clearTimeout(timer);
      }
    }
  }, [pendingCard?.id, activePlayer.isAI]);

  if (!pendingCard) return null;

  const currentTally = campaign.cardTallyMarks?.[pendingCard.id] || 0;
  const maxTally = pendingCard.maxTallyMarks || 0;

  // Find if this card is heirloomed to any family in campaign
  const heirloomFamilyKey = Object.values(campaign.families).find(f => f.heirlooms.includes(pendingCard.name))?.familyId || pendingCard.heirloomFamily;
  const heirloomFamilyData = heirloomFamilyKey ? campaign.families[heirloomFamilyKey] : null;

  const isOmen = pendingCard.type === 'omen';
  const isItem = pendingCard.type === 'item';
  const isEvent = pendingCard.type === 'event';

  // Authentic dedicated gothic card back assets
  const officialCardBackPath = isOmen 
    ? (imgError ? '/assets/images/omen_card_back_1791229445991.jpg' : omenCardBack)
    : isItem 
      ? (imgError ? '/assets/images/item_card_back_1791229437140.jpg' : itemCardBack)
      : (imgError ? '/assets/images/event_card_back_1791229427282.jpg' : eventCardBack);

  const glowBorderClass = isOmen 
    ? 'border-red-600/90 shadow-red-950/80 shadow-2xl' 
    : isItem 
      ? 'border-amber-500/90 shadow-amber-950/80 shadow-2xl' 
      : 'border-purple-600/90 shadow-purple-950/80 shadow-2xl';

  const triggerFlip = () => {
    if (isFlipped) return;
    soundManager.playCardFlip();
    setIsFlipped(true);
    setTimeout(() => {
      soundManager.playCardReveal(pendingCard.type);
    }, 280);
  };

  const handleApplySticker = () => {
    if (!activePlayerTile || !pendingCard.stickerAction) return;
    applyTileSticker(activePlayerTile.name, pendingCard.stickerAction.type);
    setStickerApplied(true);
    soundManager.playVictory();
  };

  const handleRollCheck = () => {
    if (!pendingCard.rollTrait) return;
    setIsRollingAnimation(true);
    soundManager.playDiceRoll();

    setTimeout(() => {
      const traitTrack = activePlayer.traits[pendingCard.rollTrait!];
      const diceCount = traitTrack?.values[traitTrack.currentIndex] || 3;
      const res = rollBetrayalDice(diceCount, pendingCard.rollTrait!);
      setRollResult(res);
      setHasRolled(true);
      setIsRollingAnimation(false);
      if (res.total >= (pendingCard.rollThresholds?.high.min || 4)) {
        soundManager.playVictory();
      } else if (res.total <= (pendingCard.rollThresholds?.low?.max || 1)) {
        soundManager.playThunder();
      }
    }, 600);
  };

  const handleCompleteEvent = () => {
    // If the card specifies a sticker action and it hasn't been applied yet, automatically apply it to current room!
    if (pendingCard.stickerAction && !stickerApplied && activePlayerTile) {
      applyTileSticker(activePlayerTile.name, pendingCard.stickerAction.type);
    }

    if (rollResult) {
      resolveEventCard(pendingCard, rollResult.total);
    } else {
      resolveEventCard(pendingCard, 0);
    }
    setRollResult(null);
    setHasRolled(false);
  };

  const handleCloseItemOrOmen = () => {
    if (pendingCard.type === 'omen') {
      setPendingCard(null);
      makeHauntRoll();
    } else {
      setPendingCard(null);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md p-3 sm:p-4 overflow-y-auto">
      <div className={`card-draw-enter bg-[#121110] border-2 ${
        isOmen ? 'border-red-600/90' : isItem ? 'border-amber-600/90' : 'border-purple-600/90'
      } rounded-3xl max-w-sm sm:max-w-md w-full p-5 sm:p-6 shadow-2xl text-zinc-100 flex flex-col items-center text-center relative overflow-hidden my-auto`}>
        
        {/* Ambient Top Glow */}
        <div 
          className={`absolute -top-20 inset-x-0 h-40 bg-gradient-to-b ${
            isOmen 
              ? 'from-red-600/30' 
              : isItem 
                ? 'from-amber-500/25' 
                : 'from-purple-600/30'
          } to-transparent pointer-events-none blur-2xl`} 
        />

        {/* Top Header Badge */}
        <div className="w-full flex items-center justify-between mb-3 z-10">
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-zinc-900/90 border border-zinc-700 text-[11px] font-mono font-bold uppercase tracking-wider">
            {isOmen && <Skull className="w-3.5 h-3.5 text-red-500 animate-pulse" />}
            {isItem && <Shield className="w-3.5 h-3.5 text-amber-400" />}
            {isEvent && <Sparkles className="w-3.5 h-3.5 text-purple-400 animate-spin" style={{ animationDuration: '6s' }} />}
            <span className={isOmen ? 'text-red-400' : isItem ? 'text-amber-400' : 'text-purple-400'}>
              {pendingCard.type === 'event' ? 'ESEMÉNY' : pendingCard.type === 'item' ? 'TÁRGY' : 'ÓMEN'} LAP HÚZVA
            </span>
          </div>

          <span className="text-[10px] font-mono text-zinc-400 bg-zinc-950/80 px-2 py-0.5 rounded border border-zinc-800">
            {activePlayer.name} {activePlayer.isAI ? '(AI Bot)' : ''}
          </span>
        </div>

        {/* === 3D CARD CONTAINER WITH ACCURATE CSS 3D ROTATION === */}
        <div 
          className="my-2 select-none group relative [perspective:1200px]"
          onClick={!isFlipped ? triggerFlip : undefined}
          title={!isFlipped ? 'Kattints a kártyára a megfordításához!' : ''}
        >
          <div 
            className="w-60 h-84 sm:w-64 sm:h-92 rounded-2xl relative shadow-2xl transition-transform duration-700 ease-out cursor-pointer [transform-style:preserve-3d]"
            style={{
              transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
            }}
          >
            {/* === 1. CARD BACK FACE (Authentic Gothic Tabletop Card Back) === */}
            <div 
              className={`absolute inset-0 w-full h-full rounded-2xl overflow-hidden shadow-2xl border-2 ${glowBorderClass} bg-zinc-950 group-hover:brightness-105 transition-all [backface-visibility:hidden] [-webkit-backface-visibility:hidden] [transform:rotateY(0deg)]`}
            >
              {/* Card Back Artwork */}
              <img
                src={officialCardBackPath}
                alt={`${pendingCard.type} Kártya Hátlap`}
                className="w-full h-full object-cover select-none"
                onError={() => setImgError(true)}
              />

              {/* Gold foil edge border inset */}
              <div className="absolute inset-1.5 rounded-xl border border-amber-500/30 pointer-events-none" />

              {/* Shimmer light sweep */}
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent shimmer-effect pointer-events-none" />

              {/* Atmospheric Gothic Deck Title Overlay */}
              <div className="absolute inset-x-0 top-3 flex flex-col items-center pointer-events-none">
                <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-amber-200/90 bg-black/75 px-3 py-0.5 rounded-full border border-amber-800/80 shadow-lg">
                  {isOmen ? '☠️ ÓMEN DECK' : isItem ? '🛡️ TÁRGY DECK' : '🔮 ESEMÉNY DECK'}
                </span>
              </div>

              {/* Bottom "Kattints a megfordításhoz" Badge */}
              <div className="absolute inset-x-0 bottom-3 flex justify-center pointer-events-none">
                <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/85 backdrop-blur-md border border-amber-500/70 text-amber-200 text-[11px] font-gothic font-bold shadow-xl group-hover:scale-105 transition-transform">
                  <RotateCw className="w-3.5 h-3.5 text-amber-400 group-hover:rotate-180 transition-transform duration-500" />
                  <span>Kattints a megfordításhoz</span>
                </div>
              </div>
            </div>

            {/* === 2. CARD FRONT FACE (Card Artwork, Sealed Family Crest) === */}
            <div 
              className={`absolute inset-0 w-full h-full rounded-2xl overflow-hidden shadow-2xl border-2 ${glowBorderClass} bg-zinc-950 flex flex-col [backface-visibility:hidden] [-webkit-backface-visibility:hidden] [transform:rotateY(180deg)]`}
            >
              <div className="relative w-full h-full overflow-hidden">
                <img
                  src={pendingCard.imagePath}
                  alt={pendingCard.name}
                  className="w-full h-full object-cover"
                />

                {/* Heirloom Family Seal */}
                {heirloomFamilyData && (
                  <div
                    className="absolute top-2 right-2 px-2 py-1 rounded-lg border shadow-xl flex items-center gap-1 backdrop-blur-md animate-pulse z-20"
                    style={{
                      backgroundColor: `${heirloomFamilyData.color}dd`,
                      borderColor: '#fbbf24',
                    }}
                    title={`Családi Ereklye: ${heirloomFamilyData.name}!`}
                  >
                    <Award className="w-3.5 h-3.5 text-amber-300" />
                    <span className="text-[9px] font-mono font-bold text-amber-100 uppercase">
                      {heirloomFamilyData.name.split(' ')[0]} Ereklye
                    </span>
                  </div>
                )}

                {/* Foil Border Glow */}
                <div className="absolute inset-0 border border-amber-500/20 pointer-events-none rounded-2xl" />
              </div>
            </div>

          </div>
        </div>

        {/* === CONTROLS & DETAILS === */}
        {!isFlipped ? (
          /* Before Flip: Tap to flip button */
          <div className="w-full mt-3 flex flex-col items-center gap-2">
            <button
              onClick={triggerFlip}
              className={`w-full py-3 px-4 font-gothic text-sm font-bold rounded-xl border flex items-center justify-center gap-2 transition-all shadow-xl active:scale-95 cursor-pointer ${
                isOmen
                  ? 'bg-gradient-to-r from-red-900 to-red-800 hover:from-red-800 hover:to-red-700 text-red-100 border-red-500'
                  : isItem
                    ? 'bg-gradient-to-r from-amber-800 to-amber-700 hover:from-amber-700 hover:to-amber-600 text-amber-100 border-amber-500'
                    : 'bg-gradient-to-r from-purple-900 to-purple-800 hover:from-purple-800 hover:to-purple-700 text-purple-100 border-purple-500'
              }`}
            >
              <Eye className="w-4 h-4" />
              <span>Lap Megfordítása & Felfedése</span>
            </button>
            <p className="text-[11px] text-zinc-400 italic">
              {isOmen 
                ? '⚠️ Figyelem: Ómen húzás esetén a Haunt Check dobás azonnal esedékes!' 
                : isItem 
                  ? '🛡️ Tárgy: Értékes felszerelés vagy ősi ereklye rejtőzik a sötétben.' 
                  : '✨ Esemény: Váratlan megpróbáltatás vagy örökség hatás vár a felfedezőre!'}
            </p>
          </div>
        ) : (
          /* After Flip: Full Details, Mechanics & Actions */
          <div className="w-full animate-in fade-in slide-in-from-bottom-2 duration-300">
            
            <h2 className="text-xl font-bold font-gothic text-amber-100 mt-2 mb-2">
              {pendingCard.name}
            </h2>

            {/* Flavor & Mechanics Card Body */}
            <div className="w-full bg-zinc-950/90 rounded-xl p-3.5 border border-zinc-800 my-2 text-left space-y-2 text-xs">
              <p className="text-zinc-300 italic border-l-2 border-amber-600/70 pl-2">
                "{pendingCard.flavor}"
              </p>

              <div className="pt-2 border-t border-zinc-800/80">
                <p className="text-amber-200 font-semibold">
                  {pendingCard.effect}
                </p>
              </div>

              {/* Tally Mark Boxes (Betrayal Legacy X-elős mezők) */}
              {maxTally > 0 && (
                <div className="bg-black/60 p-2.5 rounded-lg border border-amber-900/60 space-y-1.5 mt-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1">
                      <CheckSquare className="w-3.5 h-3.5 text-amber-500" />
                      Örökség Mezők (Tally Boxes):
                    </span>
                    <span className="text-[10px] font-mono text-zinc-400">
                      {currentTally} / {maxTally}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 py-1">
                    {Array.from({ length: maxTally }).map((_, idx) => (
                      <div
                        key={idx}
                        className={`w-6 h-6 rounded border flex items-center justify-center font-bold text-xs transition-all ${
                          idx < currentTally
                            ? 'bg-red-950 border-red-500 text-red-400 shadow'
                            : 'bg-zinc-900 border-zinc-700 text-zinc-600'
                        }`}
                      >
                        {idx < currentTally ? '❌' : ''}
                      </div>
                    ))}

                    <button
                      onClick={() => tallyCard(pendingCard.id)}
                      disabled={currentTally >= maxTally}
                      className="ml-auto px-2 py-1 bg-amber-900/80 hover:bg-amber-800 disabled:opacity-40 text-amber-200 text-[10px] font-gothic font-bold rounded border border-amber-700 transition-all flex items-center gap-1"
                    >
                      <span>X-elés [❌]</span>
                    </button>
                  </div>

                  {pendingCard.tallyActionDescription && (
                    <p className="text-[10px] text-zinc-400 italic">
                      {pendingCard.tallyActionDescription}
                    </p>
                  )}
                </div>
              )}

              {/* Bleak Journal Link */}
              {pendingCard.bleakJournalEntry && (
                <div className="pt-1">
                  <button
                    onClick={() => openBleakJournalEntry(pendingCard.bleakJournalEntry!)}
                    className="w-full py-1.5 px-2 bg-amber-950/80 hover:bg-amber-900 border border-amber-700/80 text-amber-300 font-gothic font-bold text-[11px] rounded-lg shadow flex items-center justify-center gap-1.5 transition-all"
                  >
                    <BookOpen className="w-3.5 h-3.5 text-amber-400" />
                    <span>📖 Olvasd el a Sivár Krónika #{pendingCard.bleakJournalEntry} bejegyzést!</span>
                  </button>
                </div>
              )}

              {pendingCard.heirloomBonus && (
                <div className="text-amber-400 text-[11px] bg-amber-950/40 border border-amber-900/60 p-2 rounded-lg flex items-start gap-1.5">
                  <Award className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
                  <div>
                    <strong>Családi Ereklye Bónusz:</strong> {pendingCard.heirloomBonus}
                  </div>
                </div>
              )}

              {/* Legacy Sticker Action Box (Összekapcsolt Matrica Felhelyezés az aktuális szobára) */}
              {pendingCard.stickerAction && (
                <div className="bg-amber-950/40 border border-amber-500/60 p-3 rounded-xl space-y-2 mt-2 shadow-inner">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                      <Tag className="w-4 h-4 text-amber-400" />
                      Örökség Matrica Esemény:
                    </span>
                    {stickerApplied && (
                      <span className="text-[10px] font-mono font-bold text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-600 flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Felragasztva!
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-zinc-300">
                    {pendingCard.stickerAction.description}
                  </p>

                  {activePlayerTile && (
                    <div className="text-[11px] text-amber-200/90 font-mono bg-black/50 px-2.5 py-1 rounded border border-amber-900/50 flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-amber-400" />
                      <span>Célpont szoba: <strong>{activePlayerTile.name}</strong> ({activePlayerTile.floor.toUpperCase()})</span>
                    </div>
                  )}

                  <div className="flex flex-col gap-1.5 pt-1">
                    <button
                      onClick={handleApplySticker}
                      disabled={stickerApplied}
                      className={`w-full py-2.5 px-3 rounded-xl font-gothic text-xs font-bold flex items-center justify-center gap-2 transition-all shadow-md cursor-pointer ${
                        stickerApplied
                          ? 'bg-emerald-950/60 border border-emerald-600/60 text-emerald-300 cursor-default'
                          : 'bg-gradient-to-r from-amber-700 via-amber-600 to-amber-700 hover:brightness-110 active:scale-95 text-amber-100 border border-amber-400 shadow-amber-900/50'
                      }`}
                    >
                      <Tag className="w-4 h-4" />
                      <span>
                        {stickerApplied
                          ? `✅ ${pendingCard.stickerAction.label} Felragasztva a szobára!`
                          : `🏷️ ${pendingCard.stickerAction.label} Felragasztása ide: ${activePlayerTile?.name || 'Jelenlegi Szoba'}`}
                      </span>
                    </button>

                    <button
                      onClick={() => setShowStickerModal(true)}
                      className="text-[10px] font-mono text-zinc-400 hover:text-amber-300 transition-colors flex items-center justify-center gap-1 py-0.5"
                    >
                      <span>Másik szobát vagy matricát szeretnél választani? Megnyitás a Matricáskönyvből ➔</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Non-Roll Event Notice (Nincs Kockadobás) */}
              {isEvent && !pendingCard.rollTrait && (
                <div className="mt-2.5 bg-purple-950/30 border border-purple-800/60 rounded-xl p-3 text-center space-y-1">
                  <div className="flex items-center justify-center gap-1.5 text-purple-300 font-mono text-[11px] font-bold uppercase tracking-wider">
                    <Sparkles className="w-3.5 h-3.5 text-purple-400" />
                    <span>Történeti & Matrica Hatás • Nincs Kockadobás</span>
                  </div>
                  <p className="text-xs text-zinc-300">
                    Ez az esemény közvetlenül érvényesül vagy azonnali örökség matricát biztosít. Nem kell kockával dobnod!
                  </p>
                </div>
              )}

              {/* Event Trait Check Section (Kockadobást igénylő próba, ha a kártya előírja) */}
              {isEvent && pendingCard.rollTrait && (
                <div className="mt-3 pt-2 border-t border-zinc-800">
                  {!hasRolled ? (
                    <div className="flex flex-col items-center gap-2">
                      <div className="flex items-center gap-1 text-[11px] font-mono text-amber-400 uppercase tracking-wider font-bold">
                        <Dices className="w-3.5 h-3.5" />
                        <span>Szükséges próbatétel:</span>
                      </div>
                      <p className="text-zinc-300 text-center text-xs">
                        A veszély elhárításához próba szükséges: <strong className="text-amber-300 uppercase">{pendingCard.rollTrait}</strong> ({
                          activePlayer.traits[pendingCard.rollTrait]?.values[
                            activePlayer.traits[pendingCard.rollTrait]?.currentIndex
                          ] || 3
                        } kockával)
                      </p>
                      <button
                        onClick={handleRollCheck}
                        disabled={isRollingAnimation}
                        className="w-full py-2.5 bg-gradient-to-r from-purple-900 to-indigo-900 hover:from-purple-800 hover:to-indigo-800 active:scale-95 text-purple-100 font-gothic font-bold text-xs rounded-xl border border-purple-500 flex items-center justify-center gap-2 transition-all shadow-lg cursor-pointer"
                      >
                        <Dices className={`w-4 h-4 ${isRollingAnimation ? 'animate-spin' : ''}`} />
                        <span>{isRollingAnimation ? 'Kockák Gurulnak...' : `Dobás: ${pendingCard.rollTrait.toUpperCase()} Próba`}</span>
                      </button>
                    </div>
                  ) : rollResult ? (
                    <div className="bg-zinc-900 border border-purple-700/80 rounded-xl p-3 text-center space-y-1.5 shadow-inner">
                      <div className="flex items-center justify-center gap-2">
                        <span className="text-zinc-400 text-xs">Kockadobás Eredménye:</span>
                        <span className="font-mono text-base font-bold text-amber-300 px-2 py-0.5 rounded bg-black/60 border border-amber-500/40">
                          [{rollResult.individualDice.join(' + ')}] = {rollResult.total}
                        </span>
                      </div>
                      <p className="text-xs text-zinc-200 font-medium">
                        {rollResult.total >= (pendingCard.rollThresholds?.high.min || 4) ? (
                          <span className="text-emerald-400 font-bold flex items-center justify-center gap-1">
                            <Check className="w-4 h-4" />
                            Sikeres próba: {pendingCard.rollThresholds?.high.effect}
                          </span>
                        ) : rollResult.total >= (pendingCard.rollThresholds?.mid?.min || 2) ? (
                          <span className="text-amber-300">
                            Részleges siker: {pendingCard.rollThresholds?.mid?.effect}
                          </span>
                        ) : (
                          <span className="text-red-400 font-bold flex items-center justify-center gap-1">
                            <Skull className="w-4 h-4" />
                            Kudarc: {pendingCard.rollThresholds?.low?.effect}
                          </span>
                        )}
                      </p>
                    </div>
                  ) : null}
                </div>
              )}
            </div>

            {/* Modal Bottom Action Controls */}
            <div className="w-full flex items-center gap-2 mt-2">
              {isEvent ? (
                <button
                  onClick={handleCompleteEvent}
                  className="w-full py-2.5 px-4 font-gothic text-xs font-bold rounded-xl border flex items-center justify-center gap-2 transition-all shadow-lg bg-gradient-to-r from-amber-800 to-amber-700 hover:from-amber-700 hover:to-amber-600 active:scale-95 text-amber-100 border-amber-500 cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                  <span>Esemény Megoldása & Folytatás</span>
                </button>
              ) : isItem ? (
                <div className="w-full flex flex-col gap-2">
                  <button
                    onClick={handleCloseItemOrOmen}
                    className="w-full py-2.5 px-4 bg-gradient-to-r from-amber-800 to-amber-700 hover:from-amber-700 hover:to-amber-600 active:scale-95 text-amber-100 font-gothic text-xs font-bold rounded-xl border border-amber-500 flex items-center justify-center gap-2 transition-all shadow-lg cursor-pointer"
                  >
                    <Check className="w-4 h-4" />
                    Elrakás az Eszköztárba (Inventory)
                  </button>

                  <button
                    onClick={() => {
                      heirloomItem(pendingCard.id, activePlayer.familyId);
                      setSelectedHeirloomFamily(true);
                    }}
                    disabled={selectedHeirloomFamily || !!heirloomFamilyData || familiesHeirloomedThisChapter[activePlayer.familyId]}
                    className={`w-full py-1.5 px-3 font-gothic text-[11px] rounded-lg border flex items-center justify-center gap-1.5 transition-all ${
                      selectedHeirloomFamily || heirloomFamilyData
                        ? 'bg-zinc-900 border-zinc-800 text-zinc-500 cursor-not-allowed'
                        : familiesHeirloomedThisChapter[activePlayer.familyId]
                        ? 'bg-zinc-900 border-zinc-800 text-zinc-500 cursor-not-allowed'
                        : 'bg-zinc-800 hover:bg-zinc-700 text-amber-300 border-amber-800/60 cursor-pointer'
                    }`}
                  >
                    <Award className="w-3.5 h-3.5 text-amber-400" />
                    {selectedHeirloomFamily || heirloomFamilyData
                      ? `Heirloomed (${heirloomFamilyData?.name || activePlayer.familyName})`
                      : familiesHeirloomedThisChapter[activePlayer.familyId]
                      ? 'Fejezeti Ereklye Keret Betelt (1/1)'
                      : `Heirloom to ${activePlayer.familyName} (1/Fejezet)`}
                  </button>
                </div>
              ) : (
                <button
                  onClick={handleCloseItemOrOmen}
                  className="w-full py-3 px-4 bg-gradient-to-r from-red-950 via-red-900 to-red-800 hover:from-red-900 hover:to-red-700 active:scale-95 text-red-100 font-gothic text-xs font-bold rounded-xl border border-red-500 flex items-center justify-center gap-2 transition-all shadow-xl animate-pulse cursor-pointer"
                >
                  <Skull className="w-4 h-4 text-red-400" />
                  Ómen Elfogadása & Kísértet Dobás (Haunt Roll)
                </button>
              )}
            </div>

          </div>
        )}

      </div>
    </div>
  );
};
