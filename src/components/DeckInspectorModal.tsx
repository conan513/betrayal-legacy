import React, { useState, useMemo } from 'react';
import { useGame } from '../context/GameContext';
import { Card, RoomTile, Floor } from '../types/game';
import { EVENTS_DECK, ITEMS_DECK, OMENS_DECK, PURGATORY_DECK } from '../data/cardsData';
import { ROOM_TILES_DEFINITIONS, RoomTileDefinition } from '../data/tilesData';
import { INITIAL_FAMILIES } from '../data/charactersData';
import { soundManager } from '../utils/audio';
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
  AlertTriangle,
  Skull,
  Eye,
  CheckCircle2,
  MapPin,
  Tag,
  User,
  Compass,
  Filter,
} from 'lucide-react';

// Combined master list of all cards for reliable metadata lookup
const ALL_CARDS_CATALOG: Card[] = [
  ...EVENTS_DECK,
  ...ITEMS_DECK,
  ...OMENS_DECK,
  ...PURGATORY_DECK,
];

function lookupCard(idOrName: string): Card {
  const found = ALL_CARDS_CATALOG.find(
    c => c.id === idOrName || c.name.toLowerCase() === idOrName.toLowerCase()
  );
  if (found) return found;

  return {
    id: idOrName,
    index: 0,
    name: idOrName,
    type: 'event',
    flavor: 'A kastély múltjából végleg száműzött kártyalap.',
    effect: 'Ez a lap eltemetésre vagy megsemmisítésre került egy korábbi fejezet döntése miatt.',
    minChapter: 0,
    imagePath: '/assets/events/event_0.webp',
  };
}

function lookupTile(name: string): RoomTileDefinition {
  const found = ROOM_TILES_DEFINITIONS.find(
    t => t.name.toLowerCase() === name.toLowerCase()
  );
  if (found) return found;

  return {
    index: 999,
    name,
    allowedFloors: ['ground'],
    doors: { north: true, east: true, south: true, west: true },
    symbol: 'none',
    flavor: 'Véglegesen lezárt vagy beomlott helyiség.',
    specialRule: 'Ez a szoba végleg kikerült a kastély húzópaklijából.',
    minChapter: 0,
  };
}

export const DeckInspectorModal: React.FC = () => {
  const {
    chapter,
    campaign,
    showDeckInspector,
    setShowDeckInspector,
    activeTilesDeck,
    lockedTilesDeck,
    tiles: placedTilesOnBoard,
    activeEventsDeck,
    activeItemsDeck,
    activeOmensDeck,
    lockedPurgatoryDeck,
    unlockPurgatoryCard,
    players,
  } = useGame();

  const [activeTab, setActiveTab] = useState<'active' | 'retired' | 'purgatory' | 'in_play'>('active');
  const [activeSubFilter, setActiveSubFilter] = useState<'all' | 'events' | 'items' | 'omens' | 'deck_tiles' | 'board_tiles'>('all');
  const [retiredSubFilter, setRetiredSubFilter] = useState<'all' | 'cards' | 'tiles'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [floorFilter, setFloorFilter] = useState<'all' | Floor>('all');

  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && showDeckInspector) {
        setShowDeckInspector(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showDeckInspector, setShowDeckInspector]);

  if (!showDeckInspector) return null;

  const matchesSearch = (text?: string) => {
    if (!searchQuery.trim()) return true;
    if (!text) return false;
    return text.toLowerCase().includes(searchQuery.toLowerCase());
  };

  // 1. ACTIVE COMPONENTS
  const filteredActiveEvents = activeEventsDeck.filter(
    e => matchesSearch(e.name) || matchesSearch(e.flavor) || matchesSearch(e.effect)
  );

  const filteredActiveItems = activeItemsDeck.filter(
    i => matchesSearch(i.name) || matchesSearch(i.flavor) || matchesSearch(i.effect)
  );

  const filteredActiveOmens = activeOmensDeck.filter(
    o => matchesSearch(o.name) || matchesSearch(o.flavor) || matchesSearch(o.effect)
  );

  const filteredActiveTilesDeck = activeTilesDeck.filter(t => {
    const textMatch = matchesSearch(t.name) || matchesSearch(t.flavor) || matchesSearch(t.specialRule);
    const floorMatch = floorFilter === 'all' || t.allowedFloors.includes(floorFilter);
    return textMatch && floorMatch;
  });

  const filteredPlacedTiles = placedTilesOnBoard.filter(t => {
    const textMatch = matchesSearch(t.name) || matchesSearch(t.flavor) || matchesSearch(t.specialRule);
    const floorMatch = floorFilter === 'all' || t.floor === floorFilter;
    return textMatch && floorMatch;
  });

  // 2. RETIRED / BANISHED COMPONENTS
  const allRetiredCardIds = Array.from(
    new Set([...(campaign.retiredCards || []), ...(campaign.destroyedCards || [])])
  );
  const retiredCards = allRetiredCardIds.map(id => ({
    card: lookupCard(id),
    isDestroyed: (campaign.destroyedCards || []).includes(id),
  })).filter(item =>
    matchesSearch(item.card.name) || matchesSearch(item.card.flavor) || matchesSearch(item.card.effect)
  );

  const retiredTiles = (campaign.retiredTiles || []).map(name => lookupTile(name)).filter(
    t => matchesSearch(t.name) || matchesSearch(t.flavor)
  );

  // 3. PURGATORY (LOCKED)
  const filteredLockedPurgatoryCards = lockedPurgatoryDeck.filter(
    c => matchesSearch(c.name) || matchesSearch(c.flavor) || matchesSearch(c.effect)
  );

  const filteredLockedTiles = lockedTilesDeck.filter(
    t => matchesSearch(t.name) || matchesSearch(t.flavor) || matchesSearch(t.unlockStoryNote)
  );

  // Total counts
  const totalActiveCards = activeEventsDeck.length + activeItemsDeck.length + activeOmensDeck.length;
  const totalRetiredCount = allRetiredCardIds.length + (campaign.retiredTiles || []).length;
  const totalPurgatoryCount = lockedPurgatoryDeck.length + lockedTilesDeck.length;

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/90 backdrop-blur-md p-3 sm:p-5 animate-in fade-in duration-200 select-none">
      <div className="bg-[#14100c] border-2 border-amber-900/90 rounded-2xl max-w-6xl w-full p-4 sm:p-6 shadow-[0_0_80px_rgba(0,0,0,0.9)] text-[#e8ded1] flex flex-col relative max-h-[94vh] overflow-hidden">
        
        {/* Close Button */}
        <button
          onClick={() => {
            soundManager.playStep();
            setShowDeckInspector(false);
          }}
          className="absolute top-4 right-4 p-2 rounded-xl bg-[#241a13] hover:bg-[#33241b] text-[#a89782] hover:text-white transition-colors cursor-pointer border border-[#3d2b1f] z-10"
          title="Ablak bezárása"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="text-center mb-4 pb-3 border-b border-[#2e2118] relative">
          <div className="flex items-center justify-center gap-2 mb-1">
            <Boxes className="w-5 h-5 text-amber-500" />
            <span className="text-[11px] font-mono font-bold tracking-widest text-amber-400 uppercase">
              Betrayal Legacy • Pakli & Lap Archívum
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold font-gothic text-amber-100">
            Kártyacsomagok, Szobák & Kikerült Lapok Áttekintése
          </h2>
          <div className="flex items-center justify-center gap-2 mt-1 flex-wrap text-xs text-[#a89782]">
            <span>Aktuális fejezet: <strong className="text-amber-300 font-gothic">{chapter.title} ({chapter.year})</strong></span>
            {chapter.id === 0 && (
              <span className="px-2 py-0.5 rounded bg-amber-950/80 border border-amber-700/80 text-[10px] text-amber-300 font-mono">
                Telepes Mód (1666) • Pince és Ómen pakli lezárva (Hivatalos szabály)
              </span>
            )}
          </div>
        </div>

        {/* Primary Tab Navigation */}
        <div className="flex items-center justify-between gap-2 mb-3 border-b border-[#2e2118] pb-2 flex-wrap">
          <div className="flex items-center gap-1.5 overflow-x-auto text-xs py-1">
            <button
              onClick={() => {
                setActiveTab('active');
                soundManager.playCardFlip();
              }}
              className={`py-1.5 px-3 rounded-xl font-gothic font-bold flex items-center gap-1.5 transition-all border cursor-pointer ${
                activeTab === 'active'
                  ? 'bg-gradient-to-r from-amber-900 to-amber-800 text-amber-100 border-amber-500 shadow-md'
                  : 'bg-[#1b140f] hover:bg-[#251b14] text-[#8c7864] hover:text-white border-[#382b20]'
              }`}
            >
              <Layers className="w-3.5 h-3.5 text-amber-400" />
              <span>Aktív Játékban Lévő Lapok ({totalActiveCards} Kártya, {activeTilesDeck.length} Szoba)</span>
            </button>

            <button
              onClick={() => {
                setActiveTab('retired');
                soundManager.playCardFlip();
              }}
              className={`py-1.5 px-3 rounded-xl font-gothic font-bold flex items-center gap-1.5 transition-all border cursor-pointer ${
                activeTab === 'retired'
                  ? 'bg-gradient-to-r from-red-950 to-red-900 text-red-100 border-red-600 shadow-md'
                  : 'bg-[#1b140f] hover:bg-[#251b14] text-[#8c7864] hover:text-white border-[#382b20]'
              }`}
            >
              <Trash2 className="w-3.5 h-3.5 text-red-400" />
              <span>Véglegesen Kikerült Lapok ({totalRetiredCount})</span>
            </button>

            <button
              onClick={() => {
                setActiveTab('purgatory');
                soundManager.playCardFlip();
              }}
              className={`py-1.5 px-3 rounded-xl font-gothic font-bold flex items-center gap-1.5 transition-all border cursor-pointer ${
                activeTab === 'purgatory'
                  ? 'bg-gradient-to-r from-cyan-950 to-cyan-900 text-cyan-100 border-cyan-600 shadow-md'
                  : 'bg-[#1b140f] hover:bg-[#251b14] text-[#8c7864] hover:text-white border-[#382b20]'
              }`}
            >
              <Lock className="w-3.5 h-3.5 text-cyan-400" />
              <span>Purgatórium Doboz ({totalPurgatoryCount})</span>
            </button>

            <button
              onClick={() => {
                setActiveTab('in_play');
                soundManager.playCardFlip();
              }}
              className={`py-1.5 px-3 rounded-xl font-gothic font-bold flex items-center gap-1.5 transition-all border cursor-pointer ${
                activeTab === 'in_play'
                  ? 'bg-gradient-to-r from-purple-950 to-purple-900 text-purple-100 border-purple-600 shadow-md'
                  : 'bg-[#1b140f] hover:bg-[#251b14] text-[#8c7864] hover:text-white border-[#382b20]'
              }`}
            >
              <Shield className="w-3.5 h-3.5 text-purple-400" />
              <span>Játékosok Kézben Lévő Lapjai & Ereklyék</span>
            </button>
          </div>

          {/* Quick Search */}
          <div className="relative min-w-[220px]">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-[#8c7864]" />
            <input
              type="text"
              placeholder="Keresés név, hatás vagy szöveg alapján..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full bg-[#1b140f] border border-[#382b20] focus:border-amber-500 rounded-xl pl-8 pr-7 py-1 text-xs text-[#e8ded1] placeholder-[#6b5847] focus:outline-none"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-xs text-zinc-400 hover:text-white"
              >
                ✕
              </button>
            )}
          </div>
        </div>

        {/* TAB 1: AKTÍV JÁTÉK PAKLIJA */}
        {activeTab === 'active' && (
          <div className="flex-1 overflow-y-auto pr-1 space-y-4">
            
            {/* Category Filter Pills */}
            <div className="flex items-center justify-between gap-2 flex-wrap bg-[#19120e] p-2 rounded-xl border border-[#2d2017]">
              <div className="flex items-center gap-1.5 flex-wrap text-xs">
                <span className="text-[#8c7864] font-mono text-[11px] mr-1">Kategória:</span>
                {[
                  { id: 'all', label: `Minden Aktív (${totalActiveCards + activeTilesDeck.length})` },
                  { id: 'events', label: `📜 Események (${filteredActiveEvents.length})` },
                  { id: 'items', label: `🎁 Tárgyak (${filteredActiveItems.length})` },
                  { id: 'omens', label: `💀 Ómenek (${filteredActiveOmens.length}${chapter.id === 0 ? ' - 1666-ban Nincs' : ''})` },
                  { id: 'deck_tiles', label: `🏰 Húzópakli Szobák (${filteredActiveTilesDeck.length})` },
                  { id: 'board_tiles', label: `📍 Lerakott Szobák a Táblán (${filteredPlacedTiles.length})` },
                ].map(pill => (
                  <button
                    key={pill.id}
                    onClick={() => {
                      setActiveSubFilter(pill.id as typeof activeSubFilter);
                      soundManager.playCardFlip();
                    }}
                    className={`px-2.5 py-1 rounded-lg text-xs font-mono transition-all cursor-pointer ${
                      activeSubFilter === pill.id
                        ? 'bg-amber-600 text-black font-extrabold shadow-sm'
                        : 'bg-[#241a13] hover:bg-[#33241b] text-[#a89782] hover:text-white border border-[#382b20]'
                    }`}
                  >
                    {pill.label}
                  </button>
                ))}
              </div>

              {/* Floor Filter for room tiles */}
              {(activeSubFilter === 'all' || activeSubFilter === 'deck_tiles' || activeSubFilter === 'board_tiles') && (
                <div className="flex items-center gap-1 text-[11px] font-mono">
                  <span className="text-[#8c7864]">Szint:</span>
                  {[
                    { id: 'all', label: 'Mind' },
                    { id: 'ground', label: 'Földszint' },
                    { id: 'upper', label: 'Emelet' },
                    { id: 'basement', label: 'Pince' },
                    { id: 'outside', label: 'Kültér' },
                  ].map(f => (
                    <button
                      key={f.id}
                      onClick={() => setFloorFilter(f.id as typeof floorFilter)}
                      className={`px-1.5 py-0.5 rounded text-[10px] ${
                        floorFilter === f.id
                          ? 'bg-amber-900 text-amber-200 border border-amber-600'
                          : 'bg-[#150f0c] text-[#8c7864] hover:text-white'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Sub-Section 1: Active Events */}
            {(activeSubFilter === 'all' || activeSubFilter === 'events') && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs uppercase tracking-wider font-mono font-bold text-purple-400 flex items-center gap-1.5">
                    <BookOpen className="w-4 h-4 text-purple-400" />
                    <span>Aktív Eseménykártyák a Pakliban ({filteredActiveEvents.length} lap)</span>
                  </h3>
                  <span className="text-[10px] font-mono text-[#8c7864]">
                    Szobákba lépéskor húzható era-események
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {filteredActiveEvents.map(evt => (
                    <div
                      key={evt.id}
                      className="bg-[#18110d] border border-purple-950/70 hover:border-purple-600/70 rounded-xl p-3 flex gap-3 items-start transition-all shadow-md group"
                    >
                      <div className="relative w-16 h-20 rounded-lg overflow-hidden flex-shrink-0 border border-purple-900/60 bg-black">
                        <img
                          src={evt.imagePath}
                          alt={evt.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                          onError={e => {
                            (e.currentTarget as HTMLImageElement).src = '/assets/events/event_0.webp';
                          }}
                        />
                        <span className="absolute bottom-0 inset-x-0 bg-purple-950/90 text-[9px] font-mono text-purple-200 text-center py-0.5">
                          ESEMÉNY
                        </span>
                      </div>

                      <div className="flex-1 min-w-0 space-y-1">
                        <div className="flex items-center justify-between">
                          <h4 className="font-bold font-gothic text-amber-100 text-xs truncate">
                            {evt.name}
                          </h4>
                          <span className="text-[9px] font-mono px-1 rounded bg-purple-950 text-purple-300">
                            #{evt.index}
                          </span>
                        </div>

                        <p className="text-[11px] text-[#a89782] italic leading-tight line-clamp-2">
                          „{evt.flavor}”
                        </p>

                        <p className="text-[11px] text-zinc-200 leading-snug pt-0.5 line-clamp-3">
                          {evt.effect}
                        </p>

                        <div className="flex items-center gap-2 pt-1 flex-wrap text-[10px] font-mono">
                          {evt.rollTrait && (
                            <span className="px-1.5 py-0.5 rounded bg-purple-900/60 text-purple-200 font-bold border border-purple-700/60">
                              🎲 Próba: {evt.rollTrait.toUpperCase()}
                            </span>
                          )}
                          {evt.stickerAction && (
                            <span className="px-1.5 py-0.5 rounded bg-amber-950/80 text-amber-300 border border-amber-700/80">
                              🏷️ {evt.stickerAction.label}
                            </span>
                          )}
                          {evt.minChapter !== undefined && (
                            <span className="text-[#8c7864]">Fejezet: {evt.minChapter}+</span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Sub-Section 2: Active Items */}
            {(activeSubFilter === 'all' || activeSubFilter === 'items') && (
              <div className="space-y-2 pt-2 border-t border-[#241a13]">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs uppercase tracking-wider font-mono font-bold text-amber-400 flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-amber-400" />
                    <span>Aktív Tárgykártyák a Pakliban ({filteredActiveItems.length} lap)</span>
                  </h3>
                  <span className="text-[10px] font-mono text-[#8c7864]">
                    Fegyverek, eszközök és ereklyék
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {filteredActiveItems.map(item => (
                    <div
                      key={item.id}
                      className="bg-[#18110d] border border-amber-950/70 hover:border-amber-600/70 rounded-xl p-3 flex gap-3 items-start transition-all shadow-md group"
                    >
                      <div className="relative w-16 h-20 rounded-lg overflow-hidden flex-shrink-0 border border-amber-800/60 bg-black">
                        <img
                          src={item.imagePath}
                          alt={item.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                          onError={e => {
                            (e.currentTarget as HTMLImageElement).src = '/assets/items/item_0.webp';
                          }}
                        />
                        <span className="absolute bottom-0 inset-x-0 bg-amber-950/90 text-[9px] font-mono text-amber-300 text-center py-0.5">
                          TÁRGY
                        </span>
                      </div>

                      <div className="flex-1 min-w-0 space-y-1">
                        <div className="flex items-center justify-between">
                          <h4 className="font-bold font-gothic text-amber-200 text-xs truncate">
                            {item.name}
                          </h4>
                          <span className="text-[9px] font-mono px-1 rounded bg-amber-950 text-amber-300">
                            #{item.index}
                          </span>
                        </div>

                        <p className="text-[11px] text-[#a89782] italic leading-tight line-clamp-2">
                          „{item.flavor}”
                        </p>

                        <p className="text-[11px] text-zinc-200 leading-snug pt-0.5 line-clamp-3">
                          {item.effect}
                        </p>

                        {item.chapterIntro && (
                          <span className="text-[10px] text-amber-400/90 font-mono block">
                            • {item.chapterIntro}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Sub-Section 3: Active Omens */}
            {(activeSubFilter === 'all' || activeSubFilter === 'omens') && (
              <div className="space-y-2 pt-2 border-t border-[#241a13]">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs uppercase tracking-wider font-mono font-bold text-red-400 flex items-center gap-1.5">
                    <Skull className="w-4 h-4 text-red-400" />
                    <span>Aktív Ómenkártyák a Pakliban ({filteredActiveOmens.length} lap)</span>
                  </h3>
                  <span className="text-[10px] font-mono text-[#8c7864]">
                    {chapter.id === 0 ? 'A Prológusban az Ómen pakli még inaktív (1. Fejezettől indul)' : 'Ómenhúzás kísértés-próbát vált ki'}
                  </span>
                </div>

                {filteredActiveOmens.length === 0 ? (
                  <div className="bg-[#18110d] border border-red-950/80 rounded-xl p-4 text-center space-y-2 my-1">
                    <Skull className="w-6 h-6 text-red-500 mx-auto opacity-70" />
                    <h4 className="font-gothic font-bold text-red-200 text-sm">
                      {chapter.id === 0 ? '1666 Telepes Prológus: Nincs Ómen pakli az asztalon' : 'Nincs aktív ómenkártya a pakliban'}
                    </h4>
                    <p className="text-xs text-[#a89782] max-w-xl mx-auto leading-relaxed">
                      {chapter.id === 0
                        ? 'A hivatalos Betrayal Legacy szabályok szerint a Prológus (1666) idején az Ómen kártyapakli még nem része a játéknak. Ha egy felfedezett szoba lapkáján Ómen szimbólum látható (pl. Konyha, Gyerekszoba), a játékosok Eseménykártyát húznak helyette. Az Ómen pakli az 1. Fejezettől (1689) aktiválódik!'
                        : 'Minden ómen kártya feloldatlan vagy eltemetett állapotban van.'}
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                    {filteredActiveOmens.map(omen => (
                      <div
                        key={omen.id}
                        className="bg-[#18110d] border border-red-950/70 hover:border-red-600/70 rounded-xl p-3 flex gap-3 items-start transition-all shadow-md group"
                      >
                        <div className="relative w-16 h-20 rounded-lg overflow-hidden flex-shrink-0 border border-red-900/70 bg-black">
                          <img
                            src={omen.imagePath}
                            alt={omen.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                            onError={e => {
                              (e.currentTarget as HTMLImageElement).src = '/assets/omens/omen_0.webp';
                            }}
                          />
                          <span className="absolute bottom-0 inset-x-0 bg-red-950/90 text-[9px] font-mono text-red-300 text-center py-0.5">
                            ÓMEN
                          </span>
                        </div>

                        <div className="flex-1 min-w-0 space-y-1">
                          <div className="flex items-center justify-between">
                            <h4 className="font-bold font-gothic text-red-200 text-xs truncate">
                              {omen.name}
                            </h4>
                            <span className="text-[9px] font-mono px-1 rounded bg-red-950 text-red-300">
                              #{omen.index}
                            </span>
                          </div>

                          <p className="text-[11px] text-[#a89782] italic leading-tight line-clamp-2">
                            „{omen.flavor}”
                          </p>

                          <p className="text-[11px] text-zinc-200 leading-snug pt-0.5 line-clamp-3">
                            {omen.effect}
                          </p>

                          {omen.chapterIntro && (
                            <span className="text-[10px] text-red-400/90 font-mono block">
                              • {omen.chapterIntro}
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Sub-Section 4: Active Room Tiles in Draw Stack */}
            {(activeSubFilter === 'all' || activeSubFilter === 'deck_tiles') && (
              <div className="space-y-2 pt-2 border-t border-[#241a13]">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs uppercase tracking-wider font-mono font-bold text-amber-400 flex items-center gap-1.5">
                    <DoorOpen className="w-4 h-4 text-amber-400" />
                    <span>Húzópakliban Lévő Szobák ({filteredActiveTilesDeck.length} db elérhető)</span>
                  </h3>
                  <span className="text-[10px] font-mono text-[#8c7864]">
                    Felfedezésre váró helyiségek
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {filteredActiveTilesDeck.map(tile => (
                    <div
                      key={`deck_tile_${tile.index}`}
                      className="bg-[#18110d] border border-[#382b20] hover:border-amber-700/70 rounded-xl p-3 flex gap-3 items-start transition-all shadow-md group"
                    >
                      <div className="relative w-16 h-16 rounded-lg overflow-hidden flex-shrink-0 border border-[#4a392b] bg-black">
                        <img
                          src={`/assets/tiles/tile_${tile.index % 70}.webp`}
                          alt={tile.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                          onError={e => {
                            (e.currentTarget as HTMLImageElement).src = '/assets/tiles/tile_0.webp';
                          }}
                        />
                        <span className={`absolute bottom-0 inset-x-0 text-[8px] font-mono text-center py-0.5 uppercase ${
                          tile.symbol === 'omen'
                            ? 'bg-red-950/90 text-red-300'
                            : tile.symbol === 'item'
                              ? 'bg-amber-950/90 text-amber-300'
                              : tile.symbol === 'event'
                                ? 'bg-purple-950/90 text-purple-300'
                                : 'bg-zinc-900/90 text-zinc-400'
                        }`}>
                          {tile.symbol}
                        </span>
                      </div>

                      <div className="flex-1 min-w-0 space-y-1">
                        <div className="flex items-center justify-between">
                          <h4 className="font-bold font-gothic text-amber-100 text-xs truncate">
                            {tile.name}
                          </h4>
                          <span className="text-[9px] font-mono text-[#8c7864]">
                            #{tile.index}
                          </span>
                        </div>

                        <p className="text-[10px] text-[#a89782] italic leading-tight line-clamp-2">
                          {tile.flavor}
                        </p>

                        {tile.specialRule && (
                          <p className="text-[10px] text-amber-300/90 leading-tight">
                            ★ {tile.specialRule}
                          </p>
                        )}

                        <div className="flex items-center gap-1 pt-1 flex-wrap text-[9px] font-mono">
                          <span className="text-[#8c7864]">Szintek:</span>
                          {tile.allowedFloors.map(f => (
                            <span key={f} className="px-1 rounded bg-[#241a13] border border-[#3d2b1f] text-amber-300 font-bold">
                              {f.toUpperCase()}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Sub-Section 5: Placed Tiles on the Board */}
            {(activeSubFilter === 'all' || activeSubFilter === 'board_tiles') && (
              <div className="space-y-2 pt-2 border-t border-[#241a13]">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs uppercase tracking-wider font-mono font-bold text-emerald-400 flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-emerald-400" />
                    <span>Már Felfedezett Szobák a Táblán ({filteredPlacedTiles.length} db)</span>
                  </h3>
                  <span className="text-[10px] font-mono text-[#8c7864]">
                    Jelenleg felépült kastélytérkép és aktív matricák
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {filteredPlacedTiles.map(tile => {
                    const hasTokens = tile.ghostToken || tile.plankToken || tile.passageToken || tile.bloodSigilToken || tile.crestToken || tile.fogToken;

                    return (
                      <div
                        key={tile.id}
                        className="bg-[#18110d] border border-emerald-950/80 hover:border-emerald-600/70 rounded-xl p-3 flex gap-3 items-start transition-all shadow-md group"
                      >
                        <div className="relative w-16 h-16 rounded-lg overflow-hidden flex-shrink-0 border border-emerald-900/60 bg-black">
                          <img
                            src={`/assets/tiles/tile_${tile.index % 70}.webp`}
                            alt={tile.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                            onError={e => {
                              (e.currentTarget as HTMLImageElement).src = '/assets/tiles/tile_0.webp';
                            }}
                          />
                          <span className="absolute bottom-0 inset-x-0 bg-emerald-950/90 text-[8px] font-mono text-emerald-300 text-center py-0.5 uppercase">
                            {tile.floor} [{tile.x},{tile.y}]
                          </span>
                        </div>

                        <div className="flex-1 min-w-0 space-y-1">
                          <div className="flex items-center justify-between">
                            <h4 className="font-bold font-gothic text-amber-100 text-xs truncate">
                              {tile.name}
                            </h4>
                            <span className="text-[9px] font-mono px-1 rounded bg-[#241a13] text-emerald-400 font-bold">
                              {tile.floor.toUpperCase()}
                            </span>
                          </div>

                          <p className="text-[10px] text-[#a89782] italic leading-tight line-clamp-1">
                            {tile.flavor}
                          </p>

                          {/* Active Stickers on this room tile */}
                          {hasTokens ? (
                            <div className="flex items-center gap-1 flex-wrap pt-1">
                              <span className="text-[9px] font-mono text-amber-400 font-bold">Matricák:</span>
                              {tile.fogToken && (
                                <span className="px-1.5 py-0.5 rounded bg-slate-900 text-slate-300 border border-slate-700 text-[9px] font-mono">
                                  🌫️ Köd
                                </span>
                              )}
                              {tile.ghostToken && (
                                <span className="px-1.5 py-0.5 rounded bg-purple-950 text-purple-200 border border-purple-700 text-[9px] font-mono">
                                  👻 Szellem
                                </span>
                              )}
                              {tile.passageToken && (
                                <span className="px-1.5 py-0.5 rounded bg-blue-950 text-blue-200 border border-blue-700 text-[9px] font-mono">
                                  🌀 Átjáró
                                </span>
                              )}
                              {tile.plankToken && (
                                <span className="px-1.5 py-0.5 rounded bg-amber-950 text-amber-200 border border-amber-700 text-[9px] font-mono">
                                  🪵 Torlasz
                                </span>
                              )}
                              {tile.bloodSigilToken && (
                                <span className="px-1.5 py-0.5 rounded bg-red-950 text-red-200 border border-red-700 text-[9px] font-mono">
                                  🩸 Vérpecsét
                                </span>
                              )}
                              {tile.crestToken && (
                                <span className="px-1.5 py-0.5 rounded bg-emerald-950 text-emerald-200 border border-emerald-700 text-[9px] font-mono">
                                  🛡️ {tile.crestToken.toUpperCase()} Címer
                                </span>
                              )}
                            </div>
                          ) : (
                            <span className="text-[9px] font-mono text-zinc-500 block pt-1">
                              Nincs ráhelyezett matrica
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

          </div>
        )}

        {/* TAB 2: VÉGLEGESEN KIKERÜLT LAPOK & SZOBÁK */}
        {activeTab === 'retired' && (
          <div className="flex-1 overflow-y-auto pr-1 space-y-4">
            
            {/* Header description banner */}
            <div className="bg-[#18110d] p-4 rounded-xl border border-red-950/80 flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-red-950/80 border border-red-700 flex items-center justify-center text-red-400 flex-shrink-0">
                <Trash2 className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h3 className="font-bold font-gothic text-red-200 text-sm">
                  Véglegesen Eltávolított & Eltemetett Játékelemek (Buried / Retired)
                </h3>
                <p className="text-xs text-[#a89782] leading-relaxed">
                  A Betrayal Legacy szabályai szerint, amikor egy kártya vagy szoba utasítása azt mondja: <em>„Temesd el ezt a kártyát” (Bury this card)</em> vagy <em>„Pusztítsd el” (Destroy/Tear up)</em>, a lap végleg kikerül a játékból, és a későbbi évszázadokban már nem kerülhet felhúzásra.
                </p>
              </div>
            </div>

            {/* Sub-Filter Pills */}
            <div className="flex items-center gap-2 text-xs">
              <span className="text-[#8c7864] font-mono">Megjelenítés:</span>
              {[
                { id: 'all', label: `Minden Kikerült Elem (${totalRetiredCount})` },
                { id: 'cards', label: `Kártyalapok (${retiredCards.length})` },
                { id: 'tiles', label: `Lezárt Szobák (${retiredTiles.length})` },
              ].map(f => (
                <button
                  key={f.id}
                  onClick={() => {
                    setRetiredSubFilter(f.id as typeof retiredSubFilter);
                    soundManager.playCardFlip();
                  }}
                  className={`px-2.5 py-1 rounded-lg text-xs font-mono transition-colors cursor-pointer ${
                    retiredSubFilter === f.id
                      ? 'bg-red-800 text-white font-bold shadow'
                      : 'bg-[#241a13] hover:bg-[#33241b] text-[#a89782] hover:text-white border border-[#382b20]'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            {totalRetiredCount === 0 ? (
              <div className="text-center py-16 bg-[#18110d] rounded-2xl border border-[#2e2118] space-y-2">
                <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto" />
                <h4 className="font-bold font-gothic text-amber-200 text-base">
                  Nincs Kikerült Lap
                </h4>
                <p className="text-xs text-[#8c7864] max-w-md mx-auto">
                  A jelenlegi játékban még egyetlen kártyalap vagy szoba sem lett eltemetve, elpusztítva vagy véglegesen lezárva.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                
                {/* 1. Retired Cards */}
                {(retiredSubFilter === 'all' || retiredSubFilter === 'cards') && (
                  <div className="space-y-2">
                    <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-red-400 flex items-center gap-1.5">
                      <Trash2 className="w-3.5 h-3.5 text-red-400" />
                      <span>Végleg Kikerült Kártyalapok ({retiredCards.length} db)</span>
                    </h4>

                    {retiredCards.length === 0 ? (
                      <p className="text-xs text-[#8c7864] italic">Nincs kikerült kártyalap.</p>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                        {retiredCards.map(({ card, isDestroyed }) => (
                          <div
                            key={`ret_card_${card.id}`}
                            className="bg-[#18110d] border border-red-950 hover:border-red-700 rounded-xl p-3 flex gap-3 items-start transition-all shadow-md relative overflow-hidden"
                          >
                            <div className="relative w-16 h-20 rounded-lg overflow-hidden flex-shrink-0 border border-red-900 bg-black">
                              <img
                                src={card.imagePath}
                                alt={card.name}
                                className="w-full h-full object-cover filter grayscale contrast-125 opacity-80"
                                onError={e => {
                                  (e.currentTarget as HTMLImageElement).src = '/assets/events/event_0.webp';
                                }}
                              />
                              <div className="absolute inset-0 bg-red-950/40 flex items-center justify-center">
                                <Trash2 className="w-5 h-5 text-red-400" />
                              </div>
                            </div>

                            <div className="flex-1 min-w-0 space-y-1">
                              <div className="flex items-center justify-between">
                                <h5 className="font-bold font-gothic text-red-200 text-xs truncate">
                                  {card.name}
                                </h5>
                                <span className={`text-[9px] font-mono px-1.5 py-0.5 rounded font-bold uppercase ${
                                  isDestroyed
                                    ? 'bg-red-950 text-red-300 border border-red-700'
                                    : 'bg-zinc-900 text-amber-300 border border-zinc-700'
                                }`}>
                                  {isDestroyed ? '✂️ Megsemmisítve' : '⚰️ Eltemetve'}
                                </span>
                              </div>

                              <p className="text-[11px] text-[#a89782] italic leading-tight line-clamp-2">
                                „{card.flavor}”
                              </p>

                              <p className="text-[11px] text-zinc-300 leading-snug line-clamp-2">
                                {card.effect}
                              </p>

                              <span className="text-[9px] text-red-400/80 font-mono block pt-0.5">
                                Típus: {card.type.toUpperCase()} • Kikerült a pakliból
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* 2. Retired Room Tiles */}
                {(retiredSubFilter === 'all' || retiredSubFilter === 'tiles') && (
                  <div className="space-y-2 pt-2 border-t border-[#241a13]">
                    <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-red-400 flex items-center gap-1.5">
                      <DoorOpen className="w-3.5 h-3.5 text-red-400" />
                      <span>Véglegesen Lezárt Szobák ({retiredTiles.length} db)</span>
                    </h4>

                    {retiredTiles.length === 0 ? (
                      <p className="text-xs text-[#8c7864] italic">Nincs véglegesen lezárt szoba.</p>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                        {retiredTiles.map(tile => (
                          <div
                            key={`ret_tile_${tile.name}`}
                            className="bg-[#18110d] border border-red-950 hover:border-red-700 rounded-xl p-3 flex gap-3 items-start transition-all shadow-md relative overflow-hidden"
                          >
                            <div className="relative w-16 h-16 rounded-lg overflow-hidden flex-shrink-0 border border-red-900 bg-black">
                              <img
                                src={`/assets/tiles/tile_${tile.index % 70}.webp`}
                                alt={tile.name}
                                className="w-full h-full object-cover filter grayscale contrast-125 opacity-75"
                                onError={e => {
                                  (e.currentTarget as HTMLImageElement).src = '/assets/tiles/tile_0.webp';
                                }}
                              />
                              <div className="absolute inset-0 bg-red-950/40 flex items-center justify-center">
                                <Lock className="w-5 h-5 text-red-400" />
                              </div>
                            </div>

                            <div className="flex-1 min-w-0 space-y-1">
                              <div className="flex items-center justify-between">
                                <h5 className="font-bold font-gothic text-red-200 text-xs truncate">
                                  {tile.name}
                                </h5>
                                <span className="text-[9px] font-mono px-1.5 py-0.5 rounded font-bold uppercase bg-red-950 text-red-300 border border-red-700">
                                  🔒 Lezárva
                                </span>
                              </div>

                              <p className="text-[10px] text-[#a89782] italic leading-tight line-clamp-2">
                                {tile.flavor}
                              </p>

                              <p className="text-[10px] text-zinc-300 leading-snug">
                                {tile.specialRule || 'Ez a szoba végleg le lett falazva a kastélyban.'}
                              </p>

                              <span className="text-[9px] text-[#8c7864] font-mono block">
                                Engedélyezett szintek voltak: {tile.allowedFloors.join(', ').toUpperCase()}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

              </div>
            )}

          </div>
        )}

        {/* TAB 3: PURGATÓRIUM DOBOZ */}
        {activeTab === 'purgatory' && (
          <div className="flex-1 overflow-y-auto pr-1 space-y-4">
            
            <div className="bg-[#18110d] p-4 rounded-xl border border-cyan-950/80 flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-cyan-950/80 border border-cyan-700 flex items-center justify-center text-cyan-400 flex-shrink-0">
                <Lock className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h3 className="font-bold font-gothic text-cyan-200 text-sm">
                  A Purgatórium Doboz (Zárolt Legacy Kártyák & Szobák)
                </h3>
                <p className="text-xs text-[#a89782] leading-relaxed">
                  Ezek a kártyák és szobák jelenleg még le vannak pecsételve a dobozban. Csak egy későbbi fejezet (pl. 1690, 1740, 1800), egy Bleak Journal naplóbejegyzés vagy egy Haunt kimenetelének utasítására kerülnek be a játék paklijába.
                </p>
              </div>
            </div>

            {/* Locked Purgatory Cards */}
            <div className="space-y-2">
              <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-cyan-400" />
                <span>Lepecsételt Purgatórium Kártyák ({filteredLockedPurgatoryCards.length} db)</span>
              </h4>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {filteredLockedPurgatoryCards.map(card => (
                  <div
                    key={card.id}
                    className="bg-[#18110d] border border-cyan-950/80 hover:border-cyan-600/70 rounded-xl p-3 flex gap-3 items-start transition-all shadow-md group"
                  >
                    <div className="relative w-16 h-20 rounded-lg overflow-hidden flex-shrink-0 border border-cyan-900 bg-black">
                      <img
                        src={card.imagePath}
                        alt={card.name}
                        className="w-full h-full object-cover filter grayscale contrast-125 opacity-70 group-hover:opacity-90 transition-opacity"
                        onError={e => {
                          (e.currentTarget as HTMLImageElement).src = '/assets/events/event_0.webp';
                        }}
                      />
                      <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                        <Lock className="w-5 h-5 text-cyan-400" />
                      </div>
                    </div>

                    <div className="flex-1 min-w-0 space-y-1">
                      <div className="flex items-center justify-between">
                        <h5 className="font-bold font-gothic text-zinc-200 text-xs truncate">
                          {card.name}
                        </h5>
                        {card.purgatoryNumber && (
                          <span className="text-[9px] font-mono px-1 rounded bg-cyan-950 text-cyan-300 font-bold border border-cyan-800">
                            #{card.purgatoryNumber}
                          </span>
                        )}
                      </div>

                      <p className="text-[11px] text-[#a89782] italic leading-tight line-clamp-2">
                        „{card.flavor}”
                      </p>

                      <p className="text-[11px] text-zinc-300 leading-snug line-clamp-2">
                        {card.effect}
                      </p>

                      <div className="flex items-center justify-between pt-1">
                        <span className="text-[10px] text-cyan-400 font-mono font-bold">
                          Fejezet {card.minChapter}+
                        </span>
                        {card.purgatoryNumber && (
                          <button
                            onClick={() => {
                              unlockPurgatoryCard(card.purgatoryNumber!);
                              soundManager.playVictory();
                            }}
                            className="px-2 py-0.5 rounded bg-cyan-950 hover:bg-cyan-900 border border-cyan-700 text-[10px] text-cyan-200 font-mono flex items-center gap-1 transition-colors cursor-pointer"
                            title="Kártya feloldása a pakliba"
                          >
                            <Unlock className="w-3 h-3" />
                            <span>Feloldás</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Locked Future Era Rooms (e.g. Basement) */}
            <div className="space-y-2 pt-2 border-t border-[#241a13]">
              <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-1.5">
                <DoorOpen className="w-3.5 h-3.5 text-cyan-400" />
                <span>Még Zárolt Szobák ({filteredLockedTiles.length} db - pl. Pince 1666-ban)</span>
              </h4>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {filteredLockedTiles.map(tile => (
                  <div
                    key={`locked_tile_${tile.index}`}
                    className="bg-[#18110d] border border-cyan-950/80 hover:border-cyan-600/70 rounded-xl p-3 flex gap-3 items-start transition-all shadow-md group"
                  >
                    <div className="relative w-16 h-16 rounded-lg overflow-hidden flex-shrink-0 border border-cyan-900 bg-black">
                      <img
                        src={`/assets/tiles/tile_${tile.index % 70}.webp`}
                        alt={tile.name}
                        className="w-full h-full object-cover filter grayscale contrast-125 opacity-70 group-hover:opacity-90 transition-opacity"
                        onError={e => {
                          (e.currentTarget as HTMLImageElement).src = '/assets/tiles/tile_0.webp';
                        }}
                      />
                      <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                        <Lock className="w-5 h-5 text-cyan-400" />
                      </div>
                    </div>

                    <div className="flex-1 min-w-0 space-y-1">
                      <div className="flex items-center justify-between">
                        <h5 className="font-bold font-gothic text-zinc-300 text-xs truncate">
                          {tile.name}
                        </h5>
                        <span className="text-[9px] font-mono text-cyan-400 font-bold">
                          Fejezet {tile.minChapter}+
                        </span>
                      </div>

                      <p className="text-[10px] text-[#a89782] italic leading-tight line-clamp-2">
                        {tile.flavor}
                      </p>

                      <p className="text-[10px] text-cyan-300/90 leading-tight">
                        {tile.unlockStoryNote || `Engedélyezett szintek: ${tile.allowedFloors.join(', ').toUpperCase()}`}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}

        {/* TAB 4: JÁTÉKOSOK KÉZBEN LÉVŐ LAPJAI & CSALÁDI EREKLYÉK */}
        {activeTab === 'in_play' && (
          <div className="flex-1 overflow-y-auto pr-1 space-y-4">
            
            {/* 1. Players Current Inventory */}
            <div className="space-y-2">
              <h3 className="text-xs uppercase tracking-wider font-mono font-bold text-amber-400 flex items-center gap-1.5">
                <User className="w-4 h-4 text-amber-400" />
                <span>Játékosok Kezében Lévő Tárgyak & Ómenek</span>
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {players.map(player => (
                  <div
                    key={player.id}
                    className="bg-[#18110d] border border-[#382b20] rounded-xl p-3 space-y-2 shadow-md"
                    style={{ borderLeftColor: INITIAL_FAMILIES[player.familyId]?.color || '#b45309', borderLeftWidth: '4px' }}
                  >
                    <div className="flex items-center gap-2 pb-2 border-b border-[#291f17]">
                      <div className="w-7 h-7 rounded-lg overflow-hidden border border-[#4a392b] bg-black">
                        <img src={player.imagePath} alt={player.name} className="w-full h-full object-cover" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-bold font-gothic text-amber-100 text-xs truncate">
                          {player.name}
                        </h4>
                        <span className="text-[10px] font-mono text-[#8c7864]">
                          {player.familyName} ({player.inventory.length} lap nála)
                        </span>
                      </div>
                    </div>

                    {player.inventory.length === 0 ? (
                      <p className="text-[11px] text-[#8c7864] italic font-mono py-2 text-center">
                        Nincs kártya a felszerelésében.
                      </p>
                    ) : (
                      <div className="space-y-1.5">
                        {player.inventory.map((card, idx) => (
                          <div
                            key={`${card.id}_${idx}`}
                            className="bg-[#241a13] p-2 rounded-lg border border-[#3d2b1f] flex items-center gap-2"
                          >
                            <img
                              src={card.imagePath}
                              alt={card.name}
                              className="w-8 h-10 rounded object-cover border border-[#4a392b] flex-shrink-0"
                            />
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between">
                                <h5 className="font-bold font-gothic text-xs text-amber-200 truncate">
                                  {card.name}
                                </h5>
                                <span className={`text-[8px] font-mono px-1 rounded uppercase ${
                                  card.type === 'omen' ? 'bg-red-950 text-red-300' : 'bg-amber-950 text-amber-300'
                                }`}>
                                  {card.type}
                                </span>
                              </div>
                              <p className="text-[10px] text-zinc-300 truncate">
                                {card.effect}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* 2. Family Heirlooms */}
            <div className="space-y-2 pt-2 border-t border-[#241a13]">
              <h3 className="text-xs uppercase tracking-wider font-mono font-bold text-purple-400 flex items-center gap-1.5">
                <Shield className="w-4 h-4 text-purple-400" />
                <span>Családi Örökölt Ereklyék (Family Heirlooms)</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {Object.values(campaign.families).map(fam => (
                  <div
                    key={fam.familyId}
                    className="bg-[#18110d] p-3 rounded-xl border border-[#382b20] space-y-2"
                    style={{ borderLeftColor: fam.color, borderLeftWidth: '4px' }}
                  >
                    <div className="flex items-center justify-between pb-1.5 border-b border-[#291f17]">
                      <h4 className="font-bold font-gothic text-xs text-amber-100">
                        {fam.name}
                      </h4>
                      <span className="text-[10px] font-mono text-purple-300 font-bold">
                        {fam.heirlooms.length} ereklye
                      </span>
                    </div>

                    {fam.heirlooms.length === 0 ? (
                      <p className="text-[11px] text-[#8c7864] italic font-mono py-1">
                        Még nem kötöttek ereklyét ehhez a családhoz.
                      </p>
                    ) : (
                      <div className="space-y-1">
                        {fam.heirlooms.map((hName, idx) => (
                          <div key={idx} className="flex items-center gap-1.5 text-xs text-amber-300 font-mono bg-[#241a13] px-2 py-1 rounded border border-[#3d2b1f]">
                            <Sparkles className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />
                            <span className="truncate">{hName}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}

        {/* Modal Footer Summary Strip */}
        <div className="mt-3 pt-3 border-t border-[#2e2118] flex items-center justify-between text-[11px] font-mono text-[#8c7864] flex-wrap gap-2">
          <div className="flex items-center gap-3">
            <span>Összes Esemény: <strong className="text-purple-300">{activeEventsDeck.length}</strong></span>
            <span>Tárgyak: <strong className="text-amber-300">{activeItemsDeck.length}</strong></span>
            <span>Ómenek: <strong className="text-red-300">{activeOmensDeck.length}</strong></span>
            <span>Szobapakli: <strong className="text-amber-200">{activeTilesDeck.length}</strong></span>
            <span>Lerakva: <strong className="text-emerald-300">{placedTilesOnBoard.length}</strong></span>
            <span>Kikerült: <strong className="text-red-400">{totalRetiredCount}</strong></span>
          </div>

          <button
            onClick={() => {
              soundManager.playStep();
              setShowDeckInspector(false);
            }}
            className="px-4 py-1.5 rounded-xl bg-amber-900/80 hover:bg-amber-800 border border-amber-600 text-amber-100 font-gothic font-bold text-xs cursor-pointer transition-colors"
          >
            Bezárás ✕
          </button>
        </div>

      </div>
    </div>
  );
};
