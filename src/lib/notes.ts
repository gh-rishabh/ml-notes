import { getCollection, type CollectionEntry } from 'astro:content';
import { subjects } from '@/lib/topic-tree';
import { sitePath } from '@/lib/site-path';

export interface NotePart {
  entry: CollectionEntry<'notes'>;
  subjectId: string;
  topicId: string;
  partNumber: number;
  /** Page address after /notes/, such as deep-learning/perceptron/make-a-prediction */
  slug: string;
  url: string;
}

/**
 * The file path holds the facts about a note part:
 * notes/<subject-id>/<topic-id>/<part number>-<page name>.mdx
 */
export function parseNoteId(id: string) {
  const match = id.match(/^([^/]+)\/([^/]+)\/(\d+)-([^/]+)$/);
  if (!match) {
    throw new Error(`Note "${id}" must be at <subject-id>/<topic-id>/<01>-<page-name>.mdx`);
  }
  const [, subjectId, topicId, number, pageName] = match as unknown as string[];
  return {
    subjectId: subjectId!,
    topicId: topicId!,
    partNumber: Number(number),
    slug: `${subjectId}/${topicId}/${pageName}`,
  };
}

/** Every note part, in reading order. */
export async function getAllNoteParts(): Promise<NotePart[]> {
  const entries = await getCollection('notes');
  return entries
    .sort((a, b) => a.id.localeCompare(b.id))
    .map((entry) => {
      const facts = parseNoteId(entry.id);
      return { entry, ...facts, url: sitePath(`notes/${facts.slug}/`) };
    });
}

/** Maps each written topic to the address of its first part. Other topics are not in the map. */
export async function getFirstPartUrls(): Promise<Map<string, string>> {
  const urls = new Map<string, string>();
  for (const part of await getAllNoteParts()) {
    if (!urls.has(part.topicId)) urls.set(part.topicId, part.url);
  }
  for (const subject of subjects) {
    for (const topic of subject.topics) {
      if (topic.isBoard) urls.set(topic.id, sitePath(`${subject.id}/${topic.id}/`));
    }
  }
  return urls;
}
