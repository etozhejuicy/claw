import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdir, readFile, stat } from 'node:fs/promises';
import { join } from 'node:path';

const base = 'https://example.github.io/claw/';
const dist = new URL('../dist/docs/', import.meta.url);

async function htmlFiles(dir, prefix = '') {
    const entries = await readdir(dir, { withFileTypes: true });
    const files = await Promise.all(entries.map(async (entry) => {
        const path = join(prefix, entry.name);
        if (entry.isDirectory()) return htmlFiles(new URL(`${entry.name}/`, dir), path);
        return entry.name.endsWith('.html') ? [path] : [];
    }));
    return files.flat();
}

test('built page links resolve within the GitHub Pages site', async () => {
    const pages = await htmlFiles(dist);
    assert.ok(pages.length > 0, 'Build the site before checking links');
    const errors = [];
    for (const page of pages) {
        const html = await readFile(new URL(page, dist), 'utf8');
        for (const match of html.matchAll(/<a\b[^>]*?\bhref\s*=\s*["']([^"']+)["']/gi)) {
            const href = match[1];
            // These are illustrative catalog links in the breadcrumbs component.
            if (href.startsWith('/catalog/')) continue;
            const url = new URL(href, new URL(page, base));
            if (url.origin !== new URL(base).origin) continue;
            if (!url.pathname.startsWith('/claw/')) {
                errors.push(`${page}: ${href} points outside /claw/`);
                continue;
            }
            const target = url.pathname.slice('/claw/'.length);
            try {
                const targetUrl = new URL(target || 'index.html', dist);
                const targetStat = await stat(targetUrl);
                if (targetStat.isDirectory()) await stat(new URL('index.html', new URL(`${target}/`, dist)));
            } catch {
                errors.push(`${page}: ${href} points to a missing page`);
            }
        }
    }
    assert.deepEqual(errors, []);
});
