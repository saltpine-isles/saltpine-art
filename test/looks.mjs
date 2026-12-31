// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0 · Copyright 2026 Mechanacor3 (https://github.com/saltpine-isles)
// The looks: models, pictures, the walk, the games on it, the workshop. Run by test/run.mjs, which puts the art part
// into the engine first.
import {unlocked,standing,spirits,cultures,join,advance,act,canBuild,derive,side,xy,W,H,N,buildings,size,levels,quality,migrate,goods,trades,callings,settleIn,newLook} from '../site/js/world/rules.mjs'
import {fresh} from './testworld.mjs' // always the same chart; worlds that people start are drawn: `drawn`
import {patch} from '../site/js/world/sync.mjs'
import {pics,frame} from '../site/art/js/board/pixelset.mjs'
import {themes} from '../site/art/js/board/art.mjs'
import {Model,table,ink} from '../site/art/js/models/pixel.mjs'
import {things,patterns,faces,blank,clean,build,jobs,LIMIT,BOX,letter} from '../site/art/js/models/designs.mjs'
import {Solid} from '../site/art/js/models/stage.mjs'
import {bases} from '../site/art/js/models/bases.mjs'
import {shelf as shelf_,Clash} from '../site/js/host/shelf.mjs'
import {Crowd} from '../site/art/js/walk/crowd.mjs'
import {isWalker} from '../site/js/host/host.mjs'
import {changes} from '../site/js/sound/hear.mjs'
import {meets,whereis,flies} from '../site/art/js/games/targets.mjs'
import {Games,kinds as gameKinds,levels as gameLevels,levelHow,ARENA,flown,GATHER,HEAD,CREAK,atSea,ROCKET} from '../site/art/js/games/games.mjs'
import {bouts,hurt,lost,bound,aimed} from '../site/art/js/games/serpent.mjs'
import {place as hallPlace,course} from '../site/art/js/walk/grounds.mjs'
import {clean as cleanWalker,plain as plainLook} from '../site/art/js/models/people.mjs'
import {veil} from '../site/art/js/board/motion.mjs'
import {Store} from '../site/js/host/store.mjs'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const shelf=(store,name,clock,o)=>shelf_(store,name,clock,{clean,...o})
let s=fresh(),me
const A=c=>act(s,{who:me,...c})
const SEED=1,only=process.env.ONLY
const site=(n,k=PINE,ok=()=>true)=>[...Array(N).keys()].find(i=>s.isle[i]===k&&!canBuild(s,me,n,i).err&&ok(i))
// --- those out walking see each other: told of comings, goings and steps, and of nothing when nothing happens
{
 const line=()=>({l:[],say(e,d){this.l.push(JSON.parse(d))}}),C=new Crowd(cleanWalker),a=line(),b=line(),c=line(),who={name:'Ada <b>',look:plainLook()}
 assert.ok(isWalker('wabc12345')&&!isWalker('w')&&!isWalker('wab/../12345')&&!isWalker('__proto__'))
 C.enter('waaaaaaaa',a);C.enter('wbbbbbbbb',b);C.take({id:'waaaaaaaa',at:[1,2,0,0,0],who});C.take({id:'wbbbbbbbb',who});C.tell();assert.deepEqual(Object.keys(b.l.at(-1).who),['waaaaaaaa'])
 C.take({id:'wbbbbbbbb',at:[3,4,0,0,1]});C.tell();assert.equal(Object.keys(a.l.at(-1).who).length,2);const n=a.l.length;C.tell();C.tell();assert.equal(a.l.length,n)
 C.take({id:'waaaaaaaa',at:[1.5,2,0,0,1]});C.tell();assert.equal(b.l.at(-1).at.waaaaaaaa[0],1.5);assert.ok(!b.l.at(-1).who)
 for(const bad of [{id:'wzzzzzzzz',at:[1,1,0,0,0]},{id:'waaaaaaaa',at:[NaN,1,0,0,0]},{id:'waaaaaaaa',at:[1,900,0,0,0]},{id:'waaaaaaaa',at:'x'},{id:'waaaaaaaa',who:{name:'x',look:{hat:'<script>'}}}])assert.throws(()=>C.take(bad))
 C.enter('wbbbbbbbb',c);C.leave('wbbbbbbbb',b);assert.equal(C.all.size,2);C.leave('wbbbbbbbb',c);C.tell();assert.deepEqual(Object.keys(a.l.at(-1).who),['waaaaaaaa'])
 console.log('Walking together ok')
}
// --- games on a walk: the server is the referee
{
 const who=n=>({name:n,look:plainLook()}),line={say(){}},ids={a:'waaaaaaaa',b:'wbbbbbbbb',c:'wcccccccc'}
 const field=reach=>({hall:{a:1,x:50,y:50,name:'Isle'},x:50,y:50,spots:Array.from({length:40},(_,k)=>[45+k%8,45+Math.floor(k/8),1])})
 const begin=(kind,level='easy',n=3)=>{const C=new Crowd(cleanWalker);let dice=1;C.games=new Games(()=>kind=='hunt'?(dice=dice*16807%2147483647)/2147483647:.01);let t=1e6
  Object.values(ids).slice(0,n).forEach((id,k)=>{C.enter(id,line);C.take({id,at:[50+k*3,50,0,0,0],who:who('ABC'[k])})})
  const go=(id,x,y=50,how=0)=>C.take({id,at:[x,y,0,0,how]}),run=(s=.1)=>{for(let q=0;q<s*10;q++)C.games.step(C.all,t+=100)},G=()=>C.games.g,roles=()=>Object.values(ids).map(id=>G().players[id]?.role).join()
  C.play(ids.a,{do:'start',kind,level,hall:1},field,t);if(n>1){C.play(ids.b,{do:'join'},null,t);if(n>2)C.play(ids.c,{do:'join'},null,t)}
  return {C,go,run,G,roles,play:(id,m)=>C.play(id,m,field,t),now:()=>t}}
 { // tag: a head start, then a touch passes it on, and no touching straight back
  const {C,go,run,G,roles,play}=begin('tag');assert.throws(()=>play(ids.b,{do:'start',kind:'hunt',level:'easy',hall:1}),/on already/);play(ids.a,{do:'begin'});assert.equal(roles(),'it,run,run')
  go(ids.b,50.2);run(HEAD-1);assert.equal(roles(),'it,run,run');run(2);assert.equal(roles(),'run,it,run');run(1.5);assert.equal(roles(),'run,it,run');go(ids.a,60);run(3)
  C.all.delete(ids.b);run(3);assert.equal(roles(),'run,it,run');run(3);assert.ok(!G().players[ids.b]&&roles().includes('it'));run(130);assert.equal(G()?.phase??'over','over')
 }
 { // hide-and-seek: nobody is found while the seeker counts; the found help to seek; the last one out wins
  const {go,run,G,roles,play}=begin('hide');assert.equal(G().eyes,true);run(GATHER+1);assert.equal(G().phase,'hide');assert.equal(roles(),'seek,hide,hide');go(ids.b,50.1);run(5);assert.equal(roles(),'seek,hide,hide');go(ids.b,58,50,3);run(gameLevels.easy.hide)
  assert.equal(G().phase,'play');run(gameLevels.easy.glow-4.5);assert.ok(G().lit);run(6);assert.ok(!G().lit);go(ids.a,57.8);run(.2);assert.equal(roles(),'seek,seek,hide');go(ids.b,56);run(.2);assert.equal(G().phase,'over');assert.match(G().said,/^C held out longest/)
  play(ids.c,{do:'start',kind:'tag',level:'hard',hall:1});assert.equal(G().eyes,false);assert.equal(G().phase,'gather');run(GATHER+1);assert.equal(G().phase,'over');run(16);assert.equal(G(),null)
 }
 { // hiding the pig: put down by hand, or wherever they stand when the time is up
  const {go,run,G,play}=begin('stash');play(ids.a,{do:'begin'});assert.throws(()=>play(ids.b,{do:'put'}));go(ids.a,54);play(ids.a,{do:'put'});assert.deepEqual(G().pigs,[[54,50,0]]);go(ids.b,54.2);run(.2);assert.match(G().said,/^B found the pig/)
  const q=begin('stash');q.play(ids.a,{do:'begin'});q.run(gameLevels.easy.hide+1);assert.equal(q.G().pigs.length,1);q.run(gameLevels.easy.time+1);assert.match(q.G().said,/A wins/)
 }
 { // a hunt alone starts at once, and ends with the last pig
  const {go,run,G,C,now}=begin('hunt','easy',1);assert.equal(G().phase,'play');assert.equal(G().pigs.length,3);for(const p of [...G().pigs]){go(ids.a,p[0],p[1]);run(.2)}assert.match(G().said,/^3 of 3 pigs found in/)
  const v=JSON.parse(JSON.stringify(C.games.view(now())));assert.equal(v.players[ids.a].score,3);assert.ok(v.left<=15e3);assert.throws(()=>C.play(ids.b,{do:'join'},field))
  for(const m of [{do:'start',kind:'__proto__',level:'easy'},{do:'start',kind:'tag',level:'constructor'},{do:'start',kind:'tag',level:'easy',eyes:'no'},{do:'x'},{},null])assert.throws(()=>C.play(ids.a,m,field))
 }
 { // a race: gates in turn, back for whoever crosses the flags, half a minute for the rest, and a time to beat
  const open=new Set();for(let y=20;y<80;y++)for(let x=20;x<80;x++)open.add(y*W+x);const spots=[...open].map(i=>[...xy(i).map(v=>v+.5),1,false]),ground={x:50,y:50,open,spots},inside=r=>({...ground,hall:{a:1,x:50,y:50,name:'Isle'},spots:spots.filter(q=>Math.hypot(q[0]-50,q[1]-50)<(r||28)-1)})
  for(const [k,L] of Object.entries(gameLevels))for(let n=1;n<30;n++){let d=n*77;const w=course(inside(L.reach),L,()=>(d=d*16807%2147483647)/2147483647);assert.equal(w.points.length,L.gates+1);assert.ok(w.flags.length>=1,k+' '+n);assert.equal(new Set(w.points.map(String)).size,w.points.length)}
  const C=new Crowd(cleanWalker),G=()=>C.games.g;let t=1e6;for(const [n,id] of [['Ada',ids.a],['Ben',ids.b]]){C.enter(id,line);C.take({id,at:[50,50,0,0,0],who:who(n)})}
  const go=(id,x,y)=>C.take({id,at:[x,y,0,0,1]}),run=s=>{for(let q=0;q<s*10;q++)C.games.step(C.all,t+=100)},start=()=>{C.play(ids.a,{do:'start',kind:'race',level:'easy',hall:1},inside,t);if(!G().players[ids.b])C.play(ids.b,{do:'join'},null,t);C.play(ids.a,{do:'begin'},null,t);return G().way}
  const w=start(),[g,...rest]=w.points;go(ids.a,...g);run(HEAD-1);assert.equal(G().players[ids.a].gate,0);run(1.5);assert.equal(G().players[ids.a].gate,1)
  const [a,b,c,d]=w.flags[0],m=[(a+c)/2,(b+d)/2],l=Math.hypot(c-a,d-b),u=[(d-b)/l*.3,(a-c)/l*.3];go(ids.b,m[0]-u[0],m[1]-u[1]);run(.1);go(ids.b,m[0]+u[0],m[1]+u[1]);run(.1);assert.equal(G().players[ids.b].back,1);go(ids.b,50,50);run(.3);assert.equal(G().players[ids.b].back,1)
  for(const p of rest){go(ids.a,...p);run(.1)}run(.2);assert.equal(G().players[ids.a].role,'home');assert.match(G().said,/30 s for the rest/);run(31);assert.equal(G().phase,'over');assert.match(G().said,/^Ada wins in .*time to beat/)
  assert.deepEqual(start(),w);run(HEAD+5);for(const id of [ids.a,ids.b])for(const p of w.points){go(id,...p);run(.1)}assert.match(G().said,/^Ada wins .*Best so far: Ada/)
 }
 { // sardines: whoever finds the hiding one hides too, and stays with them; the last one looking loses
  const {go,run,G,roles,play}=begin('sardines');play(ids.a,{do:'begin'});assert.equal(roles(),'hide,seek,seek');go(ids.a,58);run(gameLevels.easy.hide+1);assert.equal(G().phase,'play');assert.deepEqual(G().den,[58,50])
  go(ids.c,57.8);run(.2);assert.equal(roles(),'hide,seek,hide');run(2);go(ids.b,57.5);run(.2);assert.equal(roles(),'hide,hide,hide');assert.match(G().said,/^C found the hiding place first, B last/);assert.match(G().tally,/^C \d+ s · B \d+ s · A hid$/)
  const q=begin('sardines');q.play(ids.a,{do:'begin'});q.go(ids.a,58);q.run(gameLevels.easy.hide+gameLevels.easy.time+2);assert.equal(q.G().said,'Nobody found A')
  const p=begin('sardines');p.play(ids.a,{do:'begin'});p.play(ids.a,{do:'leave'});assert.equal(p.G().phase,'over')
 }
 { // the rest is played on real ground: a town with a hall in it, grass and roads, and sea all round
  const at=(x,y)=>x<0||y<0||x>=W||y>=H?-1:y*W+x,s=fresh(SEED),me=join(s,'Ann'),k=0;s.isles[k].owner=me;s.won=true;s.seen=null
  const x0=60,y0=60;s.b={};s.roads={};const g=[...s.t].fill('~');for(let y=52;y<82;y++)for(let x=50;x<82;x++){g[y*W+x]=(x*7+y*3)%23?'.':'T';s.isle[y*W+x]=k}s.t=g.join('')
  for(let x=54;x<78;x++)s.roads[62*W+x]=1;s.b[at(x0,y0)]={n:'gamehall',rot:0,isle:k};s.b[at(66,60)]={n:'hall',rot:0};for(const x of [56,63,70,73])s.b[at(x,63)]={n:'house',rot:0,tier:0};s.ver=(s.ver||0)+1
  let dice=7;const rand=()=>(dice=dice*16807%2147483647)/2147483647,hall=r=>hallPlace(s,at(x0,y0),r)
  const table=(kind,level,n,where)=>{const C=new Crowd(cleanWalker);C.games=new Games(rand);let t=1e6;const l=Object.values(ids).slice(0,n);l.forEach((id,q)=>{C.enter(id,line);C.take({id,at:[61+q,62.5,0,0,0],who:who('ABC'[q])})});C.play(ids.a,{do:'start',kind,level,hall:at(x0,y0),...(where?{place:where}:{})},hall,t);for(const id of l.slice(1))C.play(id,{do:'join'},null,t);if(n>1)C.play(ids.a,{do:'begin'},null,t)
   return {C,G:()=>C.games.g,go:(id,x,y,z=0,how=0)=>C.take({id,at:[x,y,z,0,how]}),run:(sec,f)=>{for(let q=0;q<sec*10&&C.games.g?.phase=='play';q++){f?.();C.games.step(C.all,t+=100)}},view:()=>JSON.parse(JSON.stringify(C.games.view(t)))}}
  for(const [level,L] of Object.entries(gameLevels)){
   // a photo hunt: whoever stands there has it, by nobody's leave the browsers learn what is in it
   {const {C,G,go,run,view}=table('photo',level,2);assert.ok(!view().pic.by);for(let n=1;n<=L.pics&&G().phase=='play';n++){assert.equal(G().pic.n,n);const [x,y]=G().pic.at;assert.ok(derive(s).occ[at(Math.floor(x),Math.floor(y))]<0);if(n==2)run(L.each+.5);else{go(ids.b,x,y+L.spot*.8);run(.3)}}assert.equal(G().phase,'over');assert.match(G().said,/B wins with/)}
   // sheep: a walker who gets behind them has them all home in time
   {const {C,G,go,run}=table('flock',level,1),S=C.games;assert.equal(S.herd.length,L.sheep);run(L.time,()=>{const p=C.all.get(ids.a).at,b=S.herd.filter(b=>!b.home).sort((u,v)=>Math.hypot(u.x-p[0],u.y-p[1])-Math.hypot(v.x-p[0],v.y-p[1]))[0];if(!b)return;assert.ok(S.ground.has(at(Math.floor(b.x),Math.floor(b.y))))
     const [hx,hy]=S.home(b.x,b.y),D=Math.hypot(hx,hy)||1,ux=-hx/D,uy=-hy/D;let dx=b.x+ux-p[0],dy=b.y+uy-p[1];if(Math.hypot(b.x-p[0],b.y-p[1])<2.2&&dx*ux+dy*uy>.4){const e=(p[0]-b.x)*-uy+(p[1]-b.y)*ux>0?1:-1;dx=ux*.7-uy*e;dy=uy*.7+ux*e}const l=Math.hypot(dx,dy)||1,v=Math.min(l,.21)/l;go(ids.a,p[0]+dx*v,p[1]+dy*v)});assert.match(G().said,/^All \d+ sheep are home/,level)
    assert.ok(S.herd.every(b=>Math.hypot(b.x-G().fold[0],b.y-G().fold[1])<L.fold))}
   // boats: every buoy lies in open water, and so does the start
   {const {G,go,run}=table('sail',level,1),w=G().way;for(const [x,y] of [w.start,...w.points])for(const [a,b] of [[0,0],[2,2],[-2,-2]])assert.equal(s.t[at(Math.floor(x)+a,Math.floor(y)+b)],'~');assert.equal(G().ring,0);run(HEAD+1);for(const p of w.points){go(ids.a,p[0]+1,p[1]);run(.2)}assert.match(G().said,/^Home in/)}
   // lava: the ground left hangs together, a house goes down once somebody is on it and its roof holds longer than its yard, and in the end all has sunk
   {const {C,G,go,run,view}=table('lava',level,2),S=C.games,mid=i=>xy(i).map(v=>v+.5),A=()=>G().players[ids.a],stay=id=>{const l=[...S.safe].filter(i=>!S.soon.has(i));if(l.length)go(id,...mid(l[0]))};const all=new Set(S.safe),q=[[...all][0]],got=new Set(q);for(const i of q){const [x,y]=xy(i);for(const j of all)if(!got.has(j)){const [a,b]=xy(j);if(Math.hypot(a-x,b-y)<2.3){got.add(j);q.push(j)}}}assert.equal(got.size,all.size,level)
    const both=()=>{stay(ids.a);stay(ids.b)};run(HEAD+3,both);assert.equal(A().back,0);assert.ok(!(at(66,60) in G().sunk))
    const hall_=(z,how=0)=>()=>{go(ids.a,66.5,60.5,z,how);stay(ids.b)};run(CREAK-.2,hall_(0));assert.equal(A().back,0);assert.ok(at(66,60) in view().sunk);run(6,hall_(1.4));assert.equal(A().back,0);run(1.2,hall_(0));assert.equal(A().back,1)
    if(L.lava.lives>1){run(3,both);run(1.7,hall_(0,2));assert.equal(A().back,1);run(.6,hall_(0,2));assert.equal(A().back,2)}
    run(200,both);assert.equal(G().phase,'over');assert.match(G().said,/last one standing|left standing/);assert.ok(G().tally.startsWith('B ')||L.lava.lives>1)}
  }
  for(const [level,L] of Object.entries(gameLevels)){
   // in the arena nobody has to go farther than its edge, at any level, and boats go to sea all the same
   for(const kind of Object.keys(gameKinds)){const {G,view}=table(kind,level,2,'arena'),g=G();assert.equal(g.ring,atSea(kind)?0:Math.min(ARENA,kind=='lava'?L.lava.ring:ARENA),kind);assert.equal(view().place,atSea(kind)?'town':'arena')
    const l=[...kind=='race'?g.way.points:[],...g.pigs,...g.pic?[g.pic.at]:[],...g.fold?[g.fold]:[],...(g.safe||[]).map(xy)];assert.ok(l.every(([x,y])=>Math.hypot(x-61,y-61)<=ARENA+1),kind+' '+level)}
  }
  { // fireworks: nobody fires before the start or faster than they can load; a hit must lie on the rocket's way; big ones take two
   const {C,G,go,run,view}=table('boom','easy',2),t0=1e6,hut=at(63,63),big=at(66,60);const say=(id,m,t)=>C.play(id,m,null,t);let now=t0+200;const fire=(id,way)=>say(id,{do:'fire',way},now)
   assert.throws(()=>fire(ids.a,[61,62.5,.3,.7,0]),/Not now/);run(HEAD+.5);now=G().from+1000;assert.throws(()=>fire(ids.a,[75,62.5,.3,.7,0]),/way to fire/);assert.throws(()=>say(ids.a,{do:'fire',way:'x'},now),/way to fire/)
   const shoot=(id,x,y,a,at_)=>{const p=C.all.get(id).at,yaw=Math.atan2(y-p[1],x-p[0]);fire(id,[p[0],p[1],.3,yaw,.1]);say(id,{do:'burst',a,at:at_||[x,y],yaw},now+400);now+=2500}
   shoot(ids.a,64,64,hut);assert.equal(G().players[ids.a].score,1);assert.ok(hut in view().sunk);shoot(ids.a,64,64,hut);assert.equal(G().players[ids.a].score,1,'the same house twice')
   shoot(ids.b,70.5,63.5,at(73,63),[73.5,63.5]);shoot(ids.b,74,70,at(56,63),[56.5,63.5]);assert.equal(G().players[ids.b].score,1,'a hit off the way');shoot(ids.b,67.5,61.5,big);assert.equal(G().players[ids.b].score,1);assert.ok(!(big in G().sunk));shoot(ids.b,67.5,61.5,big);assert.equal(G().players[ids.b].score,3)
   const n=G().shots.length;fire(ids.a,[61,62.5,.3,1,0]);fire(ids.a,[61,62.5,.3,1.1,0]);assert.equal(G().shots.length,n+1,'loading takes a while');assert.ok(view().shots.every(q=>!('when' in q)))
   const tall=JSON.stringify(s.b);run(200);assert.equal(G().phase,'over');assert.match(G().said,/B wins with 3/);assert.equal(JSON.stringify(s.b),tall,'the town itself is never touched')
   for(const l of Object.keys(gameLevels))for(const p of ['arena','town'])assert.ok(table('boom',l,1,p).G().phase=='play')
   const [x,y,z]=flown([10,10,1,0,.5],1,[2,0]);assert.ok(x>18&&x<19&&y==10&&z>3&&z<4)}
  { // flying targets: they keep to the ring, clear of roofs and tall buildings; a hit has to lie on the rocket's way; a house costs a point; first to the goal wins
   s.b[at(70,58)]={n:'chapel',rot:0};s.ver++
   for(const [level,L] of Object.entries(meets))for(const p of ['arena','town']){const T=table('targets',level,1,p),D=derive(s);let n=0;T.run(60,()=>{const t=(T.C.games.last-T.G().from)/1e3;for(const m of T.G().marks||[]){if(!flies(m,t))continue;n++;const [x,y,z]=whereis(m,t),b=s.b[D.occ[at(Math.floor(x),Math.floor(y))]]?.n;assert.ok(z-m.r>(b?1.9:.3),level+' '+b+' '+z);assert.notEqual(b,'chapel')}});assert.ok(n>1500,level+' '+n);assert.ok(T.G().marks.length<=L.up)}
   delete s.b[at(70,58)];s.ver++
   const {C,G,run,view}=table('targets','easy',2),J=C.games,L=meets.easy,town=JSON.stringify(s.b),hut=at(63,63);run(HEAD+2);assert.equal(G().phase,'play');assert.ok(G().marks.length>=3&&G().marks.length<=L.up+1);assert.ok(view().clock>0)
   const p=C.all.get(ids.a).at,o=[p[0],p[1],.3],say=(id,m,t)=>C.play(id,m,null,t)
   // aim ahead of one, as a good player would
   const lead=m=>{const t0=(J.last-G().from)/1e3;let c=whereis(m,t0),w=null;for(let k=0;k<12;k++){w=aimed(o,c,ROCKET);if(!w)return null;c=whereis(m,t0+Math.hypot(c[0]-o[0],c[1]-o[1])/(Math.cos(w[4])*ROCKET.speed))}return w}
   const shoot=(id,w,m,sec=2)=>{say(id,{do:'fire',way:w},J.last);say(id,{do:'burst',yaw:w[3],...m},J.last+sec*1e3);run(1)},A=()=>G().players[ids.a],pick=()=>{for(let k=0;k<80;k++){const m=G().marks.find(m=>{const t=(J.last-G().from)/1e3;return t>m.t+.5&&t<m.t+m.stay-3&&lead(m)});if(m)return m;run(.2)}}
   let m=pick();shoot(ids.a,lead(m),{mark:m.n});assert.equal(A().score,1);assert.ok(!G().marks.some(q=>q.n==m.n));shoot(ids.a,lead(pick()),{mark:m.n});assert.equal(A().score,1,'the same one twice')
   m=pick();const wrong=lead(m);wrong[3]+=1.5;shoot(ids.a,wrong,{mark:m.n,bull:true});assert.equal(A().score,1,'a hit off the way');m=pick();shoot(ids.a,lead(m),{mark:m.n,bull:true});assert.equal(A().score,3);assert.match(G().said,/^Bullseye! A has 3 of 8/)
   const hit=()=>[...o,Math.atan2(63.5-o[1],63.5-o[0]),.1];shoot(ids.a,hit(),{a:hut,at:[63.5,63.5]});assert.equal(A().score,2);assert.equal(view().players[ids.a].back,1);assert.match(G().said,/a point off/);for(let k=0;k<3;k++)shoot(ids.a,hit(),{a:hut,at:[63.5,63.5]});assert.equal(A().score,0,'never below nought')
   for(const bad of [{mark:'x'},{mark:-1},{a:1e9,at:[1,1]},{a:hut,at:'x'},{}])shoot(ids.a,hit(),bad);assert.equal(A().score,0)
   for(let k=0;k<9&&G().phase=='play';k++){m=pick();shoot(ids.a,lead(m),{mark:m.n,bull:true})}assert.equal(G().phase,'over');assert.match(G().said,/^A wins the race to 8 in .*time to beat/);assert.equal(JSON.stringify(s.b),town,'the town itself is never touched')
   const Q=table('targets','hard',1);Q.run(meets.hard.time+9);assert.match(Q.G().said,/^Time is up. The targets win/)}
  { // the sea serpent: it stays in open water, comes up beside the town, and only the players finish a wave; a hit in its open mouth spoils the jet
   const shacks=[at(51,53),at(51,56),at(51,59),at(51,66),at(51,69),at(55,53),at(58,53),at(62,53)];for(const i of shacks)s.b[i]={n:'house',rot:0,tier:0};s.ver++
   const {C,G,run,view}=table('serpent','easy',2),J=C.games,b=G().beast,L=bouts.easy,wet=([x,y])=>s.t[at(Math.floor(x),Math.floor(y))]=='~';assert.equal(b.wave,1);assert.ok(J.places.length&&J.places.every(wet)&&b.way.every(wet))
   const until=(f,n=900)=>{for(let k=0;k<n&&!f();k++)run(.1);assert.ok(f(),'waited in vain')},town=JSON.stringify(s.b),now=()=>J.last
   until(()=>b.mode=='up');for(let k=0;k<200;k++)hurt(J,now());assert.equal(b.wave,1);assert.equal(b.heart,b.full-Math.floor(b.full/2),'towers and townspeople do half at most')
   until(()=>b.spits.some(q=>!q.out));assert.equal(hurt(J,now(),true),1);assert.ok(b.spits.some(q=>!q.out),'only a hit in the face stops the water');assert.equal(hurt(J,now(),true,true),2);assert.ok(!b.spits.some(q=>!q.out));assert.match(G().said,/in the face/);assert.equal(hurt(J,now(),true,true),1,'its mouth is shut')
   until(()=>Object.keys(G().sunk).length>0);assert.ok(view().beast.spits.every(q=>!('when' in q)));assert.ok(lost(J)<=bound(J))
   while(b.wave==1)if(!hurt(J,now(),true))run(.1);assert.equal(b.mode,'dive');assert.ok(!hurt(J,now(),true),'under water');until(()=>b.mode=='up');while(b.mode!='calm')if(!hurt(J,now(),true))run(.1);run(.1);assert.equal(G().phase,'over');assert.match(G().said,/Friends at last/);assert.equal(JSON.stringify(s.b),town,'the town itself is never touched')
   // left alone it wins; a rocket at it counts only if it flew by; a palisade takes the jet meant for the house behind it
   const T=table('serpent','hard',1),B=T.G().beast;for(let k=0;k<9000&&T.G().phase=='play';k++)T.run(.1);assert.equal(T.G().phase,'over');assert.match(T.G().said,/the serpent has won/);assert.equal(T.G().beast.mood,0);assert.ok(B.wave==1)
   const p=[20,20,.3],w=aimed(p,[29,24,1.7],ROCKET),t=Math.hypot(9,4)/(Math.cos(w[4])*ROCKET.speed),q=flown(w,t);assert.ok(Math.hypot(q[0]-29,q[1]-24,q[2]-1.7)<.01);assert.equal(aimed(p,[90,20,1],ROCKET),null);for(const i of shacks)delete s.b[i];s.ver++}
  assert.ok(Object.keys(gameKinds).every(k=>typeof levelHow(k,'easy')=='string'&&levelHow(k,'easy').length>10))
  for(const k of Object.keys(gameKinds))for(const l of Object.keys(gameLevels))assert.ok(atSea(k)||!/town|anywhere|all over|half the/i.test(levelHow(k,l,'arena')),levelHow(k,l,'arena'))
  assert.throws(()=>table('tag','easy',2,'moon'),/No such place/)
 }
 { // a game that breaks is called off, and nothing else
  const {C,G}=begin('tag'),err=console.error;C.games.step=()=>{throw Error('x')};console.error=()=>{};try{C.tell(1e6)}finally{console.error=err}assert.equal(G(),null)
 }
 { // the hall itself: only once the beacon is lit, never for the companies the game plays; its open ground can be walked to
  const s=fresh(SEED),me=join(s,'Ann');s.co[me].level=3;assert.ok(!unlocked(s,me,'gamehall'));s.won=true;assert.ok(unlocked(s,me,'gamehall'));s.co[me].ai=true;assert.ok(!unlocked(s,me,'gamehall'));delete s.co[me].ai
  assert.throws(()=>hallPlace(s,5,9),/not a Game hall/)
 }
 console.log('Games ok · '+Object.keys(gameKinds).length+' games, '+Object.keys(gameLevels).length+' levels')
}
// --- a building can stand half in sight, its own tile still uncharted and so on no island: the panels must bear that
for(const f of ['js/board/ui.mjs','js/board/view.mjs','art/js/board/island.mjs','js/board/flat.mjs','js/board/life.mjs','art/js/walk/walk.mjs','js/world/town.mjs'])assert.ok(!/isles\[s\.isle\[[^\]]+\]\]\.owner/.test(fs.readFileSync('site/'+f,'utf8')),f+' asks the owner of an island that may be uncharted: use ?.owner')
// --- where two grades of road meet, both tiles agree at the edge they share, and the finer runs out into the coarser
{
 const {cover}=await import('../site/art/js/board/paving.mjs')
 for(const g of [2,3])for(let k=-3;k<=3;k++){
  const v=k/10;assert.equal(cover(g,g,[0,0,0,1],-.5,v),1);assert.equal(cover(g,1,[0,g,0,0],.5,v),1);assert.equal(cover(g,1,[0,g,0,0],-.25,v),0);const m=cover(g,1,[0,g,0,0],.3,v);assert.ok(m>0&&m<1)
  assert.equal(cover(g,1,[0,1,0,0],.5,v),0)
 }
 assert.equal(cover(2,1,[3,0,0,0],0,-.5),1) // gravel lies under the cobbles' edge
 console.log('Paving ok · no line where roads meet')
}
// --- the simple style has a picture of everything, whole and inside its cell -----------------
{
 const have=n=>assert.ok(pics[n],'no pixel picture of '+n)
 for(const n of Object.keys(buildings))if(!['road','fishery','pearler','house','stonehouse','logger'].includes(n))for(const p of buildings[n].joins?[1,5,10,15].map(k=>n+'-'+k):[n])have(p)
 for(const n of ['fishery-pier','house-0','house-0-b','house-1','house-1-b','house-2','house-2-b','logger-pine','logger-oak','logger-birch','logger-palm','beacon-lit','light-lit','warehouse-2','warehouse-3','boat','boat-furled','ship','ship-furled','trader','canoe'])have(n)
 for(const g of [...Object.keys(goods),'sweet','spirit',...Object.keys(spirits)])have('goods-'+g)
 for(const p of Object.values(pics))if(!p.of)for(let k=0;k<p.n;k++){
  const f=frame(p.name,k,{whole:true});let some=0;assert.deepEqual([f.w,f.h],[p.w,p.h])
  for(let q=3,x=0,y=0;q<f.data.length;q+=4){if(f.data[q]){some++;assert.ok(p.kind=='ground'||x&&y&&x<f.w-1&&y<f.h-1,p.name+' is cut off, frame '+k)}if(++x==f.w){x=0;y++}}
  assert.ok(some>20,p.name+' is empty, frame '+k)
 }
 for(const [k,v] of Object.entries(themes))assert.ok(pics['house-0-'+k]&&v.from.length)
 console.log('Pixel pictures ok · '+Object.keys(pics).length)
}
// --- the modelled style: every building the board can ask for has a model, in every people's towns --------
{
 // what one browser module takes from another is there: a slip here is a game that does not open
 const text=Object.fromEntries(fs.readdirSync('site',{recursive:true}).filter(f=>f.endsWith('.mjs')).map(f=>[f,fs.readFileSync('site/'+f,'utf8')])),browser=Object.keys(text)
 let links=0
 for(const f of browser)for(const [,names,path] of text[f].matchAll(/import \{([^}]+)\} from '(\.[^']+\.mjs)'/g)){
  const from=new URL(path,'file:///'+f).pathname.slice(1);links++
  assert.ok(browser.includes(from),f+' needs '+from+', which is not there')
  assert.ok(f.startsWith('art/')||!from.startsWith('art/'),f+' is of the base game and must not lean on '+from)
  for(const n of names.split(',').map(x=>x.trim().split(' as ')[0]))assert.ok(text[from].split('\n').some(l=>/^export |; ?export /.test(l)&&new RegExp('\\b'+n+'\\b').test(l)),f+' wants '+n+' of '+from)
 }
 assert.ok(links>100,'only '+links+' imports were looked at')
 const {model}=await import('../site/art/js/models/models.mjs'),{buildings:all}=await import('../site/art/js/models/scenes.mjs'),seen=new Set()
 for(const town of [null,...Object.keys(cultures).filter(k=>k!='european'),'reed'])for(const base in all)for(const v of [0,1,2,3,4,5,6])for(const trade of base.startsWith('house-')?[null,...Object.keys(callings)]:[null]){
  const r=model(base,town,v,trade);assert.equal(model(base,town,v,trade),r);if(seen.has(r.id))continue;seen.add(r.id)
  const [w,h]=all[base],m=new Solid(...r.plot);assert.deepEqual(r.plot,[w,h],r.id+' has another plot than '+base);r.make(m)
  assert.ok(m.tris.length>(/^(wall|hedge)(-|$)/.test(base)?8:30)&&m.verts.every(Number.isFinite),r.id)
 }
 console.log('Models ok · '+seen.size)
}
// --- a walk: every kind of building can be bumped into, and none of them lets anybody through its walls -----
{
 const {Town,Shape,start,towns,heights,modelOf:look,sideOf:way,STEP,WATER}=await import('../site/js/world/town.mjs'),{model}=await import('../site/art/js/models/models.mjs'),F=await import('../site/art/js/models/folk3d.mjs')
 const s=fresh(4),c=join(s,'Walker','#e0703a'),P=(x,y)=>y*W+x;s.t=[...s.t].map(()=>'~');s.isle.fill(-1);s.b={};s.roads={}
 for(let y=10;y<60;y++)for(let x=10;x<60;x++){s.t[P(x,y)]='.';s.isle[P(x,y)]=0};s.isles[0].owner=c
 // one of each, far apart, with every turn among them
 const spots=[];let n=0;for(const k of Object.keys(buildings).filter(k=>k!='road'&&k!='fishery'&&k!='pearler')){const a=P(13+n%7*7,13+Math.floor(n/7)*7);s.b[a]={n:k,rot:n%4,since:0,v:0,...(k=='house'?{tier:0,pop:1}:{}),...(k=='beacon'?{fund:{}}:{})};spots.push(a);n++}
 for(let y=52;y<57;y++)for(let x=50;x<55;x++)s.t[P(x,y)]='^';s.t[P(12,56)]='T';for(let y=10;y<60;y++)s.t[P(48,y)]=y>50?'=':s.t[P(48,y)];s.roads[P(48,54)]=1;s.ver++
 const shapes=new Map(),T=new Town(s,a=>{if(!shapes.has(a)){const r=model(look(s,a),null,0,null),m=new Solid(...r.plot);r.make(m);shapes.set(a,new Shape(m))}return shapes.get(a)})
 assert.ok(T.ground(9.2,30)<WATER&&T.ground(30.5,58.5)===0&&T.ground(52.5,54.5)>1&&T.ground(48.5,57.5)<WATER,'sea, meadow, mountain, river');assert.ok(T.floor(48.5,54.5,.1)>0,'a bridge carries')
 assert.ok(!T.room(T.wood(P(12,56))[0].x,T.wood(P(12,56))[0].y,0),'a tree is in the way')
 let shut=0;for(const a of spots){
  const o=s.b[a],[w,h]=size(o.n,o.rot),x0=a%W,y0=Math.floor(a/W);let hit=0
  // straight at it from every side, at a run, and never through
  for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]])for(const f of [.3,.5,.7]){
   const p={x:dx?x0+(dx>0?-.6:w+.6):x0+w*f,y:dy?y0+(dy>0?-.6:h+.6):y0+h*f,z:0};let stopped=false
   for(let k=0;k<Math.ceil((Math.max(w,h)+1.2)/.05);k++){const x=p.x,y=p.y;T.move(p,dx*.05,dy*.05);p.z=T.floor(p.x,p.y,p.z+.02);if(Math.hypot(p.x-x,p.y-y)<.02){stopped=true;break}}
   if(stopped)hit++
  }
  if(hit)shut++;else assert.ok(['apiary','market','flowers','bunting'].includes(o.n),'walked right through the '+o.n)
 }
 const i=start(s,spots[0]);assert.ok(T.D.occ[i]<0);assert.equal(way(s,spots[1]),1)
 // people: every outfit in every pose, and whatever the dice come up with, is whole, in reach and light enough to crowd a street
 const Q=await import('../site/art/js/models/people.mjs'),each=(L,q)=>{const m=new Solid(0,0);Q.person(L,q)(m);assert.ok(m.verts.every(Number.isFinite),'a hole in somebody');const z=m.tris.flatMap(t=>t.p.map(v=>v[2])),n=m.verts.length/16;assert.ok(Math.max(...z)>8.5&&Math.max(...z)<19&&Math.min(...z)>-.6,'somebody '+Math.max(...z)+' high');assert.ok(n<6000,n+' corners');assert.ok(!m.fine&&!Object.hasOwn(m,'at'),'the model is left as it was')}
 for(const k of Q.slots){const [a,b,c]=k.split('/'),L=Q.outfits[a+'/'+b][c];assert.deepEqual(Q.clean({look:L}).look,L,k);for(let q=-1;q<=Q.POSES;q++)each(L,q)}
 let roll=7;const dice=()=>(roll=roll*16807%2147483647)/2147483647;for(let k=0;k<60;k++){const L=Q.random(dice);assert.deepEqual(Q.clean({look:L}).look,L);each(L,k%10-1)}
 for(const bad of [{},{look:{hat:'constructor'}},{look:{skin:'clay'}},{look:{topC:'fair'}}])assert.throws(()=>Q.clean(bad));assert.ok(!('x' in Q.clean({look:{x:1}}).look))
 assert.equal(Q.worn('nordic','settler',2.7),Q.outfits['nordic/settler'][2]);assert.equal(Q.worn('nobody','merchant',0),Q.outfits['common/merchant'][0]);assert.equal(Q.worn(null,'settler',1,k=>k=='common/settler/1'?'mine':null),'mine')
 console.log('A walk ok · '+shut+' of '+spots.length+' kinds of building stand firm')
}
// --- the house workshop: every pattern and thing, from every side, inside the picture's cell -----------
{
 for(const k of Object.keys(themes))assert.ok(jobs[k],'the workshop makes no house for a '+k)
 const whole=(d,what)=>{for(let v=0;v<4;v++){
  const m=new Model(2,2,v,80,6);build(d)(m);const f=m.done({crop:false});let some=0
  for(let q=3,x=0,y=0;q<f.data.length;q+=4){if(f.data[q]){some++;assert.ok(x&&y&&x<f.w-1&&y<f.h-1,what+' is cut off, side '+v)}if(++x==f.w){x=0;y++}}
  assert.ok(some>1500,what+' is hardly there')
 }const s=new Solid();build(d)(s);assert.ok(s.tris.length>50&&s.verts.every(Number.isFinite),what)}
 const bare=clean(blank())
 whole(bare,'the bare cottage')
 for(const [id,P] of Object.entries(patterns))whole(clean({...bare,faces:Object.fromEntries(Object.keys(faces).map(k=>[k,{pat:id,mat:'plum'}]))}),P.name)
 for(const [id,T] of Object.entries(things)){
  const list=T.on=='wall'?['s','n','e','w'].flatMap(side=>[0,1].map(f=>({k:id,side,f,z:99}))):[[0,0],[2,0],[0,2],[2,2]].map(([x,y],t)=>({k:id,x,y,t:t*2+1}))
  whole(clean({...bare,things:[...bare.things,...list]}),T.name)
 }
 const full=Object.keys(things).filter(k=>k!='net');whole(clean({...bare,things:Array.from({length:LIMIT},(_,k)=>({k:full[k%full.length],x:k*.31%2,y:k*.17%2,t:k,side:'snew'[k%4],f:k*.13%1,z:k%9}))}),'a full house')
 // what comes over the network is checked, and cleaning twice changes nothing
 const d=clean({...bare,name:'  A \u202e<b>hut</b>  ',by:'x'.repeat(99),job:'king',extra:1,faces:{s:{pat:'brick',paint:'AAA...'},zz:{pat:'brick'}}})
 assert.equal(d.name,'A <b>hut</b>');assert.equal(d.by.length,24);assert.equal(d.job,'any');assert.deepEqual(d.faces,{s:{pat:'brick',paint:'AAA'}});assert.ok(!('extra' in d));assert.deepEqual(clean(d),d)
 for(const bad of [null,{},{...bare,base:'castle'},{...bare,base:'constructor'},{...bare,things:[{k:'cannon',x:1,y:1}]},{...bare,things:[{k:'constructor',x:1,y:1}]},{...bare,things:[{k:'hen',x:'a',y:1}]},{...bare,things:Array(LIMIT+1).fill({k:'hen',x:1,y:1})},{...bare,faces:{s:{pat:'__proto__'}}},{...bare,faces:{s:{paint:'\\'}}}])assert.throws(()=>clean(bad))
 // every building of the workshop: bare, and as the towns have it
 for(const id in bases){const b=clean(blank(id));assert.deepEqual(clean(b),b);assert.equal(b.base,id);assert.ok(bases[id].of.every(n=>buildings[n]))}
 // the shelf: nothing anybody saved is ever written over
 const dir=new Store();let now=1000
 const S=shelf(dir,'designs',()=>++now),hut=n=>({...bare,name:"Blacksmith's hut",by:n,job:'smith'}),n0=S.n
 const joe=S.act({op:'new',design:hut('Joe')}),jane=S.act({op:'new',design:hut('Jane')})
 assert.notEqual(joe.id,jane.id);assert.equal(S.list().length,2);assert.ok(S.n>n0)
 S.act({op:'save',id:joe.id,from:1,design:{...hut('Jane'),name:'Bigger hut'},editor:'Jane'})
 assert.equal(S.get(joe.id).v,2);assert.equal(S.get(joe.id).design.by,'Joe');assert.equal(S.get(joe.id).editor,'Jane')
 assert.throws(()=>S.act({op:'save',id:joe.id,from:1,design:hut('Joe')}),e=>e instanceof Clash&&e.now.v==2&&e.now.editor=='Jane')
 assert.equal(S.version(joe.id,1).design.name,"Blacksmith's hut");assert.equal(S.get(jane.id).v,1)
 S.act({op:'out',id:jane.id});assert.ok(S.get(jane.id).out);S.act({op:'back',id:jane.id});S.act({op:'use',id:jane.id,use:false});assert.ok(!S.get(jane.id).out&&!S.get(jane.id).use)
 for(const bad of [{op:'new',design:bare},{op:'save',id:'../world',from:1,design:hut('x')},{op:'out',id:'hnobody'},{op:'burn',id:joe.id}])assert.throws(()=>S.act(bad))
 assert.equal(S.version('../'+joe.id,1),null);assert.equal(S.version(joe.id,'1/../1'),null)
 for(let v=2;v<75;v++)S.act({op:'save',id:joe.id,from:v,design:hut('Joe')})
 // a design in place of one of the game's own looks, and the game's own back again
 {const d2=new Store(),fits=(k,d)=>k=='common/house-0/1'&&d.base=='house-0'||'no',T=shelf(d2,'designs',()=>++now,{fits}),a=T.act({op:'new',design:hut('Ann')});assert.deepEqual(T.slots,{})
 T.act({op:'stand',slot:'common/house-0/1',id:a.id});assert.deepEqual(T.slots,{'common/house-0/1':{id:a.id,v:1}});assert.throws(()=>T.act({op:'stand',slot:'common/hall/0',id:a.id}),/no/);assert.throws(()=>T.act({op:'stand',slot:'common/house-0/1',id:'hnobody'}),/not on the shelf/)
 T.act({op:'out',id:a.id});assert.deepEqual(T.slots,{},'thrown out, it stands nowhere');T.act({op:'back',id:a.id});assert.equal(shelf(d2,'designs',undefined,{fits}).slots['common/house-0/1'].id,a.id)
 T.act({op:'stand',slot:'common/house-0/1',id:null});assert.deepEqual(T.slots,{});assert.throws(()=>T.act({op:'stand',slot:'common/house-0/1',id:null}))
 const {model,stand}=await import('../site/art/js/models/models.mjs'),m0=model('house-0',null,1),h={design:clean(hut('Ann')),v:1};assert.ok(stand({'common/house-0/1':{id:'habcd',v:1}},new Map([['habcd',h]])));const m1=model('house-0',null,1,'smith')
 assert.ok(m1.id.startsWith('model-common/house-0/1-habcd-1'));assert.notEqual(model('house-0',null,1),m0);assert.equal(model('house-0',null,0).id,'model-common/house-0/0');assert.ok(stand({},new Map()));assert.equal(model('house-0',null,1),m0,'the original is back')
 const {clean:cp}=await import('../site/art/js/models/people.mjs'),Q=shelf(d2,'people',()=>++now,{clean:cp,fits:()=>true,what:'person'});assert.throws(()=>Q.act({op:'new',design:hut('Ann')}));const p=Q.act({op:'new',design:{look:{hat:'crown'},name:'Queen',by:'Ann'}});assert.equal(Q.get(p.id).design.look.hat,'crown')
 }
 const again=shelf(dir,'designs');assert.deepEqual(again.list(),S.list());assert.ok(again.version(joe.id,1),'the first version went')
 // the brush: a dab on any face is in the picture where it is on the bench, from every side
 for(const [k,F] of Object.entries(faces)){
  const A=[3,F.w-5],mark=letter('plum',0),dab=[...Array(F.w*F.h).fill('.')];let seen=0
  const [a,b]=[A[1],3];for(let j=0;j<3;j++)for(let i=0;i<3;i++)dab[(b+j)*F.w+a+i]=mark
  const d=clean({...bare,things:[],faces:{[k]:{pat:'lime',paint:dab.join('')}}}),s=new Solid();build(d)(s)
  // the dab's middle as the bench has it: from face pixels to the model
  let at=null;for(const T of s.tris){if(T.surf!=k)continue;const [p,q,r]=T.ab,D=(q[0]-p[0])*(r[1]-p[1])-(r[0]-p[0])*(q[1]-p[1]),u=((a+1.5-p[0])*(r[1]-p[1])-(r[0]-p[0])*(b+1.5-p[1]))/D,v=((q[0]-p[0])*(b+1.5-p[1])-(a+1.5-p[0])*(q[1]-p[1]))/D;if(u>-1e-6&&v>-1e-6&&u+v<1.000001)at=T.p[0].map((c,j)=>c+(T.p[1][j]-c)*u+(T.p[2][j]-c)*v)}
  assert.ok(at,'no place for a dab on '+k)
  for(let v=0;v<4;v++){
   const m=new Model(2,2,v,80,6);build(d)(m);const f=m.done({crop:false}),plum=[0,1,2].map(l=>table[ink('plum',l)].join());let n=0,X=0,Y=0
   for(let y=0;y<f.h;y++)for(let x=0;x<f.w;x++){const q=(y*f.w+x)*4;if(f.data[q+3]&&plum.includes([...f.data.slice(q,q+3)].join())){n++;X+=x+.5;Y+=y+.5}}
   if(n<5)continue // out of sight, or all but
   const [sx,sy]=m.to(m.at(at));seen++;assert.ok(Math.hypot(X/n-sx,Y/n-sy)<2.6,'a dab on '+k+' is out of place, side '+v+': '+[X/n-sx,Y/n-sy].map(q=>q.toFixed(1)))
  }
  assert.ok(seen,'a dab on '+k+' is never seen')
 }
 // the chimney: on the roof as it always was, out in the yard beside a wall, turned, in brick
 const at=o=>clean({...bare,things:[{k:'chimney',...o}]}).things[0]
 assert.deepEqual(at({x:1.296875,y:.796875}),{k:'chimney',x:1.296875,y:.796875})
 for(const [x,y] of [[1,1.45],[.2,1],[1.9,.9],[1,.3]]){const o=at({x,y,t:1,pat:'brick',mat:'plum'});assert.ok(o.x<BOX.x0||o.x>BOX.x1||o.y<BOX.y0||o.y>BOX.y1);assert.deepEqual([o.t,o.pat,o.mat],[1,'brick','plum']);whole(clean({...bare,things:[o]}),'a chimney in the yard')}
 assert.throws(()=>at({x:1,y:1,pat:'gold'}));assert.ok(!('pat' in clean({...bare,things:[{k:'hen',x:.2,y:.2,pat:'brick'}]}).things[0]))
 console.log('House workshop ok · '+Object.keys(patterns).length+' patterns, '+Object.keys(things).length+' things')
}
// --- a house keeps its face, and its people may take up a trade ----------------------------------------
{
 for(const [k,v] of Object.entries(themes))for(const n of v.from)assert.equal(trades[n],k)
 for(const [n,d] of Object.entries(buildings))if(d.make)assert.ok(callings[trades[n]],n+' has nobody to work there')
 assert.deepEqual(Object.keys(jobs),['any',...Object.keys(callings)])
 const w=fresh(SEED);w.noai=w.nofolk=true;const me=act(w,{kind:'join',name:'Homes'}),you=act(w,{kind:'join',name:'Others'})
 // a clean patch of ground of one's own
 const i0=[...Array(N).keys()].find(i=>{const [x,y]=xy(i);if(x>W-14||y>H-10)return false;for(let v=0;v<8;v++)for(let u=0;u<12;u++)if(w.isle[i+u+v*W]<0||w.isle[i+u+v*W]!=w.isle[i])return false;return true}),k=w.isle[i0],P=(u,v)=>i0+u+v*W
 for(let v=0;v<8;v++)for(let u=0;u<12;u++)w.t[P(u,v)]='.'
 w.isles[k].owner=me;w.co[me].level=4;w.co[me].coin=1e5
 const put=(i,n,o={})=>{w.b[i]={n,rot:0,since:w.tick,...(n=='house'?{tier:0,pop:4,bad:0}:{p:0}),...o};w.ver++}
 put(P(4,3),'smelter');for(const [u,v] of [[0,0],[2,0],[4,0],[6,0]])put(P(u,v),'house')
 settleIn(w);assert.ok(Object.values(w.b).every(o=>o.v>=0&&o.v<70));assert.ok(!Object.values(w.b).some(o=>o.trade),'a player’s homes choose for themselves')
 const face=()=>JSON.stringify(Object.entries(w.b).filter(([,o])=>o.n=='house').map(([a,o])=>[a,o.v,o.trade,o.look])),was=face()
 put(P(8,3),'toolsmith');put(P(8,0),'house');settleIn(w);assert.ok(face().startsWith(was.slice(0,-1)),'building beside a house changed it')
 // three homes of the trade work at one place, each worth 5 % on top of the cap; a fourth finds work next door or none
 const f0=quality(w,P(4,3)).f;assert.ok(f0<=.2)
 for(const [j,u] of [2,4,0].entries()){act(w,{who:me,kind:'trade',i:P(u,1),trade:'smith'});assert.ok(Math.abs(quality(w,P(4,3)).f-f0-.05*(j+1))<1e-9)}
 assert.ok(quality(w,P(4,3)).f>.2)
 act(w,{who:me,kind:'trade',i:P(6,0),trade:'smith'});const C=derive(w).crew;assert.ok([...C.values()].every(l=>l.length<=3));assert.equal([...C.values()].flat().length,4)
 w.b[P(2,0)].bad=1;assert.ok(quality(w,P(4,3)).why.some(([m])=>/smith/.test(m)));w.b[P(2,0)].bad=0
 act(w,{who:me,kind:'trade',i:P(0,0),trade:'baker'});assert.ok(![...derive(w).crew.values()].flat().includes(P(0,0)))
 act(w,{who:me,kind:'trade',i:P(0,0),trade:null});assert.ok(!w.b[P(0,0)].trade)
 assert.throws(()=>act(w,{who:you,kind:'trade',i:P(0,0),trade:'smith'}),/belongs to/);assert.throws(()=>act(w,{who:me,kind:'trade',i:P(0,0),trade:'king'}));assert.throws(()=>act(w,{who:me,kind:'trade',i:P(4,3),trade:'smith'}))
 // a look from the workshop: anyone may put it on, it outlasts the years, and only a person takes it off
 act(w,{who:you,kind:'dress',i:P(1,1),look:'habcde1',world:w.id});assert.equal(w.b[P(0,0)].look,'habcde1')
 const list=[{id:'habcde2',job:'any'},{id:'habcde3',job:'smith'}]
 act(w,{who:me,kind:'trade',i:P(0,0),trade:'smith'});newLook(w,P(0,0),list);assert.equal(w.b[P(0,0)].look,'habcde1','a trade changed the house somebody made')
 newLook(w,P(2,0),list);assert.equal(w.b[P(2,0)].look,'habcde3');act(w,{who:me,kind:'trade',i:P(2,0),trade:null});newLook(w,P(2,0),list);assert.ok(!w.b[P(2,0)].look)
 for(let t=0;t<200;t++)advance(w);assert.equal(w.b[P(0,0)].look,'habcde1');assert.equal(migrate(structuredClone(w)).b[P(0,0)].look,'habcde1')
 act(w,{who:me,kind:'dress',i:P(0,0),look:null});assert.ok(!w.b[P(0,0)].look&&!w.b[P(0,0)].set)
 for(const bad of [{look:'../x'},{look:'habcde1',world:'elsewhere'},{look:'habcde1',i:P(11,7)},{look:7}])assert.throws(()=>act(w,{who:me,kind:'dress',i:P(0,0),...bad}))
 w.co[me].folk=true;assert.throws(()=>act(w,{who:you,kind:'dress',i:P(0,0),look:'habcde1'}),/own way/)
 // houses built from now on: some wear one of the shelf's, never the same one side by side
 const v2=fresh(SEED);v2.noai=v2.nofolk=true;act(v2,{kind:'join',name:'Row'});v2.isles[k].owner='c1';for(let v=0;v<8;v++)for(let u=0;u<12;u++)v2.t[P(u,v)]='.'
 for(let v=0;v<8;v+=2)for(let u=0;u<12;u+=2){v2.b[P(u,v)]={n:'house',rot:0,since:v2.tick,tier:0,pop:0,bad:0};v2.ver++;settleIn(v2);newLook(v2,P(u,v),list)}
 const L=Object.values(v2.b).filter(o=>o.look);assert.ok(L.length>=1&&L.length<=6&&L.every(o=>o.look=='habcde2'),L.length+' of 24')
 // a list of looks that grew changes nobody's standing house, only those built afterwards
 const {turnOf}=await import('../site/js/world/town.mjs'),old=fresh(SEED);act(old,{kind:'join',name:'Ulf',style:'nordic'});old.isles[k].owner='c1';const jarl=(i,v)=>old.b[i]={n:'house',rot:0,since:0,tier:2,lv:2,pop:9,bad:0,v}
 jarl(P(0,0),13);delete old.pins;const kept=migrate(JSON.parse(JSON.stringify(old)));assert.equal(turnOf(kept,P(0,0)),0);assert.deepEqual(migrate(JSON.parse(JSON.stringify(kept))).b,kept.b)
 old.b=kept.b;jarl(P(4,0),13);assert.equal(turnOf({...kept,b:old.b},P(4,0)),13);kept.b[P(0,0)].tier=1;assert.equal(turnOf(kept,P(0,0)),13);assert.ok(fresh(SEED).pins.length)
 console.log('Homes ok · trades, crews and looks that stay')
}

// --- a mountain in the way fades, and never jumps -----------------------------------------------------
{
 const q={};let t=0,last=0,most=0;const go=(n,...a)=>{let k;for(let j=0;j<n;j++){t+=.05;k=veil(q,t,...a);most=Math.max(most,Math.abs(k-last));last=k}return k}
 assert.equal(go(20,1,false),0,'nothing there worth seeing');assert.equal(go(10,1,true),1);assert.equal(go(40,1,false),1,'it stays away while you look about behind it')
 assert.equal(go(12,0,false),1,'it waits before it comes back');const mid=go(12,0,false);assert.ok(mid>0&&mid<1,'it fades in');assert.equal(go(20,0,false),0)
 go(10,1,true);for(let j=0;j<30;j++)assert.equal(go(1,j%2,true),1,'the pointer slipping over its edge made it flicker')
 assert.equal(go(100,0,false,true),1,'it came back while the map was dragged');go(60,0,false);assert.equal(last,0);assert.ok(most<.36,'a jump of '+most)
 go(20,.5,true);assert.ok(Math.abs(last-.5)<.01,'half way at its soft edge')
}
