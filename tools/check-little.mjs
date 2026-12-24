// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0 · Copyright 2026 Mechanacor3 (https://github.com/saltpine-isles)
// every little thing: whole, on its foot, inside its cell from each side, and light. ids: which (all)
import assert from 'node:assert/strict'
import {little,recipe} from '../site/art/js/models/little.mjs'
import {Solid} from '../site/art/js/models/stage.mjs'
const MOST=2600;let n=0,top=0
for(const [id,L] of Object.entries(little))for(let v=0;v<L.n;v++){
 const r=recipe(id,v),m=new Solid(...r.plot);assert.equal(recipe(id,v+L.n),r,id+' is made twice');r.make(m)
 assert.ok(m.verts.length&&m.verts.every(Number.isFinite),r.id+' has a hole');assert.ok(!m.tag&&!m.dyed&&!Object.hasOwn(m,'at'),r.id+' leaves the model changed')
 const count=m.verts.length/16;assert.ok(count<=(id=='beacon'?3600:id.startsWith('wagon')?3200:/* an ox and a wagon *//^field/.test(id)?3200:MOST),r.id+' needs '+count+' vertices');top=Math.max(top,count)
 for(let k=0;k<L.sides;k++){const a=k*Math.PI*2/L.sides,c=Math.cos(a),s=Math.sin(a);for(const t of m.tris)for(const [x,y,z] of t.p){const X=x*c-y*s,Y=x*s+y*c,px=r.ax+(X-Y)*32,py=r.ay+(X+Y)*16-z;assert.ok(px>=1&&px<=r.w-1&&py>=1&&py<=r.h-1,r.id+' is cut off')}}
 const low=Math.min(...m.tris.flatMap(t=>t.p.map(p=>p[2])));assert.ok(low>=(id=="bridge"?-3.1:-3)&&low<=1.5,r.id+' stands at '+low)
 // the pennant flies from the highest point: the mast, bare
 if(L.sides==8&&/^(ship|boat|trader|canoe)/.test(id)){const z=t=>Math.max(...t.p.map(p=>p[2])),all=m.tris.map(z).sort((a,b)=>b-a),tip=m.tris.filter(t=>z(t)>all[0]-4).flatMap(t=>t.p).filter(p=>p[2]>all[0]-4);assert.ok(tip.every(p=>Math.hypot(p[0]-tip[0][0],p[1]-tip[0][1])<.12),r.id+' has no bare masthead')}
 n++
}
console.log('Little things ok · '+Object.keys(little).length+' kinds, '+n+' models, the heaviest '+top+' vertices')
