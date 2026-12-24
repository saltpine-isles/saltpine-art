// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0 · Copyright 2026 Mechanacor3 (https://github.com/saltpine-isles)
// Checks the looks of the Modelled style (variants.mjs): node tools/check-variants.mjs, in the Node container.
// Every look settled, light enough, whole from four sides, with nothing in front of its doors, no two things in one
// place and no two on the same bit of wall; then the same for the houses with each trade, and with each small thing of their own.
import assert from 'node:assert/strict'
import {fork} from 'node:child_process'
import {Model} from '../site/art/js/models/pixel.mjs'
import {Solid} from '../site/art/js/models/stage.mjs'
import * as D from '../site/art/js/models/designs.mjs'
import * as A from '../site/art/js/models/assets.mjs'
import {bases,raise,settleOn} from '../site/art/js/models/bases.mjs'
import {variants,withTrade,withMore,MORE,every,trades,room,steps,meet,standing} from '../site/art/js/models/variants.mjs'
const kit={things:{...D.things,...A.things},patterns:{...D.patterns,...A.patterns},colour:()=>null},T=kit.things,MOST=3000
let n=0,bad=0,heavy=0;const no=m=>{console.log('FAIL',m);bad++;process.exitCode=1}
function look(d,what){
 n++;const B=bases[d.base]
 for(const o of d.things)try{assert.deepEqual(settleOn(d.base,o,kit),o)}catch{no(what+': '+o.k+' would move')}
 const s=new Solid(...B.plot);raise(d,kit)(s);const v=s.verts.length/16;heavy=Math.max(heavy,v);if(v>MOST)no(what+' has '+v+' vertices')
 for(let k=0;k<4;k++){const m=new Model(...B.plot,k,B.up,6);raise(d,kit)(m);const W=m.cols,H=m.rows;for(let x=0;x<W;x++)if(m.px[x]>=0||m.px[(H-1)*W+x]>=0){no(what+' is cut off, side '+k);break}for(let y=0;y<H;y++)if(m.px[y*W]>=0||m.px[y*W+W-1]>=0){no(what+' is cut off beside, side '+k);break}}
 const yard=standing(d),doors=steps(d)
 yard.forEach((o,i)=>{for(const q of doors)if(meet(room(o),q))no(what+': '+o.k+' stands before a door');for(const q of yard.slice(i+1))if(meet(room(o),room(q),.03))no(what+': '+o.k+' stands in the '+q.k)})
 const wall=d.things.filter(o=>T[o.k].on=='wall').map(o=>{const w=B.walls[o.side],L=(w.side=='s'||w.side=='n'?w.b.x1-w.b.x0:w.b.y1-w.b.y0)*32,z=T[o.k].low?w.b.z0:o.z;return {o,r:[o.f*L-T[o.k].wide/2,z,o.f*L+T[o.k].wide/2,z+T[o.k].tall]}})
 wall.forEach((a,i)=>{for(const b of wall.slice(i+1))if(a.o.side==b.o.side&&meet(a.r,b.r,1)&&![a.o.k,b.o.k].some(k=>['vine','porch'].includes(k)))no(what+': '+a.o.k+' and '+b.o.k+' share a piece of wall '+a.o.side)})
}
const PART=process.env.PART,PARTS=4
if(PART==null){ // in four processes, each with every fourth picture
 const l=await Promise.all([0,1,2,3].map(k=>new Promise(r=>{let t='';const p=fork(process.argv[1],{env:{...process.env,PART:k},silent:true});p.stdout.on('data',d=>t+=d);p.stderr.on('data',d=>t+=d);p.on('exit',c=>r([c,t]))})))
 for(const [,t] of l)process.stdout.write(t);const sum=l.map(([,t])=>t.match(/(\d+) looks, the heaviest (\d+)/)||[0,0,0]),ok=l.every(([c])=>c===0)
 console.log((ok?'Looks ok':'FAULTS above')+' · '+every().length+' pictures, '+sum.reduce((a,q)=>a+ +q[1],0)+' looks, the heaviest '+Math.max(...sum.map(q=>+q[2]))+' vertices');process.exit(ok?0:1)
}
for(const key of every().filter((_,k)=>k%PARTS==PART)){
 const [id,c]=key.includes('/')?key.split('/').reverse():[key,null],l=variants(id,c);assert.equal(l,variants(id,c))
 l.forEach((d,k)=>{look(d,key+' '+k);if(id.startsWith('house'))for(const t of Object.keys(trades)){const q=withTrade(d,t);assert.equal(q,withTrade(d,t));if(!q.things.some(o=>trades[t].includes(o.k)))no(key+' '+k+' shows nothing of a '+t);look(q,key+' '+k+' '+t)}
  if(id.startsWith('house'))for(let m=1;m<=MORE;m++){const q=withMore(d,m,c);assert.equal(q,withMore(d,m,c));if(!q.things.some(o=>!d.things.includes(o)))no(key+' '+k+' has nothing of its own, '+m);look(q,key+' '+k+' more '+m)}})
}
assert.equal(variants('beacon',null),null);assert.equal(variants('constructor',null),null)
console.log((bad?bad+' faults':'ok')+' · part '+PART+': '+n+' looks, the heaviest '+heavy+' vertices')
