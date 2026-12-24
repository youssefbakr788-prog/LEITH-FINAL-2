(()=>{'use strict';
const KEY='leith_heritage_v4_state',ACADEMY='leith_biomed_academy_v4',DAY=()=>new Date().toLocaleDateString('en-CA');let queue=Promise.resolve(),timer;
const open=()=>new Promise((res,rej)=>{let q=indexedDB.open('leith_v9_recovery',1);q.onupgradeneeded=()=>q.result.createObjectStore('snapshots',{keyPath:'day'});q.onsuccess=()=>res(q.result);q.onerror=()=>rej(q.error)});
const request=q=>new Promise((res,rej)=>{q.onsuccess=()=>res(q.result);q.onerror=()=>rej(q.error)});
const done=t=>new Promise((res,rej)=>{t.oncomplete=res;t.onerror=()=>rej(t.error);t.onabort=()=>rej(t.error)});
async function record(){let app=JSON.parse(localStorage.getItem(KEY)||'null');if(!app||app.version!==4||!Array.isArray(app.tasks))return;let academy=null;try{academy=JSON.parse(localStorage.getItem(ACADEMY)||'null')}catch{}
 let db=await open(),rows=await request(db.transaction('snapshots').objectStore('snapshots').getAll()),day=DAY(),t=db.transaction('snapshots','readwrite'),o=t.objectStore('snapshots');o.put({day,backup:{app:'LEITH V4 OFFLINE BACKUP',version:4,appState:app,academyState:academy,createdAt:new Date().toISOString()}});
 let days=[...new Set([...rows.map(x=>x.day),day])].sort();for(let k of days.slice(0,Math.max(0,days.length-14)))o.delete(k);await done(t);db.close();await render();
}
async function render(){let box=document.getElementById('so-recovery-list');if(!box)return;let db=await open(),rows=await request(db.transaction('snapshots').objectStore('snapshots').getAll());db.close();box.replaceChildren();for(let x of rows.reverse()){let row=document.createElement('div');row.className='so-row';let text=document.createElement('div');text.textContent=x.day;let btn=document.createElement('button');btn.textContent='تصدير النسخة';btn.onclick=()=>{let u=URL.createObjectURL(new Blob([JSON.stringify(x.backup)],{type:'application/json'})),a=document.createElement('a');a.href=u;a.download='LEITH-RECOVERY-'+x.day+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),5000)};row.append(text,btn);box.append(row)}if(!rows.length)box.textContent='لم يتم حفظ نسخة يومية بعد.'}
function run(){clearTimeout(timer);timer=setTimeout(()=>{queue=queue.then(record).catch(()=>{let b=document.getElementById('so-recovery-list');if(b)b.textContent='تعذر حفظ النسخة اليومية. استخدم التصدير اليدوي.'})},500)}
window.addEventListener('leith:local-changed',run);window.addEventListener('storage',e=>{if(e.key===ACADEMY)run()});if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run);else run()
})();
