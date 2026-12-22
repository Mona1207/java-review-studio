// ============================================================================
// view-path.js — Duolingo 风格 S 型闯关学习地图（首页 + 8 单元 23 关）
// ============================================================================
import {
  CHAPTERS, ALL_SECTIONS, overallStats, getDaily, DAILY_GOAL,
  chapterProgress, secSteps, secPracticeProgress, isSecMastered, firstUnmastered,
  escapeHtml, hashOf
} from './core.js';
import { mascotSvg, unitIcon } from './mascot.js';

const strip = t => t.replace(/^\d+\.\d+\s*/, '');
const STONE_LABEL = {
  '1.1': '编译与 GC', '1.2': '标识符与关键字', '1.3': '8 种基本类型', '1.4': '运算符与输入', '1.5': '选择与循环',
  '2.1': '方法与重载', '2.2': '一维数组', '2.3': '二维与转置',
  '3.1': '构造与 this', '3.2': '封装与四权限', '3.3': 'static 与 final',
  '4.1': '继承与 super', '4.2': '重写与多态', '4.3': '抽象类与接口',
  '5.1': 'String 字符串', '5.2': '包装类与解析', '5.3': '集合框架',
  '6.1': '异常分类', '6.2': 'try 与 throws',
  '7.1': '标准包与 File', '7.2': '文件 I/O 流',
  '8.1': '多线程与同步', '8.2': 'Swing 界面'
};
const shortLabel = (sec) => STONE_LABEL[sec.id] || strip(sec.title).slice(0, 8);
const WAVE = [0, -46, -24, 34, 48, 12];

function questsHtml(d) {
  const row = (label, cur, goal, href) => {
    const done = cur >= goal;
    return `<a class="quest-row ${done ? 'done' : ''}" href="${href}">
      <span class="q-ico">${done ? '✓' : '★'}</span>
      <span class="q-mid"><b>${label}</b><span class="q-track"><i style="width:${Math.min(100, (cur / goal) * 100)}%"></i></span></span>
      <span class="q-cnt">${Math.min(cur, goal)}/${goal}</span>
    </a>`;
  };
  return `
    ${row('通关 1 节精讲或代码', d.learn, DAILY_GOAL.learn, '#chapters:' + firstUnmastered().id)}
    ${row('做 10 道练习题', d.qs, DAILY_GOAL.qs, '#quiz:bank')}
    ${row('复习 10 张闪卡', d.cards, DAILY_GOAL.cards, '#quiz:flash')}`;
}

export function renderPath(main) {
  const s = overallStats();
  const d = getDaily();
  const cur = firstUnmastered();
  const doneQuests = [d.learn >= DAILY_GOAL.learn, d.qs >= DAILY_GOAL.qs, d.cards >= DAILY_GOAL.cards].filter(Boolean).length;
  let openId = '';

  const buildUnit = (ch, ui) => {
    const p = chapterProgress(ch);
    const hasCur = ch.sections.some(x => x.id === cur.id);
    return `
      <section class="unit unit-${ui % 8}" id="unit-${ui + 1}">
        <div class="unit-banner">
          <div class="ub-left">
            <span class="ub-kicker">第 ${ui + 1} 单元 · ${p.done}/${p.total} 通关</span>
            <h2>${escapeHtml(ch.shortTitle)}</h2>
          </div>
          <span class="ub-icon">${unitIcon(ui)}</span>
        </div>

        <div class="stone-trail">
          ${hasCur ? `<div class="trail-mascot" aria-hidden="true">${mascotSvg('happy', 66)}</div>` : ''}
          ${ch.sections.map((sec, si) => {
            const mastered = isSecMastered(sec.id);
            const isCur = sec.id === cur.id;
            const st = secSteps(sec.id);
            const partial = !mastered && (st.read || st.practice || st.recall);
            const dx = WAVE[si % WAVE.length];
            const stateCls = mastered ? 'mastered' : isCur ? 'current' : 'open';
            return `
              <div class="stone-wrap" data-stone-wrap="${sec.id}">
                <div class="stone-node" style="--dx:${dx}px">
                  ${isCur ? '<div class="start-pill" aria-hidden="true">开始!</div>' : ''}
                  <button type="button" class="stone ${stateCls}" data-stone="${sec.id}" aria-expanded="false" aria-label="${sec.id} ${escapeHtml(strip(sec.title))}">
                    ${mastered
                      ? '<svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2l2.9 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l7.1-1.01L12 2z"/></svg>'
                      : `<span class="stone-num">${sec.id}</span>`}
                  </button>
                  <span class="stone-lbl">${escapeHtml(shortLabel(sec))}</span>
                  ${partial ? `<span class="stone-dots"><i class="${st.read ? 'on' : ''}"></i><i class="${st.practice ? 'on' : ''}"></i><i class="${st.recall ? 'on' : ''}"></i></span>` : ''}
                </div>
                <div class="stone-pop" data-pop="${sec.id}" hidden></div>
              </div>`;
          }).join('')}
        </div>
      </section>`;
  };

  main.innerHTML = `
  <div class="view-fade path-layout">
    <div class="path-main">
      <div class="path-top-strip">
        <details class="quest-drop">
          <summary>
            <span class="qd-left">🎯 今日任务 <b>${doneQuests}/3</b></span>
            <span class="qd-right">展开查看</span>
          </summary>
          <div class="qd-body">${questsHtml(d)}</div>
        </details>
        ${s.mistakes ? `<a class="nudge-pill bad" href="#quiz:review" data-enter>🩹 ${s.mistakes} 道错题等你清零 ›</a>`
          : s.due ? `<a class="nudge-pill" href="#quiz:flash" data-enter>🃏 ${s.due} 张闪卡到期复习 ›</a>` : ''}
      </div>

      ${CHAPTERS.map(buildUnit).join('')}
    </div>

    <aside class="path-side" aria-label="学习概况与单元快跳">
      <div class="side-card">
        <div class="sc-head">
          ${mascotSvg(doneQuests === 3 ? 'celebrate' : 'happy', 52)}
          <div>
            <strong>今日任务</strong>
            <span>${doneQuests} / 3 已完成</span>
          </div>
        </div>
        <div class="sc-quests">${questsHtml(d)}</div>
      </div>

      <div class="side-card">
        <div class="sc-title">8 个单元快跳</div>
        <div class="unit-jumps">
          ${CHAPTERS.map((ch, i) => {
            const p = chapterProgress(ch);
            return `<button type="button" class="uj-btn ${p.done === p.total ? 'done' : ''}" data-jump-unit="unit-${i + 1}">
              <span>第${i + 1}章 ${escapeHtml(ch.shortTitle)}</span>
              <b>${p.done}/${p.total}</b>
            </button>`;
          }).join('')}
        </div>
      </div>
    </aside>
  </div>`;

  const closeAllPops = () => {
    main.querySelectorAll('.stone-pop').forEach(p => { p.hidden = true; });
    main.querySelectorAll('.stone').forEach(b => b.setAttribute('aria-expanded', 'false'));
    openId = '';
  };

  const openPop = (id) => {
    const sec = ALL_SECTIONS.find(x => x.id === id);
    if (!sec) return;
    closeAllPops();
    openId = id;
    const pop = main.querySelector(`[data-pop="${id}"]`);
    const btn = main.querySelector(`[data-stone="${id}"]`);
    const st = secSteps(id);
    const pr = secPracticeProgress(id);
    const mastered = isSecMastered(id);
    btn.setAttribute('aria-expanded', 'true');
    pop.innerHTML = `
      <div class="sp-title">${sec.id} ${escapeHtml(strip(sec.title))}</div>
      <p class="sp-goal">${escapeHtml(sec.goal)}</p>
      <div class="sp-pills">
        <span class="${st.read ? 'on' : ''}">${st.read ? '✓' : '○'} 读</span>
        <span class="${st.practice ? 'on' : ''}">${st.practice ? '✓' : '○'} 练 ${pr.done}/${pr.total}</span>
        <span class="${st.recall ? 'on' : ''}">${st.recall ? '✓' : '○'} 默</span>
      </div>
      <a class="duo-btn duo-green btn-block" href="${hashOf('chapters', sec.id)}" data-enter>${mastered ? '再复习一遍' : '开始闯关 · +30 XP'}</a>`;
    pop.hidden = false;
  };

  main.addEventListener('click', (e) => {
    const jump = e.target.closest('[data-jump-unit]');
    if (jump) {
      document.getElementById(jump.dataset.jumpUnit)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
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
  });
}
