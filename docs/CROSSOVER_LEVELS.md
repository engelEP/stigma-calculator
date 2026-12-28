# Stigma Ultimates: levels and crossover points

Extracted from the game files with the patch of 25 December 2026.

## Do all levels exist?

Yes. All 88 ultimates have data for every level, without gaps: 1-50, or 1-45 for tier 3.
Experience only goes up to level 45. Levels 46-50 come from the total level of the awakening skills of that tier:

| Tier    | Base ultimate               | Expert ultimate    | PvP ultimate       |
| ------- | --------------------------- | ------------------ | ------------------ |
| 1 and 2 | +1 at 3, +3 at 10, +5 at 20 | +2 at 30, +5 at 40 | +2 at 50, +5 at 60 |
| 3       | no bonus, maximum 45        |                    |                    |
| 4       | +2 at 65, +5 at 70          |                    |                    |

Experience to reach a level is the same for all: Lv.5: 2,600, Lv.11: 9,500, Lv.17: 21,500, Lv.23: 40,800, Lv.29: 69,900, Lv.35: 109,800, Lv.45: 200,300.

## When does each one surpass its predecessor?

First level of the new ultimate whose value is higher than the predecessor at its **maximum** level.

- _At 100k ATK_: damage or healing per cast with 100,000 Attack.
- _Range_: the same for 5,000 to 500,000 Attack (values in ATK order when some never surpass it).
- _Monster bonus_: level where "damage to monsters" is higher.
- _Per energy_: damage or healing divided by energy cost, at 100,000 Attack.

Not modelled: hits that miss, number of targets, buff uptime, crit, defense, and extra bonuses from awakening skills at Lv.7+.
Priest tier 1 healing is per orb, while tier 2 and later is the total, so that row is not a like-for-like comparison.

### Paladin

| Predecessor             | New                     | Metric | At 100k ATK | Range | Monster bonus | Per energy |
| ----------------------- | ----------------------- | ------ | ----------- | ----- | ------------- | ---------- |
| Heroic Shield           | Expert Heroic Shield    | Damage | 17          | 6-17  | -             | 17         |
| Expert Heroic Shield    | Trampling Taurus        | Damage | 8           | 5-20  | -             | 32         |
| Trampling Taurus        | Expert Trampling Taurus | Damage | 23          | 23    | -             | never      |
| Expert Trampling Taurus | Guardian Judgment       | Damage | 1           | 1     | 1             | 5          |
| Guardian Judgment       | Heroic Soul Swords      | Damage | 5           | 5-6   | 1             | 5          |
| Holy Sanctum            | Earth Fission           | -      | -           | -     | -             | -          |

### Pyromancer, Frostweaver, Ranger

| Predecessor           | New                   | Metric | At 100k ATK | Range | Monster bonus | Per energy |
| --------------------- | --------------------- | ------ | ----------- | ----- | ------------- | ---------- |
| Void Magic            | Expert Void Magic     | Damage | 29          | 21-32 | 30            | 29         |
| Expert Void Magic     | Sagitta Meteor        | Damage | 14          | 11-36 | never         | never      |
| Sagitta Meteor        | Expert Sagitta Meteor | Damage | 32          | 32    | 1             | never      |
| Expert Sagitta Meteor | Light Spell           | Damage | 11          | 8-20  | 25            | 26         |
| Light Spell           | Starlight Thunder     | Damage | 5           | 5-6   | 45            | 5          |
| Call of the Wild      | Angel Judgement       | Damage | 8           | 8-11  | -             | never      |

### Priest

| Predecessor           | New                   | Metric  | At 100k ATK | Range | Monster bonus | Per energy |
| --------------------- | --------------------- | ------- | ----------- | ----- | ------------- | ---------- |
| Word of Prayer        | Expert Word of Prayer | Healing | 5           | 1-5   | -             | 5          |
| Expert Word of Prayer | Bottle of Life        | Healing | 1           | 1     | 1             | 1          |
| Bottle of Life        | Expert Bottle of Life | Healing | 38          | 38-42 | 40            | never      |
| Expert Bottle of Life | Butterfly Radiance    | Healing | 35          | 35    | 40            | never      |
| Butterfly Radiance    | Winged Judgment       | Healing | 35          | 35-36 | 45            | 35         |
| Soothing Word         | Dewiness Pulsate      | Healing | 1           | 1     | -             | 1          |

### Ninja, Asura

| Predecessor           | New                   | Metric | At 100k ATK | Range | Monster bonus | Per energy |
| --------------------- | --------------------- | ------ | ----------- | ----- | ------------- | ---------- |
| Shadow Raid           | Expert Shadow Raid    | Damage | 2           | 2-9   | -             | 2          |
| Expert Shadow Raid    | Nether Phantom        | Damage | never       | never | -             | never      |
| Nether Phantom        | Expert Nether Phantom | Damage | 23          | 2-23  | -             | never      |
| Expert Nether Phantom | Demonic Assassination | Damage | 5           | 2-12  | 1             | 17         |
| Demonic Assassination | Eclipse Grasp         | Damage | 2           | 2-3   | 45            | 2          |
| Chaotic Mist          | Devour Starwheel      | Damage | 23          | 23-26 | -             | never      |

### Berserker, Kensei

| Predecessor               | New                       | Metric | At 100k ATK | Range | Monster bonus | Per energy |
| ------------------------- | ------------------------- | ------ | ----------- | ----- | ------------- | ---------- |
| Blood Strike              | Expert Blood Strike       | Damage | 26          | 15-29 | 40            | 26         |
| Expert Blood Strike       | Lionheart Gravitum        | Damage | 5           | 2-38  | 40            | 26         |
| Lionheart Gravitum        | Expert Lionheart Gravitum | Damage | 23          | 6-26  | 50            | never      |
| Expert Lionheart Gravitum | Molten Demon Zone         | Damage | 5           | 2-12  | 40            | 17         |
| Molten Demon Zone         | Infernal Thunder Prison   | Damage | 5           | 5     | 45            | 5          |
| Frantic Blade             | Lionheart Reign           | Damage | 26          | 26-29 | -             | never      |

### Spirit Master

| Predecessor             | New                     | Metric | At 100k ATK | Range | Monster bonus | Per energy |
| ----------------------- | ----------------------- | ------ | ----------- | ----- | ------------- | ---------- |
| Psychic Scream          | Expert Psychic Scream   | -      | -           | -     | 30            | -          |
| Expert Psychic Scream   | Cat Stargate            | -      | -           | -     | never         | -          |
| Cat Stargate            | Expert Cat Stargate     | Damage | 32          | 29-32 | never         | never      |
| Expert Cat Stargate     | Ultimate Spectral Beast | Damage | 1           | 1-3   | 1             | 14         |
| Ultimate Spectral Beast | Crimson Claw Quake      | Damage | 5           | 1-5   | 45            | 5          |
| Speedy Merge            | Enemy-chaser Meow       | -      | -           | -     | -             | -          |

### Twinstar

| Predecessor           | New                   | Metric | At 100k ATK | Range | Monster bonus | Per energy |
| --------------------- | --------------------- | ------ | ----------- | ----- | ------------- | ---------- |
| Starmoon Light        | Expert Starmoon Light | Damage | 29          | 23-29 | -             | 29         |
| Expert Starmoon Light | Falling Gemini        | Damage | 8           | 5-11  | -             | 32         |
| Falling Gemini        | Expert Falling Gemini | Damage | 23          | 23    | -             | never      |
| Expert Falling Gemini | Shadowlight Waltz     | Damage | 5           | 5-14  | 1             | 20         |
| Shadowlight Waltz     | Twin Radiance Abyss   | Damage | 2           | 2     | never         | 2          |
| Polymorph             | Gemini Light          | Damage | 14          | 14    | -             | never      |
