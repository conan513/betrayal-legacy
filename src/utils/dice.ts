export interface DiceRollResult {
  diceCount: number;
  individualDice: number[]; // Each is 0, 1, or 2
  total: number;
  traitName?: string;
  target?: number;
  isSuccess?: boolean;
}

export function rollBetrayalDie(): number {
  // Standard Betrayal die: 6 faces with [0, 0, 1, 1, 2, 2]
  const faces = [0, 0, 1, 1, 2, 2];
  return faces[Math.floor(Math.random() * faces.length)];
}

export function rollBetrayalDice(count: number, traitName?: string, target?: number): DiceRollResult {
  const individualDice: number[] = [];
  let total = 0;
  for (let i = 0; i < Math.max(1, count); i++) {
    const val = rollBetrayalDie();
    individualDice.push(val);
    total += val;
  }
  return {
    diceCount: count,
    individualDice,
    total,
    traitName,
    target,
    isSuccess: target !== undefined ? total >= target : undefined,
  };
}
