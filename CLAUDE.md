# Stigma Calculator

Static web app that tells a Tales of Wind player which Stigma Ultimate to use and which one to level up.
Stack: React, Vite, TypeScript (strict), Tailwind CSS, Vitest. No backend.

Pending work is in [docs/ROADMAP.md](docs/ROADMAP.md). Do not start a phase the user has not asked for.

## Commands

| Command                      | Action                                                                |
| ---------------------------- | --------------------------------------------------------------------- |
| `pnpm install`               | Dependencies, and enables the Git hook                                |
| `./check.sh` or `pnpm check` | Format, lint, types, data, tests and build. The pre-push hook runs it |
| `pnpm format`                | Fix the format                                                        |
| `pnpm data`                  | Rebuild `src/data/stigmas.json` from `data/`                          |
| `pnpm dev`                   | Development server                                                    |

Read before working on:

- Any feature: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)
- Formulas: [docs/CALCULATIONS.md](docs/CALCULATIONS.md)
- Game data: [docs/DATA.md](docs/DATA.md)

## Working agreement

- Answer the user in Spanish. Everything in the repository is in English: code, comments, docs and tests. The only exceptions are the translations in `src/i18n/` (`es.ts`, `pt.ts`).
- Use **pnpm** only. Never npm, npx or yarn.
- Work on a branch and open a pull request to `main`; merging it publishes the page. Do not commit, push or merge until the user asks.
- Never skip the hook with `--no-verify`.
- If a decision changes the architecture, write or update an ADR in `docs/adr/` in the same change.

## Rule 1: no magic strings or numbers

- Every value with meaning gets a name. The only literals allowed inline are `0`, `1`, `-1` and `''` when their meaning is obvious.
- Closed sets are `as const` objects plus a derived type. Do not use TypeScript `enum`, and do not repeat the literals:

  ```ts
  export const StigmaKind = { Pve: 'pve', Pvp: 'pvp' } as const
  export type StigmaKind = (typeof StigmaKind)[keyof typeof StigmaKind]
  ```

- Where things live:

  | What                                           | Where                                     |
  | ---------------------------------------------- | ----------------------------------------- |
  | UI texts, including `aria-label`               | `src/i18n/en.ts` and every other language |
  | Limits, defaults, storage keys, URL parameters | `src/config/constants.ts`                 |
  | Colors, spacing, fonts                         | Tailwind theme in `src/index.css`         |
  | Game rules (caps, bonuses, experience)         | The data file, never copied into code     |

- ESLint enforces most of this rule. Do not disable a rule without a comment that explains why.
- Raw game keys (`mon_jiashen`, `skill_coe`...) appear only in the data build script. The app uses the `StatId` names.
- Never write a class or stigma name in logic. Behavior depends on data, not on `if (name === 'Berserker')`.

### Languages

- The interface is in English (default), Spanish and Brazilian Portuguese. Every text exists in all of them: TypeScript fails if one is missing.
- Write for a player, not for a developer: say what a value is, where to find it and what to do if it is unknown.
- Names of classes and ultimates are never translated.
- Texts with values are functions, never concatenated pieces. Numbers go through the `format` of `useI18n()`.

## Rule 2: reuse logic

- Before writing a function, component or hook, search for an existing one. Extend it if the purpose is the same.
- Each formula exists **once**, in `src/domain/`. Components and hooks call it; they never recompute.
- `src/domain/` is pure TypeScript: no React, no DOM, no storage, no `Date.now()`. Same input, same output.
- Extract shared code on the second real use. Do not add parameters, options or abstractions for imagined needs.
- If two pieces look alike but change for different reasons, keep them separate.

## Rule 3: reuse React components

- `src/components/ui/`: generic and presentational (`Button`, `Card`, `NumberField`, `Select`, `DataTable`). They know nothing about stigmas and receive everything by props.
- `src/features/<name>/`: components of one use case. A feature never imports from another feature; shared pieces move to `components/` or `domain/`.
- One component per file, a single responsibility, explicit `interface Props`. Split it when it passes about 150 lines or needs a comment to separate sections.
- Prefer composition (`children`, slots) to boolean props. Two or more booleans that change the layout mean two components or a `variant`.
- Variants are a typed map (`VARIANT_CLASSES`), not concatenated conditions.
- Reusable stateful logic goes in a `useX` hook. A hook returns data and actions, never JSX.
- Do not store what can be derived: compute it during render. `useEffect` only synchronizes with something outside React.
- `memo`, `useMemo` and `useCallback` only for a measured problem.
- Lists use a stable `key` (an id), never the index.

## TypeScript

- `strict` and `noUncheckedIndexedAccess`. No `any`, no `as` to silence an error, no non-null `!`.
- Model states with discriminated unions and make every `switch` exhaustive.
- Data read from outside the code (JSON, URL, `localStorage`) is `unknown` until validated.
- Domain data is `readonly`.

## Accessibility and UI

- Mobile first: the main use is a phone next to the game. Touch targets of at least 44 px.
- Native elements first. Every input has a visible label. Color is never the only signal.
- Never fill a gap in the data with an invented value. If something cannot be calculated from the game data and what the player entered, say so and show the facts.

## Tests

- Every function in `src/domain/` has unit tests, including the reference cases in [docs/CALCULATIONS.md](docs/CALCULATIONS.md#reference-cases).
- Every bug fix starts with a test that fails.
- Test components by what the user sees and does, not by implementation details.

## Definition of done

1. `pnpm check` passes (types, lint, tests and build).
2. No new literals outside the places listed in Rule 1.
3. No duplicated logic or components.
4. Checked at 360 px and at desktop width.
5. Documentation updated if behavior, data or a decision changed.
