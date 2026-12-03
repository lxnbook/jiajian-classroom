/* 第一部分：通用工具、状态、学科选择、设置面板、第 1 至 2 步 */
const $ = s => document.querySelector(s), $$ = s => document.querySelectorAll(s);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const LT = 'ABCD', N = 42;
function toast(t) { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(e._t); e._t = setTimeout(() => e.classList.remove('on'), 2800); }
function hash(s) { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; return h; }
function rng(seed) { let x = hash(seed) || 1; return () => ((x = Math.imul(x ^ (x >>> 15), 2246822507) >>> 0) % 10000) / 10000; }
function perm(n, seed) { const r = rng(seed), a = [...Array(n).keys()]; for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function probs(n, key, pc, trap, pt) {
  const p = Array(n).fill(0); p[key] = pc; let rest = 1 - pc;
  if (trap != null && trap !== key) { p[trap] = pt; rest -= pt; }
  const others = p.map((v, i) => i).filter(i => i !== key && i !== trap);
  others.forEach(i => p[i] = rest / others.length); return p;
}
const kpTag = i => ['', 'g', 'c'][i] || 'k';
const fmtDelta = d => (d >= 0 ? '+' : '') + d;
function scaleCounts(counts, total) {
  const sum = counts.reduce((a, b) => a + b, 0);
  if (!sum) return counts.map(() => 0);
  const exact = counts.map(x => x * total / sum);
  const floored = exact.map(Math.floor);
  let rem = total - floored.reduce((a, b) => a + b, 0);
  const order = exact.map((v, i) => [v - floored[i], i]).sort((a, b) => b[0] - a[0]);
  for (let i = 0; i < rem; i++) floored[order[i][1]]++;
  return floored;
}

/* ===== 状态 ===== */
let S = {}, runSeq = 0;
const PUSHED_LIB = {};
let stage = localStorage.getItem('yl_stage') || '小学', subj = localStorage.getItem('yl_subj') || '数学';
let demoJump = localStorage.getItem('yl_demo_jump') !== '0';

function lessonOf(st, sj) { return LESSONS.find(l => l.stage === st && l.subj === sj) || LESSONS.find(l => l.stage === st); }
function lessonKey() { const base = lessonOf(stage, subj); return `${stage}|${base.subj}|${base.title}`; }

function sampleQs(L) {
  const pcs = [.93, .70, .62], pts = [.03, .20, .21];
  return L.qs.map((q, i) => {
    const o = perm(4, L.title + i), key = o.indexOf(0), trap = o.indexOf(q.trap);
    const vo = perm(4, L.title + 'v' + i), vkey = vo.indexOf(0);
    const v = { stem: q.v.stem, opts: vo.map(j => q.v.opts[j]), key: vkey, p: probs(4, vkey, [.95, .87, .81][i], vo.indexOf(1), .06) };
    return { stem: q.stem, opts: o.map(j => q.opts[j]), key, trap, kp: i, why: q.why, act: q.act,
      ans: i === 2 ? trap : key, conf: [98, 95, 61][i], p: probs(4, key, pcs[i], trap, pts[i]), vs: [v] };
  });
}

function invalidateFrom(step) {
  if (step <= 2) {
    S.qs = [];
    $('#qcards').innerHTML = ''; $('#qCount').textContent = '等待识别';
    $('#cmdWrap').style.display = 'none'; $('#recogNote').textContent = ''; $('#to3').disabled = true;
    modeTag('#qMode', false); $('#qMode').textContent = '等待识别';
  }
  if (step <= 3) {
    S.A = []; S.reQs = []; S.tips = null; S.coachSummary = ''; S.skippedRe = false;
    S.voteSeq = (S.voteSeq || 0) + 1; S.busy = false;
    $('#coach').classList.remove('on'); $('#alert').classList.remove('on');
    const aBtn = $('#a-start'); aBtn.disabled = false; aBtn.textContent = '▶ 开始作答';
  }
  if (step <= 4) {
    S.B = [];
    const bBtn = $('#b-start'); bBtn.disabled = false; bBtn.textContent = '▶ 开始复测';
    $('#reAi').style.display = 'none'; $('#to5').disabled = true;
  }
  if (step <= 6) {
    S.bd = null; S.bdSel = null; S.bdTier = 'all';
  }
  if (step <= 7) {
    S.diagDone = false; S.diagRows = null; S.diagAiLive = false; S.fastDiag = false; S.diagFilter = 'all'; S.followDone = false;
    S.diagSeq = (S.diagSeq || 0) + 1;
    $('#to8').disabled = true;
    const ed = $('#exportDiagDoc'); if (ed) ed.disabled = true;
    $('#diagWrap').style.display = 'none'; $('#diagTableCard').style.display = 'none'; $('#cascade').innerHTML = '';
    const fc = $('#followCard'); if (fc) fc.style.display = 'none';
    const fo = $('#followOut'); if (fo) fo.style.display = 'none';
    $('#recvBar').style.width = '0'; $('#recvTxt').textContent = '未开始';
    $('#recvNote').textContent = '各班作答数据由答题器基站自动回传，学校和老师不用上报';
    $('#dispatch').disabled = false; $('#dispatch').textContent = '逐级下发 ⇣';
    $('#d-fast').disabled = false; $('#d-fast').style.display = '';
    $('#push').textContent = '推送到新老师的备课页'; $('#previewNew').style.display = 'none';
  }
  S.maxStep = Math.min(S.maxStep, Math.max(1, step - 1));
  syncNav();
}

function reset(initOverview) {
  const prevStep = S.step;
  const L = lessonOf(stage, subj); subj = L.subj;
  S = { runId: ++runSeq, L: JSON.parse(JSON.stringify(L)), kps: L.kps.map(k => ({ ...k })), qs: [], A: [], B: [], reQs: [],
    tips: null, coachSummary: '', skippedRe: false, parsing: false, parseSeq: 0, planParsed: false,
    voteSeq: 0, fastVote: false, diagSeq: 0, fastDiag: false, diagDone: false, diagRows: null,
    diagAiLive: false, diagFilter: 'all', followDone: false, bd: null, bdMode: 'first', bdSel: null, bdTier: 'all', s6Tab: 'lesson',
    parSel: null, mergedV2: '', reWrongIds: [], lastLibMine: 0,
    step: 0, maxStep: 1, busy: false, planSrc: '', img: null, planImg: null, modes: {} };
  if (typeof setClassView === 'function') setClassView('teacher');
  if (typeof setS6Tab === 'function') setS6Tab('lesson');
  S.sample = sampleQs(L);
  $('#planCard').classList.remove('busy'); $('#photo').classList.remove('busy');
  $('#parseBtn').disabled = false; $('#recogBtn').disabled = false;
  $('#reflect').value = ''; $('#qText').value = ''; $('#to2').disabled = true;
  invalidateFrom(2);
  renderPicker(); renderS1(); renderPhoto();
  $$('.nStu').forEach(e => e.textContent = N);
  go(initOverview === true || (initOverview === 'keep' && prevStep === 0) ? 0 : 1);
}

/* ===== 步骤导航 ===== */
function syncDemoJump() {
  const el = $('#demoJump'); if (el) el.checked = demoJump;
  document.body.classList.toggle('demo-jump', demoJump);
}
$('#demoJump').addEventListener('change', e => {
  demoJump = e.target.checked;
  localStorage.setItem('yl_demo_jump', demoJump ? '1' : '0');
  syncDemoJump();
  toast(demoJump ? '已开启演示直达：点击任意步骤自动补全前置数据' : '已关闭演示直达：按完整课次顺序推进');
});
function levelOfStep(n) { return n === 0 ? 0 : n <= 4 ? 1 : n === 5 ? 2 : n <= 7 ? 3 : 4; }
function updateClassPill() {
  const el = $('#classPill'); if (!el || !S.L) return;
  const n = S.step || 0;
  el.className = 'class-pill' + (n >= 6 ? ' dist' : n === 5 ? ' grp' : '');
  const txt = n === 0 ? `${LOC.region()} · ${LOC.brand()} 整体方案`
    : n >= 6 ? `${LOC.region()}教研室 · ${stage}${S.L.subj}教研员视角`
    : n === 5 ? `${LOC.region()} · ${LOC.mySchoolFull()} · ${S.L.grade}${S.L.subj}教研组`
    : `${LOC.region()} · ${LOC.mySchoolFull()} · ${S.L.grade}(1)班 · ${LOC.teacher()}`;
  el.innerHTML = `<span class="dot"></span>${esc(txt)}`;
}
function syncNav() {
  $$('.step').forEach(b => {
    const s = +b.dataset.s;
    b.classList.toggle('on', s === S.step);
    if (s > 0) { b.classList.toggle('open', s <= S.maxStep); b.classList.toggle('done', s < S.maxStep); }
  });
  const curLv = levelOfStep(S.step), maxLv = levelOfStep(S.maxStep);
  $$('#levels .lv').forEach(b => { const lv = +b.dataset.lv; b.classList.toggle('on', lv === curLv); b.classList.toggle('done', curLv > 0 && lv < maxLv && lv !== curLv); });
  updateClassPill();
}
function go(n) {
  if (n > 0 && n > S.maxStep) {
    if (demoJump && typeof fastForwardTo === 'function') { fastForwardTo(n); return; }
    toast('请先完成当前步骤，或在侧栏开启「演示直达」');
    return;
  }
  S.step = n;
  if (n === 0 && typeof renderOverview === 'function') renderOverview();
  if (n === 4 && !S.reQs.length && typeof resetB === 'function') resetB();
  if (n === 5 && S.A.length && typeof renderS5 === 'function') renderS5();
  if (n === 6 && S.A.length && !S.bd && typeof renderBoard === 'function') renderBoard();
  if (n === 7 && S.qs.length && typeof renderS7 === 'function') renderS7();
  if (n === 8 && S.qs.length && typeof renderLib === 'function') renderLib();
  syncNav();
  $$('.panel').forEach(p => p.classList.toggle('on', p.id === 's' + n)); window.scrollTo({ top: 0, behavior: 'smooth' });
}
function unlock(n) { S.maxStep = Math.max(S.maxStep, n); go(n); }
$('#steps').addEventListener('click', e => { const b = e.target.closest('.step'); if (b) go(+b.dataset.s); });
$('#levels').addEventListener('click', e => { const b = e.target.closest('[data-jump]'); if (b) go(+b.dataset.jump); });
document.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) go(+b.dataset.go); });

/* ===== 学科选择 ===== */
function renderPicker() {
  $('#stageChips').innerHTML = Object.keys(STAGES).map(s => `<button class="chip ${s === stage ? 'on' : ''}" data-st="${s}">${s}</button>`).join('');
  $('#subjChips').innerHTML = STAGES[stage].map(s => `<button class="chip ${s === subj ? 'on' : ''}" data-sj="${s}">${s}</button>`).join('');
  $('#lessonPill').innerHTML = `<span>${stage}</span><span class="sep">/</span><span>${esc(S.L.subj)}</span><span class="sep">/</span><span>${esc(S.L.grade)}</span><span class="sep">/</span><b>${esc(S.L.title)}</b>`;
  updateClassPill();
}
$('.picker').addEventListener('click', e => {
  const a = e.target.closest('[data-st]'), b = e.target.closest('[data-sj]');
  if (a) { stage = a.dataset.st; if (!STAGES[stage].includes(subj)) subj = STAGES[stage][0]; }
  else if (b) subj = b.dataset.sj; else return;
  localStorage.setItem('yl_stage', stage); localStorage.setItem('yl_subj', subj); reset('keep');
  toast(`已切换到 ${stage}${subj}：${S.L.title}`);
});

/* ===== 设置面板 ===== */
function openCfg(t) { $('#drawer').classList.add('on'); $('#mask').classList.add('on'); if (t) tab(t); $('#closeCfg').focus(); }
function closeCfg() { $('#drawer').classList.remove('on'); $('#mask').classList.remove('on'); }
function tab(t) { $$('#drTabs button').forEach(b => b.classList.toggle('on', b.dataset.t === t)); $$('.tp').forEach(p => p.classList.toggle('on', p.id === t)); if (t === 't6') renderLogs(); }
$('#openCfg').addEventListener('click', () => openCfg()); $('#closeCfg').addEventListener('click', closeCfg); $('#mask').addEventListener('click', closeCfg);
document.addEventListener('keydown', e => { if (e.key === 'Escape' && $('#drawer').classList.contains('on')) closeCfg(); });
$('#drTabs').addEventListener('click', e => { const b = e.target.closest('button'); if (b) tab(b.dataset.t); });
function fillCfg() {
  $$('[data-k]').forEach(el => { const v = AI.cfg[el.dataset.k]; if (el.type === 'checkbox') el.checked = !!v; else el.value = v; });
  $$('[data-v]').forEach(el => el.textContent = AI.cfg[el.dataset.v]);
  $$('[data-p]').forEach(el => el.value = AI.prompts[el.dataset.p]);
  syncModelField();
}
function syncModelField() {
  const wrap = $('#customModelWrap');
  if (wrap) wrap.style.display = AI.cfg.model === 'custom' ? '' : 'none';
}
$('#drawer').addEventListener('input', e => {
  const el = e.target;
  if (el.dataset.k) { const k = el.dataset.k; AI.cfg[k] = el.type === 'checkbox' ? el.checked : (el.type === 'range' || el.type === 'number') ? +el.value : el.value.trim(); }
  if (el.dataset.p) AI.prompts[el.dataset.p] = el.value;
  $$('[data-v]').forEach(x => x.textContent = AI.cfg[x.dataset.v]);
  syncModelField();
  AI.save(); renderStatus(); refreshAfterCfg();
});
function refreshAfterCfg() {
  if (typeof syncBrandUI === 'function') syncBrandUI();
  updateClassPill();
  if (S.planParsed) renderPlanOut(!!S.modes.plan); else renderS1();
  if (S.qs.length) renderQ();
  if (typeof refreshStepAfterCfg === 'function') refreshStepAfterCfg();
}
$('#resetPrompts').addEventListener('click', () => { AI.resetPrompts(); fillCfg(); toast('已恢复默认提示词'); });
$('#testBtn').addEventListener('click', async () => {
  if (!AI.online) { $('#testRes').textContent = '请先填写 API Key'; return; }
  $('#testRes').textContent = '连接中…';
  try { await AI.test(); $('#testRes').innerHTML = '<span style="color:var(--ok)">✓ 连接成功</span>'; S.verified = true; renderStatus(); }
  catch (e) { $('#testRes').innerHTML = `<span style="color:#c44324">✕ ${esc(e.message)}</span>`; }
});
function renderStatus() {
  const s = $('#aiSt'); s.classList.toggle('on', AI.online);
  s.textContent = AI.online ? `DeepSeek 已接入 · ${AI.activeModel(false)}${AI.cfg.thinking ? ' · 思考' : ''}` : '离线示例模式';
  $('#foot').textContent = AI.online
    ? `${LOC.brand()}（${LOC.region()}） · 已接入 DeepSeek：教案解析、题目识别、变式题、教学建议和诊断解读为真实模型输出。学生作答为模拟数据，正式版接入答题器基站。`
    : `${LOC.brand()}（${LOC.region()}） · 离线演示模式：点左下角「汇报定制与参数」可切换省市地区名或接入 DeepSeek API Key。学生作答为模拟数据。`;
}
function renderLogs() {
  $('#logList').innerHTML = AI.logs.length ? AI.logs.map(l => `<div class="lg ${l.ok ? '' : 'err'}"><b>${esc(l.task)}</b> · ${esc(l.model)} · ${l.time}
    <div class="muted">${l.ok ? `✓ 用时 ${(l.ms / 1000).toFixed(1)} 秒 · tokens 输入+输出 ${l.tokens || '-'}` : l.err ? '✕ ' + esc(l.err) : '进行中…'}</div></div>`).join('')
    : '<div class="muted">还没有调用记录</div>';
}
window.addEventListener('ai-log', () => { if ($('#t6').classList.contains('on')) renderLogs(); });
const modeTag = (el, live) => { $(el).className = 'src' + (live ? ' live' : ''); $(el).textContent = live ? 'DeepSeek 实时生成' : '离线示例'; };
function ctx() { return { stage, subj, title: S.L.title, kps: S.kps }; }
function readFile(f, asText) { return new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; asText ? r.readAsText(f) : r.readAsDataURL(f); }); }
async function compressImage(file, maxSide = 1600, quality = 0.82) {
  const raw = await readFile(file);
  if (!file.type.startsWith('image/') || file.type === 'image/svg+xml') return { url: raw, kb: Math.round(file.size / 1024), compressed: false };
  return new Promise(resolve => {
    const img = new Image();
    img.onload = () => {
      const { width: w, height: h } = img;
      const scale = Math.min(1, maxSide / Math.max(w, h));
      if (scale === 1 && file.size <= 450 * 1024) { resolve({ url: raw, kb: Math.round(file.size / 1024), compressed: false }); return; }
      const cv = document.createElement('canvas');
      cv.width = Math.max(1, Math.round(w * scale)); cv.height = Math.max(1, Math.round(h * scale));
      cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
      const out = cv.toDataURL('image/jpeg', quality);
      const kb = Math.max(1, Math.round(out.length * 0.75 / 1024));
      resolve(out.length < raw.length ? { url: out, kb, compressed: true } : { url: raw, kb: Math.round(file.size / 1024), compressed: false });
    };
    img.onerror = () => resolve({ url: raw, kb: Math.round(file.size / 1024), compressed: false });
    img.src = raw;
  });
}

/* ===== 1 备课 ===== */
const SCHOOLS = ['枫林', '南城实验', '湖滨第二', '东湖实验', '西山', '青川'];
const SUFFIX = { '小学': '小学', '初中': '中学', '高中': '高级中学' };
function renderS1() {
  const sx = SUFFIX[stage], ups = [19, 15, 11], ns = [14, 9, 6], schs = LOC.recSchools();
  const baseRecs = [0, 1, 2].map(i => ({ s: `${schs[i]}${sx} · ${['王', '孙', '集体备课'][i]}${i < 2 ? '老师' : ''}`, up: ups[i], n: ns[i] }));
  const pushed = PUSHED_LIB[lessonKey()];
  S.recs = pushed ? [...baseRecs, { ...pushed }].sort((a, b) => b.up - a.up) : baseRecs;
  $('#recs').innerHTML = S.recs.map((r, i) => `<div class="rec ${r.pushed ? 'pushed' : ''}"><div class="rk">${i + 1}</div><div class="bd"><b>${esc(r.s)}</b>${r.pushed ? ' <span class="tag c">刚推送 · 本次闭环</span>' : ''}<div>《${esc(S.L.title)}》· 已被 ${r.n} 个班采用</div></div>
    <div class="up">${fmtDelta(r.up)}<small>平均复测提升</small></div><button class="btn sm ${i ? 'sec' : ''}" data-rec="${i}">采用</button></div>`).join('');
  $('#planText').value = ''; $('#planFileName').textContent = ''; $('#planNote').textContent = ''; $('#planNote').className = 'note';
  $('#planOut').classList.remove('on'); $('#planThink').innerHTML = '<div class="muted">采用推荐教案，或粘贴自己的教案后点“解析教案”</div>';
  modeTag('#planMode', false); $('#planMode').textContent = '等待解析';
}
function renderPlanOut(live) {
  modeTag('#planMode', live); S.modes.plan = live; S.planParsed = true;
  $('#planOut').innerHTML = `<dl class="kv"><dt>课题</dt><dd><b>${esc(S.L.title)}</b> <span class="tag k">${esc(S.L.book)}</span></dd>
    <dt>来源</dt><dd>${S.planSrc || '教师上传'}</dd><dt>目标</dt><dd>${esc(S.L.goal)}</dd><dt>重点</dt><dd>${esc(S.L.key)}</dd><dt>难点</dt><dd>${esc(S.L.hard)}</dd></dl>
    <div class="muted" style="margin-bottom:8px">知识点与预设检测点</div>
    <div class="kps">${S.kps.map((k, i) => `<div class="kp"><span class="tag ${kpTag(i)}">检测点${i + 1} · ${esc(k.lv)}</span>${esc(k.name)}<span class="tar">预期 ≥ ${k.target}%</span></div>`).join('')}</div>
    <div class="muted" style="margin:12px 0 4px">按课表自动关联（老师不用手动选）</div>
    <div class="sched"><div class="cls me"><b>${esc(S.L.grade)}(1)班 · ${esc(LOC.teacher())}</b>周三 第2节</div><div class="cls"><b>${esc(S.L.grade)}(2)班 · 刘老师</b>周三 第3节</div><div class="cls"><b>${esc(S.L.grade)}(3)班 · 赵老师</b>周四 第1节</div></div>`;
  $('#planOut').classList.add('on'); $('#to2').disabled = false;
}
function samplePlanText() {
  const L = S.L;
  return `课题：${L.title}\n教材：${L.book}\n年级：${L.grade}\n教学目标：${L.goal}\n教学重点：${L.key}\n教学难点：${L.hard}\n教学过程：\n一、情境导入\n二、新知探究\n三、课堂检测（3 题，对应三个知识点）\n四、课堂小结与作业`;
}
$('#recs').addEventListener('click', e => {
  const b = e.target.closest('[data-rec]'); if (!b || S.parsing) return;
  const r = S.recs[+b.dataset.rec], baseL = lessonOf(stage, subj);
  S.L = JSON.parse(JSON.stringify(baseL)); S.kps = baseL.kps.map(k => ({ ...k })); renderPicker();
  S.planSrc = `经验库推荐：${esc(r.s)} 版 <span class="tag">平均复测提升 +${r.up}</span>`; $('#planText').value = samplePlanText(); S.planImg = null; parsePlan();
});
$('#planFile').addEventListener('change', async e => {
  const f = e.target.files[0]; if (!f) return; e.target.value = '';
  $('#planFileName').textContent = f.name; S.planSrc = '';
  if (f.type.startsWith('image/')) {
    const img = await compressImage(f); S.planImg = img.url; $('#planText').value = '';
    toast(img.compressed ? `已读取教案图片（自动压缩至 ${img.kb} KB）` : '已读取教案图片');
  } else { S.planImg = null; $('#planText').value = await readFile(f, true); }
});
$('#planText').addEventListener('input', () => { S.planSrc = ''; });
$('#parseBtn').addEventListener('click', () => {
  if (S.parsing) return;
  if (!$('#planText').value.trim() && !S.planImg) $('#planText').value = samplePlanText();
  if (!S.planSrc) S.planSrc = '教师上传';
  parsePlan();
});

async function parsePlan() {
  if (S.parsing) return;
  S.parsing = true;
  const rid = S.runId, pid = ++S.parseSeq, card = $('#planCard'), think = $('#planThink'), note = $('#planNote'), parseBtn = $('#parseBtn');
  parseBtn.disabled = true; $$('#recs [data-rec]').forEach(b => b.disabled = true);
  invalidateFrom(2);
  $('#planOut').classList.remove('on'); card.classList.add('busy'); note.textContent = ''; note.className = 'note';
  const steps = ['读取教案内容', '识别课题、教材版本与课时', '提取教学目标与重难点', '匹配规范知识点', '生成课堂检测点', '按课表关联班级与课时'];
  think.innerHTML = steps.map(s => `<div>${s}</div>`).join('');
  const items = [...think.children]; let live = false;
  try {
    if (AI.online) {
      items[0].classList.add('v'); items[1].className = 'w'; items[1].textContent = '正在调用 DeepSeek 解析…';
      try {
        const r = S.planImg
          ? await AI.call('教案解析', AI.fill(AI.prompts.plan, AI.vars(ctx())), '请阅读图片中的教案。', S.planImg)
          : await AI.parsePlan(ctx(), $('#planText').value);
        if (S.runId !== rid || S.parseSeq !== pid) return;
        ['title', 'book', 'goal', 'key', 'hard'].forEach(k => { if (r[k]) S.L[k] = r[k]; });
        if (Array.isArray(r.kps) && r.kps.length) S.kps = r.kps.slice(0, 3).map((k, i) => ({ name: k.name || `知识点${i + 1}`, lv: k.lv || ['巩固', '运用', '拓展'][i], target: Math.max(50, Math.min(98, +k.target || AI.cfg.passDefault)) }));
        while (S.kps.length < 3) S.kps.push({ ...S.L.kps[S.kps.length] });
        renderPicker();
        live = true;
      } catch (e) {
        if (S.runId !== rid || S.parseSeq !== pid) return;
        note.className = 'note err'; note.textContent = '调用失败，已改用离线示例：' + e.message; S.kps = S.L.kps.map(k => ({ ...k }));
      }
    }
    items[1].className = ''; items[1].textContent = steps[1];
    for (const d of items) { await sleep(live ? 120 : 300); if (S.runId !== rid || S.parseSeq !== pid) return; d.classList.add('v'); }
    renderPlanOut(live);
    toast(live ? 'DeepSeek 解析完成' : '教案解析完成（离线示例）');
  } finally {
    if (S.runId === rid && S.parseSeq === pid) {
      S.parsing = false; card.classList.remove('busy');
      parseBtn.disabled = false; $$('#recs [data-rec]').forEach(b => b.disabled = false);
    }
  }
}
$('#to2').addEventListener('click', () => { unlock(2); renderPhoto(); });

/* ===== 2 拍照出题 ===== */
function renderPhoto() {
  if (S.img) { $('#photo').innerHTML = `<img src="${S.img}" alt="老师拍摄的题目照片">`; return; }
  $('#photo').innerHTML = `<h4>课堂检测</h4>` + S.sample.map((q, i) => `<div>${i + 1}. ${esc(q.stem)}</div><div class="o">${q.opts.map((o, j) => `<span>${LT[j]}. ${esc(o)}</span>`).join('')}</div>`).join('');
}
function sampleText() { return S.sample.map((q, i) => `${i + 1}. ${q.stem}\n` + q.opts.map((o, j) => `${LT[j]}. ${o}`).join('  ')).join('\n'); }
$('#photoFile').addEventListener('change', async e => {
  const f = e.target.files[0]; if (!f) return; e.target.value = '';
  const img = await compressImage(f); S.img = img.url; renderPhoto();
  const sz = img.compressed ? `（已压缩至 ${img.kb} KB）` : '';
  toast(AI.online ? `已读取照片${sz}，点“识别题目”交给 DeepSeek` : `已读取照片${sz}。离线模式下仍用示例题目展示`);
});
$('#useSampleQ').addEventListener('click', () => { S.img = null; renderPhoto(); $('#qText').value = sampleText(); });
$('#recogBtn').addEventListener('click', recognize);

async function recognize() {
  const btn = $('#recogBtn'), rid = S.runId;
  if (btn.disabled) return;
  btn.disabled = true; invalidateFrom(3);
  $('#photo').classList.add('busy'); $('#qcards').innerHTML = '';
  $('#qCount').textContent = '识别中…'; $('#recogNote').textContent = AI.online ? '正在调用 DeepSeek…' : ''; $('#cmdWrap').style.display = 'none';
  let live = false;
  try {
    if (AI.online) {
      try {
        const text = $('#qText').value.trim() || (S.img ? '' : sampleText());
        const r = await AI.recognize(ctx(), text, S.img);
        if (S.runId !== rid) return;
        const qs = (r.questions || []).filter(q => Array.isArray(q.options) && q.options.length === 4 && q.stem).slice(0, 5);
        if (!qs.length) throw new Error('没有识别出 4 个选项的单选题');
        const pcs = [.9, .72, .62, .7, .66];
        S.qs = qs.map((q, i) => {
          const key = Math.max(0, LT.indexOf(String(q.answer || 'A').trim().toUpperCase()[0])), trap = (key + 1) % 4;
          const vs = (q.variants || []).filter(v => v.options?.length === 4).map(v => { const k = Math.max(0, LT.indexOf(String(v.answer || 'A').toUpperCase()[0])); return { stem: v.stem, opts: v.options, key: k, p: probs(4, k, .86, (k + 1) % 4, .07) }; });
          return { stem: q.stem, opts: q.options.map(o => String(o).replace(/^[A-D][.．、\s]+/, '')), key, ans: key, trap, kp: Math.min(2, Math.max(0, +q.kpIndex || 0)),
            conf: Math.round(+q.confidence || 80), p: probs(4, key, pcs[i], trap, .2), vs, why: '', act: '' };
        });
        live = true; $('#recogNote').textContent = '';
      } catch (e) {
        if (S.runId !== rid) return;
        $('#recogNote').innerHTML = `<span style="color:#c44324">调用失败，已改用离线示例：${esc(e.message)}</span>`;
      }
    } else {
      await sleep(1300);
      if (S.runId !== rid) return;
    }
    if (!live) S.qs = JSON.parse(JSON.stringify(S.sample));
    S.modes.q = live; modeTag('#qMode', live);
    renderQ(); $('#qCount').textContent = `识别出 ${S.qs.length} 道单选题 · 每题已备变式题`; $('#to3').disabled = false;
  } finally {
    if (S.runId === rid) { $('#photo').classList.remove('busy'); btn.disabled = false; }
  }
}
function renderQ() {
  const cw = AI.cfg.confWarn;
  $('#qcards').innerHTML = S.qs.map((q, i) => `<div class="qc ${q.conf < cw ? 'low' : ''}" style="animation-delay:${i * .08}s">
    <div class="top"><b>第 ${i + 1} 题</b><span class="tag ${kpTag(q.kp)}">${esc(S.kps[q.kp]?.name)}</span><span class="conf">识别置信度 ${q.conf}%</span></div>
    <div class="stem">${esc(q.stem)}</div>
    <div class="opts">${q.opts.map((o, j) => `<button class="opt ${q.ans === j ? 'sel' : ''}" data-q="${i}" data-o="${j}">${LT[j]}. ${esc(o)}</button>`).join('')}</div>
    ${q.conf < cw ? `<div class="lowtip">⚠ 置信度偏低，请老师确认答案${S.modes.q ? '' : '（演示：这里故意给错，可以改，也可以不改看看后面会发生什么）'}</div>` : ''}
    ${q.vs.map((v, k) => `<div class="var">↻ 变式题${q.vs.length > 1 ? k + 1 : ''}：${esc(v.stem)}　<span class="tag k">答案 ${LT[v.key]}. ${esc(v.opts[v.key])}</span></div>`).join('') || '<div class="var">未生成变式题，复测时将重测原题</div>'}
  </div>`).join('');
  $('#cmdWrap').style.display = 'block';
  $('#cmd').innerHTML = `<span class="c">// 启动标准测验：${S.qs.length} 道单选题，每题 4 个选项</span>
{ <span class="k">"fun"</span>: <span class="s">"startKpExam"</span>, <span class="k">"dataTag"</span>: <span class="s">"${tagOf('R1')}"</span>,
  <span class="k">"data"</span>: { <span class="k">"examNo"</span>: 0, <span class="k">"mode"</span>: 1,
    <span class="k">"questions"</span>: [{ <span class="k">"quesType"</span>: 1, <span class="k">"option"</span>: 4, <span class="k">"startNo"</span>: <span class="s">"1"</span>, <span class="k">"count"</span>: ${S.qs.length} }] } }
<span class="c">// 标准答案只存在平台：${S.qs.map((q, i) => `${i + 1}:${LT[q.ans]}`).join(';')}</span>`;
}
function tagOf(r) { return `L${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${hash(S.L.title) % 1000}-P2-${r}`; }
$('#qcards').addEventListener('click', e => {
  const b = e.target.closest('.opt'); if (!b) return;
  S.qs[+b.dataset.q].ans = +b.dataset.o; renderQ();
  if (S.A.length && typeof onAnswerChanged === 'function') onAnswerChanged();
});
$('#to3').addEventListener('click', () => { unlock(3); if (!S.A.length) resetA(); });
