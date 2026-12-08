const __module12=(()=>{
const REGIONS=[
 [
  {id:'archive',name:'봉인 서고',biomes:['archive','echo'],places:['목록 보관실','잔향 기록실'],
   preview:'마른 서가에 남은 기록을 따라갑니다. 뒤편에서 잔향이 겹치면 첫 손패가 줄어드는 조우를 만납니다.',
   boss:'gatekeeper',rewards:['foldedIndex','moonbook'],events:[1,2],terrain:{5:'s08-echo-vault'}},
  {id:'forge',name:'마력 공방',biomes:['forge','shards'],places:['정비 통로','유리 절삭실'],
   preview:'가동 중인 설비와 열기를 지나갑니다. 안쪽에는 식지 않은 유리와 설비를 지키는 적이 있습니다.',
   boss:'furnaceheart',rewards:['frost','reserveguard'],events:[2,4],terrain:{}}
 ],
 [
  {id:'canal',name:'침수 수로',biomes:['garden','canal'],places:['온실 배수구','침수 서가'],
   preview:'온실 물길이 서가 아래로 스며들었습니다. 물살 속 전투에서는 첫 턴 조율이 줄어듭니다.',
   boss:'rootchoir',rewards:['reserveguard','copperring'],events:[0,1],terrain:{11:'s14-flooded-canal'}},
  {id:'glass',name:'유리 파쇄장',biomes:['forge','shards'],places:['파편 운반로','유리 파쇄장'],
   preview:'깨진 유리가 공방을 가로막습니다. 안쪽 전갈은 직접 피해를 받을 때 반사합니다.',
   boss:'furnaceheart',rewards:['precision','ember'],events:[2,4],terrain:{11:'s11-glass-yard'}}
 ],
 [
  {id:'containment',name:'마력 차폐실',biomes:['containment','forge'],places:['차폐 복도','봉쇄선 안쪽'],
   preview:'차폐막이 일그러진 곳에서는 불안정을 안고 전투를 시작합니다.',
   boss:'furnaceheart',rewards:['stable','lucid'],events:[4,5],terrain:{17:'s15-containment'}},
  {id:'garden',name:'뿌리 관측실',biomes:['garden','archive'],places:['온실 지지대','뿌리에 잠긴 관측실'],
   preview:'온실 뿌리가 서고의 관측 설비를 감싸고 있습니다.',
   boss:'rootchoir',rewards:['pulseguard','ember'],events:[0,1],terrain:{}}
 ]
];

const REGIONAL_NEW_ENCOUNTERS={
 archive:{battle:['paperkite','seedlantern'],elite:['indexbinder']},
 forge:{battle:['slagcrawler','sealant'],elite:['slagwarden','shellbreaker']},
 garden:{battle:['sluicegrazer','seedlantern'],elite:['undertow']},
 echo:{battle:['paperkite','prismmidge'],elite:['indexbinder']},
 shards:{battle:['slagcrawler','prismmidge'],elite:['slagwarden']},
 canal:{battle:['sluicegrazer'],elite:['undertow']},
 containment:{battle:['sealant'],elite:['shellbreaker']}
};

// Keep the ordinary encounters readable across connected rooms, including hybrid biomes.
const REGIONAL_ENCOUNTERS={
 archive:{battle:['doll','golem','collector','grimoire','candle','ink','owl','monk','shelf'],elite:['sentinel','librarian']},
 forge:{battle:['doll','beetle','flask','lantern','spider','salamander','gauntlet','ore'],elite:['sentinel','minotaur','mantis']},
 garden:{battle:['mushroom','serpent','moth','stag','pitcher','lily','seed'],elite:['queen','tortoise']},
 echo:{battle:['owl','shelf','ink','grimoire','monk'],elite:['librarian','sentinel']},
 shards:{battle:['flask','spider','ore','beetle','scorpion','gauntlet'],elite:['mantis','minotaur']},
 canal:{battle:['serpent','pitcher','lily','moth','ink'],elite:['tortoise','queen']},
 containment:{battle:['rift','golem','collector','lantern','gauntlet'],elite:['sentinel','minotaur']}
};

// Ordinary encounters in the three selectable regions of a run. Scripted terrain
// and the final descent keep their authored encounters.
const REGION_WILDLIFE={
 archive:{local:['grimoire','shelf','owl','rehearsalQuill','paperkite','monk','candle'],shared:['collector','ink','golem','echoCat']},
 forge:{local:['salamander','kilnHusk','ventMite','beetle'],shared:['lantern','gauntlet','slagcrawler','flask']},
 canal:{local:['serpent','lily','sluicegrazer','capillaryLeech'],shared:['ink','glassCrab','pressureSap','seedlantern']},
 glass:{local:['scorpion','spider','prismmidge','ore'],shared:['glassCrab','slagcrawler','flask','gauntlet']},
 containment:{local:['rift','sealant','doll','ballastGolem'],shared:['collector','golem','lantern','echoCat']},
 garden:{local:['mushroom','moth','stag','pitcher','seed'],shared:['seedlantern','pressureSap','golem']}
};
return {REGIONS,REGIONAL_NEW_ENCOUNTERS,REGIONAL_ENCOUNTERS,REGION_WILDLIFE};
})();
