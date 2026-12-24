// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0 · Copyright 2026 Mechanacor3 (https://github.com/saltpine-isles)
// The buildings of the Modelled style: the paintings in art/buildings and art/culture, rebuilt from what the workshop
// has. Plain designs, as anybody could make on the bench: patterns, colours and things, nothing drawn by hand.
//   variants(id, culture)     every look of a picture of the board, in the order of the painted ones, or null
//   withTrade(design, trade)  the same house with the things of its people's trade about it
//   withMore(design, n, culture)  the same house with some small thing of its own, 1 to MORE (0: as it is)
// Both give the same objects every time. The board picks list[v % length], and v is kept with each building:
// ADDING TO OR SHORTENING A LIST CHANGES EVERYBODY'S HOUSES. Changing what a look is made of does not.
import * as D from './designs.mjs'
import {room,steps,meet,standing} from './designs.mjs'
import * as A from './assets.mjs'
import {bases,settleOn} from './bases.mjs'

const kit={things:{...D.things,...A.things},patterns:{...D.patterns,...A.patterns}},{things}=kit
// a design from a few words. roof, wall: a pattern, or pattern:paint. ground: likewise. own: faces that differ.
// list: 'door s .5 0 leaf' on a wall (kind, face, along, height, paint), 'veg 1.2 1.7 0 leaf' elsewhere (kind, x, y,
// eighths of a turn, paint), with ; between. ~ keeps what the building starts with; '~ wall sea clay' only what is
// on its walls, windows in sea and doors in clay
const face=t=>{const [pat,mat]=t.split(':');return mat&&mat!=kit.patterns[pat].mat?{pat,mat}:{pat}}
export function read(base,list){
 return list.split(';').map(t=>t.trim().split(/\s+/)).filter(t=>t[0]).flatMap(([k,a,b,c,mat,pat])=>{
  if(k=='~')return structuredClone(bases[base].start).filter(o=>!a||things[o.k].on==a).map(o=>/window|shutters|round/.test(o.k)&&b&&b!='-'?{...o,mat:b}:/door|gate|porch/.test(o.k)&&c?{...o,mat:c}:o)
  if(!things[k])throw Error('No such thing: '+k)
  const o=things[k].on=='wall'?{k,side:a,f:+b,z:+(c||0)}:{k,x:+a,y:+b,t:+(c||0)};if(mat&&mat!='-')o.mat=mat;if(pat)o.pat=pat;return [settleOn(base,o,kit)]
 })
}
let folk=null // whose look is being made: they have shapes of their own (bases.mjs)
function make(name,base,roof,wall,ground,list,own={}){
 if(folk&&Object.hasOwn(bases,base+'-'+folk))base+='-'+folk
 const faces={};for(const [k,F] of Object.entries(bases[base].faces)){const p=own[k]??(k=='g'?ground:F.kind=='roof'?roof:F.kind=='wall'?wall:null);if(p)faces[k]=face(p)}
 return {base,name,by:'',job:'any',faces,things:read(base,list).map(o=>settleOn(base,o,kit))}
}
const L=(...a)=>()=>make(...a)

// --- homes: a c d e f are timber, b g stone ----------------------------------------------------------
const cottage={ // walls .45–1.55 by .55–1.4, so the front yard is deep and the right one narrow
 a:L('Thatched cottage','house-0','straw','plank','earth','door s .5 0 leaf; window s .17 5; window s .83 5; window e .5 5; window n .3 5; round e .5 20 gold; chimney 1.05 .85; veg 1.35 1.72 0; firewood .62 1.52; hedge 1.78 .95 2 rose'),
 c:L('Slate cottage','house-0','slate','tarred','gravel','door s .5 0 clay; window s .17 5; window s .83 5; window e .7 5; window n .7 5; round e .5 20 gold; chimney 1.15 .85; net .28 1.62 0; pot 1.7 1.42; rowboat 1.42 1.76 0 lime; oars e .2 2'),
 d:L('Turf cottage','house-0','turf','log','earth','door s .5 0 sea; window s .17 5; window s .83 5; window e .5 5; window n .5 5; round e .5 20 gold; chimney 1.15 .85; firewood .6 1.52; sawhorse 1.76 1.45 1; stump 1.6 1.8'),
 e:L('White cottage','house-0','straw:gold','lime','earth','door s .5 0 leaf; vine s .3; vine s .7; window s .13 5; window s .88 5; window e .5 5; window n .4 5; round e .5 20 sea; chimney 1.1 .85; hives .3 1.55; bench 1.4 1.5'),
 f:L('Shingled cottage','house-0','clay:wood','board:earth','earth','door s .5 0 leaf; window s .17 5; window s .83 5; window e .5 5; window n .5 5; round e .5 20 gold; chimney 1.05 .85; barrel 1.66 1.5; clothes 1.76 .95 2 lime; stonewall .4 .2; stonewall .95 .2; stonewall 1.5 .2'),
 b:L('Stone bothy','house-0','turf','stone','earth','door s .5 0 clay; window s .17 5 stone; window s .83 5 stone; window e .5 5 stone; window n .5 5 stone; chimney 1.15 .85; crate .3 1.55; planks .45 1.75 0 earth; bush 1.75 1.5 0 plum'),
 g:L('Dark stone cottage','house-0','slate','stone','sand','door s .5 0 sea; window s .17 5; window s .83 5; window e .5 5; window n .5 5; chimney 1.35 .85; barrel .32 1.45; tub 1.3 1.55 0 clay; hedge 1.75 1 2'),
}
const town={ // walls .35–1.65 by .42–1.4
 a:L('Framed townhouse','house-1','clay','frame','pave','door s .5 0 leaf; window s .2 5; window s .8 5; flowerbox s .8 1 apple; dormer 1 1.2; window e .3 5; window e .7 5; round e .5 28 gold; window n .3 6; window n .7 6; window w .5 6; chimney 1.05 .75; barrel .3 1.55; fence .36 1.93; fence 1.64 1.93; bench 1.4 1.55'),
 c:L('Blue boarded townhouse','house-1','clay','board:slate','cobble','door s .5 0 leaf; porch s .5 14 clay; window s .17 6 lime; window s .83 6 lime; dormer 1 1.2; window e .3 6 lime; window e .7 6 lime; window n .3 6 lime; window n .7 6 lime; window w .5 6 lime; chimney .6 .8; fence .36 1.93; fence 1.64 1.93; barrel .55 1.55; crate 1.45 1.55; anchor 1.82 1.2 2'),
 d:L('Log townhouse','house-1','clay','log:wood','pave','door s .5 0 clay; window s .18 4 gold; window s .82 4 gold; vine e .5; plaque s .5 14 gold; window e .3 5 gold; window e .7 5 gold; window e .5 24 gold; window n .3 6 gold; window n .7 6 gold; horns .3 .9; horns 1.7 .9; chimney 1.35 .75; barrel 1.8 1.5',{e:'log',w:'log'}),
 e:L('White townhouse','house-1','clay','lime','flowers','door s .5 0 slate; shutters s .18 6 slate; shutters s .82 6 slate; shutters e .5 6 slate; window e .5 24 slate; shutters n .3 6 slate; shutters n .7 6 slate; shutters w .5 6 slate; chimney .65 .8; tree .27 1.7; fence 1.6 1.93 0 lime; hedge 1.4 1.55 0 rose; steps 1.05 1.7 2'),
 f:L('Yellow townhouse','house-1','clay','lime:gold','cobble','door s .5 0 sea; flowerbox s .2 11 rose; flowerbox s .8 11 rose; window s .2 15 lime; window s .8 15 lime; window s .18 3 lime; window s .82 3 lime; window e .3 14 lime; window e .7 5 lime; round e .5 28 lime; window n .3 6 lime; window n .7 6 lime; window w .5 6 lime; chimney 1.4 .75 0 clay brick; planks 1.4 1.6; hedge .4 1.55 0'),
 b:L('Fieldstone townhouse','house-1','slate','stone','cobble','archdoor s .5 0 clay; window s .17 6 lime; window s .83 6 lime; dormer .75 1.2 0 slate; lantern s .7 7; window e .5 6 lime; window e .5 24 lime; window n .3 6 lime; window n .7 6 lime; window w .5 6 lime; chimney 1.4 .75; bush 1.5 1.66 0 plum; tub .5 1.6 0 plum'),
 g:L('Ashlar townhouse','house-1','slate','ashlar','cobble','door s .5 0 wood; shutters s .18 6 sea; shutters s .82 6 sea; dormer 1 1.2 0 slate; round e .5 26 gold; shutters e .5 6 sea; window n .3 6; window n .7 6; window w .5 6; chimney .6 .8; pipe 1.45 .8; fence .36 1.93; fence 1.64 1.93; barrel .4 1.55; hedge 1.55 1.6'),
}
const upper=(trim,k='window')=>k+' s .2 22 '+trim+'; '+k+' s .8 22 '+trim+'; window s .5 23 '+trim+'; '+k+' n .2 22 '+trim+'; '+k+' n .8 22 '+trim+'; window n .5 23 '+trim+'; '
const lower=(trim,k='window')=>k+' s .2 8 '+trim+'; '+k+' s .8 8 '+trim+'; window n .2 8 '+trim+'; window n .8 8 '+trim+'; window n .5 8 '+trim+'; '
const ends=(trim,k='window')=>['e','w'].map(s=>k+' '+s+' .3 9 '+trim+'; '+k+' '+s+' .7 9 '+trim+'; '+k+' '+s+' .3 23 '+trim+'; '+k+' '+s+' .7 23 '+trim+'; ').join('')
const merchant={ // walls .33–1.67 by .37–1.45 on a plinth
 a:L('Merchant’s house','house-2','clay:slate','ashlar','pave','archdoor s .5 0 leaf; '+upper('sea','shutters')+lower('sea','shutters')+ends('sea')+'dormer .7 1.2 0 slate; dormer 1.3 1.2 0 slate; chimney 1 .85; stonewall .33 1.92; stonewall 1.67 1.92; tub .5 1.68 0 apple; hedge 1.5 1.62 0 leaf'),
 b:L('Limestone house','house-2','slate','ashlar:lime','pave','archdoor s .5 0 clay; '+upper('lime')+lower('lime')+ends('lime')+'chimney .5 .85; chimney 1.5 .85; hedge .35 1.92; hedge 1.65 1.92; hedge 1.92 1.6 2; hedge .08 1.6 2; vine e .5'),
 c:L('Blue boarded house','house-2','slate','board:slate','cobble','archdoor s .5 0 leaf; '+upper('leaf','shutters')+lower('leaf','shutters')+ends('lime')+'chimney .55 .85; cupola 1.2 .9 0 slate; anchor 1.75 1.7 1; hedge .35 1.62 0; barrel .7 1.65'),
 d:L('Log merchant’s house','house-2','slate','log:gold','pave','archdoor s .5 0 clay; '+upper('gold')+lower('gold')+ends('gold')+'horns .26 .9; horns 1.74 .9; chimney 1.4 .8; cart 1.6 1.78; tub .55 1.68 0 plum'),
 e:L('White house with a garden','house-2','slate','lime:lime','pave','archdoor s .5 0 sea; '+upper('sea','shutters')+lower('sea')+ends('sea')+'chimney .55 .85; stonewall .33 1.92; hedge .45 1.62 0 rose; vine e .5; fountain 1.6 1.72'),
 f:L('Brick house','house-2','slate','brick','cobble','archdoor s .5 0 slate; '+upper('lime')+lower('lime')+ends('lime')+'chimney 1.45 .85 0 clay brick; chimney .55 .85 0 clay brick; barrel .3 1.62; crate 1.7 1.7; cartwheel e .5 2',{e:'lime:gold',w:'lime:gold'}),
 g:L('House with a walled yard','house-2','shingle:slate','lime','pave','archdoor s .5 0 wood; '+upper('slate','shutters')+lower('slate')+ends('slate')+'dormer .7 1.2 0 slate; dormer 1.3 1.2 0 slate; chimney .5 .8; chimney 1.5 .8; crate .3 1.62; stonewall .33 .1; stonewall 1 .1; stonewall 1.67 .1'),
}

// --- the Vikings: logs, turf, tar, crossed gable boards, painted shields -------------------------------
const nCottage=[
 L('Viking cottage','house-0','shingle:stone','plank:gold','cobble','door s .5 0 wood; shield s .22 6 apple; shield s .78 6 sea; window e .5 5; window n .3 5; horns .45 .9; horns 1.55 .9; chimney 1.3 .85; barrel .32 1.5; stump 1.5 1.75; bush 1.78 1.45 0 lime'),
 L('Turf longhouse','house-0','turf','log:gold','earth','door s .3 0 leaf; window s .65 5; shield s .87 6 apple; window e .5 5; round e .5 20 gold; window n .5 5; horns .45 .9; horns 1.55 .9; chimney .9 .85; firewood 1.45 1.52; barrel .3 1.5'),
 L('Tarred cottage','house-0','straw','tarred','cobble','door s .5 0 clay; window s .17 5 gold; shield s .8 6 sea; window e .5 5 gold; plaque e .5 21 clay; window n .5 5 gold; horns .45 .9; horns 1.55 .9; chimney 1.25 .85; stone .3 1.6; bench 1.45 1.5'),
 L('Boarded cottage','house-0','slate','board','earth','door s .7 0 sea; window s .3 5 clay; shield e .28 6 apple; window e .65 5 clay; window n .3 5 clay; horns .45 .9; horns 1.55 .9; chimney .7 .85; fish 1.76 1.35 2; barrel .32 1.5'),
 L('Red cottage','house-0','turf','plank:clay','cobble','door s .5 0 gold; window s .17 5 gold; window s .83 5 gold; shield e .5 6 gold; window n .5 5 gold; horns .45 .9; horns 1.55 .9; chimney 1.15 .85; planks .45 1.6; firebasket 1.55 1.7'),
]
const nTown=[
 L('Viking townhouse','house-1','shingle:stone','log:gold','cobble','door s .5 0 wood; window s .2 6; window s .8 6; dormer 1 1.2 0 thatch; shield e .5 24 sea; shield e .28 9 apple; window e .7 6; window n .3 6; window n .7 6; window w .5 6; horns .35 .9; horns 1.65 .9; chimney .6 .8; stump 1.42 1.72; bush 1.78 1.6 0 lime'),
 L('Turf townhouse','house-1','turf','board:wood','earth','archdoor s .5 0 leaf; window s .18 6 gold; window s .82 6 gold; plaque s .5 18 clay; shield e .5 24 apple; window e .3 6 gold; window e .7 6 gold; window n .3 6 gold; window n .7 6 gold; horns .35 .9; horns 1.65 .9; chimney 1.4 .8; firewood .45 1.55; barrel 1.55 1.55'),
 L('Tarred townhouse','house-1','slate','tarred','cobble','archdoor s .5 0 clay; shutters s .18 6 clay; shutters s .82 6 clay; banner e .5 9 clay; window e .2 6 gold; window e .8 6 gold; window n .3 6 gold; window n .7 6 gold; horns .35 .9; horns 1.65 .9; chimney .65 .8; stone .3 1.65; bench 1.5 1.55'),
 L('Red townhouse','house-1','straw','plank:clay','earth','archdoor s .5 0 gold; window s .18 6 gold; window s .82 6 gold; dormer 1 1.2 0 thatch; shield e .5 24 gold; window e .3 6 gold; window e .7 6 gold; window n .3 6 gold; window n .7 6 gold; window w .5 6 gold; horns .35 .9; horns 1.65 .9; chimney 1.4 .8; fence .36 1.93; fence 1.64 1.93; hay 1.5 1.62'),
 L('Framed longhouse','house-1','straw','frame:thatch','cobble','archdoor s .5 0 wood; window s .24 6; window s .78 6; shield s .5 19 sea; shield e .28 7 apple; shield e .72 7 sea; window e .5 24; window n .3 6; window n .7 6; horns .35 .9; horns 1.65 .9; chimney 1 .8; planks .45 1.62; barrel 1.6 1.55'),
]
const nCottageStone=L('Viking stone cottage','house-0','shingle:stone','stone','cobble','door s .5 0 wood; shield s .22 6 apple; shield s .78 6 sea; window e .5 5; window n .3 5; horns .45 .9; horns 1.55 .9; chimney 1.3 .85; barrel .32 1.5; stump 1.5 1.75; bush 1.78 1.45 0 lime')
const nTownStone=L('Viking stone townhouse','house-1','shingle:stone','stone','cobble','archdoor s .5 0 wood; window s .18 6; window s .82 6; dormer 1 1.2 0 thatch; shield e .5 24 sea; window e .3 6; window e .7 6; window n .3 6; window n .7 6; window w .5 6; horns .35 .9; horns 1.65 .9; chimney .6 .8; fence .36 1.93; fence 1.64 1.93; stump 1.45 1.65; bush 1.8 1.55 0 lime')
const nMerchant=L('Jarl’s house','house-2','shingle:stone','log','pave','archdoor s .5 0 wood; '+upper('wood')+lower('wood')+'dormer .7 1.2 0 wood; dormer 1.3 1.2 0 wood; shield e .5 40 apple; window e .3 9; window e .7 9; window e .3 23; window e .7 23; window w .3 23; window w .7 23; horns .26 .9; horns 1.74 .9; stonewall .33 .1; stonewall 1 .1; stonewall 1.67 .1; banners .5 1.7 0 clay; banners 1.5 1.7 0 sea')

// --- the houses of the eastern and the reed towns -------------------------------------------------------
const eHouse=(wall,name)=>[
 L(name+' cottage','house-0','clay:slate',wall,'gravel','door s .5 0 clay; window s .17 5 clay; window s .83 5 clay; round e .5 7 clay; window n .5 5 clay; chimney 1.35 .85; barrel .32 1.45; stonelamp 1.4 1.6; pinetree 1.78 1.3; fence .3 1.93 0 thatch'),
 L(name+' townhouse','house-1','clay:slate',wall,'gravel','door s .5 0 clay; window s .18 6 clay; window s .82 6 clay; dormer 1 1.2 0 slate; round e .5 22 clay; window e .3 6 clay; window e .7 6 clay; window n .3 6 clay; window n .7 6 clay; window w .5 6 clay; chimney .6 .8; fence .36 1.93 0 thatch; fence 1.64 1.93 0 thatch; barrel .4 1.55; pinetree 1.72 1.62; lantern s .66 6 clay'),
]
const eStone=eHouse('stone','Eastern stone'),eTown=eHouse('frame','Eastern')
const eMerchant=L('Eastern merchant’s house','house-2','clay:slate','frame','gravel','archdoor s .5 0 clay; '+upper('clay')+lower('clay')+'round e .5 38 clay; window e .3 9 clay; window e .7 9 clay; window e .3 23 clay; window e .7 23 clay; window w .3 9 clay; window w .7 9 clay; window w .3 23 clay; window w .7 23 clay; dormer .7 1.2 0 slate; dormer 1.3 1.2 0 slate; chimney .7 .8; stonelamp .45 1.75; pinetree 1.7 1.75; hedge 1.67 .1')
const rCottage=L('Reed cottage','house-0','straw:earth','plank','sand','door s .5 0 leaf; window s .17 5; window s .83 5; banner e .3 1 sea; window e .7 5; window n .5 5; chimney 1.35 .85; barrel .32 1.45; banners 1.4 1.65 0 sea; bush 1.78 1.45; stone .3 1.8')
const rTown=L('Reed townhouse','house-1','straw','plank:earth','sand','door s .5 0 wood; window s .18 6; window s .82 6; dormer 1 1.2 0 thatch; banner e .5 9 sea; window e .2 6; window e .8 6; window n .3 6; window n .7 6; window w .5 6; fence .36 1.93; fence 1.64 1.93; bush 1.45 1.65; clothes 1.84 .9 2 sea; barrel .4 1.55')
const rMerchant=L('Reed merchant’s house','house-2','straw:earth','plank:earth','sand','archdoor s .5 0 wood; '+upper('wood')+lower('wood')+'banner e .5 18 clay; window e .2 9; window e .8 9; window w .3 9; window w .7 9; window w .3 23; window w .7 23; dormer .7 1.2 0 thatch; dormer 1.3 1.2 0 thatch; banners .45 1.72 0 sea; banners 1.6 1.72 0 clay; bush 1.8 1.1')

// --- everything that is not a home -----------------------------------------------------------------------
// what each works with and what stands about it, the same wherever it is; its walls and roof by its people's ways
const farm='~ wall $t $d; fence .3 1.95; fence 1.7 1.95; ',shed='~ wall $t $d; '
const works={
 bakery:['workshop',shed+'chimney .6 .6 0 clay brick; oven 1.7 1.5; sacks .3 1.5; crate 1.1 1.4'],
 weaver:['workshop',shed+'chimney .6 .6; loom 1.6 1.42; clothes .8 1.78 0 plum; cloth .28 1.45'],
 knitter:['workshop',shed+'chimney .6 .6; cloth 1.6 1.4 0 lime; dressstand .25 1.4 0 rose; clothes .8 1.78 0 rose; bench 1.08 1.35; tub 1.78 1.75 0 rose'],
 dairy:['workshop',shed+'chimney .6 .6; churns 1.55 1.35 0 stone; churns .25 1.5 0 stone; barrel 1.12 1.42; bush 1.75 1.72'],
 cabinet:['workshop',shed+'chimney .6 .6; sawhorse .75 1.72; planks 1.5 1.75; bench 1.08 1.3; crate 1.88 1.35; crate .2 1.4'],
 toolsmith:['workshop',shed+'chimney .6 .6; forge 1.6 1.4; anvil 1.05 1.6; grindstone .3 1.6; firewood 1.08 1.32'],
 refinery:['workshop',shed+'chimney 1.05 .6; vats 1.58 1.4 0 clay; sacks .28 1.55; jars 1.08 1.4'],
 smelter:['workshop','window s .2 9 $t; window n .3 7 $t; window n .7 7 $t; window w .5 7 $t; door as .5 0 $d; waterwheel .8 1.45; chimney 1.1 .6; kiln 1.7 1.55; coal 1.2 1.82'],
 artisan:['house-1','door s .22 0 $d; awning s .7 15 apple; window s .55 4 $t; window s .85 4 $t; window e .3 6 $t; window e .7 6 $t; window e .5 24 $t; window n .3 6 $t; window n .7 6 $t; window w .5 6 $t; dormer 1 1.2 0 thatch; chimney .6 .8; tub .35 1.55 0 rose; bench 1.3 1.6; dressstand 1.78 1.6 0 plum; barrel 1.82 1.2'],
 grainfarm:['barn',farm+'haystack 1.72 .55; ladder e .5 0; cart 1.5 1.72; stump .3 1.6'],
 cottonfarm:['barn',farm+'porch s .5 18 $t; sacks 1.4 1.65 0 lime; hay 1.72 .6 0 lime; hay 1.72 .9 0 lime; tree .24 1.62'],
 canefarm:['barn',farm+'sheaves 1.72 .5 0 leaf; sheaves 1.72 .85 0 leaf; cart 1.5 1.72; barrel .25 1.5'],
 sheepfarm:['barn',farm+'sheep 1.72 .8 2; sheep 1.45 1.65; trough .3 1.6 0 stone'],
 goatfarm:['barn',farm+'churns .25 1.5 0 stone; hay 1.75 .5; sheep 1.5 1.65 0 earth; bench 1.72 1.3 2'],
 pigfarm:['barn',farm+'pig 1.45 1.68; pig 1.72 .8 2; trough .3 1.6; crate 1.75 1.35'],
 ranch:['barn',farm+'haystack 1.72 .5; cart 1.5 1.72; trough .3 1.6; ladder e .5 0'],
 warehouse:['warehouse',shed+'crate 1.55 1.65; crate 1.78 1.72; barrel .25 1.65; sacks .4 1.85'],
 'warehouse-2':['warehouse',shed+'crate 1.55 1.65; crate 1.78 1.72; barrel .25 1.65; barrel .45 1.68; anchor 1.75 1.92'],
 'warehouse-3':['warehouse',shed+'crate 1.5 1.65; crate 1.73 1.65; crate .25 1.65; barrel .48 1.65; sacks 1.75 1.86'],
 hall:['hall',shed+'stonewall .3 2.92; stonewall .85 2.92; stonewall 2.15 2.92; stonewall 2.7 2.92; stonewall .08 2.6 2; stonewall 2.92 2.6 2; cart 2.3 2.3; crate .8 1.85; tub 2.2 1.8 0 gold; bench .6 2.4'],
 chapel:['chapel',shed+'stonewall .33 1.92; stonewall 1.67 1.92; stonewall .08 1.6 2; stonewall 1.92 1.6 2; tub .75 1.7 0 gold; tub 1.6 1.7 0 rose'],
 tavern:['tavern',shed+'chimney 1.4 .6; table 1.5 1.72; bench .3 1.5; barrel 1.84 1.2'],
 outpost:['outpost',shed+'crate 1.6 1.4; crate 1.8 1.55; fence .3 1.95; fence 1.7 1.95; barrel .25 1.7; notice 1.45 1.72'],
 'logger-pine':['lodge','door s .3 0 $d; window s .72 5 $t; window n .5 5 $t; window e .5 5 $t; pinetree .79 .78; stump .33 .9'],
 'logger-oak':['lodge','door s .3 0 $d; window s .72 5 $t; tools n .5 3; window e .5 5 $t; tree .75 .75; stump .33 .9'],
 'logger-birch':['lodge','door s .3 0 $d; window s .72 5 $t; window n .5 5 $t; tree .75 .75 0 gold; stump .33 .9'],
 'logger-palm':['lodge','door s .3 0 $d; window s .72 5 $t; window n .5 5 $t; window e .5 5 $t; firewood .76 .7; stump .33 .9'],
 'fishery-pier':['fishery',shed+'fish 1.6 .14; barrel 1.15 .46; pot 1.78 .44; rowboat 1.42 .82'],
 shipyard:['boathouse',shed+'crane 2.4 .75; planks 2.05 .5; rowboat 1.95 1.53 0 earth; sawhorse .55 1.6; planks .4 1.85; barrel .15 1.3'],
 apiary:['lodge','window s .5 4 $t; window n .5 4 $t; window e .5 4 $t; hives .2 .78; hives .5 .78; hives .8 .78'],
}
const titles={bakery:'Bakery',weaver:'Weaver’s',knitter:'Knitter’s',dairy:'Dairy',cabinet:'Cabinetmaker’s',toolsmith:'Toolsmith’s',refinery:'Sugar house',smelter:'Smelter',artisan:'Artisan’s shop',grainfarm:'Grain farm',cottonfarm:'Cotton farm',canefarm:'Cane farm',sheepfarm:'Sheep farm',goatfarm:'Goat farm',pigfarm:'Pig farm',ranch:'Ranch',warehouse:'Warehouse','warehouse-2':'Large warehouse','warehouse-3':'Great warehouse',hall:'Hall',chapel:'Chapel',tavern:'Tavern',outpost:'Outpost','logger-pine':'Pine lodge','logger-oak':'Oak sawmill','logger-birch':'Birch camp','logger-palm':'Palm lodge','fishery-pier':'Fishing pier',shipyard:'Shipyard',apiary:'Apiary'}
// how the European ones are dressed: roof, walls, ground, windows, doors; more: added to the list, own: single faces
const common={
 bakery:[['clay','brick','pave','wood','leaf']],weaver:[['slate','lime','pave','slate','leaf']],knitter:[['clay','stone','pave','wood','leaf']],dairy:[['turf','lime','earth','slate','sea']],
 cabinet:[['slate','board','earth','wood','sea']],toolsmith:[['shingle','board','earth','wood','wood']],refinery:[['shingle','stone','cobble','wood','wood']],smelter:[['shingle','stone','cobble','wood','wood']],
 artisan:[['shingle:plum','lime','pave','slate','clay']],
 grainfarm:[['shingle','plank:clay','earth','lime','wood'],['shingle','stone','earth','wood','wood']],cottonfarm:[['shingle','plank:lime','earth','leaf','leaf'],['shingle','plank:clay','earth','lime','wood']],
 canefarm:[['straw','plank:clay','earth','lime','wood'],['shingle','plank:clay','sand','lime','wood']],sheepfarm:[['slate','stone','earth','wood','sea']],goatfarm:[['clay','lime','earth','wood','clay']],
 pigfarm:[['turf','stone','earth','wood','wood']],ranch:[['straw:gold','plank:clay','sand','lime','wood']],
 warehouse:[['slate','plank','cobble','wood','leaf'],['slate','stone','cobble','wood','clay'],['slate','board','cobble','wood','wood',{e:'plank:clay',w:'plank:clay'}]],
 'warehouse-2':[['slate','stone:stone','cobble','wood','wood']],'warehouse-3':[['copper','brick','cobble','lime','slate']],
 hall:[['slate','frame','cobble','slate','leaf']],chapel:[['slate','lime','pave','gold','sea']],tavern:[['clay','frame','pave','wood','leaf']],outpost:[['shingle','frame','earth','wood','wood',Object.fromEntries([...'snew'].map(s=>['t'+s,'stone']))]],
 'logger-pine':[['shingle','log','earth','wood','wood']],'logger-oak':[['shingle','board','earth','wood','wood']],'logger-birch':[['straw:lime','board','earth','wood','wood']],'logger-palm':[['straw','log','sand','sea','leaf']],
 'fishery-pier':[['slate','plank:clay','earth','wood','leaf']],shipyard:[['slate','board:clay','earth','lime','wood']],apiary:[['clay','log','flowers','wood','wood']],
}
// the ways of the others: the same five, and what they set on a gable or in a yard, by the shape of the building
const spot={workshop:'.15 1.78',barn:'.13 1.15',warehouse:'.7 1.88',tavern:'.7 1.72',chapel:'.35 1.7',hall:'1.05 2.35',boathouse:'.2 1.6','house-1':'.8 1.82'}
const shield={workshop:'w .5 18',barn:'n .5 7',warehouse:'us .5 30',tavern:'s .5 19',chapel:'ts .5 20',hall:'e .5 32',lodge:'w .5 3',fishery:'s .5 14',boathouse:'s .5 28','house-1':'e .5 34'}
const ways={
 nordic:{name:'Viking',faces:['turf','log:gold','earth','wood','wood'],more:b=>shield[b]?'shield '+shield[b]+' apple':'',but:{hall:['shingle:stone','frame','cobble','wood','wood'],chapel:['shingle:stone','plank:gold','earth','wood','wood'],tavern:['shingle:stone','plank:gold','cobble','wood','wood'],warehouse:['shingle:stone','plank:gold','earth','wood','wood'],outpost:['shingle:stone','plank:gold','earth','wood','wood']}},
 eastern:{name:'Eastern',faces:['clay:slate','frame','earth','clay','clay'],more:b=>spot[b]?'stonelamp '+spot[b]:'',but:{hall:['clay:slate','frame','gravel','clay','clay'],chapel:['clay:slate','lime','gravel','clay','clay'],tavern:['clay:slate','frame','gravel','clay','clay'],'fishery-pier':['clay:slate','screen','earth','clay','sea'],apiary:['clay:slate','screen','flowers','clay','clay']}},
 reed:{name:'Reed',faces:['straw:earth','plank:thatch','earth','sea','wood'],more:b=>spot[b]?'banners '+spot[b]+' 0 sea':'',but:{hall:['straw','plank:earth','sand','sea','wood'],chapel:['straw','plank:earth','sand','sea','wood'],tavern:['straw','plank:earth','sand','sea','wood'],warehouse:['straw','plank:earth','sand','sea','wood'],outpost:['straw','plank:earth','sand','sea','wood']}},
}
// where a people's own shape wants other things about it
const own={
 'eastern/warehouse':shed+'crate 1.55 1.78; crate 1.8 1.72; barrel .25 1.62','eastern/warehouse-2':shed+'crate 1.55 1.78; crate 1.8 1.72; barrel .25 1.62; barrel .48 1.7; anchor 1.0 1.75','eastern/warehouse-3':shed+'crate 1.55 1.78; crate 1.8 1.72; crate .25 1.65; barrel .48 1.7',
 'eastern/chapel':shed+'pinetree 1.7 1.76; stonewall .33 .1; stonewall 1.67 .1','eastern/dairy':shed+'chimney .6 .6; churns 1.55 1.35 0 stone; churns .25 1.5 0 stone; bush 1.75 1.72',
}
for(const c of ['nordic','eastern','reed']){own[c+'/orchard']=farm+'appletree 1.7 .8; ladder e .5 0; applebaskets 1.42 1.68; press .26 1.62';own[c+'/mill']=shed+'sacks 1.72 1.66; cart 1.72 .8 2';own[c+'/market']='stall .75 1.76 0 $t; stall 2.25 1.76 0 gold; stall 1.05 .95 0 clay; barrel .2 1.3; crate 2.78 1.45'}
const work=(id,name,[roof,wall,ground,trim,door,faces={}],more='')=>()=>{const base=works[id][0],list=own[folk+'/'+id]||works[id][1];return make(name,base,roof,wall,ground,(list+'; '+more).replaceAll('$t',trim).replaceAll('$d',door),faces)}

const looks={
 'house-0':[cottage.a,cottage.c,cottage.d,cottage.e,cottage.f],'house-0-b':[cottage.b,cottage.g],
 'house-1':[town.a,town.c,town.d,town.e,town.f],'house-1-b':[town.b,town.g],
 'house-2':[merchant.a,merchant.b,merchant.c,merchant.d,merchant.e,merchant.f,merchant.g],
 'nordic/house-0':nCottage,'nordic/house-0-b':[nCottageStone],'nordic/house-1':nTown,'nordic/house-1-b':[nTownStone],'nordic/house-2':[nMerchant],
 'eastern/house-0':[eTown[0]],'eastern/house-0-b':[eStone[0]],'eastern/house-1':[eTown[1]],'eastern/house-1-b':[eStone[1]],'eastern/house-2':[eMerchant],
 'reed/house-0':[rCottage],'reed/house-0-b':[rCottage],'reed/house-1':[rTown],'reed/house-1-b':[rTown],'reed/house-2':[rMerchant],
 ...Object.fromEntries(Object.entries(common).map(([id,l])=>[id,l.map(f=>work(id,titles[id],f))])),
 ...Object.fromEntries(Object.entries(ways).flatMap(([c,W])=>Object.keys(works).map(id=>[c+'/'+id,[work(id,W.name+' '+titles[id].toLowerCase(),W.but[id]||W.faces,W.more(works[id][0]))]]))),
}
// a hall of its own shape for each people
looks['nordic/hall']=[L('Viking hall','hall-nordic','turf','log:gold','cobble',
 'archdoor ps .5 0 leaf; door e .5 0 wood; door w .5 0 wood; window s .1 5 gold; window s .27 5 gold; window s .73 5 gold; window s .9 5 gold; window n .2 5 gold; window n .5 5 gold; window n .8 5 gold; shield e .2 5 sea; shield e .8 5 apple; shield e .5 24 gold; shield w .5 24 sea; shield ps .5 18 apple; '
 +'window us .5 38 wood; window un .5 38 wood; horns 1.04 1.25; horns 1.96 1.25; firebasket .75 2.5; banners 1.1 2.66 0 clay; banners 1.9 2.66 0 gold; barrel 2.6 2.3; stonewall .33 2.92; stonewall .85 2.92; stonewall 2.15 2.92; stonewall 2.67 2.92',
 {ps:'plank:gold',us:'plank:clay',un:'plank:clay',ue:'plank:clay',uw:'plank:clay',urs:'shingle',urn:'shingle'})]
looks['eastern/hall']=[L('Eastern hall','hall-eastern','clay:slate','frame','gravel',
 'archdoor s .5 0 clay; round s .13 12 clay; window s .26 13 clay; window s .74 13 clay; round s .87 12 clay; window n .14 12 clay; window n .38 12 clay; window n .62 12 clay; window n .86 12 clay; window e .25 12 clay; window e .75 12 clay; window w .25 12 clay; window w .75 12 clay; '
 +'round us .2 41 gold; round us .5 41 gold; round us .8 41 gold; round un .3 41 gold; round un .7 41 gold; round ue .5 41 gold; round uw .5 41 gold; lantern s .365 10 clay; lantern s .635 10 clay; '
 +'redgate 1.5 2.72; stonelamp 1.05 2.35; stonelamp 1.95 2.35; pinetree .4 2.45; pinetree 2.6 2.45; hedge .33 2.92; hedge .85 2.92; hedge 2.15 2.92; hedge 2.67 2.92')]
looks['reed/hall']=[L('Reed hall','hall-reed','straw:earth','plank:earth','sand',
 'archdoor ms .5 0 sea; window ms .18 12 sea; window ms .82 12 sea; window mn .3 12 sea; window mn .7 12 sea; window me .5 12 sea; window mw .5 12 sea; round s .5 44 gold; plaque s .3 27 clay; plaque s .5 27 sea; plaque s .7 27 clay; round n .5 40 sea; '
 +'banners .75 2.7 0 sea; banners 2.25 2.7 0 clay; carvedpost 1.02 2.72; carvedpost 1.98 2.72; firebasket 1.5 2.82',{s:'board:clay',n:'board:clay'})]
// --- added later: a longer list needs an entry in GREW (rules.mjs), so that the houses that stand keep their look ---
const walls=(t,k='window')=>[.3,.7].flatMap(f=>[9,23].flatMap(z=>['e','w'].map(s=>k+' '+s+' '+f+' '+z+' '+t))).join('; ')+'; '
const jarls=[ // to follow the Jarl's house in nordic/house-2
 L('Turf hall house','house-2','turf','log:gold','cobble','archdoor s .5 0 leaf; '+upper('gold','shutters')+lower('gold')+walls('gold')+'shield e .5 40 sea; dormer 1 1.2 0 thatch; horns .26 .9; horns 1.74 .9; chimney .6 .85; barrel .35 1.65; firewood 1.45 1.65'),
 L('Tarred merchant’s house','house-2','slate','tarred','pave','archdoor s .5 0 clay; '+upper('clay')+lower('clay')+walls('gold')+'shield e .5 40 gold; horns .26 .9; horns 1.74 .9; chimney 1.4 .85; stone .4 1.72; banners 1.55 1.72 0 clay'),
 L('Red merchant’s house','house-2','straw','plank:clay','earth','archdoor s .5 0 gold; '+upper('lime')+lower('lime')+walls('lime')+'shield e .5 40 gold; dormer .7 1.2 0 thatch; dormer 1.3 1.2 0 thatch; horns .26 .9; horns 1.74 .9; chimney 1 .85; fence .33 1.92; fence 1.67 1.92'),
 L('Stone hall house','house-2','turf','stone','cobble','archdoor s .5 0 sea; '+upper('sea','shutters')+lower('gold')+walls('gold')+'shield e .5 40 sea; horns .26 .9; horns 1.74 .9; chimney .55 .85; chimney 1.45 .85; hedge .4 1.66; stonewall 1.67 1.92'),
]
looks['nordic/house-2'].push(...jarls) // those that stood before keep the first (rules.mjs, GREW)
// the eastern and the reed towns had one house of each size; these follow it
const more={
 'eastern/house-0':[
  L('Eastern garden cottage','house-0','clay:pine','lime','flowers','door s .3 0 wood; round s .72 5 wood; window e .5 5 wood; window n .5 5 wood; lantern s .5 7 clay; chimney .8 .85; pond 1.45 1.68; pinetree .3 1.72'),
  L('Paper cottage','house-0','straw','screen','gravel','door s .5 0 clay; round e .5 6 clay; window n .3 5 clay; window n .7 5 clay; stonelamp .38 1.68; bench 1.5 1.52; bush 1.78 1.2'),
 ],
 'eastern/house-1':[
  L('Tea house','house-1','straw','tarred','gravel','archdoor s .5 0 clay; round s .2 6 gold; round s .8 6 gold; lantern e .5 9 clay; window e .3 6 gold; window e .7 6 gold; window n .3 6 gold; window n .7 6 gold; round w .5 14 gold; chimney 1.4 .8; table .45 1.65; hedge 1.55 1.66 0 rose'),
  L('Green-roofed townhouse','house-1','clay:pine','frame','earth','door s .5 0 clay; porch s .5 15 pine; window s .18 6 clay; window s .82 6 clay; dormer .6 1.2 0 pine; dormer 1.4 1.2 0 pine; window e .5 6 clay; window n .3 6 clay; window n .7 6 clay; window w .5 6 clay; chimney 1 .8; stonelamp 1.6 1.7; clothes .42 1.7 0 clay'),
 ],
 'eastern/house-2':[
  L('Green-tiled house','house-2','clay:pine','lime','gravel','archdoor s .5 0 clay; '+upper('clay','round')+lower('clay')+walls('clay')+'lantern e .5 9 clay; chimney 1 .85; stonelamp .42 1.75; stonelamp 1.6 1.75; hedge .4 .12; hedge 1.6 .12'),
  L('Red lacquer house','house-2','slate','plank:clay','pave','archdoor s .5 0 ink; '+upper('gold')+lower('gold')+walls('gold')+'dormer 1 1.2 0 slate; chimney .5 .85; chimney 1.5 .85; banners .42 1.72 0 gold; banners 1.55 1.72 0 gold; stonewall .33 .1; stonewall 1.67 .1'),
  L('Paper-screen house','house-2','clay:slate','screen','flowers','archdoor s .5 0 sea; window s .2 8 clay; window s .8 8 clay; round s .2 23 clay; round s .5 23 clay; round s .8 23 clay; '+'round e .5 38 clay; window e .3 9 clay; window e .7 9 clay; window n .3 8 clay; window n .7 8 clay; window w .5 9 clay; chimney .6 .85; pond 1.55 1.72; hedge .4 1.66'),
  L('Dark timber house','house-2','straw','tarred','gravel','archdoor s .5 0 gold; '+upper('gold')+lower('gold')+walls('gold')+'dormer .7 1.2 0 thatch; dormer 1.3 1.2 0 thatch; chimney 1 .85; stonelamp .42 1.75; hedge 1.55 1.66 0 rose'),
 ],
 'reed/house-0':[
  L('Fisher’s reed hut','house-0','straw','board:sea','sand','door s .5 0 gold; window s .17 5 lime; window s .83 5 lime; oars e .5 4; window n .5 5 lime; fish 1.45 1.7; pot .38 1.62; pot .62 1.72'),
  L('Woven hut','house-0','straw:earth','lime','sand','door s .3 0 sea; window s .72 5 sea; banner e .5 1 clay; window n .5 5 sea; plaque e .5 21 sea; carvedpost .3 1.7; firebasket 1.2 1.7; bush 1.7 1.55'),
 ],
 'reed/house-1':[
  L('Carved townhouse','house-1','straw','log:thatch','earth','archdoor s .5 0 sea; window s .18 6 sea; window s .82 6 sea; plaque s .5 19 clay; window e .3 6 sea; window e .7 6 sea; plaque e .5 24 sea; window n .3 6 sea; window n .7 6 sea; carvedpost .4 1.75; carvedpost 1.6 1.75; hen 1.3 1.75'),
  L('Turquoise townhouse','house-1','straw:earth','plank:sea','sand','door s .5 0 gold; porch s .5 15 thatch; window s .18 6 lime; window s .82 6 lime; dormer 1 1.2 0 thatch; window e .5 6 lime; oars e .5 21; window n .3 6 lime; window n .7 6 lime; window w .5 6 lime; net .42 1.75; rowboat 1.5 1.76'),
 ],
 'reed/house-2':[
  L('Carved merchant’s house','house-2','straw','log:thatch','earth','archdoor s .5 0 clay; '+upper('sea')+lower('sea')+walls('sea')+'plaque e .5 38 clay; carvedpost .4 1.74; carvedpost 1.6 1.74'),
  L('Turquoise merchant’s house','house-2','straw:stone','plank:sea','sand','archdoor s .5 0 gold; '+upper('lime')+lower('lime')+walls('lime')+'dormer .7 1.2 0 thatch; dormer 1.3 1.2 0 thatch; banners .42 1.72 0 gold; rowboat 1.55 1.76'),
  L('White reed house','house-2','straw:earth','lime','sand','archdoor s .5 0 sea; '+upper('sea','shutters')+lower('sea')+walls('sea')+'banner e .5 17 sea; jars .42 1.7; bush 1.72 1.66'),
  L('Feast house','house-2','straw:stone','board:clay','flowers','archdoor s .5 0 sea; '+upper('gold')+lower('gold')+walls('gold')+'banner e .5 17 gold; dormer .7 1.2 0 thatch; dormer 1.3 1.2 0 thatch; cookpot 1.5 1.74'),
 ],
}
for(const [k,l] of Object.entries(more))looks[k].push(...l)
Object.assign(works,{
 mill:['windmill',shed+'sacks 1.72 1.66; sacks 1.3 1.7; millstone .3 1.6 1; cart 1.72 .8 2'],
 market:['market','cupola 1.5 .92; stall .75 1.76 0 $t; stall 2.25 1.76 0 gold; stall 1.05 .95 0 clay; stall 1.95 .95 0 sea; barrel .2 1.3; crate 2.78 1.45'],
 mine:['mine','archdoor s .5 0 $d; orecart .87 .74 2 wood; coal .18 .86'],
 quarry:['quarry','door s .5 0 $d; ladder us .25 0; crane .3 .83'],
})
Object.assign(works,{
 orchard:['barn',farm+'appletree 1.7 .5; appletree 1.7 1.02; ladder e .5 0; applebaskets 1.42 1.68; press .26 1.62'],
 cartwright:['workshop',shed+'chimney .6 .6; cart 1.5 1.72; sawhorse .75 1.74; barrel .2 1.3; cartwheel ae .5 1; firewood 1.08 1.32'],
 glassworks:['glassworks',shed+'sandheap 1.62 1.42; panes .28 1.58; firewood 1.16 1.8; bottles .72 1.72'],
 distillery:['distillery',shed+'chimney .55 .6; still 1.5 1.42; barrel .14 1.6; barrel .14 1.84; bottles .98 1.72'],
})
Object.assign(titles,{cartwright:'Cartwright’s',orchard:'Orchard',glassworks:'Glassworks',distillery:'Distillery'});Object.assign(spot,{glassworks:'.5 1.86',distillery:'.5 1.8'});Object.assign(shield,{glassworks:'w .5 20',distillery:'w .5 22'})
Object.assign(titles,{mill:'Windmill',market:'Market hall',mine:'Mine',quarry:'Quarry'});Object.assign(spot,{outpost:'.6 1.8',windmill:'.3 1.2',market:'1.5 1.8'});Object.assign(shield,{windmill:'s .6 34',outpost:'ts .5 17'})
const plain={cartwright:['clay','board','earth','wood','gold'],orchard:['shingle','plank:gold','flowers','lime','leaf'],glassworks:['clay','brick','sand','lime','sea',{}],distillery:['slate','stone','cobble','lime','clay',{krs:'copper',krn:'copper',kre:'copper',krw:'copper'}],mill:['shingle','stone','earth','wood','wood'],market:['slate','board','cobble','clay','wood'],mine:['shingle','log','earth','wood','wood'],quarry:['shingle','plank','gravel','wood','wood']}
for(const id of Object.keys(plain)){looks[id]=[work(id,titles[id],plain[id])];for(const [c,W] of Object.entries(ways))looks[c+'/'+id]=[work(id,W.name+' '+titles[id].toLowerCase(),W.faces,W.more(works[id][0]))]}
// two who keep the island's books, each with a house of their own
Object.assign(works,{
 bookkeeper:['counting',shed+'chimney .55 .6; desk 1.5 1.42; ledgers 1.14 1.56 0 apple; crate 1.84 1.66; crate .16 1.5; sacks .3 1.78'],
 taxkeeper:['taxhouse',shed+'cupola 1 .79; strongbox 1.62 1.62; scales .36 1.62; stonewall .33 1.93; stonewall 1.67 1.93'],
})
Object.assign(titles,{bookkeeper:'Bookkeeper',taxkeeper:'Tax keeper'});Object.assign(shield,{counting:'n .5 22',taxhouse:'e .5 26'});Object.assign(spot,{counting:'.82 1.84',taxhouse:'.14 1.32'})
{ // roof, walls, ground, windows, doors, single faces, and what one look has beside the rest
 const many={
  bookkeeper:{common:[['clay','frame','pave','wood','leaf',{as:'board',ae:'board',an:'board'}],['slate','brick','cobble','lime','sea',{as:'brick',ae:'brick',an:'brick'}],['shingle','lime','pave','slate','clay',{as:'plank:clay',ae:'plank:clay',an:'plank:clay'}]],
   nordic:[['turf','log:gold','earth','wood','wood'],['shingle:stone','plank:clay','cobble','gold','wood']],eastern:[['clay:slate','frame','gravel','clay','clay'],['clay:pine','screen','pave','wood','sea']],reed:[['straw:earth','plank:thatch','sand','sea','wood'],['straw','board:sea','sand','lime','gold']]},
  taxkeeper:{common:[['slate','brick','pave','stone','wood',{ps:'ashlar',pe:'ashlar',pw:'ashlar'}],['copper','ashlar','cobble','stone','clay',{ps:'lime',pe:'lime',pw:'lime'}],['clay','stone','pave','lime','sea',{ps:'brick',pe:'brick',pw:'brick'}]],
   nordic:[['shingle:stone','stone','cobble','stone','wood',{ps:'log:gold',pe:'log:gold',pw:'log:gold'}],['turf','plank:clay','cobble','lime','wood',{ps:'stone',pe:'stone',pw:'stone'}]],eastern:[['clay:slate','lime','gravel','stone','clay',{ps:'frame',pe:'frame',pw:'frame'}],['clay:pine','brick','pave','lime','gold',{ps:'lime',pe:'lime',pw:'lime'}]],reed:[['straw:earth','plank:earth','sand','stone','wood',{ps:'board:clay',pe:'board:clay',pw:'board:clay'}],['straw','stone','sand','lime','sea',{ps:'plank:thatch',pe:'plank:thatch',pw:'plank:thatch'}]]},
 }
 for(const [id,by] of Object.entries(many))for(const [c,l] of Object.entries(by)){const W=ways[c];looks[W?c+'/'+id:id]=l.map(f=>work(id,W?W.name+' '+titles[id].toLowerCase():titles[id],f,W?W.more(works[id][0]):''))}
 const bell=o=>o.replace('cupola 1 .79; ','');own['nordic/taxkeeper']=bell(works.taxkeeper[1])+'; bell 1 1.8'.replace('1 1.8','.7 1.8');own['reed/taxkeeper']=bell(works.taxkeeper[1])
}
// the game hall: the brightest house in town, and nothing in the way before its door
works.gamehall=['gamehall',shed+'skittles .38 1.62 0 apple; ball .62 1.88; hopscotch 1.6 1.62']
titles.gamehall='Game hall';shield.gamehall='n .5 15'
{const turrets=(wall,roof)=>Object.fromEntries(['t','u'].flatMap(k=>[...'snew'].flatMap(s=>[[k+s,wall],[k+'r'+s,roof]])))
 for(const [c,l] of Object.entries({
  common:[['clay:sea','lime','flowers','clay','clay',turrets('stripe:clay','clay')],['clay:plum','plank:gold','flowers','lime','sea',turrets('stripe:sea','clay:sea')],['clay:gold','frame','flowers','leaf','leaf',turrets('stripe:leaf','clay:leaf')]],
  nordic:[['turf','log:gold','flowers','clay','clay',turrets('plank:clay','shingle:gold')],['shingle:sea','plank:clay','flowers','lime','gold',turrets('stripe:gold','turf')]],
  eastern:[['clay:pine','lime','flowers','clay','clay',turrets('stripe:clay','clay')],['clay:slate','screen','flowers','clay','gold',turrets('plank:clay','clay:gold')]],
  reed:[['straw:gold','board:sea','flowers','lime','clay',turrets('stripe:clay','straw:earth')],['straw:earth','plank:gold','flowers','sea','sea',turrets('board:clay','straw:gold')]],
 })){const W=ways[c];looks[W?c+'/gamehall':'gamehall']=l.map(f=>work('gamehall',W?W.name+' game hall':titles.gamehall,f,c=='nordic'?W.more('gamehall'):''))}
}
const same={'house-2-b':'house-2'} // merchants live in stone in every look
const built=new Map()
export function variants(id,culture=null){
 id=Object.hasOwn(same,id)?same[id]:id
 const key=culture?culture+'/'+id:id;if(!built.has(key)){folk=culture;try{built.set(key,Object.hasOwn(looks,key)?looks[key].map(f=>f()):null)}finally{folk=null}}
 return built.get(key)
}
export const every=()=>Object.keys(looks) // for the check and the review page

// --- trades ---------------------------------------------------------------------------------------------
// what each trade sets out, the most telling first; as much of it as finds room
export const trades={
 smith:['leanto','forge','anvil'],fisher:['fish','net','pot'],weaver:['clothes','cloth','loom'],baker:['oven','sacks','crate'],
 farmer:['hay','barrow','sheaves'],woodcutter:['stump','sawhorse','planks'],miner:['orecart','grindstone','coal'],
}
const dressed=new Map()
// the yard of a design: the places to try, those the board shows best first, and whether something may stand there
function yard(design){
 const B=bases[design.base],[w,h]=B.plot,doors=steps(design),walls=B.blocks.filter(q=>!q.air).map(q=>q.box),old=standing(design)
 const spots=[];for(const y of [h-.18,h-.3,h-.42])for(const x of [w-.4,w-.25,.4,.25,w-.6,.6])for(const t of [0,2])spots.push([x,y,t]);for(const x of [w-.2,.2])for(const y of [.95,1.2,.7,.4])for(const t of [2,0])spots.push([x,y,t])
 const clear=(r,list)=>!doors.some(d=>meet(r,d))&&!list.some(o=>meet(r,room(o)))&&!walls.some(b=>meet(r,[b.x0,b.y0,b.x1,b.y1],.05))
 const place=(k,list)=>{for(const [x,y,t] of spots){const o=settleOn(design.base,{k,x,y,t},kit);if(Math.hypot(o.x-x,o.y-y)<=.2&&clear(room(o),list))return o}return null}
 return {old,place,keep:design.things.filter(o=>things[o.k].on&&!things[o.k].free||!old.includes(o))}
}
export function withTrade(design,trade){
 if(!Object.hasOwn(trades,trade))return design
 let mine=dressed.get(design);if(!mine)dressed.set(design,mine={});if(mine[trade])return mine[trade]
 const {old:all,place,keep}=yard(design),old=all.filter(o=>!trades[trade].includes(o.k)),put=[]
 for(const pass of [old,[]])for(const k of trades[trade]){ // what the house had makes way only if nothing of the trade fits beside it
  if(put.some(o=>o.k==k)||pass!=old&&put.length>1)continue
  const o=place(k,[...pass,...put]);if(o)put.push(o)
 }
 const things_=[...keep,...old.filter(o=>!put.some(q=>meet(room(q),room(o)))),...put]
 return mine[trade]={...design,name:design.name,things:things_}
}

// --- something of its own for every house, so that no street is one house over and over -----------------------
// the first that finds room, and with '+' the next one as well
const more_=[['stone','+bush'],['dormer','tub'],['cart','barrow'],['clothes'],['barrow','+pumpkins'],['firewood','+cat'],['skylight','+bench'],['hen','+trough'],['veg','tub'],['tree','bush'],['nest','+tub'],['barrel','+crate'],['vane','+hives']]
const local={eastern:{stone:'stonelamp',tree:'pinetree',hives:'jars',vane:'jars',cart:'planks'},reed:{stone:'carvedpost',hives:'jars',vane:'gull',tree:'fish',cart:'rowboat'},nordic:{hives:'sawhorse',veg:'sheaves'}}
export const MORE=more_.length
const moved=new Map()
export function withMore(design,n,culture=null){
 if(!n)return design
 const key=(n-1)%MORE+'/'+culture;let mine=moved.get(design);if(!mine)moved.set(design,mine={});if(mine[key])return mine[key]
 const {old,place,keep}=yard(design),put=[],top=keep.filter(o=>things[o.k].on=='roof'),B=bases[design.base],[w]=B.plot
 const roof=k=>{for(const x of [.75,.5,.28,1].flatMap(f=>[w*f/1.5+.3]))for(const y of [1.2,.7]){let o;try{o=settleOn(design.base,{k,x,y},kit)}catch{continue}if([...top,...put].every(q=>q.x==null||Math.hypot(q.x-o.x,q.y-o.y)>.36))return o}return null}
 const wants=more_[(n-1)%MORE].map(k=>[k.replace('+',''),k[0]=='+']).map(([k,also])=>[local[culture]?.[k]||k,also])
 for(const [k,also] of wants){
  if(put.length&&!also||old.some(o=>o.k==k))continue
  const o=things[k].on=='roof'?roof(k):place(k,[...old,...put.filter(o=>things[o.k].on!='roof')]);if(o)put.push(o)
 }
 // a yard with no room at all gives up one thing for it
 if(!put.length)for(const [k] of wants)if(things[k].on!='roof'&&!put.length){const o=place(k,[]);if(o)put.push(o)}
 return mine[key]={...design,things:[...keep,...old.filter(o=>!put.some(q=>things[q.k].on!='roof'&&meet(room(q),room(o)))),...put]}
}
