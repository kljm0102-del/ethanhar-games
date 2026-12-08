const __module15=(()=>{
const {awardStoryRecords}=__module14;
const {RECORDS,LORE,UPGRADES}=__module4;
const {EXPEDITION_EVENTS}=__module3;
const ok=extra=>({ok:true,...extra}),fail=reason=>({ok:false,reason});
function emptyArchive(){return {currency:0,earned:0,spent:0,runs:0,upgrades:{vitality:0,purse:0,kit:0},records:[]};}
function archived(r){return r?.archive?.version===1;}
function enableArchive(r,meta){r.version='0.7.0';r.archive={version:1,id:++meta.runs,snapshot:{...meta.upgrades},rng:(r.rng^0x94d049bb)>>>0,known:[...meta.records],ledger:[],claimed:[],crystalBought:false};r.player.maxHp+=meta.upgrades.vitality*2;r.player.hp+=meta.upgrades.vitality*2;r.gold+=meta.upgrades.purse*5;return r;}
function random(r){let a=r.archive;a.rng=(Math.imul(a.rng,1664525)+1013904223)>>>0;return a.rng/4294967296;}
function add(r,key,amount,record,source){let a=r.archive;if(a.ledger.some(x=>x.key===key))return;if(record&&!a.known.includes(record))a.known.push(record);else record=null;a.ledger.push({key,amount,record,source});}
function fieldRecord(r){let pool=RECORDS.filter(x=>x.kind==='field'&&x.biome===r.biome&&x.floor<=r.node+1&&!r.archive.known.includes(x.id));return pool.length?pool[Math.floor(random(r)*pool.length)].id:null;}
function routeArchive(r){if(!archived(r)||r.archive.ledger.some(x=>x.key===`route:${r.node}`))return;if(!['event','rest'].includes(r.screen))return;let amount=r.screen==='event'&&EXPEDITION_EVENTS[r.event].tone==='positive'&&random(r)<.125?2:0;add(r,`route:${r.node}`,amount,fieldRecord(r),amount?'희귀 · 관측 결정을 발견한 기록':'길 위의 탐사기록');}
function victory(r){if(!archived(r)||r.combat.enemy.hp>0)return;let c=r.combat,amount=c.type==='boss'?3:c.type==='midboss'?1:0,id={gatekeeper:'gate1',furnaceheart:'gate2',rootchoir:'gate3',boss:'final1',dragon:'final2',bloom:'final3'}[c.key];let key=`win:${r.node}`;if(r.archive.ledger.some(x=>x.key===key))return;let record=id||((r.node+1)%3===1?fieldRecord(r):null);add(r,key,amount,record,c.type==='boss'?'최종 관측':'관측 전투');}
function reconstruct(p){let a=p.archive,added=[];for(let id of ['restore1','restore2','restore3','restore4','restore5','restore6']){let n=a.records.length,has=id=>a.records.includes(id),allow=id==='restore1'?n>=6:id==='restore2'?['gate1','gate2','gate3'].every(has):id==='restore3'?n>=15&&p.codex.slain.includes('dragon'):id==='restore4'?['final1','final2','final3'].every(has):id==='restore5'?n>=24&&has('restore4'):n===29;if(allow&&!has(id)){a.records.push(id);added.push(id);}}return added;}
function syncArchive(p,r){if(!archived(r))return [];let messages=[],a=p.archive;
 const priorRecords=a.records.length,priorDocuments=a.storyRecords?.length??0;
 for(let x of r.archive.ledger){if(r.archive.claimed.includes(x.key))continue;r.archive.claimed.push(x.key);a.currency+=x.amount;a.earned+=x.amount;if(x.amount)messages.push(`관측 결정 +${x.amount}`);if(x.record&&!a.records.includes(x.record)){a.records.push(x.record);messages.push(`기록 회수: ${RECORDS.find(k=>k.id===x.record).title}`);}}for(let id of reconstruct(p))messages.push(`단서 복원: ${RECORDS.find(x=>x.id===id).title}`);messages.push(...awardStoryRecords(a,r));
 const added=[...a.records.slice(priorRecords).filter(id=>!r.archive.ledger.some(entry=>entry.record===id)),...(a.storyRecords??[]).slice(priorDocuments)];
 if(added.length)(r.archive.recovered??=[]).push(...added);
 return messages;
}
function upgradePrice(meta,id){let u=UPGRADES[id],level=meta.upgrades[id];return u?.prices[level]??null;}
function buyUpgrade(p,id,expectedLevel){let a=p.archive,u=UPGRADES[id];if(!u)return fail('존재하지 않는 연구입니다.');let level=a.upgrades[id],price=upgradePrice(a,id);if(level!==expectedLevel)return fail('연구 단계가 바뀌었습니다. 현재 단계를 확인하세요.');if(price===null)return fail('이미 최대 단계입니다.');if(a.currency<price)return fail(`관측 결정 ${price}개가 필요합니다.`);a.currency-=price;a.spent+=price;a.upgrades[id]++;return ok();}
function buyCrystal(r){if(!archived(r)||r.screen!=='shop'||r.shop?.node!==r.node)return fail('새 탐험의 상점에서만 교환할 수 있습니다.');if(r.archive.crystalBought)return fail('관측 결정 교환은 탐험당1회입니다.');if(r.gold<120)return fail('교환에는 은화120개가 필요합니다.');r.gold-=120;r.archive.crystalBought=true;add(r,`shop:${r.node}`,1,null,'상인의 한정 관측 결정');return ok();}
function loreFor(p,id){if(!p.codex.seen.includes(id))return null;let l=LORE[id];return {short:l.short,detail:p.codex.slain.includes(id)?l.detail:null,truth:id==='dragon'&&p.codex.slain.includes(id)&&p.archive?.records.includes('restore6')?RECORDS.at(-1).text:null};}

return {emptyArchive,archived,enableArchive,routeArchive,victory,reconstruct,syncArchive,upgradePrice,buyUpgrade,buyCrystal,loreFor};
})();
