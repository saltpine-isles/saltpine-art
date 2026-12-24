// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0 · Copyright 2026 Mechanacor3 (https://github.com/saltpine-isles)
// The art part, for the board: what js/board/looks.mjs asks for, and the island seen from the side.
import {wear} from '../../js/board/looks.mjs'
import * as A from './board/art.mjs'
import {iconURL,own as crafted,wearing} from './board/pixelset.mjs'
import {bases} from './models/bases.mjs'
import './board/island.mjs'
wear({...A,iconURL,crafted,wearing,bases})
