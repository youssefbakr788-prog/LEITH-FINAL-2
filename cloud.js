const C=window.LEITH_CONFIG||{},META='leith_eternal_sync';
const sb=C.url&&C.anonKey&&window.supabase?supabase.createClient(C.url,C.anonKey):null;
let user=null,status=sb?'غير مسجل دخول':'Supabase لسه متظبطش في config.js',busy=false,timer;
const say=s=>{status=s;const e=document.getElementById('sync');if(e)e.textContent=s};
const queue=()=>{clearTimeout(timer);timer=setTimeout(sync,1500)};
async function sync(){if(!user||broken)return;if(busy)return queue();if(!navigator.onLine)return say('أوفلاين: محفوظ على الجهاز وهيترفع لما النت يرجع');busy=true;
try{say('جاري المزامنة…');const t=sb.from('leith_eternal');
const {data:row,error}=await t.select('data').eq('user_id',user.id).maybeSingle();if(error)throw error;
let m={};try{m=JSON.parse(localStorage.getItem(META))||{}}catch{}
const base=m.uid===user.id?m.base:undefined,remote=row?.data,local=S.updated;
const changed=remote&&remote.updated!==base,dirty=local&&local!==base;
let pull=changed&&remote.updated!==local;
if(pull&&(dirty||(m.uid&&m.uid!==user.id)))pull=confirm('فيه اختلاف بين الجهاز والسحابة.\nموافق: استخدم نسخة السحابة (هيتعمل Backup للجهاز)\nإلغاء: ارفع نسخة الجهاز');
if(pull){localStorage.setItem(KEY+'_backup',JSON.stringify(S));S={...structuredClone(blank),...remote};localStorage.setItem(KEY,JSON.stringify(S));render()}
else if(!remote||remote.updated!==S.updated){if(!S.updated)S.updated=new Date().toISOString();const r=await t.upsert({user_id:user.id,data:S});if(r.error)throw r.error;localStorage.setItem(KEY,JSON.stringify(S))}
localStorage.setItem(META,JSON.stringify({uid:user.id,base:S.updated}));say('تمت المزامنة ✓')}
catch(e){say('المزامنة فشلت: '+e.message)}finally{busy=false}}
if(sb){sb.auth.onAuthStateChange((_,s)=>{const id=user?.id;user=s?.user||null;if(user?.id!==id)setTimeout(()=>{render();sync()})});
addEventListener('online',sync);document.addEventListener('visibilitychange',()=>document.hidden||sync())}
function cloudCard(){if(!sb)return card('المزامنة',el('p',{id:'sync',textContent:status}));
if(user)return card('المزامنة',el('p',{textContent:user.email}),el('p',{id:'sync',textContent:status}),el('div',{className:'row'},btn('زامن الآن',()=>{sync()}),btn('خروج',()=>{sb.auth.signOut()})));
const mail=el('input',{type:'email',placeholder:'الإيميل',autocomplete:'email'}),pw=el('input',{type:'password',placeholder:'الباسورد',autocomplete:'current-password'});
const go=async f=>{const {data,error}=await sb.auth[f]({email:mail.value,password:pw.value});say(error?error.message:data.session?'تم الدخول':'افتح إيميلك وأكّد الحساب')};
return card('الدخول',mail,pw,el('div',{className:'row'},el('button',{textContent:'دخول',onclick:()=>go('signInWithPassword')}),el('button',{textContent:'حساب جديد',onclick:()=>go('signUp')})),el('p',{id:'sync',textContent:status}))}
