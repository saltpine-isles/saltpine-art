// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0 · Copyright 2026 Mechanacor3 (https://github.com/saltpine-isles)
// The Modelled style's buildings: every picture the board asks for by name, as a model the graphics card can
// draw in the painted materials (stage.mjs). They come from three places, the first that has one:
// variants.mjs, designs like those people make in the workshop; the same for European towns; and the plain
// models of the Simple style (scenes.mjs). Loaded by art.mjs only when somebody plays in this style.
import {buildings} from './scenes.mjs'
import {kit} from './designs.mjs'
import {bases,raise,smokeOn,turning} from './bases.mjs'
import {sized} from './storeys.mjs'
import {ornaments} from './ornaments.mjs'
// a slip in that file costs the variants, not the town
const {variants,withTrade,withMore}=await import('./variants.mjs').catch(e=>{console.warn('Variants:',e);return {variants:()=>null}})

const made=new Map(),asked=new Map()
// Designs that stand in for one of the game's own looks everywhere (shelf.mjs, 'stand'): '<town>/<base>/<n>' → a design.
// slots: {look: {id, v}}; homes: id → {design}. True when that changes what anybody sees
let stands=new Map(),stood=''
export function stand(slots,homes){
 const l=Object.entries(slots||{}).flatMap(([k,q])=>{const h=homes.get(q.id);return h?[[k,{id:q.id,v:h.v??q.v,design:h.design}]]:[]}),sig=JSON.stringify(l.map(([k,q])=>[k,q.id,q.v]))
 if(sig==stood)return false
 stood=sig;stands=new Map(l);asked.clear();return true
}
export const standIn=key=>stands.get(key)||null
// base: a picture's name as in art.mjs (house-0, house-0-b, logger-oak …); style: whose town, or null; v: the
// building's own turn at the variants (rules.mjs). {id, plot, up, make, smoke}, the same object for the same picture
// more: some small thing of the building's own (variants.mjs, withMore; town.mjs, moreOf); not on what a person designed
export function model(base,style=null,v=0,trade=null,more=0){
 const key=[base,style,v,trade,more].join();let r=asked.get(key);if(r)return r
 const O=ornaments[base];if(O){const n=v%O.n,id='model-common/'+base+'/'+n;r=made.get(id);if(!r)made.set(id,r={id,plot:[1,1],up:O.up,make:O.make(n),smoke:null});asked.set(key,r);return r}
 let list=style&&variants(base,style),town=style;if(!list?.length){list=variants(base,null);town=null}
 const n=list?.length?v%list.length:0,key_=(town||'common')+'/'+base+'/'+n,S=list?.length?stands.get(key_):null,id='model-'+key_+(S?'-'+S.id+'-'+S.v:'')+(list?.length&&trade?'-'+trade:list?.length&&more&&!S?'-m'+more:'')
 if(!(r=made.get(id))){
  if(list?.length){const D=S?sized(S.design,list[n].base):list[n],d=trade?withTrade(D,trade):more&&!S?withMore(D,more,town):D,B=bases[d.base];r={id,design:d,plot:B.plot,up:B.up,make:raise(d,kit,{sails:!turning(d.base)}),smoke:smokeOn(d),sails:turning(d.base)}}
  else{const [w,h,up,make]=buildings[base]||buildings['house-0'];r={id,plot:[w,h],up,make}}
  made.set(id,r)
 }
 asked.set(key,r);return r
}
