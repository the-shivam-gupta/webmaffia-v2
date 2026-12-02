import { SITE_URL } from "@/lib/schema";

/** Absolute URL for a site-relative path. */
export function absoluteUrl(path) {
  return path === "/" ? SITE_URL : `${SITE_URL}${path}`;
}

/** Metadata `alternates` (canonical only) for a blog/author page. */
export function buildAlternates({ path }) {
  return { canonical: absoluteUrl(path) };
}
