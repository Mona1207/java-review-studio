// Integrated Wrongbook Hub View (#wrongbook) inside java-review-studio
// Provides 1-click bidirectional switch to Java / Physics / Discrete review + 5 clean sub-tabs:
// 1. 6单元闯关  2. 自由刷题  3. 错题强化  4. 模拟自测  5. 速背红宝书

import { MODULES, PAPERS, TOP3_RULES, getModuleById } from './data-modules.js';
import { QUESTIONS } from './data-questions.js';
import { PATH_UNITS, getAllLessons } from './data-path.js';
import { renderMascotSvg } from './mascot.js';
import {
  getWbStore,
  getWbRecord,
  getWbBankStats,
  getWbMistakeIds,
  getWbMistakeOrStarCount,
  isWbStarred,
  toggleWbStar,
  refillWbHearts,
  toggleWbUnlimitedHearts,
  resetWbAll,
} from './storage.js';
import { startWbLesson, closeWbLessonIfOpen, resolveWbQuestion } from './lesson-engine.js';
import { showToast, copyText, escapeHtml } from '../core.js';

const ui = {
  subTab: 'path', // 'path' | 'free' | 'mistakes' | 'exam' | 'guide'
  freeBank: 'original',
  freeMod: 'ALL',
  freePaper: 0,
  freeStatus: 'all',
  studyMode: false,
  selectedId: 'q01',
};

function shuffle(arr) {
  const c = [...arr];
  for (let i = c.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [c[i], c[j]] = [c[j], c[i]];
  }
  return c;
}

export function getWrongbookBadgeCount() {
  return getWbMistakeOrStarCount();
}

export function cleanupWrongbook() {
  closeWbLessonIfOpen();
}

export function renderWrongbook(main, { switchSubjectAndRoute, onStatsUpdate }) {
  function launch(opts) {
    startWbLesson({
      ...opts,
      onClose: () => {
        if (onStatsUpdate) onStatsUpdate();
        draw();
      },
    });
  }

  function draw() {
    const st = getWbStore();
    const orig = getWbBankStats('original');
    const vari = getWbBankStats('variant');
    const mistCnt = getWbMistakeIds().length;
    const goalPct = Math.min(100, Math.round((st.todayXp / st.dailyGoal) * 100));
    const origPct = Math.round((orig.correct / orig.total) * 100);

    main.innerHTML = `
      <div class="wb-wrap view-fade">
        <!-- Compact Top Header + 1-Click Switch to Java / Other Subjects -->
        <section class="wb-switcher-bar" aria-label="快速切换 Java 复习与其他科目">
          <div class="wb-sw-left">
            <div class="wb-sw-owl">${renderMascotSvg(orig.correct === 33 ? 'celebrate' : 'happy', 46)}</div>
            <div>
              <div class="wb-sw-title">码小鹰 · Java 押题错题 33 题</div>
              <div class="wb-sw-sub">山西大学三套押题卷 · 原题 ${orig.correct}/33 · 变式 ${vari.correct}/33</div>
            </div>
          </div>
          <div class="wb-sw-actions" role="group" aria-label="快捷切换复习视图">
            <button type="button" class="wb-sw-pill is-java" data-go-subj="java" data-go-route="hub">☕ 切回 Java 全书闯关</button>
            <button type="button" class="wb-sw-pill" data-go-subj="java" data-go-route="labs">💻 代码营</button>
            <button type="button" class="wb-sw-pill" data-go-subj="java" data-go-route="quiz">🎯 136题库</button>
            <button type="button" class="wb-sw-pill" data-go-subj="physics" data-go-route="hub">🔺 大物</button>
            <button type="button" class="wb-sw-pill" data-go-subj="discrete" data-go-route="hub">🦉 离散</button>
          </div>
        </section>

        <!-- Compact Mobile/Tablet Telemetry Strip (hidden on desktop where right sidebar is visible) -->
        <div class="wb-mobile-strip">
          <span class="wb-m-pill is-orange">🔥 <b>${st.streakDays}</b>天</span>
          <span class="wb-m-pill is-blue">⚡ <b>${st.xp}</b> XP</span>
          <span class="wb-m-pill is-red">❤️ <b>${st.unlimitedHearts ? '∞' : st.hearts}</b></span>
          <span class="wb-m-pill is-green">👑 <b>${orig.correct}/33</b></span>
          <button type="button" class="wb-m-heart-btn" id="wb-mob-heart">${st.unlimitedHearts ? '∞红心' : '补满心'}</button>
        </div>

        <!-- 5 Sub-Tabs Navigation -->
        <nav class="wb-subnav" aria-label="押题错题功能栏">
          <button type="button" class="wb-subtab ${ui.subTab === 'path' ? 'is-active' : ''}" data-sub="path">🧭 6单元闯关</button>
          <button type="button" class="wb-subtab ${ui.subTab === 'free' ? 'is-active' : ''}" data-sub="free">📝 自由刷题</button>
          <button type="button" class="wb-subtab ${ui.subTab === 'mistakes' ? 'is-active' : ''}" data-sub="mistakes">
            🎯 错题强化 ${mistCnt ? `<span class="wb-sub-badge">${mistCnt}</span>` : ''}
          </button>
          <button type="button" class="wb-subtab ${ui.subTab === 'exam' ? 'is-active' : ''}" data-sub="exam">⏱ 模拟自测</button>
          <button type="button" class="wb-subtab ${ui.subTab === 'guide' ? 'is-active' : ''}" data-sub="guide">📖 速背红宝书</button>
        </nav>

        <!-- Adaptive 2-Col Workspace (Desktop: main + right status rail; Mobile: 1-Col) -->
        <div class="wb-grid">
          <div class="wb-col-main" id="wb-substage"></div>

          <aside class="wb-col-side" aria-label="错题闯关状态栏">
            <div class="wb-side-pills">
              <span class="wb-m-pill is-orange">🔥 <b>${st.streakDays}</b> 天</span>
              <span class="wb-m-pill is-blue">⚡ <b>${st.xp}</b> XP</span>
              <span class="wb-m-pill is-red">❤️ <b>${st.unlimitedHearts ? '∞' : st.hearts}</b></span>
            </div>

            <div class="wb-card">
              <div class="wb-card-head">
                <strong>今日冲刺目标</strong>
                <span class="wb-mono" style="color:var(--gold-text)">${st.todayXp}/${st.dailyGoal} XP</span>
              </div>
              <div class="wb-goal-track"><div class="wb-goal-fill" style="width:${goalPct}%"></div></div>
              <p class="wb-muted" style="font-size:0.78rem;margin:8px 0 0;">
                ${goalPct >= 100 ? '🎉 今日目标达成！' : `再拿 ${st.dailyGoal - st.todayXp} XP 完成今日打卡`}
              </p>
            </div>

            <div class="wb-card">
              <div class="wb-card-head">
                <strong>33 题总掌握度</strong>
                <span class="wb-mono" style="color:var(--green-text)">${orig.correct}/33</span>
              </div>
              <div class="wb-goal-track"><div class="wb-goal-fill is-green" style="width:${origPct}%"></div></div>
              <div class="wb-stat-foot">
                <span>作答正确率 ${orig.accuracy === null ? '--' : orig.accuracy + '%'}</span>
                <span>变式 ${vari.correct}/33</span>
              </div>
            </div>

            <div class="wb-card">
              <div class="wb-card-head"><strong>⏱ 快速限时自测</strong></div>
              <div class="wb-side-btns">
                <button type="button" class="duo-btn duo-blue btn-sm btn-block" data-quick-exam="q10">10 题随机快测（10分钟）</button>
                <button type="button" class="duo-btn duo-coral btn-sm btn-block" data-quick-exam="high">高危 + 必考 22 题专测</button>
                <button type="button" class="duo-btn duo-green btn-sm btn-block" data-quick-exam="all33">全量 33 题闭卷通测</button>
              </div>
            </div>

            <div class="wb-card">
              <div class="wb-card-head">
                <strong>❤️ 红心设置</strong>
                <span style="font-size:0.78rem;font-weight:800;color:var(--coral-text);">${st.unlimitedHearts ? '无限模式' : `${st.hearts}/5 颗`}</span>
              </div>
              <div class="wb-btn-row">
                <button type="button" class="duo-btn duo-ghost btn-xs flex1" id="wb-side-refill">免费补满</button>
                <button type="button" class="duo-btn ${st.unlimitedHearts ? 'duo-green' : 'duo-ghost'} btn-xs flex1" id="wb-side-unlim">${st.unlimitedHearts ? '∞ 已开' : '开启无限'}</button>
              </div>
            </div>
          </aside>
        </div>
      </div>
    `;

    // Bind switcher bar & chrome events
    main.querySelectorAll('[data-go-subj]').forEach((btn) => {
      btn.onclick = () => switchSubjectAndRoute(btn.dataset.goSubj, btn.dataset.goRoute);
    });

    main.querySelectorAll('[data-sub]').forEach((btn) => {
      btn.onclick = () => {
        ui.subTab = btn.dataset.sub;
        draw();
      };
    });

    const mobHeart = main.querySelector('#wb-mob-heart');
    if (mobHeart) {
      mobHeart.onclick = () => {
        if (st.unlimitedHearts) {
          toggleWbUnlimitedHearts();
          showToast('已切回 5 颗红心模式');
        } else {
          refillWbHearts();
          showToast('❤️ 红心已补满至 5 颗！');
        }
        draw();
      };
    }

    main.querySelector('#wb-side-refill').onclick = () => {
      refillWbHearts();
      showToast('❤️ 红心已免费补满至 5 颗！');
      draw();
    };
    main.querySelector('#wb-side-unlim').onclick = () => {
      const on = toggleWbUnlimitedHearts();
      showToast(on ? '∞ 已开启无限红心，安心冲刺！' : '已切回 5 颗红心挑战模式');
      draw();
    };

    main.querySelectorAll('[data-quick-exam]').forEach((btn) => {
      btn.onclick = () => triggerExamPreset(btn.dataset.quickExam);
    });

    // Render active sub-tab
    const stage = main.querySelector('#wb-substage');
    if (ui.subTab === 'path') renderPathSub(stage);
    else if (ui.subTab === 'free') renderFreeSub(stage);
    else if (ui.subTab === 'mistakes') renderMistakesSub(stage);
    else if (ui.subTab === 'exam') renderExamSub(stage);
    else if (ui.subTab === 'guide') renderGuideSub(stage);
  }

  function triggerExamPreset(preset) {
    if (preset === 'q10') {
      launch({ title: '10 题随机快测', bank: 'original', qIds: shuffle(QUESTIONS).slice(0, 10).map((q) => q.id), mode: 'exam', examMinutes: 10 });
    } else if (preset === 'high') {
      const ids = shuffle(QUESTIONS.filter((q) => q.priority === 'high' || q.priority === 'must')).map((q) => q.id);
      launch({ title: '高危 + 必考 22 题专测', bank: 'original', qIds: ids, mode: 'exam', examMinutes: 20 });
    } else if (preset === 'all33') {
      launch({ title: '全量 33 题闭卷通测', bank: 'original', qIds: QUESTIONS.map((q) => q.id), mode: 'exam', examMinutes: 35 });
    } else if (preset === 'var15') {
      launch({ title: '15 题变式闭卷挑战', bank: 'variant', qIds: shuffle(QUESTIONS).slice(0, 15).map((q) => q.id), mode: 'exam', examMinutes: 15 });
    }
  }

  // -------------------- Sub 1: 6-Unit S-Curve Path --------------------
  function renderPathSub(stage) {
    const st = getWbStore();
    const allLessons = getAllLessons();
    const nextLesson = allLessons.find((l) => !st.completedLessons.includes(l.id)) || allLessons[0];

    stage.innerHTML = `
      <div class="wb-hero">
        <div>
          <div class="wb-hero-title">下一关：${escapeHtml(nextLesson.title)}</div>
          <div class="wb-hero-sub">每小关仅 2~3 题，答错自动排到末尾回头复刷，打通 6 大单元彻底清零三套卷失分点。</div>
        </div>
        <button type="button" class="duo-btn duo-green btn-sm" id="wb-hero-go">开始闯关 →</button>
      </div>

      ${PATH_UNITS.map((unit) => {
        const unitQs = [...new Set(unit.lessons.filter((l) => !l.isChest).flatMap((l) => l.qIds))];
        const unitDone = unitQs.filter((id) => getWbRecord('original', id).status === 'correct').length;

        return `
          <section class="wb-unit">
            <div class="wb-unit-banner" style="--u-bg:${unit.color};--u-lip:${unit.shadow};">
              <div>
                <div class="wb-unit-kicker">UNIT ${unit.unitNum} · 原题已掌握 ${unitDone}/${unitQs.length}</div>
                <h3 class="wb-unit-title">${escapeHtml(unit.title)}</h3>
                <p class="wb-unit-desc">${escapeHtml(unit.subtitle)}</p>
              </div>
              <button type="button" class="wb-unit-guide" data-open-guide="${unit.moduleId}">📖 速背</button>
            </div>
            <div class="wb-steps">
              ${unit.lessons.map((lesson) => {
                const done = st.completedLessons.includes(lesson.id);
                const isNext = nextLesson.id === lesson.id;
                const solved = lesson.qIds.filter((id) => getWbRecord(lesson.bank, id).status === 'correct').length;
                const col = done ? '#FFC800' : lesson.isChest ? '#FF9600' : unit.color;
                const lip = done ? '#DEA300' : lesson.isChest ? '#D97E00' : unit.shadow;
                return `
                  <div class="wb-step-row ${lesson.offset}">
                    ${isNext ? `<div class="wb-start-tip">开始闯关</div>` : ''}
                    <button type="button" class="wb-node ${isNext ? 'is-ring' : ''} ${done ? 'is-done' : ''}"
                            style="--n-bg:${col};--n-lip:${lip};"
                            data-start-lesson="${lesson.id}"
                            aria-label="${escapeHtml(lesson.title)}">
                      <span>${done ? '✓' : lesson.icon}</span>
                    </button>
                    <div class="wb-step-cap">
                      <div class="wb-step-name">${escapeHtml(lesson.title)}</div>
                      <div class="wb-step-meta">${lesson.isChest ? '变式题' : '原题'} · ${solved}/${lesson.qIds.length}</div>
                    </div>
                  </div>`;
              }).join('')}
            </div>
          </section>`;
      }).join('')}
    `;

    stage.querySelector('#wb-hero-go').onclick = () => {
      launch({ title: nextLesson.title, lessonId: nextLesson.id, bank: nextLesson.bank, qIds: nextLesson.qIds, mode: 'lesson' });
    };
    stage.querySelectorAll('[data-start-lesson]').forEach((b) => {
      b.onclick = () => {
        const l = allLessons.find((x) => x.id === b.dataset.startLesson);
        if (l) launch({ title: l.title, lessonId: l.id, bank: l.bank, qIds: l.qIds, mode: 'lesson' });
      };
    });
    stage.querySelectorAll('[data-open-guide]').forEach((b) => {
      b.onclick = () => {
        ui.subTab = 'guide';
        draw();
        setTimeout(() => {
          document.getElementById(`wb-guide-${b.dataset.openGuide}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 50);
      };
    });
  }

  // -------------------- Sub 2: 自由刷题 + 答题卡 + 背题模式 --------------------
  function renderFreeSub(stage) {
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

    stage.innerHTML = `
      <div class="wb-card">
        <div class="wb-card-head" style="margin-bottom:12px;">
          <strong>自由筛选与 1–33 答题卡</strong>
          <div class="wb-btn-row">
            <button type="button" class="duo-btn ${ui.freeBank === 'original' ? 'duo-blue' : 'duo-ghost'} btn-xs" id="wb-fb-orig">押题原题(33)</button>
            <button type="button" class="duo-btn ${ui.freeBank === 'variant' ? 'duo-blue' : 'duo-ghost'} btn-xs" id="wb-fb-var">变式巩固(33)</button>
            <button type="button" class="duo-btn ${ui.studyMode ? 'duo-green' : 'duo-ghost'} btn-xs" id="wb-fb-study">${ui.studyMode ? '背题模式：开' : '背题模式'}</button>
          </div>
        </div>

        <div class="wb-chip-bar">
          <button type="button" class="wb-chip ${ui.freeMod === 'ALL' ? 'is-active' : ''}" data-fm="ALL">全部(33)</button>
          ${MODULES.map((m) => `<button type="button" class="wb-chip ${ui.freeMod === m.id ? 'is-active' : ''}" data-fm="${m.id}">${m.short}</button>`).join('')}
        </div>

        <div class="wb-chip-bar">
          ${PAPERS.map((p) => `<button type="button" class="wb-chip ${ui.freePaper === p.id ? 'is-active' : ''}" data-fp="${p.id}">${p.label}</button>`).join('')}
          ${[
            ['all', '全状态'], ['todo', '未做'], ['wrong', '做错'], ['correct', '已对'], ['starred', '★收藏'],
          ].map(([k, l]) => `<button type="button" class="wb-chip ${ui.freeStatus === k ? 'is-active' : ''}" data-fs="${k}">${l}</button>`).join('')}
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
            return `<button type="button" class="${cls}" data-fpick="${q.id}" title="${q.coord} ${escapeHtml(q.title)}">${q.num}</button>`;
          }).join('')}
        </div>

        <div class="wb-card-head" style="margin-top:12px;">
          <span class="wb-muted" style="font-size:0.82rem;">命中 ${filtered.length} 题</span>
          ${
            filtered.length
              ? `<button type="button" class="duo-btn duo-green btn-xs" id="wb-fb-runall">▶ 连刷当前 ${filtered.length} 题</button>`
              : `<button type="button" class="duo-btn duo-ghost btn-xs" id="wb-fb-reset">重置筛选</button>`
          }
        </div>
      </div>

      ${activeQ ? renderFreePreview(activeQ, curIdx, filtered) : `<div class="wb-card" style="text-align:center;padding:28px;">当前筛选条件下暂无题目，点击「重置筛选」即可查看全部 33 题。</div>`}
    `;

    stage.querySelector('#wb-fb-orig').onclick = () => { ui.freeBank = 'original'; draw(); };
    stage.querySelector('#wb-fb-var').onclick = () => { ui.freeBank = 'variant'; draw(); };
    stage.querySelector('#wb-fb-study').onclick = () => { ui.studyMode = !ui.studyMode; draw(); };
    stage.querySelectorAll('[data-fm]').forEach((b) => { b.onclick = () => { ui.freeMod = b.dataset.fm; draw(); }; });
    stage.querySelectorAll('[data-fp]').forEach((b) => { b.onclick = () => { ui.freePaper = Number(b.dataset.fp); draw(); }; });
    stage.querySelectorAll('[data-fs]').forEach((b) => { b.onclick = () => { ui.freeStatus = b.dataset.fs; draw(); }; });
    stage.querySelectorAll('[data-fpick]').forEach((b) => { b.onclick = () => { ui.selectedId = b.dataset.fpick; draw(); }; });

    const resetBtn = stage.querySelector('#wb-fb-reset');
    if (resetBtn) resetBtn.onclick = () => { ui.freeMod = 'ALL'; ui.freePaper = 0; ui.freeStatus = 'all'; draw(); };

    const runAll = stage.querySelector('#wb-fb-runall');
    if (runAll) {
      runAll.onclick = () => launch({ title: `自由连刷（${filtered.length} 题）`, bank: ui.freeBank, qIds: filtered.map((q) => q.id), mode: 'lesson' });
    }

    if (!activeQ) return;
    stage.querySelector('#wb-fp-star').onclick = () => {
      const now = toggleWbStar(activeQ.id);
      showToast(now ? '★ 已收藏' : '已取消收藏');
      if (onStatsUpdate) onStatsUpdate();
      draw();
    };
    stage.querySelector('#wb-fp-prev').onclick = () => { if (curIdx > 0) { ui.selectedId = filtered[curIdx - 1].id; draw(); } };
    stage.querySelector('#wb-fp-next').onclick = () => { if (curIdx < filtered.length - 1) { ui.selectedId = filtered[curIdx + 1].id; draw(); } };
    stage.querySelector('#wb-fp-one').onclick = () => launch({ title: `${activeQ.coord} · ${activeQ.title}`, bank: ui.freeBank, qIds: [activeQ.id], mode: 'lesson' });
    stage.querySelector('#wb-fp-from').onclick = () => launch({ title: `从 ${activeQ.coord} 顺序连刷`, bank: ui.freeBank, qIds: filtered.slice(curIdx).map((q) => q.id), mode: 'lesson' });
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
        ${codeText ? `<pre class="wb-code"><code>${escapeHtml(codeText)}</code></pre>` : ''}

        ${
          q.options
            ? `<div class="wb-opt-preview">${q.options.map((o) => `<div><strong>${o.key}.</strong> ${escapeHtml(o.text)}</div>`).join('')}</div>`
            : ''
        }

        ${
          ui.studyMode
            ? `
          <div class="wb-study-box">
            <div class="wb-study-head">背题直看 · 参考答案与考场精析</div>
            <p><strong>参考答案：</strong>${escapeHtml(q.answerText)}</p>
            ${q.kind === 'short' && q.rubric ? `<ol>${q.rubric.map((r) => `<li>${escapeHtml(r)}</li>`).join('')}</ol>` : ''}
            <p><strong>精析：</strong>${escapeHtml(q.explanation)}</p>
            ${q.fullCode ? `<pre class="wb-code" style="margin-top:8px;margin-bottom:0;"><code>${escapeHtml(q.fullCode)}</code></pre>` : ''}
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
            <button type="button" class="duo-btn duo-green btn-xs" id="wb-fp-from">从本题连刷 →</button>
          </div>
        </div>
      </div>`;
  }

  // -------------------- Sub 3: 错题强化 --------------------
  function renderMistakesSub(stage) {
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
          <div>${renderMascotSvg(mistakeIds.length ? 'encourage' : 'happy', 56)}</div>
          <div>
            <div class="wb-hero-title">${mistakeIds.length ? `当前有 ${mistakeIds.length} 道错题等待消灭！` : '太棒了！二次错题已清零！'}</div>
            <div class="wb-hero-sub">${mistakeIds.length ? '开启强化战后，做错的题会循环出现直到彻底答对。' : '可以直接刷高危复错专项（13 题）或去挑战限时自测。'}</div>
          </div>
        </div>
        ${
          mistakeIds.length
            ? `<button type="button" class="duo-btn duo-coral btn-sm" id="wb-drill-all">🎯 立即消灭 ${mistakeIds.length} 题</button>`
            : `<button type="button" class="duo-btn duo-green btn-sm" id="wb-drill-high">🔥 刷高危复错 13 题</button>`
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
                          <button type="button" class="duo-btn duo-green btn-xs" data-mo="${q.id}">练原题</button>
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
    if (dAll) dAll.onclick = () => launch({ title: `错题消灭强化战（${mistakeIds.length} 题）`, bank: 'original', qIds: mistakeIds, mode: 'mistake' });

    const dHigh = stage.querySelector('#wb-drill-high');
    if (dHigh) {
      const highIds = QUESTIONS.filter((q) => q.priority === 'high').map((q) => q.id);
      dHigh.onclick = () => launch({ title: '高危复错专项（13 题）', bank: 'original', qIds: highIds, mode: 'mistake' });
    }

    stage.querySelectorAll('[data-mo]').forEach((b) => {
      b.onclick = () => {
        const q = QUESTIONS.find((x) => x.id === b.dataset.mo);
        launch({ title: `${q.coord} 原题强化`, bank: 'original', qIds: [q.id], mode: 'mistake' });
      };
    });
    stage.querySelectorAll('[data-mv]').forEach((b) => {
      b.onclick = () => {
        const q = QUESTIONS.find((x) => x.id === b.dataset.mv);
        launch({ title: `${q.coord} 变式强化`, bank: 'variant', qIds: [q.id], mode: 'mistake' });
      };
    });
    stage.querySelectorAll('[data-ms]').forEach((b) => {
      b.onclick = () => {
        const now = toggleWbStar(b.dataset.ms);
        showToast(now ? '★ 已收藏' : '已取消收藏');
        if (onStatsUpdate) onStatsUpdate();
        draw();
      };
    });
  }

  // -------------------- Sub 4: 限时模拟自测 --------------------
  function renderExamSub(stage) {
    const hist = getWbStore().examHistory;
    stage.innerHTML = `
      <div class="wb-exam-grid">
        <div class="wb-card">
          <h3 style="margin:0 0 6px;">10 题随机快测</h3>
          <p class="wb-muted" style="font-size:0.84rem;margin:0 0 12px;">10 分钟倒计时，从 33 道原题随机抽题，碎片时间极速检漏。</p>
          <button type="button" class="duo-btn duo-blue btn-sm btn-block" data-ex="q10">开始 10 题快测</button>
        </div>
        <div class="wb-card">
          <h3 style="margin:0 0 6px;">高危 + 必考 22 题专测</h3>
          <p class="wb-muted" style="font-size:0.84rem;margin:0 0 12px;">20 分钟，专攻抽象/接口/多态、异常、I/O 与 OOP 修饰符核心失分区。</p>
          <button type="button" class="duo-btn duo-coral btn-sm btn-block" data-ex="high">开始高危必考专测</button>
        </div>
        <div class="wb-card">
          <h3 style="margin:0 0 6px;">全量 33 题闭卷通测</h3>
          <p class="wb-muted" style="font-size:0.84rem;margin:0 0 12px;">35 分钟，完整重刷三套押题卷全部 33 道个人错题，考前摸底必做。</p>
          <button type="button" class="duo-btn duo-green btn-sm btn-block" data-ex="all33">开始 33 题通测</button>
        </div>
        <div class="wb-card">
          <h3 style="margin:0 0 6px;">15 题变式闭卷挑战</h3>
          <p class="wb-muted" style="font-size:0.84rem;margin:0 0 12px;">15 分钟，随机抽取 15 道换类名/换数值的同考点变式题，防背答案。</p>
          <button type="button" class="duo-btn duo-ghost btn-sm btn-block" data-ex="var15">开始变式挑战</button>
        </div>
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
      b.onclick = () => triggerExamPreset(b.dataset.ex);
    });
  }

  // -------------------- Sub 5: 速背红宝书 --------------------
  function renderGuideSub(stage) {
    const shortQ = QUESTIONS.find((q) => q.id === 'q12');
    const codeQs = QUESTIONS.filter((q) => q.kind === 'code');

    stage.innerHTML = `
      <div class="wb-top3">
        <h3>🏆 考前 30 秒必背：三套押题卷反复踩坑 TOP 3</h3>
        <ul>
          ${TOP3_RULES.map((r) => `<li><strong>${escapeHtml(r.title)}</strong>（${escapeHtml(r.where)}）：${escapeHtml(r.detail)}</li>`).join('')}
        </ul>
      </div>

      <div class="wb-card">
        <div class="wb-card-head">
          <strong>六大单元错题分布与掌握度</strong>
          <button type="button" class="duo-btn duo-ghost btn-xs" id="wb-reset-btn" style="color:var(--coral-text);">清空33题进度</button>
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
                    <td data-label="操作"><button type="button" class="duo-btn duo-green btn-xs" data-gmod="${m.id}">开练</button></td>
                  </tr>`;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>

      <div class="wb-card">
        <div class="wb-card-head">
          <strong>必背简答题：${shortQ.coord} · ${escapeHtml(shortQ.title)}（5 分）</strong>
          <button type="button" class="duo-btn duo-blue btn-xs" data-gq="${shortQ.id}">去默背检测</button>
        </div>
        <ol class="wb-rubric-list">
          ${shortQ.rubric.map((r) => `<li>${escapeHtml(r)}</li>`).join('')}
        </ol>
      </div>

      ${codeQs.map((cq) => `
        <div class="wb-card">
          <div class="wb-card-head" style="margin-bottom:10px;">
            <div>
              <span class="wb-tag is-blue">${cq.coord} · ${cq.qType}</span>
              <h3 style="margin:6px 0 0;font-size:1rem;">${escapeHtml(cq.title)}</h3>
            </div>
            <div class="wb-btn-row">
              <button type="button" class="duo-btn duo-ghost btn-xs" data-gcopy="${cq.id}">复制代码</button>
              <button type="button" class="duo-btn duo-green btn-xs" data-gq="${cq.id}">词条填空练</button>
            </div>
          </div>
          <pre class="wb-code"><code>${escapeHtml(cq.fullCode)}</code></pre>
          <p class="wb-muted" style="font-size:0.82rem;margin:8px 0 0;"><strong>踩分点：</strong>${cq.rubric.map((r) => escapeHtml(r)).join('；')}</p>
        </div>`).join('')}
    `;

    stage.querySelectorAll('[data-gmod]').forEach((b) => {
      b.onclick = () => {
        const mod = MODULES.find((m) => m.id === b.dataset.gmod);
        const ids = QUESTIONS.filter((q) => q.moduleId === mod.id).map((q) => q.id);
        launch({ title: `${mod.name} 专项闯关`, bank: 'original', qIds: ids, mode: 'lesson' });
      };
    });
    stage.querySelectorAll('[data-gq]').forEach((b) => {
      b.onclick = () => {
        const q = QUESTIONS.find((x) => x.id === b.dataset.gq);
        launch({ title: `${q.coord} · ${q.title}`, bank: 'original', qIds: [q.id], mode: 'lesson' });
      };
    });
    stage.querySelectorAll('[data-gcopy]').forEach((b) => {
      b.onclick = () => {
        const q = QUESTIONS.find((x) => x.id === b.dataset.gcopy);
        if (q?.fullCode) copyText(q.fullCode, `已复制 ${q.coord} 参考代码`);
      };
    });
    stage.querySelector('#wb-reset-btn').onclick = () => {
      if (confirm('确认清空「Java 押题错题 33 题」的闯关进度与成绩？（不影响三科全书复习进度）')) {
        resetWbAll();
        showToast('已重置 33 题错题进度');
        if (onStatsUpdate) onStatsUpdate();
        draw();
      }
    };
  }

  draw();
}
