# Calculations

Ratios are written as in the data: `105` means 10,500% and `0.82` means 82%.

## Level

The player enters the **total** level shown in the game, bonus included: 45 +1 is 46. All values are read at that level.

- Experience reaches level 45. The rest, up to 50, is the "+N" bonus from the awakening skills ([table](CROSSOVER_LEVELS.md#do-all-levels-exist)). Tier 3 has no bonus and stops at 45.
- The part of the total that is a bonus is not known, so the remaining experience is approximate. It is exact when there is no bonus.

## Power per cast

```text
power = coefficient(level) * attack + flat(level)
```

Used for damage and for healing. The ratio per energy point is `power / energyCost`.

## Crossover level

The first level of the new ultimate whose value is **strictly greater** than the value of the current one at a given level. It is calculated per stat, because power and bonuses do not cross at the same level. The result can be "never".

## Is it worth switching earlier?

A new ultimate may hit harder but give a smaller damage bonus against monsters, which also affects the rest of the attacks. For the time the bonus lasts:

```text
total = (power + rest) * (1 + gearBonus + stigmaBonus)
```

Solving for `rest` when both totals are equal gives the break-even point, shown as the share of the damage that must come from the current ultimate:

```text
rest  = (pNew * mNew - pCur * mCur) / (mCur - mNew)     with m = 1 + gearBonus + stigmaBonus
share = pCur / (pCur + rest)
```

| New ultimate                   | Result                       |
| ------------------------------ | ---------------------------- |
| Better in both power and bonus | Always worth it              |
| Worse in both                  | Never worth it               |
| More power, smaller bonus      | Worth it **above** the share |
| Less power, larger bonus       | Worth it **below** the share |

**This is an estimate.** It assumes that:

- bonuses are added together, and also apply to the ultimate itself,
- both bonuses last the same time,
- every hit lands on a single target.

Critical hits, defense, movement and the extra damage from awakening skills at level 7 or higher are not included.

## Recommendation

The estimate assumes that the equipped ultimate deals 30% of the damage and that the player has a permanent bonus of +50% against monsters (`src/domain/assumptions.ts`). The page says so. The share gives `rest`, and with it the `total` of every owned ultimate, which is used to rank them.

- Only ultimates measured in the same way as the equipped one are ranked: healing is not compared with damage, nor healing per orb with total healing.
- Healing ultimates are ranked by healing per cast.
- Ultimates without power of their own are ranked by their bonus against monsters.

The upgrade plan looks for the first level that meets each of three goals:

| Goal          | Text in the page   | Condition                                                                    | Needs the assumptions |
| ------------- | ------------------ | ---------------------------------------------------------------------------- | --------------------- |
| `power`       | Hits harder?       | More power per cast                                                          | No                    |
| `overall`     | More total damage? | Higher `total`                                                               | Yes                   |
| `withoutLoss` | Lose nothing?      | Power and bonus against monsters both at least equal, and one of them higher | No                    |

When other levels are tried in the comparison, the damage of the other attacks stays as it is at the real levels of the player (`getOverallGain`).

`power` and `withoutLoss` are exact comparisons of game data. Only `overall` depends on the assumptions.

## Experience

`expToReachLevel[target] - expToReachLevel[current]`, with both limited to level 45. It is the same for every ultimate.

## Reference cases

They must exist as tests. Berserker, _Molten Demon Zone_ (tier 3) against _Infernal Thunder Prison_ (tier 4):

| Case                                                                        | Expected   |
| --------------------------------------------------------------------------- | ---------- |
| Power of Molten at 45, 100,000 attack                                       | 10,710,000 |
| Infernal surpasses Molten 45 in power (5,000 to 500,000 attack)             | level 5    |
| Infernal equals the monster bonus of Molten 45                              | level 40   |
| Infernal surpasses the monster bonus of Molten 45                           | level 45   |
| Infernal equals the monster bonus of Molten 44                              | level 35   |
| Break-even share, Molten 44 and Infernal 17, 100,000 attack, gear bonus 0.5 | 45%        |
| Experience from 17 to 35                                                    | 88,300     |
| Experience from 44 to 45                                                    | 10,400     |

Other cases:

| Case                                                                                  | Expected |
| ------------------------------------------------------------------------------------- | -------- |
| Ninja: _Nether Phantom_ surpasses _Expert Shadow Raid_ 50 in power                    | never    |
| Twinstar: _Twin Radiance Abyss_ surpasses the monster bonus of _Shadowlight Waltz_ 45 | never    |
| Experience from 44 to 50, where 46 to 50 are a bonus                                  | 10,400   |
