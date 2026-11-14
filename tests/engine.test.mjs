import test from 'node:test';
import assert from 'node:assert/strict';
import * as sim from '../engine.js';
import {personas, ROOMS} from '../personas.js';

const memory={};
globalThis.localStorage={getItem:k=>memory[k]??null,setItem:(k,v)=>{memory[k]=v;}};

test('CÍVITA: população, comandos, memória, continuidade e invariantes',()=>{
  sim.startWorld();
  assert.equal(personas.length,20);
  assert.equal(personas.filter(p=>p.gender==='M').length,10);
  assert.equal(personas.filter(p=>p.gender==='F').length,10);
  assert.equal(ROOMS.length,8);
  assert.equal(Object.keys(sim.world.actors).length,20);

  sim.command('Crie uma festa na sala');
  sim.command('Faça Dante conversar com Helena');
  assert.ok(sim.world.stats.interactions>=1);
  sim.command('Mande Bianca para o jardim');
  assert.equal(sim.world.actors.bianca.room,'garden');
  sim.command('Mude o humor de Bianca para irritada');
  assert.equal(sim.world.actors.bianca.mood,25);
  sim.command('Crie uma piscina no jardim');
  assert.equal(sim.world.objects.length,1);
  sim.command('Crie projeto festival interno');
  assert.equal(sim.world.projects.length,4);
  sim.command('Faça chover');
  assert.equal(sim.world.world.weather,'Chuva');
  const day=sim.world.time.day;
  sim.command('Avance 3 dias');
  assert.equal(sim.world.time.day,day+3);
  sim.command('Pause');assert.equal(sim.world.time.paused,true);
  sim.command('Retome');assert.equal(sim.world.time.paused,false);

  const initialMemories=sim.world.actors.bianca.memories.length;
  sim.userChat('bianca','Qual é teu maior objetivo?');
  assert.ok(sim.world.actors.bianca.memories.length>initialMemories);
  for(let i=0;i<100;i++)sim.tick();
  assert.ok(sim.exportWorld().includes('bianca'));
  const prior={commands:sim.world.stats.commands,events:sim.world.events.length,day:sim.world.time.day};
  sim.startWorld();
  assert.equal(sim.world.stats.commands,prior.commands);
  assert.equal(sim.world.events.length,prior.events);
  assert.equal(sim.world.time.day,prior.day);
  assert.ok(Object.values(sim.world.actors).every(a=>a.mood>=0&&a.mood<=100));
  assert.ok(Object.values(sim.world.actors).every(a=>Number.isFinite(a.traits.reasoning)));
});
