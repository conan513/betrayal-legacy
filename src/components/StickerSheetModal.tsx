import React, { useState } from 'react';
import { useGame } from '../context/GameContext';
import { RoomTile, FamilyId } from '../types/game';
import { INITIAL_FAMILIES } from '../data/charactersData';
import {
  Tag,
  Ghost,
  Shield,
  Footprints,
  Flame,
  CheckCircle2,
  X,
  Sparkles,
  Award,
} from 'lucide-react';
import { soundManager } from '../utils/audio';

export interface StickerOption {
  id: 'ghost' | 'passage' | 'plank' | 'blood_sigil' | 'family_crest';
  name: string;
  icon: string;
  color: string;
  description: string;
  familyCrestId?: FamilyId;
}

export const StickerSheetModal: React.FC = () => {
  const {
    showStickerModal,
    setShowStickerModal,
    tiles,
    applyTileSticker,
    campaign,
    activePlayer,
  } = useGame();

  const [selectedTileName, setSelectedTileName] = useState<string>(tiles[0]?.name || 'Entrance Hall');
  const [selectedSticker, setSelectedSticker] = useState<StickerOption['id']>('ghost');
  const [selectedFamilyId, setSelectedFamilyId] = useState<FamilyId>(activePlayer.familyId || 'green');

  if (!showStickerModal) return null;

  const currentTile = tiles.find(t => t.name === selectedTileName);
  const currentTileState = currentTile || campaign.tilesState[selectedTileName];

  const handleApply = () => {
    applyTileSticker(selectedTileName, selectedSticker, selectedSticker === 'family_crest' ? selectedFamilyId : undefined);
    soundManager.playVictory();
  };

  const stickerCatalog: StickerOption[] = [
    {
      id: 'ghost',
      name: 'Szellem Matrica (Ghost Sticker)',
      icon: '👻',
      color: '#38bdf8',
      description: 'Elesett telepes vagy ős kísértete ebben a szobában. Későbbi fejezetekben a leszármazottak kommunikálhatnak az ősükkel, vagy kísértethangok ébrednek fel.',
    },
    {
      id: 'passage',
      name: 'Titkos Átjáró Matrica (Secret Passage)',
      icon: '🚪',
      color: '#fbbf24',
      description: 'Titkos falvéset vagy rejtett csapóajtó. A szobából ingyenesen vagy 1 mozgásért át lehet lépni egy másik titkos átjárós szobába.',
    },
    {
      id: 'plank',
      name: 'Deszkázás Matrica (Plank / Barricade)',
      icon: '🪵',
      color: '#b45309',
      description: 'Megerősített fa barikád vagy palló. Áthidalja a szakadékokat és megvédi a szobát a szörnyek gyors áttörésétől.',
    },
    {
      id: 'blood_sigil',
      name: 'Vér Pecsét Matrica (Blood Sigil)',
      icon: '🩸',
      color: '#ef4444',
      description: 'Sötét rituális rúna, amit az áruló vagy egy fekete mágia esemény vésett a padlóba. Erősíti a sötét entitás befolyását.',
    },
    {
      id: 'family_crest',
      name: 'Családi Címer Birtokbavétel (Family Domain Crest)',
      icon: '🛡️',
      color: INITIAL_FAMILIES[selectedFamilyId]?.color || '#10b981',
      description: 'A családod zászlaja és címere megjelöli ezt a szobát! A család tagjai itt bónuszt kapnak vagy biztonságos menedékre lelnek.',
      familyCrestId: selectedFamilyId,
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md p-4 animate-in fade-in duration-200">
      <div className="bg-[#181512] border-2 border-[#5c4033] rounded-2xl max-w-2xl w-full p-5 sm:p-6 shadow-2xl text-[#e6d8c3] flex flex-col relative max-h-[92vh] overflow-hidden">
        
        {/* Close Button */}
        <button
          onClick={() => setShowStickerModal(false)}
          className="absolute top-4 right-4 p-1.5 rounded-lg bg-[#2b221b] hover:bg-[#3d3127] text-[#c4b39b] hover:text-[#f4ebe1] transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="text-center mb-4 pb-3 border-b border-[#3d3127]">
          <div className="flex items-center justify-center gap-2 mb-1">
            <Tag className="w-5 h-5 text-amber-500" />
            <span className="text-xs font-mono font-bold tracking-widest text-amber-500 uppercase">
              Campaign Sticker Book • Örökség Matricák
            </span>
          </div>
          <h2 className="text-2xl font-bold font-gothic text-amber-100">
            A Birtok & Kártyák Matricázása
          </h2>
          <p className="text-xs text-[#a89782] italic">
            A Betrayal Legacy-ben a felragasztott matricák permanensen módosítják a birtokot a következő 350 évre!
          </p>
        </div>

        {/* Select Target Room */}
        <div className="space-y-4 overflow-y-auto flex-1 pr-1">
          <div className="bg-[#241c16] p-3.5 rounded-xl border border-[#4a3a2d]">
            <label className="block text-xs font-mono font-bold text-amber-300 uppercase mb-1.5">
              1. Válaszd ki a matricázandó szobát a jelenlegi kastélyból:
            </label>
            <select
              value={selectedTileName}
              onChange={e => setSelectedTileName(e.target.value)}
              className="w-full bg-[#1b1511] border border-[#5a4637] rounded-xl px-3 py-2 text-xs text-[#f5ebe1] font-mono focus:outline-none focus:border-amber-600"
            >
              {tiles.map(tile => (
                <option key={tile.id} value={tile.name}>
                  {tile.name} ({tile.floor.toUpperCase()})
                  {tile.ghostToken ? ' [👻 Szellem]' : ''}
                  {tile.plankToken ? ' [🪵 Deszka]' : ''}
                  {tile.passageToken ? ' [🚪 Átjáró]' : ''}
                  {tile.bloodSigilToken ? ' [🩸 Vér Rúna]' : ''}
                  {tile.crestToken ? ` [🛡️ ${INITIAL_FAMILIES[tile.crestToken]?.name}]` : ''}
                </option>
              ))}
            </select>
          </div>

          {/* Current Stickers on Tile */}
          <div className="p-3 bg-[#1e1713] rounded-xl border border-[#3d3127] flex items-center justify-between text-xs">
            <span className="text-[#a89782]">Jelenlegi jelölők a(z) <strong className="text-amber-200">{selectedTileName}</strong> szobán:</span>
            <div className="flex gap-1.5 items-center flex-wrap">
              {currentTile?.ghostToken && <span className="px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-800 text-[10px] font-mono">👻 Szellem</span>}
              {currentTile?.plankToken && <span className="px-2 py-0.5 rounded bg-amber-950 text-amber-300 border border-amber-800 text-[10px] font-mono">🪵 Deszka</span>}
              {currentTile?.passageToken && <span className="px-2 py-0.5 rounded bg-yellow-950 text-yellow-300 border border-yellow-800 text-[10px] font-mono">🚪 Átjáró</span>}
              {currentTile?.bloodSigilToken && <span className="px-2 py-0.5 rounded bg-red-950 text-red-300 border border-red-800 text-[10px] font-mono">🩸 Vér Pecsét</span>}
              {currentTile?.crestToken && (
                <span 
                  className="px-2 py-0.5 rounded text-white text-[10px] font-mono font-bold"
                  style={{ backgroundColor: INITIAL_FAMILIES[currentTile.crestToken]?.color || '#10b981' }}
                >
                  🛡️ {INITIAL_FAMILIES[currentTile.crestToken]?.name}
                </span>
              )}
              {!currentTile?.ghostToken && !currentTile?.plankToken && !currentTile?.passageToken && !currentTile?.bloodSigilToken && !currentTile?.crestToken && (
                <span className="text-zinc-500 italic text-[11px]">Nincs még matrica rajta (Tiszta szoba)</span>
              )}
            </div>
          </div>

          {/* Sticker Selection Catalog */}
          <div className="space-y-2">
            <label className="block text-xs font-mono font-bold text-amber-300 uppercase">
              2. Válaszd ki a felragasztandó matricát az Örökség ívről:
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {stickerCatalog.map(stk => (
                <button
                  key={stk.id}
                  onClick={() => setSelectedSticker(stk.id)}
                  className={`p-3 rounded-xl border text-left transition-all flex flex-col justify-between ${
                    selectedSticker === stk.id
                      ? 'bg-amber-950/80 border-amber-500 shadow-lg ring-1 ring-amber-400'
                      : 'bg-[#201813] border-[#3d3127] hover:bg-[#2b221b] text-[#c4b39b]'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-base">{stk.icon}</span>
                      <span className="font-mono text-[10px] uppercase font-bold text-amber-400">
                        Permanens
                      </span>
                    </div>
                    <h4 className="font-bold font-gothic text-xs text-amber-100">
                      {stk.name}
                    </h4>
                    <p className="text-[11px] text-[#a89782] mt-1 leading-snug">
                      {stk.description}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* If Family Crest is chosen, pick which family */}
          {selectedSticker === 'family_crest' && (
            <div className="p-3 bg-[#241c16] rounded-xl border border-amber-900/60 space-y-2">
              <span className="text-xs font-mono font-bold text-amber-300 block">
                Válaszd ki a birtokba vevő dinasztiát:
              </span>
              <div className="flex flex-wrap gap-2">
                {Object.values(INITIAL_FAMILIES).map(fam => (
                  <button
                    key={fam.familyId}
                    onClick={() => setSelectedFamilyId(fam.familyId)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all border ${
                      selectedFamilyId === fam.familyId
                        ? 'ring-2 ring-white text-white shadow-md'
                        : 'text-zinc-400 border-zinc-800 hover:text-white'
                    }`}
                    style={{
                      backgroundColor: fam.color,
                      borderColor: fam.color,
                    }}
                  >
                    {fam.name}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Action Button */}
        <div className="pt-4 mt-3 border-t border-[#3d3127] flex items-center justify-between">
          <span className="text-[11px] text-[#8c7864] font-mono">
            A matrica a játék mentésében örökre megmarad!
          </span>
          <button
            onClick={handleApply}
            className="py-2.5 px-5 bg-gradient-to-r from-amber-700 to-amber-600 hover:from-amber-600 hover:to-amber-500 text-amber-100 font-gothic font-bold text-xs rounded-xl shadow-lg border border-amber-500 flex items-center gap-2 active:scale-95 transition-all"
          >
            <Sparkles className="w-4 h-4 text-amber-300" />
            <span>Matrica Felragasztása</span>
          </button>
        </div>

      </div>
    </div>
  );
};
