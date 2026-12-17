// vite.config.js
import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig(({ mode }) => ({
    appType: 'mpa',
    base: mode === 'production' ? '/claw/' : '/',
    root: '.',
    build: {
        rollupOptions: {
            input: {
                main: resolve(__dirname, 'index.html'),
                about: resolve(__dirname, 'about/index.html'),
                install: resolve(__dirname, 'install/index.html'),
                installQuickStart: resolve(__dirname, 'install/quick-start.html'),
                installCustomization: resolve(__dirname, 'install/customization.html'),
                installProjectStructure: resolve(__dirname, 'install/project-structure.html'),
                installHelp: resolve(__dirname, 'install/help.html'),
                components: resolve(__dirname, 'components/index.html'),
                componentsAlerts: resolve(__dirname, 'components/alerts.html'),
                componentsButtons: resolve(__dirname, 'components/buttons.html'),
                componentsCards: resolve(__dirname, 'components/cards.html'),
                componentsCheckboxes: resolve(__dirname, 'components/checkboxes.html'),
                componentsDropdowns: resolve(__dirname, 'components/dropdowns.html'),
                componentsBadges: resolve(__dirname, 'components/badges.html'),
                componentsBreadcrumbs: resolve(__dirname, 'components/breadcrumbs.html'),
                componentsTabs: resolve(__dirname, 'components/tabs.html'),
                componentsPagination: resolve(__dirname, 'components/pagination.html'),
                componentsLists: resolve(__dirname, 'components/lists.html'),
                componentsTables: resolve(__dirname, 'components/tables.html'),
                utilities: resolve(__dirname, 'utilities/index.html'),
                utilitiesApi: resolve(__dirname, 'utilities/api.html'),
                foundations: resolve(__dirname, 'foundations/index.html'),
                foundationsVariables: resolve(__dirname, 'foundations/variables.html'),
                foundationsColors: resolve(__dirname, 'foundations/colors.html'),
                foundationsTypography: resolve(__dirname, 'foundations/typography.html'),
                foundationsBreakpoints: resolve(__dirname, 'foundations/breakpoints.html'),
                layouts: resolve(__dirname, 'layouts/index.html'),
                utilitiesSpacing: resolve(__dirname, 'utilities/spacing.html'),
                utilitiesFlex: resolve(__dirname, 'utilities/flex.html'),
                utilitiesBorders: resolve(__dirname, 'utilities/borders.html'),
                utilitiesPositioning: resolve(__dirname, 'utilities/positioning.html'),
            },
        },
    },
    refresh: true,
}));
