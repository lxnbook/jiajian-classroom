/* 大模型接入层：DeepSeek（OpenAI 兼容格式）。
   演示版在浏览器里直接调用；正式产品应改由后端 AI 网关转发，API Key 不能下发到前端。 */
const DEFAULTS = {
  brandName: '加减课堂', regionName: '东湖区', mySchool: '东湖实验', myTeacher: '张老师', schoolCount: 18, classCount: 46,
  apiKey: '', baseUrl: 'https://api.deepseek.com', model: 'deepseek-flash', customModel: '',
  thinking: false, effort: 'high', temperature: 0.3, maxTokens: 3000, timeout: 90,
  remember: true,
  // 教学分析
  depth: '标准', adviceStyle: '步骤 + 话术', adviceMinutes: 2, passDefault: 80, retestRule: '低于预期',
  // 变式题
  variantCount: 1, variantDifficulty: '同等', variantType: '换数字或情境', variantKeepOptions: true,
  // 识别与诊断
  confWarn: 80, anomalyShare: 45, kpStrict: true, antiLeak: true, preCut: 70, gainCut: 12
};

const PROMPTS_DEFAULT = {
  plan: `你是一名{stage}{subj}教研员。阅读教师教案，按 JSON 输出：
{"title":"课题","book":"教材版本与章节","goal":"教学目标一句话","key":"重点","hard":"难点",
 "kps":[{"name":"知识点","lv":"巩固|运用|拓展","target":达标正确率整数}]}
要求：kps 恰好 3 个，按由易到难排列；target 取 60 到 95 之间；{kpRule}`,
  recognize: `你是一名{stage}{subj}教师助手。识别题目，并为每道题生成变式题，按 JSON 输出：
{"questions":[{"stem":"题干","options":["A选项","B选项","C选项","D选项"],"answer":"A|B|C|D","kpIndex":0到2,"confidence":0到100,
 "variants":[{"stem":"变式题干","options":["","","",""],"answer":"A|B|C|D"}]}]}
要求：只保留 4 个选项的单选题（答题器只支持这种题型）；options 不要带“A.”前缀；
知识点只能从下列目录选：{kps}；
每题生成 {variantCount} 道变式题，难度{variantDifficulty}，变式方式：{variantType}，{keepOptions}；
务必自己演算一遍再给答案；没有把握时 confidence 给低分。`,
  coach: `你是一名经验丰富的{stage}{subj}教研员，正在课堂上实时辅助教师。根据全班作答数据，给出可以马上执行的教学建议，按 JSON 输出：
{"items":[{"q":题号,"status":"达成|未达成","why":"错误原因推断","action":"建议怎么讲","say":"教师可以直接说的一句话","minutes":建议用时}],"summary":"一句话总结"}
要求：分析深度：{depth}；建议风格：{adviceStyle}；每条建议用时不超过 {adviceMinutes} 分钟；
根据“最多的错误选项”推断原因，不要泛泛而谈；已达成的题 why 和 action 写简短即可。`,
  diag: `你是区教研室的教研员。下面是全区统一诊断题的分班数据。请写一段 150 字以内的诊断解读，并给出下校干预建议，按 JSON 输出：
{"summary":"诊断解读","visits":["干预建议1","干预建议2"]}
判断规则：前置题低于 {preCut}% 视为学生基础问题；首测未达标但复测提升 ≥ {gainCut} 个百分点视为教师已当堂纠正；其余未达标视为疑似讲课方法问题。
只针对班级，不评价教师个人，不排名。`,
  brochure: `你是「加减课堂」的资深教育产品方案专家，正在全国教育装备展示会现场，为眼前这位来宾量身撰写一份 4 页彩色 A4 专属方案画册。
你必须严格遵守以下【产品边界与红线约束】，绝对不能编造超出产品事实的功能：
1. 品牌与核心理念：产品名「加减课堂」，主标「AI 赋能教学，从课堂数据开始」，理念「为老师工作做减法，为教研驱动做加法」。
2. 硬件严格边界：仅使用「AirHub 轻量基站（USB 直连现有希沃/鸿合大屏，2.4G 独立频段，弱网本地缓存）」与「KeyPad 无屏物理答题器（无屏护眼盲按，1 学年免充电，耐摔零改造）」。严禁编造或提及学生平板、AI 摄像头、抬头率/微表情监控、电子书包、智慧手环、教室重新布线改造。
3. 课堂与教研机制边界：常态课嵌入式两轮微测总计仅占 6–7 分钟（首测 2 分钟 + AI 结合最高错选项给出 2 分钟可开口话术 + 变式复测 2 分钟）；主观大题通过 AI 拆解为关键步骤微测；教室大屏端自动匿名隔离、AI 建议仅教师平板私密可见；课后 10 秒自动生成 A/B 分层巩固作业单与教学实录；学校与老师零填报。
4. 评价与合规红线：严禁输出教师综合分数排名榜，严禁区级暴露学生个人身份信息；必须坚持「同等基础下的复测提升（增值评价）」与「前置基础 × 首测 × 复测」三维归因（学生基础问题 / 教师已当堂纠正 / 疑似讲法问题）及跨校精准结对与 2 周追踪复盘；支持本地/政务云私有化部署。
5. 深度个性化要求：严禁空泛套话！必须紧扣来宾的【角色视角、所在地域特征、学段学科、学校班级规模、日常教研现状、所选痛点、推进节奏与现场补充原话】来写作，让来宾一眼觉得“这就是为我们量身写的”。

严格按以下 JSON 格式与字数上限输出（确保 4 页 A4 排版绝不溢出）：
{
  "coverTitle": "14到22字，带地域或单位名的专属方案主标题",
  "coverLead": "75到100字导语，从该角色最在乎的教育价值切入",
  "preface": "70到95字致呈寄语，温暖真诚，自然回应来宾的地域背景或现场原话",
  "painSolutions": [
    {"pain": "16到22字凝练痛点", "solution": "48到68字紧扣加减课堂真实能力的对症解法"}
  ],
  "classroomCase": {
    "topic": "契合其学段与学科的真实课题名",
    "hook": "30到42字核心破局点",
    "step1": "42到58字：30秒无屏答题器首测采集到的具体典型错选分布",
    "step2": "48到65字：AI 3秒锁定错因并给出老师可直接开口的一句具体2分钟引导话术",
    "step3": "42到58字：变式复测提升数据与课后A/B分层单或教研沉淀"
  },
  "blueprintTitle": "16到24字专属数据蓝图标题",
  "blueprintSub": "38到54字副标题",
  "blueprintInsight": "65到90字结合该角色、规模与现状的深度洞察",
  "rolloutSummary": "52到72字贴合其推进节奏与预算倾向的务实落地建议（若选择暂不谈预算则不提钱）",
  "weeks": [
    {"phase": "WEEK 01", "title": "6到10字", "desc": "24到34字具体可执行动作"}
  ],
  "reportHighlights": [
    {"title": "10到15字亮点标题", "desc": "40到56字回去后3分钟可向领导或同事转述的硬核亮点"}
  ],
  "nextAction": "36到54字贴合来宾场景的下一步行动建议"
}
要求：painSolutions 恰好 4 条；weeks 恰好 4 条；reportHighlights 恰好 4 条；全部使用简体中文，语气专业、克制、有教育情怀。`
};

const AI = {
  cfg: { ...DEFAULTS }, prompts: { ...PROMPTS_DEFAULT }, logs: [],

  load() {
    try {
      const s = JSON.parse(localStorage.getItem('yl_cfg') || '{}');
      this.cfg = { ...DEFAULTS, ...s };
      if (!this.cfg.remember) this.cfg.apiKey = sessionStorage.getItem('yl_key') || '';
      this.prompts = { ...PROMPTS_DEFAULT, ...JSON.parse(localStorage.getItem('yl_prompts') || '{}') };
    } catch (e) { this.cfg = { ...DEFAULTS }; }
  },
  save() {
    const c = { ...this.cfg };
    if (!c.remember) { sessionStorage.setItem('yl_key', c.apiKey); c.apiKey = ''; }
    localStorage.setItem('yl_cfg', JSON.stringify(c));
    localStorage.setItem('yl_prompts', JSON.stringify(this.prompts));
  },
  resetPrompts() { this.prompts = { ...PROMPTS_DEFAULT }; this.save(); },
  get online() { return !!this.cfg.apiKey; },

  fill(tpl, vars) { return tpl.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? ''); },

  activeModel(hasImage) {
    const c = this.cfg;
    if (c.model === 'custom') return (c.customModel || '').trim() || 'deepseek-chat';
    if (hasImage && c.model !== 'deepseek-flash') return 'deepseek-flash';
    return c.model;
  },

  extractJSON(raw) {
    const cleaned = String(raw || '').trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
    try { return JSON.parse(cleaned); } catch (e) {}
    const start = cleaned.indexOf('{');
    if (start >= 0) {
      let depth = 0, inStr = false, escChar = false;
      for (let i = start; i < cleaned.length; i++) {
        const ch = cleaned[i];
        if (inStr) {
          if (escChar) escChar = false;
          else if (ch === '\\') escChar = true;
          else if (ch === '"') inStr = false;
        } else {
          if (ch === '"') inStr = true;
          else if (ch === '{') depth++;
          else if (ch === '}') {
            depth--;
            if (depth === 0) return JSON.parse(cleaned.slice(start, i + 1));
          }
        }
      }
    }
    throw new SyntaxError('模型返回的 JSON 格式异常');
  },

  async call(task, system, user, image) {
    const c = this.cfg;
    const model = this.activeModel(!!image);
    const isV4 = model === 'deepseek-flash' || model === 'deepseek-v4-pro';
    const body = {
      model,
      messages: [{ role: 'system', content: system },
        { role: 'user', content: image ? [{ type: 'text', text: user }, { type: 'image_url', image_url: { url: image } }] : user }],
      response_format: { type: 'json_object' },
      max_tokens: +c.maxTokens
    };
    if (c.thinking) {
      body.thinking = { type: 'enabled' };
      if (isV4) body.reasoning_effort = c.effort;
    } else {
      if (isV4) body.thinking = { type: 'disabled' };
      body.temperature = +c.temperature;
    }

    const t0 = performance.now(), ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), c.timeout * 1000);
    const entry = { task, model, time: new Date().toLocaleTimeString(), ok: false };
    this.logs.unshift(entry);
    try {
      let lastErr = null;
      for (let attempt = 0; attempt < 2; attempt++) {
        let res;
        try {
          res = await fetch(c.baseUrl.replace(/\/$/, '') + '/chat/completions', {
            method: 'POST', signal: ctrl.signal,
            headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + c.apiKey },
            body: JSON.stringify(body)
          });
        } catch (e) {
          throw new Error(e.name === 'AbortError' ? `请求超时（${c.timeout} 秒）`
            : '网络请求被拦截。如果是在预览页面里打开的，请把整个文件夹保存到电脑上，用浏览器直接打开 index.html 再试');
        }
        if (!res.ok) {
          let msg = res.status + '';
          try { msg += ' ' + ((await res.json()).error?.message || ''); } catch (e) {}
          throw new Error({ 401: 'API Key 无效', 402: '账户余额不足', 429: '请求太频繁，请稍后再试' }[res.status] || '接口返回错误：' + msg);
        }
        const data = await res.json();
        const text = (data.choices?.[0]?.message?.content || '').trim();
        entry.tokens = (data.usage?.prompt_tokens || 0) + '+' + (data.usage?.completion_tokens || 0);
        if (!text) { lastErr = new Error('模型返回为空，请重试'); continue; }
        try {
          const json = this.extractJSON(text);
          entry.ok = true; entry.ms = Math.round(performance.now() - t0);
          return json;
        } catch (e) {
          lastErr = new Error('模型返回的 JSON 格式异常，请重试');
          continue;
        }
      }
      throw lastErr || new Error('模型返回为空，请重试');
    } catch (e) {
      entry.err = e.message; entry.ms = Math.round(performance.now() - t0);
      throw e;
    } finally { clearTimeout(timer); window.dispatchEvent(new Event('ai-log')); }
  },

  vars(ctx) {
    const c = this.cfg;
    return { stage: ctx.stage, subj: ctx.subj, depth: c.depth, adviceStyle: c.adviceStyle, adviceMinutes: c.adviceMinutes,
      variantCount: c.variantCount, variantDifficulty: c.variantDifficulty, variantType: c.variantType,
      keepOptions: c.variantKeepOptions ? '错误选项要保留原题的典型错误类型' : '错误选项可以重新设计',
      kpRule: c.kpStrict ? '知识点名称尽量使用课程标准和教材中的规范表述，便于全区汇总' : '知识点名称可自由概括',
      kps: (ctx.kps || []).map((k, i) => `${i}. ${k.name}`).join('；'), preCut: c.preCut, gainCut: c.gainCut };
  },

  test() { return this.call('测试连接', '只输出 JSON。', '请回复 {"ok":true}'); },
  parsePlan(ctx, text) {
    return this.call('教案解析', this.fill(this.prompts.plan, this.vars(ctx)), '教案内容：\n' + text.slice(0, 20000));
  },
  recognize(ctx, text, image) {
    return this.call('题目识别与变式题', this.fill(this.prompts.recognize, this.vars(ctx)),
      image ? '请识别图片中的题目。' + (text ? '补充说明：' + text : '') : '题目文本：\n' + text, image);
  },
  coach(ctx, report) {
    return this.call('实时教学建议', this.fill(this.prompts.coach, this.vars(ctx)), '课题：' + ctx.title + '\n作答数据：\n' + JSON.stringify(report));
  },
  diag(ctx, rows) {
    return this.call('区级诊断解读', this.fill(this.prompts.diag, this.vars(ctx)), '知识点：' + ctx.kpName + '\n分班数据：\n' + JSON.stringify(rows));
  },
  genBrochure(payload) {
    return this.call('定制方案画册生成', this.prompts.brochure || PROMPTS_DEFAULT.brochure,
      '请根据以下展会现场来宾信息，在严格遵守产品约束的前提下生成专属 4 页 A4 方案 JSON：\n' + JSON.stringify(payload, null, 2));
  }
};
AI.load();
