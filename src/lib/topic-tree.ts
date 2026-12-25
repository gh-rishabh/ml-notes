import topicTree from '@/data/topic-tree.json';
import type { SpriteName } from '@/lib/pixel-sprites';

export interface Topic {
  id: string;
  name: string;
  isNext?: boolean;
  /** A drawing board at /system-design/<topic-id>/ instead of a written note. */
  isBoard?: boolean;
}

export interface Subject {
  id: string;
  name: string;
  sprite: SpriteName;
  topics: Topic[];
}

export const subjects = topicTree.subjects as Subject[];

const allTopics = subjects.flatMap((subject) =>
  subject.topics.map((topic) => ({ ...topic, subjectId: subject.id })),
);

export const featuredTopic = allTopics.find((topic) => topic.id === topicTree.featuredTopicId)!;
export const nextTopic = allTopics.find((topic) => topic.isNext);

export function getTopicName(topicId: string): string {
  if (topicId === 'website') return 'Website';
  return allTopics.find((topic) => topic.id === topicId)?.name ?? topicId;
}

/** The name inside a sentence. Names with capitals after the first letter, such as SVM and AdaBoost, keep them. */
export function toSentenceName(name: string): string {
  return name.replace(/\w+/g, (word) => (/[A-Z]/.test(word.slice(1)) ? word : word.toLowerCase()));
}
