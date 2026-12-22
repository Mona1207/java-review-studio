// ============================================================================
// view-toolbox.js — 百宝箱（自由切换三科 / 进度导出导入 / 互动实验室 / 考前急救卡 / 设置）
// ============================================================================
import {
  SUBJECTS, rootState, getSubject, overallStats, totalGlobalXp,
  exportProgressJson, exportProgressCode, parseProgressBackup, applyProgressBackup,
  ring, copyText, showToast, escapeHtml, todayStr
} from './core.js';
import { mascotSvg } from './mascot.js';
import { renderCheat } from './view-cheat.js';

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
  const simCount = subj.visual.SIM_LIST.length;

  main.innerHTML = `
  <div class="view-fade hub-wrap">
    <!-- 1. 自由切换科目台 -->
    <section class="subj-section">
      <div class="sec-kicker-row">
        <strong>📚 切换复习科目</strong>
        <span>三科独立存档 · 随时切换</span>
      </div>
      <div class="subj-switcher" role="radiogroup" aria-label="选择复习科目">
        ${SUBJECTS.map(item => {
          const active = item.id === subj.id;
          const st = overallStats(item.id);
          return `
            <button type="button" class="subj-card ${active ? 'active' : ''}" data-switch-subj="${item.id}" role="radio" aria-checked="${active}">
              <div class="sc-mascot">${mascotSvg('happy', 44, item.id)}</div>
              <div class="sc-mid">
                <div class="sc-title-row">
                  <strong>${escapeHtml(item.name)}</strong>
                  <span class="tag ${active ? 'tag-green' : 'tag-soft'}">${active ? '✓ 当前科目' : escapeHtml(item.badge)}</span>
                </div>
                <small>${escapeHtml(item.desc)}</small>
                <div class="sc-meta-bar">
                  <span class="sc-track"><i style="width:${st.pct}%"></i></span>
                  <b>${st.pct}% · ⭐${st.xp}</b>
                </div>
              </div>
            </button>`;
        }).join('')}
      </div>
    </section>

    <!-- 2. 当前科目复习档案 -->
    <section class="profile-card">
      <div class="ring-wrap">${ring(s.pct, 78, 8)}<div class="ring-tx">${s.pct}%</div></div>
      <div class="pc-info">
        <div class="pc-name">${escapeHtml(subj.name)} · 复习档案</div>
        <div class="pc-nums">
          <span>🔥 ${s.streak} 天</span>
          <span>⭐ ${s.xp} XP</span>
          <span>👑 ${s.mastered}/${s.total}</span>
          <span>🌐 总 ${allXp} XP</span>
        </div>
      </div>
      ${mascotSvg('happy', 52, subj.id)}
    </section>

    <!-- 3. 当前科目百宝箱工具 -->
    <div class="practice-cards">
      <a class="p-card p-blue" href="#playground" data-enter>
        <span class="p-ico">🧪</span>
        <span class="p-mid">
          <strong>互动可视化实验室</strong>
          <small>${escapeHtml(subj.playSubtitle)}</small>
        </span>
        <span class="p-pill">${simCount} 个</span>
      </a>

      <a class="p-card p-gold" href="#cheatsheet" data-enter>
        <span class="p-ico">⚡</span>
        <span class="p-mid">
          <strong>考前 10 分钟急救卡</strong>
          <small>${subj.cheat.cards.length} 张最高频必背红线 · 可打印另存 PDF</small>
        </span>
        <span class="p-pill">${subj.cheat.cards.length} 卡</span>
      </a>

      <button type="button" class="p-card p-green" id="tb-search-btn">
        <span class="p-ico">🔍</span>
        <span class="p-mid">
          <strong>全站考点速搜</strong>
          <small>搜「${escapeHtml(subj.name)}」任意知识点、公式代码或真题</small>
        </span>
        <span class="p-pill">搜索</span>
      </button>
    </div>

    <!-- 4. 学习进度自由导出与导入 -->
    <section class="backup-card">
      <div class="bk-head">
        <div>
          <strong>📦 学习进度导出与导入</strong>
          <p>换设备或防清理浏览器缓存？一键备份全部三科进度、XP、错题站与闪卡记录。</p>
        </div>
      </div>
      <div class="bk-actions">
        <button type="button" class="duo-btn duo-green btn-sm" id="tb-export-file">📥 导出 JSON 文件</button>
        <button type="button" class="duo-btn duo-blue btn-sm" id="tb-export-code">📋 复制进度口令</button>
        <button type="button" class="duo-btn duo-ghost btn-sm" id="tb-import-open">📤 导入恢复进度</button>
      </div>
    </section>

    <!-- 5. 外观与重置设置 -->
    <section class="settings-card">
      <button type="button" class="set-row" id="tb-theme-btn">
        <span>${dark ? '☀️ 切换清爽日间模式' : '🌙 切换护眼深色模式'}</span>
        <b>${dark ? '深色' : '浅色'}</b>
      </button>
      <button type="button" class="set-row danger" id="tb-reset-cur-btn">
        <span>重置「${escapeHtml(subj.name)}」单科进度</span>
        <b>重置本课</b>
      </button>
      <button type="button" class="set-row danger" id="tb-reset-all-btn">
        <span>清空全部三科所有进度</span>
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
          <button type="button" class="duo-btn duo-green flex1" id="bk-confirm-btn" disabled>确认导入并恢复进度</button>
        </div>
      </div>
    </div>
  </div>`;

  // 科目切换
  main.querySelectorAll('[data-switch-subj]').forEach(btn => {
    btn.onclick = () => {
      const targetId = btn.dataset.switchSubj;
      if (targetId === subj.id) return;
      callbacks.switchSubject(targetId);
    };
  });

  main.querySelector('#tb-search-btn').onclick = callbacks.openSearch;
  main.querySelector('#tb-theme-btn').onclick = () => { callbacks.toggleTheme(); renderToolbox(main, callbacks); };
  main.querySelector('#tb-reset-cur-btn').onclick = callbacks.resetCurrent;
  main.querySelector('#tb-reset-all-btn').onclick = callbacks.resetAll;

  // 导出文件 / 复制口令
  main.querySelector('#tb-export-file').onclick = () => {
    const filename = `shiguang-progress-${todayStr()}.json`;
    downloadJson(filename, exportProgressJson());
    showToast(`已导出 ${filename}`);
  };
  main.querySelector('#tb-export-code').onclick = () => {
    copyText(exportProgressCode(), '进度口令已复制（含三科全部记录）！');
  };

  // 导入弹窗逻辑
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
      preview.innerHTML = `<strong>✓ 已解析到三科有效存档（导入后将覆盖本地进度）</strong>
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
