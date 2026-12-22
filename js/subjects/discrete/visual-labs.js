// ============================================================================
// subjects/discrete/visual-labs.js — 离散数学 6 个独立极简互动可视化实验室
// 1. 真值表与主范式生成器  2. 二元关系矩阵与闭包仪  3. 偏序整除哈斯图探险仪
// 4. 哈夫曼最优二元树构建器 5. 图论欧拉与平面体检仪  6. 扩展欧几里得与 RSA 工坊
// ============================================================================
import { hashOf, escapeHtml } from '../../core.js';

export const SIM_LIST = [
  { id: 'truth',    icon: '⚖️', tone: 'p-blue',  tag: '第1~2章',  title: '真值表与主范式生成器', short: '实时算真值表、极小/极大项下标，一步双出 PDNF & PCNF' },
  { id: 'relation', icon: '🕸️', tone: 'p-green', tag: '第7章',    title: '二元关系矩阵与闭包仪', short: '手点 4×4 矩阵看有向图，秒检五大性质与 Warshall 闭包' },
  { id: 'hasse',    icon: '🏔️', tone: 'p-gold',  tag: '第7/11章', title: '偏序整除哈斯图探险仪', short: '点选子集 B 实时算 8 特殊元素，顺手判定布尔代数' },
  { id: 'huffman',  icon: '🌳', tone: 'p-coral', tag: '第16章',   title: '哈夫曼最优二元树构建', short: '自定义权值生成 SVG 树、前缀编码与双法验算 WPL' },
  { id: 'graph',    icon: '🧭', tone: 'p-blue',  tag: '第14~18章', title: '图论欧拉与平面体检仪', short: 'K₅ / K₃,₃ / Q₃ / 蝴蝶结图：握手、欧拉、色数与平面检验' },
  { id: 'mod',      icon: '🔐', tone: 'p-green', tag: '第19章',   title: '扩展欧几里得与 RSA 工坊', short: '步进辗转相除求模逆元，亲手体验 RSA 加密与解密' }
];

export function getSimMeta(id) { return SIM_LIST.find(s => s.id === id) || null; }
export function stopSimAnim() {}

// 各实验独立状态
let truthIdx = 0;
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
let modMode = 'egcd';
let modA = 7, modM = 26;
let rsaPreset = 0, rsaMsg = 9;

export function renderPlaygroundHub(container) {
  container.innerHTML = `
    <div class="sim-hub-wrap view-fade">
      <p class="sim-hub-lead">把数理逻辑、关系闭包、哈斯图、哈夫曼树与 RSA 做成“点得动、看得见”的独立小实验，每次只专注一个原理。</p>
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
  else if (simId === 'relation') renderRelationSim(stage);
  else if (simId === 'hasse') renderHasseSim(stage);
  else if (simId === 'huffman') renderHuffmanSim(stage);
  else if (simId === 'graph') renderGraphSim(stage);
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
