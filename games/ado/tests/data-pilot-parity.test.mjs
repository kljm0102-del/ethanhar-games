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
  const exports = 'return {base:__module0, story:__module5, map:__module3, difficulties:__module8.DIFFICULTIES, engine:__module17, profile:__module19};})();';
  return runInNewContext(script.slice(0, boundary) + exports, { structuredClone });
}

const original = read('index.html').match(/<script>([\s\S]*?)<\/script>/);
assert.ok(original, 'expected the standalone G29 game script');
const baseline = gameCore(original[1]);
const manifest = JSON.parse(read('manifest.json'));
const candidate = gameCore(manifest.scripts.map(read).join(''));
const plain = value => JSON.parse(JSON.stringify(value));

test('all serialized base, story and hero catalog values match G29', () => {
  for (const key of ['base', 'story']) assert.deepEqual(plain(candidate[key]), plain(baseline[key]));
  assert.deepEqual(plain(candidate.profile.HEROES), plain(baseline.profile.HEROES));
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
