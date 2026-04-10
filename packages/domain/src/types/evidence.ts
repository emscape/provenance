export type { Evidence } from '@provenance/content-schema';

/**
 * A player-created connection between two evidence items.
 * Runtime-only — not persisted in content JSON.
 */
export interface EvidenceLink {
  readonly id: string;
  readonly fromEvidenceId: string;
  readonly toEvidenceId: string;
}
