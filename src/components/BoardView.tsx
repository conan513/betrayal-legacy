import React, { useState, useRef, useEffect } from 'react';
import { useGame } from '../context/GameContext';
import { RoomTile, Floor } from '../types/game';
import { areRoomsConnectedByDoors } from '../data/tilesData';
import { INITIAL_FAMILIES } from '../data/charactersData';
import {
  ZoomIn,
  ZoomOut,
  Maximize2,
  Ghost,
  Sparkles,
  Footprints,
  ArrowUpRight,
  DoorOpen,
  ArrowRight,
  ShieldAlert,
  Video,
  VideoOff,
  Tag,
  Flame,
  Layers,
  Shield,
  Skull,
} from 'lucide-react';

export const BoardView: React.FC = () => {
  const {
    currentFloor,
    setCurrentFloor,
    tiles,
    players,
    activePlayer,
    monsters,
    moveRemaining,
    moveToTile,
    useFloorTransition,
    exploreDoor,
    drawCard,
    setSelectedCharacterForSheet,
    setShowStickerModal,
    executeRoomSpecialAction,
    useSecretPassage,
    communeWithGhost,
    restAtPlankBarricade,
    communeWithBloodSigil,
    playerPositions,
    activePlayerPosition,
    activePlayerTile,
    isBasementUnlocked,
    triggerCombatModal,
    isCameraFollowing,
    setIsCameraFollowing,
    omenCount,
    endTurn,
    pendingCard,
    pendingTile,
  } = useGame();

  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStart = useRef({ x: 0, y: 0 });

  // Filter tiles for the active floor
  const floorTiles = tiles.filter(t => t.floor === currentFloor);

  const TILE_SIZE = 160;
  const GAP = 12;

  // Center on active player
  const centerOnActivePlayer = () => {
    if (activePlayerPosition) {
      if (activePlayerPosition.floor !== currentFloor) {
        setCurrentFloor(activePlayerPosition.floor);
      }
      const px = -(activePlayerPosition.x * (TILE_SIZE + GAP));
      const py = -(activePlayerPosition.y * (TILE_SIZE + GAP));
      setPan({ x: px, y: py });
      setZoom(1);
    } else {
      setPan({ x: 0, y: 0 });
      setZoom(1);
    }
  };

  // Smooth camera follow when active player moves, active player changes, or floor changes
  useEffect(() => {
    if (isCameraFollowing && activePlayerPosition) {
      // If active player is on a different floor, follow them automatically!
      if (activePlayerPosition.floor !== currentFloor) {
        setCurrentFloor(activePlayerPosition.floor);
      }
      const px = -(activePlayerPosition.x * (TILE_SIZE + GAP));
      const py = -(activePlayerPosition.y * (TILE_SIZE + GAP));
      setPan({ x: px, y: py });
    }
  }, [
    activePlayerPosition?.x,
    activePlayerPosition?.y,
    activePlayerPosition?.floor,
    activePlayer.id,
    currentFloor,
    isCameraFollowing,
    setCurrentFloor,
  ]);

  const handleMouseDown = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest('.interactive-btn')) return;
    setIsDragging(true);
    dragStart.current = { x: e.clientX - pan.x, y: e.clientY - pan.y };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    setPan({
      x: e.clientX - dragStart.current.x,
      y: e.clientY - dragStart.current.y,
    });
  };

  const handleMouseUp = () => setIsDragging(false);

  // Find unexplored adjacent doorways accessible by the ACTIVE PLAYER from their CURRENT ROOM
  interface ActiveExplorationSpot {
    x: number;
    y: number;
    dir: 'north' | 'east' | 'south' | 'west';
    parentTile: RoomTile;
  }

  const activeExplorationSpots: ActiveExplorationSpot[] = [];

  if (activePlayerTile && activePlayerPosition.floor === currentFloor) {
    const directions: { dir: 'north' | 'east' | 'south' | 'west'; dx: number; dy: number }[] = [
      { dir: 'north', dx: 0, dy: -1 },
      { dir: 'east', dx: 1, dy: 0 },
      { dir: 'south', dx: 0, dy: 1 },
      { dir: 'west', dx: -1, dy: 0 },
    ];

    directions.forEach(({ dir, dx, dy }) => {
      if (activePlayerTile.doors[dir]) {
        const targetX = activePlayerTile.x + dx;
        const targetY = activePlayerTile.y + dy;
        const neighbor = floorTiles.find(t => t.x === targetX && t.y === targetY);
        if (!neighbor) {
          activeExplorationSpots.push({
            x: targetX,
            y: targetY,
            dir,
            parentTile: activePlayerTile,
          });
        }
      }
    });
  }

  return (
    <div
      className="relative flex-1 w-full h-[calc(100vh-120px)] bg-zinc-950 overflow-hidden cursor-grab active:cursor-grabbing border border-zinc-800 shadow-inner select-none"
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
    >
      {/* Table Background Grid Texture */}
      <div 
        className="absolute inset-0 opacity-20 pointer-events-none"
        style={{
          backgroundImage: `radial-gradient(circle at 50% 50%, #3f3f46 1px, transparent 1px)`,
          backgroundSize: '36px 36px',
        }}
      />

      {/* Floating View Controls */}
      <div className="absolute top-4 right-4 z-20 flex flex-col gap-2 bg-zinc-900/95 border border-zinc-700/80 p-1.5 rounded-xl shadow-2xl backdrop-blur-md">
        <button
          onClick={() => setZoom(z => Math.min(1.8, z + 0.15))}
          className="interactive-btn p-2 hover:bg-zinc-800 rounded-lg text-zinc-300 hover:text-amber-300 transition-colors"
          title="Zoom In"
        >
          <ZoomIn className="w-4 h-4" />
        </button>
        <button
          onClick={() => setZoom(z => Math.max(0.4, z - 0.15))}
          className="interactive-btn p-2 hover:bg-zinc-800 rounded-lg text-zinc-300 hover:text-amber-300 transition-colors"
          title="Zoom Out"
        >
          <ZoomOut className="w-4 h-4" />
        </button>
        <button
          onClick={centerOnActivePlayer}
          className="interactive-btn p-2 hover:bg-zinc-800 rounded-lg text-zinc-300 hover:text-amber-300 transition-colors"
          title="Center on Active Player"
        >
          <Maximize2 className="w-4 h-4" />
        </button>
        <button
          onClick={() => setIsCameraFollowing(!isCameraFollowing)}
          className={`interactive-btn p-2 rounded-lg transition-all ${
            isCameraFollowing
              ? 'bg-amber-950 text-amber-300 border border-amber-600/80 shadow'
              : 'hover:bg-zinc-800 text-zinc-500 hover:text-zinc-300'
          }`}
          title={isCameraFollowing ? 'Kamera követés aktív: Automatikusan követi a lépő karaktert (Kattints a kikapcsoláshoz)' : 'Kamera követés kikapcsolva (Kattints a bekapcsoláshoz)'}
        >
          {isCameraFollowing ? <Video className="w-4 h-4 text-amber-400" /> : <VideoOff className="w-4 h-4" />}
        </button>
        <button
          onClick={() => setShowStickerModal(true)}
          className="interactive-btn p-2 hover:bg-zinc-800 rounded-lg text-amber-400 hover:text-amber-200 transition-colors border border-amber-900/50"
          title="Örökség Matricák (Sticker Book): Helyezz el Szellem, Deszka, Átjáró vagy Családi Címer matricát a szobákra!"
        >
          <Tag className="w-4 h-4" />
        </button>
      </div>

      {/* Interactive Card Decks Widget (Top Left) */}
      <div className="absolute top-4 left-4 z-20 flex items-center gap-2 bg-[#141210]/90 border border-zinc-700/80 p-2 rounded-2xl shadow-2xl backdrop-blur-md">
        <div className="flex items-center gap-1.5 px-2 text-[10px] font-mono uppercase text-zinc-400 font-bold border-r border-zinc-800 hidden sm:flex">
          <Layers className="w-3.5 h-3.5 text-amber-500" />
          <span>Paklik:</span>
        </div>

        {/* Event Deck */}
        <button
          onClick={() => drawCard('event')}
          className="interactive-btn flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-purple-950/60 hover:bg-purple-900/80 border border-purple-700/70 text-purple-200 hover:text-purple-100 text-xs font-gothic transition-all shadow-md group hover:scale-105 active:scale-95"
          title="Húzz egy Eseménykártyát (Event Card)! A lap arccal lefelé érkezik a titokzatosság kedvéért."
        >
          <Sparkles className="w-3.5 h-3.5 text-purple-400 group-hover:animate-spin" />
          <span className="font-bold">Esemény</span>
        </button>

        {/* Item Deck */}
        <button
          onClick={() => drawCard('item')}
          className="interactive-btn flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-amber-950/60 hover:bg-amber-900/80 border border-amber-600/70 text-amber-200 hover:text-amber-100 text-xs font-gothic transition-all shadow-md group hover:scale-105 active:scale-95"
          title="Húzz egy Tárgykártyát (Item Card)! Találj fegyvert vagy családi ereklyét a kastélyban."
        >
          <Shield className="w-3.5 h-3.5 text-amber-400 group-hover:scale-110 transition-transform" />
          <span className="font-bold">Tárgy</span>
        </button>

        {/* Omen Deck */}
        <button
          onClick={() => drawCard('omen')}
          className="interactive-btn flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-red-950/70 hover:bg-red-900/90 border border-red-600/80 text-red-200 hover:text-red-100 text-xs font-gothic transition-all shadow-md group hover:scale-105 active:scale-95"
          title="Húzz egy Ómenkártyát (Omen Card)! Figyelem: azonnali Kísértetpróba (Haunt Roll) dobást von maga után!"
        >
          <Skull className="w-3.5 h-3.5 text-red-500 animate-pulse" />
          <span className="font-bold">Ómen ({omenCount})</span>
        </button>
      </div>

      {/* Floor & Discovery Watermark Banner */}
      <div className="absolute bottom-4 left-4 z-10 pointer-events-none flex items-center gap-3 bg-zinc-900/80 border border-zinc-800 px-3 py-1.5 rounded-lg backdrop-blur-sm">
        <span className="text-zinc-300 font-gothic text-xs tracking-wider uppercase flex items-center gap-1.5 font-bold">
          <DoorOpen className="w-3.5 h-3.5 text-amber-500" />
          {currentFloor} Floor
        </span>
        <span className="text-zinc-500 text-xs font-mono">•</span>
        <span className="text-zinc-400 text-xs font-mono">
          {floorTiles.length} Rooms
        </span>
        {activePlayerPosition.floor !== currentFloor && (
          <button
            onClick={() => setCurrentFloor(activePlayerPosition.floor)}
            className="pointer-events-auto interactive-btn ml-2 px-2 py-0.5 rounded bg-amber-950/80 border border-amber-600/70 text-[10px] text-amber-300 hover:bg-amber-900 font-mono transition-colors"
          >
            Go to {activePlayer.name} ({activePlayerPosition.floor})
          </button>
        )}
      </div>

      {/* World Map Container with smooth camera following transitions */}
      <div
        className="absolute w-full h-full flex items-center justify-center transition-transform duration-500 ease-out"
        style={{
          transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
          transformOrigin: 'center center',
        }}
      >
        <div className="relative">
          {/* Render Discovered Tiles */}
          {floorTiles.map(tile => {
            const left = tile.x * (TILE_SIZE + GAP);
            const top = tile.y * (TILE_SIZE + GAP);

            const isCurrentPlayerHere =
              activePlayerPosition.floor === currentFloor &&
              activePlayerPosition.x === tile.x &&
              activePlayerPosition.y === tile.y;

            // Check if this tile is directly adjacent and connected by doors to active player
            const isAdjacent =
              activePlayerTile &&
              activePlayerPosition.floor === currentFloor &&
              (Math.abs(tile.x - activePlayerTile.x) + Math.abs(tile.y - activePlayerTile.y) === 1);

            const isConnectedMove =
              isAdjacent &&
              activePlayerTile &&
              areRoomsConnectedByDoors(activePlayerTile, tile);

            // Players currently located on this tile
            const playersOnTile = players.filter(p => {
              if (p.id === activePlayer.id) return false;
              const pos = playerPositions[p.id] || { x: 0, y: 0, floor: 'ground' };
              return pos.x === tile.x && pos.y === tile.y && pos.floor === tile.floor && !p.isDead;
            });

            // Monsters on this tile
            const monstersOnTile = monsters.filter(
              m => m.x === tile.x && m.y === tile.y && m.floor === tile.floor
            );

            // Check if tile has a floor transition (stairs or doors)
            const isGrandStaircase = tile.floor === 'ground' && tile.name === 'Grand Staircase';
            const isUpperLanding = tile.floor === 'upper' && tile.name === 'Upper Landing';
            const isEntranceHall = tile.floor === 'ground' && tile.name === 'Entrance Hall';
            const isFrontSteps = tile.floor === 'outside' && tile.name.includes('Front Steps');
            const isBasementLanding = tile.floor === 'basement' && tile.name === 'Basement Landing';
            const isFoyer = tile.floor === 'ground' && tile.name === 'Foyer';

            return (
              <div
                key={tile.id}
                className={`absolute transition-all rounded-xl overflow-hidden shadow-2xl bg-zinc-900 group select-none ${
                  isCurrentPlayerHere
                    ? 'border-2 border-amber-400 ring-2 ring-amber-500/40 z-10'
                    : isConnectedMove
                      ? 'border-2 border-dashed border-emerald-500 hover:border-emerald-300 ring-2 ring-emerald-500/30 cursor-pointer'
                      : 'border-2 border-zinc-800 hover:border-zinc-600'
                }`}
                style={{
                  width: `${TILE_SIZE}px`,
                  height: `${TILE_SIZE}px`,
                  left: `${left}px`,
                  top: `${top}px`,
                }}
                onClick={() => {
                  if (isConnectedMove) {
                    moveToTile(tile);
                  }
                }}
              >
                {/* Tile Artwork Image with Rotation */}
                <div className="absolute inset-0 overflow-hidden">
                  <img
                    src={tile.imagePath}
                    alt={tile.name}
                    className="w-full h-full object-cover transition-transform duration-300"
                    style={{ transform: `rotate(${tile.rotation}deg)` }}
                    loading="lazy"
                  />
                </div>

                {/* Subtle vignette overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/25 pointer-events-none" />

                {/* Legacy Ghost Token */}
                {tile.ghostToken && (
                  <div 
                    className="absolute top-2 left-2 p-1 rounded-full bg-cyan-950/90 border border-cyan-400 text-cyan-300 animate-pulse shadow-lg z-10"
                    title="Ancestral Ghost haunts this room"
                  >
                    <Ghost className="w-3.5 h-3.5" />
                  </div>
                )}

                {/* Plank Token */}
                {tile.plankToken && (
                  <div 
                    className="absolute top-2 right-2 px-1.5 py-0.5 rounded bg-amber-900/90 border border-amber-600 text-[9px] font-bold text-amber-200 z-10"
                    title="Plank Barricade"
                  >
                    🪵 Plank
                  </div>
                )}

                {/* Secret Passage Token */}
                {tile.passageToken && (
                  <div 
                    className="absolute bottom-2 left-2 px-1.5 py-0.5 rounded bg-yellow-950/90 border border-yellow-500 text-[9px] font-bold text-yellow-300 z-10 shadow"
                    title="Secret Passage / Trapdoor"
                  >
                    🚪 Átjáró
                  </div>
                )}

                {/* Blood Sigil Token */}
                {tile.bloodSigilToken && (
                  <div 
                    className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded bg-red-950/90 border border-red-500 text-[9px] font-bold text-red-300 z-10 animate-pulse shadow"
                    title="Unholy Blood Sigil"
                  >
                    🩸 Vér Pecsét
                  </div>
                )}

                {/* Family Domain Crest Token */}
                {tile.crestToken && (
                  <div 
                    className="absolute top-2 left-10 px-1.5 py-0.5 rounded text-white text-[9px] font-mono font-bold z-10 border border-white/60 shadow"
                    style={{ backgroundColor: INITIAL_FAMILIES[tile.crestToken]?.color || '#10b981' }}
                    title={`Domain of ${INITIAL_FAMILIES[tile.crestToken]?.name}`}
                  >
                    🛡️ {INITIAL_FAMILIES[tile.crestToken]?.name.split(' ')[0]}
                  </div>
                )}

                {/* Fog Token Overlay */}
                {tile.fogToken && (
                  <div 
                    className="absolute inset-0 bg-zinc-400/15 pointer-events-none z-10 flex items-center justify-center backdrop-blur-[0.5px]"
                    title="Sűrű kénes köd lepi el a szobát"
                  >
                    <span className="text-[9px] font-mono font-bold text-zinc-300 bg-black/75 px-1.5 py-0.5 rounded border border-zinc-600 shadow">
                      🌫️ Köd
                    </span>
                  </div>
                )}

                {/* Doorway Thresholds (World Directions: North=Top, South=Bottom, East=Right, West=Left) */}
                <div className="absolute inset-0 pointer-events-none z-10">
                  {tile.doors.north && (
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-1.5 bg-amber-400/90 rounded-b shadow-[0_0_8px_rgba(251,191,36,0.6)]" />
                  )}
                  {tile.doors.south && (
                    <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-8 h-1.5 bg-amber-400/90 rounded-t shadow-[0_0_8px_rgba(251,191,36,0.6)]" />
                  )}
                  {tile.doors.east && (
                    <div className="absolute right-0 top-1/2 -translate-y-1/2 w-1.5 h-8 bg-amber-400/90 rounded-l shadow-[0_0_8px_rgba(251,191,36,0.6)]" />
                  )}
                  {tile.doors.west && (
                    <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1.5 h-8 bg-amber-400/90 rounded-r shadow-[0_0_8px_rgba(251,191,36,0.6)]" />
                  )}
                </div>

                {/* Valid Move Hover Indicator */}
                {isConnectedMove && (
                  <div className="absolute inset-0 bg-emerald-950/40 hover:bg-emerald-900/50 flex flex-col items-center justify-center gap-1 transition-all z-20">
                    <div className="w-7 h-7 rounded-full bg-emerald-600 text-white flex items-center justify-center shadow-lg animate-bounce">
                      <Footprints className="w-4 h-4" />
                    </div>
                    <span className="text-[10px] font-bold text-emerald-200 font-mono bg-black/70 px-1.5 py-0.5 rounded">
                      Move Here (1 Move)
                    </span>
                  </div>
                )}

                {/* Special Floor Transition Action Buttons when standing on Staircases / Thresholds */}
                {isCurrentPlayerHere && isGrandStaircase && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      useFloorTransition('upper', 0, 0, 'climbed the Grand Staircase to the Upper Landing');
                    }}
                    className="interactive-btn absolute top-2 inset-x-2 py-1 px-1.5 rounded bg-amber-900/95 hover:bg-amber-800 border border-amber-400 text-amber-100 text-[10px] font-gothic font-bold shadow-xl flex items-center justify-center gap-1 z-30 transition-transform active:scale-95"
                    title="Climb to Upper Floor"
                  >
                    <span>🪜 Climb to Upper Landing (1 Move)</span>
                  </button>
                )}

                {isCurrentPlayerHere && isUpperLanding && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      useFloorTransition('ground', 0, -2, 'descended the stairs to the Grand Staircase');
                    }}
                    className="interactive-btn absolute top-2 inset-x-2 py-1 px-1.5 rounded bg-amber-900/95 hover:bg-amber-800 border border-amber-400 text-amber-100 text-[10px] font-gothic font-bold shadow-xl flex items-center justify-center gap-1 z-30 transition-transform active:scale-95"
                    title="Descend to Ground Floor"
                  >
                    <span>🪜 Descend to Grand Staircase (1 Move)</span>
                  </button>
                )}

                {isCurrentPlayerHere && isEntranceHall && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      useFloorTransition('outside', 0, 0, 'stepped outside into the estate grounds');
                    }}
                    className="interactive-btn absolute top-2 inset-x-2 py-1 px-1.5 rounded bg-emerald-900/95 hover:bg-emerald-800 border border-emerald-400 text-emerald-100 text-[10px] font-gothic font-bold shadow-xl flex items-center justify-center gap-1 z-30 transition-transform active:scale-95"
                    title="Step Outside"
                  >
                    <span>🌲 Step Outside to Lawn (1 Move)</span>
                  </button>
                )}

                {isCurrentPlayerHere && isFrontSteps && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      useFloorTransition('ground', 0, 0, 'entered the Manor through the Entrance Hall doors');
                    }}
                    className="interactive-btn absolute top-2 inset-x-2 py-1 px-1.5 rounded bg-amber-900/95 hover:bg-amber-800 border border-amber-400 text-amber-100 text-[10px] font-gothic font-bold shadow-xl flex items-center justify-center gap-1 z-30 transition-transform active:scale-95"
                    title="Enter Manor"
                  >
                    <span>🏰 Enter Manor (1 Move)</span>
                  </button>
                )}

                {isCurrentPlayerHere && isBasementLanding && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      useFloorTransition('ground', 0, -1, 'climbed the cellar stairs up to the Foyer');
                    }}
                    className="interactive-btn absolute top-2 inset-x-2 py-1 px-1.5 rounded bg-amber-900/95 hover:bg-amber-800 border border-amber-400 text-amber-100 text-[10px] font-gothic font-bold shadow-xl flex items-center justify-center gap-1 z-30 transition-transform active:scale-95"
                    title="Climb Cellar Stairs"
                  >
                    <span>🪜 Climb to Foyer (1 Move)</span>
                  </button>
                )}

                {isCurrentPlayerHere && isFoyer && isBasementUnlocked && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      useFloorTransition('basement', 0, 0, 'descended into the cold Basement Landing');
                    }}
                    className="interactive-btn absolute top-2 inset-x-2 py-1 px-1.5 rounded bg-zinc-900/95 hover:bg-zinc-800 border border-zinc-500 text-zinc-100 text-[10px] font-gothic font-bold shadow-xl flex items-center justify-center gap-1 z-30 transition-transform active:scale-95"
                    title="Descend to Basement"
                  >
                    <span>🕳️ Descend to Basement (1 Move)</span>
                  </button>
                )}

                {/* Unique Room Special Action Trigger */}
                {isCurrentPlayerHere && tile.specialRule && !isGrandStaircase && !isUpperLanding && !isFrontSteps && !isBasementLanding && !isFoyer && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      executeRoomSpecialAction(tile.name);
                    }}
                    className="interactive-btn absolute bottom-2 inset-x-2 py-1 px-1.5 rounded bg-amber-950/95 hover:bg-amber-900 border border-amber-500 text-amber-100 text-[10px] font-gothic font-bold shadow-2xl flex items-center justify-center gap-1 z-30 transition-transform active:scale-95 animate-pulse"
                    title={tile.specialRule}
                  >
                    <span>⚡ {tile.name === 'Hearth' ? 'Melegedés (+1 Erő)' : tile.name === 'Library' ? 'Kutatás (Tudás próba)' : tile.name === 'Graveyard' ? 'Sírásás (Elme próba)' : tile.name === 'Vault' ? 'Zár feltörése' : tile.name === 'Gallery' ? 'Leugrás a Bálterembe' : tile.name === 'Mystic Elevator' ? 'Lift Aktiválása' : 'Szoba Akció'}</span>
                  </button>
                )}

                {/* Legacy Room Sticker Actions */}
                {isCurrentPlayerHere && tile.passageToken && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      useSecretPassage();
                    }}
                    className="interactive-btn absolute bottom-9 inset-x-2 py-1 px-1.5 rounded bg-yellow-950/95 hover:bg-yellow-900 border border-yellow-500 text-yellow-200 text-[10px] font-gothic font-bold shadow-2xl flex items-center justify-center gap-1 z-30 transition-transform active:scale-95 animate-bounce"
                    title="Átlépés a kastély egy másik Titkos Átjárós szobájába!"
                  >
                    <span>🚪 Titkos Átjáró (1 Mozgás)</span>
                  </button>
                )}

                {isCurrentPlayerHere && tile.ghostToken && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      communeWithGhost();
                    }}
                    className="interactive-btn absolute bottom-16 inset-x-2 py-1 px-1.5 rounded bg-cyan-950/95 hover:bg-cyan-900 border border-cyan-400 text-cyan-200 text-[10px] font-gothic font-bold shadow-2xl flex items-center justify-center gap-1 z-30 transition-transform active:scale-95"
                    title="Beszélj az ősök szellemével (Elme próba)!"
                  >
                    <span>👻 Szellemidézés (Elme Próba)</span>
                  </button>
                )}

                {isCurrentPlayerHere && tile.plankToken && !tile.specialRule && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      restAtPlankBarricade();
                    }}
                    className="interactive-btn absolute bottom-2 inset-x-2 py-1 px-1.5 rounded bg-amber-900/95 hover:bg-amber-800 border border-amber-500 text-amber-200 text-[10px] font-gothic font-bold shadow-2xl flex items-center justify-center gap-1 z-30 transition-transform active:scale-95"
                    title="Pihenj meg a megerősített fa deszkák mögött!"
                  >
                    <span>🪵 Menedék a Barikádnál (+1 Erő)</span>
                  </button>
                )}

                {isCurrentPlayerHere && tile.bloodSigilToken && !tile.specialRule && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      communeWithBloodSigil();
                    }}
                    className="interactive-btn absolute bottom-2 inset-x-2 py-1 px-1.5 rounded bg-red-950/95 hover:bg-red-900 border border-red-500 text-red-200 text-[10px] font-gothic font-bold shadow-2xl flex items-center justify-center gap-1 z-30 transition-transform active:scale-95 animate-pulse"
                    title="Érintsd meg a sötét vér rúnát!"
                  >
                    <span>🩸 Vér Pecsét (+1 Erő / -1 Elme)</span>
                  </button>
                )}

                {/* Player Pawns on this tile */}
                <div className="absolute inset-0 flex items-center justify-center gap-1.5 flex-wrap p-2 pointer-events-auto z-20">
                  {playersOnTile.map(p => {
                    const isCurrent = p.id === activePlayer.id;
                    return (
                      <div
                        key={p.id}
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedCharacterForSheet(p);
                        }}
                        className={`w-7 h-7 rounded-full border-2 flex items-center justify-center shadow-2xl transition-transform hover:scale-125 cursor-pointer ${
                          isCurrent 
                            ? 'ring-2 ring-amber-400 ring-offset-2 ring-offset-black scale-110 shadow-amber-500/50' 
                            : 'opacity-90'
                        }`}
                        style={{
                          backgroundColor: p.familyColor,
                          borderColor: '#ffffff',
                        }}
                        title={`${p.name} (${p.familyName}) - Click to inspect character sheet`}
                      >
                        <span className="text-[10px] font-bold text-white font-mono">
                          {p.name[0]}
                        </span>
                      </div>
                    );
                  })}

                  {/* Monsters on this tile */}
                  {monstersOnTile.map(m => (
                    <div
                      key={m.id}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (isCurrentPlayerHere) {
                          triggerCombatModal();
                        }
                      }}
                      className={`w-7 h-7 rounded-full border-2 flex items-center justify-center shadow-xl transition-transform hover:scale-125 cursor-pointer ${
                        m.isStunned
                          ? 'border-yellow-400 bg-yellow-950/90 text-yellow-300 opacity-60'
                          : 'border-red-500 bg-red-950 animate-bounce'
                      }`}
                      title={`${m.name} (Might: ${m.might}) ${m.isStunned ? '• STUNNED' : '• Click to attack'}`}
                    >
                      <span className="text-[10px]" role="img" aria-label="monster">
                        {m.isStunned ? '💫' : '👹'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}

          {/* Smooth Animated Active Player Pawn on Current Floor */}
          {activePlayerPosition && activePlayerPosition.floor === currentFloor && (
            <div
              className="absolute pointer-events-auto z-30 transition-all duration-500 ease-out flex items-center justify-center select-none"
              style={{
                width: `${TILE_SIZE}px`,
                height: `${TILE_SIZE}px`,
                left: `${activePlayerPosition.x * (TILE_SIZE + GAP)}px`,
                top: `${activePlayerPosition.y * (TILE_SIZE + GAP)}px`,
              }}
              onClick={() => setSelectedCharacterForSheet(activePlayer)}
            >
              <div
                className="relative w-8 h-8 rounded-full border-2 border-white flex items-center justify-center shadow-2xl ring-4 ring-amber-400 ring-offset-2 ring-offset-zinc-950 scale-110 shadow-amber-500/70 cursor-pointer animate-pulse hover:animate-none transition-transform hover:scale-125"
                style={{ backgroundColor: activePlayer.familyColor }}
                title={`${activePlayer.name} (${activePlayer.familyName}) • ${activePlayer.isAI ? '🤖 AI Bot' : '👤 Ember'} • ${moveRemaining} moves left`}
              >
                <span className="text-xs font-bold text-white font-mono drop-shadow">
                  {activePlayer.name[0]}
                </span>
                <span className="absolute -top-1.5 -right-1.5 text-[9px] bg-zinc-950 border border-amber-400 rounded-full px-1 text-amber-300 font-mono font-bold shadow">
                  {activePlayer.isAI ? '🤖' : '★'}
                </span>
              </div>
            </div>
          )}

          {/* Render Active Unexplored Doorway Portals (leading from Active Player's Room) */}
          {activeExplorationSpots.map((spot, idx) => {
            const left = spot.x * (TILE_SIZE + GAP);
            const top = spot.y * (TILE_SIZE + GAP);

            return (
              <div
                key={`explore_${spot.x}_${spot.y}_${idx}`}
                className="interactive-btn absolute rounded-xl border-2 border-dashed border-amber-500 hover:border-amber-300 bg-amber-950/30 hover:bg-amber-900/40 flex flex-col items-center justify-center gap-1.5 transition-all cursor-pointer group shadow-2xl z-20 animate-pulse hover:animate-none"
                style={{
                  width: `${TILE_SIZE}px`,
                  height: `${TILE_SIZE}px`,
                  left: `${left}px`,
                  top: `${top}px`,
                }}
                onClick={() => exploreDoor(spot.x, spot.y, currentFloor, spot.dir, spot.parentTile)}
                title={`Discover new room through the ${spot.dir.toUpperCase()} door of ${spot.parentTile.name} (Costs 1 Move)`}
              >
                <div className="w-9 h-9 rounded-full bg-amber-900/80 border border-amber-400 flex items-center justify-center group-hover:scale-110 transition-transform shadow-lg">
                  <Sparkles className="w-4 h-4 text-amber-300" />
                </div>
                <div className="text-center px-2">
                  <span className="text-[11px] font-bold text-amber-200 font-gothic tracking-wide block">
                    + Discover Room
                  </span>
                  <span className="text-[9px] text-amber-400/90 font-mono block">
                    through {spot.dir.toUpperCase()} door
                  </span>
                  <span className="text-[9px] text-zinc-400 font-mono block mt-0.5">
                    Costs 1 Move
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Prominent Floating "Kör Vége" Notice when Moves are Depleted */}
      {moveRemaining === 0 && !activePlayer.isAI && !pendingCard && !pendingTile && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-40 bg-zinc-950/95 border-2 border-amber-500 rounded-2xl px-5 py-3 shadow-2xl backdrop-blur-md flex items-center gap-4 animate-in fade-in slide-in-from-bottom-3 duration-300">
          <div className="text-left">
            <span className="text-xs text-amber-300 font-gothic font-bold block flex items-center gap-1.5">
              <span>⏱️</span> Elfogyott a lépéspontod ebben a körben!
            </span>
            <span className="text-[11px] text-zinc-300 block">
              Kattints a Kör Befejezésére a következő játékos körének indításához:
            </span>
          </div>
          <button
            onClick={endTurn}
            className="px-4 py-2 bg-gradient-to-r from-amber-700 to-amber-600 hover:from-amber-600 hover:to-amber-500 active:scale-95 text-amber-100 font-gothic font-bold text-xs rounded-xl border border-amber-400 shadow-xl flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-transform"
          >
            <span>Kör Befejezése</span>
            <span>➔</span>
          </button>
        </div>
      )}
    </div>
  );
};

