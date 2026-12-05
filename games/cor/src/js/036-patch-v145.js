
/* COR v0.0.145. Game-only occupational experience -> optional enterprise / civic entry.
   This does not assert any new EH34 canonical office, noble house, or political system. */
const COR143_TRADE_ROLES=new Set(['carry','records','customers']);
const COR143_CIVIC_ROLES=new Set(['records','customers','watch']);
const COR143_TRADE_COST=18, COR143_TRADE_GOOD=44, COR143_TRADE_BAD=6;
const COR143_CIVIC_THRESHOLD=40;
const COR209_CIVIC_OFFER_DRAW=100; // 1.0% per qualifying successful work
const COR209_TRADE_RETRY_WAIT_DAYS=7, COR209_TRADE_RETRY_SUCCESSES=4;
function cor143WorkCount(f,roles){return [...roles].reduce((n,x)=>n+(f.cor143WorkSuccesses?.[x]||0),0);}
function cor143Eligible(){return !!(state&&state.status==='active'&&state.event==='V100'&& !state.pending&&!state.combat&&['capital','village'].includes(cor16Where().id)&&state.days<COR39_PACING.roamingCloses);}
function cor143Skill(){return ['knowledge','speech','will'].reduce((best,s)=>actualStat(s)>actualStat(best)?s:best,'knowledge');}
function cor143DrawOffer(role){
 const f=state.flags;if(!f||!role||!state.route||f.cor143Offer)return;
 const cs=cor143WorkCount(f,COR143_CIVIC_ROLES);
 // Rare, reachable civic offer: 6 relevant successful jobs, skill 40, 1% per qualifying success.
 if(!f.cor143CivicOffered&&!f.cor143CivicRole&&cs>=6&&COR143_CIVIC_ROLES.has(role.id)&&actualStat(cor143Skill())>=COR143_CIVIC_THRESHOLD&&draw(10000)<=COR209_CIVIC_OFFER_DRAW){
  f.cor143Offer={kind:'civic',day:state.days,source:role.id};f.cor143CivicOffered=true;return;
 }
 const ts=cor143WorkCount(f,COR143_TRADE_ROLES);
 // v208 saved lives have no failure timestamp. Begin their retry clock at the first new qualifying work success.
 if(f.cor143TradeOffered&&!f.cor143TradeActive&&f.cor143TradeAttempts===1&&!Number.isFinite(f.cor143TradeLastFailedDay)){
  f.cor143TradeLastFailedDay=state.days;f.cor209TradeRetryBase=ts;
 }
 // After a genuine failed initial trade: 7 full days and four *new* eligible work successes grant one fresh invitation.
 const retryReady=f.cor143TradeOffered&&!f.cor143TradeActive&&f.cor143TradeAttempts===1&&
   Number.isFinite(f.cor143TradeLastFailedDay)&&!f.cor209TradeRetryOffered&&!f.cor209TradeRetryUsed&&
   state.days-f.cor143TradeLastFailedDay>=COR209_TRADE_RETRY_WAIT_DAYS&&
   ts-(f.cor209TradeRetryBase||0)>=COR209_TRADE_RETRY_SUCCESSES&&COR143_TRADE_ROLES.has(role.id);
 if(retryReady){
  f.cor143Offer={kind:'trade',day:state.days,source:role.id,retry:true};f.cor209TradeRetryOffered=true;return;
 }
 if(!f.cor143TradeOffered&&!f.cor143TradeActive&&ts>=3&&COR143_TRADE_ROLES.has(role.id)&&Math.max(actualStat('knowledge'),actualStat('speech'),role.id==='carry'?actualStat('strength'):0)>=34&&draw(1000)<=180){
  f.cor143Offer={kind:'trade',day:state.days,source:role.id};f.cor143TradeOffered=true;
 }
}
const cor143PriorWorkFinish=cor142WorkFinish;
cor142WorkFinish=function(useDice){
const stage=state?.cor142WorkStage;
 const role=stage?COR142_WORK_ROLES.find(r=>r.id===stage.id):null;
 const before=state?.flags?.cor142WorkDays||0;
 const result=cor143PriorWorkFinish(useDice);
 if(result!==true||!state||!role||(state.flags?.cor142WorkDays||0)!==before+1)return result;
 const f=state.flags??={};f.cor143WorkSuccesses??={};
 if(useDice&&f.cor142LastWork?.success){f.cor143WorkSuccesses[role.id]=(f.cor143WorkSuccesses[role.id]||0)+1;cor143DrawOffer(role);}
 if(f.cor143Offer){
  const kind=f.cor143Offer.kind==='trade'?'거래':'주민 의견 조정';
  if(state.pending?.cor142WorkCompleted)state.pending.result+='\n\n[새 기회] '+kind+'와 관련된 제안이 도착했다. 마을 화면에서 확인하거나 거절할 수 있다.';
  logText('[삶의 새 제안] 평소 일에서 보여 준 성실함을 기억한 누군가가 '+kind+' 기회를 전했다.');
 }
 commit();renderGame();return true;
};
function cor143OpenOffer(){if(!cor143Eligible()||!state.flags?.cor143Offer)return false;state.cor143Stage={kind:state.flags.cor143Offer.kind};if(!commit())return false;renderGame();return true;}
function cor143CloseStage(){if(!state?.cor143Stage)return false;delete state.cor143Stage;if(!commit())return false;renderGame();return true;}
function cor143Decline(){if(!state?.cor143Stage||!state.flags?.cor143Offer)return false;const name=state.cor143Stage.kind==='trade'?'작은 거래':'공공 의견 전달';state.flags.cor143Offer=null;delete state.cor143Stage;logText('[기회 거절] '+name+'를 받아들이지 않고 자신의 일상을 계속했다.');if(!commit())return false;renderGame();return true;}
function cor143CompletePending(label,text,old){
 state.pending={choice:label,passed:old?.success??true,result:text,roll:old||null,next:'V100',cor142WorkCompleted:true,changes:[]};
 if(state.days>=COR39_PACING.lastTurn){delete state.cor143Stage;state.pending=null;return cor39Finale();}
 delete state.cor143Stage;if(!commit())return false;renderGame();return true;
}
function cor143StartTrade(){
 if(!cor143Eligible()||state.cor143Stage?.kind!=='trade'||state.flags.cor143Offer?.kind!=='trade'||state.gold<COR143_TRADE_COST||state.days+2>=COR39_PACING.lastTurn)return false;
 const dayBefore=state.days;
 const retry=!!state.flags?.cor143Offer?.retry;
 // Market chance is a genuine gamble, not guaranteed better salary or free repeat profit.
 const r=rollStat(Math.max(actualStat('knowledge'),actualStat('speech'))===actualStat('knowledge')?'knowledge':'speech',3,'소규모 납품 견적');
 state.gold-=COR143_TRADE_COST;state.days+=2;
 const got=r.success?COR143_TRADE_GOOD:COR143_TRADE_BAD;state.gold+=got;
 const f=state.flags;f.cor143TradeAttempts=(f.cor143TradeAttempts||0)+1;f.cor143TradeNet=(f.cor143TradeNet||0)+(got-COR143_TRADE_COST);
 if(retry)f.cor209TradeRetryUsed=true;
 if(!r.success&&!retry&&f.cor143TradeAttempts===1){f.cor143TradeLastFailedDay=state.days;f.cor209TradeRetryBase=cor143WorkCount(f,COR143_TRADE_ROLES);}
 if(r.success){f.cor143TradeActive=true;f.cor143TradeDeals=(f.cor143TradeDeals||0)+1;f.cor143TradeLastDay=state.days;}
 f.cor143Offer=null;
 const t=r.success?(retry?'다시 시도한 납품 계약을 마쳤다. 이전 손실을 겪고도 거래를 이어갈 기회를 얻었다.':'작은 물량의 운송·정산을 무사히 마쳤다. 앞으로 독립된 소규모 계약을 이어갈 길이 열렸다.'):(retry?'두 번째 납품 계약에서도 비용을 온전히 회수하지 못했다. 다시 품일을 찾을 수 있지만 추가 거래 제안은 남아 있지 않다.':'대금 회수가 기대보다 적어 자본 일부를 잃었다. 시장에 나서는 선택의 대가를 치렀다.');
 logText('['+(retry?'거래 재도전':'첫 거래')+'] '+t+' '+(got-COR143_TRADE_COST)+'G 순변동, 2일 소모.');
 return cor143CompletePending(retry?'납품 계약에 재도전한다':'작은 납품 계약에 도전한다',t+' (금화 '+(got-COR143_TRADE_COST)+'G, '+(state.days-dayBefore)+'일)',r);
}
function cor143StartCivic(){
 if(!cor143Eligible()||state.cor143Stage?.kind!=='civic'||state.flags.cor143Offer?.kind!=='civic'||state.days+1>=COR39_PACING.lastTurn)return false;
 const skill=cor143Skill();const r=rollStat(skill,4,'주민 의견 기록과 조정');state.days++;
 const f=state.flags;f.cor143Offer=null;f.cor143CivicTried=true;
 if(r.success){f.cor143CivicRole=true;f.cor143CivicTrust=1;f.cor143CivicSkill=skill;f.cor143CivicLastDay=state.days;}
 const t=r.success?'주민들의 서로 다른 의견을 기록해 공개된 조정 자리에 전달할 작은 역할을 맡았다. 권력이나 귀족 작위를 얻은 것은 아니다.':'기록을 설명했지만 조정 역할을 맡기에는 충분한 신뢰를 얻지 못했다. 기존 품일로 돌아갈 수 있다.';
 logText('[희귀한 시민 참여] '+t+' 1일 소모.');
 return cor143CompletePending('주민 의견 조정 기회에 도전한다',t,r);
}
function cor143DoTrade(){
 if(!cor143Eligible()||!state.flags?.cor143TradeActive||state.gold<COR143_TRADE_COST||state.days+2>=COR39_PACING.lastTurn||state.days-(state.flags.cor143TradeLastDay||0)<7)return false;
 const r=rollStat(actualStat('knowledge')>=actualStat('speech')?'knowledge':'speech',3,'장부 대조와 소규모 거래');
 state.gold-=COR143_TRADE_COST;const got=r.success?COR143_TRADE_GOOD:COR143_TRADE_BAD;state.gold+=got;state.days+=2;
 const f=state.flags;f.cor143TradeLastDay=state.days;f.cor143TradeDeals=(f.cor143TradeDeals||0)+(r.success?1:0);f.cor143TradeAttempts=(f.cor143TradeAttempts||0)+1;f.cor143TradeNet=(f.cor143TradeNet||0)+(got-COR143_TRADE_COST);
 logText('[소규모 상업] '+(r.success?'계약 성사':'거래 손실')+' · '+(got-COR143_TRADE_COST)+'G, 2일 경과.');
 return cor143CompletePending('독립 거래를 진행한다',(r.success?'납품과 정산을 무사히 마쳤다.':'재고와 운송비를 온전히 회수하지 못했다.')+' 금화 '+(got-COR143_TRADE_COST)+'G.',r);
}
function cor143DoCivic(){
 if(!cor143Eligible()||!state.flags?.cor143CivicRole||state.days+1>=COR39_PACING.lastTurn||state.days-(state.flags.cor143CivicLastDay||0)<7)return false;
 const skill=cor143Skill(),r=rollStat(skill,3,'주민 의견 정리와 전달');
 state.days++;state.gold+=r.success?7:1;
 const f=state.flags;f.cor143CivicLastDay=state.days;f.cor143CivicWorkDays=(f.cor143CivicWorkDays||0)+1;f.cor143CivicTrust=Math.max(0,(f.cor143CivicTrust||0)+(r.success?1:-1));
 const t=r.success?'다른 주민의 발언이 빠지지 않도록 자료를 정리하고 전달했다.':'의견 조정이 엇갈렸지만 자료를 모은 수고비는 받았다.';
 logText('[시민 참여 실무] '+t+' '+(r.success?7:1)+'G, 1일 경과.');
 return cor143CompletePending('주민 의견을 모아 전달한다',t,r);
}
const COR143_CIVIC_END={A:{id:'cor143_a_civic',name:'수확 장부 곁의 작은 발언',story:'시장의 품삯 장부를 오래 들여다보던 사람은 농가와 운송꾼의 말을 서로 알아들을 수 있게 정리하기 시작했다. 회의의 가장자리에서 의견을 읽고 전달하는 일은 높은 작위도 화려한 권력도 아니었다. 그러나 작은 정책이 누군가의 하루를 바꾸는 일을 배웠다.'},B:{id:'cor143_b_civic',name:'수문 회의의 작은 기록자',story:'짐꾼과 선착장 일꾼에게 들은 이야기를 수문 운영의 논의 자리에 전했다. 그의 발언으로 모든 분쟁이 해결되지는 않았다. 하지만 물길을 다루는 사람들의 사정이 단순한 숫자로 지워지지 않도록 기록을 남겼다.'},C:{id:'cor143_c_civic',name:'겨울 배급표의 증언자',story:'마을의 당번과 보급품을 확인한 경험으로 주민들의 요구를 듣는 작은 조정 역할에 참여했다. 북방에서 중요한 것은 큰 자리를 얻는 일이 아니라 겨울에 누가 배급을 놓치는지 먼저 알아채는 일이었다.'}};
for(const [route,e] of Object.entries(COR143_CIVIC_END)){
 if(ENDINGS[e.id])throw Error('COR143 ending collision: '+e.id);
 ENDINGS[e.id]={name:e.name,story:e.story};
 COR40_LIFE_CHOICES.push({text:e.name+'의 삶을 선택한다',auto:true,result:'마을에서 쌓은 신뢰를 바탕으로 공공 의견을 전달하는 작은 일에 남았다.',endSuccess:e.id,conditionRoute:route,conditionAny:['cor143CivicRole']});
}
// COR39_END stores a copy of the life choices. Add new entries to its live choice array.
COR39_END.choices.unshift(...COR40_LIFE_CHOICES.filter(x=>x.endSuccess?.startsWith('cor143_')));
const cor143PriorLifeContext=cor39LifeContext;
cor39LifeContext=function(){const base=cor143PriorLifeContext();if(!state)return base;const f=state.flags||{};
 if(f.cor143CivicRole)return base+'\n\n[생업의 이후] 평범한 일자리에서 시작해 주민들의 목소리를 모으고 전달하는 역할까지 맡았다. 그 과정에서 얻은 신뢰 '+(f.cor143CivicTrust||0)+'은 작위나 권력을 뜻하지 않는다.';
 if(f.cor143TradeActive)return base+'\n\n[생업의 이후] 여러 품일을 거쳐 자신의 비용과 책임으로 거래를 시작했다. 누적 순수익 '+(f.cor143TradeNet||0)+'G.';
 if(f.cor142WorkDays)return base+'\n\n[평범한 삶] 마을에서 '+f.cor142WorkDays+'일 동안 품일하며 '+(f.cor142WorkEarnings||0)+'G를 벌었다. 큰 기회가 없더라도 그 시간은 스스로 선택한 삶이었다.';
 return base;
};
function cor143Button(list,title,desc,fn,css=''){const b=document.createElement('button');b.className='choice cor143-action '+css;const strong=document.createElement('b');strong.textContent=title;const span=document.createElement('span');span.textContent=desc;b.append(strong,span);b.onclick=fn;list.append(b);return b;}
function cor143Render(){if(!state||state.status!=='active'||state.event!=='V100'||state.pending)return;
 const list=$('choice-list');if(!list)return;
 if(state.cor143Stage){
  const kind=state.cor143Stage.kind;list.replaceChildren();
  const retry=kind==='trade'&&!!state.flags?.cor143Offer?.retry;
  const title=document.createElement('div');title.className='muted-box';title.textContent=kind==='trade'?(retry?'첫 계약에서 손실을 본 뒤 다시 품일을 쌓았다. 이번이 마지막 재도전 기회다. 자본 18G와 이틀을 걸고, 성공 순이익 +26G / 실패 -12G를 감수한다.':'평범한 품일이 작은 납품 거래 제안으로 이어졌다. 자본 18G와 이틀을 걸어 첫 계약을 진행할 수 있다. 성공 순이익 +26G, 실패 -12G.'):'오래 쌓은 일의 경험이 주민 의견을 모으는 자리에 닿았다. 하루를 들여 지식·화술·의지 중 가장 높은 능력치로 판정한다. 성공해도 높은 관직이나 권력이 아닌 작은 공공 참여다.';
  list.append(title);
  if(kind==='trade')cor143Button(list,retry?'납품 계약에 다시 도전한다':'첫 납품 계약 도전','금화 18G 필요 · 이틀 소모 · 주사위 판정 · 실패 시 손실',cor143StartTrade);
  else cor143Button(list,'주민 의견 전달 도전','하루 소모 · 높은 난도의 직접 주사위 판정 · 실패 가능',cor143StartCivic);
  cor143Button(list,'이번 제안은 거절한다','다시 품일을 선택하며 생활을 이어 간다',cor143Decline);
  cor143Button(list,'나중에 결정한다','제안은 보류 · 시간 소모 없음',cor143CloseStage);
  return;
 }
 if(!cor143Eligible())return;
 const f=state.flags||{};
 if(f.cor143Offer){const tag=f.cor143Offer.kind==='trade'?(f.cor143Offer.retry?'재도전 납품 제안':'소규모 납품 제안'):'드문 주민 의견 전달 제안';cor143Button(list,'일터에서 온 새 제안 확인',tag+' · 수락/거절 가능 · 클릭 자체는 시간 소모 없음',cor143OpenOffer,'cor143-offer');}
 if(f.cor143TradeActive){const remain=Math.max(0,7-(state.days-(f.cor143TradeLastDay||0)));const b=cor143Button(list,'자신의 작은 거래를 이어간다',remain?'다음 거래까지 '+remain+'일 · 다른 생활을 이어갈 수 있음':'자본 18G · 이틀 · 성사 +26G / 손실 -12G',cor143DoTrade,'cor143-trade');b.disabled=remain>0||state.gold<COR143_TRADE_COST||state.days+2>=COR39_PACING.lastTurn;}
 if(f.cor143CivicRole){const remain=Math.max(0,7-(state.days-(f.cor143CivicLastDay||0)));const b=cor143Button(list,'주민 의견을 모아 전달한다',remain?'다음 조정 업무까지 '+remain+'일 · 다른 삶을 이어갈 수 있음':'주민 의견 실무 · 하루 · 성공 7G / 미달 1G',cor143DoCivic,'cor143-civic');b.disabled=remain>0||state.days+1>=COR39_PACING.lastTurn;}
 if(f.cor142WorkDays){const note=document.createElement('p');note.className='cor16-travel-note cor143-progress';note.textContent='생업 기록: '+f.cor142WorkDays+'일, 품삯 '+(f.cor142WorkEarnings||0)+'G, 성공 경험 '+Object.values(f.cor143WorkSuccesses||{}).reduce((n,v)=>n+v,0)+'회'+(f.cor143TradeActive?' · 독립 거래 활동 중':'')+(f.cor143CivicRole?' · 시민 실무 참여 중':'')+'.';list.append(note);}
}
const cor143PreviousRenderGame=renderGame;
renderGame=function(){cor143PreviousRenderGame();cor143Render();};
window.__COR143_QA__=()=>({version:VERSION,days:state?.days,work:state?.flags?.cor142WorkDays||0,success:state?.flags?.cor143WorkSuccesses,offer:state?.flags?.cor143Offer,trade:state?.flags?.cor143TradeActive||false,civic:state?.flags?.cor143CivicRole||false,gold:state?.gold,events:EVENTS.length,items:ITEMS.length,endings:Object.keys(ENDINGS).length,audit:audit()});

