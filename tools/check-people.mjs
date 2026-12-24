// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0 · Copyright 2026 Mechanacor3 (https://github.com/saltpine-isles)
// The townsfolk (people.mjs): every outfit is whole, light and unlike the others in its list, and neighbours can be told
// apart. node tools/check-people.mjs, about ten seconds
import {outfits,slots,clean,person,nameOf,worn,parts,peoples,callings,crafts,POSES,random} from '../site/art/js/models/people.mjs'
import {callings as trades} from '../site/js/world/rules.mjs'
import {Solid} from '../site/art/js/models/stage.mjs'
import {createHash} from 'node:crypto'
const most_=5000 // corners; the heaviest of the first 62 had 4,296
let bad=0,most=[0,''],sum=0;const say=t=>{bad++;console.log(t)}
// numbers people may have dressed keep their look: how many each list had on 2026-12-23, and the print of those
const FIRST={'common/settler':7,'common/townsperson':8,'common/merchant':5,'nordic/settler':6,'nordic/townsperson':6,'nordic/merchant':4,'eastern/settler':6,'eastern/townsperson':6,'eastern/merchant':5,'reed/settler':9}
const print=createHash('sha256').update(Object.entries(FIRST).map(([k,n])=>outfits[k].slice(0,n).map(nameOf).join()).join('|')).digest('hex').slice(0,12)
if(print!='d3efb3b28b02')say('An old number has another look: '+print)
if(Object.keys(trades).join()!=Object.keys(crafts).join())say('The trades differ from rules.mjs')
for(const k of Object.keys(outfits))if(!/^reed\/(townsperson|merchant)$/.test(k)&&!slots.includes(k+'/0'))say(k+' has no slots')
const size=(L,p,name)=>{const m=new Solid(0,0);person(L,p)(m);const n=m.verts.length/16,z=m.tris.flatMap(t=>t.p.map(v=>v[2])),r=Math.max(...m.tris.flatMap(t=>t.p.map(v=>Math.hypot(v[0],v[1]))));if(!m.verts.every(Number.isFinite))say(name+': a hole');if(n>most_)say(name+': '+n+' corners');if(Math.max(...z)>17||Math.min(...z)<-.6||r>.3)say(name+': reaches '+[Math.max(...z),Math.min(...z),r].map(v=>v.toFixed(2)));return n}
const sort=L=>[L.hat,L.top,L.hand,L.back].join() // what is left of somebody without the colors
for(const k of slots){const [a,b,n]=k.split('/'),L=outfits[a+'/'+b][n];if(JSON.stringify(clean({look:L}).look)!=JSON.stringify(L))say(k+': not a proper look');const s=size(L,-1,k);size(L,2,k);sum+=s;if(s>most[0])most=[s,k]}
for(const [k,l] of Object.entries(outfits)){
 if(/^reed\/(townsperson|merchant)$/.test(k))continue
 const craft=k.split('/')[1] in crafts,old=FIRST[k]||0,seen=new Set();l.forEach((L,i)=>{if(seen.has(sort(L)))say(k+'/'+i+': the same shape as another');seen.add(sort(L))})
 // three times round: next to each other, and one house further
 for(let i=0;i<l.length*3;i++){
  const A=worn(...k.split('/'),i),q=craft?worn(k.split('/')[0],'settler',i,undefined,k.split('/')[1]):A;if(craft&&q!==worn(k.split('/')[0],'merchant',i,undefined,k.split('/')[1]))say(k+': not the same object')
  if(craft)continue
  const at=j=>worn(...k.split('/'),j),near=(j,f,t)=>{const x=i%l.length,y=j%l.length;if(x<old&&y<old)return;if(f(at(i),at(j)))say(k+' '+i+' and '+j+': '+t)}
  near(i+1,(a,b)=>a.topC==b.topC,'the same main color');near(i+1,(a,b)=>a.hat==b.hat&&a.hat!='none','the same hat');near(i+1,(a,b)=>a.hand==b.hand&&a.hand!='none','carry the same')
  for(const d of [1,2])near(i+d,(a,b)=>a.hat=='top'&&b.hat=='top'||a.hand=='parasol'&&b.hand=='parasol','two top hats or parasols')
 }
}
// whoever comes round again is somebody else, stays proper, and is the same object each time; people's own stay as made
let looks=0;for(const [k,l] of Object.entries(outfits)){const [p,c]=k.split('/'),t=c in crafts?c:null,all=[...Array(l.length*17)].map((_,i)=>worn(p,t?'settler':c,i,undefined,t)),names=new Set(all.map(nameOf));looks=Math.max(looks,all.length);if(names.size!=all.length)say(k+': '+(all.length-names.size)+' the same again')
 all.forEach((L,i)=>{clean({look:L});if(L.hat!='none'&&L.hatC==L.topC&&i>=l.length)say(k+' '+i+': hat and top in one color')});if(worn(p,c,l.length+1,undefined,t)!==worn(p,c,l.length+1,undefined,t))say(k+': another object');const mine={};if(worn(p,t?'settler':c,l.length+1,s=>s==(p=='reed'&&!t?'reed/settler':k)+'/1'?mine:null,t)!==mine)say(k+': somebody’s own design is not worn')}
for(const hat of Object.keys(parts.hat.kinds))for(const hand of Object.keys(parts.hand.kinds))size({hat,hand,hair:'curls'},-1,hat+' and '+hand)
for(const back of Object.keys(parts.back.kinds))for(let p=-1;p<=POSES;p++)size({back,hair:'curls'},p,back)
console.log(bad?bad+' to mend':'People ok',slots.length+' outfits, on average '+Math.round(sum/slots.length)+' corners, most '+most.join(' '));process.exit(bad?1:0)
