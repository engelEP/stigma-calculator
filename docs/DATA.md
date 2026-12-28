# Data

## Origin

Values come from the configuration files installed with the PC client, with the patch of 25 December 2026. Maximum-level values match a separate, earlier extraction of the 88 ultimates.

Data is a snapshot: a balance patch makes it outdated. The app must show the date of the data.

## `data/stigmas-by-level.json`

| Field              | Meaning                                            |
| ------------------ | -------------------------------------------------- |
| `trainedLevelCap`  | Highest level reachable with experience            |
| `expToReachLevel`  | Accumulated experience by level                    |
| `awakeningBonuses` | Extra levels by tier and slot                      |
| `labels`           | Name the game gives to each stat                   |
| `stigmas[].slot`   | Position from 1 to 8, see below                    |
| `stigmas[].levels` | Stats by level; **a stat with value 0 is omitted** |

| Slot      | Tier | Role                |
| --------- | ---- | ------------------- |
| 1 / 2 / 3 | 1    | Base / Expert / PvP |
| 4 / 5 / 6 | 2    | Base / Expert / PvP |
| 7         | 3    | Single              |
| 8         | 4    | Single              |

## Main stats

| Raw key                              | `StatId`                      | Notes                                                              |
| ------------------------------------ | ----------------------------- | ------------------------------------------------------------------ |
| `skill_coe`, `skill_extra`           | `damageRatio`, `flatDamage`   | Total of all hits                                                  |
| `show_skill_coe`, `show_skill_extra` | same                          | When present, they replace the previous pair (Expert Blood Strike) |
| `skill_coe1`, `skill_extra1`         | same                          | Main value only for Enemy-chaser Meow                              |
| `recover_xishu`, `recover_guding`    | `healingRatio`, `flatHealing` | Priest                                                             |
| `mon_jiashen`                        | `monsterDamageBonus`          |                                                                    |
| `mon_jianmian`                       | `monsterDamageReduction`      |                                                                    |
| `hudun_xishu`                        | `shieldRatio`                 |                                                                    |
| `recover_percent`                    | `healthRestored`              |                                                                    |
| `pvp_dmg_inc`                        | `pvpDamageBonus`              |                                                                    |
| `speed_jiangdi`                      | `enemySlow`                   |                                                                    |
| `skill_initial_energy`               | `initialEnergy`               |                                                                    |
| `cost_energy`                        | `energyCost`                  |                                                                    |
| `baoshang_zengjia`                   | `critDamage`                  | In points: 29 is 29%. The build script turns it into a ratio       |

The mapping of the remaining keys is defined in `scripts/build-data.ts`, the only place that knows the raw names.

## Particular cases

- **Spirit Master, slots 1 and 2**: they strengthen the companion and have no damage of their own (`powerType: none`).
- **Spirit Master, slot 3**: three separate skills, `catskill_*`.
- **Paladin, slot 3**: defensive only.
- **Priest, tier 1**: healing is per orb; from tier 2 it is the total. Do not compare them directly.
- **Shared ultimates**: Pyromancer, Frostweaver and Ranger share most of theirs, as do Ninja with Asura and Berserker with Kensei. Only 58 of the 88 are distinct, so the build script stores each level table once.

## Updating after a patch

Requires Python 3 and the updated game installation. In an empty working folder:

1. Create `raw/` and copy into it `config_en.cw` and `patch_en.cw` from `ToW_Data/StreamingAssets/patches`.
2. From that folder, run the scripts by their path:

   ```bash
   python3 /path/to/stigma-calculator/tools/extraction/extract.py
   ```

   ```bash
   python3 /path/to/stigma-calculator/tools/extraction/report.py /path/to/stigma-calculator/data
   ```

3. `report.py` also writes `crossover-levels.md`; move it to `docs/CROSSOVER_LEVELS.md`.
4. Update `PATCH_DATE` in `report.py`, run `pnpm data` and review the differences. The build stops if it finds a stat it does not know: add it to `RAW_STATS` in `scripts/build-data.ts`.

### Icons

Each ultimate has a 96 px icon in `public/stigmas`, named after it. A test fails if one is missing or left over. To extract them again:

1. Copy the `texturepack_skill*.ab` files from the same `patches` folder into `bundles/`.
2. Install the reader with `pip install UnityPy` and, from the working folder of the previous steps, run:

   ```bash
   python3 /path/to/stigma-calculator/tools/extraction/icons.py bundles /path/to/stigma-calculator/public/stigmas
   ```

The scripts only read copies of files. They never modify the game.

## Before publishing

The names, values and icons belong to the owners of the game. The site uses them to identify each ultimate, says that it is an unofficial fan project, and must not be sold. Never include the original game files or descriptions. If the owners ask, remove the icons: the site also works without them.
