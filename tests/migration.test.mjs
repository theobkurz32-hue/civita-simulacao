import test, {beforeEach} from 'node:test';
import assert from 'node:assert/strict';
import * as sim from '../engine.js';
import {legacyV2World,installMemoryStorage} from './legacy-v2-fixture.mjs';

beforeEach(()=>installMemoryStorage());

test('G: v2 storage is upgraded without replacing an existing universe',()=>{
 const legacy=legacyV2World();
 localStorage.setItem(sim.KEY,JSON.stringify(legacy));
 const result=sim.startWorld();
 assert.equal(result.restored,true);
 assert.equal(sim.world.version,3);
 assert.deepEqual(sim.world.time,legacy.time);
 assert.equal(sim.world.createdAt,legacy.createdAt);
 assert.equal(sim.world.actors.dante.money,legacy.actors.dante.money);
 assert.equal(sim.world.actors.dante.room,legacy.actors.dante.room);
 assert.equal(sim.world.actors.dante.relations.helena,41);
 assert.equal(sim.world.actors.helena.relations.dante,27);
 for(const memory of legacy.actors.dante.memories){
  const migrated=sim.world.actors.dante.memories.find(item=>item.event===memory.event);
  assert.ok(migrated);
  for(const [key,value] of Object.entries(memory))assert.deepEqual(migrated[key],value);
 }
 assert.deepEqual(sim.world.objects,legacy.objects);
 assert.deepEqual(sim.world.projects,legacy.projects);
 assert.deepEqual(sim.world.company,legacy.company);
 for(const event of legacy.events){
  const migrated=sim.world.events.find(item=>item.id===event.id);
  assert.ok(migrated);
  for(const [key,value] of Object.entries(event))assert.deepEqual(migrated[key],value);
 }
 assert.equal(sim.world.stats.commands,legacy.stats.commands);
 const preserved=sim.world.facts.find(fact=>fact.id==='legacy-fact-14');
 assert.ok(preserved);
 assert.ok(preserved.text.includes('Vamos revisar o plano.'));
 assert.deepEqual(new Set(preserved.knownBy),new Set(['helena','dante']));
 assert.ok(!JSON.stringify(sim.getActorContext('caio')).includes('Vamos revisar o plano.'));
 assert.ok(sim.world.story.archive.some(entry=>entry.evidenceIds?.includes(preserved.id)));
 sim.save();
 const id=sim.world.id;
 sim.startWorld();
 assert.equal(sim.world.id,id,'a reload must preserve permanent world identity');
 assert.equal(sim.world.actors.dante.relations.helena,41);
});

test('G: importing a v2 backup follows the same migration path',()=>{
 sim.startWorld();
 const legacy=legacyV2World();
 sim.importWorld(JSON.stringify(legacy));
 assert.equal(sim.world.version,3);
 assert.equal(sim.world.time.day,3);
 assert.equal(sim.world.actors.dante.memories[0].text,'Helena revisou o plano comigo.');
 assert.equal(sim.world.objects[0].id,'legacy-object');
 assert.ok(sim.world.id);
});

test('G: an invalid import leaves both current world and saved storage unchanged',()=>{
 sim.startWorld();
 sim.command('Faça chover');
 sim.setRoom('dante','office',false);
 sim.setRoom('helena','office',false);
 const conv=sim.createConversation(['dante','helena'],{topic:'Revisar o orçamento'});
 sim.advanceConversation(conv.id);
 sim.createCommitment({owner:'dante',beneficiary:'helena',text:'Entregar a revisão',dueInMinutes:90,conversationId:conv.id});
 const original=JSON.stringify(sim.world);
 const saved=localStorage.getItem(sim.KEY);
 const cases=[
  ['missing character',candidate=>delete candidate.actors.helena],
  ['unknown room',candidate=>candidate.actors.dante.room='not-a-room'],
  ['invalid time',candidate=>candidate.time.hour=97],
  ['invalid actor state',candidate=>candidate.actors.dante.mood=null],
  ['events must be an array',candidate=>candidate.events={}],
  ['unknown message recipient',candidate=>candidate.conversations[0].messages[0].recipients=['caio']],
  ['unknown fact holder',candidate=>candidate.facts[0].knownBy.push('ghost')],
  ['unknown group member',candidate=>candidate.groups[0].members.push('ghost')],
  ['unknown commitment owner',candidate=>candidate.commitments[0].owner='ghost'],
 ];
 for(const [label,mutate] of cases){
  const candidate=JSON.parse(original);
  mutate(candidate);
  assert.throws(()=>sim.importWorld(JSON.stringify(candidate)),undefined,label);
  assert.equal(JSON.stringify(sim.world),original,label);
  assert.equal(localStorage.getItem(sim.KEY),saved,label);
 }
 assert.throws(()=>sim.importWorld('{malformed JSON'));
 assert.equal(JSON.stringify(sim.world),original);
 assert.equal(localStorage.getItem(sim.KEY),saved);
});

test('G: every social subsystem survives save, reload and export/import',()=>{
 sim.startWorld();
 sim.setRoom('dante','office',false);
 sim.setRoom('helena','office',false);
 const conv=sim.createConversation(['dante','helena'],{topic:'Entregar o orçamento Aurora'});
 sim.advanceConversation(conv.id);
 sim.advanceConversation(conv.id);
 const fact=sim.createFact('O orçamento Aurora precisa de revisão.',{
  knownBy:['dante'],ownerId:'dante',private:true,source:{type:'experience',label:'Revisão da planilha'},
 });
 sim.shareFact(fact.id,'dante',['helena'],{conversationId:conv.id});
 const group=sim.createGroup('Equipe Aurora',['dante','helena'],{goal:'Revisar os custos do piloto',roomId:'office'});
 assert.ok(group);
 const delivered=sim.createCommitment({owner:'dante',beneficiary:'helena',text:'Conferir as despesas iniciais',dueInMinutes:90,conversationId:conv.id});
 assert.ok(sim.fulfillCommitment(delivered.id));
 const pending=sim.createCommitment({owner:'dante',beneficiary:'helena',text:'Entregar o orçamento Aurora',dueInMinutes:90,conversationId:conv.id});
 assert.ok(pending);
 assert.ok(sim.world.actors.helena.trust.dante>50);
 assert.equal(sim.world.actors.dante.routine.completed,1);
 sim.save();
 const snapshot=JSON.parse(sim.exportWorld());
 sim.startWorld();
 const reloaded=JSON.parse(sim.exportWorld());
 delete snapshot.savedAt;
 delete reloaded.savedAt;
 assert.deepEqual(reloaded,snapshot);
 sim.importWorld(JSON.stringify(snapshot));
 const imported=JSON.parse(sim.exportWorld());
 delete imported.savedAt;
 assert.deepEqual(imported,snapshot);
});
