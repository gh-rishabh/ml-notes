import boardData from '@/data/drawing-boards.json';
import { sitePath } from '@/lib/site-path';
import { getTopicName } from '@/lib/topic-tree';

export interface DrawingBoardInfo {
  /** Also the topic id, the lesson file name and the picture name. */
  id: string;
  heading: string;
  startHeading: string;
  startNote: string;
  firstChapterTitle: string;
  summary: string;
  chapterCount: number;
  questionCount: number;
  /** The video that gave the idea for this board. */
  inspiredBy?: { title: string; url: string };
}

export const drawingBoards = (boardData as DrawingBoardInfo[]).map((board) => ({
  ...board,
  name: getTopicName(board.id),
  url: sitePath(`system-design/${board.id}/`),
  pictureUrl: sitePath(`board-pictures/${board.id}.webp`),
}));
