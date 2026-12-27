// ============================================================================
// app.js — 四科统一路由、懒加载引擎、无障碍科目下拉、今日XP分布浮层与全局搜索
// ============================================================================
import {
  SUBJECTS, rootState, save, onSave, getSubject, getSubjectId, setSubject,
  ensureSubjectLoaded, resetCurrentSubject, resetAllProgress, overallStats,
  getStreakDays, getTodayXpBySubj, getTotalTodayXp, totalGlobalXp,
  getLastStudied, formatRelativeTime, showConfirmModal,
  getRoute, navigate, replaceTo, nav, goUp, showToast, escapeHtml
} from './core.js';
import { subjectIconSvg } from './mascot.js';
import { renderPath } from './view-path.js';
import { renderLesson } from './view-lesson.js';
import { renderCodeHub, renderLabTheater, renderTemplateTheater, stopLabTimer } from './view-code.js';
import { renderQuiz, stopQuizTimer, jumpToQuestion } from './view-practice.js';
import { renderToolbox, renderSubTool } from './view-toolbox.js';
import {
  renderWbHub, renderWbGuidebook, renderWbPractice,
  buildWbSearchItems, cleanupWrongbook
} from './wrongbook/view-wrongbook.js';
import { subscribeWb } from './wrongbook/storage.js';

let pendingEnter = false;
let openSearchModal = () => {};
let searchIndex = [];
let renderSeq = 0;

// -------------------- 主题与科目外壳同步 --------------------
function applyTheme() {
  const dark = rootState.theme === 'dark';
  document.documentElement.setAttribute('data-theme', rootState.theme);
  const meta = document.getElementById('meta-theme-color');
  if (meta) meta.setAttribute('content', dark ? '#131F24' : '#FFFFFF');
}

function toggleTheme() {
  rootState.theme = rootState.theme === 'dark' ? 'light' : 'dark';
  applyTheme();
  save();
  showToast(rootState.theme === 'dark' ? '已切换护眼深色模式' : '已切换清爽日间模式');
}

function buildSearchIndex(subj) {
  if (subj.isWrongbook) {
    return buildWbSearchItems(updateStats);
  }
  if (!subj.loaded) return [];
  const items = [];
  subj.allSections.forEach(s => {
    const d = subj.deep[s.id];
    const deepText = d ? `${d.mnemonic} ${d.explain} ${d.pitfalls.map(p => `${p.bad} ${p.good} ${p.note}`).join(' ')}` : '';
    const extraCode = s.code || s.formulaCard || '';
    items.push({
      type: '闯关精讲',
      badge: 'tag-green',
      title: `${subj.stoneNum(s)} ${s.title.replace(/^\d+\.\d+\s*/, '')}`,
      snippet: d ? d.mnemonic : s.goal,
      haystack: `${s.id} ${s.title} ${s.shortLabel || ''} ${s.subSections || ''} ${s.bookRef || ''} ${s.goal} ${deepText} ${s.points.map(p => p.html).join(' ')} ${extraCode}`.toLowerCase(),
      go: () => { pendingEnter = true; navigate('chapters', s.id); }
    });
  });
  subj.labs.forEach(l => {
    items.push({
      type: subj.labsLabel,
      badge: 'tag-blue',
      title: `${l.codeId} ${l.title}`,
      snippet: l.subtitle,
      haystack: `${l.codeId} ${l.title} ${l.subtitle} ${l.lines.join(' ')} ${l.notes.map(n => n.title + n.body).join(' ')} ${l.tip}`.toLowerCase(),
      go: () => { pendingEnter = true; navigate('labs', l.id); }
    });
  });
  subj.templates.forEach(t => {
    items.push({
      type: subj.tplsLabel,
      badge: 'tag-gold',
      title: `${t.num} ${t.title}`,
      snippet: t.usage,
      haystack: `${t.title} ${t.usage} ${t.code}`.toLowerCase(),
      go: () => { pendingEnter = true; navigate('templates', t.id); }
    });
  });
  subj.quiz.forEach((q, idx) => {
    items.push({
      type: '实战真题',
      badge: 'tag-red',
      title: `#${idx + 1} ${q.q.slice(0, 42)}${q.q.length > 42 ? '…' : ''}`,
      snippet: q.explain || q.answerText || '',
      haystack: `${q.q} ${q.code || ''} ${q.explain || ''} ${q.answerText || ''} ${q.ch || ''} ${q.expLabel || ''} ${q.expShort || ''}`.toLowerCase(),
      go: () => { pendingEnter = true; jumpToQuestion(q.id); }
    });
  });
  return items;
}

// -------------------- 顶部四科下拉切换菜单（SVG 图标 + 进度条 + 上次学习时间 + 键盘方向键） --------------------
function renderSubjectDropdown() {
  const menu = document.getElementById('subj-dropdown');
  if (!menu) return;
  const curId = getSubjectId();
  menu.innerHTML = `
    <div class="subj-dd-head">
      <span>切换复习科目（共 ${SUBJECTS.length} 科）</span>
      <span>↑↓ 键选择</span>
    </div>
    ${SUBJECTS.map(item => {
      const active = item.id === curId;
      const st = overallStats(item.id);
      const rel = formatRelativeTime(getLastStudied(item.id));
      return `
        <button type="button" class="subj-dd-item ${active ? 'active' : ''}" role="menuitemradio" aria-checked="${active}" data-dd-subj="${item.id}">
          <span class="subj-dd-emo" aria-hidden="true">${subjectIconSvg(item.id, 34)}</span>
          <span class="subj-dd-main">
            <strong>${escapeHtml(item.name)} <span class="subj-dd-badge">${escapeHtml(item.badge)}</span></strong>
            <span class="subj-dd-meta">
              <span class="subj-dd-prog" aria-hidden="true"><i style="width:${st.pct}%"></i></span>
              <span>${st.pct}%</span>
              <span class="subj-dd-time">${escapeHtml(rel)}</span>
            </span>
          </span>
          <span class="subj-dd-check" aria-hidden="true">${active ? '✓' : ''}</span>
        </button>`;
    }).join('')}`;

  menu.querySelectorAll('[data-dd-subj]').forEach(btn => {
    btn.onclick = () => {
      const targetId = btn.dataset.ddSubj;
      closeSubjectMenu();
      if (targetId === getSubjectId()) return;
      handleSwitchSubject(targetId);
    };
  });
}

function openSubjectMenu(focusSelected = false) {
  const btn = document.getElementById('brand-switch-btn');
  const menu = document.getElementById('subj-dropdown');
  if (!btn || !menu) return;
  closeXpPopover();
  renderSubjectDropdown();
  menu.hidden = false;
  btn.setAttribute('aria-expanded', 'true');
  if (focusSelected) {
    const target = menu.querySelector('.subj-dd-item.active') || menu.querySelector('.subj-dd-item');
    target?.focus();
  }
}

function closeSubjectMenu(restoreFocus = false) {
  const btn = document.getElementById('brand-switch-btn');
  const menu = document.getElementById('subj-dropdown');
  if (!btn || !menu) return;
  const wasOpen = !menu.hidden;
  menu.hidden = true;
  btn.setAttribute('aria-expanded', 'false');
  if (restoreFocus && wasOpen) btn.focus();
}

function initSubjectMenu() {
  const btn = document.getElementById('brand-switch-btn');
  const menu = document.getElementById('subj-dropdown');
  if (!btn || !menu) return;

  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (menu.hidden) openSubjectMenu(false);
    else closeSubjectMenu(false);
  });

  btn.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      openSubjectMenu(true);
    }
  });

  menu.addEventListener('keydown', (e) => {
    const items = [...menu.querySelectorAll('.subj-dd-item')];
    if (!items.length) return;
    const idx = items.indexOf(document.activeElement);
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      items[(idx + 1 + items.length) % items.length].focus();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      items[(idx - 1 + items.length) % items.length].focus();
    } else if (e.key === 'Home') {
      e.preventDefault();
      items[0].focus();
    } else if (e.key === 'End') {
      e.preventDefault();
      items[items.length - 1].focus();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      closeSubjectMenu(true);
    }
  });

  document.addEventListener('click', (e) => {
    if (!menu.hidden && !e.target.closest('.brand-wrap')) {
      closeSubjectMenu(false);
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !menu.hidden) closeSubjectMenu(true);
  });
}

// -------------------- 顶部今日 XP 与全站连胜分布浮层 --------------------
function renderXpPopover() {
  const pop = document.getElementById('xp-popover');
  if (!pop) return;
  const todayBy = getTodayXpBySubj();
  const todayTotal = getTotalTodayXp();
  const allTotal = totalGlobalXp();
  const streak = getStreakDays();
  pop.innerHTML = `
    <div class="xp-pop-head">
      <strong>今日全站学习统计</strong>
      <span>⭐ +${todayTotal} XP</span>
    </div>
    <div class="xp-pop-rows">
      ${SUBJECTS.map(item => {
        const st = overallStats(item.id);
        const tXp = todayBy[item.id] || 0;
        return `
          <div class="xp-pop-row">
            <span class="xp-pop-row-left">
              ${subjectIconSvg(item.id, 20)}
              <span>${escapeHtml(item.shortName)}</span>
            </span>
            <span class="xp-pop-row-vals">
              <b class="xp-pop-today">今日 +${tXp}</b>
              <span class="xp-pop-total">总 ${st.xp}</span>
            </span>
          </div>`;
      }).join('')}
    </div>
    <div class="xp-pop-foot">
      <span>🔥 全站连胜 ${streak} 天</span>
      <span>四科累计 ${allTotal} XP</span>
    </div>`;
}

function toggleXpPopover() {
  const pop = document.getElementById('xp-popover');
  const bDesk = document.getElementById('xp-pop-btn');
  const bMob = document.getElementById('stat-combo-btn');
  if (!pop) return;
  const willOpen = pop.hidden;
  closeSubjectMenu(false);
  if (willOpen) renderXpPopover();
  pop.hidden = !willOpen;
  bDesk?.setAttribute('aria-expanded', String(willOpen));
  bMob?.setAttribute('aria-expanded', String(willOpen));
}

function closeXpPopover() {
  const pop = document.getElementById('xp-popover');
  if (!pop || pop.hidden) return;
  pop.hidden = true;
  document.getElementById('xp-pop-btn')?.setAttribute('aria-expanded', 'false');
  document.getElementById('stat-combo-btn')?.setAttribute('aria-expanded', 'false');
}

function initXpPopover() {
  const bDesk = document.getElementById('xp-pop-btn');
  const bMob = document.getElementById('stat-combo-btn');
  const handler = (e) => { e.stopPropagation(); toggleXpPopover(); };
  bDesk?.addEventListener('click', handler);
  bMob?.addEventListener('click', handler);
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.top-stats')) closeXpPopover();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeXpPopover();
  });
}

// -------------------- 外壳同步 --------------------
function syncSubjectChrome() {
  const subj = getSubject();
  document.documentElement.setAttribute('data-subject', subj.id);
  document.title = subj.pageTitle;

  const brandDot = document.getElementById('brand-dot');
  if (brandDot) brandDot.innerHTML = subjectIconSvg(subj.id, 32);
  const brandFull = document.getElementById('brand-name-full');
  if (brandFull) brandFull.textContent = subj.brand;
  const brandShort = document.getElementById('brand-name-short');
  if (brandShort) brandShort.textContent = subj.shortName;
  const switchBtn = document.getElementById('brand-switch-btn');
  if (switchBtn) switchBtn.setAttribute('aria-label', `当前科目：${subj.name}，点击切换科目`);

  const navDesk = document.getElementById('nav-camp-desk');
  if (navDesk) navDesk.textContent = subj.campNav;
  const navMob = document.getElementById('nav-camp-mob');
  if (navMob) navMob.textContent = subj.campTab;

  const searchInp = document.getElementById('global-search-input');
  if (searchInp) searchInp.placeholder = subj.searchPlaceholder;

  const tagsEl = document.getElementById('search-tags');
  if (tagsEl) {
    tagsEl.innerHTML = subj.quickTags
      .map(([kw, label]) => `<button type="button" class="quick-tag" data-q="${escapeHtml(kw)}">${escapeHtml(label)}</button>`)
      .join('');
  }

  searchIndex = buildSearchIndex(subj);
  renderSubjectDropdown();
  updateStats();
}

async function handleSwitchSubject(id) {
  if (!setSubject(id)) return;
  closeSubjectMenu(false);
  closeXpPopover();
  syncSubjectChrome();
  const subj = getSubject();
  showToast(`已切换到「${subj.name}」`);
  const { route, param } = getRoute();
  const topTabs = ['hub', 'labs', 'quiz', 'toolbox'];
  if (!topTabs.includes(route) || param) {
    navigate('hub');
  } else {
    await renderRoute();
  }
}

async function handleResetCurrent() {
  const subj = getSubject();
  const ok = await showConfirmModal({
    title: `重置「${subj.name}」进度？`,
    desc: '将清空本学科的闯关记录、XP、错题集与打卡数据，其他三个科目不受影响，此操作不可撤销。',
    confirmText: '确认重置本课',
    cancelText: '再想想',
    danger: true
  });
  if (!ok) return;
  resetCurrentSubject();
  try { sessionStorage.removeItem(`shiguang_mock_v3_${subj.id}`); } catch (_) { /* ignore */ }
  showToast(`已重置「${subj.name}」进度`);
  await renderRoute();
}

async function handleResetAll() {
  const ok = await showConfirmModal({
    title: '清空全部四科学习进度？',
    desc: '将清空 Java 程序设计、Java复习、大学物理实验与离散数学的全部学习进度与全站连胜记录。建议先在上方导出备份后再操作。',
    confirmText: '确认全部清空',
    cancelText: '取消',
    danger: true
  });
  if (!ok) return;
  resetAllProgress();
  SUBJECTS.forEach(s => {
    try { sessionStorage.removeItem(`shiguang_mock_v3_${s.id}`); } catch (_) { /* ignore */ }
  });
  showToast('全部四科进度已清空，重新出发！');
  await renderRoute();
}

async function handleImportDone() {
  applyTheme();
  syncSubjectChrome();
  await renderRoute();
}

function updateStats() {
  const s = overallStats();
  const globalStreak = getStreakDays();
  const todayXp = getTotalTodayXp();

  const streakEl = document.getElementById('stat-streak');
  if (streakEl) streakEl.textContent = String(globalStreak);
  const xpEl = document.getElementById('stat-xp');
  if (xpEl) xpEl.textContent = String(todayXp);

  const streakMob = document.getElementById('stat-streak-m');
  if (streakMob) streakMob.textContent = String(globalStreak);
  const xpMob = document.getElementById('stat-xp-m');
  if (xpMob) xpMob.textContent = String(todayXp);

  const badge = document.getElementById('tab-quiz-badge');
  if (badge) {
    badge.textContent = s.mistakes > 99 ? '99+' : String(s.mistakes);
    badge.hidden = s.mistakes === 0;
  }

  const pop = document.getElementById('xp-popover');
  if (pop && !pop.hidden) renderXpPopover();
}
onSave(updateStats);
subscribeWb(updateStats);

// -------------------- 路由渲染（支持按需懒加载科目数据） --------------------
function isImmersive(route, param) {
  if (getSubject().isWrongbook) return false;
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
  if (getSubject().isWrongbook && (route === 'cheatsheet' || route === 'playground')) return 'labs';
  if (route === 'quiz') return 'quiz';
  return 'toolbox';
}

let prevHash = '';

async function renderRoute() {
  const mySeq = ++renderSeq;
  stopLabTimer();
  stopQuizTimer();
  cleanupWrongbook();
  closeSubjectMenu(false);
  closeXpPopover();
  SUBJECTS.forEach(s => s.visual?.stopSimAnim?.());

  const subj = getSubject();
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

  if (!subj.loaded && !subj.isWrongbook) {
    main.innerHTML = `<div class="loading-shell"><div class="loading-spinner" aria-hidden="true"></div><span>正在载入「${escapeHtml(subj.name)}」题库…</span></div>`;
    try {
      await ensureSubjectLoaded(subj.id);
    } catch (_) {
      if (mySeq !== renderSeq) return;
      main.innerHTML = `
        <div class="loading-shell">
          <p style="color:var(--ink);font-size:0.96rem;margin:0;">加载「${escapeHtml(subj.name)}」题库失败，请检查网络后重试</p>
          <button type="button" class="duo-btn duo-accent btn-sm" id="retry-subj-load">重新加载</button>
        </div>`;
      main.querySelector('#retry-subj-load')?.addEventListener('click', () => { renderRoute(); });
      return;
    }
    if (mySeq !== renderSeq) return;
    searchIndex = buildSearchIndex(subj);
  }

  if (subj.isWrongbook) {
    if (route === 'toolbox') {
      renderToolbox(main, {
        openSearch: openSearchModal,
        toggleTheme,
        switchSubject: handleSwitchSubject,
        resetCurrent: handleResetCurrent,
        resetAll: handleResetAll,
        onImportDone: handleImportDone
      });
    } else if (route === 'labs' || route === 'templates' || route === 'cheatsheet' || route === 'playground') {
      renderWbGuidebook(main, { onStatsUpdate: updateStats });
    } else if (route === 'quiz') {
      renderWbPractice(main, { onStatsUpdate: updateStats, initialSub: param });
    } else {
      renderWbHub(main, { onStatsUpdate: updateStats });
    }
  } else if (route === 'hub' || (route === 'chapters' && !param)) {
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
    renderToolbox(main, {
      openSearch: openSearchModal,
      toggleTheme,
      switchSubject: handleSwitchSubject,
      resetCurrent: handleResetCurrent,
      resetAll: handleResetAll,
      onImportDone: handleImportDone
    });
  } else if (route === 'playground') {
    renderSubTool(main, 'playground', param);
  } else if (route === 'cheatsheet') {
    renderSubTool(main, 'cheatsheet');
  }

  window.scrollTo({ top: 0, behavior: 'instant' });
  updateStats();
}

// -------------------- 全局搜索 --------------------
function initSearch() {
  const modal = document.getElementById('search-modal');
  const input = document.getElementById('global-search-input');
  const resultsEl = document.getElementById('global-search-results');
  const tagsEl = document.getElementById('search-tags');

  const renderResults = (q) => {
    const subj = getSubject();
    const kw = q.trim().toLowerCase();
    const matched = kw
      ? searchIndex.filter(it => it.haystack.includes(kw)).slice(0, 14)
      : searchIndex.slice(0, 8);

    if (!matched.length) {
      const sample = subj.quickTags.slice(0, 3).map(t => t[1]).join('、');
      resultsEl.innerHTML = `<div class="search-empty">在「${escapeHtml(subj.name)}」中未找到相关考点，试试 ${escapeHtml(sample)}。</div>`;
      return;
    }
    resultsEl.innerHTML = matched.map((m, i) => `
      <button type="button" class="search-item" data-i="${i}">
        <span class="search-item-title"><span class="tag ${m.badge}">${escapeHtml(m.type)}</span>${escapeHtml(m.title)}</span>
        <span class="search-item-snippet">${escapeHtml(m.snippet)}</span>
      </button>`).join('');
    resultsEl.onclick = (e) => {
      const btn = e.target.closest('.search-item');
      if (!btn) return;
      close();
      matched[Number(btn.dataset.i)].go();
    };
  };

  const open = async () => {
    const subj = getSubject();
    if (!subj.loaded && !subj.isWrongbook) {
      await ensureSubjectLoaded(subj.id);
      searchIndex = buildSearchIndex(subj);
    }
    closeSubjectMenu(false);
    closeXpPopover();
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

  tagsEl?.addEventListener('click', (e) => {
    const btn = e.target.closest('.quick-tag');
    if (!btn) return;
    input.value = btn.dataset.q;
    renderResults(input.value);
    input.focus();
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
async function init() {
  applyTheme();
  initSubjectMenu();
  initXpPopover();
  syncSubjectChrome();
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
  window.addEventListener('hashchange', () => { renderRoute(); });
  await renderRoute();
}

init();
