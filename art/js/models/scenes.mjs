// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0 · Copyright 2026 Mechanacor3 (https://github.com/saltpine-isles)
// What the Simple style draws, as little models for pixel.mjs. Buildings are plain: walls, a roof, a
// door, and the one thing that tells you what it is (sails, a chimney, a tower). Everything that would
// make them somebody's home is left for the artist (see `notes`, printed on the paint-over sheets).
// In a model x runs to the lower right, y to the lower left; side s (+y) faces the lit lower left.
import {Model,TW,TH,hashed as hash} from './pixel.mjs'
import {ornaments} from './ornaments.mjs'

const cottage=(m,b,rise,axis,roof,o={})=>{m.roof(b,rise,axis,roof,o);return b}
// one plain house in every finish: tier 0 cottage, 1 townhouse, 2 merchant's; stone: rebuilt in stone
function house(tier,stone){return m=>{
 if(tier==0){
 m.yard(.75,1.4,1.25,2)
 const b=m.box(.45,.55,1.55,1.4,0,14,stone?'stone':'wood',{top:null})
 cottage(m,b,17,'x','thatch',{gable:stone?'stone':'wood',over:.12});m.chimney(1.3,.8,18,38)
 m.door(b,'s',.5,8,11);m.window(b,'s',.17,5,{w:5,h:5});m.window(b,'e',.5,5,{w:5,h:5});return
 }
 if(tier==1){
 m.yard(.7,1.5,1.3,2)
 const b=m.box(.35,.42,1.65,1.52,0,20,stone?'stone':'lime',{top:null,side:stone?{}:{lay:'frame'}})
 cottage(m,b,23,'x','clay',{gable:stone?'stone':'lime'});m.chimney(.65,.75,26,52)
 m.door(b,'s',.5,8,13);m.windows(b,'s',[.2,.8],8).windows(b,'e',[.3,.72],8).windows(b,'n',[.3,.7],8).window(b,'w',.5,8);return
 }
 m.yard(.65,1.55,1.35,2,'stone',{lay:'pave',light:3})
 m.box(.28,.32,1.72,1.62,0,4,'stone')
 const b=m.box(.33,.37,1.67,1.57,4,37,stone?'stone':'lime',{top:null,side:{lay:stone?'block':'flat'}})
 m.box(.3,.34,1.7,1.6,20,22,'wood',{lay:'flat'})
 cottage(m,b,24,'x','slate',{gable:stone?'stone':'lime'});m.chimney(.6,.7,42,68);m.chimney(1.42,.7,42,68)
 for(const s of ['s','n'])m.windows(b,s,[.2,.5,.8],25).windows(b,s,[.2,.8],10)
 for(const s of ['e','w'])m.windows(b,s,[.3,.7],25).windows(b,s,[.3,.7],10)
 m.door({...b,z0:4},'s',.5,9,13,'clay');m.box(.86,1.57,1.14,1.72,0,3,'stone',{lay:'flat'})
}}
const flagpole=(m,x,y,z0,z1)=>{m.post(x,y,z0,z1,'wood',3,1);return m.dot(...m.to(m.at([x,y,z1+1])).map((v,k)=>k<2?Math.floor(v):v+.1),48)}
const farm=(walls,roof,o={})=>m=>{
 m.yard(.35,1.35,1.8,1.95)
 const b=m.box(.4,.35,1.6,1.35,0,o.tall||17,walls,{top:null});m.roof(b,o.rise||20,o.axis||'x',roof,{gable:walls})
 m.door(b,'s',.5,15,Math.min(14,(o.tall||17)-5),o.door||'wood');m.panel(b,'e',.5,(o.tall||17)-1,7,7,'ink',0)
 o.more?.(m,b)
}
const shop=(walls,roof,o={})=>m=>{
 m.yard(.6,1.5,1.4,2)
 const b=m.box(.35,.4,1.65,1.5,0,o.tall||20,walls,{top:null,side:walls=='lime'&&o.frame!==false?{lay:'frame'}:{}})
 m.roof(b,o.rise||20,o.axis||'x',roof,{gable:walls})
 m.door(b,'s',o.door??.5,9,13);if(o.windows!==false)m.windows(b,'s',o.at||[.17,.83],8).windows(b,'e',[.3,.7],8).windows(b,'n',[.3,.7],8).window(b,'w',.5,8)
 o.more?.(m,b)
}
// a stand-alone tree of any kind and size, foot at (x, y)
export function tree(m,kind,x,y,k=1,seed=1){
 const up=v=>v*k
 if(kind=='pine'||kind=='windpine'){
 const lean=kind=='windpine'?.16*k:0;m.bar([x,y,0],[x+lean*.4,y-lean*.4,up(16)],'wood',1,Math.max(1,Math.round(3*k)))
 for(let j=0;j<4;j++){const z=up(8+j*9),r=(.34-j*.068)*k,u=x+lean*j*.33,v=y-lean*j*.33;m.tube(u,v,r,z,z+up(17),'pine',{r2:0,n:9,lay:'rough'})}
 return m}
 if(kind=='palm'){
 let p=[x,y,0];for(let j=1;j<=5;j++){const q=[x+.022*j*j*k*.5,y-.022*j*j*k*.5,up(j*8)];m.bar(p,q,'earth',j%2?1:2,Math.max(2,Math.round(3*k)));p=q}
 for(let j=0;j<8;j++){const a=j*Math.PI/4+seed;let q=p;for(let i=1;i<=4;i++){const r=[p[0]+Math.cos(a)*.1*i*k,p[1]+Math.sin(a)*.1*i*k,p[2]+up(3*i-1.5*i*i+3)];m.bar(q,r,'leaf',i<3?3:2,i<4?3:2,.04);q=r}}
 m.ball(p[0]+.03,p[1]+.05,p[2]-1,.045*k,'wood');return m}
 const birch=kind=='birch',mat=birch?'gold':'leaf'
 if(birch){m.post(x,y,0,up(30),'lime',3,Math.max(2,Math.round(3*k)));for(let j=0;j<4;j++)m.bar([x,y,up(5+j*6)],[x+.02,y-.02,up(5+j*6)],'ink',0,1,.05)}
 else m.post(x,y,0,up(20),'wood',1,Math.max(2,Math.round(4*k)))
 const blobs=birch?[[-.05,.09,24,.17],[.1,-.04,28,.18],[-.02,-.05,38,.18],[.02,.02,47,.12]]:kind=='orchard'?[[0,0,25,.3]]:[[-.14,.12,22,.24],[.15,-.1,24,.25],[.1,.14,20,.2],[-.02,-.02,35,.27]]
 for(const [u,v,z,r] of blobs)m.ball(x+u*k,y+v*k,up(z),r*k,mat,{rough:.55,seed:seed+z|0})
 if(kind=='orchard')for(let j=0;j<7;j++){const a=hash(j,seed)*6.28,[X,Y,d]=m.to([x+Math.cos(a)*.17*k,y+Math.sin(a)*.17*k,up(16+hash(seed,j)*17)]);m.dot(X|0,Y|0,d+.5,70);m.dot((X|0)+1,Y|0,d+.5,70)}
 return m
}
const lodge=(kind,walls,roof,w=1)=>m=>{
 tree(m,kind,.24,.24,.8,3)
 const b=m.box(.34,.4,.9,.78,0,10,walls,{top:null,lay:walls=='lime'?'flat':'log'});m.roof(b,11,'x',roof,{gable:walls,over:.07});m.door(b,'s',.5,6,6)
 for(const [x,z] of [[.16,0],[.24,0],[.2,4]]){m.tube(x,.62,.045,z,z+4,'wood',{n:6,top:null});m.face([[x-.045,.6,z],[x-.045,.95,z],[x-.045,.95,z+4],[x-.045,.6,z+4]],'wood',{two:true,lay:'flat'});m.box(x-.04,.6,x+.04,.95,z,z+4,'wood',{lay:'flat',side:{light:3}})}
}
// rock: a rough heap over w × h tiles, steeper toward its middle. style: plain, snow, green, fire, ore
const big_=(w,h)=>Math.min(w,h)>2?3:Math.min(w,h)>1?4:5
export function rock(m,w,h,style,seed=1,o={}){
 const n=big_(w,h),x0=o.x0||0,y0=o.y0||0,X=w*n,Y=h*n,big=Math.min(w,h),peak=(o.peak||0)||(big==1?24+Math.max(w,h)*5:big*24+6),fire=style=='fire'
 const z=(i,j)=>{
 if(i<=0||j<=0||i>=X||j>=Y)return 0
 const u=i/X*2-1,v=j/Y*2-1,e=Math.max(0,1-Math.pow(Math.pow(Math.abs(u),2.2)+Math.pow(Math.abs(v),2.2),.62)),rid=big<2?hash(i,j,seed)*.35+hash(i>>1,j>>1,seed+5)*.4+.5:hash(i,j,seed)*.2+hash(i>>1,j>>1,seed+5)*.34+.66
 let q=peak*Math.pow(e,1.15)*rid*1.12;if(fire){const c=Math.hypot(u,v);if(c<.17)q=peak*.62}
 return q
 }
 const P=(i,j)=>[x0+i/n+(i>0&&i<X?(hash(i,j,seed+1)-.5)*.09:0),y0+j/n+(j>0&&j<Y?(hash(i,j,seed+2)-.5)*.09:0),z(i,j)]
 for(let j=0;j<Y;j++)for(let i=0;i<X;i++){
 const a=P(i,j),b=P(i+1,j),c=P(i+1,j+1),d=P(i,j+1)
 for(const t of hash(i,j,9)>.5?[[a,d,c],[a,c,b]]:[[a,d,b],[b,d,c]]){
 const top=(t[0][2]+t[1][2]+t[2][2])/3;if(top<.4)continue
 const f=top/peak,r=hash(i,j,seed+3)*.12
 const cx=(t[0][0]+t[1][0]+t[2][0])/3-x0-w/2,cy=(t[0][1]+t[1][1]+t[2][1])/3-y0-h/2
 let mat='stone';if(style=='snow'&&f+r>.55)mat='snow';else if(style=='green'&&f-r<.42)mat='grass';else if(fire)mat=Math.hypot(cx/w*2,cy/h*2)<.2?'ember':f>.5&&Math.abs(cx-cy*.3)<.16*w/2&&cy>0?'ember':f<.2+r?'grass':'slate';else if(style!='ore'&&f<.13+r*.5&&big>1)mat='grass'
 m.face(t,mat=='snow'?'lime':mat,{two:true,flat:mat=='grass'&&2,lay:mat=='snow'?'snow':mat=='ember'?'flat':'crag',...(mat=='slate'&&fire?{light:hash(i,j)>.6?1:0}:{})})
 }}
 if(style=='ore')for(let k=0;k<9;k++){const i=1+Math.floor(hash(k,seed)*(X-2)),j=1+Math.floor(hash(seed,k)*(Y-2)),p=P(i,j);m.ball(p[0],p[1],p[2]+1,.055,'clay')}
 return m
}
const pier=m=>{
 // the hut on land (tile 0), the pier over the water (tile 1)
 const b=m.box(.14,.2,.8,.8,0,15,'wood',{top:null});m.roof(b,15,'y','thatch',{gable:'wood',over:.08});m.door(b,'e',.5,7,11);m.window(b,'s',.5,5,{w:5,h:5})
 for(const x of [1.1,1.35,1.6,1.86])for(const y of [.33,.67])m.post(x,y,-5,x>1.8?13:5,'wood',1,2)
 m.box(.86,.32,1.92,.68,4,6,'wood',{lay:'flat',topLay:'plank',top:'wood'})
}
// where a building reaches the sea (rules.mjs, waterside): one tile of water, the land beyond x = 0. The water lies at −4
const pile=(m,x,y,top,w=2)=>m.post(x,y,-5,top,'wood',1,w)
const dock=m=>{ // the pier carried on, a head across it and a boat in its lee
 for(const [x,y,z] of [[.12,.33,5],[.12,.67,5],[.42,.33,5],[.42,.67,5],[.66,.1,11],[.9,.1,11],[.66,.9,5],[.9,.9,11]])pile(m,x,y,z)
 m.box(-.08,.32,.64,.68,4,6,'wood',{lay:'flat',topLay:'plank',top:'wood'});m.box(.62,.06,.95,.94,4,6,'wood',{lay:'flat',topLay:'board',top:'wood'})
 m.tube(.8,.5,.05,6,10,'slate',{n:7,topLight:4});m.crate(.76,.76,6,.08,6);hull(m,.32,.86,.5,.1,-4,2,'sea',{rail:'lime'})
}
const launch=m=>{ // timbers down into the water, a cradle waiting on them
 const z=x=>3-10*x,run=(y0,y1,a,b,mat,o)=>m.face([[a,y0,z(a)],[a,y1,z(a)],[b,y1,z(b)],[b,y0,z(b)]],mat,{two:true,...o})
 run(.18,.82,-.02,.68,'wood',{lay:'board',light:2});run(.18,.82,.68,.96,'sea',{lay:'board',light:1})
 for(const y of [.18,.82])m.face([[-.02,y,z(-.02)],[.68,y,-4],[-.02,y,-4]],'stone',{two:true,lay:'block'})
 for(const y of [.32,.68]){m.bar([-.02,y,z(-.02)+2],[.68,y,-2],'wood',4,2);m.bar([.68,y,-2],[.96,y,z(.96)+2],'sea',3,2)}
 for(const [x,h] of [[.4,9],[.86,8]])for(const y of [.08,.92]){pile(m,x,y,h);m.post(x,y,h-2,h,'lime',4,2)}
 for(const x of [.18,.44]){m.box(x-.03,.26,x+.03,.74,z(x)+2,z(x)+5,'wood',{lay:'flat'});for(const s of [-1,1])m.bar([x,.5+s*.2,z(x)+4],[x,.5+s*.3,z(x)+10],'wood',3,2)}
}
const landing=m=>{ // dug sand, a sieve, and a plank to the punt that carries it off
 const T=[.42,.52,.46,.55,.44,.5,.4],n=T.length-1;for(let k=0;k<n;k++){const a=k/n,b=(k+1)/n;m.face([[-.02,a,1],[-.02,b,1],[T[k+1]*.7,b,0],[T[k]*.7,a,0]],'earth',{two:true,light:4});m.face([[T[k]*.7,a,0],[T[k+1]*.7,b,0],[T[k+1],b,-4],[T[k],a,-4]],'earth',{two:true,light:2,lay:'flat'})}
 m.ball(.14,.24,1,.15,'gold',{squash:.6});m.face([[.08,.62,1.2],[.08,.8,1.2],[.24,.8,1.2],[.24,.62,1.2]],'sea',{two:true,lay:'flat',light:3})
 m.bar([.08,.42,1],[.14,.4,12],'wood',3,1);m.face([[.26,.14,3],[.42,.14,11],[.42,.36,11],[.26,.36,3]],'slate',{two:true,light:3,lay:'flat',hole:(x,y)=>Math.floor(x*32)%2&&Math.floor(y*32)%2});for(const y of [.14,.36]){m.bar([.26,y,3],[.42,y,11],'wood',3,1);m.post(.42,y,-2,11,'wood',2,1)}
 m.box(.3,.45,.7,.57,2,3,'wood',{lay:'flat',light:undefined});pile(m,.5,.51,2)
 const X0=.67,X1=.93;m.box(X0,.16,X1,.86,-4,1,'earth',{lay:'board',top:'wood',topLay:'board'});for(const [a,b] of [[.16,.08],[.86,.94]])m.face([[X0,a,-4],[X1,a,-4],[X1,b,1],[X0,b,1]],'earth',{two:true,lay:'flat',light:2}),m.face([[X0,a,1],[X1,a,1],[X1,b,1],[X0,b,1]],'wood',{two:true,lay:'flat',light:3})
 for(const [y,r] of [[.38,.1],[.54,.125],[.7,.09]])m.ball(.8,y,1,r,'gold',{squash:.75})
}
const awning=(m,x,y,mat,w=.62,d=.5)=>{
 for(const [u,v] of [[0,0],[w,0],[0,d],[w,d]])m.post(x+u,y+v,0,v?15:20,'wood',2,1)
 m.face([[x-.05,y+d+.1,13],[x+w+.05,y+d+.1,13],[x+w+.05,y-.05,22],[x-.05,y-.05,22]],mat,{two:true,lay:'stripe',light:3});m.box(x+.04,y+.18,x+w-.04,y+d-.04,0,7,'wood',{lay:'board'})
}
const wheelhouse=(m,cx,cy,z,r,facing=.0)=>{ // four sails on the lit side
 for(let k=0;k<4;k++){const a=k*Math.PI/2+.5,ux=Math.cos(a),uz=Math.sin(a),p=(t,s)=>[cx+(ux*t-uz*s)*r,cy,z+(uz*t+ux*s)*r*PXU]
 m.face([p(.18,0),p(1,0),p(1,.3),p(.18,.3)],'lime',{two:true,lay:'flat',light:3+(k%2)});m.bar(p(0,0),p(1,0),'wood',1,2,.05)}
 m.ball(cx,cy+.02,z,.06,'wood')
}
const PXU=39
// building id → [w, h, room above, model]
export const buildings={
 hall:[3,3,130,m=>{
 m.yard(.35,1.7,2.65,2.85,'stone',{lay:'pave',light:3})
 const b=m.box(.45,.45,2.55,1.5,0,30,'lime',{top:null,side:{lay:'flat'}});m.box(.42,.42,2.58,1.53,0,5,'stone',{top:null});m.roof(b,28,'x','slate')
 const g=m.box(1.12,1.3,1.88,1.78,0,34,'lime',{top:null,side:{lay:'frame'}});m.roof(g,20,'y','slate',{gable:'lime'})
 m.door(g,'s',.5,12,17,'clay');m.window(g,'s',.5,25,{w:7,h:7});for(const s of ['s','n'])m.windows(b,s,[.1,.24,.76,.9],14,{h:9});for(const s of ['e','w'])m.windows(b,s,[.3,.7],14,{h:9})
 const t=m.box(1.3,.78,1.7,1.18,46,70,'lime',{top:null,side:{lay:'flat'}});for(const s of ['s','e','n','w'])m.panel(t,s,.5,58,5,8,'ink');m.spire(t,20,'slate');flagpole(m,1.5,.98,88,112)}],
 outpost:[2,2,90,m=>{
 m.yard(.25,.25,1.75,1.75)
 for(let k=0;k<=9;k++)for(const [x,y] of [[.14+k*.19,.14],[.14,.14+k*.19],[1.86,.14+k*.19],[.14+k*.19,1.86]])if(!(y>1.8&&k>3&&k<6))m.tube(x,y,.055,0,11+(k%2)*2,'wood',{n:6,topLight:4})
 const b=m.box(.5,.45,1.4,1.1,0,15,'wood',{top:null,lay:'log'});m.roof(b,15,'x','thatch',{gable:'wood'});m.door(b,'s',.5,7,10);flagpole(m,1.55,1.45,0,52)}],
 warehouse:[2,2,110,m=>{
 m.yard(.4,1.55,1.6,2);const b=m.box(.28,.35,1.72,1.6,0,24,'wood',{top:null});m.roof(b,24,'y','clay',{gable:'wood'});m.door(b,'s',.5,18,17);m.panel(b,'s',.5,27,9,9,'ink');m.door(b,'e',.5,12,15);flagpole(m,1,.95,46,70)}],
 'warehouse-2':[2,2,120,m=>{
 m.yard(.4,1.6,1.6,2,'stone',{lay:'pave'});const b=m.box(.24,.3,1.76,1.66,0,14,'stone',{top:null}),c=m.box(.24,.3,1.76,1.66,14,32,'wood',{top:null});m.roof(c,25,'y','clay',{gable:'wood'});m.door(b,'s',.5,18,17);m.panel(c,'s',.5,34,9,9,'ink');m.windows(c,'e',[.25,.75],19).windows(c,'w',[.25,.75],19);m.door(b,'e',.5,12,13);flagpole(m,1,.95,55,80)}],
 'warehouse-3':[2,2,130,m=>{
 m.yard(.4,1.6,1.6,2,'stone',{lay:'pave',light:3});const b=m.box(.2,.25,1.8,1.7,0,42,'stone',{top:null});m.box(.17,.22,1.83,1.73,21,23,'stone',{lay:'flat'})
 m.roof({...b,x1:1},20,'y','slate',{gable:'stone'});m.roof({...b,x0:1},20,'y','slate',{gable:'stone'});m.door(b,'s',.27,14,16);m.door(b,'s',.73,14,16);m.windows(b,'s',[.27,.73],28).windows(b,'e',[.2,.5,.8],28).windows(b,'w',[.2,.5,.8],28).windows(b,'n',[.27,.73],28);m.door(b,'e',.5,12,15);flagpole(m,1,.95,44,82)}],
 'house-0':[2,2,80,house(0)],'house-0-b':[2,2,80,house(0,1)],'house-1':[2,2,95,house(1)],'house-1-b':[2,2,95,house(1,1)],'house-2':[2,2,110,house(2)],'house-2-b':[2,2,110,house(2,1)],
 market:[3,2,70,m=>{
 m.yard(.12,.12,2.88,1.88,'stone',{lay:'pave',light:3});awning(m,.3,.25,'clay');awning(m,1.2,.25,'gold');awning(m,2.08,.25,'sea');awning(m,.3,1.2,'plum')
 m.tube(1.55,1.38,.24,0,8,'stone',{lay:'block',top:'sea',topLight:2});for(const y of [1.2,1.56])m.post(1.55,y,8,24,'wood',2,1);m.roof({x0:1.35,x1:1.75,y0:1.2,y1:1.56,z1:24},8,'y','slate',{over:.04,gable:'wood'})}],
 chapel:[2,2,140,m=>{
 m.yard(.7,1.5,1.3,2,'stone',{lay:'pave',light:3});const b=m.box(.62,.42,1.72,1.5,0,24,'lime',{top:null});m.box(.6,.4,1.74,1.52,0,4,'stone',{top:null});m.roof(b,28,'y','slate')
 for(const s of ['e','w'])m.windows(b,s,[.25,.5,.75],8,{w:4,h:11,glass:'sea',trim:'stone'});m.door(b,'s',.62,9,14);m.ball(1.2,1.53,33,.08,'sea')
 const t=m.box(.28,.95,.72,1.45,0,58,'lime',{top:null});for(const s of ['s','e','n','w'])m.panel(t,s,.5,42,6,10,'ink');m.box(.25,.92,.75,1.48,36,38,'stone',{lay:'flat'});m.spire(t,36,'slate');m.post(.5,1.2,94,101,'gold',4,1)}],
 tavern:[2,2,105,m=>{
 m.yard(.5,1.5,1.9,2);const b=m.box(.3,.35,1.7,1.45,0,15,'stone',{top:null}),c=m.box(.25,.3,1.75,1.5,15,32,'lime',{top:null,side:{lay:'frame'}});m.roof(c,22,'x','clay',{gable:'lime'});m.chimney(1.45,.65,36,66)
 m.door(b,'s',.4,10,12);m.windows(b,'s',[.13,.68,.88],4,{h:6}).windows(c,'s',[.22,.5,.78],18).windows(c,'e',[.3,.7],18).windows(c,'n',[.25,.75],18).windows(c,'w',[.3,.7],18)
 m.post(1.82,1.8,0,24,'wood',2,2);m.bar([1.82,1.8,22],[1.5,1.8,22],'wood',2,1);m.face([[1.52,1.8,11],[1.76,1.8,11],[1.76,1.8,20],[1.52,1.8,20]],'gold',{two:true,lay:'flat',light:3})}],
 'logger-pine':[1,1,70,lodge('pine','wood','wood')],'logger-oak':[1,1,70,lodge('oak','wood','thatch')],'logger-birch':[1,1,70,lodge('birch','lime','slate')],'logger-palm':[1,1,70,lodge('palm','wood','leaf')],
 'fishery-pier':[2,1,60,pier],
 dock:[1,1,30,dock],launch:[1,1,30,launch],landing:[1,1,30,landing],
 quarry:[1,1,60,m=>{
 rock(m,1,.62,'plain',4,{peak:44});m.box(.42,.5,.95,.8,0,12,'stone',{lay:'flat',side:{light:3}});m.box(.55,.62,.95,.92,0,6,'stone',{lay:'flat'});for(const [x,y] of [[.15,.85],[.3,.72]])m.box(x-.09,y-.07,x+.09,y+.07,0,6,'lime',{lay:'flat'})
 m.post(.36,.6,0,34,'wood',2,2);m.bar([.36,.6,33],[.75,.75,30],'wood',2,2);m.bar([.75,.75,30],[.75,.75,14],'ink',0,1)}],
 mine:[1,1,60,m=>{
 rock(m,1,.72,'ore',7,{peak:46});const b={x0:.28,x1:.72,y0:.6,y1:.78,z0:0};m.box(.28,.6,.72,.78,0,18,'stone',{lay:'block'});m.panel(b,'s',.5,0,11,14,'ink',0);m.panel(b,'s',.12,0,2,16,'wood',3,{over:.02});m.panel(b,'s',.88,0,2,16,'wood',3,{over:.02});m.panel(b,'s',.5,14,16,3,'wood',3,{over:.02})
 for(const x of [.44,.56])m.bar([x,.8,.5],[x,1,.5],'slate',1,1)}],
 apiary:[1,1,40,m=>{for(const [x,y] of [[.28,.3],[.72,.26],[.3,.74],[.74,.7]]){m.box(x-.14,y-.12,x+.14,y+.12,0,4,'wood',{lay:'flat'});m.tube(x,y,.13,4,9,'gold',{n:9});m.tube(x,y,.13,9,13,'gold',{r2:.1,n:9,light:undefined});m.tube(x,y,.1,13,17,'gold',{r2:.03,n:9});const q=m.to(m.at([x,y+.14,6]));m.dot(q[0]|0,q[1]|0,q[2]+.1,65)}}],
 grainfarm:[2,2,80,farm('clay','thatch')],
 cottonfarm:[2,2,80,farm('lime','wood')],
 canefarm:[2,2,80,farm('wood','leaf',{rise:24})],
 orchard:[2,2,80,farm('lime','clay',{more:m=>{for(const [x,y] of [[1.45,1.72],[1.72,1.62]]){m.crate(x,y,0);for(const [a,b] of [[-.05,-.03],[.05,.02],[-.01,.06]])m.ball(x+a,y+b,9,.05,'ember')}}})],
 sheepfarm:[2,2,80,farm('stone','thatch',{more:m=>m.fence([[.25,1.45],[.25,1.9],[1.8,1.9],[1.8,1.45]])})],
 goatfarm:[2,2,80,farm('stone','clay',{tall:14,more:m=>m.fence([[.25,1.45],[.25,1.9],[1.8,1.9],[1.8,1.45]])})],
 pigfarm:[2,2,80,farm('wood','thatch',{tall:10,rise:15,more:m=>{m.yard(.5,1.45,1.5,1.85,'earth',{light:1});m.fence([[.25,1.45],[.25,1.9],[1.8,1.9],[1.8,1.45]])}})],
 ranch:[2,2,95,farm('clay','wood',{tall:22,rise:22,axis:'y',more:(m,b)=>{m.panel(b,'s',.5,24,8,8,'ink');m.tube(1.72,.5,.16,0,34,'stone',{lay:'block'});m.tube(1.72,.5,.18,34,45,'wood',{r2:0})}})],
 mill:[2,2,130,m=>{m.yard(.6,1.4,1.4,2);m.tube(1,1,.52,0,52,'lime',{r2:.36,n:14,lay:'flat',top:null});m.tube(1,1,.53,0,8,'stone',{lay:'block',n:14,top:null});m.tube(1,1,.42,52,68,'wood',{r2:.04,n:14,lay:'plank'});const b={x0:.8,x1:1.2,y0:.5,y1:1.5,z0:0};m.door(b,'s',.5,8,13);m.window({...b,y1:1.45},'s',.5,24);wheelhouse(m,1,1.6,52,1.02)}],
 bakery:[2,2,95,shop('lime','clay',{door:.3,at:[.6],more:m=>{m.tube(1.6,1.72,.24,0,7,'stone',{lay:'block'});m.ball(1.6,1.72,7,.23,'clay');m.panel({x0:1.35,x1:1.85,y0:1.5,y1:1.93,z0:0},'s',.5,3,7,6,'ink');m.chimney(.62,.7,24,58,'clay',.13)}})],
 weaver:[2,2,85,shop('lime','sea',{more:m=>{m.post(.3,1.85,0,16,'wood',2,1);m.post(.95,1.85,0,16,'wood',2,1);['clay','gold','sea'].forEach((c,k)=>m.face([[.34+k*.2,1.85,4],[.5+k*.2,1.85,4],[.5+k*.2,1.85,15],[.34+k*.2,1.85,15]],c,{two:true,lay:'flat',light:3}))}})],
 knitter:[2,2,85,shop('stone','plum',{more:m=>{for(const [x,y,z] of [[1.5,1.8,5],[1.72,1.72,5],[1.62,1.78,11]])m.ball(x,y,z,.12,'lime',{rough:.4})}})],
 dairy:[2,2,85,shop('lime','slate',{frame:false,more:m=>{for(const [x,y] of [[1.5,1.8],[1.74,1.72]]){m.tube(x,y,.09,0,9,'slate',{n:8,light:undefined});m.tube(x,y,.06,9,12,'slate',{n:8,topLight:4})}}})],
 cabinet:[2,2,85,shop('wood','slate',{more:m=>{for(let k=0;k<3;k++)m.box(1.15+k*.07,1.66,1.9-k*.05,1.92,k*4,k*4+3,k%2?'wood':'earth',{lay:'flat',topLay:'board',top:k%2?'wood':'earth'})}})],
 toolsmith:[2,2,95,shop('stone','wood',{door:.25,windows:false,more:(m,b)=>{m.panel(b,'s',.68,0,18,13,'ink');m.panel(b,'s',.68,1,8,6,'ember',0,{over:.02});m.panel(b,'s',.68,2,4,3,'flame',0,{over:.03});m.windows(b,'e',[.3,.7],8);m.chimney(1.35,.75,24,62,'stone',.14);m.box(1.1,1.7,1.3,1.8,0,5,'wood',{lay:'flat'});m.box(1.05,1.68,1.38,1.82,5,8,'slate',{lay:'flat'})}})],
 refinery:[2,2,125,shop('lime','wood',{frame:false,rise:14,more:m=>{m.tube(1.62,.55,.15,0,96,'clay',{r2:.1,n:10,lay:'block',top:'ink'});m.tube(1.55,1.72,.22,0,12,'clay',{topLight:4})}})],
 smelter:[2,2,120,m=>{
 m.yard(.3,1.4,1.8,1.95,'stone',{light:1});const b=m.box(.35,.4,1.25,1.4,0,18,'stone',{top:null});m.roof(b,14,'y','slate',{gable:'stone'});m.window(b,'s',.5,7)
 m.tube(1.45,1.05,.36,0,40,'stone',{r2:.22,n:12,lay:'block',top:'ember'});m.tube(1.45,.52,.13,0,84,'clay',{n:8,lay:'block',top:'ink'});const f={x0:1.2,x1:1.7,y0:.7,y1:1.4,z0:0};m.panel(f,'s',.5,0,12,12,'ink');m.panel(f,'s',.5,1,8,8,'ember',0,{over:.02});m.panel(f,'s',.5,2,4,4,'flame',0,{over:.03})}],
 glassworks:[2,2,125,m=>{
 m.yard(.3,1.35,1.8,1.95,'earth',{light:4});const b=m.box(.3,.4,1.1,1.35,0,16,'lime',{top:null});m.roof(b,15,'y','clay',{gable:'lime'});m.door(b,'s',.5,9,12);m.windows(b,'w',[.3,.7],7)
 m.tube(1.42,.95,.42,0,70,'clay',{r2:.15,n:12,lay:'block',top:'ink'});m.tube(1.42,.95,.2,68,72,'stone',{n:12,top:'ink'});const f={x0:1.2,x1:1.64,y0:.6,y1:1.36,z0:0};m.panel(f,'s',.5,0,11,11,'ink');m.panel(f,'s',.5,1,7,7,'ember',0,{over:.02})
 m.ball(.62,1.7,0,.2,'gold',{squash:.6})}],
 distillery:[2,2,100,m=>{
 m.yard(.3,1.45,1.8,1.95,'stone',{lay:'pave',light:3});const b=m.box(.25,.35,1.25,1.4,0,18,'stone',{top:null}),c=m.box(1.25,.5,1.85,1.2,0,22,'lime',{top:null});m.roof(b,18,'x','slate',{gable:'stone'});m.spire(c,20,'leaf');m.door(b,'s',.4,10,13);m.windows(b,'s',[.8],7);m.window(c,'s',.5,9);m.chimney(.55,.6,24,52)
 m.tube(1.5,1.65,.17,0,12,'clay',{topLight:4,n:12});m.tube(1.5,1.65,.15,12,18,'clay',{r2:.04,n:12});for(const x of [.4,.7])m.tube(x,1.72,.1,0,10,'wood',{n:9,topLight:3})}],
 cartwright:[2,2,85,shop('wood','clay',{door:.3,at:[.72],more:m=>{ // a wagon's bed on trestles, and wheels against the wall
 for(const [x,y] of [[1.28,1.62],[1.72,1.62],[1.28,1.88],[1.72,1.88]])m.post(x,y,0,8,'wood',1,2);m.box(1.15,1.58,1.86,1.92,8,13,'wood',{lay:'board'})
 for(const [x,r] of [[.98,8],[1.98,8]])for(const [q,mat,l,d] of [[r,'ink',1,0],[r*.72,'earth',4,.02],[r*.25,'wood',1,.04]])m.face([...Array(12)].map((_,k)=>{const a=k*Math.PI/6;return [Math.min(1.95,x+Math.cos(a)*q/39),1.66+d,r+Math.sin(a)*q]}),mat,{two:true,lay:'flat',light:l})}})],
 bookkeeper:[2,2,90,shop('lime','leaf',{more:m=>{ // an open ledger on a stand, and crates to be counted
 m.box(1.36,1.62,1.62,1.78,0,8,'wood',{lay:'flat'});m.face([[1.28,1.84,9],[1.49,1.84,11],[1.49,1.58,14],[1.28,1.58,12]],'lime',{two:true,lay:'flat',light:4});m.face([[1.49,1.84,11],[1.7,1.84,9],[1.7,1.58,12],[1.49,1.58,14]],'lime',{two:true,lay:'flat',light:3});m.crate(.4,1.75,0);m.crate(.62,1.8,0);m.crate(.5,1.76,8)}})],
 taxkeeper:[2,2,105,m=>{ // stone, a barred window, a strongbox by the door and a gold coin over it
 m.yard(.4,1.45,1.6,1.95,'stone',{lay:'pave',light:3});const b=m.box(.35,.35,1.65,1.45,0,26,'stone',{top:null});m.box(.32,.32,1.68,1.48,0,4,'stone',{lay:'flat',top:null});m.roof(b,24,'x','plum',{gable:'stone'});m.door(b,'s',.5,10,15);for(const s of ['s','n'])m.windows(b,s,[.2,.8],10);m.windows(b,'e',[.5],11).windows(b,'w',[.5],11);m.panel(b,'s',.5,18,8,7,'gold');m.box(1.2,1.62,1.62,1.84,0,9,'wood',{lay:'flat'});m.box(1.18,1.6,1.64,1.86,9,12,'gold',{lay:'flat'})}],
 gamehall:[2,2,110,m=>{ // two roofs in bright stripes, flags, a ball and skittles on the green
 m.yard(.3,1.45,1.75,1.95,'leaf',{light:3});const b=m.box(.3,.35,1.7,1.4,0,20,'lime',{top:null});m.roof(b,20,'x','sea',{gable:'lime'});m.door(b,'s',.5,12,15);m.windows(b,'s',[.18,.82],8);m.windows(b,'e',[.5],8).windows(b,'w',[.5],8)
 for(const [x,c] of [[.36,'gold'],[1.64,'rose']]){m.post(x,.86,30,56,'wood',2,2);m.face([[x,.86,56],[x+.24,.86,52],[x,.86,47]],c,{two:true,lay:'flat',light:3})}
 m.ball(.55,1.72,3.5,.1,'flame');for(const [x,y] of [[1.3,1.62],[1.42,1.68],[1.38,1.8],[1.54,1.74]]){m.post(x,y,0,7,'lime',2,2.4);m.ball(x,y,8,.028,'rose')}}],
 artisan:[2,2,90,shop('lime','plum',{tall:24,more:m=>m.face([[.45,1.82,11],[1.55,1.82,11],[1.55,1.52,18],[.45,1.52,18]],'plum',{two:true,lay:'stripe',light:3})})],
 shipyard:[3,2,85,m=>{
 m.yard(.2,.3,2.9,1.8);const b=m.box(.2,.15,1.35,.85,0,18,'wood',{top:null});m.roof(b,17,'x','slate',{gable:'wood'});m.door(b,'s',.5,14,14)
 for(const y of [1.05,1.6])m.box(.5,y,2.95,y+.08,0,3,'wood',{lay:'flat'});hull(m,1.75,1.36,1.9,.36,3,15,'earth');for(const x of [1.1,1.75,2.4])for(const s of [-1,1])m.bar([x,1.36+s*.5,0],[x,1.36+s*.33,13],'wood',1,2)}],
 beacon:[2,2,120,m=>{tower(m,44);for(const [x,y] of [[.35,.35],[1.65,.35],[.35,1.65],[1.65,1.65]])m.post(x,y,0,60,'wood',2,2);for(const z of [28,56]){m.bar([.35,1.65,z],[1.65,1.65,z],'wood',3,2);m.bar([1.65,1.65,z],[1.65,.35,z],'wood',2,2)}}],
 'beacon-lit':[2,2,170,m=>{tower(m,96);m.tube(1,1,.42,96,100,'stone',{lay:'flat'});for(let k=0;k<6;k++){const a=k*Math.PI/3+.3;m.post(1+Math.cos(a)*.33,1+Math.sin(a)*.33,100,118,'wood',2,1)}m.ball(1,1,108,.26,'ember');m.ball(1,1.02,109,.2,'flame');m.ball(1,1.05,107,.12,'glow');m.tube(1,1,.46,118,136,'clay',{r2:0})}],
}
// the lights of the far islands, on one tile: half up with its poles and planks, then banded, with the fire in its lantern
buildings.light=[1,1,80,m=>{lighthouse(m,2);for(const [x,y] of [[.14,.14],[.86,.14],[.14,.86],[.86,.86]])m.post(x,y,0,44,'wood',2,2);for(const z of [20,40]){m.bar([.14,.86,z],[.86,.86,z],'wood',3,2);m.bar([.86,.86,z],[.86,.14,z],'wood',2,2)}m.box(.02,.74,.2,.92,0,5,'stone')}]
buildings['light-lit']=[1,1,120,m=>{lighthouse(m,4);m.tube(.5,.5,.27,66,69,'stone',{lay:'flat'});for(let k=0;k<6;k++){const a=k*Math.PI/3+.3;m.post(.5+Math.cos(a)*.2,.5+Math.sin(a)*.2,69,81,'wood',2,1)}
 m.ball(.5,.5,74,.17,'ember');m.ball(.5,.51,75,.13,'flame');m.ball(.5,.52,74,.08,'glow');m.tube(.5,.5,.27,81,92,'clay',{r2:0});m.post(.5,.5,91,96,'gold',4,1)}]
function lighthouse(m,bands){m.tube(.5,.5,.4,0,5,'stone',{n:12,lay:'block'});for(let k=0;k<bands;k++){const z=5+k*15.25,r=u=>.29-.09*u/61;m.tube(.5,.5,r(z-5),z,z+15.25,k%2?'clay':'lime',{r2:r(z+10.25),n:12,lay:'flat',top:k==bands-1?'stone':null})}
 m.door({x0:.34,x1:.66,y0:.3,y1:.77,z0:5},'s',.5,6,10)}
function tower(m,z){m.yard(.15,.15,1.85,1.85,'stone',{lay:'pave',light:3});m.box(.3,.3,1.7,1.7,0,8,'stone');m.tube(1,1,.55,8,z,'lime',{r2:.55-.2*z/96,n:14,lay:'block',top:'stone'});m.door({x0:.7,x1:1.3,y0:.5,y1:1.55,z0:8},'s',.5,10,14)}
buildings.pearler=buildings['fishery-pier'];buildings.fishery=null;delete buildings.fishery;delete buildings.pearler

// a hull along x, middle (cx, cy), long × half-wide tiles, from the waterline z0 to the rail z1
function hull(m,cx,cy,long,half,z0,z1,mat,o={}){
 const n=8,sec=k=>{const t=k/n*2-1,w=half*Math.pow(1-Math.pow(Math.abs(t),2.4),.6)*(t<0?1:.94),rise=(t*t)*(z1-z0)*.35;return {x:cx+t*long/2,w,z:z1+rise}}
 for(let k=0;k<n;k++){const a=sec(k),b=sec(k+1)
 for(const s of [1,-1]){
 m.face([[a.x,cy+s*a.w*.72,z0],[b.x,cy+s*b.w*.72,z0],[b.x,cy+s*b.w,b.z],[a.x,cy+s*a.w,a.z]],mat,{two:true,lay:'board'})
 m.bar([a.x,cy+s*a.w,a.z],[b.x,cy+s*b.w,b.z],o.rail||'earth',s>0?4:3,1,.05)}
 m.face([[a.x,cy-a.w*.9,a.z-3],[b.x,cy-b.w*.9,b.z-3],[b.x,cy+b.w*.9,b.z-3],[a.x,cy+a.w*.9,a.z-3]],'wood',{two:true,lay:'flat',light:3})}
}
// ships look along +x and are turned to their heading; furled: at rest
const sail=(m0,x,y,z0,z1,half,mat,furled,belly=.12)=>{ // its yard braced a little round, so a ship seen from the side still shows canvas
 const B=.36,cs=Math.cos(B),sn=Math.sin(B),q=p=>[x+(p[0]-x)*cs-(p[1]-y)*sn,y+(p[0]-x)*sn+(p[1]-y)*cs,p[2]||0],m={face:(P,...o)=>m0.face(P.map(q),...o),bar:(a,b,...o)=>m0.bar(q(a),q(b),...o)}
 if(furled){for(const s of [-1,1])m.bar([x,y,z1],[x,y+s*half,z1],mat,3,3);m.bar([x,y-half,z1-2],[x,y+half,z1-2],'wood',2,1);return}
 const n=4,P=(u,v)=>{const b=Math.sin(Math.PI*(v*.8+.1))*belly*(1-(u*2-1)**2*.4);return [x+b,y+(u*2-1)*half*(1-.16*v),z0+(z1-z0)*v]}
 for(let i=0;i<n;i++)for(let j=0;j<3;j++)m.face([P(i/n,j/3),P((i+1)/n,j/3),P((i+1)/n,(j+1)/3),P(i/n,(j+1)/3)],mat,{two:true,lay:'flat',light:i==0?2:i==n-1?2:3})
 m.bar(P(0,1),P(1,1),'wood',2,1);m.bar(P(0,0),P(1,0),'wood',2,1)
}
export const ships={
 ship:furled=>m=>{hull(m,0,0,1.35,.26,0,9,'wood',{rail:'gold'});m.box(-.58,-.15,-.3,.15,9,15,'wood',{lay:'board'});m.post(.08,0,6,60,'wood',2,2);sail(m,.12,0,18,46,.36,'lime',furled);m.bar([.62,0,12],[.86,0,20],'wood',2,1);if(!furled)m.face([[.12,0,44],[.82,0,19],[.2,0,18]],'lime',{two:true,lay:'flat',light:3})},
 boat:furled=>m=>{hull(m,0,0,1,.2,0,7,'wood',{rail:'gold'});m.box(-.3,-.1,-.12,.08,7,11,'earth',{lay:'flat'});m.post(.06,0,5,46,'wood',2,2);sail(m,.1,0,14,36,.28,'lime',furled);if(!furled)m.face([[.1,0,35],[.62,0,14],[.16,0,14]],'sea',{two:true,lay:'flat',light:3});m.bar([.44,0,9],[.64,0,14],'wood',2,1)},
 trader:furled=>m=>{hull(m,0,0,1.75,.32,0,12,'plum',{rail:'gold'});m.box(-.78,-.2,-.42,.2,12,21,'wood',{lay:'board',top:'gold'});for(const [x,z] of [[.3,64],[-.25,56]]){m.post(x,0,8,z+4,'wood',2,2);sail(m,x+.04,0,20,z-4,.4,'sea',furled)}m.bar([.82,0,16],[1.1,0,26],'wood',2,1)},
 canoe:()=>m=>{hull(m,0,0,1.15,.13,0,6,'wood');m.bar([-.35,.42,2],[.4,.42,2],'wood',3,2);for(const x of [-.18,.2])m.bar([x,0,6],[x,.42,3],'wood',2,1);m.post(.05,0,5,42,'wood',2,1);m.face([[.05,0,42],[-.42,.04,16],[.1,0,11]],'thatch',{two:true,lay:'stripe',light:3})},
}
// (the cart of the fleet goes with them: an ox and a covered wagon, eight ways round)
ships.wagon=()=>m=>{
 for(const x of [-.42,-.08])for(const s of [-1,1])m.face([...Array(10)].map((_,k)=>{const a=k*Math.PI/5;return [x+Math.cos(a)*.12,s*.2,5+Math.sin(a)*5]}),'wood',{two:true,lay:'flat',light:1})
 m.box(-.56,-.16,.04,.16,6,11,'wood',{lay:'flat'});const n=6,p=(k,x)=>{const a=Math.PI*k/n;return [x,-Math.cos(a)*.18,11+Math.sin(a)*11]}
 for(let k=0;k<n;k++)m.face([p(k,-.5),p(k+1,-.5),p(k+1,.06),p(k,.06)],'lime',{two:true,lay:'flat',light:k==0||k==n-1?2:k<3?3:4})
 m.post(-.54,0,8,36,'wood',2,1);for(const s of [-1,1])m.bar([.04,s*.09,8],[.4,s*.1,9],'wood',2,1)
 for(const [x,y] of [[.17,-.07],[.17,.08],[.42,-.07],[.42,.08]])m.post(x,y,0,6,'wood',1,2);m.ball(.2,0,10,.13,'wood');m.ball(.3,0,10,.13,'lime');m.ball(.41,0,10,.12,'wood');m.ball(.56,0,12,.07,'wood')
}
// an animal looking along +x
export const animals={
 sheep:m=>{for(const [x,y] of [[-.1,-.05],[-.1,.06],[.1,-.05],[.1,.06]])m.post(x,y,0,6,'ink',0,1);m.ball(-.05,0,9,.13,'lime',{rough:.4});m.ball(.08,0,9,.12,'lime',{rough:.4});m.ball(.21,0,11,.06,'wood')},
 goat:m=>{for(const [x,y] of [[-.1,-.05],[-.1,.06],[.1,-.05],[.1,.06]])m.post(x,y,0,6,'wood',1,1);m.ball(-.07,0,9,.1,'earth');m.ball(.06,0,9,.1,'earth');m.ball(.18,0,13,.06,'earth');m.bar([.16,.03,15],[.1,.04,19],'wood',0,1)},
 cow:m=>{for(const [x,y] of [[-.15,-.07],[-.15,.08],[.14,-.07],[.14,.08]])m.post(x,y,0,7,'wood',1,2);m.ball(-.1,0,12,.15,'lime');m.ball(.02,0,12,.15,'wood');m.ball(.13,0,12,.13,'lime');m.ball(.29,0,15,.08,'wood');m.ball(.36,0,13,.04,'rose')},
 pig:m=>{for(const [x,y] of [[-.1,-.05],[-.1,.06],[.1,-.05],[.1,.06]])m.post(x,y,0,4,'rose',0,1);m.ball(-.05,0,7,.12,'rose');m.ball(.08,0,7,.12,'rose');m.ball(.2,0,8,.07,'rose')},
}

// --- goods and signs: the same shapes, small ----------------------------------------------------
const B=(x,y,z,r,mat,o)=>m=>m.ball(x,y,z,r,mat,o),all=(...f)=>m=>f.forEach(g=>g(m)),loaf=(x,y,z,mat='clay')=>m=>{m.ball(x-.1,y,z,.15,mat);m.ball(x+.1,y,z,.15,mat);m.ball(x,y,z+1,.16,mat)}
const logs=(x,y,z)=>m=>{m.turned(0,0,0,()=>{});m.box(x-.3,y-.06,x+.3,y+.06,z,z+6,'wood',{lay:'board',side:{lay:'board'}})}
const sack=(x,y,mat,top)=>m=>{m.ball(x,y,7,.2,mat);m.ball(x,y,12,.15,mat);if(top)m.ball(x,y,17,.12,top)}
const bolt=(x,y,z,mat)=>m=>m.box(x-.28,y-.12,x+.28,y+.12,z,z+6,mat,{lay:'flat',side:{lay:'flat'}})
const bar3=(x,y,z,mat)=>m=>m.box(x-.22,y-.09,x+.22,y+.09,z,z+5,mat,{lay:'flat'})
const bottle=(mat,label)=>m=>{m.tube(0,0,.17,0,17,mat,{n:12,lay:'flat'});m.tube(0,0,.17,17,22,mat,{r2:.07,n:12,lay:'flat'});m.tube(0,0,.07,22,30,mat,{n:8,lay:'flat'});m.tube(0,0,.08,30,33,'wood',{n:8,topLight:4});m.tube(0,0,.178,5,13,label,{n:12,lay:'flat',top:null})}
const person=(coat,hat)=>m=>{m.tube(0,0,.17,0,15,coat,{r2:.1,n:10,lay:'flat'});m.ball(0,0,20,.13,'rose');m.ball(0,0,24,.12,hat);if(hat=='gold'||hat=='thatch')m.tube(0,0,.22,22,23,hat,{n:10,lay:'flat'})}
// tools lie flat on the page, facing you: shapes in pixels right of and above the foot (c: the middle in tiles)
const card=(m,c,pts,mat,light=2,lift=0)=>m.face(pts.map(([x,y])=>[c+x/64,c-x/64,y]),mat,{two:true,lay:'flat',light,lift:.1+lift})
const stick=(m,c,[x0,y0],[x1,y1],w,mat='wood')=>{const n=Math.hypot(x1-x0,y1-y0),u=(y1-y0)/n*w/2,v=-(x1-x0)/n*w/2;card(m,c,[[x0+u,y0+v],[x1+u,y1+v],[x1-u,y1-v],[x0-u,y0-v]],mat,2);card(m,c,[[x0-u,y0-v],[x1-u,y1-v],[x1,y1],[x0,y0]],mat,3,.01)}
const hammer=(m,c,x=0,y=0)=>{const q=([a,b])=>[a+x,b+y];stick(m,c,q([-10,0]),q([6,22]),5);card(m,c,[[-5,24],[8,33],[13,26],[0,17]].map(q),'slate',2,.02);card(m,c,[[-5,24],[8,33],[10,30],[-3,21]].map(q),'slate',3,.03);card(m,c,[[8,33],[16,31],[13,26]].map(q),'slate',1,.03)}
export const goods={
 timber:all(logs(0,.18,0),logs(0,0,0),logs(0,.09,6)),stone:m=>{m.box(-.3,-.05,.02,.25,0,10,'stone',{lay:'flat'});m.box(.0,-.2,.32,.1,0,9,'stone',{lay:'flat'});m.box(-.2,-.05,.12,.2,10,19,'stone',{lay:'flat'})},
 tools:m=>hammer(m,0),
 fish:m=>{m.ball(-.02,.02,9,.17,'sea',{squash:.75});m.ball(.1,-.1,9,.14,'sea',{squash:.7});m.ball(-.12,.12,9,.13,'sea',{squash:.7});m.face([[-.2,.2,9],[-.36,.36,16],[-.36,.36,2]],'sea',{two:true,lay:'flat',light:2});const q=m.to([.18,-.18,11]);m.dot(q[0]|0,q[1]|0,9,65)},
 grain:m=>{for(let k=-2;k<=2;k++){m.bar([k*.05,-k*.05,0],[k*.09,-k*.09,18],'gold',2,3);m.ball(k*.12,-k*.12,20-Math.abs(k)*2,.1,'gold',{squash:1.5});m.ball(k*.13,-k*.13,26-Math.abs(k)*3,.07,'gold',{squash:1.5})}m.tube(0,0,.14,8,12,'clay',{n:10})},
 flour:sack(0,0,'earth','lime'),bread:loaf(0,0,7,'wood'),cotton:m=>{m.bar([0,0,0],[0,0,8],'leaf',1,2);for(const [x,y,z] of [[-.1,.1,10],[.1,-.1,10],[0,0,17],[.05,.08,11]])m.ball(x,y,z,.12,'lime',{rough:.3})},
 cloth:all(bolt(0,.12,0,'sea'),bolt(0,-.06,0,'clay'),bolt(0,.04,6,'gold')),cane:m=>{for(const k of [-1,0,1]){m.tube(k*.13,-k*.13,.06,0,28,'leaf',{n:8,topLight:4});m.tube(k*.13,-k*.13,.066,9,11,'gold',{n:8});m.tube(k*.13,-k*.13,.066,19,21,'gold',{n:8})}for(const k of [-1,1])m.face([[k*.1,-k*.1,24],[k*.36,-k*.36,28],[k*.42,-k*.42,16]],'leaf',{two:true,lay:'flat',light:4})},
 sugar:m=>{m.tube(0,0,.22,0,24,'lime',{r2:.05,n:12,topLight:4});m.tube(0,0,.24,0,8,'sea',{n:12,r2:.17})},ore:all(B(-.12,.1,6,.17,'stone',{rough:.4}),B(.14,-.05,6,.17,'clay',{rough:.4}),B(0,0,14,.15,'clay',{rough:.5})),iron:all(bar3(0,.16,0,'slate'),bar3(0,-.06,0,'slate'),bar3(0,.05,5,'slate')),
 finery:m=>{m.ball(0,0,9,.2,'plum');m.tube(0,0,.12,16,20,'gold',{n:10});m.ball(0,0,23,.07,'sea')},wool:all(B(-.1,.08,8,.17,'lime',{rough:.4}),B(.12,-.05,8,.17,'lime',{rough:.4}),B(0,0,15,.14,'lime',{rough:.4})),
 woollens:m=>{m.box(-.26,-.12,.26,.12,0,18,'clay',{lay:'stripe',top:'clay'});m.box(-.4,-.1,-.26,.1,6,18,'clay',{lay:'flat'});m.box(.26,-.1,.4,.1,6,18,'clay',{lay:'flat'})},
 milk:m=>{m.tube(0,0,.19,0,18,'slate',{n:10,light:undefined});m.tube(0,0,.12,18,24,'slate',{r2:.14,n:10,top:'lime',topLight:4})},cheese:m=>{m.tube(0,0,.27,0,11,'gold',{n:14,topLight:3});for(const [x,y] of [[-.05,.26],[.12,.23]]){const q=m.to([x,y,5]);m.dot(q[0]|0,q[1]|0,9,46)}},
 honey:m=>{m.tube(0,0,.2,0,17,'gold',{n:10,light:undefined});m.tube(0,0,.22,17,21,'wood',{n:10,topLight:4})},furniture:m=>{for(const [x,y] of [[-.18,-.18],[.18,-.18],[-.18,.18],[.18,.18]])m.post(x,y,0,10,'wood',1,2);m.box(-.2,-.2,.2,.2,10,13,'wood',{lay:'flat'});m.box(-.2,-.2,.2,-.13,13,28,'wood',{lay:'flat'})},
 meat:m=>{m.ball(.05,-.05,11,.21,'clay');m.ball(-.06,.06,8,.15,'clay');m.bar([-.12,.12,7],[-.3,.3,2],'lime',4,3);m.ball(-.31,.31,2,.05,'lime')},glass:m=>{for(const [k,z] of [[-1,0],[1,3]])m.face([[k*.12-.2,-k*.12+.2,z],[k*.12+.14,-k*.12-.14,z],[k*.12+.14,-k*.12-.14,z+24],[k*.12-.2,-k*.12+.2,z+24]],'sea',{two:true,lay:'flat',light:k>0?4:2,lift:k>0?.05:0});m.bar([-.05,.05,9],[.18,-.18,21],'lime',4,2)},
 rum:bottle('clay','lime'),brandy:bottle('ember','gold'),mead:bottle('gold','lime'),spirit:bottle('leaf','lime'),sweet:m=>{m.tube(-.1,.1,.17,0,22,'lime',{r2:.05,n:12,topLight:4});m.ball(.17,-.17,7,.15,'ember');m.bar([.17,-.17,14],[.2,-.2,18],'wood',2,1.5)},
 apple:m=>{for(const [x,y,z] of [[-.14,.14,7],[.14,-.14,7],[0,0,17]]){m.ball(x,y,z,.15,'ember');m.bar([x,y,z+7],[x+.03,y-.03,z+11],'wood',2,1.5)}m.ball(.07,-.07,28,.05,'leaf',{squash:.6})},pearls:m=>{m.ball(0,0,5,.27,'plum',{squash:.55});m.ball(0,0,10,.12,'lime')},
 food:loaf(0,0,7,'wood'),coin:m=>{for(const z of [0,4,8])m.tube(.04*(z==4),0,.24,z,z+3,'gold',{n:14,topLight:4});m.tube(0,0,.13,11,12,'gold',{n:12,topLight:3})},
 settlers:person('leaf','thatch'),townsfolk:person('sea','clay'),merchants:person('plum','gold')
}
const tiny=(id)=>m=>{const s=buildings[id];s[3](m)}
export const signs={ // Build categories and tools; [w, h, up, model]
 'cat-infrastructure':[1,1,40,m=>{m.box(.15,.3,.85,.7,0,16,'wood',{top:null});m.roof({x0:.15,x1:.85,y0:.3,y1:.7,z1:16},14,'x','clay',{gable:'wood'})}],
 'cat-residential':[1,1,40,m=>{const b=m.box(.2,.25,.8,.75,0,14,'lime',{top:null});m.roof(b,16,'x','clay');m.door(b,'s',.5,6,9);m.chimney(.65,.4,18,34,'stone',.06)}],
 'cat-public':[1,1,60,m=>{const b=m.box(.3,.3,.7,.7,0,30,'lime',{top:null});m.panel(b,'s',.5,17,5,8,'ink');m.panel(b,'e',.5,17,5,8,'ink');m.spire(b,20,'slate')}],
 'cat-raw-goods':[1,1,40,goodsAt('timber')],'cat-farms':[1,1,40,goodsAt('grain')],
 'cat-workshops':[1,1,50,m=>{ // an anvil and its hammer
 m.box(.36,.36,.64,.64,0,9,'wood',{lay:'flat'});m.box(.22,.36,.8,.64,9,17,'slate',{lay:'flat'});hammer(m,.5,4,17)}],
 'cat-maritime':[1,1,40,m=>{ // an anchor
 const at=(s,z)=>[.5+s,.5-s,z];for(const w of [0,.03]){m.bar(at(w-.015,3),at(w-.015,27),'slate',3-(w>0),3);for(const s of [-1,1]){m.bar(at(w,3),at(s*.2,6+w*30),'slate',2,3);m.bar(at(s*.2,6),at(s*.3,15),'slate',3,3)}}
 m.bar(at(-.17,22),at(.17,22),'slate',3,4);for(const s of [-1,1])m.face([at(s*.36,12),at(s*.21,14),at(s*.32,21)],'slate',{two:true,lay:'flat',light:3});m.ball(.5,.5,30,.09,'gold')}],
 'cat-monument':[1,1,80,m=>{m.tube(.5,.5,.22,0,40,'lime',{r2:.14,lay:'block'});m.ball(.5,.5,45,.14,'ember');m.ball(.5,.52,45,.08,'flame')}],
 'cat-ornaments':[1,1,40,m=>ornaments.flowers.make(0)(m)],
 'cat-tools':[1,1,40,goodsAt('tools')],
 'tool-upgrade':[1,1,50,m=>{const b=m.box(.25,.3,.75,.7,0,12,'stone',{top:null});m.roof(b,12,'x','clay',{gable:'stone'});arrow(m,.5,.5,26,46,'leaf')}],
 'tool-clear':[1,1,50,m=>{ // an axe in a stump
 m.tube(.5,.5,.24,0,11,'wood',{n:10,top:'earth',topLight:4});stick(m,.5,[18,33],[-4,13],5);card(m,.5,[[-9,20],[1,24],[6,17],[2,9],[-9,8]],'slate',2,.02);card(m,.5,[[-9,20],[-6,21],[-5,9],[-9,8]],'slate',4,.03)}],
 'tool-plant':[1,1,40,m=>{m.ball(.5,.5,3,.27,'earth',{squash:.6});stick(m,.5,[0,6],[0,20],3,'leaf');card(m,.5,[[0,17],[-6,27],[-17,28],[-13,18]],'leaf',3,.02);card(m,.5,[[0,17],[-13,18],[-17,28]],'leaf',2,.03);card(m,.5,[[0,19],[6,31],[17,33],[13,22]],'leaf',3,.02);card(m,.5,[[0,19],[13,22],[17,33]],'leaf',2,.03)}],
 'tool-unroad':[1,1,50,m=>{ // a pickaxe over a broken road
 m.yard(0,.26,1,.74,'earth',{light:3});stick(m,.5,[-13,2],[8,29],5);card(m,.5,[[-10,34],[2,35],[12,28],[17,14],[8,24],[0,29]],'slate',2,.02);card(m,.5,[[-10,34],[2,35],[12,28],[10,27],[1,32]],'slate',3,.03)}],
 'tool-pave':[1,1,40,m=>{ // cobbles laid on a dirt road, and the mallet that sets them
 m.yard(0,.2,1,.8,'earth',{light:3});for(let r=0;r<4;r++)for(let j=0;j<4-r%2;j++)m.box(.04+j*.155+r%2*.05,.24+r*.135,.17+j*.155+r%2*.05,.355+r*.135,0,2+(r+j)%2,'stone',{lay:'flat'});stick(m,.62,[2,8],[15,30],4);card(m,.62,[[-7,8],[4,14],[8,6],[-3,0]],'wood',2,.02)}],
 'tool-reclaim':[1,1,40,m=>{m.box(.2,.35,.8,.7,0,7,'stone');m.box(.2,.35,.5,.7,7,14,'stone');m.crate(.72,.55,7);m.bar([.3,.85,1],[.7,.95,1],'wood',3,3)}],
}
function goodsAt(id){return m=>{m.turned(0,-.5,-.5,()=>{});const at=m.at.bind(m);m.at=p=>at([p[0]+.5,p[1]+.5,p[2]]);goods[id](m)}}
function arrow(m,x,y,z0,z1,mat){m.post(x,y,z0,z1-8,mat,3,4);const q=[[x-.18,y+.18,z1-9],[x+.18,y-.18,z1-9],[x,y,z1]];m.face(q,mat,{two:true,lay:'flat',light:3,lift:.05})}

// --- the ground -------------------------------------------------------------------------------
// a tile painted pixel by pixel: fn(u, v, X, Y) in tile coordinates −½..½ → [paint, step] or null
export function ground(fn,{skirt=0}={}){return m=>{
 for(let Y=0;Y<TH+skirt;Y++)for(let X=0;X<TW;X++){
 let y=Y,side=null;const dx=(X+.5-TW/2)/(TW/2)
 if(Math.abs(dx)+Math.abs((Y+.5-TH/2)/(TH/2))>=1){const edge=TH/2*(2-Math.abs(dx));if(Y<TH/2||Y+.5<edge||Y+.5>=edge+skirt)continue;side=Y+.5-edge;y=Math.floor(edge-.5)}
 const dy=(y+.5-TH/2)/(TH/2),u=(dx+dy)/2,v=(dy-dx)/2,c=fn(u,v,X,Y,side);if(c)m.dot(X,Y+m.up,side==null?0:-1,c,1)
 }
}}

// what adorns a town: one drawing serves this style and the modelled one. Further looks go by letters, as with houses
const looks=Object.entries(ornaments).flatMap(([id,O])=>[...Array(O.n)].map((_,v)=>[v?id+'-'+'abc'[v]:id,O,v]))
for(const [id,O,v] of looks)buildings[id]=[1,1,O.up,O.make(v)]

// --- for the artist ----------------------------------------------------------------------------
// What each picture is and what would make it somebody's.
export const titles={light:'Lighthouse, going up','light-lit':'Lighthouse, lit',hall:'Hall',outpost:'Outpost',warehouse:'Warehouse','warehouse-2':'Large warehouse','warehouse-3':'Great warehouse','house-0':'Cottage','house-0-b':'Cottage of stone','house-1':'Townhouse','house-1-b':'Townhouse of stone','house-2':"Merchant's house",'house-2-b':"Merchant's house of stone",market:'Market',chapel:'Chapel',tavern:'Tavern','logger-pine':"Logger's lodge, pine",'logger-oak':"Logger's lodge, oak",'logger-birch':"Logger's lodge, birch",'logger-palm':"Logger's lodge, palm",'fishery-pier':'Fishery',quarry:'Quarry',mine:'Iron mine',apiary:'Apiary',grainfarm:'Grain farm',cottonfarm:'Cotton farm',canefarm:'Cane farm',orchard:'Orchard',cartwright:'Cartwright',bookkeeper:'Bookkeeper',taxkeeper:'Tax keeper',gamehall:'Game hall',wagon:'Trading cart','wagon-furled':'Trading cart, standing',glassworks:'Glassworks',distillery:'Distillery',boat:'Boat','boat-furled':'Boat, at rest',sheepfarm:'Sheep farm',goatfarm:'Goat farm',pigfarm:'Pig farm',ranch:'Cattle farm',mill:'Windmill',bakery:'Bakery',weaver:'Weaver',knitter:'Knitting house',dairy:'Dairy',cabinet:'Cabinetmaker',toolsmith:'Toolsmith',refinery:'Sugar works',smelter:'Smelter',artisan:'Finery workshop',shipyard:'Shipyard',beacon:'Great Beacon, unlit','beacon-lit':'Great Beacon, lit',ship:'Cargo ship','ship-furled':'Cargo ship, moored',trader:"Trader's ship",'trader-furled':"Trader's ship, moored",canoe:'Outrigger canoe',dock:'Dock',launch:'Boat launch',landing:'Sand landing'}
export const trades={
 smith:'A lean-to forge on a side wall: anvil, glowing coals, tongs and horseshoes, a quench barrel.',
 fisher:'Nets drying on poles, a rack of fish, lobster pots, an oar against the wall.',
 weaver:'A small loom under the eaves, dyed wool on a line, rolls of cloth by the door.',
 baker:'A domed bread oven, firewood, loaves cooling on the sill.',
 farmer:'A hay bale, a wheelbarrow, a vegetable patch, a pitchfork against the wall.',
 woodcutter:'A chopping block and axe, stacked firewood, a saw on trestles.',
}
export const notes={
 hall:'The heart of the first town: a notice board, benches, flower tubs, a bell rope, crates off the ship. Leave the tower top bare: the company flag flies there.',
 outpost:'Rough and new: tents, a camp fire, coiled rope, a lookout ladder. The company flag flies from the highest point.',
 warehouse:'Barrels, sacks, a hand cart, a hoist over the door.','warehouse-2':'As the warehouse, busier: a second hoist, stacked crates, a cat.','warehouse-3':'As the warehouse, fullest: scales, a wagon, bales to the eaves.',
 'house-0':'The house every settler starts with, and the most common picture in the game. Paint this one first. Firewood, a water butt, a path worn to the door.',
 'house-0-b':'The cottage rebuilt in stone: ivy, a stone trough, a bench.','house-1':'A step up: shutters, window boxes, a lantern by the door.','house-1-b':'The townhouse in stone: ivy, carved door frame.',
 'house-2':'Money: painted door, glass, clipped hedges, a brass lamp.','house-2-b':'As the merchant house, in dressed stone.',
 market:'What is on the stalls: fish, bread, cloth, cheeses, hanging lamps, a dog.',chapel:'A lit window, a small graveyard, roses, a bell in the tower.',tavern:'A hanging sign, benches and mugs, barrels, warm windows.',
 'logger-pine':'Felled trunks, chips, a saw.','logger-oak':'Felled trunks, chips, a saw.','logger-birch':'White birch logs, chips, a saw.','logger-palm':'Palm trunks, coconuts, a machete.',
 'fishery-pier':'One foot on land, one in the water: nets, gulls, a rowing boat tied up.',quarry:'Cut blocks, a crane, a pick, a wheelbarrow.',mine:'Ore cart and rails, a lantern in the mouth, a pick.',apiary:'Bees, wild flowers, a smoker.',
 grainfarm:'Sheaves, a hay bale, a cart.',cottonfarm:'Baskets of cotton, a drying line.',canefarm:'Cut cane in bundles, a machete.',orchard:'Baskets of apples, a ladder, a cider barrel.',glassworks:'A heap of sand, panes and bottles, fire in the cone.',distillery:'A copper still, barrels, crates of bottles.',boat:'The small first ship of a company, eight headings. Leave the mast top bare: the company flag flies there.','boat-furled':'The same boat at rest.',sheepfarm:'Fleeces over the fence, a shearing stool. The game adds the sheep.',goatfarm:'Milk churns, a goat shed. The game adds the goats.',pigfarm:'Mud, a trough, turnips.',ranch:'Hay in the loft, a water trough. The game adds the cattle.',
 mill:'Flour sacks, a cart, a door ajar. The sails stand still in this style.',bakery:'Loaves in the window, a bread oven, firewood.',weaver:'Cloth on the drying rack, dye tubs.',knitter:'Baskets of wool, jumpers on a line.',dairy:'Churns, cheeses on a shelf, a cat.',cabinet:'Planks, a chair half made, shavings.',toolsmith:'Anvil, glowing hearth, tools on the wall.',refinery:'Cane bundles, a steaming vat, sugar loaves.',smelter:'Ore heap, molten iron, slag.',artisan:'Ribbons, lace, a dress stand in the window.',shipyard:'Shavings, tar pot, ropes, a half-planked hull.',
 bookkeeper:'An open ledger, a quill, an abacus, crates being counted.',gamehall:'Flags, a ball, skittles on the green. A place for fun.',taxkeeper:'Barred windows, a strongbox by the door, a gold coin for a sign.',
 cartwright:'A wagon half built, wheels against the wall, shavings.',wagon:'An ox and a covered wagon, eight ways round. Leave the pole at the back bare: the company flag flies there.','wagon-furled':'The same cart while it waits at a store.',
 light:'Poles, planks, a pile of stone: a small lighthouse going up.','light-lit':'A small striped lighthouse on a far island, its lamp burning. Leave the lamp clear of everything.',
 beacon:'Scaffolding, cranes, stone blocks: a monument going up.','beacon-lit':'The end of the game: make it glorious.',
 ship:'Eight headings of one small cargo ship. Leave the mast top bare: the company flag flies there.','ship-furled':'The same ship at rest.',trader:'A bigger, richer ship than the players have.','trader-furled':'The same ship at rest.',canoe:'The island people\'s boat.',
 dock:'The end of a fishery\'s pier, out in the water: coiled rope, crab pots, a net hung up to dry. The planks must meet the pier.',launch:'Where the shipyard sends its ships into the sea. Greased timbers, a winch, a cradle; no ship on it.',landing:'Where the glassworks digs its sand. Wet sand, a sieve, shovels, a punt with a heap in it.',
}
for(const [id,O,v] of looks){titles[id]=O.name+(v?', look '+'abc'[v]:'');notes[id]=O.note}
