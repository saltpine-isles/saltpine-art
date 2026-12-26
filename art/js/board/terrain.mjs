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
// Only what is in sight is painted, and painted again only around a change of the charted coastline.

const S=12 // texels per tile edge
const GRASS=.17,SHORE=.06 // blurred land levels: grass edge and waterline, both out over the sea tiles
// colours: deep sea → open sea → shallows → shore water; surf; wet and dry sand; fog
const DEEP=[22,79,101],OPEN=[30,112,132],SHALLOW=[54,160,163],SHOREWATER=[104,201,187]
const SURF=[236,252,246],WET=[196,170,118],DRY=[236,214,158],FOG=[13,36,46]
export const FOG_CSS='#0d242e'

const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]
const smooth=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)}
const hash=(x,y)=>{let h=(x*374761393+y*668265263)|0;h=(h^(h>>>13))*1274126177|0;return ((h^(h>>>16))>>>0)/4294967295}

// The picture is kept in squares of Q tiles, each painted when it first comes into sight and again when
// something charted within REACH of it changes. A square of nothing but open sea, or nothing but fog, is
// one color and needs no picture: on a big map that is most of them.
const Q=20,EDGE=Q*S
const REACH=9 // tiles over which one tile's change can show (three widths of the widest blur)
const KEEP=500 // pictures of squares kept at most; the ones longest out of sight go first
const LAND=1,SEA=0,DARK=2
let mask=null,seen=null,MW=0,MH=0 // the charted coastline as last read
let squares=new Map(),version=0 // version counts changes, so the projected copy below knows when it is stale

// The mask is one point a tile. Blown up with a smooth curve (Mitchell) and blurred with a bell of the
// given width, it is a weighted sum of the tiles around: the weights for each of the S places in a tile.
function bell(width){
 const cubic=x=>{x=Math.abs(x);return x<1?(7*x**3-12*x*x+16/3)/6:x<2?(-7/3*x**3+12*x*x-20*x+32/3)/6:0}
 const r=Math.ceil(width*3+2),rows=[]
 for(let a=0;a<S;a++){
 const at=(a+.5)/S-.5,row=new Float32Array(2*r+1);let sum=0
 for(let k=-r;k<=r;k++){let v=0;for(let u=-2;u<=2;u+=.05)v+=cubic(u)*Math.exp(-(((at-k-u)/width)**2)/2);row[k+r]=v;sum+=v}
 for(let k=0;k<row.length;k++)row[k]/=sum
 rows.push(row)
 }
 return {r,rows}
}
const COAST=bell(.42),DEPTH=bell(2.4),MIST=bell(1.1)
const what=(x,y)=>x>=0&&y>=0&&x<MW&&y<MH?mask[x+y*MW]:DARK // beyond the map counts as uncharted sea
// how much of `kind` lies around each texel of the square whose first tile is (x0, y0), 0 to 1
function field({r,rows},kind,x0,y0){
 const tall=Q+2*r,part=new Float32Array(EDGE*tall),out=new Float32Array(EDGE*EDGE),line=new Float32Array(Q+2*r)
 for(let y=0;y<tall;y++){
 let any=false;for(let x=0;x<line.length;x++){const v=what(x0+x-r,y0+y-r)==kind?1:0;line[x]=v;any||=v>0}
 if(!any)continue
 for(let x=0;x<EDGE;x++){const row=rows[x%S],o=(x/S)|0;let v=0;for(let k=0;k<row.length;k++)v+=row[k]*line[o+k];part[y*EDGE+x]=v}
 }
 for(let y=0;y<EDGE;y++){
 const row=rows[y%S],o=(y/S)|0
 for(let k=0;k<row.length;k++){const f=row[k],from=(o+k)*EDGE,to=y*EDGE;for(let x=0;x<EDGE;x++)out[to+x]+=f*part[from+x]}
 }
 return out
}
// the land level at one point, in texels: what `field` gives there
function level(px,py){
 const {r,rows}=COAST,x=Math.floor(px/S),y=Math.floor(py/S),a=rows[px-x*S],b=rows[py-y*S];let v=0
 for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++)if(what(x+i,y+j)==LAND)v+=a[i+r]*b[j+r]
 return v
}

// reads the terrain of state s (t is the masked terrain string, '?' uncharted) and forgets the squares it changes
function read(s,W,H){
 if(s.t===seen&&MW==W&&MH==H)return
 seen=s.t
 const now=new Uint8Array(W*H);for(let i=0;i<W*H;i++){const g=s.t[i];now[i]=g=='?'?DARK:g=='~'?SEA:LAND}
 if(!mask||MW!=W||MH!=H){mask=now;MW=W;MH=H;squares=new Map();version++;return}
 const stale=new Set(),box=v=>Math.floor(v/Q) // -1 too: the rim is painted a tile beyond the map
 for(let i=0;i<now.length;i++)if(now[i]!=mask[i]){
 const x=i%W,y=(i/W)|0
 for(let b=box(y-REACH);b<=box(y+REACH);b++)for(let a=box(x-REACH);a<=box(x+REACH);a++)stale.add(a+','+b)
 }
 mask=now
 if(stale.size)version++
 for(const k of stale)squares.delete(k)
}
// the square (a, b): a picture, or the one color it is, or null where only meadow would show
function square(a,b){
 const id=a+','+b,had=squares.get(id)
 if(had!==undefined){if(had?.width){squares.delete(id);squares.set(id,had)}return had}
 const made=paint(a*Q,b*Q);squares.set(id,made)
 if(made?.width){let n=0;for(const q of squares.values())if(q?.width)n++;if(n>KEEP)for(const [k,q] of squares)if(q?.width){squares.delete(k);break}}
 return made
}
function paint(x0,y0){
 let kinds=0;for(let y=y0-REACH;y<y0+Q+REACH;y++)for(let x=x0-REACH;x<x0+Q+REACH;x++)kinds|=1<<what(x,y)
 if(kinds==1<<SEA)return `rgb(${DEEP})`
 if(kinds==1<<DARK)return FOG_CSS
 if(kinds==1<<LAND)return null
 const coast=field(COAST,LAND,x0,y0),depth=field(DEPTH,LAND,x0,y0),fog=field(MIST,DARK,x0,y0)
 const out=document.createElement('canvas');out.width=out.height=EDGE
 const og=out.getContext('2d'),od=og.createImageData(EDGE,EDGE),p=od.data
 // channels one tile wide, land on two opposite sides and water on the other two: open water,
 // whatever the blur says (a mere notch in the coast grows over instead)
 const land=(x,y)=>what(x,y)==LAND
 const pinch=(x,y)=>what(x,y)==SEA&&(land(x-1,y)&&land(x+1,y)&&!land(x,y-1)&&!land(x,y+1)||land(x,y-1)&&land(x,y+1)&&!land(x-1,y)&&!land(x+1,y))
 // uncharted tiles with meadow under the fog (hazy); behind the others there is nothing to show
 const by=(x,y)=>{for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++)if(land(x+a,y+b))return true;return false}
 for(let v=0;v<Q;v++)for(let u=0;u<Q;u++){
 const tx=x0+u,ty=y0+v,own=what(tx,ty),pinched=pinch(tx,ty),under=own==DARK&&by(tx,ty)
 for(let y=v*S;y<v*S+S;y++)for(let x=u*S;x<u*S+S;x++){
 const i=y*EDGE+x,o=i*4,n=depth[i],r=hash(x+x0*S,y+y0*S)
 let f=coast[i]
 if(pinched)f=Math.min(f,SHORE*.6)
 let col=DRY,a=0
 if(own==LAND||f>=GRASS||under&&f>.004){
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
 const fa=smooth(.42,.9,fog[i])
 if(fa>0){col=mix(col,FOG,fa);a=Math.max(a,fa)}
 p[o]=col[0];p[o+1]=col[1];p[o+2]=col[2];p[o+3]=Math.round(a*255)
 }
 }
 og.putImageData(od,0,0)
 return out
}

// lay the sea onto the board, in the units of context c: k is the length of a tile there (the
// board's U times the zoom), (ex, ey) where the north corner of the turned map falls, q the quarter
// turns of the camera. Texel (px, py) sits at tile (px/S − ½, py/S − ½). The squares in sight are put
// side by side on one sheet first, since each laid down slanted by itself would show its edges.
let sheet=null
const MOST=3072 // texels along an edge of the sheet; farther out, where they are finer than the screen, it is made coarser
export function lay(c,s,W,H,q,k,ex,ey){
 read(s,W,H);k/=S
 c.save();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high'
 c.transform(k,k/2,-k,k/2,ex,ey)
 for(let n=0;n<q;n++)c.transform(0,1,-1,0,W*S,0) // a quarter turn: (x, y) to (W − y, x)
 const m=c.getTransform(),inv=m.inverse(),cw=c.canvas.width,ch=c.canvas.height
 let x0=1/0,y0=1/0,x1=-1/0,y1=-1/0
 for(const [x,y] of [[0,0],[cw,0],[0,ch],[cw,ch]]){const X=inv.a*x+inv.c*y+inv.e,Y=inv.b*x+inv.d*y+inv.f;x0=Math.min(x0,X);x1=Math.max(x1,X);y0=Math.min(y0,Y);y1=Math.max(y1,Y)}
 // one square beyond the map on every side, for the rim below
 const a0=Math.max(-1,Math.floor(x0/EDGE-.05)),b0=Math.max(-1,Math.floor(y0/EDGE-.05)),a1=Math.min(Math.ceil(W/Q)+1,Math.ceil(x1/EDGE+.05)),b1=Math.min(Math.ceil(H/Q)+1,Math.ceil(y1/EDGE+.05))
 if(a1<=a0||b1<=b0)return c.restore()
 // each step halves the texels, as long as they stay finer than what is drawn, or the sheet would grow too large
 const fine=Math.hypot(m.a,m.b);let e=EDGE
 while(e>15&&(fine*EDGE/e<.5||(Math.max(a1-a0,b1-b0))*e>MOST))e/=2
 const w=(a1-a0)*e,h=(b1-b0)*e
 sheet||=document.createElement('canvas')
 if(sheet.width<w||sheet.height<h){sheet.width=Math.max(sheet.width,w);sheet.height=Math.max(sheet.height,h)}
 const g=sheet.getContext('2d');g.clearRect(0,0,w,h);g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high'
 for(let b=b0;b<b1;b++)for(let a=a0;a<a1;a++){
 // a square quite out of sight is not painted for nothing
 let l=1/0,t=1/0,r=-1/0,d=-1/0
 for(const [x,y] of [[a,b],[a+1,b],[a,b+1],[a+1,b+1]]){const X=m.a*x*EDGE+m.c*y*EDGE+m.e,Y=m.b*x*EDGE+m.d*y*EDGE+m.f;l=Math.min(l,X);r=Math.max(r,X);t=Math.min(t,Y);d=Math.max(d,Y)}
 if(r<-2||d<-2||l>cw+2||t>ch+2)continue
 const it=square(a,b);if(!it)continue
 if(it.width)g.drawImage(it,(a-a0)*e,(b-b0)*e,e,e);else{g.fillStyle=it;g.fillRect((a-a0)*e,(b-b0)*e,e,e)}
 }
 // It ends one tile beyond the map, in the fog that lies there anyway: ending on the map's own edge, that edge would be
 // half see-through, and the meadow under the coast would show as a hairline
 const l=Math.max(0,(-1/Q-a0)*e),u=Math.max(0,(-1/Q-b0)*e),sw=Math.min(w,((W+1)/Q-a0)*e)-l,sh=Math.min(h,((H+1)/Q-b0)*e)-u
 if(sw>0&&sh>0)c.drawImage(sheet,l,u,sw,sh,(a0+l/e)*EDGE,(b0+u/e)*EDGE,sw*EDGE/e,sh*EDGE/e);c.restore()
}
// The same for a whole view: v (x, y the centre tile, turned), z the zoom, u the tile unit, w and h
// the canvas size in CSS pixels. Skewing and resampling the whole texture every frame is slow
// without a GPU, so it is projected once per zoom into a canvas a margin larger than the screen,
// and panning only slides that canvas. While the zoom is changing it is laid directly.
let view=null,lastZ=0
export function draw(c,s,W,H,v,z,u,w,h,q=0){
 read(s,W,H)
 const d=c.getTransform().a
 const ex=w/2-z*u*(v.x-v.y),ey=h/2-z*u/2*(1+v.x+v.y),mw=Math.ceil(w*.3),mh=Math.ceil(h*.3)
 if(z!==lastZ){lastZ=z;return lay(c,s,W,H,q,z*u,ex,ey)}
 if(!view||view.n!==version||view.q!==q||view.z!==z||view.w!==w||view.h!==h||view.d!==d||Math.abs(ex-view.ex)>mw-2||Math.abs(ey-view.ey)>mh-2){
 const cv=view?.cv||document.createElement('canvas'),W2=Math.round((w+2*mw)*d),H2=Math.round((h+2*mh)*d)
 if(cv.width!=W2||cv.height!=H2){cv.width=W2;cv.height=H2}
 const g=cv.getContext('2d')
 g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,W2,H2)
 g.setTransform(d,0,0,d,0,0);lay(g,s,W,H,q,z*u,ex+mw,ey+mh)
 view={n:version,q,z,w,h,d,ex,ey,cv}
 }
 // slide by whole device pixels so the copy is not resampled
 const dx=Math.round((ex-view.ex-mw)*d)/d,dy=Math.round((ey-view.ey-mh)*d)/d
 c.drawImage(view.cv,dx,dy,w+2*mw,h+2*mh)
}

// how far the middle of the beach lies from the centre of land tile (x, y) in direction (ux, uy),
// in tiles, or null when there is no sand that way (props stand there)
export function beach(W,H,x,y,ux,uy){
 if(!mask)return null
 for(let d=.4;d<1.8;d+=.04){
 const px=Math.floor((x+.5+ux*d)*S),py=Math.floor((y+.5+uy*d)*S)
 if(px<0||py<0||px>=W*S||py>=H*S)return null
 const f=level(px,py)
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
