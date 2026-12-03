/* 加减课堂官方网站交互脚本 */
const $ = s => document.querySelector(s), $$ = s => document.querySelectorAll(s);

/* ===== 移动端菜单 ===== */
$('#menuBtn').addEventListener('click', () => $('#navLinks').classList.toggle('open'));
$('#navLinks').addEventListener('click', e => { if (e.target.tagName === 'A') $('#navLinks').classList.remove('open'); });

/* ===== ACT 2：无数据通用 AI vs 课堂数据滋养的加减课堂 AI ===== */
const SCENES = {
  math: {
    ctx: '乡村小学 · 四年级数学《三角形的内角和》· 42 人常态课',
    ask: '问通用大模型：“请帮我写一段四年级《三角形内角和》的难点讲解。”',
    generic: '“首先引导学生回顾三角形内角和为 180°，然后通过撕拼法加深印象，再布置典型例题巩固练习，注意关注学困生……”',
    genericBad: '局限：道理全对，但此刻班里 42 个孩子究竟是减法算错，还是忘了扣除直角 90°，没有课堂数据的 AI 一无所知。',
    hwData: '第 15 分钟 · 42 名孩子盲按答题器 30 秒 → 错选率 38% 集中在 B（35°）',
    aiWhy: 'AI 3 秒锁定认知误区：学生误以为直角三角形两个锐角相等，没有先扣除直角 90°！',
    aiSay: '“选 B 的同学先看黑板：直角已经占去 90° 了，剩下两个角合起来一共是多少度？”（约 2 分钟）',
    lift: '第 20 分钟 · 换一道变式题再测一次 → 正确率当堂从 58% 跃升至 86%（+28）！'
  },
  phy: {
    ctx: '公办初中 · 八年级物理《光的反射》· 48 人常态课',
    ask: '问通用大模型：“八年级物理《光的反射定律》学生容易错什么？”',
    generic: '“学生容易混淆反射角与入射角，建议教师加强作图规范训练，强调三线共面、法线居中、两角相等……”',
    genericBad: '局限：课堂时间宝贵，无法面面俱到；刚讲完规律，一考“光线与镜面夹角 30°”，近半数学生依然踩坑。',
    hwData: '第 18 分钟 · 答题器 30 秒收回 48 份作答 → 44% 选了 30°，正确率仅 51%',
    aiWhy: 'AI 精准定位卡点：学生没有先画法线，直接把“光线与镜面的夹角”当成了入射角！',
    aiSay: '“全体停笔！先用红笔画出垂直镜面的法线，记住一句话：所有角都必须从法线量起！”（约 2 分钟）',
    lift: '第 22 分钟 · 换角度变式复测 → 正确率当堂从 51% 跃升至 85%（+34）！'
  },
  eng: {
    ctx: '乡镇初中 · 八年级英语《一般过去时》· 40 人常态课',
    ask: '问通用大模型：“如何教初中生掌握一般过去时疑问句？”',
    generic: '“创设贴近生活的英语对话情境，多做句型转换操练，帮助学生区分 be 动词与实义动词的用法……”',
    genericBad: '局限：年轻教师或跨学科老师对着泛泛建议难以在 2 分钟内切中要害，下课后依然摸不清谁没听懂。',
    hwData: '第 16 分钟 · 无屏答题器 30 秒回传 → 41% 在 “___ you visit...” 中误选了 Were',
    aiWhy: 'AI 3 秒诊断：学生只看到过去时间标志 last Sunday，忽略了后面跟着实义动词 visit！',
    aiSay: '“把 visit 圈出来！记住一句口诀：后面有实义动作就找 Did 帮忙，没动作才用 Were！”（约 2 分钟）',
    lift: '第 21 分钟 · 变式否定句复测 → 正确率从 54% 提升至 83%（+29），下课一键印出分层巩固单！'
  }
};

function renderScene(k) {
  const s = SCENES[k] || SCENES.math;
  $$('#sceneTabs button').forEach(b => b.classList.toggle('on', b.dataset.sc === k));
  $('#vsGrid').innerHTML = `
    <div class="vs-card old">
      <div class="vs-hd"><span class="tag o">没有课堂数据 · 通用 AI</span><span style="font-size:12.5px;color:var(--g500)">隔岸观火</span></div>
      <h3>闭着眼睛给建议，切不中此刻的课堂</h3>
      <div class="vs-prompt">${s.ask}</div>
      <div class="vs-empty">${s.generic}</div>
      <div class="vs-verdict">✕ ${s.genericBad}</div>
    </div>
    <div class="vs-card now">
      <div class="vs-hd"><span class="tag c">课堂数据 × 加减课堂 AI</span><span class="tag">${s.ctx}</span></div>
      <h3>看见 42 个孩子的真实思维，6 分钟当堂纠偏</h3>
      <div class="live-steps">
        <div class="ls">
          <div class="ls-k"><span>STEP 01 · 30 秒无感采集真实学情</span><span>无屏专注 · 零填表</span></div>
          <p>${s.hwData}</p>
        </div>
        <div class="ls ai-hi">
          <div class="ls-k"><span>STEP 02 · 有数据滋养的 AI 3 秒出招</span><span>仅教师平板私密可见</span></div>
          <p><b>${s.aiWhy}</b></p>
          <div class="say-line">可以直接这样说：${s.aiSay}</div>
        </div>
        <div class="ls ok-hi">
          <div class="ls-k"><span>STEP 03 · 讲完换题再测，用实证验证真懂</span><span>自动沉淀教研资产</span></div>
          <p><b>${s.lift}</b></p>
        </div>
      </div>
    </div>`;
}
$('#sceneTabs').addEventListener('click', e => { const b = e.target.closest('[data-sc]'); if (b) renderScene(b.dataset.sc); });
renderScene('math');

/* ===== ACT 4：教师平板 vs 教室大屏微交互 ===== */
const LEAP_TEACHER = `
  <div style="display:flex;flex-direction:column;gap:6px">
    <div class="mbar ok"><span>A</span><div class="tr"><i style="width:58%"></i></div><span class="pc">58%</span></div>
    <div class="mbar trap"><span>B</span><div class="tr"><i style="width:30%"></i></div><span class="pc">30%</span></div>
    <div class="mbar"><span>C</span><div class="tr"><i style="width:8%"></i></div><span class="pc">8%</span></div>
    <div class="mbar"><span>D</span><div class="tr"><i style="width:4%"></i></div><span class="pc">4%</span></div>
  </div>
  <div style="background:var(--sky-soft);border:1px solid rgba(106,140,175,.35);border-radius:10px;padding:11px 13px;font-size:13px">
    <b style="color:var(--sky-d)">✦ AI 实时建议（仅老师平板可见）：</b>30% 选错 B，未扣直角 90°。画图先标 90° 再口算，约 2 分钟。
  </div>
  <div style="display:flex;justify-content:space-between;font-size:12.5px;color:var(--olive-d);flex-wrap:wrap;gap:6px">
    <span>✓ 已备同考点变式题</span><span>✓ 课后一键出 A/B 分层作业</span>
  </div>`;

const LEAP_SCREEN = `
  <div style="display:flex;flex-direction:column;gap:7px">
    <div class="mbar ok"><span>A</span><div class="tr" style="height:15px"><i style="width:58%"></i></div><span class="pc">58%</span></div>
    <div class="mbar trap"><span>B</span><div class="tr" style="height:15px"><i style="width:30%"></i></div><span class="pc">30%</span></div>
    <div class="mbar"><span>C</span><div class="tr" style="height:15px"><i style="width:8%"></i></div><span class="pc">8%</span></div>
    <div class="mbar"><span>D</span><div class="tr" style="height:15px"><i style="width:4%"></i></div><span class="pc">4%</span></div>
  </div>
  <div style="border:1px dashed var(--line-s);background:var(--white);border-radius:10px;padding:14px;text-align:center;font-size:13px;color:var(--sub)">
    🔒 <b>教室大屏隐私保护已生效</b><br>已自动隐藏学号对错与 AI 私密话术，只向全班呈现匿名分布。
  </div>`;

function renderLeapView(v) {
  $$('#leapViewSw button').forEach(b => b.classList.toggle('on', b.dataset.lv === v));
  $('#leapViewBody').innerHTML = v === 'screen' ? LEAP_SCREEN : LEAP_TEACHER;
}
$('#leapViewSw').addEventListener('click', e => { const b = e.target.closest('[data-lv]'); if (b) renderLeapView(b.dataset.lv); });
renderLeapView('teacher');

/* ===== 预约产品演示弹窗 ===== */
const FORM_HTML = $('#trialBody').innerHTML;
function openTrial(edition) {
  $('#trialBody').innerHTML = FORM_HTML;
  if (edition && $('#trialEdition')) $('#trialEdition').value = edition;
  bindTrialForm();
  $('#trialModal').classList.add('on');
}
function closeTrial() { $('#trialModal').classList.remove('on'); }
function bindTrialForm() {
  const f = $('#trialForm'); if (!f) return;
  const c = $('#cancelTrial'); if (c) c.addEventListener('click', closeTrial);
  f.addEventListener('submit', e => {
    e.preventDefault();
    const fd = new FormData(f);
    const esc = s => String(s || '').replace(/[<>&"]/g, '');
    $('#trialBody').innerHTML = `
      <div class="ok-box">
        <div class="ok-ic">✓</div>
        <h3>预约已收到，期待与您交流</h3>
        <p>感谢 <b>${esc(fd.get('name'))}</b>（${esc(fd.get('org'))}）对「${esc(fd.get('edition'))}」的关注。<br>教育产品顾问将在 1 个工作日内联系您，为您安排专属演示与教研体验方案。</p>
        <div style="display:flex;justify-content:center;gap:10px;flex-wrap:wrap">
          <a class="btn" href="index.html#step1">先亲手体验在线系统 →</a>
          <button class="btn sec" id="doneTrial">返回官网</button>
        </div>
      </div>`;
    $('#doneTrial').addEventListener('click', closeTrial);
  });
}
document.addEventListener('click', e => {
  const btn = e.target.closest('[data-open-trial]');
  if (btn) openTrial(btn.dataset.openTrial || '');
  if (e.target.closest('#closeTrial') || e.target.id === 'trialModal') closeTrial();
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeTrial(); });
