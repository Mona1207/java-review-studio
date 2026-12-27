// ============================================================================
// subjects/index.js — 三科统一注册表（Java 程序设计 / 大学物理实验 / 离散数学）
// ============================================================================
import { CHAPTERS as JAVA_CHAPTERS } from './java/data-chapters.js';
import { DEEP as JAVA_DEEP } from './java/data-deep.js';
import { EXTRA_PRACTICES as JAVA_EXTRA } from './java/data-practices.js';
import { ANNOTATED_LABS as JAVA_LABS } from './java/data-labs.js';
import { CODING_TEMPLATES as JAVA_TPLS } from './java/data-templates.js';
import { QUIZ_QUESTIONS as JAVA_QUIZ, FLASHCARDS as JAVA_CARDS } from './java/data-quiz.js';
import { CHEAT_META as JAVA_CHEAT_META, CHEAT_CARDS as JAVA_CHEAT_CARDS } from './java/cheat-data.js';
import * as JAVA_VISUAL from './java/visual-labs.js';

import { CHAPTERS as PHY_CHAPTERS } from './physics/data-chapters.js';
import { DEEP as PHY_DEEP } from './physics/data-deep.js';
import { EXTRA_PRACTICES as PHY_EXTRA } from './physics/data-practices.js';
import { FORMULA_LABS as PHY_LABS } from './physics/data-labs.js';
import { ANSWER_TEMPLATES as PHY_TPLS } from './physics/data-templates.js';
import { QUIZ_QUESTIONS as PHY_QUIZ, FLASHCARDS as PHY_CARDS } from './physics/data-quiz.js';
import { CHEAT_META as PHY_CHEAT_META, CHEAT_CARDS as PHY_CHEAT_CARDS } from './physics/cheat-data.js';
import * as PHY_VISUAL from './physics/visual-labs.js';

import { CHAPTERS as DM_CHAPTERS } from './discrete/data-chapters.js';
import { DEEP as DM_DEEP } from './discrete/data-deep.js';
import { EXTRA_PRACTICES as DM_EXTRA } from './discrete/data-practices.js';
import { DISCRETE_LABS as DM_LABS } from './discrete/data-labs.js';
import { DISCRETE_TEMPLATES as DM_TPLS } from './discrete/data-templates.js';
import { QUIZ_QUESTIONS as DM_QUIZ, FLASHCARDS as DM_CARDS } from './discrete/data-quiz.js';
import { CHEAT_META as DM_CHEAT_META, CHEAT_CARDS as DM_CHEAT_CARDS } from './discrete/cheat-data.js';
import * as DM_VISUAL from './discrete/visual-labs.js';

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
    brand: 'Java 拾光',
    pageTitle: 'Java 拾光 · 期末轻松闯关复习馆',
    emoji: '☕',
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
    chapters: JAVA_CHAPTERS,
    allSections: flatten(JAVA_CHAPTERS),
    deep: JAVA_DEEP,
    extraPractices: JAVA_EXTRA,
    labs: JAVA_LABS,
    templates: JAVA_TPLS,
    quiz: JAVA_QUIZ,
    flashcards: JAVA_CARDS,
    cheat: { meta: JAVA_CHEAT_META, cards: JAVA_CHEAT_CARDS },
    visual: JAVA_VISUAL
  },
  {
    id: 'javaReview',
    isWrongbook: true,
    name: 'Java复习',
    brand: 'Java复习',
    pageTitle: 'Java复习 · 山西大学押题错题 33 题闯关馆',
    emoji: '🦅',
    badge: '押题33题',
    mascotName: '码小鹰',
    desc: '山西大学三套押题卷 33 道个人错题 + 33 变式 · 多邻国 6 单元闯关与速背红宝书',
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
    brand: '大物实验拾光',
    pageTitle: '大物实验拾光 · 12 实验轻松闯关复习馆',
    emoji: '🔺',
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
    chapters: PHY_CHAPTERS,
    allSections: flatten(PHY_CHAPTERS),
    deep: PHY_DEEP,
    extraPractices: PHY_EXTRA,
    labs: PHY_LABS,
    templates: PHY_TPLS,
    quiz: PHY_QUIZ,
    flashcards: PHY_CARDS,
    cheat: { meta: PHY_CHEAT_META, cards: PHY_CHEAT_CARDS },
    visual: PHY_VISUAL
  },
  {
    id: 'discrete',
    name: '离散数学',
    brand: '离散拾光',
    pageTitle: '离散拾光 · 屈婉玲第2版轻松闯关馆',
    emoji: '🦉',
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
    chapters: DM_CHAPTERS,
    allSections: flatten(DM_CHAPTERS),
    deep: DM_DEEP,
    extraPractices: DM_EXTRA,
    labs: DM_LABS,
    templates: DM_TPLS,
    quiz: DM_QUIZ,
    flashcards: DM_CARDS,
    cheat: { meta: DM_CHEAT_META, cards: DM_CHEAT_CARDS },
    visual: DM_VISUAL
  }
];

export const SUBJECT_MAP = Object.fromEntries(SUBJECTS.map(s => [s.id, s]));
