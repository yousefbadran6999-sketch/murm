const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],root=document.documentElement,ar=()=>root.lang==='ar',T=(e,a)=>ar()?a:e;
const FIN={clay:['Clay','طيني','#c9482b','#f2d5ca'],moss:['Moss','زيتي','#55683a','#dbe2c9'],ink:['Ink','كحلي','#23304f','#cfd9ec'],chalk:['Chalk','أبيض','#f4f2ec','#e4e4e1']},PRICE=189;
let fin='clay',bag={};try{const b=JSON.parse(localStorage.murm_bag||'{}');for(const k in FIN)if(Number.isInteger(b[k])&&b[k]>0)bag[k]=Math.min(9,b[k])}catch{}

/* finish */
const box=$('#fin');for(const k in FIN){const b=document.createElement('button');b.type='button';b.setAttribute('role','radio');b.dataset.k=k;b.style.setProperty('--c',FIN[k][2]);b.onclick=()=>choose(k);box.append(b)}
box.onkeydown=e=>{const d={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];if(!d)return;e.preventDefault();const k=Object.keys(FIN),n=(k.indexOf(fin)+(ar()&&/Left|Right/.test(e.key)?-d:d)+k.length)%k.length;choose(k[n]);box.children[n].focus()};
function choose(k){fin=k;document.body.dataset.finish=k;$$('.shots img').forEach(i=>{const on=i.dataset.f===k;i.classList.toggle('on',on);i.alt=on?T(`Murm One in ${FIN[k][0]}`,`Murm One لون ${FIN[k][1]}`):''});[...box.children].forEach(b=>{const on=b.dataset.k===k;b.setAttribute('aria-checked',on);b.tabIndex=on?0:-1;b.textContent=T(FIN[b.dataset.k][0],FIN[b.dataset.k][1])})}

/* knob: sound starts only when the visitor turns it */
let vol=0,au;const marks=$('#marks');for(let i=0;i<=30;i++){const p=document.createElementNS('http://www.w3.org/2000/svg','path');p.setAttribute('d',i%5?'M0-112v-12':'M0-112v-24');p.setAttribute('transform',`rotate(${-135+i*9})`);marks.append(p)}
function sound(){if(au)return au;const c=new(window.AudioContext||window.webkitAudioContext),out=c.createGain(),lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=300;out.gain.value=0;lp.connect(out).connect(c.destination);[98,146.83,196,246.94,293.66].forEach((f,i)=>{for(const d of[-3,3]){const o=c.createOscillator(),g=c.createGain();o.type=i<2?'triangle':'sine';o.frequency.value=f;o.detune.value=d+i;g.gain.value=.1/(1+i*.35);o.connect(g).connect(lp);o.start()}});return au={c,out,lp}}
function turn(v,play=true){vol=Math.max(0,Math.min(100,Math.round(v)));$('#turn').setAttribute('transform',`rotate(${-135+vol*2.7})`);[...marks.children].forEach((p,i)=>p.classList.toggle('lit',vol>0&&i<=vol*.3));
  const w=vol===0?T('Off','مقفول'):vol<35?T('Late night','آخر الليل'):vol<65?T('Same as a conversation','زي صوت الكلام'):T('Fills the room','مالي الأوضة');$('#level').textContent=w;const k=$('#knob');k.setAttribute('aria-valuenow',vol);k.setAttribute('aria-valuetext',w);k.setAttribute('aria-label',T('Volume','الصوت'));
  if(play&&(vol||au)){const a=sound();a.c.resume();const t=a.c.currentTime;a.out.gain.setTargetAtTime((vol/100)**1.6*.55,t,.08);a.lp.frequency.setTargetAtTime(260+vol*14,t,.1)}}
const knob=$('#knob');let drag=null;const ang=e=>{const r=knob.getBoundingClientRect();return Math.atan2(e.clientY-r.top-r.height/2,e.clientX-r.left-r.width/2)*180/Math.PI};
knob.onpointerdown=e=>{knob.setPointerCapture(e.pointerId);drag={a:ang(e),v:vol}};
knob.onpointermove=e=>{if(!drag)return;let d=ang(e)-drag.a;d=(d+540)%360-180;drag.a=ang(e);drag.v=Math.max(0,Math.min(100,drag.v+d/2.7));turn(drag.v)};knob.onpointerup=knob.onpointercancel=()=>drag=null;
knob.onkeydown=e=>{const d={ArrowUp:5,ArrowRight:5,ArrowDown:-5,ArrowLeft:-5,Home:-100,End:100}[e.key];if(d){e.preventDefault();turn(vol+d)}};
document.addEventListener('visibilitychange',()=>{if(au)document.hidden?au.c.suspend():vol&&au.c.resume()});
new IntersectionObserver(([e])=>{if(!e.isIntersecting&&vol)turn(0)}).observe($('.listen'));

/* parts: scrolling pulls the speaker apart */
const N=24,pics=Array.from({length:N},()=>new Image()),cv=$('#parts'),cx=cv.getContext('2d'),sec=$('.open');let asked=false;
const ask=()=>{if(asked)return;asked=true;pics.forEach((p,i)=>{p.onload=draw;p.src=`img/o${String(i).padStart(2,'0')}.webp`})};
new IntersectionObserver(([e])=>e.isIntersecting&&ask(),{rootMargin:'120% 0px'}).observe(sec);
function draw(){const r=sec.getBoundingClientRect(),p=Math.max(0,Math.min(1,-r.top/(r.height-innerHeight))),q=Math.min(1,p/.55),f=Math.round(q*(N-1));
  const im=pics[f].naturalWidth?pics[f]:pics.find(x=>x.naturalWidth),b=cv.getBoundingClientRect(),d=Math.min(2,devicePixelRatio),W=Math.round(b.width*d),H=Math.round(b.height*d);if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}cx.clearRect(0,0,W,H);
  if(im){const s=Math.min(W/im.width*1.16,H/im.height);cx.drawImage(im,(W-im.width*s)/2,(H-im.height*s)/2,im.width*s,im.height*s)}
  const on=p<.3?-1:Math.min(3,Math.floor((p-.3)/.17));$$('#list li').forEach((l,i)=>l.classList.toggle('on',on<0||i===on))}
let tick=0;const ask2=()=>{tick||=requestAnimationFrame(()=>{tick=0;draw()})};addEventListener('scroll',ask2,{passive:true});addEventListener('resize',ask2);

/* bag */
const dlg=$('#bag');function show(){const keys=Object.keys(bag),n=keys.reduce((a,k)=>a+bag[k],0);$('#n').textContent=n;$('#bagBtn').setAttribute('aria-label',T(`Bag, ${n} items`,`الشنطة، ${n}`));try{localStorage.murm_bag=JSON.stringify(bag)}catch{}
  $('#items').innerHTML=keys.length?keys.map(k=>`<div class="item" style="--b:${FIN[k][3]}"><img src="img/${k}.webp" alt=""><div><strong>Murm One</strong><br>${T(FIN[k][0],FIN[k][1])}<div class="qty"><button type="button" data-k="${k}" data-d="-1" aria-label="${T('One less','قلل واحدة')}">−</button><span>${bag[k]}</span><button type="button" data-k="${k}" data-d="1" aria-label="${T('One more','زوّد واحدة')}"${bag[k]>8?' disabled':''}>+</button></div></div><span>$${bag[k]*PRICE}</span></div>`).join(''):`<p>${T('Your bag is empty. Choose a finish and add a speaker.','الشنطة فاضية. اختار لون وضيف سماعة.')}</p>`;
  $('#sum').innerHTML=n?`<div><span>${T('Total','الإجمالي')}</span><span>$${n*PRICE}</span></div><button class="btn" type="button" id="pay">${T('Check out','ادفع')}</button><p id="paid" role="status"></p>`:''}
$('#items').onclick=e=>{const b=e.target.closest('[data-k]');if(!b)return;const{k,d}=b.dataset;bag[k]=Math.min(9,bag[k]+ +d);if(bag[k]<1)delete bag[k];show();($(`#items [data-k="${k}"][data-d="${d}"]`)||$('#close')).focus()};
$('#sum').onclick=e=>{if(e.target.id==='pay')$('#paid').textContent=T('Murm is a concept, so the store stops here. Nothing was charged.','Murm مشروع تخيلي، فالمتجر بيقف هنا. مفيش أي فلوس اتسحبت.')};
$('#add').onclick=()=>{bag[fin]=Math.min(9,(bag[fin]||0)+1);show();dlg.showModal()};$('#bagBtn').onclick=()=>dlg.showModal();$('#close').onclick=()=>dlg.close();dlg.onclick=e=>{if(e.target===dlg)dlg.close()};
const words=()=>{choose(fin);turn(vol,false);show()};$('#lang').onclick=()=>{const l=ar()?'en':'ar';root.lang=l;root.dir=l==='ar'?'rtl':'ltr';try{localStorage.murm_lang=l}catch{}words();draw()};words();draw();

// The header sits over the dark volume section, so it switches to light text there.
const head = document.querySelector('header'), dark = document.querySelector('.listen');
const tint = () => { const r = dark.getBoundingClientRect(); head.classList.toggle('light', r.top < 40 && r.bottom > 40); };
addEventListener('scroll', tint, { passive: true }); addEventListener('resize', tint); tint();
