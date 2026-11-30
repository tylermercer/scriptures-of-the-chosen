import { describe, it, expect } from 'vitest';
import summarizeReferences from '@utils/summarizeReferences';

describe('summarizeReferences', () => {
  it('counts the references and names the first two', () => {
    expect(summarizeReferences(['John 3:16', 'Psalm 23', 'Isaiah 53:5'])).toBe('3 references including John 3:16 and Psalm 23');
  });

  it('names both when there are exactly two', () => {
    expect(summarizeReferences(['John 3:16', 'Psalm 23'])).toBe('John 3:16 and Psalm 23');
  });

  it('names the only one', () => {
    expect(summarizeReferences(['John 3:16'])).toBe('John 3:16');
  });

  it('says so when there are none', () => {
    expect(summarizeReferences([])).toBe('No scriptures found yet');
  });

  it('skips repeats when picking the passages to name', () => {
    expect(summarizeReferences(['John 3:16', 'John 3:16', 'Psalm 23'])).toBe('3 references including John 3:16 and Psalm 23');
    expect(summarizeReferences(['John 3:16', 'John 3:16'])).toBe('2 references including John 3:16');
  });
});
