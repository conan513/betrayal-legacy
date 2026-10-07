import React from 'react';
import { useGame } from '../context/GameContext';
import {
  Award,
  BookOpen,
  Heart,
  Skull,
  X,
  Sparkles,
  Shield,
  ExternalLink,
} from 'lucide-react';

export const CreditsModal: React.FC = () => {
  const { showCreditsModal, setShowCreditsModal } = useGame();

  if (!showCreditsModal) return null;

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md animate-fade-in select-none">
      <div className="relative w-full max-w-xl bg-[#14100d] border border-[#4a3a2d] rounded-2xl shadow-2xl overflow-hidden flex flex-col text-[#e8ded1]">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#3d2e23] bg-[#1a1410]">
          <div className="flex items-center gap-3">
            <Award className="w-5 h-5 text-amber-500" />
            <div>
              <h2 className="text-base font-gothic font-bold text-amber-200 tracking-wide uppercase">
                Alkotók & Köszönetnyilvánítás (Credits)
              </h2>
              <span className="text-[11px] font-mono text-[#8c7864]">
                Betrayal Legacy Digitális Társasjáték Kiadás
              </span>
            </div>
          </div>
          <button
            onClick={() => setShowCreditsModal(false)}
            className="p-1.5 rounded-lg hover:bg-[#2b221b] text-[#a89782] hover:text-[#f4ebe1] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6 max-h-[65vh] overflow-y-auto text-center font-serif">
          
          <div className="space-y-1">
            <span className="text-3xl block">🏚️</span>
            <h3 className="font-gothic text-xl font-bold text-amber-300 uppercase tracking-widest">
              Betrayal Legacy
            </h3>
            <p className="text-xs text-[#a89782] italic">
              A 350-Year Haunting Chronicle (1666 – 2004)
            </p>
          </div>

          <div className="border-t border-b border-[#2d221a] py-4 space-y-4 text-xs leading-relaxed text-[#c4b39b]">
            <div>
              <span className="font-mono uppercase text-[10px] text-amber-500 font-bold block mb-1">
                Eredeti Társasjáték Tervezés & Legacy Rendszer
              </span>
              <p className="font-bold text-[#f4ebe1] text-sm">Rob Daviau</p>
              <p className="text-[11px] text-[#8c7864]">
                Alapul véve Bruce Glassco eredeti "Betrayal at House on the Hill" remekművét
              </p>
            </div>

            <div>
              <span className="font-mono uppercase text-[10px] text-amber-500 font-bold block mb-1">
                Eredeti Kiadók & Licenc
              </span>
              <p className="font-bold text-[#f4ebe1]">Avalon Hill & Wizards of the Coast / Hasbro</p>
            </div>

            <div>
              <span className="font-mono uppercase text-[10px] text-amber-500 font-bold block mb-1">
                Digitális PC Társasjáték Adaptáció & Web Audio Motor
              </span>
              <p className="font-bold text-[#f4ebe1]">Google AI Studio Mérnöki Csapat</p>
              <p className="text-[11px] text-[#8c7864]">
                React, TypeScript, Tailwind CSS, Web Audio API & Procedurális AI Viselkedésfa
              </p>
            </div>

            <div>
              <span className="font-mono uppercase text-[10px] text-amber-500 font-bold block mb-1">
                Dinasztiák & Hősök
              </span>
              <p className="text-xs text-[#dcd1c4]">
                Greenwood • Dubois • Ingram • De la Rosa • Bellerose
              </p>
            </div>
          </div>

          <div className="p-3 bg-[#19130f] border border-[#382b20] rounded-xl text-left text-xs text-[#8c7864] space-y-1">
            <p className="font-mono font-bold text-amber-400 text-[11px]">
              📜 Megjegyzés az Örökség kampányról:
            </p>
            <p className="leading-snug">
              Ez a projekt a társasjáték rajongóinak tiszteletére készült nem-kereskedelmi digitális adaptációként, megőrizve a 13 fejezeten átívelő narratívát, a Sivár Krónika bejegyzéseit, a matricázás élményét és az eltemetett kártyák rejtélyeit.
            </p>
          </div>

          <p className="text-[11px] text-[#705e4d] font-mono">
            Verzió: 2.4.0-PC-Master Edition • 2026
          </p>
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 border-t border-[#3d2e23] bg-[#1a1410] flex justify-center">
          <button
            onClick={() => setShowCreditsModal(false)}
            className="px-6 py-1.5 rounded-xl bg-amber-800 hover:bg-amber-700 text-amber-100 font-gothic text-xs font-bold border border-amber-600 shadow transition-all"
          >
            Vissza a Menühöz
          </button>
        </div>

      </div>
    </div>
  );
};
