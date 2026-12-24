(()=>{'use strict';
const $=id=>document.getElementById(id);
const iconById={
 'sv-tasks':'✓','sv-core':'◈','sv-balance':'◉','sv-calendar':'▦','sv-mind':'◎','sv-mood':'✳','sv-assistant':'✦','sv-hydration':'💧','sv-sleep':'☾','sv-habits':'✓','sv-reading':'▤',
 'so-profile':'♙','so-rank':'◆','so-timeline':'⌛','so-intelligence':'✦','so-time':'◷','so-brain':'✎','so-review':'✓','so-vision':'◎','so-memories':'▧','so-challenges':'⚑','so-recovery':'↺','so-heritage':'𓂀','so-custom':'⚙','so-training':'🏋','so-comparison':'⇄','so-energy':'⚡','so-bodyphotos':'▧','so-dhikr':'◌','so-quranreview':'☪','so-future':'◎','so-ideas':'✧','so-skilltree':'⌘','so-innovation':'⚙','so-career':'▣',
 'lanternCard':'☪','bodyLab':'✚'
};
function addIcons(){document.querySelectorAll('.sv-card[id],.so-card[id],.visual-card[id]').forEach(el=>{let h=el.querySelector('h3,h2');if(h&&!h.querySelector('.ref-icon')){const i=document.createElement('span');i.className='ref-icon';i.textContent=iconById[el.id]||'◆';i.setAttribute('aria-hidden','true');h.prepend(i)}})}
function mount(id,target){const el=$(id);if(el&&target)target.append(el)}
function detail(id,title){let el=document.createElement('details');el.className='ref-details';el.id=id;let s=document.createElement('summary');s.textContent=title;el.append(s);return el}
function init(){
 const home=$('leith'),dash=$('sentinelDashboard'),atlas=$('atlas'),idris=$('idris');if(!home||!dash||!atlas||!idris)return;
 // Move existing interactive nodes rather than clone or delete. The same state is retained.
 const health=document.createElement('div');health.className='sv-grid ref-health';health.id='ref-health';atlas.querySelector('.department-hero').after(health);
 ['sv-hydration','sv-sleep'].forEach(id=>mount(id,health));
 const skill=document.createElement('div');skill.className='sv-grid ref-reading';idris.querySelector('.department-hero').after(skill);mount('sv-reading',skill);
 const top=dash.querySelector('.sv-top'),bottom=dash.querySelector('.sv-bottom'),extra=dash.querySelector('.sv-extra'); 
 ['sv-calendar','sv-mind','sv-mood'].forEach(id=>mount(id,bottom));mount('sv-assistant',extra);
 const more=detail('ref-more','المزيد من أدوات LEITH · الملف الشخصي والوقت والذكريات والإعدادات');
 const rest=document.createElement('div');rest.className='ref-archive';more.append(rest);
 const habit=document.createElement('div');habit.className='sv-grid ref-habits';rest.append(habit);mount('sv-habits',habit);
 const legacy=[...home.children].filter(el=>el!==dash);for(const node of legacy)rest.append(node);
 home.append(more);
 // Keep goal creation close to the goals card, with a disclosure for less visual clutter.
 let goal=$('goalForm')?.closest('.panel');if(goal){let d=detail('ref-goal-editor','إدارة الأهداف وتعديلها');d.append(goal);$('sv-mind').append(d)}
 // All other historical widgets remain reachable from the archive.
 const profile=$('so-profile');if(profile){const btn=document.createElement('button');btn.type='button';btn.className='ref-more-button';btn.textContent='ملفي والتفاصيل';btn.onclick=()=>{more.open=true;profile.scrollIntoView({behavior:'smooth',block:'center'})};dash.querySelector('.so-modes')?.append(btn)}
 const sort=$('so-card-order');if(sort){sort.querySelector('[value="health"]').textContent='التقويم أولًا';sort.querySelector('[value="tasks"]').textContent='المهام أولًا';}
 const header=$('svSettings');if(header)header.textContent='⚙ الإعدادات';
 const artist=dash.querySelector('.sv-core-art');if(artist){let aura=document.createElement('div');aura.className='ref-aura';aura.setAttribute('aria-hidden','true');artist.prepend(aura);let spark=document.createElement('div');spark.className='ref-scan';spark.setAttribute('aria-hidden','true');artist.append(spark)}
 const tree=$('leafCount')?.closest('.visual-card');if(tree){tree.id='ref-olive-card';const old=tree.querySelector('svg');if(old)old.classList.add('ref-old-tree');const stage=document.createElement('div');stage.className='ref-olive-stage';stage.innerHTML='<img src="assets/noor-olive.png" alt="شجرة زيتون بإضاءة زمردية"><div class="ref-olive-light"></div><div id="ref-olive-progress" class="ref-olive-progress" aria-hidden="true"></div>';old?.after(stage);const hint=document.createElement('p');hint.className='ref-tree-hint';hint.textContent='كل ورقة مضيئة تمثل سورة حفظتها؛ الحفظ عبادة لا منافسة.';tree.append(hint);for(let i=0;i<37;i++){const leaf=document.createElement('span');leaf.setAttribute('aria-hidden','true');leaf.style.setProperty('--delay',(i%8)*.04+'s');$('ref-olive-progress').append(leaf)}}
 // Use dedicated colors and pictograms for department cards and navigation.
 const heroIcons={noor:'☪',rizq:'◈',idris:'⚙',atlas:'✚'};
 for(const [dept,symbol] of Object.entries(heroIcons)){const page=$(dept),h=page.querySelector('.department-hero');if(h){page.prepend(h);const existing=h.querySelector('.hero-symbol');if(existing)existing.textContent=symbol}}
 // Show imagery for real goals only, never fabricate savings or measurements.
 const jarLabels=['💰','👛','🏠'];document.querySelectorAll('#rizq .jar-unit').forEach((el,i)=>{const tag=document.createElement('span');tag.className='ref-jar-icon';tag.textContent=jarLabels[i]||'◆';tag.setAttribute('aria-hidden','true');el.prepend(tag)});
 addIcons();renderTree();
 window.addEventListener('leith:v4-render',renderTree);window.addEventListener('leith:local-changed',()=>setTimeout(renderTree,30));
}
function renderTree(){const p=$('ref-olive-progress');if(!p)return;let state=window.leithV8?.get();let n=Math.max(0,Math.min(37,state?.surahs?.length||0));[...p.children].forEach((el,i)=>el.classList.toggle('lit',i<n));$('ref-olive-card').style.setProperty('--tree-glow',String(.15+n/37*.65))}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
