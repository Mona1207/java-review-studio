// ============================================================================
// view-code.js — 代码营（手绘代码 14 + 万能骨架 5）& 全屏代码剧场
// 代码完整展开不折叠；批注 / 选词积木 / 变量追踪 / 自查清单均悬浮于底部便于对照
// ============================================================================
import {
  ANNOTATED_LABS, CODING_TEMPLATES, state, save, bumpDaily, addXp,
  makeCodeChoices, showToast, copyText, escapeHtml, highlightJava, norm, hashOf
} from './core.js';
import { mascotSvg, speech } from './mascot.js';

let timer = null;
export function stopLabTimer() { if (timer) { clearInterval(timer); timer = null; } }

const stripExt = t => t.replace(/^【拓展】/, '');

function clozeMap(lab) {
  const map = {};
  const used = new Set();
  (lab.cloze || []).forEach(tok => {
    let i = lab.lines.findIndex((l, k) => !used.has(k) && l.trim() === tok);
    if (i < 0) i = lab.lines.findIndex((l, k) => !used.has(k) && l.includes(tok));
    if (i >= 0) { used.add(i); map[i] = tok; }
  });
  return map;
}

function segmentTpl(tpl) {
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

// 让当前高亮代码行停留在悬浮提示坞上方的可视区域内，避免遮挡
function ensureLineVisible(el) {
  if (!el) return;
  requestAnimationFrame(() => {
    const r = el.getBoundingClientRect();
    const topSafe = 74;
    const dock = document.querySelector('.float-dock');
    const botSafe = dock ? dock.getBoundingClientRect().top - 14 : window.innerHeight - 104;
    if (r.top < topSafe || r.bottom > botSafe) {
      const span = Math.max(80, botSafe - topSafe);
      const targetY = window.scrollY + r.top - (topSafe + span * 0.32);
      window.scrollTo({ top: Math.max(0, targetY), behavior: 'smooth' });
    }
  });
}

// ============================================================================
// 代码营列表页（#labs 或 #templates）
// ============================================================================
export function renderCodeHub(main, sub = 'labs') {
  stopLabTimer();
  const isTpl = sub === 'templates';
  const labDone = state.doneLabs.length;
  const tplDone = state.tplDone.length;

  let bodyHtml = '';
  if (!isTpl) {
    const parts = [];
    ANNOTATED_LABS.forEach(l => { if (!parts.includes(l.part)) parts.push(l.part); });
    bodyHtml = parts.map(p => {
      const items = ANNOTATED_LABS.filter(l => l.part === p);
      return `
        <section class="code-group">
          <div class="cg-head"><span>${escapeHtml(p)}</span><b>${items.filter(l => state.doneLabs.includes(l.id)).length}/${items.length}</b></div>
          <div class="card-stack">
            ${items.map(l => {
              const ok = state.doneLabs.includes(l.id);
              const total = Object.keys(clozeMap(l)).length;
              const c = (state.labCloze[l.id] || []).length;
              return `<a class="camp-card ${ok ? 'done' : ''}" href="${hashOf('labs', l.id)}" data-enter>
                <span class="cc-badge ${ok ? 'ok' : ''}">${ok ? '★' : l.codeId}</span>
                <span class="cc-mid">
                  <b>${escapeHtml(stripExt(l.title))}</b>
                  <small>${escapeHtml(l.subtitle)}</small>
                </span>
                <span class="cc-right">${ok ? '吃透' : c ? `${c}/${total}` : '›'}</span>
              </a>`;
            }).join('')}
          </div>
        </section>`;
    }).join('');
  } else {
    bodyHtml = `
      <div class="card-stack">
        ${CODING_TEMPLATES.map(t => {
          const ok = state.tplDone.includes(t.id);
          const c = (state.tplCloze[t.id] || []).length;
          return `<a class="camp-card ${ok ? 'done' : ''}" href="${hashOf('templates', t.id)}" data-enter>
            <span class="cc-badge blue ${ok ? 'ok' : ''}">${ok ? '★' : t.num.replace('模板 ', '')}</span>
            <span class="cc-mid">
              <b>${escapeHtml(t.title)}</b>
              <small>${escapeHtml(t.usage)}</small>
            </span>
            <span class="cc-right">${ok ? '掌握' : c ? `${c}/${t.blanks.length}` : '›'}</span>
          </a>`;
        }).join('')}
      </div>`;
  }

  main.innerHTML = `
  <div class="view-fade hub-wrap">
    ${speech('cool', '代码实战营', `<p>${isTpl ? '5 套大题万能骨架，用「积木拼词」练 2 遍，考场直接下笔！' : '14 篇手绘批注代码，完整代码不折叠，底部悬浮批注/选词随时对照！'}</p>`, 'compact')}

    <div class="pill-switch" role="tablist">
      <a class="ps-btn ${!isTpl ? 'active' : ''}" href="#labs" data-replace>手绘代码 <b>${labDone}/${ANNOTATED_LABS.length}</b></a>
      <a class="ps-btn ${isTpl ? 'active' : ''}" href="#templates" data-replace>万能骨架 <b>${tplDone}/${CODING_TEMPLATES.length}</b></a>
    </div>

    ${bodyHtml}
  </div>`;
}

// ============================================================================
// 全屏手绘代码剧场（#labs:lab-1.1）
// ============================================================================
export function renderLabTheater(main, id) {
  stopLabTimer();
  const lab = ANNOTATED_LABS.find(l => l.id === id) || ANNOTATED_LABS[0];
  state.activeLabId = lab.id;
  save();
  const idx = ANNOTATED_LABS.indexOf(lab);
  const next = ANNOTATED_LABS[idx + 1];
  const map = clozeMap(lab);
  const blankLines = Object.keys(map).map(Number);
  const allTokens = Object.values(map);
  const noteOfLine = (ln) => lab.notes.findIndex(n => n.lines.includes(ln));

  let mode = 'read';   // 'read' | 'cloze' | 'trace'
  let noteIdx = 0;
  let dockOpen = true;
  let showInlineTags = true;
  let inputStyle = 'tiles';
  let peek = false;
  const localLocked = new Set();
  const choicesCache = {};
  let wrongTile = '';

  let step = 0;
  let revealed = false;
  let predict = true;

  const persisted = () => state.labCloze[lab.id] || (state.labCloze[lab.id] = []);
  const activeBlankLine = () => blankLines.find(ln => !persisted().includes(ln) && !localLocked.has(ln));
  const getChoices = (ln) => {
    if (!choicesCache[ln]) choicesCache[ln] = makeCodeChoices(map[ln], allTokens);
    return choicesCache[ln];
  };

  const lockLine = (ln, fromPeek = false) => {
    if (fromPeek) localLocked.add(ln);
    else {
      const arr = persisted();
      if (!arr.includes(ln)) { arr.push(ln); addXp(5); }
      const allDone = blankLines.every(k => arr.includes(k));
      if (allDone && !state.doneLabs.includes(lab.id)) {
        state.doneLabs.push(lab.id);
        addXp(30);
        bumpDaily('learn');
        showToast(`🎉 ${lab.codeId} 全部吃透！+30 XP`);
      }
      save();
    }
  };

  const draw = (opts = {}) => {
    const keepY = opts.keepScroll ? window.scrollY : null;
    const isDone = state.doneLabs.includes(lab.id);
    const doneCnt = persisted().filter(i => blankLines.includes(i)).length;
    let stage = '';
    let footer = '';

    if (mode === 'read') {
      const n = lab.notes[noteIdx];
      const dockHtml = n ? (dockOpen ? `
        <div class="float-dock">
          <div class="note-card tone-${n.color}">
            <div class="nc-top">
              <span class="nc-line">${n.label}</span>
              <strong>${escapeHtml(n.title)}</strong>
              <span class="nc-idx">${noteIdx + 1}/${lab.notes.length}</span>
              <button type="button" class="dock-toggle" data-dock-toggle aria-label="收起悬浮批注">收起 ▾</button>
            </div>
            <p>${escapeHtml(n.body)}</p>
            <div class="nc-nav">
              <button type="button" class="duo-btn duo-ghost btn-sm" data-nd="-1">‹ 上一条</button>
              <div class="nc-dots">${lab.notes.map((_, k) => `<i class="${k === noteIdx ? 'on' : ''}"></i>`).join('')}</div>
              <button type="button" class="duo-btn duo-blue btn-sm" data-nd="1">下一条 ›</button>
            </div>
          </div>
        </div>` : `
        <div class="float-dock collapsed">
          <button type="button" class="dock-pill tone-${n.color}" data-dock-toggle>
            <span class="nc-line">${n.label}</span>
            <b>${escapeHtml(n.title)}</b>
            <span>展开批注 ▴</span>
          </button>
        </div>`) : '';

      stage = `
        <div class="lesson-stack">
          <div class="code-card">
            <div class="cc-head">
              <span>${lab.codeId} ${escapeHtml(stripExt(lab.title))}</span>
              <div class="cc-head-acts">
                <button type="button" class="mini-pill-btn ${showInlineTags ? 'on' : ''}" data-toggle-tags>注释:${showInlineTags ? '开' : '关'}</button>
                <button type="button" class="mini-pill-btn" data-copy>复制</button>
              </div>
            </div>
            <div class="code-lines" id="read-lines">
              ${lab.lines.map((line, i) => {
                const ln = i + 1;
                const ni = noteOfLine(ln);
                const act = n && n.lines.includes(ln);
                const startNotes = showInlineTags
                  ? lab.notes.map((note, idx) => ({ note, idx })).filter(x => x.note.lines[0] === ln)
                  : [];
                const chipsHtml = startNotes.map(({ note, idx }) =>
                  `<button type="button" class="cl-note-chip tone-${note.color} ${idx === noteIdx ? 'active' : ''}" data-pick-ni="${idx}" title="点击查看详细批注">// ${escapeHtml(note.title)}</button>`
                ).join('');
                return `<div class="cl ${ni >= 0 ? `has-n nc-${lab.notes[ni].color}` : ''} ${act ? `act-${n.color}` : ''}" data-ni="${ni}">
                  <span class="cl-no">${String(ln).padStart(2, '0')}</span>
                  <span class="cl-tx">${highlightJava(line) || ' '}${chipsHtml}</span>
                </div>`;
              }).join('')}
            </div>
          </div>

          <div class="mini-tip">💡 考场避坑：${escapeHtml(lab.tip)}</div>
          ${dockHtml}
        </div>`;
      footer = `<button type="button" class="duo-btn duo-green btn-block" data-mode="cloze">看懂了，去拼词默写 →</button>`;
    } else if (mode === 'cloze') {
      const curLn = activeBlankLine();
      const allDone = curLn === undefined;
      const dockHtml = allDone ? `
        <div class="float-dock">
          <div class="cel-mini">
            ${mascotSvg('celebrate', 58)}
            <div><strong>🎉 ${isDone ? '本篇已吃透！' : '练习完成！'}</strong><p>${isDone ? '再去「追踪」里手算一遍变量吧。' : '刚才开着提示练了一遍，点「重做」关提示来拿通关！'}</p></div>
          </div>
        </div>` : inputStyle === 'tiles' ? (dockOpen ? `
        <div class="float-dock">
          <div class="tile-zone">
            <div class="tz-bar">
              <span class="tz-head">第 ${curLn + 1} 行该填入哪块代码？</span>
              <button type="button" class="dock-toggle" data-dock-toggle>收起 ▾</button>
            </div>
            <div class="tile-grid">
              ${getChoices(curLn).map(c => `
                <button type="button" class="code-tile ${wrongTile === c ? 'shake' : ''}" data-tile="${escapeHtml(c)}">${escapeHtml(c)}</button>`).join('')}
            </div>
          </div>
        </div>` : `
        <div class="float-dock collapsed">
          <button type="button" class="dock-pill" data-dock-toggle>
            <b>第 ${curLn + 1} 行选词积木</b>
            <span>展开 ▴</span>
          </button>
        </div>`) : '<p class="slide-hint">提示：开启「提示」时敲对仅作抄写练习，不计入吃透。</p>';

      stage = `
        <div class="lesson-stack">
          <div class="cloze-top">
            <div class="im-bar"><i style="width:${blankLines.length ? (doneCnt / blankLines.length) * 100 : 100}%"></i></div>
            <span class="im-count">${doneCnt}/${blankLines.length}</span>
            <button type="button" class="mini-pill-btn ${inputStyle === 'type' ? 'on' : ''}" data-toggle-style>${inputStyle === 'tiles' ? '切键盘手敲' : '切积木拼词'}</button>
            <button type="button" class="mini-pill-btn" data-reset-cloze>重做</button>
          </div>

          <div class="code-card">
            <div class="cc-head">
              <span>${inputStyle === 'tiles' ? '对照完整代码，点底部悬浮积木填空' : '手敲关键代码（忽略空格，对即锁定）'}</span>
              ${inputStyle === 'type' ? `<button type="button" class="mini-pill-btn ${peek ? 'on' : ''}" data-peek>提示:${peek ? '开' : '关'}</button>` : ''}
            </div>
            <div class="code-lines" id="cloze-lines">
              ${lab.lines.map((line, i) => {
                let html = highlightJava(line);
                if (map[i] !== undefined) {
                  const tok = map[i];
                  const at = line.indexOf(tok);
                  const b = line.slice(0, at);
                  const a = line.slice(at + tok.length);
                  if (persisted().includes(i)) {
                    html = `${highlightJava(b)}<span class="slot-ok">${escapeHtml(tok)}</span>${highlightJava(a)}`;
                  } else if (localLocked.has(i)) {
                    html = `${highlightJava(b)}<span class="slot-ok peek">${escapeHtml(tok)}</span>${highlightJava(a)}`;
                  } else if (inputStyle === 'tiles') {
                    const isAct = i === curLn;
                    html = `${highlightJava(b)}<span class="slot-wait ${isAct ? 'active' : ''}">${isAct ? '  ?  ' : '···'}</span>${highlightJava(a)}`;
                  } else {
                    html = `${highlightJava(b)}<input type="text" class="slot-input" data-line="${i}" size="${Math.max(7, tok.length + 1)}" placeholder="${peek ? escapeHtml(tok) : '?'}" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" />${highlightJava(a)}`;
                  }
                }
                return `<div class="cl ${inputStyle === 'tiles' && i === curLn ? 'act-indigo' : ''}"><span class="cl-no">${String(i + 1).padStart(2, '0')}</span><span class="cl-tx">${html || ' '}</span></div>`;
              }).join('')}
            </div>
          </div>

          ${dockHtml}
        </div>`;

      footer = allDone
        ? `<button type="button" class="duo-btn duo-blue flex1" data-mode="trace">去手算追踪 ›</button>
           ${next ? `<a class="duo-btn duo-green flex1" href="${hashOf('labs', next.id)}" data-replace>下一篇 ›</a>` : ''}`
        : `<button type="button" class="duo-btn duo-ghost" data-mode="read">看批注</button>
           <button type="button" class="duo-btn duo-blue flex1" data-mode="trace">去手算追踪 ›</button>`;
    } else {
      const steps = lab.traceSteps;
      const cur = steps[step];
      const covered = predict && !revealed && !timer;
      const dockHtml = dockOpen ? `
        <div class="float-dock">
          ${covered ? `
            <div class="predict-card">
              ${mascotSvg('thinking', 52)}
              <div>
                <strong>L${String(cur.line).padStart(2, '0')} 跑完后，变量怎么变？</strong>
                <p>先在脑子里算一下</p>
              </div>
              <button type="button" class="duo-btn duo-blue btn-sm" data-tr="reveal">揭晓</button>
              <button type="button" class="dock-toggle" data-dock-toggle aria-label="收起">▾</button>
            </div>` : `
            <div class="trace-result-card">
              <div class="tz-bar">
                <span class="tz-head">L${String(cur.line).padStart(2, '0')} 执行后状态 · 第 ${step + 1}/${steps.length} 步</span>
                <button type="button" class="dock-toggle" data-dock-toggle>收起 ▾</button>
              </div>
              <div class="var-row">${Object.entries(cur.vars).map(([k, v]) => `<span class="v-chip"><b>${escapeHtml(k)}</b> = ${escapeHtml(v)}</span>`).join('') || '<span class="slide-hint">暂无变量变化</span>'}</div>
              <p class="tr-exp">${escapeHtml(cur.text)}</p>
              ${cur.out ? `<pre class="tr-out">${escapeHtml(cur.out)}</pre>` : ''}
            </div>`}
        </div>` : `
        <div class="float-dock collapsed">
          <button type="button" class="dock-pill" data-dock-toggle>
            <b>L${String(cur.line).padStart(2, '0')} 变量追踪 (${step + 1}/${steps.length})</b>
            <span>展开 ▴</span>
          </button>
        </div>`;

      stage = `
        <div class="lesson-stack">
          <div class="trace-head-row">
            <label class="duo-switch"><input type="checkbox" id="predict-ck" ${predict ? 'checked' : ''} /><span>先猜后揭晓</span></label>
            <span class="im-count">第 ${step + 1}/${steps.length} 步 · L${String(cur.line).padStart(2, '0')}</span>
          </div>

          <div class="code-card">
            <div class="cc-head"><span>完整代码（黄色高亮 = 当前执行行）</span></div>
            <div class="code-lines" id="trace-lines">
              ${lab.lines.map((line, i) => `<div class="cl ${cur.line === i + 1 ? 'trace-hi' : ''}"><span class="cl-no">${String(i + 1).padStart(2, '0')}</span><span class="cl-tx">${highlightJava(line) || ' '}</span></div>`).join('')}
            </div>
          </div>

          ${dockHtml}
        </div>`;

      footer = `
        <button type="button" class="duo-btn duo-ghost" data-tr="prev" ${step === 0 ? 'disabled' : ''}>‹</button>
        <button type="button" class="duo-btn duo-blue" data-tr="play">${timer ? '暂停' : '自动'}</button>
        <button type="button" class="duo-btn duo-green flex1" data-tr="next" ${step === steps.length - 1 ? 'disabled' : ''}>${step === steps.length - 1 ? '已是最后一步' : '下一步 ›'}</button>`;
    }

    main.innerHTML = `
      <div class="immersive code-theater view-fade">
        <header class="im-top">
          <a href="#labs" class="icon-circle" data-back="#labs" aria-label="返回代码营">✕</a>
          <div class="im-modes">
            <button type="button" class="${mode === 'read' ? 'active' : ''}" data-mode="read">批注</button>
            <button type="button" class="${mode === 'cloze' ? 'active' : ''}" data-mode="cloze">拼词 ${isDone ? '✓' : `${doneCnt}/${blankLines.length}`}</button>
            <button type="button" class="${mode === 'trace' ? 'active' : ''}" data-mode="trace">追踪</button>
          </div>
        </header>
        <div class="im-stage">${stage}</div>
        <footer class="im-foot">${footer}</footer>
      </div>`;

    if (keepY !== null) window.scrollTo({ top: keepY, behavior: 'instant' });

    if (opts.scrollActive) {
      const target = mode === 'read' ? main.querySelector('#read-lines .cl[class*="act-"]')
        : mode === 'cloze' ? main.querySelector('#cloze-lines .slot-wait.active')
        : main.querySelector('#trace-lines .trace-hi');
      ensureLineVisible(target);
    }

    if (mode === 'trace') {
      main.querySelector('#predict-ck')?.addEventListener('change', (e) => {
        predict = e.target.checked; revealed = false; draw({ keepScroll: true });
      });
    }
    if (mode === 'cloze' && inputStyle === 'type') {
      const box = main.querySelector('#cloze-lines');
      box?.addEventListener('input', (e) => {
        const inp = e.target.closest('.slot-input');
        if (!inp) return;
        inp.classList.remove('bad');
        const ln = Number(inp.dataset.line);
        if (norm(inp.value) === norm(map[ln])) {
          lockLine(ln, peek);
          draw({ keepScroll: true });
          main.querySelector('.slot-input')?.focus({ preventScroll: true });
        }
      });
      box?.addEventListener('focusout', (e) => {
        const inp = e.target.closest('.slot-input');
        if (inp && inp.value.trim() && norm(inp.value) !== norm(map[Number(inp.dataset.line)])) inp.classList.add('bad');
      });
    }
  };

  main.onclick = (e) => {
    const t = e.target;
    if (t.closest('[data-dock-toggle]')) { dockOpen = !dockOpen; draw({ keepScroll: true }); return; }
    if (t.closest('[data-toggle-tags]')) { showInlineTags = !showInlineTags; draw({ keepScroll: true }); return; }
    const m = t.closest('[data-mode]');
    if (m) { stopLabTimer(); mode = m.dataset.mode; dockOpen = true; wrongTile = ''; draw(); window.scrollTo({ top: 0, behavior: 'instant' }); return; }
    if (t.closest('[data-copy]')) { copyText(lab.lines.join('\n')); return; }

    const nd = t.closest('[data-nd]');
    if (nd) { noteIdx = (noteIdx + Number(nd.dataset.nd) + lab.notes.length) % lab.notes.length; dockOpen = true; draw({ keepScroll: true, scrollActive: true }); return; }
    const chip = t.closest('[data-pick-ni]');
    if (chip) { noteIdx = Number(chip.dataset.pickNi); dockOpen = true; draw({ keepScroll: true }); return; }
    const cl = t.closest('#read-lines .cl');
    if (cl && Number(cl.dataset.ni) >= 0) { noteIdx = Number(cl.dataset.ni); dockOpen = true; draw({ keepScroll: true }); return; }

    if (t.closest('[data-toggle-style]')) { inputStyle = inputStyle === 'tiles' ? 'type' : 'tiles'; wrongTile = ''; draw({ keepScroll: true }); return; }
    if (t.closest('[data-peek]')) { peek = !peek; draw({ keepScroll: true }); return; }
    if (t.closest('[data-reset-cloze]')) {
      state.labCloze[lab.id] = []; localLocked.clear(); wrongTile = ''; dockOpen = true; save(); showToast('已重置，重新挑战！'); draw({ keepScroll: true, scrollActive: true }); return;
    }

    const tile = t.closest('[data-tile]');
    if (tile) {
      const curLn = activeBlankLine();
      if (curLn === undefined) return;
      const val = tile.dataset.tile;
      if (norm(val) === norm(map[curLn])) {
        wrongTile = '';
        lockLine(curLn, false);
        draw({ keepScroll: true, scrollActive: true });
      } else {
        wrongTile = val;
        showToast('再看看这行的语法细节！');
        draw({ keepScroll: true });
      }
      return;
    }

    const tr = t.closest('[data-tr]');
    if (tr) {
      const a = tr.dataset.tr;
      const steps = lab.traceSteps;
      if (a === 'reveal') { revealed = true; dockOpen = true; draw({ keepScroll: true }); }
      else if (a === 'prev') { stopLabTimer(); step = Math.max(0, step - 1); revealed = false; dockOpen = true; draw({ keepScroll: true, scrollActive: true }); }
      else if (a === 'next') { stopLabTimer(); step = Math.min(steps.length - 1, step + 1); revealed = false; dockOpen = true; draw({ keepScroll: true, scrollActive: true }); }
      else if (a === 'play') {
        if (timer) { stopLabTimer(); draw({ keepScroll: true }); return; }
        if (step >= steps.length - 1) step = 0;
        revealed = true; dockOpen = true;
        timer = setInterval(() => {
          if (step < steps.length - 1) { step++; draw({ keepScroll: true, scrollActive: true }); }
          else { stopLabTimer(); draw({ keepScroll: true }); }
        }, 1500);
        draw({ keepScroll: true, scrollActive: true });
      }
    }
  };

  draw();
}

// ============================================================================
// 全屏万能骨架拼搭（#templates:tpl-01）
// ============================================================================
export function renderTemplateTheater(main, id) {
  stopLabTimer();
  const tpl = CODING_TEMPLATES.find(t => t.id === id) || CODING_TEMPLATES[0];
  state.activeTemplateId = tpl.id;
  save();
  const idx = CODING_TEMPLATES.indexOf(tpl);
  const next = CODING_TEMPLATES[idx + 1];
  const parts = segmentTpl(tpl);
  const blankIds = parts.filter(p => p.blank !== undefined).map(p => p.blank);
  const allAns = tpl.blanks.map(b => b.answer);

  let mode = 'read';
  let dockOpen = true;
  let inputStyle = 'tiles';
  let peek = false;
  const local = new Set();
  const cache = {};
  let wrongTile = '';

  const locked = () => state.tplCloze[tpl.id] || (state.tplCloze[tpl.id] = []);
  const activeBlank = () => blankIds.find(b => !locked().includes(b) && !local.has(b));
  const getChoices = (bIdx) => {
    if (!cache[bIdx]) cache[bIdx] = makeCodeChoices(tpl.blanks[bIdx].answer, allAns);
    return cache[bIdx];
  };
  const lockBlank = (bIdx, fromPeek = false) => {
    if (fromPeek) local.add(bIdx);
    else {
      const L = locked();
      if (!L.includes(bIdx)) { L.push(bIdx); addXp(5); }
      if (blankIds.every(k => L.includes(k)) && !state.tplDone.includes(tpl.id)) {
        state.tplDone.push(tpl.id);
        addXp(30);
        bumpDaily('learn');
        showToast(`🎉 ${tpl.num} 已掌握！+30 XP`);
      }
      save();
    }
  };

  const draw = (opts = {}) => {
    const keepY = opts.keepScroll ? window.scrollY : null;
    const isDone = state.tplDone.includes(tpl.id);
    const cnt = locked().filter(k => blankIds.includes(k)).length;
    let stage = '';
    let footer = '';

    if (mode === 'read') {
      const checkDock = dockOpen ? `
        <div class="float-dock">
          <div class="bite-card check-dock-card">
            <div class="tz-bar">
              <span class="sb-label" style="margin:0">下笔前自查（${tpl.checklist.length} 条）</span>
              <button type="button" class="dock-toggle" data-dock-toggle>收起 ▾</button>
            </div>
            <ul class="ov-list compact">${tpl.checklist.map(c => `<li>${escapeHtml(c)}</li>`).join('')}</ul>
          </div>
        </div>` : `
        <div class="float-dock collapsed">
          <button type="button" class="dock-pill" data-dock-toggle>
            <b>下笔前自查（${tpl.checklist.length} 条）</b>
            <span>展开 ▴</span>
          </button>
        </div>`;

      stage = `
        <div class="lesson-stack">
          <div class="code-card">
            <div class="cc-head">
              <span>${tpl.num} · ${escapeHtml(tpl.title)}</span>
              <button type="button" class="mini-pill-btn" data-copy>复制</button>
            </div>
            <pre class="cc-body"><code>${highlightJava(tpl.code)}</code></pre>
          </div>
          ${checkDock}
        </div>`;
      footer = `<button type="button" class="duo-btn duo-green btn-block" data-mode="cloze">记住了，去拼词默写 →</button>`;
    } else {
      const curB = activeBlank();
      const allDone = curB === undefined;
      const codeHtml = parts.map(p => {
        if (p.blank === undefined) return highlightJava(p.text);
        const b = tpl.blanks[p.blank];
        if (locked().includes(p.blank)) return `<span class="slot-ok">${escapeHtml(b.target)}</span>`;
        if (local.has(p.blank)) return `<span class="slot-ok peek">${escapeHtml(b.target)}</span>`;
        if (inputStyle === 'tiles') {
          const act = p.blank === curB;
          return `<span class="slot-wait ${act ? 'active' : ''}">${act ? ` (${p.blank + 1}) ? ` : ' ··· '}</span>`;
        }
        return `<input type="text" class="slot-input" data-b="${p.blank}" size="${Math.max(10, Math.min(28, b.target.length + 1))}" placeholder="${escapeHtml(peek ? b.target : `(${p.blank + 1}) ${b.hint}`)}" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" />`;
      }).join('');

      const dockHtml = allDone ? `
        <div class="float-dock">
          <div class="cel-mini">
            ${mascotSvg('celebrate', 58)}
            <div><strong>🎉 ${isDone ? '骨架已掌握！' : '练习完成！'}</strong><p>考场上就按这个结构稳稳下笔。</p></div>
          </div>
        </div>` : inputStyle === 'tiles' ? (dockOpen ? `
        <div class="float-dock">
          <div class="tile-zone">
            <div class="tz-bar">
              <span class="tz-head">空 (${curB + 1}) 提示：${escapeHtml(tpl.blanks[curB].hint)}</span>
              <button type="button" class="dock-toggle" data-dock-toggle>收起 ▾</button>
            </div>
            <div class="tile-grid">
              ${getChoices(curB).map(c => `<button type="button" class="code-tile ${wrongTile === c ? 'shake' : ''}" data-tile="${escapeHtml(c)}">${escapeHtml(c)}</button>`).join('')}
            </div>
          </div>
        </div>` : `
        <div class="float-dock collapsed">
          <button type="button" class="dock-pill" data-dock-toggle>
            <b>空 (${curB + 1}) 选词积木</b>
            <span>展开 ▴</span>
          </button>
        </div>`) : '';

      stage = `
        <div class="lesson-stack">
          <div class="cloze-top">
            <div class="im-bar"><i style="width:${(cnt / blankIds.length) * 100}%"></i></div>
            <span class="im-count">${cnt}/${blankIds.length}</span>
            <button type="button" class="mini-pill-btn ${inputStyle === 'type' ? 'on' : ''}" data-toggle-style>${inputStyle === 'tiles' ? '切键盘手敲' : '切积木拼词'}</button>
            <button type="button" class="mini-pill-btn" data-reset>重做</button>
          </div>

          <div class="code-card">
            <div class="cc-head">
              <span>${tpl.num} 默写台</span>
              ${inputStyle === 'type' ? `<button type="button" class="mini-pill-btn ${peek ? 'on' : ''}" data-peek>提示:${peek ? '开' : '关'}</button>` : ''}
            </div>
            <pre class="cc-body" id="tpl-code"><code>${codeHtml}</code></pre>
          </div>

          ${dockHtml}
        </div>`;

      footer = allDone && next
        ? `<a class="duo-btn duo-ghost" href="#templates" data-back="#templates">回列表</a>
           <a class="duo-btn duo-green flex1" href="${hashOf('templates', next.id)}" data-replace>下一套骨架 ›</a>`
        : `<button type="button" class="duo-btn duo-ghost" data-mode="read">看完整骨架</button>
           <a class="duo-btn duo-blue flex1" href="#templates" data-back="#templates">完成返回</a>`;
    }

    main.innerHTML = `
      <div class="immersive code-theater view-fade">
        <header class="im-top">
          <a href="#templates" class="icon-circle" data-back="#templates" aria-label="返回骨架列表">✕</a>
          <div class="im-modes">
            <button type="button" class="${mode === 'read' ? 'active' : ''}" data-mode="read">看骨架</button>
            <button type="button" class="${mode === 'cloze' ? 'active' : ''}" data-mode="cloze">拼默写 ${isDone ? '✓' : `${cnt}/${blankIds.length}`}</button>
          </div>
        </header>
        <div class="im-stage">${stage}</div>
        <footer class="im-foot">${footer}</footer>
      </div>`;

    if (keepY !== null) window.scrollTo({ top: keepY, behavior: 'instant' });
    if (opts.scrollActive && mode === 'cloze') {
      ensureLineVisible(main.querySelector('#tpl-code .slot-wait.active'));
    }

    if (mode === 'cloze' && inputStyle === 'type') {
      const code = main.querySelector('#tpl-code');
      code?.addEventListener('input', (e) => {
        const inp = e.target.closest('.slot-input');
        if (!inp) return;
        inp.classList.remove('bad');
        const bIdx = Number(inp.dataset.b);
        if (norm(inp.value) === norm(tpl.blanks[bIdx].answer)) {
          lockBlank(bIdx, peek);
          draw({ keepScroll: true });
          main.querySelector('.slot-input')?.focus({ preventScroll: true });
        }
      });
      code?.addEventListener('focusout', (e) => {
        const inp = e.target.closest('.slot-input');
        if (inp && inp.value.trim() && norm(inp.value) !== norm(tpl.blanks[Number(inp.dataset.b)].answer)) inp.classList.add('bad');
      });
    }
  };

  main.onclick = (e) => {
    const t = e.target;
    if (t.closest('[data-dock-toggle]')) { dockOpen = !dockOpen; draw({ keepScroll: true }); return; }
    const m = t.closest('[data-mode]');
    if (m) { mode = m.dataset.mode; dockOpen = true; wrongTile = ''; draw(); window.scrollTo({ top: 0, behavior: 'instant' }); return; }
    if (t.closest('[data-copy]')) { copyText(tpl.code); return; }
    if (t.closest('[data-toggle-style]')) { inputStyle = inputStyle === 'tiles' ? 'type' : 'tiles'; wrongTile = ''; draw({ keepScroll: true }); return; }
    if (t.closest('[data-peek]')) { peek = !peek; draw({ keepScroll: true }); return; }
    if (t.closest('[data-reset]')) { state.tplCloze[tpl.id] = []; local.clear(); wrongTile = ''; dockOpen = true; save(); showToast('已清空，重新默写'); draw({ keepScroll: true, scrollActive: true }); return; }
    const tile = t.closest('[data-tile]');
    if (tile) {
      const curB = activeBlank();
      if (curB === undefined) return;
      const val = tile.dataset.tile;
      if (norm(val) === norm(tpl.blanks[curB].answer)) { wrongTile = ''; lockBlank(curB, false); draw({ keepScroll: true, scrollActive: true }); }
      else { wrongTile = val; showToast('差一点，对照提示再选一次！'); draw({ keepScroll: true }); }
    }
  };

  draw();
}
