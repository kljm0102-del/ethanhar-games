
const dttBattleReport = (() => {
  const moves = [
    [/해골병/, '녹슨 창끝을 내질렀다'],
    [/창병|창전사/, '한 발 내디디며 창을 곧게 찔렀다'],
    [/투척도적/, '소매에서 칼을 빼 던졌다'],
    [/투척꾼/, '투석끈을 풀어 돌을 날렸다'],
    [/성벽깨미|투석기/, '투석팔을 젖혔다 놓아 바위를 날렸다'],
    [/사슬사수/, '사슬 화살을 쏘았다'],
    [/쇠활사수/, '쇠뇌를 겨누고 방아쇠를 당겼다'],
    [/궁수|가시활|사냥꾼|바람사수|길잡이/, '시위를 당겨 화살을 날렸다'],
    [/쌍도끼/, '양손의 도끼를 엇갈려 휘둘렀다'],
    [/고블린|녹슨검|검사|기사|집행자/, '칼날을 비스듬히 내리그었다'],
    [/도적|암살자|이끼모자 정찰꾼/, '옆으로 파고들어 짧은 칼을 찔렀다'],
    [/방패/, '방패를 앞세워 밀어붙였다'],
    [/슬라임/, '납작하게 움츠렸다가 몸통째 튀어 올랐다'],
    [/박쥐|독수리|와이번/, '날개를 접고 급강하했다'],
    [/독거미|늑대$/, '몸을 낮췄다가 송곳니를 드러내며 덮쳤다'],
    [/독가시/, '독이 밴 가시를 내질렀다'],
    [/기병|기수|멧돼지|황소/, '속도를 높여 정면으로 돌진했다'],
    [/골렘|거신|거인|파수꾼/, '육중한 주먹을 내려쳤다'],
    [/폭풍술사/, '번개를 내리꽂았다'], [/거울술사/, '거울에 모은 빛을 쏘았다'],
    [/불꽃|지옥불|잿불술사/, '불길을 뿜었다'], [/숲바람 정령/, '날 선 바람을 일으켰다'],
    [/술사|룬지기|축복사|대군주/, '마력을 모아 쏘아 보냈다'],
    [/트롤|무쇠곰|오크족장/, '몸을 틀며 묵직한 일격을 휘둘렀다'],
    [/두꺼비|땅벌레|바실리스크|정찰꾼/, '몸을 웅크렸다가 힘껏 들이받았다']
  ];
  function guard(name) {
    if (/방패/.test(name)) return ['방패로 받아냈다','방패 가장자리로 충격이 새어 들어왔다'];
    if (/갑주|철갑|용비늘 기사/.test(name)) return ['갑주로 받아냈다','갑주 이음새로 충격이 파고들었다'];
    if (/슬라임/.test(name)) return ['몸을 찌그러뜨려 충격을 흘렸다','몸이 다시 부푸는 순간 안쪽까지 충격이 전해졌다'];
    if (/골렘|거신|파수꾼/.test(name)) return ['단단한 몸체로 버텼다','몸체의 마디가 충격에 어긋났다'];
    if (/와이번|비늘|바실리스크|용군주/.test(name)) return ['비늘로 받아냈다','비늘이 겹치는 틈으로 충격이 들어갔다'];
    if (/투석기|성벽깨미/.test(name)) return ['튼튼한 틀로 버텼다','축이 덜컹하며 틀이 뒤틀렸다'];
    return ['자세를 낮춰 공격을 흘렸다','자세를 고쳐 잡는 순간 빈틈을 내줬다'];
  }
  function particle(w){return (w.charCodeAt(w.length-1)-44032)%28?'이':'가';}
  function capture(list,a,d,before,roll,requested,mode='hit',revived=false,missCell=null,eligible=[]){
    const missed=eligible.length===1?eligible[0]:null;
    const missAt=missed?.name||(missCell?String.fromCharCode(65+missCell.c)+(missCell.r+1)+' 칸':'');
    list.push({a:a.name,d:d?.name||'',unit:d||missed,missAt,before,after:Math.max(0,Number(d?.hp)||0),max:d?.maxHp||before,
      lucky:roll!=null,requested,mode,revived:!revived&&!!d?.phoenixRevived});
  }
  function describe(h){
    const {a,d,before,after,max}=h, target=d||'표적';
    const action=moves.find(([rx])=>rx.test(a))?.[1]||'빈틈을 노려 공격했다';
    const lead=a+particle(a)+' '+target+(particle(target)==='이'?'을':'를')+' 향해 '+action+'. ';
    if(h.mode==='miss')return lead+'공격은 표적을 비껴갔다.';
    const defender=d+particle(d)+' ', [block,gap]=guard(d),loss=before-after;
    if(h.revived)return lead+defender+'불꽃 속에서 다시 일어섰다.';
    if(h.mode==='splash')return a+'의 공격 여파가 '+d+'에게도 닿았다. '+outcome();
    if(h.lucky&&!h.requested)return lead+defender+block+'.';
    if(loss<=0)return lead+defender+'이번 일격을 상처 없이 넘겼다.';
    if(h.lucky)return lead+defender+block.slice(0,-1)+'지만 '+gap+'. '+outcome(false);
    return lead+outcome();
    function outcome(repeatName=true){
      const subject=repeatName?defender:'';
      const machine=/투석기|성벽깨미/.test(d), slime=/슬라임/.test(d);
      if(after<=0)return subject+(machine?'부서져 멈췄다.':slime?'바닥에 흩어졌다.':'끝내 쓰러졌다.');
      if(loss<=0)return defender+'충격을 견뎠다.';
      if(loss>=Math.ceil(max/2)||after<=max/4)return subject+(machine?'크게 기울었지만 아직 버틴다.':slime?'형체가 무너질 만큼 크게 일렁였다.':'큰 충격에 겨우 몸을 가눴다.');
      return subject+(machine?'덜컹하며 흔들렸다.':slime?'가볍게 출렁였다.':'잠시 휘청거렸다.');
    }
  }
  let current=null;
  function write(hits,raw,owner){const previous=current;current=hits;try{return logMessage(raw,owner);}finally{current=previous;}}
  return {capture,write,describe,get hits(){return current;}};
})();
