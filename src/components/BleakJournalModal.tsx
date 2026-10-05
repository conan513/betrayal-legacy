import React, { useState, useEffect } from 'react';
import { useGame } from '../context/GameContext';
import { CHAPTERS_DATA } from '../data/chaptersData';
import { BleakJournalEntry } from '../types/game';
import { BookOpen, Search, X, Feather, Sparkles, CheckCircle2, Scissors, KeyRound, Ghost } from 'lucide-react';
import { soundManager } from '../utils/audio';

export const BleakJournalModal: React.FC = () => {
  const {
    showBleakJournal,
    setShowBleakJournal,
    chapter,
    selectedBleakJournalEntry,
    setSelectedBleakJournalEntry,
    executeBleakJournalAction,
    campaign,
  } = useGame();

  const [searchNumber, setSearchNumber] = useState('');
  const [selectedChapterFilter, setSelectedChapterFilter] = useState<number | 'all'>('all');
  const [selectedEntry, setSelectedEntry] = useState<BleakJournalEntry | null>(
    selectedBleakJournalEntry || chapter.bleakJournalEntries[0] || null
  );
  const [actionDoneMap, setActionDoneMap] = useState<Record<number, boolean>>({});

  useEffect(() => {
    if (selectedBleakJournalEntry) {
      setSelectedEntry(selectedBleakJournalEntry);
    }
  }, [selectedBleakJournalEntry]);

  if (!showBleakJournal) return null;

  // Flatten all entries across chapters
  const allEntries: (BleakJournalEntry & { chapterTitle: string })[] = [];
  CHAPTERS_DATA.forEach(ch => {
    ch.bleakJournalEntries.forEach(entry => {
      allEntries.push({ ...entry, chapterTitle: ch.title });
    });
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const num = parseInt(searchNumber.trim(), 10);
    if (!isNaN(num)) {
      const found = allEntries.find(e => e.number === num);
      if (found) {
        setSelectedEntry(found);
        soundManager.playCardFlip();
      }
    }
  };

  const handleExecuteAction = (entryNumber: number) => {
    executeBleakJournalAction(entryNumber);
    setActionDoneMap(prev => ({ ...prev, [entryNumber]: true }));
    soundManager.playVictory();
  };

  // Check if action was already done (e.g., purgatory card is already unsealed or card destroyed)
  const isActionCompleted = (entry: BleakJournalEntry) => {
    if (actionDoneMap[entry.number]) return true;
    if (entry.actionRequired?.type === 'unseal_purgatory' && entry.actionRequired.purgatoryNumber) {
      return (campaign.unlockedPurgatoryCards || []).includes(entry.actionRequired.purgatoryNumber);
    }
    if (entry.actionRequired?.type === 'destroy_card' && entry.actionRequired.purgatoryNumber) {
      return (campaign.unlockedPurgatoryCards || []).includes(entry.actionRequired.purgatoryNumber);
    }
    return false;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md p-4 animate-in fade-in duration-200">
      <div className="bg-[#181512] border-2 border-[#5c4033] rounded-2xl max-w-2xl w-full p-5 sm:p-6 shadow-2xl text-[#e6d8c3] flex flex-col relative max-h-[92vh] overflow-hidden">
        
        {/* Close Button */}
        <button
          onClick={() => {
            setSelectedBleakJournalEntry(null);
            setShowBleakJournal(false);
          }}
          className="absolute top-4 right-4 p-1.5 rounded-lg bg-[#2b221b] hover:bg-[#3d3127] text-[#c4b39b] hover:text-[#f4ebe1] transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="text-center mb-4 pb-3 border-b border-[#3d3127]">
          <div className="flex items-center justify-center gap-2 mb-1">
            <Feather className="w-5 h-5 text-amber-600" />
            <span className="text-xs font-mono font-bold tracking-widest text-amber-500 uppercase">
              The Bleak Journal • Sivár Krónika
            </span>
          </div>
          <h2 className="text-2xl font-bold font-gothic text-amber-100">
            Chronicles of the Hill
          </h2>
          <p className="text-xs text-[#a89782] italic">
            Csak akkor olvasd el, ha egy kártya, szoba vagy fejezetszabály kifejezetten ide irányít!
          </p>
        </div>

        {/* Search Input for Entry Number & Chapter Filter */}
        <div className="flex flex-col sm:flex-row gap-2 mb-4">
          <form onSubmit={handleSearch} className="flex gap-2 flex-1">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#8c7864]" />
              <input
                type="number"
                placeholder="Bejegyzés Száma (pl. 1, 4, 8, 12, 13, 14, 22...)"
                value={searchNumber}
                onChange={e => setSearchNumber(e.target.value)}
                className="w-full bg-[#241c16] border border-[#4a3a2d] rounded-xl py-2 pl-9 pr-3 text-xs text-[#f5ebe1] placeholder-[#786653] focus:outline-none focus:border-amber-600 font-mono"
              />
            </div>
            <button
              type="submit"
              className="py-2 px-4 bg-amber-900 hover:bg-amber-800 text-amber-100 font-gothic font-bold text-xs rounded-xl border border-amber-700 shadow"
            >
              Keresés
            </button>
          </form>

          {/* Chapter Filter */}
          <select
            value={selectedChapterFilter}
            onChange={e => setSelectedChapterFilter(e.target.value === 'all' ? 'all' : Number(e.target.value))}
            className="bg-[#241c16] border border-[#4a3a2d] rounded-xl px-3 py-2 text-xs text-amber-300 font-mono focus:outline-none focus:border-amber-600"
          >
            <option value="all">📚 Minden Fejezet (Összes Bejegyzés)</option>
            {CHAPTERS_DATA.map(ch => (
              <option key={ch.id} value={ch.id}>
                {ch.title} ({ch.year})
              </option>
            ))}
          </select>
        </div>

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col md:flex-row gap-4 overflow-hidden">
          {/* Quick List for Filtered Chapter */}
          <div className="w-full md:w-64 bg-[#201813] p-3 rounded-xl border border-[#3d3127] overflow-y-auto max-h-48 md:max-h-full">
            <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-amber-400 mb-2 truncate">
              {selectedChapterFilter === 'all'
                ? 'Összes Fejezet'
                : CHAPTERS_DATA.find(c => c.id === selectedChapterFilter)?.title || chapter.title}
            </h4>
            <div className="space-y-1">
              {(selectedChapterFilter === 'all'
                ? allEntries
                : (CHAPTERS_DATA.find(c => c.id === selectedChapterFilter)?.bleakJournalEntries || [])
              ).map(entry => (
                <button
                  key={entry.number}
                  onClick={() => {
                    setSelectedEntry(entry);
                    soundManager.playCardFlip();
                  }}
                  className={`w-full text-left p-2 rounded-lg text-xs font-gothic transition-all ${
                    selectedEntry?.number === entry.number
                      ? 'bg-amber-950 text-amber-200 border border-amber-700 shadow font-bold'
                      : 'hover:bg-[#2e231c] text-[#c4b39b]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-amber-500 font-bold block text-[10px]">
                      Entry #{entry.number}
                    </span>
                    {'chapterTitle' in entry && (
                      <span className="text-[9px] text-[#8c7864] font-mono truncate max-w-[90px]">
                        {(entry as any).chapterTitle.split(':')[0]}
                      </span>
                    )}
                  </div>
                  <span className="truncate block mt-0.5">
                    {entry.title.replace(/^Entry \d+:\s*/, '')}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Entry Reader View (Aged Parchment Style) */}
          <div className="flex-1 bg-[#251e17] border border-[#423325] rounded-xl p-4 sm:p-5 overflow-y-auto shadow-inner flex flex-col justify-between">
            {selectedEntry ? (
              <div className="space-y-4">
                <div className="border-b border-[#3d3127] pb-2">
                  <span className="text-xs font-mono font-bold text-amber-500 block uppercase">
                    Bleak Journal • Entry {selectedEntry.number}
                  </span>
                  <h3 className="text-lg font-bold font-gothic text-amber-100">
                    {selectedEntry.title}
                  </h3>
                </div>

                <p className="text-sm font-serif leading-relaxed text-[#f4ebe1] italic first-letter:text-3xl first-letter:font-bold first-letter:float-left first-letter:mr-2 first-letter:text-amber-400">
                  {selectedEntry.text}
                </p>

                {/* Legacy Action Command Panel */}
                {selectedEntry.actionRequired && (
                  <div className="mt-4 p-3.5 rounded-xl bg-[#1c1510] border-2 border-amber-800/80 shadow-lg space-y-2">
                    <div className="flex items-center gap-1.5 text-xs font-mono font-bold uppercase tracking-wider text-amber-400">
                      <Sparkles className="w-4 h-4 text-amber-500" />
                      <span>Örökség Utasítás (Legacy Action Required):</span>
                    </div>

                    <p className="text-xs text-[#d6c7b2]">
                      {selectedEntry.actionRequired.description}
                    </p>

                    <div className="pt-2">
                      {isActionCompleted(selectedEntry) ? (
                        <div className="flex items-center gap-2 text-emerald-400 font-gothic font-bold text-xs bg-emerald-950/60 border border-emerald-700/80 py-2 px-3 rounded-lg">
                          <CheckCircle2 className="w-4 h-4" />
                          <span>Ez az utasítás sikeresen végrehajtva a kampányban!</span>
                        </div>
                      ) : (
                        <button
                          onClick={() => handleExecuteAction(selectedEntry!.number)}
                          className="w-full py-2.5 px-4 bg-gradient-to-r from-amber-700 to-amber-600 hover:from-amber-600 hover:to-amber-500 text-amber-100 font-gothic font-bold text-xs rounded-xl shadow-lg border border-amber-500 flex items-center justify-center gap-2 transition-all active:scale-95"
                        >
                          {selectedEntry.actionRequired.type === 'destroy_card' && <Scissors className="w-4 h-4" />}
                          {selectedEntry.actionRequired.type === 'unseal_purgatory' && <KeyRound className="w-4 h-4" />}
                          {selectedEntry.actionRequired.type === 'ghost_token' && <Ghost className="w-4 h-4" />}
                          <span>{selectedEntry.actionRequired.buttonLabel}</span>
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center text-[#786653] italic text-xs py-8">
                Válassz ki egy bejegyzést balról, vagy írj be egy számot fent a Krónika megnyitásához.
              </div>
            )}

            <div className="pt-4 border-t border-[#3d3127] text-right">
              <span className="text-[10px] text-[#8c7864] font-mono">
                The Bleak Journal of Betrayal Legacy
              </span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
