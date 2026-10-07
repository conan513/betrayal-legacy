import React, { useState } from 'react';
import { useGame } from '../context/GameContext';
import { Floor } from '../types/game';
import {
  Skull,
  Boxes,
  Tag,
  Award,
  HelpCircle,
  Volume2,
  VolumeX,
  BookOpen,
  Lock,
  Dice5,
  Play,
  Pause,
  Sliders,
  Save,
  Menu,
  Sparkles,
} from 'lucide-react';
import { soundManager } from '../utils/audio';

export const Header: React.FC = () => {
  const {
    chapter,
    currentFloor,
    setCurrentFloor,
    activePlayer,
    moveRemaining,
    omenCount,
    hauntActive,
    tiles,
    setShowDiceModal,
    setShowBleakJournal,
    setShowHauntModal,
    setShowRulesModal,
    setShowCampaignHub,
    setShowDeckInspector,
    setShowStickerModal,
    setShowSetupWizard,
    setShowMainMenu,
    setShowNewGameModal,
    setShowSettingsModal,
    setShowSaveLoadModal,
    endTurn,
    makeHauntRoll,
    isBasementUnlocked,
    activePlayerPosition,
  } = useGame();

  const [isMuted, setIsMuted] = useState(soundManager.getMuted());

  const handleToggleSound = () => {
    const muted = soundManager.toggleMute();
    setIsMuted(muted);
  };

  const floors: { id: Floor; label: string; icon: string }[] = [
    { id: 'ground', label: 'Földszint', icon: '🏰' },
    { id: 'upper', label: 'Emelet', icon: '🪜' },
    { id: 'basement', label: 'Pince', icon: '🕳️' },
    { id: 'outside', label: 'Birtok / Erdő', icon: '🌲' },
  ];

  return (
    <header className="bg-[#120e0b] border-b border-[#3a2d24] text-[#e8ded1] px-4 py-2 shadow-xl z-40 select-none">
      <div className="flex items-center justify-between gap-4 max-w-full">
        
        {/* Left: Branding & Chapter & Omen */}
        <div className="flex items-center gap-3">
          {/* Main Menu Button */}
          <button
            onClick={() => setShowMainMenu(true)}
            className="p-1.5 rounded-xl bg-[#1f1610] hover:bg-[#2b2017] border border-[#4a392b] text-amber-300 hover:text-amber-100 shadow transition-all flex items-center gap-1.5 text-xs font-gothic font-bold cursor-pointer"
            title="PC Főmenü Megnyitása (ESC)"
          >
            <Menu className="w-4 h-4" />
            <span className="hidden sm:inline">Menü</span>
          </button>

          {/* New Game Button */}
          <button
            onClick={() => setShowNewGameModal(true)}
            className="p-1.5 rounded-xl bg-amber-950/70 hover:bg-amber-900 border border-amber-600/70 text-amber-300 hover:text-amber-100 shadow transition-all flex items-center gap-1.5 text-xs font-gothic font-bold cursor-pointer"
            title="Új Játék indítása vagy lapok/kastély alaphelyzetbe állítása"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span className="hidden sm:inline">Új Játék</span>
          </button>

          <div className="flex items-center gap-2">
            <span className="text-xl">🏚️</span>
            <div>
              <div className="flex items-center gap-1.5 leading-none">
                <span className="text-xs uppercase tracking-wider text-amber-500 font-gothic font-bold">
                  Betrayal Legacy
                </span>
                <span className="text-[10px] text-amber-400/80 font-mono">
                  • {chapter.year}
                </span>
              </div>
              <h1 className="text-xs font-serif text-[#f2e7da] truncate max-w-[180px] sm:max-w-xs mt-0.5">
                {chapter.title}
              </h1>
            </div>
          </div>

          {/* Omen Roll Badge / Prologue Discovery Badge */}
          <button
            onClick={makeHauntRoll}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-mono font-bold transition-all ${
              hauntActive
                ? 'bg-red-950/90 border-red-700 text-red-200 animate-pulse'
                : chapter.id === 0
                  ? 'bg-amber-950/60 border-amber-800 text-amber-300 hover:bg-amber-900/60'
                  : omenCount > 0
                    ? 'bg-[#291c13] border-amber-800 text-amber-300 hover:bg-[#38261a]'
                    : 'bg-[#1b1511] border-[#382b20] text-[#8c7864]'
            }`}
            title={
              chapter.id === 0
                ? hauntActive
                  ? 'A Vérhold Kísértés aktív!'
                  : 'Prológus (1666): Nincs Ómen pakli! A Kísértés a 10. szoba felépítésekor vagy a Krónikával tör ki.'
                : 'Kattints a Kísértés próbához (Haunt Roll)!'
            }
          >
            <Skull className={`w-3.5 h-3.5 ${hauntActive ? 'text-red-400' : 'text-amber-500'}`} />
            {chapter.id === 0 ? (
              hauntActive ? (
                <span>Vérhold Kísértés!</span>
              ) : (
                <span>Szobák: {tiles.length}/10</span>
              )
            ) : (
              <span>Ómen: {omenCount}</span>
            )}
            {hauntActive && (
              <span className="text-[9px] bg-red-700 text-white px-1 rounded uppercase">Kísértés!</span>
            )}
          </button>
        </div>

        {/* Center: Clean Floor Switcher */}
        <div className="hidden md:flex items-center bg-[#19130f] border border-[#33261c] rounded-xl p-0.5 gap-1">
          {floors.map(f => {
            const isFloorLocked = f.id === 'basement' && !isBasementUnlocked;
            const isActive = currentFloor === f.id;
            const hasActivePlayer = activePlayerPosition?.floor === f.id;

            return (
              <button
                key={f.id}
                disabled={isFloorLocked}
                onClick={() => {
                  if (isFloorLocked) return;
                  setCurrentFloor(f.id);
                  soundManager.playCardFlip();
                }}
                className={`flex items-center gap-1.5 px-3 py-1 text-xs rounded-lg font-gothic transition-all ${
                  isFloorLocked
                    ? 'opacity-30 text-[#6b5847] cursor-not-allowed'
                    : isActive
                      ? 'bg-amber-900/90 text-amber-100 font-bold border border-amber-700 shadow-sm'
                      : 'text-[#a89782] hover:text-[#f4ebe1] hover:bg-[#261d16]'
                }`}
                title={isFloorLocked ? 'Pince lezárva (1. Fejezetben nyílik)' : f.label}
              >
                <span>{isFloorLocked ? <Lock className="w-3 h-3 text-[#7a6452]" /> : f.icon}</span>
                <span>{f.label}</span>
                {hasActivePlayer && (
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse ml-0.5" />
                )}
              </button>
            );
          })}
        </div>

        {/* Right: Active Player Move & Primary Tools */}
        <div className="flex items-center gap-2">
          {/* Active Player Turn Status */}
          <div className="flex items-center gap-2 bg-[#1b1511] border border-[#382b20] px-2.5 py-1 rounded-xl">
            <div
              className="w-3.5 h-3.5 rounded-full border border-white/50"
              style={{ backgroundColor: activePlayer.familyColor }}
            />
            <div className="text-left text-xs">
              <span className="font-gothic font-bold text-amber-200 block leading-tight">
                {activePlayer.name}
              </span>
              <span className="text-[10px] text-emerald-400 font-mono font-bold leading-none">
                {moveRemaining} lépés maradt
              </span>
            </div>
          </div>

          {/* End Turn Button */}
          <button
            onClick={endTurn}
            className="py-1 px-3 bg-gradient-to-r from-amber-800 to-amber-700 hover:from-amber-700 hover:to-amber-600 active:scale-95 text-amber-100 text-xs font-gothic font-bold rounded-xl border border-amber-600 shadow transition-all"
          >
            Kör Vége
          </button>

          {/* Icon Actions */}
          <div className="flex items-center gap-1 border-l border-[#33261c] pl-2">
            <button
              onClick={() => setShowDiceModal(true)}
              className="p-1.5 rounded-lg bg-[#19130f] hover:bg-[#261d16] border border-[#382b20] text-amber-400 hover:text-amber-300 transition-colors"
              title="Kockadobó Tálca"
            >
              <Dice5 className="w-4 h-4" />
            </button>

            <button
              onClick={() => setShowBleakJournal(true)}
              className="p-1.5 rounded-lg bg-[#19130f] hover:bg-[#261d16] border border-[#382b20] text-[#c4b39b] hover:text-amber-300 transition-colors"
              title="Bleak Journal (Sivár Krónika)"
            >
              <BookOpen className="w-4 h-4" />
            </button>

            {hauntActive && (
              <button
                onClick={() => setShowHauntModal(true)}
                className="p-1.5 rounded-lg bg-red-950 border border-red-700 text-red-300 animate-pulse transition-colors"
                title="Kísértés Könyvek (Túlélők & Áruló)"
              >
                <Skull className="w-4 h-4" />
              </button>
            )}

            <button
              onClick={() => {
                setShowDeckInspector(true);
                soundManager.playCardFlip();
              }}
              className="px-2.5 py-1 rounded-lg bg-gradient-to-r from-[#241a13] to-[#1c140f] hover:from-[#33241b] hover:to-[#261b14] border border-[#4a392b] hover:border-amber-500 text-amber-200 hover:text-amber-100 flex items-center gap-1.5 text-xs font-gothic font-bold transition-all shadow-sm cursor-pointer"
              title="Kártyapaklik, Szobák & Kikerült Lapok Megtekintése (Deck Viewer)"
            >
              <Boxes className="w-3.5 h-3.5 text-amber-400" />
              <span className="hidden sm:inline">Paklik & Szobák</span>
            </button>

            <button
              onClick={() => setShowStickerModal(true)}
              className="p-1.5 rounded-lg bg-[#19130f] hover:bg-[#261d16] border border-[#382b20] text-amber-400 hover:text-amber-300 transition-colors"
              title="Örökség Matricák (Sticker Book)"
            >
              <Tag className="w-4 h-4" />
            </button>

            <button
              onClick={() => setShowCampaignHub(true)}
              className="p-1.5 rounded-lg bg-[#19130f] hover:bg-[#261d16] border border-[#382b20] text-[#c4b39b] hover:text-amber-300 transition-colors"
              title="Kampány Központ & Kripta"
            >
              <Award className="w-4 h-4" />
            </button>

            <button
              onClick={() => setShowRulesModal(true)}
              className="p-1.5 rounded-lg bg-[#19130f] hover:bg-[#261d16] border border-[#382b20] text-[#c4b39b] hover:text-amber-300 transition-colors"
              title="Szabálykönyv"
            >
              <HelpCircle className="w-4 h-4" />
            </button>

            <button
              onClick={() => setShowSaveLoadModal(true)}
              className="p-1.5 rounded-lg bg-[#19130f] hover:bg-[#261d16] border border-[#382b20] text-[#c4b39b] hover:text-amber-300 transition-colors"
              title="Mentés & Betöltés Kezelő"
            >
              <Save className="w-4 h-4" />
            </button>

            <button
              onClick={() => setShowSettingsModal(true)}
              className="p-1.5 rounded-lg bg-[#19130f] hover:bg-[#261d16] border border-[#382b20] text-[#c4b39b] hover:text-amber-300 transition-colors"
              title="Beállítások (Hangerő, AI sebesség, grafika)"
            >
              <Sliders className="w-4 h-4" />
            </button>

            <button
              onClick={handleToggleSound}
              className="p-1.5 rounded-lg bg-[#19130f] hover:bg-[#261d16] border border-[#382b20] text-[#8c7864] hover:text-[#e8ded1] transition-colors"
              title={isMuted ? 'Hang bekapcsolása' : 'Némítás'}
            >
              {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
          </div>

        </div>

      </div>
    </header>
  );
};
