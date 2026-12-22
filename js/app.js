// ============================================================================
// app.js — 路由、全屏专注模式切换、返回栈、4 栏导航、全局搜索与主题
// ============================================================================
import {
  ALL_SECTIONS, ANNOTATED_LABS, CODING_TEMPLATES, QUIZ_QUESTIONS, DEEP,
  state, save, onSave, resetProgress, overallStats,
  getRoute, navigate, replaceTo, nav, goUp, showToast, escapeHtml
} from './core.js';
import { renderPath } from './view-path.js';
import { renderLesson } from './view-lesson.js';
import { renderCodeHub, renderLabTheater, renderTemplateTheater, stopLabTimer } from './view-code.js';
import { renderQuiz, stopQuizTimer, jumpToQuestion } from './view-practice.js';
import { renderToolbox, renderSubTool } from './view-toolbox.js';

let pendingEnter = false;
let openSearchModal = () => {};

// -------------------- 主题与顶部状态 --------------------
function applyTheme() {
  const dark = state.theme === 'dark';
  document.documentElement.setAttribute('data-theme', state.theme);
  const meta = document.getElementById('meta-theme-color');
  if (meta) meta.setAttribute('content', dark ? '#131F24' : '#FFFFFF');
}

function toggleTheme() {
  state.theme = state.theme === 'dark' ? 'light' : 'dark';
  applyTheme();
  save();
  showToast(state.theme === 'dark' ? '已切换护眼深色模式' : '已切换清爽日间模式');
}

function handleReset() {
  if (!confirm('确定要清空所有闯关进度、XP、错题站和闪卡记录吗？')) return;
  resetProgress();
  try { sessionStorage.removeItem('jrs_mock_v2'); } catch (_) { /* ignore */ }
  showToast('进度已重置，重新出发！');
  renderRoute();
}

function updateStats() {
  const s = overallStats();
  const streakEl = document.getElementById('stat-streak');
  if (streakEl) streakEl.textContent = String(s.streak);
  const xpEl = document.getElementById('stat-xp');
  if (xpEl) xpEl.textContent = String(s.xp);
  const badge = document.getElementById('tab-quiz-badge');
  if (badge) {
    badge.textContent = s.mistakes > 99 ? '99+' : String(s.mistakes);
    badge.hidden = s.mistakes === 0;
  }
}
onSave(updateStats);

// -------------------- 路由渲染 --------------------
function isImmersive(route, param) {
  if (route === 'chapters' && param) return true;
  if (route === 'labs' && param) return true;
  if (route === 'templates' && param) return true;
  if (route === 'quiz' && param) return true;
  if (route === 'playground' || route === 'cheatsheet') return true;
  return false;
}

function tabGroup(route) {
  if (route === 'hub' || route === 'chapters') return 'hub';
  if (route === 'labs' || route === 'templates') return 'labs';
  if (route === 'quiz') return 'quiz';
  return 'toolbox';
}

let prevHash = '';

function renderRoute() {
  stopLabTimer();
  stopQuizTimer();

  const curHash = location.hash || '#hub';
  const { route, param } = getRoute();
  const immersive = isImmersive(route, param);

  if (!immersive) {
    nav.stack.length = 0;
  } else if (pendingEnter && prevHash && prevHash !== curHash) {
    nav.stack.push(prevHash);
  } else if (nav.stack.length && nav.stack[nav.stack.length - 1] === curHash) {
    nav.stack.pop();
  }
  pendingEnter = false;
  prevHash = curHash;

  document.body.classList.toggle('immersive-mode', immersive);

  const group = tabGroup(route);
  document.querySelectorAll('[data-tab-group]').forEach(el => {
    el.classList.toggle('active', el.dataset.tabGroup === group);
  });

  const main = document.getElementById('main-content');
  main.onclick = null;

  if (route === 'hub' || (route === 'chapters' && !param)) {
    renderPath(main);
  } else if (route === 'chapters' && param) {
    renderLesson(main, param);
  } else if (route === 'labs' && !param) {
    renderCodeHub(main, 'labs');
  } else if (route === 'labs' && param) {
    renderLabTheater(main, param);
  } else if (route === 'templates' && !param) {
    renderCodeHub(main, 'templates');
  } else if (route === 'templates' && param) {
    renderTemplateTheater(main, param);
  } else if (route === 'quiz') {
    renderQuiz(main, param);
  } else if (route === 'toolbox') {
    renderToolbox(main, { openSearch: openSearchModal, toggleTheme, reset: handleReset });
  } else if (route === 'playground') {
    renderSubTool(main, 'playground', param);
  } else if (route === 'cheatsheet') {
    renderSubTool(main, 'cheatsheet');
  }

  window.scrollTo({ top: 0, behavior: 'instant' });
  updateStats();
}

// -------------------- 全局搜索 --------------------
function buildSearchIndex() {
  const items = [];
  ALL_SECTIONS.forEach(s => {
    const d = DEEP[s.id];
    const deepText = d ? `${d.mnemonic} ${d.explain} ${d.pitfalls.map(p => `${p.bad} ${p.good} ${p.note}`).join(' ')}` : '';
    items.push({
      type: '闯关精讲',
      badge: 'tag-green',
      title: s.title,
      snippet: d ? d.mnemonic : s.goal,
      haystack: `${s.id} ${s.title} ${s.goal} ${deepText} ${s.points.map(p => p.html).join(' ')} ${s.code || ''}`.toLowerCase(),
      go: () => { pendingEnter = true; navigate('chapters', s.id); }
    });
  });
  ANNOTATED_LABS.forEach(l => {
    items.push({
      type: '手绘代码',
      badge: 'tag-blue',
      title: `${l.codeId} ${l.title}`,
      snippet: l.subtitle,
      haystack: `${l.codeId} ${l.title} ${l.subtitle} ${l.lines.join(' ')} ${l.notes.map(n => n.title + n.body).join(' ')} ${l.tip}`.toLowerCase(),
      go: () => { pendingEnter = true; navigate('labs', l.id); }
    });
  });
  CODING_TEMPLATES.forEach(t => {
    items.push({
      type: '万能骨架',
      badge: 'tag-gold',
      title: `${t.num} ${t.title}`,
      snippet: t.usage,
      haystack: `${t.title} ${t.usage} ${t.code}`.toLowerCase(),
      go: () => { pendingEnter = true; navigate('templates', t.id); }
    });
  });
  QUIZ_QUESTIONS.forEach((q, idx) => {
    items.push({
      type: '实战真题',
      badge: 'tag-red',
      title: `#${idx + 1} ${q.q.slice(0, 42)}${q.q.length > 42 ? '…' : ''}`,
      snippet: q.explain,
      haystack: `${q.q} ${q.code || ''} ${q.explain} ${q.ch}`.toLowerCase(),
      go: () => { pendingEnter = true; jumpToQuestion(q.id); }
    });
  });
  return items;
}

const SEARCH_INDEX = buildSearchIndex();

function initSearch() {
  const modal = document.getElementById('search-modal');
  const input = document.getElementById('global-search-input');
  const resultsEl = document.getElementById('global-search-results');

  const renderResults = (q) => {
    const kw = q.trim().toLowerCase();
    const matched = kw
      ? SEARCH_INDEX.filter(it => it.haystack.includes(kw)).slice(0, 14)
      : SEARCH_INDEX.slice(0, 8);

    if (!matched.length) {
      resultsEl.innerHTML = '<div class="search-empty">没找到相关考点，试试 Scanner、protected、TreeSet。</div>';
      return;
    }
    resultsEl.innerHTML = matched.map((m, i) => `
      <button type="button" class="search-item" data-i="${i}">
        <span class="search-item-title"><span class="tag ${m.badge}">${m.type}</span>${escapeHtml(m.title)}</span>
        <span class="search-item-snippet">${escapeHtml(m.snippet)}</span>
      </button>`).join('');
    resultsEl.onclick = (e) => {
      const btn = e.target.closest('.search-item');
      if (!btn) return;
      close();
      matched[Number(btn.dataset.i)].go();
    };
  };

  const open = () => {
    modal.hidden = false;
    input.value = '';
    renderResults('');
    setTimeout(() => input.focus(), 30);
  };
  const close = () => { modal.hidden = true; };
  openSearchModal = open;

  document.getElementById('open-search-btn')?.addEventListener('click', open);
  document.getElementById('close-search-btn')?.addEventListener('click', close);
  modal.addEventListener('click', (e) => { if (e.target === modal) close(); });
  input.addEventListener('input', () => renderResults(input.value));

  document.querySelectorAll('.quick-tag').forEach(btn => {
    btn.addEventListener('click', () => {
      input.value = btn.dataset.q;
      renderResults(input.value);
      input.focus();
    });
  });

  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault(); open();
    } else if (e.key === '/' && !['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) {
      e.preventDefault(); open();
    } else if (e.key === 'Escape' && !modal.hidden) {
      close();
    }
  });
}

// -------------------- 启动 --------------------
function init() {
  applyTheme();
  initSearch();

  document.addEventListener('click', (e) => {
    const back = e.target.closest('[data-back]');
    if (back) { e.preventDefault(); goUp(back.dataset.back); return; }
    const rep = e.target.closest('[data-replace]');
    if (rep) {
      const href = rep.getAttribute('href');
      if (href && href.startsWith('#')) { e.preventDefault(); replaceTo(href); return; }
    }
    if (e.target.closest('[data-enter]')) { pendingEnter = true; }
  });

  document.getElementById('theme-toggle-btn')?.addEventListener('click', toggleTheme);
  window.addEventListener('hashchange', renderRoute);
  renderRoute();
}

init();
