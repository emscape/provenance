import type { Document } from './document.ts';
import type { Evidence, EvidenceLink } from './evidence.ts';
import type { Puzzle, PuzzleState } from './puzzle.ts';

/**
 * Full runtime state of an active case investigation.
 * Combines the static case definition (from content JSON) with
 * the player's in-progress state (evidence links, puzzle statuses).
 */
export interface CaseState {
  readonly id: string;
  readonly title: string;
  readonly documents: readonly Document[];
  readonly evidence: readonly Evidence[];
  /** Player-created links between evidence items. Starts empty. */
  readonly evidenceLinks: readonly EvidenceLink[];
  /** Static puzzle definitions from the case file. */
  readonly puzzles: readonly Puzzle[];
  /** Runtime status per puzzle, keyed by puzzleId. */
  readonly puzzleStates: ReadonlyMap<string, PuzzleState>;
}
