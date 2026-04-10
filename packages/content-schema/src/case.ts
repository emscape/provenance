import { z } from 'zod';
import { DocumentSchema } from './document.ts';
import { EvidenceSchema } from './evidence.ts';
import { PuzzleSchema } from './puzzle.ts';

/** A full case definition as stored on disk. Contains no runtime state. */
export const CaseSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  /** Semantic version of the schema this case was authored against. */
  version: z.string().default('1.0.0'),
  documents: z.array(DocumentSchema).min(1),
  /** Evidence items pre-defined for this case. Players link these together. */
  evidence: z.array(EvidenceSchema),
  puzzles: z.array(PuzzleSchema),
});

export type Case = z.infer<typeof CaseSchema>;
