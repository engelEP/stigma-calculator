"""Extract the icon of every ultimate as WebP.

Usage, from the working folder of docs/DATA.md, with UnityPy installed:

    python3 icons.py <folder with the texturepack_skill*.ab files> <output folder>
"""
import re
import sys
import warnings
from pathlib import Path

import UnityPy

from cw import full
from db import table

# The bundles do not say their version; this one reads them correctly.
UnityPy.config.FALLBACK_UNITY_VERSION = '2022.3.2f1'
warnings.simplefilter('ignore')
SIZE = 96
QUALITY = 88

source, output = Path(sys.argv[1]), Path(sys.argv[2])
output.mkdir(parents=True, exist_ok=True)


def slug(name):
    return re.sub(r'[^a-z0-9]+', '-', name.lower()).strip('-')


skills = table('skill_cfg')
wanted = {}
for career, slots in full(table('wake2_energy_skills')).items():
    if career.isdigit():
        for skill_id in slots.values():
            skill = (skills.get(skill_id) or skills[str(skill_id)])()
            wanted.setdefault(skill['spr_name'], set()).add(slug(skill['name']))

# The configuration names a bundle for each icon, but some are in another one.
for bundle in sorted(source.glob('texturepack_skill*.ab')):
    for item in UnityPy.load(str(bundle)).objects:
        if item.type.name != 'Sprite':
            continue
        sprite = item.read()
        for name in wanted.pop(sprite.m_Name, ()):
            image = sprite.image.convert('RGBA').resize((SIZE, SIZE))
            image.save(output / f'{name}.webp', quality=QUALITY)

if wanted:
    sys.exit(f'Icons not found: {sorted(wanted)}')
