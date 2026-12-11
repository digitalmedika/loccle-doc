import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { sep } from 'node:path';
import { parse } from 'ultrahtml';
import { querySelector as one, querySelectorAll as all } from 'ultrahtml/selector';

const read = (path) => readFileSync('dist/' + path, 'utf8');
const routes = readdirSync('dist', { recursive: true })
  .map((path) => path.split(sep).join('/'))
  .filter((path) => path === 'index.html' || path.endsWith('/index.html'));
assert(routes.includes('index.html'), 'Build the site before verifying it');

const sitemap = [...read('sitemap-0.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
const origin = new URL(sitemap[0]).origin;
const sections = new Map();
const titles = new Set();
const descriptions = new Set();
const links = [];
for (const file of routes) {
  const path = '/' + file.slice(0, -'index.html'.length);
  const url = origin + path;
  const doc = parse(read(file));
  const attr = (selector, key) => one(doc, selector)?.attributes[key];
  const text = (selector) => one(doc, selector)?.children[0]?.value;
  const title = text('title');
  const description = attr('meta[name="description"]', 'content');
  assert.equal(attr('html', 'lang'), 'en', path);
  assert.equal(all(doc, 'h1').length, 1, path);
  assert(title && !titles.has(title), 'Missing or duplicate title at ' + path);
  assert(description && !descriptions.has(description), 'Missing or duplicate description at ' + path);
  titles.add(title);
  descriptions.add(description);
  assert.equal(attr('link[rel="canonical"]', 'href'), url);
  assert.equal(attr('meta[property="og:url"]', 'content'), url);
  assert.equal(JSON.parse(text('script[type="application/ld+json"]')).url, url);
  const image = new URL(attr('meta[property="og:image"]', 'content'));
  assert(existsSync('dist' + image.pathname), 'Missing preview image for ' + path);
  const ids = all(doc, '[id]').map((el) => el.attributes.id);
  assert.equal(new Set(ids).size, ids.length, 'Duplicate element ID at ' + path);
  sections.set(path, new Set(ids));
  for (const link of all(doc, 'a[href]')) {
    const destination = new URL(link.attributes.href, url);
    if (destination.origin === origin) links.push([path, destination]);
  }
}

assert.deepEqual(sitemap.sort(), [...sections.keys()].map((path) => origin + path).sort());
assert(read('robots.txt').includes(origin + '/sitemap-index.xml'));
const results = JSON.parse(read('search.json'));
assert.deepEqual(new Set(results.map((entry) => entry.href.split('#')[0])), new Set(sections.keys()));
for (const entry of results) links.push(['search.json', new URL(entry.href, origin)]);
for (const [from, { pathname, hash }] of links) {
  const ids = sections.get(pathname);
  assert(
    ids && (!hash || ids.has(decodeURIComponent(hash.slice(1)))),
    from + ' links to missing ' + pathname + hash,
  );
}
console.log(
  'Verified %d pages and %d internal links, including %d search results.',
  routes.length,
  links.length,
  results.length,
);
