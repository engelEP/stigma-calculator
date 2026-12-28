import { parseGameData } from './parse-game-data.ts'
import json from './stigmas.json' with { type: 'json' }

export const GAME_DATA = parseGameData(json)
