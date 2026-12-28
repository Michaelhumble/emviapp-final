import { describe, expect, it } from 'vitest';
import { selectDraftBatch } from './sampleBatch';

const candidates = [
  { source_type: 'job', dedupe_key: 'job-1' },
  ...Array.from({ length: 7 }, (_, i) => ({ source_type: 'evergreen', dedupe_key: `sample-${i}` })),
];

describe('safe sample batches', () => {
  it('limits an on-demand sample batch to three drafts', () => {
    expect(selectDraftBatch(candidates, [], true, 40)).toHaveLength(3);
  });
  it('never promotes a job in sample mode', () => {
    expect(selectDraftBatch(candidates, [], true, 40).every(op => op.source_type === 'evergreen')).toBe(true);
  });
  it('skips existing samples before selecting the next batch', () => {
    expect(selectDraftBatch(candidates, ['sample-0', 'sample-1', 'sample-2'], true, 40).map(op => op.dedupe_key))
      .toEqual(['sample-3', 'sample-4', 'sample-5']);
  });
  it('respects the remaining daily allowance', () => {
    expect(selectDraftBatch(candidates, [], true, 1)).toHaveLength(1);
    expect(selectDraftBatch(candidates, [], true, 0)).toEqual([]);
  });
  it('does not create duplicates within a batch', () => {
    expect(selectDraftBatch([candidates[1], candidates[1]], [], true, 40)).toHaveLength(1);
  });
  it('preserves the full generator mode', () => {
    expect(selectDraftBatch(candidates, [], false, 40)).toEqual(candidates);
  });
});