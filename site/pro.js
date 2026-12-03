/* 扩展模块：跨省汇报定制（LOC）、00 方案总览、四级数据权限合规弹窗 */
const LOC_PRESETS = {
  default: { brandName: '加减课堂', regionName: '东湖区', mySchool: '东湖实验', myTeacher: '张老师', schoolCount: 18, classCount: 46 },
  generic: { brandName: '加减课堂', regionName: '示范区', mySchool: '第一实验', myTeacher: '李老师', schoolCount: 24, classCount: 64 },
  city: { brandName: '加减课堂', regionName: '高新区', mySchool: '高新实验', myTeacher: '陈老师', schoolCount: 32, classCount: 88 }
};

const LOC = {
  brand: () => (AI.cfg.brandName || '加减课堂').trim() || '加减课堂',
  region: () => (AI.cfg.regionName || '东湖区').trim() || '东湖区',
  mySchoolBase: () => (AI.cfg.mySchool || '东湖实验').trim() || '东湖实验',
  mySchoolFull: () => LOC.mySchoolBase() + SUFFIX[stage],
  teacher: () => (AI.cfg.myTeacher || '张老师').trim() || '张老师',
  schools: () => Math.max(8, Math.min(200, +AI.cfg.schoolCount || 18)),
  classes: () => Math.max(8, Math.min(500, +AI.cfg.classCount || 46)),
  boardNames() {
    const r = LOC.region().replace(/[市县区]$/, '') || '示范';
    return [LOC.mySchoolBase(), '枫林', '湖滨', `${r}第二`, '南城实验', '西山第二', '溪口', '湖滨第二'];
  },
  recSchools() {
    return ['枫林', '南城实验', '湖滨第二', LOC.mySchoolBase(), '西山', '青川'];
  }
};

function syncBrandUI() {
  const b = LOC.brand();
  document.title = `${b} · 课堂数据驱动的四级教研闭环`;
  const el = $('#brandName'); if (el) el.textContent = b;
  renderOverview();
}

function renderOverview() {
  const el = $('#s0Body'); if (!el) return;
  const b = esc(LOC.brand()), reg = esc(LOC.region()), sch = esc(LOC.mySchoolFull());
  const nSch = LOC.schools(), nCls = LOC.classes();
  el.innerHTML = `
    <div class="ov-hero">
      <div class="ov-k"><span>●</span> ${b} · 区域四级教研整体解决方案 · 当前演示区域：${reg}</div>
      <h1>减掉形式填表，加上课堂实证——让每一节常态课沉淀区域教研资产</h1>
      <p>以无屏物理答题器为轻量化入口，用「首测 → 2 分钟 AI 微干预 → 变式复测」替代经验听课与唯分数排名，让<strong>班级课堂、校教研组、区教研室、跨校经验库</strong>形成可验证、可复制的四级教研闭环。</p>
      <div class="row">
        <button class="btn" id="ovStart">进入完整演练（01 备课）→</button>
        <button class="btn sec" id="ovCustomize">⚙ 切换汇报省市 / 校名</button>
        <button class="btn ghost" id="ovSecBtn">🛡 四级数据权限与合规说明</button>
      </div>
      <div class="ov-stats">
        <div class="ov-st"><b>${nSch} 所 / ${nCls} 班</b><span>${reg}全域覆盖规模（可定制）</span></div>
        <div class="ov-st"><b>6–7 分钟</b><span>常态课嵌入式两轮微测总耗时</span></div>
        <div class="ov-st"><b>0 表格填报</b><span>基站自动回传，教师与学校零负担</span></div>
        <div class="ov-st"><b>100% 增值评价</b><span>按同等基础复测提升排序，兼顾薄弱校</span></div>
      </div>
    </div>

    <div class="ov-grid3">
      <div class="ov-pillar">
        <span class="badge" style="background:var(--clay-soft);color:var(--clay-d)">减负 · 轻量化采集</span>
        <h3>告别平板进班与人工填表</h3>
        <div class="old">传统痛点：学生玩平板分心、学校层层填报表、老师抵触强</div>
        <div class="now">教室零改造放一台基站 + 物理答题器，学生 30 秒按键作答，两轮数据自动按课次归档，不打乱 40 分钟课堂。</div>
      </div>
      <div class="ov-pillar">
        <span class="badge" style="background:var(--olive-soft);color:var(--olive-d)">提质 · 增值实证闭环</span>
        <h3>告别唯分数排名伤薄弱校</h3>
        <div class="old">传统痛点：只看平均分，掐尖校永远第一，薄弱校丧失信心</div>
        <div class="now">不只测一次，而是比「讲完换题复测提升了多少」。薄弱校只要教法得当、提升显著，同样登上全区经验榜首。</div>
      </div>
      <div class="ov-pillar">
        <span class="badge" style="background:var(--sky-soft);color:var(--sky-d)">精准 · 三维归因不甩锅</span>
        <h3>告别凭感觉听课与一刀切</h3>
        <div class="old">传统痛点：全区统考只见分低，不知是基础差还是讲法问题</div>
        <div class="now">用「前置基础题 × 首测 × 复测」分清学生基础、已当堂纠正与待干预班级，让教研员下校听课有的放矢。</div>
      </div>
    </div>

    <div class="card" style="margin-bottom:20px">
      <h3><span class="ic-b">🧭</span>按汇报对象一键切入实景演示</h3>
      <div class="hint">面向不同来宾或省市交流场景，可直接点击对应视角，系统自动补齐前置演示数据</div>
      <div class="ov-roles">
        <button class="role-card" data-jump="1">
          <div class="rh"><b>一线教师视角</b><span class="tag">L1 班级课堂</span></div>
          <p>体验 ${sch} ${esc(LOC.teacher())}的一节常态课：10 秒采纳区经验教案、拍照出题备变式、首测 2 分钟 AI 建议与变式复测验证。</p>
          <span class="go">进入 01 课前备课 →</span>
        </button>
        <button class="role-card" data-jump="5">
          <div class="rh"><b>校长与教研组长视角</b><span class="tag s">L2 校教研组</span></div>
          <p>看同一份教案在三个平行班的实证效果对比、课后自动补全教案反思，把问题优先在校内磨课消化。</p>
          <span class="go">直达 05 校本自动对照 →</span>
        </button>
        <button class="role-card" data-jump="6">
          <div class="rh"><b>教育局与教研室视角</b><span class="tag c">L3–L4 区域治理</span></div>
          <p>一览 ${reg} ${nSch} 校 ${nCls} 班知识点达标热力图、一键下发统一诊断分清归因，并将高增值教案沉淀进经验库反哺新教师。</p>
          <span class="go">直达 06 区域看板 →</span>
        </button>
      </div>
    </div>

    <div class="card">
      <h3><span class="ic-b">📦</span>跨省市标准化交付 · 4 周全区落地路线图</h3>
      <div class="hint">软硬一体、开箱即用，无需更换现有智慧黑板与校园网，可快速复制至任意区县教育局</div>
      <div class="roadmap">
        <div class="rm"><div class="wk">WEEK 01 · 零改造部署</div><b>硬件入班即插即用</b><p>每班配 1 台轻量基站 + 1 套学生答题器，5 分钟完成绑定，沿用教室现有大屏，无运维负担。</p></div>
        <div class="rm"><div class="wk">WEEK 02 · 试点跑通</div><b>2–3 所试点校单课闭环</b><p>骨干教师跑通「备课—首测—微干预—复测」常态课流程，验证不拖堂、零填表体验。</p></div>
        <div class="rm"><div class="wk">WEEK 03 · 区域诊断</div><b>全区首轮共性难点排查</b><p>区教研室基于热力图一键下发 3 分钟嵌入式诊断，自动分清基础与教法归因，启动精准结对。</p></div>
        <div class="rm"><div class="wk">WEEK 04 · 资产运转</div><b>区域经验库持续反哺</b><p>各学科高增值教案与变式题自动入库排序，新入职教师与薄弱校开课即享全区最优实践。</p></div>
      </div>
    </div>`;
}

function openSecModal() {
  const m = $('#secModal'); if (!m) return;
  const reg = esc(LOC.region());
  $('#secModalBody').innerHTML = `
    <p class="muted" style="margin-bottom:12px">面向教育行政部门数据合规与“双减”评价要求，<strong>${esc(LOC.brand())}</strong> 采用严格的四级权限隔离机制，数据全部留存 ${reg} 本地或政务云：</p>
    <div class="perm-grid">
      <div class="perm-c">
        <h4><span class="tag">L1</span> 任课教师（班级级）</h4>
        <ul>
          <li class="yes">✓ 可见本班学号作答分布与课后个别辅导名单</li>
          <li class="yes">✓ 实时 AI 建议仅老师平板端可见，教室大屏自动隔离</li>
          <li class="no">✕ 不可查看其他班级学生个人明细</li>
        </ul>
      </div>
      <div class="perm-c">
        <h4><span class="tag s">L2</span> 校教研组与校长（校级）</h4>
        <ul>
          <li class="yes">✓ 可见本校平行班同一教案的复测提升对照</li>
          <li class="yes">✓ 可沉淀校本教案版本，组织校内靶向磨课</li>
          <li class="no">✕ 不暴露学生个人姓名与单次成绩排名</li>
        </ul>
      </div>
      <div class="perm-c">
        <h4><span class="tag c">L3</span> 区教研室（辖区级）</h4>
        <ul>
          <li class="yes">✓ 可见全区班级 × 知识点热力图与三维归因线索</li>
          <li class="yes">✓ 可下发防押题统一变式诊断、发起跨校结对</li>
          <li class="no">✕ 零学生个人信息；教师信息仅用于教研帮扶，严禁行政排名</li>
        </ul>
      </div>
      <div class="perm-c">
        <h4><span class="tag k">L4</span> 教育局决策层（宏观级）</h4>
        <ul>
          <li class="yes">✓ 可见全区薄弱校增值成长曲线与教研资产沉淀总账</li>
          <li class="yes">✓ 支持按学段/学科/校型评估教育均衡帮扶实效</li>
          <li class="no">✕ 不下探至具体教师个人或学生个体隐私数据</li>
        </ul>
      </div>
    </div>
    <div class="note" style="margin-top:8px">合规承诺：系统所有采集仅围绕“课堂知识点掌握度与教学改进增值”，不形成学生个人标签、不输出教师绩效排名榜，完全契合国家义务教育质量评价指南。</div>`;
  m.classList.add('on');
}
function closeSecModal() { const m = $('#secModal'); if (m) m.classList.remove('on'); }

/* ===== 第 3 步双视角（教师平板 vs 教室大屏） ===== */
function setClassView(mode) {
  const s3 = $('#s3'); if (!s3) return;
  const isScreen = mode === 'screen';
  s3.classList.toggle('screen-mode', isScreen);
  $$('#viewSwitch button').forEach(b => b.classList.toggle('on', b.dataset.v === mode));
  if (S.A && S.A.length) paintSeats('#a-seats', S.A, S.qs.map(q => q.ans));
}

/* ===== 标准文档弹窗（分层作业单 / 单课实录 / 区级诊断简报） ===== */
function openDocModal(title, html) {
  $('#docModalTitle').textContent = title;
  $('#docModalBody').innerHTML = html;
  $('#docModal').classList.add('on');
}
function closeDocModal() { const m = $('#docModal'); if (m) m.classList.remove('on'); }
function openHomeworkDoc() {
  const wrongIds = S.reWrongIds || [];
  const aQs = S.reQs.length ? S.reQs : [weakest()];
  const extQi = S.qs.length - 1;
  const idStr = wrongIds.length ? wrongIds.map(x => String(x).padStart(2, '0')).join('、') : '本班无错题同学（全员达标）';
  const html = `
    <div class="doc-banner">
      <div><h3>${esc(LOC.mySchoolFull())} · 课后分层巩固作业单</h3>
      <div class="meta">${esc(S.L.grade)}(1)班 · ${esc(subj)}《${esc(S.L.title)}》· 执教：${esc(LOC.teacher())} · ${new Date().toLocaleDateString()}</div></div>
      <span class="tag">由 ${esc(LOC.brand())} 依复测数据自动生成</span>
    </div>
    <div class="doc-sec">
      <h4>A 卷 · 靶向巩固单（定向推送给本次复测有错题的 ${wrongIds.length} 位同学）</h4>
      <div class="muted" style="margin-bottom:8px">分发学号（仅教师可见，不公开点名）：${esc(idStr)}</div>
      ${aQs.map((qi, idx) => {
        const q = S.qs[qi], v = vOf(qi), tip = S.tips?.[qi]?.why || q.why || '注意审清题干关键条件，先标出已知量再作答。';
        return `<div class="doc-q">
          <div><b>${idx + 1}. 【${esc(S.kps[q.kp]?.name)}】</b>${esc(v.stem)}</div>
          <div class="opts-p">${v.opts.map((o, j) => `<span>${LT[j]}. ${esc(o)}</span>`).join('')}</div>
          <div class="muted" style="margin-top:6px">💡 易错点拨：${esc(tip)}</div>
        </div>`;
      }).join('')}
    </div>
    <div class="doc-sec">
      <h4>B 卷 · 拓展迁移单（面向本节达标的 ${Math.max(0, N - wrongIds.length)} 位同学）</h4>
      <div class="doc-q">
        <div><b>1. 【综合变式 · ${esc(S.kps[S.qs[extQi].kp]?.name)}】</b>${esc(vOf(extQi).stem)}</div>
        <div class="opts-p">${vOf(extQi).opts.map((o, j) => `<span>${LT[j]}. ${esc(o)}</span>`).join('')}</div>
      </div>
      <div class="doc-q">
        <div><b>2. 【说理与创编】</b>围绕本课难点「${esc(S.L.hard)}」，请你仿照课堂练习自编一道带“常见陷阱”的选择题，并写出一句话避坑提示。</div>
      </div>
    </div>
    <div class="note" style="margin-top:0">参考答案（教师裁剪栏）：A 卷 ${aQs.map((qi, i) => `${i + 1}.${LT[vOf(qi).key]}`).join('　')} ｜ B 卷 1.${LT[vOf(extQi).key]}</div>`;
  openDocModal('课后 A/B 分层巩固作业单', html);
}

/* ===== 第 6 步学期成效总览（纯 SVG） ===== */
function setS6Tab(tab) {
  S.s6Tab = tab;
  $$('#s6Tab button').forEach(b => b.classList.toggle('on', b.dataset.tab === tab));
  const a = $('#s6Lesson'), b = $('#s6Term');
  if (a) a.style.display = tab === 'lesson' ? '' : 'none';
  if (b) b.style.display = tab === 'term' ? '' : 'none';
  if (tab === 'term') renderTermDashboard();
}

function renderTermDashboard() {
  const el = $('#s6Term'); if (!el || !S.L) return;
  const nSch = LOC.schools(), nCls = LOC.classes(), reg = esc(LOC.region());
  const totalLessons = nCls * 28;
  const goodPlans = Math.round(nSch * 17.5);
  const weakPts = [[1, 6.2], [4, 9.8], [7, 13.5], [10, 15.9], [13, 17.4], [16, 18.6]];
  const midPts  = [[1, 7.5], [4, 10.1], [7, 12.2], [10, 13.8], [13, 14.9], [16, 15.8]];
  const topPts  = [[1, 9.4], [4, 10.6], [7, 11.4], [10, 12.1], [13, 12.8], [16, 13.4]];
  const mapX = w => 44 + (w - 1) / 15 * 432;
  const mapY = v => 188 - (v / 22) * 158;
  const poly = pts => pts.map(([w, v]) => `${mapX(w).toFixed(1)},${mapY(v).toFixed(1)}`).join(' ');
  const dots = (pts, col) => pts.map(([w, v]) => `<circle cx="${mapX(w).toFixed(1)}" cy="${mapY(v).toFixed(1)}" r="4" fill="${col}" stroke="#fff" stroke-width="1.5"><title>第${w}周：+${v} 百分点</title></circle>`).join('');
  const curWeakKp = S.bd ? S.kps[S.bd.wkp]?.name : (S.kps[2]?.name || S.L.hard);
  const top5 = [
    { name: curWeakKp, a: 61, b: 84 },
    { name: S.kps[1]?.name || '核心概念迁移运用', a: 66, b: 86 },
    { name: `${subj}多步骤综合推理`, a: 58, b: 79 },
    { name: `${subj}易混概念辨析`, a: 64, b: 85 },
    { name: `${subj}情境题审题建模`, a: 62, b: 82 }
  ];
  el.innerHTML = `
    <div class="sum kpi4">
      <div><b>${totalLessons.toLocaleString()}</b><span>本学期累计实证常态课次</span></div>
      <div><b>${goodPlans} 份</b><span>两轮数据筛选的高增值教案</span></div>
      <div class="c3"><b>+16.4</b><span>薄弱校平均复测提升（领先示范校 +3.2）</span></div>
      <div class="c1"><b>87%</b><span>全区高频共性难点攻克率</span></div>
    </div>
    <div class="term-grid">
      <div class="card">
        <h3><span class="ic-b">📈</span>${reg}校际均衡 · 16 周增值成长曲线</h3>
        <div class="hint">指标为「同等基础下的平均复测提升（百分点）」，而非绝对分数排名</div>
        <div class="svg-leg">
          <span><i style="background:var(--olive)"></i>薄弱校（${Math.round(nSch * 0.35)} 所）</span>
          <span><i style="background:var(--sky)"></i>均衡校（${Math.round(nSch * 0.4)} 所）</span>
          <span><i style="background:var(--clay)"></i>示范校（${nSch - Math.round(nSch * 0.35) - Math.round(nSch * 0.4)} 所）</span>
        </div>
        <div class="svg-wrap">
          <svg viewBox="0 0 510 218" role="img" aria-label="16周校际增值成长趋势图">
            ${[0, 5, 10, 15, 20].map(v => `<line x1="44" y1="${mapY(v).toFixed(1)}" x2="486" y2="${mapY(v).toFixed(1)}" stroke="#E3DACC" stroke-dasharray="3 3"/>
              <text x="36" y="${(mapY(v) + 4).toFixed(1)}" text-anchor="end" fill="#7A7871" font-size="11" font-family="monospace">+${v}</text>`).join('')}
            ${[1, 4, 7, 10, 13, 16].map(w => `<text x="${mapX(w).toFixed(1)}" y="208" text-anchor="middle" fill="#7A7871" font-size="11" font-family="monospace">W${w}</text>`).join('')}
            <polyline fill="none" stroke="#D97757" stroke-width="2.4" points="${poly(topPts)}"/>
            <polyline fill="none" stroke="#6A8CAF" stroke-width="2.4" points="${poly(midPts)}"/>
            <polyline fill="none" stroke="#788C5D" stroke-width="3" points="${poly(weakPts)}"/>
            ${dots(topPts, '#D97757')}${dots(midPts, '#6A8CAF')}${dots(weakPts, '#788C5D')}
          </svg>
        </div>
        <div class="note" style="margin-top:8px">政策实效：第 4 周区域经验库上线并启动跨校结对后，薄弱校复测提升增速反超示范校，全区校际教学质量差距较期初收窄 38%。</div>
      </div>
      <div class="card">
        <h3><span class="ic-b">🎯</span>本学期共性薄弱知识点 Top 5 攻克进度</h3>
        <div class="hint">灰色为全区首轮均值，橄榄绿为靶向磨课与经验库推广后的最新达标率</div>
        <div class="kp-top">
          ${top5.map((k, idx) => `<div>
            <div class="kpt-hd"><span><b>0${idx + 1}</b> ${esc(k.name)}</span><span style="font-family:var(--mono);font-size:12.5px">${k.a}% → <b>${k.b}%</b> <span class="delta">${fmtDelta(k.b - k.a)}</span></span></div>
            <div class="kpt-bar"><i class="b2" style="width:${k.b}%"></i><i class="b1" style="width:${k.a}%"></i></div>
          </div>`).join('')}
        </div>
      </div>
    </div>`;
}

/* ===== 第 7 步跨校精准结对 + 2 周追踪复盘 ===== */
function renderFollowCard() {
  const card = $('#followCard'); if (!card || !S.diagRows) return;
  card.style.display = 'block';
  const methodRows = S.diagRows.filter(r => r.d[2] === 'c');
  const mentor = [...S.diagRows].sort((a, b) => (b.retest - b.first) - (a.retest - a.first))[0];
  S.followMentor = mentor; S.followTargets = methodRows;
  const tag = $('#followTag'), btn = $('#runFollowBtn'), out = $('#followOut');
  if (!methodRows.length) {
    $('#followIntro').innerHTML = `<div class="muted">本轮诊断暂未发现「疑似讲课方法问题」的班级，无需发起专项下校结对。</div>`;
    btn.style.display = 'none'; tag.textContent = '无需干预'; out.style.display = 'none';
    return;
  }
  btn.style.display = '';
  $('#followIntro').innerHTML = `<div class="ai-box">
    <b>推荐结对方案：</b>由本课复测提升最高的 <b>${esc(mentor.school)} · ${esc(mentor.teacher)}</b>（首测 ${mentor.first}% → 复测 ${mentor.retest}%，<b>${fmtDelta(mentor.retest - mentor.first)}</b>）担任靶向磨课导师，与以下 <b>${methodRows.length} 个待干预班级</b> 结对：${methodRows.map(r => `${esc(r.school)}${esc(r.cls)}`).join('、')}。
  </div>`;
  if (S.followDone) {
    tag.textContent = '已完成 2 周复盘 ✓'; btn.textContent = '✓ 已完成结对与 2 周追踪复盘'; btn.disabled = true;
    renderFollowOut();
  } else {
    tag.textContent = '待发起结对'; btn.textContent = '🤝 发起跨校结对磨课 → 查看 2 周后追踪复测'; btn.disabled = false; out.style.display = 'none';
  }
}
function renderFollowOut() {
  const out = $('#followOut'), rows = S.followTargets || [], mentor = S.followMentor;
  if (!out || !rows.length) return;
  const tracked = rows.map((r, i) => {
    const after1 = Math.min(92, r.first + 21 + (i % 2) * 3);
    const after2 = Math.min(96, after1 + 8);
    return { ...r, after1, after2, lift: after1 - r.first };
  });
  S.followTracked = tracked;
  const avgLift = Math.round(tracked.reduce((s, r) => s + r.lift, 0) / tracked.length);
  out.innerHTML = `
    <div class="fl-steps">
      <div class="fl-s"><b>STEP 1 · 结对派单</b>教研室推送 ${esc(mentor.school)}高增值教案与微课视频至受援班教师</div>
      <div class="fl-s"><b>STEP 2 · 靶向磨课</b>教研员随堂听评「${esc(S.diagKp)}」讲解环节，落实反例前置步骤</div>
      <div class="fl-s"><b>STEP 3 · 2 周后复验</b>同类知识点嵌入常态课 3 分钟复测，受援班首测平均净提升 <b>+${avgLift} 百分点</b></div>
    </div>
    <div class="tbl"><table>
      <thead><tr><th>受援班级</th><th>干预前首测</th><th>2 周后同类课首测</th><th>2 周后复测</th><th>教研干预净提升</th></tr></thead>
      <tbody>${tracked.map(r => `<tr><td>${esc(r.school)} · ${esc(r.cls)}<div class="muted">${esc(r.teacher)}</div></td>
        <td>${r.first}%</td><td><b>${r.after1}%</b></td><td>${r.after2}%</td>
        <td><span class="delta">+${r.lift} 百分点</span> <span class="tag">已达标</span></td></tr>`).join('')}</tbody>
    </table></div>`;
  out.style.display = 'block';
}

/* ===== 标准交付简报生成（单课实录单 & 区级诊断简报） ===== */
function openLessonReportDoc() {
  if (!S.A.length) { toast('请先完成课堂作答数据采集'); return; }
  const reflect = ($('#reflect')?.value || '').trim() || '（教师未补充文字，课堂两轮数据已自动归档至校本教案）';
  const html = `
    <div class="doc-banner">
      <div><h3>${esc(LOC.mySchoolFull())} · 单课教学实录与校本反思单</h3>
      <div class="meta">${esc(LOC.region())} · ${esc(S.L.grade)}(1)班 · ${esc(subj)}《${esc(S.L.title)}》· 执教：${esc(LOC.teacher())} · ${new Date().toLocaleDateString()}</div></div>
      <span class="tag">${esc(LOC.brand())} 自动生成 · 零填表</span>
    </div>
    <div class="doc-sec">
      <h4>一、教学目标与重难点</h4>
      <p><b>教材：</b>${esc(S.L.book)}<br><b>目标：</b>${esc(S.L.goal)}<br><b>重点 / 难点：</b>${esc(S.L.key)} ／ ${esc(S.L.hard)}</p>
    </div>
    <div class="doc-sec">
      <h4>二、教案检测点 × 课堂两轮实证对照（全班 ${N} 人）</h4>
      <table><thead><tr><th>题号</th><th>知识点</th><th>预期达标线</th><th>首测</th><th>变式复测</th><th>结论</th></tr></thead><tbody>
      ${S.qs.map((q, i) => {
        const t = target(q), r = rate1(i), rr = reRate(i);
        const st = r >= t ? '首测达成' : rr !== null && rr >= t ? '复测后达成' : '需课后巩固';
        return `<tr><td>第${i + 1}题</td><td>${esc(S.kps[q.kp]?.name)}</td><td>≥ ${t}%</td><td>${r}%</td><td>${rr === null ? '未复测' : `${rr}%（${fmtDelta(rr - r)}）`}</td><td>${st}</td></tr>`;
      }).join('')}</tbody></table>
    </div>
    <div class="doc-sec">
      <h4>三、校教研组同课异构与磨课记录</h4>
      <p>${S.mergedV2 ? `已于校教研组合并形成 <b>校本教案 v2（采纳：${esc(S.mergedV2)}）</b>。` : '本课数据已同步至同年级备课组进行同课异构对比。'}</p>
      <p style="margin-top:6px"><b>教师教学反思：</b>${esc(reflect)}</p>
    </div>`;
  openDocModal('单课教学实录与反思单（A4 打印版）', html);
}

function openDistrictReportDoc() {
  if (!S.diagDone || !S.diagRows) { toast('请先完成第 7 步区级统一诊断回收'); return; }
  const nSch = LOC.schools(), nCls = LOC.classes(), wq = S.diagQ ?? weakest(), t = target(S.qs[wq]);
  const tally = { g: 0, c: 0, ok: 0, good: 0 };
  S.diagRows.forEach(r => tally[r.d[2]]++);
  const [g, c, ok, good] = scaleCounts([tally.g, tally.c, tally.ok, tally.good], nCls);
  const html = `
    <div class="doc-banner">
      <div><h3>${esc(LOC.region())}教研室 · 区域精准教研诊断简报</h3>
      <div class="meta">${esc(LOC.brand())} 区域治理版 · ${esc(stage)}${esc(subj)} · 课题《${esc(S.L.title)}》· 薄弱点「${esc(S.diagKp)}」· ${new Date().toLocaleDateString()}</div></div>
      <span class="tag s">覆盖 ${nSch} 校 / ${nCls} 班</span>
    </div>
    <div class="doc-sec">
      <h4>一、全区三维归因汇总（按 8 个样本班比例推算至 ${nCls} 班）</h4>
      <div class="doc-kpis">
        <div><b>${g} 班</b><span>学生基础问题（前置 &lt;${AI.cfg.preCut}%）</span></div>
        <div><b>${c} 班</b><span>疑似讲课方法问题（需下校）</span></div>
        <div><b>${ok} 班</b><span>老师已当堂纠正（提升 ≥${AI.cfg.gainCut}）</span></div>
        <div><b>${good} 班</b><span>掌握良好（达标 ≥${t}%）</span></div>
      </div>
    </div>
    <div class="doc-sec">
      <h4>二、样本班级诊断明细（学生脱敏，教师信息仅作教研参考不排名）</h4>
      <table><thead><tr><th>学校 · 班级</th><th>前置基础</th><th>首测</th><th>复测</th><th>诊断结论</th></tr></thead><tbody>
      ${S.diagRows.map(r => `<tr><td>${esc(r.school)} · ${esc(r.cls)}</td><td>${r.pre}%</td><td>${r.first}%</td><td>${r.retest}%（${fmtDelta(r.retest - r.first)}）</td><td>${r.d[0]}</td></tr>`).join('')}
      </tbody></table>
    </div>
    <div class="doc-sec">
      <h4>三、精准帮扶与 2 周追踪复盘</h4>
      ${S.followDone && S.followTracked?.length
        ? `<p>已由高增值导师 <b>${esc(S.followMentor.school)} · ${esc(S.followMentor.teacher)}</b> 与 ${S.followTracked.length} 个待干预班级结对磨课；2 周后同类课追踪显示，受援班首测平均提升 <b>+${Math.round(S.followTracked.reduce((s, r) => s + r.lift, 0) / S.followTracked.length)} 百分点</b>，全部达到预期达标线。</p>`
        : `<p>建议由本课高增值教师与「疑似讲课方法问题」班级结对磨课，并在 2 周后通过常态课 3 分钟变式题复测验证帮扶成效。</p>`}
    </div>
    <div class="note" style="margin-top:0">数据合规声明：本简报由 ${esc(LOC.brand())} 答题器基站自动汇总生成，学校与教师零填报，不含学生个人身份信息，不用于教师个人排名。</div>`;
  openDocModal(`${LOC.region()}精准教研诊断简报（A4 打印版）`, html);
}

/* ===== 顶栏 3 秒快捷切换来宾地区 ===== */
function openQuickPop() {
  const p = $('#quickLocPop'); if (!p) return;
  const isOpen = p.classList.contains('on');
  if (isOpen) { p.classList.remove('on'); return; }
  $('#qpRegion').value = LOC.region();
  $('#qpSchool').value = LOC.mySchoolBase();
  p.classList.add('on');
  $('#qpRegion').focus();
}
function closeQuickPop() { const p = $('#quickLocPop'); if (p) p.classList.remove('on'); }
function applyQuickPop() {
  const r = ($('#qpRegion').value || '').trim(), s = ($('#qpSchool').value || '').trim();
  if (r) AI.cfg.regionName = r;
  if (s) AI.cfg.mySchool = s;
  AI.save(); fillCfg(); syncBrandUI(); renderPicker(); refreshAfterCfg(); renderStatus();
  closeQuickPop();
  toast(`已切换全站为「${LOC.region()} · ${LOC.mySchoolFull()}」`);
}

document.addEventListener('click', e => {
  if (e.target.closest('#classPill')) { openQuickPop(); return; }
  if (e.target.closest('#closeQuickPop')) { closeQuickPop(); return; }
  if (e.target.closest('#qpApply')) { applyQuickPop(); return; }
  if (e.target.closest('#qpMore')) { closeQuickPop(); openCfg('t0'); return; }
  if (!e.target.closest('#quickLocPop')) closeQuickPop();
  if (e.target.closest('#ovStart')) go(1);
  if (e.target.closest('#ovCustomize')) openCfg('t0');
  if (e.target.closest('#ovSecBtn') || e.target.closest('#topSecBtn')) openSecModal();
  if (e.target.closest('#closeSecModal') || e.target.closest('#secModalOk') || e.target.id === 'secModal') closeSecModal();
  if (e.target.closest('#closeDocModal') || e.target.closest('#closeDocModal2') || e.target.id === 'docModal') closeDocModal();
  if (e.target.closest('#openHwBtn')) openHomeworkDoc();
  if (e.target.closest('#exportLessonDoc')) openLessonReportDoc();
  if (e.target.closest('#exportDiagDoc') || e.target.closest('#exportDistrictDoc')) openDistrictReportDoc();
  if (e.target.closest('#runFollowBtn')) {
    S.followDone = true; renderFollowCard();
    toast('已完成跨校结对磨课与 2 周后追踪复测验证！');
  }
  const s6t = e.target.closest('#s6Tab [data-tab]');
  if (s6t) setS6Tab(s6t.dataset.tab);
  if (e.target.closest('#backTeacherView')) setClassView('teacher');
  const vsBtn = e.target.closest('#viewSwitch [data-v]');
  if (vsBtn) setClassView(vsBtn.dataset.v);
  if (e.target.closest('#printDocBtn')) {
    document.body.classList.add('printing-doc');
    window.print();
  }
  if (e.target.closest('#copyDocBtn')) {
    const txt = $('#docModalBody')?.innerText || '';
    if (navigator.clipboard) navigator.clipboard.writeText(txt).then(() => toast('已复制文档纯文本内容')).catch(() => toast('复制失败，请手动选中复制'));
    else toast('当前环境不支持自动复制，请使用打印/另存 PDF');
  }
  const roleBtn = e.target.closest('.role-card[data-jump]');
  if (roleBtn) go(+roleBtn.dataset.jump);
  const presetBtn = e.target.closest('[data-loc-preset]');
  if (presetBtn) {
    const p = LOC_PRESETS[presetBtn.dataset.locPreset];
    if (p) {
      Object.assign(AI.cfg, p);
      AI.save(); fillCfg(); syncBrandUI(); renderPicker(); refreshAfterCfg();
      toast(`已切换汇报区域为「${LOC.region()} · ${LOC.mySchoolBase()}」`);
    }
  }
});
document.addEventListener('keydown', e => {
  if (e.key === 'Enter' && $('#quickLocPop')?.classList.contains('on') && e.target.closest('#quickLocPop')) { e.preventDefault(); applyQuickPop(); }
  if (e.key === 'Escape') { closeSecModal(); closeDocModal(); closeQuickPop(); }
});

window.addEventListener('beforeprint', () => {
  if ($('#docModal')?.classList.contains('on')) document.body.classList.add('printing-doc');
});
window.addEventListener('afterprint', () => {
  document.body.classList.remove('printing-doc');
});

fillCfg(); syncDemoJump(); syncBrandUI(); renderStatus(); reset(true);
const _hm = location.hash.match(/^#step([1-8])$/);
if (_hm) { const _n = +_hm[1]; if (_n === 1) go(1); else fastForwardTo(_n); }
