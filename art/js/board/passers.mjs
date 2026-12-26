// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0 · Copyright 2026 Mechanacor3 (https://github.com/saltpine-isles)
// People and carts on the roads as the island's side view draws them (life.mjs moves them), and the weather over it:
// cloud shadows and a darker rim. Their sprites come from sheets in art.mjs; without them a small stand-in is drawn.
import {W,H} from '../../../js/world/rules.mjs'
import {art} from './art.mjs'
const rng=seed=>()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}
// a sprite cell of a sheet, drawn feet (or wheels) on the origin; h is its height in board units
// at the sheet's own scale, so every heading keeps one size
function cell(c,id,h,bob,z){
 const a=art[id];if(!a)return false
 const r=a.ref||a,k=h/r.h,dw=a.w*k,dh=a.h*k
 c.drawImage(a.img,-dw/2,-dh+bob,dw,dh)
 return true
}
function shadow(c,rx,ry){c.fillStyle='#3d3a1c38';c.beginPath();c.ellipse(1.5,0,rx,ry,0,0,7);c.fill()}
// one frame of a walk sheet, hat over the origin so the head stays steady while the legs swing
function stride(c,id,h,z){
 const a=art[id];if(!a)return false
 const k=h/(a.ref||a).h,dw=a.w*k,dh=a.h*k
 c.drawImage(a.img,-dw*(a.top??.5),-dh,dw,dh)
 return true
}
// a one-pose sprite made to step: the body bobs, and the legs below the hip scissor in turn
function step(c,id,h,phase,z){
 const a=art[id];if(!a)return false
 const k=h/(a.ref||a).h,dw=a.w*k,dh=a.h*k,hip=.66,sw=Math.sin(phase*Math.PI)
 for(const side of [0,1]){
 const q=side?sw:-sw
 c.save();c.translate(0,-dh*(1-hip)-Math.max(0,q)*1.1);c.transform(1,0,q*.2,1,0,0)
 c.drawImage(a.img,side*a.w/2,a.h*hip,a.w/2,a.h*(1-hip),-dw/2+side*dw/2,0,dw/2,dh*(1-hip));c.restore()
 }
 c.save();c.translate(0,-Math.abs(sw)*.5);c.rotate(sw*.025)
 c.drawImage(a.img,0,0,a.w,a.h*hip+1,-dw/2,-dh,dw,dh*hip+k);c.restore()
 return true
}
export {shadow}
export function person(c,kind,head,phase,z){
 shadow(c,4.5,2)
 // two steps make a stride of four painted frames; standing still shows the one-pose sheet
 if(phase&&stride(c,kind+'-walk-'+head+'-'+(1+Math.floor(phase*2)%4),21,z))return
 if(phase&&step(c,kind+'-'+head,21,phase,z))return
 const bob=phase?-Math.abs(Math.sin(phase*Math.PI))*1.1:0
 if(cell(c,kind+'-'+head,21,bob,z))return
 // stand-in: a coat, a head and a hat in the tier's colours
 const coat={settler:'#2f5b54',townsperson:'#6b4a8a',merchant:'#2a2a33'}[kind],hat={settler:'#d9b45a',townsperson:'#7a4b2a',merchant:'#1d1d22'}[kind]
 c.fillStyle='#5a4030';c.fillRect(-2.5,-7+bob,2,7);c.fillRect(.5,-7+bob,2,7)
 c.fillStyle=coat;c.beginPath();c.roundRect(-3.5,-15+bob,7,9,2);c.fill()
 c.fillStyle='#e8c09a';c.beginPath();c.arc(0,-17.5+bob,2.6,0,7);c.fill()
 c.fillStyle=hat;c.beginPath();c.ellipse(0,-19.5+bob,kind=='settler'?4.5:3,1.4,0,0,7);c.fill()
}
// a pony between the shafts, seen from the side and skewed onto the road's direction; stands in
// until the pony cart sheet is painted
function pony(c,sx,sy,phase){
 const sw=phase?Math.sin(phase*Math.PI)*2.2:0
 c.save();c.transform(sx*.82,.34*sy,0,.82,0,0)
 c.lineCap='round';c.lineWidth=1.7
 const leg=(x,q,col)=>{c.strokeStyle=col;c.beginPath();c.moveTo(x,-6.5);c.lineTo(x+q*.4,-3.2);c.lineTo(x+q,0);c.stroke()}
 leg(-4.6,-sw,'#5b3a22');leg(4,sw,'#5b3a22')
 c.fillStyle='#8b5a34';c.beginPath();c.ellipse(0,-8,6.8,3.9,0,0,7);c.fill()
 c.fillStyle='#a26c40';c.beginPath();c.ellipse(-.4,-9.8,5.6,1.9,0,0,7);c.fill()
 leg(-5.2,sw,'#74492b');leg(4.8,-sw,'#74492b')
 c.fillStyle='#8b5a34';c.beginPath();c.moveTo(2.8,-11);c.lineTo(6.6,-14.8);c.lineTo(8.9,-13.4);c.lineTo(6.6,-7.4);c.closePath();c.fill()
 c.beginPath();c.ellipse(9,-13.4,2.7,1.5,.55,0,7);c.fill()
 c.strokeStyle='#3a2415';c.lineWidth=1.5;c.beginPath();c.moveTo(3,-11.8);c.lineTo(6.4,-15.2);c.stroke()
 c.beginPath();c.moveTo(-6.6,-9.6);c.quadraticCurveTo(-9.4,-7,-8.4,-3.6);c.stroke()
 c.strokeStyle='#4a2f1c';c.lineWidth=1.1;c.beginPath();c.moveTo(2.6,-11.8);c.lineTo(3.2,-5.6);c.stroke()
 c.restore()
}
const WAY={downright:[1,1],upright:[1,-1],upleft:[-1,-1],downleft:[-1,1]}
export function cart(c,head,moving,z,phase=0){
 const jig=moving?Math.sin(performance.now()/90)*.35:0,[sx,sy]=WAY[head]||[1,1]
 // the painted pony and cart, four frames of a trot
 if(art['pony-cart-'+head+'-1']){shadow(c,17,5.5);if(cell(c,'pony-cart-'+head+'-'+(phase?1+Math.floor(phase*2)%4:1),24,0,z))return}
 // the hand cart sheet, with the drawn pony ahead of it
 if(art['cart-'+head]){
 const lead=()=>{c.save();c.translate(sx*9,sy*4.5+1);shadow(c,6.5,2.4);pony(c,sx,sx*sy,phase);c.restore()}
 if(sy<0)lead()
 c.save();c.translate(-sx*6,-sy*3);shadow(c,10,4);cell(c,'cart-'+head,17,jig,z);c.restore()
 if(sy>0)lead()
 return
 }
 shadow(c,11,4.5)
 c.fillStyle='#8a5a32';c.beginPath();c.moveTo(-10,-9);c.lineTo(4,-16);c.lineTo(12,-12);c.lineTo(-2,-5);c.closePath();c.fill()
 c.fillStyle='#3d5f86';c.fillRect(-4,-18,8,6)
 c.strokeStyle='#4a3020';c.lineWidth=1.6;c.beginPath();c.ellipse(-3,-4,3,4,0,0,7);c.stroke()
}

// cloud shadows: a few large soft blots drifting with the wind over the whole board, fixed to the
// world (they slide when the view pans) and faint enough to read as weather, not as fog
const CLOUDS=Array.from({length:7},(_,k)=>{const R=rng(k*91+5);return {x:R(),y:R(),r:4+R()*5,e:.45+R()*.3,a:.07+R()*.05,lobes:Array.from({length:4},()=>[R()*2-1,R()*2-1,.5+R()*.5])}})
export function clouds(c,pos,z,u,t,w,h){
 const drift=t*.12,span=W+24
 c.save()
 for(const cl of CLOUDS){
 // drift toward lower x and higher y (a sea wind from the north-east), wrapping around the map
 const cx=((cl.x*W-drift+span*8)%span)-12,cy=((cl.y*H+drift*.55)%(H+24))-12
 for(const [ox,oy,s] of cl.lobes){
 const [x,y]=pos(cx+ox*cl.r*.6,cy+oy*cl.r*.6),r=cl.r*s*z*u
 if(x<-r*2||x>w+r*2||y<-r||y>h+r)continue
 const g=c.createRadialGradient(x,y,0,x,y,r*1.4)
 g.addColorStop(0,'rgba(12,28,40,'+cl.a+')');g.addColorStop(1,'rgba(12,28,40,0)')
 c.fillStyle=g;c.beginPath();c.ellipse(x,y,r*1.4,r*1.4*cl.e,0,0,7);c.fill()
 }
 }
 c.restore()
}
// a gentle darkening at the screen's edges
export function vignette(c,w,h){
 const g=c.createRadialGradient(w/2,h/2,Math.min(w,h)*.45,w/2,h/2,Math.hypot(w,h)*.62)
 g.addColorStop(0,'rgba(6,16,22,0)');g.addColorStop(1,'rgba(6,16,22,.38)')
 c.fillStyle=g;c.fillRect(0,0,w,h)
}
