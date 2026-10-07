export type Floor = 'ground' | 'upper' | 'basement' | 'outside';

export type FamilyId = 'green' | 'red' | 'blue' | 'purple' | 'yellow';

export interface TraitTrack {
  values: number[]; // e.g. [0, 2, 3, 3, 4, 5, 5, 6] (index 0 is skull / death)
  startIndex: number;
  currentIndex: number;
}

export interface CharacterTraits {
  might: TraitTrack;
  speed: TraitTrack;
  sanity: TraitTrack;
  knowledge: TraitTrack;
}

export interface Character {
  id: string;
  name: string;
  familyId: FamilyId;
  familyName: string;
  familyColor: string;
  portraitIndex: number;
  imagePath: string;
  era: string;
  age: number;
  hobby: string;
  birthday: string;
  bio: string;
  traits: CharacterTraits;
  inventory: Card[];
  isDead: boolean;
  deathCause?: string;
  deathChapter?: string;
  isTraitor?: boolean;
  isAI?: boolean;
}

export type CardType = 'event' | 'item' | 'omen' | 'purgatory';

export interface Card {
  id: string;
  index: number;
  name: string;
  type: CardType;
  imagePath: string;
  flavor: string;
  effect: string;
  minChapter: number;
  chapterIntro?: string;
  heirloomFamily?: FamilyId;
  heirloomBonus?: string;
  rollTrait?: 'might' | 'speed' | 'sanity' | 'knowledge';
  rollThresholds?: {
    high: { min: number; effect: string; statChange?: Partial<Record<'might' | 'speed' | 'sanity' | 'knowledge', number>> };
    mid?: { min: number; max: number; effect: string; statChange?: Partial<Record<'might' | 'speed' | 'sanity' | 'knowledge', number>> };
    low?: { max: number; effect: string; statChange?: Partial<Record<'might' | 'speed' | 'sanity' | 'knowledge', number>> };
  };
  purgatoryNumber?: number;
  isRetired?: boolean;
  isDestroyed?: boolean;
  tallyMarks?: number;
  maxTallyMarks?: number;
  tallyActionDescription?: string;
  onTallyComplete?: {
    action: 'destroy' | 'unseal' | 'journal' | 'stat';
    unsealCardNumber?: number;
    journalEntryNumber?: number;
    description: string;
  };
  bleakJournalEntry?: number;
  stickerAction?: {
    type: 'fog' | 'ghost' | 'passage' | 'plank' | 'blood_sigil' | 'family_crest';
    target: 'current_room';
    label: string;
    description: string;
  };
}

export interface RoomTile {
  id: string;
  index: number;
  name: string;
  allowedFloors: Floor[];
  doors: { north: boolean; east: boolean; south: boolean; west: boolean };
  symbol: 'none' | 'event' | 'item' | 'omen';
  imagePath: string;
  flavor?: string;
  specialRule?: string;
  isStartingTile?: boolean;
  minChapter?: number;
  unlockStoryNote?: string;
  floor: Floor;
  x: number;
  y: number;
  rotation: 0 | 90 | 180 | 270;
  ghostToken?: boolean;
  crestToken?: FamilyId;
  runeToken?: string;
  plankToken?: boolean;
  passageToken?: boolean;
  bloodSigilToken?: boolean;
  fogToken?: boolean;
}

export interface Monster {
  id: string;
  name: string;
  x: number;
  y: number;
  floor: Floor;
  speed: number;
  might: number;
  sanity?: number;
  image: string;
  isStunned: boolean;
  specialRule?: string;
}

export type TraitorCriteria =
  | 'lowest_sanity'
  | 'highest_might'
  | 'lowest_might'
  | 'highest_knowledge'
  | 'lowest_knowledge'
  | 'highest_speed'
  | 'lowest_speed'
  | 'omen_drawer'
  | 'random';

export interface HauntData {
  number: number;
  title: string;
  subtitle: string;
  omenTrigger: string;
  traitorRule: string;
  traitorTitle: string;
  traitorCriteria?: TraitorCriteria;
  storyIntro: string;
  survivorGoal: string;
  survivorRules: string[];
  traitorGoal: string;
  traitorRules: string[];
  monsters?: Omit<Monster, 'id' | 'x' | 'y' | 'floor' | 'isStunned'>[];
}

export interface HauntProgress {
  brazierDousedCount: number;
  brazierExtinguished: boolean;
  survivorsEscaped: string[];
  sacrificesCount: number;
}

export interface BleakJournalEntryAction {
  type: 'unseal_purgatory' | 'destroy_card' | 'ghost_token' | 'tally_card';
  cardId?: string;
  cardName?: string;
  purgatoryNumber?: number;
  roomName?: string;
  buttonLabel: string;
  description: string;
}

export interface BleakJournalEntry {
  number: number;
  title: string;
  text: string;
  actionRequired?: BleakJournalEntryAction;
}

export interface Chapter {
  id: number;
  title: string;
  year: number;
  subtitle: string;
  storyIntro: string;
  setupInstructions: string[];
  hauntTitle: string;
  hauntData: HauntData;
  availableHaunts?: HauntData[];
  bleakJournalEntries: BleakJournalEntry[];
  purgatoryUnlockNotes: string;
}

export interface FamilyProgress {
  familyId: FamilyId;
  name: string;
  color: string;
  crestImage: string;
  heirlooms: string[];
  customHeroName?: string;
  livingAncestors?: {
    name: string;
    lastSurvivedChapter: number;
    lastSurvivedYear: number;
    age: number;
  }[];
  deceasedMembers: {
    name: string;
    era: string;
    chapterNumber: number;
    cause: string;
  }[];
  winsAsSurvivor: number;
  winsAsTraitor: number;
}

export interface CampaignHistoryEntry {
  chapterId: number;
  chapterTitle: string;
  year: number;
  datePlayed: string;
  winner: 'survivors' | 'traitor';
  traitorPlayerName: string;
  traitorFamily: FamilyId;
  casualties: string[];
  heirloomAwarded?: string;
  notes: string;
}

export interface PlayerPosition {
  x: number;
  y: number;
  floor: Floor;
}

export interface PendingTile {
  def: import('../data/tilesData').RoomTileDefinition;
  x: number;
  y: number;
  floor: Floor;
  fromDirection?: 'north' | 'east' | 'south' | 'west';
  parentTile?: RoomTile;
}

export interface CampaignState {
  currentChapterId: number;
  completedChapters: number[];
  families: Record<FamilyId, FamilyProgress>;
  history: CampaignHistoryEntry[];
  tilesState: Record<string, { ghostToken?: boolean; plankToken?: boolean; runeToken?: string; passageToken?: boolean; bloodSigilToken?: boolean; crestToken?: FamilyId; fogToken?: boolean }>;
  unlockedPurgatoryCards: number[];
  retiredCards?: string[];
  retiredTiles?: string[];
  destroyedCards?: string[];
  cardTallyMarks?: Record<string, number>;
}
