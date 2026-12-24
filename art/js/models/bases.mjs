// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0 · Copyright 2026 Mechanacor3 (https://github.com/saltpine-isles)
// The buildings people can dress in the workshop, beside the cottage: their walls, roofs and plots, and how a
// design is built and its things set down on any of them. Written once for every building:
//   bases[id]      what a building is (below)
//   settleOn(id, thing, kit)   a thing brought to where it may stand; throws what it does not know
//   raise(design, kit, {blue, only}) the design as a model, for Model (pixel.mjs) and Solid (stage.mjs) alike;
//                              only: 'shell' the bare building, 'things' what stands about it, to draw one over the other
//   smokeOn(design)            where its smoke leaves, or null
// kit: {things, patterns, colour}, colour turning a letter of the brush into [paint, step]; handed in, so that this file needs
// nothing from designs.mjs. Lengths are in tiles, heights in pixels, y runs toward the lit front.
//
// KEPT DESIGNS HOLD PAINT IN THE PIXELS OF THESE FACES. Once a base is live, its id, its face ids and every
// number that sets a face's size are fixed: test.mjs keeps a list. Change `start`, `trim` and names freely.
import {flags} from './assets.mjs'
import {lay,paints,hashed} from './pixel.mjs'
import './assets.mjs' // its ways of laying a paint

// a block: walls round a box and a gable on top. id: put before the names of its faces. open: walls left out.
// wall, roof: the pattern it wears by itself; hip: a roof that slopes on all four sides (longest along its axis), its
// corners turned up. air: its foot is off the ground, so things may stand below
const block=(id,[x0,y0,x1,y1,z0,z1],wall,roof,o={})=>({id,box:{x0,y0,x1,y1,z0,z1},wall,roof:roof&&{axis:'x',over:.09,...roof},open:'',...o})
const names={s:'Front wall',n:'Back wall',e:'Right end',w:'Left end',rs:'Roof, front',rn:'Roof, back',re:'Roof, right',rw:'Roof, left'}
const D=(side='s',f=.5,k='door',o={})=>({k,side,f,z:0,...o}),W=(side,f,z,k='window',o={})=>({k,side,f,z,...o})
const flagpole=(m,x,y,z0,z1)=>m.post(x,y,z0,z1,'wood',3,1)
const plinth=(m,b,z,grow=.03)=>m.box(b.x0-grow,b.y0-grow,b.x1+grow,b.y1+grow,0,z,'stone',{lay:'block'})

// a hill to walk round, not to dress: a block without walls. crag: how it looks, a rough heap over [x0, y0, x1, y1]
const hill=b=>block('hill',b,'stone',null,{open:'snew',name:'Hill'})
const crag=(m,mat,[x0,y0,x1,y1],peak,seed,o={})=>{
 const N=6,M=5,h=(i,j,k)=>hashed(i,j,seed+k),P=(i,j)=>{
  const e=i<=0||j<=0||i>=N||j>=M,u=i/N*2-1,v=j/M*2-1,f=Math.max(0,1-(Math.abs(u)**2.6+Math.abs(v)**2.6)**.7)
  return [x0+(i/N+(e?0:(h(i,j,1)-.5)*.12))*(x1-x0),y0+(j/M+(e?0:(h(i,j,2)-.5)*.12))*(y1-y0),e?0:peak*f**.9*(.42+h(i,j,3)*.34+h(i>>1,j>>1,5)*.34)]}
 for(let j=0;j<M;j++)for(let i=0;i<N;i++){const a=P(i,j),b=P(i+1,j),c=P(i+1,j+1),d=P(i,j+1);for(const t of h(i,j,9)>.5?[[a,d,c],[a,c,b]]:[[a,d,b],[b,d,c]])if(t[0][2]+t[1][2]+t[2][2]>1)m.face(t,mat,{two:true,lay:'crag',...o})}
}
// four sails on a shaft that comes out toward the front
const sails=(m,x,y,z,r,turn=0)=>{for(let k=0;k<4;k++){const a=k*Math.PI/2+.5+turn,c=Math.cos(a),s=Math.sin(a),p=(t,o,d=0)=>[x+(c*t-s*o)*r,y+d,z+(s*t+c*o)*r*39];m.face([p(.2,.02),p(1,.02),p(1,.28),p(.2,.28)],'lime',{two:true,lay:'board',light:3});m.bar(p(0,0,.02),p(1,0,.02),'wood',2,2);for(const t of [.25,.62,.98])m.bar(p(t,0,.02),p(t,.28,.02),'wood',1,1)}m.tube(x,y,.05,z-2,z+2,'wood',{n:6})}

// what marks the roofs of a people, at both ends of block q's ridge: dragon heads; a ridge turned up; a pole put through
const tips=(q,fn)=>{const {box:b,roof:R}=q,X=R.axis=='x',e=R.hip?-R.half:R.over,P=(a,s)=>(d,o,z)=>X?[a+s*d,R.mid+o,R.top+z]:[R.mid+o,a+s*d,R.top+z];fn(P((X?b.x0:b.y0)-e-(R.hip?R.over:0)*0,-1));fn(P((X?b.x1:b.y1)+e,1))}
const dragons=(m,q,k=1)=>tips(q,p=>{for(const [a,z,b,y,w] of [[-.1,0,.05,2.4,3],[.045,2,.08,7.5,2.8],[.075,6.6,.17,7,2.6],[.08,7.4,.02,10,1.4]])m.bar(p(a*k,0,z*k),p(b*k,0,y*k),'wood',3,w)})
const curls=(m,q,mat='slate')=>tips(q,p=>{m.bar(p(-.12,0,1.4),p(.02,0,2.6),mat,3,3);m.bar(p(0,0,2.4),p(.08,0,7),mat,4,2.2)})
const poles=(m,q,few)=>tips(q,p=>{if(!few)m.bar(p(-.1,0,1),p(.1,0,5.5),'wood',3,2.6);for(const o of [-.07,.07])m.bar(p(-.02,o,-2.5),p(-.02,-o,5),'wood',2,1.8)})
const stilts=(m,xs,ys,z0,z1,w=3,cap=false)=>{for(const x of xs)for(const y of ys){m.post(x,y,z0,z1,'wood',2,w);if(cap)m.box(x-.07,y-.07,x+.07,y+.07,z1-2.4,z1,'stone',{lay:'flat'})}}
const treads=(m,x,y,w,z,n,mat='wood',by=.1)=>{for(let k=0;k<n;k++)m.box(x-w,y+k*by,x+w,y+(k+1)*by,0,z*(n-k)/(n+1),mat,{lay:'flat'})}
const rail=(m,pts,z,h=6)=>{for(let k=1;k<pts.length;k++)m.bar([...pts[k-1],z+h],[...pts[k],z+h],'wood',3,1.6)}

// the glassmakers' brick cone, its fire seen through the mouths; the vent on the roof where the malt dries
const furnace=(m,mat='clay',lay='brick',skin='wall-brick')=>{const X=1.4,Y=.72,o={n:12,lay,skin,tint:mat!='clay',top:null},r=z=>z<24?.36-.06*z/24:.3-.15*(z-24)/38
 m.tube(X,Y,.36,0,24,mat,{...o,r2:.3});m.tube(X,Y,.3,24,62,mat,{...o,r2:.15});m.tube(X,Y,.18,61,64.5,'stone',{n:12,lay:'flat',top:'ink',topLight:0});for(const z of [23,43])m.tube(X,Y,r(z)+.012,z,z+1.8,'stone',{n:12,lay:'flat',top:null})
 for(const a of [Math.PI/2,0,Math.PI]){const c=Math.cos(a),s=Math.sin(a),q=(w,z,d)=>[X+c*(r(z)*.968+d)-s*w,Y+s*(r(z)*.968+d)+c*w,z];for(const [w,z0,z1,p,l,d] of [[.1,0,15,'stone',3,.012],[.074,0,12.5,'ink',0,.02],[.055,2,9.5,'ember',2,.028],[.03,2,6.5,'flame',4,.036]])m.face([q(-w,z0,d),q(w,z0,d),q(w,z0+(z1-z0)*.62,d),q(0,z1,d),q(-w,z0+(z1-z0)*.62,d)],p,{two:true,lay:'flat',light:l})}}
const vent=(m,{roof:R,box:b},mat)=>{const x=(b.x0+b.x1)/2,y=R.mid,z=R.top,o={copper:{skin:'roof-copper'}}[mat];m.box(x-.07,y-.07,x+.07,y+.07,z-5,z+4,'wood',{lay:'flat',top:null});m.tube(x,y,.15,z+4,z+9,o?'sea':mat,{r2:.05,n:8,...o});m.tube(x,y,.05,z+9,z+13,o?'sea':mat,{r2:0,n:8,...o})}

// name, group: the menu's. of: the buildings of rules.mjs it can stand for. plot: tiles. up: the room above the
// plot, in pixels, that its picture needs. ringed: a raised floor goes all round a room, so what is too large for it stands
// on the ground. land: where things stand, [x0, y0, x1, y1, height]; wet: water
// a pennant on each turret and a line of flags between them, over the door
const festive=(m,[,l,r],mats=['apple','sea','gold','leaf'])=>{
 for(const [q,c] of [[l,'apple'],[r,'plum']]){const b=q.box,x=(b.x0+b.x1)/2,y=(b.y0+b.y1)/2,z=q.roof.top;m.post(x,y,z-2,z+15,'wood',3,1.5);m.ball(x,y,z+15.6,.0145,'gold');m.face([[x,y,z+14.6],[x,y,z+7],[x+.27,y+.03,z+10.4]],c,{two:true,lay:'flat',light:3})}
 flags(m,[l.box.x1-.04,l.box.y1+.05,l.box.z1-1],[r.box.x0+.04,r.box.y1+.05,r.box.z1-1],7,6,mats)}
export const bases={
 'house-0':{name:'Cottage',group:'Homes',of:['house'],plot:[2,2],up:80,blocks:[block('',[.45,.55,1.55,1.4,0,18],'plank',{rise:17,over:.07,wears:'straw'})],
  start:[D(),W('s',.17,5),W('e',.5,5),{k:'chimney',x:1.3,y:.8}]},
 'house-1':{name:'Townhouse',group:'Homes',of:['house'],plot:[2,2],up:100,blocks:[block('',[.35,.42,1.65,1.4,0,27],'frame',{rise:22,wears:'clay'})],
  start:[D(),W('s',.2,4),W('s',.8,4),...[.2,.5,.8].map(f=>W('s',f,14)),W('e',.3,14),W('e',.7,14),W('n',.3,13),W('n',.7,13),{k:'chimney',x:.65,y:.75}]},
 'house-2':{name:'Merchant’s house',group:'Homes',of:['house'],plot:[2,2],up:115,blocks:[block('',[.33,.37,1.67,1.45,4,38],'lime',{rise:24,wears:'slate'})],trim:(m,B)=>{plinth(m,B[0].box,4,.05);m.box(.86,1.45,1.14,1.62,0,3,'stone',{lay:'flat'})},
  start:[D('s',.5,'archdoor'),...[.18,.82].map(f=>W('s',f,9)),...['s','n'].flatMap(s=>[W(s,.22,22,'shutters'),W(s,.5,23),W(s,.78,22,'shutters')]),W('n',.3,9),W('n',.7,9),W('e',.5,26,'archwindow'),W('w',.5,26,'archwindow'),{k:'chimney',x:.6,y:.7},{k:'chimney',x:1.42,y:.7}]},
 hall:{name:'Hall',group:'Public',of:['hall'],plot:[3,3],up:150,
  blocks:[block('',[.45,.6,2.55,1.6,0,30],'lime',{rise:27,wears:'slate'}),block('p',[1.1,1.4,1.9,1.95,0,33],'frame',{axis:'y',rise:19,wears:'slate'},{open:'n',name:'Porch'}),block('t',[1.28,.88,1.72,1.32,44,72],'lime',null,{name:'Tower',air:true,spire:{rise:20,mat:'slate'}})],
  trim:m=>flagpole(m,1.5,1.1,90,112),
  start:[D('ps',.5,'archdoor'),W('ps',.5,21,'round'),...[.09,.24,.76,.91].map(f=>W('s',f,9,'archwindow')),...[.1,.3,.5,.7,.9].map(f=>W('n',f,9,'archwindow')),W('e',.3,9,'archwindow'),W('e',.7,9,'archwindow'),W('w',.3,9,'archwindow'),W('w',.7,9,'archwindow'),W('ts',.5,58,'clock'),W('te',.5,58,'clock')]},
 'hall-nordic':{name:'Viking hall',group:'Public',of:['hall'],plot:[3,3],up:130,
  blocks:[block('',[.4,.65,2.6,1.85,0,17],'log',{rise:30,over:.1,wears:'turf'}),block('p',[1.2,1.75,1.8,2.2,0,18],'plank',{axis:'y',rise:13,over:.07,wears:'turf'},{open:'n',name:'Porch'}),block('u',[.98,1.02,2.02,1.48,35,47],'plank',{rise:13,over:.09,wears:'shingle'},{name:'Raised ridge',air:true})],
  trim:(m,[{box:b,roof:R}])=>{plinth(m,b,3,.02);flagpole(m,1.5,1.25,58,94)
   for(const x of [.52,.86,1.98,2.14,2.48])m.bar([x,b.y1+.17,0],[x,b.y1+.03,14],'wood',2,2.4);for(const x of [.52,1.01,1.5,1.99,2.48])m.bar([x,b.y0-.17,0],[x,b.y0-.03,14],'wood',1,2.4)
   for(const s of [-1,1]){const x=s>0?b.x1+R.over:b.x0-R.over,p=(d,z)=>[x+s*d,R.mid,R.top+z];for(const [q,r,w] of [[p(-.1,0),p(.06,3),3.4],[p(.05,2.4),p(.1,9),3],[p(.095,8),p(.2,8.4),3],[p(.1,9),p(.03,12),1.6]])m.bar(q,r,'wood',3,w)}},
  start:[D('ps',.5,'archdoor'),D('e',.5),D('w',.5),...[.1,.27,.73,.9].map(f=>W('s',f,4)),...[.2,.5,.8].map(f=>W('n',f,4)),W('e',.5,24),W('w',.5,24)]},
 'hall-eastern':{name:'Eastern hall',group:'Public',of:['hall'],plot:[3,3],up:140,
  blocks:[block('',[.55,.6,2.45,1.8,4,31],'frame',{rise:15,over:.27,wears:'slate',hip:true}),block('u',[.95,.9,2.05,1.5,37,57],'frame',{rise:13,over:.21,wears:'slate',hip:true},{name:'Upper floor',air:true})],
  trim:(m,[{box:b}])=>{plinth(m,b,4,.12);m.box(1.2,1.92,1.8,2.03,0,2.6,'stone',{lay:'flat'});m.box(1.2,2.03,1.8,2.13,0,1.3,'stone',{lay:'flat'});flagpole(m,1.5,1.2,69,102)},
  start:[D('s',.5,'archdoor'),...[.14,.3,.7,.86].map(f=>W('s',f,12)),...[.14,.38,.62,.86].map(f=>W('n',f,12)),...['e','w'].flatMap(s=>[.25,.75].map(f=>W(s,f,12))),...['us','un'].flatMap(s=>[.2,.5,.8].map(f=>W(s,f,43))),W('ue',.5,43),W('uw',.5,43)]},
 'hall-reed':{name:'Reed hall',group:'Public',of:['hall'],plot:[3,3],up:135,ringed:true,land:[[0,0,3,3,0],[.42,.42,2.58,2.34,6]],
  blocks:[block('',[.5,.5,2.5,2.2,21,24],'plank',{axis:'y',rise:44,over:.16,wears:'straw'},{open:'ew',name:'Great gable',air:true}),block('m',[.72,.55,2.28,1.35,6,24],'plank',null,{name:'Room'})],
  decks:[{id:'d',name:'Raised floor',box:[.42,.42,2.58,2.34,6],wears:'deck',mat:'wood',lay:'deck'}],
  trim:(m,[{box:b,roof:R}])=>{m.box(.42,.42,2.58,2.34,3.4,5.9,'wood',{lay:'flat',top:null});for(const x of [.5,1.08,1.92,2.5])for(const y of x%.5?[2.26]:[.5,1.4,2.26])m.post(x,y,0,3.4,'wood',1,3)
   m.box(1.18,2.34,1.82,2.45,0,4,'wood',{lay:'flat'});m.box(1.18,2.45,1.82,2.56,0,2,'wood',{lay:'flat'})
   for(const x of [b.x0+.05,b.x1-.05]){m.box(x-.035,b.y0,x+.035,b.y1,21,24,'wood',{lay:'flat'});for(const y of [.55,1.38,2.14])m.post(x,y,6,22,'wood',2,3)}
   for(const x of [1.08,1.92]){m.post(x,2.14,6,22,'wood',2,4);m.box(x-.06,2.08,x+.06,2.2,10,12,'sea',{lay:'flat'});m.box(x-.06,2.08,x+.06,2.2,16,18,'gold',{lay:'flat'})}
   const y=b.y1+R.over;m.bar([1.5,y-.1,R.top],[1.5,y+.12,R.top+5],'wood',3,3);m.bar([1.5,y+.11,R.top+4],[1.5,y+.15,R.top+10],'wood',4,1.8);flagpole(m,1.5,1.35,66,100)},
  start:[D('ms',.5),W('ms',.2,11),W('ms',.8,11),W('mn',.3,11),W('mn',.7,11),W('me',.5,11),W('mw',.5,11),W('s',.5,38,'round'),W('n',.5,38,'round')]},
 fishery:{name:'Fishing hut',group:'Harbor',of:['fishery','pearler'],plot:[2,1],up:70,wet:[[1,.6,2,1]],land:[[0,0,1,1,0],[.86,.06,1.94,.58,6]],
  blocks:[block('',[.12,.12,.74,.7,0,15],'plank',{axis:'y',rise:14,over:.07,wears:'straw'})],decks:[{id:'d',name:'Pier',box:[.86,.06,1.94,.58,6],wears:'deck',mat:'wood',lay:'deck'}],
  trim:m=>{for(const x of [.92,1.25,1.58,1.9])for(const y of [.1,.54])m.post(x,y,-5,x>1.8?13:5,'wood',1,2);m.box(.86,.06,1.94,.58,4,5.9,'wood',{lay:'flat',top:null})},
  start:[D('e',.5),W('s',.5,5)]},
 boathouse:{name:'Boathouse',group:'Harbor',of:['shipyard'],plot:[3,2],up:95,
  blocks:[block('',[.25,.2,1.5,1.15,0,22],'board',{rise:19,wears:'shingle'})],
  trim:m=>{for(const y of [1.3,1.72])m.box(1.05,y,2.9,y+.07,0,3,'wood',{lay:'flat'});for(let k=0;k<7;k++)m.box(1.15+k*.26,1.3,1.21+k*.26,1.79,0,2,'wood',{lay:'flat'})},
  start:[D('s',.4,'gate'),D('e',.5,'gate'),W('n',.3,8),W('n',.7,8),W('w',.5,8),{k:'planks',x:1.95,y:.5},{k:'crane',x:2.4,y:.75}]},
 watermill:{name:'Watermill',group:'Workshops',of:['mill'],plot:[2,2],up:110,blocks:[block('',[.3,.3,1.4,1.2,0,32],'stone',{rise:22,wears:'shingle'})],
  start:[{k:'waterwheel',x:.85,y:1.45},D('e',.5,'gate'),W('s',.2,18),W('s',.8,18),W('n',.3,18),W('n',.7,18),W('e',.5,34,'hoist'),W('w',.5,20),{k:'millstone',x:1.7,y:1.5,t:1},{k:'sacks',x:1.75,y:.5}]},
 workshop:{name:'Workshop',group:'Workshops',of:['bakery','weaver','knitter','dairy','cabinet','toolsmith','refinery','smelter','artisan','cartwright'],plot:[2,2],up:95,
  blocks:[block('',[.3,.3,1.35,1.2,0,20],'frame',{rise:20,wears:'clay'}),block('a',[1.35,.45,1.82,1.05,0,13],'board',{axis:'x',rise:12,over:.06,wears:'clay'},{open:'w',name:'Side room'})],
  start:[D('s',.3),W('s',.72,7),W('n',.3,7),W('n',.7,7),W('w',.5,7),D('as',.5),{k:'chimney',x:.6,y:.6}]},
 barn:{name:'Barn',group:'Farms',of:['grainfarm','cottonfarm','canefarm','sheepfarm','goatfarm','pigfarm','ranch','orchard'],plot:[2,2],up:95,blocks:[block('',[.35,.25,1.45,1.3,0,20],'plank',{axis:'y',rise:21,wears:'straw'})],
  start:[D('s',.5,'gate'),W('s',.5,25,'hoist'),W('e',.3,8),W('e',.7,8),W('w',.3,8),W('w',.7,8),{k:'haystack',x:1.72,y:1.65}]},
 warehouse:{name:'Warehouse',group:'Harbor',of:['warehouse','outpost'],plot:[2,2],up:110,blocks:[block('',[.28,.3,1.72,1.5,0,25],'board',{axis:'y',rise:23,wears:'clay'})],trim:m=>flagpole(m,1,.9,47,68),
  start:[D('s',.5,'gate'),W('s',.5,31,'hoist'),D('e',.5,'gate'),W('w',.3,12),W('w',.7,12)]},
 tavern:{name:'Tavern',group:'Public',of:['tavern'],plot:[2,2],up:110,blocks:[block('',[.35,.3,1.65,1.3,0,16],'stone',null),block('u',[.29,.24,1.71,1.36,16,32],'frame',{rise:21,wears:'clay'},{air:true,name:'Upper floor'})],
  start:[D('s',.35),W('s',.7,6),W('s',.12,6),W('s',.88,2,'lantern'),...['us','un'].flatMap(s=>[.2,.5,.8].map(f=>W(s,f,19))),W('ue',.3,20),W('ue',.7,20),W('uw',.5,20),W('e',.5,4,'sign'),{k:'chimney',x:1.4,y:.6},{k:'table',x:1.5,y:1.7}]},
 chapel:{name:'Chapel',group:'Public',of:['chapel'],plot:[2,2],up:140,blocks:[block('',[.7,.25,1.7,1.5,0,24],'lime',{axis:'y',rise:26,wears:'slate'}),block('t',[.3,.95,.7,1.4,0,54],'ashlar',null,{name:'Tower',spire:{rise:32,mat:'slate'}})],
  start:[D('s',.5,'archdoor'),W('s',.5,27,'round'),...[.2,.5,.8].flatMap(f=>[W('e',f,6,'archwindow')]),W('w',.3,6,'archwindow'),W('ts',.5,38,'archwindow'),W('tw',.5,38,'archwindow'),W('tn',.5,38,'archwindow')]},
 lodge:{name:'Logger’s lodge',group:'Farms',of:['logger'],plot:[1,1],up:70,blocks:[block('',[.1,.08,.8,.56,0,13],'log',{rise:12,over:.06,wears:'shingle'})],
  start:[D('s',.4),W('s',.8,5),{k:'stump',x:.8,y:.82},{k:'planks',x:.32,y:.86}]},
 windmill:{name:'Windmill',group:'Workshops',of:['mill'],plot:[2,2],up:130,blocks:[block('',[.56,.5,1.44,1.38,0,52],'stone',{axis:'y',rise:17,over:.06,wears:'shingle'})],trim:(m,_,o)=>{m.bar([1,1.3,53],[1,1.6,53],'wood',1,3);if(o.sails!==false)sails(m,1,1.6,53,.76)},
  start:[D('s',.5),W('s',.5,22),W('n',.5,14),W('n',.5,34),W('e',.5,14),W('e',.5,34),W('w',.5,14),W('w',.5,34),{k:'sacks',x:1.72,y:1.66},{k:'millstone',x:.3,y:1.6,t:1}]},
 market:{name:'Market hall',group:'Public',of:['market'],plot:[3,2],up:80,blocks:[block('',[.45,.35,2.55,1.5,21,25],'board',{rise:21,over:.1,wears:'slate'},{air:true,open:'sn'})],
  trim:(m,[{box:b}])=>{for(const y of [b.y0+.06,b.y1-.06]){m.box(b.x0,y-.05,b.x1,y+.05,21,25,'wood',{lay:'board'});for(const x of [.51,1.17,1.83,2.49]){m.box(x-.07,y-.07,x+.07,y+.07,0,5,'stone',{lay:'block'});m.post(x,y,5,22,'wood',2,3)}}},
  start:[{k:'stall',x:.75,y:1.76},{k:'stall',x:2.25,y:1.76,mat:'sea'},{k:'stall',x:1.05,y:.95,mat:'gold'},{k:'table',x:1.95,y:.95},{k:'cupola',x:1.5,y:.92},{k:'barrel',x:.25,y:1.72},{k:'crate',x:2.75,y:1.5}]},
 mine:{name:'Mine',group:'Workshops',of:['mine'],plot:[1,1],up:70,blocks:[block('',[.3,.45,.7,.76,0,13],'log',{axis:'y',rise:9,over:.05,wears:'shingle'},{name:'Way in'}),hill([.12,.08,.88,.45,0,30])],
  trim:m=>crag(m,'slate',[.02,0,.98,.78],60,7),start:[D('s',.5,'archdoor',{mat:'wood'}),{k:'orecart',x:.87,y:.74,t:2},{k:'coal',x:.18,y:.86}]},
 quarry:{name:'Quarry',group:'Workshops',of:['quarry'],plot:[1,1],up:70,blocks:[block('',[.56,.52,.95,.8,0,11],'plank',{rise:7,over:.05,wears:'shingle'},{name:'Shelter'}),block('u',[.08,.42,.52,.6,0,15],'ashlar',null,{name:'Cut stone'}),hill([.1,.06,.9,.42,0,30])],
  decks:[{id:'ud',name:'Top of the cut stone',box:[.08,.42,.52,.6,15],wears:'gravel',mat:'stone',lay:'crag'}],
  trim:m=>crag(m,'stone',[.02,0,.98,.66],60,7,{skin:'ground-gravel',tint:true}),start:[D('s',.5),W('us',.25,0,'ladder'),{k:'crane',x:.3,y:.83}]},

 // --- buildings with a shape of their own for each people ---
 outpost:{name:'Outpost',group:'Harbor',of:['outpost'],plot:[2,2],up:115,
  blocks:[block('',[.22,.75,1.2,1.5,0,16],'frame',{rise:16,wears:'shingle'}),block('t',[1.2,.42,1.74,.96,0,36],'stone',null,{name:'Tower'}),block('k',[1.11,.33,1.83,1.05,36,49],'board',{rise:17,over:.09,wears:'shingle',hip:true},{air:true,name:'Lookout'})],
  trim:m=>flagpole(m,1.47,.69,66,86),
  start:[D('s',.35),W('s',.75,6),W('n',.3,6),W('w',.5,6),D('ts',.5),W('te',.5,18),...['s','n','e','w'].map(s=>W('k'+s,.5,39))]},
 glassworks:{name:'Glassworks',group:'Workshops',of:['glassworks'],plot:[2,2],up:115,smoke:{x:1.4,y:.72,z:77},
  blocks:[block('',[.2,.36,1.04,1.24,0,18],'brick',{rise:17,wears:'clay'}),block('c',[1.04,.36,1.76,1.08,0,40],'brick',null,{open:'snew',name:'Furnace'})],trim:m=>furnace(m),
  start:[D('s',.35),W('s',.78,6),W('n',.3,6),W('n',.7,6),W('w',.3,6),W('w',.7,6)]},
 distillery:{name:'Distillery',group:'Workshops',of:['distillery'],plot:[2,2],up:110,
  blocks:[block('',[.24,.32,1.26,1.22,0,20],'stone',{rise:18,wears:'slate'}),block('k',[1.26,.42,1.84,1,0,30],'stone',{rise:19,over:.08,wears:'copper',hip:true},{name:'Malt kiln'})],
  trim:(m,Q)=>vent(m,Q[1],'copper'),
  start:[D('s',.3,'gate'),W('s',.75,7),W('n',.3,7),W('n',.7,7),W('w',.5,7),D('ks',.5),W('ks',.5,20),W('ke',.5,12),W('kn',.5,12),{k:'chimney',x:.55,y:.6}]},
 counting:{name:'Counting house',group:'Public',of:['bookkeeper'],plot:[2,2],up:105,
  blocks:[block('',[.32,.3,1.2,1.24,0,24],'frame',{axis:'y',rise:20,wears:'clay'}),block('a',[1.2,.42,1.76,1.06,0,15],'board',{axis:'x',rise:12,over:.07,wears:'clay'},{open:'w',name:'Store room'})],
  trim:(m,Q)=>plinth(m,Q[0].box,2.6),
  start:[D('s',.27),W('s',.7,5),W('s',.5,15,'abacus'),W('w',.3,8),W('w',.7,8),W('n',.3,8),W('n',.7,8),D('as',.5),W('ae',.5,6)]},
 taxhouse:{name:'Tax house',group:'Public',of:['taxkeeper'],plot:[2,2],up:115,
  blocks:[block('',[.28,.34,1.72,1.24,0,26],'brick',{rise:16,over:.1,wears:'slate',hip:true}),block('p',[.7,1,1.3,1.46,0,31],'ashlar',{axis:'y',rise:15,over:.07,wears:'slate'},{open:'n',name:'Front'})],
  trim:(m,[{box:b},{box:p}])=>{plinth(m,b,3.4);plinth(m,p,3.4,.035);m.box(b.x0-.025,b.y0-.025,b.x1+.025,b.y1+.025,23.4,25.6,'stone',{lay:'flat',top:null})},
  start:[D('ps',.5,'archdoor'),W('ps',.5,22,'coin'),W('s',.14,6,'barred'),W('s',.86,6,'barred'),...[.2,.5,.8].map(f=>W('n',f,6,'barred')),W('e',.5,6,'barred'),W('w',.5,6,'barred'),{k:'cupola',x:1,y:.79}]},
 gamehall:{name:'Game hall',group:'Public',of:['gamehall'],plot:[2,2],up:115,
  blocks:[block('',[.42,.24,1.58,1.12,0,23],'lime',{axis:'y',rise:26,wears:'clay'}),...[['t','Left turret',.18],['u','Right turret',1.5]].map(([k,name,x])=>block(k,[x,.88,x+.32,1.2,0,30],'stripe',{rise:18,over:.08,wears:'clay',hip:true},{name}))],
  trim:(m,Q)=>festive(m,Q),
  start:[D('s',.5,'gate'),W('s',.5,29,'round'),W('ts',.5,17),W('us',.5,17),W('tw',.5,17),W('ue',.5,17),W('n',.25,8),W('n',.75,8),W('n',.5,26,'round'),W('e',.35,8),W('w',.35,8)]},
 'outpost-nordic':{name:'Viking outpost',group:'Harbor',of:['outpost'],plot:[2,2],up:115,
  blocks:[block('',[.2,.72,1.12,1.5,0,13],'log',{axis:'y',rise:22,over:.1,wears:'turf'}),block('t',[1.25,.42,1.75,.92,0,26],'log',null,{name:'Tower'}),block('k',[1.22,.39,1.78,.95,46,48],'plank',{axis:'y',rise:15,over:.1,wears:'shingle'},{air:true,name:'Lookout roof'})],
  decks:[{id:'d',name:'Lookout',box:[1.18,.35,1.82,.99,27],wears:'deck',mat:'wood',lay:'deck'}],
  trim:(m,[a,,k])=>{m.box(1.18,.35,1.82,.99,25.4,26.9,'wood',{lay:'flat',top:null});stilts(m,[1.24,1.76],[.41,.93],27,47,2.4);for(const z of [30,34])rail(m,[[1.2,.37],[1.8,.37],[1.8,.97],[1.2,.97],[1.2,.37]],z,0);dragons(m,k,.9);dragons(m,a,.8)},
  start:[D('s',.5),W('s',.17,3),W('n',.5,3),D('ts',.5),W('te',.5,12)]},
 'outpost-eastern':{name:'Eastern outpost',group:'Harbor',of:['outpost'],plot:[2,2],up:115,
  blocks:[block('',[.66,.42,1.5,1.2,0,21],'ashlar',null,{name:'Base'}),block('u',[.6,.36,1.56,1.26,21,38],'lime',{rise:9,over:.17,wears:'slate',hip:true},{air:true,name:'Watch room'}),block('k',[.84,.6,1.32,1.02,44,56],'lime',{rise:14,over:.17,wears:'slate',hip:true},{air:true,name:'Lookout'})],
  trim:(m,[{box:b},,k])=>{plinth(m,b,5,.06);m.box(.08,1.1,.66,1.2,0,13,'lime',{lay:'flat'});m.box(.04,1.05,.66,1.25,13,15.5,'slate',{lay:'flat'});curls(m,k)},
  start:[D('s',.5,'gate'),...[.2,.5,.8].map(f=>W('us',f,26)),W('un',.3,26),W('un',.7,26),W('ue',.5,26),W('uw',.5,26),...['s','n','e','w'].map(s=>W('k'+s,.5,46))]},
 'outpost-reed':{name:'Reed outpost',group:'Harbor',of:['outpost'],plot:[2,2],up:115,
  blocks:[block('',[.2,.72,1.02,1.48,0,13],'plank',{axis:'y',rise:26,over:.12,wears:'straw'}),block('k',[1.18,.36,1.78,.96,47,49],'plank',{rise:22,over:.12,wears:'straw',hip:true},{air:true,name:'Lookout roof'})],
  decks:[{id:'d',name:'Lookout',box:[1.14,.32,1.82,1,29],wears:'deck',mat:'wood',lay:'deck'}],
  trim:(m,[a])=>{m.box(1.14,.32,1.82,1,27.4,28.9,'wood',{lay:'flat',top:null});stilts(m,[1.22,1.74],[.4,.92],0,48,3);for(const [a,b] of [[[1.22,.92,3],[1.74,.92,26]],[[1.74,.92,3],[1.74,.4,26]],[[1.22,.4,3],[1.22,.92,26]]])m.bar(a,b,'wood',1,1.6);rail(m,[[1.16,.34],[1.8,.34],[1.8,.98],[1.16,.98],[1.16,.34]],29);for(const x of [1.4,1.56])m.bar([x,1.22,0],[x,1.02,30],'wood',3,1.6);for(let k=1;k<6;k++)m.bar([1.4,1.22-k*.034,k*5],[1.56,1.22-k*.034,k*5],'wood',3,1.4);poles(m,a)},
  start:[D('s',.5),W('s',.18,3),W('n',.5,3)]},

 'warehouse-nordic':{name:'Viking storehouse',group:'Harbor',of:['warehouse','outpost'],plot:[2,2],up:115,
  blocks:[block('',[.5,.46,1.5,1.3,6,22],'log',null,{name:'Lower floor'}),block('u',[.32,.28,1.68,1.48,22,37],'plank',{axis:'y',rise:27,over:.11,wears:'turf'},{air:true,name:'Upper floor'})],
  trim:(m,[{box:b},u])=>{for(const x of [.58,1.42])for(const y of [.54,.88,1.22]){m.post(x,y,0,4.4,'wood',1,4);m.box(x-.08,y-.08,x+.08,y+.08,4.4,6,'stone',{lay:'flat'})}treads(m,1,1.36,.17,6,2,'stone');for(const x of [.38,1.62])m.bar([x>1?1.46:.54,1.3,9],[x,1.46,22],'wood',2,2.6);dragons(m,u,1.1)},
  start:[D('s',.5,'gate'),W('us',.5,46,'hoist'),W('us',.22,26),W('us',.78,26),W('un',.3,26),W('un',.7,26),W('ue',.5,26),W('uw',.5,26),W('e',.5,11),W('w',.5,11)]},
 'warehouse-eastern':{name:'Eastern storehouses',group:'Harbor',of:['warehouse','outpost'],plot:[2,2],up:100,
  blocks:[block('',[.24,.3,.92,1.3,3,29],'lime',{axis:'y',rise:15,over:.1,wears:'slate'},{name:'First store'}),block('b',[1.08,.42,1.76,1.42,3,29],'lime',{axis:'y',rise:15,over:.1,wears:'slate'},{name:'Second store'})],
  trim:(m,Q)=>{for(const q of Q){const b=q.box;plinth(m,b,3,.04);m.box(b.x0-.012,b.y0-.012,b.x1+.012,b.y1+.012,3,11,'slate',{lay:'tile',top:null});m.box(b.x0-.02,b.y0-.02,b.x1+.02,b.y1+.02,11,12.4,'lime',{lay:'flat'});curls(m,q);treads(m,(b.x0+b.x1)/2,b.y1+.04,.13,3,1,'stone')}},
  start:[D('s',.5,'archdoor'),D('bs',.5,'archdoor'),W('s',.5,28),W('bs',.5,28),W('n',.5,28),W('bn',.5,28),W('be',.3,16),W('be',.7,16),W('w',.3,16),W('w',.7,16)]},
 'warehouse-reed':{name:'Reed storehouse',group:'Harbor',of:['warehouse','outpost'],plot:[2,2],up:115,
  blocks:[block('',[.46,.36,1.54,1.32,17,31],'plank',{axis:'y',rise:38,over:.17,wears:'straw'},{air:true,name:'Store'})],
  trim:(m,[q])=>{m.box(.4,.3,1.6,1.46,15,16.9,'wood',{lay:'flat'});stilts(m,[.54,1,1.46],[.46,1.3],0,15,3.4,true);for(const x of [.87,1.13])m.bar([x,1.76,0],[x,1.46,17],'wood',3,1.8);for(let k=1;k<5;k++)m.bar([.87,1.76-k*.07,k*3.9],[1.13,1.76-k*.07,k*3.9],'wood',3,1.5);poles(m,q)},
  start:[D('s',.5),W('s',.17,21),W('s',.83,21),W('n',.3,21),W('n',.7,21),W('s',.5,46,'round'),W('n',.5,46,'round'),W('e',.5,20),W('w',.5,20)]},

 'tavern-nordic':{name:'Mead hall',group:'Public',of:['tavern'],plot:[2,2],up:110,
  blocks:[block('',[.42,.22,1.58,1.34,0,13],'log',{axis:'y',rise:35,over:.12,wears:'turf'}),block('u',[.83,.55,1.17,.98,42,51],'plank',{axis:'y',rise:9,over:.07,wears:'shingle'},{air:true,name:'Smoke vent'})],
  trim:(m,[q])=>{const b=q.box;for(const x of [b.x0-.14,b.x1+.14])for(const y of [.36,.78,1.2])m.bar([x,y,0],[x<1?b.x0:b.x1,y,12],'wood',2,2.6);dragons(m,q,1.3)},
  start:[D('s',.5,'archdoor'),W('s',.2,4),W('s',.8,4),W('n',.3,4),W('n',.7,4),W('n',.5,24),W('e',.3,3),W('e',.7,3),W('w',.3,3),W('w',.7,3),{k:'table',x:.35,y:1.72}]},
 'tavern-eastern':{name:'Tea house',group:'Public',of:['tavern'],plot:[2,2],up:100,ringed:true,land:[[0,0,2,2,0],[.2,.2,1.8,1.48,5]],
  blocks:[block('',[.36,.34,1.24,1.14,5,25],'screen',{rise:22,over:.13,wears:'straw',hip:true}),block('a',[1.24,.5,1.66,1.02,5,20],'screen',{axis:'x',rise:11,over:.08,wears:'slate'},{open:'w',name:'Side room'})],
  decks:[{id:'d',name:'Veranda',box:[.2,.2,1.8,1.48,5],wears:'deck',mat:'wood',lay:'deck'}],
  trim:(m,[q])=>{m.box(.2,.2,1.8,1.48,3,4.9,'wood',{lay:'flat',top:null});for(const x of [.26,.74,1.26,1.74])m.post(x,1.42,0,3,'stone',2,3);for(const x of [.26,1.32])m.post(x,1.24,5,24,'wood',2,2);treads(m,.8,1.48,.16,5,2,'stone');curls(m,q,'wood')},
  start:[D('s',.5),W('s',.18,9),W('s',.82,9),W('n',.3,9),W('n',.7,9),W('w',.5,9),W('as',.5,8,'round'),W('ae',.5,8)]},
 'tavern-reed':{name:'Reed feast house',group:'Public',of:['tavern'],plot:[2,2],up:105,ringed:true,land:[[0,0,2,2,0],[.2,.2,1.8,1.5,5]],
  blocks:[block('',[.3,.3,1.7,1.4,27,29],'plank',{rise:32,over:.09,wears:'straw',hip:true},{open:'snew',air:true,name:'Great roof'}),block('m',[.42,.36,1.58,.8,5,27],'plank',null,{name:'Kitchen'})],
  decks:[{id:'d',name:'Floor',box:[.2,.2,1.8,1.5,5],wears:'deck',mat:'wood',lay:'deck'}],
  trim:(m,[q])=>{m.box(.2,.2,1.8,1.5,3,4.9,'wood',{lay:'flat',top:null});stilts(m,[.26,1,1.74],[.26,1.44],0,3,3);for(const x of [.34,.78,1.22,1.66]){m.post(x,1.35,5,28,'wood',2,3);m.box(x-.05,1.3,x+.05,1.4,11,13,'sea',{lay:'flat'})}for(const x of [.34,1.66])m.post(x,.9,5,28,'wood',2,3);m.box(.3,1.33,1.7,1.4,26,28.4,'wood',{lay:'flat'});treads(m,1,1.5,.18,5,2);poles(m,q)},
  start:[D('ms',.22),W('ms',.6,12),W('ms',.85,12),W('mn',.3,12),W('mn',.7,12),{k:'table',x:.65,y:1.12},{k:'table',x:1.35,y:1.12}]},

 'chapel-nordic':{name:'Stave church',group:'Public',of:['chapel'],plot:[2,2],up:140,
  blocks:[block('',[.36,.4,1.64,1.42,2,15],'plank',{rise:21,over:.1,wears:'shingle',hip:true}),block('u',[.68,.58,1.32,1.24,23,39],'plank',{axis:'y',rise:20,over:.1,wears:'shingle'},{air:true,name:'Middle'}),block('t',[.86,.77,1.14,1.05,52,64],'plank',null,{air:true,name:'Turret',spire:{rise:27,mat:'wood'}}),block('p',[.8,1.36,1.2,1.7,2,15],'plank',{axis:'y',rise:13,over:.07,wears:'shingle'},{open:'n',name:'Porch'})],
  trim:(m,[q,u,,p])=>{plinth(m,q.box,2,.04);dragons(m,u,1);dragons(m,p,.7)},
  start:[D('ps',.5,'archdoor'),W('s',.13,5),W('s',.87,5),W('n',.3,5),W('n',.7,5),W('e',.5,5),W('w',.5,5),W('us',.5,42,'round'),W('un',.5,42,'round'),...['e','w'].map(s=>W('u'+s,.5,30))]},
 'chapel-eastern':{name:'Pagoda',group:'Public',of:['chapel'],plot:[2,2],up:155,
  blocks:[[.48,.38,1.52,1.42,4,25,9,.17],[.62,.52,1.38,1.28,31,48,8,.18],[.74,.64,1.26,1.16,53,69,14,.18]].map(([a,b,c,d,e,f,rise,over],k)=>block(['','u','k'][k],[a,b,c,d,e,f],'frame',{rise,over,wears:'slate',hip:true},k?{air:true,name:['','Second floor','Third floor'][k]}:{})),
  trim:(m,[q])=>{plinth(m,q.box,4,.14);treads(m,1,1.54,.17,4,2,'stone');m.post(1,.9,82,104,'gold',3,2);for(const z of [86,90,94,98])m.tube(1,.9,.075-(z-86)*.0025,z,z+1.6,'gold',{n:7})},
  start:[D('s',.5,'archdoor'),W('s',.17,10),W('s',.83,10),W('n',.3,10),W('n',.7,10),W('e',.5,10),W('w',.5,10),...['s','n','e','w'].flatMap(s=>[W('u'+s,.5,36,'round'),W('k'+s,.5,58,'round')])]},
 'chapel-reed':{name:'Spirit house',group:'Public',of:['chapel'],plot:[2,2],up:140,
  blocks:[block('',[.55,.42,1.45,1.24,7,28],'plank',{rise:60,over:.07,wears:'straw',hip:true})],
  trim:(m,[q])=>{plinth(m,q.box,3.5,.2);plinth(m,q.box,7,.1);treads(m,1,1.34,.16,7,3,'stone',.09);const T=q.roof.top;m.bar([.72,.83,T+1.5],[1.28,.83,T+1.5],'wood',4,3.4);for(const x of [.72,1.28])m.ball(x,.83,T+1.5,.045,'lime');for(const x of [.62,1.38]){m.post(x,1.29,7,28,'wood',2,3);m.box(x-.05,1.24,x+.05,1.34,15,17,'clay',{lay:'flat'})}},
  start:[D('s',.5,'archdoor'),W('n',.3,11),W('n',.7,11),W('e',.5,11),W('w',.5,11)]},
}
// a building in its people's shape on the same walls: what stands on it and about it stays where it is. patch: for
// each block what differs in it (z0, z1, wall, roof…); o: for the whole building, add: further blocks
const kin=(id,people,name,patch,{add=[],trim,...o}={})=>{
 const B=bases[id];bases[id+'-'+people]={...B,name,start:structuredClone(B.start),...o,trim:trim||B.trim,
  blocks:[...B.blocks.map(q=>{const {z0=q.box.z0,z1=q.box.z1,roof,...p}=patch[q.id]||{};return {...q,...p,box:{...q.box,z0,z1},roof:roof||q.roof?{axis:'x',over:.09,...q.roof,...roof}:null}}),...add]}
}
const plus=(id,fn)=>(m,Q,o)=>{bases[id].trim?.(m,Q,o);fn(m,Q)}
for(const [id,name,n,e,w] of [['house-0','cottage',[16,24,.08],[19,14,.13],[15,30,.07]],['house-1','townhouse',[26,29,.09],[29,16,.14],[25,36,.08]],['house-2','merchant’s house',[37,33,.09],[39,18,.16],[37,38,.08]]]){
 kin(id,'nordic','Viking '+name,{'':{z1:n[0],roof:{rise:n[1],over:n[2]}}})
 kin(id,'eastern','Eastern '+name,{'':{z1:e[0],roof:{rise:e[1],over:e[2],hip:true,wears:'slate'}}},id=='house-0'?{trim:plus(id,(m,Q)=>curls(m,Q[0]))}:{})
 kin(id,'reed','Reed '+name,{'':{z1:w[0],roof:{rise:w[1],over:w[2],wears:'straw'}}},{trim:plus(id,(m,Q)=>poles(m,Q[0],true))})
}
kin('workshop','nordic','Viking workshop',{'':{z1:18,wall:'log',roof:{rise:29,over:.09,wears:'turf'}},a:{wall:'plank',roof:{rise:16,wears:'turf'}}},{trim:(m,Q)=>dragons(m,Q[0],.9)})
kin('workshop','eastern','Eastern workshop',{'':{z1:21,roof:{rise:15,over:.13,wears:'slate',hip:true}},a:{roof:{axis:'y',rise:9,over:.1,wears:'slate',hip:true}}},{trim:(m,Q)=>curls(m,Q[0])})
kin('workshop','reed','Reed workshop',{'':{z1:18,wall:'plank',roof:{rise:35,over:.08,wears:'straw'}},a:{wall:'plank',roof:{rise:20,wears:'straw'}}},{trim:(m,Q)=>poles(m,Q[0])})
for(const [p,name,q,mat,lay,skin] of [['nordic','Viking',{z1:17,wall:'log',roof:{rise:27,over:.09,wears:'turf'}},'stone','block','wall-stone'],['eastern','Eastern',{z1:19,wall:'lime',roof:{rise:14,over:.12,wears:'slate',hip:true}},'lime','flat','wall-limewash'],['reed','Reed',{z1:17,wall:'plank',roof:{rise:34,over:.08,wears:'straw'}},'clay','brick','wall-brick']])
 kin('glassworks',p,name+' glassworks',{'':q},{trim:(m,Q)=>{furnace(m,mat,lay,skin);({nordic:dragons,eastern:curls,reed:poles})[p](m,Q[0],{nordic:.8}[p])}})
kin('distillery','nordic','Viking distillery',{'':{z1:18,wall:'log',roof:{rise:28,over:.09,wears:'turf'}},k:{wall:'log',roof:{wears:'shingle'}}},{trim:(m,Q)=>{dragons(m,Q[0],.9);vent(m,Q[1],'wood')}})
kin('distillery','eastern','Eastern distillery',{'':{z1:20,wall:'frame',roof:{rise:14,over:.12,wears:'slate',hip:true}},k:{wall:'frame',roof:{rise:13,over:.13,wears:'slate'}}},{trim:(m,Q)=>{curls(m,Q[0]);vent(m,Q[1],'slate')}})
kin('distillery','reed','Reed distillery',{'':{z1:18,wall:'plank',roof:{rise:34,over:.08,wears:'straw'}},k:{wall:'plank',roof:{rise:27,wears:'straw'}}},{trim:(m,Q)=>{poles(m,Q[0]);vent(m,Q[1],'wood')}})
kin('counting','nordic','Viking counting house',{'':{z1:21,wall:'log',roof:{rise:28,over:.09,wears:'turf'}},a:{wall:'plank',roof:{rise:17,wears:'turf'}}},{trim:(m,Q)=>{plinth(m,Q[0].box,2.6);dragons(m,Q[0],.9)}})
kin('counting','eastern','Eastern counting house',{'':{z1:25,wall:'lime',roof:{rise:17,over:.13,wears:'slate'}},a:{z1:14,wall:'frame',roof:{rise:9,over:.1,wears:'slate'}}},{trim:(m,Q)=>{plinth(m,Q[0].box,4);curls(m,Q[0])}})
kin('counting','reed','Reed counting house',{'':{z1:21,wall:'plank',roof:{rise:35,over:.08,wears:'straw'}},a:{wall:'plank',roof:{rise:21,wears:'straw'}}},{trim:(m,Q)=>poles(m,Q[0])})
kin('taxhouse','nordic','Viking tax house',{'':{z1:22,wall:'stone',roof:{rise:30,over:.1,wears:'shingle',hip:false}},p:{z1:28,wall:'log',roof:{rise:22,over:.08,wears:'shingle'}}},{trim:(m,Q)=>{plinth(m,Q[0].box,3);dragons(m,Q[0]);dragons(m,Q[1],.8)}})
kin('taxhouse','eastern','Eastern tax house',{'':{z1:24,wall:'lime',roof:{rise:15,over:.14,wears:'slate',hip:true}},p:{z1:31,wall:'frame',roof:{rise:13,over:.12,wears:'slate'}}},{trim:(m,Q)=>{plinth(m,Q[0].box,5,.05);plinth(m,Q[1].box,5,.05);curls(m,Q[1])}})
kin('taxhouse','reed','Reed tax house',{'':{z1:21,wall:'plank',roof:{rise:34,over:.1,wears:'straw',hip:true}},p:{z1:27,wall:'board',roof:{rise:28,over:.08,wears:'straw'}}},{trim:(m,Q)=>{plinth(m,Q[0].box,3,.04);poles(m,Q[1])}})
{const both=(q,o)=>({'':q,t:o,u:o})
kin('gamehall','nordic','Viking game hall',both({z1:19,wall:'log',roof:{rise:37,over:.09,wears:'turf'}},{z1:28,wall:'plank',roof:{rise:23,wears:'shingle'}}),{up:120,trim:(m,Q)=>{dragons(m,Q[0]);festive(m,Q)}})
kin('gamehall','eastern','Eastern game hall',both({z1:24,wall:'lime',roof:{rise:19,over:.13,wears:'slate'}},{z1:31,wall:'frame',roof:{rise:13,over:.12,wears:'slate'}}),{trim:(m,Q)=>{curls(m,Q[0]);festive(m,Q)}})
kin('gamehall','reed','Reed game hall',both({z1:19,wall:'plank',roof:{rise:41,over:.09,wears:'straw'}},{z1:26,wall:'plank',roof:{rise:28,over:.08,wears:'straw'}}),{up:125,trim:(m,Q)=>{poles(m,Q[0]);festive(m,Q)}})}
kin('barn','nordic','Viking barn',{'':{z1:17,wall:'log',roof:{rise:33,over:.1,wears:'turf'}}},{trim:(m,Q)=>dragons(m,Q[0],1.1)})
kin('barn','eastern','Eastern barn',{'':{z1:20,wall:'lime',roof:{rise:24,over:.12,wears:'straw'}}},{trim:(m,Q)=>curls(m,Q[1]),add:[block('u',[.74,.5,1.06,1.05,38,45],'plank',{axis:'y',rise:9,over:.08,wears:'slate'},{air:true,name:'Vent'})]})
kin('barn','reed','Reed barn',{'':{z1:17,roof:{rise:42,over:.12,wears:'straw'}}},{up:110,trim:(m,Q)=>{poles(m,Q[0]);for(const x of [.31,1.49])for(const y of [.32,.78,1.24])m.post(x,y,0,15,'wood',2,2.4)}})
kin('boathouse','nordic','Viking boat shed',{'':{z1:18,wall:'log',roof:{axis:'y',rise:34,over:.1,wears:'turf'}}},{trim:plus('boathouse',(m,Q)=>dragons(m,Q[0],1.2))})
kin('boathouse','eastern','Eastern boathouse',{'':{z1:23,wall:'plank',roof:{rise:17,over:.15,wears:'slate',hip:true}}},{trim:plus('boathouse',(m,Q)=>curls(m,Q[0]))})
kin('boathouse','reed','Reed boathouse',{'':{z1:19,wall:'plank',roof:{axis:'y',rise:42,over:.13,wears:'straw'}}},{up:105,trim:plus('boathouse',(m,Q)=>poles(m,Q[0]))})
kin('fishery','nordic','Viking fishing hut',{'':{z1:14,wall:'log',roof:{rise:22,over:.08,wears:'turf'}}},{trim:plus('fishery',(m,Q)=>dragons(m,Q[0],.7))})
kin('fishery','eastern','Eastern fishing hut',{'':{z1:16,roof:{axis:'x',rise:11,over:.11,wears:'slate',hip:true}}},{trim:plus('fishery',(m,Q)=>curls(m,Q[0]))})
kin('fishery','reed','Reed fishing hut',{'':{z1:14,roof:{rise:26,over:.08}}},{trim:plus('fishery',(m,Q)=>poles(m,Q[0]))})
kin('lodge','nordic','Viking lodge',{'':{z1:13,roof:{rise:19,over:.06,wears:'turf'}}},{trim:(m,Q)=>dragons(m,Q[0],.6)})
kin('lodge','eastern','Eastern lodge',{'':{z1:14,wall:'plank',roof:{rise:10,over:.09,wears:'slate',hip:true}}},{trim:(m,Q)=>curls(m,Q[0])})
kin('lodge','reed','Reed lodge',{'':{z1:13,wall:'plank',roof:{rise:23,over:.05,wears:'straw'}}},{trim:(m,Q)=>poles(m,Q[0])})
{ // the mills: a body on a trestle, a tower under a hipped roof, a tall thatched cap. The sails turn at one place on all
 const front=(m,o)=>{m.bar([1,1.3,53],[1,1.6,53],'wood',1,3);if(o.sails!==false)sails(m,1,1.6,53,.76)},M=(p,name,q,fn,o)=>kin('windmill',p,name,{'':q},{trim:(m,Q,o)=>{front(m,o);fn(m,Q)},...o})
 M('nordic','Viking post mill',{z0:17,wall:'plank',roof:{rise:23,over:.07}},(m,Q)=>{m.post(1,.94,0,17,'wood',2,7);for(const [x,y] of [[.5,.44],[1.5,.44],[.5,1.44],[1.5,1.44]])m.bar([x,y,0],[1,.94,15],'wood',2,3.4);m.box(.48,.9,1.52,.98,0,3,'wood',{lay:'flat'});m.box(.96,.42,1.04,1.46,0,3,'wood',{lay:'flat'});for(const x of [.68,.86])m.bar([x,1.76,0],[x,1.39,19],'wood',3,1.8);for(let k=1;k<5;k++)m.bar([.68,1.76-k*.074,k*3.9],[.86,1.76-k*.074,k*3.9],'wood',3,1.4);dragons(m,Q[0],.9)},{start:[D('s',.22),W('n',.5,24),W('n',.5,40),W('e',.5,24),W('e',.5,40),W('w',.5,24),W('w',.5,40),{k:'sacks',x:1.72,y:1.66}]})
 M('eastern','Eastern mill',{wall:'frame',roof:{rise:15,over:.13,wears:'slate',hip:true}},(m,Q)=>{plinth(m,Q[0].box,8,.04);curls(m,Q[0])})
 M('reed','Reed mill',{wall:'plank',roof:{rise:30,over:.08,wears:'straw',hip:true}},(m,Q)=>{poles(m,Q[0]);for(const x of [.52,1.48])for(const y of [.46,1.42])m.bar([x+(x>1?.1:-.1),y+(y>1?.1:-.1),0],[x,y,50],'wood',2,3)},{up:140})
}
{ // the markets: three gabled booths, a hall with an upper roof, one great thatched roof
 const legs=(m,xs,ys,z)=>{for(const x of xs)for(const y of ys){m.box(x-.06,y-.06,x+.06,y+.06,0,4,'stone',{lay:'block'});m.post(x,y,4,z,'wood',2,3)}}
 const B=bases.market,like=(p,name,blocks,trim,o={})=>bases['market-'+p]={...B,name,blocks,trim,start:structuredClone(B.start).filter(o=>o.k!='cupola'),...o}
 like('nordic','Viking market',[[.45,1.1],[1.175,1.825],[1.9,2.55]].map(([a,b],k)=>block(['','b','c'][k],[a,.35,b,1.5,20,23],'plank',{axis:'y',rise:20,over:.07,wears:['shingle','turf','shingle'][k]},{air:true,open:'ew',name:['First booth','Second booth','Third booth'][k]})),
  (m,Q)=>{legs(m,[.48,1.14,1.86,2.52],[.42,1.43],21);for(const y of [.42,1.43])m.box(.45,y-.04,2.55,y+.04,20,22.6,'wood',{lay:'flat'});dragons(m,Q[0],.8);dragons(m,Q[2],.8)})
 like('eastern','Eastern market',[block('',[.45,.35,2.55,1.5,23,26],'board',{rise:15,over:.16,wears:'slate',hip:true},{air:true,open:'sn'}),block('u',[1.05,.66,1.95,1.19,36,46],'frame',{rise:11,over:.14,wears:'slate',hip:true},{air:true,name:'Upper floor'})],
  (m,Q)=>{legs(m,[.51,1.17,1.83,2.49],[.41,1.44],24);for(const y of [.41,1.44])m.box(.45,y-.04,2.55,y+.04,23,25.6,'clay',{lay:'flat'});curls(m,Q[1])},{up:90})
 like('reed','Reed market',[block('',[.45,.35,2.55,1.5,22,25],'plank',{rise:36,over:.13,wears:'straw',hip:true},{air:true,open:'sn'})],
  (m,Q)=>{legs(m,[.51,1.17,1.83,2.49],[.41,1.44],23);for(const y of [.41,1.44])m.box(.45,y-.04,2.55,y+.04,22,24.6,'wood',{lay:'flat'});poles(m,Q[0])},{up:95})
}
const looks={stripe:['clay','stripe'],screen:['lime','screen'],brick:['clay','brick'],copper:['sea','seam'],gravel:['stone','crag'],straw:['thatch','straw'],turf:['grass','turf'],clay:['clay','tile'],slate:['slate','tile'],shingle:['wood','tile'],plank:['wood','plank'],board:['wood','board'],log:['wood','log'],lime:['lime','flat'],frame:['lime','frame'],stone:['stone','block'],ashlar:['stone','block'],deck:['wood','plank']}
const px=(a,b)=>Math.max(1,Math.ceil((b-a)*32-.01))
for(const [id,B] of Object.entries(bases)){
 const [w,h]=B.plot,L=B.land||=[[0,0,w,h,0]];B.id=id;B.wet||=[];B.decks||=[];B.start||=[]
 B.faces={};B.walls={} // face id → {name, kind, w, h, mat, lay, wears} and, for walls, {b, side, top(f, share of the wall it takes)}
 const add=(f,name,kind,fw,fh,wears,o={})=>{if(B.faces[f])throw Error(id+' has two faces called '+f);B.faces[f]={name,kind,w:fw,h:fh,mat:looks[wears][0],lay:looks[wears][1],wears,...o}}
 for(const q of B.blocks){
  const b=q.box,R=q.roof,t=n=>q.id&&q.name?q.name+': '+n.toLowerCase():n
  if(R){R.half=(R.axis=='x'?b.y1-b.y0:b.x1-b.x0)/2;R.mid=R.axis=='x'?(b.y0+b.y1)/2:(b.x0+b.x1)/2;R.drop=R.rise*R.over/R.half;R.top=b.z1+R.rise}
  for(const s of 'snew')if(!q.open.includes(s)){
   const X=s=='s'||s=='n',gable=!!R&&!R.hip&&(R.axis=='x')!=X
   add(q.id+s,t(names[s]),'wall',X?px(b.x0,b.x1):px(b.y0,b.y1),Math.ceil((gable?R.top:b.z1)-b.z0-.01),q.wall)
   B.walls[q.id+s]={b,side:s,gable,top:(f,share)=>gable?b.z1+R.rise*(1-Math.min(1,Math.abs(f-.5)*2+share*1.2)):b.z1}
  }
  if(R)for(const s of R.axis=='x'?['rs','rn']:['re','rw'])add(q.id+s,t(names[s]),'roof',px(R.axis=='x'?b.x0-R.over:b.y0-R.over,R.axis=='x'?b.x1+R.over:b.y1+R.over),Math.ceil(R.rise+R.drop-.01),R.wears)
  if(R?.hip)for(const s of R.axis=='x'?['re','rw']:['rs','rn'])add(q.id+s,t(names[s]),'roof',px(R.axis=='x'?b.y0-R.over:b.x0-R.over,R.axis=='x'?b.y1+R.over:b.x1+R.over),Math.ceil(R.rise+R.drop-.01),R.wears)
 }
 for(const d of B.decks)add(d.id,d.name,'ground',px(d.box[0],d.box[2]),Math.ceil(d.box[3]*32-.01),d.wears,{mat:d.mat,lay:d.lay})
 add('g','Ground','ground',L[0][2]*32,L[0][3]*32,'plank',{mat:'earth',lay:'rough',wears:null})
}

// --- where things go -------------------------------------------------------------------------------
const within=(b,x,y,e=0)=>x>b.x0-e&&x<b.x1+e&&y>b.y0-e&&y<b.y1+e
const houses=B=>B.blocks.filter(q=>!q.air)
// the block whose roof is over (x, y), the highest there; near: else the nearest
export function roofOver(id,x,y,near=false){
 let best=null,bd=1e9
 for(const q of bases[id].blocks)if(q.roof){const b=q.box,d=Math.hypot(Math.max(b.x0-x,0,x-b.x1),Math.max(b.y0-y,0,y-b.y1));if(!near&&!within(b,x,y,q.roof.over))continue;const h=d*1000-heightOn(q,x,y);if(h<bd){bd=h;best=q}}
 return best
}
// how high block q's roof is at (x, y)
export const heightOn=(q,x,y)=>{const {box:b,roof:R}=q,X=R.axis=='x',d=Math.abs((X?y:x)-R.mid),e=R.hip?Math.abs((X?x:y)-(X?b.x0+b.x1:b.y0+b.y1)/2)-(X?b.x1-b.x0:b.y1-b.y0)/2+R.half:0;return b.z1+R.rise*(1-Math.max(d,e)/R.half)}
export const roofOn=(id,x,y)=>{const q=roofOver(id,x,y);return q?heightOn(q,x,y):null}
const num=(v,a,b,q=128)=>{v=Number(v);if(!Number.isFinite(v))throw Error('This design is damaged');return Math.round(Math.max(a,Math.min(b,v))*q)/q}
const turn8=t=>((Math.round(num(t||0,-64,64,1))%8)+8)%8
export function settleOn(id,o,{things,patterns}){
 const B=Object.hasOwn(bases,id)&&bases[id];if(!B)throw Error('Unknown building')
 const T=Object.hasOwn(things,o.k)&&things[o.k];if(!T)throw Error('Unknown thing: '+String(o.k).slice(0,20))
 const p={k:o.k};if(o.mat!=null){if(!Object.hasOwn(paints,o.mat)&&!['ink','ember','flame','glow','rose','apple'].includes(o.mat))throw Error('Unknown paint');p.mat=o.mat}
 if(T.on=='wall'){
  const w=Object.hasOwn(B.walls,o.side)&&B.walls[o.side];if(!w)throw Error('Unknown wall')
  const b=w.b,L=(w.side=='s'||w.side=='n'?b.x1-b.x0:b.y1-b.y0)*32,h=Math.min(.5,T.wide/2/L+.02)
  p.side=o.side;p.f=num(o.f,h,1-h);p.z=T.low?0:num(o.z,b.z0+1,Math.max(b.z0+1,w.top(p.f,T.wide/L/2)-T.tall+1),1);return p
 }
 if(o.pat!=null&&T.clad){if(!Object.hasOwn(patterns,o.pat))throw Error('Unknown pattern');p.pat=o.pat}
 const X=Number(o.x),Y=Number(o.y);if(!Number.isFinite(X)||!Number.isFinite(Y))throw Error('This design is damaged')
 if(T.free&&turn8(o.t))p.t=turn8(o.t)
 if(T.on=='roof'&&(!T.free||houses(B).some(q=>within(q.box,X,Y)))){
  const q=roofOver(id,X,Y,true),b=q.box,x=q.roof.axis=='x',r=Math.min(T.r,q.roof.half)
  const over=x?num(Y,b.y0+.06,b.y1-.06):num(X,b.x0+.06,b.x1-.06),l=q.roof.hip?Math.min(q.roof.half,Math.max(r,q.roof.half-Math.abs(over-q.roof.mid)+(o.k=='dormer'?r:.03))):r // on a hipped roof it keeps to the two long slopes
  p.x=x?num(X,b.x0+l,b.x1-l):over;p.y=x?over:num(Y,b.y0+l,b.y1-l)
  return q.roof.hip&&roofOver(id,p.x,p.y,true)!=q?settleOn(id,{...o,x:p.x,y:p.y},{things,patterns}):p // brought under a higher roof: then it goes on that one
 }
 if(!T.free)p.t=turn8(o.t)
 const [hx,hy]=T.half,c=Math.abs(Math.cos((p.t||0)*Math.PI/4)),s=Math.abs(Math.sin((p.t||0)*Math.PI/4)),ex=c*hx+s*hy+.02,ey=s*hx+c*hy+.02
 // the piece of land (or, for what floats, water) nearest to where it was put; on a pier it stands on the planks
 const far=([a,b,c,d])=>Math.hypot(Math.max(a-X,0,X-c),Math.max(b-Y,0,Y-d)),spots=[...B.land.map(l=>({l,d:far(l)-l[4]*1e-4})),...(T.afloat?B.wet.map(l=>({l,d:far(l)})):[])].sort((a,b)=>a.d-b.d)
 const H=houses(B).map(q=>q.box),deep=(x,y)=>Math.max(...H.map(b=>Math.min(x-b.x0+ex,b.x1+ex-x,y-b.y0+ey,b.y1+ey-y)))
 const room=({l:[a,b,c,d]})=>T.flat||H.every(q=>q.x0-a>=2*ex-.02||c-q.x1>=2*ex-.02||q.y0-b>=2*ey-.02||d-q.y1>=2*ey-.02),spot=B.ringed&&spots.find(room)||spots[0]
 const [a0,b0,a1,b1]=spot.l,fit=(v,a,b,e)=>b-a<2*e?(a+b)/2:Math.max(a+e,Math.min(b-e,v))
 let x=fit(num(X,-9,9),a0,a1,ex),y=fit(num(Y,-9,9),b0,b1,ey)
 if(!T.flat){ // out of the walls by the nearest way, though a long thing may lean in under the eaves
  if(deep(x,y)>.02){
   if(H.length<2&&!B.ringed){const b=H[0];[[x-b.x0+ex,()=>x=b.x0-ex],[b.x1+ex-x,()=>x=b.x1+ex],[y-b.y0+ey,()=>y=b.y0-ey],[b.y1+ey-y,()=>y=b.y1+ey]].sort((a,b)=>a[0]-b[0])[0][1]()}
   else{ // between several: the nearest place along any of their walls that is clear of them all, or most nearly so
    let best=1e9,at=[x,y];for(const i of [x,...H.flatMap(b=>[b.x0-ex,b.x1+ex])])for(const j of [y,...H.flatMap(b=>[b.y0-ey,b.y1+ey])]){const u=fit(i,a0,a1,ex),v=fit(j,b0,b1,ey),cost=Math.max(0,deep(u,v)-.02)*100+Math.hypot(u-x,v-y);if(cost<best-1e-9){best=cost;at=[u,v]}}
    ;[x,y]=at
   }
  }
 }
 p.x=num(fit(x,a0,a1,ex),0,9);p.y=num(fit(y,b0,b1,ey),0,9)
 // from the ground it came in over the raised floor, and there is room on that: then it stands there
 if(B.ringed&&footOn(id,p.x,p.y)>spot.l[4]&&spots.some(q=>q.l[4]&&room(q)))return settleOn(id,{...o,x:p.x,y:p.y},{things,patterns})
 // no room beside the walls for a chimney: then it goes on the roof
 return T.free&&houses(B).some(q=>within(q.box,p.x,p.y))?settleOn(id,{...o,x:p.x,y:p.y},{things,patterns}):p
}
// the height a thing in the yard stands at: the ground, or a pier
export const footOn=(id,x,y)=>Math.max(0,...bases[id].land.filter(l=>x>=l[0]&&x<=l[2]&&y>=l[1]&&y<=l[3]).map(l=>l[4]))

// --- building ----------------------------------------------------------------------------------------
// Things for the roof are written for the cottage's (ridge along x at y = MID, 18 + 17 high). moved() takes what fn draws
// from there to here: fn gets the cottage's x and y; z is fitted by `rise(z, y)`
const C={mid:.975,half:.425,z1:18,rise:17},cot=y=>C.z1+C.rise*(1-Math.abs(y-C.mid)/C.half)
function moved(m,map,fn){const own=Object.hasOwn(m,'at')?m.at:null,at=m.at.bind(m);m.at=p=>at(map(p));try{fn()}finally{if(own)m.at=own;else delete m.at}}
function onRoof(m,q,T,o,c){
 const R=q.roof,x=R.axis=='x',along=x?o.x:o.y,across=(x?o.y:o.x)-R.mid,flip=x?1:-1
 // its place on the cottage: as far down the slope as here. Then as high as the roof is at that spot
 const y=C.mid+flip*across/R.half*C.half,real=t=>q.box.z1+R.rise*(1-Math.abs(t)/R.half)
 const dormer=Math.min(.3,R.half*.75),up=o.k=='dormer'?real(dormer)-cot(C.mid+.3):['cupola','horns'].includes(o.k)?R.top-(C.z1+C.rise):real(across)-cot(y)
 const shift=o.k=='dormer'||['cupola','horns'].includes(o.k)?0:flip*across-(y-C.mid),k=o.k=='dormer'?dormer/.3:1
 moved(m,([a,b,z=0])=>{
  const v=o.k=='dormer'?(b-C.mid)*k:b-C.mid+shift,zz=T.lies?z-cot(b)+real(v):z+up // v: across from the ridge
  return x?[a,R.mid+v,zz]:[R.mid-v,a,zz]
 },()=>T.make(m,along,y,c,undefined,o))
}
// how high the roof is at the part of the building nearest to (x, y)
const beside=(id,x,y)=>{const q=roofOver(id,x,y,true),b=q.box;return heightOn(q,Math.max(b.x0,Math.min(b.x1,x)),Math.max(b.y0,Math.min(b.y1,y)))}
// the windmill's sails by themselves, for where they turn: one of SAILS steps of a quarter. The design's own model is
// then raised without them ({sails: false})
export const SAILS=12,turning=base=>base.startsWith('windmill'),sailsAt=step=>m=>sails(m,1,1.6,53,.76,-step/SAILS*Math.PI/2)
export function raise(d,{things,patterns,colour},{blue=false,only='',sails=true}={}){
 const B=bases[d.base];if(!B)throw Error('Unknown building')
 // a face as a surface: its pattern, or its own; the brush on top. blue: faces nobody has dressed are blue
 const surface=k=>{
  const F=B.faces[k],q=d.faces?.[k],P=q?.pat?patterns[q.pat]:null,mat=P?q.mat||P.mat:blue?'sea':F.mat,under=lay[P?P.lay:F.lay],paint=q?.paint||'',none=k=='g'&&!P
  const tex=(a,b,f)=>{
   if(a>=0&&b>=0&&a<F.w){const c=paint[b*F.w+a];if(c&&c!='.'){const [i,l]=colour(c);return [i,l+f.base-(F.kind=='ground'?3:2),true]}}
   return none?null:under(a,b,blue&&!P?{...f,base:4}:f)
  }
  return [mat,{tex,surf:k,skin:P?P.skin:F.wears?patterns[F.wears]?.skin??null:null,tint:!!(P&&mat!=P.mat),blue:!P}]
 }
 return m=>{
  if(only!='things'){
  const face=(k,pts,o)=>{const [mat,q]=surface(k);m.face(pts,mat,{...q,...o});return [mat,d.faces?.[k]?.pat?{skin:q.skin,tint:q.tint}:{skin:q.skin}]}
  const [gx0,gy0,gx1,gy1]=B.land[0];face('g',[[gx0,gy0,.06],[gx0,gy1,.06],[gx1,gy1,.06],[gx1,gy0,.06]],{flat:true,lift:-.05})
  for(const {id,box:[x0,y0,x1,y1,z]} of B.decks)face(id,[[x0,y0,z],[x0,y1,z],[x1,y1,z],[x1,y0,z]],{two:true})
  for(const q of B.blocks){
   const {x0,y0,x1,y1,z0,z1}=q.box,R=q.roof,has=s=>!q.open.includes(s),peak=(s,p)=>R&&!R.hip&&(R.axis=='x')==(s=='e'||s=='w')?p:[]
   const mx=(x0+x1)/2,my=(y0+y1)/2
   if(has('s'))face(q.id+'s',[[x0,y1,z0],[x1,y1,z0],[x1,y1,z1],...peak('s',[[mx,y1,R?.top]]),[x0,y1,z1]])
   if(has('n'))face(q.id+'n',[[x1,y0,z0],[x0,y0,z0],[x0,y0,z1],...peak('n',[[mx,y0,R?.top]]),[x1,y0,z1]])
   if(has('e'))face(q.id+'e',[[x1,y1,z0],[x1,y0,z0],[x1,y0,z1],...peak('e',[[x1,my,R?.top]]),[x1,y1,z1]])
   if(has('w'))face(q.id+'w',[[x0,y0,z0],[x0,y1,z0],[x0,y1,z1],...peak('w',[[x0,my,R?.top]]),[x0,y0,z1]])
   if(R){
    const X=R.axis=='x',e=R.over,E=z1-R.drop,M=R.mid,t=2.4,S=(p,q,z)=>X?[p,q,z]:[q,p,z],[a0,a1,b0,b1]=X?[x0-e,x1+e,y0,y1]:[y0-e,y1+e,x0,x1],two={two:true},c0=R.hip?a0+e+R.half:a0,c1=R.hip?a1-e-R.half:a1
    const hi=face(q.id+(X?'rs':'re'),[S(a0,b1+e,E),S(a1,b1+e,E),S(c1,M,R.top),S(c0,M,R.top)],two),lo=face(q.id+(X?'rn':'rw'),[S(a0,b0-e,E),S(a1,b0-e,E),S(c1,M,R.top),S(c0,M,R.top)],two)
    if(R.hip)for(const [a,c,s] of [[a1,c1,X?'re':'rs'],[a0,c0,X?'rw':'rn']]){const [mat,o]=face(q.id+s,[S(a,b1+e,E),S(a,b0-e,E),S(c,M,R.top)],two);m.face([S(a,b1+e,E),S(a,b0-e,E),S(a,b0-e,E-t),S(a,b1+e,E-t)],mat,{...o,two:true,lay:'flat',light:1})
     for(const b of [b1+e,b0-e]){const u=Math.sign(a-c),v=Math.sign(b-M);m.bar(S(c,M,R.top+.4),S(a,b,E+.6),mat,4,1.4);m.bar(S(a-u*.03,b-v*.03,E+.6),S(a+u*.06,b+v*.06,E+3.6),mat,4,1.8)}}
    else for(const a of [a0,a1])for(const b of [b1+e,b0-e])m.face([S(a,b,E),S(a,M,R.top),S(a,M,R.top-t),S(a,b,E-t)],'wood',{two:true,lay:'flat',light:a==a1?1:2,lift:.01})
    for(const [b,[mat,o]] of [[b0-e,lo],[b1+e,hi]])m.face([S(a0,b,E),S(a1,b,E),S(a1,b,E-t),S(a0,b,E-t)],mat,{...o,two:true,lay:'flat',light:1})
    m.bar(S(c0,M,R.top+.6),S(c1,M,R.top+.6),hi[0],4,R.hip?2:1)
   }
   if(q.spire){m.box(x0-.03,y0-.03,x1+.03,y1+.03,z1-1,z1+1,'stone',{lay:'flat'});m.spire({x0,y0,x1,y1,z1:z1+1},q.spire.rise,q.spire.mat,{over:.06})}
  }
  B.trim?.(m,B.blocks,{sails})
  }
  if(only=='shell')return
  d.things.forEach((o,k)=>{
   const T=things[o.k],own=o.pat?patterns[o.pat].mat:T.mat,c=o.mat||own;m.tag=k+1;m.dyed=c!=T.mat&&!o.pat?[c,T.mat]:null
   if(T.on=='wall'){const w=B.walls[o.side],b=w.b;if(T.low&&b.z0)moved(m,([x,y,z=0])=>[x,y,z+b.z0],()=>T.make(m,b,w.side,o.f,o.z,c));else T.make(m,b,w.side,o.f,o.z,c)}
   else if(T.on=='roof'&&(!T.free||houses(B).some(q=>within(q.box,o.x,o.y))))m.turned((o.t||0)*Math.PI/4,o.x,o.y,()=>onRoof(m,roofOver(d.base,o.x,o.y,true),T,o,c))
   else m.turned((o.t||0)*Math.PI/4,o.x,o.y,()=>{
    const z=footOn(d.base,o.x,o.y)
    // a chimney beside the house clears the roof next to it: drawn beside the cottage where its roof is as high, and stretched
    if(T.free){const H=beside(d.base,o.x,o.y),h=Math.max(C.z1,Math.min(C.z1+C.rise,H)),y=C.mid-C.half*(1-(h-C.z1)/C.rise),e=(Math.round(H)+12-z)/(Math.round(h)+12);moved(m,([a,b,q=0])=>[o.x+a-.2,o.y+b-y,z+q*e],()=>T.make(m,.2,y,c,undefined,o))}
    else if(z)moved(m,([x,y,h=0])=>[x,y,h+z],()=>T.make(m,o.x,o.y,c,undefined,o));else T.make(m,o.x,o.y,c,undefined,o)
   })
  });m.tag=0;m.dyed=null
 }
}
export function smokeOn(d){
 const B=bases[d.base],o=d.things.find(o=>o.k=='chimney'||o.k=='pipe');if(!o)return B.smoke||null
 if(houses(B).some(q=>within(q.box,o.x,o.y))||o.k=='pipe'){const q=roofOver(d.base,o.x,o.y,true);return {x:o.x,y:o.y,z:o.k=='pipe'?heightOn(q,o.x,o.y)+14:Math.round(heightOn(q,o.x,o.y))+15}}
 return {x:o.x,y:o.y,z:Math.round(beside(d.base,o.x,o.y))+15}
}
// a bare one of its kind, with its doors and windows
export const blankOf=id=>({base:id,name:'',by:'',job:'any',faces:{},things:structuredClone(bases[id].start)})
