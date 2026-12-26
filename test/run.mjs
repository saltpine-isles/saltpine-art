// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0 · Copyright 2026 Mechanacor3 (https://github.com/saltpine-isles)
// The art part is tested inside the engine it is made for: both are put together in a folder of their own, and the
// tests run there.
//   node test/run.mjs <engine>                     all of them: licenses, looks, host
//   node test/run.mjs <engine> test/looks.mjs …    these; also the checks in tools/
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {spawnSync,execFileSync} from 'node:child_process'
const [engine,...which]=process.argv.slice(2),root=path.resolve(import.meta.dirname,'..');if(!engine)throw Error('run.mjs <engine> [<test> …]')
{ // everything here says whose it is
 const read=f=>fs.readFileSync(path.join(root,f),'utf8'),all=d=>fs.readdirSync(path.join(root,d),{recursive:true}).map(f=>d+'/'+f)
 for(const f of ['art/LICENSE.md','tools/materials/LICENSE.md'])assert.equal(read(f),read('LICENSE.md'),f);assert.match(read('LICENSE.md'),/^# PolyForm Noncommercial License 1\.0\.0/)
 for(const f of ['NOTICE.txt','art/NOTICE.txt','tools/materials/NOTICE.txt'])assert.match(read(f),/^Required Notice: Copyright \d{4} /)
 for(const f of ['art','tools','test'].flatMap(all))if(/\.(mjs|py|html)$/.test(f))assert.ok(read(f).slice(0,300).includes('SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0'),f+' does not say its license')
}
const tree=fs.mkdtempSync(path.join(os.tmpdir(),'saltpine-art-'));process.on('exit',()=>fs.rmSync(tree,{recursive:true,force:true}))
execFileSync(process.execPath,[path.join(engine,'tools/join.mjs'),tree+'/site',root],{stdio:'inherit'})
for(const d of ['test','tools'])fs.cpSync(path.join(root,d),path.join(tree,d),{recursive:true})
for(const f of ['testworld.mjs','testworld.json'])fs.cpSync(path.join(engine,'test',f),path.join(tree,'test',f)) // the world the tests play
let bad=0
for(const t of which.length?which:['test/looks.mjs','test/host.mjs']){const r=spawnSync(process.execPath,[t],{cwd:tree,stdio:'inherit'});if(r.status){bad++;console.log(t+' failed')}}
if(bad)process.exit(1);console.log('The art part ok')
