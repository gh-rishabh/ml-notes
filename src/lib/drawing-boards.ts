import boardData from '@/data/drawing-boards.json';
import { sitePath } from '@/lib/site-path';
import { getTopicName } from '@/lib/topic-tree';

interface DrawingBoardData {
  /** Also the topic id, the lesson file name and the picture name. */
  id: string;
  heading: string;
  startHeading: string;
  startNote: string;
  firstChapterTitle: string;
  summary: string;
  /** Says what the finished picture shows, for people who cannot see it. */
  pictureDescription: string;
  chapterCount: number;
  questionCount: number;
  /** The video that gave the idea for this board. */
  inspiredBy?: { title: string; url: string };
}

export const drawingBoards = (boardData as DrawingBoardData[]).map((board) => ({
  ...board,
  name: getTopicName(board.id),
  url: sitePath(`system-design/${board.id}/`),
  pictureUrl: sitePath(`board-pictures/${board.id}.webp`),
}));

export type DrawingBoardInfo = (typeof drawingBoards)[number];
