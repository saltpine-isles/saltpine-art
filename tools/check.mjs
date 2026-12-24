// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0 · Copyright 2026 Mechanacor3 (https://github.com/saltpine-isles)
// Checks for the workshop's assets (assets.mjs) and buildings (bases.mjs); run with node tools/check.mjs
// in the Node container. The buildings are checked side by side, each in a process of its own (JOBS at a time, 4);
// ONLY=hall checks one. -sizes prints the face sizes, for the list below.
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {Model,hashed} from '../site/art/js/models/pixel.mjs'
import {Solid} from '../site/art/js/models/stage.mjs'
import * as D from '../site/art/js/models/designs.mjs'
import * as A from '../site/art/js/models/assets.mjs'
import {bases,settleOn,raise,blankOf,smokeOn,roofOn,heightOn} from '../site/art/js/models/bases.mjs'

export const kit={things:{...D.things,...A.things},patterns:{...D.patterns,...A.patterns},colour:(m=>c=>m.get(c))(new Map(D.colours.map(([p,l])=>[D.letter(p,l),[p,l]])))}
// nothing may be cut off at the edge of the picture's cell, from any side. The building itself is drawn once for each
// look it has, and the things on a copy of it. A pixel is seen in the finished picture just when it is in m.px
const shells=new Map()
function shell(d,v){
 const B=bases[d.base],key=v+d.base+JSON.stringify(d.faces);let s=shells.get(key)
 if(!s){if(shells.size>40)shells.clear();s=new Model(...B.plot,v,B.up,6);raise(d,kit,{only:'shell'})(s);shells.set(key,s)}
 const m=new Model(...B.plot,v,B.up,6);m.px.set(s.px);m.d.set(s.d);m.flat.set(s.flat);return m
}
export function whole(d,what){
 const make=raise(d,kit,{only:'things'})
 for(let v=0;v<4;v++){
  const m=shell(d,v);make(m);const {cols:W,rows:H,px}=m;let some=0;for(const c of px)if(c>=0)some++
  assert.ok(some>400,what+' is hardly there')
  for(let x=0;x<W;x++)assert.ok(px[x]<0&&px[(H-1)*W+x]<0,what+' is cut off, side '+v+(px[x]<0?', below':', at the top'))
  for(let y=0;y<H;y++)assert.ok(px[y*W]<0&&px[y*W+W-1]<0,what+' is cut off, side '+v+', beside')
 }
 // in 3D the same way; both parts share one sheet of 1024 rows for their textures
 const key='3d'+d.base+JSON.stringify(d.faces),solid=(only,least)=>{const s=new Solid();raise(d,kit,{only})(s);assert.ok(s.tris.length>=least&&s.verts.every(Number.isFinite),what);return s.pen[1]+s.pen[2]}
 if(!shells.has(key))shells.set(key,solid('shell',10));const rows=shells.get(key)+solid('things',d.things.length)
 assert.ok(rows<1024,what+' needs '+rows+' rows of texture')
}
// face sizes as people's paint is kept in them. NEVER change a line that is live; add new ones
const SIZES={
 'house-0':'s 36x18, n 36x18, e 28x35, w 28x35, rs 40x20, rn 40x20, g 64x64',
 'house-1':'s 42x27, n 42x27, e 32x49, w 32x49, rs 48x27, rn 48x27, g 64x64',
 'house-2':'s 43x34, n 43x34, e 35x58, w 35x58, rs 49x28, rn 49x28, g 64x64',
 'hall':'s 68x30, n 68x30, e 32x57, w 32x57, rs 73x32, rn 73x32, ps 26x52, pe 18x33, pw 18x33, pre 24x24, prw 24x24, ts 15x28, tn 15x28, te 15x28, tw 15x28, g 96x96',
 'hall-nordic':'s 71x17, n 71x17, e 39x47, w 39x47, rs 77x35, rn 77x35, ps 20x31, pe 15x18, pw 15x18, pre 19x17, prw 19x17, us 34x12, un 34x12, ue 15x25, uw 15x25, urs 40x19, urn 40x19, g 96x96',
 'hall-eastern':'s 61x27, n 61x27, e 39x27, w 39x27, rs 79x22, rn 79x22, re 56x22, rw 56x22, us 36x20, un 36x20, ue 20x20, uw 20x20, urs 49x23, urn 49x23, ure 33x23, urw 33x23, g 96x96',
 'hall-reed':'s 64x47, n 64x47, re 65x52, rw 65x52, ms 50x18, mn 50x18, me 26x18, mw 26x18, d 70x75, g 96x96',
 'fishery':'s 20x29, n 20x29, e 19x15, w 19x15, re 24x18, rw 24x18, d 35x19, g 32x32',
 'boathouse':'s 40x22, n 40x22, e 31x41, w 31x41, rs 46x23, rn 46x23, g 96x64',
 'watermill':'s 36x32, n 36x32, e 29x54, w 29x54, rs 41x27, rn 41x27, g 64x64',
 'workshop':'s 34x20, n 34x20, e 29x40, w 29x40, rs 40x24, rn 40x24, as 16x13, an 16x13, ae 20x25, ars 19x15, arn 19x15, g 64x64',
 'barn':'s 36x41, n 36x41, e 34x20, w 34x20, re 40x25, rw 40x25, g 64x64',
 'warehouse':'s 47x48, n 47x48, e 39x25, w 39x25, re 45x26, rw 45x26, g 64x64',
 'tavern':'s 42x16, n 42x16, e 32x16, w 32x16, us 46x16, un 46x16, ue 36x37, uw 36x37, urs 52x25, urn 52x25, g 64x64',
 'chapel':'s 32x50, n 32x50, e 40x24, w 40x24, re 46x31, rw 46x31, ts 13x54, tn 13x54, te 15x54, tw 15x54, g 64x64',
 'windmill':'s 29x69, n 29x69, e 29x52, w 29x52, re 32x20, rw 32x20, g 64x64',
 'market':'e 37x25, w 37x25, rs 74x25, rn 74x25, g 96x64',
 'mine':'s 13x22, n 13x22, e 10x13, w 10x13, re 14x12, rw 14x12, g 32x32',
 'quarry':'s 13x11, n 13x11, e 9x18, w 9x18, rs 16x10, rn 16x10, us 15x15, un 15x15, ue 6x15, uw 6x15, ud 15x20, g 32x32',
 'lodge':'s 23x13, n 23x13, e 16x25, w 16x25, rs 27x15, rn 27x15, g 32x32',
 'outpost':'s 32x16, n 32x16, e 24x32, w 24x32, rs 38x20, rn 38x20, ts 18x36, tn 18x36, te 18x36, tw 18x36, ks 24x13, kn 24x13, ke 24x13, kw 24x13, krs 29x22, krn 29x22, kre 29x22, krw 29x22, g 64x64',
 'outpost-nordic':'s 30x35, n 30x35, e 25x13, w 25x13, re 32x27, rw 32x27, ts 16x26, tn 16x26, te 16x26, tw 16x26, ks 18x17, kn 18x17, ke 18x2, kw 18x2, kre 25x21, krw 25x21, d 21x32, g 64x64',
 'outpost-eastern':'s 27x21, n 27x21, e 25x21, w 25x21, us 31x17, un 31x17, ue 29x17, uw 29x17, urs 42x13, urn 42x13, ure 40x13, urw 40x13, ks 16x12, kn 16x12, ke 14x12, kw 14x12, krs 27x26, krn 27x26, kre 25x26, krw 25x26, g 64x64',
 'outpost-reed':'s 27x39, n 27x39, e 25x13, w 25x13, re 32x34, rw 32x34, ks 20x2, kn 20x2, ke 20x2, kw 20x2, krs 27x31, krn 27x31, kre 27x31, krw 27x31, d 22x32, g 64x64',
 'warehouse-nordic':'s 32x16, n 32x16, e 27x16, w 27x16, us 44x42, un 44x42, ue 39x15, uw 39x15, ure 46x32, urw 46x32, g 64x64',
 'warehouse-eastern':'s 22x41, n 22x41, e 32x26, w 32x26, re 39x20, rw 39x20, bs 22x41, bn 22x41, be 32x26, bw 32x26, bre 39x20, brw 39x20, g 64x64',
 'warehouse-reed':'s 35x52, n 35x52, e 31x14, w 31x14, re 42x50, rw 42x50, g 64x64',
 'tavern-nordic':'s 38x48, n 38x48, e 36x13, w 36x13, re 44x43, rw 44x43, us 11x18, un 11x18, ue 14x9, uw 14x9, ure 19x13, urw 19x13, g 64x64',
 'tavern-eastern':'s 29x20, n 29x20, e 26x20, w 26x20, rs 37x30, rn 37x30, re 34x30, rw 34x30, as 14x15, an 14x15, ae 17x26, ars 19x15, arn 19x15, d 52x48, g 64x64',
 'tavern-reed':'rs 51x38, rn 51x38, re 41x38, rw 41x38, ms 38x22, mn 38x22, me 15x22, mw 15x22, d 52x48, g 64x64',
 'chapel-nordic':'s 41x13, n 41x13, e 33x13, w 33x13, rs 48x26, rn 48x26, re 40x26, rw 40x26, us 21x36, un 21x36, ue 22x16, uw 22x16, ure 28x27, urw 28x27, ts 9x12, tn 9x12, te 9x12, tw 9x12, ps 13x26, pe 11x13, pw 11x13, pre 16x18, prw 16x18, g 64x64',
 'chapel-eastern':'s 34x21, n 34x21, e 34x21, w 34x21, rs 45x12, rn 45x12, re 45x12, rw 45x12, us 25x17, un 25x17, ue 25x17, uw 25x17, urs 36x12, urn 36x12, ure 36x12, urw 36x12, ks 17x16, kn 17x16, ke 17x16, kw 17x16, krs 29x24, krn 29x24, kre 29x24, krw 29x24, g 64x64',
 'chapel-reed':'s 29x21, n 29x21, e 27x21, w 27x21, rs 34x71, rn 34x71, re 31x71, rw 31x71, g 64x64',
 'house-0-nordic':'s 36x16, n 36x16, e 28x40, w 28x40, rs 41x29, rn 41x29, g 64x64',
 'house-0-eastern':'s 36x19, n 36x19, e 28x19, w 28x19, rs 44x19, rn 44x19, re 36x19, rw 36x19, g 64x64',
 'house-0-reed':'s 36x15, n 36x15, e 28x45, w 28x45, rs 40x35, rn 40x35, g 64x64',
 'house-1-nordic':'s 42x26, n 42x26, e 32x55, w 32x55, rs 48x35, rn 48x35, g 64x64',
 'house-1-eastern':'s 42x29, n 42x29, e 32x29, w 32x29, rs 51x21, rn 51x21, re 41x21, rw 41x21, g 64x64',
 'house-1-reed':'s 42x25, n 42x25, e 32x61, w 32x61, rs 47x42, rn 47x42, g 64x64',
 'house-2-nordic':'s 43x33, n 43x33, e 35x66, w 35x66, rs 49x39, rn 49x39, g 64x64',
 'house-2-eastern':'s 43x35, n 43x35, e 35x35, w 35x35, rs 54x24, rn 54x24, re 45x24, rw 45x24, g 64x64',
 'house-2-reed':'s 43x33, n 43x33, e 35x71, w 35x71, rs 48x44, rn 48x44, g 64x64',
 'workshop-nordic':'s 34x18, n 34x18, e 29x47, w 29x47, rs 40x35, rn 40x35, as 16x13, an 16x13, ae 20x29, ars 19x20, arn 19x20, g 64x64',
 'workshop-eastern':'s 34x21, n 34x21, e 29x21, w 29x21, rs 42x20, rn 42x20, re 38x20, rw 38x20, as 16x13, an 16x13, ae 20x13, are 26x13, arw 26x13, ars 22x13, arn 22x13, g 64x64',
 'workshop-reed':'s 34x18, n 34x18, e 29x53, w 29x53, rs 39x42, rn 39x42, as 16x13, an 16x13, ae 20x33, ars 19x24, arn 19x24, g 64x64',
 'barn-nordic':'s 36x50, n 36x50, e 34x17, w 34x17, re 40x39, rw 40x39, g 64x64',
 'barn-eastern':'s 36x44, n 36x44, e 34x20, w 34x20, re 42x30, rw 42x30, us 11x16, un 11x16, ue 18x7, uw 18x7, ure 23x14, urw 23x14, g 64x64',
 'barn-reed':'s 36x59, n 36x59, e 34x17, w 34x17, re 42x52, rw 42x52, g 64x64',
 'boathouse-nordic':'s 40x52, n 40x52, e 31x18, w 31x18, re 37x40, rw 37x40, g 96x64',
 'boathouse-eastern':'s 40x23, n 40x23, e 31x23, w 31x23, rs 50x23, rn 50x23, re 40x23, rw 40x23, g 96x64',
 'boathouse-reed':'s 40x61, n 40x61, e 31x19, w 31x19, re 39x51, rw 39x51, g 96x64',
 'fishery-nordic':'s 20x36, n 20x36, e 19x14, w 19x14, re 24x28, rw 24x28, d 35x19, g 32x32',
 'fishery-eastern':'s 20x16, n 20x16, e 19x16, w 19x16, rs 27x16, rn 27x16, re 26x16, rw 26x16, d 35x19, g 32x32',
 'fishery-reed':'s 20x40, n 20x40, e 19x14, w 19x14, re 24x33, rw 24x33, d 35x19, g 32x32',
 'lodge-nordic':'s 23x13, n 23x13, e 16x32, w 16x32, rs 27x24, rn 27x24, g 32x32',
 'lodge-eastern':'s 23x14, n 23x14, e 16x14, w 16x14, rs 29x14, rn 29x14, re 22x14, rw 22x14, g 32x32',
 'lodge-reed':'s 23x13, n 23x13, e 16x36, w 16x36, rs 26x28, rn 26x28, g 32x32',
 'windmill-nordic':'s 29x58, n 29x58, e 29x35, w 29x35, re 33x27, rw 33x27, g 64x64',
 'windmill-eastern':'s 29x52, n 29x52, e 29x52, w 29x52, re 37x20, rw 37x20, rs 37x20, rn 37x20, g 64x64',
 'windmill-reed':'s 29x52, n 29x52, e 29x52, w 29x52, re 34x36, rw 34x36, rs 34x36, rn 34x36, g 64x64',
 'market-nordic':'s 21x23, n 21x23, re 42x25, rw 42x25, bs 21x23, bn 21x23, bre 42x25, brw 42x25, cs 21x23, cn 21x23, cre 42x25, crw 42x25, g 96x64',
 'market-eastern':'e 37x3, w 37x3, rs 78x20, rn 78x20, re 48x20, rw 48x20, us 29x10, un 29x10, ue 17x10, uw 17x10, urs 38x17, urn 38x17, ure 26x17, urw 26x17, g 96x64',
 'market-reed':'e 37x3, w 37x3, rs 76x45, rn 76x45, re 46x45, rw 46x45, g 96x64',
 'glassworks':'s 27x18, n 27x18, e 29x35, w 29x35, rs 33x21, rn 33x21, g 64x64',
 'distillery':'s 33x20, n 33x20, e 29x38, w 29x38, rs 39x22, rn 39x22, ks 19x30, kn 19x30, ke 19x30, kw 19x30, krs 24x25, krn 24x25, kre 24x25, krw 24x25, g 64x64',
 'glassworks-nordic':'s 27x17, n 27x17, e 29x44, w 29x44, rs 33x33, rn 33x33, g 64x64',
 'glassworks-eastern':'s 27x19, n 27x19, e 29x19, w 29x19, rs 35x18, rn 35x18, re 36x18, rw 36x18, g 64x64',
 'glassworks-reed':'s 27x17, n 27x17, e 29x51, w 29x51, rs 32x41, rn 32x41, g 64x64',
 'distillery-nordic':'s 33x18, n 33x18, e 29x46, w 29x46, rs 39x34, rn 39x34, ks 19x30, kn 19x30, ke 19x30, kw 19x30, krs 24x25, krn 24x25, kre 24x25, krw 24x25, g 64x64',
 'distillery-eastern':'s 33x20, n 33x20, e 29x20, w 29x20, rs 41x18, rn 41x18, re 37x18, rw 37x18, ks 19x30, kn 19x30, ke 19x30, kw 19x30, krs 27x19, krn 27x19, kre 27x19, krw 27x19, g 64x64',
 'distillery-reed':'s 33x18, n 33x18, e 29x52, w 29x52, rs 38x41, rn 38x41, ks 19x30, kn 19x30, ke 19x30, kw 19x30, krs 24x35, krn 24x35, kre 24x35, krw 24x35, g 64x64',
 'counting':'s 29x44, n 29x44, e 31x24, w 31x24, re 36x25, rw 36x25, as 18x15, an 18x15, ae 21x27, ars 23x15, arn 23x15, g 64x64',
 'taxhouse':'s 47x26, n 47x26, e 29x26, w 29x26, rs 53x20, rn 53x20, re 36x20, rw 36x20, ps 20x46, pe 15x31, pw 15x31, pre 20x19, prw 20x19, g 64x64',
 'counting-nordic':'s 29x49, n 29x49, e 31x21, w 31x21, re 36x34, rw 36x34, as 18x15, an 18x15, ae 21x32, ars 23x21, arn 23x21, g 64x64',
 'counting-eastern':'s 29x42, n 29x42, e 31x25, w 31x25, re 39x23, rw 39x23, as 18x14, an 18x14, ae 21x23, ars 25x12, arn 25x12, g 64x64',
 'counting-reed':'s 29x56, n 29x56, e 31x21, w 31x21, re 36x42, rw 36x42, as 18x15, an 18x15, ae 21x36, ars 23x26, arn 23x26, g 64x64',
 'taxhouse-nordic':'s 47x22, n 47x22, e 29x52, w 29x52, rs 53x37, rn 53x37, ps 20x50, pe 15x28, pw 15x28, pre 20x28, prw 20x28, g 64x64',
 'taxhouse-eastern':'s 47x24, n 47x24, e 29x24, w 29x24, rs 56x20, rn 56x20, re 38x20, rw 38x20, ps 20x44, pe 15x31, pw 15x31, pre 23x19, prw 23x19, g 64x64',
 'taxhouse-reed':'s 47x21, n 47x21, e 29x21, w 29x21, rs 53x42, rn 53x42, re 36x42, rw 36x42, ps 20x55, pe 15x27, pw 15x27, pre 20x36, prw 20x36, g 64x64',
 'gamehall':'s 38x49, n 38x49, e 29x23, w 29x23, re 34x31, rw 34x31, ts 11x30, tn 11x30, te 11x30, tw 11x30, trs 16x27, trn 16x27, tre 16x27, trw 16x27, us 11x30, un 11x30, ue 11x30, uw 11x30, urs 16x27, urn 16x27, ure 16x27, urw 16x27, g 64x64',
 'gamehall-nordic':'s 38x56, n 38x56, e 29x19, w 29x19, re 34x43, rw 34x43, ts 11x28, tn 11x28, te 11x28, tw 11x28, trs 16x35, trn 16x35, tre 16x35, trw 16x35, us 11x28, un 11x28, ue 11x28, uw 11x28, urs 16x35, urn 16x35, ure 16x35, urw 16x35, g 64x64',
 'gamehall-eastern':'s 38x43, n 38x43, e 29x24, w 29x24, re 37x24, rw 37x24, ts 11x31, tn 11x31, te 11x31, tw 11x31, trs 18x23, trn 18x23, tre 18x23, trw 18x23, us 11x31, un 11x31, ue 11x31, uw 11x31, urs 18x23, urn 18x23, ure 18x23, urw 18x23, g 64x64',
 'gamehall-reed':'s 38x60, n 38x60, e 29x19, w 29x19, re 34x48, rw 34x48, ts 11x26, tn 11x26, te 11x26, tw 11x26, trs 16x42, trn 16x42, tre 16x42, trw 16x42, us 11x26, un 11x26, ue 11x26, uw 11x26, urs 16x42, urn 16x42, ure 16x42, urw 16x42, g 64x64',
}
if(process.argv.includes('-sizes')){for(const [id,B] of Object.entries(bases))console.log(" '"+id+"':'"+Object.entries(B.faces).map(([k,F])=>k+' '+F.w+'x'+F.h).join(', ')+"',");process.exit()}
const failed=m=>{console.log('FAIL',m);process.exitCode=1}
let looks=0
function check(id){
 const B=bases[id]
 const d=blankOf(id),put=o=>settleOn(id,o,kit)
 if(SIZES[id])for(const f of SIZES[id].split(', ')){const [k,w,h]=f.split(/[ x]/);assert.deepEqual([k,B.faces[k]?.w,B.faces[k]?.h],[k,+w,+h],id+': a face changed size')}
 else console.log('no sizes kept for '+id)
 d.things=d.things.map(put);assert.deepEqual(d.things.map(put),d.things,id+': settling twice moves things')
 whole(d,B.name);for(let v=0;v<4;v++){const m=shell(d,v),n=new Model(...B.plot,v,B.up,6);raise(d,kit,{only:'things'})(m);raise(d,kit)(n);assert.ok(!Buffer.compare(Buffer.from(m.done().data),Buffer.from(n.done().data)),id+': in two parts it looks different')}
 const [w,h]=B.plot,walls=Object.keys(B.walls)
 for(const [k,P] of Object.entries(kit.patterns)){whole({...d,faces:Object.fromEntries(Object.keys(B.faces).map(f=>[f,{pat:k,mat:'plum'}]))},B.name+' in '+P.name);looks++}
 for(const [k,T] of Object.entries(kit.things)){
  const list=T.on=='wall'?walls.flatMap(side=>[0,1].map(f=>({k,side,f,z:999}))):[[0,0],[w,0],[0,h],[w,h],[w/2,h/2]].map(([x,y],t)=>({k,x,y,t:t*2+1}))
  const set=list.map(put);assert.deepEqual(set.map(put),set,B.name+': settling '+T.name+' twice moves it')
  try{whole({...d,things:[...d.things,...set]},B.name+' with '+T.name)}catch(e){failed(e.message)}looks++
 }
 const all=Object.keys(kit.things);for(let j=0;j<2;j++)try{whole({...d,things:Array.from({length:D.LIMIT},(_,q)=>put({k:all[(q+j*47)%all.length],x:q*.31%w,y:q*.17%h,t:q,side:walls[q%walls.length],f:q*.13%1,z:q%30}))},B.name+', full')}catch(e){failed(e.message)}
}
const one=process.env.ONLY
if(one){check(one);console.log(bases[one].name+' ok · '+looks+' looks');process.exit()}
// the largest first, so that the last to finish is a short one
const queue=Object.keys(bases).sort((a,b)=>bases[b].plot[0]*bases[b].plot[1]-bases[a].plot[0]*bases[a].plot[1]),me=fileURLToPath(import.meta.url)
const worker=async()=>{for(let id;id=queue.shift();)await new Promise(r=>spawn(process.execPath,[me],{env:{...process.env,ONLY:id},stdio:'inherit'}).on('exit',(c,s)=>{if(c||s){console.log('FAIL '+id+' ended with '+(s||c));process.exitCode=1}r()}))}
const crew=Promise.all(Array.from({length:+process.env.JOBS||4},worker))
for(const id of Object.keys(A.things))assert.ok(!Object.hasOwn(D.things,id)||D.things[id]===A.things[id],'two things are called '+id)
for(const id of Object.keys(A.patterns))assert.ok(!Object.hasOwn(D.patterns,id)||D.patterns[id].name==A.patterns[id].name,'two patterns are called '+id)
assert.ok(new Set([...D.skins,...A.skins]).size<=32,'the shader has room for 32 painted squares')
for(let y=.55;y<1.4;y+=.01)assert.ok(Math.abs(A.cottageRoof(y)-D.roofAt(y))<1e-9)
// the cottage by the new way is the cottage: its faces, where things go, and every pixel
{
 const B=bases['house-0'];for(const [k,F] of Object.entries(D.faces))for(const q of ['w','h','kind','mat','lay'])assert.equal(B.faces[k][q],F[q],k+' '+q)
 assert.deepEqual(D.blank(),blankOf('house-0'));let n=0
 for(const [k,T] of Object.entries(D.things))for(let j=0;j<60;j++){const r=q=>hashed(j,q,n)*2.4-.2,o={k,x:r(1),y:r(2),t:j,side:'snew'[j%4],f:r(3)/2,z:r(4)*18};n++;assert.deepEqual(settleOn('house-0',o,kit),D.settle(o),k+' '+JSON.stringify(o))}
 for(let j=0;j<6;j++){
  const d=D.clean({...D.blank(),faces:Object.fromEntries(Object.keys(D.faces).map((k,q)=>[k,{pat:Object.keys(D.patterns)[(j*5+q)%16],paint:'....AAbbCC'.repeat(9)}]).slice(j&1)),things:[...D.blank().things,...Object.keys(D.things).filter((_,q)=>q%6==j).map((k,q)=>({k,x:q*.37%2,y:q*.61%2,t:q,side:'snew'[q%4],f:q*.23%1,z:q}))]})
  for(let v=0;v<4;v++)for(const blue of [false,true]){const m=new Model(2,2,v,80,6);D.build(d,{blue})(m);const n=new Model(2,2,v,80,6);raise(d,kit,{blue})(n);assert.ok(Buffer.compare(Buffer.from(m.done().data),Buffer.from(n.done().data))==0,'the cottage looks different, '+j+' side '+v)}
  const a=new Solid(),b=new Solid();D.build(d)(a);raise(d,kit)(b);assert.ok(a.verts.length==b.verts.length&&a.verts.every((q,k)=>Math.abs(q-b.verts[k])<1e-9),'the cottage has another shape, '+j);assert.deepEqual(D.smokeOf(d),smokeOn(d))
 }
}
for(const bad of [{k:'cannon',x:1,y:1},{k:'constructor',x:1,y:1},{k:'duck',x:'a',y:1},{k:'gate',side:'zz',f:.5,z:0},{k:'gate',side:'constructor',f:.5,z:0},{k:'duck',x:1,y:1,mat:'gone'}])assert.throws(()=>settleOn('hall',bad,kit))
await crew
if(!process.exitCode)console.log('Workshop assets ok · '+Object.keys(A.things).length+' new things, '+Object.keys(A.patterns).length+' new patterns, '+Object.keys(bases).length+' buildings')
