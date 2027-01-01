# Claw

Claw is a SCSS and vanilla JavaScript framework for responsive, framework-independent interfaces.

The development version is not yet a new public npm release.

## Development

- `npm ci` — install development dependencies.
- `npm run dev` — documentation at the local Vite URL.
- `npm run build:lib` — standalone ESM and CSS in `dist/lib/`.
- `npm run build:docs` — documentation in `dist/docs/`.
- `npm run build` — both builds.
- `npm run preview` — preview the documentation build.
- `npm test` — run repository tests after building both outputs.

## Local package evaluation

Run `npm pack` at the repository root and install the generated tarball in a separate project. This is a local package workflow, not an instruction to publish or a claim that the registry version has this API.

```js
import 'claw-css/style.css';
import 'claw-css/auto';
```

For manual component initialization, import named classes instead:

```js
import { Modal, Dropdown, Tabs } from 'claw-css';
```

Skeleton loading states are CSS-only: use `skeleton` with optional modifiers `skeleton-text`, `skeleton-circle` and `skeleton-wave`. Use existing size utilities or component CSS variables, mark the loading area with `aria-busy` and decorative shapes with `aria-hidden`. The wave respects reduced motion.

For Sass projects, the public stylesheet entry is `claw-css/scss`. Use it instead of the precompiled CSS. The current Sass implementation still uses legacy imports; a module-system migration is planned.

Documentation: https://etozhejuicy.github.io/claw/
