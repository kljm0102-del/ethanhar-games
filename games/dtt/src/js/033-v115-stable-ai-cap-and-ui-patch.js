
(function(){
'use strict';
if(window.__v115StablePatchInstalled)return;
window.__v115StablePatchInstalled=true;
const VERSION='v1.10.16';
const $=id=>document.getElementById(id);
const BUILD_COST={1:1,2:3,3:5,4:8}, DESTROY_COST={1:1,2:3,3:4,4:6,5:8};
const roster=()=>typeof MONSTER_TYPES!=='undefined'?MONSTER_TYPES:(window.MONSTER_TYPES||[]);
const livingCount=(who,name)=>{let n=0;try{for(const row of board||[])for(const cell of row||[])for(const u of cell?.units||[])if(Number(u.owner)===Number(who)&&String(u.name)===String(name)&&Number(u.hp??1)>0)n++;}catch(_){}return n;};
const isBanned=m=>{try{return !!(typeof v214IsBanned==='function'&&v214IsBanned(m)) || !!window.__v214BannedNames?.includes?.(m?.name);}catch(_){return false;}};
const starsOf=p=>{try{return typeof getAvailableStars==='function'?Number(getAvailableStars(p)||0):Number(p?.stars||0);}catch(_){return Number(p?.stars||0);}};
const activeLowCapacity=(m,who)=>{const lv=Number(m.level);if(lv===1)return Math.max(0,(m.name==='녹슨창 해골병'?6:5)-livingCount(who,m.name));if(lv===2)return Math.max(0,4-livingCount(who,m.name));return Infinity;};
const chargeCost=(m,n)=>Number(m.level)===1&&m.name==='녹슨창 해골병'&&Number(n)===6?5:Number(m.level)<=2?Number(n):0;
const chargeAvailable=(who,lv)=>Number(window.__v1110ChargePools?.[who]?.[lv]||0);
const lv3Used=(who,name)=>Number(window.__v1110Lv3Used?.[who]?.[name]||0);
function createUnits(m,count,who){return Array.from({length:count},()=>({...m,owner:who,remainingMove:Number(m.move||0),remainingAttacks:Number(m.attacks??1),hasMovedThisTurn:false,hasAttackedThisTurn:false,actionUsedThisTurn:false,isSummonTurn:true,baseAttackUsedThisTurn:false}));}
function placementRank(who,p){const toward=who===2?Number(p.r||0)/9:(9-Number(p.r||0))/9;return toward*13+(1-Math.abs(Number(p.c||0)-3.5)/4)*1.0;}
function legalInstantSpots(m,units,who){let raw=[];try{raw=(typeof getAIInstantCells==='function'?getAIInstantCells(who,m):[])||[];}catch(_){}
  const accepts=(pos)=>{const cell=board?.[pos.r]?.[pos.c];if(!cell||cell.type!=='path'||!territoryContains(pos.r,who)||getStraightDistanceFromBase(pos.r,pos.c,who)>2)return false;
    // Preserve the explicit six-Skeleton special batch despite the generic five-member level-1 helper.
    if(m.name==='녹슨창 해골병'&&units.length===6)return !(cell.units||[]).length;
    try{return typeof canStackUnitsIntoCell!=='function'||canStackUnitsIntoCell(cell,units,who);}catch(_){return false;}};
  return raw.filter(accepts).sort((a,b)=>placementRank(who,b)-placementRank(who,a)).slice(0,2);
}
function netSpots(shapes,who,limit){let raw=[];try{raw=(typeof getAIValidNetPlacement==='function'?getAIValidNetPlacement(shapes,who,'summon'):[])||[];}catch(e){console.warn('AI 전개도 후보 생성 실패',e);}
  const ranked=raw.sort((a,b)=>placementRank(who,b)-placementRank(who,a));const out=[],seen=new Set();for(const p of ranked){const key=`${p.r},${p.c}|${(p.shape||[]).map(o=>`${p.r+o.r},${p.c+o.c}`).sort().join(';')}`;if(seen.has(key))continue;seen.add(key);out.push(p);if(out.length>=limit)break;}return out;
}
function stableCandidates(player){
  const who=Number(player)===1?1:2,p=who===1?p1:p2,state=window.v215State||{};
  if(!p||!Array.isArray(board)||!board.length)return [];
  const earth=Number(p.earth||0),available=starsOf(p),summonUsed=!!state.summonUsed,pathMode=state.pathMode;
  const out=[];let officialPlaces=null,miniPlaces=null;
  const getOfficial=()=>{if(officialPlaces===null)officialPlaces=earth>=5?netSpots(typeof OFFICIAL_CUBE_NETS!=='undefined'?OFFICIAL_CUBE_NETS:[],who,2):[];return officialPlaces;};
  const getMini=()=>{if(miniPlaces===null)miniPlaces=earth>=4?netSpots(typeof MINI_CUBE_NETS!=='undefined'?MINI_CUBE_NETS:[],who,2):[];return miniPlaces;};
  // Prioritize valid summons; no whole-board simulation is performed for any candidate.
  if(!summonUsed){
    for(const m of roster()){
      const lv=Number(m.level);if(!Number.isFinite(lv)||lv===9||isBanned(m)||m.isFusionOnly||m.name==='대군체 슬라임')continue;
      if(lv<=2&&activeLowCapacity(m,who)<=0)continue;
      if(lv>=4&&typeof canSummonMore==='function'&&!canSummonMore(m,1,who))continue;
      if(lv===3&&lv3Used(who,m.name)>=4)continue;
      let hardRemain=Infinity;
      if(lv===1)hardRemain=activeLowCapacity(m,who);
      else if(lv===2)hardRemain=activeLowCapacity(m,who);
      else if(lv===3)hardRemain=Math.min(3,Math.max(0,4-lv3Used(who,m.name)));
      else if(lv===4){const total=typeof getSummonedCount==='function'?Number(getSummonedCount(m.name,who)||0):0;hardRemain=Math.max(0,Math.min(2,3-total));}
      else if(lv===5||lv===6){hardRemain=1;}
      else {const total=typeof getSummonedCount==='function'?Number(getSummonedCount(m.name,who)||0):0;hardRemain=total>0?0:1;}
      if(typeof canSummonMore==='function'&&lv>=3){try{hardRemain=Math.min(hardRemain,Number(canSummonMore(m,1,who)?3:0)||0);}catch(_){}}
      const cellMax=lv===1?(m.name==='녹슨창 해골병'?6:5):lv===2?4:lv===3?3:lv===4?2:1;
      const batchMax=Math.max(0,Math.min(cellMax,hardRemain));if(batchMax<1)continue;
      let counts=lv===1?[1,2,3,5]:lv===2?[1,2,3,4]:lv===3?[1,2,3]:lv===4?[1,2]:[1];
      if(m.name==='녹슨창 해골병'&&lv===1)counts.push(6);
      counts=[...new Set(counts.filter(n=>n<=batchMax&&n>=1))];
      if(batchMax>0&&!counts.includes(batchMax))counts.push(batchMax);
      for(const n of counts){
        let cost;try{cost=Number(calculateSummonCost(m,n));}catch(_){cost=Number(m.cost||1)*n;}
        if(!Number.isFinite(cost)||cost>available)continue;
        if(lv<=2&&chargeCost(m,n)>chargeAvailable(who,lv))continue;
        if(lv===3&&lv3Used(who,m.name)+n>4)continue;
        if(typeof canSummonMore==='function'){try{if(!canSummonMore(m,n,who))continue;}catch(_){continue;}}
        const units=createUnits(m,n,who);
        const methods=[];
        const tierCost=window.v120SummonTierCost(cost,n);
        if(tierCost<=2)methods.push({method:'instant',places:()=>legalInstantSpots(m,units,who)});
        else if(tierCost<=5){methods.push({method:'instant',places:()=>legalInstantSpots(m,units,who)});methods.push({method:'mininet',places:()=>getMini()});}
        else if(tierCost<=7){methods.push({method:'mininet',places:()=>getMini()});methods.push({method:'net',places:()=>getOfficial()});}
        else methods.push({method:'net',places:()=>getOfficial()});
        for(const mi of methods){
          const places=mi.places();
          for(const pos of places.slice(0,2)){
            if(!window.v120AllowedSummonMethod(cost,n,mi.method))continue;
            if(mi.method==='mininet'&&earth<4||mi.method==='net'&&earth<5)continue;
            const score=110+lv*7.2+Number(m.atk||0)*1.35+Number(m.def||0)*2.3+Number(m.hp||1)*.55+Number(m.range||1)*2.3+Number(m.move||1)*1.3-Math.max(0,cost)*3.0+Math.min(4,n-1)*.55+(mi.method==='instant'?3:mi.method==='mininet'?1.2:0)+placementRank(who,pos);
            out.push({type:'summon',player:who,monster:m,count:n,cost,method:mi.method,placement:pos,units,description:`Lv.${lv} ${m.name} ×${n} (${mi.method})`,score});
          }
        }
      }
    }
  }
  if(out.length){out.sort((a,b)=>b.score-a.score);return out.slice(0,32);}
  // Terrain actions are considered only after no legal summon is available (or after one summon is made).
  if(pathMode!=null)return [];
  const destCooldown=Number(p.destroyCooldown||0);
  if(destCooldown<=0&&earth>=1&&typeof isDestructiblePath==='function'){
    const seen=new Set();
    for(let r=1;r<9;r++)for(let c=0;c<8;c++){
      let valid=false;try{valid=isDestructiblePath(r,c);}catch(_){}
      if(!valid)continue;
      const cost=DESTROY_COST[1];if(earth<cost)continue;
      // Only destroy when the single removal would leave an enemy unit with no adjacent path/its own base.
      let isolates=false;
      for(let ur=0;ur<10&&!isolates;ur++)for(let uc=0;uc<8&&!isolates;uc++){
        const unitCell=board[ur]?.[uc];if(unitCell?.type!=='path'||!(unitCell.units||[]).some(u=>Number(u.owner)!==who))continue;
        const enemies=(unitCell.units||[]).filter(u=>Number(u.owner)!==who);
        for(const n of NEIGHBORS4||[]){const rr=ur+n.r,cc=uc+n.c;if(rr<0||rr>=10||cc<0||cc>=8)continue;if(rr===r&&cc===c)continue;const t=board[rr]?.[cc];if(t&&(t.type==='path'||t.type===(enemies[0]?.owner===1?'base_p1':'base_p2')))isolates=false;}
        let linkedAfter=false;for(const n of NEIGHBORS4||[]){const rr=ur+n.r,cc=uc+n.c;if(rr<0||rr>=10||cc<0||cc>=8||(rr===r&&cc===c))continue;const t=board[rr]?.[cc];if(t&&(t.type==='path'||t.type===(Number(enemies[0]?.owner)===1?'base_p1':'base_p2'))){linkedAfter=true;break;}}
        if(!linkedAfter)isolates=true;
      }
      if(isolates&&!seen.has(`${r},${c}`)){seen.add(`${r},${c}`);out.push({type:'destroy',player:who,cells:[{r,c}],description:`고립을 노리는 길 파괴 (${String.fromCharCode(65+c)}${r+1})`,score:65});}
    }
  }
  // Only when no summon and no valuable isolation cut are available, consider a connected short expansion
  // that can open a future instant-summon cell. This is a bounded fallback, not indiscriminate land spam.
  if(!out.length&&earth>=1){
    const neighbors=typeof NEIGHBORS4!=='undefined'?NEIGHBORS4:[{r:1,c:0},{r:-1,c:0},{r:0,c:1},{r:0,c:-1}];
    const inBounds=(r,c)=>r>0&&r<9&&c>=0&&c<8;
    const pathBase=(r,c)=>{const t=board?.[r]?.[c];return !!t&&(t.type==='path'||t.type===(who===1?'base_p1':'base_p2'));};
    const firsts=[];
    for(let r=1;r<9;r++)for(let c=0;c<8;c++)if(board[r]?.[c]?.type==='empty'&&neighbors.some(d=>{const rr=r+d.r,cc=c+d.c;return rr>=0&&rr<10&&cc>=0&&cc<8&&pathBase(rr,cc);}))firsts.push({r,c});
    const seenBuild=new Set();
    function extend(cells){
      const n=cells.length,cost=BUILD_COST[n];
      if(cost&&earth>=cost){
        const key=cells.map(x=>`${x.r},${x.c}`).join('|');
        if(!seenBuild.has(key)){seenBuild.add(key);const last=cells[cells.length-1],progress=who===2?last.r/9:(9-last.r)/9;
          out.push({type:'path2',player:who,cells:cells.map(x=>({r:x.r,c:x.c})),r:cells[0].r,c:cells[0].c,description:`연결 확보 ${n}칸 생성 (${cells.map(x=>`${String.fromCharCode(65+x.c)}${x.r+1}`).join(' → ')})`,score:29+progress*10+n*1.8-cost*.48});}
      }
      if(n>=4||out.length>35)return;
      const last=cells[cells.length-1];
      for(const d of neighbors){const rr=last.r+d.r,cc=last.c+d.c;if(!inBounds(rr,cc)||board[rr]?.[cc]?.type!=='empty'||cells.some(x=>x.r===rr&&x.c===cc))continue;extend([...cells,{r:rr,c:cc}]);}
    }
    firsts.sort((a,b)=>placementRank(who,b)-placementRank(who,a));
    for(const first of firsts.slice(0,18))extend([first]);
  }
  // No useful action? Retain resources and move to combat rather than performing cosmetic terrain actions.
  return out.sort((a,b)=>b.score-a.score).slice(0,8);
}
window.v19GetActionCandidates=stableCandidates;
try{v19GetActionCandidates=stableCandidates;}catch(_){}
window.__v115BuildCandidates=stableCandidates;

// v1.10.16: exact UI labels and starting state.
document.title=String(document.title||'브린홀트의 유희').replace(/v1\.10\.\d+/g,VERSION).replace(/ver\.\s*1\.10\.\d+/gi,'ver. 1.10.15');
const badge=document.querySelector('.version');if(badge)badge.textContent='ver. 1.10.18 OPERATOR';
const changelog=$('changelog-box');if(changelog&&!$('v115-changelog-entry')){const e=document.createElement('div');e.id='v115-changelog-entry';e.style.cssText='padding:8px 0 12px;border-bottom:1px solid #334155';e.innerHTML='<b>ver. 1.10.15 · AI 장기 턴 안정화·저레벨 한도 표시·간이 전개도 4칸</b><br>• Lv.1 종별 생존 최대 5마리(스켈레톤 6), Lv.2 종별 4마리, Lv.3 종별 경기당 4마리 규칙을 도감/소환 후보와 다시 정합화했습니다. 충전량은 별도로 적용됩니다.<br>• AI 자원 판단 후보 생성기를 구형 시뮬레이션 체인에서 분리해 정적·제한된 합법 후보를 생성하고, 후보 평가 중 전체 보드 시뮬레이션을 반복하지 않도록 변경했습니다. 합법 행동이 없으면 자원을 유지하고 자동으로 전투 단계로 진입합니다. 수동 턴 넘기기는 추가하지 않았습니다.<br>• 간이 전개도 4칸 도형 5종 및 개척력 2개 비용을 유지했습니다. 정식 전개도는 6칸/개척력 4개입니다.<br>• 전황판의 개척력은 소환력 바로 아래, 파괴 대기는 ‘길 파괴 대기’로 표시합니다. 새 대국/재대국은 자동 굴림 해제 상태에서 시작합니다.';changelog.insertBefore(e,changelog.firstChild);}
const oldOpenRulebook=window.openRulebook;if(typeof oldOpenRulebook==='function'&&!window.__v115RulesWrapped){window.__v115RulesWrapped=true;window.openRulebook=function(){const out=oldOpenRulebook.apply(this,arguments);setTimeout(()=>{const body=$('rulebook-content');if(!body)return;let el=$('v115-current-rules');if(!el){el=document.createElement('section');el.id='v115-current-rules';body.appendChild(el);}el.innerHTML='<hr><h3 style="color:#fde68a">현재 규칙 · v1.10.16</h3><p>• Lv.1 종별 생존 한도 5마리(녹슨창 해골병 6), Lv.2 4마리. 사망하면 해당 종의 생존 슬롯은 비지만, 공유 충전량이 있어야 다시 소환할 수 있습니다.</p><p>• Lv.1 충전 최대 5, 자신의 턴마다 +1.5. Lv.2 충전 최대 4, 자신의 턴마다 +1. 레벨별로 공유합니다.</p><p>• Lv.3는 종별·플레이어당 경기 전체 4마리까지 소환할 수 있습니다. 사망해도 사용 횟수는 돌아오지 않습니다.</p><p>• 간이 전개도는 연결된 4칸 모양 5종, 개척력 4개. 정식 전개도는 6칸, 개척력 5개. 기존 길 재사용은 불가합니다.</p><p>• 길 생성/파괴는 한 턴에 한 종류만 가능합니다. 생성 비용 1/3/5/8, 파괴 비용 1/3/4/6/8. 길 파괴 대기는 유지됩니다.</p><p>• AI가 자원 사용 단계에서 유효 후보를 만들지 못하거나 판단 오류가 나면 자원을 임의 차감하지 않고 전투 단계로 자동 이동합니다. 사람에게 수동 턴 넘기기 버튼은 없습니다.</p>';},0);return out;};}
// The watchdog must not retry the same expensive AI search. If a spend phase stops changing for 6s,
// preserve resources and advance automatically. Combat gets one retry, then closes safely.
try{if(window.__v114WatchdogTimer)clearInterval(window.__v114WatchdogTimer);if(window.__v115WatchdogTimer)clearInterval(window.__v115WatchdogTimer);}catch(_){}
let wMode='',wStamp='',wSince=0,wRetried=false;
function makeStamp(){const s=window.v215State||{};if(window.dttWatch?.active())return window.dttWatch.stamp();return `${s.stage}|${phase}|${currentPlayer}|${s.aiActions}|${p2?.stars}|${p2?.earth}|${p2?.destroyCooldown}|${p1?.hp}|${p2?.hp}`;}
window.__v115WatchdogTimer=setInterval(()=>{try{if(window.dttWatch?.paused()||!isAI||Number(currentPlayer)!==2||!['spend','combat'].includes(window.v215State?.stage)){wMode='';wStamp='';wSince=0;wRetried=false;return;}const mode=window.v215State.stage,stamp=makeStamp(),now=Date.now();if(mode!==wMode||stamp!==wStamp){wMode=mode;wStamp=stamp;wSince=now;wRetried=false;return;}if(now-wSince<6000)return;if(mode==='spend'){logMessage('[AI 자동 복구] 자원 단계에서 진행 변화가 없어 자원을 보존하고 전투 단계로 이동합니다.',2);if(typeof window.v215StartCombat==='function')window.v215StartCombat();wSince=Date.now();wStamp=makeStamp();wRetried=false;return;}if(!wRetried){wRetried=true;wSince=now;logMessage('[AI 자동 복구] 전투 판단이 지연되어 전투 결정을 한 번 다시 시도합니다.',2);if(typeof window.runAICombatPhase==='function')window.runAICombatPhase();return;}logMessage('[AI 자동 복구] 전투 단계가 계속 멈춰 안전하게 AI 전투를 종료합니다.',2);if(typeof window.endCombatPhase==='function')window.endCombatPhase();wSince=Date.now();wStamp=makeStamp();wRetried=false;}catch(e){console.warn('v1.10.16 watchdog error',e);}},1000);
})();
