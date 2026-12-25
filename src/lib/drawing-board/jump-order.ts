/**
 * The order in which to redraw actions after a jump to another moment.
 *
 * Several actions can set the same thing, such as the camera, and the last one drawn wins.
 * So later actions are undone first, from the end backwards. Then the earlier ones are drawn
 * in order. The board then looks the same as when it plays normally to that moment.
 */
export function getJumpOrder<Action extends { start: number }>(
  actions: Action[],
  time: number,
): Action[] {
  const laterActions = actions.filter((action) => action.start > time);
  const earlierActions = actions.filter((action) => action.start <= time);
  return [...laterActions.reverse(), ...earlierActions];
}
