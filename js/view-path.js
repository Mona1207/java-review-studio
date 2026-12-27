// ============================================================================
// view-path.js — 统一闯关学习地图（首屏下一步主卡 + 零进度引导 + 4态节点 + 持久化折叠单元）
// ============================================================================
import {
  getSubject, overallStats, getDaily,
  chapterProgress, secSteps, secPracticeProgress, isSecMastered, firstUnmastered,
  getExpandedUnits, saveExpandedUnits,
  escapeHtml, hashOf
} from './core.js';
import { mascotSvg, unitIcon } from './mascot.js';

const stripNum = t => t.replace(/^\d+\.\d+\s*/, '');
const WAVE = [0, -50, 42, -38, 44, -24];

let resizeCleanup = null;

function questsHtml(subj, d) {
  const goal = subj.dailyGoal;
  const firstSec = firstUnmastered();
  const row = (label, cur, target, href) => {
    const done = cur >= target;
    return `<a class="quest-row ${done ? 'done' : ''}" href="${href}">
      <span class="q-ico">${done ? '✓' : '★'}</span>
      <span class="q-mid"><b>${escapeHtml(label)}</b><span class="q-track"><i style="width:${Math.min(100, (cur / target) * 100)}%"></i></span></span>
      <span class="q-cnt">${Math.min(cur, target)}/${target}</span>
    </a>`;
  };
  return `
    ${row(subj.questLearn, d.learn, goal.learn, firstSec ? '#chapters:' + firstSec.id : '#hub')}
    ${row(subj.questQs, d.qs, goal.qs, '#quiz:bank')}
    ${row(subj.questCards, d.cards, goal.cards, '#quiz:flash')}`;
}

function drawTrailLines(container) {
  const trails = container.querySelectorAll('.stone-trail');
  trails.forEach(trail => {
    const svg = trail.querySelector('.trail-svg');
    if (!svg || trail.hidden) return;
    const rect = trail.getBoundingClientRect();
    if (rect.width < 10 || rect.height < 10) return;

    const stones = [...trail.querySelectorAll('.stone')];
    if (stones.length < 2) {
      svg.innerHTML = '';
      return;
    }

    svg.setAttribute('viewBox', `0 0 ${rect.width} ${rect.height}`);
    const paths = [];
    for (let i = 0; i < stones.length - 1; i++) {
      const r1 = stones[i].getBoundingClientRect();
      const r2 = stones[i + 1].getBoundingClientRect();
      const x1 = r1.left + r1.width / 2 - rect.left;
      const y1 = r1.top + r1.height / 2 - rect.top;
      const x2 = r2.left + r2.width / 2 - rect.left;
      const y2 = r2.top + r2.height / 2 - rect.top;
      const midY = (y1 + y2) / 2;
      const dx = x2 - x1;
      let d;
      if (Math.abs(dx) < 18) {
        const bend = (i % 2 === 0 ? 1 : -1) * 32;
        d = `M ${x1.toFixed(1)},${y1.toFixed(1)} Q ${(x1 + bend).toFixed(1)},${midY.toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)}`;
      } else {
        d = `M ${x1.toFixed(1)},${y1.toFixed(1)} C ${x1.toFixed(1)},${midY.toFixed(1)} ${x2.toFixed(1)},${midY.toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)}`;
      }
      const done = stones[i].classList.contains('mastered');
      paths.push(`<path class="trail-seg ${done ? 'done' : ''}" d="${d}" />`);
    }
    svg.innerHTML = paths.join('');
  });
}

function renderHeroCard(subj, s, cur) {
  const isFresh = s.mastered === 0 && s.xp === 0;
  const allDone = s.secT > 0 && s.secM >= s.secT;

  if (allDone) {
    return `
      <section class="next-hero-card">
        <div class="nh-left">
          <div class="nh-mascot">${mascotSvg('celebrate', 58, subj.id)}</div>
          <div class="nh-body">
            <span class="nh-kicker">👑 ${escapeHtml(subj.name)} · 已通关 ${s.secM}/${s.secT} 关</span>
            <h1 class="nh-title">全部闯关精讲已掌握！</h1>
            <p class="nh-sub">趁热打铁去练习场刷一套限时模考，检验考场发挥。</p>
          </div>
        </div>
        <a class="duo-btn duo-accent btn-sm nh-cta" href="#quiz">去练习场 →</a>
      </section>`;
  }

  if (isFresh) {
    return `
      <section class="next-hero-card is-fresh">
        <div class="nh-left">
          <div class="nh-mascot">${mascotSvg('happy', 58, subj.id)}</div>
          <div class="nh-body">
            <span class="nh-kicker">✨ 欢迎开启「${escapeHtml(subj.name)}」</span>
            <h1 class="nh-title">从第 1 关开始：${escapeHtml(stripNum(cur.title))}</h1>
            <p class="nh-sub">从第 1 关开始，约 3 分钟轻松热身 · 读考点 + 随堂练 + 闭卷回想即可点亮关卡。</p>
          </div>
        </div>
        <a class="duo-btn duo-accent btn-sm nh-cta" href="${hashOf('chapters', cur.id)}" data-enter>开始第 1 关 →</a>
      </section>`;
  }

  return `
    <section class="next-hero-card">
      <div class="nh-left">
        <div class="nh-mascot">${mascotSvg('happy', 58, subj.id)}</div>
        <div class="nh-body">
          <span class="nh-kicker">下一关 · 第 ${escapeHtml(subj.stoneNum(cur))} ${subj.sectionNoun} · 已通关 ${s.secM}/${s.secT}</span>
          <h1 class="nh-title">${escapeHtml(stripNum(cur.title))}</h1>
          <p class="nh-sub">${escapeHtml(cur.goal)}</p>
        </div>
      </div>
      <a class="duo-btn duo-accent btn-sm nh-cta" href="${hashOf('chapters', cur.id)}" data-enter>继续闯关 →</a>
    </section>`;
}

export function renderPath(main) {
  if (resizeCleanup) { resizeCleanup(); resizeCleanup = null; }

  const subj = getSubject();
  const chapters = subj.chapters;
  const s = overallStats();
  const d = getDaily();
  const cur = firstUnmastered();
  if (!cur) return;
  const curUnitIdx = Math.max(0, chapters.findIndex(ch => ch.sections.some(x => x.id === cur.id)));

  const expandedUnits = getExpandedUnits(subj.id, curUnitIdx);
  if (expandedUnits.size === 0) expandedUnits.add(curUnitIdx);

  const goal = subj.dailyGoal;
  const doneQuests = [d.learn >= goal.learn, d.qs >= goal.qs, d.cards >= goal.cards].filter(Boolean).length;
  let openId = '';

  const buildUnit = (ch, ui) => {
    const p = chapterProgress(ch);
    const hasCur = ch.sections.some(x => x.id === cur.id);
    const isOpen = expandedUnits.has(ui);
    const allDone = p.done === p.total;
    return `
      <section class="unit unit-${ui % 8} ${isOpen ? 'is-open' : 'is-collapsed'}" id="unit-${ui + 1}" data-unit-idx="${ui}">
        <button type="button" class="unit-banner" data-toggle-unit="${ui}" aria-expanded="${isOpen}">
          <div class="ub-left">
            <span class="ub-kicker">第 ${ui + 1} ${subj.unitNoun} · ${p.done}/${p.total} 通关${allDone ? ' ★' : ''}</span>
            <h2>${escapeHtml(ch.shortTitle)}</h2>
          </div>
          <div class="ub-right">
            <span class="ub-icon">${unitIcon(ui, subj.id)}</span>
            <span class="ub-chev" aria-hidden="true">▾</span>
          </div>
        </button>

        <div class="stone-trail" ${isOpen ? '' : 'hidden'}>
          <svg class="trail-svg" aria-hidden="true"></svg>
          ${hasCur ? `<div class="trail-mascot" aria-hidden="true">${mascotSvg('happy', 64, subj.id)}</div>` : ''}
          ${ch.sections.map((sec, si) => {
            const mastered = isSecMastered(sec.id);
            const isCur = sec.id === cur.id;
            const st = secSteps(sec.id);
            const partial = !mastered && !isCur && (st.read || st.practice || st.recall);
            const dx = WAVE[si % WAVE.length];
            const stateCls = mastered ? 'mastered' : isCur ? 'current' : partial ? 'partial' : 'open';
            const numTxt = subj.stoneNum(sec);
            return `
              <div class="stone-wrap" data-stone-wrap="${sec.id}">
                <div class="stone-node" style="--dx:${dx}px">
                  ${isCur ? '<div class="start-pill" aria-hidden="true">开始!</div>' : ''}
                  <button type="button" class="stone ${stateCls}" data-stone="${sec.id}" aria-expanded="false" aria-label="${escapeHtml(numTxt)} ${escapeHtml(stripNum(sec.title))}${mastered ? '（已掌握）' : isCur ? '（当前推荐）' : ''}">
                    ${mastered
                      ? '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>'
                      : `<span class="stone-num">${escapeHtml(numTxt)}</span>`}
                  </button>
                  <span class="stone-lbl">${escapeHtml(subj.stoneLabel(sec))}</span>
                  ${(!mastered && (st.read || st.practice || st.recall)) ? `<span class="stone-dots" aria-label="读练默进度"><i class="${st.read ? 'on' : ''}"></i><i class="${st.practice ? 'on' : ''}"></i><i class="${st.recall ? 'on' : ''}"></i></span>` : ''}
                </div>
                <div class="stone-pop" data-pop="${sec.id}" hidden></div>
              </div>`;
          }).join('')}
        </div>
      </section>`;
  };

  const allExpanded = expandedUnits.size === chapters.length;
  const jumpPrefix = (i) => subj.id === 'java' ? `第${i + 1}章 ` : subj.id === 'discrete' ? `第${i + 1}篇 ` : `模块${i + 1} `;

  main.innerHTML = `
  <div class="view-fade path-layout">
    <div class="path-main">
      ${renderHeroCard(subj, s, cur)}

      <div class="path-top-strip">
        <details class="quest-drop">
          <summary>
            <span class="qd-left">🎯 今日任务 <b>${doneQuests}/3</b></span>
            <span class="qd-right">展开查看</span>
          </summary>
          <div class="qd-body">${questsHtml(subj, d)}</div>
        </details>
        ${s.mistakes ? `<a class="nudge-pill bad" href="#quiz:review" data-enter>🩹 ${s.mistakes} 道错题等你清零 ›</a>`
          : s.due ? `<a class="nudge-pill" href="#quiz:flash" data-enter>🃏 ${s.due} 张闪卡到期复习 ›</a>` : ''}
      </div>

      <div class="path-controls">
        <span class="pc-stat" id="path-expand-stat">共 ${chapters.length} 个${subj.unitNoun} · 已展开 ${expandedUnits.size}/${chapters.length}</span>
        <div class="pc-actions">
          <button type="button" class="mini-pill-btn" data-expand-all>${allExpanded ? `仅看当前${subj.unitNoun}` : '全部展开'}</button>
        </div>
      </div>

      ${chapters.map(buildUnit).join('')}
    </div>

    <aside class="path-side" aria-label="学习概况与单元快跳">
      <div class="side-card">
        <div class="sc-head">
          ${mascotSvg(doneQuests === 3 ? 'celebrate' : 'happy', 52, subj.id)}
          <div>
            <strong>${escapeHtml(subj.shortName)} · 今日任务</strong>
            <span>${doneQuests} / 3 已完成</span>
          </div>
        </div>
        <div class="sc-quests">${questsHtml(subj, d)}</div>
      </div>

      <div class="side-card">
        <div class="sc-title">${chapters.length} 个${subj.unitNoun}快跳</div>
        <div class="unit-jumps">
          ${chapters.map((ch, i) => {
            const p = chapterProgress(ch);
            return `<button type="button" class="uj-btn ${p.done === p.total ? 'done' : ''}" data-jump-unit="${i}">
              <span>${jumpPrefix(i)}${escapeHtml(ch.shortTitle)}</span>
              <b>${p.done}/${p.total}</b>
            </button>`;
          }).join('')}
        </div>
      </div>
    </aside>
  </div>`;

  const syncControlBar = () => {
    saveExpandedUnits(subj.id, expandedUnits);
    const stat = main.querySelector('#path-expand-stat');
    if (stat) stat.textContent = `共 ${chapters.length} 个${subj.unitNoun} · 已展开 ${expandedUnits.size}/${chapters.length}`;
    const btn = main.querySelector('[data-expand-all]');
    if (btn) btn.textContent = expandedUnits.size === chapters.length ? `仅看当前${subj.unitNoun}` : '全部展开';
  };

  const setUnitOpen = (ui, open) => {
    const secEl = main.querySelector(`.unit[data-unit-idx="${ui}"]`);
    if (!secEl) return;
    const banner = secEl.querySelector('.unit-banner');
    const trail = secEl.querySelector('.stone-trail');
    if (open) expandedUnits.add(ui);
    else expandedUnits.delete(ui);
    secEl.classList.toggle('is-open', open);
    secEl.classList.toggle('is-collapsed', !open);
    banner.setAttribute('aria-expanded', String(open));
    trail.hidden = !open;
    if (!open && openId && secEl.querySelector(`[data-pop="${openId}"]`)) closeAllPops();
  };

  const scheduleDraw = () => requestAnimationFrame(() => drawTrailLines(main));

  const closeAllPops = () => {
    main.querySelectorAll('.stone-pop').forEach(p => { p.hidden = true; });
    main.querySelectorAll('.stone').forEach(b => b.setAttribute('aria-expanded', 'false'));
    openId = '';
    scheduleDraw();
  };

  const openPop = (id) => {
    const sec = subj.allSections.find(x => x.id === id);
    if (!sec) return;
    closeAllPops();
    openId = id;
    const pop = main.querySelector(`[data-pop="${id}"]`);
    const btn = main.querySelector(`[data-stone="${id}"]`);
    const st = secSteps(id);
    const pr = secPracticeProgress(id);
    const mastered = isSecMastered(id);
    btn.setAttribute('aria-expanded', 'true');
    const popTitle = subj.id === 'java'
      ? `${sec.id} ${stripNum(sec.title)}`
      : subj.id === 'physics'
      ? `${sec.expNo ? sec.expNo + ' · ' : ''}${sec.title}`
      : sec.title;
    const refText = sec.subSections || sec.bookRef || '';

    pop.innerHTML = `
      <div class="sp-title">${escapeHtml(popTitle)}</div>
      ${refText ? `<div class="sp-ref">📖 ${escapeHtml(refText)}</div>` : ''}
      <p class="sp-goal">${escapeHtml(sec.goal)}</p>
      <div class="sp-pills">
        <span class="${st.read ? 'on' : ''}">${st.read ? '✓' : '○'} 读</span>
        <span class="${st.practice ? 'on' : ''}">${st.practice ? '✓' : '○'} 练 ${pr.done}/${pr.total}</span>
        <span class="${st.recall ? 'on' : ''}">${st.recall ? '✓' : '○'} 默</span>
      </div>
      <a class="duo-btn duo-accent btn-block" href="${hashOf('chapters', sec.id)}" data-enter>${mastered ? '再复习一遍' : '开始闯关 · +30 XP'}</a>`;
    pop.hidden = false;
    scheduleDraw();
  };

  main.onclick = (e) => {
    const expAll = e.target.closest('[data-expand-all]');
    if (expAll) {
      const collapseToCurrent = expandedUnits.size === chapters.length;
      chapters.forEach((_, i) => setUnitOpen(i, collapseToCurrent ? i === curUnitIdx : true));
      syncControlBar();
      scheduleDraw();
      return;
    }

    const tog = e.target.closest('[data-toggle-unit]');
    if (tog) {
      const ui = Number(tog.dataset.toggleUnit);
      setUnitOpen(ui, !expandedUnits.has(ui));
      syncControlBar();
      scheduleDraw();
      return;
    }

    const jump = e.target.closest('[data-jump-unit]');
    if (jump) {
      const ui = Number(jump.dataset.jumpUnit);
      setUnitOpen(ui, true);
      syncControlBar();
      scheduleDraw();
      document.getElementById(`unit-${ui + 1}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }

    const stone = e.target.closest('[data-stone]');
    if (stone) {
      e.stopPropagation();
      const id = stone.dataset.stone;
      if (openId === id) closeAllPops();
      else openPop(id);
      return;
    }
    if (!e.target.closest('.stone-pop')) closeAllPops();
  };

  scheduleDraw();
  const onResize = () => scheduleDraw();
  window.addEventListener('resize', onResize);
  resizeCleanup = () => window.removeEventListener('resize', onResize);
}
