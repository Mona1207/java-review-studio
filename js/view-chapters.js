// ============================================================================
// view-chapters.js — 核心精讲：目录 / 阅读器（讲解 · 代码 · 自测）
// 小节“掌握” = 随堂题答对 + 两道闭卷回想都自评答出
// ============================================================================
import {
  CHAPTERS, ALL_SECTIONS, DEEP, state, save, secState, secSteps, isSecMastered, chapterProgress,
  bumpDaily, showToast, copyText, escapeHtml, highlightJava, tagHtml, keepScroll, hashOf
} from './core.js';

const strip = t => t.replace(/^\d+\.\d+\s*/, '');
const chNo = ch => `第${parseInt(ch.num.replace(/\D/g, ''), 10)}章`;

export function mdots(id) {
  const st = secSteps(id);
  const done = st.practice && st.recall;
  return `<span class="mdots ${done ? 'all' : ''}" aria-label="${done ? '已掌握' : '未掌握'}">
    <i class="${st.read ? 'on' : ''}" title="读"></i><i class="${st.practice ? 'on' : ''}" title="练"></i><i class="${st.recall ? 'on' : ''}" title="默"></i>
  </span>`;
}

function dirHtml(activeId) {
  const total = ALL_SECTIONS.length;
  const done = ALL_SECTIONS.filter(s => isSecMastered(s.id)).length;
  return `
    <div class="dir-head">
      <div><strong>全 8 章 · ${total} 小节</strong><span>已掌握 ${done} / ${total}</span></div>
      <p class="dir-legend"><i class="on"></i>读 <i class="on"></i>练 <i class="on"></i>默 · 三点全亮 = 真正掌握</p>
    </div>
    ${CHAPTERS.map(ch => {
      const p = chapterProgress(ch);
      return `
      <section class="dir-chapter">
        <div class="dir-chapter-head">
          <span class="dir-no">${chNo(ch)}</span>
          <b>${escapeHtml(ch.shortTitle)}</b>
          <span class="dir-count ${p.done === p.total ? 'full' : ''}">${p.done}/${p.total}</span>
        </div>
        ${ch.sections.map(s => `
          <a class="dir-row ${s.id === activeId ? 'active' : ''} ${isSecMastered(s.id) ? 'mastered' : ''}" href="${hashOf('chapters', s.id)}" data-dir-link>
            <span class="dir-id">${s.id}</span>
            <span class="dir-title">${escapeHtml(strip(s.title))}</span>
            ${mdots(s.id)}
          </a>`).join('')}
      </section>`;
    }).join('')}`;
}

function stepsStrip(id) {
  const st = secSteps(id);
  const chip = (ok, label) => `<span class="step-chip ${ok ? 'ok' : ''}">${ok ? '✓' : '○'} ${label}</span>`;
  return `${chip(st.read, '读完')}${chip(st.practice, '随堂题答对')}${chip(st.recall, '闭卷回想 2/2')}`;
}

function articleHtml(sec, idx) {
  const deep = DEEP[sec.id];
  const prev = ALL_SECTIONS[idx - 1];
  const next = ALL_SECTIONS[idx + 1];
  const hasCode = !!sec.code;
  return `
    <div class="reader-bar">
      <a href="#chapters" class="rb-back" data-back="#chapters" aria-label="返回目录">‹ 目录</a>
      <span class="rb-title">${sec.id} ${escapeHtml(strip(sec.title))}</span>
      <span id="rb-dots">${mdots(sec.id)}</span>
    </div>

    <header class="sec-head">
      <div class="section-crumb">${escapeHtml(sec.chapter.title)} · ${sec.id}</div>
      <h1>${escapeHtml(sec.title)}</h1>
      <p class="section-goal">目标：${escapeHtml(sec.goal)}</p>
      <div class="steps-strip" id="steps-strip">${stepsStrip(sec.id)}</div>
    </header>

    <div class="seg" role="tablist" aria-label="本节内容">
      <button type="button" role="tab" class="seg-btn active" data-tab="learn">讲解</button>
      ${hasCode ? '<button type="button" role="tab" class="seg-btn" data-tab="code">代码</button>' : ''}
      <button type="button" role="tab" class="seg-btn" data-tab="test">自测 <span class="seg-badge" id="seg-test-badge"></span></button>
    </div>

    <div class="pane" data-pane="learn">
      ${deep ? `<div class="mnemonic"><span class="mn-label">口诀</span><span>${escapeHtml(deep.mnemonic)}</span></div>` : ''}
      <ul class="points-list">
        ${sec.points.map(p => `<li>${p.tags.map(tagHtml).join('')}${p.html}</li>`).join('')}
      </ul>
      ${deep ? `
        <div class="explain-card">
          <div class="ec-label">通俗讲解</div>
          <p>${escapeHtml(deep.explain)}</p>
        </div>
        <details class="pit">
          <summary>易错写法对照 <em>${deep.pitfalls.length} 处</em></summary>
          ${deep.pitfalls.map(p => `
            <div class="pit-row">
              <div class="pit-bad"><span>✗</span><code>${escapeHtml(p.bad)}</code></div>
              <div class="pit-good"><span>✓</span><code>${escapeHtml(p.good)}</code></div>
              <p>${escapeHtml(p.note)}</p>
            </div>`).join('')}
        </details>` : ''}
      ${sec.table ? `
        <h3 class="mini-h">${escapeHtml(sec.tableTitle || '速查表')}</h3>
        <div class="table-wrap"><table class="ref-table">
          <thead><tr>${sec.table.headers.map(h => `<th>${h}</th>`).join('')}</tr></thead>
          <tbody>${sec.table.rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody>
        </table></div>` : ''}
      ${sec.callout ? `
        <div class="callout callout-${sec.callout.type}">
          <span class="callout-title">${sec.callout.title}</span>${sec.callout.text}
        </div>` : ''}
      <button type="button" class="btn btn-primary btn-block" data-go-test>读完了 · 去自测 →</button>
    </div>

    ${hasCode ? `
    <div class="pane" data-pane="code" hidden>
      <div class="code-box">
        <div class="code-box-head">
          <span>${escapeHtml(sec.codeTitle || '代码示例')}</span>
          <button type="button" class="copy-code-btn" data-copy>复制</button>
        </div>
        <pre class="code-box-body"><code>${highlightJava(sec.code)}</code></pre>
      </div>
      <p class="pane-hint">先自己预测输出 / 找出关键行，再回到「讲解」核对口诀。</p>
    </div>` : ''}

    <div class="pane" data-pane="test" hidden>
      <div class="test-block">
        <div class="test-head"><span class="tag tag-teal">① 随堂题</span><span class="test-status" id="practice-status"></span></div>
        <p class="test-q">${escapeHtml(sec.practice.q)}</p>
        <div class="mini-options">
          ${sec.practice.options.map((o, i) => `<button type="button" class="mini-opt-btn" data-opt="${i}">${escapeHtml(o)}</button>`).join('')}
        </div>
        <div class="mini-answer-box" id="practice-answer" hidden></div>
      </div>

      ${deep ? `
      <div class="test-block">
        <div class="test-head"><span class="tag tag-amber">② 闭卷回想</span><span class="test-status" id="recall-status"></span></div>
        <p class="pane-hint">不看讲解，先在脑子里（或草稿纸上）答一遍，再点「看答案」自评。诚实比分数重要。</p>
        ${deep.recall.map((r, i) => `
          <div class="recall-item" data-ri="${i}">
            <div class="recall-q"><span class="recall-no">${i + 1}</span>${escapeHtml(r.q)}<span class="recall-flag" data-flag></span></div>
            <button type="button" class="btn btn-secondary btn-sm" data-reveal>看答案</button>
            <div class="recall-a" hidden>
              <p>${escapeHtml(r.a)}</p>
              <div class="recall-rate">
                <button type="button" class="btn btn-sm btn-rate-bad" data-rate="0">没答全</button>
                <button type="button" class="btn btn-sm btn-rate-ok" data-rate="1">答出来了</button>
              </div>
            </div>
          </div>`).join('')}
      </div>` : ''}
      <div id="test-footer"></div>
    </div>

    <nav class="section-pager" aria-label="上一节与下一节">
      ${prev ? `<a class="btn btn-secondary" href="${hashOf('chapters', prev.id)}" data-replace>‹ ${prev.id}</a>` : '<span></span>'}
      ${next
        ? `<a class="btn btn-primary" href="${hashOf('chapters', next.id)}" data-replace>下一节 ${next.id} ›</a>`
        : `<a class="btn btn-primary" href="#labs">进入手绘批注馆 ›</a>`}
    </nav>`;
}

export function renderChapters(main, param) {
  let id = ALL_SECTIONS.some(s => s.id === param) ? param : '';
  if (id) state.activeSectionId = id;
  const activeId = id || (ALL_SECTIONS.some(s => s.id === state.activeSectionId) ? state.activeSectionId : '1.1');
  const idx = ALL_SECTIONS.findIndex(s => s.id === activeId);
  const sec = ALL_SECTIONS[idx];
  if (id) save();

  const oldDirScroll = document.getElementById('sec-dir')?.scrollTop || 0;

  main.innerHTML = `
    <div class="view-fade split-layout ${id ? 'mode-read' : 'mode-dir'}">
      <aside class="card side-rail dir" id="sec-dir" aria-label="章节目录">${dirHtml(activeId)}</aside>
      <article class="card section-article reader" id="sec-article">${articleHtml(sec, idx)}</article>
    </div>`;

  const dir = main.querySelector('#sec-dir');
  const art = main.querySelector('#sec-article');
  dir.scrollTop = oldDirScroll;
  if (!id && window.matchMedia('(max-width: 900px)').matches) {
    // 目录页：把“当前/继续”那一节滚到视野中央
    main.querySelector('.dir-row.active')?.scrollIntoView({ block: 'center', behavior: 'instant' });
  } else if (id) {
    const act = dir.querySelector('.dir-row.active');
    if (act && window.matchMedia('(min-width: 901px)').matches) {
      const r = act.getBoundingClientRect();
      const dr = dir.getBoundingClientRect();
      if (r.top < dr.top || r.bottom > dr.bottom) act.scrollIntoView({ block: 'center', behavior: 'instant' });
    }
  }

  // ---------- 状态刷新 ----------
  const refresh = () => {
    art.querySelector('#steps-strip').innerHTML = stepsStrip(sec.id);
    art.querySelector('#rb-dots').innerHTML = mdots(sec.id);
    const st = secSteps(sec.id);
    art.querySelector('#practice-status').textContent = st.practice ? '✓ 已答对' : (secState(sec.id).p === 2 ? '再试一次' : '');
    const rc = secState(sec.id).r.filter(Boolean).length;
    const rs = art.querySelector('#recall-status');
    if (rs) rs.textContent = `${rc} / 2 答出`;
    const badge = art.querySelector('#seg-test-badge');
    const mastered = isSecMastered(sec.id);
    badge.textContent = mastered ? '✓' : `${(st.practice ? 1 : 0) + rc}/3`;
    badge.classList.toggle('done', mastered);
    art.querySelectorAll('.recall-item').forEach((el, i) => {
      el.querySelector('[data-flag]').textContent = secState(sec.id).r[i] ? '✓ 已答出' : '';
    });
    const next = ALL_SECTIONS[idx + 1];
    art.querySelector('#test-footer').innerHTML = mastered
      ? `<div class="mastered-banner"><strong>本节已掌握 ✓</strong><span>读、练、默三项全部通过。</span>
          ${next ? `<a class="btn btn-primary btn-sm" href="${hashOf('chapters', next.id)}" data-replace>下一节 ${next.id} ›</a>` : '<a class="btn btn-primary btn-sm" href="#labs">去手绘批注馆 ›</a>'}</div>`
      : `<p class="pane-hint">还差：${[!st.practice && '答对随堂题', rc < 2 && `闭卷回想（${rc}/2）`].filter(Boolean).join('、')}</p>`;
    const keep = dir.scrollTop;
    dir.innerHTML = dirHtml(sec.id);
    dir.scrollTop = keep;
  };

  const afterChange = (wasMastered) => {
    save();
    if (!wasMastered && isSecMastered(sec.id)) {
      bumpDaily('learn');
      save();
      showToast(`🎉 ${sec.id} 已真正掌握！`);
    }
    keepScroll(refresh);
  };

  const showTab = (tab) => {
    art.querySelectorAll('.seg-btn').forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
    art.querySelectorAll('.pane').forEach(p => { p.hidden = p.dataset.pane !== tab; });
    const top = art.querySelector('.seg').getBoundingClientRect().top + window.scrollY - 110;
    if (window.scrollY > top) window.scrollTo({ top, behavior: 'instant' });
    if (tab === 'test') {
      const s = secState(sec.id);
      if (!s.v) { s.v = 1; afterChange(isSecMastered(sec.id)); }
    }
  };

  // ---------- 事件 ----------
  art.addEventListener('click', (e) => {
    const t = e.target.closest('button');
    if (!t) return;
    if (t.dataset.tab) { showTab(t.dataset.tab); return; }
    if (t.hasAttribute('data-go-test')) { showTab('test'); return; }
    if (t.hasAttribute('data-copy')) { copyText(sec.code); return; }

    if (t.dataset.opt !== undefined) {
      const chosen = parseInt(t.dataset.opt, 10);
      const ok = chosen === sec.practice.answer;
      const was = isSecMastered(sec.id);
      const s = secState(sec.id);
      s.v = 1;
      if (ok) s.p = 1; else if (s.p !== 1) s.p = 2;
      art.querySelectorAll('.mini-opt-btn').forEach((b, i) => {
        b.classList.remove('correct', 'wrong');
        if (i === sec.practice.answer && (ok || s.p === 1)) b.classList.add('correct');
        if (i === chosen && !ok) b.classList.add('wrong');
      });
      const box = art.querySelector('#practice-answer');
      box.hidden = false;
      box.innerHTML = ok
        ? `<strong>答对了。</strong>${escapeHtml(sec.practice.explain)}`
        : `<strong>不对，再想想。</strong>先别急着看解析——换一个选项再试一次；实在不会再看：<details><summary>查看解析</summary>${escapeHtml(sec.practice.explain)}</details>`;
      afterChange(was);
      return;
    }

    if (t.hasAttribute('data-reveal')) {
      const item = t.closest('.recall-item');
      item.querySelector('.recall-a').hidden = false;
      t.hidden = true;
      return;
    }
    if (t.dataset.rate !== undefined) {
      const item = t.closest('.recall-item');
      const i = parseInt(item.dataset.ri, 10);
      const was = isSecMastered(sec.id);
      secState(sec.id).r[i] = t.dataset.rate === '1';
      secState(sec.id).v = 1;
      item.querySelector('.recall-a').hidden = true;
      const rv = item.querySelector('[data-reveal]');
      rv.hidden = false;
      rv.textContent = '再看一次答案';
      const justMastered = !was && isSecMastered(sec.id);
      if (!justMastered) {
        showToast(t.dataset.rate === '1' ? '记住了，继续！' : '没关系，回「讲解」页再过一遍口诀，再来答一次');
      }
      afterChange(was);
    }
  });

  refresh();
}
