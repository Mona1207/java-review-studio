// ============================================================================
// view-lesson.js — 全屏 Duolingo 式微卡片精讲课（一屏只做一件事 + 速览抽屉）
// 掌握条件：随堂题答对 + 2 道闭卷回想答出 → 通关 +30 XP
// ============================================================================
import {
  ALL_SECTIONS, DEEP, state, save, secState, secSteps, secPracticeProgress, sectionPractices, isSecMastered,
  bumpDaily, addXp, showToast, copyText, escapeHtml, highlightJava, tagHtml, hashOf
} from './core.js';
import { mascotSvg, speech } from './mascot.js';

const strip = t => t.replace(/^\d+\.\d+\s*/, '');

function buildSlides(sec, deep) {
  const slides = [];
  slides.push({ type: 'intro' });
  if (deep?.explain) slides.push({ type: 'explain' });

  // 每屏最多放 2 条核心要点，彻底告别拥挤
  const pts = sec.points || [];
  for (let i = 0; i < pts.length; i += 2) {
    slides.push({ type: 'points', items: pts.slice(i, i + 2), from: i + 1, total: pts.length });
  }
  if (sec.table) slides.push({ type: 'table' });
  if (sec.code) slides.push({ type: 'code' });
  if (deep?.pitfalls?.length) slides.push({ type: 'pitfalls', items: deep.pitfalls });
  if (sec.callout) slides.push({ type: 'callout' });

  // 每节 3 道精选不同考法课后闯关题（一屏一题）
  const practices = sectionPractices(sec);
  practices.forEach((item, pIdx) => slides.push({ type: 'practice', item, pIdx, pTotal: practices.length }));

  if (deep?.recall?.length) {
    deep.recall.forEach((r, idx) => slides.push({ type: 'recall', item: r, idx }));
  }
  slides.push({ type: 'done' });
  return slides;
}

function quickOverviewHtml(sec, deep) {
  return `
    <div class="ov-sheet">
      <div class="ov-head">
        <div>
          <span class="ov-kicker">${escapeHtml(sec.chapter.title)} · ${sec.id}</span>
          <h3>${escapeHtml(strip(sec.title))}</h3>
        </div>
        <button type="button" class="icon-circle" data-close-ov aria-label="关闭速览">✕</button>
      </div>
      <div class="ov-body">
        ${deep ? `<div class="ov-mnemonic"><b>口诀</b> ${escapeHtml(deep.mnemonic)}</div>` : ''}
        <ul class="ov-list">
          ${sec.points.map(p => `<li>${p.tags.map(tagHtml).join('')}${p.html}</li>`).join('')}
        </ul>
        ${deep?.explain ? `<div class="ov-box"><b>通俗讲解</b><p>${escapeHtml(deep.explain)}</p></div>` : ''}
        ${sec.table ? `
          <div class="table-wrap"><table class="ref-table">
            <thead><tr>${sec.table.headers.map(h => `<th>${h}</th>`).join('')}</tr></thead>
            <tbody>${sec.table.rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody>
          </table></div>` : ''}
        ${sec.code ? `
          <div class="code-card"><div class="cc-head"><span>${escapeHtml(sec.codeTitle || '代码示例')}</span><button type="button" class="mini-pill-btn" data-copy>复制</button></div>
          <pre class="cc-body"><code>${highlightJava(sec.code)}</code></pre></div>` : ''}
        ${sec.callout ? `<div class="callout callout-${sec.callout.type}"><span class="callout-title">${sec.callout.title}</span>${sec.callout.text}</div>` : ''}
      </div>
    </div>`;
}

export function renderLesson(main, id) {
  const idx = ALL_SECTIONS.findIndex(s => s.id === id);
  const sec = ALL_SECTIONS[idx >= 0 ? idx : 0];
  const deep = DEEP[sec.id];
  const next = ALL_SECTIONS[idx + 1];
  state.activeSectionId = sec.id;
  save();

  const slides = buildSlides(sec, deep);
  let cur = 0;
  let earnedXp = 0;
  // 每页局部状态
  let practiceState = null; // null | { ok, chosen }
  let recallRevealed = false;
  const pitOpened = new Set();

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
      showToast(`🎉 ${sec.id} 已真正掌握！+30 XP`);
    }
  };

  const renderSlide = () => {
    const sl = slides[cur];
    const pct = Math.round(((cur + 1) / slides.length) * 100);
    let stage = '';
    let footer = '';

    if (sl.type === 'intro') {
      stage = `
        <div class="lesson-center">
          <div class="hero-mascot">${mascotSvg('happy', 108)}</div>
          <span class="lesson-kicker">${escapeHtml(sec.chapter.shortTitle)} · 第 ${sec.id} 关</span>
          <h1 class="lesson-title">${escapeHtml(strip(sec.title))}</h1>
          <p class="lesson-goal">${escapeHtml(sec.goal)}</p>
          ${deep ? `<div class="mnemonic-pill"><span class="mp-badge">先记口诀</span><p>${escapeHtml(deep.mnemonic)}</p></div>` : ''}
        </div>`;
      footer = `<button type="button" class="duo-btn duo-green btn-block" data-next>开始学习 ›</button>`;
    } else if (sl.type === 'explain') {
      stage = `
        <div class="lesson-stack">
          <span class="card-tag tag-blue">通俗理解</span>
          ${speech('thinking', '小咖讲原理', `<p>${escapeHtml(deep.explain)}</p>`)}
        </div>`;
      footer = `<button type="button" class="duo-btn duo-ghost" data-prev>上一步</button>
        <button type="button" class="duo-btn duo-green flex1" data-next>明白了，继续 ›</button>`;
    } else if (sl.type === 'points') {
      stage = `
        <div class="lesson-stack">
          <span class="card-tag tag-green">核心考点 · ${sl.from}${sl.items.length > 1 ? `–${sl.from + sl.items.length - 1}` : ''} / ${sl.total}</span>
          ${sl.items.map(p => `
            <div class="bite-card">
              <div class="bite-tags">${p.tags.map(tagHtml).join('')}</div>
              <div class="bite-text">${p.html}</div>
            </div>`).join('')}
        </div>`;
      footer = `<button type="button" class="duo-btn duo-ghost" data-prev>上一步</button>
        <button type="button" class="duo-btn duo-green flex1" data-next>继续 ›</button>`;
    } else if (sl.type === 'table') {
      stage = `
        <div class="lesson-stack">
          <span class="card-tag tag-blue">一图速查</span>
          <h2 class="slide-h2">${escapeHtml(sec.tableTitle || '速查对比表')}</h2>
          <div class="table-wrap"><table class="ref-table">
            <thead><tr>${sec.table.headers.map(h => `<th>${h}</th>`).join('')}</tr></thead>
            <tbody>${sec.table.rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody>
          </table></div>
        </div>`;
      footer = `<button type="button" class="duo-btn duo-ghost" data-prev>上一步</button>
        <button type="button" class="duo-btn duo-green flex1" data-next>记住了，继续 ›</button>`;
    } else if (sl.type === 'code') {
      stage = `
        <div class="lesson-stack">
          <span class="card-tag tag-blue">代码实战看一眼</span>
          <div class="code-card">
            <div class="cc-head">
              <span>${escapeHtml(sec.codeTitle || '代码示例')}</span>
              <button type="button" class="mini-pill-btn" data-copy>复制代码</button>
            </div>
            <pre class="cc-body"><code>${highlightJava(sec.code)}</code></pre>
          </div>
          <p class="slide-hint">看懂关键行即可，不用死背整段。</p>
        </div>`;
      footer = `<button type="button" class="duo-btn duo-ghost" data-prev>上一步</button>
        <button type="button" class="duo-btn duo-green flex1" data-next>看懂了，继续 ›</button>`;
    } else if (sl.type === 'pitfalls') {
      stage = `
        <div class="lesson-stack">
          <span class="card-tag tag-red">考场排雷 · 点击揭晓</span>
          ${speech('alert', '小咖提醒', '<p>下面都是期末最容易扣分的写法，点卡片看看错在哪！</p>', 'compact')}
          ${sl.items.map((p, i) => {
            const open = pitOpened.has(i);
            return `<button type="button" class="pit-card ${open ? 'open' : ''}" data-pit="${i}">
              <div class="pc-bad"><span class="pc-x">✗ 踩坑</span><code>${escapeHtml(p.bad)}</code></div>
              ${open
                ? `<div class="pc-good"><span class="pc-ok">✓ 正解</span><code>${escapeHtml(p.good)}</code></div><p class="pc-note">${escapeHtml(p.note)}</p>`
                : '<span class="pc-tap">点一下排雷 · 看正确写法</span>'}
            </button>`;
          }).join('')}
        </div>`;
      footer = `<button type="button" class="duo-btn duo-ghost" data-prev>上一步</button>
        <button type="button" class="duo-btn duo-green flex1" data-next>不会踩坑了 ›</button>`;
    } else if (sl.type === 'callout') {
      stage = `
        <div class="lesson-stack">
          <span class="card-tag tag-gold">考场叮嘱</span>
          ${speech('cool', sec.callout.title, `<p>${sec.callout.text}</p>`)}
        </div>`;
      footer = `<button type="button" class="duo-btn duo-ghost" data-prev>上一步</button>
        <button type="button" class="duo-btn duo-green flex1" data-next>进入课后闯关 ›</button>`;
    } else if (sl.type === 'practice') {
      markRead();
      const s = secState(sec.id);
      const pq = sl.item;
      const prevPassed = !!s.ps[sl.pIdx] || (s.p === 1 && !s.ps.length);
      const passed = practiceState?.ok || prevPassed;
      const isTf = pq.options.length === 2;
      stage = `
        <div class="lesson-stack">
          <span class="card-tag tag-green">课后精选题 · ${sl.pIdx + 1}/${sl.pTotal} ${prevPassed ? '✓' : ''}</span>
          <h2 class="slide-q">${escapeHtml(pq.q)}</h2>
          ${pq.code ? `<div class="code-card"><pre class="cc-body"><code>${highlightJava(pq.code)}</code></pre></div>` : ''}
          <div class="duo-choices ${isTf ? 'tf' : ''}">
            ${pq.options.map((o, i) => {
              let cls = '';
              if (practiceState) {
                if (practiceState.ok && i === pq.answer) cls = 'correct';
                else if (!practiceState.ok && i === practiceState.chosen) cls = 'wrong';
              } else if (prevPassed && i === pq.answer) cls = 'correct';
              return `<button type="button" class="duo-choice ${cls}" data-opt="${i}" ${practiceState?.ok ? 'disabled' : ''}>${escapeHtml(o)}</button>`;
            }).join('')}
          </div>
        </div>`;

      if (practiceState && practiceState.ok) {
        footer = `<div class="feedback-tray ok">
          <div class="ft-head"><strong>✓ 太棒了！回答正确</strong></div>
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
          <button type="button" class="duo-btn duo-green flex1" data-next>已答对，继续 ›</button>`;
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
          ${speech('thinking', '先别看答案，在心里答一遍', `<p class="recall-big">${escapeHtml(sl.item.q)}</p>`)}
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
      stage = `
        <div class="lesson-center celebrate-screen">
          <div class="hero-mascot bounce">${mascotSvg(mastered ? 'celebrate' : 'happy', 120)}</div>
          <h1 class="cel-title">${mastered ? `第 ${sec.id} 关通关！` : `已完成 ${sec.id} 浏览`}</h1>
          <p class="cel-sub">${mastered ? '读、练、默三项全过，这一节你真的学会了！' : '还有自测未全部通过，随时可以回来补上。'}</p>
          <div class="cel-stats">
            <div class="cs-box gold"><b>+${earnedXp || (mastered ? 30 : 5)}</b><span>本关 XP</span></div>
            <div class="cs-box green"><b>${[st.read, st.practice, st.recall].filter(Boolean).length}/3</b><span>读练默达成</span></div>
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
          ? `<a class="duo-btn duo-green flex1" href="${hashOf('chapters', next.id)}" data-replace>下一关 ${next.id} ›</a>`
          : `<a class="duo-btn duo-green flex1" href="#labs">去代码营实战 ›</a>`}`;
    }

    main.innerHTML = `
      <div class="immersive view-fade" id="lesson-shell">
        <header class="im-top">
          <a href="#hub" class="icon-circle" data-back="#hub" aria-label="返回闯关地图">✕</a>
          <div class="im-bar"><i style="width:${pct}%"></i></div>
          <span class="im-count">${cur + 1}/${slides.length}</span>
          <button type="button" class="mini-pill-btn" data-open-ov>速览</button>
        </header>
        <div class="im-stage">${stage}</div>
        <footer class="im-foot ${sl.type === 'practice' && practiceState ? 'tray' : ''}">${footer}</footer>
        <div class="ov-backdrop" id="ov-modal" hidden>${quickOverviewHtml(sec, deep)}</div>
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
    if (t.closest('[data-copy]')) { copyText(sec.code); return; }

    const pit = t.closest('[data-pit]');
    if (pit) {
      const i = Number(pit.dataset.pit);
      pitOpened.add(i);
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
      // 保留旧版已答对状态，补齐数组长度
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
        if (slides.length < 22) slides.splice(doneIdx, 0, { ...sl });
        showToast('没关系，本关末尾再考你一次！');
      }
      recallRevealed = false;
      cur++;
      renderSlide();
    }
  };

  renderSlide();
}
