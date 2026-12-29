import { existsSync, globSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import topicTree from '../src/data/topic-tree.json';
import versionHistory from '../src/data/version-history.json';

const topicPaths = topicTree.subjects.flatMap((s) => s.topics.map((t) => `${s.id}/${t.id}`));
const topicIds = topicPaths.map((path) => path.split('/')[1]);

describe('site data', () => {
  it('puts every note in a folder that is in the topic tree', () => {
    const notes = globSync('src/content/notes/**/*.mdx');
    expect(notes.length).toBeGreaterThan(0);
    for (const note of notes) {
      const folder = note.replaceAll('\\', '/').split('/').slice(3, 5).join('/');
      expect(topicPaths, note).toContain(folder);
    }
  });

  it('uses each topic id once', () => {
    expect(new Set(topicIds).size).toBe(topicIds.length);
  });

  it('gives every subject its own colour', () => {
    const colours = topicTree.subjects.map((subject) => subject.colour);
    for (const colour of colours) expect(colour).toMatch(/^#[0-9a-f]{6}$/);
    expect(new Set(colours).size).toBe(colours.length);
  });

  it('features a topic that has a note', () => {
    const path = topicPaths.find((p) => p.endsWith(`/${topicTree.featuredTopicId}`));
    expect(existsSync(`src/content/notes/${path}`)).toBe(true);
  });

  it('lists versions of each topic newest first, with no number used twice', () => {
    for (const id of new Set(versionHistory.map((v) => v.topicId))) {
      const numbers = versionHistory.filter((v) => v.topicId === id).map((v) => v.version);
      expect([...new Set(numbers)].sort((a, b) => b - a)).toEqual(numbers);
      if (id !== 'website') expect(topicIds).toContain(id);
    }
  });
});
