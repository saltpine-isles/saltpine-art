// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0 · Copyright 2026 Mechanacor3 (https://github.com/saltpine-isles)
// The sea serpent, a game on the walk (games.mjs) for all of you together. The server swims it: along the shore from one
// place with houses to the next, up out of the water, a jet of water at a house or at somebody, and off again. Enough
// fireworks and it goes, comes back angrier for the next wave, and in the end gives up. What it brings down sinks for the
// players only, as in the lava game. The browsers draw it from the same few numbers (whereabouts), and nothing here is saved.
import {W,H,xy,at,buildings,size,nameOf} from '../../../js/world/rules.mjs'
const gap=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1]),mid=i=>xy(i).map(v=>v+.5)
// waves · charge: seconds its mouth stands open before the water comes, the time to hit its face · heart: hits for one defender in the first wave · stay: seconds it is up · spit: seconds between two jets ·
// speed: tiles a second · lose: how many buildings may go under · band: townspeople who help · aim: how often they hit
export const bouts={
 easy:{waves:2,charge:2.6,heart:14,stay:22,spit:6.5,speed:2.6,lose:14,band:4,aim:.35,time:420},
 medium:{waves:3,charge:2.3,heart:15,stay:19,spit:5.6,speed:3,lose:16,band:4,aim:.35,time:480},
 hard:{waves:3,charge:2,heart:20,stay:17,spit:4.8,speed:3.5,lose:16,band:3,aim:.3,time:540},
 impossible:{waves:4,charge:1.7,heart:24,stay:14,spit:4,speed:4,lose:16,band:3,aim:.3,time:600}
}
export const texts={easy:'Two waves, and it takes its time',medium:'Three waves, and only the start of a rocket’s way is shown',hard:'Three waves of a quick one, and no line to aim by',impossible:'Four waves, hardly a pause, and a wind'}
// seconds it takes to rise and to dive, and that it stays to be looked at when it leaves as a friend
export const RISE=1.4,DIVE=1.2,BYE=10
// towers and townspeople together do at most this much of a wave: the rest is yours
const HELP=.5,TOWER={every:4.5,far:11,z:1.55},HEAD_Z=1.75,PREY=8.5
export const long=way=>{let d=0;for(let k=1;k<way.length;k++)d+=gap(way[k-1],way[k]);return d}
// d tiles along a way: [x, y, heading]
export function along(way,d){
 for(let k=1;k<way.length;k++){const p=way[k-1],q=way[k],l=gap(p,q);if(d<=l||k==way.length-1){const f=l?Math.min(1,Math.max(0,d/l)):1;return [p[0]+(q[0]-p[0])*f,p[1]+(q[1]-p[1])*f,Math.atan2(q[1]-p[1],q[0]-p[0])]}d-=l}
 return [...way[0],0]
}
// where its head is, `ago` seconds into what it is doing: [x, y, heading, how far up it is, 0 to 1]
export function whereabouts(b,ago){
 if(b.mode=='swim'){const [x,y,f]=along(b.way,b.speed*Math.max(0,ago));return [x,y,f,0]}
 const up=b.mode=='dive'?Math.max(0,1-ago/DIVE):Math.min(1,ago/RISE);return [...b.at,b.yaw,up*up*(3-2*up)]
}
// how to fire from p to hit q, both [x, y, z]: the lower of the two ways, or null when it is too far
export function aimed(p,q,{speed:v,fall:g}){const d=gap(p,q),z=q[2]-p[2],r=v**4-g*(g*d*d+2*z*v*v);if(r<0||d<.5)return null;return [...p,Math.atan2(q[1]-p[1],q[0]-p[0]),Math.atan((v*v-Math.sqrt(r))/(g*d))]}
// The water it swims in, and the places along the shore of the hall's island where it comes up: sea with a town beside it,
// those near the hall first; where no house stands by the water, just the nearest shore
export function lairs({s,D,hall}){
 const k=s.isle[hall.a],wet=i=>i>=0&&s.t[i]=='~'&&(!s.seen||s.seen[i])&&D.occ[i]<0,deep=new Set(),h=[hall.x,hall.y]
 for(let b=2;b<H-2;b++)for(let a=2;a<W-2;a++){let ok=true;for(let v=-1;v<=1&&ok;v++)for(let u=-1;u<=1;u++)if(!wet((b+v)*W+a+u)){ok=false;break}if(ok)deep.add(b*W+a)}
 const town=Object.entries(s.b).filter(([a,o])=>s.isle[a]===k&&!buildings[o.n].deco&&o.n!='gamehall').map(([a,o])=>{const [x,y]=xy(+a),[w,h]=size(o.n,o.rot);return [x+w/2,y+h/2]})
 let best=[],top=-1e9;const been=new Set()
 for(const i of deep){
  if(been.has(i))continue;const q=[i];been.add(i);for(let n=0;n<q.length;n++)for(const d of [1,-1,W,-W])if(deep.has(q[n]+d)&&!been.has(q[n]+d)){been.add(q[n]+d);q.push(q[n]+d)}
  if(q.length<150)continue;const l=[]
  for(const j of q){const p=mid(j),[a,b]=xy(j),d=gap(p,h);if(d>50)continue;let shore=false;for(let v=-3;v<=3&&!shore;v++)for(let u=-3;u<=3;u++){const o=at(a+u,b+v);if(o>=0&&Math.hypot(u,v)<3.3&&s.t[o]!='~'&&s.isle[o]===k){shore=true;break}}
   if(!shore)continue;const n=town.filter(t=>gap(t,p)<PREY-1.5).length;l.push([(n?20+Math.min(n,6)*1.5:0)-d*.5,p,n])}
  l.sort((a,b)=>b[0]-a[0]);const at_=[];for(const [,p,n] of l)if(at_.length<6&&(n||!l[0][2])&&at_.every(o=>gap(o,p)>5))at_.push(p);if(at_.length&&l[0][0]+at_.length*3>top){top=l[0][0]+at_.length*3;best=at_}
 }
 if(!best.length)throw Error('There is not enough charted sea by this hall for a serpent')
 return {deep,places:best}
}
// through the water from p to q, its corners cut where there is room
export function way(deep,p,q){
 const from=at(Math.floor(p[0]),Math.floor(p[1])),to=at(Math.floor(q[0]),Math.floor(q[1])),back=new Map([[from,-1]]),l=[from]
 for(let n=0;n<l.length&&!back.has(to);n++)for(const d of [1,-1,W,-W,W+1,W-1,-W-1,1-W]){const j=l[n]+d;if(deep.has(j)&&!back.has(j)){back.set(j,l[n]);l.push(j)}}
 if(!back.has(to))return [p,q];const steps=[];for(let i=to;i>=0;i=back.get(i))steps.unshift(mid(i))
 const free=(a,b)=>{const n=Math.ceil(gap(a,b)*3);for(let k=1;k<n;k++)if(!deep.has(at(Math.floor(a[0]+(b[0]-a[0])*k/n),Math.floor(a[1]+(b[1]-a[1])*k/n))))return false;return true}
 const out=[p];for(let k=0;k<steps.length-1;){let n=Math.min(steps.length-1,k+24);while(n>k+1&&!free(out.at(-1),steps[n]))n--;out.push(steps[n]);k=n}return out.length>1?out:[p,q]
}
// a place out at sea to come from and go to
export function offing(deep,p,rand){const l=[...deep],far=l.filter(i=>{const d=gap(mid(i),p);return d>13&&d<20}),q=far.length?far:l.sort((a,b)=>gap(mid(b),p)-gap(mid(a),p)).slice(0,20);return mid(q[Math.floor(rand()*q.length)])}
// townspeople who come running to where it goes: [from x, from y, to x, to y] each, a clear straight way
function muster(land,p,n,rand){
 const {s,open}=land,ok=i=>open.has(i)&&s.t[i]!='=',l=[...open].filter(i=>{const d=gap(mid(i),p);return d>2.4&&d<6.5&&ok(i)}),out=[]
 for(let k=0;k<160&&out.length<n&&l.length;k++){
  const q=mid(l[Math.floor(rand()*l.length)]),a=Math.atan2(q[1]-p[1],q[0]-p[0])+(rand()-.5),r=2+rand()*2.5,e=[q[0]+Math.cos(a)*r,q[1]+Math.sin(a)*r];if(out.some(o=>gap([o[2],o[3]],q)<1.1))continue
  let free=true;for(let t=0;t<=1&&free;t+=.1)free=ok(at(Math.floor(q[0]+(e[0]-q[0])*t),Math.floor(q[1]+(e[1]-q[1])*t)));if(free)out.push([...e,...q].map(v=>Math.round(v*100)/100))
 }
 return out
}
// --- how it goes: G is the Games of the server ------------------------------------------------------------------------
export function wake(G,land){
 const {s,D,hall}=land,k=s.isle[hall.a],{deep,places}=lairs(land);G.land=land;G.occ=D.occ;G.sea=deep;G.places=places;G.took=new Map();G.prey=new Map();G.fences=[];G.towers=new Map();G.due=[]
 for(const [a,o] of Object.entries(s.b)){if(s.isle[a]!==k||o.n=='gamehall')continue;const [x,y]=xy(+a),[w,h]=size(o.n,o.rot),p=[x+w/2,y+h/2]
  if(o.n=='palisade')G.fences.push([+a,p]);else if(o.n=='tower')G.towers.set(+a,{p,next:0});else if(!buildings[o.n].deco)G.prey.set(+a,{p,worth:w*h>4?2:1})}
}
const lives=(L,n,wave)=>Math.round(L.heart*(.6+.4*n)*(1+.2*(wave-1)))
export function rouse(G,now,n){
 const g=G.g,L=bouts[g.level],from=offing(G.sea,G.places[0],G.rand),full=lives(L,n,1)
 g.beast={mode:'swim',charge:L.charge,way:way(G.sea,from,G.places[0]),from:now,at:from,yaw:0,speed:L.speed,place:0,wave:1,waves:L.waves,full,heart:full,spits:[],fired:0,helped:0,mood:0,band:muster(G.land,G.places[0],L.band,G.rand)}
}
// how many may go under: never more than half of a small town
export const bound=G=>Math.min(bouts[G.g.level].lose,Math.max(3,Math.ceil(G.prey.size/2)))
export const lost=G=>[...G.prey.keys()].filter(a=>a in G.g.sunk).length
function dive(G,now,why){const b=G.g.beast;b.mode='dive';b.from=now;b.spits=b.spits.filter(q=>q.out);if(why)G.say(why);G.news=true}
function off(G,now){
 const b=G.g.beast,L=bouts[G.g.level],l=G.places.map((p,k)=>k).filter(k=>k!=b.place),k=l.length?b.away?l.sort((p,q)=>gap(G.places[q],b.at)-gap(G.places[p],b.at))[0]:G.one(l):0
 let w=way(G.sea,b.at,G.places[k]);if(b.away||!l.length){const o=offing(G.sea,G.places[k],G.rand);w=[...way(G.sea,b.at,o),...way(G.sea,o,G.places[k]).slice(1)]}
 b.away=false;b.place=k;b.mode='swim';b.from=now;b.way=w;b.band=muster(G.land,G.places[k],L.band,G.rand);G.news=true
}
// it goes home for good: mood 1 as a friend, 0 as proud as ever, when it has won
export function leave(G,now,mood){const b=G.g.beast,[x,y,f]=whereabouts(b,(now-b.from)/1e3);Object.assign(b,{yaw:b.mode=='swim'?f:b.yaw,mode:'calm',from:now,at:[x,y],mood,way:way(G.sea,[x,y],offing(G.sea,[x,y],G.rand)),spits:[],band:mood?b.band:[]})}
// a hit; says how many it counts for, 0 for none. One of yours (own) in the face while its mouth is open spoils the jet
// of water and counts double
export function hurt(G,now,own,face){
 const g=G.g,b=g.beast;if(g.phase!='play'||b.mode!='up'&&b.mode!='swim')return 0
 let n=1
 if(own){const l=b.spits.filter(q=>q.out||now-q.when>b.charge*1e3);if(face&&l.length<b.spits.length){b.spits=l;n=2;G.say('Right in the face! No water this time, and it counts double')}}
 else if(b.helped>=Math.floor(b.full*HELP)){b.hurt=now;G.news=true;return 0}else b.helped=(b.helped||0)+1
 b.heart-=n;b.hurt=now;b.hits=(b.hits||0)+n;G.news=true;if(b.heart>0)return n
 const [x,y,f]=whereabouts(b,(now-b.from)/1e3)
 if(b.wave>=b.waves){leave(G,now,1);b.heart=0;return n}
 b.wave++;b.full=b.heart=lives(bouts[g.level],Object.keys(g.players).length,b.wave);b.helped=0;b.at=[x,y];if(b.mode!='up')b.yaw=f;b.away=true;dive(G,now,'Off it goes! But it will be back, and angrier: wave '+b.wave+' of '+b.waves);return n
}
export function stir(G,all,now,ROCKET){
 const g=G.g,b=g.beast,L=bouts[g.level],t=(now-b.from)/1e3,anger=.9**(b.wave-1)
 if(b.mode=='swim'&&t>=long(b.way)/b.speed){
  const p=b.way.at(-1),near=[...G.prey].filter(([a,q])=>!(a in g.sunk)&&gap(q.p,p)<PREY).map(([,q])=>q.p),c=near.length?near.reduce((s,q)=>[s[0]+q[0]/near.length,s[1]+q[1]/near.length],[0,0]):[g.hall.x,g.hall.y]
  Object.assign(b,{mode:'up',from:now,at:p,yaw:Math.atan2(c[1]-p[1],c[0]-p[0]),hits:0});b.next=now+(RISE+.6)*1e3;b.drum=b.band.map(()=>now+(RISE+G.rand()*4)*1e3);G.say('There it is! Fire! When its mouth opens, aim for the face')
 }else if(b.mode=='dive'&&t>=DIVE)off(G,now)
 else if(b.mode=='up'){
  if(b.hits>=Math.ceil(b.full*.6)&&b.heart>0)return dive(G,now,'It has had enough of this place, and dives')
  if(t>=L.stay){dive(G,now,'It dives. Where will it come up?');return}
  if(now>=b.next&&t<L.stay-b.charge-1){b.next=now+L.spit*anger*(.8+G.rand()*.4)*1e3;spit(G,all,now)}
  const shot=(by,p,sure)=>{const q=[b.at[0]+Math.cos(b.yaw)*.2,b.at[1]+Math.sin(b.yaw)*.2,HEAD_Z],w=aimed(p,q,ROCKET);if(!w)return;if(!sure)w[3]+=(G.rand()<.5?-1:1)*(.16+G.rand()*.1);else G.due.push(now+gap(p,q)/(Math.cos(w[4])*ROCKET.speed)*1e3);g.shots.push({n:g.fired=(g.fired||0)+1,by,way:w.map(v=>Math.round(v*1e3)/1e3),when:now,calm:true});G.news=true}
  if(t>RISE&&t<L.stay-1){
   for(const [a,q] of G.towers)if(!(a in g.sunk)&&now>=q.next&&gap(q.p,b.at)<TOWER.far){q.next=now+TOWER.every*(.9+G.rand()*.2)*1e3;shot('tower',[...q.p,TOWER.z],true)}
   b.band.forEach((q,k)=>{if(now>=b.drum[k]){b.drum[k]=now+(4+G.rand()*3)*1e3;shot('folk',[q[2],q[3],.28],G.rand()<L.aim)}})
  }
 }
 G.due=G.due.filter(q=>{if(now<q)return true;if(b.mode=='up')hurt(G,now);return false})
 for(const q of b.spits)if(!q.out&&now>=q.when+(b.charge+q.fly)*1e3){q.out=true;land_(G,q,now)}
 const n=b.spits.length;b.spits=b.spits.filter(q=>now-q.when<(b.charge+q.fly+2)*1e3);if(n!=b.spits.length)G.news=true
}
// a jet of water: at somebody near by now and then, else at one of the nearest houses; a palisade in its way catches it
function spit(G,all,now){
 const g=G.g,b=g.beast,near=Object.keys(g.players).map(id=>all.get(id)?.at).filter(p=>p&&gap(p,b.at)<PREY),l=[...G.prey].filter(([a,q])=>!(a in g.sunk)&&gap(q.p,b.at)<PREY).sort((p,q)=>gap(p[1].p,b.at)-gap(q[1].p,b.at)).slice(0,5)
 let to=null,a=-1;if(near.length&&(!l.length||G.rand()<.3))to=G.one(near).slice(0,2);else if(l.length){
  const [c,q]=G.one(l);a=c;to=q.p;const d=gap(b.at,to),off_=p=>{const f=((p[0]-b.at[0])*(to[0]-b.at[0])+(p[1]-b.at[1])*(to[1]-b.at[1]))/(d*d);return f<.1||f>1?9:Math.hypot(p[0]-b.at[0]-(to[0]-b.at[0])*f,p[1]-b.at[1]-(to[1]-b.at[1])*f)}
  const w=G.fences.filter(([c,p])=>!(c in g.sunk)&&off_(p)<1.05).sort((p,q)=>off_(p[1])-off_(q[1]))[0];if(w){a=w[0];to=w[1]}}
 if(!to)return;b.spits.push({n:++b.fired,to:to.map(v=>Math.round(v*100)/100),a,when:now,fly:.45+gap(b.at,to)*.07});G.news=true
}
function land_(G,q,now){
 const g=G.g,s=G.land.s,a=q.a;G.news=true;if(a<0||a in g.sunk||!s.b[a])return
 const fence=s.b[a].n=='palisade',n=(G.took.get(a)||0)+1;G.took.set(a,n);if(n<(fence?3:G.prey.get(a)?.worth||1)){G.say(fence?'A palisade holds the water off':'A big one is soaked. Once more and it goes under');return}
 g.sunk[a]=now;if(fence)return G.say('A palisade gives way');const left=bound(G)-lost(G);G.say(cap(nameOf(s.b[a]))+' goes under! '+(left>0?left+(left==1?' more is':' more are')+' too many':''))
}
const cap=t=>t[0].toUpperCase()+t.slice(1)
// what the browsers are told of it
export const seen=(b,now)=>({mode:b.mode,charge:b.charge,ago:now-b.from,way:b.way,at:b.at,yaw:Math.round(b.yaw*100)/100,speed:b.speed,wave:b.wave,waves:b.waves,heart:b.heart,full:b.full,mood:b.mood,band:b.band,hurt:b.hurt?now-b.hurt:null,spits:b.spits.map(q=>({n:q.n,to:q.to,ago:now-q.when,fly:q.fly}))})
