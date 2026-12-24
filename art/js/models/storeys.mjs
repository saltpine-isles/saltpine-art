// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0 · Copyright 2026 Mechanacor3 (https://github.com/saltpine-isles)
// A house that grows with the people in it. A home is one of three sizes: a cottage for settlers, a townhouse for
// townsfolk, a merchant's house (designs.mjs, family). Somebody who makes a house makes one of them, or two, or all
// three; for a size nobody made, this sets out a best attempt from the nearest one that somebody did: the same patterns,
// colors, paint and things, laid out anew on the other walls and not stretched to them. It is worked out wherever it is
// shown and never kept, so it changes along with what it comes from, until somebody makes that size too.
import {bases} from './bases.mjs'
import {things,settle,family,LIMIT,room,steps,meet,standing} from './designs.mjs'

// the sizes of a design that a person made: ids of buildings, the smallest first
export const made=d=>(family(d.base)||[d.base]).filter(b=>b==d.base||d.also?.[b])
const one=(d,base,q)=>({base,name:d.name,by:d.by,job:d.job,faces:q.faces,things:q.things}),own=(d,b)=>b==d.base?d:d.also?.[b]
// the size the attempt at another comes from: the nearest, and of two as near the smaller
export function nearest(d,base){const all=family(base),t=all.indexOf(base);return made(d).sort((a,b)=>Math.abs(all.indexOf(a)-t)-Math.abs(all.indexOf(b)-t)||all.indexOf(a)-all.indexOf(b))[0]}
const known=new WeakMap()
// the design as it stands on that building, as a design of one size; the same object as long as d is the same
export function sized(d,base){
 if(!family(d.base)?.includes(base))base=d.base
 let l=known.get(d);if(!l)known.set(d,l={})
 return l[base]||=own(d,base)?one(d,base,own(d,base)):carry(sized(d,nearest(d,base)),base)
}
// for the people of a tier (rules.mjs); any other building has one size
export const grown=(d,tier=0)=>sized(d,family(d.base)?.[tier||0]||d.base)

// --- on the workshop's bench -------------------------------------------------------------------------------
// There the size being worked on lies in front: it is the design's base, with the others under also. guess: what lies in
// front is an attempt nobody has made their own yet.
export function front(d,base){
 d=whole(d);if(!family(d.base)?.includes(base)||base==d.base)return d
 const q=sized(d,base),guess=!own(d,base),also={...d.also,[d.base]:{faces:d.faces,things:d.things}};delete also[base]
 return structuredClone({...d,...q,also,...(guess?{guess}:{})})
}
// what of it a save would keep: the smallest size in front, and no guess
export function whole(d){
 const {guess,also,faces,things,...rest}=d,l={...also};if(!guess)l[d.base]={faces,things}
 const [first,...more]=(family(d.base)||[d.base]).filter(b=>l[b]);return {...rest,base:first,...l[first],...(more.length?{also:Object.fromEntries(more.map(b=>[b,l[b]]))}:{})}
}

// --- the attempt --------------------------------------------------------------------------------------------
// A stroke of the brush keeps its size. What was drawn in one place goes to the same place on the new face, as far
// from the edges as it was in proportion. What reaches from edge to edge reaches there again, its middle repeated; if
// that is mostly one color, it is a coat of paint, and what is drawn on the coat is a drawing by itself again.
export function repaint(paint,F,G){
 if(F.w==G.w&&F.h==G.h)return paint
 const here=new Map([...paint].flatMap((c,i)=>c!='.'&&i<F.w*F.h?[[i,c]]:[])),out=Array(G.w*G.h).fill('.')
 const draw=left=>{
  while(left.size){
   const mine=new Map(),l=[left.keys().next().value];let x0=F.w,x1=0,y0=F.h,y1=0
   mine.set(l[0],left.get(l[0]));left.delete(l[0])
   for(const j of l){ // all that is no more than two pixels apart is one drawing
    const x=j%F.w,y=j/F.w|0;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)
    for(let v=Math.max(0,y-2);v<=Math.min(F.h-1,y+2);v++)for(let u=Math.max(0,x-2);u<=Math.min(F.w-1,x+2);u++){const k=v*F.w+u,c=left.get(k);if(c){mine.set(k,c);left.delete(k);l.push(k)}}
   }
   const w=x1-x0+1,h=y1-y0+1,n={};let on=null
   if(spans(w,F.w,G.w)||spans(h,F.h,G.h)){for(const c of mine.values())n[c]=(n[c]||0)+1;const [c,m]=Object.entries(n).sort((p,q)=>q[1]-p[1])[0];if(m>mine.size*.4&&m<mine.size){on=new Map([...mine].filter(q=>q[1]!=c));for(const k of on.keys())mine.set(k,c)}}
   const X=along(x0,x1,F.w,G.w,(i,j)=>{let n=0;for(let y=y0;y<=y1;y++)n+=mine.get(y*F.w+i)!=mine.get(y*F.w+j);return n}),Y=along(y0,y1,F.h,G.h,(i,j)=>{let n=0;for(let x=x0;x<=x1;x++)n+=mine.get(i*F.w+x)!=mine.get(j*F.w+x);return n})
   for(const [v,y] of Y)for(const [u,x] of X){const c=mine.get(y*F.w+x);if(c)out[v*G.w+u]=c}
   if(on)draw(on)
  }
 }
 draw(here);return out.join('').replace(/\.+$/,'')
}
const spans=(n,w,W)=>n>=w*.8||n>=W
// pixels a to b of a line w long, on one that is W long: [there, here] for each. What reaches from edge to edge does so
// again: it is let out, or taken in, at the spot where that shows least. differ(i, j): how unlike two lines across it are
function along(a,b,w,W,differ){
 const n=b-a+1,m=W-a-(w-1-b),K=m-n,run=(from,len,to)=>Array.from({length:Math.max(0,len)},(_,i)=>[to+i,from+i]),place=()=>{const o=Math.max(0,Math.min(W-n,Math.round(w>n?a*(W-n)/(w-n):(W-n)/2)));return run(a,n,o)}
 if(!spans(n,w,W))return place()
 if(!K)return run(a,n,a)
 let best=1e9,lo=0,per=0
 for(let p=1;p<=n/2;p++){if(K>0?K%p:p!=-K)continue;for(let i=1;i+p<n;i++){const c=(K>0?K/p:1)*differ(a+i,a+i+p)+Math.abs(i+p/2-n/2)*.02-p*.01;if(c<best){best=c;lo=i;per=p}}}
 if(!per)return run(a,Math.min(n,m),a)
 if(K<0)return [...run(a,lo,a),...run(a+lo+per,n-lo-per,a+lo)]
 return [...run(a,lo,a),...Array.from({length:K},(_,i)=>[a+lo+i,a+lo+i%per]),...run(a+lo,n-lo,a+lo+K)]
}

const glass=new Set(['window','shutters','round','archwindow','barred'])
// how high the rows of windows stand over the foot of the wall, for each size
const ROWS=[[5],[4,14],[5,18]]
// d: a design of one size. The same house on another of its three buildings
export function carry(d,to){
 const A=bases[d.base],B=bases[to],a=A.blocks[0].box,b=B.blocks[0].box,tier=family(to).indexOf(to),rows=ROWS[tier],put=q=>settle(q,to)
 const out={base:to,name:d.name,by:d.by,job:d.job,faces:{},things:[]},from=new Map() // from: thing here → thing there
 for(const [k,q] of Object.entries(d.faces)){const G=B.faces[k];if(G){const paint=q.paint&&repaint(q.paint,A.faces[k],G);out.faces[k]={...q};if(paint)out.faces[k].paint=paint;else delete out.faces[k].paint}}
 const add=(q,o=null)=>{out.things.push(q);from.set(q,o);return q}
 // the first of these places that is free. free(q, o) says whether; o may stand on what it stood on before
 const first=(o,places,free)=>{for(const p of places){const q=put({...o,...p});if(free(q,o))return q}return null}

 // --- the walls
 const long=(b,s)=>(s=='s'||s=='n'?b.x1-b.x0:b.y1-b.y0)*32,onWall=d.things.filter(o=>things[o.k].on=='wall')
 const cross=(p,q,L)=>{const P=things[p.k],Q=things[q.k];return Math.abs(p.f-q.f)*L<(P.wide+Q.wide)/2-.6&&p.z<q.z+Q.tall-.5&&q.z<p.z+P.tall-.5}
 const seen={};for(const o of onWall)if(glass.has(o.k)){const k=JSON.stringify([o.k,o.mat]);seen[k]=(seen[k]||0)+1}
 const [kind,mat]=JSON.parse(Object.entries(seen).sort((p,q)=>q[1]-p[1])[0]?.[0]||'["window",null]'),pane={k:kind,...(mat?{mat}:{})}
 let spare=LIMIT-d.things.length // room for windows of its own
 let step=0 // how far the front door moved
 for(const side of ['s','n','e','w']){
  const L=long(a,side),M=long(b,side),l=onWall.filter(o=>o.side==side),eave=a.z1-a.z0,rise=b.z1-b.z0-eave
  const free=(q,o)=>out.things.every(p=>p.side!=side||!cross(p,q,M)||o&&from.get(p)&&cross(from.get(p),o,L))
  const doors=l.filter(o=>things[o.k].low&&/door|gate/.test(o.k))
  // the merchant's house has its step in the middle of the front, so that is where the door goes
  let moved=null;if(side=='s'&&tier==2&&doors.length){moved=doors.reduce((p,q)=>Math.abs(q.f-.5)<Math.abs(p.f-.5)?q:p);step=(.5-moved.f)*(b.x1-b.x0)}
  // the rows of windows there are, under the eaves
  const z=o=>o.z-a.z0,here=[];for(const v of l.filter(o=>glass.has(o.k)&&z(o)<eave-3).map(z).sort((p,q)=>p-q))if(!here.length||v-here.at(-1)>5)here.push(v)
  const row=v=>here.reduce((p,q,k)=>Math.abs(q-v)<Math.abs(here[p]-v)?k:p,0)
  const high=o=>{ // over the foot of the wall there
   const T=things[o.k],v=z(o);if(T.low)return 0
   if(v>=eave-3)return v+rise // in the gable
   if(!here.length)return v+T.tall/2>eave/2?v+rise:v // halfway up or more: as far under the eaves
   const r=row(v);if(!glass.has(o.k)&&v-here[r]>7)return v+rise
   return v-here[r]+rows[Math.min(r,rows.length-1)]
  }
  const order=[...l].sort((p,q)=>(q==moved)-(p==moved)||!!things[q.k].low-!!things[p.k].low||glass.has(q.k)-glass.has(p.k))
  for(const o of order){
   const f=o==moved?.5:moved&&!things[o.k].low&&Math.abs(o.f-.5)*M<8&&Math.abs(moved.f-.5)*M>8&&high(o)<14?moved.f:o.f,h=high(o)+b.z0
   const many=glass.has(o.k)&&here.length>rows.length&&row(z(o))>=rows.length,q=first(o,(many?[0]:[0,1,-1,2,-2,4,-4,6,-6,8,-8,10,-10,13,-13]).map(j=>({f:f+j/M,z:h})),free);if(q)add(q,o)
  }
  // a taller wall has another row of windows: over those there are, over the door, and the same on the other side
  if(rows.length>here.length&&rise>3){
   const G=B.faces[side],paint=out.faces[side]?.paint||'',drawn=q=>{const T=things[q.k],x=Math.round(q.f*M-T.wide/2),y=q.z-b.z0;let n=0;for(let j=0;j<T.tall;j++)for(let i=0;i<T.wide;i++){const c=paint[(y+j)*G.w+x+i];if(c&&c!='.')n++}return n>T.wide*T.tall*.3}
   const base=out.things.filter(o=>o.side==side&&(glass.has(o.k)||/door|gate/.test(o.k))),l=base.filter(o=>glass.has(o.k)&&o.z-b.z0<b.z1-b.z0-9),mid=f=>Math.abs(f-.5)<.15?.5:f,fs=base.length?[...new Set([...l.map(o=>o.f),...l.map(o=>1-o.f),...base.filter(o=>!l.includes(o)).map(o=>mid(o.f))])]:side=='s'||side=='n'?[.27,.73]:[.5]
   for(const r of rows.slice(Math.max(1,here.length)))for(const f of fs){
    if(!spare)break
    const under=l.find(o=>Math.abs(o.f-f)<.02)||l.find(o=>Math.abs(1-o.f-f)<.02),q=put({...(under?{k:under.k,...(under.mat?{mat:under.mat}:{})}:pane),side,f,z:r+b.z0});if(free(q)&&!drawn(q)&&out.things.every(p=>p.side!=side||!glass.has(p.k)||Math.abs(p.z-q.z)>5||Math.abs(p.f-f)*M>10)){add(q);spare--}
   }
  }
 }

 // --- the roof: as far along the ridge and as far down the slope
 const inside=o=>o.x>a.x0&&o.x<a.x1&&o.y>a.y0&&o.y<a.y1,up=o=>things[o.k].on=='roof'&&(!things[o.k].free||inside(o)),apart=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y)-things[p.k].r-things[q.k].r
 for(const o of d.things.filter(up)){
  const x=b.x0+(o.x-a.x0)/(a.x1-a.x0)*(b.x1-b.x0),y=b.y0+(o.y-a.y0)/(a.y1-a.y0)*(b.y1-b.y0),free=(q,o)=>out.things.every(p=>{const w=from.get(p);return !w||!up(w)||apart(p,q)>-.02||apart(w,o)<.02&&apart(p,q)>=apart(w,o)-.04})
  const q=first(o,[0,.06,-.06,.12,-.12,.2,-.2,.3,-.3].map(j=>({x:x+j,y})),free);if(q)add(q,o)
 }

 // --- the yard: as far from the walls, and a step aside where it would stand in something or before a door
 const doorsA=steps(d),doorsB=steps(out),stood=new Set(standing(d))
 for(const o of d.things.filter(o=>!things[o.k].on||things[o.k].free&&!inside(o))){
  const flat=things[o.k].flat,before=o.y>a.y1,behind=o.y<a.y0
  let x=o.x,y=o.y;if(before)y+=b.y1-a.y1;else if(behind)y+=b.y0-a.y0;else if(o.x<a.x0)x+=b.x0-a.x0;else if(o.x>a.x1)x+=b.x1-a.x1
  if(flat&&before&&doorsA.some(r=>meet(room(o),r)))x+=step // the path goes to the door
  if(flat){add(put({...o,x,y}),o);continue}
  const mine=room(o),yard=out.things.filter(p=>stood.has(from.get(p))),was=doorsA.some(r=>meet(mine,r))
  const free=q=>{if(things[q.k].free&&q.x>b.x0&&q.x<b.x1&&q.y>b.y0&&q.y<b.y1)return false;const r=room(q);return (was||!doorsB.some(p=>meet(r,p)))&&yard.every(p=>!meet(r,room(p))||meet(mine,room(from.get(p))))}
  let q=put({...o,x,y});if(!free(q)){
   q=null;let best=1e9
   for(let i=-28;i<=28;i++)for(let j=-28;j<=28;j++){const u=x+i*.05,v=y+j*.05,w=Math.hypot(u-x,v-y);if(w>=best||u<0||v<0||u>2||v>2)continue;const p=put({...o,x:u,y:v});if(Math.hypot(p.x-u,p.y-v)<.04&&free(p)){best=w;q=p}}
  }
  if(q)add(q,o)
 }
 // in the order somebody set them out, and what was added after them
 const turn=new Map(d.things.map((o,k)=>[o,k]));out.things.sort((p,q)=>(turn.get(from.get(p))??999)-(turn.get(from.get(q))??999))
 return out
}
