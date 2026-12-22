// ============================================================================
// view-cheat.js — 三科通用考前 10 分钟急救卡（可打印 / 另存 PDF）
// ============================================================================
import { getSubject, escapeHtml } from './core.js';

export function renderCheat(main) {
  const { meta, cards } = getSubject().cheat;
  main.innerHTML = `
  <div class="view-fade cheat">
    <section class="page-banner cheat-banner">
      <div class="banner-kicker">${escapeHtml(meta.kicker)}</div>
      <h1>${escapeHtml(meta.title)}</h1>
      <p class="banner-desc">${escapeHtml(meta.desc)}</p>
      <div class="banner-actions"><button type="button" class="btn banner-btn-light" id="print-cheat-btn">打印 / 另存为 PDF</button></div>
    </section>
    <div class="cheat-masonry">
      ${cards.map(([title, cls, tag, items]) => `
        <section class="card cheat-card">
          <h3><span>${escapeHtml(title)}</span><span class="tag ${cls}">${escapeHtml(tag)}</span></h3>
          <ul class="cheat-list">${items.map(i => `<li>${i}</li>`).join('')}</ul>
        </section>`).join('')}
    </div>
  </div>`;
  main.querySelector('#print-cheat-btn').addEventListener('click', () => window.print());
}
