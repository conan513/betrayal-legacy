import React, { useState, useEffect } from 'react';
import { useGame } from '../context/GameContext';
import { RotateCw, Check, AlertCircle, CheckCircle2, Eye, Layers } from 'lucide-react';
import { soundManager } from '../utils/audio';
import { rotateDoors, getOppositeDirection } from '../data/tilesData';
import tileBackBasement from '../assets/images/tile_back_basement_1791229933361.jpg';
import tileBackUpper from '../assets/images/tile_back_upper_1791229924048.jpg';
import tileBackGround from '../assets/images/tile_back_ground_1791229915507.jpg';

export const TilePlacementModal: React.FC = () => {
  const { pendingTile, confirmTilePlacement, activePlayer } = useGame();
  const [rotation, setRotation] = useState<0 | 90 | 180 | 270>(0);
  const [isRevealed, setIsRevealed] = useState(false);
  const [imgError, setImgError] = useState(false);

  // If entering from an adjacent door, determine which door is required to connect back
  const requiredDoor = pendingTile?.fromDirection
    ? getOppositeDirection(pendingTile.fromDirection)
    : null;

  // On new tile, start with official Tile Back showing the allowed floors!
  useEffect(() => {
    if (!pendingTile) return;
    setIsRevealed(false);
    setImgError(false);

    if (requiredDoor) {
      const validRotations: (0 | 90 | 180 | 270)[] = [0, 90, 180, 270];
      const match = validRotations.find(r => rotateDoors(pendingTile.def.doors, r)[requiredDoor]);
      if (match !== undefined) {
        setRotation(match);
        return;
      }
    }
    setRotation(0);
  }, [pendingTile?.def.index, requiredDoor]);

  // AI Bots automatically inspect and reveal after a brief moment so players see the tile draw!
  useEffect(() => {
    if (pendingTile && activePlayer.isAI && !isRevealed) {
      const timer = setTimeout(() => {
        handleRevealTile();
      }, 700);
      return () => clearTimeout(timer);
    }
  }, [pendingTile?.def.index, activePlayer.isAI, isRevealed]);

  if (!pendingTile) return null;

  const { def, floor, fromDirection, parentTile } = pendingTile;
  const currentRotatedDoors = rotateDoors(def.doors, rotation);
  const isConnectionValid = !requiredDoor || currentRotatedDoors[requiredDoor];

  const handleRevealTile = () => {
    if (isRevealed) return;
    soundManager.playCardFlip();
    setIsRevealed(true);
  };

  const handleRotate = () => {
    const nextRot = ((rotation + 90) % 360) as 0 | 90 | 180 | 270;
    setRotation(nextRot);
    soundManager.playCardFlip();
  };

  const handleConfirm = () => {
    if (!isConnectionValid) {
      soundManager.playThunder();
      return;
    }
    confirmTilePlacement(rotation);
  };

  // Dedicated authentic floor tile backs
  const floorTileBackPath = 
    floor === 'basement'
      ? (imgError ? '/assets/images/tile_back_basement_1791229933361.jpg' : tileBackBasement)
      : floor === 'upper'
        ? (imgError ? '/assets/images/tile_back_upper_1791229924048.jpg' : tileBackUpper)
        : (imgError ? '/assets/images/tile_back_ground_1791229915507.jpg' : tileBackGround);

  const tileFrontPath = `/assets/tiles/tile_${def.index % 70}.webp`;

  const canUpper = def.allowedFloors.includes('upper');
  const canGround = def.allowedFloors.includes('ground');
  const canBasement = def.allowedFloors.includes('basement');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md p-4 animate-in fade-in duration-200">
      <div className="card-draw-enter bg-zinc-900 border-2 border-amber-800/80 rounded-2xl max-w-md w-full p-6 shadow-2xl text-zinc-100 flex flex-col items-center text-center relative overflow-hidden">
        
        {/* Glow header effect */}
        <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-transparent via-amber-500 to-transparent" />

        <div className="mb-2">
          <div className="flex items-center justify-center gap-1.5 mb-1">
            <Layers className="w-3.5 h-3.5 text-amber-500" />
            <span className="text-xs uppercase tracking-widest text-amber-500 font-mono font-bold">
              Új Szoba Húzva a Pakliból • {floor.toUpperCase()} SZINT
            </span>
          </div>

          <h2 className="text-2xl font-bold font-gothic text-amber-100">
            {isRevealed ? def.name : 'Titokzatos Szobacsempe (Hátlap)'}
          </h2>
          {parentTile && fromDirection && (
            <p className="text-xs text-zinc-400 mt-0.5">
              Felfedezés: <span className="text-amber-300 font-semibold">{parentTile.name}</span> felől, a(z) {fromDirection.toUpperCase()} ajtón át
            </p>
          )}
        </div>

        {/* 3D Tile Container (Back vs Front) */}
        <div className="relative my-3 p-3 bg-black/70 rounded-2xl border border-zinc-700/80 shadow-2xl [perspective:1200px]">
          <div 
            className="w-60 h-60 sm:w-64 sm:h-64 rounded-xl relative shadow-2xl border-2 border-amber-900/60 cursor-pointer group transition-transform duration-700 ease-out [transform-style:preserve-3d]"
            style={{
              transform: isRevealed ? 'rotateY(180deg)' : 'rotateY(0deg)',
            }}
            onClick={!isRevealed ? handleRevealTile : undefined}
            title={!isRevealed ? 'Kattints a lapka megfordításához!' : ''}
          >
            {/* === 1. TILE BACK VIEW: Authentic Betrayal Board Game Tile Back displaying allowed floor diagram === */}
            <div 
              className="absolute inset-0 w-full h-full rounded-xl overflow-hidden bg-zinc-950 flex flex-col justify-between p-3 select-none [backface-visibility:hidden] [-webkit-backface-visibility:hidden] [transform:rotateY(0deg)]"
            >
              <img
                src={floorTileBackPath}
                alt={`${floor} Szoba Hátlap`}
                className="absolute inset-0 w-full h-full object-cover"
                onError={() => setImgError(true)}
              />

              {/* Shimmer overlay */}
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent shimmer-effect pointer-events-none" />

              {/* Subtle border foil */}
              <div className="absolute inset-1 rounded-lg border border-amber-500/30 pointer-events-none" />

              {/* Top Banner: Szobapakli */}
              <div className="relative z-10 flex flex-col items-center">
                <span className="text-[10px] font-mono uppercase tracking-widest text-amber-200/90 bg-black/85 px-2.5 py-0.5 rounded-full border border-amber-800 shadow">
                  Betrayal Házalaprajz • Szobapakli
                </span>
              </div>

              {/* === AUTHENTIC BETRAYAL FLOOR CROSS-SECTION DIAGRAM === */}
              <div className="relative z-10 flex flex-col gap-1.5 w-full my-auto px-1">
                {/* 1. UPPER FLOOR TIER */}
                <div 
                  className={`flex items-center justify-between px-2.5 py-1 rounded-lg border text-[11px] font-mono font-bold transition-all ${
                    canUpper
                      ? 'bg-blue-950/90 border-blue-400 text-blue-200 shadow-md ring-1 ring-blue-500/50'
                      : 'bg-black/80 border-zinc-800 text-zinc-600 opacity-60'
                  }`}
                >
                  <span className="flex items-center gap-1.5">
                    <span>🏰</span>
                    <span>EMELET (UPPER)</span>
                  </span>
                  <span>{canUpper ? '✓ SZABAD' : '✗'}</span>
                </div>

                {/* 2. GROUND FLOOR TIER */}
                <div 
                  className={`flex items-center justify-between px-2.5 py-1 rounded-lg border text-[11px] font-mono font-bold transition-all ${
                    canGround
                      ? 'bg-emerald-950/90 border-emerald-400 text-emerald-200 shadow-md ring-1 ring-emerald-500/50'
                      : 'bg-black/80 border-zinc-800 text-zinc-600 opacity-60'
                  }`}
                >
                  <span className="flex items-center gap-1.5">
                    <span>🏡</span>
                    <span>FÖLDSZINT (GROUND)</span>
                  </span>
                  <span>{canGround ? '✓ SZABAD' : '✗'}</span>
                </div>

                {/* 3. BASEMENT TIER */}
                <div 
                  className={`flex items-center justify-between px-2.5 py-1 rounded-lg border text-[11px] font-mono font-bold transition-all ${
                    canBasement
                      ? 'bg-purple-950/90 border-purple-400 text-purple-200 shadow-md ring-1 ring-purple-500/50'
                      : 'bg-black/80 border-zinc-800 text-zinc-600 opacity-60'
                  }`}
                >
                  <span className="flex items-center gap-1.5">
                    <span>🕳️</span>
                    <span>PINCE (BASEMENT)</span>
                  </span>
                  <span>{canBasement ? '✓ SZABAD' : '✗'}</span>
                </div>
              </div>

              {/* Bottom "Kattints a megfordításhoz" Badge */}
              <div className="relative z-10 flex flex-col items-center">
                <div className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-amber-600/90 hover:bg-amber-500 text-black text-xs font-gothic font-bold animate-pulse shadow-xl">
                  <Eye className="w-3.5 h-3.5 text-black" />
                  <span>Kattints a felfedéshez!</span>
                </div>
              </div>
            </div>

            {/* === 2. TILE FRONT VIEW: Room artwork rotated === */}
            <div 
              className="absolute inset-0 w-full h-full rounded-xl overflow-hidden [backface-visibility:hidden] [-webkit-backface-visibility:hidden] [transform:rotateY(180deg)]"
            >
              <img
                src={tileFrontPath}
                alt={def.name}
                className="w-full h-full object-cover transition-transform duration-300"
                style={{ transform: `rotate(${rotation}deg)` }}
              />
            </div>

          </div>

          {/* Active Door indicators on world cardinal edges (Only when revealed) */}
          {isRevealed && (
            <div className="absolute inset-2 pointer-events-none">
              {currentRotatedDoors.north && (
                <div 
                  className={`absolute top-0 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-b text-[9px] font-bold font-mono shadow-lg transition-colors ${
                    requiredDoor === 'north' ? 'bg-emerald-500 text-black ring-2 ring-emerald-300 animate-pulse' : 'bg-amber-400 text-black'
                  }`}
                >
                  Északi Ajtó {requiredDoor === 'north' ? '✓ Csatlakozik' : ''}
                </div>
              )}
              {currentRotatedDoors.south && (
                <div 
                  className={`absolute bottom-0 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-t text-[9px] font-bold font-mono shadow-lg transition-colors ${
                    requiredDoor === 'south' ? 'bg-emerald-500 text-black ring-2 ring-emerald-300 animate-pulse' : 'bg-amber-400 text-black'
                  }`}
                >
                  Déli Ajtó {requiredDoor === 'south' ? '✓ Csatlakozik' : ''}
                </div>
              )}
              {currentRotatedDoors.east && (
                <div 
                  className={`absolute right-0 top-1/2 -translate-y-1/2 py-2 px-1 rounded-l text-[9px] font-bold font-mono shadow-lg transition-colors ${
                    requiredDoor === 'east' ? 'bg-emerald-500 text-black ring-2 ring-emerald-300 animate-pulse' : 'bg-amber-400 text-black'
                  }`}
                >
                  Keleti Ajtó {requiredDoor === 'east' ? '✓' : ''}
                </div>
              )}
              {currentRotatedDoors.west && (
                <div 
                  className={`absolute left-0 top-1/2 -translate-y-1/2 py-2 px-1 rounded-r text-[9px] font-bold font-mono shadow-lg transition-colors ${
                    requiredDoor === 'west' ? 'bg-emerald-500 text-black ring-2 ring-emerald-300 animate-pulse' : 'bg-amber-400 text-black'
                  }`}
                >
                  Nyugati Ajtó {requiredDoor === 'west' ? '✓' : ''}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Door Alignment Status Notice */}
        {isRevealed && requiredDoor && (
          <div className={`w-full py-1.5 px-3 rounded-lg mb-2 text-xs flex items-center justify-center gap-1.5 border font-mono ${
            isConnectionValid
              ? 'bg-emerald-950/70 border-emerald-700/80 text-emerald-300'
              : 'bg-red-950/80 border-red-700/80 text-red-300 animate-pulse'
          }`}>
            {isConnectionValid ? (
              <>
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>Ajtó csatlakozik a bejárathoz ({requiredDoor.toUpperCase()})</span>
              </>
            ) : (
              <>
                <AlertCircle className="w-3.5 h-3.5 text-red-400" />
                <span>Szabály: Forgasd úgy a szobát, hogy a(z) {requiredDoor.toUpperCase()} oldalon ajtó legyen!</span>
              </>
            )}
          </div>
        )}

        {/* Room Details & Rules (Hidden until revealed) */}
        {isRevealed ? (
          <div className="w-full bg-zinc-950/80 rounded-lg p-3 border border-zinc-800 text-left mb-4 space-y-1.5 text-xs animate-in fade-in duration-200">
            <div className="flex items-center justify-between">
              <span className="text-zinc-400">Szoba szimbólum:</span>
              <span className={`font-bold font-mono uppercase px-2 py-0.5 rounded text-[11px] ${
                def.symbol === 'omen' 
                  ? 'bg-red-950 text-red-300 border border-red-700' 
                  : def.symbol === 'item' 
                    ? 'bg-amber-950 text-amber-300 border border-amber-700' 
                    : def.symbol === 'event' 
                      ? 'bg-purple-950 text-purple-300 border border-purple-700' 
                      : 'bg-zinc-800 text-zinc-300'
              }`}>
                {def.symbol}
              </span>
            </div>

            <p className="text-zinc-300 italic pt-1 border-t border-zinc-800/80">
              "{def.flavor}"
            </p>

            {def.specialRule && (
              <p className="text-amber-400 font-semibold pt-1">
                ★ {def.specialRule}
              </p>
            )}

            <div className="text-[11px] text-zinc-400 pt-1 border-t border-zinc-800">
              {def.symbol !== 'none' ? (
                <span className="text-amber-400 font-medium">
                  ⚡ {def.symbol.toUpperCase()} kártya húzása befejezi a lépéseket ebben a körben!
                </span>
              ) : (
                <span className="text-emerald-400 font-medium">
                  ✓ Szimbólum nélküli szoba: A felfedezés 1 lépéspontba került, és tovább mozoghatsz!
                </span>
              )}
            </div>
          </div>
        ) : (
          <div className="w-full bg-zinc-950/80 rounded-lg p-3 border border-zinc-800 text-center mb-4 space-y-1 text-xs">
            <p className="text-amber-300 font-gothic">
              Hivatalos szobahátlap ellenőrizve:
            </p>
            <p className="text-zinc-400 text-[11px]">
              A szoba hátoldalán látható szintmegjelölés megegyezik a feltárt szinttel ({floor.toUpperCase()}).
            </p>
          </div>
        )}

        {/* Action Controls */}
        <div className="flex items-center gap-3 w-full">
          {!isRevealed ? (
            <button
              onClick={handleRevealTile}
              className="w-full py-3 px-4 bg-gradient-to-r from-amber-700 to-amber-600 hover:from-amber-600 hover:to-amber-500 active:scale-95 text-amber-100 font-gothic text-xs font-bold rounded-xl border border-amber-500 flex items-center justify-center gap-2 transition-all shadow-xl cursor-pointer"
            >
              <Eye className="w-4 h-4" />
              <span>Szobakártya Megfordítása (Felfedés)</span>
            </button>
          ) : (
            <>
              <button
                onClick={handleRotate}
                className="flex-1 py-2.5 px-4 bg-zinc-800 hover:bg-zinc-700 active:scale-95 text-zinc-200 font-gothic text-xs rounded-xl border border-zinc-600 flex items-center justify-center gap-2 transition-all shadow cursor-pointer"
              >
                <RotateCw className="w-4 h-4 text-amber-400" />
                Forgatás ({rotation}°)
              </button>

              <button
                onClick={handleConfirm}
                disabled={!isConnectionValid}
                className={`flex-1 py-2.5 px-4 font-gothic text-xs font-bold rounded-xl border flex items-center justify-center gap-2 transition-all shadow-lg ${
                  isConnectionValid
                    ? 'bg-amber-700 hover:bg-amber-600 active:scale-95 text-amber-100 border-amber-500 shadow-amber-900/50 cursor-pointer'
                    : 'bg-zinc-800 border-zinc-700 text-zinc-500 opacity-50 cursor-not-allowed'
                }`}
              >
                <Check className="w-4 h-4" />
                Szoba Letétele
              </button>
            </>
          )}
        </div>

      </div>
    </div>
  );
};
