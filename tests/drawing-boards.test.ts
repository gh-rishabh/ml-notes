import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import boards from '../src/data/drawing-boards.json';
import topicTree from '../src/data/topic-tree.json';

interface TopicData {
  id: string;
  isBoard?: boolean;
}

const countCalls = (code: string, name: string) =>
  code.match(new RegExp(`^ {2}${name}\\(`, 'gm'))?.length ?? 0;

describe('drawing boards', () => {
  const boardIds = boards.map((board) => board.id);

  it('has details for each board in the topic tree', () => {
    const systemDesign = topicTree.subjects.find((subject) => subject.id === 'system-design')!;
    const topics = systemDesign.topics as TopicData[];
    expect(topics.filter((topic) => topic.isBoard).map((topic) => topic.id)).toEqual(boardIds);
  });

  it('has one lesson file for each board', () => {
    const lessonIds = readdirSync('src/drawing-boards').map((file) => file.replace('.ts', ''));
    expect(lessonIds.sort()).toEqual([...boardIds].sort());
  });

  it.each(boards)('$id has a picture and the right numbers', (board) => {
    const lesson = readFileSync(`src/drawing-boards/${board.id}.ts`, 'utf8');
    expect(existsSync(`public/board-pictures/${board.id}.webp`)).toBe(true);
    expect(countCalls(lesson, 'chapter')).toBe(board.chapterCount);
    expect(countCalls(lesson, 'quiz')).toBe(board.questionCount);
    expect(board.startNote).toContain(`${board.questionCount} questions`);
    expect(lesson.replaceAll(/\s+/g, ' ')).toContain(`chapter('${board.firstChapterTitle}'`);
  });
});
