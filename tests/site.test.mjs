// Tests for the built site in dist/. Run `npm run build` first, or use `npm run verify`.
// Uses only Node's built-in test runner – no extra packages.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');

const expectedPages = [
  '/',
  '/gretas/',
  '/gretas/greta-1/',
  '/gretas/greta-2/',
  '/gretas/greta-3/',
  '/gretas/greta-4/',
];

// --- Helpers ---------------------------------------------------------------

function listFiles(dir) {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    return statSync(full).isDirectory() ? listFiles(full) : [full];
  });
}

// Case-sensitive check, like GitHub Pages (Windows and macOS ignore case).
function existsExactCase(fullPath) {
  const parts = relative(dist, fullPath).split(/[\\/]/).filter(Boolean);
  let current = dist;
  for (const part of parts) {
    if (!existsSync(current) || !statSync(current).isDirectory()) return false;
    if (!readdirSync(current).includes(part)) return false;
    current = join(current, part);
  }
  return true;
}

// Maps a site URL path to the file GitHub Pages would serve for it.
function fileForUrl(urlPath) {
  const path = decodeURIComponent(urlPath.split(/[?#]/)[0]);
  if (path.endsWith('/')) return join(dist, path, 'index.html');
  const direct = join(dist, path);
  if (existsExactCase(direct) && statSync(direct).isFile()) return direct;
  return join(dist, path, 'index.html');
}

function pageFile(urlPath) {
  return join(dist, urlPath, 'index.html');
}

// Collects every local URL (href, src, srcset) from one HTML page.
function localUrls(html) {
  const urls = [];
  for (const [, attr, value] of html.matchAll(/\s(href|src|srcset)="([^"]*)"/g)) {
    const candidates = attr === 'srcset'
      ? value.split(',').map((entry) => entry.trim().split(/\s+/)[0])
      : [value];
    for (const url of candidates) {
      if (!url) continue; // e.g. the empty lightbox <img src="">
      if (/^(https?:|mailto:|tel:|#|data:|javascript:)/.test(url)) continue;
      urls.push(url);
    }
  }
  return urls;
}

// --- Tests -----------------------------------------------------------------

test('dist/ exists (run npm run build first)', () => {
  assert.ok(existsSync(dist), 'dist/ is missing – run `npm run build`');
});

const htmlFiles = existsSync(dist) ? listFiles(dist).filter((f) => f.endsWith('.html')) : [];

test('all expected pages are built', () => {
  for (const page of expectedPages) {
    assert.ok(existsSync(pageFile(page)), `missing page ${page}`);
  }
  assert.ok(existsSync(join(dist, '404.html')), 'missing 404.html');
});

test('CNAME points to l-o.se', () => {
  const cname = readFileSync(join(dist, 'CNAME'), 'utf8').trim();
  assert.equal(cname, 'l-o.se');
});

for (const file of htmlFiles) {
  const name = relative(dist, file);

  test(`${name}: has Swedish lang, title and description`, () => {
    const html = readFileSync(file, 'utf8');
    assert.match(html, /<html lang="sv"/, 'missing <html lang="sv">');
    assert.match(html, /<title>[^<]+\| l-o\.se<\/title>/, 'missing or malformed <title>');
    assert.match(html, /<meta name="description" content="[^"]+"/, 'missing meta description');
  });

  test(`${name}: every local link and image exists (exact case)`, () => {
    const html = readFileSync(file, 'utf8');
    const pageUrl = '/' + relative(dist, dirname(file)).split(/[\\/]/).filter(Boolean).join('/');
    const broken = [];
    for (const url of localUrls(html)) {
      const absolute = new URL(url, `https://l-o.se${pageUrl}/`).pathname;
      if (!existsExactCase(fileForUrl(absolute))) broken.push(url);
    }
    assert.deepEqual(broken, [], `broken links in ${name}`);
  });

  test(`${name}: does not link to the hidden /dela/ area`, () => {
    const html = readFileSync(file, 'utf8');
    assert.doesNotMatch(html, /href="[^"]*\/dela\//);
  });
}

test('every boat page has a gallery with at least one image', () => {
  for (const page of expectedPages.filter((p) => /greta-\d/.test(p))) {
    const html = readFileSync(pageFile(page), 'utf8');
    const images = html.match(/<img [^>]*src="\/images\//g) ?? [];
    assert.ok(images.length > 0, `${page} has no images`);
  }
});

test('no single file is too large for GitHub Pages (max 100 MB)', () => {
  const tooLarge = listFiles(dist).filter((f) => statSync(f).size > 100 * 1024 * 1024);
  assert.deepEqual(tooLarge.map((f) => relative(dist, f)), []);
});
