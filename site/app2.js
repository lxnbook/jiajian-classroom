/* 第二部分：第 3 至 8 步（首测、教学建议、复测、对照、区域看板、统一诊断、经验库） */
const DIAG = [[96, null, null], [95, 85, 93], [93, 58, 63], [92, 57, 61], [94, 62, 84], [61, 49, 58], [58, 52, 57], [91, 83, 90]];
function seats(el) { $(el).innerHTML = Array.from({ length: N }, (_, i) => `<div class="seat" id="${el.slice(1)}${i}"><b>${String(i + 1).padStart(2, '0')}</b><span>未提交</span></div>`).join(''); }
function log(el, t, cls) { const l = $(el); l.insertAdjacentHTML('beforeend', `<div class="${cls || ''}">${esc(t)}</div>`); while (l.children.length > 8) l.firstChild.remove(); }
function rateOf(res, qi, key) { return res.length ? Math.round(res.filter(r => r.a[qi] === key).length / res.length * 100) : 0; }
function countsOf(res, qi) { const c = [0, 0, 0, 0]; res.forEach(r => c[r.a[qi]]++); return c; }
function wrongTop(res, qi, key) { const c = countsOf(res, qi); let m = -1, k = 0; c.forEach((x, j) => { if (j !== key && x > m) { m = x; k = j; } }); return { k, p: res.length ? Math.round(m / res.length * 100) : 0 }; }
function pick(p, rfn) { let r = (rfn || Math.random)(), s = 0; for (let i = 0; i < p.length; i++) { s += p[i]; if (r < s) return i; } return p.length - 1; }
const target = q => S.kps[q.kp]?.target || AI.cfg.passDefault;
const rate1 = i => rateOf(S.A, i, S.qs[i].ans);

function paintSeat(s, idx, a, t, keys) {
  if (!s) return;
  const hit = keys ? a.filter((x, k) => x === keys[k]).length : 0;
  const allOk = keys ? hit === keys.length : false;
  const ansTxt = a.map(x => LT[x]).join('');
  s.classList.add('in');
  s.classList.toggle('ok', allOk);
  s.classList.toggle('miss', !!keys && !allOk);
  s.dataset.ans = ansTxt;
  const isScreen = s.closest('#s3.screen-mode');
  s.querySelector('span').textContent = isScreen ? '✓ 已交' : ansTxt;
  s.title = isScreen ? `座位 ${String(idx + 1).padStart(2, '0')} · 已提交`
    : `学号 ${String(idx + 1).padStart(2, '0')} · 作答：${a.map((x, k) => `${k + 1}:${LT[x]}`).join(' ')}` + (keys ? ` · 答对 ${hit}/${keys.length} 题` : '') + ` · 用时 ${Math.round(t / 1000)}s`;
}
function paintSeats(seatEl, res, keys) { res.forEach(r => paintSeat($(seatEl + r.i), r.i, r.a, r.t, keys)); }

async function runVote({ seatEl, logEl, probs: P, keys, tag, onTick, instant }) {
  const rid = S.runId, vid = ++S.voteSeq;
  S.fastVote = !!instant;
  seats(seatEl); $(logEl).innerHTML = ''; const res = [];
  log(logEl, `→ startKpExam  count:${P.length}  dataTag=${tag}`, 's'); log(logEl, '← sEvtStateCode  code=0  指令收取成功', 's');
  const order = [...Array(N).keys()].sort(() => Math.random() - .5);
  for (const i of order) {
    if (!S.fastVote) await sleep(50 + Math.random() * 100);
    if (S.runId !== rid || S.voteSeq !== vid) return null;
    const a = P.map(p => pick(p)), t = Math.round(18000 + Math.random() * 45000);
    res.push({ i, a, t });
    const s = $(seatEl + i); if (!s) return null;
    paintSeat(s, i, a, t, keys);
    if (!S.fastVote || res.length > N - 6) log(logEl, `← fEvtKpExam  keySn:${2024021001 + i}  "${a.map((x, k) => `${k + 1}:${LT[x]}`).join(';')}"  ${t}ms`);
    if (!S.fastVote) onTick(res);
  }
  if (S.fastVote) onTick(res);
  if (!S.fastVote) await sleep(200);
  if (S.runId !== rid || S.voteSeq !== vid) return null;
  log(logEl, '→ stopKpVote  作答结束', 's'); return res;
}

function genVoteSync({ seatEl, logEl, probs: P, keys, tag, seed }) {
  const r = rng(seed);
  seats(seatEl); $(logEl).innerHTML = ''; const res = [];
  log(logEl, `→ startKpExam  count:${P.length}  dataTag=${tag}`, 's'); log(logEl, '← sEvtStateCode  code=0  指令收取成功', 's');
  for (let i = 0; i < N; i++) {
    const a = P.map(p => pick(p, r)), t = Math.round(18000 + r() * 45000);
    res.push({ i, a, t });
    paintSeat($(seatEl + i), i, a, t, keys);
    if (i >= N - 5) log(logEl, `← fEvtKpExam  keySn:${2024021001 + i}  "${a.map((x, k) => `${k + 1}:${LT[x]}`).join(';')}"  ${t}ms`);
  }
  log(logEl, '→ stopKpVote  作答结束', 's');
  return res;
}

/* ===== 3 首测 ===== */
function resetA() {
  S.A = []; seats('#a-seats'); $('#a-in').textContent = '0'; $('#a-avg').textContent = '--'; $('#a-acc').textContent = '--';
  $('#a-log').innerHTML = '<div class="s">// 等待开始…</div>'; $('#alert').classList.remove('on'); $('#coach').classList.remove('on');
  $('#baseTag').textContent = `基站：${S.L.grade}(1)班`; distA();
}
function distA() {
  const n = S.A.length || 1;
  $('#a-dist').innerHTML = S.qs.map((q, i) => { const c = countsOf(S.A, i); return `<div class="dist"><div class="t"><b>第${i + 1}题</b><span class="tag ${kpTag(q.kp)}">${esc(S.kps[q.kp]?.name)}</span></div>
    <div class="bars">${c.map((x, j) => `<div class="bar ${q.ans === j ? 'ok' : ''}"><span>${LT[j]}</span><div class="tr"><i style="width:${x / n * 100}%"></i></div><span class="pc">${S.A.length ? Math.round(x / n * 100) + '%' : '--'}</span></div>`).join('')}</div></div>`; }).join('');
}
function accA() { $('#a-acc').textContent = S.qs.length ? Math.round(S.qs.reduce((s, _, i) => s + rate1(i), 0) / S.qs.length) + '%' : '--'; }
async function startVoteA(instant) {
  if (S.busy || !S.qs.length) return;
  const rid = S.runId, b = $('#a-start');
  invalidateFrom(4); S.busy = true; resetA(); b.disabled = true; b.textContent = '作答中…';
  const res = await runVote({ seatEl: '#a-seats', logEl: '#a-log', probs: S.qs.map(q => q.p), keys: S.qs.map(q => q.ans), tag: tagOf('R1'), instant,
    onTick: r => { S.A = r; $('#a-in').textContent = r.length; $('#a-avg').textContent = Math.round(r.reduce((s, x) => s + x.t, 0) / r.length / 1000); accA(); distA(); } });
  if (S.runId !== rid || !res) return;
  S.A = res; S.busy = false; b.disabled = false; b.textContent = '↺ 重新作答';
  if (!checkAnomaly()) showCoach();
}
$('#a-start').addEventListener('click', () => startVoteA(false));
$('#a-fast').addEventListener('click', () => { if (S.busy) S.fastVote = true; else startVoteA(true); });
function onAnswerChanged() {
  invalidateFrom(4); paintSeats('#a-seats', S.A, S.qs.map(q => q.ans)); distA(); accA();
  $('#alert').classList.remove('on'); $('#coach').classList.remove('on');
  if (!checkAnomaly()) showCoach();
}
function checkAnomaly() {
  const share = AI.cfg.anomalyShare / 100;
  for (let i = 0; i < S.qs.length; i++) {
    const q = S.qs[i], c = countsOf(S.A, i), top = c.indexOf(Math.max(...c));
    if (top !== q.ans && c[top] / S.A.length > share && rate1(i) < 40) {
      $('#alert').innerHTML = `<b>⚠ 第 ${i + 1} 题的标准答案可能有误</b>
        <p>标准答案设为 ${LT[q.ans]}，但 ${Math.round(c[top] / S.A.length * 100)}% 的学生选了 ${LT[top]}，正确率只有 ${rate1(i)}%。这种分布更像是答案设错了，而不是学生不会。</p>
        <button class="btn sm" data-fix="${i}" data-to="${top}">改为 ${LT[top]} 并重新计算</button> <button class="btn ghost sm" id="keepAns">答案没错，保留</button>`;
      $('#alert').classList.add('on'); return true;
    }
  }
  return false;
}
$('#alert').addEventListener('click', e => {
  const b = e.target.closest('[data-fix]');
  if (b) { S.qs[+b.dataset.fix].ans = +b.dataset.to; invalidateFrom(4); paintSeats('#a-seats', S.A, S.qs.map(q => q.ans)); distA(); accA(); renderQ(); $('#alert').classList.remove('on'); toast('已更正标准答案，所有统计自动重算'); if (!checkAnomaly()) showCoach(); }
  if (e.target.id === 'keepAns') { $('#alert').classList.remove('on'); showCoach(); }
});

function computeReQs() {
  const rule = AI.cfg.retestRule;
  S.reQs = S.qs.map((q, i) => i).filter(i => rule === '所有题都复测' || rate1(i) < target(S.qs[i]) - (rule.includes('10') ? 10 : 0));
}
function offlineTip(q, i) {
  const r = rate1(i), w = wrongTop(S.A, i, q.ans), ok = r >= target(q);
  return { ok, why: ok ? '已达成，不用复测，可以直接往下讲。' : (q.why || `错误集中在 ${LT[w.k]}（${q.opts[w.k]}），占 ${w.p}%。`),
    action: ok ? '' : (q.act || '请一位选错的同学说说思路，再针对这一步讲解。'),
    say: ok ? '' : `“选 ${LT[w.k]} 的同学，能说说你是怎么想的吗？”`, minutes: ok ? 0 : Math.min(AI.cfg.adviceMinutes, 2) };
}
function renderCoachUI() {
  computeReQs();
  const live = !!S.modes.coach;
  const tips = live && S.tips ? S.tips.map((t, i) => ({ ...t, ok: rate1(i) >= target(S.qs[i]) })) : S.qs.map(offlineTip);
  S.tips = tips;
  $('#coachHint').textContent = `分析深度：${AI.cfg.depth} · 建议风格：${AI.cfg.adviceStyle} · 每条不超过 ${AI.cfg.adviceMinutes} 分钟。老师自己决定用不用`;
  modeTag('#coachMode', live);
  $('#tips').innerHTML = (live && S.coachSummary ? `<div class="ai-box" style="margin-bottom:10px"><b>总结：</b>${esc(S.coachSummary)}</div>` : '') +
    tips.map((t, i) => `<div class="tip ${t.ok ? 'ok' : ''}"><div class="ic">${t.ok ? '✓' : '!'}</div><div>
      <b>第${i + 1}题 · ${esc(S.kps[S.qs[i].kp]?.name)} · 正确率 ${rate1(i)}%（预期 ≥ ${target(S.qs[i])}%）</b>
      <p>${esc(t.why)}${t.action ? `<br><b style="color:var(--ink)">建议：</b>${esc(t.action)}${t.minutes ? `（约 ${t.minutes} 分钟）` : ''}` : ''}</p>
      ${t.say && AI.cfg.adviceStyle !== '只给步骤' ? `<div class="say">可以这样说：${esc(t.say)}</div>` : ''}</div></div>`).join('');
  $('#toRe').textContent = S.reQs.length ? `讲解完毕，推送 ${S.reQs.length} 道变式题复测 →` : '全部达成，直接下课 →';
}
async function showCoach() {
  const rid = S.runId;
  computeReQs();
  $('#coach').classList.add('on'); $('#coach').scrollIntoView({ behavior: 'smooth', block: 'start' });
  $('#coachHint').textContent = `分析深度：${AI.cfg.depth} · 建议风格：${AI.cfg.adviceStyle} · 每条不超过 ${AI.cfg.adviceMinutes} 分钟。老师自己决定用不用`;
  let tips = S.qs.map(offlineTip), live = false;
  if (AI.online) {
    $('#tips').innerHTML = '<div class="waiting"><div class="spin"></div>DeepSeek 正在分析全班作答…</div>';
    try {
      const report = S.qs.map((q, i) => { const c = countsOf(S.A, i); return { q: i + 1, stem: q.stem, options: Object.fromEntries(q.opts.map((o, j) => [LT[j], o])),
        answer: LT[q.ans], kp: S.kps[q.kp]?.name, target: target(q), rate: rate1(i), distribution: Object.fromEntries(c.map((x, j) => [LT[j], Math.round(x / S.A.length * 100) + '%'])) }; });
      const r = await AI.coach(ctx(), report);
      if (S.runId !== rid) return;
      (r.items || []).forEach(it => { const i = (+it.q || 0) - 1; if (!tips[i]) return;
        tips[i] = { ok: rate1(i) >= target(S.qs[i]), why: it.why || tips[i].why, action: it.action || '', say: it.say || '', minutes: it.minutes }; });
      S.coachSummary = r.summary || ''; live = true;
    } catch (e) { if (S.runId !== rid) return; toast('调用失败，已改用离线建议：' + e.message); }
  }
  S.modes.coach = live; S.tips = tips;
  renderCoachUI();
}
$('#toRe').addEventListener('click', () => {
  if (!S.reQs.length) { S.B = []; S.skippedRe = true; S.maxStep = Math.max(S.maxStep, 4); unlock(5); renderS5(); return; }
  S.skippedRe = false; unlock(4); resetB();
});
$('#skipRe').addEventListener('click', () => { S.B = []; S.reQs = []; S.skippedRe = true; S.maxStep = Math.max(S.maxStep, 4); unlock(5); renderS5(); });

/* ===== 4 复测 ===== */
const vOf = qi => S.qs[qi].vs[0] || { stem: S.qs[qi].stem, opts: S.qs[qi].opts, key: S.qs[qi].ans, p: probs(4, S.qs[qi].ans, .8, (S.qs[qi].ans + 1) % 4, .1) };
function resetB() {
  S.B = []; seats('#b-seats'); $('#b-in').textContent = '0'; $('#b-gain').textContent = '--'; $('#b-acc').textContent = '--'; $('#b-log').innerHTML = '<div class="s">// 等待开始…</div>';
  $('#reAi').style.display = 'none';
  const bBtn = $('#b-start');
  if (!S.reQs.length) {
    $('#varCards').innerHTML = '<div class="note" style="margin-top:0">本节课首测已全部达成或已选择跳过复测，无需推送变式题。可直接进入下一步查看自动对照。</div>';
    $('#baList').innerHTML = '<div class="muted">本节未安排复测</div>';
    bBtn.disabled = true; bBtn.textContent = '无需复测'; $('#b-fast').disabled = true; $('#to5').disabled = false;
    return;
  }
  bBtn.disabled = false; bBtn.textContent = '▶ 开始复测'; $('#b-fast').disabled = false; $('#to5').disabled = true;
  $('#varCards').innerHTML = S.reQs.map((qi, k) => { const v = vOf(qi); return `<div class="qc"><div class="top"><b>复测第 ${k + 1} 题</b><span class="tag ${kpTag(S.qs[qi].kp)}">${esc(S.kps[S.qs[qi].kp]?.name)}</span><span class="conf">对应首测第 ${qi + 1} 题</span></div>
    <div class="stem">${esc(v.stem)}</div><div class="opts">${v.opts.map((o, j) => `<span class="opt static ${v.key === j ? 'sel' : ''}">${LT[j]}. ${esc(o)}</span>`).join('')}</div></div>`; }).join('');
  renderBA();
}
function renderBA() {
  $('#baList').innerHTML = S.reQs.map((qi, k) => { const a = rate1(qi), b = S.B.length ? rateOf(S.B, k, vOf(qi).key) : null, d = b === null ? 0 : b - a;
    return `<div class="ba"><div><div class="lab">首测 · 第${qi + 1}题</div><div class="big">${a}%</div></div><div class="arr">→</div>
      <div class="after"><div class="lab">复测 · ${esc(S.kps[S.qs[qi].kp]?.name)}</div><div class="big">${b === null ? '--' : b + '%'}${b !== null ? `<span class="delta ${d < 0 ? 'bad' : ''}">${fmtDelta(d)}</span>` : ''}</div></div></div>`; }).join('');
}
function renderReAi() {
  const still = S.reQs.filter((qi, k) => rateOf(S.B, k, vOf(qi).key) < target(S.qs[qi]));
  const wrong = new Set(); S.reQs.forEach((qi, k) => S.B.forEach(r => { if (r.a[k] !== vOf(qi).key) wrong.add(r.i + 1); }));
  const sortedWrong = [...wrong].sort((a, b) => a - b);
  S.reWrongIds = sortedWrong;
  const ids = sortedWrong.slice(0, 6).map(x => String(x).padStart(2, '0')).join('、');
  const txt = still.length ? `<b>还有 ${still.length} 个知识点未达标。</b>建议课后作业加 2 道同类变式题，下节课开头自动推送 1 道复测。`
    : wrong.size ? `<b>复测全部达标，讲解有效。</b>仍有 ${wrong.size} 位同学答错（学号 ${ids}${wrong.size > 6 ? ' 等' : ''}），已加入课后个别辅导名单，只有本班老师可见。`
    : `<b>复测全部达标，全班 100% 答对！</b>本节讲解非常到位，两轮数据已归档。`;
  $('#reAi').innerHTML = `${txt}<div class="row" style="margin-top:10px"><button class="btn sm" id="openHwBtn">📄 一键生成课后 A/B 分层巩固作业单</button></div>`;
  $('#reAi').style.display = 'block';
}
function updateBStats(res) {
  $('#b-in').textContent = res.length;
  const bAcc = Math.round(S.reQs.reduce((s, qi, k) => s + rateOf(res, k, vOf(qi).key), 0) / S.reQs.length);
  const aAcc = Math.round(S.reQs.reduce((s, qi) => s + rate1(qi), 0) / S.reQs.length);
  $('#b-acc').textContent = bAcc + '%';
  $('#b-gain').textContent = fmtDelta(bAcc - aAcc);
}
async function startVoteB(instant) {
  if (S.busy || !S.reQs.length) return;
  const rid = S.runId, b = $('#b-start');
  invalidateFrom(6); S.busy = true; b.disabled = true; b.textContent = '复测中…';
  const res = await runVote({ seatEl: '#b-seats', logEl: '#b-log', probs: S.reQs.map(qi => vOf(qi).p), keys: S.reQs.map(qi => vOf(qi).key), tag: tagOf('R2'), instant,
    onTick: r => { S.B = r; updateBStats(r); renderBA(); } });
  if (S.runId !== rid || !res) return;
  S.B = res; S.busy = false; b.disabled = false; b.textContent = '↺ 重新复测'; $('#to5').disabled = false;
  renderReAi(); toast('复测完成，两轮数据已带课次标签存入平台');
}
$('#b-start').addEventListener('click', () => startVoteB(false));
$('#b-fast').addEventListener('click', () => { if (S.busy) S.fastVote = true; else startVoteB(true); });
$('#to5').addEventListener('click', () => { unlock(5); renderS5(); });

/* ===== 5 对照 ===== */
function reRate(qi) { const k = S.reQs.indexOf(qi); return (k < 0 || !S.B.length) ? null : rateOf(S.B, k, vOf(qi).key); }
function weakest() { let w = 0; S.qs.forEach((_, i) => { if (rate1(i) - target(S.qs[i]) < rate1(w) - target(S.qs[w])) w = i; }); return w; }
function renderS5() {
  $('#back5').dataset.go = (S.skippedRe || !S.reQs.length) ? '3' : '4';
  $('#cmpTable').innerHTML = `<thead><tr><th>检测点</th><th>知识点</th><th>首测</th><th>变式复测</th><th>最多的错误</th><th>结论</th></tr></thead><tbody>${
    S.qs.map((q, i) => { const t = target(q), r = rate1(i), rr = reRate(i), w = wrongTop(S.A, i, q.ans);
      const st = r >= t ? '<span class="tag">首测达成</span>' : rr !== null && rr >= t ? '<span class="tag g">复测后达成</span>' : '<span class="tag c">未达成</span>';
      return `<tr><td>第${i + 1}题<div class="muted">预期 ≥ ${t}%</div></td><td>${esc(S.kps[q.kp]?.name)}</td>
        <td><span class="pct">${r}%</span><span class="meter ${r >= t ? '' : 'bad'}"><i style="width:${r}%"></i></span></td>
        <td>${rr === null ? '<span class="muted">未复测</span>' : `<span class="pct">${rr}%</span><span class="delta ${rr < r ? 'bad' : ''}">${fmtDelta(rr - r)}</span>`}</td>
        <td>选 ${LT[w.k]}（${esc(q.opts[w.k])}）${w.p}%</td><td>${st}</td></tr>`; }).join('')}</tbody>`;
  const used = S.reQs.map(i => S.tips?.[i]?.action).filter(Boolean);
  $('#planAppend').innerHTML = `<b>课堂实况（自动生成）</b><br>${esc(S.L.grade)}(1)班 · ${N} 人 · 课堂检测 ${S.qs.length} 题<br>
    首测：${S.qs.map((_, i) => `第${i + 1}题 ${rate1(i)}%`).join(' ｜ ')}<br>
    复测：${S.reQs.length && S.B.length ? S.reQs.map(i => `第${i + 1}题 ${reRate(i)}%`).join(' ｜ ') : '本节未复测'}<br>
    课中采用的建议：${used.length ? used.map(esc).join('；') : '无'}` + (S.mergedV2 ? `<br><span class="tag" style="margin-top:6px;display:inline-block">✓ 已合并为校本教案 v2：${esc(S.mergedV2)}</span>` : '');
  const wq = weakest(), f = rate1(wq), s = reRate(wq) ?? f;
  const kpName = esc(S.kps[S.qs[wq].kp]?.name);
  const par = [
    { name: `${S.L.grade}(1)班 · ${LOC.teacher()}`, short: '(1)班', teacher: LOC.teacher(), f, s, d: s - f,
      diff: '依据 AI 实时错因提示，先请错选同学口述思路，再板书纠偏并推送变式复测，针对性强。',
      tip: '保留课中 2 分钟微干预，下次可将易错前置步骤提前至新课例题环节。' },
    { name: `${S.L.grade}(2)班 · 刘老师`, short: '(2)班', teacher: '刘老师', f: 68, s: 86, d: 18,
      diff: `在讲解「${S.kps[S.qs[wq].kp]?.name}」前先用 2 分钟反例辨析典型误区，再让学生同桌互说步骤，最后再测。`,
      tip: '“反例前置 + 同桌互说”对中后段学生提升最显著，适合纳入校本公共教案 v2。' },
    { name: `${S.L.grade}(3)班 · 赵老师`, short: '(3)班', teacher: '赵老师', f: 64, s: 69, d: 5,
      diff: '首测后直接由教师快速公布并讲解正确答案，学生缺少辨析错因和动手板演时间，导致换题后仍易混淆。',
      tip: '建议校教研组安排听评磨课，引入(2)班反例辨析环节。' }
  ];
  S.parData = par;
  const ranked = [...par].sort((a, b) => b.d - a.d), best = ranked[0], worst = ranked[ranked.length - 1];
  const bestIdx = par.indexOf(best);
  if (S.parSel == null || !par[S.parSel]) S.parSel = bestIdx;
  const footNote = best.d === worst.d
    ? `以“${kpName}”为例。三个班的复测提升幅度相近（${fmtDelta(best.d)}），可在教研组共同复盘典型错因。`
    : `以“${kpName}”为例。${best.short}讲解后提升最多（${fmtDelta(best.d)}），可请${best.teacher}在教研组分享；${worst.short}提升相对较少（${fmtDelta(worst.d)}），下次集体备课重点打磨这一环节。`;
  $('#parTable').innerHTML = `<thead><tr><th>班级</th><th>首测</th><th>复测</th><th>提升</th></tr></thead><tbody>${
    par.map((p, idx) => `<tr class="${S.parSel === idx ? 'sel' : ''}" data-par="${idx}"><td>${esc(p.name)}</td><td>${p.f}%</td><td>${p.s}%</td><td><span class="delta ${p.d < AI.cfg.gainCut ? 'bad' : ''}">${fmtDelta(p.d)}</span></td></tr>`).join('')}</tbody>
    <tfoot><tr><td colspan="4" class="muted" style="border:none;padding-top:10px">${footNote}</td></tr></tfoot>`;
  renderParDiff();
}
function renderParDiff() {
  const box = $('#parDiff'), badge = $('#v2Badge');
  if (!box || !S.parData) return;
  const p = S.parData[S.parSel] || S.parData[0];
  if (badge) { badge.style.display = S.mergedV2 ? '' : 'none'; badge.textContent = '校本 v2 已定稿'; }
  box.innerHTML = `<div class="pd-hd"><b>🔍 教学环节差异：${esc(p.name)}（复测 ${fmtDelta(p.d)}）</b>
    <button class="btn ${S.mergedV2 === p.teacher + '版做法' ? 'ghost' : 'sec'} sm" id="mergeV2Btn" data-who="${esc(p.teacher)}">${S.mergedV2 === p.teacher + '版做法' ? '✓ 已合并进校本教案 v2' : '✨ 采纳该做法，合并为校本 v2'}</button></div>
    <div><b>课堂做法：</b>${esc(p.diff)}</div>
    <div class="muted" style="margin-top:4px"><b>教研组建议：</b>${esc(p.tip)}</div>`;
}
$('#parTable').addEventListener('click', e => {
  const tr = e.target.closest('[data-par]'); if (!tr) return;
  S.parSel = +tr.dataset.par;
  $$('#parTable tbody tr').forEach(r => r.classList.toggle('sel', +r.dataset.par === S.parSel));
  renderParDiff();
});
$('#parDiff').addEventListener('click', e => {
  const b = e.target.closest('#mergeV2Btn'); if (!b) return;
  S.mergedV2 = `${b.dataset.who}版做法`;
  renderS5();
  toast(`已将「${b.dataset.who}」的有效教学步骤合并为校本集体备课教案 v2`);
});
$('#saveReflect').addEventListener('click', () => toast($('#reflect').value.trim() ? '反思已保存到教案，教研组可见' : '没写也没关系，课堂数据已经存进教案了'));
$('#to6').addEventListener('click', () => { S.bdSel = null; S.bdMode = 'first'; unlock(6); renderBoard(); });

/* ===== 6 区域看板 ===== */
const SCHOOL_TIERS = ['示范校', '均衡校', '均衡校', '均衡校', '薄弱校', '薄弱校', '薄弱校', '示范校'];
const TIER_CLS = { '薄弱校': 'w', '均衡校': 'm', '示范校': 's' };
function boardData() {
  const sx = SUFFIX[stage], wq = weakest(), wkp = S.qs[wq].kp, r = rng(S.L.title + 'board');
  const kpQs = S.kps.map((_, k) => S.qs.map((q, idx) => q.kp === k ? idx : -1).filter(idx => idx >= 0));
  const names = LOC.boardNames();
  const rows = names.map((n, i) => ({
    school: n + sx, cls: `${S.L.grade}(${i % 3 + 1})班`, mine: i === 0, tier: SCHOOL_TIERS[i] || '均衡校',
    cells: S.kps.map((kp, k) => {
      if (i === 0 && kpQs[k].length) {
        const f = Math.round(kpQs[k].reduce((sum, idx) => sum + rate1(idx), 0) / kpQs[k].length);
        const s = Math.round(kpQs[k].reduce((sum, idx) => sum + (reRate(idx) ?? rate1(idx)), 0) / kpQs[k].length);
        return { f, s, pre: k === wkp ? DIAG[0][0] : null };
      }
      if (k === wkp) return { f: DIAG[i][1], s: DIAG[i][2], pre: DIAG[i][0] };
      const f = Math.max(40, Math.min(99, Math.round(kp.target - 4 + r() * 16 - (i === 5 || i === 6 ? 10 : 0))));
      return { f, s: Math.min(99, f + Math.round(r() * 8)), pre: null };
    })
  }));
  return { rows, wkp };
}
function heatColor(v, t, gain) {
  const gc = AI.cfg.gainCut;
  const lv = gain ? (v >= gc ? 0 : v >= Math.max(1, Math.round(gc / 2)) ? 1 : v >= 0 ? 2 : 3) : (v >= t ? 0 : v >= t - 8 ? 1 : v >= t - 20 ? 2 : 3);
  return ['background:#E7EFE0;color:#43552D', 'background:#F5ECD9;color:#876120', 'background:#F8E2D9;color:#A94D30', 'background:#EEBEB0;color:#7E3119'][lv];
}
function renderBoard() {
  const { rows, wkp } = S.bd = boardData();
  const nSch = LOC.schools(), nCls = LOC.classes(), tier = S.bdTier || 'all';
  const visIdx = rows.map((r, i) => ({ r, i })).filter(x => tier === 'all' || x.r.tier === tier);
  if (!S.bdSel || !visIdx.some(x => x.i === S.bdSel[0])) {
    let m = visIdx[0]?.i ?? 0;
    visIdx.forEach(x => { if (x.r.cells[wkp].f < rows[m].cells[wkp].f) m = x.i; });
    S.bdSel = [m, wkp];
  }
  const avg = k => Math.round(rows.reduce((s, r) => s + r.cells[k].f, 0) / rows.length);
  const cells = rows.flatMap(r => r.cells.map((c, k) => ({ c, t: S.kps[k].target })));
  const pass = Math.round(cells.filter(x => x.c.f >= x.t).length / cells.length * 100);
  const watch = rows.filter(r => r.cells.some((c, k) => c.f < S.kps[k].target - 10)).length;
  $('#bdKpi').innerHTML = [['', String(nSch), '覆盖学校'], ['', String(nCls), '本周上过本课的班级'], ['c3', pass + '%', '知识点达标格占比'], ['c2', Math.round(watch * nCls / rows.length), '需关注的班级（推算）']]
    .map(([c, v, l]) => `<div class="${c}"><b>${v}</b><span>${l}</span></div>`).join('');
  $('#bdHint').textContent = `${LOC.region()} · ${S.L.grade}${subj}《${S.L.title}》· 列出 8 个示例班（全区 ${nCls} 个班）· 达标线来自教案检测点 · 数据由课堂答题器自动汇总，学校没有上报任何表格`;
  const cntT = t => rows.filter(r => r.tier === t).length;
  const bestWeak = rows.filter(r => r.tier === '薄弱校').sort((a, b) => (b.cells[wkp].s - b.cells[wkp].f) - (a.cells[wkp].s - a.cells[wkp].f))[0];
  $('#tierBar').innerHTML = [['all', `全部学校 (${rows.length})`], ['薄弱校', `薄弱校 (${cntT('薄弱校')})`], ['均衡校', `均衡校 (${cntT('均衡校')})`], ['示范校', `示范校 (${cntT('示范校')})`]]
    .map(([k, l]) => `<button class="tier-btn ${tier === k ? 'on' : ''}" data-tier="${k}">${l}</button>`).join('') +
    (bestWeak ? `<span class="tier-tip">🌱 薄弱校增值亮点：${esc(bestWeak.school)} 复测 ${fmtDelta(bestWeak.cells[wkp].s - bestWeak.cells[wkp].f)}</span>` : '');
  $$('#bdMode button').forEach(b => b.classList.toggle('on', b.dataset.m === S.bdMode));
  const gain = S.bdMode === 'gain', gc = AI.cfg.gainCut, mid = Math.max(1, Math.round(gc / 2));
  $('#bdLegend').innerHTML = gain
    ? `<span><i style="background:#E7EFE0"></i>显著提升（≥+${gc}）</span><span><i style="background:#F5ECD9"></i>有所提升（+${mid}~+${Math.max(mid, gc - 1)}）</span><span><i style="background:#F8E2D9"></i>提升较小（+0~+${Math.max(0, mid - 1)}）</span><span><i style="background:#EEBEB0"></i>未提升（&lt;0）</span><span class="muted">点格子看详情</span>`
    : `<span><i style="background:#E7EFE0"></i>达标（≥预期）</span><span><i style="background:#F5ECD9"></i>接近达标（差 ≤8）</span><span><i style="background:#F8E2D9"></i>低于预期</span><span><i style="background:#EEBEB0"></i>明显偏低</span><span class="muted">点格子看详情</span>`;
  $('#heat').innerHTML = `<thead><tr><th>学校 · 班级</th>${S.kps.map((k, i) => `<th class="hc ${i === wkp ? 'weak' : ''}">${esc(k.name)}<small>全区均值 ${avg(i)}% · 预期 ${k.target}%</small>${i === wkp ? '<em>共性薄弱</em>' : ''}</th>`).join('')}</tr></thead><tbody>${
    visIdx.map(({ r, i: ri }) => `<tr><td>${esc(r.school)}<span class="tier-tag ${TIER_CLS[r.tier]}">${r.tier}</span><div class="muted">${esc(r.cls)}${r.mine ? ' · 本节演示课' : ''}</div></td>${r.cells.map((c, k) => {
      const v = gain ? c.s - c.f : c.f, sel = S.bdSel && S.bdSel[0] === ri && S.bdSel[1] === k;
      return `<td class="h"><button class="hcell ${sel ? 'sel' : ''}" data-r="${ri}" data-k="${k}" style="${heatColor(v, S.kps[k].target, gain)}">${gain ? fmtDelta(v) : v + '%'}</button></td>`; }).join('')}</tr>`).join('')}</tbody>`;
  renderCell(...S.bdSel);
  const iss = rows.flatMap((r, ri) => r.cells.map((c, k) => ({ r, ri, c, k, t: S.kps[k].target }))).filter(x => x.c.f < x.t).sort((a, b) => a.c.f - b.c.f).slice(0, 6);
  $('#issues').innerHTML = iss.map(x => `<button class="iss" data-r="${x.ri}" data-k="${x.k}"><span class="dotc" style="${heatColor(x.c.f, x.t)}"></span>
    <div><b>${esc(x.r.school)} · ${esc(x.r.cls)}</b><div class="muted">${esc(S.kps[x.k].name)} · 首测 ${x.c.f}% / 复测 ${x.c.s}%</div></div>
    <span class="tag ${x.c.s - x.c.f >= AI.cfg.gainCut ? '' : 'c'}">${x.c.s - x.c.f >= AI.cfg.gainCut ? '复测已回升' : '待诊断'}</span></button>`).join('') || '<div class="muted">全部达标</div>';
  const n = rows.filter(r => r.cells[wkp].f < S.kps[wkp].target).length;
  $('#ctaKp').textContent = `「${S.kps[wkp].name}」`;
  $('#ctaTxt').textContent = `全区均值 ${avg(wkp)}%，低于预期 ${S.kps[wkp].target}%，8 个示例班中有 ${n} 个未达标。但各班低的原因可能不一样：有的是前置基础不牢，有的是讲课方法问题，有的已经当堂纠正。下发统一诊断题，才能分清该去哪个班。`;
  if (typeof renderTermDashboard === 'function') renderTermDashboard();
}
function selectBoardCell(ri, k) {
  S.bdSel = [ri, k];
  $$('#heat .hcell').forEach(el => el.classList.toggle('sel', +el.dataset.r === ri && +el.dataset.k === k));
  renderCell(ri, k);
}
function renderCell(ri, k) {
  const r = S.bd.rows[ri], c = r.cells[k], t = S.kps[k].target, d = c.s - c.f, qi = S.qs.findIndex(q => q.kp === k);
  const [g, cls] = c.f >= t ? ['掌握良好', ''] : d >= AI.cfg.gainCut ? ['老师可能已当堂纠正', ''] : c.pre != null && c.pre < AI.cfg.preCut ? ['可能是学生基础问题', 'g'] : ['原因待诊断', 'c'];
  const note = c.f >= t ? '首测已达到教案预期，可作为经验来源。'
    : c.pre == null ? '只有首测和复测数据，没有前置基础数据，分不清是“基础不牢”还是“方法没讲透”。'
    : '已有前置基础数据，但看板上的数据来自各班自选的题目，难度不统一，结论只能作参考。';
  const tip = r.mine && qi >= 0 && S.tips?.[qi] && !S.tips[qi].ok ? `<div class="ai-box" style="margin-top:10px"><b>课堂 AI 记录：</b>${esc(S.tips[qi].why)}</div>` : '';
  $('#cellDetail').innerHTML = `<div class="cd-hd"><b>${esc(r.school)} · ${esc(r.cls)}</b><span class="tier-tag ${TIER_CLS[r.tier]}">${r.tier}</span><span class="tag k">${esc(S.kps[k].name)}</span></div>
    <div class="mini"><div><span>首测</span><b>${c.f}%</b><em>预期 ${t}%</em></div><div><span>复测</span><b>${c.s}%</b><em class="${d < 0 ? 'bad' : ''}">${fmtDelta(d)}</em></div><div><span>前置基础</span><b>${c.pre == null ? '—' : c.pre + '%'}</b><em>${c.pre == null ? '未测' : '口算 / 前置题'}</em></div></div>
    <div class="cd-g">初判：<span class="tag ${cls}">${g}</span></div><div class="muted">${note}</div>${tip}`;
}
$('#heat').addEventListener('click', e => { const b = e.target.closest('[data-r]'); if (!b) return; selectBoardCell(+b.dataset.r, +b.dataset.k); });
$('#issues').addEventListener('click', e => { const b = e.target.closest('[data-r]'); if (!b) return; S.bdTier = 'all'; S.bdSel = [+b.dataset.r, +b.dataset.k]; renderBoard(); });
$('#tierBar').addEventListener('click', e => { const b = e.target.closest('[data-tier]'); if (!b) return; S.bdTier = b.dataset.tier; renderBoard(); });
$('#bdMode').addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (!b) return; S.bdMode = b.dataset.m; renderBoard(); });
$('#toDiag').addEventListener('click', () => { unlock(7); renderS7(); });

/* ===== 7 统一诊断 ===== */
function renderS7() {
  const wq = weakest(), q = S.qs[wq], kp = S.kps[q.kp]?.name, other = S.qs.find((x, i) => i !== wq && x.vs[0]);
  S.diagKp = kp; S.diagQ = wq;
  $('#diagHint').textContent = `全区多个班“${kp}”偏低。教研室想弄清楚：是学生基础问题，还是讲课方法问题`;
  $('#pickq').innerHTML = [['前置基础题', `检查学习“${kp}”所需的前置基础（用来区分“基础不牢”和“方法没讲透”）`],
    ['核心题', vOf(wq).stem], ['迁移题', (q.vs[1] || other?.vs[0] || q).stem]]
    .map(([t, s]) => `<div class="pq"><span class="tag ${t === '核心题' ? 'c' : 'k'}">${t}</span><div>${esc(s)}</div></div>`).join('');
  $('#diagScope').textContent = `${LOC.region()} · ${S.L.grade}${subj} · ${LOC.schools()} 所学校 · ${LOC.classes()} 个班 · 嵌入常规课堂约 3 分钟`;
  $('#diagLeak').textContent = AI.cfg.antiLeak ? '开启：每所学校自动换成难度相当的变式题' : '关闭：全区使用同一套题';
}
function diagOf(pre, f, s, t) {
  const c = AI.cfg;
  if (f >= t) return ['<span class="tag">掌握良好</span>', '可作为经验来源', 'good'];
  if (pre < c.preCut) return ['<span class="tag g">学生基础问题</span>', '先补前置基础，不是讲课问题', 'g'];
  if (s - f >= c.gainCut) return ['<span class="tag">老师已当堂纠正</span>', '无需干预', 'ok'];
  return ['<span class="tag c">疑似讲课方法问题</span>', '建议下校听课', 'c'];
}
function buildDiagRows() {
  const wq = S.diagQ ?? weakest(), sx = SUFFIX[stage], names = LOC.boardNames();
  const tch = [LOC.teacher(), '王老师', '陈老师', '吴老师', '孙老师', '郑老师', '周老师', '冯老师'];
  return DIAG.map((d, i) => {
    const f = i ? d[1] : rate1(wq), s = i ? d[2] : (reRate(wq) ?? f);
    return { school: names[i] + sx, cls: `${S.L.grade}(${i % 3 + 1})班`, teacher: tch[i], pre: d[0], first: f, retest: s };
  });
}
function renderDiagTable() {
  const rows = S.diagRows || [], f = S.diagFilter || 'all';
  const labels = { g: '学生基础问题', c: '疑似讲课方法问题', ok: '老师已当堂纠正', good: '掌握良好' };
  const shown = f === 'all' ? rows : rows.filter(r => r.d[2] === f);
  $('#diagFilterNote').textContent = f === 'all' ? `（示例数据，列出 ${rows.length} 个班）` : `（已筛选「${labels[f]}」：${shown.length} / ${rows.length} 个班）`;
  $('#diagClearFilter').style.display = f === 'all' ? 'none' : '';
  $$('#sum button').forEach(b => b.classList.toggle('sel', b.dataset.f === f));
  $('#diagTable').innerHTML = `<thead><tr><th>学校 · 班级</th><th>前置基础</th><th>首测</th><th>当堂复测</th><th>诊断</th><th>建议</th></tr></thead><tbody>${
    shown.length ? shown.map(r => `<tr><td>${esc(r.school)} · ${esc(r.cls)}<div class="muted">${esc(r.teacher)}</div></td><td>${r.pre}%</td><td>${r.first}%</td><td>${r.retest}%${r.retest !== r.first ? ` <span class="delta ${r.retest < r.first ? 'bad' : ''}">${fmtDelta(r.retest - r.first)}</span>` : ''}</td><td>${r.d[0]}</td><td class="muted">${r.d[1]}</td></tr>`).join('')
      : `<tr><td colspan="6" class="muted" style="text-align:center;padding:22px">当前分类下暂无示例班级</td></tr>`}</tbody>`;
}
function renderDiagResults(updateOfflineAi) {
  const wq = S.diagQ ?? weakest(), t = target(S.qs[wq]), nCls = LOC.classes();
  const rows = S.diagRows || buildDiagRows();
  S.diagRows = rows;
  const tally = { g: 0, c: 0, ok: 0, good: 0 };
  rows.forEach(r => { r.d = diagOf(r.pre, r.first, r.retest, t); tally[r.d[2]]++; });
  const [g, c, ok, good] = scaleCounts([tally.g, tally.c, tally.ok, tally.good], nCls);
  $('#sum').innerHTML = `<button class="c1" data-f="g"><b>${g}</b><span>学生基础问题</span></button><button class="c2" data-f="c"><b>${c}</b><span>疑似讲课方法问题</span></button><button class="c3" data-f="ok"><b>${ok}</b><span>老师已当堂纠正</span></button><button data-f="good"><b>${good}</b><span>掌握良好</span></button>`;
  $('#rule').innerHTML = `<b style="color:var(--ink)">判断规则（可在“识别与诊断”里调整）：</b><br>① 前置基础题低于 ${AI.cfg.preCut}% → 学生基础问题<br>② 首测未达 ${t}%，但复测提升 ≥ ${AI.cfg.gainCut} 个百分点 → 老师已当堂纠正<br>③ 其余未达标 → 疑似讲课方法问题，建议下校听课<br>四类汇总按 8 个示例班的比例推算到 ${nCls} 个班。诊断只是线索，结论要下校听课后确认。`;
  renderDiagTable();
  const method = rows.filter(r => r.d[2] === 'c').map(r => esc(r.school + r.cls));
  const offline = `<b>诊断解读：</b>“${esc(S.diagKp)}”偏低的班级中，有的是前置基础不牢，有的经当堂复测已明显改善，真正需要干预的是 ${method.length} 个班：${method.join('、') || '无'}。<br><b>下校建议：</b>下周安排两次下校听课，重点看该知识点的讲解环节，邀请复测提升最大的班级教师同去交流。`;
  if (updateOfflineAi && !S.diagAiLive) $('#diagAi').innerHTML = offline;
  return { rows, t, offline };
}
$('#sum').addEventListener('click', e => {
  const b = e.target.closest('[data-f]'); if (!b || !S.diagDone) return;
  S.diagFilter = S.diagFilter === b.dataset.f ? 'all' : b.dataset.f;
  renderDiagTable();
});
$('#diagClearFilter').addEventListener('click', () => { S.diagFilter = 'all'; renderDiagTable(); });
async function runDispatch(instant) {
  const b = $('#dispatch'), rid = S.runId, did = ++S.diagSeq, nSch = LOC.schools(), nCls = LOC.classes();
  b.disabled = true; b.textContent = '下发回收中…'; S.diagDone = false; S.diagAiLive = false; S.fastDiag = !!instant; S.diagFilter = 'all';
  $('#d-fast').style.display = '';
  $('#cascade').innerHTML = [`${LOC.region()}教研室`, `${nSch} 所学校`, `${nCls} 个班的答题器`].map((t, i) => `${i ? '<span class="arrow">→</span>' : ''}<span class="cs">${esc(t)}</span>`).join('');
  for (const s of $$('.cs')) { if (!S.fastDiag) await sleep(420); if (S.runId !== rid || S.diagSeq !== did) return; s.classList.add('lit'); }
  const stepMs = Math.max(12, Math.round(2000 / nCls));
  for (let n = 1; n <= nCls; n++) {
    if (!S.fastDiag) await sleep(stepMs);
    if (S.runId !== rid || S.diagSeq !== did) return;
    if (!S.fastDiag || n === nCls) { $('#recvBar').style.width = n / nCls * 100 + '%'; $('#recvTxt').textContent = `已回收 ${n} / ${nCls} 个班`; }
  }
  $('#recvNote').textContent = '全部回收完成，学校和老师没有填报任何数据';
  S.diagRows = buildDiagRows();
  const { rows, t, offline } = renderDiagResults(false);
  S.diagDone = true;
  $('#diagWrap').style.display = 'block'; $('#diagTableCard').style.display = 'block';
  b.disabled = false; b.textContent = '↺ 重新下发'; $('#d-fast').style.display = 'none';
  const ed = $('#exportDiagDoc'); if (ed) ed.disabled = false;
  if (typeof renderFollowCard === 'function') renderFollowCard();
  if (S.step === 7) $('#diagTableCard').scrollIntoView({ behavior: 'smooth', block: 'start' });
  const box = $('#diagAi');
  if (!AI.online) { box.innerHTML = offline; $('#to8').disabled = false; return; }
  box.innerHTML = '<div class="waiting"><div class="spin"></div>DeepSeek 正在生成诊断解读…</div>';
  try {
    const r = await AI.diag({ ...ctx(), kpName: S.diagKp }, rows.map(({ school, cls, pre, first, retest }) => ({ school, cls, pre, first, retest, target: t })));
    if (S.runId !== rid || S.diagSeq !== did) return;
    S.diagAiLive = true;
    box.innerHTML = `<span class="src live">DeepSeek 实时生成</span><br><b>诊断解读：</b>${esc(r.summary)}<br><b>下校建议：</b>${(r.visits || []).map(esc).join('；')}`;
  } catch (e) {
    if (S.runId !== rid || S.diagSeq !== did) return;
    box.innerHTML = offline + `<div class="muted" style="margin-top:6px">调用失败，显示离线解读：${esc(e.message)}</div>`;
  }
  $('#to8').disabled = false;
}
$('#dispatch').addEventListener('click', () => runDispatch(false));
$('#d-fast').addEventListener('click', () => { if ($('#dispatch').disabled && !S.diagDone) S.fastDiag = true; else if (!S.diagDone) runDispatch(true); });
$('#to8').addEventListener('click', () => { renderLib(); unlock(8); });

/* ===== 8 经验库 ===== */
function renderLib() {
  const sx = SUFFIX[stage], wq = S.diagQ ?? weakest(), mine = Math.max(0, (reRate(wq) ?? rate1(wq)) - rate1(wq));
  S.lastLibMine = mine;
  $('#libTitle').textContent = `📚 《${S.L.title}》${LOC.region()}经验库`;
  const lib = [[`枫林${sx} · 王老师`, '难点前置：先用 3 分钟检查前置基础，再进入新课', 19, 14], [`南城实验${sx} · 孙老师`, '复测前先请学生说思路，再统一讲解', 15, 9],
    [`湖滨第二${sx} · 冯老师`, '用生活情境引入，变式题配图', 13, 5], [`${LOC.mySchoolFull()} · 集体备课（本次修订）`, '加入本节课中有效的讲解步骤', mine, 1, 1]].sort((a, b) => b[2] - a[2]);
  $('#lib').innerHTML = lib.map((x, i) => `<div class="li ${i === 0 ? 'top' : ''}"><div class="rk">${i + 1}</div>
    <div><b style="font-size:13.5px">${esc(x[0])}</b> ${x[4] ? '<span class="tag c">新进入 · 样本少</span>' : ''}<div class="muted">${esc(x[1])}</div></div>
    <div class="v">${fmtDelta(x[2])}<small>平均复测提升</small></div><div class="v">${x[3]}<small>采用班级</small></div></div>`).join('');
  const errs = S.qs.map((q, i) => S.tips?.[i]).filter(t => t && !t.ok).map(t => t.why).slice(0, 2);
  const vTotal = S.qs.reduce((s, q) => s + (q.vs ? q.vs.length : 0), 0);
  const hasLow = S.qs.some(q => q.conf < AI.cfg.confWarn);
  $('#pkg').innerHTML = [['📄', `教案：${esc(lib[0][0])} 版（排名第 1）`, '附原教案的课堂实录数据'],
    ['❓', `题目 ${S.qs.length + vTotal} 道：首测 ${S.qs.length} 道 + 变式 ${vTotal} 道`, hasLow ? '答案已核对，置信度低的题已经人工确认' : '全部题目与答案已核对'],
    ['⚠', '常见错误与讲解建议', errs.length ? errs.map(esc).join('；') : '本节课首测全部达成，暂无'],
    ['📊', '知识点达标线', S.kps.map(k => `${esc(k.name)} ≥ ${k.target}%`).join('；')]]
    .map(([ic, t, d]) => `<div class="pk"><div class="ic">${ic}</div><div><b>${t}</b><div class="muted">${d}</div></div></div>`).join('');
  const pushed = PUSHED_LIB[lessonKey()];
  $('#push').textContent = pushed ? '✓ 已推送到新老师备课页' : '推送到新老师的备课页';
  $('#previewNew').style.display = pushed ? '' : 'none';
}
$('#push').addEventListener('click', () => {
  PUSHED_LIB[lessonKey()] = { s: `${LOC.mySchoolFull()} · 集体备课（本次修订）`, up: S.lastLibMine || 0, n: 1, pushed: true };
  $('#push').textContent = '✓ 已推送到新老师备课页';
  $('#previewNew').style.display = '';
  toast('已推送并写入本课经验库！可点“预览新老师备课页”查看闭环效果');
});
$('#previewNew').addEventListener('click', () => {
  reset();
  const card = $('#recs .rec.pushed');
  if (card) card.scrollIntoView({ behavior: 'smooth', block: 'center' });
  toast('已切换至新老师备课视角：推荐列表中已出现刚刚沉淀的教案版本');
});
$('#restart').addEventListener('click', () => { reset(); window.scrollTo({ top: 0, behavior: 'smooth' }); toast('可以在上方换一个学段和学科'); });

/* ===== 演示快捷跳步（自动补齐前置演示数据） ===== */
function fastForwardTo(n) {
  S.parseSeq = (S.parseSeq || 0) + 1; S.parsing = false;
  S.voteSeq = (S.voteSeq || 0) + 1; S.diagSeq = (S.diagSeq || 0) + 1; S.busy = false;
  $('#planCard').classList.remove('busy'); $('#photo').classList.remove('busy');
  $('#parseBtn').disabled = false; $$('#recs [data-rec]').forEach(b => b.disabled = false); $('#recogBtn').disabled = false;
  if (n >= 2 && !S.planParsed) {
    const r = S.recs[0];
    S.planSrc = `经验库推荐：${esc(r.s)} 版 <span class="tag">平均复测提升 ${fmtDelta(r.up)}</span>`;
    $('#planText').value = samplePlanText();
    const steps = ['读取教案内容', '识别课题、教材版本与课时', '提取教学目标与重难点', '匹配规范知识点', '生成课堂检测点', '按课表关联班级与课时'];
    $('#planThink').innerHTML = steps.map(s => `<div class="v">${s}</div>`).join('');
    renderPlanOut(false);
  }
  if (n >= 3 && !S.qs.length) {
    S.qs = JSON.parse(JSON.stringify(S.sample));
    if (n >= 4) S.qs.forEach(q => { q.ans = q.key; });
    S.modes.q = false; modeTag('#qMode', false);
    renderQ(); $('#qCount').textContent = `识别出 ${S.qs.length} 道单选题 · 每题已备变式题`; $('#to3').disabled = false;
    resetA();
  }
  if (n >= 4 && !S.A.length) {
    S.qs.forEach(q => { q.ans = q.key; }); renderQ();
    S.A = genVoteSync({ seatEl: '#a-seats', logEl: '#a-log', probs: S.qs.map(q => q.p), keys: S.qs.map(q => q.ans), tag: tagOf('R1'), seed: S.L.title + 'R1' });
    $('#a-in').textContent = S.A.length;
    $('#a-avg').textContent = Math.round(S.A.reduce((s, x) => s + x.t, 0) / S.A.length / 1000);
    accA(); distA(); $('#a-start').textContent = '↺ 重新作答';
    $('#alert').classList.remove('on');
    S.modes.coach = false; S.tips = null; S.skippedRe = false;
    $('#coach').classList.add('on'); renderCoachUI();
    resetB();
  }
  if (n >= 5 && S.reQs.length && !S.B.length) {
    S.B = genVoteSync({ seatEl: '#b-seats', logEl: '#b-log', probs: S.reQs.map(qi => vOf(qi).p), keys: S.reQs.map(qi => vOf(qi).key), tag: tagOf('R2'), seed: S.L.title + 'R2' });
    updateBStats(S.B);
    renderBA(); $('#b-start').textContent = '↺ 重新复测'; $('#to5').disabled = false;
    renderReAi();
  }
  if (n >= 5) renderS5();
  if (n >= 6) { S.bdSel = null; S.bdMode = 'first'; renderBoard(); }
  if (n >= 7) renderS7();
  if (n >= 8 && !S.diagDone) {
    const nSch = LOC.schools(), nCls = LOC.classes();
    $('#cascade').innerHTML = [`${LOC.region()}教研室`, `${nSch} 所学校`, `${nCls} 个班的答题器`].map((t, i) => `${i ? '<span class="arrow">→</span>' : ''}<span class="cs lit">${esc(t)}</span>`).join('');
    $('#recvBar').style.width = '100%'; $('#recvTxt').textContent = `已回收 ${nCls} / ${nCls} 个班`;
    $('#recvNote').textContent = '全部回收完成，学校和老师没有填报任何数据';
    S.diagRows = buildDiagRows(); S.diagFilter = 'all';
    renderDiagResults(true); S.diagDone = true;
    $('#diagWrap').style.display = 'block'; $('#diagTableCard').style.display = 'block';
    $('#dispatch').disabled = false; $('#dispatch').textContent = '↺ 重新下发'; $('#d-fast').style.display = 'none'; $('#to8').disabled = false;
    const ed = $('#exportDiagDoc'); if (ed) ed.disabled = false;
    if (typeof renderFollowCard === 'function') renderFollowCard();
  }
  if (n >= 8) renderLib();
  S.maxStep = Math.max(S.maxStep, n);
  go(n);
  toast(`已自动补全前置演示数据，直达第 0${n} 步`);
}

function refreshStepAfterCfg() {
  if (S.A.length && $('#coach').classList.contains('on')) renderCoachUI();
  if (S.A.length && S.maxStep >= 5) renderS5();
  if (S.bd && S.maxStep >= 6) renderBoard();
  if (S.qs.length && S.maxStep >= 7) {
    renderS7();
    if (S.diagDone) { S.diagRows = buildDiagRows(); renderDiagResults(true); if (typeof renderFollowCard === 'function') renderFollowCard(); }
  }
  if (S.qs.length && S.maxStep >= 8) renderLib();
}
