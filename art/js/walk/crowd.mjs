// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0 · Copyright 2026 Mechanacor3 (https://github.com/saltpine-isles)
// Everybody out for a walk at this moment (walk.mjs), so that they see each other. Nothing of it is saved or belongs to
// the world being played. A tab says where its walker is (take); the others hear of it a few times a second (tell).
import {W,H} from '../../../js/world/rules.mjs'
import {Games,FORMS} from '../games/games.mjs'
const num=(v,lo,hi)=>{if(typeof v!='number'||!(v>=lo&&v<=hi))throw Error('Not a place to walk');return Math.round(v*1e3)/1e3}
// clean: what makes a proper {name, look} of whatever came in, or throws
export class Crowd{
 constructor(clean){this.clean=clean;this.all=new Map();this.moved=this.changed=false;this.games=new Games()} // id → {res, who, at}
 enter(id,res){if(!this.all.has(id)&&this.all.size>=40)return false;this.all.set(id,{res,who:null,at:null});this.changed=true;return true}
 // a tab that lost its line comes back on a new one before the old one is known to be dead
 leave(id,res){if(this.all.get(id)?.res===res){this.all.delete(id);this.changed=true}}
 // at: [x, y, height, facing, 0 standing · 1 walking · 2 in the air · from 3 on, hidden in one of the shapes of a game]; who: {name, look}, first time and when it changes
 take({id,at,who}){
  const p=this.all.get(id);if(!p)throw Error('Nobody by that name is out walking')
  if(who!=null){const {name,look}=this.clean({name:who.name,look:who.look});p.who={name,look};this.changed=true}
  if(at!=null){if(!Array.isArray(at)||at.length!=5)throw Error('Not a place to walk');p.at=[num(at[0],0,W),num(at[1],0,H),num(at[2],-9,99),num(at[3],-1e4,1e4),num(at[4],0,2+FORMS)];this.moved=true}
 }
 // an order for the game that is on, or for a new one; where(reach) is the hall it is played at
 play(id,m,where,now=Date.now()){this.games.take(id,m??{},this.all,now,where)}
 // what there is to say since last time: {game: the game that is on, when anything about it changed; flock: its sheep;
 // who: everybody's name and look, when somebody came, went or changed; at: where they are}
 news(now=Date.now()){
  const G=this.games,game=G.news||this.changed,flock=G.sheep(now);if(!this.moved&&!this.changed&&!game&&!flock)return null
  const l=[...this.all].filter(([,p])=>p.who&&p.at),out={at:Object.fromEntries(l.map(([id,p])=>[id,p.at]))}
  if(this.changed)out.who=Object.fromEntries(l.map(([id,p])=>[id,p.who]))
  if(flock)out.flock=flock
  if(game){out.game=G.view(now);G.news=false}
  // somebody who has said who they are but not yet where counts as a change still to come
  this.changed=[...this.all.values()].some(p=>!!p.who!=!!p.at);this.moved=false;return out
 }
 // a game that trips over itself is called off; the world being played must not stop for it
 tell(now=Date.now()){try{this.games.step(this.all,now)}catch(e){console.error('A game was called off:',e);this.games.g=null;this.games.news=true}const m=this.all.size&&this.news(now);if(m){const data=JSON.stringify(m);for(const p of this.all.values())p.res.say('walk',data)}}
}
