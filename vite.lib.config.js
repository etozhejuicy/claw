// Standalone library: no HTML pages, static docs assets or site scripts.
import { defineConfig } from 'vite';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const project = fileURLToPath(new URL('.', import.meta.url));

export default defineConfig({
    root: project,
    publicDir: false,
    build: {
        outDir: resolve(project, 'dist/lib'),
        emptyOutDir: true,
        lib: {
            entry: {
                index: resolve(project, 'src/js/index.js'),
                auto: resolve(project, 'src/js/auto.js'),
                app: resolve(project, 'src/js/app.js'),
            },
            formats: ['es'],
            fileName: (_format, name) => name + '.js',
            cssFileName: 'claw',
        },
    },
});
