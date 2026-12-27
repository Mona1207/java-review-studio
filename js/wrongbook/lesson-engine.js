// Integrated Duolingo Full-Screen Focus Lesson / Mistake Drill / Timed Exam Engine
// Syncs with java-review-studio's immersive-mode & light/dark theme tokens.

import { QUESTIONS } from './data-questions.js';
import { VARIANTS } from './data-variants.js';
import { getModuleById } from './data-modules.js';
import { renderMascotSvg } from './mascot.js';
import {
  getWbStore,
  recordWbResult,
  completeWbLesson,
  saveWbExamRecord,
  toggleWbStar,
  isWbStarred,
  refillWbHearts,
  toggleWbUnlimitedHearts,
} from './storage.js';
import { showToast, copyText, escapeHtml, highlightJava } from '../core.js';

export function normalizeAnswer(str) {
  return String(str || '')
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/\s*([();,=<>!+\-*/{}])\s*/g, '$1');
}

export function resolveWbQuestion(qId, bank = 'original') {
  const base = QUESTIONS.find((q) => q.id === qId);
  if (!base) return null;
  if (bank === 'variant' && VARIANTS[qId]) {
    return { ...base, ...VARIANTS[qId], isVariant: true };
  }
  return { ...base, isVariant: false };
}

function formatSec(sec) {
  const m = String(Math.floor(sec / 60)).padStart(2, '0');
  const s = String(sec % 60).padStart(2, '0');
  return `${m}:${s}`;
}

let activeCleanup = null;

export function closeWbLessonIfOpen() {
  if (activeCleanup) {
    activeCleanup();
    activeCleanup = null;
  }
}

export function startWbLesson({
  title,
  lessonId = null,
  bank = 'original',
  qIds = [],
  mode = 'lesson', // 'lesson' | 'mistake' | 'exam'
  examMinutes = 15,
  onClose,
}) {
  const overlayEl = document.getElementById('wb-lesson-overlay');
  if (!overlayEl || !qIds.length) return;

  if (activeCleanup) activeCleanup();

  const queue = qIds.map((id) => ({ qId: id, bank, retry: false }));
  const totalInitial = queue.length;
  const startTime = Date.now();

  let solvedCount = 0;
  let firstTryCorrect = 0;
  const seenFirst = new Set();
  const sessionWrongIds = new Set();
  const examCorrectIds = [];
  const examWrongIds = [];
  const examDetails = [];

  let combo = 0;
  let earnedXp = 0;
  let finished = false;
  let remainingSec = examMinutes * 60;
  let timerId = null;
  let showFullCode = false;

  let draft = makeDraft(queue[0]);

  function makeDraft(entry) {
    const q = entry ? resolveWbQuestion(entry.qId, entry.bank) : null;
    return {
      checked: false,
      isCorrect: false,
      note: '',
      picked: null,
      multi: new Set(),
      fields: {},
      extraPick: null,
      blanks: {},
      focusedBlank: q?.blanks?.[0]?.id || null,
      bugPicks: {},
      shortText: '',
      rubricChecked: new Set(),
    };
  }

  if (mode === 'exam') {
    timerId = setInterval(() => {
      if (finished) return clearInterval(timerId);
      remainingSec -= 1;
      const el = overlayEl.querySelector('#wb-lesson-timer');
      if (el) el.textContent = formatSec(remainingSec);
      if (remainingSec <= 0) finishSession();
    }, 1000);
  }

  function cleanup(notify = true) {
    if (timerId) clearInterval(timerId);
    timerId = null;
    document.removeEventListener('keydown', onKeyDown);
    overlayEl.hidden = true;
    overlayEl.innerHTML = '';
    document.body.classList.remove('wb-lock-scroll');
    activeCleanup = null;
    if (notify && onClose) onClose();
  }
  activeCleanup = () => cleanup(false);

  function finishSession() {
    if (timerId) clearInterval(timerId);
    finished = true;
    const elapsedSec = Math.max(1, Math.round((Date.now() - startTime) / 1000));
    const accuracy = totalInitial > 0 ? Math.round((firstTryCorrect / totalInitial) * 100) : 100;

    if (mode === 'exam') {
      const bonus = firstTryCorrect * 10;
      earnedXp += bonus;
      saveWbExamRecord({
        label: title,
        bank,
        date: new Date().toLocaleString('zh-CN', { hour12: false }),
        score: firstTryCorrect,
        total: totalInitial,
        usedSec: elapsedSec,
        wrongIds: examWrongIds,
        correctIds: examCorrectIds,
        xpEarned: earnedXp,
      });
    } else {
      const bonus = mode === 'mistake' ? 25 : 20;
      earnedXp += bonus;
      completeWbLesson(lessonId, bonus);
    }

    renderComplete(elapsedSec, accuracy);
  }

  function evaluate(q, d) {
    if (q.kind === 'single' || q.kind === 'judge') {
      if (!d.picked) return { incomplete: '请先点选一个答案选项！' };
      return { ok: d.picked === q.answer };
    }
    if (q.kind === 'multi') {
      if (d.multi.size === 0) return { incomplete: '多选题请至少点选一个选项！' };
      const got = [...d.multi].sort().join('');
      const ans = [...q.answer].sort().join('');
      if (got === ans) return { ok: true };
      const miss = q.answer.filter((k) => !d.multi.has(k));
      const extra = [...d.multi].filter((k) => !q.answer.includes(k));
      return {
        ok: false,
        note: [miss.length ? `漏选 ${miss.join('')}` : '', extra.length ? `误选 ${extra.join('')}` : ''].filter(Boolean).join('，'),
      };
    }
    if (q.kind === 'read') {
      const miss = q.fields.filter((f) => !(d.fields[f.id] || '').trim());
      if (miss.length) return { incomplete: '请先把所有输出空位填完整！' };
      if (q.extraChoice && !d.extraPick) return { incomplete: '请选择下方的编译结果与原因！' };
      const fOk = q.fields.every((f) =>
        f.answers.some((a) => normalizeAnswer(a).toLowerCase() === normalizeAnswer(d.fields[f.id]).toLowerCase())
      );
      const eOk = !q.extraChoice || d.extraPick === q.extraChoice.answer;
      return { ok: fOk && eOk, note: !fOk ? '输出内容有误' : !eOk ? '编译原因判断有误' : '' };
    }
    if (q.kind === 'fill' || q.kind === 'code') {
      const empty = q.blanks.filter((b) => !(d.blanks[b.id] || '').trim());
      if (empty.length) return { incomplete: `空位 ${empty.map((b) => b.label).join('、')} 还没填哦！` };
      const bad = q.blanks.filter((b) => !b.answers.some((a) => normalizeAnswer(a) === normalizeAnswer(d.blanks[b.id])));
      return {
        ok: bad.length === 0,
        note: bad.length ? `以下空位有误：${bad.map((b) => b.label).join('、')}` : '',
      };
    }
    if (q.kind === 'fix') {
      if (Object.keys(d.bugPicks).length < q.bugs.length) {
        return { incomplete: `请先为全部 ${q.bugs.length} 处编译错误选出正确改法！` };
      }
      const bad = q.bugs.filter((b, i) => d.bugPicks[i] !== b.answer);
      return { ok: bad.length === 0, note: bad.length ? `还有 ${bad.length} 处改错未选对` : '' };
    }
    if (q.kind === 'short') {
      const all = d.rubricChecked.size === q.rubric.length;
      return {
        ok: all,
        note: all ? '' : `已核对 ${d.rubricChecked.size}/${q.rubric.length} 个踩分点，请把全部 5 句背熟！`,
      };
    }
    return { ok: false };
  }

  function handleCheck(forceSkip = false) {
    const entry = queue[0];
    const q = resolveWbQuestion(entry.qId, entry.bank);
    const res = forceSkip ? { ok: false, note: '已跳过查看参考答案' } : evaluate(q, draft);
    if (res.incomplete) {
      showToast(res.incomplete);
      return;
    }

    draft.checked = true;
    draft.isCorrect = res.ok;
    draft.note = res.note || '';
    showFullCode = false;

    const isFirst = !seenFirst.has(entry.qId);
    if (isFirst) {
      seenFirst.add(entry.qId);
      if (res.ok) firstTryCorrect += 1;
    }
    if (!res.ok) sessionWrongIds.add(entry.qId);

    if (mode === 'exam') {
      if (res.ok) {
        examCorrectIds.push(entry.qId);
        combo += 1;
      } else {
        examWrongIds.push(entry.qId);
        combo = 0;
      }
      examDetails.push({ q, ok: res.ok });
    } else {
      if (res.ok) {
        combo += 1;
        const gain = 15 + (combo >= 3 ? 5 : 0);
        earnedXp += gain;
        recordWbResult(entry.bank, entry.qId, true, gain);
      } else {
        combo = 0;
        recordWbResult(entry.bank, entry.qId, false, 0);
        queue.push({ qId: entry.qId, bank: entry.bank, retry: true });
      }
    }

    renderQuestion();
  }

  function handleNext() {
    const current = queue.shift();
    if (mode === 'exam' || draft.isCorrect) {
      if (!current.retry || mode === 'exam') solvedCount += 1;
    }
    if (queue.length === 0) {
      finishSession();
      return;
    }
    draft = makeDraft(queue[0]);
    showFullCode = false;
    renderQuestion();
  }

  function onKeyDown(e) {
    if (overlayEl.hidden || finished) return;
    if (e.key === 'Escape') {
      cleanup(true);
      return;
    }
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') {
      if (e.key === 'Enter' && tag === 'INPUT' && !draft.checked) {
        e.preventDefault();
        handleCheck(false);
      }
      return;
    }
    if (e.key === 'Enter') {
      e.preventDefault();
      if (draft.checked) handleNext();
      else handleCheck(false);
      return;
    }
    const entry = queue[0];
    if (!entry || draft.checked) return;
    const q = resolveWbQuestion(entry.qId, entry.bank);
    const num = Number(e.key);
    if (num >= 1 && num <= 5) {
      if (q.kind === 'single' && q.options[num - 1]) {
        draft.picked = q.options[num - 1].key;
        renderQuestion();
      } else if (q.kind === 'judge' && num <= 2) {
        draft.picked = num === 1 ? 'T' : 'F';
        renderQuestion();
      } else if (q.kind === 'multi' && q.options[num - 1]) {
        const k = q.options[num - 1].key;
        if (draft.multi.has(k)) draft.multi.delete(k);
        else draft.multi.add(k);
        renderQuestion();
      }
    }
  }

  function renderQuestion() {
    const entry = queue[0];
    const q = resolveWbQuestion(entry.qId, entry.bank);
    const mod = getModuleById(q.moduleId);
    const st = getWbStore();
    const starred = isWbStarred(q.id);
    const pct = Math.min(100, Math.round((solvedCount / Math.max(1, totalInitial)) * 100));

    if (mode !== 'exam' && !st.unlimitedHearts && st.hearts <= 0 && !draft.checked) {
      overlayEl.innerHTML = `
        <div class="wb-lesson-scroll">
          <div class="wb-celebrate">
            <div class="wb-cel-mascot">${renderMascotSvg('encourage', 92)}</div>
            <h2>红心用完啦，先免费补满再继续！</h2>
            <p class="wb-muted">期末冲刺绝不卡进度：可以一键免费满血，或者开启「无限红心」安心刷题。</p>
            <div class="wb-btn-row wb-center">
              <button type="button" class="duo-btn duo-green" id="wb-refill-go">❤️ 免费补满 5 颗红心</button>
              <button type="button" class="duo-btn duo-blue" id="wb-unlim-go">∞ 开启无限红心</button>
              <button type="button" class="duo-btn duo-ghost" id="wb-exit-hearts">暂回页面</button>
            </div>
          </div>
        </div>`;
      overlayEl.querySelector('#wb-refill-go').onclick = () => { refillWbHearts(); renderQuestion(); };
      overlayEl.querySelector('#wb-unlim-go').onclick = () => { toggleWbUnlimitedHearts(); renderQuestion(); };
      overlayEl.querySelector('#wb-exit-hearts').onclick = () => cleanup(true);
      return;
    }

    const mascotMood = draft.checked ? (draft.isCorrect ? 'happy' : 'encourage') : 'idle';
    let bubbleText = entry.retry
      ? `刚才失手过一次！现在回头再战【${q.coord}】，一次拿下！`
      : q.isVariant
        ? `【变式巩固】换了类名或陷阱（对应 ${q.coord}），检验真理解！`
        : `【${q.coord}】上次错因：「${q.mistake}」，这次稳稳避坑！`;

    if (draft.checked && draft.isCorrect) {
      bubbleText = combo >= 3 ? `🔥 太强了！已经 ${combo} 连击！考场这一分稳拿！` : '干得漂亮！完全避开了上次的坑！';
    } else if (draft.checked && !draft.isCorrect) {
      bubbleText = mode === 'exam'
        ? '没关系，扫一眼精析后继续下一题，保持做题节奏！'
        : '别灰心！我已经把它排到本轮末尾，待会儿再来复仇！';
    }

    const footerClass = draft.checked
      ? (draft.isCorrect ? 'wb-lesson-foot is-ok' : 'wb-lesson-foot is-bad')
      : 'wb-lesson-foot';

    overlayEl.innerHTML = `
      <div class="wb-lesson-top">
        <button type="button" class="icon-circle" id="wb-lesson-close" aria-label="退出本次练习">✕</button>
        <div class="wb-bar-track" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100">
          <div class="wb-bar-fill" style="width:${pct}%"></div>
        </div>
        ${combo >= 2 ? `<span class="wb-tag is-gold">🔥 ${combo}连击</span>` : ''}
        ${
          mode === 'exam'
            ? `<span class="wb-pill-meta is-timer">⏱ <span id="wb-lesson-timer">${formatSec(remainingSec)}</span></span>`
            : `<span class="wb-pill-meta">❤️ ${st.unlimitedHearts ? '∞' : st.hearts}</span>`
        }
      </div>

      <div class="wb-lesson-scroll">
        <div class="wb-lesson-inner">
          <div class="wb-mascot-row">
            <div class="wb-mascot-box">${renderMascotSvg(mascotMood, 60)}</div>
            <div class="wb-bubble">${escapeHtml(bubbleText)}</div>
          </div>

          <div class="wb-tags-row">
            <span class="wb-tag is-blue">${q.coord} · ${q.qType}</span>
            <span class="wb-tag">${mod.short}</span>
            ${q.priority === 'high' ? `<span class="wb-tag is-red">高危复错</span>` : q.priority === 'must' ? `<span class="wb-tag is-gold">必考</span>` : ''}
            ${entry.retry ? `<span class="wb-tag is-red">错题回头练</span>` : ''}
            ${q.isVariant ? `<span class="wb-tag is-gold">变式题</span>` : ''}
            <button type="button" class="duo-btn duo-ghost btn-xs" id="wb-lesson-star" style="margin-left:auto;">
              ${starred ? '★ 已收藏' : '☆ 收藏'}
            </button>
          </div>

          <h2 class="wb-prompt">${escapeHtml(q.title)} — ${escapeHtml(q.prompt)}</h2>

          ${renderBody(q, draft)}

          ${
            draft.checked && q.fullCode
              ? `
            <div class="wb-card" style="margin-top:12px;">
              <div class="wb-card-head">
                <strong>满分完整参考代码（${q.coord}）</strong>
                <div class="wb-btn-row">
                  <button type="button" class="duo-btn duo-ghost btn-xs" id="wb-toggle-code">${showFullCode ? '收起代码' : '展开完整代码'}</button>
                  <button type="button" class="duo-btn duo-ghost btn-xs" id="wb-copy-code">复制代码</button>
                </div>
              </div>
              ${showFullCode ? `<pre class="wb-code"><code>${highlightJava(q.fullCode)}</code></pre>` : ''}
              <p class="wb-muted" style="font-size:0.83rem;margin:6px 0 0;"><strong>踩分点：</strong>${q.rubric.map((r) => escapeHtml(r)).join('；')}</p>
            </div>`
              : ''
          }
        </div>
      </div>

      <div class="kbd-hint-bar" aria-hidden="true"><span><kbd>1</kbd>–<kbd>5</kbd> 选答案</span><span><kbd>Enter</kbd> 检查 / 继续</span><span><kbd>Esc</kbd> 退出</span></div>

      <div class="${footerClass}">
        <div class="wb-lesson-foot-inner">
          ${
            !draft.checked
              ? `
                <button type="button" class="duo-btn duo-ghost btn-sm" id="wb-skip">跳过 / 看答案</button>
                <span class="wb-foot-meta">${escapeHtml(title)} · 剩 ${queue.length} 题</span>
                <button type="button" class="duo-btn duo-accent btn-sm" id="wb-check">检查答案</button>
              `
              : `
                <div class="wb-fb-text">
                  <div class="wb-fb-title">
                    ${
                      draft.isCorrect
                        ? `✓ 回答正确！${mode !== 'exam' ? `<span class="xp-float-badge">+${15 + (combo >= 3 ? 5 : 0)} XP</span>` : ''}`
                        : `✕ 正确答案：${escapeHtml(q.answerText)}${draft.note ? `（${escapeHtml(draft.note)}）` : ''}`
                    }
                  </div>
                  <div class="wb-fb-desc"><strong>考场精析：</strong>${escapeHtml(q.explanation)}</div>
                </div>
                <button type="button" class="duo-btn ${draft.isCorrect ? 'duo-green' : 'duo-coral'} btn-sm" id="wb-continue">
                  ${queue.length <= 1 && (draft.isCorrect || mode === 'exam') ? '完成本轮 →' : '继续 →'}
                </button>
              `
          }
        </div>
      </div>
    `;

    bindEvents(q);
  }

  function renderBody(q, d) {
    const codeHtml = q.code ? `<pre class="wb-code"><code>${highlightJava(q.code)}</code></pre>` : '';

    if (q.kind === 'single') {
      return `
        ${codeHtml}
        <div class="wb-choices" role="radiogroup" aria-label="单选题选项">
          ${q.options.map((o, idx) => {
            let cls = 'wb-choice';
            if (d.checked) {
              if (o.key === q.answer) cls += ' is-ok';
              else if (d.picked === o.key) cls += ' is-bad';
            } else if (d.picked === o.key) {
              cls += ' is-sel';
            }
            return `
              <button type="button" class="${cls}" data-pick="${o.key}" aria-pressed="${d.picked === o.key}" ${d.checked ? 'disabled' : ''}>
                <span class="wb-keycap">${idx + 1}</span>
                <span><strong>${o.key}.</strong> ${escapeHtml(o.text)}</span>
              </button>`;
          }).join('')}
        </div>`;
    }

    if (q.kind === 'judge') {
      const opts = [
        { key: 'T', k: '1', label: '√ 正确' },
        { key: 'F', k: '2', label: '× 错误' },
      ];
      return `
        ${codeHtml}
        <div class="wb-choices" role="radiogroup" aria-label="判断题选项">
          ${opts.map((o) => {
            let cls = 'wb-choice';
            if (d.checked) {
              if (o.key === q.answer) cls += ' is-ok';
              else if (d.picked === o.key) cls += ' is-bad';
            } else if (d.picked === o.key) {
              cls += ' is-sel';
            }
            return `
              <button type="button" class="${cls}" data-pick="${o.key}" aria-pressed="${d.picked === o.key}" ${d.checked ? 'disabled' : ''}>
                <span class="wb-keycap">${o.k}</span>
                <span>${o.label}</span>
              </button>`;
          }).join('')}
        </div>`;
    }

    if (q.kind === 'multi') {
      return `
        ${codeHtml}
        <div class="wb-multi-tip">多选题：点选所有正确项</div>
        <div class="wb-choices">
          ${q.options.map((o, idx) => {
            const sel = d.multi.has(o.key);
            const isAns = q.answer.includes(o.key);
            let cls = 'wb-choice';
            if (d.checked) {
              if (isAns) cls += ' is-ok';
              else if (sel) cls += ' is-bad';
            } else if (sel) {
              cls += ' is-sel';
            }
            return `
              <button type="button" class="${cls}" data-multi="${o.key}" ${d.checked ? 'disabled' : ''}>
                <span class="wb-keycap">${idx + 1}</span>
                <span><strong>${o.key}.</strong> ${escapeHtml(o.text)}</span>
              </button>`;
          }).join('')}
        </div>`;
    }

    if (q.kind === 'read') {
      return `
        ${codeHtml}
        <div class="wb-input-grid">
          ${q.fields.map((f) => `
            <div class="wb-field">
              <label for="wb-rd-${f.id}">${escapeHtml(f.label)}</label>
              <input id="wb-rd-${f.id}" type="text" class="wb-input" data-read="${f.id}" value="${escapeHtml(d.fields[f.id] || '')}" placeholder="${escapeHtml(f.placeholder)}" ${d.checked ? 'disabled' : ''} />
            </div>`).join('')}
        </div>
        ${
          q.extraChoice
            ? `
          <div class="wb-subcard">
            <div class="wb-subcard-title">${escapeHtml(q.extraChoice.label)}</div>
            <div class="wb-choices" style="margin-bottom:0">
              ${q.extraChoice.options.map((o) => {
                let cls = 'wb-choice';
                if (d.checked && o.key === q.extraChoice.answer) cls += ' is-ok';
                else if (d.checked && d.extraPick === o.key) cls += ' is-bad';
                else if (!d.checked && d.extraPick === o.key) cls += ' is-sel';
                return `
                  <button type="button" class="${cls}" data-extra="${o.key}" ${d.checked ? 'disabled' : ''}>
                    <span class="wb-keycap">${o.key}</span>
                    <span>${escapeHtml(o.text)}</span>
                  </button>`;
              }).join('')}
            </div>
          </div>`
            : ''
        }`;
    }

    if (q.kind === 'fill' || q.kind === 'code') {
      const map = Object.fromEntries(q.blanks.map((b) => [b.id, b]));
      const rows = q.templateLines.map((ln, i) => {
        const safe = escapeHtml(ln).replace(/\{\{(b\d+)\}\}/g, (_, bid) => {
          const b = map[bid];
          const val = d.blanks[bid] || '';
          let stCls = '';
          if (d.checked) {
            const ok = b.answers.some((a) => normalizeAnswer(a) === normalizeAnswer(val));
            stCls = ok ? 'is-ok' : 'is-bad';
          }
          const w = Math.max(13, Math.min(40, (b.answers[0]?.length || 14) + 3));
          return `<input type="text" class="wb-blank-inp ${stCls}" style="width:${w}ch" data-blank="${bid}" value="${escapeHtml(val)}" placeholder="${escapeHtml(b.label)}" ${d.checked ? 'disabled' : ''} />`;
        });
        return `<div class="wb-code-row"><span class="wb-code-ln">${i + 1}</span><span>${safe}</span></div>`;
      }).join('');

      const wordBox = !d.checked && q.wordBank
        ? `
        <div class="wb-wordbank">
          <div class="wb-wordbank-title">词条拼装：点击下方词条填入当前空位（亦可直接在代码框手打）</div>
          <div class="wb-word-tiles">
            ${q.wordBank.map((w) => `<button type="button" class="wb-word-tile" data-chip="${escapeHtml(w)}">${escapeHtml(w)}</button>`).join('')}
          </div>
        </div>`
        : '';

      return `<div class="wb-code">${rows}</div>${wordBox}`;
    }

    if (q.kind === 'fix') {
      const rows = q.codeLines.map((ln, i) => `<div class="wb-code-row"><span class="wb-code-ln">${i + 1}</span><span>${escapeHtml(ln)}</span></div>`).join('');
      return `
        <div class="wb-code">${rows}</div>
        ${q.bugs.map((bug, bIdx) => `
          <div class="wb-subcard">
            <div class="wb-subcard-title">${escapeHtml(bug.label)}</div>
            <div class="wb-choices" style="margin-bottom:0">
              ${bug.options.map((opt, oIdx) => {
                let cls = 'wb-choice';
                if (d.checked && oIdx === bug.answer) cls += ' is-ok';
                else if (d.checked && d.bugPicks[bIdx] === oIdx) cls += ' is-bad';
                else if (!d.checked && d.bugPicks[bIdx] === oIdx) cls += ' is-sel';
                return `
                  <button type="button" class="${cls}" data-bug="${bIdx}" data-opt="${oIdx}" ${d.checked ? 'disabled' : ''}>
                    <span class="wb-keycap">${String.fromCharCode(65 + oIdx)}</span>
                    <code>${escapeHtml(opt)}</code>
                  </button>`;
              }).join('')}
            </div>
          </div>`).join('')}`;
    }

    if (q.kind === 'short') {
      return `
        <div class="wb-field" style="margin-bottom:12px;">
          <label for="wb-short-ta">先默写 5 个要点（选填），再点亮你已答出的踩分卡片：</label>
          <textarea id="wb-short-ta" class="wb-textarea" placeholder="1. 继承与实现... 2. 构造方法... 3. 成员变量... 4. 成员方法... 5. 设计语义..." ${d.checked ? 'disabled' : ''}>${escapeHtml(d.shortText)}</textarea>
        </div>
        <div class="wb-choices">
          ${q.rubric.map((r, i) => {
            const hit = d.rubricChecked.has(i);
            return `
              <button type="button" class="wb-choice ${hit ? 'is-sel' : ''}" data-rubric="${i}" ${d.checked ? 'disabled' : ''}>
                <span class="wb-keycap">${hit ? '✓' : i + 1}</span>
                <span>${escapeHtml(r)}</span>
              </button>`;
          }).join('')}
        </div>`;
    }

    return '';
  }

  function bindEvents(q) {
    overlayEl.querySelector('#wb-lesson-close').onclick = () => cleanup(true);
    overlayEl.querySelector('#wb-lesson-star').onclick = () => {
      const now = toggleWbStar(q.id);
      showToast(now ? '★ 已加入收藏' : '已取消收藏');
      renderQuestion();
    };

    const toggleCode = overlayEl.querySelector('#wb-toggle-code');
    if (toggleCode) toggleCode.onclick = () => { showFullCode = !showFullCode; renderQuestion(); };

    const copyBtn = overlayEl.querySelector('#wb-copy-code');
    if (copyBtn && q.fullCode) copyBtn.onclick = () => copyText(q.fullCode, '参考代码已复制！');

    const checkBtn = overlayEl.querySelector('#wb-check');
    if (checkBtn) checkBtn.onclick = () => handleCheck(false);

    const skipBtn = overlayEl.querySelector('#wb-skip');
    if (skipBtn) skipBtn.onclick = () => handleCheck(true);

    const contBtn = overlayEl.querySelector('#wb-continue');
    if (contBtn) contBtn.onclick = handleNext;

    if (draft.checked) return;

    overlayEl.querySelectorAll('[data-pick]').forEach((b) => {
      b.onclick = () => { draft.picked = b.dataset.pick; renderQuestion(); };
    });
    overlayEl.querySelectorAll('[data-multi]').forEach((b) => {
      b.onclick = () => {
        const k = b.dataset.multi;
        if (draft.multi.has(k)) draft.multi.delete(k);
        else draft.multi.add(k);
        renderQuestion();
      };
    });
    overlayEl.querySelectorAll('[data-read]').forEach((inp) => {
      inp.oninput = () => { draft.fields[inp.dataset.read] = inp.value; };
    });
    overlayEl.querySelectorAll('[data-extra]').forEach((b) => {
      b.onclick = () => { draft.extraPick = b.dataset.extra; renderQuestion(); };
    });
    overlayEl.querySelectorAll('[data-blank]').forEach((inp) => {
      inp.onfocus = () => { draft.focusedBlank = inp.dataset.blank; };
      inp.oninput = () => { draft.blanks[inp.dataset.blank] = inp.value; };
    });
    overlayEl.querySelectorAll('[data-chip]').forEach((chip) => {
      chip.onclick = () => {
        const blanks = q.blanks;
        let target = draft.focusedBlank;
        if (!target || !blanks.some((b) => b.id === target)) {
          const empty = blanks.find((b) => !(draft.blanks[b.id] || '').trim());
          target = empty ? empty.id : blanks[0].id;
        }
        draft.blanks[target] = chip.dataset.chip;
        const nextEmpty = blanks.find((b) => b.id !== target && !(draft.blanks[b.id] || '').trim());
        draft.focusedBlank = nextEmpty ? nextEmpty.id : target;
        renderQuestion();
      };
    });
    overlayEl.querySelectorAll('[data-bug]').forEach((b) => {
      b.onclick = () => { draft.bugPicks[Number(b.dataset.bug)] = Number(b.dataset.opt); renderQuestion(); };
    });
    const ta = overlayEl.querySelector('#wb-short-ta');
    if (ta) ta.oninput = () => { draft.shortText = ta.value; };
    overlayEl.querySelectorAll('[data-rubric]').forEach((b) => {
      b.onclick = () => {
        const i = Number(b.dataset.rubric);
        if (draft.rubricChecked.has(i)) draft.rubricChecked.delete(i);
        else draft.rubricChecked.add(i);
        renderQuestion();
      };
    });
  }

  function renderComplete(elapsedSec, accuracy) {
    const retryIds = [...sessionWrongIds];
    const examReview = mode === 'exam' && examDetails.length
      ? `
      <div class="wb-card" style="max-width:740px;margin:20px auto 0;text-align:left;">
        <div class="wb-card-head"><strong>自测逐题复盘（做错题已自动同步到「错题强化」）</strong></div>
        <div class="wb-table-wrap">
          <table class="wb-table">
            <thead><tr><th>原题位置</th><th>考点</th><th>结果</th><th>参考答案</th></tr></thead>
            <tbody>
              ${examDetails.map((d) => `
                <tr>
                  <td data-label="原题位置" class="wb-mono">${d.q.coord}</td>
                  <td data-label="考点">${escapeHtml(d.q.title)}</td>
                  <td data-label="结果"><span class="wb-tag ${d.ok ? 'is-green' : 'is-red'}">${d.ok ? '✓ 正确' : '✕ 做错'}</span></td>
                  <td data-label="参考答案" class="wb-muted">${escapeHtml(d.q.answerText)}</td>
                </tr>`).join('')}
            </tbody>
          </table>
        </div>
      </div>`
      : '';

    overlayEl.innerHTML = `
      <div class="wb-lesson-scroll">
        <div class="wb-celebrate">
          <div class="wb-cel-mascot hero-mascot bounce">${renderMascotSvg('celebrate', 108)}</div>
          <h2 class="wb-cel-title">${mode === 'exam' ? '模拟自测交卷完成！' : '关卡圆满通关！'}</h2>
          <p class="wb-muted">${escapeHtml(title)}</p>
          <div class="cel-stats" style="margin:20px auto 24px;">
            <div class="cs-box gold"><b>+${earnedXp}</b><span>获得 XP</span></div>
            <div class="cs-box green"><b>${accuracy}%</b><span>首答正确率</span></div>
            <div class="cs-box blue"><b>${formatSec(elapsedSec)}</b><span>用时</span></div>
          </div>
          <div class="wb-btn-row wb-center">
            ${retryIds.length ? `<button type="button" class="duo-btn duo-coral" id="wb-retry-wrong">再来一轮错题（${retryIds.length} 题）</button>` : ''}
            <button type="button" class="duo-btn duo-accent" id="wb-done-btn" style="min-width:180px;">继续前进 →</button>
          </div>
        </div>
        ${examReview}
      </div>`;

    overlayEl.querySelector('#wb-done-btn').onclick = () => cleanup(true);
    const retryBtn = overlayEl.querySelector('#wb-retry-wrong');
    if (retryBtn) {
      retryBtn.onclick = () => {
        cleanup(false);
        startWbLesson({
          title: `错题再战（${retryIds.length} 题）`,
          bank,
          qIds: retryIds,
          mode: 'mistake',
          onClose,
        });
      };
    }
  }

  overlayEl.hidden = false;
  document.body.classList.add('wb-lock-scroll');
  document.addEventListener('keydown', onKeyDown);
  renderQuestion();
}
