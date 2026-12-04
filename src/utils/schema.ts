/**
 * schema.org structured data, which search engines read to show richer results (the site's name,
 * breadcrumbs). Pass the schemas to `Base.astro`'s `schemas` prop; it renders them as JSON-LD and
 * adds the `WebSite` schema on the home page.
 *
 * Every URL in a schema must be absolute, so each helper takes the site's URL (`Astro.site`).
 */
import type { BreadcrumbList, Thing, WebSite, WithContext } from 'schema-dts';

type SiteUrl = URL | string;

/** Makes a site-relative path absolute; full URLs pass through unchanged. */
export function absoluteUrl(pathOrUrl: string, site: SiteUrl): string {
  return new URL(pathOrUrl, site).href;
}

export function getWebSiteSchema({ name, description, site }: {
  name: string;
  description?: string | undefined;
  site: SiteUrl;
}): WithContext<WebSite> {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name,
    // Left out rather than set to undefined, as the site's exactOptionalPropertyTypes requires.
    ...(description !== undefined && { description }),
    url: absoluteUrl('/', site),
  };
}

/** Breadcrumbs from the home page down to the current page, in order. */
export function getBreadcrumbSchema(items: { name: string; path: string }[], site: SiteUrl): WithContext<BreadcrumbList> {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path, site),
    })),
  };
}

/**
 * Serializes schemas for a `<script type="application/ld+json">`. Escapes `<`, so text such as
 * `</script>` in a title can't end the tag early.
 */
export function toJsonLd(schemas: WithContext<Thing>[]): string {
  const value = schemas.length === 1 ? schemas[0] : schemas;
  return JSON.stringify(value).replace(/</g, '\\u003c');
}
