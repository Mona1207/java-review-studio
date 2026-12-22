// ============================================================================
// Java 拾光手账 · 互动复习馆 — Main Application Controller
// ============================================================================

import { CHAPTERS } from './data-chapters.js';
import { ANNOTATED_LABS } from './data-labs.js';
import { CODING_TEMPLATES } from './data-templates.js';
import { QUIZ_QUESTIONS, FLASHCARDS } from './data-quiz.js';
import { renderPlaygroundView } from './labs-visual.js';

const STORAGE_KEY = 'java_review_studio_state_v1';

// -------------------- Persistent State --------------------
function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        theme: parsed.theme || 'light',
        doneSections: parsed.doneSections || [],
        doneLabs: parsed.doneLabs || [],
        quizAnswers: parsed.quizAnswers || {},
        mistakes: parsed.mistakes || [],
        activeSectionId: parsed.activeSectionId || '1.1',
        activeLabId: parsed.activeLabId || 'lab-1.1',
        activeTemplateId: parsed.activeTemplateId || 'tpl-01'
      };
    }
  } catch (_) {}
  return {
    theme: 'light',
    doneSections: [],
    doneLabs: [],
    quizAnswers: {},
    mistakes: [],
    activeSectionId: '1.1',
    activeLabId: 'lab-1.1',
    activeTemplateId: 'tpl-01'
  };
}

const state = loadState();
function saveState() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (_) {}
  updateFooterStats();
}

// Transient UI state
let labClozeMode = false;
let labActiveNoteIdx = 0;
let labTraceStep = 0;
let labTraceTimer = null;

let templateClozeMode = false;

let quizViewMode = 'bank'; // 'bank' | 'mock' | 'flashcards'
let quizFilter = 'all';    // 'all' | 'tf' | 'mc' | 'read' | 'fill' | 'short' | 'code' | 'mistakes'
let mockQuestions = [];
let mockTimeLeft = 1800; // 30 min
let mockTimerHandle = null;
let mockSubmitted = false;
let mockUserAnswers = {};

let flashcardIdx = 0;
let flashcardFlipped = false;

// Flatten sections helper
const ALL_SECTIONS = CHAPTERS.flatMap(ch => ch.sections.map(sec => ({ ...sec, chapter: ch })));

// -------------------- Utilities --------------------
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function highlightJava(code) {
  // Single-pass token highlighter so HTML tags are never corrupted
  const tokenRe = /(\/\/[^\n]*|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|@[A-Za-z_]\w*|\b(?:public|private|protected|class|interface|abstract|extends|implements|static|final|void|int|double|float|long|short|byte|char|boolean|if|else|switch|case|default|for|while|do|break|continue|return|new|this|super|try|catch|finally|throw|throws|import|package|synchronized|volatile|instanceof|true|false|null)\b|\b(?:String|System|Scanner|Random|Math|Object|Integer|Double|Character|List|Set|Map|ArrayList|HashSet|TreeSet|HashMap|Hashtable|Iterator|Arrays|Path|Paths|Files|StandardCharsets|BufferedReader|BufferedWriter|FileReader|FileWriter|FileInputStream|FileOutputStream|DataInputStream|DataOutputStream|InputStreamReader|RandomAccessFile|Exception|IOException|EOFException|InterruptedException|ArithmeticException|ArrayIndexOutOfBoundsException|Thread|Runnable|JFrame|JButton|ActionListener|ActionEvent)\b|\b\d+(?:\.\d+)?[fFlL]?\b)/g;

  let out = '';
  let last = 0;
  let m;
  while ((m = tokenRe.exec(code)) !== null) {
    out += escapeHtml(code.slice(last, m.index));
    const tok = m[0];
    let cls = '';
    if (tok.startsWith('//') || tok.startsWith('/*')) cls = 'syn-comment';
    else if (tok.startsWith('"') || tok.startsWith("'")) cls = 'syn-str';
    else if (tok.startsWith('@')) cls = 'syn-annot';
    else if (/^\d/.test(tok)) cls = 'syn-num';
    else if (/^[A-Z]/.test(tok)) cls = 'syn-type';
    else cls = 'syn-kw';
    out += `<span class="${cls}">${escapeHtml(tok)}</span>`;
    last = m.index + tok.length;
  }
  out += escapeHtml(code.slice(last));
  return out;
}

function showToast(msg) {
  const region = document.getElementById('toast-region');
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = msg;
  region.appendChild(el);
  setTimeout(() => el.remove(), 2400);
}

function copyText(text, label = '代码已复制到剪贴板') {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(() => showToast(label)).catch(() => showToast('复制成功'));
  } else {
    const ta = document.createElement('textarea');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
    showToast(label);
  }
}

function tagHtml(tag) {
  if (tag === '必考') return '<span class="tag tag-red">必考</span>';
  if (tag === '必备') return '<span class="tag tag-indigo">必备</span>';
  if (tag === '拓展') return '<span class="tag tag-amber">拓展</span>';
  return `<span class="tag tag-teal">${escapeHtml(tag)}</span>`;
}

function getMasteryStats() {
  const totalSec = ALL_SECTIONS.length;
  const doneSec = state.doneSections.length;
  const totalLabs = ANNOTATED_LABS.length;
  const doneLabs = state.doneLabs.length;
  const totalAutoQuiz = QUIZ_QUESTIONS.filter(q => q.type === 'tf' || q.type === 'mc' || q.type === 'fill').length;
  const solvedAutoQuiz = Object.keys(state.quizAnswers).length;
  const overallPct = Math.round(((doneSec + doneLabs + Math.min(solvedAutoQuiz, totalAutoQuiz)) / (totalSec + totalLabs + totalAutoQuiz)) * 100);
  return { totalSec, doneSec, totalLabs, doneLabs, totalAutoQuiz, solvedAutoQuiz, overallPct };
}

function updateFooterStats() {
  const el = document.getElementById('footer-progress-text');
  if (!el) return;
  const s = getMasteryStats();
  el.textContent = `总复习进度 ${s.overallPct}% · 已打卡 ${s.doneSec}/${s.totalSec} 节精讲 · ${s.doneLabs}/${s.totalLabs} 篇手绘代码 · 错题本 ${state.mistakes.length} 题`;
}

// -------------------- Theme & Navigation --------------------
function applyTheme() {
  document.documentElement.setAttribute('data-theme', state.theme);
}

function getCurrentRoute() {
  const hash = (window.location.hash || '#hub').replace(/^#\/?/, '');
  const [route, param] = hash.split(':');
  const valid = ['hub', 'chapters', 'labs', 'playground', 'templates', 'quiz', 'cheatsheet'];
  return { route: valid.includes(route) ? route : 'hub', param };
}

function navigate(route, param) {
  if (labTraceTimer) { clearInterval(labTraceTimer); labTraceTimer = null; }
  window.location.hash = param ? `#${route}:${param}` : `#${route}`;
}

function renderRoute() {
  if (labTraceTimer) { clearInterval(labTraceTimer); labTraceTimer = null; }
  const { route, param } = getCurrentRoute();

  if (route === 'chapters' && param) state.activeSectionId = param;
  if (route === 'labs' && param) {
    state.activeLabId = param;
    labActiveNoteIdx = 0;
    labTraceStep = 0;
  }
  if (route === 'templates' && param) state.activeTemplateId = param;
  if (route === 'quiz' && param) {
    if (['bank', 'mock', 'flashcards'].includes(param)) quizViewMode = param;
    else { quizViewMode = 'bank'; quizFilter = param; }
  }

  document.querySelectorAll('.nav-link, .mobile-nav-link').forEach(a => {
    a.classList.toggle('active', a.dataset.route === route);
  });

  const drawer = document.getElementById('mobile-nav-drawer');
  if (drawer) {
    drawer.hidden = true;
    document.getElementById('mobile-menu-btn')?.setAttribute('aria-expanded', 'false');
  }

  const main = document.getElementById('main-content');
  if (route === 'hub') renderHub(main);
  else if (route === 'chapters') renderChapters(main);
  else if (route === 'labs') renderLabs(main);
  else if (route === 'playground') renderPlaygroundView(main);
  else if (route === 'templates') renderTemplates(main);
  else if (route === 'quiz') renderQuiz(main);
  else if (route === 'cheatsheet') renderCheatSheet(main);

  window.scrollTo({ top: 0, behavior: 'instant' });
  updateFooterStats();
}

// ============================================================================
// VIEW 1: 复习总览 (HUB)
// ============================================================================
function renderHub(main) {
  const s = getMasteryStats();
  const radius = 36;
  const circ = 2 * Math.PI * radius;
  const offset = circ * (1 - s.overallPct / 100);

  main.innerHTML = `
    <div class="view-fade">
      <div class="hub-hero-grid">
        <section class="page-banner">
          <div>
            <div class="banner-kicker">JAVA PROGRAMMING · 期末全覆盖 × 手绘批注互动馆</div>
            <h1>Java 拾光手账</h1>
            <p class="banner-desc">完整融合《Java 复习宝典》（8 章 23 节精讲 + 54 题自测）与《实验高频代码精讲讲义·手绘批注版》（12 节左码右注 + 手算追踪），新增 5 大交互原理实验室、拓展专题与 32 张记忆闪卡。</p>
          </div>
          <div class="banner-actions">
            <a href="#chapters" class="btn banner-btn-light">开始系统精讲</a>
            <a href="#labs" class="btn banner-btn-ghost">进入手绘批注馆</a>
            <a href="#quiz:mock" class="btn banner-btn-ghost">30 分钟模拟考</a>
          </div>
        </section>

        <aside class="card hub-progress-card">
          <div>
            <div style="font-size:0.78rem; font-weight:700; color:var(--teal-600); letter-spacing:0.06em; margin-bottom:10px;">STUDY PROGRESS · 你的期末掌握度</div>
            <div class="hub-ring-row">
              <div class="progress-ring-wrap">
                <svg width="88" height="88" viewBox="0 0 88 88">
                  <circle cx="44" cy="44" r="${radius}" fill="none" stroke="var(--bg-paper-alt)" stroke-width="8" />
                  <circle cx="44" cy="44" r="${radius}" fill="none" stroke="var(--teal-600)" stroke-width="8"
                    stroke-linecap="round" stroke-dasharray="${circ}" stroke-dashoffset="${offset}" />
                </svg>
                <div class="progress-ring-text">
                  <span>${s.overallPct}%</span>
                  <span class="progress-ring-sub">总进度</span>
                </div>
              </div>
              <div>
                <h2 style="font-size:1.12rem; margin-bottom:4px;">${s.overallPct >= 80 ? '冲刺收官，稳拿高分！' : s.overallPct >= 40 ? '进度过半，保持节奏！' : '三步路线，高效通关！'}</h2>
                <p style="font-size:0.84rem; color:var(--ink-muted); margin:0;">每学完一小节或一篇手绘代码，点击右上角打卡按钮自动记录进度。</p>
              </div>
            </div>
          </div>
          <div class="hub-mini-stats">
            <div class="mini-stat"><span class="mini-stat-val">${s.doneSec}/${s.totalSec}</span><span class="mini-stat-lbl">精讲小节</span></div>
            <div class="mini-stat"><span class="mini-stat-val">${s.doneLabs}/${s.totalLabs}</span><span class="mini-stat-lbl">手绘批注</span></div>
            <div class="mini-stat"><span class="mini-stat-val">${state.mistakes.length}</span><span class="mini-stat-lbl">待攻克错题</span></div>
          </div>
        </aside>
      </div>

      <div class="section-head">
        <h2>三步高效复习路线</h2>
        <p>遵循《复习宝典》科学冲刺法：通读 → 默写 → 自测</p>
      </div>
      <div class="roadmap-grid">
        <a href="#chapters" class="card roadmap-step">
          <span class="step-num">STEP 01 · 逐节通读 + 手绘代码</span>
          <h3>先背「必备」语法，吃透「必考」陷阱</h3>
          <p>按 8 大章节推进，配套 14 篇左码右注手绘便利贴与单步手算追踪，建立完整知识树。</p>
        </a>
        <a href="#templates" class="card roadmap-step">
          <span class="step-num">STEP 02 · 默写 5 大万能骨架</span>
          <h3>专治“看得懂代码、考场写不出来”</h3>
          <p>封装找最值、抽象类接口多态、文件安全关流、自定义异常与多线程同步，挖空默写 2 遍。</p>
        </a>
        <a href="#quiz" class="card roadmap-step">
          <span class="step-num">STEP 03 · 66 题实战 + 32 闪卡</span>
          <h3>自动判分、限时模考与错题本回溯</h3>
          <p>覆盖判断、单选、阅读、填空、简答与独立编程大题，错题自动收集，考前精准清零。</p>
        </a>
      </div>

      <div class="section-head">
        <h2>8 大核心章节掌握地图</h2>
        <p>点击任意章节直达精讲小节</p>
      </div>
      <div class="chapter-cards-grid">
        ${CHAPTERS.map(ch => {
          const total = ch.sections.length;
          const done = ch.sections.filter(sec => state.doneSections.includes(sec.id)).length;
          const pct = Math.round((done / total) * 100);
          return `
            <a href="#chapters:${ch.sections[0].id}" class="card chapter-tile">
              <div class="chapter-tile-top">
                <span class="chapter-num-pill">${ch.num}</span>
                <span class="tag ${pct === 100 ? 'tag-teal' : 'tag-neutral'}">${done}/${total} 节</span>
              </div>
              <h3>${ch.shortTitle}</h3>
              <p class="chapter-tile-desc">${ch.summary}</p>
              <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
              <div class="chapter-tile-foot">
                <span>${ch.tags.slice(0, 2).join(' · ')}</span>
                <strong>${pct}%</strong>
              </div>
            </a>
          `;
        }).join('')}
      </div>

      <div class="section-head">
        <h2>创意互动学习工坊</h2>
        <p>超越静态 PDF 的动手体验</p>
      </div>
      <div class="feature-links-grid">
        <a href="#labs" class="card feature-card">
          <h3>四色手绘批注馆</h3>
          <p>点击便利贴高亮对应行号，支持单步手算变量播放器与挖空背诵模式。</p>
          <span class="feature-card-meta">14 篇高频代码 →</span>
        </a>
        <a href="#playground" class="card feature-card">
          <h3>5 大原理模拟器</h3>
          <p>Scanner 缓冲区、矩阵转置、栈堆内存、权限矩阵、关键字快答与二进制字节图。</p>
          <span class="feature-card-meta">立即上手玩 →</span>
        </a>
        <a href="#quiz:flashcards" class="card feature-card">
          <h3>3D 记忆闪卡</h3>
          <p>32 张考前高频翻转卡片，碎片时间 5 分钟刷完必考口诀与易错陷阱。</p>
          <span class="feature-card-meta">翻转速记 →</span>
        </a>
        <a href="#cheatsheet" class="card feature-card">
          <h3>考前 10 分钟急救卡</h3>
          <p>一页浓缩全部速查表与考场 30 秒避坑清单，支持一键打印带走。</p>
          <span class="feature-card-meta">打开急救卡 →</span>
        </a>
      </div>
    </div>
  `;
}

// ============================================================================
// VIEW 2: 核心知识精讲 (8 Chapters · 23 Sections)
// ============================================================================
function renderChapters(main) {
  const secIdx = Math.max(0, ALL_SECTIONS.findIndex(s => s.id === state.activeSectionId));
  const sec = ALL_SECTIONS[secIdx];
  const isDone = state.doneSections.includes(sec.id);
  const prevSec = ALL_SECTIONS[secIdx - 1];
  const nextSec = ALL_SECTIONS[secIdx + 1];

  main.innerHTML = `
    <div class="view-fade split-layout">
      <aside class="card side-rail" aria-label="章节目录">
        <div class="side-rail-title">全 8 章 · 23 核心小节</div>
        ${CHAPTERS.map(ch => `
          <div class="rail-chapter-group">
            <button type="button" class="rail-chapter-btn" data-jump-sec="${ch.sections[0].id}">
              <span>${ch.shortTitle}</span>
              <span style="font-family:var(--font-mono); font-size:0.72rem; color:var(--ink-muted);">${ch.sections.filter(x => state.doneSections.includes(x.id)).length}/${ch.sections.length}</span>
            </button>
            <div class="rail-section-list">
              ${ch.sections.map(x => `
                <button type="button" class="rail-section-btn ${x.id === sec.id ? 'active' : ''}" data-jump-sec="${x.id}">
                  <span>${x.id} ${x.title.replace(/^\d+\.\d+\s*/, '').slice(0, 14)}${x.title.length > 18 ? '…' : ''}</span>
                  <span class="check-dot ${state.doneSections.includes(x.id) ? 'done' : ''}" aria-hidden="true">✓</span>
                </button>
              `).join('')}
            </div>
          </div>
        `).join('')}
      </aside>

      <article class="card section-article">
        <div class="section-top-bar">
          <div>
            <div class="section-crumb">${sec.chapter.title} · SECTION ${sec.id}</div>
            <h1>${sec.title}</h1>
            <p class="section-goal">核心目标：${sec.goal}</p>
          </div>
          <button type="button" class="mastery-toggle ${isDone ? 'done' : ''}" id="toggle-sec-done">
            <span>${isDone ? '✓ 已掌握本节' : '○ 标记为已掌握'}</span>
          </button>
        </div>

        <ul class="points-list">
          ${sec.points.map(p => `
            <li>${p.tags.map(tagHtml).join('')}${p.html}</li>
          `).join('')}
        </ul>

        ${sec.table ? `
          <h3 style="font-size:1.05rem; margin:20px 0 8px;">${sec.tableTitle}</h3>
          <div class="table-wrap">
            <table class="ref-table">
              <thead><tr>${sec.table.headers.map(h => `<th>${h}</th>`).join('')}</tr></thead>
              <tbody>
                ${sec.table.rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}
              </tbody>
            </table>
          </div>
        ` : ''}

        ${sec.code ? `
          <div class="code-box">
            <div class="code-box-head">
              <span>代码示例 · ${sec.codeTitle}</span>
              <button type="button" class="copy-code-btn" id="copy-sec-code">复制代码</button>
            </div>
            <pre class="code-box-body"><code>${highlightJava(sec.code)}</code></pre>
          </div>
        ` : ''}

        ${sec.callout ? `
          <div class="callout callout-${sec.callout.type}">
            <span class="callout-title">${sec.callout.title}</span>
            ${sec.callout.text}
          </div>
        ` : ''}

        ${sec.practice ? `
          <div class="mini-practice" id="mini-practice-box">
            <div class="mini-practice-head">
              <span class="tag tag-teal">随堂真题演练</span>
              <span>学完即测，立刻检验本节掌握度</span>
            </div>
            <p style="font-weight:600; color:var(--ink-deep); margin-bottom:10px;">${escapeHtml(sec.practice.q)}</p>
            <div class="mini-options">
              ${sec.practice.options.map((opt, idx) => `
                <button type="button" class="mini-opt-btn" data-opt-idx="${idx}">${escapeHtml(opt)}</button>
              `).join('')}
            </div>
            <div class="mini-answer-box" id="mini-answer-box" hidden></div>
          </div>
        ` : ''}

        <div class="section-pager">
          ${prevSec ? `<button type="button" class="btn btn-secondary btn-sm" data-jump-sec="${prevSec.id}">← 上一节：${prevSec.id}</button>` : '<span></span>'}
          ${nextSec ? `<button type="button" class="btn btn-primary btn-sm" data-jump-sec="${nextSec.id}">下一节：${nextSec.id} →</button>` : `<a href="#labs" class="btn btn-primary btn-sm">进入手绘批注代码馆 →</a>`}
        </div>
      </article>
    </div>
  `;

  main.querySelectorAll('[data-jump-sec]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.activeSectionId = btn.dataset.jumpSec;
      saveState();
      renderChapters(main);
      window.scrollTo({ top: 0, behavior: 'instant' });
    });
  });

  main.querySelector('#toggle-sec-done').addEventListener('click', () => {
    if (state.doneSections.includes(sec.id)) {
      state.doneSections = state.doneSections.filter(x => x !== sec.id);
      showToast(`已取消 ${sec.id} 打卡`);
    } else {
      state.doneSections.push(sec.id);
      showToast(`已掌握 ${sec.id}！继续冲刺`);
    }
    saveState();
    renderChapters(main);
  });

  const copyBtn = main.querySelector('#copy-sec-code');
  if (copyBtn) copyBtn.addEventListener('click', () => copyText(sec.code));

  if (sec.practice) {
    const ansBox = main.querySelector('#mini-answer-box');
    main.querySelectorAll('.mini-opt-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const chosen = parseInt(btn.dataset.optIdx, 10);
        main.querySelectorAll('.mini-opt-btn').forEach((b, idx) => {
          b.classList.remove('correct', 'wrong');
          if (idx === sec.practice.answer) b.classList.add('correct');
          else if (idx === chosen) b.classList.add('wrong');
        });
        ansBox.hidden = false;
        ansBox.innerHTML = `<strong>${chosen === sec.practice.answer ? '回答正确！' : '再仔细看看：'}</strong>${escapeHtml(sec.practice.explain)}`;
      });
    });
  }
}

// ============================================================================
// VIEW 3: 手绘批注代码馆 (14 Interactive Annotated Lab Walkthroughs)
// ============================================================================
function renderLabs(main) {
  const lab = ANNOTATED_LABS.find(l => l.id === state.activeLabId) || ANNOTATED_LABS[0];
  if (labActiveNoteIdx >= lab.notes.length) labActiveNoteIdx = 0;
  if (labTraceStep >= lab.traceSteps.length) labTraceStep = 0;

  const isDone = state.doneLabs.includes(lab.id);
  const activeNote = labActiveNoteIdx >= 0 ? lab.notes[labActiveNoteIdx] : null;
  const traceCur = lab.traceSteps[labTraceStep];

  const renderLineContent = (rawLine) => {
    if (!labClozeMode || !lab.cloze?.length) return highlightJava(rawLine);
    let html = escapeHtml(rawLine);
    let replaced = false;
    lab.cloze.forEach(token => {
      const esc = escapeHtml(token);
      if (html.includes(esc)) {
        html = html.replace(esc, `<span class="cloze-token" title="点击揭晓答案">${esc}</span>`);
        replaced = true;
      }
    });
    return replaced ? html : highlightJava(rawLine);
  };

  main.innerHTML = `
    <div class="view-fade">
      <section class="page-banner" style="padding:26px 30px;">
        <div class="banner-kicker">SKETCH-ANNOTATED STUDIO · 左码右注 × 手算追踪</div>
        <h1>Java 实验高频代码手绘批注馆</h1>
        <p class="banner-desc">完整收录讲义 12 个核心实验代码 + 2 个高分拓展实验。点击右侧任意四色便利贴，自动锁定左侧对应源码行号；底部可单步播放“手算变量追踪”，还能开启“挖空背诵模式”自测代码肌肉记忆。</p>
      </section>

      <div class="labs-selector-bar" role="tablist" aria-label="选择手绘批注代码">
        ${ANNOTATED_LABS.map(item => `
          <button type="button" class="lab-pill ${item.id === lab.id ? 'active' : ''}" data-lab-id="${item.id}">
            <span class="lab-pill-code">${item.codeId}</span>
            <span>${item.title.replace(/^【拓展】/, '').slice(0, 11)}${item.title.length > 13 ? '…' : ''}</span>
            ${state.doneLabs.includes(item.id) ? '<span style="color:var(--teal-500);">✓</span>' : ''}
          </button>
        `).join('')}
      </div>

      <section class="card card-pad">
        <div class="lab-studio-header">
          <div>
            <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap; margin-bottom:6px;">
              <span class="section-crumb" style="margin:0;">${lab.part} · SECTION ${lab.codeId}</span>
              ${lab.badges.map(tagHtml).join('')}
            </div>
            <h2 style="font-size:1.38rem; margin-bottom:4px;">${lab.title}</h2>
            <p style="font-size:0.88rem; color:var(--ink-muted); margin:0;">${lab.subtitle}</p>
          </div>
          <div class="lab-controls">
            <button type="button" class="btn btn-sm ${labClozeMode ? 'btn-primary' : 'btn-secondary'}" id="toggle-lab-cloze">
              ${labClozeMode ? '退出挖空背诵' : '开启挖空背诵模式'}
            </button>
            <button type="button" class="btn btn-sm btn-soft" id="copy-lab-code">复制源码</button>
            <button type="button" class="mastery-toggle ${isDone ? 'done' : ''}" id="toggle-lab-done">
              ${isDone ? '✓ 已吃透' : '○ 打卡掌握'}
            </button>
          </div>
        </div>

        <div class="lab-legend" style="margin-bottom:14px;">
          <span style="color:var(--ink-muted); font-weight:600;">四色批注图例：</span>
          <span class="tag tag-red">红色 = 高频必考陷阱</span>
          <span class="tag tag-indigo">靛蓝 = 必背固定语法</span>
          <span class="tag tag-amber">琥珀 = 理解技巧</span>
          <span class="tag tag-teal">青绿 = 标准效果说明</span>
        </div>

        <div class="annotated-split">
          <div class="annotated-code-card">
            <div class="code-box-head">
              <span>带行号精简源码（点击高亮行可联动右侧便利贴）</span>
              <span>共 ${lab.lines.length} 行</span>
            </div>
            <div class="annotated-lines">
              ${lab.lines.map((line, i) => {
                const ln = i + 1;
                const noteIdx = lab.notes.findIndex(n => n.lines.includes(ln));
                const isActive = activeNote && activeNote.lines.includes(ln);
                const isTrace = traceCur && traceCur.line === ln;
                const cls = [
                  'code-line',
                  noteIdx >= 0 ? 'has-note' : '',
                  isActive ? `active-note-${activeNote.color}` : '',
                  isTrace ? 'trace-current' : ''
                ].filter(Boolean).join(' ');
                return `
                  <div class="${cls}" data-line-num="${ln}" data-note-idx="${noteIdx}">
                    <span class="line-num">${String(ln).padStart(2, '0')}</span>
                    <span class="line-text">${renderLineContent(line) || ' '}</span>
                  </div>
                `;
              }).join('')}
            </div>
          </div>

          <div class="sticky-notes-col">
            ${lab.notes.map((n, idx) => `
              <div class="sticky-note sticky-${n.color} ${idx === labActiveNoteIdx ? 'active' : ''}" data-sticky-idx="${idx}" tabindex="0" role="button">
                <div class="sticky-head">
                  <span class="sticky-line-badge"><span>${n.label}</span></span>
                  <span class="sticky-title">${n.title}</span>
                </div>
                <div class="sticky-body">${escapeHtml(n.body)}</div>
              </div>
            `).join('')}
          </div>
        </div>

        <!-- Interactive Step-by-Step Trace Player -->
        <div class="trace-panel">
          <div class="trace-top">
            <span class="trace-title">▶ ${lab.traceTitle}</span>
            <div class="trace-controls">
              <span class="trace-step-indicator">第 ${labTraceStep + 1} / ${lab.traceSteps.length} 步 (L${String(traceCur.line).padStart(2, '0')})</span>
              <button type="button" class="btn btn-xs btn-secondary" id="trace-prev" ${labTraceStep === 0 ? 'disabled' : ''}>上一步</button>
              <button type="button" class="btn btn-xs btn-primary" id="trace-next" ${labTraceStep === lab.traceSteps.length - 1 ? 'disabled' : ''}>下一步</button>
              <button type="button" class="btn btn-xs btn-soft" id="trace-play">${labTraceTimer ? '暂停' : '自动演示'}</button>
              <button type="button" class="btn btn-xs btn-secondary" id="trace-reset">重置</button>
            </div>
          </div>
          <div class="trace-state-grid">
            <div class="trace-vars">
              ${Object.entries(traceCur.vars).map(([k, v]) => `
                <div class="var-chip"><span class="var-name">${escapeHtml(k)} =</span><span class="var-val">${escapeHtml(v)}</span></div>
              `).join('')}
            </div>
            <div class="trace-explain">${escapeHtml(traceCur.text)}</div>
          </div>
          ${traceCur.out ? `<div class="trace-console">控制台输出：\n${escapeHtml(traceCur.out)}</div>` : ''}
        </div>

        <div class="callout callout-amber" style="margin-top:16px; margin-bottom:0;">
          <span class="callout-title">考场避坑贴士</span>
          ${escapeHtml(lab.tip)}
        </div>
      </section>
    </div>
  `;

  // Bind lab switching
  main.querySelectorAll('[data-lab-id]').forEach(btn => {
    btn.addEventListener('click', () => {
      if (labTraceTimer) { clearInterval(labTraceTimer); labTraceTimer = null; }
      state.activeLabId = btn.dataset.labId;
      labActiveNoteIdx = 0;
      labTraceStep = 0;
      saveState();
      renderLabs(main);
    });
  });

  // Bind sticky note click -> highlight lines
  main.querySelectorAll('[data-sticky-idx]').forEach(el => {
    el.addEventListener('click', () => {
      labActiveNoteIdx = parseInt(el.dataset.stickyIdx, 10);
      renderLabs(main);
    });
  });

  // Bind code line click -> highlight sticky note
  main.querySelectorAll('.code-line').forEach(el => {
    el.addEventListener('click', (e) => {
      if (e.target.classList.contains('cloze-token')) {
        e.target.classList.toggle('revealed');
        return;
      }
      const ni = parseInt(el.dataset.noteIdx, 10);
      if (ni >= 0) {
        labActiveNoteIdx = ni;
        renderLabs(main);
      }
    });
  });

  main.querySelector('#toggle-lab-cloze').addEventListener('click', () => {
    labClozeMode = !labClozeMode;
    renderLabs(main);
  });

  main.querySelector('#copy-lab-code').addEventListener('click', () => {
    copyText(lab.lines.join('\n'));
  });

  main.querySelector('#toggle-lab-done').addEventListener('click', () => {
    if (state.doneLabs.includes(lab.id)) {
      state.doneLabs = state.doneLabs.filter(x => x !== lab.id);
      showToast('已取消打卡');
    } else {
      state.doneLabs.push(lab.id);
      showToast(`已吃透实验 ${lab.codeId}！`);
    }
    saveState();
    renderLabs(main);
  });

  // Trace player controls
  main.querySelector('#trace-prev').addEventListener('click', () => {
    if (labTraceStep > 0) { labTraceStep--; renderLabs(main); }
  });
  main.querySelector('#trace-next').addEventListener('click', () => {
    if (labTraceStep < lab.traceSteps.length - 1) { labTraceStep++; renderLabs(main); }
  });
  main.querySelector('#trace-reset').addEventListener('click', () => {
    if (labTraceTimer) { clearInterval(labTraceTimer); labTraceTimer = null; }
    labTraceStep = 0; renderLabs(main);
  });
  main.querySelector('#trace-play').addEventListener('click', () => {
    if (labTraceTimer) {
      clearInterval(labTraceTimer); labTraceTimer = null;
      renderLabs(main);
      return;
    }
    if (labTraceStep >= lab.traceSteps.length - 1) labTraceStep = 0;
    labTraceTimer = setInterval(() => {
      if (labTraceStep < lab.traceSteps.length - 1) {
        labTraceStep++;
        renderLabs(main);
      } else {
        clearInterval(labTraceTimer);
        labTraceTimer = null;
        renderLabs(main);
      }
    }, 1500);
    renderLabs(main);
  });
}

// ============================================================================
// VIEW 4: 万能编程骨架默写台 (5 Golden Templates + Interactive Cloze)
// ============================================================================
function renderTemplates(main) {
  const tpl = CODING_TEMPLATES.find(t => t.id === state.activeTemplateId) || CODING_TEMPLATES[0];

  let codeRenderHtml = highlightJava(tpl.code);
  if (templateClozeMode) {
    let rawEsc = escapeHtml(tpl.code);
    tpl.blanks.forEach((b, idx) => {
      const escTarget = escapeHtml(b.target);
      const inputWidth = Math.max(120, Math.min(340, b.target.length * 8.5));
      rawEsc = rawEsc.replace(
        escTarget,
        `<input type="text" class="cloze-input" data-blank-idx="${idx}" placeholder="(${idx + 1}) ${escapeHtml(b.hint)}" style="width:${inputWidth}px" autocomplete="off" spellcheck="false" />`
      );
    });
    codeRenderHtml = rawEsc;
  }

  main.innerHTML = `
    <div class="view-fade">
      <section class="page-banner" style="padding:26px 30px;">
        <div class="banner-kicker">CODING SKELETONS · 考场直接套用的 5 大万能代码骨架</div>
        <h1>编程大题万能骨架默写台</h1>
        <p class="banner-desc">把《复习宝典》3 套经典骨架扩充为 5 套完整考场模板。先精读每行要点，再点击“进入挖空默写模式”手敲核心语句并一键校验！</p>
      </section>

      <div class="template-grid">
        <aside class="template-list">
          ${CODING_TEMPLATES.map(t => `
            <button type="button" class="template-item-btn ${t.id === tpl.id ? 'active' : ''}" data-tpl-id="${t.id}">
              <strong>${t.num} · ${t.title}</strong>
              <span>${t.source}</span>
            </button>
          `).join('')}
        </aside>

        <section class="card card-pad">
          <div style="display:flex; justify-content:space-between; flex-wrap:wrap; gap:12px; align-items:flex-start; margin-bottom:14px;">
            <div>
              <div style="display:flex; gap:6px; margin-bottom:6px;">
                <span class="tag tag-indigo">${tpl.num}</span>
                <span class="tag tag-red">考场必背</span>
              </div>
              <h2 style="font-size:1.35rem; margin-bottom:4px;">${tpl.title}</h2>
              <p style="font-size:0.88rem; color:var(--ink-muted); margin:0;">适用题型：${tpl.usage}</p>
            </div>
            <div style="display:flex; gap:8px; flex-wrap:wrap;">
              <button type="button" class="btn btn-sm ${templateClozeMode ? 'btn-primary' : 'btn-secondary'}" id="tpl-mode-btn">
                ${templateClozeMode ? '切回完整精读' : '进入挖空默写模式'}
              </button>
              <button type="button" class="btn btn-sm btn-soft" id="tpl-copy-btn">一键复制完整骨架</button>
            </div>
          </div>

          <div class="code-box">
            <div class="code-box-head">
              <span>${templateClozeMode ? '默写模式：在虚线框中填入关键语句（忽略多余空格）' : '标准可执行 Java 骨架'}</span>
              ${templateClozeMode ? '<button type="button" class="copy-code-btn" id="tpl-check-btn">核对默写</button>' : ''}
            </div>
            <pre class="code-box-body"><code>${codeRenderHtml}</code></pre>
          </div>

          ${templateClozeMode ? `
            <div style="display:flex; gap:8px; margin-bottom:16px;">
              <button type="button" class="btn btn-primary btn-sm" id="tpl-check-btn-2">立即核对默写</button>
              <button type="button" class="btn btn-secondary btn-sm" id="tpl-reveal-btn">填入参考答案</button>
            </div>
          ` : ''}

          <div class="callout callout-teal" style="margin-bottom:0;">
            <span class="callout-title">考场下笔前自查清单</span>
            <ul class="cheat-list">
              ${tpl.checklist.map(c => `<li>${escapeHtml(c)}</li>`).join('')}
            </ul>
          </div>
        </section>
      </div>
    </div>
  `;

  main.querySelectorAll('[data-tpl-id]').forEach(b => b.addEventListener('click', () => {
    state.activeTemplateId = b.dataset.tplId;
    saveState();
    renderTemplates(main);
  }));

  main.querySelector('#tpl-mode-btn').addEventListener('click', () => {
    templateClozeMode = !templateClozeMode;
    renderTemplates(main);
  });

  main.querySelector('#tpl-copy-btn').addEventListener('click', () => copyText(tpl.code));

  const checkBlanks = () => {
    const norm = s => s.replace(/\s+/g, '');
    let okCount = 0;
    main.querySelectorAll('.cloze-input').forEach(inp => {
      const idx = parseInt(inp.dataset.blankIdx, 10);
      const isOk = norm(inp.value) === norm(tpl.blanks[idx].answer);
      inp.classList.remove('ok', 'bad');
      inp.classList.add(isOk ? 'ok' : 'bad');
      if (isOk) okCount++;
    });
    showToast(okCount === tpl.blanks.length ? '全部默写正确！考场稳拿满分！' : `正确 ${okCount} / ${tpl.blanks.length} 处，标红处可再核对`);
  };

  main.querySelector('#tpl-check-btn')?.addEventListener('click', checkBlanks);
  main.querySelector('#tpl-check-btn-2')?.addEventListener('click', checkBlanks);
  main.querySelector('#tpl-reveal-btn')?.addEventListener('click', () => {
    main.querySelectorAll('.cloze-input').forEach(inp => {
      const idx = parseInt(inp.dataset.blankIdx, 10);
      inp.value = tpl.blanks[idx].answer;
      inp.classList.remove('bad');
      inp.classList.add('ok');
    });
  });
}

// ============================================================================
// VIEW 5: 实战题库 · 限时模考 · 3D 记忆闪卡 (66 Questions + 32 Flashcards)
// ============================================================================
function renderQuiz(main) {
  if (mockTimerHandle && quizViewMode !== 'mock') {
    clearInterval(mockTimerHandle); mockTimerHandle = null;
  }

  main.innerHTML = `
    <div class="view-fade">
      <section class="page-banner" style="padding:26px 30px;">
        <div class="banner-kicker">SELF-TEST & FLASHCARDS · 66 题实战题库 × 错题本 × 32 张闪卡</div>
        <h1>全覆盖实战题库与模拟考场</h1>
        <p class="banner-desc">完整收录《复习宝典》全部 54 道综合自测题 + 12 道实验手绘版高危陷阱拓展题。客观题与填空题即时判分、错题自动收录，还支持 30 分钟随机抽题模拟考与 3D 翻转速记闪卡。</p>
      </section>

      <div class="lab-tabs">
        <button type="button" class="lab-tab-btn ${quizViewMode === 'bank' ? 'active' : ''}" data-qmode="bank">全量题库刷题（66 题）</button>
        <button type="button" class="lab-tab-btn ${quizViewMode === 'mock' ? 'active' : ''}" data-qmode="mock">限时随机模拟考（20 题 / 30 分钟）</button>
        <button type="button" class="lab-tab-btn ${quizViewMode === 'flashcards' ? 'active' : ''}" data-qmode="flashcards">3D 记忆闪卡（32 张）</button>
      </div>

      <div id="quiz-body"></div>
    </div>
  `;

  main.querySelectorAll('[data-qmode]').forEach(b => b.addEventListener('click', () => {
    quizViewMode = b.dataset.qmode;
    if (quizViewMode === 'mock' && mockQuestions.length === 0) startNewMock();
    renderQuiz(main);
  }));

  const body = main.querySelector('#quiz-body');
  if (quizViewMode === 'bank') renderQuizBank(body);
  else if (quizViewMode === 'mock') renderMockExam(body);
  else renderFlashcards(body);
}

function toggleMistake(qid, forceAdd) {
  const exists = state.mistakes.includes(qid);
  if (forceAdd === true) {
    if (!exists) state.mistakes.push(qid);
  } else if (forceAdd === false) {
    state.mistakes = state.mistakes.filter(x => x !== qid);
  } else {
    if (exists) state.mistakes = state.mistakes.filter(x => x !== qid);
    else state.mistakes.push(qid);
  }
  saveState();
}

function renderQuizBank(body) {
  const filterDefs = [
    { id: 'all', label: `全部 (${QUIZ_QUESTIONS.length})` },
    { id: 'tf', label: `判断 (${QUIZ_QUESTIONS.filter(q => q.type === 'tf').length})` },
    { id: 'mc', label: `单选 (${QUIZ_QUESTIONS.filter(q => q.type === 'mc').length})` },
    { id: 'read', label: `程序阅读 (${QUIZ_QUESTIONS.filter(q => q.type === 'read').length})` },
    { id: 'fill', label: `程序填空 (${QUIZ_QUESTIONS.filter(q => q.type === 'fill').length})` },
    { id: 'short', label: `简答 (${QUIZ_QUESTIONS.filter(q => q.type === 'short').length})` },
    { id: 'code', label: `独立编程 (${QUIZ_QUESTIONS.filter(q => q.type === 'code').length})` },
    { id: 'mistakes', label: `我的错题本 (${state.mistakes.length})` }
  ];

  const list = quizFilter === 'all'
    ? QUIZ_QUESTIONS
    : quizFilter === 'mistakes'
    ? QUIZ_QUESTIONS.filter(q => state.mistakes.includes(q.id))
    : QUIZ_QUESTIONS.filter(q => q.type === quizFilter);

  body.innerHTML = `
    <div class="quiz-mode-bar">
      <div class="quiz-filters">
        ${filterDefs.map(f => `
          <button type="button" class="filter-chip ${quizFilter === f.id ? 'active' : ''}" data-qfilter="${f.id}">${f.label}</button>
        `).join('')}
      </div>
    </div>

    ${list.length === 0 ? `
      <div class="card card-pad" style="text-align:center; padding:42px 20px;">
        <h3 style="margin-bottom:8px;">错题本目前空空如也！</h3>
        <p style="color:var(--ink-muted);">做错的客观题或手动标记的难题都会自动收集到这里，方便考前集中消灭。</p>
      </div>
    ` : list.map((q, i) => renderSingleQuestionCard(q, i + 1)).join('')}
  `;

  body.querySelectorAll('[data-qfilter]').forEach(b => b.addEventListener('click', () => {
    quizFilter = b.dataset.qfilter;
    renderQuizBank(body);
  }));

  bindQuestionCardEvents(body);
}

function typeBadge(type) {
  const map = {
    tf: ['判断题', 'tag-indigo'],
    mc: ['单选题', 'tag-teal'],
    read: ['程序阅读', 'tag-amber'],
    fill: ['程序填空', 'tag-red'],
    short: ['简答题', 'tag-indigo'],
    code: ['独立编程', 'tag-red']
  };
  const [label, cls] = map[type] || ['题目', 'tag-neutral'];
  return `<span class="tag ${cls}">${label}</span>`;
}

function renderSingleQuestionCard(q, num) {
  const saved = state.quizAnswers[q.id];
  const inMistakes = state.mistakes.includes(q.id);
  let interactionHtml = '';

  if (q.type === 'tf') {
    const opts = [{ val: true, text: '√ 正确' }, { val: false, text: '× 错误' }];
    interactionHtml = `
      <div class="choice-grid" style="grid-template-columns:1fr 1fr;">
        ${opts.map(o => {
          let cls = '';
          if (saved !== undefined) {
            if (o.val === q.answer) cls = 'correct';
            else if (o.val === saved) cls = 'wrong';
          }
          return `<button type="button" class="choice-btn ${cls}" data-q-tf="${q.id}" data-val="${o.val}">${o.text}</button>`;
        }).join('')}
      </div>
      ${saved !== undefined ? `<div class="quiz-explanation"><strong>${saved === q.answer ? '回答正确！' : '回答错误！'}</strong> ${escapeHtml(q.explain)}</div>` : ''}
    `;
  } else if (q.type === 'mc') {
    interactionHtml = `
      <div class="choice-grid">
        ${q.options.map((opt, idx) => {
          let cls = '';
          if (saved !== undefined) {
            if (idx === q.answer) cls = 'correct';
            else if (idx === saved) cls = 'wrong';
          }
          return `<button type="button" class="choice-btn ${cls}" data-q-mc="${q.id}" data-idx="${idx}">${escapeHtml(opt)}</button>`;
        }).join('')}
      </div>
      ${saved !== undefined ? `<div class="quiz-explanation"><strong>${saved === q.answer ? '回答正确！' : '回答错误！'}</strong> ${escapeHtml(q.explain)}</div>` : ''}
    `;
  } else if (q.type === 'fill') {
    interactionHtml = `
      <div class="fill-inputs-row">
        ${q.blanks.map((b, idx) => `
          <div class="fill-box">
            <label for="fill-${q.id}-${idx}">${b.label}</label>
            <input type="text" id="fill-${q.id}-${idx}" data-fill-q="${q.id}" data-fill-idx="${idx}" placeholder="输入代码" autocomplete="off" spellcheck="false" />
          </div>
        `).join('')}
      </div>
      <div style="display:flex; gap:8px; flex-wrap:wrap;">
        <button type="button" class="btn btn-primary btn-xs" data-check-fill="${q.id}">提交核对</button>
        <button type="button" class="btn btn-secondary btn-xs" data-reveal-sub="${q.id}">查看参考答案</button>
      </div>
      <div class="quiz-explanation" id="exp-${q.id}" hidden>
        <strong>参考答案：</strong>${q.blanks.map(b => `${b.label} <code>${escapeHtml(b.answers[0])}</code>`).join(' ｜ ')}<br/>
        <strong>解析：</strong>${escapeHtml(q.explain)}
      </div>
    `;
  } else {
    interactionHtml = `
      <textarea class="scratchpad-area" placeholder="${q.type === 'code' ? '在此手敲完整 Java 类与 main 方法练习...' : '先在脑中或此处写下你的作答要点，再核对参考答案...'}"></textarea>
      <div style="display:flex; gap:8px; flex-wrap:wrap;">
        <button type="button" class="btn btn-primary btn-xs" data-reveal-sub="${q.id}">查看标准答案与解析</button>
      </div>
      <div class="quiz-explanation" id="exp-${q.id}" hidden>
        <div style="font-weight:700; margin-bottom:6px;">参考答案：</div>
        ${q.type === 'code'
          ? `<div class="code-box" style="margin:6px 0 10px;"><pre class="code-box-body"><code>${highlightJava(q.answerText)}</code></pre></div>`
          : `<pre style="white-space:pre-wrap; font-family:var(--font-mono); font-size:0.86rem; background:var(--bg-card); padding:10px 12px; border-radius:7px; border:1px solid var(--border-subtle); margin:4px 0 8px;">${escapeHtml(q.answerText)}</pre>`}
        <div><strong>评分要点：</strong>${escapeHtml(q.explain)}</div>
      </div>
    `;
  }

  return `
    <article class="card quiz-card" id="qcard-${q.id}">
      <div class="quiz-card-head">
        <div style="display:flex; align-items:center; gap:7px;">
          <span style="font-family:var(--font-mono); font-size:0.8rem; font-weight:700; color:var(--ink-muted);">#${String(num).padStart(2, '0')}</span>
          ${typeBadge(q.type)}
          <span class="tag tag-neutral">${q.ch}</span>
        </div>
        <button type="button" class="text-btn" data-toggle-mistake="${q.id}">
          ${inMistakes ? '★ 已在错题本' : '☆ 加入错题本'}
        </button>
      </div>
      <div class="quiz-q-title">${escapeHtml(q.q)}</div>
      ${q.code ? `<div class="code-box" style="margin:8px 0 14px;"><pre class="code-box-body"><code>${highlightJava(q.code)}</code></pre></div>` : ''}
      ${interactionHtml}
    </article>
  `;
}

function bindQuestionCardEvents(body) {
  body.querySelectorAll('[data-q-tf]').forEach(btn => {
    btn.addEventListener('click', () => {
      const qid = btn.dataset.qTf;
      const val = btn.dataset.val === 'true';
      const q = QUIZ_QUESTIONS.find(x => x.id === qid);
      state.quizAnswers[qid] = val;
      if (val !== q.answer) toggleMistake(qid, true);
      saveState();
      renderQuizBank(body);
    });
  });

  body.querySelectorAll('[data-q-mc]').forEach(btn => {
    btn.addEventListener('click', () => {
      const qid = btn.dataset.qMc;
      const idx = parseInt(btn.dataset.idx, 10);
      const q = QUIZ_QUESTIONS.find(x => x.id === qid);
      state.quizAnswers[qid] = idx;
      if (idx !== q.answer) toggleMistake(qid, true);
      saveState();
      renderQuizBank(body);
    });
  });

  body.querySelectorAll('[data-check-fill]').forEach(btn => {
    btn.addEventListener('click', () => {
      const qid = btn.dataset.checkFill;
      const q = QUIZ_QUESTIONS.find(x => x.id === qid);
      const norm = s => s.replace(/\s+/g, '');
      let allOk = true;
      q.blanks.forEach((b, idx) => {
        const inp = body.querySelector(`#fill-${qid}-${idx}`);
        const ok = b.answers.some(a => norm(a) === norm(inp.value));
        inp.classList.remove('ok', 'bad');
        inp.classList.add(ok ? 'ok' : 'bad');
        if (!ok) allOk = false;
      });
      const exp = body.querySelector(`#exp-${qid}`);
      if (exp) exp.hidden = false;
      if (allOk) {
        state.quizAnswers[qid] = true;
        saveState();
        showToast('填空全对！漂亮！');
      } else {
        toggleMistake(qid, true);
        showToast('有空缺未匹配，已加入错题本并展开解析');
      }
    });
  });

  body.querySelectorAll('[data-reveal-sub]').forEach(btn => {
    btn.addEventListener('click', () => {
      const exp = body.querySelector(`#exp-${btn.dataset.revealSub}`);
      if (exp) exp.hidden = !exp.hidden;
    });
  });

  body.querySelectorAll('[data-toggle-mistake]').forEach(btn => {
    btn.addEventListener('click', () => {
      toggleMistake(btn.dataset.toggleMistake);
      renderQuizBank(body);
    });
  });
}

// --- Timed Mock Exam (20 Random TF + MC Questions) ---
function startNewMock() {
  const pool = QUIZ_QUESTIONS.filter(q => q.type === 'tf' || q.type === 'mc');
  const shuffled = [...pool].sort(() => Math.random() - 0.5);
  mockQuestions = shuffled.slice(0, 20);
  mockUserAnswers = {};
  mockSubmitted = false;
  mockTimeLeft = 1800;
  if (mockTimerHandle) clearInterval(mockTimerHandle);
  mockTimerHandle = setInterval(() => {
    if (mockTimeLeft > 0 && !mockSubmitted) {
      mockTimeLeft--;
      const tEl = document.getElementById('mock-timer-val');
      if (tEl) tEl.textContent = formatTime(mockTimeLeft);
    } else if (mockTimeLeft === 0 && !mockSubmitted) {
      mockSubmitted = true;
      clearInterval(mockTimerHandle);
      mockTimerHandle = null;
      renderRoute();
    }
  }, 1000);
}

function formatTime(sec) {
  const m = String(Math.floor(sec / 60)).padStart(2, '0');
  const s = String(sec % 60).padStart(2, '0');
  return `${m}:${s}`;
}

function renderMockExam(body) {
  if (mockQuestions.length === 0) startNewMock();

  let score = 0;
  if (mockSubmitted) {
    mockQuestions.forEach(q => {
      if (mockUserAnswers[q.id] === q.answer) score += 5;
      else toggleMistake(q.id, true);
    });
  }

  body.innerHTML = `
    <div class="mock-banner">
      <div>
        <strong>Java 期末限时模拟考（20 道随机客观题 · 满分 100 分）</strong>
        <div style="font-size:0.8rem; opacity:0.82;">已作答 ${Object.keys(mockUserAnswers).length} / ${mockQuestions.length} 题 · 交卷后错题自动存入错题本</div>
      </div>
      <div style="display:flex; align-items:center; gap:12px;">
        <span class="mock-timer" id="mock-timer-val">${mockSubmitted ? `${score} 分` : formatTime(mockTimeLeft)}</span>
        ${!mockSubmitted
          ? '<button type="button" class="btn banner-btn-light btn-sm" id="mock-submit-btn">立即交卷评分</button>'
          : '<button type="button" class="btn banner-btn-light btn-sm" id="mock-restart-btn">再抽一套新卷</button>'}
      </div>
    </div>

    ${mockQuestions.map((q, idx) => {
      const userVal = mockUserAnswers[q.id];
      const opts = q.type === 'tf'
        ? [{ v: true, t: '√ 正确' }, { v: false, t: '× 错误' }]
        : q.options.map((t, i) => ({ v: i, t }));
      return `
        <article class="card quiz-card">
          <div class="quiz-card-head">
            <div style="display:flex; gap:7px; align-items:center;">
              <span style="font-family:var(--font-mono); font-weight:700; color:var(--ink-muted);">第 ${idx + 1} 题 (5分)</span>
              ${typeBadge(q.type)}
              <span class="tag tag-neutral">${q.ch}</span>
            </div>
          </div>
          <div class="quiz-q-title">${escapeHtml(q.q)}</div>
          ${q.code ? `<div class="code-box" style="margin:8px 0 12px;"><pre class="code-box-body"><code>${highlightJava(q.code)}</code></pre></div>` : ''}
          <div class="choice-grid" ${q.type === 'tf' ? 'style="grid-template-columns:1fr 1fr;"' : ''}>
            ${opts.map(o => {
              let cls = '';
              if (!mockSubmitted && userVal === o.v) cls = 'selected';
              if (mockSubmitted) {
                if (o.v === q.answer) cls = 'correct';
                else if (userVal === o.v) cls = 'wrong';
              }
              return `<button type="button" class="choice-btn ${cls}" data-mock-q="${q.id}" data-mock-v="${o.v}" ${mockSubmitted ? 'disabled' : ''}>${escapeHtml(o.t)}</button>`;
            }).join('')}
          </div>
          ${mockSubmitted ? `<div class="quiz-explanation"><strong>${userVal === q.answer ? '得分 +5！' : '本题失分：'}</strong> ${escapeHtml(q.explain)}</div>` : ''}
        </article>
      `;
    }).join('')}
  `;

  body.querySelectorAll('[data-mock-q]').forEach(btn => {
    btn.addEventListener('click', () => {
      const qid = btn.dataset.mockQ;
      const q = mockQuestions.find(x => x.id === qid);
      const raw = btn.dataset.mockV;
      mockUserAnswers[qid] = q.type === 'tf' ? raw === 'true' : parseInt(raw, 10);
      renderMockExam(body);
    });
  });

  body.querySelector('#mock-submit-btn')?.addEventListener('click', () => {
    mockSubmitted = true;
    if (mockTimerHandle) { clearInterval(mockTimerHandle); mockTimerHandle = null; }
    renderMockExam(body);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  body.querySelector('#mock-restart-btn')?.addEventListener('click', () => {
    startNewMock();
    renderMockExam(body);
  });
}

// --- 3D Flip Flashcards ---
function renderFlashcards(body) {
  const card = FLASHCARDS[flashcardIdx];
  body.innerHTML = `
    <div class="flashcard-stage">
      <div style="text-align:center; margin-bottom:12px; font-size:0.86rem; color:var(--ink-muted);">
        点击卡片翻转查看答案 · 卡片 ${flashcardIdx + 1} / ${FLASHCARDS.length}
      </div>
      <div class="flashcard ${flashcardFlipped ? 'flipped' : ''}" id="active-flashcard" tabindex="0" role="button" aria-label="翻转记忆闪卡">
        <div class="flashcard-face">
          <span class="tag tag-indigo">${card.tag} · 考前必背</span>
          <div class="flashcard-q">${escapeHtml(card.q)}</div>
          <span style="font-size:0.8rem; color:var(--ink-muted); margin-top:8px;">点击翻面核对口诀 ↻</span>
        </div>
        <div class="flashcard-face flashcard-back">
          <span class="tag tag-teal">核心答案与避坑要点</span>
          <div class="flashcard-a">${escapeHtml(card.a)}</div>
          <span style="font-size:0.8rem; color:var(--ink-muted); margin-top:8px;">再次点击翻回问题</span>
        </div>
      </div>

      <div class="flashcard-nav">
        <button type="button" class="btn btn-secondary btn-sm" id="fc-prev">← 上一张</button>
        <button type="button" class="btn btn-soft btn-sm" id="fc-rand">随机抽一张</button>
        <button type="button" class="btn btn-primary btn-sm" id="fc-next">下一张 →</button>
      </div>
    </div>
  `;

  body.querySelector('#active-flashcard').addEventListener('click', () => {
    flashcardFlipped = !flashcardFlipped;
    renderFlashcards(body);
  });
  body.querySelector('#fc-prev').addEventListener('click', () => {
    flashcardIdx = (flashcardIdx - 1 + FLASHCARDS.length) % FLASHCARDS.length;
    flashcardFlipped = false; renderFlashcards(body);
  });
  body.querySelector('#fc-next').addEventListener('click', () => {
    flashcardIdx = (flashcardIdx + 1) % FLASHCARDS.length;
    flashcardFlipped = false; renderFlashcards(body);
  });
  body.querySelector('#fc-rand').addEventListener('click', () => {
    flashcardIdx = Math.floor(Math.random() * FLASHCARDS.length);
    flashcardFlipped = false; renderFlashcards(body);
  });
}

// ============================================================================
// VIEW 6: 考前 10 分钟急救卡 (Printable Emergency Cheat Sheet)
// ============================================================================
function renderCheatSheet(main) {
  main.innerHTML = `
    <div class="view-fade">
      <section class="page-banner" style="padding:26px 30px;">
        <div class="banner-kicker">LAST 10 MINUTES · 一页浓缩期末高频必背与避坑急救卡</div>
        <h1>考前 10 分钟急救速查卡</h1>
        <p class="banner-desc">把两份资料里失分率最高的公式、速查表、口诀与 30 秒检查清单浓缩成一页，支持直接打印或导出为 PDF 随身携带。</p>
        <div class="banner-actions">
          <button type="button" class="btn banner-btn-light" id="print-cheat-btn">打印 / 另存为 PDF</button>
        </div>
      </section>

      <div class="cheat-masonry">
        <section class="card cheat-card">
          <h3><span>1. 语法与基本类型红线</span><span class="tag tag-red">选择必考</span></h3>
          <ul class="cheat-list">
            <li><code>javac A.java</code> 编译出所有类的 <code>.class</code>；<code>java A</code> 运行<strong>绝不加 .class</strong>。</li>
            <li>最多 1 个 <code>public</code> 类且与文件名同名；无 <code>free/delete</code>；<code>goto/const</code> 是保留关键字；<code>sizeof/String/true/null/main/Public</code> <strong>不是</strong>关键字。</li>
            <li><code>byte</code> 1B（<strong>-128~127</strong>）；<code>float</code> 赋值加 <code>f</code>；<code>long</code> 超范围加 <code>L</code>；<code>boolean</code> 禁转 0/1。</li>
            <li>负数取模符号随被除数：<code>-10 % -3 == -1</code>；整数除法截断 <code>7 / 2 == 3</code>，小数写 <code>7 / 2.0</code>。</li>
            <li>自动提升：<code>byte/short/char → int → long → float → double</code>。</li>
          </ul>
        </section>

        <section class="card cheat-card">
          <h3><span>2. 长度三兄弟 & 输入输出陷阱</span><span class="tag tag-indigo">填空必背</span></h3>
          <ul class="cheat-list">
            <li><strong>数组</strong> <code>arr.length</code>（无括号）；<strong>String</strong> <code>s.length()</code>（有括号）；<strong>集合</strong> <code>list.size()</code>（有括号）。</li>
            <li>命令行 <code>java App a bb c</code>：<code>args</code> 不含类名，<code>args.length == 3</code>，<code>args[1] == "bb"</code>。</li>
            <li><code>sc.nextDouble()</code> 后若接 <code>sc.nextLine()</code>，中间必须补一句 <code>sc.nextLine();</code> 吃掉回车！</li>
            <li><code>printf</code>：<code>%s</code> 字符串、<code>%.2f</code> 两位小数、<code>%d</code> 整数、<code>%n</code> 换行。</li>
            <li><code>do-while</code> 至少执行 1 次；<code>break</code> 跳出整循环，<code>continue</code> 只跳本轮。</li>
          </ul>
        </section>

        <section class="card cheat-card">
          <h3><span>3. 面向对象、权限与多态铁律</span><span class="tag tag-red">大题核心</span></h3>
          <ul class="cheat-list">
            <li><code>Person p2 = p1;</code> 仅复制引用地址，不建新对象；基本类型按值传递不改原值。</li>
            <li>构造方法与类名同名、<strong>严禁写 void</strong>；手写有参构造后默认无参构造消失。</li>
            <li>权限阶梯：<code>private &lt; 默认 &lt; protected（同包+不同包子类）&lt; public</code>；顶层类/接口只允许 <code>public</code> 或默认。</li>
            <li><code>static</code> 块加载时执行 1 次；<code>static</code> 内禁用 <code>this/super</code>；<code>final</code> 方法可重载不可重写。</li>
            <li>构造链先父后子；多态口诀：<strong>编译看左边，运行看右边</strong>；实现接口方法必须加 <code>public</code>！</li>
          </ul>
        </section>

        <section class="card cheat-card">
          <h3><span>4. String、包装类与集合速查</span><span class="tag tag-amber">阅读高频</span></h3>
          <ul class="cheat-list">
            <li><code>==</code> 比地址，<code>equals()</code> 比内容；<code>s.concat("x")</code> 不改原串必须重新赋值。</li>
            <li><code>substring(s, e)</code> <strong>左闭右开</strong> <code>[s, e)</code>；<code>StringBuffer</code> 线程安全，<code>StringBuilder</code> 最快。</li>
            <li>包装类全在 <code>java.lang</code>：仅 <code>int→Integer</code>、<code>char→Character</code> 变长；解析用 <code>Integer.parseInt</code> / <code>Double.parseDouble</code>。</li>
            <li><code>TreeSet</code> 自动去重 + 自然升序；<code>Hashtable</code> 线程安全禁 null；<code>HashMap</code> 允许 null。</li>
          </ul>
        </section>

        <section class="card cheat-card">
          <h3><span>5. 异常、标准包与文件 I/O</span><span class="tag tag-teal">必背套路</span></h3>
          <ul class="cheat-list">
            <li>语法/编译错<strong>不属于</strong>异常；受检异常（<code>IOException/EOFException/InterruptedException</code>）必须 <code>try-catch</code> 或 <code>throws</code>。</li>
            <li><code>throws</code> 放方法头声明类型，<code>throw</code> 放方法体抛对象；多 <code>catch</code> 先子类后父类；<code>finally</code> 必执行。</li>
            <li><code>java.lang.*</code> 自动导入；Socket 网络编程在 <strong><code>java.net.*</code></strong>！</li>
            <li>追加写：<code>new FileOutputStream("a.txt", true)</code>；随机读写：<code>new RandomAccessFile("1.txt", "rw")</code>。</li>
            <li>结束标志：字节流 <code>read() == -1</code>；缓冲字符流 <code>readLine() == null</code>；数据流读写严格同序同型。</li>
          </ul>
        </section>

        <section class="card cheat-card">
          <h3><span>6. 多线程、Swing 与考场交卷 30 秒检查</span><span class="tag tag-indigo">稳拿满分</span></h3>
          <ul class="cheat-list">
            <li>推荐 <code>implements Runnable</code>；<strong>只有 <code>start()</code> 开新线程</strong>，<code>run()</code> 只是普通调用；<code>synchronized</code> 加互斥锁。</li>
            <li><code>JFrame / Frame</code> 默认 <strong>BorderLayout</strong>；<code>Panel / JPanel</code> 默认 <strong>FlowLayout</strong>；按钮点击监听 <strong><code>ActionListener</code></strong>。</li>
            <li><strong>高频手写公式</strong>：最值 <code>max = arr[0]</code>；转置 <code>new int[cols][rows]</code> + <code>t[j][i] = m[i][j]</code>；素数 <code>n &lt; 2</code> + <code>i*i &lt;= n</code>；辗转相除 <code>while(b!=0){t=a%b;a=b;b=t;}</code>。</li>
            <li><strong>交卷检查</strong>：① 构造没写 void？② 接口重写加 public？③ 数组循环没写 <code>&lt;=</code>？④ 关流了？</li>
          </ul>
        </section>
      </div>
    </div>
  `;

  main.querySelector('#print-cheat-btn').addEventListener('click', () => window.print());
}

// ============================================================================
// Global Search Modal (Ctrl+K / /)
// ============================================================================
function buildSearchIndex() {
  const items = [];
  ALL_SECTIONS.forEach(s => {
    items.push({
      type: '核心精讲',
      badge: 'tag-indigo',
      title: s.title,
      snippet: s.goal,
      haystack: `${s.title} ${s.goal} ${s.points.map(p => p.html).join(' ')} ${s.code || ''}`.toLowerCase(),
      go: () => navigate('chapters', s.id)
    });
  });
  ANNOTATED_LABS.forEach(l => {
    items.push({
      type: '手绘批注',
      badge: 'tag-red',
      title: `${l.codeId} ${l.title}`,
      snippet: l.subtitle,
      haystack: `${l.title} ${l.subtitle} ${l.lines.join(' ')} ${l.notes.map(n => n.title + n.body).join(' ')} ${l.tip}`.toLowerCase(),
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
      title: `#${idx + 1} ${q.q.slice(0, 44)}${q.q.length > 44 ? '…' : ''}`,
      snippet: q.explain,
      haystack: `${q.q} ${q.code || ''} ${q.explain} ${q.ch}`.toLowerCase(),
      go: () => {
        quizViewMode = 'bank';
        quizFilter = q.type;
        navigate('quiz', q.type);
        setTimeout(() => document.getElementById(`qcard-${q.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 80);
      }
    });
  });
  return items;
}

const SEARCH_INDEX = buildSearchIndex();

function initSearchModal() {
  const modal = document.getElementById('search-modal');
  const input = document.getElementById('global-search-input');
  const resultsEl = document.getElementById('global-search-results');

  const renderResults = (q) => {
    const kw = q.trim().toLowerCase();
    const matched = kw
      ? SEARCH_INDEX.filter(it => it.haystack.includes(kw)).slice(0, 14)
      : SEARCH_INDEX.slice(0, 8);

    if (matched.length === 0) {
      resultsEl.innerHTML = '<div style="padding:24px; text-align:center; color:var(--ink-muted); font-size:0.9rem;">未找到匹配考点，换个关键词试试（如 Scanner、protected、TreeSet）。</div>';
      return;
    }
    resultsEl.innerHTML = matched.map((m, idx) => `
      <button type="button" class="search-item" data-sidx="${idx}">
        <span class="search-item-title"><span class="tag ${m.badge}">${m.type}</span>${escapeHtml(m.title)}</span>
        <span class="search-item-snippet">${escapeHtml(m.snippet)}</span>
      </button>
    `).join('');

    resultsEl.querySelectorAll('.search-item').forEach((btn, idx) => {
      btn.addEventListener('click', () => {
        closeModal();
        matched[idx].go();
      });
    });
  };

  const openModal = () => {
    modal.hidden = false;
    input.value = '';
    renderResults('');
    setTimeout(() => input.focus(), 30);
  };
  const closeModal = () => { modal.hidden = true; };

  document.getElementById('open-search-btn').addEventListener('click', openModal);
  document.getElementById('close-search-btn').addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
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
      openModal();
    } else if (e.key === '/' && !['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) {
      e.preventDefault();
      openModal();
    } else if (e.key === 'Escape' && !modal.hidden) {
      closeModal();
    }
  });
}

// -------------------- Bootstrap --------------------
function init() {
  applyTheme();
  initSearchModal();

  document.getElementById('theme-toggle-btn').addEventListener('click', () => {
    state.theme = state.theme === 'dark' ? 'light' : 'dark';
    applyTheme();
    saveState();
    showToast(state.theme === 'dark' ? '已切换护眼夜间模式' : '已切换暖纸日间模式');
  });

  const menuBtn = document.getElementById('mobile-menu-btn');
  const drawer = document.getElementById('mobile-nav-drawer');
  menuBtn.addEventListener('click', () => {
    const nextHidden = !drawer.hidden;
    drawer.hidden = nextHidden;
    menuBtn.setAttribute('aria-expanded', String(!nextHidden));
  });

  document.getElementById('reset-progress-btn').addEventListener('click', () => {
    if (!confirm('确定要清空所有学习打卡、答题记录与错题本吗？')) return;
    state.doneSections = [];
    state.doneLabs = [];
    state.quizAnswers = {};
    state.mistakes = [];
    saveState();
    showToast('学习进度已重置');
    renderRoute();
  });

  window.addEventListener('hashchange', renderRoute);
  renderRoute();
}

init();
