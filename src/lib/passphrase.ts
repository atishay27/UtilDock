/** The passphrase rules of `/json/share`: how one is read, and how strong it looks. */

export type Strength = 'poor' | 'medium' | 'strong';

/**
 * What the key is made from. The same passphrase typed on another keyboard or
 * pasted with a stray space has to open the link, so this can never change:
 * links already sent depend on it.
 */
export function normalizePassphrase(text: string): string {
  return text.normalize('NFKC').trim();
}

/** Guessed first by anyone who guesses. Longest first, so a phrase wins over a word in it. */
const COMMON = [
  'correct horse battery staple',
  'password', 'passw0rd', 'p@ssw0rd', 'qwerty', 'asdfgh', 'zxcvbn',
  'admin', 'letmein', 'welcome', 'iloveyou', 'secret', 'login', 'master',
  'monkey', 'dragon', 'football', 'sunshine',
  'spring', 'summer', 'autumn', 'winter',
  'utildock', 'json',
].sort((a, b) => b.length - a.length);

/** Stands for a piece that counts as one character and belongs to no run. */
const PIECE = '\0';

const CJK = /[\p{scx=Han}\p{scx=Hiragana}\p{scx=Katakana}\p{scx=Hangul}]/u;
const KINDS = [/\p{Ll}/u, /\p{Lu}/u, /\p{Nd}/u, /[^\p{L}\p{M}\p{N}\s]/u];

/**
 * A rough guide, never a gate. Null when there is no passphrase to rate.
 *
 * It counts characters, less whatever is easy to guess: a common word, a year or
 * a run such as `aaa` or `123` counts as one.
 */
export function rateStrength(text: string): Strength | null {
  const passphrase = normalizePassphrase(text);
  if (!passphrase) return null;

  let reduced = passphrase.toLowerCase();
  for (const word of COMMON) reduced = reduced.replaceAll(word, PIECE);
  const chars = [...reduced.replace(/(?:19|20)\d\d/g, PIECE)];
  const step = (at: number) =>
    chars[at] === PIECE || chars[at + 1] === PIECE || at + 1 >= chars.length
      ? NaN
      : chars[at + 1]!.codePointAt(0)! - chars[at]!.codePointAt(0)!;

  let count = 0;
  for (let at = 0; at < chars.length; ) {
    let end = at + 1;
    const first = step(at);
    if (Math.abs(first) <= 1) while (step(end - 1) === first) end++;
    if (end - at >= 3) {
      count += 1;
      at = end;
    } else {
      count += CJK.test(chars[at]!) ? 2 : 1;
      at += 1;
    }
  }

  if (KINDS.filter((kind) => kind.test(passphrase)).length >= 3) count *= 1.5;
  if (count < 12 || new Set(passphrase).size < 6) return 'poor';
  return count < 18 ? 'medium' : 'strong';
}
