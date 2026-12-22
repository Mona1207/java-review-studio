// ============================================================================
// core.js — 数据、状态、XP/连胜、掌握度判定、积木干扰项、间隔复习与路由
// ============================================================================
import { CHAPTERS } from './data-chapters.js';
import { ANNOTATED_LABS } from './data-labs.js';
import { CODING_TEMPLATES } from './data-templates.js';
import { QUIZ_QUESTIONS, FLASHCARDS } from './data-quiz.js';
import { DEEP } from './data-deep.js';
import { EXTRA_PRACTICES } from './data-practices.js';

export { CHAPTERS, ANNOTATED_LABS, CODING_TEMPLATES, QUIZ_QUESTIONS, FLASHCARDS, DEEP, EXTRA_PRACTICES };

export const ALL_SECTIONS = CHAPTERS.flatMap(ch => ch.sections.map(sec => ({ ...sec, chapter: ch })));
export const DAILY_GOAL = { learn: 1, qs: 10, cards: 10 };

export function sectionPractices(sec) {
  const list = [];
  if (sec?.practice) list.push(sec.practice);
  const extra = EXTRA_PRACTICES[sec?.id];
  if (Array.isArray(extra)) list.push(...extra);
  return list;
}

// -------------------- 持久化状态（兼容 v1 / v2） --------------------
const KEY = 'java_review_studio_state_v2';
const OLD_KEY = 'java_review_studio_state_v1';

export function todayStr() {
  const d = new Date();
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}
function yesterdayStr() {
  const d = new Date(Date.now() - 86400000);
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

function defaults() {
  return {
    theme: 'light',
    xp: 0,
    streak: { days: 0, lastDate: '' },
    sec: {},            // { '1.1': { v:1, p:0|1|2, ps:[bool,...], r:[bool,bool] } }
    labCloze: {},       // { 'lab-1.1': [lineIdx,...] }
    doneLabs: [],
    tplDone: [],
    tplCloze: {},       // { 'tpl-01': [blankIdx,...] }
    quizAnswers: {},    // tf: boolean / mc: index
    qdone: {},          // { id: 1|2 }
    mistakes: {},       // { id: 连续答对次数 }
    cards: {},          // { idx: { box, due } }
    daily: { date: todayStr(), learn: 0, qs: 0, cards: 0 },
    last: null,
    activeSectionId: '1.1',
    activeLabId: 'lab-1.1',
    activeTemplateId: 'tpl-01',
    mockHist: []
  };
}

function load() {
  const base = defaults();
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return { ...base, ...parsed, streak: { ...base.streak, ...(parsed.streak || {}) } };
    }
    const old = localStorage.getItem(OLD_KEY);
    if (old) {
      const o = JSON.parse(old);
      base.theme = o.theme || 'light';
      base.quizAnswers = o.quizAnswers || {};
      if (Array.isArray(o.mistakes)) o.mistakes.forEach(id => { base.mistakes[id] = 0; });
    }
  } catch (_) { /* ignore */ }
  return base;
}

export const state = load();
const listeners = [];
export function onSave(fn) { listeners.push(fn); }
export function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (_) { /* ignore */ }
  listeners.forEach(fn => fn());
}
export function resetProgress() {
  const theme = state.theme;
  Object.keys(state).forEach(k => delete state[k]);
  Object.assign(state, defaults(), { theme });
  save();
}

function ensureDaily() {
  const t = todayStr();
  if (!state.daily || state.daily.date !== t) state.daily = { date: t, learn: 0, qs: 0, cards: 0 };
  return state.daily;
}
export function getDaily() { return ensureDaily(); }

function touchStreak() {
  const t = todayStr();
  if (!state.streak) state.streak = { days: 0, lastDate: '' };
  if (state.streak.lastDate === t) return;
  state.streak.days = state.streak.lastDate === yesterdayStr() ? state.streak.days + 1 : 1;
  state.streak.lastDate = t;
}
export function getStreakDays() {
  if (!state.streak || !state.streak.lastDate) return 0;
  const ok = state.streak.lastDate === todayStr() || state.streak.lastDate === yesterdayStr();
  return ok ? state.streak.days : 0;
}
export function addXp(n) {
  state.xp = (state.xp || 0) + n;
  touchStreak();
}
export function bumpDaily(kind, n = 1) {
  const d = ensureDaily();
  d[kind] = (d[kind] || 0) + n;
  touchStreak();
}

// -------------------- 小节掌握度 --------------------
export function secState(id) {
  if (!state.sec[id]) state.sec[id] = { v: 0, p: 0, ps: [], r: [false, false] };
  const s = state.sec[id];
  if (!Array.isArray(s.r)) s.r = [false, false];
  if (!Array.isArray(s.ps)) s.ps = [];
  return s;
}
export function secPracticeProgress(id) {
  const sec = ALL_SECTIONS.find(x => x.id === id);
  const total = sec ? sectionPractices(sec).length : 1;
  const s = state.sec[id];
  if (!s) return { done: 0, total };
  if (Array.isArray(s.ps) && s.ps.length) {
    const done = s.ps.slice(0, total).filter(Boolean).length;
    return { done, total };
  }
  return { done: s.p === 1 ? total : 0, total };
}
export function secSteps(id) {
  const s = state.sec[id] || { v: 0, p: 0, ps: [], r: [false, false] };
  const pr = secPracticeProgress(id);
  return { read: !!s.v, practice: s.p === 1 || (pr.total > 0 && pr.done >= pr.total), recall: !!(s.r && s.r[0] && s.r[1]) };
}
export function isSecMastered(id) {
  const st = secSteps(id);
  return st.practice && st.recall;
}
export function chapterProgress(ch) {
  const done = ch.sections.filter(s => isSecMastered(s.id)).length;
  return { done, total: ch.sections.length };
}
export function firstUnmastered() {
  return ALL_SECTIONS.find(s => !isSecMastered(s.id)) || ALL_SECTIONS[0];
}

// -------------------- 总进度 --------------------
export function overallStats() {
  const secM = ALL_SECTIONS.filter(s => isSecMastered(s.id)).length;
  const labM = state.doneLabs.length;
  const tplM = state.tplDone.length;
  const total = ALL_SECTIONS.length + ANNOTATED_LABS.length + CODING_TEMPLATES.length;
  const mastered = secM + labM + tplM;
  const pct = Math.round((mastered / total) * 100);
  const qOk = QUIZ_QUESTIONS.filter(q => qStatus(q) === 'ok').length;
  return {
    secM, secT: ALL_SECTIONS.length,
    labM, labT: ANNOTATED_LABS.length,
    tplM, tplT: CODING_TEMPLATES.length,
    mastered, total,
    qOk, qT: QUIZ_QUESTIONS.length,
    pct,
    xp: state.xp || 0,
    streak: getStreakDays(),
    mistakes: Object.keys(state.mistakes).length,
    due: dueCards().length
  };
}

// -------------------- 题目状态 / 错题 --------------------
export function qStatus(q) {
  if (q.type === 'tf' || q.type === 'mc') {
    if (!(q.id in state.quizAnswers)) return null;
    return state.quizAnswers[q.id] === q.answer ? 'ok' : 'bad';
  }
  const v = state.qdone[q.id];
  return v === 1 ? 'ok' : v === 2 ? 'bad' : null;
}
export function recordResult(q, correct) {
  if (!correct) state.mistakes[q.id] = 0;
  else {
    addXp(5);
    if (q.id in state.mistakes) {
      state.mistakes[q.id] += 1;
      if (state.mistakes[q.id] >= 2) delete state.mistakes[q.id];
    }
  }
  bumpDaily('qs');
  save();
}
export function answerQuestion(q, correct, chosen) {
  if (q.type === 'tf' || q.type === 'mc') state.quizAnswers[q.id] = chosen;
  else state.qdone[q.id] = correct ? 1 : 2;
  recordResult(q, correct);
}
export function resetQuestion(q) {
  delete state.quizAnswers[q.id];
  delete state.qdone[q.id];
  save();
}
export function mistakeQuestions() {
  return QUIZ_QUESTIONS.filter(q => q.id in state.mistakes);
}

// -------------------- 间隔复习（莱特纳盒子） --------------------
const INTERVALS = [0, 1, 2, 4, 7];
export function cardDue(i) {
  const c = state.cards[i];
  return !c || c.due <= Date.now();
}
export function dueCards() {
  return FLASHCARDS.map((_, i) => i).filter(cardDue);
}
export function rateCard(i, ok) {
  const c = state.cards[i] || { box: 0, due: 0 };
  c.box = ok ? Math.min(c.box + 1, INTERVALS.length - 1) : 0;
  c.due = ok ? Date.now() + INTERVALS[c.box] * 86400000 : Date.now();
  state.cards[i] = c;
  if (ok) addXp(3);
  bumpDaily('cards');
  save();
}
export function cardBox(i) { return state.cards[i]?.box || 0; }

// -------------------- 积木拼词干扰项生成器 --------------------
const TRAP_SWAPS = [
  [/\.length\(\)/, '.length'],
  [/\.length\b(?!\()/, '.length()'],
  [/\.size\(\)/, '.length'],
  [/sc\.nextLine\(\)/, 'sc.next()'],
  [/sc\.next\(\)/, 'sc.nextLine()'],
  [/<=/, '<'],
  [/(?<![=!<>])<(?!=)/, '<='],
  [/>=/, '>'],
  [/!=/, '=='],
  [/==/, '='],
  [/\bprivate\b/, 'public'],
  [/\bpublic\b/, 'private'],
  [/\bstatic final\b/, 'final void'],
  [/\bextends\b/, 'implements'],
  [/\bimplements\b/, 'extends'],
  [/\bbreak\b/, 'continue'],
  [/\bcontinue\b/, 'break'],
  [/\bthrow\b/, 'throws'],
  [/\bthrows\b/, 'throw'],
  [/\bstart\(\)/, 'run()'],
  [/n % 10/, 'n / 10'],
  [/n \/= 10/, 'n %= 10'],
  [/arr\[0\]/, '0'],
  [/%\.2f/, '%2f'],
  [/java\.util\.Scanner/, 'java.io.Scanner'],
  [/new Scanner\(System\.in\)/, 'Scanner.create(System.in)'],
  [/\[j\]\[i\]/, '[i][j]'],
  [/\[cols\]\[rows\]/, '[rows][cols]'],
  [/\(double\)\s*/, '(int) ']
];

const FALLBACK_CHIPS = [
  'arr.length()', 'sc.next();', 'public void', 'return null;',
  'i <= arr.length', 'new Object()', 'System.in.read()', 'break;'
];

export function makeCodeChoices(answer, pool = []) {
  const seen = new Set([norm(answer)]);
  const out = [answer];
  const tryAdd = (cand) => {
    if (!cand || out.length >= 4) return;
    const k = norm(cand);
    if (!k || seen.has(k)) return;
    seen.add(k);
    out.push(cand);
  };
  // 1) 生成 1~2 个高仿真语法陷阱项
  for (const [re, rep] of TRAP_SWAPS) {
    if (re.test(answer)) {
      tryAdd(answer.replace(re, rep));
      if (out.length >= 3) break;
    }
  }
  // 2) 从同篇代码其它挖空项挑干扰项
  for (const p of shuffle(pool)) tryAdd(p);
  // 3) 保底凑满 4 块积木
  for (const f of shuffle(FALLBACK_CHIPS)) tryAdd(f);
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
export const nav = { fromHub: false };
export function goUp(target) {
  if (nav.fromHub) { nav.fromHub = false; history.back(); }
  else replaceTo(target);
}

// -------------------- 工具 --------------------
export function escapeHtml(str) {
  return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

const TOKEN_RE = /(\/\/[^\n]*|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|@[A-Za-z_]\w*|\b(?:public|private|protected|class|interface|abstract|extends|implements|static|final|void|int|double|float|long|short|byte|char|boolean|if|else|switch|case|default|for|while|do|break|continue|return|new|this|super|try|catch|finally|throw|throws|import|package|synchronized|volatile|instanceof|true|false|null)\b|\b(?:String|System|Scanner|Random|Math|Object|Integer|Double|Character|List|Set|Map|ArrayList|HashSet|TreeSet|HashMap|Hashtable|Iterator|Arrays|Path|Paths|Files|StandardCharsets|BufferedReader|BufferedWriter|FileReader|FileWriter|FileInputStream|FileOutputStream|DataInputStream|DataOutputStream|InputStreamReader|RandomAccessFile|Exception|IOException|EOFException|InterruptedException|ArithmeticException|ArrayIndexOutOfBoundsException|Thread|Runnable|JFrame|JButton|ActionListener|ActionEvent)\b|\b\d+(?:\.\d+)?[fFlL]?\b)/g;

export function highlightJava(code) {
  let out = '';
  let last = 0;
  let m;
  TOKEN_RE.lastIndex = 0;
  while ((m = TOKEN_RE.exec(code)) !== null) {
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

export function copyText(text, label = '代码已复制到剪贴板') {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(() => showToast(label)).catch(() => showToast('复制失败，请长按选择复制'));
  } else {
    const ta = document.createElement('textarea');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); showToast(label); } catch (_) { showToast('复制失败，请长按选择复制'); }
    ta.remove();
  }
}

export function tagHtml(tag) {
  if (tag === '必考') return '<span class="tag tag-red">必考</span>';
  if (tag === '必备') return '<span class="tag tag-blue">必备</span>';
  if (tag === '拓展') return '<span class="tag tag-gold">拓展</span>';
  return `<span class="tag tag-green">${escapeHtml(tag)}</span>`;
}

export function norm(s) { return String(s).replace(/\s+/g, ''); }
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
    <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="var(--green)" stroke-width="${stroke}" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - pct / 100)}"/>
  </svg>`;
}
