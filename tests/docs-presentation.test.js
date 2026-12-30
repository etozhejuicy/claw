import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';

const root = new URL('../docs/', import.meta.url);
const sections = ['about', 'components', 'foundations', 'install', 'javascript', 'layouts', 'utilities'];

test('documentation pages share table, navigation and code markup', async () => {
    const issues = [];
    let pages = 0;
    for (const section of sections) {
        const files = await readdir(new URL(section + '/', root));
        for (const file of files.filter(name => name.endsWith('.html'))) {
            const name = section + '/' + file;
            const source = await readFile(new URL(name, root), 'utf8');
            const main = source.match(/<main class="claw-docs">([\s\S]*?)<\/main>/)?.[1];
            if (!main) { issues.push(name + ': missing claw-docs layout'); continue; }
            pages++;
            for (const match of main.matchAll(/<table\b[^>]*>[\s\S]*?<\/table>/g)) {
                if (!/^<table class="table">/.test(match[0])) issues.push(name + ': inconsistent table class');
                if (!/<div class="table-wrapper mb-24"[^>]*>\s*$/.test(main.slice(0, match.index))) {
                    issues.push(name + ': table without scrolling wrapper');
                }
                if (/<th\b(?![^>]*\bscope=)[^>]*>/.test(match[0])) issues.push(name + ': missing table header scope');
            }
            if (/<div class="code-block"[^>]*>\s*<code>/.test(main) || /<quote>/.test(main)) {
                issues.push(name + ': inconsistent code example');
            }
            const toc = main.match(/<aside\b[^>]*>[\s\S]*?<\/aside>/)?.[0] ?? '';
            if (!/<nav\b/.test(toc)) issues.push(name + ': missing semantic TOC');
            const ids = new Set([...main.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]));
            for (const [, id] of toc.matchAll(/href="#([^"]+)"/g)) {
                if (!ids.has(id)) issues.push(name + ': missing anchor #' + id);
            }
        }
    }
    assert.ok(pages > 0);
    assert.deepEqual(issues, []);
});
