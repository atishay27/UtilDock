/**
 * Numbers compared by their exact decimal value, from their source text.
 *
 * `Number()` makes 12345678901234567890 and ...891 equal, and 1e400 the same as
 * 2e400. Nothing here expands an exponent: 1e999999999 written out would be a
 * gigabyte of zeros.
 */

/** Up to this many digits survive a round trip through a double, whatever they are. */
const SAFE_DIGITS = 15;

/** The same text for every spelling of one value: `1.50`, `1.5` and `15e-1` are all `15e-1`. */
export function canonicalNumber(raw: string): string {
  const mark = raw.search(/[eE]/);
  const mantissa = mark < 0 ? raw : raw.slice(0, mark);
  const negative = mantissa[0] === '-';
  const point = mantissa.indexOf('.');
  const whole = mantissa.slice(negative ? 1 : 0, point < 0 ? undefined : point);
  const digits = point < 0 ? whole : whole + mantissa.slice(point + 1);

  // By hand: /0+$/ is quadratic on a long run of zeros that is not at the end.
  let from = 0;
  let to = digits.length;
  while (from < to && digits.charCodeAt(from) === 48) from++;
  if (from === to) return '0';
  while (digits.charCodeAt(to - 1) === 48) to--;

  const shift = whole.length - to;
  const written = mark < 0 ? '0' : raw.slice(mark + 1);
  // An exponent can itself be too long for a number.
  const exponent =
    written.length > SAFE_DIGITS
      ? BigInt(written.replace('+', '')) + BigInt(shift)
      : Number(written) + shift;
  return `${negative ? '-' : ''}${digits.slice(from, to)}e${exponent}`;
}

/**
 * Whether a program that reads this as a JavaScript number still has the number
 * that was written. 0.1 counts, because it is written back as 0.1.
 */
export function survivesNumber(raw: string): boolean {
  if (raw.length <= SAFE_DIGITS && !/[eE]/.test(raw)) return true;
  const value = Number(raw);
  if (!Number.isFinite(value)) return false;
  const exact = canonicalNumber(raw);
  // The second is for a long number that happens to be exactly what a double holds.
  return exact === canonicalNumber(String(value)) || exact === canonicalNumber(value.toPrecision(100));
}

/** The number as JavaScript would write it, or in the exact form if that is another number. */
export function plainNumber(raw: string): string {
  const plain = String(Number(raw));
  if (raw === plain) return raw;
  const exact = canonicalNumber(raw);
  return Number.isFinite(Number(raw)) && canonicalNumber(plain) === exact ? plain : exact;
}
