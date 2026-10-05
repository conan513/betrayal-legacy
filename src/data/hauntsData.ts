import { HauntData, Character, TraitTrack } from '../types/game';

export const HAUNTS_CATALOG: HauntData[] = [
  {
    number: 1,
    title: 'The Blood Moon Sacrifice',
    subtitle: 'An unholy covenant demands living blood under the pioneer moon.',
    omenTrigger: 'The Blood Dagger',
    traitorTitle: 'The Chosen Disciple',
    traitorRule: 'The explorer who drew the Blood Dagger (or explorer with highest Might) is seduced by the blood moon!',
    traitorCriteria: 'highest_might',
    storyIntro: 'A piercing shriek echoes through the timbers as the moon turns crimson. One among you raises the dripping blade, their eyes pitch black and devoid of soul. They intend to sacrifice two of you upon the hearthstone altar!',
    survivorGoal: 'Extinguish the ritual brazier in the Hearth using water from the Creek or Kitchen, then flee to the Front Steps before the Disciple slays 2 survivors!',
    survivorRules: [
      'Survivors can attack the Traitor or Monsters with Might in combat.',
      'Carry water buckets from the Kitchen or Creek to douse the Hearth brazier (requires a Might or Speed roll 4+).',
      'Once the brazier is doused, all survivors must reach the Front Steps & Lawn to flee the estate.',
    ],
    traitorGoal: 'Sacrifice at least 2 Survivors upon the altar, or eliminate all Survivors before they escape into the night.',
    traitorRules: [
      'Gain +2 Might and +1 Speed under the light of the blood moon.',
      'You are immune to negative room effects (Chasm, Attic, etc.).',
      'You control 2 Shadow Hounds that spawn on the Outside tiles and move 4 spaces per turn toward the nearest survivor.',
    ],
    monsters: [
      {
        name: 'Shadow Hound Alpha',
        speed: 4,
        might: 4,
        sanity: 3,
        image: '/assets/tokens/token_1.png',
        specialRule: 'Pounces: If moving 2 or more spaces before attacking, gains +1 Might die.',
      },
      {
        name: 'Shadow Hound Beta',
        speed: 4,
        might: 3,
        sanity: 3,
        image: '/assets/tokens/token_2.png',
        specialRule: 'Howl: Forces survivors in line of sight to test Sanity 3+ or lose 1 movement.',
      },
    ],
  },

  {
    number: 2,
    title: 'The Bell of Sorrow & The Banshee Choir',
    subtitle: 'The tolling bell tears open the veil between life and purgatory.',
    omenTrigger: 'The Bell of Sorrow',
    traitorTitle: 'The Deafened Thrall',
    traitorRule: 'The player with the lowest Sanity has had their mind shattered by the tolling bell!',
    traitorCriteria: 'lowest_sanity',
    storyIntro: 'The bell in the belfry tolls with deafening agony. A horrifying, translucent specter drifts into the room, screeching a death-dirge that shatters glass. Your companion covers their bleeding ears and turns on you with manic fury!',
    survivorGoal: 'Perform an exorcism rite in the Chapel or Hearth by passing Knowledge rolls (summing 12 total pips), then ring the holy chimes to banish the Banshee.',
    survivorRules: [
      'The Banshee’s wail forces every survivor on the same floor to roll Sanity 3+ or lose 1 Sanity.',
      'Survivors can make Knowledge rolls in the Chapel or with holy items to contribute pips to the exorcism track.',
      'Attacking the Banshee with regular weapons is ineffective; only Holy Water or relics inflict damage.',
    ],
    traitorGoal: 'Drive all survivors to insanity or eliminate them with the Banshee before the exorcism is completed.',
    traitorRules: [
      'You are immune to mental damage and the Banshee’s wail.',
      'You control the Wailing Banshee, which passes through walls and glides 3 tiles per turn.',
    ],
    monsters: [
      {
        name: 'The Wailing Banshee',
        speed: 3,
        might: 3,
        sanity: 6,
        image: '/assets/tokens/token_0.png',
        specialRule: 'Spectral Glide: Moves through solid walls. Attacks with Sanity instead of Might.',
      },
    ],
  },

  {
    number: 3,
    title: 'The Black Feast of the Crow-King',
    subtitle: 'A monstrous swarm of carrion birds descends upon the estate.',
    omenTrigger: 'The Raven',
    traitorTitle: 'The Carrion Feeder',
    traitorRule: 'The player who drew the Raven is chosen as the prophet of the carrion swarm!',
    traitorCriteria: 'omen_drawer',
    storyIntro: 'Thousands of black feathers rain down through the floorboards. The ravens outside blot out the sky, pecking through the shutters. Your friend’s jaw unhinges, vomiting black feathers and calling the murder of crows to feast!',
    survivorGoal: 'Gather lantern oil and kindle torches in 3 separate rooms to create a wall of fire that drives the murder of crows back into the dark woods.',
    survivorRules: [
      'Carrying a Lantern or Torch repels crow attacks in your room.',
      'Roll Speed 4+ to dash through rooms infested with ravens without taking beak damage.',
      'Light firebrands in 3 designated rooms to clear the manor.',
    ],
    traitorGoal: 'Feast upon the eyes of the survivors and consume the settlement before the house is ignited.',
    traitorRules: [
      'You gain +2 Speed and the ability to command the Crow Swarm to block doorways.',
      'Crow Swarms deal 1 physical damage to any survivor ending their turn in an infested room.',
    ],
    monsters: [
      {
        name: 'The Murder of Crows (Swarm A)',
        speed: 5,
        might: 3,
        sanity: 2,
        image: '/assets/tokens/token_2.png',
        specialRule: 'Swarm: Takes half damage from single-target physical attacks.',
      },
      {
        name: 'The Murder of Crows (Swarm B)',
        speed: 5,
        might: 3,
        sanity: 2,
        image: '/assets/tokens/token_2.png',
        specialRule: 'Peck Eyes: Inflicts temporary blindness (Speed reduced to 1 for 1 turn).',
      },
    ],
  },

  {
    number: 4,
    title: 'Possession of the Founding Corpse',
    subtitle: 'The skeletal remains beneath the cornerstone claw their way back.',
    omenTrigger: 'The Skull of the First Master',
    traitorTitle: 'The Reanimated Patriarch',
    traitorRule: 'The player with the lowest Might is overcome and possessed by the ancient founding spirit!',
    traitorCriteria: 'lowest_might',
    storyIntro: 'The floor shakes as bone fragments pull together beneath the hearthstone. The yellowed skull flies into the air, sinking its jagged teeth into your companion’s spine. Their flesh withers into grey parchment as the First Master speaks through their lips!',
    survivorGoal: 'Find the 3 ancestral grave markers hidden across the house and consecrate the cornerstone with an iron hammer or holy relic.',
    survivorRules: [
      'Consecrating a room requires standing in it and passing a Knowledge 4+ or Might 4+ roll.',
      'When all 3 seals are inscribed, the Patriarch’s animated skeleton dissolves to dust.',
    ],
    traitorGoal: 'Slay the survivors and rebuild your eternal skeletal court upon the foundations of the manor.',
    traitorRules: [
      'Your Might increases by +3 and your body resists 1 point of physical damage from every attack.',
      'You command 2 Reanimated Skeletons that rise from the floor.',
    ],
    monsters: [
      {
        name: 'Reanimated Skeleton I',
        speed: 3,
        might: 4,
        sanity: 1,
        image: '/assets/tokens/token_1.png',
        specialRule: 'Bone Claws: Might attacks ignore armor bonuses.',
      },
      {
        name: 'Reanimated Skeleton II',
        speed: 3,
        might: 3,
        sanity: 1,
        image: '/assets/tokens/token_1.png',
        specialRule: 'Brittle: Shatters instantly if taking 4 or more damage in one blow.',
      },
    ],
  },

  {
    number: 5,
    title: 'The Painted Doppelgänger',
    subtitle: 'Your reflections peel off the canvas and stalk the living.',
    omenTrigger: 'The Portrait of the Damned',
    traitorTitle: 'The Reflection Thief',
    traitorRule: 'The player who stared into the portrait (or highest Knowledge) is replaced by their painting duplicate!',
    traitorCriteria: 'highest_knowledge',
    storyIntro: 'The oils on the antique canvas swirl like living flesh. You turn around and freeze: your companion stands there twice! One of them smiles with razor-sharp teeth and whispers: "There is only room for the painted in this house."',
    survivorGoal: 'Find the cursed original canvas, drag it to the fireplace, and burn it with lantern fuel before the doppelgängers replace everyone.',
    survivorRules: [
      'Survivors cannot tell doppelgängers from allies without passing a Sanity 4+ test when in the same room.',
      'The canvas can be carried and thrown into the Hearth with a Might roll 3+.',
    ],
    traitorGoal: 'Replace or kill all living originals so the house becomes entirely populated by portraits.',
    traitorRules: [
      'You can disguise yourself or teleport between any two rooms that have portraits.',
      'You control 2 Painted Clones of the surviving explorers.',
    ],
    monsters: [
      {
        name: 'Painted Clone Alpha',
        speed: 4,
        might: 3,
        sanity: 4,
        image: '/assets/tokens/token_0.png',
        specialRule: 'Mirror Mimic: Copies the Might value of the survivor it attacks.',
      },
    ],
  },

  {
    number: 6,
    title: 'The Witch’s Familiar & Nine Curses',
    subtitle: 'A sinister black cat summons nine plagues of bad luck and shadow.',
    omenTrigger: 'The Black Cat',
    traitorTitle: 'The Witch of the Ridge',
    traitorRule: 'The fastest player was lured into the witch’s circle and became her unholy coven mother!',
    traitorCriteria: 'highest_speed',
    storyIntro: 'The black cat’s emerald eyes glow like sulfur. It arches its back, hissing a curse that quenches all the candles. Your companion begins chanting in a guttural, archaic tongue, summoning shadows that twist like serpents.',
    survivorGoal: 'Brew the Counter-Curse philter in the Kitchen or Hearth using Healing Herbs and Holy Water, then douse the Familiar.',
    survivorRules: [
      'Bad Luck Aura: Any survivor within 1 tile of the Witch or Cat rerolls their highest die and keeps the lower result.',
      'Once the Philter is brewed, attack the Cat with Speed 4+ to douse it and break the 9 curses.',
    ],
    traitorGoal: 'Afflict all survivors with deadly curses before the counter-curse elixir is completed.',
    traitorRules: [
      'You gain +2 Speed and the Cat Familiar has 9 lives (takes 9 total wounds or must be doused with the elixir).',
    ],
    monsters: [
      {
        name: 'The Cursed Familiar (9 Lives)',
        speed: 5,
        might: 2,
        sanity: 5,
        image: '/assets/tokens/token_2.png',
        specialRule: 'Nine Lives: Survives lethal blows up to 3 times unless bathed in holy philter.',
      },
    ],
  },

  {
    number: 7,
    title: 'The Cannibal Butcher',
    subtitle: 'Starvation and madness turn your trusted companion into a ravenous butcher.',
    omenTrigger: 'The Blood Dagger / Kitchen',
    traitorTitle: 'The Starving Butcher',
    traitorRule: 'The player with the highest Might is overcome by insatiable cannibalistic hunger!',
    traitorCriteria: 'highest_might',
    storyIntro: 'The scent of roasted meat fills the house, but there is no food in the pantry. Your strongest companion picks up a rusted cleaver and butcher’s saw, licking their dry lips: "Winter is long... and meat is meat."',
    survivorGoal: 'Construct heavy barricades at 2 stairways or doorways using timber planks, then subdue the butcher with ranged weapons.',
    survivorRules: [
      'Planks can be scavenged from rooms with Might 3+ rolls to build barricades.',
      'The Butcher cannot pass through barricaded doorways without spending 2 full turns hacking through.',
    ],
    traitorGoal: 'Butcher all survivors for the larder before the doors are sealed.',
    traitorRules: [
      'You gain +3 Might and +2 Speed. Each successful attack restores 1 of your damaged traits.',
      'You control 2 Ghoul Hounds that track survivors by blood scent.',
    ],
    monsters: [
      {
        name: 'Bloodhound Ghoul',
        speed: 4,
        might: 3,
        sanity: 1,
        image: '/assets/tokens/token_1.png',
        specialRule: 'Scent of Blood: Moves 2 extra spaces toward wounded survivors.',
      },
    ],
  },

  {
    number: 8,
    title: 'The Entity in the Deep Mud',
    subtitle: 'The earth beneath the house liquefies, releasing a primordial swamp god.',
    omenTrigger: 'The Raven / Outside / Creek',
    traitorTitle: 'The Swamp Apostle',
    traitorRule: 'The player with the lowest Knowledge is swallowed by the swamp mind and serves the deep entity!',
    traitorCriteria: 'lowest_knowledge',
    storyIntro: 'Bubbling black mire bursts through the floorboards. The foundation begins to sink into the hill as massive, slimy tentacles erupt from the ground. Your companion smiles with empty black mud flowing from their nostrils!',
    survivorGoal: 'Activate the drainage pipes and fire the kiln to bake the mud entity solid before the entire manor sinks into the mire.',
    survivorRules: [
      'Rooms covered in mud cost 2 movement points to traverse.',
      'Pass Knowledge 4+ rolls in machinery or heating rooms to ignite the drying fires.',
    ],
    traitorGoal: 'Drag all survivors into the mud pits and sink the estate forever.',
    traitorRules: [
      'You move freely through mud and swamp tiles without movement penalty.',
      'You command the Mud Tentacle that emerges anywhere on the ground or outside.',
    ],
    monsters: [
      {
        name: 'Primordial Mud Tentacle',
        speed: 2,
        might: 5,
        sanity: 2,
        image: '/assets/tokens/token_0.png',
        specialRule: 'Constrict: Traps a survivor in place until freed with a Might roll 4+.',
      },
    ],
  },
];

// Haunt Selection Matrix: Maps (Omen Card Name + Room Context) to a specific Haunt #
export const HAUNT_MATRIX: Record<string, number> = {
  // Blood Dagger
  'The Blood Dagger:Kitchen': 7, // Butcher
  'The Blood Dagger:Hearth': 1,  // Blood Moon Sacrifice
  'The Blood Dagger:Outside': 1,
  'The Blood Dagger:default': 1,

  // Bell of Sorrow
  'The Bell of Sorrow:Chapel': 2,
  'The Bell of Sorrow:Upper Landing': 2,
  'The Bell of Sorrow:default': 2,

  // The Raven
  'The Raven:Outside': 3,
  'The Raven:Front Steps': 3,
  'The Raven:Creek': 8, // Mud Entity
  'The Raven:default': 3,

  // Skull
  'The Skull of the First Master:Crypt': 4,
  'The Skull of the First Master:Basement Landing': 4,
  'The Skull of the First Master:Hearth': 4,
  'The Skull of the First Master:default': 4,

  // Portrait
  'The Portrait of the Damned:Bedroom': 5,
  'The Portrait of the Damned:Foyer': 5,
  'The Portrait of the Damned:default': 5,

  // Black Cat
  'The Black Cat:Kitchen': 6,
  'The Black Cat:Parlor': 6,
  'The Black Cat:default': 6,
};

// Helper: Determine Traitor based on Haunt criteria
export function determineTraitor(
  criteria: HauntData['traitorCriteria'],
  players: Character[],
  activePlayerId: string
): Character {
  if (players.length === 0) return players[0];

  const getTraitVal = (p: Character, trait: 'might' | 'speed' | 'sanity' | 'knowledge') => {
    const track: TraitTrack = p.traits[trait];
    return track.values[track.currentIndex] || 3;
  };

  switch (criteria) {
    case 'omen_drawer': {
      const drawer = players.find(p => p.id === activePlayerId);
      return drawer || players[0];
    }
    case 'lowest_sanity': {
      let minVal = 999;
      let chosen = players[0];
      players.forEach(p => {
        const val = getTraitVal(p, 'sanity');
        if (val < minVal) {
          minVal = val;
          chosen = p;
        }
      });
      return chosen;
    }
    case 'highest_might': {
      let maxVal = -1;
      let chosen = players[0];
      players.forEach(p => {
        const val = getTraitVal(p, 'might');
        if (val > maxVal) {
          maxVal = val;
          chosen = p;
        }
      });
      return chosen;
    }
    case 'lowest_might': {
      let minVal = 999;
      let chosen = players[0];
      players.forEach(p => {
        const val = getTraitVal(p, 'might');
        if (val < minVal) {
          minVal = val;
          chosen = p;
        }
      });
      return chosen;
    }
    case 'highest_speed': {
      let maxVal = -1;
      let chosen = players[0];
      players.forEach(p => {
        const val = getTraitVal(p, 'speed');
        if (val > maxVal) {
          maxVal = val;
          chosen = p;
        }
      });
      return chosen;
    }
    case 'lowest_speed': {
      let minVal = 999;
      let chosen = players[0];
      players.forEach(p => {
        const val = getTraitVal(p, 'speed');
        if (val < minVal) {
          minVal = val;
          chosen = p;
        }
      });
      return chosen;
    }
    case 'highest_knowledge': {
      let maxVal = -1;
      let chosen = players[0];
      players.forEach(p => {
        const val = getTraitVal(p, 'knowledge');
        if (val > maxVal) {
          maxVal = val;
          chosen = p;
        }
      });
      return chosen;
    }
    case 'lowest_knowledge': {
      let minVal = 999;
      let chosen = players[0];
      players.forEach(p => {
        const val = getTraitVal(p, 'knowledge');
        if (val < minVal) {
          minVal = val;
          chosen = p;
        }
      });
      return chosen;
    }
    case 'random':
    default: {
      return players[Math.floor(Math.random() * players.length)];
    }
  }
}

// Helper: Select Haunt dynamically via Haunt Matrix
export function selectHauntByMatrix(
  chapterId: number,
  omenName: string,
  roomName: string,
  players: Character[],
  activePlayerId: string
): { haunt: HauntData; traitor: Character } {
  // OFFICIAL BETRAYAL LEGACY RULE:
  // In the Prologue (1666, Chapter 0), there is strictly ONLY Haunt #1: "The Blood Moon Sacrifice".
  // The explorer who drew the first omen is the Traitor under the blood moon!
  if (chapterId === 0) {
    const prologueHaunt = HAUNTS_CATALOG.find(h => h.number === 1) || HAUNTS_CATALOG[0];
    const drawerTraitor = players.find(p => p.id === activePlayerId) || players[0];
    return {
      haunt: prologueHaunt,
      traitor: drawerTraitor,
    };
  }

  // 1. Chapters 1+: Try exact match (Omen + Room)
  const exactKey = `${omenName}:${roomName}`;
  const defaultKey = `${omenName}:default`;

  let hauntNumber = HAUNT_MATRIX[exactKey] || HAUNT_MATRIX[defaultKey];

  // 2. If not found in matrix, pick from available catalog
  if (!hauntNumber) {
    const randomPick = HAUNTS_CATALOG[Math.floor(Math.random() * HAUNTS_CATALOG.length)];
    hauntNumber = randomPick.number;
  }

  const selectedHaunt = HAUNTS_CATALOG.find(h => h.number === hauntNumber) || HAUNTS_CATALOG[0];
  const chosenTraitor = determineTraitor(selectedHaunt.traitorCriteria, players, activePlayerId);

  return {
    haunt: selectedHaunt,
    traitor: chosenTraitor,
  };
}
