/** A held control sinks a little (design `button:active`); a fade would clip rings and shadows on Android. */
export const sink = (pressed: boolean, to = 0.97) => ({
  transform: [{ scale: pressed ? to : 1 }],
});

const TINT = '#84ac8830';

/** A held row in a card: a rounded tint reaching 8px past its text, within the card's padding. */
export const rowTint = (pressed: boolean) =>
  pressed
    ? {
        borderRadius: 12,
        borderColor: 'transparent', // the divider would bend around the corners
        backgroundColor: TINT,
        boxShadow: `8px 0 0 ${TINT}, -8px 0 0 ${TINT}`,
      }
    : null;
