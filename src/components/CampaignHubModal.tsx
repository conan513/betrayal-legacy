import React, { useState } from 'react';
import { useGame } from '../context/GameContext';
import { CHAPTERS_DATA } from '../data/chaptersData';
import { FamilyId } from '../types/game';
import {
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  Download,
  FileText,
  RotateCcw,
  Shield,
  Skull,
  Upload,
  X,
  Play,
  Boxes,
  Lock,
} from 'lucide-react';
import { soundManager } from '../utils/audio';

export const CampaignHubModal: React.FC = () => {
  const {
    campaign,
    chapter,
    showCampaignHub,
    setShowCampaignHub,
    startChapter,
    resetCampaign,
    exportCampaign,
    importCampaign,
    setShowDeckInspector,
    setShowSetupWizard,
  } = useGame();

  const [activeTab, setActiveTab] = useState<'timeline' | 'families' | 'crypt' | 'chronicle' | 'save'>('timeline');
  const [selectedFamiliesForNewGame, setSelectedFamiliesForNewGame] = useState<FamilyId[]>([
    'green',
    'red',
    'blue',
  ]);

  if (!showCampaignHub) return null;

  const toggleFamilySelection = (famId: FamilyId) => {
    setSelectedFamiliesForNewGame(prev => {
      if (prev.includes(famId)) {
        if (prev.length <= 1) return prev; // Keep at least 1
        return prev.filter(f => f !== famId);
      } else {
        return [...prev, famId];
      }
    });
  };

  const handleStartChapter = (chId: number) => {
    startChapter(chId, selectedFamiliesForNewGame);
    setShowCampaignHub(false);
    setShowSetupWizard(true);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = evt => {
      const text = evt.target?.result as string;
      if (text) {
        importCampaign(text);
      }
    };
    reader.readAsText(file);
  };

  // Collect all deceased members
  const allDeceased: { name: string; era: string; familyName: string; cause: string }[] = [];
  Object.values(campaign.families).forEach(fam => {
    fam.deceasedMembers.forEach(d => {
      allDeceased.push({ ...d, familyName: fam.name });
    });
  });

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/90 backdrop-blur-md p-4 animate-in fade-in duration-200">
      <div className="bg-zinc-900 border-2 border-amber-900 rounded-2xl max-w-4xl w-full p-6 shadow-2xl text-zinc-100 flex flex-col relative max-h-[90vh] overflow-hidden">
        
        {/* Close Button */}
        <button
          onClick={() => setShowCampaignHub(false)}
          className="absolute top-4 right-4 p-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-zinc-100 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="text-center mb-4 pb-3 border-b border-zinc-800">
          <div className="flex items-center justify-center gap-2 mb-1">
            <Award className="w-5 h-5 text-amber-500" />
            <span className="text-xs font-mono font-bold tracking-widest text-amber-400 uppercase">
              Betrayal Legacy Campaign System
            </span>
          </div>
          <h2 className="text-2xl font-bold font-gothic text-amber-100">
            Family Chronicles & Campaign Hub
          </h2>
          <p className="text-xs text-zinc-400">
            Current Chapter: <strong className="text-amber-300">{chapter.title} ({chapter.year})</strong> • Completed: {campaign.completedChapters.length} / 13
          </p>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-1.5 mb-4 border-b border-zinc-800 pb-2 overflow-x-auto text-xs">
          {[
            { id: 'timeline', label: 'Campaign Timeline', icon: <Calendar className="w-3.5 h-3.5" /> },
            { id: 'families', label: '5 Families & Heirlooms', icon: <Shield className="w-3.5 h-3.5" /> },
            { id: 'crypt', label: `Ancestral Crypt (${allDeceased.length})`, icon: <Skull className="w-3.5 h-3.5" /> },
            { id: 'chronicle', label: 'History & Chronicle', icon: <FileText className="w-3.5 h-3.5" /> },
            { id: 'save', label: 'Save & Export', icon: <Download className="w-3.5 h-3.5" /> },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={`py-1.5 px-3 rounded-lg font-gothic font-bold flex items-center gap-1.5 transition-all whitespace-nowrap border ${
                activeTab === tab.id
                  ? 'bg-amber-800 text-amber-100 border-amber-600 shadow'
                  : 'bg-zinc-800/60 hover:bg-zinc-800 text-zinc-400 border-zinc-700'
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
          <button
            onClick={() => {
              setShowCampaignHub(false);
              setShowDeckInspector(true);
            }}
            className="py-1.5 px-3 rounded-lg font-gothic font-bold flex items-center gap-1.5 transition-all whitespace-nowrap border bg-zinc-800/80 hover:bg-zinc-700 text-amber-300 border-amber-800/60 ml-auto"
            title="Inspect active decks, locked purgatory cards, and sealed tiles"
          >
            <Boxes className="w-3.5 h-3.5 text-amber-400" />
            <span>Decks & Purgatory</span>
          </button>
        </div>

        {/* Tab Content Container */}
        <div className="flex-1 overflow-y-auto pr-1">
          {/* TAB 1: TIMELINE */}
          {activeTab === 'timeline' && (
            <div className="space-y-4">
              <div className="bg-zinc-950 p-3 rounded-xl border border-zinc-800 text-xs text-zinc-300 flex flex-col sm:flex-row items-center justify-between gap-3">
                <div>
                  <span className="font-bold text-amber-300 font-gothic block">
                    Choose Active Families for the Session:
                  </span>
                  <span className="text-[11px] text-zinc-400">
                    Select 2 to 5 families participating in the game.
                  </span>
                </div>
                <div className="flex gap-1.5 flex-wrap">
                  {(['green', 'red', 'blue', 'purple', 'yellow'] as FamilyId[]).map(famId => {
                    const fam = campaign.families[famId];
                    const isSelected = selectedFamiliesForNewGame.includes(famId);
                    return (
                      <button
                        key={famId}
                        onClick={() => toggleFamilySelection(famId)}
                        className={`px-2 py-1 rounded text-xs font-mono font-bold transition-all border ${
                          isSelected
                            ? 'bg-zinc-800 text-white border-amber-500 shadow'
                            : 'bg-zinc-950 text-zinc-500 border-zinc-800'
                        }`}
                        style={{
                          borderColor: isSelected ? fam.color : undefined,
                        }}
                      >
                        {fam.name.split(' ')[0]}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Chapter Cards Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {CHAPTERS_DATA.map(ch => {
                  const isCurrent = chapter.id === ch.id;
                  const isCompleted = campaign.completedChapters.includes(ch.id);

                  return (
                    <div
                      key={ch.id}
                      className={`p-3.5 rounded-xl border transition-all text-xs flex flex-col justify-between ${
                        isCurrent
                          ? 'bg-amber-950/40 border-amber-500/80 shadow-lg'
                          : isCompleted
                            ? 'bg-zinc-950/80 border-zinc-700/80'
                            : 'bg-zinc-950/40 border-zinc-800/80 opacity-75'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-mono text-amber-400 text-[10px] font-bold">
                            Year: {ch.year}
                          </span>
                          {isCompleted && (
                            <span className="flex items-center gap-1 text-[10px] text-emerald-400 font-bold">
                              <CheckCircle2 className="w-3.5 h-3.5" /> Completed
                            </span>
                          )}
                          {isCurrent && (
                            <span className="px-1.5 py-0.5 rounded bg-amber-600 text-white font-mono text-[9px] uppercase font-bold">
                              Active
                            </span>
                          )}
                        </div>

                        <h4 className="text-sm font-bold font-gothic text-zinc-100">
                          {ch.title}
                        </h4>
                        <p className="text-[11px] text-zinc-400 italic mb-2">
                          "{ch.subtitle}"
                        </p>
                        <p className="text-zinc-300 text-[11px] line-clamp-2 leading-relaxed">
                          {ch.storyIntro}
                        </p>

                        {ch.id === 0 && (
                          <div className="mt-2 p-1.5 rounded bg-amber-950/60 border border-amber-800/60 text-[10px] text-amber-300 font-mono space-y-0.5">
                            <div>• <strong>Prologue Setup:</strong> Ground, Upper, Outside only.</div>
                            <div>• <strong>Basement:</strong> Sealed. 19 Pioneer tiles in stack.</div>
                            <div>• <strong>Decks:</strong> 1666 period cards only. Purgatory locked.</div>
                            <div>• <strong>Haunt Rule:</strong> Awakes immediately on 1st omen drawn!</div>
                          </div>
                        )}
                        {ch.id === 1 && (
                          <div className="mt-2 p-1.5 rounded bg-zinc-900 border border-zinc-700 text-[10px] text-zinc-300 font-mono space-y-0.5">
                            <div>• <strong>Chapter 1 Expansion:</strong> Cellar hatch unsealed!</div>
                            <div>• <strong>Basement Unlocked:</strong> Adds 8 subterranean tiles.</div>
                            <div>• <strong>Purgatory:</strong> Card 200 (Bloodied Key) enters Item deck.</div>
                          </div>
                        )}
                      </div>

                      <div className="mt-3 pt-2 border-t border-zinc-800/80 flex items-center justify-between">
                        <span className="text-[10px] text-red-400 font-mono">
                          Haunt: {ch.hauntTitle}
                        </span>
                        <button
                          onClick={() => handleStartChapter(ch.id)}
                          className="py-1 px-3 bg-amber-800 hover:bg-amber-700 active:scale-95 text-amber-100 rounded text-[11px] font-gothic font-bold flex items-center gap-1 transition-all"
                        >
                          <Play className="w-3 h-3" />
                          {isCurrent ? 'Play Chapter' : 'Launch'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 2: FAMILIES & HEIRLOOMS */}
          {activeTab === 'families' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {Object.values(campaign.families).map(fam => (
                  <div
                    key={fam.familyId}
                    className="bg-zinc-950 p-4 rounded-xl border border-zinc-800 space-y-2 text-xs"
                    style={{ borderLeftColor: fam.color, borderLeftWidth: '4px' }}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="text-sm font-bold font-gothic text-zinc-100">
                          {fam.name}
                        </h4>
                        {fam.customHeroName && (
                          <span className="text-[11px] font-serif text-amber-300 italic block">
                            „{fam.customHeroName}” ága
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] text-zinc-400 font-mono">
                        Wins: {fam.winsAsSurvivor} Survivor / {fam.winsAsTraitor} Traitor
                      </span>
                    </div>

                    {/* Family Crest & Living Survivor */}
                    <div className="flex items-center gap-2">
                      <img
                        src={fam.crestImage}
                        alt="Crest"
                        className="w-10 h-10 object-contain rounded bg-zinc-900 p-1 border border-zinc-800"
                      />
                      <div className="flex-1 min-w-0">
                        {fam.livingAncestors && fam.livingAncestors.length > 0 ? (
                          <div className="p-1.5 rounded bg-emerald-950/60 border border-emerald-800 text-[10px] font-mono text-emerald-300">
                            🌟 <strong>Élő Túlélő:</strong> {fam.livingAncestors[0].name} ({fam.livingAncestors[0].lastSurvivedYear})
                          </div>
                        ) : (
                          <span className="text-[10px] text-zinc-500 italic block">
                            Nincs átmentett élő túlélő
                          </span>
                        )}

                        <span className="text-[11px] text-zinc-400 block font-mono mt-1">
                          Ancestral Relics:
                        </span>
                        {fam.heirlooms.length === 0 ? (
                          <span className="text-[10px] text-zinc-500 italic">No heirloom items bound yet</span>
                        ) : (
                          <div className="flex flex-wrap gap-1 mt-0.5">
                            {fam.heirlooms.map(h => (
                              <span
                                key={h}
                                className="px-1.5 py-0.5 rounded bg-amber-950/80 border border-amber-800 text-amber-300 text-[10px] font-mono"
                              >
                                {h}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="pt-2 border-t border-zinc-800/80 text-[11px] text-zinc-400">
                      Fallen Ancestors in Crypt: <strong className="text-zinc-200">{fam.deceasedMembers.length}</strong>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: CRYPT */}
          {activeTab === 'crypt' && (
            <div className="space-y-3">
              <div className="bg-zinc-950 p-3 rounded-xl border border-zinc-800 text-xs text-zinc-300">
                <h4 className="font-gothic font-bold text-amber-300 text-sm mb-1 flex items-center gap-1.5">
                  <Skull className="w-4 h-4 text-red-500" />
                  The Ancestral Crypt & Tomb
                </h4>
                <p className="text-zinc-400 text-[11px]">
                  Whenever a character dies during a chapter, their remains are interred here. Their spirits linger as Ghost stickers on the estate tiles.
                </p>
              </div>

              {allDeceased.length === 0 ? (
                <div className="p-8 text-center text-zinc-500 text-xs italic font-serif">
                  The crypt is empty. No ancestors have fallen in the manor... yet.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {allDeceased.map((d, idx) => (
                    <div
                      key={idx}
                      className="bg-zinc-950 p-3 rounded-lg border border-red-950/60 flex items-center justify-between text-xs"
                    >
                      <div>
                        <span className="font-bold font-gothic text-zinc-200 text-sm block">
                          {d.name}
                        </span>
                        <span className="text-[11px] text-zinc-400 font-mono">
                          {d.familyName} • Year: {d.era}
                        </span>
                        <p className="text-[10px] text-red-400 italic mt-0.5">
                          "{d.cause}"
                        </p>
                      </div>
                      <span className="text-2xl opacity-60">🪦</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 4: CHRONICLE */}
          {activeTab === 'chronicle' && (
            <div className="space-y-3 text-xs">
              {campaign.history.length === 0 ? (
                <div className="p-8 text-center text-zinc-500 italic font-serif">
                  No chapters completed yet. Start the Prologue (1666) to begin your family legacy!
                </div>
              ) : (
                <div className="space-y-2">
                  {campaign.history.map((entry, idx) => (
                    <div
                      key={idx}
                      className="bg-zinc-950 p-3.5 rounded-xl border border-zinc-800 space-y-1"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold font-gothic text-amber-300 text-sm">
                          Chapter {entry.chapterId}: {entry.chapterTitle} ({entry.year})
                        </span>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase ${
                          entry.winner === 'survivors' ? 'bg-amber-950 text-amber-300' : 'bg-red-950 text-red-300'
                        }`}>
                          {entry.winner} Won
                        </span>
                      </div>
                      <p className="text-zinc-400 text-[11px]">
                        Traitor: {entry.traitorPlayerName} ({entry.traitorFamily}) • Played: {entry.datePlayed}
                      </p>
                      {entry.casualties.length > 0 && (
                        <p className="text-red-400 text-[11px]">
                          Casualties: {entry.casualties.join(', ')}
                        </p>
                      )}
                      {entry.notes && (
                        <p className="text-zinc-300 italic pt-1 border-t border-zinc-900">
                          "{entry.notes}"
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 5: SAVE & EXPORT */}
          {activeTab === 'save' && (
            <div className="space-y-4 text-xs">
              <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-800 space-y-3">
                <h4 className="font-bold font-gothic text-amber-300 text-sm">
                  Campaign Save & Cloud Backup
                </h4>
                <p className="text-zinc-400 text-[11px] leading-relaxed">
                  Your Betrayal Legacy campaign is automatically stored in your browser’s local storage. You can also export your campaign save as a portable JSON file to continue on another device or keep a backup of your group’s multi-session campaign.
                </p>

                <div className="flex flex-col sm:flex-row gap-3 pt-2">
                  <button
                    onClick={exportCampaign}
                    className="flex-1 py-2.5 px-4 bg-amber-800 hover:bg-amber-700 text-amber-100 font-gothic font-bold rounded-xl border border-amber-600 flex items-center justify-center gap-2 shadow"
                  >
                    <Download className="w-4 h-4" />
                    Export Campaign Save (.json)
                  </button>

                  <label className="flex-1 py-2.5 px-4 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-gothic font-bold rounded-xl border border-zinc-600 flex items-center justify-center gap-2 cursor-pointer shadow">
                    <Upload className="w-4 h-4 text-amber-400" />
                    Import Campaign Save
                    <input
                      type="file"
                      accept=".json"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              <div className="bg-red-950/30 p-4 rounded-xl border border-red-900/60 space-y-2">
                <h4 className="font-bold font-gothic text-red-400 text-sm">
                  Danger Zone
                </h4>
                <p className="text-zinc-400 text-[11px]">
                  Resetting the campaign will erase all completed chapters, deceased members in the crypt, and heirloom records.
                </p>
                <button
                  onClick={resetCampaign}
                  className="py-2 px-4 bg-red-900 hover:bg-red-800 text-red-100 font-gothic font-bold rounded-lg border border-red-700 flex items-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset Entire Campaign
                </button>
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};
