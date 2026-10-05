import React, { useEffect } from 'react';
import { useGame } from '../context/GameContext';
import { soundManager } from '../utils/audio';
import {
  Play,
  RotateCcw,
  Sliders,
  HardDrive,
  Award,
  HelpCircle,
  Sparkles,
  BookOpen,
  Volume2,
  VolumeX,
  X,
  Compass,
  Boxes,
} from 'lucide-react';
import { CHAPTERS_DATA } from '../data/chaptersData';
import { NewGameModal } from './NewGameModal';

export const MainMenuModal: React.FC = () => {
  const {
    campaign,
    chapter,
    showMainMenu,
    setShowMainMenu,
    setShowSetupWizard,
    setShowCampaignHub,
    setShowSettingsModal,
    setShowSaveLoadModal,
    setShowCreditsModal,
    setShowRulesModal,
    startChapter,
  } = useGame();

  const [showNewGameModal, setShowNewGameModal] = React.useState(false);

  // Background atmospheric sound when main menu is open
  useEffect(() => {
    if (showMainMenu) {
      soundManager.startAmbientMusic();
    }
  }, [showMainMenu]);

  if (!showMainMenu) return null;

  const currentChTitle = chapter?.title || 'Prologue: 1666';
  const hasStarted = campaign.completedChapters.length > 0 || campaign.history.length > 0;

  const handleContinue = () => {
    soundManager.playStep();
    setShowMainMenu(false);
  };

  const handleNewCampaign = () => {
    soundManager.playVictory();
    setShowNewGameModal(true);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-lg animate-fade-in select-none">
      
      {/* Background Dark Gothic Manor Backdrop */}
      <div 
        className="absolute inset-0 opacity-25 pointer-events-none bg-center bg-cover"
        style={{
          backgroundImage: `radial-gradient(circle at 50% 50%, #2b1f17 0%, #000000 100%)`,
        }}
      />

      <div className="relative w-full max-w-4xl bg-[#120d0a]/95 border-2 border-[#4a392b] rounded-3xl shadow-[0_0_80px_rgba(0,0,0,0.9)] overflow-hidden flex flex-col md:flex-row text-[#e8ded1]">
        
        {/* Left Hero Brand Banner */}
        <div className="w-full md:w-5/12 bg-gradient-to-b from-[#241912] to-[#120c09] p-8 border-b md:border-b-0 md:border-r border-[#3a2c21] flex flex-col justify-between relative overflow-hidden">
          
          <div className="space-y-4 relative z-10">
            <div className="flex items-center gap-2">
              <span className="text-3xl">🏚️</span>
              <span className="text-[11px] font-mono uppercase tracking-widest text-amber-500 font-bold">
                Avalon Hill Digital Edition
              </span>
            </div>

            <div className="space-y-1">
              <h1 className="font-gothic text-4xl lg:text-5xl font-bold tracking-tight text-[#f4ece3] uppercase leading-none drop-shadow-lg">
                Betrayal
              </h1>
              <h2 className="font-gothic text-2xl lg:text-3xl font-bold tracking-widest text-amber-500 uppercase drop-shadow">
                Legacy
              </h2>
            </div>

            <p className="text-xs font-serif text-[#a89782] italic leading-relaxed pt-2">
              „A dombtetőn álló kúria falai több mint 350 éven át szívták magukba a vér, az őrület és az árulás emlékeit. Generációk jönnek és mennek, de a Ház örök marad.”
            </p>
          </div>

          {/* Current Campaign Save Summary */}
          <div className="p-3.5 bg-[#17100b] border border-[#382b20] rounded-2xl relative z-10 mt-6 space-y-2">
            <div className="flex items-center justify-between text-[11px] font-mono text-[#8c7864]">
              <span>AKTÍV IDŐSÍK</span>
              <span className="text-amber-400 font-bold">{chapter.year}</span>
            </div>
            <p className="font-gothic text-sm font-bold text-amber-100 truncate">
              {currentChTitle}
            </p>
            <div className="flex items-center justify-between text-[10px] font-mono text-[#a89782]">
              <span>Befejezett fejezetek:</span>
              <span className="font-bold text-emerald-400">{campaign.completedChapters.length} / 13</span>
            </div>
          </div>

          {/* Close Menu button if playing */}
          <button
            onClick={() => setShowMainMenu(false)}
            className="absolute top-4 right-4 md:hidden p-2 text-[#8c7864] hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Right Menu Choices */}
        <div className="w-full md:w-7/12 p-8 flex flex-col justify-between bg-[#140e0b]">
          
          <div className="space-y-3">
            <span className="text-[11px] font-mono uppercase tracking-widest text-amber-600/90 font-bold block mb-4">
              Főmenü • Válassz Műveletet
            </span>

            {/* 1. Continue Game */}
            <button
              onClick={handleContinue}
              className="w-full group p-4 rounded-2xl bg-gradient-to-r from-amber-900/90 via-amber-800 to-amber-700 hover:from-amber-800 hover:to-amber-600 border border-amber-500 shadow-xl transition-all duration-200 flex items-center justify-between active:scale-[0.98]"
            >
              <div className="flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-black/40 flex items-center justify-center text-amber-200 group-hover:scale-110 transition-transform">
                  <Play className="w-5 h-5 fill-amber-300 text-amber-300" />
                </div>
                <div className="text-left">
                  <h3 className="font-gothic text-base font-bold text-white group-hover:text-amber-100 leading-tight">
                    Játék Folytatása
                  </h3>
                  <span className="text-[11px] text-amber-200/80 font-mono">
                    Visszatérés a táblához ({chapter.year})
                  </span>
                </div>
              </div>
              <span className="text-xs font-mono text-amber-300 opacity-0 group-hover:opacity-100 transition-opacity pr-2">
                ENTER ↵
              </span>
            </button>

            {/* 2. New Campaign */}
            <button
              onClick={handleNewCampaign}
              className="w-full group p-3.5 rounded-2xl bg-[#1b140f] hover:bg-[#261c15] border border-[#382b20] hover:border-amber-700 transition-all flex items-center justify-between active:scale-[0.98]"
            >
              <div className="flex items-center gap-3.5">
                <div className="w-9 h-9 rounded-xl bg-[#241a13] flex items-center justify-center text-amber-400 group-hover:scale-110 transition-transform">
                  <Sparkles className="w-4 h-4 text-amber-400" />
                </div>
                <div className="text-left">
                  <h4 className="font-gothic text-sm font-bold text-[#f2e6d9] group-hover:text-amber-300 leading-tight">
                    Új Játék / Telepes Indítás
                  </h4>
                  <span className="text-[10px] text-[#8c7864] font-mono">
                    Prológus 1666 bevezető & Családválasztó varázsló
                  </span>
                </div>
              </div>
            </button>

            {/* 3. Campaign Hub / Chapter Select */}
            <button
              onClick={() => {
                soundManager.playStep();
                setShowMainMenu(false);
                setShowCampaignHub(true);
              }}
              className="w-full group p-3.5 rounded-2xl bg-[#1b140f] hover:bg-[#261c15] border border-[#382b20] hover:border-amber-700 transition-all flex items-center justify-between active:scale-[0.98]"
            >
              <div className="flex items-center gap-3.5">
                <div className="w-9 h-9 rounded-xl bg-[#241a13] flex items-center justify-center text-amber-400 group-hover:scale-110 transition-transform">
                  <Compass className="w-4 h-4" />
                </div>
                <div className="text-left">
                  <h4 className="font-gothic text-sm font-bold text-[#f2e6d9] group-hover:text-amber-300 leading-tight">
                    Kampány Központ & Fejezetek
                  </h4>
                  <span className="text-[10px] text-[#8c7864] font-mono">
                    Idővonal, Családfa & Kripta (1666 – 2004)
                  </span>
                </div>
              </div>
            </button>

            {/* 3. Save / Load Game */}
            <button
              onClick={() => {
                soundManager.playStep();
                setShowSaveLoadModal(true);
              }}
              className="w-full group p-3.5 rounded-2xl bg-[#1b140f] hover:bg-[#261c15] border border-[#382b20] hover:border-amber-700 transition-all flex items-center justify-between active:scale-[0.98]"
            >
              <div className="flex items-center gap-3.5">
                <div className="w-9 h-9 rounded-xl bg-[#241a13] flex items-center justify-center text-amber-400 group-hover:scale-110 transition-transform">
                  <HardDrive className="w-4 h-4" />
                </div>
                <div className="text-left">
                  <h4 className="font-gothic text-sm font-bold text-[#f2e6d9] group-hover:text-amber-300 leading-tight">
                    Mentés & Betöltés
                  </h4>
                  <span className="text-[10px] text-[#8c7864] font-mono">
                    Mentési slotok, JSON export és import
                  </span>
                </div>
              </div>
            </button>

            {/* 4. Settings */}
            <button
              onClick={() => {
                soundManager.playStep();
                setShowSettingsModal(true);
              }}
              className="w-full group p-3.5 rounded-2xl bg-[#1b140f] hover:bg-[#261c15] border border-[#382b20] hover:border-amber-700 transition-all flex items-center justify-between active:scale-[0.98]"
            >
              <div className="flex items-center gap-3.5">
                <div className="w-9 h-9 rounded-xl bg-[#241a13] flex items-center justify-center text-amber-400 group-hover:scale-110 transition-transform">
                  <Sliders className="w-4 h-4" />
                </div>
                <div className="text-left">
                  <h4 className="font-gothic text-sm font-bold text-[#f2e6d9] group-hover:text-amber-300 leading-tight">
                    Beállítások
                  </h4>
                  <span className="text-[10px] text-[#8c7864] font-mono">
                    Hangerő, effektek, AI sebesség és grafika
                  </span>
                </div>
              </div>
            </button>

            {/* 5. Rules & Reference */}
            <button
              onClick={() => {
                soundManager.playStep();
                setShowRulesModal(true);
              }}
              className="w-full group p-3.5 rounded-2xl bg-[#1b140f] hover:bg-[#261c15] border border-[#382b20] hover:border-amber-700 transition-all flex items-center justify-between active:scale-[0.98]"
            >
              <div className="flex items-center gap-3.5">
                <div className="w-9 h-9 rounded-xl bg-[#241a13] flex items-center justify-center text-amber-400 group-hover:scale-110 transition-transform">
                  <HelpCircle className="w-4 h-4" />
                </div>
                <div className="text-left">
                  <h4 className="font-gothic text-sm font-bold text-[#f2e6d9] group-hover:text-amber-300 leading-tight">
                    Szabálykönyv & Útmutató
                  </h4>
                  <span className="text-[10px] text-[#8c7864] font-mono">
                    Mozgás, próbák, harc és szobák működése
                  </span>
                </div>
              </div>
            </button>

            {/* 6. Credits */}
            <button
              onClick={() => {
                soundManager.playStep();
                setShowCreditsModal(true);
              }}
              className="w-full group p-3.5 rounded-2xl bg-[#1b140f] hover:bg-[#261c15] border border-[#382b20] hover:border-amber-700 transition-all flex items-center justify-between active:scale-[0.98]"
            >
              <div className="flex items-center gap-3.5">
                <div className="w-9 h-9 rounded-xl bg-[#241a13] flex items-center justify-center text-amber-400 group-hover:scale-110 transition-transform">
                  <Award className="w-4 h-4" />
                </div>
                <div className="text-left">
                  <h4 className="font-gothic text-sm font-bold text-[#f2e6d9] group-hover:text-amber-300 leading-tight">
                    Alkotók (Credits)
                  </h4>
                  <span className="text-[10px] text-[#8c7864] font-mono">
                    Társasjáték tervezők, licenc & köszönet
                  </span>
                </div>
              </div>
            </button>
          </div>

          {/* Bottom Bar Info */}
          <div className="pt-6 mt-4 border-t border-[#2b2017] flex items-center justify-between text-[11px] font-mono text-[#7e6d5b]">
            <span>Build: v2.4.0-PC-Pro</span>
            <button
              onClick={() => setShowMainMenu(false)}
              className="text-amber-400 hover:text-amber-200 transition-colors"
            >
              Kilépés az Asztalra ✕
            </button>
          </div>

        </div>

      </div>

      {/* Dedicated New Game Modal */}
      <NewGameModal
        isOpen={showNewGameModal}
        onClose={() => {
          setShowNewGameModal(false);
          setShowMainMenu(false);
        }}
      />
    </div>
  );
};
