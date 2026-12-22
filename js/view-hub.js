// ============================================================================
// view-hub.js — 首页：继续学习 · 今日任务 · 提醒 · 章节进度
// ============================================================================
import {
  CHAPTERS, ANNOTATED_LABS, CODING_TEMPLATES, QUIZ_QUESTIONS, state, overallStats, getDaily, DAILY_GOAL,
  chapterProgress, isSecMastered, describeLast, escapeHtml, ring, hashOf
} from './core.js';

export function renderHub(main) {
  const s = overallStats();
  const d = getDaily();
  const cont = describeLast();

  const task = (label, cur, goal, href) => {
    const done = cur >= goal;
    return `<a class="task ${done ? 'done' : ''}" href="${href}">
      <span class="task-check">${done ? '✓' : ''}</span>
      <span class="task-body"><b>${label}</b><span class="task-bar"><i style="width:${Math.min(100, (cur / goal) * 100)}%"></i></span></span>
      <span class="task-num">${Math.min(cur, goal)}/${goal}</span>
    </a>`;
  };

  main.innerHTML = `
  <div class="view-fade hub">
    <section class="hub-hero">
      <div class="hub-hero-text">
        <div class="banner-kicker">JAVA 期末复习 · 讲 → 练 → 默 → 复习</div>
        <h1>Java 拾光手账</h1>
        <p>每一步都有“过关标准”，学完不是打个勾，而是真的会写、会算、会答。</p>
      </div>
      <div class="progress-ring-wrap hub-ring">${ring(s.pct, 92, 9)}<div class="progress-ring-text">${s.pct}%<span class="progress-ring-sub">总掌握</span></div></div>
      <a class="continue-cta" href="${cont.hash}">
        <span class="cc-label">${cont.fresh ? '开始学习' : '继续学习'} · ${cont.kind}</span>
        <span class="cc-title">${escapeHtml(cont.title)}</span>
        <span class="cc-go" aria-hidden="true">›</span>
      </a>
    </section>

    <div class="hub-cols">
      <section class="card card-pad today-card" aria-label="今日任务">
        <div class="today-head"><h2>今日任务</h2><span>${[d.learn >= DAILY_GOAL.learn, d.qs >= DAILY_GOAL.qs, d.cards >= DAILY_GOAL.cards].filter(Boolean).length}/3 完成</span></div>
        ${task('真正掌握 1 个知识点', d.learn, DAILY_GOAL.learn, '#chapters')}
        ${task('做 10 道题', d.qs, DAILY_GOAL.qs, '#quiz')}
        ${task('复习 10 张闪卡', d.cards, DAILY_GOAL.cards, '#quiz:flash')}
        <div class="remind-row">
          ${s.due ? `<a class="remind" href="#quiz:flash"><b>${s.due}</b> 张闪卡到期</a>` : ''}
          ${s.mistakes ? `<a class="remind bad" href="#quiz:review"><b>${s.mistakes}</b> 道错题待清零</a>` : ''}
          ${!s.due && !s.mistakes ? '<span class="remind none">暂无待办提醒</span>' : ''}
        </div>
      </section>

      <section class="card card-pad loop-card" aria-label="学习闭环">
        <h2>怎样算“学会”</h2>
        <ol class="loop">
          <li><b>讲</b><span>读口诀与讲解</span></li>
          <li><b>练</b><span>随堂题答对</span></li>
          <li><b>默</b><span>闭卷回想 / 亲手敲出代码</span></li>
          <li><b>复习</b><span>错题连对 2 次、闪卡间隔复习</span></li>
        </ol>
        <p class="loop-note">没有“手动打卡”：只有通过自测，进度才会增加。</p>
      </section>
    </div>

    <div class="section-head"><h2>8 章精讲</h2><p>点击进入本章第一个未掌握的小节</p></div>
    <div class="ch-grid">
      ${CHAPTERS.map(ch => {
        const p = chapterProgress(ch);
        const target = ch.sections.find(x => !isSecMastered(x.id)) || ch.sections[0];
        return `<a class="ch-tile ${p.done === p.total ? 'full' : ''}" href="${hashOf('chapters', target.id)}">
          <span class="ch-no">${ch.num.replace('CHAPTER ', '')}</span>
          <b>${escapeHtml(ch.shortTitle)}</b>
          <span class="ch-bar"><i style="width:${(p.done / p.total) * 100}%"></i></span>
          <small>${p.done === p.total ? '本章已掌握 ✓' : `${p.done}/${p.total} 已掌握`}</small>
        </a>`;
      }).join('')}
    </div>

    <div class="section-head"><h2>更多练习场</h2></div>
    <div class="entry-grid">
      <a class="entry" href="#labs"><b>手绘批注馆</b><span>${s.labM}/${s.labT} 篇吃透</span><small>读批注 · 默写 · 手算追踪</small></a>
      <a class="entry" href="#templates"><b>万能骨架</b><span>${s.tplM}/${s.tplT} 套掌握</span><small>编程大题默写</small></a>
      <a class="entry" href="#quiz"><b>题库</b><span>${s.qOk}/${QUIZ_QUESTIONS.length} 题做对</span><small>含错题重练、模考</small></a>
      <a class="entry" href="#playground"><b>互动实验室</b><span>5 个模拟器</span><small>JVM 内存 · Scanner · 权限</small></a>
      <a class="entry entry-wide" href="#cheatsheet"><b>考前 10 分钟急救卡</b><span>失分率最高的 6 张速查卡</span></a>
    </div>
  </div>`;
  void ANNOTATED_LABS; void CODING_TEMPLATES; void state;
}
