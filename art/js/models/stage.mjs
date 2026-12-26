// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0 · Copyright 2026 Mechanacor3 (https://github.com/saltpine-isles)
// A house in three dimensions, on the graphics card: the workshop's bench, and the painted game's pictures
// of the houses people made. Solid takes the same calls as Model (pixel.mjs) and keeps the shapes instead of
// painting them, so a design is written once. Stage shows a Solid from any side with the board's own camera.
import {Model,TW,PX,table,ink,lay,suits_,paints} from './pixel.mjs'
import {skins,skinOf} from './designs.mjs'
import {asset} from '../../../js/host/link.mjs'

const SIZE=1024,PIXELS=TW/Math.SQRT2 // the atlas; pixels a tile's length measures across the view
const mid=Object.fromEntries(Object.entries(paints).map(([k,p])=>[k,[1,3,5].map(i=>parseInt(p[3].slice(i,i+2),16)/255)]))
export class Solid extends Model{
 // on a plot of w × h tiles. smoke: where the first chimney on it ends
 constructor(w=2,h=2){super(w,h,0,1);this.smoke=null;this.fine=0;this.cloth=false; // fine: for people, whose parts are smaller than a pixel: how much thinner bars are than they say
  this.tag=0;this.dyed=null;this.verts=[];this.tris=[];this.atlas=new Uint8Array(SIZE*SIZE*4);this.pen=[0,0,0]}
 // room in the atlas for w × h pixels and a rim
 room(w,h){let [x,y,row]=this.pen;if(x+w+2>SIZE){x=0;y+=row;row=0}if(y+h+2>SIZE)throw Error('Too much on this house to show');this.pen=[x+w+2,y,Math.max(row,h+2)];return [x+1,y+1]}
 dot(){}
 chimney(x,y,z0,z1,...o){this.smoke??={x,y,z:z1+3};return super.chimney(x,y,z0,z1,...o)}
 push(P,uv,n,s,layer,tint,o={}){
  for(let k=1;k<P.length-1;k++){
   const ids=[0,k,k+1],T={p:ids.map(i=>P[i]),tag:this.tag,surf:o.surf||null};if(o.surf)T.ab=ids.map(i=>o.ab[i]);this.tris.push(T)
   for(const i of ids)this.verts.push(P[i][0],P[i][1],P[i][2]/PX,...n,...uv[i],...s[i],layer,...(tint||[0,0,0]),tint?1:0,this.tag)
  }
 }
 // which painted square goes on: its number, and the dye over it
 cover(mat,l,o={}){
  let name=o.skin,dye=o.tint?mid[mat]:null;if(this.cloth&&mid[mat]&&name===undefined){name='mat-cloth';dye=mid[mat]} // clothes are cloth, whatever the paint is called after
  if(name===undefined){const from=this.dyed&&mat==this.dyed[0]?this.dyed[1]:mat;name=skinOf(from,l);if(from!=mat||name=='mat-cloth')dye=mid[mat]}
  const k=skins.indexOf(name);return [o.blue?k+100:k,dye]
 }
 face(pts,mat,o={}){
  let P=pts.map(p=>this.at(p));const A=P[0];let n=[0,0,0]
  for(let k=1;k<P.length-1&&Math.hypot(...n)<1e-7;k++){const u=P[k].map((v,j)=>(v-A[j])/(j==2?PX:1)),q=P[k+1].map((v,j)=>(v-A[j])/(j==2?PX:1));n=[u[2]*q[1]-u[1]*q[2],u[0]*q[2]-u[2]*q[0],u[1]*q[0]-u[0]*q[1]]}
  const len=Math.hypot(...n);if(len<1e-9)return this
  n=n.map(v=>v/len);const upright=Math.abs(n[2])<.12,level=Math.abs(n[2])>.98,alongX=upright?Math.abs(n[1])>Math.abs(n[0]):Math.abs(n[1])>=Math.abs(n[0])
  if(o.lift>0&&!o.two)P=P.map(p=>[p[0]+n[0]*o.lift*.12,p[1]+n[1]*o.lift*.12,p[2]+n[2]*o.lift*.12*PX])
  const al=p=>alongX?p[0]:p[1],up=p=>level?(alongX?p[1]:p[0])*32:p[2],lo=Math.min(...P.map(al)),hi=Math.max(...P.map(al)),b0=Math.min(...P.map(up)),b1=Math.max(...P.map(up))
  const from=level?Math.floor(b0):b0,w=Math.max(1,Math.ceil((hi-lo)*32-.01)),h=Math.max(1,Math.ceil(b1-from-.01)),[X,Y]=this.room(w,h)
  const name=o.lay||suits_[mat]||'flat',paint=o.tex||lay[name],base=o.light??2,F={top:b1-b0,len:Math.round((hi-lo)*32),dark:false,base}
  for(let b=-1;b<=h;b++)for(let a=-1;a<=w;a++){
   const i=Math.max(0,Math.min(w-1,a)),j=Math.max(0,Math.min(h-1,b)),t=o.lay===null?0:paint(i,j+(level?from:0),F),k=((Y+b)*SIZE+X+a)*4
   if(t===null)continue
   // 255: this very colour; 128: the material, for which a painted square may stand in
   const c=table[typeof t=='number'?ink(mat,base+t):ink(...t)];this.atlas[k]=c[0];this.atlas[k+1]=c[1];this.atlas[k+2]=c[2];this.atlas[k+3]=typeof t=='number'?128:255
  }
  const [layer,dye]=this.cover(mat,name,o),steep=level?1:1/Math.max(.2,Math.sqrt(1-n[2]*n[2]))
  const ab=P.map(p=>[(al(p)-lo)*32,up(p)-from]),uv=ab.map(q=>[X+q[0],Y+q[1]]),s=P.map(p=>[al(p),level?up(p)/32:p[2]/PX*steep])
  this.push(P,uv,n,s,o.bright?-2:layer,dye,{surf:o.surf,ab:ab.map(q=>[q[0],q[1]+(level?from:0)])});return this
 }
 plain(mat,l){const key=mat+l;this.seen??={};if(!this.seen[key]){const [X,Y]=this.room(1,1),c=table[ink(mat,l)];for(let b=-1;b<2;b++)for(let a=-1;a<2;a++)this.atlas.set([...c,128],((Y+b)*SIZE+X+a)*4);this.seen[key]=[X+.5,Y+.5]}return this.seen[key]}
 bar(p,q,mat,light=2,w=1){
  const a=this.at(p),b=this.at(q),A=[a[0],a[1],a[2]/PX],B=[b[0],b[1],b[2]/PX],d=B.map((v,k)=>v-A[k]),L=Math.hypot(...d);if(L<1e-6)return this
  const D=d.map(v=>v/L),side=Math.abs(D[2])>.9?[1,0,0]:[-D[1],D[0],0],sl=Math.hypot(...side),S=side.map(v=>v/sl),U=[D[1]*S[2]-D[2]*S[1],D[2]*S[0]-D[0]*S[2],D[0]*S[1]-D[1]*S[0]],r=(this.fine?w*this.fine:Math.max(w,1.2))/2/PIXELS
  const at=(E,s,u)=>[0,1,2].map(k=>(E[k]+(S[k]*s+U[k]*u)*r)*(k==2?PX:1)),uv=this.plain(mat,light),[layer,dye]=this.cover(mat,'flat')
  const quad=(P,n)=>this.push(P,P.map(()=>uv),n,P.map((_,k)=>[k==1||k==2?r*2:0,k>1?L:0]),layer,dye)
  quad([at(A,1,-1),at(A,1,1),at(B,1,1),at(B,1,-1)],S);quad([at(A,-1,-1),at(A,-1,1),at(B,-1,1),at(B,-1,-1)],S.map(v=>-v))
  quad([at(A,-1,1),at(A,1,1),at(B,1,1),at(B,-1,1)],U);quad([at(A,-1,-1),at(A,1,-1),at(B,1,-1),at(B,-1,-1)],U.map(v=>-v))
  quad([at(A,-1,-1),at(A,1,-1),at(A,1,1),at(A,-1,1)],D.map(v=>-v));quad([at(B,-1,-1),at(B,1,-1),at(B,1,1),at(B,-1,1)],D);return this
 }
 ball(x,y,z,r,mat,o={}){
  const c=this.at([x,y,z]),R=r*PX/PIXELS,q=(o.squash||1)*R,[N,M]=this.fine?r<.009?[6,3]:r<.02?[6,4]:r<.03?[8,5]:[10,6]:r<.05?[6,3]:r<.12?[8,4]:[10,6],uv=this.plain(mat,2),[layer,dye]=this.cover(mat,'flat'),bump=(j,k)=>1+(o.rough||0)*.28*(((j*7+k%N*13+(o.seed||0)*5)%11)/11-.5)
  const pt=(j,k)=>{const a=j*Math.PI/M,b=k*2*Math.PI/N,g=j&&j<M?bump(j,k):1;return [Math.sin(a)*Math.cos(b)*g,Math.sin(a)*Math.sin(b)*g,Math.cos(a)*g]}
  for(let j=0;j<M;j++)for(let k=0;k<N;k++){
   const all=[pt(j,k),pt(j+1,k),pt(j+1,k+1),pt(j,k+1)],keep=j==0?[0,1,2]:j==M-1?[0,2,3]:[0,1,2,3],Q=keep.map(i=>all[i]),n=Q.reduce((t,v)=>t.map((x,i)=>x+v[i]),[0,0,0]),l=Math.hypot(...n)
   this.push(Q.map(v=>[c[0]+v[0]*R,c[1]+v[1]*R,c[2]+v[2]*q*PX]),Q.map(()=>uv),n.map(v=>v/l),keep.map(i=>[[k,j],[k,j+1],[k+1,j+1],[k+1,j]][i]).map(v=>[v[0]*R*.63,v[1]*q*.52]),layer,dye)
  }
  return this
 }
}

const VS=`#version 300 es
layout(location=0) in vec3 p;layout(location=1) in vec3 n;layout(location=2) in vec2 uv;layout(location=3) in vec2 sk;layout(location=4) in float ly;layout(location=5) in vec4 ti;layout(location=6) in float tg;
uniform vec2 turn,tilt,half_,pan,plot,nudge;uniform float solo;out vec3 N,P;out vec2 U,S;flat out float L,G;flat out vec4 T;
vec3 spin(vec3 v){return vec3(v.x*turn.x-v.y*turn.y,v.x*turn.y+v.y*turn.x,v.z);}
void main(){vec3 q=spin(p-vec3(plot*.5,0.));N=spin(n);float s=.70710678;
 float X=(q.x-q.y)*s,D=(q.x+q.y)*s,Y=-D*tilt.y+q.z*tilt.x,Z=D*tilt.x+q.z*tilt.y;
 gl_Position=vec4((X-pan.x)/half_.x+nudge.x,(Y-pan.y)/half_.y+nudge.y,-Z*.2,1.);if(solo>.5&&abs(tg-solo)>.5)gl_Position=vec4(2.,2.,2.,1.);U=uv;S=sk;L=ly;T=ti;G=tg;P=p;}`
const FS=`#version 300 es
precision highp float;precision highp sampler2DArray;in vec3 N,P;in vec2 U,S;flat in float L,G;flat in vec4 T;
uniform sampler2D atlas;uniform sampler2DArray skin;uniform vec2 tilt,plot;uniform float have[32],mean[32];uniform float painted,blue,line;out vec4 o;
float rnd(vec2 v){return fract(sin(dot(v,vec2(127.1,311.7)))*43758.5453);}
float wave(vec2 v){vec2 i=floor(v),f=fract(v);f=f*f*(3.-2.*f);return mix(mix(rnd(i),rnd(i+vec2(1.,0.)),f.x),mix(rnd(i+vec2(0.,1.)),rnd(i+vec2(1.,1.)),f.x),f.y);}
void main(){
 vec4 c=texelFetch(atlas,ivec2(U),0);if(c.a<.2)discard;
 if(line>.5){o=vec4(1.,.84,.36,1.);return;}
 float A=1.; // the yard's floor ends in tufts: the meadow it lies on comes through along all four edges
 if(painted>.5&&G<.5&&P.z<.004){float e=min(min(P.x,P.y),min(plot.x-P.x,plot.y-P.y)),w=.015+.1*wave(P.xy*5.)*wave(P.xy*13.+7.)+.055*wave(P.xy*34.);A=smoothstep(w-.012,w+.016,e);if(A<.02)discard;}
 vec3 n=normalize(N);float s=.70710678;vec3 toward=vec3(tilt.x*s,tilt.x*s,tilt.y);if(dot(n,toward)<0.)n=-n;
 float f=dot(n,normalize(vec3(-.3,.42,.86)));vec3 col=c.rgb;bool bare=L>50.;int k=int((bare?L-100.:L)+.5);
 if(c.a<.7){
  if(bare&&blue>.5){float g=dot(c.rgb,vec3(.3,.59,.11));col=mix(vec3(.33,.62,.84),vec3(.72,.89,.98),smoothstep(.25,.8,g));}
  else if(painted>.5&&(bare?L>99.5:L>-.5)&&have[k]>.5){vec3 t=texture(skin,vec3(S.x,-S.y,float(k))).rgb;col=T.a>.5?T.rgb*clamp(dot(t,vec3(.3,.59,.11))/mean[k],.35,1.6):t;}
 }
 float l=smoothstep(-.35,1.,f);
 if(painted>.5){ // the painted board's light: warm from the upper left, blue in the shade, deep colours
  col=pow(col,vec3(1.18));float g=dot(col,vec3(.3,.59,.11));col=mix(vec3(g),col,1.06)*mix(vec3(.52,.53,.64),vec3(1.28,1.22,1.12),l);
 }else col*=mix(.7,1.12,l);
 o=vec4(col*A,A);}`
const GVS=`#version 300 es
uniform vec2 turn,tilt,half_,pan,plot;out vec2 W;void main(){vec2 c=vec2(gl_VertexID&1,gl_VertexID>>1)*plot;W=c;vec2 q=c-plot*.5;q=vec2(q.x*turn.x-q.y*turn.y,q.x*turn.y+q.y*turn.x);float s=.70710678,X=(q.x-q.y)*s,D=(q.x+q.y)*s;
 gl_Position=vec4((X-pan.x)/half_.x,(-D*tilt.y-pan.y)/half_.y,-(D*tilt.x-.004)*.2,1.);}`
const GFS=`#version 300 es
precision highp float;in vec2 W;uniform vec2 plot;out vec4 o;void main(){vec2 g=abs(fract(W*4.+.5)-.5)/fwidth(W*4.);float l=1.-min(min(g.x,g.y),1.),e=min(min(W.x,W.y),min(plot.x-W.x,plot.y-W.y))/fwidth(W.x+W.y);float a=max(.13+l*.16,e<1.6?.8:0.);o=vec4(vec3(.55,.8,.95)*a,a);}`
export const FLOATS=16
const shader=(g,t,src)=>{const s=g.createShader(t);g.shaderSource(s,src);g.compileShader(s);if(!g.getShaderParameter(s,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(s));return s}
const program=(g,a,b)=>{const p=g.createProgram();g.attachShader(p,shader(g,g.VERTEX_SHADER,a));g.attachShader(p,shader(g,g.FRAGMENT_SHADER,b));g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))throw Error(g.getProgramInfoLog(p));const u={};for(let k=0;k<g.getProgramParameter(p,g.ACTIVE_UNIFORMS);k++){const n=g.getActiveUniform(p,k).name;u[n.replace('[0]','')]=g.getUniformLocation(p,n)}return {p,u}}
export const TILT=Math.PI/6 // how far the board's camera looks down
export class Stage{
 constructor(canvas,o={}){
  const g=canvas.getContext('webgl2',{antialias:true,alpha:true,premultipliedAlpha:true,preserveDrawingBuffer:true,stencil:true,...o});if(!g)throw Error('This browser has no WebGL 2')
  this.g=g;this.canvas=canvas;this.main=program(g,VS,FS);this.grid=program(g,GVS,GFS);this.view={yaw:0,tilt:TILT,zoom:4,x:0,y:.35};this.count=0;this.plot=[2,2];this.have=new Float32Array(32);this.mean=new Float32Array(32).fill(.5)
  this.vao=g.createVertexArray();this.buf=g.createBuffer();g.bindVertexArray(this.vao);g.bindBuffer(g.ARRAY_BUFFER,this.buf)
  let at=0;[3,3,2,2,1,4,1].forEach((n,k)=>{g.enableVertexAttribArray(k);g.vertexAttribPointer(k,n,g.FLOAT,false,FLOATS*4,at*4);at+=n})
  this.bare=g.createVertexArray()
  this.atlas=g.createTexture();g.bindTexture(g.TEXTURE_2D,this.atlas);for(const k of [g.TEXTURE_MIN_FILTER,g.TEXTURE_MAG_FILTER])g.texParameteri(g.TEXTURE_2D,k,g.NEAREST)
  this.skin=g.createTexture();g.bindTexture(g.TEXTURE_2D_ARRAY,this.skin);g.texStorage3D(g.TEXTURE_2D_ARRAY,10,g.RGBA8,512,512,skins.length)
  g.texParameteri(g.TEXTURE_2D_ARRAY,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);const an=g.getExtension('EXT_texture_filter_anisotropic');if(an)g.texParameterf(g.TEXTURE_2D_ARRAY,an.TEXTURE_MAX_ANISOTROPY_EXT,8)
 }
 link(a,b){return program(this.g,a,b)}
 // painted squares, name → image
 dress(images){
  const g=this.g;let n=0;g.bindTexture(g.TEXTURE_2D_ARRAY,this.skin)
  for(const [name,img] of images){
   const k=skins.indexOf(name);if(k<0)continue
   const c=document.createElement('canvas');c.width=c.height=512;const q=c.getContext('2d',{willReadFrequently:true});q.imageSmoothingQuality='high';q.drawImage(img,0,0,512,512)
   const d=q.getImageData(0,0,512,512).data;let t=0;for(let i=0;i<d.length;i+=64)t+=d[i]*.3+d[i+1]*.59+d[i+2]*.11
   g.texSubImage3D(g.TEXTURE_2D_ARRAY,0,0,0,k,512,512,1,g.RGBA,g.UNSIGNED_BYTE,c);this.have[k]=1;this.mean[k]=Math.max(.05,t/(d.length/64)/255);n++
  }
  if(n)g.generateMipmap(g.TEXTURE_2D_ARRAY);return n
 }
 set(solid){
  const g=this.g,rows=Math.min(SIZE,solid.pen[1]+solid.pen[2]);this.solid=solid;this.plot=[solid.w0,solid.h0];this.count=solid.verts.length/FLOATS
  g.bindBuffer(g.ARRAY_BUFFER,this.buf);g.bufferData(g.ARRAY_BUFFER,new Float32Array(solid.verts),g.DYNAMIC_DRAW)
  g.bindTexture(g.TEXTURE_2D,this.atlas);g.texImage2D(g.TEXTURE_2D,0,g.RGBA8,SIZE,rows,0,g.RGBA,g.UNSIGNED_BYTE,solid.atlas,0)
 }
 // zoom: device pixels for each pixel of the game's picture
 draw({painted=false,blue=false,sel=0,grid=false}={}){
  const g=this.g,{width:w,height:h}=this.canvas,v=this.view,half=[w/2/v.zoom/PIXELS,h/2/v.zoom/PIXELS]
  g.viewport(0,0,w,h);g.clearColor(0,0,0,0);g.enable(g.DEPTH_TEST);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);g.disable(g.BLEND)
  const both=q=>{g.useProgram(q.p);g.uniform2f(q.u.turn,Math.cos(v.yaw),Math.sin(v.yaw));g.uniform2f(q.u.tilt,Math.cos(v.tilt),Math.sin(v.tilt));g.uniform2f(q.u.half_,...half);g.uniform2f(q.u.pan,v.x,v.y);g.uniform2f(q.u.plot,...this.plot)}
  both(this.main);const u=this.main.u;g.uniform1i(u.atlas,0);g.uniform1i(u.skin,1);g.activeTexture(g.TEXTURE1);g.bindTexture(g.TEXTURE_2D_ARRAY,this.skin);g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,this.atlas)
  g.uniform1fv(u.have,this.have);g.uniform1fv(u.mean,this.mean);g.uniform1f(u.painted,+painted);g.uniform1f(u.blue,+blue);g.uniform1f(u.line,0);g.uniform1f(u.solo,0);g.uniform2f(u.nudge,0,0)
  g.bindVertexArray(this.vao);g.drawArrays(g.TRIANGLES,0,this.count)
  if(sel){ // the picked thing keeps its colours and gets a line round it: its shape is stencilled, then drawn again a little to every side
   const put=()=>g.drawArrays(g.TRIANGLES,0,this.count),r=Math.max(1.5,Math.min(3,w/500));g.clear(g.STENCIL_BUFFER_BIT);g.uniform1f(u.solo,sel);g.disable(g.DEPTH_TEST);g.enable(g.STENCIL_TEST);g.colorMask(false,false,false,false);g.stencilFunc(g.ALWAYS,1,255);g.stencilOp(g.KEEP,g.KEEP,g.REPLACE);put()
   g.colorMask(true,true,true,true);g.stencilFunc(g.NOTEQUAL,1,255);g.stencilOp(g.KEEP,g.KEEP,g.KEEP);g.uniform1f(u.line,1);for(let k=0;k<8;k++){g.uniform2f(u.nudge,Math.cos(k*Math.PI/4)*r*2/w,Math.sin(k*Math.PI/4)*r*2/h);put()}
   g.disable(g.STENCIL_TEST);g.enable(g.DEPTH_TEST);g.uniform1f(u.line,0);g.uniform1f(u.solo,0);g.uniform2f(u.nudge,0,0)
  }
  if(grid){both(this.grid);g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);g.depthMask(false);g.bindVertexArray(this.bare);g.drawArrays(g.TRIANGLE_STRIP,0,4);g.depthMask(true)}
 }
 // the line of sight through a point of the canvas (device pixels): {o, d}, in tiles, z too
 ray(px,py){
  const {width:w,height:h}=this.canvas,v=this.view,X=(px-w/2)/v.zoom/PIXELS+v.x,Y=(h/2-py)/v.zoom/PIXELS+v.y,s=Math.SQRT1_2,ct=Math.cos(v.tilt),st=Math.sin(v.tilt)
  const back=p=>[p[0]*Math.cos(v.yaw)+p[1]*Math.sin(v.yaw),-p[0]*Math.sin(v.yaw)+p[1]*Math.cos(v.yaw),p[2]]
  const o=back([X*s-Y*st*s,-X*s-Y*st*s,Y*ct]),d=back([ct*s,ct*s,st]);return {o:[o[0]+this.plot[0]/2,o[1]+this.plot[1]/2,o[2]],d}
 }
 // the nearest thing or face under a point: {tag, surf, a, b (its pixel), p}. want(triangle) can leave some out
 pick(px,py,want=()=>true){
  const {o,d}=this.ray(px,py);let best=null
  for(const T of this.solid?.tris||[]){
   if(!want(T))continue
   const [A,B,C]=T.p.map(p=>[p[0],p[1],p[2]/PX]),e=B.map((v,k)=>v-A[k]),f=C.map((v,k)=>v-A[k]),h=[d[1]*f[2]-d[2]*f[1],d[2]*f[0]-d[0]*f[2],d[0]*f[1]-d[1]*f[0]],det=e[0]*h[0]+e[1]*h[1]+e[2]*h[2];if(Math.abs(det)<1e-9)continue
   const s=o.map((v,k)=>v-A[k]),u=(s[0]*h[0]+s[1]*h[1]+s[2]*h[2])/det;if(u<-1e-6||u>1.000001)continue
   const q=[s[1]*e[2]-s[2]*e[1],s[2]*e[0]-s[0]*e[2],s[0]*e[1]-s[1]*e[0]],v=(d[0]*q[0]+d[1]*q[1]+d[2]*q[2])/det;if(v<-1e-6||u+v>1.000001)continue
   const t=(f[0]*q[0]+f[1]*q[1]+f[2]*q[2])/det;if(best&&t<=best.t)continue
   best={t,tag:T.tag,surf:T.surf,p:o.map((x,k)=>x+d[k]*t)};if(T.ab){const [i,j,l]=T.ab;best.a=Math.floor(i[0]+(j[0]-i[0])*u+(l[0]-i[0])*v);best.b=Math.floor(i[1]+(j[1]-i[1])*u+(l[1]-i[1])*v)}
  }
  return best
 }
 // where the line of sight meets the ground, or the level z above it
 floor(px,py,z=0){const {o,d}=this.ray(px,py),t=(z-o[2])/d[2];return [o[0]+d[0]*t,o[1]+d[1]*t]}
}
// A picture for the board of anything that can be built, side k, drawn at `fine` times the pixel size.
// of: {plot: [w, h], make(solid), smoke: {x, y, z} or null; without it, the first chimney's}; p: its cell (pixelset.mjs)
export const loadSkins=()=>Promise.all(skins.map(n=>new Promise(r=>{const img=new Image();img.onload=()=>r([n,img]);img.onerror=()=>r(null);img.src=asset('art/workshop/'+n+'.webp')}))).then(l=>l.filter(Boolean))
// the part of the canvas with something on it: about half of a picture's cell
export function cut(stage){
 const {width:W,height:H}=stage.canvas,g=stage.g,d=new Uint8Array(W*H*4),c=document.createElement('canvas');g.readPixels(0,0,W,H,g.RGBA,g.UNSIGNED_BYTE,d);let x0=W,x1=-1,y0=H,y1=-1,top=0
 for(let y=0;y<H;y++)for(let x=0,i=(H-1-y)*W*4+3;x<W;x++,i+=4)if(d[i]>8){if(x<x0)x0=x;if(x>x1)x1=x;if(y0==H){y0=y;top=x}y1=y}
 if(x1<0)throw Error('An empty picture')
 const w=c.width=x1-x0+1,h=c.height=y1-y0+1;c.getContext('2d').drawImage(stage.canvas,x0,y0,w,h,0,0,w,h);return {c,x0,y0,top}
}
export function painted(stage,of,k,p,fine=4){
 if(stage.of!==of.make){const m=new Solid(...of.plot);of.make(m);stage.set(m);stage.of=of.make}
 const W=stage.canvas.width=p.w*fine,H=stage.canvas.height=p.h*fine
 Object.assign(stage.view,{yaw:k*Math.PI/2,tilt:TILT,zoom:fine,x:0,y:(p.ay-p.h/2)/PIXELS});stage.draw({painted:true})
 const {c,x0,y0,top}=cut(stage),w=c.width,h=c.height
 const s=of.smoke===undefined?stage.solid.smoke:of.smoke;let smoke=null
 if(s){let x=s.x-of.plot[0]/2,y=s.y-of.plot[1]/2;for(let j=0;j<k;j++)[x,y]=[-y,x];smoke=[((p.ax+(x-y)*32)*fine-x0)/w,((p.ay+(x+y)*16-s.z)*fine-y0)/h]}
 return {px:true,hand:true,smoke,img:c,w,h,ax:p.ax*fine-x0,ay:p.ay*fine-y0,k:80/TW/fine,top:(top-x0)/w,high:0}
}
