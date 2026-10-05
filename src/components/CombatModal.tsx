import React, { useState } from 'react';
import { useGame } from '../context/GameContext';
import { Character, Monster, Card } from '../types/game';
import { soundManager } from '../utils/audio';
import {
  Swords,
  Shield,
  Skull,
  X,
  Sparkles,
  Zap,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';

interface CombatTarget {
  type: 'monster' | 'player';
  id: string;
  name: string;
  might: number;
  speed: number;
  image: string;
  isMonster: boolean;
  monsterRef?: Monster;
  playerRef?: Character;
}

export const CombatModal: React.FC = () => {
  const {
    showCombatModal,
    setShowCombatModal,
    activePlayer,
    activePlayerTile,
    players,
    monsters,
    hauntActive,
    traitorId,
    updateTrait,
    logMessage,
    useItem,
    setTombstoneVictim,
  } = useGame();

  const [selectedTargetId, setSelectedTargetId] = useState<string>('');
  const [selectedWeaponId, setSelectedWeaponId] = useState<string>('unarmed');
  const [isRolling, setIsRolling] = useState(false);
  const [combatOutcome, setCombatOutcome] = useState<{
    attackerRolls: number[];
    attackerTotal: number;
    defenderRolls: number[];
    defenderTotal: number;
    diff: number;
    winner: 'attacker' | 'defender' | 'tie';
    damageApplied: boolean;
    monsterStunned: boolean;
    targetDied: boolean;
    stolenItemName?: string;
  } | null>(null);

  if (!showCombatModal || !activePlayerTile) return null;

  // Find all possible targets in the current room
  // 1. Monsters in this room
  const roomMonsters = monsters.filter(
    m => m.x === activePlayerTile.x && m.y === activePlayerTile.y && m.floor === activePlayerTile.floor
  );

  // 2. Opposing players in this room (Survivors can attack Traitor; Traitor can attack Survivors)
  const roomPlayers = players.filter(p => {
    if (p.id === activePlayer.id || p.isDead) return false;
    // Check if on same tile
    const sameTile = p.id !== activePlayer.id; // in GameContext position matches activePlayer
    if (!sameTile) return false;
    if (hauntActive) {
      if (activePlayer.isTraitor) return !p.isTraitor;
      return p.isTraitor;
    }
    return false;
  });

  const targets: CombatTarget[] = [
    ...roomMonsters.map(m => ({
      type: 'monster' as const,
      id: m.id,
      name: m.name,
      might: m.might,
      speed: m.speed,
      image: m.image,
      isMonster: true,
      monsterRef: m,
    })),
    ...roomPlayers.map(p => ({
      type: 'player' as const,
      id: p.id,
      name: p.name,
      might: p.traits.might.values[p.traits.might.currentIndex] || 2,
      speed: p.traits.speed.values[p.traits.speed.currentIndex] || 2,
      image: p.imagePath,
      isMonster: false,
      playerRef: p,
    })),
  ];

  // Set default target if none selected
  const currentTarget = targets.find(t => t.id === selectedTargetId) || targets[0];

  // Attacker weapons in inventory
  const weapons = activePlayer.inventory.filter(i => 
    i.effect.toLowerCase().includes('weapon') ||
    i.name.includes('Hammer') ||
    i.name.includes('Dagger') ||
    i.name.includes('Axe') ||
    i.name.includes('Bullets')
  );

  // Calculate attacker Might dice
  const baseMight = activePlayer.traits.might.values[activePlayer.traits.might.currentIndex] || 2;
  let bonusDice = 0;
  let selectedWeaponCard: Card | undefined;

  if (selectedWeaponId !== 'unarmed') {
    selectedWeaponCard = weapons.find(w => w.id === selectedWeaponId);
    if (selectedWeaponCard?.name.includes('Hammer')) bonusDice += 1;
    if (selectedWeaponCard?.name.includes('Dagger')) bonusDice += 2;
    if (selectedWeaponCard?.name.includes('Bullets')) bonusDice += 2;
  }

  // Traitor blood moon bonus (+1 die)
  if (activePlayer.isTraitor) {
    bonusDice += 1;
  }

  const attackerDiceCount = Math.max(1, baseMight + bonusDice);
  const defenderDiceCount = Math.max(1, currentTarget ? currentTarget.might : 2);

  // Roll Betrayal Dice (0, 1, or 2)
  const rollBetrayalDie = (): number => {
    const r = Math.random();
    if (r < 0.333) return 0;
    if (r < 0.666) return 1;
    return 2;
  };

  const handleExecuteCombat = () => {
    if (!currentTarget) return;
    setIsRolling(true);
    soundManager.playDiceRoll();

    setTimeout(() => {
      const aRolls: number[] = Array.from({ length: attackerDiceCount }, () => rollBetrayalDie());
      const dRolls: number[] = Array.from({ length: defenderDiceCount }, () => rollBetrayalDie());

      const aTotal = aRolls.reduce<number>((sum, n) => sum + n, 0);
      const dTotal = dRolls.reduce<number>((sum, n) => sum + n, 0);
      const diff = Math.abs(aTotal - dTotal);

      let winner: 'attacker' | 'defender' | 'tie' = 'tie';
      let monsterStunned = false;
      let targetDied = false;
      let stolenItemName: string | undefined;

      if (aTotal > dTotal) {
        winner = 'attacker';
        soundManager.playVictory();

        if (currentTarget.isMonster && currentTarget.monsterRef) {
          currentTarget.monsterRef.isStunned = true;
          monsterStunned = true;
          logMessage(`COMBAT VICTORY: ${activePlayer.name} rolled ${aTotal} vs ${currentTarget.name}'s ${dTotal}! ${currentTarget.name} is STUNNED!`);
        } else if (currentTarget.playerRef) {
          // Deal damage to defender player
          updateTrait(currentTarget.playerRef.id, 'might', -diff);
          logMessage(`COMBAT VICTORY: ${activePlayer.name} dealt ${diff} physical damage to ${currentTarget.playerRef.name}!`);

          // Steal item if diff >= 2 and defender has un-heirloomed items
          if (diff >= 2 && currentTarget.playerRef.inventory.length > 0) {
            const stealable = currentTarget.playerRef.inventory.find(i => !i.heirloomFamily);
            if (stealable) {
              stolenItemName = stealable.name;
              currentTarget.playerRef.inventory = currentTarget.playerRef.inventory.filter(i => i.id !== stealable.id);
              activePlayer.inventory.push(stealable);
              logMessage(`ITEM STOLEN: ${activePlayer.name} stole "${stealable.name}" from ${currentTarget.playerRef.name}!`);
            }
          }
        }
      } else if (dTotal > aTotal) {
        winner = 'defender';
        soundManager.playThunder();

        // Attacker takes damage
        updateTrait(activePlayer.id, 'might', -diff);
        logMessage(`COMBAT DEFEAT: ${currentTarget.name} counterattacked! ${activePlayer.name} took ${diff} Might damage.`);
      } else {
        winner = 'tie';
        logMessage(`COMBAT TIE: ${activePlayer.name} and ${currentTarget.name} clashed with equal force (${aTotal} to ${dTotal}). No damage taken.`);
      }

      setCombatOutcome({
        attackerRolls: aRolls,
        attackerTotal: aTotal,
        defenderRolls: dRolls,
        defenderTotal: dTotal,
        diff,
        winner,
        damageApplied: true,
        monsterStunned,
        targetDied,
        stolenItemName,
      });

      setIsRolling(false);
    }, 600);
  };

  const handleClose = () => {
    setCombatOutcome(null);
    setShowCombatModal(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md p-4 animate-in fade-in duration-200">
      <div className="bg-[#171310] border-2 border-red-900/90 rounded-2xl max-w-xl w-full p-5 sm:p-6 shadow-[0_0_50px_rgba(220,38,38,0.3)] text-zinc-100 flex flex-col relative max-h-[92vh] overflow-y-auto">
        
        {/* Close Button */}
        <button
          onClick={handleClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-zinc-100 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="text-center mb-4 pb-3 border-b border-zinc-800">
          <div className="flex items-center justify-center gap-2 mb-1">
            <Swords className="w-5 h-5 text-red-500 animate-pulse" />
            <span className="text-xs font-mono font-bold tracking-widest text-red-400 uppercase">
              Combat Engagement • Might Clash
            </span>
          </div>
          <h2 className="text-2xl font-bold font-gothic text-amber-100">
            Harc a Szobában: {activePlayerTile.name}
          </h2>
          <p className="text-xs text-zinc-400">
            A támadó és védő Betrayal kockákkal dob. A különbség sebzésként vonódik le a vesztestől!
          </p>
        </div>

        {targets.length === 0 ? (
          <div className="text-center py-8 space-y-3">
            <Shield className="w-12 h-12 text-zinc-600 mx-auto" />
            <h4 className="font-gothic text-base text-zinc-300">Nincs ellenfél ebben a szobában</h4>
            <p className="text-xs text-zinc-500 max-w-xs mx-auto">
              Csak akkor kezdeményezhetsz harcot, ha szörny vagy ellenséges játékos tartózkodik a jelenlegi szobádban.
            </p>
            <button
              onClick={handleClose}
              className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-xs font-gothic font-bold rounded-xl"
            >
              Vissza a táblához
            </button>
          </div>
        ) : (
          <div className="space-y-5">
            {/* Target Selection */}
            <div>
              <label className="text-xs font-bold font-mono text-zinc-400 uppercase tracking-wider block mb-2">
                1. Célpont Kiválasztása:
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {targets.map(t => (
                  <button
                    key={t.id}
                    disabled={isRolling || !!combatOutcome}
                    onClick={() => {
                      setSelectedTargetId(t.id);
                      setCombatOutcome(null);
                    }}
                    className={`p-3 rounded-xl border flex items-center gap-3 text-left transition-all ${
                      (currentTarget?.id === t.id)
                        ? 'bg-red-950/80 border-red-500 ring-2 ring-red-500/40 shadow-lg'
                        : 'bg-zinc-950 border-zinc-800 hover:border-zinc-700 opacity-70'
                    }`}
                  >
                    <div className="w-12 h-12 rounded-lg overflow-hidden border border-red-900 bg-black flex-shrink-0">
                      <img src={t.image} alt={t.name} className="w-full h-full object-cover" />
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-xs text-amber-100 font-gothic truncate">
                          {t.name}
                        </span>
                        {t.isMonster && (
                          <span className="text-[9px] bg-red-900 text-red-200 px-1 rounded font-mono uppercase">
                            Monster
                          </span>
                        )}
                      </div>
                      <span className="text-[11px] text-zinc-400 font-mono block mt-0.5">
                        Might: <strong className="text-red-400">{t.might}</strong> kocka
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Weapon Selection */}
            <div>
              <label className="text-xs font-bold font-mono text-zinc-400 uppercase tracking-wider block mb-2">
                2. Fegyver Használata:
              </label>
              <div className="flex flex-wrap gap-2">
                <button
                  disabled={isRolling || !!combatOutcome}
                  onClick={() => setSelectedWeaponId('unarmed')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-gothic border transition-all ${
                    selectedWeaponId === 'unarmed'
                      ? 'bg-amber-900/80 border-amber-500 text-amber-100 font-bold'
                      : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  Ököl / Fegyvertelen (+0 kocka)
                </button>

                {weapons.map(w => (
                  <button
                    key={w.id}
                    disabled={isRolling || !!combatOutcome}
                    onClick={() => setSelectedWeaponId(w.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-gothic border transition-all ${
                      selectedWeaponId === w.id
                        ? 'bg-red-900/80 border-red-500 text-red-100 font-bold shadow'
                        : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    ⚔️ {w.name} {w.name.includes('Dagger') || w.name.includes('Bullets') ? '(+2 Kocka)' : '(+1 Kocka)'}
                  </button>
                ))}
              </div>
            </div>

            {/* Clash Preview Boxes */}
            <div className="grid grid-cols-2 gap-3 bg-zinc-950 p-4 rounded-xl border border-zinc-800">
              {/* Attacker */}
              <div className="text-center space-y-1">
                <span className="text-[10px] font-mono uppercase text-emerald-400 font-bold block">
                  Támadó: {activePlayer.name}
                </span>
                <div className="text-2xl font-bold font-mono text-emerald-300">
                  {attackerDiceCount} <span className="text-xs text-zinc-500">kocka</span>
                </div>
                <span className="text-[10px] text-zinc-400 block">
                  (Might: {baseMight} {bonusDice > 0 ? `+ ${bonusDice} bónusz` : ''})
                </span>
              </div>

              {/* Defender */}
              <div className="text-center space-y-1 border-l border-zinc-800">
                <span className="text-[10px] font-mono uppercase text-red-400 font-bold block">
                  Védő: {currentTarget?.name}
                </span>
                <div className="text-2xl font-bold font-mono text-red-300">
                  {defenderDiceCount} <span className="text-xs text-zinc-500">kocka</span>
                </div>
                <span className="text-[10px] text-zinc-400 block">
                  (Might: {currentTarget?.might})
                </span>
              </div>
            </div>

            {/* Combat Outcome Display */}
            {combatOutcome && (
              <div className={`p-4 rounded-xl border-2 space-y-3 animate-in fade-in duration-300 ${
                combatOutcome.winner === 'attacker'
                  ? 'bg-emerald-950/60 border-emerald-500 text-emerald-100'
                  : combatOutcome.winner === 'defender'
                    ? 'bg-red-950/60 border-red-500 text-red-100'
                    : 'bg-zinc-900 border-zinc-700 text-zinc-300'
              }`}>
                <div className="flex items-center justify-between">
                  <h4 className="font-bold font-gothic text-base">
                    {combatOutcome.winner === 'attacker' && '🎉 Győzelem! Az ellenfél sebződött!'}
                    {combatOutcome.winner === 'defender' && '💥 Vereség! Te szenvedtél sebzést!'}
                    {combatOutcome.winner === 'tie' && '⚖️ Döntetlen! Egyik fél sem sebződött.'}
                  </h4>
                  <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-black/60">
                    Különbség: {combatOutcome.diff}
                  </span>
                </div>

                {/* Dice roll breakdown */}
                <div className="grid grid-cols-2 gap-3 text-xs font-mono bg-black/40 p-2.5 rounded-lg">
                  <div>
                    <span className="text-[10px] text-zinc-400 block">Támadó dobás:</span>
                    <strong className="text-emerald-300 text-sm">
                      Összeg: {combatOutcome.attackerTotal}
                    </strong>
                    <div className="text-[10px] text-zinc-500 mt-0.5">
                      [{combatOutcome.attackerRolls.join(', ')}]
                    </div>
                  </div>
                  <div>
                    <span className="text-[10px] text-zinc-400 block">Védő dobás:</span>
                    <strong className="text-red-300 text-sm">
                      Összeg: {combatOutcome.defenderTotal}
                    </strong>
                    <div className="text-[10px] text-zinc-500 mt-0.5">
                      [{combatOutcome.defenderRolls.join(', ')}]
                    </div>
                  </div>
                </div>

                {combatOutcome.monsterStunned && (
                  <p className="text-xs text-amber-300 font-bold flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    A szörny el lett kábítva (Stunned), a következő körben nem mozoghat!
                  </p>
                )}

                {combatOutcome.stolenItemName && (
                  <p className="text-xs text-amber-300 font-bold flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-amber-400" />
                    Sikeresen elloptad a(z) „{combatOutcome.stolenItemName}” tárgyat az ellenféltől!
                  </p>
                )}
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex gap-2">
              {!combatOutcome ? (
                <button
                  disabled={isRolling || !currentTarget}
                  onClick={handleExecuteCombat}
                  className="w-full py-3 bg-gradient-to-r from-red-700 to-red-600 hover:from-red-600 hover:to-red-500 text-white font-gothic font-extrabold text-sm rounded-xl shadow-lg flex items-center justify-center gap-2 transition-all active:scale-95 disabled:opacity-50"
                >
                  <Swords className="w-4 h-4" />
                  <span>{isRolling ? 'Kockák pörgése...' : 'Támadás Végrehajtása!'}</span>
                </button>
              ) : (
                <button
                  onClick={handleClose}
                  className="w-full py-3 bg-zinc-800 hover:bg-zinc-700 text-amber-100 font-gothic font-bold text-sm rounded-xl shadow transition-all"
                >
                  Harc Lezárása & Vissza a Játékhoz
                </button>
              )}
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
