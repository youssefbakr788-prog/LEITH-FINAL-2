/* LEITH CLEAN V1 — standalone, private-by-default local application.
   No account tokens, secret keys, tracking, or external integrations.
   GitHub Pages serves static files; a local PIN is NOT authentication. */
(() => {
  'use strict';
  const KEY = 'leith_heritage_v4_state';
  const UNLOCK_KEY = 'leith_heritage_v4_unlocked';
  const VERSION = 4;
  const $ = id => document.getElementById(id);
  const esc = input => String(input ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const today = () => { const d = new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; };
  const fmtMoney = n => new Intl.NumberFormat('ar-EG',{maximumFractionDigits:2}).format(Number(n)||0)+' ج.م';
  const fmtNumber = n => new Intl.NumberFormat('ar-EG',{maximumFractionDigits:1}).format(Number(n)||0);
  const depNames = {noor:'NOOR',rizq:'RIZQ',idris:'IDRIS',atlas:'ATLAS',general:'عام'};
  const surahNames = ['النبأ','النازعات','عبس','التكوير','الانفطار','المطففين','الانشقاق','البروج','الطارق','الأعلى','الغاشية','الفجر','البلد','الشمس','الليل','الضحى','الشرح','التين','العلق','القدر','البينة','الزلزلة','العاديات','القارعة','التكاثر','العصر','الهمزة','الفيل','قريش','الماعون','الكوثر','الكافرون','النصر','المسد','الإخلاص','الفلق','الناس'];
  const prayers = ['الفجر','الظهر','العصر','المغرب','العشاء'];
  const adhkar = ['أذكار الصباح','أذكار المساء','أذكار النوم'];
  const atlasHabits = ['شرب مياه كفاية','التحرك أو المشي','وجبات متوازنة','النوم والراحة','متابعة التمرين أو الاستشفاء','صلاة وأذكار اليوم','مذاكرة أو تعلّم'];
  const workouts = [
    {day:'السبت',title:'قوة الجسم بالكامل',detail:'سكوات بوزن الجسم + ضغط مائل + سحب مطاط + مشي 20 دقيقة.'},
    {day:'الأحد',title:'تحمّل ومشي',detail:'مشي سريع 25–35 دقيقة + إطالات خفيفة.'},
    {day:'الاثنين',title:'قوة الجزء العلوي',detail:'ضغط مناسب + سحب + كتف خفيف + تمارين كور.'},
    {day:'الثلاثاء',title:'استشفاء نشط',detail:'مشي خفيف 20 دقيقة وتمارين حركة.'},
    {day:'الأربعاء',title:'قوة الجزء السفلي',detail:'سكوات مناسب + صعود درجة + جسر الحوض + سمانة.'},
    {day:'الخميس',title:'تحمل تدريجي',detail:'مشي متدرج أو عجلة 30 دقيقة حسب القدرة.'},
    {day:'الجمعة',title:'راحة وتقييم',detail:'نوم كفاية، متابعة الإجهاد، ومراجعة الأسبوع.'}
  ];
  const base = () => ({version:VERSION,tasks:[],goals:[],focus:[],surahs:[],faithDays:{},noorNote:'',transactions:[],monthlyBudget:0,envelopes:{savings:0,personal:0,future:0},projects:[],courses:[],idrisNote:'',atlasDays:{},lifeRatings:{faith:0,body:0,mind:0,skills:0,career:0,money:0,balance:0},weeklyReviews:[],bodyComposition:{},sentinel:{}});
  const uid = () => typeof crypto!=='undefined'&&crypto.randomUUID ? crypto.randomUUID() : `id_${Date.now()}_${Math.random().toString(36).slice(2)}`;
  let state = base(), taskFilter='open', currentRoute='leith', atlasSelected=today(), toastTimer, focusTimerInterval=null, focusTimerEnd=null, timerLength=25*60, timerRemaining=timerLength, lastSavedGood=true;
  let unreadableState=false;
  function normalize(data){
    if(!data||typeof data!=='object'||Array.isArray(data)||![1,4].includes(data.version)) throw Error('ملف البيانات ليس من نسخة LEITH المدعومة');
    const d=base();
    for(const k of ['tasks','goals','focus','surahs','transactions','projects','courses']) if(Array.isArray(data[k])) d[k]=data[k].slice(0,10000);
    for(const k of ['faithDays','atlasDays']) if(data[k]&&typeof data[k]==='object'&&!Array.isArray(data[k])) d[k]=data[k];
    for(const k of ['noorNote','idrisNote']) if(typeof data[k]==='string') d[k]=data[k].slice(0,30000);
    if(Number.isFinite(Number(data.monthlyBudget))) d.monthlyBudget=Math.max(0,Number(data.monthlyBudget));
    if(data.envelopes&&typeof data.envelopes==='object') for(const k of Object.keys(d.envelopes)) d.envelopes[k]=Math.max(0,Number(data.envelopes[k])||0);
    if(data.lifeRatings&&typeof data.lifeRatings==='object'&&!Array.isArray(data.lifeRatings))for(const k of Object.keys(d.lifeRatings))d.lifeRatings[k]=Math.max(0,Math.min(10,Math.round(Number(data.lifeRatings[k])||0)));
    if(Array.isArray(data.weeklyReviews))d.weeklyReviews=data.weeklyReviews.slice(-100).filter(x=>x&&typeof x.win==='string'&&typeof x.improve==='string').map(x=>({date:String(x.date||'').slice(0,10),win:x.win.slice(0,500),improve:x.improve.slice(0,500)}));
    if(data.bodyComposition && typeof data.bodyComposition==='object' && !Array.isArray(data.bodyComposition)) d.bodyComposition=data.bodyComposition;
    if(data.sentinel && typeof data.sentinel==='object' && !Array.isArray(data.sentinel)) d.sentinel=data.sentinel;
    d.version=VERSION;
    d.surahs=d.surahs.filter(x=>Number.isInteger(x)&&x>=78&&x<=114);
    return d;
  }
  function migrateCorporationLegacy(legacy){
    const out=base();
    if(!legacy || legacy.version!==1 || !Array.isArray(legacy.time) || !Array.isArray(legacy.habits))return null;
    const sanitizeId = (x,i) => typeof x?.id==='string'&&x.id.length<150?x.id:'old_'+i+'_'+Math.random().toString(36).slice(2);
    out.tasks=(Array.isArray(legacy.tasks)?legacy.tasks:[]).filter(x=>x&&typeof x.title==='string').map((x,i)=>({id:sanitizeId(x,i),title:x.title.slice(0,120),dept:['noor','rizq','idris','atlas','general'].includes(x.dept)?x.dept:'general',done:!!x.done,created:/^\d{4}-\d{2}-\d{2}$/.test(x.date||'')?x.date:today()}));
    out.goals=(Array.isArray(legacy.goals)?legacy.goals:[]).filter(x=>x&&typeof x.title==='string'&&Number(x.target)>0).map((x,i)=>({id:sanitizeId(x,i),title:x.title.slice(0,120),target:Number(x.target),current:Number(x.current)||0,dept:typeof x.dept==='string'?x.dept:'general'}));
    out.focus=(Array.isArray(legacy.time)?legacy.time:[]).filter(x=>x&&Number(x.minutes)>0).map((x,i)=>({id:sanitizeId(x,i),title:(x.note||x.dept||'وقت مسجل').toString().slice(0,70),minutes:Number(x.minutes),date:/^\d{4}-\d{2}-\d{2}$/.test(x.date||'')?x.date:today()}));
    const priorStudy=(Array.isArray(legacy.study)?legacy.study:[]).filter(x=>x&&Number(x.minutes)>0).map((x,i)=>({id:'study_'+sanitizeId(x,i),title:(x.note||x.track||'مذاكرة').toString().slice(0,70),minutes:Number(x.minutes),date:/^\d{4}-\d{2}-\d{2}$/.test(x.date||'')?x.date:today()}));
    out.focus.push(...priorStudy);
    out.transactions=(Array.isArray(legacy.finance)?legacy.finance:[]).filter(x=>x&&Number(x.amount)>0).map((x,i)=>({id:sanitizeId(x,i),type:x.type==='income'?'income':'expense',amount:Number(x.amount),category:x.type==='saving'?'ادخار':'عام',note:(x.note||'').toString().slice(0,180),date:/^\d{4}-\d{2}-\d{2}$/.test(x.date||'')?x.date:today()}));
    out.projects=(Array.isArray(legacy.projects)?legacy.projects:[]).filter(x=>x&&typeof (x.title||x.name)==='string').map((x,i)=>({id:sanitizeId(x,i),title:(x.title||x.name).slice(0,110),done:!!x.done}));
    const entries={};
    for(const r of (Array.isArray(legacy.body)?legacy.body:[]))if(r&&/^\d{4}-\d{2}-\d{2}$/.test(r.date||'')&&Number(r.bodyWeight)>0){entries[r.date]??={};entries[r.date].weight=Number(r.bodyWeight)}
    for(const r of (Array.isArray(legacy.water)?legacy.water:[]))if(r&&/^\d{4}-\d{2}-\d{2}$/.test(r.date||'')&&Number(r.amount)>0){entries[r.date]??={};entries[r.date].water=Math.round(((entries[r.date].water||0)+Number(r.amount)/1000)*100)/100}
    for(const [d,h] of Object.entries(legacy.sleep||{}))if(/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number(h)>=0&&Number(h)<=24){entries[d]??={};entries[d].sleep=Number(h)}
    for(const [d,complete] of Object.entries(legacy.finished||{}))if(/^\d{4}-\d{2}-\d{2}$/.test(d)&&complete){entries[d]??={};entries[d].habits=[4]}
    for(const [d,obj] of Object.entries(legacy.habitChecks||{}))if(/^\d{4}-\d{2}-\d{2}$/.test(d)&&obj&&typeof obj==='object'){entries[d]??={};entries[d].habits=entries[d].habits||[];if(obj['مذاكرة'])entries[d].habits.push(6);}
    for(const [d,entry] of Object.entries(entries))out.atlasDays[d]={weight:entry.weight??'',water:entry.water??'',sleep:entry.sleep??'',walk:'',note:'',habits:[...new Set(entry.habits||[])]};
    for(const [d,record] of Object.entries(legacy.prayers||{}))if(/^\d{4}-\d{2}-\d{2}$/.test(d)&&record&&typeof record==='object'){out.faithDays[d]??={prayers:[],adhkar:[]};out.faithDays[d].prayers=['الفجر','الظهر','العصر','المغرب','العشاء'].filter(x=>record[x]);}
    for(const [d,record] of Object.entries(legacy.faith||{}))if(/^\d{4}-\d{2}-\d{2}$/.test(d)&&record&&typeof record==='object'){out.faithDays[d]??={prayers:[],adhkar:[]};out.faithDays[d].adhkar=['أذكار الصباح','أذكار المساء'].filter(x=>record[x]);}
    return out;
  }
  function load(){try {
    const raw=localStorage.getItem(KEY);
    if(raw){state=normalize(JSON.parse(raw));return;}
    // Brand new independent V4 state. No silent legacy migration.
  }catch(err){console.warn('LEITH state load:',err);lastSavedGood=false;unreadableState=true;showToast('تعذر قراءة بعض البيانات المحفوظة. لم يتم حذفها.');}}
  function persist(){try{if(unreadableState)throw Error('Original data unreadable; refusing overwrite');localStorage.setItem(KEY,JSON.stringify(state));lastSavedGood=true;$('storageStatus').textContent='● محفوظ محليًا';$('cloudBadge').innerHTML='<i></i> LOCAL / محفوظ';window.dispatchEvent(new Event('leith:local-changed'));return true;}catch(err){lastSavedGood=false;$('storageStatus').textContent='⚠ الحفظ متوقف';$('cloudBadge').textContent='⚠ الحفظ متوقف';showToast('تعذر الحفظ على الجهاز. صدّر نسخة بيانات وتحقق من مساحة المتصفح.');console.warn(err);return false;}}
  function saveAndRender(...views){
    const saved=persist();
    // Defer DOM replacement until the current checkbox/change/blur event completes.
    setTimeout(()=>{if(!views.length)renderAll();else {const unique=new Set([...views,'dashboard']);unique.forEach(v=>render[v]?.());window.dispatchEvent(new Event('leith:v4-render'));}},0);
    return saved;
  }
  function showToast(message){const t=$('toast');t.textContent=message;t.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.hidden=true,4500);}
  function confirmAction(title,desc){return new Promise(resolve=>{const dlg=$('confirmDialog');if(!dlg||!dlg.showModal){resolve(window.confirm(desc));return;} $('confirmTitle').textContent=title;$('confirmDesc').textContent=desc;dlg.showModal();dlg.addEventListener('close',()=>resolve(dlg.returnValue==='confirm'),{once:true});});}
  const num = v => {const n=Number(v);return Number.isFinite(n)?n:0;};
  const clampPct = x => Math.max(0,Math.min(100,Number(x)||0));
  const dateText = date => {try{return new Date(date+'T12:00:00').toLocaleDateString('ar-EG',{day:'numeric',month:'short'});}catch{return date;}};
  const getFaith = day => {if(!state.faithDays[day])state.faithDays[day]={prayers:[],adhkar:[]};return state.faithDays[day];};
  const getAtlas = day => state.atlasDays[day]||{weight:'',water:'',sleep:'',walk:'',note:'',habits:[]};
  let atlasMonthAnchor=today().slice(0,7);
  function monthOffset(ym,delta){const [y,m]=ym.split('-').map(Number);const d=new Date(y,m-1+delta,1);return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`;}
  function renderAtlasMonth(){const [year,month]=atlasMonthAnchor.split('-').map(Number);const first=new Date(year,month-1,1);const days=new Date(year,month,0).getDate();const offset=(first.getDay()+1)%7;const week=['السبت','الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة'];const out=week.map(d=>`<span class="month-weekday">${d}</span>`);for(let i=0;i<offset;i++)out.push('<span class="month-day empty" aria-hidden="true"></span>');let scored=0,tracked=0;for(let n=1;n<=days;n++){const date=`${atlasMonthAnchor}-${String(n).padStart(2,'0')}`;const doc=state.atlasDays[date];const count=Array.isArray(doc?.habits)?doc.habits.length:0;const percent=Math.round(count/atlasHabits.length*100);if(doc){scored+=percent;tracked++;}out.push(`<button type="button" class="month-day ${count>=5?'good':''}" data-atlas-day="${date}" aria-pressed="${date===atlasSelected}"><b>${n}</b><span class="day-progress">${count} / 7</span></button>`);}const grid=$('atlasMonthGrid');if(grid)grid.innerHTML=out.join('');$('monthLabel').textContent=first.toLocaleDateString('ar-EG',{month:'long',year:'numeric'});$('monthSummary').textContent=`أيام تمت متابعتها: ${tracked} من ${days} · متوسط إنجاز الأيام المسجلة: ${tracked?Math.round(scored/tracked):0}%`;}
  function listEmpty(msg){return `<div class="empty">${esc(msg)}</div>`;}
  function nav(route){if(!['leith','noor','rizq','idris','atlas'].includes(route))route='leith';currentRoute=route;document.body.dataset.department=route;document.querySelectorAll('[data-page]').forEach(s=>s.classList.toggle('active',s.dataset.page===route));document.querySelectorAll('.nav-link').forEach(s=>{const active=s.dataset.route===route;s.classList.toggle('active',active);if(active)s.setAttribute('aria-current','page');else s.removeAttribute('aria-current');});$('currentSection').textContent=route.toUpperCase();closeDrawer();document.title=`${route.toUpperCase()} — LEITH OS`;window.scrollTo({top:0,behavior:'instant'});}
  function closeDrawer(){$('sidebar').classList.remove('is-open');$('drawerScrim').hidden=true;$('menuBtn').setAttribute('aria-expanded','false');document.body.style.overflow='';}
  function openDrawer(){$('sidebar').classList.add('is-open');$('drawerScrim').hidden=false;$('menuBtn').setAttribute('aria-expanded','true');document.body.style.overflow='hidden';}
  function renderDashboard(){
    const t=today(), dayTasks=state.tasks.filter(x=>x.created===t), done=dayTasks.filter(x=>x.done).length;
    $('dashTasks').textContent=`${done} / ${dayTasks.length}`;
    $('dashPrayer').textContent=`${getFaith(t).prayers.length} / 5`;
    const money=state.transactions.reduce((n,x)=>n+(x.type==='income'?num(x.amount):-num(x.amount)),0);$('dashBalance').textContent=fmtMoney(money);
    $('dashAtlas').textContent=`${getAtlas(t).habits.length} / 7`;
    const minutes=state.focus.filter(x=>x.date===t).reduce((sum,x)=>sum+num(x.minutes),0);
    $('timeProgress').style.width=clampPct(minutes/1440*100)+'%';$('timeInfo').textContent=`${fmtNumber(minutes)} دقيقة تركيز مسجلة اليوم · ${fmtNumber(Math.max(0,1440-minutes))} دقيقة غير مسجلة`;
    $('focusList').innerHTML=state.focus.filter(x=>x.date===t).slice().reverse().slice(0,7).map(x=>`<div class="list-row"><div class="grow"><strong>${esc(x.title)}</strong><small>${esc(x.minutes)} دقيقة</small></div><button class="icon-delete" type="button" data-delete="focus" data-id="${esc(x.id)}" aria-label="حذف جلسة">×</button></div>`).join('')||listEmpty('لسه مفيش جلسات تركيز مسجلة.');
    $('taskOpenCount').textContent=`${state.tasks.filter(x=>!x.done).length} مفتوحة`;
    const arr=state.tasks.filter(x=>taskFilter==='all'||(taskFilter==='open'&&!x.done)||(taskFilter==='done'&&x.done)).slice().reverse();
    $('taskList').innerHTML=arr.length?arr.map(x=>`<div class="list-row ${x.done?'done':''}"><input type="checkbox" data-task-check="${esc(x.id)}" ${x.done?'checked':''} aria-label="إنجاز المهمة"><div class="grow"><strong>${esc(x.title)}</strong><small>${esc(depNames[x.dept]||'عام')} · ${dateText(x.created)}</small></div><button class="icon-delete" data-delete="tasks" data-id="${esc(x.id)}" type="button" aria-label="حذف المهمة">×</button></div>`).join(''):listEmpty('لا توجد مهام هنا. أضف أول مهمة وابدأ!');
    $('goalList').innerHTML=state.goals.length?state.goals.map(g=>{const p=clampPct(num(g.current)/Math.max(1,num(g.target))*100);return `<div class="goal-card"><div class="goal-card-head"><h4>${esc(g.title)}</h4><button type="button" class="icon-delete" data-delete="goals" data-id="${esc(g.id)}" aria-label="حذف الهدف">×</button></div><p>${esc(depNames[g.dept]||'عام')} · ${fmtNumber(g.current)} من ${fmtNumber(g.target)} (${Math.round(p)}%)</p><div class="progress-track"><span style="width:${p}%"></span></div><label class="field"><span>تعديل المنجز</span><input type="number" min="0" step="any" value="${num(g.current)}" data-goal-value="${esc(g.id)}" aria-label="تقدم الهدف"></label></div>`;}).join(''):listEmpty('أهدافك هتظهر هنا بمجرد إضافتها.');
  }
  function renderNoor(){
    const selected=new Set(state.surahs), count=selected.size, faith=getFaith(today());
    $('surahCount').textContent=count;$('surahProgress').style.width=(count/37*100)+'%';
    $('surahList').innerHTML=surahNames.map((name,i)=>{const n=78+i,yes=selected.has(n);return `<label class="surah-row ${yes?'checked':''}"><input type="checkbox" data-surah="${n}" ${yes?'checked':''}><strong>سورة ${esc(name)}</strong><small>${n}</small></label>`;}).join('');
    $('prayerCount').textContent=`${faith.prayers.length} / 5`;
    $('prayerList').innerHTML=prayers.map((name,i)=>`<label class="check-row ${faith.prayers.includes(name)?'done':''}"><input type="checkbox" data-prayer="${esc(name)}" ${faith.prayers.includes(name)?'checked':''}><strong>${esc(name)}</strong><span>صلاة ${i+1}</span></label>`).join('');
    $('adhkarList').innerHTML=adhkar.map(name=>`<label class="check-row ${faith.adhkar.includes(name)?'done':''}"><input type="checkbox" data-adhkar="${esc(name)}" ${faith.adhkar.includes(name)?'checked':''}><strong>${esc(name)}</strong><span>متابعة اليوم</span></label>`).join('');
    if(document.activeElement!==$('noorNote')) $('noorNote').value=state.noorNote;
  }
  function renderRizq(){
    const transactions=state.transactions;
    const income=transactions.filter(x=>x.type==='income').reduce((s,x)=>s+num(x.amount),0);
    const expense=transactions.filter(x=>x.type==='expense').reduce((s,x)=>s+num(x.amount),0);
    const month=today().slice(0,7),monthlySpent=transactions.filter(x=>x.type==='expense'&&String(x.date).slice(0,7)===month).reduce((s,x)=>s+num(x.amount),0);
    $('rizqIncome').textContent=fmtMoney(income);$('rizqExpense').textContent=fmtMoney(expense);$('rizqBalance').textContent=fmtMoney(income-expense);
    $('rizqBudgetRemaining').textContent=state.monthlyBudget>0?fmtMoney(state.monthlyBudget-monthlySpent):'—';
    $('budgetText').textContent=state.monthlyBudget>0?`صرفت ${fmtMoney(monthlySpent)} من ${fmtMoney(state.monthlyBudget)} خلال الشهر الحالي.`:'حدد ميزانية شهرية لمتابعة الصرف.';
    $('budgetProgress').style.width=state.monthlyBudget>0?clampPct(monthlySpent/state.monthlyBudget*100)+'%':'0%';
    $('txCount').textContent=`${transactions.length} معاملة`;
    $('transactionList').innerHTML=transactions.length?transactions.slice().sort((a,b)=>String(b.date).localeCompare(String(a.date))).slice(0,40).map(x=>`<div class="list-row"><div class="grow"><strong>${esc(x.note||x.category)}</strong><small>${esc(x.category)} · ${dateText(x.date)}</small></div><strong class="transaction-money ${x.type==='income'?'income':'expense'}">${x.type==='income'?'+':'−'}${fmtMoney(x.amount)}</strong><button class="icon-delete" data-delete="transactions" data-id="${esc(x.id)}" type="button" aria-label="حذف معاملة">×</button></div>`).join(''):listEmpty('مفيش معاملات لسه. سجّل أول دخل أو مصروف.');
    $('projectList').innerHTML=state.projects.length?state.projects.map(x=>`<div class="list-row ${x.done?'done':''}"><input type="checkbox" data-project-check="${esc(x.id)}" ${x.done?'checked':''} aria-label="إنجاز المشروع"><div class="grow"><strong>${esc(x.title)}</strong><small>${x.done?'مكتمل':'جاري التخطيط'}</small></div><button class="icon-delete" data-delete="projects" data-id="${esc(x.id)}" type="button" aria-label="حذف المشروع">×</button></div>`).join(''):listEmpty('اكتب أول مشروع أو فكرة حابب تشتغل عليها.');
    if(document.activeElement!==$('monthlyBudget'))$('monthlyBudget').value=state.monthlyBudget||'';
    document.querySelectorAll('[data-envelope]').forEach(el=>{if(document.activeElement!==el)el.value=state.envelopes[el.dataset.envelope]||'';});
  }
  function renderIdris(){
    $('courseList').innerHTML=state.courses.length?state.courses.map(x=>`<div class="list-row"><div class="grow"><strong>${esc(x.title)}</strong><small>${clampPct(x.progress)}% مكتمل</small><div class="progress-track"><span style="width:${clampPct(x.progress)}%"></span></div></div><div class="course-progress"><input data-course-progress="${esc(x.id)}" min="0" max="100" step="5" type="number" value="${clampPct(x.progress)}" aria-label="نسبة إنجاز الكورس"><button class="icon-delete" data-delete="courses" data-id="${esc(x.id)}" type="button" aria-label="حذف الكورس">×</button></div></div>`).join(''):listEmpty('أضف مهارة أو كورس عشان تبدأ متابعة التعلم.');
    if(document.activeElement!==$('idrisNote'))$('idrisNote').value=state.idrisNote;
  }
  function renderAtlas(){
    const t=today(), current=getAtlas(t), selected=getAtlas(atlasSelected);
    const records=Object.entries(state.atlasDays).filter(([,v])=>v.weight!==''&&v.weight!=null&&num(v.weight)>0).sort(([a],[b])=>b.localeCompare(a));
    $('atlasWeight').textContent=records.length?`${fmtNumber(records[0][1].weight)} كجم`:'—';
    $('atlasWater').textContent=`${fmtNumber(current.water)} لتر`;
    $('atlasSleep').textContent=current.sleep!==''&&current.sleep!=null?`${fmtNumber(current.sleep)} ساعة`:'—';
    $('atlasScore').textContent=`${(current.habits||[]).length} / 7`;
    $('atlasHabitsCount').textContent=`${(selected.habits||[]).length} / 7`;
    $('atlasHabitList').innerHTML=atlasHabits.map((name,i)=>`<label class="check-row ${(selected.habits||[]).includes(i)?'done':''}"><input type="checkbox" data-atlas-habit="${i}" ${(selected.habits||[]).includes(i)?'checked':''}><strong>${esc(name)}</strong><span>اليوم ${i+1}</span></label>`).join('');
    $('atlasDate').value=atlasSelected;
    const fields={atlasWeightInput:'weight',atlasNoteInput:'note'};
    for(const [id,key] of Object.entries(fields))if(document.activeElement!==$(id))$(id).value=selected[key]??'';
    const dayOfWeek=new Date(t+'T12:00:00').getDay();
    renderAtlasMonth();
    $('workoutGrid').innerHTML=workouts.map((w,i)=>`<div class="workout-day ${dayOfWeek===((i+6)%7)?'today':''}"><small>DAY 0${i+1}</small><h4>${esc(w.day)} · ${esc(w.title)}</h4><p>${esc(w.detail)}</p></div>`).join('');
  }
  const render={dashboard:renderDashboard,noor:renderNoor,rizq:renderRizq,idris:renderIdris,atlas:renderAtlas};
  function renderAll(){renderDashboard();renderNoor();renderRizq();renderIdris();renderAtlas();window.dispatchEvent(new Event('leith:v4-render'));}
  function submitForm(id,fn){$(id).addEventListener('submit',e=>{e.preventDefault();try{fn(e.currentTarget);}catch(err){console.error(err);showToast('حصل خطأ أثناء حفظ العملية.');}});}
  function setupActions(){
    submitForm('taskForm',form=>{const title=$('taskName').value.trim();if(!title)return;state.tasks.push({id:uid(),title,dept:$('taskDept').value,done:false,created:today()});form.reset();saveAndRender();showToast('✓ اتضافت المهمة بنجاح');});
    $('quickTaskBtn').addEventListener('click',()=>{$('taskName').focus();$('taskName').scrollIntoView({behavior:'smooth',block:'center'});});
    $('taskFilters').addEventListener('click',e=>{const button=e.target.closest('[data-task-filter]');if(!button)return;taskFilter=button.dataset.taskFilter;document.querySelectorAll('[data-task-filter]').forEach(x=>x.classList.toggle('selected',x===button));renderDashboard();});
    submitForm('focusForm',form=>{const title=$('focusTitle').value.trim(),minutes=num($('focusMinutes').value);if(!title||minutes<1||minutes>1440)return;state.focus.push({id:uid(),title,minutes,date:today()});$('focusTitle').value='';saveAndRender('dashboard');showToast('✓ اتسجّلت جلسة التركيز');});
    submitForm('goalForm',form=>{const title=$('goalName').value.trim(),target=num($('goalTarget').value),current=num($('goalCurrent').value);if(!title||target<=0||current<0)return;state.goals.push({id:uid(),title,target,current,dept:$('goalDept').value});form.reset();$('goalCurrent').value=0;saveAndRender('dashboard');showToast('✓ اتضاف الهدف');});
    submitForm('transactionForm',form=>{const amount=num($('txAmount').value),note=$('txNote').value.trim();if(amount<=0||!$('txDate').value)return;state.transactions.push({id:uid(),type:$('txType').value,amount,category:$('txCategory').value,note,date:$('txDate').value});form.reset();$('txDate').value=today();saveAndRender('rizq');showToast('✓ تم تسجيل المعاملة');});
    $('monthlyBudget').addEventListener('change',e=>{state.monthlyBudget=Math.max(0,num(e.target.value));saveAndRender('rizq');});
    document.querySelectorAll('[data-envelope]').forEach(el=>el.addEventListener('change',e=>{state.envelopes[e.target.dataset.envelope]=Math.max(0,num(e.target.value));saveAndRender('rizq');}));
    submitForm('projectForm',form=>{const title=$('projectName').value.trim();if(!title)return;state.projects.push({id:uid(),title,done:false});form.reset();saveAndRender('rizq');showToast('✓ اتضاف المشروع');});
    submitForm('courseForm',form=>{const title=$('courseName').value.trim();if(!title)return;state.courses.push({id:uid(),title,progress:0});form.reset();saveAndRender('idris');showToast('✓ اتضاف الكورس');});
    $('atlasDate').addEventListener('change',e=>{if(!/^\d{4}-\d{2}-\d{2}$/.test(e.target.value)||e.target.value>today()){e.target.value=atlasSelected;return;}atlasSelected=e.target.value;atlasMonthAnchor=atlasSelected.slice(0,7);renderAtlas();window.dispatchEvent(new Event('leith:atlas-date'));});
    $('monthBack').addEventListener('click',()=>{atlasMonthAnchor=monthOffset(atlasMonthAnchor,-1);renderAtlasMonth();});
    $('monthNext').addEventListener('click',()=>{atlasMonthAnchor=monthOffset(atlasMonthAnchor,1);renderAtlasMonth();});
    $('atlasMonthGrid').addEventListener('click',e=>{const b=e.target.closest('[data-atlas-day]');if(!b||b.dataset.atlasDay>today())return;atlasSelected=b.dataset.atlasDay;renderAtlas();window.dispatchEvent(new Event('leith:atlas-date'));});
    submitForm('atlasForm',()=>{const data=getAtlas(atlasSelected);const inputs={weight:'atlasWeightInput',note:'atlasNoteInput'};const out={...data,habits:[...(data.habits||[])]};for(const [key,id] of Object.entries(inputs))out[key]=key==='note'?$(id).value.trim():$(id).value===''?'':num($(id).value);state.atlasDays[atlasSelected]=out;saveAndRender('atlas');showToast('✓ اتسجل يومك في ATLAS');});
    document.querySelectorAll('[data-autosave-note]').forEach(el=>el.addEventListener('input',()=>{state[el.dataset.autosaveNote==='noor'?'noorNote':'idrisNote']=el.value;persist();}));
    document.addEventListener('change',e=>{
      const el=e.target;
      if(el.matches('[data-task-check]')){const x=state.tasks.find(t=>t.id===el.dataset.taskCheck);if(x){x.done=el.checked;saveAndRender('dashboard');}}
      if(el.matches('[data-project-check]')){const x=state.projects.find(t=>t.id===el.dataset.projectCheck);if(x){x.done=el.checked;saveAndRender('rizq');}}
      if(el.matches('[data-goal-value]')){const x=state.goals.find(t=>t.id===el.dataset.goalValue);if(x){x.current=Math.max(0,num(el.value));saveAndRender('dashboard');}}
      if(el.matches('[data-course-progress]')){const x=state.courses.find(t=>t.id===el.dataset.courseProgress);if(x){x.progress=clampPct(el.value);saveAndRender('idris');}}
      if(el.matches('[data-surah]')){const n=num(el.dataset.surah);state.surahs=el.checked?[...new Set([...state.surahs,n])]:state.surahs.filter(x=>x!==n);saveAndRender('noor');}
      if(el.matches('[data-prayer]')){const f=getFaith(today());f.prayers=el.checked?[...new Set([...f.prayers,el.dataset.prayer])]:f.prayers.filter(x=>x!==el.dataset.prayer);saveAndRender('noor');}
      if(el.matches('[data-adhkar]')){const f=getFaith(today());f.adhkar=el.checked?[...new Set([...f.adhkar,el.dataset.adhkar])]:f.adhkar.filter(x=>x!==el.dataset.adhkar);saveAndRender('noor');}
      if(el.matches('[data-atlas-habit]')){const data={...getAtlas(atlasSelected)},n=num(el.dataset.atlasHabit),old=data.habits||[];data.habits=el.checked?[...new Set([...old,n])]:old.filter(x=>x!==n);state.atlasDays[atlasSelected]=data;saveAndRender('atlas');}
    });
    document.addEventListener('click',async e=>{const el=e.target.closest('[data-delete]');if(!el)return;const type=el.dataset.delete,id=el.dataset.id;if(!['tasks','goals','focus','transactions','projects','courses'].includes(type))return;const ok=await confirmAction('حذف العنصر','هل أنت متأكد من حذف العنصر من سجلات النسخة الجديدة؟');if(!ok)return;state[type]=state[type].filter(x=>x.id!==id);saveAndRender();showToast('تم حذف العنصر.');});
    $('exportBtn').addEventListener('click',()=>{const output={...state,version:VERSION,exportedAt:new Date().toISOString()};const blob=new Blob([JSON.stringify(output,null,2)],{type:'application/json;charset=utf-8'});const url=URL.createObjectURL(blob);const anchor=document.createElement('a');anchor.href=url;anchor.download=`LEITH-HERITAGE-V4-BACKUP-${today()}.json`;document.body.append(anchor);anchor.click();anchor.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);showToast('✓ تم تجهيز نسخة البيانات للتنزيل');});
    $('importInput').addEventListener('change',async e=>{const f=e.target.files?.[0];e.target.value='';if(!f)return;if(f.size>4*1024*1024){showToast('ملف كبير جدًا؛ الحد 4 ميجابايت.');return;}try{const data=normalize(JSON.parse(await f.text()));const ok=await confirmAction('استيراد نسخة احتياطية','الاستيراد هيستبدل بيانات LEITH HERITAGE V4 الحالية فقط. البيانات القديمة في النسخ الأخرى لن تتأثر. هل تريد الاستمرار؟');if(!ok)return;const old=state;state=data;try{persist();if(!lastSavedGood)throw Error('save error');}catch(err){state=old;persist();throw err;}renderAll();showToast('✓ تمت استعادة نسخة LEITH HERITAGE V4');}catch(err){showToast('تعذر استيراد الملف: '+String(err.message).slice(0,100));}});
    $('syncBtn').addEventListener('click',()=>{const dlg=$('cloudDialog');if(dlg?.showModal)dlg.showModal();else alert('متصفحك لا يدعم نافذة المزامنة.');});
    $('menuBtn').addEventListener('click',()=>$('sidebar').classList.contains('is-open')?closeDrawer():openDrawer());
    $('drawerScrim').addEventListener('click',closeDrawer);
    window.addEventListener('keydown',e=>{if(e.key==='Escape')closeDrawer();});
    window.addEventListener('hashchange',()=>nav(location.hash.slice(1)));
    $('lockBtn').addEventListener('click',()=>{sessionStorage.removeItem(UNLOCK_KEY);$('appShell').hidden=true;$('accessScreen').hidden=false;$('accessPin').value='';$('accessPin').focus();});
    $('accessForm').addEventListener('submit',e=>{e.preventDefault();if($('accessPin').value.trim().toLowerCase()==='lyf'){sessionStorage.setItem(UNLOCK_KEY,'1');$('accessScreen').hidden=true;$('appShell').hidden=false;$('accessError').textContent='';nav(location.hash.slice(1));}else{$('accessError').textContent='الرمز غير صحيح، حاول تاني.';$('accessPin').select();}});
    $('txDate').value=today();$('atlasDate').value=today();
    $('timerToggle').addEventListener('click',toggleTimer);
    $('timerReset').addEventListener('click',resetTimer);
    document.querySelectorAll('[data-timer]').forEach(el=>el.addEventListener('click',()=>{timerLength=num(el.dataset.timer)*60;resetTimer();document.querySelectorAll('[data-timer]').forEach(x=>x.classList.toggle('selected',x===el));}));
    window.addEventListener('storage',e=>{if(e.key===KEY){try{state=e.newValue?normalize(JSON.parse(e.newValue)):base();renderAll();showToast('تم تحديث البيانات من تبويب آخر.');}catch(err){console.warn(err);}}});
  }
  function formatTime(sec){const s=Math.max(0,Math.ceil(sec));return `${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`;}
  function updateTimer(){$('timerDisplay').textContent=formatTime(timerRemaining);$('timerToggle').textContent=focusTimerEnd?'إيقاف مؤقت':'ابدأ الجلسة';}
  function timerTick(){if(!focusTimerEnd)return;timerRemaining=Math.max(0,Math.ceil((focusTimerEnd-Date.now())/1000));updateTimer();if(timerRemaining<=0){clearInterval(focusTimerInterval);focusTimerInterval=null;focusTimerEnd=null;state.focus.push({id:uid(),title:'جلسة IDRIS',minutes:timerLength/60,date:today()});saveAndRender('dashboard');showToast('✓ برافو! خلصت جلسة التركيز واتسجلت.');timerRemaining=timerLength;updateTimer();}}
  function toggleTimer(){if(focusTimerEnd){timerRemaining=Math.max(0,Math.ceil((focusTimerEnd-Date.now())/1000));focusTimerEnd=null;clearInterval(focusTimerInterval);focusTimerInterval=null;updateTimer();return;}focusTimerEnd=Date.now()+timerRemaining*1000;focusTimerInterval=setInterval(timerTick,300);updateTimer();}
  function resetTimer(){focusTimerEnd=null;clearInterval(focusTimerInterval);focusTimerInterval=null;timerRemaining=timerLength;updateTimer();}
  function init(){load();window.leithV8={get:()=>JSON.parse(JSON.stringify(state)),update:(fn)=>{const before=JSON.parse(JSON.stringify(state));fn(state);if(!saveAndRender()){state=before;return false}return true;},today,toast:showToast};window.addEventListener("leith:obsidian-save",e=>{const r=e.detail;if(!r||!/^\d{4}-\d{2}-\d{2}$/.test(r.date)||!Number.isFinite(r.weight))return;state.bodyComposition[r.date]=r;saveAndRender("atlas");showToast("تم حفظ قياس الجسم");});if(!localStorage.getItem(KEY))persist();window.addEventListener('leith:v4-update',e=>{
      const x=e.detail||{};
      if(x.lifeRatings && typeof x.lifeRatings==='object')state.lifeRatings=x.lifeRatings;
      if(Array.isArray(x.weeklyReviews))state.weeklyReviews=x.weeklyReviews.slice(-100);
    });setupActions();const d=new Date();$('fullDate').textContent=d.toLocaleDateString('ar-EG',{weekday:'long',day:'numeric',month:'long',year:'numeric'});$('todayBadge').textContent=d.toLocaleDateString('ar-EG',{day:'numeric',month:'short'});renderAll();nav(location.hash.slice(1));$('accessScreen').hidden=true;$('appShell').hidden=false;sessionStorage.setItem(UNLOCK_KEY,'1');$('storageStatus').textContent=lastSavedGood?'● محفوظ محليًا':'⚠ مراجعة الحفظ';updateTimer();}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
