import { z } from 'zod';

/** A piece of evidence extracted from a document. */
export const EvidenceSchema = z.object({
  id: z.string().min(1),
  /** The document this evidence is drawn from. */
  documentId: z.string().min(1),
  /** Short label shown on the evidence board. */
  label: z.string().min(1),
});

export type Evidence = z.infer<typeof EvidenceSchema>;
