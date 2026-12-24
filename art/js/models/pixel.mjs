// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0 · Copyright 2026 Mechanacor3 (https://github.com/saltpine-isles)
// The Simple style's own pictures: pixel art drawn by the game from plain shapes. No image generator
// has any part in it. Every building is a little model of boxes, roofs, barrels and balls (scenes, below),
// painted on a 64 × 32 pixel tile with a fixed box of paints, from all four sides. The buildings are kept
// plain on purpose: an art pack may bring sheets painted by hand to stand in for them, one by one.
// Runs in the browser (art.mjs puts the sprites on the board) and in node.
import {PX,hash} from '../../../js/world/scale.mjs'

// --- the paint box ----------------------------------------------------------------------
// Thirteen paints of five steps, dark to light. Shadows lean to violet and blue, lights to yellow, and
// every dark end is close to the ink, so anything painted from one box sits together.
export const paints={
 wood:   ['Timber',     '#38222f','#66392f','#99593a','#c98a4c','#ecbf79'],
 thatch: ['Thatch',     '#4f3330','#8a5c36','#c09048','#e5c268','#f9eaa8'],
 clay:   ['Roof clay',  '#47203a','#852e3c','#bd4a39','#e07d48','#f6b772'],
 slate:  ['Slate',      '#232643','#36456b','#54709a','#80a0ba','#bcdad8'],
 lime:   ['Limewash',   '#5c4a63','#9b8389','#cfb9a4','#efe0c2','#fef9e8'],
 stone:  ['Fieldstone', '#34344c','#585d74','#838b94','#b2b7ad','#dfdfca'],
 grass:  ['Meadow',     '#35694a','#5f974b','#8bb854','#b0d063','#d8ea8c'],
 leaf:   ['Leaf',       '#163341','#1c5449','#38804b','#6cab4e','#b4d45f'],
 pine:   ['Pine',       '#12243a','#154049','#23624f','#418a5c','#83b56b'],
 gold:   ['Gold',       '#6a3f2e','#a56f2f','#d8a237','#f3d058','#fdf1a4'],
 earth:  ['Earth',      '#573a3f','#91674a','#c29660','#e4c184','#f9e6b4'],
 sea:    ['Sea',        '#17305a','#1d5681','#2c86a3','#55b6b7','#a8e6d2'],
 plum:   ['Plum',       '#33204f','#5c3677','#8f5398','#c283b3','#efbfd0'],
}
// three more for small things: fire, rose (pigs, cheeks, apples) and the ink itself
export const accents={ink:['Ink','#1c1a2e'],ember:['Ember','#f0702f'],flame:['Flame','#ffc94a'],glow:['Lamp glow','#fff2b0'],rose:['Rose','#e59a94'],apple:['Apple','#cf3f45']}
// skin and hair, for people only (people.mjs): the brushes never offer them
export const tones={porcelain:['Porcelain','#fbdcc4'],fair:['Fair','#f3c7a2'],peach:['Peach','#e8ae84'],olive:['Olive','#cf9a68'],tan:['Tan','#b87c4e'],brown:['Brown','#935d3b'],umber:['Umber','#6f432d'],ebony:['Ebony','#4d2f25'],
 coal:['Black','#2b2430'],bark:['Brown','#5b3a29'],chestnut:['Chestnut','#8a4a2a'],ginger:['Ginger','#cf6d2c'],straw:['Blond','#e8c465'],silver:['Gray','#a9adb0'],snow:['White','#f2efe6']}
const names=Object.keys(paints),extra=[...Object.keys(accents),...Object.keys(tones)]
const rgb=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)]
export const table=[...names.flatMap(n=>paints[n].slice(1)),...extra.map(n=>(accents[n]||tones[n])[1])].map(rgb)
export const ink=(m,l)=>{const k=names.indexOf(m);return k<0?names.length*5+extra.indexOf(m):k*5+Math.max(0,Math.min(4,l))}

export const TW=64,TH=32 // a tile, in pixels
export {PX}
export const hashed=(a,b=0,c=0)=>hash(a,b,c)
export const paint=(m,l=2)=>ink(m,l)

// --- surfaces: how a paint is laid on. (a, b) are pixels along and up the face; returns the step to
// add to the face's own light, or a whole other paint -----------------------------------------
export const lay={
 flat:()=>0,
 plank:(a,b)=>a%4==0?-1:hash(a>>2,3)>.72?1:0,
 board:(a,b)=>b%4==0?-1:hash(b>>2,a>>4)>.75?1:0,
 log:(a,b)=>b%4==0?-1:b%4==3?1:0,
 block:(a,b)=>{const r=Math.floor(b/5),q=a+(r&1?4:0);return (b%5+5)%5==0||(q%8+8)%8==0?-1:hash(Math.floor(q/8),r)>.7?1:0},
 tile:(a,b)=>{const r=Math.floor(b/4);return (b%4+4)%4==0?-1:((a+(r&1?2:0))%4+4)%4==0&&(b%4+4)%4<3?0:hash(a>>2,r)>.8?1:0},
 straw:(a,b)=>{const r=Math.floor(b/5);return (b%5+5)%5==0&&hash(a,r)>.25?-1:hash(a,r,5)>.78?1:hash(a,r,9)>.88?-1:0},
 rough:(a,b)=>{const q=hash(a>>1,b>>1);return q>.86?1:q<.14?-1:0},
 crag:(a,b)=>{const q=hash(Math.floor(a/3),Math.floor(b/2));return q>.93?1:q<.09?-1:0},
 pave:(a,b)=>{const r=Math.floor(b/6),q=a+(r&1?4:0);return (b%6+6)%6==0||(q%9+9)%9==0?-1:hash(Math.floor(q/9),r)>.8?1:0},
 // limewash between timbers
 frame:(a,b,F)=>b<2||b>F.top-3||a<2||a>F.len-3||Math.abs(a-F.len/2)<1?['wood',F.dark?0:1]:0,
 // snow: warm where the light falls, blue in the shade
 snow:(a,b,F)=>F.base>2?['lime',4]:F.base>1?['slate',4]:['slate',3],
 stripe:(a)=>(a>>2)%2?['lime',a&1?3:4]:0,
}
const bloom=['rose','flame','apple']
Object.assign(lay,{
 brick:(a,b)=>{const r=Math.floor(b/3),q=a+(r&1?3:0);return (b%3+3)%3==0||(q%6+6)%6==0?-1:hash(Math.floor(q/6),r)>.75?1:0},
 bloom:(a,b)=>{const q=hash(a,b,31);return q>.965?[bloom[Math.floor(hash(a,b,8)*3)],0]:q>.93?['lime',4]:hash(a>>1,b,4)>.8?1:hash(a>>1,b,6)>.85?-1:0},
})
export const suits_={wood:'plank',thatch:'straw',clay:'tile',slate:'tile',lime:'flat',stone:'block',leaf:'rough',earth:'rough',grass:'rough'}

// --- the model: shapes in tiles (x, y) and pixels (z, up), painted back to front by depth ------------
export class Model{
 // w × h tiles seen from side v (quarter turns, as turn.mjs turns the world); up: room above the ground
 constructor(w,h,v=0,up=130,pad=0){
 this.v=v;this.w0=w;this.h0=h;[this.w,this.h]=v%2?[h,w]:[w,h]
 this.cols=(w+h)*32+pad*2;this.up=up;this.rows=up+(w+h)*16+pad
 this.ox=this.h*32+pad;this.px=new Int16Array(this.cols*this.rows).fill(-1);this.d=new Float32Array(this.px.length).fill(-1e9);this.flat=new Uint8Array(this.px.length)
 this.ax=this.cols/2;this.ay=up+(w+h)*8;this.turn=null
 }
 // where a point goes: spun to the side it is seen from
 at([x,y,z=0]){
 if(this.turn){const [c,s,mx,my]=this.turn;[x,y]=[mx+(x-mx)*c-(y-my)*s,my+(x-mx)*s+(y-my)*c]}
 let w=this.w0,h=this.h0;for(let k=0;k<this.v;k++){[x,y]=[h-y,x];[w,h]=[h,w]}
 return [x,y,z]
 }
 // the corners of a face as seen from side 0, [along, across]: the workshop's paint is kept in those pixels
 unturned(pts,o){
  const v=this.v;this.v=0;const P=pts.map(p=>this.at(p));this.v=v
  let n=[0,0,0];for(let k=1;k<P.length-1&&Math.hypot(...n)<1e-7;k++){const u=P[k].map((q,j)=>(q-P[0][j])/(j==2?PX:1)),q=P[k+1].map((q,j)=>(q-P[0][j])/(j==2?PX:1));n=[u[1]*q[2]-u[2]*q[1],u[2]*q[0]-u[0]*q[2],u[0]*q[1]-u[1]*q[0]]}
  const X=Math.abs(n[2])<.12*Math.hypot(...n)?Math.abs(n[1])>Math.abs(n[0]):Math.abs(n[1])>=Math.abs(n[0]),Q=P.map(p=>X?[p[0],p[1]]:[p[1],p[0]]);Q.lo=Math.min(...Q.map(q=>q[0]));return Q
 }
 // everything drawn in fn is first turned by an angle about a point (ships and animals)
 turned(angle,mx,my,fn){this.turn=[Math.cos(angle),Math.sin(angle),mx,my];fn();this.turn=null;return this}
 dot(sx,sy,d,c,flat=0){if(sx<0||sy<0||sx>=this.cols||sy>=this.rows)return;const k=sy*this.cols+sx;if(d>=this.d[k]){this.d[k]=d;this.px[k]=c;this.flat[k]=flat}}
 to([x,y,z]){return [this.ox+(x-y)*32,this.up+(x+y)*16-z,(x+y)*.612+z/PX*.5]}
 // a flat face. opt: lay (surface), tex (a surface of its own, as in lay; null leaves a hole), lift (nearer by a hair: doors on walls), light (fixed step), two (seen from both sides)
 face(pts,mat,o={}){
 const P=pts.map(p=>this.at(p)),[A,B,C]=P,u=B.map((v,k)=>v-A[k]),q=C.map((v,k)=>v-A[k]);u[2]/=PX;q[2]/=PX
 let n=[u[2]*q[1]-u[1]*q[2],u[0]*q[2]-u[2]*q[0],u[1]*q[0]-u[0]*q[1]];const len=Math.hypot(...n)||1;n=n.map(v=>v/len)
 let toward=n[0]*.612+n[1]*.612+n[2]*.5
 if(toward<=.004){if(!o.two||toward>-.004)return this;n=n.map(v=>-v)}
 const upright=Math.abs(n[2])<.12,f=n[0]*-.3+n[1]*.42+n[2]*.86
 let base=o.light??(upright?f>.2?3:f>-.12?2:1:f>.7?3:f>.3?2:1)
 const S=P.map(p=>this.to(p)),x0=Math.max(0,Math.floor(Math.min(...S.map(p=>p[0])))),x1=Math.min(this.cols-1,Math.ceil(Math.max(...S.map(p=>p[0])))),y0=Math.max(0,Math.floor(Math.min(...S.map(p=>p[1])))),y1=Math.min(this.rows-1,Math.ceil(Math.max(...S.map(p=>p[1]))))
 // the face's plane, and world coordinates on it, are straight-line functions of the screen
 let a=0,b=1,c=2,best=0;for(let i=0;i<S.length;i++)for(let j=i+1;j<S.length;j++)for(let k=j+1;k<S.length;k++){const t=Math.abs((S[j][0]-S[i][0])*(S[k][1]-S[i][1])-(S[k][0]-S[i][0])*(S[j][1]-S[i][1]));if(t>best){best=t;[a,b,c]=[i,j,k]}}
 if(best<.5)return this
 const [p,r,s]=[S[a],S[b],S[c]],det=(r[0]-p[0])*(s[1]-p[1])-(s[0]-p[0])*(r[1]-p[1])
 const mix=(vp,vr,vs,X,Y)=>{const e=((X-p[0])*(s[1]-p[1])-(s[0]-p[0])*(Y-p[1]))/det,g=((r[0]-p[0])*(Y-p[1])-(X-p[0])*(r[1]-p[1]))/det;return vp+e*(vr-vp)+g*(vs-vp)}
 const paint=o.tex||lay[o.lay||suits_[mat]||'flat'],lift=o.lift||0
 const sign=Math.sign(S.reduce((t,v,k)=>{const w=S[(k+1)%S.length];return t+v[0]*w[1]-w[0]*v[1]},0))
 const alongX=upright?Math.abs(n[1])>Math.abs(n[0]):Math.abs(n[1])>=Math.abs(n[0])
 const lo=Math.min(...P.map(v=>alongX?v[0]:v[1])),hi=Math.max(...P.map(v=>alongX?v[0]:v[1])),zlo=Math.min(...P.map(v=>v[2])),zhi=Math.max(...P.map(v=>v[2]))
  const own=o.surf&&this.v?this.unturned(pts,o):null
  const F={top:zhi-zlo,len:Math.round((hi-lo)*32),dark:base<2,base},level=Math.abs(n[2])>.98
 for(let Y=y0;Y<=y1;Y++)for(let X=x0;X<=x1;X++){
 const cx=X+.5,cy=Y+.5;let inside=true
 for(let k=0;k<S.length&&inside;k++){const v=S[k],w=S[(k+1)%S.length];if(((w[0]-v[0])*(cy-v[1])-(w[1]-v[1])*(cx-v[0]))*sign<-1e-6)inside=false}
 if(!inside)continue
 const d=mix(p[2],r[2],s[2],cx,cy)+lift
 const wx=mix(P[a][0],P[b][0],P[c][0],cx,cy),wy=mix(P[a][1],P[b][1],P[c][1],cx,cy),wz=mix(P[a][2],P[b][2],P[c][2],cx,cy)
 const along=Math.floor(((alongX?wx:wy)-lo)*32+.001),upw=level?Math.floor((alongX?wy:wx)*32):Math.floor(wz-zlo)
 let t=o.lay===null?0:own?paint(Math.floor((mix(own[a][0],own[b][0],own[c][0],cx,cy)-own.lo)*32+.001),level?Math.floor(mix(own[a][1],own[b][1],own[c][1],cx,cy)*32):upw,F):paint(along,upw,F);if(t===null)continue;let col=ink(mat,base+(typeof t=='number'?t:0));if(typeof t!='number')col=ink(...t)
 if(o.hole?.(wx,wy,along,upw))continue
 this.dot(X,Y,d,col,o.flat===true?1:o.flat||0)
 }
 return this
 }
 // a box; top: paint of its lid (null: none). Returns its corners, for doors and windows
 box(x0,y0,x1,y1,z0,z1,mat,o={}){
 const b={x0,y0,x1,y1,z0,z1},q=o.side||{}
 this.face([[x0,y1,z0],[x1,y1,z0],[x1,y1,z1],[x0,y1,z1]],mat,{...o,...q}).face([[x1,y1,z0],[x1,y0,z0],[x1,y0,z1],[x1,y1,z1]],mat,{...o,...q})
 .face([[x1,y0,z0],[x0,y0,z0],[x0,y0,z1],[x1,y0,z1]],mat,{...o,...q}).face([[x0,y0,z0],[x0,y1,z0],[x0,y1,z1],[x0,y0,z1]],mat,{...o,...q})
 if(o.top!==null)this.face([[x0,y0,z1],[x0,y1,z1],[x1,y1,z1],[x1,y0,z1]],o.top||mat,{lay:o.topLay||(o.top?undefined:o.lay)})
 return b
 }
 // a pitched roof with its ridge along x or y, a little proud of the walls; gable: the wall under it
 roof(b,rise,axis,mat,o={}){
 const e=o.over??.09,z=b.z1,{x0,y0,x1,y1}=b,G=o.gable||'lime',half=(axis=='x'?y1-y0:x1-x0)/2,drop=rise*e/half,t=2.4
 const S=(p,q)=>axis=='x'?[p,q]:[q,p],[a0,a1,b0,b1]=axis=='x'?[x0-e,x1+e,y0,y1]:[y0-e,y1+e,x0,x1],m=(b0+b1)/2,lay_=o.lay
 const P=(p,q,h)=>[...S(p,q),h],two={two:true,lay:lay_||(mat=='plum'||mat=='sea'?'tile':undefined)}
 this.face([P(a0,b1+e,z-drop),P(a1,b1+e,z-drop),P(a1,m,z+rise),P(a0,m,z+rise)],mat,two)
 this.face([P(a0,b0-e,z-drop),P(a1,b0-e,z-drop),P(a1,m,z+rise),P(a0,m,z+rise)],mat,two)
 // barge boards at the ends and the eaves' edge
 for(const a of [a0,a1])for(const [q0,q1] of [[b1+e,m],[b0-e,m]])this.face([P(a,q0,z-drop),P(a,q1,z+rise),P(a,q1,z+rise-t),P(a,q0,z-drop-t)],o.trim||'wood',{two:true,lay:'flat',light:a==a1?1:2,lift:.01})
 for(const q of [b0-e,b1+e])this.face([P(a0,q,z-drop),P(a1,q,z-drop),P(a1,q,z-drop-t),P(a0,q,z-drop-t)],mat,{two:true,lay:'flat',light:1})
 // a lit ridge
 this.bar(P(a0,m,z+rise+.6),P(a1,m,z+rise+.6),mat,4,1)
 for(const a of axis=='x'?[x0,x1]:[y0,y1])this.face([P(a,b0,z),P(a,b1,z),P(a,m,z+rise)],G,{two:true,lay:o.gableLay||(G=='lime'?'flat':undefined)})
 return {ridge:z+rise,mid:axis=='x'?[(x0+x1)/2,m]:[m,(y0+y1)/2]}
 }
 // four slopes to a point
 spire(b,rise,mat,o={}){
 const e=o.over??.07,mx=(b.x0+b.x1)/2,my=(b.y0+b.y1)/2,t=[mx,my,b.z1+rise],q=[[b.x0-e,b.y0-e],[b.x0-e,b.y1+e],[b.x1+e,b.y1+e],[b.x1+e,b.y0-e]].map(p=>[...p,b.z1])
 for(let k=0;k<4;k++)this.face([q[k],q[(k+1)%4],t],mat,{two:true,...o});return t
 }
 tube(cx,cy,r,z0,z1,mat,o={}){
 const n=o.n||12,r2=o.r2??r,ring=(R,z)=>[...Array(n)].map((_,k)=>{const a=(k+.5)*2*Math.PI/n;return [cx+Math.cos(a)*R,cy+Math.sin(a)*R,z]}),A=ring(r,z0),B=ring(r2,z1)
 for(let k=0;k<n;k++){const j=(k+1)%n;this.face(r2>.001?[A[j],A[k],B[k],B[j]]:[A[j],A[k],[cx,cy,z1]],mat,{two:true,lay:'flat',...o})}
 if(r2>.001&&o.top!==null)this.face(B,o.top||mat,{two:true,lay:o.topLay||'flat',light:o.topLight})
 return this
 }
 // a ball, lit from the upper left; leafy ones have a broken surface and edge
 ball(x,y,z,r,mat,o={}){
 const [sx,sy,d]=this.to(this.at([x,y,z])),R=r*PX,q=o.squash||1,rough=o.rough??0
 for(let Y=Math.floor(sy-R*q);Y<=sy+R*q;Y++)for(let X=Math.floor(sx-R);X<=sx+R;X++){
 const u=(X+.5-sx)/R,v=(Y+.5-sy)/(R*q),n=hash(X>>1,Y>>1,o.seed||3)-.5,m=u*u+v*v+(rough?n*rough*.5:0);if(m>1)continue
 const w=Math.sqrt(Math.max(0,1-u*u-v*v)),f=-u*.5-v*.66+w*.55+n*rough
 this.dot(X,Y,d+r*w,ink(mat,f>.86?4:f>.48?3:f>.02?2:f>-.42?1:0))
 }
 return this
 }
 // a line in space, w pixels thick
 bar(p,q,mat,light=2,w=1,lift=.02){
 const A=this.to(this.at(p)),B=this.to(this.at(q)),n=Math.ceil(Math.max(Math.abs(A[0]-B[0]),Math.abs(A[1]-B[1]),1))
 for(let k=0;k<=n;k++){const t=k/n,X=Math.floor(A[0]+(B[0]-A[0])*t),Y=Math.floor(A[1]+(B[1]-A[1])*t),d=A[2]+(B[2]-A[2])*t+lift
 for(let j=0;j<w;j++)for(let i=0;i<(Math.abs(A[1]-B[1])>Math.abs(A[0]-B[0])?w:1);i++)this.dot(X+i,Y+(Math.abs(A[1]-B[1])>Math.abs(A[0]-B[0])?0:j),d,ink(mat,light-(i+j&&w>1?1:0)),w<3?2:0)}
 return this
 }
 post(x,y,z0,z1,mat,light=2,w=2){return this.bar([x,y,z0],[x,y,z1],mat,light,w)}
 // ground in front of a door, a yard, paving: flat, with a ragged edge
 yard(x0,y0,x1,y1,mat='earth',o={}){
 const [p,q]=[this.at([x0,y0]),this.at([x1,y1])],lo=[Math.min(p[0],q[0]),Math.min(p[1],q[1])],hi=[Math.max(p[0],q[0]),Math.max(p[1],q[1])]
 return this.face([[x0,y0,.1],[x0,y1,.1],[x1,y1,.1],[x1,y0,.1]],mat,{lift:-.03,flat:true,light:o.light??2,lay:o.lay,hole:(x,y)=>{const e=Math.min(x-lo[0],hi[0]-x,y-lo[1],hi[1]-y);return e<.1*hash(Math.floor(x*14),Math.floor(y*14),7)}})
 }
 // a panel on a wall of box b: side s (+y), e (+x), n, w; its middle at f (0 to 1) along it, wide × tall pixels
 panel(b,side,f,z,wide,tall,mat,light=2,o={}){
 const h=wide/64,X=side=='s'||side=='n',c=X?b.x0+(b.x1-b.x0)*f:b.y0+(b.y1-b.y0)*f,out=.012,k=side=='s'?b.y1+out:side=='n'?b.y0-out:side=='e'?b.x1+out:b.x0-out
 const P=(t,v)=>X?[t,k,v]:[k,t,v],q=[P(c-h,z),P(c+h,z),P(c+h,z+tall),P(c-h,z+tall)]
 return this.face(side=='s'||side=='w'?q:q.reverse(),mat,{lay:'flat',light,lift:.03+(o.over||0),...o})
 }
 door(b,side,f=.5,wide=8,tall=12,mat='wood'){this.panel(b,side,f,b.z0,wide+2,tall+1,'wood',0);return this.panel(b,side,f,b.z0,wide,tall,mat,side=='s'||side=='n'?2:1,{over:.01,lay:'plank'})}
 window(b,side,f,z=8,o={}){
 const w=o.w||6,h=o.h||7,dark={skin:null};this.panel(b,side,f,z-1,w+2,h+2,o.trim||'wood',side=='s'?1:0,dark) // a frame shows on planks of the same wood
 this.panel(b,side,f,z,w,h,o.glass||'glow',0,{over:.01});return this.panel(b,side,f,z,1,h,o.trim||'wood',1,{over:.02,...dark})
 }
 windows(b,side,list,z,o){for(const f of list)this.window(b,side,f,z,o);return this}
 chimney(x,y,z0,z1,mat='stone',r=.09){this.box(x-r,y-r,x+r,y+r,z0,z1,mat,{lay:'block',top:null});this.box(x-r*1.25,y-r*1.25,x+r*1.25,y+r*1.25,z1,z1+3,mat,{lay:'flat'});return this.box(x-r*.6,y-r*.6,x+r*.6,y+r*.6,z1+3,z1+3.2,mat,{lay:'flat',top:'ink'})}
 fence(pts,mat='wood',tall=7){for(let k=0;k+1<pts.length;k++){const [a,b]=[pts[k],pts[k+1]],n=Math.max(1,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])*4));for(let j=0;j<=n;j++)this.post(a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n,0,tall,mat,2,1);for(const z of [tall*.45,tall*.9])this.bar([...a,z],[...b,z],mat,3)}return this}
 barrel(x,y,r=.09,h=9,mat='wood'){return this.tube(x,y,r,0,h,mat,{top:mat,topLight:4,n:8})}
 crate(x,y,z=0,r=.1,h=8){return this.box(x-r,y-r,x+r,y+r,z,z+h,'wood',{lay:'board'})}

 // the drawing done: ink the outline (each thing in the dark of its own paint) and settle shadows where one thing
 // stands behind another. Gives {w, h, data: RGBA, ax, ay (the footprint's middle), top (highest point, 0–1)}
 done({crop=true,line=true}={}){
 const {cols:W,rows:H,px,d,flat}=this,out=px.slice()
 if(line)for(let y=0;y<H;y++)for(let x=0;x<W;x++){
 const k=y*W+x;if(px[k]<0||flat[k])continue // flat 3: what goes on in the next tile's picture; no edge toward it (ornaments.mjs)
 const N=[y?k-W:-1,x?k-1:-1,x<W-1?k+1:-1,y<H-1?k+W:-1],solid=c=>c<names.length*5,step=(c,l)=>solid(c)?c-c%5+Math.max(0,l):c
 let edge=-1;N.forEach((q,j)=>{if(q<0||px[q]<0||flat[q]==1)edge=Math.max(edge,j)})
 if(edge>=0){out[k]=step(px[k],edge<2?Math.min(1,px[k]%5):0);continue}
 for(const q of N)if(d[q]-d[k]>.32){out[k]=step(px[k],px[k]%5-1);break}
 }
 for(let k=0;k<flat.length;k++)if(flat[k]==3)out[k]=-1
 let x0=W,y0=H,x1=-1,y1=-1;for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(out[y*W+x]>=0){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
 if(!crop||x1<0){x0=y0=0;x1=W-1;y1=H-1}
 const w=x1-x0+1,h=y1-y0+1,data=new Uint8ClampedArray(w*h*4);let tx=0,tn=0
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const c=out[(y+y0)*W+x+x0];if(c<0)continue;const q=(y*w+x)*4;[data[q],data[q+1],data[q+2]]=table[c];data[q+3]=255;if(!y){tx+=x;tn++}}
 return {w,h,data,ax:this.ax-x0,ay:this.ay-y0,top:tn?(tx/tn+.5)/w:.5}
 }
}
