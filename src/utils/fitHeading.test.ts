import { describe, it, expect } from 'vitest';
import fitHeading, { longestWordWidth } from '@utils/fitHeading';

describe('longestWordWidth', () => {
  it('measures the widest word, ignoring case', () => {
    // Matches what Chromium renders for "DEUTERONOMY" (430px at 55px)
    expect(longestWordWidth('Deuteronomy')).toBeCloseTo(7.8, 2);
    expect(longestWordWidth('1 Corinthians')).toBeCloseTo(longestWordWidth('CORINTHIANS'), 5);
    expect(longestWordWidth('Indescribable Compassion')).toBeCloseTo(longestWordWidth('Indescribable'), 5);
  });

  it('overestimates characters it has no width for', () => {
    expect(longestWordWidth('É')).toBeGreaterThan(longestWordWidth('E'));
  });

  it('is zero for empty text', () => {
    expect(longestWordWidth('')).toBe(0);
  });
});

describe('fitHeading', () => {
  it('sets --longest-word', () => {
    expect(fitHeading('John')).toEqual({ '--longest-word': longestWordWidth('John').toFixed(2) });
  });
});
