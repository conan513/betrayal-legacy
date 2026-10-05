import React, { useState } from 'react';
import { useGame } from '../context/GameContext';
import { Skull, Shield, Eye, EyeOff, Award, AlertTriangle, X, Check } from 'lucide-react';
import { soundManager } from '../utils/audio';

export const HauntModal: React.FC = () => {
  const {
    hauntData,
    hauntActive,
    showHauntModal,
    setShowHauntModal,
    traitorId,
    players,
    concludeChapter,
  } = useGame();

  const [activeTab, setActiveTab] = useState<'survivors' | 'traitor'>('survivors');
  const [traitorUnlocked, setTraitorUnlocked] = useState(false);
  const [showConcludeDialog, setShowConcludeDialog] = useState(false);
  const [selectedWinner, setSelectedWinner] = useState<'survivors' | 'traitor'>('survivors');
  const [casualtyNames, setCasualtyNames] = useState<string[]>([]);
  const [chronicleNotes, setChronicleNotes] = useState('');

  if (!showHauntModal || !hauntData) return null;

  const traitorChar = players.find(p => p.id === traitorId) || players[0];

  const handleToggleCasualty = (name: string) => {
    setCasualtyNames(prev =>
      prev.includes(name) ? prev.filter(n => n !== name) : [...prev, name]
    );
  };

  const handleConclude = () => {
    concludeChapter(selectedWinner, casualtyNames, chronicleNotes);
    setShowConcludeDialog(false);
    setShowHauntModal(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md p-4 animate-in fade-in duration-200">
      <div className="bg-zinc-900 border-2 border-red-900 rounded-2xl max-w-2xl w-full p-6 shadow-2xl text-zinc-100 flex flex-col relative max-h-[90vh] overflow-y-auto">
        
        {/* Close Button */}
        <button
          onClick={() => setShowHauntModal(false)}
          className="absolute top-4 right-4 p-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-zinc-100 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Haunt Header Banner */}
        <div className="text-center mb-5 pb-4 border-b border-zinc-800">
          <div className="flex items-center justify-center gap-2 mb-1">
            <Skull className="w-6 h-6 text-red-500 animate-pulse" />
            <span className="text-xs font-mono font-bold tracking-widest text-red-400 uppercase">
              Haunt #{hauntData.number} Active
            </span>
          </div>
          <h2 className="text-2xl font-bold font-gothic text-red-200">
            {hauntData.title}
          </h2>
          <p className="text-xs text-zinc-400 italic">
            "{hauntData.subtitle}"
          </p>
        </div>

        {/* Traitor Identity Box */}
        <div className="bg-red-950/60 border border-red-800/80 rounded-xl p-3 mb-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div 
              className="w-8 h-8 rounded-full border-2 border-red-400 flex items-center justify-center shadow-lg"
              style={{ backgroundColor: traitorChar.familyColor }}
            >
              <Skull className="w-4 h-4 text-white" />
            </div>
            <div>
              <span className="text-[10px] text-red-400 uppercase font-mono tracking-widest block font-bold">
                {hauntData.traitorTitle}
              </span>
              <p className="text-sm font-bold text-zinc-100 font-gothic">
                {traitorChar.name} ({traitorChar.familyName})
              </p>
            </div>
          </div>
          <span className="text-xs bg-red-900/80 border border-red-700 text-red-200 px-2 py-1 rounded font-mono">
            Traitor
          </span>
        </div>

        {/* Story Intro */}
        <div className="bg-zinc-950 p-3.5 rounded-xl border border-zinc-800 mb-5 text-xs text-zinc-300 italic leading-relaxed">
          "{hauntData.storyIntro}"
        </div>

        {/* Secret Tabs: Secrets of Survival vs Traitor's Tome */}
        <div className="flex items-center gap-2 mb-4 border-b border-zinc-800 pb-2">
          <button
            onClick={() => setActiveTab('survivors')}
            className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold font-gothic flex items-center justify-center gap-2 transition-all border ${
              activeTab === 'survivors'
                ? 'bg-amber-900/60 text-amber-200 border-amber-600 shadow'
                : 'bg-zinc-800/60 hover:bg-zinc-800 text-zinc-400 border-zinc-700'
            }`}
          >
            <Shield className="w-4 h-4 text-amber-400" />
            Secrets of Survival (Heroes)
          </button>

          <button
            onClick={() => setActiveTab('traitor')}
            className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold font-gothic flex items-center justify-center gap-2 transition-all border ${
              activeTab === 'traitor'
                ? 'bg-red-950 text-red-200 border-red-600 shadow'
                : 'bg-zinc-800/60 hover:bg-zinc-800 text-zinc-400 border-zinc-700'
            }`}
          >
            <Skull className="w-4 h-4 text-red-400" />
            Traitor's Tome (Traitor)
          </button>
        </div>

        {/* Tab Content: Survivors */}
        {activeTab === 'survivors' && (
          <div className="space-y-4 text-xs animate-in fade-in duration-150">
            <div className="bg-amber-950/30 border border-amber-800/60 p-3.5 rounded-xl">
              <h4 className="font-bold font-gothic text-amber-300 text-sm mb-1 flex items-center gap-1.5">
                <Shield className="w-4 h-4" />
                Survivor Victory Goal
              </h4>
              <p className="text-zinc-200 font-medium">
                {hauntData.survivorGoal}
              </p>
            </div>

            <div className="bg-zinc-950 p-3.5 rounded-xl border border-zinc-800 space-y-2">
              <h4 className="font-bold font-gothic text-zinc-200 text-sm">
                Survivor Rules & Tactics
              </h4>
              <ul className="list-disc list-inside space-y-1 text-zinc-300">
                {hauntData.survivorRules.map((rule, idx) => (
                  <li key={idx}>{rule}</li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {/* Tab Content: Traitor (with spoiler gate) */}
        {activeTab === 'traitor' && (
          <div className="space-y-4 text-xs animate-in fade-in duration-150">
            {!traitorUnlocked ? (
              <div className="bg-zinc-950 border-2 border-dashed border-red-900 p-6 rounded-xl text-center space-y-3">
                <AlertTriangle className="w-8 h-8 text-red-500 mx-auto" />
                <h4 className="font-bold font-gothic text-red-300 text-sm">
                  Traitor's Eyes Only!
                </h4>
                <p className="text-zinc-400 text-xs max-w-sm mx-auto">
                  Survivors must not look at these instructions. Only the chosen Traitor ({traitorChar.name}) should proceed.
                </p>
                <button
                  onClick={() => {
                    setTraitorUnlocked(true);
                    soundManager.playHauntAwaken();
                  }}
                  className="py-2 px-5 bg-red-900 hover:bg-red-800 text-red-100 font-gothic font-bold rounded-lg border border-red-600 transition-all shadow cursor-pointer"
                >
                  <Eye className="w-4 h-4 inline mr-1.5" />
                  I Am the Traitor — Reveal Secret Instructions
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex justify-end">
                  <button
                    onClick={() => setTraitorUnlocked(false)}
                    className="text-[11px] text-zinc-400 hover:text-zinc-200 flex items-center gap-1"
                  >
                    <EyeOff className="w-3.5 h-3.5" />
                    Hide Instructions
                  </button>
                </div>

                <div className="bg-red-950/40 border border-red-800/80 p-3.5 rounded-xl">
                  <h4 className="font-bold font-gothic text-red-300 text-sm mb-1 flex items-center gap-1.5">
                    <Skull className="w-4 h-4" />
                    Traitor Victory Goal
                  </h4>
                  <p className="text-zinc-200 font-medium">
                    {hauntData.traitorGoal}
                  </p>
                </div>

                <div className="bg-zinc-950 p-3.5 rounded-xl border border-zinc-800 space-y-2">
                  <h4 className="font-bold font-gothic text-zinc-200 text-sm">
                    Traitor Powers & Monster Rules
                  </h4>
                  <ul className="list-disc list-inside space-y-1 text-zinc-300">
                    {hauntData.traitorRules.map((rule, idx) => (
                      <li key={idx}>{rule}</li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Conclude Haunt / Chapter Resolution Dialog */}
        <div className="mt-6 pt-4 border-t border-zinc-800 flex items-center justify-between">
          <button
            onClick={() => setShowConcludeDialog(!showConcludeDialog)}
            className="py-2.5 px-4 bg-zinc-800 hover:bg-zinc-700 text-amber-300 font-gothic text-xs font-bold rounded-xl border border-zinc-600 flex items-center gap-2 transition-all shadow"
          >
            <Award className="w-4 h-4 text-amber-400" />
            Conclude Haunt & Record Chapter Outcome
          </button>

          <button
            onClick={() => setShowHauntModal(false)}
            className="py-2.5 px-4 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-gothic text-xs rounded-xl border border-zinc-700"
          >
            Return to Table
          </button>
        </div>

        {/* Conclude Dialog Panel */}
        {showConcludeDialog && (
          <div className="mt-4 p-4 rounded-xl bg-zinc-950 border border-amber-900/80 space-y-4 animate-in fade-in duration-150">
            <h4 className="font-bold font-gothic text-amber-300 text-sm">
              Record Chapter Victory & Legacy Chronicle
            </h4>

            {/* Winner Selection */}
            <div className="flex gap-3">
              <button
                onClick={() => setSelectedWinner('survivors')}
                className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold font-gothic flex items-center justify-center gap-2 border ${
                  selectedWinner === 'survivors'
                    ? 'bg-amber-900 text-amber-100 border-amber-500 shadow'
                    : 'bg-zinc-900 text-zinc-400 border-zinc-800'
                }`}
              >
                <Shield className="w-4 h-4 text-amber-400" />
                Survivors Won!
              </button>

              <button
                onClick={() => setSelectedWinner('traitor')}
                className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold font-gothic flex items-center justify-center gap-2 border ${
                  selectedWinner === 'traitor'
                    ? 'bg-red-950 text-red-100 border-red-600 shadow'
                    : 'bg-zinc-900 text-zinc-400 border-zinc-800'
                }`}
              >
                <Skull className="w-4 h-4 text-red-400" />
                Traitor Won!
              </button>
            </div>

            {/* Casualties / Crypt Selection */}
            <div>
              <p className="text-xs text-zinc-400 mb-1.5 font-mono">
                Mark any fallen heroes (interred in Family Crypt):
              </p>
              <div className="flex flex-wrap gap-2">
                {players.map(p => {
                  const isChecked = casualtyNames.includes(p.name);
                  return (
                    <button
                      key={p.id}
                      onClick={() => handleToggleCasualty(p.name)}
                      className={`px-2.5 py-1 rounded text-xs border font-mono transition-all flex items-center gap-1.5 ${
                        isChecked
                          ? 'bg-red-950 border-red-600 text-red-200'
                          : 'bg-zinc-900 border-zinc-700 text-zinc-400 hover:border-zinc-500'
                      }`}
                    >
                      <span>{isChecked ? '☠' : '○'}</span>
                      <span>{p.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Notes */}
            <div>
              <p className="text-xs text-zinc-400 mb-1 font-mono">
                Family Chronicle Notes (optional):
              </p>
              <input
                type="text"
                placeholder="e.g. Constance escaped through the window while Dubois held the door..."
                value={chronicleNotes}
                onChange={e => setChronicleNotes(e.target.value)}
                className="w-full bg-zinc-900 border border-zinc-700 rounded-lg p-2 text-xs text-zinc-100 focus:outline-none focus:border-amber-500 font-serif"
              />
            </div>

            <button
              onClick={handleConclude}
              className="w-full py-2.5 bg-gradient-to-r from-amber-700 to-amber-600 hover:from-amber-600 hover:to-amber-500 text-white font-gothic font-bold text-xs rounded-xl shadow-lg border border-amber-400/50 flex items-center justify-center gap-2"
            >
              <Check className="w-4 h-4" />
              Save Outcome & Advance Campaign
            </button>
          </div>
        )}

      </div>
    </div>
  );
};
