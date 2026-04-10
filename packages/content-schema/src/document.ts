import { z } from 'zod';

export const DocumentTypeSchema = z.enum([
  'letter',
  'invoice',
  'ledger',
  'photograph',
  'telegram',
  'certificate',
  'memorandum',
  'report',
]);

export type DocumentType = z.infer<typeof DocumentTypeSchema>;

export const DocumentSchema = z.object({
  id: z.string().min(1),
  type: DocumentTypeSchema,
  title: z.string().min(1),
  /** Plain-text body of the document as displayed to the player. */
  body: z.string(),
});

export type Document = z.infer<typeof DocumentSchema>;
