const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)], root = document.documentElement;
const ar = () => root.lang === 'ar', T = (e, a) => (ar() ? a : e);
const FIN = { clay: ['Clay', 'طيني', '#b4513c'], moss: ['Moss', 'زيتي', '#59603b'], ink: ['Ink', 'كحلي', '#28344c'], chalk: ['Chalk', 'أبيض', '#e9e3d8'] };
const KEYS = Object.keys(FIN), PRICE = 189;
let fin = 'clay', bag = {};
try {
  const saved = JSON.parse(localStorage.murm_bag || '{}');
  for (const k of KEYS) if (Number.isInteger(saved[k]) && saved[k] > 0) bag[k] = Math.min(9, saved[k]);
} catch { /* start with an empty bag */ }

/* Finish: changes the whole photograph */
for (const box of $$('.fin')) {
  for (const k of KEYS) {
    const b = document.createElement('button');
    b.type = 'button'; b.dataset.k = k; b.setAttribute('role', 'radio'); b.style.setProperty('--c', FIN[k][2]);
    b.onclick = () => choose(k);
    box.append(b);
  }
  box.onkeydown = (e) => {
    const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!d) return;
    e.preventDefault();
    const flip = getComputedStyle(box).direction === 'rtl' && /Left|Right/.test(e.key) ? -1 : 1, n = (KEYS.indexOf(fin) + d * flip + 4) % 4;
    choose(KEYS[n]); box.children[n].focus();
  };
}
function choose(k) {
  fin = k;
  $$('.shots img').forEach((i) => {
    const on = i.dataset.f === k;
    i.classList.toggle('on', on);
    i.alt = on ? T(`Murm One in ${FIN[k][0]}, on an oak sideboard by a window`, `Murm One لون ${FIN[k][1]} على بوفيه خشب جنب شباك`) : '';
  });
  $$('.fin button').forEach((b) => {
    const on = b.dataset.k === k;
    b.setAttribute('aria-checked', on); b.tabIndex = on ? 0 : -1; b.setAttribute('aria-label', T(FIN[b.dataset.k][0], FIN[b.dataset.k][1]));
  });
  $('#finName').textContent = T(FIN[k][0], FIN[k][1]);
}

/* Bag */
const dlg = $('#bag');
function show() {
  const keys = Object.keys(bag), n = keys.reduce((a, k) => a + bag[k], 0);
  $('#n').textContent = n;
  $('#bagBtn').setAttribute('aria-label', T(`Bag, ${n} items`, `الشنطة، ${n}`));
  try { localStorage.murm_bag = JSON.stringify(bag); } catch { /* private window */ }
  const step = (k, d, label, off) => `<button type="button" data-k="${k}" data-d="${d}" aria-label="${label}"${off ? ' disabled' : ''}>${d > 0 ? '+' : '−'}</button>`;
  $('#items').innerHTML = keys.length
    ? keys.map((k) => `<div class="item"><img src="img/${k}.webp" alt=""><div>Murm One<br>${T(FIN[k][0], FIN[k][1])}<div class="qty">${step(k, -1, T('One less', 'قلل واحدة'))}<span>${bag[k]}</span>${step(k, 1, T('One more', 'زوّد واحدة'), bag[k] > 8)}</div></div><span>$${bag[k] * PRICE}</span></div>`).join('')
    : `<p>${T('Your bag is empty. Choose a finish and add a speaker.', 'الشنطة فاضية. اختار لون وضيف سماعة.')}</p>`;
  $('#sum').innerHTML = n ? `<div><span>${T('Total', 'الإجمالي')}</span><span>$${n * PRICE}</span></div><button class="btn" type="button" id="pay">${T('Check out', 'ادفع')}</button><p id="paid" role="status"></p>` : '';
}
$('#items').onclick = (e) => {
  const b = e.target.closest('[data-k]');
  if (!b) return;
  const { k, d } = b.dataset;
  bag[k] = Math.min(9, bag[k] + Number(d));
  if (bag[k] < 1) delete bag[k];
  show();
  ($(`#items [data-k="${k}"][data-d="${d}"]`) || $('#close')).focus();
};
$('#sum').onclick = (e) => { if (e.target.id === 'pay') $('#paid').textContent = T('Murm is a concept, so the store stops here. Nothing was charged.', 'Murm مشروع تخيلي، فالمتجر بيقف هنا. مفيش أي فلوس اتسحبت.'); };
$$('.add').forEach((b) => { b.onclick = () => { bag[fin] = Math.min(9, (bag[fin] || 0) + 1); show(); dlg.showModal(); }; });
$('#bagBtn').onclick = () => dlg.showModal();
$('#close').onclick = () => dlg.close();
dlg.onclick = (e) => { if (e.target === dlg) dlg.close(); };

$('#lang').onclick = () => {
  root.lang = ar() ? 'en' : 'ar'; root.dir = ar() ? 'rtl' : 'ltr';
  try { localStorage.murm_lang = root.lang; } catch { /* private window */ }
  choose(fin); show();
};
choose(fin); show();
