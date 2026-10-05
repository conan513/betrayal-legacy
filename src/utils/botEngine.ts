import { RoomTile, Floor, Character, Monster, HauntData, HauntProgress } from '../types/game';
import { RoomTileDefinition, getOppositeDirection, rotateDoors } from '../data/tilesData';

export type AIAction =
  | { type: 'move'; dx: number; dy: number; dir: 'north' | 'east' | 'south' | 'west' }
  | { type: 'fetch_water' }
  | { type: 'douse_brazier' }
  | { type: 'escape' }
  | { type: 'attack_player'; targetPlayerId: string }
  | { type: 'attack_monster'; monsterId: string }
  | { type: 'floor_transition'; destinationFloor: Floor; targetX: number; targetY: number; label: string }
  | { type: 'end_turn'; reason: string };

/**
 * Find the optimal rotation for placing a newly explored tile
 */
export function findBestTileRotation(
  def: RoomTileDefinition,
  targetX: number,
  targetY: number,
  floor: Floor,
  fromDir: 'north' | 'east' | 'south' | 'west' | undefined,
  existingTiles: RoomTile[]
): 0 | 90 | 180 | 270 {
  const rotations: (0 | 90 | 180 | 270)[] = [0, 90, 180, 270];
  const requiredConnectingDir = fromDir ? getOppositeDirection(fromDir) : null;

  let bestRotation: 0 | 90 | 180 | 270 = 0;
  let bestScore = -999;

  for (const rot of rotations) {
    const candidateDoors = rotateDoors(def.doors, rot);
    let score = 0;

    // Must have door connecting back to entering tile
    if (requiredConnectingDir && !candidateDoors[requiredConnectingDir]) {
      continue; // Invalid rotation
    }
    score += 50;

    // Check adjacent neighbors
    const neighbors: { dir: 'north' | 'east' | 'south' | 'west'; dx: number; dy: number }[] = [
      { dir: 'north', dx: 0, dy: -1 },
      { dir: 'south', dx: 0, dy: 1 },
      { dir: 'east', dx: 1, dy: 0 },
      { dir: 'west', dx: -1, dy: 0 },
    ];

    for (const n of neighbors) {
      const neighborTile = existingTiles.find(
        t => t.x === targetX + n.dx && t.y === targetY + n.dy && t.floor === floor
      );

      if (neighborTile) {
        const opp = getOppositeDirection(n.dir);
        if (candidateDoors[n.dir] && neighborTile.doors[opp]) {
          score += 20; // Good connection!
        } else if (candidateDoors[n.dir] && !neighborTile.doors[opp]) {
          score -= 15; // Door leads directly into neighbor's solid wall
        } else if (!candidateDoors[n.dir] && neighborTile.doors[opp]) {
          score -= 15; // Neighbor's door leads into our solid wall
        }
      } else {
        // Unexplored space: having a door facing open grid is great for exploration
        if (candidateDoors[n.dir]) {
          score += 5;
        }
      }
    }

    if (score > bestScore) {
      bestScore = score;
      bestRotation = rot;
    }
  }

  return bestRotation;
}

interface PathNode {
  x: number;
  y: number;
  firstStep: { dx: number; dy: number; dir: 'north' | 'east' | 'south' | 'west' } | null;
}

/**
 * BFS Pathfinding on connected room tiles on the same floor
 */
export function findStepTowards(
  tiles: RoomTile[],
  startPos: { x: number; y: number; floor: Floor },
  targetPredicate: (tile: RoomTile) => boolean
): { dx: number; dy: number; dir: 'north' | 'east' | 'south' | 'west'; distance: number } | null {
  const floorTiles = tiles.filter(t => t.floor === startPos.floor);
  const startTile = floorTiles.find(t => t.x === startPos.x && t.y === startPos.y);
  if (!startTile) return null;

  // If already at target
  if (targetPredicate(startTile)) {
    return null;
  }

  const queue: { x: number; y: number; dist: number; firstStep: { dx: number; dy: number; dir: 'north' | 'east' | 'south' | 'west' } | null }[] = [
    { x: startPos.x, y: startPos.y, dist: 0, firstStep: null },
  ];
  const visited = new Set<string>();
  visited.add(`${startPos.x},${startPos.y}`);

  const directions: { dir: 'north' | 'east' | 'south' | 'west'; dx: number; dy: number }[] = [
    { dir: 'north', dx: 0, dy: -1 },
    { dir: 'east', dx: 1, dy: 0 },
    { dir: 'south', dx: 0, dy: 1 },
    { dir: 'west', dx: -1, dy: 0 },
  ];

  while (queue.length > 0) {
    const current = queue.shift()!;
    const currentTile = floorTiles.find(t => t.x === current.x && t.y === current.y);
    if (!currentTile) continue;

    for (const d of directions) {
      if (!currentTile.doors[d.dir]) continue; // Solid wall

      const nx = current.x + d.dx;
      const ny = current.y + d.dy;
      const key = `${nx},${ny}`;

      if (visited.has(key)) continue;

      const neighborTile = floorTiles.find(t => t.x === nx && t.y === ny);
      if (!neighborTile) continue; // Not placed yet

      const opp = getOppositeDirection(d.dir);
      if (!neighborTile.doors[opp]) continue; // Door blocked by wall

      const step = current.firstStep || { dx: d.dx, dy: d.dy, dir: d.dir };

      if (targetPredicate(neighborTile)) {
        return { ...step, distance: current.dist + 1 };
      }

      visited.add(key);
      queue.push({ x: nx, y: ny, dist: current.dist + 1, firstStep: step });
    }
  }

  return null;
}

/**
 * Calculate the best next action for an AI bot player
 */
export function computeAIAction(params: {
  activePlayer: Character;
  activePos: { x: number; y: number; floor: Floor };
  currentTile: RoomTile | undefined;
  tiles: RoomTile[];
  players: Character[];
  playerPositions: Record<string, { x: number; y: number; floor: Floor }>;
  hauntActive: boolean;
  hauntData: HauntData | null;
  hauntProgress: HauntProgress;
  moveRemaining: number;
  availableTilesDeck?: RoomTileDefinition[];
  canMoveInDirection: (dir: 'north' | 'east' | 'south' | 'west') => {
    allowed: boolean;
    isExploration?: boolean;
    reason?: string;
  };
}): AIAction {
  const {
    activePlayer,
    activePos,
    currentTile,
    tiles,
    players,
    playerPositions,
    hauntActive,
    hauntProgress,
    moveRemaining,
    availableTilesDeck = [],
    canMoveInDirection,
  } = params;

  if (moveRemaining <= 0) {
    return { type: 'end_turn', reason: 'No movement points remaining' };
  }

  if (!currentTile) {
    return { type: 'end_turn', reason: 'Tile position unknown' };
  }

  const isTraitor = activePlayer.isTraitor;

  // Check if current floor still has unplaced room tiles in the deck
  const hasTilesRemainingForCurrentFloor = availableTilesDeck.some(t => t.allowedFloors.includes(activePos.floor));

  // ==========================================
  // 1. HAUNT ACTIVE - GOAL-ORIENTED BEHAVIOR
  // ==========================================
  if (hauntActive) {
    if (!isTraitor) {
      // ----------------------------------------
      // A. SURVIVOR AI in Haunt 1 (The Blood Moon)
      // ----------------------------------------
      const hasWater = activePlayer.inventory.some(i => i.name.toLowerCase().includes('water'));
      const isBrazierExtinguished = hauntProgress.brazierExtinguished || hauntProgress.brazierDousedCount >= 1;

      // 1. If at Hearth with water or ready to douse:
      if (currentTile.name === 'Hearth') {
        if (!isBrazierExtinguished) {
          return { type: 'douse_brazier' };
        }
      }

      // 2. If brazier is extinguished, ESCAPE is the #1 priority!
      if (isBrazierExtinguished) {
        if (currentTile.name.includes('Front Steps') || currentTile.floor === 'outside') {
          return { type: 'escape' };
        }

        // Pathfind towards Front Steps
        const stepToFrontSteps = findStepTowards(tiles, activePos, t =>
          t.name.includes('Front Steps') || t.floor === 'outside'
        );
        if (stepToFrontSteps) {
          return { type: 'move', dx: stepToFrontSteps.dx, dy: stepToFrontSteps.dy, dir: stepToFrontSteps.dir };
        }

        // If on upper floor, head towards Grand Staircase to get to Ground floor
        if (activePos.floor === 'upper') {
          const stepToStairs = findStepTowards(tiles, activePos, t => t.name.includes('Upper Landing'));
          if (stepToStairs) {
            return { type: 'move', dx: stepToStairs.dx, dy: stepToStairs.dy, dir: stepToStairs.dir };
          }
          if (currentTile.name.includes('Upper Landing')) {
            return {
              type: 'floor_transition',
              destinationFloor: 'ground',
              targetX: 0,
              targetY: 2,
              label: 'descended the Grand Staircase',
            };
          }
        }
      }

      // 3. Brazier NOT extinguished:
      if (!isBrazierExtinguished) {
        // If we don't have water and we are in a water room, fetch it!
        const isWaterRoom = currentTile.name === 'Kitchen' || currentTile.name === 'Creek' || currentTile.name === 'Pond';
        if (!hasWater && isWaterRoom) {
          return { type: 'fetch_water' };
        }

        // If we have water: move directly to Hearth!
        if (hasWater) {
          const stepToHearth = findStepTowards(tiles, activePos, t => t.name === 'Hearth');
          if (stepToHearth) {
            return { type: 'move', dx: stepToHearth.dx, dy: stepToHearth.dy, dir: stepToHearth.dir };
          }
        }

        // If we do NOT have water: move to the nearest known water room
        if (!hasWater) {
          const stepToWater = findStepTowards(tiles, activePos, t =>
            t.name === 'Kitchen' || t.name === 'Creek' || t.name === 'Pond'
          );
          if (stepToWater) {
            return { type: 'move', dx: stepToWater.dx, dy: stepToWater.dy, dir: stepToWater.dir };
          }
        }
      }
    } else {
      // ----------------------------------------
      // B. TRAITOR AI: Hunt Survivors!
      // ----------------------------------------
      const livingSurvivors = players.filter(p => !p.isTraitor && !p.isDead);

      // Check if a survivor is on the same tile
      const survivorInRoom = livingSurvivors.find(s => {
        const sPos = playerPositions[s.id];
        return sPos && sPos.x === activePos.x && sPos.y === activePos.y && sPos.floor === activePos.floor;
      });

      if (survivorInRoom) {
        return { type: 'attack_player', targetPlayerId: survivorInRoom.id };
      }

      // Find nearest living survivor on the same floor
      let nearestStep: { dx: number; dy: number; dir: 'north' | 'east' | 'south' | 'west' } | null = null;
      let minDistance = 999;

      for (const s of livingSurvivors) {
        const sPos = playerPositions[s.id];
        if (!sPos || sPos.floor !== activePos.floor) continue;

        const step = findStepTowards(tiles, activePos, t => t.x === sPos.x && t.y === sPos.y);
        if (step && step.distance < minDistance) {
          minDistance = step.distance;
          nearestStep = step;
        }
      }

      if (nearestStep) {
        return { type: 'move', dx: nearestStep.dx, dy: nearestStep.dy, dir: nearestStep.dir };
      }
    }
  }

  // ==========================================
  // 2. EXPLORATION PHASE (PRE-HAUNT OR SEARCHING)
  // ==========================================

  // Step A: If the current floor still has unplaced tiles, check if the current tile has an unexplored doorway right here!
  const cardinalDirections: ('north' | 'east' | 'south' | 'west')[] = ['north', 'east', 'south', 'west'];

  if (hasTilesRemainingForCurrentFloor) {
    for (const dir of cardinalDirections) {
      const check = canMoveInDirection(dir);
      if (check.allowed && check.isExploration) {
        const deltaMap = {
          north: { dx: 0, dy: -1 },
          south: { dx: 0, dy: 1 },
          east: { dx: 1, dy: 0 },
          west: { dx: -1, dy: 0 },
        };
        return { type: 'move', dx: deltaMap[dir].dx, dy: deltaMap[dir].dy, dir };
      }
    }

    // Step B: Find path to the nearest connected tile on this floor that has an unexplored doorway
    const stepToUnexplored = findStepTowards(tiles, activePos, t => {
      for (const d of cardinalDirections) {
        if (!t.doors[d]) continue;
        const deltaMap = {
          north: { dx: 0, dy: -1 },
          south: { dx: 0, dy: 1 },
          east: { dx: 1, dy: 0 },
          west: { dx: -1, dy: 0 },
        };
        const neighbor = tiles.find(
          other => other.x === t.x + deltaMap[d].dx && other.y === t.y + deltaMap[d].dy && other.floor === t.floor
        );
        if (!neighbor) return true; // Unexplored doorway found!
      }
      return false;
    });

    if (stepToUnexplored) {
      return { type: 'move', dx: stepToUnexplored.dx, dy: stepToUnexplored.dy, dir: stepToUnexplored.dir };
    }
  }

  // Step C: If this floor's stack is exhausted OR no unexplored doors remain on this floor:
  // Check transitions to OTHER floors that still have unexplored room tiles available!
  const floorsWithTiles = ['ground', 'upper', 'outside', 'basement'].filter(f =>
    availableTilesDeck.some(t => t.allowedFloors.includes(f as Floor))
  );

  // Transition: Ground <-> Upper via Grand Staircase & Upper Landing
  if (activePos.floor === 'ground') {
    const shouldGoUpper = floorsWithTiles.includes('upper');
    const shouldGoOutside = floorsWithTiles.includes('outside');

    if (shouldGoUpper) {
      if (currentTile.name === 'Grand Staircase') {
        return {
          type: 'floor_transition',
          destinationFloor: 'upper',
          targetX: 0,
          targetY: 0,
          label: 'ascended the Grand Staircase to the Upper Landing',
        };
      }
      const stepToStairs = findStepTowards(tiles, activePos, t => t.name === 'Grand Staircase');
      if (stepToStairs) {
        return { type: 'move', dx: stepToStairs.dx, dy: stepToStairs.dy, dir: stepToStairs.dir };
      }
    }

    if (shouldGoOutside) {
      if (currentTile.name === 'Entrance Hall') {
        return {
          type: 'floor_transition',
          destinationFloor: 'outside',
          targetX: 0,
          targetY: 0,
          label: 'stepped out the front doors onto the Front Steps & Lawn',
        };
      }
      const stepToEntrance = findStepTowards(tiles, activePos, t => t.name === 'Entrance Hall');
      if (stepToEntrance) {
        return { type: 'move', dx: stepToEntrance.dx, dy: stepToEntrance.dy, dir: stepToEntrance.dir };
      }
    }

    // Default transition if current floor is exhausted: try Grand Staircase anyway
    if (!hasTilesRemainingForCurrentFloor) {
      if (currentTile.name === 'Grand Staircase') {
        return {
          type: 'floor_transition',
          destinationFloor: 'upper',
          targetX: 0,
          targetY: 0,
          label: 'ascended to the Upper Landing seeking unplaced rooms',
        };
      }
      const stepToStairs = findStepTowards(tiles, activePos, t => t.name === 'Grand Staircase');
      if (stepToStairs) {
        return { type: 'move', dx: stepToStairs.dx, dy: stepToStairs.dy, dir: stepToStairs.dir };
      }
    }
  } else if (activePos.floor === 'upper') {
    const shouldGoGround = floorsWithTiles.includes('ground') || floorsWithTiles.includes('outside');
    if (shouldGoGround || !hasTilesRemainingForCurrentFloor) {
      if (currentTile.name === 'Upper Landing') {
        return {
          type: 'floor_transition',
          destinationFloor: 'ground',
          targetX: 0,
          targetY: -2,
          label: 'descended the stairs to the Grand Staircase',
        };
      }
      const stepToLanding = findStepTowards(tiles, activePos, t => t.name === 'Upper Landing');
      if (stepToLanding) {
        return { type: 'move', dx: stepToLanding.dx, dy: stepToLanding.dy, dir: stepToLanding.dir };
      }
    }
  } else if (activePos.floor === 'outside') {
    const shouldGoInside = floorsWithTiles.includes('ground') || floorsWithTiles.includes('upper');
    if (shouldGoInside || !hasTilesRemainingForCurrentFloor) {
      if (currentTile.name.includes('Front Steps')) {
        return {
          type: 'floor_transition',
          destinationFloor: 'ground',
          targetX: 0,
          targetY: 0,
          label: 'returned inside to the Entrance Hall',
        };
      }
      const stepToFront = findStepTowards(tiles, activePos, t => t.name.includes('Front Steps'));
      if (stepToFront) {
        return { type: 'move', dx: stepToFront.dx, dy: stepToFront.dy, dir: stepToFront.dir };
      }
    }
  }

  // Step D: If doorways remain on this floor and stack is empty, explore them anyway (reveals False Door dead ends!)
  for (const dir of cardinalDirections) {
    const check = canMoveInDirection(dir);
    if (check.allowed && check.isExploration) {
      const deltaMap = {
        north: { dx: 0, dy: -1 },
        south: { dx: 0, dy: 1 },
        east: { dx: 1, dy: 0 },
        west: { dx: -1, dy: 0 },
      };
      return { type: 'move', dx: deltaMap[dir].dx, dy: deltaMap[dir].dy, dir };
    }
  }

  // Step E: Try any valid move to an adjacent existing room to patrol or inspect
  for (const dir of cardinalDirections) {
    const check = canMoveInDirection(dir);
    if (check.allowed && !check.isExploration) {
      const deltaMap = {
        north: { dx: 0, dy: -1 },
        south: { dx: 0, dy: 1 },
        east: { dx: 1, dy: 0 },
        west: { dx: -1, dy: 0 },
      };
      return { type: 'move', dx: deltaMap[dir].dx, dy: deltaMap[dir].dy, dir };
    }
  }

  // No moves possible
  return { type: 'end_turn', reason: 'No further valid moves or objectives reachable' };
}
