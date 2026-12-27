// ============================================================================
// core.js — 四科统一状态管理、全站连胜与今日XP口径、进度导入导出、自定义确认弹窗、高亮器与路由
// ============================================================================
import { SUBJECTS, SUBJECT_MAP, ensureSubjectLoaded } from './subjects/index.js';
import {
  getWbSnapshot, restoreWbSnapshot, resetWbAll,
  getWbStore, getWbBankStats, getWbMistakeIds, onWbActivity
} from './wrongbook/storage.js';

export { SUBJECTS, SUBJECT_MAP, ensureSubjectLoaded };

// -------------------- 日期与相对时间工具 --------------------
export function todayStr() {
  const d = new Date();
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}
function yesterdayStr() {
  const d = new Date(Date.now() - 86400000);
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

export function formatRelativeTime(ts) {
  if (!ts) return '未开始';
  const diff = Math.max(0, Date.now() - Number(ts));
  const min = Math.floor(diff / 60000);
  if (min < 1) return '刚刚';
  if (min < 60) return `${min} 分钟前`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr} 小时前`;
  const days = Math.floor(hr / 24);
  if (days === 1) return '昨天';
  if (days < 30) return `${days} 天前`;
  return new Date(ts).toLocaleDateString('zh-CN', { month: 'numeric', day: 'numeric' });
}

// -------------------- 四科统一持久化状态（完全兼容旧版与 SG3: 备份） --------------------
const STORE_KEY = 'shiguang_multi_state_v3';
const LEGACY_JAVA_KEY = 'java_review_studio_state_v2';
const LEGACY_JAVA_V1 = 'java_review_studio_state_v1';
const LEGACY_PHY_KEY = 'physics_lab_review_state_v1';
const UNITS_OPEN_KEY = 'shiguang_units_open_v1';

function emptyBySubj() {
  return { java: 0, javaReview: 0, physics: 0, discrete: 0 };
}

function subjectDefaults(subjId) {
  const subj = SUBJECT_MAP[subjId] || SUBJECTS[0];
  return {
    xp: 0,
    sec: {},
    labCloze: {},
    doneLabs: [],
    tplDone: [],
    tplCloze: {},
    quizAnswers: {},
    qdone: {},
    mistakes: {},
    cards: {},
    daily: { date: todayStr(), learn: 0, qs: 0, cards: 0 },
    activeSectionId: subj.defaults?.firstSec || '',
    activeLabId: subj.defaults?.firstLab || '',
    activeTemplateId: subj.defaults?.firstTpl || '',
    mockHist: []
  };
}

function rootDefaults() {
  return {
    version: 3,
    activeSubject: 'java',
    theme: 'light',
    streak: { days: 0, lastDate: '' },
    dailyXp: { date: todayStr(), bySubj: emptyBySubj() },
    lastStudied: emptyBySubj(),
    subjects: {
      java: subjectDefaults('java'),
      physics: subjectDefaults('physics'),
      discrete: subjectDefaults('discrete')
    }
  };
}

function mergeSubject(subjId, raw) {
  const base = subjectDefaults(subjId);
  if (!raw || typeof raw !== 'object') return base;
  return {
    ...base,
    xp: Number(raw.xp) || 0,
    sec: raw.sec && typeof raw.sec === 'object' ? raw.sec : {},
    labCloze: raw.labCloze && typeof raw.labCloze === 'object' ? raw.labCloze : {},
    doneLabs: Array.isArray(raw.doneLabs) ? raw.doneLabs : [],
    tplDone: Array.isArray(raw.tplDone) ? raw.tplDone : [],
    tplCloze: raw.tplCloze && typeof raw.tplCloze === 'object' ? raw.tplCloze : {},
    quizAnswers: raw.quizAnswers && typeof raw.quizAnswers === 'object' ? raw.quizAnswers : {},
    qdone: raw.qdone && typeof raw.qdone === 'object' ? raw.qdone : {},
    mistakes: raw.mistakes && typeof raw.mistakes === 'object' ? raw.mistakes : {},
    cards: raw.cards && typeof raw.cards === 'object' ? raw.cards : {},
    daily: raw.daily && typeof raw.daily === 'object' ? raw.daily : base.daily,
    activeSectionId: raw.activeSectionId || base.activeSectionId,
    activeLabId: raw.activeLabId || base.activeLabId,
    activeTemplateId: raw.activeTemplateId || base.activeTemplateId,
    mockHist: Array.isArray(raw.mockHist) ? raw.mockHist : []
  };
}

function normalizeDailyXp(raw) {
  const t = todayStr();
  if (!raw || raw.date !== t || !raw.bySubj) {
    return { date: t, bySubj: emptyBySubj() };
  }
  return {
    date: t,
    bySubj: {
      java: Number(raw.bySubj.java) || 0,
      javaReview: Number(raw.bySubj.javaReview) || 0,
      physics: Number(raw.bySubj.physics) || 0,
      discrete: Number(raw.bySubj.discrete) || 0
    }
  };
}

function normalizeLastStudied(raw) {
  if (!raw || typeof raw !== 'object') return emptyBySubj();
  return {
    java: Number(raw.java) || 0,
    javaReview: Number(raw.javaReview) || 0,
    physics: Number(raw.physics) || 0,
    discrete: Number(raw.discrete) || 0
  };
}

function loadRoot() {
  const base = rootDefaults();
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) {
      const p = JSON.parse(raw);
      const loaded = {
        version: 3,
        activeSubject: SUBJECT_MAP[p.activeSubject] ? p.activeSubject : 'java',
        theme: p.theme === 'dark' ? 'dark' : 'light',
        streak: { ...base.streak, ...(p.streak || {}) },
        dailyXp: normalizeDailyXp(p.dailyXp),
        lastStudied: normalizeLastStudied(p.lastStudied),
        subjects: {
          java: mergeSubject('java', p.subjects?.java),
          physics: mergeSubject('physics', p.subjects?.physics),
          discrete: mergeSubject('discrete', p.subjects?.discrete)
        }
      };
      // 若旧版 Java复习 已有今日经验但尚未同步进全站今日 XP，则一次性同步
      const wb = getWbStore();
      if (wb.todayXp > 0 && loaded.dailyXp.bySubj.javaReview === 0) {
        loaded.dailyXp.bySubj.javaReview = wb.todayXp;
        if (loaded.streak.lastDate !== todayStr()) {
          loaded.streak.days = Math.max(loaded.streak.days || 0, wb.streakDays || 1);
          loaded.streak.lastDate = todayStr();
        }
      }
      return loaded;
    }

    // 首次升级：自动无缝迁移旧版 Java / 大物实验本地记录
    const legJava = localStorage.getItem(LEGACY_JAVA_KEY) || localStorage.getItem(LEGACY_JAVA_V1);
    if (legJava) {
      const j = JSON.parse(legJava);
      base.theme = j.theme === 'dark' ? 'dark' : 'light';
      if (j.streak) base.streak = { ...base.streak, ...j.streak };
      base.subjects.java = mergeSubject('java', j);
    }
    const legPhy = localStorage.getItem(LEGACY_PHY_KEY);
    if (legPhy) {
      const ph = JSON.parse(legPhy);
      base.subjects.physics = mergeSubject('physics', ph);
      if ((ph.streak?.days || 0) > base.streak.days) base.streak = { ...base.streak, ...ph.streak };
    }
  } catch (_) { /* ignore */ }
  return base;
}

export const rootState = loadRoot();

const listeners = [];
export function onSave(fn) { listeners.push(fn); }
export function save() {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(rootState)); } catch (_) { /* ignore */ }
  listeners.forEach(fn => fn());
}

// 统一全站学习活跃记录（四科共享唯一连胜口径 + 全站今日 XP + 上次学习时间）
export function recordGlobalActivity(subjId, xpDelta = 0) {
  touchStreak();
  const dx = ensureGlobalDailyXp();
  if (xpDelta > 0 && subjId in dx.bySubj) {
    dx.bySubj[subjId] += xpDelta;
  }
  if (!rootState.lastStudied) rootState.lastStudied = emptyBySubj();
  if (subjId in rootState.lastStudied) {
    rootState.lastStudied[subjId] = Date.now();
  }
  save();
}

onWbActivity((xpDelta) => {
  recordGlobalActivity('javaReview', xpDelta);
});

// -------------------- 单元展开状态记忆（四科统一持久化） --------------------
function readUnitsOpenMap() {
  try {
    const raw = localStorage.getItem(UNITS_OPEN_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch (_) {
    return {};
  }
}
export function getExpandedUnits(subjId, defaultIdx = 0) {
  const map = readUnitsOpenMap();
  if (Array.isArray(map[subjId])) {
    return new Set(map[subjId].map(Number).filter(Number.isFinite));
  }
  return new Set([defaultIdx]);
}
export function saveExpandedUnits(subjId, set) {
  try {
    const map = readUnitsOpenMap();
    map[subjId] = [...set];
    localStorage.setItem(UNITS_OPEN_KEY, JSON.stringify(map));
  } catch (_) { /* ignore */ }
}

// -------------------- 科目访问器 --------------------
export function getSubjectId() { return rootState.activeSubject; }
export function getSubject(id = rootState.activeSubject) { return SUBJECT_MAP[id] || SUBJECTS[0]; }
export function getSubjState(id = rootState.activeSubject) {
  if (!rootState.subjects[id]) rootState.subjects[id] = subjectDefaults(id);
  return rootState.subjects[id];
}
export function setSubject(id) {
  if (!SUBJECT_MAP[id] || rootState.activeSubject === id) return false;
  rootState.activeSubject = id;
  save();
  return true;
}

export function resetCurrentSubject() {
  const id = rootState.activeSubject;
  const dx = ensureGlobalDailyXp();
  if (id in dx.bySubj) dx.bySubj[id] = 0;
  if (rootState.lastStudied && id in rootState.lastStudied) rootState.lastStudied[id] = 0;
  if (id === 'javaReview') {
    resetWbAll();
    save();
    return;
  }
  rootState.subjects[id] = subjectDefaults(id);
  save();
}
export function resetAllProgress() {
  const theme = rootState.theme;
  const activeSubject = rootState.activeSubject;
  Object.assign(rootState, rootDefaults(), { theme, activeSubject });
  try { localStorage.removeItem(UNITS_OPEN_KEY); } catch (_) { /* ignore */ }
  resetWbAll();
  save();
}

// -------------------- 学习进度导出 & 导入（保持 SG3: 完全向后兼容） --------------------
export function exportProgressObject() {
  return {
    app: 'shiguang-review-hub',
    version: 3,
    exportedAt: new Date().toISOString(),
    data: rootState,
    wrongbook: getWbSnapshot()
  };
}

export function exportProgressJson() {
  return JSON.stringify(exportProgressObject(), null, 2);
}

export function exportProgressCode() {
  const json = JSON.stringify(exportProgressObject());
  const bytes = new TextEncoder().encode(json);
  let bin = '';
  bytes.forEach(b => { bin += String.fromCharCode(b); });
  return 'SG3:' + btoa(bin);
}

export function parseProgressBackup(rawText) {
  const txt = String(rawText || '').trim();
  if (!txt) return { ok: false, error: '请输入进度口令或选择导出的 JSON 文件' };
  let parsed;
  try {
    if (txt.startsWith('SG3:')) {
      const bin = atob(txt.slice(4).replace(/\s+/g, ''));
      const bytes = Uint8Array.from(bin, ch => ch.charCodeAt(0));
      parsed = JSON.parse(new TextDecoder().decode(bytes));
    } else {
      parsed = JSON.parse(txt);
    }
  } catch (_) {
    return { ok: false, error: '格式解析失败：请确认粘贴的是完整的 JSON 或 SG3: 进度口令' };
  }

  let nextRoot = null;
  let nextWb = null;
  if (parsed && parsed.app === 'shiguang-review-hub' && parsed.data && parsed.data.subjects) {
    nextRoot = parsed.data;
    if (parsed.wrongbook) nextWb = parsed.wrongbook;
  } else if (parsed && parsed.subjects && (parsed.subjects.java || parsed.subjects.physics || parsed.subjects.discrete)) {
    nextRoot = parsed;
    if (parsed.wrongbook) nextWb = parsed.wrongbook;
  } else if (parsed && (parsed.sec || parsed.quizAnswers || parsed.xp !== undefined)) {
    nextRoot = {
      ...rootState,
      subjects: { ...rootState.subjects, [rootState.activeSubject]: parsed }
    };
  }
  if (!nextRoot) return { ok: false, error: '未识别到有效的拾光复习进度数据' };

  const normalized = {
    version: 3,
    activeSubject: SUBJECT_MAP[nextRoot.activeSubject] ? nextRoot.activeSubject : rootState.activeSubject,
    theme: nextRoot.theme === 'dark' ? 'dark' : nextRoot.theme === 'light' ? 'light' : rootState.theme,
    streak: { days: Number(nextRoot.streak?.days) || 0, lastDate: String(nextRoot.streak?.lastDate || '') },
    dailyXp: normalizeDailyXp(nextRoot.dailyXp),
    lastStudied: normalizeLastStudied(nextRoot.lastStudied),
    subjects: {
      java: mergeSubject('java', nextRoot.subjects?.java),
      physics: mergeSubject('physics', nextRoot.subjects?.physics),
      discrete: mergeSubject('discrete', nextRoot.subjects?.discrete)
    },
    _wrongbook: nextWb
  };

  const summary = SUBJECTS.filter(s => !s.isWrongbook).map(s => {
    const st = normalized.subjects[s.id];
    const doneQ = Object.keys(st.quizAnswers).length + Object.keys(st.qdone).length;
    return `${s.name}：${st.xp} XP · ${doneQ} 题`;
  });
  if (nextWb && nextWb.records?.original) {
    const wbOk = Object.values(nextWb.records.original).filter(r => r && r.status === 'correct').length;
    summary.push(`Java复习：${nextWb.xp || 0} XP · 已掌握 ${wbOk}/33 题`);
  }
  return { ok: true, data: normalized, summary };
}

export function applyProgressBackup(normalized) {
  const { _wrongbook, ...rest } = normalized;
  Object.assign(rootState, rest);
  if (_wrongbook) restoreWbSnapshot(_wrongbook);
  save();
}

// -------------------- 每日目标 / 全站连胜 / 全站今日 XP --------------------
function ensureDaily(id = rootState.activeSubject) {
  const s = getSubjState(id);
  const t = todayStr();
  if (!s.daily || s.daily.date !== t) s.daily = { date: t, learn: 0, qs: 0, cards: 0 };
  return s.daily;
}
export function getDaily(id = rootState.activeSubject) { return ensureDaily(id); }

function ensureGlobalDailyXp() {
  const t = todayStr();
  if (!rootState.dailyXp || rootState.dailyXp.date !== t || !rootState.dailyXp.bySubj) {
    rootState.dailyXp = { date: t, bySubj: emptyBySubj() };
  }
  return rootState.dailyXp;
}
export function getTodayXpBySubj() {
  return { ...ensureGlobalDailyXp().bySubj };
}
export function getTotalTodayXp() {
  const by = ensureGlobalDailyXp().bySubj;
  return Object.values(by).reduce((sum, v) => sum + (Number(v) || 0), 0);
}
export function getLastStudied(subjId) {
  return Number(rootState.lastStudied?.[subjId]) || 0;
}

function touchStreak() {
  const t = todayStr();
  if (!rootState.streak) rootState.streak = { days: 0, lastDate: '' };
  if (rootState.streak.lastDate === t) return;
  rootState.streak.days = rootState.streak.lastDate === yesterdayStr() ? rootState.streak.days + 1 : 1;
  rootState.streak.lastDate = t;
}
export function getStreakDays() {
  if (!rootState.streak || !rootState.streak.lastDate) return 0;
  const ok = rootState.streak.lastDate === todayStr() || rootState.streak.lastDate === yesterdayStr();
  return ok ? rootState.streak.days : 0;
}
export function addXp(n, id = rootState.activeSubject) {
  const s = getSubjState(id);
  s.xp = (s.xp || 0) + n;
  touchStreak();
  const dx = ensureGlobalDailyXp();
  if (n > 0 && id in dx.bySubj) dx.bySubj[id] += n;
  if (!rootState.lastStudied) rootState.lastStudied = emptyBySubj();
  if (id in rootState.lastStudied) rootState.lastStudied[id] = Date.now();
}
export function bumpDaily(kind, n = 1, id = rootState.activeSubject) {
  const d = ensureDaily(id);
  d[kind] = (d[kind] || 0) + n;
  touchStreak();
  if (!rootState.lastStudied) rootState.lastStudied = emptyBySubj();
  if (id in rootState.lastStudied) rootState.lastStudied[id] = Date.now();
}
export function totalGlobalXp() {
  return SUBJECTS.reduce((sum, s) => sum + (overallStats(s.id).xp || 0), 0);
}

// -------------------- 小节掌握度 --------------------
export function sectionPractices(sec, subjId = rootState.activeSubject) {
  const subj = getSubject(subjId);
  const list = [];
  if (sec?.practice) list.push(sec.practice);
  const extra = subj.extraPractices[sec?.id];
  if (Array.isArray(extra)) list.push(...extra);
  return list;
}
export function secState(id, subjId = rootState.activeSubject) {
  const st = getSubjState(subjId);
  if (!st.sec[id]) st.sec[id] = { v: 0, p: 0, ps: [], r: [false, false] };
  const s = st.sec[id];
  if (!Array.isArray(s.r)) s.r = [false, false];
  if (!Array.isArray(s.ps)) s.ps = [];
  return s;
}
export function secPracticeProgress(id, subjId = rootState.activeSubject) {
  const subj = getSubject(subjId);
  const sec = subj.allSections.find(x => x.id === id);
  const total = sec ? sectionPractices(sec, subjId).length : 1;
  const s = getSubjState(subjId).sec[id];
  if (!s) return { done: 0, total };
  if (Array.isArray(s.ps) && s.ps.length) {
    return { done: s.ps.slice(0, total).filter(Boolean).length, total };
  }
  return { done: s.p === 1 ? total : 0, total };
}
export function secSteps(id, subjId = rootState.activeSubject) {
  const s = getSubjState(subjId).sec[id] || { v: 0, p: 0, ps: [], r: [false, false] };
  const pr = secPracticeProgress(id, subjId);
  return { read: !!s.v, practice: s.p === 1 || (pr.total > 0 && pr.done >= pr.total), recall: !!(s.r && s.r[0] && s.r[1]) };
}
export function isSecMastered(id, subjId = rootState.activeSubject) {
  const st = secSteps(id, subjId);
  return st.practice && st.recall;
}
export function chapterProgress(ch, subjId = rootState.activeSubject) {
  const done = ch.sections.filter(s => isSecMastered(s.id, subjId)).length;
  return { done, total: ch.sections.length };
}
export function firstUnmastered(subjId = rootState.activeSubject) {
  const secs = getSubject(subjId).allSections;
  return secs.find(s => !isSecMastered(s.id, subjId)) || secs[0];
}

// -------------------- 科目统计（全站统一连胜口径 + 兼容懒加载未载入科目） --------------------
export function overallStats(subjId = rootState.activeSubject) {
  const globalStreak = getStreakDays();
  if (subjId === 'javaReview') {
    const wb = getWbStore();
    const orig = getWbBankStats('original');
    const pct = orig.total ? Math.round((orig.correct / orig.total) * 100) : 0;
    return {
      secM: orig.correct, secT: orig.total,
      labM: 0, labT: 0,
      tplM: 0, tplT: 0,
      mastered: orig.correct, total: orig.total,
      qOk: orig.correct, qT: orig.total,
      pct,
      xp: wb.xp || 0,
      streak: globalStreak,
      mistakes: getWbMistakeIds().length,
      due: 0
    };
  }
  const subj = getSubject(subjId);
  const st = getSubjState(subjId);
  const loaded = !!subj.loaded;
  const secT = loaded ? subj.allSections.length : (subj.totals?.sections || 0);
  const labT = loaded ? subj.labs.length : (subj.totals?.labs || 0);
  const tplT = loaded ? subj.templates.length : (subj.totals?.templates || 0);
  const qT = loaded ? subj.quiz.length : (subj.totals?.quiz || 0);

  const secM = loaded
    ? subj.allSections.filter(s => isSecMastered(s.id, subjId)).length
    : Object.values(st.sec).filter(s => s && s.p === 1 && s.r && s.r[0] && s.r[1]).length;
  const labM = st.doneLabs.length;
  const tplM = st.tplDone.length;
  const total = secT + labT + tplT;
  const mastered = Math.min(total, secM + labM + tplM);
  const pct = total ? Math.round((mastered / total) * 100) : 0;
  const qOk = loaded
    ? subj.quiz.filter(q => qStatus(q, subjId) === 'ok').length
    : Object.values(st.qdone).filter(v => v === 1).length;

  return {
    secM, secT,
    labM, labT,
    tplM, tplT,
    mastered, total,
    qOk, qT,
    pct,
    xp: st.xp || 0,
    streak: globalStreak,
    mistakes: Object.keys(st.mistakes).length,
    due: loaded ? dueCards(subjId).length : 0
  };
}

// -------------------- 题目状态 / 错题 --------------------
export function qStatus(q, subjId = rootState.activeSubject) {
  const st = getSubjState(subjId);
  if (q.type === 'tf' || q.type === 'mc') {
    if (!(q.id in st.quizAnswers)) return null;
    return st.quizAnswers[q.id] === q.answer ? 'ok' : 'bad';
  }
  const v = st.qdone[q.id];
  return v === 1 ? 'ok' : v === 2 ? 'bad' : null;
}
export function recordResult(q, correct, subjId = rootState.activeSubject) {
  const st = getSubjState(subjId);
  if (!correct) st.mistakes[q.id] = 0;
  else {
    addXp(5, subjId);
    if (q.id in st.mistakes) {
      st.mistakes[q.id] += 1;
      if (st.mistakes[q.id] >= 2) delete st.mistakes[q.id];
    }
  }
  bumpDaily('qs', 1, subjId);
  save();
}
export function answerQuestion(q, correct, chosen, subjId = rootState.activeSubject) {
  const st = getSubjState(subjId);
  if (q.type === 'tf' || q.type === 'mc') st.quizAnswers[q.id] = chosen;
  else st.qdone[q.id] = correct ? 1 : 2;
  recordResult(q, correct, subjId);
}
export function resetQuestion(q, subjId = rootState.activeSubject) {
  const st = getSubjState(subjId);
  delete st.quizAnswers[q.id];
  delete st.qdone[q.id];
  save();
}
export function mistakeQuestions(subjId = rootState.activeSubject) {
  const st = getSubjState(subjId);
  return getSubject(subjId).quiz.filter(q => q.id in st.mistakes);
}

// -------------------- 间隔复习闪卡（莱特纳盒子） --------------------
const INTERVALS = [0, 1, 2, 4, 7];
export function cardDue(i, subjId = rootState.activeSubject) {
  const c = getSubjState(subjId).cards[i];
  return !c || c.due <= Date.now();
}
export function dueCards(subjId = rootState.activeSubject) {
  return getSubject(subjId).flashcards.map((_, i) => i).filter(i => cardDue(i, subjId));
}
export function rateCard(i, ok, subjId = rootState.activeSubject) {
  const st = getSubjState(subjId);
  const c = st.cards[i] || { box: 0, due: 0 };
  c.box = ok ? Math.min(c.box + 1, INTERVALS.length - 1) : 0;
  c.due = ok ? Date.now() + INTERVALS[c.box] * 86400000 : Date.now();
  st.cards[i] = c;
  if (ok) addXp(3, subjId);
  bumpDaily('cards', 1, subjId);
  save();
}
export function cardBox(i, subjId = rootState.activeSubject) { return getSubjState(subjId).cards[i]?.box || 0; }

// -------------------- 积木拼词干扰项生成器 --------------------
const TRAPS_BY_SUBJECT = {
  java: [
    [/\.length\(\)/, '.length'], [/\.length\b(?!\()/, '.length()'], [/\.size\(\)/, '.length'],
    [/sc\.nextLine\(\)/, 'sc.next()'], [/sc\.next\(\)/, 'sc.nextLine()'],
    [/<=/, '<'], [/(?<![=!<>])<(?!=)/, '<='], [/>=/, '>'], [/!=/, '=='], [/==/, '='],
    [/\bprivate\b/, 'public'], [/\bpublic\b/, 'private'], [/\bextends\b/, 'implements'], [/\bimplements\b/, 'extends'],
    [/\bthrow\b/, 'throws'], [/\bthrows\b/, 'throw'], [/\bstart\(\)/, 'run()'],
    [/n % 10/, 'n / 10'], [/arr\[0\]/, '0'], [/\[j\]\[i\]/, '[i][j]'], [/\[cols\]\[rows\]/, '[rows][cols]']
  ],
  physics: [
    [/6πηrv/, '3πηrv'], [/d²\(ρ−ρ0\)g\/\(18v\)/, 'd²(ρ−ρ0)g/(9v)'], [/4π²l\/T²/, '2π²l/T²'],
    [/2D\/b/, 'D/b'], [/a%×量程/, 'a%×读数'], [/a%×读数/, 'a%×量程'], [/Upp\/\(2√2\)/, 'Upp/√2'],
    [/Tx = n·Ty/, 'Ty = n·Tx'], [/fy\/fx = Nx\/Ny/, 'fy/fx = Ny/Nx'],
    [/先按 B 后按 G/, '先按 G 后按 B'], [/先松 G 后松 B/, '先松 B 后松 G'],
    [/Ig·Rg\/\(I−Ig\)/, 'Ig·Rg/I'], [/U\/Ig − Rg/, 'U/Ig + Rg'],
    [/\(D²−d²\)\/\(4D\)/, '(D²+d²)/(4D)'], [/180° − φ/, 'φ / 2'],
    [/双游标消除偏心差/, '双游标消除视差'], [/a·sinφ = kλ/, 'a·sinφ = (2k+1)λ/2'], [/2λf\/a/, 'λf/a']
  ],
  discrete: [
    [/¬p ∨ q/, 'p ∧ ¬q'], [/q ∨ ¬q/, 'q ∧ ¬q'], [/∑\(([^)]+)\)/, '∏($1)'], [/∏\(([^)]+)\)/, '∑($1)'],
    [/先用 EI/, '先用 UI'], [/再用 UI/, '再用 EI'], [/∃x\(/, '∀x('], [/∀x\(/, '∃x('],
    [/lcm\(6,8\)/, '6×8'], [/最大元 = 6/, '最大元 = 12'], [/无最小元/, '最小元 = 2'], [/GLB = 1/, '无下确界'],
    [/n \/ gcd\(n, k\)/, 'n / k'], [/有补分配格/, '有界分配格'], [/M₅/, 'K₅'],
    [/\(A \+ B·n\) · 2ⁿ/, '(A + B) · 2ⁿ'], [/m ≤ 3n − 6/, 'm ≤ 2n − 4'], [/m ≤ 2n − 4/, 'm ≤ 3n − 6'],
    [/n − m \+ r = 2/, 'n + m − r = 2'], [/p\(G − V₁\) > \|V₁\|/, 'p(G − V₁) ≤ |V₁|'],
    [/a ∗ b⁻¹ ∈ H/, 'a ∗ b ∈ H'], [/φ\(n\)/, 'n − 1'], [/在全集 A 找/, '只在 B 内找']
  ]
};

const FALLBACKS_BY_SUBJECT = {
  java: ['arr.length()', 'sc.next();', 'public void', 'return null;', 'i <= arr.length', 'break;'],
  physics: ['a% × 读数', '2π√(l/g)', 'D / (2b)', '先 G 后 B', '消除视差', 'a·sinφ = (2k+1)λ/2'],
  discrete: ['p ∧ ¬q', '∀x(F(x)∧G(x))', 'st(R)', 'm ≤ 3n − 4', 'n − m + r = 1', 'C(n, r)']
};

export function makeCodeChoices(answer, pool = [], subjId = rootState.activeSubject) {
  const traps = TRAPS_BY_SUBJECT[subjId] || TRAPS_BY_SUBJECT.java;
  const fallbacks = FALLBACKS_BY_SUBJECT[subjId] || FALLBACKS_BY_SUBJECT.java;
  const seen = new Set([norm(answer)]);
  const out = [answer];
  const tryAdd = (cand) => {
    if (!cand || out.length >= 4) return;
    const k = norm(cand);
    if (!k || seen.has(k)) return;
    seen.add(k);
    out.push(cand);
  };
  for (const [re, rep] of traps) {
    if (re.test(answer)) {
      tryAdd(answer.replace(re, rep));
      if (out.length >= 3) break;
    }
  }
  for (const p of shuffle(pool)) tryAdd(p);
  for (const f of shuffle(fallbacks)) tryAdd(f);
  return shuffle(out);
}

// -------------------- 路由 --------------------
export const ROUTES = ['hub', 'chapters', 'labs', 'playground', 'templates', 'quiz', 'cheatsheet', 'toolbox'];
export function getRoute() {
  const hash = (location.hash || '#hub').replace(/^#\/?/, '');
  const i = hash.indexOf(':');
  const route = i < 0 ? hash : hash.slice(0, i);
  const param = i < 0 ? '' : hash.slice(i + 1);
  return { route: ROUTES.includes(route) ? route : 'hub', param };
}
export function hashOf(route, param) { return param ? `#${route}:${param}` : `#${route}`; }
export function navigate(route, param) {
  const h = hashOf(route, param);
  if (location.hash === h) window.dispatchEvent(new HashChangeEvent('hashchange'));
  else location.hash = h;
}
export function replaceTo(h) {
  if (location.hash === h) window.dispatchEvent(new HashChangeEvent('hashchange'));
  else location.replace(h);
}
export const nav = { stack: [] };
export function goUp(target) {
  if (nav.stack.length > 0) history.back();
  else replaceTo(target);
}

// -------------------- 语法与公式高亮器（支持 Java / 大物 / 离散） --------------------
export function escapeHtml(str) {
  return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

const JAVA_RE = /(\/\/[^\n]*|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|@[A-Za-z_]\w*|\b(?:public|private|protected|class|interface|abstract|extends|implements|static|final|void|int|double|float|long|short|byte|char|boolean|if|else|switch|case|default|for|while|do|break|continue|return|new|this|super|try|catch|finally|throw|throws|import|package|synchronized|volatile|instanceof|true|false|null)\b|\b(?:String|System|Scanner|Random|Math|Object|Integer|Double|Character|List|Set|Map|ArrayList|HashSet|TreeSet|HashMap|Hashtable|Iterator|Arrays|Path|Paths|Files|StandardCharsets|BufferedReader|BufferedWriter|FileReader|FileWriter|FileInputStream|FileOutputStream|DataInputStream|DataOutputStream|InputStreamReader|RandomAccessFile|Exception|IOException|EOFException|InterruptedException|ArithmeticException|ArrayIndexOutOfBoundsException|Thread|Runnable|JFrame|JButton|ActionListener|ActionEvent)\b|\b\d+(?:\.\d+)?[fFlL]?\b)/g;

const PHY_RE = /(\/\/[^\n]*|#[^\n]*|【[^】]+】|[ηρλφγδθπΩμΔ∂√±×÷≪≫∝≈≤≥]+|\b(?:Re|Upp|Rs|Rv|Rg|Ig|Rx|R0|R1|R2|RA|RV|Tx|Ty|fx|fy|Nx|Ny|Dm|Dn|uA|uB|sin|cos|tan)\b|\b\d+(?:\.\d+)?(?:%|°|nm|mm|cm|m|ms|s|Hz|kHz|V|mV|μA|mA|Ω|kΩ|MΩ|kg|g)?\b)/g;

const DM_RE = /(\/\/[^\n]*|【[^】]+】|[¬∧∨→↔⇔⇒⊢∀∃∈∉⊆⊂∪∩⊕∅×◦∗≼≤≥≡≠∑∏⌊⌋⌈⌉φαβδχπ□]+|\b(?:PDNF|PCNF|WPL|LUB|GLB|CRT|RSA|MP|MT|DS|HS|CP|UI|UG|EI|EG|gcd|lcm|mod|deg)\b|\b\d+(?:\.\d+)?\b)/g;

export function highlightJava(code) {
  let out = '', last = 0, m;
  JAVA_RE.lastIndex = 0;
  while ((m = JAVA_RE.exec(code)) !== null) {
    out += escapeHtml(code.slice(last, m.index));
    const tok = m[0];
    let cls;
    if (tok.startsWith('//') || tok.startsWith('/*')) cls = 'syn-comment';
    else if (tok.startsWith('"') || tok.startsWith("'")) cls = 'syn-str';
    else if (tok.startsWith('@')) cls = 'syn-annot';
    else if (/^\d/.test(tok)) cls = 'syn-num';
    else if (/^[A-Z]/.test(tok)) cls = 'syn-type';
    else cls = 'syn-kw';
    out += `<span class="${cls}">${escapeHtml(tok)}</span>`;
    last = m.index + tok.length;
  }
  return out + escapeHtml(code.slice(last));
}

export function highlightFormula(text, kind = 'physics') {
  const RE = kind === 'discrete' ? DM_RE : PHY_RE;
  let out = '', last = 0, m;
  RE.lastIndex = 0;
  while ((m = RE.exec(text)) !== null) {
    out += escapeHtml(text.slice(last, m.index));
    const tok = m[0];
    let cls;
    if (tok.startsWith('//') || tok.startsWith('#')) cls = 'syn-comment';
    else if (tok.startsWith('【')) cls = 'syn-cond';
    else if (/^\d/.test(tok)) cls = 'syn-num';
    else if (/^[A-Za-z]/.test(tok)) cls = 'syn-kw';
    else cls = 'syn-sym';
    out += `<span class="${cls}">${escapeHtml(tok)}</span>`;
    last = m.index + tok.length;
  }
  return out + escapeHtml(text.slice(last));
}

export function highlightContent(text, kind = getSubject().highlightKind) {
  if (kind === 'java') return highlightJava(text);
  return highlightFormula(text, kind);
}

// -------------------- 响应式智能表格 --------------------
function stripTags(html) {
  return String(html).replace(/<[^>]+>/g, '').trim();
}

export function renderSmartTable(table, opts = {}) {
  if (!table || !table.headers || !table.rows) return '';
  const isMatrix = !!opts.matrix;
  const useCards = !isMatrix && table.headers.length >= 3;
  const labels = table.headers.map(stripTags);

  return `
    <div class="table-wrap ${useCards ? 'rtable-card-wrap' : 'rtable-matrix-wrap'}">
      <table class="ref-table ${useCards ? 'rtable-cards' : 'rtable-matrix'}">
        <thead><tr>${table.headers.map(h => `<th>${h}</th>`).join('')}</tr></thead>
        <tbody>
          ${table.rows.map(r => `<tr>${r.map((c, ci) =>
            `<td data-label="${escapeHtml(labels[ci] || '')}" class="${ci === 0 ? 'rt-key' : ''}"><span class="rt-val">${c}</span></td>`).join('')}</tr>`).join('')}
        </tbody>
      </table>
    </div>`;
}

// -------------------- 自定义二次确认弹窗（替代浏览器原生 confirm） --------------------
export function showConfirmModal({
  title = '确认操作',
  desc = '',
  confirmText = '确认',
  cancelText = '取消',
  danger = false
} = {}) {
  return new Promise((resolve) => {
    const modal = document.getElementById('confirm-modal');
    if (!modal) {
      resolve(window.confirm(desc || title));
      return;
    }
    const prevFocus = document.activeElement;
    modal.innerHTML = `
      <div class="confirm-sheet">
        <h3 class="confirm-title" id="confirm-modal-title">${escapeHtml(title)}</h3>
        <p class="confirm-desc" id="confirm-modal-desc">${escapeHtml(desc)}</p>
        <div class="confirm-actions">
          <button type="button" class="duo-btn duo-ghost btn-sm flex1" data-cm-cancel>${escapeHtml(cancelText)}</button>
          <button type="button" class="duo-btn ${danger ? 'duo-coral' : 'duo-accent'} btn-sm flex1" data-cm-ok>${escapeHtml(confirmText)}</button>
        </div>
      </div>`;
    modal.hidden = false;

    const finish = (val) => {
      modal.hidden = true;
      modal.innerHTML = '';
      document.removeEventListener('keydown', onKey);
      if (prevFocus && typeof prevFocus.focus === 'function') prevFocus.focus();
      resolve(val);
    };
    const onKey = (e) => {
      if (e.key === 'Escape') { e.preventDefault(); finish(false); }
    };
    modal.querySelector('[data-cm-cancel]').onclick = () => finish(false);
    modal.querySelector('[data-cm-ok]').onclick = () => finish(true);
    modal.onclick = (e) => { if (e.target === modal) finish(false); };
    document.addEventListener('keydown', onKey);
    setTimeout(() => {
      const targetBtn = danger ? modal.querySelector('[data-cm-cancel]') : modal.querySelector('[data-cm-ok]');
      targetBtn?.focus();
    }, 20);
  });
}

// -------------------- Toast（单条合并，不遮挡顶部） / Copy / Tag / Utils --------------------
let toastTimer = null;
export function showToast(msg) {
  const region = document.getElementById('toast-region');
  if (!region) return;
  if (toastTimer) clearTimeout(toastTimer);
  region.innerHTML = '';
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = msg;
  region.appendChild(el);
  toastTimer = setTimeout(() => { el.remove(); toastTimer = null; }, 2200);
}

export function copyText(text, label = '已复制到剪贴板') {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(() => showToast(label)).catch(() => showToast('复制失败，请长按手动复制'));
  } else {
    const ta = document.createElement('textarea');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); showToast(label); } catch (_) { showToast('复制失败，请长按手动复制'); }
    ta.remove();
  }
}

export function tagHtml(tag) {
  if (tag === '必考') return '<span class="tag tag-red">必考</span>';
  if (tag === '必备' || tag === '大题' || tag === '高频') return `<span class="tag tag-blue">${escapeHtml(tag)}</span>`;
  if (tag === '拓展' || tag === '证明' || tag === '压轴') return `<span class="tag tag-gold">${escapeHtml(tag)}</span>`;
  return `<span class="tag tag-green">${escapeHtml(tag)}</span>`;
}

export function norm(s) {
  return String(s).trim().toLowerCase()
    .replace(/\s+/g, '')
    .replace(/[，、；：]/g, ',')
    .replace(/[（]/g, '(').replace(/[）]/g, ')')
    .replace(/[−–—]/g, '-');
}

export function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function ring(pct, size = 84, stroke = 8) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" aria-hidden="true">
    <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="var(--line)" stroke-width="${stroke}"/>
    <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="var(--accent)" stroke-width="${stroke}" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - pct / 100)}"/>
  </svg>`;
}
