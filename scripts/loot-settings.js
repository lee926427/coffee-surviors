// Options › Loot tab: the account's gear drop multiplier, kept by the local server
// (/api/settings) and pinned to each run when it starts (/api/run returns it as gm).
const LOCAL_GEAR_MULT_MAX=20;
// state: idle | loading | loadFailed | unsupported | saving | saved | failed
const localLoot={token:null,gearMult:1,state:'idle',error:'',failedAt:0};
const localLootUnsupported=error=>error instanceof Ot&&(error.status===501||error.code==='unsupported');
function localLootText(key){
  const t={
    tab:['Botín','Loot','掉寶','Saque','ドロップ'],
    title:['Botín de equipo','Gear drop rate','裝備掉率','Taxa de equipamento','装備ドロップ率'],
    hint:['Multiplica la probabilidad de que los monstruos suelten equipo. Se aplica desde la próxima partida.','Multiplies the chance that monsters drop gear. Applies from your next run.','放大怪物掉落裝備的機率，從下一局開始生效。','Multiplica a chance de os monstros soltarem equipamento. Vale a partir da próxima partida.','モンスターが装備を落とす確率を倍にします。次のランから有効です。'],
    note:['Como mucho 100 piezas de monstruos normales por partida. Las cartas, la calidad y el botín de los jefes por partida no cambian.','At most 100 pieces from regular monsters per run. Cards, quality and the per-run boss loot do not change.','每局一般怪最多 100 件；卡片、品質和 Boss 每局件數不變。','No máximo 100 peças de monstros comuns por partida. Cartas, qualidade e o saque dos chefes por partida não mudam.','通常モンスターからは1ランで最大100個。カード、品質、ボスの1ランあたりのドロップは変わりません。'],
    offline:['Inicia sesión para cambiarlo.','Log in to change it.','登入後才能調整。','Entre na conta para mudar.','ログインすると変更できます。'],
    loading:['Cargando…','Loading…','讀取中…','Carregando…','読み込み中…'],
    saving:['Guardando…','Saving…','儲存中…','Salvando…','保存中…'],
    saved:['Guardado.','Saved.','已儲存。','Salvo.','保存しました。'],
    failed:['No se pudo guardar.','Could not save.','儲存失敗。','Não foi possível salvar.','保存できませんでした。'],
    loadFailed:['No se pudo leer el ajuste; vuelve a abrir esta pestaña para reintentar.','Could not read the setting; reopen this tab to retry.','讀不到設定，重新打開這個分頁會再試一次。','Não foi possível ler o ajuste; reabra esta aba para tentar de novo.','設定を読み込めませんでした。このタブを開き直すと再試行します。'],
    unsupported:['El servidor local aún no tiene este ajuste: vuelve a ejecutar Start-Coffee para actualizarlo.','The local server does not have this setting yet: run Start-Coffee again to update it.','本機伺服器還沒有這個設定：請重新執行 Start-Coffee 更新後端。','O servidor local ainda não tem este ajuste: execute o Start-Coffee de novo para atualizá-lo.','ローカルサーバーにこの設定がまだありません。Start-Coffee を再実行して更新してください。'],
  }[key];
  return S(...t);
}
function localLootFormat(value){return `×${Number(value).toLocaleString(qs(),{maximumFractionDigits:1})}`}
function localLootStatus(){
  if(!zc())return localLootText('offline');
  if(localLoot.state==='loading')return localLootText('loading');
  if(localLoot.state==='saving')return localLootText('saving');
  if(localLoot.state==='saved')return localLootText('saved');
  if(localLoot.state==='failed')return `${localLootText('failed')} ${localLoot.error}`;
  if(localLoot.state==='loadFailed')return `${localLootText('loadFailed')} ${localLoot.error}`;
  if(localLoot.state==='unsupported')return localLootText('unsupported');
  return '';
}
function localLootRefresh(){ki==='loot'&&ru()}
function localLootFail(error,state){
  localLoot.state=localLootUnsupported(error)?'unsupported':state;localLoot.error=Zs(error);localLoot.failedAt=Date.now();
}
async function localLootLoad(){
  const token=zc();localLoot.token=token;localLoot.state='loading';
  try{const reply=await et('GET','settings');if(localLoot.token!==token)return;localLoot.gearMult=reply.gearMult??1;localLoot.state='idle'}
  catch(error){if(localLoot.token!==token)return;localLootFail(error,'loadFailed')}
  localLootRefresh();
}
async function localLootSave(value){
  const token=zc();localLoot.state='saving';localLootRefresh();
  try{const reply=await et('POST','settings',{gearMult:value});if(localLoot.token!==token)return;localLoot.gearMult=reply.gearMult;localLoot.state='saved'}
  catch(error){if(localLoot.token!==token)return;localLootFail(error,'failed')}
  localLootRefresh();
}
function localLootPanel(body){
  const token=zc();
  // A failed read is retried when the tab is drawn again, but not from the redraw that reports it.
  const retry=(localLoot.state==='loadFailed'||localLoot.state==='unsupported')&&Date.now()-localLoot.failedAt>5e3;
  if(token&&(localLoot.token!==token||retry))localLootLoad();
  // Without a value read from the server the slider stays locked, so it never shows a guess.
  const ready=!!token&&!['loading','saving','loadFailed','unsupported'].includes(localLoot.state),value=localLoot.gearMult;
  body.innerHTML=`<div class="opt-row opt-range${ready?'':' off'}"><span><b>${localLootText('title')}</b><small>${localLootText('hint')}</small></span>
    <input type="range" min="1" max="${LOCAL_GEAR_MULT_MAX}" step="0.5" value="${value}" data-gear-mult${ready?'':' disabled'}><output>${localLootFormat(value)}</output></div>
    <div class="opt-row"><span><small>${localLootText('note')}</small>${localLootStatus()?`<b data-gear-status>${localLootStatus()}</b>`:''}</span></div>`;
  const input=body.querySelector('[data-gear-mult]');
  input.addEventListener('input',()=>{input.nextElementSibling.textContent=localLootFormat(input.value)});
  input.addEventListener('change',()=>{const next=Number(input.value);next!==localLoot.gearMult&&localLootSave(next)});
}
