'use strict';
/* LEITH V6 — Arabic RTL / GitHub Pages, optional Supabase sync.
   Keep the historical storage key and old fields to preserve existing browser data. */
const STORAGE_KEY='leith_corporation_v1';
const BACKUP_KEY='leith_corporation_last_good_v1';
const PASS='lyf'; // A client-side screen lock only; not authentication.
const $=id=>document.getElementById(id);
const txt=(id,value)=>{const node=$(id);if(node)node.textContent=String(value??'')};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=n=>Number(n||0).toLocaleString('en-US',{maximumFractionDigits:2});
const number=n=>Number(n||0).toLocaleString('en-US',{maximumFractionDigits:1});
const uid=()=>globalThis.crypto?.randomUUID?.()||`${Date.now()}_${Math.random().toString(36).slice(2,9)}`;
const dayKey=(d=new Date())=>{const x=typeof d==='string'?new Date(`${d}T12:00:00`):new Date(d);return `${x.getFullYear()}-${String(x.getMonth()+1).padStart(2,'0')}-${String(x.getDate()).padStart(2,'0')}`};
const today=()=>dayKey();
const shiftDate=(day,step)=>{const x=new Date(`${day}T12:00:00`);x.setDate(x.getDate()+step);return dayKey(x)};
const dayName=day=>new Date(`${day}T12:00:00`).toLocaleDateString('ar-EG',{weekday:'long'});
const dailyDate=day=>new Date(`${day}T12:00:00`).toLocaleDateString('ar-EG',{weekday:'long',day:'numeric',month:'long'});
const sum=(xs,key)=>xs.reduce((a,x)=>a+(Number(x[key])||0),0);
const validDate=v=>/^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(new Date(`${v}T12:00:00`).getTime());
const noop=()=>{};
const PROFILE_LIST_KEYS=['career','projects','achievements','goals','journey','documents'];
function blankProfile(){return {name:'',title:'',birthdate:'',country:'',city:'',university:'',faculty:'',major:'',gradYear:'',about:'',career:[],projects:[],achievements:[],goals:[],journey:[],documents:[]}}
function normalizeProfile(){const def=blankProfile();if(!state.myProfileV1||typeof state.myProfileV1!=='object'||Array.isArray(state.myProfileV1))state.myProfileV1=def;else{state.myProfileV1={...def,...state.myProfileV1};for(const key of PROFILE_LIST_KEYS)if(!Array.isArray(state.myProfileV1[key]))state.myProfileV1[key]=[]}}

function defaults(){return {version:1,start:today(),workoutIndex:0,time:[],sets:{},finished:{},body:[],foods:[],water:[],sleep:{},habits:['جيم','الصلاة','النوم','أذكار الصباح','أذكار المساء','قرآن','تحويش يومي','مذاكرة','قراءة'],habitChecks:{},prayers:{},faith:{},study:[],finance:[],projects:[],tasks:[],goals:[],titan01:{habits:{},activity:{}},juzAmma:{},redaJournal:{},learningRoadmap:{}}}
let state=defaults();let readOnly=false;let originalRaw='';
try{originalRaw=localStorage.getItem(STORAGE_KEY)||'';if(originalRaw){const old=JSON.parse(originalRaw);if(!old || typeof old!=='object' || Array.isArray(old))throw Error('Invalid data');state={...state,...old};}}catch(e){readOnly=true;console.warn('LEITH storage is invalid or unavailable',e)}
for(const k of ['time','body','foods','water','habits','study','finance','tasks','goals']) if(!Array.isArray(state[k]))state[k]=defaults()[k];
// Accept older Juz Amma arrays as well as the V4 per-surah object; preserve other legacy fields.
if(Array.isArray(state.juzAmma)){const previous=state.juzAmma;state.juzAmma={};previous.forEach((v,i)=>{if(typeof v==='number'&&v>=78&&v<=114)state.juzAmma[String(v)]=true;else if(typeof v==='string'&&/^(?:7[89]|[89]\d|10\d|11[0-4])$/.test(v))state.juzAmma[v]=true;else if(typeof v==='boolean'&&v)state.juzAmma[String(78+i)]=true})}
for(const k of ['prayers','faith','sleep','habitChecks','finished','juzAmma','redaJournal','learningRoadmap']) if(!state[k]||typeof state[k]!=='object'||Array.isArray(state[k]))state[k]={};
if(!state.titan01||typeof state.titan01!=='object')state.titan01={};
for(const k of ['habits','activity'])if(!state.titan01[k]||typeof state.titan01[k]!=='object')state.titan01[k]={};
normalizeProfile();
let lastSavedSnapshot=JSON.parse(JSON.stringify(state));
function status(t,bad=false){const e=$('saveStatus');if(e){e.textContent=t;e.classList.toggle('error',bad)}}
function save(){
 if(readOnly){status('تعذر قراءة البيانات القديمة — لن نستبدلها',true);alert('البيانات المحلية القديمة غير قابلة للقراءة. لن نكتب فوقها حفاظًا عليها. صدّر نسخة من المتصفح قبل أي تغيير.');return false}
 try{const old=localStorage.getItem(STORAGE_KEY);if(old && old!==JSON.stringify(state)){try{localStorage.setItem(BACKUP_KEY,old)}catch(e){console.warn('Backup slot unavailable',e)}}localStorage.setItem(STORAGE_KEY,JSON.stringify(state));const currentSnapshot=JSON.parse(JSON.stringify(state));cloudRecordChange(lastSavedSnapshot,currentSnapshot);lastSavedSnapshot=currentSnapshot;status(cloud.uid&&cloud.ready?'✓ محفوظ محليًا — في انتظار المزامنة':'✓ البيانات محفوظة على جهازك');return true}catch(e){status('تعذر الحفظ — مساحة أو صلاحية المتصفح',true);alert('لم يتم حفظ التعديل. تأكد من مساحة المتصفح وإعدادات التخزين، وصدّر نسخة احتياطية.');return false}
}
function exportJson(){try{const blob=new Blob([JSON.stringify(state,null,2)],{type:'application/json;charset=utf-8'});const a=document.createElement('a');const url=URL.createObjectURL(blob);a.href=url;a.download=`LEITH-backup-${today()}.json`;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000)}catch{alert('تعذر تجهيز الملف الاحتياطي.')}}
$('exportBtn').onclick=exportJson;$('reportExport').onclick=exportJson;
$('importFile').addEventListener('change',async e=>{
 const file=e.target.files?.[0];if(!file)return;
 try{const input=JSON.parse(await file.text());if(!input||typeof input!=='object'||!Array.isArray(input.finance)||!Array.isArray(input.time)||!Array.isArray(input.habits)||input.version!==1)throw Error('Wrong format');if(!confirm('استيراد النسخة هيستبدل بيانات LEITH الحالية على المتصفح ده. اتأكد إنك صدّرت نسخة من بياناتك الأول. تكمل؟'))return;localStorage.setItem(BACKUP_KEY,localStorage.getItem(STORAGE_KEY)||'');cloudRecordChange(lastSavedSnapshot,input);localStorage.setItem(STORAGE_KEY,JSON.stringify(input));location.reload()}catch{alert('ملف غير صالح أو مش نسخة LEITH متوافقة. ما اتغيرتش البيانات.')}finally{e.target.value=''}
});
/* Routing: eight visible destinations. Legacy links redirect safely. */
const routes=['leith','rizq','idris','reda','noor','atlas','reports','profile'];
const aliases={ceo:'leith','leith-ai':'leith',briefing:'leith',tasks:'leith',goals:'leith',time:'leith',health:'atlas',faith:'noor',mind:'idris',finance:'rizq',habits:'reda',vision:'leith',library:'leith',memory:'leith','my-profile':'profile',identity:'profile'};
function route(){let name=decodeURIComponent(location.hash.replace(/^#/,''))||'leith';name=aliases[name]||name;if(!routes.includes(name))name='leith';document.querySelectorAll('.view').forEach(e=>e.classList.toggle('active',e.id===name));document.querySelectorAll('[data-nav]').forEach(e=>{const active=e.dataset.nav===name;e.classList.toggle('active',active);if(active)e.setAttribute('aria-current','page');else e.removeAttribute('aria-current')});txt('topTitle',name.toUpperCase());closeNav();window.scrollTo({top:0,behavior:'instant'});}
const nav=$('sidebar'),veil=$('navOverlay');
function openNav(){nav.classList.add('open');veil.hidden=false;$('menuBtn').setAttribute('aria-expanded','true');document.body.style.overflow='hidden'}
function closeNav(){nav.classList.remove('open');veil.hidden=true;$('menuBtn').setAttribute('aria-expanded','false');document.body.style.overflow=''}
$('menuBtn').onclick=openNav;$('closeNav').onclick=closeNav;veil.onclick=closeNav;
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeNav()});
addEventListener('hashchange',()=>{route();renderAll()});
/* Passcode screen is a UI convenience, not security. */
function unlock(){ $('access').hidden=true;try{sessionStorage.setItem('leith_unlocked_v4','yes')}catch{}}
try{if(sessionStorage.getItem('leith_unlocked_v4')==='yes')unlock()}catch{}
$('accessForm').onsubmit=e=>{e.preventDefault();if($('accessPass').value===PASS){$('accessError').textContent='';unlock()}else{$('accessError').textContent='رمز غير صحيح. حاول تاني.';$('accessPass').value=''}};
/* 1,440 MINUTES + TASKS in LEITH home */
const deptLabel={health:'ATLAS',faith:'NOOR',mind:'IDRIS',finance:'RIZQ',recovery:'REDA',other:'عام',vision:'أهداف'};
function renderTime(){const rows=state.time.filter(x=>x.date===today()),used=sum(rows,'minutes');txt('timeRecorded',number(used));txt('timeNotLogged',number(Math.max(0,1440-used)));$('homeTimeBar').style.width=Math.min(100,used/1440*100)+'%';$('timeLog').innerHTML=rows.slice(-3).reverse().map(x=>`<div class="log-row"><span>${esc(deptLabel[x.dept]||x.dept||'أخرى')} · ${number(x.minutes)} دقيقة</span><button type="button" data-time-delete="${esc(x.id)}" aria-label="حذف تسجيل وقت">×</button></div>`).join('')}
$('timeForm').onsubmit=e=>{e.preventDefault();const minutes=Number($('timeMinutes').value);const used=sum(state.time.filter(x=>x.date===today()),'minutes');if(!Number.isFinite(minutes)||minutes<=0||minutes>1440||minutes+used>1440){alert('المجموع المسجل في نفس اليوم مينفعش يتعدّى 1,440 دقيقة.');return}state.time.push({id:uid(),date:today(),dept:$('timeCategory').value,minutes,note:''});if(save()){e.target.reset();renderAll()}};
$('timeLog').onclick=e=>{const btn=e.target.closest('[data-time-delete]');if(!btn)return;state.time=state.time.filter(x=>String(x.id)!==btn.dataset.timeDelete);if(save())renderAll()};
function renderTasks(){const tasks=state.tasks,done=tasks.filter(x=>x.done).length,open=tasks.filter(x=>!x.done),due=open.filter(x=>!x.date||x.date<=today());txt('taskCount',`${done} / ${tasks.length}`);txt('briefOpenTasks',open.length);$('taskSummary').innerHTML=`<span><b>${open.length}</b> مهام مفتوحة</span><span><b>${due.length}</b> بدون موعد لاحق</span><span><b>${done}</b> منجزة إجمالًا</span>`;$('taskList').innerHTML=tasks.length?tasks.slice().sort((a,b)=>Number(!!a.done)-Number(!!b.done)).map(x=>`<div class="task-row"><label><input type="checkbox" data-task-check="${esc(x.id)}" ${x.done?'checked':''}><span class="${x.done?'done-text':''}">${esc(x.title||'مهمة')}</span></label><small class="dept-note">${esc(deptLabel[x.dept]||x.dept||'عام')}</small><button class="delete" type="button" aria-label="حذف" data-task-del="${esc(x.id)}">×</button></div>`).join(''):'<p class="empty">مفيش مهام مسجلة. ابدأ بأول مهمة في يومك.</p>'}
$('taskForm').onsubmit=e=>{e.preventDefault();const title=$('taskTitle').value.trim();if(!title)return;state.tasks.push({id:uid(),title,date:today(),dept:$('taskDept').value,done:false,priority:'normal'});if(save()){e.target.reset();renderAll()}};
$('taskList').onchange=e=>{const x=e.target.closest('[data-task-check]');if(!x)return;const task=state.tasks.find(t=>String(t.id)===x.dataset.taskCheck);if(!task)return;task.done=x.checked;save();renderAll()};
$('taskList').onclick=e=>{const x=e.target.closest('[data-task-del]');if(!x)return;if(!confirm('حذف المهمة؟'))return;state.tasks=state.tasks.filter(t=>String(t.id)!==x.dataset.taskDel);if(save())renderAll()};
/* RIZQ */
function financeTotals(){const income=sum(state.finance.filter(x=>x.type==='income'),'amount'),expense=sum(state.finance.filter(x=>x.type==='expense'),'amount'),saving=sum(state.finance.filter(x=>x.type==='saving'),'amount');return {income,expense,saving,balance:income-expense-saving}}
function renderRizq(){const f=financeTotals();txt('rizqIncome',money(f.income));txt('rizqExpense',money(f.expense));txt('rizqSavings',money(f.saving));txt('rizqBalance',money(f.balance));txt('homeRizq',state.finance.length?`صافي العمليات: ${money(f.balance)} ج.م`:'سجّل أول عملية مالية');$('financeList').innerHTML=state.finance.length?state.finance.slice(-25).reverse().map(x=>`<div class="record-line"><span><b>${x.type==='income'?'دخل':x.type==='expense'?'مصروف':'ادخار'} · ${money(x.amount)} ج.م</b><small>${esc(x.note||'')} · ${esc(x.date||'')}</small></span><button type="button" aria-label="حذف العملية" data-fin-del="${esc(x.id)}">×</button></div>`).join(''):'<p class="empty">مفيش عمليات مالية مسجلة لسه.</p>'}
$('financeForm').onsubmit=e=>{e.preventDefault();const amount=Number($('financeAmount').value),note=$('financeNote').value.trim();if(!Number.isFinite(amount)||amount<=0||!note)return;state.finance.push({id:uid(),date:today(),type:$('financeType').value,amount,note});if(save()){e.target.reset();renderAll()}};
$('financeList').onclick=e=>{const btn=e.target.closest('[data-fin-del]');if(!btn)return;if(!confirm('حذف العملية المالية؟'))return;state.finance=state.finance.filter(x=>String(x.id)!==btn.dataset.finDel);if(save())renderAll()};
/* IDRIS */
const roadmap=[['xray','أجهزة الأشعة','X-ray · CT · MRI · Ultrasound'],['icu','أجهزة الرعاية','Patient Monitor · Ventilator · Infusion Pump · Defibrillator'],['electric','الكهرباء والإلكترونيات','Voltage · Current · Circuits · Power Supplies'],['maintenance','صيانة الأجهزة الطبية','Preventive Maintenance · Troubleshooting · Service Manuals']];
function renderIdris(){const mins=sum(state.study.filter(x=>x.date===today()),'minutes');txt('idrisToday',number(mins));txt('idrisSessions',state.study.length);txt('briefStudy',`${number(mins)} د`);txt('homeIdris',mins?`${number(mins)} دقيقة مذاكرة النهارده`:'المذاكرة تبدأ بخطوة');$('roadmapList').innerHTML=roadmap.map(([id,label,eng])=>`<div class="roadmap-row"><label><input type="checkbox" data-roadmap="${id}" ${state.learningRoadmap[id]?'checked':''}><span><b>${label}</b><small dir="ltr">${eng}</small></span></label></div>`).join('');$('studyLog').innerHTML=state.study.length?state.study.slice(-8).reverse().map(x=>`<div class="record-line"><span>${esc(x.track||'مذاكرة')} — ${number(x.minutes)} دقيقة<small>${esc(x.note||'')} · ${esc(x.date||'')}</small></span><button type="button" data-study-del="${esc(x.id)}" aria-label="حذف الجلسة">×</button></div>`).join(''):'<p class="empty">لسه مفيش جلسات مذاكرة مسجلة.</p>'}
$('roadmapList').onchange=e=>{const box=e.target.closest('[data-roadmap]');if(!box)return;state.learningRoadmap[box.dataset.roadmap]=box.checked;save();renderAll()};
$('studyForm').onsubmit=e=>{e.preventDefault();const minutes=Number($('studyMinutes').value);if(!Number.isFinite(minutes)||minutes<1||minutes>1440)return;state.study.push({id:uid(),date:today(),track:$('studyTrack').value,minutes,note:$('studyNotes').value.trim()});if(save()){e.target.reset();renderAll()}};
$('studyLog').onclick=e=>{const b=e.target.closest('[data-study-del]');if(!b)return;if(!confirm('حذف جلسة المذاكرة؟'))return;state.study=state.study.filter(s=>String(s.id)!==b.dataset.studyDel);if(save())renderAll()};
/* REDA */
function renderReda(){const day=today();const completed=state.habits.filter(h=>!!state.habitChecks[day]?.[h]).length;txt('redaHabitCount',`${completed} / ${state.habits.length}`);txt('homeReda',state.redaJournal[day]?.mood?'تم تسجيل مزاج اليوم':'مساحتك اليومية');$('habitList').innerHTML=state.habits.map((h,i)=>`<div class="habit-row"><label><input type="checkbox" data-habit="${i}" ${state.habitChecks[day]?.[h]?'checked':''}><span>${esc(h)}</span></label><button class="delete" type="button" data-habit-del="${i}" aria-label="حذف العادة">×</button></div>`).join('')||'<p class="empty">أضف عادة بتحب تتابعها.</p>';const rec=state.redaJournal[day]||{};$('redaMood').value=rec.mood||'';$('redaGratitude').value=rec.gratitude||'';$('redaNote').value=rec.note||'';txt('redaSaved',rec.updated?'آخر حفظ لمراجعة اليوم: '+rec.updated:'مفيش مراجعة محفوظة لليوم لسه.')}
$('habitList').onchange=e=>{const b=e.target.closest('[data-habit]');if(!b)return;const h=state.habits[Number(b.dataset.habit)];if(!h)return;state.habitChecks[today()]||={};state.habitChecks[today()][h]=b.checked;save();renderAll()};
$('habitList').onclick=e=>{const b=e.target.closest('[data-habit-del]');if(!b)return;if(!confirm('حذف العادة من قائمة المتابعة؟'))return;state.habits.splice(Number(b.dataset.habit),1);save();renderAll()};
$('habitForm').onsubmit=e=>{e.preventDefault();const h=$('habitName').value.trim();if(!h||state.habits.includes(h))return;state.habits.push(h);if(save()){e.target.reset();renderAll()}};
$('redaForm').onsubmit=e=>{e.preventDefault();state.redaJournal[today()]={mood:$('redaMood').value,gratitude:$('redaGratitude').value.trim(),note:$('redaNote').value.trim(),updated:new Date().toLocaleTimeString('ar-EG',{hour:'numeric',minute:'2-digit'})};if(save())renderAll()};
/* NOOR — Daily prayers, adhkar and Juz Amma (78..114). */
const prayers=['الفجر','الظهر','العصر','المغرب','العشاء'];
const worship=['قرآن','أذكار الصباح','أذكار المساء'];
const surahs=['النبأ','النازعات','عبس','التكوير','الانفطار','المطففين','الانشقاق','البروج','الطارق','الأعلى','الغاشية','الفجر','البلد','الشمس','الليل','الضحى','الشرح','التين','العلق','القدر','البينة','الزلزلة','العاديات','القارعة','التكاثر','العصر','الهمزة','الفيل','قريش','الماعون','الكوثر','الكافرون','النصر','المسد','الإخلاص','الفلق','الناس'];
let noorDate=today();
function renderNoor(){const day=noorDate;$('noorDate').value=day;const prayerData=state.prayers[day]||{},faithData=state.faith[day]||{},count=prayers.filter(x=>prayerData[x]===true).length;txt('prayerCount',`${count} / 5`);$('prayerList').innerHTML=prayers.map(x=>`<div class="prayer-row"><label><input type="checkbox" data-prayer="${x}" ${prayerData[x]?'checked':''}><span>صلاة ${x}</span></label></div>`).join('');$('faithList').innerHTML=worship.map(x=>`<div class="prayer-row"><label><input type="checkbox" data-faith="${x}" ${faithData[x]?'checked':''}><span>${x}</span></label></div>`).join('');const n=surahs.filter((_,i)=>state.juzAmma[String(78+i)]).length;txt('juzCount',`${n} / 37`);$('juzBar').style.width=(n/37*100)+'%';$('juzList').innerHTML=surahs.map((s,i)=>{const id=String(i+78);return `<div class="surah-row"><label><input type="checkbox" data-surah="${id}" ${state.juzAmma[id]?'checked':''}><strong>سورة ${s}</strong></label><span class="surah-number">${id}</span></div>`}).join('');txt('briefPrayers',`${prayers.filter(x=>!!state.prayers[today()]?.[x]).length}/5`);txt('homeNoor',`${n} من 37 سورة محفوظة حسب تسجيلاتك`)}
$('noorDate').onchange=e=>{if(validDate(e.target.value)){noorDate=e.target.value;renderNoor()}};
$('noorPrev').onclick=()=>{noorDate=shiftDate(noorDate,-1);renderNoor()};
$('noorNext').onclick=()=>{noorDate=shiftDate(noorDate,1);renderNoor()};
$('noorToday').onclick=()=>{noorDate=today();renderNoor()};
$('prayerList').onchange=e=>{const b=e.target.closest('[data-prayer]');if(!b)return;state.prayers[noorDate]||={};state.prayers[noorDate][b.dataset.prayer]=b.checked;if(save())renderAll()};
$('faithList').onchange=e=>{const b=e.target.closest('[data-faith]');if(!b)return;state.faith[noorDate]||={};state.faith[noorDate][b.dataset.faith]=b.checked;if(save())renderAll()};
$('juzList').onchange=e=>{const b=e.target.closest('[data-surah]');if(!b)return;state.juzAmma[b.dataset.surah]=b.checked;if(save())renderAll()};
/* ATLAS — user-specified TITAN-01 plan: 2026-12-01 .. 2027-01-01. */
const PLAN_START='2026-12-01',PLAN_END='2027-01-01';
const clampAtlas=d=>d<PLAN_START?PLAN_START:d>PLAN_END?PLAN_END:d;
let atlasDate=clampAtlas(today());
const atlasWeekPlan={6:{name:'مقاومة A',kind:'A'},0:{name:'مشي سريع',kind:'walk'},1:{name:'مقاومة B',kind:'B'},2:{name:'مشي سريع',kind:'walk'},3:{name:'مقاومة A',kind:'A'},4:{name:'مشي وتحمل',kind:'walk'},5:{name:'راحة واستشفاء',kind:'rest'}};
const atlasExercises={A:[['Leg Press','3 × 12'],['Chest Press','3 × 12'],['Lat Pulldown','3 × 12'],['Glute Bridge','3 × 15'],['Dead Bug','3 × 8 لكل جانب']],B:[['Incline Push-ups','3 × 10'],['Seated Row','3 × 12'],['Leg Curl','3 × 12'],['Step-ups','3 × 8 لكل رجل'],['Calf Raises','3 × 15'],['Plank','3 × 20 ثانية']]};
const atlasHabits=['الالتزام بالوجبات','بدون سكر مضاف وحلويات','بدون مقليات ومعجنات','شرب مياه كافية','التمرين أو الراحة المقررة','النوم 8 ساعات','تناول الخضار والفاكهة'];
const proteins={6:'فراخ',0:'سمك',1:'فول وبيض',2:'لحمة أو كفتة',3:'فراخ',4:'كبدة',5:'عدس وبيض أو سمك'};
const routine=[['07:00','الاستيقاظ وشرب المياه'],['07:30','مشي خفيف 10 دقائق'],['08:00','الفطار'],['12:00','ثمرة فاكهة'],['15:30','التمرين في أيام التدريب'],['17:00','الغداء'],['20:00','العشاء'],['22:00','الاستعداد للنوم'],['23:00','النوم حتى 07:00']];
const atlasDayIndex=d=>Math.floor((new Date(`${d}T12:00:00`)-new Date(`${PLAN_START}T12:00:00`))/86400000);
const atlasWalkGoal=d=>[20,25,35,45][Math.min(3,Math.max(0,Math.floor(atlasDayIndex(d)/7)))];
function renderAtlas(){const d=atlasDate,weekDay=new Date(`${d}T12:00:00`).getDay(),plan=atlasWeekPlan[weekDay],habits=state.titan01.habits[d]||{},act=state.titan01.activity[d]||{};$('atlasDate').value=d;txt('atlasDay',dailyDate(d));txt('atlasTrainingTitle',plan.name);txt('atlasWalkTarget',plan.kind==='walk'?`${atlasWalkGoal(d)} دقيقة مشي`:plan.kind==='rest'?'REST DAY':'FULL BODY');txt('atlasTrainingHelp',plan.kind==='walk'?`هدف المشي التدريجي للأسبوع: ${atlasWalkGoal(d)} دقيقة حسب قدرتك، وممكن تقسمها مرتين.`:plan.kind==='rest'?'يوم راحة. اهتم بالنوم والتغذية، والمشي الخفيف اختياري.':'مقاومة بأوزان متوسطة، وبدون الوصول للفشل العضلي.');$('atlasExercises').innerHTML=plan.kind==='A'||plan.kind==='B'?atlasExercises[plan.kind].map(([name,sets])=>`<div class="roadmap-row"><span><b dir="ltr">${name}</b></span><span class="badge">${sets}</span></div>`).join(''):'<p class="empty">مفيش تمرين حديد مقرر النهارده.</p>';$('atlasWalkMinutes').value=act.walk??'';$('atlasWorkoutDone').checked=!!act.complete;const done=atlasHabits.filter((_,i)=>habits[i]===true).length;txt('atlasHabitCount',`${done} / ${atlasHabits.length}`);$('atlasHabitBar').style.width=(done/atlasHabits.length*100)+'%';$('atlasHabitList').innerHTML=atlasHabits.map((x,i)=>`<div class="habit-row"><label><input type="checkbox" data-atlas-habit="${i}" ${habits[i]?'checked':''}><span>${esc(x)}</span></label></div>`).join('');const water=sum(state.water.filter(x=>x.date===d),'amount');txt('atlasWater',(water/1000).toFixed(2)+' L');$('atlasWaterBar').style.width=Math.min(100,water/2500*100)+'%';const sleep=state.sleep[d];txt('atlasSleep',sleep==null?'—':`${sleep} h`);$('atlasSleepHours').value=sleep??'';const weights=state.body.filter(x=>x.date<=d).sort((a,b)=>String(b.date).localeCompare(String(a.date)));txt('atlasWeight',weights.length?number(weights[0].bodyWeight):'—');$('atlasWeightList').innerHTML=state.body.filter(x=>x.date===d).slice().reverse().map(x=>`<div class="record-line"><span>${number(x.bodyWeight)} كجم${x.waist!=null?' · محيط البطن '+number(x.waist)+' سم':''}</span><button type="button" data-weight-del="${esc(x.id)}" aria-label="حذف القياس">×</button></div>`).join('')||'<p class="empty">لسه مفيش قياس وزن مسجل للتاريخ ده.</p>';const food=state.foods.filter(x=>x.date===d),cal=sum(food,'calories'),pro=sum(food,'protein');txt('atlasFoodTotal',food.length?`${number(cal)} kcal · ${number(pro)}g بروتين`:'غير مسجل');$('atlasFoodList').innerHTML=food.slice().reverse().map(x=>`<div class="record-line"><span>${esc(x.name)} — ${number(x.calories)} kcal<small>${number(x.protein)} جم بروتين</small></span><button type="button" data-food-del="${esc(x.id)}" aria-label="حذف الوجبة">×</button></div>`).join('')||'<p class="empty">لسه مفيش وجبات مسجلة للتاريخ ده.</p>';txt('atlasProtein',`بروتين الغداء المقترح ليوم ${dayName(d)}: ${proteins[weekDay]}`);$('atlasRoutine').innerHTML=routine.map(([time,name])=>`<div><time>${time}</time><span>${name}</span></div>`).join('');$('atlasWeek').innerHTML=[6,0,1,2,3,4,5].map(w=>`<div class="${weekDay===w?'today-row':''}"><b>${['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'][w]}</b><span>${atlasWeekPlan[w].name}</span></div>`).join('');txt('homeAtlas',weights.length?`آخر وزن مسجل: ${number(weights[0].bodyWeight)} كجم`:'الخطة: 1 ديسمبر — 1 يناير')}
$('atlasDate').onchange=e=>{if(validDate(e.target.value)){atlasDate=clampAtlas(e.target.value);renderAtlas()}};
$('atlasPrev').onclick=()=>{atlasDate=clampAtlas(shiftDate(atlasDate,-1));renderAtlas()};
$('atlasNext').onclick=()=>{atlasDate=clampAtlas(shiftDate(atlasDate,1));renderAtlas()};
$('atlasToday').onclick=()=>{atlasDate=clampAtlas(today());renderAtlas()};
$('atlasHabitList').onchange=e=>{const b=e.target.closest('[data-atlas-habit]');if(!b)return;state.titan01.habits[atlasDate]||={};state.titan01.habits[atlasDate][b.dataset.atlasHabit]=b.checked;if(save())renderAll()};
$('atlasWorkoutForm').onsubmit=e=>{e.preventDefault();const walk=$('atlasWalkMinutes').value;const amount=walk===''?null:Number(walk);if(amount!==null&&(!Number.isFinite(amount)||amount<0||amount>300)){alert('اكتب مدة مشي صحيحة من 0 إلى 300 دقيقة');return}state.titan01.activity[atlasDate]={...state.titan01.activity[atlasDate],walk:amount,complete:$('atlasWorkoutDone').checked};state.finished[atlasDate]=$('atlasWorkoutDone').checked;if(save())renderAll()};
$('waterPlus').onclick=()=>{state.water.push({id:uid(),date:atlasDate,amount:250});if(save())renderAll()};
$('waterUndo').onclick=()=>{let i=-1;for(let j=state.water.length-1;j>=0;j--)if(state.water[j].date===atlasDate&&Number(state.water[j].amount)===250){i=j;break}if(i<0){alert('مفيش إضافة 250 مل للتراجع عنها في اليوم ده');return}state.water.splice(i,1);if(save())renderAll()};
$('atlasSleepForm').onsubmit=e=>{e.preventDefault();const hours=Number($('atlasSleepHours').value);if(!Number.isFinite(hours)||hours<0||hours>24)return;state.sleep[atlasDate]=hours;if(save())renderAll()};
$('atlasWeightForm').onsubmit=e=>{e.preventDefault();const bodyWeight=Number($('atlasWeightInput').value),waistText=$('atlasWaistInput').value;if(!Number.isFinite(bodyWeight)||bodyWeight<25||bodyWeight>300)return;const r={id:uid(),date:atlasDate,bodyWeight};if(waistText!==''){const waist=Number(waistText);if(!Number.isFinite(waist)||waist<30||waist>250)return;r.waist=waist}state.body.push(r);if(save()){e.target.reset();renderAll()}};
$('atlasWeightList').onclick=e=>{const b=e.target.closest('[data-weight-del]');if(!b)return;if(!confirm('حذف قياس الوزن؟'))return;state.body=state.body.filter(x=>String(x.id)!==b.dataset.weightDel);if(save())renderAll()};
$('atlasFoodForm').onsubmit=e=>{e.preventDefault();const name=$('atlasFoodName').value.trim(),calories=Number($('atlasFoodCalories').value),protein=Number($('atlasFoodProtein').value);if(!name||!Number.isFinite(calories)||calories<0||!Number.isFinite(protein)||protein<0)return;state.foods.push({id:uid(),date:atlasDate,name,calories,protein});if(save()){e.target.reset();renderAll()}};
$('atlasFoodList').onclick=e=>{const b=e.target.closest('[data-food-del]');if(!b)return;state.foods=state.foods.filter(x=>String(x.id)!==b.dataset.foodDel);if(save())renderAll()};
/* REPORTS: transparently distinguish records vs real-world activity. */
function renderReports(){const day=today(),open=state.tasks.filter(x=>!x.done).length,completed=state.tasks.filter(x=>x.done).length,minutes=sum(state.time.filter(x=>x.date===day),'minutes'),prayerCount=prayers.filter(x=>state.prayers[day]?.[x]===true).length,study=sum(state.study.filter(x=>x.date===day),'minutes'),finance=financeTotals(),habitCount=state.habits.filter(h=>!!state.habitChecks[day]?.[h]).length,water=sum(state.water.filter(x=>x.date===day),'amount');const stats=[['وقت مسجل اليوم',`${number(minutes)} د`,'من 1,440 دقيقة'],['مهام مكتملة',`${completed} / ${state.tasks.length}`,'إجمالي المهام'],['الصلاة المسجلة اليوم',`${prayerCount} / 5`,'غير المسجل مش معناه لم تُصلّ'],['المذاكرة المسجلة اليوم',`${number(study)} د`,'جلسات مسجلة']];$('reportStats').innerHTML=stats.map(([title,val,desc])=>`<article class="stat"><small>${esc(title)}</small><strong>${esc(val)}</strong><em>${esc(desc)}</em></article>`).join('');const sections=[['RIZQ',`${money(finance.balance)} ج.م — صافي العمليات`],['IDRIS',`${number(study)} دقيقة مذاكرة اليوم`],['REDA',`${habitCount} / ${state.habits.length} عادة مسجلة`],['NOOR',`${prayerCount} / 5 صلاة مسجلة`],['ATLAS',`${number(water)} مل مياه مسجلة اليوم`]];$('reportDepartments').innerHTML=sections.map(([name,val])=>`<div><b>${name}</b><small>${val}</small></div>`).join('');$('reportBars').innerHTML=Array.from({length:7},(_,i)=>{const d=shiftDate(day,i-6),val=sum(state.time.filter(x=>x.date===d),'minutes');return `<div class="report-bar"><small>${d.slice(5)}</small><div class="line"><i style="width:${Math.min(100,Math.max(0,val/1440*100))}%"></i></div><small>${number(val)} د</small></div>`}).join('');const model=`التاريخ: ${dailyDate(day)}.\nالمهام: ${open} مفتوحة و${completed} مكتملة من إجمالي سجلك.\nالوقت: ${number(minutes)} دقيقة مسجلة، والباقي ${number(Math.max(0,1440-minutes))} دقيقة غير مسجلة.\nNOOR: ${prayerCount} من 5 صلوات محددة في السجل.\nIDRIS: ${number(study)} دقيقة مذاكرة مسجلة.\nATLAS: ${(water/1000).toFixed(2)} لتر مياه مسجلة.\n\nده تقرير من السجل المحلي فقط، وعدم التسجيل مش معناه إنك ما عملتش النشاط.`;txt('reportNarrative',model);txt('homeReportText',`${open} مهام مفتوحة · ${number(minutes)} دقيقة مسجلة · ${prayerCount}/5 صلوات مسجلة.`)}
function renderGreeting(){const hour=new Date().getHours();const greet=hour<12?'صباح الخير':hour<18?'مساء الخير':'أهلًا بيك';txt('greeting',`${greet}، ${state.myProfileV1?.name?.trim()?.split(/\s+/)[0]||'يوسف'}`);const goals=Array.isArray(state.goals)?state.goals.length:0;const tasks=state.tasks.filter(x=>!x.done).length;txt('briefText',`قدامك ${tasks} مهمة مفتوحة${goals?'، و'+goals+' هدف مسجل':''}. سجّل يومك في الإدارات وشوف تقدمك من غير أرقام متخيلة.`)}
function renderAll(){renderGreeting();renderTime();renderTasks();renderRizq();renderIdris();renderReda();renderNoor();renderAtlas();renderReports();renderProfile()}

/* ───────── V6 PRIVATE PROFILE ─────────
 * No images or binaries. All profile data lives in the same v1 state document,
 * so the existing JSON backups and optional Supabase JSON sync include it.
 * Escape every user-entered value in HTML and only accept http(s) document URLs.
 */
const PROFILE_EMPTY='لسه مفيش تسجيلات. تقدر تضيف أول عنصر تحت.';
function profileGoodUrl(raw){try{const u=new URL(String(raw||''));return ['https:','http:'].includes(u.protocol)?u.href:''}catch{return ''}}
function profileAge(birthday){if(!validDate(birthday))return null;const dt=new Date(`${birthday}T12:00:00`),n=new Date();let years=n.getFullYear()-dt.getFullYear();if(n.getMonth()<dt.getMonth()||(n.getMonth()===dt.getMonth()&&n.getDate()<dt.getDate()))years--;return years>=0&&years<=120?years:null}
function renderProfile(){
 const p=state.myProfileV1||blankProfile();
 txt('profileSummaryName',p.name?.trim()||'اسمك لسه مش متسجل');
 txt('profileSummaryTitle',p.title||'أضف المسمى المهني أو الدراسي');
 txt('profileSummaryAbout',p.about||'اكتب نبذة مختصرة عن نفسك وطموحك.');
 txt('profileSummaryLocation',[p.city,p.country].filter(Boolean).join('، ')||'البلد والمدينة: غير مسجل');
 const age=profileAge(p.birthdate);txt('profileSummaryAge',age!==null?`${age} سنة · ${p.birthdate}`:(p.birthdate||'تاريخ الميلاد: غير مسجل'));
 txt('profileEduSummary',[p.university,p.major,p.gradYear].filter(Boolean).join(' • ')||'الدراسة: غير مسجلة');
 const fin=financeTotals();txt('profileRizq',money(fin.balance)+' ج.م');
 txt('profileIdris',number(sum(state.study,'minutes'))+' د');
 const weights=state.body.filter(x=>Number.isFinite(Number(x.bodyWeight))&&Number(x.bodyWeight)>0).sort((a,b)=>String(b.date||'').localeCompare(String(a.date||'')));
 txt('profileAtlas',weights.length?number(weights[0].bodyWeight)+' كجم':'غير مسجل');
 for(const key of PROFILE_LIST_KEYS){
  const items=Array.isArray(p[key])?p[key]:[],holder=$('profileList'+key[0].toUpperCase()+key.slice(1));
  txt('profileCount'+key[0].toUpperCase()+key.slice(1),items.length);
  if(!holder)continue;
  holder.innerHTML=items.length?items.slice().sort((a,b)=>key==='journey'?String(b.date||'').localeCompare(String(a.date||'')):0).map(item=>{
    const meta=key==='career'?[item.org,item.period]:key==='projects'||key==='goals'?[item.status,item.date]:key==='documents'?[item.kind]:[item.date];
    const link=key==='documents'?profileGoodUrl(item.url):'';
    return `<div class="profile-entry"><div class="profile-entry-body"><b>${esc(item.title)}</b>${meta.filter(Boolean).length?`<div class="profile-entry-meta">${meta.filter(Boolean).map(esc).join(' • ')}</div>`:''}${item.details?`<p>${esc(item.details)}</p>`:''}${link?`<a class="profile-doc-link" href="${esc(link)}" target="_blank" rel="noopener noreferrer">فتح الرابط ↗</a>`:''}</div><div class="profile-entry-buttons"><button type="button" data-profile-edit="${key}" data-entry-id="${esc(item.id)}" aria-label="تعديل ${esc(item.title)}">تعديل</button><button type="button" class="danger" data-profile-delete="${key}" data-entry-id="${esc(item.id)}" aria-label="حذف ${esc(item.title)}">حذف</button></div></div>`
  }).join(''):`<p class="empty">${PROFILE_EMPTY}</p>`;
 }
}
function profileFillIdentity(){const f=$('profileIdentityForm'),p=state.myProfileV1||blankProfile();for(const el of f.querySelectorAll('[name]'))el.value=p[el.name]??'';}
function profileToggleEdit(open){$('profileEditPanel').hidden=!open;$('profileEditToggle').setAttribute('aria-expanded',String(open));if(open){profileFillIdentity();$('profileEditPanel').scrollIntoView({behavior:'smooth',block:'start'})}}
$('profileEditToggle').onclick=()=>profileToggleEdit($('profileEditPanel').hidden);
$('profileEditCancel').onclick=()=>profileToggleEdit(false);
$('profileIdentityForm').onsubmit=e=>{
 e.preventDefault();const form=e.currentTarget,p=state.myProfileV1||blankProfile(),next={...p};
 for(const el of form.querySelectorAll('[name]'))next[el.name]=el.value.trim();
 if(!next.name){txt('profileIdentityStatus','اكتب الاسم الأول.');return}
 if(next.birthdate&&(!validDate(next.birthdate)||profileAge(next.birthdate)===null)){txt('profileIdentityStatus','تاريخ الميلاد غير صحيح.');return}
 state.myProfileV1=next;
 if(save()){profileToggleEdit(false);txt('profileIdentityStatus','');renderAll()}
};
function profileResetForm(form){form.reset();form.elements.namedItem('id').value='';const b=form.querySelector('[type="submit"]');b.textContent=b.dataset.submitLabel||'إضافة +';form.querySelector('[data-profile-cancel]').hidden=true}
for(const f of document.querySelectorAll('[data-profile-form]')){
 f.querySelector('[data-profile-cancel]').onclick=()=>profileResetForm(f);
 f.addEventListener('submit',e=>{
  e.preventDefault();const key=f.dataset.profileForm;if(!PROFILE_LIST_KEYS.includes(key))return;
  const item={};for(const el of f.querySelectorAll('[name]'))item[el.name]=el.value.trim();
  if(!item.title){alert('اكتب عنوان العنصر.');return}
  if(key==='documents'){const url=profileGoodUrl(item.url);if(!url){alert('اكتب رابط http أو https صالح.');return}item.url=url}
  if(item.date&&!validDate(item.date)){alert('راجع تاريخ العنصر.');return}
  const profile=state.myProfileV1||blankProfile();const list=profile[key]||[];const oldIndex=item.id?list.findIndex(x=>String(x.id)===item.id):-1;
  if(oldIndex>=0)list[oldIndex]={...list[oldIndex],...item};else{item.id=uid();list.push(item)}
  profile[key]=list;state.myProfileV1=profile;
  if(save()){profileResetForm(f);renderAll()}
 });
}
$('profile').addEventListener('click',e=>{
 const edit=e.target.closest('[data-profile-edit]'),del=e.target.closest('[data-profile-delete]');const b=edit||del;if(!b)return;
 const key=edit?edit.dataset.profileEdit:del.dataset.profileDelete;
 if(!PROFILE_LIST_KEYS.includes(key))return;
 const id=b.dataset.entryId,list=state.myProfileV1[key]||[],item=list.find(x=>String(x.id)===id);
 if(!item)return;
 if(del){if(!confirm(`حذف «${item.title}» من MY PROFILE؟`))return;state.myProfileV1[key]=list.filter(x=>String(x.id)!==id);if(save())renderAll();return}
 const f=document.querySelector(`[data-profile-form="${key}"]`);if(!f)return;
 for(const input of f.querySelectorAll('[name]'))input.value=item[input.name]??'';
 f.querySelector('[type="submit"]').textContent='✓ حفظ التعديل';f.querySelector('[data-profile-cancel]').hidden=false;
 f.scrollIntoView({behavior:'smooth',block:'center'});f.querySelector('[name="title"]').focus({preventScroll:true});
});
/* V7: one-time private profile import. The user's identity MUST NOT be embedded
 * in the public GitHub Pages JavaScript. Importing fills gaps; it never
 * overwrites existing local or cloud profile entries or unrelated departments.
 */
function profileSeedSignature(key, row){
 const title=String(row?.title||'').trim().toLocaleLowerCase('en');
 const org=key==='career'?String(row?.org||'').trim().toLocaleLowerCase('en'):'';
 return `${title}::${org}`;
}
function profileImportSeed(input){
 if(!input||input.format!=='leith-private-profile-v1'||!input.profile||typeof input.profile!=='object'||Array.isArray(input.profile))throw Error('الملف مش من نوع LEITH MY PROFILE.');
 const data=input.profile,prev=state.myProfileV1||blankProfile(),next=JSON.parse(JSON.stringify(prev));
 const plainKeys=['name','title','birthdate','country','city','university','faculty','major','gradYear','about'];
 let filled=0,added=0;
 for(const key of plainKeys){
  const value=data[key];if(typeof value!=='string'||!value.trim()||String(next[key]||'').trim())continue;
  const clean=value.trim();if(clean.length>(key==='about'?1200:200))continue;
  if(key==='birthdate'&&(!validDate(clean)||profileAge(clean)===null))continue;
  next[key]=clean;filled++;
 }
 for(const key of PROFILE_LIST_KEYS){
  const rows=data[key];if(!Array.isArray(rows))continue;
  const list=Array.isArray(next[key])?next[key]:[];
  const existing=new Set(list.map(row=>profileSeedSignature(key,row)));
  for(const row of rows.slice(0,75)){
   if(!row||typeof row!=='object'||Array.isArray(row)||typeof row.title!=='string')continue;
   const title=row.title.trim().slice(0,130);if(!title)continue;
   const allowed=key==='career'?['title','org','period','details']:key==='projects'?['title','status','details']:key==='goals'?['title','status','date','details']:key==='documents'?['title','url','kind','details']:['title','date','details'];
   const clean={id:uid()};for(const prop of allowed){if(typeof row[prop]==='string')clean[prop]=row[prop].trim().slice(0,prop==='url'?800:prop==='details'?600:140)}
   clean.title=title;
   if(clean.date&&!validDate(clean.date))clean.date='';
   if(key==='documents'&&!profileGoodUrl(clean.url))continue;
   const signature=profileSeedSignature(key,clean);
   if(existing.has(signature))continue;
   list.push(clean);existing.add(signature);added++;
  }
  next[key]=list;
 }
 if(!filled&&!added)return {filled:0,added:0,unchanged:true};
 state.myProfileV1=next;
 if(!save()) {state.myProfileV1=prev;throw Error('تعذر حفظ الملف؛ احتفظ بالبيانات الحالية وراجع مساحة التخزين.')}
 renderAll();return {filled,added,unchanged:false};
}
$('profileSeedInput').addEventListener('change',async event=>{
 const file=event.currentTarget.files?.[0],output=$('profileSeedStatus');if(!file)return;
 try{
  if(readOnly)throw Error('البيانات القديمة غير مقروءة؛ لازم تصدّر نسخة أولًا.');
  if(file.size>180000)throw Error('ملف كبير زيادة؛ اختار ملف البروفايل الخاص فقط.');
  const data=JSON.parse(await file.text());
  const result=profileImportSeed(data);
  output.textContent=result.unchanged?'البيانات موجودة بالفعل؛ مفيش حاجة اتغيرت.':`✓ أضفنا ${result.filled} معلومة و${result.added} عنصر. محفوظة على الجهاز، والمزامنة لو متفعّلة هتنقلها.`;
 }catch(e){output.textContent='⚠ '+String(e.message||'ملف غير صالح');console.error('Private profile import:',e)}finally{event.currentTarget.value=''}
});

$('profileCloudOpen').onclick=cloudOpen;
$('profileExport').onclick=exportJson;
$('profileImport').onchange=e=>{const input=$('importFile');const file=e.target.files?.[0];if(!file)return;try{const dt=new DataTransfer();dt.items.add(file);input.files=dt.files;input.dispatchEvent(new Event('change',{bubbles:true}))}catch(err){alert('تعذر قراءة الملف؛ استعمل زر استيراد البيانات الموجود بالقائمة.')}finally{e.target.value=''}};

route();renderAll();if(readOnly)status('⚠️ النسخة القديمة غير مقروءة — الحفظ متوقف',true);

/* ───────── V6 SAFE CLOUD SYNC (retains V5 schema) ─────────
 * Existing local state is the always-on offline-first store.
 * Supabase database is an opt-in authenticated replica.
 * All edits are persisted locally, then queued as granular patches and sent
 * with optimistic revision checks (RPC). Independent updates are rebased.
 * No connection settings / no Internet -> local-only LEITH keeps running.
 */
const CLOUD_PROJECT_DEFAULT='https://gdngjpzkatjxzydxpqrm.supabase.co';
const CLOUD_CONFIG_KEY='leith_cloud_public_config_v5';
const CLOUD_QUEUE_PREFIX='leith_cloud_queue_v5_';
const CLOUD_READY_PREFIX='leith_cloud_ready_v5_';
const CLOUD_BASE_PREFIX='leith_cloud_last_remote_v5_';
const CLOUD_PRELINK_BACKUP_PREFIX='leith_cloud_prelink_backup_v5_';
const CLOUD_SDK_URL='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.js';
const copyData=x=>JSON.parse(JSON.stringify(x));
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const isObject=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const cloud={client:null,uid:null,email:'',ready:false,busy:false,scheduled:false,pending:[],channel:null,timer:null,booting:false,initialized:false};
let cloudPublicConfig={url:CLOUD_PROJECT_DEFAULT,key:''};
try{cloudPublicConfig={...cloudPublicConfig,...JSON.parse(localStorage.getItem(CLOUD_CONFIG_KEY)||'{}')}}catch{}
function cloudScope(){try{return new URL(cloudPublicConfig.url).hostname}catch{return 'unset'}}
function cloudQueueKey(){return CLOUD_QUEUE_PREFIX+cloudScope()+'_'+cloud.uid}
function cloudReadyKey(){return CLOUD_READY_PREFIX+cloudScope()+'_'+cloud.uid}
function cloudBaseKey(){return CLOUD_BASE_PREFIX+cloudScope()+'_'+cloud.uid}
function cloudPrelinkKey(){return CLOUD_PRELINK_BACKUP_PREFIX+cloudScope()+'_'+cloud.uid}
function cloudPreservePrelink(){if(!cloud.uid)return;try{if(!localStorage.getItem(cloudPrelinkKey()))localStorage.setItem(cloudPrelinkKey(),JSON.stringify(state));$('cloudDownloadPrelink').hidden=false}catch(e){console.warn('Prelink backup unavailable',e)}}
$('cloudDownloadPrelink').onclick=()=>{try{const raw=localStorage.getItem(cloudPrelinkKey());if(!raw)throw Error('Missing backup');const a=document.createElement('a');const url=URL.createObjectURL(new Blob([raw],{type:'application/json'}));a.href=url;a.download='LEITH-before-cloud-'+today()+'.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500)}catch{cloudMessage('النسخة الأصلية مش موجودة على الجهاز ده.',true)}};
function cloudRememberRemote(data){if(!cloud.uid)return;try{localStorage.setItem(cloudBaseKey(),JSON.stringify(data))}catch(e){console.warn('Cloud base snapshot storage unavailable',e)}}
function cloudStorePending(){if(!cloud.uid)return;try{localStorage.setItem(cloudQueueKey(),JSON.stringify(cloud.pending))}catch(e){console.warn('Queue storage unavailable',e);cloudMessage('تحذير: المتصفح لم يقدر يحفظ طابور المزامنة. صدّر نسخة JSON.',true)}}
function cloudLoadPending(){try{const result=JSON.parse(localStorage.getItem(cloudQueueKey())||'[]');return Array.isArray(result)?result:[]}catch{return []}}
function cloudMessage(message,issue=false){txt('cloudFeedback',message);if(issue)console.warn('LEITH CLOUD:',message)}
function cloudShowStatus(label,details,mode='local'){
 txt('cloudStatus',label);txt('cloudDetails',details);
 txt('cloudStatusTop',mode==='synced'?'CLOUD / SAVED':mode==='pending'?'CLOUD / PENDING':'LOCAL / SAVED');
 const pill=$('cloudOpen');if(pill){pill.classList.toggle('connected',mode==='synced');pill.classList.toggle('pending',mode==='pending')}
 if(mode==='synced')status('✓ السحابة متزامنة — والحفظ المحلي شغال');
 else if(mode==='pending')status('⏳ محفوظ محليًا — في انتظار رفع التغييرات');
}
function cloudRenderAuth(){const signed=!!cloud.uid;try{$('cloudDownloadPrelink').hidden=!(signed&&localStorage.getItem(cloudPrelinkKey()))}catch{}$('cloudSignedBlock').hidden=!signed;$('cloudAuthBlock').hidden=signed;txt('cloudCurrentEmail',cloud.email||'حساب مسجل');$('cloudSyncNow').disabled=!signed}
function cloudOpen(){closeNav();$('cloudBackdrop').hidden=false;$('cloudDialog').hidden=false;document.body.classList.add('cloud-visible');$('cloudUrl').value=cloudPublicConfig.url||'';$('cloudKey').value=cloudPublicConfig.key||'';cloudRenderAuth()}
function cloudClose(){$('cloudBackdrop').hidden=true;$('cloudDialog').hidden=true;document.body.classList.remove('cloud-visible')}
$('cloudOpen').onclick=cloudOpen;$('openCloudSide').onclick=cloudOpen;$('cloudClose').onclick=cloudClose;$('cloudBackdrop').onclick=cloudClose;
addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('cloudDialog').hidden)cloudClose()});
function cloudRecordChange(before,after){
 if(readOnly)return;
 // A not-yet-connected device keeps its own local records until the first
 // cloud import decision. Never silently apply them to another user's cloud.
 if(!cloud.uid||!cloud.ready)return;
 const patch=[];cloudDiff(before,after,[],patch);
 if(!patch.length)return;
 cloud.pending.push(...patch);cloudStorePending();
 cloudShowStatus('تعديلات محفوظة على الجهاز',`مستني رفع ${cloud.pending.length} تعديل/تحديث للسحابة.`, 'pending');
 cloudSchedule(280);
}
// For arrays of record objects with stable id, diff by ID instead of replacing
// the entire array. This avoids clobbering independent records from 2 devices.
function cloudDiff(a,b,path=[],out=[]){
 if(JSON.stringify(a)===JSON.stringify(b))return out;
 if(Array.isArray(a)&&Array.isArray(b)){
  const keyed = [...a,...b].every(row=>isObject(row)&&typeof row.id!=='undefined'&&row.id!==null);
  if(keyed){const old=new Map(a.map(x=>[String(x.id),x]));const next=new Map(b.map(x=>[String(x.id),x]));
   for(const [id,row] of next)if(!old.has(id)||JSON.stringify(old.get(id))!==JSON.stringify(row))out.push({kind:'upsert-row',path,id,value:copyData(row)});
   for(const id of old.keys())if(!next.has(id))out.push({kind:'delete-row',path,id});return out}
  out.push({kind:'set',path,value:copyData(b)});return out;
 }
 if(isObject(a)&&isObject(b)){
  const keys=new Set([...Object.keys(a),...Object.keys(b)]);
  for(const key of keys){if(!own(b,key))out.push({kind:'delete',path:[...path,key]});
   else if(!own(a,key))out.push({kind:'set',path:[...path,key],value:copyData(b[key])});
   else cloudDiff(a[key],b[key],[...path,key],out)}return out;
 }
 out.push({kind:'set',path,value:copyData(b)});return out;
}
function cloudApplyOps(input,ops){const data=copyData(input);for(const op of ops){if(!Array.isArray(op.path)||!['set','delete','upsert-row','delete-row'].includes(op.kind))continue;
 let target=data;let good=true;
 for(let i=0;i<op.path.length-1;i++){const k=op.path[i];if(k==='__proto__'||k==='constructor'||k==='prototype'){good=false;break}if(!isObject(target[k])&&!Array.isArray(target[k]))target[k]={};target=target[k]}
 if(!good)continue;const key=op.path[op.path.length-1];if(['__proto__','constructor','prototype'].includes(key))continue;
 if(op.kind==='set'){if(op.path.length===0){if(isObject(op.value))Object.assign(data,copyData(op.value))}else target[key]=copyData(op.value)}
 else if(op.kind==='delete'){if(op.path.length)delete target[key]}
 else {let arr=op.path.length?target[key]:null;if(!Array.isArray(arr)){arr=[];if(op.path.length)target[key]=arr}else arr=target[key];const pos=arr.findIndex(x=>String(x?.id)===String(op.id));
  if(op.kind==='delete-row'){if(pos!==-1)arr.splice(pos,1)}else if(pos===-1)arr.push(copyData(op.value));else arr[pos]=copyData(op.value)}
 }
 return data;
}
function cloudIsCompatible(v){return isObject(v)&&v.version===1&&Array.isArray(v.time)&&Array.isArray(v.finance)&&Array.isArray(v.tasks)&&Array.isArray(v.habits)}
function cloudLocalHasUserData(v){return ['time','body','foods','water','study','finance','tasks','goals','projects'].some(k=>Array.isArray(v[k])&&v[k].length>0)
 || ['prayers','faith','sleep','habitChecks','finished','juzAmma','redaJournal','learningRoadmap'].some(k=>isObject(v[k])&&Object.keys(v[k]).length>0)
 || Boolean(isObject(v.titan01)&&(Object.keys(v.titan01.habits||{}).length||Object.keys(v.titan01.activity||{}).length))
 || (isObject(v.myProfileV1)&&((v.myProfileV1.name||v.myProfileV1.about||v.myProfileV1.title||v.myProfileV1.birthdate||v.myProfileV1.university||v.myProfileV1.major)||PROFILE_LIST_KEYS.some(k=>Array.isArray(v.myProfileV1[k])&&v.myProfileV1[k].length)))
 || JSON.stringify(v.habits)!==JSON.stringify(defaults().habits);
}
function cloudApplyRemote(remote){
 if(!cloudIsCompatible(remote)){throw Error('بيانات سحابية غير متوافقة — لم نغيّر بياناتك المحلية.')} 
 if(JSON.stringify(state)===JSON.stringify(remote))return;
 try{const prev=localStorage.getItem(STORAGE_KEY);if(prev&&prev!==JSON.stringify(remote))localStorage.setItem(BACKUP_KEY,prev);localStorage.setItem(STORAGE_KEY,JSON.stringify(remote))}
 catch(e){throw Error('تعذّر تحديث بيانات الجهاز. تأكد من مساحة التخزين.')} 
 state={...defaults(),...copyData(remote)};normalizeProfile();lastSavedSnapshot=copyData(state);renderAll();
}
function cloudSchedule(delay=450){if(!cloud.uid||!cloud.ready)return;clearTimeout(cloud.timer);cloud.timer=setTimeout(()=>cloudSyncNow(),delay)}
async function cloudGetRemote(){const {data,error}=await cloud.client.from('leith_cloud_state').select('revision,data').eq('user_id',cloud.uid).maybeSingle();if(error)throw error;return data||{revision:0,data:defaults()}}
async function cloudCommit(revision,data){const {data:result,error}=await cloud.client.rpc('leith_commit',{expected_revision:revision,new_data:data});if(error)throw error;return Number(result||0)}
async function cloudSyncNow(){
 if(!cloud.uid||!cloud.client||!cloud.ready||cloud.busy)return;
 if(!navigator.onLine){cloudShowStatus('أوفلاين — البيانات آمنة محليًا','هترتفع تلقائيًا لما الإنترنت يرجع.','pending');return}
 cloud.busy=true;clearTimeout(cloud.timer);
 try{
  let ok=false;
  for(let attempt=0;attempt<6;attempt++){
   const remote=await cloudGetRemote();
   if(remote.revision>0&&!cloudIsCompatible(remote.data))throw Error('السحابة تحتوي بيانات غير متوافقة. ممنوع الاستبدال تلقائيًا.');
   const currentOps=cloud.pending.slice();
   if(!currentOps.length){if(remote.revision===0)throw Error('النسخة السحابية مش موجودة. لازم تتم تهيئة المزامنة من جديد.');cloudApplyRemote(remote.data);cloudRememberRemote(remote.data);ok=true;break}
   const merged=cloudApplyOps(remote.data,currentOps);
   if(!cloudIsCompatible(merged))throw Error('التعديلات غير متوافقة، توقفنا للحفاظ على البيانات.');
   const committed=await cloudCommit(remote.revision,merged);
   if(!committed)continue; // simultaneous update: re-read and rebase.
   cloud.pending.splice(0,currentOps.length);cloudStorePending();cloudRememberRemote(merged);
   // changes saved during await must stay in memory and in localStorage.
   cloudApplyRemote(cloudApplyOps(merged,cloud.pending));ok=true;break;
  }
  if(!ok)throw Error('تعديلات متزامنة كتير — المزامنة هتحاول تاني بدون حذف البيانات.');
  cloudShowStatus(cloud.pending.length?'تعديلات في انتظار الرفع':'كل البيانات متزامنة',cloud.pending.length?'محفوظة على الجهاز وفي انتظار السحابة.':'آخر تحديث وصل للسحابة، وهيوصل لباقي الأجهزة.',cloud.pending.length?'pending':'synced');
  if(cloud.pending.length)cloudSchedule(600);
 }catch(e){console.error('Cloud sync error',e);cloudShowStatus('الحفظ المحلي مستمر — المزامنة متوقفة مؤقتًا',String(e.message||e)+' — جرّب مزامنة الآن بعد التأكد من إعداد SQL والإنترنت.','pending');cloudMessage('فشل المزامنة: '+(e.message||e),true)}
 finally{cloud.busy=false}
}
async function cloudBootstrap(){
 if(!cloud.uid||cloud.booting||readOnly)return;
 cloud.booting=true;cloud.ready=false;$('cloudMigration').hidden=true;
 try{
  const remote=await cloudGetRemote();
  const known=localStorage.getItem(cloudReadyKey())==='yes';
  if(!known)cloudPreservePrelink();
  cloud.pending=cloudLoadPending();
  // Detect edits made while offline or before the Auth session was restored.
  if(known){try{const base=JSON.parse(localStorage.getItem(cloudBaseKey())||'null');if(cloudIsCompatible(base)){const edits=[];cloudDiff(base,state,[],edits);if(edits.length && !cloud.pending.length){cloud.pending.push(...edits);cloudStorePending()}}}catch(e){console.warn('Cloud baseline unavailable',e)}}
  if(remote.revision>0&&!cloudIsCompatible(remote.data))throw Error('السحابة تحتوي بيانات غير متوافقة. لن نغير المحلي.');
  if(!known&&remote.revision>0&&cloudLocalHasUserData(state)){
   $('cloudMigration').hidden=false;cloudShowStatus('اختيار أول مزامنة مطلوب','عندك بيانات على الجهاز وعلى السحابة. اختار تحميل السحابة أو دمج تسجيلات الجهاز.','pending');cloudMessage('قبل الاختيار: نزّل نسخة احتياطية JSON من القائمة، وماتحذفش بيانات أي جهاز.');return;
  }
  if(remote.revision===0){
   const committed=await cloudCommit(0,copyData(state));
   if(!committed)throw Error('أول رفع اتزامن مع جهاز آخر. اضغط مزامنة الآن.');
  }
  cloud.ready=true;localStorage.setItem(cloudReadyKey(),'yes');
  cloudSubscribe();await cloudSyncNow();
 }catch(e){cloudShowStatus('مش متصل — بياناتك محليًا سليمة',String(e.message||e)+'؛ تأكد من SQL والمفتاح وحسابك.','pending');cloudMessage('تعذر بدء المزامنة: '+(e.message||e),true)}
 finally{cloud.booting=false}
}
$('cloudUseRemote').onclick=async()=>{
 try{const remote=await cloudGetRemote();if(remote.revision<1||!cloudIsCompatible(remote.data))throw Error('النسخة السحابية غير موجودة أو غير متوافقة');
  cloud.pending=[];cloudStorePending();cloudApplyRemote(remote.data);cloudRememberRemote(remote.data);localStorage.setItem(cloudReadyKey(),'yes');cloud.ready=true;$('cloudMigration').hidden=true;cloudSubscribe();await cloudSyncNow();cloudMessage('تم تحميل النسخة السحابية. محفوظ عندك نسخة من الحالة السابقة في النسخ الاحتياطي المحلي.');
 }catch(e){cloudMessage(String(e.message||e),true)}
};
$('cloudMergeLocal').onclick=async()=>{
 try{const migration=[];cloudDiff(defaults(),state,[],migration);cloud.pending.push(...migration);cloudStorePending();localStorage.setItem(cloudReadyKey(),'yes');cloud.ready=true;$('cloudMigration').hidden=true;cloudSubscribe();await cloudSyncNow();cloudMessage('تمت محاولة دمج بيانات الجهاز. راجع مؤشر CLOUD / SAVED قبل التبديل لجهاز تاني.');
 }catch(e){cloudMessage(String(e.message||e),true)}
};
function cloudSubscribe(){
 if(!cloud.client||!cloud.uid)return;
 if(cloud.channel)cloud.client.removeChannel(cloud.channel);
 cloud.channel=cloud.client.channel('leith-own-state-'+cloud.uid)
 .on('postgres_changes',{event:'*',schema:'public',table:'leith_cloud_state',filter:'user_id=eq.'+cloud.uid},()=>cloudSchedule(220))
 .subscribe();
}
async function cloudSetUser(user){
 const newId=user?.id||null;
 if(cloud.uid&&cloud.uid!==newId){clearTimeout(cloud.timer);cloud.ready=false;if(cloud.channel&&cloud.client)cloud.client.removeChannel(cloud.channel)}
 cloud.uid=newId;cloud.email=user?.email||'';
 cloudRenderAuth();
 if(!newId){cloud.ready=false;cloudShowStatus('LOCAL / SAVED','مش مسجّل دخول سحابي. التعديلات تتحفظ على الجهاز فقط.');return}
 await cloudBootstrap();
}
function cloudLoadSdk(){
 if(window.supabase?.createClient)return Promise.resolve();
 return new Promise((resolve,reject)=>{const s=document.createElement('script');s.src=CLOUD_SDK_URL;s.async=true;s.onload=()=>window.supabase?.createClient?resolve():reject(new Error('مكتبة Supabase ما اتفتحتش'));s.onerror=()=>reject(new Error('تعذّر تحميل مكتبة Supabase — افحص الإنترنت.'));document.head.appendChild(s)})
}
async function cloudConnect(){
 if(!cloudPublicConfig.key||!cloudPublicConfig.url){cloudShowStatus('LOCAL / SAVED','ادخل رابط المشروع والمفتاح العام في نافذة CLOUD SYNC، وهتفضل بياناتك المحلية محفوظة.');return}
 try{await cloudLoadSdk();
  if(cloud.client&&cloud.initialized)return;
  cloud.client=window.supabase.createClient(cloudPublicConfig.url,cloudPublicConfig.key,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:false},global:{headers:{'X-Client-Info':'leith-os-5.1'}}});
  cloud.initialized=true;
  // Auth library stores the login locally. The same email/password must be
  // used on phone and laptop; the UI passcode is not an account.
  const {data,error}=await cloud.client.auth.getSession();if(error)throw error;
  if(data.session?.user){const u=await cloud.client.auth.getUser();if(u.error)throw u.error;await cloudSetUser(u.data.user)}
  else cloudShowStatus('جاهز لتسجيل الدخول','اكتب البريد وكلمة المرور السحابية، ثم سجل الدخول على الجهازين.');
  cloud.client.auth.onAuthStateChange((event,session)=>{
   if(event==='SIGNED_OUT')void cloudSetUser(null);
   // initial session is handled via getUser above; don't start concurrent
   // bootstrap inside auth callback.
  });
 }catch(e){cloudShowStatus('LOCAL / SAVED','المزامنة غير متصلة؛ الحفظ المحلي شغال.','pending');cloudMessage('إعداد الاتصال فشل: '+(e.message||e),true)}
}
$('cloudSaveConfig').onclick=async()=>{
 const url=$('cloudUrl').value.trim().replace(/\/$/,'');const key=$('cloudKey').value.trim();
 if(!/^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(url)){cloudMessage('ادخل عنوان Supabase الصحيح، زي https://project.supabase.co',true);return}
 let dangerousKey=/service_role|sb_secret_|secret_/i.test(key);if(key.startsWith('eyJ')){try{const body=JSON.parse(atob(key.split('.')[1].replace(/-/g,'+').replace(/_/g,'/')));dangerousKey||=body.role==='service_role'}catch{}}
 if(!key||dangerousKey){cloudMessage('ممنوع تستخدم secret أو service_role. انسخ Publishable / anon key العام فقط.',true);return}
 cloudPublicConfig={url,key};localStorage.setItem(CLOUD_CONFIG_KEY,JSON.stringify(cloudPublicConfig));
 cloudMessage('تم حفظ إعدادات النشر العامة على جهازك. هات نفس المعلومات على جهازك التاني.');
 // Changing project requires fresh auth client and page reload to avoid sending
 // one account's queued state to an unrelated project.
 if(cloud.client){location.reload();return}
 await cloudConnect();
};
async function cloudAuth(type){
 const email=$('cloudEmail').value.trim(),password=$('cloudPassword').value;
 if(!cloudPublicConfig.key){cloudMessage('أولًا: انسخ Publishable Key واضغط حفظ إعدادات الاتصال.',true);return}
 if(!/^\S+@\S+\.\S+$/.test(email)||password.length<8){cloudMessage('اكتب بريد صحيح وكلمة مرور حساب لا تقل عن 8 أحرف.',true);return}
 if(!cloud.client)await cloudConnect();if(!cloud.client)return;
 const btn=type==='signup'?'cloudSignup':'cloudLogin';$(btn).disabled=true;
 try{
  const result=type==='signup'?await cloud.client.auth.signUp({email,password}):await cloud.client.auth.signInWithPassword({email,password});
  if(result.error)throw result.error;
  $('cloudPassword').value='';
  if(result.data.session?.user){await cloudSetUser(result.data.session.user);cloudMessage('تم تسجيل الدخول. استخدم نفس الحساب على الموبايل والكمبيوتر.')}else cloudMessage('الحساب اتطلب إنشاؤه. لو تفعيل البريد مطلوب، افتح رسالة التأكيد ثم سجّل الدخول.');
 }catch(e){cloudMessage('تعذر تسجيل الدخول: '+(e.message||e),true)}finally{$(btn).disabled=false}
}
$('cloudLogin').onclick=()=>cloudAuth('login');$('cloudSignup').onclick=()=>cloudAuth('signup');
$('cloudSyncNow').onclick=async()=>{if(!cloud.ready){await cloudBootstrap()}else{await cloudSyncNow()} };
$('cloudSignout').onclick=async()=>{
 if(cloud.pending.length&&!confirm('فيه تعديلات لسه مستنية المزامنة. خروجك ممكن يأخر رفعها. تكمل؟'))return;
 try{if(cloud.client){const {error}=await cloud.client.auth.signOut();if(error)throw error}await cloudSetUser(null);cloudMessage('خرجت من الحساب السحابي. البيانات الحالية ما زالت محفوظة محليًا على الجهاز.')}catch(e){cloudMessage('تعذر تسجيل الخروج: '+(e.message||e),true)}
};
window.addEventListener('online',()=>{if(!cloud.client&&cloudPublicConfig.key)void cloudConnect();else if(cloud.uid){if(cloud.ready)cloudSchedule(60);else void cloudBootstrap()}});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&cloud.ready)cloudSchedule(60)});
window.addEventListener('storage',e=>{
 if(e.key===STORAGE_KEY && e.newValue){try{const next=JSON.parse(e.newValue);if(cloudIsCompatible(next)){state={...defaults(),...next};normalizeProfile();lastSavedSnapshot=copyData(state);renderAll();if(cloud.ready)cloudSchedule(150)}}catch{}}
});
// Polling is a fallback if Realtime is unavailable. It doesn't require
// browser background execution and avoids claiming background notifications.
setInterval(()=>{if(!document.hidden&&cloud.ready)cloudSchedule(0)},15000);
void cloudConnect();

