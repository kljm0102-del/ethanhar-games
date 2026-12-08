const __module11=(()=>{
const {applyMonsterTactics,MONSTER_TACTICS}=__module1;
const {descentCampaign}=__module3;
const {DIFFICULTIES,enemyTemplate}=__module8;
const DEPTH_RULES={
 surface:{...DIFFICULTIES.surface},
 standard:{...DIFFICULTIES.standard,hp:64,damage:1,block:1.02,heal:1.03,enemyHp:1.04,enemyPower:1.04},
 deep:{...DIFFICULTIES.deep,hp:60,damage:.98,block:.98,heal:.98,enemyHp:1.12,enemyPower:1.14},
 forbidden:{...DIFFICULTIES.forbidden,hp:56,damage:.95,block:.94,heal:.92,enemyHp:1.18,enemyPower:1.19}
};
function balanced(r){return r?.balance==='depth-v2';}
function difficultyFor(r){return (balanced(r)?DEPTH_RULES:DIFFICULTIES)[r?.difficulty||'standard'];}
const BLOOM_WINDOW='bloom-window-v1';
const BLOOM_PAUSE='꽃받침 수축';
function enemyFor(r,key,floor=1,variant='regular'){
 const e=enemyTemplate(key,r.difficulty,floor,variant);
 if(r.natureSpells){
  if(key==='scorpion')e.weakness.push('nature');
  if(key==='pitcher')e.resistance.push('nature');
 }
 if(!balanced(r))return e;
 const old=DIFFICULTIES[r.difficulty],d=difficultyFor(r),hpRatio=d.enemyHp/old.enemyHp;
 const severe=r.monsterTactics===MONSTER_TACTICS&&r.difficulty==='forbidden'&&floor>=19;
 const powerRatio=d.enemyPower/old.enemyPower*(severe ? .90 : 1);
 e.hp=e.maxHp=Math.max(1,Math.round(e.maxHp*hpRatio));
 for(const a of e.pattern.flatMap(action=>action.checked?[action,action.checked]:[action]))for(const k of ['attack','block','heal','burn'])if(a[k])a[k]=Math.max(1,Math.round(a[k]*powerRatio));
 e.ability.power=Math.max(1,Math.round(e.ability.power*powerRatio));
 if(descentCampaign(r)&&r.bossRhythm===BLOOM_WINDOW&&key==='bloom'&&floor===24){
  const bloom=e.pattern.findIndex(action=>action.label==='심층 만개');
  e.pattern.splice(bloom,0,{label:BLOOM_PAUSE,pauseRegen:true});
  e.trait='포자와 재생을 사용한다. 꽃받침이 수축한 다음 턴에 심층 만개가 이어진다.';
 }
 if(['0.23.8','0.23.9'].includes(r.version)&&['pendulumWarden','ashCantor'].includes(key)){
  e.hp=e.maxHp=Math.round(e.maxHp*1.12);
  if(key==='pendulumWarden'){
   e.pattern[0].attack=Math.ceil(e.pattern[1].attack*.40);
   e.pattern[2].attack+=2;
  }else{
   e.pattern[0].attack+=2;
   e.pattern[2].attack=Math.ceil(e.pattern[1].attack*1.5);
  }
 }
 if(r.monsterTactics!==MONSTER_TACTICS)return e;
 applyMonsterTactics(e,key);
 if(r.monsterPhases&&key==='furnaceheart')e.trait+=' 체력이 절반 이하인 다음 턴부터 노심 노출과 분출을 번갈아 사용합니다.';
 if(r.furnaceBurnRevision===1&&key==='furnaceheart'&&r.difficulty==='forbidden'){
  const eruption=e.pattern[2];
  eruption.burn=Math.max(0,eruption.burn-1);
 }
 if(r.observatoryOverload&&key==='boss'){
  Object.assign(e.pattern[2],{interrupt:8,checked:{label:'봉인 파손',releaseOverload:true,calm:true}});
  e.trait+=' 재구축을 끊으면 다음 턴부터 노출과 공명 방출을 반복합니다.';
 }
 if(r.gatheringBells&&key==='bellHarness'){
  e.gatheringBells=true;
  e.trait+=' 울릴 때마다 종 하나가 합류합니다. 최대 두 개까지 합류합니다.';
 }
 if(r.monsterPhases&&key==='shellbreaker'){
  const charge=e.pattern[1];
  delete charge.brace;
  charge.label='차폐 역류 충돌';
  charge.interrupt=8;
  charge.shatter=true;
  charge.tell='직접 피해 8로 역류를 끊으세요. 실패하면 현재 방어 1마다 충돌 피해 +2.';
  e.trait='충돌 턴에 직접 피해 8을 주면 역류를 끊습니다. 실패하면 쌓은 방어가 충돌을 증폭합니다.';
  e.tacticsTrait='충돌 다음 턴에는 차폐가 열립니다.';
 }
 if(r.monsterPhases&&key==='ballastGolem'){
  const blow=e.pattern[0].attack;
  e.pattern=[
   {label:'평형추 들어올리기 · 다음 턴 낙하',opening:2,tell:'무게추가 올라갑니다. 열린 축에 직접 피해 +2. 다음 턴 낙하에 대비하세요.'},
   {label:'무게추 낙하',attack:2*blow,brace:6,checked:{label:'빗겨 간 무게추',attack:blow}}
  ];
  e.trait='무게추를 드는 동안 축이 드러납니다. 낙하 턴에 방어 6을 쌓으면 충격을 줄입니다.';
 }
 if(['0.22.2','0.22.3','0.22.4','0.22.5','0.22.6','0.22.7','0.22.8','0.23.0','0.23.1','0.23.2','0.23.3','0.23.4'].includes(r.version)&&key==='golem'&&floor===21){
  const shards=e.pattern.find(action=>action.label==='파편 투척');
  shards.opening=4;
  shards.tell='골렘이 큰 일격을 거둔다. 비스듬히 들린 석판 사이로 어깨가 드러난다.';
 }
 return e;
}
function enableBalance(r){r.balance='depth-v2';r.version='0.10.0';const hp=difficultyFor(r).hp+(r.archive?.snapshot.vitality||0)*2;r.player.hp=r.player.maxHp=hp;return r;}

return {DEPTH_RULES,balanced,difficultyFor,BLOOM_WINDOW,BLOOM_PAUSE,enemyFor,enableBalance};
})();
