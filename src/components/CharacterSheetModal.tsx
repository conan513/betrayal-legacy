import React from 'react';
import { useGame } from '../context/GameContext';
import { Character, TraitTrack } from '../types/game';
import { Plus, Minus, X, Shield, Skull, Award, Heart, Zap, Brain, BookOpen } from 'lucide-react';
import { soundManager } from '../utils/audio';

export const CharacterSheetModal: React.FC = () => {
  const {
    selectedCharacterForSheet,
    setSelectedCharacterForSheet,
    updateTrait,
    useItem,
    heirloomItem,
    tallyCard,
    openBleakJournalEntry,
    campaign,
    familiesHeirloomedThisChapter,
  } = useGame();

  if (!selectedCharacterForSheet) return null;

  const char = selectedCharacterForSheet;

  const traitIcons = {
    might: <Zap className="w-3.5 h-3.5 text-red-400" />,
    speed: <Heart className="w-3.5 h-3.5 text-emerald-400" />,
    sanity: <Brain className="w-3.5 h-3.5 text-blue-400" />,
    knowledge: <BookOpen className="w-3.5 h-3.5 text-amber-400" />,
  };

  const renderTraitTrack = (name: 'might' | 'speed' | 'sanity' | 'knowledge', track: TraitTrack) => {
    return (
      <div className="bg-zinc-950 p-2.5 rounded-xl border border-zinc-800 space-y-1.5">
        <div className="flex items-center justify-between text-xs">
          <span className="flex items-center gap-1.5 font-gothic uppercase font-bold text-zinc-300">
            {traitIcons[name]}
            {name}
          </span>
          <div className="flex items-center gap-1">
            <button
              onClick={() => {
                updateTrait(char.id, name, -1);
                soundManager.playStep();
              }}
              disabled={track.currentIndex <= 0}
              className="w-5 h-5 rounded bg-zinc-800 hover:bg-zinc-700 disabled:opacity-30 text-zinc-300 flex items-center justify-center text-xs"
            >
              <Minus className="w-3 h-3" />
            </button>
            <span className="font-mono font-bold text-sm text-amber-400 px-1">
              {track.values[track.currentIndex]}
            </span>
            <button
              onClick={() => {
                updateTrait(char.id, name, 1);
                soundManager.playStep();
              }}
              disabled={track.currentIndex >= track.values.length - 1}
              className="w-5 h-5 rounded bg-zinc-800 hover:bg-zinc-700 disabled:opacity-30 text-zinc-300 flex items-center justify-center text-xs"
            >
              <Plus className="w-3 h-3" />
            </button>
          </div>
        </div>

        {/* Values slider line */}
        <div className="flex items-center gap-1 overflow-x-auto py-1">
          {track.values.map((val, idx) => {
            const isCurrent = idx === track.currentIndex;
            const isStart = idx === track.startIndex;
            const isSkull = idx === 0;

            return (
              <div
                key={idx}
                onClick={() => {
                  const delta = idx - track.currentIndex;
                  updateTrait(char.id, name, delta);
                  soundManager.playStep();
                }}
                className={`flex-1 min-w-[20px] py-1 rounded text-center text-[10px] font-mono font-bold cursor-pointer transition-all border ${
                  isCurrent
                    ? 'bg-amber-600 text-white border-amber-400 shadow scale-105'
                    : isSkull
                      ? 'bg-red-950/60 border-red-900/60 text-red-500'
                      : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:bg-zinc-800'
                }`}
                title={isStart ? 'Starting Value' : isSkull ? 'Death Skull' : `Value: ${val}`}
              >
                {isSkull ? '☠' : val}
                {isStart && !isCurrent && (
                  <span className="block text-[8px] text-emerald-400 leading-none">▲</span>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4 animate-in fade-in duration-200">
      <div className="bg-zinc-900 border-2 border-zinc-700 rounded-2xl max-w-2xl w-full p-6 shadow-2xl text-zinc-100 flex flex-col relative max-h-[90vh] overflow-y-auto">
        
        {/* Close Button */}
        <button
          onClick={() => setSelectedCharacterForSheet(null)}
          className="absolute top-4 right-4 p-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-zinc-100 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Character Header */}
        <div className="flex flex-col sm:flex-row items-center gap-4 mb-5 pb-4 border-b border-zinc-800">
          <div 
            className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden border-2 shadow-xl flex-shrink-0 bg-zinc-950"
            style={{ borderColor: char.familyColor }}
          >
            <img
              src={char.imagePath}
              alt={char.name}
              className="w-full h-full object-cover"
            />
          </div>

          <div className="text-center sm:text-left flex-1">
            <div className="flex items-center justify-center sm:justify-start gap-2">
              <span 
                className="text-xs font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded text-white"
                style={{ backgroundColor: char.familyColor }}
              >
                {char.familyName}
              </span>
              <span className="text-xs text-zinc-400 font-mono">
                {char.era}
              </span>
            </div>
            <h2 className="text-2xl font-bold font-gothic text-amber-100 mt-1">
              {char.name}
            </h2>
            <p className="text-xs text-zinc-400 font-serif italic">
              Age: {char.age} • Hobby: {char.hobby} • Born: {char.birthday}
            </p>
          </div>
        </div>

        {/* Bio */}
        <p className="text-xs text-zinc-300 italic bg-zinc-950 p-3 rounded-xl border border-zinc-800 mb-5">
          "{char.bio}"
        </p>

        {/* 4 Trait Tracks */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5">
          {renderTraitTrack('might', char.traits.might)}
          {renderTraitTrack('speed', char.traits.speed)}
          {renderTraitTrack('sanity', char.traits.sanity)}
          {renderTraitTrack('knowledge', char.traits.knowledge)}
        </div>

        {/* Inventory Section */}
        <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-800">
          <div className="flex items-center justify-between mb-2">
            <h4 className="font-gothic text-sm font-bold text-amber-300 flex items-center gap-1.5">
              <Shield className="w-4 h-4 text-amber-500" />
              Inventory ({char.inventory.length} Cards)
            </h4>
          </div>

          {char.inventory.length === 0 ? (
            <p className="text-xs text-zinc-500 italic py-2">
              No items or omens held. Explore rooms with symbols to discover gear.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2">
              {char.inventory.map((item, idx) => (
                <div
                  key={`${item.id}_${idx}`}
                  className="bg-zinc-900 border border-zinc-800 p-2.5 rounded-lg flex flex-col justify-between gap-1.5 text-xs"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-zinc-200 font-gothic">{item.name}</span>
                      <span className={`text-[10px] font-mono uppercase px-1.5 py-0.5 rounded ${
                        item.type === 'omen' ? 'bg-red-950 text-red-300' : 'bg-amber-950 text-amber-300'
                      }`}>
                        {item.type}
                      </span>
                    </div>
                    <p className="text-zinc-400 text-[11px] mt-1 leading-snug">
                      {item.effect}
                    </p>
                    {item.heirloomFamily === char.familyId && (
                      <div className="mt-1 p-1.5 rounded bg-amber-950/40 border border-amber-600/40">
                        <span className="text-[10px] text-amber-400 font-bold block">
                          ★ Családi Ereklye Aktív!
                        </span>
                        {item.heirloomBonus && (
                          <span className="text-[10px] text-amber-200/90 italic block mt-0.5">
                            Bónusz: {item.heirloomBonus}
                          </span>
                        )}
                      </div>
                    )}
                    {item.heirloomFamily && item.heirloomFamily !== char.familyId && (
                      <span className="text-[10px] text-zinc-400 italic block mt-1">
                        (Más család ereklyéje: csak alaphatás érvényesül)
                      </span>
                    )}

                    {/* Tally Mark Boxes */}
                    {item.maxTallyMarks && (
                      <div className="mt-1.5 p-1.5 rounded bg-black/60 border border-zinc-800 flex items-center justify-between gap-1">
                        <div className="flex items-center gap-1">
                          {Array.from({ length: item.maxTallyMarks }).map((_, bIdx) => {
                            const isTicked = bIdx < (campaign.cardTallyMarks?.[item.id] || 0);
                            return (
                              <span
                                key={bIdx}
                                className={`w-4 h-4 rounded border text-[9px] flex items-center justify-center font-bold ${
                                  isTicked ? 'bg-red-950 border-red-500 text-red-400' : 'bg-zinc-950 border-zinc-800 text-transparent'
                                }`}
                              >
                                {isTicked ? '❌' : '·'}
                              </span>
                            );
                          })}
                        </div>
                        <button
                          onClick={() => tallyCard(item.id)}
                          className="px-1.5 py-0.5 rounded bg-zinc-800 hover:bg-zinc-700 text-amber-300 text-[9px] font-gothic font-bold border border-zinc-700"
                        >
                          +X
                        </button>
                      </div>
                    )}

                    {/* Bleak Journal Link */}
                    {item.bleakJournalEntry && (
                      <button
                        onClick={() => openBleakJournalEntry(item.bleakJournalEntry!)}
                        className="mt-1 text-[10px] text-amber-400 hover:text-amber-300 underline font-serif flex items-center gap-1"
                      >
                        📖 Bleak Journal Entry #{item.bleakJournalEntry}
                      </button>
                    )}
                  </div>

                  <div className="flex items-center gap-2 pt-1 border-t border-zinc-800/80">
                    <button
                      onClick={() => useItem(char.id, item.id)}
                      className="px-2 py-1 bg-amber-800 hover:bg-amber-700 text-amber-100 rounded text-[10px] font-gothic font-bold"
                    >
                      Use
                    </button>
                    {!item.heirloomFamily && (
                      <button
                        onClick={() => heirloomItem(item.id, char.familyId)}
                        disabled={familiesHeirloomedThisChapter[char.familyId]}
                        className={`px-2 py-1 rounded text-[10px] font-gothic flex items-center gap-1 transition-all ${
                          familiesHeirloomedThisChapter[char.familyId]
                            ? 'bg-zinc-900 text-zinc-500 border border-zinc-800 cursor-not-allowed'
                            : 'bg-zinc-800 hover:bg-zinc-700 text-amber-300 border border-amber-800/60'
                        }`}
                        title={
                          familiesHeirloomedThisChapter[char.familyId]
                            ? 'A családod ebben a fejezetben már választott egy Családi Ereklyét (max 1/fejezet)!'
                            : 'Családi ereklyévé avatás (max 1 tárgy fejezetenként)'
                        }
                      >
                        <Award className="w-3 h-3 text-amber-400" />
                        {familiesHeirloomedThisChapter[char.familyId] ? 'Fejezeti Keret Betelt' : 'Heirloom (1/Fejezet)'}
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
};
