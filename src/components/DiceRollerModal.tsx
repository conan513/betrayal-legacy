import React, { useState } from 'react';
import { useGame } from '../context/GameContext';
import { rollBetrayalDice, DiceRollResult } from '../utils/dice';
import { soundManager } from '../utils/audio';
import { Dices, X, RefreshCw } from 'lucide-react';

export const DiceRollerModal: React.FC = () => {
  const {
    showDiceModal,
    setShowDiceModal,
    activePlayer,
    diceRollResult,
    setDiceRollResult,
  } = useGame();

  const [diceCount, setDiceCount] = useState<number>(3);
  const [selectedTrait, setSelectedTrait] = useState<string | null>(null);
  const [isRolling, setIsRolling] = useState<boolean>(false);

  if (!showDiceModal) return null;

  const handleSelectTrait = (traitName: 'might' | 'speed' | 'sanity' | 'knowledge') => {
    setSelectedTrait(traitName);
    const count = activePlayer.traits[traitName].values[activePlayer.traits[traitName].currentIndex] || 3;
    setDiceCount(count);
  };

  const handleRoll = () => {
    setIsRolling(true);
    soundManager.playDiceRoll();

    setTimeout(() => {
      const res = rollBetrayalDice(diceCount, selectedTrait || undefined);
      setDiceRollResult(res);
      setIsRolling(false);
    }, 400);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4 animate-in fade-in duration-200">
      <div className="bg-zinc-900 border-2 border-zinc-700 rounded-2xl max-w-md w-full p-6 shadow-2xl text-zinc-100 flex flex-col items-center relative">
        
        {/* Close Button */}
        <button
          onClick={() => setShowDiceModal(false)}
          className="absolute top-4 right-4 p-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-zinc-100 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 mb-4">
          <Dices className="w-5 h-5 text-amber-500" />
          <h2 className="text-xl font-bold font-gothic text-amber-100">
            Betrayal Dice Tray
          </h2>
        </div>

        {/* Trait Quick Buttons */}
        <div className="w-full mb-4">
          <p className="text-xs text-zinc-400 mb-1.5 text-left font-mono">
            Roll for {activePlayer.name}:
          </p>
          <div className="grid grid-cols-4 gap-1.5">
            {(['might', 'speed', 'sanity', 'knowledge'] as const).map(t => {
              const val = activePlayer.traits[t].values[activePlayer.traits[t].currentIndex] || 3;
              const isSelected = selectedTrait === t;
              return (
                <button
                  key={t}
                  onClick={() => handleSelectTrait(t)}
                  className={`py-1.5 px-2 rounded-lg text-xs font-gothic uppercase transition-all border flex flex-col items-center ${
                    isSelected
                      ? 'bg-amber-800 text-amber-100 border-amber-500 shadow'
                      : 'bg-zinc-800/80 hover:bg-zinc-800 text-zinc-300 border-zinc-700'
                  }`}
                >
                  <span className="text-[10px] text-zinc-400 font-sans capitalize">{t}</span>
                  <span className="font-bold font-mono text-sm">{val} dice</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Manual Dice Count Selector */}
        <div className="w-full flex items-center justify-between bg-zinc-950 p-2.5 rounded-xl border border-zinc-800 mb-5">
          <span className="text-xs text-zinc-400 font-mono">Number of Dice:</span>
          <div className="flex items-center gap-1">
            {[1, 2, 3, 4, 5, 6, 7, 8].map(num => (
              <button
                key={num}
                onClick={() => {
                  setDiceCount(num);
                  setSelectedTrait(null);
                }}
                className={`w-7 h-7 rounded text-xs font-mono font-bold transition-all ${
                  diceCount === num
                    ? 'bg-amber-600 text-white shadow'
                    : 'bg-zinc-800 hover:bg-zinc-700 text-zinc-300'
                }`}
              >
                {num}
              </button>
            ))}
          </div>
        </div>

        {/* Dice Visual Results Area */}
        <div className="w-full min-h-[140px] bg-zinc-950 rounded-2xl border-2 border-zinc-800/90 p-4 flex flex-col items-center justify-center shadow-inner relative overflow-hidden mb-5">
          {isRolling ? (
            <div className="flex items-center gap-3">
              <RefreshCw className="w-6 h-6 text-amber-500 animate-spin" />
              <span className="text-sm font-gothic text-amber-300 animate-pulse">
                Rolling {diceCount} Betrayal Dice...
              </span>
            </div>
          ) : diceRollResult ? (
            <div className="flex flex-col items-center gap-3 w-full">
              {/* Individual Dice */}
              <div className="flex items-center justify-center gap-2 flex-wrap max-w-xs">
                {diceRollResult.individualDice.map((dieVal, idx) => (
                  <div
                    key={idx}
                    className={`w-11 h-11 rounded-xl border-2 shadow-lg flex items-center justify-center transition-all dice-tumble ${
                      dieVal === 0
                        ? 'bg-zinc-800 border-zinc-600 text-zinc-500'
                        : dieVal === 1
                          ? 'bg-amber-950 border-amber-600 text-amber-300'
                          : 'bg-amber-600 border-amber-300 text-white shadow-amber-500/20'
                    }`}
                  >
                    {dieVal === 0 ? (
                      <span className="text-xs font-mono font-bold">0</span>
                    ) : dieVal === 1 ? (
                      <div className="w-3 h-3 rounded-full bg-current shadow" />
                    ) : (
                      <div className="flex gap-1">
                        <div className="w-2.5 h-2.5 rounded-full bg-current shadow" />
                        <div className="w-2.5 h-2.5 rounded-full bg-current shadow" />
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* Total Banner */}
              <div className="text-center">
                <span className="text-xs text-zinc-400 font-mono">
                  {diceRollResult.traitName ? `${diceRollResult.traitName.toUpperCase()} RESULT` : 'TOTAL RESULT'}
                </span>
                <p className="text-4xl font-extrabold font-mono text-amber-400 tracking-wider">
                  {diceRollResult.total}
                </p>
                <p className="text-[11px] text-zinc-500 font-mono">
                  [{diceRollResult.individualDice.join(' + ')}]
                </p>
              </div>
            </div>
          ) : (
            <div className="text-center text-zinc-500 text-xs font-mono">
              Press "Roll Betrayal Dice" to tumble the dice
            </div>
          )}
        </div>

        {/* Roll Action Button */}
        <button
          onClick={handleRoll}
          disabled={isRolling}
          className="w-full py-3 px-6 bg-gradient-to-r from-amber-700 via-amber-600 to-amber-700 hover:from-amber-600 hover:to-amber-600 active:scale-95 text-white font-gothic text-sm font-bold rounded-xl border border-amber-400/50 shadow-xl flex items-center justify-center gap-2 transition-all cursor-pointer"
        >
          <Dices className="w-5 h-5 text-amber-200" />
          Roll {diceCount} Betrayal Dice
        </button>

      </div>
    </div>
  );
};
