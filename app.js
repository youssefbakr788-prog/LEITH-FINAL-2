'use strict';
/* LEITH 4.0 – CLEAN REBUILD. No dependency on legacy LEITH code or keys. */
const KEY='leith_clean_v4_20261201';
const departments=[
{id:'noor',name:'NOOR',ar:'الدين',icon:'☪',accent:'#d9b76e',shade:'#263023',desc:'مساحة هادئة للصلاة والأذكار والقرآن.',status:s=>`${Object.values(s.prayers[todayKey()]||{}).filter(Boolean).length} من 5 صلوات مسجلة`},
{id:'rizq',name:'RIZQ',ar:'المال والمشاريع',icon:'◈',accent:'#48c69a',shade:'#142e2b',desc:'الفلوس، الادخار، الدخل والمشاريع الخاصة.',status:s=>`${money(balance(s))} جنيه • ${s.projects.length} مشروع`},
{id:'idris',name:'IDRIS',ar:'العلم والشغل',icon:'▤',accent:'#6ca7ff',shade:'#172843',desc:'الأجهزة الطبية، الكهرباء، الصيانة والمعايرة ومسارك المهني.',status:s=>`${s.learning.length} جلسة تعلم • ${Object.values(s.studyDone||{}).filter(Boolean).length}/5 مسارات`},
{id:'atlas',name:'ATLAS',ar:'الجيم والصحة',icon:'◆',accent:'#fa8074',shade:'#362023',desc:'تمرين النهارده، الوزن، التغذية، القوة والتحمل.',status:s=>`${s.workouts.some(x=>x.day===todayKey())?'تمرين اليوم مسجل ✓':getWorkoutToday(s)}`}
];
const startGoals=['اشتري عربية','أخلص الجيش','أتجوز','أجيب تليفون','أفتح شركة'];
const studyTracks=[['radiology','أجهزة الأشعة','X-ray • CT • MRI • Ultrasound'],['critical','أجهزة الرعاية','Patient Monitor • Ventilator • Infusion Pump • Defibrillator'],['electrical','الكهرباء والإلكترونيات','Voltage • Current • Circuits • Power Supplies'],['maintenance','صيانة الأجهزة الطبية','Preventive Maintenance • Troubleshooting • Service Manuals'],['calibration','معايرة الأجهزة الطبية','Calibration • Safety Testing • Performance Testing']];
const weekPlan=['Push — صدر وكتف وتراي','Pull — ظهر وباي وترابيس','Legs — الرجل كاملة','راحة / مشي خفيف','Chest & Back — صدر وظهر','Shoulders & Arms — كتف وذراع','راحة / استشفاء'];
const dayPlanMap=[0,1,2,3,4,5,6];
function getWorkoutToday(s){return s.workoutPlan?.[new Date().getDay()] || weekPlan[new Date().getDay()]}
const $=id=>document.getElementById(id);const text=v=>String(v??'');const escapeHtml=v=>text(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const todayKey=()=>{const n=new Date();return `${n.getFullYear()}-${String(n.getMonth()+1).padStart(2,'0')}-${String(n.getDate()).padStart(2,'0')}`};
const dt=()=>new Date().toISOString();const uid=()=>crypto.randomUUID?crypto.randomUUID():String(Date.now()+Math.random());const money=n=>Math.round(Number(n)||0).toLocaleString('en-US');
function defaultState(){return {version:4,createdAt:dt(),founder:'يوسف',openingBalance:2000,transactions:[],tasks:[],prayers:{},learning:[],weight:[],moods:[],goals:[],minutes:[],projects:[],notes:[],workouts:[],workoutPlan:{},timeBudget:{},studyDone:{},starterGoalsInitialized:false}};
function load(){try{const raw=localStorage.getItem(KEY);if(!raw)return defaultState();const obj=JSON.parse(raw);const out=defaultState();for(const k of Object.keys(out)){if(Object.hasOwn(obj,k)){if(Array.isArray(out[k])&&Array.isArray(obj[k]))out[k]=obj[k];else if(['prayers','workoutPlan','timeBudget','studyDone'].includes(k)&&obj[k]&&typeof obj[k]==='object'&&!Array.isArray(obj[k]))out[k]=obj[k];else if(!Array.isArray(out[k])&&k!=='prayers')out[k]=obj[k]}}return out}catch(e){return defaultState()}}
let state=load();
// Keep all existing LEITH V4 data and include starter goals once, without overwriting prior goals.
if(!state.starterGoalsInitialized){for(const [i,title] of startGoals.entries())if(!state.goals.some(g=>g.title===title))state.goals.push({id:'starter-goal-'+i,title,done:false,details:'',created:dt()});state.starterGoalsInitialized=true;localStorage.setItem(KEY,JSON.stringify(state));}
let route='home';function save(){localStorage.setItem(KEY,JSON.stringify(state));renderHome();if(route!=='home')renderDepartment(route);syncOnLocalSave()}
const balance=s=>Number(s.openingBalance||0)+s.transactions.reduce((a,t)=>a+(t.kind==='income'?1:-1)*Number(t.amount||0),0);
const minutesToday=s=>s.minutes.filter(x=>x.day===todayKey()).reduce((n,x)=>n+Number(x.value||0),0);
function greet(){const h=new Date().getHours();return h<12?'صباح الخير':h<18?'مساء الخير':'مساء النور'}
function init(){ $('todayDate').textContent=new Intl.DateTimeFormat('ar-EG',{weekday:'long',day:'numeric',month:'long'}).format(new Date());$('sideNav').innerHTML=departments.map(d=>`<button class="nav" data-route="${d.id}"><span style="color:${d.accent}">${d.icon}</span> ${d.name}<i>${d.ar}</i></button>`).join('');$('unlockForm').addEventListener('submit',e=>{e.preventDefault();if($('pin').value==='lyf'){sessionStorage.setItem('leith_unlocked','1');unlock()}else $('pinError').textContent='رمز الدخول غير صحيح'});$('lockBtn').onclick=()=>{sessionStorage.removeItem('leith_unlocked');$('app').hidden=true;$('lock').hidden=false;$('pin').value=''};$('menuBtn').onclick=()=>{$('sidebar').classList.add('open');$('sidebarShade').hidden=false};$('sidebarShade').onclick=closeMenu;$('exportBtn').onclick=exportData;$('importBtn').onclick=()=>$('importFile').click();$('importFile').onchange=importData;document.body.addEventListener('click',handleClick);document.body.addEventListener('submit',handleSubmit);if(sessionStorage.getItem('leith_unlocked')==='1')unlock()}
function closeMenu(){$('sidebar').classList.remove('open');$('sidebarShade').hidden=true}
function unlock(){$('lock').hidden=true;$('app').hidden=false;$('pinError').textContent='';navigate('home')}
function navigate(id){route=(id==='home'||departments.some(x=>x.id===id))?id:'home';closeMenu();document.querySelectorAll('.view').forEach(v=>v.classList.toggle('active',v.dataset.view===(route==='home'?'home':'department')));document.querySelectorAll('.nav').forEach(x=>x.classList.toggle('active',x.dataset.route===route));$('pageTitle').textContent=route==='home'?'LEITH':departments.find(d=>d.id===route).name;if(route==='home')renderHome();else renderDepartment(route);window.scrollTo(0,0)}
function renderHome(){if(!$('app')||$('app').hidden)return;
$('greeting').textContent=`${greet()}، ${state.founder||'يا صديقي'}`;
const pending=state.goals.filter(g=>!g.done);
const prayers=Object.values(state.prayers[todayKey()]||{}).filter(Boolean).length;
const workoutDone=state.workouts.some(x=>x.day===todayKey());
$('briefCopy').textContent=`قدامك ${pending.length} هدف مفتوح. ${workoutDone?'تمرين النهارده متسجل.':'تمرين النهارده: '+getWorkoutToday(state)+ ' (لسه مش متسجل كمنجز).'} ليث بيتابع بياناتك المسجلة في الإدارات.`;
$('briefChips').innerHTML=[`💰 ${money(balance(state))} جنيه`,`🎯 ${pending.length} هدف مفتوح`,`◷ ${minutesToday(state)} دقيقة مستثمرة`,`☪ ${prayers}/5 صلوات مسجلة`].map(x=>`<span class="brief-chip">${x}</span>`).join('');
$('statBalance').textContent=money(balance(state));$('statTasks').textContent=pending.length;$('statMinutes').textContent=minutesToday(state);$('statGoals').textContent=workoutDone?'✓ مكتمل':getWorkoutToday(state).split(' — ')[0];
$('departments').innerHTML=departments.map(d=>`<button class="dept-card" data-goto="${d.id}" style="--accent:${d.accent};--shade:${d.shade}"><span class="card-icon">${d.icon}</span><h3>${d.name}</h3><p>${d.ar} — ${d.desc}</p><span class="status"><span>${escapeHtml(d.status(state))}</span><b>فتح الإدارة ←</b></span></button>`).join('');
$('priorityList').innerHTML=pending.length?pending.slice(0,4).map(g=>`<div class="item">□ ${escapeHtml(g.title)}</div>`).join(''):'<div class="empty">كل الأهداف المسجلة مكتملة. ممتاز!</div>';
const allocated=Object.values(state.timeBudget).reduce((n,x)=>n+Math.max(0,Number(x)||0),0);
$('timeBudgetPanel').innerHTML=`<div class="metric">${money(allocated)} <small>دقيقة مخصصة / 1,440</small></div><div class="note">المتبقي غير المخصص: ${money(Math.max(0,1440-allocated))} دقيقة</div><div class="progress"><i style="width:${Math.min(100,allocated/1440*100)}%"></i></div><form data-form="budget"><div class="form-grid">${departments.map(d=>`<div class="form-field"><label>${d.name} — ${d.ar}</label><input type="number" name="${d.id}" value="${Number(state.timeBudget[d.id]||0)}" min="0" max="1440" step="1" required></div>`).join('')}</div><button class="btn primary">حفظ توزيع الدقائق</button></form><p class="note">يمكنك تسجيل الوقت الفعلي داخل IDRIS أو ATLAS.</p>`;
$('homeGoals').innerHTML=state.goals.map(g=>`<div class="data-row"><div style="display:flex;gap:12px;align-items:center"><input class="tickbox" type="checkbox" data-goal="${escapeHtml(g.id)}" ${g.done?'checked':''} aria-label="إنجاز الهدف"><div><b style="${g.done?'text-decoration:line-through;color:#8194aa':''}">${escapeHtml(g.title)}</b><small>${escapeHtml(g.details||'')}${g.done?' • تم الإنجاز':''}</small></div></div>${del('goals',g.id)}</div>`).join('')||empty('أضف أول هدف ليك.');
}
function renderDepartment(id){const d=departments.find(x=>x.id===id);if(!d)return;$('deptHero').style.setProperty('--accent',d.accent);$('deptHero').style.setProperty('--shade',d.shade);$('deptOverline').textContent='LEITH / DEPARTMENT';$('deptHeading').textContent=d.name;$('deptDescription').textContent=d.desc;$('deptIcon').textContent=d.icon;$('deptContent').innerHTML=makeDepartment(id)}
const row=(main,small,right)=>`<div class="data-row"><div><b>${escapeHtml(main)}</b>${small?`<small>${escapeHtml(small)}</small>`:''}</div><div class="row-actions">${right||''}</div></div>`;
const del=(type,id)=>`<button class="delete" data-remove="${type}" data-id="${escapeHtml(id)}" title="حذف">حذف</button>`;
const empty=label=>`<div class="empty">${label}</div>`;
const field=(label,name,type='text',extra='')=>`<div class="form-field"><label>${label}</label><input name="${name}" type="${type}" ${extra} required></div>`;
const form=(id,fields,label='حفظ')=>`<form data-form="${id}"><div class="form-grid">${fields}</div><button class="btn primary">+ ${label}</button></form>`;
const card=(title,content)=>`<div class="data-card"><h3>${title}</h3>${content}</div>`;
const dateLabel=x=>x?.day||x?.created?.slice(0,10)||'';
function makeDepartment(id){switch(id){
case'rizq':{
const rows=state.transactions.slice().reverse().map(x=>row(x.title,`${x.kind==='income'?'دخل':'مصروف'} • ${dateLabel(x)}`,`${x.kind==='income'?'+':'−'}${money(x.amount)} ج ${del('transactions',x.id)}`)).join('');
return `<div class="content-grid">${card('رصيدك الحالي',`<div class="metric">${money(balance(state))} <small>جنيه</small></div><p>الرصيد الافتتاحي: ${money(state.openingBalance)} جنيه. الرصيد الجديد محسوب من الحركات اللي بتسجلها.</p><form data-form="opening"><div class="form-field">${field('تعديل الرصيد الافتتاحي','value','number','step="0.01" min="0" value="'+state.openingBalance+'"')}</div><button class="btn">تحديث الرصيد الافتتاحي</button></form>`)}${card('إضافة حركة مالية',`<form data-form="transactions"><div class="form-grid"><div class="form-field"><label>النوع</label><select name="kind"><option value="expense">مصروف</option><option value="income">دخل</option></select></div>${field('المبلغ بالجنيه','amount','number','min="0.01" step="0.01"')}${field('الوصف','title')}</div><button class="btn primary">+ تسجيل الحركة</button></form>`)}</div>${card('سجل المعاملات',`<div class="data-list">${rows||empty('لسه مفيش معاملات مسجلة.')}</div>`)}${card('مشاريعك الخاصة',`<div class="data-list">${state.projects.map(x=>row(x.title,x.stage,del('projects',x.id))).join('')||empty('لسه مفيش مشاريع محفوظة.')}</div>${form('projects',`${field('اسم المشروع','title')}${field('المرحلة الحالية','stage')}`,'إضافة مشروع')}`)}`;
}
case'noor':{const names=['الفجر','الظهر','العصر','المغرب','العشاء'];const p=state.prayers[todayKey()]||{};return `${card('صلوات اليوم',`<p class="note">التحديد معناه إنك سجّلت الصلاة. عدم التحديد يعني «غير مسجلة» مش إنك ما صليتش.</p><div class="checks">${names.map(n=>`<button class="prayer ${p[n]?'done':''}" data-prayer="${n}">${p[n]?'✓ ':''}${n}</button>`).join('')}</div>`)}${card('وردك اليومي',`<div class="quote">«إِنَّ مَعَ الْعُسْرِ يُسْرًا» — سورة الشرح، الآية 6</div><p>خصص وقتًا للذكر أو القرآن حسب خطتك الشخصية. ما بنفترضش إنك خلصت وردك غير لما تسجله.</p>`)}`}
case'idris':return `${card('خطة يوسف — الأجهزة الطبية والشغل',`<p>هدفك: تخلص <b>أجهزة الأشعة، أجهزة الرعاية، الكهرباء</b> وتشتغل في <b>الصيانة أو المعايرة</b>.</p><div class="data-list">${studyTracks.map(([key,title,details])=>`<label class="data-row" style="cursor:pointer"><div style="display:flex;gap:12px;align-items:center"><input class="tickbox" type="checkbox" data-study="${key}" ${state.studyDone[key]?'checked':''}><div><b>${title}</b><small>${details}</small></div></div><span class="chip">${state.studyDone[key]?'مكتمل':'قيد الخطة'}</span></label>`).join('')}</div><p class="note">العلامة بتعني إنك أنهيت المسار بنفسك، مش مجرد حضرت كورس واحد.</p>`)}
${card('شركات أجهزة طبية معروفة في مصر',`<p class="note">أسماء للبحث عن فرص تدريب وشغل، مش إعلان عن وظائف متاحة حاليًا.</p><div class="company-grid"><a href="https://www.siemens-healthineers.com/en-eg" target="_blank" rel="noopener noreferrer">Siemens Healthineers ↗</a><a href="https://www.gehealthcare.com/" target="_blank" rel="noopener noreferrer">GE HealthCare ↗</a><a href="https://www.philips.com.eg/healthcare" target="_blank" rel="noopener noreferrer">Philips Healthcare ↗</a><a href="https://www.h2amedics.com/" target="_blank" rel="noopener noreferrer">H2A Medical Solutions ↗</a></div>`)}
<div class="content-grid">${card('سجل مذاكرة أو كورس',form('learning',`${field('الموضوع','title')}${field('الدقائق','minutes','number','min="1" max="1440"')}`,'تسجيل جلسة'))}${card('التعلم المسجل',`<div class="metric">${state.learning.reduce((s,x)=>s+Number(x.minutes||0),0)} <small>دقيقة</small></div><p>كل جلسة بتتسجل كوقت فعلي مستثمر في IDRIS.</p>`)}</div>
${card('سجل جلساتك',`<div class="data-list">${state.learning.slice().reverse().map(x=>row(x.title,`${x.minutes} دقيقة • ${dateLabel(x)}`,del('learning',x.id))).join('')||empty('مفيش جلسات مسجلة لسه.')}</div>`)}`;
case'atlas':{const last=state.weight.at(-1);const logged=state.workouts.some(x=>x.day===todayKey());return `
<div class="content-grid">${card('ATLAS | تمرين النهارده',`<div class="metric workout-today">${escapeHtml(getWorkoutToday(state))}</div><p>جدولك الأسبوعي: Push / Pull / Legs / راحة / Chest & Back / Shoulders & Arms / راحة. لو ترتيب الأيام مختلف، عدّله من تحت.</p><div class="notice">${logged?'✓ أنت سجلت إنك أنهيت تمرين النهارده':'التمرين مخطط فقط — لم يتم تسجيله كمنجز بعد.'}</div><button class="btn primary" data-workout-toggle>${logged?'إلغاء تسجيل تمرين اليوم':'✓ تسجيل إنجاز تمرين اليوم'}</button>`)}${card('TITAN-01 | الوزن',`<div class="metric">${last?escapeHtml(last.value):'103'} <small>كجم ${last?'(آخر تسجيل)':'(آخر وزن ذكرته سابقًا)'}</small></div><p>هدفك السابق: 93 كجم. الوزن الحالي محتاج تسجيل جديد لو اتغير.</p>${form('weight',`${field('الوزن بالكجم','value','number','min="20" max="350" step="0.1"')}`,'تسجيل وزن')}`)}</div>
${card('تعديل جدول التمارين',`<form data-form="workoutPlan"><div class="form-grid">${['الأحد','الإثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'].map((day,i)=>`<div class="form-field"><label>${day}</label><select name="d${i}">${weekPlan.map(w=>`<option value="${escapeHtml(w)}" ${getPlanAt(state,i)===w?'selected':''}>${escapeHtml(w)}</option>`).join('')}</select></div>`).join('')}</div><button class="btn">حفظ الجدول</button></form>`)}
${card('وقت التمرين الفعلي',form('atlasMinutes',`${field('اسم النشاط','title')}${field('الدقائق','value','number','min="1" max="1440"')}`,'تسجيل وقت التمرين'))}
${card('سجل التمارين والوزن',`<div class="data-list">${state.workouts.slice().reverse().map(x=>row(x.title,x.day,del('workouts',x.id))).join('')||empty('لسه مفيش تمارين مكتملة مسجلة.')}${state.weight.slice().reverse().map(x=>row(`${x.value} كجم`,dateLabel(x),del('weight',x.id))).join('')}</div>`)}`}
default:return ''}}
function handleClick(e){
const nav=e.target.closest('[data-route],[data-goto]');if(nav){navigate(nav.dataset.route||nav.dataset.goto);return}
const pr=e.target.closest('[data-prayer]');if(pr){const k=todayKey();state.prayers[k]=state.prayers[k]||{};state.prayers[k][pr.dataset.prayer]=!state.prayers[k][pr.dataset.prayer];save();return}
const goal=e.target.closest('[data-goal]');if(goal){const g=state.goals.find(x=>x.id===goal.dataset.goal);if(g){g.done=!g.done;save()}return}
const study=e.target.closest('[data-study]');if(study){state.studyDone[study.dataset.study]=study.checked;save();return}
const workout=e.target.closest('[data-workout-toggle]');if(workout){const k=todayKey();const existing=state.workouts.find(x=>x.day===k);if(existing)state.workouts=state.workouts.filter(x=>x.day!==k);else state.workouts.push({id:uid(),day:k,title:getWorkoutToday(state),created:dt()});save();return}
const rm=e.target.closest('[data-remove]');if(rm){const type=rm.dataset.remove;if(!Array.isArray(state[type]))return;state[type]=state[type].filter(x=>x.id!==rm.dataset.id);if(type==='learning')rebuildLearningTime();save();return}
}
function getPlanAt(s,i){return s.workoutPlan?.[i]||weekPlan[i]}
function rebuildLearningTime(){state.minutes=state.minutes.filter(x=>!x.learningId).concat(state.learning.map(x=>({id:'learn-'+x.id,title:'تعلم: '+x.title,value:x.minutes,day:x.day,department:'idris',learningId:x.id})))}
function handleSubmit(e){const f=e.target.closest('[data-form]');if(!f)return;e.preventDefault();const kind=f.dataset.form;const data=Object.fromEntries(new FormData(f).entries());
if(kind==='opening'){state.openingBalance=Number(data.value)||0;save();return}
if(kind==='budget'){const budget={};for(const d of departments){const v=Number(data[d.id]);if(!Number.isSafeInteger(v)||v<0||v>1440){alert('دخل عدد دقائق صحيح من 0 إلى 1440.');return}budget[d.id]=v}if(Object.values(budget).reduce((a,b)=>a+b,0)>1440){alert('مجموع توزيعك أكتر من 1,440 دقيقة في اليوم. قلّل المخصصات.');return}state.timeBudget=budget;save();return}
if(kind==='workoutPlan'){state.workoutPlan={};for(let i=0;i<7;i++)state.workoutPlan[i]=data['d'+i];save();return}
if(kind==='atlasMinutes'){const v=Number(data.value);if(!Number.isInteger(v)||v<1||v>1440){alert('عدد دقائق غير صالح');return}state.minutes.push({id:uid(),title:data.title,value:v,day:todayKey(),department:'atlas',created:dt()});save();return}
if(!Array.isArray(state[kind]))return;
const obj={id:uid(),day:todayKey(),created:dt(),...data};
if(kind==='transactions')obj.amount=Number(obj.amount);
if(kind==='learning')obj.minutes=Number(obj.minutes);
if(kind==='weight')obj.value=Number(obj.value);
if(kind==='minutes')obj.value=Number(obj.value);
if(kind==='goals')obj.done=false;
state[kind].push(obj);if(kind==='learning')rebuildLearningTime();save();
}
function exportData(){const blob=new Blob([JSON.stringify({app:'LEITH V4.1',...state},null,2)],{type:'application/json'});const link=document.createElement('a');link.href=URL.createObjectURL(blob);link.download=`LEITH-private-backup-${todayKey()}.json`;link.click();setTimeout(()=>URL.revokeObjectURL(link.href),2000)}
async function importData(e){const file=e.target.files?.[0];e.target.value='';if(!file)return;try{const data=JSON.parse(await file.text());if(data.version!==4||!Array.isArray(data.tasks)||!Array.isArray(data.transactions)){alert('الملف ده مش نسخة LEITH 4.0 متوافقة. لم يتم تغيير بياناتك.');return}if(!confirm('استيراد النسخة هيستبدل بيانات LEITH 4.0 الحالية. تكمل؟'))return;localStorage.setItem(KEY,JSON.stringify(data));state=load();navigate('home');syncOnLocalSave();alert('تم استيراد النسخة بنجاح')}catch(err){alert('تعذر قراءة ملف النسخة الاحتياطية')}}
document.addEventListener('DOMContentLoaded',()=>{init();syncInit()});


/* LEITH V4.2 Cloud sync — isolated from all existing department logic.
   Requires Supabase Auth + user-owned JSON row with RLS; no service_role key. */
const SYNC_CONFIG_KEY='leith_sync_config_v42';
// Public project configuration (not a secret key). Private session data stays in the browser.
const LEITH_DEFAULT_SUPABASE = {url:'https://lnwkjmqjmixzrtfeigqk.supabase.co', key:'sb_publishable_h92segdUgSD7nLQZbGf_2g_6tQsx7X6'};
let sb=null,syncUser=null,knownRevision=null,syncEnabled=false,syncDirty=false,syncApplying=false,syncBusy=false,syncTimer=null,syncPoll=null;
let syncLibPromise=null;
const syncRevKey=()=>syncUser?'leith_sync_rev_'+syncUser.id:'';
const syncPendingKey=()=>syncUser?'leith_sync_pending_'+syncUser.id:'';
function syncRemember(){if(!syncUser)return;if(knownRevision)localStorage.setItem(syncRevKey(),knownRevision);if(syncDirty)localStorage.setItem(syncPendingKey(),'1');else localStorage.removeItem(syncPendingKey())}
function syncMessage(message,kind=''){const el=$('syncMessage');if(el){el.textContent=message;el.className='sync-message '+kind}}
function syncBadge(label){const el=$('syncBadge');if(el)el.innerHTML='<b></b> '+escapeHtml(label)}
function syncOpen(){ $('syncShade').hidden=false;$('syncPanel').hidden=false;syncDisplay() }
function syncClose(){ $('syncShade').hidden=true;$('syncPanel').hidden=true }
function syncDisplay(){if(!$('syncPanel'))return; $('syncSetup').hidden=!!sb;$('syncLogin').hidden=!sb||!!syncUser;$('syncControls').hidden=!sb||!syncUser;if(syncUser)$('syncAccount').textContent='الحساب المتصل: '+(syncUser.email||syncUser.id)}
function syncConfig(){try{return JSON.parse(localStorage.getItem(SYNC_CONFIG_KEY)||'null')}catch{return null}}
function syncInit(){
 $('syncBtn').onclick=syncOpen;$('syncClose').onclick=syncClose;$('syncShade').onclick=syncClose;
 $('syncConnect').onclick=()=>syncConnect($('syncUrl').value.trim(),$('syncKey').value.trim(),true);
 $('syncSendOtp').onclick=syncSendOtp;$('syncVerifyOtp').onclick=syncVerifyOtp;
 $('syncUpload').onclick=syncUploadChosen;$('syncDownload').onclick=syncDownloadChosen;$('syncRefresh').onclick=syncCheckRemote;$('syncLogout').onclick=syncLogout;
 const cfg=syncConfig()||LEITH_DEFAULT_SUPABASE;
 if(cfg){$('syncUrl').value=cfg.url;$('syncKey').value=cfg.key;syncConnect(cfg.url,cfg.key,false)}
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&syncEnabled&&!syncDirty)syncCheckRemote(true)});
}
async function syncLoadLibrary(){if(window.supabase?.createClient)return; if(syncLibPromise)return syncLibPromise;
 syncLibPromise=new Promise((resolve,reject)=>{const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.min.js';s.onload=()=>window.supabase?.createClient?resolve():reject(new Error('تعذر تحميل مكتبة Supabase'));s.onerror=()=>reject(new Error('تعذر الوصول لمكتبة Supabase — تحقق من الإنترنت'));document.head.appendChild(s)}).catch(e=>{syncLibPromise=null;throw e});return syncLibPromise}
async function syncConnect(url,key,persist){
 if(!/^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(url)||!key||/service_role|sb_secret_/i.test(key)){syncMessage('أدخل رابط مشروع Supabase الصحيح ومفتاح publishable أو anon العام فقط.','warning');syncOpen();return}
 try{await syncLoadLibrary();sb=window.supabase.createClient(url,key,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true,storageKey:'leith-supabase-auth-'+url.split('/')[2]}});
  if(persist)localStorage.setItem(SYNC_CONFIG_KEY,JSON.stringify({url,key}));
  const {data,error}=await sb.auth.getUser();if(error&&error.name!=='AuthSessionMissingError')throw error;syncUser=data?.user||null;syncEnabled=false;knownRevision=syncUser?localStorage.getItem(syncRevKey()):null;syncDirty=!!(syncUser&&localStorage.getItem(syncPendingKey()));syncDisplay();
  if(syncUser){if(knownRevision&&!syncDirty){syncEnabled=true;syncBadge('CLOUD / فحص التحديثات');syncStartPoll();syncCheckRemote(true)}else{syncBadge('CLOUD / يحتاج اختيار نسخة');syncMessage(syncDirty?'فيه تغييرات محلية لم تُرفع بعد. اختار رفع الجهاز أو تنزيل السحابة بعد أخذ نسخة احتياطية.':'الحساب متصل. اختار رفع البيانات المحلية أو تنزيل البيانات السحابية أولًا.')}}else{syncBadge('LOCAL MODE');syncMessage('المشروع متصل. سجل دخولك بالإيميل لإكمال المزامنة.')} 
 }catch(e){sb=null;syncUser=null;syncDisplay();syncMessage('تعذر الربط: '+e.message,'warning')}
}
async function syncSendOtp(){if(!sb)return;const email=$('syncEmail').value.trim();if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)){syncMessage('اكتب إيميل صحيح.','warning');return}try{const {error}=await sb.auth.signInWithOtp({email,options:{shouldCreateUser:true}});if(error)throw error;syncMessage('أرسلنا رمز على الإيميل. لو وصل رابط بدل رمز، راجع قالب Email OTP في إعدادات Supabase.','success')}catch(e){syncMessage(e.message,'warning')}}
async function syncVerifyOtp(){if(!sb)return;const email=$('syncEmail').value.trim(),token=$('syncOtp').value.trim();if(!email||!/^\d{6,8}$/.test(token)){syncMessage('أدخل الإيميل ورمز التأكيد الصحيح.','warning');return}try{const {data,error}=await sb.auth.verifyOtp({email,token,type:'email'});if(error)throw error;syncUser=data.user;knownRevision=localStorage.getItem(syncRevKey());syncDirty=!!localStorage.getItem(syncPendingKey());syncEnabled=false;syncDisplay();syncBadge('CLOUD / اختيار النسخة');syncMessage('تم تسجيل الدخول. اختار نسخة البيانات الأولى: من هذا الجهاز أو من السحابة.','success')}catch(e){syncMessage('تعذر تأكيد الرمز: '+e.message,'warning')}}
async function syncRead(){const {data,error}=await sb.from('leith_state').select('payload,revision,updated_at').eq('user_id',syncUser.id).maybeSingle();if(error)throw error;return data}
function syncAcceptRemote(row){if(!row?.payload||row.payload.version!==4||!Array.isArray(row.payload.transactions)||!Array.isArray(row.payload.goals))throw new Error('بيانات السحابة غير متوافقة مع LEITH V4');syncApplying=true;try{state={...defaultState(),...row.payload};localStorage.setItem(KEY,JSON.stringify(state));knownRevision=row.revision;syncDirty=false;syncEnabled=true;syncRemember();navigate(route);syncBadge('CLOUD / متزامن');syncMessage('تم تنزيل بيانات السحابة وتفعيل المزامنة التلقائية.','success');syncStartPoll()}finally{syncApplying=false}}
function syncStartPoll(){if(syncPoll)clearInterval(syncPoll);syncPoll=setInterval(()=>{if(syncEnabled&&!syncDirty&&!syncBusy&&!document.hidden)syncCheckRemote(true)},30000)}
function syncOnLocalSave(){if(syncApplying||!syncEnabled||!syncUser)return;syncDirty=true;syncRemember();syncBadge('CLOUD / قيد الحفظ');clearTimeout(syncTimer);syncTimer=setTimeout(()=>syncPush(false),1500)}
async function syncPush(force){if(!sb||!syncUser||syncBusy)return;syncBusy=true;clearTimeout(syncTimer);try{
 const rev=crypto.randomUUID(),payload=JSON.parse(JSON.stringify(state));let result;
 if(knownRevision===null){const existing=await syncRead();if(existing&&!force){syncEnabled=false;syncMessage('توجد بيانات في السحابة. اختر النسخة التي تريد الاحتفاظ بها من نافذة المزامنة.','warning');syncBadge('CLOUD / تعارض');syncOpen();return}
  if(existing&&force){result=await sb.from('leith_state').update({payload,revision:rev,updated_at:new Date().toISOString()}).eq('user_id',syncUser.id).eq('revision',existing.revision).select('revision')}
  else result=await sb.from('leith_state').insert({user_id:syncUser.id,payload,revision:rev}).select('revision')
 }else{result=await sb.from('leith_state').update({payload,revision:rev,updated_at:new Date().toISOString()}).eq('user_id',syncUser.id).eq('revision',knownRevision).select('revision')}
 if(result.error)throw result.error;
 if(!result.data?.length){syncEnabled=false;syncBadge('CLOUD / تعارض');syncMessage('تغيرت بيانات السحابة من جهاز آخر. بياناتك المحلية محفوظة، اختر رفعها أو تنزيل السحابة يدويًا.','warning');syncOpen();return}
 knownRevision=rev;syncDirty=(JSON.stringify(state)!==JSON.stringify(payload));syncEnabled=true;syncRemember();syncBadge(syncDirty?'CLOUD / يوجد تعديل جديد':'CLOUD / متزامن');if(syncDirty)syncTimer=setTimeout(()=>syncPush(false),1500);syncMessage('آخر مزامنة ناجحة: '+new Date().toLocaleTimeString('ar-EG'),'success');syncStartPoll();
 }catch(e){syncRemember();syncBadge('CLOUD / غير متصل');syncMessage('تعذر حفظ السحابة: '+e.message+' — بيانات الجهاز لم تُحذف.','warning')}finally{syncBusy=false}}
async function syncUploadChosen(){if(!sb||!syncUser||syncBusy)return;try{const row=await syncRead();if(row&&!confirm('تحذير: ده هيستبدل بيانات السحابة بنسخة هذا الجهاز. يفضّل تصدير نسخة احتياطية أولًا. موافق؟'))return;
 if(row){knownRevision=row.revision;syncEnabled=true;syncDirty=true;await syncPush(false)}else{knownRevision=null;syncEnabled=true;syncDirty=true;await syncPush(false)}
 }catch(e){syncMessage('تعذر قراءة بيانات السحابة: '+e.message,'warning')}}
async function syncDownloadChosen(){if(!sb||!syncUser||syncBusy)return;try{const row=await syncRead();if(!row){syncMessage('لا توجد نسخة على السحابة بعد. ارفع نسخة هذا الجهاز أولًا.','warning');return}if(!confirm('هيتم استبدال بيانات هذا الجهاز ببيانات السحابة. صدّر نسخة احتياطية لو محتاج. هل توافق؟'))return;syncAcceptRemote(row)}catch(e){syncMessage('تعذر تنزيل بيانات السحابة: '+e.message,'warning')}}
async function syncCheckRemote(silent=false){if(!sb||!syncUser||syncBusy)return;try{const row=await syncRead();if(!row){if(!silent)syncMessage('السحابة لسه فاضية. ارفع بيانات الجهاز لتبدأ المزامنة.');return}if(knownRevision&&row.revision===knownRevision){if(!silent)syncMessage('بيانات الجهاز والسحابة متطابقة.','success');return}if(syncDirty){syncEnabled=false;syncBadge('CLOUD / تعارض');syncMessage('فيه تعديلات مختلفة على الجهاز والسحابة. اختار النسخة اللي هتحتفظ بيها.','warning');if(silent)syncOpen();return}if(syncEnabled){syncAcceptRemote(row)}else if(!silent){syncMessage('موجودة نسخة على السحابة بتاريخ '+row.updated_at+'. اختار تنزيلها أو رفع جهازك.')}}catch(e){if(!silent)syncMessage('فشل فحص السحابة: '+e.message,'warning')}}
async function syncLogout(){clearTimeout(syncTimer);if(syncPoll)clearInterval(syncPoll);syncEnabled=false;syncDirty=false;knownRevision=null;if(sb)await sb.auth.signOut();syncUser=null;syncBadge('LOCAL MODE');syncDisplay();syncMessage('تم تسجيل الخروج من السحابة. بيانات الجهاز موجودة كما هي.','success')}
