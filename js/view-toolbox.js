// ============================================================================
// view-toolbox.js — 百宝箱（自由切换四科 / 进度导出导入 / 专属工具 / 设置）
// ============================================================================
import {
  SUBJECTS, rootState, getSubject, overallStats, totalGlobalXp,
  exportProgressJson, exportProgressCode, parseProgressBackup, applyProgressBackup,
  ring, copyText, showToast, escapeHtml, todayStr
} from './core.js';
import { mascotSvg } from './mascot.js';
import { renderCheat } from './view-cheat.js';
import { getWbStore, refillWbHearts, toggleWbUnlimitedHearts } from './wrongbook/storage.js';

const SHORT_NAMES = {
  java: 'Java全书',
  javaReview: 'Java复习',
  physics: '大物实验',
  discrete: '离散数学'
};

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
  const simCount = subj.visual?.SIM_LIST?.length || 0;
  const wb = subj.isWrongbook ? getWbStore() : null;

  const toolsHtml = subj.isWrongbook ? `
      <a class="p-card p-green" href="#hub">
        <span class="p-ico">🗺️</span>
        <span class="p-mid">
          <strong>6 单元多邻国闯关</strong>
          <small>33 道押题原题 + 33 变式巩固 · 词条拼装与错题复刷</small>
        </span>
        <span class="p-pill">19 关</span>
      </a>

      <a class="p-card p-gold" href="#labs">
        <span class="p-ico">📖</span>
        <span class="p-mid">
          <strong>考前 30 秒速背红宝书</strong>
          <small>TOP 3 避坑铁律 · 5 分简答 · 4 大编程题满分模板</small>
        </span>
        <span class="p-pill">速背</span>
      </a>

      <a class="p-card p-blue" href="#quiz">
        <span class="p-ico">🎯</span>
        <span class="p-mid">
          <strong>刷题 / 错题强化 / 限时自测</strong>
          <small>33 题答题卡 + 背题模式 + 4 套计时闭卷模拟卷</small>
        </span>
        <span class="p-pill">66 题</span>
      </a>

      <button type="button" class="p-card p-green" id="tb-search-btn">
        <span class="p-ico">🔍</span>
        <span class="p-mid">
          <strong>全站 33 题考点速搜</strong>
          <small>搜「${escapeHtml(subj.name)}」任意错题、大题代码或易错点</small>
        </span>
        <span class="p-pill">搜索</span>
      </button>
    ` : `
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
    `;

  const heartsCardHtml = subj.isWrongbook ? `
    <section class="backup-card" aria-label="Java复习红心设置">
      <div class="bk-head">
        <strong>❤️ 闯关红心设置</strong>
        <span class="tag ${wb.unlimitedHearts ? 'tag-green' : 'tag-red'}">${wb.unlimitedHearts ? '无限模式已开' : `${wb.hearts}/5 颗红心`}</span>
      </div>
      <div class="wb-btn-row">
        <button type="button" class="duo-btn duo-ghost btn-sm flex1" id="tb-wb-refill">免费补满 5 颗</button>
        <button type="button" class="duo-btn ${wb.unlimitedHearts ? 'duo-green' : 'duo-blue'} btn-sm flex1" id="tb-wb-unlim">${wb.unlimitedHearts ? '∞ 无限模式已开' : '开启无限红心'}</button>
      </div>
    </section>
  ` : '';

  main.innerHTML = `
  <div class="view-fade hub-wrap">
    <!-- 1. 四科快捷切换条 -->
    <section class="subj-mini-box" aria-label="切换复习科目">
      <div class="sm-head">
        <span>📚 切换科目（共 ${SUBJECTS.length} 科）</span>
        <span class="tag tag-soft">${escapeHtml(subj.badge)}</span>
      </div>
      <div class="subj-mini-grid" role="radiogroup" aria-label="选择复习科目">
        ${SUBJECTS.map(item => {
          const active = item.id === subj.id;
          const st = overallStats(item.id);
          const shortNm = SHORT_NAMES[item.id] || item.name;
          return `
            <button type="button" class="subj-pill ${active ? 'active' : ''}" data-switch-subj="${item.id}" role="radio" aria-checked="${active}" title="${escapeHtml(item.name)}：${escapeHtml(item.desc)}">
              <span class="sp-top"><span class="sp-emo">${item.emoji}</span><b>${escapeHtml(shortNm)}</b></span>
              <span class="sp-sub">${st.pct}% · ⭐${st.xp}</span>
            </button>`;
        }).join('')}
      </div>
    </section>

    <!-- 2. 当前科目复习档案 -->
    <section class="profile-card">
      <div class="ring-wrap">${ring(s.pct, 74, 8)}<div class="ring-tx">${s.pct}%</div></div>
      <div class="pc-info">
        <div class="pc-name">${escapeHtml(subj.name)}</div>
        <div class="pc-nums">
          <span>🔥 ${s.streak}天</span>
          <span>⭐ ${s.xp} XP</span>
          <span>👑 ${s.mastered}/${s.total}</span>
          <span>🌐 总${allXp}</span>
        </div>
      </div>
      ${mascotSvg('happy', 48, subj.id)}
    </section>

    <!-- 3. 当前科目百宝箱工具 -->
    <div class="practice-cards">
      ${toolsHtml}
    </div>

    ${heartsCardHtml}

    <!-- 4. 学习进度自由导出与导入 -->
    <section class="backup-card">
      <div class="bk-head">
        <strong>📦 进度备份与迁移</strong>
        <span class="tag tag-soft">含四科全部记录</span>
      </div>
      <div class="bk-actions">
        <button type="button" class="duo-btn duo-green btn-sm" id="tb-export-file">📥 导出JSON</button>
        <button type="button" class="duo-btn duo-blue btn-sm" id="tb-export-code">📋 复制口令</button>
        <button type="button" class="duo-btn duo-ghost btn-sm" id="tb-import-open">📤 导入恢复</button>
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

  if (subj.isWrongbook) {
    main.querySelector('#tb-wb-refill').onclick = () => {
      refillWbHearts();
      showToast('❤️ 红心已免费补满至 5 颗！');
      renderToolbox(main, callbacks);
    };
    main.querySelector('#tb-wb-unlim').onclick = () => {
      const on = toggleWbUnlimitedHearts();
      showToast(on ? '∞ 已开启无限红心，安心冲刺！' : '已切回 5 颗红心挑战模式');
      renderToolbox(main, callbacks);
    };
  }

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
    copyText(exportProgressCode(), '进度口令已复制（含四科全部记录）！');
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
