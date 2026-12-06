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

test('data catalogs resolve starting decks, stories, conditions and event rewards', () => {
  const data = runInNewContext([
    source('src/data/base-data.js'),
    source('src/data/story-data.js'),
    source('src/data/heroes.js'),
    source('src/data/cards.js'),
    source('src/data/relics.js'),
    '({ ...__module0, ...__module5, ...ADO_CARDS, RELICS: ADO_RELICS, heroes: ADO_HEROES })'
  ].join('\n'));
  assert.deepEqual(Object.keys(data.heroes).sort(), Object.keys(data.HERO_STORIES).sort());
  for (const id of [...data.STARTER, ...Object.values(data.heroes).flatMap(hero => hero.deck)]) {
    assert.ok(Object.hasOwn(data.CARDS, id), id);
  }
  for (const card of Object.values(data.ALL_CARDS)) {
    assert.ok(Object.hasOwn(data.CONDITIONS, card.condition), card.condition);
  }
  for (const event of data.EVENTS) {
    for (const option of event.options) {
      if (option.card) assert.ok(Object.hasOwn(data.CARDS, option.card), option.card);
      if (option.relic) assert.ok(Object.hasOwn(data.RELICS, option.relic), option.relic);
    }
  }
});
