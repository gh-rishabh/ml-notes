import { describe, expect, it } from 'vitest';
import { getJumpOrder } from '../src/lib/drawing-board/jump-order';

/** A small board where three actions move the same camera: 0 to 10, 10 to 1300, 1300 to 0. */
function createCameraBoard() {
  const board = { camera: 0 };
  const moves = [
    { start: 1, from: 0, to: 10 },
    { start: 5, from: 10, to: 1300 },
    { start: 9, from: 1300, to: 0 },
  ];
  const actions = moves.map(({ start, from, to }) => ({
    start,
    draw: (progress: number) => {
      board.camera = from + (to - from) * progress;
    },
  }));
  return { board, actions };
}

describe('jump to another moment', () => {
  it.each([
    { time: 0, camera: 0 },
    { time: 3, camera: 10 },
    { time: 7, camera: 1300 },
    { time: 11, camera: 0 },
  ])('puts the camera at $camera at $time seconds', ({ time, camera }) => {
    const { board, actions } = createCameraBoard();
    for (const action of getJumpOrder(actions, time)) {
      action.draw(Math.min(1, Math.max(0, time - action.start)));
    }
    expect(board.camera).toBe(camera);
  });
});
