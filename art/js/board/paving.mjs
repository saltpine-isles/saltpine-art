// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0 · Copyright 2026 Mechanacor3 (https://github.com/saltpine-isles)
// Gravel and cobbles over the dirt road's own pictures, for the boards seen from the side (island.mjs). The walk paints
// the same thing on its ground (scene3d.mjs, LFS); keep the two alike. A tile keeps the shape its dirt picture has, a
// painter's or the pixel one: this only lays a better surface over it.
//
// Where two grades meet, the better one keeps its whole tile and runs out into the poorer one's: a solid tongue
// first, then stones by themselves. So both tiles show the same thing at the edge they share, and no line is seen.
import {paints} from '../models/pixel.mjs'
import {asset} from '../../../js/host/link.mjs'
export const REACH=[0,0,.7,.6] // how far into the next tile gravel and cobbles run, in tiles
const HALF=.205,SIDES=[[0,-1],[1,0],[0,1],[-1,0]] // half a road's width; −y, +x, +y, −x: the bits 1, 2, 4, 8
const hash=(x,y,k=0)=>{let h=(x*374761393+y*668265263+k*982451653)|0;h=Math.imul(h^(h>>>13),1274126177);return ((h^(h>>>16))>>>0)/4294967296}
// smooth noise that meets itself at the edges of a tile, n lumps across
const lump=(x,y,n,k)=>{const X=(x+.5)*n,Y=(y+.5)*n,a=Math.floor(X),b=Math.floor(Y),s=t=>t*t*(3-2*t),f=s(X-a),g=s(Y-b),m=v=>((v%n)+n)%n,h=(p,q)=>hash(m(p),m(q),k);return (h(a,b)*(1-f)+h(a+1,b)*f)*(1-g)+(h(a,b+1)*(1-f)+h(a+1,b+1)*f)*g}
// how surely grade g covers (x, y), −.5 to .5 in a tile of grade own: 1 all of it, 0 none, between: some stones do.
// next: the grades beyond the four sides, 0 where the road does not go on
export function cover(g,own,next,x,y){
 if(own>=g)return 1
 let c=0;SIDES.forEach(([a,b],k)=>{if(next[k]>=g){const off=Math.abs(a?y:x);c=Math.max(c,(1-(.5-(a?x*a:y*b))/REACH[g])*Math.max(0,Math.min(1,(.45-off)/.15)))}})
 return Math.max(0,Math.min(1,c))
}
// distance from the middle line of a road with these arms
export function along(way,x,y){let d=Math.hypot(x,y);if(way&1&&y<0||way&4&&y>0)d=Math.min(d,Math.abs(x));if(way&2&&x>0||way&8&&x<0)d=Math.min(d,Math.abs(y));return d}
// --- the two skins, read once -----------------------------------------------------------------------------------
const SKIN=256,skin={};let asked=false,told=()=>{}
export const onSkins=f=>told=f
function fetchSkins(){
 if(asked)return;asked=true
 for(const [g,n] of [[2,'ground-gravel'],[3,'ground-cobble']]){
  const im=new Image()
  im.onload=()=>{const c=document.createElement('canvas');c.width=c.height=SKIN;const x=c.getContext('2d');x.drawImage(im,0,0,SKIN,SKIN);skin[g]=x.getImageData(0,0,SKIN,SKIN).data;if(skin[2]&&skin[3]){made.clear();told()}}
  im.src=asset('art/workshop/'+n+'.webp')
 }
}
const made=new Map()
const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c}
const plain=(own,next)=>own<2&&!next.some(g=>g>1)
// The painted road's picture (a tile's diamond, 2:1, its edges at the picture's) with the paving on it: what to draw
// in its place, or the picture itself where there is nothing to lay or the skins are still on their way
export function paved(img,way,own,next){
 if(plain(own,next))return img
 fetchSkins();if(!skin[2]||!skin[3])return img
 const key=way+'|'+own+'|'+next.join(''),had=made.get(key);if(had?.of===img)return had.c
 const w=360,h=180,c=canvas(w,h),x=c.getContext('2d',{willReadFrequently:true});x.drawImage(img,0,0,w,h)
 const d=x.getImageData(0,0,w,h),p=d.data
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const q=(j*w+i)*4;if(p[q+3]<8)continue
  // the picture is 82 wide on a tile of 80
  const X=(i+.5-w/2)/w*1.025,Y=(j+.5-h/2)/h*1.025,u=X+Y,v=Y-X;lay(p,q,u,v,way,own,next)
 }
 x.putImageData(d,0,0);made.set(key,{of:img,c});return c
}
function lay(p,q,u,v,way,own,next){
 const D=along(way,u,v),rough=lump(u,v,16,1)*.6+lump(u,v,34,2)*.4
 for(const g of [2,3]){
  let k=cover(g,own,next,u,v);if(k<=0)continue
  if(k<1)k+=(lump(u,v,5,g)-.5)*.9*Math.min(1,(1-k)*3) // it runs out farther here than there
  const s=((Math.floor((v+1.5)*SKIN)%SKIN)*SKIN+Math.floor((u+1.5)*SKIN)%SKIN)*4,T=skin[g],lum=(T[s]*.3+T[s+1]*.59+T[s+2]*.11)/255
  // stones lie where the lumps are high; the joints between them are the first to go
  const h=g==3?.52+(lump(u,v,13,5)-.5)*.9+(lum-.45)*.5:.5+(lump(u,v,22,7)-.5)*.9+(rough-.5)*.9,on=k>=1?1:Math.max(0,Math.min(1,(k*1.3-h)*9))
  // a rim of dirt stays on both sides
  const rim=Math.max(0,Math.min(1,(HALF-.022+(rough-.5)*.05-D)*60)),a=on*rim;if(a<=0)continue
  const t=g==3?[1.06,1.03,1]:[1.02,1,.95],edge=1-.22*Math.max(0,1-(HALF-.022-D)/.03) // darker along the curb
  for(let m=0;m<3;m++)p[q+m]=p[q+m]*(1-a)+Math.min(255,T[s+m]*t[m]*edge)*a
 }
}
// The pixel road's sprite (pixelset.mjs) the same way, in the paint box's stone: a stone is a few pixels, whole or not there
const rgb=h=>[1,3,5].map(k=>parseInt(h.slice(k,k+2),16)),STONE=paints.stone.slice(1).map(rgb),EARTH=paints.earth.slice(1).map(rgb)
export function pixelPaved(a,way,own,next){
 if(plain(own,next))return a
 const key='px|'+way+'|'+own+'|'+next.join(''),had=made.get(key);if(had?.of===a)return had.s
 const c=canvas(a.w,a.h),x=c.getContext('2d',{willReadFrequently:true});x.drawImage(a.img,0,0)
 const d=x.getImageData(0,0,a.w,a.h),p=d.data,U=40
 for(let j=0;j<a.h;j++)for(let i=0;i<a.w;i++){
  const q=(j*a.w+i)*4;if(p[q+3]<128)continue
  const X=(i+.5-a.ax)*a.k,Y=(j+.5-a.ay)*a.k,u=(X/U+Y/(U/2))/2,v=(Y/(U/2)-X/U)/2,D=along(way,u,v);if(D>HALF-.005)continue
  // cobbles in rows of ten to a tile, every other row shifted by half a stone
  const N=10,R=Math.floor((v+.5)*N),fu=(u+.5)*N+(R&1)*.5,C=Math.floor(fu),m=C%N,joint=fu-C<.2||(v+.5)*N-R<.22,own3=cover(3,own,next,(C+.5-(R&1)*.5)/N-.5,(R+.5)/N-.5),own2=cover(2,own,next,u,v)
  let col=null
  if(own3>=1||own3*1.15>hash(m,R,3)+.12)col=joint?(own3>=1?STONE[1]:null):STONE[hash(m,R,4)>.72?4:hash(m,R,4)<.3?2:3]
  if(!col&&own2>0){const s=hash(i>>1,j,9);if(own2>=1||own2*1.2>hash(i>>1,j,6)+.1)col=s>.86?STONE[4]:s>.46?STONE[3]:s>.26?STONE[2]:EARTH[2]}
  if(col)for(let m=0;m<3;m++)p[q+m]=col[m]
 }
 x.putImageData(d,0,0);const s={...a,img:c};made.set(key,{of:a,s});return s
}
