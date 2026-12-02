// Options › Loot tab: the account's gear drop multiplier, kept by the local server
// (/api/settings) and pinned to each run when it starts (/api/run returns it as gm).
const LOCAL_GEAR_MULT_MAX=20;
const localLoot={token:null,gearMult:1,state:'idle',error:''};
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
  return '';
}
function localLootRefresh(){ki==='loot'&&ru()}
async function localLootLoad(){
  const token=zc();localLoot.token=token;localLoot.state='loading';
  try{const reply=await et('GET','settings');if(localLoot.token!==token)return;localLoot.gearMult=reply.gearMult??1;localLoot.state='idle'}
  catch(error){if(localLoot.token!==token)return;localLoot.state='failed';localLoot.error=Zs(error)}
  localLootRefresh();
}
async function localLootSave(value){
  const token=zc();localLoot.state='saving';localLootRefresh();
  try{const reply=await et('POST','settings',{gearMult:value});if(localLoot.token!==token)return;localLoot.gearMult=reply.gearMult;localLoot.state='saved'}
  catch(error){if(localLoot.token!==token)return;localLoot.state='failed';localLoot.error=Zs(error)}
  localLootRefresh();
}
function localLootPanel(body){
  const token=zc();
  if(token&&localLoot.token!==token)localLootLoad();
  const ready=!!token&&localLoot.state!=='loading'&&localLoot.state!=='saving',value=localLoot.gearMult;
  body.innerHTML=`<div class="opt-row opt-range${ready?'':' off'}"><span><b>${localLootText('title')}</b><small>${localLootText('hint')}</small></span>
    <input type="range" min="1" max="${LOCAL_GEAR_MULT_MAX}" step="0.5" value="${value}" data-gear-mult${ready?'':' disabled'}><output>${localLootFormat(value)}</output></div>
    <div class="opt-row"><span><small>${localLootText('note')}</small>${localLootStatus()?`<b data-gear-status>${localLootStatus()}</b>`:''}</span></div>`;
  const input=body.querySelector('[data-gear-mult]');
  input.addEventListener('input',()=>{input.nextElementSibling.textContent=localLootFormat(input.value)});
  input.addEventListener('change',()=>{const next=Number(input.value);next!==localLoot.gearMult&&localLootSave(next)});
}
