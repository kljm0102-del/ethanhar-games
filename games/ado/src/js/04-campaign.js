const __module3=(()=>{
const {EXPANSION_MONSTERS}=__module1;
const {NEW_MONSTERS}=__module2;
const {BASE_BIOMES,BIOMES,ENEMIES}=__module0;
const MIDBOSSES={
 gatekeeper:{name:'석문 천체관측자',symbol:'⬡',atlas:0,rank:'midboss',biomes:['archive'],hp:48,trait:'천체의 궤도를 두른 관문. 외피를 넘는 큰 일격에 취약하다.',pattern:[{label:'궤도 방패',attack:4,block:5},{label:'별자리 낙하',attack:5,hits:2},{label:'석문 정렬',attack:10,weak:1}]},
 furnaceheart:{name:'용광로의 심장',symbol:'♨',atlas:1,rank:'midboss',biomes:['forge'],hp:54,trait:'세 번의 박동마다 불꽃이 쏟아진다. 냉기로 심장을 식혀야 한다.',pattern:[{label:'점화 박동',attack:5,burn:1},{label:'철제 격벽',attack:4,block:6},{label:'노심 분출',attack:11,burn:2}]},
 rootchoir:{name:'침묵한 뿌리 합창단',symbol:'❧',atlas:2,rank:'midboss',biomes:['garden'],hp:56,trait:'가면들의 노래가 회복을 부른다. 불꽃은 합창을 끊는다.',pattern:[{label:'뿌리의 악절',attack:4,hits:2},{label:'삼중 화음',block:5,heal:3},{label:'끝없는 후렴',attack:10,unstable:1}]}
};
const MIDBOSS_RULES={gatekeeper:{level:6,element:'earth',weak:['wood'],resist:['metal'],kind:'armor',power:2,name:'천체 석갑'},furnaceheart:{level:7,element:'fire',weak:['ice'],resist:['fire'],kind:'scorch',power:1,period:3,name:'노심의 세 번째 박동'},rootchoir:{level:8,element:'wood',weak:['fire'],resist:['wood'],kind:'regen',power:2,name:'가면의 재생 합창'}};
const RARE_BOSSES={
 pendulumWarden:{...MIDBOSSES.gatekeeper,name:'추를 삼킨 문지기',trait:'추 낙하가 예고되면 직접 피해를 주어 사슬을 끊을 수 있다.',rule:MIDBOSS_RULES.gatekeeper,
 pattern:[{label:'추 감아 올리기',block:6},{label:'추 낙하',attack:14,interrupt:8,checked:{label:'끊긴 사슬',attack:4}},{label:'사슬 회수',attack:4,hits:2}]},
 ashCantor:{...MIDBOSSES.furnaceheart,name:'재의 성가대장',trait:'불씨를 모아 연속으로 노래한다. 후렴을 끊으면 화상을 막을 수 있다.',rule:MIDBOSS_RULES.furnaceheart,
 pattern:[{label:'잿빛 전주',attack:4,burn:1},{label:'세 겹의 후렴',attack:4,hits:3,burn:2,interrupt:7,checked:{label:'꺼진 후렴',block:3}},{label:'숨 고르기',heal:3}]}
};
const MONSTERS={...ENEMIES,...MIDBOSSES,...NEW_MONSTERS,...EXPANSION_MONSTERS,...RARE_BOSSES};
const EXPEDITION_EVENTS=[
 {name:'살아 있는 약초실',tone:'positive',text:'봉인된 유리 안에서 약초가 자라고 있다. 수분은 아직 따뜻하다.',options:[{label:'약초를 달인다',heal:18,risk:1},{label:'잎의 공식을 베낀다',card:'mend',risk:1}]},
 {name:'분실된 관측 보급함',tone:'positive',text:'주인을 잃은 보급함. 빛을 가져가면 뒤쪽 봉인의 경보가 켜진다.',options:[{label:'보급을 받는다',heal:12,relic:'shard',risk:1},{label:'지나간다 · 경보 없음',risk:0}]},
 {name:'떠돌이 공식 교환자',tone:'neutral',text:'유령 연구원이 서로 다른 두 공식을 내민다. 대가는 작은 마력이다.',options:[{label:'회복 공식을 교환',cost:3,card:'siphon',risk:0},{label:'안정화 공식을 받는다',card:'stable',risk:0}]},
 {name:'잠든 관측 렌즈',tone:'neutral',text:'파손된 장치의 렌즈가 미세하게 깜박인다. 복구와 안전한 우회 사이에서 고른다.',options:[{label:'렌즈를 복구',cost:5,relic:'lens',risk:1},{label:'안전하게 우회한다',heal:3,risk:0}]},
 {name:'역류하는 마력 분진',tone:'negative',text:'길을 막은 분진을 뚫거나, 남겨진 봉인을 해체해야 한다. 어느 길에도 대가는 있다.',options:[{label:'보호 장비를 소모한다',cost:7,risk:-1},{label:'봉인을 열고 우회한다',risk:2}]},
 {name:'금제 연구의 속삭임',tone:'negative',text:'지워진 공식이 손끝을 잡아끈다. 위험을 받아들일수록 회수할 정보가 늘어난다.',options:[{label:'금제 공식을 회수한다',cost:6,card:'fracture',risk:2},{label:'속삭임을 떨친다',risk:2}]},
 {name:'봉인된 맥동 샘',tone:'rare',text:'상처에 닿은 물방울이 피부를 여민다. 물을 뜰 때마다 수면 아래 경보석이 하나씩 켜진다.',options:[{label:'샘물을 마신다',heal:16,risk:2},{label:'경보석을 끄고 떠난다',risk:-1}]},
 {name:'소실된 번개 도식',tone:'rare',text:'타버린 동판에 마지막 획만 비어 있다. 손끝으로 회로를 닫으면 주문을 복원할 수 있다.',options:[{label:'피로 회로를 잇는다',cost:5,card:'bolt',risk:-2},{label:'동판을 덮고 떠난다',risk:0}]}
];
const JOURNEY_ODDS={
 surface:{types:[52,5,23,20],tones:[65,25,10]},
 standard:{types:[54,8,23,15],tones:[52,30,18]},
 deep:{types:[56,13,22,9],tones:[30,30,40]},
 forbidden:{types:[57,17,21,5],tones:[18,27,55]}
};
const ROUTE_LABELS={shop:'공식 교역소',battle:'일반 관측',elite:'정예 관측',event:'미지의 사건',rest:'안전 연구실',midboss:'필수 중간보스',boss:'최종 관측 대상'};
function routeRisk(current,change){return Math.max(0,Math.min(6,current+change));}
function riskOdds(risk){let n=Math.max(0,Math.min(6,risk));return {eliteBonus:n*3,bossBonus:n*5};}
function makeMap(seed,difficulty){let rng=(seed^0x5bd1e995)>>>0;const rand=()=>{rng=(Math.imul(rng,1664525)+1013904223)>>>0;return rng/4294967296;};const pick=(list,weights)=>{let n=rand()*weights.reduce((a,b)=>a+b,0);return list.find((_,i)=>(n-=weights[i])<0)||list.at(-1);};let odds=JOURNEY_ODDS[difficulty],bosses=Object.keys(MIDBOSSES);for(let i=2;i>0;i--){let j=Math.floor(rand()*(i+1));[bosses[i],bosses[j]]=[bosses[j],bosses[i]];}let rows=[];for(let floor=1;floor<=24;floor++){let gate=floor%6===0,count=gate?1:2+Math.floor(rand()*3),row=[];for(let lane=0;lane<count;lane++){let biome=BASE_BIOMES[Math.floor(rand()*BASE_BIOMES.length)],type=gate?(floor===24?'boss':'midboss'):floor===1?'battle':pick(['battle','elite','event','rest'],odds.types),n={id:`s${floor}-${lane}`,floor,lane,type,biome,next:[]};if(type==='midboss'){n.enemy=bosses[floor/6-1];n.biome=MIDBOSSES[n.enemy].biomes[0];}if(type==='boss')n.enemy=BIOMES[biome].boss;if(type==='event'){let tone=pick(['positive','neutral','negative'],odds.tones),pool=EXPEDITION_EVENTS.map((e,i)=>({e,i})).filter(x=>x.e.tone===tone);n.event=pool[Math.floor(rand()*pool.length)].i;}row.push(n);}rows.push(row);}for(let i=0;i<23;i++){let a=rows[i],b=rows[i+1];for(let [j,n] of a.entries()){if(b.length===1)n.next=[b[0].id];else if(a.length===1)n.next=b.map(x=>x.id);else{let center=j*(b.length-1)/(a.length-1);n.next=b.filter((_,k)=>Math.abs(k-center)<=1.05).map(x=>x.id);}}for(let [k,n]of b.entries())if(!a.some(x=>x.next.includes(n.id))){let j=Math.round(k*(a.length-1)/Math.max(1,b.length-1));a[j].next.push(n.id);}}return {version:1,rows};}
function journey(r){return r?.journey==='web-24-v1';}
function stageCount(r){return journey(r)?r.graph.rows.length:6;}
function routeChoices(r){
 if(!journey(r)||r.node>=stageCount(r)-1)return [];
 const row=r.graph.rows[r.node+1];
 if(r.node<0)return row;
 const current=r.graph.rows[r.node].find(n=>n.id===r.route);
 return row.filter(n=>current?.next.includes(n.id)&&(!descentEvent(r)||n.id===r.descentRoute));
}
function visibleMap(r){let seen=new Set(r.history.map(h=>h.route)),front=routeChoices(r),future=new Set(front.map(n=>n.id));for(let n of front)for(let id of n.next)future.add(id);let nodes=r.graph.rows.flat().filter(n=>seen.has(n.id)||future.has(n.id)).map(n=>({...n,next:undefined,visited:seen.has(n.id),current:n.id===r.route,available:r.screen==='map'&&front.some(x=>x.id===n.id)}));let ids=new Set(nodes.map(n=>n.id)),edges=[];for(let n of r.graph.rows.flat())if(ids.has(n.id))for(let id of n.next)if(ids.has(id))edges.push({from:n.id,to:id,visited:seen.has(n.id)&&seen.has(id)});return {nodes,edges};}

const DESCENT_CAMPAIGN='descent-v1';
const DESCENT_EVENT_FLOOR=19;
const DESCENT_BATTLE_FLOOR=20;
const DESCENT_EVENT=EXPEDITION_EVENTS.findIndex(event=>event.name==='잠든 관측 렌즈');
const DESCENT_ROUTES=[
 {id:'s20-0',name:'공방 점검로',option:'렌즈 복구 · 공방 점검로',enemy:'lantern',biome:'forge'},
 {id:'s20-1',name:'서고 우회로',option:'렌즈를 두고 서고 우회로',enemy:'owl',biome:'archive'}
];
function campaignLength(difficulty){return ['surface','standard'].includes(difficulty)?18:24;}
function descentCampaign(r){return r?.campaign===DESCENT_CAMPAIGN;}
function expeditionFloor(r,physical=r.node+1){return physical-(r.regionalLayout?2:0);}
function descentEvent(r){return descentCampaign(r)&&expeditionFloor(r)===DESCENT_EVENT_FLOOR;}
function descentBattle(r){return descentCampaign(r)&&expeditionFloor(r)===DESCENT_BATTLE_FLOOR;}

return {MIDBOSSES,MIDBOSS_RULES,MONSTERS,EXPEDITION_EVENTS,JOURNEY_ODDS,ROUTE_LABELS,routeRisk,riskOdds,makeMap,journey,stageCount,routeChoices,visibleMap,DESCENT_CAMPAIGN,DESCENT_EVENT_FLOOR,DESCENT_BATTLE_FLOOR,DESCENT_EVENT,DESCENT_ROUTES,campaignLength,descentCampaign,expeditionFloor,descentEvent,descentBattle};
})();
