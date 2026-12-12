/** Strips protocol, leading www., query string, and trailing slash for concise card display. */
export function formatSocialDisplayUrl(url: string): string {
  return url
    .replace(/^https?:\/\/(www\.)?/i, '')
    .split(/[?#]/)[0]
    .replace(/\/$/, '');
}
