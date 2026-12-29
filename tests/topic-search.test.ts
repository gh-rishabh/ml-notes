import { describe, expect, it } from 'vitest';
import { describeResult, matchesSearch, toSearchText } from '../src/lib/topic-search';

const text = toSearchText(['Forward propagation', 'How a network makes a guess']);

describe('topic search', () => {
  it('ignores capitals and the order of words', () => {
    expect(matchesSearch(text, 'FORWARD')).toBe(true);
    expect(matchesSearch(text, 'guess network')).toBe(true);
  });

  it('needs every word to match', () => {
    expect(matchesSearch(text, 'forward tree')).toBe(false);
  });

  it('shows everything for an empty search', () => {
    expect(matchesSearch(text, '')).toBe(true);
    expect(matchesSearch(text, '  ')).toBe(true);
  });

  it('says how many topics were found', () => {
    expect(describeResult(' ', 41)).toBe('');
    expect(describeResult('x', 0)).toBe('Nothing found. Try a shorter word.');
    expect(describeResult('loss', 1)).toBe('1 topic found');
    expect(describeResult('loss', 6)).toBe('6 topics found');
  });
});
