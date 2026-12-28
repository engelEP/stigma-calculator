# Roadmap

Each phase ends with something usable and `pnpm check` passing.

## Phase 0: foundations (done)

- Data for all levels, crossover results, architecture and rules.

## Phase 1: project and domain (done)

- Vite, React, TypeScript, Tailwind, ESLint and Vitest with a `pnpm check` command.
- `scripts/build-data.ts` with validation and tests.
- All of `src/domain/`, with the reference cases passing.

Done when: every formula is tested and there is still no interface.

## Phase 2: first usable version (done)

- Profile form: class, attack, level of each ultimate.
- Recommendation: which ultimate to use now, with its reasons and assumptions.
- Comparison of two ultimates.
- Profile saved in the browser.

Done when: entering Berserker, tier 3 at 44 and tier 4 at 17 gives the results in [CALCULATIONS.md](CALCULATIONS.md#reference-cases).

## Phase 3: planning upgrades (done)

- Next level worth reaching and its experience cost.
- Chart of power by level. Dragging a point, or moving its slider, tries another level and updates every difference.
- Shareable link.

## Phase 4: publishing

Only when the user asks: GitHub repository, and a workflow that runs the checks and publishes `dist/` on GitHub Pages.

The build uses relative paths and was tested in a subfolder, which is how Pages serves a project site.

## Later, if useful

- PvP comparison, extra damage from awakening skills, installable offline version.

## Open questions

Check them in the game, because they affect the results:

1. Are monster damage bonuses added together or multiplied?
2. Does the bonus of an ultimate apply to its own damage?
3. How long does the bonus of tier 3 and tier 4 last for each class?

Until they are answered, the app shows break-even results as estimates.
