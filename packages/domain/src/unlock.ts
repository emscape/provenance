import type { UnlockCondition } from './types/index.ts';

/**
 * Evaluates whether an unlock condition is satisfied.
 *
 * A condition is satisfied when every evidence ID it requires
 * is present in the player's current linked-evidence set.
 */
export function evaluateUnlock(
  condition: UnlockCondition,
  linkedEvidenceIds: ReadonlySet<string>,
): boolean {
  return condition.requiredEvidenceIds.every(id => linkedEvidenceIds.has(id));
}
