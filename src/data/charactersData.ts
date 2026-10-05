import { Character, FamilyId, FamilyProgress } from '../types/game';

export const INITIAL_FAMILIES: Record<FamilyId, FamilyProgress> = {
  green: {
    familyId: 'green',
    name: 'Greenwood Family',
    color: '#15803d', // emerald-700
    crestImage: '/assets/tokens/crest_green.png',
    heirlooms: [],
    deceasedMembers: [],
    winsAsSurvivor: 0,
    winsAsTraitor: 0,
  },
  red: {
    familyId: 'red',
    name: 'Dubois Family',
    color: '#b91c1c', // red-700
    crestImage: '/assets/tokens/crest_red.png',
    heirlooms: [],
    deceasedMembers: [],
    winsAsSurvivor: 0,
    winsAsTraitor: 0,
  },
  blue: {
    familyId: 'blue',
    name: 'Ingram Family',
    color: '#1d4ed8', // blue-700
    crestImage: '/assets/tokens/crest_blue.png',
    heirlooms: [],
    deceasedMembers: [],
    winsAsSurvivor: 0,
    winsAsTraitor: 0,
  },
  purple: {
    familyId: 'purple',
    name: 'De la Rosa Family',
    color: '#7e22ce', // purple-700
    crestImage: '/assets/tokens/crest_purple.png',
    heirlooms: [],
    deceasedMembers: [],
    winsAsSurvivor: 0,
    winsAsTraitor: 0,
  },
  yellow: {
    familyId: 'yellow',
    name: 'Van Horn Family',
    color: '#b45309', // amber-700
    crestImage: '/assets/tokens/token_0.png',
    heirlooms: [],
    deceasedMembers: [],
    winsAsSurvivor: 0,
    winsAsTraitor: 0,
  },
};

export const CHARACTERS_CATALOG: Character[] = [
  // Green Family - Greenwood
  {
    id: 'green_1666',
    name: 'Father Joseph',
    familyId: 'green',
    familyName: 'Greenwood Family',
    familyColor: '#15803d',
    portraitIndex: 0,
    imagePath: '/assets/characters/char_0.webp',
    era: '1666 (Prologue)',
    age: 46,
    hobby: 'Gardening & Herbology',
    birthday: 'October 12',
    bio: 'A man of the cloth who seeks tranquility in the newly unsettled woods, carrying ancient scriptures and quiet resolve.',
    traits: {
      might: { values: [0, 2, 3, 3, 4, 5, 5, 6], startIndex: 3, currentIndex: 3 },
      speed: { values: [0, 2, 3, 3, 4, 4, 5, 6], startIndex: 3, currentIndex: 3 },
      sanity: { values: [0, 3, 4, 5, 5, 6, 7, 8], startIndex: 4, currentIndex: 4 },
      knowledge: { values: [0, 3, 4, 4, 5, 6, 6, 7], startIndex: 4, currentIndex: 4 },
    },
    inventory: [],
    isDead: false,
  },
  {
    id: 'green_1690',
    name: 'Constance Greenwood',
    familyId: 'green',
    familyName: 'Greenwood Family',
    familyColor: '#15803d',
    portraitIndex: 1,
    imagePath: '/assets/characters/char_1.webp',
    era: '1690 (Chapter 1)',
    age: 28,
    hobby: 'Botanical Drawing',
    birthday: 'May 4',
    bio: 'Heir to Joseph’s journals, Constance knows every plant on the hill and fears what grows beneath the roots.',
    traits: {
      might: { values: [0, 2, 3, 3, 4, 4, 5, 6], startIndex: 3, currentIndex: 3 },
      speed: { values: [0, 3, 3, 4, 5, 5, 6, 7], startIndex: 4, currentIndex: 4 },
      sanity: { values: [0, 3, 4, 4, 5, 6, 7, 8], startIndex: 4, currentIndex: 4 },
      knowledge: { values: [0, 3, 4, 5, 5, 6, 7, 7], startIndex: 4, currentIndex: 4 },
    },
    inventory: [],
    isDead: false,
  },
  {
    id: 'green_modern',
    name: 'Dr. Miles Greenwood',
    familyId: 'green',
    familyName: 'Greenwood Family',
    familyColor: '#15803d',
    portraitIndex: 2,
    imagePath: '/assets/characters/char_2.webp',
    era: 'Present Day',
    age: 35,
    hobby: 'Archaeology & Cryptography',
    birthday: 'November 19',
    bio: 'A historian dedicated to piecing together his family’s blood-stained ancestry.',
    traits: {
      might: { values: [0, 2, 3, 4, 4, 5, 6, 6], startIndex: 3, currentIndex: 3 },
      speed: { values: [0, 3, 4, 4, 5, 6, 6, 7], startIndex: 3, currentIndex: 3 },
      sanity: { values: [0, 3, 4, 5, 5, 6, 7, 8], startIndex: 4, currentIndex: 4 },
      knowledge: { values: [0, 4, 4, 5, 6, 6, 7, 8], startIndex: 4, currentIndex: 4 },
    },
    inventory: [],
    isDead: false,
  },

  // Red Family - Dubois
  {
    id: 'red_1666',
    name: 'Ronald "Flash" Dubois',
    familyId: 'red',
    familyName: 'Dubois Family',
    familyColor: '#b91c1c',
    portraitIndex: 3,
    imagePath: '/assets/characters/char_3.webp',
    era: '1666 (Prologue)',
    age: 31,
    hobby: 'Blacksmithing',
    birthday: 'August 14',
    bio: 'A sturdy frontiersman whose anvil forged the estate’s early hinges, nails, and protective irons.',
    traits: {
      might: { values: [0, 3, 4, 5, 5, 6, 7, 8], startIndex: 4, currentIndex: 4 },
      speed: { values: [0, 3, 4, 4, 5, 6, 6, 7], startIndex: 3, currentIndex: 3 },
      sanity: { values: [0, 2, 3, 3, 4, 5, 5, 6], startIndex: 3, currentIndex: 3 },
      knowledge: { values: [0, 2, 3, 4, 4, 5, 6, 6], startIndex: 3, currentIndex: 3 },
    },
    inventory: [],
    isDead: false,
  },
  {
    id: 'red_1746',
    name: 'Major Jean Dubois',
    familyId: 'red',
    familyName: 'Dubois Family',
    familyColor: '#b91c1c',
    portraitIndex: 4,
    imagePath: '/assets/characters/char_4.webp',
    era: '1746 (Chapter 3)',
    age: 41,
    hobby: 'Fencing & Tactics',
    birthday: 'January 28',
    bio: 'A veteran of colonial conflicts who believes discipline and a sharp saber can vanquish any foe, living or dead.',
    traits: {
      might: { values: [0, 4, 4, 5, 6, 6, 7, 8], startIndex: 4, currentIndex: 4 },
      speed: { values: [0, 3, 4, 4, 5, 6, 6, 7], startIndex: 4, currentIndex: 4 },
      sanity: { values: [0, 2, 3, 4, 4, 5, 6, 6], startIndex: 3, currentIndex: 3 },
      knowledge: { values: [0, 2, 3, 3, 4, 5, 5, 6], startIndex: 3, currentIndex: 3 },
    },
    inventory: [],
    isDead: false,
  },
  {
    id: 'red_modern',
    name: 'Brandon Dubois',
    familyId: 'red',
    familyName: 'Dubois Family',
    familyColor: '#b91c1c',
    portraitIndex: 5,
    imagePath: '/assets/characters/char_5.webp',
    era: 'Present Day',
    age: 26,
    hobby: 'Parkour & Boxing',
    birthday: 'September 3',
    bio: 'Athletic and hot-headed, Brandon refuses to back down from the eerie dread clinging to the house.',
    traits: {
      might: { values: [0, 3, 4, 5, 6, 6, 7, 8], startIndex: 4, currentIndex: 4 },
      speed: { values: [0, 4, 4, 5, 6, 6, 7, 8], startIndex: 4, currentIndex: 4 },
      sanity: { values: [0, 2, 3, 3, 4, 4, 5, 6], startIndex: 3, currentIndex: 3 },
      knowledge: { values: [0, 2, 3, 4, 4, 5, 5, 6], startIndex: 3, currentIndex: 3 },
    },
    inventory: [],
    isDead: false,
  },

  // Blue Family - Ingram
  {
    id: 'blue_1666',
    name: 'Peter Ingram',
    familyId: 'blue',
    familyName: 'Ingram Family',
    familyColor: '#1d4ed8',
    portraitIndex: 6,
    imagePath: '/assets/characters/char_6.webp',
    era: '1666 (Prologue)',
    age: 23,
    hobby: 'Woodworking & Architecture',
    birthday: 'June 21',
    bio: 'The young carpenter who drafted the timber frames of the original manor, noticing odd acoustic anomalies.',
    traits: {
      might: { values: [0, 2, 3, 3, 4, 5, 5, 6], startIndex: 3, currentIndex: 3 },
      speed: { values: [0, 3, 3, 4, 5, 5, 6, 7], startIndex: 3, currentIndex: 3 },
      sanity: { values: [0, 3, 4, 4, 5, 5, 6, 7], startIndex: 4, currentIndex: 4 },
      knowledge: { values: [0, 3, 4, 5, 6, 6, 7, 8], startIndex: 4, currentIndex: 4 },
    },
    inventory: [],
    isDead: false,
  },
  {
    id: 'blue_1849',
    name: 'Samuel Ingram',
    familyId: 'blue',
    familyName: 'Ingram Family',
    familyColor: '#1d4ed8',
    portraitIndex: 7,
    imagePath: '/assets/characters/char_7.webp',
    era: '1849 (Chapter 6)',
    age: 45,
    hobby: 'Clockmaking & Machinery',
    birthday: 'March 15',
    bio: 'An industrialist fascinated by automated clockwork, secret gears, and the house’s hidden elevators.',
    traits: {
      might: { values: [0, 2, 3, 4, 4, 5, 5, 6], startIndex: 3, currentIndex: 3 },
      speed: { values: [0, 2, 3, 3, 4, 5, 5, 6], startIndex: 3, currentIndex: 3 },
      sanity: { values: [0, 3, 4, 5, 5, 6, 7, 7], startIndex: 4, currentIndex: 4 },
      knowledge: { values: [0, 4, 4, 5, 6, 7, 8, 8], startIndex: 4, currentIndex: 4 },
    },
    inventory: [],
    isDead: false,
  },

  // Purple Family - De la Rosa
  {
    id: 'purple_1666',
    name: 'Madame Zostra De la Rosa',
    familyId: 'purple',
    familyName: 'De la Rosa Family',
    familyColor: '#7e22ce',
    portraitIndex: 8,
    imagePath: '/assets/characters/char_8.webp',
    era: '1666 (Prologue)',
    age: 38,
    hobby: 'Tarot & Divination',
    birthday: 'December 31',
    bio: 'Gifted with sight beyond the veil, Zostra knew the house was cursed before the first foundation stone was laid.',
    traits: {
      might: { values: [0, 2, 2, 3, 4, 4, 5, 6], startIndex: 3, currentIndex: 3 },
      speed: { values: [0, 2, 3, 3, 4, 5, 5, 6], startIndex: 3, currentIndex: 3 },
      sanity: { values: [0, 4, 5, 5, 6, 7, 7, 8], startIndex: 4, currentIndex: 4 },
      knowledge: { values: [0, 3, 4, 5, 5, 6, 7, 8], startIndex: 4, currentIndex: 4 },
    },
    inventory: [],
    isDead: false,
  },
  {
    id: 'purple_1974',
    name: 'Vincent De la Rosa',
    familyId: 'purple',
    familyName: 'De la Rosa Family',
    familyColor: '#7e22ce',
    portraitIndex: 9,
    imagePath: '/assets/characters/char_9.webp',
    era: '1974 (Chapter 10)',
    age: 29,
    hobby: 'Occult Literature & Tarot',
    birthday: 'February 14',
    bio: 'A stage illusionist who dabbles in real spiritualism, seeking to contact departed ancestors.',
    traits: {
      might: { values: [0, 2, 3, 3, 4, 5, 5, 6], startIndex: 3, currentIndex: 3 },
      speed: { values: [0, 3, 4, 4, 5, 6, 6, 7], startIndex: 3, currentIndex: 3 },
      sanity: { values: [0, 4, 5, 6, 6, 7, 7, 8], startIndex: 4, currentIndex: 4 },
      knowledge: { values: [0, 3, 4, 5, 6, 6, 7, 7], startIndex: 4, currentIndex: 4 },
    },
    inventory: [],
    isDead: false,
  },

  // Yellow Family - Van Horn
  {
    id: 'yellow_1666',
    name: 'Zoe Van Horn',
    familyId: 'yellow',
    familyName: 'Van Horn Family',
    familyColor: '#b45309',
    portraitIndex: 10,
    imagePath: '/assets/characters/char_10.webp',
    era: '1666 (Prologue)',
    age: 19,
    hobby: 'Archery & Tracking',
    birthday: 'July 7',
    bio: 'Swift as the deer in the surrounding woods, Zoe is the quickest of the original settlers and the first to notice missing trails.',
    traits: {
      might: { values: [0, 2, 3, 4, 4, 5, 6, 6], startIndex: 3, currentIndex: 3 },
      speed: { values: [0, 4, 4, 5, 6, 7, 7, 8], startIndex: 4, currentIndex: 4 },
      sanity: { values: [0, 3, 3, 4, 5, 5, 6, 7], startIndex: 3, currentIndex: 3 },
      knowledge: { values: [0, 2, 3, 4, 4, 5, 6, 6], startIndex: 3, currentIndex: 3 },
    },
    inventory: [],
    isDead: false,
  },
  {
    id: 'yellow_1849',
    name: 'Garrett Van Horn',
    familyId: 'yellow',
    familyName: 'Van Horn Family',
    familyColor: '#b45309',
    portraitIndex: 11,
    imagePath: '/assets/characters/char_11.webp',
    era: '1849 (Chapter 6)',
    age: 38,
    hobby: 'Scouting & Sharpshooting',
    birthday: 'April 20',
    bio: 'A hardened frontiersman with nerves of steel and reflexes honed by frontier survival.',
    traits: {
      might: { values: [0, 3, 3, 4, 5, 6, 6, 7], startIndex: 3, currentIndex: 3 },
      speed: { values: [0, 4, 5, 5, 6, 7, 7, 8], startIndex: 4, currentIndex: 4 },
      sanity: { values: [0, 3, 3, 4, 5, 5, 6, 7], startIndex: 3, currentIndex: 3 },
      knowledge: { values: [0, 2, 3, 3, 4, 5, 6, 6], startIndex: 3, currentIndex: 3 },
    },
    inventory: [],
    isDead: false,
  },
];

export function getCharacterForEra(familyId: FamilyId, eraYear: number): Character {
  const familyChars = CHARACTERS_CATALOG.filter(c => c.familyId === familyId);
  if (eraYear <= 1680) {
    return JSON.parse(JSON.stringify(familyChars.find(c => c.era.includes('1666')) || familyChars[0]));
  }
  if (eraYear <= 1730) {
    return JSON.parse(JSON.stringify(familyChars.find(c => c.era.includes('1690')) || familyChars[0]));
  }
  if (eraYear <= 1800) {
    return JSON.parse(JSON.stringify(familyChars.find(c => c.era.includes('1746')) || familyChars[0]));
  }
  if (eraYear <= 1880) {
    return JSON.parse(JSON.stringify(familyChars.find(c => c.era.includes('1849')) || familyChars[0]));
  }
  if (eraYear <= 1970) {
    return JSON.parse(JSON.stringify(familyChars.find(c => c.era.includes('1918') || c.era.includes('1974')) || familyChars[0]));
  }
  return JSON.parse(JSON.stringify(familyChars.find(c => c.era.includes('Present')) || familyChars[familyChars.length - 1]));
}
