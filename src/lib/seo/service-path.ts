export function servicePath(slug: string): string {
  return `/services/${encodeURIComponent(slug)}`;
}
