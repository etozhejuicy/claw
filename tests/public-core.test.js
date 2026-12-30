import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import * as sass from 'sass';
import { Modal, Dropdown, Tabs } from '../src/js/index.js';

const compile = (entry) => sass.compile(
    fileURLToPath(new URL('../' + entry, import.meta.url)),
    { style: 'compressed', logger: sass.Logger.silent },
).css;

test('public JS exports classes without requiring a browser or creating globals', () => {
    for (const component of [Modal, Dropdown, Tabs]) assert.equal(typeof component, 'function');
    assert.equal(globalThis.window, undefined);
    assert.equal(globalThis.document, undefined);
    assert.equal(globalThis.modal, undefined);
    assert.equal(globalThis.tabs, undefined);
});

test('public SCSS does not include documentation or commerce shell', () => {
    const core = compile('src/scss/claw.scss');
    for (const marker of ['.claw-docs', 'layout-commerce', '--header-size', '.code-block', '.quote-block', '.card-product', '.card-order', '.card-promotion', '.card-category', '.card-repair', '.cookies', '.intrid', '#share-product-page', '.custom-select', '.modal-catalog-filters', '.tabs-products', '.tabs-categories', '.btn-catalog', 'data-cart-items', 'data-favorite-items', 'data-compare-items', 'order-loading', '.isAddressInput']) {
        assert.equal(core.includes(marker), false, marker);
    }
    for (const marker of ['.modal', '.dropdown', '.tab', '.table', '.card']) {
        assert.ok(core.includes(marker), marker);
    }
});

test('documentation imports core without project-specific styles', () => {
    const css = compile('docs/scss/app.scss');
    for (const marker of ['.claw-docs', '--header-size', '.docs-alpha-swatch', '.sticky-top', '.top-0', '.right-0', '.position-static']) {
        assert.ok(css.includes(marker), marker);
    }
    for (const marker of ['.card-product', '.cookies', '.custom-select', 'layout-commerce']) {
        assert.equal(css.includes(marker), false, marker);
    }
});

test('every class in documentation markup and HTML examples has a compiled selector', () => {
    const css = compile('docs/scss/app.scss');
    const classes = new Set([...css.matchAll(/\.([a-zA-Z_][\w-]*)/g)].map(match => match[1]));
    const root = new URL('../docs/', import.meta.url);
    const sections = ['about', 'components', 'foundations', 'install', 'javascript', 'layouts', 'utilities'];
    const pages = ['index.html', ...sections.flatMap(section =>
        readdirSync(new URL(section + '/', root))
            .filter(name => name.endsWith('.html')).map(name => section + '/' + name)
    )];
    const missing = new Set();
    for (const page of pages) {
        const html = readFileSync(new URL(page, root), 'utf8');
        for (const [, value] of html.matchAll(/\bclass\s*=\s*"([^"]+)"/g)) {
            for (const name of value.split(/\s+/).filter(Boolean)) {
                if (!classes.has(name)) missing.add(page + ': ' + name);
            }
        }
    }
    assert.deepEqual([...missing], []);
});
