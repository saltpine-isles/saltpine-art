// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0 · Copyright 2026 Mechanacor3 (https://github.com/saltpine-isles)
// The island seen from the side: ground, coast, woods, mountains, buildings, ships and people, in every style but the two
// charts. It enters itself in view.mjs, which keeps the camera, the marks and the labels.
// Pictures from art.mjs replace what is drawn here by hand when they exist.
import {at as at_,homeNo,originOf,gradeAt,driven,grove as groveAt,treeAt,W,H,N,xy,near,side,buildings,size,derive,GROW} from '../../../js/world/rules.mjs'
import {art,byId,modelled,wantStyle,coming,quality,figure,rehearse,summit,mill,awaited,sharper,little} from './art.mjs'
import {SAILS} from '../models/bases.mjs'
import {modelOf as modelIn,sideOf as sideIn,turnOf,moreOf,peopleOf,armsOf,landings} from '../../../js/world/town.mjs'
import {sprite as pixel,treeSize,headings,own as crafted,coming as making,wearing} from './pixelset.mjs'
import * as M from './motion.mjs'
import * as T from './terrain.mjs'
import {paved,pixelPaved,onSkins} from './paving.mjs'
import {spin,unspin,spinDir} from '../../../js/world/turn.mjs'
import {person,cart,shadow,clouds,vignette} from './passers.mjs'
const plain2d={person,cart}
import {side as board,life,U,stats,floor,looks_,depth_,prepare,herds,raised} from '../../../js/board/view.mjs'
let prep_=null // what view.mjs worked out about the world being drawn
let c
// the world being drawn, for things that depend on where they stand (which trees grow there);
// reference renders pin a grove instead
let S=null,pinned=null
const grove=i=>pinned??(S&&S.isle[i]>=0?groveAt(S,i):0)
const noise=i=>Math.abs(Math.sin(i*23.762)*762.898)%1
// the real tile's number counted from home, for noise: the same from every side and on every board
const own_=i=>i>=0&&i<N&&Number.isInteger(i)?homeNo(S?.from?S.from[i]:i):i
function p(fill,...a){c.beginPath();for(let i=0;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);c.closePath();c.fillStyle=fill;c.fill()}
function pp(fill,pts){c.beginPath();for(const [x,y] of pts)c.lineTo(x,y);c.closePath();c.fillStyle=fill;c.fill()}
function oval(f,x,y,w,h){c.fillStyle=f;c.beginPath();c.ellipse(x,y,Math.abs(w),Math.abs(h),0,0,7);c.fill()}
function line(f,w,...a){c.strokeStyle=f;c.lineWidth=w;c.beginPath();for(let i=0;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);c.stroke()}
function at(x,y,z,fn){c.save();c.translate(x,y);c.scale(z,z);fn();c.restore()}
function tile(f,y=0,r=U){p(f,-r,y,0,y-r/2,r,y,0,y+r/2)}
function shade(hex,f){const n=parseInt(hex.slice(1,7),16),k=v=>Math.max(0,Math.min(255,Math.round(v*f)));return 'rgb('+k(n>>16)+','+k(n>>8&255)+','+k(n&255)+')'}
const P=(a,b)=>[(a-b)*U,(a+b)*U/2]
const up=([x,y],d)=>[x,y-d]
const lerp=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]

// The simple style's sprites (pixelset.mjs) know their own scale and foot: they are set down as they are.
const simple_=()=>quality.style=='simple',model_=()=>quality.style=='model'
// painted here in the browser from its model: everything in the Modelled style, and ornaments in the Painted one, for which nobody painted pictures
const crafted_=n=>model_()||quality.style=='painted'&&!!buildings[n]?.deco
// a picture of a 3D model (art.mjs): already as large on its plot as its maker drew it, with a soft edge of its own
const solid_=id=>/^(design|model)-/.test(id||'')
function pix(a,alpha=1){
 const k=a.k,X=-a.ax*k,Y=-a.ay*k;if(alpha!=1){c.save();c.globalAlpha*=alpha}
 const sharp=!c.imageSmoothingEnabled;if(a.hand)c.imageSmoothingEnabled=true // a painting is not pixels
 c.drawImage(a.img,X,Y,a.w*k,a.h*k);if(a.hand&&sharp)c.imageSmoothingEnabled=false
 if(alpha!=1)c.restore()
 return (fx,fy)=>[X+fx*a.w*k,Y+fy*a.h*k]
}
const crisp=on=>{c.imageSmoothingEnabled=!on;c.imageSmoothingQuality='high'}
// a sprite fitted to a footprint: bottom of the trimmed art on the diamond's bottom tip.
// With snap, a building's painted ground diamond is warped onto the footprint (see snapOf).
// Returns place(fx,fy): where a point given as fractions of the sprite lands, before mirroring.
function sprite(id,w,h,flip,{alpha=1,snap=false,view=0,tall=1,stone=null}={}){
 const a=art[id]?.views?.[view]||art[id];if(!a)return false
 if(a.px)return pix(a.sizes?a.sizes[w+'x'+h]||art.rock.sizes[w+'x'+h]:a.frames?a.at(0):a,alpha)
 const meta=byId[id]||{},dw=(w+h)*U*(meta.fit||1),dh=dw*a.h/a.w,bottom=(w+h)*U/4-(meta.lift||0)*U/2
 c.save();c.globalAlpha*=alpha;if(flip)c.scale(-1,1)
 const m=snap&&snapOf(a,flip?h:w,flip?w:h,(meta.lift||0)*U/2)
 if(m){
 // above the side corners the art keeps its shape; the ground band below them is squashed or stretched
 const {ax,ex,b,f,d,vc}=m
 c.save();c.transform(ax,b,0,ax,ex,f-ax*vc);c.drawImage(a.img,0,0,a.w,vc+1,0,0,a.w,vc+1);c.restore()
 c.save();c.transform(ax,b,0,d,ex,f-d*vc);c.drawImage(a.img,0,vc,a.w,a.h-vc,0,vc,a.w,a.h-vc);c.restore()
 }else c.drawImage(stone?stoneFace(a,stone):a.img,-dw/2,bottom-dh*tall,dw,dh*tall)
 c.restore()
 return (fx,fy)=>{
 if(!m)return [(fx-.5)*dw,bottom-dh+fy*dh]
 const u=fx*a.w,v=fy*a.h
 return [m.ax*u+m.ex,m.b*u+m.f+(v<=m.vc?m.ax:m.d)*(v-m.vc)]
 }
}
// Back-to-front order for objects with tile footprints b=[x0,y0,x1,y1] (x1, y1 exclusive).
// Sorting by the front corner alone fails for long footprints: a three-tile ridge's front corner
// can come before a house that stands behind it. Of two footprints that do not overlap, the one
// wholly at lower x, or wholly at lower y, is behind. Only pairs that can overlap on screen are
// compared; a depth-first pass then emits each object after everything behind it, keeping the
// corner order where nothing says otherwise.
function depthOrder(objs){
 objs.sort((a,b)=>a.d-b.d||a.y-b.y)
 const n=objs.length,behind=objs.map(()=>[])
 // screen columns (x − y) and rows (x + y) each footprint spans; sprites rise up to TALL rows above it
 const TALL=8,rise=objs.map(o=>o.tall||TALL),col=objs.map(({b},k)=>[b[0]-b[3],b[2]-b[1],k]).sort((p,q)=>p[0]-q[0])
 for(let i=0;i<n;i++){
 const [lo,hi,a]=col[i],A=objs[a].b
 for(let j=i+1;j<n&&col[j][0]<hi;j++){
 const b=col[j][2],B=objs[b].b
 if(A[0]+A[1]-rise[a]>=B[2]+B[3]||B[0]+B[1]-rise[b]>=A[2]+A[3])continue
 if(A[2]<=B[0]||A[3]<=B[1])behind[b].push(a)
 else if(B[2]<=A[0]||B[3]<=A[1])behind[a].push(b)
 }
 }
 const out=[],state=new Uint8Array(n)
 const visit=k=>{if(state[k])return;state[k]=1;for(const j of behind[k])visit(j);out.push(objs[k])}
 for(let k=0;k<n;k++)visit(k)
 return out
}
// draw fn, then wash what it drew in a colour: it is drawn again on a scratch canvas, coloured
// there with source-atop so only its own pixels change, and laid over the first drawing
let scratch=null
function tint(fn,color,span){
 fn()
 const main=c,m=main.getTransform(),cv=main.canvas
 scratch??=document.createElement('canvas')
 if(scratch.width!=cv.width||scratch.height!=cv.height){scratch.width=cv.width;scratch.height=cv.height}
 // device-pixel box around the building: a span either side, three spans above its base
 const pts=[[-span,-span*3],[span,-span*3],[-span,span],[span,span]].map(([x,y])=>[m.a*x+m.c*y+m.e,m.b*x+m.d*y+m.f])
 const x0=Math.max(0,Math.floor(Math.min(...pts.map(p=>p[0])))),y0=Math.max(0,Math.floor(Math.min(...pts.map(p=>p[1]))))
 const x1=Math.min(cv.width,Math.ceil(Math.max(...pts.map(p=>p[0])))),y1=Math.min(cv.height,Math.ceil(Math.max(...pts.map(p=>p[1]))))
 if(x1<=x0||y1<=y0)return
 const g=scratch.getContext('2d')
 g.setTransform(1,0,0,1,0,0);g.clearRect(x0,y0,x1-x0,y1-y0);g.setTransform(m)
 c=g;try{fn()}finally{c=main}
 g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-atop';g.fillStyle=color;g.fillRect(x0,y0,x1-x0,y1-y0);g.globalCompositeOperation='source-over'
 main.save();main.setTransform(1,0,0,1,0,0);main.drawImage(scratch,x0,y0,x1-x0,y1-y0,x0,y0,x1-x0,y1-y0);main.restore()
}
// The map taking a sprite's painted ground diamond (corners found by the art loader) onto a w×h
// footprint centred on the origin: x = ax·u + ex, y = b·u + f + k·(v − vc), where k is ax above
// the higher side corner (vc) and d below it. Verticals stay vertical. Cached per image and size.
const snaps=new WeakMap()
function snapOf(a,w,h,lift){
 if(!a.base)return null
 const key=w+'x'+h+'^'+lift,memo=snaps.get(a)||{};snaps.set(a,memo)
 if(key in memo)return memo[key]
 const {L,B,R}=a.base,t=[[-(w+h)*U/2,(h-w)*U/4-lift],[(w-h)*U/2,(w+h)*U/4-lift],[(w+h)*U/2,(w-h)*U/4-lift]]
 const ax=(t[2][0]-t[0][0])/(R[0]-L[0]),ex=t[0][0]-ax*L[0],vc=Math.min(L[1],R[1])
 // three corners give three equations in b, f and d
 const rows=[L,B,R].map(([u,v],k)=>v>vc?[u,1,v-vc,t[k][1]]:[u,1,0,t[k][1]-ax*(v-vc)])
 const det=(m)=>m[0][0]*(m[1][1]*m[2][2]-m[1][2]*m[2][1])-m[0][1]*(m[1][0]*m[2][2]-m[1][2]*m[2][0])+m[0][2]*(m[1][0]*m[2][1]-m[1][1]*m[2][0])
 const A=rows.map(r=>r.slice(0,3)),D=det(A),col=k=>det(A.map((r,j)=>r.map((x,i)=>i==k?rows[j][3]:x)))
 let m=null
 if(Math.abs(D)>1e-9){
 const b=col(0)/D,f=col(1)/D,d=col(2)/D
 // a gentle correction only; anything wilder means the corners were misread
 if(d/ax>.6&&d/ax<1.5&&Math.abs(b/ax)<.25)m={ax,ex,b,f,d,vc}
 }
 return memo[key]=m
}

// --- procedural placeholders ---------------------------------------------------
function prism(w,h,ht,wall,roof,{pitch=ht*.7,inset=.78,flat=false}={}){
 const A=w/2*inset,B=h/2*inset,N0=P(-A,-B),E=P(A,-B),S=P(A,B),Wv=P(-A,B)
 oval('#1d352c40',0,0,(A+B)*U*1.05,(A+B)*U*.5)
 pp(shade(wall,.72),[Wv,S,up(S,ht),up(Wv,ht)])
 pp(wall,[S,E,up(E,ht),up(S,ht)])
 if(flat){pp(roof,[up(N0,ht),up(E,ht),up(S,ht),up(Wv,ht)]);return {Wv,S,E,ht}}
 if(w>=h){
 const R1=up(P(-A,0),ht+pitch),R2=up(P(A,0),ht+pitch)
 pp(shade(roof,.8),[up(N0,ht),up(E,ht),R2,R1])
 pp(shade(wall,.9),[up(S,ht),up(E,ht),R2])
 pp(roof,[up(Wv,ht),up(S,ht),R2,R1])
 line(shade(roof,1.25),1.5,...R1,...R2)
 }else{
 const R1=up(P(0,-B),ht+pitch),R2=up(P(0,B),ht+pitch)
 pp(shade(roof,.75),[up(N0,ht),up(Wv,ht),R2,R1])
 pp(roof,[up(E,ht),up(S,ht),R2,R1])
 pp(shade(wall,.8),[up(Wv,ht),up(S,ht),R2])
 line(shade(roof,1.25),1.5,...R1,...R2)
 }
 return {Wv,S,E,ht}
}
// a window or door on the left (Wv→S) or right (S→E) wall
function opening(f,side,u0,u1,v0,v1,color){
 const [a,b]=side?[f.S,f.E]:[f.Wv,f.S]
 pp(color,[up(lerp(a,b,u0),v0),up(lerp(a,b,u1),v0),up(lerp(a,b,u1),v1),up(lerp(a,b,u0),v1)])
}
function windows(f,n=2,color='#ffd98a'){
 for(let k=0;k<n;k++){opening(f,0,.18+k*.4,.3+k*.4,f.ht*.35,f.ht*.65,color);opening(f,1,.2+k*.4,.32+k*.4,f.ht*.35,f.ht*.65,color)}
}
function smoke(x,y,t,k=1){for(let j=0;j<3;j++){const h=(t*6+j*6)%18;oval('#f3ede0'+(j?'60':'80'),x+h*.4*k,y-h,2+h*.12,2+h*.12)}}
function flag(x,y,color,t){line('#56331c',2,x,y,x,y-26);M.pennant(c,x,y-26,17,9,color||'#ffd75e',t,x*.1)}
function crates(x,y){for(const [u,v] of [[0,0],[7,3],[3,-4]]){p('#a8743f',x+u-4,y+v,x+u,y+v-2,x+u+4,y+v,x+u,y+v+2);p('#8a5a30',x+u-4,y+v,x+u,y+v+2,x+u,y+v+7,x+u-4,y+v+5);p('#c38a4d',x+u,y+v+2,x+u+4,y+v,x+u+4,y+v+5,x+u,y+v+7)}}
const looks={
 hall:(o,t,col)=>{const f=prism(3,3,30,'#efe4c8','#4d5d6c');windows(f,2);opening(f,0,.42,.58,0,14,'#5a3a24');flag(0,-30-26,col,t);crates(30,22)},
 outpost:(o,t,col)=>{
 for(let k=0;k<14;k++){const a=k/14*Math.PI*2,x=Math.cos(a)*54,y=Math.sin(a)*27;line('#6d4a2c',4,x,y,x,y-12)}
 const f=prism(1.3,1.3,16,'#9b7048','#5a4636');opening(f,0,.4,.6,0,9,'#3a2618');flag(14,-26,col,t);crates(-22,8)},
 warehouse:(o,t,col)=>{const f=prism(2,2,22,'#6b4a32','#3c3b3a');opening(f,0,.3,.7,0,15,'#2c1d12');opening(f,1,.35,.6,0,12,'#2c1d12');crates(26,16);flag(-30,-16,col,t)},
 house:(o,t)=>{
 const tier=o.tier||0,[wall,roof,ht]=[['#b98a5a','#8d7540',13],['#f1e6cf','#b5502f',18],['#e3d8c2','#4f5e70',27]][tier]
 const f=prism(2,2,ht,wall,roof,{pitch:tier==2?10:ht*.8,inset:tier==0?.62:.74})
 windows(f,tier?2:1,o.pop?'#ffd98a':'#5d5040');opening(f,0,.44,.56,0,Math.min(10,ht*.6),'#4a2e1d')
 if(tier==0){oval('#6c8c3a',30,10,8,4);oval('#7a5a32',-30,12,6,3)}
 if(tier==2){p('#7d9a5a',30,6,40,1,48,6,40,11);oval('#4e7a3e',40,0,5,6)}
 if(o.pop)smoke(8,-ht-22,t,.6)},
 market:()=>{
 for(const [x,y,cl] of [[-34,0,'#d49a3a'],[0,-12,'#3a9a96'],[30,6,'#ece2c6']]){line('#6b4a2c',2,x-12,y+4,x-12,y-12);line('#6b4a2c',2,x+12,y+4,x+12,y-12);p(cl,x-16,y-10,x,y-20,x+16,y-10,x,y);p(shade(cl,.8),x-16,y-10,x,y,x,y+3,x-16,y-7);oval('#9e6a3e',x,y+2,8,3);oval('#e7b04a',x-3,y,2,1.5);oval('#7ab55a',x+3,y+1,2,1.5)}
 oval('#8a8d88',0,18,9,4.5);oval('#3d6f8a',0,17,6,3)},
 chapel:(o,t)=>{const f=prism(2,2,20,'#f4efe2','#4f5e70');opening(f,0,.4,.6,0,12,'#6a4a2a');opening(f,1,.3,.42,8,16,'#8ab4d4');opening(f,1,.6,.72,8,16,'#8ab4d4')
 at(-20,-10,1,()=>{const g=prism(.6,.6,46,'#f4efe2','#4f5e70',{pitch:16});opening(g,1,.3,.7,34,42,'#2f2a24')})},
 tavern:(o,t)=>{const f=prism(2,2,20,'#d9b98a','#7a3b2a');windows(f,2,'#ffc860');opening(f,0,.42,.58,0,12,'#4a2e1d');line('#4a2e1d',2,30,-6,40,-11);p('#c79a3a',36,-10,44,-14,44,-6,36,-2);smoke(-6,-44,t,.6);oval('#7a5432',-30,22,6,3)},
 logger:(o,t,col,i)=>camp(i,t),
 fishery:(o,t)=>{const f=prism(1,.9,13,'#a07a52','#5c4a3a');opening(f,0,.4,.62,0,8,'#3a2618')
 line('#7a5634',5,20,4,52,20);for(let k=0;k<3;k++)line('#5a3e24',2,24+k*10,6+k*5,24+k*10,16+k*5)
 for(let k=0;k<4;k++){line('#6d5034',1.5,-40+k*6,-2+k*3,-40+k*6,-16+k*3);oval('#b7c7c9',-40+k*6,-10+k*3,1.6,4)}
 p('#7a3f24',-18,14,-6,10,4,16,-8,20)},
 quarry:(o,t,col,i)=>{ridge(i,null,.75);stone(14,8,.5);stone(-14,10,.4);line('#6b4a2c',2,-4,6,-4,-26,10,-30)},
 mine:(o,t,col,i)=>{ridge(i,null,.85,true);p('#2a2420',-8,6,-8,-8,0,-14,8,-8,8,6);line('#6b4a2c',3,-9,7,-9,-9,0,-15,9,-9,9,7);line('#55504a',1.5,2,8,22,18);p('#7a4a34',18,14,26,10,30,14,22,18)},
 apiary:(o,t,col,i)=>{
 for(const [x,y] of [[-15,1],[1,8],[15,-1],[-1,-8]]){oval('#1d352c44',x+2,y+3,8,4);line('#6b4a2c',2,x-6,y+2,x-6,y-3);line('#6b4a2c',2,x+6,y+2,x+6,y-3);p('#8a6238',x-8,y-3,x,y-7,x+8,y-3,x,y+1)
 for(let k=0;k<4;k++)oval(k%2?'#c8963e':'#dcae55',x,y-5-k*3,6.4-k*1.25,3-k*.45);oval('#3a2412',x,y-5,1.7,1.4)}
 for(let k=0;k<6;k++){const a=t*(1.3+k*.17)+k*2+i;oval('#2a2010',Math.cos(a)*(9+k*3),-15+Math.sin(a*1.7)*8,.9,.7)}},
 farm:(o,t)=>{const f=prism(1.4,1.2,15,'#a8563a','#5e4a3a');opening(f,0,.35,.65,0,10,'#3a2618');oval('#d9b65a',30,8,9,6);oval('#e8c86a',30,5,6,4)},
 mill:(o,t)=>{const f=prism(1.2,1.2,36,'#d8cdb8','#6b5340',{pitch:12});opening(f,0,.4,.6,0,10,'#4a2e1d')
 if(!art['mill-sails'])at(-2,-40,1,()=>{for(let k=0;k<4;k++){const a=t*1.4+k*Math.PI/2;line('#5a4030',2.5,0,0,Math.cos(a)*30,Math.sin(a)*30*.9);const q=[Math.cos(a)*12,Math.sin(a)*11],r=[Math.cos(a)*30,Math.sin(a)*27],n=[-Math.sin(a)*6,Math.cos(a)*5.5];pp('#f3ead6d0',[q,r,[r[0]+n[0],r[1]+n[1]],[q[0]+n[0],q[1]+n[1]]])}oval('#5a4030',0,0,3,3)})},
 bakery:(o,t)=>{const f=prism(2,1.6,17,'#b86a4a','#6b4a3a');windows(f,1);oval('#c98a5a',32,8,12,9);oval('#3a2014',34,10,4,3);line('#7a4a3a',5,-14,-30,-14,-44);smoke(-14,-46,t)},
 weaver:(o,t)=>{const f=prism(2,1.6,17,'#e9dcc0','#5f7f8f');windows(f,2,'#a4c8de');opening(f,0,.44,.56,0,10,'#4a2e1d');line('#6b4a2c',1,-44,-4,-24,6);for(const [k,cl] of [[0,'#3d6fb0'],[1,'#c0503a'],[2,'#e8d46a']])p(cl,-42+k*7,-2+k*3.5,-36+k*7,1+k*3.5,-36+k*7,10+k*3.5,-42+k*7,7+k*3.5)},
 refinery:(o,t)=>{const f=prism(2,1.6,18,'#c9c0ae','#6b5a4a');windows(f,1);line('#8a7a6a',7,26,-14,26,-50);smoke(26,-52,t);oval('#b87333',-30,14,8,4);oval('#d6894a',-30,12,6,2.5)},
 smelter:(o,t)=>{const f=prism(1.8,1.6,20,'#6f6a64','#3e3a36');oval('#ff9a3a'+(Math.sin(t*5)>0?'ff':'cc'),-12,-2,6,4);line('#57524c',8,16,-20,16,-52);smoke(16,-54,t);p('#2c2a28',26,16,36,12,44,16,34,20)},
 toolsmith:(o,t)=>{const f=prism(2,1.6,16,'#8a6a4a','#4a3a30');oval('#ff8a2a'+(Math.sin(t*6)>0?'ff':'aa'),-14,0,5,3.5);p('#3a3a3c',22,10,32,10,34,6,20,6);smoke(-10,-40,t,.7)},
 artisan:(o,t)=>{const f=prism(2,1.6,19,'#f0dcd2','#6b4f8a');windows(f,2,'#ffe2a8');for(let k=0;k<4;k++)p(k%2?'#f4e6c8':'#b0405a',-36+k*8,-14+k*4,-28+k*8,-10+k*4,-30+k*8,-4+k*4,-38+k*8,-8+k*4)},
 shipyard:(o,t)=>{line('#7a5634',4,-50,-10,40,30);line('#7a5634',4,-30,-20,60,20)
 for(let k=0;k<6;k++){const x=-36+k*14,y=-12+k*7;line('#9b7048',3,x,y,x-6,y-16);line('#9b7048',3,x,y,x+10,y-12)}
 line('#5a3e24',3,-40,-30,50,15);const f=prism(.8,.8,16,'#9b7048','#5c4a3a');void f;crates(-40,10)},
 light:(o,t)=>{
 if(o.lit){prism(.5,.5,46,'#e8e2d2','#b8432f',{pitch:9});oval('#ffbf42aa',0,-52,14+Math.sin(t*2)*2,12);oval('#fff7aa',0,-52,5,6);return}
 prism(.5,.5,10+24*Math.min(1,raised(o)),'#c9c2b0','#c9c2b0',{flat:true});line('#8a6a44',2,-15,5,-15,-34,15,-18)},
 beacon:(o,t)=>{
 if(o.lit){const f=prism(.9,.9,74,'#e8e2d2','#8a3b28',{pitch:14});void f;oval('#ffbf42aa',0,-84,24+Math.sin(t*2)*3,20);oval('#fff7aa',0,-84,9,10);return}
 const done=raised(o)
 prism(.9,.9,20+40*Math.min(1,done),'#c9c2b0','#c9c2b0',{flat:true});line('#8a6a44',2,-30,10,-30,-60,30,-30);for(let k=0;k<4;k++)line('#a07a52',1.5,-36,-k*16,36,-k*16+10);stone(30,14,.5)}
}
const lookOf=n=>buildings[n].crop||n=='pigfarm'?'farm':{knitter:'weaver',dairy:'bakery',cabinet:'toolsmith',cartwright:'toolsmith',bookkeeper:'weaver',taxkeeper:'weaver',gamehall:'tavern',glassworks:'smelter',distillery:'refinery',stonehouse:'house',pearler:'fishery'}[n]||n
// buildings still waiting for their own art borrow a relative's
const standIn={sheepfarm:'grainfarm-b',goatfarm:'canefarm-b',knitter:'weaver',dairy:'warehouse-c',cabinet:'toolsmith',cartwright:'cabinet',bookkeeper:'artisan',taxkeeper:'warehouse-2',gamehall:'tavern',ranch:'sheepfarm',pigfarm:'grainfarm-b',pearler:'fishery',orchard:'cottonfarm',glassworks:'smelter',distillery:'refinery'}
const painted=n=>!art[n]&&art[standIn[n]]?standIn[n]:n
function lodge(i,s){
 if(pinned!=null)return 'logger-'+['pine','oak','birch','palm'][pinned]
 if(!s||s.isle[i]<0)return 'logger-pine'
 if(treeAt(s,i)==='palm'&&(model_()||art['logger-palm']))return 'logger-palm'
 return 'logger-'+['pine','oak','birch'][groveAt(s,i)]
}
const baseOf=(o,i,s=S)=>o.n=='fishery'&&art['fishery-pier']?'fishery-pier':o.n=='house'?'house-'+(o.tier||0):o.n=='stonehouse'?(art['house-0-b']?'house-0-b':'house-0'):o.n=='warehouse'&&o.lv>1&&art['warehouse-'+o.lv]?'warehouse-'+o.lv:o.n=='logger'?lodge(i,s):(o.n=='beacon'||o.n=='light')&&o.lit?o.n+'-lit':buildings[o.n].joins?modelIn(s,i,o):painted(o.n)

// the same in the modelled style, where every building has its model, and the side of it to draw
const modelOf=(o,i,s=S)=>o.n=='logger'&&(pinned!=null||!s)?lodge(i,s):modelIn(s,i,o)
const sideOf=(o,i,s=S)=>sideIn(s,i,o)

// --- dressing: which painted variant each building on the board wears ------------------
// Every building carries its own turn at the variants (v), its people's trade and its workshop look, set when it
// was built or by a person (rules.mjs, settleIn), so a house keeps its face whatever is built around it.
// homes: the houses that work somewhere → {trade, at: the workplace}
// what the building at a wears when no design is put on it, for the workshop to start from (models.mjs names it so)
const likeOf=(s,a)=>{const o=s.b[a];return [styleOf(s,s.isles[s.isle[a]]?.owner)||'common',modelOf(o,a,s),turnOf(s,a),o.trade||''].join('/')}
const letters='abcdefg',dress=new Map(),made=new Map()
// the workshop house the building at a wears, if any: {id, name, by}
const designOf=a=>made.get(a)
// Companies build in the style of their people (rules.mjs, cultures): the sprites in
// art/culture/<style>/ stand in for the common ones where they are painted.
// people and carts of the walk on the modelled board, a little larger than life, or nobody would see them
const SIDES={downright:0,downleft:1,upleft:2,upright:3},TALLER=1.35
function folk3(what,w,head,stride){
 const k=SIDES[head],pose=stride<0?-1:Math.floor(stride*8)%8,real=S.src||S,people=peopleOf(S,S.isles[real.isle[what=='cart'?w.path[0]:w.home]]?.owner)
 const man=figure({people,calling:what=='cart'?'settler':w.kind,seed:w.seed,trade:w.trade},pose,k);if(!man)return man===null // on its way
 const load=what=='cart'?figure({cart:w.dir>0},-1,k):null;if(load===null&&what=='cart')return true
 c.save();c.scale(TALLER,TALLER)
 if(what=='cart'){
  const [sx,sy]=[[1,1],[-1,1],[-1,-1],[1,-1]][k],push=()=>{c.save();c.translate(-sx*6.5,-sy*3.2);shadow(c,3.4,1.5);pix(man);c.restore()},roll=()=>{if(load){shadow(c,6,2.6);pix(load)}}
  if(sy>0){push();roll()}else{roll();push()}
 }else{shadow(c,3.4,1.5);pix(man)}
 c.restore();return true
}
// may the person of a house come out: is the house in sight, and has every picture of them been taken?
const dressed_=seen=>w=>!seen(w.home)?null:rehearse({people:peopleOf(S,S.isles[(S.src||S).isle[w.home]]?.owner),calling:w.kind,seed:w.seed,trade:w.trade})
const styleOf=(s,c)=>{const st=peopleOf(s,c);if(st)wantStyle(st);return st}
// A house of timber and one of stone wear different families: b is the fieldstone one, g a second.
// (Merchants' houses are all of stone, so every family will do.)
const stony=new Set(['b','g'])
const suits=(o,k)=>o.n!='house'||o.tier==2||stony.has(letters[k])==(o.lv>1)
let dressed=null,dressN=''
// Everything here is read off the building itself (rules.mjs, settleIn): a building in its place keeps its face.
// '' is a building whose picture is still on its way: its plot stays bare for that moment, rather than
// showing one house and then another.
function dressUp(S_){
 const s=S_.src||S_,q=S_.q||0,n=[Object.keys(art).length,crafted.n,coming.n,quality.style,simple_()?0:q].join();if(dressed===s&&dressN==n)return
 const before=new Map(dress);dressed=s;dressN=n;dress.clear();made.clear()
 for(const [a_,o] of Object.entries(s.b)){
  const a=+a_,st=styleOf(s,s.isles[s.isle[a]]?.owner),base=baseOf(o,a,s)
  const key=wearing(o),h=o.look&&st!='reed'&&(crafted.by.get(key)||crafted.sizes.get(key))
  if(h){made.set(a,h);if(art[h.pic]){dress.set(a,h.pic);continue}if(making.has(key)||!crafted.by.has(key)){const old=before.get(a);dress.set(a,old?.startsWith('design-'+h.id+'-')&&art[old]?old:'');continue}} // its people rose: the size it was, until the new one is painted
  if(crafted_(o.n)){ // what stood there stays until the new picture is painted
   const k=(sideOf(o,a,s)+q)%4,id=modelled(modelOf(o,a,s),st,turnOf(s,a),o.trade||null,k,false,moreOf(s,a)),old=before.get(a)
   dress.set(a,art[id]?.views[k]?id:solid_(old)&&art[old]?.views?.[k]?old:'');continue
  }
  if(st){const own=[o.lv>1&&o.n=='house'&&st+'/'+base+'-g',st+'/'+base].find(id=>id&&art[id]);if(own){dress.set(a,own);continue}if(coming.has(st+'/'+base)){dress.set(a,'');continue}}
  const name=k=>k?base+'-'+letters[k]:base,all=[0,1,2,3,4,5,6].filter(k=>art[name(k)]),fit=all.filter(k=>suits(o,k)),have=fit.length?fit:all
  const id=name(have.length?have[(o.v||0)%have.length]:0),own=o.trade&&(o.lv||1)<2&&[id,...simple_()?[base]:[]].find(k=>art[k+'-'+o.trade])
  dress.set(a,own?own+'-'+o.trade:!art[id]&&coming.has(base)?'':id)
 }
}
// what the building at a of the world being drawn wears (its real tile decides, whichever way the camera looks)
const worn=a=>dress.get(S?.was?S.was[a]:a)
function drawBuilding(o,i,t,col,{ghost=false,dressed=false,still=false,style=null}={}){
 if(dressed&&worn(i)==='')return
 const [w,h]=size(o.n,o.rot),view=(o.rot||0)%4,d=buildings[o.n]
 if(model_()&&o.n=='beacon'&&!ghost&&small('beacon',o.lit?3:Math.min(2,Math.floor(raised(o)*3)),view))return
 let id=dressed&&worn(i)||(crafted_(o.n)?modelled(modelOf(o,i),style,0,null,sideOf(o,i)):baseOf(o,i))
 if(crafted_(o.n)){if(!art[id]?.views[sideOf(o,i)])return}else if(!dressed&&o.n=='house'&&o.lv>1&&!style&&art[id+'-b'])id+='-b';if(style&&!crafted_(o.n))id=[o.lv>1&&o.n=='house'&&style+'/'+id+'-g',style+'/'+id].find(k=>k&&art[k])||id
 const frame=art[id]?.views?.[view],flip=!frame&&view%2==1
 // a picture about to be stretched on the screen asks for a finer one
 if(model_()&&!still&&frame?.hand&&c.getTransform().a*frame.k>.7)sharper(id,view)
 c.save();if(ghost)c.globalAlpha=.62
 const own=solid_(id)
 if(quality.style!='simple'&&!own){const k=inset(o);c.scale(k,k)}
 if(o.n=='fishery'||o.n=='pearler'){c.restore();return pier(o,i,t,id,ghost)}
 if(art[id]){
 const vanes=own&&(frame||art[id]).sails&&mill(ghost?0:Math.floor(t*14)%SAILS,view),front=view==0||view==3 // the side the sails are on
 if(vanes&&!front)pix(vanes)
 const place=sprite(id,w,h,flip,{snap:true,view})
 if(vanes&&front)pix(vanes)
 if(o.n=='mill'&&art['mill-sails']){
 const a=art['mill-sails'],m=byId['mill-sails'],span=(w+h)*U,s=span*m.fit
 // The axle is measured up from the front corner in units of footprint width (of the sprite before warping).
 const sp=frame||art[id],[hx,hy]=place(.5,1-m.hubHeight*sp.w/sp.h)
 at(flip?-hx:hx,hy,1,()=>{c.rotate(t*1.4);c.drawImage(a.img,-s/2,-s/2*a.h/a.w,s,s*a.h/a.w)})
 }
 // the company flag flies from the top of the sprite's own pole (top centre unless the catalogue says otherwise)
 if(d.depot&&frame?.px&&!own)banner(...place(frame.top,frame.high),col||'#ffd75e')
 else if(d.depot){const [fx,fy]=byId[id]?.flag||[frame?.top??.5,0],[x,y]=place(fx,fy);c.save();if(flip)c.scale(-1,1);M.pennant(c,x,y+2,20,10,col||'#ffd75e',t,i*.37,flip?-1:1,.7+M.gust(...xy(i),t)*.5);c.restore()}
 // chimney smoke rises from the sprite's highest point (or the catalogue's smoke point)
 const puff=!ghost&&!still&&quality.style!='simple'&&smoky(o,i)
 if(puff&&!(own&&!(frame||art[id]).smoke)){const fr=frame||art[id],[fx,fy]=byId[id]?.smoke||fr.smoke||[fr.top??.5,0],[sx,sy]=place(fx,fy);M.smoke(c,flip?-sx:sx,sy+3,t,(i*.131)%1,puff,.6+M.gust(...xy(i),t)*.6)}
 }else{
 // placeholders face one way; rotated footprints mirror them
 if(flip)c.scale(-1,1)
 const fn=looks[lookOf(o.n)];if(fn)fn(o,t,col,i)
 }
 c.restore()
}

// the company's colours on a pixel flagpole, square like everything else in the simple style
function banner(x,y,col){const q=1.25;c.fillStyle=col;c.fillRect(x+q,y+q,10*q,3*q);c.fillRect(x+q,y+4*q,8*q,2*q);c.fillStyle='#0004';c.fillRect(x+q,y+4*q,8*q,q*2);c.fillStyle='#fff6';c.fillRect(x+q,y+q,10*q,q)}
// A fishery: the hut on its beach tile and a plank pier on piles over its water tile. A painted
// fishery-pier (four views, by the side the water is on) replaces both.
function pier(o,i,t,id,ghost){
 const [w,h]=size(o.n,o.rot),far=S&&S.t[i]!='~',s0=far?1:-1 // the water lies toward +x or +y, or the other way
 const across=w>h,dir=across?(far?0:2):(far?1:3)
 c.save();if(ghost)c.globalAlpha=.62
 const pierId=solid_(id)||id?.endsWith('fishery-pier')?id:'fishery-pier'
 if(art[pierId]){sprite(pierId,w,h,false,{snap:false,view:dir});c.restore();return}
 // tile coordinates along the pier (q: 0 at the footprint's middle, + toward the water) and across it
 const iso=(q,r)=>across?P(q*s0,r):P(r,q*s0)
 const deck=()=>{
 const q0=-.12,q1=.93,r=.2,z=7
 const quad=(a,b,r0,r1,d)=>[iso(a,r0),iso(b,r0),iso(b,r1),iso(a,r1)].map(p=>up(p,d))
 // piles stand in the water, darker at the waterline; then planks, and a rim on the near edges
 for(let k=0;k<4;k++)for(const e of [-r,r]){const [x,y]=iso(.28+k*.21,e);oval('#0d3a4a55',x+2,y+2,5,2.4);line('#4a3522',4,x,y+2,x,y-z-(k==3?9:1));line('#7d5c3c',1.4,x-1,y,x-1,y-z-(k==3?9:1))}
 const near_=across?r:r,edge=[iso(q0,near_),iso(q1,near_)]
 pp('#5b4128',[up(edge[0],z),up(edge[1],z),up(edge[1],z-3),up(edge[0],z-3)])
 {const a=iso(q1*(s0>0?1:0)+q0*(s0>0?0:1),-r),b=iso(q1*(s0>0?1:0)+q0*(s0>0?0:1),r);pp('#6b4d30',[up(a,z),up(b,z),up(b,z-3),up(a,z-3)])}
 for(let k=0;k<13;k++){const a=q0+(q1-q0)*k/13,b=q0+(q1-q0)*(k+.88)/13;pp(['#a98256','#9b7449','#b28c60','#8f6a42'][Math.floor(noise(own_(i)+k*7)*4)],quad(a,b,-r,r,z))}
 // a rack of drying fish, a barrel and a moored rowing boat
 const [ax,ay]=iso(.45,-r*.7),[bx,by]=iso(.8,-r*.7);line('#6d5034',2,ax,ay-z,ax,ay-z-15);line('#6d5034',2,bx,by-z,bx,by-z-15);line('#6d5034',1.6,ax,ay-z-14,bx,by-z-14)
 for(let k=1;k<5;k++){const x=ax+(bx-ax)*k/5,y=ay+(by-ay)*k/5-z-10;oval('#b9c9cc',x,y,1.3,3.6)}
 {const [x,y]=iso(.72,r*.45);p('#7a5432',x-4,y-z-8,x+4,y-z-8,x+3.4,y-z,x-3.4,y-z);oval('#94693f',x,y-z-8,4,2)}
 const [mx,my]=iso(.66,r+.24),bob=Math.sin(t*1.3+i)*.8
 if(art['shore-rowboat']){const a=art['shore-rowboat'],dw=27,dh=dw*a.h/a.w;c.drawImage(a.img,mx-dw/2,my+6+bob-dh,dw,dh);oval('#2f8f9a66',mx,my+6,14,3.4)}
 }
 const hut=()=>{
 const [x,y]=iso(-.42,0)
 at(x,y,.7,()=>{if(art[id])sprite(id,w,h,!art[id].views?.[dir]&&dir%2==1,{snap:true,view:dir});else{if(!across)c.scale(-1,1);looks.fishery(o,t)}})
 }
 // whichever is nearer the viewer goes last
 if(s0>0){hut();deck()}else{deck();hut()}
 c.restore()
}

// Painted buildings stand a little inside their plot, so a rim of meadow runs around the paving:
// houses most, other inland buildings less. Shore buildings and one-tile camps fill theirs.
// A settler's cottage is a small thing on its plot, a merchant's house fills most of it; stone ones
// stand a little larger than wooden ones.
const inset=o=>{const n=o.n||o,d=buildings[n],[w,h]=d.size;return n=='house'||n=='stonehouse'?[.56,.73,.84][o.tier||0]+(o.lv>1&&o.tier==1?.05:0):d.site=='land'&&w*h>1?.9:1}
// one tile of painted meadow, the same for a tile wherever it is drawn, so grass laid over the edge
// of a building's paving continues the ground around it exactly
const grassOf=i=>'grass-'+(1+Math.floor(noise(own_(i)*3.1)*3))
function meadow(i){
 const a=art[grassOf(i)]
 // Match the board's 2:1 plane even when the painted diamonds differ in height.
 // A one-pixel overlap keeps tile seams closed.
 tile('#9eaf43',0,41)
 c.save();if(noise(own_(i)*7.7)>.5)c.scale(-1,1)
 c.drawImage(a.img,-41,-20.5,82,41);c.restore()
}
// The meadow creeping over the two front edges of a building's paving: the plot's own grass tiles,
// cut to a ragged band along those edges. Painted once per building and kept until its look changes.
const verges=new Map()
function verge(s,D,a,w,h){
 if(buildings[s.b[a].n].site=='pier'||solid_(worn(a)||'design-'))return // a pier's hut stands on open meadow; a model brings its own soft edge
 const n=s.b[a].n,k=inset(s.b[a]),[x,y]=xy(a),id=(u,v)=>(y+v)*W+x+u
 // a plot with a rim has grass at every edge; one without only where open land meets it
 const open=j=>k<1||'.T'.includes(s.t[j])&&s.isle[j]>=0&&D.occ[j]<0&&!(s.roads[j]&&(buildings[n].depot||prep_?.doors.get(a)===j))
 const left=Array.from({length:w},(_,u)=>y+h<H&&open(id(u,h))),right=Array.from({length:h},(_,v)=>x+w<W&&open(id(w,v)))
 const cells=[];for(let v=0;v<h;v++)for(let u=0;u<w;u++)cells.push([u,v])
 if(!cells.every(([u,v])=>art[grassOf(id(u,v))]))return
 const key=[n,k,w,h,left.map(Number).join(''),right.map(Number).join(''),].join()
 let m=verges.get(a)
 if(m?.key!==key){
 const K=2,cw=(w+h)*U,ch=cw/2,cv=document.createElement('canvas'),mk=document.createElement('canvas')
 for(const q of [cv,mk]){q.width=cw*K;q.height=ch*K;const g=q.getContext('2d');g.scale(K,K);g.translate(cw/2,ch/2)}
 const main=c;c=cv.getContext('2d')
 for(const [u,v] of cells){const dx=u-(w-1)/2,dy=v-(h-1)/2;c.save();c.translate(U*(dx-dy),U*(dx+dy)/2);meadow(id(u,v));c.restore()}
 c=main
 // the mask: solid from just outside the edge, broken into tufts of every size on the inside
 const g=mk.getContext('2d'),iso=(X,Y)=>[U*(X-Y),U*(X+Y)/2]
 const run=(len,at,on)=>{
 for(let j=0;j<len*46;j++){
 const q=j/46,cell=Math.min(len-1,Math.floor(q));if(!on[cell])continue
 const r1=noise(own_(a)*1.7+j*2.31+len),r2=noise(own_(a)*.9+j*5.17+7),wave=.5+.5*Math.sin(q*7+a)*Math.sin(q*17.3+a*2)
 const [px,py]=iso(...at(-len/2+q,-r1*r1*(.03+.1*wave)+.02)),r=1.2+r2*3
 const f=g.createRadialGradient(px,py,0,px,py,r);f.addColorStop(0,'rgba(0,0,0,.95)');f.addColorStop(.55,'rgba(0,0,0,.7)');f.addColorStop(1,'rgba(0,0,0,0)')
 g.fillStyle=f;g.beginPath();g.arc(px,py,r,0,7);g.fill()
 }
 }
 run(w,(q,inw)=>[q*k,(h/2)*k+inw],left);run(h,(q,inw)=>[(w/2)*k+inw,q*k],right)
 const o=cv.getContext('2d');o.setTransform(1,0,0,1,0,0);o.globalCompositeOperation='destination-in';o.drawImage(mk,0,0)
 verges.set(a,m={key,cv,cw,ch})
 }
 c.drawImage(m.cv,-m.cw/2,-m.ch/2,m.cw,m.ch)
}

const shoreIds=['shore-driftwood','shore-rowboat','shore-pots','shore-rocks','shore-marram']
const shoreProps=()=>shoreIds.filter(id=>art[id])
// motion (motion.mjs): the clock of the frame being drawn, trees leaning in the wind from their
// trunk foot, ships heeling about their waterline, and wakes kept between frames
let clock=0
const wakes=new M.Wakes()
const sway=i=>{if(quality.style=='simple')return;const [x,y]=xy(((i%N)+N)%N);c.transform(1,0,-M.lean(x,y,clock,noise(own_(i))),1,0,0)}
const rock=(seed,moving)=>{if(quality.style=='simple')return;c.translate(0,8);c.rotate(M.roll(clock,seed,moving));c.translate(0,-8)}
// smoke: working workshops with a hearth, and some lived-in houses, from the sprite's highest point
const hearths=new Set(['bakery','smelter','toolsmith','refinery','artisan','glassworks','distillery'])
const smoky=(o,i)=>hearths.has(o.n)?(o.st?.startsWith('Working')?1:0):o.n=='house'&&o.pop>0&&noise(own_(i)*5.3)>.45?.55:0
function pine(x,y,z,i){
 at(x,y,z,()=>{
 sway(i)
 oval('#193b364f',4,0,13,4);line('#663f26',4,0,0,0,-19)
 const a=noise(own_(i))>.48?['#174a40','#297054','#5c9657','#94b85d']:['#123e3b','#245e50','#39865d','#76a95f']
 for(let k=0;k<3;k++){const y=-6-k*10,r=13-2*k;p(a[0],0,y-22,r,y,2,y+4,-r,y);p(a[1],0,y-22,4,y+2,-r,y);p(a[2],0,y-22,-3,y-3,-8,y-1,-r,y);p(a[3],0,y-22,-4,y-9,-8,y-8)}
 })
}
// One tree of a species, foot at (x, y). Trees are mirrored and shaded one by one, so a stand of
// one species does not look stamped.
const shades=new WeakMap()
function shadeOf(a,k){
 if(!k)return a.img
 let m=shades.get(a.img);if(!m)shades.set(a.img,m=[])
 if(!m[k]){
 const f=Math.min(1,260/a.w),cv=document.createElement('canvas');cv.width=Math.round(a.w*f);cv.height=Math.round(a.h*f)
 const g=cv.getContext('2d');g.drawImage(a.img,0,0,cv.width,cv.height);g.globalCompositeOperation='source-atop'
 g.fillStyle=['','#ffe08a2e','#0c2f3a3d','#d9f07a26'][k];g.fillRect(0,0,cv.width,cv.height);m[k]=cv
 }
 return m[k]
}
function tree(x,y,z,i,kind,young=false){
 if(model_()){
  // (sizes differ less than those of the painted trees, to keep their grain like that of the houses)
  const q=S?.q||0,a=little('tree-'+kind+(young?'-young':''),Math.floor(noise(own_(i)*5.1)*99),kind=='windpine'?q:Math.floor(noise(own_(i)*4.7)*4))
  if(a)return at(x,y+1,young?z/.62:1+(z-1)*.6,()=>{oval('#24392540',2,0,9,3.6);sway(i);c.drawImage(shadeOf(a,Math.floor(noise(own_(i)*8.3)*4)),-a.ax*a.k,-a.ay*a.k,a.w*a.k,a.h*a.k)})
 }
 if(art['tree-'+kind]?.px){const q=1.25,g=art['tree-'+kind];c.save();c.translate(Math.round(x/q)*q,Math.round(y/q)*q);pix(g.at(treeSize(z)));c.restore();return}
 const base='tree-'+kind,id=art[base+'-b']&&noise(own_(i)*5.1)<.5?base+'-b':base,a=art[id]
 if(a)return at(x,y,z,()=>{
 sway(i);const dw=U*2*byId[id].fit,dh=dw*a.h/a.w
 // wind-bent pines all lean one way; the rest are mirrored at random
 if(kind!='windpine'&&noise(own_(i)*4.7)>.5)c.scale(-1,1)
 c.drawImage(shadeOf(a,Math.floor(noise(own_(i)*8.3)*4)),-dw/2,4-dh,dw,dh)
 })
 const k={pine:0,windpine:0,oak:1,orchard:1,birch:2,palm:2}[kind]
 if(!k)return pine(x,y,z,i)
 at(x,y,z,()=>{
 sway(i)
 const birch=k==2
 oval('#24392548',4,0,14,5)
 line(birch?'#f9edca':'#68432a',birch?3:5,0,0,0,-24)
 const a=birch?['#7a7430','#aca438','#d9b943','#f6db6a']:['#254a31','#477536','#78a340','#acbf51']
 for(let [u,v,r] of [[-6,-17,10],[6,-19,11],[0,-28,12]]){
 if(birch){r*=.72;v*=1.15;u*=.66}
 oval(a[0],u,v,r,r);oval(a[1],u,v-2,r,r*.84);oval(a[2],u-2,v-5,r*.84,r*.65);oval(a[3],u-4,v-7,r*.45,r*.36)
 }
 })
}
// How each species stands on a tile: how many trees at a wood's edge and in its depths, and their
// sizes. Oaks are broad and few, pines crowd, apple trees keep rows.
const habit={
 pine:{n:[1,4],z:[.62,1.42]},oak:{n:[1,2],z:[.82,1.3]},birch:{n:[1,3],z:[.66,1.18]},
 palm:{n:[1,2],z:[.74,1.22]},windpine:{n:[1,2],z:[.66,1.12]},orchard:{n:[1,1],z:[.74,.84]}
}
// pig: the time, when a pig is about among the trunks of this tile
function wood(i,s,pig=null){
 const young=s.young?.[i]
 if(young!=null){
 // planted saplings, in rows, growing toward a small tree
 const z=.24+.38*Math.max(0,Math.min(1,(s.tick-young)/GROW)),k=treeAt(s,i)
 for(const [x,y,e] of [[0,-9,0],[-17,1,1],[17,1,2],[0,11,3]]){oval('#6b4a2c66',x,y+3,5,2.4);tree(x,y+3,z*(.9+noise(own_(i)+e*7)*.25),i+e*W,k,true)}
 return
 }
 const kind=treeAt(s,i),h=habit[kind],[x,y]=xy(i)
 // depth in the wood: how many of the eight tiles around are forest too
 let deep=0;for(let v=-1;v<=1;v++)for(let u=-1;u<=1;u++)if((u||v)&&x+u>=0&&x+u<W&&y+v>=0&&y+v<H&&s.t[i+u+v*W]=='T')deep++
 const f=deep/8,n=Math.max(1,Math.round(h.n[0]+(h.n[1]-h.n[0])*(f*.8+noise(own_(i)*3.7)*.45-.1)))
 const rooting=pig==null?1e9:grazeY(i,pig);let out=pig==null
 const root=()=>{if(!out){out=true;graze('pig',i,pig)}}
 if(kind=='orchard'){if(rooting<3)root();tree(0,3,h.z[0]+(h.z[1]-h.z[0])*noise(own_(i)),i,kind);return root()}
 // old trees stand in patches: a slow swell across the island, taller in the depths
 const old=.5+.5*Math.sin(x*.9+Math.sin(y*.7)*1.6)*Math.cos(y*.8-x*.23)
 const spots=[]
 for(let k=0;k<n;k++){
 // spread round the tile from a random start, so tiles do not repeat one arrangement
 const a=noise(own_(i)*1.9)*6.28+k*6.28/n+noise(own_(i)+k*31)*1.1,r=n==1?noise(own_(i)*6.1)*10:10+noise(own_(i)*2.3+k*17)*9
 const size=k==0?.55+.45*old:noise(own_(i)*5.9+k*13)*.75
 spots.push([Math.cos(a)*r*1.35,Math.sin(a)*r*.62+3,(h.z[0]+(h.z[1]-h.z[0])*size)*(.86+.14*f),i+k*W])
 }
 spots.sort((p,q)=>p[1]-q[1])
 for(const [a,b,z,j] of spots){if(b>rooting)root();tree(a,b,z,j,kind)}
 root()
 if(s.isles[s.isle[i]]?.kind==='Volcanic'){
 const seed=own_(i),prop=noise(seed*8.2)<.35?'volcanic-trunk':'volcanic-scrub'
 if(art[prop]&&noise(seed*3.2)<.65)at(noise(seed*13)>.5?13:-13,8,1,()=>small(prop,Math.floor(noise(seed*4.1)*2),anySide(i))||sprite(prop,1,1,noise(seed*4.1)>.5))
 }
}
// --- mountains: how tall a mountain stands follows how much ground it has --------------------
// Charted, unbuilt rock is packed into blocks: five or four tiles square carry a great mountain,
// three a peak, two a lesser one; what is left over joins into low ridges, and lone tiles are rocky knolls.
// Local stone colours on lower ridges. Cache per source so a master swap
// also refreshes its foothills, without recolouring every frame.
const faces=new WeakMap(),foothills=new Map()
function stoneFace(a,style){
 let cache=faces.get(a.img)
 if(!cache)faces.set(a.img,cache=new Map())
 if(cache.has(style))return cache.get(style)
 const cv=document.createElement('canvas'),g=cv.getContext('2d')
 cv.width=Math.min(768,a.w);cv.height=Math.round(cv.width*a.h/a.w)
 const snow=style=='rock-snow',fire=style=='rock-fire'
 g.filter=snow?'saturate(0.3) brightness(1.12)':fire?'saturate(0.45) brightness(0.68)':'saturate(0.75)'
 g.drawImage(a.img,0,0,cv.width,cv.height)
 g.filter='none';g.globalCompositeOperation='source-atop'
 const grad=g.createLinearGradient(0,0,0,cv.height)
 grad.addColorStop(0,snow?'#effaffba':fire?'#472b3290':'#73943987')
 grad.addColorStop(.45,snow?'#799ec754':fire?'#432f4150':'#687a3a33')
 grad.addColorStop(1,snow?'#627f993a':fire?'#3a30382e':'#59752876')
 g.fillStyle=grad;g.fillRect(0,0,cv.width,cv.height)
 cache.set(style,cv);return cv
}
let ranged=null,rangeN=-1,rangeMark='',rangeT='',loose=[],runs=new Map(),inRun=new Set()
function mountains(s){
 const n=Object.keys(art).length;if(ranged===s&&rangeN==n)return
 // the rock itself changes seldom: only a new coast, quarry or road sets the peaks out again
 const mark=(s.was?1:0)+Object.keys(s.b).filter(a=>s.t[a]=='^').join()+(s.from?.[0]??0)
 ranged=s;if(rangeN==n&&mark==rangeMark&&rangeT===s.t)return
 rangeN=n;rangeMark=mark;rangeT=s.t;runs=new Map();inRun=new Set()
 const D=derive(s),free=i=>i>=0&&s.t[i]=='^'&&D.occ[i]<0&&!s.roads[i]&&!inRun.has(i)
 const rockAll=[],ores=[];for(let i=0;i<N;i++){const g=s.t[i];if(g=='^')rockAll.push(i);else if(g=='*')ores.push(i)}
 const block=(i,w,h)=>{const [x,y]=xy(i);if(x+w>W||y+h>H)return null;const a=[];for(let v=0;v<h;v++)for(let u=0;u<w;u++){const j=i+v*W+u;if(!free(j))return null;a.push(j)}return a}
 const lay=(id,w,h,tall)=>{
 if(!art[id])return
 // the block with the most rock around it first, so peaks stand in the middle of their massif
 const list=rockAll.flatMap(i=>{const b=block(i,w,h);if(!b)return [];const [x,y]=xy(i);let r=0;for(let v=y-2;v<y+h+2;v++)for(let u=x-2;u<x+w+2;u++)if(u>=0&&v>=0&&u<W&&v<H&&s.t[v*W+u]=='^')r++;return [[r,i]]}).sort((a,b)=>b[0]-a[0]||a[1]-b[1])
 for(const [,i] of list){const b=block(i,w,h);if(!b)continue;runs.set(i,{w,h,tiles:b,id,tall});b.forEach(j=>inRun.add(j))}
 }
 lay('rock',5,5,.94);lay('rock',4,4,1);lay('rock',3,3,1.06);lay('rock',2,2,.98)
 // what an island is shows in its peaks: snow on the great ones, green shoulders on gentle land, and
 // one open crater on a volcanic island (its largest block, which was laid first)
 // where the big island's corners meet, the ridges stand white, so that nobody takes them for hills
 const divide=i=>{if(!s.isles[s.isle[i]]?.four)return false;let y=false;const [a,b]=xy(i);for(let v=-5;v<8&&!y;v++)for(let u=-5;u<8&&!y;u++)if(a+u>=0&&a+u<W&&b+v>=0&&b+v<H){const j=s.isle[i+v*W+u];y=j>=0&&j!=s.isle[i]&&!!s.isles[j]?.four}return y}
 const lit=new Set()
 for(const [i,r] of runs){
 const isle=s.isle[i],kind=s.isles[isle]?.kind,q=noise(own_(i)*2.9),big=r.w>3
 const id=kind=='Volcanic'?(lit.has(isle)?null:(lit.add(isle),'rock-fire')):kind=='Mountainous'?(big||r.w>2&&q<.35?'rock-snow':null):kind=='Four corners'?(divide(i)?'rock-snow':'rock-green'):kind=='Great'?(r.w>4||big&&q<.4?'rock-snow':q>.62?'rock-green':null):q>.5?'rock-green':null
 if(id&&art[id])r.id=id
 }
 lay('mountain-3',3,1,.62);lay('mountain-3',1,3,.62);lay('mountain-2',2,1,.66);lay('mountain-2',1,2,.66)
 loose=[...rockAll.filter(i=>!inRun.has(i)),...ores] // rock by itself, no part of a mountain
 // Narrow ridges, plain peaks and knolls borrow the nearest summit's palette.
 foothills.clear()
 const dist=new Map()
 for(const [a,r] of runs){
 if(!r.id.startsWith('rock-'))continue
 const [x,y]=xy(a)
 for(let j=-3;j<r.h+3;j++)for(let k=-3;k<r.w+3;k++){
 if(x+k<0||x+k>=W||y+j<0||y+j>=H)continue
 const i=a+k+j*W,d=Math.hypot(Math.max(0,-k,k-r.w+1),Math.max(0,-j,j-r.h+1))
 if(d>3||s.isle[i]!=s.isle[a]||d>=(dist.get(i)??Infinity))continue
 dist.set(i,d);foothills.set(i,r.id)
 }
 }
 for(const r of runs.values()){
 if(r.id.startsWith('rock-'))continue
 const closest=r.tiles.filter(i=>dist.has(i)).sort((a,b)=>dist.get(a)-dist.get(b))[0]
 r.stone=foothills.get(closest)
 }
}
// the modelled board's mountains: this block of the turned world as one of the real one, and its picture
function summit3(s,x,y,w,h,ask=true){
 if(!model_())return undefined
 const real=s.src||s,q=s.q||0,[a,b]=unspin(q,x,y),[d,e]=unspin(q,x+w-1,y+h-1);return summit(real,[Math.min(a,d),Math.min(b,e),Math.abs(a-d)+1,Math.abs(b-e)+1],q,ask)
}
// which of them are painted, for the pieces of the far view
const peakIds=new WeakMap();let peakN=0
const idOf=top=>top?peakIds.get(top)||(peakIds.set(top,++peakN),peakN):0
function rise3(s,look){
 if(!model_())return
 const all=N<=160*160 // on a larger map mountains are painted as they come into sight, not the whole world's at once
 for(const [a,r] of runs){const n=idOf(summit3(s,...xy(a),r.w,r.h,all));for(const i of r.tiles)look[i]+=n}
 const D=derive(s) /* not prep_: a page opened on the Flat board has none here */;for(const i of loose)if(D.occ[i]<0&&!s.roads[i])look[i]+=idOf(summit3(s,...xy(i),1,1,all))
}
// how many pictures there are besides those of models, which the pieces know by name
let stillN=0,artN=-1,stillAt=-1,frames=0
function stillArt(){return stillArt_()+coming.little}
function stillArt_(){if(stillAt===frames)return stillN;stillAt=frames;const l=Object.keys(art);if(l.length!=artN){artN=l.length;stillN=l.filter(k=>!solid_(k)).length}return stillN}
function ridge(i,s,scale=1,ore=false){
 // a lone rock tile is a knoll, not a peak; ore keeps its height a little, to be found
 if(art[ore?'ore':'rock']&&s)return sprite(ore?'ore':'rock',1,1,noise(own_(i))>.5,{stone:ore?null:foothills.get(i),tall:ore?.74:.56+noise(own_(i)*2.7)*.12})
 at(0,0,scale,()=>{
 const links=s?near(i).filter(j=>j!=i&&'^*'.includes(s.t[j])):[]
 const h=20+links.length*9+noise(own_(i))*10
 oval('#324b4355',4,2,31,11)
 for(const j of links){const dx=(j-i==1||j-i==-W)?40:-40,dy=j>i?20:-20;p('#737f78',-18,-3,0,-21,dx,dy-18,dx,dy+4,10,8)}
 p('#52626b',-35,0,-18,-h*.48,0,-h,17,-h*.51,34,2,3,13)
 p('#919d9a',-35,0,-18,-h*.48,0,-h,-6,-18,4,12)
 p('#c5c8b2',-35,0,0,-h,-18,-12)
 p('#707e82',0,-h,17,-h*.51,28,0,12,-8)
 if(!ore)p('#f9f4dc',-13,-h*.63,0,-h,12,-h*.65,4,-h*.73,0,-h*.58,-4,-h*.74)
 else for(let k=0;k<6;k++){const a=noise(own_(i)+k*3),b=noise(own_(i)*3+k);oval(k%2?'#c4562a':'#e08a3a',(a-.5)*40,-b*h*.8,3,2)}
 stone(-14,8,.48);stone(19,5,.54)
 })
}
function stone(x,y,z){at(x,y,z,()=>{oval('#374a3d66',1,0,17,5);p('#46545c',-15,-3,-7,-19,5,-23,16,-2,5,4);p('#879499',-15,-3,-7,-19,1,-14,5,4);p('#d4d5bd',-7,-19,5,-23,11,-15,1,-14);p('#63767a',1,-14,11,-15,16,-2,5,4)})}
function camp(i,t){
 const k=grove(i)
 tree(-17,-4,.85,i,pinned==null&&S?.isle[i]>=0?treeAt(S,i):['pine','oak','birch','palm'][k])
 at(-1,4,.62,()=>prism(1,1,14,['#8a6a44','#a07a52','#d8cdb8','#d3a263'][k],['#4a5a3a','#6b4a2c','#8a8a7a','#668348'][k]))
 for(let j=0;j<3;j++){const x=-16+j*5;line('#754328',5,x,9,x+6,5);oval('#efc786',x,9,2.4,2.5)}
 at(15,6,.85,()=>{const swing=Math.sin(t*4);oval('#1a362f88',0,1,10,3);line('#332f29',3,-4,1,-2,-8,4,0);oval('#b63a1f',0,-12,6,7);oval('#ffce92',-1,-20,5,5);oval('#693920',0,-23,6,3);line('#fecc90',3,1,-15,-7,-13+swing*3);const x=-16+swing*4,y=-18+swing*10;line('#694128',2,-4,-12,x,y);p('#d4e2df',x-4,y-4,x+3,y-2,x+1,y+5,x-5,y+4)})
}
// A road tile's dirt without its painted verge: every tile then has the same meadow around it, and
// no square shows. Dirt is redder than it is green, grass the other way; the cut is softened by
// averaging over a few pixels. Kept per image.
const dirts=new WeakMap()
function dirtOf(img){
 let o=dirts.get(img);if(o)return o
 const w=img.width,h=img.height,r=Math.max(1,Math.round(w/170))
 o=document.createElement('canvas');o.width=w;o.height=h
 const g=o.getContext('2d');g.drawImage(img,0,0)
 const d=g.getImageData(0,0,w,h),p=d.data,sum=new Float64Array((w+1)*(h+1)),n=new Float64Array((w+1)*(h+1))
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
 const k=(y*w+x)*4,q=(y+1)*(w+1)+x+1,on=p[k+3]>128
 sum[q]=sum[q-1]+sum[q-w-1]-sum[q-w-2]+(on?p[k]-p[k+1]:0);n[q]=n[q-1]+n[q-w-1]-n[q-w-2]+(on?1:0)
 }
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
 const x0=Math.max(0,x-r),y0=Math.max(0,y-r),x1=Math.min(w,x+r+1),y1=Math.min(h,y+r+1),box=S=>S[y1*(w+1)+x1]-S[y0*(w+1)+x1]-S[y1*(w+1)+x0]+S[y0*(w+1)+x0]
 const m=box(n),u=m?Math.max(0,Math.min(1,(box(sum)/m+2)/20)):0
 p[(y*w+x)*4+3]*=u*u*(3-2*u)
 }
 g.putImageData(d,0,0);dirts.set(img,o);return o
}
// The road running on under the building on tile i, up to its curved end: whatever mat the building brings lies on top
function under(i){
 const way=prep_?.stubs.get(i),cell=way&&art['road-'+way];if(!way)return
 // paved like the best road that comes in
 const next=nextTo(prep_.s,i,way),g=Math.max(1,...next)
 if(simple_())pix(pixelPaved(pixel('px-road',way),way,g,next));else if(cell)c.drawImage(paved(dirtOf(cell.img),way,g,next),-41,-20.5,82,41)
}
onSkins(()=>{coming.n++})
// the grade of road tile i, and those of the roads its arms lead to: −y, +x, +y, −x. A tile about to be paved shows
// itself done (laid, while one is being planned); a building's yard and a bridge are as good as whatever comes to them
let laid=null
const gradeOf=(s,i)=>laid?.has(i)?laid.g:gradeAt(s,i)
const nextTo=(s,i,way)=>[-W,1,W,-1].map((d,k)=>way>>k&1&&s.roads[i+d]&&s.t[i+d]!='='?gradeOf(s,i+d):0)
function road(i,s,also){
 const doors=prep_?.s===s?prep_.arms.get(i):null,links=side(i).filter(j=>s.roads[j]||also?.has(j)||doors?.includes(j))
 const way=armsOf(i,links),own=gradeOf(s,i)||1,next=nextTo(s,i,way)
 if(simple_())return pix(pixelPaved(pixel('px-road',way),way,own,next))
 // a painted tileset (art.mjs road-sheet): the cell whose arms match the links, bits 1 −y, 2 +x, 4 +y, 8 −x
 const cell='road-'+way
 if(art[cell]){c.drawImage(paved(dirtOf(art[cell].img),way,own,next),-41,-20.5,82,41);return}
 for(const [color,r] of [[['#aa7d48',11],['#ebc884',8]],[['#8f8674',11],['#bdb39c',8]],[['#5f6470',11],['#a2a6aa',8]]][own-1]){
 oval(color,0,0,r,r/2)
 for(const j of links){const dx=j-i==1||j-i==-W?1:-1,dy=j>i?1:-1,l=21;p(color,-dx*r,dy*r/2,dx*r,-dy*r/2,dx*(l+r),dy*(l-r)/2,dx*(l-r),dy*(l+r)/2)}
 }
 for(let j=0;j<4;j++)oval('#b88751',noise(own_(i)+j)*12-6,noise(own_(i)-j)*5-2,1.4,.65)
}
// A pasture's fence, a piece to each side of a tile: 0 and 1 the far sides, 2 and 3 the near ones. It lies with the
// ground, but a far piece with a house, a wood or rock right behind it is a thing of its own (stillObjects): it rises
// over whatever stands there, a painted yard above all, and that is drawn after the ground.
const hedge=k=>[-W,-1,1,W][k]
const fenced=(i,k)=>{const j=i+hedge(k),a=prep_.herd.get(i),o=prep_.D.occ[j];return prep_.herd.get(j)!==a&&!(o>=0&&o===a)}
const stands=(i,k)=>k<2&&(prep_.D.occ[i+hedge(k)]>=0||'T^*'.includes(prep_.s.t[i+hedge(k)]))
function fence(k){
 if(simple_())return pix(pixel('px-fence',k))
 const [ax,ay,bx,by]=[[0,-20,40,0],[-40,0,0,-20],[40,0,0,20],[0,20,-40,0]][k].map(v=>v*.93),way=(bx-ax)*(by-ay)>0?0:1
 if(model_()&&little('fence',0,way))return at((ax+bx)/2,(ay+by)/2,1,()=>small('fence',0,way))
 for(let q=0;q<=3;q++){const x=ax+(bx-ax)*q/3,y=ay+(by-ay)*q/3;line('#5d452d',2,x,y,x,y-8)}
 for(const z of [3,6.5])line('#8b6a45',1.5,ax,ay-z,bx,by-z)
}
function field(crop,i,t){
 if(herds[crop]){
 // pasture: the meadow itself, cropped short, fenced where the farm's grazing ends
 tile('#b9c95a30',0,U)
 if(!prep_)return
 for(let k=0;k<4;k++)if(fenced(i,k)&&!stands(i,k))fence(k)
 return
 }
 if(small('field-'+crop,Math.floor(noise(own_(i)*3.7)*3),S?.q||0)||sprite('field-'+crop,1,1,false))return
 if(crop=='none')return tile('#d9ec7a66',0,U)
 if(crop=='apple'){tile('#b9c95a30',0,U);return tree(0,4,.62+.1*noise(own_(i)),i,'orchard')} // a tree to a tile, on the meadow
 const col={grain:['#c9a640','#e8cc6a'],cotton:['#5e8a3e','#f6f2e8'],cane:['#3f7a32','#7ab84a']}[crop]
 tile(col[0],0,U*.92)
 for(let k=-3;k<=3;k++){
 const x=k*9,y=k*-4.5
 if(crop=='grain')line(col[1],2,x-16,y-8+Math.sin(t+i)*.5,x+16,y+8)
 else if(crop=='cotton'){line('#4a6a30',2,x-14,y-7,x+14,y+7);for(let m=-1;m<=1;m++)oval(col[1],x+m*9,y+m*4.5-2,2.2,1.8)}
 else{for(let m=-1;m<=1;m++){line(col[1],2,x+m*9,y+m*4.5,x+m*9+Math.sin(t*1.5+i+m)*1.5,y+m*4.5-14)}}
 }
}
// one grazing animal, ambling about its tile (sheet art may replace it: art.mjs, sheep and goats)
const grazeY=(i,t)=>Math.cos((t*.09+noise(own_(i))*40)*.77+noise(own_(i)*7)*9)*5.5 // how far down its tile it is
// a little thing of the modelled style (little.mjs) with its foot here, or false: the painted or drawn one it is, then
function small(id,v,k,z=1){const a=model_()&&little(id,v,k);if(!a)return false;if(z==1)pix(a);else at(0,0,z,()=>pix(a));return true}
// a side for a thing that may lie any way round: its own, whichever way the camera looks
const anySide=i=>(Math.floor(noise(own_(i)*4.9)*4)+(S?.q||0))%4
function graze(kind,i,t){
 const a=t*.09+noise(own_(i))*40,x=Math.sin(a)*14+(noise(own_(i)*3)-.5)*8,y=grazeY(i,t),left=Math.cos(a)<0,eat=Math.sin(t*.6+i)>-.2,step=Math.sin(t*3+i)*(eat?0:1.2)
 at(x,y,.92,()=>{
 // Follow the tangent of the animal's path, accounting for the board's half-height y axis.
 const dx=14*Math.cos(a),dy=-2*5.5*.77*Math.sin(a*.77+noise(own_(i)*7)*9)
 const heading=(Math.round(Math.atan2(dx,dy)*4/Math.PI)+8)%8
 if(small('beast-'+kind,eat?1:0,(4.5-heading/2)%4)){return}
 const id=kind+'-'+headings[heading],frame=art[id]
 if(frame?.px)return pix(frame)
 if(frame){
 const k=21/(art[kind+'-right']||frame).w,w=k*frame.w,h=k*frame.h
 oval('#1d352c44',1,1,Math.min(9,w*.44),3)
 c.drawImage(frame.img,-w/2,-h-Math.abs(step)*.55,w,h)
 return
 }
 if(left)c.scale(-1,1)
 if(kind=='cow'||kind=='pig')return beast(kind,i,step,eat)
 const goat=kind=='goat',body=goat?(noise(own_(i)*9)>.5?'#a98562':'#d9cdb8'):'#f1ead8',leg=goat?'#5a4634':'#3a332e'
 oval('#1d352c44',1,1,9,3)
 for(const [u,q] of [[-5,step],[-2,-step],[3,step],[6,-step]])line(leg,1.5,u,-5,u+q,0)
 oval(shade(goat&&body=='#a98562'?'#a98562':'#d8cfba',.88),0,-7.4,goat?7.5:8,goat?3.9:5);oval(body,0,-8.4,goat?7.2:7.6,goat?3.3:4.2)
 if(!goat)for(const [u,v] of [[-4,-10],[0,-11.4],[4,-10]])oval('#fbf6e8',u,v,3,2.1)
 const hx=9,hy=eat?-3.5:-11;line(goat?body:'#efe6d2',3,6,-8.5,hx,hy)
 oval(goat?body:'#3a332e',hx+1,hy,2.9,2.1);if(goat){line('#4a3b2a',1.2,hx,hy-1.5,hx-2.5,hy-5.5)}else oval('#3a332e',hx-1.2,hy-1.4,1.3,.8)
 })
}
// cattle and pigs, drawn: side on, head to the right
function beast(kind,i,step,eat){
 const k=noise(own_(i)*9)
 if(kind=='pig'){
 c.scale(.95,.95);oval('#1d352c44',1,1,9,3)
 const body=k>.7?'#7a5546':k>.4?'#e9a99a':'#f0b9a8',dark=shade(body,.82)
 for(const [u,q] of [[-5,step],[-2,-step],[3,step],[5,-step]])line(dark,1.8,u,-4,u+q,0)
 oval(dark,0,-5.6,8,4.3);oval(body,0,-6.6,7.6,3.8)
 c.strokeStyle=dark;c.lineWidth=1.1;c.beginPath();c.arc(-8.4,-8,1.5,0,5);c.stroke()
 const hy=eat?-3.6:-7;oval(body,8,hy,3.4,2.9);oval(dark,10.8,hy+.6,1.3,1.5);p(dark,5.6,hy-2,7.4,hy-5,8.6,hy-2)
 oval('#2d1d18',8.8,hy-.8,.6,.6);return
 }
 c.scale(1.28,1.28);oval('#1d352c44',1,1,10,3.2)
 const body=k>.62?'#8a5434':k>.3?'#f3ede2':'#4a3a33',patch=k>.62?'#a86c45':k>.3?'#5a4236':'#f0e8da',leg=shade(body,.72)
 for(const [u,q] of [[-6,step],[-3.6,-step],[4,step],[6.2,-step]])line(leg,1.9,u,-6,u+q,0)
 c.fillStyle=shade(body,.86);c.beginPath();c.roundRect(-8.6,-12.4,17,8,3.4);c.fill()
 c.fillStyle=body;c.beginPath();c.roundRect(-8.4,-13.2,16.6,7.2,3.2);c.fill()
 oval(patch,-3,-11,3,2.2);oval(patch,4,-8.8,2.4,1.6);oval('#e9b6a4',-3.4,-5,2,1.1)
 line(leg,1.1,-8.4,-11.5,-10,-5)
 const hx=11,hy=eat?-4.5:-13.4;line(body,4.2,7,-10.5,hx-1,hy)
 oval(body,hx,hy,3.2,2.5);oval('#e2c2ae',hx+2.4,hy+.7,1.4,1.5);line('#efe6d0',1.1,hx-1.6,hy-2,hx-2.4,hy-4.4);line('#efe6d0',1.1,hx+.4,hy-2.2,hx+.9,hy-4.5)
 oval('#1c1614',hx+.4,hy-.6,.6,.6)
}
// pigs rooting about on the open ground and under the trees beside their farm
function sty(s,D,a,ww,hh,F,objs,pigs){
 const [ax,ay]=xy(a);let n=0
 for(let v=-1;v<=hh&&n<5;v++)for(let u=-1;u<=ww&&n<5;u++){
 if(u>=0&&u<ww&&v>=0&&v<hh)continue
 const x=ax+u,y=ay+v,i=y*W+x;if(x<0||y<0||x>=W||y>=H||!'.T'.includes(s.t[i])||s.young?.[i]!=null||D.occ[i]>=0||s.roads[i]||prep_.crop.has(i)||noise(own_(i)*4.3)>.62)continue
 const [px,py]=F.pos(x,y);n++
 if(s.t[i]=='T')pigs.add(i);else objs.push({d:x+y+.05,b:[x,y,x+1,y+1],x:px,y:py,fn:()=>graze('pig',i,F.t)})
 }
}
// a dock, a boat launch or a sand landing on its tile of water, side as in town.mjs. The painted style has no picture
// of its own and takes the modelled one
function ashore(L,ghost){c.save();if(ghost)c.globalAlpha*=.62;if(simple_())pix(pixel(L.id,L.side));else{const a=little(L.id,L.v,L.side);if(a)pix(a)}c.restore()}
// --- rivers and bridges ------------------------------------------------------------------
// A stream is drawn as one ribbon over the meadow: from each river tile an arm to every river or sea
// tile beside it, meeting its neighbour's arm at a point on their shared edge that wanders a little,
// so a straight run of tiles still bends. Bank first, then water, so tiles join without a seam.
function rivers(s,F,list){
 const run=list.filter(e=>e.g=='=');if(!run.length)return
 if(simple_()){for(const {i,x,y} of run)at(x,y,F.z,()=>pix(pixel('px-river',armsOf(i,side(i).filter(j=>'=~?'.includes(s.t[j]))))));return}
 const real=i=>s.from?s.from[i]:i,wide=(a,b)=>(noise(Math.min(own_(a),own_(b))*3.3+Math.max(own_(a),own_(b))*.7)-.5)*.42
 const arms=run.map(({i,x,y})=>{
 const out=[],up_=side(i).filter(j=>s.t[j]=='='),sea=side(i).filter(j=>s.t[j]=='~')
 // only the last tile of a stream opens to the sea, on one side: straight on if it can
 const mouth=up_.length>1||!sea.length?-1:sea.find(j=>up_.length&&j-i==i-up_[0])??sea[0]
 for(const j of side(i)){
 const g=s.t[j];if(g!='='&&g!='?'&&j!=mouth)continue
 const dx=j-i==1?1:j-i==-1?-1:0,dy=dx?0:j>i?1:-1,w_=g=='='?wide(i,j):0,len=g=='~'?1.3:.5
 out.push([dx*len+(dx?0:w_),dy*len+(dy?0:w_),g=='~',dx,dy])
 }
 return {x,y,out,i}
 })
 const stroke=(color,width,mouth=1)=>{
 c.strokeStyle=color;c.lineCap='round';c.lineJoin='round'
 for(const {x,y,out,i} of arms){
 c.save();c.translate(x,y);c.scale(F.z,F.z);c.transform(U,U/2,-U,U/2,0,0);c.lineWidth=width
 c.beginPath()
 // the middle of the tile, pulled a little aside; two arms run straight through as one curve
 const m=[(noise(own_(i)*1.9)-.5)*.16,(noise(own_(i)*2.7)-.5)*.16],E=out.map(([a,b,sea])=>sea?[a*mouth,b*mouth]:[a,b])
 if(E.length==2){c.moveTo(...E[0]);c.quadraticCurveTo(...m,...E[1])}
 else for(const e of E){c.moveTo(...m);c.lineTo(...e)}
 if(E.length<2){c.moveTo(...m);c.arc(...m,.06,0,7)}
 c.stroke()
 c.restore()
 }
 c.lineCap='butt'
 }
 const rough=quality.style=='simple'
 stroke(rough?'#7c9a48':'#75803f88',.66,.5);stroke('#b59a63',.56,.6);stroke('#2f8f9b',.45);stroke('#49abab',.33);stroke('#7fd0c466',.13)
 // where it meets the sea the ribbon opens and pales into the shallows
 for(const {x,y,out} of arms)for(const [a,b,sea,dx,dy] of out)if(sea){
 c.save();c.translate(x,y);c.scale(F.z,F.z);c.transform(U,U/2,-U,U/2,0,0)
 const g=c.createRadialGradient(dx*1.2,dy*1.2,.05,dx*1.2,dy*1.2,.55);g.addColorStop(0,'#68c9bbd8');g.addColorStop(1,'#68c9bb00')
 c.fillStyle=g;c.beginPath();c.arc(dx*1.2,dy*1.2,.55,0,7);c.fill();c.restore()
 }
}
// a plank bridge over a river tile, along the road that crosses it: two stone feet, a gentle arch,
// planks and a rail either side
function bridge(i,s,also){
 const on=j=>s.roads[j]||also?.has(j),l=side(i).filter(on),ax=l.some(j=>Math.abs(j-i)==1),ay=l.some(j=>Math.abs(j-i)==W)
 // with roads on no side yet, lie across the water
 const wet=side(i).filter(j=>'=~'.includes(s.t[j])),ways=ax&&ay?[1,0]:ax?[1]:ay?[0]:[wet.some(j=>Math.abs(j-i)==W)?1:0]
 for(const along of ways){
 if(simple_()){pix(pixel('px-bridge',along?0:1));continue}
 if(small('bridge',0,along?0:1))continue
 const iso=(q,r)=>along?P(q,r):P(r,q),rise=q=>3+7*Math.max(0,Math.cos(q*Math.PI)),R=.21
 const on_=(q,r,e=0)=>up(iso(q,r),rise(q)+e)
 for(const e of [-.44,.44]){const f=[iso(e-.07,-R-.05),iso(e+.07,-R-.05),iso(e+.07,R+.05),iso(e-.07,R+.05)];pp('#8e928b',f.map(q=>up(q,3)));const k=f.reduce((a,b)=>a[1]>b[1]?a:b);oval('#6d726c',k[0],k[1]-1,3,1.5)}
 // the shadow on the water, the far rail, the deck, the near rail
 pp('#0b2f3866',[iso(-.34,-R+.06),iso(.34,-R+.06),iso(.34,R+.1),iso(-.34,R+.1)])
 const rail=r=>{
 for(const q of [-.46,-.16,.16,.46]){const [x,y]=on_(q,r);line('#5a3e26',2.4,x,y+1,x,y-9)}
 for(const e of [8,4.5]){c.strokeStyle='#8a6238';c.lineWidth=1.7;c.beginPath();for(let k=0;k<=8;k++)c.lineTo(...on_(-.48+.96*k/8,r,e));c.stroke()}
 }
 rail(-R)
 for(let k=0;k<11;k++){const a=-.5+k/11,b=-.5+(k+.9)/11;pp(['#a98256','#9b7449','#b28c60','#94693f'][Math.floor(noise(own_(i)+k*7)*4)],[on_(a,-R),on_(b,-R),on_(b,R),on_(a,R)])}
 c.strokeStyle='#5b4128';c.lineWidth=2.4;c.beginPath();for(let k=0;k<=8;k++)c.lineTo(...on_(-.5+k/8,R,-1.5));c.stroke()
 rail(R)
 }
}
// a low drystone wall round the back of a stone house's garden
function wall(a,ww,hh){
 const run=(x0,y0,x1,y1)=>{
 const n=Math.round(Math.hypot(x1-x0,y1-y0)*6)
 for(let k=0;k<=n;k++){const f=k/n,[x,y]=P(x0+(x1-x0)*f,y0+(y1-y0)*f),r=noise(own_(a)+k*3.7);oval(['#8d918a','#a3a79c','#7b807a','#b5b6a8'][Math.floor(r*4)],x,y-2.5-r*1.4,4.2,3);oval('#c9cabb55',x-1,y-4.4-r*1.4,2.2,1)}
 }
 const X=ww/2-.1,Y=hh/2-.1
 run(-X,Y*.9,-X,-Y);run(-X,-Y,X*.9,-Y)
}
// the island people's outrigger, a woven sail over a dugout
// a pixel ship on one of its eight headings, flying the company's colours
function pixelShip(name,heading,color){
 const h=heading?.h||'downright',id=name+'-'+(heading?.flip&&leftOf[h]||h),a=art[id];c.save();c.translate(0,2.5);const place=pix(a);if(color)banner(...place(a.top,a.high),color);c.restore()
}
// A ship of the modelled style, bow the way she goes; color: of the pennant at her masthead, if she flies one
const BOW={downright:[0,1],down:[.5,.5],right:[3.5,1.5],up:[2.5,2.5],upright:[3,2]}
function modelShip(name,heading,t,color,still){
 const a=model_()&&little(name+(still?'-furled':''),0,BOW[heading?.h||'downright'][heading?.flip?1:0]);if(!a)return false
 c.save();c.translate(0,3);const [x,y]=pix(a)(a.top,0);if(color)M.pennant(c,x,y+3,17,7,color,t,x*.07,heading?.flip?-1:1,still?.6:1.1);c.restore();return true
}
function canoe(t,heading,moving){
 if(art.canoe?.px)return pixelShip('canoe',heading)
 if(modelShip('canoe',heading,t,null,!moving))return
 if(heading?.flip)c.scale(-1,1)
 const lift=heading?.h?.startsWith('up')?-1:heading?.h=='right'?0:1
 c.save();c.transform(1,lift*.32,0,1,0,0)
 oval('#0c45586d',0,2,25,5)
 line('#7a5230',2.4,-15,8,17,8);line('#8f6a42',1.6,-9,-2,-9,8);line('#8f6a42',1.6,8,-2,8,8)
 p('#5a3a22',-24,-7,-14,-3,14,-3,25,-8,18,3,-17,3);line('#a3703f',1.6,-24,-7,-14,-3,14,-3,25,-8)
 line('#4e3520',2,1,-3,3,-40)
 const b=moving?Math.sin(t*1.6)*1.5:0
 p('#d9b978',3,-42,-17+b,-14,-13,-8,2,-8);p('#c79f5a',3,-42,-7+b,-11,2,-8);line('#a14a34',1.4,-9+b*.5,-22,3,-24);line('#a14a34',1.4,-13+b*.7,-16,2,-17)
 c.restore()
}
function boat(t,color,trader){
 const s=trader?1.25:1
 at(0,0,s,()=>{
 oval('#0c45587d',0,1,25,7)
 p(trader?'#2f5a46':'#483428',-25,-9,1,-3,25,-10,13,0,-7,4,-20,0)
 line(trader?'#d9b45a':'#eea850',2,-24,-9,1,-4,24,-10)
 line('#523e2b',2,0,-5,0,-50)
 if(trader){line('#523e2b',2,-12,-6,-12,-40);p('#e8f0e6',-12,-37,-24,-14,-12,-12)}
 p(trader?'#d8eee8':'#f9eac4',-2,-45,-22,-15,-2,-11)
 p(trader?'#3aa6a0':'#ddbc88',0,-42,16,-30,20,-15,2,-12)
 p(trader?'#e8f6f2':'#fff5d7',0,-42,15,-31,15,-17,4,-17)
 p(color||'#ea5d35',0,-51,16,-49+Math.sin(t),0,-44)
 line('#dbfff5',1,-23,2,-14,5,-6,6)
 })
}
// heading: {h:'down'|'up'|'right'|'downright'|'upright', flip} from the last move; a heading
// without its own sprite falls back to the lower-right base sprite, mirrored by screen direction
const leftOf={downright:'downleft',right:'left',upright:'upleft'}
// boat: the smaller hull a company starts with; painted, it is the ship drawn smaller
function ship(t,color,trader,flip,heading,still=false,boat_=false){
 const id_=trader?'trader':boat_?'boat':'ship'
 // a ship that is not under way shows its furled-sail sheet when one is painted
 if(art.ship?.px)return pixelShip(id_+(still?'-furled':''),{...heading,flip:heading?heading.flip:flip},trader?null:color||'#ea5d35')
 if(modelShip(id_,heading||{h:'downright',flip},t,trader?null:color||'#ea5d35',still))return
 const hull=trader?'trader':'ship',base=still&&art[hull+'-furled']?hull+'-furled':hull
 if(heading)flip=heading.flip
 // a left-hand heading painted on a sheet is used as is; otherwise its right-hand twin is mirrored
 let h=heading?.h||'downright'
 if(flip&&leftOf[h]&&art[base+'-'+leftOf[h]]){h=leftOf[h];flip=false}
 const id=h!='downright'&&art[base+'-'+h]?base+'-'+h:base
 c.save();if(flip)c.scale(-1,1)
 if(art[id]){
 const a=art[id],fit=(byId[id]||byId[hull]).fit
 let x0,y0,dw,dh
 if(a.ref){
 // sheet cell: the sheet's one scale, hull placed where the base heading's hull sits
 const k=U*2*fit/a.ref.w,[rx,ry]=a.ref.anchor,px=(rx-a.ref.w/2)*k,py=8-(a.ref.h-ry)*k
 dw=a.w*k;dh=a.h*k;x0=px-a.anchor[0]*k;y0=py-a.anchor[1]*k
 }else{dw=U*2*fit;dh=dw*a.h/a.w;x0=-dw/2;y0=8-dh}
 c.drawImage(a.img,x0,y0,dw,dh)
 if(!trader){
 const [fx,fy]=(!a.ref&&byId[id]?.flag)||[a.top??.5,0],x=x0+fx*dw,y=y0+fy*dh
 M.pennant(c,x,y+6,17,7,color||'#ea5d35',t,x*.07,flip?-1:1,still?.6:1.1)
 }
 c.restore();return
 }
 boat(t,color,trader);c.restore()
}

// A trading cart on the road: heading as a ship's (roads run along the tiles, so it looks one of four ways), still:
// it stands. Painted, it is the pony cart of the hauliers, larger
function wagon(t,color,heading,still){
 const h=heading||{h:'downright'},name='wagon'+(still?'-furled':'')
 if(art[name+'-downright']?.px)return pixelShip(name,h,color)
 if(modelShip('wagon',h,t,color,still))return
 const up_=h.h.startsWith('up');cart(c,(up_?'up':'down')+(h.flip?'left':'right'),!still,1,still?0:t*2.4%1)
 line('#5a3e26',1.6,h.flip?9:-9,-6,h.flip?9:-9,-34);M.pennant(c,h.flip?9:-9,-31,15,7,color,t,1,h.flip?-1:1,still?.6:1.1)
}

// every heading of a ship side by side, each on its own sea tile: for checking a sprite sheet
// (in the game tab: (await import("/art/js/board/island.mjs")).headingsPreview(canvas))
export function headingsPreview(canvas,trader=false){
 c=canvas.getContext('2d');c.fillStyle='#153747';c.fillRect(0,0,canvas.width,canvas.height)
 const list=[['down'],['downright'],['right'],['upright'],['up'],['upright',1],['right',1],['downright',1]]
 list.forEach(([h,flip],k)=>at(70+k*130,canvas.height-60,1,()=>{tile('#247e92',7,41);tile('#42aaac',0,41);ship(0,'#ea5d35',trader,!!flip,{h,flip:!!flip})}))
}

// --- menu icons -----------------------------------------------------------------
function icon(canvas,n,rot=0,style=null){
 const boat_=n=='boat',cart_=n=='wagon';if(boat_||cart_)n='ship'
 c=canvas.getContext('2d');c.clearRect(0,0,canvas.width,canvas.height)
 if(simple_()&&n!='road'){
 const id=n=='ship'?(cart_?'wagon':boat_?'boat':'ship'):n=='fishery'||n=='pearler'?'fishery-pier':n=='house'?'house-0':n=='stonehouse'?'house-0-b':n=='logger'?'logger-pine':n,a=pixel(buildings[id]?.joins?id+'-5':id,n=='ship'?1:rot%4),k=Math.min(2,(canvas.width-4)/a.w,(canvas.height-4)/a.h)
 c.imageSmoothingEnabled=k<1||!!a.hand;c.imageSmoothingQuality='high';c.drawImage(a.img,Math.round((canvas.width-a.w*k)/2),Math.round((canvas.height-a.h*k)/2),a.w*k,a.h*k);return
 }
 if(crafted_(n)&&n!='road'&&n!='ship'){ // empty until it is painted; then ui.mjs draws the menu again
  const a=art[modelled(n=='stonehouse'?'house-0-b':n=='house'?'house-0':n=='logger'?'logger-pine':n=='pearler'||n=='fishery'?'fishery-pier':buildings[n].joins?n+'-5':n,style,0,null,rot%4,true)]?.views[rot%4];if(!a)return
  const k=Math.min((canvas.width-4)/a.w,(canvas.height-4)/a.h);c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(a.img,(canvas.width-a.w*k)/2,(canvas.height-a.h*k)/2,a.w*k,a.h*k);return
 }
 const [w,h]=n=='ship'?[1,1]:size(n,rot),span=(w+h)*U
 let z=canvas.width/(span*1.25),y=canvas.height*.8-span/4*z
 // Fit tall painted sprites, including their masts, inside the menu canvas.
 let id=n=='fishery'&&art['fishery-pier']?'fishery-pier':n=='house'?'house-0':n=='stonehouse'&&art['house-0-b']?'house-0-b':n=='logger'?'logger-pine':painted(n)
 const own=n=='stonehouse'?style+'/house-0-g':style+'/'+id;if(style&&art[own])id=own;else style=null
 S=null;pinned=0
 if(art[id]){
 const dw=span*byId[id].fit,rotor=n=='mill'&&art['mill-sails']&&byId['mill-sails']
 const frame=art[id].views?.[rot%4]||art[id]
 const dh=Math.max(dw*frame.h/frame.w,rotor?span*(rotor.hubHeight+rotor.fit/2):0)
 z=Math.min(z,(canvas.width-4)/dw,(canvas.height-4)/dh)
 y=canvas.height/2+(dh/2-(n=='ship'?8:span/4))*z
 }
 at(canvas.width/2,y,z,()=>{
 if(cart_)return wagon(0,'#e0703a',null,true)
 if(n=='ship')return ship(0,'#e0703a',false,false,null,false,boat_)
 if(n=='road'){tile('#a7ba66');p('#efd291',-30,-5,-10,-15,30,5,10,15);return}
 c.save();c.scale(1,1);for(let a=0;a<w;a++)for(let b=0;b<h;b++){const [x,y]=P(a-(w-1)/2,b-(h-1)/2);at(x,y,1,()=>tile('#9ac25d'))}c.restore()
 const o={n,rot,tier:0,pop:4,fund:{}}
 // the menu shows the fishery's hut as painted; on the board it stands at the head of a pier
 if(n=='fishery'&&art.fishery)sprite('fishery',w,h,false,{snap:true});else drawBuilding(n=='stonehouse'?{...o,n:'house',lv:2}:o,0,0,'#e0703a',{style})
 })
 pinned=null
}


// Zoomed far out there are thousands of tiles on screen, and nobody can see a tree sway. Below
// FAR (a little higher in a big window, which holds more tiles) the still world (ground, shore, woods,
// mountains, buildings) is therefore painted once into square pieces, kept, and pasted; only what changed is
// painted again, a little each frame. Above it the glitter on the sea and the sway of the trees fade in.
// Pieces are painted at the scale BASE; those of a view from farther off are put together from four finer ones
// each, so that one new house costs one small piece and not a quarter of the world. While you look at a town
// from close by, the rest of the world is painted ahead (ahead), so that rising finds it ready.
const FAR=.5,FULL=5000,LIVELY=.45,PIECE=512,BASE=.64 // FULL: tiles on screen that are still drawn one by one
const farAt=(w,h)=>quality.style=='simple'?FAR:Math.min(.7,Math.max(FAR,Math.sqrt(w*h/1600/FULL)))
const pieces=new Map() // turn, scale, column, row → {cv, sig: what it shows, rev, part and seen: of each quarter, holes}
let revs=0,sigs=new Map(),sigsOf=null,sigsN=-1,room=0
const pieceRoom=()=>Math.max(quality.style=='simple'?80:170,room)
// tiles whose middle lies in a box of board units (tile (x, y) stands at ((x − y)·U, (x + y)·U/2)),
// back to front
function tilesIn(x0,y0,x1,y1){
 const out=[],r0=Math.max(0,Math.ceil(y0/(U/2))),r1=Math.min(W+H-2,Math.floor(y1/(U/2)))
 for(let r=r0;r<=r1;r++){
 let c0=Math.max(Math.ceil(x0/U),-r,r-2*(H-1)),c1=Math.min(Math.floor(x1/U),r,2*(W-1)-r);if((c0+r)&1)c0++
 for(let k=c0;k<=c1;k+=2)out.push((r-k)/2*W+(r+k)/2)
 }
 return out
}
// the still world of one box of the board, in the current drawing units; near_ fills the list of
// things that move or must sort with moving things instead of drawing them
function stillGround(s,F,list){
 const {pos,z}=F,{D,crop}=prep_,simple=quality.style=='simple'
 if(simple){
 crisp(F.z*c.getTransform().a*1.25>.98)
 // the sea lies a little lower than the land: three depths of water, then meadow with its bank
 const far=z*c.getTransform().a<.36,deep=[[],[],[]]
 for(const q of list)if(q.g=='~')deep[depth_(s,q.i)].push(q)
 const shore=list.filter(q=>q.g!='~'&&q.g!='?'&&near(q.i).some(j=>s.t[j]=='~')) // water runs under the banks
 deep.forEach((l,d)=>{if(d==2)l=l.concat(shore);if(!l.length)return;c.fillStyle=seas[d];c.beginPath();for(const {x,y} of l){const a=41*z,Y=y+SEA*z;c.moveTo(x,Y-a/2);c.lineTo(x+a,Y);c.lineTo(x,Y+a/2);c.lineTo(x-a,Y)}c.fill()})
 if(!far)deep.forEach((l,d)=>{for(const {x,y,i} of l)at(x,y,z,()=>{c.translate(0,SEA);pix(pixel('px-sea',d*2+(noise(own_(i))>.5)))})})
 if(far){c.fillStyle='#8bb854';c.beginPath()
 for(const {x,y,g} of list)if(g!='~'&&g!='?'){const a=41*z;c.moveTo(x,y-a/2);c.lineTo(x+a,y);c.lineTo(x,y+a/2);c.lineTo(x-a,y)}
 c.fill()}
 // (all the grass first: a tile's own hangs a little over the one behind it, and would cover the end of its road)
 if(!far)for(const {x,y,g,i} of list)if(g!='~'&&g!='?')at(x,y,z,()=>{tile('#8bb854',0,41);pix(pixel('px-grass',Math.floor(noise(own_(i))*4)))})
 for(const {x,y,i} of list)if(barren(s,D,i)){if(!far)at(x,y,z,()=>scree(s,D,i));else{const a=41*z;c.fillStyle='#8d918b';c.beginPath();c.moveTo(x,y-a/2);c.lineTo(x+a,y);c.lineTo(x,y+a/2);c.lineTo(x-a,y);c.fill()}}
 for(const {x,y,g,i} of list)if(g!='~'&&g!='?'&&(crop.has(i)||s.roads[i]||prep_.stubs.has(i)))at(x,y,z,()=>{
 if(crop.has(i))field(crop.get(i),i,F.t)
 if(s.roads[i]&&g!='=')road(i,s);else under(i)
 })
 rivers(s,F,list)
 return
 }
 // painted: grass on land and under every coastal sea tile (the coast grows out over those),
 // then the sea, beaches and fog (terrain.mjs) on top
 for(const {x,y,g,i} of list)if(g!='~'||T.coastal(s,i,W,H))at(x,y,z,()=>{
 if(art[grassOf(i)])meadow(i);else plain(i)
 if(g=='~'||g=='?')return
 if(crop.has(i))field(crop.get(i),i,F.t)
 if(s.roads[i]&&g!='=')road(i,s);else under(i)
 })
 for(const {x,y,i} of list)if(barren(s,D,i))at(x,y,z,()=>scree(s,D,i))
 F.sea()
 rivers(s,F,list)
 // beach props (art.mjs shore-*) on about one open coastal tile in four, out on the sand beyond its edge
 const props=shoreProps(),q=F.turn
 if(props.length)for(const {x,y,g,i} of list){
 if(g!='.'||D.occ[i]>=0||s.roads[i]||crop.has(i)||noise(own_(i)*13.7)>.16||near(i).some(j=>D.occ[j]>=0||s.t[j]=='='||landings(s).has(j)))continue
 let dx=0,dy=0;for(const j of side(i))if(s.t[j]=='~'){const [a,b]=xy(j),[p0,q0]=xy(i);dx+=a-p0;dy+=b-q0}
 if(!dx&&!dy)continue
 const n=Math.hypot(dx,dy),id=props[Math.floor(noise(own_(i)*5.1)*props.length)],a=art[id],dw=U*2*(byId[id].fit||.3),dh=dw*a.h/a.w
 // the shoreline is known in real tiles: ask there
 const [tx,ty]=unspin(q,...xy(i)),[ux,uy]=spinDir((4-q)%4,dx/n,dy/n),out=T.beach(W,H,tx,ty,ux,uy);if(out==null)continue
 at(x+z*U*(dx-dy)/n*out,y+z*U*(dx+dy)/n*out/2,z,()=>{if(small(id,Math.floor(noise(own_(i)*9.1)*6),anySide(i)))return;c.save();if(noise(own_(i)*9.1)>.5)c.scale(-1,1);c.drawImage(a.img,-dw/2,4-dh,dw,dh);c.restore()})
 }
}
const SEA=5,seas=['#1d5681','#2c86a3','#55b6b7'] // board units from the meadow down to the water in the simple style, and its paints
// flat grass, until the meadow is painted
const inPicture=(s,i)=>s.t[i]!='?'||T.hazy(s,i,W,H)
// The meadow. Every tile ends in the same green, so that no seam shows; lighter and darker swells, tufts and a few
// flowers lie well inside it.
function plain(i){
 i=own_(i)
 tile('#97c05b',0,41)
 for(let j=0;j<3;j++){
  const u=(noise(i*2.3+j*41)-.5)*.5,w=(noise(i*7.9+j*17)-.5)*.5,x=(u-w)*41,y=(u+w)*20.5,r=15+noise(i+j*29)*7,dark=noise(i*3.3+j*7)>.55
  c.save();c.translate(x,y);c.scale(1,.5);const g=c.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,dark?'#7fae4d55':'#b4d06c55');g.addColorStop(1,dark?'#7fae4d00':'#b4d06c00');c.fillStyle=g;c.beginPath();c.arc(0,0,r,0,7);c.fill();c.restore()
 }
 for(let j=0;j<7;j++){
  const u=noise(i+j*83)*.86-.43,w=noise(i*10+j)*.86-.43,x=(u-w)*41,y=(u+w)*20.5,h=2+noise(i*3+j)*2,col=j%3?'#7aa84c':'#aecb66'
  line(col,.9,x-1.6,y,x-2.4,y-h*.8);line(col,.9,x,y,x+.2,y-h);line(col,.9,x+1.5,y,x+2.5,y-h*.75)
 }
 if(noise(i*4.9)>.72)for(let j=0;j<3;j++){const u=(noise(i*6+j*5)-.5)*.7,w=(noise(i*8+j*3)-.5)*.7;oval(['#f7f1d8','#f0cf5a','#e9c3d4'][Math.floor(noise(i*1.3)*3)],(u-w)*41,(u+w)*20.5,1.1,.9)}
}
// Bare gray rock, the ground under every mountain: one that is still being painted then looks like a mountain's foot,
// not like a meadow to build on. Its rim runs out in stones over the grass beside it. A modelled mountain brings its
// own foot, painted to run into the grass, so there the rock goes when it arrives
let runAt=null,runAtOf=null
function barren(s,D,i){
 if(!'^*'.includes(s.t[i])||D.occ[i]>=0||s.roads[i])return false
 if(runAtOf!==runs){runAtOf=runs;runAt=new Map();for(const [a,r] of runs)for(const j of r.tiles)runAt.set(j,a)}
 const a=runAt.get(i),r=runs.get(a);return !(r?summit3(s,...xy(a),r.w,r.h):summit3(s,...xy(i),1,1))
}
// a flat stone; in the Simple style of the same square dots as its grass
function pebble(f,x,y,r){if(!simple_())return oval(f,x,y,r,r*.55);const d=v=>Math.round(v/1.4)*1.4;c.fillStyle=f;c.fillRect(d(x-r),d(y),d(r*2),1.4);c.fillRect(d(x-r)+1.4,d(y)-1.4,d(r*2)-2.8,1.4)}
function scree(s,D,i){
 const [x,y]=xy(i),open=[[1,0],[0,1],[-1,0],[0,-1]].map(([a,b])=>{const j=at_(x+a,y+b);return j>=0&&!'^*'.includes(s.t[j])}),e=k=>open[k]?.44:.52 // +x, +y, −x, −y
 const Q=(a,b)=>[(a-b)*U,(a+b)*U/2],sh=['#8d918b','#94978f','#888c88'][Math.floor(noise(own_(i)*3.1)*3)]
 c.fillStyle=sh;c.beginPath();for(const [a,b] of [[-e(2),-e(3)],[e(0),-e(3)],[e(0),e(1)],[-e(2),e(1)]])c.lineTo(...Q(a,b));c.closePath();c.fill()
 for(let j=0;j<7;j++){const a=noise(own_(i)+j*83)-.5,b=noise(own_(i)*10+j)-.5,[X,Y]=Q(a*.9,b*.9),r=2+noise(own_(i)*7+j)*4;pebble('#5f656166',X+1,Y+1.4,r);pebble(j%2?'#a9aca4':'#7c817d',X,Y,r)}
 open.forEach((o,k)=>{if(o)for(let j=0;j<4;j++){const t=noise(own_(i)*5+j*7+k)-.5,d=.4+noise(own_(i)*9+j+k*3)*.13,[X,Y]=k==0?Q(d,t):k==1?Q(t,d):k==2?Q(-d,t):Q(t,-d),r=1.8+noise(own_(i)+j*3+k*11)*3.4;pebble(j%2?'#9a9d95':'#848984',X,Y,r)}})
}
const veils=new Map() // mountains that are see-through just now
// woods, mountains, animals, bridges and buildings as sortable objects
function stillObjects(s,F,list,{reached=new Map(),ring=-1,still=false}={}){
 const {pos,visible,t}=F,{D,crop}=prep_,objs=[],simple=quality.style=='simple',pigs=new Set() // the wood tiles a pig roots about in
 mountains(s)
 for(const {x,y,g,i} of list){
 const [tx,ty]=xy(i)
 if(g=='='&&s.roads[i]){objs.push({d:tx+ty-.3,b:[tx,ty,tx+1,ty+1],x,y,fn:()=>bridge(i,s)});continue}
 if(D.occ[i]>=0||s.roads[i])continue
 if(g=='T')objs.push({d:tx+ty,b:[tx,ty,tx+1,ty+1],x,y,fn:()=>wood(i,s,pigs.has(i)?t:null)})
 else if(g=='*'||g=='^'&&!inRun.has(i)){const top=summit3(s,tx,ty,1,1);if(top!==null)objs.push({d:tx+ty,b:[tx,ty,tx+1,ty+1],x,y,fn:()=>top?pix(top):ridge(i,s,1,g=='*')})}
 const kind=herds[crop.get(i)];if(kind)for(const k of [0,1])if(fenced(i,k)&&stands(i,k))objs.push({d:tx+ty-.6,b:k?[tx,ty,tx,ty+1]:[tx,ty,tx+1,ty],x,y,tall:1,fn:()=>fence(k)})
 if(kind&&noise(own_(i)*6.7)<(kind=='cow'?.6:.72))objs.push({d:tx+ty,b:[tx,ty,tx+1,ty+1],x,y,fn:()=>graze(kind,i,t)})
 }
 for(const [i,L] of landings(s)){const [tx,ty]=xy(i),[x,y]=pos(tx,ty);if(visible(x,y)&&s.t[i]=='~')objs.push({d:tx+ty,b:[tx,ty,tx+1,ty+1],x,y,fn:()=>ashore(L)})}
 for(const [a,r] of runs){
 const [ax,ay]=xy(a),[x,y]=pos(ax+(r.w-1)/2,ay+(r.h-1)/2)
 if(visible(x,y))objs.push({d:ax+r.w-1+ay+r.h-1,b:[ax,ay,ax+r.w,ay+r.h],tall:r.w*r.h>4?r.w*7:8,x,y,fn:()=>{const veil=1-.7*(F.behind?.(ax,ay,r,x,y)||0);c.globalAlpha*=veil;const top=summit3(s,ax,ay,r.w,r.h);if(top)pix(top);else if(top===undefined)sprite(r.id,r.w,r.h,r.w==r.h?noise(own_(a))>.5:r.h>r.w,{stone:r.stone,tall:r.tall*(.94+noise(own_(a)*1.3)*.12)});c.globalAlpha/=veil}})
 }
 dressUp(s)
 for(const [a,b] of Object.entries(s.b)){
 const [ww,hh]=size(b.n,b.rot),[ax,ay]=xy(+a),[x,y]=pos(ax+(ww-1)/2,ay+(hh-1)/2)
 if(!visible(x,y))continue
 if(b.n=='pigfarm')sty(s,D,+a,ww,hh,F,objs,pigs)
 const fn=()=>{if(b.n=='house'&&b.lv>1&&b.tier<2&&!simple&&worn(+a)!==''&&!solid_(worn(+a)))wall(+a,ww,hh);drawBuilding(b,+a,t,F.col(+a),{dressed:true,still})},r=reached.get(+a),edge=()=>{if(!simple)verge(s,D,+a,ww,hh)}
 objs.push({d:ax+ww-1+ay+hh-1+.1,b:[ax,ay,ax+ww,ay+hh],x,y,fn:+a===ring?()=>{tint(fn,'#ffd86a66',(ww+hh)*U);edge()}:r==null?()=>{fn();edge()}:()=>{tint(fn,r?'#62e87280':'#ff584480',(ww+hh)*U);edge()}})
 }
 return objs
}
// one piece of the still world: box (cx, cy) of the grid at scale l (device pixels per board unit)
const blank=old=>{if(old)return old.cv;const cv=document.createElement('canvas');cv.width=cv.height=PIECE;return cv}
const keep=(key,P)=>{pieces.delete(key);pieces.set(key,P);while(pieces.size>pieceRoom())pieces.delete(pieces.keys().next().value)}
function bake(s,F,l,cx,cy,sig){
 const t0=performance.now(),key=[F.turn,l,cx,cy].join(),cv=blank(pieces.get(key))
 const main=c,side_=PIECE/l,X0=cx*side_,Y0=cy*side_,was=clock
 c=cv.getContext('2d');c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.globalCompositeOperation='source-over'
 c.fillStyle=quality.style=='simple'?'#101d21':T.FOG_CSS;c.fillRect(0,0,PIECE,PIECE);clock=0
 const pos=(x,y)=>[((x-y)*U-X0)*l,((x+y)*U/2-Y0)*l]
 const G={...F,pos,z:l,t:0,behind:null,visible:(x,y)=>x>-260*l&&x<PIECE+260*l&&y>-80*l&&y<PIECE+560*l,sea:()=>T.lay(c,s.src||s,W,H,F.turn,l*U,-X0*l,(-Y0-U/2)*l)}
 const list=tilesIn(X0-90,Y0-60,X0+side_+90,Y0+side_+60).filter(i=>inPicture(s,i)).map(i=>{const [x,y]=pos(...xy(i));return {x,y,g:s.t[i],i}})
 const tall=tilesIn(X0-120,Y0-60,X0+side_+120,Y0+side_+200).filter(i=>s.t[i]!='?').map(i=>{const [x,y]=pos(...xy(i));return {x,y,g:s.t[i],i}})
 try{
 stillGround(s,G,list)
 for(const ob of depthOrder(stillObjects(s,G,tall,{still:true})))at(ob.x,ob.y,l,ob.fn)
 }finally{c=main;clock=was}
 keep(key,{cv,sig,rev:++revs,holes:false})
 stats.baked++;stats.ms=performance.now()-t0
}
// what a piece should show, as a number; 0: nothing anybody has seen
const whole_=l=>l>=BASE*.999||quality.style=='simple' // painted as it is, not put together
function sigOf(s,F,l,cx,cy){
 const n=stillArt()+coming.n*4096+coming.peaks*7;if(sigsOf!==s||sigsN!==n){sigsOf=s;sigsN=n;sigs.clear()}
 const key=[F.turn,l,cx,cy].join();let k=sigs.get(key);if(k!==undefined)return k
 if(whole_(l)){ // what lies in and just around it, tall things from below included
  const look=looks_(s,prep_),e=PIECE/l;let some=false;k=stillArt()*7+(quality.style=='simple'?1:0)
  for(const i of tilesIn(cx*e-120,cy*e-60,(cx+1)*e+120,(cy+1)*e+200)){k=Math.imul(k,31)+look[i]|0;if(s.t[i]!='?')some=true}
  k=some?k||1:0
 }else{k=0;let some=false;for(let q=0;q<4;q++){const m=sigOf(s,F,l*2,cx*2+(q&1),cy*2+(q>>1));if(m)some=true;k=Math.imul(k,31)+m|0}k=some?k||1:0}
 sigs.set(key,k);return k
}
// how much of a piece is there to be put together
const ready=(s,F,l,cx,cy)=>!sigOf(s,F,l,cx,cy)||pieces.has([F.turn,l,cx,cy].join())?1:whole_(l)?0:[0,1,2,3].reduce((t,q)=>t+ready(s,F,l*2,cx*2+(q&1),cy*2+(q>>1))/4,0)
// bring a piece up to date for as long as there is time (at least one is painted a frame). True: it is whole
let spent=0 // pieces painted in this frame
function make(s,F,l,cx,cy,until){
 const sig=sigOf(s,F,l,cx,cy),key=[F.turn,l,cx,cy].join();let P=pieces.get(key)
 if(!sig&&!P||P&&P.sig===sig)return true
 if(whole_(l)){if(spent&&performance.now()>until)return false;spent++;bake(s,F,l,cx,cy,sig);return true}
 // Nothing to put together yet: a quick picture of the whole, for its quarters to be laid over one by one
 if(!P&&ready(s,F,l,cx,cy)<.6){if(spent&&performance.now()>until)return false;spent++;bake(s,F,l,cx,cy,null);Object.assign(pieces.get(key),{seen:[],part:[0,0,0,0]});return false}
 if(!P?.seen)P={cv:blank(P),sig:null,rev:0,seen:[],part:[],holes:true}
 let all=true;const g=P.cv.getContext('2d'),H_=PIECE/2
 for(let q=0;q<4;q++){
  const a=q&1,b=q>>1,x=cx*2+a,y=cy*2+b,m=sigOf(s,F,l*2,x,y);if(P.seen[q]===m)continue
  const done=!m||make(s,F,l*2,x,y,until),K=m?pieces.get([F.turn,l*2,x,y].join()):null
  if(!done)all=false;if(m&&(!K||K.holes&&P.part[q]!=null)||K&&K.rev===P.part[q]){if(done)P.seen[q]=m;continue}
  g.clearRect(a*H_,b*H_,H_,H_)
  if(K)g.drawImage(K.cv,0,0,PIECE,PIECE,a*H_,b*H_,H_,H_);else{g.fillStyle=T.FOG_CSS;g.fillRect(a*H_,b*H_,H_,H_)}
  P.part[q]=K?K.holes?null:K.rev:0;if(done)P.seen[q]=m;P.rev=++revs
 }
 P.holes=[0,1,2,3].some(q=>P.part[q]==null);if(all)P.sig=sig
 keep(key,P);return all
}
// the world's pieces that are missing, painted one at a time while nothing else happens
let calm_={at:0,sig:'',last:0}
function ahead(s,F,o){
 const now=performance.now(),sig=[F.v.x,F.v.y,F.v.zoom,F.turn].join()
 if(sig!=calm_.sig){calm_.sig=sig;calm_.at=now}
 if(o.held||now-calm_.at<400||now-calm_.last<Math.max(90,stats.ms*5)||awaited())return
 if(pieces.size>=pieceRoom()&&pieces.keys().next().value.startsWith(F.turn+','))return // full of this side of the world: painting more would push out what is needed
 calm_.last=now;const e=PIECE/BASE,u=(F.v.x-F.v.y)*U/e-.5,v=(F.v.x+F.v.y)*U/2/e-.5;let best=null,bd=1e9
 for(let cy=-1;cy*e<(W+H)*U/2;cy++)for(let cx=Math.floor(-H*U/e);cx*e<W*U;cx++){
  const d=Math.hypot(cx-u,cy-v);if(d<bd&&!pieces.has([F.turn,BASE,cx,cy].join())&&sigOf(s,F,BASE,cx,cy)){bd=d;best=[cx,cy]}
 }
 stats.ahead=!!best;if(best)return bake(s,F,BASE,...best,sigOf(s,F,BASE,...best))
 // all of them there: the views from farther off, put together from them
 const far=PIECE/.08;spent=0
 for(let cy=-1;cy*far<(W+H)*U/2;cy++)for(let cx=Math.floor(-H*U/far);cx*far<W*U;cx++){const k=sigOf(s,F,.08,cx,cy);if(k&&pieces.get([F.turn,.08,cx,cy].join())?.sig!==k){stats.ahead=true;make(s,F,.08,cx,cy,now+15);return}}
}
// paste the still world for the view, painting pieces that are missing or out of date for as long
// as a frame can spare; until then the nearest coarser or finer piece stands in, or the bare coast
let piecesOf=''
function pasteWorld(s,F,w,h,d,held){
 const zd=F.z*d*(d>1.4&&quality.style!='simple'?.8:1);let l=.08;while(l<zd*.999)l*=2 // on a fine screen nobody sees a piece a little enlarged
 const [ox,oy]=[(F.v.x-F.v.y)*U-w/2/F.z,(F.v.x+F.v.y)*U/2-h/2/F.z],side_=PIECE/l,scr=side_*F.z // a piece on screen
 const todo=[],show=[],P_=(k,x,y)=>pieces.get([F.turn,k,x,y].join())
 for(let cy=Math.floor(oy/side_);cy*side_<oy+h/F.z;cy++)for(let cx=Math.floor(ox/side_);cx*side_<ox+w/F.z;cx++){
 const sig=sigOf(s,F,l,cx,cy),P=P_(l,cx,cy);if(!sig&&!P)continue
 const spot={cx,cy,key:[F.turn,l,cx,cy].join(),sig,x:(cx*side_-ox)*F.z,y:(cy*side_-oy)*F.z}
 if(P?.sig!==sig){spot.missing=!P||P.holes;todo.push(spot)}
 show.push(spot)
 }
 room=show.length+40
 const t0=performance.now(),mid=q=>Math.hypot(q.x+scr/2-w/2,q.y+scr/2-h/2)
 todo.sort((a,b)=>!!b.missing-!!a.missing||mid(a)-mid(b));spent=0
 for(const q of todo){if(spent&&performance.now()-t0>(q.missing&&!held?45:22))break;make(s,F,l,q.cx,q.cy,t0+(q.missing&&!held?45:22))}
 const paste=(P,sx,sy,sw,x,y,size_)=>{const g=1/d,X=Math.round(x*d)*g,Y=Math.round(y*d)*g;c.drawImage(P.cv,sx,sy,sw,sw,X,Y,Math.round((x+size_)*d)*g-X,Math.round((y+size_)*d)*g-Y)}
 // a coarser piece that has this one's place in it
 const over=q=>{for(let k=1;l/2**k>.07;k++){const n=2**k,A=P_(l/n,q.cx>>k,q.cy>>k);if(A&&!A.holes)return ()=>paste(A,(q.cx&n-1)*PIECE/n,(q.cy&n-1)*PIECE/n,PIECE/n,q.x,q.y,scr)}return null}
 for(const q of show){const P=pieces.get(q.key);q.under=P&&!P.holes?null:over(q);q.bare=!q.under&&!(P&&!P.holes)}
 const lost=show.filter(q=>q.bare);stats.shown=show.length;stats.bare=lost.length;stats.due=todo.filter(q=>pieces.get(q.key)?.sig!==q.sig).length
 if(lost.length&&simple_()){c.fillStyle=seas[0];for(const q of lost)c.fillRect(q.x-1,q.y-1,scr+2,scr+2)}
 else if(lost.length){
 c.save();const E=(x,y)=>F.pos(x,y);c.beginPath();for(const [x,y] of [[-.4,-.4],[W-.6,-.4],[W-.6,H-.6],[-.4,H-.6]])c.lineTo(...E(x,y));c.closePath();c.fillStyle='#a4b752';c.fill();c.restore()
 F.sea()
 }
 for(const q of show){
 q.under?.()
 const P=pieces.get(q.key)
 if(P){pieces.delete(q.key);pieces.set(q.key,P);paste(P,0,0,PIECE,q.x,q.y,scr)}
 else if(q.bare)for(const a of [0,1])for(const b of [0,1]){const D=P_(l*2,q.cx*2+a,q.cy*2+b);if(D)paste(D,0,0,PIECE,q.x+a*scr/2,q.y+b*scr/2,scr/2)}
 }
}

// The little waves move so slowly that twelve pictures a second are plenty: they lie on a sheet of their own.
let foam=null,foamZ=0
function water(s,F,list,lively,X0,Y0,w,h,d){
 const z=F.z,t=F.t,M_=60,put=(dx,dy)=>{
  const bright=new Path2D,dim=new Path2D,shine=[]
  for(const {x,y,g,i} of list)if(g=='~'&&y<h+30+M_&&(lively>.6||noise(own_(i)*2.9)<lively+.3)&&T.openness(s,i,W,H)){
   const X=x+dx,Y=y+dy
   for(let j=0;j<3;j++){const a=noise(own_(i)+j*718),b=X+((a-.5)*35+Math.sin(t+i+j)*3)*z,m=Y+(7+(noise(own_(i)*7+j)-.5)*15)*z,q=a>.7?bright:dim;q.moveTo(b-6*z,m);q.lineTo(b,m+z);q.lineTo(b+6*z,m-z)}
   if(lively>.5)shine.push([X,Y,noise(own_(i)*3.3)])
  }
  c.lineWidth=1.3*z;c.strokeStyle='#d8fff638';c.stroke(dim);c.strokeStyle='#d8fff680';c.stroke(bright)
  for(const [x,y,seed] of shine)if(M.glints(t,seed))at(x,y,z,()=>M.glint(c,t,seed))
 }
 if(z!==foamZ){foamZ=z;c.save();c.globalAlpha=lively;put(0,0);c.restore();return}
 const now=performance.now(),key=[(s.src||s).id,F.turn,z,w,h,d].join()
 if(foam?.key!==key||now-foam.at>80||Math.abs(X0-foam.X0)>M_-2||Math.abs(Y0-foam.Y0)>M_-2){
  const cv=foam?.cv||document.createElement('canvas'),W2=Math.round((w+2*M_)*d),H2=Math.round((h+2*M_)*d),main=c;if(cv.width!=W2||cv.height!=H2){cv.width=W2;cv.height=H2}
  c=cv.getContext('2d');c.setTransform(d,0,0,d,0,0);c.globalAlpha=1;c.clearRect(0,0,w+2*M_,h+2*M_);try{put(M_,M_)}finally{c=main}
  foam={cv,key,at:now,X0,Y0}
 }
 c.save();c.globalAlpha=lively;c.drawImage(foam.cv,Math.round((X0-foam.X0-M_)*d)/d,Math.round((Y0-foam.Y0-M_)*d)/d,foam.cv.width/d,foam.cv.height/d);c.restore()
}

// the ground under the window, kept as one picture (view.mjs)
const ground=(s,F,X0,Y0,w,h,d)=>floor({c,s,pos:F.pos,z:F.z,X0,Y0,w,h,d,n:stillArt(),key:[(s.src||s).id,quality.style,F.turn,F.z,w,h,d].join(),back:sky(),look:()=>(looks_(s,prep_),prep_.soil),
 tiles:(mw,mh)=>{const z=F.z,x0=(-mw-X0)/z,y0=(-mh-Y0)/z;return tilesIn(x0-120,y0-60,x0+(w+2*mw)/z+120,y0+(h+2*mh)/z+60).filter(i=>inPicture(s,i))},
 draw:(ctx,list,pos,mw,mh)=>{const main=c,z=F.z;c=ctx;try{stillGround(s,{...F,pos,sea:()=>T.lay(c,s.src||s,W,H,F.turn,z*U,X0+mw,Y0+mh-z*U/2)},list.map(i=>{const [x,y]=pos(...xy(i));return {x,y,g:s.t[i],i}}))}finally{crisp(false);c=main}}})
// the island seen from the side, inside view.mjs's paint, which hands over all it worked out (E)
let late=null // what ahead() goes on with once the labels are drawn
function islands(E){
 const {s,v,t,o,w,h,d,z,u,X0,Y0,D,far,pos,posI,visible,whole,steps,col,ghost,gset,fset,rset,route,plan,pset,blink,hue,near_,reached,shared,borders,boxed,shipXY,traderXY,sz}=E
 frames++;c=E.c;clock=t;S=s;prep_=prepare(s)
 // how lively the water and the trees are at this height: 0 far out, 1 close by
 const lively=Math.max(0,Math.min(1,(z-farAt(w,h))/LIVELY))
 // Islands view: ground, then objects back to front
 const simple=quality.style=='simple',turn=v.turn||0
 // A mountain standing between you and the tile you point at turns see-through: when you hold a tool or point at
 // a building, and then for as long as you stay anywhere behind it. It fades both ways, waits before it comes
 // back, and holds still while the map is being dragged, so it never jumps into view.
 const [vx,vy]=v.over>=0?xy(v.over):[-1,-1],[sx,sy]=vx<0?[0,0]:pos(vx,vy),keen=vx>=0&&!!(ghost||plan||o.tooled||derive(s).occ[v.over]>=0)
 const behind=(ax,ay,r,x,y)=>{
  const key=ax+','+ay+','+turn;let q=veils.get(key);const soft=(d,m)=>Math.max(0,Math.min(1,d/m+1)) // 1 inside the old box, down to 0 a margin outside it
  const hw=(r.w+r.h)*U*.5*z,up=(r.w+r.h)*U*r.tall*z,there=vx>=0&&vx+vy<ax+ay+r.w+r.h-2&&!(vx>=ax&&vy>=ay&&vx<ax+r.w&&vy<ay+r.h)?soft(hw-Math.abs(sx-x),hw*.4+20)*soft(sy-y+up,up*.2+20):0
  if(!q){if(!there||!keen)return 0;veils.set(key,q={})}
  const k=M.veil(q,t,there,keen,o.held);if(!k&&!q.to)veils.delete(key);return k
 }
 const F={behind,pos,z,t,visible,col,turn,v,sea:()=>T.draw(c,s.src||s,W,H,v,z,u,w,h,turn)}
 const bx=(v.x-v.y)*U,by=(v.x+v.y)*U/2,px=w/2/z,py=h/2/z
 stats.mode=far?'far':'near'
 const which=quality.style+(s.src||s).id+[W,...originOf(s)];if(piecesOf!=which){piecesOf=which;wakes.trails.clear();pieces.clear();sigsOf=null} // another world, another style, or the sea grew and everything moved on its board
 const list=far?[]:tilesIn(bx-px-120,by-py-60,bx+px+120,by+py+240).filter(i=>inPicture(s,i)).map(i=>{const [x,y]=posI(i);return {x,y,g:s.t[i],i}})
 if(far)pasteWorld(s,F,w,h,d,o.held)
 else{
 if(!ground(s,F,X0,Y0,w,h,d))stillGround(s,F,list)
 // waves and glints on the open water, fading as the view rises
 if(!simple&&lively>0)water(s,F,list,lively,X0,Y0,w,h,d)
 }
 if(shared)borders(far?tilesIn(bx-px,by-py,bx+px,by+py):list.map(e=>e.i))
 // footprint overlays on the ground
 const marked=new Set([...gset,...fset,...rset,...route,...pset]);for(const i of [v.over,v.focus])if(i>=0)marked.add(i)
 const overlays=()=>{for(const i of marked){
 const [x,y]=posI(i);if(!visible(x,y))continue
 if(s.t[i]=='?'){if(route.has(i))at(x,y,z,()=>oval('#fff3aa99',0,6,3,2));continue}
 at(x,y,z,()=>{
 if(gset.has(i))tile(ghost.ok?'#7fe08a77':'#ff6a5a88')
 // a farm's preview: its own crop on the tiles it will work, the rest of its reach dimmed
 if(fset.has(i)){c.globalAlpha=.85;field(herds[ghost.crop]?'none':ghost.crop,i,t);c.globalAlpha=1;tile('#ffe08a38')}
 else if(rset.has(i)&&!gset.has(i))tile('#0c1f2652')
 if(route.has(i))oval('#fff3aa',0,6,3/Math.min(1,z*2),2/Math.min(1,z*2))
 if(pset.has(i)){
 c.globalAlpha=blink;tile(hue)
 // the road as it would lie
 if((!plan.op||plan.op=='pave')&&s.t[i]!='='){c.globalAlpha=Math.min(1,blink+.3);if(plan.op){laid=pset;laid.g=gradeAt(s,i)+1}road(i,s,pset);laid=null}
 c.globalAlpha=1
 }
 if(i==v.over||i==v.focus){tile('#ffef9744');line('#ffe69b',2,-40,0,0,-20,40,0,0,20,-40,0)}
 })
 }}
 overlays()
 // the outline of the ground a farm being placed can choose from
 if(ghost?.ring){
 const [ww,hh]=size(ghost.name,ghost.rot),[gx,gy]=xy(ghost.anchor),q=[[gx-2.5,gy-2.5],[gx+ww+1.5,gy-2.5],[gx+ww+1.5,gy+hh+1.5],[gx-2.5,gy+hh+1.5]].map(([a,b])=>pos(a,b))
 c.strokeStyle='#ffe69baa';c.lineWidth=2;c.setLineDash([7,6]);c.beginPath();for(const [a,b] of q)c.lineTo(a,b);c.closePath();c.stroke();c.setLineDash([])
 }
 if(plan?.box)boxed()
 // the spot the selected ship is exploring toward
 if(o.goal!=null){const [x,y]=posI(o.goal);at(x,y,Math.max(z,.5),()=>{line('#ffe69b',2,-7,-3,7,9);line('#ffe69b',2,7,-3,-7,9)})}
 // objects sorted by the depth of their front corner
 const objs=far?[]:stillObjects(s,F,list,{reached,ring:near_?o.ring:-1})
 // the bridges of a road being drawn
 for(const i of pset)if(!plan.op&&s.t[i]=='='){const [tx,ty]=xy(i),[x,y]=posI(i);if(visible(x,y))objs.push({d:tx+ty-.3,b:[tx,ty,tx+1,ty+1],x,y,fn:()=>{c.save();c.globalAlpha*=Math.min(1,blink+.25);bridge(i,s,pset);c.restore()}})}
 if(ghost?.name&&ghost.tiles&&ghost.name!='road'){
 const [ww,hh]=size(ghost.name,ghost.rot),[ax,ay]=xy(ghost.anchor),[x,y]=pos(ax+(ww-1)/2,ay+(hh-1)/2)
 objs.push({d:ax+ww+ay+hh,b:[ax,ay,ax+ww,ay+hh],x,y,fn:()=>drawBuilding({n:ghost.name=='stonehouse'?'house':ghost.name,rot:ghost.rot,tier:0,pop:0,fund:{},...(ghost.name=='stonehouse'?{lv:2}:{})},ghost.anchor,t,s.co[o.me]?.color,{ghost:true,style:styleOf(s,o.me)})})
 if(ghost.shore){const L=ghost.shore,[tx,ty]=xy(L.i),[x,y]=pos(tx,ty);objs.push({d:tx+ty+.2,b:[tx,ty,tx+1,ty+1],x,y,fn:()=>ashore(L,true)})}
 }
 s.ships.forEach((p,k)=>{if(p.hidden)return;const [x,y]=shipXY[k],[tx,ty]=xy(p.at),co=s.co[p.owner],go=p.path.length>0||!!o.glide?.from[k];if(p.cart){if(D.occ[p.at]>=0&&!s.roads[p.at])return;const [ex,ey]=driven(p);objs.push({z:sz,d:ex+ey+.5,b:[ex+.1,ey+.1,ex+.9,ey+.9],x,y,fn:()=>{at(0,0,1,()=>wagon(t,co?.color||'#ea5d35',o.head?.[k],!go));if(k===o.ship){c.strokeStyle='#fff8';c.lineWidth=2;c.beginPath();c.ellipse(0,2,24,11,0,0,7);c.stroke()}}});return}objs.push({z:sz,d:tx+ty+.5,b:[tx,ty,tx+1,ty+1],x,y,fn:()=>{at(0,7+Math.sin(t*1.4+k)*.7,p.boat&&!co?.folk&&quality.style=='painted'?.8:1,()=>{rock(k,(p.path.length>0||!!o.glide?.from[k]));co?.folk?canoe(t,o.head?.[k],(p.path.length>0||!!o.glide?.from[k])):ship(t,co?.color,false,false,o.head?.[k],!p.path.length,p.boat)});if(k===o.ship){c.strokeStyle='#fff8';c.lineWidth=2;c.beginPath();c.ellipse(0,8,30,12,0,0,7);c.stroke()}}})})
 if(s.merchant){const [x,y]=traderXY,[tx,ty]=xy(s.merchant.at);objs.push({z:sz,d:tx+ty+.5,b:[tx,ty,tx+1,ty+1],x,y,fn:()=>at(0,7+Math.sin(t*1.4)*.7,1,()=>{const go=o.glide?.from.trader!=null;rock(9,go);ship(t,'#3aa6a0',true,false,o.head?.trader,!go)})})}
 // people on the roads and carts hauling to the depots (life.mjs)
 // From farther off they fade away, and nobody walks where a roof, a rock or a wood would hide them: there the
 // houses are pieces, already painted.
 const folk=simple?0:far?Math.max(0,Math.min(1,(z-.24)/.12)):1
 if(folk){
  life.sync(s);life.step(s,t-life.at,model_()?dressed_(i=>visible(...pos(...spin(s.q||0,...xy(i))))):undefined);let l=life.objects(s,pos,z,visible,c,model_()?folk3:undefined,plain2d)
  if(far){
   const tall=(x,y)=>{const i=x<W&&y<H?y*W+x:-1;return i>=0&&(D.occ[i]>=0||'^*T'.includes(s.t[i])&&!s.roads[i])}
   l=l.filter(q=>{const x=Math.round(q.b[0]-.35),y=Math.round(q.b[1]-.35);return !tall(x+1,y+1)&&!tall(x+1,y)&&!tall(x,y+1)})
   for(const q of l){const fn=q.fn;q.fn=()=>{c.save();c.globalAlpha*=folk;fn();c.restore()}}
  }
  objs.push(...l)
 }
 if(far&&folk&&model_())for(const [a,b] of Object.entries(s.b)){ // the smoke of chimneys, over the pieces
  const puff=smoky(b,+a);if(!puff)continue
  const f=art[worn(+a)]?.views?.[(b.rot||0)%4];if(!f?.smoke)continue
  const [ww,hh]=size(b.n,b.rot),[ax,ay]=xy(+a),[x,y]=pos(ax+(ww-1)/2,ay+(hh-1)/2);if(!visible(x,y))continue
  objs.push({d:1e4,b:[W+1,H+1,W+2,H+2],x,y,fn:()=>{c.save();c.globalAlpha*=folk;M.smoke(c,(f.smoke[0]*f.w-f.ax)*f.k,(f.smoke[1]*f.h-f.ay)*f.k+3,t,(+a*.131)%1,puff,.6+M.gust(...xy(+a),t)*.6);c.restore()}})
 }
 life.at=t
 // wakes on the water under every ship under way, kept in tile coordinates between frames
 const unpos=(sx,sy)=>{const X=(sx-w/2)/(z*u),Y=(sy-h/2)/(z*u)*2;return [v.x+(X+Y)/2,v.y+(Y-X)/2]}
 const afloat=new Set()
 s.ships.forEach((p,k)=>{if(p.hidden||p.cart)return;afloat.add(k);wakes.note(k,...unpos(...shipXY[k]),t,(p.path.length>0||!!o.glide?.from[k]))})
 if(s.merchant){afloat.add('trader');wakes.note('trader',...unpos(...traderXY),t,o.glide?.from.trader!=null)}
 wakes.forget(afloat);if(!simple&&z>.22)wakes.draw(c,pos,t,z)
 crisp(steps)
 for(const ob of depthOrder(objs))at(whole(ob.x),whole(ob.y),ob.z||z,ob.fn)
 crisp(false)
 // gulls wheel over every hall and outpost
 if(!simple&&!far)for(const [a,b] of Object.entries(s.b))if(b.n=='hall'||b.n=='outpost'){
 const [ww,hh]=size(b.n,b.rot),[ax,ay]=xy(+a),[x,y]=pos(ax+(ww-1)/2,ay+(hh-1)/2)
 if(visible(x,y))M.gulls(c,x,y-(ww+hh)*30*z,t,noise(own_(+a)),z)
 }
 // cloud shadows drifting over everything, and a soft vignette
 if(!simple){if(z>.3)clouds(c,pos,z,u,t,w,h);vignette(c,w,h)}
 late=!simple&&!(far&&stats.due)?F:null
}
const sky=()=>simple_()?'#101d21':T.FOG_CSS
Object.defineProperty(stats,'pieces',{get:()=>pieces.size,enumerable:true})
Object.assign(board,{islands,icon,sky,styleOf,designOf,likeOf,far:(z,w,h)=>z<farAt(w,h),steps:simple_,swung(){wakes.trails.clear()},after(s,o){if(late)ahead(s,late,o)},
 rev:()=>coming.n+coming.peaks,dress(s){S=s;dressUp(s)},wears:(s,a)=>dress.get(s.was?s.was[a]:a),rocks(s,look){mountains(s);rise3(s,look)}})
