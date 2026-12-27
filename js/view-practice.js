// ============================================================================
// view-practice.js — 三科通用清爽 4 卡练习场 + 章节/实验/篇目×题型双维刷题 / 错题 / 模考 / 闪卡
// ============================================================================
import {
  getSubject, getSubjState, save,
  qStatus, answerQuestion, resetQuestion, recordResult,
  mistakeQuestions, dueCards, rateCard, cardBox,
  showToast, escapeHtml, highlightContent, norm, shuffle, navigate, hashOf, ring
} from './core.js';
import { mascotSvg, speech } from './mascot.js';
import { getWbBankStats } from './wrongbook/storage.js';

const bank = { subjId: '', group: 'all', filter: 'all', pos: 0 };
let mockTimer = null;
export function stopQuizTimer() { if (mockTimer) { clearInterval(mockTimer); mockTimer = null; } }

function ensureBankSubj(subj) {
  if (bank.subjId !== subj.id) {
    bank.subjId = subj.id;
    bank.group = 'all';
    bank.filter = 'all';
    bank.pos = 0;
  }
}

function getGroupMeta(subj) {
  if (subj.quizGroupMode === 'physics') {
    return {
      tabLabel: '按实验',
      allLabel: '全部 12 实验',
      options: [
        ['all', '全部 12 个实验', '全部'],
        ...subj.allSections.map(s => [s.id, `${s.expNo} · ${s.shortLabel}`, s.expNo])
      ]
    };
  }
  if (subj.quizGroupMode === 'discrete') {
    return {
      tabLabel: '按篇目',
      allLabel: '全部 6 大篇',
      options: [
        ['all', '全部 6 大篇（全 19 章课后重点）', '全部'],
        ['第1篇', '第1篇 · 数理逻辑（第 1~5 章）', '第1篇'],
        ['第2篇', '第2篇 · 集合论（第 6~8 章）', '第2篇'],
        ['第3篇', '第3篇 · 代数结构（第 9~11 章）', '第3篇'],
        ['第4篇', '第4篇 · 组合数学（第 12~13 章）', '第4篇'],
        ['第5篇', '第5篇 · 图论（第 14~18 章）', '第5篇'],
        ['第6篇', '第6篇 · 初等数论（第 19 章）', '第6篇']
      ]
    };
  }
  return {
    tabLabel: '按章节',
    allLabel: '全部章节',
    options: [
      ['all', '全部章节（含实验拓展）', '全部'],
      ...subj.chapters.map((ch, i) => [String(i + 1), `第${i + 1}章 · ${ch.shortTitle}`, `第${i + 1}章`]),
      ['exp', '实验拓展 · 高频编程题', '实验拓展']
    ]
  };
}

function matchGroup(q, groupKey, subj) {
  if (groupKey === 'all') return true;
  if (subj.quizGroupMode === 'physics') return q.expId === groupKey;
  if (subj.quizGroupMode === 'discrete') return (q.ch || '').startsWith(groupKey);
  if (groupKey === 'exp') return (q.ch || '').includes('实验');
  const m = (q.ch || '').match(/第([\d/]+)章/);
  return m ? m[1].split('/').includes(groupKey) : false;
}

function matchType(q, f) {
  if (f === 'all') return true;
  if (f === 'todo') return !qStatus(q);
  if (f === 'bad') return qStatus(q) === 'bad';
  return q.type === f;
}

function qGroupTag(q) {
  if (q.expLabel) return `${q.expLabel} · ${q.expShort || ''}`.replace(/\s*·\s*$/, '');
  return q.ch || '';
}

function isCodeFill(q) {
  return q.type === 'fill' && !!(q.code && /__\(\d+\)__/.test(q.code));
}

function checkFillSlot(userVal, acceptedList, fuzzy = true) {
  const u = norm(userVal);
  if (!u) return false;
  return (acceptedList || []).some(ans => {
    const a = norm(ans);
    if (!a) return false;
    if (u === a) return true;
    if (fuzzy && a.length >= 4 && u.length >= 2 && (a.includes(u) || u.includes(a))) return true;
    return false;
  });
}

export function jumpToQuestion(id) {
  const subj = getSubject();
  ensureBankSubj(subj);
  const i = subj.quiz.findIndex(q => q.id === id);
  bank.group = 'all';
  bank.filter = 'all';
  bank.pos = Math.max(0, i);
  navigate('quiz', 'bank');
}

// ============================================================================
// 练习场入口（#quiz 无参数）—— 清爽 4 大卡片
// ============================================================================
export function renderPracticeHub(main) {
  stopQuizTimer();
  const subj = getSubject();
  const st = getSubjState();
  const ok = subj.quiz.filter(q => qStatus(q) === 'ok').length;
  const mis = Object.keys(st.mistakes).length;
  const due = dueCards().length;
  const lastMock = (st.mockHist || [])[0];

  const wbStats = getWbBankStats('original');

  main.innerHTML = `
  <div class="view-fade hub-wrap">
    ${speech('happy', `${subj.mascotName}练习场`, `<p>${escapeHtml(subj.name)}共收录 ${subj.quiz.length} 道精选题与 ${subj.flashcards.length} 张闪卡，每次专心练一件事！</p>`, 'compact', subj.id)}

    <div class="practice-cards">
      ${
        subj.id === 'java'
          ? `<a class="p-card p-green" href="#wrongbook">
              <span class="p-ico">🦅</span>
              <span class="p-mid">
                <strong>码小鹰 · Java 押题错题 33 题（多邻国专练）</strong>
                <small>山西大学三套押题卷 33 原题 + 33 变式 · 词条拼装、做错末尾复刷与速背红宝书</small>
              </span>
              <span class="p-pill ${wbStats.correct < 33 ? 'hot' : ''}">${wbStats.correct}/33</span>
            </a>`
          : ''
      }
      <a class="p-card p-blue" href="#quiz:bank" data-enter>
        <span class="p-ico">🎯</span>
        <span class="p-mid">
          <strong>专项题库刷题</strong>
          <small>${escapeHtml(subj.practiceSubtitle)}</small>
        </span>
        <span class="p-pill">${ok}/${subj.quiz.length}</span>
      </a>

      <a class="p-card p-coral" href="#quiz:review" data-enter>
        <span class="p-ico">🩹</span>
        <span class="p-mid">
          <strong>错题急救站</strong>
          <small>做错自动收录，同一题连续答对 2 次才清零</small>
        </span>
        <span class="p-pill ${mis ? 'hot' : ''}">${mis ? `${mis} 题` : '已清空'}</span>
      </a>

      <a class="p-card p-gold" href="#quiz:mock" data-enter>
        <span class="p-ico">⏱️</span>
        <span class="p-mid">
          <strong>30 分钟模拟考</strong>
          <small>${lastMock ? `上次成绩 ${lastMock.s}/${lastMock.t} · 含薄弱环节诊断` : `随机抽取 ${subj.mockCount} 题限时测 · 刷新不断计时`}</small>
        </span>
        <span class="p-pill">${subj.mockCount} 题</span>
      </a>

      <a class="p-card p-green" href="#quiz:flash" data-enter>
        <span class="p-ico">🃏</span>
        <span class="p-mid">
          <strong>间隔记忆闪卡</strong>
          <small>${subj.flashcards.length} 张高频结论 · 1 / 2 / 4 / 7 天抗遗忘曲线</small>
        </span>
        <span class="p-pill ${due ? 'hot' : ''}">${due ? `${due} 到期` : '已完成'}</span>
      </a>
    </div>
  </div>`;
}

export function renderQuiz(main, param) {
  stopQuizTimer();
  const subj = getSubject();
  ensureBankSubj(subj);
  if (!param) return renderPracticeHub(main);
  if (param === 'review') return renderReview(main);
  if (param === 'mock') return renderMock(main);
  if (param === 'flash' || param === 'flashcards') return renderFlash(main);
  if (subj.quizGroupMode === 'physics' && param.startsWith('exp-')) {
    bank.group = param; bank.filter = 'all'; bank.pos = 0;
  } else if (param !== 'bank' && subj.quizFilters.some(f => f[0] === param)) {
    bank.filter = param; bank.pos = 0;
  }
  return renderBank(main);
}

// ============================================================================
// 单题核心渲染器（供题库与错题重练复用）
// ============================================================================
function visualExplainHtml(q, show) {
  if (!show || !q.explainDiagram) return '';
  return `<div class="q-visual-explain">
    <div class="qve-head"><span>🎨 图形可视化解析</span><span class="tag tag-blue">一看就懂</span></div>
    ${q.explainDiagram}
  </div>`;
}

function renderQuestionBody(q, st, subj) {
  const hl = (txt) => highlightContent(txt, subj.highlightKind);
  const typeLabel = subj.quizTypes[q.type] || q.type;
  const head = `<div class="q-meta"><span class="tag tag-blue">${escapeHtml(typeLabel)}</span><span class="tag tag-soft">${escapeHtml(qGroupTag(q))}</span>${q.explainDiagram ? '<span class="tag tag-green">🎨 含图解</span>' : ''}</div>`;
  const diag = visualExplainHtml(q, !!(st.done || st.revealed));

  if (q.type === 'tf' || q.type === 'mc') {
    const choices = q.type === 'tf' ? [[true, '对 ✓'], [false, '错 ✗']] : q.options.map((o, i) => [i, o]);
    return head
      + `<h2 class="slide-q">${escapeHtml(q.q)}</h2>`
      + (q.code ? `<div class="code-card"><pre class="cc-body"><code>${hl(q.code)}</code></pre></div>` : '')
      + `<div class="duo-choices ${q.type}">
          ${choices.map(([v, l]) => {
            let cls = '';
            if (st.done) {
              if (v === q.answer) cls = 'correct';
              else if (v === st.chosen) cls = 'wrong';
            }
            return `<button type="button" class="duo-choice ${cls}" data-v="${v}" ${st.done ? 'disabled' : ''}>${escapeHtml(l)}</button>`;
          }).join('')}
        </div>`
      + diag;
  }

  if (q.type === 'fill') {
    if (isCodeFill(q)) {
      const parts = q.code.split(/__\(\d+\)__/);
      return head
        + `<h2 class="slide-q">${escapeHtml(q.q)}</h2>`
        + `<div class="code-card"><pre class="cc-body"><code>${parts.map((p, i) => hl(p) + (i < parts.length - 1
            ? `<input type="text" class="slot-input ${st.fillRes ? (st.fillRes[i] ? 'ok' : 'bad') : ''}" data-fi="${i}" value="${escapeHtml((st.fillVals || [])[i] || '')}" size="11" placeholder="(${i + 1})" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" />` : '')).join('')}</code></pre></div>`
        + diag;
    }

    const parts = q.q.split(/_{3,}/);
    const blankCount = Math.max(1, parts.length - 1);
    const sentenceHtml = parts.length > 1
      ? parts.map((p, i) => escapeHtml(p) + (i < parts.length - 1
          ? `<input type="text" class="slot-input ${st.fillRes ? (st.fillRes[i] ? 'ok' : 'bad') : ''}" data-fi="${i}" value="${escapeHtml((st.fillVals || [])[i] || '')}" placeholder="空(${i + 1})" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" />`
          : '')).join('')
      : escapeHtml(q.q) + `<div style="margin-top:10px;"><input type="text" class="slot-input ${st.fillRes ? (st.fillRes[0] ? 'ok' : 'bad') : ''}" data-fi="0" value="${escapeHtml((st.fillVals || [])[0] || '')}" placeholder="请输入答案" style="width:100%" autocomplete="off" /></div>`;

    return head
      + `<div class="fill-sentence-card">${sentenceHtml}</div>`
      + (st.done || st.revealed
          ? `<div class="fill-ans-box"><b>标准答案：</b>${escapeHtml(q.answerText || (q.blanks || []).map(b => b.answers[0]).join('；'))}${q.explain ? `<div style="margin-top:6px;color:var(--ink-body);font-size:0.86rem;">${escapeHtml(q.explain)}</div>` : ''}</div>`
          : `<p class="slide-hint" style="margin-top:6px;">共 ${blankCount} 空，可填数值、符号或关键词；也可点「看答案」自评。</p>`)
      + diag;
  }

  // read / short / think / code
  const isCode = q.type === 'code';
  return head
    + `<h2 class="slide-q">${escapeHtml(q.q)}</h2>`
    + (q.code ? `<div class="code-card"><pre class="cc-body"><code>${hl(q.code)}</code></pre></div>` : '')
    + (st.revealed ? `<div class="recall-ans-card"><div class="ra-label">参考答案与解析</div>
        ${isCode ? `<div class="code-card"><pre class="cc-body"><code>${hl(q.answerText)}</code></pre></div>` : `<pre class="ans-plain">${escapeHtml(q.answerText)}</pre>`}
        ${q.explain ? `<p class="ra-exp">${escapeHtml(q.explain)}</p>` : ''}</div>` : '')
    + diag;
}

// ============================================================================
// 全屏题库刷题（#quiz:bank —— 双维筛选）
// ============================================================================
function renderBank(main) {
  const subj = getSubject();
  const rootSt = getSubjState();
  const gm = getGroupMeta(subj);
  const bankIds = () => subj.quiz.filter(q => matchGroup(q, bank.group, subj) && matchType(q, bank.filter)).map(q => q.id);

  let ids = bankIds();
  if (bank.pos >= ids.length) bank.pos = Math.max(0, ids.length - 1);
  let sheetOpen = false;
  let sheetTab = 'group';
  let st = {};

  const statusFilters = subj.quizFilters.filter(([k]) => ['all', 'todo', 'bad'].includes(k));
  const typeFilters = subj.quizFilters.filter(([k]) => !['all', 'todo', 'bad'].includes(k));

  const loadCurrent = () => {
    st = {};
    if (!ids.length) return;
    const q = subj.quiz.find(x => x.id === ids[bank.pos]);
    if ((q.type === 'tf' || q.type === 'mc') && (q.id in rootSt.quizAnswers)) {
      const ch = rootSt.quizAnswers[q.id];
      st = { done: true, ok: ch === q.answer, chosen: ch };
    }
  };
  loadCurrent();

  const draw = () => {
    const q = ids.length ? subj.quiz.find(x => x.id === ids[bank.pos]) : null;
    const pct = ids.length ? Math.round(((bank.pos + 1) / ids.length) * 100) : 100;
    const grpEntry = gm.options.find(c => c[0] === bank.group);
    const grpFull = grpEntry ? grpEntry[1] : gm.allLabel;
    const grpShort = grpEntry ? (grpEntry[2] || grpEntry[1]) : '全部';
    const fLabel = subj.quizFilters.find(f => f[0] === bank.filter)?.[1] || '全部';
    const hasFilter = bank.group !== 'all' || bank.filter !== 'all';
    const topLabel = !hasFilter ? '筛选'
      : bank.group === 'all' ? fLabel
      : bank.filter === 'all' ? grpShort
      : `${grpShort}·${fLabel}`;

    let stage = '';
    let footer = '';
    if (!q) {
      stage = `<div class="lesson-center">
        ${mascotSvg('celebrate', 96, subj.id)}
        <h2>${bank.filter === 'bad' ? '当前范围没有做错的题！' : '该组合下暂无题目'}</h2>
        <p class="lesson-goal">${escapeHtml(grpFull)} · ${escapeHtml(fLabel)}</p>
        <div class="empty-filter-btns">
          ${bank.filter !== 'all' ? '<button type="button" class="duo-btn duo-blue btn-sm" data-clear-type>看当前范围全部题型</button>' : ''}
          <button type="button" class="duo-btn duo-green btn-sm" data-reset-filter>看全部 ${subj.quiz.length} 题</button>
        </div>
      </div>`;
      footer = `<a class="duo-btn duo-ghost btn-block" href="#quiz" data-back="#quiz">返回练习场</a>`;
    } else {
      stage = `<div class="lesson-stack">${renderQuestionBody(q, st, subj)}</div>`;
      if (st.done) {
        footer = `<div class="feedback-tray ${st.ok ? 'ok' : 'bad'}">
          <div class="ft-head"><strong>${st.ok ? '✓ 回答正确 +5 XP' : '✗ 已记录到错题急救站'}</strong>
            <button type="button" class="mini-pill-btn" data-redo>重做</button>
          </div>
          <p>${escapeHtml(q.explain || '对照上方参考答案巩固关键步骤。')}</p>
          <div class="ft-btns">
            <button type="button" class="duo-btn duo-ghost" data-step="-1" ${bank.pos === 0 ? 'disabled' : ''}>‹</button>
            <button type="button" class="duo-btn ${st.ok ? 'duo-green' : 'duo-coral'} flex1" data-step="1">${bank.pos === ids.length - 1 ? '已是最后一题' : '下一题 ›'}</button>
          </div>
        </div>`;
      } else if (q.type === 'fill') {
        footer = st.revealed
          ? `<button type="button" class="duo-btn duo-coral flex1" data-rate="0">没写准（入错题）</button>
             <button type="button" class="duo-btn duo-green flex1" data-rate="1">意思全对！+5 XP</button>`
          : `<button type="button" class="duo-btn duo-ghost" data-step="-1" ${bank.pos === 0 ? 'disabled' : ''}>‹</button>
             <button type="button" class="duo-btn duo-ghost" data-show-fill>看答案</button>
             <button type="button" class="duo-btn duo-green flex1" data-check-fill>核对填空</button>`;
      } else if (q.type === 'read' || q.type === 'short' || q.type === 'think' || q.type === 'code') {
        footer = st.revealed
          ? `<button type="button" class="duo-btn duo-coral flex1" data-rate="0">没答全</button>
             <button type="button" class="duo-btn duo-green flex1" data-rate="1">我答对了</button>`
          : `<button type="button" class="duo-btn duo-ghost" data-step="-1" ${bank.pos === 0 ? 'disabled' : ''}>‹</button>
             <button type="button" class="duo-btn duo-blue flex1" data-reveal>想好了，看参考答案</button>
             <button type="button" class="duo-btn duo-ghost" data-step="1" ${bank.pos === ids.length - 1 ? 'disabled' : ''}>›</button>`;
      } else {
        footer = `<button type="button" class="duo-btn duo-ghost" data-step="-1" ${bank.pos === 0 ? 'disabled' : ''}>‹ 上一题</button>
          <span class="foot-tip">点选答案作答</span>
          <button type="button" class="duo-btn duo-ghost" data-step="1" ${bank.pos === ids.length - 1 ? 'disabled' : ''}>跳过 ›</button>`;
      }
    }

    let sheetBody = '';
    if (sheetTab === 'group') {
      sheetBody = `<div class="fl-list">
        ${gm.options.map(([k, l]) => {
          const cnt = subj.quiz.filter(x => matchGroup(x, k, subj) && matchType(x, bank.filter)).length;
          const active = bank.group === k;
          return `<button type="button" class="fl-row ${active ? 'active' : ''} ${cnt === 0 ? 'zero' : ''}" data-grp="${escapeHtml(k)}">
            <span class="fl-name">${escapeHtml(l)}</span>
            <span class="fl-meta"><b>${cnt} 题</b>${active ? '<i class="fl-chk">✓</i>' : ''}</span>
          </button>`;
        }).join('')}
      </div>`;
    } else if (sheetTab === 'type') {
      sheetBody = `
        <div class="ft-block">
          <div class="filter-sec-label">刷题状态</div>
          <div class="ft-status-grid">
            ${statusFilters.map(([k, l]) => {
              const cnt = subj.quiz.filter(x => matchGroup(x, bank.group, subj) && matchType(x, k)).length;
              return `<button type="button" class="ft-card ${bank.filter === k ? 'active' : ''} ${cnt === 0 ? 'zero' : ''}" data-f="${escapeHtml(k)}">
                <span>${escapeHtml(l)}</span><b>${cnt}</b>
              </button>`;
            }).join('')}
          </div>
        </div>
        <div class="ft-block">
          <div class="filter-sec-label">选择题型（${escapeHtml(grpShort)}范围）</div>
          <div class="ft-type-grid">
            ${typeFilters.map(([k, l]) => {
              const cnt = subj.quiz.filter(x => matchGroup(x, bank.group, subj) && matchType(x, k)).length;
              return `<button type="button" class="ft-card ${bank.filter === k ? 'active' : ''} ${cnt === 0 ? 'zero' : ''}" data-f="${escapeHtml(k)}">
                <span>${escapeHtml(l)}</span><b>${cnt} 题</b>
              </button>`;
            }).join('')}
          </div>
        </div>`;
    } else {
      sheetBody = `
        <div class="qgrid-legend">
          <span><i class="ql-dot ok"></i>已做对</span>
          <span><i class="ql-dot bad"></i>做错过</span>
          <span><i class="ql-dot"></i>未作答</span>
          <b class="ql-cnt">共 ${ids.length} 题</b>
        </div>
        ${ids.length ? `
          <div class="qgrid-v3">
            ${ids.map((id, i) => {
              const item = subj.quiz.find(x => x.id === id);
              const s = qStatus(item);
              return `<button type="button" class="qcell ${s || ''} ${i === bank.pos ? 'cur' : ''}" data-go="${i}">${i + 1}</button>`;
            }).join('')}
          </div>` : '<p class="slide-hint">该组合下暂无题目，可切换其他章节或题型。</p>'}`;
    }

    main.innerHTML = `
      <div class="immersive view-fade">
        <header class="im-top">
          <a href="#quiz" class="icon-circle" data-back="#quiz" aria-label="返回练习场">✕</a>
          <div class="im-bar"><i style="width:${pct}%"></i></div>
          <button type="button" class="mini-pill-btn ${hasFilter ? 'on' : ''}" data-open-sheet>${escapeHtml(topLabel)} · ${ids.length ? `${bank.pos + 1}/${ids.length}` : '0'} ▾</button>
        </header>
        <div class="im-stage">${stage}</div>
        <footer class="im-foot ${st.done ? 'tray' : ''}">${footer}</footer>

        <div class="ov-backdrop" id="q-sheet" ${sheetOpen ? '' : 'hidden'}>
          <div class="ov-sheet qsheet-clean">
            <div class="ov-head">
              <div>
                <div class="ov-kicker">${escapeHtml(subj.name)} · 共 ${subj.quiz.length} 题</div>
                <h3>筛选与跳题</h3>
              </div>
              <button type="button" class="icon-circle" data-close-sheet aria-label="关闭">✕</button>
            </div>
            <div class="qsheet-tabs">
              <div class="sim-seg">
                <button type="button" class="sim-seg-btn ${sheetTab === 'group' ? 'active' : ''}" data-stab="group">${escapeHtml(gm.tabLabel)}${bank.group !== 'all' ? ' · 已选' : ''}</button>
                <button type="button" class="sim-seg-btn ${sheetTab === 'type' ? 'active' : ''}" data-stab="type">题型与状态${bank.filter !== 'all' ? ' · 已选' : ''}</button>
                <button type="button" class="sim-seg-btn ${sheetTab === 'grid' ? 'active' : ''}" data-stab="grid">题号 (${ids.length})</button>
              </div>
            </div>
            <div class="ov-body">${sheetBody}</div>
            <div class="qsheet-foot">
              ${hasFilter ? '<button type="button" class="duo-btn duo-ghost btn-sm" data-reset-filter>重置</button>' : ''}
              <button type="button" class="duo-btn duo-green btn-sm flex1" data-close-sheet>${ids.length ? `开始刷这 ${ids.length} 题` : '关闭'}</button>
            </div>
          </div>
        </div>
      </div>`;
  };

  main.onclick = (e) => {
    const t = e.target;
    if (t.closest('[data-open-sheet]')) { sheetOpen = true; draw(); return; }
    if (t.closest('[data-close-sheet]') || t.id === 'q-sheet') { sheetOpen = false; draw(); return; }
    const stab = t.closest('[data-stab]');
    if (stab) { sheetTab = stab.dataset.stab; draw(); return; }

    if (t.closest('[data-reset-filter]')) {
      bank.group = 'all'; bank.filter = 'all'; bank.pos = 0; ids = bankIds(); loadCurrent(); draw(); return;
    }
    if (t.closest('[data-clear-type]')) {
      bank.filter = 'all'; bank.pos = 0; ids = bankIds(); loadCurrent(); draw(); return;
    }

    const grpBtn = t.closest('[data-grp]');
    if (grpBtn) { bank.group = grpBtn.dataset.grp; bank.pos = 0; ids = bankIds(); loadCurrent(); draw(); return; }
    const f = t.closest('[data-f]');
    if (f) { bank.filter = f.dataset.f; bank.pos = 0; ids = bankIds(); loadCurrent(); draw(); return; }
    const go = t.closest('[data-go]');
    if (go) { bank.pos = Number(go.dataset.go); sheetOpen = false; loadCurrent(); draw(); window.scrollTo({ top: 0, behavior: 'instant' }); return; }

    const step = t.closest('[data-step]');
    if (step) {
      const n = bank.pos + Number(step.dataset.step);
      if (n < 0 || n >= ids.length) { showToast(n < 0 ? '已经是第一题' : '已经是最后一题'); return; }
      bank.pos = n; loadCurrent(); draw(); window.scrollTo({ top: 0, behavior: 'instant' }); return;
    }

    const q = ids.length ? subj.quiz.find(x => x.id === ids[bank.pos]) : null;
    if (!q) return;

    const choice = t.closest('.duo-choice[data-v]');
    if (choice && !choice.disabled) {
      const chosen = q.type === 'tf' ? choice.dataset.v === 'true' : Number(choice.dataset.v);
      const ok = chosen === q.answer;
      answerQuestion(q, ok, chosen);
      st = { done: true, ok, chosen };
      draw();
      return;
    }
    if (t.closest('[data-redo]')) { resetQuestion(q); st = {}; draw(); return; }
    if (t.closest('[data-check-fill]')) {
      const inps = [...main.querySelectorAll('.slot-input')];
      const vals = inps.map(x => x.value);
      const codeStyle = isCodeFill(q);
      const res = vals.map((v, i) => checkFillSlot(v, (q.blanks[i] || q.blanks[0]).answers, !codeStyle));
      const ok = res.every(Boolean);
      if (ok || codeStyle) {
        answerQuestion(q, ok);
        st = { done: true, ok, fillVals: vals, fillRes: res };
      } else {
        st = { revealed: true, fillVals: vals, fillRes: res };
      }
      draw();
      return;
    }
    if (t.closest('[data-show-fill]')) {
      if (isCodeFill(q)) {
        const vals = q.blanks.map(b => b.answers[0]);
        answerQuestion(q, false);
        st = { done: true, ok: false, fillVals: vals, fillRes: vals.map(() => true) };
      } else {
        const vals = [...main.querySelectorAll('.slot-input')].map(x => x.value);
        st = { revealed: true, fillVals: vals };
      }
      draw();
      return;
    }
    if (t.closest('[data-reveal]')) { st.revealed = true; draw(); return; }
    const rate = t.closest('[data-rate]');
    if (rate) {
      const ok = rate.dataset.rate === '1';
      answerQuestion(q, ok);
      st = { ...st, done: true, ok };
      draw();
    }
  };
  draw();
}

// ============================================================================
// 全屏错题急救站（#quiz:review —— 连续答对 2 次清零）
// ============================================================================
function renderReview(main) {
  const subj = getSubject();
  const rootSt = getSubjState();
  const queue = mistakeQuestions().map(q => q.id);
  const total = queue.length;
  let cleared = 0;
  let st = {};

  const draw = () => {
    if (!queue.length) {
      main.innerHTML = `
        <div class="immersive view-fade">
          <header class="im-top"><a href="#quiz" class="icon-circle" data-back="#quiz" aria-label="返回">✕</a><div class="im-bar"><i style="width:100%"></i></div></header>
          <div class="im-stage"><div class="lesson-center celebrate-screen">
            <div class="hero-mascot bounce">${mascotSvg('celebrate', 112, subj.id)}</div>
            <h1 class="cel-title">${total ? '本轮错题全部清零！' : '错题急救站是空的！'}</h1>
            <p class="cel-sub">${total ? `共清零 ${total} 题，每题都连续答对了 2 次，真稳！` : '做错的题会自动来这里，连对 2 次才能过关。'}</p>
          </div></div>
          <footer class="im-foot"><a class="duo-btn duo-green btn-block" href="#quiz" data-back="#quiz">回到练习场</a></footer>
        </div>`;
      return;
    }

    const q = subj.quiz.find(x => x.id === queue[0]);
    const streak = rootSt.mistakes[q.id] || 0;
    const pct = total ? Math.round((cleared / total) * 100) : 0;

    let footer = '';
    if (st.done) {
      const nowCleared = !(q.id in rootSt.mistakes);
      footer = `<div class="feedback-tray ${st.ok ? 'ok' : 'bad'}">
        <div class="ft-head"><strong>${nowCleared ? '🎉 本题已清零！' : st.ok ? '✓ 再答对 1 次就清零！' : '✗ 连对归零，稍后再战'}</strong></div>
        <p>${escapeHtml(q.explain || '记住要点，下轮一举拿下！')}</p>
        <button type="button" class="duo-btn ${st.ok ? 'duo-green' : 'duo-coral'} btn-block" data-next-mis>下一题 ›</button>
      </div>`;
    } else if (q.type === 'fill') {
      footer = st.revealed
        ? `<button type="button" class="duo-btn duo-coral flex1" data-rate="0">没写准</button>
           <button type="button" class="duo-btn duo-green flex1" data-rate="1">意思全对</button>`
        : `<button type="button" class="duo-btn duo-ghost" data-show-fill>看答案</button>
           <button type="button" class="duo-btn duo-green flex1" data-check-fill>核对填空</button>`;
    } else if (q.type === 'read' || q.type === 'short' || q.type === 'think' || q.type === 'code') {
      footer = st.revealed
        ? `<button type="button" class="duo-btn duo-coral flex1" data-rate="0">没答对</button>
           <button type="button" class="duo-btn duo-green flex1" data-rate="1">我答对了</button>`
        : `<button type="button" class="duo-btn duo-blue btn-block" data-reveal>想好了，看参考答案</button>`;
    } else {
      footer = `<span class="foot-tip">连对 2 次即可移出错题站</span>`;
    }

    main.innerHTML = `
      <div class="immersive view-fade">
        <header class="im-top">
          <a href="#quiz" class="icon-circle" data-back="#quiz" aria-label="返回练习场">✕</a>
          <div class="im-bar"><i style="width:${pct}%"></i></div>
          <span class="streak-pill">连对 ${streak}/2 ${'●'.repeat(streak)}${'○'.repeat(2 - streak)}</span>
        </header>
        <div class="im-stage"><div class="lesson-stack">${renderQuestionBody(q, st, subj)}</div></div>
        <footer class="im-foot ${st.done ? 'tray' : ''}">${footer}</footer>
      </div>`;
  };

  main.onclick = (e) => {
    const t = e.target;
    if (t.closest('[data-next-mis]')) {
      const id = queue.shift();
      if (id in rootSt.mistakes) queue.push(id); else cleared++;
      st = {};
      draw();
      window.scrollTo({ top: 0, behavior: 'instant' });
      return;
    }
    if (!queue.length) return;
    const q = subj.quiz.find(x => x.id === queue[0]);

    const choice = t.closest('.duo-choice[data-v]');
    if (choice && !choice.disabled) {
      const chosen = q.type === 'tf' ? choice.dataset.v === 'true' : Number(choice.dataset.v);
      const ok = chosen === q.answer;
      answerQuestion(q, ok, chosen);
      st = { done: true, ok, chosen };
      draw();
      return;
    }
    if (t.closest('[data-check-fill]')) {
      const vals = [...main.querySelectorAll('.slot-input')].map(x => x.value);
      const codeStyle = isCodeFill(q);
      const res = vals.map((v, i) => checkFillSlot(v, (q.blanks[i] || q.blanks[0]).answers, !codeStyle));
      const ok = res.every(Boolean);
      if (ok || codeStyle) {
        answerQuestion(q, ok);
        st = { done: true, ok, fillVals: vals, fillRes: res };
      } else {
        st = { revealed: true, fillVals: vals, fillRes: res };
      }
      draw();
      return;
    }
    if (t.closest('[data-show-fill]')) {
      if (isCodeFill(q)) {
        const vals = q.blanks.map(b => b.answers[0]);
        answerQuestion(q, false);
        st = { done: true, ok: false, fillVals: vals, fillRes: vals.map(() => true) };
      } else {
        const vals = [...main.querySelectorAll('.slot-input')].map(x => x.value);
        st = { revealed: true, fillVals: vals };
      }
      draw();
      return;
    }
    if (t.closest('[data-reveal]')) { st.revealed = true; draw(); return; }
    const rate = t.closest('[data-rate]');
    if (rate) {
      const ok = rate.dataset.rate === '1';
      answerQuestion(q, ok);
      st = { ...st, done: true, ok };
      draw();
    }
  };
  draw();
}

// ============================================================================
// 全屏限时模拟考（#quiz:mock）
// ============================================================================
const fmt = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

function weakLinks(qs, subj) {
  const bucket = {};
  if (subj.quizGroupMode === 'physics') {
    qs.forEach(q => { if (q.expId) bucket[q.expId] = (bucket[q.expId] || 0) + 1; });
    return Object.entries(bucket).sort((a, b) => b[1] - a[1]).map(([id, c]) => {
      const sec = subj.allSections.find(s => s.id === id);
      return sec ? `<a class="weak-pill" href="${hashOf('chapters', sec.id)}">${escapeHtml(sec.expNo)} ${escapeHtml(sec.shortLabel)} <b>${c} 题错</b></a>` : '';
    }).join('');
  }
  if (subj.quizGroupMode === 'discrete') {
    qs.forEach(q => {
      const m = (q.ch || '').match(/第(\d+)篇/);
      if (m) bucket[m[1]] = (bucket[m[1]] || 0) + 1;
    });
    return Object.entries(bucket).sort((a, b) => b[1] - a[1]).map(([k, c]) => {
      const ch = subj.chapters[Number(k) - 1];
      return ch ? `<a class="weak-pill" href="${hashOf('chapters', ch.sections[0].id)}">第${k}篇 ${escapeHtml(ch.shortTitle)} <b>${c} 题错</b></a>` : '';
    }).join('');
  }
  qs.forEach(q => {
    if ((q.ch || '').includes('实验')) { bucket['labs'] = (bucket['labs'] || 0) + 1; return; }
    const m = (q.ch || '').match(/第([\d/]+)章/);
    (m ? m[1].split('/') : []).forEach(n => { bucket[n] = (bucket[n] || 0) + 1; });
  });
  return Object.entries(bucket).sort((a, b) => b[1] - a[1]).map(([k, c]) => {
    if (k === 'labs') return `<a class="weak-pill" href="#labs">实验拓展 <b>${c} 题错</b></a>`;
    const ch = subj.chapters[Number(k) - 1];
    return ch ? `<a class="weak-pill" href="${hashOf('chapters', `${k}.1`)}">第${k}章 ${escapeHtml(ch.shortTitle)} <b>${c} 题错</b></a>` : '';
  }).join('');
}

function pickMockPool(subj) {
  const pool = subj.quiz.filter(q => q.type === 'tf' || q.type === 'mc');
  if (subj.quizGroupMode === 'physics') {
    const picked = [];
    const seen = new Set();
    subj.allSections.forEach(sec => {
      const sub = shuffle(pool.filter(q => q.expId === sec.id)).slice(0, 2);
      sub.forEach(q => { picked.push(q); seen.add(q.id); });
    });
    const rest = shuffle(pool.filter(q => !seen.has(q.id)));
    return shuffle([...picked, ...rest].slice(0, subj.mockCount));
  }
  return shuffle(pool).slice(0, subj.mockCount);
}

function renderMock(main) {
  const subj = getSubject();
  const rootSt = getSubjState();
  const hl = (txt) => highlightContent(txt, subj.highlightKind);
  const mockKey = `shiguang_mock_v3_${subj.id}`;
  const loadMock = () => { try { return JSON.parse(sessionStorage.getItem(mockKey)); } catch (_) { return null; } };
  const saveMock = (obj) => { try { sessionStorage.setItem(mockKey, JSON.stringify(obj)); } catch (_) { /* ignore */ } };

  let m = loadMock();
  const hist = rootSt.mockHist || [];

  const start = () => {
    const picked = pickMockPool(subj);
    m = { ids: picked.map(q => q.id), answers: {}, endAt: Date.now() + 30 * 60 * 1000, submitted: false };
    saveMock(m);
    draw();
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const submit = (auto) => {
    if (m.submitted) return;
    stopQuizTimer();
    const qs = m.ids.map(id => subj.quiz.find(q => q.id === id)).filter(Boolean);
    let score = 0;
    qs.forEach(q => {
      const ok = m.answers[q.id] === q.answer;
      if (ok) score++;
      recordResult(q, ok);
    });
    m.submitted = true;
    m.score = score;
    m.used = Math.min(1800, Math.round((Date.now() - (m.endAt - 1800000)) / 1000));
    saveMock(m);
    rootSt.mockHist = [{ d: new Date().toLocaleDateString('zh-CN'), s: score, t: qs.length }, ...(rootSt.mockHist || [])].slice(0, 5);
    save();
    if (auto) showToast('时间到，已自动交卷');
    draw();
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const draw = () => {
    stopQuizTimer();
    if (!m) {
      const hasTf = subj.quiz.some(q => q.type === 'tf');
      main.innerHTML = `
        <div class="immersive view-fade">
          <header class="im-top"><a href="#quiz" class="icon-circle" data-back="#quiz" aria-label="返回练习场">✕</a><span class="im-title">${escapeHtml(subj.name)} · 限时模拟考</span></header>
          <div class="im-stage"><div class="lesson-center">
            ${mascotSvg('cool', 96, subj.id)}
            <h1 class="lesson-title">30 分钟全真摸底</h1>
            <p class="lesson-goal">${hasTf ? `${subj.mockCount} 题判断 + 单选随机抽卷` : `${subj.mockCount} 道课后重点单选随机抽卷`}，交卷立刻诊断薄弱板块，错题自动进入急救站。</p>
            ${hist.length ? `<div class="hist-strip"><span>最近成绩</span>${hist.map(h => `<b>${h.s}/${h.t}</b>`).join('')}</div>` : ''}
          </div></div>
          <footer class="im-foot"><button type="button" class="duo-btn duo-green btn-block" data-start>开始模考 ›</button></footer>
        </div>`;
      main.querySelector('[data-start]').onclick = start;
      return;
    }

    const qs = m.ids.map(id => subj.quiz.find(q => q.id === id)).filter(Boolean);
    if (m.submitted) {
      const wrong = qs.filter(q => m.answers[q.id] !== q.answer);
      const pct = qs.length ? Math.round((m.score / qs.length) * 100) : 0;
      main.innerHTML = `
        <div class="immersive view-fade">
          <header class="im-top"><a href="#quiz" class="icon-circle" data-back="#quiz" aria-label="返回练习场">✕</a><span class="im-title">模考报告</span></header>
          <div class="im-stage"><div class="lesson-stack">
            <div class="mock-res-card">
              <div class="ring-wrap">${ring(pct, 92, 9)}<div class="ring-tx">${m.score}<small>/${qs.length}</small></div></div>
              <div>
                <h2>${pct >= 90 ? '稳拿高分！' : pct >= 60 ? '及格啦，还能更稳' : '先把薄弱板块补一补'}</h2>
                <p>用时 ${fmt(m.used || 0)} · 正确率 ${pct}%</p>
              </div>
            </div>
            ${wrong.length ? `<div class="bite-card"><div class="sb-label">薄弱诊断（点一下直达闯关）</div><div class="weak-wrap">${weakLinks(wrong, subj)}</div></div>` : ''}
            ${wrong.map(q => {
              const mine = m.answers[q.id];
              const lab = v => q.type === 'tf' ? (v ? '对' : '错') : q.options[v];
              return `<div class="bite-card">
                <div class="q-meta"><span class="tag tag-blue">${escapeHtml(subj.quizTypes[q.type] || q.type)}</span><span class="tag tag-soft">${escapeHtml(qGroupTag(q))}</span></div>
                <p class="mock-rev-q">${escapeHtml(q.q)}</p>
                ${q.code ? `<div class="code-card"><pre class="cc-body"><code>${hl(q.code)}</code></pre></div>` : ''}
                <p class="rev-bad">你的答案：${mine === undefined ? '未作答' : escapeHtml(lab(mine))}</p>
                <p class="rev-ok">正确答案：${escapeHtml(lab(q.answer))}</p>
                <p class="ra-exp">${escapeHtml(q.explain || '')}</p>
                ${q.explainDiagram ? `<div style="margin-top:10px">${q.explainDiagram}</div>` : ''}
              </div>`;
            }).join('')}
          </div></div>
          <footer class="im-foot">
            <button type="button" class="duo-btn duo-ghost" data-again>再考一次</button>
            ${wrong.length ? '<a class="duo-btn duo-green flex1" href="#quiz:review" data-replace>去错题急救站 ›</a>' : '<a class="duo-btn duo-green flex1" href="#quiz" data-back="#quiz">返回练习场</a>'}
          </footer>
        </div>`;
      main.querySelector('[data-again]').onclick = () => { m = null; try { sessionStorage.removeItem(mockKey); } catch (_) { /* ignore */ } draw(); };
      return;
    }

    main.innerHTML = `
      <div class="immersive view-fade">
        <header class="im-top">
          <a href="#quiz" class="icon-circle" data-back="#quiz" aria-label="暂停返回">✕</a>
          <span class="mock-clock" id="mock-time">--:--</span>
          <span class="im-count" id="mock-count">0/${qs.length}</span>
          <button type="button" class="duo-btn duo-green btn-sm" data-submit>交卷</button>
        </header>
        <div class="im-stage"><div class="lesson-stack">
          ${qs.map((q, i) => {
            const choices = q.type === 'tf' ? [[true, '对 ✓'], [false, '错 ✗']] : q.options.map((o, k) => [k, o]);
            return `<div class="bite-card mock-q" data-id="${q.id}">
              <div class="q-meta"><span class="q-idx">${i + 1}</span><span class="tag tag-blue">${escapeHtml(subj.quizTypes[q.type] || q.type)}</span><span class="tag tag-soft">${escapeHtml(qGroupTag(q))}</span></div>
              <p class="mock-rev-q">${escapeHtml(q.q)}</p>
              ${q.code ? `<div class="code-card"><pre class="cc-body"><code>${hl(q.code)}</code></pre></div>` : ''}
              <div class="duo-choices ${q.type}">${choices.map(([v, l]) => `<button type="button" class="duo-choice ${m.answers[q.id] === v ? 'picked' : ''}" data-v="${v}">${escapeHtml(l)}</button>`).join('')}</div>
            </div>`;
          }).join('')}
        </div></div>
        <footer class="im-foot"><button type="button" class="duo-btn duo-green btn-block" data-submit>全部答完 · 交卷</button></footer>
      </div>`;

    const tick = () => {
      const left = Math.max(0, Math.round((m.endAt - Date.now()) / 1000));
      const t = main.querySelector('#mock-time');
      if (t) { t.textContent = fmt(left); t.classList.toggle('low', left <= 300); }
      if (left <= 0) submit(true);
    };
    const count = () => { main.querySelector('#mock-count').textContent = `${Object.keys(m.answers).length}/${qs.length}`; };
    tick(); count();
    mockTimer = setInterval(tick, 1000);

    main.onclick = (e) => {
      const b = e.target.closest('.duo-choice[data-v]');
      if (b) {
        const card = b.closest('.mock-q');
        const q = subj.quiz.find(x => x.id === card.dataset.id);
        m.answers[q.id] = q.type === 'tf' ? b.dataset.v === 'true' : Number(b.dataset.v);
        card.querySelectorAll('.duo-choice').forEach(x => x.classList.toggle('picked', x === b));
        saveMock(m); count();
        return;
      }
      if (e.target.closest('[data-submit]')) {
        const left = qs.length - Object.keys(m.answers).length;
        if (left > 0 && !confirm(`还有 ${left} 题没选，确定交卷吗？`)) return;
        submit(false);
      }
    };
  };
  draw();
}

// ============================================================================
// 全屏间隔记忆闪卡（#quiz:flash）
// ============================================================================
function renderFlash(main) {
  const subj = getSubject();
  const cards = subj.flashcards;
  let queue = dueCards().slice();
  let total = queue.length;
  let finished = 0;
  let okN = 0;
  let badN = 0;
  let flipped = false;

  const boxStats = () => {
    const b = [0, 0, 0, 0, 0];
    cards.forEach((_, i) => { b[cardBox(i)]++; });
    return b;
  };

  const draw = () => {
    if (!queue.length) {
      const b = boxStats();
      main.innerHTML = `
        <div class="immersive view-fade">
          <header class="im-top"><a href="#quiz" class="icon-circle" data-back="#quiz" aria-label="返回练习场">✕</a><div class="im-bar"><i style="width:100%"></i></div></header>
          <div class="im-stage"><div class="lesson-center celebrate-screen">
            <div class="hero-mascot bounce">${mascotSvg('celebrate', 106, subj.id)}</div>
            <h1 class="cel-title">${total ? '今日闪卡全部搞定！' : '今天没有到期闪卡啦'}</h1>
            <p class="cel-sub">${total ? `记住 ${okN} 张 · 没记住 ${badN} 张` : '记住的卡会在 1 / 2 / 4 / 7 天后再出现帮你巩固。'}</p>
            <div class="box-bars">${['新', '1天', '2天', '4天', '7天'].map((l, i) => `<div><i style="height:${Math.max(6, (b[i] / cards.length) * 60)}px"></i><b>${b[i]}</b><small>${l}</small></div>`).join('')}</div>
          </div></div>
          <footer class="im-foot">
            <button type="button" class="duo-btn duo-ghost" data-all>再刷全部 ${cards.length} 张</button>
            <a class="duo-btn duo-green flex1" href="#quiz" data-back="#quiz">回到练习场</a>
          </footer>
        </div>`;
      return;
    }

    const i = queue[0];
    const c = cards[i];
    const pct = total ? Math.round((finished / total) * 100) : 0;
    main.innerHTML = `
      <div class="immersive view-fade">
        <header class="im-top">
          <a href="#quiz" class="icon-circle" data-back="#quiz" aria-label="返回练习场">✕</a>
          <div class="im-bar"><i style="width:${pct}%"></i></div>
          <span class="im-count">剩 ${queue.length}</span>
        </header>
        <div class="im-stage"><div class="lesson-center">
          <div class="fc-stars">熟练度 ${'★'.repeat(cardBox(i))}${'☆'.repeat(4 - cardBox(i))}</div>
          <button type="button" class="duo-flashcard ${flipped ? 'flipped' : ''}" data-flip>
            <span class="tag tag-green">${escapeHtml(c.tag)}</span>
            ${flipped ? `<p class="dfc-a">${escapeHtml(c.a)}</p>` : `<p class="dfc-q">${escapeHtml(c.q)}</p><span class="dfc-hint">先在心里回忆，点卡片翻面</span>`}
          </button>
        </div></div>
        <footer class="im-foot">
          ${flipped
            ? '<button type="button" class="duo-btn duo-coral flex1" data-rate="0">没记住</button><button type="button" class="duo-btn duo-green flex1" data-rate="1">记住了 +3 XP</button>'
            : '<button type="button" class="duo-btn duo-blue btn-block" data-flip>翻面看答案</button>'}
        </footer>
      </div>`;
  };

  main.onclick = (e) => {
    const t = e.target;
    if (t.closest('[data-all]')) {
      queue = shuffle(cards.map((_, i) => i)); total = queue.length; finished = okN = badN = 0; flipped = false; draw(); return;
    }
    const r = t.closest('[data-rate]');
    if (r) {
      const ok = r.dataset.rate === '1';
      const i = queue.shift();
      rateCard(i, ok);
      if (ok) { okN++; finished++; } else { badN++; queue.push(i); }
      flipped = false; draw(); return;
    }
    if (t.closest('[data-flip]')) { flipped = !flipped; draw(); }
  };
  draw();
}
