// ============================================================================
// subjects/physics/visual-labs.js — 大学物理实验全部 12 实验独立无极可视化仪器
// 核心架构：DOM 与 <input type="range"> 仅挂载一次，拖动 oninput 零重建 DOM，
// 仅以 requestAnimationFrame 刷新 Canvas / SVG 属性与读数节点，实现 60fps 丝滑无极调节！
// ============================================================================
import { hashOf, escapeHtml } from '../../core.js';

export const SIM_LIST = [
  // 模块一：力学与热学（实验一 ~ 实验四）
  { id: 'visc',     mod: '模块一 · 力学与热学', icon: '🫧', tone: 'p-green', tag: '实验一',   title: '落球法黏滞系数仪',   short: '无极调球径 d、温度 T 与筒径 D，实时观层流收尾与器壁修正' },
  { id: 'gamma',    mod: '模块一 · 力学与热学', icon: '🎈', tone: 'p-blue',  tag: '实验二',   title: '气体比热容比弹簧仪', short: '实时气体弹簧绝热振动，对比单/双/多原子 γ 与等温偏小' },
  { id: 'pendulum', mod: '模块一 · 力学与热学', icon: '🕰️', tone: 'p-gold',  tag: '实验三',   title: '单摆重力加速度仪',   short: '无极调摆长 l 与摆角 θ，直观比较 <5° 小角与大摆角误差' },
  { id: 'lever',    mod: '模块一 · 力学与热学', icon: '🪞', tone: 'p-coral', tag: '实验四',   title: '光杠杆 2θ 放大仪',   short: '无极调镜尺距 D、镜脚 b 与钢丝径 d，实时验算 K = 2D/b' },
  // 模块二：电磁学（实验五 ~ 实验八）
  { id: 'circuit',  mod: '模块二 · 电磁学',     icon: '🔌', tone: 'p-blue',  tag: '实验五',   title: '伏安法与分压限流仪', short: '内接/外接误差实时对比 + 滑线变阻器分压/限流无极滑移' },
  { id: 'scope',    mod: '模块二 · 电磁学',     icon: '📺', tone: 'p-green', tag: '实验六',   title: '示波器与李萨如图',   short: 'Y-T 波形无极调频同步 + X-Y 李萨如图相位与切点比' },
  { id: 'bridge',   mod: '模块二 · 电磁学',     icon: '⚖️', tone: 'p-gold',  tag: '实验七',   title: '惠斯通电桥调平仪',   short: '无极粗/微调标准电阻 R₀ 与比率臂 K，丝滑检流计归零' },
  { id: 'meter',    mod: '模块二 · 电磁学',     icon: '🧭', tone: 'p-coral', tag: '实验八',   title: '电表改装与校准仪',   short: '毫安表并 Rs / 电压表串 Rv，双指针实时演示偏满/未满反推' },
  // 模块三：光学（实验九 ~ 实验十二）
  { id: 'lens',     mod: '模块三 · 光学',       icon: '🔍', tone: 'p-coral', tag: '实验九',   title: '薄透镜共轭光具座',   short: '无极滑动透镜找放大/缩小共轭像，实时验证 D > 4f' },
  { id: 'prism',    mod: '模块三 · 光学',       icon: '🔺', tone: 'p-gold',  tag: '实验十',   title: '分光计与三棱镜光路仪', short: '自准法 / 反射法测顶角 A + 最小偏向角 δmin 测折射率 n' },
  { id: 'newton',   mod: '模块三 · 光学',       icon: '🎯', tone: 'p-blue',  tag: '实验十一', title: '牛顿环等厚显微镜',   short: '无极调曲率 R、折射率 n 与叉丝位置，观察充液收缩变密' },
  { id: 'slit',     mod: '模块三 · 光学',       icon: '🌈', tone: 'p-green', tag: '实验十二', title: '单缝衍射光强分布仪', short: '无极调缝宽 a、屏距 L 与折射率 n，观中央 2 倍宽与白光色散' }
];

export function getSimMeta(id) {
  return SIM_LIST.find(s => s.id === id) || null;
}

let activeRaf = null;
let pendingDrawRaf = null;
export function stopSimAnim() {
  if (activeRaf) { cancelAnimationFrame(activeRaf); activeRaf = null; }
  if (pendingDrawRaf) { cancelAnimationFrame(pendingDrawRaf); pendingDrawRaf = null; }
}

function schedulePaint(fn) {
  if (pendingDrawRaf) return;
  pendingDrawRaf = requestAnimationFrame(() => {
    pendingDrawRaf = null;
    fn();
  });
}

// 持久化各仪器当前调节参数（切页后仍保持上次状态）
const viscSt     = { d: 2.00, T: 22.0, D: 50.0, running: true };
const gammaSt    = { f: 5, V: 1400, d: 14.0, p: 101.3, adiab: 96 };
const pendSt     = { l: 0.80, theta: 4.0, g: 9.800 };
const leverSt    = { D: 150.0, b: 7.00, dm: 4.0, d: 0.50 };
const circuitSt  = { sub: 'va', Rx: 200, RA: 4.0, RV: 3000, slide: 45.0, R0: 50, RL: 40 };
const scopeSt    = { mode: 'yt', fy: 200, fx: 100, K: 2.0, Um: 4.0, lissFx: 50, lissFy: 100, phase: 90 };
const bridgeSt   = { rxTarget: 486.5, ratio: 0.1, R0: 4865, fine: 0 };
const meterSt    = { kind: 'ammeter', Ig: 100, Rg: 1000, targetI: 15, targetU: 20, devPct: 0, loadPct: 100 };
const lensSt     = { f: 15.0, D: 75.0, x: 25.0 };
const prismSt    = { mode: 'min', A: 60.0, n: 1.520, i1: 49.5 };
const newtonSt   = { R: 1.00, n: 1.00, lam: 589.3, crossX: 0 };
const slitSt     = { a: 0.12, L: 1.20, n: 1.00, light: '632.8' };

// ============================================================================
// 实验室总览页（按三大实验模块分组呈现全部 12 台独立可视化仪器）
// ============================================================================
export function renderPlaygroundHub(container) {
  stopSimAnim();
  const mods = ['模块一 · 力学与热学', '模块二 · 电磁学', '模块三 · 光学'];
  container.innerHTML = `
    <div class="sim-hub-wrap view-fade">
      <p class="sim-hub-lead">全 12 个必考物理实验一对一独立可视化仪器，滑块支持 60fps 无极丝滑调节。</p>
      ${mods.map(mod => {
        const list = SIM_LIST.filter(s => s.mod === mod);
        return `
          <div class="code-group">
            <div class="cg-head"><span>${escapeHtml(mod)}</span><span>${list.length} 台</span></div>
            <div class="practice-cards">
              ${list.map(s => `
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
      }).join('')}
    </div>`;
}

export function renderSingleSim(container, simId) {
  stopSimAnim();
  const idx = SIM_LIST.findIndex(s => s.id === simId);
  const safeIdx = idx >= 0 ? idx : 0;
  const next = SIM_LIST[(safeIdx + 1) % SIM_LIST.length];

  container.innerHTML = `
    <div class="sim-solo-wrap view-fade">
      <div id="sim-stage" class="sim-solo-stage"></div>
      <div class="sim-solo-foot">
        <a class="duo-btn duo-ghost btn-sm" href="#playground" data-back="#playground">‹ 全部 12 实验</a>
        <a class="duo-btn duo-blue btn-sm" href="${hashOf('playground', next.id)}" data-replace>下一台：${escapeHtml(next.title)} ›</a>
      </div>
    </div>`;

  const stage = container.querySelector('#sim-stage');
  const map = {
    visc: renderViscSim,
    gamma: renderGammaSim,
    pendulum: renderPendulumSim,
    lever: renderLeverSim,
    circuit: renderCircuitSim,
    scope: renderScopeSim,
    bridge: renderBridgeSim,
    meter: renderMeterSim,
    lens: renderLensSim,
    prism: renderPrismSim,
    newton: renderNewtonSim,
    slit: renderSlitSim
  };
  (map[simId] || renderViscSim)(stage);
}

// ============================================================================
// 实验一：落球法测液体黏滞系数（动画落球 + 无极调 d / T / D）
// ============================================================================
function renderViscSim(stage) {
  stopSimAnim();
  stage.innerHTML = `
    <div class="phy-canvas-wrap" style="margin:0"><canvas id="visc-cv" width="560" height="230"></canvas></div>
    <div class="sim-readout" style="margin:0">
      <div class="sim-stat ok"><span>修正黏滞系数 η</span><b id="v-eta">--</b></div>
      <div class="sim-stat"><span>收尾速度 v₀</span><b id="v-vel">--</b></div>
      <div class="sim-stat" id="v-re-box"><span>雷诺数 Re</span><b id="v-re">--</b></div>
    </div>
    <div class="sim-controls" style="margin:0">
      <label class="sim-ctrl"><div class="sim-ctrl-head"><span>钢球直径 d</span><b id="v-lbl-d"></b></div>
        <input type="range" min="1.00" max="4.00" step="0.01" value="${viscSt.d}" data-vk="d" /></label>
      <label class="sim-ctrl"><div class="sim-ctrl-head"><span>蓖麻油温度 T</span><b id="v-lbl-T"></b></div>
        <input type="range" min="15.0" max="45.0" step="0.1" value="${viscSt.T}" data-vk="T" /></label>
      <label class="sim-ctrl"><div class="sim-ctrl-head"><span>量筒内径 D</span><b id="v-lbl-D"></b></div>
        <input type="range" min="20.0" max="120.0" step="0.5" value="${viscSt.D}" data-vk="D" /></label>
    </div>
    <div class="callout callout-teal" style="margin:0">
      <span class="callout-title" id="v-wall-note">有限器壁修正系数</span>
      <code>η = d²(ρ−ρ₀)g / [18v₀(1+2.4d/D)(1+3.3d/2h)]</code>；温度升高 <code>η</code> 急剧下降，直径 <code>d</code> 占 2 次方权重，必须千分尺精测！
    </div>`;

  const cv = stage.querySelector('#visc-cv');
  const ctx = cv.getContext('2d');
  const rhoS = 7800, rhoL = 960, g = 9.8, hMm = 300;
  let ballY = 26, lastTs = 0;

  const compute = () => {
    const { d, T, D } = viscSt;
    const eta = 0.98 * Math.exp(-0.068 * (T - 20)); // Pa·s (蓖麻油典型温度特性)
    const dM = d * 1e-3;
    const kWall = (1 + (2.4 * d) / D) * (1 + (3.3 * d) / (2 * hMm));
    const vInf = (dM * dM * (rhoS - rhoL) * g) / (18 * eta);
    const v0 = vInf / kWall;
    const Re = (rhoL * v0 * dM) / eta;
    return { eta, v0, kWall, Re };
  };

  const syncText = () => {
    const { eta, v0, kWall, Re } = compute();
    stage.querySelector('#v-lbl-d').textContent = `${viscSt.d.toFixed(2)} mm`;
    stage.querySelector('#v-lbl-T').textContent = `${viscSt.T.toFixed(1)} °C`;
    stage.querySelector('#v-lbl-D').textContent = `${viscSt.D.toFixed(1)} mm`;
    stage.querySelector('#v-eta').textContent = `${eta.toFixed(3)} Pa·s`;
    stage.querySelector('#v-vel').textContent = `${(v0 * 100).toFixed(2)} cm/s`;
    stage.querySelector('#v-re').textContent = `${Re.toFixed(3)} ${Re < 0.1 ? '层流✓' : '偏大!'}`;
    stage.querySelector('#v-re-box').className = `sim-stat ${Re < 0.1 ? 'ok' : Re < 0.5 ? 'warn' : 'bad'}`;
    stage.querySelector('#v-wall-note').textContent = `有限器壁修正 ×${kWall.toFixed(3)}（未修正将使 η 偏高 ${((kWall - 1) * 100).toFixed(1)}%）`;
  };

  stage.querySelectorAll('input[data-vk]').forEach(inp => {
    inp.oninput = () => { viscSt[inp.dataset.vk] = Number(inp.value); syncText(); };
  });
  syncText();

  const loop = (ts) => {
    if (!cv.isConnected) { stopSimAnim(); return; }
    const dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016;
    lastTs = ts;
    const { eta, v0, kWall } = compute();
    const W = cv.width, H = cv.height;

    // 根据真实收尾速度平滑映射下落像素速度
    const pxPerSec = Math.min(185, Math.max(10, v0 * 520));
    ballY += pxPerSec * dt;
    if (ballY > H - 22) ballY = 24;

    ctx.fillStyle = '#0F1A22'; ctx.fillRect(0, 0, W, H);
    const cylW = 46 + ((viscSt.D - 20) / 100) * 114;
    const cx = 165, topY = 20, botY = H - 16;

    // 液体随温度变色（冷=深琥珀，热=亮浅金）
    const warm = (viscSt.T - 15) / 30;
    const liqCol = `rgba(${Math.round(205 + 45 * warm)}, ${Math.round(145 + 55 * warm)}, ${Math.round(35 + 45 * warm)}, 0.28)`;
    ctx.fillStyle = liqCol;
    ctx.fillRect(cx - cylW / 2, topY + 12, cylW, botY - topY - 12);
    ctx.strokeStyle = '#5CCBFF'; ctx.lineWidth = 2.4;
    ctx.strokeRect(cx - cylW / 2, topY, cylW, botY - topY);

    // 上下标线 N1, N2（匀速计时段）
    const yN1 = 80, yN2 = 178;
    ctx.setLineDash([5, 4]); ctx.lineWidth = 1.6;
    ctx.strokeStyle = '#89E219';
    ctx.beginPath(); ctx.moveTo(cx - cylW / 2 - 14, yN1); ctx.lineTo(cx + cylW / 2 + 14, yN1); ctx.stroke();
    ctx.strokeStyle = '#FFC800';
    ctx.beginPath(); ctx.moveTo(cx - cylW / 2 - 14, yN2); ctx.lineTo(cx + cylW / 2 + 14, yN2); ctx.stroke();
    ctx.setLineDash([]);
    ctx.font = 'bold 11px monospace'; ctx.fillStyle = '#89E219'; ctx.fillText('N₁ 起点', cx + cylW / 2 + 18, yN1 + 4);
    ctx.fillStyle = '#FFC800'; ctx.fillText('N₂ 终点', cx + cylW / 2 + 18, yN2 + 4);

    // 下落钢球 + 受力矢量箭（重力 mg / 浮力 F浮 / 黏滞阻力 f）
    const ballR = 4.5 + (viscSt.d - 1) * 2.4;
    const inSteady = ballY >= yN1 && ballY <= yN2;
    ctx.beginPath(); ctx.arc(cx, ballY, ballR, 0, Math.PI * 2);
    ctx.fillStyle = inSteady ? '#8BE9B5' : '#E5F6FF'; ctx.fill();
    ctx.strokeStyle = '#1CB0F6'; ctx.lineWidth = 1.6; ctx.stroke();

    // 受力平衡简图（右侧信息区）
    const rx = 385, ry = 108;
    ctx.fillStyle = '#152530'; ctx.beginPath(); ctx.roundRect(305, 22, 232, 186, 12); ctx.fill();
    ctx.strokeStyle = '#2B4252'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = '#FFD84D'; ctx.font = 'bold 12px sans-serif'; ctx.fillText('匀速受力平衡（收尾态）', 322, 44);
    ctx.beginPath(); ctx.arc(rx, ry, 10, 0, Math.PI * 2); ctx.fillStyle = '#7CC4FA'; ctx.fill();
    // mg downward
    ctx.strokeStyle = '#FF6B6B'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(rx, ry + 10); ctx.lineTo(rx, ry + 56); ctx.stroke();
    ctx.fillStyle = '#FF7A7A'; ctx.font = 'bold 11px monospace'; ctx.fillText('mg (重力)', rx + 12, ry + 48);
    // f + Fb upward
    ctx.strokeStyle = '#58CC02'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(rx, ry - 10); ctx.lineTo(rx, ry - 52); ctx.stroke();
    ctx.fillStyle = '#8BE9B5'; ctx.fillText('F浮 + 3πηdv', rx + 12, ry - 36);
    ctx.fillStyle = '#C9DAE4'; ctx.font = '11px monospace';
    ctx.fillText(`筒径比 d/D = ${(viscSt.d / viscSt.D).toFixed(3)}`, 322, 182);
    ctx.fillText(`修正因子 ×${kWall.toFixed(3)} · η=${eta.toFixed(2)}`, 322, 198);

    activeRaf = requestAnimationFrame(loop);
  };
  activeRaf = requestAnimationFrame(loop);
}

// ============================================================================
// 实验二：气体比热容比测量（气体弹簧绝热振动动画 + 无极调 V / d / p / 绝热度）
// ============================================================================
function renderGammaSim(stage) {
  stopSimAnim();
  stage.innerHTML = `
    <div class="sim-presets">
      <button type="button" class="mini-pill-btn ${gammaSt.f === 3 ? 'on' : ''}" data-gf="3">单原子 He/Ar (f=3, γ=1.67)</button>
      <button type="button" class="mini-pill-btn ${gammaSt.f === 5 ? 'on' : ''}" data-gf="5">双原子干空气 (f=5, γ=1.40)</button>
      <button type="button" class="mini-pill-btn ${gammaSt.f === 6 ? 'on' : ''}" data-gf="6">多原子/水蒸气 (f=6, γ=1.33)</button>
    </div>
    <div class="phy-canvas-wrap" style="margin:0"><canvas id="gamma-cv" width="560" height="230"></canvas></div>
    <div class="sim-readout" style="margin:0">
      <div class="sim-stat ok"><span>实测比热容比 γ</span><b id="g-val">--</b></div>
      <div class="sim-stat"><span>振动周期 T</span><b id="g-T">--</b></div>
      <div class="sim-stat" id="g-st-box"><span>热力学过程</span><b id="g-st">--</b></div>
    </div>
    <div class="sim-controls" style="margin:0">
      <label class="sim-ctrl"><div class="sim-ctrl-head"><span>瓶容积 V</span><b id="g-lbl-V"></b></div>
        <input type="range" min="600" max="2400" step="10" value="${gammaSt.V}" data-gk="V" /></label>
      <label class="sim-ctrl"><div class="sim-ctrl-head"><span>管内径 d</span><b id="g-lbl-d"></b></div>
        <input type="range" min="11.0" max="19.0" step="0.05" value="${gammaSt.d}" data-gk="d" /></label>
      <label class="sim-ctrl"><div class="sim-ctrl-head"><span>绝对压强 p</span><b id="g-lbl-p"></b></div>
        <input type="range" min="95.0" max="108.0" step="0.1" value="${gammaSt.p}" data-gk="p" /></label>
      <label class="sim-ctrl"><div class="sim-ctrl-head"><span>绝热程度（快振↔慢振）</span><b id="g-lbl-a"></b></div>
        <input type="range" min="0" max="100" step="1" value="${gammaSt.adiab}" data-gk="adiab" /></label>
    </div>
    <div class="callout callout-indigo" style="margin:0">
      <span class="callout-title">γ = 64mV / (T²pd⁴) · 管径 d 占 4 次方敏感度！</span>
      拖动“绝热程度”到慢振端：气体来得及与外界换热，趋近等温过程（<code>γ → 1</code>），周期 <code>T</code> 变长，实测 <code>γ</code> 系统偏小！
    </div>`;

  const cv = stage.querySelector('#gamma-cv');
  const ctx = cv.getContext('2d');
  const mBall = 0.016; // 16g 钢球
  let phase = 0, lastTs = 0;

  const compute = () => {
    const gammaIdeal = (gammaSt.f + 2) / gammaSt.f;
    const gammaEff = 1 + (gammaIdeal - 1) * (gammaSt.adiab / 100);
    const Vm3 = gammaSt.V * 1e-6;
    const dM = gammaSt.d * 1e-3;
    const pPa = gammaSt.p * 1000;
    const T = Math.sqrt((64 * mBall * Vm3) / (gammaEff * pPa * Math.pow(dM, 4)));
    return { gammaIdeal, gammaEff, T };
  };

  const syncText = () => {
    const { gammaIdeal, gammaEff, T } = compute();
    stage.querySelector('#g-lbl-V').textContent = `${gammaSt.V} cm³`;
    stage.querySelector('#g-lbl-d').textContent = `${gammaSt.d.toFixed(2)} mm`;
    stage.querySelector('#g-lbl-p').textContent = `${gammaSt.p.toFixed(1)} kPa`;
    stage.querySelector('#g-lbl-a').textContent = `${gammaSt.adiab}%`;
    stage.querySelector('#g-val').textContent = `${gammaEff.toFixed(2)} (理论 ${gammaIdeal.toFixed(2)})`;
    stage.querySelector('#g-T').textContent = `${T.toFixed(3)} s`;
    const isAd = gammaSt.adiab >= 85;
    stage.querySelector('#g-st').textContent = isAd ? '✓ 近似绝热' : gammaSt.adiab <= 20 ? '趋近等温 (γ→1)' : '漏热偏小';
    stage.querySelector('#g-st-box').className = `sim-stat ${isAd ? 'ok' : gammaSt.adiab <= 20 ? 'bad' : 'warn'}`;
    stage.querySelectorAll('[data-gf]').forEach(b => b.classList.toggle('on', Number(b.dataset.gf) === gammaSt.f));
  };

  stage.querySelectorAll('[data-gf]').forEach(b => {
    b.onclick = () => { gammaSt.f = Number(b.dataset.gf); syncText(); };
  });
  stage.querySelectorAll('input[data-gk]').forEach(inp => {
    inp.oninput = () => { gammaSt[inp.dataset.gk] = Number(inp.value); syncText(); };
  });
  syncText();

  const loop = (ts) => {
    if (!cv.isConnected) { stopSimAnim(); return; }
    const dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016;
    lastTs = ts;
    const { gammaEff, T } = compute();
    phase += (2 * Math.PI / Math.max(0.25, T)) * dt;
    const disp = Math.sin(phase); // -1 (压缩最深) ~ +1 (最高)

    const W = cv.width, H = cv.height;
    ctx.fillStyle = '#0F1A22'; ctx.fillRect(0, 0, W, H);

    // 储气大玻璃瓶 + 竖直细玻璃管
    const cx = 165;
    const bottleW = 92 + ((gammaSt.V - 600) / 1800) * 62;
    const neckW = 16 + ((gammaSt.d - 11) / 8) * 14;
    const bottleTop = 122, bottleBot = 212;
    const compress = -disp; // >0 压缩（压强升/偏暖红），<0 膨胀（偏冷蓝）
    const rCol = Math.round(60 + Math.max(0, compress) * 170);
    const bCol = Math.round(180 + Math.max(0, -compress) * 70);
    ctx.fillStyle = `rgba(${rCol}, 140, ${bCol}, 0.28)`;
    ctx.beginPath(); ctx.roundRect(cx - bottleW / 2, bottleTop, bottleW, bottleBot - bottleTop, 16); ctx.fill();
    ctx.strokeStyle = '#7CC4FA'; ctx.lineWidth = 2.4; ctx.stroke();

    // 细玻璃管
    const tubeTop = 18;
    ctx.fillStyle = 'rgba(124,196,250,0.12)';
    ctx.fillRect(cx - neckW / 2, tubeTop, neckW, bottleTop - tubeTop + 4);
    ctx.strokeStyle = '#7CC4FA'; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - neckW / 2, tubeTop); ctx.lineTo(cx - neckW / 2, bottleTop);
    ctx.moveTo(cx + neckW / 2, tubeTop); ctx.lineTo(cx + neckW / 2, bottleTop);
    ctx.stroke();

    // 简谐振动钢球
    const ballY = 72 - disp * 34;
    ctx.beginPath(); ctx.arc(cx, ballY, neckW * 0.44, 0, Math.PI * 2);
    ctx.fillStyle = '#FFC800'; ctx.fill();
    ctx.strokeStyle = '#FFF'; ctx.lineWidth = 1.5; ctx.stroke();

    // 右侧实时波形 x(t)
    const gx = 290, gy = 30, gw = 248, gh = 172;
    ctx.fillStyle = '#14232E'; ctx.beginPath(); ctx.roundRect(gx, gy, gw, gh, 12); ctx.fill();
    ctx.strokeStyle = '#2B4252'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.16)'; ctx.beginPath(); ctx.moveTo(gx + 14, gy + gh / 2); ctx.lineTo(gx + gw - 14, gy + gh / 2); ctx.stroke();
    ctx.strokeStyle = '#58FF6B'; ctx.lineWidth = 2.4; ctx.beginPath();
    for (let px = 0; px <= gw - 28; px += 2) {
      const a = phase - ((gw - 28 - px) / (gw - 28)) * 4 * Math.PI;
      const y = gy + gh / 2 - Math.sin(a) * 44;
      if (px === 0) ctx.moveTo(gx + 14 + px, y); else ctx.lineTo(gx + 14 + px, y);
    }
    ctx.stroke();
    ctx.fillStyle = '#8BE9B5'; ctx.font = 'bold 11px monospace';
    ctx.fillText(`气体弹簧振动 x(t) · T=${T.toFixed(3)}s`, gx + 14, gy + 20);
    ctx.fillStyle = '#FFD84D';
    ctx.fillText(`F = −(γpA²/V)·x   γ=${gammaEff.toFixed(2)}`, gx + 14, gy + gh - 12);

    activeRaf = requestAnimationFrame(loop);
  };
  activeRaf = requestAnimationFrame(loop);
}

// ============================================================================
// 实验三：单摆测重力加速度（实时摆动 + 小角 <5° vs 大摆角系统误差）
// ============================================================================
function renderPendulumSim(stage) {
  stopSimAnim();
  stage.innerHTML = `
    <div class="phy-canvas-wrap" style="margin:0"><canvas id="pend-cv" width="560" height="230"></canvas></div>
    <div class="sim-readout" style="margin:0">
      <div class="sim-stat ok"><span>真实周期 T</span><b id="p-T">--</b></div>
      <div class="sim-stat"><span>小角公式算得 g</span><b id="p-gm">--</b></div>
      <div class="sim-stat" id="p-err-box"><span>大摆角误差</span><b id="p-err">--</b></div>
    </div>
    <div class="sim-controls" style="margin:0">
      <label class="sim-ctrl"><div class="sim-ctrl-head"><span>摆长 l（线长+r）</span><b id="p-lbl-l"></b></div>
        <input type="range" min="0.30" max="1.50" step="0.005" value="${pendSt.l}" data-pk="l" /></label>
      <label class="sim-ctrl"><div class="sim-ctrl-head"><span>最大摆角 θ₀</span><b id="p-lbl-th"></b></div>
        <input type="range" min="1.0" max="45.0" step="0.2" value="${pendSt.theta}" data-pk="theta" /></label>
      <label class="sim-ctrl"><div class="sim-ctrl-head"><span>当地真实 g</span><b id="p-lbl-g"></b></div>
        <input type="range" min="9.760" max="9.840" step="0.002" value="${pendSt.g}" data-pk="g" /></label>
    </div>
    <div class="callout callout-amber" style="margin:0">
      <span class="callout-title">周期公式 T = 2π√(l/g) 要求摆角 θ₀ < 5°</span>
      摆角过大时真实周期 <code>T = T₀(1 + θ₀²/16 + …)</code> 偏长，代入 <code>g = 4π²l/T²</code> 会导致测得的 <code>g</code> <strong>系统偏小</strong>！
    </div>`;

  const cv = stage.querySelector('#pend-cv');
  const ctx = cv.getContext('2d');
  let phase = 0, lastTs = 0;

  const compute = () => {
    const { l, theta, g } = pendSt;
    const rad = (theta * Math.PI) / 180;
    const T0 = 2 * Math.PI * Math.sqrt(l / g);
    const corr = 1 + (rad * rad) / 16 + (11 * Math.pow(rad, 4)) / 3072;
    const T = T0 * corr;
    const gMeas = (4 * Math.PI * Math.PI * l) / (T * T);
    const errPct = ((gMeas - g) / g) * 100;
    return { T0, T, gMeas, errPct };
  };

  const syncText = () => {
    const { T, gMeas, errPct } = compute();
    stage.querySelector('#p-lbl-l').textContent = `${pendSt.l.toFixed(3)} m`;
    stage.querySelector('#p-lbl-th').textContent = `${pendSt.theta.toFixed(1)}°`;
    stage.querySelector('#p-lbl-g').textContent = `${pendSt.g.toFixed(3)} m/s²`;
    stage.querySelector('#p-T').textContent = `${T.toFixed(3)} s`;
    stage.querySelector('#p-gm').textContent = `${gMeas.toFixed(3)} m/s²`;
    stage.querySelector('#p-err').textContent = `${errPct.toFixed(2)}%`;
    stage.querySelector('#p-err-box').className = `sim-stat ${pendSt.theta <= 5.0 ? 'ok' : pendSt.theta <= 15 ? 'warn' : 'bad'}`;
  };

  stage.querySelectorAll('input[data-pk]').forEach(inp => {
    inp.oninput = () => { pendSt[inp.dataset.pk] = Number(inp.value); syncText(); };
  });
  syncText();

  const loop = (ts) => {
    if (!cv.isConnected) { stopSimAnim(); return; }
    const dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016;
    lastTs = ts;
    const { T } = compute();
    phase += (2 * Math.PI / T) * dt;
    const curRad = ((pendSt.theta * Math.PI) / 180) * Math.sin(phase);

    const W = cv.width, H = cv.height;
    ctx.fillStyle = '#0F1A22'; ctx.fillRect(0, 0, W, H);

    // 悬点 + 5° 安全角扇区
    const ox = 165, oy = 24;
    const lenPx = 68 + ((pendSt.l - 0.3) / 1.2) * 112;
    ctx.fillStyle = 'rgba(88, 204, 2, 0.16)';
    ctx.beginPath(); ctx.moveTo(ox, oy);
    ctx.arc(ox, oy, lenPx + 14, Math.PI / 2 - (5 * Math.PI) / 180, Math.PI / 2 + (5 * Math.PI) / 180);
    ctx.closePath(); ctx.fill();

    // 支架横梁 + 竖直中线
    ctx.strokeStyle = '#4F6B7E'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(ox - 55, oy); ctx.lineTo(ox + 55, oy); ctx.stroke();
    ctx.setLineDash([4, 4]); ctx.strokeStyle = '#3C5361'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(ox, H - 14); ctx.stroke(); ctx.setLineDash([]);

    // 摆线与摆球
    const bx = ox + Math.sin(curRad) * lenPx;
    const by = oy + Math.cos(curRad) * lenPx;
    ctx.strokeStyle = '#E5F6FF'; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(bx, by); ctx.stroke();
    ctx.beginPath(); ctx.arc(bx, by, 12, 0, Math.PI * 2);
    ctx.fillStyle = pendSt.theta <= 5 ? '#58CC02' : pendSt.theta <= 15 ? '#FFC800' : '#FF4B4B'; ctx.fill();
    ctx.strokeStyle = '#FFF'; ctx.lineWidth = 1.8; ctx.stroke();

    // 右侧 T² - l 线性斜率图 (斜率 k = 4π²/g)
    const gx = 322, gy = 26, gw = 216, gh = 178;
    ctx.fillStyle = '#14232E'; ctx.beginPath(); ctx.roundRect(gx, gy, gw, gh, 12); ctx.fill();
    ctx.strokeStyle = '#2B4252'; ctx.lineWidth = 1.5; ctx.stroke();
    const axL = gx + 34, axR = gx + gw - 16, axT = gy + 28, axB = gy + gh - 28;
    ctx.strokeStyle = '#6B8496'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(axL, axT); ctx.lineTo(axL, axB); ctx.lineTo(axR, axB); ctx.stroke();
    // 理论直线 T² = (4π²/g)·l
    const kSlope = (4 * Math.PI * Math.PI) / pendSt.g;
    const mapX = (lv) => axL + (lv / 1.6) * (axR - axL);
    const mapY = (t2) => axB - (t2 / 7.0) * (axB - axT);
    ctx.strokeStyle = '#1CB0F6'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(mapX(0), mapY(0)); ctx.lineTo(mapX(1.55), mapY(kSlope * 1.55)); ctx.stroke();
    // 当前实验点
    const px = mapX(pendSt.l), py = Math.max(axT, mapY(T * T));
    ctx.beginPath(); ctx.arc(px, py, 5.5, 0, Math.PI * 2);
    ctx.fillStyle = '#FFC800'; ctx.fill();
    ctx.fillStyle = '#C9DAE4'; ctx.font = 'bold 10.5px monospace';
    ctx.fillText('T²-l 图 (斜率 4π²/g)', gx + 14, gy + 18);
    ctx.fillText('l (m)', axR - 30, axB + 16);
    ctx.fillText(`T²=${(T * T).toFixed(2)}`, gx + 42, gy + 44);

    activeRaf = requestAnimationFrame(loop);
  };
  activeRaf = requestAnimationFrame(loop);
}

// ============================================================================
// 实验四：光杠杆 2θ 放大仪（零重建 DOM，SVG 属性无极丝滑更新）
// ============================================================================
function renderLeverSim(stage) {
  stopSimAnim();
  const E_steel = 2.0e11, L_wire = 0.90, g = 9.8;
  const mirX = 160, mirY = 145, scaleX = 520;

  stage.innerHTML = `
    <div class="phy-canvas-wrap" style="margin:0">
      <svg viewBox="0 0 600 270" aria-label="光杠杆光路示意图">
        <rect width="600" height="270" fill="#0F1A22"/>
        <line x1="60" y1="234" x2="560" y2="234" stroke="#243847" stroke-width="2"/>
        <line x1="115" y1="18" x2="115" y2="170" stroke="#7CC4FA" stroke-width="3"/>
        <rect id="lv-wt" x="97" y="175" width="36" height="32" rx="6" fill="#FFC800" stroke="#DEA300" stroke-width="2"/>
        <text id="lv-wt-tx" x="115" y="196" text-anchor="middle" fill="#18252E" font-size="10.5" font-weight="800">+4.0kg</text>
        <line id="lv-arm" x1="115" y1="148" x2="${mirX}" y2="${mirY}" stroke="#8BE9B5" stroke-width="4" stroke-linecap="round"/>
        <circle cx="${mirX}" cy="${mirY}" r="5" fill="#58CC02"/>
        <g id="lv-mir" transform="translate(${mirX},${mirY}) rotate(0)">
          <line x1="0" y1="-34" x2="0" y2="34" stroke="#E5F6FF" stroke-width="6" stroke-linecap="round"/>
          <line x1="-4" y1="-34" x2="-4" y2="34" stroke="#1CB0F6" stroke-width="2"/>
        </g>
        <line id="lv-norm" x1="${mirX}" y1="${mirY}" x2="${mirX + 110}" y2="${mirY}" stroke="#7D95A5" stroke-width="1.5" stroke-dasharray="5,5"/>
        <line x1="${scaleX}" y1="${mirY}" x2="${mirX}" y2="${mirY}" stroke="#FFC800" stroke-width="2.5" stroke-dasharray="6,4"/>
        <line id="lv-ray" x1="${mirX}" y1="${mirY}" x2="${scaleX}" y2="${mirY}" stroke="#FF4B4B" stroke-width="3"/>
        <circle id="lv-dot" cx="${scaleX}" cy="${mirY}" r="5.5" fill="#FF4B4B"/>
        <rect x="${scaleX}" y="20" width="16" height="214" rx="4" fill="#1E313E" stroke="#4F6B7E" stroke-width="1.5"/>
        ${Array.from({ length: 11 }, (_, i) => `<line x1="${scaleX}" y1="${32 + i * 19}" x2="${scaleX + (i % 2 === 0 ? 11 : 7)}" y2="${32 + i * 19}" stroke="#9BB4C4" stroke-width="1.4"/>`).join('')}
        <rect x="${scaleX + 20}" y="${mirY - 10}" width="44" height="20" rx="5" fill="#1CB0F6"/>
        <text x="${scaleX + 42}" y="${mirY + 4}" text-anchor="middle" fill="#0F1A22" font-size="10" font-weight="800">望远镜</text>
        <text id="lv-t-d" x="115" y="254" text-anchor="middle" fill="#8BE9B5" font-size="11"></text>
        <text id="lv-t-b" x="180" y="254" fill="#5CCBFF" font-size="11"></text>
        <text id="lv-t-D" x="355" y="254" text-anchor="middle" fill="#FFC800" font-size="11"></text>
        <text id="lv-t-dn" x="${scaleX - 10}" y="120" text-anchor="end" fill="#FF7A7A" font-size="12" font-weight="800"></text>
      </svg>
    </div>
    <div class="sim-readout" style="margin:0">
      <div class="sim-stat ok"><span>放大倍数 K=2D/b</span><b id="lv-K">--</b></div>
      <div class="sim-stat"><span>微伸长 ΔL</span><b id="lv-dL">--</b></div>
      <div class="sim-stat warn"><span>标尺读数差 δn</span><b id="lv-dn">--</b></div>
    </div>
    <div class="sim-controls" style="margin:0">
      <label class="sim-ctrl"><div class="sim-ctrl-head"><span>镜尺距 D</span><b id="lv-l-D"></b></div>
        <input type="range" min="60" max="200" step="0.5" value="${leverSt.D}" data-k="D" /></label>
      <label class="sim-ctrl"><div class="sim-ctrl-head"><span>镜脚长 b</span><b id="lv-l-b"></b></div>
        <input type="range" min="4.0" max="12.0" step="0.05" value="${leverSt.b}" data-k="b" /></label>
      <label class="sim-ctrl"><div class="sim-ctrl-head"><span>增重砝码 Δm</span><b id="lv-l-dm"></b></div>
        <input type="range" min="0" max="8" step="0.05" value="${leverSt.dm}" data-k="dm" /></label>
      <label class="sim-ctrl"><div class="sim-ctrl-head"><span>钢丝直径 d</span><b id="lv-l-d"></b></div>
        <input type="range" min="0.30" max="0.90" step="0.005" value="${leverSt.d}" data-k="d" /></label>
    </div>
    <div class="callout callout-teal" style="margin:0">
      <span class="callout-title">提高灵敏度：增大 D、减小 b（K = 2D/b）</span>
      直径 <code>d</code> 减半，伸长量暴增 <strong>4 倍</strong>（因 <code>S ∝ d²</code>），所以 <code>d</code> 是杨氏模量最大误差源！
    </div>`;

  const update = () => {
    const { D, b, dm, d } = leverSt;
    const S = Math.PI * Math.pow(d * 1e-3, 2) / 4;
    const dL_mm = ((dm * g * L_wire) / (E_steel * S)) * 1000;
    const K = (2 * D) / b;
    const dn_mm = K * dL_mm;
    const visAng = Math.min(22, Math.atan((dL_mm / 10) / b) * (180 / Math.PI) * 28);
    const rad = (visAng * Math.PI) / 180, rad2 = (2 * visAng * Math.PI) / 180;
    const hitY = Math.max(24, Math.min(244, mirY - Math.tan(rad2) * (scaleX - mirX)));
    const wtY = 170 + Math.min(26, dL_mm * 16);

    stage.querySelector('#lv-wt').setAttribute('y', wtY);
    const wtTx = stage.querySelector('#lv-wt-tx');
    wtTx.setAttribute('y', wtY + 20);
    wtTx.textContent = `+${dm.toFixed(1)}kg`;
    stage.querySelector('#lv-arm').setAttribute('y1', 145 + Math.min(18, dL_mm * 14));
    stage.querySelector('#lv-mir').setAttribute('transform', `translate(${mirX},${mirY}) rotate(${visAng.toFixed(2)})`);
    const norm = stage.querySelector('#lv-norm');
    norm.setAttribute('x2', (mirX + 110 * Math.cos(rad)).toFixed(1));
    norm.setAttribute('y2', (mirY - 110 * Math.sin(rad)).toFixed(1));
    stage.querySelector('#lv-ray').setAttribute('y2', hitY.toFixed(1));
    stage.querySelector('#lv-dot').setAttribute('cy', hitY.toFixed(1));
    const dnTx = stage.querySelector('#lv-t-dn');
    dnTx.setAttribute('y', Math.max(34, hitY - 8).toFixed(1));
    dnTx.textContent = `δn = ${dn_mm.toFixed(2)} mm`;
    stage.querySelector('#lv-t-d').textContent = `钢丝 d=${d.toFixed(2)}mm`;
    stage.querySelector('#lv-t-b').textContent = `镜脚 b=${b.toFixed(2)}cm`;
    stage.querySelector('#lv-t-D').textContent = `镜尺距 D=${D.toFixed(1)}cm（反射角 2θ）`;

    stage.querySelector('#lv-K').textContent = `${K.toFixed(1)} 倍`;
    stage.querySelector('#lv-dL').textContent = `${dL_mm.toFixed(3)} mm`;
    stage.querySelector('#lv-dn').textContent = `${dn_mm.toFixed(2)} mm`;
    stage.querySelector('#lv-l-D').textContent = `${D.toFixed(1)} cm`;
    stage.querySelector('#lv-l-b').textContent = `${b.toFixed(2)} cm`;
    stage.querySelector('#lv-l-dm').textContent = `${dm.toFixed(2)} kg`;
    stage.querySelector('#lv-l-d').textContent = `${d.toFixed(3)} mm`;
  };

  stage.querySelectorAll('input[data-k]').forEach(inp => {
    inp.oninput = () => { leverSt[inp.dataset.k] = Number(inp.value); update(); };
  });
  update();
}

// ============================================================================
// 实验五：电学实验基本知识（伏安法内/外接误差对比 + 分压/限流滑线变阻器）
// ============================================================================
function renderCircuitSim(stage) {
  stopSimAnim();
  const isVA = circuitSt.sub === 'va';

  stage.innerHTML = `
    <div class="sim-seg">
      <button type="button" class="sim-seg-btn ${isVA ? 'active' : ''}" data-csub="va">伏安法：内接 vs 外接</button>
      <button type="button" class="sim-seg-btn ${!isVA ? 'active' : ''}" data-csub="rheo">变阻器：分压 vs 限流</button>
    </div>
    ${isVA ? `
      <div class="phy-canvas-wrap" style="margin:0">
        <svg viewBox="0 0 560 205" aria-label="伏安法内接外接误差对比图">
          <rect width="560" height="205" fill="#0F1A22"/>
          <!-- 左：内接法 -->
          <rect id="c-box-in" x="16" y="14" width="256" height="176" rx="12" fill="#14232E" stroke="#3C5361" stroke-width="2"/>
          <text x="144" y="36" text-anchor="middle" fill="#8BE9B5" font-size="12" font-weight="800">电流表内接法（大阻优先）</text>
          <line x1="48" y1="96" x2="240" y2="96" stroke="#C9DAE4" stroke-width="2.2"/>
          <circle cx="96" cy="96" r="16" fill="#1E313E" stroke="#1CB0F6" stroke-width="2.2"/>
          <text x="96" y="101" text-anchor="middle" fill="#5CCBFF" font-size="13" font-weight="900">A</text>
          <rect x="142" y="84" width="62" height="24" rx="5" fill="#233745" stroke="#FFC800" stroke-width="2"/>
          <text x="173" y="100" text-anchor="middle" fill="#FFD84D" font-size="11.5" font-weight="800">Rx</text>
          <path d="M62 96 L62 56 L226 56 L226 96" fill="none" stroke="#C9DAE4" stroke-width="1.8"/>
          <circle cx="144" cy="56" r="14" fill="#1E313E" stroke="#58CC02" stroke-width="2"/>
          <text x="144" y="61" text-anchor="middle" fill="#89E219" font-size="12" font-weight="900">V</text>
          <text id="c-in-val" x="144" y="142" text-anchor="middle" fill="#FFF" font-size="12" font-weight="800"></text>
          <text id="c-in-err" x="144" y="164" text-anchor="middle" fill="#FF7A7A" font-size="11.5" font-weight="800"></text>
          <!-- 右：外接法 -->
          <rect id="c-box-out" x="288" y="14" width="256" height="176" rx="12" fill="#14232E" stroke="#3C5361" stroke-width="2"/>
          <text x="416" y="36" text-anchor="middle" fill="#5CCBFF" font-size="12" font-weight="800">电流表外接法（小阻优先）</text>
          <line x1="320" y1="96" x2="512" y2="96" stroke="#C9DAE4" stroke-width="2.2"/>
          <circle cx="362" cy="96" r="16" fill="#1E313E" stroke="#1CB0F6" stroke-width="2.2"/>
          <text x="362" y="101" text-anchor="middle" fill="#5CCBFF" font-size="13" font-weight="900">A</text>
          <rect x="412" y="84" width="64" height="24" rx="5" fill="#233745" stroke="#FFC800" stroke-width="2"/>
          <text x="444" y="100" text-anchor="middle" fill="#FFD84D" font-size="11.5" font-weight="800">Rx</text>
          <path d="M396 96 L396 56 L492 56 L492 96" fill="none" stroke="#C9DAE4" stroke-width="1.8"/>
          <circle cx="444" cy="56" r="14" fill="#1E313E" stroke="#58CC02" stroke-width="2"/>
          <text x="444" y="61" text-anchor="middle" fill="#89E219" font-size="12" font-weight="900">V</text>
          <text id="c-out-val" x="416" y="142" text-anchor="middle" fill="#FFF" font-size="12" font-weight="800"></text>
          <text id="c-out-err" x="416" y="164" text-anchor="middle" fill="#FFD84D" font-size="11.5" font-weight="800"></text>
        </svg>
      </div>
      <div class="sim-readout" style="margin:0">
        <div class="sim-stat"><span>临界值 √(RA·RV)</span><b id="c-crit">--</b></div>
        <div class="sim-stat ok"><span>最优推荐接法</span><b id="c-rec">--</b></div>
        <div class="sim-stat warn"><span>最优接法误差</span><b id="c-best-e">--</b></div>
      </div>
      <div class="sim-controls" style="margin:0">
        <label class="sim-ctrl"><div class="sim-ctrl-head"><span>待测电阻 Rx</span><b id="c-l-Rx"></b></div>
          <input type="range" min="10" max="1500" step="1" value="${circuitSt.Rx}" data-ck="Rx" /></label>
        <label class="sim-ctrl"><div class="sim-ctrl-head"><span>电流表内阻 RA</span><b id="c-l-RA"></b></div>
          <input type="range" min="0.5" max="20.0" step="0.1" value="${circuitSt.RA}" data-ck="RA" /></label>
        <label class="sim-ctrl"><div class="sim-ctrl-head"><span>电压表内阻 RV</span><b id="c-l-RV"></b></div>
          <input type="range" min="500" max="10000" step="20" value="${circuitSt.RV}" data-ck="RV" /></label>
      </div>
      <div class="callout callout-teal" style="margin:0">
        <span class="callout-title">口诀：大内偏大，小外偏小</span>
        <code>Rx &gt; √(RA·RV)</code> 选内接（测值 <code>Rx+RA</code> 偏大）；<code>Rx &lt; √(RA·RV)</code> 选外接（测值 <code>Rx∥RV</code> 偏小）！
      </div>` : `
      <div class="phy-canvas-wrap" style="margin:0"><canvas id="rheo-cv" width="560" height="210"></canvas></div>
      <div class="sim-readout" style="margin:0">
        <div class="sim-stat ok"><span>分压输出 U分</span><b id="r-udiv">--</b></div>
        <div class="sim-stat warn"><span>限流输出 U限</span><b id="r-ulim">--</b></div>
        <div class="sim-stat"><span>电源电动势 E</span><b>12.0 V</b></div>
      </div>
      <div class="sim-controls" style="margin:0">
        <label class="sim-ctrl"><div class="sim-ctrl-head"><span>滑片位置 x</span><b id="r-l-s"></b></div>
          <input type="range" min="0" max="100" step="0.2" value="${circuitSt.slide}" data-ck="slide" /></label>
        <label class="sim-ctrl"><div class="sim-ctrl-head"><span>变阻器总阻 R₀</span><b id="r-l-R0"></b></div>
          <input type="range" min="10" max="200" step="1" value="${circuitSt.R0}" data-ck="R0" /></label>
        <label class="sim-ctrl"><div class="sim-ctrl-head"><span>负载电阻 RL</span><b id="r-l-RL"></b></div>
          <input type="range" min="10" max="200" step="1" value="${circuitSt.RL}" data-ck="RL" /></label>
      </div>
      <div class="callout callout-indigo" style="margin:0">
        <span class="callout-title">分压从 0 开始 · 限流无法归零</span>
        需要负载电压从 <code>0 V</code> 连续可调（或 <code>R₀ ≪ RL</code>）必用<strong>分压接法</strong>；限流起始滑片应置阻值最大端保护电路！
      </div>`}`;

  stage.querySelectorAll('[data-csub]').forEach(b => {
    b.onclick = () => { circuitSt.sub = b.dataset.csub; renderCircuitSim(stage); };
  });

  if (isVA) {
    const updateVA = () => {
      const { Rx, RA, RV } = circuitSt;
      const Rin = Rx + RA, ein = (RA / Rx) * 100;
      const Rout = (Rx * RV) / (Rx + RV), eout = ((Rout - Rx) / Rx) * 100;
      const crit = Math.sqrt(RA * RV);
      const useIn = Rx >= crit;
      stage.querySelector('#c-l-Rx').textContent = `${Rx} Ω`;
      stage.querySelector('#c-l-RA').textContent = `${RA.toFixed(1)} Ω`;
      stage.querySelector('#c-l-RV').textContent = `${RV} Ω`;
      stage.querySelector('#c-in-val').textContent = `R测 = ${Rin.toFixed(1)} Ω`;
      stage.querySelector('#c-in-err').textContent = `系统误差 +${ein.toFixed(2)}%`;
      stage.querySelector('#c-out-val').textContent = `R测 = ${Rout.toFixed(1)} Ω`;
      stage.querySelector('#c-out-err').textContent = `系统误差 ${eout.toFixed(2)}%`;
      stage.querySelector('#c-box-in').setAttribute('stroke', useIn ? '#58CC02' : '#3C5361');
      stage.querySelector('#c-box-out').setAttribute('stroke', !useIn ? '#58CC02' : '#3C5361');
      stage.querySelector('#c-crit').textContent = `${crit.toFixed(1)} Ω`;
      stage.querySelector('#c-rec').textContent = useIn ? '✓ 电流表内接' : '✓ 电流表外接';
      stage.querySelector('#c-best-e').textContent = useIn ? `+${ein.toFixed(2)}%` : `${eout.toFixed(2)}%`;
    };
    stage.querySelectorAll('input[data-ck]').forEach(inp => {
      inp.oninput = () => { circuitSt[inp.dataset.ck] = Number(inp.value); updateVA(); };
    });
    updateVA();
  } else {
    const cv = stage.querySelector('#rheo-cv');
    const ctx = cv.getContext('2d');
    const E = 12.0;
    const calc = (frac, R0, RL) => {
      const Ra = frac * R0, Rb = (1 - frac) * R0;
      const Rpar = Ra === 0 ? 0 : (Ra * RL) / (Ra + RL);
      const uDiv = (Rpar + Rb) > 0 ? E * (Rpar / (Rpar + Rb)) : 0;
      const uLim = E * (RL / (RL + (1 - frac) * R0));
      return { uDiv, uLim };
    };
    const paint = () => {
      const { slide, R0, RL } = circuitSt;
      const frac = slide / 100;
      const { uDiv, uLim } = calc(frac, R0, RL);
      stage.querySelector('#r-l-s').textContent = `${slide.toFixed(1)}%`;
      stage.querySelector('#r-l-R0').textContent = `${R0} Ω`;
      stage.querySelector('#r-l-RL').textContent = `${RL} Ω`;
      stage.querySelector('#r-udiv').textContent = `${uDiv.toFixed(2)} V`;
      stage.querySelector('#r-ulim').textContent = `${uLim.toFixed(2)} V`;

      const W = cv.width, H = cv.height;
      ctx.fillStyle = '#0F1A22'; ctx.fillRect(0, 0, W, H);
      const lx = 58, rx = W - 28, ty = 26, by = H - 34;
      ctx.strokeStyle = '#4F6B7E'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(lx, ty); ctx.lineTo(lx, by); ctx.lineTo(rx, by); ctx.stroke();

      // 电压曲线：绿色=分压，橙色=限流
      ctx.strokeStyle = '#58CC02'; ctx.lineWidth = 3; ctx.beginPath();
      for (let i = 0; i <= 100; i++) {
        const { uDiv: ud } = calc(i / 100, R0, RL);
        const x = lx + (i / 100) * (rx - lx), y = by - (ud / E) * (by - ty);
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();

      ctx.strokeStyle = '#FFC800'; ctx.lineWidth = 3; ctx.beginPath();
      for (let i = 0; i <= 100; i++) {
        const { uLim: ul } = calc(i / 100, R0, RL);
        const x = lx + (i / 100) * (rx - lx), y = by - (ul / E) * (by - ty);
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // 当前滑片竖线与双点
      const cx = lx + frac * (rx - lx);
      ctx.setLineDash([4, 4]); ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(cx, ty); ctx.lineTo(cx, by); ctx.stroke(); ctx.setLineDash([]);
      const yD = by - (uDiv / E) * (by - ty), yL = by - (uLim / E) * (by - ty);
      ctx.fillStyle = '#58CC02'; ctx.beginPath(); ctx.arc(cx, yD, 6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FFC800'; ctx.beginPath(); ctx.arc(cx, yL, 6, 0, Math.PI * 2); ctx.fill();

      ctx.fillStyle = '#8BE9B5'; ctx.font = 'bold 11.5px sans-serif'; ctx.fillText('● 分压接法 (0~12V全范围)', lx + 12, ty + 14);
      ctx.fillStyle = '#FFD84D'; ctx.fillText(`● 限流接法 (最低 ${(E * RL / (RL + R0)).toFixed(1)}V)`, lx + 185, ty + 14);
      ctx.fillStyle = '#9BB4C4'; ctx.font = '11px monospace';
      ctx.fillText('0V', lx - 24, by + 4); ctx.fillText('12V', lx - 30, ty + 6);
      ctx.fillText('滑片位置 x (0% → 100%)', (lx + rx) / 2 - 68, H - 10);
    };
    stage.querySelectorAll('input[data-ck]').forEach(inp => {
      inp.oninput = () => { circuitSt[inp.dataset.ck] = Number(inp.value); schedulePaint(paint); };
    });
    paint();
  }
}

// ============================================================================
// 实验六：示波器与李萨如图（单 rAF 循环零重建 DOM，无极调频/相位）
// ============================================================================
function renderScopeSim(stage) {
  stopSimAnim();
  const isYT = scopeSt.mode === 'yt';

  stage.innerHTML = `
    <div class="sim-seg">
      <button type="button" class="sim-seg-btn ${isYT ? 'active' : ''}" data-sm="yt">Y-T 波形同步</button>
      <button type="button" class="sim-seg-btn ${!isYT ? 'active' : ''}" data-sm="xy">X-Y 李萨如图</button>
    </div>
    <div class="phy-canvas-wrap" style="margin:0"><canvas id="scope-canvas" width="560" height="245"></canvas></div>
    ${isYT ? `
      <div class="sim-readout" style="margin:0">
        <div class="sim-stat" id="sc-sync-box"><span>同步状态</span><b id="sc-sync">--</b></div>
        <div class="sim-stat"><span>峰—峰值 Upp</span><b id="sc-upp">--</b></div>
        <div class="sim-stat warn"><span>有效值 U</span><b id="sc-ueff">--</b></div>
      </div>
      <div class="sim-controls" style="margin:0">
        <label class="sim-ctrl"><div class="sim-ctrl-head"><span>信号频率 fy</span><b id="sc-l-fy"></b></div>
          <input type="range" min="100" max="600" step="1" value="${scopeSt.fy}" data-k="fy" /></label>
        <label class="sim-ctrl"><div class="sim-ctrl-head"><span>扫描频率 fx</span><b id="sc-l-fx"></b></div>
          <input type="range" min="50" max="400" step="1" value="${scopeSt.fx}" data-k="fx" /></label>
        <label class="sim-ctrl"><div class="sim-ctrl-head"><span>峰值电压 Um</span><b id="sc-l-Um"></b></div>
          <input type="range" min="1.0" max="8.0" step="0.05" value="${scopeSt.Um}" data-k="Um" /></label>
        <label class="sim-ctrl"><div class="sim-ctrl-head"><span>Y 衰减 K</span><b id="sc-l-K"></b></div>
          <input type="range" min="0.5" max="5.0" step="0.05" value="${scopeSt.K}" data-k="K" /></label>
      </div>
      <div class="callout callout-teal" id="sc-note" style="margin:0">
        <span class="callout-title" id="sc-note-t"></span>
        试试 <code>fy = 400 Hz, fx = 200 Hz</code>（显 2 周期）或微调 <code>fx</code> 看波形如何从漂移瞬间锁死静止！
      </div>` : `
      <div class="sim-presets">
        <button type="button" class="mini-pill-btn" data-lp="50,50,90">1:1 圆</button>
        <button type="button" class="mini-pill-btn" data-lp="50,100,90">2:1</button>
        <button type="button" class="mini-pill-btn" data-lp="100,50,90">1:2 真题</button>
        <button type="button" class="mini-pill-btn" data-lp="100,150,45">3:2</button>
        <button type="button" class="mini-pill-btn" data-lp="150,100,60">2:3</button>
      </div>
      <div class="sim-readout" style="margin:0">
        <div class="sim-stat ok"><span>水平切点 Nx</span><b id="sc-nx">--</b></div>
        <div class="sim-stat ok"><span>竖直切点 Ny</span><b id="sc-ny">--</b></div>
        <div class="sim-stat warn"><span>fy / fx 频比</span><b id="sc-rat">--</b></div>
      </div>
      <div class="sim-controls" style="margin:0">
        <label class="sim-ctrl"><div class="sim-ctrl-head"><span>X 标准 fx</span><b id="sc-l-lfx"></b></div>
          <input type="range" min="25" max="200" step="1" value="${scopeSt.lissFx}" data-k="lissFx" /></label>
        <label class="sim-ctrl"><div class="sim-ctrl-head"><span>Y 待测 fy</span><b id="sc-l-lfy"></b></div>
          <input type="range" min="25" max="200" step="1" value="${scopeSt.lissFy}" data-k="lissFy" /></label>
        <label class="sim-ctrl"><div class="sim-ctrl-head"><span>相位差 Δφ</span><b id="sc-l-ph"></b></div>
          <input type="range" min="0" max="180" step="0.5" value="${scopeSt.phase}" data-k="phase" /></label>
      </div>
      <div class="callout callout-indigo" style="margin:0">
        <span class="callout-title">X-Y 模式必关内部锯齿波扫描</span>
        水平切点 <code>Nx</code> 对纵轴 <code>fy</code>，竖直切点 <code>Ny</code> 对横轴 <code>fx</code>；图形翻滚只能微调信号源频率，调触发无效！
      </div>`}`;

  stage.querySelectorAll('[data-sm]').forEach(b => {
    b.onclick = () => { scopeSt.mode = b.dataset.sm; renderScopeSim(stage); };
  });

  const findRatio = (fy, fx) => {
    const r = fy / fx;
    let best = { p: 1, q: 1, err: 99 };
    for (let q = 1; q <= 6; q++) {
      for (let p = 1; p <= 8; p++) {
        const err = Math.abs(r - p / q);
        if (err < best.err) best = { p, q, err };
      }
    }
    return best;
  };

  const syncText = () => {
    if (scopeSt.mode === 'yt') {
      const ratio = scopeSt.fy / scopeSt.fx;
      const nearInt = Math.max(1, Math.round(ratio));
      const synced = Math.abs(ratio - nearInt) < 0.018;
      const Upp = scopeSt.Um * 2, Ueff = Upp / (2 * Math.SQRT2), Hdiv = Upp / scopeSt.K;
      stage.querySelector('#sc-l-fy').textContent = `${scopeSt.fy} Hz`;
      stage.querySelector('#sc-l-fx').textContent = `${scopeSt.fx} Hz`;
      stage.querySelector('#sc-l-Um').textContent = `${scopeSt.Um.toFixed(2)} V`;
      stage.querySelector('#sc-l-K').textContent = `${scopeSt.K.toFixed(2)} V/div`;
      stage.querySelector('#sc-sync').textContent = synced ? `稳定 · ${nearInt} 周期` : '未同步 · 漂移';
      stage.querySelector('#sc-sync-box').className = `sim-stat ${synced ? 'ok' : 'bad'}`;
      stage.querySelector('#sc-upp').textContent = `${Upp.toFixed(1)}V (${Hdiv.toFixed(1)}格)`;
      stage.querySelector('#sc-ueff').textContent = `${Ueff.toFixed(2)} V`;
      stage.querySelector('#sc-note').className = `callout ${synced ? 'callout-teal' : 'callout-red'}`;
      stage.querySelector('#sc-note-t').textContent = synced ? `✓ 满足 Tx = ${nearInt}·Ty，波形静止` : '✗ 非整数倍，波形正在左右移动';
    } else {
      const best = findRatio(scopeSt.lissFy, scopeSt.lissFx);
      const locked = best.err < 0.015;
      stage.querySelector('#sc-l-lfx').textContent = `${scopeSt.lissFx} Hz`;
      stage.querySelector('#sc-l-lfy').textContent = `${scopeSt.lissFy} Hz`;
      stage.querySelector('#sc-l-ph').textContent = `${scopeSt.phase.toFixed(1)}°`;
      stage.querySelector('#sc-nx').textContent = locked ? `${best.p}` : '翻滚中';
      stage.querySelector('#sc-ny').textContent = locked ? `${best.q}` : '翻滚中';
      stage.querySelector('#sc-rat').textContent = locked ? `${best.p} : ${best.q}` : (scopeSt.lissFy / scopeSt.lissFx).toFixed(2);
    }
  };

  stage.querySelectorAll('[data-lp]').forEach(b => {
    b.onclick = () => {
      const [fx, fy, ph] = b.dataset.lp.split(',').map(Number);
      scopeSt.lissFx = fx; scopeSt.lissFy = fy; scopeSt.phase = ph;
      const iFx = stage.querySelector('input[data-k="lissFx"]');
      const iFy = stage.querySelector('input[data-k="lissFy"]');
      const iPh = stage.querySelector('input[data-k="phase"]');
      if (iFx) iFx.value = fx;
      if (iFy) iFy.value = fy;
      if (iPh) iPh.value = ph;
      syncText();
    };
  });
  stage.querySelectorAll('input[data-k]').forEach(inp => {
    inp.oninput = () => { scopeSt[inp.dataset.k] = Number(inp.value); syncText(); };
  });
  syncText();

  const canvas = stage.querySelector('#scope-canvas');
  const ctx = canvas.getContext('2d');
  let drift = 0, roll = 0;

  const paintLoop = () => {
    if (!canvas.isConnected) { stopSimAnim(); return; }
    const W = canvas.width, H = canvas.height;
    ctx.fillStyle = '#081813'; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(88, 204, 2, 0.2)'; ctx.lineWidth = 1;
    for (let i = 1; i < 10; i++) { ctx.beginPath(); ctx.moveTo((W / 10) * i, 0); ctx.lineTo((W / 10) * i, H); ctx.stroke(); }
    for (let j = 1; j < 6; j++) { ctx.beginPath(); ctx.moveTo(0, (H / 6) * j); ctx.lineTo(W, (H / 6) * j); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(88, 204, 2, 0.42)';
    ctx.beginPath(); ctx.moveTo(0, H / 2); ctx.lineTo(W, H / 2); ctx.moveTo(W / 2, 0); ctx.lineTo(W / 2, H); ctx.stroke();
    ctx.strokeStyle = '#58FF6B'; ctx.lineWidth = 2.6; ctx.shadowColor = '#58FF6B'; ctx.shadowBlur = 8; ctx.beginPath();

    if (scopeSt.mode === 'yt') {
      const cyc = scopeSt.fy / scopeSt.fx;
      const nearInt = Math.max(1, Math.round(cyc));
      const synced = Math.abs(cyc - nearInt) < 0.018;
      if (!synced) drift += 0.09 * (cyc - nearInt);
      const ampPx = Math.min(H * 0.47, (scopeSt.Um / scopeSt.K) * (H / 6));
      for (let x = 0; x <= W; x += 2) {
        const y = H / 2 - ampPx * Math.sin(2 * Math.PI * cyc * (x / W) + drift);
        if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke(); ctx.shadowBlur = 0;
    } else {
      const best = findRatio(scopeSt.lissFy, scopeSt.lissFx);
      const locked = best.err < 0.015;
      if (!locked) roll += 0.035;
      const radPh = (scopeSt.phase * Math.PI) / 180 + (locked ? 0 : roll);
      const rx = 168, ry = 92;
      const p = best.p, q = best.q;
      for (let i = 0; i <= 540; i++) {
        const t = (i / 540) * 2 * Math.PI;
        const x = W / 2 + rx * Math.sin(q * t);
        const y = H / 2 - ry * Math.sin(p * t + radPh);
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke(); ctx.shadowBlur = 0;
      ctx.setLineDash([5, 5]); ctx.lineWidth = 1.4;
      ctx.strokeStyle = '#FFC800'; ctx.beginPath(); ctx.moveTo(W / 2 - rx - 20, H / 2 - ry); ctx.lineTo(W / 2 + rx + 20, H / 2 - ry); ctx.stroke();
      ctx.strokeStyle = '#1CB0F6'; ctx.beginPath(); ctx.moveTo(W / 2 + rx, H / 2 - ry - 14); ctx.lineTo(W / 2 + rx, H / 2 + ry + 14); ctx.stroke();
      ctx.setLineDash([]);
    }
    activeRaf = requestAnimationFrame(paintLoop);
  };
  activeRaf = requestAnimationFrame(paintLoop);
}

// ============================================================================
// 实验七：惠斯通电桥调平仪（独立页！无极粗/微调 R₀ 丝滑归零）
// ============================================================================
function renderBridgeSim(stage) {
  stopSimAnim();
  stage.innerHTML = `
    <div class="sim-presets">
      <button type="button" class="mini-pill-btn" data-rx="486.5">未知 A (~486Ω)</button>
      <button type="button" class="mini-pill-btn" data-rx="37.42">未知 B (~37Ω)</button>
      <button type="button" class="mini-pill-btn" data-rx="6240">未知 C (~6.2kΩ)</button>
    </div>
    <div class="phy-canvas-wrap" style="margin:0;padding:10px;text-align:center;">
      <svg viewBox="0 0 560 158" style="max-width:560px;margin:0 auto;">
        <path d="M180 132 A 100 100 0 0 1 380 132" fill="none" stroke="#3C5361" stroke-width="14" stroke-linecap="round"/>
        <line x1="280" y1="27" x2="280" y2="45" stroke="#58CC02" stroke-width="4"/>
        <text x="280" y="20" text-anchor="middle" fill="#89E219" font-size="12" font-weight="800">0 (电桥平衡)</text>
        <text x="155" y="135" fill="#FF7A7A" font-size="11" font-weight="800">− 偏左</text>
        <text x="392" y="135" fill="#5CCBFF" font-size="11" font-weight="800">+ 偏右</text>
        <g id="br-needle" transform="translate(280,132) rotate(0)">
          <line id="br-nline" x1="0" y1="0" x2="0" y2="-92" stroke="#FFC800" stroke-width="4" stroke-linecap="round"/>
          <circle cx="0" cy="0" r="8" fill="#E5F6FF"/>
        </g>
        <text x="280" y="152" text-anchor="middle" fill="#C9DAE4" font-size="11">接通先电源 B 后检流计 G · 断开先 G 后 B</text>
      </svg>
    </div>
    <div class="sim-readout" style="margin:0">
      <div class="sim-stat" id="br-st-box"><span>电桥状态</span><b id="br-st">--</b></div>
      <div class="sim-stat"><span>测量值 K×R₀</span><b id="br-est">--</b></div>
      <div class="sim-stat" id="br-4-box"><span>四位有效盘</span><b id="br-4">--</b></div>
    </div>
    <div class="sim-presets">
      ${[0.01, 0.1, 1, 10].map(k => `<button type="button" class="mini-pill-btn" data-rat="${k}">比率 ×${k}</button>`).join('')}
    </div>
    <div class="sim-controls" style="margin:0">
      <label class="sim-ctrl"><div class="sim-ctrl-head"><span>标准臂粗调 R₀</span><b id="br-l-r0"></b></div>
        <input type="range" min="0" max="9999" step="1" value="${bridgeSt.R0}" data-bk="R0" /></label>
      <label class="sim-ctrl"><div class="sim-ctrl-head"><span>精密微调 ΔR₀</span><b id="br-l-fn"></b></div>
        <input type="range" min="-100" max="100" step="0.5" value="${bridgeSt.fine}" data-bk="fine" /></label>
    </div>
    <div class="callout callout-teal" style="margin:0">
      <span class="callout-title">平衡公式 Rx = (R₁/R₂)·R₀ = K·R₀</span>
      选比率臂 <code>K</code> 让 <code>R₀</code> 落在 <code>1000~9999 Ω</code>，用满全部 4 位有效数字可使读数相对误差最小！
    </div>`;

  const update = () => {
    const rEff = Math.max(0, Math.min(9999.9, bridgeSt.R0 + bridgeSt.fine));
    const RxEst = rEff * bridgeSt.ratio;
    const relDiff = (RxEst - bridgeSt.rxTarget) / bridgeSt.rxTarget;
    const needleDeg = Math.max(-44, Math.min(44, relDiff * 180));
    const balanced = Math.abs(relDiff) < 0.0025;
    const full4 = rEff >= 1000;

    stage.querySelector('#br-needle').setAttribute('transform', `translate(280,132) rotate(${needleDeg.toFixed(2)})`);
    stage.querySelector('#br-nline').setAttribute('stroke', balanced ? '#58CC02' : '#FFC800');
    stage.querySelector('#br-st').textContent = balanced ? '✓ 归零平衡' : relDiff < 0 ? '偏左 (R₀偏小)' : '偏右 (R₀偏大)';
    stage.querySelector('#br-st-box').className = `sim-stat ${balanced ? 'ok' : 'warn'}`;
    stage.querySelector('#br-est').textContent = `${RxEst.toFixed(2)} Ω`;
    stage.querySelector('#br-4').textContent = full4 ? '✓ 已用满 4 位' : '换比率用千位!';
    stage.querySelector('#br-4-box').className = `sim-stat ${full4 ? 'ok' : 'bad'}`;
    stage.querySelector('#br-l-r0').textContent = `${Math.round(bridgeSt.R0)} Ω`;
    stage.querySelector('#br-l-fn').textContent = `${bridgeSt.fine >= 0 ? '+' : ''}${bridgeSt.fine.toFixed(1)} Ω（合 ${rEff.toFixed(1)} Ω）`;
    stage.querySelectorAll('[data-rx]').forEach(b => b.classList.toggle('on', Number(b.dataset.rx) === bridgeSt.rxTarget));
    stage.querySelectorAll('[data-rat]').forEach(b => b.classList.toggle('on', Number(b.dataset.rat) === bridgeSt.ratio));
  };

  stage.querySelectorAll('[data-rx]').forEach(b => { b.onclick = () => { bridgeSt.rxTarget = Number(b.dataset.rx); update(); }; });
  stage.querySelectorAll('[data-rat]').forEach(b => { b.onclick = () => { bridgeSt.ratio = Number(b.dataset.rat); update(); }; });
  stage.querySelectorAll('input[data-bk]').forEach(inp => { inp.oninput = () => { bridgeSt[inp.dataset.bk] = Number(inp.value); update(); }; });
  update();
}

// ============================================================================
// 实验八：电表改装与校准仪（独立页！双指针表盘 + 无极偏差反推）
// ============================================================================
function renderMeterSim(stage) {
  stopSimAnim();
  const isAm = meterSt.kind === 'ammeter';

  stage.innerHTML = `
    <div class="sim-seg">
      <button type="button" class="sim-seg-btn ${isAm ? 'active' : ''}" data-mk="ammeter">改装毫安表（并 Rs）</button>
      <button type="button" class="sim-seg-btn ${!isAm ? 'active' : ''}" data-mk="voltmeter">改装电压表（串 Rv）</button>
    </div>
    <div class="phy-canvas-wrap" style="margin:0;padding:8px;">
      <svg viewBox="0 0 560 156" aria-label="标准表与改装表双指针校准对比">
        <!-- 左：标准表 -->
        <text x="145" y="22" text-anchor="middle" fill="#8BE9B5" font-size="12" font-weight="800">标准表（真值基准）</text>
        <path d="M70 126 A 75 75 0 0 1 220 126" fill="none" stroke="#3C5361" stroke-width="11" stroke-linecap="round"/>
        <text x="68" y="144" fill="#9BB4C4" font-size="10">0%</text>
        <text x="206" y="144" fill="#8BE9B5" font-size="10" font-weight="800">100%</text>
        <g id="mt-std" transform="translate(145,126) rotate(45)">
          <line x1="0" y1="0" x2="0" y2="-68" stroke="#58CC02" stroke-width="4" stroke-linecap="round"/>
          <circle cx="0" cy="0" r="6" fill="#E5F6FF"/>
        </g>
        <!-- 右：改装表 -->
        <text x="415" y="22" text-anchor="middle" fill="#FFD84D" font-size="12" font-weight="800">改装表（实际示值）</text>
        <path d="M340 126 A 75 75 0 0 1 490 126" fill="none" stroke="#3C5361" stroke-width="11" stroke-linecap="round"/>
        <text x="338" y="144" fill="#9BB4C4" font-size="10">0%</text>
        <text x="476" y="144" fill="#FFD84D" font-size="10" font-weight="800">100%</text>
        <g id="mt-mod" transform="translate(415,126) rotate(45)">
          <line id="mt-mod-l" x1="0" y1="0" x2="0" y2="-68" stroke="#FFC800" stroke-width="4" stroke-linecap="round"/>
          <circle cx="0" cy="0" r="6" fill="#E5F6FF"/>
        </g>
      </svg>
    </div>
    <div class="sim-readout" style="margin:0">
      <div class="sim-stat ok"><span>理论 ${isAm ? 'Rs' : 'Rv'}</span><b id="mt-rex">--</b></div>
      <div class="sim-stat" id="mt-pct-box"><span>改装表示值</span><b id="mt-pct">--</b></div>
      <div class="sim-stat warn"><span>调节方向</span><b id="mt-fix">--</b></div>
    </div>
    <div class="sim-controls" style="margin:0">
      <label class="sim-ctrl"><div class="sim-ctrl-head"><span>表头满偏 Ig</span><b id="mt-l-Ig"></b></div>
        <input type="range" min="50" max="200" step="1" value="${meterSt.Ig}" data-mtk="Ig" /></label>
      <label class="sim-ctrl"><div class="sim-ctrl-head"><span>表头内阻 Rg</span><b id="mt-l-Rg"></b></div>
        <input type="range" min="100" max="2000" step="10" value="${meterSt.Rg}" data-mtk="Rg" /></label>
      ${isAm
        ? `<label class="sim-ctrl"><div class="sim-ctrl-head"><span>目标量程 I</span><b id="mt-l-rng"></b></div>
             <input type="range" min="5" max="50" step="0.5" value="${meterSt.targetI}" data-mtk="targetI" /></label>`
        : `<label class="sim-ctrl"><div class="sim-ctrl-head"><span>目标量程 U</span><b id="mt-l-rng"></b></div>
             <input type="range" min="5" max="100" step="0.5" value="${meterSt.targetU}" data-mtk="targetU" /></label>`}
      <label class="sim-ctrl"><div class="sim-ctrl-head"><span>实接 ${isAm ? 'Rs' : 'Rv'} 偏差</span><b id="mt-l-dev"></b></div>
        <input type="range" min="-20" max="20" step="0.2" value="${meterSt.devPct}" data-mtk="devPct" /></label>
    </div>
    <div class="callout callout-amber" id="mt-call" style="margin:0">
      <span class="callout-title">校准偏差反推规律</span>
      <span id="mt-call-tx"></span>
    </div>`;

  stage.querySelectorAll('[data-mk]').forEach(b => {
    b.onclick = () => { meterSt.kind = b.dataset.mk; renderMeterSim(stage); };
  });

  const update = () => {
    const IgA = meterSt.Ig * 1e-6;
    const exactR = isAm
      ? (IgA * meterSt.Rg) / (meterSt.targetI * 1e-3 - IgA)
      : (meterSt.targetU / IgA) - meterSt.Rg;
    const actualR = exactR * (1 + meterSt.devPct / 100);
    const modPct = isAm
      ? (((meterSt.targetI * 1e-3) * (actualR / (actualR + meterSt.Rg))) / IgA) * 100
      : ((meterSt.targetU / (actualR + meterSt.Rg)) / IgA) * 100;

    // 指针角度：0% -> -65°, 100% -> +65°
    const degStd = 65;
    const degMod = Math.max(-68, Math.min(82, -65 + (modPct / 100) * 130));
    const ok = Math.abs(modPct - 100) < 0.6;
    stage.querySelector('#mt-std').setAttribute('transform', `translate(145,126) rotate(${degStd})`);
    stage.querySelector('#mt-mod').setAttribute('transform', `translate(415,126) rotate(${degMod.toFixed(1)})`);
    stage.querySelector('#mt-mod-l').setAttribute('stroke', ok ? '#58CC02' : modPct < 100 ? '#FFC800' : '#FF4B4B');

    stage.querySelector('#mt-rex').textContent = exactR >= 1000 ? `${(exactR / 1000).toFixed(2)} kΩ` : `${exactR.toFixed(2)} Ω`;
    stage.querySelector('#mt-pct').textContent = `${modPct.toFixed(1)}% (${ok ? '满偏✓' : modPct < 100 ? '未满' : '超满'})`;
    stage.querySelector('#mt-pct-box').className = `sim-stat ${ok ? 'ok' : modPct < 100 ? 'warn' : 'bad'}`;
    stage.querySelector('#mt-fix').textContent = ok ? '已校准' : isAm
      ? (modPct < 100 ? '调大 Rs ↑' : '调小 Rs ↓')
      : (modPct < 100 ? '调小 Rv ↓' : '调大 Rv ↑');

    stage.querySelector('#mt-l-Ig').textContent = `${meterSt.Ig} μA`;
    stage.querySelector('#mt-l-Rg').textContent = `${meterSt.Rg} Ω`;
    stage.querySelector('#mt-l-rng').textContent = isAm ? `${meterSt.targetI.toFixed(1)} mA` : `${meterSt.targetU.toFixed(1)} V`;
    stage.querySelector('#mt-l-dev').textContent = `${meterSt.devPct > 0 ? '+' : ''}${meterSt.devPct.toFixed(1)}%`;

    stage.querySelector('#mt-call').className = `callout ${ok ? 'callout-teal' : 'callout-amber'}`;
    stage.querySelector('#mt-call-tx').textContent = ok
      ? `实接 ${isAm ? 'Rs' : 'Rv'} 等于理论值，标准表满偏时改装表精准满偏！`
      : isAm
        ? (meterSt.devPct < 0 ? 'Rs 偏小 → 分流过多 → 改装表【未满刻度】，应调大 Rs！' : 'Rs 偏大 → 分流不足 → 改装表【超满刻度】，应调小 Rs！')
        : (meterSt.devPct > 0 ? 'Rv 偏大 → 回路电流偏小 → 改装表【未满刻度】，应调小 Rv！' : 'Rv 偏小 → 回路电流偏大 → 改装表【超满刻度】，应调大 Rv！');
  };

  stage.querySelectorAll('input[data-mtk]').forEach(inp => {
    inp.oninput = () => { meterSt[inp.dataset.mtk] = Number(inp.value); update(); };
  });
  update();
}

// ============================================================================
// 实验九：薄透镜共轭光具座（零重建 DOM，无极滑动透镜）
// ============================================================================
function renderLensSim(stage) {
  stopSimAnim();
  const axisY = 132, objH = 42;
  const toPx = cm => 40 + (cm / 120) * 520;
  const objX = toPx(0);

  stage.innerHTML = `
    <div class="phy-canvas-wrap" style="margin:0">
      <svg viewBox="0 0 600 250" aria-label="薄透镜光路图">
        <rect width="600" height="250" fill="#0F1A22"/>
        <line x1="20" y1="${axisY}" x2="585" y2="${axisY}" stroke="#3C5361" stroke-width="1.6" stroke-dasharray="6,4"/>
        <rect x="30" y="218" width="540" height="10" rx="4" fill="#233745"/>
        <g id="ln-conj">
          <circle id="ln-c1" cx="100" cy="223" r="5" fill="#58CC02"/>
          <circle id="ln-c2" cx="200" cy="223" r="5" fill="#58CC02"/>
          <text id="ln-t1" x="100" y="244" text-anchor="middle" fill="#89E219" font-size="10"></text>
          <text id="ln-t2" x="200" y="244" text-anchor="middle" fill="#89E219" font-size="10"></text>
        </g>
        <line x1="${objX}" y1="${axisY}" x2="${objX}" y2="${axisY - objH}" stroke="#FFC800" stroke-width="4" stroke-linecap="round"/>
        <polygon points="${objX},${axisY - objH - 8} ${objX - 5},${axisY - objH + 3} ${objX + 5},${axisY - objH + 3}" fill="#FFC800"/>
        <ellipse id="ln-lens" cx="150" cy="${axisY}" rx="7" ry="58" fill="rgba(28,176,246,0.28)" stroke="#1CB0F6" stroke-width="2.5"/>
        <line id="ln-r1" x1="${objX}" y1="${axisY - objH}" x2="150" y2="${axisY - objH}" stroke="#FFC800" stroke-width="1.8" opacity="0.85"/>
        <line id="ln-r2" x1="150" y1="${axisY - objH}" x2="360" y2="${axisY}" stroke="#FF7A7A" stroke-width="1.8" opacity="0.85"/>
        <line id="ln-r3" x1="${objX}" y1="${axisY - objH}" x2="360" y2="${axisY}" stroke="#8BE9B5" stroke-width="1.8" opacity="0.8"/>
        <line id="ln-img" x1="360" y1="${axisY}" x2="360" y2="${axisY + 40}" stroke="#FF4B4B" stroke-width="3.5" stroke-linecap="round"/>
        <line id="ln-scr" x1="360" y1="38" x2="360" y2="212" stroke="#7D95A5" stroke-width="4"/>
        <text id="ln-scr-t" x="360" y="31" text-anchor="middle" fill="#C9DAE4" font-size="11" font-weight="800"></text>
      </svg>
    </div>
    <div class="sim-presets" id="ln-snaps">
      <button type="button" class="mini-pill-btn" id="ln-snap-1">跳放大像 x₁</button>
      <button type="button" class="mini-pill-btn" id="ln-snap-2">跳缩小像 x₂</button>
    </div>
    <div class="sim-readout" style="margin:0">
      <div class="sim-stat" id="ln-ok-box"><span id="ln-4f-t">D > 4f</span><b id="ln-dval">--</b></div>
      <div class="sim-stat"><span>放大率 |v/u|</span><b id="ln-mag">--</b></div>
      <div class="sim-stat ok"><span>(D²−d²)/(4D)</span><b id="ln-fcal">--</b></div>
    </div>
    <div class="sim-controls" style="margin:0">
      <label class="sim-ctrl"><div class="sim-ctrl-head"><span>焦距 f</span><b id="ln-l-f"></b></div>
        <input type="range" min="10.0" max="24.0" step="0.1" value="${lensSt.f}" data-lk="f" /></label>
      <label class="sim-ctrl"><div class="sim-ctrl-head"><span>物像距 D</span><b id="ln-l-D"></b></div>
        <input type="range" min="40.0" max="115.0" step="0.2" value="${lensSt.D}" data-lk="D" /></label>
      <label class="sim-ctrl"><div class="sim-ctrl-head"><span>透镜位置 x</span><b id="ln-l-x"></b></div>
        <input type="range" id="ln-inp-x" min="12.0" max="110.0" step="0.05" value="${lensSt.x}" data-lk="x" /></label>
    </div>`;

  const inpX = stage.querySelector('#ln-inp-x');
  let curX1 = 25, curX2 = 50;

  const update = () => {
    const { f, D } = lensSt;
    const minX = f + 2, maxX = Math.max(f + 3, D - 4);
    inpX.min = minX.toFixed(1);
    inpX.max = maxX.toFixed(1);
    const x = Math.max(minX, Math.min(maxX, lensSt.x));
    lensSt.x = x;
    if (Math.abs(Number(inpX.value) - x) > 0.08) inpX.value = x;

    const canConj = D > 4 * f;
    const d = canConj ? Math.sqrt(D * D - 4 * f * D) : 0;
    curX1 = canConj ? (D - d) / 2 : D / 2;
    curX2 = canConj ? (D + d) / 2 : D / 2;
    const v = (x * f) / (x - f), imgPos = x + v, mag = -v / x, isSharp = Math.abs(imgPos - D) < 1.1;
    const lensX = toPx(x), scrX = toPx(D), imgX = Math.min(585, toPx(imgPos));
    const imgH = Math.max(-86, Math.min(86, -objH * (v / x)));

    stage.querySelector('#ln-conj').style.display = canConj ? '' : 'none';
    stage.querySelector('#ln-snaps').style.display = canConj ? '' : 'none';
    if (canConj) {
      stage.querySelector('#ln-c1').setAttribute('cx', toPx(curX1).toFixed(1));
      stage.querySelector('#ln-c2').setAttribute('cx', toPx(curX2).toFixed(1));
      const t1 = stage.querySelector('#ln-t1'), t2 = stage.querySelector('#ln-t2');
      t1.setAttribute('x', toPx(curX1).toFixed(1)); t1.textContent = `x₁=${curX1.toFixed(1)}`;
      t2.setAttribute('x', toPx(curX2).toFixed(1)); t2.textContent = `x₂=${curX2.toFixed(1)}`;
      stage.querySelector('#ln-snap-1').textContent = `跳放大像 x₁=${curX1.toFixed(1)}`;
      stage.querySelector('#ln-snap-2').textContent = `跳缩小像 x₂=${curX2.toFixed(1)}`;
    }
    stage.querySelector('#ln-lens').setAttribute('cx', lensX.toFixed(1));
    stage.querySelector('#ln-r1').setAttribute('x2', lensX.toFixed(1));
    const r2 = stage.querySelector('#ln-r2');
    r2.setAttribute('x1', lensX.toFixed(1)); r2.setAttribute('x2', imgX.toFixed(1)); r2.setAttribute('y2', (axisY - imgH).toFixed(1));
    const r3 = stage.querySelector('#ln-r3');
    r3.setAttribute('x2', imgX.toFixed(1)); r3.setAttribute('y2', (axisY - imgH).toFixed(1));
    const im = stage.querySelector('#ln-img');
    im.setAttribute('x1', imgX.toFixed(1)); im.setAttribute('x2', imgX.toFixed(1)); im.setAttribute('y2', (axisY - imgH).toFixed(1));
    const scr = stage.querySelector('#ln-scr');
    scr.setAttribute('x1', scrX.toFixed(1)); scr.setAttribute('x2', scrX.toFixed(1)); scr.setAttribute('stroke', isSharp ? '#58CC02' : '#7D95A5');
    const stx = stage.querySelector('#ln-scr-t');
    stx.setAttribute('x', scrX.toFixed(1)); stx.setAttribute('fill', isSharp ? '#89E219' : '#C9DAE4');
    stx.textContent = isSharp ? '✓ 像屏清晰' : `像屏 D=${D.toFixed(1)}`;

    stage.querySelector('#ln-4f-t').textContent = `D > 4f (${(4 * f).toFixed(1)})`;
    stage.querySelector('#ln-dval').textContent = canConj ? `✓ d=${d.toFixed(1)}cm` : '✗ 无二次像';
    stage.querySelector('#ln-ok-box').className = `sim-stat ${canConj ? 'ok' : 'bad'}`;
    stage.querySelector('#ln-mag').textContent = `${Math.abs(mag).toFixed(2)}×`;
    stage.querySelector('#ln-fcal').textContent = canConj ? `${((D * D - d * d) / (4 * D)).toFixed(2)} cm` : '—';
    stage.querySelector('#ln-l-f').textContent = `${f.toFixed(1)} cm`;
    stage.querySelector('#ln-l-D').textContent = `${D.toFixed(1)} cm`;
    stage.querySelector('#ln-l-x').textContent = `${x.toFixed(2)} cm`;
  };

  stage.querySelector('#ln-snap-1').onclick = () => { lensSt.x = curX1; inpX.value = curX1; update(); };
  stage.querySelector('#ln-snap-2').onclick = () => { lensSt.x = curX2; inpX.value = curX2; update(); };
  stage.querySelectorAll('input[data-lk]').forEach(inp => {
    inp.oninput = () => { lensSt[inp.dataset.lk] = Number(inp.value); update(); };
  });
  update();
}

// ============================================================================
// 实验十：分光计与三棱镜光路仪（自准法 / 反射法测顶角 + 最小偏向角测 n）
// ============================================================================
function renderPrismSim(stage) {
  stopSimAnim();
  const mode = prismSt.mode;

  stage.innerHTML = `
    <div class="sim-seg">
      <button type="button" class="sim-seg-btn ${mode === 'min' ? 'active' : ''}" data-pm="min">最小偏向角</button>
      <button type="button" class="sim-seg-btn ${mode === 'auto' ? 'active' : ''}" data-pm="auto">自准法测A</button>
      <button type="button" class="sim-seg-btn ${mode === 'refl' ? 'active' : ''}" data-pm="refl">反射法测A</button>
    </div>
    <div class="phy-canvas-wrap" style="margin:0"><canvas id="prism-cv" width="560" height="235"></canvas></div>
    <div class="sim-readout" style="margin:0">
      <div class="sim-stat ok"><span id="pr-s1-l">--</span><b id="pr-s1-v">--</b></div>
      <div class="sim-stat" id="pr-s2-box"><span id="pr-s2-l">--</span><b id="pr-s2-v">--</b></div>
      <div class="sim-stat warn"><span id="pr-s3-l">--</span><b id="pr-s3-v">--</b></div>
    </div>
    <div class="sim-controls" style="margin:0">
      <label class="sim-ctrl"><div class="sim-ctrl-head"><span>三棱镜顶角 A</span><b id="pr-l-A"></b></div>
        <input type="range" min="45.0" max="72.0" step="0.1" value="${prismSt.A}" data-prk="A" /></label>
      ${mode === 'min' ? `
        <label class="sim-ctrl"><div class="sim-ctrl-head"><span>入射角 i₁</span><b id="pr-l-i1"></b></div>
          <input type="range" min="25.0" max="80.0" step="0.1" value="${prismSt.i1}" data-prk="i1" /></label>
        <label class="sim-ctrl"><div class="sim-ctrl-head"><span>玻璃折射率 n</span><b id="pr-l-n"></b></div>
          <input type="range" min="1.450" max="1.750" step="0.002" value="${prismSt.n}" data-prk="n" /></label>` : ''}
    </div>
    <div class="callout callout-indigo" style="margin:0">
      <span class="callout-title" id="pr-tip-t"></span>
      双游标相差 <code>180°</code> 读数取平均消除的是<strong>偏心差</strong>（不是视差）；望远镜垂直光轴采用<strong>各半调节法</strong>！
    </div>`;

  stage.querySelectorAll('[data-pm]').forEach(b => {
    b.onclick = () => { prismSt.mode = b.dataset.pm; renderPrismSim(stage); };
  });

  const cv = stage.querySelector('#prism-cv');
  const ctx = cv.getContext('2d');
  const D2R = Math.PI / 180, R2D = 180 / Math.PI;

  const paint = () => {
    const { A, n, i1 } = prismSt;
    const W = cv.width, H = cv.height;
    ctx.fillStyle = '#0F1A22'; ctx.fillRect(0, 0, W, H);

    // 画中心三棱镜（顶角朝上，居中）
    const cx = W / 2, topY = 44, side = 148;
    const halfA = (A * D2R) / 2;
    const bxL = cx - side * Math.sin(halfA), by = topY + side * Math.cos(halfA);
    const bxR = cx + side * Math.sin(halfA);
    ctx.fillStyle = 'rgba(92, 203, 255, 0.16)';
    ctx.strokeStyle = '#5CCBFF'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(cx, topY); ctx.lineTo(bxL, by); ctx.lineTo(bxR, by); ctx.closePath(); ctx.fill(); ctx.stroke();

    // 顶角弧标
    ctx.strokeStyle = '#FFD84D'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(cx, topY, 24, Math.PI / 2 - halfA, Math.PI / 2 + halfA); ctx.stroke();
    ctx.fillStyle = '#FFD84D'; ctx.font = 'bold 11px monospace'; ctx.textAlign = 'center';
    ctx.fillText(`A=${A.toFixed(1)}°`, cx, topY - 10);

    stage.querySelector('#pr-l-A').textContent = `${A.toFixed(1)}°`;

    if (mode === 'auto') {
      // 自准法：两光学面法线方向垂直入射并原路返回，望远镜转过 φ = 180° - A
      const phi = 180 - A;
      const mLx = (cx + bxL) / 2, mLy = (topY + by) / 2;
      const mRx = (cx + bxR) / 2, mRy = (topY + by) / 2;
      // 左面外法线角：(-cos(halfA), -sin(halfA))
      const nLx = -Math.cos(halfA), nLy = -Math.sin(halfA);
      const nRx = Math.cos(halfA), nRy = -Math.sin(halfA);
      ctx.strokeStyle = '#58FF6B'; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(mLx, mLy); ctx.lineTo(mLx + nLx * 105, mLy + nLy * 105); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(mRx, mRy); ctx.lineTo(mRx + nRx * 105, mRy + nRy * 105); ctx.stroke();
      ctx.fillStyle = '#8BE9B5'; ctx.font = 'bold 11px sans-serif';
      ctx.fillText('自准位置 ①', mLx + nLx * 115, mLy + nLy * 115);
      ctx.fillText('自准位置 ②', mRx + nRx * 115, mRy + nRy * 115);
      ctx.fillStyle = '#FFC800'; ctx.fillText(`两法线夹角 φ = 180° − A = ${phi.toFixed(1)}°`, cx, H - 14);

      stage.querySelector('#pr-s1-l').textContent = '望远镜转角 φ';
      stage.querySelector('#pr-s1-v').textContent = `${phi.toFixed(1)}°`;
      stage.querySelector('#pr-s2-l').textContent = '测得顶角 A=180°−φ';
      stage.querySelector('#pr-s2-v').textContent = `${A.toFixed(1)}°`;
      stage.querySelector('#pr-s2-box').className = 'sim-stat ok';
      stage.querySelector('#pr-s3-l').textContent = '载物台状态';
      stage.querySelector('#pr-s3-v').textContent = '固定不动';
      stage.querySelector('#pr-tip-t').textContent = '自准法：望远镜先后垂直两光学面，看到绿十字像与叉丝重合！';
    } else if (mode === 'refl') {
      // 反射法：平行光从上方竖直照向顶角，左右反射光夹角 φ = 2A
      const phi = 2 * A;
      ctx.strokeStyle = '#FFC800'; ctx.lineWidth = 2.2;
      [-26, 0, 26].forEach(dx => {
        ctx.beginPath(); ctx.moveTo(cx + dx, 8); ctx.lineTo(cx + dx, topY + Math.abs(dx) / Math.tan(halfA)); ctx.stroke();
      });
      // 平行光竖直向下入射，与顶角两侧反射后分别向左下方、右下方偏折，两反射光夹角恰为 2A
      const hLx = cx - 26, hLy = topY + 26 / Math.tan(halfA);
      const hRx = cx + 26, hRy = hLy;
      const rLen = 115;
      const eLx = hLx - Math.sin(A * D2R) * rLen, eLy = hLy + Math.cos(A * D2R) * rLen;
      const eRx = hRx + Math.sin(A * D2R) * rLen, eRy = hRy + Math.cos(A * D2R) * rLen;
      ctx.strokeStyle = '#FF6B6B'; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(hLx, hLy); ctx.lineTo(eLx, eLy); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(hRx, hRy); ctx.lineTo(eRx, eRy); ctx.stroke();
      ctx.fillStyle = '#FF9A9A'; ctx.font = 'bold 11px sans-serif';
      ctx.fillText('反射光 ①', Math.max(46, eLx - 8), Math.min(H - 30, eLy - 6));
      ctx.fillText('反射光 ②', Math.min(W - 46, eRx + 8), Math.min(H - 30, eRy - 6));
      ctx.fillStyle = '#FFD84D'; ctx.fillText(`两反射光夹角 φ = 2A = ${phi.toFixed(1)}°`, cx, H - 10);

      stage.querySelector('#pr-s1-l').textContent = '两反射光夹角 φ';
      stage.querySelector('#pr-s1-v').textContent = `${phi.toFixed(1)}°`;
      stage.querySelector('#pr-s2-l').textContent = '测得顶角 A = φ/2';
      stage.querySelector('#pr-s2-v').textContent = `${A.toFixed(1)}°`;
      stage.querySelector('#pr-s2-box').className = 'sim-stat ok';
      stage.querySelector('#pr-s3-l').textContent = '平行光管';
      stage.querySelector('#pr-s3-v').textContent = '对准顶角棱';
      stage.querySelector('#pr-tip-t').textContent = '反射法：狭缝照亮顶角两侧面，两束反射光夹角恰好是顶角的 2 倍！';
    } else {
      // 最小偏向角测折射率：精确斯涅尔定律光路
      stage.querySelector('#pr-l-i1').textContent = `${i1.toFixed(1)}°`;
      stage.querySelector('#pr-l-n').textContent = n.toFixed(3);
      const r1 = Math.asin(Math.sin(i1 * D2R) / n) * R2D;
      const r2 = A - r1;
      const sinI2 = n * Math.sin(r2 * D2R);
      const tir = sinI2 > 1 || r2 < 0;
      const i2 = tir ? NaN : Math.asin(sinI2) * R2D;
      const delta = tir ? NaN : i1 + i2 - A;
      const sinMinArg = n * Math.sin(halfA);
      const hasMin = sinMinArg <= 1;
      const deltaMin = hasMin ? 2 * Math.asin(sinMinArg) * R2D - A : NaN;
      const isAtMin = !tir && hasMin && Math.abs(i1 - i2) < 1.2;

      // 入射点在左腰 52% 处
      const tL = 0.52;
      const p1x = cx + tL * (bxL - cx), p1y = topY + tL * (by - topY);
      // 左腰外法线角 (逆时针自+x)：thetaNL = PI + halfA (pointing left-up)
      const normLAng = Math.PI + halfA;
      // 入射光来自左下方：与左外法线夹角 i1 向下方偏转 -> 指向 p1 的反方向角 = normLAng - i1*D2R
      const incFromAng = normLAng - i1 * D2R;
      ctx.strokeStyle = '#FFC800'; ctx.lineWidth = 2.8;
      ctx.beginPath(); ctx.moveTo(p1x + Math.cos(incFromAng) * 130, p1y + Math.sin(incFromAng) * 130); ctx.lineTo(p1x, p1y); ctx.stroke();

      // 内部折射光方向角（指向棱镜内部）：内法线角 = halfA，偏向下方 +r1？Wait: 向量指向右侧，与内法线 (cos(halfA), sin(halfA)) 夹角 r1 向上还是向下？
      // 入射光方向 = (cos(incFromAng+PI), sin(incFromAng+PI)) = (cos(halfA - i1), sin(halfA - i1)) -> 与内法线 (halfA) 夹角为 -i1，故折射光方向角 = halfA - r1*D2R!
      const inDirAng = halfA - r1 * D2R;
      const dxIn = Math.cos(inDirAng), dyIn = Math.sin(inDirAng);
      // 求与右腰线段 (cx,topY)->(bxR,by) 的交点 p2
      const rxv = bxR - cx, ryv = by - topY;
      const denom = dxIn * ryv - dyIn * rxv;
      const sRay = ((cx - p1x) * ryv - (topY - p1y) * rxv) / denom;
      const p2x = p1x + dxIn * sRay, p2y = p1y + dyIn * sRay;

      ctx.strokeStyle = '#58FF6B'; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(p1x, p1y); ctx.lineTo(p2x, p2y); ctx.stroke();

      if (!tir) {
        // 右腰外法线角 = -halfA (pointing right-up)，出射光偏向下方 (+i2)
        const outDirAng = -halfA + i2 * D2R;
        ctx.strokeStyle = isAtMin ? '#58CC02' : '#FF5E5E'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(p2x, p2y); ctx.lineTo(p2x + Math.cos(outDirAng) * 140, p2y + Math.sin(outDirAng) * 140); ctx.stroke();
        // 入射光延长虚线（示意偏向角 δ）
        ctx.setLineDash([4, 4]); ctx.strokeStyle = 'rgba(255,200,0,0.4)'; ctx.lineWidth = 1.4;
        const incDirAng = incFromAng + Math.PI;
        ctx.beginPath(); ctx.moveTo(p1x, p1y); ctx.lineTo(p1x + Math.cos(incDirAng) * 165, p1y + Math.sin(incDirAng) * 165); ctx.stroke();
        ctx.setLineDash([]);
      } else {
        ctx.fillStyle = '#FF7A7A'; ctx.font = 'bold 12px sans-serif';
        ctx.fillText('右腰发生全反射！请增大入射角 i₁', cx, H - 14);
      }

      stage.querySelector('#pr-s1-l').textContent = '当前偏向角 δ';
      stage.querySelector('#pr-s1-v').textContent = tir ? '全反射' : `${delta.toFixed(2)}°`;
      stage.querySelector('#pr-s2-l').textContent = '对称态 i₁ vs i₂';
      stage.querySelector('#pr-s2-v').textContent = tir ? '—' : isAtMin ? '✓ i₁≈i₂' : `i₂=${i2.toFixed(1)}°`;
      stage.querySelector('#pr-s2-box').className = `sim-stat ${tir ? 'bad' : isAtMin ? 'ok' : 'warn'}`;
      stage.querySelector('#pr-s3-l').textContent = '最小偏向角 δmin';
      stage.querySelector('#pr-s3-v').textContent = hasMin ? `${deltaMin.toFixed(2)}°` : '全反射';
      stage.querySelector('#pr-tip-t').textContent = isAtMin
        ? `✓ 已到达谱线折回点（i₁ ≈ i₂），由 n = sin[(A+δmin)/2]/sin(A/2) 得 n = ${n.toFixed(3)}！`
        : '缓慢无极拖动入射角 i₁，使内部光路与底边平行（i₁ = i₂），即可找到最小偏向角 δmin！';
    }
  };

  stage.querySelectorAll('input[data-prk]').forEach(inp => {
    inp.oninput = () => { prismSt[inp.dataset.prk] = Number(inp.value); schedulePaint(paint); };
  });
  paint();
}

// ============================================================================
// 实验十一：牛顿环等厚显微镜（预计算径向缓冲 + rAF 零重建 60fps 无极渲染）
// ============================================================================
function renderNewtonSim(stage) {
  stopSimAnim();
  stage.innerHTML = `
    <div class="sim-presets">
      <button type="button" class="mini-pill-btn" data-lam="589.3">钠黄光 589.3nm</button>
      <button type="button" class="mini-pill-btn" data-lam="632.8">红光 632.8nm</button>
      <button type="button" class="mini-pill-btn" data-lam="546.1">绿光 546.1nm</button>
    </div>
    <div class="phy-canvas-wrap" style="margin:0;text-align:center;"><canvas id="newton-canvas" width="340" height="170"></canvas></div>
    <div class="sim-readout" style="margin:0">
      <div class="sim-stat"><span>D₁₀ / D₂₀</span><b id="nw-d">--</b></div>
      <div class="sim-stat ok"><span>D₂₀² − D₁₀²</span><b id="nw-d2">--</b></div>
      <div class="sim-stat warn"><span>折射率 n</span><b id="nw-n">--</b></div>
    </div>
    <div class="sim-controls" style="margin:0">
      <label class="sim-ctrl"><div class="sim-ctrl-head"><span>曲率半径 R</span><b id="nw-l-R"></b></div>
        <input type="range" min="0.50" max="2.50" step="0.005" value="${newtonSt.R}" data-nk="R" /></label>
      <label class="sim-ctrl"><div class="sim-ctrl-head"><span>介质折射率 n</span><b id="nw-l-n"></b></div>
        <input type="range" min="1.000" max="1.600" step="0.002" value="${newtonSt.n}" data-nk="n" /></label>
      <label class="sim-ctrl"><div class="sim-ctrl-head"><span>叉丝单向移动</span><b id="nw-l-x"></b></div>
        <input type="range" min="-4.00" max="4.00" step="0.01" value="${newtonSt.crossX}" data-nk="crossX" /></label>
    </div>
    <div class="callout callout-teal" style="margin:0">
      <span class="callout-title">充液向中心收缩变密 · (D空 / D液)² = n</span>
      中心 0 级暗斑（半波损失），内疏外密；测 <code>D₂₀²−D₁₀²</code> 消除接触形变与级次误差。
    </div>`;

  const canvas = stage.querySelector('#newton-canvas');
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height, cx = W / 2, cy = H / 2;
  const maxR = H * 0.46, scaleMmPerPx = 9.0 / H;

  // 预计算每个像素的 r² (m²) 与视野掩码，拖动时只需极速查表乘 sin²！
  const r2Buf = new Float32Array(W * H);
  const maskBuf = new Uint8Array(W * H);
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const i = y * W + x;
      const dx = x - cx, dy = y - cy;
      const dPx = Math.hypot(dx, dy);
      if (dPx <= maxR) {
        maskBuf[i] = 1;
        const rM = dPx * scaleMmPerPx * 1e-3;
        r2Buf[i] = rM * rM;
      }
    }
  }
  const img = ctx.createImageData(W, H), data = img.data;

  const paint = () => {
    const { R, n, lam, crossX } = newtonSt;
    const lamM = lam * 1e-9;
    const d10 = 2 * Math.sqrt((10 * R * lamM) / n) * 1000;
    const d20 = 2 * Math.sqrt((20 * R * lamM) / n) * 1000;

    stage.querySelector('#nw-d').textContent = `${d10.toFixed(2)}/${d20.toFixed(2)}mm`;
    stage.querySelector('#nw-d2').textContent = `${(d20 * d20 - d10 * d10).toFixed(2)} mm²`;
    stage.querySelector('#nw-n').textContent = `${n.toFixed(3)} ${n < 1.01 ? '空气' : n < 1.38 ? '水' : '油'}`;
    stage.querySelector('#nw-l-R').textContent = `${R.toFixed(3)} m`;
    stage.querySelector('#nw-l-n').textContent = `${n.toFixed(3)}`;
    stage.querySelector('#nw-l-x').textContent = `${crossX.toFixed(2)} mm`;
    stage.querySelectorAll('[data-lam]').forEach(b => b.classList.toggle('on', Number(b.dataset.lam) === lam));

    const rgb = lam === 589.3 ? [255, 206, 40] : lam === 632.8 ? [255, 75, 75] : [60, 235, 110];
    const coef = (Math.PI * n) / (R * lamM);
    for (let i = 0; i < W * H; i++) {
      const idx = i * 4;
      if (!maskBuf[i]) {
        data[idx] = 15; data[idx + 1] = 26; data[idx + 2] = 34; data[idx + 3] = 255;
      } else {
        const s = Math.sin(coef * r2Buf[i]);
        const inten = s * s;
        data[idx] = (rgb[0] * inten) | 0;
        data[idx + 1] = (rgb[1] * inten) | 0;
        data[idx + 2] = (rgb[2] * inten) | 0;
        data[idx + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    ctx.strokeStyle = '#3C5361'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx, cy, maxR, 0, Math.PI * 2); ctx.stroke();
    const xPx = cx + crossX / scaleMmPerPx;
    ctx.strokeStyle = 'rgba(255,255,255,0.88)'; ctx.lineWidth = 1.1;
    ctx.beginPath(); ctx.moveTo(xPx, 6); ctx.lineTo(xPx, H - 6); ctx.moveTo(cx - maxR, cy); ctx.lineTo(cx + maxR, cy); ctx.stroke();
  };

  stage.querySelectorAll('[data-lam]').forEach(b => { b.onclick = () => { newtonSt.lam = Number(b.dataset.lam); schedulePaint(paint); }; });
  stage.querySelectorAll('input[data-nk]').forEach(inp => { inp.oninput = () => { newtonSt[inp.dataset.nk] = Number(inp.value); schedulePaint(paint); }; });
  paint();
}

// ============================================================================
// 实验十二：单缝夫琅禾费衍射仪（rAF 零重建 60fps 无极渲染）
// ============================================================================
function renderSlitSim(stage) {
  stopSimAnim();
  stage.innerHTML = `
    <div class="sim-presets">
      <button type="button" class="mini-pill-btn" data-lt="632.8">红光 632.8</button>
      <button type="button" class="mini-pill-btn" data-lt="546.1">绿光 546.1</button>
      <button type="button" class="mini-pill-btn" data-lt="435.8">紫光 435.8</button>
      <button type="button" class="mini-pill-btn" data-lt="white">🌈 白光</button>
    </div>
    <div class="phy-canvas-wrap" style="margin:0"><canvas id="slit-canvas" width="460" height="215"></canvas></div>
    <div class="sim-readout" style="margin:0">
      <div class="sim-stat ok"><span>中央明纹宽 Δx₀</span><b id="sl-dx0">--</b></div>
      <div class="sim-stat"><span>其余明纹宽 Δx</span><b id="sl-dx1">--</b></div>
      <div class="sim-stat warn"><span>一级相对光强</span><b>4.7%</b></div>
    </div>
    <div class="sim-controls" style="margin:0">
      <label class="sim-ctrl"><div class="sim-ctrl-head"><span>缝宽 a</span><b id="sl-l-a"></b></div>
        <input type="range" min="0.050" max="0.350" step="0.001" value="${slitSt.a}" data-sk="a" /></label>
      <label class="sim-ctrl"><div class="sim-ctrl-head"><span>缝屏距 L</span><b id="sl-l-L"></b></div>
        <input type="range" min="0.60" max="2.00" step="0.005" value="${slitSt.L}" data-sk="L" /></label>
      <label class="sim-ctrl"><div class="sim-ctrl-head"><span>媒质折射率 n</span><b id="sl-l-n"></b></div>
        <input type="range" min="1.000" max="1.600" step="0.002" value="${slitSt.n}" data-sk="n" /></label>
    </div>`;

  const canvas = stage.querySelector('#slit-canvas');
  const ctx = canvas.getContext('2d');
  const colorMap = { '632.8': [255, 65, 65], '546.1': [55, 235, 110], '435.8': [135, 110, 255] };
  const sinc2 = (u) => (Math.abs(u) < 1e-6 ? 1 : Math.pow(Math.sin(u) / u, 2));

  const paint = () => {
    const { a, L, n, light } = slitSt;
    const isWhite = light === 'white';
    const lamNm = isWhite ? 550 : Number(light);
    const lamEff = (lamNm * 1e-9) / n;
    const dx0_mm = (2 * lamEff * L / (a * 1e-3)) * 1000, dx1_mm = dx0_mm / 2;

    stage.querySelector('#sl-dx0').textContent = `${dx0_mm.toFixed(2)} mm`;
    stage.querySelector('#sl-dx1').textContent = `${dx1_mm.toFixed(2)} mm`;
    stage.querySelector('#sl-l-a').textContent = `${a.toFixed(3)} mm`;
    stage.querySelector('#sl-l-L').textContent = `${L.toFixed(2)} m`;
    stage.querySelector('#sl-l-n').textContent = `${n.toFixed(3)}`;
    stage.querySelectorAll('[data-lt]').forEach(b => b.classList.toggle('on', b.dataset.lt === light));

    const W = canvas.width, H = canvas.height;
    ctx.fillStyle = '#0B131A'; ctx.fillRect(0, 0, W, H);
    const stripTop = 12, stripH = 54, graphBase = 188, graphAmp = 98, xRangeMm = 30;
    const aM = a * 1e-3;

    for (let px = 0; px < W; px++) {
      const sinPhi = ((((px - W / 2) / (W / 2)) * xRangeMm) * 1e-3) / L;
      if (isWhite) {
        const r = Math.min(255, Math.round(255 * Math.pow(sinc2(Math.PI * aM * sinPhi / (650e-9 / n)), 0.45)));
        const g = Math.min(255, Math.round(255 * Math.pow(sinc2(Math.PI * aM * sinPhi / (530e-9 / n)), 0.45)));
        const b = Math.min(255, Math.round(255 * Math.pow(sinc2(Math.PI * aM * sinPhi / (440e-9 / n)), 0.45)));
        ctx.fillStyle = `rgb(${r},${g},${b})`;
      } else {
        const v = Math.pow(sinc2(Math.PI * aM * sinPhi / lamEff), 0.48);
        const c = colorMap[light] || [255, 200, 60];
        ctx.fillStyle = `rgb(${(c[0] * v) | 0},${(c[1] * v) | 0},${(c[2] * v) | 0})`;
      }
      ctx.fillRect(px, stripTop, 1, stripH);
    }

    ctx.strokeStyle = '#3C5361'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(16, graphBase); ctx.lineTo(W - 16, graphBase); ctx.stroke();
    ctx.strokeStyle = isWhite ? '#FFC800' : `rgb(${(colorMap[light] || [255, 200, 60]).join(',')})`;
    ctx.lineWidth = 2.4; ctx.beginPath();
    for (let px = 0; px < W; px++) {
      const u = Math.PI * aM * (((((px - W / 2) / (W / 2)) * xRangeMm) * 1e-3) / L) / lamEff;
      const y = graphBase - graphAmp * sinc2(u);
      if (px === 0) ctx.moveTo(px, y); else ctx.lineTo(px, y);
    }
    ctx.stroke();
    ctx.fillStyle = '#9BB4C4'; ctx.font = 'bold 10.5px monospace'; ctx.textAlign = 'center';
    [-2, -1, 1, 2].forEach(k => {
      const px = W / 2 + ((k * dx1_mm) / xRangeMm) * (W / 2);
      if (px > 24 && px < W - 24) {
        ctx.beginPath(); ctx.arc(px, graphBase, 3.2, 0, Math.PI * 2); ctx.fill();
        ctx.fillText(`k=${k > 0 ? '+' : ''}${k}`, px, graphBase + 15);
      }
    });
    ctx.fillStyle = '#89E219';
    ctx.fillText(`中央明纹 Δx₀ = ${dx0_mm.toFixed(2)} mm`, W / 2, graphBase - graphAmp - 5);
  };

  stage.querySelectorAll('[data-lt]').forEach(b => { b.onclick = () => { slitSt.light = b.dataset.lt; schedulePaint(paint); }; });
  stage.querySelectorAll('input[data-sk]').forEach(inp => { inp.oninput = () => { slitSt[inp.dataset.sk] = Number(inp.value); schedulePaint(paint); }; });
  paint();
}
