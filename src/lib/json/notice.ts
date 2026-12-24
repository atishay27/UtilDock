/** The "this is not strict JSON" sentence, shared by every JSON tool. */

import { fill, plural, type PluralForms } from '../i18n/format';
import type { Extras } from './types';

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
