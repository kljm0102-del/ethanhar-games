// Automatic exploration and spectator mode. Only use information visible at the reward screen.
function chooseReward(run, offered, engine, catalog, lowTarget = 0.5) {
  const deck = run.deck.map(c => engine.upgradedSpell(c.id, c.up, run));
  const share = predicate => deck.filter(predicate).length / deck.length;
  const health = run.player.hp / run.player.maxHp;
  const attack = Math.max(.65, 1.65 - share(c => c.damage || c.burn) * 1.5);
  const guard = Math.max(.6, 1.45 - share(c => c.block || c.weak) * 1.6 + .35 * (1 - health));
  const cycle = Math.max(.6, 1.45 - share(c => c.draw || c.nextDraw) * 2);
  const faceUse = Array.from({length:6}, (_, i) =>
    share(c => c.need === 1 && engine.meets(c, [i+1])));
  const hasBurn = Math.min(1, share(c => c.burn) * 4);
  const hasGuard = Math.min(1, share(c => c.block) * 2);
  const hasWeak = Math.min(1, share(c => c.weak) * 5);

  function value(c) {
    const hit = (c.damage || 0) + 1.6 * (c.burn || 0)
      + (c.guardDamage || 0) * hasGuard + (c.weakDamage || 0) * hasWeak
      + (c.afterLowDamage || 0) * lowTarget * .6 + (c.carryBonus || 0) * .3
      + (c.criticalHeat ? 2 : 0) + (c.thirdElement ? 2 : 0);
    const defense = (c.block || 0) + 3 * (c.weak || 0) + (c.heal || 0) * (1 - health);
    const cards = (c.draw || 0) + .75 * (c.nextDraw || 0)
      + (c.guardDrawBonus || 0) * hasGuard + (c.burningDraw ? hasBurn : 0)
      + (c.afterHighDraw || 0) * (1-lowTarget) * .6;
    let utility = attack * hit + guard * defense + cycle * cards * 2.4
      + 3 * (c.nextDice || 0) + 3.8 * (c.gainDice || 0) + 1.6 * (c.tune || 0)
      + (c.indexRefund ? 3 : 0) + (run.heroId === 'alchemist' ? 1.6 : .65) * (c.reduce || 0) - 1.25 * (c.instability || 0);
    if (!c.need) return utility * (c.exhaust ? .9 : 1.1);
    let coverage = 0;
    for (let a = 1; a <= 6; a++) {
      for (let b = 1; b <= 6; b++) {
        if (c.need === 2) coverage += Number(engine.meets(c, [a,b]));
        else {
          // Prefer a usable face for which the current hand is less likely to compete.
          const faceValue = face => engine.meets(c,[face]) ? 1.15 - .35*faceUse[face-1] : 0;
          coverage += Math.max(faceValue(a), faceValue(b));
        }
      }
    }
    const bias = ['upper','highPair','six'].includes(c.condition) ? .5-lowTarget
      : ['lower','lowPair'].includes(c.condition) ? lowTarget-.5 : 0;
    return utility * (.56 + .44 * coverage / 36) * (1 + .22 * bias)
      / (c.need === 2 ? 1.30 : 1);
  }

  // A new spell must justify drawing it instead of another card in the current deck.
  let best = null;
  let score = deck.reduce((sum,c) => sum + value(c), 0) / deck.length
    * Math.min(1.48, 1.03 + .045 * Math.max(0, deck.length-10));
  for (const id of offered) {
    if (catalog[id].curse) continue;
    const copies = run.deck.filter(c => c.id === id).length;
    const candidate = value(engine.upgradedSpell(id,false,run)) / (1 + copies * .18);
    if (candidate > score) { best = id; score = candidate; }
  }
  return best;
}
