import { describe, it, expect } from 'vitest';
import { evaluateUnlock } from '../unlock.ts';
import type { UnlockCondition } from '../types/index.ts';

describe('evaluateUnlock', () => {
  it('returns true when all required evidence IDs are linked', () => {
    const condition: UnlockCondition = {
      requiredEvidenceIds: ['ev_001', 'ev_002'],
    };
    expect(evaluateUnlock(condition, new Set(['ev_001', 'ev_002']))).toBe(true);
  });

  it('returns false when some required evidence IDs are missing', () => {
    const condition: UnlockCondition = {
      requiredEvidenceIds: ['ev_001', 'ev_002'],
    };
    expect(evaluateUnlock(condition, new Set(['ev_001']))).toBe(false);
  });

  it('returns false when no evidence has been linked', () => {
    const condition: UnlockCondition = {
      requiredEvidenceIds: ['ev_001'],
    };
    expect(evaluateUnlock(condition, new Set())).toBe(false);
  });

  it('returns true when required evidence is present alongside extra evidence', () => {
    const condition: UnlockCondition = {
      requiredEvidenceIds: ['ev_001'],
    };
    expect(evaluateUnlock(condition, new Set(['ev_001', 'ev_999']))).toBe(true);
  });

  it('returns true for a single required evidence ID that is linked', () => {
    const condition: UnlockCondition = {
      requiredEvidenceIds: ['ev_abc'],
    };
    expect(evaluateUnlock(condition, new Set(['ev_abc']))).toBe(true);
  });
});
