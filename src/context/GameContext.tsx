import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import {
  Floor,
  FamilyId,
  Character,
  Card,
  RoomTile,
  Monster,
  HauntData,
  Chapter,
  CampaignState,
  PlayerPosition,
  PendingTile,
  HauntProgress,
  BleakJournalEntry,
  FamilyProgress,
} from '../types/game';
import { CHAPTERS_DATA } from '../data/chaptersData';
import { INITIAL_FAMILIES, getCharacterForEra } from '../data/charactersData';
import {
  ROOM_TILES_DEFINITIONS,
  RoomTileDefinition,
  createRoomTile,
  getInitialStartingTiles,
  getTilesForChapter,
  getLockedTilesForChapter,
  rotateDoors,
  getOppositeDirection,
  areRoomsConnectedByDoors,
} from '../data/tilesData';
import {
  EVENTS_DECK,
  ITEMS_DECK,
  OMENS_DECK,
  PURGATORY_DECK,
  getEventsForChapter,
  getItemsForChapter,
  getOmensForChapter,
  getPurgatoryCardsLocked,
} from '../data/cardsData';
import { selectHauntByMatrix, HAUNTS_CATALOG } from '../data/hauntsData';
import { rollBetrayalDice, DiceRollResult } from '../utils/dice';
import { soundManager } from '../utils/audio';
import { findBestTileRotation, computeAIAction } from '../utils/botEngine';

const STORAGE_KEY = 'betrayal_legacy_save_v1';

export const getFreshInitialFamilies = (): Record<FamilyId, FamilyProgress> => ({
  green: {
    familyId: 'green',
    name: 'Greenwood Family',
    color: '#15803d',
    crestImage: '/assets/tokens/crest_green.png',
    heirlooms: [],
    deceasedMembers: [],
    winsAsSurvivor: 0,
    winsAsTraitor: 0,
  },
  red: {
    familyId: 'red',
    name: 'Dubois Family',
    color: '#b91c1c',
    crestImage: '/assets/tokens/crest_red.png',
    heirlooms: [],
    deceasedMembers: [],
    winsAsSurvivor: 0,
    winsAsTraitor: 0,
  },
  blue: {
    familyId: 'blue',
    name: 'Ingram Family',
    color: '#1d4ed8',
    crestImage: '/assets/tokens/crest_blue.png',
    heirlooms: [],
    deceasedMembers: [],
    winsAsSurvivor: 0,
    winsAsTraitor: 0,
  },
  purple: {
    familyId: 'purple',
    name: 'De la Rosa Family',
    color: '#7e22ce',
    crestImage: '/assets/tokens/crest_purple.png',
    heirlooms: [],
    deceasedMembers: [],
    winsAsSurvivor: 0,
    winsAsTraitor: 0,
  },
  yellow: {
    familyId: 'yellow',
    name: 'Van Horn Family',
    color: '#b45309',
    crestImage: '/assets/tokens/token_0.png',
    heirlooms: [],
    deceasedMembers: [],
    winsAsSurvivor: 0,
    winsAsTraitor: 0,
  },
});

export const getFreshCampaignState = (): CampaignState => ({
  currentChapterId: 0,
  completedChapters: [],
  families: getFreshInitialFamilies(),
  history: [],
  tilesState: {},
  cardTallyMarks: {},
  unlockedPurgatoryCards: [],
  retiredCards: [],
  retiredTiles: [],
  destroyedCards: [],
});

const DEFAULT_CAMPAIGN_STATE: CampaignState = getFreshCampaignState();

interface GameContextType {
  campaign: CampaignState;
  chapter: Chapter;
  players: Character[];
  activePlayerIndex: number;
  activePlayer: Character;
  currentFloor: Floor;
  setCurrentFloor: (floor: Floor) => void;
  isBasementUnlocked: boolean;
  tiles: RoomTile[];
  omenCount: number;
  hauntActive: boolean;
  hauntData: HauntData | null;
  traitorId: string | null;
  monsters: Monster[];
  moveRemaining: number;
  gameLog: string[];
  playerPositions: Record<string, PlayerPosition>;
  activePlayerPosition: PlayerPosition;
  activePlayerTile: RoomTile | undefined;

  // Deck Management & Campaign Card Lifecycle
  activeTilesDeck: RoomTileDefinition[];
  lockedTilesDeck: RoomTileDefinition[];
  activeEventsDeck: Card[];
  activeItemsDeck: Card[];
  activeOmensDeck: Card[];
  lockedPurgatoryDeck: Card[];
  unlockPurgatoryCard: (cardNum: number) => void;
  retireCard: (cardId: string) => void;
  retireTile: (tileName: string) => void;

  // Modals
  pendingCard: Card | null;
  setPendingCard: (card: Card | null) => void;
  pendingTile: PendingTile | null;
  setPendingTile: (data: PendingTile | null) => void;
  diceRollResult: DiceRollResult | null;
  setDiceRollResult: (res: DiceRollResult | null) => void;
  showDiceModal: boolean;
  setShowDiceModal: (show: boolean) => void;
  showHauntModal: boolean;
  setShowHauntModal: (show: boolean) => void;
  showBleakJournal: boolean;
  setShowBleakJournal: (show: boolean) => void;
  showRulesModal: boolean;
  setShowRulesModal: (show: boolean) => void;
  showCampaignHub: boolean;
  setShowCampaignHub: (show: boolean) => void;
  showMainMenu: boolean;
  setShowMainMenu: (show: boolean) => void;
  showSettingsModal: boolean;
  setShowSettingsModal: (show: boolean) => void;
  showCreditsModal: boolean;
  setShowCreditsModal: (show: boolean) => void;
  showSaveLoadModal: boolean;
  setShowSaveLoadModal: (show: boolean) => void;
  showCombatModal: boolean;
  setShowCombatModal: (show: boolean) => void;
  showTradeModal: boolean;
  setShowTradeModal: (show: boolean) => void;
  tombstoneVictim: Character | null;
  setTombstoneVictim: (char: Character | null) => void;
  epilogueData: { isOpen: boolean; winner: 'survivors' | 'traitor'; casualties: string[]; notes: string } | null;
  setEpilogueData: (data: { isOpen: boolean; winner: 'survivors' | 'traitor'; casualties: string[]; notes: string } | null) => void;
  showDeckInspector: boolean;
  setShowDeckInspector: (show: boolean) => void;
  showStickerModal: boolean;
  setShowStickerModal: (show: boolean) => void;
  showNewGameModal: boolean;
  setShowNewGameModal: (show: boolean) => void;
  resetManorAndCards: (targetChapterId?: number) => void;
  applyTileSticker: (
    tileName: string,
    stickerType: 'ghost' | 'passage' | 'plank' | 'blood_sigil' | 'family_crest' | 'fog',
    familyId?: FamilyId
  ) => void;
  showSetupWizard: boolean;
  setShowSetupWizard: (show: boolean) => void;
  selectedCharacterForSheet: Character | null;
  setSelectedCharacterForSheet: (char: Character | null) => void;

  isAIPaused: boolean;
  toggleAIPause: () => void;
  togglePlayerAI: (characterId: string) => void;
  makeAllPlayersAI: () => void;
  makeAllPlayersHuman: () => void;
  aiSpeed: 'slow' | 'normal' | 'fast';
  setAISpeed: (speed: 'slow' | 'normal' | 'fast') => void;
  isCameraFollowing: boolean;
  setIsCameraFollowing: (following: boolean) => void;

  // Actions
  startChapter: (chapterId: number, selectedFamilies: FamilyId[], aiFlags?: boolean[], customNames?: Record<FamilyId, string>, resetLegacyState?: boolean) => void;
  setCharacterCustomName: (familyId: FamilyId, newName: string) => void;
  recordDeathCause: (characterId: string, cause: string) => void;
  movePlayer: (dx: number, dy: number) => void;
  moveToTile: (tile: RoomTile) => void;
  useFloorTransition: (destinationFloor: Floor, targetX: number, targetY: number, label: string) => void;
  canMoveInDirection: (dir: 'north' | 'east' | 'south' | 'west') => {
    allowed: boolean;
    reason?: string;
    isExploration?: boolean;
    targetTile?: RoomTile;
  };
  exploreDoor: (
    x: number,
    y: number,
    floor: Floor,
    fromDir?: 'north' | 'east' | 'south' | 'west',
    parentTile?: RoomTile
  ) => void;
  confirmTilePlacement: (rotation: 0 | 90 | 180 | 270) => void;
  drawCard: (type: 'event' | 'item' | 'omen') => void;
  resolveEventCard: (card: Card, rollResult: number) => void;
  makeHauntRoll: () => void;
  startHaunt: () => void;
  endTurn: () => void;
  updateTrait: (characterId: string, traitName: 'might' | 'speed' | 'sanity' | 'knowledge', delta: number) => void;
  useItem: (characterId: string, cardId: string) => void;
  heirloomItem: (cardId: string, familyId: FamilyId) => void;
  familiesHeirloomedThisChapter: Record<FamilyId, boolean>;
  tallyCard: (cardId: string) => void;
  destroyCard: (cardId: string) => void;
  openBleakJournalEntry: (entryNumber: number) => void;
  executeBleakJournalAction: (entryNumber: number) => void;
  selectedBleakJournalEntry: BleakJournalEntry | null;
  setSelectedBleakJournalEntry: (entry: BleakJournalEntry | null) => void;
  hauntProgress: HauntProgress;
  fetchWaterBucket: () => void;
  douseRitualBrazier: () => void;
  escapeManor: () => void;
  performBloodSacrifice: () => void;
  triggerCombatModal: () => void;
  executeRoomSpecialAction: (roomName?: string) => void;
  useSecretPassage: (targetTileName?: string) => void;
  communeWithGhost: () => void;
  restAtPlankBarricade: () => void;
  communeWithBloodSigil: () => void;
  logMessage: (msg: string) => void;
  concludeChapter: (winner: 'survivors' | 'traitor', casualties: string[], notes: string) => void;
  resetCampaign: () => void;
  exportCampaign: () => void;
  importCampaign: (jsonString: string) => boolean;
}

const GameContext = createContext<GameContextType | undefined>(undefined);

export const GameProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Campaign persistence
  const [campaign, setCampaign] = useState<CampaignState>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error('Failed to load campaign save:', e);
    }
    return DEFAULT_CAMPAIGN_STATE;
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(campaign));
    } catch (e) {
      console.error('Failed to persist campaign state:', e);
    }
  }, [campaign]);

  // Active Game State
  const [chapter, setChapter] = useState<Chapter>(() => CHAPTERS_DATA[campaign.currentChapterId || 0] || CHAPTERS_DATA[0]);
  const [players, setPlayers] = useState<Character[]>(() => [
    { ...getCharacterForEra('green', 1666), isAI: false },
    { ...getCharacterForEra('red', 1666), isAI: true },
    { ...getCharacterForEra('blue', 1666), isAI: true },
  ]);
  const [isAIPaused, setIsAIPaused] = useState(false);
  const [aiSpeed, setAISpeed] = useState<'slow' | 'normal' | 'fast'>('normal');
  const [isCameraFollowing, setIsCameraFollowing] = useState(true);

  const toggleAIPause = () => setIsAIPaused(prev => !prev);
  const togglePlayerAI = (characterId: string) => {
    setPlayers(prev => prev.map(p => p.id === characterId ? { ...p, isAI: !p.isAI } : p));
  };
  const makeAllPlayersAI = () => {
    setPlayers(prev => prev.map(p => ({ ...p, isAI: true })));
    logMessage('🤖 [AI Teszt Mód]: Mostantól MINDEN játékost az AI vezérel automatikusan! Dőlj hátra és figyeld a döntéseit.');
  };
  const makeAllPlayersHuman = () => {
    setPlayers(prev => prev.map(p => ({ ...p, isAI: false })));
    logMessage('👤 [Kézi Mód]: Minden játékos átváltva emberi kézi vezérlésre.');
  };
  const [activePlayerIndex, setActivePlayerIndex] = useState(0);
  const [currentFloor, setCurrentFloor] = useState<Floor>('ground');
  const [tiles, setTiles] = useState<RoomTile[]>(() => getInitialStartingTiles(campaign.currentChapterId || 0));
  const [playerPositions, setPlayerPositions] = useState<Record<string, PlayerPosition>>({
    [players[0]?.id || 'p0']: { x: 0, y: 0, floor: 'ground' },
    [players[1]?.id || 'p1']: { x: 0, y: 0, floor: 'ground' },
    [players[2]?.id || 'p2']: { x: 0, y: 0, floor: 'ground' },
  });

  const [availableTilesDeck, setAvailableTilesDeck] = useState<RoomTileDefinition[]>(() => 
    getTilesForChapter(campaign.currentChapterId || 0, campaign.retiredTiles || [])
  );
  const [discardedTilesDeck, setDiscardedTilesDeck] = useState<RoomTileDefinition[]>([]);

  const [omenCount, setOmenCount] = useState(0);
  const [lastTriggeringOmen, setLastTriggeringOmen] = useState<Card | null>(null);
  const [hauntActive, setHauntActive] = useState(false);
  const [hauntData, setHauntData] = useState<HauntData | null>(null);
  const [traitorId, setTraitorId] = useState<string | null>(null);
  const [monsters, setMonsters] = useState<Monster[]>([]);
  const [hauntProgress, setHauntProgress] = useState<HauntProgress>({
    brazierDousedCount: 0,
    brazierExtinguished: false,
    survivorsEscaped: [],
    sacrificesCount: 0,
  });
  const [moveRemaining, setMoveRemaining] = useState<number>(3);
  const [gameLog, setGameLog] = useState<string[]>([
    '★ PROLOGUE (1666): The Founding of the Manor has begun.',
    '• Pioneer Setup: Ground, Upper, and Outside floors available.',
    '• BASEMENT IS SEALED: No cellar landing or basement rooms exist in 1666 (unlocks in Chapter 1).',
    '• NO OMEN DECK IN PROLOGUE: Only Item & Event decks are in play as per official rules (Omen rooms yield Events).',
    '• 19 Pioneer tiles in the draw stack. All later era tiles & cards remain sealed in Purgatory.',
  ]);

  // Modals & Interactivity
  const [pendingCard, setPendingCard] = useState<Card | null>(null);
  const [pendingTile, setPendingTile] = useState<PendingTile | null>(null);
  const [diceRollResult, setDiceRollResult] = useState<DiceRollResult | null>(null);
  const [showDiceModal, setShowDiceModal] = useState(false);
  const [showHauntModal, setShowHauntModal] = useState(false);
  const [showBleakJournal, setShowBleakJournal] = useState(false);
  const [showRulesModal, setShowRulesModal] = useState(false);
  const [showCampaignHub, setShowCampaignHub] = useState(false);
  const [showCombatModal, setShowCombatModal] = useState(false);
  const [showDeckInspector, setShowDeckInspector] = useState(false);
  const [showStickerModal, setShowStickerModal] = useState(false);
  const [showMainMenu, setShowMainMenu] = useState(true);
  const [showNewGameModal, setShowNewGameModal] = useState(false);
  const [drawnEventCardIds, setDrawnEventCardIds] = useState<string[]>([]);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [showCreditsModal, setShowCreditsModal] = useState(false);
  const [showSaveLoadModal, setShowSaveLoadModal] = useState(false);
  const [showTradeModal, setShowTradeModal] = useState(false);
  // Track families who have designated their 1 heirloom in the current chapter
  const [familiesHeirloomedThisChapter, setFamiliesHeirloomedThisChapter] = useState<Record<FamilyId, boolean>>({
    green: false,
    red: false,
    blue: false,
    purple: false,
    yellow: false,
  });

  const [tombstoneVictim, setTombstoneVictim] = useState<Character | null>(null);
  const [epilogueData, setEpilogueData] = useState<{ isOpen: boolean; winner: 'survivors' | 'traitor'; casualties: string[]; notes: string } | null>(null);
  const [selectedBleakJournalEntry, setSelectedBleakJournalEntry] = useState<BleakJournalEntry | null>(null);
  const [showSetupWizard, setShowSetupWizard] = useState<boolean>(false);
  const [selectedCharacterForSheet, setSelectedCharacterForSheet] = useState<Character | null>(null);

  // Deck Lifecycle & Restrictions
  const isBasementUnlocked = chapter.id >= 1;

  const activeEventsDeck = getEventsForChapter(
    chapter.id,
    campaign.unlockedPurgatoryCards || [],
    campaign.retiredCards || []
  );
  const activeItemsDeck = getItemsForChapter(
    chapter.id,
    campaign.unlockedPurgatoryCards || [],
    campaign.retiredCards || []
  );
  const activeOmensDeck = getOmensForChapter(
    chapter.id,
    campaign.unlockedPurgatoryCards || [],
    campaign.retiredCards || []
  );
  const lockedPurgatoryDeck = getPurgatoryCardsLocked(campaign.unlockedPurgatoryCards || []);
  const lockedTilesDeck = getLockedTilesForChapter(chapter.id);
  const activeTilesDeck = availableTilesDeck;

  // If player is accidentally on basement when it's locked, bring to ground
  useEffect(() => {
    if (!isBasementUnlocked && currentFloor === 'basement') {
      setCurrentFloor('ground');
    }
  }, [isBasementUnlocked, currentFloor]);

  const unlockPurgatoryCard = (cardNum: number) => {
    if ((campaign.unlockedPurgatoryCards || []).includes(cardNum)) return;
    setCampaign(prev => ({
      ...prev,
      unlockedPurgatoryCards: [...(prev.unlockedPurgatoryCards || []), cardNum],
    }));
    logMessage(`[PURGATORY UNLOCK] Card ${cardNum} has been unsealed from the Purgatory box into the active deck!`);
    soundManager.playVictory();
  };

  const retireCard = (cardId: string) => {
    setCampaign(prev => ({
      ...prev,
      retiredCards: [...(prev.retiredCards || []), cardId],
    }));
    logMessage(`[BURIED / RETIRED] Card has been banished from future chapters.`);
  };

  const retireTile = (tileName: string) => {
    setCampaign(prev => ({
      ...prev,
      retiredTiles: [...(prev.retiredTiles || []), tileName],
    }));
    setAvailableTilesDeck(prev => prev.filter(t => t.name !== tileName));
    logMessage(`[SEALED TILE] Room "${tileName}" has been permanently sealed from the manor.`);
  };

  const openBleakJournalEntry = (entryNumber: number) => {
    let foundEntry: BleakJournalEntry | null = null;
    CHAPTERS_DATA.forEach(ch => {
      const match = ch.bleakJournalEntries.find(e => e.number === entryNumber);
      if (match) foundEntry = match;
    });

    if (foundEntry) {
      setSelectedBleakJournalEntry(foundEntry);
      setShowBleakJournal(true);
      soundManager.playCardFlip();
      logMessage(`[BLEAK JOURNAL] Opened Entry #${entryNumber}: "${(foundEntry as BleakJournalEntry).title}"`);
    } else {
      setShowBleakJournal(true);
    }
  };

  const destroyCard = (cardId: string) => {
    soundManager.playThunder();
    setCampaign(prev => ({
      ...prev,
      destroyedCards: [...new Set([...(prev.destroyedCards || []), cardId])],
      retiredCards: [...new Set([...(prev.retiredCards || []), cardId])],
    }));

    // Remove from active players inventory if held
    setPlayers(prev => prev.map(p => ({
      ...p,
      inventory: p.inventory.filter(i => i.id !== cardId),
    })));

    // Clear from pending if it is pending
    if (pendingCard && pendingCard.id === cardId) {
      setPendingCard(null);
    }

    logMessage(`[LEGACY DESTROY] Card "${cardId}" has been PERMANENTLY DESTROYED (torn up)!`);
  };

  const tallyCard = (cardId: string) => {
    const currentCount = (campaign.cardTallyMarks?.[cardId] || 0) + 1;
    setCampaign(prev => ({
      ...prev,
      cardTallyMarks: {
        ...(prev.cardTallyMarks || {}),
        [cardId]: currentCount,
      },
    }));

    // Find card definition
    const allCards = [...EVENTS_DECK, ...ITEMS_DECK, ...OMENS_DECK];
    const cardDef = allCards.find(c => c.id === cardId);
    const cardName = cardDef?.name || cardId;
    const maxMarks = cardDef?.maxTallyMarks || 3;

    logMessage(`[LEGACY TALLY] Marked an 'X' on "${cardName}" (${currentCount}/${maxMarks})!`);
    soundManager.playStep();

    if (currentCount >= maxMarks) {
      logMessage(`★ TALLY COMPLETED for "${cardName}"!`);
      if (cardDef?.onTallyComplete) {
        const { action, unsealCardNumber, journalEntryNumber, description } = cardDef.onTallyComplete;
        logMessage(`[LEGACY TRIGGER] ${description}`);
        
        if (action === 'unseal' && unsealCardNumber) {
          unlockPurgatoryCard(unsealCardNumber);
          destroyCard(cardId);
        } else if (action === 'journal' && journalEntryNumber) {
          openBleakJournalEntry(journalEntryNumber);
        } else if (action === 'destroy') {
          destroyCard(cardId);
        }
      } else {
        destroyCard(cardId);
      }
    }
  };

  const executeBleakJournalAction = (entryNumber: number) => {
    let targetEntry: BleakJournalEntry | undefined;
    for (const ch of CHAPTERS_DATA) {
      const match = ch.bleakJournalEntries.find(e => e.number === entryNumber);
      if (match) {
        targetEntry = match;
        break;
      }
    }

    if (!targetEntry || !targetEntry.actionRequired) return;

    const action = targetEntry.actionRequired;
    if (action.type === 'unseal_purgatory' && action.purgatoryNumber) {
      unlockPurgatoryCard(action.purgatoryNumber);
    } else if (action.type === 'destroy_card') {
      if (action.cardId) destroyCard(action.cardId);
      if (action.cardName) {
        const match = [...EVENTS_DECK, ...ITEMS_DECK, ...OMENS_DECK].find(c => c.name === action.cardName);
        if (match) destroyCard(match.id);
      }
      if (action.purgatoryNumber) {
        unlockPurgatoryCard(action.purgatoryNumber);
      }
    } else if (action.type === 'ghost_token' && action.roomName) {
      setTiles(prev => prev.map(t => t.name === action.roomName ? { ...t, ghostToken: true } : t));
      setCampaign(prev => ({
        ...prev,
        tilesState: {
          ...prev.tilesState,
          [action.roomName!]: {
            ...(prev.tilesState[action.roomName!] || {}),
            ghostToken: true,
          },
        },
      }));
      logMessage(`[GHOST TOKEN] Supernatural ghost mark permanently inscribed on ${action.roomName}!`);
      soundManager.playThunder();
    }
  };

  const applyTileSticker = (
    tileName: string,
    stickerType: 'ghost' | 'passage' | 'plank' | 'blood_sigil' | 'family_crest' | 'fog',
    familyId?: FamilyId
  ) => {
    setTiles(prev => prev.map(t => {
      if (t.name !== tileName) return t;
      const updated = { ...t };
      if (stickerType === 'ghost') updated.ghostToken = true;
      if (stickerType === 'plank') updated.plankToken = true;
      if (stickerType === 'passage') updated.passageToken = true;
      if (stickerType === 'blood_sigil') updated.bloodSigilToken = true;
      if (stickerType === 'family_crest') updated.crestToken = familyId;
      if (stickerType === 'fog') updated.fogToken = true;
      return updated;
    }));

    setCampaign(prev => ({
      ...prev,
      tilesState: {
        ...prev.tilesState,
        [tileName]: {
          ...(prev.tilesState[tileName] || {}),
          ...(stickerType === 'ghost' ? { ghostToken: true } : {}),
          ...(stickerType === 'plank' ? { plankToken: true } : {}),
          ...(stickerType === 'passage' ? { passageToken: true } : {}),
          ...(stickerType === 'blood_sigil' ? { bloodSigilToken: true } : {}),
          ...(stickerType === 'family_crest' ? { crestToken: familyId } : {}),
          ...(stickerType === 'fog' ? { fogToken: true } : {}),
        },
      },
    }));

    logMessage(`[STICKER APPLIED] Permanently attached ${stickerType.toUpperCase()} sticker to room "${tileName}"!`);
  };

  const activePlayer = players[activePlayerIndex] || players[0];
  const activePlayerPosition: PlayerPosition = playerPositions[activePlayer?.id] || { x: 0, y: 0, floor: currentFloor };
  const activePlayerTile: RoomTile | undefined = tiles.find(
    t => t.x === activePlayerPosition.x && t.y === activePlayerPosition.y && t.floor === activePlayerPosition.floor
  );

  const logMessage = (msg: string) => {
    setGameLog(prev => [msg, ...prev.slice(0, 49)]);
  };

  const setCharacterCustomName = (familyId: FamilyId, newName: string) => {
    const trimmed = newName.trim();
    if (!trimmed) return;

    // Save in campaign family record
    setCampaign(prev => ({
      ...prev,
      families: {
        ...prev.families,
        [familyId]: {
          ...(prev.families[familyId] || {}),
          customHeroName: trimmed,
        },
      },
    }));

    // Update active player's name if currently playing
    setPlayers(prev => prev.map(p => {
      if (p.familyId === familyId) {
        return { ...p, name: trimmed };
      }
      return p;
    }));

    logMessage(`[LEGACY FAMILY BOOK] Renamed ${familyId.toUpperCase()} family hero to: "${trimmed}"`);
  };

  const recordDeathCause = (characterId: string, cause: string) => {
    setPlayers(prev => prev.map(p => {
      if (p.id === characterId) {
        return { ...p, deathCause: cause };
      }
      return p;
    }));
  };

  // Sync active player's initial speed to moveRemaining
  useEffect(() => {
    if (activePlayer) {
      const speedVal = activePlayer.traits.speed.values[activePlayer.traits.speed.currentIndex] || 3;
      setMoveRemaining(speedVal);
    }
  }, [activePlayerIndex]);

  // Start a new Chapter
  const startChapter = (
    chapterId: number,
    selectedFamilies: FamilyId[],
    aiFlags?: boolean[],
    customNames?: Record<FamilyId, string>,
    resetLegacyState?: boolean
  ) => {
    let activeCampaign = campaign;
    if (resetLegacyState) {
      activeCampaign = getFreshCampaignState();
      activeCampaign.currentChapterId = chapterId;
      setCampaign(activeCampaign);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(activeCampaign));
      } catch (e) {
        console.error('Failed to save fresh campaign:', e);
      }
    }

    const ch = CHAPTERS_DATA.find(c => c.id === chapterId) || CHAPTERS_DATA[0];
    setChapter(ch);

    const newPlayers = selectedFamilies.map((famId, idx) => {
      const char = getCharacterForEra(famId, ch.year);
      const familyProg = activeCampaign.families[famId];

      // Check for custom name: explicitly passed or previously saved in campaign
      const activeCustomName = customNames?.[famId] || (!resetLegacyState ? familyProg?.customHeroName : undefined);
      if (activeCustomName) {
        char.name = activeCustomName;
      }

      // Check if this character survived a previous consecutive chapter (e.g. Chapter 0 to Chapter 1, only 24 years passed)
      if (!resetLegacyState && familyProg?.livingAncestors && familyProg.livingAncestors.length > 0) {
        const lastAncestor = familyProg.livingAncestors[0];
        const yearsDiff = ch.year - lastAncestor.lastSurvivedYear;
        // If within human lifetime (less than 45 years passed), hero carries over as an elder survivor!
        if (yearsDiff > 0 && yearsDiff <= 45 && lastAncestor.age + yearsDiff < 85) {
          char.name = `${lastAncestor.name} (Idősebb / Elder)`;
          char.age = lastAncestor.age + yearsDiff;
          char.bio = `Túlélte az ${lastAncestor.lastSurvivedYear}-as kísértést. ${yearsDiff} évvel később megtörten, de tapasztaltan tért vissza a házba.`;
        }
      }

      // Give any heirloomed items from campaign
      if (!resetLegacyState && familyProg && familyProg.heirlooms.length > 0) {
        familyProg.heirlooms.forEach(hName => {
          const itemMatch = ITEMS_DECK.find(it => it.name === hName);
          if (itemMatch) {
            char.inventory.push({ ...itemMatch, heirloomFamily: famId });
          }
        });
      }

      return {
        ...char,
        isAI: aiFlags ? !!aiFlags[idx] : idx > 0,
      };
    });

    setPlayers(newPlayers);
    setActivePlayerIndex(0);
    setCurrentFloor('ground');
    
    // Set starting tiles and apply saved ghost/crest tokens from campaign (or clean tiles if resetLegacyState)
    const startingTilesDefs = getInitialStartingTiles(chapterId);
    const initTiles = startingTilesDefs.map(tile => {
      if (!resetLegacyState) {
        const saved = activeCampaign.tilesState[tile.name];
        if (saved) {
          return {
            ...tile,
            ghostToken: saved.ghostToken,
            plankToken: saved.plankToken,
            runeToken: saved.runeToken,
            passageToken: saved.passageToken,
            bloodSigilToken: saved.bloodSigilToken,
            crestToken: saved.crestToken,
            fogToken: saved.fogToken,
          };
        }
      }
      return {
        ...tile,
        ghostToken: undefined,
        plankToken: undefined,
        runeToken: undefined,
        passageToken: undefined,
        bloodSigilToken: undefined,
        crestToken: undefined,
        fogToken: undefined,
      };
    });

    setTiles(initTiles);
    
    // Available tile stack filtered for this chapter (clean if resetLegacyState)
    const chapterTiles = getTilesForChapter(chapterId, !resetLegacyState ? (activeCampaign.retiredTiles || []) : []);
    setAvailableTilesDeck(chapterTiles);
    setDiscardedTilesDeck([]);

    setOmenCount(0);
    setLastTriggeringOmen(null);
    setHauntActive(false);
    setHauntData(null);
    setTraitorId(null);
    setMonsters([]);
    setPendingCard(null);
    setPendingTile(null);
    setDiceRollResult(null);
    setShowDiceModal(false);
    setShowCombatModal(false);
    setFamiliesHeirloomedThisChapter({
      green: false,
      red: false,
      blue: false,
      purple: false,
      yellow: false,
    });
    setHauntProgress({
      brazierDousedCount: 0,
      brazierExtinguished: false,
      survivorsEscaped: [],
      sacrificesCount: 0,
    });

    // If starting Chapter 1 (1690), automatically unlock Card 200 (Bloodied Key) from Purgatory!
    if (chapterId >= 1 && !(activeCampaign.unlockedPurgatoryCards || []).includes(200)) {
      setCampaign(prev => ({
        ...prev,
        unlockedPurgatoryCards: [...new Set([...(prev.unlockedPurgatoryCards || []), 200])],
      }));
    }

    const initialPositions: Record<string, PlayerPosition> = {};
    newPlayers.forEach(p => {
      initialPositions[p.id] = { x: 0, y: 0, floor: 'ground' };
    });
    setPlayerPositions(initialPositions);

    const speedVal = newPlayers[0].traits.speed.values[newPlayers[0].traits.speed.currentIndex] || 3;
    setMoveRemaining(speedVal);

    // Reset session drawn cards so all events are fresh
    setDrawnEventCardIds([]);

    if (resetLegacyState) {
      setGameLog([
        '========================================================',
        '🧹 [TISZTA ÚJ JÁTÉK]: A kastély szobái, matricái és az eseménykártyák alaphelyzetbe lettek állítva!',
        '• Minden korábbi matrica (Köd, Szellem, Átjáró, Barikád, Vérpecsét) eltávolítva a szobákról.',
        '• Minden korábbi kártyajelölés, kártyakikötés és családi ereklye törölve a lapokról.',
        '• A játék érintetlen, eredeti kastély- és kártyapakli állapottal indul.',
        '========================================================',
        chapterId === 0
          ? '★ PROLOGUE (1666): The Founding of the Manor begins.'
          : `★ CHAPTER ${chapterId}: ${ch.title} (${ch.year}) begins.`
      ]);
    } else {
      if (chapterId === 0) {
        logMessage('★ PROLOGUE (1666): The Founding of the Manor begins.');
        logMessage('• Restricted Pioneer Setup: Ground, Upper, and Outside floors.');
        logMessage('• BASEMENT IS SEALED: No cellar landing or basement tiles exist yet.');
        logMessage('• NO OMEN DECK IN PROLOGUE: Only Item & Event decks are in play (Omen rooms yield Events).');
        logMessage('• 19 Pioneer tiles in the draw stack. All later era tiles & cards remain sealed in Purgatory.');
      } else {
        logMessage(`★ CHAPTER ${chapterId}: ${ch.title} (${ch.year}) begins.`);
        if (chapterId === 1) {
          logMessage('• BASEMENT UNLOCKED: Excavation unearths Basement Landing and 8 subterranean tiles!');
          logMessage('• PURGATORY UNLOCKED: Card 200 (The Bloodied Key) added to Item deck.');
        }
        logMessage(`• Active draw stack: ${chapterTiles.length} tiles for era ${ch.year}.`);
      }
    }
    soundManager.playThunder();
  };

  // Direction helper check for valid movement
  const canMoveInDirection = (dir: 'north' | 'east' | 'south' | 'west') => {
    const currentPos = playerPositions[activePlayer?.id] || { x: 0, y: 0, floor: currentFloor };
    const currentTile = tiles.find(
      t => t.x === currentPos.x && t.y === currentPos.y && t.floor === currentPos.floor
    );
    if (!currentTile) {
      return { allowed: false, reason: 'Current tile not found' };
    }

    if (!currentTile.doors[dir]) {
      return { allowed: false, reason: `No door facing ${dir} (solid wall)` };
    }

    const deltaMap = {
      north: { dx: 0, dy: -1 },
      south: { dx: 0, dy: 1 },
      east: { dx: 1, dy: 0 },
      west: { dx: -1, dy: 0 },
    };
    const { dx, dy } = deltaMap[dir];
    const targetX = currentPos.x + dx;
    const targetY = currentPos.y + dy;

    const targetTile = tiles.find(
      t => t.x === targetX && t.y === targetY && t.floor === currentPos.floor
    );

    if (targetTile) {
      const opp = getOppositeDirection(dir);
      if (!targetTile.doors[opp]) {
        return {
          allowed: false,
          reason: `${targetTile.name} has no connecting door on that wall`,
        };
      }
      return {
        allowed: moveRemaining > 0,
        reason: moveRemaining <= 0 ? 'No movement points remaining' : undefined,
        isExploration: false,
        targetTile,
      };
    }

    // Unexplored door
    return {
      allowed: moveRemaining > 0,
      reason: moveRemaining <= 0 ? 'No movement points remaining' : undefined,
      isExploration: true,
    };
  };

  // Move Active Player in a cardinal direction (dx, dy)
  const movePlayer = (dx: number, dy: number) => {
    if (moveRemaining <= 0) {
      logMessage('No movement points left! End your turn or take an action.');
      return;
    }

    const currentPos = playerPositions[activePlayer.id] || { x: 0, y: 0, floor: currentFloor };
    const currentTile = tiles.find(
      t => t.x === currentPos.x && t.y === currentPos.y && t.floor === currentPos.floor
    );

    if (!currentTile) {
      logMessage('Could not locate character tile!');
      return;
    }

    // Determine direction
    let dir: 'north' | 'east' | 'south' | 'west' | null = null;
    if (dx === 0 && dy === -1) dir = 'north';
    else if (dx === 0 && dy === 1) dir = 'south';
    else if (dx === 1 && dy === 0) dir = 'east';
    else if (dx === -1 && dy === 0) dir = 'west';

    if (!dir) {
      logMessage('Invalid movement direction.');
      return;
    }

    // Rule: Must have open door leading in that direction
    if (!currentTile.doors[dir]) {
      logMessage(`Cannot move ${dir.toUpperCase()}: Solid wall in ${currentTile.name}.`);
      return;
    }

    const targetX = currentPos.x + dx;
    const targetY = currentPos.y + dy;

    // Check if target tile exists on this floor
    const targetTile = tiles.find(
      t => t.x === targetX && t.y === targetY && t.floor === currentPos.floor
    );

    if (targetTile) {
      // Rule: Adjacent room must have an open door facing back
      const oppDir = getOppositeDirection(dir);
      if (!targetTile.doors[oppDir]) {
        logMessage(`Cannot enter ${targetTile.name}: Blocked by a solid wall on that side!`);
        return;
      }

      // Valid move to existing room
      // Betrayal Legacy Rule: Plank / Barricaded Token Obstacle
      if (targetTile.plankToken) {
        logMessage(`🚧 [DESZKÁZOTT AJTÓ]: ${targetTile.name} be van deszkázva (Plank Token)! Áttöréséhez 2 mozgáspontra volt szükség.`);
        setMoveRemaining(prev => Math.max(0, prev - 2));
      } else {
        setMoveRemaining(prev => Math.max(0, prev - 1));
      }

      setPlayerPositions(prev => ({
        ...prev,
        [activePlayer.id]: { x: targetX, y: targetY, floor: currentPos.floor },
      }));
      logMessage(`${activePlayer.name} moved into ${targetTile.name}. (${moveRemaining - 1} moves left)`);
      soundManager.playStep();

      // Betrayal Legacy Rule: Family Domain Crest Sanctuary Bonus
      if (targetTile.crestToken) {
        const domainFamily = INITIAL_FAMILIES[targetTile.crestToken];
        if (targetTile.crestToken === activePlayer.familyId) {
          logMessage(`🛡️ [CSALÁDI BIRTOK]: ${activePlayer.name} belépett a ${domainFamily.name} ősi birtokára! A családi védőszentek nyugalmat adnak (+1 Lépés / Bátorság).`);
          setMoveRemaining(prev => prev + 1);
        } else {
          logMessage(`🛡️ [IDEGEN BIRTOK]: ${targetTile.name} a(z) ${domainFamily.name} birtoka.`);
        }
      }

      // Check special room rule
      if (targetTile.specialRule) {
        logMessage(`Room rule: ${targetTile.specialRule}`);
      }
    } else {
      // Unexplored doorway!
      exploreDoor(targetX, targetY, currentPos.floor, dir, currentTile);
    }
  };

  // Move directly to a tile clicked on the board
  const moveToTile = (targetTile: RoomTile) => {
    const currentPos = playerPositions[activePlayer.id] || { x: 0, y: 0, floor: currentFloor };
    if (currentPos.floor !== targetTile.floor) {
      logMessage(`${targetTile.name} is on the ${targetTile.floor} floor. Use stairs to change floors!`);
      return;
    }

    if (currentPos.x === targetTile.x && currentPos.y === targetTile.y) {
      logMessage(`You are already in ${targetTile.name}.`);
      return;
    }

    const dx = targetTile.x - currentPos.x;
    const dy = targetTile.y - currentPos.y;

    if (Math.abs(dx) + Math.abs(dy) === 1) {
      movePlayer(dx, dy);
    } else {
      logMessage(`Can only move to directly adjacent connected rooms (1 step at a time).`);
    }
  };

  // Floor transition (Stairs, Thresholds, Ladders)
  const useFloorTransition = (
    destinationFloor: Floor,
    targetX: number,
    targetY: number,
    label: string
  ) => {
    if (moveRemaining <= 0) {
      logMessage('No movement points left! Cannot change floors.');
      return;
    }

    setPlayerPositions(prev => ({
      ...prev,
      [activePlayer.id]: { x: targetX, y: targetY, floor: destinationFloor },
    }));
    setCurrentFloor(destinationFloor);
    setMoveRemaining(prev => Math.max(0, prev - 1));
    logMessage(`${activePlayer.name} ${label}. (${moveRemaining - 1} moves left)`);
    soundManager.playStep();
  };

  // Trigger discovery of a new room
  const exploreDoor = (
    x: number,
    y: number,
    floor: Floor,
    fromDir?: 'north' | 'east' | 'south' | 'west',
    parentTile?: RoomTile
  ) => {
    if (moveRemaining <= 0) {
      logMessage('No movement points left! Cannot explore.');
      return;
    }

    let currentDeck = [...availableTilesDeck];
    let currentDiscard = [...discardedTilesDeck];

    // Official Betrayal Legacy physical drawing rule:
    // Draw tiles from the TOP of the stack one by one.
    // Check if tile can be placed on this floor:
    // If NOT allowed on this floor: Set aside in the discard pile!
    // If the draw deck runs out: Reshuffle the set-aside tiles back into the deck!
    let matchingTileDef: RoomTileDefinition | null = null;
    let drawnAttempts = 0;
    const maxAttempts = 120; // safety ceiling

    while (drawnAttempts < maxAttempts) {
      drawnAttempts++;

      if (currentDeck.length === 0) {
        if (currentDiscard.length === 0) {
          // Both deck and discard pile exhausted: True Dead End!
          break;
        }
        // Reshuffle discarded tiles back into the draw deck!
        logMessage(`🔄 [PAKLI ÚJRAKEVERVE]: A szobapakli elfogyott! A félretett (${currentDiscard.length} db) szobát visszakevertük a pakliba.`);
        soundManager.playCardFlip();
        // Fisher-Yates shuffle
        currentDeck = [...currentDiscard].sort(() => Math.random() - 0.5);
        currentDiscard = [];
      }

      // Draw top tile from deck
      const topTile = currentDeck.shift()!;

      if (topTile.allowedFloors.includes(floor)) {
        // MATCH FOUND!
        matchingTileDef = topTile;
        break;
      } else {
        // DOES NOT MATCH THIS FLOOR: Set aside!
        currentDiscard.push(topTile);
        logMessage(`🗂️ [FÉLRETETT SZOBA]: A húzott "${topTile.name}" szoba hátlapja nem erre a szintre való (engedélyezett: ${topTile.allowedFloors.join(', ')}). Félretéve a dobozba.`);
      }
    }

    setAvailableTilesDeck(currentDeck);
    setDiscardedTilesDeck(currentDiscard);

    if (!matchingTileDef) {
      // Official Betrayal / Betrayal Legacy Rule:
      // If a floor's room tile stack is completely exhausted, exploring that doorway reveals a False Door / Dead End:
      const oppDir = fromDir ? getOppositeDirection(fromDir) : 'south';
      const falseDoorDef: RoomTileDefinition = {
        index: 999,
        name: `False Door (${floor.toUpperCase()})`,
        allowedFloors: [floor],
        doors: {
          north: oppDir === 'north',
          east: oppDir === 'east',
          south: oppDir === 'south',
          west: oppDir === 'west',
        },
        symbol: 'none',
        flavor: 'A dead-end corridor ending in solid stone. No further rooms exist in this wing.',
        specialRule: 'Dead End: This passage leads nowhere. The doorway has been walled off.',
        minChapter: 0,
      };

      const wallTile = createRoomTile(falseDoorDef, x, y, floor, 0);
      setTiles(prev => [...prev, wallTile]);
      setPlayerPositions(prev => ({
        ...prev,
        [activePlayer.id]: { x, y, floor },
      }));
      setMoveRemaining(prev => Math.max(0, prev - 1));
      logMessage(`[DEAD END] No more rooms left for ${floor} floor! ${activePlayer.name} found a False Door (Dead End).`);
      soundManager.playThunder();
      return;
    }

    setPendingTile({
      def: matchingTileDef,
      x,
      y,
      floor,
      fromDirection: fromDir,
      parentTile,
    });

    soundManager.playCardSwoosh();
  };

  // Confirm Tile placement and rotation
  const confirmTilePlacement = (rotation: 0 | 90 | 180 | 270) => {
    if (!pendingTile) return;

    const newTile = createRoomTile(
      pendingTile.def,
      pendingTile.x,
      pendingTile.y,
      pendingTile.floor,
      rotation
    );

    // Check if campaign has marked this room with stickers (ghost, passage, plank, sigil, or crest)
    const saved = campaign.tilesState[newTile.name];
    if (saved) {
      newTile.ghostToken = saved.ghostToken;
      newTile.plankToken = saved.plankToken;
      newTile.runeToken = saved.runeToken;
      newTile.passageToken = saved.passageToken;
      newTile.bloodSigilToken = saved.bloodSigilToken;
      newTile.crestToken = saved.crestToken;
      newTile.fogToken = saved.fogToken;
    }

    setTiles(prev => [...prev, newTile]);

    // Move player into the newly discovered tile
    setPlayerPositions(prev => ({
      ...prev,
      [activePlayer.id]: { x: pendingTile.x, y: pendingTile.y, floor: pendingTile.floor },
    }));

    soundManager.playStep();

    const movesAfterDiscovery = Math.max(0, moveRemaining - 1);

    // Rule:
    // If room has a symbol (event, item, omen):
    //   Draw corresponding card. Drawing a card ends movement!
    // In Prologue (Chapter 0 1666): Official rule states NO Omen deck exists; omen rooms yield Event cards!
    if (newTile.symbol !== 'none') {
      setMoveRemaining(0);
      setPendingTile(null);
      if (newTile.symbol === 'omen' && (chapter.id === 0 || activeOmensDeck.length === 0)) {
        logMessage(`📜 [PROLÓGUS SZABÁLY (1666)]: ${newTile.name} felfedezve! A Prológban a hivatalos szabályok szerint még nincs Ómen pakli, ezért Ómen helyett Eseménykártyát húzol.`);
        drawCard('event');
      } else {
        logMessage(`${activePlayer.name} discovered ${newTile.name} (${newTile.symbol.toUpperCase()})! Drawing a card ends movement.`);
        drawCard(newTile.symbol);
      }

      // In Prologue (Chapter 0): Haunt triggers upon building the 10th room under the blood moon!
      if (chapter.id === 0 && !hauntActive && (tiles.length + 1 >= 10)) {
        logMessage('🌕 [A VÉRHOLD ELJÖVETELE - PROLÓG KÍSÉRTÉS]: A 10. szoba felépültével a vérhold felkel a fák fölé! Kitört a Kísértés: The Blood Moon Sacrifice!');
        setTimeout(() => {
          startHaunt();
        }, 1200);
      }
    } else {
      setMoveRemaining(movesAfterDiscovery);
      logMessage(`${activePlayer.name} discovered ${newTile.name} (blank room). ${movesAfterDiscovery} move(s) remaining.`);
      setPendingTile(null);

      // Blank room discovery in Prologue 10th tile check
      if (chapter.id === 0 && !hauntActive && (tiles.length + 1 >= 10)) {
        logMessage('🌕 [A VÉRHOLD ELJÖVETELE - PROLÓG KÍSÉRTÉS]: A 10. szoba felépültével a vérhold felkel a fák fölé! Kitört a Kísértés: The Blood Moon Sacrifice!');
        setTimeout(() => {
          startHaunt();
        }, 1200);
      }
    }
  };

  // Draw Card
  const drawCard = (type: 'event' | 'item' | 'omen') => {
    soundManager.playCardSwoosh();
    // In Prologue (1666), official rule: No omen deck is present!
    if (type === 'omen' && (chapter.id === 0 || activeOmensDeck.length === 0)) {
      logMessage(`📜 [PROLÓGUS SZABÁLY (1666)]: Az Ómen pakli még nincs játékban! Helyette Eseménykártya kerül felhúzásra.`);
      drawCard('event');
      return;
    }

    if (type === 'event') {
      const baseDeck = activeEventsDeck.length > 0 ? activeEventsDeck : EVENTS_DECK;
      let availableCards = baseDeck.filter(c => !drawnEventCardIds.includes(c.id));
      if (availableCards.length === 0) {
        availableCards = baseDeck;
        setDrawnEventCardIds([]);
        logMessage(`🔄 [ESEMÉNYPAKLI ÚJRAKEVERVE]: Minden eseménykártya fel lett húzva, a pakli újrakeverve (${baseDeck.length} lap).`);
      }
      const card = availableCards[Math.floor(Math.random() * availableCards.length)];
      setDrawnEventCardIds(prev => [...prev, card.id]);
      setPendingCard(card);
      logMessage(`Event Card Drawn: "${card.name}" (${card.chapterIntro || 'Era Event'})`);
    } else if (type === 'item') {
      const deck = activeItemsDeck.length > 0 ? activeItemsDeck : ITEMS_DECK;
      const card = deck[Math.floor(Math.random() * deck.length)];
      // Add to inventory
      setPlayers(prev => prev.map((p, idx) => {
        if (idx === activePlayerIndex) {
          return { ...p, inventory: [...p.inventory, card] };
        }
        return p;
      }));
      setPendingCard(card);
      logMessage(`Item Card Found: "${card.name}" added to ${activePlayer.name}'s inventory.`);
    } else if (type === 'omen') {
      const deck = activeOmensDeck.length > 0 ? activeOmensDeck : OMENS_DECK;
      const card = deck[Math.floor(Math.random() * deck.length)];
      setOmenCount(prev => prev + 1);
      setLastTriggeringOmen(card);
      setPlayers(prev => prev.map((p, idx) => {
        if (idx === activePlayerIndex) {
          return { ...p, inventory: [...p.inventory, card] };
        }
        return p;
      }));
      setPendingCard(card);
      logMessage(`OMEN REVEALED: "${card.name}"! Total omens in play: ${omenCount + 1}`);
      soundManager.playEerieBell();
    }
  };

  // Resolve Event Card
  const resolveEventCard = (card: Card, rollResult: number) => {
    // 0. Automatically apply sticker if card specifies a stickerAction
    if (card.stickerAction && activePlayerTile) {
      applyTileSticker(activePlayerTile.name, card.stickerAction.type);
      logMessage(`🏷️ [ÖRÖKSÉG MATRICA]: "${card.stickerAction.label}" felragasztva erre a szobára: ${activePlayerTile.name}!`);
    }

    // 1. Non-roll / direct story / sticker events
    if (!card.rollThresholds) {
      logMessage(`📜 [ESEMÉNY TELJESÍTVE]: "${card.name}" – ${card.effect}`);
      if (card.effect.includes('Item Card') || card.effect.includes('Tárgy kártyát') || card.effect.includes('húzz egy Tárgy') || card.effect.includes('húzz 1 Tárgy')) {
        drawCard('item');
        logMessage(`🎁 Tárgy kártya megszerzése az esemény jutalmaként!`);
      }
      setPendingCard(null);
      return;
    }

    let outcomeText = '';
    let statChange: Partial<Record<'might' | 'speed' | 'sanity' | 'knowledge', number>> | undefined;

    if (rollResult >= (card.rollThresholds.high.min)) {
      outcomeText = card.rollThresholds.high.effect;
      statChange = card.rollThresholds.high.statChange;
    } else if (card.rollThresholds.mid && rollResult >= card.rollThresholds.mid.min) {
      outcomeText = card.rollThresholds.mid.effect;
      statChange = card.rollThresholds.mid.statChange;
    } else if (card.rollThresholds.low) {
      outcomeText = card.rollThresholds.low.effect;
      statChange = card.rollThresholds.low.statChange;
    }

    logMessage(`🎲 [PRÓBA EREDMÉNYE]: Dobás: ${rollResult} -> ${outcomeText}`);

    if (statChange) {
      Object.entries(statChange).forEach(([trait, delta]) => {
        if (delta) updateTrait(activePlayer.id, trait as 'might' | 'speed' | 'sanity' | 'knowledge', delta);
      });
    }

    // Award item if high roll grants it
    if (outcomeText.includes('Draw 1 Item') || outcomeText.includes('húzz 1 Tárgy') || outcomeText.includes('Tárgy kártyát')) {
      drawCard('item');
      logMessage(`🎁 Új Tárgy kártya felhúzva a próba sikere miatt!`);
    }

    setPendingCard(null);
  };

  // Make Haunt Roll
  const makeHauntRoll = () => {
    // In Prologue (Chapter 0): Official rules state no omen roll; the Haunt awakens when the 10th room is built or triggered directly!
    if (chapter.id === 0 && !hauntActive) {
      logMessage('★ PROLÓGUS SZABÁLY (1666): A vérhold felkelt a fák fölé, és kitört a Blood Moon Sacrifice Kísértés!');
      startHaunt();
      return;
    }

    // Roll Betrayal dice equal to omenCount (or standard 8 dice)
    const diceToRoll = Math.max(1, omenCount);
    const roll = rollBetrayalDice(diceToRoll, 'Haunt Roll', omenCount);
    setDiceRollResult(roll);
    setShowDiceModal(true);
    soundManager.playDiceRoll();

    logMessage(`Haunt Roll: Rolled ${diceToRoll} dice for total ${roll.total} (Threshold: ${omenCount}).`);

    // In Betrayal Legacy: if roll < omenCount, haunt begins!
    if (roll.total < omenCount && !hauntActive) {
      setTimeout(() => {
        startHaunt();
      }, 1500);
    } else {
      logMessage(`The house remains quiet... for now. (Roll ${roll.total} >= ${omenCount})`);
    }
  };

  // Start Haunt
  const startHaunt = () => {
    setHauntActive(true);
    soundManager.playHauntAwaken();

    const omenName = lastTriggeringOmen?.name || 'The Blood Dagger';
    const roomName = activePlayerTile?.name || 'Hearth';

    const { haunt, traitor } = selectHauntByMatrix(
      chapter.id,
      omenName,
      roomName,
      players,
      activePlayer.id
    );

    setHauntData(haunt);
    setTraitorId(traitor.id);
    setPlayers(prev => prev.map(p => ({
      ...p,
      isTraitor: p.id === traitor.id,
    })));

    // Spawn Haunt Monsters (Shadow Hounds spawn Outside in the forest as per official rules)
    if (haunt.monsters && haunt.monsters.length > 0) {
      const outsideTile = tiles.find(t => t.floor === 'outside') || activePlayerPosition;
      const spawned = haunt.monsters.map((m, idx) => ({
        ...m,
        id: `mon_${idx}_${Date.now()}`,
        x: outsideTile.x,
        y: outsideTile.y,
        floor: outsideTile.floor,
        isStunned: false,
      }));
      setMonsters(spawned);
    } else {
      setMonsters([]);
    }

    logMessage(`★ HAUNT MATRIX: [${omenName}] triggered in [${roomName}]!`);
    logMessage(`★ HAUNT #${haunt.number}: "${haunt.title}" has awakened!`);
    logMessage(`★ TRAITOR RULE: ${haunt.traitorRule}`);
    logMessage(`★ TRAITOR IDENTIFIED: ${traitor.name} (${traitor.familyName})!`);
    setShowHauntModal(true);
  };

  // Update Trait
  const updateTrait = (characterId: string, traitName: 'might' | 'speed' | 'sanity' | 'knowledge', delta: number) => {
    setPlayers(prev => prev.map(p => {
      if (p.id !== characterId) return p;

      const track = { ...p.traits[traitName] };
      const nextIndex = Math.max(0, Math.min(track.values.length - 1, track.currentIndex + delta));
      track.currentIndex = nextIndex;

      const isDead = hauntActive && nextIndex === 0;
      if (isDead && !p.isDead) {
        logMessage(`TRAGEDY: ${p.name} has died from loss of ${traitName}!`);
        soundManager.playThunder();
        // Open the authentic Memento Mori Tombstone Epitaph modal
        setTimeout(() => {
          setTombstoneVictim({ ...p, isDead: true, deathCause: `Elvesztette minden erejét (${traitName.toUpperCase()}) a kastélyban` });
        }, 500);
      }

      return {
        ...p,
        traits: {
          ...p.traits,
          [traitName]: track,
        },
        isDead: isDead || p.isDead,
      };
    }));
  };

  // Trigger Combat
  const triggerCombatModal = () => {
    setShowCombatModal(true);
  };

  // Use Item
  const useItem = (characterId: string, cardId: string) => {
    const char = players.find(p => p.id === characterId);
    if (!char) return;

    const item = char.inventory.find(i => i.id === cardId);
    if (!item) return;

    logMessage(`${char.name} activated ${item.name}!`);
    soundManager.playCardFlip();

    if (item.name.includes('Healing') || item.name.includes('Salve')) {
      updateTrait(characterId, 'might', 2);
      logMessage(`🌿 HEAL: ${char.name} applied Healing Salve (+2 Might)!`);
      // Remove consumable
      setPlayers(prev => prev.map(p => {
        if (p.id !== characterId) return p;
        return {
          ...p,
          inventory: p.inventory.filter(i => i.id !== cardId),
        };
      }));
    } else if (item.name.includes('Lantern')) {
      setMoveRemaining(prev => prev + 1);
      logMessage(`🏮 LANTERN: The emerald flame casts protective light! (+1 Move)`);
    } else if (item.name.includes('Relic')) {
      updateTrait(characterId, 'sanity', 1);
      if (activePlayerTile) {
        setMonsters(prev => prev.map(m => {
          if (m.x === activePlayerTile.x && m.y === activePlayerTile.y && m.floor === activePlayerTile.floor) {
            logMessage(`✝️ HOLY WARD: ${m.name} is repelled and STUNNED by the consecrated relic!`);
            return { ...m, isStunned: true };
          }
          return m;
        }));
      }
    } else if (item.name.includes('Rope')) {
      setMoveRemaining(prev => prev + 2);
      logMessage(`🪢 ROPE & GRAPPLE: Rigging ropes allow free traversal (+2 Move)!`);
    } else if (item.name.includes('Tome')) {
      updateTrait(characterId, 'knowledge', 1);
      logMessage(`📖 ANCIENT TOME: Occult ciphers reveal the house secrets (+1 Knowledge)!`);
    } else if (item.name.includes('Bell')) {
      soundManager.playThunder();
      logMessage(`🔔 BELL OF SORROW: A mournful toll reverberates through the estate!`);
      players.forEach(p => {
        if (p.id !== characterId && !p.isDead) {
          updateTrait(p.id, 'sanity', -1);
        }
      });
    } else if (item.name.includes('Dagger') || item.name.includes('Hammer')) {
      logMessage(`⚔️ WEAPON READY: Ready for combat engagement!`);
      setShowCombatModal(true);
    } else if (item.name.includes('Cat')) {
      setMoveRemaining(prev => prev + 2);
      logMessage(`🐈 BLACK CAT: Swift spectral pounce grants +2 Speed this turn!`);
    } else if (item.name.includes('Skull')) {
      soundManager.playThunder();
      if (monsters.length > 0) {
        setMonsters(prev => prev.map((m, idx) => idx === 0 ? { ...m, isStunned: true } : m));
        logMessage(`💀 FIRST MASTER'S SKULL: Chilling psychic shock freezes the monster in terror!`);
      }
    } else if (item.name.includes('Water')) {
      if (activePlayerTile?.name === 'Hearth') {
        douseRitualBrazier();
      } else {
        logMessage(`💧 Water Bucket ready! Carry it to the Hearth to extinguish the ritual brazier.`);
      }
    } else if (item.name.includes('Flintlock') || item.name.includes('Pistol')) {
      logMessage(`🔫 FLINTLOCK PISTOL: Aiming iron barrel! Roll Might +2 additional dice in combat at distance.`);
      setShowCombatModal(true);
    } else if (item.name.includes('Gunpowder') || item.name.includes('Powder Keg')) {
      soundManager.playThunder();
      logMessage(`💥 GUNPOWDER KEG: A deafening explosion tears open passages and shakes the foundations!`);
      // Stun any monster in room
      if (activePlayerTile) {
        setMonsters(prev => prev.map(m => {
          if (m.x === activePlayerTile.x && m.y === activePlayerTile.y && m.floor === activePlayerTile.floor) {
            return { ...m, isStunned: true };
          }
          return m;
        }));
      }
      // Discard consumable
      setPlayers(prev => prev.map(p => {
        if (p.id !== characterId) return p;
        return { ...p, inventory: p.inventory.filter(i => i.id !== cardId) };
      }));
    } else if (item.name.includes('Silver Bullets')) {
      logMessage(`✨ SILVER BULLETS: Loaded consecrated ammunition! Attacks deal +2 Might dice and pierce supernatural armor.`);
      setShowCombatModal(true);
    } else if (item.name.includes('Compass')) {
      soundManager.playCardFlip();
      const hauntBoss = monsters[0];
      const traitor = players.find(p => p.isTraitor);
      if (hauntBoss) {
        logMessage(`🧭 GHOSTLY COMPASS: Needle spins wildly, locking onto ${hauntBoss.name} on the ${hauntBoss.floor} floor!`);
      } else if (traitor) {
        const tPos = playerPositions[traitor.id];
        logMessage(`🧭 GHOSTLY COMPASS: Needle locks onto the traitor ${traitor.name} in room (${tPos?.floor || 'ground'})!`);
      } else {
        logMessage(`🧭 GHOSTLY COMPASS: Needle points toward hidden rooms and spectral energy in the estate.`);
      }
    } else if (item.name.includes('Cursed Ledger')) {
      soundManager.playThunder();
      logMessage(`📜 CURSED LEDGER: Chanting ancient oaths from 1666 banishes evil energy (-2 monster might)!`);
      if (monsters.length > 0) {
        setMonsters(prev => prev.map((m, idx) => idx === 0 ? { ...m, might: Math.max(1, m.might - 2), isStunned: true } : m));
      }
      setPlayers(prev => prev.map(p => {
        if (p.id !== characterId) return p;
        return { ...p, inventory: p.inventory.filter(i => i.id !== cardId) };
      }));
    } else if (item.name.includes('Gas Mask')) {
      logMessage(`🤿 TRENCH GAS MASK: Securely fastened! Fully protected against suffocating gas, vapor, and sulfur smoke.`);
    } else if (item.name.includes('Final Will')) {
      soundManager.playVictory();
      logMessage(`📜 THE FINAL WILL: Unfolding the ancestral testament to unite the five bloodlines in the final rite!`);
    } else {
      logMessage(`✨ ${item.name} activated: ${item.effect}`);
    }
  };

  // Fetch Water Bucket in Creek / Pond / Kitchen
  const fetchWaterBucket = () => {
    const waterItem: Card = {
      id: `item_water_${Date.now()}`,
      index: 999,
      name: 'Bucket of Spring Water',
      type: 'item',
      imagePath: '/assets/items/item_2.webp',
      flavor: 'Cold spring water drawn from the stream, essential to quench the unholy brazier.',
      effect: 'Can be poured onto the ritual brazier in the Hearth to douse the dark flames.',
      minChapter: 0,
    };
    setPlayers(prev => prev.map(p => {
      if (p.id !== activePlayer.id) return p;
      return { ...p, inventory: [...p.inventory, waterItem] };
    }));
    logMessage(`${activePlayer.name} scooped up a Bucket of Spring Water!`);
    soundManager.playVictory();
  };

  // Douse Ritual Brazier in Hearth (Haunt 1)
  const douseRitualBrazier = () => {
    if (activePlayerTile?.name !== 'Hearth') {
      logMessage('You must be in the Hearth to douse the ritual brazier!');
      return;
    }

    const hasBucket = activePlayer.inventory.some(i => i.name.includes('Water'));
    let success = false;

    if (hasBucket) {
      // Consume bucket
      setPlayers(prev => prev.map(p => {
        if (p.id !== activePlayer.id) return p;
        const idx = p.inventory.findIndex(i => i.name.includes('Water'));
        const newInv = [...p.inventory];
        if (idx !== -1) newInv.splice(idx, 1);
        return { ...p, inventory: newInv };
      }));
      success = true;
      logMessage(`${activePlayer.name} dumped a Bucket of Spring Water onto the ritual brazier!`);
    } else {
      // Roll Might or Speed 4+
      const mightVal = activePlayer.traits.might.values[activePlayer.traits.might.currentIndex] || 2;
      const roll = rollBetrayalDice(mightVal, 'Douse Brazier', 4);
      setDiceRollResult(roll);
      setShowDiceModal(true);
      soundManager.playDiceRoll();

      if (roll.total >= 4) {
        success = true;
        logMessage(`${activePlayer.name} rolled ${roll.total} (Success >= 4): Shove and ash smothered part of the flame!`);
      } else {
        logMessage(`${activePlayer.name} rolled ${roll.total} (Failed < 4): The demonic embers flared up and scorched back!`);
        updateTrait(activePlayer.id, 'might', -1);
        return;
      }
    }

    if (success) {
      const newCount = hauntProgress.brazierDousedCount + 1;
      const extinguished = newCount >= 2;
      setHauntProgress(prev => ({
        ...prev,
        brazierDousedCount: newCount,
        brazierExtinguished: extinguished,
      }));

      soundManager.playVictory();
      if (extinguished) {
        logMessage('★ RITUAL SMOTHERED: The Hearth brazier hissed and died! ESCAPE TO THE FRONT STEPS!');
        soundManager.playThunder();
      } else {
        logMessage(`★ BRAZIER PARTIALLY DOUSED: 1/2 dousing complete. One more needed!`);
      }
    }
  };

  // Escape Manor on Front Steps (Haunt 1)
  const escapeManor = () => {
    if (activePlayer.isTraitor) {
      logMessage('The traitor cannot escape – their master calls them to conquer!');
      return;
    }
    if (!hauntProgress.brazierExtinguished) {
      logMessage('The front threshold is locked by blood wards! You must douse the Hearth brazier first!');
      return;
    }
    if (!activePlayerTile?.name.includes('Front Steps') && activePlayerTile?.floor !== 'outside') {
      logMessage('You must reach the Front Steps & Lawn to flee the estate!');
      return;
    }

    const newEscaped = [...new Set([...hauntProgress.survivorsEscaped, activePlayer.id])];
    setHauntProgress(prev => ({
      ...prev,
      survivorsEscaped: newEscaped,
    }));

    logMessage(`★ ESCAPED: ${activePlayer.name} fled through the front gates into the autumn mist to safety!`);
    soundManager.playVictory();

    // Check if all living non-traitor survivors have escaped
    const livingSurvivors = players.filter(p => !p.isTraitor && !p.isDead);
    const allEscaped = livingSurvivors.every(p => newEscaped.includes(p.id));

    if (allEscaped) {
      setTimeout(() => {
        const casualties = players.filter(p => p.isDead).map(p => p.name);
        concludeChapter(
          'survivors',
          casualties,
          'The survivors extinguished the ritual brazier and fled past the front gate. The traitor was cast out into the shadows!'
        );
      }, 1000);
    }
  };

  // Perform Blood Sacrifice (Traitor)
  const performBloodSacrifice = () => {
    if (!activePlayer.isTraitor) {
      logMessage('Only the Traitor can conduct the blood sacrifice!');
      return;
    }
    if (activePlayerTile?.name !== 'Hearth' && activePlayerTile?.name !== 'Graveyard') {
      logMessage('You must be in the Hearth or Graveyard to offer a sacrifice!');
      return;
    }

    const newSacrifices = hauntProgress.sacrificesCount + 1;
    setHauntProgress(prev => ({
      ...prev,
      sacrificesCount: newSacrifices,
    }));

    logMessage(`★ BLOOD RITE COMPLETED: The dark altar drinks living blood! (${newSacrifices}/1 sacrifices)`);
    soundManager.playThunder();

    if (newSacrifices >= 1) {
      setTimeout(() => {
        const casualties = players.filter(p => p.isDead).map(p => p.name);
        concludeChapter(
          'traitor',
          casualties,
          'The dark entity in the woods has been fed. The Traitor claims the manor in the blood moon!'
        );
      }, 1000);
    }
  };

  // Special Interactive Room Actions (Hearth, Library, Graveyard, Vault, Gallery, Mystic Elevator, Chasm)
  const executeRoomSpecialAction = (roomName?: string) => {
    const targetRoomName = roomName || activePlayerTile?.name;
    if (!targetRoomName) return;

    if (targetRoomName === 'Hearth') {
      updateTrait(activePlayer.id, 'might', 1);
      soundManager.playVictory();
      logMessage(`🔥 [HEARTH PIHENTETŐ]: ${activePlayer.name} megmelegedett a kandalló tüzénél (+1 Erő / Might)!`);
    } else if (targetRoomName === 'Library') {
      const roll = rollBetrayalDice(activePlayer.traits.knowledge.values[activePlayer.traits.knowledge.currentIndex]);
      setDiceRollResult(roll);
      setShowDiceModal(true);
      if (roll.total >= 4) {
        updateTrait(activePlayer.id, 'knowledge', 1);
        soundManager.playVictory();
        logMessage(`📖 [KÖNYVTÁR KUTATÁS]: Dobás: ${roll.total} (Sikeres!). Megfejtetted a ház titkait (+1 Tudás / Knowledge)!`);
      } else {
        logMessage(`📖 [KÖNYVTÁR KUTATÁS]: Dobás: ${roll.total} (Sikertelen). A vaskos kódexek titkai rejtve maradtak.`);
      }
    } else if (targetRoomName === 'Graveyard') {
      const roll = rollBetrayalDice(activePlayer.traits.sanity.values[activePlayer.traits.sanity.currentIndex]);
      setDiceRollResult(roll);
      setShowDiceModal(true);
      if (roll.total >= 4) {
        soundManager.playVictory();
        drawCard('item');
        logMessage(`⚰️ [TEMETŐI SÍRÁSÁS]: Dobás: ${roll.total} (Sikeres!). A sírból egy eltemetett tárgy került elő!`);
      } else {
        updateTrait(activePlayer.id, 'sanity', -1);
        soundManager.playThunder();
        logMessage(`⚰️ [TEMETŐI SÍRÁSÁS]: Dobás: ${roll.total} (Sikertelen). A sírokból felhangzó sikolyok megtörték a lelked (-1 Elme / Sanity)!`);
      }
    } else if (targetRoomName === 'Vault') {
      const roll = rollBetrayalDice(activePlayer.traits.knowledge.values[activePlayer.traits.knowledge.currentIndex]);
      setDiceRollResult(roll);
      setShowDiceModal(true);
      if (roll.total >= 5) {
        soundManager.playVictory();
        drawCard('item');
        setTimeout(() => drawCard('item'), 800);
        logMessage(`🏦 [PÁNCÉLTEREM FELTÖRÉSE]: Dobás: ${roll.total} (ZSENIÁLIS!). A nehéz zár kattant: 2 Tárgyat találtál a kincstárban!`);
      } else {
        logMessage(`🏦 [PÁNCÉLTEREM FELTÖRÉSE]: Dobás: ${roll.total} (Sikertelen). A zárszerkezet nem engedett.`);
      }
    } else if (targetRoomName === 'Gallery') {
      // Drop down to Ballroom on Ground floor
      const ballroom = tiles.find(t => t.name === 'Ballroom' && t.floor === 'ground');
      if (ballroom) {
        soundManager.playStep();
        useFloorTransition('ground', ballroom.x, ballroom.y, 'leugrott a Galéria erkélyéről a Bálterembe');
        const roll = rollBetrayalDice(activePlayer.traits.speed.values[activePlayer.traits.speed.currentIndex]);
        setDiceRollResult(roll);
        setShowDiceModal(true);
        if (roll.total < 4) {
          updateTrait(activePlayer.id, 'might', -1);
          logMessage(`🎭 [GALÉRIA ERKÉLY UGRÁS]: Dobás: ${roll.total}. Kemény földetérés a bálteremben (-1 Erő sérülés)!`);
        } else {
          logMessage(`🎭 [GALÉRIA ERKÉLY UGRÁS]: Dobás: ${roll.total}. Elegáns, akrobatikus leérkezés a Bálterembe!`);
        }
      } else {
        logMessage(`🎭 A Bálterem még nincs felfedezve a földszinten, ahová le lehetne ugrani!`);
      }
    } else if (targetRoomName === 'Mystic Elevator') {
      const roll = rollBetrayalDice(2);
      setDiceRollResult(roll);
      setShowDiceModal(true);
      soundManager.playThunder();
      let targetFloor: Floor = 'ground';
      if (roll.total === 0 || roll.total === 1) targetFloor = 'basement';
      else if (roll.total === 2 || roll.total === 3) targetFloor = 'ground';
      else targetFloor = 'upper';

      setCurrentFloor(targetFloor);
      setPlayerPositions(prev => ({
        ...prev,
        [activePlayer.id]: {
          ...(prev[activePlayer.id] || { x: 0, y: 0 }),
          floor: targetFloor,
        },
      }));
      logMessage(`⚙️ [MISZTIKUS LIFT]: Dobás: ${roll.total}. A fogaskerekek megnyikordultak és átrepítettek a ${targetFloor.toUpperCase()} szintre!`);
    } else if (targetRoomName === 'Creek' || targetRoomName === 'Pond' || targetRoomName === 'Kitchen') {
      fetchWaterBucket();
    }
  };

  // Use Secret Passage (Traverse between rooms with passageToken)
  const useSecretPassage = (targetTileName?: string) => {
    if (!activePlayerTile?.passageToken) {
      logMessage('⚠️ Ez a szoba nem rendelkezik Titkos Átjáróval!');
      return;
    }

    const passageRooms = tiles.filter(t => t.passageToken && t.id !== activePlayerTile.id);
    if (passageRooms.length === 0) {
      logMessage('⚠️ Nincs másik felfedezett szoba Titkos Átjáróval a kastélyban! Keress vagy ragassz fel egy másikat!');
      return;
    }

    const destination = targetTileName 
      ? passageRooms.find(t => t.name === targetTileName) || passageRooms[0]
      : passageRooms[0];

    soundManager.playStep();
    setPlayerPositions(prev => ({
      ...prev,
      [activePlayer.id]: { x: destination.x, y: destination.y, floor: destination.floor },
    }));
    setCurrentFloor(destination.floor);
    setMoveRemaining(prev => Math.max(0, prev - 1));
    logMessage(`🚪 [TITKOS ÁTJÁRÓ]: ${activePlayer.name} átosont a rejtett csapóajtón: ${activePlayerTile.name} ➔ ${destination.name} (${destination.floor.toUpperCase()})!`);
  };

  // Commune with Ancestral Ghost (tile has ghostToken)
  const communeWithGhost = () => {
    if (!activePlayerTile?.ghostToken) return;
    soundManager.playHauntAwaken();
    const roll = rollBetrayalDice(activePlayer.traits.sanity.values[activePlayer.traits.sanity.currentIndex]);
    setDiceRollResult(roll);
    setShowDiceModal(true);
    if (roll.total >= 3) {
      updateTrait(activePlayer.id, 'knowledge', 1);
      soundManager.playVictory();
      logMessage(`👻 [SZELLEMIDÉZÉS]: Dobás: ${roll.total} (Sikeres!). Az ősök szelleme feltárta előtted a kastély titkait (+1 Tudás / Knowledge)!`);
    } else {
      updateTrait(activePlayer.id, 'sanity', -1);
      soundManager.playThunder();
      logMessage(`👻 [SZELLEMIDÉZÉS]: Dobás: ${roll.total} (Sikertelen). A kísértet hideg sikolya megfagyasztotta a véredet (-1 Elme / Sanity)!`);
    }
  };

  // Rest at Fortified Plank Barricade (tile has plankToken)
  const restAtPlankBarricade = () => {
    if (!activePlayerTile?.plankToken) return;
    soundManager.playVictory();
    updateTrait(activePlayer.id, 'might', 1);
    logMessage(`🪵 [DESZKÁZOTT MENEDÉK]: ${activePlayer.name} megpihent a megerősített gerendák védelmében (+1 Erő / Might)!`);
  };

  // Commune with Blood Sigil (tile has bloodSigilToken)
  const communeWithBloodSigil = () => {
    if (!activePlayerTile?.bloodSigilToken) return;
    soundManager.playThunder();
    if (activePlayer.isTraitor) {
      performBloodSacrifice();
    } else {
      updateTrait(activePlayer.id, 'might', 1);
      updateTrait(activePlayer.id, 'sanity', -1);
      logMessage(`🩸 [VÉR PECSÉT ALKU]: ${activePlayer.name} megérintette a sötét rúnát: +1 Erő a lelki béke árán (-1 Elme)!`);
    }
  };

  // Heirloom an Item to a Family (Strict Betrayal Legacy Rule: Max 1 Heirloom per Family per Chapter)
  const heirloomItem = (cardId: string, familyId: FamilyId) => {
    const fam = campaign.families[familyId];
    if (!fam) return;

    if (familiesHeirloomedThisChapter[familyId]) {
      logMessage(`⚠️ [SZABÁLYKORLÁT]: A(z) ${fam.name} ebben a fejezetben már választott egy Családi Ereklyét! Fejezetenként legfeljebb 1 tárgyat lehet örökséggé avatni.`);
      return;
    }

    const card = ITEMS_DECK.find(i => i.id === cardId) || OMENS_DECK.find(o => o.id === cardId);
    if (!card) return;

    // Check if card is already heirloomed
    const isAlreadyHeirloomed = Object.values(campaign.families).some(f => f.heirlooms.includes(card.name));
    if (isAlreadyHeirloomed) {
      logMessage(`⚠️ "${card.name}" már egy másik család ősi ereklyéje!`);
      return;
    }

    setCampaign(prev => ({
      ...prev,
      families: {
        ...prev.families,
        [familyId]: {
          ...prev.families[familyId],
          heirlooms: [...new Set([...prev.families[familyId].heirlooms, card.name])],
        },
      },
    }));

    // Update active players' inventories so the card has heirloomFamily assigned
    setPlayers(prev => prev.map(p => ({
      ...p,
      inventory: p.inventory.map(item => item.id === cardId ? { ...item, heirloomFamily: familyId } : item),
    })));

    setFamiliesHeirloomedThisChapter(prev => ({
      ...prev,
      [familyId]: true,
    }));

    logMessage(`✨ [CSALÁDI EREKLYE]: "${card.name}" mostantól hivatalosan a(z) ${fam.name} szent ereklyéje! (Fejezetenkénti 1/1 keret felhasználva).`);
    logMessage(`🛡️ Heirloom Bónusz: "${card.heirloomBonus || 'Családi védelmet és erőt ad a hordozójának'}"`);
    soundManager.playVictory();
  };

  // Conclude Chapter
  const concludeChapter = (winner: 'survivors' | 'traitor', casualties: string[], notes: string) => {
    const traitorChar = players.find(p => p.id === traitorId);
    const traitorFam = traitorChar?.familyId || 'red';

    const historyEntry = {
      chapterId: chapter.id,
      chapterTitle: chapter.title,
      year: chapter.year,
      datePlayed: new Date().toLocaleDateString(),
      winner,
      traitorPlayerName: traitorChar?.name || 'Unknown',
      traitorFamily: traitorFam,
      casualties,
      notes,
    };

    // Update campaign records & dead heroes in crypt
    const updatedFamilies = { ...campaign.families };
    if (winner === 'survivors') {
      players.forEach(p => {
        if (!p.isTraitor && updatedFamilies[p.familyId]) {
          updatedFamilies[p.familyId].winsAsSurvivor += 1;
        }
      });
    } else {
      if (updatedFamilies[traitorFam]) {
        updatedFamilies[traitorFam].winsAsTraitor += 1;
      }
    }

    // Record casualties to Crypt or mark surviving characters into livingAncestors
    players.forEach(p => {
      const famProg = updatedFamilies[p.familyId];
      if (!famProg) return;

      const isDead = p.isDead || casualties.includes(p.name);
      if (isDead) {
        // Record cause of death in Crypt
        const causeOfDeath = p.deathCause || (winner === 'traitor' ? 'Áruló oltárán feláldozva' : 'Elvérzett a kastélyban');
        famProg.deceasedMembers.push({
          name: p.name,
          era: `${chapter.year}`,
          chapterNumber: chapter.id,
          cause: causeOfDeath,
        });
        // Clear living ancestor if this hero died
        famProg.livingAncestors = (famProg.livingAncestors || []).filter(a => a.name !== p.name);
        logMessage(`⚰️ [HALOTTAK KÖNYVE]: ${p.name} elhunyt a(z) ${chapter.year}-as évben. Halál oka: "${causeOfDeath}". Bejegyezve a családi kriptába.`);
      } else {
        // Character survived this chapter! Save them as living ancestor for next chapters
        famProg.livingAncestors = [
          {
            name: p.name,
            lastSurvivedChapter: chapter.id,
            lastSurvivedYear: chapter.year,
            age: p.age,
          },
          ...(famProg.livingAncestors || []).filter(a => a.name !== p.name),
        ];
        logMessage(`🌟 [TÚLÉLŐ HŐS]: ${p.name} túlélte a(z) ${chapter.year}-as kísértést! Neve és öröksége tovább él a családban.`);
      }
    });

    // Story / Purgatory card lifecycle unlocks:
    let newUnlockedPurgatory = [...(campaign.unlockedPurgatoryCards || [])];
    if (chapter.id === 0 && !newUnlockedPurgatory.includes(200)) {
      newUnlockedPurgatory.push(200);
      logMessage('[LEGACY UNLOCK] Prologue completed: Card 200 (The Bloodied Key) unsealed from Purgatory into the Item deck for Chapter 1!');
    }

    setCampaign(prev => ({
      ...prev,
      currentChapterId: chapter.id + 1,
      completedChapters: [...new Set([...prev.completedChapters, chapter.id])],
      unlockedPurgatoryCards: newUnlockedPurgatory,
      families: updatedFamilies,
      history: [historyEntry, ...prev.history],
    }));

    // Automatic Betrayal Legacy Sticker Placements based on Chapter Outcome:
    // 1. Prologue (1666):
    //    - If Traitor wins: Entry 13 directs placing a Blood Sigil on the Hearth (consecrating it to the woods entity).
    //    - If Survivors win: The Front Steps are marked with the Survivor Crest of the escaping family.
    if (chapter.id === 0) {
      if (winner === 'traitor') {
        applyTileSticker('Hearth', 'blood_sigil');
        logMessage('📜 [SZABÁLYKÖNYV MATRICA]: Az áruló győzelme miatt automatikusan felkerült a Vérpecsét (Blood Sigil) a Hearth szobára!');
      } else {
        const escapingHero = players.find(p => !p.isTraitor && !p.isDead);
        if (escapingHero) {
          applyTileSticker('Front Steps', 'family_crest', escapingHero.familyId);
          logMessage(`📜 [SZABÁLYKÖNYV MATRICA]: A túlélők sikeres menekülése miatt felkerült a ${escapingHero.familyName} Címer a Front Steps-re!`);
        }
      }
    } else if (chapter.id === 1) {
      // Chapter 1 (1690):
      // - Cellar hatch is chained shut or cracked open
      if (winner === 'survivors') {
        applyTileSticker('Cellar', 'plank');
        logMessage('📜 [SZABÁLYKÖNYV MATRICA]: A túlélők leláncolták a pincelejárót: Deszkázott/Láncolt (Plank) matrica került a Cellar szobára!');
      } else {
        applyTileSticker('Cellar', 'ghost');
        logMessage('📜 [SZABÁLYKÖNYV MATRICA]: A mélység szörnye elszabadult: Kísértet (Ghost) matrica került a Cellar szobára!');
      }
    }

    // Automatically open concluding Bleak Journal Entry if available
    let conclusionEntryNumber: number | null = null;
    if (chapter.id === 0) {
      conclusionEntryNumber = winner === 'survivors' ? 12 : 13;
    } else if (chapter.id === 1) {
      conclusionEntryNumber = winner === 'survivors' ? 22 : 23;
    } else if (chapter.id === 12) {
      conclusionEntryNumber = 100;
    }

    if (conclusionEntryNumber) {
      openBleakJournalEntry(conclusionEntryNumber);
    }

    // Open the grand Chapter Epilogue victory modal
    setEpilogueData({
      isOpen: true,
      winner,
      casualties,
      notes,
    });
  };

  // End Turn
  const endTurn = () => {
    // Automated Monster Phase after Traitor's turn
    if (hauntActive && activePlayer.isTraitor && monsters.length > 0) {
      logMessage('🐺 MONSTER PHASE: The Shadow Hounds stalk the dark halls!');
      soundManager.playThunder();

      setMonsters(prev => prev.map(m => {
        if (m.isStunned) {
          logMessage(`${m.name} recovers from stun!`);
          return { ...m, isStunned: false };
        }

        const livingSurvivors = players.filter(p => !p.isTraitor && !p.isDead);
        if (livingSurvivors.length === 0) return m;

        const target = livingSurvivors[0];
        const targetPos = playerPositions[target.id] || { x: 0, y: 0, floor: 'ground' };

        let newX = m.x;
        let newY = m.y;
        if (newX < targetPos.x) newX++;
        else if (newX > targetPos.x) newX--;
        else if (newY < targetPos.y) newY++;
        else if (newY > targetPos.y) newY--;

        if (newX === targetPos.x && newY === targetPos.y && m.floor === targetPos.floor) {
          logMessage(`🐺 POUNCE: ${m.name} lunges at ${target.name}!`);
          const mRoll = Math.floor(Math.random() * 3) + Math.floor(Math.random() * 3) + Math.floor(Math.random() * 3);
          const sRoll = Math.floor(Math.random() * 3) + Math.floor(Math.random() * 3);
          if (mRoll > sRoll) {
            const dmg = mRoll - sRoll;
            updateTrait(target.id, 'might', -dmg);
            logMessage(`${m.name} attacked ${target.name} for ${dmg} Might damage!`);
          } else {
            logMessage(`${target.name} successfully fended off ${m.name}!`);
          }
        }

        return { ...m, x: newX, y: newY, floor: targetPos.floor };
      }));
    }

    const nextIndex = (activePlayerIndex + 1) % players.length;
    setActivePlayerIndex(nextIndex);
    const nextPlayer = players[nextIndex];
    const speedVal = nextPlayer.traits.speed.values[nextPlayer.traits.speed.currentIndex] || 3;
    setMoveRemaining(speedVal);

    // Switch floor view to where next player is
    const nextPos = playerPositions[nextPlayer.id];
    if (nextPos) {
      setCurrentFloor(nextPos.floor);
    }

    logMessage(`--- It is now ${nextPlayer.name}'s turn (${nextPlayer.familyName}) ---`);
    soundManager.playCardFlip();
  };

  // Automated AI Player Turn Controller
  const aiStuckRef = useRef<{ id: string; moves: number; attempts: number }>({ id: '', moves: -1, attempts: 0 });

  useEffect(() => {
    if (!activePlayer?.isAI || isAIPaused) {
      aiStuckRef.current = { id: '', moves: -1, attempts: 0 };
      return;
    }

    // Timing multipliers based on AI speed
    const speedMult = aiSpeed === 'fast' ? 0.45 : aiSpeed === 'slow' ? 1.6 : 1.0;

    // 1. If dice modal is showing:
    if (showDiceModal) {
      const timer = setTimeout(() => {
        setShowDiceModal(false);
      }, Math.round(900 * speedMult));
      return () => clearTimeout(timer);
    }

    // 2. If tile placement modal is open:
    if (pendingTile) {
      const timer = setTimeout(() => {
        const bestRot = findBestTileRotation(
          pendingTile.def,
          pendingTile.x,
          pendingTile.y,
          pendingTile.floor,
          pendingTile.fromDirection,
          tiles
        );
        logMessage(`🤖 [${activePlayer.name} Bot]: Rotating and placing ${pendingTile.def.name} (${bestRot}°).`);
        confirmTilePlacement(bestRot);
      }, Math.round(750 * speedMult));
      return () => clearTimeout(timer);
    }

    // 3. If pending card is open:
    if (pendingCard) {
      const timer = setTimeout(() => {
        if (pendingCard.rollTrait) {
          const track = activePlayer.traits[pendingCard.rollTrait];
          const diceCount = track.values[track.currentIndex] || 3;
          const roll = rollBetrayalDice(diceCount, `${activePlayer.name} AI Check`);
          logMessage(`🤖 [${activePlayer.name} Bot]: Rolled ${roll.total} for ${pendingCard.name} (${pendingCard.rollTrait.toUpperCase()}).`);
          resolveEventCard(pendingCard, roll.total);
        } else if (pendingCard.type === 'omen') {
          logMessage(`🤖 [${activePlayer.name} Bot]: Revealed Omen "${pendingCard.name}".`);
          if (chapter.id === 0 && !hauntActive) {
            startHaunt();
          } else {
            makeHauntRoll();
          }
          resolveEventCard(pendingCard, 0);
        } else {
          logMessage(`🤖 [${activePlayer.name} Bot]: Resolved ${pendingCard.name}.`);
          resolveEventCard(pendingCard, 0);
        }
      }, Math.round(850 * speedMult));
      return () => clearTimeout(timer);
    }

    // 4. If in combat modal:
    if (showCombatModal) {
      const timer = setTimeout(() => {
        setShowCombatModal(false);
      }, Math.round(800 * speedMult));
      return () => clearTimeout(timer);
    }

    // 5. Normal movement / action turn:
    if (moveRemaining <= 0) {
      const endTimer = setTimeout(() => {
        logMessage(`🤖 [${activePlayer.name} Bot]: Lépéspontok elfogytak, kör átadása.`);
        endTurn();
      }, Math.round(450 * speedMult));
      return () => clearTimeout(endTimer);
    }

    if (aiStuckRef.current.id === activePlayer.id && aiStuckRef.current.moves === moveRemaining) {
      aiStuckRef.current.attempts += 1;
      if (aiStuckRef.current.attempts >= 3) {
        logMessage(`🤖 [${activePlayer.name} Bot]: Nincs további érvényes mozgás vagy akadályba ütközött, kör befejezése.`);
        aiStuckRef.current = { id: '', moves: -1, attempts: 0 };
        const endTimer = setTimeout(() => {
          endTurn();
        }, Math.round(400 * speedMult));
        return () => clearTimeout(endTimer);
      }
    } else {
      aiStuckRef.current = { id: activePlayer.id, moves: moveRemaining, attempts: 1 };
    }

    const actionTimer = setTimeout(() => {
      const currentPos = playerPositions[activePlayer.id] || { x: 0, y: 0, floor: currentFloor };
      const currentTile = tiles.find(
        t => t.x === currentPos.x && t.y === currentPos.y && t.floor === currentPos.floor
      );

      const decision = computeAIAction({
        activePlayer,
        activePos: currentPos,
        currentTile,
        tiles,
        players,
        playerPositions,
        hauntActive,
        hauntData,
        hauntProgress,
        moveRemaining,
        availableTilesDeck,
        canMoveInDirection,
      });

      if (decision.type === 'move') {
        logMessage(`🤖 [${activePlayer.name} Bot]: Moving ${decision.dir.toUpperCase()} (${moveRemaining - 1} moves left)...`);
        movePlayer(decision.dx, decision.dy);
      } else if (decision.type === 'fetch_water') {
        logMessage(`🤖 [${activePlayer.name} Bot]: Fetching spring water from ${currentTile?.name || 'water source'}!`);
        fetchWaterBucket();
      } else if (decision.type === 'douse_brazier') {
        logMessage(`🤖 [${activePlayer.name} Bot]: Dousing the ritual flames in Hearth!`);
        douseRitualBrazier();
      } else if (decision.type === 'escape') {
        logMessage(`🤖 [${activePlayer.name} Bot]: Reached the Front Steps! Escaping the manor!`);
        escapeManor();
      } else if (decision.type === 'floor_transition') {
        logMessage(`🤖 [${activePlayer.name} Bot]: Using stairs to go to ${decision.destinationFloor} floor.`);
        useFloorTransition(decision.destinationFloor, decision.targetX, decision.targetY, decision.label);
      } else if (decision.type === 'attack_player') {
        const target = players.find(p => p.id === decision.targetPlayerId);
        if (target) {
          logMessage(`🤖 [${activePlayer.name} Bot]: ⚔️ Attacking ${target.name} in combat!`);
          const atkMight = activePlayer.traits.might.values[activePlayer.traits.might.currentIndex] || 2;
          const defMight = target.traits.might.values[target.traits.might.currentIndex] || 2;
          const atkRoll = rollBetrayalDice(atkMight, `${activePlayer.name} Attack`);
          const defRoll = rollBetrayalDice(defMight, `${target.name} Defense`);
          soundManager.playDiceRoll();

          if (atkRoll.total > defRoll.total) {
            const diff = atkRoll.total - defRoll.total;
            logMessage(`⚔️ COMBAT: ${activePlayer.name} (${atkRoll.total}) strikes ${target.name} (${defRoll.total}) for ${diff} damage!`);
            updateTrait(target.id, 'might', -diff);
            soundManager.playThunder();
          } else if (defRoll.total > atkRoll.total) {
            const diff = defRoll.total - atkRoll.total;
            logMessage(`🛡️ COUNTER: ${target.name} (${defRoll.total}) countered ${activePlayer.name} (${atkRoll.total}) for ${diff} damage!`);
            updateTrait(activePlayer.id, 'might', -diff);
          } else {
            logMessage(`⚔️ TIE: Clash of weapons, neither side wounded!`);
          }
          setMoveRemaining(0);
        }
      } else if (decision.type === 'end_turn') {
        logMessage(`🤖 [${activePlayer.name} Bot]: Ending turn (${decision.reason}).`);
        endTurn();
      }
    }, Math.round(750 * speedMult));

    return () => clearTimeout(actionTimer);
  }, [
    activePlayerIndex,
    activePlayer?.id,
    activePlayer?.isAI,
    isAIPaused,
    aiSpeed,
    moveRemaining,
    pendingTile,
    pendingCard,
    showDiceModal,
    showCombatModal,
    hauntActive,
    hauntProgress.brazierDousedCount,
    hauntProgress.brazierExtinguished,
    tiles.length,
    availableTilesDeck.length,
  ]);

  // Reset Campaign
  const resetCampaign = () => {
    const fresh = getFreshCampaignState();
    setCampaign(fresh);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    } catch (e) {
      console.error('Failed to reset storage:', e);
    }
    soundManager.playThunder();
    startChapter(0, ['green', 'red', 'yellow'], [false, true, true], undefined, true);
    logMessage('🧹 [KAMPÁNY NULLÁZVA]: Minden szoba matrica, kártyajelölés és korábbi esemény törölve! A kastély tiszta állapotból indul.');
  };

  // Reset Manor and Cards to Base state
  const resetManorAndCards = (targetChapterId?: number) => {
    const chId = targetChapterId !== undefined ? targetChapterId : chapter.id;
    const fresh = getFreshCampaignState();
    fresh.currentChapterId = chId;
    setCampaign(fresh);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    } catch (e) {
      console.error('Failed to reset storage:', e);
    }
    soundManager.playThunder();
    startChapter(
      chId,
      players.map(p => p.familyId),
      players.map(p => !!p.isAI),
      undefined,
      true
    );
    logMessage('🧹 [ALAPHELYZET]: A kastély szobái, matricái és az eseménykártyák visszaálltak az eredeti alapállapotba!');
  };

  // Export Campaign Save
  const exportCampaign = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(campaign, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `betrayal_legacy_campaign_${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // Import Campaign Save
  const importCampaign = (jsonString: string): boolean => {
    try {
      const parsed = JSON.parse(jsonString);
      if (parsed && typeof parsed.currentChapterId === 'number' && parsed.families) {
        setCampaign(parsed);
        logMessage('Campaign progress successfully imported!');
        soundManager.playVictory();
        return true;
      }
    } catch (e) {
      console.error('Failed to import campaign:', e);
    }
    return false;
  };

  return (
    <GameContext.Provider
      value={{
        campaign,
        chapter,
        players,
        activePlayerIndex,
        activePlayer,
        currentFloor,
        setCurrentFloor,
        isBasementUnlocked,
        tiles,
        omenCount,
        hauntActive,
        hauntData,
        traitorId,
        monsters,
        moveRemaining,
        gameLog,
        playerPositions,
        activePlayerPosition,
        activePlayerTile,

        // Deck Management
        activeTilesDeck,
        lockedTilesDeck,
        activeEventsDeck,
        activeItemsDeck,
        activeOmensDeck,
        lockedPurgatoryDeck,
        unlockPurgatoryCard,
        retireCard,
        retireTile,

        pendingCard,
        setPendingCard,
        pendingTile,
        setPendingTile,
        diceRollResult,
        setDiceRollResult,
        showDiceModal,
        setShowDiceModal,
        showHauntModal,
        setShowHauntModal,
        showBleakJournal,
        setShowBleakJournal,
        showRulesModal,
        setShowRulesModal,
        showCampaignHub,
        setShowCampaignHub,
        showMainMenu,
        setShowMainMenu,
        showSettingsModal,
        setShowSettingsModal,
        showCreditsModal,
        setShowCreditsModal,
        showSaveLoadModal,
        setShowSaveLoadModal,
        showCombatModal,
        setShowCombatModal,
        showTradeModal,
        setShowTradeModal,
        tombstoneVictim,
        setTombstoneVictim,
        epilogueData,
        setEpilogueData,
        showDeckInspector,
        setShowDeckInspector,
        showStickerModal,
        setShowStickerModal,
        showNewGameModal,
        setShowNewGameModal,
        resetManorAndCards,
        applyTileSticker,
        showSetupWizard,
        setShowSetupWizard,
        selectedCharacterForSheet,
        setSelectedCharacterForSheet,

        isAIPaused,
        toggleAIPause,
        togglePlayerAI,
        makeAllPlayersAI,
        makeAllPlayersHuman,
        aiSpeed,
        setAISpeed,
        isCameraFollowing,
        setIsCameraFollowing,

        startChapter,
        setCharacterCustomName,
        recordDeathCause,
        movePlayer,
        moveToTile,
        useFloorTransition,
        canMoveInDirection,
        exploreDoor,
        confirmTilePlacement,
        drawCard,
        resolveEventCard,
        makeHauntRoll,
        startHaunt,
        endTurn,
        updateTrait,
        useItem,
        heirloomItem,
        familiesHeirloomedThisChapter,
        tallyCard,
        destroyCard,
        openBleakJournalEntry,
        executeBleakJournalAction,
        selectedBleakJournalEntry,
        setSelectedBleakJournalEntry,
        hauntProgress,
        fetchWaterBucket,
        douseRitualBrazier,
        escapeManor,
        performBloodSacrifice,
        triggerCombatModal,
        executeRoomSpecialAction,
        useSecretPassage,
        communeWithGhost,
        restAtPlankBarricade,
        communeWithBloodSigil,
        logMessage,
        concludeChapter,
        resetCampaign,
        exportCampaign,
        importCampaign,
      }}
    >
      {children}
    </GameContext.Provider>
  );
};

export const useGame = () => {
  const context = useContext(GameContext);
  if (!context) {
    throw new Error('useGame must be used within a GameProvider');
  }
  return context;
};
