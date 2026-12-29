/** A held control sinks a little (design `button:active`); a fade would clip rings and shadows on Android. */
export const sink = (pressed: boolean, to = 0.97) => ({
  transform: [{ scale: pressed ? to : 1 }],
});

/** A held control with no surface of its own (a text link, a bare icon) dims: there is nothing to sink. */
export const fade = (pressed: boolean) => ({ opacity: pressed ? 0.6 : 1 });

const TINT = '#84ac8830';

/**
 * A held row in a card: a rounded tint reaching 8px past its text, within the card's padding. It is
 * one surface: drawn as two side shadows, a seam showed where they met the row.
 */
export const rowTint = (pressed: boolean) =>
  pressed
    ? {
        marginHorizontal: -8,
        paddingHorizontal: 8,
        borderRadius: 12,
        overflow: 'hidden' as const, // the row's divider stops at the round corners
        backgroundColor: TINT,
      }
    : null;
