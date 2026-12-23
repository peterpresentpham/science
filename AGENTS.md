# AGENTS.md

Instructions for AI coding agents working in this repository. `CLAUDE.md` imports this file, so this is the single source of truth.

## Mandatory rules

- **Never run tests or Lighthouse without asking first.** These commands are slow. Ask and wait for an explicit yes before running any of them:
  - Unit tests: `pnpm test`, `vitest`
  - E2E: `pnpm e2e`, `playwright test`, including throwaway specs written only to take screenshots
  - `pnpm check` (runs unit tests and e2e)
  - Lighthouse, in any form
- **Allowed without asking:** `pnpm lint`, `pnpm lint:fix`, `pnpm format`, `pnpm format:check`, `pnpm typecheck`, `pnpm build`, `pnpm data:build`.
- If you changed code but did not run tests, say so explicitly in your report. You may suggest which test command to run.
- **Commits:** only commit when the user asks. Never commit on your own, and never ask or remind the user about committing.
  - Default when asked to commit: `git add -A` (stage everything), then create **exactly one** commit.
  - Do it differently (stage selected files, split into several commits, ...) only when the user explicitly confirms that approach.
  - **Everything written to git is in English:** commit messages (subject and body), branch names, PR descriptions, issue titles and bodies, tag annotations.
- **Language:** reply to the user in Vietnamese. Documentation in `docs/` and code comments are written in Vietnamese; keep that style. Git text stays English (see above).

## Project

"Khoa học" (Science): explains natural science with interactive visuals, organised by **domain** (Chemistry at `/chemistry`, Physics at `/physics`, Biology at `/biology`, Astronomy at `/astronomy`). The site is **100% static**: no backend, no accounts. Next.js static export, two locales (`vi`, `en`).

- pnpm monorepo, no Turborepo:
  - `packages/chem` (`@science/chem`): chemistry logic (electron configuration, equations, formulas, crystals...)
  - `packages/physics` (`@science/physics`): physics data and logic (Standard Model particles, hadrons, forces, eV units)
  - `packages/bio` (`@science/bio`): biology data and logic (immune cells, immune-response timeline, leaf pigments, photosynthesis, houseplants)
  - `packages/astro` (`@science/astro`): astronomy data and logic (Sun, Moon and planet positions, precession, zodiac signs)
  - `packages/photos` (`@science/photos`): licence-checked real photos for every domain except element photos
  - `packages/data` (`@science/data`): chemistry data pipeline and images
  - `apps/web`: the Next.js UI
- TypeScript is pinned to `~6.0.3` because typescript-eslint does not support TS 7 yet.
- Lint and format: ESLint 10 (flat config) + Prettier. Run `pnpm format` and `pnpm lint:fix` after editing.
- Element photos are pre-compressed and committed in `packages/data/images/`. Only run `pnpm data:images` when photos need updating (requires network).

## Conventions

- **Static export only** (`output: 'export'`): no server routes, middleware, redirects or headers in `next.config.ts`. Route handlers need `export const dynamic = 'force-static'`; dynamic routes need `generateStaticParams` and `dynamicParams = false`.
- **URLs:** `/[locale]/` is the home hub; domain pages live under `/[locale]/<domain>/...`; shared pages (`/learn`, `/lessons`, `/timeline`, `/credits`, `/privacy`, `/offline`) sit at the top level. Internal links use `Link` from `@/i18n/navigation` with paths without the locale prefix.
- **Domains:** `apps/web/src/lib/domains.ts` is the registry that drives the header, mobile menu and home cards. Adding a domain or page follows the checklist in `docs/kien-truc.md`.
- **i18n:** every UI string goes into both `apps/web/src/messages/vi.json` and `en.json`.
- **Pure logic** (no React) belongs in the domain package with its own tests; `apps/web/src/lib/<domain>.ts` only formats for the UI.
- **SEO:** new static pages go into `STATIC_PATHS` in `apps/web/src/lib/seo.ts`; dynamic pages into `apps/web/src/app/sitemap.ts`. Use `pageMetadata()` for metadata.

## Documentation (Vietnamese)

- `docs/kien-truc.md`: packages, data pipeline, code conventions, how to add a domain or page, SEO, offline, UI theme
- `docs/tinh-nang.md`: pages and URL parameters, current features, known limitations, pending decisions, ideas not yet built
- `docs/noi-dung.md`: content principles and style, data sources and licences, items awaiting review

Keep these up to date when a change affects them. Do not add progress logs or dated plans; record only the current state.
