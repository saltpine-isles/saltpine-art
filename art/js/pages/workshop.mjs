// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0 · Copyright 2026 Mechanacor3 (https://github.com/saltpine-isles)
// The workshop: a building on a bench, patterns and things to drop on it, a brush, and the four sides
// the game will show, all at once. What a design is lives in designs.mjs, the 3D in stage.mjs, the shelf
// everyone shares on the server (shelf.mjs). Nothing here ever replaces a saved house without saying whose.
import {Model,table,ink,paints,accents,lay} from '../models/pixel.mjs'
import {patterns,things,jobs,blank,clean,build,alone,settle as settle_,letter,colours,mats,LIMIT,ownMat,isHome,family,room,meet,steps} from '../models/designs.mjs'
import {front,whole as keep,sized,made as sizes} from '../models/storeys.mjs'
import {bases,roofOn} from '../models/bases.mjs'
import {variants,every} from '../models/variants.mjs'
import {model,stand,standIn} from '../models/models.mjs'
import {Solid,Stage,TILT,loadSkins} from '../models/stage.mjs'
import {ask,alone as solo} from '../../../js/host/link.mjs'
import {parts,FORMAT,NOBODY} from '../../../js/host/share.mjs'
import {away,onTurn} from '../../../js/pages/panes.mjs'

const $=id=>document.getElementById(id),esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c])
const store=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);v===null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch{return null}}
const bench=$('bench'),stage=begin3D(bench),still=begin3D(document.createElement('canvas'))
function begin3D(c){try{return new Stage(c)}catch(e){document.body.innerHTML='<p style="grid-column:1/4;padding:40px;font-size:16px">The workshop needs a browser with 3D graphics (WebGL 2), and this one has none or has it switched off. Try another browser, or turn on hardware acceleration in its settings.</p>';throw e}}
// the design on the bench. A home is there in the size being worked on, with the others somebody made under also, and
// guess while that size is only an attempt nobody has touched (storeys.mjs, front); kept(): what a save would write. from: the shelf entry it was opened from {id, v, name, by} (v: the version a save would follow)
// site: the building in the game this is for, {world, i, like}; saving puts it there. like: what it wears by itself,
// people/picture/variant/trade as models.mjs names it
let d=clean(blank()),from=null,site=null,slot='',saved='',undo=[],redo=[],sel=-1,tab='patterns',group='All',dye=null,look='pixel',skinned=0
const brush={c:letter('clay',2),size:1,tool:'paint',over:false} // size: 1 to 3, or 'piece'; over: runs over the edges onto the next side
const base=()=>bases[d.base],settle=o=>settle_(o,d.base),noun=()=>isHome(d.base)?'house':'building'
let held=null,preview=null // what is being dragged out of a menu, and the design as it would be if let go here
const kept_=()=>JSON.stringify(clean(keep(d))),dirty=()=>kept_()!=saved
saved=kept_()

// --- changing the design: every change goes through here, so it can be undone and survives a reload ---
// work not saved waits under its own address, so that several workshops can be open at once
const here=()=>(from?from.id:'')+(site?'@'+site.world+':'+site.i:''),draftOf=h=>'saltpine.bench:'+h
let kept=null
function keepDraft(){const k=draftOf(here());if(kept&&kept!=k)store(kept,null);kept=k;store(k,dirty()?JSON.stringify({d:keep(d),on:d.base,from,saved,site,slot}):null)}
function did(before,touched=true){if(before===JSON.stringify(d))return;if(touched)delete d.guess;undo.push(before);if(undo.length>200)undo.shift();redo=[];keepDraft();all()}
function change(fn){const b=JSON.stringify(d);fn();did(b)}
function back(a,b){if(!a.length)return;b.push(JSON.stringify(d));const was=d.base;d=JSON.parse(a.pop());if(sel>=d.things.length||d.base!=was)sel=-1;keepDraft();all()}
const address=()=>{const h=here()+(site?.like?'~'+site.like:'');history.replaceState(null,'',h?'#'+h:location.pathname)}
function put(design,entry,{unsaved=false,at=null,of='',on=''}={}){const was=d.base;d=clean(design);saved=unsaved?'':JSON.stringify(d);d=front(d,on||sizeOf(at,of));if(d.base!=was){zoomed=false;fitted=''}from=entry;site=at;slot=of;undo=[];redo=[];sel=-1;keepDraft();all();address()}

// the size to open a home in: that of the building in the game it is for, or of the game's own look it stands in for
const sizeOf=(at,of)=>{const n=(of||at?.like||'').split('/')[1]?.match(/^house-(\d)/)?.[1];return n&&family(d.base)?family(d.base)[n]:d.base}
function show(q){d=q;sel=-1;letGo();keepDraft();all()}

// --- the three sizes of a home ----------------------------------------------------------------------
// One pane for each kind of people. A size nobody made shows the best attempt at it, and stays an attempt, changing along
// with what it comes from, until somebody changes something there or keeps it as it is
const folk=['Settlers','Townsfolk','Merchants']
document.querySelectorAll('#sizes [data-s]').forEach((b,t)=>b.onclick=()=>{const to=family(d.base)[t];if(to!=d.base)show(front(d,to))})
$('mine').onclick=()=>{const b=JSON.stringify(d);if(d.guess)delete d.guess;else d=front(keep({...d,guess:true}),d.base);sel=-1;did(b,false)}
// what each pane shows now, so that only what changed is drawn again
const drawn=['','','']
function panes(){
 const all=family(d.base);if(!all)return
 const q=shown(),w=keep(q)
 document.querySelectorAll('#sizes [data-s] canvas').forEach((c,t)=>{const s=all[t]==q.base?q:sized(w,all[t]),key=look+skinned+JSON.stringify([s.base,s.faces,s.things]);if(drawn[t]==key)return;drawn[t]=key;picture({base:s.base,faces:s.faces,things:s.things},0,c,look=='painted')})
}

// --- drawing --------------------------------------------------------------------------------------
let stale=true,sidesStale=true,wait=0
const all=()=>{stale=sidesStale=true;panels()}
const shown=()=>preview||d
let fitted=''
function fit(){
 const k=devicePixelRatio||1,w=Math.round(bench.clientWidth*k),h=Math.round(bench.clientHeight*k),all=family(d.base),big=all?.[2]||d.base,top=all?104*k:0,key=[w,h,big].join();if(key==fitted)return // the three sizes of a home stand on the same spot, below their panes
 fitted=key;bench.width=w;bench.height=h;const [cw,ch,,ay]=cell(big);if(!zoomed)stage.view.zoom=Math.max(1,Math.min(w/(cw+22),(h-top)/(ch+(all?34:16))));stage.view.y=(ay-ch/2+top/2/stage.view.zoom)/(64*Math.SQRT1_2)-.18*ch/112;spun=true
}
let zoomed=false,spun=true,aim=null
function frame(){
 requestAnimationFrame(frame);if(away)return;fit()
 if(aim){const v=stage.view,dy=((aim.yaw-v.yaw+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI,dt=aim.tilt-v.tilt;v.yaw+=dy*.22;v.tilt+=dt*.22;if(Math.abs(dy)+Math.abs(dt)<.004){v.yaw=aim.yaw;v.tilt=aim.tilt;aim=null}spun=true}
 if(stale)try{const m=new Solid(...base().plot);build(shown())(m);stage.set(m)}catch(e){toast(e.message)}
 if(stale||spun)stage.draw({painted:look=='painted',blue:true,sel:sel+1,grid:true})
 if(spun)near()
 stale=spun=false
 if(sidesStale&&performance.now()>wait){sidesStale=false;wait=performance.now()+(stroke||held?120:30);four()}
}
// the four views, drawn just as the board draws them, except that bare parts stay blue as on the bench (blue)
// a picture's width, height, and where the middle of the plot is
const cell=id=>{const {plot:[w,h],up}=bases[id],ay=Math.round(up*.6)+(w+h)*8;return [(w+h)*32,ay+(w+h)*8,(w+h)*16,ay]}
function picture(design,k,c,painted,blue=false){
 const B=bases[design.base],[w,h,ax,ay]=cell(design.base)
 if(painted){
  const f=4;still.canvas.width=w*f;still.canvas.height=h*f;Object.assign(still.view,{yaw:k*Math.PI/2,tilt:TILT,zoom:f,x:0,y:(ay-h/2)/(64*Math.SQRT1_2)});if(!k||still.of!==design){const m=new Solid(...B.plot);build(design)(m);still.set(m);still.of=design}
  still.draw({painted:true,blue});c.width=w*f;c.height=h*f;c.getContext('2d').drawImage(still.canvas,0,0);return
 }
 const m=new Model(...B.plot,k,B.up,6);build(design,{blue})(m);const f=m.done({crop:false});c.width=w;c.height=h;c.getContext('2d').putImageData(new ImageData(f.data,f.w,f.h),ax-m.ax,ay-m.ay)
}
function four(){const q=shown();$('shelf').classList.toggle('soft',look=='painted');document.querySelectorAll('#right canvas').forEach((c,k)=>picture(q,k,c,look=='painted',true));panes();$('mid').classList.toggle('soft',look=='painted');$('right').classList.toggle('soft',look=='painted')}
function near(){const q=((Math.round(stage.view.yaw/(Math.PI/2))%4)+4)%4;document.querySelectorAll('#right button').forEach((b,k)=>b.classList.toggle('on',k==q))}

// --- the menu -------------------------------------------------------------------------------------
const groups=['All',...new Set(Object.values(things).map(t=>t.group))]
const squares=new Map() // the painted materials
function swatch(c,id){ // a pattern as it will look on a wall
 const P=patterns[id],img=look=='painted'&&squares.get(P.skin);c.style.imageRendering=img?'auto':''
 if(img){ // a corner of the painted square, dyed as the bench dyes it
  c.width=152;c.height=112;const g=c.getContext('2d'),k=img.naturalWidth;g.drawImage(img,0,0,k*.68,k*.5,0,0,152,112)
  if(id=='frame'){g.fillStyle=paints.wood[3];for(const [x,w] of [[0,14],[69,14],[138,14]])g.fillRect(x,0,w,112);g.fillRect(0,0,152,14);g.fillRect(0,98,152,14)}
  if(dye&&dye!=P.mat){g.globalCompositeOperation='color';g.fillStyle=paints[dye][3];g.fillRect(0,0,152,112);g.globalCompositeOperation='source-over'}
  return
 }
 const mat=dye||P.mat,W=38,H=28;c.width=W;c.height=H;const q=c.getContext('2d'),im=q.createImageData(W,H)
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const t=lay[P.lay](x,H-1-y,{top:H,len:W,base:2,dark:false}),k=table[typeof t=='number'?ink(mat,2+t):ink(...t)];im.data.set([...k,255],(y*W+x)*4)}
 q.putImageData(im,0,0)
}
const thumbs=new Map()
function thumb(c,id){
 const soft=look=='painted';c.style.imageRendering=soft?'auto':''
 if(!thumbs.has(id)){const m=new Model(2,2,0,60,6);alone(id)(m);const f=m.done(),t=document.createElement('canvas');t.width=f.w;t.height=f.h;t.getContext('2d').putImageData(new ImageData(f.data,f.w,f.h),0,0);t.foot=[(f.w/2-f.ax)/64/Math.SQRT1_2,(f.ay-f.h/2)/64/Math.SQRT1_2];thumbs.set(id,t)}
 if(soft){
  if(!thumbs.has(id+'+')){const t=thumbs.get(id),m=new Solid(),q=document.createElement('canvas');alone(id)(m);q.width=still.canvas.width=304;q.height=still.canvas.height=224;still.set(m);still.of=null;Object.assign(still.view,{yaw:0,tilt:TILT,zoom:Math.min(284/t.width,204/t.height,18),x:t.foot[0],y:t.foot[1]});still.draw({painted:true});q.getContext('2d').drawImage(still.canvas,0,0);thumbs.set(id+'+',q)}
  c.width=304;c.height=224;c.getContext('2d').drawImage(thumbs.get(id+'+'),0,0);return
 }
 const t=thumbs.get(id),k=Math.max(1,Math.min(Math.floor(76*2/t.width),Math.floor(56*2/t.height),5));c.width=152;c.height=112;const g=c.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(t,(152-t.width*k)>>1,(112-t.height*k)>>1,t.width*k,t.height*k)
}
let made='',whole='side',kind='',find='' // whole: a pattern goes on one side, on every side of one part (a tower, a porch), or on all sides of the building. kind, find: which patterns, which words
// little pictures for the buttons: a house with one wall lit or all of them; a brush inside its square or across the line
const hut=(a,b,c)=>'<svg viewBox="0 0 26 20" width=26 height=20><path class='+(a?'lit':'dim')+' d="M2 9l10 5v5L2 14z"/><path class='+(b?'lit':'dim')+' d="M12 19v-5l5-8 6 4v4z"/><path class='+(c?'lit':'dim')+' d="M2 9l5-8 10 5-5 8z"/></svg>'
const tower='<svg viewBox="0 0 26 20" width=26 height=20><path class=dim d="M11 9h13v10H11zM10 9l3-4h9l3 4"/><path class=lit d="M3 7h7v12H3zM2 7l4.500-6 4.500 6z"/></svg>'
// the faces a pattern goes on when it is dropped on face k
const partOf=k=>base().blocks.find(q=>[...'snew'].concat('rs','rn','re','rw').some(e=>q.id+e==k))?.id
function covered(k,shift){
 const F=base().faces,w=shift?'all':whole;if(w=='side'||F[k].kind=='ground')return [k] // a yard and a pier are seldom of one stuff
 const p=partOf(k);return Object.keys(F).filter(j=>F[j].kind==F[k].kind&&(w=='all'||partOf(j)===p))
}
const dot=over=>'<svg viewBox="0 0 26 20" width=26 height=20><path class=dim d="M2 3h12v14H2z"/><path class='+(over?'dim':'line')+' d="M14 3h10v14H14z"/><path class=lit d="'+(over?'M9 6h10v8H9z':'M8 6h6v8H8z')+'"/></svg>'
const kinds=[['','All'],['roof','Roof'],['wall','Walls'],['ground','Ground']]
function menu(){
 const key=[tab,group,dye,look,kind,find].join();if(key==made)return;const was=made.split(',')[0];made=key
 document.querySelectorAll('#tabs button').forEach(b=>b.classList.toggle('on',b.dataset.t==tab))
 $('groups').classList.toggle('three',tab=='things');$('groups').innerHTML=tab=='things'?groups.map(g=>'<button data-g="'+g+'"'+(g==group?' class=on':'')+'>'+g+'</button>').join('')
  :tab=='patterns'?kinds.map(([k,n])=>'<button data-c="'+k+'"'+(k==kind?' class=on':'')+' title="'+(k?'Only patterns meant for the '+n.toLowerCase()+'. Any pattern may go anywhere':'Every pattern')+'">'+n+'</button>').join('')+'<button data-w=side class=third title="A pattern goes on the side you drop it on">'+hut(1,0,0)+'One side</button><button data-w=part class=third title="A pattern goes on every wall, or the whole roof, of the part you drop it on: the tower, the porch, the side room">'+tower+'One part</button><button data-w=all class=third title="A pattern goes on every wall of the building, or on all its roofs. Holding Shift does the same">'+hut(1,1,0)+'All sides</button>'
  :'<button data-b=1>Fine</button><button data-b=2>Medium</button><button data-b=3>Broad</button><button data-b=piece title="Paints one whole brick, tile, plank or stone at a time">Piece</button><button data-b=erase class=half>Rub out</button><button data-b=pick class=half title="Takes a color from the building. Holding Alt does the same">Pick up a color</button><button data-o=0 class=half title="A stroke stays on the side it began on">'+dot(0)+'Stay inside</button><button data-o=1 class=half title="A stroke runs on over the edges, onto the next wall, the roof or the ground">'+dot(1)+'Run over</button>'
 $('groups').querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{group=b.dataset.g;menu()})
 $('groups').querySelectorAll('[data-w]').forEach(b=>{b.classList.toggle('on',b.dataset.w==whole);b.onclick=()=>{whole=b.dataset.w;made='';menu()}})
 $('groups').querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{kind=b.dataset.c;menu()})
 $('groups').querySelectorAll('[data-b]').forEach(b=>b.onclick=()=>{const v=b.dataset.b;if(+v||v=='piece'){brush.size=+v||v}else brush.tool=brush.tool==v?'paint':v;tools()})
 $('groups').querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{brush.over=!!+b.dataset.o;tools()})
 $('find').hidden=$('cards').hidden=tab=='brush';$('brush').hidden=tab!='brush';$('cards').innerHTML='';if(was!=tab)$('cards').scrollTop=0
 $('brush').innerHTML=tab=='brush'?'<p>Draw on the walls, the roof or the ground. Each square is one pixel in the game.</p><p class=fine>Doors, chimneys and other things are not painted with the brush: go to Things, click one and give it a color.</p>':''
 const words=find.toLowerCase().split(/\s+/).filter(Boolean),fits=(...l)=>{const s=l.join(' ').toLowerCase();return words.every(w=>s.includes(w))}
 const card=(name,id,draw,h)=>{const b=document.createElement('button');b.className='card';b.dataset.id=id;b.innerHTML='<canvas></canvas><span>'+name+'</span>';$('cards').append(b);draw(b.firstChild);drag(b,h);return b}
 // words search patterns and things alike, whatever button is chosen
 if(words.length&&tab!='brush')for(const t of tab=='patterns'?['patterns','things']:['things','patterns'])for(const [id,T] of Object.entries(t=='patterns'?patterns:things))if(fits(T.name,T.group||kinds.find(k=>k[0]==T.on)[1],id))card(T.name,id,c=>t=='patterns'?swatch(c,id):thumb(c,id),{kind:t=='patterns'?'pattern':'thing',id,name:T.name})
 if(tab=='patterns'&&!words.length)card('No pattern','bare',bareSwatch,{kind:'bare',name:'Bare'}).title='Takes the pattern off again'
 for(const [id,T] of tab=='brush'||words.length?[]:Object.entries(tab=='patterns'?patterns:things)){
  if(tab=='things'?group!='All'&&T.group!=group:kind&&T.on!=kind)continue
  card(T.name,id,c=>tab=='patterns'?swatch(c,id):thumb(c,id),{kind:tab=='patterns'?'pattern':'thing',id,name:T.name})
 }
 if(tab!='brush'&&!$('cards').children.length)$('cards').innerHTML='<p class="fine wide">Nothing by that name.</p>'
 if(was!=tab)paintbox()
 tools()
}
$('find').oninput=()=>{find=$('find').value.trim();menu()}
const bareSwatch=c=>{c.width=38;c.height=28;const g=c.getContext('2d');g.fillStyle='#7db9dc';g.fillRect(0,0,38,28);g.strokeStyle='#e8f6ff';g.lineWidth=2;g.beginPath();g.moveTo(12,7);g.lineTo(26,21);g.moveTo(26,7);g.lineTo(12,21);g.stroke()}
function tools(){$('groups').querySelectorAll('[data-b]').forEach(b=>b.classList.toggle('on',b.dataset.b==brush.size||b.dataset.b==brush.tool));$('groups').querySelectorAll('[data-o]').forEach(b=>b.classList.toggle('on',+b.dataset.o==+brush.over));bench.style.cursor=tab=='brush'?'crosshair':'grab'}
const flat=[...Object.values(paints).flatMap(p=>p.slice(1)),...Object.values(accents).map(a=>a[1])]
// the brush paints in every shade; patterns and things are dyed as a whole, so there each paint is offered once
function paintbox(){const all=tab=='brush';$('swatches').className=all?'':'plain';$('swatches').innerHTML=(all?[4,3,2,1,0]:[2]).flatMap(l=>mats.map(m=>[m,l])).concat(Object.keys(accents).map(m=>[m,2,1])).map(([m,l,i])=>'<button data-m='+m+' data-l='+l+(i?' class=ink':'')+' style="--c:'+(i?accents[m][1]:paints[m][l+1])+'" title="'+(i?accents[m][0]:paints[m][0]+(all?' '+(l+1):''))+'"></button>').join('')}
$('swatches').onclick=e=>{
 const b=e.target.closest('button');if(!b)return;const m=b.dataset.m,l=+b.dataset.l
 if(tab=='brush'){brush.c=letter(m,l);if(brush.tool!='paint')brush.tool='paint';return panels(),tools()}
 if(sel>=0)return tryOut(null),change(()=>{d.things[sel]={...d.things[sel],mat:m}})
 dye=m;tab='patterns';panels()
}
// what a color would do to the thing that is picked, while the pointer is on it
function tryOut(mat){if(held)return;let q=null;if(mat!==null&&tab!='brush'&&sel>=0){q=lone();if(mat)q.things[sel].mat=mat;else delete q.things[sel].mat}if(JSON.stringify(q)!=JSON.stringify(preview)){preview=q;stale=sidesStale=true}}
$('swatches').onpointerover=e=>{const b=e.target.closest('button');tryOut(b&&!b.disabled?b.dataset.m:null)};$('swatches').onpointerleave=()=>tryOut(null)
$('natural').onpointerenter=()=>{if(!$('natural').disabled)tryOut('')};$('natural').onpointerleave=()=>tryOut(null)
$('natural').onclick=()=>{tryOut(null);if(tab!='brush'&&sel>=0)return change(()=>{delete d.things[sel].mat});dye=null;toast('Patterns come in their own colors again. What is on the '+noun()+' stays as it is');panels()}
$('tabs').onclick=e=>{const t=e.target.dataset.t;if(t){tab=t;if(t=='brush')sel=-1;tryOut(null);stale=true;panels()}}
function panels(){
 menu()
 const o=d.things[sel],T=o&&things[o.k]
 const hue=m=>paints[m]?.[3]||accents[m]?.[1],chip=m=>'<i class=chip style="--c:'+hue(m)+'"></i>',br=tab=='brush',own=o&&(o.pat?patterns[o.pat].mat:T.mat)
 $('paintcap').innerHTML=br?'Brush color':o?'Color of the '+T.name.toLowerCase():'Color of the next pattern'
 $('natural').style.visibility=br?'hidden':'';$('natural').disabled=o?!o.mat||o.mat==own:!dye;$('natural').innerHTML=o?chip(own)+'Back to original':'Back to original'
 $('natural').title=o?$('natural').disabled?'It has its original color':'Takes your color off the '+T.name.toLowerCase()+' and gives it its original one':'The next patterns you lay come in their own colors. Nothing on the '+noun()+' changes'
 $('swatches').querySelectorAll('.ink').forEach(b=>b.disabled=!br&&!o)
 const on=tab=='brush'?brush.c:null;$('swatches').querySelectorAll('button').forEach(b=>b.classList.toggle('on',on?letter(b.dataset.m,+b.dataset.l)==on:o?b.dataset.m==(o.mat||ownMat(o)):b.dataset.m==dye))
 $('what').textContent=o?T.name:'Nothing picked · click a thing on the bench to change it'
 const ground=o&&(!T.on||T.free);$('rl').disabled=$('rr').disabled=!ground;$('copy').disabled=$('del').disabled=!o
 $('undo').disabled=!undo.length;$('redo').disabled=!redo.length
 $('title').firstChild.textContent=d.name||(slot?lookName(slot):'New '+base().name.toLowerCase());const s=$('title').lastChild,ch=dirty();s.className=ch?'warn':'';s.textContent=(site?'For one in the game · ':slot?'The game’s own · ':'')+(d.name?base().name+' · ':'')+(from?'by '+from.by+' · version '+from.v+(from.old?' (from version '+from.old+')':''):'Not saved yet')+(ch&&from?' · changes not saved':'')
 const all=family(d.base),got=all?sizes(keep(d)):[];$('sizes').style.visibility=all?'':'hidden'
 if(all){document.querySelectorAll('#sizes [data-s]').forEach((b,t)=>{const is=got.includes(all[t]);b.classList.toggle('on',all[t]==d.base);b.lastChild.textContent=is?'made':'suggested';b.title=bases[all[t]].name+(is?', as somebody made it':': set out from the nearest size somebody made, until you change it here')});$('mine').textContent=d.guess?'Keep this one':'Suggest again';$('mine').disabled=!d.guess&&got.length<2;$('mine').title=d.guess?'Makes this size part of the design as it is here. Changing anything on it does the same':'Drops what was made of this size and sets it out again from the nearest other one. Undo brings it back'}
 document.querySelectorAll('#look button').forEach(b=>{b.classList.toggle('on',b.dataset.l==look);b.disabled=b.dataset.l=='painted'&&!skinned;b.title=b.disabled?'The painted materials are not here yet':''})
 document.title=(ch?'• ':'')+(d.name||'Workshop')+' • Saltpine'
}
$('look').onclick=e=>{const l=e.target.dataset.l;if(l&&!e.target.disabled){look=l;store('saltpine.workshop',l);all()}}

// --- where the pointer is on the house --------------------------------------------------------------
const spot=e=>{const r=bench.getBoundingClientRect(),k=bench.width/r.width;return [(e.clientX-r.left)*k,(e.clientY-r.top)*k]}
const over=e=>{const r=bench.getBoundingClientRect();return e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom}
// the face under a point; the ground counts when nothing of the building is in front of it. only: that face, whatever is before it
function faceAt(x,y,only){
 if(only!='g'){const h=stage.pick(x,y,T=>T.surf&&T.surf!='g'&&(!only||T.surf==only));if(h||only)return h}
 const [a,b]=stage.floor(x,y),[x0,y0,x1,y1]=base().land[0];return a>=x0&&b>=y0&&a<x1&&b<y1?{surf:'g',a:Math.floor((a-x0)*32),b:Math.floor(b*32),p:[a,b,0]}:null
}
// a thing of kind id set down where the pointer is, or null when it cannot go there
// held by a point z above the ground it slides at that height, so a chimney follows the pointer over the edge of the roof
function place(o,x,y,off=[0,0],z=null){
 const T=things[o.k],{walls,plot:[W,H]}=base(),wall=T.on!='wall'&&z!=null?null:stage.pick(x,y,q=>q.surf&&q.surf!='g')
 if(z!=null){const [a,b]=stage.floor(x,y,z);return a>-.6&&b>-.6&&a<W+.6&&b<H+.6?settle({...o,x:a+off[0],y:b+off[1]}):null}
 if(T.on=='wall'){const h=stage.pick(x,y,q=>walls[q.surf]);if(!h)return null;const {b,side}=walls[h.surf],X=side=='s'||side=='n',f=X?(h.p[0]-b.x0)/(b.x1-b.x0):(h.p[1]-b.y0)/(b.y1-b.y0);return settle({...o,side:h.surf,f,z:h.p[2]*39-T.tall/2})}
 if(T.on=='roof'){const h=stage.pick(x,y,q=>base().faces[q.surf]?.kind=='roof');if(h&&roofOn(d.base,h.p[0],h.p[1])!=null)return settle({...o,x:h.p[0],y:h.p[1]});if(!T.free)return null}
 if(wall)return settle({...o,x:wall.p[0],y:wall.p[1]}) // let go on a wall: at the foot of it; on a pier: there
 const [a,b]=stage.floor(x,y);return a>-.25&&b>-.25&&a<W+.25&&b<H+.25?settle({...o,x:a+off[0],y:b+off[1]}):null
}
// what is set down on something else steps aside, if there is room close by; on a wall it also falls in line with
// what hangs there. skip: the thing itself, when it is one of the design's. A roof on posts may stand over anything
const over_=new Set(['leanto']),stands=o=>{const T=things[o.k];return !T.flat&&!over_.has(o.k)&&T.on!='wall'&&(!T.on||T.free&&roofOn(d.base,o.x,o.y)==null)}
function aside(o,skip=-1){
 if(!o)return o
 const T=things[o.k],rest=d.things.filter((_,k)=>k!=skip)
 if(T.on=='wall'){
  const {b,side}=base().walls[o.side],L=(side=='s'||side=='n'?b.x1-b.x0:b.y1-b.y0)*32,on=rest.filter(q=>q.side==o.side)
  let {f,z}=o;if(!T.low)for(const q of on)if(!things[q.k].low&&Math.abs(q.z-z)<=2){z=q.z;break}
  for(const g of [.5,...on.flatMap(q=>[1-q.f,q.f])])if(Math.abs(g-f)*L<=1.6){f=g;break}
  const hits=(f,z)=>on.some(q=>{const Q=things[q.k];return Math.abs(q.f-f)*L<(Q.wide+T.wide)/2-.6&&z<q.z+Q.tall-.5&&q.z<z+T.tall-.5})
  if(hits(f,z))for(let j=1;j<14;j++){const g=[f+j/L,f-j/L].find(g=>g>0&&g<1&&!hits(g,z));if(g){f=g;break}}
  const q=settle({...o,f,z});return hits(q.f,q.z)?o:q
 }
 if(!stands(o))return o
 const taken=[...rest.filter(stands).map(room),...steps({base:d.base,things:rest})],bad=q=>{const r=room(q);return taken.some(s=>meet(r,s))}
 if(bad(o))for(let r=.05;r<.5;r+=.05)for(let a=0;a<12;a++){const x=o.x+Math.cos(a*Math.PI/6)*r,y=o.y+Math.sin(a*Math.PI/6)*r,q=settle({...o,x,y});if(Math.hypot(q.x-x,q.y-y)<.03&&stands(q)&&!bad(q))return q}
 return o
}
// the face a pattern dropped here is meant for: one for walls or roofs that just misses them still finds them
function aimed(x,y){
 const h=faceAt(x,y),on=held.kind=='pattern'&&patterns[held.id].on;if(!on||on=='ground'||h&&h.surf!='g')return h
 const k=bench.width/bench.clientWidth;for(const r of [6,12,18])for(let j=0;j<12;j++){const q=faceAt(x+Math.cos(j*Math.PI/6)*r*k,y+Math.sin(j*Math.PI/6)*r*k);if(q&&base().faces[q.surf].kind==on)return q}
 return h
}
// a thing under the pointer that takes a pattern (the chimney): its number, or 0
const clad=(x,y)=>{const h=stage.pick(x,y);return h?.tag&&things[d.things[h.tag-1]?.k]?.clad?h.tag:0}
const lone=()=>JSON.parse(JSON.stringify(d))
function lay_(q,k,h){const F=q.faces;if(h.kind=='bare'){delete F[k];return q}const f={...F[k],pat:h.id};delete f.mat;if(dye)f.mat=dye;F[k]=f;return q}

// --- dragging out of the menu, or a click on the card and then on the house ------------------------------
function drag(b,h){b.onpointerdown=e=>{
 if(e.button)return;e.preventDefault();const x=e.clientX,y=e.clientY;let moved=false
 held={...h,b};mark();const g=$('ghost'),c=g.firstChild
 if(h.kind=='pattern')swatch(c,h.id);else if(h.kind=='thing')thumb(c,h.id);else bareSwatch(c)
 const move=e=>{if(!moved&&Math.hypot(e.clientX-x,e.clientY-y)<6)return;moved=true;const on=hover(e);g.hidden=on;g.style.left=e.clientX+'px';g.style.top=e.clientY+'px'}
 const up=e=>{removeEventListener('pointermove',move);removeEventListener('pointerup',up);removeEventListener('pointercancel',up);g.hidden=true
  if(moved){if(e.type=='pointerup'&&hover(e))drop(e);else{letGo();if(e.type=='pointerup'&&over(e))toast(h.kind=='thing'?things[h.id].on=='wall'?'That goes on a wall':things[h.id].on=='roof'?'That goes on the roof':'That goes on the ground':'Drop it on a wall, the roof or the ground')}}}
 addEventListener('pointermove',move);addEventListener('pointerup',up);addEventListener('pointercancel',up)
}}
function mark(){document.querySelectorAll('.card.on').forEach(b=>b.classList.remove('on'));held?.b.classList.add('on')}
function letGo(){held=null;mark();if(preview){preview=null;stale=sidesStale=true}}
// shows what letting go here would do; true when it would do something
function hover(e){
 let q=null
 if(over(e)){const [x,y]=spot(e)
  if(held.kind=='thing'){let o=d.things.length<LIMIT?place({k:held.id,t:held.t||0},x,y):null;if(!e.altKey)o=aside(o);if(o){q=lone();q.things.push(o)}}
  else{const c=clad(x,y),h=!c&&aimed(x,y);if(c){q=lone();const o=q.things[c-1];delete o.pat;delete o.mat;if(held.kind!='bare'){o.pat=held.id;if(dye)o.mat=dye}}else if(h){q=lone();for(const k of covered(h.surf,e.shiftKey))lay_(q,k,held)}}
 }
 if(JSON.stringify(q)!=JSON.stringify(preview)){preview=q;stale=sidesStale=true}
 return !!q
}
// Shift: another one of the same stays in hand
function drop(e){const q=preview,h=held,k=h.kind;letGo();change(()=>{d=q;if(k=='thing')sel=d.things.length-1});bench.focus();if(k=='thing'&&e?.shiftKey){held=h;mark()}}

// --- on the bench: turn the house, move a thing, or draw ---------------------------------------------
let stroke=null
const fingers=new Map()
bench.onpointerdown=e=>{
 bench.setPointerCapture(e.pointerId);bench.focus();fingers.set(e.pointerId,[e.clientX,e.clientY])
 if(fingers.size==2){if(stroke?.kind=='paint'||stroke?.kind=='move'){d=JSON.parse(stroke.before);all()}const [a,b]=[...fingers.values()];stroke={kind:'pinch',gap:Math.hypot(a[0]-b[0],a[1]-b[1]),zoom:stage.view.zoom};return}
 const [x,y]=spot(e)
 if(held&&!e.button){if(hover(e))drop(e);else letGo();return}
 const before=JSON.stringify(d)
 if(!e.button&&tab=='brush'){
  const h=faceAt(x,y)
  if(h&&(brush.tool=='pick'||e.altKey)){const F=base().faces[h.surf],c=d.faces[h.surf]?.paint?.[h.b*F.w+h.a];if(c&&c!='.')brush.c=c;else{const c=colourUnder(x,y);if(c)brush.c=c}brush.tool='paint';return panels(),tools()}
  if(h){stroke={kind:'paint',before,x,y,surf:h.surf};dab(x,y);return}
 }
 if(!e.button&&tab!='brush'){const h=stage.pick(x,y);if(h&&h.tag){const o=d.things[h.tag-1];sel=h.tag-1;const on=things[o.k].on,z=on=='wall'?null:on?h.p[2]:0,p=z!=null&&stage.floor(x,y,z);stroke={kind:'move',before,x,y,o,z,off:p?[o.x-p[0],o.y-p[1]]:[0,0]};stale=true;panels();return}}
 stroke={kind:'turn',x:e.clientX,y:e.clientY,yaw:stage.view.yaw,tilt:stage.view.tilt,sel:e.button?-2:sel};aim=null
}
bench.onpointermove=e=>{
 if(fingers.has(e.pointerId))fingers.set(e.pointerId,[e.clientX,e.clientY])
 if(!stroke){if(held&&e.pointerType!='touch')hover(e);return}
 const [x,y]=spot(e)
 if(stroke.kind=='pinch'){const [a,b]=[...fingers.values()];if(b){zoom(stroke.zoom*Math.hypot(a[0]-b[0],a[1]-b[1])/stroke.gap)}return}
 if(stroke.kind=='turn'){const dx=e.clientX-stroke.x,dy=e.clientY-stroke.y;if(Math.hypot(dx,dy)>4)stroke.moved=true;stage.view.yaw=stroke.yaw-dx*.008;stage.view.tilt=Math.max(.12,Math.min(1.45,stroke.tilt+dy*.006));spun=true;return}
 if(stroke.kind=='paint'){const n=Math.max(1,Math.ceil(Math.hypot(x-stroke.x,y-stroke.y)/(stage.view.zoom*.6)));for(let k=1;k<=n;k++)dab(stroke.x+(x-stroke.x)*k/n,stroke.y+(y-stroke.y)*k/n);stroke.x=x;stroke.y=y;return}
 if(stroke.kind=='move'){if(!stroke.moved&&Math.hypot(x-stroke.x,y-stroke.y)<5)return;stroke.moved=true;let o=place(stroke.o,x,y,stroke.off,stroke.z);stroke.out=!o;if(!e.altKey)o=aside(o,sel);d.things[sel]=o||stroke.o;stale=sidesStale=true}
}
bench.onpointerup=bench.onpointercancel=e=>{
 fingers.delete(e.pointerId);const q=stroke;if(fingers.size&&q?.kind=='pinch')return;stroke=null;if(!q)return
 if(q.kind=='paint'||q.kind=='move')did(q.before)
 if(q.out)toast('That is off the plot, so it went back. Remove or the Delete key takes it away')
 if(q.kind=='turn'&&!q.moved&&q.sel>=0){sel=-1;stale=true;panels()}
}
bench.oncontextmenu=e=>e.preventDefault()
bench.onwheel=e=>{e.preventDefault();zoom(stage.view.zoom*Math.exp(-e.deltaY*.0012))}
function zoom(z){zoomed=true;stage.view.zoom=Math.max(1.5,Math.min(40,z));spun=true}
$('in').onclick=()=>zoom(stage.view.zoom*1.25);$('out').onclick=()=>zoom(stage.view.zoom/1.25)
const face=k=>{aim={yaw:k*Math.PI/2,tilt:TILT}},turn=q=>face(Math.round((aim?.yaw??stage.view.yaw)/(Math.PI/2))+q)
$('tl').onclick=()=>turn(-1);$('tr').onclick=()=>turn(1);document.querySelectorAll('#right button').forEach((b,k)=>b.onclick=()=>face(k))
// one touch of the brush: on the side the stroke began on, or, running over, on whatever is under it
function dab(x,y){
 const s=brush.size,marks=new Map(),only=brush.over?null:stroke?.surf,mark_=(k,a,b)=>{const F=base().faces[k];if(a>=0&&b>=0&&a<F.w&&b<F.h)(marks.get(k)||marks.set(k,new Set()).get(k)).add(b*F.w+a)},h=faceAt(x,y,only)
 if(s=='piece'){if(h)for(const [a,b] of piece(h))mark_(h.surf,a,b)}
 else if(brush.over&&s>1){const n=s*2,z=stage.view.zoom/2;for(let j=0;j<n;j++)for(let i=0;i<n;i++){const q=faceAt(x+(i-(n-1)/2)*z,y+(j-(n-1)/2)*z);if(q)mark_(q.surf,q.a,q.b)}}
 else if(h)for(let j=0;j<s;j++)for(let i=0;i<s;i++)mark_(h.surf,h.a+i-(s>>1),h.b+j-(s>>1))
 for(const [k,set] of marks){
  const F=base().faces[k],q=d.faces[k]||{},a=[...(q.paint||'').padEnd(F.w*F.h,'.')],c=brush.tool=='erase'?'.':brush.c;let some=false;for(const i of set)if(a[i]!=c){a[i]=c;some=true}
  if(!some)continue
  const p=a.join('').replace(/\.+$/,''),f={...q};if(p)f.paint=p;else delete f.paint
  if(f.pat||f.paint)d.faces[k]=f;else delete d.faces[k];stale=sidesStale=true
 }
}
// the brick, tile, plank or stone at a point: all that lies between the dark lines of the pattern, or a tuft of one without any
const loose=new Set(['straw','rough','flat','bloom','crag','turf','sand','ripple'])
function piece({surf,a,b}){
 const F=base().faces[surf],P=patterns[d.faces[surf]?.pat],near=loose.has(P?P.lay:F.lay),A=a,B=b,q={top:F.h,len:F.w,base:2,dark:false},line=(a,b)=>{const t=lay[P?P.lay:F.lay](a,b,q);return typeof t=='number'?t<0:Array.isArray(t)}
 if(line(a,b))for(const [i,j] of [[0,1],[1,0],[0,-1],[-1,0]])if(!line(a+i,b+j)){a+=i;b+=j;break}
 const out=[],seen=new Set([a+','+b]),todo=[[a,b]]
 while(todo.length&&out.length<4096){const [i,j]=todo.pop();if(i<0||j<0||i>=F.w||j>=F.h||line(i,j)&&out.length||near&&Math.abs(i-A)*2+Math.abs(j-B)>5)continue;out.push([i,j]);for(const [u,v] of [[i+1,j],[i-1,j],[i,j+1],[i,j-1]])if(!seen.has(u+','+v)){seen.add(u+','+v);todo.push([u,v])}}
 return out
}
// the paint nearest to what is seen there
function colourUnder(x,y){const g=stage.g,p=new Uint8Array(4);stage.draw({painted:look=='painted'});g.readPixels(Math.round(x),bench.height-1-Math.round(y),1,1,g.RGBA,g.UNSIGNED_BYTE,p);spun=true;let b=null,bd=1e9;table.forEach((c,k)=>{const q=(c[0]-p[0])**2+(c[1]-p[1])**2+(c[2]-p[2])**2;if(q<bd){bd=q;b=k}});return b==null?null:letter(...colours[b])}

// --- the thing that is picked -----------------------------------------------------------------------
const spin=q=>{const o=d.things[sel];if(o&&(!things[o.k].on||things[o.k].free))change(()=>{d.things[sel]=settle({...o,t:(o.t||0)+q})})}
const remove=()=>{if(sel>=0){const k=sel;sel=-1;change(()=>d.things.splice(k,1))}}
const copy=()=>{const o=d.things[sel];if(!o)return;if(d.things.length>=LIMIT)return toast('There is room for '+LIMIT+' things');change(()=>{const T=things[o.k];d.things.push(aside(settle(T.on=='wall'?{...o,f:o.f+(o.f>.5?-.25:.25)}:{...o,x:o.x+(o.x>base().plot[0]/2?-.22:.22),y:o.y+.04})));sel=d.things.length-1})}
$('rl').onclick=()=>spin(-1);$('rr').onclick=()=>spin(1);$('copy').onclick=copy;$('del').onclick=remove
$('undo').onclick=()=>back(undo,redo);$('redo').onclick=()=>back(redo,undo)
addEventListener('keydown',e=>{
 if(!$('dialog').hidden||!$('shelf').hidden){if(e.key=='Escape')shut();return}
 if(/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName))return
 const k=e.key.toLowerCase(),c=e.ctrlKey||e.metaKey
 if(c&&k=='z'){e.preventDefault();e.shiftKey?back(redo,undo):back(undo,redo)}else if(c&&k=='y'){e.preventDefault();back(redo,undo)}else if(c&&k=='s'){e.preventDefault();saveDialog()}else if(c&&k=='d'){e.preventDefault();copy()}
 else if(c||e.altKey)return
 else if(k=='delete'||k=='backspace')remove();else if(k=='r')spin(e.shiftKey?-1:1);else if(k=='q')turn(-1);else if(k=='e')turn(1)
 else if(k=='escape'){if(held)letGo();else{sel=-1;stale=true;panels()}}else if(k=='i')info()
})
let toastT;function toast(m){$('toast').textContent=m;$('toast').hidden=false;clearTimeout(toastT);toastT=setTimeout(()=>$('toast').hidden=true,3600)}

// --- saving: a new house on the shelf, or a new version of one that is there --------------------------------
let homes=[],slots={}
// the game's own look on the bench, '<people>/<picture>/<number>', when that is what was opened
const lookName=k=>{const [p,id,n]=k.split('/'),l=variants(id,p=='common'?null:p);return l?.[n]?.name||bases[baseFor(id)].name},peoples={common:'European',nordic:'Viking',eastern:'Eastern',reed:'Reed islands'}
const baseFor=id=>bases[id]?id:Object.keys(bases).find(k=>bases[k].of.includes(id.split('-')[0]))||'house-0'
const fetchHomes=async()=>{const [r,q]=await Promise.all([ask('designs'),ask('looks')]);if(!r.ok||!q.ok)throw Error('The shelf did not answer');homes=await r.json();slots=await q.json();stand(slots,new Map(homes.map(h=>[h.id,h])))}
const ago=t=>{const m=(Date.now()-t)/6e4;return m<1.5?'just now':m<90?Math.round(m)+' min ago':m<2880?Math.round(m/60)+' h ago':Math.round(m/1440)+' days ago'}
const send=async c=>{const r=await ask('designs',{method:'POST',body:JSON.stringify(c)});if(r.status==409)return {clash:await r.json()};if(!r.ok)throw Error(await r.text());return r.json()}
// put a saved house on the one in the game this was opened for
async function wear(look){
 const who=store('saltpine.co@'+site.world)??store('saltpine.co'),r=await ask('act',{method:'POST',body:JSON.stringify({who,kind:'dress',world:site.world,i:site.i,look})});if(!r.ok)throw Error(await r.text())
}
const box=html=>{const b=$('dialog').firstChild;b.className='box';b.innerHTML=html;$('dialog').hidden=false;return b}
const shut=()=>{if(!$('dialog').hidden)$('dialog').hidden=true;else $('shelf').hidden=true}
for(const k of ['dialog','shelf'])$(k).addEventListener('pointerdown',e=>{if(e.target===$(k))shut()})
$('save').onclick=()=>saveDialog();$('info').onclick=()=>info()
const same=(a,b)=>a.trim().toLowerCase()==b.trim().toLowerCase()
// which sizes of the home a save keeps, in words
function grows(){const all=family(d.base),own=sizes(keep(d)),l=all.filter(b=>!own.includes(b)).map(b=>folk[all.indexOf(b)].toLowerCase());return 'It grows with the people in it. '+(l.length?'For '+l.join(' and ')+' the game sets it out itself, from what you made.':'You made all three sizes.')}
async function saveDialog(clash=null){
 try{await fetchHomes()}catch(e){return toast(e.message)}
 const me=store('saltpine.maker')||'',now=from&&homes.find(h=>h.id==from.id),mine=now&&same(now.design.by,me||'-'),newer=now&&(clash||now.v!=from.v)
 const b=box('<h2>Save this '+noun()+'</h2><label><small>Name of the '+noun()+'</small><input id=hname maxlength=40 placeholder="Blacksmith’s hut"></label><label><small>Your name</small><input id=hby maxlength=24></label>'
  +'<label'+(isHome(d.base)?'':' hidden')+'><small>Who lives here</small><select id=hjob>'+Object.entries(jobs).map(([k,n])=>'<option value='+k+(k==d.job?' selected':'')+'>'+n+'</option>').join('')+'</select></label>'+(site?'<label class=tick><input type=checkbox id=hput checked>Put it on the one in the game you came from</label>':'')+(slot?'<label class=tick><input type=checkbox id=hslot'+(site?'':' checked')+'>Use it in place of “'+esc(lookName(slot))+'” everywhere in the game</label>':'')+'<label class=tick'+(sizes(keep(d))[0]=='house-0'?'':' hidden')+'><input type=checkbox id=huse'+((now?now.use:!site&&!slot)?' checked':'')+'>New houses may get it too</label>'
  +(now?'<div class=choice><label><input type=radio name=how value=new'+(mine&&!newer?'':' checked')+'><span><b>Save as a new house</b><small>“'+esc(now.design.name)+'” by '+esc(now.design.by)+' stays as it is'+(now.worn&&site?', and so do other houses that wear it':'')+'.</small></span></label>'
   +'<label'+(mine&&!newer?'':' class=risk')+'><input type=radio name=how value=save'+(mine&&!newer?' checked':'')+'><span><b>Replace “'+esc(now.design.name)+'” by '+esc(now.design.by)+'</b><small>'+(newer?esc(now.editor)+' saved version '+now.v+' '+ago(now.when)+', while you were working. This puts yours in its place.':mine?'Saves version '+(now.v+1)+' of your house.':'This is not your house. Everyone will see your version instead.')+(now.worn?' '+(now.worn>1?'The '+now.worn+' houses':'The house')+' in the game wearing it will change.':'')+' The version before stays under Open → Versions.</small></span></label></div>':'')
  +''+(isHome(d.base)?'<p class=fine>'+grows()+'</p>':'')+'<p id=say class=fine></p><div class=row><button id=no>Cancel</button><button id=yes class=go>Save</button></div>')
 $('hname').value=d.name;$('hby').value=me
 const how=()=>b.querySelector('input[name=how]:checked')?.value||'new'
 const look_=()=>{
  const n=$('hname').value,y=$('hby').value,rep=how()=='save',twin=homes.find(h=>!h.out&&same(h.design.name,n)&&!(rep&&h.id==from.id)),risky=rep&&(!mine||newer)
  $('yes').disabled=!n.trim()||!y.trim();$('yes').className=risky?'danger':'go';$('yes').textContent=rep?risky?'Replace it':'Save version '+(now.v+1):'Save as new'
  $('say').textContent=!n.trim()?'Give the house a name.':!y.trim()?'Say who you are, so others know whose house this is.':twin?'There is already a “'+twin.design.name+'” by '+twin.design.by+'. Yours will stand beside it; both are kept.':''
 }
 b.oninput=look_;look_();$('hname').focus();$('no').onclick=shut
 b.onkeydown=e=>{if(e.key=='Enter'&&e.target.tagName=='INPUT'&&!$('yes').disabled&&$('yes').className=='go'){e.preventDefault();$('yes').click()}}
 $('yes').onclick=async()=>{
  const op=how(),name=$('hname').value.trim(),by=$('hby').value.trim(),on=d.base,q=clean(keep({...lone(),name,job:$('hjob').value,by}));store('saltpine.maker',by);$('yes').disabled=true
  try{
   const r=await send({op,design:q,editor:by,use:$('huse').checked,...(op=='save'?{id:from.id,from:newer?now.v:from.v}:{})})
   if(r.clash)return saveDialog(r.clash)
   if(op=='save')q.by=now.design.by;d=front(q,on);from={id:r.id,v:r.v,by:d.by,name};saved=kept_();keepDraft();address();const there=site&&$('hput').checked,wide=slot&&$('hslot').checked;shut();all()
   let m=op=='new'?'“'+name+'” is on the shelf':'“'+name+'” is now version '+r.v;if(there)try{await wear(r.id);m+=', and on the one in the game'}catch(e){m+='. It could not go on the building: '+e.message}if(wide)try{await send({op:'stand',slot,id:r.id});m+=', and stands in for the game’s own'}catch(e){m+='. It could not stand in: '+e.message}toast(m)
  }catch(e){$('yes').disabled=false;$('say').textContent=e.message}
 }
}
// a design as a file, to keep or to give away, and back. The maker's name goes along only when somebody wants it to
function fileDialog(h){
 box('<h2>Save “'+esc(h.design.name)+'” to a file</h2><p class=fine>Anybody with the file can open it in their own workshop: Open → From a file.</p><label class=tick><input type=checkbox id=fby>Say in the file that '+esc(h.design.by)+' made it</label><div class=row><button id=no>Cancel</button><button id=yes class=go>Save the file</button></div>')
 $('no').onclick=shut;$('yes').onclick=()=>{
  const a=document.createElement('a'),design={...h.design,by:$('fby').checked?h.design.by:''};a.href=URL.createObjectURL(new Blob([JSON.stringify({saltpine:FORMAT,designs:[{design}]})],{type:'application/json'}))
  a.download='saltpine-'+(h.design.name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'')||'house')+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),9e3);$('dialog').hidden=true
 }
}
function fromFile(){
 const f=document.createElement('input');f.type='file';f.accept='.json,application/json'
 f.onchange=async()=>{try{
  const file=f.files[0];if(!file)return;if(file.size>16e6)throw Error('That file is too large')
  const l=parts(await file.text()).designs.flatMap(e=>{try{return [clean(e.design)]}catch{return []}});if(!l.length)throw Error('There is no house in that file')
  // one goes on the bench, and on the shelf when it is saved; a whole collection goes on the shelf
  if(l.length==1)return leave(()=>{put(l[0],null,{unsaved:true,at:fits(l[0].base,site)?site:null});$('shelf').hidden=true;toast('“'+(l[0].name||'A house')+'”'+(l[0].by?' by '+l[0].by:'')+' is on the bench. Save puts it on the shelf')})
  let n=0;for(const rest of l){if(homes.some(h=>!h.out&&JSON.stringify({...h.design,by:''})==JSON.stringify({...rest,by:''})))continue;await send({op:'new',design:{...rest,name:rest.name||'Without a name',by:rest.by||NOBODY},use:false});n++}
  bin=theirs=false;await shelfDialog();toast(n?n+(n==1?' house is':' houses are')+' new on the shelf':'Everything in that file is here already')
 }catch(x){toast(x.message)}};f.click()
}
// anything that would clear the bench asks first when there is work on it
function leave(then){
 if(!dirty())return then()
 box('<h2>Your changes are not saved</h2><p>'+esc(d.name||'This house')+' has changes nobody else can see yet.</p><div class=row><button id=stay class=go>Keep working</button><button id=first>Save first</button><button id=drop_ class=danger>Throw away</button></div>')
 $('stay').onclick=()=>{$('dialog').hidden=$('shelf').hidden=true;address()};$('first').onclick=()=>{$('dialog').hidden=$('shelf').hidden=true;saveDialog()};$('drop_').onclick=()=>{$('dialog').hidden=true;then()}
}
// a bare building to start from
const fits=(id,at)=>!!at&&bases[id].of.some(n=>bases[baseOf(at)].of.includes(n))
$('fresh').onclick=()=>{
 const b=$('shelf').firstChild;$('shelf').hidden=false
 b.innerHTML='<header><h2>What will you build?</h2><div class=row><button id=sx style="grid-column:3">Close</button></div></header><div id=homes class=kinds></div>';$('sx').onclick=()=>$('shelf').hidden=true
 for(const [id,B] of Object.entries(bases)){
  const e=document.createElement('button');e.className='home'+(site&&fits(id,site)?' here':'');e.innerHTML='<canvas></canvas><b>'+B.name+'</b><small>'+B.group+' · '+B.plot.join(' × ')+'</small>';picture(clean(blank(id)),0,e.firstChild,look=='painted')
  e.onclick=()=>{$('shelf').hidden=true;leave(()=>{put(blank(id),null,{at:fits(id,site)?site:null,on:id});toast('A bare '+B.name.toLowerCase()+'. Blue is what nobody has dressed yet')})};$('homes').append(e)
 }
}

// --- the shelf ----------------------------------------------------------------------------------------
$('open').onclick=()=>shelfDialog()
let bin=false,theirs=false,whose='common',which='all'
async function shelfDialog(){
 if(theirs)return ownDialog()
 try{await fetchHomes()}catch(e){return toast(e.message)}
 const b=$('shelf').firstChild,n=homes.filter(h=>h.out).length;$('shelf').hidden=false
 b.innerHTML='<header><h2>'+(bin?'Thrown out':'Saved designs')+'</h2><div class=row><button id=kept'+(bin?'':' class=on')+'>Saved '+(homes.length-n)+'</button><button id=game>The game’s own</button><button id=gone'+(bin?' class=on':'')+'>Thrown out '+n+'</button><button id=ff title="A design somebody gave you, or one you kept">From a file</button><button id=sx>Close</button></div></header><div id=homes></div>'
 $('ff').onclick=fromFile;$('sx').onclick=()=>$('shelf').hidden=true;$('kept').onclick=()=>{bin=false;shelfDialog()};$('game').onclick=()=>{theirs=true;shelfDialog()};$('gone').onclick=()=>{bin=true;shelfDialog()}
 const list=homes.filter(h=>h.out==bin);if(!list.length)$('homes').innerHTML='<p>'+(bin?'Nothing has been thrown out.':'Nothing here yet. Make a house and press Save.')+'</p>'
 for(const h of list){
  const e=document.createElement('div');e.className='home'+(from?.id==h.id?' here':'')
  e.innerHTML='<canvas></canvas><b title="'+esc(h.design.name)+'">'+esc(h.design.name)+'</b><small>by '+esc(h.design.by)+' · '+(h.design.job=='any'?sizes(h.design).map(b=>bases[b].name).join(', '):jobs[h.design.job])+(h.worn?' · on '+h.worn+' in the game':'')+(Object.values(slots).some(q=>q.id==h.id)?' · everywhere':'')+'</small><small>version '+h.v+', '+ago(h.when)+(same(h.editor,h.design.by)?'':' by '+esc(h.editor))+'</small><div class=row></div><div class=row></div>'
  picture(h.design,0,e.firstChild,look=='painted')
  const [r1,r2]=e.querySelectorAll('.row'),add=(r,t,c,fn)=>{const q=document.createElement('button');q.textContent=t;q.className=c;q.onclick=fn;r.append(q);return q},go=async c=>{try{await send(c);await shelfDialog()}catch(x){toast(x.message)}}
  if(bin){add(r2,'Put back','go',()=>go({op:'back',id:h.id}))}else{
   add(r1,'Open','go',()=>leave(()=>{put(h.design,{id:h.id,v:h.v,by:h.design.by,name:h.design.name},{at:fits(h.design.base,site)?site:null});$('shelf').hidden=true}))
   add(r1,'Versions','',()=>oldDialog(h)).disabled=!h.old.length
   add(r1,'File','',()=>fileDialog(h)).title='Keep this design as a file, or give it to somebody'
   add(r2,h.use?'New houses: yes':'New houses: no',h.use?'on':'',()=>go({op:'use',id:h.id,use:!h.use})).title='Whether houses built from now on may get this look';r2.firstChild.disabled=h.design.base!='house-0';add(r2,'Throw out','danger',()=>{const q=box('<h2>Throw out “'+esc(h.design.name)+'”?</h2><p>'+esc(h.design.by)+' made it. '+(h.worn?(h.worn>1?h.worn+' houses in the game go':'One house in the game goes')+' back to the usual look. ':'')+'It stays under Thrown out, where anyone can put it back.</p><div class=row><button id=no class=go>Keep it</button><button id=yes class=danger>Throw it out</button></div>');$('no').onclick=shut;$('yes').onclick=()=>{shut();go({op:'out',id:h.id})}})
  }
  $('homes').append(e)
 }
}
// Every look the game has of its own (variants.mjs). Opened, it is a design like any other; saved, it can stand in for
// the one it came from wherever that stands, until somebody gives the game its own back
async function ownDialog(){
 try{await fetchHomes()}catch(e){return toast(e.message)}
 const b=$('shelf').firstChild;$('shelf').hidden=false;const at=$('homes')?.scrollTop||0,same_=b.dataset.t==whose+which
 const kinds=[...new Set(every().map(k=>k.split('/').pop()))],title=id=>({'house-0':'Cottage','house-0-b':'Stone cottage','house-1':'Townhouse','house-1-b':'Stone townhouse','house-2':'Merchant’s house'})[id]||variants(id)?.[0].name||id
 b.innerHTML='<header><h2>The game’s own</h2><div class=row><button id=kept>Saved '+homes.filter(h=>!h.out).length+'</button><button id=game class=on>The game’s own</button><button id=gone>Thrown out '+homes.filter(h=>h.out).length+'</button><button id=sx>Close</button></div></header><div class=picks><select id=whose aria-label="Whose">'+Object.entries(peoples).map(([k,n])=>'<option value='+k+(k==whose?' selected':'')+'>'+n+'</option>').join('')+'</select><select id=which aria-label="Which building"><option value=all>All buildings</option>'+kinds.map(k=>'<option value='+k+(k==which?' selected':'')+'>'+title(k)+'</option>').join('')+'</select><span class=fine>Open one, change it and save. It can take the original’s place everywhere, and you can always bring the original back.</span></div><div id=homes></div>'
 b.dataset.t=whose+which;$('sx').onclick=()=>$('shelf').hidden=true;$('kept').onclick=()=>{theirs=bin=false;shelfDialog()};$('gone').onclick=()=>{theirs=false;bin=true;shelfDialog()};$('whose').onchange=e=>{whose=e.target.value;ownDialog()};$('which').onchange=e=>{which=e.target.value;ownDialog()}
 const seen=new IntersectionObserver(l=>{for(const q of l)if(q.isIntersecting){seen.unobserve(q.target);q.target.paint()}},{root:$('homes'),rootMargin:'200px'})
 for(const key of every()){
  const [id,p]=key.includes('/')?key.split('/').reverse():[key,'common'];if(p!=whose||which!='all'&&which!=id)continue
  variants(id,p=='common'?null:p).forEach((w,n)=>{
   const k=p+'/'+id+'/'+n,h=homes.find(h=>h.id==slots[k]?.id),q=h?sized(h.design,w.base):w,e=document.createElement('div');e.className='home short'+(slot==k?' here':'')
   e.innerHTML='<canvas></canvas><b title="'+esc(w.name)+'">'+esc(w.name)+'</b><small>'+(h?'Now “'+esc(h.design.name)+'” by '+esc(h.design.by):esc(title(id)))+'</small><div class=row><button class=go>Open</button><button'+(h?'':' disabled')+' title="Every building of this look goes back to how the game had it">Original back</button></div>'
   const c=e.firstChild;c.paint=()=>picture(q,0,c,look=='painted');seen.observe(c);const [o,back_]=e.querySelectorAll('button')
   o.onclick=()=>leave(()=>{put(h?h.design:{...structuredClone(w),name:'',by:''},h?{id:h.id,v:h.v,by:h.design.by,name:h.design.name}:null,{of:k});$('shelf').hidden=true;if(!h)toast('This is the game’s own “'+w.name+'”. The original is kept, whatever you do to it')})
   back_.onclick=async()=>{try{await send({op:'stand',slot:k,id:null});await ownDialog()}catch(x){toast(x.message)}};$('homes').append(e)
  })
 }
 if(!$('homes').children.length)$('homes').innerHTML='<p>'+peoples[whose]+' towns use the European one.</p>'
 if(same_)$('homes').scrollTop=at
}
function oldDialog(h){
 const b=box('<h2>Versions of “'+esc(h.design.name)+'”</h2><p class=fine>Opening an old version changes nothing until you save.</p>'+h.old.map(o=>'<div class=old><span>Version '+o.v+' · '+esc(o.editor)+' · '+ago(o.when)+'</span><button data-v='+o.v+'>Open</button></div>').join('')+'<div class=row><button id=no>Close</button></div>');$('no').onclick=shut
 b.querySelectorAll('[data-v]').forEach(q=>q.onclick=async()=>{const r=await ask('designs/'+h.id+'/'+q.dataset.v);if(!r.ok)return toast('That version is gone');const o=await r.json();$('dialog').hidden=true;leave(()=>{put(o.design,{id:h.id,v:h.v,by:h.design.by,name:h.design.name,old:o.v},{unsaved:true,at:fits(o.design.base,site)?site:null});$('shelf').hidden=true})})
}
const help={
 'Start here':['The building on the bench is what will stand in the game. <b>Blue</b> parts are those nobody has dressed yet; in the game they get the building’s usual walls and roof.','<b>New</b> starts a bare building: a cottage, a hall, a windmill, a fishing hut and many more. <b>Open</b> shows everything that has been saved, by anybody, and under <b>The game’s own</b> every building the game came with, to change as you like.','Dress it with <b>Patterns</b>, set <b>Things</b> on it and around it, then draw details with the <b>Brush</b>.','The four pictures on the right are the four sides as the game shows them. Click one to look from there.','You cannot break anything: Undo goes back two hundred steps, and what you have not saved waits here when you close the tab.'],
 'Patterns':['Drag a pattern onto a wall, a roof slope or the ground. Or click it, then click where it goes.','<b>Roof, Walls, Ground</b> show only the patterns meant for that. Any pattern may still go anywhere: ivy on a roof is fine.','<b>One side</b> dresses the side you drop on. <b>One part</b> dresses all the walls, or the whole roof, of just the tower or the porch you drop on. <b>All sides</b> does the whole building. Shift does the same for one drop.','To color a pattern, pick a paint below <b>before</b> you lay it. The cards show the color.','<b>No pattern</b> takes one off again. The chimney takes patterns too: drop one on it.'],
 'Things':['Drag one out, or click it and then click where it goes. Hold <b>Shift</b> to keep it in hand and set down several.','Doors, windows, signs and awnings go on walls. Dormers, weathercocks and nests go on the roof. A chimney goes on the roof or stands beside the house. Everything else stands on the ground, and boats and ducks also on the water by a pier.','Set down on top of another, a thing steps aside, and windows line up with their neighbors. Hold <b>Alt</b> to put it exactly where you point.','Click a thing on the bench to turn, copy, color or remove it. Drag it to move it.','There is room for '+LIMIT+' things.'],
 'Colors':['With a thing picked, point at a paint to see it on the thing, and click to keep it. <b>Back to original</b> takes your color off and gives the thing the one it came in, which the little square shows.','With nothing picked, a paint is for the next pattern you lay. Back to original lets patterns come in their own colors again; what is already on the building stays.','The five bright colors at the end are for things and the brush.'],
 'Brush':['Every square you draw is one pixel in the game. Fine, Medium and Broad set how many you draw at once.','<b>Piece</b> paints a whole brick, tile, plank or stone at a time, whatever the pattern has there.','<b>Stay inside</b> keeps a stroke on the side it began on, so you cannot smear the roof while you paint a wall. <b>Run over</b> lets it go on over the edges.','<b>Rub out</b> takes brush marks off and leaves the pattern. <b>Pick up a color</b> takes one from the building; Alt and a click do the same.','Doors, chimneys and other things cannot be drawn on. Color them under Things.'],
 'Looking around':['Drag beside the building to turn it, up and down to look from higher or lower. The right mouse button turns it anywhere.','The wheel, two fingers or + and − zoom. Q and E turn to the next side.','<b>Pixel</b> shows it in the Simple art style, <b>Painted</b> in the Modelled one. It is the same building.'],
 'Saving':['Give it a name and say who you are. '+(solo?'The shelf is kept in this browser.':'Everyone on this server sees the same shelf and may open, copy or change anything on it.')+'','<b>Save as new</b> never touches another design, and two may have the same name. <b>Replace</b> is red when the design is somebody else’s, or was changed while you worked.','Replacing keeps the version before: Open → Versions. Thrown out designs can be put back.','<b>Open → File</b> keeps a design as a file that anybody can open in their own workshop with <b>From a file</b>.'],
 'Three sizes':['A house grows with the people in it: a cottage for settlers, a townhouse for townsfolk, a merchant’s house for merchants. The three panes over the bench are the three sizes of the same design. Click one to work on it.','You need to make only one. The others say <b>suggested</b>: the workshop sets them out from the nearest size you made, with the same patterns, colors, drawings and things, and they change along with it.','Change anything on a suggested size, or press <b>Keep this one</b>, and it is part of your design from then on. <b>Suggest again</b> drops what you made of that size and sets it out anew. Undo takes back either.','In the game the house changes by itself when its people rise.'],
 'In the game':['Right-click a building in the game to design it here or to choose a saved design for it. It opens as it stands there.','Saving with <b>Put it on the one in the game</b> ticked dresses that building at once, for everybody. Houses that wear a design change with it when it is replaced.','A look of the game’s own can be replaced: open it from <b>Open → The game’s own</b> or by right-clicking a building, save it with <b>Use it in place of…</b> ticked, and every building of that look wears yours in the Modelled style and on the walk. <b>Original back</b> undoes it.','<b>New houses may get it too</b> lets the game give a cottage to houses built from now on. “Who lives here” decides which: a smith’s cottage goes to smiths.','A building keeps your design until a person changes it.'],
 'Keys':[['R, Shift+R','turn the thing that is picked'],['Delete','remove it'],['Ctrl+D','copy it'],['Ctrl+Z, Ctrl+Y','undo, redo'],['Ctrl+S','save'],['Q, E','look from the next side'],['Shift','keep a thing in hand; dress all sides'],['Alt','put a thing exactly there; with the brush, pick up a color'],['Esc','put down what is in hand'],['I','this window']],
}
let page='Start here'
function info(){
 const rows=help[page],b=box('<h2>How the workshop works</h2><div id=guide><nav>'+Object.keys(help).map(k=>'<button data-p="'+k+'"'+(k==page?' class=on':'')+'>'+k+'</button>').join('')+'</nav><article><h3>'+page+'</h3>'+(Array.isArray(rows[0])?'<table>'+rows.map(([a,b])=>'<tr><td>'+a+'</td><td>'+b+'</td></tr>').join('')+'</table>':'<ul>'+rows.map(x=>'<li>'+x+'</li>').join('')+'</ul>')+'</article></div><div class=row><button id=no>Close</button></div>');b.classList.add('big')
 $('no').onclick=shut;b.querySelectorAll('[data-p]').forEach(q=>q.onclick=()=>{page=q.dataset.p;info()})
}

// --- begin ----------------------------------------------------------------------------------------------
addEventListener('beforeunload',e=>{if(dirty())keepDraft()})
// the address says what to open: #<design>@<world>:<tile>, either part alone or both
const target=()=>{const m=decodeURIComponent(location.hash).match(/^#(h[a-z0-9]+)?(?:@([\w-]+):(\d+))?(?:~([\w-]+\/[\w-]+\/\d+\/[a-z]*))?$/);return {id:m?.[1]||'',at:m?.[2]?{world:m[2],i:+m[3],...(m[4]?{like:m[4]}:{})}:null}}
// what the building in the game wears by itself, as a design to go on from, and which building it is
const worn=at=>{const [who,pic,v,trade]=(at?.like||'common/house-0/0/').split('/');try{const m=model(pic,who=='common'?null:who,+v,trade||null),of=m.id.match(/^model-([^/]+\/[^/]+\/\d+)/)?.[1]||'';return {pic,design:m.design,of:trade?'':of,by:standIn(of)}}catch{return {pic}}}
function baseOf(at){const {pic,design}=worn(at);if(design)return design.base;if(bases[pic])return pic;const n=pic.split('-')[0];return Object.keys(bases).find(k=>bases[k].of.includes(n))||'house-0'}
async function bring(id,at,draft){
 if(!id){if(at)await fetchHomes().catch(()=>{});const q=at&&worn(at),h=q?.by&&homes.find(h=>h.id==q.by.id);if(h&&q.of)return leaveDraft(draft,()=>put(h.design,{id:h.id,v:h.v,by:h.design.by,name:h.design.name},{at,of:q.of}))}
 if(!id)return leaveDraft(draft,()=>{const {design:w,of}=at?worn(at):{};put(w?{...structuredClone(w),name:'',by:''}:blank(at?baseOf(at):'house-0'),null,{at,of:w?of:''});if(w)toast('This is how it stands in the game. New starts from a bare one')})
 try{await fetchHomes();const h=homes.find(h=>h.id==id);if(h)leaveDraft(draft,()=>put(h.design,{id,v:h.v,by:h.design.by,name:h.design.name},{at}));else toast('That house is not on the shelf')}catch(e){toast(e.message)}
}
// another building chosen in the game, or another address typed into this tab. Left for another view, the work is put by
onTurn((on,to)=>{if(!on){if(dirty())keepDraft()}else if(to&&to!=location.hash)location.replace(to)})
addEventListener('hashchange',()=>{const {id,at}=target();if((from?.id||'')==id&&JSON.stringify(site)==JSON.stringify(at))return;bring(id,at,dirty()?{d:keep(d),on:d.base,from,saved,site,slot}:null)})
async function begin(){
 // the one draft of the first workshop, moved to its address
 try{const o=JSON.parse(store('saltpine.bench')),k=o&&draftOf((o.from?.id||'')+(o.site?'@'+o.site.world+':'+o.site.i:''));if(o){if(!store(k))store(k,JSON.stringify(o));store('saltpine.bench',null)}}catch{}
 const {id,at}=target();kept=draftOf(id+(at?'@'+at.world+':'+at.i:''));let draft=null;try{draft=JSON.parse(store(kept))}catch{}
 if(draft)try{d=clean(draft.d);d=front(d,draft.on||d.base);from=draft.from;saved=draft.saved||'';site=draft.site||null;slot=draft.slot||'';address();toast('Here is what you were working on')}catch{}
 else if(id||at)await bring(id,at,null)
 all()
 try{const l=await loadSkins();skinned=l.length;for(const [n,i] of l)squares.set(n,i);stage.dress(l);still.dress(l);const w=store('saltpine.workshop');if(skinned&&(w?w=='painted':store('saltpine.look')!='simple'))look='painted';all()}catch{}
}
// a link to another house, with unsaved work on the bench: show the work, and ask
function leaveDraft(draft,then){if(!draft)return then();try{d=clean(draft.d);d=front(d,draft.on||d.base);from=draft.from;saved=draft.saved||'';site=draft.site||null;slot=draft.slot||''}catch{return then()}all();leave(then)}
begin();frame()
window.bench={get d(){return d},get sel(){return sel},stage,thumbs} // for debugging from the console
