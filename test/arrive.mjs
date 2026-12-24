// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0 · Copyright 2026 Mechanacor3 (https://github.com/saltpine-isles)
// The way in by sea, on a browser that has nothing in store yet: the boat is under way as soon as it can be seen, takes
// as long as it should however slow the pictures come, and sets one ashore. Then the other pages open too.
// Needs a Chromium with --remote-debugging-port=9222 and the game on http://localhost:8000:
//   node ../saltpine/tools/serve.mjs 8000 .     then node test/arrive.mjs
import assert from 'node:assert/strict'
const at='http://127.0.0.1:9222/json/',sleep=ms=>new Promise(r=>setTimeout(r,ms)),t=await (await fetch(at+'new?'+encodeURIComponent('http://localhost:8000/'),{method:'PUT'})).json(),ws=new WebSocket(t.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r)
let n=0;const wait={},faults=[];ws.onmessage=e=>{const m=JSON.parse(e.data);wait[m.id]?.(m);if(m.method=='Runtime.exceptionThrown')faults.push(m.params.exceptionDetails.exception?.description||m.params.exceptionDetails.text)}
const send=(method,params={})=>new Promise(r=>{const id=++n;wait[id]=r;ws.send(JSON.stringify({id,method,params}))}),run=async x=>(await send('Runtime.evaluate',{expression:x,awaitPromise:true,returnByValue:true})).result?.result?.value
const until=async(x,what,ms=60e3)=>{const t0=Date.now();while(Date.now()-t0<ms){const v=await run(x);if(v)return v;await sleep(100)}throw Error('Waited too long for '+what)}
await send('Runtime.enable');await send('Emulation.setDeviceMetricsOverride',{width:480,height:360,deviceScaleFactor:1,mobile:false}) // small, for machines without a graphics card
await until('globalThis.saltpine?.s','the game')
for(const name of ['First Comers','Second Comers']){
 if(name[0]=='S'){await run("saltpine.go('game');document.getElementById('switch').click()");await sleep(300)}
 await run("document.getElementById('coname').value='"+name+"';document.querySelector('#join form').requestSubmit()");const t0=Date.now()
 await run("globalThis.inWalk=f=>{const w=document.querySelector('#over iframe.up')?.contentWindow;return w?.walk&&w.location.hash=='#arrive'?f(w):null}")
 await until("inWalk(w=>w.document.getElementById('curtain').className=='up'&&w.document.getElementById('curtain').textContent.startsWith('Setting'))",'the curtain');const up=Date.now(),from=await run('inWalk(w=>[w.walk.you.x,w.walk.you.y])')
 await sleep(3000);const on=await run('inWalk(w=>[w.walk.you.x,w.walk.you.y])'),far=Math.hypot(on[0]-from[0],on[1]-from[1]);assert.ok(far>1.2,name+': after three seconds the boat had come '+far.toFixed(2)+' tiles')
 await until("inWalk(w=>w.document.getElementById('curtain').textContent.startsWith('Stepping'))",'the shore',40e3);const took=(Date.now()-up)/1e3;assert.ok(took<24,name+': '+took+' s at sea')
 await until("inWalk(w=>w.document.getElementById('curtain').className=='up')",'the town')
 console.log(name+': under way after '+((up-t0)/1e3).toFixed(1)+' s, at sea for '+took.toFixed(1)+' s')
}
await run("inWalk(w=>w.document.getElementById('charge').click())");await until("document.querySelector('#views .on').dataset.view=='game'&&document.getElementById('curtain').hidden",'the board, all of it painted')
for(const [view,there] of [['wardrobe',"w.document.getElementById('save')"],['workshop',"w.document.getElementById('save')"]]){await run("document.querySelector('#views [data-view="+view+"]').click()");await until("(()=>{const w=document.querySelector('#over iframe.up')?.contentWindow;return !!(w?.location.pathname.includes('"+view+"')&&"+there+")})()",view)}
await sleep(1500);assert.deepEqual(faults,[]);console.log('The way in by sea ok');await fetch(at+'close/'+t.id);process.exit()
