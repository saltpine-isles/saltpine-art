// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0 · Copyright 2026 Mechanacor3 (https://github.com/saltpine-isles)
// Targets to shoot at with the launchers of the Fireworks game (games.mjs): red and white rings under a balloon that fly
// about over the town. Where one is follows from what is told of it when it goes up and from the time alone, so the
// server and every browser know it without another word. Whoever is first to the goal wins; hitting a building costs a point
import {W,H,at,buildings} from '../../../js/world/rules.mjs'
// goal: points to win · up: how many fly at once when one plays alone, one more for each other player · r: how wide, in
// tiles from the middle · pace: tiles a second · stay: seconds before one flies off · time: seconds to play
export const meets={easy:{goal:8,up:4,r:.55,pace:.7,stay:18,time:150},medium:{goal:12,up:4,r:.45,pace:1.1,stay:15,time:180},hard:{goal:15,up:4,r:.38,pace:1.6,stay:12,time:210},impossible:{goal:20,up:4,r:.3,pace:2.1,stay:10,time:300}}
export const texts={easy:'Large, slow targets, first to 8 points. The dotted line shows where the rocket goes, and turns green when it would hit',medium:'First to 12 points. Smaller and quicker, and only the start of a rocket’s way is shown',hard:'First to 15 points. Small, quick targets, and no line to aim by',impossible:'First to 20 points. Tiny ones in a hurry, no line, and a wind that carries rockets off'}
export const BULL=.36,OFF=1.6 // how much of a target is its middle, worth two; seconds it takes one to fly off
// where target m is at t seconds into the game: [x, y, z, how much of its size it has]
export const whereis=(m,t)=>{const u=t-m.t,a=m.w*u+m.p,e=Math.max(0,u-m.stay),c=Math.cos(m.f),s=Math.sin(m.f),l=m.l*Math.sin(a),k=m.k*Math.cos(a);return [m.x+c*l-s*k,m.y+s*l+c*k,m.z+m.h*Math.sin(a*1.7)+e*e*2.5,Math.max(0,Math.min(1,u/.5))]}
export const flies=(m,t)=>t>=m.t&&t<m.t+m.stay+OFF
// a rocket went from q to p: how far from the middle c did it pass, if it just passed it? Else null
export const passed=(q,p,c)=>{const v=p.map((n,k)=>n-q[k]),a=p.map((n,k)=>n-c[k]),l=Math.hypot(...v)||1,d=(a[0]*v[0]+a[1]*v[1]+a[2]*v[2])/l;return d<0||d>=l?null:Math.sqrt(Math.max(0,a[0]**2+a[1]**2+a[2]**2-d*d))}
// how near a rocket that flies the given way came to target m in its first `sec` seconds, for the server to see whether a hit can be
export const nearest=(fly,m,t0,sec)=>{let d=9;for(let u=0;u<sec;u+=.02){if(!flies(m,t0+u))continue;const p=fly(u),c=whereis(m,t0+u);d=Math.min(d,Math.hypot(p[0]-c[0],p[1]-c[1],p[2]-c[2]))}return d}

// --- the server's part: G is its Games ------------------------------------------------------------------------------
const TALL=new Set(['beacon','light','hall','chapel','outpost']),ROOFS=2.05,LOW=.4,r2=v=>Math.round(v*100)/100 // roofs reach no higher than this; how near the ground the lowest come
// they go up while everybody is still loading, so that one can choose
export const open=(G,now)=>{G.g.marks=[];G.turns=0;G.next=now+2e3}
// the way of a new one near a player, clear of roofs, tall buildings and mountains
function course(G,L,t){
 const g=G.g,{s,D}=G.land,ids=Object.keys(g.players),me=G.all?.get(ids[G.turns++%ids.length])?.at||[g.hall.x,g.hall.y],rand=G.rand,base={t:r2(t),stay:L.stay,r:L.r}
 for(let n=0;n<90;n++){
  const a=rand()*6.283,d=5+rand()*5.5,x=me[0]+Math.cos(a)*d,y=me[1]+Math.sin(a)*d;if(g.ring&&Math.hypot(x-g.hall.x,y-g.hall.y)>g.ring+2.5||n<60&&g.marks.some(m=>Math.hypot(m.x-x,m.y-y)<2.6))continue
  // to and fro, round and round, or mostly up and down
  const how=rand(),l=1.1+rand()*1.5,m={...base,x,y,l,k:how<.4?0:how<.8?l*(.5+rand()*.5):.3,h:how<.8?.15+rand()*.2:.7,f:rand()*6.283,p:rand()*6.283};m.w=(rand()<.5?-1:1)*L.pace/(how<.8?l:1.4)
  let roofs=false,ok=true;for(let j=0;j<20&&ok;j++){const q=j*.314,c=Math.cos(m.f),z=Math.sin(m.f),u=m.l*Math.sin(q),v=m.k*Math.cos(q);for(const [e,o] of [[0,0],[L.r,0],[-L.r,0],[0,L.r],[0,-L.r]]){
   const X=Math.floor(x+c*u-z*v+e),Y=Math.floor(y+z*u+c*v+o),i=X<2||Y<2||X>W-3||Y>H-3?-1:at(X,Y);if(i<0||'^*?'.includes(s.t[i])||s.seen&&!s.seen[i]){ok=false;break}
   const b=D.occ[i]>=0&&s.b[D.occ[i]]?.n;if(b){roofs=true;if(TALL.has(b)){ok=false;break}}}}
  if(!ok)continue;const least=(roofs?ROOFS:LOW)+L.r+m.h;m.z=least+rand()*(roofs?.7:1.4);for(const k of ['x','y','z','l','k','h','f','w','p'])m[k]=Math.round(m[k]*1e3)/1e3;return m
 }
 // nowhere to go but up: high over the player's own head
 return {...base,x:r2(me[0]),y:r2(me[1]),z:6,l:1.5,k:1.5,h:.2,f:0,p:0,w:r2(L.pace/1.5)}
}
export function stir(G,all,now){
 const g=G.g,L=meets[g.level],t=(now-g.from)/1e3,n=g.marks.length;G.all=all;if(t>=0&&!g.off){g.off=true;G.say('Fire at will!')}
 g.marks=g.marks.filter(m=>t<m.t+m.stay+OFF);if(g.marks.length<n)G.news=true
 if(now>=G.next&&g.marks.length<L.up+Object.keys(g.players).length-1){g.marks.push({n:g.made=(g.made||0)+1,...course(G,L,t)});G.next=now+500;G.news=true}
}
// what a rocket ran into: a target (mark, bull for its middle), or a building; whether that can be is seen here
export function burst(G,r,shot,m,now,fly){
 const g=G.g,L=meets[g.level],sec=Math.min(5,(now-shot.when)/1e3+.4),t0=(shot.when-g.from)/1e3
 if(m.mark!=null){
  const k=g.marks.findIndex(q=>q.n===m.mark);if(k<0)return;const d=nearest(fly,g.marks[k],t0,sec);if(d>L.r+.35)return
  const n=m.bull===true&&d<L.r*BULL+.35?2:1;g.marks.splice(k,1);G.next=Math.max(G.next,now+700);r.score+=n;G.say((n>1?'Bullseye! ':'')+r.name+(n>1?' has ':' hits one and has ')+r.score+' of '+L.goal);return
 }
 const a=m.a,b=G.land.s.b[a],[x,y]=Array.isArray(m.at)?m.at:[];if(!b||buildings[b.n].deco||!Number.isFinite(x)||!Number.isFinite(y)||G.occ[at(Math.floor(x),Math.floor(y))]!==a)return
 let d=9;for(let u=0;u<sec;u+=.04){const p=fly(u);d=Math.min(d,Math.hypot(p[0]-x,p[1]-y))}if(d>.6)return
 r.back++;r.score=Math.max(0,r.score-1);G.say(r.name+' hit a house: a point off')
}
