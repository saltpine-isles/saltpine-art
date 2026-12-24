// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0 · Copyright 2026 Mechanacor3 (https://github.com/saltpine-isles)
// Motion and life on the Islands view: wind, swaying trees, waving flags, chimney smoke,
// rolling ships, wakes, gulls and glints on the water. Drawing helpers only: each takes the
// 2D context and the clock in seconds, and island.mjs decides where things go. Nothing here
// touches game state, so it costs the server and the network nothing.

// The wind blows toward screen right. Gust fronts roll across the map from the west every
// half minute or so; between them a light breeze keeps everything moving a little.
export function gust(x,y,t){
 const front=Math.max(0,Math.sin(t*.22-(x*.8+y*.35)*.16))
 return .25+front**3*.75+.08*Math.sin(t*1.1+x*.7+y*1.3)
}

// a tree's lean: horizontal shift per pixel of height (apply as a shear from the trunk foot)
export function lean(x,y,t,seed){
 const g=gust(x,y,t)
 return g*(.03+.022*Math.sin(t*(1.5+seed*.9)+seed*6.3))
}

// a pennant hoisted at (x, y) to (x, y + h), len long, streaming toward dir (1 right, −1 left)
// and waving harder in a stronger wind
export function pennant(g,x,y,len,h,color,t,seed=0,dir=1,wind=1){
 const n=7,top=[],bot=[]
 for(let k=0;k<=n;k++){
 const u=k/n,wave=Math.sin(t*(6+wind*3)+seed*5-u*5.5)*u*h*.5*wind,half=h/2*(1-u*.8)
 const px=x+dir*u*len*(.85+.15*Math.cos(t*4+seed)),py=y+h/2+wave+u*h*.15*(1-wind)
 top.push([px,py-half]);bot.push([px,py+half])
 }
 g.beginPath();for(const [a,b] of top)g.lineTo(a,b);for(const [a,b] of bot.reverse())g.lineTo(a,b);g.closePath()
 g.fillStyle=color;g.fill()
 // a fold of shade along the middle sells the cloth
 g.beginPath();for(let k=0;k<=n;k++){const [a,b]=top[k],[,d]=bot[n-k];g.lineTo(a,(b+d)/2)}
 g.strokeStyle='#0003';g.lineWidth=Math.max(.6,h*.12);g.stroke()
}

// chimney smoke from (x, y): puffs rise, grow, drift downwind and fade; size 1 is a workshop
export function smoke(g,x,y,t,seed=0,size=1,wind=1){
 g.save()
 const base=g.globalAlpha
 for(let j=0;j<6;j++){
 const life=(t*.3+seed*.37+j/6)%1,r=(2.6+life*8)*size
 const px=x+(life*16*wind+Math.sin(t*1.2+j*1.7+seed)*1.8)*size,py=y-life*30*size
 g.globalAlpha=base*.75*(1-life)**1.2*Math.min(1,life/.08)
 g.fillStyle=j%2?'#ece8e0':'#d2cdc4'
 g.beginPath();g.arc(px,py,r,0,7);g.fill()
 }
 g.restore()
}

// how far a ship heels and pitches: a radian angle about its waterline
export function roll(t,seed,moving){
 return Math.sin(t*.9+seed*2.1)*(moving?.016:.009)+Math.sin(t*1.7+seed)*.004
}

// Wakes: each ship leaves a trail of recent positions in tile coordinates, so the trail stays
// put on the water when the camera moves. Points fade over two seconds.
const LIFE=2.2
export class Wakes{
 constructor(){this.trails=new Map()}
 // record where ship `id` is (tile coordinates) at time t; still ships leave nothing new
 note(id,x,y,t,moving){
 let tr=this.trails.get(id);if(!tr)this.trails.set(id,tr=[])
 while(tr.length&&t-tr[0].t>LIFE)tr.shift()
 let last=tr[tr.length-1]
 if(last&&Math.hypot(x-last.x,y-last.y)>3){tr.length=0;last=null}
 if(moving&&(!last||Math.hypot(x-last.x,y-last.y)>.06))tr.push({x,y,t})
 }
 forget(keep){for(const id of this.trails.keys())if(!keep.has(id))this.trails.delete(id)}
 // draw every trail; pos maps tile coordinates to the screen, z is the zoom
 draw(g,pos,t,z){
 g.save();g.lineCap='round'
 for(const tr of this.trails.values()){
 for(let k=1;k<tr.length;k++){
 const a=tr[k-1],b=tr[k],age=(t-a.t)/LIFE;if(age>=1)continue
 const [x0,y0]=pos(a.x,a.y),[x1,y1]=pos(b.x,b.y),dx=x1-x0,dy=y1-y0,n=Math.hypot(dx,dy)||1
 // the wake spreads into a V behind the ship as it ages
 const nx=-dy/n,ny=dx/n,spread=(3+age*15)*z,alpha=(1-age)**1.3*.8
 g.strokeStyle='rgba(235,255,250,'+alpha+')';g.lineWidth=(3-age*1.8)*z
 g.beginPath();g.moveTo(x0,y0+6*z);g.lineTo(x1,y1+6*z);g.stroke()
 g.strokeStyle='rgba(235,255,250,'+alpha*.6+')';g.lineWidth=1.2*z
 for(const side of [1,-1]){g.beginPath();g.moveTo(x0+nx*spread*side,y0+6*z+ny*spread*side*.5);g.lineTo(x1+nx*(spread-1.5*z)*side,y1+6*z+ny*(spread-1.5*z)*side*.5);g.stroke()}
 }
 }
 g.restore()
 }
}

// two or three gulls wheeling over a harbour at (x, y), the point they circle above
export function gulls(g,x,y,t,seed=0,z=1){
 const n=2+Math.floor(seed*7)%2
 g.save();g.lineCap='round';g.lineJoin='round'
 for(let k=0;k<n;k++){
 const dir=k%2?1:-1,a=t*(.45+k*.08)*dir+seed*9+k*2.4,r=(26+k*11)*z
 const gx=x+Math.cos(a)*r,gy=y+Math.sin(a)*r*.38-Math.sin(t*.7+k)*5*z,s=(7.5+k)*z
 const flap=Math.sin(t*(7+k)+k*3)
 // a gull is a soft white M; wings beat, then glide
 const lift=(flap>.3?flap:.3)*s*.55
 g.strokeStyle='#1e2a2c66';g.lineWidth=2.4*z*.8
 g.beginPath();g.moveTo(gx-s,gy-lift+1);g.quadraticCurveTo(gx-s*.45,gy-s*.55-lift*.4+1,gx,gy+1);g.quadraticCurveTo(gx+s*.45,gy-s*.55-lift*.4+1,gx+s,gy-lift+1);g.stroke()
 g.strokeStyle='#f6f4ee';g.lineWidth=1.5*z
 g.beginPath();g.moveTo(gx-s,gy-lift);g.quadraticCurveTo(gx-s*.45,gy-s*.55-lift*.4,gx,gy);g.quadraticCurveTo(gx+s*.45,gy-s*.55-lift*.4,gx+s,gy-lift);g.stroke()
 }
 g.restore()
}

// a brief sparkle of sunlight on a water tile (drawn in tile coordinates, most tiles dark most of the time)
export const glints=(t,seed)=>seed<=.33&&Math.sin(t*1.3+seed*183)>=.992 // does it, at this moment?
export function glint(g,t,seed){
 // about one tile in three can glint, each for a moment every few seconds
 if(seed>.33)return
 const p=Math.sin(t*1.3+seed*183)
 if(p<.992)return
 const k=(p-.992)/.008,x=(seed*37%1-.5)*40,y=(seed*53%1-.5)*16+6,r=1+k*3.5
 g.save();g.globalAlpha*=k;g.fillStyle='#fffdf0'
 g.beginPath();g.moveTo(x-r*1.6,y);g.lineTo(x,y-r*.5);g.lineTo(x+r*1.6,y);g.lineTo(x,y+r*.5);g.closePath();g.fill()
 g.beginPath();g.moveTo(x,y-r);g.lineTo(x+r*.3,y);g.lineTo(x,y+r);g.lineTo(x-r*.3,y);g.closePath();g.fill()
 g.restore()
}

// See-through mountains (island.mjs): seconds to fade away, to wait once you have left, and to fade back in.
// q: the mountain's own state; there: how far behind it the pointer is, 0 … 1 (soft at the edges); keen: the
// pointer is on something worth seeing; held: the map is being dragged, so it waits. Returns 0 (solid) … 1.
export const VEIL={off:.25,wait:.9,on:.8}
export function veil(q,t,there,keen,held){
 if(q.k==null)Object.assign(q,{k:0,to:0,t,hold:0})
 const want=there&&(keen||q.k>.05)?there:0,dt=Math.max(0,Math.min(.1,t-q.t));q.t=t
 if(want&&want>=q.to){q.to=want;q.hold=t+VEIL.wait}else if(held)q.hold=Math.max(q.hold,t+VEIL.wait);else if(t>q.hold)q.to=want
 q.k+=q.to>q.k?Math.min(q.to-q.k,dt/VEIL.off):-Math.min(q.k-q.to,dt/VEIL.on)
 return q.k*q.k*(3-2*q.k)
}
