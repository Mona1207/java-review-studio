// ============================================================================
// view-templates.js — 万能编程骨架：精读 + 默写（敲对自动锁定，全对 = 掌握）
// ============================================================================
import {
  CODING_TEMPLATES, state, save, bumpDaily, showToast, copyText, escapeHtml, highlightJava, norm, hashOf
} from './core.js';

function dirHtml(activeId) {
  return `
    <div class="dir-head">
      <div><strong>${CODING_TEMPLATES.length} 套考场骨架</strong><span>已掌握 ${state.tplDone.length} / ${CODING_TEMPLATES.length}</span></div>
      <p class="dir-legend">编程大题直接套：先精读，再默写，全部敲对 = 掌握</p>
    </div>
    <section class="dir-chapter">
      ${CODING_TEMPLATES.map(t => {
        const ok = state.tplDone.includes(t.id);
        const c = (state.tplCloze[t.id] || []).length;
        return `<a class="dir-row dir-row-tall ${t.id === activeId ? 'active' : ''} ${ok ? 'mastered' : ''}" href="${hashOf('templates', t.id)}" data-dir-link>
          <span class="dir-id">${t.num.replace('模板 ', '')}</span>
          <span class="dir-title">${escapeHtml(t.title)}<small>${escapeHtml(t.source)}</small></span>
          <span class="lab-st ${ok ? 'ok' : ''}">${ok ? '✓' : c ? `${c}/${t.blanks.length}` : ''}</span>
        </a>`;
      }).join('')}
    </section>`;
}

// 按顺序切分代码：[text, blankIdx, text, blankIdx, ..., text]
function segment(tpl) {
  const parts = [];
  let cursor = 0;
  tpl.blanks.forEach((b, i) => {
    const at = tpl.code.indexOf(b.target, cursor);
    if (at < 0) return;
    parts.push({ text: tpl.code.slice(cursor, at) });
    parts.push({ blank: i });
    cursor = at + b.target.length;
  });
  parts.push({ text: tpl.code.slice(cursor) });
  return parts;
}

export function renderTemplates(main, param) {
  const found = CODING_TEMPLATES.find(t => t.id === param);
  const activeId = found ? found.id : (CODING_TEMPLATES.some(t => t.id === state.activeTemplateId) ? state.activeTemplateId : CODING_TEMPLATES[0].id);
  const tpl = CODING_TEMPLATES.find(t => t.id === activeId);
  if (found) { state.activeTemplateId = found.id; save(); }
  const idx = CODING_TEMPLATES.indexOf(tpl);
  const prev = CODING_TEMPLATES[idx - 1];
  const next = CODING_TEMPLATES[idx + 1];
  const parts = segment(tpl);
  const total = parts.filter(p => p.blank !== undefined).length;

  main.innerHTML = `
  <div class="view-fade split-layout ${found ? 'mode-read' : 'mode-dir'}">
    <aside class="card side-rail dir" id="tpl-dir">${dirHtml(activeId)}</aside>
    <article class="card section-article reader" id="tpl-article">
      <div class="reader-bar">
        <a href="#templates" class="rb-back" data-back="#templates" aria-label="返回目录">‹ 目录</a>
        <span class="rb-title">${tpl.num} ${escapeHtml(tpl.title)}</span>
        <span class="lab-st ${state.tplDone.includes(tpl.id) ? 'ok' : ''}" id="tpl-st">${state.tplDone.includes(tpl.id) ? '✓ 掌握' : ''}</span>
      </div>
      <header class="sec-head">
        <div class="section-crumb">${tpl.num} · ${escapeHtml(tpl.source)}</div>
        <h1>${escapeHtml(tpl.title)}</h1>
        <p class="section-goal">适用题型：${escapeHtml(tpl.usage)}</p>
      </header>

      <div class="seg" role="tablist">
        <button type="button" class="seg-btn active" data-tab="read">精读骨架</button>
        <button type="button" class="seg-btn" data-tab="cloze">默写挑战 <span class="seg-badge" id="tp-badge"></span></button>
      </div>

      <div class="pane" data-pane="read">
        <div class="code-box">
          <div class="code-box-head"><span>标准可执行骨架</span><button type="button" class="copy-code-btn" data-copy>复制</button></div>
          <pre class="code-box-body"><code>${highlightJava(tpl.code)}</code></pre>
        </div>
        <div class="callout callout-teal">
          <span class="callout-title">下笔前自查</span>
          <ul class="cheat-list">${tpl.checklist.map(c => `<li>${escapeHtml(c)}</li>`).join('')}</ul>
        </div>
        <button type="button" class="btn btn-primary btn-block" data-go-cloze>记住了 · 去默写 →</button>
      </div>

      <div class="pane" data-pane="cloze" hidden>
        <div class="cloze-bar"><div class="cloze-progress"><i id="tp-bar"></i></div><span id="tp-text"></span></div>
        <p class="pane-hint">把关键语句敲出来（不区分空格），敲对自动锁定。点空格旁的提示可以看思路。</p>
        <div class="code-box">
          <div class="code-box-head"><span>默写区</span>
            <span class="cloze-tools"><button type="button" class="copy-code-btn" id="tp-peek">偷看答案：关</button><button type="button" class="copy-code-btn" id="tp-reset">重做</button></span>
          </div>
          <pre class="code-box-body" id="tp-code"></pre>
        </div>
        <div id="tp-done"></div>
      </div>

      <nav class="section-pager">
        ${prev ? `<a class="btn btn-secondary" href="${hashOf('templates', prev.id)}" data-replace>‹ ${prev.num.replace('模板 ', '')}</a>` : '<span></span>'}
        ${next ? `<a class="btn btn-primary" href="${hashOf('templates', next.id)}" data-replace>下一套 ${next.num.replace('模板 ', '')} ›</a>` : '<a class="btn btn-primary" href="#quiz">去刷题 ›</a>'}
      </nav>
    </article>
  </div>`;

  const art = main.querySelector('#tpl-article');
  const dir = main.querySelector('#tpl-dir');
  const codeEl = art.querySelector('#tp-code');
  let peek = false;
  const local = new Set();
  const locked = () => state.tplCloze[tpl.id] || (state.tplCloze[tpl.id] = []);

  const render = () => {
    const L = locked();
    codeEl.innerHTML = '<code>' + parts.map(p => {
      if (p.blank === undefined) return highlightJava(p.text);
      const b = tpl.blanks[p.blank];
      if (L.includes(p.blank)) return `<span class="cloze-done">${escapeHtml(b.target)}</span>`;
      if (local.has(p.blank)) return `<span class="cloze-done peeked">${escapeHtml(b.target)}</span>`;
      const w = Math.max(10, Math.min(34, b.target.length + 1));
      return `<input type="text" class="cloze-inline" data-b="${p.blank}" size="${w}" placeholder="${escapeHtml(peek ? b.target : `(${p.blank + 1}) ${b.hint}`)}" title="${escapeHtml(b.hint)}" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="第 ${p.blank + 1} 空：${escapeHtml(b.hint)}" />`;
    }).join('') + '</code>';

    const c = L.length;
    const ok = state.tplDone.includes(tpl.id);
    art.querySelector('#tp-bar').style.width = `${(c / total) * 100}%`;
    art.querySelector('#tp-text').textContent = `${c} / ${total} 空`;
    const badge = art.querySelector('#tp-badge');
    badge.textContent = ok ? '✓' : `${c}/${total}`;
    badge.classList.toggle('done', ok);
    art.querySelector('#tp-done').innerHTML = ok
      ? `<div class="mastered-banner"><strong>本套骨架已掌握 ✓</strong><span>考场上就按这个结构下笔。</span>${next ? `<a class="btn btn-primary btn-sm" href="${hashOf('templates', next.id)}" data-replace>下一套 ›</a>` : ''}</div>` : '';
    const st = art.querySelector('#tpl-st');
    st.textContent = ok ? '✓ 掌握' : '';
    st.classList.toggle('ok', ok);
    const keep = dir.scrollTop;
    dir.innerHTML = dirHtml(tpl.id);
    dir.scrollTop = keep;
  };

  codeEl.addEventListener('input', (e) => {
    const inp = e.target.closest('.cloze-inline');
    if (!inp) return;
    inp.classList.remove('bad');
    const i = Number(inp.dataset.b);
    if (norm(inp.value) !== norm(tpl.blanks[i].answer)) return;
    if (peek) local.add(i);
    else {
      const L = locked();
      if (!L.includes(i)) L.push(i);
      if (L.length >= total && !state.tplDone.includes(tpl.id)) {
        state.tplDone.push(tpl.id);
        bumpDaily('learn');
        showToast(`🎉 ${tpl.num} 已掌握！`);
      }
      save();
    }
    render();
    codeEl.querySelector('.cloze-inline')?.focus({ preventScroll: true });
  });
  codeEl.addEventListener('focusout', (e) => {
    const inp = e.target.closest('.cloze-inline');
    if (inp && inp.value.trim() && norm(inp.value) !== norm(tpl.blanks[Number(inp.dataset.b)].answer)) inp.classList.add('bad');
  });

  const showTab = (tab) => {
    art.querySelectorAll('.seg-btn').forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
    art.querySelectorAll('.pane').forEach(p => { p.hidden = p.dataset.pane !== tab; });
    const top = art.querySelector('.seg').getBoundingClientRect().top + window.scrollY - 110;
    if (window.scrollY > top) window.scrollTo({ top, behavior: 'instant' });
  };
  art.addEventListener('click', (e) => {
    const seg = e.target.closest('.seg-btn');
    if (seg) return showTab(seg.dataset.tab);
    if (e.target.closest('[data-go-cloze]')) return showTab('cloze');
    if (e.target.closest('[data-copy]')) return copyText(tpl.code);
    if (e.target.closest('#tp-peek')) {
      peek = !peek;
      const b = art.querySelector('#tp-peek');
      b.textContent = `偷看答案：${peek ? '开' : '关'}`;
      b.classList.toggle('on', peek);
      render();
    } else if (e.target.closest('#tp-reset')) {
      state.tplCloze[tpl.id] = [];
      local.clear();
      save();
      render();
      showToast('已清空，重新默写');
    }
  });
  render();
}
