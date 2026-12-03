/* Our Little Universe — customizable settings live in content.js */
const C = window.LOLA_CONTENT || {};
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const storageKey = 'lola-universe-v1';
let state = {}; try { state=JSON.parse(localStorage.getItem(storageKey))||{} } catch {state={}}
const persist=()=>{try{localStorage.setItem(storageKey,JSON.stringify(state))}catch{}};
const ids=['intro','secret','reveal','hub','cake','memories','quiz','letters','gifts','final'];
let current='intro',toastTimer=null;
const toast=msg=>{const el=$('#toast');el.textContent=msg;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),3000)};
function show(id){if(!ids.includes(id))id='intro';current=id;$$('.screen').forEach(el=>el.classList.toggle('active',el.id===id));window.scrollTo({top:0,behavior:'instant'});if(id==='reveal')playReveal();if(id==='quiz')drawQuestion();if(id==='gifts')drawGifts();if(id==='memories')drawMemory();if(id==='hub')updateCountdown();state.last=id;persist()}
$$('[data-back]').forEach(btn=>btn.addEventListener('click',()=>show('hub')));
$$('[data-open]').forEach(btn=>btn.addEventListener('click',()=>show(btn.dataset.open)));
$('#begin').addEventListener('click',()=>{musicStart();show('secret')});$('#brand').addEventListener('click',e=>{e.preventDefault();show('hub')});
$('#reset').addEventListener('click',()=>{if(confirm('تحبي تبدئي تجربة المفاجأة من الأول؟')){state.last='intro';persist();show('intro')}});

// Audio: gentle original WebAudio chimes; no copyrighted song or external audio required.
let audioCtx=null, musicOn=false, musicTimer=null;
function chime(f=440,d=.55,volume=.025){if(!musicOn)return;try{audioCtx ||= new (window.AudioContext||window.webkitAudioContext)();if(audioCtx.state==='suspended')audioCtx.resume();const osc=audioCtx.createOscillator(),g=audioCtx.createGain(),now=audioCtx.currentTime;osc.type='sine';osc.frequency.setValueAtTime(f,now);g.gain.setValueAtTime(.001,now);g.gain.exponentialRampToValueAtTime(Math.max(.001,volume),now+.03);g.gain.exponentialRampToValueAtTime(.001,now+d);osc.connect(g).connect(audioCtx.destination);osc.start(now);osc.stop(now+d+.03)}catch{}}
const notes=[392,493.88,587.33,493.88,440,523.25,659.25,523.25];let noteIndex=0;
function musicStart(){if(musicOn)return;musicOn=true;$('#music-label').textContent='ON';chime(523,.6);musicTimer=setInterval(()=>chime(notes[noteIndex++%notes.length],.8,.016),900)}
$('#music').addEventListener('click',()=>{if(musicOn){musicOn=false;clearInterval(musicTimer);$('#music-label').textContent='OFF'}else musicStart()});

// PIN is a playful step, not actual security. No data leaves this device.
let pass='';const pin=String(C.pin||'0101');
for(const digit of ['1','2','3','4','5','6','7','8','9','♡','0','↵']){let b=document.createElement('button');b.textContent=digit;b.type='button';b.addEventListener('click',()=>{if(digit==='↵')checkPin();else if(digit==='♡'){pass='';updatePin()}else if(pass.length<8){pass+=digit;updatePin();if(pass.length===pin.length)setTimeout(checkPin,250)}});$('#pad').appendChild(b)}
function updatePin(){$('#passDots').textContent='● '.repeat(pass.length)+'○ '.repeat(Math.max(0,pin.length-pass.length))}
function checkPin(){if(pass===pin){$('#passHint').textContent='فتحتي أول باب للحكاية 💖';setTimeout(()=>show('reveal'),450)}else{$('#passHint').textContent='مش دي الكلمة... جربي تاني أو اضغطي تخطي ❤️';pass='';updatePin()}}
$('#passDel').addEventListener('click',()=>{pass=pass.slice(0,-1);updatePin()});$('#passSkip').addEventListener('click',()=>show('reveal'));updatePin();

let revealTimers=[];
function playReveal(){revealTimers.forEach(clearTimeout);$('#revealMessage').hidden=true;$('#revealCount').hidden=false;let v=3;$('#revealCount').textContent=v;const go=()=>{if(current!=='reveal')return;v--;if(v>0){$('#revealCount').textContent=v;chime(370+v*95,.32);revealTimers.push(setTimeout(go,900))}else{$('#revealCount').hidden=true;$('#revealMessage').hidden=false;celebrate(95);chime(783,.8)}};revealTimers.push(setTimeout(go,1000))}
$('#revealNext').addEventListener('click',()=>show('hub'));

// Birthday is Jan 1 in Cairo. Show next occurrence, without age assumptions.
function updateCountdown(){const now=new Date();const cairo=new Intl.DateTimeFormat('en-CA',{timeZone:'Africa/Cairo',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',hourCycle:'h23'}).formatToParts(now);let parts={};cairo.forEach(p=>parts[p.type]=p.value);let yr=+parts.year;let month=+parts.month,day=+parts.day;const todayBirthday=(month===1 && day===1);if(todayBirthday){$('#birthdayChip').textContent='🎉 IT IS YOUR SPECIAL DAY · HAPPY BIRTHDAY LOLA';return}const nextYear=(month===1&&day===1)?yr:yr+(month>1||day>1?1:0);const target=new Date(`${nextYear}-01-01T00:00:00+02:00`);let delta=Math.max(0,target-now),days=Math.floor(delta/86400000),hours=Math.floor((delta%86400000)/3600000);$('#birthdayChip').textContent=`✦ 01.01.${nextYear} · ${days} days ${hours} hours until your birthday`}
setInterval(()=>{if(current==='hub')updateCountdown()},60000);

const candles=$$('#candles .candle');let blown=false;
function candleCheck(){if(!candles.every(c=>c.classList.contains('off')))return;blown=true;$('#wishBox').hidden=false;celebrate(40)}
candles.forEach(c=>c.addEventListener('click',()=>{c.classList.add('off');chime(620,.3);candleCheck()}));
$('#blowAll').addEventListener('click',()=>{candles.forEach((c,i)=>setTimeout(()=>{c.classList.add('off');chime(650+i*35,.3);candleCheck()},i*160))});
$('#cutCake').addEventListener('click',()=>{$('#cakeDone').hidden=false;$('#cutCake').hidden=true;celebrate(110);state.cake=true;persist();toast('يا رب كل أمنياتك تتحقق ❤️')});

const memories=C.memories||[
{title:'Our First Chapter',text:'أول صفحة من حكايتنا... هنا نحط صورتنا وأول ذكرى حلوة لينا. ❤️',image:'assets/memory-1.jpg'},
{title:'A Day to Remember',text:'في أيام بتعدي، وفي أيام بنفتكرها طول العمر. ✨',image:'assets/memory-2.jpg'},
{title:'Your Smile',text:'أحلى صورة بالنسبة لي دايمًا هي اللي بتكوني فيها بتضحكي. 💗',image:'assets/memory-3.jpg'},
{title:'The Little Things',text:'أجمل الحكايات أحيانًا بتبدأ من أبسط تفاصيل. 🌷',image:'assets/memory-4.jpg'},
{title:'More to Come',text:'وده مش آخر الألبوم... لسه في ذكريات كتير مستنيانا. ♡',image:'assets/memory-5.jpg'}];
let memoryIndex=0;
function drawMemory(){let m=memories[memoryIndex];$('#pageNum').textContent=String(memoryIndex+1).padStart(2,'0')+' / '+String(memories.length).padStart(2,'0');$('#memoryTitle').textContent=m.title;$('#memoryText').textContent=m.text;const img=$('#memoryImg');img.hidden=true;$('#photoFallback').hidden=false;img.onload=()=>{img.hidden=false;$('#photoFallback').hidden=true};img.onerror=()=>{img.hidden=true;$('#photoFallback').hidden=false};img.src=m.image||'';$('#prevMemory').disabled=memoryIndex===0;$('#nextMemory').disabled=memoryIndex===memories.length-1}
$('#prevMemory').addEventListener('click',()=>{memoryIndex=Math.max(0,memoryIndex-1);drawMemory()});$('#nextMemory').addEventListener('click',()=>{memoryIndex=Math.min(memories.length-1,memoryIndex+1);drawMemory()});

const questions=C.questions||[
{q:'لو عندنا يوم كامل فاضي، أحلى حاجة نعملها إيه؟',options:['نتمشى ونتكلم كتير','نتفرج على فيلم','ناكل حاجة حلوة','كل دول مع بعض'],answer:3},
{q:'إيه أكتر حاجة نفسي أشوفها على وشك؟',options:['القلق','الضحكة','الزعل','النعاس'],answer:1},
{q:'لو لقيتي نجمة ليكي في المجرة، هيكون اسمها إيه؟',options:['Lola','Moon','Dream','كلهم'],answer:0},
{q:'إيه الهدية اللي بفضل أقدمها ليكي؟',options:['ضحكة','وقت واهتمام','ذكريات','كل اللي فات'],answer:3},
{q:'آخر سؤال: مين بطلة الكون ده؟',options:['القمر','لولا ❤️','النجوم','كل الكواكب'],answer:1}];
let questionIndex=0,answered=false;
function drawQuestion(){answered=false;$('#questionNum').textContent=String(Math.min(questionIndex+1,questions.length)).padStart(2,'0')+' / '+String(questions.length).padStart(2,'0');$('#hearts').textContent='♥ '.repeat(questionIndex)+'♡ '.repeat(Math.max(0,questions.length-questionIndex));$('#quizFeedback').textContent='';const box=$('#quizBody');box.innerHTML='';if(questionIndex>=questions.length){box.innerHTML='<h3>كسبتي كل القلوب! 💖</h3><p>الحب مش امتحان، بس ضحكتك أحلى جائزة.</p>';let b=document.createElement('button');b.className='primary small';b.textContent='افتحي هداياكي 🎁';b.onclick=()=>show('gifts');box.append(b);state.quiz=true;persist();celebrate(70);return}let q=questions[questionIndex],h=document.createElement('h3');h.textContent=q.q;box.append(h);q.options.forEach((option,i)=>{const btn=document.createElement('button');btn.className='option';btn.textContent=option;btn.onclick=()=>{if(answered)return;answered=true;$$('#quizBody .option').forEach(b=>b.disabled=true);btn.style.background='#f783c34d';$('#quizFeedback').textContent=i===q.answer?'إجابة صح يا قمر! 💗':'برضه كسبتي قلب، عشان إنتي دايمًا كسبانة عندي 💗';chime(587,.5);setTimeout(()=>{questionIndex++;drawQuestion()},1100)};box.append(btn)})}

$('#envelope').addEventListener('click',()=>{const el=$('#envelope');el.classList.add('open');setTimeout(()=>{$('#letterPaper').hidden=false;$('#letterPaper').scrollIntoView({behavior:'smooth',block:'center'});state.letter=true;persist()},400)});

const gifts=C.gifts||[
{title:'A Little Promise',body:'أوعدك إني أفضل أسمعك وأحاول أخلي أيامك أحلى. 💗'},
{title:'A Memory',body:'أجمل لحظة مش لازم تكون كبيرة... المهم إننا كنا فيها سوا. 📸'},
{title:'For Your Smile',body:'دي هدية افتراضية: حضن كبير وضحكة من القلب. 🧸'},
{title:'Our Next Adventure',body:'مستني معاكِ ذكريات كتير لسه ما اتصورتش. 🗺️'},
{title:'The Final Gift',body:'أغلى هدية عندي هي وجودك. روحي للمفاجأة الأخيرة! ❤️'}];
function drawGifts(){const grid=$('#giftsGrid');grid.innerHTML='';gifts.forEach((g,i)=>{const b=document.createElement('button');b.className='gift'+(state['gift'+i]?' opened':'');b.innerHTML=`<span>${state['gift'+i]?'💝':'🎁'}</span><b>GIFT 0${i+1}</b>`;b.onclick=()=>{state['gift'+i]=true;persist();drawGifts();const detail=$('#giftDetail');detail.hidden=false;detail.innerHTML='';let h=document.createElement('h3'),p=document.createElement('p');h.textContent=g.title;p.textContent=g.body;detail.append(h,p);if(g.url){let a=document.createElement('a');a.href=g.url;a.target='_blank';a.rel='noopener';a.textContent='افتحي الهدية ↗';detail.append(a)}chime(659,.65);celebrate(20)};grid.append(b)})}

$('#finalCelebrate').addEventListener('click',()=>{celebrate(180);chime(783,.7);setTimeout(()=>chime(1046,.7),300)});$('#goHub').addEventListener('click',()=>show('hub'));
$('#saveCard').addEventListener('click',()=>{const canvas=document.createElement('canvas');canvas.width=1080;canvas.height=1350;const ctx=canvas.getContext('2d'),g=ctx.createLinearGradient(0,0,1080,1350);g.addColorStop(0,'#120c2c');g.addColorStop(.55,'#3a174c');g.addColorStop(1,'#100a24');ctx.fillStyle=g;ctx.fillRect(0,0,1080,1350);for(let i=0;i<180;i++){const x=Math.random()*1080,y=Math.random()*1350;ctx.fillStyle='rgba(255,220,245,'+(Math.random()*.65)+')';ctx.beginPath();ctx.arc(x,y,Math.random()*2.8,0,7);ctx.fill()}ctx.textAlign='center';ctx.fillStyle='#ffd6ee';ctx.font='40px Georgia';ctx.fillText('OUR LITTLE UNIVERSE',540,210);ctx.font='215px Georgia';ctx.fillText('♡',540,620);ctx.font='italic 120px Georgia';ctx.fillText('Forever Us',540,825);ctx.font='51px Georgia';ctx.fillText('Happy Birthday, Lola',540,960);ctx.font='30px Georgia';ctx.fillText('01.01  ·  Made with love',540,1090);const a=document.createElement('a');a.download='For-Lola-Birthday-Card.png';a.href=canvas.toDataURL('image/png');a.click();toast('بطاقتك جاهزة 💌')});

// Confetti is DOM based to work reliably on mobile.
function celebrate(count=65){const wrap=$('#confetti');for(let i=0;i<count;i++){let e=document.createElement('i');e.className='confetti';e.style.left=Math.random()*100+'%';e.style.background=['#ff8aca','#ffe6a5','#be8dff','#fff','#fc589f'][Math.floor(Math.random()*5)];e.style.animationDuration=(3+Math.random()*3)+'s';e.style.animationDelay=Math.random()*.8+'s';e.style.borderRadius=Math.random()>.5?'50%':'2px';wrap.append(e);setTimeout(()=>e.remove(),7100)}}

// Star field; reduced motion and paused page honored.
const sky=$('#sky'),ctx=sky.getContext('2d');let stars=[],w=0,h=0,raf;
function resize(){const d=Math.min(devicePixelRatio||1,2);w=innerWidth;h=innerHeight;sky.width=w*d;sky.height=h*d;ctx.setTransform(d,0,0,d,0,0);stars=Array.from({length:Math.min(170,Math.floor(w*h/5200))},()=>({x:Math.random()*w,y:Math.random()*h,r:.4+Math.random()*1.55,t:Math.random()*6.3,v:.004+Math.random()*.012}))}
function paint(){ctx.clearRect(0,0,w,h);for(const s of stars){if(!document.hidden)s.t+=s.v;const alpha=.16+.62*(.5+.5*Math.sin(s.t));ctx.beginPath();ctx.arc(s.x,s.y,s.r,0,Math.PI*2);ctx.fillStyle=`rgba(255,207,249,${alpha})`;ctx.fill()}if(!matchMedia('(prefers-reduced-motion: reduce)').matches)raf=requestAnimationFrame(paint)}
addEventListener('resize',resize);resize();paint();
// The user must explicitly activate audio. Resume previous page only on same device.
show(state.last&&ids.includes(state.last)?state.last:'intro');
