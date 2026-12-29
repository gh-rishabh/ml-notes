import { describe, expect, it } from 'vitest';
import { KINGDOM_STORY, PRONOUN_SENTENCES, memoryAfter, recentOnly } from '../src/lib/lstm-story';

describe('the kingdom story', () => {
  it('keeps the setting and the last hero to the end, and forgets the heroes who died', () => {
    expect(memoryAfter(KINGDOM_STORY, KINGDOM_STORY.length)).toEqual([
      '1,000 years ago',
      'Pratapgarh',
      'hero: Super Junior',
      'revenge taken',
    ]);
  });

  it('forgets Vikram at the step where he dies', () => {
    expect(memoryAfter(KINGDOM_STORY, 3)).toContain('hero: Vikram');
    expect(memoryAfter(KINGDOM_STORY, 4)).not.toContain('hero: Vikram');
  });

  it('pictures a plain RNN keeping only the two most recent things, losing the setting', () => {
    const recent = recentOnly(KINGDOM_STORY, KINGDOM_STORY.length);
    expect(recent).toEqual(['hero: Super Junior', 'revenge taken']);
    expect(recent).not.toContain('Pratapgarh');
  });

  it('only removes things that are in the memory', () => {
    KINGDOM_STORY.forEach((step, index) =>
      (step.removes ?? []).forEach((item) =>
        expect(memoryAfter(KINGDOM_STORY, index)).toContain(item),
      ),
    );
  });
});

describe('he or she', () => {
  it('swaps Ankita and girl for Nitish and boy', () => {
    expect(memoryAfter(PRONOUN_SENTENCES, 2)).toEqual(['Ankita', 'girl']);
    expect(memoryAfter(PRONOUN_SENTENCES, 4)).toEqual(['Nitish', 'boy']);
  });
});
