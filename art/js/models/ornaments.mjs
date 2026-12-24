// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0 · Copyright 2026 Mechanacor3 (https://github.com/saltpine-isles)
// Ornaments: one tile each, no work done there. For the look of a town and the games of the walk: what one
// hides behind, climbs on and sits by. The same drawing serves the Simple style (scenes.mjs) and the Modelled one and
// the walk (models.mjs).
//   ornaments[id]   {name, note, n: how many variants, up: room above the ground, make(v): m => …}
// Each lies from (0, 0) to (1, 1), its front toward +y. Lengths in tiles, heights in pixels, 39 to a tile. A person is 11
// high, steps up 6.6 and jumps 11 (town.mjs, walk.mjs): keep tops flat, and their heights to that.
// Hedges and walls are made of arms from the middle to the sides of the tile, a name for each set: 'hedge-1' to 'hedge-15',
// bit k for side k: +x, +y, −x, −y. Two that meet join without a gap; 5 and 10 run straight through and end clean.
import {hashed as hash,PX} from './pixel.mjs'

const TAU=Math.PI*2,flat={two:true,lay:'flat'},ashlar={lay:'ashlar',skin:'wall-ashlar'}
const round=(n,x,y,r,z,from=0)=>[...Array(n)].map((_,k)=>{const a=from+(k+.5)*TAU/n;return [x+Math.cos(a)*r,y+Math.sin(a)*r,z]})
const water=(m,x,y,r,z)=>m.face(round(14,x,y,r,z),'sea',{two:true,light:2,skin:'mat-water',tex:(p,q)=>hash(p>>2,q,3)>.86?1:0})
// a flat ring to stand on
const rim=(m,x,y,r0,r1,z,mat,o)=>{const n=14,A=round(n,x,y,r0,z),B=round(n,x,y,r1,z);for(let k=0;k<n;k++){const j=(k+1)%n;m.face([A[k],B[k],B[j],A[j]],mat,{...flat,light:3,...o})}}
// drawn larger or smaller, turned and somewhere else
const put=(m,x,y,z,k,a,fn)=>{const own=Object.hasOwn(m,'at')?m.at:null,at=m.at.bind(m),ball=m.ball.bind(m),c=Math.cos(a),s=Math.sin(a)
 m.at=p=>at([x+(p[0]*c-p[1]*s)*k,y+(p[0]*s+p[1]*c)*k,z+(p[2]||0)*k]);m.ball=(p,q,h,r,...o)=>ball(p,q,h,r*k,...o)
 try{fn()}finally{if(own)m.at=own;else delete m.at;delete m.ball}}

// a line thinner than any bar, w pixels: two crossed strips; a bar in the Simple style
const thread=(m,p,q,mat,w,o={})=>{if(!m.verts)return m.bar(p,q,mat,o.light??3,1);const L=Math.hypot(q[0]-p[0],q[1]-p[1])||1,e=w/PX/2,a=-(q[1]-p[1])/L*e||e,b=(q[0]-p[0])/L*e
 m.face([[p[0]-a,p[1]-b,p[2]],[p[0]+a,p[1]+b,p[2]],[q[0]+a,q[1]+b,q[2]],[q[0]-a,q[1]-b,q[2]]],mat,{...flat,light:3,...o});m.face([[p[0],p[1],p[2]-w/2],[p[0],p[1],p[2]+w/2],[q[0],q[1],q[2]+w/2],[q[0],q[1],q[2]-w/2]],mat,{...flat,light:3,...o})}
// little flags on a line that sags by d pixels (assets.mjs has the same for the workshop; not taken from there, for that file and
// designs.mjs load each other, in that order)
const flags=(m,a,b,n,d,mats,size)=>{const p=f=>[0,1,2].map(j=>a[j]+(b[j]-a[j])*f-(j==2?d*(1-(2*f-1)**2):0));for(let k=0;k<n;k++){const q=p((k+.12)/n),r=p((k+.88)/n);m.face([q,r,[(q[0]+r[0])/2,(q[1]+r[1])/2,(q[2]+r[2])/2-size]],mats[k%mats.length],{...flat,light:3})}for(let k=0;k<6;k++)thread(m,p(k/6),p((k+1)/6),'thatch',.7)}

// --- hedges and walls ------------------------------------------------------------------------------------------------
const sides=[[1,0],[0,1],[-1,0],[0,-1]]
// a run of one section, [across, up] from its left foot over the top to its right one, from s0 to s1 along side k
function run(m,k,s0,s1,section,paint){
 const [dx,dy]=sides[k],p=(s,[a,z])=>[.5+dx*s-dy*a,.5+dy*s+dx*a,z]
 const piece=(a,b,o)=>{for(let j=0;j+1<section.length;j++){const [mat,q]=paint(j);m.face([p(a,section[j]),p(a,section[j+1]),p(b,section[j+1]),p(b,section[j])],mat,{two:true,...q,...o})}}
 piece(s0,s1)
 for(const [s,e] of [[s0,-1],[s1,1]])if(Math.abs(s)==.5){
  const [mat,q]=paint(-1),[X,Y]=m.at([.5+dx*s,.5+dy*s,0])
  // the Simple style inks an outline: none where the next tile carries on behind this one
  if(!m.verts&&X+Y<.99)piece(s,s+e*.12,{flat:3});else for(const end of section.ends||[section])m.face(end.map(c=>p(s,c)),mat,{two:true,...q})}
}
const straight=mask=>mask==5||mask==10
const arms=(m,mask,section,paint)=>{if(straight(mask))run(m,mask==5?0:1,-.5,.5,section,paint);else for(let k=0;k<4;k++)if(mask>>k&1)run(m,k,0,.5,section,paint)}
const hedge=mask=>m=>{
 const leaf=o=>['leaf',{lay:'rough',...o}],W=.15,H=12.4
 arms(m,mask,[[-W,0],[-W-.012,H*.8],[-W+.035,H],[W-.035,H],[W+.012,H*.8],[W,0]],j=>leaf(j==2?{light:3}:{}))
 // clipped to a block where it turns, parts or ends
 if(!straight(mask)){const R=.19,Q=(r,z)=>[[-r,-r],[r,-r],[r,r],[-r,r]].map(([a,b])=>[.5+a,.5+b,z]),l=[Q(R-.01,0),Q(R,11.4),Q(R-.04,14)];for(let j=0;j<2;j++)for(let k=0;k<4;k++)m.face([l[j][k],l[j][(k+1)%4],l[j+1][(k+1)%4],l[j+1][k]],...leaf({two:true}));m.face(l[2],...leaf({two:true,light:3}))}
 // sprigs the shears missed
 for(let k=0;k<4;k++)if(mask>>k&1)for(let j=0;j<7;j++){const [dx,dy]=sides[k],s=.06+.4*hash(j,k,mask),e=j&1?1:-1,z=2+8*hash(j,k,7),a=e*(W+.004),w=.022,t=(u,v,h)=>[.5+dx*(s+u)-dy*(a+e*v),.5+dy*(s+u)+dx*(a+e*v),z+h];m.face([t(-w,0,0),t(w,0,0),t(w*.3,.022,2.4)],...leaf({two:true,light:3}))}
}
const wall=mask=>m=>{
 const W=.1,C=.128,H=8,T=9.6,body={lay:'block'},cap={lay:'flat'}
 const cut=Object.assign([[-W,0],[-W,H],[-C,H],[-C,T],[C,T],[C,H],[W,H],[W,0]],{ends:[[[-W,0],[-W,H],[W,H],[W,0]],[[-C,H],[-C,T],[C,T],[C,H]]]}) // its ends in two: a face must be convex
 arms(m,mask,cut,j=>['stone',j==0||j==6||j<0?body:j==3?{...cap,light:4}:{...cap,light:j==1||j==5?1:2}])
 if(!straight(mask)){m.box(.34,.34,.66,.66,0,11.4,'stone',{lay:'block',top:null});m.box(.315,.315,.685,.685,11.4,13,'stone',{lay:'flat'})}
}

// --- to climb on -----------------------------------------------------------------------------------------------------
// a crate with its frame of battens; its lid lies flat at the height given
const crate=(m,x,y,z,w,d,h,mat='wood',o={})=>{
 m.box(x,y,x+w,y+d,z,z+h,mat,{lay:'board',top:o.open?null:mat,topLay:'board'});const e=.012,B=.034,pale={lay:'flat',skin:'mat-wood',tint:true}
 for(const [a,b] of [[x-e,x+B],[x+w-B,x+w+e]])m.box(a,y-e,b,y+d+e,z,z+h-.1,'thatch',{...pale,top:null})
 for(const q of [z+.1,z+h-1.5])m.face([[x+B,y+d+e,q],[x+w-B,y+d+e,q],[x+w-B,y+d+e,q+1.4],[x+B,y+d+e,q+1.4]],'thatch',{...pale,two:true})
 for(const q of [z+.1,z+h-1.5])m.face([[x+w+e*1.2,y+B,q],[x+w+e*1.2,y+d-B,q],[x+w+e*1.2,y+d-B,q+1.4],[x+w+e*1.2,y+B,q+1.4]],'thatch',{...pale,two:true})
}
const cask=(m,x,y,r,h)=>{m.tube(x,y,r*.86,0,h*.5,'wood',{r2:r,n:9,lay:'plank',top:null});m.tube(x,y,r,h*.5,h,'wood',{r2:r*.86,n:9,lay:'plank',topLay:'board',topLight:3});for(const z of [h*.2,h*.72])m.tube(x,y,r*1.01,z,z+1,'slate',{n:9,top:null,light:2})}
const sack=(m,x,y,z,r,mat='thatch')=>{m.ball(x,y,z+3,r,mat,{squash:.72});m.tube(x,y,r*.3,z+5.4,z+7.4,mat,{r2:r*.5,n:6,light:3})}
const crates=v=>m=>{
 if(v==1){ // fruit on its way to market
  crate(m,.1,.12,0,.4,.36,6.4);crate(m,.54,.12,0,.34,.36,6.4);crate(m,.32,.14,6.4,.38,.32,6.4);crate(m,.12,.56,0,.36,.3,6.4,'wood',{open:true})
  for(let k=0;k<12;k++)m.ball(.175+(k%4)*.083,.615+Math.floor(k/4)*.09,5.6+hash(k,3)*1.2,.052,k%5==2?'gold':'apple');sack(m,.66,.7,0,.12);sack(m,.85,.66,0,.1,'earth');return}
 crate(m,.1,.1,0,.4,.4,6.4);crate(m,.54,.13,0,.34,.36,6.4);crate(m,.13,.54,0,.36,.34,6.4);crate(m,.14,.14,6.4,.33,.33,6.4)
 cask(m,.71,.72,.125,9)
}

// --- statues ---------------------------------------------------------------------------------------------------------
const TOP=8.6 // the plinth: a step up to its foot, another to its top
const plinth=m=>{m.box(.1,.1,.9,.9,0,2.4,'stone',{lay:'block',topLay:'flat',top:'stone'});m.box(.22,.22,.78,.78,2.4,7,'lime',{...ashlar,top:null});m.box(.19,.19,.81,.81,7,TOP,'stone',{lay:'flat'})
 m.face([[.38,.785,3.6],[.62,.785,3.6],[.62,.785,6],[.38,.785,6]],'gold',{...flat,light:3,skin:'mat-brass'})}
// a leaping dolphin about (0, 0), nose toward +x, on a wave
const dolphin=(m,mat='sea',o={skin:'roof-copper'})=>{
 const S=[[-.25,5,.022],[-.2,11,.045],[-.12,16,.068],[-.02,19,.082],[.09,18.4,.078],[.18,14.6,.06],[.235,11.4,.03],[.27,9.4,.014]],N=8
 const ring=([x,z,r],j)=>{const [a,b]=[S[Math.max(0,j-1)],S[Math.min(S.length-1,j+1)]],dx=b[0]-a[0],dz=(b[1]-a[1])/PX,L=Math.hypot(dx,dz),ux=-dz/L,uz=dx/L;return [...Array(N)].map((_,k)=>{const t=k*TAU/N,c=Math.cos(t)*r,s=Math.sin(t)*r;return [x+ux*s,c,z+uz*s*PX]})}
 const R=S.map(ring);for(let j=0;j+1<R.length;j++)for(let k=0;k<N;k++){const i=(k+1)%N;m.face([R[j][k],R[j][i],R[j+1][i],R[j+1][k]],mat,{...flat,...o,light:k<4?3:1})}
 for(const s of [-1,1]){m.face([[-.24,0,6.4],[-.35,s*.11,4.4],[-.29,s*.02,3.4]],mat,{...flat,...o,light:3});m.face([[.12,s*.06,15],[.05,s*.15,10.4],[.045,s*.06,15.6]],mat,{...flat,...o,light:2})}
 m.face([[.02,0,21.6],[-.09,0,26],[-.09,0,19.6]],mat,{...flat,...o,light:3})
 // the wave under it
 for(const [x,y,r,h] of [[-.05,.03,.12,7],[.06,-.04,.1,9.4],[-.02,-.07,.08,5]])m.tube(x,y,r,0,h,'lime',{r2:r*.35,n:7,light:3})
 m.tube(0,0,.045,0,17,'lime',{n:6,top:null})
}
const statue=v=>m=>{
 plinth(m)
 if(v==1)return put(m,.5,.5,TOP,1,0,()=>dolphin(m))
 if(v==2){ // an anchor from the first ship, on a rock
  const M='slate',o={skin:'mat-metal'},b=(p,q,w,l=2)=>m.bar(p,q,M,l,w);m.tube(.5,.5,.2,TOP,TOP+2.6,'stone',{r2:.13,n:7,lay:'block'})
  put(m,.5,.5,TOP+1.4,1,.35,()=>{b([0,0,0],[0,0,23],4,3);b([-.13,0,19],[.13,0,19],3,3);for(const s of [-1,1]){m.ball(s*.135,0,19,.026,M);b([0,0,.8],[s*.12,0,3],4,3);b([s*.12,0,3],[s*.2,0,9],3.4,3);m.face([[s*.235,0,7.4],[s*.14,.02,9],[s*.215,0,14]],M,{...flat,...o,light:3});m.face([[s*.235,0,7.4],[s*.14,-.02,9],[s*.215,0,14]],M,{...flat,...o,light:2})}
   for(let k=0;k<8;k++){const a=k*TAU/8,c=a+TAU/8;b([Math.cos(a)*.045,0,25+Math.sin(a)*1.8],[Math.cos(c)*.045,0,25+Math.sin(c)*1.8],1.8,3)}
   const C=[[.04,.02,24],[.09,.07,16],[.06,.1,9],[-.05,.11,5],[-.14,.12,1],[-.2,.15,-1]];for(let k=0;k+1<C.length;k++)b(C[k],C[k+1],1.6,k%2+2)});return}
 // the one who lit the first fire: a cloak, a lantern held up, a staff
 const M='lime',P=(x,y,z)=>[x,y,TOP+z],t=(x,y,r,r2,a,b,o)=>m.tube(x,y,r,TOP+a,TOP+b,M,{r2,n:9,skin:'wall-limewash',...o})
 t(.5,.5,.17,.16,0,1.4);t(.5,.5,.125,.075,1.4,11,{top:null});t(.5,.5,.075,.092,11,17.4,{top:null});t(.5,.5,.092,.04,17.4,19.6);t(.5,.5,.034,.034,19,21.4,{top:null})
 m.ball(.5,.51,TOP+23.4,.06,M);t(.5,.5,.085,.05,24.4,25.4);t(.5,.5,.05,.036,25.4,28.6) // a hat with a brim
 // the cloak, open at the front
 const c=(a,r,z)=>P(.5+Math.cos(a)*r,.5+Math.sin(a)*r,z),A0=Math.PI*.78,A1=Math.PI*2.22;for(let k=0;k<7;k++){const a=A0+(A1-A0)*k/7,b=A0+(A1-A0)*(k+1)/7;m.face([c(a,.165,1.8+k%2),c(b,.165,1.8+(k+1)%2),c(b,.095,18),c(a,.095,18)],M,{...flat,light:k%2?2:3})}
 m.bar(P(.58,.5,17),P(.665,.55,20),M,3,3);m.bar(P(.665,.55,20),P(.68,.6,26),M,3,2.6);m.bar(P(.42,.5,17),P(.35,.57,12),M,2,3);m.bar(P(.345,.58,0),P(.345,.58,19),'wood',2,1.8)
 m.bar(P(.68,.6,26),P(.68,.6,30.6),'slate',2,1.2);m.tube(.68,.6,.036,TOP+25.4,TOP+29.4,'glow',{n:6,light:4,top:null});for(const z of [24.8,29.4])m.tube(.68,.6,.046,TOP+z,TOP+z+.9,'gold',{n:6,skin:'mat-brass'})
}

// --- to look at ------------------------------------------------------------------------------------------------------
const fountain=v=>m=>{
 const X=.5,Y=.5,Z=6.2;m.tube(X,Y,.45,0,1.4,'stone',{n:14,lay:'block'});m.tube(X,Y,.41,1.4,Z,'stone',{n:14,lay:'block',top:null});rim(m,X,Y,.325,.43,Z,'stone');m.tube(X,Y,.43,Z-1.2,Z,'stone',{n:14,top:null,light:3});m.tube(X,Y,.325,2,Z,'stone',{n:14,top:null,light:1});water(m,X,Y,.33,4.6)
 const jet=(a,r0,z0,r1,z1)=>{let p=null;for(let k=0;k<=4;k++){const t=k/4,r=r0+(r1-r0)*t,q=[X+Math.cos(a)*r,Y+Math.sin(a)*r,z0+(z1-z0)*t+9*t*(1-t)];if(p)m.verts?thread(m,p,q,'sea',1.5,{skin:'mat-water',light:4}):m.bar(p,q,k%2?'lime':'sea',4,1);p=q}}
 if(v==1){m.tube(X,Y,.12,3,8,'stone',{r2:.09,n:8,lay:'block'});put(m,X,Y,8,.92,.6,()=>dolphin(m));for(let k=0;k<5;k++)jet(k*TAU/5+.2,.1,7,.27,4.8);return}
 m.tube(X,Y,.09,3,7,'stone',{r2:.06,n:8});m.tube(X,Y,.05,7,15,'stone',{n:8,top:null});m.tube(X,Y,.06,14,17.4,'stone',{r2:.2,n:12,top:null});m.tube(X,Y,.205,17.4,18.6,'stone',{n:12,top:null,light:3});water(m,X,Y,.19,18.2)
 m.tube(X,Y,.035,18,23,'stone',{n:7});m.tube(X,Y,.03,23,24.6,'stone',{r2:.08,n:8,top:null});water(m,X,Y,.075,24.4);m.ball(X,Y,26.4,.04,'lime')
 for(let k=0;k<6;k++)jet(k*TAU/6+.3,.2,18,.27,4.8);for(let k=0;k<4;k++)jet(k*TAU/4+.5,.07,24.2,.14,18.4)
}
// flowers: a tuft of leaves and the heads over it
const bloom=(m,x,y,z,mat,seed,h=3.6)=>{const r=.04+.01*hash(seed,2),n=4;for(let k=0;k<n;k++){const a=(k+hash(seed,5))*TAU/n,c=Math.cos(a),d=Math.sin(a);m.face([[x-d*.02,y+c*.02,z],[x+d*.02,y-c*.02,z],[x+c*.062,y+d*.062,z+h*.8]],'leaf',{two:true,lay:'rough',light:3-k%2})}
 m.ball(x,y,z+h,r,mat,{squash:.7})}
const flowers=v=>m=>{
 const X=.5,Y=.5,soil={two:true,light:2,skin:'ground-earth'}
 if(v==1){ // a square bed in four parts about a clipped bay
  for(const [a,b,c,d] of [[.08,.08,.92,.15],[.08,.85,.92,.92],[.08,.15,.15,.85],[.85,.15,.92,.85]])m.box(a,b,c,d,0,3.4,'clay',{lay:'brick',skin:'wall-brick',top:null});for(const [a,b,c,d] of [[.08,.08,.92,.15],[.08,.85,.92,.92],[.08,.15,.15,.85],[.85,.15,.92,.85]])m.face([[a,b,3.4],[c,b,3.4],[c,d,3.4],[a,d,3.4]],'clay',{two:true,lay:'brick',skin:'wall-brick',light:3})
  m.face([[.15,.15,2.4],[.85,.15,2.4],[.85,.85,2.4],[.15,.85,2.4]],'earth',soil);let n=0
  for(const i of [.2,.54])for(const j of [.2,.54])m.box(i,j,i+.26,j+.26,2.4,3.4,'leaf',{lay:'rough'})
  for(let i=0;i<6;i++)for(let j=0;j<6;j++)if((i+j)%2||i%3==1&&j%3==1)bloom(m,.24+i%3*.09+(i>2)*.34,.24+j%3*.09+(j>2)*.34,3.2,(i<3)==(j<3)?'plum':'gold',n++)
  m.tube(X,Y,.024,2.4,12,'wood',{n:6});m.ball(X,Y,15,.13,'leaf',{rough:.35,seed:4});m.ball(X,Y,21,.08,'leaf',{rough:.35,seed:6});return}
 for(let k=0;k<13;k++){const a=k*TAU/13,r=.052+.014*hash(k,v);m.tube(X+Math.cos(a)*.41,Y+Math.sin(a)*.41,r,0,2+hash(k,5)*1.4,'stone',{r2:r*.7,n:6,topLight:4})}
 for(let k=0;k<12;k++){const A=round(12,X,Y,.4,1.6),B=round(12,X,Y,.2,3.6),j=(k+1)%12;m.face([A[k],A[j],B[j],B[k]],'earth',soil)}m.face(round(12,X,Y,.2,3.6),'earth',soil)
 for(const [R,z] of [[.365,2.4],[.24,3.9]])m.tube(X,Y,R,z-1.4,z,'leaf',{r2:R*.93,n:12,lay:'rough',top:'leaf',topLay:'rough',topLight:2})
 const C=v?['sea','lime','plum']:['rose','lime','apple'];let n=0
 for(const [R,N,z,h] of [[.3,14,2.2,3.2],[.175,8,3.7,3.6]])for(let k=0;k<N;k++){const a=(k+.5*(N==8))*TAU/N;bloom(m,X+Math.cos(a)*R,Y+Math.sin(a)*R,z,C[N==8?1:k%2*2],n++,h)}
 if(v){m.tube(X,Y,.075,3.4,5,'stone',{n:8});m.tube(X,Y,.04,5,11,'stone',{n:8,top:null});m.tube(X,Y,.09,11,12.4,'stone',{n:10,top:'gold',topLight:3});m.face([[X-.05,Y,12.4],[X+.06,Y,12.4],[X+.05,Y,16.4]],'gold',{...flat,light:4,skin:'mat-brass'})}
 else for(let k=0;k<6;k++){const a=k*TAU/6;bloom(m,X+Math.cos(a)*.075,Y+Math.sin(a)*.075,4,'gold',n++,5+k%2*1.6)}
}
const bench=v=>m=>{
 m.box(.06,.2,.94,.86,-.6,.5,'stone',{lay:'flat',top:'stone',topLay:'pave'})
 if(v==1){ // of stone, between two tubs of flowers
  for(const x of [.3,.64])m.box(x,.42,x+.06,.62,.5,4,'stone',{lay:'flat',top:null});m.box(.25,.39,.75,.65,4,5.4,'lime',{...ashlar,top:'lime',topLay:'flat'})
  for(const x of [.15,.85]){m.tube(x,.5,.075,.5,6,'clay',{r2:.1,n:8,top:'earth'});m.ball(x,.5,8,.1,'leaf',{rough:.5,seed:3});for(let k=0;k<6;k++){const a=k*TAU/6;m.ball(x+Math.cos(a)*.065,.5+Math.sin(a)*.065,9.4+k%2*1.6,.032,k%2?'rose':'lime')}}return}
 for(const x of [.2,.68]){m.box(x,.38,x+.03,.6,.5,4.2,'slate',{lay:'flat',skin:'mat-metal'});m.bar([x+.015,.39,4],[x+.015,.34,10],'slate',2,1.8);m.bar([x+.015,.6,4.4],[x+.015,.6,6.8],'slate',2,1.4);m.bar([x+.015,.6,6.8],[x+.015,.37,7.2],'slate',3,1.4)}
 for(let k=0;k<3;k++)m.box(.15,.385+k*.078,.76,.45+k*.078,4.2,5.2,'wood',{lay:'flat',side:{lay:'flat',light:2}})
 for(let k=0;k<2;k++)m.box(.15,.352-k*.018,.76,.374-k*.018,6.2+k*2.2,7.8+k*2.2,'wood',{lay:'flat'})
 // a lamp to read by
 m.tube(.86,.36,.05,.5,2.4,'slate',{r2:.03,n:7});m.post(.86,.36,2,20,'slate',2,2);m.tube(.86,.36,.04,20,25,'glow',{r2:.052,n:6,light:4,top:null});m.tube(.86,.36,.075,25,28,'slate',{r2:.012,n:6});m.tube(.86,.36,.05,19.4,20.4,'slate',{n:6})
}
const bunting=v=>m=>{
 const C=['apple','gold','sea','lime','plum'],pole=(x,y,h)=>{m.tube(x,y,.05,0,2.4,'stone',{r2:.035,n:7});m.post(x,y,0,h,'wood',2,2);for(let z=4;z<h-3;z+=6)m.post(x,y,z,z+2.4,'lime',4,2.3);m.ball(x,y,h+.8,.03,'gold')}
 if(v==1){ // a tall pole in the middle, a line from its top to each side
  pole(.5,.5,43);for(let k=0;k<4;k++){const [dx,dy]=sides[k],x=.5+dx*.43,y=.5+dy*.43;pole(x,y,21);flags(m,[.5+dx*.02,.5+dy*.02,42],[x,y,20.6],7,3.4,k%2?C:[...C].reverse(),5.6)}return}
 pole(.08,.5,31);pole(.92,.5,31);flags(m,[.08,.5,30.4],[.92,.5,30.4],8,5,C,7)
 for(const s of [0,1]){const x=s?.92:.08;for(const e of [-1,1])thread(m,[x,.5,24],[x+(s?.05:-.05),.5+e*.18,0],'thatch',.8)}
}

// --- to keep a serpent off ---------------------------------------------------------------------------------
// stakes side by side, two rails to hold them, and a stouter post wherever it turns, parts or ends
const palisade=mask=>m=>{
 const stake=(x,y,r,h,k)=>{const H=h-3+(k<0?.8:hash(k,mask)*1.6);m.tube(x,y,r,0,H,'wood',{n:8,lay:'plank',top:null,light:k%3?undefined:1});m.tube(x,y,r,H,H+3.4,'thatch',{r2:.001,n:8,lay:'flat',top:null})}
 for(let k=0;k<4;k++)if(mask>>k&1){const [dx,dy]=sides[k];for(let j=0;j<6;j++){const s=.0417+j/12;stake(.5+dx*s,.5+dy*s,.045,14,j<5?j*5+k:-1)}
  for(const z of [4,9.4])for(const e of [-1,1]){const p=(s,a,h)=>[.5+dx*s-dy*a,.5+dy*s+dx*a,z+h],a=e*.05;m.face([p(0,a,0),p(.5,a,0),p(.5,a,1.5),p(0,a,1.5)],'thatch',{...flat,light:e*(dx-dy)>0?2:3,skin:'mat-wood',tint:true})}}
 if(!straight(mask)){stake(.5,.5,.085,17,7);for(const z of [4,9.4])m.tube(.5,.5,.092,z,z+1.8,'thatch',{n:8,top:null})}
}
// A round tower to stand on, so slim at the top that no shoulder catches on it from the last steps: steps climb round it, each one a step for a person, to a floor 47 high with a mortar for fireworks
const FLOOR=47,tower=v=>m=>{
 const X=.5,Y=.5,P=(a,r,z)=>[X+Math.cos(a)*r,Y+Math.sin(a)*r,z],R=.28,n=8,from=Math.PI*.62,arc=TAU*.78/n
 m.tube(X,Y,.33,0,3,'stone',{n:14,lay:'block'});m.tube(X,Y,R+.01,3,FLOOR-4,'stone',{r2:R-.02,n:14,lay:'block',top:null});m.tube(X,Y,R-.02,FLOOR-4,FLOOR-2,'stone',{r2:.3,n:14,lay:'flat',top:null});m.tube(X,Y,.3,FLOOR-2,FLOOR,'stone',{n:14,lay:'flat',topLay:'pave'})
 for(let k=0;k<n;k++){const a=from+k*arc,b=a+arc*1.04,z=(k+1)*FLOOR/(n+1),d=k?6.4:z,q=[[a,.24],[a,.49],[(a+b)/2,.499],[b,.49],[b,.24]].map(([t,r])=>[t,r]),top=q.map(([t,r])=>P(t,r,z)),low=q.map(([t,r])=>P(t,r,z-d))
  m.face(top,'stone',{...flat,light:4});m.face(low,'stone',{...flat,light:1});for(const [i,j,l] of [[0,1,2],[1,2,2],[2,3,2],[3,4,1]])m.face([low[i],low[j],top[j],top[i]],'stone',{two:true,lay:'block'})}
 // a parapet with a gap where the steps arrive
 const end=from+n*arc;for(let k=0;k<9;k++){const a=end+.42+k*(TAU-.84)/9,b=a+(TAU-.84)/9,h=k%2?3:6.4,q=(t,r,z)=>P(t,r,z);for(const [r,l] of [[.3,undefined],[.25,1]])m.face([q(a,r,FLOOR),q(b,r,FLOOR),q(b,r,FLOOR+h),q(a,r,FLOOR+h)],'stone',{two:true,lay:'block',light:l});m.face([q(a,.25,FLOOR+h),q(b,.25,FLOOR+h),q(b,.3,FLOOR+h),q(a,.3,FLOOR+h)],'stone',{...flat,light:4});for(const t of [a,b])m.face([q(t,.25,FLOOR),q(t,.3,FLOOR),q(t,.3,FLOOR+h),q(t,.25,FLOOR+h)],'stone',{...flat,light:2})}
 // two little windows on the stairs, lit like those of the houses, where no step crosses them
 for(const a of [.3,2.2])for(const [w,lo,hi,out,mat,light] of [[.15,22.6,32.4,.008,'wood',2],[.1,24,31,.013,'gold',4],[.016,24,31,.017,'wood',2]]){const q=(t,z)=>P(a+t,(R+out-.03*z/FLOOR)/Math.cos(t),z);m.face([q(-w,lo),q(w,lo),q(w,hi),q(-w,hi)],mat,{...flat,light})}
 // the mortar: a short fat tube on a block, its mouth up and toward +y, striped like the launcher
 m.box(.42,.42,.58,.56,FLOOR,FLOOR+3,'wood',{lay:'board'});const tilt=.95,c=Math.cos(tilt),s=Math.sin(tilt),B=[X,.46,FLOOR+4.4],ringAt=(u,r)=>[...Array(10)].map((_,k)=>{const a=k*TAU/10,x=Math.cos(a)*r,w=Math.sin(a)*r;return [B[0]+x,B[1]+u*c-w*s,B[2]+(u*s+w*c)*PX]})
 const G=[[-.05,.045,'slate'],[-.03,.075,'apple'],[.04,.072,'gold'],[.06,.072,'apple'],[.13,.072,'gold'],[.15,.084,'gold'],[.17,.084,'gold'],[.17,.06,'ink'],[.08,.058,'ink']];for(let j=0;j+1<G.length;j++){const E=ringAt(G[j][0],G[j][1]),F=ringAt(G[j+1][0],G[j+1][1]);for(let k=0;k<10;k++){const i=(k+1)%10;m.face([E[k],E[i],F[i],F[k]],G[j][2],{...flat,light:k<5?3:1,...G[j][2]=='gold'?{skin:'mat-brass'}:{}})}}m.face(ringAt(.081,.058),'ink',{...flat,light:0})
}

export const ornaments={}
const add=(id,name,n,up,make,note)=>{ornaments[id]={name,note,n,up,make}}
for(let k=1;k<16;k++){add('hedge-'+k,'Hedge',1,24,()=>hedge(k),'A clipped hedge, as tall as a person. It must meet the next tile without a gap.');add('wall-'+k,'Low wall',1,24,()=>wall(k),'A low wall of field stone, its top flat to walk along. It must meet the next tile without a gap.');add('palisade-'+k,'Palisade',1,24,()=>palisade(k),'A fence of pointed stakes. It must meet the next tile without a gap.')}
// for the menu
add('palisade','Palisade',1,24,()=>palisade(5),'A fence of pointed stakes.')
add('hedge','Hedge',1,24,()=>hedge(5),'A row of clipped hedge.');add('wall','Low wall',1,24,()=>wall(5),'A run of low wall.')
add('crates','Stack of crates',2,34,crates,'Crates to climb: keep their lids flat.')
add('statue','Statue',3,54,statue,'A statue on a plinth: the one who lit the first fire, a dolphin, an anchor.')
add('fountain','Fountain',2,44,fountain,'A round basin with a rim to sit on, water falling from a bowl.')
add('flowers','Flower bed',3,36,flowers,'A flower bed edged in stone.')
add('bench','Bench',2,42,bench,'A bench by a lamp.')
add('bunting','Bunting',2,56,bunting,'Little flags on a line between two striped poles.')
add('tower','Firework tower',1,72,tower,'A round stone tower with steps up its side and a firework mortar on top.')
