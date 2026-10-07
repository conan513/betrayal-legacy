import React, { useState } from 'react';
import { useGame } from '../context/GameContext';
import {
  Compass,
  Footprints,
  Skull,
  HelpCircle,
  ChevronDown,
  ChevronUp,
  Sparkles,
  Shield,
  DoorOpen,
  ArrowRight,
  BookOpen,
  Swords,
  Droplets,
  Flame,
  CheckCircle2,
  ArrowRightLeft,
} from 'lucide-react';

export const StoryGuideHUD: React.FC = () => {
  const {
    chapter,
    activePlayer,
    moveRemaining,
    omenCount,
    hauntActive,
    hauntData,
    traitorId,
    players,
    playerPositions,
    monsters,
    activePlayerTile,
    hauntProgress,
    fetchWaterBucket,
    douseRitualBrazier,
    escapeManor,
    performBloodSacrifice,
    triggerCombatModal,
    executeRoomSpecialAction,
    useSecretPassage,
    communeWithGhost,
    restAtPlankBarricade,
    communeWithBloodSigil,
    setShowSetupWizard,
    setShowHauntModal,
    setShowBleakJournal,
    setShowTradeModal,
  } = useGame();

  const [isCollapsed, setIsCollapsed] = useState(false);

  const traitorPlayer = players.find(p => p.id === traitorId);

  // Check interactive room conditions
  const isWaterRoom = activePlayerTile?.name === 'Creek' || activePlayerTile?.name === 'Pond' || activePlayerTile?.name === 'Kitchen';
  const isHearth = activePlayerTile?.name === 'Hearth';
  const isFrontSteps = activePlayerTile?.name.includes('Front Steps') || activePlayerTile?.floor === 'outside';

  // Check if companions are in same room for item trading
  const activePos = playerPositions[activePlayer?.id];
  const hasCompanionsInRoom = activePlayer && players.some(
    p => p.id !== activePlayer.id &&
         !p.isDead &&
         playerPositions[p.id]?.x === activePos?.x &&
         playerPositions[p.id]?.y === activePos?.y &&
         playerPositions[p.id]?.floor === activePos?.floor
  );

  // Check if opponents or monsters are in same room
  const hasOpponentsInRoom = (activePlayerTile && (
    monsters.some(m => m.x === activePlayerTile.x && m.y === activePlayerTile.y && m.floor === activePlayerTile.floor) ||
    players.some(p => p.id !== activePlayer.id && !p.isDead && (hauntActive ? (activePlayer.isTraitor ? !p.isTraitor : p.isTraitor) : false))
  ));

  // Check if player is on their own Family Crest Domain tile
  const isFamilyCrestDomain = activePlayerTile?.crestToken === activePlayer?.familyId;

  // Contextual tip based on current tile & remaining moves
  let contextualTip = '';
  if (activePlayer.isAI) {
    if (hauntActive) {
      if (!activePlayer.isTraitor) {
        const hasWater = activePlayer.inventory.some(i => i.name.toLowerCase().includes('water'));
        const brazierExtinguished = hauntProgress.brazierExtinguished || hauntProgress.brazierDousedCount >= 1;
        if (brazierExtinguished) {
          contextualTip = `🤖 [${activePlayer.name} Bot]: A parázs kialudt! Sietve menekülök az Előlépcső (Front Steps) felé az őszi ködbe!`;
        } else if (hasWater) {
          contextualTip = `🤖 [${activePlayer.name} Bot]: Van nálam forrásvíz! A Hearth felé rohanok eloltani az unholy parazsat!`;
        } else {
          contextualTip = `🤖 [${activePlayer.name} Bot]: Vízforrást (Kitchen/Creek) keresek a parázstartó kioltásához!`;
        }
      } else {
        contextualTip = `🤖 [${activePlayer.name} Bot (Áruló)]: A telepesekre vadászom a Vérhold alatt, hogy bevégezzem a rituálét!`;
      }
    } else {
      contextualTip = `🤖 [${activePlayer.name} Bot]: Feltáratlan ajtókat keresek a kastély felderítéséhez...`;
    }
  } else if (moveRemaining <= 0) {
    contextualTip = 'Elfogyott a lépésszámod! Kattints az "End Turn" gombra a kör átadásához.';
  } else if (hasOpponentsInRoom) {
    contextualTip = 'Ellenfél van a szobádban! Kattints a Harc (Combat) gombra a támadáshoz.';
  } else if (hauntActive && isHearth && !activePlayer.isTraitor && !hauntProgress.brazierExtinguished) {
    contextualTip = 'A Ház parázstartójánál állsz! Kattints a "Parázs Kioltása" gombra a rituálé megfékezéséhez.';
  } else if (hauntActive && isFrontSteps && hauntProgress.brazierExtinguished && !activePlayer.isTraitor) {
    contextualTip = 'A kapunál állsz! Kattints a "Menekülés a Birtokról" gombra a győzelemhez!';
  } else if (hauntActive && isWaterRoom && !activePlayer.isTraitor && !activePlayer.inventory.some(i => i.name.includes('Water'))) {
    contextualTip = 'Vízforrásnál vagy! Meríts egy vödör vizet a rituális tűz kioltásához.';
  } else if (activePlayerTile?.name === 'Grand Staircase') {
    contextualTip = 'A Nagy Lépcsőnél állsz! Kattints a lépcsőgombra az Emeletre (Upper Landing) lépéshez (1 mozgás).';
  } else if (activePlayerTile?.name === 'Upper Landing') {
    contextualTip = 'Az Emeleti Pihenőnél állsz! A lépcsőgombbal visszamehetsz a Földszintre (1 mozgás).';
  } else if (activePlayerTile?.name === 'Entrance Hall') {
    contextualTip = 'A Bejáratnál állsz! A zöld gombbal kiléphetsz a Kertbe / Előlépcsőre (Front Steps).';
  } else if (activePlayerTile?.name.includes('Front Steps')) {
    contextualTip = 'Az Előlépcsőnél / Kertben állsz! A kastély kapuján át visszaléphetsz az Entrance Hall-ba.';
  } else {
    contextualTip = 'Kattints egy szomszédos zöld lábnyomra a mozgáshoz, vagy a sárga feltáratlan ajtóra új szoba felfedezéséhez.';
  }

  return (
    <div className="bg-[#15100c] border-b border-[#382b20] px-4 py-1.5 text-[#e6dbcf] select-none shadow-md backdrop-blur-sm transition-all z-20">
      <div className="flex flex-col md:flex-row items-center justify-between gap-2 max-w-full">
        
        {/* Left: Era and Current Phase / Objective */}
        <div className="flex items-center gap-3 w-full md:w-auto justify-between md:justify-start">
          <div className="flex items-center gap-2">
            <span
              className={`w-2.5 h-2.5 rounded-full ${
                hauntActive ? 'bg-red-500 animate-ping' : 'bg-amber-400 animate-pulse'
              }`}
            />
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono uppercase tracking-widest text-amber-500 font-bold">
                  {hauntActive ? '🔥 KÍSÉRTÉS AKTÍV' : '🧭 FELFEDEZÉSI FÁZIS'}
                </span>
                <span className="text-[10px] text-zinc-500 font-mono">
                  {chapter.year} • {chapter.title}
                </span>
              </div>

              {!isCollapsed && (
                <div className="text-xs text-zinc-200 font-medium">
                  {hauntActive && hauntData ? (
                    <span className="text-red-300 font-bold">
                      Cél: {activePlayer.isTraitor ? hauntData.traitorGoal : hauntData.survivorGoal}
                    </span>
                  ) : (
                    <span>
                      Cél: Fedezzétek fel a birtokot, szerezzetek tárgyakat! Az első Ómen aktiválja a Kísértést.
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Quick collapse for mobile */}
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="md:hidden p-1 text-zinc-400 hover:text-zinc-200"
          >
            {isCollapsed ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
          </button>
        </div>

        {/* Center / Right: Dynamic Turn Helper, Haunt Trackers & Actions */}
        {!isCollapsed && (
          <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto justify-between md:justify-end text-xs">
            {/* Live Haunt Tracker Badges during Haunt */}
            {hauntActive && (
              <div className="flex items-center gap-1.5 font-mono text-[10px]">
                <div className={`px-2 py-0.5 rounded border flex items-center gap-1 ${
                  hauntProgress.brazierExtinguished
                    ? 'bg-emerald-950/80 border-emerald-600 text-emerald-300 font-bold'
                    : 'bg-zinc-900 border-zinc-700 text-zinc-300'
                }`}>
                  <Flame className="w-3 h-3 text-amber-500" />
                  <span>Parázs: {hauntProgress.brazierExtinguished ? 'KIOLTVA ✓' : `${hauntProgress.brazierDousedCount}/2`}</span>
                </div>

                <div className="px-2 py-0.5 rounded bg-zinc-900 border border-zinc-700 text-zinc-300 flex items-center gap-1">
                  <Footprints className="w-3 h-3 text-cyan-400" />
                  <span>Menekült: {hauntProgress.survivorsEscaped.length}</span>
                </div>
              </div>
            )}

            {/* Active Player Contextual Hint */}
            <div className="flex items-center gap-2 bg-zinc-900/80 px-2.5 py-1 rounded-lg border border-zinc-800 text-[11px] text-zinc-300">
              <span className="font-bold text-amber-400">{activePlayer.name}:</span>
              <span className="text-zinc-400 max-w-xs sm:max-w-md truncate">
                {contextualTip}
              </span>
            </div>

            {/* Interactive Contextual Action Buttons */}
            <div className="flex items-center gap-1.5">
              {/* Combat Trigger Button */}
              {hasOpponentsInRoom && (
                <button
                  onClick={triggerCombatModal}
                  className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-red-900/90 hover:bg-red-800 border border-red-500 text-red-100 text-[11px] font-gothic font-bold transition-all shadow animate-bounce"
                  title="Harc kezdeményezése a szobában lévő ellenféllel"
                >
                  <Swords className="w-3.5 h-3.5" />
                  <span>Harc! (Combat)</span>
                </button>
              )}

              {/* Trade Action with Companion in same room */}
              {hasCompanionsInRoom && (
                <button
                  onClick={() => setShowTradeModal(true)}
                  className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-950/90 hover:bg-amber-900 border border-amber-600 text-amber-200 text-[11px] font-gothic font-bold transition-all shadow animate-pulse"
                  title="Tárgy átadása vagy cseréje a szobában lévő társaddal"
                >
                  <ArrowRightLeft className="w-3.5 h-3.5 text-amber-400" />
                  <span>Tárgycsere (Trade)</span>
                </button>
              )}

              {/* Water Fetch Action */}
              {hauntActive && isWaterRoom && !activePlayer.isTraitor && (
                <button
                  onClick={fetchWaterBucket}
                  className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-cyan-900/90 hover:bg-cyan-800 border border-cyan-500 text-cyan-100 text-[11px] font-gothic font-bold transition-all shadow"
                  title="Víz merítése a rituális tűz kioltásához"
                >
                  <Droplets className="w-3.5 h-3.5" />
                  <span>Víz Merítése</span>
                </button>
              )}

              {/* Douse Brazier Action */}
              {hauntActive && isHearth && !activePlayer.isTraitor && !hauntProgress.brazierExtinguished && (
                <button
                  onClick={douseRitualBrazier}
                  className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-800 hover:bg-amber-700 border border-amber-400 text-amber-100 text-[11px] font-gothic font-bold transition-all shadow animate-pulse"
                  title="A rituális parázstartó kioltása vízzel vagy Might 4+ dobással"
                >
                  <Flame className="w-3.5 h-3.5 text-amber-300" />
                  <span>Parázs Kioltása!</span>
                </button>
              )}

              {/* Escape Manor Action */}
              {hauntActive && isFrontSteps && hauntProgress.brazierExtinguished && !activePlayer.isTraitor && (
                <button
                  onClick={escapeManor}
                  className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-800 hover:bg-emerald-700 border border-emerald-400 text-emerald-100 text-[11px] font-gothic font-bold transition-all shadow animate-bounce"
                  title="Menekülés az erdőbe a túlélésért"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300" />
                  <span>Menekülés! (Escape)</span>
                </button>
              )}

              {/* Traitor Blood Sacrifice Action */}
              {hauntActive && (isHearth || activePlayerTile?.name === 'Graveyard') && activePlayer.isTraitor && (
                <button
                  onClick={performBloodSacrifice}
                  className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-red-950 hover:bg-red-900 border border-red-600 text-red-200 text-[11px] font-gothic font-bold transition-all shadow animate-pulse"
                  title="Véráldozat bemutatása a sötét oltáron"
                >
                  <Skull className="w-3.5 h-3.5 text-red-500" />
                  <span>Véráldozat</span>
                </button>
              )}

              {/* Family Crest Domain Active Sanctuary Indicator */}
              {isFamilyCrestDomain && (
                <div
                  className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-950/90 border border-emerald-500 text-emerald-200 text-[11px] font-gothic font-bold shadow"
                  title="A családod által birtokba vett szoba: Bátorság és védelem a házban!"
                >
                  <Shield className="w-3.5 h-3.5 text-emerald-400" />
                  <span>🛡️ Családi Menedék</span>
                </div>
              )}

              {/* Room Unique Action Trigger in StoryGuideHUD */}
              {activePlayerTile?.specialRule && (
                <button
                  onClick={() => executeRoomSpecialAction()}
                  className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-900/90 hover:bg-amber-800 border border-amber-500 text-amber-100 text-[11px] font-gothic font-bold transition-all shadow animate-pulse"
                  title={activePlayerTile.specialRule}
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                  <span>
                    {activePlayerTile.name === 'Hearth' ? '🔥 Melegedés (+1 Erő)' :
                     activePlayerTile.name === 'Library' ? '📖 Kutatás (Tudás próba)' :
                     activePlayerTile.name === 'Graveyard' ? '⚰️ Sírásás (Elme próba)' :
                     activePlayerTile.name === 'Vault' ? '🏦 Zár feltörése' :
                     activePlayerTile.name === 'Gallery' ? '🎭 Leugrás a Bálterembe' :
                     activePlayerTile.name === 'Mystic Elevator' ? '⚙️ Lift Aktiválása' : 'Szoba Akció'}
                  </span>
                </button>
              )}

              {/* Secret Passage Shortcut in StoryGuideHUD */}
              {activePlayerTile?.passageToken && (
                <button
                  onClick={() => useSecretPassage()}
                  className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-yellow-950/90 hover:bg-yellow-900 border border-yellow-500 text-yellow-200 text-[11px] font-gothic font-bold transition-all shadow"
                  title="Átlépés a rejtett csapóajtón a kastély másik felébe!"
                >
                  <span>🚪 Titkos Átjáró</span>
                </button>
              )}

              {/* Ghost Commune Shortcut in StoryGuideHUD */}
              {activePlayerTile?.ghostToken && (
                <button
                  onClick={() => communeWithGhost()}
                  className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-cyan-950/90 hover:bg-cyan-900 border border-cyan-400 text-cyan-200 text-[11px] font-gothic font-bold transition-all shadow"
                  title="Szellemidézés és ősök meghallgatása"
                >
                  <span>👻 Szellem Idézése</span>
                </button>
              )}

              {/* Plank Barricade Shortcut in StoryGuideHUD */}
              {activePlayerTile?.plankToken && !activePlayerTile?.specialRule && (
                <button
                  onClick={() => restAtPlankBarricade()}
                  className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-900/90 hover:bg-amber-800 border border-amber-600 text-amber-200 text-[11px] font-gothic font-bold transition-all shadow"
                  title="Pihenés a deszkázott barikád védelmében (+1 Erő)"
                >
                  <span>🪵 Menedék (+1 Erő)</span>
                </button>
              )}

              {/* Blood Sigil Shortcut in StoryGuideHUD */}
              {activePlayerTile?.bloodSigilToken && !activePlayerTile?.specialRule && (
                <button
                  onClick={() => communeWithBloodSigil()}
                  className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-red-950/90 hover:bg-red-900 border border-red-500 text-red-200 text-[11px] font-gothic font-bold transition-all shadow animate-pulse"
                  title="Vér Rúna sötét hatalmának érintése"
                >
                  <span>🩸 Vér Rúna</span>
                </button>
              )}

              {/* Story & Setup Button */}
              <button
                onClick={() => setShowSetupWizard(true)}
                className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-950/80 hover:bg-amber-900 border border-amber-700/80 text-amber-300 text-[11px] font-gothic transition-colors shadow"
                title="Történet & Családválasztás Varázsló megnyitása"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Story & Setup</span>
              </button>

              {hauntActive && (
                <button
                  onClick={() => setShowHauntModal(true)}
                  className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-red-950/80 hover:bg-red-900 border border-red-700 text-red-300 text-[11px] font-gothic transition-colors shadow"
                  title="Kísértés célok és szabályok"
                >
                  <Skull className="w-3.5 h-3.5" />
                  <span>Kísértés Info</span>
                </button>
              )}
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
