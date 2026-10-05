import React, { useState } from 'react';
import { useGame } from '../context/GameContext';
import { rollBetrayalDice, DiceRollResult } from '../utils/dice';
import { soundManager } from '../utils/audio';
import { Skull, Sparkles, Shield, Dices, Award, Check, BookOpen, Scissors, CheckSquare } from 'lucide-react';

export const CardModal: React.FC = () => {
  const {
    pendingCard,
    setPendingCard,
    activePlayer,
    resolveEventCard,
    makeHauntRoll,
    heirloomItem,
    tallyCard,
    destroyCard,
    openBleakJournalEntry,
    campaign,
  } = useGame();

  const [rollResult, setRollResult] = useState<DiceRollResult | null>(null);
  const [hasRolled, setHasRolled] = useState(false);
  const [selectedHeirloomFamily, setSelectedHeirloomFamily] = useState(false);

  if (!pendingCard) return null;

  const currentTally = campaign.cardTallyMarks?.[pendingCard.id] || 0;
  const maxTally = pendingCard.maxTallyMarks || 0;
  const isDestroyed = (campaign.destroyedCards || []).includes(pendingCard.id) || pendingCard.isDestroyed;

  // Find if this card is heirloomed to any family in campaign
  const heirloomFamilyKey = Object.values(campaign.families).find(f => f.heirlooms.includes(pendingCard.name))?.familyId || pendingCard.heirloomFamily;
  const heirloomFamilyData = heirloomFamilyKey ? campaign.families[heirloomFamilyKey] : null;

  const handleRollCheck = () => {
    if (!pendingCard.rollTrait) return;
    const traitTrack = activePlayer.traits[pendingCard.rollTrait];
    const diceCount = traitTrack.values[traitTrack.currentIndex] || 3;

    const res = rollBetrayalDice(diceCount, pendingCard.rollTrait);
    setRollResult(res);
    setHasRolled(true);
    soundManager.playDiceRoll();
  };

  const handleCompleteEvent = () => {
    if (rollResult) {
      resolveEventCard(pendingCard, rollResult.total);
    } else {
      setPendingCard(null);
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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4 animate-in fade-in duration-200">
      <div className="bg-zinc-900 border-2 border-amber-900/90 rounded-2xl max-w-sm sm:max-w-md w-full p-6 shadow-2xl text-zinc-100 flex flex-col items-center text-center relative overflow-hidden">
        
        {/* Glow header according to card type */}
        <div 
          className={`absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-transparent ${
            pendingCard.type === 'omen' 
              ? 'via-red-500' 
              : pendingCard.type === 'item' 
                ? 'via-amber-400' 
                : 'via-purple-500'
          } to-transparent`} 
        />

        {/* Card Type Badge */}
        <div className="flex items-center gap-1.5 mb-2">
          {pendingCard.type === 'omen' && <Skull className="w-4 h-4 text-red-500" />}
          {pendingCard.type === 'item' && <Shield className="w-4 h-4 text-amber-500" />}
          {pendingCard.type === 'event' && <Sparkles className="w-4 h-4 text-purple-400" />}
          <span className={`text-xs font-mono font-bold uppercase tracking-widest ${
            pendingCard.type === 'omen' ? 'text-red-400' : pendingCard.type === 'item' ? 'text-amber-400' : 'text-purple-400'
          }`}>
            {pendingCard.type} Card
          </span>
        </div>

        <h2 className="text-xl font-bold font-gothic text-amber-100 mb-3">
          {pendingCard.name}
        </h2>

        {/* Card Visual Artwork */}
        <div className="w-44 h-64 rounded-xl overflow-hidden shadow-2xl border-2 border-zinc-700 my-2 bg-zinc-950 flex-shrink-0 relative">
          <img
            src={pendingCard.imagePath}
            alt={pendingCard.name}
            className="w-full h-full object-cover"
          />
          {heirloomFamilyData && (
            <div
              className="absolute top-2 right-2 px-2 py-1 rounded-md border shadow-lg flex items-center gap-1 backdrop-blur-sm animate-pulse"
              style={{
                backgroundColor: `${heirloomFamilyData.color}dd`,
                borderColor: '#fbbf24',
              }}
              title={`Családi Ereklye: Beragasztva a(z) ${heirloomFamilyData.name} krónikájába!`}
            >
              <Award className="w-3.5 h-3.5 text-amber-300" />
              <span className="text-[10px] font-mono font-bold text-amber-100 uppercase">
                {heirloomFamilyData.name.split(' ')[0]} Címer
              </span>
            </div>
          )}
        </div>

        {/* Flavor & Mechanics */}
        <div className="w-full bg-zinc-950/90 rounded-xl p-3.5 border border-zinc-800 my-3 text-left space-y-2 text-xs">
          <p className="text-zinc-300 italic">
            "{pendingCard.flavor}"
          </p>

          <p className="text-amber-200 font-semibold pt-1 border-t border-zinc-800">
            {pendingCard.effect}
          </p>

          {/* Tally Mark Boxes (Betrayal Legacy X-elős lapok) */}
          {maxTally > 0 && (
            <div className="bg-black/50 p-2.5 rounded-lg border border-amber-900/60 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1">
                  <CheckSquare className="w-3.5 h-3.5 text-amber-500" />
                  Örökség Mezők (Tally Boxes):
                </span>
                <span className="text-[10px] font-mono text-zinc-400">
                  {currentTally} / {maxTally}
                </span>
              </div>

              {/* Box Checkmarks */}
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
            <p className="text-amber-400 text-[11px] bg-amber-950/40 border border-amber-900/60 p-1.5 rounded">
              ★ <strong>Heirloom Bonus:</strong> {pendingCard.heirloomBonus}
            </p>
          )}

          {/* Event Trait Check Section */}
          {pendingCard.type === 'event' && pendingCard.rollTrait && (
            <div className="mt-3 pt-2 border-t border-zinc-800">
              {!hasRolled ? (
                <div className="flex flex-col items-center gap-2">
                  <p className="text-zinc-400 text-center">
                    Must roll <strong className="text-amber-300 uppercase">{pendingCard.rollTrait}</strong> ({
                      activePlayer.traits[pendingCard.rollTrait].values[
                        activePlayer.traits[pendingCard.rollTrait].currentIndex
                      ]
                    } dice)
                  </p>
                  <button
                    onClick={handleRollCheck}
                    className="w-full py-2 bg-purple-900 hover:bg-purple-800 active:scale-95 text-purple-100 font-gothic font-bold rounded-lg border border-purple-600 flex items-center justify-center gap-2 transition-all shadow"
                  >
                    <Dices className="w-4 h-4" />
                    Roll {pendingCard.rollTrait.toUpperCase()} Check
                  </button>
                </div>
              ) : rollResult ? (
                <div className="bg-zinc-900 border border-purple-800/80 rounded-lg p-2.5 text-center space-y-1">
                  <div className="flex items-center justify-center gap-2">
                    <span className="text-zinc-400 text-xs">Dice Result:</span>
                    <span className="font-mono text-base font-bold text-amber-300">
                      [{rollResult.individualDice.join(' + ')}] = {rollResult.total}
                    </span>
                  </div>
                  <p className="text-[11px] text-zinc-200 font-medium">
                    {rollResult.total >= (pendingCard.rollThresholds?.high.min || 4) ? (
                      <span className="text-emerald-400 font-bold">✓ Success: {pendingCard.rollThresholds?.high.effect}</span>
                    ) : rollResult.total >= (pendingCard.rollThresholds?.mid?.min || 2) ? (
                      <span className="text-amber-300">{pendingCard.rollThresholds?.mid?.effect}</span>
                    ) : (
                      <span className="text-red-400 font-bold">✗ Failure: {pendingCard.rollThresholds?.low?.effect}</span>
                    )}
                  </p>
                </div>
              ) : null}
            </div>
          )}
        </div>

        {/* Modal Action Controls */}
        <div className="w-full flex items-center gap-2 mt-1">
          {pendingCard.type === 'event' ? (
            <button
              onClick={handleCompleteEvent}
              disabled={pendingCard.rollTrait && !hasRolled}
              className={`w-full py-2.5 px-4 font-gothic text-xs font-bold rounded-xl border flex items-center justify-center gap-2 transition-all shadow-lg ${
                pendingCard.rollTrait && !hasRolled
                  ? 'bg-zinc-800 border-zinc-700 text-zinc-500 cursor-not-allowed'
                  : 'bg-amber-800 hover:bg-amber-700 active:scale-95 text-amber-100 border-amber-600'
              }`}
            >
              <Check className="w-4 h-4" />
              Resolve & Continue
            </button>
          ) : pendingCard.type === 'item' ? (
            <div className="w-full flex flex-col gap-2">
              <button
                onClick={handleCloseItemOrOmen}
                className="w-full py-2.5 px-4 bg-amber-800 hover:bg-amber-700 active:scale-95 text-amber-100 font-gothic text-xs font-bold rounded-xl border border-amber-600 flex items-center justify-center gap-2 transition-all shadow-lg"
              >
                <Check className="w-4 h-4" />
                Add to Inventory
              </button>

              <button
                onClick={() => {
                  heirloomItem(pendingCard.id, activePlayer.familyId);
                  setSelectedHeirloomFamily(true);
                }}
                disabled={selectedHeirloomFamily}
                className="w-full py-1.5 px-3 bg-zinc-800 hover:bg-zinc-700 text-amber-300 font-gothic text-[11px] rounded-lg border border-amber-800/60 flex items-center justify-center gap-1.5 transition-all"
              >
                <Award className="w-3.5 h-3.5 text-amber-400" />
                {selectedHeirloomFamily ? 'Heirloomed to Family!' : `Heirloom to ${activePlayer.familyName}`}
              </button>
            </div>
          ) : (
            <button
              onClick={handleCloseItemOrOmen}
              className="w-full py-2.5 px-4 bg-red-900 hover:bg-red-800 active:scale-95 text-red-100 font-gothic text-xs font-bold rounded-xl border border-red-600 flex items-center justify-center gap-2 transition-all shadow-lg"
            >
              <Skull className="w-4 h-4 text-red-400" />
              Accept Omen & Roll Haunt Check
            </button>
          )}
        </div>

      </div>
    </div>
  );
};
