// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0 · Copyright 2026 Mechanacor3 (https://github.com/saltpine-isles)
// Every picture of the Simple style by name: how large its cell is, how many frames it has (sides, sizes,
// headings) and what draws them. The board and the menus take their sprites here.
// A painted sheet in an art pack, hand/<name>.png, the same frames in the same grid at any
// scale, stands in for the drawn ones; the two kinds mix freely.
import {Model,hashed as hash,paint,TW,TH} from '../models/pixel.mjs'
import * as S from '../models/scenes.mjs'
import {serpentHead,serpentHump,serpentTail} from '../models/folk3d.mjs'
import {build,family} from '../models/designs.mjs'
import {sized} from '../models/storeys.mjs'
import {bases} from '../models/bases.mjs'

export const headings=['down','downright','right','upright','up','upleft','left','downleft'] // in the order of the ship sheets (art.mjs)
const angle={downright:0,down:Math.PI/4,downleft:Math.PI/2,left:Math.PI*3/4,up:Math.PI*5/4,upleft:Math.PI,upright:-Math.PI/2,right:-Math.PI/4}
export const pics={} // name → {n, grid: [columns, rows], w, h, ax, ay (the foot of the picture in its cell), make(k) → Model, kind, tiles}
// a picture of w × h tiles with `up` pixels of air; make(m, k) paints frame k on model m
function pic(name,kind,n,cols,w,h,up,make,o={}){
 const pad=o.pad||0
 pics[name]={name,kind,n,grid:[cols,Math.ceil(n/cols)],w:(w+h)*32+pad*2,h:up+(w+h)*16+pad,ax:(w+h)*16+pad,ay:up+(w+h)*8,tiles:[w,h],crop:o.crop!==false,line:o.line!==false,title:o.title||S.titles[name]||name,note:o.note||S.notes[name],model:k=>{const m=new Model(w,h,o.views?k:0,up,pad);make(m,k);return m}}
}
const centred=(fn,a=0)=>m=>{const at=m.at.bind(m),c=Math.cos(a),s=Math.sin(a),x=m.w0/2,y=m.h0/2;m.at=p=>at([x+p[0]*c-p[1]*s,y+p[0]*s+p[1]*c,p[2]||0]);fn(m)}
const sizes=[.46,.72,.96,1.2]
export const treeSize=z=>z<.6?0:z<.84?1:z<1.1?2:3

for(const [id,[w,h,up,make]] of Object.entries(S.buildings))pic(id,'building',4,2,w,h,up,make,{views:true,pad:6})
for(const k of ['pine','oak','birch','palm','windpine','orchard'])pic('tree-'+k,'tree',4,4,1,1,72,(m,j)=>S.tree(m,k,.5,.5,sizes[j],k.length+j*3),{pad:14})
for(const [style,list] of Object.entries({rock:[[1,1],[2,2],[3,3],[4,4],[5,5]],'rock-snow':[[3,3],[4,4],[5,5]],'rock-green':[[2,2],[3,3],[4,4],[5,5]],'rock-fire':[[2,2],[3,3],[4,4],[5,5]],'mountain-2':[[2,1],[1,2]],'mountain-3':[[3,1],[1,3]],ore:[[1,1]]}))
 for(const [w,h] of list){const one=w*h==1;pic(style+'-'+w+'x'+h,'rock',one?3:1,one?3:1,w,h,one?40:Math.min(w,h)*32+28,(m,j)=>S.rock(m,w,h,{'rock-snow':'snow','rock-green':'green','rock-fire':'fire',ore:'ore'}[style]||'plain',w*7+h+j*5,one&&style=='rock'?{peak:18+j*4}:{}))}
for(const [id,f] of Object.entries(S.ships))for(const furled of id=='canoe'?[false]:[false,true])
 pic(id+(furled?'-furled':''),'ship',8,4,2,2,60,(m,k)=>centred(f(furled),angle[headings[k]])(m))
for(const [id,f] of Object.entries(S.animals))pic(id,'animal',8,4,1,1,16,(m,k)=>centred(f,angle[headings[k]])(m))
// what lies under the water is left to the board to hide
for(const [id,f,up,title] of [['serpent-head',serpentHead(.7,0,.15),110,'Sea serpent, its head'],['serpent-roar',serpentHead(1,0,1),130,'Sea serpent, roaring'],['serpent-hump',serpentHump(.8),40,'Sea serpent, a hump'],['serpent-tail',serpentTail(),60,'Sea serpent, its tail']])pic(id,'animal',8,4,3,3,up,(m,k)=>centred(f,angle[headings[k]])(m),{title,note:'Big, proud and a little sulky; nobody’s nightmare. The game moves its pieces one behind the other through the water.'})
for(const [id,f] of Object.entries(S.goods))pic('goods-'+id,'icon',1,1,1,1,30,m=>centred(f)(m))
for(const [id,[w,h,up,f]] of Object.entries(S.signs))pic(id,'icon',1,1,w,h,up,m=>f(m))

// --- the ground: tiles painted pixel by pixel ----------------------------------------------------
const P=paint,floor=Math.floor
const meadow=k=>(u,v,X,Y,side)=>{
 if(side!=null)return side<2?P('grass',1):side>6?P('earth',0):P('earth',hash(X>>1,floor(side/2),k)>.7?2:1)
 const q=hash(X,Y,k),t=hash(X>>2,Y>>1,k+9)
 if(q>.985)return P('gold',4);if(t>.93)return P('grass',(X+Y)%3?1:3)
 return P('grass',hash(X>>3,Y>>2,k+40)>.72?3:q>.93?3:2)
}
pic('px-grass','ground',4,4,1,1,0,(m,k)=>S.ground(meadow(k),{skirt:8})(m),{pad:8,line:false,crop:false})
pic('px-sea','ground',6,6,1,1,0,(m,k)=>S.ground((u,v,X,Y)=>{ // two each of deep, middling and shallow
 const d=k>>1,q=hash(X>>3,Y,k+70)+(hash(X>>4,Y>>1,k)>.6?.12:0);return P('sea',q>1.02&&Y%3==1?d+2:hash(X>>3,Y,k+5)>.97?d:d+1)})(m),{line:false,crop:false})
const arm=(mask,u,v,R,n)=>{ // distance inside a cross of arms (bits 1 −y, 2 +x, 4 +y, 8 −x), above 0 when on it
 let d=R-Math.hypot(u,v);if(mask&1&&v<0)d=Math.max(d,R-Math.abs(u));if(mask&2&&u>0)d=Math.max(d,R-Math.abs(v));if(mask&4&&v>0)d=Math.max(d,R-Math.abs(u));if(mask&8&&u<0)d=Math.max(d,R-Math.abs(v));return d+n
}
pic('px-road','ground',16,4,1,1,0,(m,k)=>S.ground((u,v,X,Y)=>{const e=(hash(X>>1,Y,3)-.5)*.05,d=arm(k,u,v,.23,e);return d<0?null:d<.035?P('earth',1):hash(X>>1,Y,8)>.94?P('stone',3):hash(X>>2,Y>>1,4)>.8?P('earth',2):P('earth',3)})(m),{line:false,crop:false})
pic('px-river','ground',16,4,1,1,0,(m,k)=>S.ground((u,v,X,Y)=>{const e=(hash(X>>1,Y,5)-.5)*.05,d=arm(k,u,v,.34,e);return d<0?null:d<.05?P('earth',2):d<.09?P('earth',1):hash(X>>3,Y,k)>.93?P('sea',4):d<.16?P('sea',3):P('sea',2)})(m),{line:false,crop:false})
pic('px-bridge','ground',2,2,1,1,14,(m,k)=>{m.turned(k?Math.PI/2:0,.5,.5,()=>{
 const z=x=>4+6*Math.sin(Math.PI*x);for(let j=0;j<8;j++){const a=j/8,b=(j+1)/8;m.face([[a,.27,z(a)],[a,.73,z(a)],[b,.73,z(b)],[b,.27,z(b)]],'wood',{two:true,lay:'flat',light:j%2?3:2});for(const y of [.27,.73])m.face([[a,y,z(a)],[b,y,z(b)],[b,y,z(b)-4],[a,y,z(a)-4]],'wood',{two:true,lay:'flat',light:1})}
 for(const y of [.27,.73]){for(const x of [.03,.35,.65,.97])m.post(x,y,z(x),z(x)+8,'wood',1,2);for(let j=0;j<8;j++)m.bar([j/8,y,z(j/8)+8],[(j+1)/8,y,z((j+1)/8)+8],'wood',3,1)}})})
const rows=(col,fn)=>(m,k)=>{S.ground((u,v,X,Y)=>P('earth',floor((v+.5)*32)%6<2?1:2))(m);for(let r=0;r<5;r++)for(let j=0;j<9;j++)fn(m,.06+j*.11,.1+r*.2,hash(j,r,k),k)}
pic('field-grain','ground',2,2,1,1,14,rows('gold',(m,x,y,q)=>{m.post(x,y,0,6+q*3,'gold',2,2);m.post(x,y,6+q*3,9+q*3,'gold',q>.5?4:3,2)}),{line:false})
pic('field-cotton','ground',2,2,1,1,14,rows('leaf',(m,x,y,q)=>{m.ball(x,y,3,.055,'leaf');if(q>.35)m.post(x+.01,y+.01,5,6,'lime',4,2)}),{line:false})
pic('field-cane','ground',2,2,1,1,24,rows('leaf',(m,x,y,q)=>{m.post(x,y,0,11+q*6,'leaf',q>.5?3:2,2);m.bar([x,y,11+q*6],[x+.05,y-.05,14+q*6],'leaf',4,1)}),{line:false})
pic('field-apple','ground',2,2,1,1,44,(m,k)=>S.tree(m,'orchard',.5,.5,.62+k*.08,k+1),{line:false,pad:14})
pic('px-fence','ground',4,4,1,1,12,(m,k)=>m.fence([[[.03,.03],[.97,.03]],[[.03,.03],[.03,.97]],[[.97,.03],[.97,.97]],[[.03,.97],[.97,.97]]][k],'wood',7),{line:false}) // −y, −x, +x, +y

// --- pictures only the artist makes --------------------------------------------------------------
// The game dresses houses if it can: the house nearest a farm, a forge, a bakery becomes its worker's home,
// and a second or third family of houses breaks up a street. The Simple style draws all of these as the plain
// house; the sheets print the plain house too, with what to add. of: whose picture is on the sheet.
const extra=(name,of,title,note)=>{pics[name]={...pics[of],name,of,title,note}}
for(const [t,who] of [[0,'Cottage'],[1,'Townhouse']])for(const [trade,note] of Object.entries(S.trades))extra('house-'+t+'-'+trade,'house-'+t,who+' of a '+trade,note)
for(const [t,who] of [[0,'cottage'],[1,'townhouse']])for(const [c,nth] of [['c','Second'],['d','Third']])extra('house-'+t+'-'+c,'house-'+t,nth+' '+who,'The same house in other hands: another roof colour, other shutters, a garden, washing on a line. Keep it timber and lime.')

// --- houses from the workshop --------------------------------------------------------------------
// own.all: every house on the shelf that is not thrown out, id → {id, pic, name, by, job, design}. The version is
// in the picture's name, so a house saved again is a new picture. A home has a picture for each size, as its people
// rise (storeys.mjs). own.sizes: what a building wears (wearing) → the same with a key and the design of that size.
// own.by: the version the board shows, by the same key, which lags behind until the new one is painted (art.mjs);
// own.coming: the keys of those with nothing to show yet. own.n moves whenever any of it does.
export const coming=Object.assign(new Set(),{n:0}),own={n:0,all:new Map(),sizes:new Map(),by:new Map(),coming}
// '<design>~<tier>' for a building of the world, '' when it wears no design
export const wearing=o=>o.look?o.look+'~'+(o.n=='house'&&o.tier||0):''
export function shelve(list){
 own.all=new Map(list.filter(h=>!h.out).map(h=>{
  return [h.id,{id:h.id,v:h.v,pic:'design-'+h.id+'-'+h.v+'-'+h.design.base,name:h.design.name,by:h.design.by,job:h.design.job,design:h.design}]
 }))
 own.sizes=new Map([...own.all.values()].flatMap(h=>(family(h.design.base)||[h.design.base]).map((base,t)=>{
  const id='design-'+h.id+'-'+h.v+'-'+base,B=bases[base];if(!pics[id])pic(id,'building',4,2,...B.plot,B.up,m=>build(sized(h.design,base))(m),{views:true,pad:6,title:h.name,note:''})
  const key=h.id+'~'+t;return [key,{...h,key,pic:id,get design(){return sized(h.design,base)}}]
 })))
 for(const key of [...own.by.keys()])if(!own.sizes.has(key))own.by.delete(key)
 own.n++
}
// let go of the pictures nothing shows any more; wanted: keep only the paintings of these keys
export function tidy(art,wanted){
 const keep=new Set([...own.sizes.values(),...own.by.values()].map(h=>h.pic)),shown=wanted&&new Set(wanted.flatMap(k=>[own.sizes.get(k)?.pic,own.by.get(k)?.pic]))
 for(const id of Object.keys(art))if(id.startsWith('design-')&&!(shown||keep).has(id))delete art[id]
 for(const id of Object.keys(pics))if(id.startsWith('design-')&&!keep.has(id)){delete pics[id];for(const k of [...made.keys()])if(k.startsWith(id+'#'))made.delete(k)}
}

// frame k as pixels: {w, h, data, ax, ay, top}. whole: the full cell, as on the sheets
export function frame(name,k=0,{whole=false}={}){
 const p=pics[name],m=p.model(k),out=m.done({crop:p.crop&&!whole,line:p.line});return out
}

// --- in the browser: sprites for island.mjs ---------------------------------------------------------
// A sprite: {px: true, img, w, h, ax, ay (its foot), k (board units a pixel), top}
const made=new Map(),hand=new Map()
const SCALE=80/TW
function canvasOf(f){const c=document.createElement('canvas');c.width=f.w;c.height=f.h;c.getContext('2d').putImageData(new ImageData(f.data,f.w,f.h),0,0);return c}
export function sprite(name,k=0){
 const p=pics[name];if(!p)return null
 const key=name+'#'+k,h=hand.get(name);if(p.of&&!h)return sprite(p.of,k)
 if(made.has(key))return made.get(key)
 let s
 if(h){ // the artist's sheet, cut into the same cells
 const cw=h.naturalWidth/p.grid[0],ch=h.naturalHeight/p.grid[1],c=document.createElement('canvas'),z=p.w/cw;c.width=Math.round(cw);c.height=Math.round(ch);c.getContext('2d').drawImage(h,(k%p.grid[0])*cw,floor(k/p.grid[0])*ch,cw,ch,0,0,c.width,c.height)
 const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let tx=.5,ty=0
 find:for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++)if(d[(y*c.width+x)*4+3]>128){tx=x/c.width;ty=y/c.height;break find}
 s={px:true,hand:true,img:c,w:c.width,h:c.height,ax:p.ax/z,ay:p.ay/z,k:SCALE*z,top:tx,high:ty}
 }else{const f=frame(name,k);s={px:true,img:canvasOf(f),w:f.w,h:f.h,ax:f.ax,ay:f.ay,k:SCALE,top:f.top,high:0}}
 made.set(key,s);return s
}
// a small picture for the menus, as an address for <img>; null when the Simple style has none
const urls=new Map()
export function iconURL(name){
 if(!pics[name])return null
 if(!urls.has(name)){
 const s=sprite(name),n=Math.max(s.w,s.h),c=document.createElement('canvas');c.width=c.height=n+(n&1);const g=c.getContext('2d');g.imageSmoothingEnabled=!!s.hand;g.drawImage(s.img,floor((c.width-s.w)/2),floor((c.height-s.h)/2));urls.set(name,c.toDataURL())
 }
 return urls.get(name)
}
// give art (art.mjs) every sprite under the names the board uses; each is painted when first asked for
export function dress(art){
 const lazy=(o,id,get)=>Object.defineProperty(o,id,{configurable:true,enumerable:true,get})
 for(const [name,p] of Object.entries(pics)){
 if(p.of&&!hand.has(name))continue
 if(p.kind=='building')lazy(art,name,()=>{const s=sprite(name);if(!s.views){s.views={};for(const k of [0,1,2,3])lazy(s.views,k,()=>sprite(name,k))}return s})
 else if(p.kind=='ship'||p.kind=='animal'){headings.forEach((h,k)=>lazy(art,name+'-'+h,()=>sprite(name,k)));lazy(art,name,()=>sprite(name,1))}
 else if(p.kind=='rock'){const [,id,size]=name.match(/^(.*)-(\dx\d)$/);if(!Object.hasOwn(art,id))lazy(art,id,()=>({px:true,sizes:rocks[id]}));lazy(rocks[id]??={},size,()=>sprite(name))}
 else if(p.kind!='icon')lazy(art,name,()=>({px:true,frames:p.n,at:k=>sprite(name,k)}))
 }
}
const rocks={}
// paintings from an art pack: hand/<name>.png
export function hang(files,done){
 for(const f of files.keys()){
 const name=f.match(/^art\/hand\/([a-z0-9-]+)\.png$/)?.[1];if(!pics[name])continue
 if(hand.has(name)){done?.(name);continue}
 const img=new Image();img.onload=()=>{hand.set(name,img);urls.delete(name);for(const key of [...made.keys()])if(key.startsWith(name+'#'))made.delete(key);done?.(name)};img.src='/'+f
 }
}
