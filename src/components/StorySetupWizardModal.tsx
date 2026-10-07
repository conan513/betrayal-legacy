import React, { useState } from 'react';
import { useGame } from '../context/GameContext';
import { FamilyId } from '../types/game';
import { INITIAL_FAMILIES, CHARACTERS_CATALOG, getCharacterForEra } from '../data/charactersData';
import { CHAPTERS_DATA } from '../data/chaptersData';
import { soundManager } from '../utils/audio';
import {
  BookOpen,
  Check,
  ChevronRight,
  ChevronLeft,
  Users,
  Compass,
  Sparkles,
  Shield,
  Skull,
  DoorOpen,
  ArrowRight,
  Layers,
  Footprints,
  Play,
  RotateCw,
  AlertTriangle,
  Feather,
  Lock,
  Volume2,
} from 'lucide-react';

export const StorySetupWizardModal: React.FC = () => {
  const {
    chapter,
    showSetupWizard,
    setShowSetupWizard,
    startChapter,
    campaign,
  } = useGame();

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [playerCount, setPlayerCount] = useState<3 | 4 | 5>(3);
  
  // Available families
  const allFamilies: FamilyId[] = ['green', 'red', 'blue', 'purple', 'yellow'];
  
  // Selected families for players 0, 1, 2, 3, 4
  const [selectedFamilies, setSelectedFamilies] = useState<FamilyId[]>([
    'green',
    'red',
    'yellow',
  ]);

  const [aiFlags, setAiFlags] = useState<boolean[]>([false, true, true, true, true]);

  const toggleAiSlot = (idx: number) => {
    setAiFlags(prev => {
      const updated = [...prev];
      updated[idx] = !updated[idx];
      return updated;
    });
    soundManager.playCardFlip();
  };

  const [startingPlayerIndex, setStartingPlayerIndex] = useState<number>(0);
  const [resetToCleanState, setResetToCleanState] = useState<boolean>(chapter.id === 0);

  if (!showSetupWizard) return null;

  // When player count changes, adjust selected families array
  const handlePlayerCountChange = (count: 3 | 4 | 5) => {
    setPlayerCount(count);
    setSelectedFamilies(prev => {
      if (prev.length === count) return prev;
      if (prev.length < count) {
        const remaining = allFamilies.filter(f => !prev.includes(f));
        return [...prev, ...remaining.slice(0, count - prev.length)];
      } else {
        return prev.slice(0, count);
      }
    });
    if (startingPlayerIndex >= count) {
      setStartingPlayerIndex(0);
    }
    soundManager.playCardFlip();
  };

  const handleSelectFamilyForPlayer = (playerIdx: number, newFamily: FamilyId) => {
    // If another player already has this family, swap them
    const existingIndex = selectedFamilies.indexOf(newFamily);
    const updated = [...selectedFamilies];
    if (existingIndex !== -1 && existingIndex !== playerIdx) {
      const temp = updated[playerIdx];
      updated[playerIdx] = newFamily;
      updated[existingIndex] = temp;
    } else {
      updated[playerIdx] = newFamily;
    }
    setSelectedFamilies(updated);
    soundManager.playCardFlip();
  };

  const currentEraYear = chapter.year || 1666;

  // Get active characters for current era
  const playerCharacters = selectedFamilies.map(famId => getCharacterForEra(famId, currentEraYear));

  const handleFinishWizard = () => {
    try {
      localStorage.setItem('betrayal_setup_completed_v1', 'true');
    } catch (e) {
      console.warn('Storage unavailable', e);
    }
    soundManager.playThunder();
    startChapter(
      chapter.id,
      selectedFamilies,
      aiFlags.slice(0, playerCount),
      undefined,
      resetToCleanState
    );
    setShowSetupWizard(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 backdrop-blur-md p-3 sm:p-6 animate-in fade-in duration-300">
      <div className="bg-[#141210] border-2 border-amber-900/90 rounded-2xl max-w-4xl w-full flex flex-col shadow-[0_0_50px_rgba(180,83,9,0.3)] text-zinc-100 relative max-h-[92vh] overflow-hidden">
        
        {/* Glow Header Accent */}
        <div className="h-1.5 w-full bg-gradient-to-r from-amber-900 via-amber-500 to-amber-900" />

        {/* Modal Top Bar */}
        <div className="px-6 py-3.5 border-b border-zinc-800 flex items-center justify-between bg-zinc-950/70">
          <div className="flex items-center gap-2.5">
            <span className="text-xl" role="img" aria-label="manor">🏚️</span>
            <div>
              <span className="text-[10px] font-mono uppercase tracking-widest text-amber-500 block font-bold">
                Játékvezető & Történeti Bevezetés • {chapter.year}
              </span>
              <h2 className="text-base sm:text-lg font-bold font-gothic text-amber-100 leading-tight">
                {chapter.title}
              </h2>
            </div>
          </div>

          {/* Stepper Progress */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {[
              { num: 1, label: 'Történet' },
              { num: 2, label: 'Családok' },
              { num: 3, label: 'Szabályok' },
              { num: 4, label: 'Indítás' },
            ].map(s => {
              const isCurrent = step === s.num;
              const isPast = step > s.num;
              return (
                <button
                  key={s.num}
                  onClick={() => setStep(s.num as 1 | 2 | 3 | 4)}
                  className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-mono transition-all ${
                    isCurrent
                      ? 'bg-amber-600 text-black font-bold shadow-md'
                      : isPast
                        ? 'bg-amber-950/80 text-amber-300 border border-amber-800'
                        : 'bg-zinc-900 text-zinc-500 border border-zinc-800'
                  }`}
                >
                  <span>{isPast ? '✓' : s.num}.</span>
                  <span className="hidden md:inline">{s.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Modal Body: Content by Step */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-7 space-y-6">

          {/* STEP 1: Story & Bleak Journal */}
          {step === 1 && (
            <div className="space-y-5 animate-in fade-in duration-200">
              <div className="text-center max-w-2xl mx-auto space-y-2">
                <span className="px-3 py-1 rounded-full bg-amber-950/80 border border-amber-700/80 text-amber-300 text-xs font-mono uppercase tracking-wider inline-block">
                  Fejezet Bevezetés • 1666 ősze
                </span>
                <h3 className="text-2xl sm:text-3xl font-bold font-gothic text-amber-100">
                  Ahol a Sötétség Gyökeret Vert
                </h3>
                <p className="text-sm text-zinc-300 leading-relaxed italic">
                  „1666 fagyos őszén öt bátor telepes család érkezett az ősi erdőkkel borított hegygerincre, hogy új otthont építsenek. Mielőtt azonban a kastély gerendái összeállhattak volna, valami megmozdult a föld alatt...”
                </p>
              </div>

              {/* Bleak Journal Entry 1 (Sivár Krónika) Feature Box */}
              <div className="bg-[#1c1611] border-2 border-[#5c4033] rounded-2xl p-5 sm:p-6 shadow-2xl relative overflow-hidden text-[#e8dac5]">
                <div className="flex items-center justify-between border-b border-[#4d362b] pb-3 mb-4">
                  <div className="flex items-center gap-2">
                    <Feather className="w-5 h-5 text-amber-500" />
                    <div>
                      <span className="text-[10px] font-mono uppercase tracking-widest text-amber-500 font-bold block">
                        A Sivár Krónika (Bleak Journal)
                      </span>
                      <h4 className="text-base font-bold font-gothic text-amber-100">
                        1. Bejegyzés: Az Első Rönkfa (The First Timber)
                      </h4>
                    </div>
                  </div>
                  <button
                    onClick={() => soundManager.playThunder()}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#33241b] hover:bg-[#473327] text-amber-300 text-xs font-mono border border-amber-900 transition-colors shadow"
                    title="Atmoszférikus dörgés lejátszása"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>Dörgés</span>
                  </button>
                </div>

                <div className="space-y-3 font-serif text-sm leading-relaxed text-[#dfcfb9]">
                  <p>
                    „A szálfákat a gerincen magasodó ősi tölgyesből döntöttük ki. Amikor az első fejsze belevágott a kéregbe, alvadt vérhez hasonló sötét, bűzös nedv buggyant ki a fából. Már akkor vissza kellett volna fordulnunk, de a tél a küszöbön állt, és nem volt hová mennünk.”
                  </p>
                  <p>
                    „Megfogadtuk, hogy felépítjük a házat. Ám éjszakánként különös kaparászás visszhangzik a padlódeszkák alól, és a telihold bíborvörös fénybe vonja a fákat. Mindannyian érezzük: valaki közülünk már nem az, akinek mondja magát...”
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-[#4d362b]/60 flex items-center justify-between text-xs text-[#a99781]">
                  <span>📖 Nem szükséges könyveket olvasni – a játék minden lépésben vezet!</span>
                  <span className="font-mono text-amber-400 font-bold">1666. Október</span>
                </div>
              </div>

              {/* What happens in this prologue */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="bg-zinc-900/80 p-4 rounded-xl border border-zinc-800 text-center">
                  <div className="w-8 h-8 rounded-full bg-amber-950 text-amber-400 flex items-center justify-center mx-auto mb-2 border border-amber-800">
                    <DoorOpen className="w-4 h-4" />
                  </div>
                  <h5 className="font-bold text-xs text-amber-200 uppercase font-gothic">1. Felfedezés</h5>
                  <p className="text-[11px] text-zinc-400 mt-1">
                    Lépjetek át a nyitott ajtókon, és fedezzétek fel a kastély 19 kezdő pionír szobáját!
                  </p>
                </div>

                <div className="bg-zinc-900/80 p-4 rounded-xl border border-zinc-800 text-center">
                  <div className="w-8 h-8 rounded-full bg-emerald-950 text-emerald-400 flex items-center justify-center mx-auto mb-2 border border-emerald-800">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <h5 className="font-bold text-xs text-emerald-200 uppercase font-gothic">2. Felszerelés</h5>
                  <p className="text-[11px] text-zinc-400 mt-1">
                    Gyűjtsetek lámpást, feszítővasat, szent ereklyét és amulettet a túléléshez.
                  </p>
                </div>

                <div className="bg-zinc-900/80 p-4 rounded-xl border border-zinc-800 text-center">
                  <div className="w-8 h-8 rounded-full bg-red-950 text-red-400 flex items-center justify-center mx-auto mb-2 border border-red-800">
                    <Skull className="w-4 h-4" />
                  </div>
                  <h5 className="font-bold text-xs text-red-200 uppercase font-gothic">3. A Kísértés</h5>
                  <p className="text-[11px] text-zinc-400 mt-1">
                    A legelső felhúzott Ómenkártya azonnal elszabadítja az árulót és a szörnyeket!
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: Families & Character Selection */}
          {step === 2 && (
            <div className="space-y-6 animate-in fade-in duration-200">
              <div className="text-center max-w-xl mx-auto space-y-1">
                <span className="text-xs font-mono uppercase tracking-widest text-amber-500 font-bold">
                  2. Lépés: Telepesek & Családválasztás
                </span>
                <h3 className="text-2xl font-bold font-gothic text-amber-100">
                  Válasszátok ki a Telepes Családjaitokat
                </h3>
                <p className="text-xs text-zinc-400">
                  Minden játékos egy-egy alapító dinasztiát képvisel az 1666-os generációban. A túlélők ereklyéi és elesett hősei évszázadokon át megmaradnak!
                </p>
              </div>

              {/* Player Count Selector & AI Presets */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-zinc-950 p-3 rounded-2xl border border-zinc-800">
                <div className="flex items-center gap-3">
                  <span className="text-xs font-bold text-zinc-300 flex items-center gap-1.5 font-gothic">
                    <Users className="w-4 h-4 text-amber-500" />
                    Játékosok száma:
                  </span>
                  <div className="flex bg-zinc-900 p-0.5 rounded-xl border border-zinc-800">
                    {[3, 4, 5].map(cnt => (
                      <button
                        key={cnt}
                        onClick={() => handlePlayerCountChange(cnt as 3 | 4 | 5)}
                        className={`px-3 py-1 rounded-lg text-xs font-mono font-bold transition-all ${
                          playerCount === cnt
                            ? 'bg-amber-600 text-black shadow-md'
                            : 'text-zinc-400 hover:text-zinc-200'
                        }`}
                      >
                        {cnt}
                      </button>
                    ))}
                  </div>
                </div>

                {/* AI Preset Buttons */}
                <div className="flex items-center gap-1.5">
                  <span className="text-[11px] font-mono text-zinc-500">Gyors mód:</span>
                  <button
                    type="button"
                    onClick={() => {
                      setAiFlags([false, true, true, true, true]);
                    }}
                    className="px-2.5 py-1 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-xs font-mono font-bold text-amber-300 transition-all"
                    title="1 Ember + Többi AI Bot (Hagyományos játék)"
                  >
                    👤 1 Ember + Botok
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAiFlags([true, true, true, true, true]);
                    }}
                    className="px-2.5 py-1 rounded-lg bg-purple-950 hover:bg-purple-900 border border-purple-600 text-xs font-mono font-bold text-purple-200 transition-all shadow"
                    title="Minden játékos AI Bot (Teljes AI Teszteléshez)"
                  >
                    🤖 Full AI Teszt
                  </button>
                </div>
              </div>

              {/* Player Slots & Family Assignment */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {Array.from({ length: playerCount }).map((_, pIdx) => {
                  const currentFamId = selectedFamilies[pIdx];
                  const famInfo = INITIAL_FAMILIES[currentFamId];
                  const char = getCharacterForEra(currentFamId, currentEraYear);

                  return (
                    <div
                      key={`slot_${pIdx}`}
                      className="bg-zinc-950 rounded-2xl border-2 p-4 flex flex-col justify-between shadow-xl transition-all"
                      style={{ borderColor: famInfo.color }}
                    >
                      <div>
                        {/* Slot Header */}
                        <div className="flex items-center justify-between mb-3 pb-2 border-b border-zinc-800">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-mono font-bold text-zinc-300">
                              {pIdx + 1}. Játékos
                            </span>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleAiSlot(pIdx);
                              }}
                              className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold flex items-center gap-1 transition-all ${
                                aiFlags[pIdx]
                                  ? 'bg-cyan-950 text-cyan-300 border border-cyan-700 shadow-sm hover:bg-cyan-900'
                                  : 'bg-amber-950 text-amber-300 border border-amber-700 shadow-sm hover:bg-amber-900'
                              }`}
                              title="Kattints az Ember / AI vezérlés váltásához"
                            >
                              <span>{aiFlags[pIdx] ? '🤖 AI Bot' : '👤 Ember'}</span>
                            </button>
                          </div>
                          <span
                            className="text-[10px] font-mono px-2 py-0.5 rounded-full font-bold text-white shadow"
                            style={{ backgroundColor: famInfo.color }}
                          >
                            {famInfo.name}
                          </span>
                        </div>

                        {/* Character Details & Artwork */}
                        <div className="flex items-center gap-3 mb-3">
                          <div
                            className="w-16 h-16 rounded-xl overflow-hidden border-2 shadow-lg flex-shrink-0 relative bg-black"
                            style={{ borderColor: famInfo.color }}
                          >
                            <img
                              src={char.imagePath}
                              alt={char.name}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div>
                            <h4 className="font-bold font-gothic text-base text-amber-100 leading-tight">
                              {char.name}
                            </h4>
                            <span className="text-[11px] text-zinc-400 block mt-0.5">
                              {char.age} éves • {char.hobby}
                            </span>
                            <span className="text-[10px] text-amber-400/90 font-mono block mt-0.5">
                              Korszak: {char.era}
                            </span>
                          </div>
                        </div>

                        {/* Bio */}
                        <p className="text-[11px] text-zinc-400 italic mb-3 line-clamp-2">
                          „{char.bio}”
                        </p>

                        {/* Starting Trait Highlights */}
                        <div className="grid grid-cols-4 gap-1 text-center bg-zinc-900/90 p-2 rounded-xl border border-zinc-800 mb-3">
                          <div>
                            <span className="text-[9px] uppercase font-mono text-zinc-500 block">Might</span>
                            <span className="text-xs font-mono font-bold text-red-400">
                              {char.traits.might.values[char.traits.might.startIndex]}
                            </span>
                          </div>
                          <div>
                            <span className="text-[9px] uppercase font-mono text-zinc-500 block">Speed</span>
                            <span className="text-xs font-mono font-bold text-emerald-400">
                              {char.traits.speed.values[char.traits.speed.startIndex]}
                            </span>
                          </div>
                          <div>
                            <span className="text-[9px] uppercase font-mono text-zinc-500 block">Sanity</span>
                            <span className="text-xs font-mono font-bold text-cyan-400">
                              {char.traits.sanity.values[char.traits.sanity.startIndex]}
                            </span>
                          </div>
                          <div>
                            <span className="text-[9px] uppercase font-mono text-zinc-500 block">Know</span>
                            <span className="text-xs font-mono font-bold text-amber-400">
                              {char.traits.knowledge.values[char.traits.knowledge.startIndex]}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Family Switcher Buttons */}
                      <div className="space-y-1">
                        <span className="text-[9px] font-mono text-zinc-500 uppercase block">
                          Család megváltoztatása:
                        </span>
                        <div className="flex gap-1 flex-wrap">
                          {allFamilies.map(famOption => {
                            const isChosen = selectedFamilies.includes(famOption);
                            const isCurrent = famOption === currentFamId;
                            const optionInfo = INITIAL_FAMILIES[famOption];

                            return (
                              <button
                                key={famOption}
                                onClick={() => handleSelectFamilyForPlayer(pIdx, famOption)}
                                className={`text-[10px] px-2 py-1 rounded font-mono font-bold transition-all border ${
                                  isCurrent
                                    ? 'ring-2 ring-white text-white shadow'
                                    : isChosen
                                      ? 'opacity-40 hover:opacity-80 border-dashed text-zinc-400'
                                      : 'hover:scale-105 text-zinc-300 border-zinc-700'
                                }`}
                                style={{
                                  backgroundColor: isCurrent ? optionInfo.color : '#18181b',
                                  borderColor: optionInfo.color,
                                }}
                                title={`${optionInfo.name} ${isChosen && !isCurrent ? '(Csere másik játékossal)' : ''}`}
                              >
                                {optionInfo.name.split(' ')[0]}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* STEP 3: Visual Rules Tour (Zero Rulebook Needed!) */}
          {step === 3 && (
            <div className="space-y-5 animate-in fade-in duration-200">
              <div className="text-center max-w-xl mx-auto space-y-1">
                <span className="text-xs font-mono uppercase tracking-widest text-emerald-400 font-bold">
                  3. Lépés: Gyors Szabályok Olvasás Nélkül
                </span>
                <h3 className="text-2xl font-bold font-gothic text-amber-100">
                  Minden, Amit Tudnotok Kell
                </h3>
                <p className="text-xs text-zinc-400">
                  Nincs szükség vastag szabálykönyvekre! Az alábbi 5 alapszabály elegendő az azonnali játékhoz:
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {/* Rule 1: Movement & Doors */}
                <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-800 space-y-2">
                  <div className="flex items-center gap-2 text-amber-300">
                    <Footprints className="w-4 h-4 text-emerald-400" />
                    <h4 className="font-bold font-gothic text-sm">1. Mozgás és Nyitott Ajtók</h4>
                  </div>
                  <p className="text-xs text-zinc-300 leading-relaxed">
                    Minden játékos akkora lépésszámmal kezdi a körét, amekkora a karaktere aktuális <strong className="text-emerald-300">Speed (Sebesség)</strong> értéke. Csak olyan irányba léphetsz, ahol a jelenlegi és a szomszédos szobának is <strong>nyitott ajtaja</strong> van. Tömör falon nem lehet átmenni!
                  </p>
                </div>

                {/* Rule 2: Tile Discovery & Rotation */}
                <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-800 space-y-2">
                  <div className="flex items-center gap-2 text-amber-300">
                    <RotateCw className="w-4 h-4 text-amber-400" />
                    <h4 className="font-bold font-gothic text-sm">2. Új Szoba Felfedezése & Forgatás</h4>
                  </div>
                  <p className="text-xs text-zinc-300 leading-relaxed">
                    Ha egy nyitott ajtón át a sötétségbe lépsz, a legfelső szoba felbukkan a pakliból. A felbukkanó ablakban <strong className="text-amber-300">forgasd el a szobát</strong> úgy, hogy az ajtaja csatlakozzon a belépési ponthoz, majd erősítsd meg!
                  </p>
                </div>

                {/* Rule 3: Symbols & Ending Movement */}
                <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-800 space-y-2">
                  <div className="flex items-center gap-2 text-amber-300">
                    <Sparkles className="w-4 h-4 text-cyan-400" />
                    <h4 className="font-bold font-gothic text-sm">3. Szimbólumok & Kártyahúzás</h4>
                  </div>
                  <p className="text-xs text-zinc-300 leading-relaxed">
                    Ha a felfedezett szobán szimbólum van (<strong>Event</strong>, <strong>Item</strong> vagy <strong>Omen</strong>), automatikusan felhúzod a kártyát, és a <strong className="text-red-400">mozgásod azonnal véget ér</strong>! Ha üres a szoba (nincs szimbólum), folytathatod a mozgást a megmaradt pontjaiddal.
                  </p>
                </div>

                {/* Rule 4: Basement Sealed in 1666 */}
                <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-800 space-y-2">
                  <div className="flex items-center gap-2 text-amber-300">
                    <Lock className="w-4 h-4 text-zinc-400" />
                    <h4 className="font-bold font-gothic text-sm">4. A Pince 1666-ban ZÁROLVA van</h4>
                  </div>
                  <p className="text-xs text-zinc-300 leading-relaxed">
                    A Prológusban a ház alatt még csak nyers föld és szikla van. A földszinti Foyer csapóajtaja le van lakatolva, pinceszoba nem kerül fel a táblára. A pince csak a jövőbeli 1. fejezetben (1690-ben) nyílik meg!
                  </p>
                </div>
              </div>

              {/* Rule 5: Highlighted Haunt Awakening */}
              <div className="bg-red-950/40 border border-red-700/80 p-4 rounded-xl text-xs space-y-1.5 shadow-lg">
                <div className="flex items-center gap-2 text-red-300 font-bold font-gothic text-sm">
                  <Skull className="w-4 h-4 text-red-400 animate-pulse" />
                  <span>5. A Hivatalos Prológus Kísértés (Haunt #1: A Vérhold Áldozata):</span>
                </div>
                <p className="text-zinc-300 leading-relaxed">
                  A Betrayal Legacy hivatalos szabályai szerint az 1666-os Prológusban <strong>kizárólag az 1. számú Haunt (*The Blood Moon Sacrifice*)</strong> szerepel! Nincs Haunt-dobás: amint felbukkan a <strong className="text-red-300">LEGELSŐ ÓMENKÁRTYA</strong>, a húzó játékost megszállja a Vérhold (ő lesz az Áruló), szörnyei (Árnyékkutyák) megjelennek a kinti erdőben, a túlélőknek pedig el kell oltaniuk a Hearth parázstartóját és kimenekülni a birtokról! (A későbbi fejezetekben lép életbe a teljes dinamikus Haunt-mátrix).
                </p>
              </div>
            </div>
          )}

          {/* STEP 4: First Player & Ready to Enter */}
          {step === 4 && (
            <div className="space-y-6 animate-in fade-in duration-200">
              <div className="text-center max-w-xl mx-auto space-y-1">
                <span className="text-xs font-mono uppercase tracking-widest text-amber-400 font-bold">
                  4. Lépés: Kezdő Telepes & Indítás
                </span>
                <h3 className="text-2xl font-bold font-gothic text-amber-100">
                  Ki Lép Be Elsőként a Birtokra?
                </h3>
                <p className="text-xs text-zinc-400">
                  A Betrayal Legacy hivatalos szabálya szerint a legfiatalabb telepes kezdi a játékot. Válaszd ki, ki tegye meg az első lépést a sötétségbe:
                </p>
              </div>

              {/* First Player Selector Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {playerCharacters.map((char, idx) => {
                  const isStarting = startingPlayerIndex === idx;
                  const famProg = INITIAL_FAMILIES[char.familyId];

                  return (
                    <div
                      key={char.id}
                      onClick={() => {
                        setStartingPlayerIndex(idx);
                        soundManager.playCardFlip();
                      }}
                      className={`p-4 rounded-2xl border-2 cursor-pointer transition-all flex flex-col items-center text-center relative ${
                        isStarting
                          ? 'bg-amber-950/60 border-amber-400 ring-2 ring-amber-400/40 shadow-2xl scale-102'
                          : 'bg-zinc-950 border-zinc-800 hover:border-zinc-700 opacity-80'
                      }`}
                    >
                      {isStarting && (
                        <span className="absolute top-2 right-2 px-2 py-0.5 rounded-full bg-amber-500 text-black text-[10px] font-bold font-mono">
                          ★ Kezdő Játékos
                        </span>
                      )}

                      <div
                        className="w-16 h-16 rounded-full overflow-hidden border-2 mb-2 shadow"
                        style={{ borderColor: famProg.color }}
                      >
                        <img
                          src={char.imagePath}
                          alt={char.name}
                          className="w-full h-full object-cover"
                        />
                      </div>

                      <h4 className="font-bold font-gothic text-sm text-amber-100">
                        {char.name}
                      </h4>
                      <span className="text-[10px] text-zinc-400 font-mono">
                        {char.age} éves • {char.traits.speed.values[char.traits.speed.startIndex]} mozgás
                      </span>

                      <div className="mt-2 text-[10px] text-zinc-500 font-mono">
                        {famProg.name}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Ready Summary Banner */}
              <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-800 text-xs space-y-2">
                <div className="flex items-center justify-between text-zinc-300">
                  <span>🗺️ <strong>Kezdő Szobák:</strong> Entrance Hall, Foyer, Grand Staircase, Upper Landing, Front Steps</span>
                  <span className="font-mono text-amber-400 font-bold">Pince: Zárolva (1666)</span>
                </div>
                <div className="flex items-center justify-between text-zinc-300">
                  <span>👥 <strong>Telepesek:</strong> {playerCharacters.map(c => c.name).join(', ')}</span>
                  <span className="font-mono text-emerald-400 font-bold">{playerCount} Fő</span>
                </div>
              </div>

              {/* Clean Start / Reset Legacy Toggle */}
              <div
                onClick={() => {
                  setResetToCleanState(!resetToCleanState);
                  soundManager.playCardFlip();
                }}
                className={`p-3.5 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${
                  resetToCleanState
                    ? 'bg-amber-950/70 border-amber-500 text-amber-200 ring-1 ring-amber-500/50'
                    : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:border-zinc-700'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <div className={`w-5 h-5 rounded-md flex items-center justify-center border transition-colors ${
                    resetToCleanState ? 'bg-amber-500 border-amber-400 text-black' : 'border-zinc-700 bg-zinc-900'
                  }`}>
                    {resetToCleanState && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                  </div>
                  <div>
                    <h5 className="font-gothic font-bold text-xs text-amber-100 flex items-center gap-1.5">
                      <span>Tiszta Új Játék (Lapok és kastély alaphelyzetbe állítása)</span>
                    </h5>
                    <p className="text-[10px] text-zinc-400 leading-snug">
                      Minden korábbi játék matricája (Köd, Szellem, Átjáró, Barikád, Vérpecsét) és kártyamódosítása törlődik.
                    </p>
                  </div>
                </div>
                <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border ${
                  resetToCleanState
                    ? 'bg-emerald-950/80 text-emerald-300 border-emerald-700'
                    : 'bg-zinc-900 text-zinc-400 border-zinc-800'
                }`}>
                  {resetToCleanState ? '🧹 Tiszta Alap' : '📜 Folytatás'}
                </span>
              </div>
            </div>
          )}

        </div>

        {/* Modal Footer Controls */}
        <div className="px-6 py-4 border-t border-zinc-800 bg-zinc-950 flex items-center justify-between">
          {step > 1 ? (
            <button
              onClick={() => {
                setStep((step - 1) as 1 | 2 | 3 | 4);
                soundManager.playCardFlip();
              }}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-300 text-xs font-gothic transition-colors border border-zinc-700"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Vissza</span>
            </button>
          ) : (
            <button
              onClick={() => setShowSetupWizard(false)}
              className="px-4 py-2 rounded-xl text-zinc-500 hover:text-zinc-300 text-xs font-gothic transition-colors"
            >
              Bezárás (Már ismerem a szabályokat)
            </button>
          )}

          {step < 4 ? (
            <button
              onClick={() => {
                setStep((step + 1) as 1 | 2 | 3 | 4);
                soundManager.playCardFlip();
              }}
              className="flex items-center gap-2 px-5 py-2 rounded-xl bg-amber-700 hover:bg-amber-600 text-amber-100 font-bold font-gothic text-xs shadow-lg transition-all active:scale-95"
            >
              <span>Következő: {step === 1 ? 'Családok' : step === 2 ? 'Szabályok' : 'Indítás'}</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              onClick={handleFinishWizard}
              className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-black font-extrabold font-gothic text-sm shadow-[0_0_20px_rgba(245,158,11,0.5)] transition-all active:scale-95"
            >
              <Play className="w-4 h-4 fill-black" />
              <span>Belépés a Házba (1666 Indítása)</span>
            </button>
          )}
        </div>

      </div>
    </div>
  );
};
