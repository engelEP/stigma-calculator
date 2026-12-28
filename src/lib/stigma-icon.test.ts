import { readdirSync } from 'node:fs'
import { expect, it } from 'vitest'
import { GAME_DATA } from '../data/game-data.ts'
import { getStigmaIconFile } from './stigma-icon.ts'

it('has exactly one icon file for every ultimate', () => {
  const expected = new Set(GAME_DATA.stigmas.map(getStigmaIconFile))
  expect(readdirSync('public/stigmas').sort()).toEqual([...expected].sort())
})
