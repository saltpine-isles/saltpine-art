// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0 · Copyright 2026 Mechanacor3 (https://github.com/saltpine-isles)
// The art part, for the host of a world (js/host/host.mjs): what a proper design or person is, which of the game's own
// looks a design may stand in for, and those out walking with their games.
import {bases} from './models/bases.mjs'
import {variants} from './models/variants.mjs'
import {made} from './models/storeys.mjs'
import {clean as cleanHouse} from './models/designs.mjs'
import {clean as cleanPerson,isSlot} from './models/people.mjs'
import {Crowd} from './walk/crowd.mjs'
import {place} from './walk/grounds.mjs'
// a look is one of the same building
function fits(slot,d){const m=slot.match(/^(common|nordic|eastern|reed)\/([a-z0-9-]+)\/(\d+)$/),o=m&&variants(m[2],m[1]=='common'?null:m[1])?.[+m[3]];return !o?'The game has no such look':made(d).includes(o.base)||bases[d.base].of?.includes(m[2])||'That design is for a '+bases[d.base].name.toLowerCase()}
export const kit={bases,homes:{clean:cleanHouse,fits},persons:{clean:cleanPerson,fits:k=>isSlot(k)||'The game has no such outfit',what:'person'},crowd:()=>new Crowd(cleanPerson),place}
