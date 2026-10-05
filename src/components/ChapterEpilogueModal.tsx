import React from 'react';
import { useGame } from '../context/GameContext';
import { Award, Skull, Heart, Shield, ArrowRight, BookOpen, RotateCcw } from 'lucide-react';
import { soundManager } from '../utils/audio';

interface ChapterEpilogueModalProps {
  isOpen: boolean;
  winner: 'survivors' | 'traitor';
  casualties: string[];
  notes: string;
  onClose: () => void;
  onNextChapter: () => void;
}

export const ChapterEpilogueModal: React.FC<ChapterEpilogueModalProps> = ({
  isOpen,
  winner,
  casualties,
  notes,
  onClose,
  onNextChapter,
}) => {
  const { chapter, players, campaign } = useGame();

  if (!isOpen) return null;

  const isSurvivorVictory = winner === 'survivors';
  const survivingHeroes = players.filter(p => !p.isDead && !casualties.includes(p.name));

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md animate-fade-in select-none">
      <div className="relative w-full max-w-2xl bg-[#14100d] border-2 border-amber-800/90 rounded-2xl shadow-[0_0_80px_rgba(0,0,0,0.95)] overflow-hidden flex flex-col text-[#e8ded1]">
        
        {/* Top Accent Ribbon */}
        <div
          className={`h-2 w-full ${
            isSurvivorVictory
              ? 'bg-gradient-to-r from-emerald-800 via-amber-400 to-emerald-800'
              : 'bg-gradient-to-r from-red-950 via-red-600 to-red-950'
          }`}
        />

        <div className="p-6 sm:p-8 space-y-6 max-h-[85vh] overflow-y-auto">
          
          {/* Headline */}
          <div className="text-center space-y-2">
            <div
              className={`w-16 h-16 mx-auto rounded-full border-2 flex items-center justify-center shadow-xl ${
                isSurvivorVictory
                  ? 'border-amber-400 bg-amber-950/80 text-amber-300'
                  : 'border-red-600 bg-red-950/80 text-red-400'
              }`}
            >
              {isSurvivorVictory ? <Award className="w-8 h-8" /> : <Skull className="w-8 h-8" />}
            </div>

            <span className="text-xs font-mono uppercase tracking-widest text-amber-500 font-bold block">
              Fejezet Befejezve • {chapter.year}
            </span>

            <h2 className="text-2xl sm:text-3xl font-gothic font-bold text-amber-100 leading-tight">
              {isSurvivorVictory
                ? 'A Túlélők Legyőzték a Kísértést!'
                : 'A Kastély Gonosz Erői Győzedelmeskedtek!'}
            </h2>

            <p className="text-xs text-[#a89782] font-serif max-w-md mx-auto">
              {notes || (isSurvivorVictory
                ? 'A telepesek sikeresen eloltották a vérhold parazsát és elmenekültek a birtokról. Ám az erdő mélyén a gyökerek még lélegeznek...'
                : 'Az áruló véghezvitte a véráldozatot. A családok vérvonala megtört, a kastély falai közé örök átok költözött.')}
            </p>
          </div>

          {/* Results Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            {/* Survivors list */}
            <div className="p-4 bg-[#19130f] border border-emerald-900/50 rounded-xl space-y-2">
              <span className="text-xs font-gothic font-bold text-emerald-400 flex items-center gap-1.5 uppercase">
                <Heart className="w-3.5 h-3.5" />
                <span>Túlélő Hősök ({survivingHeroes.length}):</span>
              </span>
              <div className="space-y-1.5">
                {survivingHeroes.map(h => (
                  <div
                    key={h.id}
                    className="p-2 rounded bg-[#120d09] border border-[#2b2017] flex items-center justify-between text-xs"
                  >
                    <span className="font-gothic font-bold text-zinc-200">{h.name}</span>
                    <span className="text-[10px] font-mono text-emerald-400">Továbbél a krónikában</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Casualties / Crypt list */}
            <div className="p-4 bg-[#19130f] border border-red-900/50 rounded-xl space-y-2">
              <span className="text-xs font-gothic font-bold text-red-400 flex items-center gap-1.5 uppercase">
                <Skull className="w-3.5 h-3.5" />
                <span>Kriptába Temetett Áldozatok:</span>
              </span>
              {casualties.length === 0 ? (
                <span className="text-xs text-[#736353] italic block py-2">
                  Senki sem halt meg ebben a fejezetben!
                </span>
              ) : (
                <div className="space-y-1.5">
                  {casualties.map((c, idx) => (
                    <div
                      key={idx}
                      className="p-2 rounded bg-[#120d09] border border-red-950 flex items-center justify-between text-xs"
                    >
                      <span className="font-gothic font-bold text-zinc-300">{c}</span>
                      <span className="text-[10px] font-mono text-red-400">⚰️ Kriptába vésve</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>

          {/* Legacy Summary Notice */}
          <div className="p-4 bg-[#19130f] border border-[#382b20] rounded-xl flex items-center gap-3">
            <BookOpen className="w-6 h-6 text-amber-500 flex-shrink-0" />
            <div className="text-xs text-[#a89782]">
              <strong className="text-amber-200">A Kampánykönyv frissítve:</strong> Az eredmény véglegesen bekerült a Kampány Központba. A kísértet matricák és családi ereklyék a jövőbeli fejezetekben is a táblán maradnak.
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-[#382b20]">
            <button
              onClick={onClose}
              className="w-full sm:w-auto px-4 py-2 text-xs font-gothic text-[#8c7864] hover:text-white transition-colors"
            >
              Vissza a Táblához
            </button>

            <button
              onClick={onNextChapter}
              className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-700 via-amber-600 to-amber-500 hover:from-amber-600 hover:to-amber-400 text-black font-extrabold font-gothic text-xs tracking-wider uppercase shadow-[0_0_20px_rgba(245,158,11,0.4)] transition-all flex items-center justify-center gap-2 active:scale-95 cursor-pointer"
            >
              <span>Következő Fejezetre Lépés</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

        </div>

      </div>
    </div>
  );
};
