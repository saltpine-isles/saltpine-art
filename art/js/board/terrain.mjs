// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0 · Copyright 2026 Mechanacor3 (https://github.com/saltpine-isles)
// The sea, the shore and the fog for the painted Islands view, as one smooth top-down texture
// laid onto the isometric board with a single skewed drawImage.
//
// A one-pixel-per-tile mask (land, water, uncharted) is blown up and blurred at three radii:
// tight for the coastline, wide for water depth (shallows hug the islands) and medium for fog
// (uncharted sea fades out instead of ending in hard black blocks).
//
// The coast only ever grows outward. Land tiles are never covered. island.mjs draws grass under
// every coastal sea tile too, and this texture leaves it showing out to a smooth contour of the
// blurred land (GRASS) that runs just outside the corners of the tile staircase, so a diagonal
// shore reads as a straight or gently curved line. Beyond that come dry and wet sand to the
// waterline (SHORE), a line of surf, shallows, open sea, and fog on top. A sea tile pinched
// between land on two opposite sides stays open water, so one-tile channels never silt up.
// The texture is repainted only when the charted coastline changes, and only around the change.

const S=12 // texels per tile edge
const GRASS=.17,SHORE=.06 // blurred land levels: grass edge and waterline, both out over the sea tiles
let version=0 // counts repaints, so the projected copy below knows when it is stale

// colours: deep sea → open sea → shallows → shore water; surf; wet and dry sand; fog
const DEEP=[22,79,101],OPEN=[30,112,132],SHALLOW=[54,160,163],SHOREWATER=[104,201,187]
const SURF=[236,252,246],WET=[196,170,118],DRY=[236,214,158],FOG=[13,36,46]
export const FOG_CSS='#0d242e'

const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]
const smooth=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)}
const hash=(x,y)=>{let h=(x*374761393+y*668265263)|0;h=(h^(h>>>13))*1274126177|0;return ((h^(h>>>16))>>>0)/4294967295}

let built=null,key='',seen=null,shoreline=null,now='' // now: the terrain as last read; key: as painted so far
const PATCH=20 // tiles across, for what is painted at one go
const REACH=9 // tiles over which one tile's change can show (three widths of the widest blur)

// the texture for state s on a W×H map; t is the masked terrain string ('?' uncharted). Only the
// window around what changed is painted again: a ship charting new sea does so on every step.
export function texture(s,W,H){
 if(built&&s.t===seen&&now===key)return built
 let k=now;if(s.t!==seen||k.length!=W*H){k='';for(let i=0;i<W*H;i++){const g=s.t[i];k+=g=='?'?'?':g=='~'?'~':'#'}}
 seen=s.t;now=k
 if(k===key&&built)return built
 let x0=0,y0=0,x1=W,y1=H // the window to paint, in tiles
 const old=built&&key.length==k.length&&built.width==W*S?key:null
 {
 // the first time, everything charted; after that, what changed
 let a=W,b=H,c=-1,d=-1
 const diff=[];for(let i=0;i<k.length;i++)if(k[i]!=(old?old[i]:'?'))diff.push(i)
 // One patch at a time: two ships charting at opposite ends would make it nearly the whole map, and the page
 // stood still for that long. The rest follows with the next frames; each patch is painted from the whole truth.
 let left=diff
 if(old&&diff.length){
 const x0=diff[0]%W,y0=Math.floor(diff[0]/W);let l=x0,r=x0
 // grows sideways from the first change as far as a patch reaches
 for(const i of diff){const x=i%W,y=Math.floor(i/W);if(y-y0<PATCH&&Math.max(r,x)-Math.min(l,x)<PATCH){l=Math.min(l,x);r=Math.max(r,x)}}
 left=diff.filter(i=>{const x=i%W;return x>=l&&x<=r&&Math.floor(i/W)-y0<PATCH})
 }
 for(const i of left){const x=i%W,y=Math.floor(i/W);a=Math.min(a,x);b=Math.min(b,y);c=Math.max(c,x);d=Math.max(d,y)}
 if(old&&left.length<diff.length){const o=[...old];for(const i of left)o[i]=k[i];key=o.join('')}else key=k
 x0=Math.max(0,a-REACH);y0=Math.max(0,b-REACH);x1=Math.min(W,c+REACH+1);y1=Math.min(H,d+REACH+1)
 if(c<0){x0=y0=0;x1=y1=1}
 }
 version++
 const w=x1-x0,h=y1-y0,pad=REACH,MW=w+pad*2,MH=h+pad*2
 // the mask: red = land, green = uncharted; beyond the map counts as uncharted sea
 const m=document.createElement('canvas');m.width=MW;m.height=MH
 const mg=m.getContext('2d'),md=mg.createImageData(MW,MH)
 for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){
 const tx=x-pad+x0,ty=y-pad+y0,inside=tx>=0&&ty>=0&&tx<W&&ty<H,g=inside?k[tx+ty*W]:'?',o=(y*MW+x)*4
 md.data[o]=g=='#'?255:0;md.data[o+1]=g=='?'?255:0;md.data[o+3]=255
 }
 mg.putImageData(md,0,0)
 // blow the mask up with smoothing, then blur it; returns the texels of the window
 const field=blur=>{
 const c=document.createElement('canvas');c.width=MW*S;c.height=MH*S
 const g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high'
 g.fillStyle='#00ff00';g.fillRect(0,0,c.width,c.height)
 if('filter' in g)g.filter='blur('+blur+'px)'
 g.drawImage(m,0,0,c.width,c.height)
 return g.getImageData(pad*S,pad*S,w*S,h*S).data
 }
 const coast=field(S*.42),depth=field(S*2.4),fog=field(S*1.1)
 if(shoreline?.length!==W*S*H*S||!built)shoreline=new Uint8Array(W*S*H*S)
 for(let y=0;y<h*S;y++)for(let x=0;x<w*S;x++)shoreline[(y+y0*S)*W*S+x+x0*S]=coast[(y*w*S+x)*4]
 const out=built?.width==W*S&&built.height==H*S?built:document.createElement('canvas')
 const og=out.getContext('2d')
 if(out!==built){out.width=W*S;out.height=H*S;og.fillStyle=FOG_CSS;og.fillRect(0,0,W*S,H*S)}
 const od=og.createImageData(w*S,h*S),p=od.data
 const tile=(x,y)=>x>=0&&y>=0&&x<W&&y<H?k[x+y*W]:'?'
 // channels one tile wide, land on two opposite sides and water on the other two: open water,
 // whatever the blur says (a mere notch in the coast grows over instead)
 const pinched=new Uint8Array(W*H)
 for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(k[x+y*W]=='~'&&(tile(x-1,y)=='#'&&tile(x+1,y)=='#'&&tile(x,y-1)!='#'&&tile(x,y+1)!='#'||tile(x,y-1)=='#'&&tile(x,y+1)=='#'&&tile(x-1,y)!='#'&&tile(x+1,y)!='#'))pinched[x+y*W]=1
 // uncharted tiles with meadow under the fog (hazy); behind the others there is nothing to show
 const under=(x,y)=>{for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++)if(tile(x+a,y+b)=='#')return true;return false}
 for(let y=0;y<h*S;y++)for(let x=0;x<w*S;x++){
 const o=(y*w*S+x)*4,tx=Math.floor(x/S)+x0,ty=Math.floor(y/S)+y0,own=k[tx+ty*W],n=depth[o]/255,u=fog[o+1]/255,r=hash(x+x0*S,y+y0*S)
 let f=coast[o]/255
 if(pinched[tx+ty*W])f=Math.min(f,SHORE*.6)
 let col=DRY,a=0
 if(own=='#'||f>=GRASS||own=='?'&&f>.004&&under(tx,ty)){
 // land, or the grass grown out over a coastal sea tile: the grass tiles show through
 a=0
 }else if(f>=SHORE){
 // beach: dry under the grass edge, wet at the waterline, feathered into the grass
 col=mix(WET,DRY,smooth(SHORE,SHORE+.06,f));a=1-smooth(GRASS-.025,GRASS,f)
 const grit=(r-.5)*14;col=[col[0]+grit,col[1]+grit,col[2]+grit*.8]
 }else{
 // water: depth from how near land is, brightening into the shore, a soft line of surf
 col=n<.12?mix(DEEP,OPEN,smooth(0,.12,n)):mix(OPEN,SHALLOW,smooth(.12,.34,n))
 col=mix(col,SHOREWATER,smooth(SHORE*.2,SHORE,f)*.85)
 col=mix(col,SURF,Math.exp(-(((f-(SHORE-.012))/.016)**2))*.8)
 a=1
 }
 // fog over everything not yet charted
 const fa=smooth(.42,.9,u)
 if(fa>0){col=mix(col,FOG,fa);a=Math.max(a,fa)}
 p[o]=col[0];p[o+1]=col[1];p[o+2]=col[2];p[o+3]=Math.round(a*255)
 }
 og.putImageData(od,x0*S,y0*S)
 return built=out
}

// lay the texture onto the board, in the units of context c: k is the length of a tile there (the
// board's U times the zoom), (ex, ey) where the north corner of the turned map falls, q the quarter
// turns of the camera. Texel (px, py) sits at tile (px/S − ½, py/S − ½).
export function lay(c,s,W,H,q,k,ex,ey){
 const img=texture(s,W,H);k/=S
 c.save();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high'
 c.transform(k,k/2,-k,k/2,ex,ey)
 for(let n=0;n<q;n++)c.transform(0,1,-1,0,W*S,0) // a quarter turn: (x, y) to (W − y, x)
 c.drawImage(img,0,0);c.restore()
}
// The same for a whole view: v (x, y the centre tile, turned), z the zoom, u the tile unit, w and h
// the canvas size in CSS pixels. Skewing and resampling the whole texture every frame is slow
// without a GPU, so it is projected once per zoom into a canvas a margin larger than the screen,
// and panning only slides that canvas. While the zoom is changing it is laid directly.
let view=null,lastZ=0
export function draw(c,s,W,H,v,z,u,w,h,q=0){
 const T=texture(s,W,H),d=c.getTransform().a
 const ex=w/2-z*u*(v.x-v.y),ey=h/2-z*u/2*(1+v.x+v.y),mw=Math.ceil(w*.3),mh=Math.ceil(h*.3)
 if(z!==lastZ){lastZ=z;return lay(c,s,W,H,q,z*u,ex,ey)}
 if(!view||view.T!==T||view.n!==version||view.q!==q||view.z!==z||view.w!==w||view.h!==h||view.d!==d||Math.abs(ex-view.ex)>mw-2||Math.abs(ey-view.ey)>mh-2){
 const cv=view?.cv||document.createElement('canvas'),W2=Math.round((w+2*mw)*d),H2=Math.round((h+2*mh)*d)
 if(cv.width!=W2||cv.height!=H2){cv.width=W2;cv.height=H2}
 const g=cv.getContext('2d')
 g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,W2,H2)
 g.setTransform(d,0,0,d,0,0);lay(g,s,W,H,q,z*u,ex+mw,ey+mh)
 view={T,n:version,q,z,w,h,d,ex,ey,cv}
 }
 // slide by whole device pixels so the copy is not resampled
 const dx=Math.round((ex-view.ex-mw)*d)/d,dy=Math.round((ey-view.ey-mh)*d)/d
 c.drawImage(view.cv,dx,dy,w+2*mw,h+2*mh)
}

// how far the middle of the beach lies from the centre of land tile (x, y) in direction (ux, uy),
// in tiles, or null when there is no sand that way (props stand there)
export function beach(W,H,x,y,ux,uy){
 if(!shoreline)return null
 for(let d=.4;d<1.8;d+=.04){
 const px=Math.floor((x+.5+ux*d)*S),py=Math.floor((y+.5+uy*d)*S)
 if(px<0||py<0||px>=W*S||py>=H*S)return null
 const f=shoreline[py*W*S+px]/255
 if(f<SHORE)return null
 if(f<(SHORE+GRASS)/2+.015)return d
 }
 return null
}

// a charted sea tile with land on any of its eight sides: island.mjs draws grass under it, which
// the texture shows where the coast has grown out over it
export function coastal(s,i,W,H){
 if(s.t[i]!='~')return false
 const x=i%W,y=Math.floor(i/W)
 for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const X=x+dx,Y=y+dy;if(X>=0&&Y>=0&&X<W&&Y<H&&!'~?'.includes(s.t[X+Y*W]))return true}
 return false
}
// an uncharted tile beside charted land: the meadow runs on under the fog there, so half a charted
// island fades out instead of ending in a stair
export function hazy(s,i,W,H){
 if(s.t[i]!='?')return false
 const x=i%W,y=Math.floor(i/W)
 for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const X=x+dx,Y=y+dy;if(X>=0&&Y>=0&&X<W&&Y<H&&!'~?'.includes(s.t[X+Y*W]))return true}
 return false
}
// how much a tile is open water, 0 at the beach (for waves and glints, which skip the surf)
export function openness(s,i,W,H){
 const x=i%W,y=Math.floor(i/W)
 for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const j=x+dx+(y+dy)*W;if(x+dx>=0&&x+dx<W&&y+dy>=0&&y+dy<H&&!'~?'.includes(s.t[j]))return 0}
 return 1
}
