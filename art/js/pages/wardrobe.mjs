// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0 · Copyright 2026 Mechanacor3 (https://github.com/saltpine-isles)
// The wardrobe: makes the person you are on a walk, and the clothes the townspeople wear. What it edits is a
// look (people.mjs); saved ones stand on a shelf of their own on the server (shelf.mjs, /people), where
// everybody sees them. The game's own outfits are slots a saved person can stand in for.
import {Stage,Solid,loadSkins,TILT} from '../models/stage.mjs'
import {ask,alone} from '../../../js/host/link.mjs'
import {parts,palettes,plain,random,person,clean,nameOf,POSES,outfits,slots,peoples,callings,crafts} from '../models/people.mjs'
import {paints,accents,tones} from '../models/pixel.mjs'
import {away} from '../../../js/pages/panes.mjs'
const $=id=>document.getElementById(id),esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c])
const store=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);v==null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch{return null}}
const hexOf=c=>paints[c]?.[3]||(accents[c]||tones[c])[1],colorName=c=>({wood:'Brown',thatch:'Straw',clay:'Red',slate:'Blue gray',lime:'Linen',stone:'Gray',grass:'Meadow green',leaf:'Leaf green',pine:'Pine green',earth:'Sand',sea:'Sea blue',ink:'Black',ember:'Orange',flame:'Yellow',glow:'Cream',apple:'Bright red'})[c]||(paints[c]||accents[c]||tones[c])[0]
const start=()=>({...plain(),hat:'cap',hatC:'sea',top:'coat',topC:'clay'})

// --- what is on the stage ---------------------------------------------------------------------------------------
let L=start(),name='',from=null,slot='',saved=JSON.stringify(L),part='hat',past=[],future=[]
const dirty=()=>JSON.stringify(L)!=saved
const keep=()=>store('saltpine.wardrobe',dirty()?JSON.stringify({L,name,from,slot,saved}):null)
function change(next){if(JSON.stringify(next)==JSON.stringify(L))return;past.push(L);if(past.length>200)past.shift();future=[];L=next;keep();all()}
function put(look,o={}){L={...look};delete L.key;name=o.name||'';from=o.from||null;slot=o.slot||'';saved=o.unsaved?'':JSON.stringify(L);past=[];future=[];keep();all()}
$('undo').onclick=()=>{if(past.length){future.push(L);L=past.pop();keep();all()}};$('redo').onclick=()=>{if(future.length){past.push(L);L=future.pop();keep();all()}}

// --- pictures ---------------------------------------------------------------------------------------------------
const view=$('stage'),stage=new Stage(view),still=new Stage(document.createElement('canvas'));let yaw=Math.PI/4-.45,tilt=.3,walk=false,onStage='',painted=false
const solid=(look,pose)=>{const m=new Solid(0,0);person(look,pose)(m);return m}
const shown=new Map() // look → its picture, for cards
const FRONT=Math.PI/4-.45,BACK=Math.PI*1.25-.7
function shot(look,canvas,zoom=8,head=false,back=false){
 const key=nameOf(look)+zoom+head+painted+back,w=canvas.width=head?144:200,h=canvas.height=head?168:240,q=canvas.getContext('2d');let img=shown.get(key)
 if(!img){still.canvas.width=w;still.canvas.height=h;still.set(solid(look,-1));Object.assign(still.view,{yaw:back?BACK:FRONT,tilt:.3,zoom:head?17.5:zoom*1.9,x:0,y:head?.222:.155});still.draw({painted});img=document.createElement('canvas');img.width=w;img.height=h;img.getContext('2d').drawImage(still.canvas,0,0);if(shown.size>500)shown.clear();shown.set(key,img)}
 q.drawImage(img,0,0)
}
function frame(now){
 requestAnimationFrame(frame);if(away||document.hidden)return
 const d=Math.min(devicePixelRatio||1,2),w=Math.round(view.clientWidth*d),h=Math.round(view.clientHeight*d);if(!w||!h)return;const moved=view.width!=w||view.height!=h;if(moved){view.width=w;view.height=h}
 const pose=walk?Math.floor(now/95)%POSES:-1,key=[nameOf(L),pose,yaw,tilt,painted].join();if(key==onStage&&!moved)return
 const body=nameOf(L)+pose;if(body!=stage.body){stage.body=body;stage.set(solid(L,pose))}onStage=key
 Object.assign(stage.view,{yaw,tilt,zoom:Math.min(h/20,w/11),x:0,y:.17});stage.draw({painted})
}
let grip=null;view.onpointerdown=e=>{grip=[e.clientX,e.clientY];view.setPointerCapture(e.pointerId)};view.onpointerup=view.onpointercancel=()=>grip=null
view.onpointermove=e=>{if(!grip)return;yaw-=(e.clientX-grip[0])*.011;tilt=Math.max(-.15,Math.min(1.2,tilt+(e.clientY-grip[1])*.006));grip=[e.clientX,e.clientY]}

// --- the panel --------------------------------------------------------------------------------------------------
const kindsOf=k=>Object.entries(parts[k].kinds||{}),headed=['skin','hair','beard','hat']
function all(){
 $('title').firstChild.textContent=name||'Somebody new'
 $('title').lastChild.textContent=(slot?'Townsfolk: '+slotName(slot)+(from?' · ':''):'')+(from?'by '+from.by+' · version '+from.v:slot?'':'Not on the shelf yet')+(dirty()?' · not saved':'')
 $('undo').disabled=!past.length;$('redo').disabled=!future.length
 for(const b of $('parts').children)b.classList.toggle('on',b.dataset.k==part)
 const P=parts[part],list=P.kinds?kindsOf(part):palettes[P.colour].map(c=>[c,colorName(c)]),box=$('kinds')
 if(box.dataset.k!=part){box.dataset.k=part;box.innerHTML='';box.scrollTop=0;for(const [k,n] of list){const b=document.createElement('button');b.dataset.v=k;b.innerHTML='<canvas></canvas><span>'+n+'</span>';b.onclick=()=>change({...L,[part]:k});box.append(b)}}
 for(const b of box.children){b.classList.toggle('on',L[part]==b.dataset.v);shot({...L,[part]:b.dataset.v},b.firstChild,8,headed.includes(part),part=='back')}
 const own=P.kinds&&P.colour,C=part+'C',beard=part=='beard';$('cap').textContent=beard?'A beard has the color of the hair':!P.kinds?'':own&&L[part]=='none'?'Pick a kind first':own?'Color: '+colorName(L[C]):'No color to choose'
 $('swatches').innerHTML=own?palettes[P.colour].map(c=>'<button data-c='+c+' title="'+colorName(c)+'" style="--c:'+hexOf(c)+'"'+(L[C]==c?' class=on':'')+(L[part]=='none'?' disabled':'')+'></button>').join(''):''
 $('swatches').querySelectorAll('button').forEach(b=>b.onclick=()=>change({...L,[C]:b.dataset.c}))
}
for(const [k,P] of Object.entries(parts)){const b=document.createElement('button');b.dataset.k=k;b.textContent=P.name;b.onclick=()=>{if((k=='back')!=(part=='back'))yaw=k=='back'?BACK:FRONT;part=k;all()};$('parts').append(b)}
const posed=on=>{walk=on;for(const b of $('pose').children)b.classList.toggle('on',(b.dataset.p=='walk')==on)};for(const b of $('pose').children)b.onclick=()=>posed(b.dataset.p=='walk')
$('random').onclick=()=>change(random())
let toastT;const toast=m=>{$('toast').textContent=m;$('toast').hidden=false;clearTimeout(toastT);toastT=setTimeout(()=>$('toast').hidden=true,3600)}

// --- the shelf ----------------------------------------------------------------------------------------------------
let all_=[],worn={},tab='saved',folk='common'
const get=async()=>{const [a,b]=await Promise.all([ask('people'),ask('outfits')]);if(!a.ok||!b.ok)throw Error('The shelf did not answer');all_=await a.json();worn=await b.json()}
const send=async c=>{const r=await ask('people',{method:'POST',body:JSON.stringify(c)});if(r.status==409)return {clash:await r.json()};if(!r.ok)throw Error(await r.text());return r.json()}
const slotName=k=>{const [p,c,n]=k.split('/');return (p=='reed'?c in crafts?'Reed island '+crafts[c].toLowerCase():'Reed islander':peoples[p]+' '+(callings[c]||crafts[c]).toLowerCase())+' '+(+n+1)},slotLook=k=>{const h=all_.find(h=>h.id==worn[k]?.id),[p,c,n]=k.split('/');return h?h.design.look:outfits[p+'/'+c][n]}
const ago=t=>{const m=(Date.now()-t)/6e4;return m<1.5?'just now':m<90?Math.round(m)+' min ago':m<2880?Math.round(m/60)+' h ago':Math.round(m/1440)+' days ago'},same=(a,b)=>a.trim().toLowerCase()==b.trim().toLowerCase()
const box=html=>{const b=$('dialog').firstChild;b.innerHTML=html;$('dialog').hidden=false;return b},shut=()=>{if(!$('dialog').hidden)$('dialog').hidden=true;else $('shelf').hidden=true}
for(const k of ['dialog','shelf'])$(k).addEventListener('pointerdown',e=>{if(e.target===$(k))shut()})
function leave(then){
 if(!dirty())return then()
 box('<h2>Your changes are not saved</h2><p>'+esc(name||'This person')+' has changes nobody else can see yet.</p><div class=row><button id=stay class=go>Keep working</button><button id=first>Save first</button><button id=drop_ class=danger>Throw away</button></div>')
 $('stay').onclick=()=>{$('dialog').hidden=$('shelf').hidden=true};$('first').onclick=()=>{$('dialog').hidden=$('shelf').hidden=true;saveDialog()};$('drop_').onclick=()=>{$('dialog').hidden=true;then()}
}
$('fresh').onclick=()=>leave(()=>{put(start());toast('Somebody new')})
$('save').onclick=()=>saveDialog();$('open').onclick=()=>shelf()
async function saveDialog(clash=null){
 try{await get()}catch(e){return toast(e.message)}
 const me=store('saltpine.maker')||'',now=from&&all_.find(h=>h.id==from.id),mine=now&&same(now.design.by,me||'-'),newer=now&&(clash||now.v!=from.v),avatar=store('saltpine.avatar')
 const uses=now?Object.values(worn).filter(q=>q.id==now.id).length:0
 const b=box('<h2>Save this person</h2><label><small>Their name</small><input id=hname maxlength=40 placeholder="Old Marten"></label><label><small>Your name</small><input id=hby maxlength=24></label>'
  +'<label class=tick><input type=checkbox id=hme'+(slot?'':!avatar||avatar==from?.id?' checked':'')+'>Walk around town as this person</label>'+(slot?'<label class=tick><input type=checkbox id=hslot checked>Townspeople wear this in place of “'+slotName(slot)+'”</label>':'')
  +(now?'<div class=choice><label><input type=radio name=how value=new'+(mine&&!newer?'':' checked')+'><span><b>Save as a new person</b><small>“'+esc(now.design.name)+'” by '+esc(now.design.by)+' stays as it is.</small></span></label><label'+(mine&&!newer?'':' class=risk')+'><input type=radio name=how value=save'+(mine&&!newer?' checked':'')+'><span><b>Replace “'+esc(now.design.name)+'” by '+esc(now.design.by)+'</b><small>'+(newer?esc(now.editor)+' saved version '+now.v+' '+ago(now.when)+', while you were working.':mine?'Saves version '+(now.v+1)+'.':'Somebody else made this. Whoever walks as this person will look like yours.')+(uses?' Townspeople who wear it change too.':'')+' The version before stays under Open → Versions.</small></span></label></div>':'')
  +'<p id=say class=fine></p><div class=row><button id=no>Cancel</button><button id=yes class=go>Save</button></div>')
 $('hname').value=name;$('hby').value=me
 const how=()=>b.querySelector('input[name=how]:checked')?.value||'new'
 const look=()=>{const n=$('hname').value,y=$('hby').value,rep=how()=='save',twin=all_.find(h=>!h.out&&same(h.design.name,n)&&!(rep&&h.id==from.id)),risky=rep&&(!mine||newer);$('yes').disabled=!n.trim()||!y.trim();$('yes').className=risky?'danger':'go';$('yes').textContent=rep?risky?'Replace them':'Save version '+(now.v+1):'Save as new'
  $('say').textContent=!n.trim()?'Give them a name.':!y.trim()?'Say who you are, so others know who made them.':twin?'There is already a “'+twin.design.name+'” by '+twin.design.by+'. Both are kept.':''}
 b.oninput=look;look();$('hname').focus();$('no').onclick=shut
 b.onkeydown=e=>{if(e.key=='Enter'&&e.target.tagName=='INPUT'&&!$('yes').disabled&&$('yes').className=='go'){e.preventDefault();$('yes').click()}}
 $('yes').onclick=async()=>{
  const op=how(),n=$('hname').value.trim(),by=$('hby').value.trim(),q={look:L,name:n,by};store('saltpine.maker',by);$('yes').disabled=true
  try{
   const r=await send({op,design:q,editor:by,...(op=='save'?{id:from.id,from:newer?now.v:from.v}:{})});if(r.clash)return saveDialog(r.clash)
   let m='“'+n+'” is '+(op=='new'?'on the shelf':'now version '+r.v);if($('hme').checked){store('saltpine.avatar',r.id);m+='. You walk as them'}
   if(slot&&$('hslot').checked){await send({op:'stand',slot,id:r.id});m+='. Townspeople wear it'}
   from={id:r.id,v:r.v,by:op=='save'?now.design.by:by};name=n;saved=JSON.stringify(L);keep();shut();all();toast(m)
  }catch(e){$('yes').disabled=false;$('say').textContent=e.message}
 }
}
const notes={saved:(alone?'':'Everybody on this server sees these. ')+'Pick the one you walk as.',folk:'What the people in the streets wear. Open one to change it.',out:'Anybody can put these back.'}
async function shelf(){
 try{await get()}catch(e){return toast(e.message)}
 const b=$('shelf').firstChild,out=all_.filter(h=>h.out),on=all_.filter(h=>!h.out),avatar=store('saltpine.avatar');$('shelf').hidden=false;const at=$('homes')?.scrollTop||0,was=b.dataset.t
 b.innerHTML='<div class=top><h2>'+{saved:'People',folk:'Townspeople',out:'Thrown out'}[tab]+'</h2><div class=row>'+[['saved','Saved '+on.length],['folk','Townspeople'],['out','Thrown out '+out.length]].map(([k,n])=>'<button data-t='+k+(tab==k?' class=on':'')+'>'+n+'</button>').join('')+'<button id=sx>Close</button></div></div><div class=sub><p class=fine>'+notes[tab]+'</p>'+(tab=='folk'?'<div class=row>'+Object.entries(peoples).map(([k,n])=>'<button data-f='+k+(folk==k?' class=on':'')+'>'+n+'</button>').join('')+'</div>':'')+'</div><div id=homes></div>'
 b.dataset.t=tab+folk;b.querySelectorAll('[data-f]').forEach(q=>q.onclick=()=>{folk=q.dataset.f;shelf()});$('sx').onclick=()=>$('shelf').hidden=true;b.querySelectorAll('[data-t]').forEach(q=>q.onclick=()=>{tab=q.dataset.t;shelf()})
 const go=async c=>{try{await send(c);await shelf()}catch(x){toast(x.message)}}
 const card=(look,title,l1,l2,here)=>{const e=document.createElement('div');e.className='home'+(here?' here':'');e.innerHTML='<canvas></canvas><b title="'+esc(title)+'">'+esc(title)+'</b><small>'+esc(l1)+'</small><small>'+esc(l2)+'</small><div class=row></div><div class=row></div>';shot(look,e.firstChild);$('homes').append(e);const r=e.querySelectorAll('.row');return (k,t,c,fn)=>{const q=document.createElement('button');q.textContent=t;q.className=c;q.onclick=fn;r[k].append(q);return q}}
 if(tab=='folk')for(const k of slots.filter(k=>k.startsWith(folk+'/'))){
  const h=all_.find(h=>h.id==worn[k]?.id),add=card(slotLook(k),slotName(k),h?'“'+h.design.name+'” by '+h.design.by:'The game’s own','',slot==k)
  add(0,'Open','go',()=>leave(()=>{put(slotLook(k),h?{name:h.design.name,from:{id:h.id,v:h.v,by:h.design.by},slot:k}:{slot:k});$('shelf').hidden=true}))
  add(0,'Dress as…','',()=>choose(k)).disabled=!on.length;add(1,'Back to the game’s own','',()=>go({op:'stand',slot:k,id:null})).disabled=!h
 }else{
  const list=tab=='out'?out:on;if(!list.length)$('homes').innerHTML='<p>'+(tab=='out'?'Nobody has been thrown out.':'Nobody here yet. Dress somebody and press Save.')+'</p>'
  for(const h of list){
   const n=Object.values(worn).filter(q=>q.id==h.id).length,add=card(h.design.look,h.design.name,'by '+h.design.by+(n?' · worn in '+(n==1?'one place':n+' places'):''),'version '+h.v+', '+ago(h.when),from?.id==h.id)
   if(tab=='out'){add(1,'Put back','go',()=>go({op:'back',id:h.id}));continue}
   add(0,'Open','go',()=>leave(()=>{put(h.design.look,{name:h.design.name,from:{id:h.id,v:h.v,by:h.design.by}});$('shelf').hidden=true}));add(0,'Versions','',()=>old(h)).disabled=!h.old.length
   add(1,h.id==avatar?'You':'Be them',h.id==avatar?'on':'',()=>{store('saltpine.avatar',h.id==avatar?null:h.id);shelf()}).title=h.id==avatar?'You walk as this person. Click to go back to the usual one':'Walk around town as this person'
   add(1,'Throw out','danger',()=>{box('<h2>Throw out “'+esc(h.design.name)+'”?</h2><p>'+esc(h.design.by)+' made them. '+(n?'Townspeople who wear this go back to the game’s own clothes. ':'')+'They stay under Thrown out, where anyone can put them back.</p><div class=row><button id=no class=go>Keep them</button><button id=yes class=danger>Throw out</button></div>');$('no').onclick=shut;$('yes').onclick=()=>{shut();go({op:'out',id:h.id})}})
  }
 }
 if(was==tab+folk)$('homes').scrollTop=at
}
// one of the shelf for a place among the townspeople
function choose(k){
 const b=box('<h2>'+slotName(k)+'</h2><label><small>Townspeople in this place wear</small><select id=who>'+all_.filter(h=>!h.out).map(h=>'<option value='+h.id+(worn[k]?.id==h.id?' selected':'')+'>'+esc(h.design.name)+' by '+esc(h.design.by)+'</option>').join('')+'</select></label><div class=row><button id=no>Cancel</button><button id=yes class=go>Dress them</button></div>')
 $('no').onclick=shut;$('yes').onclick=async()=>{try{await send({op:'stand',slot:k,id:$('who').value});shut();await shelf()}catch(e){toast(e.message)}}
}
function old(h){
 const b=box('<h2>Versions of “'+esc(h.design.name)+'”</h2><p class=fine>Opening an old version changes nothing until you save.</p>'+h.old.map(o=>'<div class=old><span>Version '+o.v+' · '+esc(o.editor)+' · '+ago(o.when)+'</span><button data-v='+o.v+'>Open</button></div>').join('')+'<div class=row><button id=no>Close</button></div>');$('no').onclick=shut
 b.querySelectorAll('[data-v]').forEach(q=>q.onclick=async()=>{const r=await ask('people/'+h.id+'/'+q.dataset.v);if(!r.ok)return toast('That version is gone');const o=await r.json();$('dialog').hidden=true;leave(()=>{put(o.design.look,{name:h.design.name,from:{id:h.id,v:h.v,by:h.design.by},unsaved:true});$('shelf').hidden=true})})
}
$('info').onclick=()=>{box('<h2>The wardrobe</h2><table><tr><td>Yourself</td><td>Dress somebody, press Save and leave “Walk around town as this person” ticked. This browser remembers who you are.</td></tr><tr><td>Townspeople</td><td>Open → Townspeople shows what the people in the streets wear, by people and trade. Open one, change it and save: everybody in that place wears yours, on the walk and on the Modelled board. “Back to the game’s own” undoes it.</td></tr><tr><td>Parts</td><td>Pick a part, then a kind, then a color. A beard goes with the hair.</td></tr><tr><td>Looking</td><td>Drag to turn them. Walk shows them walking.</td></tr><tr><td>Keys</td><td>Ctrl+Z and Ctrl+Y undo and redo, Ctrl+S saves</td></tr></table><p>Saving as a new person never touches another. A replaced version stays under Versions.</p><div class=row><button id=no>Close</button></div>');$('no').onclick=shut}
addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(k=='escape')return shut();if(!$('dialog').hidden||!$('shelf').hidden)return;if((e.ctrlKey||e.metaKey)&&['z','y','s'].includes(k)){e.preventDefault();k=='s'?saveDialog():k=='y'||e.shiftKey?$('redo').click():$('undo').click()}})

// --- begin ----------------------------------------------------------------------------------------------------------
posed(false)
try{const o=JSON.parse(store('saltpine.wardrobe'));if(o){L=clean({look:o.L}).look;name=o.name||'';from=o.from;slot=o.slot||'';saved=o.saved||'';toast('Here is who you were dressing')}}catch{}
all();requestAnimationFrame(frame)
// whoever you walk as is on the stage when you come in
if(!dirty()&&store('saltpine.avatar'))get().then(()=>{const h=all_.find(h=>h.id==store('saltpine.avatar')&&!h.out);if(h&&!past.length&&!dirty())put(h.design.look,{name:h.design.name,from:{id:h.id,v:h.v,by:h.design.by}})}).catch(()=>{})
try{const l=await loadSkins();if(l.length){stage.dress(l);still.dress(l);painted=true;onStage='';all()}}catch{}
globalThis.wardrobe={get look(){return L},change,put,stage}
