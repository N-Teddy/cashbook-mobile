/** Farthest a sheet follows a pull past its top, however long the drag. */
export const REACH = 90;

/** Rubber band: half the finger's distance at first, less and less as it nears REACH. */
export function rubber(distance: number) {
  'worklet';
  return REACH * (1 - 1 / ((distance * 0.5) / REACH + 1));
}
