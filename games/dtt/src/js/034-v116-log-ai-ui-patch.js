
(function(){
'use strict';
if(window.__v116PatchInstalled)return;window.__v116PatchInstalled=true;
const $=id=>document.getElementById(id);
// Put version beside the game title, saving vertical space.
try{const h=document.querySelector('.container>h1'),v=document.querySelector('.container>.version');if(h&&v&&!h.parentElement.classList.contains('title-version-row')){const row=document.createElement('div');row.className='title-version-row';h.parentNode.insertBefore(row,h);row.append(h,v);}}catch(e){console.warn('title layout patch',e);}
// Clean up duplicated phase announcements and internal AI reasoning; keep actual actions and recovery notices.
const priorLog=window.logMessage;
const coordText=s=>String(s).replace(/\((\d+)\s*,\s*(\d+)\)/g,(_,rr,cc)=>{const r=Number(rr),c=Number(cc);if(!Number.isInteger(r)||!Number.isInteger(c)||r<0||r>9||c<0||c>7)return _;return `${String.fromCharCode(65+c)}${r+1}`;});
window.logMessage=function(msg,type='sys'){
  let raw=String(msg??'').trim();
  if(/^---\s*P[12] 차례\s*---$/.test(raw))return;
  if(/^\[P[12]\]\s*전투 페이즈 시작$/.test(raw)||/^전투 페이즈 시작$/.test(raw))return;
  if(/^AI가 .*?(비교|검토|평가)합니다[.…]*$/.test(raw)||/^AI가 별·소환 조합/.test(raw)||/^AI가 소환 가능성/.test(raw))return;
  if(/^\[(?:AI 판단|AI 적극확장|AI 규칙 확인)\]/.test(raw))return;
  if(/^\[상급 AI\]/.test(raw)||/^AI 판단:.*(?:종료|종료합니다)/.test(raw)||/^AI가 .*전투 페이즈를 종료/.test(raw)){raw='전투 단계를 종료하였습니다.';}
  else if(/^\[AI 안전 복구\]|^\[AI 자동 복구\]/.test(raw)){
    if(/진행이 멈춘|안전 복구|계속 멈춰|자원 사용 행동을 보류/.test(raw))raw='AI 진행이 지연되어 자동 복구를 실행했습니다.';
    else return;
  }
  else if(/^\[AI 자원 판단\]/.test(raw))raw=raw.replace(/^\[AI 자원 판단\]/,'[자원 굴림]');
  else if(/^\[AI 전술 소환\]/.test(raw))raw=raw.replace(/^\[AI 전술 소환\]\s*/,'소환: ').replace(/\s*·\s*제한된 합법 후보.*$/,'');
  else if(/^\[AI 전술 확장\]/.test(raw))raw=raw.replace(/^\[AI 전술 확장\]\s*/,'길 확장: ').replace(/\s*·\s*(?:연결성과|자원 효율|전력|배치 가능성|진출 가능성).*$/,'');
  else if(/^\[AI 전술 길 파괴\]/.test(raw))raw=raw.replace(/^\[AI 전술 길 파괴\]\s*/,'길 파괴: ').replace(/\s*·\s*다음 .*$/,'');
  else if(/^\[AI 화력 집중\]/.test(raw))return;
  else if(/^\[AI 위치 선정\]/.test(raw))raw=raw.replace(/^\[AI 위치 선정\]\s*/,'이동: ').replace(/\s*·\s*\d+\.\d+칸 이동$/,'');
  raw=coordText(raw);
  return priorLog.call(this,raw,type);
};
// A four-cell mini-net has no cooldown penalty. Destruction cooldown remains a real balancing rule.
const priorStart=window.startGame;
if(typeof priorStart==='function')window.startGame=function(){if(window.v215State)window.v215State.autoRoll=false;const c=$('v215-auto-roll');if(c)c.checked=false;const ret=priorStart.apply(this,arguments);if(window.v215State)window.v215State.autoRoll=false;const t=$('v215-auto-roll');if(t)t.checked=false;if(typeof window.v215UpdateUI==='function')window.v215UpdateUI();return ret;};
// Update current rules shown in the rulebook, leaving historical changelog entries intact.
const oldRules=window.openRulebook;
if(typeof oldRules==='function')window.openRulebook=function(){const ret=oldRules.apply(this,arguments);setTimeout(()=>{const body=$('rulebook-content');if(!body)return;let el=$('v116-current-rules');if(!el){el=document.createElement('section');el.id='v116-current-rules';body.appendChild(el);}el.innerHTML='<hr><h3 style="color:#fde68a">현재 규칙 · v1.10.16</h3><p>• Lv.1 종별 생존 한도 5마리(녹슨창 해골병 6), Lv.2 4마리입니다. 사망하면 생존 슬롯은 비지만 레벨별 공유 충전량이 있어야 다시 소환할 수 있습니다.</p><p>• Lv.1 충전 최대 5, 자신의 턴마다 +1.5. Lv.2 충전 최대 4, 자신의 턴마다 +1. Lv.3는 종별·플레이어당 경기 전체 4마리 제한입니다.</p><p>• 간이 전개도는 연결된 4칸 모양 5종이며 개척력 4개를 사용합니다. 별도 쿨타임 페널티는 없습니다. 정식 전개도는 6칸이며 개척력 5개를 사용합니다. 기존 아군 길을 전개도 면으로 재사용할 수 없습니다.</p><p>• 길 생성은 1~4칸에 개척력 1/3/5/8, 길 파괴는 1~5칸에 개척력 1/3/4/6/8이 필요합니다. 한 턴에 생성과 파괴를 함께 할 수 없습니다. 길 파괴 뒤 대기는 유지됩니다.</p><p>• AI가 자원 사용 단계에서 판단하지 못하면 보유 자원을 임의로 차감하지 않고 전투 단계로 자동 진입합니다. 수동 턴 넘기기 버튼은 없습니다.</p>';},0);return ret;};
const vb=document.querySelector('.version');if(vb)vb.textContent='ver. 1.10.18 OPERATOR';document.title=String(document.title||'브린홀트의 유희').replace(/v1\.10\.\d+/g,'v1.10.16').replace(/ver\.\s*1\.10\.\d+/gi,'ver. 1.10.17');
const ch=$('changelog-box');if(ch&&!$('v116-changelog-entry')){const e=document.createElement('div');e.id='v116-changelog-entry';e.style.cssText='padding:8px 0 12px;border-bottom:1px solid #334155';e.innerHTML='<b>ver. 1.10.17 · AI 판단 안정화·전투 기록 정리·가독성 개선</b><br>• 간이 전개도 설치에 붙던 길 파괴 대기 추가 페널티를 제거했습니다. 길 파괴 자체의 대기 규칙은 유지합니다.<br>• AI 길 확장은 전진 가능성이 높은 시작 지점을 먼저 평가하도록 수정하고, 감당 가능한 경우 2~4칸 연속 확장을 더 선호하게 했습니다. 소환 후보는 저레벨 대량 소환에 치우치지 않도록 레벨·전력 가중치를 조정했습니다.<br>• AI 내부 판단 설명과 중복 턴 시작 로그를 숨기고, 실제 행동과 필요한 자동 복구만 남깁니다. AI의 행·열 좌표는 A1~H10 형식으로 바꿉니다.<br>• 전황 기록과 본문 글씨를 키우고, 필드·로그·자원 행동 패널의 PC 배치를 정리했습니다. 모바일에서는 보드 폭에 맞춰 압축합니다.<br>• 새 대국/재대국의 자동 굴림은 항상 해제 상태로 시작합니다.';ch.insertBefore(e,ch.firstChild);}
})();
