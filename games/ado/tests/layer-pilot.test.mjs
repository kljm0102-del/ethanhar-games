import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import assert from 'node:assert/strict';
import test from 'node:test';
const source = p => readFileSync(new URL('../'+p, import.meta.url),'utf8');
test('RNG is standalone and preserves legacy LCG sequence', () => {
  const random=runInNewContext(source('src/backend/rng.js')+'\nadoRandom');
  for(const seed of [0,1,42,32020,4294967295]){
    const state={rng:seed}; let expected=seed;
    for(let i=0;i<100;i++){
      expected=(Math.imul(expected,1664525)+1013904223)>>>0;
      assert.equal(random(state),expected/4294967296);
      assert.equal(state.rng,expected);
    }
  }
});
test('hero catalog loads without browser or engine',()=>{
  const heroes=runInNewContext(source('src/data/heroes.js')+'\nADO_HEROES');
  assert.deepEqual(Object.keys(heroes),['scholar','alchemist','envoy','cartographer']);
  for(const hero of Object.values(heroes)){
    assert.equal(hero.deck.length,10);
    assert.ok(hero.deck.every(id=>typeof id==='string'));
  }
});
test('manifest includes each extracted dependency before its consumer',()=>{
  const m=JSON.parse(source('manifest.json'));
  assert.equal(new Set(m.scripts).size,m.scripts.length);
  for(const [a,b] of [['src/backend/rng.js','src/backend/base-engine.js'],['src/data/heroes.js','src/backend/run-controller.js']]){
    assert.ok(m.scripts.includes(a)&&m.scripts.includes(b));
    assert.ok(m.scripts.indexOf(a)<m.scripts.indexOf(b));
  }
  for(const p of [...m.scripts,...m.styles]) assert.ok(readFileSync(new URL('../'+p,import.meta.url)).length>0);
});
