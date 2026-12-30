/** Sentences about a document, shared by every JSON tool. */

import { fill, plural, type PluralForms } from '../i18n/format';
import type { Extras, JsonError } from './types';

/** Why a document could not be read, and where. */
export function errorText(
  strings: { errorAt: string; tooDeep: string },
  error: JsonError,
  template = strings.errorAt,
): string {
  // A place would mislead: nothing is wrong at the point where it got too deep.
  if (error.fault === 'too-deep') return strings.tooDeep;
  return fill(template, { line: error.line, column: error.column, message: error.message });
}

/** The "this is not strict JSON" sentence. */
export function looseNotice(
  lang: string,
  strings: { notStrict: string; comments: PluralForms; trailingCommas: PluralForms },
  extras: Extras | null | undefined,
): string | null {
  if (!extras || (!extras.comments && !extras.trailingCommas)) return null;
  const found = [
    extras.comments ? plural(lang, strings.comments, extras.comments) : '',
    extras.trailingCommas ? plural(lang, strings.trailingCommas, extras.trailingCommas) : '',
  ];
  return fill(strings.notStrict, { found: found.filter(Boolean).join(' · ') });
}
