// ============================================================================
// app.js — 路由、返回逻辑、顶/底导航、更多抽屉、全局搜索、主题与进度重置
// ============================================================================
import {
  ALL_SECTIONS, ANNOTATED_LABS, CODING_TEMPLATES, QUIZ_QUESTIONS, DEEP,
  state, save, onSave, resetProgress, overallStats,
  getRoute, navigate, replaceTo, nav, goUp, showToast, escapeHtml
} from './core.js';
import { renderHub } from './view-hub.js';
import { renderChapters } from './view-chapters.js';
import { renderLabs, stopLabTimer } from './view-labs.js';
import { renderTemplates } from './view-templates.js';
import { renderQuiz, stopQuizTimer, jumpToQuestion } from './view-quiz.js';
import { renderCheat } from './view-cheat.js';
import { renderPlaygroundView } from './labs-visual.js';

const MORE_ROUTES = ['playground', 'templates', 'cheatsheet'];
let lastRoute = '';
let pendingDir = false;

// -------------------- 主题与统计 --------------------
function applyTheme() {
  const dark = state.theme === 'dark';
  document.documentElement.setAttribute('data-theme', state.theme);
  const meta = document.getElementById('meta-theme-color');
  if (meta) meta.setAttribute('content', dark ? '#111820' : '#F7F4EE');
  const lbl = document.getElementById('sheet-theme-label');
  if (lbl) lbl.textContent = dark ? '切换暖纸日间模式' : '切换护眼夜间模式';
}

function updateStats() {
  const s = overallStats();
  const ft = document.getElementById('footer-progress-text');
  if (ft) ft.textContent = `总掌握 ${s.pct}% · 精讲 ${s.secM}/${s.secT} · 手绘 ${s.labM}/${s.labT} · 骨架 ${s.tplM}/${s.tplT} · 错题 ${s.mistakes}`;
  const st = document.getElementById('more-sheet-stats');
  if (st) st.textContent = `总掌握 ${s.pct}% · 错题 ${s.mistakes} · 到期闪卡 ${s.due}`;
  const badge = document.getElementById('tab-quiz-badge');
  if (badge) {
    badge.textContent = s.mistakes > 99 ? '99+' : String(s.mistakes);
    badge.hidden = s.mistakes === 0;
  }
}
onSave(updateStats);

// -------------------- 更多抽屉 --------------------
const moreSheet = () => document.getElementById('more-sheet');
function closeMore() {
  const el = moreSheet();
  if (el) el.hidden = true;
  document.getElementById('more-btn')?.setAttribute('aria-expanded', 'false');
}
function openMore() {
  const el = moreSheet();
  if (el) el.hidden = false;
  document.getElementById('more-btn')?.setAttribute('aria-expanded', 'true');
  updateStats();
}

// -------------------- 路由渲染 --------------------
function renderRoute() {
  stopLabTimer();
  stopQuizTimer();
  closeMore();

  const { route, param } = getRoute();

  // 更新“是否从目录进入”标记
  if (pendingDir && route === lastRoute && param) nav.fromDir = true;
  else if (!param || route !== lastRoute) nav.fromDir = false;
  pendingDir = false;
  lastRoute = route;

  // 记录断点供首页“继续学习”使用
  if (route === 'chapters' && ALL_SECTIONS.some(s => s.id === param)) {
    state.last = { route, param };
    save();
  } else if (route === 'labs' && ANNOTATED_LABS.some(l => l.id === param)) {
    state.last = { route, param };
    save();
  } else if (route === 'templates' && CODING_TEMPLATES.some(t => t.id === param)) {
    state.last = { route, param };
    save();
  }

  // 高亮顶部导航、底部 Tab 与抽屉项
  document.querySelectorAll('.nav-link, .tab-item[data-route], .sheet-link[data-route]').forEach(el => {
    el.classList.toggle('active', el.dataset.route === route);
  });
  document.getElementById('more-btn')?.classList.toggle('active', MORE_ROUTES.includes(route));

  const main = document.getElementById('main-content');
  if (route === 'hub') renderHub(main);
  else if (route === 'chapters') renderChapters(main, param);
  else if (route === 'labs') renderLabs(main, param);
  else if (route === 'playground') renderPlaygroundView(main);
  else if (route === 'templates') renderTemplates(main, param);
  else if (route === 'quiz') renderQuiz(main, param);
  else if (route === 'cheatsheet') renderCheat(main);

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
      type: '核心精讲',
      badge: 'tag-indigo',
      title: s.title,
      snippet: d ? d.mnemonic : s.goal,
      haystack: `${s.id} ${s.title} ${s.goal} ${deepText} ${s.points.map(p => p.html).join(' ')} ${s.code || ''}`.toLowerCase(),
      go: () => navigate('chapters', s.id)
    });
  });
  ANNOTATED_LABS.forEach(l => {
    items.push({
      type: '手绘批注',
      badge: 'tag-red',
      title: `${l.codeId} ${l.title}`,
      snippet: l.subtitle,
      haystack: `${l.codeId} ${l.title} ${l.subtitle} ${l.lines.join(' ')} ${l.notes.map(n => n.title + n.body).join(' ')} ${l.tip}`.toLowerCase(),
      go: () => navigate('labs', l.id)
    });
  });
  CODING_TEMPLATES.forEach(t => {
    items.push({
      type: '万能骨架',
      badge: 'tag-teal',
      title: `${t.num} ${t.title}`,
      snippet: t.usage,
      haystack: `${t.title} ${t.usage} ${t.code}`.toLowerCase(),
      go: () => navigate('templates', t.id)
    });
  });
  QUIZ_QUESTIONS.forEach((q, idx) => {
    items.push({
      type: '实战真题',
      badge: 'tag-amber',
      title: `#${idx + 1} ${q.q.slice(0, 42)}${q.q.length > 42 ? '…' : ''}`,
      snippet: q.explain,
      haystack: `${q.q} ${q.code || ''} ${q.explain} ${q.ch}`.toLowerCase(),
      go: () => jumpToQuestion(q.id)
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
      ? SEARCH_INDEX.filter(it => it.haystack.includes(kw)).slice(0, 16)
      : SEARCH_INDEX.slice(0, 8);

    if (!matched.length) {
      resultsEl.innerHTML = '<div class="search-empty">未找到匹配考点，换个关键词试试（如 Scanner、protected、TreeSet）。</div>';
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
    closeMore();
    modal.hidden = false;
    input.value = '';
    renderResults('');
    setTimeout(() => input.focus(), 30);
  };
  const close = () => { modal.hidden = true; };

  document.getElementById('open-search-btn')?.addEventListener('click', open);
  document.getElementById('sheet-search-btn')?.addEventListener('click', open);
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
      e.preventDefault();
      open();
    } else if (e.key === '/' && !['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) {
      e.preventDefault();
      open();
    } else if (e.key === 'Escape') {
      if (!modal.hidden) close();
      else if (moreSheet() && !moreSheet().hidden) closeMore();
    }
  });
}

// -------------------- 全局交互委托与初始化 --------------------
function toggleTheme() {
  state.theme = state.theme === 'dark' ? 'light' : 'dark';
  applyTheme();
  save();
  showToast(state.theme === 'dark' ? '已切换护眼夜间模式' : '已切换暖纸日间模式');
}

function handleReset() {
  if (!confirm('确定要清空所有掌握进度、默写记录、错题本和闪卡记录吗？')) return;
  resetProgress();
  try { sessionStorage.removeItem('jrs_mock_v2'); } catch (_) { /* ignore */ }
  closeMore();
  showToast('学习进度已重置');
  renderRoute();
}

function init() {
  applyTheme();
  initSearch();

  // 返回逻辑与链接修饰：data-dir-link / data-back / data-replace
  document.addEventListener('click', (e) => {
    const back = e.target.closest('[data-back]');
    if (back) {
      e.preventDefault();
      goUp(back.dataset.back);
      return;
    }
    const rep = e.target.closest('[data-replace]');
    if (rep) {
      const href = rep.getAttribute('href');
      if (href && href.startsWith('#')) {
        e.preventDefault();
        replaceTo(href);
        return;
      }
    }
    if (e.target.closest('[data-dir-link]')) {
      pendingDir = true;
    }
  });

  // 主题与重置
  document.getElementById('theme-toggle-btn')?.addEventListener('click', toggleTheme);
  document.getElementById('sheet-theme-btn')?.addEventListener('click', () => { toggleTheme(); closeMore(); });
  document.getElementById('reset-progress-btn')?.addEventListener('click', handleReset);
  document.getElementById('sheet-reset-btn')?.addEventListener('click', handleReset);

  // 更多抽屉
  document.getElementById('more-btn')?.addEventListener('click', () => {
    const el = moreSheet();
    if (el && el.hidden) openMore(); else closeMore();
  });
  document.getElementById('close-more-btn')?.addEventListener('click', closeMore);
  moreSheet()?.addEventListener('click', (e) => { if (e.target === moreSheet()) closeMore(); });

  window.addEventListener('hashchange', renderRoute);
  renderRoute();
}

init();
