// ============================================================================
// subjects/physics/visual-labs.js — 大学物理实验 6 个独立极简仪器模拟子页
// ============================================================================
import { hashOf, escapeHtml } from '../../core.js';

export const SIM_LIST = [
  { id: 'lever',  icon: '🪞', tone: 'p-green', tag: '实验四',    title: '光杠杆 2θ 放大仪',     short: '拖动镜尺距 D、镜脚 b 与直径 d，直观验证 K = 2D/b' },
  { id: 'scope',  icon: '📺', tone: 'p-blue',  tag: '实验六',    title: '示波器与李萨如图',     short: 'Y-T 同步条件 Tx = n·Ty 与 X-Y 切点频率比' },
  { id: 'bridge', icon: '⚡', tone: 'p-gold',  tag: '实验七/八', title: '电桥调平与电表改装',   short: '4 位电阻盘调零平衡 · 校准偏差反推 Rs/Rv' },
  { id: 'lens',   icon: '🔍', tone: 'p-coral', tag: '实验九',    title: '薄透镜共轭光具座',     short: '寻找放大/缩小两共轭像，验证 D > 4f 与消光心差' },
  { id: 'newton', icon: '🎯', tone: 'p-blue',  tag: '实验十一',  title: '牛顿环等厚显微镜',     short: '调曲率 R、波长 λ 与折射率 n，观察充液收缩变密' },
  { id: 'slit',   icon: '🌈', tone: 'p-green', tag: '实验十二',  title: '单缝衍射光强分布仪',   short: '中央 2 倍宽、一级 4.7% 光强与白光内紫外红' }
];

export function getSimMeta(id) {
  return SIM_LIST.find(s => s.id === id) || null;
}

let scopeAnim = null;
export function stopSimAnim() {
  if (scopeAnim) { cancelAnimationFrame(scopeAnim); scopeAnim = null; }
}

const leverSt = { D: 150, b: 7.0, dm: 4, d: 0.50 };
const scopeSt = { mode: 'yt', fy: 200, fx: 100, K: 2, Um: 4.0, lissFx: 50, lissFy: 100, phase: 90 };
const bridgeSt = { sub: 'bridge', rxTarget: 486.5, ratio: 0.1, d1000: 4, d100: 8, d10: 6, d1: 5, meterKind: 'ammeter', Ig: 100, Rg: 1000, targetI: 15, targetU: 20, devPct: 0 };
const lensSt = { f: 15, D: 75, x: 25 };
const newtonSt = { R: 1.0, n: 1.0, lam: 589.3, crossX: 0 };
const slitSt = { a: 0.12, L: 1.2, n: 1.0, light: '632.8' };

export function renderPlaygroundHub(container) {
  stopSimAnim();
  container.innerHTML = `
    <div class="sim-hub-wrap view-fade">
      <p class="sim-hub-lead">把 6 类最抽象的实验仪器做成可拖、可见的独立迷你实验室，每次只专注一台仪器。</p>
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
  stopSimAnim();
  const idx = SIM_LIST.findIndex(s => s.id === simId);
  const next = SIM_LIST[(idx + 1) % SIM_LIST.length];

  container.innerHTML = `
    <div class="sim-solo-wrap view-fade">
      <div id="sim-stage" class="sim-solo-stage"></div>
      <div class="sim-solo-foot">
        <a class="duo-btn duo-ghost btn-sm" href="#playground" data-back="#playground">‹ 全部仪器</a>
        <a class="duo-btn duo-blue btn-sm" href="${hashOf('playground', next.id)}" data-replace>下一台：${escapeHtml(next.title)} ›</a>
      </div>
    </div>`;

  const stage = container.querySelector('#sim-stage');
  if (simId === 'lever') renderLeverSim(stage);
  else if (simId === 'scope') renderScopeSim(stage);
  else if (simId === 'bridge') renderBridgeSim(stage);
  else if (simId === 'lens') renderLensSim(stage);
  else if (simId === 'newton') renderNewtonSim(stage);
  else if (simId === 'slit') renderSlitSim(stage);
}

// 1. 光杠杆 2θ 放大仪
function renderLeverSim(stage) {
  const E_steel = 2.0e11, L_wire = 0.90, g = 9.8;
  const draw = () => {
    const { D, b, dm, d } = leverSt;
    const S = Math.PI * Math.pow(d * 1e-3, 2) / 4;
    const dL_mm = ((dm * g * L_wire) / (E_steel * S)) * 1000;
    const K = (2 * D) / b;
    const dn_mm = K * dL_mm;
    const visAng = Math.min(22, Math.atan((dL_mm / 10) / b) * (180 / Math.PI) * 28);
    const mirX = 160, mirY = 145, scaleX = 520;
    const rad = (visAng * Math.PI) / 180, rad2 = (2 * visAng * Math.PI) / 180;
    const hitY = Math.max(24, Math.min(256, mirY - Math.tan(rad2) * (scaleX - mirX)));

    stage.innerHTML = `
      <div class="phy-canvas-wrap" style="margin:0">
        <svg viewBox="0 0 600 280" aria-label="光杠杆光路示意图">
          <rect width="600" height="280" fill="#0F1A22"/>
          <line x1="60" y1="240" x2="560" y2="240" stroke="#243847" stroke-width="2"/>
          <line x1="115" y1="20" x2="115" y2="170" stroke="#7CC4FA" stroke-width="3"/>
          <rect x="97" y="${170 + Math.min(26, dL_mm * 16)}" width="36" height="32" rx="6" fill="#FFC800" stroke="#DEA300" stroke-width="2"/>
          <text x="115" y="${191 + Math.min(26, dL_mm * 16)}" text-anchor="middle" fill="#18252E" font-size="11" font-weight="800">+${dm}kg</text>
          <line x1="115" y1="${145 + Math.min(18, dL_mm * 14)}" x2="${mirX}" y2="${mirY}" stroke="#8BE9B5" stroke-width="4" stroke-linecap="round"/>
          <circle cx="${mirX}" cy="${mirY}" r="5" fill="#58CC02"/>
          <g transform="translate(${mirX},${mirY}) rotate(${visAng})">
            <line x1="0" y1="-34" x2="0" y2="34" stroke="#E5F6FF" stroke-width="6" stroke-linecap="round"/>
            <line x1="-4" y1="-34" x2="-4" y2="34" stroke="#1CB0F6" stroke-width="2"/>
          </g>
          <line x1="${mirX}" y1="${mirY}" x2="${mirX + 110 * Math.cos(rad)}" y2="${mirY - 110 * Math.sin(rad)}" stroke="#7D95A5" stroke-width="1.5" stroke-dasharray="5,5"/>
          <line x1="${scaleX}" y1="${mirY}" x2="${mirX}" y2="${mirY}" stroke="#FFC800" stroke-width="2.5" stroke-dasharray="6,4"/>
          <line x1="${mirX}" y1="${mirY}" x2="${scaleX}" y2="${hitY}" stroke="#FF4B4B" stroke-width="3"/>
          <circle cx="${scaleX}" cy="${hitY}" r="5.5" fill="#FF4B4B"/>
          <rect x="${scaleX}" y="22" width="16" height="220" rx="4" fill="#1E313E" stroke="#4F6B7E" stroke-width="1.5"/>
          ${Array.from({ length: 11 }, (_, i) => `<line x1="${scaleX}" y1="${35 + i * 20}" x2="${scaleX + (i % 2 === 0 ? 11 : 7)}" y2="${35 + i * 20}" stroke="#9BB4C4" stroke-width="1.4"/>`).join('')}
          <rect x="${scaleX + 20}" y="${mirY - 10}" width="44" height="20" rx="5" fill="#1CB0F6"/>
          <text x="${scaleX + 42}" y="${mirY + 4}" text-anchor="middle" fill="#0F1A22" font-size="10" font-weight="800">望远镜</text>
          <text x="115" y="258" text-anchor="middle" fill="#8BE9B5" font-size="11">钢丝 d=${d.toFixed(2)}mm</text>
          <text x="165" y="258" fill="#5CCBFF" font-size="11">镜脚 b=${b.toFixed(1)}cm</text>
          <text x="340" y="258" text-anchor="middle" fill="#FFC800" font-size="11">镜尺距 D=${D}cm（反射角 2θ）</text>
          <text x="${scaleX - 10}" y="${Math.max(34, hitY - 8)}" text-anchor="end" fill="#FF7A7A" font-size="12" font-weight="800">δn = ${dn_mm.toFixed(2)} mm</text>
        </svg>
      </div>
      <div class="sim-readout" style="margin:0">
        <div class="sim-stat ok"><span>放大倍数 K=2D/b</span><b>${K.toFixed(1)} 倍</b></div>
        <div class="sim-stat"><span>微伸长 ΔL</span><b>${dL_mm.toFixed(3)} mm</b></div>
        <div class="sim-stat warn"><span>标尺读数差 δn</span><b>${dn_mm.toFixed(2)} mm</b></div>
      </div>
      <div class="sim-controls" style="margin:0">
        <label class="sim-ctrl"><div class="sim-ctrl-head"><span>镜尺距 D</span><b>${D} cm</b></div>
          <input type="range" min="60" max="200" step="5" value="${D}" data-k="D" /></label>
        <label class="sim-ctrl"><div class="sim-ctrl-head"><span>镜脚长 b</span><b>${b.toFixed(1)} cm</b></div>
          <input type="range" min="4" max="12" step="0.5" value="${b}" data-k="b" /></label>
        <label class="sim-ctrl"><div class="sim-ctrl-head"><span>增重砝码 Δm</span><b>${dm} kg</b></div>
          <input type="range" min="0" max="8" step="1" value="${dm}" data-k="dm" /></label>
        <label class="sim-ctrl"><div class="sim-ctrl-head"><span>钢丝直径 d</span><b>${d.toFixed(2)} mm</b></div>
          <input type="range" min="0.30" max="0.90" step="0.05" value="${d}" data-k="d" /></label>
      </div>
      <div class="callout callout-teal" style="margin:0">
        <span class="callout-title">提高灵敏度：增大 D、减小 b（K = 2D/b）</span>
        直径 <code>d</code> 减半，伸长量暴增 <strong>4 倍</strong>（因 <code>S ∝ d²</code>），所以 <code>d</code> 是杨氏模量最大误差源！
      </div>`;
    stage.querySelectorAll('input[data-k]').forEach(inp => {
      inp.oninput = () => { leverSt[inp.dataset.k] = Number(inp.value); draw(); };
    });
  };
  draw();
}

// 2. 示波器与李萨如图
function renderScopeSim(stage) {
  stopSimAnim();
  const isYT = scopeSt.mode === 'yt';
  const ratio = scopeSt.fy / scopeSt.fx;
  const nearInt = Math.round(ratio);
  const isSynced = Math.abs(ratio - nearInt) < 0.02 && nearInt >= 1;
  const Upp = scopeSt.Um * 2, Ueff = Upp / (2 * Math.SQRT2), Hdiv = Upp / scopeSt.K;
  const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));
  const gVal = gcd(Math.round(scopeSt.lissFy), Math.round(scopeSt.lissFx));
  const Nx = Math.round(scopeSt.lissFy) / gVal, Ny = Math.round(scopeSt.lissFx) / gVal;

  stage.innerHTML = `
    <div class="sim-seg">
      <button type="button" class="sim-seg-btn ${isYT ? 'active' : ''}" data-sm="yt">Y-T 波形同步</button>
      <button type="button" class="sim-seg-btn ${!isYT ? 'active' : ''}" data-sm="xy">X-Y 李萨如图</button>
    </div>
    <div class="phy-canvas-wrap" style="margin:0"><canvas id="scope-canvas" width="600" height="270"></canvas></div>
    ${isYT ? `
      <div class="sim-readout" style="margin:0">
        <div class="sim-stat ${isSynced ? 'ok' : 'bad'}"><span>同步状态</span><b>${isSynced ? `稳定 · ${nearInt} 周期` : '未同步 · 漂移'}</b></div>
        <div class="sim-stat"><span>峰—峰值 Upp</span><b>${Upp.toFixed(1)} V (${Hdiv.toFixed(1)}格)</b></div>
        <div class="sim-stat warn"><span>有效值 U</span><b>${Ueff.toFixed(2)} V</b></div>
      </div>
      <div class="sim-controls" style="margin:0">
        <label class="sim-ctrl"><div class="sim-ctrl-head"><span>信号频率 fy</span><b>${scopeSt.fy} Hz</b></div>
          <input type="range" min="100" max="600" step="20" value="${scopeSt.fy}" data-k="fy" /></label>
        <label class="sim-ctrl"><div class="sim-ctrl-head"><span>扫描频率 fx</span><b>${scopeSt.fx} Hz</b></div>
          <input type="range" min="50" max="400" step="10" value="${scopeSt.fx}" data-k="fx" /></label>
        <label class="sim-ctrl"><div class="sim-ctrl-head"><span>峰值电压 Um</span><b>${scopeSt.Um.toFixed(1)} V</b></div>
          <input type="range" min="1" max="8" step="0.5" value="${scopeSt.Um}" data-k="Um" /></label>
        <label class="sim-ctrl"><div class="sim-ctrl-head"><span>Y 衰减 K</span><b>${scopeSt.K} V/div</b></div>
          <input type="range" min="1" max="5" step="1" value="${scopeSt.K}" data-k="K" /></label>
      </div>
      <div class="callout ${isSynced ? 'callout-teal' : 'callout-red'}" style="margin:0">
        <span class="callout-title">${isSynced ? '✓ 满足 Tx = n·Ty，波形静止' : '✗ 非整数倍，波形正在左右移动'}</span>
        试试 <code>fy = 400 Hz, fx = 200 Hz</code>（显 2 周期）或 <code>300 / 100 Hz</code>（显 3 周期）。
      </div>` : `
      <div class="sim-presets">
        <button type="button" class="mini-pill-btn" data-lp="50,50,90">1:1 圆</button>
        <button type="button" class="mini-pill-btn" data-lp="50,100,90">2:1</button>
        <button type="button" class="mini-pill-btn" data-lp="100,50,90">1:2 真题</button>
        <button type="button" class="mini-pill-btn" data-lp="100,150,45">3:2</button>
        <button type="button" class="mini-pill-btn" data-lp="150,100,60">2:3</button>
      </div>
      <div class="sim-readout" style="margin:0">
        <div class="sim-stat ok"><span>水平切点 Nx</span><b>${Nx}</b></div>
        <div class="sim-stat ok"><span>竖直切点 Ny</span><b>${Ny}</b></div>
        <div class="sim-stat warn"><span>fy / fx = Nx / Ny</span><b>${Nx} : ${Ny}</b></div>
      </div>
      <div class="sim-controls" style="margin:0">
        <label class="sim-ctrl"><div class="sim-ctrl-head"><span>X 标准 fx</span><b>${scopeSt.lissFx} Hz</b></div>
          <input type="range" min="25" max="200" step="25" value="${scopeSt.lissFx}" data-k="lissFx" /></label>
        <label class="sim-ctrl"><div class="sim-ctrl-head"><span>Y 待测 fy</span><b>${scopeSt.lissFy} Hz</b></div>
          <input type="range" min="25" max="200" step="25" value="${scopeSt.lissFy}" data-k="lissFy" /></label>
        <label class="sim-ctrl"><div class="sim-ctrl-head"><span>相位差 Δφ</span><b>${scopeSt.phase}°</b></div>
          <input type="range" min="0" max="180" step="15" value="${scopeSt.phase}" data-k="phase" /></label>
      </div>
      <div class="callout callout-indigo" style="margin:0">
        <span class="callout-title">X-Y 模式必关内部锯齿波扫描</span>
        水平切点 <code>Nx</code> 对纵轴 <code>fy</code>，竖直切点 <code>Ny</code> 对横轴 <code>fx</code>；图形翻滚只能微调信号源频率，调触发无效！
      </div>`}`;

  stage.querySelectorAll('[data-sm]').forEach(b => { b.onclick = () => { scopeSt.mode = b.dataset.sm; renderScopeSim(stage); }; });
  stage.querySelectorAll('[data-lp]').forEach(b => {
    b.onclick = () => { const [fx, fy, ph] = b.dataset.lp.split(',').map(Number); scopeSt.lissFx = fx; scopeSt.lissFy = fy; scopeSt.phase = ph; renderScopeSim(stage); };
  });
  stage.querySelectorAll('input[data-k]').forEach(inp => { inp.oninput = () => { scopeSt[inp.dataset.k] = Number(inp.value); renderScopeSim(stage); }; });

  const canvas = stage.querySelector('#scope-canvas');
  const ctx = canvas.getContext('2d');
  let drift = 0;
  const paint = () => {
    const W = canvas.width, H = canvas.height;
    ctx.fillStyle = '#081813'; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(88, 204, 2, 0.22)'; ctx.lineWidth = 1;
    for (let i = 1; i < 10; i++) { ctx.beginPath(); ctx.moveTo((W / 10) * i, 0); ctx.lineTo((W / 10) * i, H); ctx.stroke(); }
    for (let j = 1; j < 6; j++) { ctx.beginPath(); ctx.moveTo(0, (H / 6) * j); ctx.lineTo(W, (H / 6) * j); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(88, 204, 2, 0.45)';
    ctx.beginPath(); ctx.moveTo(0, H / 2); ctx.lineTo(W, H / 2); ctx.moveTo(W / 2, 0); ctx.lineTo(W / 2, H); ctx.stroke();
    ctx.strokeStyle = '#58FF6B'; ctx.lineWidth = 2.8; ctx.shadowColor = '#58FF6B'; ctx.shadowBlur = 10; ctx.beginPath();
    if (scopeSt.mode === 'yt') {
      const cyc = scopeSt.fy / scopeSt.fx, ampPx = (scopeSt.Um / scopeSt.K) * (H / 6);
      for (let x = 0; x <= W; x += 2) {
        const y = H / 2 - ampPx * Math.sin(2 * Math.PI * cyc * (x / W) + drift);
        if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke(); ctx.shadowBlur = 0;
      if (!isSynced) { drift += 0.08 * (ratio - nearInt); scopeAnim = requestAnimationFrame(paint); }
    } else {
      const radPh = (scopeSt.phase * Math.PI) / 180, rx = 180, ry = 102;
      for (let i = 0; i <= 720; i++) {
        const t = (i / 720) * 2 * Math.PI;
        const x = W / 2 + rx * Math.sin(Ny * t), y = H / 2 - ry * Math.sin(Nx * t + radPh);
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke(); ctx.shadowBlur = 0;
      ctx.setLineDash([5, 5]); ctx.lineWidth = 1.4;
      ctx.strokeStyle = '#FFC800'; ctx.beginPath(); ctx.moveTo(W / 2 - rx - 24, H / 2 - ry); ctx.lineTo(W / 2 + rx + 24, H / 2 - ry); ctx.stroke();
      ctx.strokeStyle = '#1CB0F6'; ctx.beginPath(); ctx.moveTo(W / 2 + rx, H / 2 - ry - 16); ctx.lineTo(W / 2 + rx, H / 2 + ry + 16); ctx.stroke();
      ctx.setLineDash([]);
    }
  };
  paint();
}

// 3. 惠斯通电桥与电表改装
function renderBridgeSim(stage) {
  const draw = () => {
    const isBr = bridgeSt.sub === 'bridge';
    const R0 = bridgeSt.d1000 * 1000 + bridgeSt.d100 * 100 + bridgeSt.d10 * 10 + bridgeSt.d1;
    const RxEst = R0 * bridgeSt.ratio;
    const relDiff = (RxEst - bridgeSt.rxTarget) / bridgeSt.rxTarget;
    const needleDeg = Math.max(-42, Math.min(42, relDiff * 180));
    const balanced = Math.abs(relDiff) < 0.0025;
    const full4 = bridgeSt.d1000 > 0;

    const IgA = bridgeSt.Ig * 1e-6, isAm = bridgeSt.meterKind === 'ammeter';
    const exactR = isAm ? (IgA * bridgeSt.Rg) / (bridgeSt.targetI * 1e-3 - IgA) : (bridgeSt.targetU / IgA) - bridgeSt.Rg;
    const actualR = exactR * (1 + bridgeSt.devPct / 100);
    const modPct = isAm
      ? (((bridgeSt.targetI * 1e-3) * (actualR / (actualR + bridgeSt.Rg))) / IgA) * 100
      : ((bridgeSt.targetU / (actualR + bridgeSt.Rg)) / IgA) * 100;

    stage.innerHTML = `
      <div class="sim-seg">
        <button type="button" class="sim-seg-btn ${isBr ? 'active' : ''}" data-sub="bridge">惠斯通电桥调平</button>
        <button type="button" class="sim-seg-btn ${!isBr ? 'active' : ''}" data-sub="meter">电表改装与校准</button>
      </div>
      ${isBr ? `
        <div class="sim-presets">
          <button type="button" class="mini-pill-btn ${bridgeSt.rxTarget === 486.5 ? 'on' : ''}" data-rx="486.5">未知 A (~500Ω)</button>
          <button type="button" class="mini-pill-btn ${bridgeSt.rxTarget === 37.42 ? 'on' : ''}" data-rx="37.42">未知 B (~37Ω)</button>
          <button type="button" class="mini-pill-btn ${bridgeSt.rxTarget === 6240 ? 'on' : ''}" data-rx="6240">未知 C (~6.2kΩ)</button>
        </div>
        <div class="phy-canvas-wrap" style="margin:0;padding:12px;text-align:center;">
          <svg viewBox="0 0 560 155" style="max-width:560px;margin:0 auto;">
            <path d="M180 135 A 100 100 0 0 1 380 135" fill="none" stroke="#3C5361" stroke-width="14" stroke-linecap="round"/>
            <line x1="280" y1="30" x2="280" y2="48" stroke="#58CC02" stroke-width="4"/>
            <text x="280" y="22" text-anchor="middle" fill="#89E219" font-size="12" font-weight="800">0 (平衡)</text>
            <text x="165" y="138" fill="#FF7A7A" font-size="11" font-weight="800">− 偏左</text>
            <text x="395" y="138" fill="#5CCBFF" font-size="11" font-weight="800">+ 偏右</text>
            <g transform="translate(280,135) rotate(${needleDeg})">
              <line x1="0" y1="0" x2="0" y2="-92" stroke="${balanced ? '#58CC02' : '#FFC800'}" stroke-width="4" stroke-linecap="round"/>
              <circle cx="0" cy="0" r="8" fill="#E5F6FF"/>
            </g>
            <text x="280" y="152" text-anchor="middle" fill="#C9DAE4" font-size="11">接通先 B 后 G · 断开先 G 后 B</text>
          </svg>
        </div>
        <div class="sim-readout" style="margin:0">
          <div class="sim-stat ${balanced ? 'ok' : 'warn'}"><span>电桥状态</span><b>${balanced ? '✓ 归零平衡' : relDiff < 0 ? '偏左 (偏小)' : '偏右 (偏大)'}</b></div>
          <div class="sim-stat"><span>测量值 K×R₀</span><b>${RxEst.toFixed(2)} Ω</b></div>
          <div class="sim-stat ${full4 ? 'ok' : 'bad'}"><span>四位有效盘</span><b>${full4 ? '✓ 已用满 4 位' : '换比率用千位!'}</b></div>
        </div>
        <div class="sim-presets">
          ${[0.01, 0.1, 1, 10].map(k => `<button type="button" class="mini-pill-btn ${bridgeSt.ratio === k ? 'on' : ''}" data-rat="${k}">比率 ×${k}</button>`).join('')}
        </div>
        <div class="sim-controls" style="margin:0">
          <label class="sim-ctrl"><div class="sim-ctrl-head"><span>×1000</span><b>${bridgeSt.d1000}</b></div><input type="range" min="0" max="9" value="${bridgeSt.d1000}" data-bk="d1000" /></label>
          <label class="sim-ctrl"><div class="sim-ctrl-head"><span>×100</span><b>${bridgeSt.d100}</b></div><input type="range" min="0" max="9" value="${bridgeSt.d100}" data-bk="d100" /></label>
          <label class="sim-ctrl"><div class="sim-ctrl-head"><span>×10</span><b>${bridgeSt.d10}</b></div><input type="range" min="0" max="9" value="${bridgeSt.d10}" data-bk="d10" /></label>
          <label class="sim-ctrl"><div class="sim-ctrl-head"><span>×1</span><b>${bridgeSt.d1}</b></div><input type="range" min="0" max="9" value="${bridgeSt.d1}" data-bk="d1" /></label>
        </div>` : `
        <div class="sim-presets">
          <button type="button" class="mini-pill-btn ${isAm ? 'on' : ''}" data-mk="ammeter">改装毫安表（并 Rs）</button>
          <button type="button" class="mini-pill-btn ${!isAm ? 'on' : ''}" data-mk="voltmeter">改装电压表（串 Rv）</button>
        </div>
        <div class="sim-readout" style="margin:0">
          <div class="sim-stat ok"><span>理论 ${isAm ? 'Rs' : 'Rv'}</span><b>${exactR >= 1000 ? (exactR / 1000).toFixed(2) + ' kΩ' : exactR.toFixed(2) + ' Ω'}</b></div>
          <div class="sim-stat ${Math.abs(modPct - 100) < 0.5 ? 'ok' : modPct < 100 ? 'warn' : 'bad'}"><span>标准满偏时示值</span><b>${modPct.toFixed(1)}% (${modPct < 99.5 ? '未满' : modPct > 100.5 ? '超满' : '满偏'})</b></div>
        </div>
        <div class="sim-controls" style="margin:0">
          <label class="sim-ctrl"><div class="sim-ctrl-head"><span>表头满偏 Ig</span><b>${bridgeSt.Ig} μA</b></div><input type="range" min="50" max="200" step="50" value="${bridgeSt.Ig}" data-bk="Ig" /></label>
          <label class="sim-ctrl"><div class="sim-ctrl-head"><span>表头内阻 Rg</span><b>${bridgeSt.Rg} Ω</b></div><input type="range" min="100" max="2000" step="100" value="${bridgeSt.Rg}" data-bk="Rg" /></label>
          ${isAm
            ? `<label class="sim-ctrl"><div class="sim-ctrl-head"><span>目标量程 I</span><b>${bridgeSt.targetI} mA</b></div><input type="range" min="5" max="50" step="5" value="${bridgeSt.targetI}" data-bk="targetI" /></label>`
            : `<label class="sim-ctrl"><div class="sim-ctrl-head"><span>目标量程 U</span><b>${bridgeSt.targetU} V</b></div><input type="range" min="5" max="100" step="5" value="${bridgeSt.targetU}" data-bk="targetU" /></label>`}
          <label class="sim-ctrl"><div class="sim-ctrl-head"><span>电阻偏差</span><b>${bridgeSt.devPct > 0 ? '+' : ''}${bridgeSt.devPct}%</b></div><input type="range" min="-20" max="20" step="5" value="${bridgeSt.devPct}" data-bk="devPct" /></label>
        </div>
        <div class="callout ${bridgeSt.devPct === 0 ? 'callout-teal' : 'callout-amber'}" style="margin:0">
          <span class="callout-title">校准反推规律</span>
          ${isAm
            ? (bridgeSt.devPct < 0 ? 'Rs 偏小 → 分流过多 → 改装表【未满刻度】，应调大 Rs！'
              : bridgeSt.devPct > 0 ? 'Rs 偏大 → 分流不足 → 改装表【超满刻度】，应调小 Rs！'
              : '拖动“电阻偏差”看电流表并联 Rs 偏小/偏大时如何偏离满刻度。')
            : (bridgeSt.devPct > 0 ? 'Rv 偏大 → 回路电流偏小 → 改装表【未满刻度】，应调小 Rv！'
              : bridgeSt.devPct < 0 ? 'Rv 偏小 → 回路电流偏大 → 改装表【超满刻度】，应调大 Rv！'
              : '拖动“电阻偏差”对比电压表串联 Rv 与电流表相反的偏离方向！')}
        </div>`}`;

    stage.querySelectorAll('[data-sub]').forEach(b => { b.onclick = () => { bridgeSt.sub = b.dataset.sub; draw(); }; });
    stage.querySelectorAll('[data-rx]').forEach(b => { b.onclick = () => { bridgeSt.rxTarget = Number(b.dataset.rx); draw(); }; });
    stage.querySelectorAll('[data-rat]').forEach(b => { b.onclick = () => { bridgeSt.ratio = Number(b.dataset.rat); draw(); }; });
    stage.querySelectorAll('[data-mk]').forEach(b => { b.onclick = () => { bridgeSt.meterKind = b.dataset.mk; draw(); }; });
    stage.querySelectorAll('input[data-bk]').forEach(inp => { inp.oninput = () => { bridgeSt[inp.dataset.bk] = Number(inp.value); draw(); }; });
  };
  draw();
}

// 4. 薄透镜共轭光具座
function renderLensSim(stage) {
  const draw = () => {
    const { f, D } = lensSt;
    const canConj = D > 4 * f;
    const d = canConj ? Math.sqrt(D * D - 4 * f * D) : 0;
    const x1 = canConj ? (D - d) / 2 : D / 2, x2 = canConj ? (D + d) / 2 : D / 2;
    const x = Math.max(f + 2, Math.min(D - 4, lensSt.x));
    lensSt.x = x;
    const v = (x * f) / (x - f), imgPos = x + v, mag = -v / x, isSharp = Math.abs(imgPos - D) < 1.2;
    const toPx = cm => 40 + (cm / 120) * 520;
    const objX = toPx(0), lensX = toPx(x), scrX = toPx(D), imgX = Math.min(585, toPx(imgPos));
    const axisY = 135, objH = 42, imgH = Math.max(-88, Math.min(88, -objH * (v / x)));

    stage.innerHTML = `
      <div class="phy-canvas-wrap" style="margin:0">
        <svg viewBox="0 0 600 255" aria-label="薄透镜光路图">
          <rect width="600" height="255" fill="#0F1A22"/>
          <line x1="20" y1="${axisY}" x2="585" y2="${axisY}" stroke="#3C5361" stroke-width="1.6" stroke-dasharray="6,4"/>
          <rect x="30" y="222" width="540" height="10" rx="4" fill="#233745"/>
          ${canConj ? `<circle cx="${toPx(x1)}" cy="227" r="5" fill="#58CC02"/><circle cx="${toPx(x2)}" cy="227" r="5" fill="#58CC02"/><text x="${toPx(x1)}" y="248" text-anchor="middle" fill="#89E219" font-size="10">x₁=${x1.toFixed(1)}</text><text x="${toPx(x2)}" y="248" text-anchor="middle" fill="#89E219" font-size="10">x₂=${x2.toFixed(1)}</text>` : ''}
          <line x1="${objX}" y1="${axisY}" x2="${objX}" y2="${axisY - objH}" stroke="#FFC800" stroke-width="4" stroke-linecap="round"/>
          <polygon points="${objX},${axisY - objH - 8} ${objX - 5},${axisY - objH + 3} ${objX + 5},${axisY - objH + 3}" fill="#FFC800"/>
          <ellipse cx="${lensX}" cy="${axisY}" rx="7" ry="60" fill="rgba(28,176,246,0.28)" stroke="#1CB0F6" stroke-width="2.5"/>
          <line x1="${objX}" y1="${axisY - objH}" x2="${lensX}" y2="${axisY - objH}" stroke="#FFC800" stroke-width="1.8" opacity="0.85"/>
          <line x1="${lensX}" y1="${axisY - objH}" x2="${imgX}" y2="${axisY - imgH}" stroke="#FF7A7A" stroke-width="1.8" opacity="0.85"/>
          <line x1="${objX}" y1="${axisY - objH}" x2="${imgX}" y2="${axisY - imgH}" stroke="#8BE9B5" stroke-width="1.8" opacity="0.8"/>
          <line x1="${imgX}" y1="${axisY}" x2="${imgX}" y2="${axisY - imgH}" stroke="#FF4B4B" stroke-width="3.5" stroke-linecap="round"/>
          <line x1="${scrX}" y1="40" x2="${scrX}" y2="215" stroke="${isSharp ? '#58CC02' : '#7D95A5'}" stroke-width="4"/>
          <text x="${scrX}" y="33" text-anchor="middle" fill="${isSharp ? '#89E219' : '#C9DAE4'}" font-size="11" font-weight="800">${isSharp ? '✓ 像屏清晰' : '像屏 D=' + D}</text>
        </svg>
      </div>
      ${canConj ? `<div class="sim-presets"><button type="button" class="mini-pill-btn" data-snap="${x1.toFixed(1)}">跳放大像 x₁=${x1.toFixed(1)}</button><button type="button" class="mini-pill-btn" data-snap="${x2.toFixed(1)}">跳缩小像 x₂=${x2.toFixed(1)}</button></div>` : ''}
      <div class="sim-readout" style="margin:0">
        <div class="sim-stat ${canConj ? 'ok' : 'bad'}"><span>D > 4f (${4 * f}cm)</span><b>${canConj ? `✓ d=${d.toFixed(1)}cm` : '✗ 无二次成像'}</b></div>
        <div class="sim-stat"><span>放大率 |v/u|</span><b>${Math.abs(mag).toFixed(2)}×</b></div>
        <div class="sim-stat ok"><span>(D²−d²)/(4D)</span><b>${canConj ? ((D * D - d * d) / (4 * D)).toFixed(2) + ' cm' : '—'}</b></div>
      </div>
      <div class="sim-controls" style="margin:0">
        <label class="sim-ctrl"><div class="sim-ctrl-head"><span>焦距 f</span><b>${f} cm</b></div><input type="range" min="10" max="24" step="1" value="${f}" data-lk="f" /></label>
        <label class="sim-ctrl"><div class="sim-ctrl-head"><span>物像距 D</span><b>${D} cm</b></div><input type="range" min="40" max="115" step="1" value="${D}" data-lk="D" /></label>
        <label class="sim-ctrl"><div class="sim-ctrl-head"><span>透镜位置 x</span><b>${x.toFixed(1)} cm</b></div><input type="range" min="${f + 2}" max="${Math.max(f + 3, D - 4)}" step="0.5" value="${x}" data-lk="x" /></label>
      </div>`;
    stage.querySelectorAll('[data-snap]').forEach(b => { b.onclick = () => { lensSt.x = Number(b.dataset.snap); draw(); }; });
    stage.querySelectorAll('input[data-lk]').forEach(inp => { inp.oninput = () => { lensSt[inp.dataset.lk] = Number(inp.value); draw(); }; });
  };
  draw();
}

// 5. 牛顿环显微镜
function renderNewtonSim(stage) {
  const draw = () => {
    const { R, n, lam } = newtonSt;
    const lamM = lam * 1e-9;
    const d10 = 2 * Math.sqrt((10 * R * lamM) / n) * 1000;
    const d20 = 2 * Math.sqrt((20 * R * lamM) / n) * 1000;
    stage.innerHTML = `
      <div class="sim-presets">
        <button type="button" class="mini-pill-btn ${lam === 589.3 ? 'on' : ''}" data-lam="589.3">钠黄光 589.3nm</button>
        <button type="button" class="mini-pill-btn ${lam === 632.8 ? 'on' : ''}" data-lam="632.8">红光 632.8nm</button>
        <button type="button" class="mini-pill-btn ${lam === 546.1 ? 'on' : ''}" data-lam="546.1">绿光 546.1nm</button>
      </div>
      <div class="phy-canvas-wrap" style="margin:0;text-align:center;"><canvas id="newton-canvas" width="560" height="250"></canvas></div>
      <div class="sim-readout" style="margin:0">
        <div class="sim-stat"><span>D₁₀ / D₂₀</span><b>${d10.toFixed(2)} / ${d20.toFixed(2)} mm</b></div>
        <div class="sim-stat ok"><span>D₂₀² − D₁₀²</span><b>${(d20 * d20 - d10 * d10).toFixed(2)} mm²</b></div>
        <div class="sim-stat warn"><span>折射率 n</span><b>${n.toFixed(2)} ${n === 1 ? '空气' : n < 1.38 ? '水' : '油'}</b></div>
      </div>
      <div class="sim-controls" style="margin:0">
        <label class="sim-ctrl"><div class="sim-ctrl-head"><span>曲率半径 R</span><b>${R.toFixed(2)} m</b></div><input type="range" min="0.5" max="2.5" step="0.1" value="${R}" data-nk="R" /></label>
        <label class="sim-ctrl"><div class="sim-ctrl-head"><span>介质折射率 n</span><b>${n.toFixed(2)}</b></div><input type="range" min="1.00" max="1.60" step="0.05" value="${n}" data-nk="n" /></label>
        <label class="sim-ctrl"><div class="sim-ctrl-head"><span>叉丝单向移动</span><b>${newtonSt.crossX.toFixed(2)} mm</b></div><input type="range" min="-4.0" max="4.0" step="0.1" value="${newtonSt.crossX}" data-nk="crossX" /></label>
      </div>
      <div class="callout callout-teal" style="margin:0">
        <span class="callout-title">充液向中心收缩变密 · (D空 / D液)² = n</span>
        中心 0 级暗斑（半波损失），内疏外密；测 <code>D₂₀²−D₁₀²</code> 消除接触形变与级次误差。
      </div>`;

    const canvas = stage.querySelector('#newton-canvas');
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height, cx = W / 2, cy = H / 2;
    const img = ctx.createImageData(W, H), data = img.data;
    const rgb = lam === 589.3 ? [255, 206, 40] : lam === 632.8 ? [255, 75, 75] : [60, 235, 110];
    const scaleMmPerPx = 9.0 / H;
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const idx = (y * W + x) * 4;
        if (Math.hypot(x - cx, y - cy) > H * 0.46) {
          data[idx] = 15; data[idx + 1] = 26; data[idx + 2] = 34; data[idx + 3] = 255;
        } else {
          const rM = Math.hypot((x - cx) * scaleMmPerPx, (y - cy) * scaleMmPerPx) * 1e-3;
          const inten = Math.pow(Math.sin(Math.PI * n * rM * rM / (R * lamM)), 2);
          data[idx] = Math.round(rgb[0] * inten); data[idx + 1] = Math.round(rgb[1] * inten); data[idx + 2] = Math.round(rgb[2] * inten); data[idx + 3] = 255;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    ctx.strokeStyle = '#3C5361'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx, cy, H * 0.46, 0, Math.PI * 2); ctx.stroke();
    const xPx = cx + newtonSt.crossX / scaleMmPerPx;
    ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.moveTo(xPx, 10); ctx.lineTo(xPx, H - 10); ctx.moveTo(cx - H * 0.46, cy); ctx.lineTo(cx + H * 0.46, cy); ctx.stroke();

    stage.querySelectorAll('[data-lam]').forEach(b => { b.onclick = () => { newtonSt.lam = Number(b.dataset.lam); draw(); }; });
    stage.querySelectorAll('input[data-nk]').forEach(inp => { inp.oninput = () => { newtonSt[inp.dataset.nk] = Number(inp.value); draw(); }; });
  };
  draw();
}

// 6. 单缝衍射光强分布仪
function renderSlitSim(stage) {
  const draw = () => {
    const { a, L, n, light } = slitSt;
    const isWhite = light === 'white';
    const lamNm = isWhite ? 550 : Number(light);
    const lamEff = (lamNm * 1e-9) / n;
    const dx0_mm = (2 * lamEff * L / (a * 1e-3)) * 1000, dx1_mm = dx0_mm / 2;

    stage.innerHTML = `
      <div class="sim-presets">
        <button type="button" class="mini-pill-btn ${light === '632.8' ? 'on' : ''}" data-lt="632.8">红光 632.8</button>
        <button type="button" class="mini-pill-btn ${light === '546.1' ? 'on' : ''}" data-lt="546.1">绿光 546.1</button>
        <button type="button" class="mini-pill-btn ${light === '435.8' ? 'on' : ''}" data-lt="435.8">紫光 435.8</button>
        <button type="button" class="mini-pill-btn ${isWhite ? 'on' : ''}" data-lt="white">🌈 白光</button>
      </div>
      <div class="phy-canvas-wrap" style="margin:0"><canvas id="slit-canvas" width="600" height="255"></canvas></div>
      <div class="sim-readout" style="margin:0">
        <div class="sim-stat ok"><span>中央明纹宽 Δx₀</span><b>${dx0_mm.toFixed(2)} mm</b></div>
        <div class="sim-stat"><span>其余明纹宽 Δx</span><b>${dx1_mm.toFixed(2)} mm</b></div>
        <div class="sim-stat warn"><span>一级相对光强</span><b>4.7%</b></div>
      </div>
      <div class="sim-controls" style="margin:0">
        <label class="sim-ctrl"><div class="sim-ctrl-head"><span>缝宽 a</span><b>${a.toFixed(2)} mm</b></div><input type="range" min="0.05" max="0.35" step="0.01" value="${a}" data-sk="a" /></label>
        <label class="sim-ctrl"><div class="sim-ctrl-head"><span>缝屏距 L</span><b>${L.toFixed(2)} m</b></div><input type="range" min="0.6" max="2.0" step="0.1" value="${L}" data-sk="L" /></label>
        <label class="sim-ctrl"><div class="sim-ctrl-head"><span>媒质折射率 n</span><b>${n.toFixed(2)}</b></div><input type="range" min="1.00" max="1.60" step="0.05" value="${n}" data-sk="n" /></label>
      </div>`;

    const canvas = stage.querySelector('#slit-canvas');
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    ctx.fillStyle = '#0B131A'; ctx.fillRect(0, 0, W, H);
    const stripTop = 14, stripH = 68, graphBase = 225, graphAmp = 120, xRangeMm = 30;
    const sinc2 = (u) => (Math.abs(u) < 1e-6 ? 1 : Math.pow(Math.sin(u) / u, 2));
    const colorMap = { '632.8': [255, 65, 65], '546.1': [55, 235, 110], '435.8': [135, 110, 255] };
    for (let px = 0; px < W; px++) {
      const sinPhi = ((((px - W / 2) / (W / 2)) * xRangeMm) * 1e-3) / L;
      if (isWhite) {
        const r = Math.min(255, Math.round(255 * Math.pow(sinc2(Math.PI * (a * 1e-3) * sinPhi / (650e-9 / n)), 0.45)));
        const g = Math.min(255, Math.round(255 * Math.pow(sinc2(Math.PI * (a * 1e-3) * sinPhi / (530e-9 / n)), 0.45)));
        const b = Math.min(255, Math.round(255 * Math.pow(sinc2(Math.PI * (a * 1e-3) * sinPhi / (440e-9 / n)), 0.45)));
        ctx.fillStyle = `rgb(${r},${g},${b})`;
      } else {
        const v = Math.pow(sinc2(Math.PI * (a * 1e-3) * sinPhi / lamEff), 0.48);
        const c = colorMap[light] || [255, 200, 60];
        ctx.fillStyle = `rgb(${Math.round(c[0] * v)},${Math.round(c[1] * v)},${Math.round(c[2] * v)})`;
      }
      ctx.fillRect(px, stripTop, 1, stripH);
    }
    ctx.strokeStyle = '#3C5361'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(20, graphBase); ctx.lineTo(W - 20, graphBase); ctx.stroke();
    ctx.strokeStyle = isWhite ? '#FFC800' : `rgb(${(colorMap[light] || [255, 200, 60]).join(',')})`;
    ctx.lineWidth = 2.6; ctx.beginPath();
    for (let px = 0; px < W; px++) {
      const u = Math.PI * (a * 1e-3) * (((((px - W / 2) / (W / 2)) * xRangeMm) * 1e-3) / L) / lamEff;
      const y = graphBase - graphAmp * sinc2(u);
      if (px === 0) ctx.moveTo(px, y); else ctx.lineTo(px, y);
    }
    ctx.stroke();
    ctx.fillStyle = '#9BB4C4'; ctx.font = 'bold 11px monospace'; ctx.textAlign = 'center';
    [-2, -1, 1, 2].forEach(k => {
      const px = W / 2 + ((k * dx1_mm) / xRangeMm) * (W / 2);
      if (px > 24 && px < W - 24) { ctx.beginPath(); ctx.arc(px, graphBase, 3.5, 0, Math.PI * 2); ctx.fill(); ctx.fillText(`k=${k > 0 ? '+' : ''}${k}`, px, graphBase + 16); }
    });
    ctx.fillStyle = '#89E219'; ctx.fillText(`中央明纹 Δx₀ = ${dx0_mm.toFixed(1)} mm`, W / 2, graphBase - graphAmp - 6);

    stage.querySelectorAll('[data-lt]').forEach(b => { b.onclick = () => { slitSt.light = b.dataset.lt; draw(); }; });
    stage.querySelectorAll('input[data-sk]').forEach(inp => { inp.oninput = () => { slitSt[inp.dataset.sk] = Number(inp.value); draw(); }; });
  };
  draw();
}
