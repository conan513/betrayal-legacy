import React, { useState } from 'react';
import { useGame } from '../context/GameContext';
import {
  Boxes,
  Lock,
  Unlock,
  Layers,
  Sparkles,
  Shield,
  Trash2,
  X,
  Search,
  BookOpen,
  DoorOpen,
  Calendar,
  AlertTriangle,
} from 'lucide-react';
import { soundManager } from '../utils/audio';

export const DeckInspectorModal: React.FC = () => {
  const {
    chapter,
    campaign,
    showDeckInspector,
    setShowDeckInspector,
    activeTilesDeck,
    lockedTilesDeck,
    activeEventsDeck,
    activeItemsDeck,
    activeOmensDeck,
    lockedPurgatoryDeck,
    unlockPurgatoryCard,
    isBasementUnlocked,
  } = useGame();

  const [activeTab, setActiveTab] = useState<'active' | 'purgatory' | 'retired' | 'heirlooms'>('active');
  const [cardFilterType, setCardFilterType] = useState<'all' | 'tiles' | 'events' | 'items' | 'omens'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  if (!showDeckInspector) return null;

  // Filter Active Cards
  const matchesSearch = (text: string) => text.toLowerCase().includes(searchQuery.toLowerCase());

  const filteredTiles = activeTilesDeck.filter(t => matchesSearch(t.name) || matchesSearch(t.flavor));
  const filteredEvents = activeEventsDeck.filter(e => matchesSearch(e.name) || matchesSearch(e.flavor));
  const filteredItems = activeItemsDeck.filter(i => matchesSearch(i.name) || matchesSearch(i.flavor));
  const filteredOmens = activeOmensDeck.filter(o => matchesSearch(o.name) || matchesSearch(o.flavor));

  const totalActiveCards = activeEventsDeck.length + activeItemsDeck.length + activeOmensDeck.length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md p-4 animate-in fade-in duration-200">
      <div className="bg-zinc-900 border-2 border-amber-900/90 rounded-2xl max-w-5xl w-full p-6 shadow-2xl text-zinc-100 flex flex-col relative max-h-[92vh] overflow-hidden">
        
        {/* Close Button */}
        <button
          onClick={() => setShowDeckInspector(false)}
          className="absolute top-4 right-4 p-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-zinc-100 transition-colors"
          title="Close Inspector"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="text-center mb-4 pb-3 border-b border-zinc-800">
          <div className="flex items-center justify-center gap-2 mb-1">
            <Boxes className="w-5 h-5 text-amber-500" />
            <span className="text-xs font-mono font-bold tracking-widest text-amber-400 uppercase">
              Betrayal Legacy Campaign Archive
            </span>
          </div>
          <h2 className="text-2xl font-bold font-gothic text-amber-100">
            Decks, Tiles & Purgatory Management
          </h2>
          <p className="text-xs text-zinc-400 mt-0.5">
            Current Era: <strong className="text-amber-300 font-gothic">{chapter.title} ({chapter.year})</strong>
            {chapter.id === 0 && (
              <span className="ml-2 px-2 py-0.5 rounded bg-amber-950/80 border border-amber-700/80 text-[10px] text-amber-300 font-mono">
                Pioneer Setup (1666) • Basement Floor Sealed
              </span>
            )}
          </p>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center justify-between gap-2 mb-4 border-b border-zinc-800 pb-2 flex-wrap">
          <div className="flex items-center gap-1.5 overflow-x-auto text-xs">
            <button
              onClick={() => setActiveTab('active')}
              className={`py-1.5 px-3 rounded-lg font-gothic font-bold flex items-center gap-1.5 transition-all border ${
                activeTab === 'active'
                  ? 'bg-amber-800 text-amber-100 border-amber-600 shadow'
                  : 'bg-zinc-800/60 hover:bg-zinc-800 text-zinc-400 border-zinc-700'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Active Decks ({activeTilesDeck.length} Tiles, {totalActiveCards} Cards)</span>
            </button>

            <button
              onClick={() => setActiveTab('purgatory')}
              className={`py-1.5 px-3 rounded-lg font-gothic font-bold flex items-center gap-1.5 transition-all border ${
                activeTab === 'purgatory'
                  ? 'bg-amber-800 text-amber-100 border-amber-600 shadow'
                  : 'bg-zinc-800/60 hover:bg-zinc-800 text-zinc-400 border-zinc-700'
              }`}
            >
              <Lock className="w-3.5 h-3.5 text-amber-400" />
              <span>Purgatory Box ({lockedPurgatoryDeck.length} Cards, {lockedTilesDeck.length} Tiles)</span>
            </button>

            <button
              onClick={() => setActiveTab('retired')}
              className={`py-1.5 px-3 rounded-lg font-gothic font-bold flex items-center gap-1.5 transition-all border ${
                activeTab === 'retired'
                  ? 'bg-amber-800 text-amber-100 border-amber-600 shadow'
                  : 'bg-zinc-800/60 hover:bg-zinc-800 text-zinc-400 border-zinc-700'
              }`}
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Buried / Retired ({(campaign.retiredCards || []).length + (campaign.retiredTiles || []).length})</span>
            </button>

            <button
              onClick={() => setActiveTab('heirlooms')}
              className={`py-1.5 px-3 rounded-lg font-gothic font-bold flex items-center gap-1.5 transition-all border ${
                activeTab === 'heirlooms'
                  ? 'bg-amber-800 text-amber-100 border-amber-600 shadow'
                  : 'bg-zinc-800/60 hover:bg-zinc-800 text-zinc-400 border-zinc-700'
              }`}
            >
              <Shield className="w-3.5 h-3.5" />
              <span>Family Heirlooms</span>
            </button>
          </div>

          {/* Search bar */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-zinc-500" />
            <input
              type="text"
              placeholder="Search cards & rooms..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="bg-zinc-950 border border-zinc-700 rounded-lg pl-8 pr-3 py-1 text-xs text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-amber-500"
            />
          </div>
        </div>

        {/* TAB 1: ACTIVE DECKS */}
        {activeTab === 'active' && (
          <div className="flex-1 overflow-y-auto pr-1 space-y-4">
            {/* Filter pills */}
            <div className="flex items-center gap-2 text-xs">
              <span className="text-zinc-400 font-mono">Show:</span>
              {[
                { id: 'all', label: 'All Active' },
                { id: 'tiles', label: `Tiles (${filteredTiles.length})` },
                { id: 'events', label: `Events (${filteredEvents.length})` },
                { id: 'items', label: `Items (${filteredItems.length})` },
                { id: 'omens', label: `Omens (${filteredOmens.length})` },
              ].map(f => (
                <button
                  key={f.id}
                  onClick={() => setCardFilterType(f.id as typeof cardFilterType)}
                  className={`px-2.5 py-1 rounded text-[11px] font-mono transition-colors ${
                    cardFilterType === f.id
                      ? 'bg-amber-600 text-black font-bold'
                      : 'bg-zinc-800 hover:bg-zinc-700 text-zinc-300'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            {/* Prologue Setup Banner */}
            {chapter.id === 0 && (
              <div className="bg-amber-950/40 border border-amber-800/80 p-3 rounded-xl flex items-start gap-2.5 text-xs">
                <AlertTriangle className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-amber-300 font-gothic">
                    1666 Prologue Component Pool
                  </h4>
                  <p className="text-zinc-300 mt-0.5 leading-relaxed">
                    According to Betrayal Legacy rules, the manor is being founded in an untouched primeval clearing.
                    The <strong>Basement floor is sealed</strong>, and no basement tiles or landings exist yet.
                    Only period-appropriate 1666 colonial cards (Flintlock, Salve, Holy Relic, etc.) are shuffled into the draw decks.
                    All future era components remain sealed in Purgatory.
                  </p>
                </div>
              </div>
            )}

            {/* Tiles Section */}
            {(cardFilterType === 'all' || cardFilterType === 'tiles') && (
              <div>
                <h3 className="text-xs uppercase tracking-wider font-mono font-bold text-amber-400 mb-2 flex items-center gap-1.5">
                  <DoorOpen className="w-3.5 h-3.5" />
                  Active Room Tile Stack ({filteredTiles.length} Available)
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {filteredTiles.map(tile => (
                    <div
                      key={`active_tile_${tile.index}`}
                      className="bg-zinc-950/80 border border-zinc-800 rounded-xl p-2.5 flex gap-2.5 items-start hover:border-zinc-700 transition-colors"
                    >
                      <img
                        src={`/assets/tiles/tile_${tile.index % 70}.webp`}
                        alt={tile.name}
                        className="w-14 h-14 rounded-lg object-cover border border-zinc-700 flex-shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <h4 className="font-bold font-gothic text-amber-200 text-xs truncate">
                            {tile.name}
                          </h4>
                          <span className={`text-[9px] font-mono px-1 rounded uppercase ${
                            tile.symbol === 'omen'
                              ? 'text-red-400 bg-red-950/80'
                              : tile.symbol === 'item'
                                ? 'text-amber-400 bg-amber-950/80'
                                : tile.symbol === 'event'
                                  ? 'text-purple-400 bg-purple-950/80'
                                  : 'text-zinc-400 bg-zinc-800'
                          }`}>
                            {tile.symbol}
                          </span>
                        </div>
                        <p className="text-[10px] text-zinc-400 line-clamp-2 mt-0.5">
                          {tile.flavor}
                        </p>
                        <div className="flex items-center gap-1 mt-1 text-[9px] text-zinc-500 font-mono">
                          <span>Floors: {tile.allowedFloors.join(', ')}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Items Section */}
            {(cardFilterType === 'all' || cardFilterType === 'items') && (
              <div>
                <h3 className="text-xs uppercase tracking-wider font-mono font-bold text-amber-400 mb-2 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  Active Item Cards ({filteredItems.length})
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {filteredItems.map(item => (
                    <div
                      key={item.id}
                      className="bg-zinc-950/80 border border-zinc-800 rounded-xl p-2.5 flex gap-2.5 items-start hover:border-zinc-700 transition-colors"
                    >
                      <img
                        src={item.imagePath}
                        alt={item.name}
                        className="w-14 h-14 rounded-lg object-cover border border-amber-900/60 flex-shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <h4 className="font-bold font-gothic text-amber-200 text-xs truncate">
                          {item.name}
                        </h4>
                        <p className="text-[10px] text-zinc-300 line-clamp-2 mt-0.5">
                          {item.effect}
                        </p>
                        {item.chapterIntro && (
                          <span className="text-[9px] text-amber-400/80 font-mono block mt-1">
                            {item.chapterIntro}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Omens Section */}
            {(cardFilterType === 'all' || cardFilterType === 'omens') && (
              <div>
                <h3 className="text-xs uppercase tracking-wider font-mono font-bold text-red-400 mb-2 flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 text-red-400" />
                  Active Omen Cards ({filteredOmens.length})
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {filteredOmens.map(omen => (
                    <div
                      key={omen.id}
                      className="bg-zinc-950/80 border border-red-950/60 rounded-xl p-2.5 flex gap-2.5 items-start hover:border-red-900/60 transition-colors"
                    >
                      <img
                        src={omen.imagePath}
                        alt={omen.name}
                        className="w-14 h-14 rounded-lg object-cover border border-red-900 flex-shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <h4 className="font-bold font-gothic text-red-300 text-xs truncate">
                          {omen.name}
                        </h4>
                        <p className="text-[10px] text-zinc-300 line-clamp-2 mt-0.5">
                          {omen.effect}
                        </p>
                        {omen.chapterIntro && (
                          <span className="text-[9px] text-red-400/80 font-mono block mt-1">
                            {omen.chapterIntro}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Events Section */}
            {(cardFilterType === 'all' || cardFilterType === 'events') && (
              <div>
                <h3 className="text-xs uppercase tracking-wider font-mono font-bold text-purple-400 mb-2 flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5 text-purple-400" />
                  Active Event Cards ({filteredEvents.length})
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {filteredEvents.map(evt => (
                    <div
                      key={evt.id}
                      className="bg-zinc-950/80 border border-zinc-800 rounded-xl p-2.5 flex gap-2.5 items-start hover:border-zinc-700 transition-colors"
                    >
                      <img
                        src={evt.imagePath}
                        alt={evt.name}
                        className="w-14 h-14 rounded-lg object-cover border border-purple-900/60 flex-shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <h4 className="font-bold font-gothic text-purple-200 text-xs truncate">
                          {evt.name}
                        </h4>
                        <p className="text-[10px] text-zinc-300 line-clamp-2 mt-0.5">
                          {evt.flavor}
                        </p>
                        <span className="text-[9px] text-purple-400 font-mono block mt-1">
                          Test: {evt.rollTrait?.toUpperCase()}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: PURGATORY BOX */}
        {activeTab === 'purgatory' && (
          <div className="flex-1 overflow-y-auto pr-1 space-y-4">
            <div className="bg-zinc-950 p-3 rounded-xl border border-zinc-800 text-xs text-zinc-300 flex items-start gap-3">
              <Lock className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="font-bold text-amber-300 font-gothic">
                  The Purgatory Box (Sealed Legacy Cards & Rooms)
                </h4>
                <p className="text-zinc-400 mt-0.5 leading-relaxed">
                  These components are locked away and will only enter the game when unlocked by a specific chapter setup,
                  Bleak Journal entry, or Haunt outcome.
                </p>
              </div>
            </div>

            {/* Locked Tiles (Basement & Advanced Era) */}
            <div>
              <h3 className="text-xs uppercase tracking-wider font-mono font-bold text-amber-400 mb-2 flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5" />
                Locked Rooms ({lockedTilesDeck.length} Unexcavated / Unbuilt)
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {lockedTilesDeck.map(tile => (
                  <div
                    key={`locked_tile_${tile.index}`}
                    className="bg-black/60 border border-zinc-800/80 rounded-xl p-2.5 flex gap-2.5 items-start opacity-75 hover:opacity-100 transition-opacity"
                  >
                    <div className="relative w-14 h-14 rounded-lg overflow-hidden flex-shrink-0 border border-zinc-800">
                      <img
                        src={`/assets/tiles/tile_${tile.index % 70}.webp`}
                        alt={tile.name}
                        className="w-full h-full object-cover filter grayscale"
                      />
                      <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                        <Lock className="w-4 h-4 text-amber-400" />
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-bold font-gothic text-zinc-300 text-xs truncate">
                        {tile.name}
                      </h4>
                      <span className="text-[10px] text-amber-400 font-mono block mt-0.5">
                        Unlocks in Chapter {tile.minChapter}
                      </span>
                      <p className="text-[9px] text-zinc-500 mt-1 italic">
                        {tile.unlockStoryNote || `Floor: ${tile.allowedFloors.join(', ')}`}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Locked Purgatory Cards */}
            <div>
              <h3 className="text-xs uppercase tracking-wider font-mono font-bold text-amber-400 mb-2 flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5" />
                Locked Purgatory Cards ({lockedPurgatoryDeck.length} Sealed Cards)
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {lockedPurgatoryDeck.map(card => (
                  <div
                    key={card.id}
                    className="bg-black/60 border border-zinc-800/80 rounded-xl p-2.5 flex gap-2.5 items-start"
                  >
                    <div className="relative w-14 h-14 rounded-lg overflow-hidden flex-shrink-0 border border-zinc-800">
                      <img
                        src={card.imagePath}
                        alt={card.name}
                        className="w-full h-full object-cover filter grayscale"
                      />
                      <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                        <Lock className="w-4 h-4 text-amber-400" />
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <h4 className="font-bold font-gothic text-zinc-300 text-xs truncate">
                          {card.name}
                        </h4>
                        {card.purgatoryNumber && (
                          <span className="text-[9px] font-mono px-1 rounded bg-zinc-800 text-amber-400">
                            #{card.purgatoryNumber}
                          </span>
                        )}
                      </div>
                      <p className="text-[10px] text-zinc-400 line-clamp-2 mt-0.5">
                        {card.effect}
                      </p>
                      <div className="flex items-center justify-between mt-2">
                        <span className="text-[9px] text-amber-400 font-mono">
                          Chapter {card.minChapter}+
                        </span>
                        {card.purgatoryNumber && (
                          <button
                            onClick={() => unlockPurgatoryCard(card.purgatoryNumber!)}
                            className="px-2 py-0.5 rounded bg-amber-900/80 hover:bg-amber-800 border border-amber-600 text-[10px] text-amber-200 font-mono flex items-center gap-1 transition-colors"
                          >
                            <Unlock className="w-3 h-3" />
                            Unseal Card
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: RETIRED / BURIED */}
        {activeTab === 'retired' && (
          <div className="flex-1 overflow-y-auto pr-1 space-y-4">
            <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-800 text-center">
              <Trash2 className="w-8 h-8 text-zinc-600 mx-auto mb-2" />
              <h3 className="font-bold font-gothic text-zinc-300 text-sm">
                Buried & Retired Game Components
              </h3>
              <p className="text-xs text-zinc-500 max-w-md mx-auto mt-1">
                In Betrayal Legacy, when a rule or card says to "Bury this card", it is banished permanently from future campaigns.
              </p>
            </div>

            {(!campaign.retiredCards?.length && !campaign.retiredTiles?.length && !campaign.destroyedCards?.length) ? (
              <div className="text-center py-8 text-xs text-zinc-500 font-mono">
                No cards or rooms have been destroyed or banished yet.
              </div>
            ) : (
              <div className="space-y-2">
                {campaign.destroyedCards?.map(cId => (
                  <div key={`destroyed_${cId}`} className="p-2.5 bg-red-950/40 border border-red-800 rounded-lg text-xs font-mono text-zinc-300 flex items-center justify-between">
                    <span className="font-bold flex items-center gap-1.5 text-red-200">
                      <span>✂️</span> {cId}
                    </span>
                    <span className="text-red-400 text-[10px] uppercase font-bold bg-red-950 px-2 py-0.5 rounded border border-red-700">
                      Torn Up & Destroyed
                    </span>
                  </div>
                ))}
                {campaign.retiredCards?.filter(cId => !campaign.destroyedCards?.includes(cId)).map(cId => (
                  <div key={`retired_${cId}`} className="p-2 bg-zinc-950 border border-zinc-800 rounded-lg text-xs font-mono text-zinc-400 flex items-center justify-between">
                    <span>Card ID: {cId}</span>
                    <span className="text-amber-400 text-[10px] uppercase font-bold">Permanently Buried</span>
                  </div>
                ))}
                {campaign.retiredTiles?.map(tName => (
                  <div key={tName} className="p-2 bg-zinc-950 border border-zinc-800 rounded-lg text-xs font-mono text-zinc-400 flex items-center justify-between">
                    <span>Room: {tName}</span>
                    <span className="text-red-400 text-[10px] uppercase font-bold">Permanently Sealed</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 4: FAMILY HEIRLOOMS */}
        {activeTab === 'heirlooms' && (
          <div className="flex-1 overflow-y-auto pr-1 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {Object.values(campaign.families).map(fam => (
                <div
                  key={fam.familyId}
                  className="bg-zinc-950 p-3 rounded-xl border border-zinc-800 text-xs"
                >
                  <div className="flex items-center gap-2 mb-2 pb-2 border-b border-zinc-800">
                    <div
                      className="w-4 h-4 rounded-full border border-white/40"
                      style={{ backgroundColor: fam.color }}
                    />
                    <h4 className="font-bold font-gothic text-sm text-zinc-200">
                      {fam.name}
                    </h4>
                  </div>
                  {fam.heirlooms.length === 0 ? (
                    <p className="text-[11px] text-zinc-500 italic font-mono">
                      No heirlooms bonded yet. When heirlooming an item, it begins each subsequent generation in this family’s hands.
                    </p>
                  ) : (
                    <ul className="space-y-1">
                      {fam.heirlooms.map((h, i) => (
                        <li key={i} className="text-amber-300 font-mono text-xs flex items-center gap-1.5">
                          <Sparkles className="w-3 h-3 text-amber-500" />
                          {h}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
