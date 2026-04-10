export type { UnlockCondition, Puzzle } from '@provenance/content-schema';

/** Runtime progress state of a single puzzle. Not stored in content JSON. */
export type PuzzleStatus = 'locked' | 'unlocked' | 'solved';

export interface PuzzleState {
  readonly puzzleId: string;
  readonly status: PuzzleStatus;
}
