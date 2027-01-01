// Documentation standalone MPA.
import { defineConfig } from 'vite';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const project = fileURLToPath(new URL('.', import.meta.url));
const docs = resolve(project, 'docs');

export default defineConfig(({ mode }) => ({
    appType: 'mpa',
    base: mode === 'production' ? '/claw/' : '/',
    root: docs,
    resolve: {
        alias: [{ find: /^claw-css\/auto$/, replacement: resolve(project, 'src/js/auto.js') }],
    },
    server: {
        fs: { allow: [project] },
    },
    build: {
        outDir: resolve(project, 'dist/docs'),
        emptyOutDir: true,
        rollupOptions: {
            input: {
                main: resolve(docs, 'index.html'),
                about: resolve(docs, 'about/index.html'),
                install: resolve(docs, 'install/index.html'),
                installQuickStart: resolve(docs, 'install/quick-start.html'),
                installCustomization: resolve(docs, 'install/customization.html'),
                installProjectStructure: resolve(docs, 'install/project-structure.html'),
                installHelp: resolve(docs, 'install/help.html'),
                components: resolve(docs, 'components/index.html'),
                componentsAlerts: resolve(docs, 'components/alerts.html'),
                componentsButtons: resolve(docs, 'components/buttons.html'),
                componentsCards: resolve(docs, 'components/cards.html'),
                componentsSkeleton: resolve(docs, 'components/skeleton.html'),
                componentsCheckboxes: resolve(docs, 'components/checkboxes.html'),
                componentsDropdowns: resolve(docs, 'components/dropdowns.html'),
                componentsBadges: resolve(docs, 'components/badges.html'),
                componentsBreadcrumbs: resolve(docs, 'components/breadcrumbs.html'),
                componentsTabs: resolve(docs, 'components/tabs.html'),
                componentsPagination: resolve(docs, 'components/pagination.html'),
                componentsLists: resolve(docs, 'components/lists.html'),
                componentsTables: resolve(docs, 'components/tables.html'),
                utilities: resolve(docs, 'utilities/index.html'),
                utilitiesApi: resolve(docs, 'utilities/api.html'),
                foundations: resolve(docs, 'foundations/index.html'),
                foundationsVariables: resolve(docs, 'foundations/variables.html'),
                foundationsColors: resolve(docs, 'foundations/colors.html'),
                foundationsTypography: resolve(docs, 'foundations/typography.html'),
                foundationsBreakpoints: resolve(docs, 'foundations/breakpoints.html'),
                layouts: resolve(docs, 'layouts/index.html'),
                utilitiesSpacing: resolve(docs, 'utilities/spacing.html'),
                utilitiesFlex: resolve(docs, 'utilities/flex.html'),
                utilitiesBorders: resolve(docs, 'utilities/borders.html'),
                utilitiesPositioning: resolve(docs, 'utilities/positioning.html'),
                javascript: resolve(docs, 'javascript/index.html'),
                javascriptModal: resolve(docs, 'javascript/modal.html'),
                javascriptDropdown: resolve(docs, 'javascript/dropdown.html'),
            },
        },
    },
}));
