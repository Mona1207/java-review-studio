// ============================================================================
// view-toolbox.js — 百宝箱（科目切换格 → 学习档案(含红心开关) → 专属工具 → 备份迁移 → 外观 → 危险操作）
// ============================================================================
import {
  SUBJECTS, rootState, getSubject, overallStats, totalGlobalXp,
  exportProgressJson, exportProgressCode, parseProgressBackup, applyProgressBackup,
  ring, copyText, showToast, escapeHtml, todayStr
} from './core.js';
import { mascotSvg, subjectIconSvg } from './mascot.js';
import { renderCheat } from './view-cheat.js';
import { getWbStore, refillWbHearts, toggleWbUnlimitedHearts } from './wrongbook/storage.js';

function downloadJson(filename, content) {
  const blob = new Blob([content], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function renderToolbox(main, callbacks) {
  const subj = getSubject();
  const s = overallStats(subj.id);
  const allXp = totalGlobalXp();
  const dark = rootState.theme === 'dark';
  const simCount = subj.visual?.SIM_LIST?.length || subj.totals?.sims || 0;
  const cheatCount = subj.cheat?.cards?.length || subj.totals?.cheatCards || 0;
  const wb = subj.isWrongbook ? getWbStore() : null;
  const isFresh = s.mastered === 0 && s.xp === 0;

  const toolsHtml = subj.isWrongbook ? `
      <a class="p-card p-green" href="#hub">
        <span class="p-ico" aria-hidden="true">🗺️</span>
        <span class="p-mid">
          <strong>6 单元闯关</strong>
          <small>33 道押题原题 + 33 变式 · 词条拼装与错题复刷</small>
        </span>
        <span class="p-pill">19 关</span>
      </a>

      <a class="p-card p-gold" href="#labs">
        <span class="p-ico" aria-hidden="true">📖</span>
        <span class="p-mid">
          <strong>考前速背书</strong>
          <small>TOP 3 铁律 · 5 分简答 · 4 大编程模板</small>
        </span>
        <span class="p-pill">速背</span>
      </a>

      <a class="p-card p-blue" href="#quiz">
        <span class="p-ico" aria-hidden="true">🎯</span>
        <span class="p-mid">
          <strong>练习与自测</strong>
          <small>33 题答题卡 · 错题强化 · 4 套计时模拟卷</small>
        </span>
        <span class="p-pill">66 题</span>
      </a>

      <button type="button" class="p-card p-green" id="tb-search-btn">
        <span class="p-ico" aria-hidden="true">🔍</span>
        <span class="p-mid">
          <strong>考点速搜</strong>
          <small>搜「Java复习」错题、大题代码或易错点</small>
        </span>
        <span class="p-pill">搜索</span>
      </button>
    ` : `
      <a class="p-card p-blue" href="#playground" data-enter>
        <span class="p-ico" aria-hidden="true">🧪</span>
        <span class="p-mid">
          <strong>互动实验室</strong>
          <small>${escapeHtml(subj.playSubtitle)}</small>
        </span>
        <span class="p-pill">${simCount} 个</span>
      </a>

      <a class="p-card p-gold" href="#cheatsheet" data-enter>
        <span class="p-ico" aria-hidden="true">⚡</span>
        <span class="p-mid">
          <strong>考前急救卡</strong>
          <small>${cheatCount} 张最高频必背红线 · 可打印另存 PDF</small>
        </span>
        <span class="p-pill">${cheatCount} 卡</span>
      </a>

      <button type="button" class="p-card p-green" id="tb-search-btn">
        <span class="p-ico" aria-hidden="true">🔍</span>
        <span class="p-mid">
          <strong>考点速搜</strong>
          <small>搜「${escapeHtml(subj.shortName)}」知识点、代码公式或真题</small>
        </span>
        <span class="p-pill">搜索</span>
      </button>
    `;

  const heartsRowHtml = subj.isWrongbook ? `
    <div class="profile-hearts-row">
      <div class="phr-left">
        <span>❤️ 闯关红心</span>
        <span class="tag ${wb.unlimitedHearts ? 'tag-accent' : 'tag-red'}">${wb.unlimitedHearts ? '∞ 无限' : `${wb.hearts}/5 颗`}</span>
      </div>
      <div class="phr-right">
        ${(!wb.unlimitedHearts && wb.hearts < 5) ? '<button type="button" class="mini-pill-btn" id="tb-wb-refill">补满 5 颗</button>' : ''}
        <label class="toggle-switch" for="tb-wb-unlim">
          <input type="checkbox" id="tb-wb-unlim" ${wb.unlimitedHearts ? 'checked' : ''} />
          <span class="ts-track" aria-hidden="true"></span>
          <span>无限红心</span>
        </label>
      </div>
    </div>` : '';

  main.innerHTML = `
  <div class="view-fade hub-wrap">
    <!-- 1. 四科快捷切换格（统一内联 SVG 图标） -->
    <section class="subj-mini-box" aria-label="切换复习科目">
      <div class="sm-head">
        <span>切换复习科目（共 ${SUBJECTS.length} 科）</span>
        <span class="tag tag-accent">${escapeHtml(subj.badge)}</span>
      </div>
      <div class="subj-mini-grid" role="radiogroup" aria-label="选择复习科目">
        ${SUBJECTS.map(item => {
          const active = item.id === subj.id;
          const st = overallStats(item.id);
          return `
            <button type="button" class="subj-pill ${active ? 'active' : ''}" data-switch-subj="${item.id}" role="radio" aria-checked="${active}" title="${escapeHtml(item.name)}：${escapeHtml(item.desc)}">
              <span class="sp-top"><span class="sp-emo" aria-hidden="true">${subjectIconSvg(item.id, 20)}</span><b>${escapeHtml(item.shortName)}</b></span>
              <span class="sp-sub">${st.pct}% · ⭐${st.xp}</span>
            </button>`;
        }).join('')}
      </div>
    </section>

    <!-- 2. 当前科目学习档案（Java复习红心开关并入此处） -->
    <section class="profile-card" aria-label="当前科目学习档案">
      <div class="profile-top">
        <div class="ring-wrap">${ring(s.pct, 74, 8)}<div class="ring-tx">${s.pct}%</div></div>
        <div class="pc-info">
          <div class="pc-name">${escapeHtml(subj.name)}</div>
          <div class="pc-nums">
            <span>👑 ${s.mastered}/${s.total} 已掌握</span>
            <span>⭐ 本科 ${s.xp} XP</span>
            <span>🌐 四科 ${allXp} XP</span>
          </div>
        </div>
        ${mascotSvg('happy', 48, subj.id)}
      </div>
      ${isFresh ? `<div class="profile-zero-hint"><span>✨ 刚起步 · 从第 1 关开始点亮你的进度环</span><a href="#hub" style="color:inherit;font-weight:900;white-space:nowrap;">去第 1 关 ›</a></div>` : ''}
      ${heartsRowHtml}
    </section>

    <!-- 3. 本科专属工具 -->
    <section class="practice-cards" aria-label="本科专属工具">
      ${toolsHtml}
    </section>

    <!-- 4. 进度备份与迁移（兼容 SG3: 口令） -->
    <section class="backup-card" aria-label="进度备份与迁移">
      <div class="bk-head">
        <strong>📦 进度备份与迁移</strong>
        <span class="tag tag-soft">含四科全部记录</span>
      </div>
      <div class="bk-actions">
        <button type="button" class="duo-btn duo-accent btn-sm" id="tb-export-file">📥 导出JSON</button>
        <button type="button" class="duo-btn duo-blue btn-sm" id="tb-export-code">📋 复制口令</button>
        <button type="button" class="duo-btn duo-ghost btn-sm" id="tb-import-open">📤 导入恢复</button>
      </div>
    </section>

    <!-- 5. 外观与关于 -->
    <section class="settings-card" aria-label="外观设置">
      <button type="button" class="set-row" id="tb-theme-btn">
        <span>${dark ? '☀️ 切换清爽日间模式' : '🌙 切换护眼深色模式'}</span>
        <b>${dark ? '深色' : '浅色'}</b>
      </button>
      <div class="set-row" style="cursor:default;">
        <span>拾光闯关馆 · 离线自托管字体 & 本地存储</span>
        <b>v4.0</b>
      </div>
    </section>

    <!-- 6. 危险操作（独立分组 + 自定义二次确认弹窗） -->
    <section class="danger-zone-card" aria-label="危险操作">
      <div class="dz-head">⚠️ 重置与清空（不可撤销，建议先备份）</div>
      <button type="button" class="set-row danger" id="tb-reset-cur-btn">
        <span>重置「${escapeHtml(subj.name)}」单科进度</span>
        <b>重置本课</b>
      </button>
      <button type="button" class="set-row danger" id="tb-reset-all-btn">
        <span>清空全部四科所有进度</span>
        <b>全部清空</b>
      </button>
    </section>
  </div>

  <!-- 进度导入弹窗 -->
  <div class="ov-backdrop" id="backup-modal" hidden role="dialog" aria-modal="true" aria-labelledby="backup-modal-title">
    <div class="ov-sheet">
      <div class="ov-head">
        <div>
          <span class="ov-kicker">PROGRESS BACKUP · 跨设备同步</span>
          <h3 id="backup-modal-title">导入学习进度</h3>
        </div>
        <button type="button" class="icon-circle" id="bk-close-btn" aria-label="关闭导入弹窗">✕</button>
      </div>
      <div class="ov-body">
        <div class="bk-file-row">
          <label class="duo-btn duo-blue btn-sm" for="bk-file-input">📂 选择 .json 备份文件</label>
          <input type="file" id="bk-file-input" accept=".json,application/json,text/plain" hidden />
          <span class="bk-file-tip">或在下方粘贴 <code>SG3:...</code> 口令</span>
        </div>
        <textarea id="bk-textarea" class="backup-textarea" rows="5" placeholder="粘贴之前复制的 SG3:... 进度口令，或完整 JSON 备份文本..."></textarea>
        <div id="bk-preview" class="backup-preview" hidden></div>
        <div class="bk-modal-foot">
          <button type="button" class="duo-btn duo-ghost" id="bk-cancel-btn">取消</button>
          <button type="button" class="duo-btn duo-accent flex1" id="bk-confirm-btn" disabled>确认导入并恢复进度</button>
        </div>
      </div>
    </div>
  </div>`;

  main.querySelectorAll('[data-switch-subj]').forEach(btn => {
    btn.onclick = () => {
      const targetId = btn.dataset.switchSubj;
      if (targetId === subj.id) return;
      callbacks.switchSubject(targetId);
    };
  });

  if (subj.isWrongbook) {
    const refillBtn = main.querySelector('#tb-wb-refill');
    if (refillBtn) {
      refillBtn.onclick = () => {
        refillWbHearts();
        showToast('❤️ 红心已免费补满至 5 颗！');
        renderToolbox(main, callbacks);
      };
    }
    const unlimInput = main.querySelector('#tb-wb-unlim');
    if (unlimInput) {
      unlimInput.onchange = () => {
        const on = toggleWbUnlimitedHearts();
        showToast(on ? '∞ 已开启无限红心，安心冲刺！' : '已切回 5 颗红心挑战模式');
        renderToolbox(main, callbacks);
      };
    }
  }

  main.querySelector('#tb-search-btn').onclick = callbacks.openSearch;
  main.querySelector('#tb-theme-btn').onclick = () => { callbacks.toggleTheme(); renderToolbox(main, callbacks); };
  main.querySelector('#tb-reset-cur-btn').onclick = callbacks.resetCurrent;
  main.querySelector('#tb-reset-all-btn').onclick = callbacks.resetAll;

  main.querySelector('#tb-export-file').onclick = () => {
    const filename = `shiguang-progress-${todayStr()}.json`;
    downloadJson(filename, exportProgressJson());
    showToast(`已导出 ${filename}`);
  };
  main.querySelector('#tb-export-code').onclick = () => {
    copyText(exportProgressCode(), '进度口令已复制（含四科全部记录）！');
  };

  const modal = main.querySelector('#backup-modal');
  const ta = main.querySelector('#bk-textarea');
  const fileInp = main.querySelector('#bk-file-input');
  const preview = main.querySelector('#bk-preview');
  const confirmBtn = main.querySelector('#bk-confirm-btn');
  let parsedReady = null;

  const validateInput = (raw) => {
    const txt = String(raw || '').trim();
    if (!txt) {
      preview.hidden = true;
      confirmBtn.disabled = true;
      parsedReady = null;
      return;
    }
    const res = parseProgressBackup(txt);
    preview.hidden = false;
    if (!res.ok) {
      preview.className = 'backup-preview bad';
      preview.innerHTML = `<strong>✗ 无法识别备份</strong><p>${escapeHtml(res.error)}</p>`;
      confirmBtn.disabled = true;
      parsedReady = null;
    } else {
      preview.className = 'backup-preview ok';
      preview.innerHTML = `<strong>✓ 已解析到四科有效存档（导入后将覆盖本地进度）</strong>
        <ul>${res.summary.map(line => `<li>${escapeHtml(line)}</li>`).join('')}</ul>`;
      confirmBtn.disabled = false;
      parsedReady = res.data;
    }
  };

  const openModal = () => {
    ta.value = '';
    fileInp.value = '';
    preview.hidden = true;
    confirmBtn.disabled = true;
    parsedReady = null;
    modal.hidden = false;
    setTimeout(() => ta.focus(), 40);
  };
  const closeModal = () => { modal.hidden = true; };

  main.querySelector('#tb-import-open').onclick = openModal;
  main.querySelector('#bk-close-btn').onclick = closeModal;
  main.querySelector('#bk-cancel-btn').onclick = closeModal;
  modal.onclick = (e) => { if (e.target === modal) closeModal(); };

  ta.oninput = () => validateInput(ta.value);
  fileInp.onchange = () => {
    const file = fileInp.files && fileInp.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      ta.value = String(reader.result || '');
      validateInput(ta.value);
    };
    reader.onerror = () => showToast('读取文件失败，请重试');
    reader.readAsText(file, 'utf-8');
  };

  confirmBtn.onclick = () => {
    if (!parsedReady) return;
    applyProgressBackup(parsedReady);
    closeModal();
    showToast('🎉 学习进度已成功导入恢复！');
    callbacks.onImportDone();
  };
}

export function renderSubTool(main, kind, param = '') {
  const subj = getSubject();
  if (kind === 'playground') {
    const sim = param ? subj.visual.getSimMeta(param) : null;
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
      subj.visual.renderSingleSim(main.querySelector('#subtool-body'), sim.id);
      return;
    }

    main.innerHTML = `
    <div class="subtool subtool-slim view-fade">
      <header class="im-top subtool-top">
        <a href="#toolbox" class="icon-circle" data-back="#toolbox" aria-label="返回百宝箱">‹</a>
        <span class="im-title">${escapeHtml(subj.name)} · 互动实验室</span>
        <span class="im-count" style="margin-left:auto">${subj.visual.SIM_LIST.length} 个实验</span>
      </header>
      <div id="subtool-body" class="subtool-body"></div>
    </div>`;
    subj.visual.renderPlaygroundHub(main.querySelector('#subtool-body'));
    return;
  }

  main.innerHTML = `
  <div class="subtool view-fade">
    <header class="im-top subtool-top">
      <a href="#toolbox" class="icon-circle" data-back="#toolbox" aria-label="返回百宝箱">‹</a>
      <span class="im-title">${escapeHtml(subj.name)} · 考前 10 分钟急救卡</span>
    </header>
    <div id="subtool-body" class="subtool-body"></div>
  </div>`;
  renderCheat(main.querySelector('#subtool-body'));
}
