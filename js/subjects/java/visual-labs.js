// ============================================================================
// labs-visual.js — 8 个极简独立可视化实验室（列表页 + 单实验纯净子页）
// ============================================================================
import { hashOf, escapeHtml } from '../../core.js';

export const SIM_LIST = [
  { id: 'scanner',   icon: '📥', tone: 'p-blue',  tag: '第1章',   title: 'Scanner 吃回车显微镜',   short: '对比有无 sc.nextLine() 的缓冲区指针移动' },
  { id: 'digits',    icon: '🧅', tone: 'p-green', tag: '第1章',   title: 'while 拆位与素数演练',   short: '输入整数生成 %10 / 10 与 √n 试除表' },
  { id: 'matrix',    icon: '🔀', tone: 'p-gold',  tag: '第2章',   title: '二维数组矩阵转置',       short: '点选格子直观看到 t[j][i] = m[i][j]' },
  { id: 'memory',    icon: '🧠', tone: 'p-coral', tag: '第3/5章', title: 'JVM 栈/堆与 String 池',  short: '不可变串、对象引用赋值与基本类型值传递' },
  { id: 'access',    icon: '🔐', tone: 'p-blue',  tag: '第3章',   title: '四大访问权限矩阵',       short: '点任意格子查编译结果与 protected 考点' },
  { id: 'keywords',  icon: '⚡', tone: 'p-gold',  tag: '第1章',   title: '50 关键字极速判官',      short: '秒辨 goto / const / sizeof / true 陷阱' },
  { id: 'exception', icon: '🛡️', tone: 'p-coral', tag: '第6章',   title: 'try-catch-finally 执行流', short: '切换 4 种情形看 finally 必执行铁律' },
  { id: 'binary',    icon: '💾', tone: 'p-green', tag: '第7章',   title: '二进制文件字节透视',     short: 'DataOutputStream 字节排布与错位崩溃' }
];

export function getSimMeta(id) {
  return SIM_LIST.find(s => s.id === id) || null;
}

// 各独立实验状态
let scannerFixOn = true;
let scannerStep = 0;
let algoInput = 12321;
let matrixSelected = { i: 0, j: 1 };
let matrixSize = '2x3';
let memMode = 'string';
let memActionCount = 0;
let selectedAccess = { mod: 'protected', scope: 'diffPkgSub' };

const KW_POOL = [
  { word: 'goto', isKw: true, note: 'Java 保留关键字（虽然不用，但仍是关键字！）' },
  { word: 'const', isKw: true, note: 'Java 保留关键字（Java 定义常量用 final，但 const 是保留字！）' },
  { word: 'sizeof', isKw: false, note: 'C/C++ 运算符，不是 Java 关键字！考场头号陷阱。' },
  { word: 'String', isKw: false, note: 'java.lang.String 是标准类名，不是关键字！' },
  { word: 'true', isKw: false, note: '布尔字面量（Literal），不是关键字，但也不能做标识符！' },
  { word: 'null', isKw: false, note: '空引用字面量，不是关键字，也不能做标识符！' },
  { word: 'volatile', isKw: true, note: 'Java 并发修饰符关键字（保证可见性）。' },
  { word: 'strictfp', isKw: true, note: 'Java 浮点精确计算修饰符关键字。' },
  { word: 'main', isKw: false, note: '入口方法名，不是关键字（甚至可以定义 int main = 1;）。' },
  { word: 'Public', isKw: false, note: 'Java 关键字全部小写！首字母大写的 Public 不是关键字。' },
  { word: 'free', isKw: false, note: 'C 语言释放内存函数，Java 靠 GC 自动回收，无 free 关键字。' },
  { word: 'instanceof', isKw: true, note: '流程控制/类型判断关键字（如 obj instanceof String）。' },
  { word: 'assert', isKw: true, note: 'JDK 1.4 引入的断言关键字。' },
  { word: 'transient', isKw: true, note: '修饰符关键字（对象序列化时忽略该字段）。' },
  { word: 'super', isKw: true, note: '类与继承关键字，指向父类引用。' },
  { word: 'System', isKw: false, note: 'java.lang.System 是核心工具类名，不是关键字。' }
];
let kwIndex = 0;
let kwStreak = 0;
let kwFeedback = null;
let exScenario = 'arith';
let binMisaligned = false;

// ============================================================================
// 实验室目录页（#playground）—— 极简 8 卡列表，零冗余横幅
// ============================================================================
export function renderPlaygroundHub(container) {
  container.innerHTML = `
    <div class="sim-hub-wrap view-fade">
      <p class="sim-hub-lead">把抽象的期末考点变成可点、可见的迷你实验，每次只专注一个原理。</p>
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

// ============================================================================
// 独立单实验子页（#playground:<id>）
// ============================================================================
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
  if (simId === 'scanner') renderScannerSim(stage);
  else if (simId === 'digits') renderDigitsSim(stage);
  else if (simId === 'matrix') renderMatrixSim(stage);
  else if (simId === 'memory') renderMemorySim(stage);
  else if (simId === 'access') renderAccessSim(stage);
  else if (simId === 'keywords') renderKeywordsSim(stage);
  else if (simId === 'exception') renderExceptionSim(stage);
  else if (simId === 'binary') renderBinarySim(stage);
}

// ----------------------------------------------------------------------------
// 1. Scanner 吃回车显微镜
// ----------------------------------------------------------------------------
function renderScannerSim(stage) {
  const tokens = [
    { text: '张三', isNl: false }, { text: '\\n', isNl: true },
    { text: '90', isNl: false },   { text: '\\n', isNl: true },
    { text: '良好', isNl: false }, { text: '\\n', isNl: true }
  ];
  const stepsFix = [
    { consumed: 0, codeLine: '用户输入：张三↵ 90↵ 良好↵', vars: { name: '—', exam: '—', note: '—' }, msg: '点「下一步」看指针如何一步步消费缓冲区。' },
    { consumed: 2, codeLine: 'String name = sc.nextLine();', vars: { name: '"张三"', exam: '—', note: '—' }, msg: 'nextLine() 读走 "张三" 并自动吃掉紧随其后的 \\n。' },
    { consumed: 3, codeLine: 'double exam = sc.nextDouble();', vars: { name: '"张三"', exam: '90.0', note: '—' }, msg: '注意红块！nextDouble() 只取数字 90，把 \\n 留在了缓冲区。' },
    { consumed: 4, codeLine: 'sc.nextLine(); // 救命一行！', vars: { name: '"张三"', exam: '90.0', note: '—' }, msg: '空调一次 sc.nextLine()，顺利吃掉残留的红色 \\n。' },
    { consumed: 6, codeLine: 'String note = sc.nextLine();', vars: { name: '"张三"', exam: '90.0', note: '"良好"' }, msg: '完美！note 读到 "良好"，不再跳过输入。' }
  ];
  const stepsBug = [
    { consumed: 0, codeLine: '漏写 sc.nextLine() 的翻车现场', vars: { name: '—', exam: '—', note: '—' }, msg: '看看少写一行吃回车会发生什么。' },
    { consumed: 2, codeLine: 'String name = sc.nextLine();', vars: { name: '"张三"', exam: '—', note: '—' }, msg: 'nextLine() 正常读走 "张三" 与它的 \\n。' },
    { consumed: 3, codeLine: 'double exam = sc.nextDouble();', vars: { name: '"张三"', exam: '90.0', note: '—' }, msg: 'nextDouble() 只拿走 90，红色 \\n 卡在队头！' },
    { consumed: 4, codeLine: 'String note = sc.nextLine(); // 翻车!', vars: { name: '"张三"', exam: '90.0', note: '"" (空串!)' }, msg: '惨案！note 一抬头就撞见残留 \\n，立刻返回空串 ""，跳过用户输入！' }
  ];
  const steps = scannerFixOn ? stepsFix : stepsBug;
  if (scannerStep >= steps.length) scannerStep = steps.length - 1;
  const cur = steps[scannerStep];

  stage.innerHTML = `
    <div class="sim-seg">
      <button type="button" class="sim-seg-btn ${scannerFixOn ? 'active' : ''}" id="sc-fix">正确版（吃回车）</button>
      <button type="button" class="sim-seg-btn ${!scannerFixOn ? 'active' : ''}" id="sc-bug">翻车版（漏写）</button>
    </div>

    <div class="bite-card sim-box">
      <div class="sim-label">System.in 输入缓冲区（红块 = 换行符 \\n）</div>
      <div class="buffer-tape">
        ${tokens.map((t, i) => `
          <span class="buf-token ${t.isNl ? 'newline' : ''} ${i < cur.consumed ? 'consumed' : ''} ${i === cur.consumed ? 'cursor' : ''}">${t.text}</span>
        `).join('')}
        ${cur.consumed >= tokens.length ? '<span class="tag tag-green">已读空</span>' : ''}
      </div>

      <div class="var-row" style="margin-top:12px;">
        ${Object.entries(cur.vars).map(([k, v]) => `
          <div class="var-chip ${v.includes('空串') ? 'changed' : ''}">
            <span class="var-name">${k} =</span><span class="var-val">${v}</span>
          </div>`).join('')}
      </div>
    </div>

    <div class="callout ${!scannerFixOn && scannerStep === steps.length - 1 ? 'callout-red' : 'callout-teal'}" style="margin:0">
      <span class="callout-title"><code>${cur.codeLine}</code></span>
      ${cur.msg}
    </div>

    <div class="sim-ctrl-row">
      <button type="button" class="duo-btn duo-ghost btn-sm" id="sc-prev" ${scannerStep === 0 ? 'disabled' : ''}>‹ 上一步</button>
      <button type="button" class="duo-btn duo-green btn-sm flex1" id="sc-next" ${scannerStep === steps.length - 1 ? 'disabled' : ''}>${scannerStep === steps.length - 1 ? '演示完毕' : '下一步 ›'}</button>
      <button type="button" class="duo-btn duo-ghost btn-sm" id="sc-reset">重置</button>
    </div>`;

  stage.querySelector('#sc-fix').onclick = () => { scannerFixOn = true; scannerStep = 0; renderScannerSim(stage); };
  stage.querySelector('#sc-bug').onclick = () => { scannerFixOn = false; scannerStep = 0; renderScannerSim(stage); };
  stage.querySelector('#sc-prev').onclick = () => { if (scannerStep > 0) { scannerStep--; renderScannerSim(stage); } };
  stage.querySelector('#sc-next').onclick = () => { if (scannerStep < steps.length - 1) { scannerStep++; renderScannerSim(stage); } };
  stage.querySelector('#sc-reset').onclick = () => { scannerStep = 0; renderScannerSim(stage); };
}

// ----------------------------------------------------------------------------
// 2. while 拆位与素数演练
// ----------------------------------------------------------------------------
function renderDigitsSim(stage) {
  const n = Math.max(0, Math.min(9999999, parseInt(algoInput, 10) || 0));
  const rounds = [];
  let tmp = n, sum = 0, rev = 0;
  if (tmp === 0) {
    rounds.push({ step: 1, d: 0, sum: 0, rev: 0, nextN: 0 });
  } else {
    let idx = 1;
    while (tmp > 0) {
      const d = tmp % 10;
      sum += d;
      rev = rev * 10 + d;
      tmp = Math.floor(tmp / 10);
      rounds.push({ step: idx++, d, sum, rev, nextN: tmp });
    }
  }

  let isPrime = n >= 2;
  let divisorFound = null;
  const tested = [];
  for (let i = 2; i * i <= n; i++) {
    tested.push(i);
    if (n % i === 0) { isPrime = false; divisorFound = i; break; }
  }

  stage.innerHTML = `
    <div class="bite-card sim-box">
      <div class="sim-input-row">
        <input type="number" id="algo-num-input" class="sim-num-inp" value="${n}" min="0" max="9999999" aria-label="输入整数" />
        <button type="button" class="duo-btn duo-green btn-sm" id="algo-run-btn">演练</button>
      </div>
      <div class="sim-presets">
        <button type="button" class="mini-pill-btn algo-preset" data-val="12321">12321 回文</button>
        <button type="button" class="mini-pill-btn algo-preset" data-val="97">97 素数</button>
        <button type="button" class="mini-pill-btn algo-preset" data-val="1">1 防坑</button>
      </div>
    </div>

    <div class="table-wrap rtable-matrix-wrap">
      <table class="ref-table rtable-matrix">
        <thead><tr><th>轮次</th><th>n % 10</th><th>sum</th><th>rev</th><th>n /= 10</th></tr></thead>
        <tbody>
          ${rounds.map(r => `<tr><td>第 ${r.step} 轮</td><td><code>${r.d}</code></td><td>${r.sum}</td><td><strong>${r.rev}</strong></td><td><code>${r.nextN}</code></td></tr>`).join('')}
        </tbody>
      </table>
    </div>

    <div class="callout callout-teal" style="margin:0">
      <span class="callout-title">结论（n = ${n}）</span>
      各位和 <strong>${sum}</strong> · 逆序 <strong>${rev}</strong> · 回文：<strong>${rev === n ? '是' : '否'}</strong><br/>
      <code>isPrime(${n})</code>：<strong>${isPrime ? 'true（素数）' : 'false（非素数）'}</strong>
      ${n < 2 ? '（触发 <code>n &lt; 2</code> 防坑）' : divisorFound ? `（试除到 i=${divisorFound} 早退）` : `（试除到 √n 共检 {${tested.join(', ') || '无'}}）`}
    </div>`;

  const run = () => { algoInput = stage.querySelector('#algo-num-input').value; renderDigitsSim(stage); };
  stage.querySelector('#algo-run-btn').onclick = run;
  stage.querySelector('#algo-num-input').onkeydown = (e) => { if (e.key === 'Enter') run(); };
  stage.querySelectorAll('.algo-preset').forEach(b => {
    b.onclick = () => { algoInput = parseInt(b.dataset.val, 10); renderDigitsSim(stage); };
  });
}

// ----------------------------------------------------------------------------
// 3. 二维数组矩阵转置
// ----------------------------------------------------------------------------
function renderMatrixSim(stage) {
  const mat = matrixSize === '2x3'
    ? [[1, 2, 3], [4, 5, 6]]
    : [[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12]];
  const rows = mat.length, cols = mat[0].length;
  if (matrixSelected.i >= rows || matrixSelected.j >= cols) matrixSelected = { i: 0, j: 0 };

  stage.innerHTML = `
    <div class="sim-seg">
      <button type="button" class="sim-seg-btn ${matrixSize === '2x3' ? 'active' : ''}" data-msize="2x3">2 × 3 矩阵</button>
      <button type="button" class="sim-seg-btn ${matrixSize === '3x4' ? 'active' : ''}" data-msize="3x4">3 × 4 矩阵</button>
    </div>

    <div class="bite-card sim-box">
      <div class="sim-label">点击任意格子，追踪 <code>t[j][i] = m[i][j]</code> 的落点</div>
      <div class="matrix-flex">
        <div>
          <div class="sim-mat-cap blue">原矩阵 m (${rows}×${cols})</div>
          <div class="matrix-grid" style="grid-template-columns:repeat(${cols}, 52px);">
            ${mat.map((row, i) => row.map((val, j) => `
              <button type="button" class="matrix-cell ${matrixSelected.i === i && matrixSelected.j === j ? 'active-src' : ''}" data-mi="${i}" data-mj="${j}">
                ${val}<small>[${i}][${j}]</small>
              </button>`).join('')).join('')}
          </div>
        </div>
        <div class="sim-arrow">→</div>
        <div>
          <div class="sim-mat-cap green">转置矩阵 t (${cols}×${rows})</div>
          <div class="matrix-grid" style="grid-template-columns:repeat(${rows}, 52px);">
            ${Array.from({ length: cols }, (_, r) => Array.from({ length: rows }, (_, c) => `
              <button type="button" class="matrix-cell ${matrixSelected.j === r && matrixSelected.i === c ? 'active-dst' : ''}" data-mi="${c}" data-mj="${r}">
                ${mat[c][r]}<small>[${r}][${c}]</small>
              </button>`).join('')).join('')}
          </div>
        </div>
      </div>
    </div>

    <div class="callout callout-indigo" style="margin:0">
      <span class="callout-title">当前映射：<code>t[${matrixSelected.j}][${matrixSelected.i}] = m[${matrixSelected.i}][${matrixSelected.j}]</code>（值 ${mat[matrixSelected.i][matrixSelected.j]}）</span>
      开辟新数组写法：<code>int[][] t = new int[${cols}][${rows}];</code>（行列必须反着开！）
    </div>`;

  stage.querySelectorAll('[data-msize]').forEach(b => {
    b.onclick = () => { matrixSize = b.dataset.msize; matrixSelected = { i: 0, j: 1 }; renderMatrixSim(stage); };
  });
  stage.querySelectorAll('.matrix-cell').forEach(cell => {
    cell.onclick = () => {
      matrixSelected = { i: parseInt(cell.dataset.mi, 10), j: parseInt(cell.dataset.mj, 10) };
      renderMatrixSim(stage);
    };
  });
}

// ----------------------------------------------------------------------------
// 4. JVM 栈/堆内存与 String 池
// ----------------------------------------------------------------------------
function renderMemorySim(stage) {
  let body = '';
  if (memMode === 'string') {
    const reassigned = memActionCount % 2 === 1;
    body = `
      <div class="bite-card sim-box">
        <div class="sim-label"><code>String s1 = "Java"; String s2 = new String("Java");</code></div>
        <button type="button" class="duo-btn duo-blue btn-sm btn-block" id="mem-action-btn" style="margin-bottom:12px;">
          ${reassigned ? '切回陷阱：只写 s1.concat("SE")（未赋值）' : '试试正确写法：s1 = s1.concat("SE")'}
        </button>
        <div class="mem-diagram">
          <div class="mem-zone">
            <div class="mem-zone-title">STACK 栈引用</div>
            <div class="mem-slot"><span>s1</span><span class="mem-addr">${reassigned ? '0x9F22' : '0x1001'}</span></div>
            <div class="mem-slot"><span>s2</span><span class="mem-addr">0x2088</span></div>
          </div>
          <div class="mem-zone">
            <div class="mem-zone-title">HEAP 堆与常量池</div>
            <div class="mem-slot"><span>常量池 "Java"</span><span class="mem-addr">0x1001</span></div>
            <div class="mem-slot"><span>new "Java"</span><span class="mem-addr">0x2088</span></div>
            <div class="mem-slot" style="border-style:dashed; ${reassigned ? 'border-color:var(--green);' : 'opacity:0.6;'}">
              <span>"JavaSE" ${reassigned ? '(s1 指向)' : '(孤儿)'}</span><span class="mem-addr">0x9F22</span>
            </div>
          </div>
        </div>
      </div>
      <div class="callout callout-teal" style="margin:0">
        <span class="callout-title">结果：s1 = "${reassigned ? 'JavaSE' : 'Java'}"</span>
        <code>s1 == s2</code> → <strong>false</strong>（比地址） · <code>s1.equals(s2)</code> → <strong>${reassigned ? 'false' : 'true'}</strong>（比内容）
      </div>`;
  } else if (memMode === 'ref') {
    const score = 80 + (memActionCount % 4) * 5;
    body = `
      <div class="bite-card sim-box">
        <div class="sim-label"><code>Student s2 = s1;</code>（只复制地址，不新建对象）</div>
        <button type="button" class="duo-btn duo-blue btn-sm btn-block" id="mem-action-btn" style="margin-bottom:12px;">
          执行 s2.setScore(${score + 5}) 观察 s1
        </button>
        <div class="mem-diagram">
          <div class="mem-zone">
            <div class="mem-zone-title">STACK 栈引用</div>
            <div class="mem-slot"><span>s1</span><span class="mem-addr">0x3A10</span></div>
            <div class="mem-slot"><span>s2</span><span class="mem-addr">0x3A10</span></div>
          </div>
          <div class="mem-zone">
            <div class="mem-zone-title">HEAP 堆（仅 1 个对象）</div>
            <div class="mem-slot" style="border-color:var(--green);">
              <span>Student { score: <strong>${score}</strong> }</span><span class="mem-addr">0x3A10</span>
            </div>
          </div>
        </div>
      </div>
      <div class="callout callout-teal" style="margin:0">
        <span class="callout-title">同指一处内存</span>
        <code>s1.getScore()</code> 同步变为 <strong>${score}</strong>，且 <code>s1 == s2</code> 为 <strong>true</strong>。
      </div>`;
  } else {
    const insideVal = 10 + ((memActionCount % 3) + 1) * 10;
    body = `
      <div class="bite-card sim-box">
        <div class="sim-label">基本类型按值传递 <code>addTen(j)</code></div>
        <button type="button" class="duo-btn duo-blue btn-sm btn-block" id="mem-action-btn" style="margin-bottom:12px;">
          在 addTen() 内部再把形参 +10
        </button>
        <div class="mem-diagram">
          <div class="mem-zone">
            <div class="mem-zone-title">main() 栈帧</div>
            <div class="mem-slot"><span>实参 j</span><span class="mem-addr" style="background:var(--green-soft);color:var(--green-text);">10 (不动)</span></div>
          </div>
          <div class="mem-zone">
            <div class="mem-zone-title">addTen() 栈帧</div>
            <div class="mem-slot"><span>形参 j</span><span class="mem-addr" style="background:var(--gold-soft);color:var(--gold-text);">${insideVal} (副本)</span></div>
          </div>
        </div>
      </div>
      <div class="callout callout-teal" style="margin:0">
        <span class="callout-title">形参不影响实参</span>
        回到 <code>main</code> 后 <code>j</code> 依然是 <strong>10</strong>！
      </div>`;
  }

  stage.innerHTML = `
    <div class="sim-seg">
      <button type="button" class="sim-seg-btn ${memMode === 'string' ? 'active' : ''}" data-mm="string">String 常量池</button>
      <button type="button" class="sim-seg-btn ${memMode === 'ref' ? 'active' : ''}" data-mm="ref">引用 s2=s1</button>
      <button type="button" class="sim-seg-btn ${memMode === 'val' ? 'active' : ''}" data-mm="val">按值传递</button>
    </div>
    ${body}`;

  stage.querySelectorAll('[data-mm]').forEach(b => {
    b.onclick = () => { memMode = b.dataset.mm; memActionCount = 0; renderMemorySim(stage); };
  });
  stage.querySelector('#mem-action-btn').onclick = () => { memActionCount++; renderMemorySim(stage); };
}

// ----------------------------------------------------------------------------
// 5. 四大访问权限矩阵
// ----------------------------------------------------------------------------
function renderAccessSim(stage) {
  const mods = ['private', '默认', 'protected', 'public'];
  const scopes = [
    { key: 'sameClass', label: '本类' },
    { key: 'samePkg', label: '同包' },
    { key: 'diffPkgSub', label: '异包子类' },
    { key: 'diffPkgOther', label: '异包非子' }
  ];
  const matrix = {
    private:   { sameClass: true, samePkg: false, diffPkgSub: false, diffPkgOther: false },
    '默认':    { sameClass: true, samePkg: true,  diffPkgSub: false, diffPkgOther: false },
    protected: { sameClass: true, samePkg: true,  diffPkgSub: true,  diffPkgOther: false },
    public:    { sameClass: true, samePkg: true,  diffPkgSub: true,  diffPkgOther: true }
  };
  if (!matrix[selectedAccess.mod]) selectedAccess.mod = 'protected';
  const allowed = matrix[selectedAccess.mod][selectedAccess.scope];
  const scopeLabel = scopes.find(s => s.key === selectedAccess.scope).label;

  stage.innerHTML = `
    <div class="table-wrap rtable-matrix-wrap">
      <table class="ref-table rtable-matrix">
        <thead><tr><th>修饰符</th>${scopes.map(s => `<th>${s.label}</th>`).join('')}</tr></thead>
        <tbody>
          ${mods.map(m => `
            <tr>
              <td><strong>${m}</strong></td>
              ${scopes.map(s => {
                const ok = matrix[m][s.key];
                const isSel = selectedAccess.mod === m && selectedAccess.scope === s.key;
                return `<td><button type="button" class="access-cell-btn ${ok ? 'access-yes' : 'access-no'} ${isSel ? 'selected' : ''}" data-amod="${m}" data-ascope="${s.key}">${ok ? '√' : '×'}</button></td>`;
              }).join('')}
            </tr>`).join('')}
        </tbody>
      </table>
    </div>

    <div class="callout ${allowed ? 'callout-teal' : 'callout-red'}" style="margin:0">
      <span class="callout-title">${selectedAccess.mod} 在「${scopeLabel}」：${allowed ? '允许访问 √' : '禁止访问 ×'}</span>
      ${selectedAccess.mod === 'protected' && selectedAccess.scope === 'diffPkgSub'
        ? '期末最高频！protected 比默认权限多出来的唯一范围就是「不同包的子类」通过继承访问。'
        : selectedAccess.mod === 'private'
        ? 'private 封装最严，仅本类内部可见，外部需走 public getter/setter。'
        : '阶梯口诀：private (1) < 默认 (2) < protected (3) < public (4)，每升一级多开一列！'}
    </div>`;

  stage.querySelectorAll('.access-cell-btn').forEach(btn => {
    btn.onclick = () => {
      selectedAccess = { mod: btn.dataset.amod, scope: btn.dataset.ascope };
      renderAccessSim(stage);
    };
  });
}

// ----------------------------------------------------------------------------
// 6. 50 关键字极速判官
// ----------------------------------------------------------------------------
function renderKeywordsSim(stage) {
  const item = KW_POOL[kwIndex % KW_POOL.length];
  stage.innerHTML = `
    <div class="bite-card kw-drill-card">
      <div class="kw-meta">
        <span>第 ${(kwIndex % KW_POOL.length) + 1} / ${KW_POOL.length} 题</span>
        <span class="kw-streak">🔥 连对 ${kwStreak}</span>
      </div>
      <div class="kw-word-display">${item.word}</div>
      <div class="duo-choices tf">
        <button type="button" class="duo-choice" id="kw-yes" ${kwFeedback ? 'disabled' : ''}>是关键字 ✓</button>
        <button type="button" class="duo-choice" id="kw-no" ${kwFeedback ? 'disabled' : ''}>不是（陷阱）✗</button>
      </div>
      ${kwFeedback ? `
        <div class="callout ${kwFeedback.correct ? 'callout-teal' : 'callout-red'}" style="text-align:left; margin:14px 0 12px;">
          <span class="callout-title">${kwFeedback.correct ? '✓ 判断正确！' : '✗ 掉坑里啦！'}</span>
          ${kwFeedback.note}
        </div>
        <button type="button" class="duo-btn duo-green btn-block" id="kw-next">下一题 ›</button>
      ` : '<p class="slide-hint" style="margin-top:12px;">留意保留字 goto/const、字面量 true/null 和 C++ 的 sizeof。</p>'}
    </div>`;

  const answer = (guess) => {
    const correct = guess === item.isKw;
    kwStreak = correct ? kwStreak + 1 : 0;
    kwFeedback = { correct, note: item.note };
    renderKeywordsSim(stage);
  };
  stage.querySelector('#kw-yes').onclick = () => answer(true);
  stage.querySelector('#kw-no').onclick = () => answer(false);
  const nxt = stage.querySelector('#kw-next');
  if (nxt) nxt.onclick = () => { kwIndex = (kwIndex + 1) % KW_POOL.length; kwFeedback = null; renderKeywordsSim(stage); };
}

// ----------------------------------------------------------------------------
// 7. try-catch-finally 执行流
// ----------------------------------------------------------------------------
function renderExceptionSim(stage) {
  const scenarios = {
    ok:    { label: '无异常 10/2',     output: 'A → C → D',       path: ['1. try 内正常算 10/2=5，打印 "A"', '2. 跳过所有 catch', '3. 必执行 finally 打印 "C"', '4. 继续执行块外打印 "D"'] },
    arith: { label: '除零异常',         output: 'B → C → D',       path: ['1. try 中 10/0 抛 ArithmeticException，跳过 "A"', '2. 命中子类 catch(ArithmeticException) 打印 "B"', '3. 必执行 finally 打印 "C"', '4. 继续执行块外打印 "D"'] },
    npe:   { label: '空指针异常',       output: 'Other → C → D',   path: ['1. try 中抛 NullPointerException，跳过 "A"', '2. 跳过 ArithmeticException，命中父类 catch(Exception) 打印 "Other"', '3. 必执行 finally 打印 "C"', '4. 继续执行块外打印 "D"'] },
    ret:   { label: 'try 内 return',   output: 'A → C (方法返回)', path: ['1. try 打印 "A" 并准备 return', '2. 离开方法前 JVM 强制先执行 finally 打印 "C"', '3. 随后返回，不执行块外 "D"'] }
  };
  const sc = scenarios[exScenario];

  stage.innerHTML = `
    <div class="filter-pills">
      ${Object.entries(scenarios).map(([k, v]) => `
        <button type="button" class="fp-btn ${exScenario === k ? 'active' : ''}" data-ex="${k}">${v.label}</button>`).join('')}
    </div>

    <div class="bite-card sim-box">
      <div class="sim-label">控制流执行路径</div>
      <div class="sim-steps">
        ${sc.path.map(p => `<div class="sim-step-row">${p}</div>`).join('')}
      </div>
    </div>

    <div class="trace-console">控制台输出：${sc.output}</div>`;

  stage.querySelectorAll('[data-ex]').forEach(b => {
    b.onclick = () => { exScenario = b.dataset.ex; renderExceptionSim(stage); };
  });
}

// ----------------------------------------------------------------------------
// 8. 二进制文件字节透视
// ----------------------------------------------------------------------------
function renderBinarySim(stage) {
  stage.innerHTML = `
    <div class="sim-seg">
      <button type="button" class="sim-seg-btn ${!binMisaligned ? 'active' : ''}" id="bin-ok">正确镜像读取</button>
      <button type="button" class="sim-seg-btn ${binMisaligned ? 'active' : ''}" id="bin-bad">写反顺序（先 readUTF!）</button>
    </div>

    <div class="bite-card sim-box">
      <div class="sim-label">save.dat 底层字节流排布（DataOutputStream 写入）</div>
      <div class="byte-strip">
        <div class="byte-chunk" style="background:var(--blue-soft); border-color:var(--blue); color:var(--blue-text);">
          <span class="byte-chunk-label">writeInt(2) · 4B</span>00 00 00 02
        </div>
        <div class="byte-chunk" style="background:var(--green-soft); border-color:var(--green); color:var(--green-text);">
          <span class="byte-chunk-label">writeInt(18) · 4B</span>00 00 00 12
        </div>
        <div class="byte-chunk" style="background:var(--gold-soft); border-color:var(--gold); color:var(--gold-text);">
          <span class="byte-chunk-label">writeUTF("level2") · 2B+6B</span>00 06 6C 65 76 65 6C 32
        </div>
      </div>
    </div>

    <div class="callout ${binMisaligned ? 'callout-red' : 'callout-teal'}" style="margin:0">
      <span class="callout-title">${binMisaligned ? '✗ 错位崩溃原因' : '✓ 镜像读取严丝合缝'}</span>
      ${binMisaligned
        ? '先调 <code>readUTF()</code> 把开头 <code>00 00</code> 当成长度 0 返回空串 ""；紧接着 <code>readInt()</code> 读走 <code>00 02 00 00</code>（变成 131072！），后续全盘错位或抛 <code>EOFException</code>。'
        : '按 <code>readInt()</code>(4B→2) → <code>readInt()</code>(4B→18) → <code>readUTF()</code>(2B+6B→"level2") 顺序严格镜像！记得 <code>EOFException</code> 写在 <code>IOException</code> 前面。'}
    </div>`;

  stage.querySelector('#bin-ok').onclick = () => { binMisaligned = false; renderBinarySim(stage); };
  stage.querySelector('#bin-bad').onclick = () => { binMisaligned = true; renderBinarySim(stage); };
}
export function stopSimAnim() {}
