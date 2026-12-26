// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0 · Copyright 2026 Mechanacor3 (https://github.com/saltpine-isles)
// Every picture on the board: painted here in the browser from models and patterns (models.mjs, stage.mjs), drawn as
// pixel art (pixelset.mjs), or loaded from an art pack. The game comes without packs; a server may add some (config.mjs).
// A pack is a folder with a pack.json, {name, about, files: ["buildings/hall.webp", …]}, named as in sprites.mjs.
import {dress as pixels,hang as hangAll,shelve,tidy,own,pics,sprite as pixel} from './pixelset.mjs'
import {build,smokeOf} from '../models/designs.mjs'
import {bases,turning,sailsAt} from '../models/bases.mjs'
import {catalog,themes} from './sprites.mjs'
import {ask,asset} from '../../../js/host/link.mjs'
import {packs} from '../../../js/config.mjs'
import {originOf} from '../../../js/world/rules.mjs'
export {themes}

// The UI reads goods PNGs directly by path. Their names can overlap map sprites (ore).
const sprites=catalog.filter(a=>a.kind!='icon')
export const byId=Object.fromEntries(sprites.map(a=>[a.id,a]))

// Three styles. 'model' draws everything here in the browser, from 3D models in the workshop's patterns. 'simple' is the
// game's own pixel art (pixelset.mjs: plain models, flat tile water, square coasts, no effects), light enough for slow
// browsers. 'painted' is there only with an art pack, and loads every building as a picture. Only presentation changes.
const stored=k=>typeof localStorage!='undefined'?localStorage.getItem(k):null
export const styles={model:['Modelled','Everything built in 3D here in your browser, the same houses as in the workshop'],...(packs.length?{painted:['Painted','Every building a painted picture, from this server’s art pack. The most to load']}:{}),simple:['Simple','Pixel art: plain buildings, tile water, no animation. Lightest']}
export const quality={style:Object.hasOwn(styles,stored('saltpine.look')||'')?stored('saltpine.look'):'model'}
export const src=f=>files.get(f) // where a pack keeps a picture

// loaded sprites: id → {img, w, h} (trimmed canvas)
export const art={},files=new Map()
const loading=new Set(),sheeted=new Set() // sprite ids a present sheet supplies
// pictures on their way that nothing stands in for yet: the board leaves those plots bare for the moment
const due=new Map()
export const coming={n:0,peaks:0,little:0,has:id=>due.has(id)}
// the modelled style has no use for pictures of buildings
const needs=a=>quality.style=='painted'||quality.style=='model'&&!['building','variant','culture','overlay'].includes(a.kind=='sheet'?byId[a.of]?.kind:a.kind)
function load(id,file,done){
 const img=new Image(),of=byId[id].of&&byId[id].kind=='sheet'?byId[id].of:id
 loading.add(id);if(!art[of]&&quality.style!='simple'){due.set(of,(due.get(of)||0)+1);coming.n++}
 const here=()=>{loading.delete(id);if(due.has(of)){const n=due.get(of)-1;n>0?due.set(of,n):due.delete(of);coming.n++}}
 img.onload=()=>{here();if(!needs(byId[id]))return;if(byId[id].kind=='sheet')slice(byId[id],img);else art[id]=trim(img);done?.(id)}
 img.onerror=()=>{here();done?.(id)}
 img.src=file
}
// Sheets marked plot: true set every view on the same plot: in a 512 px cell the footprint's
// diamond is 440 px wide with its bottom tip at (…, 500), so its corners are known and only the empty sky
// above the roof is cropped.
export const plotOf=(w,h,z=1)=>{const u=440/(w+h),cx=256,cy=390;return {L:[(cx-(w+h)/2*u)*z,(cy+(h-w)/4*u)*z],B:[(cx+(w-h)/2*u)*z,(cy+(w+h)/4*u)*z],R:[(cx+(w+h)/2*u)*z,(cy+(w-h)/4*u)*z]}}
function onPlot(c,[w,h],view,depot){
 const W=c.width,H=c.height,p=c.getContext('2d').getImageData(0,0,W,H).data,base=view%2?plotOf(h,w,W/512):plotOf(w,h,W/512)
 let y0=0,sx=0,n=0
 for(;y0<H&&!n;y0++)for(let x=0;x<W;x++)if(p[(y0*W+x)*4+3]>60){sx+=x;n++}
 y0=Math.max(0,y0-1)
 // Pale fragments of the old backdrop cling to a few exposed flagpoles.
 // Replace just the narrow vertical run above the roof, keeping its true tip.
 if(depot&&n){
 const x=Math.round(sx/n),g=c.getContext('2d')
 let y=y0
 pole: for(;y<H;y++){
 for(let u=0;u<W;u++)if(Math.abs(u-x)>8&&p[(y*W+u)*4+3]>60)break pole
 }
 if(y-y0>=18&&y<H){
 g.clearRect(0,y0,W,y-y0)
 g.fillStyle='#604022';g.fillRect(x-2,y0+2,4,y-y0-2)
 g.fillStyle='#c69257';g.fillRect(x-1,y0+2,1.5,y-y0-2)
 g.fillStyle='#e8b855';g.beginPath();g.arc(x,y0+3,2.5,0,2*Math.PI);g.fill()
 }
 }
 const o=document.createElement('canvas');o.width=W;o.height=H-y0;o.getContext('2d').drawImage(c,0,-y0)
 for(const k in base)base[k][1]-=y0
 return {img:o,w:W,h:H-y0,top:n?(sx/n+.5)/W:.5,base}
}
// Cut a sheet into its cells. Every cell keeps the sheet's own scale: ref is the base heading's
// trimmed width and at its anchor (the hull's middle), so the game draws all headings at one size
// and sets each one's hull where the base sprite's hull would be.
function slice(sheet,img){
 const [cols,rows]=sheet.grid,cw=Math.floor(img.naturalWidth/cols),ch=Math.floor(img.naturalHeight/rows),out={}
 sheet.cells.forEach((name,k)=>{
 const c=document.createElement('canvas');c.width=cw;c.height=ch
 const g=c.getContext('2d');g.drawImage(img,(k%cols)*cw,Math.floor(k/cols)*ch,cw,ch,0,0,cw,ch)
 if(sheet.views){out[name]=sheet.plot?onPlot(c,byId[sheet.of].size,name,/\/(hall|outpost|warehouse)$/.test(sheet.of)):trim(c);return}
 // a sheet painted on magenta is keyed; one with real transparency (a clear corner) is left as is,
 // since the key would also thin purple cloth and red-blue paint
 const d=g.getImageData(0,0,cw,ch);if(d.data[3]==255){unmix(d.data);g.putImageData(d,0,0)}
 const t=trim(c);t.anchor=hull(t.img);out[name]=t
 })
 if(sheet.views){
 // Keep view zero under the usual id so variants, menus and resolution swaps still work.
 art[sheet.of]={...out[0],views:out,sheet:sheet.id}
 return
 }
 const base=out.downright||Object.values(out)[0]
 for(const [name,t] of Object.entries(out)){
 const id=sheet.of+'-'+name
 art[id]={...t,sheet:sheet.id,ref:{w:base.w,h:base.h,anchor:base.anchor}}
 if(name=='downright')art[sheet.of]=art[id]
 }
}
// Magenta backgrounds from generators that cannot paint transparency, with soft edges and shadows
// painted onto the magenta: a pixel's magenta excess (the smaller of red and blue, minus green)
// sets its transparency, and the magenta is taken back out of its colour. Pure magenta vanishes,
// a dark shadow becomes a see-through dark shadow, and edges lose their pink fringe.
function unmix(p){
 for(let k=0;k<p.length;k+=4){
 const m=Math.min(p[k],p[k+2])-p[k+1];if(m<=0)continue
 const a=Math.max(0,1-m/235)
 if(a<.04){p[k+3]=0;continue}
 const bg=255*(1-a)
 p[k]=Math.max(0,Math.min(255,(p[k]-bg)/a));p[k+1]=Math.max(0,Math.min(255,p[k+1]/a));p[k+2]=Math.max(0,Math.min(255,(p[k+2]-bg)/a))
 p[k+3]=Math.round(p[k+3]*a)
 }
}
// the middle of a ship's hull in trimmed pixels: the centre of the solid pixels in its lowest third
function hull(c){
 const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data
 let sx=0,sy=0,n=0
 for(let y=Math.floor(c.height*.67);y<c.height;y++)for(let x=0;x<c.width;x++)if(d[(y*c.width+x)*4+3]>150){sx+=x;sy+=y;n++}
 return n?[sx/n,sy/n]:[c.width/2,c.height]
}
let told=null // tells the page that another sprite arrived
// paintings for the simple style; the board counts the sprites to see that something changed
const hang=(files,done)=>hangAll(files,name=>{if(quality.style!='simple')return;pixels(art);art['hung '+name]={};done?.(name)})
// The houses people make in the workshop. The pixel style draws them like any other; the painted one needs
// the painted materials (art/workshop/) and the graphics card, and goes without until both are there.
let shelfAt=null,listed=null,bench=null
// n: the shelf's own count; wanted: the designs somebody lives in, each in the size it has there (pixelset.mjs, wearing), the only ones worth painting;
// slots: which of the game's own looks a design stands in for (models.mjs, stand)
let wanted=[],standing=null,fresh=true
export async function loadHomes(n,ids=[],slots=null){
 const more=ids.join()!=wanted.join();wanted=ids;standing=slots;fresh=true
 if(n==null||n===shelfAt){if(more)showHomes();return}
 shelfAt=n
 try{const r=await ask('designs');if(!r.ok)throw 0;shelve(await r.json());fresh=true;coming.n++;await showHomes()}catch{shelfAt=null}
}
// In the painted style each design is painted here, by the graphics card, one side at a time between frames.
// A new version takes the old one's place once it is ready, not before.
let busy=false
async function showHomes(){
 if(quality.style=='simple'){own.coming.clear();for(const h of own.sizes.values())own.by.set(h.key,h);pixels(art);tidy(art);own.n++;return told?.('homes')}
 const next=()=>wanted.map(k=>own.sizes.get(k)).find(h=>h&&!art[h.pic])
 for(const k of wanted){const h=own.sizes.get(k);if(h&&!art[h.pic]&&!art[own.by.get(k)?.pic]){own.by.set(k,h);own.coming.add(k)}}
 if(own.coming.size){own.n++;own.coming.n++}
 if(busy)return
 busy=true
 try{
  await listed;const S=next()&&await import('../models/stage.mjs'),b=S&&await atBench()
  for(let h;b&&quality.style!='simple'&&(h=next());){
   // a town of many different houses keeps smaller pictures
   const p=pics[h.pic],n=wanted.length,fine=n>48?2:n>20?3:4,v=[],of={plot:bases[h.design.base].plot,make:build(h.design,{sails:!turning(h.design.base)}),smoke:smokeOf(h.design)}
   for(const k of [0,1,2,3]){v.push(S.painted(b,of,k,p,fine));await held;await new Promise(r=>setTimeout(r))}
   if(quality.style=='simple')break
   if(turning(h.design.base))for(const p of v)p.sails=true
   art[h.pic]={...v[0],views:v};own.by.set(h.key,h);own.coming.delete(h.key);own.coming.n++;tidy(art,wanted);own.n++;told?.('homes')
  }
 }catch(e){console.warn('Workshop houses:',e)}
 busy=false;if(quality.style=='simple')return
 own.coming.clear();own.coming.n++;own.n++;told?.('homes')
}
// the graphics card with the painted materials on it, or null where there is none
const atBench=()=>bench??=import('../models/stage.mjs').then(async S=>{const l=await S.loadSkins();if(!l.length)return null;const b=new S.Stage(document.createElement('canvas'));b.dress(l);return b}).catch(()=>null)

// --- the modelled style: buildings painted here, from their models ------------------------------------
// While a page lies over the board nothing is painted here (halt), or the walk under way would stutter. What is still
// missing is painted when one comes back.
let held=null
export const halt=on=>{if(on){if(!held){let open;held=new Promise(r=>open=r);held.open=open}}else{held?.open();held=null}}
// The board asks for a picture by what it shows (modelled) and draws it once it is there. What it needs now is
// painted first; the other sides follow when the browser has nothing better to do, so the camera can turn.
let models=null,wake=null
const jobs=new Map(),drawn=new Map() // jobs: id#side → {r, k, icon}, those the board waits for. drawn: id → recipe, all sides wanted
export function modelled(base,style,v,trade,k,icon=false,more=0){
 if(!models){wake??=import('../models/models.mjs').then(m=>{models=m;coming.n++;told?.('models')}).catch(e=>{console.warn('Models:',e);models={model:base=>({id:'model-plain/'+base,plain:base})};coming.n++;told?.('models')});return ''}
 if(fresh){fresh=false;if(models.stand?.(standing,own.all))coming.n++}
 const r=models.model(base,style,v,trade,more),key=r.id+'#'+k
 if(!art[r.id]?.views[k]){const j=jobs.get(key);if(!j){jobs.set(key,{r,k,icon});coming.n++;paintModels()}else j.icon||=icon}
 return r.id
}
let painting=false,pace=0 // pace: milliseconds a picture takes; without a graphics card they are painted a little smaller
const rest=()=>new Promise(r=>jobs.size||extras.size?setTimeout(r):window.requestIdleCallback?requestIdleCallback(r,{timeout:400}):setTimeout(r,60))
function spare(){for(const [id,r] of drawn)for(const k of [0,1,2,3])if(!art[id]?.views[k])return {r,k};return null}
async function paintModels(){
 if(painting)return
 painting=true
 try{
  await listed;const S=await import('../models/stage.mjs'),b=await atBench();let since=performance.now(),burst=0
  // on a slow machine a rest lasts a whole slow frame: then the next burst may take half as long as that
  const pause=async()=>{await held;const t=performance.now();await rest();since=performance.now();burst=Math.min(200,(since-t)*.5)}
  // the Painted style takes only what lies at the shore and the ornaments (the jobs it has) from here: nobody painted them
  const shore=()=>quality.style=='painted'&&[...extras].find(([k])=>ashore(k))
  for(let j;quality.style=='model'?jobs.size||extras.size||(j=spare()):shore()||jobs.size;){
   const at=shore();if(at||!jobs.size&&extras.size){ // people and mountains, once the buildings stand
    let [key,x]=at||extras.entries().next().value;if(!at&&key.startsWith('figure'))for(const e of extras)if(!e[0].startsWith('figure')){[key,x]=e;break}
    extras.delete(key);try{x.done(b?x.paint(S,b):null)}catch(e){console.warn(key,e);x.done(null)}
    if(performance.now()-since>Math.max(14,burst))await pause();continue
   }
   if(jobs.size)j=jobs.values().next().value
   const {r,k}=j,t0=performance.now();let s=null
   if(b&&!r.plain)try{s=S.painted(b,r,k,frameOf(r),quality.style=='painted'?FINE:ROUGH)}catch(e){console.warn(r.id,e)}
   pace=pace?pace*.7+(performance.now()-t0)*.3:performance.now()-t0
   // no graphics card, or a model that will not do: the simple style's picture
   s||=pixel(r.plain||r.id.split('/')[1],k)||pixel('house-0',k)
   if(r.sails&&b)s.sails=true
   art[r.id]={...s,...art[r.id],views:{...art[r.id]?.views,[k]:s}};drawn.set(r.id,r)
   if(jobs.delete(r.id+'#'+k)){coming.n++;if(j.icon)told?.('models')}
   // several between two frames where the machine can, and one at a time once nobody is waiting
   if(!jobs.size&&!extras.size||performance.now()-since>Math.max(40,burst))await pause()
  }
 }finally{painting=false}
}
// Every picture is painted at ROUGH pixels a board unit, enough from a distance. Those on the screen close by are
// painted again at FINE (the board asks each frame: sharper), and the ones not seen for longest go back to the first.
const ROUGH=2,FINE=4,SHARP=90,sharp=new Map() // id#side → {id, k, low, at}
const frameOf=({plot:[w,h],up})=>({w:(w+h)*32+12,h:up+(w+h)*16+6,ax:(w+h)*16+6,ay:up+(w+h)*8})
export function sharper(id,k){
 const key=id+'#'+k,have=sharp.get(key),now=performance.now();if(have){have.at=now;return}
 const r=drawn.get(id),low=art[id]?.views?.[k];if(!r||r.plain||!low?.hand||pace>80||jobs.size||extras.has('sharp '+key))return
 if(sharp.size>=SHARP){
  let old=null;for(const e of sharp)if(!old||e[1].at<old[1].at)old=e
  if(now-old[1].at<3000)return // all of them are on the screen
  const {id:i,k:q,low:l}=old[1];if(art[i]?.views)art[i].views[q]=l;sharp.delete(old[0])
 }
 later('sharp '+key,(S,b)=>S.painted(b,r,k,frameOf(r),FINE),s=>{if(!s||art[id]?.views[k]!==low)return;if(low.sails)s.sails=true;art[id].views[k]=s;sharp.set(key,{id,k,low,at:performance.now()})})
}
// --- the modelled style's people and mountains -----------------------------------------------------------
let level=true // whether this machine can paint them
const extras=new Map() // name → {paint(S, stage), done(sprite or null)}
const later=(key,paint,done)=>{if(!extras.has(key)){extras.set(key,{paint,done});paintModels()}}
let Folk=null,Peaks=null,persons=new Map(),outfits={},peopleAt=null
const figures=new Map(),strides=new Set() // name#pose#side → a sprite, or null while it is painted; name#side of those with every pose
export const person=()=>Folk
// the people somebody made in the wardrobe, and which outfits of the townsfolk they stand in for
export async function loadPeople(n,slots){
 outfits=slots||{};if(n==null||n===peopleAt)return;peopleAt=n
 try{const r=await ask('people');if(!r.ok)throw 0;const l=await r.json(),P=await import('../models/people.mjs');persons=new Map(l.flatMap(h=>{try{return [[h.id,P.clean(h.design).look]]}catch{return []}}))}catch{peopleAt=null}
}
const lend=slot=>persons.get(outfits[slot]?.id)
// A walker or a cart from side k (0 to 3: which way it goes, as a turned building), in a stride's pose. Null while
// there is no picture yet, undefined where there will never be one (no graphics card). what: {people, calling, seed} or {cart: is it full}
export function figure(what,pose,k){
 if(!level)return undefined
 if(!Folk){if(Folk===null){Folk=0;Promise.all([import('../models/people.mjs'),import('../models/folk3d.mjs')]).then(([P,F])=>Folk={...P,cart:F.cart})}return null}
 const L=what.cart==null?Folk.worn(what.people,what.calling,what.seed,lend,what.trade):null,name=L?L.key??=Folk.nameOf(L):'cart'+what.cart,at=(p,q)=>name+'#'+p+'#'+q
 const ask=(p,q)=>{
  const key=at(p,q),have=figures.get(key);if(have!==undefined)return have
  figures.set(key,null);if(figures.size>8000){strides.clear();for(const key of [...figures.keys()].slice(0,1000))figures.delete(key)}
  const make=L?Folk.person(L,p):Folk.cart(what.cart?'earth':null),of={plot:[0,0],make,smoke:null}
  later('figure '+key,(S,b)=>S.painted(b,of,q,L?{w:30,h:26,ax:15,ay:20}:{w:36,h:26,ax:18,ay:14},4),s=>{if(s)figures.set(key,s);else level=false})
  return null
 }
 // nobody shows before they can be drawn from every side, nor strides before the whole stride is there: no blinking
 const still=[0,1,2,3].map(q=>ask(-1,q));if(!still.every(Boolean))return null
 if(pose<0)return still[k]
 const way=name+'#'+k;if(!strides.has(way)){let all=true;for(let p=0;p<Folk.POSES;p++)if(!ask(p,k))all=false;if(!all)return still[k];strides.add(way)}
 return figures.get(at(pose,k))||still[k]
}
// Asks for every picture there is of somebody, and says whether they are all there (or never will be)
export function rehearse(what){
 if(!level)return true
 if(!figure(what,-1,0))return !level
 let all=true;for(let k=0;k<4;k++){figure(what,0,k);const L=Folk.worn(what.people,what.calling,what.seed,lend,what.trade);if(!strides.has((L.key??=Folk.nameOf(L))+'#'+k))all=false}
 return all
}
// a windmill's sails from side k, at a step of their turn (bases.mjs); the picture is laid over the mill's own
export function mill(step,k){
 const key='sails#'+step+'#'+k,have=figures.get(key);if(have||!level)return have
 if(have===undefined){figures.set(key,null);later(key,(S,b)=>S.painted(b,{plot:[2,2],make:sailsAt(step),smoke:null},k,{w:140,h:200,ax:70,ay:160},3),s=>s?figures.set(key,s):level=false)}
 return figures.get('sails#0#'+k)
}
// Trees, ships and what lies on the shore, painted from the models of little.mjs: variant v from side k. All pictures of
// a kind come into use at once, so that a wood changes in one go. Null while they are on their way, undefined where
// there is no such model or no graphics card: use the painted picture. The Painted style borrows what lies at the shore.
const ashore=k=>/^(little )?(dock|launch|landing)/.test(k)
let Little=null
const kinds=new Map() // id → {left, pics}
export function little(id,v,k){
 if(!level||quality.style!='model'&&!(quality.style=='painted'&&ashore(id)))return undefined
 if(!Little){if(Little===null){Little=0;import('../models/little.mjs').then(m=>{Little=m;told?.('little')}).catch(e=>{console.warn('Little things:',e);Little={little:{}}})}return null}
 const L=Little.little[id];if(!L)return undefined
 let e=kinds.get(id);if(!e){
  kinds.set(id,e={left:L.n*L.sides,pics:new Map()})
  for(let u=0;u<L.n;u++)for(let j=0;j<L.sides;j++){const q=L.sides==8?j/2:j,r=Little.recipe(id,u);later('little '+id+u+'#'+q,(S,b)=>S.painted(b,r,q,r,FINE),s=>{if(!s){level=false;return}e.pics.set(u+'#'+q,s);if(!--e.left){coming.little++;told?.('little')}})}
 }
 return e.left?null:e.pics.get(v%L.n+'#'+k)
}
// The mountain on a block of the real world, seen from side q. Undefined: no such pictures here, use the painted rock.
const summits=new Map()
// When the sea grows, everything may move on its board (rules.mjs, shift): the pictures go along, and what still waits to
// be painted is asked for again at its new place.
let boardAt=null
function follow(s){
 const [x,y]=originOf(s),now={id:s.id,x,y},was=boardAt;boardAt=now
 if(!was||was.id===now.id&&was.x===x&&was.y===y)return
 for(const k of [...extras.keys()])if(k.startsWith('peak '))extras.delete(k)
 const old=[...summits];summits.clear();if(was.id!==now.id)return
 for(const [k,e] of old)if(e.art){const [r,q]=k.split('#'),[a,b,w,h]=r.split(',').map(Number);e.want=null;summits.set([a+x-was.x,b+y-was.y,w,h].join()+'#'+q,e)}
}
// ask false: only the picture there is, without having it painted.
export function summit(s,rect,q,ask=true){
 if(!level||quality.style!='model')return undefined
 if(!Peaks){if(Peaks===null){Peaks=0;import('./peaks.mjs').then(m=>{Peaks=m;coming.peaks++}).catch(e=>{console.warn('Peaks:',e);level=false;coming.peaks++})}return null}
 follow(s)
 const key=rect.join()+'#'+q,sig=Peaks.sign(s,rect);let e=summits.get(key)
 if(!e){
  if(!ask)return null
  summits.set(key,e={sig:null,want:null,art:null})
  // turned views are kept a while; a big world does not need them all, nor everything ever passed over
  if(summits.size>900&&summits.size%100==0){for(const [k] of [...summits].slice(0,300))if(!k.endsWith('#'+q))summits.delete(k);if(summits.size>2500)for(const k of [...summits.keys()].slice(0,300))summits.delete(k)}
 }
 if(ask&&e.sig!==sig&&e.want!==sig){e.want=sig
  extras.delete('peak '+key);later('peak '+key,(S,b)=>Peaks.peak(b,s,rect,q,2),a=>{coming.peaks++;if(a){e.art=a;e.sig=sig}else level=false})}
 return e.art
}
export const memory=()=>{const l=[['buildings',Object.entries(art).filter(([k])=>/^(model|design)-/.test(k)).flatMap(([,a])=>Object.values(a.views||{}))],['pictures',Object.entries(art).filter(([k])=>!/^(model|design)-/.test(k)).map(([,a])=>a)],['people',[...figures.values()]],['mountains',[...summits.values()].map(e=>e.art)]];return Object.fromEntries(l.map(([n,a])=>{const seen=new Set();let b=0;for(const s of a)if(s?.img&&!seen.has(s.img)){seen.add(s.img);b+=s.img.width*s.img.height*4}return [n,{n:seen.size,mb:+(b/2**20).toFixed(1)}]}))}
// is any picture of the ground, a building or a mountain on its way? (People may come later)
export const awaited=()=>!listed||!!due.size||!!jobs.size||!!own.coming.size||[...extras.keys()].some(k=>k.startsWith('peak'))
// everything a building could show is here
export const settled=()=>!!listed&&!jobs.size&&!extras.size&&(quality.style!='model'||!!models)&&artListed&&!due.size&&!own.coming.size&&shelfAt!=null
let artListed=false
export async function loadArt(onload){
 told=onload
 if(quality.style=='simple')pixels(art)
 listed=(async()=>{for(const p of packs)try{
  const at=new URL(p.replace(/\/?$/,'/'),asset('')).href,r=await fetch(at+'pack.json');if(!r.ok)throw Error(r.status)
  for(const f of (await r.json()).files)if(/^([a-z0-9-]+\/)*[a-z0-9-]+\.(png|webp)$/.test(f))files.set('art/'+f.replace(/\.webp$/,'.png'),at+f)
 }catch(e){console.warn('Art pack '+p+':',e.message)}return true})()
 await listed;artListed=true;if(!listed)return
 showHomes()
 if(quality.style=='simple')return hang(files,onload)
 // themed houses are found by name: house-1-smith.png, house-1-c-smith.png
 for(const f of files.keys()){
 const file=f.replace(/-sheet\.png$/,'.png')
 const m=file.match(/^art\/buildings\/(house-\d(?:-[b-z])?)-([a-z]+)\.png$/)
 if(m&&themes[m[2]]&&byId[m[1]])byId[m[1]+'-'+m[2]]={...byId[m[1]],id:m[1]+'-'+m[2],file,theme:m[2]}
 }
 for(const a of Object.values(byId)){
 if(!['building','variant','culture'].includes(a.kind))continue
 const file=a.file.replace(/\.png$/,'-sheet.png'),id=a.id+'-sheet'
 if(files.has(file))byId[id]={id,file,kind:'sheet',of:a.id,views:true,plot:a.plot,culture:a.culture,grid:[2,2],cells:[0,1,2,3]}
 }
 // a sheet that is present supplies its headings, so their single files are skipped
 for(const a of Object.values(byId))if(a.kind=='sheet'&&files.has(a.file)){sheeted.add(a.of);for(const c of a.cells)sheeted.add(a.of+'-'+c)}
 for(const a of Object.values(byId))if(files.has(a.file)&&!sheeted.has(a.id)&&needs(a)&&(!a.culture||worn.has(a.culture)))load(a.id,src(a.file),onload)
}
// The buildings of another people load the first time someone on the chart builds in their style.
const worn=new Set()
export function wantStyle(style){
 if(worn.has(style)||quality.style=='simple')return
 worn.add(style);if(quality.style!='painted')return
 for(const a of Object.values(byId))if(a.culture==style&&files.has(a.file)&&!sheeted.has(a.id))load(a.id,src(a.file),told)
}
// switch style: every loaded sprite is dropped, and any but the simple style needs loadArt again afterwards
export function setStyle(style){
 quality.style=style;localStorage.setItem('saltpine.look',style)
 for(const id in art)delete art[id]
 jobs.clear();drawn.clear();sharp.clear()
 if(style=='simple'){pixels(art);hang(files,told)}
}
function trim(img){
 const c=document.createElement('canvas');c.width=img.naturalWidth||img.width;c.height=img.naturalHeight||img.height
 const g=c.getContext('2d');g.drawImage(img,0,0)
 const d=g.getImageData(0,0,c.width,c.height),p=d.data
 let x0=c.width,y0=c.height,x1=-1,y1=-1
 for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++){
 const k=(y*c.width+x)*4
 if(p[k]>235&&p[k+1]<40&&p[k+2]>235)p[k+3]=0 // magenta key
 if(p[k+3]>240)p[k+3]=255;else if(p[k+3]<12)p[k+3]=0 // generators leave solids at ~253 and faint noise
 if(p[k+3]>16){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
 }
 if(x1<0)return {img:c,w:c.width,h:c.height,top:.5}
 // the highest opaque pixels: a ship's masthead, where the game flies the pennant
 let tx=0,tn=0;for(let x=x0;x<=x1;x++)if(p[(y0*c.width+x)*4+3]>16){tx+=x;tn++}
 g.putImageData(d,0,0)
 const o=document.createElement('canvas');o.width=x1-x0+1;o.height=y1-y0+1
 o.getContext('2d').drawImage(c,x0,y0,o.width,o.height,0,0,o.width,o.height)
 return {img:o,w:o.width,h:o.height,top:(tx/tn-x0+.5)/o.width,base:ground(p,c.width,x0,y0,x1,y1)}
}
// The painted ground diamond under a building: its left, bottom and right corners in trimmed
// pixels, so the board can warp the sprite until that diamond sits exactly on the footprint.
// Walking up from the bottom, a diamond's side edge moves outward about two pixels a row and a
// wall does not, so a corner is the last row where the outline was still moving out.
function ground(p,W,x0,y0,x1,y1){
 const H=y1-y0+1,w=x1-x0+1,on=(x,y)=>p[((y+y0)*W+x+x0)*4+3]>16
 const edge=(y,left)=>{if(left){for(let x=0;x<w;x++)if(on(x,y))return x}else{for(let x=w-1;x>=0;x--)if(on(x,y))return w-1-x}return null}
 const corner=left=>{
 let mn=1e9,best=-1
 for(let y=H-1;y>=0;y--){
 const e=edge(y,left);if(e==null)continue
 if(e<mn-.5){mn=e;best=y}
 if(best>=0&&(best-y>.12*H&&e>mn+1||best-y>.25*H))break
 }
 return [left?mn:w-1-mn,best]
 }
 const L=corner(true),R=corner(false)
 let sx=0,n=0;for(let x=0;x<w;x++)for(let y=H-1;y>=H-1-Math.max(1,Math.round(H*.01));y--)if(on(x,y)){sx+=x;n++;break}
 const B=[sx/n,H-1]
 // a believable diamond: corners low on the sprite, the bottom tip between them
 const ok=[L,R].every(([,y])=>y>0&&(H-1-y)/w>.1&&(H-1-y)/w<.45)&&B[0]>L[0]&&B[0]<R[0]
 return ok?{L,B,R}:null
}
