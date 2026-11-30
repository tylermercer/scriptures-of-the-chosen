/**
 * Advance widths (in em) of EB Garamond's capitals, digits and common
 * punctuation at weight 400, read from
 * @fontsource-variable/eb-garamond/files/eb-garamond-latin-wght-normal.woff2.
 * Headings are uppercase, so lowercase letters are measured as capitals.
 */
const widths: Record<string, number> = {
    A: 0.692, B: 0.587, C: 0.71, D: 0.754, E: 0.564, F: 0.512, G: 0.729,
    H: 0.81, I: 0.34, J: 0.34, K: 0.681, L: 0.584, M: 0.901, N: 0.792,
    O: 0.763, P: 0.552, Q: 0.763, R: 0.713, S: 0.465, T: 0.67, U: 0.738,
    V: 0.672, W: 0.916, X: 0.707, Y: 0.578, Z: 0.603,
    '0': 0.48, '1': 0.48, '2': 0.48, '3': 0.48, '4': 0.48,
    '5': 0.48, '6': 0.48, '7': 0.48, '8': 0.48, '9': 0.48,
    "'": 0.2, '’': 0.242, '-': 0.274, ':': 0.248, ',': 0.23, '.': 0.23,
    '&': 0.756, '!': 0.25, '?': 0.376,
};

// Wider than any capital, so an unlisted character never makes a word look
// narrower than it is.
const fallbackWidth = 0.95;

/** Width in em of the widest word in an uppercased heading. */
export function longestWordWidth(text: string): number {
    return Math.max(0, ...text.split(/\s+/).map(word =>
        [...word.toUpperCase()].reduce((sum, c) => sum + (widths[c] ?? fallbackWidth), 0)
    ));
}

/**
 * Style for an <h1>, letting base.scss shrink it on narrow screens until
 * its longest word fits on one line.
 */
export default function fitHeading(text: string): Record<string, string> {
    return { '--longest-word': longestWordWidth(text).toFixed(2) };
}
