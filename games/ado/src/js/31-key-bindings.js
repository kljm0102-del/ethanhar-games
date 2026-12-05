const __module30=(()=>{
const defaults = [...'1234567890'].map(n=>'Digit'+n).concat([...'QWERTYF'].map(c=>'Key'+c));
const choices = [...'0123456789'].map(n=>'Digit'+n).concat([...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].map(c=>'Key'+c));
const storageKey = 'arkenia-combat-keys-v1';
let bindings = [...defaults];
try {
 const saved = JSON.parse(localStorage.getItem(storageKey));
 if(Array.isArray(saved) && saved.length===defaults.length && new Set(saved).size===saved.length && saved.every(key=>choices.includes(key))) bindings=saved;
} catch {}
function label(code){return code.replace(/^(Digit|Key)/,'');}
function bindKey(slot,code){
 if(!Number.isInteger(slot)||slot<0||slot>=bindings.length||!choices.includes(code))return;
 const occupied=bindings.indexOf(code);
 if(occupied!==-1)bindings[occupied]=bindings[slot];
 bindings[slot]=code;
 saveKeys();
}
function saveKeys(){try{localStorage.setItem(storageKey,JSON.stringify(bindings));}catch{}}
function resetKeys(){bindings=[...defaults];saveKeys();}
function keyPanel(){
 const names=bindings.map((_,i)=>i<10?'손패 '+(i+1):i<16?'주사위 '+(i-9):'일반 시전');
 return '<h2>전투 키 설정</h2><p>왼쪽부터 셉니다. 사용 중인 키를 고르면 두 키가 서로 바뀝니다. Esc로 선택을 취소합니다.</p><div class="key-grid">'+names.map((name,i)=>'<label>'+name+' <select data-binding="'+i+'">'+choices.map(k=>'<option value="'+k+'" '+(k===bindings[i]?'selected':'')+'>'+label(k)+'</option>').join('')+'</select></label>').join('')+'</div><button data-action="resetKeys">기본 키 복원</button>';
}
function shortcutButton(code){
 const i=bindings.indexOf(code);
 if(i<0)return null;
 if(i<10)return document.querySelectorAll('.hand [data-action="card"]')[i];
 if(i<16)return document.querySelectorAll('[data-action="die"]')[i-10];
 return document.querySelector('[data-action="cast"]');
}
function markKeys(){
 for(const [selector,start] of [['.hand [data-action="card"]',0],['[data-action="die"]',10],['[data-action="cast"]',16]]){
  document.querySelectorAll(selector).forEach((node,i)=>{if(bindings[start+i])node.dataset.hotkey=label(bindings[start+i]);});
 }
}

return {bindKey,resetKeys,keyPanel,shortcutButton,markKeys};
})();
