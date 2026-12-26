// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0 · Copyright 2026 Mechanacor3 (https://github.com/saltpine-isles)
// People: what one can be made of, the outfits the townsfolk wear, and the model of a person. The wardrobe
// (/wardrobe) edits them, the walk and the Modelled board show them. Lengths in tiles, heights in pixels, 39 to
// a tile; a person looks along +x, stands at the origin and is about 11 high.
import {paints,accents,tones} from './pixel.mjs'

export const POSES=8 // of a stride; one more in the air. −1: standing
const flat={lay:'flat'},cloth=Object.keys(paints),bright=['ink','apple','ember','flame','glow']
// --- what there is to choose from: every part's kinds, and which colors it comes in ----------------------
const skin=['porcelain','fair','peach','olive','tan','brown','umber','ebony'],hairs=['coal','bark','chestnut','ginger','straw','silver','snow','plum','sea','leaf']
export const palettes={skin,hair:hairs,cloth:[...cloth,...bright]}
export const parts={
 build:{name:'Build',kinds:{usual:'Usual',slim:'Slim',stout:'Stout',small:'Small',tall:'Tall'}},
 skin:{name:'Skin',colour:'skin'},
 hair:{name:'Hair',kinds:{none:'None',short:'Short',long:'Long',bun:'Bun',braids:'Braids',curls:'Curls',tail:'Ponytail',crest:'Crest',bob:'Bob',topknot:'Topknot',locks:'Long locks'},colour:'hair'},
 beard:{name:'Beard',kinds:{none:'None',short:'Short',long:'Long',moustache:'Moustache',braided:'Braided',goatee:'Goatee',full:'Full'}}, // in the hair's color
 hat:{name:'Hat',kinds:{none:'None',cap:'Cap',straw:'Broad hat',top:'Top hat',hood:'Hood',beanie:'Bobble hat',horns:'Horned helmet',cone:'Cone hat',scarf:'Headscarf',beret:'Beret',tricorn:'Tricorn',feather:'Feather',crown:'Crown',flowers:'Flowers',round:'Round cap',turban:'Turban',helm:'Iron helmet',fur:'Fur hat',cook:'Cook’s hat',leaves:'Leaf crown',ears:'Cat ears',bonnet:'Bonnet',plume:'Plumed hat',lamp:'Miner’s helmet',oilskin:'Fisher’s hat'},colour:'cloth'},
 top:{name:'Top',kinds:{shirt:'Shirt',coat:'Coat',tunic:'Tunic',robe:'Robe',vest:'Vest',stripes:'Striped shirt',dress:'Dress',poncho:'Poncho',overalls:'Overalls',wrap:'Shoulder wrap'},colour:'cloth'},
 trim:{name:'Trim',kinds:{none:'None',belt:'Belt',sash:'Sash',apron:'Apron',collar:'Collar',buttons:'Buttons',fur:'Fur collar',beads:'Beads',scarf:'Scarf'},colour:'cloth'},
 legs:{name:'Legs',kinds:{trousers:'Trousers',skirt:'Skirt',shorts:'Shorts',baggy:'Baggy',grass:'Grass skirt'},colour:'cloth'},
 shoes:{name:'Shoes',kinds:{shoes:'Shoes',boots:'Boots',none:'Barefoot',sandals:'Sandals'},colour:'cloth'},
 hand:{name:'In hand',kinds:{none:'Nothing',basket:'Basket',lantern:'Lantern',staff:'Staff',fork:'Pitchfork',axe:'Axe',hammer:'Hammer',fish:'Fish',mug:'Mug',parasol:'Parasol',flag:'Flag',spear:'Spear',broom:'Broom',bucket:'Bucket',book:'Book',fan:'Fan',lute:'Lute',drum:'Drum',pick:'Pickaxe',rod:'Fishing rod',bread:'Bread',yarn:'Yarn',scythe:'Scythe',saw:'Saw',cane:'Cane',purse:'Purse',scroll:'Scroll',tongs:'Tongs'},colour:'cloth'},
 back:{name:'On the back',kinds:{none:'Nothing',cape:'Cape',satchel:'Satchel',pack:'Backpack',shield:'Shield',bow:'Bow',cat:'Cat on the shoulder',parrot:'Parrot',basket:'Back basket',wood:'Firewood',baby:'Baby',wings:'Wings',net:'Fishing net',cloth:'Rolls of cloth',sack:'Sack'},colour:'cloth'},
}
const usual={build:'usual',skin:'peach',hair:'short',hairC:'bark',beard:'none',hat:'none',hatC:'clay',top:'shirt',topC:'lime',trim:'belt',trimC:'wood',legs:'trousers',legsC:'wood',shoes:'shoes',shoesC:'wood',hand:'none',handC:'clay',back:'none',backC:'clay'}
export const plain=()=>({...usual})
const words=(v,n)=>String(v??'').replace(/[\u0000-\u001f\u007f\u200b-\u200f\u2028-\u202e\u2066-\u2069]/g,' ').replace(/\s+/g,' ').trim().slice(0,n)
// whatever came in, as a proper person; throws what is wrong. The server keeps nothing else
export function clean(d){
 if(!d||typeof d!='object'||typeof d.look!='object'||!d.look)throw Error('Not a person')
 const look={}
 for(const [k,P] of Object.entries(parts)){
  const v=d.look[k]??usual[k],c=d.look[k+'C']??usual[k+'C']
  if(P.kinds){if(!Object.hasOwn(P.kinds,v))throw Error('Unknown '+P.name.toLowerCase());look[k]=v}else{if(!palettes[P.colour].includes(v))throw Error('Unknown color');look[k]=v;continue}
  if(P.colour){if(!palettes[P.colour].includes(c))throw Error('Unknown color');look[k+'C']=c}
 }
 return {kind:'person',name:words(d.name,40),by:words(d.by,24),look}
}
// one name for one look: parts nobody can see do not make a difference
export const nameOf=L=>Object.entries(parts).map(([k,P])=>L[k]+(P.kinds&&P.colour&&L[k]!='none'?'.'+L[k+'C']:'')).join('_')+(L.hair=='none'&&L.beard!='none'?'.'+L.hairC:'')
export function random(r=Math.random){
 const pick=l=>l[Math.floor(r()*l.length)],L={}
 for(const [k,P] of Object.entries(parts)){if(P.kinds){const l=Object.keys(P.kinds);L[k]=l.includes('none')&&r()<({hair:.05,beard:.7,hat:.25,trim:.2,hand:.6,back:.6,shoes:.05}[k]||0)?'none':pick(l)}else L[k]=pick(palettes[P.colour]);if(P.kinds&&P.colour)L[k+'C']=pick(P.colour=='hair'?hairs.slice(0,r()<.9?7:10):palettes[P.colour])}
 return L
}

// --- for the firework game --------------------------------------------------------------------------------------
// A length of pipe along (dx, dz) through o: profile is [[along, radius in tiles, paint], …], each piece in the paint it starts with
const pipe=(m,o,profile,tilt=0,n=9,how={})=>{const c=Math.cos(tilt),s=Math.sin(tilt),at=(u,w,y)=>[o[0]+u*c-w*s,o[1]+y,o[2]+(u*s+w*c)*39],ring=([u,r])=>[...Array(n)].map((_,k)=>{const a=(k+.5)*Math.PI*2/n;return at(u,Math.sin(a)*r,Math.cos(a)*r)})
 for(let j=0;j+1<profile.length;j++){const A=ring(profile[j]),B=ring(profile[j+1]);for(let k=0;k<n;k++){const i=(k+1)%n;if(profile[j+1][1]>.0005)m.face([A[k],B[k],B[i],A[i]],profile[j][2],{two:true,lay:'flat',...how});else m.face([A[k],B[k],A[i]],profile[j][2],{two:true,lay:'flat',...how})}}
 return at}
const fineOn=(m,fn)=>{const f=m.fine,c=m.cloth;m.fine=.62;m.cloth=false;try{fn()}finally{m.fine=f;m.cloth=c}}
// The launcher by itself, its tube through o and its mouth toward +x: as held in one's own eyes. c: its color
export const launcher=(c='apple',o=[0,0,0])=>m=>fineOn(m,()=>{
 const at=pipe(m,o,[[-.15,.036,'gold'],[-.125,.023,c],[-.07,.023,'lime'],[-.05,.023,c],[.02,.023,'lime'],[.04,.023,c],[.11,.023,'gold'],[.125,.027,'gold'],[.16,.031,'ink'],[.158,.026,'ink'],[.06,.02,'ink'],[.059,0,'ink']])
 pipe(m,o,[[-.149,.033,'ink'],[-.1,.018,'ink'],[-.099,0,'ink']])
 m.bar(at(.055,-.02,0),at(.05,-.058,0),'wood',2,1.5);m.bar(at(-.02,-.02,0),at(-.03,-.05,0),'wood',2,1.5) // two grips
 m.bar(at(.09,.024,0),at(.09,.043,0),'gold',3,.9);m.ball(...at(.09,.046,0),.0065,'glow') // the sight
 for(const s of [-1,1]){const [x,y,z]=at(-.015,0,s*.0245),p=[];for(let k=0;k<10;k++){const a=k*Math.PI/5,r=k%2?.0065:.015;p.push([x+Math.sin(a)*r,y,z+Math.cos(a)*r*39])}for(let k=0;k<10;k+=2)m.face([[x,y,z],p[(k+9)%10],p[k],p[(k+1)%10]],'glow',{two:true,lay:'flat',light:4})} // a star on each side
})
// The rocket, its middle at (0, 0), nose toward +x; tilt: how far the nose points up, in radians
export const rocket=(c='apple',tilt=0)=>m=>fineOn(m,()=>{
 const at=pipe(m,[0,0,0],[[-.07,.013,'ink'],[-.055,.018,c],[-.02,.018,'lime'],[-.004,.018,c],[.028,.018,'gold'],[.032,.025,'gold'],[.082,0,'gold']],tilt)
 for(let k=0;k<3;k++){const a=k*Math.PI*2/3+Math.PI/2,p=(u,r)=>at(u,Math.sin(a)*r,Math.cos(a)*r);m.face([p(-.028,.016),p(-.06,.016),p(-.08,.042),p(-.06,.042)],'sea',{two:true,lay:'flat',light:3})}
 pipe(m,[0,0,0],[[-.07,.011,'glow'],[-.09,.014,'flame'],[-.125,0,'flame']],tilt,6)
})
// A target of half a tile's radius under its balloon, the painted side toward -x; tilt: how far up whoever looks at it has to look
export const target=(tilt=0)=>m=>fineOn(m,()=>{
 const R=.5,rings=['apple','lime','apple','lime','apple'],l=[[.03,R,'wood'],[-.02,R,rings[0]]];rings.forEach((c,k)=>{if(k)l.push([-.02,R*(1-k*.2),c])});l.push([-.021,0,'apple'])
 pipe(m,[0,0,0],l,tilt,24,{bright:true})
 for(const s of [-1,1])m.bar([0,s*.3,16],[0,s*.05,29],'wood',2,1.2)
 m.box(-.05,-.06,.05,.06,28,31,'wood',{lay:'flat'});m.ball(0,0,41,.27,'gold',{squash:1.15})
})
// somebody as they are, with the launcher on the right shoulder: not a kind in the wardrobe, and nobody can keep it (clean)
const arms=new WeakMap()
export const armed=(L,c='apple')=>{let l=arms.get(L);if(!l)arms.set(L,l={});return l[c]??={...L,key:undefined,hand:'launcher',handC:c}}

// --- the model ----------------------------------------------------------------------------------------------
export const person=(L,pose=-1)=>m0=>{
 L={...usual,...L};if(L.trim=='none')L.trimC='lime';if(L.hair=='none'&&L.beard=='none')L.hairC='bark' // a color that is no part of nameOf must not show: hems wear the trim's, a baby the hair's
 const B={usual:[1,1],slim:[.84,1.02],stout:[1.3,.97],small:[.92,.8],tall:[1,1.14]}[L.build],at=m0.at.bind(m0),own=Object.hasOwn(m0,'at'),coarse=m0.fine;m0.fine=.62;m0.cloth=true
 m0.at=([x,y,z=0])=>at([x*B[0],y*B[0],z*B[1]]);const m=m0
 const walk=pose>=0&&pose<POSES,air=pose==POSES,ph=pose/POSES*Math.PI*2,a=walk?Math.sin(ph):0,up=walk?Math.abs(Math.cos(ph))*.35:0,hip=4.2+up,T=L.topC,long=L.top=='robe'||L.top=='dress',skirt=L.legs=='skirt'&&!long,grass=L.legs=='grass'&&!long,ringOf=(n,f,from=0,to=Math.PI*2)=>{for(let k=0;k<n;k++)f(from+(to-from)*k/n,k)}
 const hands=[]
 for(const s of [-1,1]){ // legs and arms swing against each other; a hand with something in it swings less
  const x=air?s*.03+.01:a*s*.05,z=air?1.2+(s>0?1:0):Math.max(0,Math.cos(ph)*(s>0?1:-1)*(walk?1:0))*.8,bare=L.legs=='shorts'||skirt||grass,wide=L.legs=='baggy'?3:2.1
  if(bare)m.bar([0,s*.018,hip],[x*.6,s*.018,z*.6+2.2],skirt||grass?L.skin:L.legsC,2,2.4),m.bar([x*.6,s*.018,z*.6+2.2],[x,s*.018,z+.4],L.skin,2,1.7)
  else m.bar([0,s*.018,hip],[x,s*.018,z+.4],long?L.skin:L.legsC,1,wide)
  if(L.shoes=='boots')m.bar([x*.75,s*.018,z+2],[x,s*.018,z+.3],L.shoesC,2,2.6)
  m.ball(x+.014,s*.019,z+.62,.0199,L.shoes=='none'||L.shoes=='sandals'?L.skin:L.shoesC,{squash:.7});if(L.shoes=='sandals'){m.box(x-.008,s*.019-.014,x+.033,s*.019+.014,z,z+.3,L.shoesC,flat);m.bar([x+.018,s*.019-.017,z+.5],[x+.018,s*.019+.017,z+1.1],L.shoesC,2,.7)}
  const aim=L.hand=='launcher',full=s>0&&L.hand!='none',arm=aim?s>0?.05:.052:air?.05:full?.05-a*s*.012:-x*.9,h=aim?s>0?7.35:7.5:air?9.4:full?5.6:5,sleeve=L.top=='vest'||L.top=='wrap'?L.skin:L.top=='overalls'?'lime':T,wideArm=L.top=='robe',y=aim?s>0?.062:.034:s*.053,e=aim?[s>0?.012:.04,s*.056,s>0?5.7+up:6+up]:[arm*.35,s*.05,6.3+up]
  m.bar([0,s*.036,7.6+up],e,sleeve,2,wideArm?2.3:L.top=='dress'?2.1:1.6);m.bar(e,[arm,y,h+up+(wideArm?.25:0)],L.top=='shirt'||L.top=='vest'||L.top=='overalls'||L.top=='dress'?L.skin:sleeve,2,wideArm?2.9:1.3);m.ball(arm,y,h+up,.013,L.skin);hands[s>0?1:0]=[arm,y,h+up]
 }
 // the body
 const low=long?1.3:L.top=='tunic'?3:L.top=='coat'?2.7:3.9,dress=L.top=='dress',r=dress?.043:long?.058:L.top=='tunic'||L.top=='coat'?.046:.038
 if(grass){m.tube(0,0,.038,4.4+up,5.1+up,L.legsC,{r2:.035,n:10,lay:'flat'});ringOf(14,(A,k)=>{const p=(q,R,z)=>[Math.cos(A+q)*R,Math.sin(A+q)*R,z+up],R=k%2?.062:.054;m.face([p(-.19,.036,5),p(.19,.036,5),p(.27,R,1.9+k%3*.35),p(-.23,R,2.1)],k%2?L.legsC:'thatch',{two:true,lay:'flat',light:k%2?2:3})})}
 if(skirt)m.tube(0,0,.056,1.8+up,5+up,L.legsC,{r2:.034,n:10,lay:'flat'});else if(!long)m.tube(0,0,.036,3.6+up,4.8+up,L.legsC,{r2:.036,n:8,lay:'flat'})
 if(L.top=='stripes')for(let k=0;k<5;k++)m.tube(0,0,.038-k*.0014,3.9+k*.84+up,3.9+(k+1)*.84+up,k%2?'lime':T,{r2:.0366-k*.0014,n:10,lay:'flat'})
 else if(dress){m.tube(0,0,.064,low+up,5+up,T,{r2:.034,n:12,lay:'flat'});m.tube(0,0,.034,5+up,8.1+up,T,{r2:.029,n:10,lay:'flat'});m.tube(0,0,.0655,low+up,low+.5+up,L.trimC,{r2:.063,n:12,lay:'flat'})}
 else if(L.top=='overalls'){m.tube(0,0,.036,5.4+up,8.1+up,'lime',{r2:.029,n:10,lay:'flat'});m.tube(0,0,.039,3.9+up,5.7+up,T,{r2:.0375,n:10,lay:'flat'});m.face([[.039,-.02,5.6+up],[.039,.02,5.6+up],[.036,.016,7.2+up],[.036,-.016,7.2+up]],T,{two:true,lay:'flat'});for(const q of [-1,1]){m.bar([.035,q*.015,7.1+up],[.012,q*.024,8.2+up],T,2,1);m.bar([.012,q*.024,8.2+up],[-.035,q*.012,5.6+up],T,2,1);m.face([[.0385,q*.0145-.004,6.8+up],[.0385,q*.0145+.004,6.8+up],[.0378,q*.0145+.004,7.15+up],[.0378,q*.0145-.004,7.15+up]],'gold',{two:true,lay:'flat',light:3})}}
 else if(L.top=='wrap'){m.tube(0,0,.034,5+up,8.1+up,L.skin,{r2:.028,n:10,lay:'flat'});m.tube(0,0,.046,3+up,6.4+up,T,{r2:.036,n:10,lay:'flat'});for(const q of [1,-1])m.face([[q*.037,-.02,6.3+up],[q*.036,.03,6.3+up],[q*.012,.033,8.2+up],[q*.022,.012,8.2+up]],T,{two:true,lay:'flat',light:3})}
 else if(L.top=='poncho'){m.tube(0,0,.038,3.9+up,8+up,'lime',{r2:.03,n:8,lay:'flat'});const R=z=>.074-(z-4.4)*.0118;for(const [z,q,k] of [[4.4,5,L.trimC],[5,5.7,T],[5.7,6.1,L.trimC],[6.1,8.2,T]])m.tube(0,0,R(z),z+up,q+up,k,{r2:R(q),n:10,lay:'flat'})}
 else m.tube(0,0,r,low+up,8.1+up,T,{r2:.029,n:10,lay:'flat'})
 if(L.top=='robe'){const K=L.trimC==T?'gold':L.trimC;for(const q of [-1,1])m.bar([.021,q*.021,8.15+up],[.046,q*-.012,5.4+up],K,3,q>0?1.3:1.2);m.tube(0,0,.0595,low+up,low+.45+up,K,{r2:.0582,n:10,lay:'flat'})}
 if(L.top=='vest'){m.tube(0,0,.03,7.9+up,8.25+up,'lime',{n:8,lay:'flat'});m.face([[.0385,-.007,4.2+up],[.0385,.007,4.2+up],[.034,.014,8+up],[.034,-.014,8+up]],'lime',{two:true,lay:'flat'})}
 if(L.top=='coat')m.bar([.0465,0,3+up],[.031,0,7.8+up],L.trim=='buttons'?L.trimC:'ink',1,.6)
 const waist=.0405+(r-.038)*.55
 if(L.trim=='belt'||L.trim=='apron'){m.tube(0,0,waist,4.7+up,5.3+up,L.trimC,{n:10,lay:'flat'});if(L.trim=='belt')m.box(waist-.006,-.008,waist+.004,.008,4.6+up,5.4+up,'gold',flat)}
 if(L.trim=='sash'){m.tube(0,0,waist,4.5+up,5.5+up,L.trimC,{n:10,lay:'flat'});m.bar([.02,.036,5+up],[.026,.05,2.8+up],L.trimC,2,1.6)}
 if(L.trim=='apron'){const q=.014+Math.max(waist,r*.96);m.face([[q,-.03,2.2+up],[q,.03,2.2+up],[waist+.004,.028,5+up],[waist+.004,-.028,5+up]],L.trimC,{two:true,lay:'flat'});m.face([[waist+.002,-.018,5+up],[waist+.002,.018,5+up],[.036,.016,7.4+up],[.036,-.016,7.4+up]],L.trimC,{two:true,lay:'flat'})}
 if(L.trim=='collar')m.tube(0,0,.04,7.5+up,8.2+up,L.trimC,{r2:.028,n:10,lay:'flat'})
 if(L.trim=='fur')m.ball(0,0,7.9+up,.046,L.trimC,{squash:.42,rough:.6})
 if(L.trim=='beads')for(let k=0;k<6;k++){const A=-1.35+k*2.7/5;m.ball(Math.cos(A)*.0365,Math.sin(A)*.034,7.75-Math.cos(A)*1.05+up,.0085,k%3==1?'gold':k%3?'lime':L.trimC)}
 if(L.trim=='scarf'){m.tube(0,0,.039,7.45+up,8.45+up,L.trimC,{r2:.036,n:10,lay:'flat'});m.face([[.036,.012,7.9+up],[.034,.028,7.9+up],[.049,.034,5.2+up],[.052,.014,5.2+up]],L.trimC,{two:true,lay:'flat',light:3})}
 if(L.trim=='buttons'&&L.top!='coat')for(const z of [5.2,6.3,7.4])m.ball(.036+(5.2-z)*-.001,0,z+up,.006,L.trimC)
 // the head: eyes, a nose, cheeks
 const H=9.55+up;m.ball(0,0,H,.04,L.skin);m.ball(.04,0,H-.15,.0075,L.skin);for(const s of [-1,1]){m.ball(.0365,s*.0155,H+.15,.0055,'ink',{squash:1.35});m.ball(.0312,s*.0225,H-.42,.0062,'rose',{squash:.7})}
 // hair and beard
 const C=L.hairC,covered=['hood','horns','scarf','helm','turban','fur','bonnet'].includes(L.hat),open=['none','feather','crown','flowers','leaves','ears'].includes(L.hat)
 if(L.hair!='none'){
  if(!covered){m.ball(-.009,0,H+.42,.041,C,{squash:open?.96:.7});if(open&&L.hair!='curls')m.ball(.008,.006,H+1.05,.028,C,{squash:.62})}
  if(L.hair=='short'){m.ball(-.012,0,H-.05,.0385,C);for(const s of [-1,1])m.ball(.006,s*.037,H+.1,.0075,C,{squash:1.5})}
  if(L.hair=='long'){m.ball(-.026,0,H-.9,.034,C,{squash:1.5});for(const s of [-1,1])m.ball(-.006,s*.036,H-.7,.016,C,{squash:2})}
  if(L.hair=='bun'&&L.hat!='hood')m.ball(-.04,0,H+1,.02,C)
  if(L.hair=='braids')for(const s of [-1,1])for(let k=0;k<3;k++)m.ball(-.002+k*.005,s*(.038+k*.0013),H-.35-k*.85,[.0145,.013,.0089][k],C,{squash:1.35})
  if(L.hair=='curls'){for(let k=0;k<6;k++){const b=k*.82+1.09;m.ball(-.008+Math.cos(b)*.027,Math.sin(b)*.0285,H+[.85,.05,.6][k<3?k:5-k],.0199,C)}m.ball(.012,.004,H+1.25,.0199,C,{squash:.9})}
  if(L.hair=='tail'){m.ball(-.044,0,H+.5,.013,C);m.bar([-.048,0,H+.4],[-.062-a*.008,0,H-2.1],C,2,1.7)}
  if(L.hair=='bob'){m.ball(-.02,0,H-.45,.037,C,{squash:1.05});for(const s of [-1,1])m.ball(-.001,s*.034,H-.45,.0185,C,{squash:1.35})}
  if(L.hair=='topknot'&&open){m.tube(-.008,0,.0125,H+1.2,H+1.85,L.trimC,{r2:.009,n:6,lay:'flat'});m.ball(-.008,0,H+2.25,.019,C);m.ball(-.012,0,H-.05,.0385,C)}
  if(L.hair=='locks'){m.ball(-.024,0,H-.2,.0299,C,{squash:1.15});ringOf(10,(A,k)=>m.bar([Math.cos(A)*.035,Math.sin(A)*.037,H+.4],[Math.cos(A)*.042-.004,Math.sin(A)*.043,H-1.7-k%3*.55],C,k%2+1,.85),1.3,5.4)}
  if(L.hair=='crest'&&L.hat=='none')for(let k=0;k<5;k++)m.ball(.03-k*.017,0,H+1.55-Math.abs(k-1.6)*.22,.0145,C,{squash:1.5})
 }
 if(L.beard=='short')m.ball(.017,0,H-.85,.026,C,{squash:.8});if(L.beard=='long'){m.ball(.018,0,H-.9,.026,C);m.ball(.03,0,H-2,.02,C,{squash:1.7})}
 if(L.beard=='braided'){m.ball(.018,0,H-.85,.025,C,{squash:.8});for(let k=0;k<2;k++)m.ball(.034,0,H-1.65-k*.85,.0115-k*.0027,C,{squash:1.25});m.ball(.034,0,H-3.2,.006,'gold')}
 if(L.beard=='goatee')m.ball(.033,0,H-1.35,.0125,C,{squash:1.5});if(L.beard=='full'){m.ball(.015,0,H-.95,.0299,C,{squash:.95});m.ball(.022,0,H-1.7,.025,C,{squash:.95})}
 if(L.beard!='none')for(const s of [-1,1])m.bar([.04,s*.002,H-.42],[.034,s*.017,H-.7],C,2,.9)
 // the hat
 const c=L.hatC,h=H+.7;m.cloth=!['straw','cone','horns','crown','helm','leaves','lamp'].includes(L.hat)
 if(L.hat=='cap'){m.ball(-.004,0,h+.1,.043,c,{squash:.72});m.box(.022,-.026,.06,.026,h+.1,h+.45,c,flat)}
 if(L.hat=='straw'){m.tube(0,0,.08,h,h+.35,c,{r2:.076,n:14,lay:'flat'});m.tube(0,0,.042,h+.3,h+1.7,c,{r2:.032,n:10,lay:'flat'});m.tube(0,0,.0428,h+.35,h+.75,L.trimC,{r2:.041,n:10,lay:'flat'})}
 if(L.hat=='top'){m.tube(0,0,.06,h,h+.3,c,{n:12,lay:'flat'});m.tube(0,0,.037,h+.2,h+2.9,c,{r2:.039,n:10,lay:'flat'});m.tube(0,0,.0385,h+.3,h+.8,L.trimC,{n:10,lay:'flat'})}
 if(L.hat=='hood'){m.ball(-.012,0,H+.25,.047,c,{squash:1.02});m.ball(-.05,0,H+.2,.018,c);m.tube(0,0,.05,7.3+up,8.6+up,c,{r2:.036,n:10,lay:'flat'});m.ball(.014,0,H,.036,L.skin);for(const s of [-1,1])m.ball(.0465,s*.0145,H+.2,.0058,'ink')}
 if(L.hat=='beanie'){m.ball(-.003,0,h+.15,.043,c,{squash:.95});m.tube(0,0,.0435,h-.45,h+.2,'lime',{n:12,lay:'flat'});m.ball(-.003,0,h+2,.014,'lime',{rough:.5})}
 if(L.hat=='horns'){m.ball(0,0,h-.05,.045,c,{squash:.85});m.tube(0,0,.0465,h-.5,h,'gold',{n:12,lay:'flat'});for(const s of [-1,1]){m.bar([0,s*.038,h+.25],[0,s*.056,h+.5],'lime',3,2);m.bar([0,s*.054,h+.45],[0,s*.069,h+1.2],'lime',3,1.6);m.bar([0,s*.0685,h+1.1],[.004,s*.071,h+2.1],'lime',4,1.15);m.bar([.004,s*.071,h+2],[.01,s*.067,h+2.9],'lime',4,.7)}}
 if(L.hat=='cone'){m.tube(0,0,.082,h-.15,h+1.9,c,{r2:.004,n:14,lay:'flat'});m.tube(0,0,.083,h-.35,h-.1,c,{n:14,lay:'flat'})}
 if(L.hat=='scarf'){m.ball(-.009,0,H+.38,.0445,c,{squash:.95});m.ball(-.05,0,H-.3,.014,c);m.face([[-.05,-.012,H-.3],[-.05,.012,H-.3],[-.066,.02,H-2],[-.066,-.02,H-2]],c,{two:true,lay:'flat'})}
 if(L.hat=='beret'){m.ball(-.006,.01,h+.55,.052,c,{squash:.42});m.ball(-.006,.01,h+1.35,.006,c)}
 if(L.hat=='tricorn'){for(let k=0;k<3;k++){const A=k*Math.PI*2/3,D=A+Math.PI*2/3,p=(q,R)=>[Math.cos(q)*R,Math.sin(q)*R];m.face([[...p(A,.085),h+.3],[...p(D,.085),h+.3],[...p(D-.45,.05),h+1.7],[...p(A+.45,.05),h+1.7]],c,{two:true,lay:'flat'});m.bar([...p(A+.45,.05),h+1.7],[...p(D-.45,.05),h+1.7],'gold',3,.8)}m.tube(0,0,.04,h,h+1.4,c,{r2:.034,n:10,lay:'flat'})}
 if(L.hat=='feather'){m.tube(0,0,.0425,H+.3,H+.85,c,{n:12,lay:'flat'});for(const [y,t,q] of [[.02,0,'lime'],[.004,-.5,c]]){const p=(d,z)=>[-.04-d*.4-z*.007,y+d*.35,H+.5+z+t];m.face([p(0,0),p(.016,1.1),p(.018,2.4),p(0,3.9),p(-.016,2.6),p(-.014,1.2)],q,{two:true,lay:'flat',light:3});m.bar(p(0,-.2),p(0,3.4),'wood',2,.5)}}
 if(L.hat=='crown'){m.tube(0,0,.038,h+.2,h+1,c,{r2:.041,n:10,lay:'flat'});for(let k=0;k<5;k++){const A=k*Math.PI*.4;const p=(q,R,z)=>[Math.cos(A+q)*R,Math.sin(A+q)*R,h+z];m.face([p(-.6,.041,.9),p(.6,.041,.9),p(0,.044,2.1)],c,{two:true,lay:'flat',light:3});m.ball(Math.cos(A)*.043,Math.sin(A)*.043,h+2,.007,k%2?'apple':'glow')}}
 if(L.hat=='flowers')for(let k=0;k<8;k++){const A=k*Math.PI/4;m.ball(Math.cos(A)*.039-.003,Math.sin(A)*.039,H+.95,k%2?.0135:.0089,k%2?c:k%4?'glow':'leaf')}
 if(L.hat=='round'){m.tube(0,0,.0425,h-.2,h+1.45,c,{r2:.039,n:12,lay:'flat'});m.tube(0,0,.0435,h-.3,h+.25,L.trimC,{n:12,lay:'flat'});m.ball(0,0,h+1.65,.0085,L.trimC)}
 if(L.hat=='turban'){m.ball(-.004,0,h+.25,.05,c,{squash:.6});m.ball(-.004,.006,h+.95,.045,c,{squash:.55});m.ball(-.006,0,h+1.6,.03,c,{squash:.6});m.ball(.044,0,h+.75,.009,L.trimC)}
 if(L.hat=='helm'){m.ball(0,0,h-.05,.045,c,{squash:.95});m.tube(0,0,.0465,h-.5,h,'gold',{n:12,lay:'flat'});m.bar([.047,0,h],[.0475,0,H-.55],'gold',3,1);m.bar([-.047,0,h],[.047,0,h],'gold',2,.8);m.tube(0,0,.008,h+1.6,h+2.4,'gold',{r2:.002,n:6,lay:'flat'})}
 if(L.hat=='fur'){m.tube(0,0,.046,h+.4,h+1.7,L.trimC,{r2:.036,n:10,lay:'flat'});m.ball(0,0,h+.2,.058,c,{squash:.38,rough:.7})}
 if(L.hat=='cook'){m.tube(0,0,.041,h-.2,h+1.2,c,{r2:.042,n:12,lay:'flat'});m.ball(0,0,h+1.9,.05,c,{squash:.6,rough:.35});m.ball(-.012,.012,h+2.4,.034,c,{squash:.6})}
 if(L.hat=='leaves')ringOf(12,(A,k)=>{const p=(q,R,z)=>[Math.cos(A+q)*R,Math.sin(A+q)*R,H+z];m.face([p(-.3,.0405,.45),p(.3,.0405,.45),p(.16,.056,1.9),p(0,.066,2.9-k%2*.6),p(-.16,.056,1.9)],k%2?'leaf':c,{two:true,lay:'flat',light:3})})
 if(L.hat=='ears'){for(const s of [-1,1]){m.tube(-.002,s*.024,.015,H+1.15,H+2.7,c,{r2:.001,n:4,lay:'flat'});m.tube(.006,s*.024,.008,H+1.3,H+2.3,'rose',{r2:.001,n:4,lay:'flat'})}m.tube(0,0,.0425,H+.75,H+1,c,{r2:.04,n:12,lay:'flat'})}
 if(L.hat=='bonnet'){m.ball(-.008,0,H+.4,.044,c,{squash:.98});m.ball(-.034,0,H-.7,.02,c);const p=(q,R,x)=>[x,Math.sin(q)*R,H+.25+Math.cos(q)*R*39];for(let k=0;k<8;k++){const A=-2.1+k*.525,D=A+.525;m.face([p(A,.042,.008),p(D,.042,.008),p(D,.059,.05),p(A,.059,.05)],c,{two:true,lay:'flat',light:3})}for(const s of [-1,1])m.bar([.012,s*.036,H-.7],[.026,s*.003,H-1.75],L.trimC,2,1)}
 if(L.hat=='plume'){m.tube(0,0,.08,h,h+.35,c,{r2:.077,n:14,lay:'flat'});m.tube(0,0,.042,h+.3,h+1.75,c,{r2:.037,n:10,lay:'flat'});m.tube(0,0,.0432,h+.35,h+.8,L.trimC,{r2:.042,n:10,lay:'flat'});const q=[[.03,.8,.35],[0,2.2,.85],[-.045,3.1,1],[-.09,2.7,.85],[-.115,1.5,.2]];for(let k=0;k<4;k++){const [a0,b0,w0]=q[k],[a1,b1,w1]=q[k+1];m.face([[a0,.045,h+b0-w0],[a1,.05,h+b1-w1],[a1,.056,h+b1+w1],[a0,.05,h+b0+w0]],'lime',{two:true,lay:'flat',light:k%2?2:3})}}
 if(L.hat=='lamp'){m.ball(-.002,0,h+.05,.0445,c,{squash:.88});m.tube(0,0,.052,h-.15,h+.15,c,{r2:.05,n:12,lay:'flat'});m.box(.034,-.012,.05,.012,h+.45,h+1.45,'gold',flat);m.ball(.053,0,h+.95,.0125,'glow')}
 if(L.hat=='oilskin'){m.tube(-.008,0,.074,h-.75,h+.15,c,{r2:.045,n:12,lay:'flat'});m.ball(-.004,0,h+.2,.0435,c,{squash:.85});m.face([[-.055,-.036,h-.2],[-.055,.036,h-.2],[-.09,.03,h-2.1],[-.09,-.03,h-2.1]],c,{two:true,lay:'flat'})}
 // what is carried
 m.cloth=['flag','parasol','fan','book','purse','scroll'].includes(L.hand)
 const [hx,hy,hz]=hands[1],K=L.handC,pole=(z0,z1,mat='wood')=>m.bar([hx+.004,hy+.006,z0],[hx+.004,hy+.006,z1],mat,2,.85),px=hx+.004,py=hy+.006
 if(L.hand=='launcher')launcher(K,[0,.0655,9.35+up])(m)
 if(L.hand=='staff'){pole(.2,12);m.ball(px,py,12.2,.013,K)}
 if(L.hand=='fork'){pole(.3,11);m.bar([px,py-.02,11],[px,py+.02,11],'slate',2,1);for(const s of [-1,0,1])m.bar([px,py+s*.02,11],[px,py+s*.02,13],'slate',3,.9)}
 if(L.hand=='axe'){m.bar([hx-.03,py,hz-.4],[hx+.06,py,hz+2.4],'wood',2,1.2);m.face([[hx+.03,py,hz+2.4],[hx+.056,py,hz+1.3],[hx+.092,py,hz+1.9],[hx+.07,py,hz+3.7]],'slate',{two:true,lay:'flat',light:3})}
 if(L.hand=='hammer'){m.bar([hx,py,hz-.6],[hx+.03,py,hz+2.4],'wood',2,1.2);m.box(hx+.008,py-.013,hx+.056,py+.013,hz+2.1,hz+3.4,'slate',flat)}
 if(L.hand=='lantern'){m.bar([hx,py,hz],[hx+.012,py,hz-.7],'ink',2,.7);m.box(hx,py-.013,hx+.026,py+.013,hz-2.7,hz-1,'glow',flat);m.box(hx-.003,py-.016,hx+.029,py+.016,hz-1,hz-.6,K,flat);m.box(hx-.003,py-.016,hx+.029,py+.016,hz-3,hz-2.7,K,flat)}
 if(L.hand=='basket'){m.tube(hx+.02,py,.03,hz-2.9,hz-1.4,'thatch',{r2:.036,n:10,lay:'flat'});for(const s of [-1,1])m.bar([hx+.02+s*.034,py,hz-1.4],[hx+.004,py,hz],'wood',2,.8);for(const [u,v] of [[-.012,-.008],[.004,.015],[.013,-.009]])m.ball(hx+.02+u,py+v,hz-1.25,.0165,K)}
 if(L.hand=='fish'){m.ball(hx+.008,py,hz-1.7,.018,K,{squash:2.1});m.face([[hx+.008,py,hz-3],[hx-.012,py,hz-4.1],[hx+.028,py,hz-4.1]],K,{two:true,lay:'flat'})}
 if(L.hand=='mug'){m.tube(hx+.016,py,.014,hz-.5,hz+.9,'wood',{n:8,lay:'flat'});m.ball(hx+.016,py,hz+.95,.015,'lime',{squash:.5})}
 if(L.hand=='flag'){pole(hz-1,13.6);m.face([[px,py,13.4],[px-.1,py+.008,12.9],[px-.1,py-.004,10.7],[px,py,10.9]],K,{two:true,lay:'flat'})}
 if(L.hand=='parasol'){pole(hz-.6,13.6);for(let k=0;k<10;k++){const A=k*Math.PI/5,D=A+Math.PI/5;m.face([[px,py,15],[px+Math.cos(A)*.12,py+Math.sin(A)*.12,13],[px+Math.cos(D)*.12,py+Math.sin(D)*.12,13]],k%2?'lime':K,{two:true,lay:'flat'})}}
 if(L.hand=='spear'){pole(.2,12.6);m.face([[px,py-.014,12.6],[px,py,12],[px,py+.014,12.6],[px,py,15]],'slate',{two:true,lay:'flat',light:3});m.face([[px-.013,py,12.6],[px,py,12],[px+.013,py,12.6],[px,py,15]],'slate',{two:true,lay:'flat',light:2});m.tube(px,py,.0125,11.3,12,K,{r2:.008,n:6,lay:'flat'})}
 if(L.hand=='broom'){pole(1.8,11);m.tube(px,py,.03,.1,2.3,'thatch',{r2:.013,n:8,lay:'flat'});m.tube(px,py,.0165,2,2.6,K,{r2:.012,n:8,lay:'flat'})}
 if(L.hand=='bucket'){const x=hx+.01;m.tube(x,py,.023,hz-3.3,hz-1.3,'wood',{r2:.029,n:10,lay:'flat',top:'sea'});m.tube(x,py,.0275,hz-2.2,hz-1.8,K,{r2:.0285,n:10,lay:'flat'});for(const s of [-1,1])m.bar([x+s*.027,py,hz-1.35],[hx+.002,py,hz+.05],'slate',2,.6)}
 if(L.hand=='book'){m.box(hx+.002,py-.03,hx+.02,py+.018,hz-.6,hz+1.8,K,flat);m.box(hx+.0045,py-.0315,hx+.0175,py+.0145,hz-.4,hz+1.95,'lime',flat);m.box(hx+.0195,py-.012,hx+.0215,py+.002,hz+.3,hz+.95,'gold',flat)}
 if(L.hand=='fan')for(let k=0;k<7;k++){const p=(q,R)=>{const A=-1.25+q*2.5/7;return [px+.014,py-.004+Math.sin(A)*R,hz+.2+Math.cos(A)*R*39]};m.face([p(k+.5,.004),p(k,.062),p(k+1,.062)],k%2?'lime':K,{two:true,lay:'flat',light:3})}
 if(L.hand=='lute'){m.ball(.062,.018,5.4+up,.0299,'wood',{squash:.95});m.ball(.085,.018,5.4+up,.0095,'ink');m.bar([.068,.004,5.9+up],[.066,-.078,8.6+up],'wood',3,1.1);m.bar([.066,-.076,8.5+up],[.056,-.09,9.2+up],K,2,1.4)}
 if(L.hand=='drum'){m.tube(.078,0,.034,4.3+up,6.5+up,K,{n:12,lay:'flat',top:'lime'});for(const z of [4.3,6.1])m.tube(.078,0,.0355,z+up,z+.4+up,'wood',{n:12,lay:'flat',top:null});for(const s of [-1,1]){m.bar([.05,s*.03,6.3+up],[.012,s*.024,8.2+up],'wood',1,.7);m.bar([.045,s*.05,7+up],[.085,s*.012,6.8+up],'thatch',3,.7)}}
 if(L.hand=='pick'){const x=hx+.03,z=hz+5.4;m.bar([hx-.012,py,hz-1.6],[x,py,z+.5],'wood',2,1.2);for(const q of [-1,1]){m.bar([x,py,z],[x+q*.05,py,z-.35],'slate',3,1.8);m.bar([x+q*.048,py,z-.33],[x+q*.095,py,z-1.7],'slate',3,1.1)}m.bar([x-.002,py,z-.9],[x,py,z-.3],K,2,1.7)}
 if(L.hand=='rod'){const x=hx+.15;m.bar([hx-.03,py,hz-1.3],[hx+.05,py,hz+2.9],'wood',2,1.2);m.bar([hx+.05,py,hz+2.9],[x,py,14.2],'wood',3,.75);m.bar([x,py,14.2],[x+.012,py,7.4],'lime',4,.4);m.ball(x+.012,py,7.1,.0115,K);m.ball(hx+.012,py-.014,hz+.8,.0115,K)}
 if(L.hand=='bread'){m.box(hx-.012,py-.058,hx+.062,py+.026,hz-.1,hz+.3,'wood',flat);for(const [u,v,r] of [[.004,-.034,.0195],[.04,-.034,.0195],[.022,.002,.0199]])m.ball(hx+u,py+v,hz+.75,r,K,{squash:.75});m.ball(hx+.024,py-.022,hz+1.65,.0199,K,{squash:.75})}
 if(L.hand=='yarn'){m.bar([px,py,hz-1.6],[px+.01,py,hz+3.2],'wood',2,1);m.ball(px+.014,py,hz+4.3,.0299,K,{squash:1.35});m.tube(px+.013,py,.02,hz+3.1,hz+3.6,'lime',{r2:.022,n:8,lay:'flat'});m.bar([px+.03,py,hz+3.4],[px+.05,py-.03,hz-1.2],K,3,.5);m.ball(px+.05,py-.03,hz-1.6,.0115,K,{squash:1.4})}
 if(L.hand=='scythe'){pole(.2,12.4);m.bar([px,py,8.2],[px+.03,py,8.4],'wood',2,.9);const q=[[0,12.3,.55],[.05,12.75,.6],[.1,12.1,.45],[.14,10.6,.05]];for(let k=0;k<3;k++){const [a0,b0,w0]=q[k],[a1,b1,w1]=q[k+1];m.face([[px+a0,py,b0-w0],[px+a1,py,b1-w1],[px+a1,py,b1+w1],[px+a0,py,b0+w0]],'slate',{two:true,lay:'flat',light:3})}m.tube(px,py,.011,11.4,11.9,K,{n:6,lay:'flat'})}
 if(L.hand=='saw'){m.box(hx-.022,py-.008,hx+.012,py+.008,hz-.9,hz+.9,K,flat);m.face([[hx+.01,py,hz-.85],[hx+.15,py,hz+1.1],[hx+.15,py,hz+1.8],[hx+.01,py,hz+1]],'slate',{two:true,lay:'flat',light:3});for(let k=0;k<6;k++){const a0=.016+k*.022,z=hz-.77+k*.307;m.face([[hx+a0,py,z],[hx+a0+.022,py,z+.307],[hx+a0+.011,py,z-.5]],'slate',{two:true,lay:'flat',light:2})}}
 if(L.hand=='cane'){pole(.2,hz+.7,'ink');m.ball(px,py,hz+1,.0115,K)}
 if(L.hand=='purse'){m.ball(hx+.008,py,hz-2.1,.0245,K,{squash:1.1});m.tube(hx+.008,py,.011,hz-1.3,hz-.7,'gold',{n:8,lay:'flat'});m.tube(hx+.008,py,.009,hz-.7,hz-.1,K,{r2:.017,n:8,lay:'flat'})}
 if(L.hand=='scroll'){const x=hx+.02,f=(y0,y1,z0,z1,mat,d)=>m.face([[x+d,y0,z0],[x+d,y1,z0],[x+d,y1,z1],[x+d,y0,z1]],mat,{two:true,lay:'flat',light:4});f(py-.05,py+.028,hz-1.8,hz+2.2,'lime',0);for(const z of [-.9,0,.9])f(py-.038,py+(z?.016:-.004),hz+z,hz+z+.25,'ink',.0015);for(const z of [-1.9,2.3])m.bar([x,py-.058,hz+z],[x,py+.036,hz+z],K,3,1.4)}
 if(L.hand=='tongs'){for(const s of [-1,1]){m.bar([hx-.02,py+s*.011,hz-.7],[hx+.045,py+s*.002,hz+.6],K,2,.9);m.bar([hx+.045,py+s*.002,hz+.6],[hx+.1,py+s*.009,hz+1.5],'slate',3,.9)}m.box(hx+.088,py-.013,hx+.135,py+.013,hz+1.1,hz+2.2,'ember',flat);m.box(hx+.1,py-.008,hx+.125,py+.008,hz+2.2,hz+2.5,'flame',flat)}
 // and what is worn on the back
 const Q=L.backC;m.cloth=['cape','cat','parrot','baby','wings','net','cloth','sack'].includes(L.back)
 if(L.back=='cape'){const w=walk?.012+Math.abs(a)*.012:0,z0=1.6+up;for(let k=0;k<4;k++){const y=[-.052,-.026,0,.026,.052],b=v=>-.062-w+v*v*6;m.face([[b(y[k]),y[k],z0],[b(y[k+1]),y[k+1],z0],[-.031+y[k+1]*y[k+1]*8,y[k+1]*.62,8+up],[-.031+y[k]*y[k]*8,y[k]*.62,8+up]],Q,{two:true,lay:'flat'})}m.tube(0,0,.037,7.6+up,8.25+up,Q,{r2:.031,n:10,lay:'flat'})}
 if(L.back=='satchel'){m.bar([.03,-.026,7.7+up],[.034,.03,4.6+up],'wood',1,.9);m.bar([-.03,-.026,7.7+up],[-.034,.03,4.6+up],'wood',1,.9);m.box(-.026,.036,.026,.062,2.9+up,4.9+up,Q,flat);m.box(-.028,.034,.028,.065,4.2+up,5+up,'wood',flat)}
 if(L.back=='pack'){m.box(-.078,-.03,-.034,.03,4.2+up,7.8+up,Q,flat);m.bar([-.056,-.036,8.3+up],[-.056,.036,8.3+up],'thatch',3,2.6);for(const s of [-1,1])m.bar([-.034,s*.022,7.6+up],[.033,s*.022,7.2+up],'wood',1,1)}
 if(L.back=='shield'){const ring=(R,x,mat,l)=>m.face([...Array(14)].map((_,k)=>{const A=k*Math.PI/7;return [x,Math.cos(A)*R,6.1+up+Math.sin(A)*R*39]}),mat,{two:true,lay:'flat',light:l});ring(.066,-.046,'wood',1);ring(.058,-.05,Q,2);ring(.03,-.053,'lime',2);ring(.012,-.056,'gold',3)}
 if(L.back=='bow'){for(let k=0;k<6;k++){const p=t=>{const A=-1.2+t*2.4;return [-.05,Math.sin(A)*.085+Math.cos(A)*.02-.02,6.4+up+Math.sin(A)*3-Math.cos(A)*2.2]};m.bar(p(k/6),p((k+1)/6),'wood',2,1.3)}m.tube(-.05,.024,.016,4.4+up,8+up,Q,{n:8,lay:'flat'});for(const s of [-1,1])m.bar([-.05,.024+s*.006,8+up],[-.05,.026+s*.01,9.3+up],'lime',3,.8)}
 if(L.back=='cat'){const y=-.05,z=8.4+up;m.ball(-.012,y,z+.3,.02,Q,{squash:1.05});m.ball(.01,y,z+1.2,.0165,Q);for(const s of [-1,1]){m.bar([.008,y+s*.009,z+1.6],[.006,y+s*.012,z+2.3],Q,2,1);m.ball(.0245,y+s*.006,z+1.35,.0036,'ink')}m.bar([-.03,y,z],[-.05,y-.006,z-1.6-a*.3],Q,2,1.1)}
 if(L.back=='parrot'){const y=-.05,z=8.2+up;m.ball(-.004,y,z+.75,.0165,Q,{squash:1.4});m.ball(.004,y,z+1.95,.0125,Q);m.ball(.0165,y,z+1.85,.0062,'gold');m.ball(.011,y+.009,z+2.1,.003,'ink');m.bar([-.012,y,z+.2],[-.036,y,z-1.5],'sea',3,1.4)}
 if(L.back=='basket'){m.tube(-.074,0,.03,3.9+up,7.6+up,'thatch',{r2:.042,n:10,lay:'flat'});m.tube(-.074,0,.0435,7.3+up,7.8+up,'wood',{n:10,lay:'flat',top:null});for(const [x,y] of [[-.09,-.012],[-.06,-.012],[-.075,.016]])m.ball(x,y,7.9+up,.0199,Q);for(const s of [-1,1])m.bar([-.036,s*.022,7.4+up],[.032,s*.022,7.3+up],'wood',1,.9)}
 if(L.back=='wood'){for(const [x,z,y] of [[-.05,4.6,0],[-.074,4.7,.008],[-.062,5.45,-.006],[-.05,6.2,.006],[-.076,6.1,-.004]])m.bar([x,-.066+y,z+up],[x,.066+y,z+.1+up],z>5?'earth':'wood',2,1.7);for(const y of [-.03,.03]){m.tube(-.063,y,.026,4.1+up,6.8+up,Q,{n:4,lay:'flat',r2:.026});m.bar([-.034,y*.8,7+up],[.033,y*.8,7.2+up],Q,1,.8)}}
 if(L.back=='baby'){m.ball(-.052,0,6+up,.0299,Q,{squash:1.2});m.ball(-.056,0,7.75+up,.0235,L.skin);m.ball(-.059,0,8.2+up,.0199,L.hairC,{squash:.8});for(const s of [-1,1])m.face([[-.0795,s*.0085-.003,7.55+up],[-.0795,s*.0085+.003,7.55+up],[-.0795,s*.0085+.003,7.85+up],[-.0795,s*.0085-.003,7.85+up]],'ink',{two:true,lay:'flat'});m.bar([.03,-.026,7.7+up],[.034,.03,5+up],Q,2,1.3);m.bar([.03,.026,7.7+up],[.034,-.03,5+up],Q,3,1.3)}
 if(L.back=='wings')for(const s of [-1,1]){const f=a*.01,p=(y,z,x=0)=>[-.036-x-y*.35-f,s*(.012+y),z+up];m.face([p(0,7.6),p(.045,9.6),p(.1,10.2),p(.088,8.6),p(.05,7.2),p(.008,6.4)],Q,{two:true,lay:'flat',light:3});m.face([p(.004,6.9,.004),p(.05,7.6,.004),p(.078,7),p(.066,5.6),p(.036,4.6),p(.012,5.2)],'lime',{two:true,lay:'flat',light:3})}
 if(L.back=='net'){const y=[-.056,-.019,.019,.056],q=(u,v)=>[-.037-Math.sin(v*2.6)*.03,u*(.55+v*.45),8+up-v*5.6];for(let k=0;k<3;k++)m.face([q(y[k],1),q(y[k+1],1),q(y[k+1],.05),q(y[k],.05)],Q,{two:true,lay:'flat',light:k%2+1});const o=(u,v)=>{const p=q(u,v);p[0]-=.007;return p};for(const s of [-1,1])for(const u of [-.05,0,.05])m.bar(o(u*s-.014*s,.1),o(u*s+.02*s,.95),'lime',3,.5);for(const u of y)m.ball(q(u,1)[0],u,2.5+up,.0115,'gold')}
 if(L.back=='cloth'){m.bar([-.054,-.082,5+up],[-.054,.078,7+up],Q,2,3.6);m.bar([-.066,-.076,7.2+up],[-.066,.08,8.4+up],'lime',3,3);for(const y of [-.034,.03])m.tube(-.056,y,.034,6.1+y*20+up,6.5+y*20+up,'wood',{n:8,lay:'flat'});m.bar([.03,-.026,7.7+up],[.036,.028,5+up],'wood',2,.9)}
 if(L.back=='sack'){m.ball(-.068,0,5.9+up,.045,Q,{squash:1.15,rough:.2});m.tube(-.056,0,.013,7.8+up,8.4+up,'wood',{n:8,lay:'flat'});m.tube(-.055,0,.013,8.4+up,9.3+up,Q,{r2:.024,n:8,lay:'flat'});m.bar([-.045,.02,8.1+up],[.032,.028,7.3+up],Q,2,1)}
 m0.cloth=false;m0.fine=coarse;if(own)m0.at=at;else delete m0.at
}

// --- the townsfolk --------------------------------------------------------------------------------------------
// every people's outfits by the walkers' callings (life.mjs), each one a slot people can fill with their own:
// '<people>/<calling>/<number>', or a trade in the calling's place. Houses count 0, 1, 2 … through a list, so
// neighbours in it stand side by side: let hat, color and what they carry differ. A number keeps its look (people's own
// stand in for it): add at the end only. tools/check-people.mjs looks after all this. O('hat:color top:color …'): what is not named stays usual
const O=t=>{const L={...usual};for(const w of t.split(' ')){const [k,v,c]=w.split(':');if(k=='skin'||k=='build'||k=='beard')L[k]=v;else if(k=='hairC')L.hairC=v;else{if(v)L[k]=v;if(c)L[k+'C']=c}}return L}
export const peoples={common:'European',nordic:'Viking',eastern:'Eastern',reed:'Reed islands'},callings={settler:'Settler',townsperson:'Townsperson',merchant:'Merchant'},crafts={smith:'Smith',fisher:'Fisher',weaver:'Weaver',baker:'Baker',farmer:'Farmer',woodcutter:'Woodcutter',miner:'Miner'}
export const outfits={
 'common/settler':[
  'skin:fair hair:short:chestnut hat:straw:thatch top:shirt:leaf trim:belt:wood legs:trousers:earth shoes:boots:wood hand:fork',
  'skin:brown hair:bun:coal hat:scarf:clay top:dress:lime trim:apron:leaf hand:basket:apple',
  'skin:peach hair:short:ginger beard:short hat:cap:earth top:vest:wood legs:trousers:slate shoes:boots:wood back:satchel:thatch',
  'skin:tan hair:braids:straw hat:none top:tunic:thatch trim:belt:clay legs:skirt:clay shoes:shoes:wood',
  'skin:fair hair:short:ginger beard:full hat:beanie:leaf top:shirt:clay trim:belt:wood legs:trousers:slate shoes:boots:wood hand:axe back:wood:wood',
  'skin:umber hair:bob:coal hat:none top:overalls:slate trim:scarf:gold legs:trousers:slate shoes:boots:wood hand:bucket:lime',
  'skin:olive build:small hair:tail:bark hat:leaves:gold top:dress:grass trim:sash:lime hand:broom:clay',
  'skin:peach build:stout hair:short:silver beard:full hat:straw:earth top:overalls:clay trim:none legs:trousers:clay shoes:boots:wood back:sack:thatch',
  'skin:ebony hair:bun:coal hat:bonnet:lime top:dress:sea trim:apron:lime hand:bucket:sea',
  'skin:fair build:tall hair:locks:straw top:tunic:ember trim:belt:wood legs:baggy:earth shoes:boots:wood hand:staff:wood',
  'skin:olive hair:braids:bark hat:straw:gold top:overalls:leaf trim:none legs:trousers:leaf shoes:boots:wood hand:basket:gold',
  'skin:brown hair:short:coal beard:short hat:hood:earth top:coat:pine trim:belt:wood legs:trousers:wood shoes:boots:wood hand:lantern:ink',
  'skin:peach build:small hair:curls:ginger top:stripes:apple trim:none legs:shorts:slate shoes:none back:basket:leaf',
  'skin:umber build:stout hair:short:coal beard:moustache hat:beret:slate top:vest:gold trim:scarf:apple shoes:boots:wood hand:scythe:clay',
  'skin:fair hair:long:straw hat:flowers:plum top:dress:plum trim:sash:gold back:baby:lime',
  'skin:tan hair:short:bark hat:cap:pine top:poncho:earth trim:beads:clay legs:trousers:slate shoes:boots:wood hand:broom:sea'],
 'common/townsperson':[
  'skin:olive hair:short:coal hat:cap:clay top:coat:sea trim:buttons:gold legs:trousers:wood',
  'skin:fair hair:long:chestnut hat:straw:gold top:dress:clay trim:collar:lime hand:basket:thatch',
  'skin:umber hair:curls:coal hat:beret:plum top:stripes:slate legs:trousers:slate trim:none',
  'skin:peach build:stout hair:short:silver beard:moustache top:shirt:lime trim:apron:lime legs:trousers:slate',
  'skin:tan build:stout hair:short:coal beard:moustache hat:cook:lime top:shirt:lime trim:apron:clay legs:trousers:slate',
  'skin:fair hair:bob:ginger hat:beret:leaf top:vest:leaf trim:beads:sea legs:skirt:wood hand:book:clay',
  'skin:brown hair:locks:coal hat:none top:shirt:plum trim:scarf:gold legs:baggy:slate hand:lute:gold',
  'skin:peach hair:bun:silver hat:none top:dress:slate trim:collar:lime hand:basket:apple back:baby:lime',
  'skin:peach build:tall hair:short:ginger beard:goatee hat:straw:thatch top:coat:gold trim:buttons:ink legs:trousers:wood hand:cane:gold',
  'skin:ebony hair:curls:coal hat:scarf:ember top:dress:grass trim:sash:ember hand:yarn:ember',
  'skin:olive build:stout hair:short:silver beard:full hat:cap:ink top:stripes:clay trim:none legs:trousers:ink hand:mug',
  'skin:fair hair:braids:straw hat:bonnet:sea top:dress:lime trim:sash:sea hand:book:apple',
  'skin:tan hair:short:bark beard:moustache hat:beret:clay top:coat:wood trim:scarf:sea legs:trousers:slate hand:lantern:ink',
  'skin:brown build:small hair:tail:coal top:overalls:flame trim:none legs:trousers:flame hand:flag:apple',
  'skin:porcelain hair:bun:snow top:dress:ink trim:collar:lime back:cat:thatch',
  'skin:umber hair:short:coal hat:round:leaf top:vest:apple trim:sash:leaf legs:baggy:slate hand:drum:leaf'],
 'common/merchant':[
  'skin:fair hair:short:bark beard:short hat:top:slate top:coat:plum trim:buttons:gold legs:trousers:slate shoes:boots:ink hand:staff:gold',
  'skin:brown hair:long:coal hat:straw:plum top:dress:gold trim:collar:plum hand:parasol:plum',
  'skin:tan build:stout hair:short:silver beard:moustache hat:tricorn:slate top:coat:clay trim:buttons:gold legs:trousers:lime shoes:boots:ink',
  'skin:umber hair:short:coal beard:goatee hat:top:clay top:vest:gold trim:buttons:ink legs:trousers:slate shoes:boots:ink hand:book:sea',
  'skin:fair build:tall hair:bun:straw hat:crown:gold top:dress:sea trim:fur:lime back:cape:plum hand:fan:sea',
  'skin:olive build:stout hair:short:coal beard:full hat:turban:apple top:robe:leaf trim:sash:gold hand:purse:wood',
  'skin:peach hair:curls:ginger hat:plume:ink top:coat:apple trim:sash:gold legs:baggy:lime shoes:boots:ink hand:cane:gold',
  'skin:ebony build:tall hair:bun:coal hat:flowers:flame top:dress:lime trim:sash:plum hand:fan:plum',
  'skin:fair hair:bob:silver beard:moustache hat:fur:wood top:coat:pine trim:fur:thatch legs:trousers:ink shoes:boots:ink hand:scroll:clay',
  'skin:tan hair:long:chestnut hat:bonnet:clay top:dress:plum trim:collar:lime hand:basket:gold',
  'skin:brown hair:short:coal beard:goatee hat:beret:ink top:tunic:ember trim:collar:lime legs:trousers:ink shoes:boots:ink back:cape:ink',
  'skin:umber build:stout hair:short:silver beard:full hat:top:ink top:coat:gold trim:buttons:ink legs:trousers:wood shoes:boots:ink hand:cane:lime',
  'skin:peach hair:braids:straw top:dress:clay trim:beads:gold hand:parasol:sea',
  'skin:olive hair:long:bark beard:goatee hat:plume:plum top:coat:slate trim:sash:apple legs:trousers:ink shoes:boots:wood hand:purse:gold',
  'skin:ebony hair:locks:coal hat:round:gold top:robe:sea trim:sash:gold hand:book:clay',
  'skin:fair hair:tail:ginger hat:tricorn:ink top:dress:leaf trim:buttons:gold back:parrot:apple'],
 'nordic/settler':[
  'skin:fair build:stout hair:long:ginger beard:long hat:none top:tunic:pine trim:belt:wood legs:trousers:earth shoes:boots:wood hand:axe',
  'skin:porcelain hair:braids:straw hat:scarf:lime top:dress:sea trim:apron:lime hand:basket:thatch',
  'skin:peach hair:short:straw beard:short hat:beanie:clay top:tunic:slate trim:belt:wood legs:trousers:wood shoes:boots:wood hand:fish:slate',
  'skin:fair hair:tail:ginger top:tunic:clay trim:fur:lime legs:trousers:wood shoes:boots:wood back:pack:leaf',
  'skin:peach build:stout hair:locks:straw beard:full hat:fur:wood top:tunic:earth trim:belt:clay legs:trousers:slate shoes:boots:wood back:wood:clay',
  'skin:fair hair:braids:chestnut hat:none top:dress:clay trim:sash:lime hand:bucket:sea back:baby:slate',
  'skin:fair hair:short:chestnut beard:short hat:hood:leaf top:tunic:leaf trim:belt:wood legs:trousers:slate shoes:boots:wood hand:staff:wood back:satchel:thatch',
  'skin:porcelain build:tall hair:bun:straw top:dress:gold trim:apron:clay hand:broom:clay',
  'skin:peach build:stout hair:topknot:ginger beard:braided hat:round:slate top:vest:wood trim:belt:gold legs:baggy:clay shoes:boots:wood hand:mug',
  'skin:fair hair:braids:ginger hat:beanie:sea top:tunic:plum trim:belt:wood legs:skirt:slate shoes:boots:wood hand:lantern:ink',
  'skin:peach build:small hair:bob:straw hat:leaves:grass top:poncho:gold trim:beads:clay legs:shorts:wood shoes:boots:wood back:cat:slate',
  'skin:fair hair:long:snow beard:full hat:fur:slate top:coat:slate trim:fur:lime legs:trousers:wood shoes:boots:wood hand:fork'],
 'nordic/townsperson':[
  'skin:fair hair:long:bark beard:braided hat:horns:slate top:tunic:clay trim:fur:earth legs:trousers:wood shoes:boots:wood back:shield:clay',
  'skin:peach hair:braids:ginger hat:none top:dress:leaf trim:sash:gold back:cape:earth',
  'skin:fair build:tall hair:tail:straw beard:short hat:none top:tunic:sea trim:belt:gold legs:trousers:slate shoes:boots:wood hand:mug',
  'skin:fair hair:short:ginger beard:full hat:helm:slate top:tunic:slate trim:belt:gold legs:trousers:wood shoes:boots:wood hand:spear:clay back:shield:sea',
  'skin:porcelain hair:long:snow beard:long hat:none top:robe:pine trim:sash:thatch hand:lute:clay',
  'skin:peach hair:topknot:ginger beard:braided hat:none top:vest:wood trim:scarf:clay legs:baggy:earth shoes:boots:wood hand:drum:clay',
  'skin:porcelain hair:long:straw hat:flowers:sea top:dress:lime trim:sash:clay hand:basket:clay',
  'skin:peach build:stout hair:locks:ginger beard:full hat:fur:earth top:coat:clay trim:belt:gold legs:trousers:slate shoes:boots:wood hand:mug',
  'skin:fair hair:braids:chestnut hat:scarf:gold top:dress:plum trim:apron:lime back:baby:gold',
  'skin:fair hair:short:straw beard:goatee hat:beanie:leaf top:stripes:sea trim:none legs:trousers:wood shoes:boots:wood hand:book:wood',
  'skin:peach build:tall hair:tail:silver beard:long hat:hood:slate top:robe:slate trim:sash:lime hand:staff:glow',
  'skin:porcelain hair:bob:ginger hat:helm:slate top:tunic:gold trim:belt:wood legs:skirt:clay shoes:boots:wood back:bow:clay'],
 'nordic/merchant':[
  'skin:fair build:stout hair:long:silver beard:braided hat:horns:gold top:tunic:plum trim:fur:lime legs:trousers:slate shoes:boots:wood back:cape:clay',
  'skin:porcelain build:tall hair:braids:straw hat:crown:gold top:dress:clay trim:fur:lime back:cape:sea',
  'skin:fair hair:locks:chestnut beard:full hat:fur:clay top:coat:sea trim:buttons:gold legs:trousers:wood shoes:boots:ink hand:mug',
  'skin:peach hair:bun:silver hat:round:plum top:dress:plum trim:beads:gold back:cape:lime hand:staff:gold',
  'skin:fair build:stout hair:short:ginger beard:full top:coat:gold trim:fur:wood legs:trousers:slate shoes:boots:wood hand:purse:clay',
  'skin:porcelain build:tall hair:long:snow hat:hood:sea top:robe:lime trim:sash:sea hand:book:clay',
  'skin:peach hair:tail:bark beard:short hat:plume:leaf top:tunic:pine trim:belt:gold legs:baggy:gold shoes:boots:ink hand:cane:gold',
  'skin:fair hair:braids:ginger hat:flowers:gold top:dress:sea trim:fur:lime hand:lantern:gold',
  'skin:peach build:stout hair:locks:straw beard:braided hat:helm:gold top:robe:clay trim:sash:gold hand:staff:gold back:shield:plum',
  'skin:porcelain hair:bun:straw hat:fur:lime top:coat:slate trim:buttons:gold legs:skirt:slate shoes:boots:ink hand:scroll:clay',
  'skin:fair hair:long:silver beard:long hat:round:leaf top:robe:leaf trim:beads:gold hand:mug back:cat:thatch'],
 'eastern/settler':[
  'skin:tan hair:short:coal hat:cone:thatch top:tunic:slate trim:sash:lime legs:baggy:slate shoes:shoes:thatch',
  'skin:peach hair:bun:coal hat:none top:robe:leaf trim:sash:gold shoes:shoes:thatch hand:basket:leaf',
  'skin:olive hair:bun:coal hat:cone:gold top:vest:earth trim:sash:clay legs:shorts:earth shoes:shoes:thatch back:pack:thatch',
  'skin:tan build:stout hair:topknot:coal hat:none top:wrap:slate trim:belt:lime legs:shorts:slate shoes:sandals:thatch hand:hammer',
  'skin:peach hair:bob:coal hat:cone:thatch top:robe:sea trim:sash:lime shoes:sandals:thatch back:basket:leaf',
  'skin:olive hair:none:coal beard:goatee hat:straw:thatch top:tunic:earth trim:scarf:clay legs:baggy:slate shoes:sandals:wood hand:broom:clay',
  'skin:peach hair:bun:coal hat:scarf:clay top:tunic:lime trim:sash:clay legs:baggy:clay shoes:sandals:thatch hand:bucket:clay',
  'skin:tan build:stout hair:short:coal beard:short hat:cone:earth top:poncho:thatch trim:none legs:shorts:slate shoes:sandals:wood hand:fork',
  'skin:olive hair:tail:coal hat:flowers:gold top:robe:plum trim:belt:gold shoes:sandals:thatch hand:lantern:clay',
  'skin:tan hair:topknot:coal beard:moustache top:vest:clay trim:sash:lime legs:baggy:ink shoes:sandals:wood hand:staff:wood back:wood:lime',
  'skin:peach build:small hair:bob:coal hat:straw:gold top:robe:gold trim:sash:apple shoes:sandals:wood back:cat:ink',
  'skin:olive hair:short:silver beard:long top:wrap:leaf trim:scarf:lime legs:baggy:earth shoes:sandals:thatch hand:scythe:clay'],
 'eastern/townsperson':[
  'skin:peach hair:bun:coal hat:none top:robe:sea trim:sash:gold hand:parasol:clay',
  'skin:tan hair:short:coal beard:moustache hat:round:ink top:robe:slate trim:sash:lime',
  'skin:olive hair:tail:coal hat:flowers:rose top:robe:clay trim:sash:lime hand:lantern:clay'.replace('rose','plum'),
  'skin:fair hair:bun:coal hat:flowers:clay top:robe:leaf trim:sash:clay shoes:sandals:clay hand:fan:clay',
  'skin:tan hair:topknot:coal beard:goatee hat:none top:robe:ink trim:sash:gold shoes:sandals:thatch hand:book:clay',
  'skin:olive hair:bob:coal hat:none top:robe:thatch trim:sash:sea shoes:sandals:wood hand:lute:clay',
  'skin:peach build:stout hair:bun:coal beard:full hat:round:clay top:tunic:leaf trim:belt:ink legs:baggy:ink shoes:sandals:wood hand:mug',
  'skin:tan hair:long:coal hat:flowers:gold top:robe:lime trim:sash:apple hand:basket:clay',
  'skin:olive hair:short:coal hat:straw:thatch top:coat:pine trim:buttons:gold legs:trousers:slate hand:cane:gold',
  'skin:fair hair:bun:coal hat:flowers:lime top:robe:plum trim:sash:grass hand:parasol:gold',
  'skin:tan hair:topknot:coal hat:scarf:ink top:vest:apple trim:sash:gold legs:baggy:slate shoes:sandals:wood hand:drum:apple',
  'skin:peach hair:braids:coal hat:cone:clay top:robe:gold trim:sash:plum shoes:sandals:clay hand:yarn:apple'],
 'eastern/merchant':[
  'skin:peach build:stout hair:bun:coal beard:long hat:round:gold top:robe:plum trim:sash:gold',
  'skin:tan hair:long:coal hat:flowers:gold top:robe:clay trim:sash:gold hand:parasol:gold',
  'skin:olive hair:bun:silver beard:long top:robe:gold trim:sash:clay hand:staff:sea',
  'skin:peach hair:short:coal beard:goatee hat:round:ink top:robe:sea trim:beads:clay shoes:shoes:ink hand:fan:gold',
  'skin:tan hair:bun:coal hat:crown:gold top:robe:lime trim:sash:clay shoes:sandals:clay hand:parasol:clay',
  'skin:tan build:stout hair:topknot:coal beard:full top:robe:leaf trim:beads:gold hand:purse:clay',
  'skin:peach hair:bun:coal hat:flowers:apple top:robe:ink trim:sash:apple hand:fan:apple',
  'skin:olive hair:long:silver beard:long hat:round:plum top:coat:clay trim:buttons:gold legs:baggy:ink shoes:shoes:ink hand:scroll:gold',
  'skin:fair build:tall hair:bob:coal top:robe:sea trim:fur:lime hand:lantern:gold',
  'skin:tan hair:short:coal beard:moustache hat:cone:plum top:robe:gold trim:sash:ink shoes:sandals:wood hand:book:plum',
  'skin:peach hair:tail:coal hat:scarf:gold top:robe:grass trim:sash:plum back:cape:gold'],
 'reed/settler':[
  'skin:brown hair:long:coal hat:feather:clay top:vest:thatch trim:sash:clay legs:shorts:thatch shoes:none hand:fish:sea',
  'skin:umber hair:braids:coal hat:flowers:flame top:dress:thatch trim:sash:sea shoes:none hand:basket:fish'.replace('fish','apple'),
  'skin:brown hair:short:coal hat:cone:thatch top:vest:leaf trim:sash:gold legs:shorts:earth shoes:none back:bow:clay',
  'skin:umber hair:curls:coal hat:none top:tunic:gold trim:sash:sea legs:shorts:earth shoes:none hand:staff:thatch back:parrot:apple',
  'skin:brown hair:topknot:coal hat:leaves:sea top:wrap:clay trim:beads:sea legs:grass:gold shoes:none hand:spear:sea',
  'skin:umber hair:locks:coal hat:none top:wrap:sea trim:beads:clay legs:grass:leaf shoes:none back:baby:gold',
  'skin:brown build:stout hair:short:coal hat:leaves:gold top:poncho:sea trim:beads:gold legs:shorts:thatch shoes:sandals:thatch hand:drum:clay',
  'skin:umber hair:bob:coal hat:flowers:clay top:dress:sea trim:beads:gold shoes:none back:basket:gold',
  'skin:brown hair:locks:silver beard:long hat:feather:sea top:poncho:clay trim:sash:gold legs:baggy:thatch shoes:sandals:wood hand:staff:sea',
  'skin:umber hair:bun:coal top:wrap:gold trim:beads:sea legs:skirt:plum shoes:none hand:bucket:plum',
  'skin:brown hair:curls:coal beard:full hat:turban:clay top:tunic:leaf trim:sash:lime legs:baggy:lime shoes:sandals:thatch hand:lute:clay',
  'skin:ebony hair:tail:coal hat:flowers:gold top:dress:plum trim:sash:flame shoes:none hand:fan:leaf',
  'skin:brown build:tall hair:crest:coal top:vest:clay trim:beads:sea legs:grass:thatch shoes:none hand:basket:gold',
  'skin:umber build:small hair:locks:coal hat:leaves:flame top:wrap:ember trim:beads:lime legs:grass:grass shoes:none back:parrot:sea'],
 // those whose house has a trade, by its key in rules.mjs: the tool and the clothes tell which
 'common/smith':[
  'skin:tan build:stout hair:short:coal beard:full top:vest:slate trim:apron:wood legs:trousers:slate shoes:boots:ink hand:hammer',
  'skin:umber build:tall hair:bun:coal hat:scarf:apple top:shirt:lime trim:apron:ink legs:trousers:wood shoes:boots:ink hand:tongs:wood',
  'skin:fair hair:short:ginger beard:moustache hat:cap:ink top:shirt:clay trim:apron:earth legs:trousers:ink shoes:boots:ink hand:hammer'],
 'common/fisher':[
  'skin:fair hair:short:silver beard:full hat:oilskin:flame top:coat:flame trim:belt:wood legs:trousers:slate shoes:boots:ink hand:rod:apple',
  'skin:brown build:stout hair:short:coal hat:beanie:clay top:stripes:sea trim:none legs:trousers:slate shoes:boots:ink hand:fish:slate back:net:sea',
  'skin:olive hair:braids:bark hat:scarf:sea top:dress:slate trim:apron:lime shoes:boots:ink hand:basket:slate back:net:leaf'],
 'common/weaver':[
  'skin:peach hair:bun:chestnut hat:bonnet:lime top:dress:plum trim:apron:lime hand:yarn:apple',
  'skin:tan build:tall hair:short:bark beard:goatee hat:beret:plum top:vest:sea trim:scarf:gold legs:trousers:wood back:cloth:clay',
  'skin:ebony hair:curls:coal top:dress:gold trim:sash:sea hand:yarn:sea back:cloth:plum'],
 'common/baker':[
  'skin:fair build:stout hair:short:ginger beard:moustache hat:cook:lime top:shirt:lime trim:apron:lime legs:trousers:slate hand:bread:gold',
  'skin:umber hair:bun:coal hat:scarf:lime top:dress:clay trim:apron:lime hand:bread:thatch',
  'skin:olive hair:short:bark hat:cook:lime top:stripes:sea trim:apron:lime legs:trousers:wood back:sack:lime'],
 'common/farmer':[
  'skin:peach build:stout hair:short:straw beard:short hat:straw:thatch top:overalls:sea trim:none legs:trousers:sea shoes:boots:wood hand:fork',
  'skin:brown hair:braids:coal hat:straw:gold top:dress:leaf trim:apron:thatch shoes:boots:wood hand:basket:apple',
  'skin:tan build:tall hair:short:silver beard:moustache hat:straw:earth top:vest:clay trim:belt:wood shoes:boots:wood hand:scythe:clay'],
 'common/woodcutter':[
  'skin:fair build:stout hair:short:ginger beard:full hat:beanie:apple top:stripes:apple trim:none legs:trousers:slate shoes:boots:wood hand:axe back:wood:thatch',
  'skin:umber hair:tail:coal hat:cap:leaf top:overalls:wood trim:none legs:trousers:wood shoes:boots:ink hand:saw:clay',
  'skin:olive build:tall hair:short:bark beard:short top:vest:pine trim:belt:wood legs:trousers:earth shoes:boots:wood hand:axe back:wood:clay'],
 'common/miner':[
  'skin:tan build:stout hair:short:coal beard:short hat:lamp:slate top:overalls:slate trim:scarf:apple legs:trousers:slate shoes:boots:ink hand:pick:wood',
  'skin:peach hair:tail:ginger hat:lamp:clay top:vest:earth trim:belt:ink legs:trousers:wood shoes:boots:ink hand:pick:clay back:sack:slate',
  'skin:brown build:small hair:short:silver beard:full hat:lamp:gold top:shirt:slate trim:apron:wood legs:trousers:ink shoes:boots:ink hand:lantern:ink back:pack:wood'],
 'nordic/smith':[
  'skin:fair build:stout hair:topknot:ginger beard:braided top:vest:wood trim:apron:ink legs:trousers:slate shoes:boots:wood hand:hammer',
  'skin:peach hair:braids:straw hat:round:clay top:tunic:slate trim:apron:wood legs:trousers:wood shoes:boots:wood hand:tongs:wood'],
 'nordic/fisher':[
  'skin:fair build:stout hair:long:silver beard:long hat:oilskin:earth top:tunic:sea trim:belt:wood legs:trousers:slate shoes:boots:wood hand:fish:slate back:net:earth',
  'skin:porcelain hair:braids:ginger hat:beanie:sea top:poncho:slate trim:beads:gold legs:trousers:wood shoes:boots:wood hand:rod:apple'],
 'nordic/weaver':[
  'skin:porcelain hair:braids:straw hat:scarf:lime top:dress:clay trim:apron:gold hand:yarn:lime',
  'skin:peach hair:locks:chestnut beard:short top:tunic:leaf trim:sash:gold legs:trousers:wood shoes:boots:wood back:cloth:sea'],
 'nordic/baker':[
  'skin:fair build:stout hair:bun:ginger hat:scarf:gold top:dress:sea trim:apron:lime hand:bread:gold',
  'skin:peach hair:short:straw beard:full hat:cook:lime top:tunic:wood trim:apron:lime legs:trousers:slate shoes:boots:wood back:sack:lime'],
 'nordic/farmer':[
  'skin:peach hair:short:ginger beard:full hat:straw:thatch top:tunic:leaf trim:belt:wood legs:trousers:earth shoes:boots:wood hand:fork',
  'skin:fair build:tall hair:braids:straw hat:straw:gold top:dress:gold trim:apron:clay shoes:boots:wood hand:scythe:sea'],
 'nordic/woodcutter':[
  'skin:fair build:stout hair:long:chestnut beard:full hat:fur:wood top:tunic:pine trim:belt:wood legs:trousers:wood shoes:boots:wood hand:axe back:wood:clay',
  'skin:porcelain build:tall hair:tail:ginger top:tunic:clay trim:fur:earth legs:trousers:slate shoes:boots:wood hand:saw:wood'],
 'nordic/miner':[
  'skin:peach build:small hair:long:ginger beard:long hat:lamp:slate top:tunic:slate trim:belt:gold legs:trousers:wood shoes:boots:wood hand:pick:clay',
  'skin:fair hair:braids:chestnut hat:lamp:wood top:vest:earth trim:belt:ink legs:trousers:slate shoes:boots:wood hand:pick:wood back:pack:slate'],
 'eastern/smith':[
  'skin:tan build:stout hair:topknot:coal beard:short hat:none top:wrap:ink trim:apron:wood legs:baggy:slate shoes:sandals:wood hand:hammer',
  'skin:olive hair:bun:coal hat:scarf:lime top:vest:slate trim:apron:ink legs:baggy:ink shoes:sandals:thatch hand:tongs:wood'],
 'eastern/fisher':[
  'skin:tan hair:short:coal beard:goatee hat:cone:thatch top:vest:sea trim:sash:lime legs:shorts:slate shoes:sandals:thatch hand:rod:apple',
  'skin:peach hair:bob:coal hat:cone:gold top:poncho:thatch trim:none legs:shorts:earth shoes:none hand:fish:slate back:net:sea'],
 'eastern/weaver':[
  'skin:peach hair:bun:coal hat:flowers:clay top:robe:gold trim:sash:clay hand:yarn:apple',
  'skin:tan hair:short:silver beard:moustache hat:round:plum top:robe:plum trim:sash:gold shoes:sandals:wood back:cloth:sea'],
 'eastern/baker':[
  'skin:fair build:stout hair:short:coal hat:scarf:lime top:robe:slate trim:apron:lime shoes:sandals:wood hand:bread:lime',
  'skin:olive hair:bun:coal hat:cook:lime top:tunic:clay trim:apron:lime legs:baggy:slate shoes:sandals:thatch back:sack:lime'],
 'eastern/farmer':[
  'skin:tan hair:short:coal hat:cone:thatch top:tunic:leaf trim:sash:lime legs:shorts:earth shoes:none hand:scythe:clay',
  'skin:peach hair:braids:coal hat:cone:gold top:robe:clay trim:apron:thatch shoes:sandals:thatch hand:basket:leaf back:basket:leaf'],
 'eastern/woodcutter':[
  'skin:olive build:stout hair:topknot:coal beard:full hat:none top:vest:leaf trim:sash:clay legs:baggy:earth shoes:sandals:wood hand:axe back:wood:clay',
  'skin:tan hair:short:coal hat:scarf:clay top:tunic:earth trim:sash:slate legs:baggy:slate shoes:sandals:thatch hand:saw:clay'],
 'eastern/miner':[
  'skin:tan hair:short:coal beard:short hat:lamp:gold top:vest:earth trim:sash:slate legs:baggy:slate shoes:sandals:wood hand:pick:clay',
  'skin:olive build:stout hair:bun:coal hat:lamp:slate top:tunic:slate trim:belt:ink legs:shorts:ink shoes:sandals:thatch hand:lantern:clay back:sack:slate'],
 'reed/smith':[
  'skin:umber build:stout hair:topknot:coal beard:full top:vest:clay trim:apron:wood legs:baggy:earth shoes:sandals:wood hand:hammer',
  'skin:brown hair:braids:coal hat:feather:flame top:wrap:slate trim:apron:ink legs:skirt:clay shoes:sandals:thatch hand:tongs:wood'],
 'reed/fisher':[
  'skin:brown hair:short:coal hat:cone:thatch top:wrap:sea trim:beads:lime legs:shorts:lime shoes:none hand:rod:apple',
  'skin:umber hair:long:coal hat:feather:sea top:vest:lime trim:sash:sea legs:grass:leaf shoes:none hand:fish:sea back:net:sea'],
 'reed/weaver':[
  'skin:umber hair:bun:coal hat:flowers:flame top:dress:sea trim:sash:gold shoes:none hand:yarn:flame',
  'skin:brown hair:locks:silver beard:goatee hat:round:clay top:poncho:gold trim:beads:clay legs:shorts:earth shoes:sandals:thatch back:cloth:apple'],
 'reed/baker':[
  'skin:brown build:stout hair:curls:coal hat:scarf:lime top:dress:leaf trim:apron:lime shoes:none hand:bread:gold',
  'skin:umber hair:short:coal beard:short hat:leaves:gold top:vest:gold trim:apron:lime legs:shorts:clay shoes:sandals:thatch hand:bread:lime'],
 'reed/farmer':[
  'skin:umber hair:short:coal hat:straw:thatch top:vest:leaf trim:sash:gold legs:shorts:earth shoes:none hand:scythe:clay',
  'skin:brown hair:braids:coal hat:straw:gold top:wrap:clay trim:beads:gold legs:skirt:thatch shoes:none hand:basket:gold back:basket:leaf'],
 'reed/woodcutter':[
  'skin:brown build:stout hair:crest:coal top:vest:thatch trim:sash:leaf legs:shorts:wood shoes:sandals:wood hand:axe back:wood:sea',
  'skin:umber build:tall hair:tail:coal hat:leaves:leaf top:tunic:leaf trim:sash:clay legs:shorts:earth shoes:none hand:saw:clay'],
 'reed/miner':[
  'skin:umber build:stout hair:short:coal hat:lamp:clay top:vest:slate trim:sash:clay legs:shorts:ink shoes:sandals:wood hand:pick:clay',
  'skin:brown hair:bun:coal hat:lamp:gold top:tunic:earth trim:sash:slate legs:baggy:slate shoes:sandals:thatch hand:pick:wood back:sack:slate'],
}
for(const c of ['townsperson','merchant'])outfits['reed/'+c]=outfits['reed/settler']
for(const [k,l] of Object.entries(outfits))if(typeof l[0]=='string')outfits[k]=l.map(O)
export const slots=Object.entries(outfits).filter(([k])=>!/^reed\/(townsperson|merchant)$/.test(k)).flatMap(([k,l])=>l.map((_,n)=>k+'/'+n))
export const isSlot=k=>slots.includes(k)
// Once a list is through, the same people come round in other clothes: every color moves on by as many steps for each
// one of a list, so neighbours stay different. What tells a trade (a cook's white, a straw hat, the fish) stays.
const ring={skin:{common:['fair','umber','peach','tan','porcelain','brown','olive','ebony'],nordic:['fair','peach','porcelain'],eastern:['tan','peach','olive','fair'],reed:['brown','umber','ebony','tan']},
 hair:{common:['bark','coal','ginger','silver','chestnut','straw'],nordic:['straw','ginger','chestnut','silver','bark'],eastern:['coal','bark','silver','coal'],reed:['coal','bark','coal','silver']},
 top:['clay','sea','gold','leaf','plum','lime','slate','ember','earth','pine','apple','thatch','ink','grass','wood','stone','flame'], // a prime number of them: each comes up once before any returns
 rest:['wood','slate','clay','lime','gold','ink','sea','earth','leaf','plum','apple']}
const own_={hat:['cook','straw','cone','crown','leaves','oilskin','horns','helm'],hand:['basket','fish','bread','bucket','lantern'],back:['cat','parrot','wood','basket','sack']},AGAIN=16,round=new Map()
function again(key,n,k){
 k=(k-1)%AGAIN+1;const id=key+'/'+n+'/'+k,have=round.get(id);if(have)return have
 const L={...outfits[key][n]},p=key.split('/')[0],on=(l,c,by)=>{const i=l.indexOf(c);return l[((i<0?n:i)+by)%l.length]},not=(l,c,...bad)=>{while(bad.includes(c))c=on(l,c,1);return c}
 L.skin=on(ring.skin[p],L.skin,k);L.hairC=on(ring.hair[p],L.hairC,k);L.topC=on(ring.top,L.topC,k*4);if(['straw','cone'].includes(L.hat))L.hatC=not(['thatch','gold','earth'],L.hatC,L.topC);else if(own_.hat.includes(L.hat))L.topC=not(ring.top,L.topC,L.hatC)
 for(const [x,by] of [['hat',3],['legs',2],['hand',4],['back',5]])if(!own_[x]?.includes(L[x]))L[x+'C']=not(ring.rest,on(ring.rest,L[x+'C'],k*by),L.topC)
 if(L.top=='overalls')L.legsC=L.topC;if(L.trim!='apron')L.trimC=not(ring.rest,on(ring.rest,L.trimC,k*3),L.topC,L.hatC)
 round.set(id,L);return L
}
// What a walker wears. people: peopleOf (town.mjs) or null; seed: the number of the house on its island, 0, 1, 2 …;
// own(slot): somebody's design standing in for it, or nothing; trade: what the house works at (callings in rules.mjs).
// The same arguments give the same object, since art.mjs keeps its pictures' name on it
export function worn(people,calling,seed,own=()=>null,trade=null){
 const p=Object.hasOwn(peoples,people??'')?people:'common',key=trade&&Object.hasOwn(crafts,trade)?(outfits[p+'/'+trade]?p:'common')+'/'+trade:p+'/'+(p!='reed'&&Object.hasOwn(callings,calling??'')?calling:'settler')
 const l=outfits[key],i=Math.max(0,Math.floor(seed)||0),n=i%l.length,k=Math.floor(i/l.length);return own(key+'/'+n)||(k?again(key,n,k):l[n])
}
