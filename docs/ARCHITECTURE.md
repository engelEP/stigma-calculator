# Architecture

## Goals

1. **Correct and explainable**: every result can be traced to a formula and to game data.
2. **Fast to use**: from opening the page to an answer in under a minute, on a phone.
3. **Easy to update**: a game patch replaces a data file, not code.
4. **Cheap to run**: static files, no server, no accounts.

Out of scope: simulating a full fight, automating the game, reading the memory or traffic of the game.

## Overview

```mermaid
flowchart LR
  G[Game files] -->|tools/extraction| R[data/stigmas-by-level.json]
  R -->|build-data script| J[src/data/stigmas.json]
  J --> D[domain: pure functions]
  I[Player input] --> D
  D --> U[features: React]
  I <--> P[URL and localStorage]
```

## Layers

| Layer           | Contains                                      | May import                            | Must not                       |
| --------------- | --------------------------------------------- | ------------------------------------- | ------------------------------ |
| `domain`        | Types, formulas, recommendations              | `lib/math.ts`                         | Know React, the DOM or storage |
| `data`          | Generated JSON and its validated loader       | `domain` types                        | Contain formulas               |
| `services`      | URL and `localStorage` access                 | `domain`, `config`                    | Contain React                  |
| `i18n`          | Texts, number formats and the chosen language | `domain`, `services`, `lib`, `config` | Contain formulas               |
| `components/ui` | Generic components                            | `lib`                                 | Know about stigmas             |
| `features`      | One use case each: components and hooks       | all of the above, `config`            | Import another feature         |
| `app`           | Composition of features and shared state      | everything                            | Contain formulas               |

An ESLint rule (`no-restricted-imports`) enforces these limits.

## Structure

```text
stigma-calculator/
├── CLAUDE.md
├── data/                      # raw extraction, input of the build script
├── docs/
├── public/stigmas/            # one icon per ultimate, extracted from the game
├── tools/extraction/          # Python, run only after a game patch
├── scripts/build-data.ts      # raw data -> compact, typed data
├── src/
│   ├── app/                   # App, layout, player profile state
│   ├── config/                # constants.ts
│   ├── domain/
│   │   ├── stats.ts           # every stat and its unit
│   │   ├── stigma.ts          # types: Stigma, GameData, StigmaKind, PowerType
│   │   ├── profile.ts         # what the player enters
│   │   ├── levels.ts          # search of the first level that meets a condition
│   │   ├── power.ts           # damage or healing per cast
│   │   ├── crossover.ts       # first level that surpasses another stigma
│   │   ├── score.ts           # number that decides which ultimate is better
│   │   ├── experience.ts      # cost between levels
│   │   └── recommendation.ts  # combines the above into an answer
│   ├── i18n/                  # texts by language, provider and useI18n
│   ├── data/                  # stigmas.json (generated), loader
│   ├── services/              # profile-url.ts, profile-storage.ts
│   ├── lib/                   # number formatting and other small helpers
│   ├── components/ui/
│   └── features/
│       ├── profile/           # class, attack and level of each ultimate
│       ├── recommendation/    # which one to use now, and why
│       ├── comparison/        # two ultimates side by side
│       ├── upgrade-plan/      # what to level next and its cost
│       └── share/             # link to the build
├── check.sh                   # every check; used by .githooks/pre-push
└── package.json
```

## Domain model

```ts
interface Stigma {
  readonly id: number
  readonly name: string
  readonly career: string
  readonly slot: number // 1 to 8, order of progress
  readonly tier: number
  readonly kind: StigmaKind // pve | pvp
  readonly powerType: PowerType // damage | healing | none
  readonly powerBasis: PowerBasis // total | perOrb
  readonly maxLevel: number
  readonly stats: Partial<Record<StatId, readonly number[]>> // by level
}

interface PlayerProfile {
  readonly career: string
  readonly attack: number
  readonly equippedId: number | null
  readonly levels: Readonly<Record<string, number>> // as shown in the game, by stigma id
}
```

`powerType` is data, so components choose what to show without naming classes. "none" covers ultimates without damage or healing of their own.

## State

- The **player profile** is the only stored state. Everything else is derived by calling `domain` during render.
- It lives in `app/useProfile.ts` and is passed down by props. Consider context only if props have to cross components that do not use them.
- It is saved in `localStorage`, and encoded in the URL when the user shares it. If a URL carries a profile, it wins, and it does not overwrite the saved one until the user edits it.
- Stored and shared profiles include a version number. Invalid or old data falls back to defaults without breaking the page.

## Reusable components

| Component                                            | Used by                                               |
| ---------------------------------------------------- | ----------------------------------------------------- |
| `Field` (label, help, error)                         | Every form control                                    |
| `NumberField` (limits, draft while typing)           | Attack, levels                                        |
| `Select`                                             | Class, ultimates to compare                           |
| `Sidebar` (column, or menu on small screens)         | Character form                                        |
| `Checkbox`, `Button` (main or text)                  | Comparison, share, error screen                       |
| `SegmentedControl` (few exclusive options)           | Language                                              |
| `FieldSection` (bordered group)                      | Profile form                                          |
| `IconLabel` (picture and name)                       | Every place that names an ultimate                    |
| `HelpTip` (explanation on demand)                    | Table headers, through `help` in a `DataTable` column |
| `Card`, `CollapsibleCard`                            | Every section; the comparison starts closed           |
| `DataTable` (typed columns, a list when narrow)      | Comparison, upgrade plan, recommendation              |
| `DeltaValue` (sign, icon and color)                  | Comparison, recommendation                            |
| `LevelSlider` (field and slider for the same number) | Comparison                                            |
| `Callout` (`info`, `warning`)                        | Notes, warnings                                       |

## Languages

- `src/i18n/en.ts` defines the texts; `Messages` is its type, so another language that misses one does not compile.
- `useI18n()` gives the texts and the number formats of the chosen language. No library is needed for a few languages and no plural rules ([ADR 0003](adr/0003-typed-translations.md)).
- English is the default. The choice is saved in the browser and is not part of the shared link.
- To add a language: create its file and add it to `LOCALES` in `src/i18n/locales.ts`.

## Error handling

- Whole numbers out of range become the closest limit while typing. Any other invalid input: message next to the field; the last valid result is not replaced by a wrong one.
- Data file that fails validation: the build stops. It must never reach the user.
- Unexpected render error: an error boundary with an option to reset the profile.

## Testing

| Level      | Tool            | Covers                                           |
| ---------- | --------------- | ------------------------------------------------ |
| Domain     | Vitest          | Formulas, limits and the reference cases         |
| Data       | Vitest          | 88 ultimates, no missing levels, known values    |
| Services   | Vitest          | Profile round trip, corrupt and old versions     |
| Components | Testing Library | Main flow: enter levels, read the recommendation |
