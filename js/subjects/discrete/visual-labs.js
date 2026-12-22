// ============================================================================
// subjects/discrete/visual-labs.js — 离散数学 8 个独立极简互动可视化实验室
// 1. 真值表与主范式  2. 集合文氏图与容斥  3. 二元关系矩阵与闭包  4. 偏序整除哈斯图
// 5. 哈夫曼最优树    6. 图论欧拉与平面    7. Kruskal树与图着色   8. 扩展欧几里得与RSA
// ============================================================================
import { hashOf, escapeHtml } from '../../core.js';

export const SIM_LIST = [
  { id: 'truth',    icon: '⚖️', tone: 'p-blue',  tag: '第1~2章',   title: '真值表与主范式生成器',   short: '实时算真值表、极小/极大项下标，一步双出 PDNF & PCNF' },
  { id: 'venn',     icon: '🫧', tone: 'p-green', tag: '第6章',     title: '集合文氏图与容斥实验室', short: '点选交并差对称差实时高亮文氏图，动态算三圆容斥分块' },
  { id: 'relation', icon: '🕸️', tone: 'p-gold',  tag: '第7章',     title: '二元关系矩阵与闭包仪',   short: '手点 4×4 矩阵看有向图，秒检五大性质与 Warshall 闭包' },
  { id: 'hasse',    icon: '🏔️', tone: 'p-coral', tag: '第7/11章',  title: '偏序整除哈斯图探险仪',   short: '点选子集 B 实时算 8 特殊元素，顺手判定布尔代数' },
  { id: 'huffman',  icon: '🌳', tone: 'p-green', tag: '第16章',    title: '哈夫曼最优二元树构建',   short: '自定义权值生成 SVG 树、前缀编码与双法验算 WPL' },
  { id: 'graph',    icon: '🧭', tone: 'p-blue',  tag: '第14~17章', title: '图论欧拉与平面体检仪',   short: 'K₅ / K₃,₃ / Q₃ / 蝴蝶结图：握手、欧拉、色数与平面检验' },
  { id: 'mst',      icon: '🎨', tone: 'p-gold',  tag: '第16/18章', title: '最小生成树与图着色台',   short: '步进 Kruskal 避圈选边 + 亲手给二部图/排考图点着色' },
  { id: 'mod',      icon: '🔐', tone: 'p-coral', tag: '第19章',    title: '扩展欧几里得与 RSA 工坊', short: '步进辗转相除求模逆元，亲手体验 RSA 加密与解密' }
];

export function getSimMeta(id) { return SIM_LIST.find(s => s.id === id) || null; }
export function stopSimAnim() {}

// 各实验独立状态
let truthIdx = 0;
let vennMode = 'ops';
let vennOp = 'xor';
let vennIncIdx = 0;
let relMat = [
  [0, 1, 0, 0],
  [0, 0, 1, 0],
  [0, 0, 0, 1],
  [0, 0, 0, 0]
];
let hasseN = 12;
let hasseSub = new Set([2, 3, 6]);
let huffInput = '2, 3, 5, 7, 11';
let graphKey = 'K5';
let mstMode = 'kruskal';
let mstStep = 0;
let colorKey = 'exam';
let nodeColors = [0, 0, 0, 0, 0];
let modMode = 'egcd';
let modA = 7, modM = 26;
let rsaPreset = 0, rsaMsg = 9;

export function renderPlaygroundHub(container) {
  container.innerHTML = `
    <div class="sim-hub-wrap view-fade">
      <p class="sim-hub-lead">把集合文氏图、关系闭包、哈斯图、哈夫曼树、Kruskal 最小生成树、图着色与 RSA 做成“点得动、看得见”的 8 个独立小实验。</p>
      <div class="practice-cards">
        ${SIM_LIST.map(s => `
          <a class="p-card ${s.tone}" href="${hashOf('playground', s.id)}" data-enter>
            <span class="p-ico">${s.icon}</span>
            <span class="p-mid">
              <strong>${escapeHtml(s.title)}</strong>
              <small>${escapeHtml(s.short)}</small>
            </span>
            <span class="p-pill">${escapeHtml(s.tag)} ›</span>
          </a>`).join('')}
      </div>
    </div>`;
}

export function renderSingleSim(container, simId) {
  const idx = SIM_LIST.findIndex(s => s.id === simId);
  const next = SIM_LIST[(idx + 1) % SIM_LIST.length];

  container.innerHTML = `
    <div class="sim-solo-wrap view-fade">
      <div id="sim-stage" class="sim-solo-stage"></div>
      <div class="sim-solo-foot">
        <a class="duo-btn duo-ghost btn-sm" href="#playground" data-back="#playground">‹ 全部实验</a>
        <a class="duo-btn duo-blue btn-sm" href="${hashOf('playground', next.id)}" data-replace>下一个：${escapeHtml(next.title)} ›</a>
      </div>
    </div>`;

  const stage = container.querySelector('#sim-stage');
  if (simId === 'truth') renderTruthSim(stage);
  else if (simId === 'venn') renderVennSim(stage);
  else if (simId === 'relation') renderRelationSim(stage);
  else if (simId === 'hasse') renderHasseSim(stage);
  else if (simId === 'huffman') renderHuffmanSim(stage);
  else if (simId === 'graph') renderGraphSim(stage);
  else if (simId === 'mst') renderMstColorSim(stage);
  else if (simId === 'mod') renderModSim(stage);
}

// ============================================================================
// 1. 真值表与主范式生成器
// ============================================================================
const TRUTH_FORMULAS = [
  { label: '(p → q) ∧ r', vars: ['p', 'q', 'r'], fn: (p, q, r) => ((!p || q) && r) ? 1 : 0 },
  { label: '(p ∨ q) → r', vars: ['p', 'q', 'r'], fn: (p, q, r) => (!(p || q) || r) ? 1 : 0 },
  { label: 'p → (q → r)', vars: ['p', 'q', 'r'], fn: (p, q, r) => (!p || !q || r) ? 1 : 0 },
  { label: '¬(p ↔ q)', vars: ['p', 'q'], fn: (p, q) => (p !== q) ? 1 : 0 },
  { label: '(p → q) ↔ (¬q → ¬p)', vars: ['p', 'q'], fn: (p, q) => ((!p || q) === (q || !p)) ? 1 : 0 },
  { label: '(p → q) ∧ (p ∧ ¬q)', vars: ['p', 'q'], fn: (p, q) => ((!p || q) && (p && !q)) ? 1 : 0 }
];

function renderTruthSim(stage) {
  const f = TRUTH_FORMULAS[truthIdx];
  const n = f.vars.length;
  const total = 1 << n;
  const rows = [];
  const tIdx = [], fIdx = [];
  for (let i = 0; i < total; i++) {
    const bits = [];
    for (let b = n - 1; b >= 0; b--) bits.push((i >> b) & 1);
    const val = f.fn(...bits);
    if (val) tIdx.push(i); else fIdx.push(i);
    rows.push({ i, bits, val });
  }
  const kind = tIdx.length === total ? '重言式（永真式）' : tIdx.length === 0 ? '矛盾式（永假式）' : '非重言可满足式';
  const pdnf = tIdx.length ? `∑(${tIdx.join(', ')}) = ` + tIdx.map(i => `m${i}`).join(' ∨ ') : '0（永假，无极小项）';
  const pcnf = fIdx.length ? `∏(${fIdx.join(', ')}) = ` + fIdx.map(i => `M${i}`).join(' ∧ ') : '1（永真，无极大项）';

  stage.innerHTML = `
    <div class="sim-presets">
      ${TRUTH_FORMULAS.map((it, k) => `<button type="button" class="mini-pill-btn ${k === truthIdx ? 'on' : ''}" data-ti="${k}">${escapeHtml(it.label)}</button>`).join('')}
    </div>
    <div class="table-wrap">
      <table class="ref-table rtable-matrix">
        <thead><tr><th>编号</th>${f.vars.map(v => `<th>${v}</th>`).join('')}<th>${escapeHtml(f.label)}</th><th>对应项</th></tr></thead>
        <tbody>
          ${rows.map(r => `<tr>
            <td><code>${r.i}</code></td>
            ${r.bits.map(b => `<td>${b}</td>`).join('')}
            <td><strong style="color:${r.val ? 'var(--green-text)' : 'var(--coral-text)'}">${r.val}</strong></td>
            <td><code>${r.val ? `m${r.i} (成真)` : `M${r.i} (成假)`}</code></td>
          </tr>`).join('')}
        </tbody>
      </table>
    </div>
    <div class="callout ${tIdx.length === total ? 'callout-teal' : tIdx.length === 0 ? 'callout-red' : 'callout-indigo'}" style="margin:0">
      <span class="callout-title">公式类型：${kind}</span>
      <strong>主析取 (PDNF)</strong>：<code>${pdnf}</code><br/>
      <strong>主合取 (PCNF)</strong>：<code>${pcnf}</code>
    </div>`;

  stage.querySelectorAll('[data-ti]').forEach(b => { b.onclick = () => { truthIdx = Number(b.dataset.ti); renderTruthSim(stage); }; });
}

// ============================================================================
// 2. 二元关系矩阵、有向图与闭包检测仪
// ============================================================================
function analyzeRel(M) {
  const n = 4;
  let refl = true, irrefl = true, sym = true, antisym = true, trans = true;
  for (let i = 0; i < n; i++) {
    if (!M[i][i]) refl = false;
    if (M[i][i]) irrefl = false;
    for (let j = 0; j < n; j++) {
      if (M[i][j] !== M[j][i]) sym = false;
      if (i !== j && M[i][j] && M[j][i]) antisym = false;
      if (M[i][j]) {
        for (let k = 0; k < n; k++) if (M[j][k] && !M[i][k]) trans = false;
      }
    }
  }
  return { refl, irrefl, sym, antisym, trans, isEq: refl && sym && trans, isPoset: refl && antisym && trans };
}

function warshall(M) {
  const R = M.map(r => r.slice());
  for (let k = 0; k < 4; k++)
    for (let i = 0; i < 4; i++)
      if (R[i][k]) for (let j = 0; j < 4; j++) R[i][j] = R[i][j] || R[k][j];
  return R;
}

function renderRelationSim(stage) {
  const st = analyzeRel(relMat);
  const pos = [[85, 42], [255, 42], [255, 148], [85, 148]];
  const edges = [];
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 4; j++) {
      if (!relMat[i][j]) continue;
      if (i === j) {
        const [cx, cy] = pos[i];
        const dx = cx < 170 ? -22 : 22, dy = cy < 95 ? -18 : 18;
        edges.push(`<circle cx="${cx + dx * 0.65}" cy="${cy + dy * 0.65}" r="14" fill="none" stroke="#FFC800" stroke-width="2.2"/>`);
      } else {
        const [x1, y1] = pos[i], [x2, y2] = pos[j];
        const ang = Math.atan2(y2 - y1, x2 - x1);
        const bidir = relMat[j][i];
        const off = bidir ? 7 : 0;
        const nx = -Math.sin(ang) * off, ny = Math.cos(ang) * off;
        const sx = x1 + Math.cos(ang) * 18 + nx, sy = y1 + Math.sin(ang) * 18 + ny;
        const ex = x2 - Math.cos(ang) * 20 + nx, ey = y2 - Math.sin(ang) * 20 + ny;
        edges.push(`<line x1="${sx.toFixed(1)}" y1="${sy.toFixed(1)}" x2="${ex.toFixed(1)}" y2="${ey.toFixed(1)}" stroke="#5CCBFF" stroke-width="2.3" marker-end="url(#dm-arr)"/>`);
      }
    }
  }

  const badge = (ok, txt) => `<span class="tag ${ok ? 'tag-green' : 'tag-soft'}">${ok ? '✓' : '×'} ${txt}</span>`;

  stage.innerHTML = `
    <div class="sim-presets">
      <button type="button" class="mini-pill-btn" data-rp="chain">链 1→2→3→4</button>
      <button type="button" class="mini-pill-btn" data-rp="id">恒等 I_A</button>
      <button type="button" class="mini-pill-btn" data-rp="empty">空关系 ∅</button>
      <button type="button" class="mini-pill-btn" data-rp="cycle">圈 1→2→3→1</button>
    </div>

    <div class="bite-card sim-box">
      <div class="sim-label">点击 0 / 1 矩阵任意格子切换关系边，下方实时更新有向图与 5 性质</div>
      <div class="dm-rel-flex">
        <div class="dm-mat-grid">
          <span class="dm-mh"></span>${[1, 2, 3, 4].map(n => `<span class="dm-mh">${n}</span>`).join('')}
          ${relMat.map((row, i) => `<span class="dm-mh">${i + 1}</span>` + row.map((v, j) =>
            `<button type="button" class="dm-mcell ${v ? 'on' : ''}" data-ri="${i}" data-rj="${j}">${v}</button>`).join('')).join('')}
        </div>
        <div class="phy-canvas-wrap" style="margin:0;flex:1;min-width:220px;">
          <svg viewBox="0 0 340 190" aria-label="二元关系有向图">
            <defs><marker id="dm-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 1L10 5L0 9z" fill="#5CCBFF"/></marker></defs>
            <rect width="340" height="190" fill="#0F1A22"/>
            ${edges.join('')}
            ${pos.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="16" fill="#58CC02" stroke="#FFF" stroke-width="2"/><text x="${x}" y="${y + 5}" text-anchor="middle" fill="#FFF" font-weight="900" font-size="13">${i + 1}</text>`).join('')}
          </svg>
        </div>
      </div>
    </div>

    <div class="sim-presets">
      <button type="button" class="duo-btn duo-ghost btn-sm" data-cl="r">求自反 r(R)</button>
      <button type="button" class="duo-btn duo-ghost btn-sm" data-cl="s">求对称 s(R)</button>
      <button type="button" class="duo-btn duo-blue btn-sm" data-cl="t">Warshall t(R)</button>
      <button type="button" class="duo-btn duo-green btn-sm" data-cl="tsr">最小等价 tsr(R)</button>
    </div>

    <div class="callout ${st.isEq || st.isPoset ? 'callout-teal' : 'callout-indigo'}" style="margin:0">
      <span class="callout-title">实时判定：${st.isEq && st.isPoset ? '既是等价关系又是偏序关系！' : st.isEq ? '✓ 等价关系（自反+对称+传递）' : st.isPoset ? '✓ 偏序关系（自反+反对称+传递）' : '普通二元关系'}</span>
      <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:6px;">
        ${badge(st.refl, '自反')}${badge(st.irrefl, '反自反')}${badge(st.sym, '对称')}${badge(st.antisym, '反对称')}${badge(st.trans, '传递')}
      </div>
    </div>`;

  stage.querySelectorAll('[data-ri]').forEach(b => {
    b.onclick = () => { const i = +b.dataset.ri, j = +b.dataset.rj; relMat[i][j] = relMat[i][j] ? 0 : 1; renderRelationSim(stage); };
  });
  stage.querySelectorAll('[data-rp]').forEach(b => {
    b.onclick = () => {
      const k = b.dataset.rp;
      if (k === 'chain') relMat = [[0,1,0,0],[0,0,1,0],[0,0,0,1],[0,0,0,0]];
      else if (k === 'id') relMat = [[1,0,0,0],[0,1,0,0],[0,0,1,0],[0,0,0,1]];
      else if (k === 'empty') relMat = [[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0]];
      else relMat = [[0,1,0,0],[0,0,1,0],[1,0,0,0],[0,0,0,0]];
      renderRelationSim(stage);
    };
  });
  stage.querySelectorAll('[data-cl]').forEach(b => {
    b.onclick = () => {
      const op = b.dataset.cl;
      if (op === 'r' || op === 'tsr') for (let i = 0; i < 4; i++) relMat[i][i] = 1;
      if (op === 's' || op === 'tsr') {
        for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if (relMat[i][j]) relMat[j][i] = 1;
      }
      if (op === 't' || op === 'tsr') relMat = warshall(relMat);
      renderRelationSim(stage);
    };
  });
}

// ============================================================================
// 3. 偏序整除哈斯图探险仪
// ============================================================================
function divisors(n) {
  const d = [];
  for (let i = 1; i <= n; i++) if (n % i === 0) d.push(i);
  return d;
}
function isSquareFree(n) {
  for (let p = 2; p * p <= n; p++) if (n % (p * p) === 0) return false;
  return true;
}

function renderHasseSim(stage) {
  const A = divisors(hasseN);
  // Keep valid subset elements
  const B = [...hasseSub].filter(x => A.includes(x)).sort((a, b) => a - b);
  if (!B.length) { hasseSub = new Set([A[1] || A[0]]); B.push(A[1] || A[0]); }

  // Cover edges (direct divisibility with no intermediate divisor)
  const covers = [];
  for (const u of A) {
    for (const v of A) {
      if (u < v && v % u === 0) {
        const mid = A.some(w => w > u && w < v && w % u === 0 && v % w === 0);
        if (!mid) covers.push([u, v]);
      }
    }
  }
  // Rank by prime-factor multiplicity
  const rankOf = (x) => {
    let r = 0, t = x;
    for (let p = 2; p * p <= t; p++) while (t % p === 0) { r++; t /= p; }
    if (t > 1) r++;
    return r;
  };
  const levels = {};
  let maxRank = 0;
  A.forEach(x => { const r = rankOf(x); maxRank = Math.max(maxRank, r); (levels[r] = levels[r] || []).push(x); });
  const W = 360, H = 220;
  const coords = {};
  Object.entries(levels).forEach(([rk, arr]) => {
    const y = H - 28 - (Number(rk) / Math.max(1, maxRank)) * (H - 56);
    arr.forEach((val, idx) => {
      const x = ((idx + 1) / (arr.length + 1)) * (W - 40) + 20;
      coords[val] = [x, y];
    });
  });

  // Compute 8 special elements of B in A
  const maximal = B.filter(x => !B.some(y => y !== x && y % x === 0));
  const minimal = B.filter(x => !B.some(y => y !== x && x % y === 0));
  const greatest = B.find(x => B.every(y => x % y === 0));
  const least = B.find(x => B.every(y => y % x === 0));
  const uppers = A.filter(a => B.every(b => a % b === 0));
  const lowers = A.filter(a => B.every(b => b % a === 0));
  const lub = uppers.find(u => uppers.every(u2 => u2 % u === 0));
  const glb = lowers.find(l => lowers.every(l2 => l % l2 === 0));
  const isBool = isSquareFree(hasseN);

  stage.innerHTML = `
    <div class="sim-presets">
      ${[6, 8, 12, 18, 24, 30].map(n => `<button type="button" class="mini-pill-btn ${hasseN === n ? 'on' : ''}" data-hn="${n}">D${n} (${divisors(n).length}元)</button>`).join('')}
    </div>

    <div class="bite-card sim-box">
      <div class="sim-label">点击哈斯图中的圆圈，勾选/取消子集 B = {${B.join(', ')}}（金色 = 选中）</div>
      <div class="phy-canvas-wrap" style="margin:0">
        <svg viewBox="0 0 ${W} ${H}" aria-label="整除偏序哈斯图">
          <rect width="${W}" height="${H}" fill="#0F1A22"/>
          ${covers.map(([u, v]) => `<line x1="${coords[u][0]}" y1="${coords[u][1]}" x2="${coords[v][0]}" y2="${coords[v][1]}" stroke="#5CCBFF" stroke-width="2.2"/>`).join('')}
          ${A.map(x => {
            const [cx, cy] = coords[x];
            const sel = B.includes(x);
            return `<g class="dm-hnode" data-hx="${x}" style="cursor:pointer">
              <circle cx="${cx}" cy="${cy}" r="16" fill="${sel ? '#FFC800' : '#1E313E'}" stroke="${sel ? '#FFF' : '#5CCBFF'}" stroke-width="2.4"/>
              <text x="${cx}" y="${cy + 5}" text-anchor="middle" fill="${sel ? '#18252E' : '#FFF'}" font-weight="900" font-size="12">${x}</text>
            </g>`;
          }).join('')}
        </svg>
      </div>
    </div>

    <div class="sim-readout" style="margin:0">
      <div class="sim-stat"><span>极大 / 最大 (B内)</span><b>{${maximal.join(',')}} / ${greatest ?? '无'}</b></div>
      <div class="sim-stat"><span>极小 / 最小 (B内)</span><b>{${minimal.join(',')}} / ${least ?? '无'}</b></div>
      <div class="sim-stat ok"><span>上界 / LUB (全集A)</span><b>{${uppers.join(',')}} / ${lub ?? '无'}</b></div>
      <div class="sim-stat warn"><span>下界 / GLB (全集A)</span><b>{${lowers.join(',')}} / ${glb ?? '无'}</b></div>
    </div>

    <div class="callout ${isBool ? 'callout-teal' : 'callout-amber'}" style="margin:0">
      <span class="callout-title">⟨D${hasseN}, |⟩：${isBool ? '✓ 是分配格，也是布尔代数！' : '是分配格，但不是布尔代数（含平方素因子）'}</span>
      ${isBool ? `${hasseN} 无平方素因子且 |D${hasseN}|=${A.length}=2^k，每个元素 x 的唯一补元是 ${hasseN}/x！` : `因为 ${hasseN} 含平方素因子，存在元素找不到补元（如 2 或 3 无补元）。`}
    </div>`;

  stage.querySelectorAll('[data-hn]').forEach(b => {
    b.onclick = () => {
      hasseN = Number(b.dataset.hn);
      const ds = divisors(hasseN);
      hasseSub = new Set(ds.slice(1, Math.min(4, ds.length - 1)));
      renderHasseSim(stage);
    };
  });
  stage.querySelectorAll('[data-hx]').forEach(g => {
    g.onclick = () => {
      const v = Number(g.dataset.hx);
      if (hasseSub.has(v) && hasseSub.size > 1) hasseSub.delete(v);
      else hasseSub.add(v);
      renderHasseSim(stage);
    };
  });
}

// ============================================================================
// 4. 哈夫曼最优二元树构建器
// ============================================================================
function buildHuffman(weights) {
  let uid = 0;
  const pq = weights.map((w, i) => ({ id: uid++, w, leaf: true, idx: i, left: null, right: null }));
  const merges = [];
  while (pq.length > 1) {
    pq.sort((a, b) => a.w - b.w || a.id - b.id);
    const a = pq.shift(), b = pq.shift();
    const node = { id: uid++, w: a.w + b.w, leaf: false, left: a, right: b };
    merges.push(`${a.w} + ${b.w} = ${node.w}`);
    pq.push(node);
  }
  const root = pq[0];
  const codes = [];
  let wpl = 0, internalSum = 0;
  const walk = (node, code, depth) => {
    if (!node) return;
    if (node.leaf) { codes.push({ w: node.w, code: code || '0', depth }); wpl += node.w * (depth || 1); }
    else { internalSum += node.w; walk(node.left, code + '0', depth + 1); walk(node.right, code + '1', depth + 1); }
  };
  walk(root, '', 0);
  return { root, codes: codes.sort((a, b) => b.w - a.w), wpl, internalSum, merges };
}

function renderHuffmanSim(stage) {
  const nums = huffInput.split(/[,，\s]+/).map(s => parseInt(s, 10)).filter(n => n > 0 && n <= 999).slice(0, 7);
  const weights = nums.length >= 2 ? nums : [2, 3, 5, 7];
  const h = buildHuffman(weights);

  // Assign SVG x/y layout via in-order leaf slots
  let leafX = 0, maxD = 0;
  const nodes = [], edges = [];
  const measure = (nd, d) => {
    if (!nd) return;
    maxD = Math.max(maxD, d);
    if (nd.leaf) { nd._x = leafX++; }
    else { measure(nd.left, d + 1); measure(nd.right, d + 1); nd._x = (nd.left._x + nd.right._x) / 2; }
    nd._d = d;
  };
  measure(h.root, 0);
  const W = 380, H = Math.max(175, (maxD + 1) * 44 + 24);
  const px = x => 30 + (x / Math.max(1, leafX - 1)) * (W - 60);
  const py = d => 26 + (d / Math.max(1, maxD)) * (H - 52);
  const collect = (nd) => {
    if (!nd) return;
    nodes.push(nd);
    if (nd.left) { edges.push([nd, nd.left, '0']); collect(nd.left); }
    if (nd.right) { edges.push([nd, nd.right, '1']); collect(nd.right); }
  };
  collect(h.root);

  stage.innerHTML = `
    <div class="bite-card sim-box">
      <div class="sim-input-row">
        <input type="text" id="huff-inp" class="sim-num-inp" value="${escapeHtml(weights.join(', '))}" aria-label="输入权值列表" placeholder="如 2, 3, 5, 7, 11" />
        <button type="button" class="duo-btn duo-green btn-sm" id="huff-run">生成</button>
      </div>
      <div class="sim-presets">
        <button type="button" class="mini-pill-btn" data-hp="2, 3, 5, 7">{2,3,5,7}</button>
        <button type="button" class="mini-pill-btn" data-hp="2, 3, 5, 7, 11">{2,3,5,7,11}</button>
        <button type="button" class="mini-pill-btn" data-hp="3, 5, 6, 8, 12, 16">{3,5,6,8,12,16}</button>
      </div>
    </div>

    <div class="phy-canvas-wrap" style="margin:0">
      <svg viewBox="0 0 ${W} ${H}" aria-label="哈夫曼树图">
        <rect width="${W}" height="${H}" fill="#0F1A22"/>
        ${edges.map(([p, c, bit]) => {
          const x1 = px(p._x), y1 = py(p._d), x2 = px(c._x), y2 = py(c._d);
          return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#5CCBFF" stroke-width="2.2"/>
            <text x="${(x1 + x2) / 2 + (bit === '0' ? -7 : 7)}" y="${(y1 + y2) / 2}" fill="${bit === '0' ? '#8BE9B5' : '#FFD84D'}" font-size="10.5" font-weight="900">${bit}</text>`;
        }).join('')}
        ${nodes.map(nd => {
          const cx = px(nd._x), cy = py(nd._d);
          return `<circle cx="${cx}" cy="${cy}" r="${nd.leaf ? 14 : 12}" fill="${nd.leaf ? '#58CC02' : '#243847'}" stroke="${nd.leaf ? '#FFF' : '#5CCBFF'}" stroke-width="2"/>
            <text x="${cx}" y="${cy + 4}" text-anchor="middle" fill="#FFF" font-size="11" font-weight="900">${nd.w}</text>`;
        }).join('')}
      </svg>
    </div>

    <div class="callout callout-teal" style="margin:0">
      <span class="callout-title">双法验算 WPL = ${h.wpl}（非叶节点和 = ${h.internalSum} ✓）</span>
      <strong>前缀编码</strong>：${h.codes.map(c => `<code>${c.w}→${c.code}</code>`).join(' · ')}<br/>
      <strong>合并过程</strong>：${h.merges.join(' → ')}
    </div>`;

  const go = () => { huffInput = stage.querySelector('#huff-inp').value; renderHuffmanSim(stage); };
  stage.querySelector('#huff-run').onclick = go;
  stage.querySelector('#huff-inp').onkeydown = (e) => { if (e.key === 'Enter') go(); };
  stage.querySelectorAll('[data-hp]').forEach(b => { b.onclick = () => { huffInput = b.dataset.hp; renderHuffmanSim(stage); }; });
}

// ============================================================================
// 5. 图论握手、欧拉与平面图体检仪
// ============================================================================
const GRAPHS = {
  K5: {
    name: 'K₅ (5点完全图)', tri: true, planar: false, chi: 5,
    pts: [[180, 26], [268, 86], [234, 174], [126, 174], [92, 86]],
    edges: [[0,1],[0,2],[0,3],[0,4],[1,2],[1,3],[1,4],[2,3],[2,4],[3,4]]
  },
  K33: {
    name: 'K₃,₃ (完全二部图)', tri: false, planar: false, chi: 2,
    pts: [[95, 42], [180, 42], [265, 42], [95, 162], [180, 162], [265, 162]],
    edges: [[0,3],[0,4],[0,5],[1,3],[1,4],[1,5],[2,3],[2,4],[2,5]]
  },
  K4: {
    name: 'K₄ (4点完全图)', tri: true, planar: true, chi: 4,
    pts: [[180, 32], [268, 160], [92, 160], [180, 114]],
    edges: [[0,1],[0,2],[0,3],[1,2],[1,3],[2,3]]
  },
  Bow: {
    name: '蝴蝶结图 (E图非H图)', tri: true, planar: true, chi: 3,
    pts: [[180, 102], [86, 48], [86, 156], [274, 48], [274, 156]],
    edges: [[0,1],[0,2],[1,2],[0,3],[0,4],[3,4]]
  },
  C5: {
    name: 'C₅ (5元奇圈)', tri: false, planar: true, chi: 3,
    pts: [[180, 28], [264, 86], [232, 172], [128, 172], [96, 86]],
    edges: [[0,1],[1,2],[2,3],[3,4],[4,0]]
  },
  Q3: {
    name: 'Q₃ (正方体图)', tri: false, planar: true, chi: 2,
    pts: [[110, 32], [250, 32], [250, 172], [110, 172], [148, 70], [212, 70], [212, 134], [148, 134]],
    edges: [[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]]
  }
};

function renderGraphSim(stage) {
  const g = GRAPHS[graphKey];
  const n = g.pts.length, m = g.edges.length;
  const deg = Array(n).fill(0);
  g.edges.forEach(([u, v]) => { deg[u]++; deg[v]++; });
  const sumD = deg.reduce((a, b) => a + b, 0);
  const oddCnt = deg.filter(d => d % 2 === 1).length;
  const eulerTxt = oddCnt === 0 ? '✓ 欧拉图 (0 奇点)' : oddCnt === 2 ? '半欧拉图 (2 奇点)' : `✗ 非欧拉 (${oddCnt} 奇点)`;
  const bound = g.tri ? 3 * n - 6 : 2 * n - 4;
  const boundExpr = g.tri ? `3n−6 = ${bound}` : `2n−4 = ${bound} (无三角形)`;

  stage.innerHTML = `
    <div class="sim-presets">
      ${Object.entries(GRAPHS).map(([k, v]) => `<button type="button" class="mini-pill-btn ${k === graphKey ? 'on' : ''}" data-gk="${k}">${escapeHtml(v.name)}</button>`).join('')}
    </div>
    <div class="phy-canvas-wrap" style="margin:0">
      <svg viewBox="0 0 360 205" aria-label="图论结构示意图">
        <rect width="360" height="205" fill="#0F1A22"/>
        ${g.edges.map(([u, v]) => `<line x1="${g.pts[u][0]}" y1="${g.pts[u][1]}" x2="${g.pts[v][0]}" y2="${g.pts[v][1]}" stroke="#5CCBFF" stroke-width="2.4"/>`).join('')}
        ${g.pts.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="14" fill="${deg[i] % 2 ? '#FF4B4B' : '#58CC02'}" stroke="#FFF" stroke-width="2"/>
          <text x="${x}" y="${y + 4}" text-anchor="middle" fill="#FFF" font-weight="900" font-size="11">d=${deg[i]}</text>`).join('')}
      </svg>
    </div>
    <div class="sim-readout" style="margin:0">
      <div class="sim-stat ok"><span>握手定理 ∑d=2m</span><b>${sumD} = 2×${m} ✓</b></div>
      <div class="sim-stat ${oddCnt === 0 ? 'ok' : 'warn'}"><span>欧拉性判定</span><b>${eulerTxt}</b></div>
      <div class="sim-stat ${g.planar ? 'ok' : 'bad'}"><span>平面图判定</span><b>${g.planar ? `✓ 平面 (r=${2 - n + m})` : `✗ 非平面 (m>${bound})`}</b></div>
      <div class="sim-stat"><span>点色数 χ(G)</span><b>${g.chi} 色${g.chi === 2 ? ' (二部图)' : ''}</b></div>
    </div>
    <div class="callout ${g.planar ? 'callout-teal' : 'callout-red'}" style="margin:0">
      <span class="callout-title">绿点 = 偶度顶点 · 红点 = 奇度顶点（共 ${oddCnt} 个，必为偶数！）</span>
      平面上界检验：边数 <code>m = ${m}</code> vs <code>${boundExpr}</code> → <strong>${g.planar ? '满足平面图欧拉公式' : '直接导出矛盾，必非平面图！'}</strong>
    </div>`;

  stage.querySelectorAll('[data-gk]').forEach(b => { b.onclick = () => { graphKey = b.dataset.gk; renderGraphSim(stage); }; });
}

// ============================================================================
// 6. 扩展欧几里得与 RSA 密码小工坊
// ============================================================================
function egcdSteps(a, b) {
  const steps = [];
  let r0 = a, r1 = b, s0 = 1, s1 = 0, t0 = 0, t1 = 1;
  while (r1 !== 0) {
    const q = Math.floor(r0 / r1);
    const r2 = r0 - q * r1;
    steps.push(`${r0} = ${q} × ${r1} + ${r2}`);
    [r0, r1] = [r1, r2];
    [s0, s1] = [s1, s0 - q * s1];
    [t0, t1] = [t1, t0 - q * t1];
  }
  return { g: r0, s: s0, t: t0, steps };
}
function modPow(base, exp, mod) {
  let res = 1n, b = BigInt(base) % BigInt(mod), e = BigInt(exp), m = BigInt(mod);
  while (e > 0n) { if (e & 1n) res = (res * b) % m; b = (b * b) % m; e >>= 1n; }
  return Number(res);
}

const RSA_PRESETS = [
  { p: 3, q: 11, e: 7 },   // n=33, phi=20, d=3
  { p: 5, q: 11, e: 7 },   // n=55, phi=40, d=23
  { p: 7, q: 13, e: 5 }    // n=91, phi=72, d=29
];

function renderModSim(stage) {
  if (modMode === 'egcd') {
    const a = Math.max(1, Math.min(999, parseInt(modA, 10) || 7));
    const m = Math.max(2, Math.min(999, parseInt(modM, 10) || 26));
    const res = egcdSteps(a, m);
    const hasInv = res.g === 1;
    const inv = ((res.s % m) + m) % m;

    stage.innerHTML = `
      <div class="sim-seg">
        <button type="button" class="sim-seg-btn active" data-mm="egcd">扩展欧几里得求逆元</button>
        <button type="button" class="sim-seg-btn" data-mm="rsa">迷你 RSA 加解密</button>
      </div>
      <div class="bite-card sim-box">
        <div class="sim-label">求 a 模 m 的乘法逆元：ax ≡ 1 (mod m)</div>
        <div class="sim-input-row">
          <input type="number" id="eg-a" class="sim-num-inp" value="${a}" min="1" max="999" aria-label="整数 a"/>
          <span style="font-weight:900;color:var(--ink-muted)">mod</span>
          <input type="number" id="eg-m" class="sim-num-inp" value="${m}" min="2" max="999" aria-label="模数 m"/>
          <button type="button" class="duo-btn duo-green btn-sm" id="eg-go">计算</button>
        </div>
        <div class="sim-steps">
          ${res.steps.map((s, i) => `<div class="sim-step-row">第 ${i + 1} 步：<code>${s}</code></div>`).join('')}
        </div>
      </div>
      <div class="callout ${hasInv ? 'callout-teal' : 'callout-red'}" style="margin:0">
        <span class="callout-title">gcd(${a}, ${m}) = ${res.g} ｜ ${hasInv ? `✓ 模逆元 = ${inv}` : '✗ 不互素，无乘法逆元！'}</span>
        Bézout 等式：<code>(${res.s})×${a} + (${res.t})×${m} = ${res.g}</code>
        ${hasInv ? `<br/>验算：<code>${a} × ${inv} = ${a * inv} ≡ 1 (mod ${m}) ✓</code>` : ''}
      </div>`;

    const run = () => { modA = stage.querySelector('#eg-a').value; modM = stage.querySelector('#eg-m').value; renderModSim(stage); };
    stage.querySelector('#eg-go').onclick = run;
    stage.querySelectorAll('[data-mm]').forEach(b => { b.onclick = () => { modMode = b.dataset.mm; renderModSim(stage); }; });
  } else {
    const cfg = RSA_PRESETS[rsaPreset];
    const n = cfg.p * cfg.q, phi = (cfg.p - 1) * (cfg.q - 1);
    const r = egcdSteps(cfg.e, phi);
    const d = ((r.s % phi) + phi) % phi;
    const M = Math.max(2, Math.min(n - 1, parseInt(rsaMsg, 10) || 9));
    const C = modPow(M, cfg.e, n);
    const dec = modPow(C, d, n);

    stage.innerHTML = `
      <div class="sim-seg">
        <button type="button" class="sim-seg-btn" data-mm="egcd">扩展欧几里得求逆元</button>
        <button type="button" class="sim-seg-btn active" data-mm="rsa">迷你 RSA 加解密</button>
      </div>
      <div class="sim-presets">
        ${RSA_PRESETS.map((c, i) => `<button type="button" class="mini-pill-btn ${i === rsaPreset ? 'on' : ''}" data-rp="${i}">p=${c.p}, q=${c.q}, e=${c.e}</button>`).join('')}
      </div>
      <div class="sim-readout" style="margin:0">
        <div class="sim-stat"><span>模数 n = p·q</span><b>${n}</b></div>
        <div class="sim-stat"><span>φ(n)=(p−1)(q−1)</span><b>${phi}</b></div>
        <div class="sim-stat ok"><span>私钥 d = e⁻¹ mod φ</span><b>${d}</b></div>
      </div>
      <div class="bite-card sim-box">
        <div class="sim-label">输入明文数字 M（2 ~ ${n - 1}），观察公钥加密与私钥还原</div>
        <div class="sim-input-row">
          <input type="number" id="rsa-m" class="sim-num-inp" value="${M}" min="2" max="${n - 1}" aria-label="明文 M"/>
          <button type="button" class="duo-btn duo-green btn-sm" id="rsa-go">加解密</button>
        </div>
      </div>
      <div class="callout callout-teal" style="margin:0">
        <span class="callout-title">🔐 加密 → 密文 C = ${C} ｜ 🔓 解密 → 原文 M = ${dec} ${dec === M ? '✓ 完美还原!' : ''}</span>
        加密：<code>${M}^${cfg.e} mod ${n} = ${C}</code><br/>
        解密：<code>${C}^${d} mod ${n} = ${dec}</code>（依托欧拉定理 <code>M^(ed) ≡ M (mod n)</code>！）
      </div>`;

    stage.querySelector('#rsa-go').onclick = () => { rsaMsg = stage.querySelector('#rsa-m').value; renderModSim(stage); };
    stage.querySelectorAll('[data-rp]').forEach(b => { b.onclick = () => { rsaPreset = Number(b.dataset.rp); renderModSim(stage); }; });
    stage.querySelectorAll('[data-mm]').forEach(b => { b.onclick = () => { modMode = b.dataset.mm; renderModSim(stage); }; });
  }
}

// ============================================================================
// 7. 集合文氏图与三圆容斥可视化仪
// ============================================================================
const VENN_OPS = {
  inter: { label: 'A ∩ B', title: '交集 A ∩ B', regions: [0, 1, 0, 0], formula: '{x | x∈A ∧ x∈B}', note: '只取两圆重叠的公共部分。' },
  union: { label: 'A ∪ B', title: '并集 A ∪ B', regions: [1, 1, 1, 0], formula: '{x | x∈A ∨ x∈B}', note: '|A∪B| = |A| + |B| − |A∩B|，重叠部分只算 1 次。' },
  diff:  { label: 'A − B', title: '相对补 A − B', regions: [1, 0, 0, 0], formula: 'A ∩ ~B = {x | x∈A ∧ x∉B}', note: '在 A 内但挖掉 B 的部分（不满足交换律）。' },
  xor:   { label: 'A ⊕ B', title: '对称差 A ⊕ B', regions: [1, 0, 1, 0], formula: '(A−B) ∪ (B−A) = (A∪B) − (A∩B)', note: '只属于 A 或只属于 B，不含公共交集；满足消去律！' },
  dem:   { label: '~(A ∪ B)', title: '德摩根律 ~(A ∪ B) = ~A ∩ ~B', regions: [0, 0, 0, 1], formula: '~(A ∪ B) = ~A ∩ ~B', note: '既不在 A 也不在 B 的外部区域，常用于容斥“都不满足”计数！' }
};

const INC_PRESETS = [
  { label: '1..300 不被 2,3,5 整除', N: 300, a: 2, b: 3, c: 5 },
  { label: '1..1000 不被 5,6,8 整除', N: 1000, a: 5, b: 6, c: 8 },
  { label: '1..120 不被 2,3,5 整除', N: 120, a: 2, b: 3, c: 5 }
];

function gcd2(x, y) { return y ? gcd2(y, x % y) : x; }
function lcm2(x, y) { return (x / gcd2(x, y)) * y; }

function renderVennSim(stage) {
  if (vennMode === 'ops') {
    const cfg = VENN_OPS[vennOp] || VENN_OPS.xor;
    const [rL, rM, rR, rOut] = cfg.regions;
    const hi = '#58CC02';
    const dim = '#121D24';
    stage.innerHTML = `
      <div class="sim-seg">
        <button type="button" class="sim-seg-btn active" data-vm="ops">二圆集合运算文氏图</button>
        <button type="button" class="sim-seg-btn" data-vm="inc">三圆容斥原理分块器</button>
      </div>
      <div class="sim-presets">
        ${Object.entries(VENN_OPS).map(([k, o]) => `<button type="button" class="mini-pill-btn ${k === vennOp ? 'on' : ''}" data-vo="${k}">${o.label}</button>`).join('')}
      </div>
      <div class="dm-svg-card">
        <svg viewBox="0 0 360 198" role="img" aria-label="集合运算文氏图">
          <defs>
            <clipPath id="vn-clipA"><circle cx="144" cy="104" r="62"/></clipPath>
            <clipPath id="vn-clipB"><circle cx="216" cy="104" r="62"/></clipPath>
          </defs>
          <rect width="360" height="198" rx="14" fill="${rOut ? '#1E4620' : dim}"/>
          <rect x="12" y="12" width="336" height="174" rx="10" fill="${rOut ? '#225924' : '#18252E'}" stroke="${rOut ? '#58CC02' : '#3C5361'}" stroke-width="2"/>
          <text x="24" y="32" fill="${rOut ? '#C2F88E' : '#9BB4C4'}" font-size="11" font-weight="800">全集 E ${rOut ? '（外部高亮 ✓）' : ''}</text>
          <!-- A only + A∩B -->
          <circle cx="144" cy="104" r="62" fill="${rL ? hi : '#18252E'}" fill-opacity="${rL ? 0.55 : 1}"/>
          <!-- B only + A∩B -->
          <circle cx="216" cy="104" r="62" fill="${rR ? hi : '#18252E'}" fill-opacity="${rR ? 0.55 : 1}"/>
          <!-- Exact A∩B lens -->
          <circle cx="216" cy="104" r="62" clip-path="url(#vn-clipA)" fill="${rM ? '#FFC800' : '#18252E'}" fill-opacity="${rM ? 0.72 : 1}"/>
          <!-- Outlines -->
          <circle cx="144" cy="104" r="62" fill="none" stroke="#5CCBFF" stroke-width="2.6"/>
          <circle cx="216" cy="104" r="62" fill="none" stroke="#8BE9B5" stroke-width="2.6"/>
          <text x="114" y="109" text-anchor="middle" fill="#FFF" font-size="14" font-weight="900">A</text>
          <text x="180" y="108" text-anchor="middle" fill="${rM ? '#18252E' : '#9BB4C4'}" font-size="11" font-weight="900">A∩B</text>
          <text x="246" y="109" text-anchor="middle" fill="#FFF" font-size="14" font-weight="900">B</text>
        </svg>
      </div>
      <div class="callout callout-teal" style="margin:0">
        <span class="callout-title">${cfg.title}</span>
        表达式：<code>${cfg.formula}</code><br/>${cfg.note}
      </div>`;
    stage.querySelectorAll('[data-vo]').forEach(b => { b.onclick = () => { vennOp = b.dataset.vo; renderVennSim(stage); }; });
    stage.querySelectorAll('[data-vm]').forEach(b => { b.onclick = () => { vennMode = b.dataset.vm; renderVennSim(stage); }; });
  } else {
    const p = INC_PRESETS[vennIncIdx];
    const nA = Math.floor(p.N / p.a), nB = Math.floor(p.N / p.b), nC = Math.floor(p.N / p.c);
    const lAB = lcm2(p.a, p.b), lAC = lcm2(p.a, p.c), lBC = lcm2(p.b, p.c), lABC = lcm2(lAB, p.c);
    const nAB = Math.floor(p.N / lAB), nAC = Math.floor(p.N / lAC), nBC = Math.floor(p.N / lBC), nABC = Math.floor(p.N / lABC);
    const onlyAB = nAB - nABC, onlyAC = nAC - nABC, onlyBC = nBC - nABC;
    const onlyA = nA - onlyAB - onlyAC - nABC;
    const onlyB = nB - onlyAB - onlyBC - nABC;
    const onlyC = nC - onlyAC - onlyBC - nABC;
    const union = nA + nB + nC - nAB - nAC - nBC + nABC;
    const outside = p.N - union;

    stage.innerHTML = `
      <div class="sim-seg">
        <button type="button" class="sim-seg-btn" data-vm="ops">二圆集合运算文氏图</button>
        <button type="button" class="sim-seg-btn active" data-vm="inc">三圆容斥原理分块器</button>
      </div>
      <div class="sim-presets">
        ${INC_PRESETS.map((it, i) => `<button type="button" class="mini-pill-btn ${i === vennIncIdx ? 'on' : ''}" data-vi="${i}">${it.label}</button>`).join('')}
      </div>
      <div class="dm-svg-card">
        <svg viewBox="0 0 360 198" role="img" aria-label="三圆容斥分块图">
          <rect width="360" height="198" rx="14" fill="#18252E"/>
          <rect x="12" y="12" width="336" height="174" rx="11" fill="#121D24" stroke="#3C5361" stroke-width="1.6"/>
          <text x="22" y="31" fill="#FFD84D" font-size="10.5" font-weight="800">U = {1..${p.N}} ｜ 必用 lcm：(${p.a},${p.b})→${lAB}, (${p.b},${p.c})→${lBC}</text>
          <circle cx="152" cy="84" r="46" fill="#1CB0F6" fill-opacity="0.24" stroke="#5CCBFF" stroke-width="2"/>
          <circle cx="210" cy="84" r="46" fill="#58CC02" fill-opacity="0.24" stroke="#8BE9B5" stroke-width="2"/>
          <circle cx="181" cy="128" r="46" fill="#FFC800" fill-opacity="0.2" stroke="#FFD84D" stroke-width="2"/>
          <text x="36" y="64" fill="#5CCBFF" font-size="10" font-weight="800">A(${p.a}倍)=${nA}</text>
          <text x="264" y="64" fill="#8BE9B5" font-size="10" font-weight="800">B(${p.b}倍)=${nB}</text>
          <text x="242" y="160" fill="#FFD84D" font-size="10" font-weight="800">C(${p.c}倍)=${nC}</text>
          <text x="134" y="76" text-anchor="middle" fill="#FFF" font-size="11.5" font-weight="900">${onlyA}</text>
          <text x="228" y="76" text-anchor="middle" fill="#FFF" font-size="11.5" font-weight="900">${onlyB}</text>
          <text x="181" y="156" text-anchor="middle" fill="#FFF" font-size="11.5" font-weight="900">${onlyC}</text>
          <text x="181" y="72" text-anchor="middle" fill="#C2F88E" font-size="11" font-weight="800">${onlyAB}</text>
          <text x="154" y="116" text-anchor="middle" fill="#FFE88A" font-size="11" font-weight="800">${onlyAC}</text>
          <text x="208" y="116" text-anchor="middle" fill="#FFE88A" font-size="11" font-weight="800">${onlyBC}</text>
          <circle cx="181" cy="99" r="13" fill="#FF4B4B"/><text x="181" y="103" text-anchor="middle" fill="#FFF" font-size="10.5" font-weight="900">${nABC}</text>
          <rect x="20" y="138" width="106" height="36" rx="9" fill="#58CC02" fill-opacity="0.22" stroke="#58CC02" stroke-width="1.6"/>
          <text x="73" y="153" text-anchor="middle" fill="#8BE9B5" font-size="9.5" font-weight="800">都不整除(外部)</text>
          <text x="73" y="168" text-anchor="middle" fill="#FFF" font-size="11.5" font-weight="900">${p.N} − ${union} = ${outside}</text>
        </svg>
      </div>
      <div class="callout callout-indigo" style="margin:0">
        <span class="callout-title">奇加偶减：|A∪B∪C| = (${nA}+${nB}+${nC}) − (${nAB}+${nAC}+${nBC}) + ${nABC} = ${union}</span>
        所求外部个数 = <strong>${outside}</strong>（验证 7 块求和：${onlyA}+${onlyB}+${onlyC}+${onlyAB}+${onlyAC}+${onlyBC}+${nABC} = ${union} ✓）
      </div>`;
    stage.querySelectorAll('[data-vi]').forEach(b => { b.onclick = () => { vennIncIdx = Number(b.dataset.vi); renderVennSim(stage); }; });
    stage.querySelectorAll('[data-vm]').forEach(b => { b.onclick = () => { vennMode = b.dataset.vm; renderVennSim(stage); }; });
  }
}

// ============================================================================
// 8. Kruskal 最小生成树步进器 + 图着色互动涂色台
// ============================================================================
const MST_NODES = [
  { id: 'A', x: 64, y: 46 }, { id: 'B', x: 180, y: 34 }, { id: 'C', x: 296, y: 48 },
  { id: 'D', x: 64, y: 152 }, { id: 'E', x: 180, y: 164 }, { id: 'F', x: 296, y: 150 }
];
const MST_EDGES = [
  [0, 3, 1], [1, 4, 2], [4, 5, 2], [0, 1, 3], [3, 4, 4], [1, 2, 5], [2, 5, 6], [0, 4, 7], [1, 5, 8]
];

const COLOR_GRAPHS = {
  exam: {
    label: '排考冲突图 (χ=3)', opt: 3, note: 'C₁,C₂,C₃ 构成三角形至少 3 色；C₁ 与 C₄ 不相邻可同色！',
    nodes: [{ l: 'C₁', x: 84, y: 98 }, { l: 'C₂', x: 180, y: 42 }, { l: 'C₃', x: 180, y: 154 }, { l: 'C₄', x: 276, y: 98 }],
    edges: [[0, 1], [0, 2], [1, 2], [1, 3], [2, 3]]
  },
  c4: {
    label: '偶圈 C₄ (二部 χ=2)', opt: 2, note: '偶圈不含奇回路，只需 2 种颜色交替涂完！',
    nodes: [{ l: 'v₁', x: 118, y: 48 }, { l: 'v₂', x: 242, y: 48 }, { l: 'v₃', x: 242, y: 148 }, { l: 'v₄', x: 118, y: 148 }],
    edges: [[0, 1], [1, 2], [2, 3], [3, 0]]
  },
  c5: {
    label: '奇圈 C₅ (χ=3)', opt: 3, note: '奇圈非二部图，2 色必撞车，至少需要 3 种颜色！',
    nodes: [{ l: 'v₁', x: 180, y: 34 }, { l: 'v₂', x: 264, y: 80 }, { l: 'v₃', x: 232, y: 158 }, { l: 'v₄', x: 128, y: 158 }, { l: 'v₅', x: 96, y: 80 }],
    edges: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0]]
  },
  w5: {
    label: '轮图 W₅ (χ=3)', opt: 3, note: '中心点独占 1 色，外圈 C₄ 需 2 色，总计 χ = 1+2 = 3！',
    nodes: [{ l: 'O', x: 180, y: 98 }, { l: 'v₁', x: 108, y: 42 }, { l: 'v₂', x: 252, y: 42 }, { l: 'v₃', x: 252, y: 154 }, { l: 'v₄', x: 108, y: 154 }],
    edges: [[0, 1], [0, 2], [0, 3], [0, 4], [1, 2], [2, 3], [3, 4], [4, 1]]
  }
};
const PALETTE = ['#3C5361', '#58CC02', '#1CB0F6', '#FFC800', '#FF4B4B'];
const PAL_NAMES = ['未涂', '绿', '蓝', '黄', '红'];

function runKruskal(limit) {
  const parent = MST_NODES.map((_, i) => i);
  const find = (x) => (parent[x] === x ? x : (parent[x] = find(parent[x])));
  const status = MST_EDGES.map(() => 'pending');
  let weight = 0, picked = 0, lastMsg = '点击「下一步」按权值从小到大试选边，避开回路！';
  for (let i = 0; i < Math.min(limit, MST_EDGES.length); i++) {
    const [u, v, w] = MST_EDGES[i];
    if (picked >= MST_NODES.length - 1) {
      status[i] = 'skip';
      lastMsg = `已选满 n−1 = 5 条边，算法提前结束（总权值 ${weight}）！`;
      continue;
    }
    const ru = find(u), rv = find(v);
    if (ru !== rv) {
      parent[ru] = rv;
      status[i] = 'accept';
      weight += w;
      picked++;
      lastMsg = `第 ${i + 1} 步：边 (${MST_NODES[u].id},${MST_NODES[v].id}) 权=${w} 不成圈 → ✓ 采纳！`;
    } else {
      status[i] = 'reject';
      lastMsg = `第 ${i + 1} 步：边 (${MST_NODES[u].id},${MST_NODES[v].id}) 权=${w} 会形成回路 → ✗ 舍弃！`;
    }
  }
  return { status, weight, picked, lastMsg };
}

function renderMstColorSim(stage) {
  if (mstMode === 'kruskal') {
    const res = runKruskal(mstStep);
    const done = res.picked === MST_NODES.length - 1;
    stage.innerHTML = `
      <div class="sim-seg">
        <button type="button" class="sim-seg-btn active" data-km="kruskal">Kruskal 最小生成树</button>
        <button type="button" class="sim-seg-btn" data-km="color">图着色互动涂色台</button>
      </div>
      <div class="dm-svg-card">
        <svg viewBox="0 0 360 198" role="img" aria-label="Kruskal最小生成树演练">
          <rect width="360" height="198" rx="14" fill="#18252E"/>
          ${MST_EDGES.map(([u, v, w], i) => {
            const p1 = MST_NODES[u], p2 = MST_NODES[v];
            const st = res.status[i];
            const stroke = st === 'accept' ? '#58CC02' : st === 'reject' ? '#FF4B4B' : '#3C5361';
            const sw = st === 'accept' ? 4 : st === 'reject' ? 2.6 : 1.8;
            const dash = st === 'reject' ? 'stroke-dasharray="5 4"' : '';
            const mx = (p1.x + p2.x) / 2, my = (p1.y + p2.y) / 2;
            const off = (u === 0 && v === 4) ? -12 : (u === 1 && v === 5) ? 12 : 0;
            return `<line x1="${p1.x}" y1="${p1.y}" x2="${p2.x}" y2="${p2.y}" stroke="${stroke}" stroke-width="${sw}" ${dash}/>
              <rect x="${mx - 10 + off}" y="${my - 9}" width="20" height="17" rx="6" fill="${st === 'accept' ? '#58CC02' : st === 'reject' ? '#FF4B4B' : '#22303A'}"/>
              <text x="${mx + off}" y="${my + 3}" text-anchor="middle" fill="#FFF" font-size="10.5" font-weight="900">${w}</text>`;
          }).join('')}
          ${MST_NODES.map(n => `<circle cx="${n.x}" cy="${n.y}" r="14" fill="#1CB0F6" stroke="#FFF" stroke-width="2"/><text x="${n.x}" y="${n.y + 4}" text-anchor="middle" fill="#FFF" font-size="12" font-weight="900">${n.id}</text>`).join('')}
        </svg>
      </div>
      <div class="sim-readout" style="margin:0">
        <div class="sim-stat ${done ? 'ok' : ''}"><span>已选边数 (目标 5)</span><b>${res.picked} / 5</b></div>
        <div class="sim-stat warn"><span>最小生成树总权</span><b>${res.weight}</b></div>
        <div class="sim-stat"><span>步骤进度</span><b>${mstStep} / 6</b></div>
      </div>
      <div class="callout ${done ? 'callout-teal' : 'callout-indigo'}" style="margin:0">
        <span class="callout-title">${done ? '🎉 最小生成树构建完成！（总权 13）' : 'Kruskal 避圈法（按权升序检查）'}</span>
        ${res.lastMsg}
      </div>
      <div class="sim-ctrl-row">
        <button type="button" class="duo-btn duo-ghost btn-sm" data-ms="-1" ${mstStep <= 0 ? 'disabled' : ''}>‹ 上一步</button>
        <button type="button" class="duo-btn duo-green btn-sm flex1" data-ms="1" ${mstStep >= 6 ? 'disabled' : ''}>${mstStep >= 6 ? '已完成' : '下一步选边 ›'}</button>
        <button type="button" class="duo-btn duo-ghost btn-sm" data-ms="0">重置</button>
      </div>`;
    stage.querySelectorAll('[data-ms]').forEach(b => {
      b.onclick = () => {
        const d = Number(b.dataset.ms);
        mstStep = d === 0 ? 0 : Math.max(0, Math.min(6, mstStep + d));
        renderMstColorSim(stage);
      };
    });
    stage.querySelectorAll('[data-km]').forEach(b => { b.onclick = () => { mstMode = b.dataset.km; renderMstColorSim(stage); }; });
  } else {
    const g = COLOR_GRAPHS[colorKey];
    while (nodeColors.length < g.nodes.length) nodeColors.push(0);
    const cols = nodeColors.slice(0, g.nodes.length);
    const badEdges = g.edges.filter(([u, v]) => cols[u] > 0 && cols[u] === cols[v]);
    const allPainted = cols.every(c => c > 0);
    const usedCount = new Set(cols.filter(c => c > 0)).size;
    const valid = allPainted && badEdges.length === 0;
    const optimal = valid && usedCount === g.opt;

    stage.innerHTML = `
      <div class="sim-seg">
        <button type="button" class="sim-seg-btn" data-km="kruskal">Kruskal 最小生成树</button>
        <button type="button" class="sim-seg-btn active" data-km="color">图着色互动涂色台</button>
      </div>
      <div class="sim-presets">
        ${Object.entries(COLOR_GRAPHS).map(([k, cfg]) => `<button type="button" class="mini-pill-btn ${k === colorKey ? 'on' : ''}" data-cg="${k}">${cfg.label}</button>`).join('')}
      </div>
      <div class="dm-svg-card">
        <svg viewBox="0 0 360 194" role="img" aria-label="图着色交互台">
          <rect width="360" height="194" rx="14" fill="#18252E"/>
          <text x="180" y="18" text-anchor="middle" fill="#9BB4C4" font-size="10.5" font-weight="700">直接点击任意圆圈顶点切换颜色（绿→蓝→黄→红）</text>
          ${g.edges.map(([u, v]) => {
            const p1 = g.nodes[u], p2 = g.nodes[v];
            const bad = cols[u] > 0 && cols[u] === cols[v];
            return `<line x1="${p1.x}" y1="${p1.y}" x2="${p2.x}" y2="${p2.y}" stroke="${bad ? '#FF4B4B' : '#5CCBFF'}" stroke-width="${bad ? 4 : 2.4}" ${bad ? 'stroke-dasharray="6 3"' : ''}/>`;
          }).join('')}
          ${g.nodes.map((n, i) => `
            <g class="dm-color-node" data-cn="${i}" style="cursor:pointer">
              <circle cx="${n.x}" cy="${n.y}" r="18" fill="${PALETTE[cols[i]]}" stroke="#FFF" stroke-width="2.4"/>
              <text x="${n.x}" y="${n.y + 4}" text-anchor="middle" fill="${cols[i] === 3 ? '#18252E' : '#FFF'}" font-size="12" font-weight="900">${n.l}</text>
            </g>`).join('')}
        </svg>
      </div>
      <div class="callout ${optimal ? 'callout-teal' : badEdges.length ? 'callout-red' : 'callout-indigo'}" style="margin:0">
        <span class="callout-title">${optimal ? `🎉 完美达成最小点色数 χ = ${g.opt}！` : valid ? `✓ 合法 ${usedCount}-着色（还能压缩到 ${g.opt} 色试试！）` : badEdges.length ? `✗ 检测到 ${badEdges.length} 条红边相邻撞色！` : `已用 ${usedCount} 色 · 还剩 ${cols.filter(c => c === 0).length} 点未涂`}</span>
        ${g.note}（颜色顺序：${PAL_NAMES.slice(1).join(' / ')}）
      </div>
      <div class="sim-ctrl-row">
        <button type="button" class="duo-btn duo-ghost btn-sm flex1" data-creset>清空重涂</button>
      </div>`;
    stage.querySelectorAll('[data-cn]').forEach(el => {
      el.onclick = () => { const i = Number(el.dataset.cn); nodeColors[i] = (nodeColors[i] + 1) % PALETTE.length; renderMstColorSim(stage); };
    });
    stage.querySelectorAll('[data-cg]').forEach(b => {
      b.onclick = () => { colorKey = b.dataset.cg; nodeColors = [0, 0, 0, 0, 0]; renderMstColorSim(stage); };
    });
    stage.querySelector('[data-creset]').onclick = () => { nodeColors = [0, 0, 0, 0, 0]; renderMstColorSim(stage); };
    stage.querySelectorAll('[data-km]').forEach(b => { b.onclick = () => { mstMode = b.dataset.km; renderMstColorSim(stage); }; });
  }
}

