/* LEITH HERITAGE V4: optional executive insights and weekly self-review.
 * Uses the exact V4 state key and preserves all app sections, cloud and JSON export.
 */
(() => {
  'use strict';
  const KEY='leith_heritage_v4_state';
  const $=id=>document.getElementById(id);
  const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
  const shifted=n=>{const d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()+n);return iso(d);};
  function read(){try{return JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch{return {}}}
  function write(next){try{localStorage.setItem(KEY,JSON.stringify(next));window.dispatchEvent(new CustomEvent('leith:v4-update',{detail:{lifeRatings:next.lifeRatings,weeklyReviews:next.weeklyReviews}}));window.dispatchEvent(new Event('leith:local-changed'));return true}catch(e){console.warn('V4 extras save:',e);alert('التخزين المحلي غير متاح. لم يتم حفظ التغييرات؛ صدّر نسخة بيانات.');return false}}
  const labels=[['faith','الدين'],['body','الصحة'],['mind','العقل'],['skills','المهارات'],['career','المستقبل'],['money','المال'],['balance','التوازن']];
  const vals=s=>labels.map(([k])=>Math.min(10,Math.max(0,Math.round(Number(s.lifeRatings?.[k])||0))));
  function chart(values){
    const X=150,Y=150,R=116,N=7;
    const poly=v=>v.map((n,i)=>{const a=-Math.PI/2+i*2*Math.PI/N,rad=R*n/10;return `${(X+Math.cos(a)*rad).toFixed(1)},${(Y+Math.sin(a)*rad).toFixed(1)}`}).join(' ');
    const polygons=[2,4,6,8,10].map(n=>`<polygon points="${poly(Array(N).fill(n))}" fill="none" stroke="#314761" stroke-width="1"/>`).join('');
    const axes=labels.map((_,i)=>{const a=-Math.PI/2+i*2*Math.PI/N;return `<line x1="${X}" y1="${Y}" x2="${(X+R*Math.cos(a)).toFixed(1)}" y2="${(Y+R*Math.sin(a)).toFixed(1)}" stroke="#314761"/>`}).join('');
    const dots=values.map((v,i)=>{const a=-Math.PI/2+i*2*Math.PI/N,r=R*v/10;return `<circle cx="${X+r*Math.cos(a)}" cy="${Y+r*Math.sin(a)}" r="3.6" fill="#D5EEFF"/>`}).join('');
    return `<defs><linearGradient id="v4Gradient" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#8CC7FF" stop-opacity=".63"/><stop offset="1" stop-color="#2676DB" stop-opacity=".21"/></linearGradient></defs>${polygons}${axes}<polygon points="${poly(values)}" fill="url(#v4Gradient)" stroke="#77B9FF" stroke-width="3"/>${dots}<circle cx="150" cy="150" r="3" fill="#C8E3FF"/>`;
  }
  const ayat=[
    ['وَقُل رَّبِّ زِدْنِي عِلْمًا','سورة طه · الآية 114'],
    ['فَإِنَّ مَعَ الْعُسْرِ يُسْرًا','سورة الشرح · الآية 5'],
    ['إِنَّ اللَّهَ مَعَ الصَّابِرِينَ','سورة البقرة · الآية 153 (مقتطف)'],
    ['فَاذْكُرُونِي أَذْكُرْكُمْ','سورة البقرة · الآية 152 (مقتطف)'],
    ['وَأَن لَّيْسَ لِلْإِنسَانِ إِلَّا مَا سَعَىٰ','سورة النجم · الآية 39'],
    ['لَا يُكَلِّفُ اللَّهُ نَفْسًا إِلَّا وُسْعَهَا','سورة البقرة · الآية 286 (مقتطف)'],
    ['إِنَّ مَعَ الْعُسْرِ يُسْرًا','سورة الشرح · الآية 6']
  ];
  let syncing=false;
  function render(){if(syncing)return; syncing=true;try{
    const s=read(); const now=shifted(0),week=new Set(Array.from({length:7},(_,i)=>shifted(-i)));
    const open=(s.tasks||[]).filter(t=>!t.done);
    if($('v4Priority'))$('v4Priority').textContent=open[0]?.title||'ابدأ بأول مهمة جديدة';
    if($('v4WeekCompleted'))$('v4WeekCompleted').textContent=String((s.tasks||[]).filter(t=>t.done&&week.has(t.created||t.doneAt||'')).length);
    if($('v4DaysTracked'))$('v4DaysTracked').textContent=`${Object.keys(s.atlasDays||{}).filter(d=>week.has(d)).length} / 7`;
    if($('v4LifeSliders')){
      // Avoid resetting focus while user drags a slider.
      if(!document.activeElement?.matches('[data-life]'))$('v4LifeSliders').innerHTML=labels.map(([k,ar],i)=>`<div class="life-range"><label for="life-${k}">${ar}</label><input id="life-${k}" data-life="${k}" type="range" min="0" max="10" step="1" value="${vals(s)[i]}"><strong data-life-value="${k}">${vals(s)[i]}/10</strong></div>`).join('');
    }
    if($('v4Radar'))$('v4Radar').innerHTML=chart(vals(s));
    const days=Array.from({length:90},(_,i)=>shifted(i-89));
    let total=0,strong=0,latest='—';
    if($('v4Heatmap'))$('v4Heatmap').innerHTML=days.map(d=>{
      const doc=s.atlasDays?.[d];let value=Math.min(7,Array.isArray(doc?.habits)?doc.habits.length:0);
      if(doc){total++; latest=d; if(value>=5)strong++}
      let level=value===0?0:Math.min(4,Math.ceil(value/7*4));
      return `<span class="heat-cell ${level?'lv'+level:''}" title="${d} · ${value}/7 عادات" aria-label="${d}: ${value} عادات"></span>`;
    }).join('');
    if($('v4HeatCount'))$('v4HeatCount').textContent=`${total} يوم متابعة`;
    if($('v4TrackStrong'))$('v4TrackStrong').textContent=String(strong);
    if($('v4TrackLast'))$('v4TrackLast').textContent=latest;
    const reviews=s.weeklyReviews||[];
    if($('v4ReviewCount'))$('v4ReviewCount').textContent=`${reviews.length} مراجعة`;
    if($('v4ReviewRecent'))$('v4ReviewRecent').innerHTML=reviews.length?`<div class="micro-divider"></div><strong>آخر مراجعة · ${escape(reviews.at(-1).date)}</strong><p>${escape(reviews.at(-1).win)}</p>`:'<span class="muted">ابدأ بأول مراجعة حقيقية لأسبوعك.</span>';
    const weekday=new Date().getDay(); if($('v4Ayah'))$('v4Ayah').textContent=ayat[weekday][0];if($('v4AyahRef'))$('v4AyahRef').textContent=ayat[weekday][1];
  }catch(e){console.error('LEITH V4 insights:',e)} finally{syncing=false}}
  function init(){
    render();
    window.addEventListener('leith:v4-render',render);
    window.addEventListener('storage',e=>{if(e.key===KEY)render()});
    document.addEventListener('input',e=>{
      const el=e.target.closest('[data-life]');if(!el)return;
      const out=document.querySelector(`[data-life-value="${el.dataset.life}"]`);if(out)out.textContent=el.value+'/10';
      const s=read();s.lifeRatings={faith:0,body:0,mind:0,skills:0,career:0,money:0,balance:0,...s.lifeRatings,[el.dataset.life]:Number(el.value)};
      if(write(s) && $('v4Radar'))$('v4Radar').innerHTML=chart(vals(s));
    });
    $('v4ReviewForm')?.addEventListener('submit',e=>{
      e.preventDefault();const form=e.currentTarget;const win=form.elements.win.value.trim(),improve=form.elements.improve.value.trim();if(!win||!improve)return;
      const s=read();s.weeklyReviews=Array.isArray(s.weeklyReviews)?s.weeklyReviews:[];
      s.weeklyReviews.push({date:shifted(0),win:win.slice(0,500),improve:improve.slice(0,500)});
      s.weeklyReviews=s.weeklyReviews.slice(-100);
      if(write(s)){form.reset();render();}
    });
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();