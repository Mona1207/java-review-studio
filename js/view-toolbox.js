// ============================================================================
// view-toolbox.js — 百宝箱（8 个独立互动实验室 / 考前急救卡 / 全站速搜 / 设置）
// ============================================================================
import { state, overallStats, ring, escapeHtml } from './core.js';
import { mascotSvg } from './mascot.js';
import { SIM_LIST, getSimMeta, renderPlaygroundHub, renderSingleSim } from './labs-visual.js';
import { renderCheat } from './view-cheat.js';

export function renderToolbox(main, callbacks) {
  const s = overallStats();
  const dark = state.theme === 'dark';

  main.innerHTML = `
  <div class="view-fade hub-wrap">
    <section class="profile-card">
      <div class="ring-wrap">${ring(s.pct, 78, 8)}<div class="ring-tx">${s.pct}%</div></div>
      <div class="pc-info">
        <div class="pc-name">Java 复习档案</div>
        <div class="pc-nums">
          <span>🔥 ${s.streak} 天</span>
          <span>⭐ ${s.xp} XP</span>
          <span>👑 ${s.mastered}/${s.total}</span>
        </div>
      </div>
      ${mascotSvg('happy', 52)}
    </section>

    <div class="practice-cards">
      <a class="p-card p-blue" href="#playground" data-enter>
        <span class="p-ico">🧪</span>
        <span class="p-mid">
          <strong>互动可视化实验室</strong>
          <small>8 个独立迷你互动实验 · 随点随玩不拥挤</small>
        </span>
        <span class="p-pill">${SIM_LIST.length} 个</span>
      </a>

      <a class="p-card p-gold" href="#cheatsheet" data-enter>
        <span class="p-ico">⚡</span>
        <span class="p-mid">
          <strong>考前 10 分钟急救卡</strong>
          <small>6 张最高频必背红线 · 可打印另存 PDF</small>
        </span>
        <span class="p-pill">6 卡</span>
      </a>

      <button type="button" class="p-card p-green" id="tb-search-btn">
        <span class="p-ico">🔍</span>
        <span class="p-mid">
          <strong>全站考点速搜</strong>
          <small>搜关键字直达任意知识点、代码或真题</small>
        </span>
        <span class="p-pill">搜索</span>
      </button>
    </div>

    <section class="settings-card">
      <button type="button" class="set-row" id="tb-theme-btn">
        <span>${dark ? '☀️ 切换清爽日间模式' : '🌙 切换护眼深色模式'}</span>
        <b>${dark ? '深色' : '浅色'}</b>
      </button>
      <button type="button" class="set-row danger" id="tb-reset-btn">
        <span>重置全部学习进度与 XP</span>
        <b>清空</b>
      </button>
    </section>
  </div>`;

  main.querySelector('#tb-search-btn').onclick = callbacks.openSearch;
  main.querySelector('#tb-theme-btn').onclick = () => { callbacks.toggleTheme(); renderToolbox(main, callbacks); };
  main.querySelector('#tb-reset-btn').onclick = callbacks.reset;
}

export function renderSubTool(main, kind, param = '') {
  if (kind === 'playground') {
    const sim = param ? getSimMeta(param) : null;
    if (sim) {
      main.innerHTML = `
      <div class="subtool subtool-slim view-fade">
        <header class="im-top subtool-top">
          <a href="#playground" class="icon-circle" data-back="#playground" aria-label="返回实验室列表">‹</a>
          <span class="im-title">${escapeHtml(sim.title)}</span>
          <span class="tag tag-soft" style="margin-left:auto">${escapeHtml(sim.tag)}</span>
        </header>
        <div id="subtool-body" class="subtool-body"></div>
      </div>`;
      renderSingleSim(main.querySelector('#subtool-body'), sim.id);
      return;
    }

    main.innerHTML = `
    <div class="subtool subtool-slim view-fade">
      <header class="im-top subtool-top">
        <a href="#toolbox" class="icon-circle" data-back="#toolbox" aria-label="返回百宝箱">‹</a>
        <span class="im-title">互动可视化实验室</span>
        <span class="im-count" style="margin-left:auto">${SIM_LIST.length} 个实验</span>
      </header>
      <div id="subtool-body" class="subtool-body"></div>
    </div>`;
    renderPlaygroundHub(main.querySelector('#subtool-body'));
    return;
  }

  main.innerHTML = `
  <div class="subtool view-fade">
    <header class="im-top subtool-top">
      <a href="#toolbox" class="icon-circle" data-back="#toolbox" aria-label="返回百宝箱">‹</a>
      <span class="im-title">考前 10 分钟急救卡</span>
    </header>
    <div id="subtool-body" class="subtool-body"></div>
  </div>`;
  renderCheat(main.querySelector('#subtool-body'));
}
