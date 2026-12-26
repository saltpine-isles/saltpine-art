// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0 · Copyright 2026 Mechanacor3 (https://github.com/saltpine-isles)
// The painter of the walk (walk.mjs): the world at eye level, on the graphics card, in the workshop's painted
// materials. It is given what to draw each frame and knows nothing of the game.
//   take(town)            the land, after it changed
//   model(key, make)      a model it can draw: make() builds the Solid (stage.mjs), the first time it is seen
//   put(model, x, y, z, turn, size)   one of it, this frame
//   frame(view)           draws; view: {eye, yaw, pitch, time, dim}
import {Stage,FLOATS} from '../models/stage.mjs'
import {skins} from '../models/designs.mjs'
import {gradeAt,W,H,homeNo,originOf,xy,side} from '../../../js/world/rules.mjs'
import {WATER,GRID,doorways,armsOf} from '../../../js/world/town.mjs'
import {hashed as hash} from '../models/pixel.mjs'

export const FAR=44 // tiles; the haze has swallowed models by then
const SUN=[-.3,.42,.86].map(v=>v/Math.hypot(-.3,.42,.86))
const common=`#version 300 es
precision highp float;precision highp int;precision highp sampler2DArray;precision highp usampler2D;
uniform vec3 eye;uniform float time;
const vec3 sun=vec3(${SUN.map(v=>v.toFixed(5))});
float rnd(vec2 v){v=fract(v*vec2(.1031,.1030));float k=dot(v,v.yx+33.33);v+=k;return fract((v.x+v.y)*v.x*7.13+v.y*3.7);}
float wave(vec2 v){vec2 i=floor(v),f=fract(v);f=f*f*(3.-2.*f);return mix(mix(rnd(i),rnd(i+vec2(1.,0.)),f.x),mix(rnd(i+vec2(0.,1.)),rnd(i+vec2(1.,1.)),f.x),f.y);}
vec3 sky(vec3 d){float h=max(d.z,0.);vec3 c=mix(vec3(.93,.93,.86),vec3(.66,.84,.90),smoothstep(0.,.16,h));c=mix(c,vec3(.31,.60,.80),smoothstep(.1,.75,h));
 float s=max(dot(d,sun),0.);return c+vec3(.30,.20,.08)*pow(s,24.)+vec3(.5,.42,.25)*pow(s,900.);}
vec3 haze(vec3 c,vec3 p){vec3 v=p-eye;float d=length(v);float f=1.-exp(-pow(d*.027,1.7));return mix(c,sky(vec3(v.xy/d,.02)),f);}
vec3 lit(vec3 c,float f){float l=smoothstep(-.35,1.,f);c=pow(c,vec3(1.18));float g=dot(c,vec3(.3,.59,.11));return mix(vec3(g),c,1.08)*mix(vec3(.52,.53,.64),vec3(1.28,1.22,1.12),l);}
`
const MVS=common+`layout(location=0) in vec3 p;layout(location=1) in vec3 n;layout(location=2) in vec2 uv;layout(location=3) in vec2 sk;layout(location=4) in float ly;layout(location=5) in vec4 ti;layout(location=6) in float tg;layout(location=7) in vec4 at;layout(location=8) in vec2 more;
uniform mat4 cam;uniform vec2 plot;uniform float sway;out vec3 N,P,Q;out vec2 U,S;flat out float L;flat out vec4 T;
void main(){vec3 q=vec3(p.xy-plot*.5,p.z)*more.x;float c=cos(at.w),s=sin(at.w);q=vec3(q.x*c-q.y*s,q.x*s+q.y*c,q.z);N=vec3(n.x*c-n.y*s,n.x*s+n.y*c,n.z);
 q+=at.xyz;if(sway>0.){float k=max(p.z-.1,0.);k*=k;q.xy+=vec2(.8,.5)*k*sway*sin(time*1.6+at.x*1.3+at.y*.9);}
 Q=p;P=q;U=uv;S=sk;L=ly;T=ti;gl_Position=cam*vec4(q,1.);}`
const MFS=common+`in vec3 N,P,Q;in vec2 U,S;flat in float L;flat in vec4 T;uniform sampler2D atlas;uniform sampler2DArray skin;uniform float have[32],mean[32];uniform vec2 plot;out vec4 o;
vec4 tap(vec2 v){return texelFetch(atlas,ivec2(v),0);}
void main(){vec2 a=clamp(dFdx(U)*.3,-1.,1.),b=clamp(dFdy(U)*.3,-1.,1.);vec4 c=tap(U);if(c.a<.2)discard;
 if(max(length(a),length(b))>.2){vec4 t=tap(U+a+b),u=tap(U-a-b),v=tap(U+a-b),w=tap(U-a+b);c=vec4((t.rgb*step(.2,t.a)+u.rgb*step(.2,u.a)+v.rgb*step(.2,v.a)+w.rgb*step(.2,w.a)+c.rgb)/(1.+step(.2,t.a)+step(.2,u.a)+step(.2,v.a)+step(.2,w.a)),c.a);}
 float A=1.;if(plot.x>0.&&Q.z<.004){float e=min(min(Q.x,Q.y),min(plot.x-Q.x,plot.y-Q.y)),w=.015+.1*wave(Q.xy*5.)*wave(Q.xy*13.+7.)+.055*wave(Q.xy*34.);A=smoothstep(w-.012,w+.016,e);if(A<.02)discard;}
 vec3 n=normalize(N);if(dot(n,eye-P)<0.)n=-n;vec3 col=c.rgb;int k=int(L+.5);
 if(c.a<.7&&L>-.5&&L<50.&&have[k]>.5){vec3 t=texture(skin,vec3(S.x,-S.y,float(k))).rgb;col=T.a>.5?T.rgb*clamp(dot(t,vec3(.3,.59,.11))/mean[k],.35,1.6):t;}
 if(L<-1.5){o=vec4(haze(col,P)*A,A);return;} // bright: as clear in the shade as in the sun (stage.mjs)
 col=lit(col,dot(n,sun));col*=mix(.8,1.,smoothstep(0.,.16,Q.z)); // a little darker by the ground, so that things stand on it
 o=vec4(haze(col,P)*A,A);}`
// the land: grass, paths, tilled earth, beaches and rock, chosen point by point
export const LVS=common+`layout(location=0) in vec3 p;layout(location=1) in vec3 n;uniform mat4 cam;out vec3 P,N;void main(){P=p;N=n;gl_Position=cam*vec4(p,1.);}`
// home: the board's tile where home begins. All patterns go by the place counted from there, so that a board that shifts
// changes nothing; only a tile's bits and the haze go by the place on the board
export const LFS=common+`in vec3 P,N;uniform vec2 home;uniform usampler2D info;uniform sampler2DArray skin;uniform float K[8];out vec4 o;
vec3 tx(int k,vec2 v){return texture(skin,vec3(v,K[k])).rgb;}
uint at(vec2 t){ivec2 i=ivec2(floor(t+home));ivec2 z=textureSize(info,0);if(i.x<0||i.y<0||i.x>=z.x||i.y>=z.y)return 0u;return texelFetch(info,i,0).r;}
uint grade(uint t){return (t&7681u)>0u?1u+((t>>13u)&3u):0u;}
// how surely grade g covers this point of a tile of grade own (paving.mjs, cover: the same on the board)
float cover(uint g,uint own,uint go,vec2 v,vec2 f){if(own>=g)return 1.;float c=0.,R=g>2u?.6:.7;vec2 q=clamp((.45-abs(f))/.15,0.,1.);
 if((go&1u)>0u&&grade(at(v+vec2(0.,-1.)))>=g)c=max(c,q.x*(1.-(.5+f.y)/R));if((go&2u)>0u&&grade(at(v+vec2(1.,0.)))>=g)c=max(c,q.y*(1.-(.5-f.x)/R));
 if((go&4u)>0u&&grade(at(v+vec2(0.,1.)))>=g)c=max(c,q.x*(1.-(.5-f.y)/R));if((go&8u)>0u&&grade(at(v+vec2(-1.,0.)))>=g)c=max(c,q.y*(1.-(.5+f.x)/R));
 return c<1.?c+(wave(v*5.+float(g)*7.)-.5)*.9*min(1.,(1.-c)*3.)*step(.001,c):1.;}
float seg(vec2 f,vec2 a,vec2 b){vec2 d=b-a;return length(f-a-d*clamp(dot(f-a,d)/max(dot(d,d),1e-5),0.,1.));}
void main(){vec3 B=vec3(P.xy-home,P.z);vec2 v=B.xy,f=fract(v)-.5;uint t=at(v);vec3 n=normalize(N);
 float big=wave(v*.35),mid=wave(v*1.7+4.),fine=wave(v*9.);
 vec3 w3=pow(abs(n),vec3(6.));w3/=w3.x+w3.y+w3.z;vec3 g0=tx(0,v*2.1)*w3.z+tx(0,B.yz*2.1)*w3.x+tx(0,B.xz*2.1)*w3.y;
 vec3 c=mix(g0,tx(0,v.yx*.53+.3),.4);c=mix(c,tx(1,v*1.9),smoothstep(.55,.8,mid*.6+big*.4)*.6);c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,.80)*mix(vec3(1.22,1.12,.92),vec3(1.10,1.14,.98),big);
 if((t&8u)>0u){float e=.5-max(abs(f.x),abs(f.y));c=mix(c,c*vec3(.72,.78,.66),.8*smoothstep(-.1,.3,e+mid*.2));}
 if((t&4u)>0u)c=mix(c,vec3(.62,.72,.30)*(.55+.9*dot(tx(0,v*1.6),vec3(.33))),.45);
 if((t&2u)>0u){float e=.5-max(abs(f.x),abs(f.y));c=mix(c,tx(2,v*2.)*vec3(.80,.78,.80)*(.82+.25*sin(v.y*44.9+.4)),smoothstep(0.,.06,e+(fine-.5)*.06));}
 uint go=(t>>9u)&15u;if((t&1u)>0u||go>0u){float d=length(f)+.02;
  if((go&2u)>0u)d=min(d,seg(f,vec2(0.),vec2(.5,0.)));if((go&8u)>0u)d=min(d,seg(f,vec2(0.),vec2(-.5,0.)));
  if((go&4u)>0u)d=min(d,seg(f,vec2(0.),vec2(0.,.5)));if((go&1u)>0u)d=min(d,seg(f,vec2(0.),vec2(0.,-.5)));
  // packed dirt, pale as on the board, with two ruts worn along it
  float w=.27+(fine-.5)*.05+(mid-.5)*.04,rut=(1.-smoothstep(.008,.06,abs(d-.125+(mid-.5)*.03)))*(.45+.8*fine);
  vec3 r=mix(tx(2,v*1.7)*vec3(1.26,1.24,1.22),tx(4,v*1.1),.45);r=mix(r,tx(5,v*2.6)*vec3(1.25,1.08,.80),.28*fine);r*=vec3(.93,.97,1.06)*(1.-.17*rut);
  // gravel or cobbles between two rims of dirt; where a better road begins, its stones run out into this one
  uint own=grade(t);float lump=wave(v*24.+9.),edge=smoothstep(w-.03,w-.055,d),k;
  k=cover(2u,own,go,v,f);if(k>0.){vec3 s=tx(5,v*1.5)*vec3(1.02,1.,.95);r=mix(r,s,edge*clamp((k*1.3-.5-(lump-.5)*.9-(fine-.5)*.5)*9.,k<1.?0.:1.,1.));}
  k=cover(3u,own,go,v,f);if(k>0.){vec3 s=tx(3,v*1.5)*vec3(1.06,1.03,1.);float h=.3+(wave(v*13.+3.)-.5)*.9+dot(s,vec3(.3,.59,.11))*.5;r=mix(r,s*(1.-.22*smoothstep(w-.1,w-.05,d)),edge*clamp((k*1.3-h)*9.,k<1.?0.:1.,1.));}
  c=mix(c,r,smoothstep(w+.025,w-.03,d));}
 float sand=smoothstep(-.004,-.03,P.z+(fine-.5)*.012);if((t&32u)>0u)sand*=.6;vec3 sa=tx(4,v*1.3)*mix(1.,.72,smoothstep(${(WATER+.025).toFixed(3)},${(WATER-.004).toFixed(3)},P.z));sa=mix(sa,vec3(.30,.55,.52),smoothstep(-.1,-.28,P.z));c=mix(c,sa,sand);
 float rock=smoothstep(.05,.2,P.z+(mid-.5)*.16);
 if(rock>0.){vec3 g=pow(abs(n),vec3(4.));g/=g.x+g.y+g.z;vec3 q=B*vec3(1.6,1.6,1.9);vec3 r=tx(5,q.yz)*g.x+tx(5,q.xz)*g.y+tx(5,q.xy)*g.z;float l=dot(r,vec3(.33));
  float s=wave(vec2(P.z*7.+mid*2.5,big*6.));vec3 b=mix(vec3(.40,.40,.45),vec3(.66,.63,.60),clamp(l*1.1+s*.35-.25,0.,1.));
  if((t&128u)>0u)b=mix(b*vec3(.55,.48,.52),vec3(.75,.32,.16),smoothstep(.72,.9,wave(v*3.)*.6+s*.5));
  if((t&64u)>0u)b=mix(b,vec3(.80,.45,.22),smoothstep(.55,.7,wave(v*4.+P.z*5.)));
  b=mix(b,c,.85*smoothstep(.62,.86,n.z+(fine-.5)*.2)*smoothstep(2.4,.6,P.z)); // grass on its ledges
  if((t&256u)>0u)b=mix(b,vec3(.95,.97,1.),smoothstep(1.7,2.3,P.z+(mid-.5)*.9+n.z*.5));
  c=mix(c,b,rock);}
 // a game's lava (burn): a crust that drifts over the glow, its edge gnawed
 if((at(v+vec2(wave(v*5.),wave(v*5.+7.))*.3-.15)&32768u)>0u){vec2 q=v*1.3+vec2(wave(v*.9+time*.07),wave(v*.9-time*.06+3.))*1.6;float k=abs(wave(q*1.7)-.5)*2.,e=wave(q*4.);vec3 l=mix(vec3(1.,.82,.30),vec3(.96,.36,.08),smoothstep(0.,.22,k));l=mix(l,vec3(.36,.09,.06),smoothstep(.2,.62,k+(e-.5)*.25));o=vec4(haze(l*(1.+.12*sin(time*1.7+q.x*3.)),P),1.);return;}
 o=vec4(haze(lit(c,dot(n,sun)),P),1.);}`
const GVS=common+`layout(location=0) in vec4 at;layout(location=1) in vec3 tint;uniform mat4 cam;out vec3 C,P;
void main(){int k=gl_VertexID/3,j=gl_VertexID%3;float a=at.w+float(k)*2.1,h=at.z*(1.-.22*float(k));vec2 d=vec2(cos(a),sin(a));vec3 q=vec3(at.xy+d*.009*float(k),0.);
 if(j==2)q+=vec3(d.yx*vec2(-1.,1.)*.012+vec2(.8,.5)*.022*sin(time*2.1+at.x*2.3+at.y*1.7),h);else q.xy+=d*(j==0?-.0042:.0042);
 float far=length(q.xy-eye.xy);q.z*=smoothstep(6.3,4.,far);P=q;C=tint*(j==2?1.25:.72);gl_Position=cam*vec4(q,1.);}`
const GFS=common+`in vec3 C,P;out vec4 o;void main(){o=vec4(haze(lit(C,.75),P),1.);}`
const WVS=common+`uniform mat4 cam;out vec3 P;void main(){vec2 c=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;P=vec3(eye.xy+c*160.,${WATER.toFixed(3)});gl_Position=cam*vec4(P,1.);}`
const WFS=common+`in vec3 P;uniform sampler2D deep;uniform sampler2DArray skin;uniform float K[8];out vec4 o;
void main(){vec2 v=P.xy;float d=${WATER.toFixed(3)}-texture(deep,(v*${GRID}.+.5)/vec2(textureSize(deep,0))).r;if(d<-.004)discard;
 float r=length(v-eye.xy),near=1./(1.+r*.12);float a=wave(v*2.1+time*.35),b=wave(v*2.6-vec2(time*.3,-time*.22)),c=wave(v*7.+time*.8);
 vec3 n=normalize(vec3((a-b)*.5*near+(c-.5)*.16*near,(b-c)*.35*near+(a-.5)*.2*near,1.)),e=normalize(eye-P);
 vec3 w=mix(vec3(.36,.70,.68),vec3(.10,.40,.50),smoothstep(.02,.24,d));w=mix(w,texture(skin,vec3(v*.22+vec2(a,b)*.05,K[6])).rgb*vec3(.55,.72,.82),.3*near);
 float f=pow(1.-max(dot(n,e),0.),4.);w=mix(w*.95,sky(reflect(-e,n)*vec3(1.,1.,1.)+vec3(0.,0.,.02)),.12+.6*f);w+=vec3(1.,.93,.75)*pow(max(dot(reflect(-e,n),sun),0.),90.)*.5;
 float s=.5+.5*sin(d*95.-time*1.5+a*4.),foam=smoothstep(.045,.0,d+(c-.5)*.012)*smoothstep(.45,.8,s+smoothstep(.014,.0,d));w=mix(w,vec3(.96,.99,.95),foam*.8);
 float A=max(smoothstep(-.004,.02,d)*mix(.35,1.,smoothstep(0.,.2,d)),foam*.8);o=vec4(haze(w,P)*A,A);}`
const SVS=common+`uniform vec3 F,R,V;out vec3 D;void main(){vec2 c=vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.;D=F+R*c.x+V*c.y;gl_Position=vec4(c,.99999,1.);}`
const SFS=common+`in vec3 D;out vec4 o;void main(){vec3 d=normalize(D);vec3 c=sky(d);
 if(d.z>.02){vec2 v=d.xy/(d.z+.12)*1.6+time*.006;float k=wave(v)*.55+wave(v*2.1+3.)*.28+wave(v*4.3+7.)*.17;float m=smoothstep(.50,.74,k)*smoothstep(.02,.2,d.z);c=mix(c,mix(vec3(.80,.86,.92),vec3(1.,.985,.95),smoothstep(.5,.85,k)),m*.85);}o=vec4(c,1.);}`
const PVS=common+`layout(location=0) in vec3 p;layout(location=1) in vec3 q;uniform mat4 cam;uniform float size;out float A;out vec3 P,C;void main(){P=p;A=q.y;C=q.z>0.?vec3(floor(q.z/65536.),floor(mod(q.z,65536.)/256.),mod(q.z,256.))/255.:vec3(-1.);gl_Position=cam*vec4(p,1.);if(q.z>0.)A*=smoothstep(.1,.7,gl_Position.w);gl_PointSize=clamp(size*q.x/gl_Position.w,1.,400.);}`
// smoke, and sparks: a color of their own, white in the middle, as bright by day as by night
const PFS=common+`in float A;in vec3 P,C;out vec4 o;void main(){vec2 v=gl_PointCoord*2.-1.;float d=dot(v,v);if(d>1.)discard;if(C.x>=0.){float h=1.-d;o=vec4(mix(C,vec3(1.,1.,.94),smoothstep(.62,.95,h))*h,h*.8)*A;return;}float a=A*(1.-d)*(1.-d*.4);o=vec4(haze(vec3(.93,.92,.90)-.12*v.y,P)*a,a);}`

// what the land's painter must know of every tile, as bits; rock: which are mountain
export function traits(s,occ,rock,fields=[]){
 const I=new Uint16Array(W*H),T=s.t,kind=s.isles.map(L=>L.kind=='Volcanic'?128:L.kind=='Mountainous'?256:0) // the whole sea is gone through here: roads, few and slow to ask for, afterwards
 for(let i=0;i<W*H;i++){const g=T[i],k=s.isle[i],built=occ[i]>=0;I[i]=(built?16:g=='T'?8:0)|(rock[i]?32:0)|(g=='*'?64:0)|(k>=0?kind[k]:0)}
 for(const i in s.roads)if(s.roads[i])I[i]=I[i]&~8|(T[i]!='='?1:0)
 // where a road runs to from its middle, the same ways as on the board: along the road, onto bridges, to one door of
 // each building, and a stub under that building's yard
 const {arms,stubs}=doorways(s)
 for(const a in s.roads)if(s.roads[a]&&s.t[a]!='=')I[a]|=armsOf(+a,[...side(+a).filter(j=>s.roads[j]),...arms.get(+a)||[]])<<9
  // how good the road is: 0 dirt, 1 gravel, 2 cobbles. A yard's piece is as good as the best road that leads there
 for(const a in s.roads)if(s.t[a]!='=')I[a]|=gradeAt(s,+a)-1<<13
 for(const [i,way] of stubs)I[i]|=way<<9|Math.max(1,...[-W,1,W,-1].map((d,k)=>way>>k&1?gradeAt(s,i+d):1))-1<<13
 for(const [a,l,grazed] of fields)for(const j of l)I[j]|=grazed?4:2
 return I
}
export function sendTraits(g,tex,I){
 g.bindTexture(g.TEXTURE_2D,tex);for(const k of [g.TEXTURE_MIN_FILTER,g.TEXTURE_MAG_FILTER])g.texParameteri(g.TEXTURE_2D,k,g.NEAREST)
 g.pixelStorei(g.UNPACK_ALIGNMENT,2);g.texImage2D(g.TEXTURE_2D,0,g.R16UI,W,H,0,g.RED_INTEGER,g.UNSIGNED_SHORT,I);g.pixelStorei(g.UNPACK_ALIGNMENT,4)
}
export const landSkins=()=>['roof-turf','ground-flowers','ground-earth','ground-cobble','ground-sand','ground-gravel','mat-water','mat-leaves'].map(n=>Math.max(0,skins.indexOf(n)))

export class Scene extends Stage{
 constructor(canvas){
  super(canvas,{alpha:false,preserveDrawingBuffer:false,powerPreference:'high-performance'})
  const g=this.g,P=(a,b)=>this.link(a,b);this.p={model:P(MVS,MFS),land:P(LVS,LFS),grass:P(GVS,GFS),water:P(WVS,WFS),sky:P(SVS,SFS),puff:P(PVS,PFS)}
  this.models=new Map();this.now=new Map();this.queue=[];this.puffs=[];this.ibuf=g.createBuffer();this.pvao=g.createVertexArray();this.pbuf=g.createBuffer();this.gvao=g.createVertexArray();this.gbuf=g.createBuffer();this.blades=0;this.lawn='';this.chunks=[]
  g.bindVertexArray(this.pvao);g.bindBuffer(g.ARRAY_BUFFER,this.pbuf);g.enableVertexAttribArray(0);g.enableVertexAttribArray(1);g.vertexAttribPointer(0,3,g.FLOAT,false,24,0);g.vertexAttribPointer(1,3,g.FLOAT,false,24,12)
  g.bindVertexArray(this.gvao);g.bindBuffer(g.ARRAY_BUFFER,this.gbuf);g.enableVertexAttribArray(0);g.enableVertexAttribArray(1);g.vertexAttribPointer(0,4,g.FLOAT,false,28,0);g.vertexAttribPointer(1,3,g.FLOAT,false,28,16);g.vertexAttribDivisor(0,1);g.vertexAttribDivisor(1,1);g.bindVertexArray(null)
  this.K=landSkins()
 }
 // --- models: built one by one, the nearest first, so that the page never stands still for long
 model(key,make){let m=this.models.get(key);if(!m)this.models.set(key,m={key,make,near:1e9,ready:false,list:[],plot:[0,0]});return m}
 build(m){
  const g=this.g,S=m.make();m.make=null;m.plot=[S.w0,S.h0];m.count=S.verts.length/FLOATS;m.solid=S.keep?S:null;m.smoke=S.smoke
  m.vao=g.createVertexArray();m.buf=g.createBuffer();g.bindVertexArray(m.vao);g.bindBuffer(g.ARRAY_BUFFER,m.buf);g.bufferData(g.ARRAY_BUFFER,new Float32Array(S.verts),g.STATIC_DRAW)
  let at=0;[3,3,2,2,1,4,1].forEach((n,k)=>{g.enableVertexAttribArray(k);g.vertexAttribPointer(k,n,g.FLOAT,false,FLOATS*4,at*4);at+=n});for(const k of [7,8]){g.enableVertexAttribArray(k);g.vertexAttribDivisor(k,1)}
  g.bindVertexArray(null);m.tex=g.createTexture();g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,m.tex);for(const k of [g.TEXTURE_MIN_FILTER,g.TEXTURE_MAG_FILTER])g.texParameteri(g.TEXTURE_2D,k,g.NEAREST)
  g.texImage2D(g.TEXTURE_2D,0,g.RGBA8,1024,Math.min(1024,S.pen[1]+S.pen[2]),0,g.RGBA,g.UNSIGNED_BYTE,S.atlas,0);m.ready=true;return m
 }
 drop(m){const g=this.g;if(m.ready){g.deleteBuffer(m.buf);g.deleteVertexArray(m.vao);g.deleteTexture(m.tex)}this.models.delete(m.key)}
 // forward: the way the camera looks; what lies behind it is left out
 put(m,x,y,z=0,turn=0,size=1,reach=2){
  const e=this.view3.eye,f=this.view3.F,dx=x-e[0],dy=y-e[1],d=Math.hypot(dx,dy);if(d<m.near)m.near=d
  if(d>FAR)return
  if(!m.ready){if(!m.wait){m.wait=true;this.queue.push(m)}return}
  if(d>reach+1&&(dx*f[0]+dy*f[1])<d*this.view3.edge-reach)return
  if(!m.list.length)this.now.set(m.key,m);m.list.push(x,y,z,turn,size,0)
 }
 puff(x,y,z,size,a,color=0){this.puffs.push(x,y,z,size,a,color)} // color: 0 for smoke, or 0xrrggbb for a spark
 // --- the land ---------------------------------------------------------------------------------------
 take(town){
  const g=this.g,{z,n,m}=town.land,s=town.s,D=town.D;this.town=town;this.lawn=''
  this.deep??=g.createTexture();g.activeTexture(g.TEXTURE2);g.bindTexture(g.TEXTURE_2D,this.deep);for(const [a,b] of [[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_2D,a,b)
  g.texImage2D(g.TEXTURE_2D,0,g.R16F,n,m,0,g.RED,g.FLOAT,z)
  const I=traits(s,D.occ,town.land.rock,Object.entries(D.fields).map(([a,l])=>[a,l,town.pasture(+a)]));this.info??=g.createTexture();g.activeTexture(g.TEXTURE3);this.I=I;this.kindle()
  // a flat tile is one square, any other GRID × GRID of them
  for(const c of this.chunks){g.deleteBuffer(c.buf);g.deleteVertexArray(c.vao)}this.chunks=[]
  const h=(i,j)=>z[Math.max(0,Math.min(m-1,j))*n+Math.max(0,Math.min(n-1,i))],C=10
  const point=(i,j,out)=>{const a=(h(i-1,j)-h(i+1,j))*GRID/2,b=(h(i,j-1)-h(i,j+1))*GRID/2,l=Math.hypot(a,b,1);out.push(i/GRID,j/GRID,h(i,j),a/l,b/l,1/l)}
  for(let cy=0;cy<H;cy+=C)for(let cx=0;cx<W;cx+=C){
   const v=[];let top=0
   for(let y=cy;y<cy+C&&y<H;y++)for(let x=cx;x<cx+C&&x<W;x++){
    const a=x*GRID,b=y*GRID;let lo=9,hi=-9;for(let j=b-1;j<=b+GRID+1;j++)for(let i=a-1;i<=a+GRID+1;i++){const q=h(i,j);if(q<lo)lo=q;if(q>hi)hi=q}
    if(hi<-.29)continue
    top=Math.max(top,hi);const st=lo==hi?GRID:1
    for(let j=b;j<b+GRID;j+=st)for(let i=a;i<a+GRID;i+=st){point(i,j,v);point(i+st,j,v);point(i+st,j+st,v);point(i,j,v);point(i+st,j+st,v);point(i,j+st,v)}
   }
   if(!v.length)continue
   const vao=g.createVertexArray(),buf=g.createBuffer();g.bindVertexArray(vao);g.bindBuffer(g.ARRAY_BUFFER,buf);g.bufferData(g.ARRAY_BUFFER,new Float32Array(v),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.enableVertexAttribArray(1);g.vertexAttribPointer(0,3,g.FLOAT,false,24,0);g.vertexAttribPointer(1,3,g.FLOAT,false,24,12)
   this.chunks.push({vao,buf,n:v.length/6,x:cx+C/2,y:cy+C/2,top})
  }
  g.bindVertexArray(null)
 }
 // which tiles burn, for a game: a Set, or null for none
 burn(l){this.hot=l;if(this.I){this.kindle();this.lawn=''}}
 kindle(){for(let i=0;i<this.I.length;i++)this.I[i]&=32767;if(this.hot)for(const i of this.hot)this.I[i]|=32768;const g=this.g;g.activeTexture(g.TEXTURE3);sendTraits(g,this.info,this.I)}
 // blades of grass round the walker, set out anew at every tile
 mow(x,y){
  const cx=Math.floor(x),cy=Math.floor(y),key=cx+','+cy;if(key==this.lawn)return;this.lawn=key
  const v=[],g=this.g,R=6,T=this.town,[X0,Y0]=originOf(T.s)
  for(let b=cy-R;b<=cy+R;b++)for(let a=cx-R;a<=cx+R;a++){
   if(a<0||b<0||a>=W||b>=H||Math.hypot(a-cx,b-cy)>R+.5)continue
   const i=b*W+a,f=this.I[i],own=homeNo(i);if('~=?'.includes(T.s.t[i])||f&(1|2|16|32|32768))continue
   const n=f&4?60:f&8?70:130;for(let k=0;k<n;k++){
    const px=a+hash(own,k,1),py=b+hash(own,k,2),q=hash(Math.floor((px-X0)*3),Math.floor((py-Y0)*3),5),r=hash(own,k,3);if(q<.1&&!(f&4)||T.ground(px,py)<-.002)continue
    const bloom=!(f&12)&&r>.965,h=(f&4?.012:.018)+hash(own,k,4)*(q>.8?.06:.028)
    v.push(px,py,h,hash(own,k,6)*6.28,...(bloom?[[.95,.80,.25],[.93,.90,.86],[.85,.45,.42]][Math.floor(hash(own,k,8)*3)]:[.40+q*.14+r*.06,.52+q*.10,.20+r*.06]))
   }
  }
  this.blades=v.length/7;g.bindBuffer(g.ARRAY_BUFFER,this.gbuf);g.bufferData(g.ARRAY_BUFFER,new Float32Array(v),g.DYNAMIC_DRAW)
 }
 // --- a frame ----------------------------------------------------------------------------------------
 look({eye,yaw,pitch,time,fov=.96}){
  const w=this.canvas.width,h=this.canvas.height,fy=1/Math.tan(fov/2),fx=fy*h/w,cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch),F=[cy*cp,sy*cp,sp],R=[-sy,cy,0],V=[-cy*sp,-sy*sp,cp],n=.025,f=120,A=(f+n)/(f-n),B=-2*f*n/(f-n)
  const dot=v=>v[0]*eye[0]+v[1]*eye[1]+v[2]*eye[2],m=[];for(let k=0;k<3;k++)m.push(R[k]*fx,V[k]*fy,F[k]*A,F[k]);m.push(-dot(R)*fx,-dot(V)*fy,-dot(F)*A+B,-dot(F))
  this.view3={eye,F,R,V,fx,fy,time,m:new Float32Array(m),edge:Math.cos(Math.min(1.5,Math.atan(Math.hypot(1/fx,1/fy))+.12+Math.abs(pitch)*.6))};for(const q of this.models.values())q.near=1e9
 }
 // where a point of the world is on the canvas, 0 to 1 each way, and how far off; null behind the camera
 spot(x,y,z){const m=this.view3.m,w=x*m[3]+y*m[7]+z*m[11]+m[15];if(w<.05)return null;return [(x*m[0]+y*m[4]+z*m[8]+m[12])/w*.5+.5,.5-(x*m[1]+y*m[5]+z*m[9]+m[13])/w*.5,w]}
 use(q){const g=this.g,V=this.view3;g.useProgram(q.p);const u=q.u;if(u.cam)g.uniformMatrix4fv(u.cam,false,V.m);if(u.eye)g.uniform3fv(u.eye,V.eye);if(u.time)g.uniform1f(u.time,V.time);if(u.skin)g.uniform1i(u.skin,1);if(u.K)g.uniform1fv(u.K,this.K);if(u.home&&this.town)g.uniform2f(u.home,...originOf(this.town.s));return u}
 // builds what is still wanted for up to `ms`, the nearest first; how much is left
 work(ms){const t=performance.now();while(this.queue.length&&performance.now()-t<ms){this.queue.sort((a,b)=>b.near-a.near);const m=this.queue.pop();try{this.build(m)}catch(e){console.warn(m.key,e);m.bad=true}}return this.queue.length}
 paint(){
  const g=this.g,V=this.view3,w=this.canvas.width,h=this.canvas.height
  g.viewport(0,0,w,h);g.enable(g.DEPTH_TEST);g.depthMask(true);g.clearColor(.7,.85,.9,1);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);g.disable(g.BLEND);g.activeTexture(g.TEXTURE1);g.bindTexture(g.TEXTURE_2D_ARRAY,this.skin);g.activeTexture(g.TEXTURE0)
  // the land, near pieces first
  let u=this.use(this.p.land);g.uniform1i(u.info,3);g.activeTexture(g.TEXTURE3);g.bindTexture(g.TEXTURE_2D,this.info);g.activeTexture(g.TEXTURE2);g.bindTexture(g.TEXTURE_2D,this.deep);g.activeTexture(g.TEXTURE0)
  const seen=this.chunks.map(c=>({c,d:Math.hypot(c.x-V.eye[0],c.y-V.eye[1]),a:(c.x-V.eye[0])*V.F[0]+(c.y-V.eye[1])*V.F[1]})).filter(q=>q.d<90&&(q.d<10||q.a>q.d*V.edge-9)).sort((a,b)=>a.d-b.d)
  g.enable(g.POLYGON_OFFSET_FILL);g.polygonOffset(1,2);for(const {c} of seen){g.bindVertexArray(c.vao);g.drawArrays(g.TRIANGLES,0,c.n)}g.disable(g.POLYGON_OFFSET_FILL)
  // the models; a yard's ragged edge lets the meadow through
  u=this.use(this.p.model);g.uniform1i(u.atlas,0);g.uniform1fv(u.have,this.have);g.uniform1fv(u.mean,this.mean);g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);this.count3=0
  for(const m of this.now.values()){
   g.bindVertexArray(m.vao);g.bindTexture(g.TEXTURE_2D,m.tex);g.bindBuffer(g.ARRAY_BUFFER,this.ibuf);g.bufferData(g.ARRAY_BUFFER,new Float32Array(m.list),g.STREAM_DRAW);g.vertexAttribPointer(7,4,g.FLOAT,false,24,0);g.vertexAttribPointer(8,2,g.FLOAT,false,24,16)
   g.uniform2f(u.plot,...m.plot);g.uniform1f(u.sway,m.sway||0);const k=m.list.length/6;g.drawArraysInstanced(g.TRIANGLES,0,m.count,k);this.count3+=k*m.count;m.list.length=0
  }
  this.now.clear();g.disable(g.BLEND)
  if(this.blades){this.use(this.p.grass);g.bindVertexArray(this.gvao);g.drawArraysInstanced(g.TRIANGLES,0,9,this.blades)}
  u=this.use(this.p.sky);g.uniform3fv(u.F,V.F);g.uniform3f(u.R,...V.R.map(v=>v/V.fx));g.uniform3f(u.V,...V.V.map(v=>v/V.fy));g.depthFunc(g.LEQUAL);g.bindVertexArray(this.bare);g.drawArrays(g.TRIANGLES,0,3);g.depthFunc(g.LESS)
  g.enable(g.BLEND);g.depthMask(false);u=this.use(this.p.water);g.uniform1i(u.deep,2);g.drawArrays(g.TRIANGLE_STRIP,0,4)
  if(this.puffs.length){u=this.use(this.p.puff);g.uniform1f(u.size,h*V.fy/2);g.bindVertexArray(this.pvao);g.bindBuffer(g.ARRAY_BUFFER,this.pbuf);g.bufferData(g.ARRAY_BUFFER,new Float32Array(this.puffs),g.STREAM_DRAW);g.drawArrays(g.POINTS,0,this.puffs.length/6);this.puffs.length=0}
  g.depthMask(true);g.disable(g.BLEND);g.bindVertexArray(null)
 }
}
