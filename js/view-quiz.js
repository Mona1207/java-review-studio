// ============================================================================
// view-quiz.js — 刷题：题库 / 错题重练 / 模拟考 / 记忆闪卡（间隔重复）
// ============================================================================
import {
  QUIZ_QUESTIONS, FLASHCARDS, CHAPTERS, state, save, qStatus, answerQuestion, resetQuestion, recordResult,
  mistakeQuestions, dueCards, rateCard, cardBox, showToast, escapeHtml, highlightJava, norm, shuffle,
  navigate, hashOf, ring
} from './core.js';

const TYPE = { tf: '判断', mc: '单选', read: '阅读', fill: '填空', short: '简答', code: '编程' };
const FILTERS = [
  ['all', '全部'], ['todo', '未做'], ['bad', '做错'],
  ['tf', '判断'], ['mc', '单选'], ['read', '阅读'], ['fill', '填空'], ['short', '简答'], ['code', '编程']
];

const bank = { filter: 'all', pos: 0, grid: false };
let mockTimer = null;
export function stopQuizTimer() { if (mockTimer) { clearInterval(mockTimer); mockTimer = null; } }

export function jumpToQuestion(id) {
  const i = QUIZ_QUESTIONS.findIndex(q => q.id === id);
  bank.filter = 'all';
  bank.pos = Math.max(0, i);
  bank.grid = false;
  navigate('quiz', '');
}

// ------------------------------------------------------------------ 单题组件
function mountQuestion(box, q, opts = {}) {
  const fresh = !!opts.fresh;
  let recorded = false;
  const prior = fresh ? null : qStatus(q);
  const done = (ok) => { if (opts.onAnswered) opts.onAnswered(ok); };

  const head = `
    <div class="q-head">
      <span class="tag tag-indigo">${TYPE[q.type]}</span><span class="tag tag-neutral">${escapeHtml(q.ch)}</span>
      <span class="q-st" id="q-st"></span>
    </div>
    <p class="q-text">${escapeHtml(q.q)}</p>`;
  const chip = () => {
    const el = box.querySelector('#q-st');
    if (!el) return;
    const s = fresh ? null : qStatus(q);
    el.textContent = s === 'ok' ? '✓ 做对过' : s === 'bad' ? '✗ 做错过' : '';
    el.className = `q-st ${s || ''}`;
  };

  let body = '';
  if (q.type === 'tf' || q.type === 'mc') {
    const choices = q.type === 'tf' ? [[true, '对 ✓'], [false, '错 ✗']] : q.options.map((o, i) => [i, o]);
    body = `
      ${q.code ? `<div class="code-box"><pre class="code-box-body"><code>${highlightJava(q.code)}</code></pre></div>` : ''}
      <div class="q-opts ${q.type}">${choices.map(([v, l]) => `<button type="button" class="q-opt" data-v="${v}">${escapeHtml(l)}</button>`).join('')}</div>
      <div class="q-feedback" hidden></div>`;
    box.innerHTML = head + body;
    const btns = [...box.querySelectorAll('.q-opt')];
    const val = (b) => q.type === 'tf' ? b.dataset.v === 'true' : Number(b.dataset.v);
    const reveal = (chosen) => {
      btns.forEach(b => {
        b.classList.remove('correct', 'wrong');
        b.disabled = true;
        if (val(b) === q.answer) b.classList.add('correct');
        else if (val(b) === chosen) b.classList.add('wrong');
      });
      const ok = chosen === q.answer;
      const fb = box.querySelector('.q-feedback');
      fb.hidden = false;
      fb.className = `q-feedback ${ok ? 'ok' : 'bad'}`;
      fb.innerHTML = `<strong>${ok ? '回答正确' : '答错了'}</strong>${escapeHtml(q.explain)}
        ${opts.redo ? '<div><button type="button" class="btn btn-soft btn-sm" data-redo>重做本题</button></div>' : ''}`;
      chip();
    };
    if (!fresh && (q.id in state.quizAnswers)) reveal(state.quizAnswers[q.id]);
    box.onclick = (e) => {
      const b = e.target.closest('.q-opt');
      if (b && !b.disabled) {
        const chosen = val(b);
        const ok = chosen === q.answer;
        answerQuestion(q, ok, chosen);
        recorded = true;
        reveal(chosen);
        done(ok);
      } else if (e.target.closest('[data-redo]')) {
        resetQuestion(q);
        if (opts.onReset) opts.onReset(); else mountQuestion(box, q, opts);
      }
    };
  } else if (q.type === 'fill') {
    const parts = q.code.split(/__\(\d+\)__/);
    body = `
      <div class="code-box"><pre class="code-box-body"><code>${parts.map((p, i) => highlightJava(p) + (i < parts.length - 1
        ? `<input type="text" class="cloze-inline" data-i="${i}" size="10" placeholder="(${i + 1})" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="第 ${i + 1} 空" />` : '')).join('')}</code></pre></div>
      <div class="q-actions">
        <button type="button" class="btn btn-primary btn-sm" data-check>核对</button>
        <button type="button" class="btn btn-secondary btn-sm" data-show>看答案</button>
      </div>
      <div class="q-feedback" hidden></div>`;
    box.innerHTML = head + body;
    const inputs = [...box.querySelectorAll('.cloze-inline')];
    const fb = box.querySelector('.q-feedback');
    const finish = (ok, msg) => {
      fb.hidden = false;
      fb.className = `q-feedback ${ok ? 'ok' : 'bad'}`;
      fb.innerHTML = `<strong>${msg}</strong>${escapeHtml(q.explain)}`;
      chip();
    };
    box.onclick = (e) => {
      if (e.target.closest('[data-check]')) {
        let all = true;
        inputs.forEach((inp, i) => {
          const ok = q.blanks[i].answers.some(a => norm(a) === norm(inp.value));
          inp.classList.toggle('ok', ok);
          inp.classList.toggle('bad', !ok);
          if (!ok) all = false;
        });
        if (all) {
          if (!recorded) { answerQuestion(q, true); recorded = true; done(true); }
          finish(true, '全部正确');
        } else {
          if (!recorded) { answerQuestion(q, false); recorded = true; done(false); }
          finish(false, '有空没填对，红框处再想想；想不出可点「看答案」。');
        }
      } else if (e.target.closest('[data-show]')) {
        inputs.forEach((inp, i) => { inp.value = q.blanks[i].answers[0]; inp.classList.add('ok'); inp.classList.remove('bad'); });
        if (!recorded) { answerQuestion(q, false); recorded = true; done(false); }
        finish(false, '已显示参考答案');
      }
    };
  } else {
    const isCode = q.type === 'code';
    body = `
      ${q.code ? `<div class="code-box"><pre class="code-box-body"><code>${highlightJava(q.code)}</code></pre></div>` : ''}
      <button type="button" class="btn btn-secondary btn-block" data-reveal>${isCode ? '先在草稿纸上写好' : '先自己想 / 写好'}，再看参考答案</button>
      <div class="q-ans" hidden>
        <div class="ec-label">参考答案</div>
        ${isCode ? `<div class="code-box"><pre class="code-box-body"><code>${highlightJava(q.answerText)}</code></pre></div>` : `<pre class="ans-pre">${escapeHtml(q.answerText)}</pre>`}
        <p class="q-explain">${escapeHtml(q.explain)}</p>
        <div class="q-rate"><span>对照一下，你答得怎么样？</span>
          <button type="button" class="btn btn-sm btn-rate-bad" data-rate="0">没答对</button>
          <button type="button" class="btn btn-sm btn-rate-ok" data-rate="1">我答对了</button>
        </div>
      </div>`;
    box.innerHTML = head + body;
    box.onclick = (e) => {
      if (e.target.closest('[data-reveal]')) {
        box.querySelector('.q-ans').hidden = false;
        e.target.closest('[data-reveal]').hidden = true;
      } else if (e.target.closest('[data-rate]')) {
        const ok = e.target.closest('[data-rate]').dataset.rate === '1';
        answerQuestion(q, ok);
        recorded = true;
        box.querySelector('.q-rate').innerHTML = `<strong class="${ok ? 'ok' : 'bad'}">${ok ? '✓ 已记为做对' : '✗ 已记入错题本，稍后重练'}</strong>
          ${opts.redo ? '<button type="button" class="btn btn-soft btn-sm" data-redo>重做本题</button>' : ''}`;
        chip();
        done(ok);
      } else if (e.target.closest('[data-redo]')) {
        resetQuestion(q);
        if (opts.onReset) opts.onReset(); else mountQuestion(box, q, opts);
      }
    };
  }
  void prior;
  chip();
}

// ------------------------------------------------------------------ 外框
function modeTabs(mode) {
  const mis = Object.keys(state.mistakes).length;
  const due = dueCards().length;
  const tab = (m, href, label, badge) => `<a class="mode-tab ${mode === m ? 'active' : ''}" data-mode="${m}" href="${href}" data-replace>${label}<span class="mt-badge" ${badge ? '' : 'hidden'}>${badge || 0}</span></a>`;
  return `<nav class="mode-tabs" aria-label="刷题模式">
    ${tab('bank', '#quiz', '题库')}${tab('review', '#quiz:review', '错题', mis)}${tab('mock', '#quiz:mock', '模考')}${tab('flash', '#quiz:flash', '闪卡', due)}
  </nav>`;
}

function refreshModeTabs(main) {
  const set = (m, n) => {
    const b = main.querySelector(`.mode-tab[data-mode="${m}"] .mt-badge`);
    if (!b) return;
    b.textContent = String(n);
    b.hidden = n <= 0;
  };
  set('review', Object.keys(state.mistakes).length);
  set('flash', dueCards().length);
}

export function renderQuiz(main, param) {
  stopQuizTimer();
  let mode = 'bank';
  if (param === 'review') mode = 'review';
  else if (param === 'mock') mode = 'mock';
  else if (param === 'flash' || param === 'flashcards') mode = 'flash';
  else if (FILTERS.some(f => f[0] === param)) { bank.filter = param; bank.pos = 0; }

  main.innerHTML = `<div class="view-fade quiz-view">${modeTabs(mode)}<div id="quiz-body"></div></div>`;
  const body = main.querySelector('#quiz-body');
  const sync = () => refreshModeTabs(main);
  if (mode === 'bank') renderBank(body, sync);
  else if (mode === 'review') renderReview(body, sync);
  else if (mode === 'mock') renderMock(body, sync);
  else renderFlash(body, sync);
}

// ------------------------------------------------------------------ 题库
function bankIds() {
  const f = bank.filter;
  return QUIZ_QUESTIONS.filter(q => {
    if (f === 'all') return true;
    if (f === 'todo') return !qStatus(q);
    if (f === 'bad') return qStatus(q) === 'bad';
    return q.type === f;
  }).map(q => q.id);
}

function renderBank(body, sync) {
  const ids = bankIds();
  if (bank.pos >= ids.length) bank.pos = Math.max(0, ids.length - 1);
  const countOf = (f) => f === 'todo' ? QUIZ_QUESTIONS.filter(q => !qStatus(q)).length
    : f === 'bad' ? QUIZ_QUESTIONS.filter(q => qStatus(q) === 'bad').length : null;
  const ok = QUIZ_QUESTIONS.filter(q => qStatus(q) === 'ok').length;

  body.innerHTML = `
    <div class="bank-summary" id="bank-summary"><strong>${ok}</strong> / ${QUIZ_QUESTIONS.length} 题做对<span class="bar"><i style="width:${(ok / QUIZ_QUESTIONS.length) * 100}%"></i></span></div>
    <div class="chip-row" role="tablist">
      ${FILTERS.map(([k, l]) => {
        const c = countOf(k);
        return `<button type="button" class="chip ${bank.filter === k ? 'active' : ''}" data-f="${k}">${l}${c !== null ? ` ${c}` : ''}</button>`;
      }).join('')}
    </div>
    ${ids.length ? `
    <div class="card q-card" id="q-card"></div>
    <div class="qgrid" id="qgrid" ${bank.grid ? '' : 'hidden'}></div>
    <div class="q-pager">
      <button type="button" class="btn btn-secondary" data-step="-1">‹ 上一题</button>
      <button type="button" class="q-pos" data-grid>${bank.pos + 1} / ${ids.length} <small>${bank.grid ? '▴' : '▾'} 题号</small></button>
      <button type="button" class="btn btn-primary" data-step="1">下一题 ›</button>
    </div>` : `<div class="card empty-state"><p>${bank.filter === 'bad' ? '没有做错的题，继续保持！' : bank.filter === 'todo' ? '所有题都做过了，去「错题」或「模考」看看吧。' : '这个分类暂时没有题目。'}</p><button type="button" class="btn btn-soft btn-sm" data-f="all">看全部题目</button></div>`}`;

  const cardEl = body.querySelector('#q-card');
  const gridEl = body.querySelector('#qgrid');

  const refreshMeta = () => {
    const okNow = QUIZ_QUESTIONS.filter(q => qStatus(q) === 'ok').length;
    const sum = body.querySelector('#bank-summary');
    if (sum) sum.innerHTML = `<strong>${okNow}</strong> / ${QUIZ_QUESTIONS.length} 题做对<span class="bar"><i style="width:${(okNow / QUIZ_QUESTIONS.length) * 100}%"></i></span>`;
    const todoBtn = body.querySelector('.chip[data-f="todo"]');
    if (todoBtn) todoBtn.textContent = `未做 ${countOf('todo')}`;
    const badBtn = body.querySelector('.chip[data-f="bad"]');
    if (badBtn) badBtn.textContent = `做错 ${countOf('bad')}`;
    sync();
  };

  const drawGrid = () => {
    if (!gridEl) return;
    gridEl.innerHTML = ids.map((id, i) => {
      const q = QUIZ_QUESTIONS.find(x => x.id === id);
      const s = qStatus(q);
      return `<button type="button" class="qcell ${s || ''} ${i === bank.pos ? 'cur' : ''}" data-go="${i}">${i + 1}</button>`;
    }).join('');
  };
  const show = () => {
    if (!cardEl) return;
    const q = QUIZ_QUESTIONS.find(x => x.id === ids[bank.pos]);
    mountQuestion(cardEl, q, {
      redo: true,
      onAnswered: () => { drawGrid(); refreshMeta(); },
      onReset: () => { show(); refreshMeta(); }
    });
    body.querySelector('.q-pos').innerHTML = `${bank.pos + 1} / ${ids.length} <small>${bank.grid ? '▴' : '▾'} 题号</small>`;
    drawGrid();
  };
  if (cardEl) show();

  body.onclick = (e) => {
    const f = e.target.closest('[data-f]');
    if (f) { bank.filter = f.dataset.f; bank.pos = 0; renderBank(body, sync); return; }
    const st = e.target.closest('[data-step]');
    if (st) {
      const n = bank.pos + Number(st.dataset.step);
      if (n < 0 || n >= ids.length) { showToast(n < 0 ? '已经是第一题' : '已经是最后一题'); return; }
      bank.pos = n; show();
      window.scrollTo({ top: 0, behavior: 'instant' });
      return;
    }
    if (e.target.closest('[data-grid]')) { bank.grid = !bank.grid; gridEl.hidden = !bank.grid; show(); return; }
    const go = e.target.closest('[data-go]');
    if (go) { bank.pos = Number(go.dataset.go); bank.grid = false; gridEl.hidden = true; show(); window.scrollTo({ top: 0, behavior: 'instant' }); }
  };
}

// ------------------------------------------------------------------ 错题重练
function renderReview(body, sync) {
  const q0 = mistakeQuestions();
  if (!q0.length) {
    body.innerHTML = `<div class="card empty-state">
      <h2>错题本是空的 🎉</h2>
      <p>做错的题会自动进入这里。<strong>同一题连续答对 2 次</strong>才会被移出——这才算真正掌握。</p>
      <a class="btn btn-primary" href="#quiz" data-replace>去题库刷题</a></div>`;
    return;
  }
  const queue = q0.map(q => q.id);
  const total = queue.length;
  let cleared = 0;
  let answered = false;

  const draw = () => {
    if (!queue.length) {
      body.innerHTML = `<div class="card empty-state">
        <h2>本轮错题全部清零 🎉</h2>
        <p>共 ${total} 题，每题都已连续答对 2 次。隔几天再来「模考」检验一下。</p>
        <div class="q-actions" style="justify-content:center"><a class="btn btn-primary" href="#quiz:mock" data-replace>去模拟考</a><a class="btn btn-secondary" href="#quiz" data-replace>回题库</a></div></div>`;
      return;
    }
    const q = QUIZ_QUESTIONS.find(x => x.id === queue[0]);
    const streak = state.mistakes[q.id] || 0;
    answered = false;
    body.innerHTML = `
      <div class="review-top">
        <span>剩余 <strong>${queue.length}</strong> 题 · 已清零 ${cleared}</span>
        <span class="streak">连对 ${streak}/2 ${'●'.repeat(streak)}${'○'.repeat(2 - streak)}</span>
      </div>
      <div class="card q-card" id="q-card"></div>
      <div class="q-pager"><span></span><button type="button" class="btn btn-primary" id="review-next" hidden>下一题 ›</button></div>`;
    mountQuestion(body.querySelector('#q-card'), q, {
      fresh: true,
      onAnswered: () => {
        answered = true;
        body.querySelector('#review-next').hidden = false;
        const s = state.mistakes[q.id];
        if (s === undefined) showToast('这题已清零 ✓');
        sync();
      }
    });
  };
  body.onclick = (e) => {
    if (!e.target.closest('#review-next') || !answered) return;
    const id = queue.shift();
    if (id in state.mistakes) queue.push(id); else cleared++;
    draw();
    window.scrollTo({ top: 0, behavior: 'instant' });
  };
  draw();
}

// ------------------------------------------------------------------ 模拟考
const MOCK_KEY = 'jrs_mock_v2';
const fmt = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
const loadMock = () => { try { return JSON.parse(sessionStorage.getItem(MOCK_KEY)); } catch (_) { return null; } };
const saveMock = (m) => { try { sessionStorage.setItem(MOCK_KEY, JSON.stringify(m)); } catch (_) { /* ignore */ } };

function chapterLinks(qs) {
  const bucket = {};
  qs.forEach(q => {
    if (q.ch.includes('实验')) { bucket['labs'] = (bucket['labs'] || 0) + 1; return; }
    const m = q.ch.match(/第([\d/]+)章/);
    (m ? m[1].split('/') : []).forEach(n => { bucket[n] = (bucket[n] || 0) + 1; });
  });
  return Object.entries(bucket).sort((a, b) => b[1] - a[1]).map(([k, c]) => {
    if (k === 'labs') return `<a class="weak-item" href="#labs">实验拓展 <b>${c} 题错</b></a>`;
    const ch = CHAPTERS[Number(k) - 1];
    return ch ? `<a class="weak-item" href="${hashOf('chapters', `${k}.1`)}">第${k}章 ${escapeHtml(ch.shortTitle)} <b>${c} 题错</b></a>` : '';
  }).join('');
}

function renderMock(body, sync) {
  let m = loadMock();
  const hist = state.mockHist || [];

  const start = () => {
    const pool = QUIZ_QUESTIONS.filter(q => q.type === 'tf' || q.type === 'mc');
    m = { ids: shuffle(pool).slice(0, 20).map(q => q.id), answers: {}, endAt: Date.now() + 30 * 60 * 1000, submitted: false };
    saveMock(m);
    draw();
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const submit = (auto) => {
    if (m.submitted) return;
    stopQuizTimer();
    const qs = m.ids.map(id => QUIZ_QUESTIONS.find(q => q.id === id));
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
    state.mockHist = [{ d: new Date().toLocaleDateString('zh-CN'), s: score, t: qs.length }, ...(state.mockHist || [])].slice(0, 5);
    save();
    sync();
    if (auto) showToast('时间到，已自动交卷');
    draw();
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const draw = () => {
    stopQuizTimer();
    if (!m) {
      body.innerHTML = `
        <div class="card mock-intro">
          <h2>限时模拟考</h2>
          <ul class="cheat-list">
            <li>20 题（判断 + 单选）随机抽取，限时 <strong>30 分钟</strong></li>
            <li>中途刷新或切到别的页面，倒计时照常走，回来可继续作答</li>
            <li>交卷后给出得分、<strong>薄弱章节</strong>与逐题解析，错题自动进入错题本</li>
          </ul>
          <button type="button" class="btn btn-primary btn-block" data-start>开始模考</button>
          ${hist.length ? `<div class="mock-hist"><span>最近成绩</span>${hist.map(h => `<b>${h.s}/${h.t}</b><small>${h.d}</small>`).join('')}</div>` : ''}
        </div>`;
      body.querySelector('[data-start]').onclick = start;
      return;
    }
    const qs = m.ids.map(id => QUIZ_QUESTIONS.find(q => q.id === id));
    if (m.submitted) {
      const wrong = qs.filter(q => m.answers[q.id] !== q.answer);
      const pct = Math.round((m.score / qs.length) * 100);
      body.innerHTML = `
        <div class="card mock-result">
          <div class="mr-score"><div class="progress-ring-wrap">${ring(pct, 96, 9)}<div class="progress-ring-text">${m.score}<span class="progress-ring-sub">/ ${qs.length}</span></div></div>
            <div><h2>${pct >= 90 ? '稳了！' : pct >= 60 ? '及格，还能更高' : '还需加把劲'}</h2><p>用时 ${fmt(m.used || 0)} · 正确率 ${pct}%</p></div></div>
          ${wrong.length ? `<h3 class="mini-h">薄弱章节（点击直达讲解）</h3><div class="weak-list">${chapterLinks(wrong)}</div>` : '<p>全对！建议去「闪卡」保持手感。</p>'}
          <div class="q-actions">
            ${wrong.length ? '<a class="btn btn-primary" href="#quiz:review" data-replace>错题重练</a>' : ''}
            <button type="button" class="btn btn-secondary" data-again>再考一次</button>
          </div>
        </div>
        ${wrong.length ? `<h3 class="mini-h">错题解析（${wrong.length}）</h3>${wrong.map(q => {
          const mine = m.answers[q.id];
          const lab = (v) => q.type === 'tf' ? (v ? '对' : '错') : q.options[v];
          return `<div class="card q-card review-item"><div class="q-head"><span class="tag tag-indigo">${TYPE[q.type]}</span><span class="tag tag-neutral">${escapeHtml(q.ch)}</span></div>
            <p class="q-text">${escapeHtml(q.q)}</p>
            ${q.code ? `<div class="code-box"><pre class="code-box-body"><code>${highlightJava(q.code)}</code></pre></div>` : ''}
            <p class="ri-line bad">你的答案：${mine === undefined ? '未作答' : escapeHtml(lab(mine))}</p>
            <p class="ri-line ok">正确答案：${escapeHtml(lab(q.answer))}</p>
            <p class="q-explain">${escapeHtml(q.explain)}</p></div>`;
        }).join('')}` : ''}`;
      body.querySelector('[data-again]').onclick = () => { m = null; sessionStorage.removeItem(MOCK_KEY); draw(); };
      return;
    }

    // 作答中
    body.innerHTML = `
      <div class="mock-bar"><span class="mock-time" id="mock-time">--:--</span><span id="mock-count"></span><button type="button" class="btn btn-primary btn-sm" data-submit>交卷</button></div>
      ${qs.map((q, i) => {
        const choices = q.type === 'tf' ? [[true, '对 ✓'], [false, '错 ✗']] : q.options.map((o, k) => [k, o]);
        return `<div class="card q-card mock-q" data-id="${q.id}">
          <div class="q-head"><span class="q-no">${i + 1}</span><span class="tag tag-indigo">${TYPE[q.type]}</span><span class="tag tag-neutral">${escapeHtml(q.ch)}</span></div>
          <p class="q-text">${escapeHtml(q.q)}</p>
          ${q.code ? `<div class="code-box"><pre class="code-box-body"><code>${highlightJava(q.code)}</code></pre></div>` : ''}
          <div class="q-opts ${q.type}">${choices.map(([v, l]) => `<button type="button" class="q-opt ${m.answers[q.id] === v ? 'picked' : ''}" data-v="${v}">${escapeHtml(l)}</button>`).join('')}</div></div>`;
      }).join('')}
      <button type="button" class="btn btn-primary btn-block" data-submit>交卷</button>`;

    const tick = () => {
      const left = Math.max(0, Math.round((m.endAt - Date.now()) / 1000));
      const t = body.querySelector('#mock-time');
      if (t) { t.textContent = fmt(left); t.classList.toggle('low', left <= 300); }
      if (left <= 0) submit(true);
    };
    const count = () => { body.querySelector('#mock-count').textContent = `已答 ${Object.keys(m.answers).length} / ${qs.length}`; };
    tick(); count();
    mockTimer = setInterval(tick, 1000);

    body.onclick = (e) => {
      const b = e.target.closest('.q-opt');
      if (b) {
        const card = b.closest('.mock-q');
        const q = QUIZ_QUESTIONS.find(x => x.id === card.dataset.id);
        m.answers[q.id] = q.type === 'tf' ? b.dataset.v === 'true' : Number(b.dataset.v);
        card.querySelectorAll('.q-opt').forEach(x => x.classList.toggle('picked', x === b));
        saveMock(m);
        count();
        return;
      }
      if (e.target.closest('[data-submit]')) {
        const left = qs.length - Object.keys(m.answers).length;
        if (left > 0 && !confirm(`还有 ${left} 题没做，确定交卷吗？`)) return;
        submit(false);
      }
    };
  };
  draw();
}

// ------------------------------------------------------------------ 记忆闪卡（间隔重复）
function renderFlash(body, sync) {
  const due = dueCards();
  let queue = due.slice();
  let all = false;
  let total = queue.length;
  let finished = 0;
  let okN = 0;
  let badN = 0;
  let flipped = false;

  const boxStats = () => {
    const b = [0, 0, 0, 0, 0];
    FLASHCARDS.forEach((_, i) => { b[cardBox(i)]++; });
    return b;
  };

  const draw = () => {
    if (!queue.length) {
      const b = boxStats();
      body.innerHTML = `
        <div class="card empty-state">
          <h2>${total ? '本轮复习完成 🎉' : '今天的闪卡都复习完了'}</h2>
          ${total ? `<p>记住 ${okN} · 没记住 ${badN}（没记住的卡片明天还会出现）</p>` : '<p>没记住的卡会回到队列，记住的卡会在 1 / 2 / 4 / 7 天后再次出现。</p>'}
          <div class="box-bars">${['新', '1天', '2天', '4天', '7天'].map((l, i) => `<div><i style="height:${Math.max(4, (b[i] / FLASHCARDS.length) * 56)}px"></i><b>${b[i]}</b><small>${l}</small></div>`).join('')}</div>
          <div class="q-actions" style="justify-content:center">
            <button type="button" class="btn btn-secondary" data-all>再复习全部 ${FLASHCARDS.length} 张</button>
            <a class="btn btn-primary" href="#quiz" data-replace>去刷题</a>
          </div>
        </div>`;
      return;
    }
    const i = queue[0];
    const c = FLASHCARDS[i];
    body.innerHTML = `
      <div class="flash-top"><span>${all ? '全部复习' : '到期复习'} · 剩 ${queue.length} 张</span><span>熟练度 ${'★'.repeat(cardBox(i))}${'☆'.repeat(4 - cardBox(i))}</span></div>
      <div class="flash-progress"><i style="width:${total ? (finished / total) * 100 : 0}%"></i></div>
      <div class="flashcard-v2 ${flipped ? 'flipped' : ''}" data-flip tabindex="0" role="button" aria-label="点击翻面">
        <span class="tag tag-teal">${escapeHtml(c.tag)}</span>
        ${flipped ? `<p class="fc-a">${escapeHtml(c.a)}</p>` : `<p class="fc-q">${escapeHtml(c.q)}</p><small class="fc-hint">先回忆答案，再点击翻面</small>`}
      </div>
      <div class="q-pager fc-actions">
        ${flipped
          ? '<button type="button" class="btn btn-rate-bad btn-lg" data-rate="0">没记住</button><button type="button" class="btn btn-rate-ok btn-lg" data-rate="1">记住了</button>'
          : '<button type="button" class="btn btn-primary btn-block" data-flip>翻面看答案</button>'}
      </div>`;
  };

  body.onclick = (e) => {
    if (e.target.closest('[data-all]')) {
      all = true; queue = shuffle(FLASHCARDS.map((_, i) => i)); total = queue.length; finished = okN = badN = 0; flipped = false; draw(); return;
    }
    const r = e.target.closest('[data-rate]');
    if (r) {
      const ok = r.dataset.rate === '1';
      const i = queue.shift();
      rateCard(i, ok);
      sync();
      if (ok) { okN++; finished++; } else { badN++; queue.push(i); }
      flipped = false;
      draw();
      return;
    }
    if (e.target.closest('[data-flip]')) { flipped = !flipped; draw(); }
  };
  draw();
}
