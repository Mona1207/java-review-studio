// ============================================================================
// view-lesson.js — 三科通用全屏 Duolingo 式微卡片精讲课（一屏一卡片 + 智能响应式表格 + SVG 图解）
// 掌握条件：随堂题答对 + 2 道闭卷回想答出 → 通关 +30 XP
// ============================================================================
import {
  getSubject, getSubjState, save, secState, secSteps, secPracticeProgress, sectionPractices, isSecMastered,
  bumpDaily, addXp, showToast, copyText, escapeHtml, highlightContent, renderSmartTable, tagHtml, hashOf
} from './core.js';
import { mascotSvg, speech } from './mascot.js';

const stripNum = t => t.replace(/^\d+\.\d+\s*/, '');

function buildSlides(sec, deep) {
  const slides = [];
  slides.push({ type: 'intro' });
  if (deep?.explain) slides.push({ type: 'explain' });

  const pts = sec.points || [];
  for (let i = 0; i < pts.length; i += 2) {
    slides.push({ type: 'points', items: pts.slice(i, i + 2), from: i + 1, total: pts.length });
  }
  if (sec.diagramHtml) slides.push({ type: 'diagram' });
  if (sec.table) slides.push({ type: 'table' });
  if (sec.code || sec.formulaCard) slides.push({ type: 'code' });
  if (deep?.pitfalls?.length) slides.push({ type: 'pitfalls', items: deep.pitfalls });
  if (sec.callout) slides.push({ type: 'callout' });

  const practices = sectionPractices(sec);
  practices.forEach((item, pIdx) => slides.push({ type: 'practice', item, pIdx, pTotal: practices.length }));

  if (deep?.recall?.length) {
    deep.recall.forEach((r, idx) => slides.push({ type: 'recall', item: r, idx }));
  }
  slides.push({ type: 'done' });
  return slides;
}

function quickOverviewHtml(subj, sec, deep) {
  const codeText = sec.code || sec.formulaCard || '';
  const codeTitle = sec.codeTitle || sec.formulaTitle || subj.codeCardTag;
  const refText = sec.subSections || sec.bookRef || '';
  return `
    <div class="ov-sheet">
      <div class="ov-head">
        <div>
          <span class="ov-kicker">${escapeHtml(sec.chapter.title)} · ${escapeHtml(subj.stoneNum(sec))}</span>
          <h3>${escapeHtml(stripNum(sec.title))}</h3>
        </div>
        <button type="button" class="icon-circle" data-close-ov aria-label="关闭速览">✕</button>
      </div>
      <div class="ov-body">
        ${refText ? `<div class="textbook-chip" style="margin:0;align-self:flex-start">📖 ${escapeHtml(refText)}</div>` : ''}
        ${deep ? `<div class="ov-mnemonic"><b>口诀</b> ${escapeHtml(deep.mnemonic)}</div>` : ''}
        <ul class="ov-list">
          ${sec.points.map(p => `<li>${p.tags.map(tagHtml).join('')}${p.html}</li>`).join('')}
        </ul>
        ${deep?.explain ? `<div class="ov-box"><b>${escapeHtml(subj.mascotName)}白话讲原理</b><p>${escapeHtml(deep.explain)}</p></div>` : ''}
        ${sec.diagramHtml ? `<div class="ov-diagram">${sec.diagramHtml}</div>` : ''}
        ${sec.table ? renderSmartTable(sec.table, { matrix: !!sec.tableMatrix }) : ''}
        ${codeText ? `
          <div class="code-card"><div class="cc-head"><span>${escapeHtml(codeTitle)}</span><button type="button" class="mini-pill-btn" data-copy>复制</button></div>
          <pre class="cc-body"><code>${highlightContent(codeText, subj.highlightKind)}</code></pre></div>` : ''}
        ${sec.callout ? `<div class="callout callout-${sec.callout.type}"><span class="callout-title">${sec.callout.title}</span>${sec.callout.text}</div>` : ''}
      </div>
    </div>`;
}

export function renderLesson(main, id) {
  const subj = getSubject();
  const stRoot = getSubjState();
  const idx = subj.allSections.findIndex(s => s.id === id);
  const sec = subj.allSections[idx >= 0 ? idx : 0];
  const deep = subj.deep[sec.id];
  const next = subj.allSections[idx + 1];
  const codeText = sec.code || sec.formulaCard || '';
  const codeTitle = sec.codeTitle || sec.formulaTitle || subj.codeCardTag;
  const refText = sec.subSections || sec.bookRef || '';
  const secNum = subj.stoneNum(sec);

  stRoot.activeSectionId = sec.id;
  save();

  const slides = buildSlides(sec, deep);
  const startTime = Date.now();
  let cur = 0;
  let earnedXp = 0;
  let practiceState = null;
  let recallRevealed = false;
  const pitOpened = new Set();

  const fmtTime = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

  const markRead = () => {
    const s = secState(sec.id);
    if (!s.v) { s.v = 1; save(); }
  };

  const checkMastery = (was) => {
    save();
    if (!was && isSecMastered(sec.id)) {
      addXp(30);
      earnedXp += 30;
      bumpDaily('learn');
      save();
      showToast(`🎉 第 ${secNum} 关已真正掌握！+30 XP`);
    }
  };

  const onLessonKey = (e) => {
    if (!document.getElementById('lesson-shell')) {
      document.removeEventListener('keydown', onLessonKey);
      return;
    }
    if (document.getElementById('search-modal')?.hidden === false) return;
    const ov = main.querySelector('#ov-modal');
    if (e.key === 'Escape') {
      if (ov && !ov.hidden) { ov.hidden = true; return; }
      main.querySelector('.im-top [data-back]')?.click();
      return;
    }
    if (ov && !ov.hidden) return;
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    if (e.key === 'Enter') {
      const nextBtn = main.querySelector('[data-next]') || main.querySelector('[data-reveal]');
      if (nextBtn) { e.preventDefault(); nextBtn.click(); }
      return;
    }
    const n = Number(e.key);
    if (n >= 1 && n <= 5) {
      const opt = main.querySelector(`.duo-choice[data-kidx="${n}"]`);
      if (opt && !opt.disabled) opt.click();
    }
  };
  document.addEventListener('keydown', onLessonKey);
  window.addEventListener('hashchange', () => document.removeEventListener('keydown', onLessonKey), { once: true });

  const renderSlide = () => {
    const sl = slides[cur];
    const pct = Math.round(((cur + 1) / slides.length) * 100);
    let stage = '';
    let footer = '';

    if (sl.type === 'intro') {
      stage = `
        <div class="lesson-center">
          <div class="hero-mascot">${mascotSvg('happy', 108, subj.id)}</div>
          <span class="lesson-kicker">${escapeHtml(sec.chapter.shortTitle)} · 第 ${escapeHtml(secNum)} 关</span>
          <h1 class="lesson-title">${escapeHtml(stripNum(sec.title))}</h1>
          ${refText ? `<div class="textbook-chip" style="margin:0">📖 ${escapeHtml(refText)}</div>` : ''}
          <p class="lesson-goal">${escapeHtml(sec.goal)}</p>
          ${deep ? `<div class="mnemonic-pill"><span class="mp-badge">先记口诀</span><p>${escapeHtml(deep.mnemonic)}</p></div>` : ''}
        </div>`;
      footer = `<button type="button" class="duo-btn duo-accent btn-block" data-next>开始学习 ›</button>`;
    } else if (sl.type === 'explain') {
      stage = `
        <div class="lesson-stack">
          <span class="card-tag tag-blue">通俗理解</span>
          ${speech('thinking', `${subj.mascotName}讲原理`, `<p>${escapeHtml(deep.explain)}</p>`, '', subj.id)}
        </div>`;
      footer = `<button type="button" class="duo-btn duo-ghost" data-prev>上一步</button>
        <button type="button" class="duo-btn duo-accent flex1" data-next>明白了，继续 ›</button>`;
    } else if (sl.type === 'points') {
      stage = `
        <div class="lesson-stack">
          <span class="card-tag tag-accent">核心考点 · ${sl.from}${sl.items.length > 1 ? `–${sl.from + sl.items.length - 1}` : ''} / ${sl.total}</span>
          ${sl.items.map(p => `
            <div class="bite-card">
              <div class="bite-tags">${p.tags.map(tagHtml).join('')}</div>
              <div class="bite-text">${p.html}</div>
            </div>`).join('')}
        </div>`;
      footer = `<button type="button" class="duo-btn duo-ghost" data-prev>上一步</button>
        <button type="button" class="duo-btn duo-accent flex1" data-next>继续 ›</button>`;
    } else if (sl.type === 'diagram') {
      stage = `
        <div class="lesson-stack">
          <span class="card-tag tag-blue">图形秒懂</span>
          <h2 class="slide-h2">${escapeHtml(sec.diagramTitle || '直观结构图解')}</h2>
          ${sec.diagramHtml}
          <p class="slide-hint">把抽象关系画成图，考场脑中直接浮现结构！</p>
        </div>`;
      footer = `<button type="button" class="duo-btn duo-ghost" data-prev>上一步</button>
        <button type="button" class="duo-btn duo-accent flex1" data-next>看懂图示，继续 ›</button>`;
    } else if (sl.type === 'table') {
      stage = `
        <div class="lesson-stack">
          <span class="card-tag tag-blue">一图速查</span>
          <h2 class="slide-h2">${escapeHtml(sec.tableTitle || '速查对比表')}</h2>
          ${renderSmartTable(sec.table, { matrix: !!sec.tableMatrix })}
        </div>`;
      footer = `<button type="button" class="duo-btn duo-ghost" data-prev>上一步</button>
        <button type="button" class="duo-btn duo-accent flex1" data-next>记住了，继续 ›</button>`;
    } else if (sl.type === 'code') {
      stage = `
        <div class="lesson-stack">
          <span class="card-tag tag-blue">${escapeHtml(subj.codeCardTag)}</span>
          <div class="code-card">
            <div class="cc-head">
              <span>${escapeHtml(codeTitle)}</span>
              <button type="button" class="mini-pill-btn" data-copy>${escapeHtml(subj.codeCopyLabel)}</button>
            </div>
            <pre class="cc-body"><code>${highlightContent(codeText, subj.highlightKind)}</code></pre>
          </div>
          <p class="slide-hint">看懂关键推导行即可，不用机械死背。</p>
        </div>`;
      footer = `<button type="button" class="duo-btn duo-ghost" data-prev>上一步</button>
        <button type="button" class="duo-btn duo-accent flex1" data-next>看懂了，继续 ›</button>`;
    } else if (sl.type === 'pitfalls') {
      stage = `
        <div class="lesson-stack">
          <span class="card-tag tag-red">考场排雷 · 点击揭晓</span>
          ${speech('alert', `${subj.mascotName}提醒`, '<p>下面都是期末最容易扣分的坑，点卡片看看错在哪！</p>', 'compact', subj.id)}
          ${sl.items.map((p, i) => {
            const open = pitOpened.has(i);
            return `<button type="button" class="pit-card ${open ? 'open' : ''}" data-pit="${i}" aria-expanded="${open}">
              <div class="pc-bad"><span class="pc-x">✗ 踩坑</span><code>${escapeHtml(p.bad)}</code></div>
              ${open
                ? `<div class="pc-good"><span class="pc-ok">✓ 正解</span><code>${escapeHtml(p.good)}</code></div><p class="pc-note">${escapeHtml(p.note)}</p>`
                : '<span class="pc-tap">点一下排雷 · 看正确写法</span>'}
            </button>`;
          }).join('')}
        </div>`;
      footer = `<button type="button" class="duo-btn duo-ghost" data-prev>上一步</button>
        <button type="button" class="duo-btn duo-accent flex1" data-next>不会踩坑了 ›</button>`;
    } else if (sl.type === 'callout') {
      stage = `
        <div class="lesson-stack">
          <span class="card-tag tag-gold">章节小结与叮嘱</span>
          ${speech('cool', sec.callout.title, `<p>${sec.callout.text}</p>`, '', subj.id)}
        </div>`;
      footer = `<button type="button" class="duo-btn duo-ghost" data-prev>上一步</button>
        <button type="button" class="duo-btn duo-accent flex1" data-next>进入课后闯关 ›</button>`;
    } else if (sl.type === 'practice') {
      markRead();
      const s = secState(sec.id);
      const pq = sl.item;
      const prevPassed = !!s.ps[sl.pIdx] || (s.p === 1 && !s.ps.length);
      const passed = practiceState?.ok || prevPassed;
      const isTf = pq.options.length === 2;
      stage = `
        <div class="lesson-stack">
          <span class="card-tag tag-accent">课后精选题 · ${sl.pIdx + 1}/${sl.pTotal} ${prevPassed ? '✓' : ''}</span>
          <h2 class="slide-q">${escapeHtml(pq.q)}</h2>
          ${pq.code ? `<div class="code-card"><pre class="cc-body"><code>${highlightContent(pq.code, subj.highlightKind)}</code></pre></div>` : ''}
          <div class="duo-choices ${isTf ? 'tf' : ''}" role="radiogroup" aria-label="随堂选项">
            ${pq.options.map((o, i) => {
              let cls = '';
              if (practiceState) {
                if (practiceState.ok && i === pq.answer) cls = 'correct';
                else if (!practiceState.ok && i === practiceState.chosen) cls = 'wrong';
              } else if (prevPassed && i === pq.answer) cls = 'correct';
              const pressed = practiceState ? i === practiceState.chosen : (prevPassed && i === pq.answer);
              return `<button type="button" class="duo-choice ${cls}" data-opt="${i}" data-kidx="${i + 1}" aria-pressed="${pressed}" ${practiceState?.ok ? 'disabled' : ''}>${escapeHtml(o)}</button>`;
            }).join('')}
          </div>
          ${(passed || practiceState?.ok) && pq.explainDiagram ? `
            <div class="q-visual-explain">
              <div class="qve-head"><span>🎨 图形可视化解析</span><span class="tag tag-blue">一看就懂</span></div>
              ${pq.explainDiagram}
            </div>` : ''}
        </div>`;

      if (practiceState && practiceState.ok) {
        footer = `<div class="feedback-tray ok">
          <div class="ft-head"><strong>✓ 太棒了！回答正确<span class="xp-float-badge">+5 XP</span></strong></div>
          <p>${escapeHtml(pq.explain)}</p>
          <button type="button" class="duo-btn duo-green btn-block" data-next>继续 ›</button>
        </div>`;
      } else if (practiceState && !practiceState.ok) {
        footer = `<div class="feedback-tray bad">
          <div class="ft-head"><strong>✗ 差一点，再想想！</strong></div>
          <p>换一个选项再试一次；实在拿不准点下面看提示。</p>
          <details class="ft-hint"><summary>查看解析提示</summary><p>${escapeHtml(pq.explain)}</p></details>
        </div>`;
      } else if (passed) {
        footer = `<button type="button" class="duo-btn duo-ghost" data-prev>上一步</button>
          <button type="button" class="duo-btn duo-accent flex1" data-next>已答对，继续 ›</button>`;
      } else {
        footer = `<button type="button" class="duo-btn duo-ghost" data-prev>上一步</button>
          <span class="foot-tip">选出正确答案继续下一题</span>`;
      }
    } else if (sl.type === 'recall') {
      markRead();
      const s = secState(sec.id);
      const already = !!s.r[sl.idx];
      stage = `
        <div class="lesson-stack">
          <span class="card-tag tag-gold">闭卷回想 · ${sl.idx + 1}/2 ${already ? '✓' : ''}</span>
          ${speech('thinking', '先别看答案，在心里答一遍', `<p class="recall-big">${escapeHtml(sl.item.q)}</p>`, '', subj.id)}
          ${recallRevealed ? `<div class="recall-ans-card"><div class="ra-label">参考答案</div><p>${escapeHtml(sl.item.a)}</p></div>` : ''}
        </div>`;
      footer = recallRevealed
        ? `<button type="button" class="duo-btn duo-coral flex1" data-rate="0">还有点模糊</button>
           <button type="button" class="duo-btn duo-green flex1" data-rate="1">答出来了！</button>`
        : `<button type="button" class="duo-btn duo-ghost" data-prev>上一步</button>
           <button type="button" class="duo-btn duo-blue flex1" data-reveal>想好了，翻开答案</button>`;
    } else if (sl.type === 'done') {
      const st = secSteps(sec.id);
      const pr = secPracticeProgress(sec.id);
      const mastered = isSecMastered(sec.id);
      const elapsedSec = Math.max(1, Math.round((Date.now() - startTime) / 1000));
      stage = `
        <div class="lesson-center celebrate-screen">
          <div class="hero-mascot bounce">${mascotSvg(mastered ? 'celebrate' : 'happy', 120, subj.id)}</div>
          <h1 class="cel-title">${mastered ? `第 ${escapeHtml(secNum)} 关通关！` : `已完成第 ${escapeHtml(secNum)} 关浏览`}</h1>
          <p class="cel-sub">${mastered ? '读、练、默三项全过，这一关你真的学会了！' : '还有自测未全部通过，随时可以回来补上。'}</p>
          <div class="cel-stats">
            <div class="cs-box gold"><b>+${earnedXp || (mastered ? 30 : 5)}</b><span>本关 XP</span></div>
            <div class="cs-box green"><b>${[st.read, st.practice, st.recall].filter(Boolean).length}/3</b><span>读练默达成</span></div>
            <div class="cs-box blue"><b>${fmtTime(elapsedSec)}</b><span>学习用时</span></div>
          </div>
          <div class="sp-pills big">
            <span class="${st.read ? 'on' : ''}">${st.read ? '✓' : '○'} 读完</span>
            <span class="${st.practice ? 'on' : ''}">${st.practice ? '✓' : '○'} 练 ${pr.done}/${pr.total}</span>
            <span class="${st.recall ? 'on' : ''}">${st.recall ? '✓' : '○'} 闭卷回想</span>
          </div>
        </div>`;
      footer = `
        <a class="duo-btn duo-ghost" href="#hub" data-back="#hub">回地图</a>
        ${next
          ? `<a class="duo-btn duo-accent flex1" href="${hashOf('chapters', next.id)}" data-replace>下一关 ${escapeHtml(subj.stoneNum(next))} ›</a>`
          : `<a class="duo-btn duo-accent flex1" href="#labs">去${escapeHtml(subj.campTitle)} ›</a>`}`;
    }

    main.innerHTML = `
      <div class="immersive view-fade" id="lesson-shell">
        <header class="im-top">
          <a href="#hub" class="icon-circle" data-back="#hub" aria-label="返回闯关地图">✕</a>
          <div class="im-bar" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><i style="width:${pct}%"></i></div>
          <span class="im-count">${cur + 1}/${slides.length}</span>
          <button type="button" class="mini-pill-btn" data-open-ov>速览</button>
        </header>
        <div class="im-stage">${stage}</div>
        <div class="kbd-hint-bar" aria-hidden="true"><span><kbd>1</kbd>–<kbd>4</kbd> 选择</span><span><kbd>Enter</kbd> 继续</span><span><kbd>Esc</kbd> 退出</span></div>
        <footer class="im-foot ${sl.type === 'practice' && practiceState ? 'tray' : ''}">${footer}</footer>
        <div class="ov-backdrop" id="ov-modal" hidden role="dialog" aria-modal="true" aria-label="本节速览">${quickOverviewHtml(subj, sec, deep)}</div>
      </div>`;
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  main.onclick = (e) => {
    const t = e.target;
    if (t.closest('[data-open-ov]')) {
      const m = main.querySelector('#ov-modal');
      if (m) m.hidden = false;
      return;
    }
    if (t.closest('[data-close-ov]') || t.id === 'ov-modal') {
      const m = main.querySelector('#ov-modal');
      if (m) m.hidden = true;
      return;
    }
    if (t.closest('[data-copy]')) { if (codeText) copyText(codeText); return; }

    const pit = t.closest('[data-pit]');
    if (pit) {
      pitOpened.add(Number(pit.dataset.pit));
      renderSlide();
      return;
    }
    if (t.closest('[data-prev]')) {
      if (cur > 0) { cur--; practiceState = null; recallRevealed = false; renderSlide(); }
      return;
    }
    if (t.closest('[data-next]')) {
      if (cur < slides.length - 1) { cur++; practiceState = null; recallRevealed = false; renderSlide(); }
      return;
    }

    const opt = t.closest('[data-opt]');
    if (opt && !opt.disabled) {
      const sl = slides[cur];
      const pq = sl.item;
      const chosen = Number(opt.dataset.opt);
      const ok = chosen === pq.answer;
      const was = isSecMastered(sec.id);
      const s = secState(sec.id);
      s.v = 1;
      if (s.p === 1 && !s.ps.length) {
        for (let k = 0; k < sl.pTotal; k++) s.ps[k] = true;
      }
      if (ok) {
        if (!s.ps[sl.pIdx]) { addXp(5); earnedXp += 5; }
        s.ps[sl.pIdx] = true;
        if (s.ps.slice(0, sl.pTotal).filter(Boolean).length >= sl.pTotal) s.p = 1;
      } else if (s.p !== 1) s.p = 2;
      practiceState = { ok, chosen };
      checkMastery(was);
      renderSlide();
      return;
    }

    if (t.closest('[data-reveal]')) {
      recallRevealed = true;
      renderSlide();
      return;
    }
    const rate = t.closest('[data-rate]');
    if (rate) {
      const sl = slides[cur];
      const ok = rate.dataset.rate === '1';
      const was = isSecMastered(sec.id);
      const s = secState(sec.id);
      s.v = 1;
      if (ok) {
        s.r[sl.idx] = true;
        checkMastery(was);
      } else {
        s.r[sl.idx] = false;
        save();
        const doneIdx = slides.findIndex(x => x.type === 'done');
        if (slides.length < 24) slides.splice(doneIdx, 0, { ...sl });
        showToast('没关系，本关末尾再考你一次！');
      }
      recallRevealed = false;
      cur++;
      renderSlide();
    }
  };

  renderSlide();
}
