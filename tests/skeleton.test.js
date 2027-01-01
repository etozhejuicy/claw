import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';

const root = new URL('../', import.meta.url);

test('Skeleton is present in the standalone package CSS with optional motion', async () => {
    const css = await readFile(new URL('dist/lib/claw.css', root), 'utf8');
    for (const selector of ['.skeleton{', '.skeleton.skeleton-text', '.skeleton.skeleton-circle', '.skeleton.skeleton-wave', '@keyframes claw-skeleton-wave']) {
        assert.ok(css.includes(selector), selector);
    }
    for (const token of ['--skeleton-background-color', '--skeleton-highlight-color', '--skeleton-border-radius', '--skeleton-duration']) {
        assert.ok(css.includes(token + ':'), token);
    }
    assert.ok(/@media\s*\(prefers-reduced-motion:\s*reduce\)\s*\{[^}]*\.skeleton\.skeleton-wave:{1,2}after\s*\{[^}]*animation:none/.test(css), 'The compiled wave is disabled under reduced motion');
    assert.ok(!css.includes('docs-skeleton'));
});

test('Skeleton stand uses the public classes, decorative semantics and real table markup', async () => {
    const page = await readFile(new URL('docs/components/skeleton.html', root), 'utf8');
    for (const id of ['basic','product','profile','table','tokens','accessibility']) assert.ok(page.includes('id="' + id + '"'));
    assert.match(page, /aria-busy="true"/);
    assert.match(page, /class="skeleton[^"]*"[^>]*aria-hidden="true"/);
    assert.match(page, /<table class="table">/);
    assert.equal((await readFile(new URL('dist/docs/components/skeleton.html',root),'utf8')).includes('Skeleton'),true);
});

test('Skeleton is discoverable in the shared navigation of every documentation page', async () => {
    const sections = ['about','components','foundations','install','javascript','layouts','utilities'];
    const pages = ['index.html'];
    for (const dir of sections) {
        const names = await readdir(new URL('docs/' + dir + '/', root));
        pages.push(...names.filter(name=>name.endsWith('.html')).map(name=>dir+'/'+name));
    }
    for (const path of pages) {
        const page = await readFile(new URL('docs/'+path,root),'utf8');
        assert.match(page, /<a[^>]+href="[^"]*skeleton\.html"/, path);
    }
});
