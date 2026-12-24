// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0 · Copyright 2026 Mechanacor3 (https://github.com/saltpine-isles)
// The little things of the Modelled style, as models: trees here, ships and what lies on the shore below. Each is
// painted once for every side and set on the board by art.mjs and island.mjs.
//   little[id]            {n: how many variants, sides: how many ways round it is worth painting, plot: 1 for what fills a tile}
//   recipe(id, v)         {plot, make, smoke: null, w, h, ax, ay} for painted() of stage.mjs: the cell in board pixels,
//                         and in it the foot. The same object for the same thing every time
// Everything stands on (0, 0) and looks along +x. What fills a tile lies from (0, 0) to (1, 1) instead, and turns about its middle. Lengths in tiles, heights in pixels, 39 to a tile. No shadows.
import {hashed as hash,PX} from './pixel.mjs'
import {animals,wagon,serpentHead,serpentHump,serpentTail} from './folk3d.mjs'

const TAU=Math.PI*2,flat={two:true,lay:'flat'}
// leaves are always the painted leaves, dyed when the paint is another
const leafy=(m,mat,fn)=>{const was=m.dyed;m.dyed=mat=='leaf'?null:[mat,'leaf'];fn();m.dyed=was}
// a clump of leaves, and sprigs that stand out of it so that its edge is not a ball's
const clump=(m,x,y,z,r,mat,seed,o={})=>leafy(m,mat,()=>{
 m.ball(x,y,z,r,mat,{rough:.55,seed,squash:o.squash??.86})
 const n=o.sprigs??Math.round(r*46),q=(o.squash??.86)*PX
 for(let k=0;k<n;k++){const a=TAU*(k+hash(k,seed)*.7)/n,b=-.25+hash(seed,k)*1.15,c=Math.cos(b),R=r*.8,L=r*(.36+.2*hash(k,seed,3)),w=.32
  const p=(d,t,u=0)=>[x+Math.cos(a+t)*c*(R+d),y+Math.sin(a+t)*c*(R+d),z+Math.sin(b)*(R+d)*q+u]
  m.face([p(0,-w),p(L*.6,-w*.55,-1),p(L,0,-2.2),p(L*.6,w*.55,-1),p(0,w)],mat,{...flat,lay:'rough',light:b>.35?3:b>0?2:1})}
})
// a bough: a bent bar, thinner toward its end
const bough=(m,pts,w,mat='wood',light=2)=>{for(let k=0;k+1<pts.length;k++)m.bar(pts[k],pts[k+1],mat,light,w*(1-k/pts.length*.7))}
const roots=(m,r,n,seed,mat='wood')=>{for(let k=0;k<n;k++){const a=TAU*(k+hash(k,seed)*.5)/n;m.bar([Math.cos(a)*r*.3,Math.sin(a)*r*.3,3],[Math.cos(a)*r,Math.sin(a)*r,0],mat,k%2+1,2)}}

const trees={
 // broad, on a short thick trunk that forks
 oak(m,v){
  const T=[[[-.14,.1,21,.2],[.15,-.1,22,.21],[.12,.15,18,.16],[-.1,-.14,20,.16],[.01,0,30,.2]],[[-.2,.05,20,.19],[.17,.02,25,.21],[.03,.17,17,.15],[-.04,-.12,28,.17]],[[-.12,-.12,20,.19],[.16,.08,19,.19],[-.1,.15,19,.17],[.05,-.04,28,.21],[-.06,.04,33,.13]]][v]
  m.tube(0,0,.06,0,9,'wood',{r2:.042,n:7,lay:'flat'});roots(m,.105,4,v+2)
  for(const [x,y,z] of T.slice(0,4))bough(m,[[0,0,7],[x*.55,y*.55,13],[x*.9,y*.9,z]],2.8)
  T.forEach(([x,y,z,r],k)=>clump(m,x,y,z,r,'leaf',k*5+v*17+3))},
 // skirts of needles, ragged at the hem
 pine(m,v){
  const H=[43,47,38][v],n=[5,6,5][v],W=[.27,.235,.29][v];m.tube(0,0,.034,0,9,'wood',{r2:.028,n:6,lay:'flat'})
  leafy(m,'pine',()=>{for(let j=0;j<n;j++){const t=j/n,N=8,r=W*(1-t*.84),z=5+(H-15)*t,h=(H-z)*(j==n-1?1:.62),turn=j*.55+v,ox=(hash(j,v)-.5)*.02
   const p=k=>{const a=turn+k*TAU/(N*2),s=k%2?.66:1+.16*(hash(k,j,v+4)-.5);return [ox+Math.cos(a)*r*s,Math.sin(a)*r*s,z+(k%2?3.4:0)-hash(k,j,v)*1.2]}
   for(let k=0;k<N*2;k++)m.face([p(k),p((k+1)%(N*2)),[ox*.5,0,Math.min(H,z+h)]],'pine',{...flat,lay:'rough',light:k%4==0?3:2})
  }})},
 // slim and white, its crown tall and loose
 birch(m,v){
  const L=[.06,-.05,.02][v],top=[33,36,30][v],C=[[[-.07,.05,21,.15],[.09,-.04,24,.155],[.01,.05,31,.15],[.03,-.02,38,.115]],[[-.08,-.04,22,.145],[.05,.07,26,.15],[-.05,0,33,.15],[-.05,.01,41,.105]],[[.08,.07,19,.15],[-.09,-.03,22,.15],[.03,-.02,29,.155],[.02,.01,35,.11]]][v],at=t=>[L*t*t,-L*.5*t*t,top*t]
  m.bar(at(0),at(.45),'lime',3,2.4);m.bar(at(.45),at(1),'lime',3,1.8);for(const [x,y,z] of C.slice(0,3))m.bar(at(.3),[x*.8,y*.8,z-3],'lime',2,1.2)
  for(let j=0;j<5;j++){const [x,y,z]=at(.05+j*.09),w=.012+.008*hash(j,v),e=.029;for(const [a,b] of [[1,0],[0,1],[-1,0],[0,-1]]){const u=(hash(j,a+2,b+3)-.5)*.02;if(hash(j,a*3+b,v)>.35)m.face([[x+a*e-b*w+b*u,y+b*e+a*w+a*u,z],[x+a*e+b*w+b*u,y+b*e-a*w+a*u,z],[x+a*e+b*w+b*u,y+b*e-a*w+a*u,z+.8],[x+a*e-b*w+b*u,y+b*e+a*w+a*u,z+.8]],'ink',flat)}}
  C.forEach(([x,y,z,r],k)=>clump(m,x,y,z,r,'grass',k*7+v*13+1,{sprigs:9,squash:.95}))},
 // a curved ringed trunk, a crown of folded fronds
 palm(m,v){
  const [B,H,N]=[[.16,36,9],[-.13,40,8],[.07,32,9]][v],at=t=>[B*t*t,-B*.8*t*t,H*t];for(let j=0;j<6;j++){m.bar(at(j/6),at((j+1)/6+.01),'earth',j%2?1:2,3.1-j*.22);}
  const [X,Y,Z]=at(1);for(const [a,b] of [[.03,.035],[-.035,.02],[.02,-.035]])m.ball(X+a,Y+b,Z-2,.032,'wood')
  leafy(m,'leaf',()=>{for(let j=0;j<N;j++){const a=j*TAU/N+v+hash(j,v)*.3,L=.33+.07*hash(v,j,2),up=j%2?6:10,c=Math.cos(a),s=Math.sin(a),n=4
   const P=(t,q)=>{const w=[.012,.055,.06,.042,.004][Math.round(t*n)]*q;return [X+c*L*t-s*w,Y+s*L*t+c*w,Z+up*Math.sin(t*2.4)*1.05-t*t*(j%2?11:8)-Math.abs(w)*(20+t*30)]}
   for(let k=0;k<n;k++)for(const q of [-1,1])m.face([P(k/n,0),P((k+1)/n,0),P((k+1)/n,q),P(k/n,q)],'leaf',{...flat,lay:'rough',light:q>0?3:2})}})},
 // swept to one side by the wind: flat clumps on bent boughs
 windpine(m,v){
  const C=[[[.05,-.05,16,.13],[.2,-.12,22,.17],[.12,-.16,30,.15],[.28,-.26,28,.13]],[[.1,-.02,20,.15],[.26,-.16,19,.14],[.24,-.22,27,.17]],[[-.02,-.02,18,.12],[.17,-.13,17,.15],[.14,-.11,26,.17],[.3,-.24,31,.12]]][v]
  bough(m,[[-.04,.03,0],[-.045,.04,4],[-.02,.03,8],[.03,0,12],[.08,-.05,16],[.13,-.1,21]],3.4,'wood',1);roots(m,.11,4,v+7)
  for(const [x,y,z] of C)m.bar([.03,0,12],[x*.9,y*.9,z-1],'wood',1,1.5)
  C.forEach(([x,y,z,r],k)=>clump(m,x,y,z,r,'pine',k*3+v*11+2,{squash:.42,sprigs:9}))},
 // pruned round and hung with apples
 orchard(m,v){
  const C=[[[0,0,19,.22],[.1,.08,17,.15],[-.1,-.06,18,.15]],[[.02,0,18,.21],[-.12,.08,16,.14],[.06,-.1,21,.15]],[[0,0,20,.2],[.12,-.06,17,.15],[-.06,.12,17,.15]]][v]
  m.tube(0,0,.045,0,11,'wood',{r2:.034,n:6,lay:'flat'});for(const [x,y,z] of C.slice(1))m.bar([0,0,8],[x,y,z],'wood',1,2)
  C.forEach(([x,y,z,r],k)=>clump(m,x,y,z,r,'leaf',k*9+v*5+4,{sprigs:7,squash:.9}))
  for(let k=0;k<13;k++){const a=k*2.4+v,b=-.35+1.25*hash(k,v+3),c=Math.cos(b),R=C[0][3]*.88,x=C[0][0]+Math.cos(a)*c*R,y=C[0][1]+Math.sin(a)*c*R,z=C[0][2]+Math.sin(b)*R*PX*.9,s=Math.sin(a),o=Math.cos(a),r=.024
   m.face([...Array(6)].map((_,j)=>{const t=j*TAU/6;return [x-s*Math.cos(t)*r,y+o*Math.cos(t)*r,z+Math.sin(t)*r*PX]}),'apple',{...flat,light:3})}},
}
// planted: a sapling on its stake, drawn at the size it has when it is nearly grown
const young={
 oak:m=>{m.bar([0,0,0],[.01,0,12],'wood',2,1.8);clump(m,.01,0,14,.12,'leaf',3,{sprigs:7});clump(m,-.04,.04,11,.08,'leaf',8,{sprigs:4})},
 pine:m=>{m.post(0,0,0,5,'wood',2,1.8);leafy(m,'pine',()=>{for(let j=0;j<3;j++){const r=.13-j*.034,z=3.5+j*5;for(let k=0;k<12;k++){const p=q=>[Math.cos(q*TAU/12+j)*r*(q%2?.68:1),Math.sin(q*TAU/12+j)*r*(q%2?.68:1),z+(q%2?1.6:0)];m.face([p(k),p((k+1)%12),[0,0,z+9]],'pine',{...flat,lay:'rough',light:k%4==0?3:2})}}})},
 birch:m=>{m.bar([0,0,0],[.02,-.01,17],'lime',3,1.6);clump(m,.03,.01,14,.08,'grass',4,{sprigs:5});clump(m,-.02,-.02,19,.08,'grass',7,{sprigs:5})},
 palm:m=>{m.post(0,0,0,5,'earth',2,3.4);leafy(m,'leaf',()=>{for(let j=0;j<7;j++){const a=j*TAU/7,c=Math.cos(a),s=Math.sin(a),P=(t,q)=>{const w=[.01,.04,.004][t*2]*q;return [c*.2*t-s*w,s*.2*t+c*w,5+9*Math.sin(t*2.3)-t*t*4-Math.abs(w)*45]};for(const t of [0,.5])for(const q of [-1,1])m.face([P(t,0),P(t+.5,0),P(t+.5,q),P(t,q)],'leaf',{...flat,lay:'rough',light:q>0?3:2})}})},
 windpine:m=>{bough(m,[[0,0,0],[.02,-.01,6],[.07,-.05,11]],1.9,'wood',1);clump(m,.08,-.06,12,.1,'pine',2,{squash:.45,sprigs:6});clump(m,.02,-.02,8,.07,'pine',5,{squash:.45,sprigs:4})},
 orchard:m=>{m.post(0,0,0,10,'wood',2,1.8);m.post(.05,.03,0,11,'earth',3,1.2);clump(m,0,0,13,.11,'leaf',6,{sprigs:7})},
}
// --- ships: the bow toward +x, the water at 0. The tip of the main mast is bare and the highest point, for the pennant ---
const planks=mat=>({skin:'wall-board',tint:mat!='wood'}),canvas=mat=>({skin:'mat-cloth',tint:mat})
// paint and cloth in a colour that would otherwise come out as leaves
const stuff=(m,mat,like,fn)=>{const was=m.dyed;m.dyed=[mat,like];fn();m.dyed=was}
// canvas lets the light through: its shaded side is turned toward the sky, or it would hang there gray
const lit=(m,fn,much=1)=>{const from=m.verts?.length;fn();for(let k=from+3;k<m.verts?.length;k+=16){const n=[m.verts[k]*(1-.62*much),m.verts[k+1]*(1-.62*much),m.verts[k+2]*(1-.62*much)+.92*much],l=Math.hypot(...n);for(let j=0;j<3;j++)m.verts[k+j]=n[j]/l}}
// ribs from stern to bow; o.sheer: how far the ends rise, o.square: the stern is cut off flat
function hull(m,long,half,z1,mat,rail,o={}){
 const n=o.ribs||10,D=o.deep||2.6,mid=q=>q.z*.52,S=k=>{const t=k/n*2-1,b=t<0?Math.pow(1-Math.pow(-t,3.4)*(o.square?.5:1),.7):Math.pow(1-Math.pow(t,2.3),.72);return {x:t*long/2,w:half*Math.max(.02,b),z:z1+(t<0?t*t*(o.stern??o.sheer):t*t*t*o.sheer)}}
 for(let k=0;k<n;k++){const a=S(k),b=S(k+1)
  for(const s of [1,-1]){const at=(q,w,z)=>[q.x*(z<1?.93:1),s*q.w*w,z],l=s>0?3:2
   m.face([at(a,.7,0),at(b,.7,0),at(b,.95,mid(b)),at(a,.95,mid(a))],o.low||mat,{...flat,lay:'board',light:l-1,...planks(o.low||mat)})
   m.face([at(a,.95,mid(a)),at(b,.95,mid(b)),at(b,1,b.z),at(a,1,a.z)],mat,{...flat,lay:'board',light:l,...planks(mat)})
   m.face([at(a,1.03,a.z-1.6),at(b,1.03,b.z-1.6),at(b,1.03,b.z+.3),at(a,1.03,a.z+.3)],rail,{...flat,light:l+1})
   if(o.wale)m.face([at(a,.975,mid(a)-.6),at(b,.975,mid(b)-.6),at(b,.975,mid(b)+.6),at(a,.975,mid(a)+.6)],rail,{...flat,light:l})}
  m.face([[a.x,-a.w*.95,a.z-D],[b.x,-b.w*.95,b.z-D],[b.x,b.w*.95,b.z-D],[a.x,a.w*.95,a.z-D]],'wood',{...flat,light:3,skin:'ground-deck'})}
 if(o.square){const a=S(0),x=a.x,h=mid(a);for(const [u,v,z,w,V,Z] of [[x*.93,.7,0,x,.95,h],[x,.95,h,x,1,a.z]])m.face([[u,-a.w*v,z],[u,a.w*v,z],[w,a.w*V,Z],[w,-a.w*V,Z]],mat,{...flat,lay:'board',light:2,...planks(mat)})}
 return S
}
// a square sail on its yard, braced a little round so that a ship seen from the side still shows canvas; paint(i) for its cloths
const square=(m,x,z0,z1,half,paint,furled,o={})=>{
 const B=.34,c=Math.cos(B),s=Math.sin(B),q=(d,y,z)=>[x+d*c-y*s,d*s+y*c,z],n=o.cloths||4
 m.bar(q(.012,-half*1.08,z1+.6),q(.012,half*1.08,z1+.6),'wood',2,1.5)
 if(furled){for(let k=0;k<n;k++)stuff(m,paint(k),'clay',()=>m.bar(q(.03,half*(k*2/n-1),z1-1.2-(k%2)*.5),q(.03,half*((k+1)*2/n-1),z1-1.2-(1-k%2)*.5),paint(k),3,3.2));return}
 const belly=o.belly||.13,P=(u,v)=>{const w=(u*2-1);return q(.02+Math.sin(Math.PI*(.12+(1-v)*.72))*belly*(1-w*w*.45),w*half*(1+.1*(1-v)),z0+(z1-z0)*v+(v==0?w*w*-1.5+1:0))}
 lit(m,()=>{for(let i=0;i<n;i++)for(let j=0;j<3;j++)m.face([P(i/n,j/3),P((i+1)/n,j/3),P((i+1)/n,(j+1)/3),P(i/n,(j+1)/3)],paint(i),{...flat,light:j==2?2:3,...canvas(paint(i))})})
}
const jib=(m,a,b,c,mat,furled)=>{if(furled)return stuff(m,mat,'clay',()=>m.bar([a[0]-.04,0,a[2]+.6],[b[0]+.06,0,b[2]-1],mat,3,2.4)); // lashed down along the bowsprit
 const g=[(a[0]+b[0]+c[0])/3,.05,(a[2]+b[2]+c[2])/3];lit(m,()=>{for(const [p,q] of [[a,b],[b,c],[c,a]])m.face([p,q,g],mat,{...flat,light:3,...canvas(mat)})})}
// rope ladders from the rail to the mast, with air between the ropes
const shrouds=(m,x,y,z0,z1)=>{for(const s of [-1,1])m.face([[x-.1,s*y,z0],[x+.08,s*y,z0],[x+.01,s*.015,z1],[x-.01,s*.015,z1]],'wood',{...flat,lay:'flat',tex:(a,b)=>b%4==0||a%3==0?['wood',1]:null})}
const mast=(m,x,z0,z1,w=2)=>{m.post(x,0,z0,z1*.62,'wood',2,w);m.post(x,0,z1*.6,z1,'wood',3,w*.62)}
const lanternAt=(m,x,z)=>{m.post(x,0,z-3,z,'wood',1,1);m.box(x-.018,-.018,x+.018,.018,z,z+2.6,'glow',flat);m.box(x-.024,-.024,x+.024,.024,z+2.6,z+3.3,'slate',flat)}
const cabin=(m,x0,x1,y,z0,z1,mat,rail)=>{m.box(x0,-y,x1,y,z0,z1,mat,{lay:'board',top:null,side:{lay:'board',...planks(mat)}});m.face([[x0-.02,-y-.02,z1],[x1+.01,-y-.02,z1],[x1+.01,y+.02,z1],[x0-.02,y+.02,z1]],'wood',{...flat,light:4,skin:'ground-deck'})
 for(const s of [-1,1]){m.box(x0-.02,s*(y+.012)-.012,x1+.01,s*(y+.012)+.012,z1,z1+2.4,rail,flat)}m.box(x0-.03,-y-.02,x0-.006,y+.02,z1,z1+2.4,rail,flat)
 for(const w of [-.45,0,.45]){const X=x0-.032,Y=w*y*1.2;m.face([[X,Y-.022,z0+1.6],[X,Y+.022,z0+1.6],[X,Y+.022,z0+4.6],[X,Y-.022,z0+4.6]],'glow',{...flat,light:3})}}
const ships={
 // a company's cargo ship: two masts, cream canvas, crates on deck
 ship:furled=>m=>{const lime=()=>'lime'
  hull(m,1.38,.235,9,'wood','gold',{sheer:6,stern:4,square:true,low:'wood'});cabin(m,-.675,-.4,.17,8,16,'wood','gold');lanternAt(m,-.7,19)
  m.box(.4,-.07,.52,.07,9,12,'wood',{lay:'flat'});m.box(-.16,-.13,-.02,.02,6.5,11,'earth',{lay:'flat'});m.box(-.14,.03,-.04,.13,6.5,10,'wood',{lay:'flat'})
  m.bar([.6,0,13],[.97,0,20],'wood',3,1.6)
  mast(m,.3,6,50);mast(m,-.2,6,64);shrouds(m,.27,.22,8.5,34);shrouds(m,-.23,.23,8.5,38)
  square(m,.33,17,32,.31,lime,furled);square(m,.32,35,46,.22,lime,furled,{belly:.09});square(m,-.17,19,37,.33,lime,furled);square(m,-.18,40,53,.24,lime,furled,{belly:.1})
  jib(m,[.94,0,20],[.42,0,19],[.33,0,45],'lime',furled)},
 // a company's first: a small open boat with one mast, room for four
 boat:furled=>m=>{const lime=i=>i==1?'sea':'lime'
  hull(m,.98,.19,7,'wood','gold',{sheer:5,stern:3,square:true,low:'wood'});m.box(-.36,-.1,-.27,.1,6.4,8.4,'wood',{lay:'flat'});m.box(-.2,-.1,-.08,.02,4.5,9.4,'earth',{lay:'flat'});m.box(-.18,.04,-.08,.12,4.5,8.4,'wood',{lay:'flat'});m.bar([-.45,0,13],[-.36,.02,11.5],'wood',3,1.6)
  m.bar([.42,0,10.5],[.66,0,14.5],'wood',3,1.4);mast(m,.1,4,47,1.8);for(const s of [-1,1])m.bar([.04,s*.17,8.5],[.1,0,38],'thatch',2,.7)
  square(m,.12,14,34,.27,lime,furled,{cloths:3});jib(m,[.64,0,14.5],[.2,0,14],[.13,0,37],'lime',furled)},
 // the trader who calls with goods: longer, three masts, a green hull and striped canvas
 trader:furled=>m=>{const cut=i=>i%2?'lime':'pine'
  hull(m,1.8,.285,12,'pine','gold',{sheer:8,stern:6,square:true,low:'pine',wale:true});cabin(m,-.88,-.52,.215,11,21,'pine','gold');lanternAt(m,-.91,24)
  stuff(m,'pine','wood',()=>m.box(.52,-.1,.7,.1,12,16,'pine',{lay:'flat'}));for(const [x,y,c] of [[-.22,.08,'earth'],[-.1,-.07,'wood'],[.18,.08,'plum'],[.24,-.08,'gold']])m.box(x-.055,y-.055,x+.055,y+.055,9.4,14,c,{lay:'flat'})
  m.bar([.8,0,17],[1.22,0,26],'gold',3,1.8)
  mast(m,.46,8,56,2.2);mast(m,.02,8,72,2.4);mast(m,-.42,18,54,2);shrouds(m,.43,.26,11.5,38);shrouds(m,-.01,.28,11.5,44);shrouds(m,-.45,.24,20,40)
  for(const [x,z,h,w] of [[.49,20,17,.34],[.05,21,20,.38],[-.39,26,13,.29]]){square(m,x,z,z+h,w,cut,furled,{cloths:5});square(m,x-.01,z+h+3,z+h*1.72,w*.72,cut,furled,{cloths:5,belly:.09})}
  jib(m,[1.18,0,26],[.6,0,24],[.5,0,51],'lime',furled)},
 // the island people's outrigger: a dugout, its float, and one woven sail like a crab's claw
 canoe:furled=>m=>{
  hull(m,1.2,.1,6,'wood','sea',{sheer:7,stern:6,low:'wood'});for(const s of [-1,1])m.bar([s*.56,0,s>0?12:11],[s*.63,0,s>0?17:16],'wood',4,1.5)
  for(const [x,X] of [[-.4,-.2],[-.2,.05],[.05,.3],[.3,.42]])m.bar([x,.4,x<-.3||x>.25?3:1.6],[X,.4,X>.35?3:1.6],'wood',3,2.4);for(const x of [-.2,.22])m.bar([x,-.06,6.5],[x,.4,3],'thatch',2,1.2)
  m.bar([.12,0,4],[.05,0,47],'wood',2,1.5)
  if(furled){m.bar([.1,.02,10],[-.34,.02,33],'thatch',3,3);return}
  const A=[.2,.02,8],up=[[.16,.05,20],[.06,.08,31],[-.1,.06,42]],low=[[-.02,.1,11.5],[-.24,.13,16],[-.46,.1,24]],mid=[[.05,.12,17],[-.12,.17,23],[-.2,.12,31]]
  lit(m,()=>{let a=A,b=A,c=A;for(let k=0;k<3;k++){const cl=k==1?'clay':'thatch',o={...flat,...(cl=='clay'?canvas('clay'):{lay:'straw',skin:'mat-wicker'})};for(const [p,q,P,Q] of [[a,c,up[k],mid[k]],[c,b,mid[k],low[k]]])m.face(k?[p,q,Q,P]:[p,Q,P],cl,{...o,light:3});a=up[k];b=low[k];c=mid[k]}})
  for(const l of [up,low]){let p=A;for(const q of l){m.bar(p,q,'wood',2,1.3);p=q}}},
}
// --- what lies on the shore ---------------------------------------------------------------------------------------------
// fn drawn turned by a, tipped over by b to its side, and set down at (x, y, z)
const set=(m,x,y,z,a,b,fn)=>{const own=Object.hasOwn(m,'at')?m.at:null,at=m.at.bind(m),c=Math.cos(a),s=Math.sin(a),C=Math.cos(b),S=Math.sin(b);m.at=([p,q,h=0])=>{const u=q*C-h/PX*S,v=q*S*PX+h*C;return at([x+p*c-u*s,y+p*s+u*c,z+v])};try{fn()}finally{if(own)m.at=own;else delete m.at}}
// blades of grass from one root, bent by the same wind; heads: how many carry seed
const blades=(m,x,y,n,h,seed,mat='thatch',heads=0,wide=.1)=>lit(m,()=>{for(let k=0;k<n;k++){const a=k*2.4+seed,R=wide*Math.sqrt(k/n),H=h*(.6+.5*hash(k,seed)),out=.05+.1*hash(seed,k),bx=x+Math.cos(a)*R,by=y+Math.sin(a)*R,dx=Math.cos(a)*out+.07*H/h,dy=Math.sin(a)*out-.07*H/h,w=.009,c=Math.cos(a+1.3)*w,s=Math.sin(a+1.3)*w,col=k%4==0?'leaf':mat,o={...flat,skin:'mat-hay',tint:col}
 m.face([[bx-c,by-s,0],[bx+c,by+s,0],[bx+dx*.4+c,by+dy*.4+s,H*.6],[bx+dx*.4-c,by+dy*.4-s,H*.6]],col,{...o,light:k%3+1});m.face([[bx+dx*.4-c,by+dy*.4-s,H*.6],[bx+dx*.4+c,by+dy*.4+s,H*.6],[bx+dx*1.2,by+dy*1.2,H]],col,{...o,light:k%3+2})
 if(k<heads){const X=bx+dx*1.15,Y=by+dy*1.15;m.face([[X-.014,Y+.014,H-1],[X+.014,Y-.014,H-1],[X+.05,Y-.035,H+3.4],[X+.028,Y-.028,H+3.8]],'thatch',{...flat,light:4,skin:'mat-hay',tint:'thatch'})}}})
// a stone; dark: basalt and ore rock, in the gray of cold metal
const boulder=(m,x,y,r,seed,mat='stone',squash=.8,rough=.8)=>stuff(m,mat,mat=='slate'?'slate':'lime',()=>m.ball(x,y,r*PX*squash*.7-1.2,r,mat,{rough,seed,squash}))
const float_=(m,x,y,z,c='clay')=>m.ball(x,y,z,.03,c)
const wicker=(m,x,y,z,c='earth')=>{m.box(x-.075,y-.055,x+.075,y+.055,z,z+4,c,{lay:'flat',top:null,side:{lay:'flat',skin:'mat-wicker'}});const p=(t,Y)=>[x+Math.cos(t)*.075,Y,z+4+Math.sin(t)*3];for(let k=0;k<4;k++){const a=k*Math.PI/4,b=a+Math.PI/4;m.face([p(a,y-.055),p(a,y+.055),p(b,y+.055),p(b,y-.055)],c,{...flat,skin:'mat-wicker'})}for(const Y of [y-.055,y+.055])m.face([0,1,2,3,4].map(k=>p(k*Math.PI/4,Y)),'ink',{...flat,light:1})}
const shore={
 driftwood:[2,(m,v)=>{stuff(m,'lime','wood',()=>{const e=v?-1:1;for(const [p,q,w] of [[[-.26,.03*e,2.6],[-.05,-.01*e,3.2],4.6],[[-.06,-.01*e,3.2],[.14,.02*e,3.8],4],[[.13,.02*e,3.8],[.29,-.05*e,6.5],2.6],[[.1,.01*e,3.8],[.2,.11*e,4.6],2],[[-.12,0,3],[-.17,-.1*e,6.5],1.7]])m.bar(p,q,'lime',3,w)})
  blades(m,-.12,.07,9,10,v+3,'thatch',2,.05);m.ball(.05,.12,1,.028,'rose',{squash:.6});m.ball(.11,.14,.8,.02,'lime',{squash:.6})}],
 rowboat:[2,(m,v)=>set(m,0,0,.4,.25-v*.9,.16,()=>{const c=['sea','clay'][v];hull(m,.66,.125,6.5,c,'wood',{ribs:8,sheer:2.5,stern:1.5,square:true,deep:4,low:'wood'})
  for(const x of [-.17,.02,.19])m.box(x-.022,-.105,x+.022,.105,4.6,5.2,'wood',{lay:'flat'});for(const s of [-1,1]){stuff(m,'lime','wood',()=>{m.bar([-.2,s*.03,6],[.24,s*.075,6.8],'lime',3,1.2);m.bar([.22,s*.073,6.8],[.31,s*.082,7],'lime',4,2)})}})],
 pots:[2,(m,v)=>{const e=v?-1:1;for(const [x,z] of [[-.05,16],[.26,14]])m.post(x*e,-.1,0,z,'wood',2,2.4);m.face([[-.05*e,-.1,4],[.26*e,-.1,3.5],[.26*e,-.1,13],[.1*e,-.09,10.5],[-.05*e,-.1,15]],'earth',{...flat,tex:(a,b)=>(a+b)%4==0||(a-b+80)%4==0?['earth',3]:null})
  for(const [x,z] of [[.03,12.2],[.12,10],[.21,11.6]])float_(m,x*e,-.09,z,x==.12?'lime':'clay');wicker(m,-.18*e,.08,0);wicker(m,0,.1,0);wicker(m,-.09*e,.09,6.6);for(let k=0;k<8;k++){const a=k*TAU/8,b=a+TAU/8;m.bar([.19*e+Math.cos(a)*.06,.09+Math.sin(a)*.06,1],[.19*e+Math.cos(b)*.06,.09+Math.sin(b)*.06,1],'thatch',3,2)}}],
 rocks:[3,(m,v)=>{const T=[[[-.02,-.05,.17,1],[-.17,.06,.1,.75],[.12,.09,.085,.7]],[[.08,-.02,.15,.85],[-.1,-.06,.12,1.05],[-.06,.1,.08,.6]],[[0,0,.13,.65],[.16,.04,.09,.7],[-.15,.02,.07,.7],[.03,.13,.05,.6]]][v]
  T.forEach(([x,y,r,q],k)=>boulder(m,x,y,r,k*4+v*7+1,k==1?'earth':'stone',q));const [x,y,r_]=T[0];leafy(m,'earth',()=>{for(let k=0;k<7;k++){const a=k*.8+v,R=r_*1.02,p=(d,t,z)=>[x+Math.cos(a+t)*(R+d),y+Math.sin(a+t)*(R+d),z];m.face([p(-.03,-.2,2.4),p(-.03,.2,2.4),p(.05,.14,.2),p(.05,-.14,.2)],k%2?'earth':'leaf',{...flat,light:2})}})}],
 marram:[3,(m,v)=>{blades(m,0,0,[26,20,30][v],[17,14,20][v],v*3+1,'thatch',[6,3,8][v],.12);if(v!=1)for(const [x,y] of [[.1,.1],[.15,.05]])m.face([[x-.006,y,0],[x+.006,y,0],[x+.006,y,5],[x-.006,y,5]],'leaf',{...flat,light:3}),m.ball(x,y,5.8,.026,'rose')}],
}
// on the ground of a volcano: a burnt tree with fire still in it, red scrub between black stones
const volcanic={
 trunk:[2,(m,v)=>{const e=v?-1:1;stuff(m,'slate','wood',()=>{roots(m,.13,5,v+2,'ink');for(const [p,q,w] of [[[0,0,0],[.01*e,0,9],5],[[.01*e,0,8],[-.08*e,.05,17],3.2],[[-.08*e,.05,16],[-.15*e,.03,24],1.8],[[-.07*e,.05,15],[-.18*e,.09,18],1.4],[[.01*e,0,8],[.11*e,-.04,16],3],[[.11*e,-.04,15],[.12*e,-.02,24],1.7],[[.1*e,-.04,14],[.22*e,-.1,20],1.6],[[.18*e,-.08,18],[.25*e,-.06,24],1.1],[[-.13*e,.03,21],[-.21*e,.0,27],1.1]])m.bar(p,q,'ink',2,w)})
  for(const [x,y,z,h] of [[.055,.02,2,5],[.02,.055,4,4],[-.02,.06,8,3],[.055,-.015,8,4]])m.face([[x+.004,y+.004,z],[x+(y>.03?.02:.004),y+(y>.03?.004:.02),z+h*.5],[x+.004,y+.004,z+h]],z%4?'flame':'ember',{...flat,light:3})}],
 scrub:[2,(m,v)=>{for(const [x,y,r] of [[-.13,.06,.075],[.02,.1,.085],[.14,.03,.07],[-.04,-.07,.06]])boulder(m,x,y,r,x*50+v|0,'slate',.6)
  for(let k=0;k<11;k++){const a=k*2.4+v,h=9+6*hash(k,v),R=.05+.12*hash(v,k),x=Math.cos(a)*R,y=Math.sin(a)*R,c=k%3?'clay':'ember',q=(d,t)=>[x*(.4+t)+d*Math.sin(a),y*(.4+t)-d*Math.cos(a),h*t];m.face([q(-.01,0),q(.01,0),q(.008,1),q(-.008,1)],c,{...flat,light:2});for(const [t,l] of [[.45,.06],[.7,-.055],[.88,.045]]){const [X,Y,Z]=q(0,t);m.face([q(0,t-.08),q(0,t+.06),[X+l*Math.sin(a),Y-l*Math.cos(a),Z+4]],c,{...flat,light:3})}}}],
}
// --- fields, a bridge, a fence, a vein of ore: whole tiles, from -.5 to .5 ---------------------------------------------------------
const soil=m=>{m.face([[-.5,-.5,.4],[-.5,.5,.4],[.5,.5,.4],[.5,-.5,.4]],'earth',{...flat,skin:'ground-earth',light:2})}
const rows=(n,f)=>{for(let r=0;r<n;r++)f(-.5+(r+.5)/n,r)}
const crops={
 // ripe grain in rows: a ragged hedge of stalks, brighter where the ears are
 grain(m,v){soil(m);rows(4,(y,r)=>{const N=12,hay=mat=>({...flat,skin:'mat-hay',tint:mat!='gold'})
  for(const [d,h,l,q] of [[-.05,4.6,1,1],[.05,4.6,2,2],[0,7.6,4,3]])lit(m,()=>{for(let k=0;k<N;k++){const x=-.47+k*.94/N,X=x+.94/N,z=h+hash(k,r+v*9,q)*2.2;m.face([[x,y+d,0],[X,y+d,0],[X+.008,y+d*.5,z*.8],[(x+X)/2+.012,y+d*.4,z+1.4],[x-.008,y+d*.5,z*.8]],k%3?'gold':'thatch',{...hay(k%3?'gold':'thatch'),light:l})}},q<3?.9:1)})},
 cotton(m,v){soil(m);rows(4,(y,r)=>{for(let k=0;k<4;k++){const x=-.37+k*.245+(hash(k,r,v)-.5)*.04;leafy(m,'leaf',()=>m.ball(x,y,3,.105,'leaf',{rough:.6,seed:k+r*3+v}));lit(m,()=>{for(let j=0;j<6;j++){const a=(j+hash(k*4+j,r,v)*.8)*TAU/6,R=.03+.05*hash(j,k,r),X=x+Math.cos(a)*R,Y=y+Math.sin(a)*R,z=6.9-R*24;m.face([[X-.018,Y,z],[X,Y+.018,z-.2],[X+.018,Y,z],[X,Y-.018,z+.9]],'lime',{...flat,light:4});m.face([[X-.018,Y,z],[X,Y,z+1.6],[X+.018,Y,z]],'lime',{...flat,light:4})}})}})},
 cane(m,v){soil(m);lit(m,()=>rows(4,(y,r)=>{for(let k=0;k<6;k++){const x=-.41+k*.165+(hash(k,r,v)-.5)*.05,h=13+hash(r,k,v)*5,o={...flat,skin:'mat-leaves',tint:false};for(let j=0;j<5;j++){const a=j*TAU/5+hash(k,j,r)*1.5,c=Math.cos(a),s=Math.sin(a),L=.06+.04*hash(j,k,v),w=.014;m.face([[x-s*w,y+c*w,0],[x+s*w,y-c*w,0],[x+c*L*.4+s*w,y+s*L*.4-c*w,h*.75],[x+c*L*.4-s*w,y+s*L*.4+c*w,h*.75]],'leaf',{...o,light:j%3+1});m.face([[x+c*L*.4-s*w,y+s*L*.4+c*w,h*.75],[x+c*L*.4+s*w,y+s*L*.4-c*w,h*.75],[x+c*L*1.5,y+s*L*1.5,h*(j%2?.95:1.12)]],'leaf',{...o,light:3})}}}))},
}
// an orchard's tile: two low apple trees in a row on a dug strip, with the meadow left between the rows
crops.apple=(m,v)=>{m.face([[-.5,-.17,.4],[-.5,.17,.4],[.5,.17,.4],[.5,-.17,.4]],'earth',{...flat,skin:'ground-earth',light:2})
 for(const [k,x] of [[0,-.25],[1,.25]]){const s=v*7+k*3+1,e=(hash(s,2)-.5)*.05,r=.175+.02*hash(s,5);m.bar([x,0,0],[x+e*.4,e,7],'wood',2,1.9);m.bar([x+e*.4,e,4],[x+.08,e-.06,9],'wood',2,1.2);clump(m,x+e*.4,e,12.5,r,'leaf',s,{sprigs:8,squash:.72})
  lit(m,()=>{for(let j=0;j<8;j++){const a=j*2.4+s,b=-.25+.6*hash(j,s),R=r*1.05,X=x+e*.4+Math.cos(a)*Math.cos(b)*R,Y=e+Math.sin(a)*Math.cos(b)*R,z=12.5+Math.sin(b)*R*28,t=.027;m.face([[X-t*Math.sin(a),Y+t*Math.cos(a),z],[X,Y,z-1.5],[X+t*Math.sin(a),Y-t*Math.cos(a),z],[X,Y,z+1.5]],'apple',{...flat,light:3})}},.5)
  for(let j=0;j<2+v%2;j++){const a=j*2.1+s;m.ball(x+Math.cos(a)*.13,Math.sin(a)*.12,.8,.02,'apple')}}
}
const tiles={
 // over a river, along x: a planked arch on two stone feet, a rail each side
 bridge(m){const R=.21,Z=x=>3+7*Math.max(0,Math.cos(x*Math.PI)),N=9
  for(const s of [-1,1])m.box(s*.44-.07,-R-.05,s*.44+.07,R+.05,-3,2.8,'stone',{lay:'block'})
  for(let k=0;k<N;k++){const a=-.5+k/N,b=-.5+(k+.9)/N,z=Z(a),w=Z(b);m.face([[a,-R,z],[a,R,z],[b,R,w],[b,-R,w]],'wood',{...flat,light:k%2?3:2,skin:'mat-wood'});for(const s of [-1,1])m.face([[a,s*R,z-1.8],[a,s*R,z+.1],[b+.01,s*R,w+.1],[b+.01,s*R,w-1.8]],'wood',{...flat,light:1})}
  for(const s of [-1,1]){const X=[-.46,-.16,.16,.46];for(const x of X)m.post(x,s*R,Z(x)-1,Z(x)+8,'wood',2,1.8);for(const h of [4,7])for(let k=0;k<3;k++)m.bar([X[k],s*R,Z(X[k])+h],[X[k+1],s*R,Z(X[k+1])+h],'wood',3,1.3)}},
 // one side of a pasture, along x
 fence(m){for(const x of [-.5,-.17,.17,.5])m.post(x,0,0,8,'wood',2,1.8);for(const z of [3,6.3])m.bar([-.5,0,z],[.5,0,z],'wood',3,1.3)},
 // a dark crag with rust in its seams
 ore(m,v){const e=v?-1:1,T=[[-.05,-.1,.27,31],[.19,.03,.2,20],[-.27,.09,.17,16],[.03,.24,.15,11],[.31,-.2,.12,10]]
  T.forEach(([X,Y,R,H],q)=>{const N=7,p=(k,j)=>{k%=N;const a=TAU*(k+.35*hash(k,q,v+3))/N+q,t=[0,.45,.8][j],w=R*[1,.78,.4][j]*(.82+.36*hash(k,j+q*3,v));return [e*X+Math.cos(a)*w,Y+Math.sin(a)*w,H*t*(.85+.3*hash(k,j,q+v*5))]},top=[e*X+.02,Y-.02,H]
   for(let k=0;k<N;k++){const o={...flat,skin:'ground-gravel',tint:'slate'},l=k%3+1;for(let j=0;j<2;j++){m.face([p(k,j),p(k+1,j),p(k+1,j+1)],'slate',{...flat,light:l});m.face([p(k,j),p(k+1,j+1),p(k,j+1)],'slate',{...flat,light:l+1})}m.face([p(k,2),p(k+1,2),top],'slate',{...flat,light:3})
    if(hash(k,q,v+8)<.62){const c=(k+q)%4?'clay':'ember',at=(a,b,t,u)=>[0,1,2].map(i=>{const g=a[i]+(b[i]-a[i])*t;return g+((i<2?[e*X,Y][i]:0)-(i<2?g:0))*-u}),A=p(k,0),B=p(k+1,1),C=p(k,2),D=p(k+1,2);m.face([at(A,B,.44,.05),at(A,B,.56,.05),at(B,D,.3,.06).map((q,i)=>q*.35+at(A,C,.3,.06)[i]*.65),at(C,D,.62,.08),at(C,D,.46,.08),at(A,C,.55,.07).map((q,i)=>q*.8+at(B,D,.55,.07)[i]*.2)],c,{...flat,light:3,lift:.1})}}})},
}
// --- where a building reaches the sea (rules.mjs, waterside): on one tile of water, from (0, 0) to (1, 1), the land beyond x = 0 --
// The water lies at SEA. What is under it is the sea's color, for the board shows no water over a picture
const SEA=-2.4,wet={lay:'board'},deckOf={two:true,lay:'deck',skin:'ground-deck'}
const pile=(m,x,y,top,w=2.4)=>m.post(x,y,-5,top,'wood',2,w)
const slack=(m,a,b,sag,mat='thatch',w=1.1,n=5)=>{let p=a;for(let k=1;k<=n;k++){const t=k/n,q=[0,1,2].map(j=>a[j]+(b[j]-a[j])*t-(j==2?sag*4*t*(1-t):0));m.bar(p,q,mat,3,w);p=q}}
const ring=(m,x,y,z,r,mat='thatch',w=1.3)=>{for(let k=0;k<8;k++){const a=k*TAU/8,b=a+TAU/8;m.bar([x+Math.cos(a)*r,y+Math.sin(a)*r,z],[x+Math.cos(b)*r,y+Math.sin(b)*r,z],mat,3-k%2,w)}}
const heap=(m,x,y,z,r,h,seed,o={})=>{const N=9,P=(k,j)=>{k%=N;const a=TAU*k/N+seed,w=r*[1,.62][j]*(.88+.24*hash(k,seed,j));return [x+Math.cos(a)*w*(o.wide||1),y+Math.sin(a)*w,z+h*[0,.62][j]*(.9+.2*hash(k,seed,j+4))]}
 for(let k=0;k<N;k++){const q={...flat,lay:'sand',skin:'ground-sand',light:3+k%2};m.face([P(k,0),P(k+1,0),P(k+1,1),P(k,1)],'earth',q);m.face([P(k,1),P(k+1,1),[x,y,z+h]],'earth',{...q,light:4})}}
const waterside={
 // the fishery's pier (bases.mjs) carried on: its planks at the same height and width, then a head across it, and a boat in its lee
 dock(m,v){const Y0=.06,Y1=.58
  const deck=(x0,y0,x1,y1)=>{m.box(x0,y0,x1,y1,4,5.9,'wood',{lay:'flat',top:null});m.face([[x0,y0,6],[x0,y1,6],[x1,y1,6],[x1,y0,6]],'wood',deckOf)}
  deck(-.06,Y0,.6,Y1);deck(.6,Y0,.95,.95)
  for(const [x,y,z] of [[.14,.1,5],[.14,.54,5],[.44,.1,5],[.44,.54,5],[.66,.91,13],[.91,.1,13],[.91,.91,13]])pile(m,x,y,z)
  for(const y of [.1,.54])m.bar([.14,y,SEA],[.44,y,4],'wood',1,1.3)
  slack(m,[.91,.1,11.5],[.91,.91,11.5],4.5);slack(m,[.91,.91,11.5],[.66,.91,11.5],2.5,'thatch',1.1,3)
  m.tube(.78,.32,.034,6,10,'wood',{n:7,topLight:4});m.tube(.78,.32,.045,8.6,9.8,'slate',{n:7,topLight:3});ring(m,.78,.32,6.7,.075);ring(m,.78,.32,7.6,.062)
  for(const y of [.4,.5])m.bar([.965,y,8],[.965,y,-5],'wood',2,1.2);for(const z of [-1,1.6,4.2])m.bar([.965,.4,z],[.965,.5,z],'wood',3,1.2)
  if(v)for(const [x,y,z] of [[.75,.6,6],[.75,.76,6],[.76,.68,12.6]])wicker(m,x,y,z)
  else{m.post(.7,.72,6,15,'wood',2,1.6);m.post(.7,.9,6,15,'wood',2,1.6);m.bar([.7,.7,15],[.7,.92,15],'wood',3,1.4);m.face([[.7,.72,6.6],[.7,.9,6.6],[.7,.9,14.6],[.7,.72,14.6]],'earth',{...flat,tex:(a,b)=>(a+b)%3==0||(a-b+60)%3==0?['earth',3]:null});for(const y of [.74,.81,.88])float_(m,.705,y,7,y==.81?'lime':'clay')}
  set(m,.3,.8,SEA-.4,v?Math.PI:.04,0,()=>{const c=v?'clay':'lime';hull(m,.56,.11,6,c,'wood',{ribs:6,sheer:2.4,stern:1.4,square:true,deep:3.6,low:c});for(const x of [-.14,.03,.17])m.box(x-.02,-.09,x+.02,.09,4.4,5,'wood',{lay:'flat'});for(const s of [-1,1])m.bar([-.18,s*.03,5.6],[.2,s*.06,6.2],'thatch',3,1.2)})
  slack(m,[v?.05:.57,.8,5],[v?.14:.66,v?.54:.91,v?5:9],1.5,'thatch',.9,3)},
 // timbers down the bank into the water, a cradle waiting on them, stakes to steer by and a winch beside them
 launch(m){const z=x=>3.4-9.6*x,X1=.97,in_=x=>z(x)>SEA+.5,edge=(3.4-SEA-.5)/9.6
  // the bank under them: boards laid across, wet where the sea washes over
  for(let k=0;k<8;k++){const a=-.03+k*.076,b=a+.07;m.face([[a,.2,z(a)-1.2],[a,.8,z(a)-1.2],[b,.8,z(b)-1.2],[b,.2,z(b)-1.2]],'wood',{...flat,light:k%2?2:3,lay:'board',skin:'ground-deck'})}
  for(const y of [.2,.8])m.face([[-.03,y,z(-.03)-1.2],[edge,y,SEA],[-.03,y,SEA]],'stone',{...flat,lay:'block',light:2})
  for(let k=0;k<4;k++){const a=edge+.05+k*.1;m.box(a,.24,a+.045,.76,z(a)-2.6,z(a)-1.4,'sea',{...wet,side:{light:1,...wet}})}
  for(const y of [.32,.68]){const beam=(a,b,mat,o)=>{const w=.03;m.face([[a,y-w,z(a)+1.4],[a,y+w,z(a)+1.4],[b,y+w,z(b)+1.4],[b,y-w,z(b)+1.4]],mat,{...flat,light:4,...o});for(const s of [-w,w])m.face([[a,y+s,z(a)-1.4],[b,y+s,z(b)-1.4],[b,y+s,z(b)+1.4],[a,y+s,z(a)+1.4]],mat,{...flat,light:s>0?3:1,...o})}
   beam(-.04,edge+.12,'wood',{skin:'mat-wood'});beam(edge+.12,X1,'sea',wet)}
  for(const [x,h] of [[.4,12],[.86,11]])for(const y of [.1,.9]){pile(m,x,y,h,2.8);m.post(x,y,h-2.8,h,'lime',3,3);m.post(x,y,h-.2,h+.9,'clay',3,2.6)}
  // the cradle: two bolsters on the rails with a stub at each end, for the hull to lie between
  const B=[.17,.41];for(const x of B){m.box(x-.032,.25,x+.032,.75,z(x)+1.5,z(x)+4,'wood',{lay:'flat',side:{light:2,lay:'flat'}});for(const s of [-1,1])m.bar([x,.5+s*.215,z(x)+3.6],[x,.5+s*.255,z(x)+7.6],'wood',3,2.4)}
  for(const y of [.4,.6])m.box(B[0]+.03,y-.018,B[1]-.03,y+.018,z(.29)+2,z(.29)+3.6,'wood',{lay:'flat'})
  // the capstan beside them, its rope made fast to the cradle
  const cx=.09,cy=.88;m.box(cx-.07,cy-.07,cx+.07,cy+.07,-2,1.6,'stone',{lay:'flat'});m.tube(cx,cy,.034,1.6,8.4,'wood',{n:7,topLight:4});m.tube(cx,cy,.05,3,5.4,'thatch',{n:7,topLight:3});m.tube(cx,cy,.056,8.4,9.8,'wood',{n:7,light:3,topLight:4});for(const [a,b] of [[.1,.025],[-.025,.1]])m.bar([cx-a,cy-b,8],[cx+a,cy+b,8],'wood',3,1.3)
  slack(m,[cx+.03,cy-.04,4.2],[B[0],.75,z(B[0])+3],.8,'thatch',1,3)},
 // wet sand dug at the water's edge, the sieve it goes through, and a plank to the flat punt that carries it off
 landing(m){const T=[.42,.52,.47,.56,.5,.42,.5,.4],n=T.length-1,sand={...flat,lay:'sand',skin:'ground-sand'}
  for(let k=0;k<n;k++){const a=.02+k*.96/n,b=.02+(k+1)*.96/n,A=T[k],C=T[k+1],r=(q,t)=>q*t
   m.face([[-.04,a,1.2],[-.04,b,1.2],[r(C,.62),b,.5],[r(A,.62),a,.5]],'earth',{...sand,light:3});m.face([[r(A,.62),a,.5],[r(C,.62),b,.5],[C,b,SEA],[A,a,SEA]],'earth',{...sand,light:2,skin:'ground-sand',tint:false});m.bar([A,a,SEA+.2],[C,b,SEA+.2],'lime',4,1)}
  // two holes with the sea come in
  for(const [x,y,r] of [[.2,.6,.09],[.13,.76,.065]]){const c=(k,q,z)=>[x+Math.cos(k*TAU/8)*r*q,y+Math.sin(k*TAU/8)*r*q*.8,z];m.face([...Array(8)].map((_,k)=>c(k,1.15,1.5)),'earth',{...sand,light:1,skin:null});m.face([...Array(8)].map((_,k)=>c(k,.86,1.8)),'sea',{...flat,light:2,skin:'mat-water'})}
  heap(m,.12,.22,.6,.14,7.5,3)
  // the sieve, leaning over what has gone through it
  const S=(u,w,d=0)=>[.24+u*.17,.13+w*.2,4+u*9+d];m.face([S(0,0),S(1,0),S(1,1),S(0,1)],'slate',{...flat,tex:(a,b)=>a%2&&b%2?null:['slate',3]});for(const [a,b] of [[[0,0],[1,0]],[[1,0],[1,1]],[[1,1],[0,1]],[[0,1],[0,0]]])m.bar(S(...a),S(...b),'wood',3,1.8);for(const w of [0,1]){m.bar(S(1,w),[.45,.13+w*.2,-1.5],'wood',2,1.5);m.bar(S(0,w),[.24,.13+w*.2,0],'wood',2,1.5)}heap(m,.34,.23,-.4,.08,3,5)
  m.bar([.06,.4,1],[.13,.37,13],'wood',3,1.5);m.bar([.1,.35,13],[.16,.39,13],'wood',3,1.5);m.face([[.035,.375,0],[.085,.425,0],[.085,.41,4],[.045,.37,4]],'slate',{...flat,light:3});wicker(m,.3,.88,0)
  // the plank, on a trestle
  m.box(.26,.44,.72,.56,3.4,4.3,'wood',{lay:'board',side:{lay:'flat',light:1},top:'wood',topLay:'board'});for(const y of [.46,.54])pile(m,.5,y,3.4,1.8)
  // the punt, along the shore
  const X=.79,W=.13,Y=.5,L=.41,at=(s,t,z)=>[X+s*W,Y+t*L,z],c='wood',o={...flat,lay:'board',...planks('wood')}
  for(const s of [-1,1]){m.face([at(s,-1,2.6),at(s,-.74,SEA-.6),at(s,.74,SEA-.6),at(s,1,2.6),at(s,1,4),at(s,-1,4)],c,{...o,light:s>0?2:1});m.bar(at(s,-1,4.2),at(s,1,4.2),'wood',4,1.6)}
  for(const t of [-1,1]){m.face([at(-1,t*.74,SEA-.6),at(1,t*.74,SEA-.6),at(1,t,2.6),at(-1,t,2.6)],c,{...o,light:2});m.face([at(-1,t,2.6),at(1,t,2.6),at(1,t,4),at(-1,t,4)],c,{...o,light:2});m.face([at(-1,t,4),at(1,t,4),at(1,t*.68,3.6),at(-1,t*.68,3.6)],c,{...flat,light:3,skin:'ground-deck'})}
  m.face([at(-1,-.7,.6),at(1,-.7,.6),at(1,.7,.6),at(-1,.7,.6)],c,{...flat,light:1,skin:'ground-deck'});heap(m,X,Y+.03,.8,.12,8,7,{wide:.95});heap(m,X,Y-.15,.8,.1,5,9,{wide:1});heap(m,X,Y+.19,.8,.09,4.4,2,{wide:1})
  m.bar(at(.6,-.98,5),at(.75,.95,5.4),'wood',4,1.4);pile(m,.6,.12,9);slack(m,[.6,.12,7.4],at(-.8,-.9,4.4),1.2,'thatch',.9,3)},
}
export const little={},makers={}
const add=(id,n,sides,make,plot=0)=>{little[id]={n,sides,plot};makers[id]=make}
for(const k in trees)add('tree-'+k,3,4,v=>m=>trees[k](m,v))
for(const k in young)add('tree-'+k+'-young',1,4,()=>young[k])

ships.wagon=wagon // (goes by road)
for(const k in ships)for(const f of [false,true])add(k+(f?'-furled':''),1,8,()=>ships[k](f))

for(const k in shore)add('shore-'+k,shore[k][0],4,v=>m=>shore[k][1](m,v))
for(const k in volcanic)add('volcanic-'+k,volcanic[k][0],4,v=>m=>volcanic[k][1](m,v))
for(const k in animals)add('beast-'+k,2,8,v=>m=>animals[k](m,v==1)) // 0: standing, 1: its head down, grazing
for(const k in crops)add('field-'+k,3,4,v=>m=>crops[k](m,v))
// tagged, or their feet in the water would be taken for the yard's tufted edge (stage.mjs)
for(const [k,n] of [['dock',2],['launch',1],['landing',1]])add(k,n,4,v=>m=>{m.tag=1;waterside[k](m,v);m.tag=0},1)
add('bridge',1,2,()=>tiles.bridge);add('fence',1,2,()=>tiles.fence);add('ore',2,4,v=>m=>tiles.ore(m,v))

// The Great Beacon, on two tiles by two about (0, 0): laid out, a third built, nearly there, and lit
const ASH={skin:'wall-ashlar',lay:'ashlar'},beacon=st=>m=>{
 const top=[14,40,74,92][st],R=z=>.5-.2*z/92,ring=(z,r,h,mat='stone')=>m.tube(0,-.08,r,z,z+h,mat,{n:12,lay:'flat'})
 // the round foot and its steps
 m.tube(0,-.08,.8,0,4,'stone',{n:14,lay:'block'});m.tube(0,-.08,.66,4,9,'stone',{n:14,lay:'block'})
 m.box(-.2,.54,.2,.92,0,2.4,'stone',{lay:'flat'});m.box(-.17,.5,.17,.8,2.4,6,'stone',{lay:'flat'})
 for(let z=9;z<top;){const e=Math.min(top,z+21);m.tube(0,-.08,R(z),z,e,'lime',{r2:R(e),n:12,...ASH,top:st<3?'stone':null});if(e<top||st==3)ring(e-1.2,R(e)+.03,2.4,'stone');z=e}
 // the way in, and windows up the stair
 const door=(a,z,w,h,mat)=>{const r=R(z)*Math.cos(Math.PI/12)+.012,c=Math.cos(a),s=Math.sin(a),p=(t,q)=>{const e=R(z+q)*Math.cos(Math.PI/12)+.014;return [c*e-s*t,s*e+c*t-.08,z+q]};m.face([p(-w,0),p(w,0),p(w,h*.72),p(0,h),p(-w,h*.72)],mat,flat)}
 if(st){for(const [w,h,mat] of [[.12,19,'stone'],[.09,16,'wood']])m.turned(0,0,0,()=>{const y=.5-.08-.02+(mat=='wood'?.02:0);m.face([[-w,y+.02,9],[w,y+.02,9],[w,y,9+h*.7],[0,y-.02,9+h],[-w,y,9+h*.7]],mat,flat)})
  for(const [a,z] of [[Math.PI/2,40],[Math.PI/12,24],[Math.PI/12,58],[Math.PI*13/12,34],[-Math.PI/2,48],[Math.PI/2,68]])if(z+12<top){door(a,z,.05,9,'stone');}}
 if(st<3){ // what is still to do: blocks, a crane, scaffolding with planks
  for(const [x,y,z] of [[.72,.62,0],[.72,.82,0],[.5,.82,0],[.62,.72,5]])m.box(x-.09,y-.08,x+.09,y+.08,z,z+5,'lime',{...ASH})
  m.box(-.9,.6,-.45,.66,0,2,'wood',{lay:'flat'});m.box(-.9,.7,-.45,.76,0,2,'wood',{lay:'flat'});m.box(-.86,.65,-.48,.71,2,4,'wood',{lay:'flat'})
  const P=[[-.62,-.7],[.62,-.7],[.62,.54],[-.62,.54]],H=top+16
  if(st)for(const [x,y] of P)m.post(x,y,0,H,'wood',2,2)
  if(st)for(let z=24;z<H;z+=24)for(let k=0;k<4;k++){const [a,b]=P[k],[c,d]=P[(k+1)%4];m.bar([a,b,z],[c,d,z],'wood',k%2+1,1.8);if(k!=1)m.face([[a*.98,b*.98,z+1],[c*.98,d*.98,z+1],[c*.74,d*.74,z+1],[a*.74,b*.74,z+1]],'wood',{two:true,lay:'board',light:3})}
  if(st)for(let k=0;k<2;k++){const [a,b]=P[k],[c,d]=P[k+1];m.bar([a,b,3],[c,d,23],'wood',1,1.4)}
  const z=top;m.post(.12,-.1,z,z+24,'wood',2,3);m.bar([.12,-.1,z+22],[.66,.5,z+27],'wood',3,2.6);m.bar([.12,-.1,z+13],[.36,.17,z+24],'wood',1,1.6);m.bar([.64,.48,z+26],[.64,.48,z+8],'thatch',3,.8);m.box(.55,.4,.73,.56,z+2,z+8,'lime',{...ASH})
 }else{ // the gallery, the fire in its cage of brass, the dome; and the keeper's house at the foot
  for(let k=0;k<8;k++){const a=TAU*(k+.5)/8,c=Math.cos(a),s=Math.sin(a);m.bar([c*.29,s*.29-.08,82],[c*.42,s*.42-.08,91],'stone',2,2.4);m.post(c*.43,s*.43-.08,94,101,'gold',3,1.2);const b=TAU*(k+1.5)/8;m.bar([c*.43,s*.43-.08,101],[Math.cos(b)*.43,Math.sin(b)*.43-.08,101],'gold',4,1.2);if(k%2)m.post(c*.24,s*.24-.08,94,117,'gold',2,1.6)}
  ring(91,.47,3);m.tube(0,-.08,.2,94,98,'stone',{n:8,lay:'flat'});m.ball(0,-.08,105,.17,'flame',{rough:.35});m.ball(0,-.08,109,.12,'glow',{rough:.5,seed:2})
  m.tube(0,-.08,.31,117,120,'gold',{n:12,lay:'flat'});m.tube(0,-.08,.29,120,132,'sea',{r2:.12,n:12,skin:'roof-copper'});m.tube(0,-.08,.12,132,137,'sea',{r2:.02,n:12,skin:'roof-copper'});m.bar([0,-.08,136],[0,-.08,145],'gold',4,1.6);m.ball(0,-.08,141,.035,'gold')
  const b=m.box(.5,.42,.96,.8,0,12,'lime',{top:null,lay:'flat'});m.roof(b,11,'x','clay',{gable:'lime'});m.door(b,'s',.35,7,9);m.window(b,'s',.75,4)
  for(const [x,mat] of [[-.42,'clay'],[-.72,'sea']]){m.post(x,.82,0,26,'wood',2,1.6);m.face([[x,.82,25],[x+.2,.86,24],[x+.2,.86,13],[x+.1,.84,10],[x,.82,14]],mat,{two:true,lay:'flat',light:3})}
 }
}
// the sea serpent, z = 0 the water: its head low, on the lookout, reared up, roaring; its humps from nearly under to high
add('serpent-head',4,8,v=>serpentHead(...[[0,0,.2],[.5,0,.15],[1,0,.15],[1,0,1]][v]));add('serpent-hump',3,8,v=>serpentHump([.2,.6,1][v]));add('serpent-tail',1,8,()=>serpentTail())
add('beacon',4,4,beacon) // 0 to 2: how far it is built, 3: lit

// the cell a model needs, from whichever side: from its own corners
import {Solid} from './stage.mjs'
const known=new Map()
export function recipe(id,v=0){
 const L=little[id];if(!L)return null
 const key=id+'/'+(v%=L.n);let r=known.get(key);if(r)return r
 const p=L.plot,make=makers[id](v),m=new Solid(p,p);make(m);let x=0,up=0,down=0
 for(const t of m.tris)for(const [a,b,z] of t.p){const d=Math.hypot(a-p/2,b-p/2)*Math.SQRT2;x=Math.max(x,d*32);up=Math.max(up,d*16+z);down=Math.max(down,d*16-z)}
 x=Math.ceil(x)+2;up=Math.ceil(up)+2;down=Math.ceil(down)+2
 known.set(key,r={id:key,plot:[p,p],make,smoke:null,w:x*2,h:up+down,ax:x,ay:up,count:m.verts.length/16});return r
}
