# Stigma Calculator

**[Open the calculator](https://engelep.github.io/stigma-calculator/)**

Compares the Stigma Ultimates of _Tales of Wind: Radiant Rebirth_ at your levels and tells you:

- which one deals more damage right now,
- at which level the next one becomes better,
- how much experience you need to get there.

Available in English, Spanish and Brazilian Portuguese. Everything runs in the browser, and your levels are saved only on your device.

## Development

Requires Node.js 22.18 or later and [pnpm](https://pnpm.io/installation) 10.

```bash
pnpm install
```

```bash
pnpm dev
```

| Command       | Action                                                      |
| ------------- | ----------------------------------------------------------- |
| `./check.sh`  | All checks: format, lint, types, game data, tests and build |
| `pnpm format` | Fix the format                                              |
| `pnpm build`  | Static site in `dist/`, ready for any static hosting        |

Installing the dependencies enables a `pre-push` hook that runs `./check.sh` and stops the push if something fails.

## Publishing

Changes reach `main` through pull requests. [The workflow](.github/workflows/pages.yml) runs `./check.sh` on each one and, once it is merged, builds `main` and publishes it on GitHub Pages.

## Contents

| Path                                                 | What it is                                          |
| ---------------------------------------------------- | --------------------------------------------------- |
| [CLAUDE.md](CLAUDE.md)                               | Rules and good practices                            |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)         | Structure, layers and components                    |
| [docs/CALCULATIONS.md](docs/CALCULATIONS.md)         | Formulas, assumptions and reference cases           |
| [docs/DATA.md](docs/DATA.md)                         | Data format, origin and how to update it            |
| [docs/CROSSOVER_LEVELS.md](docs/CROSSOVER_LEVELS.md) | Results already calculated for all classes          |
| [docs/ROADMAP.md](docs/ROADMAP.md)                   | Phases and open questions                           |
| [docs/adr/](docs/adr/)                               | Decision records                                    |
| `data/`                                              | Values of the 88 ultimates at every level           |
| `src/`                                               | The application                                     |
| `scripts/build-data.ts`                              | Turns `data/` into the file used by the application |
| `tools/extraction/`                                  | Python scripts that read the game files             |

Unofficial fan project, not affiliated with the developers of the game.
