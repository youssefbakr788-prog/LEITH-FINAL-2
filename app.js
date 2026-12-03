'use strict';
const KEY='leith_corporation_v1';
const dayKey=(date=new Date())=>{const d=new Date(date);return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
const today=()=>dayKey();
const addDays=(date,days)=>{let d=new Date(`${date}T12:00:00`);d.setDate(d.getDate()+days);return dayKey(d)};
const INITIAL=()=>({version:1,start:today(),workoutIndex:0,time:[],sets:{},finished:{},body:[],foods:[],water:[],sleep:{},habits:['جيم','الصلاة','النوم','أذكار الصباح','أذكار المساء','قرآن','تحويش يومي','مذاكرة','قراءة'],habitChecks:{},prayers:{},faith:{},study:[],finance:[],projects:[{id:'power',name:'PROJECT POWER',icon:'💪'},{id:'knowledge',name:'PROJECT KNOWLEDGE',icon:'🧠'},{id:'engineer',name:'PROJECT ENGINEER',icon:'⚙️'},{id:'wealth',name:'PROJECT WEALTH',icon:'💰'},{id:'marriage',name:'PROJECT MARRIAGE',icon:'💍'},{id:'impact',name:'PROJECT IMPACT',icon:'🌍'}],quoteIndex:0});
// Read the existing v1 key unchanged: upgrades must not reset prior site data.
const SNAP_KEY='leith_corporation_undo_v1';
const LAST_GOOD_KEY='leith_corporation_last_good_v1';
const DAILY_PREFIX='leith_corporation_daily_';
let state, persistedSnapshot=null;
const safeParse=(v)=>{try{return v?JSON.parse(v):null}catch{return null}};
function compatible(v){return v&&typeof v==='object'&&!Array.isArray(v)&&v.version===1&&Array.isArray(v.time)&&Array.isArray(v.habits)}
const existingRaw=localStorage.getItem(KEY);
const existing=safeParse(existingRaw);
const fallback=safeParse(localStorage.getItem(LAST_GOOD_KEY));
const restored=compatible(existing)?existing:(compatible(fallback)?fallback:null);
state=restored?{...INITIAL(),...restored}:INITIAL();
if(existingRaw&&!compatible(existing)&&!compatible(fallback)){
  alert('تعذر فتح البيانات السابقة. لن نمسح النسخة الموجودة. صدّر ملفًا احتياطيًا قبل التعديل.');
}
persistedSnapshot=JSON.stringify(state);
function showSaveStatus(msg,error=false){const e=document.getElementById('saveStatus');if(!e)return;e.textContent=msg;e.classList.toggle('save-error',error)}
function save(){
  if(existingRaw&&!compatible(existing)&&!compatible(fallback)){
    showSaveStatus('⚠️ بيانات سابقة غير مقروءة — توقف الحفظ',true);return false;
  }
  try{
    const current=JSON.stringify(state);
    const prev=localStorage.getItem(KEY);
    if(prev===current){showSaveStatus('✓ محفوظ محليًا');return true}
    // The last-good snapshot is staged before replacing the live state.
    if(prev&&compatible(safeParse(prev))){
      localStorage.setItem(SNAP_KEY,prev);
      localStorage.setItem(LAST_GOOD_KEY,prev);
      const daily=DAILY_PREFIX+dayKey();
      if(!localStorage.getItem(daily))localStorage.setItem(daily,prev);
    }
    localStorage.setItem(KEY,current);
    persistedSnapshot=current;
    showSaveStatus('✓ تم الحفظ على الجهاز');
    return true;
  }catch(e){showSaveStatus('⚠️ فشل الحفظ! صدّر نسخة فورًا',true);alert('مشكلة في مساحة التخزين أو صلاحية المتصفح. البيانات الجديدة قد لا تكون محفوظة. صدّر نسخة احتياطية الآن.');return false}
}
function undoLastChange(){
  const prev=safeParse(localStorage.getItem(SNAP_KEY));
  if(!compatible(prev)){alert('لا يوجد تعديل محفوظ للاسترجاع. استخدم ملف النسخة الاحتياطية إن وجد.');return}
  if(!confirm('استرجاع آخر نسخة محفوظة؟ هيرجع كل البيانات لحالتها قبل آخر تعديل. صدّر نسخة أولًا لو محتاجها.'))return;
  const current=localStorage.getItem(KEY);
  try{
    if(current)localStorage.setItem(SNAP_KEY,current);
    localStorage.setItem(KEY,JSON.stringify(prev));location.reload();
  }catch{alert('تعذر الاسترجاع؛ بياناتك الحالية لم تتغير.')}
}

const el=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const id=()=>globalThis.crypto?.randomUUID?.()||`${Date.now()}-${Math.random().toString(36).slice(2)}`;
const money=n=>Number(n||0).toLocaleString('en-US',{maximumFractionDigits:2});
const depts=[['health','💪 الصحة'],['faith','🕌 الدين'],['mind','🧠 العلم'],['finance','💰 المال والعمل'],['vision','🎯 الأهداف'],['recovery','🌙 النوم والراحة'],['other','☕ الحياة اليومية']];
const workouts=[{name:'ANTERIOR A',ex:[['Flat Dumbbell Press',3,'6–8'],['Incline Dumbbell Press',3,'8–10'],['Shoulder Press',2,'6–10'],['Lateral Raise',3,'12–15'],['Leg Press',3,'8–12'],['Leg Extension',2,'10–15'],['Adductor Machine',2,'12–15'],['Single-Arm Cable Pushdown',3,'10–15'],['Cable Crunch',3,'10–15']]},{name:'POSTERIOR A',ex:[['Wide-Grip Lat Pulldown',3,'8–12'],['Wide-Grip Row',3,'8–12'],['Lat Pullover',2,'10–15'],['Rear Delt Fly',3,'12–15'],['Romanian Deadlift',3,'6–10'],['Leg Curl',3,'10–15'],['Hip Thrust',2,'8–12'],['Preacher Curl',3,'8–12'],['Reverse-Grip Curl',2,'10–15'],['Calf Raise',3,'10–15']]},null,{name:'ANTERIOR B',ex:[['Incline Chest Press Machine',3,'6–10'],['Flat Chest Press Machine',3,'8–12'],['Lateral Raise',3,'12–15'],['Shoulder Press Machine',2,'8–12'],['Leg Extension',3,'10–15'],['Leg Press',3,'8–12'],['Adductor Machine',2,'12–15'],['Triceps Pushdown',3,'8–12'],['Overhead Triceps Extension',2,'10–15'],['Ab Crunch',3,'12–15']]},{name:'POSTERIOR B',ex:[['Reverse-Grip Pulldown',3,'8–12'],['T-Bar Row',3,'6–10'],['Single-Arm Row',2,'8–12 لكل ذراع'],['Rear Delt Fly',3,'12–15'],['Hip Thrust',3,'8–12'],['Lying/Seated Leg Curl',3,'10–15'],['Calf Raise',3,'10–15'],['Preacher Curl',3,'8–12'],['Hammer Curl',2,'10–12']]},null,null];
const tracks=['English','Biomedical Equipment','Ultrasound','Patient Monitoring','Dental Equipment','Power Supply','Endoscopy','Arduino & Electronics','Reading','Personal Development'];
const quotes=[['لا تنتظر اليوم المثالي. اجعل اليوم العادي خطوة ثابتة.','الفعل: ابدأ مهمة مؤجلة لمدة عشر دقائق.'],['الشجاعة ليست غياب الخوف؛ بل اختيار العمل الصحيح رغم الخوف.','الفعل: اكتب أصعب خطوة هتعملها اليوم.'],['الانضباط وعد صغير تفي به لنفسك كل يوم.','الفعل: أكمل عادة واحدة حتى لو كانت بسيطة.'],['العلم يزيد قيمتك عندما يتحول إلى عمل ينفع الناس.','الفعل: شارك معلومة مفيدة تعلمتها.'],['المال مورد، وليس تعريفًا لقيمتك.','الفعل: سجّل مصروفًا واحدًا وخطوة ادخار.'],['القوة الحقيقية تبدأ بالسيطرة على اختياراتك.','الفعل: أبعد مشتتًا واحدًا لمدة ساعة.'],['الراحة جزء من الاستمرار، وليست عدوًا للطموح.','الفعل: حدد وقت نوم مناسب اليوم.'],['كل مشروع كبير يحتاج عملًا صغيرًا متكررًا.','الفعل: حدد الخطوة التالية لأكبر هدف عندك.']];
function renderTime(){const entries=state.time.filter(x=>x.date===today());const used=entries.reduce((s,x)=>s+x.minutes,0);el('usedMinutes').textContent=money(used);el('remainingMinutes').textContent=money(Math.max(0,1440-used));el('timeBar').style.width=`${Math.min(100,used/1440*100)}%`;el('timeEntries').innerHTML=entries.slice().reverse().map(x=>`<div class="entry"><span>${esc(depts.find(d=>d[0]===x.dept)?.[1])} · ${x.minutes} دقيقة ${x.note?`· ${esc(x.note)}`:''}</span><button data-del-time="${esc(x.id)}" aria-label="حذف">×</button></div>`).join('')||'<p class="quiet">لسه ما سجلتش وقت النهارده.</p>';el('deptTotals').innerHTML=depts.map(([k,label])=>`<article><small>${label}</small><b>${money(entries.filter(x=>x.dept===k).reduce((s,x)=>s+x.minutes,0))}</b><small>دقيقة اليوم</small></article>`).join('')}
el('timeForm').addEventListener('submit',e=>{e.preventDefault();let minutes=+el('timeMinutes').value;if(!Number.isFinite(minutes)||minutes<=0)return;const used=state.time.filter(x=>x.date===today()).reduce((s,x)=>s+x.minutes,0);if(used+minutes>1440){alert('مجموع الوقت اليومي لا يمكن أن يزيد عن 1440 دقيقة.');return}state.time.push({id:id(),date:today(),dept:el('timeDept').value,minutes,note:el('timeNote').value});save();e.target.reset();renderTime()});el('timeEntries').addEventListener('click',e=>{let btn=e.target.closest('[data-del-time]');if(!btn)return;state.time=state.time.filter(x=>x.id!==btn.dataset.delTime);save();renderTime()});
function renderWorkout(){let n=Math.max(0,Math.min(39,state.workoutIndex));state.workoutIndex=n;let w=workouts[n%7],date=addDays(state.start,n);el('programStart').value=state.start;el('dayNumber').textContent=`DAY ${String(n+1).padStart(2,'0')} / 40`;el('workoutDate').textContent=date;el('workoutName').textContent=w?w.name:'RECOVERY / REST DAY';el('workoutHint').textContent=w?'سجل الوزن بالكيلوجرام والعدات لكل مجموعة. اشتغل بتكنيك سليم واترك 1–3 تكرارات في الاحتياطي غالبًا.':'يوم تعافي. ممكن تمشي براحة وتهتم بنومك. مفيش تمرين حديد إجباري.';el('exerciseList').innerHTML=w?w.ex.map(([name,sets,reps],ei)=>`<div class="exercise"><div><h4>${esc(name)}</h4><small>${sets} SETS × ${esc(reps)} REPS</small></div>${Array.from({length:sets},(_,si)=>{const key=`${date}|${ei}|${si}`,v=state.sets[key]||{};return `<div class="set-row"><span>${si+1}</span><input type="number" min="0" step="0.5" placeholder="KG" aria-label="وزن المجموعة ${si+1}" data-set="${esc(key)}" data-field="kg" value="${v.kg??''}"><input type="number" min="0" step="1" placeholder="REPS" aria-label="عدات المجموعة ${si+1}" data-set="${esc(key)}" data-field="reps" value="${v.reps??''}"><button class="${v.done?'done':''}" data-done="${esc(key)}" aria-label="تأكيد المجموعة">✓</button></div>`}).join('')}</div>`).join(''):'<p class="callout">راحة وتغذية ونوم — جزء مهم من بناء القوة.</p>';el('finishWorkout').style.display=w?'inline-flex':'none';el('finishWorkout').textContent=state.finished[date]?'✓ التمرين مكتمل — اضغط لإلغاء':'تسجيل التمرين كمكتمل ✓'}
el('exerciseList').addEventListener('change',e=>{const t=e.target;if(!t.dataset.set)return;const v=Number(t.value);if(t.value!==''&&(!Number.isFinite(v)||v<0))return;state.sets[t.dataset.set]??={};state.sets[t.dataset.set][t.dataset.field]=t.value===''?null:v;save()});el('exerciseList').addEventListener('click',e=>{const t=e.target.closest('[data-done]');if(!t)return;const key=t.dataset.done;state.sets[key]??={};state.sets[key].done=!state.sets[key].done;save();renderWorkout()});el('prevWorkout').onclick=()=>{state.workoutIndex=Math.max(0,state.workoutIndex-1);save();renderWorkout()};el('nextWorkout').onclick=()=>{state.workoutIndex=Math.min(39,state.workoutIndex+1);save();renderWorkout()};el('programStart').addEventListener('change',e=>{if(!e.target.value)return;if(!confirm('تغيير تاريخ البداية هيغير تواريخ جلسات البرنامج. حافظ على تاريخ البداية القديم لو سجلت عليه مجموعات. متابعة؟')){renderWorkout();return}state.start=e.target.value;state.workoutIndex=0;save();renderWorkout()});el('finishWorkout').onclick=()=>{let date=addDays(state.start,state.workoutIndex);state.finished[date]=!state.finished[date];save();renderWorkout();renderHabits()};
el('bodyForm').addEventListener('submit',e=>{e.preventDefault();let fields=['bodyWeight','bodyFat','skeletalMuscle','waist'];let record={id:id(),date:today()};fields.forEach(k=>{if(el(k).value!=='')record[k]=Number(el(k).value)});if(!Number.isFinite(record.bodyWeight)||!record.bodyWeight){alert('ادخل وزنك على الأقل');return}state.body.push(record);save();e.target.reset();renderHealth()});
el('foodForm').addEventListener('submit',e=>{e.preventDefault();let calories=Number(el('foodCalories').value),protein=Number(el('foodProtein').value||0);if(!Number.isFinite(calories)||!Number.isFinite(protein)||calories<0||protein<0)return;state.foods.push({id:id(),date:today(),name:el('foodName').value,calories,protein});save();e.target.reset();renderHealth()});el('foodList').onclick=e=>{let t=e.target.closest('[data-food-del]');if(!t)return;state.foods=state.foods.filter(x=>x.id!==t.dataset.foodDel);save();renderHealth()};el('addWater').onclick=()=>{state.water.push({id:id(),date:today(),amount:250});save();renderHealth()};el('sleepForm').addEventListener('submit',e=>{e.preventDefault();const n=Number(el('sleepHours').value);if(!Number.isFinite(n)||n<0||n>24)return;state.sleep[today()]=n;save();renderHabits();alert('تم حفظ النوم')});
function renderHealth(){el('lastWeight').textContent=state.body.length?state.body.at(-1).bodyWeight:'—';const foods=state.foods.filter(x=>x.date===today());el('todayCalories').textContent=money(foods.reduce((s,x)=>s+x.calories,0));el('todayProtein').textContent=money(foods.reduce((s,x)=>s+x.protein,0));el('todayWater').textContent=money(state.water.filter(x=>x.date===today()).reduce((s,x)=>s+x.amount,0));el('foodList').innerHTML=foods.slice().reverse().map(x=>`<div class="entry">${esc(x.name)} · ${x.calories} kcal · ${x.protein}g بروتين<button data-food-del="${esc(x.id)}" aria-label="حذف">×</button></div>`).join('')||'<p class="quiet">أضف أول وجبة اليوم.</p>';el('sleepHours').value=state.sleep[today()]??''}
function autoHabit(h){if(h==='جيم')return !!state.finished[today()];if(h==='الصلاة')return ['الفجر','الظهر','العصر','المغرب','العشاء'].every(p=>state.prayers[today()]?.[p]);if(h==='النوم')return state.sleep[today()]!=null;if(h==='أذكار الصباح')return !!state.faith[today()]?.['أذكار الصباح'];if(h==='أذكار المساء')return !!state.faith[today()]?.['أذكار المساء'];if(h==='قرآن')return !!state.faith[today()]?.['قرآن'];if(h==='تحويش يومي')return state.finance.some(x=>x.date===today()&&x.type==='saving');if(h==='مذاكرة')return state.study.some(x=>x.date===today());return null}
function renderHabits(){const checked=state.habits.filter(h=>autoHabit(h)??!!state.habitChecks[today()]?.[h]).length;el('habitsProgress').textContent=`${checked} / ${state.habits.length}`;el('habitList').innerHTML=state.habits.map((h,i)=>{const auto=autoHabit(h),on=auto??!!state.habitChecks[today()]?.[h];return `<label class="habit-item"><input type="checkbox" data-habit="${i}" ${on?'checked':''} ${auto!==null?'disabled':''}><span>${esc(h)}</span><button type="button" data-remove-habit="${i}" aria-label="حذف العادة">×</button></label>`}).join('')};el('habitList').addEventListener('change',e=>{if(!e.target.dataset.habit)return;const name=state.habits[+e.target.dataset.habit];state.habitChecks[today()]??={};state.habitChecks[today()][name]=e.target.checked;save();renderHabits()});el('habitList').addEventListener('click',e=>{let t=e.target.closest('[data-remove-habit]');if(!t)return;const i=+t.dataset.removeHabit;if(!confirm('تحذف العادة من القائمة؟'))return;state.habits.splice(i,1);save();renderHabits()});el('habitForm').onsubmit=e=>{e.preventDefault();let v=el('newHabit').value.trim();if(!v||state.habits.includes(v))return;state.habits.push(v);save();e.target.reset();renderHabits()};
function renderFaith(){const date=today(),p=['الفجر','الظهر','العصر','المغرب','العشاء'];el('prayerList').innerHTML=p.map(x=>`<label class="check-item"><input type="checkbox" data-prayer="${x}" ${state.prayers[date]?.[x]?'checked':''}><span>${x}</span></label>`).join('');el('faithHabits').innerHTML=['قرآن','أذكار الصباح','أذكار المساء'].map(x=>`<label class="check-item"><input type="checkbox" data-faith="${x}" ${state.faith[date]?.[x]?'checked':''}><span>${x}</span></label>`).join('')};el('prayerList').onchange=e=>{let x=e.target.dataset.prayer;if(!x)return;state.prayers[today()]??={};state.prayers[today()][x]=e.target.checked;save();renderHabits()};el('faithHabits').onchange=e=>{let x=e.target.dataset.faith;if(!x)return;state.faith[today()]??={};state.faith[today()][x]=e.target.checked;save();renderHabits()};
function renderMind(){el('learningTracks').innerHTML=tracks.map(x=>`<div>${esc(x)}<br><small style="color:var(--muted)">${state.study.filter(s=>s.track===x).reduce((n,s)=>n+s.minutes,0)} دقيقة مسجلة</small></div>`).join('');el('studyTrack').innerHTML=tracks.map(x=>`<option>${esc(x)}</option>`).join('');el('studyTotal').textContent=`${state.study.filter(x=>x.date===today()).reduce((s,x)=>s+x.minutes,0)} دقيقة مذاكرة اليوم`};el('studyForm').onsubmit=e=>{e.preventDefault();let minutes=Number(el('studyMinutes').value);if(!Number.isFinite(minutes)||minutes<1)return;state.study.push({id:id(),date:today(),track:el('studyTrack').value,minutes,note:el('studyNotes').value});save();e.target.reset();renderMind();renderHabits()};
function renderFinance(){let sum=(type)=>state.finance.filter(x=>x.type===type).reduce((s,x)=>s+x.amount,0);let income=sum('income'),expenses=sum('expense'),savings=sum('saving');el('totalIncome').textContent=money(income);el('totalExpenses').textContent=money(expenses);el('totalSavings').textContent=money(savings);el('totalBalance').textContent=money(income-expenses-savings);el('financeList').innerHTML=state.finance.slice().reverse().slice(0,18).map(x=>`<div class="entry"><span>${x.type==='income'?'دخل':x.type==='expense'?'مصروف':'تحويش'} · ${money(x.amount)} ج · ${esc(x.note)} <small>${x.date}</small></span><button data-fin-del="${esc(x.id)}" aria-label="حذف">×</button></div>`).join('')||'<p class="quiet">مفيش عمليات مالية لسه. الرصيد المعروض هو صافي العمليات المسجلة، مش رصيد حسابك البنكي.</p>'};el('financeForm').onsubmit=e=>{e.preventDefault();let amount=Number(el('financeAmount').value);if(!Number.isFinite(amount)||amount<=0)return;state.finance.push({id:id(),date:today(),type:el('financeType').value,amount,note:el('financeNote').value});save();e.target.reset();renderFinance();renderHabits()};el('financeList').onclick=e=>{let t=e.target.closest('[data-fin-del]');if(!t)return;state.finance=state.finance.filter(x=>x.id!==t.dataset.finDel);save();renderFinance();renderHabits()};
function renderProjects(){el('projectGrid').innerHTML=state.projects.map(x=>`<article><span class="picon">${esc(x.icon)}</span><h3>${esc(x.name)}</h3><small>STRATEGIC PROJECT · PLANNING</small><button data-project-del="${esc(x.id)}" aria-label="حذف المشروع">×</button></article>`).join('')};el('projectForm').onsubmit=e=>{e.preventDefault();const name=el('projectName').value.trim();if(!name)return;state.projects.push({id:id(),name,icon:'🎯'});save();e.target.reset();renderProjects()};el('projectGrid').onclick=e=>{let b=e.target.closest('[data-project-del]');if(!b)return;if(!confirm('حذف المشروع من القائمة؟'))return;state.projects=state.projects.filter(x=>x.id!==b.dataset.projectDel);save();renderProjects()};
function renderQuote(){const [q,a]=quotes[((state.quoteIndex%quotes.length)+quotes.length)%quotes.length];el('dailyQuote').textContent=q;el('dailyAction').textContent=a};el('nextQuote').onclick=()=>{state.quoteIndex++;save();renderQuote()};
el('exportBtn').onclick=()=>{let blob=new Blob([JSON.stringify(state,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=`LEITH-backup-${today()}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
el('importFile').onchange=async e=>{let file=e.target.files?.[0];if(!file)return;try{let data=JSON.parse(await file.text());if(!data||data.version!==1||!Array.isArray(data.time)||!Array.isArray(data.habits)){alert('ملف النسخة الاحتياطية غير صالح أو غير متوافق.');return}if(!confirm('الاستيراد هيستبدل البيانات الحالية. اضغط موافق فقط بعد الاحتفاظ بنسخة احتياطية.'))return;const oldState=JSON.stringify(state);try{localStorage.setItem(SNAP_KEY,oldState);localStorage.setItem(LAST_GOOD_KEY,oldState)}catch{}state={...INITIAL(),...data};if(save())location.reload()}catch{alert('تعذر قراءة ملف JSON')}finally{e.target.value=''}};
// LEITH Assistant v1: local, deterministic, no remote AI calls or exposed keys.
const dateToday=()=>today();
function leithReply(query){
 const q=String(query||'').trim().toLowerCase(),d=dateToday();
 const wt=state.body.length?state.body.at(-1).bodyWeight:null;
 const food=state.foods.filter(x=>x.date===d);
 const cals=food.reduce((s,x)=>s+x.calories,0),protein=food.reduce((s,x)=>s+x.protein,0);
 const water=state.water.filter(x=>x.date===d).reduce((s,x)=>s+x.amount,0);
 const minutes=state.time.filter(x=>x.date===d).reduce((s,x)=>s+x.minutes,0);
 const todayStudy=state.study.filter(x=>x.date===d).reduce((s,x)=>s+x.minutes,0);
 const days=state.finished?Object.values(state.finished).filter(Boolean).length:0;
 const prayerNames=['الفجر','الظهر','العصر','المغرب','العشاء'];
 const prayers=prayerNames.filter(p=>state.prayers[d]?.[p]).length;
 const checked=state.habits.filter(h=>autoHabit(h)??!!state.habitChecks[d]?.[h]).length;
 const sum=(kind)=>state.finance.filter(x=>x.type===kind).reduce((s,x)=>s+x.amount,0);
 if(/جيم|تمرين|قوة|عضل|gym|workout/.test(q))return `🏋️ تقرير الجيم: سجلت ${days} تمرين مكتمل. ${wt!=null?`آخر وزن سجلته ${wt} كجم.`:'لسه ما سجلتش وزنك.'} اليوم عندك ${state.workoutIndex+1} من 40 في البرنامج. نصيحتي: سجّل وزن وعدات كل مجموعة عشان تقيس التطور الفعلي، وخليك على تكنيك سليم.`;
 if(/اكل|أكل|سعر|بروتين|calor|protein|مياه|مية/.test(q))return `🍗 تغذية اليوم: ${food.length} وجبة مسجلة، ${Math.round(cals)} سعر حراري، ${Math.round(protein)} جم بروتين، و${water} مل مياه. دي أرقام ما سجلته فقط، مش بالضرورة كل ما أكلته. سجل الباقي عشان المتابعة تكون دقيقة.`;
 if(/صلا|دين|أذكار|اذكار|قران|قرآن|faith|عادات|habit/.test(q))return `🕌 متابعة اليوم: ${prayers} من 5 صلوات مسجلة، و${checked} من ${state.habits.length} عادات منجزة. التسجيل وسيلة للتذكير والاستمرارية، وليس حكمًا على إيمانك.`;
 if(/فلوس|مال|ادخار|تحويش|مصروف|financ/.test(q))return `💰 الملخص المالي المسجل: دخل ${money(sum('income'))} جنيه، مصروفات ${money(sum('expense'))} جنيه، وتحويش ${money(sum('saving'))} جنيه. صافي العمليات بعد التحويش ${money(sum('income')-sum('expense')-sum('saving'))} جنيه. ده مش بالضرورة رصيدك الحقيقي ما لم تسجل كل العمليات.`;
 if(/وقت|دقيق|رأس مال|راس مال|time/.test(q))return `⏳ رأس مال اليوم: 1440 دقيقة. المسجل ${minutes} دقيقة، وغير المسجل ${Math.max(0,1440-minutes)} دقيقة. غير المسجل مش معناه وقت ضائع — النوم والراحة والالتزامات كلها مهمة. خصص أولًا وقتًا للأولويات.`;
 if(/مذاكر|تعلم|دراس|علم|study|english/.test(q))return `📚 النهارده سجلت ${todayStudy} دقيقة مذاكرة. لو لسه ما بدأتش، جرّب جلسة تركيز 25 دقيقة في أهم مادة أو مهارة عندك.`;
 if(/نصيح|حكم|تحفيز|مواعظ/.test(q)){const [quote,action]=quotes[state.quoteIndex%quotes.length];return `✦ ${quote} ${action} — تأمل من مكتبة ليث، مش حديث نبوي.`}
 if(/راجع|تقرير|يومي|نهارده|اليوم|ملخص|عامل/.test(q))return `📋 تقريرك التنفيذي اليوم:
• رأس المال المسجل: ${minutes} / 1440 دقيقة.
• العادات: ${checked} / ${state.habits.length}.
• الصلاة المسجلة: ${prayers} / 5.
• التغذية: ${Math.round(cals)} kcal و${Math.round(protein)}g بروتين.
• المياه: ${water}ml.
• المذاكرة: ${todayStudy} دقيقة.
• التمارين المكتملة في السجل: ${days}.
ابدأ بالجزء الأهم اللي لسه ناقص، وما تقيمش يومك من رقم واحد.`;
 return 'أنا ليث، مساعد تحليلي محلي في النسخة الأولى. أقدر أراجع يومك، الجيم، الأكل والسعرات، الصلاة والعادات، المال، الوقت، والمذاكرة. جرّب تضغط على أحد الأزرار الجانبية. لاحقًا نقدر نربطني بنموذج ذكاء اصطناعي حقيقي عبر خادم آمن.';
}
function askLeith(message){const log=el('aiMessages');const bubble=(val,cls)=>{const d=document.createElement('div');d.className=`ai-bubble ${cls}`;d.textContent=val;log.append(d);log.scrollTop=log.scrollHeight};bubble(message,'ai-user');bubble(leithReply(message),'ai-leith')}
el('aiForm').onsubmit=e=>{e.preventDefault();const q=el('aiQuestion').value.trim();if(!q)return;askLeith(q);el('aiQuestion').value=''};
document.querySelectorAll('[data-ai-query]').forEach(b=>b.addEventListener('click',()=>askLeith(b.dataset.aiQuery)));
el('undoBtn').onclick=undoLastChange;
function init(){el('todayDate').textContent=new Date().toLocaleDateString('ar-EG',{weekday:'long',day:'numeric',month:'long',year:'numeric'});renderTime();renderWorkout();renderHealth();renderHabits();renderFaith();renderMind();renderFinance();renderProjects();renderQuote();const nav=[...document.querySelectorAll('.tabs a')];nav.forEach(a=>a.addEventListener('click',()=>{nav.forEach(x=>x.classList.remove('active'));a.classList.add('active')}))}
// LEITH V2 additions: non-destructive schema extension on the ORIGINAL v1 storage key.
// No automatic migration of prior records, and no cloud sync is claimed here.
state.tasks=Array.isArray(state.tasks)?state.tasks:[];
state.goals=Array.isArray(state.goals)?state.goals:[];
state.memories=Array.isArray(state.memories)?state.memories:[];
function daysUntil(date){if(!date)return null;const a=new Date(`${today()}T12:00:00`),b=new Date(`${date}T12:00:00`);return Math.round((b-a)/86400000)}
function renderTasks(){const mode=el('taskFilter').value;const tasks=state.tasks.filter(t=>mode==='all'||(mode==='done'?t.done:!t.done));el('taskList').innerHTML=tasks.slice().reverse().map(t=>`<div class="task-item ${t.done?'completed':''}"><label><input type="checkbox" data-task-check="${esc(t.id)}" ${t.done?'checked':''}><span><strong>${esc(t.title)}</strong><small>${esc(depts.find(x=>x[0]===t.dept)?.[1]||'📌 عام')} · ${esc(t.date||'بدون موعد')} ${t.priority==='high'?'· مهم جدًا':''}</small></span></label><button data-task-delete="${esc(t.id)}" aria-label="حذف المهمة">×</button></div>`).join('')||'<p class="quiet">لا توجد مهام في القائمة.</p>'}
el('taskDate').value=today();el('taskForm').onsubmit=e=>{e.preventDefault();const title=el('taskTitle').value.trim();if(!title)return;state.tasks.push({id:id(),title,dept:el('taskDept').value,date:el('taskDate').value,priority:el('taskPriority').value,done:false,createdAt:new Date().toISOString()});if(save()){e.target.reset();el('taskDate').value=today();renderTasks();renderReports()}};
el('taskFilter').onchange=renderTasks;
el('taskList').onchange=e=>{const t=e.target.closest('[data-task-check]');if(!t)return;const item=state.tasks.find(x=>x.id===t.dataset.taskCheck);if(!item)return;item.done=t.checked;item.completedAt=t.checked?new Date().toISOString():null;save();renderTasks();renderReports()};
el('taskList').onclick=e=>{const t=e.target.closest('[data-task-delete]');if(!t)return;if(!confirm('حذف المهمة من القائمة نهائيًا؟ احتفظ بنسخة احتياطية لو مهمة.'))return;state.tasks=state.tasks.filter(x=>x.id!==t.dataset.taskDelete);save();renderTasks();renderReports()};
function renderGoals(){el('goalList').innerHTML=state.goals.slice().reverse().map(g=>{const progress=Math.max(0,Math.min(100,Number(g.current)/Number(g.target)*100||0));const days=daysUntil(g.due);const dayText=days===null?'بدون موعد':days<0?`متأخر ${Math.abs(days)} يوم`:days===0?'الموعد اليوم':`باقي ${days} يوم`;return `<article class="goal-card"><div class="goal-title"><b>${esc(g.title)}</b><button data-goal-delete="${esc(g.id)}" aria-label="حذف الهدف">×</button></div><div class="goal-numbers"><strong>${progress.toFixed(1)}%</strong><span>${esc(dayText)}</span></div><div class="bar"><i style="width:${progress}%"></i></div><div class="goal-foot"><small>${money(g.current)} / ${money(g.target)} ${esc(g.unit||'')}</small><button class="ghost" data-goal-edit="${esc(g.id)}">تحديث المنجز</button></div></article>`}).join('')||'<p class="quiet">ابدأ بإضافة هدف قابل للقياس عشان يظهر التقدم والوقت المتبقي.</p>'}
el('goalForm').onsubmit=e=>{e.preventDefault();const target=Number(el('goalTarget').value),current=Number(el('goalCurrent').value),title=el('goalTitle').value.trim();if(!title||target<=0||current<0)return;state.goals.push({id:id(),title,dept:el('goalDept').value,target,current,unit:el('goalUnit').value.trim(),due:el('goalDue').value,createdAt:today()});if(save()){e.target.reset();renderGoals();renderReports()}};
el('goalList').onclick=e=>{const edit=e.target.closest('[data-goal-edit]'),del=e.target.closest('[data-goal-delete]');if(edit){const g=state.goals.find(x=>x.id===edit.dataset.goalEdit);if(!g)return;const v=prompt(`المنجز الحالي لهدف: ${g.title}`,String(g.current));if(v===null)return;const n=Number(v);if(v.trim()===''||!Number.isFinite(n)||n<0){alert('اكتب رقمًا صحيحًا أكبر من أو يساوي صفر');return}g.current=n;save();renderGoals();renderReports()}if(del){if(!confirm('هل تريد حذف الهدف؟'))return;state.goals=state.goals.filter(x=>x.id!==del.dataset.goalDelete);save();renderGoals();renderReports()}};
function renderMemories(){const names={goal:'هدف',preference:'تفضيل',decision:'قرار',note:'ملاحظة'};el('memoryList').innerHTML=state.memories.slice().reverse().map(m=>`<div class="memory-item"><div><small>${esc(names[m.type]||'ملاحظة')} · ${esc(m.date)}</small><p>${esc(m.text)}</p></div><div><button data-memory-edit="${esc(m.id)}" aria-label="تعديل">✎</button><button data-memory-del="${esc(m.id)}" aria-label="حذف">×</button></div></div>`).join('')||'<p class="quiet">لسه مفيش ذكريات محفوظة. أضف المعلومات اللي تحب ليث يرجع لها.</p>'}
el('memoryForm').onsubmit=e=>{e.preventDefault();const text=el('memoryText').value.trim();if(!text)return;state.memories.push({id:id(),type:el('memoryType').value,text,date:today()});if(save()){e.target.reset();renderMemories()}};
el('memoryList').onclick=e=>{const edit=e.target.closest('[data-memory-edit]'),del=e.target.closest('[data-memory-del]');if(edit){const m=state.memories.find(x=>x.id===edit.dataset.memoryEdit);if(!m)return;const val=prompt('تعديل ذاكرة ليث',m.text);if(val===null)return;const clean=val.trim().slice(0,500);if(!clean)return;m.text=clean;save();renderMemories()}if(del){if(!confirm('تحذف المعلومة من ذاكرة ليث؟'))return;state.memories=state.memories.filter(x=>x.id!==del.dataset.memoryDel);save();renderMemories()}};
function renderReports(){const n=(a)=>a.length;const sum=(arr,field)=>arr.reduce((v,x)=>v+(Number(x[field])||0),0);const cards=[['⏳','الوقت المسجل اليوم',`${money(sum(state.time.filter(x=>x.date===today()),'minutes'))} دقيقة`],['✅','المهام المنجزة',`${n(state.tasks.filter(x=>x.done))} / ${n(state.tasks)}`],['🏋️','جلسات تمرين مكتملة',String(Object.values(state.finished).filter(Boolean).length)],['📚','ساعات المذاكرة المسجلة',`${(sum(state.study,'minutes')/60).toFixed(1)} ساعة`],['💰','الدخل المسجل',`${money(sum(state.finance.filter(x=>x.type==='income'),'amount'))} ج`],['🎯','عدد الأهداف',String(n(state.goals))]];el('reportCards').innerHTML=cards.map(([icon,label,val])=>`<article class="report-card"><span>${icon}</span><small>${label}</small><strong>${val}</strong></article>`).join('');const max=1440;el('reportBars').innerHTML=Array.from({length:7},(_,i)=>{const date=addDays(today(),i-6);const val=sum(state.time.filter(x=>x.date===date),'minutes');return `<div class="report-day"><span>${esc(date.slice(5))}</span><div class="report-track"><i style="width:${Math.min(100,val/max*100)}%"></i></div><b>${val} د</b></div>`}).join('')}
const oldLeithReply=leithReply;
leithReply=function(q){const v=String(q||'');if(/افتكر|ذاكرة|ذاكرتك|فاكر|تذكر|memory/.test(v)){if(!state.memories.length)return '🧠 لسه ما سجلتش ذكريات في قسم ذاكرة ليث. تقدر تضيف هدف أو تفضيل أو قرار وأرجعلك بيه هنا.';return '🧠 دي المعلومات اللي سمحت لي أحتفظ بيها على الجهاز:\n'+state.memories.slice(-12).map(m=>`• ${m.text}`).join('\n')+'\nتقدر تصحح أو تحذف أي معلومة من قسم ذاكرة ليث.'}if(/مهام|تودو|to.do|task/.test(v))return `✅ عندك ${state.tasks.filter(t=>!t.done).length} مهمة غير منجزة من ${state.tasks.length} مسجلة. افتح قسم المهام وحدد أهم مهمة لليوم.`;if(/اهداف|أهداف|فاضل|progress/.test(v))return `🎯 مسجل ${state.goals.length} هدف قابل للقياس. افتح قسم الأهداف لمتابعة النسبة والأيام المتبقية.`;return oldLeithReply(q)};
const oldInit=init;
init=function(){oldInit();renderTasks();renderGoals();renderMemories();renderReports()};


// LEITH V2.3 Daily Intelligence — data-driven local CEO briefing.
// Archive is append/update by date, never an automatic deletion or reset.
state.dailyBriefs = Array.isArray(state.dailyBriefs) ? state.dailyBriefs : [];
const originalSaveForBrief = save;
save = function(){ const ok=originalSaveForBrief(); if(ok && typeof renderDailyBrief==='function') renderDailyBrief(); return ok; };
const briefSum=(arr,key)=>arr.reduce((a,x)=>a+(Number(x[key])||0),0);
const dateLabel=d=>new Date(`${d}T12:00:00`).toLocaleDateString('ar-EG',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
function briefModel(){
  const now=today(), yesterday=addDays(now,-1);
  const dayTime=briefSum(state.time.filter(x=>x.date===now),'minutes');
  const oldTime=briefSum(state.time.filter(x=>x.date===yesterday),'minutes');
  const dayStudy=briefSum(state.study.filter(x=>x.date===now),'minutes');
  const dayFood=briefSum(state.foods.filter(x=>x.date===now),'calories');
  const dayWater=briefSum(state.water.filter(x=>x.date===now),'ml');
  const prayers=Object.values(state.prayers[now]||{}).filter(Boolean).length;
  const habitCount=state.habits.filter(h=>autoHabit(h)??!!state.habitChecks[now]?.[h]).length;
  const completed=state.tasks.filter(x=>x.done).length;
  const due=state.tasks.filter(x=>!x.done && x.date && x.date<=now)
    .sort((a,b)=>(a.priority==='high'?-1:0)-(b.priority==='high'?-1:0)||String(a.date).localeCompare(String(b.date)));
  const open=state.tasks.filter(x=>!x.done);
  const goalSummary=state.goals.map(g=>{
    const target=Number(g.target)||0,current=Number(g.current)||0;
    const percentage=target>0?Math.max(0,Math.min(100,current/target*100)):0;
    const remaining=Math.max(0,target-current),days=daysUntil(g.due);
    const dayText=days===null?'لم تحدد موعدًا':days<0?`الموعد فات من ${Math.abs(days)} يوم`:days===0?'الموعد النهارده':`فاضل ${days} يوم`;
    return {name:String(g.title||'هدف'),current,target,remaining,unit:String(g.unit||''),percentage,days,dayText};
  });
  const period= new Date().getHours()<12?'صباح الخير':'أهلًا بيك';
  const topGoal=goalSummary.filter(g=>g.percentage<100).sort((a,b)=>(a.days??99999)-(b.days??99999))[0];
  const priorities=due.slice(0,3).map(t=>`${t.title}${t.date<now?' · متأخرة':' · موعدها اليوم'}`);
  if(!priorities.length) priorities.push(open.length?`عندك ${open.length} مهمة مفتوحة. اختار واحدة تبدأ بيها.`:'مفيش مهام مفتوحة حاليًا. اكتب أول أولوية لليوم.');
  if(topGoal) priorities.push(`قرّب من «${topGoal.name}»؛ الباقي ${money(topGoal.remaining)} ${topGoal.unit}.`);
  if(!dayTime && !dayStudy) priorities.push('ابدأ تسجيل أول جلسة مذاكرة أو استثمار للوقت علشان يظهر تقدمك الفعلي.');
  const summary=`${period} يا CEO! سجلت ${dayTime} دقيقة من رأس مال النهارده، وأنجزت ${completed} من ${state.tasks.length} مهمة إجمالًا. ${goalSummary.length?`بتتابع ${goalSummary.length} هدف محدد.`:'حدد هدف قابل للقياس عشان ليث يحسب لك الفاضل.'}`;
  const metrics=[
    {icon:'⏳',title:'وقت النهارده',value:`${money(dayTime)} / 1,440 د`,detail:`غير مسجل ${money(Math.max(0,1440-dayTime))} دقيقة`},
    {icon:'✅',title:'مهام منجزة',value:`${completed} / ${state.tasks.length}`,detail:`${open.length} مهمة مفتوحة`},
    {icon:'📚',title:'مذاكرة النهارده',value:`${dayStudy} دقيقة`,detail:'من الجلسات المسجلة فقط'},
    {icon:'💪',title:'تمارين مكتملة',value:`${Object.values(state.finished).filter(Boolean).length}`,detail:'من بداية سجل التمارين'},
    {icon:'🌿',title:'عادات النهارده',value:`${habitCount} / ${state.habits.length}`,detail:'متابعة العادات اليومية'},
    {icon:'🕌',title:'الصلوات المسجلة',value:`${prayers} / 5`,detail:'تذكير بالسجل فقط، مش تقييم للإيمان'}
  ];
  return {date:now,summary,metrics,goalSummary,priorities,
   extra:`مقارنة الوقت المسجل بأمس: ${oldTime} دقيقة أمس مقابل ${dayTime} دقيقة اليوم. ${dayFood?`السعرات المسجلة اليوم: ${dayFood}.`:''} ${dayWater?`المياه المسجلة: ${dayWater} مل.`:''}`};
}
function renderDailyBrief(){
  const model=briefModel();
  el('briefDate').textContent=dateLabel(model.date);
  el('briefLead').textContent=model.summary;
  el('briefKpis').innerHTML=model.metrics.map(x=>`<article class="brief-kpi"><span>${esc(x.icon)}</span><small>${esc(x.title)}</small><strong>${esc(x.value)}</strong><em>${esc(x.detail)}</em></article>`).join('');
  el('briefGoals').innerHTML=model.goalSummary.length?model.goalSummary.map(x=>`<article class="brief-goal"><div class="brief-goal-row"><b>${esc(x.name)}</b><span>${esc(x.dayText)}</span></div><div class="brief-goal-row"><strong>${x.percentage.toFixed(1)}%</strong><small>وصلت ${esc(money(x.current))} من ${esc(money(x.target))} ${esc(x.unit)} · الباقي ${esc(money(x.remaining))} ${esc(x.unit)}</small></div><div class="bar"><i style="width:${x.percentage}%"></i></div></article>`).join(''):'<p class="quiet">لسه مفيش أهداف رقمية مسجلة. افتح قسم الأهداف واضف قيمة مستهدفة وتاريخ نهاية.</p>';
  el('briefPriorities').innerHTML=model.priorities.map((x,i)=>`<div class="brief-priority"><span>${i+1}</span><p>${esc(x)}</p></div>`).join('');
  el('briefNote').textContent=model.extra;
  const sel=el('briefArchiveSelect'),old=sel.value;
  sel.innerHTML='<option value="">اختر عددًا محفوظًا</option>'+state.dailyBriefs.slice().reverse().map(b=>`<option value="${esc(b.date)}">${esc(b.date)}</option>`).join('');
  if(state.dailyBriefs.some(x=>x.date===old))sel.value=old;
}
function updateBriefArchive(){const item=state.dailyBriefs.find(x=>x.date===el('briefArchiveSelect').value);el('briefArchiveView').textContent=item?`${dateLabel(item.date)}\n${item.summary}\n\n${item.metrics.map(m=>`${m.title}: ${m.value}`).join(' · ')}\n\nالأهداف وقت الحفظ:\n${item.goalSummary.map(g=>`${g.name}: ${g.percentage.toFixed(1)}%، الباقي ${g.remaining} ${g.unit}، ${g.dayText}`).join('\n')||'لم تكن هناك أهداف محددة'}\n\nالأولويات:\n${item.priorities.join('\n')}`:'اختر عددًا محفوظًا من القائمة علشان تقرأه.'}
el('briefRefresh').onclick=renderDailyBrief;
el('briefSave').onclick=()=>{const m=briefModel(),at=state.dailyBriefs.findIndex(x=>x.date===m.date);if(at>=0){if(!confirm('في عدد محفوظ للنهارده. تحب تحدّثه بالبيانات الحالية؟'))return;state.dailyBriefs[at]=m;}else state.dailyBriefs.push(m);if(save()){el('briefArchiveSelect').value=m.date;updateBriefArchive();alert('✓ تم حفظ عدد اليوم في أرشيف المتصفح. صدّر نسخة JSON لحماية النسخة خارج الجهاز.')}};
el('briefArchiveSelect').onchange=updateBriefArchive;
el('briefPrint').onclick=()=>window.print();
const baseReply=leithReply;
leithReply=function(query){const q=String(query||'');if(/وصلت|فاضل|ملخص|الموجز|الجورنال|صباح|تقدم|تقدمي|إنجاز|انجاز|brief|daily/.test(q)){
 const m=briefModel();return `📰 LEITH DAILY INTELLIGENCE — ${dateLabel(m.date)}\n${m.summary}\n\n🎯 الأهداف:\n${m.goalSummary.map(g=>`• ${g.name}: ${g.percentage.toFixed(1)}%، الباقي ${money(g.remaining)} ${g.unit} (${g.dayText})`).join('\n')||'لسه مفيش أهداف رقمية مسجلة'}\n\n📋 أولوياتك:\n${m.priorities.map(x=>'• '+x).join('\n')}\n\nملحوظة: دي قراءة تلقائية لسجلاتك المحلية، مش ذكاء اصطناعي سحابي.`;
 }return baseReply(query)};
const oldInitBrief=init;
init=function(){oldInitBrief();renderDailyBrief()};


// LEITH V2.4 · Standalone sections + highly visible personalized local advisor.
// IMPORTANT: preserve KEY and old state, do not rename localStorage namespace.
const routeIds=new Set(['ceo','leith-ai','briefing','tasks','goals','health','faith','habits','time','mind','finance','reports','vision','memory','library']);
function route(){
  let target=decodeURIComponent((window.location.hash||'#ceo').slice(1));
  if(!routeIds.has(target))target='ceo';
  document.querySelectorAll('main > section[data-view]').forEach(node=>{
    const active=node.id===target;
    node.classList.toggle('is-current',active);
    node.setAttribute('aria-hidden',active?'false':'true');
  });
  document.querySelectorAll('.tabs a').forEach(a=>{
    const active=a.dataset.route===target;
    a.classList.toggle('active',active);
    if(active)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
  });
  document.title=(document.querySelector('.tabs a.active span:last-child')?.textContent||'الرئيسية')+' · LEITH CORPORATION';
  window.scrollTo({top:0,behavior:'instant'});
}
window.addEventListener('hashchange',route);
function timeGreeting(){const h=new Date().getHours();return h<12?'صباح الخير':h<18?'مساء الخير':'مساء النور'}
function getLeithNudge(){
 const d=today(),names=['الفجر','الظهر','العصر','المغرب','العشاء'];
 const prayed=names.filter(p=>state.prayers[d]?.[p]);const notRecorded=names.filter(p=>!state.prayers[d]?.[p]);
 const open=state.tasks.filter(t=>!t.done);
 const due=open.filter(t=>t.date&&t.date<=d).sort((a,b)=>(a.date||'').localeCompare(b.date||''));
 const goals=state.goals.map(g=>({title:g.title,remaining:Math.max(0,Number(g.target)-Number(g.current)),unit:g.unit||'',days:daysUntil(g.due),progress: Number(g.target)>0?Math.round(Number(g.current)/Number(g.target)*100):0}));
 const soon=goals.filter(g=>g.remaining>0).sort((a,b)=>(a.days??99999)-(b.days??99999))[0];
 const used=state.time.filter(t=>t.date===d).reduce((n,x)=>n+(Number(x.minutes)||0),0);
 const study=state.study.filter(t=>t.date===d).reduce((n,x)=>n+(Number(x.minutes)||0),0);
 let notes=[];
 if(notRecorded.length)notes.push(`🕌 الصلوات اللي لسه ما سجلتهاش: ${notRecorded.join('، ')}. لو صليت ومش سجلت، حدّث المتابعة.`);
 else notes.push('🕌 سجلت الصلوات الخمس النهارده. ربنا يتقبل منك.');
 if(soon)notes.push(`🎯 هدف «${soon.title}»: وصلت ${Math.max(0,Math.min(100,soon.progress))}%، وفاضل ${money(soon.remaining)} ${soon.unit}${soon.days===null?'':soon.days>=0?`، قدامك ${soon.days} يوم`:`، الموعد فات من ${-soon.days} يوم`}.`);
 else notes.push('🎯 سجّل هدفًا بتاريخ وقيمة مستهدفة، وأنا هقولك كل يوم فاضل كام.');
 if(due.length)notes.push(`✅ عندك ${due.length} مهمة مستحقة أو متأخرة. البداية: «${due[0].title}».`);
 else if(open.length)notes.push(`✅ عندك ${open.length} مهمة مفتوحة. اختار واحدة وابدأ بيها.`);
 else notes.push('✅ مفيش مهام مفتوحة مسجلة.');
 return {notes,prayed,notRecorded,open,soon,used,study,d};
}
function renderLeithCockpit(){
 if(!document.getElementById('leithTodayMessage'))return;
 const n=getLeithNudge();
 el('leithGreeting').textContent=timeGreeting()+'! أنا ليث ✦';
 el('leithTodayMessage').textContent=n.notes.join('\n');
 el('aiDailyCallout').textContent='✦ رسالة ليث النهارده: '+n.notes.join('  |  ');
 el('ceoPrayers').textContent=`${n.prayed.length} / 5`;
 el('ceoPrayerMessage').textContent=n.notRecorded.length?`غير مسجلة: ${n.notRecorded.join('، ')}`:'الصلوات الخمس مسجلة';
 el('ceoTasks').textContent=String(n.open.length);
 el('ceoTaskMessage').textContent=n.open.length?'مهام مفتوحة تحتاج ترتيب':'لا توجد مهام مفتوحة';
 el('ceoGoal').textContent=n.soon?`${Math.max(0,Math.min(100,n.soon.progress))}%`:'—';
 el('ceoGoalMessage').textContent=n.soon?`${n.soon.title}: فاضل ${money(n.soon.remaining)} ${n.soon.unit}`:'أضف هدفًا قابلًا للقياس';
 el('ceoGym').textContent=String(Object.values(state.finished).filter(Boolean).length);
 el('ceoSpent').textContent=money(n.used);el('ceoUnlogged').textContent=money(Math.max(0,1440-n.used));
 el('ceoTimeFill').style.width=`${Math.min(100,n.used/1440*100)}%`;
 el('liveClock').textContent=new Date().toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit',hour12:false});
}
const v24PreviousSave=save;
save=function(){const result=v24PreviousSave();if(result)renderLeithCockpit();return result};
const v24OldReply=leithReply;
leithReply=function(q){
 const text=String(q||'');const n=getLeithNudge();
 if(/صليت|صلواتي|صلاة النهارده|صلاه النهارده|الصلاة اليوم/.test(text))return `🕌 المسجل عندي ${n.prayed.length} من 5 صلوات النهارده. ${n.notRecorded.length?`اللي مش مسجلين: ${n.notRecorded.join('، ')}. التسجيل مش معناه إنك ما صليتش؛ اضغط على قسم الدين وحدّث سجلك.`:'كلهم متسجلين، ربنا يتقبل منك.'}`;
 if(/اولويات|أولويات|ابدأ بإيه|ابدا بايه|محتاج اعمل|اعمل ايه/.test(text))return '✦ اقتراحي لخطواتك القادمة، بناءً على اللي سجلته:\n'+n.notes.map((x,i)=>`${i+1}. ${x}`).join('\n');
 if(/هدف|اهداف|أهداف|فاضل|وصلت|تقدمي/.test(text)){
  return state.goals.length?'🎯 أهدافك المسجلة:\n'+state.goals.map(g=>{let current=Number(g.current)||0,target=Number(g.target)||0,rest=Math.max(0,target-current),days=daysUntil(g.due),p=target>0?Math.round(Math.min(100,current/target*100)):0;return `• ${g.title}: وصلت ${p}%، الباقي ${money(rest)} ${g.unit||''}${days===null?'':days>=0?` · ${days} يوم على الموعد`:` · الموعد فات من ${-days} يوم`}`}).join('\n'):'🎯 لسه مفيش أهداف رقمية مسجلة. افتح قسم الأهداف، اكتب هدفك والقيمة اللي عايز توصلها وتاريخها.';
 }
 return v24OldReply(q)
};
document.querySelectorAll('[data-ceo-ask]').forEach(b=>b.addEventListener('click',()=>{window.location.hash='#leith-ai';setTimeout(()=>{askLeith(b.dataset.ceoAsk);el('aiQuestion').focus()},90)}));
el('assistantFocus').onclick=()=>el('aiQuestion').focus();
const v24OldInit=init;
init=function(){v24OldInit();renderLeithCockpit();route()};
setInterval(()=>{if(document.getElementById('liveClock'))el('liveClock').textContent=new Date().toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit',hour12:false})},60000);

init();

// LEITH 2.5 — bounded local assistant; no cloud keys and no ungrounded activity claims.
const LEITH_LAST_VISIT='leith_corporation_last_visit_v25';
const leithPreviousVisit=localStorage.getItem(LEITH_LAST_VISIT);
const leithVisitDate=leithPreviousVisit && /^\d{4}-\d\d-\d\d$/.test(leithPreviousVisit)?leithPreviousVisit:null;
const leithAwayDays=leithVisitDate?Math.max(0,Math.round((new Date(today()+'T12:00:00')-new Date(leithVisitDate+'T12:00:00'))/86400000)):0;
try{localStorage.setItem(LEITH_LAST_VISIT,today())}catch{}
const drawer=document.getElementById('leithDrawer'),fab=document.getElementById('leithFab'),backdrop=document.getElementById('leithBackdrop');
function updateLeithDrawer(){
 const n=getLeithNudge(),pr=5-n.notRecorded.length;
 document.getElementById('leithWelcome').textContent=leithAwayDays>=1?`👋 نورت الشركة من تاني! آخر زيارة مسجلة من ${leithAwayDays} يوم. اللي فات كان غير متابع من الموقع، مش معناه إنك قصّرت. تعالى نراجع آخر سجلاتك.`:`✦ ${timeGreeting()}! جاهز أراجع معاك اللي سجلته النهارده، وأقولك فاضل إيه.`;
 const stats=[['الصلوات المسجلة',`${pr} / 5`],['مهام مفتوحة',String(n.open.length)],['الدقائق المسجلة',String(n.used)],['أهداف مسجلة',String(state.goals.length)]];
 const grid=document.getElementById('leithMiniStats');grid.replaceChildren();
 stats.forEach(([name,value])=>{const node=document.createElement('div');node.className='drawer-stat';const s=document.createElement('small'),b=document.createElement('b');s.textContent=name;b.textContent=value;node.append(s,b);grid.append(node)});
 document.getElementById('leithSummary').textContent=n.notes.join('\n\n');
 document.getElementById('leithNotice').hidden=leithAwayDays<1;
}
function openLeith(){updateLeithDrawer();backdrop.hidden=false;drawer.setAttribute('aria-hidden','false');fab.setAttribute('aria-expanded','true');drawer.classList.add('is-open');document.body.style.overflow='hidden';document.getElementById('leithDrawerInput').focus()}
function closeLeith(){drawer.classList.remove('is-open');drawer.setAttribute('aria-hidden','true');fab.setAttribute('aria-expanded','false');backdrop.hidden=true;document.body.style.overflow='';fab.focus()}
fab.addEventListener('click',()=>drawer.classList.contains('is-open')?closeLeith():openLeith());
document.getElementById('leithClose').addEventListener('click',closeLeith);backdrop.addEventListener('click',closeLeith);document.addEventListener('keydown',e=>{if(e.key==='Escape'&&drawer.classList.contains('is-open'))closeLeith()});
function drawerAnswer(question){const log=document.getElementById('leithDrawerMessages');const add=(t,klass)=>{const e=document.createElement('div');e.className='drawer-msg '+klass;e.textContent=t;log.append(e);log.scrollTop=log.scrollHeight};add(question,'user');const q=question.trim();
 const links=[[/افتح.*(جيم|صحة|صحتي)/,'health'],[/افتح.*(دين|صلاة|صلوات)/,'faith'],[/افتح.*(مال|فلوس|مصروف)/,'finance'],[/افتح.*(أهداف|هدف)/,'goals'],[/افتح.*(مهام|تودو)/,'tasks'],[/افتح.*(مذاكر|تعلم)/,'mind'],[/افتح.*(جورنال|موجز|تقرير يوم)/,'briefing'],[/افتح.*(عادات)/,'habits'],[/افتح.*(تقرير|تقارير)/,'reports'],[/افتح.*(وقت)/,'time']];const target=links.find(([rx])=>rx.test(q));
 if(target){add('✦ هفتح لك الصفحة دلوقتي.','bot');closeLeith();window.location.hash='#'+target[1];return;}
 add(leithReply(q),'bot')}
document.getElementById('leithDrawerForm').addEventListener('submit',e=>{e.preventDefault();const input=document.getElementById('leithDrawerInput');const q=input.value.trim();if(!q)return;input.value='';drawerAnswer(q)});
document.querySelectorAll('[data-drawer-ask]').forEach(button=>button.addEventListener('click',()=>drawerAnswer(button.dataset.drawerAsk)));
const previousDrawerSave=save;
save=function(){const ok=previousDrawerSave();if(ok)updateLeithDrawer();return ok};
updateLeithDrawer();

// Team advisor quick routes — saved LEITH app state is unchanged.
document.querySelectorAll('[data-agent-route]').forEach(link=>link.addEventListener('click',()=>closeLeith()));

// Local-only access gate. This is a visual lock, not real authentication.
(function(){
 const overlay=document.getElementById('leithAccess');const form=document.getElementById('accessForm');if(!overlay||!form)return;
 const unlocked=sessionStorage.getItem('leith_ui_unlocked')==='yes';
 if(unlocked){overlay.hidden=true;return}
 document.getElementById('accessCode').focus();
 form.addEventListener('submit',e=>{e.preventDefault();const code=document.getElementById('accessCode').value;
 if(code==='lyf'){try{sessionStorage.setItem('leith_ui_unlocked','yes')}catch{}overlay.hidden=true;document.getElementById('accessError').textContent='';}
 else{document.getElementById('accessError').textContent='رمز غير صحيح، حاول تاني';document.getElementById('accessCode').value='';}});
})();


// TITAN-01 health tracking inside ATLAS. These additions are local-only and retain the prior v1 records.
state.titan01 = state.titan01 && typeof state.titan01 === 'object' ? state.titan01 : {habits:{},activity:{}};
state.titan01.habits ||= {};
state.titan01.activity ||= {};
const TITAN_START='2026-12-01', TITAN_END='2027-01-01';
const titanDateInput=el('titanDate');
const titanClampDate=d=>d<TITAN_START?TITAN_START:d>TITAN_END?TITAN_END:d;
let titanDate=titanClampDate(today());
const titanDays=['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];
const titanPlan={0:{name:'مشي سريع',kind:'مشي'},1:{name:'مقاومة B',kind:'B'},2:{name:'مشي سريع',kind:'مشي'},3:{name:'مقاومة A',kind:'A'},4:{name:'مشي وتحمل',kind:'مشي'},5:{name:'راحة واستشفاء',kind:'راحة'},6:{name:'مقاومة A',kind:'A'}};
const titanExercises={A:[['Leg Press','3 × 12'],['Chest Press','3 × 12'],['Lat Pulldown','3 × 12'],['Glute Bridge','3 × 15'],['Dead Bug','3 × 8 لكل جانب']],B:[['Incline Push-ups','3 × 10'],['Seated Row','3 × 12'],['Leg Curl','3 × 12'],['Step-ups','3 × 8 لكل رجل'],['Calf Raises','3 × 15'],['Plank','3 × 20 ثانية']]};
const titanHabitLabels=['الالتزام بالوجبات','بدون سكر مضاف وحلويات','بدون مقليات ومعجنات','شرب مياه مناسبة','التمرين أو الراحة حسب الخطة','النوم 8 ساعات','تناول الخضار والفاكهة'];
const titanRoutine=[['07:00','استيقاظ وشرب المياه'],['07:30','مشي خفيف 10 دقائق'],['08:00','الفطار'],['12:00','ثمرة فاكهة'],['15:30','التمرين في أيام التدريب'],['17:00','الغداء'],['20:00','العشاء'],['22:00','الاستعداد للنوم'],['23:00','النوم حتى 07:00']];
const titanProtein=['سمك','فول وبيض','لحمة أو كفتة','فراخ','كبدة','عدس وبيض أو سمك','فراخ'];
const titanCurrentPlan=()=>titanPlan[new Date(titanDate+'T12:00:00').getDay()];
const titanWalkTarget=()=>[20,25,35,45][Math.min(3,Math.max(0,Math.floor((new Date(titanDate+'T12:00:00')-new Date(TITAN_START+'T12:00:00'))/86400000/7)))];
function renderTitan(){
 titanDateInput.value=titanDate;
 const d=titanDate, plan=titanCurrentPlan(), logs=state.titan01.habits[d]||{},activity=state.titan01.activity[d]||{};
 const day=new Date(d+'T12:00:00').getDay();
 const weight=state.body.filter(x=>x.bodyWeight>0&&x.date<=d).sort((a,b)=>a.date.localeCompare(b.date)).at(-1);
 el('titanLastWeight').innerHTML=weight?`${Number(weight.bodyWeight).toFixed(1)} <em>kg</em>`:'—';
 el('titanWeightChange').textContent=weight?`فرق البداية: ${(Number(weight.bodyWeight)-103).toFixed(1)} كجم · آخر قياس ${weight.date}`:'مفيش قياس مسجل حتى التاريخ ده';
 const foods=state.foods.filter(x=>x.date===d);
 el('titanCalories').innerHTML=foods.length?`${Math.round(foods.reduce((a,x)=>a+x.calories,0))} <em>kcal</em>`:'—';
 const water=state.water.filter(x=>x.date===d).reduce((a,x)=>a+x.amount,0);
 el('titanWater').innerHTML=`${(water/1000).toFixed(2)} <em>L</em>`;
 el('titanWaterDetail').textContent=(water/1000).toFixed(2);
 el('titanWaterBar').style.width=Math.min(100,water/2500*100)+'%';
 const hrs=state.sleep[d];el('titanSleep').innerHTML=hrs==null?'—':`${hrs} <em>h</em>`;
 el('titanSleepInput').value=hrs??'';
 const done=titanHabitLabels.filter((_,i)=>logs[i]===true).length;
 el('titanHabitsScore').textContent=`${done} / ${titanHabitLabels.length}`;
 el('titanDayLabel').textContent=`${titanDays[day]} · ${d}`;
 el('titanProgressText').textContent=Math.round(done/titanHabitLabels.length*100)+'%';
 el('titanProgressBar').style.width=done/titanHabitLabels.length*100+'%';
 el('titanHabitsList').innerHTML=titanHabitLabels.map((name,i)=>`<label class="titan-check"><input type="checkbox" data-titan-habit="${i}" ${logs[i]===true?'checked':''}><span>${esc(name)}</span></label>`).join('');
 el('titanWorkoutTitle').textContent=plan.name;
 el('titanWorkoutCaption').textContent=`${titanDays[day]} · ${plan.kind==='راحة'?'يوم استشفاء':plan.kind==='مشي'?`المشي التدريجي ${titanWalkTarget()} دقيقة`:'ابدأ بمجموعتين لكل تمرين في الأسبوع الأول'}`;
 el('titanExercises').innerHTML=plan.kind==='A'||plan.kind==='B'?titanExercises[plan.kind].map(([name,n])=>`<div class="titan-exercise"><strong>${esc(name)}</strong><small>${esc(n)}</small></div>`).join(''):`<p class="titan-hint">${plan.kind==='راحة'?'راحة ونوم واهتمام بالتغذية.':'مشي سريع حسب قدرتك. تقدر تقسم مدة المشي على مرتين.'}</p>`;
 el('titanWalkMinutes').value=activity.walk??'';
 el('titanWorkoutComplete').textContent=activity.complete?'✓ النشاط متسجل — اضغط للتراجع':'✓ تسجيل النشاط كمكتمل';
 el('titanWorkoutComplete').classList.toggle('is-complete',!!activity.complete);
 el('titanFoodEntries').innerHTML=foods.slice().reverse().map(x=>`<div class="titan-entry"><span>${esc(x.name)} · ${x.calories} kcal · ${x.protein}g بروتين</span><button type="button" data-titan-food-del="${esc(x.id)}" aria-label="حذف">×</button></div>`).join('')||'<p class="titan-hint">مفيش وجبات مسجلة للتاريخ ده.</p>';
 el('titanProteinDay').textContent=`بروتين اليوم المقترح (${titanDays[day]}): ${titanProtein[day]}`;
 el('titanWeightHistory').innerHTML=state.body.filter(x=>x.date===d).map(x=>`<div class="titan-entry"><span>${x.bodyWeight} كجم ${x.waist?`· محيط البطن ${x.waist} سم`:''}</span><button type="button" data-titan-weight-del="${esc(x.id)}" aria-label="حذف">×</button></div>`).join('')||'<p class="titan-hint">مفيش وزن مسجل في اليوم ده.</p>';
 el('titanRoutine').innerHTML=titanRoutine.map(([time,what])=>`<div><time>${time}</time><span>${what}</span></div>`).join('');
 el('titanWeek').innerHTML=[6,0,1,2,3,4,5].map(w=>`<div class="${day===w?'selected':''}"><b>${titanDays[w]}</b><span>${titanPlan[w].name}</span><small>${titanPlan[w].kind==='مشي'?`مشي ${titanWalkTarget()} د`:titanPlan[w].kind==='راحة'?'تعافي':'مقاومة'}</small></div>`).join('');
}
titanDateInput.addEventListener('change',e=>{if(/^\d{4}-\d{2}-\d{2}$/.test(e.target.value)){titanDate=titanClampDate(e.target.value);renderTitan()}});
el('titanPrevDate').onclick=()=>{titanDate=titanClampDate(addDays(titanDate,-1));renderTitan()};
el('titanNextDate').onclick=()=>{titanDate=titanClampDate(addDays(titanDate,1));renderTitan()};
el('titanToday').onclick=()=>{titanDate=titanClampDate(today());renderTitan()};
el('titanHabitsList').addEventListener('change',e=>{const box=e.target.closest('[data-titan-habit]');if(!box)return;state.titan01.habits[titanDate]||={};state.titan01.habits[titanDate][box.dataset.titanHabit]=box.checked;if(save())renderTitan()});
el('titanClearHabits').onclick=()=>{if(!confirm('تصفير تسجيلات العادات للتاريخ ده فقط؟'))return;delete state.titan01.habits[titanDate];if(save())renderTitan()};
el('titanWorkoutComplete').onclick=()=>{state.titan01.activity[titanDate]||={};const record=state.titan01.activity[titanDate];record.complete=!record.complete;const walk=el('titanWalkMinutes').value;record.walk=walk===''?null:Math.max(0,Math.min(300,Number(walk)||0));state.finished[titanDate]=record.complete;if(save()){renderTitan();renderHabits();renderReports()}};
el('titanWalkMinutes').addEventListener('change',e=>{const v=e.target.value;if(v!==''&&(!Number.isFinite(+v)||+v<0||+v>300)){alert('أدخل مدة بين 0 و300 دقيقة');return}state.titan01.activity[titanDate]||={};state.titan01.activity[titanDate].walk=v===''?null:+v;save()});
el('titanWaterAdd').onclick=()=>{state.water.push({id:id(),date:titanDate,amount:250});if(save()){renderTitan();renderHealth()}};
el('titanWaterUndo').onclick=()=>{const i=state.water.findLastIndex(x=>x.date===titanDate&&x.amount===250);if(i<0){alert('مفيش إضافة 250 مل للتراجع عنها.');return}state.water.splice(i,1);if(save()){renderTitan();renderHealth()}};
el('titanFoodForm').onsubmit=e=>{e.preventDefault();const calories=Number(el('titanFoodCalories').value),protein=Number(el('titanFoodProtein').value||0),name=el('titanFoodName').value.trim();if(!name||!Number.isFinite(calories)||calories<0||!Number.isFinite(protein)||protein<0)return;state.foods.push({id:id(),date:titanDate,name,calories,protein});if(save()){e.target.reset();renderTitan();renderHealth()}};
el('titanFoodEntries').onclick=e=>{const b=e.target.closest('[data-titan-food-del]');if(!b)return;state.foods=state.foods.filter(x=>x.id!==b.dataset.titanFoodDel);if(save()){renderTitan();renderHealth()}};
el('titanWeightForm').onsubmit=e=>{e.preventDefault();const bodyWeight=Number(el('titanWeightInput').value),waist=el('titanWaistInput').value;if(!Number.isFinite(bodyWeight)||bodyWeight<25||bodyWeight>300)return;let entry={id:id(),date:titanDate,bodyWeight};if(waist!==''){entry.waist=Number(waist);if(!Number.isFinite(entry.waist)||entry.waist<30||entry.waist>250)return}state.body.push(entry);if(save()){e.target.reset();renderTitan();renderHealth()}};
el('titanWeightHistory').onclick=e=>{const b=e.target.closest('[data-titan-weight-del]');if(!b)return;if(!confirm('حذف قياس الوزن ده؟'))return;state.body=state.body.filter(x=>x.id!==b.dataset.titanWeightDel);if(save()){renderTitan();renderHealth()}};
el('titanSleepForm').onsubmit=e=>{e.preventDefault();const hours=Number(el('titanSleepInput').value);if(!Number.isFinite(hours)||hours<0||hours>24)return;state.sleep[titanDate]=hours;if(save()){renderTitan();renderHabits()}};
// Keep TITAN display current after changes from the older site forms.
const titanOldRenderHealth=renderHealth;
renderHealth=function(){titanOldRenderHealth();renderTitan()};
renderTitan();

;(()=>{const n=document.querySelector('.tabs'),b=document.getElementById('menuToggle'),s=document.getElementById('drawerShade');function toggle(open){n.classList.toggle('open',open);s.hidden=!open;b.setAttribute('aria-expanded',String(open));}b.onclick=()=>toggle(!n.classList.contains('open'));s.onclick=()=>toggle(false);n.addEventListener('click',e=>{if(e.target.closest('a'))toggle(false)});document.addEventListener('keydown',e=>{if(e.key==='Escape')toggle(false)});document.getElementById('drawerExport').onclick=()=>document.getElementById('exportBtn').click();document.getElementById('drawerImport').onclick=()=>document.getElementById('importFile').click();})();
