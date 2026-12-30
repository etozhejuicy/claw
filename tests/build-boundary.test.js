import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir, stat } from 'node:fs/promises';
import { Modal, Dropdown, Tabs } from 'claw-css';

const root = new URL('../', import.meta.url);

test('compiled library exposes its standalone API and CSS', async () => {
    for (const component of [Modal, Dropdown, Tabs]) assert.equal(typeof component, 'function');
    assert.equal(globalThis.modal, undefined);
    assert.equal(globalThis.tabs, undefined);
    const files = await readdir(new URL('dist/lib/', root));
    assert.ok(files.includes('claw.css'));
    assert.ok(files.every(name => /\.(?:css|js)$/.test(name)), files.join(', '));
    const css = await readFile(new URL('dist/lib/claw.css', root), 'utf8');
    assert.ok(css.includes('.btn-primary'));
    for (const marker of ['.claw-docs', '--header-size', '.code-block', '.quote-block']) {
        assert.equal(css.includes(marker), false, marker);
    }
});

test('documentation output and npm package allowlist are separate', async () => {
    const pkg = JSON.parse(await readFile(new URL('package.json', root), 'utf8'));
    assert.deepEqual(pkg.files, ['dist/lib', 'src/scss/**/*.scss']);
    for (const entry of ['.', './auto', './style.css', './scss']) {
        const value = typeof pkg.exports[entry] === 'string' ? pkg.exports[entry] : pkg.exports[entry].default;
        assert.ok((await stat(new URL(value, root))).isFile(), value);
    }
    const docs = await readdir(new URL('dist/docs/', root));
    assert.ok(docs.includes('index.html'));
    assert.ok(docs.includes('sprite.svg'));
    assert.ok(!docs.includes('lib') && !docs.includes('src') && !docs.includes('tests'));
});
