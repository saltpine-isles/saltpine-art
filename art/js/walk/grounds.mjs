// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0 · Copyright 2026 Mechanacor3 (https://github.com/saltpine-isles)
// The grounds the games of the walk are played on (games.mjs), laid out by the server from the world as it stands: the
// hall and what can be walked to from it, race courses on land and at sea, places to take a picture from, a fold for
// sheep, and islands in the lava. All of it from tiles alone, and all dice are handed in.
import {W,H,xy,at,size,derive,nameOf} from '../../../js/world/rules.mjs'
import {start} from '../../../js/world/town.mjs'
const mid=i=>xy(i).map(v=>v+.5),gap=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1])
// The hall somebody wants to play at, and its open ground within reach: what can be walked to, away from roads and doors
export function place(s,a,reach){
 if(!Number.isInteger(a)||s.b[a]?.n!='gamehall')throw Error('That is not a Game hall')
 const D=derive(s);if(!D.conn.has(a))throw Error('No road leads to that Game hall yet')
 const o=s.b[a],[w,h]=size(o.n,o.rot),[x0,y0]=xy(a),cx=x0+w/2,cy=y0+h/2,R=reach||60,open=i=>D.occ[i]<0&&(!s.seen||s.seen[i])&&'.T='.includes(s.t[i])&&(s.t[i]!='='||s.roads[i])
 const far=i=>{const [x,y]=xy(i);return Math.hypot(x+.5-cx,y+.5-cy)},q=[],seen=new Set(),add=i=>{if(i>=0&&!seen.has(i)&&open(i)&&far(i)<R-.8){seen.add(i);q.push(i)}}
 for(let x=-1;x<=w;x++)for(let y=-1;y<=h;y++)add(at(x0+x,y0+y))
 for(let k=0;k<q.length;k++){const [x,y]=xy(q[k]);add(at(x+1,y));add(at(x-1,y));add(at(x,y+1));add(at(x,y-1))}
 const crop=new Set(Object.values(D.fields).flat())
 return {hall:{a,x:cx,y:cy,name:s.isles[s.isle[a]].name},x:cx,y:cy,s,D,crop,open:seen,spots:q.filter(i=>s.t[i]!='='&&!s.roads[i]&&!crop.has(i)&&far(i)>Math.min(4,R/3)).map(i=>{
  const [x,y]=xy(i),shade=[-1,1,-W,W].filter(d=>D.occ[i+d]>=0||s.t[i+d]=='T'||s.t[i+d]=='^').length;return [x+.5,y+.5,1+shade*2+(s.t[i]=='T'?1:0),s.t[i]=='T']})}
}
// do the ways from p to q and from u to v cross?
const turn=(p,q,u)=>(q[0]-p[0])*(u[1]-p[1])-(q[1]-p[1])*(u[0]-p[0])
export const cross=(p,q,u,v)=>turn(p,q,u)*turn(p,q,v)<0&&turn(u,v,p)*turn(u,v,q)<0
// how much of the straight way from p to q is not open, in tiles
const hidden=(open,p,q)=>{const d=gap(p,q),n=Math.ceil(d);let c=0;for(let k=1;k<n;k++)if(!open.has(at(Math.floor(p[0]+(q[0]-p[0])*k/n),Math.floor(p[1]+(q[1]-p[1])*k/n))))c++;return c}
// A race course: {points: the gates in turn and the finish, flags: [x, y, x, y] of each line}. Every gate can be walked to
// without crossing a line. The same dice lay out the same course, so that a time can be beaten
export function course({x,y,open,spots},L,rand){
 const l=spots.filter(q=>!q[3]),points=[],flags=[],gates=Math.min(L.gates,Math.floor(l.length/2));if(gates<3)throw Error('There is not enough open ground here for a race')
 for(let at_=[x,y],k=0;k<=gates;k++){
  let best=null,top=-1e9;for(let n=0;n<60;n++){const q=l[Math.floor(rand()*l.length)],v=-Math.abs(gap(q,at_)-L.leg)-(L.clear?hidden(open,at_,q)*L.clear:0)-Math.max(0,4-Math.min(gap(q,[x,y]),...points.map(p=>gap(p,q))))*6+rand()*2;if(v>top){top=v;best=q}}
  points.push(at_=[best[0],best[1]])
 }
 const reached=()=>{const q=[...open].filter(i=>{const [a,b]=xy(i);return Math.hypot(a+.5-x,b+.5-y)<2.6}),got=new Set(q)
  for(let k=0;k<q.length;k++)for(const d of [1,-1,W,-W]){const j=q[k]+d;if(!open.has(j)||got.has(j))continue;const p=mid(q[k]),r=mid(j);if(flags.some(f=>cross(p,r,[f[0],f[1]],[f[2],f[3]])))continue;got.add(j);q.push(j)}
  return points.every(p=>got.has(at(Math.floor(p[0]),Math.floor(p[1]))))}
 const off=(p,f)=>{const dx=f[2]-f[0],dy=f[3]-f[1],t=Math.max(0,Math.min(1,((p[0]-f[0])*dx+(p[1]-f[1])*dy)/(dx*dx+dy*dy)));return Math.hypot(p[0]-f[0]-dx*t,p[1]-f[1]-dy*t)}
 points.forEach((q,k)=>{const p=k?points[k-1]:[x,y],d=gap(p,q),ux=(q[0]-p[0])/d,uy=(q[1]-p[1])/d
  for(let n=0;n<L.lines;n++)for(let tries=0;tries<12;tries++){
   // across the straight way, a little to one side, so that there is a shorter way round to find
   const t=(n+.35+rand()*.3)/L.lines,s=(rand()-.5)*L.half*1.1,mx=p[0]+ux*d*t-uy*s,my=p[1]+uy*d*t+ux*s,f=[mx+uy*L.half,my-ux*L.half,mx-uy*L.half,my+ux*L.half].map(v=>Math.round(v*100)/100)
   if([[x,y],...points].some(r=>off(r,f)<1.9)||flags.some(g=>cross([f[0],f[1]],[f[2],f[3]],[g[0],g[1]],[g[2],g[3]])))continue;flags.push(f);if(reached())break;flags.pop()
  }})
 return {points,flags}
}
// The water to race boats on: like a place to play at, but round a start off the hall's own shore. Open are only the
// tiles with two tiles of charted sea on every side, so that there is always room for a boat
export function sea({s,D,x,y}){
 const wet=i=>i>=0&&s.t[i]=='~'&&(!s.seen||s.seen[i])&&D.occ[i]<0,deep=new Set()
 for(let b=3;b<H-3;b++)for(let a=3;a<W-3;a++){let ok=true;for(let v=-2;v<=2&&ok;v++)for(let u=-2;u<=2;u++)if(!wet((b+v)*W+a+u)){ok=false;break}if(ok)deep.add(b*W+a)}
 // the piece of sea with room enough that begins nearest to the hall
 let best=null,bd=1e9;const been=new Set()
 for(const i of deep){if(been.has(i))continue;const q=[i];been.add(i);for(let k=0;k<q.length;k++)for(const d of [1,-1,W,-W])if(deep.has(q[k]+d)&&!been.has(q[k]+d)){been.add(q[k]+d);q.push(q[k]+d)}
  if(q.length<250)continue;for(const j of q){const d=gap(mid(j),[x,y]);if(d<bd){bd=d;best={i:j,q}}}}
 if(!best)throw Error('There is not enough charted sea by this hall for boats')
 const [a,b]=mid(best.i);return {x:a,y:b,open:new Set(best.q),spots:best.q.map(i=>[...mid(i),1,false])}
}
// A place to take a picture from: {at: [x, y, facing], by: what stands in the middle of it}, away from the places given.
// Looks for one with a few buildings in view and nothing right before the lens
export function picture({s,D,crop,open,x,y},rand,not=[]){
 const l=[...open].filter(i=>s.t[i]!='T'&&!crop.has(i)&&!not.some(p=>gap(mid(i),p)<5));if(!l.length)return null
 let best=null,top=-1e9
 for(let n=0;n<90;n++){
  const p=mid(l[Math.floor(rand()*l.length)]),yaw=Math.floor(rand()*16)*Math.PI/8,met=new Map();let v=rand()*2,by=null
  for(let r=-4;r<=4;r++){const c=Math.cos(yaw+r*.13),q=Math.sin(yaw+r*.13)
   for(let d=.6;d<8;d+=.4){const i=at(Math.floor(p[0]+c*d),Math.floor(p[1]+q*d));if(i<0)break;const o=D.occ[i]
    if(o>=0){if(d<1.3)v-=3;else if(!met.has(o))met.set(o,d);if(!r||by==null)by=o;break}
    if(s.t[i]=='T'){v-=d<2?2.5:.2;if(d<3)break}if(s.t[i]=='^'||s.t[i]=='*')break}}
  v+=Math.min(4,met.size)*3+Math.min(3,new Set([...met.keys()].map(o=>s.b[o].n)).size)*1.5-(met.size?0:9);if(v>top){top=v;best={at:[...p,Math.round(yaw*1e3)/1e3],by:by==null?'':s.b[by].n=='house'?'a house':'the '+nameOf(s.b[by]).toLowerCase()}}
 }
 return best
}
// For the sheep: {fold: [x, y, radius], ground: where a sheep may go, each tile with its steps to the fold, sheep: where they start}
export function fold({s,crop,open,x,y},L,rand){
 // the largest piece of ground without a wall through it; where a town leaves little, the woods belong to it, and then the fields
 let free=null,big=[];for(const f of [i=>!crop.has(i)&&s.t[i]!='T',i=>!crop.has(i),()=>true]){
  if(big.length>=Math.min(170,open.size*.6))break;const been=new Set();let most=[];for(const i of open){if(been.has(i)||!f(i))continue;const q=[i];been.add(i);for(let k=0;k<q.length;k++)for(const d of [1,-1,W,-W]){const j=q[k]+d;if(open.has(j)&&!been.has(j)&&f(j)){been.add(j);q.push(j)}}if(q.length>most.length)most=q}
  if(most.length>big.length*1.15){big=most;const own=new Set(most);free=i=>own.has(i)}}
 const none=()=>Error('There is not enough open ground here for sheep');if(!free)throw none()
 const room=i=>{let n=0;const [a,b]=xy(i);for(let v=-2;v<=2;v++)for(let u=-2;u<=2;u++){const j=at(a+u,b+v);if(j>=0&&free(j))n++}return n}
 let best=-1,top=-1e9;for(const i of big){if(s.t[i]=='T'||crop.has(i)||s.roads[i])continue;const d=gap(mid(i),[x,y]);if(d<2.5||d>14)continue;const v=room(i)-d*.6+rand();if(v>top){top=v;best=i}}
 if(best<0)throw none()
 const q=[best],ground=new Map([[best,0]]),pen=mid(best);for(let k=0;k<q.length;k++)for(const d of [1,-1,W,-W]){const j=q[k]+d;if(!ground.has(j)&&free(j)){ground.set(j,ground.get(q[k])+1);q.push(j)}}
 const l=q.filter(i=>gap(mid(i),pen)>L.fold+2),sheep=[];for(let apart=2.5;sheep.length<L.sheep&&apart>=0;apart-=.5)for(let n=0;n<80&&sheep.length<L.sheep&&l.length;n++){const p=mid(l[Math.floor(rand()*l.length)]);if(sheep.every(o=>gap(o,p)>apart))sheep.push(p)}
 if(sheep.length<L.sheep)throw none();return {fold:[...pen,L.fold],ground,sheep}
}
// --- islands in the lava: a set of tiles, any one a jump from the next ------------------------------------------------
const HOPS=[];for(let v=-2;v<=2;v++)for(let u=-2;u<=2;u++)if((u||v)&&Math.hypot(u,v)<2.3)HOPS.push([u,v])
const hops=(set,i)=>{const [a,b]=xy(i),l=[];for(const [u,v] of HOPS){const j=at(a+u,b+v);if(j>=0&&set.has(j))l.push(j)}return l}
// may tile i sink without cutting off its neighbours from each other?
function loose(set,i){const l=hops(set,i);if(l.length<2)return true;const want=new Set(l),q=[l[0]],got=new Set([i,l[0]]);want.delete(l[0]);for(let k=0;k<q.length&&want.size;k++)for(const j of hops(set,q[k]))if(!got.has(j)){got.add(j);want.delete(j);q.push(j)}return !want.size}
// (islands gives null where there is too little ground to begin with)
// takes up to n tiles out of the set, wherever the rest still hangs together; keep: one that stays
export function sink(set,n,rand,keep=-1){
 const out=[],l=[...set].filter(i=>i!=keep).map(i=>[rand(),i]).sort((a,b)=>a[0]-b[0]).map(q=>q[1])
 for(let turn=0;turn<3&&out.length<n;turn++)for(const i of l){if(out.length>=n)break;if(set.has(i)&&loose(set,i)){set.delete(i);out.push(i)}}return out
}
export function islands({s,D,crop,open,x,y},L,rand){
 const home=start(s,at(Math.floor(x),Math.floor(y))), // where the browsers set everybody down (walk.mjs, hallTile)
  l=[...open].filter(i=>(s.t[i]!='T'||s.roads[i])&&!crop.has(i)&&gap(mid(i),[x,y])<L.ring-.6),set=new Set([...l,home]),q=[home],got=new Set(q)
 for(let k=0;k<q.length;k++)for(const j of hops(set,q[k]))if(!got.has(j)){got.add(j);q.push(j)}
 if(got.size<(L.least||30))return null;sink(got,Math.floor(got.size*(1-L.share)),rand,home);return {safe:got,occ:D.occ}
}
