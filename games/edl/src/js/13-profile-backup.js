// Save portability: a small, explicit profile backup supports changing HTML files and devices.
// Never transfer older versions' keys or wipe archives as an accidental side effect.
const EXPORT_FORMAT='edl-v112-player-agency-review-profile-v1';
function exportGrowthBackup(){
 try{
  refreshMetaFromStorage();if(metaStorageProblem)throw Error('성장 기록을 읽을 수 없습니다');
  const data={format:EXPORT_FORMAT,exportedAt:new Date().toISOString(),profile:metaProfile};
  const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json;charset=utf-8'});
  const href=URL.createObjectURL(blob),anchor=document.createElement('a');
  anchor.href=href;anchor.download='EDL_성장기록_백업_v111_다음돌파.json';document.body.append(anchor);anchor.click();anchor.remove();
  setTimeout(()=>URL.revokeObjectURL(href),12000);
  $('metaBackupStatus').textContent='성장 기록 백업 파일을 생성했습니다. 브라우저 다운로드 폴더를 확인하세요.';
  return true;
 }catch(e){$('metaBackupStatus').textContent='백업 실패: '+String(e.message||e);return false;}
}
async function importGrowthBackup(file){
 if(!file)return false;
 try{
  if(file.size>1024*1024)throw Error('백업 파일이 비정상적으로 큽니다');
  const parsed=JSON.parse(await file.text());
  const fromOld=['edl-v057-profile-v1','edl-v058-profile-v1','edl-v059-profile-v1','edl-v060-profile-v1','edl-v061-profile-v1','edl-v062-profile-v1','edl-v063-profile-v1','edl-v064-profile-v1','edl-v104-stage2-profile-v1','edl-v105-stage3-profile-v1','edl-v107-growth-resources-profile-v1','edl-v108-echo-batch-profile-v1','edl-v109-gear-breakpoint-profile-v1','edl-v110-role-breakpoint-profile-v1','edl-v111-next-breakpoint-guide-profile-v1'].includes(parsed?.format);
  if(parsed?.format!==EXPORT_FORMAT&&!fromOld)throw Error('지원하지 않는 성장기록 백업 형식');
  const next=fromOld?GROWTH.migrateLegacy(parsed.profile):GROWTH.migrateLegacy(parsed.profile);
  if(!next||!GROWTH.validate(next))throw Error('성장기록 백업 형식 또는 데이터 오류');
  if(!window.confirm('현재 v1.12 시험 성장기록을 선택한 백업으로 교체합니다. 현재 기록을 먼저 내보내셨나요?'))return false;
  if(!saveMetaProfile(next))throw Error('브라우저 저장소에 쓰지 못했습니다');
  metaImportedFromPrior=false;renderMetaPanel();refreshMapDescription();
  $('metaBackupStatus').textContent='백업 복원 완료 · 기존 다른 버전 저장키는 변경하지 않았습니다.';
  return true;
 }catch(e){$('metaBackupStatus').textContent='복원 실패 · 원래 기록 보존: '+String(e.message||e);return false;}
}
function showResetDialog(){
 if(!menuOpen)return;
 const overlay=$('metaResetOverlay');$('metaResetInput').value='';$('metaResetConfirm').disabled=true;
 overlay.classList.add('show');$('metaResetInput').focus();
}
function closeResetDialog(){$('metaResetOverlay').classList.remove('show');$('metaResetInput').value='';$('metaResetConfirm').disabled=true;}
function confirmResetProfile(){
 if(!menuOpen||$('metaResetInput').value!=='삭제')return false;
 if(!window.confirm('최종 확인: v2.67 시험판의 미션·장비·재화·게임 저장만 초기화합니다. 이전 버전 저장은 보호됩니다. 정말 삭제할까요?'))return false;
 try{
  // Current trial only; previous version backups must remain untouched.
  const fresh=GROWTH.blank();
  edlStorage().setItem(META_SAVEKEY,JSON.stringify(fresh)); // Prevent legacy profile re-import after reset.
  for(const m of MAPS)for(const stage of STAIR_DEFS)edlStorage().removeItem(mapSaveKey(m.id,stage.id));
  metaProfile=fresh;metaStorageProblem='';metaImportedFromPrior=false;
  menuOpen=true;endOpen=false;selected=-1;pair=-1;selectedReserve=null;game=newGame(currentMap.id,selectedDifficulty(),selectedBan());
  $('endOverlay').classList.remove('show');$('startOverlay').classList.add('show');
  $('difficultySelect').value='n';closeResetDialog();renderMetaPanel();refreshMapDescription();refreshUI();
  $('metaBackupStatus').textContent='v2.67 현재 버전의 모든 미션·수집·전투 기록 초기화 완료. 이전 버전 원본 저장은 보존했습니다.';
  return true;
 }catch(e){
  $('metaBackupStatus').textContent='초기화 중 저장소 오류 · 일부 항목이 남았을 수 있습니다. 페이지 재시작 후 확인하세요.';
  return false;
 }
}

