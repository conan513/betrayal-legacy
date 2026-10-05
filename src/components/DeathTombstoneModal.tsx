import React, { useState } from 'react';
import { useGame } from '../context/GameContext';
import { Character } from '../types/game';
import { Skull, Feather, Check, AlertTriangle } from 'lucide-react';
import { soundManager } from '../utils/audio';

interface DeathTombstoneModalProps {
  victim: Character | null;
  onClose: () => void;
}

export const DeathTombstoneModal: React.FC<DeathTombstoneModalProps> = ({ victim, onClose }) => {
  const { chapter, recordDeathCause, applyTileSticker, tiles, playerPositions, logMessage } = useGame();

  const defaultCause = victim?.deathCause || 'Elvérzett a kastély rejtélyes termeiben';
  const [causeInput, setCauseInput] = useState(defaultCause);
  const [lastWordsInput, setLastWordsInput] = useState('„Ne bízzatok a sötétségben...”');
  const [placeGhostToken, setPlaceGhostToken] = useState(true);

  if (!victim) return null;

  const pos = playerPositions[victim.id];
  const deathRoom = tiles.find(t => t.x === pos?.x && t.y === pos?.y && t.floor === pos?.floor);
  const roomName = deathRoom?.name || 'Grand Staircase';

  const handleConfirmDeath = () => {
    soundManager.playThunder();
    const finalCause = `${causeInput.trim() || 'Elhunyt a házban'} (${lastWordsInput.trim() ? `Utolsó szavak: ${lastWordsInput.trim()}` : ''})`;
    recordDeathCause(victim.id, finalCause);

    if (placeGhostToken && roomName) {
      applyTileSticker(roomName, 'ghost', victim.familyId);
      logMessage(`👻 [SZELLEM JELZŐ]: ${victim.name} szelleme mostantól a(z) "${roomName}" szobában kísért!`);
    }

    logMessage(`⚰️ [HALOTTI KÖNYV]: ${victim.name} feljegyezve az Ősi Kriptába (${chapter.year})!`);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md animate-fade-in select-none">
      <div className="relative w-full max-w-lg bg-[#120d09] border-2 border-red-900/90 rounded-2xl shadow-[0_0_60px_rgba(220,38,38,0.35)] overflow-hidden flex flex-col text-[#e6dbcf]">
        
        {/* Top Ornament */}
        <div className="h-2 w-full bg-gradient-to-r from-red-950 via-red-600 to-red-950" />

        <div className="p-6 space-y-4">
          
          {/* Header */}
          <div className="text-center space-y-1">
            <div className="w-14 h-14 mx-auto rounded-full bg-red-950/80 border-2 border-red-600 flex items-center justify-center text-red-400 shadow-lg animate-pulse">
              <Skull className="w-7 h-7" />
            </div>
            <span className="text-[11px] font-mono uppercase tracking-widest text-red-500 font-bold block">
              Memento Mori • Halotti Feljegyzés ({chapter.year})
            </span>
            <h2 className="text-xl font-gothic font-bold text-amber-100">
              {victim.name} elesett a kastélyban!
            </h2>
            <span className="text-xs text-[#9e8c78] font-serif block">
              {victim.familyName} • Helyszín: <strong className="text-amber-300">{roomName}</strong>
            </span>
          </div>

          {/* Tombstone Epitaph Form */}
          <div className="bg-[#1a130e] p-4 rounded-xl border border-red-950/80 space-y-3">
            <div>
              <label className="text-xs font-gothic font-bold text-amber-300 flex items-center gap-1.5 mb-1">
                <Feather className="w-3.5 h-3.5 text-amber-500" />
                <span>Halál Pontos Oka (Hogyan halt meg?):</span>
              </label>
              <input
                type="text"
                value={causeInput}
                onChange={e => setCauseInput(e.target.value)}
                maxLength={80}
                placeholder="Pl. Szörny tépte szét, leesett a karzatról, megőrült..."
                className="w-full bg-[#120e0b] border border-[#4a392b] focus:border-red-600 rounded-lg px-3 py-1.5 text-xs text-amber-100 font-serif focus:outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-gothic font-bold text-amber-300 flex items-center gap-1.5 mb-1">
                <span>Utolsó Szavai (Sírfelirat):</span>
              </label>
              <input
                type="text"
                value={lastWordsInput}
                onChange={e => setLastWordsInput(e.target.value)}
                maxLength={90}
                placeholder="„Még visszatérek...”"
                className="w-full bg-[#120e0b] border border-[#4a392b] focus:border-red-600 rounded-lg px-3 py-1.5 text-xs italic text-[#d4c3b2] font-serif focus:outline-none"
              />
            </div>

            {/* Ghost Sticker placement option */}
            <div className="pt-2 border-t border-[#2e2117] flex items-center gap-2">
              <input
                type="checkbox"
                id="ghostTokenCheck"
                checked={placeGhostToken}
                onChange={e => setPlaceGhostToken(e.target.checked)}
                className="rounded border-[#4a392b] text-red-600 focus:ring-red-500 cursor-pointer"
              />
              <label htmlFor="ghostTokenCheck" className="text-xs text-[#a89782] cursor-pointer">
                Szellem Matrica (<strong className="text-red-300">Ghost Token</strong>) felragasztása a(z) <strong>{roomName}</strong> szobára
              </label>
            </div>
          </div>

          <p className="text-[11px] text-[#8c7864] italic text-center">
            Ez a hős örökre bekerül az Ősi Kriptába. A jövőbeli korszakokban már nem él, de szelleme itt kísért a házban.
          </p>

          {/* Action Button */}
          <button
            onClick={handleConfirmDeath}
            className="w-full py-2.5 rounded-xl bg-gradient-to-r from-red-900 via-red-800 to-red-900 hover:from-red-800 hover:to-red-700 text-white font-gothic font-bold text-xs uppercase tracking-wider shadow-lg flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            <Check className="w-4 h-4" />
            <span>Sírfelirat Rögzítése & Elhantolás</span>
          </button>

        </div>

      </div>
    </div>
  );
};
