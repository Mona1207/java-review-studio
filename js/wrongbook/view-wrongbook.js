// ============================================================================
// view-wrongbook.js — 🦅 Java复习 统一多邻国视图（100% 复用 duo.css 骨架与交互）
// - #hub  -> 首屏唯一主卡 + 可折叠 6 单元 S 型路径（记忆展开状态）+ 桌面右栏 / 手机折叠任务
// - #labs -> 必背 TOP 3 金卡 + 吸顶快速跳转目录 + 语法高亮代码卡片 + 响应式表格
// - #quiz -> 统一分段控件 + 筛选底部抽屉 + 桌面10列/手机6列固定答题卡 + 模考二次确认
// ============================================================================

import { MODULES, PAPERS, TOP3_RULES, getModuleById } from './data-modules.js';
import { QUESTIONS } from './data-questions.js';
import { PATH_UNITS, getAllLessons } from './data-path.js';
import { renderMascotSvg } from './mascot.js';
import {
  getWbStore,
  getWbRecord,
  getWbBankStats,
  getWbMistakeIds,
  isWbStarred,
  toggleWbStar,
} from './storage.js';
import { startWbLesson, closeWbLessonIfOpen, resolveWbQuestion } from './lesson-engine.js';
import {
  showToast, copyText, escapeHtml, navigate, highlightJava,
  getExpandedUnits, saveExpandedUnits, showConfirmModal
} from '../core.js';
import { unitIcon } from '../mascot.js';

const ui = {
  practiceTab: 'free', // 'free' | 'mistakes' | 'exam'
  freeBank: 'original',
  freeMod: 'ALL',
  freePaper: 0,
  freeStatus: 'all',
  studyMode: false,
  selectedId: 'q01',
  filterOpen: false,
};

const WAVE_DX = {
  'offset-left': -48,
  'offset-mid-l': -24,
  'offset-center': 0,
  'offset-mid-r': 24,
  'offset-right': 48,
};

let hubResizeCleanup = null;

function shuffle(arr) {
  const c = [...arr];
  for (let i = c.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [c[i], c[j]] = [c[j], c[i]];
  }
  return c;
}

export function cleanupWrongbook() {
  if (hubResizeCleanup) { hubResizeCleanup(); hubResizeCleanup = null; }
  closeWbLessonIfOpen();
}

export function buildWbSearchItems(onStatsUpdate) {
  return QUESTIONS.map((q) => ({
    type: `${q.coord} · ${q.qType}`,
    badge: q.priority === 'high' ? 'tag-red' : q.priority === 'must' ? 'tag-gold' : 'tag-blue',
    title: `#${q.num} ${q.title}`,
    snippet: `错因：${q.mistake} · ${q.explanation.slice(0, 56)}…`,
    haystack: `${q.num} ${q.coord} ${q.title} ${q.mistake} ${q.prompt} ${q.code || ''} ${q.fullCode || ''} ${q.explanation} ${q.answerText}`.toLowerCase(),
    go: () => {
      startWbLesson({
        title: `${q.coord} · ${q.title}`,
        bank: 'original',
        qIds: [q.id],
        mode: 'lesson',
        onClose: () => {
          if (onStatsUpdate) onStatsUpdate();
          window.dispatchEvent(new HashChangeEvent('hashchange'));
        },
      });
    },
  }));
}

const EXAM_PRESETS = [
  { id: 'q10', title: '10 题随机快测', count: 10, mins: 10, bank: 'original', btnCls: 'duo-blue', desc: '从 33 道原题随机抽题，碎片时间极速检漏。' },
  { id: 'high', title: '高危 + 必考 22 题专测', count: 22, mins: 20, bank: 'original', btnCls: 'duo-coral', desc: '专攻抽象/接口/多态、异常、I/O 与 OOP 修饰符核心失分区。' },
  { id: 'all33', title: '全量 33 题闭卷通测', count: 33, mins: 35, bank: 'original', btnCls: 'duo-accent', desc: '完整重刷三套押题卷全部 33 道个人错题，考前摸底必做。' },
  { id: 'var15', title: '15 题变式闭卷挑战', count: 15, mins: 15, bank: 'variant', btnCls: 'duo-ghost', desc: '随机抽取 15 道换类名/换数值的同考点变式题，防背答案。' },
];

async function triggerExamWithConfirm(presetId, onClose) {
  const preset = EXAM_PRESETS.find(p => p.id === presetId);
  if (!preset) return;
  const ok = await showConfirmModal({
    title: `开始「${preset.title}」？`,
    desc: `共 ${preset.count} 题 · 限时 ${preset.mins} 分钟闭卷作答，交卷后自动生成逐题复盘并将错题收入「错题强化」。`,
    confirmText: '立即开始计时',
    cancelText: '稍后再测',
  });
  if (!ok) return;

  if (presetId === 'q10') {
    startWbLesson({ title: preset.title, bank: 'original', qIds: shuffle(QUESTIONS).slice(0, 10).map((q) => q.id), mode: 'exam', examMinutes: 10, onClose });
  } else if (presetId === 'high') {
    const ids = shuffle(QUESTIONS.filter((q) => q.priority === 'high' || q.priority === 'must')).map((q) => q.id);
    startWbLesson({ title: preset.title, bank: 'original', qIds: ids, mode: 'exam', examMinutes: 20, onClose });
  } else if (presetId === 'all33') {
    startWbLesson({ title: preset.title, bank: 'original', qIds: QUESTIONS.map((q) => q.id), mode: 'exam', examMinutes: 35, onClose });
  } else if (presetId === 'var15') {
    startWbLesson({ title: preset.title, bank: 'variant', qIds: shuffle(QUESTIONS).slice(0, 15).map((q) => q.id), mode: 'exam', examMinutes: 15, onClose });
  }
}

function drawWbTrailLines(container) {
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
        const bend = (i % 2 === 0 ? 1 : -1) * 30;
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

function wbQuestsHtml(st, orig, vari) {
  const q1Done = st.todayXp >= st.dailyGoal;
  const q2Done = orig.correct >= 33;
  const q3Done = vari.correct >= 15;
  const row = (label, cur, target, done, href) => `
    <a class="quest-row ${done ? 'done' : ''}" href="${href}">
      <span class="q-ico">${done ? '✓' : '★'}</span>
      <span class="q-mid"><b>${escapeHtml(label)}</b><span class="q-track"><i style="width:${Math.min(100, (cur / target) * 100)}%"></i></span></span>
      <span class="q-cnt">${Math.min(cur, target)}/${target}</span>
    </a>`;
  return `
    ${row('今日冲刺经验', st.todayXp, st.dailyGoal, q1Done, '#hub')}
    ${row('攻克 33 道押题原题', orig.correct, 33, q2Done, '#quiz:free')}
    ${row('巩固 15 道变式题', vari.correct, 15, q3Done, '#quiz:exam')}`;
}

function renderCodePanelHtml(title, code, actionsHtml = '') {
  const lines = String(code || '').split('\n');
  return `
    <div class="code-card">
      <div class="cc-head">
        <span>${escapeHtml(title)}</span>
        ${actionsHtml ? `<div class="cc-head-acts">${actionsHtml}</div>` : ''}
      </div>
      <div class="code-scroll-x">
        <div class="code-lines">
          ${lines.map((ln, i) => `<div class="cl"><span class="cl-no">${String(i + 1).padStart(2, '0')}</span><span class="cl-tx">${highlightJava(ln) || ' '}</span></div>`).join('')}
        </div>
      </div>
    </div>`;
}

// ============================================================================
// Tab 1 (#hub): 统一闯关地图（首屏唯一主卡 + 可折叠 6 单元 + 4态节点 + 无重复统计条）
// ============================================================================
export function renderWbHub(main, { onStatsUpdate }) {
  function draw() {
    if (hubResizeCleanup) { hubResizeCleanup(); hubResizeCleanup = null; }
    const st = getWbStore();
    const orig = getWbBankStats('original');
    const vari = getWbBankStats('variant');
    const mistCnt = getWbMistakeIds().length;
    const allLessons = getAllLessons();
    const nextLesson = allLessons.find((l) => !st.completedLessons.includes(l.id)) || allLessons[0];
    const curUnitIdx = Math.max(0, PATH_UNITS.findIndex((u) => u.lessons.some((l) => l.id === nextLesson.id)));

    const expandedUnits = getExpandedUnits('javaReview', curUnitIdx);
    if (expandedUnits.size === 0) expandedUnits.add(curUnitIdx);

    const doneQuests = [st.todayXp >= st.dailyGoal, orig.correct >= 33, vari.correct >= 15].filter(Boolean).length;
    const isFresh = orig.done === 0 && st.xp === 0;
    const allDone = orig.correct >= 33;
    const allExpanded = expandedUnits.size === PATH_UNITS.length;

    const refresh = () => {
      if (onStatsUpdate) onStatsUpdate();
      draw();
    };

    const heroHtml = allDone ? `
      <section class="next-hero-card">
        <div class="nh-left">
          <div class="nh-mascot">${renderMascotSvg('celebrate', 58)}</div>
          <div class="nh-body">
            <span class="nh-kicker">👑 Java复习 · 原题 33/33 全攻克</span>
            <h1 class="nh-title">三套押题错题已全部拿下！</h1>
            <p class="nh-sub">变式已掌握 ${vari.correct}/33 · 去限时自测闭卷验收一次吧。</p>
          </div>
        </div>
        <button type="button" class="duo-btn duo-accent btn-sm nh-cta" id="wb-hero-go">开始变式挑战 →</button>
      </section>` : isFresh ? `
      <section class="next-hero-card is-fresh">
        <div class="nh-left">
          <div class="nh-mascot">${renderMascotSvg('happy', 58)}</div>
          <div class="nh-body">
            <span class="nh-kicker">✨ 欢迎开启「Java复习」· 山西大学三套押题 33 题</span>
            <h1 class="nh-title">从第 1 关开始：${escapeHtml(nextLesson.title)}</h1>
            <p class="nh-sub">从第 1 关开始，约 3 分钟轻松热身 · 答错自动排到本轮末尾复刷，直到真正学会。</p>
          </div>
        </div>
        <button type="button" class="duo-btn duo-accent btn-sm nh-cta" id="wb-hero-go">开始第 1 关 →</button>
      </section>` : `
      <section class="next-hero-card">
        <div class="nh-left">
          <div class="nh-mascot">${renderMascotSvg('happy', 58)}</div>
          <div class="nh-body">
            <span class="nh-kicker">下一关 · 原题 ${orig.correct}/33 · 变式 ${vari.correct}/33</span>
            <h1 class="nh-title">${escapeHtml(nextLesson.title)}</h1>
            <p class="nh-sub">${escapeHtml(nextLesson.unit.subtitle)}</p>
          </div>
        </div>
        <button type="button" class="duo-btn duo-accent btn-sm nh-cta" id="wb-hero-go">继续闯关 →</button>
      </section>`;

    const buildUnit = (unit, uiIdx) => {
      const unitQs = [...new Set(unit.lessons.filter((l) => !l.isChest).flatMap((l) => l.qIds))];
      const unitDone = unitQs.filter((id) => getWbRecord('original', id).status === 'correct').length;
      const isOpen = expandedUnits.has(uiIdx);
      const hasCur = unit.lessons.some((l) => l.id === nextLesson.id);
      const uAllDone = unitDone === unitQs.length;

      return `
        <section class="unit ${isOpen ? 'is-open' : 'is-collapsed'}" id="wb-unit-${uiIdx + 1}" data-wb-unit="${uiIdx}" style="--u-bg:${unit.color};--u-lip:${unit.shadow};">
          <div class="unit-banner-bar">
            <button type="button" class="unit-banner-toggle" data-toggle-unit="${uiIdx}" aria-expanded="${isOpen}">
              <div class="ub-left">
                <span class="ub-kicker">第 ${unit.unitNum} 单元 · 原题 ${unitDone}/${unitQs.length} 掌握${uAllDone ? ' ★' : ''}</span>
                <h2>${escapeHtml(unit.title.replace(/^Unit \d+ · /, ''))}</h2>
              </div>
              <div class="ub-right">
                <span class="ub-icon">${unitIcon(uiIdx, 'javaReview')}</span>
                <span class="ub-chev" aria-hidden="true">▾</span>
              </div>
            </button>
            <button type="button" class="ub-guide-btn" data-open-guide="${unit.moduleId}" aria-label="查看第 ${unit.unitNum} 单元速背">📖 速背</button>
          </div>

          <div class="stone-trail" ${isOpen ? '' : 'hidden'}>
            <svg class="trail-svg" aria-hidden="true"></svg>
            ${hasCur ? `<div class="trail-mascot" aria-hidden="true">${renderMascotSvg('happy', 64)}</div>` : ''}
            ${unit.lessons.map((lesson, li) => {
              const done = st.completedLessons.includes(lesson.id);
              const isNext = nextLesson.id === lesson.id;
              const solved = lesson.qIds.filter((id) => getWbRecord(lesson.bank, id).status === 'correct').length;
              const partial = !done && !isNext && solved > 0;
              const stateCls = done ? 'mastered' : isNext ? 'current' : partial ? 'partial' : 'open';
              const dx = WAVE_DX[lesson.offset] ?? 0;
              const dots = Math.min(3, lesson.qIds.length);
              const filledDots = Math.round((solved / Math.max(1, lesson.qIds.length)) * dots);
              return `
                <div class="stone-wrap">
                  <div class="stone-node" style="--dx:${dx}px">
                    ${isNext ? '<div class="start-pill" aria-hidden="true">开始!</div>' : ''}
                    <button type="button" class="stone ${stateCls}" data-start-lesson="${lesson.id}" aria-label="${escapeHtml(lesson.title)}（${lesson.isChest ? '变式题' : '原题'} ${solved}/${lesson.qIds.length}）">
                      ${done
                        ? '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>'
                        : `<span class="stone-num">${lesson.isChest ? '🏆' : `${unit.unitNum}.${li + 1}`}</span>`}
                    </button>
                    <span class="stone-lbl">${escapeHtml(lesson.title)}</span>
                    ${(!done && solved > 0) ? `<span class="stone-dots" aria-label="关卡进度 ${solved}/${lesson.qIds.length}">${Array.from({ length: dots }, (_, k) => `<i class="${k < filledDots ? 'on' : ''}"></i>`).join('')}</span>` : ''}
                  </div>
                </div>`;
            }).join('')}
          </div>
        </section>`;
    };

    main.innerHTML = `
      <div class="view-fade path-layout">
        <div class="path-main">
          ${heroHtml}

          <div class="path-top-strip">
            <details class="quest-drop">
              <summary>
                <span class="qd-left">🎯 今日冲刺任务 <b>${doneQuests}/3</b></span>
                <span class="qd-right">展开查看</span>
              </summary>
              <div class="qd-body">${wbQuestsHtml(st, orig, vari)}</div>
            </details>
            ${mistCnt ? `<a class="nudge-pill bad" href="#quiz:mistakes">🩹 ${mistCnt} 道二次错题等你消灭 ›</a>` : ''}
          </div>

          <div class="path-controls">
            <span class="pc-stat" id="wb-expand-stat">共 ${PATH_UNITS.length} 个单元 · 已展开 ${expandedUnits.size}/${PATH_UNITS.length}</span>
            <div class="pc-actions">
              <button type="button" class="mini-pill-btn" data-wb-expand-all>${allExpanded ? '仅看当前单元' : '全部展开'}</button>
            </div>
          </div>

          ${PATH_UNITS.map(buildUnit).join('')}
        </div>

        <aside class="path-side" aria-label="Java复习任务与单元快跳">
          <div class="side-card">
            <div class="sc-head">
              ${renderMascotSvg(doneQuests === 3 ? 'celebrate' : 'happy', 52)}
              <div>
                <strong>Java复习 · 今日任务</strong>
                <span>${doneQuests} / 3 已完成</span>
              </div>
            </div>
            <div class="sc-quests">${wbQuestsHtml(st, orig, vari)}</div>
          </div>

          <div class="side-card">
            <div class="sc-title">6 个单元快跳</div>
            <div class="unit-jumps">
              ${PATH_UNITS.map((u, i) => {
                const uQs = [...new Set(u.lessons.filter((l) => !l.isChest).flatMap((l) => l.qIds))];
                const uDone = uQs.filter((id) => getWbRecord('original', id).status === 'correct').length;
                return `<button type="button" class="uj-btn ${uDone === uQs.length ? 'done' : ''}" data-wb-jump="${i}">
                  <span>第${u.unitNum}单元 ${escapeHtml(u.title.replace(/^Unit \d+ · /, ''))}</span>
                  <b>${uDone}/${uQs.length}</b>
                </button>`;
              }).join('')}
            </div>
          </div>

          <div class="side-card">
            <div class="sc-title">⏱ 快速限时自测</div>
            <div class="wb-side-btns">
              <button type="button" class="duo-btn duo-blue btn-sm btn-block" data-quick-exam="q10">10 题快测 · 10分钟</button>
              <button type="button" class="duo-btn duo-coral btn-sm btn-block" data-quick-exam="high">高危必考 22 题</button>
              <button type="button" class="duo-btn duo-accent btn-sm btn-block" data-quick-exam="all33">全量 33 题通测</button>
            </div>
          </div>
        </aside>
      </div>`;

    const scheduleDraw = () => requestAnimationFrame(() => drawWbTrailLines(main));

    const setUnitOpen = (uiIdx, open) => {
      const secEl = main.querySelector(`[data-wb-unit="${uiIdx}"]`);
      if (!secEl) return;
      const btn = secEl.querySelector('[data-toggle-unit]');
      const trail = secEl.querySelector('.stone-trail');
      if (open) expandedUnits.add(uiIdx);
      else expandedUnits.delete(uiIdx);
      secEl.classList.toggle('is-open', open);
      secEl.classList.toggle('is-collapsed', !open);
      btn.setAttribute('aria-expanded', String(open));
      trail.hidden = !open;
    };

    const syncBar = () => {
      saveExpandedUnits('javaReview', expandedUnits);
      const stat = main.querySelector('#wb-expand-stat');
      if (stat) stat.textContent = `共 ${PATH_UNITS.length} 个单元 · 已展开 ${expandedUnits.size}/${PATH_UNITS.length}`;
      const btn = main.querySelector('[data-wb-expand-all]');
      if (btn) btn.textContent = expandedUnits.size === PATH_UNITS.length ? '仅看当前单元' : '全部展开';
    };

    main.querySelector('#wb-hero-go').onclick = () => {
      if (allDone) {
        triggerExamWithConfirm('var15', refresh);
      } else {
        startWbLesson({ title: nextLesson.title, lessonId: nextLesson.id, bank: nextLesson.bank, qIds: nextLesson.qIds, mode: 'lesson', onClose: refresh });
      }
    };

    main.querySelector('[data-wb-expand-all]').onclick = () => {
      const collapse = expandedUnits.size === PATH_UNITS.length;
      PATH_UNITS.forEach((_, i) => setUnitOpen(i, collapse ? i === curUnitIdx : true));
      syncBar();
      scheduleDraw();
    };

    main.querySelectorAll('[data-toggle-unit]').forEach((b) => {
      b.onclick = () => {
        const uiIdx = Number(b.dataset.toggleUnit);
        setUnitOpen(uiIdx, !expandedUnits.has(uiIdx));
        syncBar();
        scheduleDraw();
      };
    });

    main.querySelectorAll('[data-wb-jump]').forEach((b) => {
      b.onclick = () => {
        const uiIdx = Number(b.dataset.wbJump);
        setUnitOpen(uiIdx, true);
        syncBar();
        scheduleDraw();
        document.getElementById(`wb-unit-${uiIdx + 1}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      };
    });

    main.querySelectorAll('[data-start-lesson]').forEach((b) => {
      b.onclick = () => {
        const l = allLessons.find((x) => x.id === b.dataset.startLesson);
        if (l) startWbLesson({ title: l.title, lessonId: l.id, bank: l.bank, qIds: l.qIds, mode: 'lesson', onClose: refresh });
      };
    });

    main.querySelectorAll('[data-open-guide]').forEach((b) => {
      b.onclick = () => {
        navigate('labs');
        setTimeout(() => {
          document.getElementById(`wb-guide-${b.dataset.openGuide}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 60);
      };
    });

    main.querySelectorAll('[data-quick-exam]').forEach((b) => {
      b.onclick = () => triggerExamWithConfirm(b.dataset.quickExam, refresh);
    });

    scheduleDraw();
    const onResize = () => scheduleDraw();
    window.addEventListener('resize', onResize);
    hubResizeCleanup = () => window.removeEventListener('resize', onResize);
  }

  draw();
}

// ============================================================================
// Tab 2 (#labs): 考前 30 秒速背红宝书（统一 TOP 3 金卡 + 吸顶跳转 + 高亮代码面板）
// ============================================================================
export function renderWbGuidebook(main, { onStatsUpdate }) {
  function draw() {
    const shortQ = QUESTIONS.find((q) => q.id === 'q12');
    const codeQs = QUESTIONS.filter((q) => q.kind === 'code');
    const refresh = () => {
      if (onStatsUpdate) onStatsUpdate();
      draw();
    };

    main.innerHTML = `
      <div class="wb-wrap view-fade">
        <section class="top3-card" aria-label="考前 30 秒必背 TOP 3">
          <div class="top3-head">
            <h3>🏆 必背 TOP 3 · 三套押题反复踩坑铁律</h3>
            <span class="tag tag-gold">考前 30 秒</span>
          </div>
          <ul class="top3-list">
            ${TOP3_RULES.map((r) => `<li><strong>${escapeHtml(r.title)}</strong>（${escapeHtml(r.where)}）：${escapeHtml(r.detail)}</li>`).join('')}
          </ul>
        </section>

        <nav class="camp-jump-bar" aria-label="速背书目录跳转">
          <button type="button" class="camp-jump-pill active" data-gjump="wb-sec-modules">6 单元分布</button>
          <button type="button" class="camp-jump-pill" data-gjump="wb-sec-short">5 分必背简答</button>
          ${codeQs.map((cq, idx) => `<button type="button" class="camp-jump-pill" data-gjump="wb-sec-code-${idx}">代码 ${idx + 1} · ${escapeHtml(cq.coord)}</button>`).join('')}
        </nav>

        <section class="wb-card" id="wb-sec-modules">
          <div class="wb-card-head">
            <strong>六大单元错题分布与掌握度</strong>
            <span class="wb-muted" style="font-size:0.8rem;">共 33 原题 + 33 变式</span>
          </div>
          <div class="wb-table-wrap">
            <table class="wb-table">
              <thead><tr><th>模块</th><th>题数</th><th>核心薄弱点</th><th>原题 / 变式</th><th>操作</th></tr></thead>
              <tbody>
                ${MODULES.map((m) => {
                  const qs = QUESTIONS.filter((q) => q.moduleId === m.id);
                  const oDone = qs.filter((q) => getWbRecord('original', q.id).status === 'correct').length;
                  const vDone = qs.filter((q) => getWbRecord('variant', q.id).status === 'correct').length;
                  return `
                    <tr id="wb-guide-${m.id}">
                      <td data-label="模块" style="font-weight:800;">${m.name}</td>
                      <td data-label="题数" class="wb-mono">${qs.length} 题</td>
                      <td data-label="薄弱点">${m.weakness} <span class="wb-tag ${m.priority === 'high' ? 'is-red' : m.priority === 'must' ? 'is-gold' : ''}">${m.priorityLabel}</span></td>
                      <td data-label="掌握度" class="wb-mono">${oDone}/${qs.length} · ${vDone}/${qs.length}</td>
                      <td data-label="操作"><button type="button" class="duo-btn duo-accent btn-xs" data-gmod="${m.id}">开练</button></td>
                    </tr>`;
                }).join('')}
              </tbody>
            </table>
          </div>
        </section>

        <section class="wb-card" id="wb-sec-short">
          <div class="wb-card-head">
            <strong>必背简答题：${shortQ.coord} · ${escapeHtml(shortQ.title)}（5 分）</strong>
            <button type="button" class="duo-btn duo-blue btn-xs" data-gq="${shortQ.id}">去默背检测</button>
          </div>
          <ol class="wb-rubric-list">
            ${shortQ.rubric.map((r) => `<li>${escapeHtml(r)}</li>`).join('')}
          </ol>
        </section>

        ${codeQs.map((cq, idx) => `
          <section class="wb-card" id="wb-sec-code-${idx}">
            <div class="wb-card-head" style="margin-bottom:10px;">
              <div>
                <span class="wb-tag is-blue">${cq.coord} · ${cq.qType}</span>
                <h3 style="margin:6px 0 0;font-size:1rem;">${escapeHtml(cq.title)}</h3>
              </div>
            </div>
            ${renderCodePanelHtml(
              `${cq.coord} 满分参考模板`,
              cq.fullCode,
              `<button type="button" class="mini-pill-btn" data-gcopy="${cq.id}">复制</button><button type="button" class="mini-pill-btn on" data-gq="${cq.id}">练一练</button>`
            )}
            <p class="wb-muted" style="font-size:0.82rem;margin:10px 0 0;"><strong>踩分点：</strong>${cq.rubric.map((r) => escapeHtml(r)).join('；')}</p>
          </section>`).join('')}
      </div>`;

    main.querySelectorAll('[data-gjump]').forEach((b) => {
      b.onclick = () => {
        main.querySelectorAll('[data-gjump]').forEach((x) => x.classList.toggle('active', x === b));
        document.getElementById(b.dataset.gjump)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      };
    });
    main.querySelectorAll('[data-gmod]').forEach((b) => {
      b.onclick = () => {
        const mod = MODULES.find((m) => m.id === b.dataset.gmod);
        const ids = QUESTIONS.filter((q) => q.moduleId === mod.id).map((q) => q.id);
        startWbLesson({ title: `${mod.name} 专项闯关`, bank: 'original', qIds: ids, mode: 'lesson', onClose: refresh });
      };
    });
    main.querySelectorAll('[data-gq]').forEach((b) => {
      b.onclick = () => {
        const q = QUESTIONS.find((x) => x.id === b.dataset.gq);
        startWbLesson({ title: `${q.coord} · ${q.title}`, bank: 'original', qIds: [q.id], mode: 'lesson', onClose: refresh });
      };
    });
    main.querySelectorAll('[data-gcopy]').forEach((b) => {
      b.onclick = () => {
        const q = QUESTIONS.find((x) => x.id === b.dataset.gcopy);
        if (q?.fullCode) copyText(q.fullCode, `已复制 ${q.coord} 参考代码`);
      };
    });
  }

  draw();
}

// ============================================================================
// Tab 3 (#quiz): 练习场（统一分段控件 + 筛选底部抽屉 + 6/10列固定答题卡 + 模考二次确认）
// ============================================================================
export function renderWbPractice(main, { onStatsUpdate, initialSub = '' }) {
  if (['free', 'mistakes', 'exam'].includes(initialSub)) {
    ui.practiceTab = initialSub;
  }

  function draw() {
    const st = getWbStore();
    const orig = getWbBankStats('original');
    const vari = getWbBankStats('variant');
    const mistCnt = getWbMistakeIds().length;
    const refresh = () => {
      if (onStatsUpdate) onStatsUpdate();
      draw();
    };

    main.innerHTML = `
      <div class="wb-wrap view-fade">
        <nav class="seg-control" role="tablist" aria-label="Java复习练习模式">
          <button type="button" class="seg-btn ${ui.practiceTab === 'free' ? 'active' : ''}" role="tab" aria-selected="${ui.practiceTab === 'free'}" data-pt="free">📝 自由刷题</button>
          <button type="button" class="seg-btn ${ui.practiceTab === 'mistakes' ? 'active' : ''}" role="tab" aria-selected="${ui.practiceTab === 'mistakes'}" data-pt="mistakes">
            🎯 错题强化 ${mistCnt ? `<span class="seg-badge">${mistCnt}</span>` : ''}
          </button>
          <button type="button" class="seg-btn ${ui.practiceTab === 'exam' ? 'active' : ''}" role="tab" aria-selected="${ui.practiceTab === 'exam'}" data-pt="exam">⏱ 模拟自测</button>
        </nav>

        <div class="wb-grid">
          <div class="wb-col-main" id="wb-p-stage"></div>
          <aside class="wb-col-side" aria-label="刷题统计">
            <div class="side-card">
              <div class="wb-card-head">
                <strong>33 题总掌握度</strong>
                <span class="wb-mono" style="color:var(--accent-text)">${orig.correct}/33</span>
              </div>
              <div class="wb-goal-track"><div class="wb-goal-fill is-accent" style="width:${Math.round((orig.correct / orig.total) * 100)}%"></div></div>
              <div class="wb-stat-foot">
                <span>作答正确率 ${orig.accuracy === null ? '--' : orig.accuracy + '%'}</span>
                <span>变式 ${vari.correct}/33</span>
              </div>
            </div>
            <div class="side-card">
              <div class="sc-title">⏱ 快速限时自测</div>
              <div class="wb-side-btns">
                <button type="button" class="duo-btn duo-blue btn-sm btn-block" data-quick-exam="q10">10 题快测 · 10分钟</button>
                <button type="button" class="duo-btn duo-coral btn-sm btn-block" data-quick-exam="high">高危必考 22 题</button>
                <button type="button" class="duo-btn duo-accent btn-sm btn-block" data-quick-exam="all33">全量 33 题通测</button>
              </div>
            </div>
          </aside>
        </div>
      </div>`;

    main.querySelectorAll('[data-pt]').forEach((b) => {
      b.onclick = () => { ui.practiceTab = b.dataset.pt; ui.filterOpen = false; draw(); };
    });
    main.querySelectorAll('[data-quick-exam]').forEach((b) => {
      b.onclick = () => triggerExamWithConfirm(b.dataset.quickExam, refresh);
    });

    const stage = main.querySelector('#wb-p-stage');
    if (ui.practiceTab === 'free') renderFreePanel(stage, refresh);
    else if (ui.practiceTab === 'mistakes') renderMistakesPanel(stage, refresh);
    else renderExamPanel(stage, refresh);
  }

  function renderFreePanel(stage, refresh) {
    const filtered = QUESTIONS.filter((q) => {
      if (ui.freeMod !== 'ALL' && q.moduleId !== ui.freeMod) return false;
      if (ui.freePaper !== 0 && q.paper !== ui.freePaper) return false;
      const rec = getWbRecord(ui.freeBank, q.id);
      if (ui.freeStatus === 'todo' && rec.status !== 'todo') return false;
      if (ui.freeStatus === 'wrong' && rec.status !== 'wrong') return false;
      if (ui.freeStatus === 'correct' && rec.status !== 'correct') return false;
      if (ui.freeStatus === 'starred' && !isWbStarred(q.id)) return false;
      return true;
    });

    if (filtered.length && !filtered.some((q) => q.id === ui.selectedId)) {
      ui.selectedId = filtered[0].id;
    }
    const curIdx = filtered.findIndex((q) => q.id === ui.selectedId);
    const activeQ = curIdx >= 0 ? resolveWbQuestion(filtered[curIdx].id, ui.freeBank) : null;

    const statusLabels = { all: '全状态', todo: '未做', wrong: '做错', correct: '已对', starred: '★收藏' };
    const modLabel = ui.freeMod === 'ALL' ? '全部模块' : (getModuleById(ui.freeMod)?.short || ui.freeMod);
    const paperLabel = PAPERS.find(p => p.id === ui.freePaper)?.label || '全部试卷';
    const hasFilter = ui.freeMod !== 'ALL' || ui.freePaper !== 0 || ui.freeStatus !== 'all';

    stage.innerHTML = `
      <div class="wb-card">
        <div class="wb-card-head" style="margin-bottom:12px;">
          <strong>1–33 题答题卡</strong>
          <div class="wb-btn-row">
            <button type="button" class="mini-pill-btn ${ui.freeBank === 'original' ? 'on' : ''}" id="wb-fb-orig">押题原题</button>
            <button type="button" class="mini-pill-btn ${ui.freeBank === 'variant' ? 'on' : ''}" id="wb-fb-var">变式巩固</button>
            <button type="button" class="mini-pill-btn ${ui.studyMode ? 'on' : ''}" id="wb-fb-study">${ui.studyMode ? '背题：开' : '背题模式'}</button>
          </div>
        </div>

        <div class="active-filter-bar" style="margin-bottom:12px;">
          <div class="af-tags">
            <span class="af-chip ${ui.freeMod !== 'ALL' ? 'is-accent' : ''}">${escapeHtml(modLabel)}</span>
            ${ui.freePaper !== 0 ? `<span class="af-chip is-accent">${escapeHtml(paperLabel)}</span>` : ''}
            ${ui.freeStatus !== 'all' ? `<span class="af-chip is-accent">${escapeHtml(statusLabels[ui.freeStatus])}</span>` : ''}
            ${!hasFilter ? '<span class="af-chip">全部试卷 · 全状态</span>' : ''}
          </div>
          <div class="wb-btn-row">
            ${hasFilter ? '<button type="button" class="mini-pill-btn" id="wb-fb-clear">清空</button>' : ''}
            <button type="button" class="mini-pill-btn ${hasFilter ? 'on' : ''}" id="wb-open-filter">筛选 ▾</button>
          </div>
        </div>

        <div class="qgrid-legend" style="margin-bottom:10px;">
          <span><i class="ql-dot ok"></i>已掌握</span>
          <span><i class="ql-dot bad"></i>做错过</span>
          <span><i class="ql-dot"></i>未作答</span>
          <b class="ql-cnt">命中 ${filtered.length} 题</b>
        </div>

        <div class="wb-sheet-grid">
          ${filtered.map((q) => {
            const rec = getWbRecord(ui.freeBank, q.id);
            const cls = [
              'wb-sheet-cell',
              rec.status === 'correct' ? 'is-ok' : rec.status === 'wrong' ? 'is-bad' : '',
              q.id === ui.selectedId ? 'is-cur' : '',
              isWbStarred(q.id) ? 'is-star' : '',
            ].filter(Boolean).join(' ');
            return `<button type="button" class="${cls}" data-fpick="${q.id}" title="${q.coord} ${escapeHtml(q.title)}" aria-label="第 ${q.num} 题 ${escapeHtml(q.title)}">${q.num}</button>`;
          }).join('')}
        </div>

        <div class="wb-card-head" style="margin-top:14px;margin-bottom:0;">
          <span class="wb-muted" style="font-size:0.82rem;">点击题号预览，或一键顺序连刷</span>
          ${
            filtered.length
              ? `<button type="button" class="duo-btn duo-accent btn-sm" id="wb-fb-runall">▶ 连刷当前 ${filtered.length} 题</button>`
              : `<button type="button" class="duo-btn duo-ghost btn-sm" id="wb-fb-reset">重置筛选</button>`
          }
        </div>
      </div>

      ${activeQ ? renderFreePreview(activeQ, curIdx, filtered) : `<div class="wb-card" style="text-align:center;padding:28px;">当前筛选条件下暂无题目，点击「重置筛选」即可查看全部 33 题。</div>`}

      <!-- 底部筛选抽屉 -->
      <div class="ov-backdrop" id="wb-filter-sheet" ${ui.filterOpen ? '' : 'hidden'} role="dialog" aria-modal="true" aria-label="筛选条件">
        <div class="ov-sheet qsheet-clean">
          <div class="ov-head">
            <div>
              <div class="ov-kicker">Java复习 · 精准筛题</div>
              <h3>筛选题目条件</h3>
            </div>
            <button type="button" class="icon-circle" id="wb-close-filter" aria-label="关闭筛选">✕</button>
          </div>
          <div class="ov-body">
            <div class="ft-block">
              <div class="filter-sec-label">按知识模块</div>
              <div class="ft-type-grid">
                <button type="button" class="ft-card ${ui.freeMod === 'ALL' ? 'active' : ''}" data-fm="ALL"><span>全部模块</span><b>33 题</b></button>
                ${MODULES.map((m) => {
                  const cnt = QUESTIONS.filter(q => q.moduleId === m.id).length;
                  return `<button type="button" class="ft-card ${ui.freeMod === m.id ? 'active' : ''}" data-fm="${m.id}"><span>${escapeHtml(m.short)}</span><b>${cnt} 题</b></button>`;
                }).join('')}
              </div>
            </div>
            <div class="ft-block">
              <div class="filter-sec-label">按押题试卷</div>
              <div class="ft-type-grid">
                ${PAPERS.map((p) => `<button type="button" class="ft-card ${ui.freePaper === p.id ? 'active' : ''}" data-fp="${p.id}"><span>${escapeHtml(p.label)}</span></button>`).join('')}
              </div>
            </div>
            <div class="ft-block">
              <div class="filter-sec-label">按做题状态</div>
              <div class="ft-status-grid">
                ${Object.entries(statusLabels).map(([k, l]) => `<button type="button" class="ft-card ${ui.freeStatus === k ? 'active' : ''}" data-fs="${k}"><span>${escapeHtml(l)}</span></button>`).join('')}
              </div>
            </div>
          </div>
          <div class="qsheet-foot">
            ${hasFilter ? '<button type="button" class="duo-btn duo-ghost btn-sm" id="wb-sheet-reset">重置</button>' : ''}
            <button type="button" class="duo-btn duo-accent btn-sm flex1" id="wb-sheet-done">查看命中 ${filtered.length} 题</button>
          </div>
        </div>
      </div>
    `;

    stage.querySelector('#wb-fb-orig').onclick = () => { ui.freeBank = 'original'; draw(); };
    stage.querySelector('#wb-fb-var').onclick = () => { ui.freeBank = 'variant'; draw(); };
    stage.querySelector('#wb-fb-study').onclick = () => { ui.studyMode = !ui.studyMode; draw(); };
    stage.querySelector('#wb-open-filter').onclick = () => { ui.filterOpen = true; draw(); };
    stage.querySelector('#wb-close-filter').onclick = () => { ui.filterOpen = false; draw(); };
    stage.querySelector('#wb-sheet-done').onclick = () => { ui.filterOpen = false; draw(); };
    stage.querySelector('#wb-filter-sheet').onclick = (e) => { if (e.target.id === 'wb-filter-sheet') { ui.filterOpen = false; draw(); } };

    const clearFilter = () => { ui.freeMod = 'ALL'; ui.freePaper = 0; ui.freeStatus = 'all'; draw(); };
    stage.querySelector('#wb-fb-clear')?.addEventListener('click', clearFilter);
    stage.querySelector('#wb-fb-reset')?.addEventListener('click', clearFilter);
    stage.querySelector('#wb-sheet-reset')?.addEventListener('click', clearFilter);

    stage.querySelectorAll('[data-fm]').forEach((b) => { b.onclick = () => { ui.freeMod = b.dataset.fm; draw(); }; });
    stage.querySelectorAll('[data-fp]').forEach((b) => { b.onclick = () => { ui.freePaper = Number(b.dataset.fp); draw(); }; });
    stage.querySelectorAll('[data-fs]').forEach((b) => { b.onclick = () => { ui.freeStatus = b.dataset.fs; draw(); }; });
    stage.querySelectorAll('[data-fpick]').forEach((b) => { b.onclick = () => { ui.selectedId = b.dataset.fpick; draw(); }; });

    const runAll = stage.querySelector('#wb-fb-runall');
    if (runAll) runAll.onclick = () => startWbLesson({ title: `自由连刷（${filtered.length} 题）`, bank: ui.freeBank, qIds: filtered.map((q) => q.id), mode: 'lesson', onClose: refresh });

    if (!activeQ) return;
    stage.querySelector('#wb-fp-star').onclick = () => {
      const now = toggleWbStar(activeQ.id);
      showToast(now ? '★ 已收藏' : '已取消收藏');
      refresh();
    };
    stage.querySelector('#wb-fp-prev').onclick = () => { if (curIdx > 0) { ui.selectedId = filtered[curIdx - 1].id; draw(); } };
    stage.querySelector('#wb-fp-next').onclick = () => { if (curIdx < filtered.length - 1) { ui.selectedId = filtered[curIdx + 1].id; draw(); } };
    stage.querySelector('#wb-fp-one').onclick = () => startWbLesson({ title: `${activeQ.coord} · ${activeQ.title}`, bank: ui.freeBank, qIds: [activeQ.id], mode: 'lesson', onClose: refresh });
    stage.querySelector('#wb-fp-from').onclick = () => startWbLesson({ title: `从 ${activeQ.coord} 顺序连刷`, bank: ui.freeBank, qIds: filtered.slice(curIdx).map((q) => q.id), mode: 'lesson', onClose: refresh });
  }

  function renderFreePreview(q, idx, filtered) {
    const mod = getModuleById(q.moduleId);
    const rec = getWbRecord(ui.freeBank, q.id);
    const starred = isWbStarred(q.id);
    const codeText = q.code || (q.codeLines ? q.codeLines.join('\n') : q.templateLines ? q.templateLines.map((l) => l.replace(/\{\{b\d+\}\}/g, '________')).join('\n') : '');

    return `
      <div class="wb-card">
        <div class="wb-tags-row">
          <span class="wb-tag is-blue">#${q.num} ${q.coord} · ${q.qType}</span>
          <span class="wb-tag">${mod.short}</span>
          ${q.priority === 'high' ? `<span class="wb-tag is-red">高危复错</span>` : q.priority === 'must' ? `<span class="wb-tag is-gold">必考</span>` : ''}
          ${rec.status === 'correct' ? `<span class="wb-tag is-green">✓ 已掌握</span>` : rec.status === 'wrong' ? `<span class="wb-tag is-red">待攻克</span>` : ''}
          <button type="button" class="duo-btn duo-ghost btn-xs" id="wb-fp-star" style="margin-left:auto;">${starred ? '★ 已收藏' : '☆ 收藏'}</button>
        </div>

        ${!q.isVariant ? `<div class="wb-mistake-note">原卷错因：${escapeHtml(q.mistake)}</div>` : ''}
        <h3 style="margin:0 0 8px;font-size:1.05rem;">${escapeHtml(q.title)}</h3>
        <p style="margin:0 0 12px;font-size:0.92rem;">${escapeHtml(q.prompt)}</p>
        ${codeText ? renderCodePanelHtml(`${q.coord} 题干代码`, codeText) : ''}

        ${q.options ? `<div class="wb-opt-preview" style="margin-top:12px;">${q.options.map((o) => `<div><strong>${o.key}.</strong> ${escapeHtml(o.text)}</div>`).join('')}</div>` : ''}

        ${
          ui.studyMode
            ? `
          <div class="wb-study-box" style="margin-top:12px;">
            <div class="wb-study-head">背题直看 · 参考答案与考场精析</div>
            <p><strong>参考答案：</strong>${escapeHtml(q.answerText)}</p>
            ${q.kind === 'short' && q.rubric ? `<ol>${q.rubric.map((r) => `<li>${escapeHtml(r)}</li>`).join('')}</ol>` : ''}
            <p><strong>精析：</strong>${escapeHtml(q.explanation)}</p>
            ${q.fullCode ? renderCodePanelHtml('完整参考代码', q.fullCode) : ''}
          </div>`
            : ''
        }

        <div class="wb-card-foot">
          <div class="wb-btn-row">
            <button type="button" class="duo-btn duo-ghost btn-xs" id="wb-fp-prev" ${idx <= 0 ? 'disabled' : ''}>← 上一题</button>
            <button type="button" class="duo-btn duo-ghost btn-xs" id="wb-fp-next" ${idx >= filtered.length - 1 ? 'disabled' : ''}>下一题 →</button>
          </div>
          <div class="wb-btn-row">
            <button type="button" class="duo-btn duo-blue btn-xs" id="wb-fp-one">▶ 单刷本题</button>
            <button type="button" class="duo-btn duo-accent btn-xs" id="wb-fp-from">从本题连刷 →</button>
          </div>
        </div>
      </div>`;
  }

  function renderMistakesPanel(stage, refresh) {
    const mistakeIds = getWbMistakeIds();
    const rows = QUESTIONS.map((q) => {
      const o = getWbRecord('original', q.id);
      const v = getWbRecord('variant', q.id);
      const starred = isWbStarred(q.id);
      const wrong = o.status === 'wrong' || v.status === 'wrong';
      return { q, starred, wrong, wrongTotal: o.wrongCount + v.wrongCount };
    }).filter((r) => r.wrong || r.starred);

    stage.innerHTML = `
      <div class="wb-hero ${mistakeIds.length ? 'is-alert' : 'is-clear'}">
        <div style="display:flex;align-items:center;gap:12px;">
          <div>${renderMascotSvg(mistakeIds.length ? 'encourage' : 'happy', 54)}</div>
          <div>
            <div class="wb-hero-title">${mistakeIds.length ? `当前有 ${mistakeIds.length} 道错题等待消灭！` : '太棒了！二次错题已清零！'}</div>
            <div class="wb-hero-sub">${mistakeIds.length ? '开启强化战后，做错的题会循环出现直到彻底答对。' : '可以直接刷高危复错专项（13 题）或去挑战模拟自测。'}</div>
          </div>
        </div>
        ${
          mistakeIds.length
            ? `<button type="button" class="duo-btn duo-coral btn-sm" id="wb-drill-all">🎯 立即消灭 ${mistakeIds.length} 题</button>`
            : `<button type="button" class="duo-btn duo-accent btn-sm" id="wb-drill-high">🔥 刷高危复错 13 题</button>`
        }
      </div>

      ${
        rows.length === 0
          ? `<div class="wb-card" style="text-align:center;padding:30px;">暂无二次做错或收藏的题目。在刷题时点击「☆ 收藏」即可加入此处。</div>`
          : `
        <div class="wb-card">
          <div class="wb-card-head"><strong>错题与收藏清单（${rows.length} 题）</strong></div>
          <div class="wb-table-wrap">
            <table class="wb-table">
              <thead><tr><th>原题位置</th><th>考点与原错因</th><th>状态</th><th>操作</th></tr></thead>
              <tbody>
                ${rows.map(({ q, starred, wrong, wrongTotal }) => {
                  const mod = getModuleById(q.moduleId);
                  return `
                    <tr>
                      <td data-label="原题位置" class="wb-mono">#${q.num} ${q.coord}</td>
                      <td data-label="考点">
                        <div style="font-weight:800;">${escapeHtml(q.title)}</div>
                        <div class="wb-muted" style="font-size:0.78rem;">${mod.short} · ${escapeHtml(q.mistake)}</div>
                      </td>
                      <td data-label="状态">
                        ${wrong ? `<span class="wb-tag is-red">错 ${wrongTotal} 次</span>` : ''}
                        ${starred ? `<span class="wb-tag is-gold">★ 收藏</span>` : ''}
                      </td>
                      <td data-label="操作">
                        <div class="wb-btn-row">
                          <button type="button" class="duo-btn duo-accent btn-xs" data-mo="${q.id}">练原题</button>
                          <button type="button" class="duo-btn duo-blue btn-xs" data-mv="${q.id}">练变式</button>
                          <button type="button" class="duo-btn duo-ghost btn-xs" data-ms="${q.id}">${starred ? '取消收藏' : '收藏'}</button>
                        </div>
                      </td>
                    </tr>`;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>`
      }
    `;

    const dAll = stage.querySelector('#wb-drill-all');
    if (dAll) dAll.onclick = () => startWbLesson({ title: `错题消灭强化战（${mistakeIds.length} 题）`, bank: 'original', qIds: mistakeIds, mode: 'mistake', onClose: refresh });
    const dHigh = stage.querySelector('#wb-drill-high');
    if (dHigh) {
      const highIds = QUESTIONS.filter((q) => q.priority === 'high').map((q) => q.id);
      dHigh.onclick = () => startWbLesson({ title: '高危复错专项（13 题）', bank: 'original', qIds: highIds, mode: 'mistake', onClose: refresh });
    }
    stage.querySelectorAll('[data-mo]').forEach((b) => {
      b.onclick = () => {
        const q = QUESTIONS.find((x) => x.id === b.dataset.mo);
        startWbLesson({ title: `${q.coord} 原题强化`, bank: 'original', qIds: [q.id], mode: 'mistake', onClose: refresh });
      };
    });
    stage.querySelectorAll('[data-mv]').forEach((b) => {
      b.onclick = () => {
        const q = QUESTIONS.find((x) => x.id === b.dataset.mv);
        startWbLesson({ title: `${q.coord} 变式强化`, bank: 'variant', qIds: [q.id], mode: 'mistake', onClose: refresh });
      };
    });
    stage.querySelectorAll('[data-ms]').forEach((b) => {
      b.onclick = () => {
        const now = toggleWbStar(b.dataset.ms);
        showToast(now ? '★ 已收藏' : '已取消收藏');
        refresh();
      };
    });
  }

  function renderExamPanel(stage, refresh) {
    const hist = getWbStore().examHistory;
    const lastByTitle = (t) => hist.find(h => h.label === t);

    stage.innerHTML = `
      <div class="wb-exam-grid">
        ${EXAM_PRESETS.map((p) => {
          const last = lastByTitle(p.title);
          return `
            <div class="wb-card">
              <h3 style="margin:0 0 8px;">${escapeHtml(p.title)}</h3>
              <div class="wb-exam-meta">
                <span class="tag tag-soft">${p.count} 题</span>
                <span class="tag tag-blue">${p.mins} 分钟</span>
                <span class="tag ${last ? 'tag-green' : 'tag-soft'}">${last ? `上次 ${last.score}/${last.total}` : '尚未测试'}</span>
              </div>
              <p class="wb-muted" style="font-size:0.84rem;margin:0 0 14px;">${escapeHtml(p.desc)}</p>
              <button type="button" class="duo-btn ${p.btnCls} btn-sm btn-block" data-ex="${p.id}">开始自测 →</button>
            </div>`;
        }).join('')}
      </div>

      ${
        hist.length
          ? `
        <div class="wb-card">
          <div class="wb-card-head"><strong>历史自测成绩单</strong></div>
          <div class="wb-table-wrap">
            <table class="wb-table">
              <thead><tr><th>自测项目</th><th>得分</th><th>正确率</th><th>时间</th></tr></thead>
              <tbody>
                ${hist.slice(0, 8).map((h) => `
                  <tr>
                    <td data-label="项目">${escapeHtml(h.label)}</td>
                    <td data-label="得分" class="wb-mono">${h.score}/${h.total}</td>
                    <td data-label="正确率"><span class="wb-tag ${h.score / h.total >= 0.8 ? 'is-green' : 'is-red'}">${Math.round((h.score / h.total) * 100)}%</span></td>
                    <td data-label="时间" class="wb-muted">${escapeHtml(h.date)}</td>
                  </tr>`).join('')}
              </tbody>
            </table>
          </div>
        </div>`
          : ''
      }
    `;
    stage.querySelectorAll('[data-ex]').forEach((b) => {
      b.onclick = () => triggerExamWithConfirm(b.dataset.ex, refresh);
    });
  }

  draw();
}
