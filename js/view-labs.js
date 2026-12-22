// ============================================================================
// view-labs.js — 手绘批注馆：目录 / 精读批注 · 默写挑战 · 手算追踪
// 吃透 = 默写挑战里的每个空都亲手敲对（偷看答案不计入）
// ============================================================================
import {
  ANNOTATED_LABS, state, save, bumpDaily, showToast, copyText, escapeHtml, highlightJava, tagHtml,
  norm, hashOf
} from './core.js';

let timer = null;
export function stopLabTimer() { if (timer) { clearInterval(timer); timer = null; } }

const stripExt = t => t.replace(/^【拓展】/, '');

export function clozeMap(lab) {
  const map = {};
  const used = new Set();
  (lab.cloze || []).forEach(tok => {
    let i = lab.lines.findIndex((l, k) => !used.has(k) && l.trim() === tok);
    if (i < 0) i = lab.lines.findIndex((l, k) => !used.has(k) && l.includes(tok));
    if (i >= 0) { used.add(i); map[i] = tok; }
  });
  return map;
}
const doneCount = (lab) => (state.labCloze[lab.id] || []).length;

function dirHtml(activeId) {
  const parts = [];
  ANNOTATED_LABS.forEach(l => { if (!parts.includes(l.part)) parts.push(l.part); });
  const done = state.doneLabs.length;
  return `
    <div class="dir-head">
      <div><strong>${ANNOTATED_LABS.length} 篇高频代码</strong><span>已吃透 ${done} / ${ANNOTATED_LABS.length}</span></div>
      <p class="dir-legend">先精读批注 → 再默写挑战 → 最后手算追踪。默写全部敲对 = 吃透</p>
    </div>
    ${parts.map(p => {
      const labs = ANNOTATED_LABS.filter(l => l.part === p);
      return `
      <section class="dir-chapter">
        <div class="dir-chapter-head"><b>${escapeHtml(p)}</b><span class="dir-count">${labs.filter(l => state.doneLabs.includes(l.id)).length}/${labs.length}</span></div>
        ${labs.map(l => {
          const total = Object.keys(clozeMap(l)).length;
          const c = Math.min(doneCount(l), total);
          const ok = state.doneLabs.includes(l.id);
          return `
          <a class="dir-row ${l.id === activeId ? 'active' : ''} ${ok ? 'mastered' : ''}" href="${hashOf('labs', l.id)}" data-dir-link>
            <span class="dir-id">${l.codeId}</span>
            <span class="dir-title">${escapeHtml(stripExt(l.title))}</span>
            <span class="lab-st ${ok ? 'ok' : ''}">${ok ? '✓' : c ? `${c}/${total}` : ''}</span>
          </a>`;
        }).join('')}
      </section>`;
    }).join('')}`;
}

export function renderLabs(main, param) {
  stopLabTimer();
  const found = ANNOTATED_LABS.find(l => l.id === param);
  const activeId = found ? found.id : (ANNOTATED_LABS.some(l => l.id === state.activeLabId) ? state.activeLabId : ANNOTATED_LABS[0].id);
  const lab = ANNOTATED_LABS.find(l => l.id === activeId);
  if (found) { state.activeLabId = found.id; save(); }
  const idx = ANNOTATED_LABS.indexOf(lab);
  const prev = ANNOTATED_LABS[idx - 1];
  const next = ANNOTATED_LABS[idx + 1];
  const map = clozeMap(lab);
  const blankLines = Object.keys(map).map(Number);
  const oldDirScroll = document.getElementById('lab-dir')?.scrollTop || 0;

  const noteOfLine = (ln) => lab.notes.findIndex(n => n.lines.includes(ln));

  main.innerHTML = `
  <div class="view-fade split-layout ${found ? 'mode-read' : 'mode-dir'}">
    <aside class="card side-rail dir" id="lab-dir" aria-label="代码目录">${dirHtml(activeId)}</aside>
    <article class="card section-article reader" id="lab-article">
      <div class="reader-bar">
        <a href="#labs" class="rb-back" data-back="#labs" aria-label="返回目录">‹ 目录</a>
        <span class="rb-title">${lab.codeId} ${escapeHtml(stripExt(lab.title))}</span>
        <span class="lab-st ${state.doneLabs.includes(lab.id) ? 'ok' : ''}" id="lab-st">${state.doneLabs.includes(lab.id) ? '✓ 吃透' : ''}</span>
      </div>

      <header class="sec-head">
        <div class="section-crumb">${escapeHtml(lab.part)} · ${lab.codeId} ${lab.badges.map(tagHtml).join('')}</div>
        <h1>${escapeHtml(lab.title)}</h1>
        <p class="section-goal">${escapeHtml(lab.subtitle)}</p>
      </header>

      <div class="seg" role="tablist">
        <button type="button" class="seg-btn active" data-tab="read">精读批注</button>
        <button type="button" class="seg-btn" data-tab="cloze">默写挑战 <span class="seg-badge" id="cz-badge"></span></button>
        <button type="button" class="seg-btn" data-tab="trace">手算追踪</button>
      </div>

      <!-- 精读 -->
      <div class="pane" data-pane="read">
        <div class="lab-legend">
          <span class="tag tag-red">红 · 必考陷阱</span><span class="tag tag-indigo">蓝 · 必背语法</span>
          <span class="tag tag-amber">黄 · 理解技巧</span><span class="tag tag-teal">绿 · 效果说明</span>
        </div>
        <div class="annotated-split">
          <div class="annotated-code-card">
            <div class="code-box-head"><span>点击带色的行 → 查看批注</span><button type="button" class="copy-code-btn" data-copy>复制</button></div>
            <div class="annotated-lines" id="read-lines">
              ${lab.lines.map((line, i) => {
                const ni = noteOfLine(i + 1);
                return `<div class="code-line ${ni >= 0 ? `has-note nc-${lab.notes[ni].color}` : ''}" data-ln="${i + 1}" data-ni="${ni}">
                  <span class="line-num">${String(i + 1).padStart(2, '0')}</span><span class="line-text">${highlightJava(line) || ' '}</span></div>`;
              }).join('')}
            </div>
          </div>
          <div class="sticky-notes-col" id="notes-col">
            ${lab.notes.map((n, i) => `
              <div class="sticky-note sticky-${n.color}" data-ni="${i}" tabindex="0" role="button">
                <div class="sticky-head"><span class="sticky-line-badge"><span>${n.label}</span></span><span class="sticky-title">${escapeHtml(n.title)}</span></div>
                <div class="sticky-body">${escapeHtml(n.body)}</div>
              </div>`).join('')}
          </div>
        </div>
        <div class="callout callout-amber"><span class="callout-title">考场避坑</span>${escapeHtml(lab.tip)}</div>
        <div class="note-dock" id="note-dock"></div>
        <button type="button" class="btn btn-primary btn-block" data-go-cloze>读懂了 · 去默写挑战 →</button>
      </div>

      <!-- 默写 -->
      <div class="pane" data-pane="cloze" hidden>
        <div class="cloze-bar">
          <div class="cloze-progress"><i id="cz-bar"></i></div>
          <span id="cz-text"></span>
        </div>
        <p class="pane-hint">凭记忆敲出被挖掉的语句（不区分空格），敲对自动锁定。全部敲对 = 吃透本篇。</p>
        <div class="annotated-code-card">
          <div class="code-box-head"><span>默写区</span>
            <span class="cloze-tools"><button type="button" class="copy-code-btn" id="cz-peek">偷看答案：关</button><button type="button" class="copy-code-btn" id="cz-reset">重做</button></span>
          </div>
          <div class="annotated-lines" id="cloze-lines"></div>
        </div>
        <p class="pane-hint">开启「偷看答案」后敲对的空不计入掌握，只能当作抄写练习。</p>
        <div id="cz-done"></div>
      </div>

      <!-- 追踪 -->
      <div class="pane" data-pane="trace" hidden>
        <div class="trace-opts">
          <label class="switch"><input type="checkbox" id="predict" checked /><span>先预测再揭晓</span></label>
          <span class="pane-hint" style="margin:0">每步先心算变量变化，再点「揭晓」对答案</span>
        </div>
        <div id="trace-box"></div>
      </div>

      <nav class="section-pager" aria-label="上一篇与下一篇">
        ${prev ? `<a class="btn btn-secondary" href="${hashOf('labs', prev.id)}" data-replace>‹ ${prev.codeId}</a>` : '<span></span>'}
        ${next ? `<a class="btn btn-primary" href="${hashOf('labs', next.id)}" data-replace>下一篇 ${next.codeId} ›</a>` : '<a class="btn btn-primary" href="#templates">去万能骨架 ›</a>'}
      </nav>
    </article>
  </div>`;

  const art = main.querySelector('#lab-article');
  const dir = main.querySelector('#lab-dir');
  dir.scrollTop = oldDirScroll;
  if (!found && window.matchMedia('(max-width: 900px)').matches) {
    dir.querySelector('.dir-row.active')?.scrollIntoView({ block: 'center', behavior: 'instant' });
  }

  // ---------------- 精读：批注联动 ----------------
  let noteIdx = 0;
  const dock = art.querySelector('#note-dock');
  const setNote = (i, scroll) => {
    if (!lab.notes.length) return;
    noteIdx = (i + lab.notes.length) % lab.notes.length;
    const n = lab.notes[noteIdx];
    art.querySelectorAll('#read-lines .code-line').forEach(el => {
      el.className = el.className.replace(/active-note-\w+/g, '').trim();
      if (n.lines.includes(Number(el.dataset.ln))) el.classList.add(`active-note-${n.color}`);
    });
    art.querySelectorAll('#notes-col .sticky-note').forEach((el, k) => el.classList.toggle('active', k === noteIdx));
    dock.className = `note-dock sticky-${n.color}`;
    dock.innerHTML = `
      <button type="button" class="nd-btn" data-nd="-1" aria-label="上一条批注">‹</button>
      <div class="nd-body">
        <div class="nd-head"><span class="sticky-line-badge"><span>${n.label}</span></span><strong>${escapeHtml(n.title)}</strong><small>${noteIdx + 1}/${lab.notes.length}</small></div>
        <p>${escapeHtml(n.body)}</p>
      </div>
      <button type="button" class="nd-btn" data-nd="1" aria-label="下一条批注">›</button>`;
    if (scroll) {
      const first = art.querySelector(`#read-lines .code-line[data-ln="${n.lines[0]}"]`);
      first?.scrollIntoView({ block: 'center', behavior: 'smooth' });
    }
  };
  setNote(0, false);

  // ---------------- 默写 ----------------
  let peek = false;
  const localLocked = new Set();
  const persisted = () => state.labCloze[lab.id] || (state.labCloze[lab.id] = []);
  const clozeLines = art.querySelector('#cloze-lines');

  const renderCloze = () => {
    const lockedP = persisted();
    clozeLines.innerHTML = lab.lines.map((line, i) => {
      let content;
      if (map[i] !== undefined) {
        const tok = map[i];
        const at = line.indexOf(tok);
        const before = line.slice(0, at);
        const after = line.slice(at + tok.length);
        if (lockedP.includes(i)) content = `${highlightJava(before)}<span class="cloze-done">${escapeHtml(tok)}</span>${highlightJava(after)}`;
        else if (localLocked.has(i)) content = `${highlightJava(before)}<span class="cloze-done peeked">${escapeHtml(tok)}</span>${highlightJava(after)}`;
        else content = `${highlightJava(before)}<input type="text" class="cloze-inline" data-line="${i}" size="${Math.max(6, tok.length + 1)}" placeholder="${peek ? escapeHtml(tok) : '?'}" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="第 ${i + 1} 行填空" />${highlightJava(after)}`;
      } else content = highlightJava(line);
      return `<div class="code-line"><span class="line-num">${String(i + 1).padStart(2, '0')}</span><span class="line-text">${content || ' '}</span></div>`;
    }).join('');
    updateProgress();
  };

  const updateProgress = () => {
    const total = blankLines.length;
    const c = persisted().filter(i => blankLines.includes(i)).length;
    art.querySelector('#cz-bar').style.width = total ? `${(c / total) * 100}%` : '0';
    art.querySelector('#cz-text').textContent = `${c} / ${total} 空`;
    const badge = art.querySelector('#cz-badge');
    const ok = state.doneLabs.includes(lab.id);
    badge.textContent = ok ? '✓' : `${c}/${total}`;
    badge.classList.toggle('done', ok);
    art.querySelector('#cz-done').innerHTML = ok
      ? `<div class="mastered-banner"><strong>本篇已吃透 ✓</strong><span>每个空都亲手敲对了。再试试「手算追踪」。</span>
         ${next ? `<a class="btn btn-primary btn-sm" href="${hashOf('labs', next.id)}" data-replace>下一篇 ›</a>` : ''}</div>` : '';
    const st = art.querySelector('#lab-st');
    st.textContent = ok ? '✓ 吃透' : '';
    st.classList.toggle('ok', ok);
    const keep = dir.scrollTop;
    dir.innerHTML = dirHtml(lab.id);
    dir.scrollTop = keep;
  };

  const tryLock = (inp) => {
    const i = Number(inp.dataset.line);
    if (norm(inp.value) !== norm(map[i])) return false;
    if (peek) { localLocked.add(i); }
    else {
      const arr = persisted();
      if (!arr.includes(i)) arr.push(i);
      const allDone = blankLines.every(k => arr.includes(k));
      if (allDone && !state.doneLabs.includes(lab.id)) {
        state.doneLabs.push(lab.id);
        bumpDaily('learn');
        showToast(`🎉 ${lab.codeId} 已吃透！`);
      }
      save();
    }
    // 锁定后聚焦下一个空
    renderCloze();
    const nextInp = clozeLines.querySelector('.cloze-inline');
    nextInp?.focus({ preventScroll: true });
    return true;
  };

  clozeLines.addEventListener('input', (e) => {
    const inp = e.target.closest('.cloze-inline');
    if (!inp) return;
    inp.classList.remove('bad');
    tryLock(inp);
  });
  clozeLines.addEventListener('focusout', (e) => {
    const inp = e.target.closest('.cloze-inline');
    if (inp && inp.value.trim() && norm(inp.value) !== norm(map[Number(inp.dataset.line)])) inp.classList.add('bad');
  });
  art.querySelector('#cz-peek').addEventListener('click', (e) => {
    peek = !peek;
    e.currentTarget.textContent = `偷看答案：${peek ? '开' : '关'}`;
    e.currentTarget.classList.toggle('on', peek);
    renderCloze();
  });
  art.querySelector('#cz-reset').addEventListener('click', () => {
    state.labCloze[lab.id] = [];
    localLocked.clear();
    save();
    renderCloze();
    showToast('已清空，重新默写');
  });
  renderCloze();

  // ---------------- 追踪 ----------------
  let step = 0;
  let revealed = false;
  let predict = true;
  const steps = lab.traceSteps;
  const box = art.querySelector('#trace-box');

  const renderTrace = () => {
    const cur = steps[step];
    const covered = predict && !revealed && !timer;
    box.innerHTML = `
      <div class="trace-panel">
        <div class="trace-top">
          <span class="trace-title">${escapeHtml(lab.traceTitle)}</span>
          <span class="trace-step-indicator">第 ${step + 1} / ${steps.length} 步 · L${String(cur.line).padStart(2, '0')}</span>
        </div>
        <div class="trace-progress"><i style="width:${((step + 1) / steps.length) * 100}%"></i></div>
        ${covered ? `
          <div class="trace-cover">
            <p>黄色高亮的这一行执行后，变量会变成什么？<br><small>先在心里算一遍</small></p>
            <button type="button" class="btn btn-primary btn-sm" data-reveal>揭晓</button>
          </div>` : `
          <div class="trace-state-grid">
            <div class="trace-vars">${Object.entries(cur.vars).map(([k, v]) => `<div class="var-chip"><span class="var-name">${escapeHtml(k)} =</span><span class="var-val">${escapeHtml(v)}</span></div>`).join('') || '<span class="pane-hint" style="margin:0">（暂无变量）</span>'}</div>
            <div class="trace-explain">${escapeHtml(cur.text)}</div>
          </div>
          ${cur.out ? `<div class="trace-console">控制台输出：\n${escapeHtml(cur.out)}</div>` : ''}`}
        <div class="trace-ctrl">
          <button type="button" class="btn btn-secondary btn-sm" data-tr="prev" ${step === 0 ? 'disabled' : ''}>‹ 上一步</button>
          <button type="button" class="btn btn-primary btn-sm" data-tr="next" ${step === steps.length - 1 ? 'disabled' : ''}>下一步 ›</button>
          <button type="button" class="btn btn-soft btn-sm" data-tr="play">${timer ? '暂停' : '自动演示'}</button>
          <button type="button" class="btn btn-secondary btn-sm" data-tr="reset">重置</button>
        </div>
      </div>
      <div class="annotated-code-card trace-code">
        <div class="annotated-lines" id="trace-lines">
          ${lab.lines.map((line, i) => `<div class="code-line ${cur.line === i + 1 ? 'trace-current' : ''}" data-ln="${i + 1}"><span class="line-num">${String(i + 1).padStart(2, '0')}</span><span class="line-text">${highlightJava(line) || ' '}</span></div>`).join('')}
        </div>
      </div>`;
    const wrap = box.querySelector('#trace-lines');
    const curEl = wrap.querySelector('.trace-current');
    if (curEl) wrap.scrollTop = Math.max(0, curEl.offsetTop - wrap.clientHeight / 2);
  };
  renderTrace();

  const go = (n) => { step = Math.min(steps.length - 1, Math.max(0, n)); revealed = false; renderTrace(); };

  box.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.hasAttribute('data-reveal')) { revealed = true; renderTrace(); return; }
    const a = b.dataset.tr;
    if (a === 'prev') { stopLabTimer(); go(step - 1); }
    else if (a === 'next') { stopLabTimer(); go(step + 1); }
    else if (a === 'reset') { stopLabTimer(); go(0); }
    else if (a === 'play') {
      if (timer) { stopLabTimer(); renderTrace(); return; }
      if (step >= steps.length - 1) step = 0;
      revealed = true;
      timer = setInterval(() => {
        if (step < steps.length - 1) { step++; renderTrace(); }
        else { stopLabTimer(); renderTrace(); }
      }, 1500);
      renderTrace();
    }
  });
  art.querySelector('#predict').addEventListener('change', (e) => { predict = e.target.checked; revealed = false; renderTrace(); });

  // ---------------- 页签与通用事件 ----------------
  const showTab = (tab) => {
    if (tab !== 'trace') stopLabTimer();
    art.querySelectorAll('.seg-btn').forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
    art.querySelectorAll('.pane').forEach(p => { p.hidden = p.dataset.pane !== tab; });
    const top = art.querySelector('.seg').getBoundingClientRect().top + window.scrollY - 110;
    if (window.scrollY > top) window.scrollTo({ top, behavior: 'instant' });
  };

  art.addEventListener('click', (e) => {
    const seg = e.target.closest('.seg-btn');
    if (seg) { showTab(seg.dataset.tab); return; }
    if (e.target.closest('[data-go-cloze]')) { showTab('cloze'); return; }
    if (e.target.closest('[data-copy]')) { copyText(lab.lines.join('\n')); return; }
    const nd = e.target.closest('[data-nd]');
    if (nd) { setNote(noteIdx + Number(nd.dataset.nd), true); return; }
    const note = e.target.closest('#notes-col .sticky-note');
    if (note) { setNote(Number(note.dataset.ni), false); return; }
    const line = e.target.closest('#read-lines .code-line');
    if (line && Number(line.dataset.ni) >= 0) setNote(Number(line.dataset.ni), false);
  });
}
