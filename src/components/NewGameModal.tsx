import React, { useState } from 'react';
import { useGame } from '../context/GameContext';
import { FamilyId } from '../types/game';
import { CHAPTERS_DATA } from '../data/chaptersData';
import { INITIAL_FAMILIES, getCharacterForEra } from '../data/charactersData';
import { soundManager } from '../utils/audio';
import {
  Sparkles,
  Users,
  Compass,
  Play,
  RotateCcw,
  Check,
  X,
  Bot,
  User,
  Shield,
  Clock,
  ArrowRight,
  Edit3,
  Heart,
  Skull,
  Layers,
  Trash2,
} from 'lucide-react';

interface NewGameModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const NewGameModal: React.FC<NewGameModalProps> = ({ isOpen, onClose }) => {
  const { startChapter, campaign } = useGame();

  const [selectedChapterId, setSelectedChapterId] = useState<number>(0);
  const [resetToCleanState, setResetToCleanState] = useState<boolean>(true);
  const [playerCount, setPlayerCount] = useState<3 | 4 | 5>(3);
  const [selectedFamilies, setSelectedFamilies] = useState<FamilyId[]>([
    'green',
    'red',
    'yellow',
  ]);
  const [aiFlags, setAiFlags] = useState<boolean[]>([false, true, true, true, true]);

  const [customNames, setCustomNames] = useState<Partial<Record<FamilyId, string>>>({});

  if (!isOpen) return null;

  const allFamilies: FamilyId[] = ['green', 'red', 'blue', 'purple', 'yellow'];
  const targetChapter = CHAPTERS_DATA.find(c => c.id === selectedChapterId) || CHAPTERS_DATA[0];

  const handlePlayerCountChange = (count: 3 | 4 | 5) => {
    setPlayerCount(count);
    setSelectedFamilies(prev => {
      if (prev.length === count) return prev;
      if (prev.length < count) {
        const remaining = allFamilies.filter(f => !prev.includes(f));
        return [...prev, ...remaining.slice(0, count - prev.length)];
      } else {
        return prev.slice(0, count);
      }
    });
    soundManager.playCardFlip();
  };

  const handleSelectFamily = (slotIdx: number, newFam: FamilyId) => {
    const existingIdx = selectedFamilies.indexOf(newFam);
    const updated = [...selectedFamilies];
    if (existingIdx !== -1 && existingIdx !== slotIdx) {
      const temp = updated[slotIdx];
      updated[slotIdx] = newFam;
      updated[existingIdx] = temp;
    } else {
      updated[slotIdx] = newFam;
    }
    setSelectedFamilies(updated);
    soundManager.playCardFlip();
  };

  const handleCustomNameChange = (fam: FamilyId, val: string) => {
    setCustomNames(prev => ({ ...prev, [fam]: val }));
  };

  const toggleAiSlot = (idx: number) => {
    setAiFlags(prev => {
      const copy = [...prev];
      copy[idx] = !copy[idx];
      return copy;
    });
    soundManager.playCardFlip();
  };

  const handleLaunchGame = () => {
    soundManager.playThunder();
    startChapter(
      selectedChapterId,
      selectedFamilies,
      aiFlags.slice(0, playerCount),
      customNames as Record<FamilyId, string>,
      resetToCleanState
    );
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-3 sm:p-6 bg-black/90 backdrop-blur-md animate-fade-in select-none">
      <div className="relative w-full max-w-3xl bg-[#14100d] border-2 border-amber-800/90 rounded-2xl shadow-[0_0_60px_rgba(0,0,0,0.9)] overflow-hidden flex flex-col text-[#e8ded1]">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#382b20] bg-[#1a1410]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-950/80 border border-amber-600/80 flex items-center justify-center text-amber-300">
              <Sparkles className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <h2 className="text-base font-gothic font-bold text-amber-200 tracking-wide uppercase">
                Új Játék Indítása
              </h2>
              <span className="text-[11px] font-mono text-[#8c7864]">
                Fejezet, Családok és Bot (AI) beállítása
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-[#2b221b] text-[#a89782] hover:text-[#f4ebe1] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-5 max-h-[72vh] overflow-y-auto">
          
          {/* 1. Fejezet kiválasztása */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-gothic font-bold text-amber-300 uppercase tracking-wider flex items-center gap-1.5">
                <Compass className="w-3.5 h-3.5 text-amber-500" />
                <span>1. Kezdő Fejezet kiválasztása</span>
              </label>
              <span className="text-[11px] font-mono text-[#8c7864]">
                {targetChapter.year} • {targetChapter.title}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {CHAPTERS_DATA.slice(0, 8).map(ch => {
                const isSelected = selectedChapterId === ch.id;
                return (
                  <button
                    key={ch.id}
                    onClick={() => {
                      setSelectedChapterId(ch.id);
                      if (ch.id === 0) setResetToCleanState(true);
                      soundManager.playCardFlip();
                    }}
                    className={`p-2.5 rounded-xl border text-left transition-all ${
                      isSelected
                        ? 'bg-amber-950/90 border-amber-500 text-amber-100 shadow-md ring-1 ring-amber-500'
                        : 'bg-[#1b140f] border-[#382b20] text-[#a89782] hover:border-amber-700/60 hover:text-white'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[10px] font-mono text-amber-400 font-bold">
                      <span>#{ch.id}</span>
                      <span>{ch.year}</span>
                    </div>
                    <div className="text-xs font-gothic font-bold truncate mt-0.5">
                      {ch.title}
                    </div>
                  </button>
                );
              })}
            </div>
            <p className="text-[11px] text-[#8c7864] italic">
              {targetChapter.subtitle || targetChapter.storyIntro}
            </p>
          </div>

          {/* Lapok & Kastély Kezdőállapota */}
          <div className="space-y-2 p-3.5 bg-[#17110c] border border-[#3d2b1f] rounded-xl">
            <div className="flex items-center justify-between">
              <label className="text-xs font-gothic font-bold text-amber-300 uppercase tracking-wider flex items-center gap-1.5">
                <RotateCcw className="w-3.5 h-3.5 text-amber-500" />
                <span>Lapok & Kastély Állapota Új Játéknál</span>
              </label>
              <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border ${
                resetToCleanState
                  ? 'bg-emerald-950/90 text-emerald-300 border-emerald-700'
                  : 'bg-amber-950/90 text-amber-300 border-amber-700'
              }`}>
                {resetToCleanState ? '🧹 TISZTA ALAPHELYZET' : '📜 KAMPÁNY MATRICÁK MEGTARTVA'}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => {
                  setResetToCleanState(true);
                  soundManager.playCardFlip();
                }}
                className={`p-3 rounded-xl border text-left transition-all ${
                  resetToCleanState
                    ? 'bg-amber-950/90 border-amber-500 text-amber-100 shadow-md ring-1 ring-amber-500'
                    : 'bg-[#120d09] border-[#382b20] text-[#8c7864] hover:text-white hover:border-[#523d2d]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-xs font-gothic font-bold text-amber-300">
                    <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                    <span>Tiszta Új Játék (Alapra állítás)</span>
                  </div>
                  {resetToCleanState && <Check className="w-3.5 h-3.5 text-amber-400" />}
                </div>
                <p className="text-[11px] text-[#a89782] mt-1.5 leading-relaxed">
                  A szobák és kártyalapok alaphelyzetbe állnak. Minden korábbi játék matricája (Köd, Szellem, Titkos Átjáró, Barikád, Vérpecsét) és kártyajelölése törlődik.
                </p>
              </button>

              <button
                type="button"
                onClick={() => {
                  setResetToCleanState(false);
                  soundManager.playCardFlip();
                }}
                className={`p-3 rounded-xl border text-left transition-all ${
                  !resetToCleanState
                    ? 'bg-amber-950/90 border-amber-500 text-amber-100 shadow-md ring-1 ring-amber-500'
                    : 'bg-[#120d09] border-[#382b20] text-[#8c7864] hover:text-white hover:border-[#523d2d]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-xs font-gothic font-bold text-amber-300">
                    <Layers className="w-3.5 h-3.5 text-amber-400" />
                    <span>Korábbi Matricák Megtartása</span>
                  </div>
                  {!resetToCleanState && <Check className="w-3.5 h-3.5 text-amber-400" />}
                </div>
                <p className="text-[11px] text-[#a89782] mt-1.5 leading-relaxed">
                  A korábbi játékok során felragasztott matricák és ereklyék érvényben maradnak a kastélyban a kiválasztott fejezethez.
                </p>
              </button>
            </div>
          </div>

          {/* 2. Játékosszám */}
          <div className="space-y-2 pt-2 border-t border-[#291f18]">
            <label className="text-xs font-gothic font-bold text-amber-300 uppercase tracking-wider flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-amber-500" />
              <span>2. Játékosok száma</span>
            </label>
            <div className="grid grid-cols-3 gap-3">
              {([3, 4, 5] as const).map(num => (
                <button
                  key={num}
                  onClick={() => handlePlayerCountChange(num)}
                  className={`py-2 px-3 rounded-xl border font-gothic font-bold text-xs transition-all flex items-center justify-center gap-2 ${
                    playerCount === num
                      ? 'bg-amber-800 text-amber-100 border-amber-500 shadow-md'
                      : 'bg-[#1b140f] border-[#382b20] text-[#8c7864] hover:text-white'
                  }`}
                >
                  <Users className="w-3.5 h-3.5" />
                  <span>{num} Játékos</span>
                </button>
              ))}
            </div>
          </div>

          {/* 3. Családok, Egyedi Karakter Nevek & AI Bot vezérlés */}
          <div className="space-y-2 pt-2 border-t border-[#291f18]">
            <div className="flex items-center justify-between">
              <label className="text-xs font-gothic font-bold text-amber-300 uppercase tracking-wider flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5 text-amber-500" />
                <span>3. Családok, Egyedi Hős Nevek & Játékos Beállítás</span>
              </label>
              <span className="text-[11px] font-mono text-amber-500/90 italic">
                ✍️ Adj meg saját karakternevet az örökségkönyvbe!
              </span>
            </div>

            <div className="space-y-3">
              {Array.from({ length: playerCount }).map((_, slotIdx) => {
                const currentFam = selectedFamilies[slotIdx] || allFamilies[slotIdx];
                const famProgress = campaign.families[currentFam];
                const defaultHero = getCharacterForEra(currentFam, targetChapter.year);
                const isAI = aiFlags[slotIdx];
                const customNameVal = customNames[currentFam] !== undefined
                  ? customNames[currentFam]!
                  : (famProgress?.customHeroName || defaultHero.name);

                const livingSurvivor = famProgress?.livingAncestors?.[0];
                const deceasedCount = famProgress?.deceasedMembers?.length || 0;

                return (
                  <div
                    key={slotIdx}
                    className="p-3.5 bg-[#19130f] border border-[#382b20] rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-all hover:border-[#523e2e]"
                    style={{ borderLeftColor: famProgress?.color || '#b45309', borderLeftWidth: '4px' }}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center gap-3 flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-[#241a13] border border-[#4a392b] flex items-center justify-center text-xs font-mono font-bold text-amber-300">
                          P{slotIdx + 1}
                        </div>

                        {/* Family dropdown */}
                        <select
                          value={currentFam}
                          onChange={e => handleSelectFamily(slotIdx, e.target.value as FamilyId)}
                          className="bg-[#241c16] border border-[#4a392b] rounded-lg px-2.5 py-1 text-xs font-gothic font-bold text-amber-200 focus:outline-none focus:border-amber-500 cursor-pointer"
                        >
                          {allFamilies.map(f => (
                            <option key={f} value={f}>
                              {INITIAL_FAMILIES[f].name}
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* Character Custom Name Input */}
                      <div className="flex items-center gap-2 flex-1 min-w-[200px]">
                        <div className="relative w-full">
                          <input
                            type="text"
                            value={customNameVal}
                            onChange={e => handleCustomNameChange(currentFam, e.target.value)}
                            placeholder="Karakter Neve (pl. John Greenwood)"
                            maxLength={30}
                            className="w-full bg-[#120d09] border border-[#443325] focus:border-amber-500 rounded-lg px-2.5 py-1 text-xs font-serif font-bold text-amber-100 placeholder:text-zinc-600 focus:outline-none"
                          />
                          <Edit3 className="w-3 h-3 text-amber-600/70 absolute right-2.5 top-2 pointer-events-none" />
                        </div>
                      </div>

                      {/* Legacy Badges: Living Survivor or Crypt Count */}
                      <div className="flex items-center gap-2 text-[10px] font-mono whitespace-nowrap">
                        {livingSurvivor && targetChapter.id > 0 && (
                          <span className="px-2 py-0.5 rounded-full bg-emerald-950/80 border border-emerald-700 text-emerald-300 flex items-center gap-1" title={`${livingSurvivor.name} túlélte az előző fejezetet!`}>
                            <Heart className="w-2.5 h-2.5 fill-emerald-400" />
                            <span>Túlélő örökös</span>
                          </span>
                        )}
                        {deceasedCount > 0 && (
                          <span className="px-2 py-0.5 rounded-full bg-red-950/70 border border-red-800 text-red-300 flex items-center gap-1" title={`${deceasedCount} ős elhunyt a kriptában`}>
                            <Skull className="w-2.5 h-2.5" />
                            <span>{deceasedCount} halott a kriptában</span>
                          </span>
                        )}
                      </div>
                    </div>

                    {/* AI / Human toggle */}
                    <div className="flex items-center justify-end">
                      <button
                        onClick={() => toggleAiSlot(slotIdx)}
                        className={`px-3 py-1 rounded-lg border text-xs font-mono font-bold transition-all flex items-center gap-1.5 ${
                          isAI
                            ? 'bg-blue-950/80 border-blue-600 text-blue-300'
                            : 'bg-emerald-950/80 border-emerald-600 text-emerald-300'
                        }`}
                      >
                        {isAI ? <Bot className="w-3.5 h-3.5" /> : <User className="w-3.5 h-3.5" />}
                        <span>{isAI ? 'BOT (AI)' : 'EMBER (Te)'}</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-[#382b20] bg-[#1a1410] flex items-center justify-between">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-gothic text-[#8c7864] hover:text-white transition-colors"
          >
            Mégse
          </button>

          <button
            onClick={handleLaunchGame}
            className="px-6 py-2 rounded-xl bg-gradient-to-r from-amber-700 via-amber-600 to-amber-500 hover:from-amber-600 hover:to-amber-400 text-black font-extrabold font-gothic text-xs tracking-wider uppercase shadow-[0_0_20px_rgba(245,158,11,0.4)] transition-all flex items-center gap-2 active:scale-95 cursor-pointer"
          >
            <Play className="w-4 h-4 fill-black" />
            <span>Játék Indítása ({targetChapter.year})</span>
          </button>
        </div>

      </div>
    </div>
  );
};
