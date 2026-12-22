// ============================================================================
// core.js — 数据、状态、掌握度判定、间隔复习、错题、路由与通用工具
// ============================================================================
import { CHAPTERS } from './data-chapters.js';
import { ANNOTATED_LABS } from './data-labs.js';
import { CODING_TEMPLATES } from './data-templates.js';
import { QUIZ_QUESTIONS, FLASHCARDS } from './data-quiz.js';
import { DEEP } from './data-deep.js';

export { CHAPTERS, ANNOTATED_LABS, CODING_TEMPLATES, QUIZ_QUESTIONS, FLASHCARDS, DEEP };

export const ALL_SECTIONS = CHAPTERS.flatMap(ch => ch.sections.map(sec => ({ ...sec, chapter: ch })));
export const DAILY_GOAL = { learn: 1, qs: 10, cards: 10 };

// -------------------- 持久化状态 --------------------
const KEY = 'java_review_studio_state_v2';
const OLD_KEY = 'java_review_studio_state_v1';

export function todayStr() {
  const d = new Date();
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

function defaults() {
  return {
    theme: 'light',
    sec: {},            // { '1.1': { v:1, p:0|1|2, r:[bool,bool] } }
    labCloze: {},       // { 'lab-1.1': [lineIdx,...] } 已默写正确的行
    doneLabs: [],
    tplDone: [],
    tplCloze: {},       // { 'tpl-01': [blankIdx,...] }
    quizAnswers: {},    // tf: boolean / mc: index
    qdone: {},          // { id: 1|2 } 1 对 2 错（非自动判分题）
    mistakes: {},       // { id: 连续答对次数 }
    cards: {},          // { idx: { box, due } }
    daily: { date: todayStr(), learn: 0, qs: 0, cards: 0 },
    last: null,         // { route, param }
    activeSectionId: '1.1',
    activeLabId: 'lab-1.1',
    activeTemplateId: 'tpl-01'
  };
}

function load() {
  const base = defaults();
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return { ...base, ...JSON.parse(raw) };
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
export function bumpDaily(kind, n = 1) {
  const d = ensureDaily();
  d[kind] = (d[kind] || 0) + n;
}

// -------------------- 小节掌握度 --------------------
export function secState(id) {
  if (!state.sec[id]) state.sec[id] = { v: 0, p: 0, r: [false, false] };
  const s = state.sec[id];
  if (!Array.isArray(s.r)) s.r = [false, false];
  return s;
}
export function secSteps(id) {
  const s = state.sec[id] || { v: 0, p: 0, r: [false, false] };
  return { read: !!s.v, practice: s.p === 1, recall: !!(s.r && s.r[0] && s.r[1]) };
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
  const pct = Math.round(((secM + labM + tplM) / total) * 100);
  const qOk = QUIZ_QUESTIONS.filter(q => qStatus(q) === 'ok').length;
  return {
    secM, secT: ALL_SECTIONS.length,
    labM, labT: ANNOTATED_LABS.length,
    tplM, tplT: CODING_TEMPLATES.length,
    qOk, qT: QUIZ_QUESTIONS.length,
    pct,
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
  else if (q.id in state.mistakes) {
    state.mistakes[q.id] += 1;
    if (state.mistakes[q.id] >= 2) delete state.mistakes[q.id];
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
  bumpDaily('cards');
  save();
}
export function cardBox(i) { return state.cards[i]?.box || 0; }

// -------------------- 路由 --------------------
export const ROUTES = ['hub', 'chapters', 'labs', 'playground', 'templates', 'quiz', 'cheatsheet'];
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
// 目录 → 详情 记录来路，使“‹ 目录”等同于浏览器返回
export const nav = { fromDir: false };
export function goUp(target) {
  if (nav.fromDir) { nav.fromDir = false; history.back(); }
  else replaceTo(target);
}

export function describeLast() {
  const l = state.last;
  if (l && l.param) {
    if (l.route === 'chapters') {
      const s = ALL_SECTIONS.find(x => x.id === l.param);
      if (s) return { kind: '精讲', title: `${s.id} ${s.title.replace(/^\d+\.\d+\s*/, '')}`, hash: hashOf('chapters', s.id) };
    } else if (l.route === 'labs') {
      const x = ANNOTATED_LABS.find(a => a.id === l.param);
      if (x) return { kind: '手绘', title: `${x.codeId} ${x.title.replace(/^【拓展】/, '')}`, hash: hashOf('labs', x.id) };
    } else if (l.route === 'templates') {
      const x = CODING_TEMPLATES.find(a => a.id === l.param);
      if (x) return { kind: '骨架', title: `${x.num} ${x.title}`, hash: hashOf('templates', x.id) };
    }
  }
  const s = firstUnmastered();
  return { kind: '精讲', title: `${s.id} ${s.title.replace(/^\d+\.\d+\s*/, '')}`, hash: hashOf('chapters', s.id), fresh: true };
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
  if (tag === '必备') return '<span class="tag tag-indigo">必备</span>';
  if (tag === '拓展') return '<span class="tag tag-amber">拓展</span>';
  return `<span class="tag tag-teal">${escapeHtml(tag)}</span>`;
}

// 重新渲染后保持滚动位置（CSS 里有 smooth，这里强制 instant）
export function keepScroll(fn) {
  const y = window.scrollY;
  fn();
  window.scrollTo({ top: y, behavior: 'instant' });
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
    <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="var(--border-subtle)" stroke-width="${stroke}"/>
    <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="var(--teal-500)" stroke-width="${stroke}" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - pct / 100)}"/>
  </svg>`;
}
