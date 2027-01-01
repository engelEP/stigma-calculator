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

Used for damage and for healing.

## Crossover level

The first level of the new ultimate whose value is **strictly greater** than the value of the current one at a given level. It is calculated per stat, because power and bonuses do not cross at the same level. The result can be "never".

## Total damage

```text
total = power * (1 + bonus of the ultimate)
```

It compares the ultimates by themselves. Only their values and the attack are used: no other bonus, skill or stat of the player. All of them have a cooldown of 20 seconds, so one use of each is compared and energy is left out.

The multiplication by `1 + bonus` is the one in the formula of damage against monsters found in the game files (`attr_patk_pve` in the table `base_attrs`). The real combat runs on the server, so it could not be checked.

The descriptions of the 21 PvE ultimates that deal damage and grant the bonus were reviewed. In these, a part of the hit may not get the bonus:

| Ultimate                   | Part     | Reason in the text                                                |
| -------------------------- | -------- | ----------------------------------------------------------------- |
| Molten Demon Zone          | 20%      | The bonus comes after the jump                                    |
| Crimson Claw Quake         | 40%      | The bonus comes after the first strike                            |
| Void Magic                 | 100%     | The bonus comes once the charged skill is released                |
| Lionheart Gravitum, Expert | 20%, 18% | The last strike lands when the phalanx, and the bonus, disappears |
| Infernal Thunder Prison    | 15%      | The last strike lands when the arena ends, after its 5 seconds    |
| Shadowlight Waltz          | 1/6      | The attack lasts 6 seconds and the bonus 5                        |
| Cat Stargate, Expert       | 100%     | The bonus is for the companion                                    |

The total applies the bonus to the whole hit, and the page also shows the result if that part does not get it.

## Recommendation

The owned ultimate with the most total damage wins, and the equipped one wins a tie.

- Healing ultimates are compared by their healing, and the ones without power of their own by their bonus.
- Only ultimates measured in the same way are compared: healing is not compared with damage, nor healing per orb with total healing.

The upgrade plan looks for the first level that meets each goal:

| Goal          | Text in the page   | Condition                                                                    |
| ------------- | ------------------ | ---------------------------------------------------------------------------- |
| `power`       | Hits harder?       | More power per cast                                                          |
| `total`       | More total damage? | Higher `total`                                                               |
| `withoutLoss` | Wins in both?      | Power and bonus against monsters both at least equal, and one of them higher |

## Experience

`expToReachLevel[target] - expToReachLevel[current]`, with both limited to level 45. It is the same for every ultimate.

## Reference cases

They must exist as tests. Berserker, _Molten Demon Zone_ (tier 3) against _Infernal Thunder Prison_ (tier 4):

| Case                                                            | Expected   |
| --------------------------------------------------------------- | ---------- |
| Power of Molten at 45, 100,000 attack                           | 10,710,000 |
| Infernal surpasses Molten 45 in power (5,000 to 500,000 attack) | level 5    |
| Infernal equals the monster bonus of Molten 45                  | level 40   |
| Infernal surpasses the monster bonus of Molten 45               | level 45   |
| Infernal equals the monster bonus of Molten 44                  | level 35   |
| Total of Infernal 19 against Molten 45                          | +5.9%      |
| Experience from 17 to 35                                        | 88,300     |
| Experience from 44 to 45                                        | 10,400     |

Other cases:

| Case                                                                                  | Expected |
| ------------------------------------------------------------------------------------- | -------- |
| Ninja: _Nether Phantom_ surpasses _Expert Shadow Raid_ 50 in power                    | never    |
| Twinstar: _Twin Radiance Abyss_ surpasses the monster bonus of _Shadowlight Waltz_ 45 | never    |
| Experience from 44 to 50, where 46 to 50 are a bonus                                  | 10,400   |
