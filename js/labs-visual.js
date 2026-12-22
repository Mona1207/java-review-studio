// ============================================================================
// 互动可视化实验室：5 大 Java 核心原理模拟器
// 1. Scanner 缓冲区显微镜  2. 拆位算法 & 矩阵转置工坊
// 3. 栈/堆内存 & String 不可变  4. 访问权限矩阵 & 50 关键字极速判官
// 5. try-catch-finally 路径 & 二进制流字节排布
// ============================================================================

const SIM_TABS = [
  { id: 'scanner', label: '① Scanner 吃回车显微镜' },
  { id: 'algo', label: '② 拆位算法 & 矩阵转置' },
  { id: 'memory', label: '③ 栈/堆内存 & String 池' },
  { id: 'access', label: '④ 权限矩阵 & 关键字判官' },
  { id: 'exio', label: '⑤ 异常流 & 二进制字节图' }
];

let activeSim = 'scanner';

// --- Sim 1 State: Scanner ---
let scannerFixOn = true;
let scannerStep = 0;

// --- Sim 2 State: Algo & Matrix ---
let algoInput = 12321;
let matrixSelected = { i: 0, j: 1 };
let matrixSize = '2x3';

// --- Sim 3 State: Memory ---
let memMode = 'string';
let memActionCount = 0;

// --- Sim 4 State: Access & Keyword Drill ---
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
  { word: 'instanceof', isKw: true, note: '流程控制/类型判断关键字（如 num instanceof Object）。' },
  { word: 'assert', isKw: true, note: 'JDK 1.4 引入的断言关键字。' },
  { word: 'transient', isKw: true, note: '修饰符关键字（序列化时忽略该字段）。' },
  { word: 'super', isKw: true, note: '类与继承关键字，指向父类引用。' },
  { word: 'System', isKw: false, note: 'java.lang.System 是核心工具类名，不是关键字。' }
];
let kwIndex = 0;
let kwStreak = 0;
let kwFeedback = null;

// --- Sim 5 State: Exception & Binary ---
let exScenario = 'arith';
let binMisaligned = false;

export function renderPlaygroundView(container) {
  container.innerHTML = `
    <div class="view-fade">
      <section class="page-banner">
        <div class="banner-kicker">INTERACTIVE JAVA LAB · 5 VISUAL SIMULATORS</div>
        <h1>Java 互动可视化实验室</h1>
        <p class="banner-desc">把期末最抽象的 5 类核心陷阱变成“看得见、点得动”的互动实验：观察缓冲区回车符、动画追踪矩阵搬家、拆解栈与堆指针、挑战关键字判官、透视二进制字节排布。</p>
      </section>

      <div class="lab-tabs" role="tablist" aria-label="模拟器切换">
        ${SIM_TABS.map(t => `
          <button type="button" class="lab-tab-btn ${activeSim === t.id ? 'active' : ''}" data-sim="${t.id}" role="tab" aria-selected="${activeSim === t.id}">
            ${t.label}
          </button>
        `).join('')}
      </div>

      <section class="card sim-stage" id="sim-stage"></section>
    </div>
  `;

  container.querySelectorAll('.lab-tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      activeSim = btn.dataset.sim;
      renderPlaygroundView(container);
    });
  });

  const stage = container.querySelector('#sim-stage');
  if (activeSim === 'scanner') renderScannerSim(stage);
  else if (activeSim === 'algo') renderAlgoMatrixSim(stage);
  else if (activeSim === 'memory') renderMemorySim(stage);
  else if (activeSim === 'access') renderAccessKwSim(stage);
  else if (activeSim === 'exio') renderExIoSim(stage);
}

// ============================================================================
// Sim 1: Scanner 缓冲区“吃回车”显微镜
// ============================================================================
function renderScannerSim(stage) {
  const tokens = [
    { text: '张三', isNl: false },
    { text: '\\n', isNl: true },
    { text: '90', isNl: false },
    { text: '\\n', isNl: true },
    { text: '良好', isNl: false },
    { text: '\\n', isNl: true }
  ];

  const stepsWithFix = [
    { consumed: 0, codeLine: '准备开始：用户输入 张三↵ 90↵ 良好↵', vars: { name: '(未赋值)', exam: '(未赋值)', note: '(未赋值)' }, msg: '点击“下一步”观察 Scanner 指针如何从键盘缓冲区中取走数据。' },
    { consumed: 2, codeLine: 'String name = sc.nextLine();', vars: { name: '"张三"', exam: '(未赋值)', note: '(未赋值)' }, msg: 'nextLine() 读走 "张三" 并自动消耗掉紧随其后的 \\n。' },
    { consumed: 3, codeLine: 'double exam = sc.nextDouble();', vars: { name: '"张三"', exam: '90.0', note: '(未赋值)' }, msg: '注意红块！nextDouble() 只读走数字 90，把后面的 \\n 留在了缓冲区！' },
    { consumed: 4, codeLine: 'sc.nextLine(); // 救命一行！', vars: { name: '"张三"', exam: '90.0', note: '(未赋值)' }, msg: '空调一次 sc.nextLine() 成功把残留的红色 \\n 吃掉清空！' },
    { consumed: 6, codeLine: 'String note = sc.nextLine();', vars: { name: '"张三"', exam: '90.0', note: '"良好"' }, msg: '完美！note 顺利读到 "良好"，最终输出：张三: 54.00 (良好)。' }
  ];

  const stepsBuggy = [
    { consumed: 0, codeLine: '准备开始（已删掉 L15 救命行）', vars: { name: '(未赋值)', exam: '(未赋值)', note: '(未赋值)' }, msg: '看看如果不写 sc.nextLine() 吃回车，会发生什么惨案！' },
    { consumed: 2, codeLine: 'String name = sc.nextLine();', vars: { name: '"张三"', exam: '(未赋值)', note: '(未赋值)' }, msg: 'nextLine() 正常读走 "张三" 和它的 \\n。' },
    { consumed: 3, codeLine: 'double exam = sc.nextDouble();', vars: { name: '"张三"', exam: '90.0', note: '(未赋值)' }, msg: 'nextDouble() 只拿走 90，红色 \\n 依然卡在缓冲区最前面！' },
    { consumed: 4, codeLine: 'String note = sc.nextLine(); // 翻车了！', vars: { name: '"张三"', exam: '90.0', note: '"" (空串!)' }, msg: '惨案发生！note 的 nextLine() 一抬头就撞见残留的 \\n，立刻结束并读入空串 ""，根本不等用户输入“良好”！' }
  ];

  const steps = scannerFixOn ? stepsWithFix : stepsBuggy;
  if (scannerStep >= steps.length) scannerStep = steps.length - 1;
  const cur = steps[scannerStep];

  stage.innerHTML = `
    <div style="display:flex; justify-content:space-between; flex-wrap:wrap; gap:12px; align-items:center; margin-bottom:18px;">
      <div>
        <h2 style="font-size:1.25rem; margin-bottom:4px;">Scanner 键盘缓冲区“吃回车”显微镜</h2>
        <p style="font-size:0.88rem; color:var(--ink-muted); margin:0;">还原实验 1.1 高频翻车现场：对比有/无 <code>sc.nextLine()</code> 时缓冲区指针的移动差异。</p>
      </div>
      <div style="display:flex; gap:8px; flex-wrap:wrap;">
        <button type="button" class="btn btn-sm ${scannerFixOn ? 'btn-primary' : 'btn-secondary'}" id="sc-mode-fix">正确版（含吃回车）</button>
        <button type="button" class="btn btn-sm ${!scannerFixOn ? 'btn-primary' : 'btn-secondary'}" id="sc-mode-bug">翻车版（漏写吃回车）</button>
      </div>
    </div>

    <div style="margin-bottom:14px;">
      <div style="font-size:0.82rem; font-weight:700; color:var(--ink-muted); margin-bottom:6px;">System.in 输入缓冲区磁带（红色块 = 换行回车符 \\n）：</div>
      <div class="buffer-tape">
        ${tokens.map((t, i) => `
          <span class="buf-token ${t.isNl ? 'newline' : ''} ${i < cur.consumed ? 'consumed' : ''} ${i === cur.consumed ? 'cursor' : ''}">
            ${t.text}
          </span>
        `).join('')}
        ${cur.consumed >= tokens.length ? '<span class="tag tag-teal">缓冲区已读空</span>' : ''}
      </div>
    </div>

    <div class="callout ${!scannerFixOn && scannerStep === steps.length - 1 ? 'callout-red' : 'callout-teal'}">
      <span class="callout-title">当前执行：<code>${cur.codeLine}</code></span>
      ${cur.msg}
    </div>

    <div style="display:flex; flex-wrap:wrap; gap:10px; margin:14px 0 18px;">
      ${Object.entries(cur.vars).map(([k, v]) => `
        <div class="var-chip ${v.includes('空串') ? 'changed' : ''}">
          <span class="var-name">${k} =</span>
          <span class="var-val">${v}</span>
        </div>
      `).join('')}
    </div>

    <div style="display:flex; gap:8px; align-items:center;">
      <button type="button" class="btn btn-secondary btn-sm" id="sc-prev" ${scannerStep === 0 ? 'disabled' : ''}>上一步</button>
      <button type="button" class="btn btn-primary btn-sm" id="sc-next" ${scannerStep === steps.length - 1 ? 'disabled' : ''}>下一步 →</button>
      <button type="button" class="btn btn-soft btn-sm" id="sc-reset">重置演示</button>
      <span style="margin-left:auto; font-family:var(--font-mono); font-size:0.82rem; color:var(--ink-muted);">步骤 ${scannerStep + 1} / ${steps.length}</span>
    </div>
  `;

  stage.querySelector('#sc-mode-fix').addEventListener('click', () => { scannerFixOn = true; scannerStep = 0; renderScannerSim(stage); });
  stage.querySelector('#sc-mode-bug').addEventListener('click', () => { scannerFixOn = false; scannerStep = 0; renderScannerSim(stage); });
  stage.querySelector('#sc-prev').addEventListener('click', () => { if (scannerStep > 0) { scannerStep--; renderScannerSim(stage); } });
  stage.querySelector('#sc-next').addEventListener('click', () => { if (scannerStep < steps.length - 1) { scannerStep++; renderScannerSim(stage); } });
  stage.querySelector('#sc-reset').addEventListener('click', () => { scannerStep = 0; renderScannerSim(stage); });
}

// ============================================================================
// Sim 2: 拆位算法 & 矩阵转置工坊
// ============================================================================
function renderAlgoMatrixSim(stage) {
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

  const m2x3 = [[1, 2, 3], [4, 5, 6]];
  const m3x4 = [[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12]];
  const mat = matrixSize === '2x3' ? m2x3 : m3x4;
  const rows = mat.length, cols = mat[0].length;
  if (matrixSelected.i >= rows || matrixSelected.j >= cols) matrixSelected = { i: 0, j: 0 };

  stage.innerHTML = `
    <div class="sim-grid-2">
      <div>
        <h2 style="font-size:1.18rem; margin-bottom:6px;">while 拆位剥洋葱 & 素数实时算演</h2>
        <p style="font-size:0.84rem; color:var(--ink-muted); margin-bottom:12px;">输入任意正整数（试试 <code>12321</code>、<code>97</code>、<code>1</code>），实时生成每轮 <code>% 10</code> 与 <code>/ 10</code> 的追踪表。</p>
        <div style="display:flex; gap:8px; margin-bottom:12px; flex-wrap:wrap;">
          <input type="number" id="algo-num-input" value="${n}" min="0" max="9999999" style="font-family:var(--font-mono); padding:7px 12px; border:1.5px solid var(--border-strong); border-radius:8px; width:140px; background:var(--bg-card); color:var(--ink-deep); font-size:0.95rem;" />
          <button type="button" class="btn btn-primary btn-sm" id="algo-run-btn">演练拆位</button>
          <button type="button" class="btn btn-soft btn-xs algo-preset" data-val="12321">12321(回文)</button>
          <button type="button" class="btn btn-soft btn-xs algo-preset" data-val="97">97(素数)</button>
          <button type="button" class="btn btn-soft btn-xs algo-preset" data-val="1">1(坑!)</button>
        </div>

        <div class="table-wrap" style="margin:10px 0;">
          <table class="ref-table">
            <thead><tr><th>轮次</th><th>摘末位 n%10</th><th>各位和 sum</th><th>逆序 rev</th><th>剩 n/=10</th></tr></thead>
            <tbody>
              ${rounds.map(r => `<tr><td>第 ${r.step} 轮</td><td><code>${r.d}</code></td><td>${r.sum}</td><td><strong>${r.rev}</strong></td><td><code>${r.nextN}</code></td></tr>`).join('')}
            </tbody>
          </table>
        </div>

        <div class="callout callout-teal" style="margin-bottom:0;">
          <span class="callout-title">分析结论（n = ${n}）</span>
          各位和 = <strong>${sum}</strong> ｜ 逆序数 = <strong>${rev}</strong> ｜ 是否回文：<strong>${rev === n ? '是 (true)' : '否 (false)'}</strong><br/>
          素数判定 <code>isPrime(${n})</code>：<strong>${isPrime ? '是素数 (true)' : '不是素数 (false)'}</strong>
          ${n < 2 ? '（触发 <code>if (n &lt; 2) return false;</code> 防坑保护！）' : divisorFound ? `（试除到 i=${divisorFound} 整除早退，已试：${tested.join(', ')}）` : `（试除到 √n 共检查 i ∈ {${tested.join(', ') || '无需循环'}} 均未整除）`}
        </div>
      </div>

      <div>
        <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:6px;">
          <h2 style="font-size:1.18rem;">二维数组矩阵转置搬家图</h2>
          <div style="display:flex; gap:6px;">
            <button type="button" class="btn btn-xs ${matrixSize === '2x3' ? 'btn-primary' : 'btn-secondary'}" data-msize="2x3">2×3</button>
            <button type="button" class="btn btn-xs ${matrixSize === '3x4' ? 'btn-primary' : 'btn-secondary'}" data-msize="3x4">3×4</button>
          </div>
        </div>
        <p style="font-size:0.84rem; color:var(--ink-muted); margin-bottom:8px;">点击左侧原矩阵任意格子，直观看到 <code>t[j][i] = m[i][j]</code> 的落点！</p>

        <div class="matrix-flex">
          <div>
            <div style="text-align:center; font-size:0.78rem; font-weight:700; color:var(--note-indigo); margin-bottom:6px;">原矩阵 m (${rows}×${cols})</div>
            <div class="matrix-grid" style="grid-template-columns:repeat(${cols}, 58px);">
              ${mat.map((row, i) => row.map((val, j) => `
                <button type="button" class="matrix-cell ${matrixSelected.i === i && matrixSelected.j === j ? 'active-src' : ''}" data-mi="${i}" data-mj="${j}">
                  ${val}<small>[${i}][${j}]</small>
                </button>
              `).join('')).join('')}
            </div>
          </div>
          <div style="font-family:var(--font-mono); font-weight:700; color:var(--teal-600); font-size:1.2rem;">→</div>
          <div>
            <div style="text-align:center; font-size:0.78rem; font-weight:700; color:var(--note-teal); margin-bottom:6px;">转置矩阵 t (${cols}×${rows})</div>
            <div class="matrix-grid" style="grid-template-columns:repeat(${rows}, 58px);">
              ${Array.from({ length: cols }, (_, r) => Array.from({ length: rows }, (_, c) => `
                <button type="button" class="matrix-cell ${matrixSelected.j === r && matrixSelected.i === c ? 'active-dst' : ''}" data-mi="${c}" data-mj="${r}">
                  ${mat[c][r]}<small>[${r}][${c}]</small>
                </button>
              `).join('')).join('')}
            </div>
          </div>
        </div>

        <div class="callout callout-indigo" style="margin-bottom:0;">
          <span class="callout-title">当前搬家映射</span>
          <code>t[${matrixSelected.j}][${matrixSelected.i}] = m[${matrixSelected.i}][${matrixSelected.j}]</code>（数值 <strong>${mat[matrixSelected.i][matrixSelected.j]}</strong>）。<br/>
          新数组开辟写法：<code>int[][] t = new int[${cols}][${rows}];</code>（行数 <code>cols</code> 与列数 <code>rows</code> 必须反着开！）
        </div>
      </div>
    </div>
  `;

  stage.querySelector('#algo-run-btn').addEventListener('click', () => {
    algoInput = stage.querySelector('#algo-num-input').value;
    renderAlgoMatrixSim(stage);
  });
  stage.querySelectorAll('.algo-preset').forEach(b => b.addEventListener('click', () => {
    algoInput = parseInt(b.dataset.val, 10);
    renderAlgoMatrixSim(stage);
  }));
  stage.querySelectorAll('[data-msize]').forEach(b => b.addEventListener('click', () => {
    matrixSize = b.dataset.msize;
    matrixSelected = { i: 0, j: 1 };
    renderAlgoMatrixSim(stage);
  }));
  stage.querySelectorAll('.matrix-cell').forEach(cell => cell.addEventListener('click', () => {
    matrixSelected = { i: parseInt(cell.dataset.mi, 10), j: parseInt(cell.dataset.mj, 10) };
    renderAlgoMatrixSim(stage);
  }));
}

// ============================================================================
// Sim 3: JVM 栈与堆内存 & String 不可变模拟器
// ============================================================================
function renderMemorySim(stage) {
  let content = '';
  if (memMode === 'string') {
    const reassigned = memActionCount % 2 === 1;
    content = `
      <div class="callout callout-amber">
        <span class="callout-title">场景：String 不可变性 + <code>==</code> vs <code>equals()</code></span>
        <code>String s1 = "Java"; String s2 = new String("Java");</code><br/>
        当前操作：${reassigned ? '<code>s1 = s1.concat("SE");</code>（接收了返回值！）' : '<code>s1.concat("SE");</code>（未接收返回值，新串变成孤儿对象！）'}
      </div>
      <div style="margin-bottom:14px;">
        <button type="button" class="btn btn-primary btn-sm" id="mem-action-btn">
          ${reassigned ? '切回：只写 s1.concat("SE")（未赋值陷阱）' : '点击试试：写成 s1 = s1.concat("SE")'}
        </button>
      </div>
      <div class="mem-diagram">
        <div class="mem-zone">
          <div class="mem-zone-title">STACK 栈内存（局部变量引用）</div>
          <div class="mem-slot"><span>String s1</span><span class="mem-addr">${reassigned ? '0x9F22' : '0x1001'}</span></div>
          <div class="mem-slot"><span>String s2</span><span class="mem-addr">0x2088</span></div>
        </div>
        <div class="mem-zone">
          <div class="mem-zone-title">HEAP 堆内存 & 字符串常量池</div>
          <div class="mem-slot"><span>常量池 "Java"</span><span class="mem-addr">0x1001</span></div>
          <div class="mem-slot"><span>new String("Java")</span><span class="mem-addr">0x2088</span></div>
          <div class="mem-slot" style="border-style:dashed; ${reassigned ? 'border-color:var(--note-teal);' : 'opacity:0.65;'}">
            <span>新对象 "JavaSE" ${reassigned ? '(s1 指向它)' : '(无引用指向!)'}</span><span class="mem-addr">0x9F22</span>
          </div>
        </div>
      </div>
      <div class="callout callout-teal" style="margin-top:14px; margin-bottom:0;">
        <span class="callout-title">实时判定结果</span>
        <code>s1</code> 内容 = <strong>"${reassigned ? 'JavaSE' : 'Java'}"</strong> ｜
        <code>s1 == s2</code> → <strong>false</strong>（地址不同） ｜
        <code>s1.equals(s2)</code> → <strong>${reassigned ? 'false' : 'true'}</strong>（比字符内容）
      </div>
    `;
  } else if (memMode === 'ref') {
    const score = 80 + (memActionCount % 4) * 5;
    content = `
      <div class="callout callout-amber">
        <span class="callout-title">场景：对象引用赋值 <code>Student s2 = s1;</code></span>
        执行 <code>s2 = s1;</code> 并不会复制出一个新对象！两者保存的是堆中<strong>同一个对象的地址 0x3A10</strong>。
      </div>
      <div style="margin-bottom:14px;">
        <button type="button" class="btn btn-primary btn-sm" id="mem-action-btn">执行 s2.setScore(${score + 5}) 观察 s1 的变化</button>
      </div>
      <div class="mem-diagram">
        <div class="mem-zone">
          <div class="mem-zone-title">STACK 栈内存（两个引用指向同一地址）</div>
          <div class="mem-slot"><span>Student s1</span><span class="mem-addr">0x3A10</span></div>
          <div class="mem-slot"><span>Student s2</span><span class="mem-addr">0x3A10</span></div>
        </div>
        <div class="mem-zone">
          <div class="mem-zone-title">HEAP 堆内存（只有 1 个真实对象！）</div>
          <div class="mem-slot" style="border-color:var(--teal-600);">
            <span>Student { name: "张三", score: <strong>${score}</strong> }</span>
            <span class="mem-addr">0x3A10</span>
          </div>
        </div>
      </div>
      <div class="callout callout-teal" style="margin-top:14px; margin-bottom:0;">
        <span class="callout-title">实时输出</span>
        改了 <code>s2</code> 后，<code>s1.getScore()</code> 也是 <strong>${score}</strong>！且 <code>s1 == s2</code> 为 <strong>true</strong>。
      </div>
    `;
  } else {
    const insideVal = 10 + ((memActionCount % 3) + 1) * 10;
    content = `
      <div class="callout callout-amber">
        <span class="callout-title">场景：基本类型按值传递 <code>addTen(j)</code></span>
        调用方法时只拷贝了数值 <code>10</code> 给形参，两个栈帧里的 <code>j</code> 互不相干！
      </div>
      <div style="margin-bottom:14px;">
        <button type="button" class="btn btn-primary btn-sm" id="mem-action-btn">在 addTen() 方法内部再给形参 +10</button>
      </div>
      <div class="mem-diagram">
        <div class="mem-zone">
          <div class="mem-zone-title">main() 方法栈帧</div>
          <div class="mem-slot"><span>实参 int j</span><span class="mem-addr" style="background:var(--note-teal-bg); color:var(--note-teal);">10（纹丝不动！）</span></div>
        </div>
        <div class="mem-zone">
          <div class="mem-zone-title">addTen(int j) 方法栈帧（数值副本）</div>
          <div class="mem-slot"><span>形参 int j</span><span class="mem-addr" style="background:var(--note-amber-bg); color:var(--note-amber);">${insideVal}（仅改副本）</span></div>
        </div>
      </div>
      <div class="callout callout-teal" style="margin-top:14px; margin-bottom:0;">
        <span class="callout-title">核心结论</span>
        无论 <code>addTen</code> 里怎么折腾形参（变成 ${insideVal}），回到 <code>main</code> 后 <code>j</code> 永远是 <strong>10</strong>！
      </div>
    `;
  }

  stage.innerHTML = `
    <div style="display:flex; justify-content:space-between; flex-wrap:wrap; gap:10px; align-items:center; margin-bottom:16px;">
      <h2 style="font-size:1.22rem;">JVM 栈/堆内存与 String 不可变模拟器</h2>
      <div style="display:flex; gap:7px; flex-wrap:wrap;">
        <button type="button" class="btn btn-sm ${memMode === 'string' ? 'btn-primary' : 'btn-secondary'}" data-mm="string">String 常量池 & 不可变</button>
        <button type="button" class="btn btn-sm ${memMode === 'ref' ? 'btn-primary' : 'btn-secondary'}" data-mm="ref">对象引用赋值 s2 = s1</button>
        <button type="button" class="btn btn-sm ${memMode === 'val' ? 'btn-primary' : 'btn-secondary'}" data-mm="val">基本类型按值传递</button>
      </div>
    </div>
    ${content}
  `;

  stage.querySelectorAll('[data-mm]').forEach(b => b.addEventListener('click', () => {
    memMode = b.dataset.mm; memActionCount = 0; renderMemorySim(stage);
  }));
  stage.querySelector('#mem-action-btn').addEventListener('click', () => {
    memActionCount++; renderMemorySim(stage);
  });
}

// ============================================================================
// Sim 4: 访问权限矩阵探针 & 50 关键字极速判官
// ============================================================================
function renderAccessKwSim(stage) {
  const mods = ['private', '默认(不写)', 'protected', 'public'];
  const scopes = [
    { key: 'sameClass', label: '本类内部' },
    { key: 'samePkg', label: '同包其他类' },
    { key: 'diffPkgSub', label: '不同包子类' },
    { key: 'diffPkgOther', label: '不同包非子类' }
  ];
  const matrix = {
    private: { sameClass: true, samePkg: false, diffPkgSub: false, diffPkgOther: false },
    '默认(不写)': { sameClass: true, samePkg: true, diffPkgSub: false, diffPkgOther: false },
    protected: { sameClass: true, samePkg: true, diffPkgSub: true, diffPkgOther: false },
    public: { sameClass: true, samePkg: true, diffPkgSub: true, diffPkgOther: true }
  };

  const allowed = matrix[selectedAccess.mod][selectedAccess.scope];
  const scopeLabel = scopes.find(s => s.key === selectedAccess.scope).label;
  const kwItem = KW_POOL[kwIndex % KW_POOL.length];

  stage.innerHTML = `
    <div class="sim-grid-2">
      <div>
        <h2 style="font-size:1.18rem; margin-bottom:6px;">四种访问权限交互矩阵</h2>
        <p style="font-size:0.84rem; color:var(--ink-muted); margin-bottom:12px;">点击任意格子，立刻查看该权限在对应位置的编译结果与记忆口诀。</p>
        <div class="table-wrap" style="margin:0 0 12px;">
          <table class="ref-table">
            <thead>
              <tr><th>修饰符</th>${scopes.map(s => `<th>${s.label}</th>`).join('')}</tr>
            </thead>
            <tbody>
              ${mods.map(m => `
                <tr>
                  <td><strong>${m}</strong></td>
                  ${scopes.map(s => {
                    const ok = matrix[m][s.key];
                    const isSel = selectedAccess.mod === m && selectedAccess.scope === s.key;
                    return `<td><button type="button" class="access-cell-btn ${ok ? 'access-yes' : 'access-no'} ${isSel ? 'selected' : ''}" data-amod="${m}" data-ascope="${s.key}">${ok ? '√' : '×'}</button></td>`;
                  }).join('')}
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
        <div class="callout ${allowed ? 'callout-teal' : 'callout-red'}" style="margin-bottom:0;">
          <span class="callout-title">${selectedAccess.mod} 在「${scopeLabel}」：${allowed ? '允许访问（编译通过 √）' : '禁止访问（编译报错 ×）'}</span>
          ${selectedAccess.mod === 'protected' && selectedAccess.scope === 'diffPkgSub'
            ? '期末最高频考点！protected 比默认包权限多出来的唯一范围就是「不同包的子类」通过继承访问。'
            : selectedAccess.mod === 'private'
            ? 'private 封装最严，仅本类内部方法可见，外部只能通过 public getter/setter 读写。'
            : '记忆阶梯：private (1) < 默认 (2) < protected (3) < public (4)，每升一级多开放一列！'}
        </div>
      </div>

      <div>
        <h2 style="font-size:1.18rem; margin-bottom:6px;">50 关键字极速判官小游戏</h2>
        <p style="font-size:0.84rem; color:var(--ink-muted); margin-bottom:12px;">快速分辨下面这个词是 <strong>Java 关键字</strong> 还是 <strong>考场非关键字陷阱</strong>！</p>
        <div class="kw-drill-card">
          <div style="display:flex; justify-content:space-between; font-size:0.8rem; color:var(--ink-muted);">
            <span>第 ${(kwIndex % KW_POOL.length) + 1} / ${KW_POOL.length} 题</span>
            <span style="color:var(--teal-600); font-weight:700;">当前连对：${kwStreak} 🔥</span>
          </div>
          <div class="kw-word-display">${kwItem.word}</div>
          <div style="display:flex; justify-content:center; gap:10px; margin-bottom:14px;">
            <button type="button" class="btn btn-primary" id="kw-yes-btn">是 Java 关键字</button>
            <button type="button" class="btn btn-secondary" id="kw-no-btn">不是关键字（陷阱）</button>
          </div>
          ${kwFeedback ? `
            <div class="callout ${kwFeedback.correct ? 'callout-teal' : 'callout-red'}" style="text-align:left; margin:10px 0 12px;">
              <span class="callout-title">${kwFeedback.correct ? '判断正确！' : '掉坑里啦！'}</span>
              ${kwFeedback.note}
            </div>
            <button type="button" class="btn btn-soft btn-sm" id="kw-next-btn">下一题 →</button>
          ` : '<p style="font-size:0.82rem; color:var(--ink-muted); margin:0;">提示：留意保留字 goto/const、字面量 true/null 和 C++ 的 sizeof。</p>'}
        </div>
      </div>
    </div>
  `;

  stage.querySelectorAll('.access-cell-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      selectedAccess = { mod: btn.dataset.amod, scope: btn.dataset.ascope };
      renderAccessKwSim(stage);
    });
  });

  const handleKwAnswer = (guessIsKw) => {
    const correct = guessIsKw === kwItem.isKw;
    kwStreak = correct ? kwStreak + 1 : 0;
    kwFeedback = { correct, note: kwItem.note };
    renderAccessKwSim(stage);
  };
  stage.querySelector('#kw-yes-btn').addEventListener('click', () => handleKwAnswer(true));
  stage.querySelector('#kw-no-btn').addEventListener('click', () => handleKwAnswer(false));
  const nextBtn = stage.querySelector('#kw-next-btn');
  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      kwIndex = (kwIndex + 1) % KW_POOL.length;
      kwFeedback = null;
      renderAccessKwSim(stage);
    });
  }
}

// ============================================================================
// Sim 5: try-catch-finally 执行流 & 二进制流字节排布仪
// ============================================================================
function renderExIoSim(stage) {
  const scenarios = {
    ok: {
      label: '无异常（10 / 2）',
      path: ['1. try 内正常执行 10/2=5', '2. 打印 "A"', '3. 跳过所有 catch', '4. 必执行 finally 打印 "C"', '5. 继续执行打印 "D"'],
      output: 'A → C → D'
    },
    arith: {
      label: '除零 ArithmeticException',
      path: ['1. try 中 10/0 抛出 ArithmeticException', '2. 立刻跳过打印 "A"！', '3. 命中子类 catch(ArithmeticException) 打印 "B"', '4. 必执行 finally 打印 "C"', '5. 继续执行打印 "D"'],
      output: 'B → C → D'
    },
    npe: {
      label: '空指针 NullPointerException',
      path: ['1. try 中抛出 NullPointerException', '2. 跳过 "A"，且不匹配 ArithmeticException', '3. 向下匹配父类 catch(Exception) 打印 "Other"', '4. 必执行 finally 打印 "C"', '5. 继续执行打印 "D"'],
      output: 'Other → C → D'
    },
    ret: {
      label: 'try 里面遇到 return',
      path: ['1. try 正常执行并准备 return 返回', '2. 在真正离开方法前，JVM 仍会强制执行 finally 打印 "C"！', '3. 随后结束方法（不执行块外的 "D"）'],
      output: 'A → C（随后方法返回）'
    }
  };
  const sc = scenarios[exScenario];

  stage.innerHTML = `
    <div class="sim-grid-2">
      <div>
        <h2 style="font-size:1.18rem; margin-bottom:6px;">try-catch-finally 执行路径模拟器</h2>
        <p style="font-size:0.84rem; color:var(--ink-muted); margin-bottom:12px;">切换不同触发情形，观察控制流跳转顺序与 <code>finally</code> 必执行铁律。</p>
        <div style="display:flex; flex-wrap:wrap; gap:6px; margin-bottom:14px;">
          ${Object.entries(scenarios).map(([k, v]) => `
            <button type="button" class="btn btn-xs ${exScenario === k ? 'btn-primary' : 'btn-secondary'}" data-ex="${k}">${v.label}</button>
          `).join('')}
        </div>
        <div class="card" style="padding:14px 16px; background:var(--bg-card-subtle); margin-bottom:12px;">
          ${sc.path.map(p => `<div style="padding:5px 0; border-bottom:1px dashed var(--border-subtle); font-size:0.86rem;">${p}</div>`).join('')}
        </div>
        <div class="trace-console">最终控制台输出：${sc.output}</div>
      </div>

      <div>
        <h2 style="font-size:1.18rem; margin-bottom:6px;">DataOutputStream 二进制字节排布仪</h2>
        <p style="font-size:0.84rem; color:var(--ink-muted); margin-bottom:10px;">还原实验 6.2 存档文件 <code>save.dat</code> 的底层字节流，体验“顺序镜像”为何不可违背！</p>
        <div style="display:flex; gap:8px; margin-bottom:12px;">
          <button type="button" class="btn btn-xs ${!binMisaligned ? 'btn-primary' : 'btn-secondary'}" id="bin-ok-btn">正确顺序读取</button>
          <button type="button" class="btn btn-xs ${binMisaligned ? 'btn-primary' : 'btn-secondary'}" id="bin-bad-btn">写反顺序（先 readUTF!）</button>
        </div>

        <div class="byte-strip">
          <div class="byte-chunk" style="background:var(--note-indigo-bg); border-color:var(--note-indigo-border); color:var(--note-indigo);">
            <span class="byte-chunk-label">writeInt(2) · 4 字节</span>
            00 00 00 02
          </div>
          <div class="byte-chunk" style="background:var(--note-teal-bg); border-color:var(--note-teal-border); color:var(--note-teal);">
            <span class="byte-chunk-label">writeInt(18) · 4 字节</span>
            00 00 00 12
          </div>
          <div class="byte-chunk" style="background:var(--note-amber-bg); border-color:var(--note-amber-border); color:var(--note-amber);">
            <span class="byte-chunk-label">writeUTF("level2") · 2B长度+6B</span>
            00 06 6C 65 76 65 6C 32
          </div>
        </div>

        <div class="callout ${binMisaligned ? 'callout-red' : 'callout-teal'}" style="margin-bottom:0;">
          <span class="callout-title">${binMisaligned ? '错位读取崩溃解析' : '镜像读取完美还原'}</span>
          ${binMisaligned
            ? '先调 <code>readUTF()</code> 时，它把开头的 2 字节 <code>00 00</code> 当成了字符串长度 0，返回空串 <code>""</code>！紧接着下一个 <code>readInt()</code> 读走 <code>00 02 00 00</code>（变成 131072！），后续全盘错位或抛出 <code>EOFException</code>！'
            : '严格按照 <code>readInt()</code>(4B→2) → <code>readInt()</code>(4B→18) → <code>readUTF()</code>(2B长度6 + "level2")，字节严丝合缝！注意 <code>catch (EOFException e)</code> 必须在 <code>catch (IOException e)</code> 之前。'}
        </div>
      </div>
    </div>
  `;

  stage.querySelectorAll('[data-ex]').forEach(b => b.addEventListener('click', () => {
    exScenario = b.dataset.ex; renderExIoSim(stage);
  }));
  stage.querySelector('#bin-ok-btn').addEventListener('click', () => { binMisaligned = false; renderExIoSim(stage); });
  stage.querySelector('#bin-bad-btn').addEventListener('click', () => { binMisaligned = true; renderExIoSim(stage); });
}
