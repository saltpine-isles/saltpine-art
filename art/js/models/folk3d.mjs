// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0 · Copyright 2026 Mechanacor3 (https://github.com/saltpine-isles)
// Small things for the walk (walk.mjs), as models that look along +x and stand at the origin; people are in
// people.mjs. Lengths in tiles, heights in pixels, 39 to a tile, as everywhere in the models.
import {ships,tree} from './scenes.mjs'
import {hashed as hash,PX} from './pixel.mjs'

const flat={lay:'flat'}
// a hand cart, pushed along +x by whoever walks behind it
export const cart=load=>m=>{
 m.box(.02,-.075,.24,.075,3.2,3.8,'wood',flat);for(const s of [-1,1]){m.box(.02,s*.075-.006,.24,s*.075+.006,3.8,6,'wood',flat);m.bar([.02,s*.05,4],[-.12,s*.045,5.4],'wood',2,1.2)
  const y=s*.095,ring=(r,mat,l,d)=>m.face([...Array(10)].map((_,k)=>{const a=k*Math.PI/5;return [.15+Math.cos(a)*r,y+d*s,3+Math.sin(a)*r*PX]}),mat,{two:true,lay:'flat',light:l});ring(.077,'slate',1,0);ring(.058,'wood',3,.006);ring(.02,'slate',1,.01)}
 m.box(.235,-.075,.247,.075,3.8,6,'wood',flat)
 if(load)for(const [x,y,z] of [[.08,-.03,5.4],[.17,.02,5.4],[.12,.03,5.6]])m.ball(x,y,z,.045,load,{rough:.2})
}
// a tile of a field; seed: which of a few
export const crops={
 grain:seed=>m=>{for(let r=0;r<7;r++)for(let k=0;k<11;k++)for(let j=0;j<3;j++){ // stalks in rows, each with an ear: two flat leaves crossed, nodding a little
  const n=k*3+j,x=-.47+k*.09+j*.028+(hash(r,n,seed)-.5)*.03,y=-.42+r*.14+(hash(n,r,seed)-.5)*.07,h=6.2+hash(r,n,seed+4)*2.6,lean=(hash(r,n,seed+7)-.5)*.05,e=hash(n,r,seed+9)*3.14
  const p=(q,w,z)=>[x+lean+Math.cos(q)*w+z*.005,y+Math.sin(q)*w,h-.3+z],u=Math.cos(e+.8)*.0065,v=Math.sin(e+.8)*.0065
  m.face([[x-u*1.6,y-v*1.6,0],[x+u*1.6,y+v*1.6,0],[x+u+lean,y+v,h],[x-u+lean,y-v,h]],'thatch',{two:true,lay:'flat',light:1+n%3})
  for(const q of [e,e+1.57])m.face([p(q,0,0),p(q,.0125,.8),p(q,.011,2.2),p(q,0,3.4),p(q,-.011,2.2),p(q,-.0125,.8)],n%4?'thatch':'gold',{two:true,lay:'flat',light:n%4?4:3})}},
 cotton:seed=>m=>{for(let r=0;r<4;r++)for(let k=0;k<4;k++){const x=-.36+k*.24+(hash(r,k,seed)-.5)*.05,y=-.36+r*.24;m.ball(x,y,3.4,.07,'leaf',{rough:.6,seed:r+k+seed});for(let j=0;j<4;j++){const a=hash(r*4+k,j,seed)*6.28;m.ball(x+Math.cos(a)*.05,y+Math.sin(a)*.05,3.6+hash(j,k,r)*2.4,.022,'lime')}}},
 apple:seed=>m=>{tree(m,'orchard',0,0,.8,seed+1);apples(.8,seed)(m)},
 cane:seed=>m=>{for(let r=0;r<5;r++)for(let k=0;k<6;k++){const x=-.42+k*.165+(hash(r,k,seed)-.5)*.07,y=-.4+r*.2+(hash(k,r,seed)-.5)*.06,h=13+hash(r,k,seed+4)*6
  m.bar([x,y,0],[x+.01,y,h],'leaf',3,1.3);for(let j=0;j<3;j++){const a=j*2.1+hash(r,k,j)*2,q=[x+Math.cos(a)*.09,y+Math.sin(a)*.09];m.face([[x,y,h-2-j*2],[(x+q[0])/2+.012,(y+q[1])/2,h+1.6-j*2],[q[0],q[1],h-2.5-j*2],[(x+q[0])/2-.012,(y+q[1])/2,h+.8-j*2]],'leaf',{two:true,lay:'flat'})}}},
}
export const furrows=m=>{for(let r=0;r<7;r++)m.box(-.48,-.46+r*.14,.48,-.4+r*.14,0,.5,'earth',{lay:'rough'})}
export const FENCE=8 // pixels high
export const fence=m=>{for(const x of [-.5,-.17,.17])m.post(x,0,0,FENCE,'wood',2,2);for(const z of [3,6.2])m.box(-.5,-.012,.5,.012,z,z+1,'wood',flat)}
// a bridge's tile, along x: planks a little above the banks, and a rail at each side
export const bridge=m=>{
 for(let k=0;k<8;k++)m.box(-.5+k*.125,-.36,-.385+k*.125,.36,.4,1.3,'wood',flat)
 for(const s of [-1,1]){m.box(-.5,s*.3-.03,.5,s*.3+.03,-7,.4,'wood',flat);for(const x of [-.42,0,.42])m.post(x,s*.34,0,8,'wood',2,1.6);m.box(-.5,s*.34-.012,.5,s*.34+.012,7,8,'wood',flat)}
}
// a tuft of something on the meadow
export const tufts=[m=>{for(let j=0;j<5;j++){const a=j*1.3,r=.05+.03*(j%2);m.ball(Math.cos(a)*r,Math.sin(a)*r,1.6+j%3,.055,'leaf',{rough:.6,seed:j})}},m=>{for(const [x,y,r] of [[0,0,.07],[.09,.03,.045],[-.05,.08,.035]])m.ball(x,y,.8,r,'stone',{rough:.5,seed:3,squash:.8})}]
const apples=(k,seed)=>m=>{for(let j=0;j<9;j++){const a=hash(j,seed)*6.28,b=.3+hash(seed,j)*1.4;m.ball(Math.cos(a)*Math.sin(b)*.29*k,Math.sin(a)*Math.sin(b)*.29*k,25*k+Math.cos(b)*.29*k*PX,.022,'apple')}}
export const trees=(kind,seed)=>m=>{tree(m,kind,0,0,1,seed+1);if(kind=='orchard')apples(1,seed)(m)}
// the animals close up, looking along +x; the board draws its own (scenes.mjs)
const legs=(m,x,y,h,mat,w,hoof)=>{for(const a of [-x,x])for(const b of [-y,y]){m.bar([a,b,h+1.5],[a,b,1],mat,2,w);m.bar([a,b,1.2],[a+.006,b,0],hoof,1,w*1.15)}}
const eyes=(m,x,y,z)=>{for(const s of [-1,1])m.ball(x,s*y,z,.008,'ink')}
// a head and its neck, let down to the grass: turned about the shoulder at (x, z)
const bowed=(m,down,[x,z],a,fn)=>{if(!down)return fn();const own=Object.hasOwn(m,'at')?m.at:null,at=m.at.bind(m),c=Math.cos(a),s=Math.sin(a);m.at=([p,q,h=0])=>{const u=p-x,v=(h-z)/PX;return at([x+u*c+v*s,q,z+(v*c-u*s)*PX])};try{fn()}finally{if(own)m.at=own;else delete m.at}}
export const animals={
 sheep:(m,down)=>{legs(m,.09,.05,5,'ink',1.8,'ink');m.ball(-.06,0,9,.125,'lime',{rough:.4,squash:.9});m.ball(.06,0,9.2,.12,'lime',{rough:.4,seed:3,squash:.9});m.ball(-.185,0,9.5,.03,'lime',{rough:.4})
  bowed(m,down,[.13,9.5],.95,()=>{m.bar([.13,0,10],[.2,0,12],'lime',2,4);m.ball(.2,0,12.4,.055,'wood');m.ball(.24,0,11.4,.036,'wood');m.ball(.178,0,14,.045,'lime',{rough:.5});for(const s of [-1,1])m.bar([.185,s*.04,13],[.175,s*.085,12.2],'wood',2,1.6);eyes(m,.238,.034,13)})},
 goat:(m,down)=>{legs(m,.105,.045,5.5,'earth',1.8,'ink');m.ball(-.08,0,9.4,.098,'earth');m.ball(0,0,9.2,.094,'earth');m.ball(.075,0,9.6,.095,'earth');m.bar([-.16,0,11],[-.2,0,13.2],'earth',3,1.6)
  bowed(m,down,[.1,10],1.25,()=>{m.bar([.1,0,10.5],[.185,0,15],'earth',2,4.4);m.ball(.195,0,15.6,.05,'earth');m.bar([.2,0,15.4],[.262,0,13.9],'earth',3,3.2);m.ball(.262,0,13.9,.022,'rose');m.bar([.24,0,13.2],[.232,0,11.2],'lime',2,1.5)
  for(const s of [-1,1]){m.bar([.185,s*.034,16],[.165,s*.085,15.2],'earth',2,1.6);m.bar([.19,s*.018,17],[.165,s*.024,19.4],'stone',3,1.4);m.bar([.165,s*.024,19.2],[.125,s*.032,20.6],'stone',3,1)}eyes(m,.225,.032,16)})},
 pig:(m,down)=>{legs(m,.1,.05,4,'rose',2.2,'ink');m.ball(-.07,0,8,.12,'rose',{squash:.85});m.ball(.06,0,8,.115,'rose',{squash:.85});m.bar([-.18,0,9],[-.215,.012,10.6],'rose',3,1.2);m.bar([-.215,.012,10.6],[-.2,-.012,11.8],'rose',3,1)
  bowed(m,down,[.13,8],.75,()=>{m.ball(.175,0,8.8,.082,'rose',{squash:.95});m.bar([.23,0,8.2],[.272,0,7.6],'rose',3,3.4);for(const s of [-1,1]){m.ball(.274,s*.013,7.8,.006,'ink');m.bar([.17,s*.045,11],[.2,s*.072,12.6],'rose',2,2)}eyes(m,.243,.035,10)})},
 cow:(m,down)=>{legs(m,.15,.065,7,'lime',2.6,'ink');m.ball(-.11,0,12,.142,'lime');m.ball(.015,0,12,.14,'wood');m.ball(.13,0,12.2,.135,'lime');m.ball(-.09,0,7.4,.05,'rose',{squash:.8});m.bar([-.24,0,14],[-.265,0,6.5],'wood',2,1.2);m.ball(-.265,0,6,.02,'ink')
  bowed(m,down,[.17,12.5],1,()=>{m.bar([.2,0,13],[.28,0,15.5],'wood',2,6);m.ball(.295,0,16,.072,'wood');m.bar([.31,0,15.4],[.37,0,13.9],'wood',2,4.6);m.ball(.378,0,13.7,.042,'rose',{squash:.8})
  for(const s of [-1,1]){m.bar([.28,s*.05,17],[.265,s*.12,16.4],'wood',2,2.2);m.bar([.285,s*.035,18],[.29,s*.075,20.4],'lime',3,1.4)}eyes(m,.345,.045,17)})},
}
export {ships}
// The trading cart of the fleet: an ox before a covered wagon, the way it goes along +x. resting: the ox has its head
// down. The pole at the back is the highest point, for the company's pennant.
const shifted=(m,d,fn)=>{const own=Object.hasOwn(m,'at')?m.at:null,at=m.at.bind(m);m.at=([p,q,h=0])=>at([p+d,q,h]);try{fn()}finally{if(own)m.at=own;else delete m.at}}
export const wagon=resting=>m=>{
 const R=.115,z=R*PX,x0=-.56,x1=.02,Y=.15
 for(const x of [x0+.12,x1-.1])for(const s of [-1,1]){const y=s*(Y+.045),ring=(r,mat,l,d)=>m.face([...Array(9)].map((_,k)=>{const a=k*Math.PI/4.5;return [x+Math.cos(a)*r,y+d*s,z+Math.sin(a)*r*PX]}),mat,{two:true,lay:'flat',light:l});ring(R,'slate',1,0);ring(R*.8,'earth',3,.006);for(const a of [.4,1.97])m.bar([x-Math.cos(a)*R*.8,y+s*.012,z-Math.sin(a)*R*.8*PX],[x+Math.cos(a)*R*.8,y+s*.012,z+Math.sin(a)*R*.8*PX],'wood',1,1)}
 m.box(x0,-Y,x1,Y,z+.6,z+2,'wood',flat);for(const s of [-1,1])m.box(x0,s*Y-.012,x1,s*Y+.012,z+2,z+7,'wood',{lay:'board'});m.box(x0-.012,-Y,x0+.012,Y,z+2,z+6,'wood',flat)
 for(const [x,y,c] of [[x0+.09,-.06,'earth'],[x0+.1,.07,'clay']])m.box(x-.06,y-.055,x+.06,y+.055,z+2,z+7.4,c,flat)
 // the canvas over its hoops, open at both ends
 const n=5,p=(k,x)=>{const a=Math.PI*k/n;return [x,-Math.cos(a)*(Y+.02),z+7+Math.sin(a)*11]},a=x0+.16,b=x1+.03
 for(let k=0;k<n;k++)m.face([p(k,a),p(k+1,a),p(k+1,b),p(k,b)],'lime',{two:true,lay:'flat',light:k==0||k==n-1?2:k<2?3:4});for(let k=0;k<n;k++)m.bar(p(k,b),p(k+1,b),'thatch',2,1.1)
 m.post(x0+.02,0,z+2,z+31,'wood',2,1.3)
 for(const s of [-1,1])m.bar([x1,s*.09,z+2],[.42,s*.1,8.6],'wood',2,1.4)
 m.bar([.4,-.11,11.6],[.4,.11,11.6],'wood',1,2);shifted(m,.3,()=>animals.cow(m,resting))
}
// --- for the games of the walk ------------------------------------------------------------------------------------------
// a boat for one, its floor at the water's height; c: what its sail is made of
export const dinghy=c=>m=>{
 const S=[[-.34,.1,6.4],[-.14,.145,5.4],[.12,.14,5.4],[.3,.075,6.6],[.42,0,8]],lo=([x,w])=>[x-(x>.4?.05:0),w*.62]
 for(let k=0;k<4;k++)for(const s of [-1,1]){const [x0,w0,z0]=S[k],[x1,w1,z1]=S[k+1],[a0,b0]=lo(S[k]),[a1,b1]=lo(S[k+1]);m.face([[a0,s*b0,-2],[a1,s*b1,-2],[x1,s*w1,z1],[x0,s*w0,z0]],'wood',{two:true,lay:'flat',light:s<0?2:3});m.bar([x0,s*w0,z0],[x1,s*w1,z1],c,3,1.6)}
 m.face([[-.34,-.062,-2],[-.34,.062,-2],[-.34,.1,6.4],[-.34,-.1,6.4]],'wood',{two:true,lay:'flat',light:2});m.bar([-.34,-.1,6.4],[-.34,.1,6.4],c,3,1.6)
 m.face([[-.34,-.08,1],[-.34,.08,1],[.12,.11,1],[.36,0,1],[.12,-.11,1]],'wood',{two:true,lay:'flat',light:1});m.box(.02,-.12,.07,.12,3.4,4.2,'wood',flat)
 m.post(.14,0,1,28,'wood',2,1.6);m.bar([.14,0,9.5],[-.27,.05,10.5],'wood',2,1.2)
 const P=(u,v)=>[.13-.4*u*(1-v),.05*u*(1-v)+Math.sin(Math.PI*u)*.05*(1-v),10.5+16*v];for(let i=0;i<3;i++)for(let j=0;j<3;j++)m.face([P(i/3,j/3),P((i+1)/3,j/3),P((i+1)/3,(j+1)/3),P(i/3,(j+1)/3)],c,{two:true,lay:'flat',light:j==1?4:3})
 m.face([[.15,0,25],[.4,0,9],[.17,-.03,10]],'lime',{two:true,lay:'flat',light:4})
}
// a buoy with a pennant, and a red float on its rope
export const buoy=(c,end)=>m=>{m.ball(0,0,1,.13,c,{squash:.85});m.tube(0,0,.09,3,9,c,{r2:.04,n:8,lay:'flat'});m.post(0,0,8,30,'wood',2,1.8);for(let k=0;k<(end?6:1);k++)end?m.face([[.01+(k%3)*.09,0,29-(k>2?4:0)],[.1+(k%3)*.09,0,29-(k>2?4:0)],[.1+(k%3)*.09,0,25-(k>2?4:0)],[.01+(k%3)*.09,0,25-(k>2?4:0)]],(k+(k>2))%2?'ink':'lime',{two:true,lay:'flat',light:3}):m.face([[.01,0,30],[.26,0,26],[.01,0,22]],c,{two:true,lay:'flat',light:3})}
export const float=m=>{m.ball(0,0,.6,.085,'clay',{squash:.8});m.ball(0,0,3,.03,'lime');m.bar([0,0,.4],[.35,0,-.6],'thatch',2,1.4);m.bar([.35,0,-.6],[.7,0,.4],'thatch',2,1.4)}
// the sheepfold: trodden earth within r tiles, a ring of posts, and a pennant to find it by
export const fold=r=>m=>{
 const n=18,p=(k,q=r,z=.3)=>[Math.cos(k/n*6.2832)*q,Math.sin(k/n*6.2832)*q,z];m.face([...Array(n)].map((_,k)=>p(k)),'earth',{two:true,lay:'rough',light:3})
 for(let k=0;k<n;k++){const [x,y]=p(k);m.post(x,y,0,8,'lime',3,2);if(k%2)m.bar(p(k,r,6),p(k+1,r,6),'wood',3,1.4)}
 m.post(0,0,0,58,'wood',2,2.4);m.face([[0,0,58],[.42,0,52],[0,0,46]],'gold',{two:true,lay:'flat',light:3})
}
// a piece of ground that is about to sink
export const ember=m=>{m.face([[-.47,-.47,.5],[.47,-.47,.5],[.47,.47,.5],[-.47,.47,.5]],'ember',{two:true,lay:'flat',light:3})}

// --- the sea serpent ---------------------------------------------------------------------------------------------
// In three kinds of pieces that go one behind the other through the water, z = 0 its surface, all looking along +x:
//   serpentHead(rise, turn, gape, mood)  neck and head, its foot at (0, 0). rise: 0 along the water … 1 reared up, 2.5 tiles
//                                  high; turn: where it looks, in radians away from +x, up to 1.4 (toward +y above 0); gape: how far
//                                  its mouth is open, 0 … 1, wide open with the water it will spit in its throat; mood: 0 sulky … 1
//                                  friendly: brows and ears up, big eyes, rosy cheeks, its tongue out: to be told apart from the beach
//   serpentHump(tall)              an arch of its back about (0, 0), 1.1 tiles long at the water; tall: 0 nearly under … 1
//   serpentTail(lift)              the end of it, from (0, 0) back; lift: 0 low … 1 held up
// The bends are built into the model: go through them in steps, or every frame makes a new one. Fierce, and nobody's
// nightmare: big eyes, a smile, two crooked teeth.
const TAU=Math.PI*2,SCALE={skin:'roof-clay',tint:true},BELLY={skin:'mat-cloth',tint:true},FIN={two:true,lay:'flat',skin:'mat-cloth',tint:true}
const mix3=(a,b,t)=>a.map((v,k)=>v+(b[k]-v)*t),bez=(P,t)=>{const u=1-t;return [0,1].map(k=>u*u*u*P[0][k]+3*u*u*t*P[1][k]+3*u*t*t*P[2][k]+t*t*t*P[3][k])}
const unit=v=>{const l=Math.hypot(...v)||1;return v.map(q=>q/l)},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
// a body along points {p: [x, y, z] in tiles, r, yaw}: pale below, with a comb of fins. Gives its last frame
function body(m,pts,{fins=.09,from=0,to=1,back='sea'}={}){
 const N=10,F=pts.map(({p,r,yaw=0},j)=>{const A=pts[Math.max(0,j-1)].p,B=pts[Math.min(pts.length-1,j+1)].p,T=unit(B.map((v,k)=>v-A[k]));let S=[-Math.sin(yaw),Math.cos(yaw),0];const d=S[0]*T[0]+S[1]*T[1];S=unit(S.map((v,k)=>v-T[k]*d));return {p,r,T,S,D:cross(T,S)}})
 const at=(f,a,r=f.r)=>f.p.map((v,k)=>(v+(f.S[k]*Math.cos(a)+f.D[k]*Math.sin(a))*r)*(k==2?PX:1)),L=pts.length-1
 for(let j=0;j<L;j++){const A=F[j],B=F[j+1]
  for(let k=0;k<N;k++){const a=k*TAU/N,b=a+TAU/N,s=Math.sin(a+TAU/N/2);m.face([at(A,a),at(A,b),at(B,b),at(B,a)],s<-.55?'lime':back,{two:true,lay:s<-.55?'board':'tile',light:s>.5?3:2,...s<-.55?BELLY:SCALE})}
  const t=j/L;if(t>=from&&t<=to&&fins){const h=fins*(.7+.5*Math.sin(Math.PI*(t-from)/(to-from||1))),q=[0,1,2].map(k=>B.p[k]+B.D[k]*(B.r+h)-B.T[k]*h*.55);m.face([at(A,Math.PI/2,A.r*.9),at(B,Math.PI/2,B.r*.9),[q[0],q[1],q[2]*PX]],'clay',{...FIN,light:3})}}
 return F[L]
}
export const serpentHead=(rise=1,turn=0,gape=.35,mood=0)=>m=>{
 const low=[[-.1,-.35],[.02,.3],[.3,.5],[.62,.36]],high=[[-.05,-.35],[.5,.65],[-.72,1.5],[.02,1.95]],P=low.map((p,k)=>mix3(p,high[k],rise)),n=12
 const pts=[...Array(n+1)].map((_,j)=>{const t=j/n,[x,z]=bez(P,t),yaw=turn*t*t*(3-2*t);return {p:[Math.cos(yaw)*x,Math.sin(yaw)*x,z],r:.25-.075*t,yaw}})
 const e=body(m,pts,{fins:.11,from:.15}),dip=-.12-(.42-.17*gape)*Math.max(0,rise*2-1) // reared up it looks down at the shore: held level, all one sees from there is its chin
 const c=Math.cos(turn),s=Math.sin(turn),cd=Math.cos(dip),sd=Math.sin(-dip),K=1.5
 // a point of the head: along, to its left, up, in tiles from where the neck ends
 const H=(u,v,w)=>{u*=K;v*=K;w*=K;const f=u*cd+w*sd,h=w*cd-u*sd;return [e.p[0]+c*f-s*v,e.p[1]+s*f+c*v,(e.p[2]+h)*PX]}
 const jaw=gape*.55,J=(u,v,w)=>{const d=u-.04,h=w+.05,q=Math.cos(jaw),g=Math.sin(jaw);return H(.04+d*q+h*g,v,-.05+h*q-d*g)}
 // a shape through cuts [along, half as wide, top, bottom], rounded above and flat below, or the other way about
 const loft=(at,cuts,o)=>{const R=cuts.map(([u,w,t,b])=>o.under?[[w,t],[w*.96,(t+b)/2],[w*.55,b],[-w*.55,b],[-w*.96,(t+b)/2],[-w,t]].map(([v,z])=>at(u,v,z)):[[w*.9,b],[w,b+(t-b)*.45],[w*.72,b+(t-b)*.86],[w*.25,t],[-w*.25,t],[-w*.72,b+(t-b)*.86],[-w,b+(t-b)*.45],[-w*.9,b]].map(([v,z])=>at(u,v,z)))
  for(let j=0;j+1<R.length;j++)for(let k=0;k<R[j].length;k++){const i=(k+1)%R[j].length,flat_=i==0;m.face([R[j][k],R[j][i],R[j+1][i],R[j+1][k]],flat_?'rose':o.mat,{two:true,lay:flat_?'flat':o.lay,light:flat_?2:o.under?2:k>1&&k<5?3:2,...flat_?{}:o.skin})}
  m.face(R[0],o.mat,{two:true,lay:'flat',light:1,...o.skin});m.face(R[R.length-1],o.mat,{two:true,lay:'flat',light:2,...o.skin})}
 loft(H,[[-.13,.12,.1,-.13],[-.02,.185,.17,-.09],[.1,.19,.175,-.05],[.2,.15,.11,-.045],[.34,.135,.075,-.045],[.45,.14,.085,-.045],[.52,.1,.055,-.03]],{mat:'sea',lay:'tile',skin:SCALE})
 loft(J,[[-.08,.13,-.06,-.14],[.05,.155,-.055,-.13],[.2,.13,-.055,-.115],[.36,.12,-.055,-.105],[.47,.085,-.05,-.085]],{mat:'lime',lay:'board',skin:BELLY,under:true})
 // teeth: a row of small ones above, and two from below that never fitted
 const tooth=(at,u,v,z,h,w=.017)=>{for(const [a,b] of [[w,0],[0,w]])m.face([at(u-a,v-b,z),at(u+a,v+b,z),at(u,v,z+h)],'lime',{two:true,lay:'flat',light:4})}
 for(const q of [-1,1]){for(const [u,v] of [[.2,.128],[.27,.125],[.34,.118],[.41,.118]])tooth(H,u,q*v,-.042,-.036);tooth(J,.4,q*.095,-.055,.11,.024)
  // eyes under a brow, the ear fin, a horn, a whisker, a nostril
  m.ball(...H(.125,q*.147,.09),.112+.022*mood,'glow');m.ball(...H(.172+.012*mood,q*(.192+.008*mood),.09),.053+.02*mood,'ink');m.ball(...H(.196+.022*mood,q*(.208+.014*mood),.114),.018+.012*mood,'lime')
  if(mood>.5){m.face([...Array(8)].map((_,k)=>H(.285+.05*Math.cos(k*TAU/8),q*.157,.012+.036*Math.sin(k*TAU/8))),'rose',{two:true,lay:'flat',light:3});let p=H(.4,q*.142,-.03);for(const [u,v,w] of [[.28,.152,-.05],[.16,.178,-.035],[.09,.19,.015]]){const n=H(u,q*v,w);m.bar(p,n,'ink',1,1.8);p=n}} // cheeks and a smile
  m.face([H(-.01,q*.07,.18+.05*mood),H(.235-.05*mood,q*.07,.12+.14*mood),H(.225-.05*mood,q*.215,.13+.1*mood),H(.02,q*.235,.19-.01*mood)],'sea',{two:true,lay:'flat',light:1,...SCALE})
  for(let k=0;k<4;k++){const f=(j,r)=>{const a=-.55+j*.42+.75*mood;return H(-.05-Math.cos(a)*r,q*(.165+r*.55),.02+Math.sin(a)*r)};m.face([f(k,.03),f(k+1,.03),f(k+.9,.3-.03*k),f(k+.1,.3-.03*k)],k%2?'gold':'clay',{...FIN,light:3});m.bar(f(k+.5,.03),f(k+.5,.31-.03*k),'clay',1,1.4)}
  let a=H(-.02,q*.1,.15);for(const [u,v,w,r] of [[-.09,.12,.27,4.4],[-.18,.13,.35,3.4],[-.27,.12,.37,2.2]]){const b=H(u,q*v,w);m.bar(a,b,'gold',3,r*1.25);a=b}
  a=H(.47,q*.11,-.01);for(const [u,v,w] of [[.53,.2,-.06],[.5,.29,-.03],[.44,.35,.03]]){const b=H(u,q*v,w);m.bar(a,b,'gold',3,1.6);a=b}
  m.ball(...H(.475,q*.06,.088),.026,'ink')}
 if(mood>.5){const t=[[.2,.05,-.052],[.42,.055,-.045],[.53,.05,-.06],[.57,.045,-.15],[.55,.03,-.22]];for(let k=0;k+1<t.length;k++){const [a,w,h]=t[k],[b,x,i]=t[k+1];m.face([J(a,-w-.03,h),J(a,w-.03,h),J(b,x-.03,i),J(b,-x-.03,i)],'rose',{two:true,lay:'flat',light:k>1?3:2})}}
 else if(gape>.9){m.ball(...J(.24,0,.035),.17,'sea');for(const [u,v,w,r] of [[.4,-.07,.05,.05],[.44,.06,.02,.04],[.5,0,.06,.035]])m.ball(...J(u,v,w),r,'sea')}
 m.face([H(-.1,0,.12),H(.1,0,.17),H(-.12,0,.36)],'clay',{...FIN,light:3});m.face([H(.06,0,.17),H(.2,0,.11),H(.02,0,.29)],'gold',{...FIN,light:3})
}
export const serpentHump=(tall=1)=>m=>{const n=12;body(m,[...Array(n+1)].map((_,j)=>{const t=j/n,h=.12+.42*tall;return {p:[(t-.5)*1.3,0,Math.sin(Math.PI*t)*(h+.3)-.38],r:.15+.075*Math.sin(Math.PI*t)}}),{fins:.13,from:.1,to:.9})}
export const serpentTail=(lift=1)=>m=>{
 const P=[[0,-.35],[-.2,.25+.1*lift],[-.5,.1+.45*lift],[-.95,.12+.75*lift]],n=11,pts=[...Array(n+1)].map((_,j)=>{const t=1-j/n,[x,z]=bez(P,t);return {p:[x,0,z],r:.17-.14*t}}) // from the tip, so that its back is up
 body(m,pts,{fins:.07,from:.3,to:.9});const [x,,z]=pts[0].p,d=unit([x-pts[2].p[0],0,z-pts[2].p[2]]),f=(u,v,w=0)=>[x+d[0]*u-d[2]*w,v,(z+d[2]*u+d[0]*w)*PX]
 for(const q of [-1,1]){m.face([f(-.05,0),f(.06,q*.2),f(.3,q*.27),f(.14,0)],'clay',{...FIN,light:3});m.face([f(-.06,0,.01),f(.03,q*.12,.01),f(.14,q*.15,.01),f(.08,0,.01)],'gold',{...FIN,light:3});m.bar(f(-.03,0),f(.27,q*.25),'clay',1,1.6)}
}
