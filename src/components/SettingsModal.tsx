import React, { useState, useEffect } from 'react';
import { useGame } from '../context/GameContext';
import { soundManager, AudioSettings } from '../utils/audio';
import {
  X,
  Volume2,
  VolumeX,
  Sliders,
  Monitor,
  Gamepad2,
  Sparkles,
  RotateCcw,
  Check,
} from 'lucide-react';

export const SettingsModal: React.FC = () => {
  const {
    showSettingsModal,
    setShowSettingsModal,
    aiSpeed,
    setAISpeed,
    isCameraFollowing,
    setIsCameraFollowing,
  } = useGame();

  const [audioSettings, setAudioSettings] = useState<AudioSettings>(() => soundManager.getSettings());
  const [graphicsQuality, setGraphicsQuality] = useState<'ultra' | 'high' | 'medium'>('ultra');
  const [showGrid, setShowGrid] = useState(true);
  const [ambientLighting, setAmbientLighting] = useState(true);
  const [autoOpenRolls, setAutoOpenRolls] = useState(true);
  const [activeTab, setActiveTab] = useState<'audio' | 'gameplay' | 'graphics'>('audio');

  useEffect(() => {
    if (showSettingsModal) {
      setAudioSettings(soundManager.getSettings());
    }
  }, [showSettingsModal]);

  if (!showSettingsModal) return null;

  const handleMasterChange = (val: number) => {
    soundManager.setMasterVolume(val);
    setAudioSettings(soundManager.getSettings());
  };

  const handleSfxChange = (val: number) => {
    soundManager.setSfxVolume(val);
    setAudioSettings(soundManager.getSettings());
    soundManager.playDiceRoll();
  };

  const handleMusicChange = (val: number) => {
    soundManager.setMusicVolume(val);
    setAudioSettings(soundManager.getSettings());
  };

  const handleToggleMute = () => {
    soundManager.toggleMute();
    setAudioSettings(soundManager.getSettings());
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in select-none">
      <div className="relative w-full max-w-2xl bg-[#14100d] border border-[#4a3a2d] rounded-2xl shadow-2xl overflow-hidden flex flex-col text-[#e8ded1]">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#3d2e23] bg-[#1a1410]">
          <div className="flex items-center gap-3">
            <Sliders className="w-5 h-5 text-amber-500" />
            <div>
              <h2 className="text-base font-gothic font-bold text-amber-200 tracking-wide uppercase">
                Rendszer Beállítások
              </h2>
              <span className="text-[11px] font-mono text-[#8c7864]">
                Audio, Grafika & Játékmenet testreszabása
              </span>
            </div>
          </div>
          <button
            onClick={() => setShowSettingsModal(false)}
            className="p-1.5 rounded-lg hover:bg-[#2b221b] text-[#a89782] hover:text-[#f4ebe1] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-[#33261c] bg-[#120e0b] px-6 pt-2 gap-2">
          <button
            onClick={() => setActiveTab('audio')}
            className={`pb-2.5 px-4 font-gothic text-xs font-bold transition-all border-b-2 flex items-center gap-2 ${
              activeTab === 'audio'
                ? 'border-amber-500 text-amber-300'
                : 'border-transparent text-[#7e6d5b] hover:text-[#c4b39b]'
            }`}
          >
            <Volume2 className="w-3.5 h-3.5" />
            <span>Hang & Zene</span>
          </button>
          <button
            onClick={() => setActiveTab('gameplay')}
            className={`pb-2.5 px-4 font-gothic text-xs font-bold transition-all border-b-2 flex items-center gap-2 ${
              activeTab === 'gameplay'
                ? 'border-amber-500 text-amber-300'
                : 'border-transparent text-[#7e6d5b] hover:text-[#c4b39b]'
            }`}
          >
            <Gamepad2 className="w-3.5 h-3.5" />
            <span>Játékmenet & AI</span>
          </button>
          <button
            onClick={() => setActiveTab('graphics')}
            className={`pb-2.5 px-4 font-gothic text-xs font-bold transition-all border-b-2 flex items-center gap-2 ${
              activeTab === 'graphics'
                ? 'border-amber-500 text-amber-300'
                : 'border-transparent text-[#7e6d5b] hover:text-[#c4b39b]'
            }`}
          >
            <Monitor className="w-3.5 h-3.5" />
            <span>Kijelző & Grafika</span>
          </button>
        </div>

        {/* Tab Content */}
        <div className="p-6 space-y-6 max-h-[60vh] overflow-y-auto">
          {activeTab === 'audio' && (
            <div className="space-y-5">
              {/* Mute toggle */}
              <div className="flex items-center justify-between p-3.5 bg-[#1a1410] border border-[#33261c] rounded-xl">
                <div>
                  <h4 className="text-xs font-gothic font-bold text-amber-200">Minden hang némítása</h4>
                  <p className="text-[11px] text-[#8c7864]">Teljes csend a kastélyban</p>
                </div>
                <button
                  onClick={handleToggleMute}
                  className={`p-2 rounded-xl border transition-all ${
                    audioSettings.isMuted
                      ? 'bg-red-950/80 border-red-700 text-red-300'
                      : 'bg-emerald-950/80 border-emerald-700 text-emerald-300'
                  }`}
                >
                  {audioSettings.isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                </button>
              </div>

              {/* Master Volume */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-gothic text-amber-200">Fő Hangerő (Master Volume)</span>
                  <span className="font-mono text-amber-400 font-bold">
                    {Math.round(audioSettings.masterVolume * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={audioSettings.masterVolume}
                  onChange={e => handleMasterChange(parseFloat(e.target.value))}
                  className="w-full h-2 bg-[#291f18] rounded-lg appearance-none cursor-pointer accent-amber-500"
                />
              </div>

              {/* SFX Volume */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-gothic text-amber-200">Hangeffektek (SFX)</span>
                  <span className="font-mono text-amber-400 font-bold">
                    {Math.round(audioSettings.sfxVolume * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={audioSettings.sfxVolume}
                  onChange={e => handleSfxChange(parseFloat(e.target.value))}
                  className="w-full h-2 bg-[#291f18] rounded-lg appearance-none cursor-pointer accent-amber-500"
                />
              </div>

              {/* Music Volume */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-gothic text-amber-200">Hangulati Háttérzene & Drón (Music)</span>
                  <span className="font-mono text-amber-400 font-bold">
                    {Math.round(audioSettings.musicVolume * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={audioSettings.musicVolume}
                  onChange={e => handleMusicChange(parseFloat(e.target.value))}
                  className="w-full h-2 bg-[#291f18] rounded-lg appearance-none cursor-pointer accent-amber-500"
                />
              </div>

              {/* Ambient Music Button */}
              <div className="pt-2">
                <button
                  onClick={() => soundManager.startAmbientMusic()}
                  className="w-full py-2 px-4 rounded-xl bg-amber-950/80 hover:bg-amber-900 border border-amber-600/80 text-amber-200 font-gothic text-xs font-bold flex items-center justify-center gap-2 shadow"
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  <span>Kísérteties Ambient Zeneszintetizátor Indítása</span>
                </button>
              </div>
            </div>
          )}

          {activeTab === 'gameplay' && (
            <div className="space-y-4">
              {/* Camera Follow Toggle */}
              <div className="flex items-center justify-between p-3.5 bg-[#1a1410] border border-[#33261c] rounded-xl">
                <div>
                  <h4 className="text-xs font-gothic font-bold text-amber-200">Dinamikus Kamera Követés</h4>
                  <p className="text-[11px] text-[#8c7864]">Automatikusan az aktív lépő játékosra fókuszál</p>
                </div>
                <button
                  onClick={() => setIsCameraFollowing(!isCameraFollowing)}
                  className={`px-3 py-1 rounded-lg text-xs font-mono font-bold border transition-all ${
                    isCameraFollowing
                      ? 'bg-amber-900/90 border-amber-600 text-amber-200'
                      : 'bg-[#241c16] border-[#3d2e23] text-[#7e6d5b]'
                  }`}
                >
                  {isCameraFollowing ? 'BEKAPCSOLVA' : 'KIKAPCSOLVA'}
                </button>
              </div>

              {/* AI Speed */}
              <div className="p-3.5 bg-[#1a1410] border border-[#33261c] rounded-xl space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-gothic font-bold text-amber-200">AI Szimulációs Tempó</span>
                  <span className="font-mono text-amber-400 font-bold uppercase">{aiSpeed}</span>
                </div>
                <div className="grid grid-cols-3 gap-2 pt-1">
                  {(['slow', 'normal', 'fast'] as const).map(spd => (
                    <button
                      key={spd}
                      onClick={() => setAISpeed(spd)}
                      className={`py-1.5 rounded-lg text-xs font-mono font-bold transition-all border ${
                        aiSpeed === spd
                          ? 'bg-amber-800 text-amber-100 border-amber-500 shadow-md'
                          : 'bg-[#241c16] border-[#382b20] text-[#a89782] hover:text-white'
                      }`}
                    >
                      {spd === 'slow' ? '1x (Nyugodt)' : spd === 'normal' ? '1.5x (Normál)' : '⚡ 3x (Gyors)'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Auto open dice */}
              <div className="flex items-center justify-between p-3.5 bg-[#1a1410] border border-[#33261c] rounded-xl">
                <div>
                  <h4 className="text-xs font-gothic font-bold text-amber-200">Kockadobó Tálca Automata Megnyitása</h4>
                  <p className="text-[11px] text-[#8c7864]">Eseményeknél és próbáknál azonnal előugrik</p>
                </div>
                <button
                  onClick={() => setAutoOpenRolls(!autoOpenRolls)}
                  className={`px-3 py-1 rounded-lg text-xs font-mono font-bold border transition-all ${
                    autoOpenRolls
                      ? 'bg-amber-900/90 border-amber-600 text-amber-200'
                      : 'bg-[#241c16] border-[#3d2e23] text-[#7e6d5b]'
                  }`}
                >
                  {autoOpenRolls ? 'BE' : 'KI'}
                </button>
              </div>
            </div>
          )}

          {activeTab === 'graphics' && (
            <div className="space-y-4">
              {/* Graphics Profile */}
              <div className="p-3.5 bg-[#1a1410] border border-[#33261c] rounded-xl space-y-2">
                <span className="text-xs font-gothic font-bold text-amber-200 block">
                  Grafikai Minőség Profil
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {(['ultra', 'high', 'medium'] as const).map(q => (
                    <button
                      key={q}
                      onClick={() => setGraphicsQuality(q)}
                      className={`py-1.5 rounded-lg text-xs font-mono font-bold transition-all border uppercase ${
                        graphicsQuality === q
                          ? 'bg-amber-800 text-amber-100 border-amber-500 shadow-md'
                          : 'bg-[#241c16] border-[#382b20] text-[#a89782] hover:text-white'
                      }`}
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>

              {/* Table Grid Display */}
              <div className="flex items-center justify-between p-3.5 bg-[#1a1410] border border-[#33261c] rounded-xl">
                <div>
                  <h4 className="text-xs font-gothic font-bold text-amber-200">Asztali Rács & Textúra</h4>
                  <p className="text-[11px] text-[#8c7864]">Faerezet és pozicionáló segédrács mutatása</p>
                </div>
                <button
                  onClick={() => setShowGrid(!showGrid)}
                  className={`px-3 py-1 rounded-lg text-xs font-mono font-bold border transition-all ${
                    showGrid
                      ? 'bg-amber-900/90 border-amber-600 text-amber-200'
                      : 'bg-[#241c16] border-[#3d2e23] text-[#7e6d5b]'
                  }`}
                >
                  {showGrid ? 'LÁTHATÓ' : 'REJTETT'}
                </button>
              </div>

              {/* Ambient Vignette */}
              <div className="flex items-center justify-between p-3.5 bg-[#1a1410] border border-[#33261c] rounded-xl">
                <div>
                  <h4 className="text-xs font-gothic font-bold text-amber-200">Atmoszférikus Gyertyafény & Vignetta</h4>
                  <p className="text-[11px] text-[#8c7864]">Gótikus sötét tónusok és fénysugarak</p>
                </div>
                <button
                  onClick={() => setAmbientLighting(!ambientLighting)}
                  className={`px-3 py-1 rounded-lg text-xs font-mono font-bold border transition-all ${
                    ambientLighting
                      ? 'bg-amber-900/90 border-amber-600 text-amber-200'
                      : 'bg-[#241c16] border-[#3d2e23] text-[#7e6d5b]'
                  }`}
                >
                  {ambientLighting ? 'AKTÍV' : 'INAKTÍV'}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3.5 border-t border-[#3d2e23] bg-[#1a1410] flex items-center justify-between">
          <button
            onClick={() => {
              soundManager.setMasterVolume(0.8);
              soundManager.setSfxVolume(0.8);
              soundManager.setMusicVolume(0.5);
              setAudioSettings(soundManager.getSettings());
            }}
            className="flex items-center gap-1.5 text-xs font-mono text-[#8c7864] hover:text-amber-300 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Alapértékek Visszaállítása</span>
          </button>

          <button
            onClick={() => setShowSettingsModal(false)}
            className="px-5 py-1.5 rounded-xl bg-amber-800 hover:bg-amber-700 text-amber-100 font-gothic text-xs font-bold border border-amber-600 shadow transition-all flex items-center gap-1.5"
          >
            <Check className="w-4 h-4" />
            <span>Kész</span>
          </button>
        </div>

      </div>
    </div>
  );
};
