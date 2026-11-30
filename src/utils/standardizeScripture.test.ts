import { describe, it, expect } from 'vitest';
import standardizeScripture from '@utils/standardizeScripture';

describe('standardizeScripture', () => {
  it.each([
    ['John 3:16', 'John 3:16'],
    ['John 3:16-18', 'John 3:16-18'],
    ['1 John 3:16', '1 John 3:16'],
    ['Isaiah 52:13-53:12', 'Isaiah 52:13-53:12'],
    ['Song of Solomon 2:1', 'Song of Solomon 2:1'],
  ])('leaves %s alone', (input, expected) => {
    expect(standardizeScripture(input)).toBe(expected);
  });

  it('keeps every part of a compound reference', () => {
    expect(standardizeScripture('Exodus 13:21, 14:21-22, 16:4, 16:13')).toBe('Exodus 13:21, 14:21-22, 16:4, 16:13');
    expect(standardizeScripture('Matthew 5:43-45; 6:25-26')).toBe('Matthew 5:43-45; 6:25-26');
  });

  it('makes book names canonical', () => {
    expect(standardizeScripture('Gen 1:1')).toBe('Genesis 1:1');
    expect(standardizeScripture('john 3:16')).toBe('John 3:16');
  });

  it('normalizes dashes and spacing', () => {
    expect(standardizeScripture('  John  3 : 16 – 18 ')).toBe('John 3:16-18');
    expect(standardizeScripture('Exodus 13:21,14:21—22')).toBe('Exodus 13:21, 14:21-22');
  });

  it('calls one psalm "Psalm" and several "Psalms"', () => {
    expect(standardizeScripture('Psalm 51:7')).toBe('Psalm 51:7');
    expect(standardizeScripture('Psalms 23')).toBe('Psalm 23');
    expect(standardizeScripture('Ps. 23:1-3')).toBe('Psalm 23:1-3');
    expect(standardizeScripture('Psalm 113-118')).toBe('Psalms 113-118');
    expect(standardizeScripture('Psalm 22:1; 69:21')).toBe('Psalms 22:1; 69:21');
  });

  it('returns unrecognized text trimmed but unchanged', () => {
    expect(standardizeScripture(' Not a reference ')).toBe('Not a reference');
    expect(standardizeScripture('Hezekiah 3:16')).toBe('Hezekiah 3:16');
  });
});
