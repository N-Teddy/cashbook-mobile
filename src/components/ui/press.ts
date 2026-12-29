/** A held control sinks a little (design `button:active`); a fade would clip rings and shadows on Android. */
export const sink = (pressed: boolean, to = 0.97) => ({
  transform: [{ scale: pressed ? to : 1 }],
});

/** A held control with no surface of its own (a text link, a bare icon) dims: there is nothing to sink. */
export const fade = (pressed: boolean) => ({ opacity: pressed ? 0.6 : 1 });

const TINT = '#84ac8830';

/** Further than any card, sheet or page pads its rows (16, 22 and 27). */
const REACH = 28;

/**
 * A held row: a tint across the whole width of what holds it. A card cuts it to its own border and
 * corners (Panel clips); in a sheet or on a page it runs from edge to edge. Drawn with square side
 * shadows, not margins, so the row keeps its place: its thread and its divider do not move.
 */
export const rowTint = (pressed: boolean) =>
  pressed
    ? {
        backgroundColor: TINT,
        boxShadow: `${REACH}px 0 0 ${TINT}, -${REACH}px 0 0 ${TINT}`,
      }
    : null;
