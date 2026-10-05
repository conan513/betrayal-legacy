import React, { useState } from 'react';
import { useGame } from '../context/GameContext';
import { Character, FamilyId } from '../types/game';
import {
  Shield,
  Heart,
  Zap,
  Eye,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Bot,
  User,
  Skull,
  Award,
  Sparkles,
  Footprints,
  Maximize2,
  Package,
  Edit3,
  Check,
} from 'lucide-react';
import { soundManager } from '../utils/audio';

export const CharacterSidebar: React.FC = () => {
  const {
    players,
    activePlayer,
    playerPositions,
    tiles,
    moveRemaining,
    setSelectedCharacterForSheet,
    togglePlayerAI,
    makeAllPlayersAI,
    makeAllPlayersHuman,
    aiSpeed,
    setAISpeed,
    setCurrentFloor,
    hauntActive,
    setCharacterCustomName,
  } = useGame();

  const [collapsed, setCollapsed] = useState(false);
  const [editingFamily, setEditingFamily] = useState<FamilyId | null>(null);
  const [nameInput, setNameInput] = useState('');

  return (
    <aside
      className={`relative transition-all duration-300 ease-in-out flex flex-col border-r border-[#3a2d24] bg-[#14100d] text-[#e8ded1] z-30 select-none ${
        collapsed ? 'w-12' : 'w-72 sm:w-80'
      }`}
    >
      {/* Sidebar Header */}
      <div className="h-12 border-b border-[#3a2d24] flex items-center justify-between px-3 bg-[#1a1410]">
        {!collapsed && (
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-amber-500" />
            <span className="font-gothic font-bold text-xs uppercase tracking-wider text-amber-200">
              Telepesek & Hősök
            </span>
          </div>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="p-1 rounded-md hover:bg-[#2b221b] text-[#a89782] hover:text-[#f4ebe1] transition-colors ml-auto"
          title={collapsed ? 'Oldalsáv kinyitása' : 'Oldalsáv összecsukása'}
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>

      {/* Collapsed Compact State: Miniature portrait list */}
      {collapsed ? (
        <div className="flex-1 py-3 flex flex-col items-center gap-3 overflow-y-auto">
          {players.map(p => {
            const isTurn = p.id === activePlayer.id;
            return (
              <button
                key={p.id}
                onClick={() => setSelectedCharacterForSheet(p)}
                className={`relative w-8 h-8 rounded-full border-2 transition-all hover:scale-110 flex items-center justify-center ${
                  isTurn ? 'ring-2 ring-amber-400 scale-105 shadow-lg' : 'opacity-80'
                }`}
                style={{ borderColor: p.familyColor }}
                title={`${p.name} (${p.familyName}) - Részletes adatlap megnyitása`}
              >
                <img
                  src={p.imagePath}
                  alt={p.name}
                  className="w-full h-full rounded-full object-cover"
                />
                {p.isAI && (
                  <span className="absolute -bottom-1 -right-1 w-3.5 h-3.5 bg-cyan-950 border border-cyan-500 rounded-full flex items-center justify-center text-[7px] text-cyan-300 font-mono">
                    🤖
                  </span>
                )}
                {p.isDead && (
                  <span className="absolute inset-0 bg-black/70 rounded-full flex items-center justify-center text-[10px]">
                    💀
                  </span>
                )}
              </button>
            );
          })}
        </div>
      ) : (
        /* Expanded Full Characters List */
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Scrollable Player Cards */}
          <div className="flex-1 overflow-y-auto p-2.5 space-y-2.5">
            {players.map(player => {
              const isTurn = player.id === activePlayer.id;
              const pos = playerPositions[player.id];
              const room = tiles.find(
                t => t.x === pos?.x && t.y === pos?.y && t.floor === pos?.floor
              );

              // Current trait values
              const mightVal = player.traits.might.values[player.traits.might.currentIndex];
              const speedVal = player.traits.speed.values[player.traits.speed.currentIndex];
              const sanityVal = player.traits.sanity.values[player.traits.sanity.currentIndex];
              const knowVal = player.traits.knowledge.values[player.traits.knowledge.currentIndex];

              return (
                <div
                  key={player.id}
                  onClick={() => setSelectedCharacterForSheet(player)}
                  className={`group relative rounded-xl border p-2.5 cursor-pointer transition-all duration-200 text-xs ${
                    isTurn
                      ? 'bg-[#221a14] border-amber-600/80 shadow-md ring-1 ring-amber-500/40'
                      : 'bg-[#18130f] border-[#33271e] hover:border-[#4d3b2e] hover:bg-[#1e1713]'
                  } ${player.isDead ? 'opacity-50 grayscale' : ''}`}
                >
                  {/* Top Bar: Family, Name, AI Flag */}
                  <div className="flex items-start gap-2.5">
                    {/* Portrait Avatar */}
                    <div
                      className="w-10 h-10 rounded-lg overflow-hidden border flex-shrink-0 bg-black relative"
                      style={{ borderColor: player.familyColor }}
                    >
                      <img
                        src={player.imagePath}
                        alt={player.name}
                        className="w-full h-full object-cover"
                      />
                      {player.isDead && (
                        <div className="absolute inset-0 bg-black/75 flex items-center justify-center text-xs">
                          💀
                        </div>
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1">
                        <span
                          className="text-[9px] font-mono font-bold uppercase tracking-wider px-1.5 py-0.2 rounded text-white truncate max-w-[120px]"
                          style={{ backgroundColor: player.familyColor }}
                        >
                          {player.familyName.split(' ')[0]}
                        </span>

                        <div className="flex items-center gap-1">
                          {isTurn && (
                            <span className="text-[9px] font-mono font-bold text-amber-400 bg-amber-950/80 border border-amber-700/60 px-1 rounded uppercase">
                              Körön van
                            </span>
                          )}
                          <button
                            onClick={e => {
                              e.stopPropagation();
                              togglePlayerAI(player.id);
                            }}
                            className={`p-0.5 rounded text-[10px] font-mono transition-colors ${
                              player.isAI
                                ? 'text-cyan-400 hover:text-cyan-300'
                                : 'text-[#7e6d5b] hover:text-[#c7b7a5]'
                            }`}
                            title={player.isAI ? 'Átváltás emberi vezérlésre' : 'Átváltás AI vezérlésre'}
                          >
                            {player.isAI ? <Bot className="w-3.5 h-3.5" /> : <User className="w-3.5 h-3.5" />}
                          </button>
                        </div>
                      </div>

                      {editingFamily === player.familyId ? (
                        <div
                          className="flex items-center gap-1 mt-1"
                          onClick={e => e.stopPropagation()}
                        >
                          <input
                            type="text"
                            value={nameInput}
                            onChange={e => setNameInput(e.target.value)}
                            onKeyDown={e => {
                              if (e.key === 'Enter') {
                                setCharacterCustomName(player.familyId, nameInput);
                                setEditingFamily(null);
                              } else if (e.key === 'Escape') {
                                setEditingFamily(null);
                              }
                            }}
                            autoFocus
                            maxLength={28}
                            className="bg-[#120d0a] border border-amber-600 rounded px-1.5 py-0.5 text-xs text-amber-100 font-gothic font-bold w-full focus:outline-none"
                          />
                          <button
                            onClick={() => {
                              setCharacterCustomName(player.familyId, nameInput);
                              setEditingFamily(null);
                            }}
                            className="p-1 rounded bg-amber-800 text-amber-200 hover:bg-amber-700"
                            title="Név mentése"
                          >
                            <Check className="w-3 h-3" />
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center justify-between gap-1 mt-0.5">
                          <h4 className="font-gothic font-bold text-sm text-[#f5ebe1] truncate group-hover:text-amber-300 transition-colors">
                            {player.name}
                          </h4>
                          <button
                            onClick={e => {
                              e.stopPropagation();
                              setEditingFamily(player.familyId);
                              setNameInput(player.name);
                            }}
                            className="opacity-0 group-hover:opacity-100 p-0.5 text-[#8c7864] hover:text-amber-400 transition-opacity"
                            title="Hős átnevezése (Örökségi feljegyzés)"
                          >
                            <Edit3 className="w-3 h-3" />
                          </button>
                        </div>
                      )}

                      {player.isDead && (
                        <span className="text-[10px] text-red-400 font-mono italic block">
                          ⚰️ {player.deathCause || 'Elhunyt a házban'}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Room Location & Moves (if turn) */}
                  <div className="mt-2 pt-1.5 border-t border-[#2d221a] flex items-center justify-between text-[11px] text-[#a89782]">
                    <span
                      onClick={e => {
                        e.stopPropagation();
                        if (pos) setCurrentFloor(pos.floor);
                      }}
                      className="truncate max-w-[150px] font-serif hover:text-amber-300 transition-colors"
                      title={`Szoba: ${room?.name || 'Ismeretlen'} (${pos?.floor})`}
                    >
                      📍 {room?.name || 'Kezdő szoba'} ({pos?.floor?.[0]?.toUpperCase()})
                    </span>

                    {isTurn ? (
                      <span className="font-mono text-emerald-400 font-bold flex items-center gap-1">
                        <Footprints className="w-3 h-3" />
                        {moveRemaining} lépés
                      </span>
                    ) : (
                      <span className="text-[10px] text-[#786756] font-mono">
                        {player.inventory.length} tárgy
                      </span>
                    )}
                  </div>

                  {/* Public Trait Values Grid (4 Core Stats) */}
                  <div className="grid grid-cols-4 gap-1 mt-2 bg-[#120e0b] p-1.5 rounded-lg border border-[#2b2017]">
                    <div className="text-center" title="Might (Erő / Harc)">
                      <span className="text-[9px] font-mono text-[#8c7864] block">ERŐ</span>
                      <span className="font-mono font-bold text-red-400 text-xs">{mightVal}</span>
                    </div>
                    <div className="text-center" title="Speed (Gyorsaság / Lépések)">
                      <span className="text-[9px] font-mono text-[#8c7864] block">GYORS</span>
                      <span className="font-mono font-bold text-emerald-400 text-xs">{speedVal}</span>
                    </div>
                    <div className="text-center" title="Sanity (Elme épség)">
                      <span className="text-[9px] font-mono text-[#8c7864] block">ELME</span>
                      <span className="font-mono font-bold text-sky-400 text-xs">{sanityVal}</span>
                    </div>
                    <div className="text-center" title="Knowledge (Tudás / Rejtélyek)">
                      <span className="text-[9px] font-mono text-[#8c7864] block">TUDÁS</span>
                      <span className="font-mono font-bold text-purple-400 text-xs">{knowVal}</span>
                    </div>
                  </div>

                  {/* Miniature Inventory Preview */}
                  {player.inventory.length > 0 && (
                    <div className="mt-1.5 flex flex-wrap gap-1">
                      {player.inventory.map((item, idx) => (
                        <span
                          key={`${item.id}_${idx}`}
                          className={`text-[9px] px-1.5 py-0.5 rounded font-mono truncate max-w-[130px] border ${
                            item.type === 'omen'
                              ? 'bg-red-950/70 border-red-800 text-red-300'
                              : 'bg-[#292019] border-[#423326] text-[#c7b7a5]'
                          }`}
                          title={`${item.name} (${item.type.toUpperCase()})`}
                        >
                          {item.type === 'omen' ? '🩸' : '📦'} {item.name}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Bottom AI Controls & Speed Strip */}
          <div className="p-2.5 bg-[#17120e] border-t border-[#3a2d24] space-y-2">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-[#a89782] font-mono font-bold">AI Automatizálás</span>
              <button
                onClick={() => {
                  const allAI = players.every(p => p.isAI);
                  if (allAI) makeAllPlayersHuman();
                  else makeAllPlayersAI();
                }}
                className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold border transition-all ${
                  players.every(p => p.isAI)
                    ? 'bg-purple-950 border-purple-600 text-purple-200'
                    : 'bg-[#241c16] border-[#443528] text-[#a89782] hover:text-white'
                }`}
              >
                {players.every(p => p.isAI) ? 'Full AI: BE' : 'Mindenki AI'}
              </button>
            </div>

            {players.some(p => p.isAI) && (
              <div className="flex items-center justify-between bg-[#1f1712] p-1 rounded-lg border border-[#382b20] text-[10px]">
                <span className="text-[#8c7864] font-mono pl-1">Tempó:</span>
                <div className="flex gap-1">
                  {(['slow', 'normal', 'fast'] as const).map(spd => (
                    <button
                      key={spd}
                      onClick={() => setAISpeed(spd)}
                      className={`px-2 py-0.5 rounded font-mono font-bold uppercase transition-all ${
                        aiSpeed === spd
                          ? 'bg-amber-800 text-amber-100 shadow'
                          : 'text-[#7e6d5b] hover:text-[#d4c5b3]'
                      }`}
                    >
                      {spd === 'slow' ? '1x' : spd === 'normal' ? '1.5x' : '⚡ 3x'}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </aside>
  );
};
