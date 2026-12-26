// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0 · Copyright 2026 Mechanacor3 (https://github.com/saltpine-isles)
// A walk around town: drops a little person into the world being played and lets them wander among the
// buildings, which are the models of the workshop and the Modelled style. It only looks: nothing here changes
// the game, though the world lives on around you. It lies over the board in the game's one window (panes.mjs): /walk#<x>,<y>
// Others out walking at the same time are seen, and see you (crowd.mjs).
//   town.mjs  what is solid and how high the land lies · scene3d.mjs  the drawing · people.mjs  people · folk3d.mjs  props
import * as R from '../../../js/world/rules.mjs'
import {patch,unruns,Maps} from '../../../js/world/sync.mjs'
import {Life} from '../../../js/board/life.mjs'
import {Solid,loadSkins} from '../models/stage.mjs'
import {ask,listen,asset} from '../../../js/host/link.mjs'
import {build,clean,things as plainThings} from '../models/designs.mjs'
import {things as moreThings} from '../models/assets.mjs'
import {kinds,levels,levelHow,places,atSea,flown,ROCKET,LOFTY,DEN} from '../games/games.mjs'
import {whereabouts,along,long,BYE} from '../games/serpent.mjs'
import {meets,whereis,flies,passed,BULL} from '../games/targets.mjs'
import {play,call,around as surround,controls,wire,lately,hush} from '../../../js/sound/sound.mjs'
import {away,go,onTurn} from '../../../js/pages/panes.mjs'
import {offers} from '../../../js/config.mjs'
import {round,changes} from '../../../js/sound/hear.mjs'
import {bases,smokeOn,SAILS,sailsAt,turning} from '../models/bases.mjs'
import {grown} from '../models/storeys.mjs'
import {paints,PX,hashed as hash} from '../models/pixel.mjs'
import {recipe} from '../models/little.mjs'
import {Town,Shape,start,towns,modelOf,turnOf,moreOf,sideOf,peopleOf,WATER,TALL,DECK} from '../../../js/world/town.mjs'
import {Scene,FAR} from './scene3d.mjs'
import * as F from '../models/folk3d.mjs'
import {person,armed,launcher,rocket,target,POSES,nameOf,plain,worn,clean as cleanPerson} from '../models/people.mjs'
import {model as modelFor,stand} from '../models/models.mjs'
const $=id=>document.getElementById(id),{xy,at,size,buildings,goods,tiers}=R;let W=R.W,H=R.H
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c])
const lerp=(a,b,t)=>a+(b-a)*t,turnTo=(a,b,t)=>{let d=(b-a)%(Math.PI*2);if(d>Math.PI)d-=Math.PI*2;if(d<-Math.PI)d+=Math.PI*2;return a+d*Math.min(1,t)}

let s=null,me=null,town=null,scene=null,here=false // here: the walker has been set down
const you={x:0,y:0,z:0,vz:0,face:0,pace:0,phase:0,air:false,swim:false,show:0},cam={yaw:-2.2,pitch:-.16,dist:1.35,eyes:false,back:1.3}
const life=new Life(),shelf=new Map(),persons=new Map(),spots=new Map(),sail=new Map(),herd=new Map(),talk={who:null,text:'',till:0,next:0}

// --- the world as the server tells it (as in ui.mjs: a full snapshot, then what changed) -----------------------
let stream,base=null,expect=-1,shelfAt=null,peopleAt=null
function connect(){stream?.close();base=null;stream=listen('events?walk='+self_);stream.onmessage=receive;stream.addEventListener('walk',meet);stream.onopen=()=>told={}}
// The sea grew and everything has moved on its board: the page builds the town again and sets one down on the same spot
const seaAt=w=>[R.seaOf(w).m,...R.originOf(w)].join()
const maps=new Maps
function receive(e){
 const m=JSON.parse(e.data)
 if(m.full){if(s&&seaAt(s)!=seaAt(m.full))return location.reload();R.fit(m.full);W=R.W;H=R.H;base=m.full;base.t=unruns(base.t);base.isle=unruns(base.isle);maps.touched()}else if(!base||m.seq!==expect)return connect();else{base=patch(base,m.ops);maps.touched(m.ops)}
 expect=m.seq+1;const {t,isle,...rest}=base,a=Object.assign(structuredClone(rest),maps.take(base))
 const other=!s||s.id!==a.id,old=s;s=a;R.christen(s);if(!other&&here&&!document.hidden&&!away)for(const [n,o] of changes(old,s,me,i=>{const [x,y]=xy(i);return heard(x+.5,y+.5,16)}))play(n,o)
 if(other){whose();if(town)here=false}
 if(s.designs!=shelfAt){shelfAt=s.designs;ask('designs').then(r=>r.json()).then(l=>{shelf.clear();for(const h of l)try{shelf.set(h.id,{...h,design:clean(h.design)})}catch{}stand(s.looks,shelf)}).catch(()=>shelfAt=null)}
 if(s.people!=peopleAt){peopleAt=s.people;ask('people').then(r=>r.json()).then(l=>{persons.clear();for(const h of l)try{persons.set(h.id,cleanPerson(h.design))}catch{}mineOf=''}).catch(()=>peopleAt=null)}
 if(scene)settle()
}
const whose=()=>{me=localStorage.getItem('saltpine.co@'+s.id)??(s.id=='w0'?localStorage.getItem('saltpine.co'):null)}
function settle(){
 if(!town){town=new Town(s,a=>modelAt(a).shape||null);town.sunk=sunk;town.afloat=L=>landingAt(L).shape||null}
 if(town.take(s)||!scene.town){scene.take(town);near=[];nearAt=''}
 life.sync(s);if(!here&&!sailIn())drop()
}
// where one stood when the walk was left, for the next time in this tab
function mark(){if(s&&here&&town&&!(trip&&!trip.done)&&!plays()&&!you.swim&&!you.air)try{sessionStorage.setItem('saltpine.stood',JSON.stringify({id:s.id,me,x:you.x-R.originOf(s)[0],y:you.y-R.originOf(s)[1],z:you.z,yaw:cam.yaw}))}catch{}}
addEventListener('pagehide',mark)
// where to begin: the tile in the address, else where one stood, else the player's own hall, or an own town, else any town, else any land
function drop(i=null){
 const h=here?null:location.hash.match(/^#(\d+),(\d+)/),l=towns(s,me)
 if(i==null&&!h&&!here)try{const o=JSON.parse(sessionStorage.getItem('saltpine.stood'));if(o){o.x+=R.originOf(s)[0];o.y+=R.originOf(s)[1]};if(o?.id==s.id&&o.me==me&&at(Math.floor(o.x),Math.floor(o.y))>=0&&!town.solid(o.x,o.y,o.z+.03,o.z+TALL)){Object.assign(you,{x:o.x,y:o.y,vz:0,air:false,face:o.yaw});you.z=you.show=town.floor(o.x,o.y,o.z+.05);cam.yaw=o.yaw;here=true;$('curtain').classList.remove('up');curtain=true;return}}catch{}
 const hall=Object.keys(s.b).find(a=>s.b[a].n=='hall'&&s.isles[s.isle[a]]?.owner===me)
 i??=h?at(+h[1],+h[2]):hall!=null?+hall:l[0]?.i??[...s.t].findIndex(t=>t=='.');if(i<0)i=0
 const [x,y]=xy(start(s,i));Object.assign(you,{x:x+.5,y:y+.5,vz:0,air:false});you.z=you.show=town.floor(you.x,you.y,.5)
 // look along the road, toward the town
 const [tx,ty]=xy(i);if(Math.hypot(tx+1-you.x,ty+1-you.y)>.3)cam.yaw=Math.atan2(ty+1-you.y,tx+1-you.x);you.face=cam.yaw
 here=true;$('curtain').classList.remove('up');curtain=true
}
let curtain=true
// A new company with a village comes in by sea: aboard its boat, from the open water to where she moors, and steps
// ashore beside the hall. Opened by the board as /walk#arrive; the button leads to the board, at any time, and so does standing still for a while once ashore
let trip=null
function sailIn(){
 if(trip||location.hash!='#arrive')return false
 const p=s.ships.find(p=>p.owner===me&&!p.cart),hall=Object.keys(s.b).find(a=>s.b[a].n=='hall'&&s.isles[s.isle[a]]?.owner===me);$('charge').hidden=false;$('charge').onclick=charge
 if(!p||p.at==null||hall==null)return false
 const [bx,by]=xy(p.at),[hx,hy]=xy(+hall),out=Math.atan2(by-hy-1,bx-hx-1),far=a=>{let l=0;while(l<11&&[-.7,0,.7].every(w=>{const x=Math.floor(bx+.5+Math.cos(a)*(l+1)-Math.sin(a)*w),y=Math.floor(by+.5+Math.sin(a)*(l+1)+Math.cos(a)*w),i=at(x,y);return i>=0&&s.t[i]=='~'&&!town.out.has(i)}))l++;return l}
 let a=out,L=0;for(let k=0;k<24;k++){const b=out+(k%2?-1:1)*Math.ceil(k/2)*.13,l=far(b)-Math.abs(b-out)*1.5;if(l>L){L=l;a=b}}
 if(L<2)return false;L=far(a)
 trip={t:0,x:bx+.5+Math.cos(a)*L,y:by+.5+Math.sin(a)*L,u:bx+.5,v:by+.5,face:a+Math.PI,for:L/.75+2,hall:+hall}
 Object.assign(you,{x:trip.x,y:trip.y,vz:0,air:false,pace:0,face:trip.face});you.z=you.show=WATER+DECKED;cam.yaw=Math.atan2(hy+1.5-trip.y,hx+1.5-trip.x)+.34;cam.pitch=-.17;cam.dist=2.9;$('curtain').textContent='Setting sail…';cam.eyes=false
 here=true;$('curtain').classList.remove('up');curtain=true;return true
}
const DECKED=.17 // how high one stands above the water aboard
function voyage(dt){
 trip.t+=dt;const k=Math.min(1,trip.t/trip.for),q=1-(1-k)**1.8 // under way at first, and slower as she comes in
 you.x=lerp(trip.x,trip.u,Math.min(1,q));you.y=lerp(trip.y,trip.v,Math.min(1,q));you.z=you.show=WATER+DECKED+Math.sin(trip.t*1.1)*.012;you.pace=0
 if(trip.t>1&&!trip.said){trip.said=1;hint('Land ahoy! That is your village. Drag to look around')}
 if(k>=1){const h=trip.hall;trip={done:true,still:0};$('curtain').textContent='Stepping ashore…';drop(h);cam.dist=1.35;setTimeout(()=>hint('Your people are glad you are here. Have a stroll. Stand still for a while, and you take charge'),900)}
}
const charge=()=>go('game','arrived')
// ashore for the first time: whoever has seen enough, and neither walks nor looks around, is taken to the board
function ashore(now){
 if(!trip?.done||trip.out)return;const look=cam.yaw+cam.pitch+you.x+you.y
 if(look!=trip.look||held.size||stick.id!=null||grip||game||!$('page').hidden){trip.look=look;trip.still=now}else if(now-trip.still>STILL){trip.out=true;charge()}
}
const STILL=12e3

// --- what stands where ----------------------------------------------------------------------------------------
// the model of the building at a: a design a person made, or the one its people build
function modelAt(a){
 const o=s.b[a],st=peopleOf(s,s.isles[s.isle[a]]?.owner),h=o.look&&st!='reed'&&shelf.get(o.look)
 if(h){const d=grown(h.design,o.tier),id='own/'+h.id+'/'+h.v+'/'+d.base;return scene.model(id,()=>solidOf(scene.models.get(id),bases[d.base].plot,build(d,{sails:!turning(d.base)}),smokeOn(d),turning(d.base)))}
 const r=modelFor(modelOf(s,a),st,turnOf(s,a),o.trade||null,moreOf(s,a));return scene.model(r.id,()=>solidOf(scene.models.get(r.id),r.plot,r.make,r.smoke,r.sails))
}
// what a building put out on the water
const landingAt=L=>{const r=recipe(L.id,L.v),key='shore/'+r.id;return scene.model(key,()=>solidOf(scene.models.get(key),r.plot,r.make,null))}
function solidOf(rec,plot,make,smoke,sails){rec.sails=sails;const m=new Solid(...plot);make(m);rec.shape=new Shape(m);rec.fire=smoke===undefined?m.smoke:smoke;return m}
const prop=(key,make,sway=0)=>{const m=scene.model(key,()=>{const S=new Solid(0,0);make(S);return S});m.sway=sway;return m}
const coat=()=>{ // the paint nearest to the company's colour
 const c=s.co[me]?.color;if(!c)return 'clay';const q=h=>[1,3,5].map(k=>parseInt(h.slice(k,k+2),16)),v=q(c);let best='clay',bd=1e9
 for(const [k,p] of Object.entries(paints)){const d=Math.hypot(...q(p[3]).map((x,i)=>x-v[i]));if(d<bd){bd=d;best=k}}return best
}
const body=(look,pose)=>prop('p/'+(look.key??=nameOf(look))+'/'+pose,person(look,pose))
// Somebody at a place, standing (-1) or in a stride. They stand until the whole stride is built, or they would blink
function stand_(look,pose,x,y,z,face){
 let m=body(look,-1);if(pose>=0&&!strides.has(look.key)){let all=m.ready;if(all)for(let p=0;p<=POSES;p++){const q=body(look,p);if(!q.ready&&!q.bad){all=false;scene.put(q,x,y,z,face,1,.5)}}if(all)strides.add(look.key)}
 if(pose>=0&&strides.has(look.key))m=body(look,pose);scene.put(m,x,y,z,face,1,.5);return m.ready||m.bad
}
const strides=new Set()
// what the walkers wear: the game's own outfits, or what somebody made to stand in for one
const folkOf=k=>k<0?null:peopleOf(s,s.isles[k]?.owner),own=slot=>persons.get(s.outfits?.[slot]?.id)?.look
// what lies round a tile, worked out again only when you or the world have moved on
let near=[],nearAt=''
function around(){
 const cx=Math.floor(you.x/3),cy=Math.floor(you.y/3),key=cx+','+cy+'|'+Math.floor(s.tick/40)+'|'+town.key.length+s.ver;if(key==nearAt)return near
 nearAt=key;near=lying(you.x,you.y,herd,crops_);return near
}
// the same for any place (X, Y); beasts and tilled: where to note the animals and the fields
function lying(X,Y,herd=new Map(),crops_=new Set()){
 const near=[],R0=FAR+3,D=town.D,crop=new Map();crops_.clear();for(const [a,l] of Object.entries(D.fields))for(const j of l){crop.set(j,+a);if(!town.pasture(+a))crops_.add(j)}
 herd.clear()
 for(let y=Math.max(0,Math.floor(Y-R0));y<Math.min(H,Y+R0);y++)for(let x=Math.max(0,Math.floor(X-R0));x<Math.min(W,X+R0);x++){
  const d=Math.hypot(x+.5-X,y+.5-Y);if(d>R0)continue
  const i=y*W+x,g=s.t[i];if(g=='~'||g=='?')if(D.occ[i]<0){const L=town.out.get(i);if(L)near.push({m:landingAt(L),x:x+.5,y:y+.5,z:0,t:L.side*Math.PI/2,k:1,reach:1.2});continue}
  if(D.occ[i]>=0){if(D.occ[i]==i){const o=s.b[i],[w,h]=size(o.n,o.rot);near.push({a:i,x:x+w/2,y:y+h/2,k:sideOf(s,i)})}continue}
  if(s.roads[i]){if(g=='='){const along=[i-1,i+1].some(j=>s.roads[j]);near.push({m:prop('bridge',F.bridge),x:x+.5,y:y+.5,z:0,t:along?0:Math.PI/2,k:1})}continue}
  if(g=='T'){for(const T of town.wood(i,R.GROW))near.push({m:prop('tree/'+T.kind+T.seed,F.trees(T.kind,T.seed),T.kind=='palm'?.12:.05),x:T.x,y:T.y,z:0,t:hash(R.homeNo(i),T.seed,11)*6.28,k:T.k*1.25,reach:1});continue}
  const f=town.fences.get(i);if(f){const m=prop('fence',F.fence);if(f[0])near.push({m,x:x+1,y:y+.5,z:0,t:Math.PI/2,k:1});if(f[1])near.push({m,x:x+.5,y:y+1,z:0,t:0,k:1})}
  if(crop.has(i)){
   const a=crop.get(i),c=buildings[s.b[a].n].crop,n=Math.floor(hash(R.homeNo(i),3)*3)
   if(F.crops[c]){if(c!='apple')near.push({m:prop('rows',F.furrows),x:x+.5,y:y+.5,z:0,t:0,k:1});near.push({m:prop('crop/'+c+n,F.crops[c](n),.5),x:x+.5,y:y+.5,z:0,t:0,k:1})}
   else if(hash(R.homeNo(i),6)<(c=='meat'?.6:.75))herd.set(i,{i,kind:{wool:'sheep',milk:'goat',meat:'cow'}[c],x:x+.5,y:y+.5})
   continue
  }
  if(g=='.'&&hash(R.homeNo(i),21)<.2){const n=hash(R.homeNo(i),22)<.7?0:1;near.push({m:prop('tuft'+n,F.tufts[n],n?0:.2),x:x+.2+hash(R.homeNo(i),23)*.6,y:y+.2+hash(R.homeNo(i),24)*.6,z:0,t:hash(R.homeNo(i),25)*6,k:.7+hash(R.homeNo(i),26)*.7})}
 }
 return near
}

// --- moving about ---------------------------------------------------------------------------------------------
const held=new Set(),stick={id:null,x:0,y:0},WALK=.95,RUN=2.5
// How well one gets on here, against 1 on open grass: best on cobbles, badly in a wood, worst afloat
function underfoot(ground){
 const x=Math.floor(you.x),y=Math.floor(you.y),i=at(x,y);if(i<0)return 1
 if(you.z<WATER-.05&&ground<WATER-.1)return .55
 if(ground<WATER&&town.bridge(you.x,you.y)<0)return .7
 // off its own tile's grass a road is as wide as it is drawn, near enough
 if(s.roads[i])return Math.hypot(you.x-x-.5,you.y-y-.5)<.3||[[0,-1],[1,0],[0,1],[-1,0]].some(([a,b])=>{const j=at(x+a,y+b),u=you.x-x-.5,v=you.y-y-.5;return j>=0&&(s.roads[j]||town.D.occ[j]>=0)&&(a?Math.abs(v)<.3&&u*a>0:Math.abs(u)<.3&&v*b>0)})?R.ROADS[R.gradeAt(s,i)].walk:1
 if(town.D.occ[i]>=0)return 1
 if(s.t[i]=='T')return .76
 if(crops_.has(i))return .85
 return ground<.012&&[-1,1,-W,W].some(d=>s.t[i+d]=='~')?.92:1
}
const crops_=new Set() // the tilled tiles near by
// under sail: W fills the sail, A and D steer, and she runs on for a while. The view comes round with her
function row(dt){
 const on=(...k)=>k.some(c=>held.has(c)),up=stick.id!=null?-stick.y:on('KeyW','ArrowUp')?1:on('KeyS','ArrowDown')?-1:0,side=stick.id!=null?stick.x:(on('KeyD','ArrowRight')?1:0)-(on('KeyA','ArrowLeft')?1:0),go=still()?0:up>.1?KNOTS*Math.min(1,up):up<-.1?-.7:0
 you.knots=lerp(you.knots||0,go,Math.min(1,dt*(go>(you.knots||0)?.9:.6)));const r=side*1.75*(.3+.7*Math.min(1,Math.abs(you.knots)/KNOTS))*dt*(still()?0:1);you.face+=r;cam.yaw+=r;you.knots*=1-Math.abs(side)*dt*.22
 const c=Math.cos(you.face),q=Math.sin(you.face),wet=(x,y)=>x>1&&y>1&&x<W-1&&y<H-1&&[-.3,0,.36].every(l=>[-.12,.12].every(k=>{const u=x+c*l-q*k,v=y+q*l+c*k;return town.ground(u,v)<WATER-.05&&!town.solid(u,v,0,.3)})),dx=c*you.knots*dt,dy=q*you.knots*dt
 if(wet(you.x+dx,you.y+dy)){you.x+=dx;you.y+=dy}
 else{ // aground: she loses her way, and the water takes her off again, to where it is deepest
  if(you.knots>1)play('step',{kind:'wood',v:1.5,gap:.8});you.knots*=Math.max(0,1-dt*4);let to=0,low=9;for(let k=0;k<12;k++){const a=k*Math.PI/6,h=[.5,.9].reduce((n,l)=>n+town.ground(you.x+Math.cos(a)*l,you.y+Math.sin(a)*l)+(town.solid(you.x+Math.cos(a)*l,you.y+Math.sin(a)*l,0,.3)?1:0),0);if(h<low-.001){low=h;to=a}}
  you.x+=Math.cos(to)*dt*.9;you.y+=Math.sin(to)*dt*.9}
 you.pace=0;you.air=you.swim=false;you.vz=0;you.z=WATER;you.show=WATER+.025+Math.sin(performance.now()/700)*.008;if(you.knots>.6)play('paddle',{gap:.9,v:.35+you.knots*.15})
}
const KNOTS=3.4,SAILCLOTH=['clay','sea','gold','plum','leaf','flame'],afloat=()=>plays()&&game.kind=='sail'
// the boat of whoever races in one, with its wake; false for those without
function vessel(id,x,y,z,face){
 if(game?.kind!='sail'||game.phase!='play'||!game.players[id])return false;const c=SAILCLOTH[Object.keys(game.players).sort().indexOf(id)%SAILCLOTH.length],p=wakes.get(id)||{x,y,l:[]};wakes.set(id,p)
 scene.put(prop('dinghy/'+c,F.dinghy(c)),x,y,z-.02,face,1,.8);if(Math.hypot(x-p.x,y-p.y)>.22){p.l.push([p.x,p.y,performance.now()]);p.x=x;p.y=y}p.l=p.l.filter(q=>performance.now()-q[2]<2600)
 for(const [a,b,t0] of p.l){const k=(performance.now()-t0)/2600;scene.puff(a,b,WATER+.015,.1+k*.26,.4*(1-k))}return true
}
const wakes=new Map()
// real: the time that passed, where dt is cut short so that nobody walks through a wall. The boat keeps to the clock
function step(dt,real){
 if(trip&&!trip.done)return voyage(real)
 if(afloat())return row(dt)
 let f=0,r=0;const on=(...k)=>k.some(c=>held.has(c));if(on('KeyW','ArrowUp'))f++;if(on('KeyS','ArrowDown'))f--;if(on('KeyD','ArrowRight'))r++;if(on('KeyA','ArrowLeft'))r--
 let hurry=on('ShiftLeft','ShiftRight');if(stick.id!=null){f-=stick.y;r+=stick.x;hurry||=Math.hypot(stick.x,stick.y)>.93}if(still())f=r=0;if(form>=0)hurry=false // a barrel does not run
 const n=Math.hypot(f,r),ground=town.ground(you.x,you.y);you.going=underfoot(ground);you.swim=you.z<WATER-.05&&ground<WATER-.1
 if(n>.08){
  const c=Math.cos(cam.yaw),q=Math.sin(cam.yaw),dx=(c*f-q*r)/n,dy=(q*f+c*r)/n,rise=Math.max(0,town.ground(you.x+dx*.12,you.y+dy*.12)-ground)/.12
  const pace=(hurry?RUN:WALK)*Math.min(1,n)*you.going/(1+rise*1.3)*(form>=0?.7:plays()&&chases()&&game.kind!='sardines'?levels[game.level].fast:1);if(you.air&&role()=='dodge')you.pace=Math.max(you.pace,1.95);you.pace=lerp(you.pace,pace,Math.min(1,dt*9));town.move(you,dx*you.pace*dt,dy*you.pace*dt);edge();you.face=turnTo(you.face,Math.atan2(dy,dx),dt*12)
 }else you.pace=lerp(you.pace,0,Math.min(1,dt*14))
 const ph=you.phase;you.phase=(you.phase+you.pace*dt*(you.pace>1.5?2.6:4.1))%1
 if(you.pace>.12&&!you.air&&(ph<.5)!=(you.phase<.5))you.swim?play('paddle',{gap:.45}):play('step',{kind:tread(you.x,you.y,you.z),v:form>=0?.35:you.pace>1.5?1:.7,gap:.12})
 if(shove){if(performance.now()>shove.till)shove=null;else{town.move(you,shove.x*dt,shove.y*dt);edge()}}
 // down to whatever is underfoot, or afloat
 const floor=Math.max(town.floor(you.x,you.y,you.z+.02),WATER-TALL*.62)
 if(you.vz>0||you.z>floor+.02){
  you.vz-=5.2*dt;const z=you.z+you.vz*dt
  if(you.vz>0&&town.solid(you.x,you.y,z+TALL*.8,z+TALL))you.vz=0;else you.z=z
  if(you.z<=floor){if(you.vz<-1)floor<WATER-.05?play('splash',{gap:.4}):play('step',{kind:tread(you.x,you.y,floor),v:1.4});you.z=floor;you.vz=0}
 }else{you.z=floor;you.vz=0}
 you.air=you.z>floor+.05&&(you.vz>.2||you.z>floor+.12);you.show=lerp(you.show,you.z,Math.min(1,dt*(you.air?40:16)))
}
const SPRING=2.75 // the jump of the lava game: up to the eaves, or two tiles and a half at a run
const jump=()=>{if(!still()&&!afloat()&&(you.vz==0||you.swim)){you.vz=you.swim?1:role()=='dodge'?SPRING:1.72;play(you.swim?'paddle':'hop',{v:.6})}}

// --- what one hears --------------------------------------------------------------------------------------------------
const side_=(x,y)=>{const d=Math.hypot(x-you.x,y-you.y);return d<.2?0:Math.sin(Math.atan2(y-you.y,x-you.x)-cam.yaw)*Math.min(1,d/2)*.85}
const heard=(x,y,far)=>{const d=Math.hypot(x-you.x,y-you.y);return d>far?null:{v:(1-d/far)**1.4,pan:side_(x,y)}}
// what is underfoot, for the sound of it
function tread(x,y,z){
 if(town.bridge(x,y)>=0||z>Math.max(0,town.ground(x,y))+.08)return 'wood';const i=at(Math.floor(x),Math.floor(y));if(i<0)return 'grass'
 if(s.roads[i]&&Math.max(Math.abs(x%1-.5),Math.abs(y%1-.5))<.52&&(Math.abs(x%1-.5)<.3||Math.abs(y%1-.5)<.3))return ['earth','earth','gravel','stone'][R.gradeAt(s,i)];return s.t[i]=='T'?'leaves':crops_.has(i)?'earth':'grass'
}
setInterval(()=>{if(s&&town&&here&&!curtain&&!away&&!document.hidden)surround(round(s,{x:you.x,y:you.y,r:9,close:.95,pan:side_}))},350)

// --- the others -----------------------------------------------------------------------------------------------
const said=(a)=>{const l=[];for(const k of a)l.push(k);return l[Math.floor(Math.random()*l.length)]}
// something to say, mostly about how things are where they live
function words(w){
 const k=s.isle[w.from],I=s.isles[k];if(!I)return 'Good day!'
 const tier={settler:0,townsperson:1,merchant:2}[w.kind],l=['Good day to you!','Fine weather for a walk.','Mind the carts.','You are new here, aren’t you?','Lovely roofs on this street.'],need=[]
 for(const [a,o] of Object.entries(s.b))if(o.n=='house'&&s.isle[a]==k){const m=o.st?.match(/[Ww]ants (.+)/);if(m)need.push(...m[1].split(', '))}
 for(const g of new Set(need))l.push('If only we had '+g+' here.','They say '+g+' is on its way. They always say that.')
 if(!need.length)l.push('We want for nothing in '+I.name+'.','Everyone here has had their supper.')
 const most=Object.entries(I.stock||{}).filter(([g])=>goods[g]).sort((a,b)=>b[1]-a[1])[0];if(most?.[1]>20)l.push('The stores are full of '+goods[most[0]].name.toLowerCase()+'.')
 if(s.log?.[0])l.push('Did you hear? '+s.log[0].m+'.','Did you hear? '+s.log[0].m+'.')
 if(tier==2)l.push('Business is business.');if(tier==0)l.push('Up with the sun, down with the sun.');if(you.swim)l.push('You are dripping wet!')
 return said(l)
}
const lookOf=w=>worn(folkOf(s.isle[w.home??w.path[0]]),w.kind||'settler',w.seed,own,w.trade)
// May the person of a house come out? Not before every stride of theirs is built: that is done while they are inside
function dressed(w){
 const [x,y]=xy(w.home);if(Math.hypot(x-you.x,y-you.y)>FAR*.8)return null
 const look=lookOf(w);if(strides.has(look.key))return true
 let all=true;for(let p=-1;p<=POSES;p++){const q=body(look,p);if(!q.ready&&!q.bad){all=false;scene.put(q,x+.5,y+.5,0,0,1,.5)}}
 if(all)strides.add(look.key);return all
}
function folk(dt){
 life.step(s,dt,dressed);const now=performance.now()
 const show=(id,x,y,face,look,going)=>{
  let p=spots.get(id);if(!p||Math.hypot(p.x-x,p.y-y)>2.5){p={x,y,face,phase:hash(+String(id).replace(/\D/g,'')||1),seen:now};spots.set(id,p)}
  const ox=p.x,oy=p.y;p.x=lerp(p.x,x,Math.min(1,dt*5));p.y=lerp(p.y,y,Math.min(1,dt*5));const v=Math.hypot(p.x-ox,p.y-oy)/Math.max(dt,.001);p.seen=now
  p.face=turnTo(p.face,face,dt*7);p.phase=(p.phase+v*dt*4.1)%1;p.z=town.bridge(p.x,p.y)>=0?DECK:Math.max(0,town.ground(p.x,p.y));p.moving=v>.06;return p
 }
 for(const w of life.walkers){if(w.in)continue
  const [ax,ay]=xy(w.from),[bx,by]=xy(w.to);if(Math.hypot(ax-you.x,ay-you.y)>FAR*.75)continue
  const dx=bx-ax,dy=by-ay,look=lookOf(w),p=show(w.id,w.x+.5,w.y+.5,dx||dy?Math.atan2(dy,dx):0),d=Math.hypot(p.x-you.x,p.y-you.y)
  if(d<.5&&!you.swim){w.held=.3;p.face=turnTo(p.face,Math.atan2(you.y-p.y,you.x-p.x),dt*14);if(talk.who!=w.id&&now>talk.next){talk.who=w.id;talk.text=words(w);talk.till=now+4200;talk.next=now+5200;bubble(talk.text)}}
  stand_(look,p.moving?Math.floor(p.phase*POSES)%POSES:-1,p.x,p.y,p.z,p.face)
 }
 for(const c of life.carts){
  const [ax,ay]=xy(c.path[c.k]),[bx,by]=xy(c.path[Math.max(0,Math.min(c.path.length-1,c.k+c.dir))]),f=c.wait>0?0:c.f;if(Math.hypot(ax-you.x,ay-you.y)>FAR*.75)continue
  const dx=bx-ax,dy=by-ay,p=show('c'+c.id,ax+.5+dx*f-dy*.13,ay+.5+dy*f+dx*.13,dx||dy?Math.atan2(dy,dx):0)
  scene.put(prop('cart/'+(c.dir>0),F.cart(c.dir>0?'earth':null)),p.x,p.y,p.z,p.face,1,.5);stand_(lookOf(c),p.moving?Math.floor(p.phase*POSES)%POSES:-1,p.x-Math.cos(p.face)*.14,p.y-Math.sin(p.face)*.14,p.z,p.face)
 }
 if(spots.size>200)for(const [k,p] of spots)if(now-p.seen>5000)spots.delete(k)
}
// --- other players out walking (crowd.mjs) --------------------------------------------------------------------------
const self_='w'+Math.random().toString(36).slice(2,12).padEnd(8,'0'),mates=new Map() // id → {name, look, at: as last heard, and where they are drawn}
let told={},telling=false,toldAt=0
function meet(e){
 const m=JSON.parse(e.data)
 if(m.who){
  for(const [id,w] of Object.entries(m.who)){if(id==self_)continue;const p=mates.get(id);if(!p&&!curtain)hint(w.name+' is out walking too. Go to… takes you there');if(!p||nameOf(p.look)!=nameOf(w.look)||p.name!=w.name)mates.set(id,{...p,...w})}
  for(const [id,p] of mates)if(!m.who[id]){p.tag?.remove();mates.delete(id)}
 }
 if('game' in m)referee(m.game)
 if(m.flock)strays=m.flock
 for(const [id,at] of Object.entries(m.at)){const p=mates.get(id);if(p)p.at=at}
}
// says where you are when that has changed, one message at a time
async function tell(now){
 if(telling||now-toldAt<100||!s)return
 const at=[you.x,you.y,you.show,you.face,form>=0&&!game?.lit?3+form:you.air?2:you.pace>.12?1:0].map(v=>Math.round(v*100)/100),look=mine(),name=mineName||s.co[me]?.name||'Somebody',out={id:self_}
 if(told.at!=at.join())out.at=at;if(told.who!=name+nameOf(look))out.who={name,look};if(!out.at&&!out.who)return
 telling=true;toldAt=now;const mark={at:at.join(),who:name+nameOf(look)},t=told
 try{const r=await ask('walk',{method:'POST',body:JSON.stringify(out)});if(r.ok&&told===t)told=mark}catch{}
 telling=false
}
// whether a head can be seen from yours, past walls and hills
function sight(p){
 const z0=you.show+TALL*.9,z1=p.z+TALL*.9,d=Math.hypot(p.x-you.x,p.y-you.y),n=Math.ceil(d/.12)
 for(let k=1;k<n;k++){const f=k/n,x=lerp(you.x,p.x,f),y=lerp(you.y,p.y,f),z=lerp(z0,z1,f);if(z<town.ground(x,y)||town.solid(x,y,z-.02,z+.02))return false}
 return true
}
function company(dt,now){
 for(const [id,p] of mates){
  if(!p.at)continue;const [x,y,z,face,how]=p.at
  if(p.x==null||Math.hypot(p.x-x,p.y-y)>3)Object.assign(p,{x,y,z,face,phase:0,v:0})
  const ox=p.x,oy=p.y,k=Math.min(1,dt*9);p.x=lerp(p.x,x,k);p.y=lerp(p.y,y,k);p.z=lerp(p.z,z,Math.min(1,dt*14));p.face=turnTo(p.face,face,dt*10)
  // somebody coming up behind you can be heard
  const ph=p.phase,v=Math.hypot(p.x-ox,p.y-oy)/Math.max(dt,.001);p.v=lerp(p.v,v,Math.min(1,dt*8));p.phase=(p.phase+v*dt*(p.v>1.5?2.6:4.1))%1
  if(p.v>.15&&how<2&&(ph<.5)!=(p.phase<.5)){const h=heard(p.x,p.y,5);if(h)play('step',{kind:tread(p.x,p.y,p.z),v:h.v*(p.v>1.5?.9:.5),pan:h.pan,key:'step'+id,gap:.12})}
  vessel(id,p.x,p.y,p.z,p.face)
  if(how>=3)scene.put(shape(how-3),p.x,p.y,p.z,p.face,how-3<BEASTS?1:.82,.6);else stand_(game?.shots&&game.phase=='play'&&game.players[id]?armed(p.look,tube(id)):p.look,how==2?POSES:how==1||p.v>.15?Math.floor(p.phase*POSES)%POSES:-1,p.x,p.y,p.z,p.face)
  // their name, near by and in plain sight only: a good hiding place stays one
  const d=Math.hypot(p.x-you.x,p.y-you.y);if(!(now-p.looked<150)){p.looked=now;p.seen=d<6&&!secret(id)&&sight(p)}const q=p.seen&&scene.spot(p.x,p.y,p.z+TALL+.04)
  if(!q){p.tag?.remove();p.tag=null;continue}
  if(!p.tag||p.tag.textContent!=p.name){p.tag?.remove();p.tag=document.createElement('div');p.tag.className='tag';p.tag.innerHTML='<b>'+esc(p.name)+'</b>';$('land').append(p.tag)}
  p.tag.style.transform='translate('+Math.round(q[0]*view.clientWidth)+'px,'+Math.round(q[1]*view.clientHeight)+'px)'
 }
}
// --- games -----------------------------------------------------------------------------------------------------------
// The server is the referee (games.mjs) and says what is on; here is what you see of it, and what holds you back.
let game=null,ends=0,holdTill=0,form=-1,edged=0,sinks=new Map(),risen=0,litAt=0,strays=[]
// from BEASTS on they are animals, of the size of those in the fields
const SHAPES=['barrel','crate','hay','sacks','bush','haystack','pumpkins','stump','applebaskets','scarecrow','sheep','pig'],BEASTS=10,shape=k=>prop('shape/'+k,m=>{const n=SHAPES[k],T={...plainThings,...moreThings}[n];F.animals[n]?F.animals[n](m):T.make(m,0,0,T.mat)})
const role=()=>game?.players[self_]?.role,plays=()=>!!role()&&(game.phase=='hide'||game.phase=='play'),chases=()=>role()=='it'||role()=='seek'
const still=()=>plays()&&(chases()||role()=='race')&&(game.phase=='hide'||(game.kind=='tag'||!!game.way)&&performance.now()<holdTill)
// somebody in hiding is not given away by their name
const hides=g=>g?.kind=='hide'||g?.kind=='sardines',secret=id=>hides(game)&&game.phase!='over'&&game.players[id]?.role=='hide'
async function order(m){try{const r=await ask('walk',{method:'POST',body:JSON.stringify({id:self_,game:m})});if(!r.ok)hint(await r.text())}catch{hint('The server did not answer')}}
// the sounds of a game: from how it was to how it is
function noises(was,g){
 if(!g)return;const n=(q,r)=>Object.values(q.players).filter(p=>p.role==r).length,it=q=>Object.keys(q.players).find(id=>q.players[id].role=='it')
 if(!was||was.n!=g.n)return play('tick',{gap:1});if(g.phase!=was.phase)return play(g.phase=='over'?'ending':g.way||g.kind=='lava'?'tick':'whistle')
 if(g.phase!='play')return;if(g.kind=='tag'&&it(g)!=it(was)||g.kind=='hide'&&n(g,'hide')<n(was,'hide'))play('caught');if(g.way){const p=g.players[self_],q=was.players[self_];if(g.said=='Go!'&&was.said!='Go!')play('whistle');if(p&&q&&p.gate>q.gate)play('found');if(p&&q&&p.back>q.back)play('no')}
 if(g.marks){const p=g.players[self_],q=was.players[self_];if(p&&q){const d=p.score-q.score;if(p.back>q.back){play('no');hint('Mind the houses! A point off')}else if(d>0){play('found');hint(d>1?'Bullseye! Two points':'Hit! One point')}}}
 if(g.kind=='sardines'&&n(g,'hide')>n(was,'hide')||g.pic&&g.pic.n>was.pic.n||g.kind=='flock'&&g.said!=was.said)play('found');if(g.kind=='lava'){if((g.players[self_]?.back||0)>(was.players[self_]?.back||0)){play('no');play('splash',{v:.7})}else if(g.soon.join()!=was.soon.join())play('tick',{v:.6});if(g.said=='It burns!'&&was.said!=g.said)play('whistle')}if(g.pigs.length<was.pigs.length){play('found');call('pig',{wait:.2})}
 // the light can be heard as well, from where it stands
 if(g.lit&&!was.lit)for(const [x,y] of sought().slice(0,6)){const d=Math.hypot(x-you.x,y-you.y);play('light',{v:Math.max(.25,1-d/26),pan:side_(x,y),key:'light'+x+y})}
}
function referee(g){
 const was=game,now=performance.now();game=g;noises(was,g);if(g){ends=now+g.left;holdTill=now+g.hold;
  if(g.shots)volleys(was,g,now);if(g.marks)flying=now-g.clock;if(g.beast){const b=g.beast;b.t0=now-b.ago;b.hurt=b.hurt==null?-1e9:now-b.hurt;for(const q of b.spits)q.t0=now-q.ago}
  if(g.phase=='over'){if(was?.phase!='over')risen=now}else{litAt=now-(g.age||0);sinks.clear();for(const [a,t] of Object.entries(g.sunk||{}))sinks.set(+a,now-t*1e3)}}else sinks.clear()
 if(!g||g.n!=was?.n)strays=[];if(!g?.pic)$('photo').className=''
 if(!g||role()!='hide'||!hides(g)||g.phase=='over')form=-1
 if(g&&!was&&!g.players[self_]&&!curtain)hint(g.said+': '+kinds[g.kind].name+'. Press J to join')
 // off to the hall when it begins, or when you come in late
 if(plays()&&here&&!(was?.n==g.n&&was.players[self_]&&was.phase!='gather')&&(g.way||g.kind=='lava'||Math.hypot(you.x-g.hall.x,you.y-g.hall.y)>4)){frames=0;if(g.kind=='sail')launch();else drop(hallTile(g));if(g.kind=='race')cam.yaw=you.face=Math.atan2(g.way.points[0][1]-you.y,g.way.points[0][0]-you.x)}
 // over the flags: back to the last gate, or to the hall
 else if(plays()&&g.way&&was?.n==g.n&&g.players[self_].back>(was.players[self_]?.back||0)){const q=g.players[self_].gate,boat=g.kind=='sail';if(boat)launch();else{const [x,y]=q?g.way.points[q-1]:xy(start(s,hallTile(g))).map(v=>v+.5);Object.assign(you,{x,y,vz:0});you.z=you.show=town.floor(x,y,.5)}hint('You crossed the '+(boat?'floats':'flags')+': back to '+(q?(boat?'buoy ':'gate ')+q:'the start'))}
 // burnt: onto the nearest ground that is left
 else if(plays()&&g.kind=='lava'&&was?.n==g.n&&(g.players[self_].back||0)>(was.players[self_]?.back||0)){const r=g.players[self_],l=[...g.safe.filter(i=>!g.soon.includes(i)).map(i=>xy(i).map(v=>v+.5)),...perches()].sort((p,q)=>Math.hypot(p[0]-you.x,p[1]-you.y)-Math.hypot(q[0]-you.x,q[1]-you.y))[0];if(r.role=='out')hint('Ouch! You are out. The lava does nothing to you now');else if(l){Object.assign(you,{x:l[0],y:l[1],vz:0});you.z=you.show=l[2]??town.floor(l[0],l[1],.5);hint('Ouch! '+(r.lives>1?r.lives+' lives left':'This is your last life'))}}
 // ashore again after a boat race, and off the roofs before the houses are back
 else if((was?.kind=='sail'||was?.kind=='lava'||was?.shots)&&was.phase=='play'&&was.players[self_]&&!plays()&&here&&(was.kind=='sail'||you.z>.05||town.D.occ[at(Math.floor(you.x),Math.floor(you.y))]>=0)){frames=0;drop(hallTile(was))}
 board()
}
// how deep the house at a has sunk in a game of lava; when that is over they all come up again
const sunk=a=>{const t=sinks.get(a);if(t==null||!game?.rate)return 0;const now=performance.now(),over=game.phase=='over';return Math.max(0,((over?risen:now)-t)/1e3)*game.rate*(over?Math.max(0,1-(now-risen)/2500):1)}
// the tops of the houses that still stand out of the lava: [x, y, height]
function perches(){
 const l=[],been=new Set(),{x,y}=game.hall,R=game.ring-.5
 for(let b=Math.floor(y-R);b<=y+R;b++)for(let a=Math.floor(x-R);a<=x+R;a++){
  const o=town.D.occ[at(a,b)]??-1;if(o<0||been.has(o))continue;been.add(o);const [w,h]=size(s.b[o].n,s.b[o].rot),[p,q]=xy(o);let best=null
  for(let u=.1;u<w;u+=.13)for(let v=.1;v<h;v+=.13){if(Math.hypot(p+u-x,q+v-y)>R)continue;const f=town.floor(p+u,q+v,9);if(f>.6&&f>(best?.[2]??0)+.02&&town.room(p+u,q+v,f))best=[p+u,q+v,f]}
  if(best)l.push(best)
 }
 return l
}
const hallTile=g=>at(Math.floor(g.hall.x),Math.floor(g.hall.y))
// to the start of a boat race, side by side, or back to the last buoy, with the bow toward the next one
function launch(){
 const w=game.way,k=game.players[self_].gate,l=Object.keys(game.players).sort(),n=(l.indexOf(self_)-(l.length-1)/2)*(k?0:.75),[x,y]=k?w.points[k-1]:w.start,q=w.points[k]||w.points.at(-1),f=Math.atan2(q[1]-y,q[0]-x)
 Object.assign(you,{x:x-Math.sin(f)*n,y:y+Math.cos(f)*n,face:f,knots:0,vz:0,pace:0,z:WATER,show:WATER});cam.yaw=f
}
function edge(){
 if(game?.den&&plays()&&role()=='hide'){const [x,y]=game.den,d=Math.hypot(you.x-x,you.y-y);if(d>DEN){you.x=x+(you.x-x)*DEN/d;you.y=y+(you.y-y)*DEN/d}return}
 const L=plays()&&game.ring;if(!L)return;const h=game.hall,d=Math.hypot(you.x-h.x,you.y-h.y);if(d<L-.2)return
 const q=(L-.2)/d;you.x=h.x+(you.x-h.x)*q;you.y=h.y+(you.y-h.y)*q;const now=performance.now();if(now-edged>4000){edged=now;hint('That is as far as this game goes')}
}
// what the seekers look for: [x, y, height] of each
const sought=()=>!game||game.phase!='play'?[]:game.way?game.way.points.slice(game.players[self_]?.gate??0,(game.players[self_]?.gate??0)+1):game.pic?[game.pic.at.slice(0,2)]:game.fold?strays.filter(q=>!q[3]).map(q=>q.slice(0,2)):game.kind=='tag'||hides(game)?Object.keys(game.players).filter(id=>game.players[id].role==(game.kind=='tag'?'run':'hide')).map(id=>id==self_?[you.x,you.y,you.show]:mates.get(id)?.at).filter(Boolean):game.pigs
const onLand=(x,y)=>Math.max(WATER,town.ground(x,y))
const gilt=(kind,mat)=>m=>F.animals[kind](new Proxy(m,{get:(o,k)=>k=='ball'?(x,y,z,r,c,q)=>o.ball(x,y,z,r,c==mat?'gold':c,q):k=='bar'?(a,b,c,...q)=>o.bar(a,b,c==mat?'gold':c,...q):typeof o[k]=='function'?o[k].bind(o):o[k],set:(o,k,v)=>{o[k]=v;return true}}))
const goldPig=()=>prop('goldpig',gilt('pig','rose')),goldSheep=()=>prop('goldsheep',gilt('sheep','lime')),flock_=[]
// the sheep of a game: golden, so that nobody takes them for those of a farm
function shepherd(t,dt){
 if(!strays.length||game?.phase!='play'){flock_.length=0;return}
 strays.forEach(([x,y,f,home],k)=>{const b=flock_[k]??={x,y,f,v:0},u=b.x,v=b.y,q=Math.min(1,dt*7);b.x=lerp(b.x,x,q);b.y=lerp(b.y,y,q);b.f=turnTo(b.f,f,dt*9);b.v=lerp(b.v,Math.hypot(b.x-u,b.y-v)/Math.max(dt,.001),q)
  if(b.v>.6&&hash(k,Math.floor(t))<.12){const h=heard(b.x,b.y,8);if(h)call('sheep',{v:h.v,pan:h.pan,gap:1.2})}
  if(Math.hypot(b.x-you.x,b.y-you.y)<FAR)scene.put(goldSheep(),b.x,b.y,onLand(b.x,b.y)+(b.v>.4?Math.abs(Math.sin(t*9+k))*.05:0),b.f,.95,.6)})
}
// the picture everybody looks for: taken here, from the spot the server names, and kept until the next one
let taken='',tries=0,film=null
function develop(t){
 const g=game,q=g?.pic;if(!q||g.phase!='play'){if(taken){taken='';$('photo').hidden=true}return}
 const key=g.n+'/'+q.n;if(taken==key||curtain)return;const [x,y,yaw]=q.at;if(film?.key!=key){film={key,l:lying(x,y)};tries=0;$('photo').hidden=true}
 scene.look({eye:[x,y,town.floor(x,y,.5)+TALL*1.05],yaw,pitch:.03,time:t%3600,fov:levels[g.level].lens});scene.mow(x,y)
 if(scenery(film.l,x,y,t)+(scene.queue.length?1:0)&&tries++<240){for(const m of scene.now.values())m.list.length=0;scene.now.clear();scene.puffs.length=0;scene.work(25);return}
 scene.paint();const c=$('photo'),k=Math.max(c.width/view.width,c.height/view.height),w=view.width*k,h=view.height*k;c.getContext('2d').drawImage(view,(c.width-w)/2,(c.height-h)/2,w,h);c.hidden=false;taken=key;film=null
}
// --- fireworks: rockets fly here, by the rule every browser shares (flown, games.mjs), and burst on the walls each has. The
// one who fired tells the server what was hit; the server says what comes down (sinks)
const rockets=[],bits=[],SPARKS=[[0xffb52e,0xffe45c],[0x4fc3ff,0xe8fbff],[0xd77bff,0xffb0ec],[0x74f060,0xf4ff8a],[0xff4d4d,0xffd36b]];let firedAt=0,lastShot='',shove=null
const arming=()=>plays()&&!!game.shots
const aim=()=>{const yaw=cam.yaw,p=Math.max(-1.3,Math.min(1.4,cam.pitch+(cam.eyes?.07:.3))),c=Math.cos(yaw),q=Math.sin(yaw);return [you.x+c*.08-q*.05,you.y+q*.08+c*.05,you.show+TALL*.98,yaw,p]}
const struck=(x,y,z)=>z<onLand(x,y)||town.solid(x,y,z-.015,z+.015)
// or somebody in the game, though not whoever fired
const bumped=(by,x,y,z)=>!!game?.shots&&Object.keys(game.players).some(id=>{const q=id==by?null:id==self_?{x:you.x,y:you.y,z:you.show}:mates.get(id);return q?.x!=null&&Math.hypot(q.x-x,q.y-y)<.11&&z>q.z&&z<q.z+TALL*1.1})
const lofty=()=>you.z>1&&s.b[town.D.occ[at(Math.floor(you.x),Math.floor(you.y))]]?.n=='tower' // up on a firework tower one loads faster
function fire(){
 const now=performance.now();if(!arming()||now<holdTill||now-firedAt<levels[game.level].boom.load*(lofty()?LOFTY:1)*1e3)return
 firedAt=now;const way=aim();you.face=way[3];rockets.push({way,t0:now,t:0,mine:true,by:self_,c:coat(),wind:game.wind});play('whoosh');order({do:'fire',way})
}
// what is new since the last word from the server: rockets of the others, and houses on their way down
// --- flying targets (targets.mjs): when the game's clock stood at nought here; those that burst here before the server says so; houses that were hit and shake
let flying=0;const popped=new Map(),shook=new Map(),SHAKE=900
const markAt=(m,when)=>{const t=(when-flying)/1e3;return flies(m,t)&&!(performance.now()-(popped.get(game.n+'/'+m.n)??-1e9)<1500)?whereis(m,t):null}
// has a rocket on its way from q to p at that moment gone through a target? {m, bull}
const pinned=(q,p,when)=>{if(game?.phase!='play'||!game.marks)return null;for(const m of game.marks){const c=markAt(m,when);if(!c||Math.abs(c[0]-p[0])>1||Math.abs(c[1]-p[1])>1)continue;const d=passed(q,p,c);if(d!=null&&d<=m.r)return {m,bull:d<=m.r*BULL}}return null}
function pop(m,x,y,z){popped.set(game.n+'/'+m.n,performance.now());if(popped.size>60)popped.delete(popped.keys().next().value);for(let k=0;k<12;k++)flung(k%2?'red':'white',x,y,z,1.8,1.2+Math.random()*1.6,1.5+Math.random()*.6,1)}
function balloons(){
 const now=performance.now();if(!game?.marks||game.phase!='play')return
 for(const m of game.marks){const c=markAt(m,now);if(!c||c[3]<=0||Math.hypot(c[0]-you.x,c[1]-you.y)>FAR)continue
  // its face is turned to whoever looks, each on their own screen
  const dx=c[0]-you.x,dy=c[1]-you.y,k=Math.max(-2,Math.min(6,Math.round(Math.atan2(c[2]-you.show-TALL,Math.hypot(dx,dy)||.01)/.2)));scene.put(prop('target/'+k,target(k*.2)),c[0],c[1],c[2],Math.atan2(dy,dx),m.r/.5*c[3],1.6)}
}
function volleys(was,g,now){
 for(const q of g.shots){const key=g.n+'/'+q.n;if(q.n<=(+lastShot.split('/')[1]||0)&&lastShot.startsWith(g.n+'/'))continue;lastShot=key;if(q.by==self_||q.ago>1500)continue;rockets.push({way:q.way,by:q.by,c:tube(q.by),t0:now-q.ago,t:0,wind:q.calm?undefined:g.wind});const h=heard(q.way[0],q.way[1],16);if(h)play('whoosh',{v:h.v,pan:h.pan,key:'w'+q.by})}
 if(was?.n==g.n&&g.phase=='play')for(const a of Object.keys(g.sunk||{}))if(!(a in (was.sunk||{}))&&s.b[a])rubble(+a)
}
const flung=(kind,x,y,z,v,up,life,size)=>{if(bits.length>420)bits.shift();const a=Math.random()*6.283,f=v*(.3+Math.random()*.7);bits.push({kind,x,y,z,u:Math.cos(a)*f,v:Math.sin(a)*f,w:up,life,t:0,size,turn:a,spin:(Math.random()-.5)*14})}
function rubble(a){
 const o=s.b[a],[w,h]=size(o.n,o.rot),[x,y]=xy(a),d=Math.hypot(x+w/2-you.x,y+h/2-you.y);if(d>FAR)return
 for(let k=0;k<5+w*h*4;k++)flung(['plank','tile','brick'][k%3],x+Math.random()*w,y+Math.random()*h,.3+Math.random()*.8,1.7,1.2+Math.random()*2,1.6+Math.random(),1)
 const q=heard(x+w/2,y+h/2,18);if(q)play('down',{v:q.v*1.3,pan:q.pan,key:'down'+a})
}
function blast(r,x,y,z){
 const l=SPARKS[Math.floor(hash(Math.round(r.way[3]*999),Math.round(r.way[0]*99))*SPARKS.length)],d=Math.hypot(x-you.x,y-you.y,z-you.show-TALL/2),z0=Math.max(z,onLand(x,y)+.08)
 bits.push({kind:'flash',x,y,z:z0,life:.28,t:0,size:1.5,c:l[0]})
 for(let k=0;k<96;k++){const h=1-1.55*(k+.5)/96,e=k*2.39996,q=Math.sqrt(1-h*h),v=(k%4?3.1:1.7)*(.9+Math.random()*.2);bits.push({kind:'spark',c:l[k%3?0:1],x,y,z:z0,u:Math.cos(e)*q*v,v:Math.sin(e)*q*v,w:h*v*.95+.5,life:.75+Math.random()*.55,t:0,size:.075+Math.random()*.05,turn:0,spin:0})}
 for(let k=0;k<7;k++)flung('smoke',x,y,z0,.55,.35+Math.random()*.3,1.3,.5);const h=heard(x,y,24);if(h)play('burst',{v:h.v,pan:h.pan,gap:.05})
 // who stands too near is thrown off their feet, and nothing worse
 if(arming()&&d<ROCKET.blast){const k=1-d/ROCKET.blast,n=Math.hypot(you.x-x,you.y-y)||1;you.vz=.8+1.5*k;shove={x:(you.x-x)/n*3.4*k,y:(you.y-y)/n*3.4*k,till:performance.now()+500}}
 const c=Math.cos(r.way[3])*.12,q=Math.sin(r.way[3])*.12,home=()=>{for(const [u,v] of [[0,0],[c,q],[-q,c],[q,-c]]){const a=town.D.occ[at(Math.floor(x+u),Math.floor(y+v))]??-1;if(a>=0&&!sinks.has(a))return {a,at:[x+u,y+v]}}}
 if(game?.marks){if(r.pin)pop(r.pin.m,x,y,z);else{const o=home();if(o)shook.set(o.a,performance.now())}}
 if(!r.mine)return;if(r.pin)return order({do:'burst',yaw:r.way[3],mark:r.pin.m.n,bull:r.pin.bull});if(r.gore)return order({do:'burst',yaw:r.way[3],face:r.gore=='face'});if(game?.kind!='boom'&&!game?.marks)return;const o=home();if(o)order({do:'burst',...o,yaw:r.way[3]})
}
const things3={plank:m=>m.box(-.1,-.018,.1,.018,-.6,.8,'wood',{lay:'flat'}),tile:m=>m.box(-.045,-.035,.045,.035,-.4,.6,'clay',{lay:'flat'}),brick:m=>m.box(-.04,-.03,.04,.03,-1,1.2,'stone',{lay:'flat'}),red:m=>m.box(-.07,-.05,.07,.05,-.4,.6,'apple',{lay:'flat'}),white:m=>m.box(-.06,-.05,.06,.05,-.4,.6,'lime',{lay:'flat'})}
const tube=id=>id==self_?coat():id=='tower'?'apple':id=='folk'?'gold':mates.get(id)?.look?.topC||'apple' // whose launcher: your company's color, theirs as they are dressed
function fireworks(dt,t){
 const now=performance.now(),gone=[]
 for(const r of rockets){
  const to=Math.min(ROCKET.last,(now-r.t0)/1e3);let p=null,hit=false;while(r.t<to&&!hit){const o=p||flown(r.way,r.t,r.wind);r.t=Math.min(to,r.t+.007);p=flown(r.way,r.t,r.wind);hit=!!(r.pin=pinned(o,p,r.t0+r.t*1e3))||struck(...p)&&r.t>.02||bumped(r.by,...p)||(r.gore=gored(...p))||p[0]<1||p[1]<1||p[0]>W-1||p[1]>H-1}
  if(!p)p=flown(r.way,r.t,r.wind);if(hit||r.t>=ROCKET.last){gone.push(r);blast(r,...p);continue}
  const b=flown(r.way,Math.max(0,r.t-.03),r.wind);const k=Math.round(Math.atan2(p[2]-b[2],Math.hypot(p[0]-b[0],p[1]-b[1])||1e-3)/.2);scene.put(prop('rocket/'+r.c+k,rocket(r.c,k*.2)),p[0],p[1],p[2],r.way[3],1,1)
  if(now-(r.trail||0)>28){r.trail=now;flung('smoke',b[0],b[1],b[2],.05,.02,.8,.16);bits.push({kind:'spark',c:0xffc23d,x:b[0],y:b[1],z:b[2],u:Math.random()*.4-.2,v:Math.random()*.4-.2,w:-.2,life:.4,t:0,size:.07,turn:0,spin:0})}
 }
 for(const r of gone)rockets.splice(rockets.indexOf(r),1)
 for(let k=bits.length;k--;){
  const b=bits[k];b.t+=dt;if(b.t>b.life){bits.splice(k,1);continue}const q=b.t/b.life
  if(b.kind=='smoke'){b.x+=b.u*dt;b.y+=b.v*dt;b.z+=b.w*dt;scene.puff(b.x,b.y,b.z,b.size*(.5+q),.4*(1-q));continue}
  if(b.kind=='flash'){scene.puff(b.x,b.y,b.z,b.size*(.5+q),(1-q)*.9,b.c);continue}
  const lit=b.kind=='spark';b.w-=(lit?2.4:5)*dt;if(lit){const d=1-dt*1.4;b.u*=d;b.v*=d}b.x+=b.u*dt;b.y+=b.v*dt;b.z+=b.w*dt;const g=onLand(b.x,b.y)+.015;if(b.z<g){b.z=g;b.w*=-.35;b.u*=.5;b.v*=.5;b.spin*=.4}b.turn+=b.spin*dt
  if(lit)for(let k=0;k<3;k++){const f=k*.022;scene.puff(b.x-b.u*f,b.y-b.v*f,b.z-b.w*f,b.size*(1-k*.25),(1-q*q)*(1-k*.3),b.c)}
  else scene.put(prop('bit/'+b.kind,things3[b.kind]),b.x,b.y,b.z,b.turn,b.size*Math.min(1,(1-q)*4),.3)
 }
 if(!arming())return
 if(cam.eyes){const p=cam.pitch+.02,c=Math.cos(cam.yaw),q=Math.sin(cam.yaw);const k=Math.max(0,1-(now-firedAt)/220)*.05;scene.put(prop('launcher/'+coat(),launcher(coat())),you.x+c*(.2-k)-q*.085,you.y+q*(.2-k)+c*.085,you.show+TALL*.72+Math.sin(p)*.1,cam.yaw,1,.2)}
 // the way a rocket would go
 const line=levels[game.level].boom.line;if(line&&now>holdTill-3e3){
  const w=aim(),dots=[];let p=null,pin=null;for(let k=1,u=0;u<Math.min(line,ROCKET.last);k++){
   const o=p||w;u+=.014;p=flown(w,u,game.wind);pin=pinned(o,p,now+u*1e3)
   // round where it comes down lies a ring; one that would hit a target gets it upright, before the target, and in green
   if(pin||struck(...p)||gored(...p)){const e=.14+k*.0016,c=Math.cos(w[3]),q=Math.sin(w[3]);for(let j=0;j<12;j++){const a=j*.5236+t*1.6,x=Math.cos(a)*e,y=Math.sin(a)*e;if(pin)scene.puff(p[0]-c*.12-q*x,p[1]-q*.12+c*x,p[2]+y,.09+k*.0012,1,0x3fd34a);else scene.puff(p[0]+x,p[1]+y,p[2]+.04,.08+k*.0012,1,0xff4a2a)}break}
   if(k%4==0&&k>5)dots.push([...p,.065+k*.0023])}
  for(const d of dots)scene.puff(...d,1,pin?0x3fd34a:0xff8a1f)}
}
// --- the sea serpent (serpent.mjs): drawn from what the server says it does. coil: what is shown of it, a little behind that
const coil={set:false,x:0,y:0,yaw:0,up:0,turn:0,gape:0,trail:[],way:'',mode:'',n:0,seen:0,head:null,bands:[]},GAP=1.02
const first=(key,make)=>{const m=prop(key,make);m.near=0;return m} // built before anything else that waits
const headOf=(up,turn,gape,mood)=>{const r=Math.ceil(up*4-.05)/4,k=r==1?Math.max(-4,Math.min(4,Math.round(turn/.35))):0,o=r==1?Math.round(gape*2)/2:0;return [first('serpent/'+[r,k,o,r==1?mood:0],F.serpentHead(r,k*.35,o||.12,r==1?mood:0)),r,k*.35]}
// has a rocket run into it? 'face', 'neck' or false
const gored=(x,y,z)=>{if(!coil.set||game?.phase!='play'||!game.beast||coil.sink>.6)return false;const a=coil.yaw+coil.turn,f=coil.up>.5?.42:.7;return Math.hypot(x-coil.x-Math.cos(a)*f,y-coil.y-Math.sin(a)*f,z-(.35+1.4*coil.up))<.62?'face':Math.hypot(x-coil.x,y-coil.y)<.42&&z<1.9*coil.up+.4&&'neck'}
// When it leaves as a friend everybody in the game sees its face, wherever they stand and whatever stands in between: for
// a few seconds the picture is taken from the shore in front of it
function goodbye(){
 const b=game?.beast;if(b?.mode!='calm'||!b.mood||!game.players[self_]||!coil.set||coil.up<.75)return null;const t=(performance.now()-b.t0)/1e3;if(t<1.2||t>7)return null
 const a=coil.yaw+.22*Math.sin(t*.5),d=3.5-t*.1;return {eye:[coil.x+Math.cos(a)*d,coil.y+Math.sin(a)*d,1.7],yaw:a+Math.PI,pitch:.02}
}
const spray=(x,y,z,n,v,up)=>{for(let k=0;k<n;k++){const a=Math.random()*6.283,f=v*(.25+Math.random()*.75);bits.push({kind:'spark',c:k%3?0x9fdcff:0xf2fcff,x,y,z,u:Math.cos(a)*f,v:Math.sin(a)*f,w:up*(.5+Math.random()*.7),life:.6+Math.random()*.6,t:0,size:.1+Math.random()*.09,turn:0,spin:0})}for(let k=0;k<n/8;k++)flung('smoke',x,y,z,v*.3,.25,1.1,.45)}
function serpent(_,t){
 const b=game?.beast,now=performance.now(),C=coil,dt=Math.min(.6,(now-(C.last||now))/1e3);C.last=now;if(!b||game.phase=='gather'){C.set=false;C.bands=[];return}
 const ago=(now-b.t0)/1e3,stays=b.mood?BYE:5,home=b.mode=='calm'&&ago>stays,far=home?b.speed*.9*(ago-stays):0,done=home&&far>long(b.way),[x,y,f,up]=home?[...along(b.way,far),b.mood&&!done?1:0]:whereabouts(b.mode=='calm'?{...b,mode:'up'}:b,ago)
 if(!C.set||C.game!=game.n||Math.hypot(x-C.x,y-C.y)>3){Object.assign(C,{set:true,game:game.n,x,y,yaw:f,up,turn:0,gape:0,sink:1,trail:[...Array(90)].map((_,k)=>[x-Math.cos(f)*k*.1,y-Math.sin(f)*k*.1]),n:0,seen:0,mode:b.mode})}
 C.x=x;C.y=y;C.yaw=turnTo(C.yaw,f,dt*(b.mode=='swim'||home?4:3));C.up=lerp(C.up,up,Math.min(1,dt*6));C.sink=lerp(C.sink,done||b.mode=='swim'&&(ago<.6||b.wave>1&&ago<2)?1:0,Math.min(1,dt*2.5))
 if(Math.hypot(x-C.trail[0][0],y-C.trail[0][1])>.1){C.trail.unshift([x,y]);if(C.trail.length>110)C.trail.pop()}
 const loud=(name,o)=>{const h=heard(x,y,34);if(h)play(name,{...o,v:h.v*(o?.v||1),pan:h.pan,gap:.3})}
 if(C.mode!=b.mode){C.mode=b.mode;if(b.mode=='up'||b.mode=='dive'){spray(x,y,.1,46,1.5,2);loud('splash',{size:1.8});if(b.mode=='up')loud('roar')}}
 // what it looks at: where it spits, else whoever is nearest
 let to=null,open=b.mood?.5:.1,q=b.spits.find(q=>(now-q.t0)/1e3<b.charge+q.fly);if(q){to=q.to;open=1}
 else if(b.mood&&!home)to=null // it smiles straight at whoever watches (goodbye)
 else{let d=11;for(const id of Object.keys(game.players)){const p=id==self_?you:mates.get(id);if(p?.x==null)continue;const e=Math.hypot(p.x-x,p.y-y);if(e<d){d=e;to=[p.x,p.y]}}}
 const hurt=(now-b.hurt)/1e3,ouch=hurt<.55?1-hurt/.55:0;if(ouch)open=.5;let r=to&&C.up>.6?Math.atan2(to[1]-y,to[0]-x)-C.yaw:0;r=Math.atan2(Math.sin(r),Math.cos(r));C.turn=lerp(C.turn,Math.max(-1.35,Math.min(1.35,r)),Math.min(1,dt*3.5));C.gape=lerp(C.gape,open,Math.min(1,dt*9))
 // the head: made in steps, and what lies between two steps by turning and sinking the whole of it
 const [m,made,bend]=headOf(C.up,C.turn,C.gape,b.mood);if(m.ready)C.head=[m,made,bend];else{scene.put(m,x,y,-40,0,1,.1);if(!C.head||made==1&&C.head[1]<1){const l=headOf(C.up,0,0,b.mood);if(l[0].ready)C.head=l;else scene.put(l[0],x,y,-40,0,1,.1)}}const [h,rise,k]=C.head||[m,made,bend]
 const bob=Math.sin(t*2.1)*.05,dive=C.sink*2.6+Math.max(0,rise-C.up)*1.6+ouch*.18;if(C.sink<.95)scene.put(h,x,y,WATER+bob-dive,C.yaw+(C.turn-k)*(rise==1?1:0)+Math.sin(hurt*34)*.16*ouch,1,2.8)
 if(C.up<.3&&frames%9==0)scene.put(headOf(1,((frames/9|0)%9-4)*.35,[0,1,.5][(frames/81|0)%3],(frames/81|0)%3==2?1:0)[0],x,y,-40,0,1,.1) // the bends it will need soon
 // its back, on the way the head has gone
 let n=0,d=0;for(let j=1;j<C.trail.length&&n<6;j++){const [ax,ay]=C.trail[j-1],[bx,by]=C.trail[j],l=Math.hypot(bx-ax,by-ay);d+=l;if(d<.95+n*GAP)continue
  n++;const u=.5+.5*Math.sin(t*2.6-n*1.15),face=Math.atan2(ay-by,ax-bx),z=WATER-C.sink*1.2;if(n==6)scene.put(first('serpent-tail',F.serpentTail(.8)),bx,by,z-.05+u*.1,face,1,1.2);else{const s=Math.round((.35+.65*u)*3)/3;scene.put(first('serpent-hump/'+s,F.serpentHump(s)),bx,by,z-.1+(.35+.65*u-s)*.42-(n==5?.12:0),face,n==5?.85:1,1.2)}
  if(C.sink<.3&&frames%4==n%4)scene.puff(bx+(Math.random()-.5)*.8,by+(Math.random()-.5)*.8,WATER+.03,.22,.35)}
 if(C.up>.3&&C.sink<.3)for(let j=0;j<5;j++){const a=t*.8+j*1.257;scene.puff(x+Math.cos(a)*.38,y+Math.sin(a)*.38,WATER+.04,.26,.4)}
 // its water: a ring where it will come down, then the jet, then a great splash
 const a=C.yaw+C.turn,mx=x+Math.cos(a)*.56,my=y+Math.sin(a)*.56,mz=WATER+.05+1.6*C.up
 for(const q of b.spits){
  const u=(now-q.t0)/1e3-b.charge,[p,o]=q.to,g=onLand(p,o)+.04
  if(q.n>C.n&&u>-b.charge){C.n=q.n;loud('roar',{v:.8})}
  if(u<q.fly)for(let j=0;j<20;j++){const e=j*.314+t*2,z=.45+.12*Math.sin(t*9);scene.puff(p+Math.cos(e)*z,o+Math.sin(e)*z,g+.05,.13,.95,0x58c4ff)}
  // aim here: gold sparks round its open mouth, closing in until the water comes
  if(u<0){const e=.42+.4*-u/b.charge,l=Math.atan2(you.y-my,you.x-mx);for(let j=0;j<14;j++){const k=j*.4488+t*2.4;scene.puff(mx-Math.sin(l)*Math.cos(k)*e+Math.cos(l)*.1,my+Math.cos(l)*Math.cos(k)*e+Math.sin(l)*.1,mz+Math.sin(k)*e,.14,1,0xffc23d)}}
  if(u<0){for(let j=0;j<3;j++)scene.puff(mx+(Math.random()-.5)*.2,my+(Math.random()-.5)*.2,mz+(Math.random()-.5)*.15,.16*(1+u/b.charge)+.05,.8,0x9fdcff);continue}
  if(u<q.fly+.35)for(let j=0;j<44;j++){const e=u/q.fly-j*.016;if(e<0||e>1)continue;const w=1+j*.02;scene.puff(lerp(mx,p,e)+(Math.random()-.5)*.09*w,lerp(my,o,e)+(Math.random()-.5)*.09*w,lerp(mz,g,e)+Math.sin(Math.PI*e)*.7,.2+e*.12,.8,j%3?0x8fd6ff:0xf4fdff)}
  if(u>=q.fly&&q.n>C.seen){C.seen=q.n;if(u<q.fly+1){spray(p,o,Math.max(g,Math.min(1.2,town.D.occ[at(Math.floor(p),Math.floor(o))]>=0?.9:0)),80,2.2,2.4);const h=heard(p,o,26);if(h)play('splash',{size:2,v:h.v*1.3,pan:h.pan});const e=Math.hypot(you.x-p,you.y-o);if(arming()&&e<1.25){const k=1-e/1.25,n=e||1;you.vz=.9+1.2*k;shove={x:(you.x-p)/n*3*k,y:(you.y-o)/n*3*k,till:now+500};hint('Splash! You are soaked')}}}
 }
 // the townspeople who help: they come running, stand by the shore, and go home when it has gone on
 const key=JSON.stringify(b.band);if(C.key!=key){C.key=key;for(const w of C.bands)w.back??=now;b.band.forEach((w,k)=>C.bands.push({w,t0:now,k,look:lookOf({home:game.hall.a,kind:'settler',seed:Math.round(w[2]*7+w[3]*13)+k*5})}))}
 for(let j=C.bands.length;j--;){const w=C.bands[j],[ax,ay,bx,by]=w.w,l=Math.hypot(bx-ax,by-ay),v=1.7,g=w.back?Math.max(0,1-(now-w.back)/1e3*v/l):Math.min(1,(now-w.t0)/1e3*v/l-w.k*.3);if(w.back&&g<=0){C.bands.splice(j,1);continue}if(g<0)continue
  const px=lerp(ax,bx,g),py=lerp(ay,by,g),run=g<1&&(!w.back||g>0),cheer=b.mode=='calm'&&b.mood&&!run;stand_(b.mode=='calm'?w.look:armed(w.look,'gold'),run?Math.floor(t*2.6*POSES)%POSES:cheer&&Math.sin(t*6+w.k*2)>0?POSES:-1,px,py,onLand(px,py)+(cheer?Math.max(0,Math.sin(t*6+w.k*2))*.12:0),run?Math.atan2(w.back?ay-by:by-ay,w.back?ax-bx:bx-ax):Math.atan2(y-py,x-px))}
}
// which ground burns; the land is painted anew only when that changes
let burning=''
function lava(){
 const g=game,on=g?.safe&&g.phase=='play',down=on?[...sinks.keys()].filter(a=>sunk(a)>0):[],key=on?g.n+'/'+g.safe.length+'/'+down.length+'/'+s.ver:'';if(key==burning)return;burning=key;if(!on)return scene.burn(null)
 const l=new Set(),safe=new Set(g.safe),gone=new Set(down),{x,y}=g.hall,R=g.ring;for(let b=Math.floor(y-R);b<=y+R;b++)for(let a=Math.floor(x-R);a<=x+R;a++){const i=at(a,b);if(i>=0&&!safe.has(i)&&!'~?='.includes(s.t[i])&&(town.D.occ[i]<0?Math.hypot(a+.5-x,b+.5-y)<R:gone.has(town.D.occ[i])))l.add(i)}
 scene.burn(l)
}
function toys(t,dt){
 lava();fireworks(dt,t);balloons();serpent(dt,t)
 if(!game||game.phase=='gather'||game.phase=='over')return
 for(const p of game.pigs)if(Math.hypot(p[0]-you.x,p[1]-you.y)<FAR)scene.put(goldPig(),p[0],p[1],p[2]??onLand(p[0],p[1]),hash(Math.round(p[0]*9),Math.round(p[1]*9))*6.28,levels[game.level].big,.5)
 for(const [id,p] of Object.entries(game.players)){ // a golden ball over whoever chases, the pig over whoever hides it
  const chase=p.role=='it'||p.role=='seek'&&game.kind=='hide',pig=game.kind=='stash'&&game.phase=='hide'&&p.role=='hide';if(!chase&&!pig||id==self_&&cam.eyes)continue
  const q=id==self_?{x:you.x,y:you.y,z:you.show,face:you.face}:mates.get(id);if(q?.x==null)continue
  if(pig)scene.put(goldPig(),q.x,q.y,q.z+TALL+.02,q.face,.7,.5);else scene.put(prop('mark',m=>m.ball(0,0,0,.045,'flame')),q.x,q.y,q.z+TALL+.24+Math.sin(t*4)*.015,0,1,.5)
 }
 if(game.way)track(t)
 if(game.fold&&game.phase=='play'){const [x,y,r]=game.fold;scene.put(prop('fold/'+r,F.fold(r)),x,y,onLand(x,y),0,1,2.2)}
 if(game.soon&&Math.sin(t*11)>-.2)for(const i of game.soon){const [x,y]=xy(i);scene.put(prop('ember',F.ember),x+.5,y+.5,onLand(x+.5,y+.5),0,1,1)}
 if(game.lit||game.way&&levels[game.level].guide=='light'&&role()=='race')for(const [x,y,z] of sought())if(Math.hypot(x-you.x,y-you.y)<FAR*1.5){ // a pillar of light, from over their head up into the sky
  const g=(z??onLand(x,y))+TALL+.12;scene.put(prop('light',m=>m.bar([0,0,0],[0,0,9*PX],'glow',4,3.2)),x,y,g,t,1,9);for(let k=0;k<12;k++)scene.puff(x,y,g+((k/12+t*.25)%1)*6,.3,.6)}
 const L=game.ring,n=Math.round(L*5);if(L&&role())for(let k=0;k<n;k++){const a=k/n*6.2832,x=game.hall.x+Math.cos(a)*L,y=game.hall.y+Math.sin(a)*L;if(Math.hypot(x-you.x,y-you.y)>13||x<0||y<0||x>=W||y>=H||town.solid(x,y,.05,.2))continue
  scene.put(prop('edge',m=>{m.post(0,0,0,13,'lime',2,1.6);m.face([[0,0,13],[.15,0,11],[0,0,9]],'flame',{two:true,lay:'flat',light:3})}),x,y,onLand(x,y),a+1.57,1,.5)}
}
// the course of a race: gates, the next one in gold, the finish checkered, and the flags one goes round
const gate=(c,end)=>prop('gate/'+c+(end?1:0),m=>{for(const y of [-.42,.42])m.post(0,y,0,27,'wood',2,2.4);for(let k=0;k<6;k++)m.box(-.02,-.42+k*.14,.02,-.28+k*.14,21,27,end?k%2?'ink':'lime':c,{lay:'flat'});for(const y of [-.42,.42])m.face([[0,y,34],[0,y+.2,31],[0,y,28]],c,{two:true,lay:'flat',light:3})})
const tape=()=>prop('tape',m=>{m.post(0,0,0,12,'lime',2,1.8);m.face([[0,0,13],[.17,0,10.5],[0,0,8]],'clay',{two:true,lay:'flat',light:3});m.bar([0,0,8],[.35,0,6.6],'clay',3,1);m.bar([.35,0,6.6],[.7,0,8],'clay',3,1)})
function track(t){
 const {points,flags}=game.way,sea=game.kind=='sail',mine_=game.players[self_]?.gate??0,near=(x,y,d)=>Math.hypot(x-you.x,y-you.y)<d
 points.forEach(([x,y],k)=>{const p=k?points[k-1]:game.way.start||[game.hall.x,game.hall.y],c=k<mine_?'stone':k==mine_?'gold':'sea',end=k==points.length-1;if(sea){const r=Math.atan2(y-p[1],x-p[0]);if(near(x,y,FAR*1.4))for(const u of [-.95,.95])scene.put(prop('buoy/'+c+end,F.buoy(c,end)),x-Math.sin(r)*u,y+Math.cos(r)*u,WATER+Math.sin(t*1.3+x+u)*.014,r,1.35,1);return}
  if(near(x,y,FAR*1.4))scene.put(gate(k<mine_?'stone':k==mine_?'gold':'sea',k==points.length-1),x,y,onLand(x,y),Math.atan2(y-p[1],x-p[0]),1,1)})
 for(const [a,b,c,d] of flags){const l=Math.hypot(c-a,d-b),n=Math.round(l/.7),r=Math.atan2(d-b,c-a);for(let k=0;k<n;k++){const x=a+(c-a)*k/n,y=b+(d-b)*k/n;if(near(x,y,24)&&!town.solid(x,y,.05,.2))scene.put(sea?prop('float',F.float):tape(),x,y,sea?WATER+Math.sin(t*1.6+k*.8)*.014:onLand(x,y),r,1,.6)}}
}
const clock=ms=>{const q=Math.ceil(Math.max(0,ms)/1e3);return Math.floor(q/60)+':'+String(q%60).padStart(2,'0')},put=(id,t)=>{const e=$(id);if(e.textContent!=t)e.textContent=t}
function near_(){let d=1e9;for(const [x,y] of sought())d=Math.min(d,Math.hypot(x-you.x,y-you.y));return d>14?'Cold':d>8?'Cool':d>4?'Warm':d>1.8?'Hot':'Burning hot'}
let does=null,ticked=0
const arrow=(y,x)=>'↑↗→↘↓↙←↖'[Math.round((Math.atan2(y,x)-cam.yaw)/.7854+16)%8] // which way that is from how you look
function board(){
 $('game').hidden=!game;const shut_=still()&&game.phase=='hide';$('count').hidden=!shut_;does=null;if(!game)return
 const now=performance.now(),g=game,r=role(),L=levels[g.level],n=Object.keys(g.players).length,it=Object.values(g.players).find(p=>p.role=='it'),warm=()=>L.warm?' · '+near_():''
 let line='',act=''
 if(g.phase=='over')line=g.tally
 else if(!r){line=n+(n==1?' is':' are')+' playing. Join in?';act='Join (J)';does={do:'join'}}
 else if(g.phase=='gather'){const wait=kinds[g.kind].least-n;line=wait>0?'Waiting for somebody to join':n+(n==1?' is':' are')+' in. Begin when you like';if(wait<=0){act='Begin (B)';does={do:'begin'}}}
 else if(g.kind=='tag')line=r=='it'?still()?'You are It. Let them run…':'You are It. Touch somebody!':'Run! '+(it?.name||'Somebody')+' is It'
 else if(g.kind=='hide'){if(r=='hide'){line=g.phase=='hide'?'Hide! '+(g.ring?'Inside the flags':'Anywhere'):g.lit&&form>=0?'The light! Your shape is gone':'Hush. Stay out of sight';act=form<0?'Hide as… (F)':'Next shape (F)';does='form'}else line=g.phase=='hide'?'Count to the end':'Touch them: '+Object.values(g.players).filter(p=>p.role=='hide').length+' to find'+warm()}
 else if(g.kind=='stash'){if(r=='hide'){line=g.phase=='hide'?'Take the pig somewhere good':'Watch them look';if(g.phase=='hide'){act='Hide it here (E)';does={do:'put'}}}else line=g.phase=='hide'?'No peeking':'Find the golden pig'+warm()}
 else if(g.kind=='sardines'){const m=Object.values(g.players).filter(p=>p.role=='seek').length;if(r=='hide'){line=g.phase=='hide'?'Hide! '+(g.ring?'Inside the flags':'Anywhere'):g.lit&&form>=0?'The light! Your shape is gone':'Hush. '+m+(m>1?' are':' is')+' still looking';act=form<0?'Hide as… (F)':'Next shape (F)';does='form'}else line=g.phase=='hide'?'Count to the end':'Find them, squeeze in'+warm()}
 else if(g.pic){line='Picture '+g.pic.n+' of '+L.pics+' · '+(taken?L.warm?near_():g.players[self_].score+' found':'in the darkroom…');if(taken){act=$('photo').className?'Put it away (E)':'Look closer (E)';does='look'}}
 else if(g.fold){const n=strays.filter(q=>q[3]).length;line=n+' of '+L.sheep+' home · fold '+Math.round(Math.hypot(g.fold[0]-you.x,g.fold[1]-you.y)*3)+' steps away'}
 else if(g.kind=='lava'){const q=g.players[self_],o=you.z>.05?town.D.occ[at(Math.floor(you.x),Math.floor(you.y))]??-1:-1;line=r=='out'?q.score?'You lasted '+q.score+' s':'You watch this one':now<holdTill?'Off the red ground… '+Math.ceil((holdTill-now)/1e3):'♥'.repeat(q.lives)+' · '+(o>=0&&sinks.has(o)?'It is going down! '+Math.ceil(you.z/g.rate)+' s left up here':g.safe.length?'Jump the gaps (Space), and up on the roofs':'Only the roofs are left. Jump!')}
 else if(g.kind=='boom'){const q=g.players[self_],[u,v]=g.wind||[0,0];line=now<holdTill?'Look for something to aim at… '+Math.ceil((holdTill-now)/1e3):q.score+(q.score==1?' point':' points')+(u||v?' · wind '+arrow(v,u):' · click or E fires');act='Fire (E)';does='shoot'}
 else if(g.marks){const q=g.players[self_],[u,v]=g.wind||[0,0],best=Object.entries(g.players).filter(([id])=>id!=self_).map(([,p])=>p).sort((a,b)=>b.score-a.score)[0],l=g.marks.map(m=>markAt(m,now)).filter(Boolean).sort((a,b)=>Math.hypot(a[0]-you.x,a[1]-you.y)-Math.hypot(b[0]-you.x,b[1]-you.y))[0]
  line=now<holdTill?'Pick a target… '+Math.ceil((holdTill-now)/1e3):q.score+' of '+meets[g.level].goal+(best?' · '+best.name+' '+best.score:'')+(l?' · target '+arrow(l[1]-you.y,l[0]-you.x):'')+(u||v?' · wind '+arrow(v,u):'');act='Fire (E)';does='shoot'}
 else if(g.beast){const b=g.beast,[x,y]=coil.set?[coil.x,coil.y]:b.at,n=Math.max(0,Math.ceil(b.heart/b.full*6)),d=Math.hypot(x-you.x,y-you.y),open=b.spits.some(q=>(now-q.t0)/1e3<b.charge);line=open&&b.mode=='up'?'Its mouth is open: hit the face! '+arrow(y-you.y,x-you.x):now<holdTill?'To the shore! '+arrow(y-you.y,x-you.x)+' '+Math.round(d*3)+' steps':'Wave '+b.wave+' of '+b.waves+' '+'●'.repeat(n)+'○'.repeat(6-n)+' '+arrow(y-you.y,x-you.x)+' '+Math.round(d*3)+' steps';act='Fire (E)';does='shoot'}
 else if(g.way){const boat=g.kind=='sail',q=g.players[self_],to=sought()[0];line=r=='home'?'You are home: '+q.score+' s':still()?(boat?'W sails, A and D steer… ':'On your marks… ')+Math.ceil((holdTill-now)/1e3):(q.gate<g.way.points.length-1?(boat?'Buoy ':'Gate ')+(q.gate+1)+' of '+(g.way.points.length-1):'To the finish!')+(L.guide=='steps'&&to?' · '+Math.round(Math.hypot(to[0]-you.x,to[1]-you.y)*3)+' steps away':'')}
 else line=g.players[self_].score+' found, '+g.pigs.length+' left'+warm()
 put('gname',kinds[g.kind].name+' · '+L.name);put('gclock',g.phase=='over'||g.safe&&g.phase=='play'&&now<holdTill?'':clock(g.safe&&g.phase=='play'?now-litAt:ends-now));put('gsaid',g.said);$('gsaid').title=g.said;put('grole',line);$('gdo').className=act?'':'none';put('gdo',act||'·');$('gout').disabled=!r
 const secs=Math.ceil(Math.max(0,ends-now)/1e3);if(shut_)$('count').lastElementChild.textContent=secs
 if((g.phase=='hide'||g.phase=='play')&&(secs!=ticked)){ticked=secs;if(secs>0&&secs<=5&&g.kind!='lava'||(g.way||g.kind=='lava')&&now<holdTill-200)play('tick',{v:.8})}
}
const act_=()=>{if(does=='shoot')fire();else if(does=='look'){$('photo').className=$('photo').className?'':'big';board()}else if(does=='form'){form=form+1>=SHAPES.length?-1:form+1;board()}else if(does)order(does)}
$('gdo').onclick=()=>{act_();view.focus()};$('gout').onclick=()=>{order({do:'leave'});view.focus()}
const halls=()=>Object.keys(s.b).filter(a=>s.b[a].n=='gamehall'&&town.D.conn.has(+a)).map(a=>({a:+a,d:Math.hypot(xy(+a)[0]+1-you.x,xy(+a)[1]+1-you.y)})).sort((p,q)=>p.d-q.d)
function gamesPage(){
 if(!s||!town)return;const h=halls()[0],busy=game&&game.phase!='over'
 if(!h)return open('<h2>Games</h2><p>'+(s.won?'Tag, hide-and-seek and more start at a <b>Game hall</b>. Nobody has built one on a road yet: it is in the Build menu under Public.':'Once the Great Beacon is lit, any company can build a <b>Game hall</b>. Tag, hide-and-seek and more start there.')+'</p>')
 let kind=localStorage.getItem('saltpine.game'),level=localStorage.getItem('saltpine.level');if(!kinds[kind])kind=mates.size?'hide':'hunt';if(!levels[level])level='easy';let place=localStorage.getItem('saltpine.place');if(!places[place])place='arena'
 const viewOf=k=>localStorage.getItem('saltpine.gaze.'+k)||(kinds[k].eyes?'own':'any');let gaze_=viewOf(kind)
 const row=(l,at)=>'<div class="pick '+at+'" data-row='+at+'>'+Object.entries(l).map(([k,q])=>'<button data-k='+k+'>'+q.name+'</button>').join('')+'</div>'
 open('<h2>Games</h2><p>Played around the Game hall on '+esc(s.isles[s.isle[h.a]].name)+' by whoever is out walking'+(mates.size?': you and '+[...mates.values()].map(p=>esc(p.name)).join(', '):'. Just you at the moment')+'.</p>'+row(kinds,'kind')+row(places,'place')+row({own:{name:'Own eyes only'},any:{name:'Any view'}},'gaze')+row(levels,'level')+'<p id=how></p><button id=play></button>')
 const show=()=>{$('page').querySelectorAll('.pick button').forEach(b=>b.classList.toggle('on',b.dataset.k=={kind,level,place,gaze:gaze_}[b.parentNode.dataset.row]));$('how').textContent=kinds[kind].how+' '+levelHow(kind,level,place)+'.'+(kind=='sail'?' At sea, whichever you choose.':kind=='serpent'?' Along the shore, whichever you choose.':'');$('play').textContent=busy?'A game is on already':kinds[kind].least>1&&!mates.size?'Needs one more person out walking':'Play';$('play').disabled=busy||kinds[kind].least>1&&!mates.size}
 $('page').querySelectorAll('.pick button').forEach(b=>b.onclick=()=>{if(b.parentNode.dataset.row=='kind'){localStorage.setItem('saltpine.game',kind=b.dataset.k);gaze_=viewOf(kind)}else if(b.parentNode.dataset.row=='gaze')localStorage.setItem('saltpine.gaze.'+kind,gaze_=b.dataset.k);else if(b.parentNode.dataset.row=='place')localStorage.setItem('saltpine.place',place=b.dataset.k);else localStorage.setItem('saltpine.level',level=b.dataset.k);show()})
 $('play').onclick=()=>{shut();order({do:'start',kind,level,place,eyes:gaze_=='own',hall:h.a})};show()
}
$('games').onclick=gamesPage;$('games').hidden=!offers('games')
// animals graze about their tile, and hop out of your way
const beasts=new Map()
function flocks(dt,t){
 for(const h of herd.values()){
  let b=beasts.get(h.i);if(!b)beasts.set(h.i,b={x:h.x,y:h.y,face:hash(R.homeNo(h.i))*6,hop:0})
  const a=t*.07+hash(R.homeNo(h.i),1)*40,gx=h.x+Math.sin(a)*.3,gy=h.y+Math.cos(a*.77+hash(R.homeNo(h.i),2)*9)*.3,d=Math.hypot(b.x-you.x,b.y-you.y),shy=d<.42
  let vx=gx-b.x,vy=gy-b.y,v=.12;if(shy){vx=b.x-you.x;vy=b.y-you.y;v=1.1;if(b.hop<=0){b.hop=1;const p=heard(b.x,b.y,3);if(p)call(h.kind,{v:.8,pan:p.pan,gap:1.5})}}
  const n=Math.hypot(vx,vy);if(n>.03){const q=Math.min(n,v*dt)/n,x=Math.max(h.x-.62,Math.min(h.x+.62,b.x+vx*q)),y=Math.max(h.y-.62,Math.min(h.y+.62,b.y+vy*q));if(!town.solid(x,y,.05,.15)){b.x=x;b.y=y}b.face=turnTo(b.face,Math.atan2(vy,vx),dt*(shy?10:2))}
  if(b.hop>0)b.hop-=dt*3
  scene.put(prop('beast/'+h.kind,F.animals[h.kind]),b.x,b.y,b.hop>0?Math.sin(b.hop*Math.PI)*.09:0,b.face,.82,.6)
 }
}
function fleet(dt,t){
 const one=(key,p,kind)=>{
  if(p.hidden||p.at==null)return;if(trip&&!trip.done&&p.owner===me&&!p.cart){scene.put(prop(kind,F.ships[kind](false)),you.x,you.y,WATER-.045+Math.sin(trip.t*1.1)*.012,trip.face,1,1.5);return}const [tx,ty]=R.driven(p);let q=sail.get(key);if(!q||Math.hypot(q.x-tx-.5,q.y-ty-.5)>5)sail.set(key,q={x:tx+.5,y:ty+.5,face:0,go:0})
  const dx=tx+.5-q.x,dy=ty+.5-q.y,d=Math.hypot(dx,dy),k=Math.min(1,dt*(p.cart?2.6:1.1));q.x+=dx*k;q.y+=dy*k;q.go=lerp(q.go,d>.12?1:0,Math.min(1,dt*.7));if(d>.12)q.face=turnTo(q.face,Math.atan2(dy,dx),dt*(p.cart?5:1.4))
  if(p.cart){scene.put(prop(kind+(q.go>.3?'':'-furled'),F.wagon(q.go<=.3)),q.x,q.y,town.bridge(q.x,q.y)>=0?DECK:Math.max(0,town.ground(q.x,q.y)),q.face,1,.8);return}
  scene.put(prop(kind+(q.go>.3?'':'-furled'),F.ships[kind](q.go<=.3)),q.x,q.y,WATER-.045+Math.sin(t*1.1+q.x)*.012,q.face,1,1.5)
 }
 s.ships.forEach((p,k)=>one(k,p,p.cart?'wagon':s.co[p.owner]?.folk?'canoe':p.boat?'boat':'ship'));if(s.merchant)one('trader',s.merchant,'trader')
}

// --- words on the page ------------------------------------------------------------------------------------------
let balloon=null
function bubble(text){play('tick',{v:.35});balloon?.remove();balloon=document.createElement('div');balloon.className='say';balloon.innerHTML='<span>'+esc(text)+'</span>';$('land').append(balloon)}
function speak(){
 if(!balloon)return;const p=spots.get(talk.who),q=p&&performance.now()<talk.till&&scene.spot(p.x,p.y,p.z+TALL+.05);if(!q){balloon.remove();balloon=null;talk.who=null;return}
 balloon.style.transform='translate('+Math.round(q[0]*view.clientWidth)+'px,'+Math.round(q[1]*view.clientHeight)+'px)'
}
let shown=''
function plate(){ // the building you stand before
 let best=null,bd=.75;const fx=Math.cos(you.face),fy=Math.sin(you.face)
 for(const n of near){if(n.a==null||!s.b[n.a])continue;const o=s.b[n.a],[w,h]=size(o.n,o.rot),dx=n.x-you.x,dy=n.y-you.y,ux=Math.max(0,Math.abs(dx)-w/2),uy=Math.max(0,Math.abs(dy)-h/2),l=Math.hypot(dx,dy)||1,d=Math.hypot(ux,uy)+.35*(1-(dx*fx+dy*fy)/l);if(d<bd){bd=d;best=n.a}}
 let a='',b='';if(best!=null){
  const o=s.b[best],d=shelf.get(o.look);a=R.nameOf(o);if(o.n=='house'){a=['Cottage','Townhouse','Merchant’s house'][o.tier||0];b=o.pop?o.pop+' '+tiers[o.tier||0].name.toLowerCase()+(o.trade?', by trade a '+(R.callings[o.trade]||o.trade).toLowerCase():''):'Nobody home'}
  if(d){a='“'+(d.design.name||'Untitled')+'”, '+a.toLowerCase();b+=(b?' · ':'')+'designed by '+(d.design.by||'somebody')}else if(o.n=='gamehall')b=offers('games')?'Press G to play':'';else if(o.st)b+=(b?' · ':'')+o.st
 }
 if(a+b==shown)return;shown=a+b;$('what').className=a?'':'none';if(a){$('what').children[0].textContent=a;$('what').children[1].textContent=b}
}
let titled=-2
function title(){const i=at(Math.floor(you.x),Math.floor(you.y)),k=i<0?-1:s.isle[i];if(k==titled||k<0)return;titled=k;$('title').textContent='A walk on '+(s.isles[k]?.name||'the shore')}

// --- a frame ----------------------------------------------------------------------------------------------------
const view=$('view');let last=0,scale=Math.min(devicePixelRatio||1,1.5),slow=0,fast=0,frames=0,ripe=0,dark=0 // ripe: frames painted behind the curtain; dark: since when it is down
function camera(dt){
 const bye=goodbye();if(bye)return bye
 const top=you.show+TALL*(cam.eyes?.86:.95)+(afloat()&&!cam.eyes?.3:0),want=afloat()||trip&&!trip.done?Math.max(2.3,cam.dist):cam.dist;if(cam.eyes)return {eye:[you.x+Math.cos(cam.yaw)*.03,you.y+Math.sin(cam.yaw)*.03,Math.max(top,WATER+.03)],yaw:cam.yaw,pitch:cam.pitch}
 // from behind, as near as walls and hills make it
 const c=Math.cos(cam.pitch),d=[-Math.cos(cam.yaw)*c,-Math.sin(cam.yaw)*c,-Math.sin(cam.pitch)];let free=want
 for(let l=.08;l<=want;l+=.04){const x=you.x+d[0]*l,y=you.y+d[1]*l,z=top+d[2]*l;if(z<Math.max(town.ground(x,y),WATER)+.035||town.solid(x,y,z-.03,z+.03)&&(l>.2||true)){free=Math.max(.12,l-.06);break}}
 cam.back=free<cam.back?free:lerp(cam.back,free,Math.min(1,dt*4));const l=cam.back
 return {eye:[you.x+d[0]*l,you.y+d[1]*l,top+d[2]*l],yaw:cam.yaw,pitch:cam.pitch}
}
// puts everything that lies there into the picture, for somebody at (X, Y); how much of what is near is not built yet
function scenery(l,X,Y,t){
 let missing=0
 for(const n of l){
  const d=Math.hypot(n.x-X,n.y-Y);if(n.a==null){scene.put(n.m,n.x,n.y,n.z,n.t,n.k,n.reach||.7);if(!n.m.ready&&!n.m.bad&&d<12)missing++;continue}
  const o=s.b[n.a];if(!o)continue;const m=modelAt(n.a),z=-sunk(n.a),creaks=sinks.has(n.a)&&game?.phase=='play'&&z>-3||performance.now()-(shook.get(n.a)??-1e9)<SHAKE;if(m.shape&&-z>m.shape.high/PX+.05)continue;const sx=n.x+(creaks?Math.sin(t*38+n.a)*.008:0);scene.put(m,sx,n.y,z,n.k*Math.PI/2,1,2.2)
  if(creaks&&d<20)for(let k=0;k<5;k++){const a=k*1.257+n.a,q=(t*.7+k*.2)%1;scene.puff(n.x+Math.cos(a)*m.plot[0]*.55,n.y+Math.sin(a)*m.plot[1]*.55,q*.35,.12+q*.25,.45*(1-q))}
  if(m.sails){const q=Math.floor(t*14+n.a)%SAILS;scene.put(scene.model('sails/'+q,()=>{const S=new Solid(2,2);sailsAt(q)(S);return S}),n.x,n.y,z,n.k*Math.PI/2,1,2.2)}
  if(!m.ready&&!m.bad&&d<14)missing++
  if(m.fire&&d<24&&(o.pop>0||o.st?.startsWith('Working'))){
   let x=m.fire.x-m.plot[0]/2,y=m.fire.y-m.plot[1]/2;for(let k=0;k<n.k;k++)[x,y]=[-y,x]
   for(let k=0;k<6;k++){const q=(t*.16+k/6+hash(n.a))%1;scene.puff(n.x+x+q*.26+Math.sin(q*7+k)*.02,n.y+y+q*.16,m.fire.z/PX+z+q*.75,.1+q*.32,.34*(1-q)*Math.min(1,q*7))}
  }
 }
 return missing
}
function frame(now){
 requestAnimationFrame(frame);if(!s||!scene?.town||!here||away||document.hidden){last=now;return}
 const raw=(now-last)/1000,dt=Math.min(.1,raw);last=now;frames++
 // a slower machine gets a coarser picture rather than a slower walk
 if(!curtain&&raw<4){if(raw>.036)slow+=raw>.12?12:1;else if(raw<.02)fast++;if(slow>45){slow=fast=0;scale=Math.max(.45,scale*.8)}else if(fast>600){slow=fast=0;scale=Math.min(devicePixelRatio||1,1.5,scale*1.15)}}
 const w=Math.max(1,Math.round(view.clientWidth*scale)),h=Math.max(1,Math.round(view.clientHeight*scale));if(view.width!=w||view.height!=h){view.width=w;view.height=h}
 const t=now/1000;gaze();if(!curtain){step(dt,Math.min(1,raw));ashore(now)}develop(t);scene.look({...camera(dt),time:t%3600});scene.mow(you.x,you.y)
 let missing=scenery(around(),you.x,you.y,t)
 folk(curtain?0:dt);company(dt,now);flocks(dt,t);shepherd(t,dt);fleet(dt,t);toys(t,dt);tell(now)
 if(curtain){if(!stand_(mine(),0,you.x,you.y,you.show,you.face)||!strides.has(mine().key))missing++} // you, ready to walk
 else if((!cam.eyes||afloat())&&vessel(self_,you.x,you.y,you.show,you.face)&&cam.eyes);
 else if(!cam.eyes&&cam.back>.2)if(form>=0&&!game?.lit)scene.put(shape(form),you.x,you.y,you.show,you.face,form<BEASTS?1:.82,.6);else stand_(arming()?armed(mine(),coat()):mine(),you.air?POSES:you.pace>.12?Math.floor(you.phase*POSES)%POSES:-1,you.x,you.y,you.show,you.face)
 const left=scene.work(curtain?60:7);// The curtain goes up once all that is near stands, after two frames painted behind it: the first ones are slow.
 // Who comes in by sea looks at the whole village from afar, so there everything is built first, within reason
 if(!curtain)ripe=dark=0;else{dark||=now;if(frames>2&&!missing&&(!trip||trip.done||!left||now-dark>12e3)){if(++ripe>2){curtain=false;$('curtain').classList.add('up')}}else ripe=0}
 if(curtain&&!ripe){for(const m of scene.now.values())m.list.length=0;scene.now.clear();scene.puffs.length=0;return}
 scene.paint();speak();if(frames%12==0){plate();title();if(game)board()}
}
// you: the person this browser chose in the wardrobe, else somebody in the company's color
let mineLook=null,mineName='',mineOf='';const mine=()=>{const id=localStorage.getItem('saltpine.avatar')||'',k=id+me+(s.co[me]?.color||'');if(k!=mineOf){mineOf=k;mineName=persons.get(id)?.name||'';mineLook=persons.get(id)?.look||{...plain(),top:'coat',topC:coat(),hat:'straw',hatC:'thatch'}}return mineLook}

// --- hands on the controls ----------------------------------------------------------------------------------------
// `wish` is what one chose; a game may ask for everybody's own eyes. While people still hide it does not, so that one
// can see the shape one hides in
let wish=false
const strict=()=>!!game?.eyes&&plays()&&game.phase=='play'
function gaze(){
 const must=strict(),on=!(trip&&!trip.done)&&(must||wish);if(on==cam.eyes&&must==gaze.must)return
 if(must&&!gaze.must&&!wish)hint('Through your own eyes now, everybody in this game')
 cam.eyes=on;gaze.must=must;$('eyes').classList.toggle('on',on);$('behind').classList.toggle('on',!on);$('behind').disabled=must;$('behind').title=must?'This game is played through your own eyes':''
}
const eyes=on=>{wish=on;localStorage.setItem('saltpine.walk',on?'eyes':'behind');gaze()}
const turn=(dx,dy,k)=>{cam.yaw+=dx*k;cam.pitch=Math.max(-1.25,Math.min(1.1,cam.pitch-dy*k))}
const keys=new Set(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','ShiftLeft','ShiftRight','Space'])
addEventListener('keydown',e=>{if(!$('page').hidden){if(e.key=='Escape')shut();return}if(e.ctrlKey||e.metaKey||e.altKey)return;if(keys.has(e.code)){e.preventDefault();held.add(e.code);if(e.code=='Space'&&!e.repeat)jump()}else if(e.repeat);else if(e.code=='KeyG'){if(offers('games'))gamesPage()}else if(e.code=='KeyJ'&&does?.do=='join'||e.code=='KeyB'&&does?.do=='begin'||e.code=='KeyE'&&(does?.do=='put'||does=='look'||does=='shoot')||e.code=='KeyF'&&does=='form')act_();else if(e.code=='KeyV')eyes(!cam.eyes);else if(e.code=='KeyM'&&!e.repeat)hold(!holds())})
addEventListener('keyup',e=>held.delete(e.code));addEventListener('blur',()=>held.clear())
let grip=null
// the mouse either drags the view or steers it by itself, and the two buttons above always say which. Only they (or M)
// change it, never a click on the picture; Esc is the browser's own way out, and brings the pointer back
const holds=()=>document.pointerLockElement==view
const hold=async on=>{view.focus();if(!on)return document.exitPointerLock?.();try{await view.requestPointerLock()}catch{hint('The browser wants a moment before it lends the mouse again. Try once more')}}
let hinted=0;const hint=t=>{clearTimeout(hinted);$('hint').textContent=t;$('hint').classList.remove('none');hinted=setTimeout(()=>$('hint').classList.add('none'),holds()?6000:3500)}
const mouse=()=>{const on=holds();grip=null;$('steer').classList.toggle('on',on);$('drag').classList.toggle('on',!on)}
document.addEventListener('pointerlockchange',()=>{mouse();hint(holds()?'The mouse looks around. Press Esc to get it back':'The mouse is yours again. Drag to look around')})
$('drag').onclick=()=>hold(false);$('steer').onclick=()=>hold(true);mouse()
view.onpointerdown=e=>{
 view.focus();if(e.pointerType=='touch'){$('stick').hidden=$('hop').hidden=false;if(e.offsetX<view.clientWidth*.42&&stick.id==null){stick.id=e.pointerId;stick.ox=e.offsetX;stick.oy=e.offsetY;view.setPointerCapture(e.pointerId);return}}
 if(holds())return e.button?undefined:fire();grip={id:e.pointerId,x:e.clientX,y:e.clientY,far:0};view.setPointerCapture(e.pointerId)
}
view.onpointermove=e=>{
 if(holds())return turn(e.movementX,e.movementY,.0028)
 if(e.pointerId===stick.id){let x=(e.offsetX-stick.ox)/46,y=(e.offsetY-stick.oy)/46;const n=Math.hypot(x,y);if(n>1){x/=n;y/=n}stick.x=x;stick.y=y;$('stick').firstChild.style.transform='translate('+x*36+'px,'+y*36+'px)';return}
 if(grip?.id!=e.pointerId)return;const dx=e.clientX-grip.x,dy=e.clientY-grip.y;grip.x=e.clientX;grip.y=e.clientY;grip.far+=Math.abs(dx)+Math.abs(dy);turn(dx,dy,e.pointerType=='touch'?.006:.0045)
}
view.onpointerup=view.onpointercancel=e=>{
 if(e.pointerId===stick.id){stick.id=null;stick.x=stick.y=0;$('stick').firstChild.style.transform='';return}
 if(grip?.id==e.pointerId){if(grip.far<6&&e.type=='pointerup')fire();grip=null}
}
view.onwheel=e=>{e.preventDefault();if(cam.eyes){if(e.deltaY>0&&!strict()){cam.dist=.4;eyes(false)}return}cam.dist*=Math.exp(e.deltaY*.0012);if(cam.dist<.3){cam.dist=1.35;eyes(true)}cam.dist=Math.min(5,cam.dist)}
$('hop').onpointerdown=e=>{e.preventDefault();jump()};$('eyes').onclick=()=>{eyes(true);view.focus()};$('behind').onclick=()=>{eyes(false);view.focus()}
const shut=()=>{$('page').hidden=true;view.focus()},open=html=>{held.clear();document.exitPointerLock?.();$('page').hidden=false;$('page').firstElementChild.innerHTML=html+'<button id=close>Close</button>';$('close').onclick=shut}
$('page').onclick=e=>{if(e.target==$('page'))shut()}
$('towns').onclick=()=>{
 if(plays())return hint('Not during a game. Leave it first')
 const l=towns(s,me);open('<h2>Go to</h2><div id=list>'+l.map((q,k)=>'<button data-k='+k+'><span>'+esc(q.name)+'</span><small>'+(q.owner===me?'yours':esc(q.by))+'</small></button>').join('')+(l.length?'':'<p>Nobody has built a town yet.</p>')+[...mates].filter(([,p])=>p.at).map(([id,p])=>'<button data-m='+id+'><span>'+esc(p.name)+'</span><small>out walking on '+esc(s.isles[s.isle[at(Math.floor(p.at[0]),Math.floor(p.at[1]))]]?.name||'the water')+'</small></button>').join('')+'</div>')
 // to somebody: to the town they are in, not to their feet, so that they still have to be found
 $('list').querySelectorAll('button').forEach(b=>b.onclick=()=>{
  const p=mates.get(b.dataset.m);if(b.dataset.m&&!p)return shut();const i=p&&at(Math.floor(p.at[0]),Math.floor(p.at[1]))
  shut();frames=0;drop(p?l.find(q=>q.k==s.isle[i])?.i??i:l[+b.dataset.k].i)
 })
}
$('info').onclick=()=>open('<h2>A walk around town</h2><p>These are the streets of the world being played, at the size of the people in them. The game goes on around you, and nothing you do here changes it.</p><table><tr><td>W A S D, arrows</td><td>Walk; hold Shift to run</td></tr><tr><td>Drag to look</td><td>Hold a mouse button and drag to look around</td></tr><tr><td>Mouse look</td><td>The mouse looks around as you move it. Esc gives it back; M switches too</td></tr><tr><td>Underfoot</td><td>Cobbles carry you fastest, then gravel, then dirt. Woods and fields hold you up, and swimming is slowest</td></tr><tr><td>Space</td><td>Jump. Hay bales, piers and the lower roofs will hold you</td></tr><tr><td>Wheel</td><td>Nearer and farther; all the way in is through your own eyes</td></tr><tr><td>V</td><td>From behind, or through your own eyes</td></tr><tr><td>Water</td><td>You can swim, slowly</td></tr><tr><td>People</td><td>Stop beside somebody and they may have a word for you</td></tr><tr><td>Company</td><td>Anyone else on a walk is there too. Go to… lists them; their name shows when they are near and in plain sight</td></tr><tr><td>Games</td><td>G opens them, at a Game hall: tag, hide-and-seek, hide the pig, pig hunt, race, sardines, photo hunt, sheep, boat race, lava</td></tr><tr><td>Wardrobe</td><td>Make the person you are, or dress the townspeople</td></tr><tr><td>Touch</td><td>Left thumb walks, right thumb looks</td></tr></table><h2>Sound</h2>'+controls()+'<p>Right-click a spot in the game to be set down there.</p>'),wire($('page'))

// another view is chosen in the bar, or this one again. Away from here one is not out walking: the others do not see
// you, unless you are in a game, which waits for you
let shutOff=false
onTurn((on,to)=>{
 hush(!on)
 if(!on){
  mark();held.clear();document.exitPointerLock?.();if(trip){trip={done:true,out:true};$('charge').hidden=true}
  history.replaceState(null,'',location.pathname);if(!plays()){shutOff=true;stream?.close()}return
 }
 if(s)whose()
 if(to){history.replaceState(null,'',location.pathname+to);here=false;trip=null;curtain=true;$('curtain').textContent='Walking into town…';$('curtain').classList.remove('up')}
 if(shutOff){shutOff=false;connect()}else if(to&&s&&scene)settle()
 view.focus()
})

// --- open for business ---------------------------------------------------------------------------------------------
eyes(localStorage.getItem('saltpine.walk')=='eyes')
try{
 scene=new Scene(view);connect()
 scene.dress(await loadSkins())
 if(s)settle();requestAnimationFrame(frame);view.focus()
}catch(e){console.error(e);if(location.hash=='#arrive')charge();$('curtain').textContent=/WebGL/.test(e.message)?'This browser cannot draw in 3D (no WebGL 2)':'The walk could not start: '+e.message}
globalThis.walk={sounds:lately,you,cam,scene,get town(){return town},get s(){return s},drop,held,life,mates,get game(){return game}}
