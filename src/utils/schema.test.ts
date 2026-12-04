import { describe, expect, it } from 'vitest';
import { absoluteUrl, getBreadcrumbSchema, getWebSiteSchema, toJsonLd } from '@utils/schema';

const site = new URL('https://example.com');

describe('absoluteUrl', () => {
  it('makes paths absolute and keeps full URLs', () => {
    expect(absoluteUrl('/posts/hello/', site)).toBe('https://example.com/posts/hello/');
    expect(absoluteUrl('https://cdn.example.org/x.png', site)).toBe('https://cdn.example.org/x.png');
  });
});

describe('getWebSiteSchema', () => {
  it('names the site at its root URL', () => {
    expect(getWebSiteSchema({ name: 'My Site', description: 'About things', site })).toEqual({
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: 'My Site',
      description: 'About things',
      url: 'https://example.com/',
    });
  });

  it('leaves out a missing description', () => {
    expect(getWebSiteSchema({ name: 'My Site', site })).not.toHaveProperty('description');
  });
});

describe('getBreadcrumbSchema', () => {
  it('numbers the items from 1 with absolute URLs', () => {
    expect(getBreadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Posts', path: '/posts/' }], site).itemListElement).toEqual([
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://example.com/' },
      { '@type': 'ListItem', position: 2, name: 'Posts', item: 'https://example.com/posts/' },
    ]);
  });
});

describe('toJsonLd', () => {
  it('writes one schema as an object and several as an array', () => {
    const a = getWebSiteSchema({ name: 'A', site });
    expect(JSON.parse(toJsonLd([a]))).toMatchObject({ name: 'A' });
    expect(JSON.parse(toJsonLd([a, a]))).toHaveLength(2);
  });

  it("escapes < so a title can't close the script tag", () => {
    const json = toJsonLd([getWebSiteSchema({ name: '</script><b>x', site })]);
    expect(json).not.toContain('</script>');
    expect(JSON.parse(json)).toMatchObject({ name: '</script><b>x' });
  });
});
