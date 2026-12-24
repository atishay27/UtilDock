export const SITE = {
  name: 'UtilDock',
  tagline: 'Your dock for developer utilities.',
  url: 'https://utildock.dev',
  description:
    'Free, ad-free developer utilities that run entirely in your browser: JSON formatter, viewer, validator, repair, diff, CSV converter and TypeScript generator, JWT decoder and encoder, word counter and text formatter, Base64 and URL encoder and decoder. No uploads, no accounts, no ads.',
} as const;

/**
 * An absolute URL in the one shape the site commits to: directory-style, with a
 * trailing slash. Canonicals, the sitemap and every JSON-LD `url` must agree,
 * or they nominate different pages for the same content.
 */
export function absoluteUrl(path: string): string {
  const withSlash = path.endsWith('/') ? path : `${path}/`;
  return new URL(withSlash, SITE.url).href;
}
