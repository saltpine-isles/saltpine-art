// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0 · Copyright 2026 Mechanacor3 (https://github.com/saltpine-isles)
// The host as a page meets it: orders, what is told, worlds and their files, the shelves. Run: node test/run.mjs ../saltpine test/host.mjs
import assert from 'node:assert/strict'
import {Host,launder} from '../site/js/host/host.mjs'
import {Store} from '../site/js/host/store.mjs'
import {patch,unruns} from '../site/js/world/sync.mjs'
import {blank} from '../site/art/js/models/designs.mjs'
import {plain} from '../site/art/js/models/people.mjs'
import {kit} from '../site/art/js/kit.mjs'
import {serverAt} from '../site/js/host/link.mjs'
const kept=new Map(),keep=(n,e)=>e?kept.set(n,e):kept.delete(n),quiet={log(){},kit}
const post=(h,path,o)=>h.ask({method:'POST',path,body:JSON.stringify(o)}),read=(h,path)=>{const r=h.ask({path});assert.equal(r.status,200,path+': '+r.body);return JSON.parse(r.body)}
const watcher=(from='a')=>({from,l:[],base:null,seq:-1,say(e,t){if(e)return this.l.push([e,JSON.parse(t)]);const m=JSON.parse(t);if(m.full){this.base=m.full;this.base.t=unruns(this.base.t);this.base.isle=unruns(this.base.isle)}else{assert.equal(m.seq,this.seq,'a message went missing');this.base=patch(this.base,m.ops)}this.seq=m.seq+1}})

const h=new Host(new Store([],keep),quiet),w=watcher()
h.step();assert.equal(h.s.tick,0,'the clock stands still while nobody watches')
h.enter(w);for(let k=0;k<30;k++)h.step();assert.equal(h.s.tick,30);assert.equal(w.base.tick,30)
assert.ok(!('seed' in w.base)&&!('seen' in w.base)&&w.base.t.includes('?'),'what is unseen is not told')
const id=JSON.parse(post(h,'act',{kind:'join',name:'Gull and Sons'}).body).id;assert.ok(id&&w.base.co[id])
for(let k=0;k<150;k++)h.step();assert.deepEqual({...w.base,t:w.base.t.join('')},{...h.last,t:h.last.t.join('')},'changes add up to the whole')
assert.equal(post(h,'act',{who:id,kind:'nonsense'}).status,400);assert.equal(h.ask({method:'POST',path:'act',body:'{'}).status,400);assert.equal(h.ask({path:'worlds/../world'}).status,404)

// worlds
const first=h.s.id;assert.equal(post(h,'world',{op:'save',who:id,name:'First Light'}).status,200);assert.equal(read(h,'worlds').saves[0].file,'saves/first-light')
post(h,'world',{op:'new',name:'Second',rivals:0});assert.notEqual(h.s.id,first);assert.ok(h.s.noai);assert.equal(w.base.id,h.s.id)
assert.ok(read(h,'worlds').autosaves.some(a=>a.id==first),'the world left behind is kept')
post(h,'world',{op:'load',file:'saves/first-light'});assert.equal(h.s.id,first);assert.ok(h.s.co[id])
for(const file of ['world','designs/slots','saves/none','../x',null])assert.equal(post(h,'world',{op:'load',file}).status,400)

// a world as a file, there and back
const file=h.ask({path:'worlds/current'}).body,back=JSON.parse(post(h,'world',{op:'bring',text:file}).body);assert.ok(back.file.startsWith('saves/'));assert.equal(post(h,'world',{op:'load',file:back.file}).status,200);assert.ok(h.s.co[id])
assert.equal(h.s.co[id].name,'Gull and Sons')
// and files that mean harm
const bad=f=>{const o=JSON.parse(file);f(o);return JSON.stringify(o)}
const washed=launder(bad(o=>{o.name='<img src=x onerror=alert(1)>';o.co[id].name='"><script>';o.log=[{t:0,m:'<b onclick=x>'}];o.isles[0].name='<i>'}))
assert.ok(!/[<>`]/.test(JSON.stringify(washed)),'markup came through');assert.ok(!washed.co[id].name.includes('"'))
for(const t of ['','[]','{}','null','{"v":4}',bad(o=>o.co[id].color='red;background:url(//x)'),bad(o=>{o.co['<x>']=o.co[id]}),file.replace('{','{"__proto__":{"x":1},'),bad(o=>{delete o.isles}),bad(o=>{o.v=99}),'x'.repeat(9e6)])assert.throws(()=>launder(t),undefined,t.slice(0,40))
assert.equal(post(new Host(new Store(),{...quiet,bring:false}),'world',{op:'bring',text:file}).status,400)
for(const [typed,to] of [['gamebox.local:8742','http://gamebox.local:8742/'],['10.0.0.20:8742','http://10.0.0.20:8742/'],['gamebox','http://gamebox/'],['play.example.org','https://play.example.org/'],['https://play.example.org/walk?x','https://play.example.org/'],['8.8.8.8','https://8.8.8.8/']])assert.equal(serverAt(typed),to)
for(const typed of ['',' ','javascript:alert(1)','javascript://x/%0aalert(1)','file:///etc','http://a@b.example','two words'])assert.throws(()=>serverAt(typed),/no address/,typed)
{ // a world goes to another Saltpine with its houses and people; who made them stays behind unless one says so
 // now and then a new world has no room for a village: then another
 let a,me;for(let k=0;k<9&&!Object.values(a?.s.b||{}).some(b=>b.n=='house');k++){a=new Host(new Store(),quiet);me=JSON.parse(post(a,'act',{kind:'join',name:'Movers',village:true}).body).id}
 const D=n=>({...blank('house-0'),name:n,by:'Maker Name'}),made=JSON.parse(post(a,'designs',{op:'new',design:D('Blue Door')}).body).id
 post(a,'designs',{op:'stand',slot:'common/house-0/0',id:made});post(a,'people',{op:'new',design:{look:plain(),name:'Old Salt',by:'Maker Name'}})
 const at=Object.keys(a.s.b).find(i=>a.s.b[i].n=='house');assert.ok(at);a.s.b[at].look=made;a.s.b[at].set=1
 const text=a.ask({path:'files/current'}).body;assert.ok(!text.includes('Maker Name'),'names stay behind');assert.ok(a.ask({path:'files/names/current'}).body.includes('Maker Name'))
 const b=new Host(new Store(),quiet),own=JSON.parse(post(b,'designs',{op:'new',design:D('Already here')}).body).id;post(b,'designs',{op:'stand',slot:'common/house-0/1',id:own})
 const got=JSON.parse(post(b,'world',{op:'bring',text}).body);assert.deepEqual([got.designs,got.people,got.lost],[1,1,0]);assert.equal(post(b,'world',{op:'load',file:got.file}).status,200)
 const h=b.homes.get(b.s.b[at].look);assert.equal(h.design.name,'Blue Door');assert.equal(h.design.by,'Somebody');assert.equal(b.homes.slots['common/house-0/0'].id,h.id);assert.equal(b.homes.slots['common/house-0/1'].id,own)
 const again=JSON.parse(post(b,'world',{op:'bring',text}).body);assert.deepEqual([again.designs,again.people],[0,0],'nothing twice')
 const o=JSON.parse(text),n=b.homes.list().length;assert.equal(post(b,'world',{op:'bring',text:JSON.stringify({...o,world:{v:4}})}).status,400);assert.equal(post(b,'world',{op:'bring',text:JSON.stringify({...o,saltpine:2})}).status,400);assert.equal(post(b,'world',{op:'bring',text:'{"saltpine":1}'}).status,400)
 const odd=JSON.parse(post(b,'world',{op:'bring',text:JSON.stringify({saltpine:1,designs:[{design:{base:'__proto__'}},{design:{...D('<img src=x>'),by:'<b>'},stands:['__proto__','common/house-0/99',{}]},7,null],people:[{design:{look:{hat:'<x>'}}}]})}).body)
 assert.deepEqual([odd.designs,odd.people,odd.lost],[1,0,2]);assert.equal(b.homes.list().length,n+1);assert.deepEqual(Object.keys(b.homes.slots).sort(),['common/house-0/0','common/house-0/1'])
}

// the shelves, and a design on a house
const d={...blank('house-0'),name:'Hut',by:'Ann'},hut=JSON.parse(post(h,'designs',{op:'new',design:d}).body);assert.equal(read(h,'designs')[0].id,hut.id);assert.equal(read(h,'designs/'+hut.id+'/1').design.name,'Hut')
assert.equal(post(h,'designs',{op:'save',id:hut.id,from:7,design:d}).status,409);assert.equal(post(h,'act',{who:id,kind:'dress',i:0,look:'hnobody'}).status,400)

// somebody out walking
const walker=watcher('b');h.enter(walker,'wabcdefgh');assert.equal(w.base.online,2);assert.equal(post(h,'walk',{id:'wabcdefgh',who:{name:'Ann',look:{}},at:[1,2,0,0,0]}).status,204);h.crowd.tell();assert.ok(walker.l.some(([e,m])=>e=='walk'&&m.at.wabcdefgh));h.leave(walker,'wabcdefgh');assert.equal(w.base.online,1)

// another tab takes over from what was kept
const tick=h.s.tick;h.save();const h2=new Host(new Store(structuredClone([...kept]),()=>{}),quiet);assert.equal(h2.s.id,h.s.id);assert.equal(h2.s.tick,tick);assert.equal(read(h2,'designs').length,1);assert.deepEqual(read(h2,'worlds').saves.map(x=>x.file).sort(),read(h,'worlds').saves.map(x=>x.file).sort())
h.leave(w);const t=h.s.tick;h.step();assert.equal(h.s.tick,t)
console.log('The host holds')
