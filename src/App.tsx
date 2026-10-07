import React, { useEffect, useState } from 'react';
import { GameProvider, useGame } from './context/GameContext';
import { Header } from './components/Header';
import { CharacterSidebar } from './components/CharacterSidebar';
import { BoardView } from './components/BoardView';
import { TilePlacementModal } from './components/TilePlacementModal';
import { CardModal } from './components/CardModal';
import { DiceRollerModal } from './components/DiceRollerModal';
import { HauntModal } from './components/HauntModal';
import { CharacterSheetModal } from './components/CharacterSheetModal';
import { CampaignHubModal } from './components/CampaignHubModal';
import { BleakJournalModal } from './components/BleakJournalModal';
import { RulesModal } from './components/RulesModal';
import { DeckInspectorModal } from './components/DeckInspectorModal';
import { StorySetupWizardModal } from './components/StorySetupWizardModal';
import { StoryGuideHUD } from './components/StoryGuideHUD';
import { CombatModal } from './components/CombatModal';
import { StickerSheetModal } from './components/StickerSheetModal';
import { MainMenuModal } from './components/MainMenuModal';
import { NewGameModal } from './components/NewGameModal';
import { SettingsModal } from './components/SettingsModal';
import { SaveLoadModal } from './components/SaveLoadModal';
import { CreditsModal } from './components/CreditsModal';
import { DeathTombstoneModal } from './components/DeathTombstoneModal';
import { ItemTradeModal } from './components/ItemTradeModal';
import { ChapterEpilogueModal } from './components/ChapterEpilogueModal';
import {
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Footprints,
  Scroll,
  ChevronUp,
  ChevronDown,
  Dice5,
} from 'lucide-react';

const GameInterface: React.FC = () => {
  const {
    activePlayer,
    moveRemaining,
    movePlayer,
    canMoveInDirection,
    useFloorTransition,
    activePlayerTile,
    activePlayerPosition,
    endTurn,
    gameLog,
    setShowDiceModal,
    hauntActive,
    isBasementUnlocked,
    showMainMenu,
    setShowMainMenu,
    showTradeModal,
    setShowTradeModal,
    tombstoneVictim,
    setTombstoneVictim,
    epilogueData,
    setEpilogueData,
    startChapter,
    showNewGameModal,
    setShowNewGameModal,
  } = useGame();

  const [logExpanded, setLogExpanded] = useState(false);

  // Direction checks
  const northCheck = canMoveInDirection('north');
  const southCheck = canMoveInDirection('south');
  const eastCheck = canMoveInDirection('east');
  const westCheck = canMoveInDirection('west');

  // Floor transition availability
  const isGrandStaircase = activePlayerTile?.floor === 'ground' && activePlayerTile?.name === 'Grand Staircase';
  const isUpperLanding = activePlayerTile?.floor === 'upper' && activePlayerTile?.name === 'Upper Landing';
  const isEntranceHall = activePlayerTile?.floor === 'ground' && activePlayerTile?.name === 'Entrance Hall';
  const isFrontSteps = activePlayerTile?.floor === 'outside' && activePlayerTile?.name.includes('Front Steps');
  const isBasementLanding = activePlayerTile?.floor === 'basement' && activePlayerTile?.name === 'Basement Landing';
  const isFoyer = activePlayerTile?.floor === 'ground' && activePlayerTile?.name === 'Foyer';

  // Keyboard navigation & ESC menu support
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement).tagName)) return;

      if (e.key === 'Escape') {
        setShowMainMenu(!showMainMenu);
      } else if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        movePlayer(0, -1);
      } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        movePlayer(0, 1);
      } else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        movePlayer(-1, 0);
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        movePlayer(1, 0);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [movePlayer, showMainMenu, setShowMainMenu]);

  return (
    <div className={`h-screen flex flex-col bg-[#0f0c0a] text-[#e6dbcf] overflow-hidden ${hauntActive ? 'haunt-active' : ''}`}>
      {/* Top Header Navigation */}
      <Header />

      {/* Guided In-Game Story HUD & Objectives */}
      <StoryGuideHUD />

      {/* Workspace Area: Left Sidebar (Characters) + Main Board View */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Character Public Information Sidebar */}
        <CharacterSidebar />

        {/* Central Game Board */}
        <main className="flex-1 flex flex-col relative overflow-hidden bg-[#0d0a08]">
          <BoardView />

          {/* Floating Minimal Movement D-Pad (Bottom Right) */}
          <div className="absolute bottom-12 right-4 z-20 flex flex-col items-center gap-1.5 bg-[#17120e]/95 border border-[#3d2e23] p-2.5 rounded-2xl shadow-2xl backdrop-blur-md">
            <div className="text-[11px] text-[#c4b39b] font-mono flex items-center justify-between w-full px-1">
              <span className="flex items-center gap-1">
                <Footprints className="w-3.5 h-3.5 text-emerald-400" />
                <strong className="text-emerald-300 font-bold">{moveRemaining}</strong> lépés
              </span>
              <span className="text-[9px] text-[#8c7864] font-mono uppercase">
                {activePlayerPosition.floor}
              </span>
            </div>

            {/* Up (North) */}
            <button
              onClick={() => movePlayer(0, -1)}
              disabled={!northCheck.allowed}
              className={`w-10 h-10 rounded-xl flex items-center justify-center border shadow transition-all active:scale-95 ${
                northCheck.allowed
                  ? northCheck.isExploration
                    ? 'bg-amber-900/90 hover:bg-amber-800 border-amber-500 text-amber-200'
                    : 'bg-[#291f18] hover:bg-[#382b21] border-emerald-500 text-emerald-300'
                  : 'bg-[#14100c] border-[#291e17] text-[#4d3a2c] opacity-40 cursor-not-allowed'
              }`}
              title={northCheck.allowed ? (northCheck.isExploration ? 'Új szoba felfedezése északra (1 lépés)' : 'Lépés északra (1 lépés)') : (northCheck.reason || 'Zárt fal')}
            >
              <ArrowUp className="w-4 h-4" />
            </button>

            {/* West / South / East */}
            <div className="flex gap-1.5">
              <button
                onClick={() => movePlayer(-1, 0)}
                disabled={!westCheck.allowed}
                className={`w-10 h-10 rounded-xl flex items-center justify-center border shadow transition-all active:scale-95 ${
                  westCheck.allowed
                    ? westCheck.isExploration
                      ? 'bg-amber-900/90 hover:bg-amber-800 border-amber-500 text-amber-200'
                      : 'bg-[#291f18] hover:bg-[#382b21] border-emerald-500 text-emerald-300'
                    : 'bg-[#14100c] border-[#291e17] text-[#4d3a2c] opacity-40 cursor-not-allowed'
                }`}
                title={westCheck.allowed ? (westCheck.isExploration ? 'Új szoba felfedezése nyugatra (1 lépés)' : 'Lépés nyugatra (1 lépés)') : (westCheck.reason || 'Zárt fal')}
              >
                <ArrowLeft className="w-4 h-4" />
              </button>

              <button
                onClick={() => movePlayer(0, 1)}
                disabled={!southCheck.allowed}
                className={`w-10 h-10 rounded-xl flex items-center justify-center border shadow transition-all active:scale-95 ${
                  southCheck.allowed
                    ? southCheck.isExploration
                      ? 'bg-amber-900/90 hover:bg-amber-800 border-amber-500 text-amber-200'
                      : 'bg-[#291f18] hover:bg-[#382b21] border-emerald-500 text-emerald-300'
                    : 'bg-[#14100c] border-[#291e17] text-[#4d3a2c] opacity-40 cursor-not-allowed'
                }`}
                title={southCheck.allowed ? (southCheck.isExploration ? 'Új szoba felfedezése délre (1 lépés)' : 'Lépés délre (1 lépés)') : (southCheck.reason || 'Zárt fal')}
              >
                <ArrowDown className="w-4 h-4" />
              </button>

              <button
                onClick={() => movePlayer(1, 0)}
                disabled={!eastCheck.allowed}
                className={`w-10 h-10 rounded-xl flex items-center justify-center border shadow transition-all active:scale-95 ${
                  eastCheck.allowed
                    ? eastCheck.isExploration
                      ? 'bg-amber-900/90 hover:bg-amber-800 border-amber-500 text-amber-200'
                      : 'bg-[#291f18] hover:bg-[#382b21] border-emerald-500 text-emerald-300'
                    : 'bg-[#14100c] border-[#291e17] text-[#4d3a2c] opacity-40 cursor-not-allowed'
                }`}
                title={eastCheck.allowed ? (eastCheck.isExploration ? 'Új szoba felfedezése keletre (1 lépés)' : 'Lépés keletre (1 lépés)') : (eastCheck.reason || 'Zárt fal')}
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {/* Quick Special Actions on Special Tiles */}
            {isGrandStaircase && (
              <button
                onClick={() => useFloorTransition('upper', 0, 0, 'climbed the Grand Staircase to the Upper Landing')}
                className="w-full py-1 px-2 rounded-lg bg-amber-950/90 hover:bg-amber-900 border border-amber-600 text-amber-200 text-[10px] font-gothic font-bold transition-all shadow"
              >
                🪜 Emeletre (1 lépés)
              </button>
            )}

            {isUpperLanding && (
              <button
                onClick={() => useFloorTransition('ground', 0, -2, 'descended to the Grand Staircase')}
                className="w-full py-1 px-2 rounded-lg bg-amber-950/90 hover:bg-amber-900 border border-amber-600 text-amber-200 text-[10px] font-gothic font-bold transition-all shadow"
              >
                🪜 Földszintre (1 lépés)
              </button>
            )}

            {isEntranceHall && (
              <button
                onClick={() => useFloorTransition('outside', 0, 0, 'stepped outside into the estate grounds')}
                className="w-full py-1 px-2 rounded-lg bg-emerald-950/90 hover:bg-emerald-900 border border-emerald-600 text-emerald-200 text-[10px] font-gothic font-bold transition-all shadow"
              >
                🌲 Kertbe (1 lépés)
              </button>
            )}

            {isFrontSteps && (
              <button
                onClick={() => useFloorTransition('ground', 0, 0, 'entered the Manor through the Entrance Hall')}
                className="w-full py-1 px-2 rounded-lg bg-amber-950/90 hover:bg-amber-900 border border-amber-600 text-amber-200 text-[10px] font-gothic font-bold transition-all shadow"
              >
                🏰 Kastélyba (1 lépés)
              </button>
            )}

            {isBasementLanding && (
              <button
                onClick={() => useFloorTransition('ground', 0, -1, 'climbed cellar stairs to Foyer')}
                className="w-full py-1 px-2 rounded-lg bg-amber-950/90 hover:bg-amber-900 border border-amber-600 text-amber-200 text-[10px] font-gothic font-bold transition-all shadow"
              >
                🪜 Foyerba (1 lépés)
              </button>
            )}

            {isFoyer && isBasementUnlocked && (
              <button
                onClick={() => useFloorTransition('basement', 0, 0, 'descended into the cold Basement Landing')}
                className="w-full py-1 px-2 rounded-lg bg-[#1a1410] hover:bg-[#2e231c] border border-zinc-500 text-zinc-100 text-[10px] font-gothic font-bold transition-all shadow"
              >
                🕳️ Pincébe (1 lépés)
              </button>
            )}

            {/* Quick Roll / End Turn */}
            <div className="w-full flex gap-1 mt-0.5">
              <button
                onClick={() => setShowDiceModal(true)}
                className="flex-1 py-1.5 bg-[#221a14] hover:bg-[#2d221a] active:scale-95 rounded-lg text-amber-400 border border-[#3d2e23] flex items-center justify-center gap-1 text-[11px] font-mono shadow"
                title="Kockadobó tálca"
              >
                <Dice5 className="w-3.5 h-3.5" />
                <span>Dobás</span>
              </button>
              <button
                onClick={endTurn}
                className="flex-1 py-1.5 bg-gradient-to-r from-amber-800 to-amber-700 hover:from-amber-700 hover:to-amber-600 active:scale-95 text-amber-100 font-gothic text-[11px] font-bold rounded-lg border border-amber-600 shadow"
                title="Kör befejezése"
              >
                Kör Vége
              </button>
            </div>
          </div>

          {/* Bottom Atmospheric Event & Game Log Bar */}
          <div className="bg-[#120e0b]/95 border-t border-[#3a2d24] text-[#c4b39b] text-xs px-4 py-2 z-20 flex flex-col transition-all backdrop-blur-md">
            <div className="w-full flex items-center justify-between">
              <div className="flex items-center gap-2 overflow-hidden flex-1 mr-3">
                <Scroll className="w-4 h-4 text-amber-500 flex-shrink-0" />
                <span className="font-serif italic truncate text-[#f0e4d7]">
                  {gameLog[0] || 'A birtok csendben várakozik...'}
                </span>
              </div>

              <button
                onClick={() => setLogExpanded(!logExpanded)}
                className="flex items-center gap-1 text-[11px] text-[#8c7864] hover:text-amber-400 font-mono flex-shrink-0"
              >
                <span>{logExpanded ? 'Napló összecsukása' : 'Eseménynapló'}</span>
                {logExpanded ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
              </button>
            </div>

            {/* Expanded Log Drawer */}
            {logExpanded && (
              <div className="w-full mt-2 pt-2 border-t border-[#2d221a] max-h-36 overflow-y-auto space-y-1 font-mono text-[11px] text-[#a89782]">
                {gameLog.map((entry, idx) => (
                  <div key={idx} className="flex gap-2">
                    <span className="text-[#5a4637] select-none">›</span>
                    <span
                      className={
                        entry.includes('HAUNT') || entry.includes('KÍSÉRTÉS')
                          ? 'text-red-400 font-bold'
                          : entry.includes('OMEN') || entry.includes('ÓMEN')
                            ? 'text-amber-400 font-bold'
                            : 'text-[#e8ded1]'
                      }
                    >
                      {entry}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </main>
      </div>

      {/* Interactive Modals */}
      <MainMenuModal />
      <TilePlacementModal />
      <CardModal />
      <DiceRollerModal />
      <HauntModal />
      <CharacterSheetModal />
      <CampaignHubModal />
      <BleakJournalModal />
      <RulesModal />
      <DeckInspectorModal />
      <StorySetupWizardModal />
      <CombatModal />
      <StickerSheetModal />
      <NewGameModal
        isOpen={showNewGameModal}
        onClose={() => setShowNewGameModal(false)}
      />
      <SettingsModal />
      <SaveLoadModal />
      <CreditsModal />

      {/* Legacy Expansion Modals */}
      <DeathTombstoneModal
        victim={tombstoneVictim}
        onClose={() => setTombstoneVictim(null)}
      />

      <ItemTradeModal
        isOpen={showTradeModal}
        onClose={() => setShowTradeModal(false)}
      />

      {epilogueData && (
        <ChapterEpilogueModal
          isOpen={epilogueData.isOpen}
          winner={epilogueData.winner}
          casualties={epilogueData.casualties}
          notes={epilogueData.notes}
          onClose={() => setEpilogueData(null)}
          onNextChapter={() => {
            const nextChId = epilogueData ? epilogueData.winner ? 1 : 0 : 1;
            setEpilogueData(null);
            startChapter(nextChId, ['green', 'red', 'yellow']);
          }}
        />
      )}
    </div>
  );
};

export default function App() {
  return (
    <GameProvider>
      <GameInterface />
    </GameProvider>
  );
}
