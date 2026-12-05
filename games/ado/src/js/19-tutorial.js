const __module18=(()=>{
const E=__module17;
const STEPS=[
 {title:'작은 관측 실습',text:'시작 버튼으로 주사위를 굴려 보세요. 적 HP를 0으로 만들면 전투 승리, 내 HP가 0이면 탐험 실패입니다. 지금은 실제 탐험과 분리된 고정 수치 연습입니다. 새 탐험은 피해·방어가 범위로 굴러가고 속성이 적용됩니다. 아래의 손패는 지금 쓸 카드, 덱은 앞으로 뽑을 카드, 버림 더미는 사용하거나 턴을 마친 카드입니다.',focus:'.piles',next:true},
 {title:'01 · 주사위를 주문에 배정',text:'실전에서는 매 턴 「주사위 굴리기」로 새 눈을 확인합니다. 이 연습은 고정 주사위 3개를 사용합니다. 눈 4를 누르고 「공명탄」을 선택한 다음 「주문 발동」을 누르세요. 카드부터 선택해도 됩니다. 공명탄은 아무 눈 1개로 피해 6을 줍니다.',focus:'.dice-zone'},
 {title:'02 · 공격만큼 중요한 방어',text:'남은 눈 2와 「보호 인장」을 선택해 발동하세요. 방어도 5를 얻습니다. 선택한 항목을 다시 누르거나 「선택 취소」로 바꿀 수 있습니다.',focus:'.hand'},
 {title:'03 · 다음 공격을 미리 읽기',text:'적은 「마력 섬광」 피해 6을 예고했습니다. 내 방어가 5이므로 턴을 마치면 HP는 1 줄어듭니다. 방어도는 다음 내 턴 시작 때 사라집니다. 의도를 확인했다면 다음을 누르세요.',focus:'.intent',next:true},
 {title:'04 · 낮은 눈을 조율',text:'눈 1을 선택하고 「눈 +1」을 누르세요. 2가 됩니다. +1·−1·재굴림 중 하나에 기본 조율 1회를 씁니다. 재굴림은 같은 눈이 나올 수도 있습니다.',focus:'.tuning'},
 {title:'05 · 내일을 위한 관측',text:'방금 조율한 눈 2를 선택하고 「다음 턴에 보관」을 누르세요. 이번 턴에 쓸 기회는 잃지만 다음 턴의 새 주사위 3개에 추가됩니다.',focus:'.observation'},
 {title:'06 · 턴 종료',text:'「턴 종료」를 누르세요. 손패는 버림 더미로 이동하고 적이 예고대로 행동합니다. 이 고정 입문 실습에서는 카드 5장과 새 주사위 3개, 보관한 주사위를 받습니다. 실전의 새 수급 규칙은 별도의 수급 연습에서 배웁니다. 덱이 부족하면 버림 더미를 섞습니다.',focus:'.end-turn'},
 {title:'07 · 이월 주사위 사용',text:'「이월」 표시가 있는 눈 2를 선택해 「공명탄」에 쓰세요. 이월 주사위는 이 턴에 쓰지 않으면 사라지고 다시 보관할 수 없습니다.',focus:'.dice-zone'},
 {title:'08 · 강행과 예고된 반동',text:'위험 실습을 위해 불안정을 3으로 맞췄습니다. 눈 1과 「금제 파동」을 선택하고 「강행 시전」을 누르세요. 4 이상 조건을 무시하지만 강행 +2와 카드 +1로 6이 되어, 반동 HP 4 피해 후 불안정 1이 남습니다. 방어로 막을 수 없습니다.',focus:'.casting'},
 {title:'09 · 전투 마무리',text:'적 HP는 4입니다. 눈 6과 남은 「공명탄」으로 마무리하세요. 실제 탐험에서는 어떤 적부터 상대할지보다, 지금 방어할지 미래에 주사위를 남길지가 중요합니다.',focus:'.hand'},
 {title:'10 · 보상으로 덱 성장',text:'승리하면 서로 다른 카드 3장 중 1장을 덱에 추가하거나 건너뛸 수 있습니다. 이 연습에서는 카드 하나를 눌러 획득해 보세요.',focus:'.rewards'},
 {title:'11 · 다음 경로 선택',text:'「연구 이벤트」 경로를 선택하세요. 새 탐험은 24개 구역을 지나 최종 보스로 이어집니다. 이벤트·휴식·정예 전투는 각각 다른 보상과 위험이 있습니다.',focus:'.routes'},
 {title:'관측 준비 완료',text:'모든 기본 조작을 배웠습니다. 「학습 완료」로 돌아가세요. 진행 중이던 탐험이 있으면 그대로 복귀하며, 메뉴에서 언제든 다시 연습할 수 있습니다. 새 탐험은 범위형 수치와 속성·고유 능력이 적용됩니다. 적 이름의 ⓘ를 눌러 능력을 읽고, 시전 전 범위와 반사·반동을 확인하세요. 도움말에서 새 규칙을 다시 봅니다.',next:true}
];
function createTutorial(){let r=E.legacyRun(314159);E.enterNode(r,'battle','archive');E.startCombat(r,'orb');let c=r.combat;let first=['bolt','shield','flame','forbidden','stable'],second=['bolt','forbidden','bolt','shield','stable'];r.deck=[...first,...second].map((id,i)=>({id,uid:i+1,up:false}));c.hand=r.deck.slice(0,5).map(x=>({...x}));c.draw=r.deck.slice(5).reverse().map(x=>({...x}));c.discard=[];c.dice=[4,2,1].map(value=>({id:++r.seq,value,carried:false}));c.enemy.name='연습용 관측 구체';return {run:r,step:0,complete:false};}
function tutorialAction(t,type,args=[]){if(t.kind==='resource')return resourceAction(t,type,args);let r=t.run,c=r.combat,s=t.step,card=type==='cast'?c.hand.find(x=>x.uid===args[0]):null,dice=type==='cast'?args[1].map(id=>c.dice.find(d=>d.id===id)):[],d=type==='tune'||type==='observe'?c.dice.find(d=>d.id===args[0]):null;let valid=(s===0||s===3||s===12)&&type==='next'||s===1&&type==='cast'&&card?.id==='bolt'&&dice.length===1&&dice[0]?.value===4&&!args[2]||s===2&&type==='cast'&&card?.id==='shield'&&dice.length===1&&dice[0]?.value===2&&!args[2]||s===4&&type==='tune'&&d?.value===1&&args[1]===1||s===5&&type==='observe'&&d?.value===2||s===6&&type==='endTurn'||s===7&&type==='cast'&&card?.id==='bolt'&&dice.length===1&&dice[0]?.carried&&!args[2]||s===8&&type==='cast'&&card?.id==='forbidden'&&dice.length===1&&dice[0]?.value===1&&args[2]===true||s===9&&type==='cast'&&card?.id==='bolt'&&dice.length===1&&dice[0]?.value===6&&!args[2]||s===10&&type==='takeReward'&&r.rewards.includes(args[0])||s===11&&type==='enterNode'&&args[0]==='event';if(!valid)return E.fail('현재 단계의 안내를 따라 해 보세요. 선택은 자유롭게 취소할 수 있습니다.');let result=type==='next'?{ok:true}:E[type](r,...args);if(!result.ok)return result;t.step++;if(s===6)c.dice.forEach((d,i)=>{if(!d.carried)d.value=[1,3,6][i];});if(s===7){c.instability=3;E.addLog(r,'[위험 실습 설정] 불안정 3으로 맞춤. 실제 탐험에는 적용되지 않습니다.');}if(s===12)t.complete=true;return result;}

const RESOURCE_STEPS=[
 {title:'남긴 자원이 내일의 가능성',text:'실전에서는 손패를 남기면 다음 주사위, 새 주사위를 남기면 다음 카드가 늘어납니다. 모두 사용해도 기본3개/3장은 공급됩니다. 손패의 저주는 주사위로 바뀌지 않습니다. 이 연습도 실제 탐험과 분리되어 있습니다.',focus:'.resource-preview',next:true},
 {title:'공격 뒤 바뀌는 수확',text:'눈4를 「공명탄」에 배정하고 발동하세요. 손패와 주사위가 하나씩 줄며 다음 턴 공급도 즉시 갱신됩니다.',focus:'.dice-zone'},
 {title:'보관은 중복 계산하지 않아요',text:'눈2를 선택하고 「다음 턴에 보관」을 누르세요. 보관한 눈은 카드로 전환되지 않고 다음 턴에 그대로 돌아옵니다. 이월한 눈을 남겨도 다시 카드로 바뀌지는 않습니다.',focus:'.observation'},
 {title:'실제로 턴을 넘겨 보세요',text:'턴 종료를 누르세요. 남긴 일반 손패2장으로 새 주사위5개, 관측 이월1개를 받습니다. 남긴 새 주사위1개로 카드4장을 뽑습니다. 잉크 오염은 HP1 피해를 주고 버려집니다.',focus:'[data-action="end"]'},
 {title:'새 수급을 익혔습니다',text:'주사위는 관측을 포함해 총6개, 손패는 기본8장 상한입니다. 전투마다 공급은 새로 시작하고 중간보스가 기본 공급을 성장시킵니다. 주사위→카드 변환도 턴당1회 사용할 수 있습니다. 실제 탐험으로 돌아가세요.',focus:'.resource-preview',next:true}
];
function createResourceTutorial(){let r=E.enableEconomy(E.enableJourney(E.newRun(314159,'surface')));r.heroId='scholar';E.enterRoute(r,r.graph.rows[0][0].id);let c=r.combat;c.hand=['bolt','reserveguard','spark','inkblot'].map((id,i)=>({id,uid:900+i,up:false}));r.seq=1000;c.dice=[4,2,1].map(value=>({id:++r.seq,value,carried:false}));return {run:r,kind:'resource',step:0,complete:false};}
function resourceAction(t,type,args){let c=t.run.combat,s=t.step,card=type==='cast'?c.hand.find(x=>x.uid===args[0]):null;let valid=(s===0||s===4)&&type==='next'||s===1&&type==='cast'&&card?.id==='bolt'&&args[1].length===1&&c.dice.find(d=>d.id===args[1][0])?.value===4&&!args[2]||s===2&&type==='observe'&&c.dice.find(d=>d.id===args[0])?.value===2||s===3&&type==='endTurn';if(!valid)return E.fail('밝게 표시된 단계의 조작을 따라 해 보세요.');let out=type==='next'?{ok:true}:E[type](t.run,...args);if(out.ok){t.step++;if(s===4)t.complete=true;}return out;}

return {STEPS,createTutorial,tutorialAction,RESOURCE_STEPS,createResourceTutorial};
})();
