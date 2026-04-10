import { z } from 'zod';

/**
 * Condition that must be satisfied for a puzzle to unlock.
 * ALL requiredEvidenceIds must be present in the player's linked-evidence set.
 */
export const UnlockConditionSchema = z.object({
  requiredEvidenceIds: z.array(z.string().min(1)).min(1),
});

export type UnlockCondition = z.infer<typeof UnlockConditionSchema>;

/** A puzzle definition as stored in content JSON. Contains no runtime state. */
export const PuzzleSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  unlockCondition: UnlockConditionSchema,
});

export type Puzzle = z.infer<typeof PuzzleSchema>;
