const KEY='leith_eternal_v1',app=document.getElementById('app');
const day=(d=new Date())=>new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10);
const blank={meals:{},saves:[],study:{},quran:{},target:0,tasks:[],goals:[],tx:[],projects:[],courses:[],done:{},water:{},health:{},wheel:{},notes:{},bottle:600,goal:3000,budget:0,save:0};
let S=structuredClone(blank),broken=false;
try{const raw=localStorage.getItem(KEY);if(raw)S={...S,...JSON.parse(raw)}}catch(e){broken=true}
const save=()=>{if(broken)return;S.updated=new Date().toISOString();try{localStorage.setItem(KEY,JSON.stringify(S));queue()}catch(e){alert('الحفظ فشل، صدّر نسخة احتياطية')}};
const el=(t,p={},...k)=>{const n=Object.assign(document.createElement(t),p);n.append(...k);return n};
const act=f=>{f();save();render()};
const card=(t,...k)=>el('section',{},el('h2',{textContent:t}),...k);
const btn=(t,f,on)=>el('button',{type:'button',textContent:t,className:on?'on':'',onclick:()=>act(f)});
const bar=(v,m)=>el('progress',{value:v,max:m||1});
function form(fields,label,f){const ins=fields.map(([ph,type,opts])=>opts?el('select',{ariaLabel:ph},...opts.map(o=>el('option',{textContent:o}))):el('input',{placeholder:ph,ariaLabel:ph,type,required:!ph.includes('اختياري'),step:'any',min:0}));
return el('form',{onsubmit:e=>{e.preventDefault();act(()=>f(ins.map(i=>i.value)))}},...ins,el('button',{textContent:label}))}
const list=(arr,row)=>el('ul',{},...arr.map((x,i)=>el('li',{},...row(x,i),btn('✕',()=>arr.splice(i,1)))));
const today=()=>S.done[day()]||={};
const checks=items=>el('div',{className:'row'},...items.map(n=>btn(n,()=>today()[n]=!today()[n],S.done[day()]?.[n])));
const note=k=>el('textarea',{rows:4,ariaLabel:'ملاحظات',value:S.notes[k]||'',oninput:e=>{S.notes[k]=e.target.value;save()}});
const xp=()=>S.tasks.filter(t=>t.done).length*20+Object.values(S.done).reduce((a,d)=>a+Object.values(d).filter(Boolean).length*5,0);
const num=(ph,v,f)=>el('label',{},ph+' ',el('input',{type:'number',min:0,value:v,onchange:e=>act(()=>f(+e.target.value))}));
const last=n=>Array.from({length:n},(_,i)=>day(new Date(Date.now()-(n-1-i)*864e5)));
const p=t=>el('p',{textContent:t}),sum2=a=>a.reduce((x,y)=>x+y,0),prayers=['الفجر','الظهر','العصر','المغرب','العشاء'];
function chart(v){if(!v.length)return p('لسه مفيش بيانات');const lo=Math.min(...v),hi=Math.max(...v),n=v.length;
const pts=v.map((x,i)=>[n>1?i*300/(n-1):150,75-(hi>lo?(x-lo)/(hi-lo):.5)*65].join());
const box=el('div',{className:'chart'});box.innerHTML=`<svg viewBox="-6 0 312 85" role="img" aria-label="رسم بياني"><polyline fill="none" stroke="#00C9C8" stroke-width="2" points="${pts.join(' ')}"/>${pts.map(q=>`<circle cx="${q.split(',')[0]}" cy="${q.split(',')[1]}" r="3" fill="#C6A15B"/>`).join('')}</svg>`;box.append(el('small',{textContent:`من ${lo} إلى ${hi}`}));return box}
const field=(label,type,v,f)=>el('label',{},label,el('input',{type,value:v??'',onchange:e=>act(()=>f(e.target.value))}));
const xpOn=d=>S.tasks.filter(t=>t.done&&t.dd===d).length*20+Object.values(S.done[d]||{}).filter(Boolean).length*5;
const del=(a,x)=>btn('✕',()=>a.splice(a.indexOf(x),1));
const goalCard=(title,per)=>card(title,form([['الهدف','text'],['المستهدف','number']],'أضف',([n,m])=>S.goals.push({n,m:+m,v:0,per})),el('ul',{},...S.goals.filter(g=>(g.per||'y')===per).map(g=>el('li',{},el('span',{},g.n,bar(g.v,g.m)),num('',g.v,v=>g.v=v),del(S.goals,g)))));
const taskCard=()=>card('مهام اليوم',form([['مهمة جديدة','text']],'أضف',([n])=>S.tasks.push({n})),el('ul',{},...S.tasks.filter(t=>!t.done||!t.dd||t.dd===day()).map(t=>el('li',{},btn(t.done?'✓':'○',()=>{t.done=!t.done;t.dd=t.done?day():''},t.done),el('span',{textContent:t.n}),del(S.tasks,t)))));
const sleep=h=>{if(h.bed&&h.wake){const m=t=>+t.slice(0,2)*60+ +t.slice(3);h.s=+(((m(h.wake)-m(h.bed)+1440)%1440)/60).toFixed(1)}return h};
const views={
'الرئيسية'(){const d=day(),x=xp(),pr=prayers.filter(n=>S.done[d]?.[n]).length,ml=sum2(S.water[d]||[]),open=S.tasks.find(t=>!t.done);return[
card('مهمة اليوم',p(open?open.n:pr<5?`سجّل صلاتك (${pr} من 5)`:ml<S.goal?'كمّل المياه':'أضف مهمة جديدة'),p(`المستوى ${(x/500|0)+1}، ${x} XP`),bar(x%500,500),p(`إنجاز النهاردة: ${xpOn(d)} XP`)),
taskCard(),
card('ملخص اليوم',p(`الصلاة ${pr} من 5`),bar(pr,5),p(`المياه ${ml} من ${S.goal} مل`),bar(ml,S.goal),p(`النوم ${S.health[d]?.s||'—'} ساعة`),p(`الرصيد ${sum2(S.tx.map(t=>t.t==='دخل'?t.a:-t.a))} ج.م`)),
card('تقدم الأهداف',...(S.goals.length?S.goals.map(g=>el('div',{},g.n,bar(g.v,g.m))):[p('ضيف أول هدف من LEITH')])),cloudCard()]},
LEITH(){const x=xp(),done=S.tasks.filter(t=>t.done).length;return[
card('الرتبة',el('p',{textContent:`${['مبتدئ','فارس','قائد','حكيم','أسطورة'][Math.min(4,x/500|0)]} — ${x} XP`}),bar(x%500,500),el('p',{textContent:`المهام المنجزة ${done} من ${S.tasks.length}`})),
taskCard(),goalCard('أهداف الأسبوع','w'),goalCard('أهداف الشهر','m'),goalCard('أهداف السنة','y'),
card('XP آخر 14 يوم',chart(last(14).map(xpOn))),
card('عجلة الحياة',...['الدين','الصحة','المال','العلم','الشغل','العلاقات','النفس'].map(a=>el('label',{className:'row'},`${a}: ${S.wheel[a]||0}/10`,el('input',{type:'range',max:10,value:S.wheel[a]||0,onchange:e=>act(()=>S.wheel[a]=+e.target.value)}))))]},
NOOR(){return[card('صلوات اليوم',checks(prayers),p(`التزام آخر 7 أيام: ${Math.round(sum2(last(7).map(d=>prayers.filter(n=>S.done[d]?.[n]).length))/35*100)}%`)),card('قراءة القرآن',num('صفحات النهاردة',S.quran[day()]||0,v=>S.quran[day()]=v),p(`آخر 7 أيام: ${sum2(last(7).map(d=>S.quran[d]||0))} صفحة`)),card('الأذكار والقرآن',checks(['أذكار الصباح','أذكار المساء','ورد القرآن'])),card('خواطر',note('noor'))]},
RIZQ(){const m=day().slice(0,7),sum=(t,p='')=>S.tx.filter(x=>x.t===t&&x.d.startsWith(p)).reduce((a,x)=>a+x.a,0);return[
card('الرصيد',el('p',{textContent:`${sum('دخل')-sum('مصروف')} ج.م`}),num('ميزانية الشهر',S.budget,v=>S.budget=v),bar(sum('مصروف',m),S.budget),el('p',{textContent:`مصروف الشهر ${sum('مصروف',m)}`}),num('المدخرات',S.save,v=>S.save=v)),
card('المعاملات',form([['النوع','',['مصروف','دخل']],['المبلغ','number'],['الوصف','text']],'سجّل',([t,a,n])=>S.tx.unshift({t,a:+a,n,d:day()})),list(S.tx,x=>[el('span',{textContent:`${x.d} · ${x.t} ${x.a} · ${x.n}`})])),
card('أهداف الادخار',form([['الهدف','text'],['المبلغ','number']],'أضف',([n,m])=>S.saves.push({n,m:+m,v:0})),el('ul',{},...S.saves.map(g=>el('li',{},el('span',{},`${g.n}: ${g.v} من ${g.m}`,bar(g.v,g.m)),num('',g.v,v=>g.v=v),del(S.saves,g))))),
card('ملخص الشهر',p(`دخل ${sum('دخل',m)}، مصروف ${sum('مصروف',m)}، الصافي ${sum('دخل',m)-sum('مصروف',m)} ج.م`)),
card('المشاريع',form([['مشروع','text']],'أضف',([n])=>S.projects.push({n})),list(S.projects,p=>[el('span',{textContent:p.n})]))]},
IDRIS(){const d=day(),st=S.study[d]||{};return[
card('كورس جديد',form([['اسم الكورس','text'],['المنصة','text']],'أضف',([n,pl])=>S.courses.push({n,p:pl,v:0,from:day()}))),
...S.courses.map(c=>card(c.n,p(c.p||''),bar(c.v,100),num('التقدم %',c.v,v=>c.v=Math.min(100,v)),num('دروس مكتملة',c.les||0,v=>c.les=v),num('دقائق التعلم',c.min||0,v=>c.min=v),field('البداية','date',c.from,v=>c.from=v),field('النهاية','date',c.to,v=>c.to=v),el('textarea',{rows:2,ariaLabel:'ملاحظات الكورس',value:c.note||'',oninput:e=>{c.note=e.target.value;save()}}),btn('حذف الكورس',()=>{if(confirm('تحذف الكورس؟'))S.courses.splice(S.courses.indexOf(c),1)}))),
card('المهارات، دقائق النهاردة',...['English','Excel','هندسة طبية','قراءة'].map(k=>num(k,st[k]||0,v=>S.study[d]={...st,[k]:v})),p(`آخر 7 أيام: ${sum2(last(7).map(x=>sum2(Object.values(S.study[x]||{}))))} دقيقة`)),
card('ملاحظات',note('idris'))]},
ATLAS(){const d=day(),w=S.water[d]||[],ml=w.reduce((a,b)=>a+b,0),h=S.health[d]||{};return[
card('المياه',el('p',{textContent:`${ml} من ${S.goal} مل (${Math.round(ml/(S.goal||1)*100)}%) · ${w.length} إزازة`}),bar(ml,S.goal),el('div',{className:'row'},btn(`+ إزازة ${S.bottle} مل`,()=>S.water[d]=[...w,S.bottle]),btn('تراجع',()=>S.water[d]=w.slice(0,-1))),num('حجم الإزازة (مل)',S.bottle,v=>S.bottle=v||600),num('الهدف (مل)',S.goal,v=>S.goal=v||3000),
el('ul',{},...Object.keys(S.water).sort().reverse().slice(0,14).map(k=>el('li',{textContent:`${k}: ${S.water[k].reduce((a,b)=>a+b,0)} مل`})))),
card('النوم',field('نمت','time',h.bed,v=>S.health[d]=sleep({...h,bed:v})),field('صحيت','time',h.wake,v=>S.health[d]=sleep({...h,wake:v})),p(`النهاردة ${h.s||'—'} ساعة، متوسط الأسبوع ${(a=>a.length?(sum2(a)/a.length).toFixed(1):'—')(last(7).map(k=>+S.health[k]?.s).filter(Boolean))}`),chart(last(14).map(k=>+S.health[k]?.s).filter(Boolean))),
card('الأكل',form([['النوع','',['فطار','غدا','عشا','سناك']],['الوجبة','text'],['السعرات (اختياري)','text']],'سجّل',([t,n,c])=>(S.meals[d]||=[]).push({t,n,c:+c||0})),list(S.meals[d]||[],x=>[el('span',{textContent:`${x.t}: ${x.n}${x.c?`، ${x.c} سعر`:''}`})])),
card('الوزن',num('الوزن (كجم)',h.w||'',v=>S.health[d]={...h,w:v}),num('المستهدف (كجم)',S.target||'',v=>S.target=v),p((w=>w&&S.target?`الفرق عن المستهدف ${Math.abs(w-S.target).toFixed(1)} كجم`:'سجّل وزنك والمستهدف')(Object.keys(S.health).sort().map(k=>S.health[k].w).filter(Boolean).pop())),chart(Object.keys(S.health).sort().map(k=>S.health[k].w).filter(Boolean).slice(-30))),
card('تمرين وعادات',checks(['Push','Pull','Legs','Chest + Back','Shoulders + Arms','مشي','أكل صحي']))]}};
let cur='الرئيسية';
function render(){document.body.dataset.d=cur.toLowerCase();
document.getElementById('nav').replaceChildren(...Object.keys(views).map(k=>el('button',{innerHTML:`<i aria-hidden="true">${{'الرئيسية':'⌂',LEITH:'▲',NOOR:'☪',RIZQ:'◈',IDRIS:'▤',ATLAS:'◆'}[k]}</i> ${k}`,className:k===cur?'on':'',onclick:()=>{cur=k;render()}})));
const backup=card('النسخ الاحتياطي',btn('تصدير',()=>{const a=el('a',{href:URL.createObjectURL(new Blob([JSON.stringify(S)],{type:'application/json'})),download:`leith-${day()}.json`});a.click()}),el('label',{},' استيراد ',el('input',{type:'file',accept:'.json',onchange:async e=>{try{const j=JSON.parse(await e.target.files[0].text());if(!Array.isArray(j.tasks)||!j.water)throw 0;if(confirm('استبدال البيانات الحالية بالنسخة؟'))act(()=>{S={...structuredClone(blank),...j};broken=false})}catch{alert('الملف مش نسخة LEITH صالحة')}}})));
app.replaceChildren(...views[cur](),...(cur==='الرئيسية'?[backup]:[]));
if(broken)app.prepend(card('تنبيه',el('p',{textContent:'البيانات المحفوظة تالفة، الحفظ متوقف عشان ماتتمسحش. استورد نسخة احتياطية.'})))}
const tick=()=>document.getElementById('now').textContent='أهلًا يا Jojo · '+new Date().toLocaleString('ar-EG',{dateStyle:'full',timeStyle:'short'});
tick();setInterval(tick,30000);render();
