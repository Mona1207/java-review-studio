// ============================================================================
// subjects/index.js — 四科统一注册表与按需懒加载引擎
// 首屏仅加载当前科目数据，切科时按需动态 import，大幅降低首屏体积并消除循环依赖
// ============================================================================

const flatten = (chs) => chs.flatMap(ch => ch.sections.map(sec => ({ ...sec, chapter: ch })));

const JAVA_STONE_LABEL = {
  '1.1': '编译与 GC', '1.2': '标识符与关键字', '1.3': '8 种基本类型', '1.4': '运算符与输入', '1.5': '选择与循环',
  '2.1': '方法与重载', '2.2': '一维数组', '2.3': '二维与转置',
  '3.1': '构造与 this', '3.2': '封装与四权限', '3.3': 'static 与 final',
  '4.1': '继承与 super', '4.2': '重写与多态', '4.3': '抽象类与接口',
  '5.1': 'String 字符串', '5.2': '包装类与解析', '5.3': '集合框架',
  '6.1': '异常分类', '6.2': 'try 与 throws',
  '7.1': '标准包与 File', '7.2': '文件 I/O 流',
  '8.1': '多线程与同步', '8.2': 'Swing 界面'
};

export const SUBJECTS = [
  {
    id: 'java',
    name: 'Java 程序设计',
    shortName: 'Java 全书',
    brand: 'Java 程序设计',
    pageTitle: 'Java 程序设计 · 拾光闯关馆',
    emoji: '☕',
    accentColor: '#58CC02',
    badge: 'Java SE',
    mascotName: '小咖',
    desc: '8 单元 23 关精讲 · 14 篇手绘代码 · 136 道高校期末真题',
    unitNoun: '单元',
    sectionNoun: '节',
    campTab: '代码',
    campNav: '💻 代码营',
    campTitle: '代码实战营',
    labsLabel: '手绘代码',
    tplsLabel: '万能骨架',
    campTipLabs: '14 篇手绘批注代码，完整展开不折叠，行内彩色标签与底部悬浮批注随时对照！',
    campTipTpls: '5 套大题万能骨架，用「积木拼词」练 2 遍，考场直接下笔！',
    labBtnText: '看懂了，去拼词默写 →',
    traceBtnText: '去手算追踪 ›',
    traceTabLabel: '追踪',
    codeCardTag: '代码实战看一眼',
    codeCopyLabel: '复制代码',
    playSubtitle: '8 个独立迷你互动实验 · 随点随玩不拥挤',
    practiceSubtitle: '按章节 × 题型分类刷题 · 高校期末高频真题',
    mockCount: 20,
    dailyGoal: { learn: 1, qs: 10, cards: 10 },
    questLearn: '通关 1 节精讲或代码',
    questQs: '做 10 道练习题',
    questCards: '复习 10 张闪卡',
    highlightKind: 'java',
    quizGroupMode: 'java',
    quizTypes: { tf: '判断', mc: '单选', read: '阅读', fill: '填空', short: '简答', code: '编程' },
    quizFilters: [
      ['all', '全部'], ['todo', '未做'], ['bad', '做错'],
      ['tf', '判断'], ['mc', '单选'], ['read', '阅读'], ['fill', '填空'], ['short', '简答'], ['code', '编程']
    ],
    quickTags: [
      ['Scanner', 'Scanner'], ['protected', 'protected'], ['重写', '重载vs重写'],
      ['TreeSet', 'TreeSet'], ['EOFException', '二进制流'], ['Runnable', '多线程']
    ],
    searchPlaceholder: '搜 Java 考点、代码或真题：Scanner、protected、TreeSet...',
    stoneLabel: (sec) => JAVA_STONE_LABEL[sec.id] || sec.title.replace(/^\d+\.\d+\s*/, '').slice(0, 8),
    stoneNum: (sec) => sec.id,
    totals: { chapters: 8, sections: 23, labs: 14, templates: 5, quiz: 136, flashcards: 32, sims: 8, cheatCards: 6 },
    defaults: { firstSec: '1.1', firstLab: 'lab-1.1', firstTpl: 'tpl-01' },
    loaded: false,
    chapters: [],
    allSections: [],
    deep: {},
    extraPractices: {},
    labs: [],
    templates: [],
    quiz: [],
    flashcards: [],
    cheat: { meta: {}, cards: [] },
    visual: { SIM_LIST: [] }
  },
  {
    id: 'javaReview',
    isWrongbook: true,
    name: 'Java复习',
    shortName: 'Java复习',
    brand: 'Java复习',
    pageTitle: 'Java复习 · 拾光闯关馆',
    emoji: '🦅',
    accentColor: '#00B8A9',
    badge: '押题33题',
    mascotName: '码小鹰',
    desc: '山西大学三套押题卷 33 道个人错题 + 33 变式 · 6 单元闯关与速背红宝书',
    unitNoun: '单元',
    sectionNoun: '关',
    campTab: '速背',
    campNav: '📖 速背书',
    campTitle: '考前速背红宝书',
    labsLabel: '考前速背',
    tplsLabel: '大题代码',
    playSubtitle: '6 单元 S 型错题闯关 + 4 套限时模拟自测',
    practiceSubtitle: '33 道押题原题 + 33 道变式巩固 + 错题强化',
    mockCount: 10,
    dailyGoal: { learn: 1, qs: 10, cards: 5 },
    highlightKind: 'java',
    quizGroupMode: 'javaReview',
    quizTypes: {},
    quizFilters: [],
    quickTags: [
      ['public', '接口public'], ['多态', '多态口诀'], ['BufferedReader', 'I/O末尾'],
      ['Throwable', '异常传播'], ['Runnable', '多线程'], ['哨兵', '哨兵循环']
    ],
    searchPlaceholder: '搜 33 道押题错题与大题代码：public、多态、readLine、Throwable...',
    stoneLabel: (sec) => sec.title || '',
    stoneNum: (sec) => sec.id || '',
    totals: { chapters: 6, sections: 33, labs: 0, templates: 0, quiz: 33, flashcards: 0, sims: 0, cheatCards: 0 },
    defaults: { firstSec: '', firstLab: '', firstTpl: '' },
    loaded: true,
    chapters: [],
    allSections: [],
    deep: {},
    extraPractices: {},
    labs: [],
    templates: [],
    quiz: [],
    flashcards: [],
    cheat: { meta: {}, cards: [] },
    visual: { SIM_LIST: [] }
  },
  {
    id: 'physics',
    name: '大学物理实验',
    shortName: '大物实验',
    brand: '大学物理实验',
    pageTitle: '大学物理实验 · 拾光闯关馆',
    emoji: '🔺',
    accentColor: '#1CB0F6',
    badge: '第2版·12实验',
    mascotName: '小棱',
    desc: '3 大模块 12 必考实验 · 12 台全实验无极仪器 · 258 道真题与思考题',
    unitNoun: '模块',
    sectionNoun: '实验',
    campTab: '公式',
    campNav: '📐 公式营',
    campTitle: '公式实战营',
    labsLabel: '实验公式',
    tplsLabel: '答题模板',
    campTipLabs: '12 篇实验核心公式逐行批注，行内标签直显要点，底部悬浮积木拼词轻松记牢！',
    campTipTpls: '6 套误差合成、改装校准与光学大题万能答题模板，考场稳拿步骤分！',
    labBtnText: '看懂了，去拼公式 →',
    traceBtnText: '看真题推演 ›',
    traceTabLabel: '推演',
    codeCardTag: '核心公式与误差推导',
    codeCopyLabel: '复制公式',
    playSubtitle: '全 12 实验一对一独立可视化仪器 · 60fps 无极调节',
    practiceSubtitle: '按 12 实验 × 全题型精准刷题 · 含课本思考题',
    mockCount: 24,
    dailyGoal: { learn: 1, qs: 12, cards: 10 },
    questLearn: '通关 1 个实验精讲或公式',
    questQs: '刷 12 道实验真题',
    questCards: '复习 10 张闪卡',
    highlightKind: 'physics',
    quizGroupMode: 'physics',
    quizTypes: { mc: '单选', fill: '填空', tf: '判断', short: '简答/计算', think: '课后思考' },
    quizFilters: [
      ['all', '全部'], ['todo', '未做'], ['bad', '做错'],
      ['mc', '单选'], ['fill', '填空'], ['tf', '判断'], ['short', '简答/计算'], ['think', '课后思考']
    ],
    quickTags: [
      ['光杠杆', '光杠杆'], ['李萨如', '李萨如图'], ['惠斯通', '电桥调平'],
      ['牛顿环', '牛顿环'], ['单缝', '单缝衍射'], ['误差限', '误差限']
    ],
    searchPlaceholder: '搜大物实验考点、公式或 258 题：光杠杆、李萨如、牛顿环...',
    stoneLabel: (sec) => sec.shortLabel || sec.title.slice(0, 8),
    stoneNum: (sec) => sec.numStr || sec.id,
    totals: { chapters: 3, sections: 12, labs: 12, templates: 6, quiz: 258, flashcards: 48, sims: 12, cheatCards: 6 },
    defaults: { firstSec: 'exp-01', firstLab: 'lab-01', firstTpl: 'tpl-01' },
    loaded: false,
    chapters: [],
    allSections: [],
    deep: {},
    extraPractices: {},
    labs: [],
    templates: [],
    quiz: [],
    flashcards: [],
    cheat: { meta: {}, cards: [] },
    visual: { SIM_LIST: [] }
  },
  {
    id: 'discrete',
    name: '离散数学',
    shortName: '离散数学',
    brand: '离散数学',
    pageTitle: '离散数学 · 拾光闯关馆',
    emoji: '🦉',
    accentColor: '#5B6EE1',
    badge: '屈婉玲·第2版',
    mascotName: '小离',
    desc: '高教社屈婉玲第2版全 6 篇 19 章 · 8 个互动图形实验 · 100 道课后重点习题',
    unitNoun: '篇',
    sectionNoun: '章',
    campTab: '定理',
    campNav: '🧩 定理营',
    campTitle: '定理演算营',
    labsLabel: '核心演算',
    tplsLabel: '证明模板',
    campTipLabs: '12 篇高频演算与证明步骤拆解，行内批注直指得分点，积木拼词练熟套路！',
    campTipTpls: '6 套主范式、自然推理、哈斯图、群与哈夫曼树考场万能模板！',
    labBtnText: '看懂了，去拼演练 →',
    traceBtnText: '看分步推演 ›',
    traceTabLabel: '推演',
    codeCardTag: '课本经典例题与演算',
    codeCopyLabel: '复制演算',
    playSubtitle: '8 个独立图形实验室 · 文氏图/哈斯图/哈夫曼/Kruskal/着色',
    practiceSubtitle: '屈婉玲第2版全 19 章重点课后习题 · 无判断题 · 附图形解析',
    mockCount: 20,
    dailyGoal: { learn: 1, qs: 10, cards: 10 },
    questLearn: '通关 1 章精讲或核心演算',
    questQs: '刷 10 道课后重点题',
    questCards: '复习 10 张闪卡',
    highlightKind: 'discrete',
    quizGroupMode: 'discrete',
    quizTypes: { mc: '课后单选', fill: '课后填空', short: '课后计算/证明' },
    quizFilters: [
      ['all', '全部'], ['todo', '未做'], ['bad', '做错'],
      ['mc', '课后单选'], ['fill', '课后填空'], ['short', '课后计算/证明']
    ],
    quickTags: [
      ['主析取', '主析取范式'], ['哈斯图', '哈斯图'], ['拉格朗日', '拉格朗日'],
      ['哈夫曼', '哈夫曼树'], ['欧拉公式', '欧拉公式'], ['RSA', 'RSA密码']
    ],
    searchPlaceholder: '搜离散考点、例题或真题：主析取范式、哈斯图、哈夫曼、RSA...',
    stoneLabel: (sec) => sec.shortLabel || sec.title.slice(0, 8),
    stoneNum: (sec) => sec.numStr || sec.id,
    totals: { chapters: 6, sections: 19, labs: 12, templates: 6, quiz: 100, flashcards: 42, sims: 8, cheatCards: 6 },
    defaults: { firstSec: 'dm-1', firstLab: 'dlab-01', firstTpl: 'dtpl-01' },
    loaded: false,
    chapters: [],
    allSections: [],
    deep: {},
    extraPractices: {},
    labs: [],
    templates: [],
    quiz: [],
    flashcards: [],
    cheat: { meta: {}, cards: [] },
    visual: { SIM_LIST: [] }
  }
];

export const SUBJECT_MAP = Object.fromEntries(SUBJECTS.map(s => [s.id, s]));

const pendingLoads = {};

export async function ensureSubjectLoaded(id) {
  const subj = SUBJECT_MAP[id];
  if (!subj || subj.loaded || subj.isWrongbook) return subj;
  if (pendingLoads[id]) return pendingLoads[id];

  pendingLoads[id] = (async () => {
    if (id === 'java') {
      const [ch, dp, ex, lb, tp, qz, ct, vs] = await Promise.all([
        import('./java/data-chapters.js'),
        import('./java/data-deep.js'),
        import('./java/data-practices.js'),
        import('./java/data-labs.js'),
        import('./java/data-templates.js'),
        import('./java/data-quiz.js'),
        import('./java/cheat-data.js'),
        import('./java/visual-labs.js'),
      ]);
      subj.chapters = ch.CHAPTERS;
      subj.allSections = flatten(ch.CHAPTERS);
      subj.deep = dp.DEEP;
      subj.extraPractices = ex.EXTRA_PRACTICES;
      subj.labs = lb.ANNOTATED_LABS;
      subj.templates = tp.CODING_TEMPLATES;
      subj.quiz = qz.QUIZ_QUESTIONS;
      subj.flashcards = qz.FLASHCARDS;
      subj.cheat = { meta: ct.CHEAT_META, cards: ct.CHEAT_CARDS };
      subj.visual = vs;
    } else if (id === 'physics') {
      const [ch, dp, ex, lb, tp, qz, ct, vs] = await Promise.all([
        import('./physics/data-chapters.js'),
        import('./physics/data-deep.js'),
        import('./physics/data-practices.js'),
        import('./physics/data-labs.js'),
        import('./physics/data-templates.js'),
        import('./physics/data-quiz.js'),
        import('./physics/cheat-data.js'),
        import('./physics/visual-labs.js'),
      ]);
      subj.chapters = ch.CHAPTERS;
      subj.allSections = flatten(ch.CHAPTERS);
      subj.deep = dp.DEEP;
      subj.extraPractices = ex.EXTRA_PRACTICES;
      subj.labs = lb.FORMULA_LABS;
      subj.templates = tp.ANSWER_TEMPLATES;
      subj.quiz = qz.QUIZ_QUESTIONS;
      subj.flashcards = qz.FLASHCARDS;
      subj.cheat = { meta: ct.CHEAT_META, cards: ct.CHEAT_CARDS };
      subj.visual = vs;
    } else if (id === 'discrete') {
      const [ch, dp, ex, lb, tp, qz, ct, vs] = await Promise.all([
        import('./discrete/data-chapters.js'),
        import('./discrete/data-deep.js'),
        import('./discrete/data-practices.js'),
        import('./discrete/data-labs.js'),
        import('./discrete/data-templates.js'),
        import('./discrete/data-quiz.js'),
        import('./discrete/cheat-data.js'),
        import('./discrete/visual-labs.js'),
      ]);
      subj.chapters = ch.CHAPTERS;
      subj.allSections = flatten(ch.CHAPTERS);
      subj.deep = dp.DEEP;
      subj.extraPractices = ex.EXTRA_PRACTICES;
      subj.labs = lb.DISCRETE_LABS;
      subj.templates = tp.DISCRETE_TEMPLATES;
      subj.quiz = qz.QUIZ_QUESTIONS;
      subj.flashcards = qz.FLASHCARDS;
      subj.cheat = { meta: ct.CHEAT_META, cards: ct.CHEAT_CARDS };
      subj.visual = vs;
    }
    subj.loaded = true;
    return subj;
  })();

  try {
    return await pendingLoads[id];
  } finally {
    delete pendingLoads[id];
  }
}
