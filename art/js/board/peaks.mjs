// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0 · Copyright 2026 Mechanacor3 (https://github.com/saltpine-isles)
// The mountains of the Modelled board: the walk's own hills (town.mjs says how high the land lies, scene3d.mjs
// paints it), seen from the board's side. The board packs rock into blocks (island.mjs, mountains); each block is one
// picture. Neighbors overlap by a hair, so that no line shows where two of them meet.
import {W,H,derive,originOf} from '../../../js/world/rules.mjs'
import {TW,PX} from '../models/pixel.mjs'
import {lie,GRID} from '../../../js/world/town.mjs'
import {LVS,LFS,traits,sendTraits,landSkins} from '../walk/scene3d.mjs'
import {TILT,cut} from '../models/stage.mjs'
const PIXELS=TW/Math.SQRT2,swap=(s,a,b)=>{if(!s.includes(a))throw Error('The land’s painter has changed: '+a);return s.replace(a,b)}
// the same light from every side of the board, no haze, and a foot that fades into the meadow
// close by, a mountain needs more than the walk's haze shows: facets, and a finer grain in the rock
const crisp=swap(swap(LFS,'vec3 n=normalize(N);','vec3 n=normalize(N),fl=normalize(cross(dFdx(P),dFdy(P)));if(fl.z<0.)fl=-fl;n=normalize(mix(n,fl,.2*smoothstep(.1,.4,P.z)));'),'float l=dot(r,vec3(.33));','vec3 r2=tx(5,q.yz*2.3+.4)*g.x+tx(5,q.xz*2.3+.4)*g.y+tx(5,q.xy*2.3+.4)*g.z;float l=dot(r,vec3(.33))+1.1*(dot(r2,vec3(.33))-.45);')
const paint=swap(swap(crisp,'uniform float K[8];','uniform float K[8];uniform vec2 turn;'),'o=vec4(haze(lit(c,dot(n,sun)),P),1.);','vec3 q=vec3(n.x*turn.x-n.y*turn.y,n.x*turn.y+n.y*turn.x,n.z);float A=smoothstep(.015,.13,P.z+(fine-.5)*.09);if(A<.02)discard;c=lit(c,dot(q,sun));c=clamp(mix(c,(c-.45)*1.35+.40,smoothstep(.1,.5,P.z)),0.,1.);o=vec4(c*A,A);')
let world=null,ground=null
// The ground counts as the same while the map's version and its long lists are (sync.mjs, Maps): a new state comes twice a
// second, and going through the whole sea for each took a third of the page's time on a large one
const same=(a,b)=>a&&a.id===b.id&&a.ver===b.ver&&a.t===b.t&&a.isle===b.isle&&typeof a.t=='string'
const landOf=s=>{if(ground&&same(ground.s,s))return ground;const D=derive(s);if(world!==D){const G=lie(s),old=ground;world=D;ground={...G,occ:D.occ,s,I:null,signs:old&&old.s.t===s.t&&old.rock.length==G.rock.length&&old.rock.every((v,i)=>v===G.rock[i])?old.signs:new Map()}}return ground}
// what a block of the real world looks like depends on the rock around it, and on whose island it is
const ROOM=5
export function sign(s,[x,y,w,h]){ // asked for every mountain in every frame, so remembered until some ground changes
 const {rock,signs}=landOf(s),id=x+','+y+','+w+','+h;let k=signs.get(id);if(k!==undefined)return k
 k=7;for(let b=y-ROOM;b<y+h+ROOM;b++)for(let a=x-ROOM;a<x+w+ROOM;a++)k=Math.imul(k,31)+(a<0||b<0||a>=W||b>=H?0:rock[b*W+a]*(s.t[b*W+a]=='*'?3:1))|0
 signs.set(id,k);return k
}
// block: [x, y, w, h] in real tiles; q: the side the board is seen from. A sprite like stage.mjs's painted()
export function peak(stage,s,[x0,y0,w,h],q,fine){
 const g=stage.g,G=landOf(s),{rock,at}=G,R=stage.range??={...stage.link(LVS,paint),vao:g.createVertexArray(),buf:g.createBuffer(),info:g.createTexture(),K:landSkins()}
 // the ground, a little beyond the block where the mountain goes on: under the ones behind it as the board looks
 const E=1,z=new Map(),hi=(i,j)=>{const k=j*4096+i;let v=z.get(k);if(v===undefined)z.set(k,v=i<0||j<0||i>W*GRID||j>H*GRID?0:at(i,j));return v},V=[]
 const point=(i,j)=>{const a=(hi(i-1,j)-hi(i+1,j))*GRID/2,b=(hi(i,j-1)-hi(i,j+1))*GRID/2,l=Math.hypot(a,b,1);V.push(i/GRID,j/GRID,hi(i,j),a/l,b/l,1/l)}
 // away from the viewer: which sides of the block are its far ones
 const far=[[-1,-1],[-1,1],[1,1],[1,-1]][q],i0=x0*GRID-(far[0]<0?E:0),i1=(x0+w)*GRID+(far[0]>0?E:0),j0=y0*GRID-(far[1]<0?E:0),j1=(y0+h)*GRID+(far[1]>0?E:0);let top=0
 for(let j=j0;j<j1;j++)for(let i=i0;i<i1;i++){
  const a=Math.floor(i/GRID),b=Math.floor(j/GRID);if(a<0||b<0||a>=W||b>=H||!rock[b*W+a])continue
  point(i,j);point(i+1,j);point(i+1,j+1);point(i,j);point(i+1,j+1);point(i,j+1);top=Math.max(top,hi(i,j),hi(i+1,j+1))
 }
 if(!V.length)throw Error('No mountain here')
 const up=Math.ceil(top*PX)+6,p={w:(w+h)*32+20,h:up+(w+h)*16+12,ax:(w+h)*16+10,ay:up+(w+h)*8},cw=stage.canvas.width=Math.ceil(p.w*fine),ch=stage.canvas.height=Math.ceil(p.h*fine)
 // the board's camera (stage.mjs, VS) as one matrix
 const c=Math.cos(q*Math.PI/2),n=Math.sin(q*Math.PI/2),r=Math.SQRT1_2,ct=Math.cos(TILT),st=Math.sin(TILT),mx=x0+w/2,my=y0+h/2,hx=cw/2/fine/PIXELS,hy=ch/2/fine/PIXELS,pan=(p.ay-p.h/2)/PIXELS
 const go=(x,y,z)=>{const u=c*x-n*y,v=n*x+c*y,D=(u+v)*r;return [(u-v)*r/hx,(-D*st+z*ct)/hy,-(D*ct+z*st)*.08]},o=go(-mx,-my,0),ex=go(1,0,0),ey=go(0,1,0),ez=go(0,0,1)
 g.viewport(0,0,cw,ch);g.clearColor(0,0,0,0);g.enable(g.DEPTH_TEST);g.depthMask(true);g.disable(g.BLEND);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT)
 g.useProgram(R.p);g.uniformMatrix4fv(R.u.cam,false,[...ex,0,...ey,0,...ez,0,o[0],o[1]-pan/hy,o[2],1]);g.uniform2f(R.u.turn,c,n);if(R.u.eye)g.uniform3f(R.u.eye,mx,my,0);g.uniform1fv(R.u.K,R.K);g.uniform2f(R.u.home,...originOf(s))
 g.activeTexture(g.TEXTURE1);g.bindTexture(g.TEXTURE_2D_ARRAY,stage.skin);g.uniform1i(R.u.skin,1);g.activeTexture(g.TEXTURE3);if(R.of!==G){R.of=G;sendTraits(g,R.info,traits(s,G.occ,rock))}else g.bindTexture(g.TEXTURE_2D,R.info);g.uniform1i(R.u.info,3);g.activeTexture(g.TEXTURE0)
 g.bindVertexArray(R.vao);g.bindBuffer(g.ARRAY_BUFFER,R.buf);g.bufferData(g.ARRAY_BUFFER,new Float32Array(V),g.DYNAMIC_DRAW);g.enableVertexAttribArray(0);g.enableVertexAttribArray(1);g.vertexAttribPointer(0,3,g.FLOAT,false,24,0);g.vertexAttribPointer(1,3,g.FLOAT,false,24,12);g.drawArrays(g.TRIANGLES,0,V.length/6);g.bindVertexArray(null)
 const {c:img,x0:X,y0:Y}=cut(stage);return {px:true,hand:true,img,w:img.width,h:img.height,ax:p.ax*fine-X,ay:p.ay*fine-Y,k:80/TW/fine}
}
