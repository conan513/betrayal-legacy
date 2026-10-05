import { Floor, RoomTile } from '../types/game';

export interface RoomTileDefinition {
  index: number;
  name: string;
  allowedFloors: Floor[];
  doors: { north: boolean; east: boolean; south: boolean; west: boolean };
  symbol: 'none' | 'event' | 'item' | 'omen';
  flavor: string;
  specialRule?: string;
  isStartingTile?: boolean;
  minChapter: number;
  unlockStoryNote?: string;
}

export const ROOM_TILES_DEFINITIONS: RoomTileDefinition[] = [
  // Starting Tiles
  {
    index: 0,
    name: 'Entrance Hall',
    allowedFloors: ['ground'],
    doors: { north: true, east: true, south: true, west: true },
    symbol: 'none',
    flavor: 'The heavy oak doors creak behind you. The foyer lies to the north.',
    isStartingTile: true,
    minChapter: 0,
  },
  {
    index: 1,
    name: 'Foyer',
    allowedFloors: ['ground'],
    doors: { north: true, east: false, south: true, west: false },
    symbol: 'none',
    flavor: 'Dust dances in the moonlight. Shadows cling to the grand staircase ahead.',
    isStartingTile: true,
    minChapter: 0,
  },
  {
    index: 2,
    name: 'Grand Staircase',
    allowedFloors: ['ground'],
    doors: { north: false, east: false, south: true, west: false },
    symbol: 'none',
    flavor: 'Carved mahogany bannisters wind upward to the Upper Landing.',
    specialRule: 'Stairs connect directly to Upper Landing (cost: 1 movement).',
    isStartingTile: true,
    minChapter: 0,
  },
  {
    index: 3,
    name: 'Upper Landing',
    allowedFloors: ['upper'],
    doors: { north: true, east: true, south: true, west: true },
    symbol: 'none',
    flavor: 'The central crossroads of the second story.',
    specialRule: 'Stairs connect directly down to Grand Staircase (cost: 1 movement).',
    isStartingTile: true,
    minChapter: 0,
  },
  {
    index: 4,
    name: 'Basement Landing',
    allowedFloors: ['basement'],
    doors: { north: true, east: true, south: true, west: true },
    symbol: 'none',
    flavor: 'Damp stone walls dripping with condensation. The cold is piercing.',
    isStartingTile: true,
    minChapter: 1,
    unlockStoryNote: 'Unsealed in Chapter 1 (1690) when the chained cellar hatch is unearthed.',
  },
  {
    index: 5,
    name: 'Front Steps & Lawn',
    allowedFloors: ['outside'],
    doors: { north: true, east: true, south: true, west: true },
    symbol: 'none',
    flavor: 'The gravel path leading into the fog-shrouded estate grounds.',
    specialRule: 'Connects back to the Entrance Hall front threshold.',
    isStartingTile: true,
    minChapter: 0,
  },

  // Ground Floor Tiles (Pioneer Era 1666 - Prologue)
  {
    index: 6,
    name: 'Common Room',
    allowedFloors: ['ground'],
    doors: { north: true, east: true, south: true, west: true },
    symbol: 'event',
    flavor: 'A gathering parlor with rough-hewn oak benches and stone hearth.',
    minChapter: 0,
  },
  {
    index: 7,
    name: 'Hearth',
    allowedFloors: ['ground'],
    doors: { north: true, east: false, south: true, west: false },
    symbol: 'item',
    flavor: 'Embers pulse in the stone fireplace, warming the chill of the house.',
    specialRule: 'End turn here to restore 1 Physical Trait (Might or Speed).',
    minChapter: 0,
  },
  {
    index: 8,
    name: 'Kitchen',
    allowedFloors: ['ground'],
    doors: { north: false, east: true, south: false, west: true },
    symbol: 'omen',
    flavor: 'Cast-iron skillets, cleavers on chopping blocks, and a scent of dried herbs.',
    minChapter: 0,
  },
  {
    index: 9,
    name: 'Dining Room',
    allowedFloors: ['ground'],
    doors: { north: true, east: true, south: true, west: false },
    symbol: 'event',
    flavor: 'A long pine trestle table set with pewter plates for the pioneering founders.',
    minChapter: 0,
  },
  {
    index: 10,
    name: 'Ballroom',
    allowedFloors: ['ground'],
    doors: { north: true, east: true, south: true, west: true },
    symbol: 'event',
    flavor: 'Polished parquet floors echo faint phantom music of forgotten waltzes.',
    minChapter: 0,
  },
  {
    index: 11,
    name: 'Conservatory',
    allowedFloors: ['ground', 'outside'],
    doors: { north: true, east: false, south: true, west: false },
    symbol: 'event',
    flavor: 'Twisted glass panels encase exotic flora that rustle without wind.',
    minChapter: 0,
  },
  {
    index: 12,
    name: 'Library',
    allowedFloors: ['ground', 'upper'],
    doors: { north: true, east: true, south: false, west: false },
    symbol: 'event',
    flavor: 'Floor-to-ceiling tomes bound in cracked leather and vellum.',
    specialRule: 'Once per game, roll Knowledge 4+ to gain +1 permanent Knowledge.',
    minChapter: 0,
  },
  {
    index: 13,
    name: 'Guest Quarters',
    allowedFloors: ['ground', 'upper'],
    doors: { north: true, east: false, south: true, west: false },
    symbol: 'item',
    flavor: 'Neatly made timber bunks, smelling faintly of wool and pine tallow.',
    minChapter: 0,
  },

  // Upper Floor Tiles
  {
    index: 14,
    name: 'Master Bedroom',
    allowedFloors: ['upper'],
    doors: { north: true, east: false, south: true, west: false },
    symbol: 'omen',
    flavor: 'Heavy woolen draperies over a carved four-poster bed.',
    minChapter: 0,
  },
  {
    index: 15,
    name: 'Attic',
    allowedFloors: ['upper'],
    doors: { north: false, east: false, south: true, west: false },
    symbol: 'event',
    flavor: 'Cobwebs veil antique trunks, cracked mirrors, and mannequins.',
    specialRule: 'When entering, make a Sanity roll (3+ to avoid losing 1 Sanity).',
    minChapter: 0,
  },
  {
    index: 16,
    name: 'Tower',
    allowedFloors: ['upper'],
    doors: { north: false, east: false, south: true, west: false },
    symbol: 'omen',
    flavor: 'High above the ridge, the wooden watchtower catches strange wind and whispers.',
    minChapter: 0,
  },
  {
    index: 17,
    name: 'Gallery',
    allowedFloors: ['upper'],
    doors: { north: true, east: false, south: true, west: false },
    symbol: 'event',
    flavor: 'Ancestral portraits whose painted eyes shift when you look away.',
    specialRule: 'Balcony: Can drop down to Ballroom on Ground floor (roll Speed 4+ or take 1 Might damage).',
    minChapter: 0,
  },
  {
    index: 18,
    name: 'Nursery',
    allowedFloors: ['upper'],
    doors: { north: false, east: true, south: false, west: true },
    symbol: 'omen',
    flavor: 'A hand-carved cradle that rocks softly on its own in the draft.',
    minChapter: 0,
  },
  {
    index: 19,
    name: 'Operating Room',
    allowedFloors: ['upper', 'basement'],
    doors: { north: true, east: false, south: false, west: false },
    symbol: 'item',
    flavor: 'Surgical saws, glass vials, and a leather-strapped examination table.',
    minChapter: 7,
    unlockStoryNote: 'Constructed during Chapter 7 (1888) Victorian medical era.',
  },
  {
    index: 20,
    name: 'Storeroom',
    allowedFloors: ['upper', 'ground', 'basement'],
    doors: { north: true, east: false, south: false, west: false },
    symbol: 'item',
    flavor: 'Dusty crates filled with provisions, tallow candles, and tools.',
    minChapter: 1,
    unlockStoryNote: 'Added in Chapter 1 (1690) estate cellar expansion.',
  },
  {
    index: 21,
    name: 'Mystic Elevator',
    allowedFloors: ['ground', 'upper', 'basement'],
    doors: { north: true, east: false, south: false, west: false },
    symbol: 'none',
    flavor: 'An ornate wrought-iron birdcage lift humming with clockwork gears.',
    specialRule: 'When you enter, roll 2 Betrayal dice to determine which floor it shifts to!',
    minChapter: 5,
    unlockStoryNote: 'Crafted during Chapter 5 (1811) Automaton era.',
  },

  // Basement Tiles (SEALED in Prologue 1666 - Unlocked in Chapter 1: 1690)
  {
    index: 22,
    name: 'Cellars',
    allowedFloors: ['basement'],
    doors: { north: true, east: true, south: false, west: true },
    symbol: 'item',
    flavor: 'Barrels of cider, salted meat, and earthen walls dripping with dark slime.',
    minChapter: 1,
    unlockStoryNote: 'Unearthed in Chapter 1 beneath the iron cellar hatch.',
  },
  {
    index: 23,
    name: 'Crypt',
    allowedFloors: ['basement'],
    doors: { north: true, east: false, south: false, west: false },
    symbol: 'omen',
    flavor: 'Ancient stone sarcophagi bearing glyphs older than the colony.',
    specialRule: 'Fallen heroes are interred here. Entering players roll Sanity 4+ to commune.',
    minChapter: 1,
    unlockStoryNote: 'Unearthed in Chapter 1 beneath the foundations.',
  },
  {
    index: 24,
    name: 'Furnace Room',
    allowedFloors: ['basement'],
    doors: { north: true, east: false, south: true, west: false },
    symbol: 'event',
    flavor: 'A roaring coal furnace with iron doors glowing red-hot.',
    minChapter: 1,
    unlockStoryNote: 'Unearthed in Chapter 1 subterranean excavations.',
  },
  {
    index: 25,
    name: 'Catacombs',
    allowedFloors: ['basement'],
    doors: { north: true, east: false, south: true, west: false },
    symbol: 'event',
    flavor: 'Arched alcoves lined with human skulls and brittle ribcages.',
    minChapter: 1,
    unlockStoryNote: 'Discovered in Chapter 1 deep beneath the manor.',
  },
  {
    index: 26,
    name: 'Chasm',
    allowedFloors: ['basement'],
    doors: { north: true, east: false, south: true, west: false },
    symbol: 'none',
    flavor: 'A gaping fissure in the bedrock plunges into pitch-black abyss.',
    specialRule: 'Must roll Speed 3+ to cross, or use a Plank token.',
    minChapter: 1,
    unlockStoryNote: 'Breached in Chapter 1 seismic disturbances.',
  },
  {
    index: 27,
    name: 'Pentagram Chamber',
    allowedFloors: ['basement'],
    doors: { north: true, east: false, south: false, west: false },
    symbol: 'omen',
    flavor: 'Blood-red glyphs etched into volcanic basalt slab.',
    minChapter: 1,
    unlockStoryNote: 'Found locked behind iron chains in Chapter 1.',
  },
  {
    index: 28,
    name: 'Underground Lake',
    allowedFloors: ['basement'],
    doors: { north: true, east: true, south: false, west: false },
    symbol: 'event',
    flavor: 'Black subterranean water reflecting no light.',
    minChapter: 1,
    unlockStoryNote: 'Reached in Chapter 1 water table seepage.',
  },
  {
    index: 29,
    name: 'Vault',
    allowedFloors: ['basement'],
    doors: { north: true, east: false, south: false, west: false },
    symbol: 'item',
    flavor: 'A massive iron door with ancient mortise deadbolts.',
    specialRule: 'Roll Knowledge 5+ to crack the combination and draw 2 Items!',
    minChapter: 1,
    unlockStoryNote: 'Constructed to seal the entity in Chapter 1.',
  },

  // Outside / Grounds Tiles (Prologue 1666)
  {
    index: 30,
    name: 'Woods',
    allowedFloors: ['outside'],
    doors: { north: true, east: true, south: true, west: true },
    symbol: 'event',
    flavor: 'Dense, choking primeval forest of gnarled oaks and creeping briars.',
    minChapter: 0,
  },
  {
    index: 31,
    name: 'Creek',
    allowedFloors: ['outside'],
    doors: { north: true, east: false, south: true, west: false },
    symbol: 'event',
    flavor: 'A cold, sluggish stream winding through the ridge.',
    minChapter: 0,
  },
  {
    index: 32,
    name: 'Pond',
    allowedFloors: ['outside'],
    doors: { north: false, east: true, south: false, west: true },
    symbol: 'item',
    flavor: 'Still, murky water bordered by reeds and submerged roots.',
    minChapter: 0,
  },
  {
    index: 33,
    name: 'Hanging Tree',
    allowedFloors: ['outside'],
    doors: { north: true, east: false, south: true, west: false },
    symbol: 'omen',
    flavor: 'A withered oak with heavy noose ropes swaying gently in the night breeze.',
    minChapter: 0,
  },
  {
    index: 34,
    name: 'Graveyard',
    allowedFloors: ['outside'],
    doors: { north: true, east: false, south: true, west: false },
    symbol: 'event',
    flavor: 'Freshly turned mounds of dirt with crude wooden crosses.',
    specialRule: 'Buried spirits whisper secrets: roll Sanity 4+ for an Item or -1 Sanity.',
    minChapter: 0,
  },
  {
    index: 35,
    name: 'Carriage House',
    allowedFloors: ['outside'],
    doors: { north: true, east: false, south: true, west: false },
    symbol: 'item',
    flavor: 'Timber stables with wagon wheels, hand axes, and leather harnesses.',
    minChapter: 0,
  },
];

export function rotateDoors(
  doors: { north: boolean; east: boolean; south: boolean; west: boolean },
  rotation: 0 | 90 | 180 | 270
): { north: boolean; east: boolean; south: boolean; west: boolean } {
  if (rotation === 90) {
    return {
      north: doors.west,
      east: doors.north,
      south: doors.east,
      west: doors.south,
    };
  }
  if (rotation === 180) {
    return {
      north: doors.south,
      east: doors.west,
      south: doors.north,
      west: doors.east,
    };
  }
  if (rotation === 270) {
    return {
      north: doors.east,
      east: doors.south,
      south: doors.west,
      west: doors.north,
    };
  }
  return { ...doors };
}

export function getOppositeDirection(
  dir: 'north' | 'east' | 'south' | 'west'
): 'north' | 'east' | 'south' | 'west' {
  switch (dir) {
    case 'north':
      return 'south';
    case 'south':
      return 'north';
    case 'east':
      return 'west';
    case 'west':
      return 'east';
  }
}

export function areRoomsConnectedByDoors(tileA: RoomTile, tileB: RoomTile): boolean {
  if (tileA.floor !== tileB.floor) return false;
  const dx = tileB.x - tileA.x;
  const dy = tileB.y - tileA.y;

  // North
  if (dx === 0 && dy === -1) {
    return !!(tileA.doors.north && tileB.doors.south);
  }
  // South
  if (dx === 0 && dy === 1) {
    return !!(tileA.doors.south && tileB.doors.north);
  }
  // East
  if (dx === 1 && dy === 0) {
    return !!(tileA.doors.east && tileB.doors.west);
  }
  // West
  if (dx === -1 && dy === 0) {
    return !!(tileA.doors.west && tileB.doors.east);
  }
  return false;
}

export function createRoomTile(
  def: RoomTileDefinition,
  x: number,
  y: number,
  floor: Floor,
  rotation: 0 | 90 | 180 | 270 = 0
): RoomTile {
  const rotatedDoors = rotateDoors(def.doors, rotation);
  return {
    id: `${def.name.toLowerCase().replace(/[^a-z0-9]/g, '_')}_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
    index: def.index,
    name: def.name,
    allowedFloors: def.allowedFloors,
    doors: rotatedDoors,
    symbol: def.symbol,
    imagePath: `/assets/tiles/tile_${def.index % 70}.webp`,
    flavor: def.flavor,
    specialRule: def.specialRule,
    isStartingTile: def.isStartingTile,
    minChapter: def.minChapter,
    unlockStoryNote: def.unlockStoryNote,
    floor,
    x,
    y,
    rotation,
  };
}

export function getInitialStartingTiles(chapterId: number = 0): RoomTile[] {
  // Ground Floor starting setup: Entrance Hall (0,0), Foyer (0,-1), Grand Staircase (0,-2)
  const entrance = createRoomTile(ROOM_TILES_DEFINITIONS[0], 0, 0, 'ground');
  const foyer = createRoomTile(ROOM_TILES_DEFINITIONS[1], 0, -1, 'ground');
  const grandStaircase = createRoomTile(ROOM_TILES_DEFINITIONS[2], 0, -2, 'ground');

  // Upper Floor starting setup: Upper Landing (0,0)
  const upperLanding = createRoomTile(ROOM_TILES_DEFINITIONS[3], 0, 0, 'upper');

  // Outside starting setup: Front Steps & Lawn (0,0)
  const frontSteps = createRoomTile(ROOM_TILES_DEFINITIONS[5], 0, 0, 'outside');

  const startingTiles: RoomTile[] = [entrance, foyer, grandStaircase, upperLanding, frontSteps];

  // In Chapter 0 (Prologue 1666): Basement Landing is NOT present! (Excavated in Chapter 1)
  if (chapterId >= 1) {
    const basementLanding = createRoomTile(ROOM_TILES_DEFINITIONS[4], 0, 0, 'basement');
    startingTiles.push(basementLanding);
  }

  return startingTiles;
}

export function getTilesForChapter(chapterId: number, retiredTileNames: string[] = []): RoomTileDefinition[] {
  return ROOM_TILES_DEFINITIONS.filter(
    t => !t.isStartingTile && t.minChapter <= chapterId && !retiredTileNames.includes(t.name)
  );
}

export function getLockedTilesForChapter(chapterId: number): RoomTileDefinition[] {
  return ROOM_TILES_DEFINITIONS.filter(t => !t.isStartingTile && t.minChapter > chapterId);
}
