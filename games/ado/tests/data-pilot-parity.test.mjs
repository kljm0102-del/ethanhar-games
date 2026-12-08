import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { runInNewContext } from 'node:vm';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');

// The pilot still assembles lexical fragments into one closure. Stop before
// audio/UI initialization so both G29 and the candidate run without a browser.
function gameCore(script) {
  const boundary = script.indexOf('const __module20=(()=>{');
  assert.ok(boundary > 0, 'expected the G29 sound module after the run controller');
  const exports = `
    return {
      base: __module0,
      cards: typeof ADO_CARDS === 'undefined' ? {
        CARDS: __module0.CARDS, CONDITIONS: __module0.CONDITIONS, STARTER: __module0.STARTER,
        EXPANSION_CARDS: __module7.EXPANSION_CARDS, DRAFT_CARDS: __module7.DRAFT_CARDS,
        NEW_CARDS: __module7.NEW_CARDS, ALL_CARDS: __module7.ALL_CARDS
      } : ADO_CARDS,
      relics: typeof ADO_RELICS === 'undefined' ? __module0.RELICS : ADO_RELICS,
      pool: __module7, story: __module5, map: __module3,
      regions: __module13, difficulties: __module8.DIFFICULTIES, engine: __module17, profile: __module19,
      chooseReward: typeof chooseReward === "function" ? chooseReward : null,
      observe: __module9.withFeedback, tutorial: __module18,
      session: typeof ADO_SESSION === 'undefined' ? null : ADO_SESSION,
      prismatic: typeof ADO_PRISMATIC === 'undefined' ? null : ADO_PRISMATIC
    };
  })();`;
  return runInNewContext(script.slice(0, boundary) + exports, { structuredClone });
}

const original = read('index.html').match(/<script>([\s\S]*?)<\/script>/);
assert.ok(original, 'expected the standalone G29 game script');
const baseline = gameCore(original[1]);
const manifest = JSON.parse(read('manifest.json'));
const bundle = manifest.scripts.map(read).join('');
const candidate = gameCore(bundle);
// Exercise the stored progression for the future reactivation as well.
const relicEdition = gameCore(bundle.replace('const ADO_RELICS_ACTIVE = false;', 'const ADO_RELICS_ACTIVE = true;'));
const plain = value => JSON.parse(JSON.stringify(value));

test('base, story, hero and pre-expansion card and relic definitions match G29', () => {
  const { CARDS, CONDITIONS, STARTER, RELICS, ...world } = baseline.base;
  assert.deepEqual(plain(candidate.base), plain(world));
  assert.deepEqual(plain(candidate.story), plain(baseline.story));
  const originalCards = plain(candidate.cards);
  for (const section of ['DRAFT_CARDS', 'NEW_CARDS', 'ALL_CARDS']) delete originalCards[section].prismRay;
  for(const id of Object.keys({...originalCards.DICE_OPTIONS,...originalCards.REROLL_SPELLS,...originalCards.SPECIALIST_SPELLS,...originalCards.NATURE_SPELLS,...originalCards.FOCUS_SPELLS,...originalCards.HERO_LINK_SPELLS,...originalCards.FRONTIER_SPELLS,...originalCards.FINAL_SIGNATURES})){
    delete originalCards.ALL_CARDS[id];delete originalCards.NEW_CARDS[id];
  }
  delete originalCards.DICE_OPTIONS;
  delete originalCards.REROLL_SPELLS;
  delete originalCards.SPECIALIST_SPELLS;
  delete originalCards.NATURE_SPELLS;
  delete originalCards.FOCUS_SPELLS;
  delete originalCards.HERO_LINK_SPELLS;
  delete originalCards.FRONTIER_SPELLS;
  delete originalCards.FINAL_SIGNATURES;
  for(const key of ['upper','lower','lowPair','highPair'])delete originalCards.CONDITIONS[key];
  const expectedCards = plain(baseline.cards);
  for (const section of ['DRAFT_CARDS', 'NEW_CARDS', 'ALL_CARDS']) {
    expectedCards[section].lowTideWard.name = '돌비늘 방패';
  }
  assert.deepEqual(originalCards, expectedCards);
  const originalRelics = Object.fromEntries(Object.entries(candidate.relics).filter(([id]) => !candidate.prismatic.isRelic(id) && Object.hasOwn(baseline.relics,id)));
  assert.deepEqual(plain(originalRelics), plain(baseline.relics));
  assert.deepEqual(plain(candidate.profile.HEROES), plain(baseline.profile.HEROES));
});

test('all card prices and ordered reward pools match G29', () => {
  const cardIds = Object.keys(baseline.cards.ALL_CARDS);
  for (const id of cardIds) {
    assert.equal(candidate.pool.cardPrice(id), baseline.pool.cardPrice(id), id);
  }
  for (const cardPool of [undefined, baseline.pool.EXPANDED_CARD_POOL, baseline.pool.DRAFT_CARD_POOL]) {
    for (const heroId of Object.keys(baseline.profile.HEROES)) {
      for (const identity of [undefined, 'identity-v2']) {
        const run = { cardPool, heroId, identity };
        assert.deepEqual(plain(candidate.pool.rewardPool(run)), plain(baseline.pool.rewardPool(run)));
        for (const id of cardIds) {
          assert.equal(candidate.pool.availableCard(run, id), baseline.pool.availableCard(run, id), id);
        }
      }
    }
  }
});

function enterBattle(game, hero, seed, difficulty) {
  const profile = game.profile.emptyProfile();
  profile.hero = hero;
  profile.run = game.profile.campaignRun(profile, seed, difficulty, true, true);
  const route = game.map.routeChoices(profile.run).find(node => node.type === 'battle');
  assert.ok(route, 'expected an opening battle');
  assert.ok(game.engine.enterRoute(profile.run, route.id).ok);
  return profile;
}

test('G29 combat saves resume and advance identically for each hero and difficulty', () => {
  for (const hero of Object.keys(baseline.profile.HEROES)) {
    for (const difficulty of Object.keys(baseline.difficulties)) {
      for (const seed of [1, 42, 32020, 4294967295]) {
        const before = enterBattle(baseline, hero, seed, difficulty);
        const after = enterBattle(candidate, hero, seed, difficulty);
        const scenario = [hero, difficulty, seed].join('/');
        assert.deepEqual(plain(after), plain(before), scenario);

        const saved = new Map();
        const storage = { getItem: key => saved.get(key), setItem: (key, value) => saved.set(key, value) };
        assert.ok(baseline.profile.createProfileStore(storage).save(before));
        const oldLoad = baseline.profile.createProfileStore(storage).data;
        const newLoad = candidate.profile.createProfileStore(storage).data;
        assert.equal(newLoad.run.seed, seed);
        assert.deepEqual(plain(newLoad), plain(oldLoad), scenario);

        const runs = [[baseline, before], [candidate, after], [baseline, oldLoad], [candidate, newLoad]];
        const card = before.run.combat.hand.find(card => baseline.engine.available(before.run, card.uid));
        if (card) {
          const dice = baseline.engine.available(before.run, card.uid);
          for (const [game, profile] of runs) assert.ok(game.engine.cast(profile.run, card.uid, dice).ok, scenario);
          assert.deepEqual(plain(after), plain(before), scenario);
          assert.deepEqual(plain(newLoad), plain(oldLoad), scenario);
        }

        for (let turn = 0; turn < 3 && before.run.screen === 'combat'; turn++) {
          for (const [game, profile] of runs) {
            assert.ok(game.engine.endTurn(profile.run).ok, scenario);
          }
          assert.deepEqual(plain(after), plain(before), scenario);
          assert.deepEqual(plain(newLoad), plain(oldLoad), scenario);
        }
      }
    }
  }
});

test('session executes combat with the same outcome, events and save data as G29', () => {
  const before = enterBattle(baseline, 'scholar', 32020, 'standard');
  const after = enterBattle(candidate, 'scholar', 32020, 'standard');
  const storage = new Map();
  const session = candidate.session.createCampaignSession(() => storageAdapter(storage));

  const card = before.run.combat.hand.find(card => baseline.engine.available(before.run, card.uid));
  assert.ok(card);
  const dice = baseline.engine.available(before.run, card.uid);
  for (const [type, args] of [
    ['cast', [card.uid, [-1], false]],
    ['cast', [card.uid, dice, false]],
    ['endTurn', []]
  ]) {
    const expected = baseline.observe(before.run, () => baseline.engine[type](before.run, ...args));
    const actual = candidate.session.executeRunAction(after.run, type, args);
    assert.deepEqual(plain(actual), plain(expected), type);
    assert.deepEqual(plain(after.run), plain(before.run), type);
  }

  session.saveRun(after, after.run);
  const reopened = candidate.session.createCampaignSession(() => storageAdapter(storage)).store.data;
  assert.deepEqual(plain(reopened), plain(candidate.profile.validateProfile(storage.get('arkenia-g24-common'))));
  assert.equal(reopened.run.combat.turn, 2);
});

function storageAdapter(storage) {
  return {
    getItem: key => storage.get(key) ?? null,
    setItem: (key, value) => storage.set(key, value)
  };
}

test('campaign saves prefer the current key, read legacy keys and retain backup compatibility', () => {
  const keys = ['arkenia-g24-common', 'arkenia-campaign-candidate-v1', 'arkenia-profile-v2', 'arkenia-profile-v1'];
  const storage = new Map(keys.map((key, i) => [
    key, JSON.stringify(enterBattle(baseline, 'scholar', i + 1, 'standard'))
  ]));
  for (const [i, key] of keys.entries()) {
    const session = candidate.session.createCampaignSession(() => storageAdapter(storage));
    assert.equal(session.store.data.run.seed, i + 1);
    storage.delete(key);
  }

  const session = candidate.session.createCampaignSession(() => storageAdapter(storage));
  const profile = session.store.replace(JSON.stringify(enterBattle(baseline, 'scholar', 42, 'standard')));
  session.markTutorialSeen(profile);
  assert.equal(session.readTutorialFlag(), true);
  assert.equal(JSON.parse(storage.get(keys[0])).tutorialSeen, true);
  assert.deepEqual(JSON.parse(session.store.export()), JSON.parse(storage.get(keys[0])));
  assert.deepEqual([...storage.keys()], [keys[0], 'arkenia-tutorial-v1']);
});

test('tutorial commands and spectator progression stay separate from the main save', () => {
  const profile = enterBattle(baseline, 'scholar', 32020, 'standard');
  const saved = JSON.stringify(profile);
  const storage = new Map([['arkenia-g24-common', saved]]);
  const session = candidate.session.createCampaignSession(() => storageAdapter(storage));
  const practice = candidate.tutorial.createTutorial();
  const expectedPractice = baseline.tutorial.createTutorial();

  const expected = baseline.observe(expectedPractice.run, () => baseline.tutorial.tutorialAction(expectedPractice, 'next', []));
  const actual = candidate.session.executeRunAction(practice.run, 'next', [], practice);
  assert.deepEqual(plain(actual), plain(expected));
  assert.deepEqual(plain(practice), plain(expectedPractice));

  const guest = enterBattle(candidate, 'scholar', 1, 'standard');
  const combatKey = guest.run.combat.key;
  candidate.session.syncProgress(guest, guest.run);
  assert.ok(guest.codex.seen.includes(combatKey));
  assert.deepEqual(plain(session.store.data), plain(candidate.profile.validateProfile(saved)));
  assert.equal(storage.get('arkenia-g24-common'), saved);
});


test('the light card and staged relics are exclusive to the new campaign edition', () => {
  const profile = relicEdition.profile.emptyProfile();
  profile.hero = 'scholar';
  const oldRun = relicEdition.profile.campaignRun(profile, 42, 'deep', true, true);
  const run = relicEdition.profile.campaignRun(profile, 42, 'deep', true, true, true);
  assert.ok(!relicEdition.pool.rewardPool(oldRun).includes('prismRay'));
  assert.ok(relicEdition.pool.rewardPool(run).includes('prismRay'));
  assert.equal(relicEdition.prismatic.eligible(oldRun,18), null);
  assert.equal(relicEdition.prismatic.eligible(run,1), null);
  assert.equal(relicEdition.prismatic.eligible(run,2), 'zLinelight1');
  run.relics.push('zLinelight1');
  assert.equal(relicEdition.prismatic.eligible(run,8), null);
  run.deck.push({id:'theorem',uid:++run.seq,up:false});
  assert.equal(relicEdition.prismatic.eligible(run,8), null, 'copies of one light card do not unlock a tier');
  run.deck.push({id:'prismRay',uid:++run.seq,up:false});
  assert.equal(relicEdition.prismatic.eligible(run,7), null);
  assert.equal(relicEdition.prismatic.eligible(run,8), 'zLinelight2');
  run.relics.splice(0,1,'zLinelight2');
  run.deck.push({id:'traceGlyph',uid:++run.seq,up:false});
  assert.equal(relicEdition.prismatic.eligible(run,17), null);
  assert.equal(relicEdition.prismatic.eligible(run,18), 'zLinelight3');
  profile.run = run;
  assert.equal(relicEdition.profile.validateProfile(JSON.stringify(profile)).run.relics[0], 'zLinelight2');
  run.relics.push('zLinelight1');
  assert.throws(() => relicEdition.profile.validateProfile(JSON.stringify(profile)));
});

test('prism ray forecasts the current tune reserve and the crown triggers once per turn across reload', () => {
  const profile = relicEdition.profile.emptyProfile();
  profile.hero = 'scholar';
  const r = profile.run = relicEdition.profile.campaignRun(profile, 42, 'deep', true, true, true);
  r.relics.push('zLinelight3');
  for(const id of ['prismRay','prismRay','foldedIndex'])r.deck.push({id,uid:++r.seq,up:false});
  const battle = relicEdition.map.routeChoices(r).find(n => n.type === 'battle');
  assert.ok(relicEdition.engine.enterRoute(r,battle.id).ok);
  const cards = r.combat.hand.concat(r.combat.draw);
  r.combat.hand = cards.filter(c => ['prismRay','foldedIndex'].includes(c.id));
  r.combat.draw = cards.filter(c => !['prismRay','foldedIndex'].includes(c.id));
  r.combat.dice = [3,1,2].map(value => ({id:++r.seq,value,carried:false}));
  const [first, second, support] = r.combat.hand.filter(c=>c.id==='prismRay').concat(r.combat.hand.find(c=>c.id==='foldedIndex'));
  const [spend, lowest, last] = r.combat.dice.map(d=>d.id);
  r.combat.tunes=9;
  assert.equal(relicEdition.engine.preview(r,first.uid,[spend]).focusBonus,6);
  r.combat.tunes=1;
  const forecast = relicEdition.engine.preview(r,first.uid,[spend]);
  assert.equal(forecast.focusBonus,2);
  assert.deepEqual(plain(forecast.prismatic), {relic:'zLinelight3',damage:1,block:0,tunes:1,dieId:lowest,dieValue:1});
  assert.ok(relicEdition.session.executeRunAction(r,'cast',[first.uid,[spend]]).result.ok);
  assert.equal(r.combat.tunes,2);
  assert.equal(r.combat.dice.find(d=>d.id===lowest).value,6);
  const restored=relicEdition.profile.validateProfile(JSON.stringify(profile)).run;
  const secondForecast=relicEdition.engine.preview(restored,second.uid,[lowest]);
  assert.equal(secondForecast.focusBonus,4);
  assert.equal(secondForecast.prismatic.tunes,0);
  assert.equal(secondForecast.prismatic.dieId,null);
  const defensive=relicEdition.engine.preview(restored,support.uid,[last]);
  assert.deepEqual(plain(defensive.ranges.block),[1,1]);
  assert.ok(relicEdition.engine.endTurn(restored).ok);
  assert.equal(restored.combat.prismaticTriggered,undefined);
});


test('balance build suspends existing relics, drops and duplicate compensation', () => {
  const { profile:P, engine:E, prismatic, relics } = candidate;
  const profile=P.emptyProfile();
  profile.hero='scholar';
  const r=profile.run=P.campaignRun(profile,42,'standard',true,true,true);
  assert.equal(r.relics.length,0);
  r.relics.push('zLinelight3','compass','shard','lens');
  const held=Array.from(r.relics);
  r.player.hp-=12;
  const hp=r.player.hp;
  for(const id of Object.keys(relics)){
    assert.equal(E.has(r,id),false);
    assert.equal(E.grantRelic(r,id),null);
  }
  assert.deepEqual(Array.from(r.relics),held);
  assert.equal(r.player.hp,hp);
  assert.equal(prismatic.eligible(r,18),null);
  assert.equal(prismatic.castEffects(r,'light',{damage:4},[]),null);
  assert.ok(candidate.pool.rewardPool(r).includes('prismRay'));
  const loaded=P.validateProfile(JSON.stringify(profile)).run;
  assert.deepEqual(Array.from(loaded.relics),held);
  assert.equal(E.has(loaded,'compass'),false);
  for(const type of ['elite','midboss']){
    E.startCombat(r,'slagwarden',type,{floor:8});
    assert.equal(r.player.block,0);
    r.combat.enemy.hp=1;
    r.combat.enemy.block=r.combat.enemy.armor=0;
    assert.ok(E.basic(r,r.combat.dice[0].id,'attack').ok);
    assert.equal(r.screen,'reward');
    assert.ok(r.rewards.length>0);
    if(type==='elite')assert.equal(r.lastRelic,null);
    else assert.match(r.lastRelic,/^관문 보급 HP/);
    assert.deepEqual(Array.from(r.relics),held);
  }
});

test('relic-only events cannot charge HP and mixed events keep normal healing',()=>{
  const {profile:P,engine:E}=candidate;
  const p=P.emptyProfile();p.hero='scholar';
  const r=P.campaignRun(p,42,'standard',true,true,true);
  r.player.hp=30;r.screen='event';r.event=3;
  assert.equal(E.chooseEvent(r,0).ok,false);
  assert.equal(r.player.hp,30);
  assert.equal(E.chooseEvent(r,1).ok,true);
  const hp=r.player.hp;
  r.screen='event';r.event=1;
  assert.ok(E.chooseEvent(r,0).ok);
  assert.ok(r.player.hp>hp);
  assert.equal(r.relics.length,0);
});

test('dice option edition preserves old pools and enforces both faces even on forced casts',()=>{
  const {profile:P,engine:E,cards,pool}=candidate;
  const profile=P.emptyProfile();profile.hero='scholar';
  const r=P.campaignRun(profile,42,'standard',true,true,true);
  const old={...r};delete old.cardEdition;
  const options=Object.entries(cards.DICE_OPTIONS);
  assert.equal(options.length,8);
  for(const [id,card] of options){
    assert.ok(pool.availableCard(r,id));
    assert.equal(pool.availableCard(old,id),false);
    for(let a=1;a<=6;a++)for(let b=1;b<=6;b++){
      if(card.need!==2)continue;
      const expected=card.condition==='highPair'?a>=5&&b>=5:a<=4&&b<=4;
      assert.equal(E.meets(card,[a,b]),expected);
    }
  }
  E.startCombat(r,'slagwarden','battle',{floor:12});
  const c=r.combat;
  c.hand=['zenithCrush','nibVolley','oddJab'].map(id=>({id,uid:++r.seq}));
  c.dice=[2,5,6,5].map(value=>({id:++r.seq,value}));
  const [crush,volley,jab]=c.hand;
  const [low,high,six,more]=c.dice.map(d=>d.id);
  for(const h of [crush,volley]){
    assert.equal(E.preview(r,h.uid,[low,high],true).ok,false);
    assert.equal(E.preview(r,h.uid,[high,high]).ok,false);
  }
  assert.deepEqual(plain(E.matchingDice(r,crush.uid,[high])).sort(),[high,six,more].sort());
  const initial=E.preview(r,crush.uid,[high,six]).damage;
  assert.ok(E.cast(r,jab.uid,[more]).ok);
  assert.ok(E.preview(r,crush.uid,[high,six]).damage>initial);
  assert.ok(E.cast(r,crush.uid,[high,six]).ok);
  assert.equal(c.dice.length,1);
});

test('index refunds the same low die only on the first normal use, across save and reload',()=>{
  const {profile:P,engine:E,map}=candidate;
  const p=P.emptyProfile();p.hero='scholar';
  const r=p.run=P.campaignRun(p,17,'standard',true,true,true);
  for(let i=0;i<2;i++)r.deck.push({id:'spectrumIndex',uid:++r.seq,up:false});
  assert.ok(E.enterRoute(r,map.routeChoices(r).find(n=>n.type==='battle').id).ok);
  const c=r.combat, all=c.hand.concat(c.draw);
  c.hand=all.filter(h=>h.id==='spectrumIndex');c.draw=all.filter(h=>h.id!=='spectrumIndex');
  const [first,second]=c.hand;c.dice[0].value=4;
  const id=c.dice[0].id, qty=c.dice.length;
  assert.equal(E.preview(r,first.uid,[id]).card.draw,1);
  assert.ok(E.cast(r,first.uid,[id]).ok);
  assert.equal(c.dice.length,qty);
  const loaded=P.validateProfile(JSON.stringify(p)).run;
  assert.equal(E.preview(loaded,second.uid,[id]).card.draw,2);
  assert.ok(E.cast(loaded,second.uid,[id]).ok);
  assert.ok(!loaded.combat.dice.some(d=>d.id===id));
  assert.ok(E.endTurn(loaded).ok);
  assert.equal(loaded.combat.indexRefundUsed,undefined);
});

test('previous direct-draw runs trade one die for one card once; immediate generators and free spells exhaust',()=>{
  const {profile:P,engine:E,map,cards}=candidate;
  const p=P.emptyProfile();p.hero='scholar';
  const r=p.run=P.campaignRun(p,42,'standard',true,true,true);
  delete r.rerollSupply;delete r.fixedSupply;
  r.directDraw=1;
  assert.equal(P.validateProfile(JSON.stringify(p)).run.directDraw,1);
  assert.ok(E.enterRoute(r,map.routeChoices(r).find(n=>n.type==='battle').id).ok);
  const c=r.combat, dice=c.dice.length,hand=c.hand.length;
  assert.equal(E.convertDie(r,c.dice[0].id).drawn,1);
  assert.equal(c.hand.length,hand+1);
  assert.equal(c.dice.length,dice-1);
  assert.equal(E.convertDie(r,c.dice[0].id).ok,false);
  assert.equal(P.validateProfile(JSON.stringify(p)).run.combat.converted,true);
  for(const id of Object.keys(cards.ALL_CARDS)){
    for(const upgraded of [false,true]){
      const spell=E.upgradedSpell(id,upgraded,r);
      if(!spell.curse && (spell.need===0||spell.gainDice))assert.equal(spell.exhaust,true,id);
    }
  }
});

test('fixed supply ignores leftovers, preserves a chosen spell and die, and keeps order bonuses',()=>{
 const {profile:P,engine:E,map}=candidate;
 const p=P.emptyProfile();p.hero='scholar';
 const r=p.run=P.campaignRun(p,42,'standard',true,true,true);
 delete r.rerollSupply; // Previous fixed-supply save.
 assert.equal(r.fixedSupply,true);
 assert.ok(E.enterRoute(r,map.routeChoices(r).find(n=>n.type==='battle').id).ok);
 const c=r.combat,card=c.hand[0],die=c.dice[0];
 assert.equal(c.dice.length,3);
 assert.equal(E.convertDie(r,die.id).ok,false);
 assert.equal(c.dice.length,3);
 assert.ok(E.retainCard(r,card.uid).ok);
 assert.ok(E.observe(r,die.id).ok);
 c.nextDice=1;c.nextDraw=1;
 assert.equal(E.resourcePlan(r).dice,4);
 assert.equal(E.resourcePlan(r).draw,4);
 const loaded=P.validateProfile(JSON.stringify(p)).run;
 assert.ok(E.endTurn(loaded).ok);
 const next=loaded.combat;
 assert.ok(next.hand.some(h=>h.uid===card.uid));
 assert.ok(next.dice.some(d=>d.id===die.id&&d.value===die.value&&d.carried));
 assert.equal(next.dice.length,5);
});

test('reroll edition carries newest six cards, five loose dice and a separate locked face across saves',()=>{
 const {profile:P,engine:E,map,pool,cards}=candidate;
 const p=P.emptyProfile();p.hero='scholar';
 const r=p.run=P.campaignRun(p,42,'standard',true,true,true);
 for(const [id,card] of Object.entries(cards.REROLL_SPELLS)){
  assert.ok(pool.availableCard(r,id));
  assert.equal(pool.availableCard({...r,rerollSupply:undefined},id),false);
  for(let a=1;a<=6;a++)for(let b=1;b<=6;b++){
   const expected={lower:a<=4,upper:a>=5,lowPair:a<=4&&b<=4,highPair:a>=5&&b>=5,odd:a%2===1,even:a%2===0};
   assert.equal(E.meets(card,card.need===2?[a,b]:[a]),expected[card.condition]);
  }
 }
 assert.ok(E.enterRoute(r,map.routeChoices(r).find(n=>n.type==='battle').id).ok);
 const c=r.combat;
 E.drawCards(r,3);
 assert.ok(c.hand.length>6);
 const kept=c.hand.slice(-6).map(h=>h.uid);
 while(c.dice.length<7)c.dice.push({id:++r.seq,value:3,carried:false});
 const locked=c.dice[0];
 assert.ok(E.observe(r,locked.id).ok);
 assert.equal(E.retainCard(r,c.hand[0].uid).ok,false);
 const loaded=P.validateProfile(p);
 assert.ok(E.endTurn(loaded.run).ok);
 const next=loaded.run.combat;
 assert.deepEqual(plain(next.hand.slice(0,6).map(h=>h.uid)),plain(kept));
 assert.equal(next.dice.length,9);
 assert.ok(next.dice.some(d=>d.id===locked.id&&d.value===locked.value&&d.carried));
 assert.ok(E.observe(loaded.run,locked.id).ok);
 assert.ok(P.validateProfile(loaded).run.rerollSupply);
});

test('specialist spells enter new expeditions and leave previous reward pools intact',()=>{
 const {profile:P,pool,cards}=candidate;
 const p=P.emptyProfile();p.hero='scholar';
 const r=P.campaignRun(p,42,'standard',true,true,true);
 for(const id of Object.keys(cards.SPECIALIST_SPELLS)){
  assert.ok(pool.rewardPool(r).includes(id));
  assert.equal(pool.availableCard({...r,specialistSpells:undefined},id),false);
 }
});

test('nature spells use their own combat affinity and enter only new expedition pools',()=>{
 const {profile:P,engine:E,pool,map}=candidate;
 const p=P.emptyProfile();p.hero='scholar';
 for(const [key,expected] of [['scorpion',1.3],['pitcher',0.75],['orb',1]]){
  const r=p.run=P.campaignRun(p,42,'standard',true,true,true);
  for(const id of ['briarSnare','wildwoodWard']){
   assert.ok(pool.rewardPool(r).includes(id));
   assert.equal(pool.availableCard({...r,natureSpells:undefined},id),false);
  }
  assert.ok(E.enterRoute(r,map.routeChoices(r).find(n=>n.type==='battle').id).ok);
  E.startCombat(r,key,'battle',{floor:6});
  const c=r.combat;
  for(const [id,faces] of [['briarSnare',[2]],['wildwoodWard',[5,6]]]){
   const h={id,uid:++r.seq,up:false};c.hand.push(h);
   c.dice=faces.map(value=>({value,id:++r.seq,carried:false}));
   const ids=c.dice.map(d=>d.id),a=E.preview(r,h.uid,ids);
   assert.ok(a.ok);assert.equal(a.element,'nature');assert.equal(a.affinity,expected);
   assert.ok(E.cast(r,h.uid,ids).ok);assert.ok(c.heroElements.includes('nature'));
  }
 }
});

test('iron shell grants one extra supply draw only after blocking an entire direct attack',()=>{
 const {profile:P,engine:E,map}=candidate;
 for(const [attack,hits,baseBlock,reward] of [[3,2,100,1],[8,2,0,0],[0,1,100,0]]){
  const p=P.emptyProfile();p.hero='scholar';
  const r=p.run=P.campaignRun(p,42,'standard',true,true,true);
  for(let i=0;i<2;i++)r.deck.push({id:'ironShell',uid:++r.seq,up:false});
  assert.ok(E.enterRoute(r,map.routeChoices(r).find(n=>n.type==='battle').id).ok);
  const c=r.combat,all=c.hand.concat(c.draw);
  c.hand=all.filter(h=>h.id==='ironShell');c.draw=all.filter(h=>h.id!=='ironShell');
  for(const h of [...c.hand]){const d=c.dice[0];d.value=5;assert.ok(E.cast(r,h.uid,[d.id]).ok);}
  const loaded=P.validateProfile(p).run;
  assert.equal(loaded.combat.guardDrawReady,true);
  loaded.player.block=baseBlock;
  loaded.combat.enemy.pattern=[{label:'검증',attack,hits}];
  const base=E.resourcePlan(loaded).draw;
  assert.ok(E.endTurn(loaded).ok);
  assert.equal(loaded.combat.guardDrawReady,undefined);
  assert.equal(loaded.combat.supply.draw,base+reward);
  assert.equal(loaded.combat.hand.length,base+reward);
 }
});

test('focus spells use two low dice or a single six and respect the expedition reward edition',()=>{
 const {profile:P,engine:E,cards,pool}=candidate;
 const p=P.emptyProfile();p.hero='scholar';
 const r=P.campaignRun(p,42,'standard',true,true,true);
 for(const [id,card] of Object.entries(cards.FOCUS_SPELLS)){
  assert.ok(pool.rewardPool(r).includes(id));
  assert.equal(pool.availableCard({...r,focusSpells:undefined},id),false);
  for(let a=1;a<=6;a++)for(let b=1;b<=6;b++){
   assert.equal(E.meets(card,card.need===1?[a]:[a,b]),card.need===1?a===6:a<=4&&b<=4);
  }
 }
});

test('Noah retains both coordinate supply bonuses in reroll expeditions',()=>{
 const {profile:P,engine:E,map}=candidate;
 const p=P.emptyProfile();p.hero='cartographer';
 const r=p.run=P.campaignRun(p,42,'standard',true,true,true);
 assert.ok(E.enterRoute(r,map.routeChoices(r).find(n=>n.type==='battle').id).ok);
 const c=r.combat;
 assert.equal(c.dice.length,4);
 assert.equal(E.resourcePlan(r).draw,3);
 const d=c.dice[0];assert.ok(E.observe(r,d.id).ok);
 const saved=P.validateProfile(p).run;
 assert.equal(E.resourcePlan(saved).draw,4);
 assert.ok(E.endTurn(saved).ok);
 assert.equal(saved.combat.dice.length,8);
 assert.equal(saved.combat.supply.draw,4);
 assert.ok(saved.combat.dice.some(x=>x.id===d.id&&x.value===d.value));
});

test('signature roles use retained defense or a high die actually left in observation',()=>{
 const {engine:E,profile:P,map}=candidate;
 for(const [hero,id] of [['envoy','snowRampart'],['cartographer','farMark']]){
  const p=P.emptyProfile();p.hero=hero;
  const r=p.run=P.campaignRun(p,42,'standard',true,true,true);
  const h={id,uid:++r.seq,up:false};r.deck.push(h);
  assert.ok(E.enterRoute(r,map.routeChoices(r).find(n=>n.type==='battle').id).ok);
  const c=r.combat;
  if(hero==='envoy'){
   r.player.block=40;assert.ok(E.endTurn(r).ok);
   assert.equal(c.turnRetainedBlock,8);
  }
  const all=c.hand.concat(c.draw,c.discard);c.hand=[all.find(x=>x.uid===h.uid)];
  c.draw=all.filter(x=>x.uid!==h.uid);c.discard=[];
  const die=c.dice[0];die.value=hero==='envoy'?5:1;
  if(hero==='envoy'){
   assert.equal(E.preview(r,h.uid,[die.id]).card.damage,8);
   r.player.block=33;assert.equal(E.preview(r,h.uid,[die.id]).card.damage,8);
   die.value=1;assert.ok(!E.preview(r,h.uid,[die.id],true).card.damage);
  }else{
   assert.ok(E.cast(r,h.uid,[die.id]).ok);
   const kept=c.dice[0];kept.value=6;assert.ok(E.observe(r,kept.id).ok);
   const loaded=P.validateProfile(p).run;
   const ordinary=E.resourcePlan({...loaded,combat:{...loaded.combat,prepareHigh:false}}).dice;
   assert.equal(E.resourcePlan(loaded).dice,ordinary+1);
   loaded.combat.observed.value=4;assert.equal(E.resourcePlan(loaded).dice,ordinary);
   assert.ok(E.endTurn(loaded).ok);assert.ok(!loaded.combat.prepareHigh);
  }
 }
});

test('signature finishers check prior distinct elements and pre-cast instability',()=>{
 const {engine:E,profile:P,pool,map}=candidate;
 for(const [hero,id] of [['scholar','spectrumFall'],['alchemist','flashIgnition']]){
  const p=P.emptyProfile();p.hero=hero;
  const r=P.campaignRun(p,42,'standard',true,true,true);
  assert.ok(pool.rewardPool(r).includes(id));
  assert.equal(pool.availableCard({...r,heroLinks:undefined},id),false);
  assert.equal(pool.availableCard({...r,heroId:'envoy'},id),false);
  assert.ok(E.enterRoute(r,map.routeChoices(r).find(n=>n.type==='battle').id).ok);
  const c=r.combat,h={id,uid:++r.seq,up:false};c.hand.push(h);
  const d=c.dice[0];d.value=5;
  const damage=()=>E.preview(r,h.uid,[d.id]).card.damage;
  assert.equal(damage(),8);
  if(hero==='scholar'){c.heroElements=['light','ice'];assert.equal(damage(),8);c.heroElements=['ice','metal'];assert.equal(damage(),16);}
  else{c.instability=2;assert.equal(damage(),8);c.instability=3;assert.equal(damage(),14);}
  d.value=2;assert.equal(E.preview(r,h.uid,[d.id],true).card.damage,8);
 }
});

test('frontier signature spells follow hero, save edition and pre-cast requirements',()=>{
 const {engine:E,profile:P,pool,map}=candidate;
 const cases=[
  ['scholar','prismSeed',2,'tune',0,1,r=>{r.combat.heroElements=['ice'];}],
  ['scholar','prismAegis',5,'block',9,14,r=>{r.combat.heroElements=['ice','nature'];}],
  ['alchemist','cinderSiphon',2,'draw',0,1,r=>{r.combat.enemy.burn=1;}],
  ['alchemist','sealedFurnace',5,'block',10,15,r=>{r.combat.instability=3;}],
  ['envoy','frostThorn',2,'damage',3,8,r=>{r.player.block=5;}],
  ['envoy','winterHammer',5,'damage',9,15,r=>{r.combat.enemy.weak=1;}],
  ['envoy','sleetMantle',2,'draw',0,1,r=>{r.player.block=5;}],
  ['cartographer','cometTurn',5,'damage',9,15,r=>{r.combat.lastDiceBand='lowPair';}],
  ['cartographer','moonWake',2,'draw',0,2,r=>{r.combat.lastDiceBand='highPair';}]
 ];
 for(const [hero,id,face,field,before,after,activate] of cases){
  const p=P.emptyProfile();p.hero=hero;
  const r=P.campaignRun(p,42,'standard',true,true,true,true);
  assert.equal(pool.rewardPool(r).filter(key=>candidate.cards.ALL_CARDS[key].hero===hero).length,12);
  assert.equal(pool.availableCard({...r,frontierSpells:undefined,signatureTwelve:undefined},id),false);
  assert.equal(pool.availableCard({...r,heroId:hero==='scholar'?'envoy':'scholar'},id),false);
  assert.ok(E.enterRoute(r,map.routeChoices(r).find(n=>n.type==='battle').id).ok);
  const c=r.combat,h={id,uid:++r.seq,up:false};c.hand.push(h);
  const d=c.dice[0];d.value=face;r.player.block=0;
  const value=()=>E.preview(r,h.uid,[d.id]).card[field]||0;
  assert.equal(value(),before);activate(r);assert.equal(value(),after);
 }
});

test('flash distillation charges the revised instability only in new campaigns',()=>{
 const {engine:E,profile:P,map}=candidate;
 const p=P.emptyProfile();p.hero='alchemist';
 const r=P.campaignRun(p,42,'standard',true,true,true,true);
 assert.ok(E.enterRoute(r,map.routeChoices(r).find(n=>n.type==='battle').id).ok);
 const c=r.combat,h={id:'flashDistill',uid:++r.seq,up:false};c.hand.push(h);
 c.heroTriggered=true;c.instability=2;c.dice[0].value=5;
 const die=c.dice[0].id;
 assert.equal(E.upgradedSpell(h.id,false,{...r,saferDistill:undefined}).instability,2);
 const preview=E.preview(r,h.uid,[die]);
 assert.equal(preview.afterInstability,3);
 assert.ok(E.cast(r,h.uid,[die]).ok);
 assert.equal(c.instability,3);
});


test('automatic rewards consider flexible cards in large decks and can decline duplicates', () => {
 const {profile, engine, cards, chooseReward} = candidate;
 const p = profile.emptyProfile(); p.hero = 'envoy';
 const r = profile.campaignRun(p,42,'standard',true,true,true,true);
 const choose = ids => chooseReward(r,ids,engine,cards.ALL_CARDS);
 r.deck = Array.from({length:16},(_,i)=>({id:'ashLance',uid:i+1,up:false}));
 assert.equal(choose(['ashLance','iceBastion']), 'iceBastion');
 r.deck.forEach(c=>{c.id='ironShell';});
 assert.equal(choose(['ironShell','frostBreak']), 'frostBreak');
 assert.equal(choose(['ironShell']),null);
});

test('life bloom retains block and exhaust with edition-specific healing',()=>{
 const {profile,engine}=candidate;
 const p=profile.emptyProfile();p.hero='envoy';
 const r=profile.campaignRun(p,42,'standard',true,true,true,true);
 for(const up of [false,true]){
  const card=engine.upgradedSpell('lifebloom',up,r);
  assert.equal(card.heal,6);assert.equal(card.block,3);assert.ok(card.exhaust);
  assert.equal(engine.upgradedSpell('lifebloom',up,{...r,temperedBloom:undefined}).heal,8);
 }
});

test('equipped scales exchange on even combat turns and preserve the stored die', () => {
  const { engine, profile } = candidate;
  for (const [item, amount] of [['smallScale', 1], ['deepScale', 2]]) {
    const p = profile.emptyProfile();
    p.hero = 'scholar';
    const run = profile.campaignRun(p, 42, 'standard', true, true, true, true);
    run.relics = [item];
    engine.startCombat(run, 'grimoire', 'battle');
    for (const turn of [1, 2, 3, 4]) {
      const combat = run.combat;
      combat.turn = turn;
      combat.dice = [2, 4].map(value => ({ id: ++run.seq, value, carried: false }));
      combat.observed = { id: ++run.seq, value: 6, carried: true };
      combat.hand = ['crackedseal', 'bolt', 'shield'].map(id => ({ id, uid: ++run.seq, up: false }));
      const saved = JSON.parse(JSON.stringify(run));
      const plan = engine.resourcePlan(saved);
      const expected = turn % 2 === 0 ? amount : 0;
      assert.equal(plan.fromHand, expected);
      assert.equal(plan.fromDice, expected);
      assert.equal(plan.carried, 1);
      assert.ok(engine.endTurn(saved).ok);
      assert.equal(saved.combat.turn, turn + 1);
      assert.ok(saved.combat.hand.some(card => card.id === 'crackedseal'));
      assert.ok(saved.combat.dice.some(die => die.carried && die.value === 6));
      assert.equal(saved.combat.dice.length, plan.totalDice);
    }
  }
});

test('core phase changes at the turn boundary and survives a saved combat', () => {
  const {engine, profile} = candidate;
  const p = profile.emptyProfile();
  p.hero = 'envoy';
  const r = p.run = profile.campaignRun(p, 42, 'deep', true, true, true, true);
  engine.startCombat(r, 'furnaceheart', 'midboss', {floor:13});
  const c = r.combat;
  c.enemy.hp = Math.floor(c.enemy.maxHp / 2);
  assert.equal(engine.intent(r).label, '점화 박동');
  assert.ok(engine.endTurn(r).ok);
  assert.equal(c.coreOpenedTurn, 2);
  assert.equal(engine.intent(r).opening, 3);
  const loaded = JSON.parse(JSON.stringify(r));
  assert.deepEqual(plain(engine.intent(loaded)), plain(engine.intent(r)));
  assert.ok(engine.endTurn(loaded).ok);
  assert.equal(engine.intent(loaded).label, '열린 노심 분출');
  delete r.monsterPhases;
  engine.startCombat(r, 'furnaceheart', 'midboss', {floor:13});
  r.combat.enemy.hp = 1;
  assert.ok(engine.endTurn(r).ok);
  assert.equal(r.combat.coreOpenedTurn, undefined);
});

test('shatter forecast responds to block, direct damage and alternate interrupt', () => {
  const {engine, profile} = candidate;
  const p = profile.emptyProfile();
  p.hero = 'envoy';
  const r = profile.campaignRun(p, 42, 'deep', true, true, true, true);
  engine.startCombat(r, 'shellbreaker', 'elite', {floor:10});
  const c = r.combat;
  c.turn = 2;
  r.player.block = 0;
  const base = engine.intent(r).ranges.attack[0];
  r.player.block = 9;
  assert.equal(engine.intent(r).ranges.attack[0], base + 18);
  c.interruptDamage = 8;
  assert.ok(engine.intent(r).checked);
  assert.ok(engine.intent(r).ranges.attack[1] < base + 18);
  c.interruptDamage = 0;
  assert.ok(engine.counterManeuver(r, c.dice.slice(0,2).map(d=>d.id)).ok);
  assert.ok(engine.intent(r).checked);
  assert.equal(c.coreOpenedTurn, undefined);
});

test('previous edition rare routes are optional, stay within deep campaign bounds and survive reopening', () => {
  const seen = new Set();
  for (const difficulty of ['standard', 'deep', 'forbidden']) {
    for (let seed = 1; seed <= 100; seed++) {
      const p = candidate.profile.emptyProfile();
      p.hero = 'scholar';
      p.run = candidate.profile.campaignRun(p, seed, difficulty, true, true, true, true);
      if (difficulty !== 'standard') {
        const r = p.run;
        r.version = '0.23.6';
        r.graph = candidate.regions.regionalMap(seed, difficulty, r.encounterRules, r.bestiaryLayout, r.monsterTactics, r.history, true);
      }
      const specialRows = p.run.graph.rows.filter(row => row.some(n => n.hint));
      assert.ok(specialRows.length <= 1);
      for (const row of specialRows) {
        assert.notEqual(difficulty, 'standard');
        for (const n of row.filter(n => n.hint)) {
          assert.ok([8,9,10,11,14,15,16,17,21].includes(n.floor - 2));
          assert.ok(row.some(room => !room.hint && room.region === n.region));
          assert.ok(n.next.length);
          seen.add(n.title);
        }
        assert.deepEqual(plain(candidate.profile.validateProfile(p).run.graph), plain(p.run.graph));
      }
    }
  }
  assert.equal(seen.size, 6);
});

test('a rare visit replaces only the chosen encounter and can appear only once', () => {
  const seed=20;
  const p=candidate.profile.emptyProfile();
  p.hero='scholar';
  const r=candidate.profile.campaignRun(p,seed,'deep',true,true,true,true);
  const rows=r.graph.rows;
  const sizes=rows.map(row=>row.length);
  const history=[];
  let previous;
  assert.ok(rows.every(row=>row.every(n=>!n.hint)));
  for(const row of rows){
    const options=row.filter(n=>!previous||previous.next.includes(n.id));
    const n=options.find(o=>o.type==='battle')??options[0];
    const original=n.type;
    history.push({route:n.id});
    candidate.regions.applyVisitEncounter(rows,seed,history);
    if(n.hint){assert.ok(['battle','elite'].includes(original));assert.ok(!n.regionEntry);}
    previous=n;
  }
  assert.equal(rows.flat().filter(n=>n.hint).length,1);
  assert.deepEqual(sizes,rows.map(row=>row.length));
});

test('new visit rolls can deliver two shops or two fights while preserving old saves', () => {
  for (const [seed, type] of [[8597,'shop'], [24395,'elite']]) {
    const makeRows=()=>Array.from({length:23},(_,i)=>[{
      id:'room'+i, floor:i+1, type:[8,11,14,17,20,21].includes(i-1)?'battle':'rest'
    }]);
    const rows=makeRows(), history=[];
    for(const row of rows){
      history.push({route:row[0].id});
      candidate.regions.applyVisitEncounter(rows,seed,history,true);
    }
    assert.deepEqual(rows.flat().filter(r=>r.hint).map(r=>r.type),[type,type]);
    const restored=makeRows();
    candidate.regions.applyVisitEncounter(restored,seed,history,true);
    assert.deepEqual(restored,rows);
    const legacy=makeRows();
    candidate.regions.applyVisitEncounter(legacy,seed,history,false);
    assert.ok(legacy.flat().filter(r=>r.hint).length<=1);
  }
});

test('only a rare visit starts the three-map gap, including after map reconstruction', () => {
  const seed=Number(1358);
  const makeRows=()=>Array.from({length:24},(_,i)=>[{id:'n'+i,type:'rest'}]);
  const history=makeRows().map(([room])=>({route:room.id}));
  const natural=makeRows();
  for(const floor of [8,11,14,17,20,21])natural[floor+1][0].type='battle';
  candidate.regions.applyVisitEncounter(natural,seed,history,'spaced-visits');
  const special=natural.flat().map((n,i)=>n.hint?i:-1).filter(i=>i>=0);
  assert.equal(special.length,2);
  const target=special[1];
  for (const distance of [1,2,3,4]){
    const rows=makeRows();
    rows[target-distance][0]={...rows[target-distance][0],type:'shop',hint:'특수 상점'};
    rows[target][0].type='battle';
    candidate.regions.applyVisitEncounter(rows,seed,history,'spaced-visits');
    assert.equal(Boolean(rows[target][0].hint),distance===4);
  }
  for(const type of ['shop','event','midboss','elite']){
    const rows=makeRows();
    rows[target-1][0].type=type;
    rows[target][0].type='battle';
    candidate.regions.applyVisitEncounter(rows,seed,history,'spaced-visits');
    assert.ok(rows[target][0].hint);
  }
});

test('new roster campaigns evolve light relics in place while suspended saves keep their rules', () => {
  const {profile:P,engine:E,prismatic:light}=candidate;
  const p=P.emptyProfile();
  p.hero='scholar';
  const r=p.run=P.campaignRun(p,19,'deep',true,true,true,true);
  r.deck.push(...['prismRay','foldedIndex'].map(id=>({id,uid:++r.seq,up:false})));
  assert.equal(light.eligible(r,2),'zLinelight1');
  r.relics=['coil','zLinelight2','shard'];
  assert.equal(light.eligible(r,17),null);
  assert.equal(light.eligible(r,18),'zLinelight3');
  r.screen='reward';
  r.relicChoices=['zLinelight3','tablet','lens'];
  const skipped=structuredClone(r);
  assert.ok(E.resolveRelic(skipped,'skip','zLinelight3').ok);
  assert.deepEqual(plain(skipped.relics),plain(r.relics));
  assert.ok(E.resolveRelic(r,'equip','zLinelight3').ok);
  assert.deepEqual(plain(r.relics),['coil','zLinelight3','shard']);
  assert.ok(E.has(r,'zLinelight3'));
  assert.equal(light.next(r),undefined);
  assert.equal(E.resolveRelic(r,'equip','zLinelight3').ok,false);
  delete r.prismaticGrowth;
  assert.equal(light.castEffects(r,'light',{damage:4},[]),null);
});

test('a recovered joker pays one face requirement and never replaces a second die',()=>{
  const {profile:P,engine:E,map}=candidate;
  const p=P.emptyProfile();p.hero='scholar';
  const r=P.campaignRun(p,19,'deep',true,true,true,true);
  while(r.openingPicks)P.pickOpening(r,P.openingOptions(r)[0]);
  P.finishOpening(r,null);
  E.enterRoute(r,map.routeChoices(r).find(n=>n.type==='battle').id);
  const c=r.combat;
  c.hand=[{id:'twinFlares',uid:++r.seq,up:false}];
  const uid=c.hand[0].uid;
  c.dice=[2,5,1].map((value,i)=>({value,id:++r.seq,carried:i===0}));
  const [joker,high,low]=c.dice.map(d=>d.id);
  r.relics=['keptPearl'];
  assert.equal(E.preview(r,uid,[joker,high]).ok,false);
  r.relics=['keptJoker'];
  assert.deepEqual(plain(E.matchingDice(r,uid,[joker])),[joker,high]);
  for(const ids of [[joker],[joker,joker],[joker,low]])assert.equal(E.preview(r,uid,ids).ok,false);
  const result=E.cast(r,uid,[joker,high]);assert.ok(result.ok);
  assert.equal(c.dice.some(d=>d.id===joker),false);
  assert.equal(result.forecast.ranges.block[0],5);
});

test('nature checks prior guard and fire consumes only preexisting burn',()=>{
  const {profile:P,engine:E,map}=candidate;
  const p=P.emptyProfile();p.hero='scholar';
  const r=P.campaignRun(p,19,'deep',true,true,true,true);
  while(r.openingPicks)P.pickOpening(r,P.openingOptions(r)[0]);
  P.finishOpening(r,null);
  E.enterRoute(r,map.routeChoices(r).find(n=>n.type==='battle').id);
  const c=r.combat;
  c.hand=['paleBriar','ashLance'].map(id=>({id,uid:++r.seq,up:false}));
  c.dice=[2,6].map(value=>({value,id:++r.seq,carried:false}));
  r.relics=['fernThorn','kilnStar'];r.player.block=0;
  const guard=[c.hand[0].uid,[c.dice[0].id]],fire=[c.hand[1].uid,[c.dice[1].id]];
  assert.equal(E.preview(r,...guard).thornsDamage,undefined);
  r.player.block=1;assert.equal(E.preview(r,...guard).thornsDamage,3);
  c.enemy.hp=c.enemy.maxHp=100;c.enemy.burn=1;
  const result=E.cast(r,...fire);assert.ok(result.ok);assert.equal(result.forecast.fuel,1);
  assert.equal(c.enemy.burn,result.preview.burn);
});

test('special merchant respects standalone reward tiers at both boundaries and preserves old stock rules',()=>{
  const shop=candidate.regions;
  for(const [floor,limit] of [[1,1],[6,1],[7,2],[11,2],[12,3],[13,3],[18,3]]){
    const seen=new Set(),legacy=new Set();
    const room={floor:floor+2,discount:true};
    for(let seed=0;seed<512;seed++){
      const r={regionalLayout:true,version:'0.23.9',seed,relics:[],expandedGrowth:true};
      for(const [flag,observed] of [[false,legacy],[2,seen]]){
        r.standaloneTiers=flag;
        const item=shop.shopRelic(r,room);
        if(item)observed.add(shop.shopTiers(r).findIndex(t=>t.ids.includes(item.id))+1);
      }
    }
    assert.deepEqual([...seen].sort(),[1,2,3].slice(0,limit));
    assert.deepEqual([...legacy].sort(),[1,2,3]);
  }
});

test('each visitor takes their displayed ten spells into the first battle',()=>{
 const {profile:P,engine:E,map,cards}=candidate;
 for(const hero of Object.keys(P.HEROES)){
  const p=P.emptyProfile();p.hero=hero;
  const r=p.run=P.campaignRun(p,42,'standard',true,true,true,true);
  const deck=P.visitorStartingDeck(hero);
  assert.equal(deck.length,10);
  const signature=Array.from(deck).filter(id=>cards.ALL_CARDS[id].hero===hero);
  assert.equal(signature.length,4);
  assert.equal(deck.filter(id=>!cards.ALL_CARDS[id].hero).length,6);
  const requirements=signature.map(id=>E.upgradedSpell(id,false,r).condition);
  assert.deepEqual(requirements.slice(0,2),['lower','upper']);
  assert.ok(requirements.slice(2).every(condition=>['any','odd','even'].includes(condition)));
  assert.deepEqual(r.deck.map(c=>c.id),deck);
  assert.ok(E.enterRoute(r,map.routeChoices(r).find(n=>n.type==='battle').id).ok);
  assert.deepEqual(['draw','hand','discard','exhaust'].flatMap(k=>Array.from(r.combat[k],c=>c.id)).sort(),Array.from(deck).sort());
  P.validateProfile(p);
 }
});
