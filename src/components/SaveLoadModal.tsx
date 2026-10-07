import React, { useState } from 'react';
import { useGame } from '../context/GameContext';
import { soundManager } from '../utils/audio';
import {
  Save,
  Download,
  Upload,
  RotateCcw,
  CheckCircle2,
  Clock,
  HardDrive,
  FileText,
  X,
  AlertTriangle,
  FolderOpen,
} from 'lucide-react';
import { CHAPTERS_DATA } from '../data/chaptersData';

export const SaveLoadModal: React.FC = () => {
  const {
    campaign,
    chapter,
    showSaveLoadModal,
    setShowSaveLoadModal,
    exportCampaign,
    importCampaign,
    resetCampaign,
    startChapter,
  } = useGame();

  const [activeTab, setActiveTab] = useState<'slots' | 'import_export'>('slots');
  const [importJson, setImportJson] = useState('');
  const [importStatus, setImportStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [quickSaveFeedback, setQuickSaveFeedback] = useState<string | null>(null);

  if (!showSaveLoadModal) return null;

  // Custom Local Slots
  const getSlotData = (slotNum: number) => {
    try {
      const raw = localStorage.getItem(`betrayal_slot_${slotNum}`);
      if (raw) return JSON.parse(raw);
    } catch (e) {
      return null;
    }
    return null;
  };

  const handleSaveToSlot = (slotNum: number) => {
    const slotPayload = {
      campaign,
      timestamp: new Date().toLocaleString(),
      chapterId: chapter.id,
      chapterTitle: chapter.title,
      year: chapter.year,
    };
    try {
      localStorage.setItem(`betrayal_slot_${slotNum}`, JSON.stringify(slotPayload));
      soundManager.playVictory();
      setQuickSaveFeedback(`${slotNum}. Mentési Slot sikeresen mentve!`);
      setTimeout(() => setQuickSaveFeedback(null), 3000);
    } catch (e) {
      setQuickSaveFeedback('Hiba a mentés során!');
    }
  };

  const handleLoadFromSlot = (slotNum: number) => {
    const data = getSlotData(slotNum);
    if (!data || !data.campaign) return;

    if (window.confirm(`Biztosan be akarod tölteni a ${slotNum}. mentést (${data.chapterTitle}, ${data.year})?`)) {
      importCampaign(JSON.stringify(data.campaign));
      startChapter(data.campaign.currentChapterId || 0, ['green', 'red', 'blue']);
      soundManager.playVictory();
      setQuickSaveFeedback(`${slotNum}. Slot betöltve!`);
      setTimeout(() => {
        setQuickSaveFeedback(null);
        setShowSaveLoadModal(false);
      }, 1000);
    }
  };

  const handleImportSubmit = () => {
    if (!importJson.trim()) return;
    const ok = importCampaign(importJson);
    if (ok) {
      setImportStatus('success');
      setTimeout(() => {
        setShowSaveLoadModal(false);
        setImportStatus('idle');
        setImportJson('');
      }, 1200);
    } else {
      setImportStatus('error');
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = evt => {
      const content = evt.target?.result as string;
      if (content) {
        setImportJson(content);
        const ok = importCampaign(content);
        if (ok) {
          setImportStatus('success');
          setTimeout(() => {
            setShowSaveLoadModal(false);
            setImportStatus('idle');
          }, 1200);
        } else {
          setImportStatus('error');
        }
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in select-none">
      <div className="relative w-full max-w-2xl bg-[#14100d] border border-[#4a3a2d] rounded-2xl shadow-2xl overflow-hidden flex flex-col text-[#e8ded1]">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#3d2e23] bg-[#1a1410]">
          <div className="flex items-center gap-3">
            <HardDrive className="w-5 h-5 text-amber-500" />
            <div>
              <h2 className="text-base font-gothic font-bold text-amber-200 tracking-wide uppercase">
                Mentés & Betöltés Kezelő
              </h2>
              <span className="text-[11px] font-mono text-[#8c7864]">
                Kampány állapot mentése merevlemezre, slotok és JSON export
              </span>
            </div>
          </div>
          <button
            onClick={() => setShowSaveLoadModal(false)}
            className="p-1.5 rounded-lg hover:bg-[#2b221b] text-[#a89782] hover:text-[#f4ebe1] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Headers */}
        <div className="flex border-b border-[#33261c] bg-[#120e0b] px-6 pt-2 gap-2">
          <button
            onClick={() => setActiveTab('slots')}
            className={`pb-2.5 px-4 font-gothic text-xs font-bold transition-all border-b-2 flex items-center gap-2 ${
              activeTab === 'slots'
                ? 'border-amber-500 text-amber-300'
                : 'border-transparent text-[#7e6d5b] hover:text-[#c4b39b]'
            }`}
          >
            <Save className="w-3.5 h-3.5" />
            <span>Mentési Slotok (1 - 3)</span>
          </button>
          <button
            onClick={() => setActiveTab('import_export')}
            className={`pb-2.5 px-4 font-gothic text-xs font-bold transition-all border-b-2 flex items-center gap-2 ${
              activeTab === 'import_export'
                ? 'border-amber-500 text-amber-300'
                : 'border-transparent text-[#7e6d5b] hover:text-[#c4b39b]'
            }`}
          >
            <FolderOpen className="w-3.5 h-3.5" />
            <span>Export & Import Fájl</span>
          </button>
        </div>

        {/* Feedback message */}
        {quickSaveFeedback && (
          <div className="bg-emerald-950/80 border-b border-emerald-700 px-6 py-2 text-xs font-mono text-emerald-300 flex items-center gap-2 animate-fade-in">
            <CheckCircle2 className="w-4 h-4" />
            <span>{quickSaveFeedback}</span>
          </div>
        )}

        {/* Body */}
        <div className="p-6 space-y-4 max-h-[60vh] overflow-y-auto">
          {activeTab === 'slots' && (
            <div className="space-y-3">
              <p className="text-xs text-[#a89782]">
                Mentheted az aktuális kampány állapotot a 3 helyi mentési slot valamelyikébe, vagy bármikor visszatölthetsz egy korábbi idősíkot:
              </p>

              {[1, 2, 3].map(slotNum => {
                const slot = getSlotData(slotNum);
                return (
                  <div
                    key={slotNum}
                    className="p-4 bg-[#1a1410] border border-[#382a20] rounded-xl flex items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-[#241c16] border border-[#4a392b] flex items-center justify-center font-gothic font-bold text-amber-300">
                        #{slotNum}
                      </div>
                      <div>
                        <h4 className="text-xs font-gothic font-bold text-[#f5ebe1]">
                          {slot ? `${slot.chapterTitle} (${slot.year})` : `Üres Slot #${slotNum}`}
                        </h4>
                        <div className="flex items-center gap-2 text-[11px] text-[#8c7864] font-mono mt-0.5">
                          <Clock className="w-3 h-3" />
                          <span>{slot ? slot.timestamp : 'Nincs mentett adat'}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleSaveToSlot(slotNum)}
                        className="py-1 px-3 bg-amber-950/90 hover:bg-amber-900 border border-amber-600/80 text-amber-200 text-xs font-gothic font-bold rounded-lg shadow transition-all flex items-center gap-1.5"
                      >
                        <Save className="w-3.5 h-3.5" />
                        <span>Mentés ide</span>
                      </button>
                      <button
                        disabled={!slot}
                        onClick={() => handleLoadFromSlot(slotNum)}
                        className={`py-1 px-3 text-xs font-gothic font-bold rounded-lg border transition-all flex items-center gap-1.5 ${
                          slot
                            ? 'bg-[#261f18] hover:bg-[#382b20] border-[#523f2f] text-emerald-300 shadow'
                            : 'bg-[#181310] border-transparent text-[#5c4a3b] cursor-not-allowed'
                        }`}
                      >
                        <Upload className="w-3.5 h-3.5" />
                        <span>Betöltés</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {activeTab === 'import_export' && (
            <div className="space-y-4">
              {/* Direct JSON Download */}
              <div className="p-4 bg-[#1a1410] border border-[#382a20] rounded-xl flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-gothic font-bold text-amber-200">
                    Biztonsági Mentés Letöltése (.json)
                  </h4>
                  <p className="text-[11px] text-[#8c7864]">
                    Töltsd le a teljes 13 fejezetes örökségi kampányadatbázist a számítógépedre.
                  </p>
                </div>
                <button
                  onClick={exportCampaign}
                  className="px-4 py-2 bg-gradient-to-r from-amber-800 to-amber-700 hover:from-amber-700 hover:to-amber-600 text-amber-100 text-xs font-gothic font-bold rounded-xl border border-amber-500 shadow flex items-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  <span>Kampány Mentése Fájlba</span>
                </button>
              </div>

              {/* Upload JSON file */}
              <div className="p-4 bg-[#1a1410] border border-[#382a20] rounded-xl space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-xs font-gothic font-bold text-amber-200">
                      Külső Mentés Betöltése Fájlból
                    </h4>
                    <p className="text-[11px] text-[#8c7864]">
                      Válaszd ki a korábban lementett .json kampányfájlodat
                    </p>
                  </div>
                  <label className="cursor-pointer px-4 py-2 bg-[#291f18] hover:bg-[#382b21] text-amber-200 text-xs font-gothic font-bold rounded-xl border border-amber-800 shadow flex items-center gap-2">
                    <Upload className="w-4 h-4" />
                    <span>Fájl Tallózása</span>
                    <input
                      type="file"
                      accept=".json"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                  </label>
                </div>

                <div className="space-y-1.5 pt-2">
                  <span className="text-[11px] font-mono text-[#8c7864] block">
                    Vagy illeszd be a mentés JSON szövegét:
                  </span>
                  <textarea
                    rows={4}
                    value={importJson}
                    onChange={e => setImportJson(e.target.value)}
                    placeholder='{"currentChapterId": 0, "completedChapters": [], ...}'
                    className="w-full bg-[#100d0a] border border-[#33261c] rounded-xl p-2.5 text-xs font-mono text-zinc-300 placeholder:text-zinc-700 focus:outline-none focus:border-amber-600"
                  />
                  <div className="flex justify-end pt-1">
                    <button
                      onClick={handleImportSubmit}
                      disabled={!importJson.trim()}
                      className="px-4 py-1.5 bg-amber-900 hover:bg-amber-800 disabled:opacity-40 text-amber-100 text-xs font-gothic font-bold rounded-lg border border-amber-700 shadow"
                    >
                      Szöveges Betöltés Végrehajtása
                    </button>
                  </div>
                </div>

                {importStatus === 'success' && (
                  <p className="text-xs font-mono text-emerald-400">
                    ✓ A mentés betöltése sikeres volt! A kampány frissült.
                  </p>
                )}
                {importStatus === 'error' && (
                  <p className="text-xs font-mono text-red-400">
                    ✗ Érvénytelen mentési fájl vagy sérült JSON formátum.
                  </p>
                )}
              </div>

              {/* Reset Danger Zone */}
              <div className="p-4 bg-red-950/20 border border-red-900/40 rounded-xl flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-gothic font-bold text-red-300 flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>Kampány Teljes Nullázása</span>
                  </h4>
                  <p className="text-[11px] text-[#8c7864]">
                    Visszaállítja a játékot az 1666-os alap Prológusra és törli a helyi mentést.
                  </p>
                </div>
                <button
                  onClick={resetCampaign}
                  className="px-3 py-1.5 bg-red-950/80 hover:bg-red-900 border border-red-700 text-red-200 text-xs font-gothic font-bold rounded-lg shadow transition-colors"
                >
                  Kampány Törlése
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 border-t border-[#3d2e23] bg-[#1a1410] flex justify-end">
          <button
            onClick={() => setShowSaveLoadModal(false)}
            className="px-5 py-1.5 rounded-xl bg-amber-800 hover:bg-amber-700 text-amber-100 font-gothic text-xs font-bold border border-amber-600 shadow transition-all"
          >
            Bezárás
          </button>
        </div>

      </div>
    </div>
  );
};
