/* 加减课堂 · 现场定制 4 页彩色 A4 专属方案画册生成器（支持 DeepSeek 深度定制 + 严格产品红线约束） */
const $ = s => document.querySelector(s), $$ = s => document.querySelectorAll(s);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function toast(t) { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(e._t); e._t = setTimeout(() => e.classList.remove('on'), 3000); }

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

const PRESETS = {
  bureau: {
    city: '四川省绵阳市涪城区', org: '涪城区教育教研室', guest: '王主任', role: 'bureau',
    stages: ['小学', '初中'], subj: '数学', routine: '跨校联合教研多，但帮扶实效难追踪',
    schools: 18, classes: 46, students: 1932, pains: ['blind', 'fair', 'burden', 'ai'], budget: 'district',
    extra: '全区城乡学校差距明显，教研员下校一趟路远，希望用真实课堂数据精准帮扶薄弱校，同时严禁排名伤老师积极性。'
  },
  principal: {
    city: '广西桂林市阳朔县', org: '兴坪镇中心小学', guest: '李校长', role: 'principal',
    stages: ['小学'], subj: '数学', routine: '正在探索 AI 进课堂，寻找轻量化落地抓手',
    schools: 1, classes: 18, students: 756, pains: ['burden', 'young', 'light', 'ai'], budget: 'school',
    extra: '学校年轻教师占比高、家长非常反对学生用平板伤眼睛，希望先帮老师减负、再把校本同课异构磨课做扎实。'
  },
  teacher: {
    city: '河南省郑州市金水区', org: '金水区实验初级中学', guest: '张组长', role: 'teacher',
    stages: ['初中'], subj: '物理', routine: '周度集体备课 + 传统推门听课',
    schools: 1, classes: 12, students: 540, pains: ['blind', 'burden', 'ai', 'light'], budget: 'pilot',
    extra: '初二物理两极分化快，每周集体备课大家各说各话，平时分层布置作业太费时间，希望常态课 40 分钟内不拖堂。'
  },
  partner: {
    city: '山东省济南市高新区', org: '华育教育装备科技', guest: '陈总', role: 'partner',
    stages: ['小学', '初中', '高中'], subj: '全学科', routine: '正在探索 AI 进课堂，寻找轻量化落地抓手',
    schools: 20, classes: 60, students: 2520, pains: ['ai', 'light', 'fair', 'burden'], budget: 'district',
    extra: '服务多地县区教育局，客户对传统大屏和平板已审美疲劳，急需一款能蹭 AI 热点、交付轻、易从单班复制到全区的爆品。'
  }
};

const ROLE_LABELS = {
  bureau: '区县教育局 / 教研室',
  principal: '学校校长 / 教务处',
  teacher: '教研组长 / 一线教师',
  partner: '教育装备生态伙伴'
};

/* ===== 分角色差异化离线知识库（即便未配 Key 也不千篇一律） ===== */
const ROLE_PROFILES = {
  bureau: {
    coverLead: d => `面向 ${d.city} 区域教育高质量发展需求，加减课堂以无屏轻量答题器无感汇聚常态课两轮真实学情，用「AI 三维归因 + 同等基础复测增值」替代经验听课与唯分数排榜，让教研室真正把帮扶资源投向最需要的地方。`,
    preface: d => `这份 4 页专属建议书基于您在展台分享的 ${d.city} 教研实际即时生成。${d.extra ? `针对您特别提到的「${d.extra.slice(0, 58)}」，` : ''}我们重点梳理了零填表采集、三维归因与薄弱校增值帮扶闭环，供贵单位研讨参考。`,
    blueprintTitle: d => `一、${d.city} ${d.classes} 个班 · AI 三维归因与均衡成长蓝图`,
    blueprintSub: d => `以「前置基础 × 首测 × 复测」分清病因，按 ${d.classes} 班规模演示推算：绝不拿平均分排榜，只做精准教研帮扶`,
    blueprintInsight: d => `教研员无需再跑断腿盲听课：全区 ${d.schools} 所学校、${d.classes} 个班的常态课数据自动汇成学情雷达；对疑似教法卡壳班级自动匹配同等基础下高增值导师结对磨课，2 周后常态课复测验收，让区域教研投入产出清晰可量化。`,
    nextAction: d => `建议先在 ${d.city} 遴选 1 所示范校 + 1 所薄弱校开展 2 周轻量实证试点，跑通三维归因与跨校结对闭环后再面向全区 ${d.schools} 校推广。`
  },
  principal: {
    coverLead: d => `针对 ${d.org} 校本教研提质与教师减负双目标，加减课堂用护眼无屏小硬件 5 分钟零改造进班，先用自动分层作业与零填表赢得一线老师认可，再以平行班同课异构实证磨课沉淀本校高增值教案库。`,
    preface: d => `这份专属方案紧扣 ${d.org}（${d.classes} 个班）的校内治理与一线现实即时生成。${d.extra ? `结合您特别关切的「${d.extra.slice(0, 58)}」，` : ''}我们着重呈现护眼无屏进班、教师省时减负与校本教研主阵地建设路径。`,
    blueprintTitle: d => `一、${d.org} 校本同课异构与磨课提质蓝图`,
    blueprintSub: () => `同一份教案在平行班的真实两轮对比，把教学问题优先在校内教研组实证消化，沉淀本校 v2 教案库`,
    blueprintInsight: d => `校长既能看见全校 ${d.classes} 个班常态课的真实教学增进，又绝不给老师增加一张填报表格；教室大屏自动匿名保护学生自尊，系统严禁教师绩效排名，让全校老师安心、体面、常态化用起来。`,
    nextAction: d => `建议先在 ${d.org} 挑选 1 个核心年级（或 2 个平行班）免费试装体验 1 周，让骨干教师亲手感受双视角上课与分层作业减负效果。`
  },
  teacher: {
    coverLead: d => `专为 ${d.org} ${d.subj}常态课打磨：不改变 40 分钟教学节奏，只需嵌入 6–7 分钟两轮微测，就能把全班思维卡点喂给随堂 AI，3 秒拿到可开口话术，下课 10 秒打印 A/B 分层巩固单，彻底解放重复劳作。`,
    preface: d => `这份实操手册专为您所带的 ${d.stages.join('/')}${d.subj} 一线课堂定制。${d.extra ? `围绕您现场提到的「${d.extra.slice(0, 58)}」，` : ''}我们把最省时间、最不折腾、40 分钟内立竿见影的课前/课中/课后实证动作整理成一页清。`,
    blueprintTitle: d => `一、${d.subj}教师与备课组的日常「做减法 · 做加法」清单`,
    blueprintSub: d => `贴合 ${d.org} ${d.stages.join('/')}${d.subj}常态课节奏，把 AI 变成讲台边最顺手的专业助教`,
    blueprintInsight: d => `告别“听懂了吗”全班齐答的盲猜焦虑：课前直采高增值教案、拍照自动备好同考点变式题；课中 30 秒看清错选陷阱，大屏匿名、平板私密看 2 分钟话术；课后 10 秒出完 A/B 分层巩固单，每天实打实省出 1 小时。`,
    nextAction: d => `欢迎直接申领 1 套单班轻量试装样机，带回 ${d.org} 上一节真实 ${d.subj} 常态课，亲身验证 6 分钟微测与分层作业减负体验。`
  },
  partner: {
    coverLead: d => `面向 ${d.city} 区域教育数字化市场，加减课堂以「无屏小硬件 × 真实课堂数据 × 教育大模型」切入空白赛道——避开大屏平板红海，免驱兼容希沃/鸿合、零运维售后，天然具备从 1 个班复制到全区的标品爆发力。`,
    preface: d => `这份合作交付建议书基于您深耕 ${d.city} 区域的渠道视角即时生成。${d.extra ? `针对您重点关注的「${d.extra.slice(0, 58)}」，` : ''}我们系统梳理了差异化卖点、免驱交付架构及单班试装撬动区域项目的标准打法。`,
    blueprintTitle: d => `一、${d.city} ${d.classes} 班示范区 · AI 精准教研价值交付蓝图`,
    blueprintSub: d => `用可量化的「三维归因 + 薄弱校 16 周均衡成长曲线」帮教育局讲透 AI 教研 ROI，大幅提升立项过会率`,
    blueprintInsight: d => `对渠道伙伴最友好的一套 AI 教研标品：硬件 USB 即插即用、1 学年免充电无碎屏售后；软件自带跨省市 3 秒本地化定制与 A4 简报导出，1 套单班样机进校实测 1 节课即可快速赢得校长与教研室主任信任。`,
    nextAction: d => `建议先申领 1 套「展销一体便携样机包 + ${d.city} 本地化演示账号」，安排 1 场面向意向区教研室的 15 分钟联合实景演示。`
  }
};

const PAIN_SOLUTIONS = {
  blind: {
    title: '教研听课偏经验化，缺乏常态课学情数据',
    bureau: '全区常态课 30 秒无感采集两轮作答，自动对齐课标知识点，让教研室听评课告别凭经验拍脑袋。',
    principal: '平行班同一教案的首测与复测数据自动并排呈现，教研组磨课直接看哪一步讲解真正提升了掌握度。',
    teacher: '30 秒无屏盲按瞬间看清全班 42 个孩子的真实选项分布，不再靠“听懂了吗”猜学情。',
    partner: '区别于纯软件空转，用极低成本硬件为学校和教育局建立常态课真实学情数据底座，切中核心刚需。'
  },
  fair: {
    title: '城乡/薄弱校差距大，唯分数排名挫伤积极性',
    bureau: '严禁教师排榜，用「同等基础下的复测提升（增值评价）」选拔好课，让乡村薄弱校同样登上全区经验榜首。',
    principal: '不拿绝对分数给班级和老师施压，只看讲完换题后的当堂进步幅度，极大激发普通班教师专业成就感。',
    teacher: '不比谁班生源好，只比“我刚才那 3 分钟讲解让多少孩子真听懂了”，让每一份用心都被数据看见。',
    partner: '直击教育评价改革与“促进县域教育均衡”政策红利，成为打动教育局局长立项的最强政策抓手。'
  },
  burden: {
    title: '老师工作负荷重，抵触人工填表与汇报',
    bureau: '基站自动带课次标签回传数据，学校与教师零表格填报，把减负承诺真正落到实处，保障全区常态化留存。',
    principal: '下课自动生成《单课教学实录》与 A/B 分层作业单，先替老师省时间，校本数字化推进零阻力。',
    teacher: '拍照自动出变式题、下课 10 秒印出 A/B 分层巩固单、教案实录自动补全，每天实打实省出 1 小时。',
    partner: '彻底破解传统智慧课堂“老师嫌麻烦、学期末吃灰”的续费魔咒，一线高频使用带来高口碑复购。'
  },
  young: {
    title: '年轻教师 / 跨学科教师多，急需随堂指导',
    bureau: '将全区高增值教案、错因库与 AI 随堂话术直接推入年轻与乡村教师备课页，低成本放大名师辐射半径。',
    principal: '课前直采本校 v2 优质教案，课中 AI 3 秒私密推送 2 分钟精准引导语，加速青年教师 1 学期站稳讲台。',
    teacher: '遇到全班突然卡壳不慌张，平板端 3 秒给出针对最高错选项的逐字讲解话术与板书要点，随时有“特级助教”。',
    partner: '精准命中县域师资结构性短缺痛点，为“AI 帮扶乡村与青年教师”提供看得见的落地工具。'
  },
  ai: {
    title: '想借 AI 赋能课堂，但通用大模型脱离学情',
    bureau: '以小硬件为感知末梢把全区课堂数据喂给大模型，实现“常态课微干预 + 区域三维归因”真 AI 落地。',
    principal: '让大模型不再隔空写通用模板，而是基于本校本班刚提交的错选分布给建议，打造本校 AI 示范标杆。',
    teacher: '每一条 AI 建议都锚定本班此刻错得最多的那个选项，短小精悍、2 分钟可开口，告别长篇套话。',
    partner: '强力乘势 AI+教育时代热点，却有硬核真实数据闭环兜底，支持 DeepSeek 与本地私有化网关，极易过审。'
  },
  light: {
    title: '拒绝学生平板伤眼分心，需要轻量化方案',
    bureau: '全区零教室改造、沿用现有智慧黑板、弱网可用，一套轻量化终端让城市校与偏远乡村校平等接入 AI。',
    principal: '无屏物理按键护眼不分心、家长零投诉；1 学年免充电、防摔耐造，学校无需配备专职电教运维。',
    teacher: '不用课前发平板、不用担心孩子切屏玩游戏，30 秒收发盲按即答，把全部注意力还给黑板与思考。',
    partner: '免驱 USB 直连希沃/鸿合一体机，5 分钟完成单班部署，几乎零碎屏售后，渠道交付利润清晰可控。'
  }
};

const SUBJ_CASES = {
  数学: {
    topic: '《三角形的内角和 / 一元一次方程》',
    hook: '小硬件 30 秒把全班错选分布喂给大模型，让 AI 精准切中思维盲区。',
    step1: '30 秒无感回收全班作答，发现 38% 学生在“直角三角形已知一锐角 35° 求另一锐角”中误选 35°。',
    step2: 'AI 3 秒锁定误区（未扣直角 90°），在教师平板弹出 2 分钟话术：“直角已经占去 90°，剩下两角一共多少度？”',
    step3: '讲完推送同考点变式题复测，正确率当堂由 58% 跃升至 86%（+28），并自动生成 A 卷分层巩固单。'
  },
  物理: {
    topic: '《光的反射定律 / 牛顿第二定律》',
    hook: '用 30 秒客观微测揪出画图与受力分析卡点，AI 当堂给出板书纠偏步骤。',
    step1: '30 秒收回全班作答，44% 学生把“光线与镜面夹角 30°”直接当成入射角，正确率仅 51%。',
    step2: 'AI 瞬间提示未先画法线，给出 2 分钟板书话术：“全体用红笔先画垂直镜面的法线，所有角从法线量起！”',
    step3: '讲完换角度变式复测，正确率当堂由 51% 飙升至 85%（+34），有效环节一键合并进校本教案 v2。'
  },
  英语: {
    topic: '《一般过去时 / 定语从句》',
    hook: '精准定位语法辨析易错项，帮一线与转岗教师 2 分钟讲透核心规则。',
    step1: '30 秒回传全班选择分布，41% 学生在 “___ you visit...” 中只看过去时间标志，误选 Were。',
    step2: 'AI 3 秒诊断忽略实义动词 visit，推送 2 分钟口诀话术：“后面有实义动作找 Did，没动作才找 Were！”',
    step3: '变式否定句复测正确率由 54% 提升至 83%（+29），下课 10 秒打印针对薄弱学号的 A/B 分层巩固单。'
  },
  语文: {
    topic: '《文言实词通假 / 修辞辨析》',
    hook: '将阅读与文言难点拆解为 30 秒关键微测，精准突破理解误区。',
    step1: '30 秒采集全班对“便要还家”中“要”字词义判断，36% 按现代汉语误解为“想要”。',
    step2: 'AI 提示未补全上下文主语，给出 2 分钟反问话术：“渔人是被谁‘要’还家？把主语补上意思就通了。”',
    step3: '换用同考点通假字变式复测，正确率由 61% 提升至 88%（+27），教学实录自动归档至备课组。'
  },
  化学: {
    topic: '《化合价计算 / 化学方程式质量守恒》',
    hook: '快速捕获配平与化合价计算陷阱，当堂变式复测验证概念真掌握。',
    step1: '30 秒回传全班作答，39% 学生在算 KMnO₄ 锰元素化合价时算漏钾的 +1，误选 +6。',
    step2: 'AI 迅速归因：与 K₂MnO₄ 混淆；给出 2 分钟板书步骤：“正负化合价代数和为 0，先把已知元素标在头顶。”',
    step3: '推送 K₂MnO₄ 变式复测，正确率当堂由 59% 跃升至 87%（+28），未达标同学自动进入课后 A 卷名单。'
  },
  科学: {
    topic: '《昼夜交替与地球自转方向》',
    hook: '用 30 秒微测暴露直觉迷思概念，AI 推送具象课堂体验活动。',
    step1: '30 秒盲按采集发现 40% 学生由“太阳东升西落”错误直推地球自东向西自转。',
    step2: 'AI 推送 2 分钟具象演示话术：“请一位同学坐转椅逆时针转一圈，看看窗外景物往哪边跑。”',
    step3: '换用“上海与成都谁先迎来日出”变式复测，正确率由 57% 提升至 86%（+29），实录自动归档。'
  },
  全学科: {
    topic: '《小初高 15 科常态课（支持综合大题微测拆解）》',
    hook: '无论文理科，将重难点拆解为 30 秒关键步骤微测，真实学情即时喂给 AI。',
    step1: '30 秒无屏答题器回传全班核心步骤诊断分布，快速捕获 35%–45% 集中的典型思维陷阱。',
    step2: 'AI 3 秒结合最高错误选项生成 2 分钟可开口引导话术与板书要点，大屏端自动匿名保护隐私。',
    step3: '讲完即推同知识点变式题复测，当堂验证讲解实效（平均提升 +20 百分点以上），课后零填表归档。'
  }
};

const BUDGET_PLANS = {
  pilot: {
    label: '轻量试点先行（1–3 班先验证）',
    summary: '建议以「学科体验版」起步：先在 1–3 个常态班配齐轻量基站与无屏答题器，2 周内跑通 AI 随堂微干预与 A/B 分层作业，用真实课堂实效与一线口碑决定后续扩展。',
    weeks: [
      { phase: 'WEEK 01', title: '1 班 5 分钟进班', desc: 'USB 直连现有教室大屏，骨干教师 10 分钟上手开课。' },
      { phase: 'WEEK 02', title: '常态课实证验证', desc: '连续开展 5 节两轮微测课，体验 AI 话术与分层作业减负。' },
      { phase: 'WEEK 03', title: '校内公开磨课', desc: '邀请教研组观摩平行班复测对比，形成校本教案 v2。' },
      { phase: 'WEEK 04', title: '复盘评估扩展', desc: '输出试点实证简报，按需平滑扩至全年级或整校。' }
    ]
  },
  school: {
    label: '校级专项分步部署（单年级 / 整校）',
    summary: '建议以「校本教研版」推进：覆盖核心年级或全校普通教室，零改造成本沿用现有智慧黑板，重点打通同课异构平行班对照与校本高增值教案库沉淀。',
    weeks: [
      { phase: 'WEEK 01', title: '全校零改造部署', desc: '每班配 1 台 AirHub 基站 + 1 套无屏答题器，不改网不换屏。' },
      { phase: 'WEEK 02', title: '分学科教研启动', desc: '各备课组跑通备课解析、拍题变式与双视角隐私隔离上课。' },
      { phase: 'WEEK 03', title: '同课异构实证磨课', desc: '以复测提升为核心指标开展校本磨课，沉淀本校 v2 教案。' },
      { phase: 'WEEK 04', title: '校本实录常态化', desc: '单课反思单与 A/B 分层作业全面落地，实现全校零填报。' }
    ]
  },
  district: {
    label: '区县统筹专项推进（区域四级教研）',
    summary: '建议以「区域协同版」分批推进：1 所示范校 + 若干薄弱校率先跑通，4 周内接入全区热力图看板、防押题三维归因诊断与跨校结对闭环，打造区域高质量均衡示范样板。',
    weeks: [
      { phase: 'WEEK 01', title: '示范与薄弱校入班', desc: '轻量化硬件免布线入班，建立区级四级数据权限隔离规范。' },
      { phase: 'WEEK 02', title: '单课与校本闭环', desc: '各试点校常态课自动汇流至区看板，学校与老师零填报。' },
      { phase: 'WEEK 03', title: '首轮三维归因诊断', desc: '教研室一键下发防押题变式诊断，启动高增值跨校结对。' },
      { phase: 'WEEK 04', title: '区域经验库运转', desc: '2 周结对复盘验收成效，高增值教案反哺全区新教师与乡村校。' }
    ]
  },
  research: {
    label: '聚焦教研方法论与单班免费体验',
    summary: '无需一开始讨论采购规模：可先依托本次定制方案与线上交互系统在教研室/校内研讨，随时申领 1 套单班轻量样机回校上 1 节真实常态课，眼见为实。',
    weeks: [
      { phase: 'STEP 01', title: '线上实景系统研讨', desc: '用已按贵单位定制好的在线演示系统，向骨干教师直观展示闭环。' },
      { phase: 'STEP 02', title: '申领单班试装样机', desc: '零改造接入 1 间常态教室，实测 40 分钟课堂节奏与专注度。' },
      { phase: 'STEP 03', title: '实测 AI 话术与作业', desc: '亲身体验拍题变式、2 分钟 AI 建议及 10 秒分层作业减负。' },
      { phase: 'STEP 04', title: '共商本地教研节奏', desc: '待一线教师认可后再结合学期教研规划商定后续推进方式。' }
    ]
  }
};

/* ===== AI 生成态 & 产品红线客户端二次校验 ===== */
let aiData = null;       // DeepSeek 生成的结构化定制文案
let aiFingerprint = '';  // 生成时的表单指纹，用于提示“表单已改，可重新刷新 AI”
let aiMs = 0;
let aiBusy = false;

const GUARD_FIXES = [
  [/AI\s*摄像头|摄像头监控|课堂摄像头|人脸识别|抬头率监测|抬头率|微表情识别|微表情|情绪监控/g, '无屏物理答题器学情采集'],
  [/电子书包|智慧手环|学生平板电脑|配发学生平板/g, '无屏物理答题器'],
  [/教师综合排名|教师绩效排名|教师排名榜/g, '同等基础下的复测增值评价']
];
function guardText(s, maxLen) {
  let out = String(s || '').trim();
  let fixed = 0;
  GUARD_FIXES.forEach(([re, rep]) => {
    if (re.test(out)) { fixed++; out = out.replace(re, rep); }
  });
  if (maxLen && out.length > maxLen) out = out.slice(0, maxLen - 1) + '…';
  return { text: out, fixed };
}
function sanitizeAiBrochure(raw) {
  if (!raw || typeof raw !== 'object') throw new Error('模型返回格式不正确');
  let guardFixes = 0;
  const g = (v, max) => { const r = guardText(v, max); guardFixes += r.fixed; return r.text; };
  const pains = Array.isArray(raw.painSolutions) ? raw.painSolutions.filter(x => x && x.pain && x.solution).slice(0, 4).map(x => ({ pain: g(x.pain, 28), solution: g(x.solution, 84) })) : [];
  const weeks = Array.isArray(raw.weeks) ? raw.weeks.filter(x => x && x.title && x.desc).slice(0, 4).map((x, i) => ({ phase: g(x.phase || `WEEK 0${i + 1}`, 12), title: g(x.title, 14), desc: g(x.desc, 48) })) : [];
  const highlights = Array.isArray(raw.reportHighlights) ? raw.reportHighlights.filter(x => x && x.title && x.desc).slice(0, 4).map(x => ({ title: g(x.title, 20), desc: g(x.desc, 72) })) : [];
  const cc = raw.classroomCase && typeof raw.classroomCase === 'object' ? {
    topic: g(raw.classroomCase.topic, 34), hook: g(raw.classroomCase.hook, 56),
    step1: g(raw.classroomCase.step1, 78), step2: g(raw.classroomCase.step2, 88), step3: g(raw.classroomCase.step3, 78)
  } : null;
  return {
    coverTitle: g(raw.coverTitle, 30),
    coverLead: g(raw.coverLead, 130),
    preface: g(raw.preface, 120),
    painSolutions: pains,
    classroomCase: cc,
    blueprintTitle: g(raw.blueprintTitle, 32),
    blueprintSub: g(raw.blueprintSub, 72),
    blueprintInsight: g(raw.blueprintInsight, 118),
    rolloutSummary: g(raw.rolloutSummary, 96),
    weeks,
    reportHighlights: highlights,
    nextAction: g(raw.nextAction, 72),
    guardFixes
  };
}

function getFormState() {
  const stages = [...$$('#stageChips .ch.on')].map(b => b.dataset.st);
  const pains = [...$$('#painList input:checked')].map(i => i.value);
  return {
    city: ($('#fCity').value || '').trim() || '示范区',
    org: ($('#fOrg').value || '').trim() || '教研室',
    guest: ($('#fGuest').value || '').trim() || '老师',
    role: $('#fRole').value || 'bureau',
    stages: stages.length ? stages : ['小学'],
    subj: $('#fSubj').value || '数学',
    routine: $('#fRoutine').value || '',
    schools: Math.max(1, +$('#fSchools').value || 1),
    classes: Math.max(1, +$('#fClasses').value || 12),
    students: Math.max(20, +$('#fStudents').value || 500),
    pains: pains.length ? pains : ['blind', 'burden', 'ai'],
    extra: ($('#fExtra').value || '').trim(),
    budget: $('#fBudget').value || 'pilot',
    rep: ($('#fRep').value || '').trim() || '陈顾问',
    phone: ($('#fPhone').value || '').trim() || '138-0000-2026',
    booth: ($('#fBooth').value || '').trim() || 'A2馆 · B18'
  };
}
function fingerprintOf(d) {
  return JSON.stringify([d.city, d.org, d.guest, d.role, d.stages, d.subj, d.routine, d.schools, d.classes, d.pains, d.extra, d.budget]);
}

function applyPreset(key) {
  const p = PRESETS[key]; if (!p) return;
  aiData = null; aiFingerprint = '';
  $$('#presets .pr-btn').forEach(b => b.classList.toggle('on', b.dataset.pr === key));
  $('#fCity').value = p.city; $('#fOrg').value = p.org; $('#fGuest').value = p.guest;
  $('#fRole').value = p.role; $('#fSubj').value = p.subj; $('#fRoutine').value = p.routine;
  $('#fSchools').value = p.schools; $('#fClasses').value = p.classes; $('#fStudents').value = p.students;
  $('#fBudget').value = p.budget; $('#fExtra').value = p.extra || '';
  $$('#stageChips .ch').forEach(b => b.classList.toggle('on', p.stages.includes(b.dataset.st)));
  $$('#painList .pain-ck').forEach(lb => {
    const inp = lb.querySelector('input');
    inp.checked = p.pains.includes(inp.value);
    lb.classList.toggle('on', inp.checked);
  });
  hideBanner();
  renderBooklet();
}

function buildGrowthSvg() {
  const wPts = [[1, 6.2], [4, 9.8], [7, 13.5], [10, 15.9], [13, 17.4], [16, 18.6]];
  const mPts = [[1, 7.5], [4, 10.1], [7, 12.2], [10, 13.8], [13, 14.9], [16, 15.8]];
  const tPts = [[1, 9.4], [4, 10.6], [7, 11.4], [10, 12.1], [13, 12.8], [16, 13.4]];
  const mx = w => 38 + (w - 1) / 15 * 430, my = v => 104 - (v / 22) * 86;
  const poly = pts => pts.map(([w, v]) => `${mx(w).toFixed(1)},${my(v).toFixed(1)}`).join(' ');
  const dots = (pts, col) => pts.map(([w, v]) => `<circle cx="${mx(w).toFixed(1)}" cy="${my(v).toFixed(1)}" r="3.2" fill="${col}" stroke="#fff" stroke-width="1.2"/>`).join('');
  return `<svg viewBox="0 0 490 122" style="width:100%;height:auto;display:block">
    ${[0, 10, 20].map(v => `<line x1="38" y1="${my(v).toFixed(1)}" x2="476" y2="${my(v).toFixed(1)}" stroke="#E3DACC" stroke-dasharray="3 3"/>
      <text x="32" y="${(my(v) + 3.5).toFixed(1)}" text-anchor="end" fill="#7A7871" font-size="10" font-family="monospace">+${v}</text>`).join('')}
    ${[1, 4, 7, 10, 13, 16].map(w => `<text x="${mx(w).toFixed(1)}" y="117" text-anchor="middle" fill="#7A7871" font-size="10" font-family="monospace">第${w}周</text>`).join('')}
    <polyline fill="none" stroke="#D97757" stroke-width="2" points="${poly(tPts)}"/>
    <polyline fill="none" stroke="#6A8CAF" stroke-width="2" points="${poly(mPts)}"/>
    <polyline fill="none" stroke="#788C5D" stroke-width="2.6" points="${poly(wPts)}"/>
    ${dots(tPts, '#D97757')}${dots(mPts, '#6A8CAF')}${dots(wPts, '#788C5D')}
  </svg>`;
}

function offlineReportHighlights(d) {
  if (d.role === 'bureau') return [
    { title: '紧扣评价改革与教育均衡', desc: `以「同等基础复测提升」替代平均分排名，用「前置×首测×复测」三维归因替代盲目听课，精准帮扶 ${d.city} 薄弱校。` },
    { title: '有真实学情滋养的真 AI', desc: '区别于空壳写教案，无屏小硬件 30 秒把全班作答送进大模型，让 AI 在常态课当堂产生可量化教学增值。' },
    { title: '全区学校与教师零填表', desc: '基站自动回传数据、严禁教师绩效排名、学生信息区级完全脱敏，确保全区常态化真实使用。' },
    { title: '沉淀本区高增值教研资产', desc: `一学期即可在 ${d.city} 自动沉淀数百份经课堂验证的高增值教案与变式题库，持续反哺新教师与乡村校。` }
  ];
  if (d.role === 'principal') return [
    { title: '护眼无屏，家长老师都放心', desc: '刻意不做学生平板，采用无屏实体按键盲按，1 学年免充电，沿用现有希沃/鸿合大屏零改造 5 分钟进班。' },
    { title: '先替老师减负，再促教学提质', desc: '课后 10 秒自动生成 A/B 分层巩固作业单与《单课实录》，先帮老师每天省出 1 小时，零推行阻力。' },
    { title: '守住本校教研组主阵地', desc: '平行班同课异构复测对比一目了然，教研组基于真实数据开展校内磨课，持续沉淀本校 v2 优质教案。' },
    { title: '教室大屏与平板隐私隔离', desc: '大屏只现匿名柱状分布、AI 建议仅老师平板私密可见，既护学生自尊，又守教师授课自主权。' }
  ];
  if (d.role === 'teacher') return [
    { title: '40 分钟不拖堂，仅占 6–7 分钟', desc: '首测 2 分钟 + AI 聚焦 1 个卡点精讲 3 分钟 + 变式复测 2 分钟，直接替代低效齐答，节奏更紧凑。' },
    { title: 'AI 给的是当下可开口的话术', desc: '结合最高错误选项 3 秒推断认知误区，给出 2 分钟可直接说出口的引导语，讲完换题立刻验证真懂。' },
    { title: '10 秒打印 A/B 分层作业单', desc: '自动记下仍需巩固的学号并装配同考点变式题，支持 A4 一键打印，彻底解放课后分层出题负担。' },
    { title: '综合大题也能拆解为微测', desc: '阅读理解或综合解答题可拆解为 2–3 个关键步骤微测，30 秒扫清全班思路断点，全学科顺手可用。' }
  ];
  return [
    { title: '差异化避开平板大屏红海', desc: '在重资产平板与摄像头监控扎堆的市场中，以「克制小硬件 × 真实课堂数据 × 教育 AI」打出极高辨识度。' },
    { title: '免驱兼容、几乎零运维售后', desc: 'USB 免驱适配希沃/鸿合一体机，答题器无屏防摔、1 学年免充电，彻底消除学校吃灰与繁重售后担忧。' },
    { title: '单班切入平滑复制到全区', desc: '单班试装门槛极低，2 周出实证报告即可驱动整校与区县规模落地，软硬一体兼具长期教研服务粘性。' },
    { title: '支持私有化与跨省本地定制', desc: '支持政务云与本地大模型网关部署，并自带跨省本地化演示与定制 A4 方案画册能力，极大缩短成交周期。' }
  ];
}

function syncAiStatusUI() {
  const st = $('#aiSt'), btn = $('#aiGenBtn');
  if (AI.online) {
    st.classList.add('on');
    st.textContent = `DeepSeek 已接入 · ${AI.activeModel(false)}`;
    btn.textContent = aiBusy ? '✦ DeepSeek 正在深度撰写中…' : '✦ DeepSeek 深度定制本方案';
  } else {
    st.classList.remove('on');
    st.textContent = '离线分角色引擎（配 Key 启用 AI）';
    btn.textContent = '✦ 配置并启用 DeepSeek 深度定制';
  }
}

function updateModeBadge(d) {
  const b = $('#liveBadge'), rst = $('#resetAiBtn');
  if (aiData) {
    const stale = aiFingerprint !== fingerprintOf(d);
    b.className = 'mode-pill ' + (stale ? 'stale' : 'live');
    b.textContent = stale ? '⚠ 信息已变动 · 点左侧按钮刷新 AI 文案'
      : `✦ DeepSeek 深度定制 · 红线已校验${aiMs ? ` (${(aiMs / 1000).toFixed(1)}s)` : ''}`;
    rst.style.display = '';
  } else {
    b.className = 'mode-pill';
    b.textContent = `分角色定制模板（${ROLE_LABELS[d.role]}）`;
    rst.style.display = 'none';
  }
}

function renderBooklet() {
  const d = getFormState();
  const rp = ROLE_PROFILES[d.role] || ROLE_PROFILES.bureau;
  const today = new Date().toLocaleDateString('zh-CN');
  const code = 'JJ-' + new Date().getFullYear() + '-' + String((d.city.charCodeAt(0) * 31 + d.classes) % 9000 + 1000);
  const stTxt = d.stages.join(' / ');
  const baseCase = SUBJ_CASES[d.subj] || SUBJ_CASES['全学科'];
  const bPlan = BUDGET_PLANS[d.budget] || BUDGET_PLANS.pilot;

  // 合并 DeepSeek 深度定制文案与离线分角色基线
  const ai = aiData;
  const coverTitle = ai?.coverTitle || (d.role === 'bureau' ? `${d.city} AI 赋能教学与区域精准教研定制方案`
    : d.role === 'principal' ? `${d.org} 常态课 AI 减负提质与校本磨课方案`
    : d.role === 'teacher' ? `${d.org} · ${d.subj}常态课 AI 实证教学手册`
    : `${d.city} 软硬一体 AI 教研生态合作与交付方案`);
  const coverLead = ai?.coverLead || rp.coverLead(d);
  const preface = ai?.preface || rp.preface(d);
  const painItems = (ai?.painSolutions?.length) ? ai.painSolutions
    : d.pains.slice(0, 4).map(pk => ({ pain: PAIN_SOLUTIONS[pk]?.title || '', solution: PAIN_SOLUTIONS[pk]?.[d.role] || '' })).filter(x => x.pain);
  const scCase = (ai?.classroomCase?.topic && ai.classroomCase.step1) ? ai.classroomCase : baseCase;
  const bpTitle = ai?.blueprintTitle || rp.blueprintTitle(d);
  const bpSub = ai?.blueprintSub || rp.blueprintSub(d);
  const bpInsight = ai?.blueprintInsight || rp.blueprintInsight(d);
  const rolloutSummary = ai?.rolloutSummary || bPlan.summary;
  const weeks = (ai?.weeks?.length === 4) ? ai.weeks : bPlan.weeks;
  const highlights = (ai?.reportHighlights?.length) ? ai.reportHighlights : offlineReportHighlights(d);
  const nextAction = ai?.nextAction || rp.nextAction(d);

  const [cG, cC, cOk, cGood] = scaleCounts([2, 3, 1, 2], d.classes);

  // Page 3 role-tailored data blueprint
  let blueprintHtml = '';
  if (d.role === 'bureau' || d.role === 'partner') {
    blueprintHtml = `
      <div class="p-sec">
        <div class="p-h2">${esc(bpTitle)}</div>
        <div class="p-sub">${esc(bpSub)}</div>
        <div class="kpi4">
          <div class="kp-c c1"><b>${cG} 班</b><span>学生基础不牢 → 补前置</span></div>
          <div class="kp-c c2"><b>${cC} 班</b><span>疑似教法卡壳 → 结对下校</span></div>
          <div class="kp-c c3"><b>${cOk} 班</b><span>老师已当堂纠正 → 无需干预</span></div>
          <div class="kp-c"><b>${cGood} 班</b><span>首测达标良好 → 经验来源</span></div>
        </div>
        <div class="case-box" style="border-top-color:var(--olive)">
          <div style="display:flex;justify-content:space-between;align-items:center;font-size:11.5px;margin-bottom:5px;flex-wrap:wrap;gap:6px">
            <b>16 周校际均衡增值曲线（绿：薄弱校 ｜ 蓝：均衡校 ｜ 陶红：示范校）</b>
            <span style="color:var(--olive-d);font-weight:600">差距收窄约 38%</span>
          </div>
          ${buildGrowthSvg()}
          <div style="font-size:11.5px;color:var(--sub);margin-top:6px;line-height:1.55"><b style="color:var(--ink)">专属洞察：</b>${esc(bpInsight)}</div>
        </div>
      </div>`;
  } else if (d.role === 'principal') {
    blueprintHtml = `
      <div class="p-sec">
        <div class="p-h2">${esc(bpTitle)}</div>
        <div class="p-sub">${esc(bpSub)}</div>
        <table class="p-tbl">
          <thead><tr><th>本校平行班示例</th><th>首测</th><th>复测</th><th>增值</th><th>校本磨课洞察</th></tr></thead>
          <tbody>
            <tr><td>(1)班 · 骨干示范</td><td>62%</td><td>81%</td><td>+19</td><td>结合 AI 话术请错选同学口述思路再纠偏</td></tr>
            <tr class="hi"><td>(2)班 · 最优教法</td><td>64%</td><td>86%</td><td>+22 ★</td><td>难点前置 2 分钟反例辨析 → 一键合并校本 v2</td></tr>
            <tr><td>(3)班 · 靶向帮扶</td><td>63%</td><td>68%</td><td>+5</td><td>复测前缺少板演辨析 → 教研组听评精准打磨</td></tr>
          </tbody>
        </table>
        <div class="case-box" style="border-top-color:var(--olive);padding:10px 14px;font-size:12px;line-height:1.65">
          <b>校本治理洞察：</b>${esc(bpInsight)}
        </div>
      </div>`;
  } else {
    blueprintHtml = `
      <div class="p-sec">
        <div class="p-h2">${esc(bpTitle)}</div>
        <div class="p-sub">${esc(bpSub)}</div>
        <table class="p-tbl">
          <thead><tr><th>教学环节</th><th>传统耗时痛点</th><th>加减课堂 AI 助力</th><th>为您省出 / 带来</th></tr></thead>
          <tbody>
            <tr><td>课前备课</td><td>翻找教案难判效果</td><td>按「同等基础复测提升」推荐最优教案</td><td>直取课堂验证的好教案</td></tr>
            <tr><td>课堂出题</td><td>手敲变式题费时</td><td>手机拍练习册自动配同考点变式题</td><td>备题提速 80%，置信度预警</td></tr>
            <tr class="hi"><td>课中讲评</td><td>全班齐答看不清盲区</td><td>30 秒收数据 → AI 3 秒推 2 分钟话术</td><td>6–7 分钟完成当堂纠偏实证</td></tr>
            <tr><td>课后作业</td><td>分层布置耗时 1 小时</td><td>依错题学号 10 秒打印 A/B 分层巩固单</td><td>零填表归档，每天省 1 小时</td></tr>
          </tbody>
        </table>
        <div class="case-box" style="border-top-color:var(--olive);padding:10px 14px;font-size:12px;line-height:1.65">
          <b>一线教研洞察：</b>${esc(bpInsight)}
        </div>
      </div>`;
  }

  $('#booklet').innerHTML = `
    <!-- PAGE 1 · 专属定制封面 -->
    <article class="sheet">
      <div class="cov-top">
        <div class="cov-brand">
          <span class="cov-logo"><svg viewBox="0 0 64 64" aria-hidden="true"><g fill-rule="evenodd"><path fill="#D97757" d="M14 10H29Q38 10 38 19V26Q38 35 29 35H16L9 39V34Q5 32 5 26V19Q5 10 14 10Z M20 15H23Q24 15 24 16V20H28Q29 20 29 21V24Q29 25 28 25H24V29Q24 30 23 30H20Q19 30 19 29V25H15Q14 25 14 24V21Q14 20 15 20H19V16Q19 15 20 15Z"/><path fill="#141413" d="M43 25H50Q59 25 59 34V43Q59 51 52 52V57L44 52H33Q24 52 24 43V39H29Q42 39 42 26V25Z M40 38H54Q55 38 55 39V42Q55 43 54 43H40Q39 43 39 42V39Q39 38 40 38Z"/></g></svg></span>
          <div><b>加减课堂</b><span>JIAJIAN CLASSROOM · AI × CLASSROOM DATA</span></div>
        </div>
        <div class="cov-no">${ai ? '✦ DeepSeek 定制 · ' : '专属编号 '}${code}</div>
      </div>

      <div class="cov-strip">
        <i style="background:var(--clay)"></i><i style="background:var(--olive)"></i>
        <i style="background:var(--sky)"></i><i style="background:var(--oat)"></i>
      </div>

      <div class="cov-to">全国教育装备展示会 · 现场专属定制方案</div>
      <h1 class="cov-title">${esc(coverTitle)}</h1>
      <div class="cov-motto">
        <span class="a">AI 赋能教学，从课堂数据开始</span>
        <span class="m">− 为老师工作做减法</span>
        <span class="p">+ 为教研驱动做加法</span>
      </div>
      <p class="cov-lead">${esc(coverLead)}</p>

      <div class="cov-meta">
        <div class="cm-i"><span>专属致呈</span><b>${esc(d.guest)} · ${esc(ROLE_LABELS[d.role])}</b></div>
        <div class="cm-i"><span>单位与地区</span><b>${esc(d.city)} · ${esc(d.org)}</b></div>
        <div class="cm-i"><span>面向学段与学科</span><b>${esc(stTxt)} · ${esc(d.subj)}</b></div>
        <div class="cm-i"><span>参考覆盖规模</span><b>${d.schools} 所学校 ／ ${d.classes} 个班 ／ 约 ${d.students.toLocaleString()} 人</b></div>
        <div class="cm-i"><span>日常教研现状</span><b>${esc(d.routine)}</b></div>
        <div class="cm-i"><span>推进节奏倾向</span><b>${esc(bPlan.label)}</b></div>
      </div>

      <div class="cov-note">
        <b>致 ${esc(d.guest)}：</b>${esc(preface)}
      </div>

      <div class="sheet-ft">
        <span>加减课堂 · AI 赋能教学，从课堂数据开始</span>
        <span>定制日期：${today} · 展位 ${esc(d.booth)} · PAGE 01 / 04</span>
      </div>
    </article>

    <!-- PAGE 2 · 痛点对症拆解 + 真实学科 40 分钟课堂闭环 -->
    <article class="sheet">
      <div class="sheet-hd"><span><b>01 · 痛点对症拆解与核心解法</b></span><span>致 ${esc(d.org)} · ${esc(d.guest)}</span></div>

      <div class="p-sec">
        <div class="p-h2">一、针对您最关注的 ${painItems.length} 项教研痛点，加减课堂如何破局</div>
        <div class="p-sub">结合 ${esc(d.org)}「${esc(d.routine)}」现状，从 ${esc(ROLE_LABELS[d.role])} 视角给出务实解法</div>
        <div class="pain-cards">
          ${painItems.map((p, idx) => `<div class="pc">
            <div class="pc-l"><b>痛点 0${idx + 1} · 现状关切</b>${esc(p.pain)}</div>
            <div class="pc-r"><b>加减课堂解法</b>${esc(p.solution)}</div>
          </div>`).join('')}
        </div>
      </div>

      <div class="p-sec">
        <div class="p-h2">二、一节 ${esc(stTxt)} ${esc(d.subj)}常态课的 6–7 分钟 AI 实证闭环</div>
        <div class="p-sub">示范课题参考：${esc(scCase.topic)} · 不换黑板、无屏护眼、不打乱 40 分钟正常节奏</div>
        <div class="case-box">
          <div style="font-size:12.5px;color:var(--ink)"><b>核心突破：</b>${esc(scCase.hook)}</div>
          <div class="case-grid">
            <div class="cg"><b>① 首测采真数据（2 分钟）</b>${esc(scCase.step1)}</div>
            <div class="cg ai"><b>② AI 私密给话术（3 分钟）</b>${esc(scCase.step2)}</div>
            <div class="cg ok"><b>③ 变式复测验证（2 分钟）</b>${esc(scCase.step3)}</div>
          </div>
          <div style="font-size:11px;color:var(--sub);margin-top:4px">40 分钟常态课嵌入式时间分配（仅占 7 分钟，直接替代低效齐答）：</div>
          <div class="tbar">
            <i style="width:70%;background:var(--oat)">新课讲授 28′</i>
            <i style="width:5%;background:var(--sky);color:#fff">2′</i>
            <i style="width:7.5%;background:var(--clay);color:#fff">3′</i>
            <i style="width:5%;background:var(--olive);color:#fff">2′</i>
            <i style="width:12.5%;background:var(--oat-soft)">小结 5′</i>
          </div>
        </div>
      </div>

      <div class="sheet-ft">
        <span>加减课堂 · 为老师工作做减法，为教研驱动做加法</span>
        <span>${esc(d.city)} 专属方案 · PAGE 02 / 04</span>
      </div>
    </article>

    <!-- PAGE 3 · 专属数据蓝图 + 硬件配置与推进路线 -->
    <article class="sheet">
      <div class="sheet-hd"><span><b>02 · 专属教研蓝图与落地规划</b></span><span>${esc(d.org)} · ${d.classes} 班参考配置</span></div>

      ${blueprintHtml}

      <div class="p-sec">
        <div class="p-h2">二、克制的轻量化硬件配置（零教室改造 · 城乡皆宜）</div>
        <div class="p-sub">无屏物理答题器护眼不分心，USB 免驱直连现有希沃/鸿合智慧黑板，弱网/断网本地缓存照常上课</div>
        <div class="hw-strip">
          <div class="hs"><b>${d.classes} 台 AirHub</b>讲台轻量基站 · USB 免驱直连，独立 2.4G 不占校园网</div>
          <div class="hs"><b>${d.students.toLocaleString()} 支 KeyPad</b>无屏实体答题器 · 护眼盲按，1 学年免充电、防摔耐造</div>
          <div class="hs"><b>AI 教研云/网关</b>兼容 DeepSeek 与本地私有化部署，课中 3 秒响应</div>
          <div class="hs"><b>0 运维负担</b>无碎屏维修、无每日充电柜，一线老教师一教就会</div>
        </div>
      </div>

      <div class="p-sec">
        <div class="p-h2">三、结合您意向的推进路线：${esc(bPlan.label)}</div>
        <div class="p-sub">${esc(rolloutSummary)}</div>
        <div class="road4">
          ${weeks.map(w => `<div class="rd"><span>${esc(w.phase)}</span><b>${esc(w.title)}</b>${esc(w.desc)}</div>`).join('')}
        </div>
      </div>

      <div class="sheet-ft">
        <span>加减课堂 · 软硬一体常态课实证教研产品</span>
        <span>${esc(d.org)} 专属方案 · PAGE 03 / 04</span>
      </div>
    </article>

    <!-- PAGE 4 · 汇报核心亮点 + 四级合规 + 专属跟进封底 -->
    <article class="sheet">
      <div class="sheet-hd"><span><b>03 · 汇报速览、合规保障与专属跟进</b></span><span>专属编号 ${code}</span></div>

      <div class="p-sec">
        <div class="p-h2">一、回去后 3 分钟即可分享给团队 / 领导的 4 个核心亮点</div>
        <div class="p-sub">围绕 ${esc(ROLE_LABELS[d.role])} 视角提炼的关键共识</div>
        <div class="hl-list">
          ${highlights.map((h, i) => `<div class="hl-i"><i>0${i + 1}</i><div><b>${esc(h.title)}：</b>${esc(h.desc)}</div></div>`).join('')}
        </div>
      </div>

      <div class="p-sec">
        <div class="p-h2">二、四级数据权限隔离与教育合规承诺</div>
        <div class="p-sub">恪守“保护学生隐私、严禁教师排名、数据主权可控”三条红线，契合义务教育质量评价指南</div>
        <div class="perm-g">
          <div class="pm"><b>L1 · 任课教师（班级级）</b>可见本班学号错题与分层辅导名单；大屏端自动匿名隔离，不上传区级学生个人明细。</div>
          <div class="pm"><b>L2 · 校教研组与校长（校级）</b>可见本校平行班复测提升对照与校本教案演进；不暴露学生个体、不对外公开校内短板。</div>
          <div class="pm"><b>L3 · 区教研室（辖区级）</b>可见班级 × 知识点热力图与三维归因线索；零学生信息，教师姓名仅作结对参考严禁排名。</div>
          <div class="pm"><b>L4 · 教育局决策层（宏观级）</b>可见全区薄弱校增值成长曲线与教研资产沉淀总账；支持政务云及本地私有化安全部署。</div>
        </div>
      </div>

      <div class="contact-card">
        <div class="cc-l">
          <b>下一步建议：先看本地实景系统，再申请单班样机体验</b>
          <p>
            1. <b>专属行动建议：</b>${esc(nextAction)}<br>
            2. <b>展台专属顾问：</b>${esc(d.rep)}　｜　电话 / 微信：<b>${esc(d.phone)}</b>　｜　展位：<b>${esc(d.booth)}</b><br>
            3. 线上实景演示已支持一键带入 <b>${esc(d.city)} · ${esc(d.org)}</b> 视角，欢迎随时扫码体验。
          </p>
        </div>
        <div class="qr-box">
          <span style="width:28px;height:28px;display:block;margin-bottom:2px"><svg viewBox="0 0 64 64" style="width:100%;height:100%;display:block" aria-hidden="true"><g fill-rule="evenodd"><path fill="#D97757" d="M14 10H29Q38 10 38 19V26Q38 35 29 35H16L9 39V34Q5 32 5 26V19Q5 10 14 10Z M20 15H23Q24 15 24 16V20H28Q29 20 29 21V24Q29 25 28 25H24V29Q24 30 23 30H20Q19 30 19 29V25H15Q14 25 14 24V21Q14 20 15 20H19V16Q19 15 20 15Z"/><path fill="#141413" d="M43 25H50Q59 25 59 34V43Q59 51 52 52V57L44 52H33Q24 52 24 43V39H29Q42 39 42 26V25Z M40 38H54Q55 38 55 39V42Q55 43 54 43H40Q39 43 39 42V39Q39 38 40 38Z"/></g></svg></span>
          <strong style="font-family:var(--serif);font-size:11.5px;color:var(--ink)">加减课堂</strong>
          <span>贴顾问企微/演示码</span>
        </div>
      </div>

      <div class="sheet-ft">
        <span>加减课堂 · AI 赋能教学，从课堂数据开始</span>
        <span>致 ${esc(d.guest)} 专属定制 · PAGE 04 / 04</span>
      </div>
    </article>`;

  updateModeBadge(d);
  syncAiStatusUI();
  fitSheets();
}

function fitSheets() {
  if (window.innerWidth <= 840) {
    $$('#booklet .sheet').forEach(sh => sh.classList.remove('compact'));
    return;
  }
  $$('#booklet .sheet').forEach(sh => {
    sh.classList.remove('compact');
    if (sh.scrollHeight > sh.clientHeight + 1) sh.classList.add('compact');
  });
}
window.addEventListener('resize', fitSheets);
window.addEventListener('beforeprint', () => {
  $$('#booklet .sheet').forEach(sh => {
    sh.classList.remove('compact');
    if (sh.scrollHeight > sh.clientHeight + 1) sh.classList.add('compact');
  });
});

/* ===== DeepSeek 深度定制触发 ===== */
function showBanner(html, isErr) {
  const b = $('#aiBanner');
  b.className = 'ai-banner on' + (isErr ? ' err' : '');
  b.innerHTML = html;
}
function hideBanner() { $('#aiBanner').className = 'ai-banner'; $('#aiBanner').innerHTML = ''; }

async function runAiCustomize() {
  if (aiBusy) return;
  if (!AI.online) { openAiModal(); toast('请先填写 DeepSeek API Key，保存后即可一键深度定制'); return; }
  const d = getFormState();
  aiBusy = true;
  $('#aiGenBtn').disabled = true;
  $('#booklet').classList.add('busy');
  syncAiStatusUI();
  showBanner(`<div class="spin"></div><span>DeepSeek（${esc(AI.activeModel(false))}）正在结合 <b>${esc(d.city)} · ${esc(d.org)}</b> 与「${esc(ROLE_LABELS[d.role])}」需求深度撰写 4 页专属方案，并执行产品红线约束校验…</span>`, false);
  const t0 = performance.now();
  try {
    const payload = {
      city: d.city, org: d.org, guest: d.guest, role: ROLE_LABELS[d.role], roleCode: d.role,
      stages: d.stages, subject: d.subj, dailyRoutine: d.routine,
      scale: { schools: d.schools, classes: d.classes, students: d.students },
      selectedPains: d.pains.map(k => PAIN_SOLUTIONS[k]?.title).filter(Boolean),
      budgetAndRollout: BUDGET_PLANS[d.budget]?.label || d.budget,
      visitorExtraNote: d.extra || '无额外补充'
    };
    const raw = await AI.genBrochure(payload);
    const clean = sanitizeAiBrochure(raw);
    aiData = clean;
    aiFingerprint = fingerprintOf(d);
    aiMs = Math.round(performance.now() - t0);
    hideBanner();
    renderBooklet();
    toast(clean.guardFixes > 0
      ? `DeepSeek 深度定制完成（客户端自动拦截并修正了 ${clean.guardFixes} 处越界表述）`
      : `DeepSeek 深度定制完成（用时 ${(aiMs / 1000).toFixed(1)} 秒），可直接彩色 A4 打印！`);
  } catch (e) {
    showBanner(`<span>✕ DeepSeek 调用失败（已保留分角色模板，不耽误现场打印）：${esc(e.message)}</span>`, true);
    toast('DeepSeek 调用失败：' + e.message);
  } finally {
    aiBusy = false;
    $('#aiGenBtn').disabled = false;
    $('#booklet').classList.remove('busy');
    syncAiStatusUI();
  }
}

/* ===== DeepSeek 配置弹窗 ===== */
function openAiModal() {
  AI.load();
  $('#cfgKey').value = AI.cfg.apiKey || '';
  $('#cfgRemember').checked = !!AI.cfg.remember;
  $('#cfgBase').value = AI.cfg.baseUrl || 'https://api.deepseek.com';
  $('#cfgModel').value = AI.cfg.model || 'deepseek-flash';
  $('#cfgCustom').value = AI.cfg.customModel || '';
  $('#cfgCustomWrap').style.display = AI.cfg.model === 'custom' ? '' : 'none';
  $('#cfgPrompt').value = AI.prompts.brochure || PROMPTS_DEFAULT.brochure;
  $('#testAiRes').textContent = '';
  $('#aiModal').classList.add('on');
}
function closeAiModal() { $('#aiModal').classList.remove('on'); }
$('#cfgModel').addEventListener('change', e => { $('#cfgCustomWrap').style.display = e.target.value === 'custom' ? '' : 'none'; });
$('#openAiCfg').addEventListener('click', openAiModal);
$('#closeAiModal').addEventListener('click', closeAiModal);
$('#closeAiModal2').addEventListener('click', closeAiModal);
$('#aiModal').addEventListener('click', e => { if (e.target.id === 'aiModal') closeAiModal(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeAiModal(); });

function saveModalToAI() {
  AI.cfg.apiKey = $('#cfgKey').value.trim();
  AI.cfg.remember = $('#cfgRemember').checked;
  AI.cfg.baseUrl = $('#cfgBase').value.trim() || 'https://api.deepseek.com';
  AI.cfg.model = $('#cfgModel').value;
  AI.cfg.customModel = $('#cfgCustom').value.trim();
  AI.prompts.brochure = $('#cfgPrompt').value.trim() || PROMPTS_DEFAULT.brochure;
  AI.save();
  syncAiStatusUI();
}
$('#saveAiCfg').addEventListener('click', () => {
  saveModalToAI();
  closeAiModal();
  toast(AI.online ? 'DeepSeek 配置已保存（与演示系统自动共享）' : '已切换为分角色离线模式');
});
$('#resetPromptBtn').addEventListener('click', () => {
  $('#cfgPrompt').value = PROMPTS_DEFAULT.brochure;
  toast('已恢复默认产品红线约束提示词');
});
$('#testAiBtn').addEventListener('click', async () => {
  saveModalToAI();
  if (!AI.online) { $('#testAiRes').textContent = '请先填写 API Key'; return; }
  $('#testAiRes').textContent = '连接中…';
  try { await AI.test(); $('#testAiRes').innerHTML = '<span style="color:var(--olive-d);font-weight:600">✓ 连接成功，可立即深度定制</span>'; }
  catch (e) { $('#testAiRes').innerHTML = `<span style="color:var(--clay-d)">✕ ${esc(e.message)}</span>`; }
});

/* ===== 表单实时绑定 ===== */
$('#presets').addEventListener('click', e => { const b = e.target.closest('[data-pr]'); if (b) applyPreset(b.dataset.pr); });
$('#stageChips').addEventListener('click', e => {
  const b = e.target.closest('.ch'); if (!b) return;
  b.classList.toggle('on');
  if (!$$('#stageChips .ch.on').length) b.classList.add('on');
  renderBooklet();
});
$('#painList').addEventListener('change', e => {
  const ck = e.target.closest('.pain-ck');
  if (ck) ck.classList.toggle('on', e.target.checked);
  renderBooklet();
});
$('#fClasses').addEventListener('input', e => {
  const n = Math.max(1, +e.target.value || 1);
  $('#fStudents').value = n * 42;
  renderBooklet();
});
['#fCity', '#fOrg', '#fGuest', '#fRole', '#fSubj', '#fRoutine', '#fSchools', '#fStudents', '#fExtra', '#fBudget', '#fRep', '#fPhone', '#fBooth']
  .forEach(sel => $(sel).addEventListener('input', renderBooklet));

$('#aiGenBtn').addEventListener('click', runAiCustomize);
$('#resetAiBtn').addEventListener('click', () => { aiData = null; aiFingerprint = ''; hideBanner(); renderBooklet(); toast('已切回分角色基础模板'); });
$('#printBtn').addEventListener('click', () => window.print());

$('#syncDemoBtn').addEventListener('click', () => {
  const d = getFormState();
  AI.load();
  const schoolBase = d.org.replace(/(高级中学|初级中学|中心小学|实验小学|小学|中学|教研室|教育局)$/, '').trim() || d.city.replace(/[省市区县]/g, '').slice(-2) + '实验';
  AI.cfg.regionName = d.city;
  AI.cfg.mySchool = schoolBase;
  AI.cfg.myTeacher = d.guest;
  AI.cfg.schoolCount = Math.max(8, d.schools);
  AI.cfg.classCount = Math.max(8, d.classes);
  AI.save();
  const st = d.stages[0] || '小学';
  localStorage.setItem('yl_stage', st);
  const validSubj = { '小学': ['语文', '数学', '英语', '科学'], '初中': ['语文', '数学', '英语', '物理', '化学'], '高中': ['语文', '数学', '英语', '物理', '化学', '生物'] }[st] || ['数学'];
  localStorage.setItem('yl_subj', validSubj.includes(d.subj) ? d.subj : validSubj[0]);
  const targetStep = (d.role === 'bureau' || d.role === 'partner') ? '#step6' : d.role === 'principal' ? '#step5' : '#step3';
  window.location.href = 'index.html' + targetStep;
});

$('#copySummaryBtn').addEventListener('click', () => {
  const d = getFormState();
  const txt = `【加减课堂 · 现场定制方案摘要】\n致呈：${d.city} · ${d.org} ${d.guest}（${ROLE_LABELS[d.role]}）\n规模：${d.stages.join('/')} · ${d.subj} · ${d.schools}校 ${d.classes}班（约${d.students}人）\n现状：${d.routine}${d.extra ? `\n补充背景：${d.extra}` : ''}\n核心关注：${d.pains.map(k => PAIN_SOLUTIONS[k]?.title).filter(Boolean).join('；')}\n推荐节奏：${BUDGET_PLANS[d.budget]?.label}\n专属顾问：${d.rep} ${d.phone}（${d.booth}）`;
  if (navigator.clipboard) navigator.clipboard.writeText(txt).then(() => toast('已复制该来宾定制摘要，可直接发微信/企微')).catch(() => toast('复制失败，请使用打印/另存 PDF'));
  else toast('当前环境不支持剪贴板，请直接点击打印/另存 PDF');
});

// 初始化：若在在线演示系统里已切换区名，自动带入
(function init() {
  applyPreset('bureau');
  if (AI.cfg.regionName && AI.cfg.regionName !== '东湖区') {
    $('#fCity').value = AI.cfg.regionName;
    if (AI.cfg.mySchool) $('#fOrg').value = AI.cfg.mySchool;
    if (AI.cfg.schoolCount) $('#fSchools').value = AI.cfg.schoolCount;
    if (AI.cfg.classCount) { $('#fClasses').value = AI.cfg.classCount; $('#fStudents').value = AI.cfg.classCount * 42; }
    renderBooklet();
  }
  syncAiStatusUI();
})();
