import React, { useState, useEffect } from 'react';
import { useGame } from '../context/GameContext';
import { RotateCw, Check, AlertCircle, Compass, CheckCircle2 } from 'lucide-react';
import { soundManager } from '../utils/audio';
import { rotateDoors, getOppositeDirection } from '../data/tilesData';

export const TilePlacementModal: React.FC = () => {
  const { pendingTile, confirmTilePlacement } = useGame();
  const [rotation, setRotation] = useState<0 | 90 | 180 | 270>(0);

  // If entering from an adjacent door, determine which door is required to connect back
  const requiredDoor = pendingTile?.fromDirection
    ? getOppositeDirection(pendingTile.fromDirection)
    : null;

  // On new tile, automatically pick the first rotation that has a connecting door
  useEffect(() => {
    if (!pendingTile) return;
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

  if (!pendingTile) return null;

  const { def, floor, fromDirection, parentTile } = pendingTile;
  const currentRotatedDoors = rotateDoors(def.doors, rotation);
  const isConnectionValid = !requiredDoor || currentRotatedDoors[requiredDoor];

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

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4 animate-in fade-in duration-200">
      <div className="bg-zinc-900 border-2 border-amber-800/80 rounded-2xl max-w-md w-full p-6 shadow-2xl text-zinc-100 flex flex-col items-center text-center relative overflow-hidden">
        
        {/* Glow header effect */}
        <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-transparent via-amber-500 to-transparent" />

        <div className="mb-2">
          <span className="text-xs uppercase tracking-widest text-amber-500 font-mono">
            New Room Discovered • {floor} floor
          </span>
          <h2 className="text-2xl font-bold font-gothic text-amber-100">
            {def.name}
          </h2>
          {parentTile && fromDirection && (
            <p className="text-xs text-zinc-400 mt-0.5">
              Entering from <span className="text-amber-300 font-semibold">{parentTile.name}</span> through its {fromDirection} door
            </p>
          )}
        </div>

        {/* Room Artwork with rotation */}
        <div className="relative my-3 p-3 bg-black/60 rounded-xl border border-zinc-700/60 shadow-inner">
          <div
            className="w-56 h-56 rounded-lg overflow-hidden transition-transform duration-300 shadow-2xl border border-zinc-600 relative"
          >
            <img
              src={`/assets/tiles/tile_${def.index % 70}.webp`}
              alt={def.name}
              className="w-full h-full object-cover transition-transform duration-300"
              style={{ transform: `rotate(${rotation}deg)` }}
            />
          </div>

          {/* Active Door indicators on world cardinal edges */}
          <div className="absolute inset-2 pointer-events-none">
            {currentRotatedDoors.north && (
              <div 
                className={`absolute top-0 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-b text-[9px] font-bold font-mono shadow-lg transition-colors ${
                  requiredDoor === 'north' ? 'bg-emerald-500 text-black ring-2 ring-emerald-300 animate-pulse' : 'bg-amber-400 text-black'
                }`}
              >
                North Door {requiredDoor === 'north' ? '✓ Connects' : ''}
              </div>
            )}
            {currentRotatedDoors.south && (
              <div 
                className={`absolute bottom-0 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-t text-[9px] font-bold font-mono shadow-lg transition-colors ${
                  requiredDoor === 'south' ? 'bg-emerald-500 text-black ring-2 ring-emerald-300 animate-pulse' : 'bg-amber-400 text-black'
                }`}
              >
                South Door {requiredDoor === 'south' ? '✓ Connects' : ''}
              </div>
            )}
            {currentRotatedDoors.east && (
              <div 
                className={`absolute right-0 top-1/2 -translate-y-1/2 py-2 px-1 rounded-l text-[9px] font-bold font-mono shadow-lg transition-colors ${
                  requiredDoor === 'east' ? 'bg-emerald-500 text-black ring-2 ring-emerald-300 animate-pulse' : 'bg-amber-400 text-black'
                }`}
              >
                East Door {requiredDoor === 'east' ? '✓' : ''}
              </div>
            )}
            {currentRotatedDoors.west && (
              <div 
                className={`absolute left-0 top-1/2 -translate-y-1/2 py-2 px-1 rounded-r text-[9px] font-bold font-mono shadow-lg transition-colors ${
                  requiredDoor === 'west' ? 'bg-emerald-500 text-black ring-2 ring-emerald-300 animate-pulse' : 'bg-amber-400 text-black'
                }`}
              >
                West Door {requiredDoor === 'west' ? '✓' : ''}
              </div>
            )}
          </div>
        </div>

        {/* Door Alignment Status Notice */}
        {requiredDoor && (
          <div className={`w-full py-1.5 px-3 rounded-lg mb-2 text-xs flex items-center justify-center gap-1.5 border font-mono ${
            isConnectionValid
              ? 'bg-emerald-950/70 border-emerald-700/80 text-emerald-300'
              : 'bg-red-950/80 border-red-700/80 text-red-300 animate-pulse'
          }`}>
            {isConnectionValid ? (
              <>
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>Door aligns with entry doorway ({requiredDoor.toUpperCase()})</span>
              </>
            ) : (
              <>
                <AlertCircle className="w-3.5 h-3.5 text-red-400" />
                <span>Rule: Must rotate so {requiredDoor.toUpperCase()} door connects back</span>
              </>
            )}
          </div>
        )}

        {/* Room Details & Rules */}
        <div className="w-full bg-zinc-950/80 rounded-lg p-3 border border-zinc-800 text-left mb-4 space-y-1.5 text-xs">
          <div className="flex items-center justify-between">
            <span className="text-zinc-400">Room Symbol:</span>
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
                ⚡ Drawing a {def.symbol.toUpperCase()} card will end your movement for this turn.
              </span>
            ) : (
              <span className="text-emerald-400 font-medium">
                ✓ No symbol room: Discovering this room costs 1 move, and you may continue moving!
              </span>
            )}
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-3 w-full">
          <button
            onClick={handleRotate}
            className="flex-1 py-2.5 px-4 bg-zinc-800 hover:bg-zinc-700 active:scale-95 text-zinc-200 font-gothic text-xs rounded-xl border border-zinc-600 flex items-center justify-center gap-2 transition-all shadow"
          >
            <RotateCw className="w-4 h-4 text-amber-400" />
            Rotate ({rotation}°)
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
            Confirm Placement
          </button>
        </div>

      </div>
    </div>
  );
};

