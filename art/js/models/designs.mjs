// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0 · Copyright 2026 Mechanacor3 (https://github.com/saltpine-isles)
// Houses people make in the workshop (/workshop): what a design is, the patterns and things it is made of,
// and how it is built as a model. The board (pixelset.mjs) and the workshop (stage.mjs) both build from here,
// so a house looks in the game as it did on the bench. The buildings themselves are in bases.mjs, more things and
// patterns in assets.mjs; both come together here. A design is plain JSON:
//   {base: 'house-0', name, by, job, faces: {s: {pat, mat, paint}, …}, things: [{k, x, y, t, mat, pat} | {k, side, f, z, mat}]}
// and, for a home somebody also made for other people than settlers, also: {'house-1': {faces, things}, …}; base is then
// the lowest of those made. The sizes nobody made are worked out where they are shown (storeys.mjs), never kept.
// faces: s n e w are the walls, rs rn the two slopes of the roof, g the ground. A face without a pattern keeps
// the plain cottage's own. paint: what the brush put on top, one letter a pixel, rows from the bottom up.
import {hashed as hash,paints,accents,lay,PX} from './pixel.mjs'
import * as more from './assets.mjs'
import {bases,settleOn,raise,blankOf,smokeOn} from './bases.mjs'

// the cottage of scenes.mjs with taller walls and shorter eaves, so what is on the walls can be seen
export const BOX={x0:.45,y0:.55,x1:1.55,y1:1.4,z0:0,z1:18},RISE=17,OVER=.07
const MID=(BOX.y0+BOX.y1)/2,HALF=(BOX.y1-BOX.y0)/2,TOP=BOX.z1+RISE
const overHouse=(x,y)=>x>BOX.x0&&x<BOX.x1&&y>BOX.y0&&y<BOX.y1,chimneyTop=(x,y)=>Math.round(roofAt(Math.max(BOX.y0,Math.min(BOX.y1,y))))+12
// how high the roof is at (x, y)
export const roofAt=y=>BOX.z1+RISE*(1-Math.abs(y-MID)/HALF)

// --- patterns: a way of laying a paint; skin: the painted square that stands in for it (art/workshop/) -----
export const patterns={
 straw:['Straw','straw','thatch','roof-straw'],clay:['Clay tiles','tile','clay','roof-clay'],slate:['Slates','tile','slate','roof-slate'],shingle:['Shingles','tile','wood','roof-shingle'],
 plank:['Planks','plank','wood','wall-plank'],board:['Boards','board','wood','wall-board'],log:['Logs','log','wood','wall-log'],
 lime:['Limewash','flat','lime','wall-limewash'],frame:['Timber frame','frame','lime','wall-limewash'],stone:['Fieldstone','block','stone','wall-stone'],brick:['Brick','brick','clay','wall-brick'],
 ivy:['Ivy','rough','leaf','wall-ivy'],stripe:['Stripes','stripe','clay',null],
 earth:['Earth','rough','earth','ground-earth'],pave:['Paving','pave','stone','ground-paving'],gravel:['Gravel','crag','stone','ground-gravel'],flowers:['Flowers','bloom','grass','ground-flowers'],
}
// on: the kind of face it is meant for, though it may go on any
for(const [k,[name,lay_,mat,skin]] of Object.entries(patterns))patterns[k]={name,lay:lay_,mat,skin,on:/^roof/.test(skin)?'roof':/^ground/.test(skin)?'ground':'wall'}
Object.assign(patterns,more.patterns)
// what the things are made of, by their paint; anything else is cloth dyed in that paint
const stuff={wood:'mat-wood',slate:'mat-metal',thatch:'roof-straw',leaf:'mat-leaves',pine:'mat-leaves',grass:'mat-leaves',earth:'ground-earth',stone:'wall-stone',lime:'wall-limewash'}
export const skinOf=(mat,lay_)=>lay_=='straw'&&mat=='gold'?'mat-hay':mat=='clay'&&lay_=='tile'?'roof-clay':stuff[mat]||(Object.hasOwn(paints,mat)?'mat-cloth':null)
export const skins=[...new Set([...Object.values(patterns).map(p=>p.skin),...Object.values(stuff),'mat-hay','mat-cloth','mat-wicker',...more.skins])].filter(Boolean)
export const mats=Object.keys(paints),inks=Object.keys(accents)
// the brush: a letter for each colour of the paint box
const ABC='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!#$%&()*+'
export const colours=[...mats.flatMap(m=>[0,1,2,3,4].map(l=>[m,l])),...inks.map(m=>[m,2])]
export const letter=(mat,l=2)=>{const k=mats.indexOf(mat);return ABC[k<0?mats.length*5+inks.indexOf(mat):k*5+l]}
const colourOf=Object.fromEntries(colours.map((c,k)=>[ABC[k],c]))

// --- things ---------------------------------------------------------------------------------------
// make(m, x, y, mat): on the ground, standing at (x, y). half: how far it reaches each way. mat: what its paint colours.
const px=(m,x0,y0,x1,y1,z0,z1,mat,o)=>m.box(x0,y0,x1,y1,z0,z1,mat,{lay:'flat',...o})
const disc=(m,x,y,z,r,mat,o={})=>m.face([...Array(10)].map((_,k)=>{const a=k*Math.PI/5;return [x+Math.cos(a)*r,y,z+Math.sin(a)*r*PX]}),mat,{two:true,lay:'flat',...o})
const wheel=(m,x,y,z,r)=>{disc(m,x,y,z,r,'slate',{light:1});disc(m,x,y+.012,z,r*.72,'wood',{light:3});disc(m,x,y-.012,z,r*.72,'wood',{light:3});return disc(m,x,y+.02,z,r*.25,'slate',{light:1})}
const patch=(m,x,y,a,b,mat,o={})=>m.face([...Array(12)].map((_,k)=>{const t=k*Math.PI/6,q=1-.12*hash(k,a*50);return [x+Math.cos(t)*a*q,y+Math.sin(t)*b*q,o.z||.12]}).reverse(),mat,{two:true,flat:true,...o})
const mesh=(a,b)=>((a+b)%3==0||((a-b)%3+3)%3==0)?0:null
const tree=(m,x,y,mat,k)=>{m.post(x,y,0,12*k,'wood',1,3);m.ball(x,y,20*k,.26*k,mat,{rough:.5,seed:5});return m.ball(x-.09*k,y+.09*k,15*k,.17*k,mat,{rough:.5,seed:8})}
export const things={
 path:{name:'Path',half:[.24,.27],group:'Garden',mat:'earth',flat:true,make:(m,x,y,c)=>patch(m,x,y,.24,.27,c,{light:2})},
 steps:{name:'Stepping stones',half:[.25,.13],group:'Garden',mat:'stone',flat:true,make:(m,x,y,c)=>{for(const [a,b,q] of [[-.17,.05,.07],[0,-.03,.08],[.18,.04,.07]])m.tube(x+a,y+b,q,0,1.2,c,{n:8,topLight:3})}},
 veg:{name:'Vegetable patch',half:[.2,.14],group:'Garden',mat:'leaf',make:(m,x,y,c)=>{px(m,x-.2,y-.14,x+.2,y+.14,0,2,'wood',{top:'earth',topLay:'rough'});for(let j=0;j<3;j++)for(let k=0;k<4;k++)m.ball(x-.14+k*.095,y-.09+j*.09,3.5,.045,j==1?'clay':c,{seed:j*4+k})}},
 tub:{name:'Flower tub',half:[.12,.12],group:'Garden',mat:'plum',make:(m,x,y,c)=>{m.tube(x,y,.075,0,6,'wood',{r2:.09,n:8,top:'earth'});m.ball(x,y,8,.095,'leaf',{rough:.4});for(const [a,b,z] of [[-.04,.05,10],[.05,.03,11],[0,-.03,12],[.03,.08,8.5]])m.ball(x+a,y+b,z,.034,c)}},
 bush:{name:'Bush',half:[.2,.17],group:'Garden',mat:'leaf',make:(m,x,y,c)=>{m.ball(x,y,5,.15,c,{rough:.5});m.ball(x+.1,y+.03,4,.1,c,{rough:.5,seed:9})}},
 tree:{name:'Small tree',half:[.24,.24],group:'Garden',mat:'leaf',make:(m,x,y,c)=>tree(m,x,y,c,.85)},
 fence:{name:'Fence',half:[.27,.03],group:'Garden',mat:'wood',make:(m,x,y,c)=>{for(const a of [-.24,0,.24])m.post(x+a,y,0,8,c,2,2);for(const z of [3,6])m.bar([x-.27,y,z],[x+.27,y,z],c,3,1)}},
 hen:{name:'Hen',half:[.1,.06],group:'Garden',mat:'lime',make:(m,x,y,c)=>{for(const s of [-.02,.02])m.post(x+.005,y+s,0,2.4,'flame',1,1);m.ball(x,y,3.6,.062,c,{squash:.9});m.bar([x-.03,y,4],[x-.08,y,7],c,2,3);m.bar([x+.035,y,4.4],[x+.055,y,7],c,3,3);m.ball(x+.055,y,7.2,.036,c);m.ball(x+.055,y,8.8,.017,'apple');m.ball(x+.092,y,6.8,.014,'flame')}},
 barrow:{name:'Wheelbarrow',half:[.27,.1],group:'Farm',mat:'wood',make:(m,x,y,c)=>{
  px(m,x-.12,y-.08,x+.1,y+.08,4,9,c,{top:'earth',topLay:'rough'});wheel(m,x+.17,y,2.8,.072)
  for(const s of [-.07,.07]){m.bar([x-.27,y+s,7],[x+.17,y+s*.4,3.5],c,1,2);m.post(x-.09,y+s,0,4,c,1,2)}}},
 hay:{name:'Hay bale',half:[.14,.1],group:'Farm',mat:'gold',make:(m,x,y,c)=>{px(m,x-.14,y-.09,x+.14,y+.09,0,8,c,{lay:'straw'});for(const a of [-.06,.06]){m.bar([x+a,y+.095,0],[x+a,y+.095,8],'wood',1,1);m.bar([x+a,y+.095,8.2],[x+a,y-.095,8.2],'wood',1,1)}}},
 sacks:{name:'Sacks',half:[.18,.13],group:'Farm',mat:'earth',make:(m,x,y,c)=>{for(const [a,b,k] of [[-.085,-.03,1],[.08,-.035,.92],[.005,.06,.8]]){const o={n:7,skin:'mat-cloth',tint:true};m.tube(x+a,y+b,.07*k,0,2.5*k,c,{...o,r2:.084*k,light:2,top:null});m.tube(x+a,y+b,.084*k,2.5*k,8*k,c,{...o,r2:.066*k,light:2,top:null});m.tube(x+a,y+b,.066*k,8*k,10.4*k,c,{...o,r2:.022*k,light:3,top:null});m.tube(x+a,y+b,.022*k,10.4*k,12.4*k,c,{...o,r2:.042*k,light:3,topLight:1});}}},
 trough:{name:'Water trough',half:[.17,.08],group:'Farm',mat:'wood',make:(m,x,y,c)=>px(m,x-.17,y-.075,x+.17,y+.075,1,6,c,{lay:'board',top:'sea'})},
 clothes:{name:'Clothesline',half:[.33,.03],group:'Home',mat:'clay',make:(m,x,y,c)=>{
  for(const a of [-.32,.32])m.post(x+a,y,0,17,'wood',2,2);m.bar([x-.32,y,16.4],[x+.32,y,16.4],'lime',4,1)
  for(const [a,b,z,q,l] of [[-.27,-.12,6,c,2],[-.08,.06,8,'lime',3],[.1,.17,9,c,3],[.19,.27,7,'sea',3]])m.face([[x+a,y,z],[x+b,y,z],[x+b,y,16],[x+a,y,16]],q,{two:true,lay:'flat',light:l})}},
 bench:{name:'Bench',half:[.17,.05],group:'Home',mat:'wood',make:(m,x,y,c)=>{px(m,x-.17,y-.045,x+.17,y+.045,4,5.6,c);for(const a of [-.13,.13])px(m,x+a-.02,y-.035,x+a+.02,y+.035,0,4,c)}},
 barrel:{name:'Barrel',half:[.1,.1],group:'Home',mat:'wood',make:(m,x,y,c)=>{m.tube(x,y,.085,0,10,c,{top:c,topLight:4,n:10});for(const z of [2,7])m.tube(x,y,.091,z,z+1.3,'slate',{n:10,top:null,light:1})}},
 crate:{name:'Crate',half:[.1,.1],group:'Home',mat:'wood',make:(m,x,y,c)=>px(m,x-.1,y-.1,x+.1,y+.1,0,8,c,{lay:'board'})},
 firewood:{name:'Firewood',half:[.21,.08],group:'Home',mat:'wood',make:(m,x,y,c)=>{px(m,x-.18,y-.07,x+.18,y+.07,0,9,c,{lay:'log'});for(let j=0;j<3;j++)for(let k=0;k<4;k++)disc(m,x-.135+k*.09,y+.074,1.6+j*3,.036,c,{light:4});for(const a of [-.2,.2])m.post(x+a,y,0,11,'wood',1,2)}},
 well:{name:'Well',half:[.21,.16],group:'Home',mat:'clay',make:(m,x,y,c)=>{m.tube(x,y,.16,0,8,'stone',{lay:'block',n:12,top:'sea',topLight:0});for(const a of [-.15,.15])m.post(x+a,y,6,20,'wood',2,2);m.bar([x-.15,y,15],[x+.15,y,15],'wood',1,2);m.roof({x0:x-.18,x1:x+.18,y0:y-.12,y1:y+.12,z1:20},7,'x',c,{gable:'wood',over:.03})}},
 lamp:{name:'Lamp post',half:[.07,.07],group:'Home',mat:'wood',make:(m,x,y,c)=>{m.post(x,y,0,17,c,1,2);px(m,x-.04,y-.04,x+.04,y+.04,17,22,'glow',{lay:'flat',top:'slate'});m.tube(x,y,.07,22,25,'slate',{r2:0,n:6})}},
 anvil:{name:'Anvil',half:[.15,.06],group:'Trade',mat:'slate',make:(m,x,y,c)=>{px(m,x-.06,y-.06,x+.06,y+.06,0,5,'wood',{lay:'plank'});px(m,x-.05,y-.03,x+.05,y+.03,5,7,c);px(m,x-.09,y-.04,x+.09,y+.04,7,10,c);px(m,x+.09,y-.02,x+.15,y+.02,8,10,c)}},
 forge:{name:'Forge',half:[.17,.13],group:'Trade',mat:'stone',make:(m,x,y,c)=>{px(m,x-.17,y-.13,x+.17,y+.13,0,9,c,{lay:'block'});m.face([[x-.12,y-.02,9.2],[x-.12,y+.1,9.2],[x+.12,y+.1,9.2],[x+.12,y-.02,9.2]],'ember',{tex:(a,b)=>['ember','flame','apple','ink'][Math.floor(hash(a,b,3)*4)]=='ink'?['ink',0]:[['ember','flame','apple'][Math.floor(hash(a,b,9)*3)],0]});px(m,x-.15,y-.13,x+.15,y-.03,9,17,c,{lay:'block'});px(m,x-.08,y-.12,x+.08,y-.04,17,28,c,{lay:'block',top:'ink'})}},
 leanto:{name:'Lean-to',half:[.28,.2],group:'Trade',mat:'thatch',make:(m,x,y,c)=>{const X=.28,Y=.2;for(const a of [-X+.03,X-.03]){m.post(x+a,y+Y-.03,0,14,'wood',1,2);m.post(x+a,y-Y+.03,0,20,'wood',1,2)}
  m.face([[x-X,y+Y,13],[x+X,y+Y,13],[x+X,y-Y,21],[x-X,y-Y,21]],c,{two:true});m.face([[x-X,y+Y,13],[x+X,y+Y,13],[x+X,y+Y,11.4],[x-X,y+Y,11.4]],c,{two:true,lay:'flat',light:1})}},
 stump:{name:'Chopping block',half:[.12,.09],group:'Trade',mat:'wood',make:(m,x,y,c)=>{m.tube(x,y,.085,0,6,c,{n:9,topLight:4,top:c});m.bar([x+.02,y,6],[x-.12,y+.02,15],'wood',3,2);m.face([[x-.02,y,6],[x+.07,y,6.5],[x+.07,y,11],[x-.02,y,10]],'slate',{two:true,lay:'flat',light:4,lift:.05})}},
 oven:{name:'Bread oven',half:[.17,.18],group:'Trade',mat:'lime',make:(m,x,y,c)=>{px(m,x-.16,y-.14,x+.16,y+.14,0,6,'stone',{lay:'block'});m.ball(x,y,9,.17,c);m.tube(x-.05,y-.06,.035,14,21,c,{n:7,top:'ink'});m.face([[x-.06,y+.17,6.2],[x+.06,y+.17,6.2],[x+.06,y+.17,11],[x-.06,y+.17,11]],'ink',{lift:.12,lay:'flat'});m.face([[x-.035,y+.175,6.2],[x+.035,y+.175,6.2],[x+.02,y+.175,8.6],[x-.02,y+.175,8.6]],'ember',{lift:.13,lay:'flat'})}},
 net:{name:'Fishing net',half:[.27,.03],group:'Trade',mat:'earth',make:(m,x,y,c)=>{for(const a of [-.26,.26])m.post(x+a,y,0,17,'wood',1,2);m.bar([x-.27,y,16],[x+.27,y,16],'wood',3,1);m.face([[x-.24,y,3],[x+.24,y,3],[x+.24,y,16],[x-.24,y,16]],c,{two:true,flat:2,tex:(a,b)=>mesh(a,b)==null?null:['earth',1]});for(const a of [-.16,.02,.18])m.ball(x+a,y+.01,3,.028,'clay')}},
 fish:{name:'Drying fish',half:[.23,.07],group:'Trade',mat:'slate',make:(m,x,y,c)=>{for(const a of [-.2,.2]){m.bar([x+a,y-.06,0],[x+a,y,15],'wood',1,2);m.bar([x+a,y+.06,0],[x+a,y,15],'wood',2,2)}m.bar([x-.23,y,14],[x+.23,y,14],'wood',3,1);for(let k=0;k<5;k++){const a=x-.15+k*.075;m.face([[a-.022,y,8],[a,y,5.5],[a+.022,y,8],[a+.022,y,12],[a,y,14],[a-.022,y,12]],c,{two:true,lay:'flat',light:3})}}},
 pot:{name:'Lobster pot',half:[.11,.08],group:'Trade',mat:'earth',make:(m,x,y,c)=>{px(m,x-.11,y-.075,x+.11,y+.075,0,7,c,{skin:'mat-wicker',tex:(a,b)=>b%3==0||a%4==0?0:['ink',0]});}},
 cloth:{name:'Rolls of cloth',half:[.16,.12],group:'Trade',mat:'plum',make:(m,x,y,c)=>{for(const [b,z,q] of [[-.06,2.3,'sea'],[.06,2.3,c],[0,6.4,'gold']]){for(let k=0;k<6;k++){const A=k*Math.PI/3,B=A+Math.PI/3,r=.058;m.face([[x-.16,y+b+Math.cos(A)*r,z+Math.sin(A)*r*PX],[x+.16,y+b+Math.cos(A)*r,z+Math.sin(A)*r*PX],[x+.16,y+b+Math.cos(B)*r,z+Math.sin(B)*r*PX],[x-.16,y+b+Math.cos(B)*r,z+Math.sin(B)*r*PX]],q,{two:true,lay:'flat'})}}}},
 loom:{name:'Loom',half:[.19,.11],group:'Trade',mat:'plum',make:(m,x,y,c)=>{for(const a of [-.18,.18]){m.post(x+a,y-.08,0,18,'wood',2,2);m.post(x+a,y+.1,0,9,'wood',1,2);m.bar([x+a,y-.08,9],[x+a,y+.1,9],'wood',2,1)}m.bar([x-.19,y-.08,18],[x+.19,y-.08,18],'wood',3,2);m.bar([x-.19,y+.1,8],[x+.19,y+.1,8],'wood',3,2);m.face([[x-.15,y+.1,8.5],[x+.15,y+.1,8.5],[x+.15,y-.07,17],[x-.15,y-.07,17]],c,{two:true,lay:'stripe'})}},
 cart:{name:'Hand cart',half:[.38,.14],group:'Farm',mat:'wood',make:(m,x,y,c)=>{px(m,x-.18,y-.1,x+.18,y+.1,6,12,c,{lay:'board',top:'gold',topLay:'straw'});for(const s of [-.125,.125])wheel(m,x,y+s,5,.125);for(const s of [-.06,.06])m.bar([x+.18,y+s,7],[x+.38,y+s,3],c,1,2)}},
 // on a wall: make(m, box, side, f, z, mat); f runs along the wall, z is the height
 door:{name:'Door',group:'Walls',on:'wall',mat:'wood',wide:8,tall:11,low:true,make:(m,b,s,f,z,c)=>{m.panel(b,s,f,0,10,12,'wood',0);m.panel(b,s,f,0,8,11,c,s=='s'||s=='n'?2:1,{over:.01,lay:'plank'});m.panel(b,s,f+.06,5,1,1,'flame',2,{over:.02})}},
 window:{name:'Window',group:'Walls',on:'wall',mat:'wood',wide:7,tall:7,make:(m,b,s,f,z,c)=>m.window(b,s,f,z,{w:5,h:5,trim:c})},
 shutters:{name:'Shuttered window',group:'Walls',on:'wall',mat:'leaf',wide:13,tall:7,make:(m,b,s,f,z,c)=>{const L=(s=='s'||s=='n'?b.x1-b.x0:b.y1-b.y0)*32;m.window(b,s,f,z,{w:5,h:6});for(const d of [-5,5])m.panel(b,s,f+d/L,z-1,3,8,c,2,{over:.03,lay:'board'})}},
 round:{name:'Round window',group:'Walls',on:'wall',mat:'wood',wide:7,tall:7,make:(m,b,s,f,z,c)=>{m.panel(b,s,f,z,5,7,c,1);m.panel(b,s,f,z+1,7,5,c,1);m.panel(b,s,f,z+1,5,5,'glow',0,{over:.01});m.panel(b,s,f,z+1,1,5,c,1,{over:.02});m.panel(b,s,f,z+3,5,1,c,1,{over:.02})}},
 flowerbox:{name:'Flower box',group:'Walls',on:'wall',mat:'apple',wide:9,tall:5,make:(m,b,s,f,z,c)=>{const [p,q]=[out(b,s,f-.12,0),out(b,s,f+.12,.07)];px(m,Math.min(p[0],q[0]),Math.min(p[1],q[1]),Math.max(p[0],q[0]),Math.max(p[1],q[1]),z,z+3,'wood',{top:'leaf'});for(const k of [-.09,-.03,.03,.09]){const [x,y]=out(b,s,f+k,.05);m.ball(x,y,z+4,.032,'leaf');m.ball(x,y,z+5.5,.024,c)}}},
 lantern:{name:'Lantern',group:'Walls',on:'wall',mat:'slate',wide:4,tall:7,make:(m,b,s,f,z,c)=>{const [x,y]=out(b,s,f,.07),w=out(b,s,f,0);m.bar([...w,z+6],[x,y,z+6],c,1,1);px(m,x-.028,y-.028,x+.028,y+.028,z,z+4,'glow',{top:c});m.tube(x,y,.045,z+4,z+6,c,{r2:0,n:6})}},
 sign:{name:'Hanging sign',group:'Walls',on:'wall',mat:'gold',wide:4,tall:9,make:(m,b,s,f,z,c)=>{const a=out(b,s,f,0),p=out(b,s,f,.05),q=out(b,s,f,.23);m.bar([...a,z+8],[...q,z+8],'slate',1,1);m.face([[...p,z],[...q,z],[...q,z+7],[...p,z+7]],'wood',{two:true,lay:'flat',light:1});for(const d of [-1,1])m.face([[...p,z+1],[...q,z+1],[...q,z+6],[...p,z+6]].map(v=>[v[0]+(s=='s'||s=='n'?d*.008:0),v[1]+(s=='s'||s=='n'?0:d*.008),v[2]]),c,{two:true,lay:'flat',light:3})}},
 shoe:{name:'Horseshoe',group:'Walls',on:'wall',mat:'slate',wide:6,tall:6,make:(m,b,s,f,z,c)=>{const L=(s=='s'||s=='n'?b.x1-b.x0:b.y1-b.y0)*32;for(const d of [-2,2])m.panel(b,s,f+d/L,z+1,2,5,c,3);m.panel(b,s,f,z,4,2,c,3)}},
 cartwheel:{name:'Cart wheel',group:'Walls',on:'wall',mat:'wood',wide:9,tall:9,make:(m,b,s,f,z,c)=>{const L=(s=='s'||s=='n'?b.x1-b.x0:b.y1-b.y0)*32;m.panel(b,s,f,z+1,9,7,c,1);m.panel(b,s,f,z,7,9,c,1);m.panel(b,s,f,z+2,7,5,'ink',0,{over:.01});m.panel(b,s,f,z+1,5,7,'ink',0,{over:.01});m.panel(b,s,f,z+1,1,7,c,3,{over:.02});m.panel(b,s,f,z+4,7,1,c,3,{over:.02});m.panel(b,s,f,z+3,3,3,c,2,{over:.03})}},
 tools:{name:'Tool rack',group:'Walls',on:'wall',mat:'slate',wide:14,tall:9,make:(m,b,s,f,z,c)=>{const L=(s=='s'||s=='n'?b.x1-b.x0:b.y1-b.y0)*32;m.panel(b,s,f,z+8,14,1,'wood',3);for(const [d,h] of [[-5,8],[-1,6],[3,7]]){m.panel(b,s,f+d/L,z+8-h,1,h,'wood',1,{over:.01});m.panel(b,s,f+d/L,z+8-h,3,2,c,3,{over:.02})}m.panel(b,s,f+6/L,z+3,2,5,c,2)}},
 // on the roof, at (x, y)
 // free: on the roof, or out in the yard on its own foot. clad: takes a pattern, as a wall does
 chimney:{name:'Chimney',group:'Roof',on:'roof',free:true,clad:true,half:[.09,.09],mat:'stone',r:.12,make:(m,x,y,c,z0,o={})=>{
  const P=o.pat&&patterns[o.pat],q=P?{lay:P.lay,skin:P.skin,tint:c!=P.mat}:{lay:'block'},r=.09,z=chimneyTop(x,y)
  px(m,x-r,y-r,x+r,y+r,z0??(overHouse(x,y)?8:0),z,c,{...q,top:null});px(m,x-r*1.25,y-r*1.25,x+r*1.25,y+r*1.25,z,z+3,c);px(m,x-r*.6,y-r*.6,x+r*.6,y+r*.6,z+3,z+3.2,c,{top:'ink'})}},
 pipe:{name:'Stove pipe',group:'Roof',on:'roof',mat:'slate',r:.07,make:(m,x,y,c,z0=8)=>{const z=Math.round(roofAt(y))+10;m.tube(x,y,.04,z0,z,c,{n:8,top:null});m.tube(x,y,.08,z+1,z+4,c,{r2:0,n:8})}},
 vane:{name:'Weathercock',group:'Roof',on:'roof',mat:'gold',r:.05,make:(m,x,y,c)=>{const z=Math.round(roofAt(y));m.post(x,y,z-3,z+9,'slate',1,1);m.bar([x-.1,y,z+6],[x+.1,y,z+6],'slate',1,1);for(const p of [[[-.05,9],[.05,9],[.09,13],[-.07,12]],[[-.07,10],[-.04,12],[-.13,17]],[[.05,11],[.1,11],[.11,16],[.06,16]],[[.1,14],[.15,13.5],[.1,15]]])m.face(p.map(q=>[x+q[0],y,z+q[1]]),c,{two:true,lay:'flat',light:3})}},
 // low on the slope and lower than the ridge, so that hardly anything of it shows from behind the house
 dormer:{name:'Dormer',group:'Roof',on:'roof',mat:'thatch',r:.16,make:(m,x,y,c)=>{const s=y>MID?1:-1,Y=MID+s*.4,z=roofAt(Y)-1.5,b={x0:x-.15,x1:x+.15,y0:s>0?MID+.17:Y,y1:s>0?Y:MID-.17,z0:z,z1:z+6};px(m,b.x0,b.y0,b.x1,b.y1,z-1,z+6,'wood',{lay:'plank',top:null});m.roof(b,4.5,'y',c,{gable:'wood',over:.04});m.window({...b,z0:z},s>0?'s':'n',.5,z+1,{w:5,h:4})}},
}
Object.assign(things,more.things)
// what bases.mjs builds a design with
export const kit={things,patterns,colour:c=>colourOf[c]}
// the point beside a wall: f along it, d tiles away
function out(b,s,f,d){const x=b.x0+(b.x1-b.x0)*f,y=b.y0+(b.y1-b.y0)*f;return s=='s'?[x,b.y1+d]:s=='n'?[x,b.y0-d]:s=='e'?[b.x1+d,y]:[b.x0-d,y]}

// --- a design ---------------------------------------------------------------------------------------
export const jobs={any:'Any settler',smith:'Smith',fisher:'Fisher',weaver:'Weaver',baker:'Baker',farmer:'Farmer',woodcutter:'Woodcutter',miner:'Miner'}
// a bare building: nothing laid on it yet, only its doors, windows and chimneys
export const blank=(base='house-0')=>blankOf(base)
// the cottage's faces, by id
export const faces=bases['house-0'].faces
export const isHome=base=>bases[base].of.includes('house')
export const LIMIT=80,ownMat=o=>o.pat?patterns[o.pat].mat:things[o.k].mat
const words=(v,n)=>String(v??'').replace(/[\u0000-\u001f\u007f\u200b-\u200f\u2028-\u202e\u2066-\u2069]/g,' ').replace(/\s+/g,' ').trim().slice(0,n)
// where a thing may stand: on the plot and out of the walls, or on its wall, or on the roof
export const settle=(o,base='house-0')=>settleOn(base,o,kit)
// how much room a thing takes up in the yard, turned as it is: [x0, y0, x1, y1]
export function room(o){const [a,b]=things[o.k].half,t=(o.t||0)*Math.PI/4,c=Math.abs(Math.cos(t)),s=Math.abs(Math.sin(t)),x=c*a+s*b,y=s*a+c*b;return [o.x-x,o.y-y,o.x+x,o.y+y]}
// the step before every door on the ground: nothing stands there
export const steps=d=>d.things.filter(o=>things[o.k].on=='wall'&&things[o.k].low&&/door|gate/.test(o.k)).map(o=>{const {b,side}=bases[d.base].walls[o.side],w=things[o.k].wide/64,X=side=='s'||side=='n',c=X?b.x0+(b.x1-b.x0)*o.f:b.y0+(b.y1-b.y0)*o.f;return side=='s'?[c-w,b.y1,c+w,b.y1+.22]:side=='n'?[c-w,b.y0-.22,c+w,b.y0]:side=='e'?[b.x1,c-w,b.x1+.22,c+w]:[b.x0-.22,c-w,b.x0,c+w]})
export const meet=(a,b,e=.01)=>a[0]<b[2]-e&&b[0]<a[2]-e&&a[1]<b[3]-e&&b[1]<a[3]-e
export const standing=d=>d.things.filter(o=>!things[o.k].flat&&(!things[o.k].on||things[o.k].free&&!bases[d.base].blocks.some(({box:b})=>o.x>b.x0&&o.x<b.x1&&o.y>b.y0&&o.y<b.y1)))
// a home is one of three of a kind, for settlers, townsfolk and merchants: their ids, or null for any other building
const three=Object.fromEntries(Object.keys(bases).filter(isHome).map(id=>[id,[0,1,2].map(t=>id.replace(/\d/,t))]))
export const family=base=>three[base]||null
// faces and things as they came in, for a building of that kind; throws what is wrong with them
function part(base,d){
 const out={faces:{},things:[]}
 for(const [k,F] of Object.entries(bases[base].faces)){
  const q=d.faces?.[k];if(!q)continue
  const f={}
  if(q.pat!=null){if(!Object.hasOwn(patterns,q.pat))throw Error('Unknown pattern');f.pat=q.pat;if(q.mat!=null&&q.mat!=patterns[q.pat].mat){if(!mats.includes(q.mat))throw Error('Unknown paint');f.mat=q.mat}}
  if(q.paint!=null){const p=String(q.paint).slice(0,F.w*F.h).replace(/[. ]+$/,'');for(const c of p)if(c!='.'&&!colourOf[c])throw Error('Unknown colour');if(p)f.paint=p}
  if(f.pat||f.paint)out.faces[k]=f
 }
 if(!Array.isArray(d.things)||d.things.length>LIMIT)throw Error('There is room for '+LIMIT+' things')
 out.things=d.things.map(o=>settle(o,base));return out
}
// whatever came in, as a proper design; throws what is wrong with it. The server keeps nothing else.
export function clean(d){
 if(!d||typeof d!='object'||!Object.hasOwn(bases,String(d.base)))throw Error('Not a house design')
 const all=family(d.base)||[d.base],made=all.filter(b=>b==d.base||d.also&&typeof d.also=='object'&&Object.hasOwn(d.also,b)&&d.also[b]),of=b=>part(b,b==d.base?d:d.also[b])
 const out={base:made[0],name:words(d.name,40),by:words(d.by,24),job:isHome(d.base)&&Object.hasOwn(jobs,d.job)?d.job:'any',...of(made[0])}
 if(made.length>1)out.also=Object.fromEntries(made.slice(1).map(b=>[b,of(b)]))
 return out
}
// the design on a model of pixel.mjs (or stage.mjs). blue: faces nobody has dressed yet are blue in the pixel
// picture too (Stage does that by itself)
export const build=(d,o)=>raise(d,kit,o)
export const smokeOf=smokeOn
// one thing by itself, for the menu's pictures: on a piece of wall no larger than it needs, or by itself
export const alone=(k,mat)=>m=>{
 const T=things[k],c=mat||T.mat
 if(T.on=='wall'){const w=(T.wide+7)/64,b={x0:1-w,y0:.95,x1:1+w,y1:1.1,z0:0,z1:T.tall+(T.low?3:6)};m.box(b.x0,b.y0,b.x1,b.y1,0,b.z1,'lime',{lay:'flat'});T.make(m,b,'s',.5,T.low?0:3,c)}
 else if(T.on=='roof')raise({base:'house-0',faces:{},things:[settle({k,x:k=='horns'?1.54:1,y:T.lies?1.2:MID,...(mat?{mat}:{})})]},kit,{only:'things'})(m)
 else T.make(m,1,1,c)
}
