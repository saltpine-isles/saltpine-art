// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0 · Copyright 2026 Mechanacor3 (https://github.com/saltpine-isles)
// Games to play on a walk, started at a Game hall (walk.mjs shows them; crowd.mjs passes them on). The server is the
// referee: it knows where everybody is and decides who touched whom. One game at a time, never saved, and nothing of it
// reaches the world being played. The browser only keeps to the rules of movement: standing still, the edge, the pace.
import {W,H,xy,at,buildings,size} from '../../../js/world/rules.mjs'
import {cross,course,sea,picture,fold,islands,sink} from '../walk/grounds.mjs'
import {bouts,texts,wake,rouse,stir,hurt,lost,bound,leave,seen,whereabouts,BYE} from './serpent.mjs'
import * as T from './targets.mjs'
// eyes: played through one's own eyes unless whoever starts it says otherwise: from behind one sees round every corner
export const kinds={
 tag:{name:'Tag',least:2,how:'One of you is It, and passes it on with a touch. Whoever was It for the shortest time wins.'},
 hide:{name:'Hide-and-seek',least:2,eyes:true,how:'One counts, the others hide, in the shape of a barrel or a sheep if they like. Whoever is touched helps to seek.'},
 stash:{name:'Hide the pig',least:2,eyes:true,how:'One of you hides the golden pig, the others look for it.'},
 race:{name:'Race',least:1,how:'From the hall to the finish, through every gate in turn. Go round the red flags: whoever crosses them is back at the last gate.'},
 hunt:{name:'Pig hunt',least:1,eyes:true,how:'The hall has hidden golden pigs all over the place. Find the most. Good on your own, too.'},
 sardines:{name:'Sardines',least:2,eyes:true,how:'Hide-and-seek the other way round: one hides, and whoever finds them squeezes in as well. The last one looking loses. Best with three or more.'},
 photo:{name:'Photo hunt',least:1,how:'Everybody gets the same picture, taken somewhere in town. Be the first to stand where it was taken.'},
 flock:{name:'Sheep',least:1,how:'The sheep are out! All of you together drive them into the fold before the time is up. They run from whoever comes near, so get behind them.'},
 sail:{name:'Boat race',least:1,how:'Round the buoys in turn, in boats of your own. Keep off the red floats: whoever crosses them is back at the last buoy.'},
 lava:{name:'Lava',least:1,how:'The ground is lava! The grass and the roads that are left sink bit by bit, so get up on the roofs. A house goes down as well once somebody has set foot on it: jump on to the next. The last one standing wins.'},
 boom:{name:'Fireworks',least:1,how:'Everybody gets a firework launcher: bring the houses down! Most points win; the big ones take two rockets and count double. Not one is really harmed, and all of them pop back up at the end.'},
 targets:{name:'Flying targets',least:1,how:'A race with firework launchers: red and white targets fly about over the houses, and whoever is first to the goal wins. A hit is a point, the middle two. Mind the houses: hitting one costs a point.'},
 serpent:{name:'Sea serpent',least:1,how:'A sea serpent comes to town! Drive it off together with fireworks, wave after wave. When its mouth opens, hit its face: that stops the water and counts double. Palisades and Firework towers help. Every house is back at the end.'}
}
// reach: tiles from the hall one may roam, 0 for anywhere · time and hide: seconds · glow: seconds from one light to the
// next, 0 for none · fast: the pace of whoever chases · warm: whether seekers are told how near they are · big: the size of a golden pig
// for a race, on land or at sea: gates on the way, lines of flags on each leg, how long a leg and half a line are, guide: what shows the way to the next gate
export const levels={
 easy:{name:'Easy',reach:9,time:120,hide:20,glow:15,fast:1.25,warm:true,pigs:3,big:.8,gates:3,lines:1,leg:9,half:2.2,guide:'light',race:'Three gates on the way, and a light over the next one',sail:'Three buoys to round, and a light over the next one',pics:3,each:60,spot:1.5,lens:.96,photo:'Three pictures, a minute for each, and you are told how near you are',sheep:4,pace:1.2,wise:.9,fold:1.6,flock:'Four slow sheep, two minutes, and a light over the strays now and then',lava:{ring:8,time:45,lives:3,every:3,share:.72,rate:.07},lavas:'Large islands, houses that take half a minute to go, and three lives',how:'Close to the hall. A light gives the hidden away every 15 seconds, and whoever chases is faster'},
 medium:{name:'Medium',reach:16,time:180,hide:30,glow:40,fast:1.12,warm:true,pigs:5,big:.66,gates:5,lines:1,leg:13,half:3,guide:'light',race:'Five gates, longer flags, and a light over the next gate',sail:'Five buoys, more floats, and a light over the next one',pics:4,each:75,spot:1.2,lens:.96,photo:'Four pictures from a wider ring, and you are told how near you are',sheep:7,pace:1.45,wise:.75,fold:1.5,flock:'Seven sheep from farther off, and a light over the strays now and then',lava:{ring:10,time:40,lives:3,every:2.5,share:.6,rate:.09},lavas:'Smaller islands, houses that sink faster, and three lives',how:'A wider ring, and a light every 40 seconds'},
 hard:{name:'Hard',reach:28,time:300,hide:40,glow:0,fast:1,warm:false,pigs:7,big:.52,gates:7,lines:2,leg:17,half:3.4,guide:'steps',race:'Seven gates, more flags, and no light: you are only told how far it is',sail:'Seven buoys, more floats, and no light: you are only told how far it is',pics:5,each:90,spot:1,lens:.75,photo:'Five pictures, closer up, from half the town, and no hints',sheep:10,pace:1.7,wise:.6,fold:1.4,flock:'Ten quick sheep from half the town, and no lights',lava:{ring:12,time:36,lives:2,every:2,share:.52,rate:.12},lavas:'Small islands, houses in a hurry, and two lives',how:'Half the town. No lights, no hints, all equally fast'},
 impossible:{name:'Impossible',reach:0,time:600,hide:60,glow:0,fast:1,warm:false,pigs:9,big:.4,gates:10,lines:2,leg:24,half:4.2,guide:'',race:'Ten gates all over the island, and nobody tells you where',sail:'Ten buoys all over the sea, and nobody tells you where',pics:6,each:120,spot:.8,lens:.55,photo:'Six pictures from anywhere, through a long lens',sheep:14,pace:2,wise:.5,fold:1.3,flock:'Fourteen sheep, all over the island, nearly as fast as you',lava:{ring:14,time:30,lives:1,every:1.5,share:.45,rate:.16},lavas:'Bits of ground, houses that are gone in no time, and a single life',how:'Roam anywhere, for ten minutes, without any help'}
}
// for the photo hunt: pictures, seconds for each, how near is there, how wide the lens · for the sheep: how many, how fast, how well they know
// the way home, the size of the fold · lava: its ring, seconds until all the ground has sunk, lives, seconds between two sinkings, how much ground is left at first, how fast a house goes down, in tiles a second
// Fireworks. How far one may roam all over town, seconds to play and to load, how much of a rocket's way is shown before it
// is fired (all of it, or up to so many seconds), and how hard the wind blows
for(const [l,b] of Object.entries({easy:{reach:16,time:120,load:.7,line:9},medium:{reach:22,time:120,load:1,line:.45},hard:{reach:28,time:150,load:1.3,line:0},impossible:{reach:0,time:180,load:1.6,line:0,wind:1.6}}))levels[l].boom=b
Object.assign(levels.easy,{booms:'Quick to load, and a dotted line shows where the rocket goes'});Object.assign(levels.medium,{booms:'The dotted line shows only how it sets out'});Object.assign(levels.hard,{booms:'No line, and slower to load'});Object.assign(levels.impossible,{booms:'No line, slow to load, and a wind that carries rockets off'})
// a rocket's speed and fall in tiles, seconds it flies at most, how near a burst knocks people over, and where it is t seconds after
export const LOFTY=.6 // how much sooner a launcher is loaded on a tower
export const ROCKET={speed:9,fall:3.4,last:5,blast:1.3,sink:1.15}
export const flown=([x,y,z,yaw,pitch],t,wind=[0,0])=>{const c=Math.cos(pitch)*ROCKET.speed;return [x+Math.cos(yaw)*c*t+wind[0]*t*t/2,y+Math.sin(yaw)*c*t+wind[1]*t*t/2,z+Math.sin(pitch)*ROCKET.speed*t-ROCKET.fall*t*t/2]}
export const GATHER=20,SHINE=4,TOUCH=.45,HEAD=5,FORMS=12,PASS=.8,ROUND=1.35,CREAK=2,DEN=.7,SCARE=1.9 // seconds to join, a light's length, how near a touch is, a head start, shapes to hide in, how near one passes a gate and a buoy, seconds a house creaks before it goes down, how far from the first the sardines keep, from how far off a sheep runs
// Where a game is played: in the arena round the hall, the same size at every level, or all over the town as far as the
// level reaches. Boats need the open sea either way
export const ARENA=buildings.gamehall.zone,places={arena:{name:'In the arena'},town:{name:'All over town'}}
// what the menu says about a level of a game
const tight=[['Close to the hall. ',''],['A wider ring, and a','A'],['Half the town. ',''],['Roam anywhere, for ten','Ten'],[' from a wider ring',''],[', from half the town',''],[' from anywhere',''],[' from farther off',''],[' from half the town',''],[' all over the island',''],[', all over the island','']]
const BYES=(BYE+11)*1e3 // so long the end of a serpent game stays, for it to swim off
export const atSea=kind=>kind=='sail'||kind=='serpent' // played by the shore, whatever place is chosen
export const levelHow=(kind,l,place='town')=>{let t=kind=='lava'?levels[l].lavas:kind=='boom'?levels[l].booms:kind=='serpent'?texts[l]:kind=='targets'?T.texts[l]:kind!='hide'&&levels[l][kind]||levels[l].how;if(place=='arena'&&!atSea(kind))for(const [a,b] of tight)t=t.replace(a,b);return t}
const clear=t=>t<60?t+' s':Math.floor(t/60)+' min'+(t%60?' '+t%60+' s':''),list=l=>l.length<2?l.join(''):l.slice(0,-1).join(', ')+' and '+l.at(-1)
export class Games{
 constructor(rand=Math.random){this.g=null;this.rand=rand;this.news=false;this.n=0;this.best=new Map()}
 one(l){return l[Math.floor(this.rand()*l.length)]}
 who(role){return Object.keys(this.g.players).filter(id=>this.g.players[id].role==role)}
 name(id){return this.g.players[id]?.name||'Somebody'}
 say(t){this.g.said=t;this.news=true}
 // orders from those out walking: start, begin (without waiting any longer), join, leave, put (the pig, where you stand)
 take(id,m,all,now,where){
  const p=all.get(id),g=this.g;if(!p?.who||!p.at)throw Error('You are not out walking yet')
  if(m.do=='start'){
   if(g&&g.phase!='over')throw Error('A game is on already')
   if(!Object.hasOwn(kinds,m.kind)||!Object.hasOwn(levels,m.level))throw Error('No such game')
   if(m.place!=null&&!Object.hasOwn(places,m.place))throw Error('No such place')
   if(m.eyes!=null&&typeof m.eyes!='boolean')throw Error('No such view')
   // in the arena every level has the same ground, so a race there turns more often instead of running longer
   const snug=m.place=='arena'&&!atSea(m.kind),wide=m.kind=='boom'||m.kind=='targets'?{...levels[m.level],...levels[m.level].boom}:levels[m.level],L=snug?{...wide,reach:ARENA,leg:Math.min(levels[m.level].leg,ARENA),half:Math.min(levels[m.level].half,3)}:wide,lake=snug?Math.min(L.lava.ring,ARENA):L.lava.ring
   const spots=where(m.kind=='lava'?lake:m.kind=='serpent'?0:L.reach);if(m.kind=='hunt'&&spots.spots.length<L.pigs)throw Error('There is no open ground here to hide a pig on')
   const hall=spots.hall;this.l=spots.spots;this.land=spots;this.herd=this.ground=null;let way=null,more={}
   // one course a day for each hall and level
   if(m.kind=='race'||m.kind=='sail'){let d=(Math.floor(now/864e5)*131+hall.a*7+(snug?5003:0)+Object.keys(levels).indexOf(m.level)*1009)%2147483646+1;const dice=()=>(d=d*16807%2147483647)/2147483647
    if(m.kind=='race')way=course(spots,L,dice);else{const w=sea(spots);way={...course(w,{...L,leg:L.leg*1.6,half:L.half*1.5,clear:.9},dice),start:[w.x,w.y]}}}
   if(m.kind=='flock'){const f=fold(spots,L,this.rand);this.ground=f.ground;this.herd=f.sheep.map(([x,y])=>({x,y,f:this.rand()*6.28,home:false,go:0}));more={fold:f.fold}}
   if(m.kind=='lava'){let a=null,R=lake;for(const least of [55,55,55,30]){a=islands(where(R),{...L.lava,ring:R,least},this.rand);if(a)break;if(least>30&&!snug)R+=2}if(!a)throw Error('There is not enough open ground here');this.occ=a.occ;this.safe=a.safe;this.soon=new Set();more={safe:[...a.safe],soon:[],ring:R}}
   if(m.kind=='boom'){ // what may be brought down: every building standing in the ring, or on the island
    const {s:w,D}=spots,k=w.isle[hall.a];this.occ=D.occ;this.prey=new Map();this.took=new Map();for(const [a,o] of Object.entries(w.b)){const [u,v]=xy(+a),[p,q]=size(o.n,o.rot);if(L.reach?Math.hypot(u+p/2-hall.x,v+q/2-hall.y)<L.reach:w.isle[a]===k)this.prey.set(+a,buildings[o.n].deco?0:p*q>4?2:1)}
    if([...this.prey.values()].filter(Boolean).length<3)throw Error('There is not enough here to bring down');const f=this.rand()*6.283,h=L.boom.wind||0;more={wind:[Math.cos(f)*h,Math.sin(f)*h].map(v=>Math.round(v*100)/100),shots:[]}}
   if(m.kind=='serpent'){wake(this,spots);const f=this.rand()*6.283,h=(levels[m.level].boom.wind||0)*.7;more={wind:[Math.cos(f)*h,Math.sin(f)*h].map(v=>Math.round(v*100)/100),shots:[]}}
   if(m.kind=='targets'){this.occ=spots.D.occ;const f=this.rand()*6.283,h=(levels[m.level].boom.wind||0)*.7;more={wind:[Math.cos(f)*h,Math.sin(f)*h].map(v=>Math.round(v*100)/100),shots:[]}}
   if(m.kind=='photo'){const p=picture(spots,this.rand);if(!p)throw Error('There is no place here to take a picture from');this.shots=[p.at];more={pic:{n:1,...p}}}
   this.g={n:++this.n,kind:m.kind,level:m.level,by:p.who.name,hall,phase:'gather',until:now+GATHER*1e3,players:{},pigs:[],way,place:snug?'arena':'town',eyes:m.eyes??!!kinds[m.kind].eyes,ring:atSea(m.kind)?0:m.kind=='lava'?lake:L.reach,...more,lit:false,said:''};this.gone=new Map();this.join(id,p);this.say(p.who.name+' starts a game')
   if(all.size<2&&kinds[m.kind].least<2)this.begin(now,all)
  }else if(!g)throw Error('There is no game on')
  else if(m.do=='join'){if(g.phase=='over')throw Error('That game is over');if(!g.players[id]){this.join(id,p);this.say(p.who.name+' joins in')}}
  else if(m.do=='begin'){if(!g.players[id]||g.phase!='gather')throw Error('It has begun');if(Object.keys(g.players).length<kinds[g.kind].least)throw Error(kinds[g.kind].name+' takes at least two. Wait for somebody to join');this.begin(now,all)}
  else if(m.do=='leave')this.leave(id,now)
  else if(m.do=='fire')this.fire(id,p,m,now)
  else if(m.do=='burst')this.burst(id,m,now)
  else if(m.do=='put'){if(g.kind!='stash'||g.phase!='hide'||g.players[id]?.role!='hide')throw Error('You have nothing to put down');this.stash(id,p,now)}
  else throw Error('No such order')
 }
 // whoever comes late chases or looks along
 join(id,p){const g=this.g;g.players[id]={name:p.who.name,role:g.phase=='gather'?'wait':{tag:'run',hide:'seek',stash:'seek',hunt:'hunt',race:'race',sail:'race',sardines:'seek',photo:'look',flock:'herd',lava:'out',boom:'fire',targets:'fire',serpent:'fire'}[g.kind],score:0,gate:0,back:0};this.news=true}
 leave(id,now){
  const g=this.g,p=g?.players[id];if(!p)return;delete g.players[id];this.say(p.name+' leaves the game');if(g.phase=='gather'||g.phase=='over'){if(!Object.keys(g.players).length)this.g=null;return}
  const left=Object.keys(g.players);if(!left.length){this.g=null;return}if(left.length<kinds[g.kind].least)return this.over(now,left.length?'Everybody else has gone':'')
  if(p.role=='it'){const n=this.one(left);g.players[n].role='it';g.hold=now+HEAD*1e3;this.say(p.name+' has gone. '+this.name(n)+' is It')}
  else if(p.role=='hide'&&g.kind=='stash'&&!g.pigs.length)this.over(now,p.name+' has gone, and the pig as well')
  else if(g.kind=='hide'&&p.role=='seek'&&!this.who('seek').length){const n=this.one(left);g.players[n].role='seek';this.say(p.name+' has gone. '+this.name(n)+' seeks now')}
  else if(g.kind=='sardines'&&!this.who('hide').length)this.over(now,p.name+' has gone, and nobody is hiding any more')
  if(g.phase!='over')this.done(now)
 }
 begin(now,all){
  const g=this.g,L=levels[g.level],ids=Object.keys(g.players);if(ids.length<kinds[g.kind].least)return this.over(now,'Nobody else joined in')
  const n=this.one(ids),set=(a,b)=>{for(const id of ids)g.players[id].role=id==n?a:b};g.from=now
  if(g.kind=='tag'){set('it','run');g.phase='play';g.until=now+L.time*1e3;g.hold=now+HEAD*1e3;this.say(this.name(n)+' is It. Run!')}
  if(g.kind=='hide'){set('seek','hide');g.phase='hide';g.until=now+L.hide*1e3;this.say(this.name(n)+' counts. Hide!')}
  if(g.kind=='stash'){set('hide','seek');g.phase='hide';g.until=now+L.hide*1e3;this.say(this.name(n)+' hides the pig')}
  if(g.kind=='sardines'){set('hide','seek');g.first=n;g.phase='hide';g.until=now+L.hide*1e3;this.say(this.name(n)+' hides, and the rest of you count')}
  if(g.kind=='photo'){set('look','look');g.phase='play';g.until=now+L.each*1e3;this.say('Where was this taken?')}
  if(g.kind=='flock'){set('herd','herd');g.phase='play';g.until=now+L.time*1e3;this.say('The sheep are out!')}
  if(g.kind=='lava'){set('dodge','dodge');for(const id of ids)g.players[id].lives=L.lava.lives;g.phase='play';g.hold=g.from=now+(HEAD+2)*1e3;g.until=g.from+(L.lava.time*1.7+3/L.lava.rate+5)*1e3;
   // when each house goes down by itself, if nobody sets it going before
   g.sunk={};g.rate=L.lava.rate;this.due=new Map();const {x,y}=g.hall,R=g.ring;this.occ.forEach((a,i)=>{if(a>=0&&!this.due.has(a)){const [u,v]=xy(i);if(Math.hypot(u+.5-x,v+.5-y)<R)this.due.set(a,g.from+L.lava.time*(.7+this.rand())*1e3)}});g.many=ids.length>1;g.size=this.safe.size;g.waves=0;this.say('Get to the grass, a road or a roof!')}
  if(g.kind=='boom'){set('fire','fire');g.phase='play';g.hold=g.from=now+HEAD*1e3;g.until=g.from+L.boom.time*1e3;g.sunk={};g.rate=ROCKET.sink;this.say('Load your launchers…')}
  if(g.kind=='serpent'){set('fire','fire');g.phase='play';g.hold=g.from=now+HEAD*1e3;g.until=g.from+bouts[g.level].time*1e3;g.sunk={};g.rate=ROCKET.sink*.7;rouse(this,now,ids.length);this.say('Something big is out there…')}
  if(g.kind=='targets'){set('fire','fire');g.phase='play';g.hold=g.from=now+HEAD*1e3;g.until=g.from+T.meets[g.level].time*1e3;T.open(this,now);this.say('Load your launchers…')}
  if(g.way){set('race','race');g.phase='play';g.hold=g.from=now+HEAD*1e3;g.until=g.from+L.time*1e3;this.say('Ready…')}
  if(g.kind=='hunt'){set('hunt','hunt');g.phase='play';g.until=now+L.time*1e3;this.scatter(L.pigs);this.say(L.pigs+' golden pigs are out there')}
 }
 // the hall hides the pigs, apart from each other and rather behind something than in the open
 scatter(n){
  const g=this.g,l=[...this.l];for(let apart=5;g.pigs.length<n&&apart>=0;apart--)for(let k=0;k<200&&g.pigs.length<n;k++){
   let r=this.rand()*l.reduce((t,q)=>t+q[2],0);const [x,y]=l.find(q=>(r-=q[2])<=0)||l.at(-1);if(g.pigs.some(p=>Math.hypot(p[0]-x,p[1]-y)<apart||p[0]==x&&p[1]==y))continue
   g.pigs.push([x,y,null])
  }
 }
 stash(id,p,now){const g=this.g;g.pigs=[[p.at[0],p.at[1],p.at[2]]];g.phase='play';g.from=now;g.until=now+levels[g.level].time*1e3;this.say('The pig is hidden. Go and find it')}
 step(all,now){
  const g=this.g;if(!g)return;const dt=now-(this.last||now);this.last=now
  // a line that broke may come back; after five seconds it is a goodbye
  for(const id of Object.keys(g.players)){const p=all.get(id);if(p?.at)this.gone.delete(id);else if(!this.gone.has(id))this.gone.set(id,now);else if(now-this.gone.get(id)>5e3){this.leave(id,now);if(this.g!==g||g.phase=='over')return}}
  if(g.phase=='over'){if(now>=g.until){this.g=null;this.news=true}return}
  if(g.phase=='gather'){if(now>=g.until)this.begin(now,all);return}
  if(g.phase=='hide'){if(now>=g.until){if(g.kind=='stash'){const [id]=this.who('hide'),p=all.get(id);if(p?.at)this.stash(id,p,now)}else{g.phase='play';g.from=now;g.until=now+levels[g.level].time*1e3;if(g.kind=='sardines'){const p=all.get(g.first)?.at||[g.hall.x,g.hall.y];g.den=[p[0],p[1]]}this.say(g.kind=='sardines'?'Off you go. Find '+this.name(g.first)+' and squeeze in':'Ready or not, here I come!')}}return}
  const L=levels[g.level],t=(now-g.from)/1e3,lit=!g.way&&!['photo','lava','boom','serpent','targets'].includes(g.kind)&&L.glow>0&&t>=L.glow&&t%L.glow<SHINE;if(lit!=g.lit){g.lit=lit;this.news=true}
  const touch=(id,q)=>{const p=all.get(id)?.at;return p&&q&&Math.hypot(p[0]-q[0],p[1]-q[1])<TOUCH&&(q[2]==null||Math.abs(p[2]-q[2])<.6)}
  if(g.kind=='tag'){
   const [it]=this.who('it');if(it&&now>=(g.hold||0)){g.players[it].score+=dt/1e3;const n=this.who('run').find(id=>touch(it,all.get(id)?.at))
    if(n){g.players[it].role='run';g.players[n].role='it';g.hold=now+3e3;this.say(this.name(it)+' caught '+this.name(n)+'. '+this.name(n)+' is It')}}
  }else if(g.kind=='hide'){
   for(const id of this.who('hide')){const by=this.who('seek').find(q=>touch(q,all.get(id)?.at));if(by){g.players[id].role='seek';g.players[id].at=Math.round(t);g.players[by].score++;g.last=id;this.say(this.name(by)+' found '+this.name(id))}}
  }else if(g.kind=='sardines'){
   for(const id of this.who('seek'))if(this.who('hide').some(q=>touch(id,all.get(q)?.at))){const p=g.players[id];p.role='hide';p.score=Math.max(1,Math.round(t));g.found=[...g.found||[],id];const n=this.who('seek').length;this.say(p.name+' has squeezed in'+(n?', '+n+(n>1?' are':' is')+' still looking':''))}
  }else if(g.way){if(now>=g.from)this.run(all,now,t)}
  else if(g.kind=='photo')this.shoot(all,now)
  else if(g.kind=='flock')this.drive(all,now,Math.min(.25,dt/1e3))
  else if(g.kind=='boom'){if(now>=g.from&&!g.off){g.off=true;this.say('Fire at will!')}g.shots=g.shots.filter(q=>now-q.when<6e3)}
  else if(g.kind=='serpent'){g.shots=g.shots.filter(q=>now-q.when<6e3);stir(this,all,now,ROCKET)}
  else if(g.kind=='targets'){g.shots=g.shots.filter(q=>now-q.when<6e3);T.stir(this,all,now)}
  else if(g.kind=='lava')this.burn(all,now,Math.min(.25,dt/1e3),t)
  else for(const q of [...g.pigs]){const by=this.who(g.kind=='hunt'?'hunt':'seek').find(id=>touch(id,q));if(by){g.pigs.splice(g.pigs.indexOf(q),1);g.players[by].score++;g.last=by;this.say(this.name(by)+' found '+(g.kind=='hunt'?'a pig'+(g.pigs.length?', '+g.pigs.length+' to go':', the last one'):'the pig'))}}
  this.done(now)
 }
 // a race: through the gates in turn, and back to the last one for whoever crosses a line of flags
 run(all,now,t){
  const g=this.g,{points,flags}=g.way;if(!g.off){g.off=true;this.say('Go!')}
  for(const id of this.who('race')){
   const r=g.players[id],p=all.get(id)?.at,q=r.last;if(!p)continue;r.last=[p[0],p[1]]
   // a jump of more than two tiles is somebody being set down, not a step
   if(q&&now>(r.sent||0)&&Math.hypot(p[0]-q[0],p[1]-q[1])<2&&flags.some(f=>cross(q,p,[f[0],f[1]],[f[2],f[3]]))){r.back++;r.sent=now+1500;this.say(r.name+' crossed the '+(g.kind=='sail'?'floats':'flags'));continue}
   if(now<=(r.sent||0))continue;const n=points[r.gate];if(Math.hypot(p[0]-n[0],p[1]-n[1])>(g.kind=='sail'?ROUND:PASS))continue
   r.gate++;this.news=true;if(r.gate<points.length){this.say(r.name+(g.kind=='sail'?' is round buoy ':' is through gate ')+r.gate);continue}
   r.role='home';r.score=Math.round(t*10)/10;const others=this.who('race').length;if(this.who('home').length==1&&others)g.until=Math.min(g.until,now+30e3);this.say(r.name+' is home after '+r.score+' s'+(others&&this.who('home').length==1?'. 30 s for the rest':''))
  }
 }
 // a photo hunt: whoever stands where the picture was taken has it, and the next one comes out of the box
 shoot(all,now){
  const g=this.g,L=levels[g.level],q=g.pic.at,by=this.who('look').map(id=>({id,d:all.get(id)?.at?Math.hypot(all.get(id).at[0]-q[0],all.get(id).at[1]-q[1]):9})).sort((a,b)=>a.d-b.d)[0],got=by&&by.d<L.spot;if(!got&&now<g.until)return
  if(got)g.players[by.id].score++;const said=(got?this.name(by.id)+' found it':'Nobody found it')+(g.pic.by?', by '+g.pic.by:''),p=g.pic.n<L.pics&&picture(this.land,this.rand,this.shots);if(!p){g.end=said;return}
  this.shots.push(p.at);g.pic={n:g.pic.n+1,...p};g.until=now+L.each*1e3;this.say(said)
 }
 // the way home from (x, y): downhill over the steps to the fold
 home(x,y){const i=at(Math.floor(x),Math.floor(y)),n=this.ground.get(i);if(!(n>1))return [this.g.fold[0]-x,this.g.fold[1]-y];let u=0,v=0;for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const m=this.ground.get(at(Math.floor(x)+a,Math.floor(y)+b));if(m<n){u+=a+(a?0:Math.floor(x)+.5-x);v+=b+(b?0:Math.floor(y)+.5-y)}}return [u,v]}
 // sheep: they graze, and run from people, rather toward each other and rather homeward; in the fold they stay
 drive(all,now,dt){
  const g=this.g,L=levels[g.level],[X,Y,r]=g.fold,folk=Object.keys(g.players).map(id=>({id,p:all.get(id)?.at})).filter(q=>q.p),can=(x,y)=>this.ground.has(at(Math.floor(x),Math.floor(y)))
  for(const b of this.herd){
   let ax=0,ay=0,f=0;if(!b.home)for(const {p} of folk){const dx=b.x-p[0],dy=b.y-p[1],d=Math.max(.05,Math.hypot(dx,dy)),w=1-d/SCARE;if(w>0){ax+=dx/d*w;ay+=dy/d*w;f=Math.max(f,w)}}
   if(f>0&&!(b.bolt>0))for(const o of this.herd){if(o==b||o.home)continue;const dx=o.x-b.x,dy=o.y-b.y,d=Math.hypot(dx,dy);if(d>3||d<.01)continue;const w=d<.4?-.5:.12;ax+=dx/d*w;ay+=dy/d*w}
   if(f>0&&!(b.bolt>0)){const l=Math.hypot(ax,ay)||1,[u,v]=this.home(b.x,b.y),m=Math.hypot(u,v)||1;ax=ax/l+u/m*L.wise;ay=ay/l+v/m*L.wise}
   if(b.bolt>0){b.bolt-=dt;b.go=L.pace*1.25}
   else if(f>0){b.f=Math.atan2(ay,ax);b.go=Math.min(L.pace,.5+L.pace*f*1.7)}
   else if((b.wait=(b.wait||0)-dt)<0){b.wait=1+this.rand()*3;b.f=this.rand()*6.28;b.go=this.rand()<.5?.16:0}
   if(!b.go)continue
   // along whatever is in the way; with no way out it bolts past you
   let went=false;for(const k of [0,.5,-.5,1,-1,1.5,-1.5]){const a=b.f+k,x=b.x+Math.cos(a)*b.go*dt,y=b.y+Math.sin(a)*b.go*dt;if(b.home?Math.hypot(x-X,y-Y)>r*.8:!can(x+Math.cos(a)*.16,y+Math.sin(a)*.16))continue;b.x=x;b.y=y;b.f=a;went=true;break}
   if(!went&&!b.home){b.f+=2+this.rand()*2.3;b.bolt=f>.3?.7:0}
   if(!b.home&&Math.hypot(b.x-X,b.y-Y)<r-.2){b.home=true;b.go=0;b.bolt=0;const by=folk.sort((p,q)=>Math.hypot(p.p[0]-b.x,p.p[1]-b.y)-Math.hypot(q.p[0]-b.x,q.p[1]-b.y))[0];if(by)g.players[by.id].score++;const n=this.herd.filter(o=>!o.home).length;this.say((by?this.name(by.id)+' brought one home':'One is home')+(n?', '+n+' to go':''))}
  }
 }
 // lava: the islands sink bit by bit, the houses from when they are stepped on, and whoever is on neither for more than a
 // moment is burnt. The browsers know how high a roof is; here it is enough that somebody stands on something by a house
 burn(all,now,dt,t){
  const g=this.g,L=levels[g.level].lava;if(now<g.from)return;if(!g.off){g.off=true;this.say('It burns!')}
  const k=Math.floor(t/L.every);if(k>g.waves){
   for(const i of this.soon)this.safe.delete(i);const all_=Math.floor(L.time/L.every),rest=new Set(this.safe);this.soon=new Set(sink(rest,k>=all_-1?999:Math.ceil(g.size/all_),this.rand));g.waves=k;g.safe=[...this.safe];g.soon=[...this.soon];this.news=true
  }
  const go=(a,when)=>{g.sunk[a]=when;this.due.delete(a);this.news=true};for(const [a,when] of this.due)if(now>=when)go(a,now+CREAK*1e3)
  for(const id of this.who('dodge')){
   const r=g.players[id],p=all.get(id)?.at;if(!p)continue;const by=(u,v)=>at(Math.floor(p[0]+u),Math.floor(p[1]+v)),near=d=>[[0,0],[d,0],[-d,0],[0,d],[0,-d]],air=p[4]==2
   let cool=near(.13).some(([u,v])=>this.safe.has(by(u,v)));const own=this.occ[by(0,0)]??-1
   if(!cool&&own>=0){if(this.due.has(own)&&!air)go(own,now+CREAK*1e3);cool=!(own in g.sunk)||now<g.sunk[own]+300}
   if(!cool&&p[2]>.07)cool=near(.3).some(([u,v])=>this.occ[by(u,v)]>=0) // on a roof, or its eaves
   if(cool||now<(r.sent||0)){r.hot=0;continue}
   r.hot=(r.hot||0)+dt;if(r.hot<(air?2:.3))continue
   r.hot=0;r.back++;r.lives--;r.sent=now+2500;this.news=true
   if(r.lives>0)this.say(r.name+' burnt their feet');else{r.role='out';r.score=Math.round(t);const n=this.who('dodge').length;this.say(r.name+' is out'+(n>1?', '+n+' left':''))}
  }
 }
 // fireworks: whoever fires says from where and which way, and everybody's browser flies the rocket by the same rule. What
 // it runs into only the browsers know, who have the walls: the one who fired tells, and here it is seen whether that can be
 fire(id,p,m,now){
  const g=this.g,r=g.players[id];if(!g.shots||g.phase!='play'||r?.role!='fire'||now<g.from)throw Error('Not now')
  const q=m.way;if(!Array.isArray(q)||q.length!=5||!q.every(Number.isFinite)||Math.abs(q[4])>1.6||Math.hypot(q[0]-p.at[0],q[1]-p.at[1])>1.5||Math.abs(q[2]-p.at[2])>1.5)throw Error('Not a way to fire')
  if(now<(r.ready||0))return;r.ready=now+levels[g.level].boom.load*(this.lofty(p.at)?LOFTY:1)*1e3-150;g.shots.push({n:g.fired=(g.fired||0)+1,by:id,way:q.map(v=>Math.round(v*1e3)/1e3),when:now});this.news=true
 }
 // up on a firework tower?
 lofty(p){const a=this.occ?.[at(Math.floor(p[0]),Math.floor(p[1]))]??-1;return a>=0&&p[2]>1&&this.land.s.b[a]?.n=='tower'}
 burst(id,m,now){
  const g=this.g,r=g.players[id],shot=g.shots&&g.phase=='play'&&g.shots.find(q=>q.by==id&&!q.done&&Math.abs(q.way[3]-m.yaw)<.002);if(!shot)return
  if(g.kind=='serpent'){ // the serpent: did the rocket pass where it is now?
   shot.done=true;const [x,y]=whereabouts(g.beast,(now-g.beast.from)/1e3),end=Math.min(ROCKET.last,(now-shot.when)/1e3+.4);for(let t=0;t<end;t+=.03){const q=flown(shot.way,t,g.wind);if(q[2]<3.2&&Math.hypot(q[0]-x,q[1]-y)<1.5){r.score+=hurt(this,now,true,m.face===true&&q[2]>.9);return}}return
  }
  if(g.kind=='targets'){shot.done=true;return T.burst(this,r,shot,m,now,t=>flown(shot.way,t,g.wind))}
  if(!Number.isInteger(m.a))return
  shot.done=true;const a=m.a,[x,y]=Array.isArray(m.at)?m.at:[];if(!Number.isFinite(x)||!Number.isFinite(y)||!this.prey.has(a)||a in g.sunk)return
  // near the building it says, and somewhere on the rocket's way
  if(![[0,0],[.3,0],[-.3,0],[0,.3],[0,-.3]].some(([u,v])=>this.occ[at(Math.floor(x+u),Math.floor(y+v))]===a))return
  let near=9;for(let t=0;t<ROCKET.last;t+=.05){const [u,v]=flown(shot.way,t,g.wind);near=Math.min(near,Math.hypot(u-x,v-y))}if(near>.6)return
  const worth=this.prey.get(a),hits=(this.took.get(a)||0)+1;this.took.set(a,hits);this.news=true;if(hits<worth){this.say(r.name+' shook a big one. Once more!');return}
  g.sunk[a]=now;r.score+=worth;const left=[...this.prey].filter(([b,v])=>v&&!(b in g.sunk)).length;if(worth)this.say(r.name+' brought one down, '+left+' still standing')
 }
 // where the sheep are, for the browsers, a few times a second
 sheep(now){if(!this.herd||this.g?.phase!='play'||now-(this.told||0)<180&&now>=this.told)return null;this.told=now;return this.herd.map(b=>[Math.round(b.x*100)/100,Math.round(b.y*100)/100,Math.round(b.f*100)/100,b.home?1:0])}
 // against the best time so far
 timed(key,name,score){const b=this.best.get(key);if(!b||score<b.score)this.best.set(key,{name,score});return b?score<b.score?'A new best!':'Best so far: '+b.name+', '+b.score+' s':'The time to beat!'}
 // is it decided?
 done(now){
  const g=this.g;if(!g||g.phase!='play')return;const late=now>=g.until,ids=Object.keys(g.players),t=Math.round((now-g.from)/1e3)
  if(g.kind=='tag'&&late){const l=ids.sort((a,b)=>g.players[a].score-g.players[b].score),best=Math.round(g.players[l[0]].score);this.over(now,list(l.filter(id=>Math.round(g.players[id].score)==best).map(id=>this.name(id)))+' wins, It for only '+clear(best))}
  if(g.kind=='hide'){const l=this.who('hide');if(!l.length)this.over(now,g.last&&g.players[g.last]?this.name(g.last)+' held out longest: '+clear(t):'Everybody is found');else if(late)this.over(now,list(l.map(id=>this.name(id)))+(l.length>1?' were':' was')+' never found')}
  if(g.kind=='stash'){if(!g.pigs.length)this.over(now,(g.players[g.last]?this.name(g.last):'Somebody')+' found the pig after '+clear(t));else if(late)this.over(now,'Nobody found the pig. '+(this.who('hide').map(id=>this.name(id))[0]||'The one who hid it')+' wins')}
  if(g.way&&(late||!this.who('race').length)){
   const [w]=this.who('home').sort((a,b)=>g.players[a].score-g.players[b].score);if(!w)return this.over(now,'Nobody made it to the finish')
   const p=g.players[w]
   this.over(now,(ids.length>1?p.name+' wins in ':'Home in ')+p.score+' s. '+this.timed(JSON.stringify(g.way),p.name,p.score))
  }
  if(g.kind=='sardines'){const l=this.who('seek'),f=(g.found||[]).filter(id=>g.players[id]),who=this.name(g.first)
   if(!l.length)this.over(now,f.length>1?this.name(f[0])+' found the hiding place first, '+this.name(f.at(-1))+' last':f.length?this.name(f[0])+' found '+who+' after '+clear(t):'Nobody is looking any more');else if(late)this.over(now,f.length?list(l.map(id=>this.name(id)))+' never found the others':'Nobody found '+who)}
  if(g.kind=='photo'&&g.end){const top=Math.max(0,...ids.map(id=>g.players[id].score)),l=ids.filter(id=>g.players[id].score==top),n=levels[g.level].pics;this.over(now,g.end+'. '+(!top?'No luck today':ids.length<2?top+' of '+n+' found':list(l.map(id=>this.name(id)))+(l.length>1?' share it with ':' wins with ')+top+(l.length>1?' each':'')))}
  if(g.kind=='flock'){const n=this.herd.length,home=this.herd.filter(b=>b.home).length;if(home==n)this.over(now,'All '+n+' sheep are home after '+clear(t)+'. '+this.timed(['flock',g.level,g.place,g.hall.a,ids.length].join(),ids.length>1?'the '+ids.length+' of you':g.players[ids[0]].name,t));else if(late)this.over(now,home+' of '+n+' sheep are home. The rest sleep outside')}
  if(g.kind=='lava'){const l=this.who('dodge'),alone=!g.many;if(late||l.length<(alone?1:2)){for(const id of l)g.players[id].score=Math.max(0,t);const w=ids.sort((a,b)=>g.players[b].score-g.players[a].score)[0],p=g.players[w],key=['lava',g.level,g.place,g.hall.a].join(),b=this.best.get(key)
   if(alone){if(!b||p.score>b.score)this.best.set(key,{name:p.name,score:p.score});this.over(now,p.name+' lasted '+clear(p.score)+'. '+(b?p.score>b.score?'A new best!':'Best so far: '+b.name+', '+clear(b.score):'The time to beat!'))}else this.over(now,(l.length?list(l.map(id=>this.name(id))):p.name)+(l.length>1?' are left standing':' is the last one standing')+', after '+clear(p.score))}}
  if(g.kind=='boom'){const all=[...this.prey].filter(([,v])=>v),left=all.filter(([a])=>!(a in g.sunk)).length;if(late||!left){
   const top=Math.max(0,...ids.map(id=>g.players[id].score)),l=ids.filter(id=>g.players[id].score==top),key=['boom',g.level,g.place,g.hall.a,ids.length].join()
   this.over(now,(!left?'Everything is down after '+clear(t)+'. '+this.timed(key,ids.length>1?'the '+ids.length+' of you':g.players[ids[0]].name,t):all.length-left+' of '+all.length+' are down')+(!left&&ids.length<2?'':!top?'. A quiet evening':ids.length>1?'. '+list(l.map(id=>this.name(id)))+(l.length>1?' share it with ':' wins with ')+top:''))}}
  if(g.kind=='targets'){const goal=T.meets[g.level].goal,l=ids.sort((a,b)=>g.players[b].score-g.players[a].score),p=g.players[l[0]],same=l.filter(id=>g.players[id].score==p.score)
   if(p.score>=goal)this.over(now,(ids.length>1?p.name+' wins the race to '+goal+' in ':'All '+goal+' points in ')+clear(t)+'. '+this.timed(['targets',g.level,g.place,g.hall.a,ids.length].join(),p.name,t))
   else if(late)this.over(now,'Time is up. '+(!p.score?'The targets win this one':ids.length<2?p.score+' of '+goal+' points':list(same.map(id=>this.name(id)))+(same.length>1?' share it with ':' wins with ')+p.score))}
  if(g.kind=='serpent'){const b=g.beast,n=lost(this),wet=n?'. '+n+(n>1?' buildings':' building')+' got wet':'. Not one house got wet';if(b.mode=='calm'){this.over(now,'Friends at last, after '+clear(t)+wet+'. '+this.timed(['serpent',g.level,g.hall.a,ids.length].join(),ids.length>1?'the '+ids.length+' of you':g.players[ids[0]].name,t));g.until=now+BYES}
   // time is up and the town still stands: no record, but it has had its fun and leaves as a friend as well
   else if(late||n>=bound(this)){const kind=n<bound(this);leave(this,now,kind?1:0);this.over(now,kind?'Time is up. It had its fun and waves goodbye'+wet:'Too much is under water: the serpent has won, this time. In wave '+b.wave+' of '+b.waves);if(kind)g.until=now+BYES}}
  if(g.kind=='hunt'&&(late||!g.pigs.length)){const top=Math.max(0,...ids.map(id=>g.players[id].score)),l=ids.filter(id=>g.players[id].score==top),n=levels[g.level].pigs
   this.over(now,!top?'Not one pig found':ids.length<2?top+' of '+n+' pigs found'+(late?'':' in '+clear(t)):list(l.map(id=>this.name(id)))+(l.length>1?' share it with ':' wins with ')+top+(top>1?' pigs':' pig')+(l.length>1?' each':''))}
 }
 // how everybody did, the best first
 tally(){
  const g=this.g,l=Object.values(g.players),race=!!g.way||g.kind=='sardines',low=race||g.kind=='tag',v=p=>race&&!p.score?1e9:p.score;l.sort((a,b)=>(low?v(a)-v(b):v(b)-v(a))||(a.role=='out')-(b.role=='out'))
  return l.map(p=>p.name+' '+(race&&!p.score?g.kind=='sardines'&&p.role=='hide'?'hid':'–':(g.way?p.score:Math.round(p.score))+(low||g.kind=='lava'?' s':g.kind=='serpent'?p.score==1?' hit':' hits':''))).join(' · ')
 }
 over(now,said){const g=this.g;g.phase='over';g.lit=false;g.tally=this.tally();g.until=now+15e3;this.say(said)}
 // what the browsers are told: times as what is left of them, since no two clocks agree
 view(now){
  const g=this.g;if(!g)return null;const {n,kind,level,by,hall,phase,lit,said,pigs,way,ring,tally,pic,den,safe,soon,sunk,rate}=g
  return {...(g.shots?{shots:g.shots.map(q=>({n:q.n,by:q.by,way:q.way,...(q.calm?{calm:true}:{}),ago:now-q.when})),wind:g.wind}:{}),...(g.beast?{beast:seen(g.beast,now)}:{}),...(g.marks?{marks:g.marks,clock:now-g.from}:{}),n,kind,level,place:g.place,eyes:g.eyes,by,hall,phase,lit,said,pigs,ring,tally,fold:g.fold,...(pic?{pic:{n:pic.n,at:pic.at}}:{}),den,safe,soon,rate,...(sunk?{age:Math.max(0,now-g.from),sunk:Object.fromEntries(Object.entries(sunk).map(([a,at_])=>[a,Math.round((now-at_)/10)/100]))}:{}),...(way?{way}:{}),left:Math.max(0,g.until-now),hold:Math.max(0,(g.hold||0)-now),players:Object.fromEntries(Object.entries(g.players).map(([id,p])=>[id,{name:p.name,role:p.role,score:way?p.score:Math.round(p.score),...(way?{gate:p.gate}:{}),...(way||g.kind=='lava'||g.marks?{back:p.back}:{}),...(g.kind=='lava'?{lives:p.lives}:{})}]))}
 }
}
