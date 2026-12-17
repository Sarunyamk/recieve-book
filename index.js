const $ = (id) => document.getElementById(id);
let recipes = [],
  current = null,
  checked = new Set();
const esc = (s) =>
  String(s ?? '').replace(
    /[&<>"']/g,
    (c) =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[
        c
      ]
  );
const fmt = (n) =>
  Number(n.toFixed(3)).toLocaleString('en-US', { maximumFractionDigits: 3 });
const icons = {
  ผัด: '🍳',
  เส้น: '🍜',
  'หมัก / ย่าง': '🥩',
  ทอด: '🍖',
  แกง: '🍲',
  ขนม: '🍪',
};
function roundedAmount(n, unit) {
  if (n === 0) return 0;
  const u = unit.trim().toLowerCase();
  let step = 0;
  if (['ช้อนชา', 'ช้อนโต๊ะ', 'ก้อน'].includes(u)) {
    if (n < 0.5) return Math.round(n * 1000) / 1000 || n;
    step = 0.5;
  } else if (['กรัม', 'ml', 'มล.', 'มิลลิลิตร', 'ฟอง'].includes(u)) {
    step = 1;
  } else if (u === 'กิโลกรัม') {
    step = 0.001;
  }
  if (!step) return n;
  const v = Math.round(n / step + 1e-10) * step;
  return v === 0 ? n : v;
}
function displayAmount(n, unit) {
  return fmt($('exact').checked ? n : roundedAmount(n, unit));
}
function categories() {
  $('category').innerHTML =
    '<option value="">ทุกหมวดหมู่</option>' +
    [...new Set(recipes.map((r) => r.category))]
      .map((c) => `<option>${esc(c)}</option>`)
      .join('');
  renderCatalog();
}
function renderCatalog() {
  const q = $('search').value.toLowerCase().trim(),
    c = $('category').value;
  const list = recipes.filter(
    (r) =>
      (!c || r.category === c) &&
      [r.name, ...r.ingredients.map((i) => i.name)]
        .join(' ')
        .toLowerCase()
        .includes(q)
  );
  $('count').textContent = `${list.length} เมนูในสมุดสูตร`;
  $('grid').innerHTML =
    list
      .map(
        (r) =>
          `<button class="recipe" data-id="${esc(r.id)}"><div class="art">${icons[r.category] || '🍽️'}</div><div class="body"><span class="eyebrow">${esc(r.category)}</span><h3>${esc(r.name)}</h3><span class="muted">สูตร ${fmt(r.base)} ${esc(r.unit)} · ดูสูตร →</span></div></button>`
      )
      .join('') || '<p>ไม่พบเมนู</p>';
  $('grid')
    .querySelectorAll('button')
    .forEach((b) => (b.onclick = () => openRecipe(b.dataset.id)));
}
function openRecipe(id) {
  current = recipes.find((r) => r.id === id);
  if (!current) return;
  checked.clear();
  $('catalog').hidden = true;
  $('recipe').hidden = false;
  $('name').textContent = current.name;
  $('tag').textContent = current.category;
  $('base').textContent = `สูตรมาตรฐาน ${fmt(current.base)} ${current.unit}`;
  $('unit').textContent = current.unit;
  $('amount').value = current.base;
  $('meatBox').hidden = !current.meats?.length;
  $('meat').innerHTML = (current.meats || [])
    .map((m) => `<option>${esc(m)}</option>`)
    .join('');
  $('steps').innerHTML = current.steps?.length
    ? current.steps
        .map(
          (s, i) =>
            `<div class="step"><b>${i + 1}</b><div>${esc(s)}</div></div>`
        )
        .join('')
    : '<p class="muted">ยังไม่มีขั้นตอนการทำในต้นฉบับ</p>';
  $('note').hidden = !current.note;
  $('note').textContent = current.note || '';
  update();
  window.scrollTo(0, 0);
}
function update() {
  const a = Number($('amount').value);
  if (!Number.isFinite(a) || a <= 0) {
    $('factor').textContent = 'กรุณากรอกปริมาณมากกว่า 0';
    $('ingredients').innerHTML = '';
    $('progress').textContent = '';
    return;
  }
  const f = a / current.base;
  $('factor').textContent = `× ${fmt(f)}`;
  const presets =
    current.unit === 'กรัม'
      ? [100, 200, 300, 400, 500, 600, 1000, current.base]
      : [0.5, 1, 2, 3, 4, current.base];
  $('choices').innerHTML = [...new Set(presets)]
    .sort((a, b) => a - b)
    .map(
      (n) =>
        `<button class="${n === a ? 'active' : ''}" data-n="${n}">${fmt(n)} ${esc(current.unit)}</button>`
    )
    .join('');
  $('choices')
    .querySelectorAll('button')
    .forEach(
      (b) =>
        (b.onclick = () => {
          $('amount').value = b.dataset.n;
          checked.clear();
          update();
        })
    );
  const items = current.meats?.length
    ? [
        { name: $('meat').value, amount: current.base, unit: current.unit },
        ...current.ingredients,
      ]
    : current.ingredients;
  $('ingredients').innerHTML = items
    .map(
      (i, k) =>
        `<label class="ingredient"><input type="checkbox" data-k="${k}" ${checked.has(k) ? 'checked' : ''}><span>${esc(i.name)}${i.note ? `<small class="muted" style="display:block">${esc(i.note)}</small>` : ''}</span><strong>${i.amount == null ? 'ไม่ระบุ' : displayAmount(i.amount * f, i.unit) + ' ' + esc(i.unit)}</strong></label>`
    )
    .join('');
  $('progress').textContent = `${checked.size}/${items.length}`;
  $('ingredients')
    .querySelectorAll('input')
    .forEach(
      (b) =>
        (b.onchange = () => {
          const k = Number(b.dataset.k);
          b.checked ? checked.add(k) : checked.delete(k);
          $('progress').textContent = `${checked.size}/${items.length}`;
        })
    );
}
// let template = null;
// $('templateButton').onclick = async () => {
//   try {
//     template = await readJSON('./recipe-template.json');
//   } catch (e) {
//     alert(e.message);
//     return;
//   }
//   $('templatePreview').textContent = JSON.stringify(template, null, 2);
//   $('templateDialog').showModal();
// };
// $('closeTemplate').onclick = () => $('templateDialog').close();
// $('downloadTemplate').onclick = () => {
//   const url = URL.createObjectURL(
//     new Blob([JSON.stringify(template, null, 2)], { type: 'application/json' })
//   );
//   const a = document.createElement('a');
//   a.href = url;
//   a.download = 'recipe-template.json';
//   a.click();
//   setTimeout(() => URL.revokeObjectURL(url), 1000);
// };
$('exact').onchange = update;
$('search').oninput = renderCatalog;
$('category').onchange = renderCatalog;
$('amount').oninput = () => {
  checked.clear();
  update();
};
$('meat').onchange = () => {
  checked.clear();
  update();
};
$('reset').onclick = () => {
  $('amount').value = current.base;
  checked.clear();
  update();
};
$('back').onclick = () => {
  $('recipe').hidden = true;
  $('catalog').hidden = false;
  window.scrollTo(0, 0);
};
async function readJSON(path) {
  const response = await fetch(path, { cache: 'no-store' });
  if (!response.ok) throw new Error('โหลดไฟล์ไม่ได้: ' + path);
  return response.json();
}
async function loadRecipes() {
  try {
    const data = await readJSON('./recipes.json');
    if (
      !Array.isArray(data) ||
      !data.every(
        (r) =>
          r &&
          typeof r.id === 'string' &&
          typeof r.name === 'string' &&
          typeof r.category === 'string' &&
          typeof r.unit === 'string' &&
          Number.isFinite(r.base) &&
          r.base > 0 &&
          Array.isArray(r.ingredients) &&
          r.ingredients.every(
            (i) =>
              i &&
              typeof i.name === 'string' &&
              typeof i.unit === 'string' &&
              (i.amount === null || Number.isFinite(i.amount))
          ) &&
          Array.isArray(r.steps)
      ) ||
      new Set(data.map((r) => r.id)).size !== data.length
    )
      throw new Error('รูปแบบ recipes.json ไม่ถูกต้อง');
    recipes = data;
    categories();
  } catch (e) {
    $('count').textContent =
      'โหลดเมนูไม่สำเร็จ: ' +
      e.message +
      ' — กรุณาเปิดผ่าน Live Server หรือ Static Hosting';
  }
}
loadRecipes();
