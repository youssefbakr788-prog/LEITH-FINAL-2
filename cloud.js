/* LEITH V4: authenticated, user-scoped cloud sync. Only public Supabase publishable key appears client-side.
 * No service_role key. Never sync local unlock code, Google access tokens or OAuth client secrets.
 * Existing app and academy state remain local until a signed-in user explicitly uploads/downloads.
 */
(() => {
  'use strict';
  const URL = 'https://lnwkjmqjmixzrtfeigqk.supabase.co';
  const PUBLIC_KEY = 'sb_publishable_h92segdUgSD7nLQZbGf_2g_6tQsx7X6';
  const APP_KEY = 'leith_heritage_v4_state';
  const ACADEMY_KEY = 'leith_biomed_academy_v4';
  const OLD_KEY = 'leith_corporation_v1';
  const MODE_PREFIX = 'leith_cloud_auto_v4_';
  const $ = (id) => document.getElementById(id);
  let sb, user = null, cloudRev = null, cloudUpdated = null;
  let cloudExists = false, loaded = false, autoload = false, timer = null, busy = false, pending = false;
  const visible = () => $('cloudDialog')?.open;
  function status(message, danger=false) {
    const p=$('cloudFeedback'); if(p){p.textContent=message; p.style.color=danger?'#ffabb5':'#bfe5fa';}
    if(danger) console.warn('LEITH CLOUD:', message);
  }
  const stamp = () => new Date().toLocaleString('ar-EG');
  const validObject = x => x && typeof x==='object' && !Array.isArray(x);
  const parsed = key => {try{return JSON.parse(localStorage.getItem(key)||'null')}catch{return null}};
  const autoKey=()=>MODE_PREFIX+(user?.id||'');
  const revKey=()=> 'leith_v9_confirmed_revision_'+(user?.id||'');
  const confirmedRev=()=>{const r=localStorage.getItem(revKey());return r===null?null:Number(r)};
  const rememberRev=()=>{if(user&&cloudRev!==null)localStorage.setItem(revKey(),String(cloudRev))};
  const ackKey=()=> 'leith_focus_ack_'+(user?.id||'');
  const canonical=x=>Array.isArray(x)?x.map(canonical):validObject(x)?Object.fromEntries(Object.keys(x).sort().map(k=>[k,canonical(x[k])])):x;
  async function fingerprint(v){const bytes=new TextEncoder().encode(JSON.stringify(canonical({appState:v.appState,academyState:v.academyState||null})));const h=await crypto.subtle.digest('SHA-256',bytes);return Array.from(new Uint8Array(h),x=>x.toString(16).padStart(2,'0')).join('')}
  const ack=()=>parsed(ackKey());
  function rememberAck(hash){rememberRev();localStorage.setItem(ackKey(),JSON.stringify({revision:cloudRev,hash}));}
  function validRemote(v){return validObject(v)&&v.schema==='leith-v4-state'&&v.version===4&&validObject(v.appState)&&v.appState.version===4&&Array.isArray(v.appState.tasks)}
  function installRemote(v){if(!validRemote(v))throw Error('تنسيق النسخة السحابية غير معروف.');const a=localStorage.getItem(APP_KEY),b=localStorage.getItem(ACADEMY_KEY);localStorage.setItem('leith_v4_before_cloud_pull_'+Date.now(),JSON.stringify({app:a,academy:b,savedAt:new Date().toISOString()}));try{localStorage.setItem(APP_KEY,JSON.stringify(v.appState));if(validObject(v.academyState))localStorage.setItem(ACADEMY_KEY,JSON.stringify(v.academyState));else localStorage.removeItem(ACADEMY_KEY);}catch(e){if(a!==null)localStorage.setItem(APP_KEY,a);else localStorage.removeItem(APP_KEY);if(b!==null)localStorage.setItem(ACADEMY_KEY,b);else localStorage.removeItem(ACADEMY_KEY);throw e;}window.dispatchEvent(new StorageEvent('storage',{key:APP_KEY,newValue:localStorage.getItem(APP_KEY)}));}
  // Reconcile only when both the acknowledged revision and local fingerprint are known.
  async function reconcile(){if(!user||!isAuto()||!navigator.onLine)return;await withBusy(async()=>{const remote=await getRemote();if(!remote||!validRemote(remote.data)){stopAuto('النسخة السحابية غير متاحة. راجع المزامنة يدويًا.');return;}const local=bundle(),localHash=await fingerprint(local),remoteHash=await fingerprint(remote.data),a=ack();
    if(localHash===remoteHash){rememberAck(localHash);badge('CLOUD / متزامن',true);return;}
    if(!a||a.revision!==confirmedRev()){stopAuto('صدّر نسخة احتياطية واعتمد النسخة مرة واحدة لتفعيل المزامنة الجديدة.');return;}
    if(Number(remote.revision)===a.revision){if(localHash!==a.hash){await writeRemote(remote,local,localHash);}return;}
    if(localHash!==a.hash){stopAuto('فيه تغييرات مختلفة على الجهازين. لم يتم حذف أي شيء. صدّر النسختين وراجعهم.');badge('CLOUD / تعارض');return;}
    // Do not replace draft inputs or a focus session while the user is working.
    if(document.visibilityState==='visible'&&(document.activeElement?.matches('input,textarea,select')||document.querySelector('#timerToggle')?.textContent.includes('إيقاف مؤقت'))){badge('CLOUD / تحديث متاح');return;}
    if(await fingerprint(bundle())!==localHash){pending=true;return;}
    installRemote(remote.data);rememberAck(await fingerprint(bundle()));badge('CLOUD / تم التنزيل',true);status('✓ تم استقبال أحدث بيانات الجهاز الآخر.');
  })}
  async function writeRemote(remote,value,hash){const {data,error}=await sb.from('leith_cloud_state_v4').update({data:value,revision:Number(remote.revision)+1,updated_at:new Date().toISOString()}).eq('user_id',user.id).eq('revision',Number(remote.revision)).select('revision,updated_at').maybeSingle();if(error)throw error;if(!data){stopAuto('تعارض نسخ؛ لم يتم استبدال البيانات.');return;}cloudRev=Number(data.revision);cloudUpdated=data.updated_at;rememberAck(hash);updateRemoteInfo();badge('CLOUD / متزامن',true);status('✓ تم حفظ التعديلات في السحابة · '+stamp());}
  function stopAuto(msg){if(user)localStorage.removeItem(autoKey());showAuth();status(msg,true)};
  function isAuto(){return !!user&&localStorage.getItem(autoKey())==='on';}
  function badge(message, active=false){const el=$('cloudBadge');if(el)el.textContent=(active?'☁ ':'◉ ')+message;}
  function showAuth(){const logged=!!user;$('cloudAuthArea').hidden=logged;$('cloudConnectedArea').hidden=!logged;
    $('cloudStatus').textContent=logged?`متصل بحساب ${user.email||'Supabase'} · آخر فحص ${stamp()}`:'غير متصل — بيانات جهازك لسه محفوظة محليًا';
    $('cloudAutoToggle').textContent=isAuto()?'إيقاف المزامنة التلقائية':'تفعيل المزامنة التلقائية';
    if(logged)badge(isAuto()?'CLOUD / تلقائي':'CLOUD / يدوي',true);else badge('LOCAL / محفوظ');
    updateRemoteInfo();
  }
  function updateRemoteInfo(){const el=$('cloudRemoteInfo');if(!el)return;
    if(!loaded){el.textContent='لم تكتمل قراءة حالة السحابة.';return;}
    el.textContent=cloudExists?`يوجد ملف سحابي · إصدار ${cloudRev} · آخر تحديث: ${cloudUpdated?new Date(cloudUpdated).toLocaleString('ar-EG'):'غير متاح'}`:'السحابة فارغة لهذا الحساب. رفع البيانات سيُنشئ أول نسخة.';
  }
  function bundle() {
    const app=parsed(APP_KEY); if(!validObject(app)||app.version!==4) throw Error('بيانات LEITH المحلية غير صالحة. صدّرها وراجعها أولًا.');
    const academy=parsed(ACADEMY_KEY);
    return {schema:'leith-v4-state',version:4,appState:app,academyState:validObject(academy)?academy:null,clientSavedAt:new Date().toISOString()};
  }
  function downloadFile(filename, content){
    const blob=new Blob([JSON.stringify(content,null,2)],{type:'application/json;charset=utf-8'});
    const href=URLcreate(blob);const link=document.createElement('a');link.href=href;link.download=filename;document.body.append(link);link.click();link.remove();setTimeout(()=>window.URL.revokeObjectURL(href),4000);
  }
  function URLcreate(blob){return window.URL.createObjectURL(blob)}
  async function getRemote(){
    if(!user||!sb)return null;
    const {data,error}=await sb.from('leith_cloud_state_v4').select('data,revision,updated_at').eq('user_id',user.id).maybeSingle();
    if(error)throw error;
    cloudExists=!!data;cloudRev=data?Number(data.revision):null;cloudUpdated=data?.updated_at||null;loaded=true;
    updateRemoteInfo();return data;
  }
  async function withBusy(fn){if(busy)return;busy=true;try{await fn()}catch(err){const msg=err?.message||String(err);status(msg.slice(0,220),true);badge('CLOUD / خطأ');}finally{busy=false;if(pending){pending=false;schedule()}}}
  async function upload(automatic=false){
    if(!user){status('سجّل دخولك الأول.');return;}
    if(automatic)return reconcile();
    await withBusy(async()=>{
      // If another device has written new state, refuse to overwrite even in automatic mode.
      const knownRevision=cloudRev;const remote=await getRemote();
      if(automatic && (!remote || confirmedRev()!==Number(remote.revision))){stopAuto('توقفت المزامنة: نسخة السحابة لم تُعتمد على هذا الجهاز أو تغيرت من جهاز آخر. صدّر نسخة محلية ثم راجع النسختين.');return;}
      if(loaded && remote && knownRevision!==null && Number(remote.revision)!==knownRevision){
        localStorage.removeItem(autoKey());showAuth();throw Error('تم تعديل البيانات من جهاز آخر. المزامنة التلقائية توقفت لتجنب فقدان التغييرات. نزّل بيانات السحابة أو راجع النسختين.');
      }
      if(!automatic&&remote&&!window.confirm('الرفع هيستبدل نسخة LEITH السحابية الحالية ببيانات الجهاز، بما فيها تقدم BIOMED ACADEMY. هل تريد الاستمرار؟'))return;
      const value=bundle(),valueHash=await fingerprint(value);
      if(remote){
        const {data,error}=await sb.from('leith_cloud_state_v4').update({data:value,revision:Number(remote.revision)+1,updated_at:new Date().toISOString()}).eq('user_id',user.id).eq('revision',Number(remote.revision)).select('revision,updated_at').maybeSingle();
        if(error)throw error;if(!data){localStorage.removeItem(autoKey());showAuth();throw Error('تعارض نسخ: تم تحديث السحابة على جهاز آخر. لم يتم استبدال بياناته.');}
        cloudRev=Number(data.revision);cloudUpdated=data.updated_at;
      }else{
        const {data,error}=await sb.from('leith_cloud_state_v4').insert({user_id:user.id,data:value,revision:1}).select('revision,updated_at').single();
        if(error)throw error;cloudRev=Number(data.revision);cloudUpdated=data.updated_at;cloudExists=true;
      }
      rememberAck(valueHash);loaded=true;updateRemoteInfo();badge('CLOUD / متزامن',true);status(`✓ تم رفع بيانات LEITH والأكاديمية بنجاح · ${stamp()}`);
    });
  }
  async function download(){
    if(!user){status('سجّل دخولك الأول.');return;}
    await withBusy(async()=>{
      const remote=await getRemote();if(!remote){status('مفيش بيانات سحابية لهذا الحساب.');return;}
      const val=remote.data;if(!validObject(val)||val.schema!=='leith-v4-state'||!validObject(val.appState)||val.appState.version!==4)throw Error('تنسيق النسخة السحابية غير معروف. مش هنتلف أي بيانات محلية.');
      if(!window.confirm('التنزيل هيستبدل بيانات LEITH على هذا الجهاز بنسخة السحابة. هنحفظ نسخة احتياطية من جهازك أولًا. موافق؟'))return;
      // Backups must succeed before overwriting. No deletion of old source keys.
      const backup={app:localStorage.getItem(APP_KEY),academy:localStorage.getItem(ACADEMY_KEY),savedAt:new Date().toISOString()};
      const key='leith_v4_before_cloud_pull_'+Date.now();localStorage.setItem(key,JSON.stringify(backup));
      localStorage.setItem(APP_KEY,JSON.stringify(val.appState));
      if(validObject(val.academyState))localStorage.setItem(ACADEMY_KEY,JSON.stringify(val.academyState));else localStorage.removeItem(ACADEMY_KEY);
      rememberAck(await fingerprint(bundle()));badge('CLOUD / تم التنزيل',true);status('✓ تم حفظ نسخة احتياطية محلية ثم تنزيل البيانات. جاري تحديث الصفحة.');
      setTimeout(()=>location.reload(),850);
    });
  }
  function schedule(){clearTimeout(timer);if(!user||!isAuto()||!loaded||!cloudExists)return;if(busy){pending=true;return;}
    timer=setTimeout(()=>{if(!navigator.onLine){status('أنت أوفلاين: التغييرات لسه على جهازك، ولسه ما اترفعتش.');return;}upload(true)},1400);
  }
  async function connect(){
    if(!window.supabase?.createClient){status('مكتبة الاتصال مش متاحة. راجع الإنترنت أو مانع الإعلانات.',true);badge('LOCAL / فقط');return;}
    sb=window.supabase.createClient(URL,PUBLIC_KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
    sb.auth.onAuthStateChange((event,session)=>{
      user=session?.user||null;
      if(event==='SIGNED_OUT'){loaded=false;cloudRev=null;cloudExists=false;}
      showAuth();
      if(user){setTimeout(async()=>{try{await getRemote();showAuth();if(isAuto()){status('المزامنة التلقائية مفعلة.');schedule();}}catch(e){status('تعذر فحص السحابة: '+e.message,true)}},100)}
    });
    try{const {data,error}=await sb.auth.getSession();if(error)throw error;user=data?.session?.user||null;showAuth();if(user){await getRemote();showAuth();}}catch(e){status('خطأ تسجيل الدخول: '+e.message,true)}
  }
  async function submitEmail(event){event.preventDefault();if(!sb){status('تعذر الاتصال بـ Supabase.');return;}
    const email=$('cloudEmail').value.trim();if(!/^\S+@\S+\.\S+$/.test(email)){status('اكتب بريد إلكتروني صحيح.');return;}
    status('جاري إرسال رابط الدخول…');const redirectTo=location.origin+location.pathname+'#leith';
    try{const {error}=await sb.auth.signInWithOtp({email,options:{emailRedirectTo:redirectTo}});if(error)throw error;status('✓ اتبعت رابط الدخول. افتح بريدك واضغط الرابط، ثم ارجع للموقع.')}catch(e){status('تعذر إرسال الرابط: '+e.message,true)}
  }
  async function loginGoogle(){if(!sb){status('مكتبة Supabase لم تتحمّل.');return;}
    status('جاري تحويلك إلى Google…');try{const {error}=await sb.auth.signInWithOAuth({provider:'google',options:{redirectTo:location.origin+location.pathname+'#leith'}});if(error)throw error;}catch(e){status('فشل الدخول عبر Google: تأكد من تفعيل Google Provider في Supabase وRedirect URLs. '+e.message,true)}
  }
  function exportAll(){try{const app=parsed(APP_KEY),academy=parsed(ACADEMY_KEY);downloadFile('LEITH-HERITAGE-V4-FULL-BACKUP-'+new Date().toISOString().slice(0,10)+'.json',{app:'LEITH V4 OFFLINE BACKUP',version:4,appState:app,academyState:academy,createdAt:new Date().toISOString()});status('✓ نسخة كاملة نزلت على جهازك — احتفظ بيها بعيدًا عن الأشخاص الآخرين.')}catch(e){status(e.message,true)}}
  async function importAll(event){
    const file=event.target.files?.[0];event.target.value='';if(!file)return;
    if(file.size>8*1024*1024){status('حجم النسخة يتجاوز 8 ميجابايت.');return;}
    try{
      const data=JSON.parse(await file.text());
      if(data.app!=='LEITH V4 OFFLINE BACKUP'||!validObject(data.appState)||data.appState.version!==4||!Array.isArray(data.appState.tasks))throw Error('ملف النسخة الشاملة غير مطابق لـ LEITH V4');
      if(!window.confirm('الاستعادة هتستبدل بيانات LEITH المحلية الحالية وبيانات الأكاديمية لو موجودة في النسخة. هنحتفظ بالنسخة المحلية الحالية قبل التعديل. متأكد؟'))return;
      const backup={app:localStorage.getItem(APP_KEY),academy:localStorage.getItem(ACADEMY_KEY),savedAt:new Date().toISOString()};
      localStorage.setItem('leith_v4_before_import_'+Date.now(),JSON.stringify(backup));
      if(user)localStorage.removeItem(autoKey());
      localStorage.setItem(APP_KEY,JSON.stringify(data.appState));
      if(validObject(data.academyState))localStorage.setItem(ACADEMY_KEY,JSON.stringify(data.academyState));
      status('✓ تم استرجاع البيانات على الجهاز. جاري إعادة تحميل الصفحة.');setTimeout(()=>location.reload(),800);
    }catch(e){status('فشلت الاستعادة: '+e.message,true)}
  }
  function exportLegacy(){const old=parsed(OLD_KEY);if(!old){status('ما لقيتش بيانات للنسخة السابقة في متصفحك الحالي. لو كنت بتستخدم جهاز تاني، نزّلها من الجهاز ده.');return;}downloadFile('LEITH-OLD-CORPORATION-BACKUP.json',{app:'LEITH CORPORATION OLD',exportedAt:new Date().toISOString(),state:old});status('✓ اتصدرت بيانات LEITH القديمة كما هي بدون تعديل.');}
  function init(){if(!$('cloudDialog'))return;
    $('cloudClose').addEventListener('click',()=>$('cloudDialog').close());
    $('cloudEmailForm').addEventListener('submit',submitEmail);
    $('cloudGoogle').addEventListener('click',loginGoogle);
    $('cloudUpload').addEventListener('click',()=>upload(false));
    $('cloudDownload').addEventListener('click',download);
    $('cloudAutoToggle').addEventListener('click',()=>{
      if(!user||!loaded){status('سجّل دخولك واتأكد من وجود اتصال بالسحابة الأول.');return;}
      if(!isAuto()&&cloudExists&&confirmedRev()!==cloudRev){status('صدّر نسخة احتياطية ثم نفّذ رفعًا أو تنزيلًا يدويًا لتأكيد النسخة أولًا.',true);return;}
      if(!cloudExists){status('ابدأ بعملية «ارفع بيانات الجهاز» الأول، وبعدها فعّل المزامنة التلقائية.');return;}
      if(isAuto()){localStorage.removeItem(autoKey());status('المزامنة التلقائية اتوقفت؛ الحفظ المحلي شغال.');}else{localStorage.setItem(autoKey(),'on');status('✓ المزامنة التلقائية اتفعّلت. لو فيه تعارض سيتم إيقافها بدل حذف بيانات جهاز آخر.');schedule();}
      showAuth();
    });
    $('cloudLogout').addEventListener('click',async()=>{if(!sb)return;const {error}=await sb.auth.signOut();if(error)status(error.message,true);else status('تم تسجيل الخروج؛ بيانات هذا الجهاز لسه موجودة.');});
    $('cloudExportAll').addEventListener('click',exportAll);
    $('cloudLegacyExport').addEventListener('click',exportLegacy);
    $('cloudImportAll').addEventListener('change',importAll);
    window.addEventListener('leith:local-changed',schedule);
    window.addEventListener('storage',e=>{if(e.key===ACADEMY_KEY)schedule();});
    window.addEventListener('online',()=>{if(isAuto())schedule()});
    window.addEventListener('focus',()=>{if(isAuto())schedule()});
    document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&isAuto())schedule()});
    setInterval(()=>{if(isAuto()&&navigator.onLine&&document.visibilityState==='visible'&&!busy)reconcile()},20000);
    showAuth();connect();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
