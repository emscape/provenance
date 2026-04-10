import { describe, it, expect } from 'vitest';
import { DocumentSchema, EvidenceSchema, UnlockConditionSchema, PuzzleSchema, CaseSchema } from '../index.ts';

describe('DocumentSchema', () => {
  it('parses a valid document', () => {
    const result = DocumentSchema.safeParse({
      id: 'doc_001',
      type: 'letter',
      title: 'A letter from Foyle',
      body: 'Dear Sir, I write to you concerning the ledger...',
    });
    expect(result.success).toBe(true);
  });

  it('rejects a document with an empty id', () => {
    const result = DocumentSchema.safeParse({
      id: '',
      type: 'letter',
      title: 'A letter',
      body: '',
    });
    expect(result.success).toBe(false);
  });

  it('rejects a document with an unknown type', () => {
    const result = DocumentSchema.safeParse({
      id: 'doc_002',
      type: 'unknown_type',
      title: 'Odd document',
      body: '',
    });
    expect(result.success).toBe(false);
  });
});

describe('EvidenceSchema', () => {
  it('parses valid evidence', () => {
    const result = EvidenceSchema.safeParse({
      id: 'ev_001',
      documentId: 'doc_001',
      label: 'Suspicious date discrepancy',
    });
    expect(result.success).toBe(true);
  });

  it('rejects evidence with empty documentId', () => {
    const result = EvidenceSchema.safeParse({
      id: 'ev_001',
      documentId: '',
      label: 'Label',
    });
    expect(result.success).toBe(false);
  });
});

describe('UnlockConditionSchema', () => {
  it('parses a valid unlock condition', () => {
    const result = UnlockConditionSchema.safeParse({
      requiredEvidenceIds: ['ev_001', 'ev_002'],
    });
    expect(result.success).toBe(true);
  });

  it('rejects an unlock condition with an empty requiredEvidenceIds array', () => {
    const result = UnlockConditionSchema.safeParse({
      requiredEvidenceIds: [],
    });
    expect(result.success).toBe(false);
  });
});

describe('PuzzleSchema', () => {
  it('parses a valid puzzle', () => {
    const result = PuzzleSchema.safeParse({
      id: 'puzzle_001',
      title: 'Reconcile the ledger',
      unlockCondition: { requiredEvidenceIds: ['ev_001'] },
    });
    expect(result.success).toBe(true);
  });

  it('rejects a puzzle with no title', () => {
    const result = PuzzleSchema.safeParse({
      id: 'puzzle_001',
      title: '',
      unlockCondition: { requiredEvidenceIds: ['ev_001'] },
    });
    expect(result.success).toBe(false);
  });
});

describe('CaseSchema', () => {
  const validCase = {
    id: 'case_001',
    title: 'The Missing Ledger',
    documents: [
      { id: 'doc_001', type: 'ledger', title: 'Ledger page 3', body: 'Entry 47...' },
    ],
    evidence: [
      { id: 'ev_001', documentId: 'doc_001', label: 'Altered entry on line 7' },
    ],
    puzzles: [
      { id: 'puzzle_001', title: 'Find the discrepancy', unlockCondition: { requiredEvidenceIds: ['ev_001'] } },
    ],
  };

  it('parses a valid case', () => {
    const result = CaseSchema.safeParse(validCase);
    expect(result.success).toBe(true);
  });

  it('applies default version when omitted', () => {
    const result = CaseSchema.safeParse(validCase);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.version).toBe('1.0.0');
    }
  });

  it('rejects a case with no documents', () => {
    const result = CaseSchema.safeParse({ ...validCase, documents: [] });
    expect(result.success).toBe(false);
  });

  it('rejects a case with empty id', () => {
    const result = CaseSchema.safeParse({ ...validCase, id: '' });
    expect(result.success).toBe(false);
  });
});
