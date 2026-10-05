import React, { useState } from 'react';
import { useGame } from '../context/GameContext';
import { Character, Card } from '../types/game';
import { ArrowRightLeft, Shield, Check, X, Package } from 'lucide-react';
import { soundManager } from '../utils/audio';

interface ItemTradeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ItemTradeModal: React.FC<ItemTradeModalProps> = ({ isOpen, onClose }) => {
  const { players, activePlayer, playerPositions, logMessage } = useGame();

  if (!isOpen || !activePlayer) return null;

  const activePos = playerPositions[activePlayer.id];
  // Find other players in the exact same room
  const companionsInRoom = players.filter(
    p => p.id !== activePlayer.id &&
         !p.isDead &&
         playerPositions[p.id]?.x === activePos?.x &&
         playerPositions[p.id]?.y === activePos?.y &&
         playerPositions[p.id]?.floor === activePos?.floor
  );

  const [selectedPartnerId, setSelectedPartnerId] = useState<string>(companionsInRoom[0]?.id || '');
  const partner = players.find(p => p.id === selectedPartnerId) || companionsInRoom[0];

  const handleGiveItem = (item: Card) => {
    if (!partner) return;
    soundManager.playCardFlip();

    // Transfer item from activePlayer to partner
    activePlayer.inventory = activePlayer.inventory.filter(i => i.id !== item.id);
    partner.inventory.push(item);

    logMessage(`🤝 [TÁRGYCSERE]: ${activePlayer.name} átadta a(z) "${item.name}" tárgyat ${partner.name} kezébe!`);
  };

  const handleTakeItem = (item: Card) => {
    if (!partner) return;
    soundManager.playCardFlip();

    // Transfer item from partner to activePlayer
    partner.inventory = partner.inventory.filter(i => i.id !== item.id);
    activePlayer.inventory.push(item);

    logMessage(`🤝 [TÁRGYCSERE]: ${activePlayer.name} átvette a(z) "${item.name}" tárgyat ${partner.name} játékostól!`);
  };

  return (
    <div className="fixed inset-0 z-[65] flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in select-none">
      <div className="relative w-full max-w-2xl bg-[#14100d] border-2 border-amber-800/90 rounded-2xl shadow-[0_0_60px_rgba(0,0,0,0.9)] overflow-hidden flex flex-col text-[#e8ded1]">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-3.5 border-b border-[#382b20] bg-[#1a1410]">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-amber-950/80 border border-amber-600/80 flex items-center justify-center text-amber-300">
              <ArrowRightLeft className="w-4 h-4 text-amber-400" />
            </div>
            <div>
              <h2 className="text-sm font-gothic font-bold text-amber-200 tracking-wide uppercase">
                Tárgycsere & Felszerelés Átadás (Trade)
              </h2>
              <span className="text-[11px] font-mono text-[#8c7864]">
                Azonos szobában álló telepesek szabadon cserélhetnek tárgyakat
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-[#2b221b] text-[#a89782] hover:text-[#f4ebe1] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
          {companionsInRoom.length === 0 ? (
            <div className="p-8 text-center text-zinc-500 text-xs italic font-serif">
              Nincs másik élő játékos ugyanebben a szobában. Menj oda egy társadhoz a cseréhez!
            </div>
          ) : (
            <>
              {/* Partner selector if multiple */}
              {companionsInRoom.length > 1 && (
                <div className="flex items-center gap-2">
                  <span className="text-xs font-gothic text-[#a89782]">Cserepartner:</span>
                  <div className="flex gap-2">
                    {companionsInRoom.map(p => (
                      <button
                        key={p.id}
                        onClick={() => setSelectedPartnerId(p.id)}
                        className={`px-3 py-1 rounded-lg border text-xs font-gothic font-bold transition-all ${
                          (partner?.id === p.id)
                            ? 'bg-amber-800 text-amber-100 border-amber-500'
                            : 'bg-[#1b140f] border-[#382b20] text-[#a89782]'
                        }`}
                      >
                        {p.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {partner && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Active Player Inventory */}
                  <div className="p-4 bg-[#19130f] border border-[#382b20] rounded-xl space-y-3">
                    <div className="flex items-center justify-between border-b border-[#2b2017] pb-2">
                      <span className="text-xs font-gothic font-bold text-amber-300">
                        {activePlayer.name} (Nálad lévő tárgyak)
                      </span>
                      <span className="text-[10px] font-mono text-[#8c7864]">
                        {activePlayer.inventory.length} db
                      </span>
                    </div>

                    {activePlayer.inventory.length === 0 ? (
                      <span className="text-[11px] text-[#705e4d] italic block py-4 text-center">
                        Nincs átadható tárgy a táskádban.
                      </span>
                    ) : (
                      <div className="space-y-2">
                        {activePlayer.inventory.map(item => (
                          <div
                            key={item.id}
                            className="p-2 bg-[#120d09] border border-[#33251a] rounded-lg flex items-center justify-between gap-2 text-xs"
                          >
                            <div>
                              <div className="font-gothic font-bold text-amber-100 flex items-center gap-1.5">
                                <Package className="w-3 h-3 text-amber-400" />
                                <span>{item.name}</span>
                              </div>
                              <span className="text-[10px] text-[#8c7864] line-clamp-1">
                                {item.effect}
                              </span>
                            </div>
                            <button
                              onClick={() => handleGiveItem(item)}
                              className="px-2 py-1 bg-amber-900/80 hover:bg-amber-800 text-amber-200 border border-amber-700/60 rounded text-[10px] font-mono whitespace-nowrap"
                            >
                              Átadás ➔
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Partner Player Inventory */}
                  <div className="p-4 bg-[#19130f] border border-[#382b20] rounded-xl space-y-3">
                    <div className="flex items-center justify-between border-b border-[#2b2017] pb-2">
                      <span className="text-xs font-gothic font-bold text-amber-300">
                        {partner.name} (Tárgyai)
                      </span>
                      <span className="text-[10px] font-mono text-[#8c7864]">
                        {partner.inventory.length} db
                      </span>
                    </div>

                    {partner.inventory.length === 0 ? (
                      <span className="text-[11px] text-[#705e4d] italic block py-4 text-center">
                        A társad táskája üres.
                      </span>
                    ) : (
                      <div className="space-y-2">
                        {partner.inventory.map(item => (
                          <div
                            key={item.id}
                            className="p-2 bg-[#120d09] border border-[#33251a] rounded-lg flex items-center justify-between gap-2 text-xs"
                          >
                            <div>
                              <div className="font-gothic font-bold text-amber-100 flex items-center gap-1.5">
                                <Package className="w-3 h-3 text-amber-400" />
                                <span>{item.name}</span>
                              </div>
                              <span className="text-[10px] text-[#8c7864] line-clamp-1">
                                {item.effect}
                              </span>
                            </div>
                            <button
                              onClick={() => handleTakeItem(item)}
                              className="px-2 py-1 bg-amber-900/80 hover:bg-amber-800 text-amber-200 border border-amber-700/60 rounded text-[10px] font-mono whitespace-nowrap"
                            >
                              ⬅ Átvétel
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-[#382b20] bg-[#1a1410] flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-1.5 rounded-lg bg-amber-800 hover:bg-amber-700 text-amber-100 font-gothic font-bold text-xs uppercase transition-colors"
          >
            Kész / Bezárás
          </button>
        </div>

      </div>
    </div>
  );
};
