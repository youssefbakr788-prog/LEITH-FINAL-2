(()=>{'use strict';
const $=id=>document.getElementById(id),E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const make=(type,cls,html)=>{let x=document.createElement(type);x.className=cls;x.innerHTML=html;return x};
function init(){const api=window.leithV8;if(!api)return;
 // The only rank track is immediately below Daily Mission in LEITH.
 const rank=$('lg-ranks'),mission=$('lg-mission');if(rank&&mission)mission.after(rank);
 if($('so-rank'))$('so-rank').hidden=true; // legacy derived rank display; no underlying records altered
 // NOOR: one prayer control. The original checkboxes remain the data-binding targets, not visible UI.
 const plist=$('prayerList')?.closest('.panel');if(plist)plist.hidden=true;
 const lantern=$('lanternCard');if(lantern){let helper=make('p','final-note','اضغط على الفانوس لتسجيل الصلاة أو تصحيحها.');lantern.append(helper)}
 const ayah=$('v4Ayah')?.closest('.inspiration-panel');if(ayah)$('visualNoor').after(ayah);
 // RIZQ: real goal form shortcuts; no pre-filled amounts or fictional saved money.
 const future=$('so-future'),moneyForm=$('so-form-moneygoal');if(future&&moneyForm){const goals=make('div','final-goal-tiles',['الشقة','العربية','الزواج'].map((n,i)=>'<button type="button" data-final-goal="'+n+'"><span class="final-goal-image" style="--asset-pos:'+(i/3*100)+'%"></span><b>'+n+'</b><small>إضافة / تعديل هدف</small></button>').join('')+'<button type="button" data-final-goal="الشركة"><span class="final-goal-image" style="--asset-pos:100%"></span><b>الشركة</b><small>إضافة / تعديل هدف</small></button>');
 future.querySelector('.so-card-top').after(goals);
 goals.addEventListener('click',e=>{let b=e.target.closest('[data-final-goal]');if(!b)return;let label=b.dataset.finalGoal;let state=api.get();let match=(state.sentinel?.sovereign?.moneygoal||[]).find(x=>x.title===label);let edit=match&&future.querySelector('[data-so-edit="moneygoal"][data-id="'+CSS.escape(String(match.id))+'"]');if(edit){edit.click()}else{moneyForm.reset();moneyForm.elements.editId.value='';moneyForm.elements.title.value=label;}moneyForm.elements.title.focus()});
 }
 const academy=document.querySelector('#idris .idris-academy');if(academy){academy.prepend(make('div','final-academy-image','<span class="final-goal-image" style="--asset-pos:100%"></span>'));academy.querySelector('.mini-badge')?.remove()}
 if($('visualSkills'))$('visualSkills').hidden=true; // real interactive skill tree stays on screen
 // ATLAS: selected date drives the only water, sleep, walking and meal entry points.
 const date=$('atlasDate');if(date){$('ref-health').before(date.closest('.final-atlas-date'));date.max=api.today();$('final-atlas-today').onclick=()=>{date.value=api.today();date.dispatchEvent(new Event('change',{bubbles:true}))}}
 const weight=$('atlasWeight')?.closest('.stat');if(weight)$('atlasForm').before(weight);
 for(const id of ['atlasWater','atlasSleep','atlasScore']){let x=$(id)?.closest('.stat');if(x)x.hidden=true}
 const oldHabits=$('atlasHabitList')?.closest('.panel');if(oldHabits){const d=make('details','ref-details','<summary>سجل العادات السابق · محفوظ</summary>');oldHabits.before(d);d.append(oldHabits)}
 const former=$('workoutGrid')?.closest('.panel');if(former){const d=make('details','ref-details','<summary>جدول الحركة الأسبوعي الاختياري</summary>');former.before(d);d.append(former)}
 const atlasGrid=document.querySelector('.lg-atlas-grid');if(atlasGrid){let box=make('article','lg-card final-nutrition','<header><h3>🥗 NUTRITION · سجل التغذية</h3></header><form id="final-food-form" class="lg-form"><label class="final-food-wide">الوجبات والمشروبات<textarea name="meals" maxlength="1800" rows="4" placeholder="سجل اللي أكلته وشربته فعلاً"></textarea></label><label class="final-food-wide">ملاحظة اختيارية<textarea name="note" maxlength="800" rows="2" placeholder="الشبع، الطاقة، الاختيارات اللي ناسبتك"></textarea></label><button>حفظ التغذية</button></form><div id="final-food-history" class="lg-history"></div>');atlasGrid.append(box);
 const form=$('final-food-form');let lastDate='';const foodRender=()=>{let s=api.get(),d=date.value||api.today(),days=s.sentinel?.legacy?.days||{},r=days[d]?.nutrition||{};if(lastDate!==d||!form.contains(document.activeElement)){form.elements.meals.value=r.meals||'';form.elements.note.value=r.note||'';}lastDate=d;$('final-food-history').innerHTML=Object.entries(days).filter(([k,v])=>v.nutrition&&(v.nutrition.meals||v.nutrition.note)).sort(([a],[b])=>b.localeCompare(a)).slice(0,7).map(([k,v])=>'<div><b>'+E(k)+'</b><span>'+E(v.nutrition.meals||v.nutrition.note)+'</span></div>').join('')||'<p>لا توجد وجبات مسجلة بعد.</p>'};form.onsubmit=e=>{e.preventDefault();let d=date.value;if(!/^\d{4}-\d{2}-\d{2}$/.test(d)||d>api.today())return;let meals=form.elements.meals.value.trim(),note=form.elements.note.value.trim();if(api.update(s=>{s.sentinel??={};s.sentinel.legacy??={};s.sentinel.legacy.days??={};let r=s.sentinel.legacy.days[d]??={checks:{}};r.nutrition={meals,note}})){api.toast('تم حفظ التغذية');foodRender()}};window.addEventListener('leith:v4-render',foodRender);window.addEventListener('leith:atlas-date',foodRender);date.addEventListener('change',foodRender);foodRender()}
 // Date-dependent panels stay consistent across direct selection and calendar navigation.
 
}
document.readyState==='loading'?document.addEventListener('DOMContentLoaded',init):init();
})();
