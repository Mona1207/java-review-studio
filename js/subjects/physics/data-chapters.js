// ============================================================================
// data-chapters.js — 3 大实验模块 · 12 个期末必考实验逐节精讲
// 严格依据《大学物理实验（第 2 版）》（李保春、周海涛、董有尔主编）及期末 12 实验题库
// ============================================================================

export const CHAPTERS = [
  // ==========================================================================
  // 第 1 模块 · 力学与热学实验（实验一 ~ 实验四）
  // ==========================================================================
  {
    id: 'unit-mech',
    num: 'UNIT 01',
    shortTitle: '力学与热学实验',
    title: '第一模块 · 力学与热学实验（实验一 ~ 实验四）',
    summary: '涵盖落球法测黏滞系数、振动法测气体比热容比、重力加速度测定及光杠杆拉伸法测金属丝杨氏模量。',
    sections: [
      {
        id: 'exp-01',
        numStr: '01',
        expNo: '实验一',
        shortLabel: '落球法测黏滞系数',
        bookRef: '实验 1-3 · 课本 P37—40',
        title: '用落球法测液体的黏滞系数',
        goal: '掌握斯托克斯公式与适用条件、收尾速度匀速判据、器壁修正及直径平方误差分析',
        points: [
          { tags: ['必考', '公式'], html: '<strong>理论基础（斯托克斯公式）</strong>：半径为 <code>r</code> 的小球在无限宽广液体中以低速 <code>v</code> 匀速下落时，黏滞阻力 <code>f = 6πηrv</code>；受力平衡 <code>mg = F浮 + f</code>，推出 <code>η = d²(ρ − ρ₀)g / (18v)</code>。' },
          { tags: ['必考'], html: '<strong>适用条件</strong>：液体黏滞系数较大且清澈透明、小球很小且匀速下落、<strong>雷诺数 Re ≪ 1（层流）</strong>、容器足够宽广（否则必须作器壁与底壁修正）。' },
          { tags: ['操作'], html: '<strong>匀速阶段判据 & 标线选取</strong>：上标线 N₁ 距液面足够远，保证经过前已达收尾速度（改变 N₁ 位置试测，相等距离下落时间稳定即匀速）；下标线 N₂ 尽量靠近底部但不能触底，增大间距 S 以减小 S 和 t 的相对误差。' },
          { tags: ['误差'], html: '<strong>小球选取与多球同称</strong>：应选<strong>直径较小（毫米级）、密度比液体大较多</strong>的小钢球（Re 小且收尾速度适中）；多个小球一起称质量再除个数，目的是<strong>减小随机误差</strong>。' },
          { tags: ['必考', '误差'], html: '<strong>温度与器壁修正</strong>：液体黏滞系数随温度升高显著减小（蓖麻油 10℃→40℃ 降为 1/4），收尾速度增大；有限量筒内径 D 与液深 h 修正：<code>v = v₀(1 + 2.4d/D)(1 + 3.3d/2h)</code>。' },
          { tags: ['必备'], html: '<strong>其他测 η 方法</strong>：毛细管法（泊肃叶公式）、转筒法（旋转黏度计）、奥氏黏度计（比较法）、振动法。' }
        ],
        tableTitle: '落球法核心影响因素与误差速查',
        table: {
          headers: ['影响因素', '变化趋势 / 现象', '对测量结果 η 的影响'],
          rows: [
            ['<strong>释放高度过高</strong>', '入液速度大、Re 超出层流范围', '未达稳态或偏离斯托克斯公式，η 偏低'],
            ['<strong>释放高度过低</strong>', '经过 N₁ 时仍在加速，未达收尾速度', '测得速度偏离收尾速度，误差增大'],
            ['<strong>温度升高</strong>', '真实 η 显著减小，收尾速度增大', '若按低温公认值对比则整体偏低'],
            ['<strong>直径 d 测量</strong>', '公式中出现 <code>d²</code>，贡献 <code>2u(d)/d</code>', '<strong>最大误差来源</strong>！需用读数显微镜多方向测平均'],
            ['<strong>多次结果接近但偏低</strong>', '重复性好但方向固定偏离公认值', '属于<strong>系统误差</strong>（非随机误差）']
          ]
        },
        formulaTitle: '实验一 核心公式与相对误差合成（课本式 1-3-7）',
        formulaCard: `【受力平衡】 (πd³/6)·ρ·g = (πd³/6)·ρ0·g + 3πηdv
【理想公式】 η = d²(ρ − ρ0)g / (18v)
【器壁与底壁修正 (式 1-3-7)】
  η = (ρ − ρ0)g·t·d² / [18S · (1 + 2.4d/D) · (1 + 3.3d/2h)]
【相对不确定度（方和根）】
  u(η)/η = √[ (u(ρ−ρ0)/(ρ−ρ0))² + (u(t)/t)² + (2·u(d)/d)² + (u(S)/S)² + 修正项 ]
  // 注意：d 以平方出现且本身仅约 1 mm，是最大误差源！`,
        callout: {
          type: 'amber',
          title: '考场误差归因高频大题',
          text: '若“用同一直径小球多次测得 η 都很接近，但比公认值偏低较多”——先定性为<strong>系统误差</strong>，再答四因：① 未达收尾速度即计时（v 偏大→η 偏低）；② 释放过高 Re 偏大；③ 计时偏短或间距标偏长；④ 油温升高使真实 η 已下降。'
        },
        practice: {
          q: '【单选】落球法测液体黏滞系数的理论基础和适用条件分别是（ ）。',
          options: ['A. 伯努利方程；任意速度都适用', 'B. 斯托克斯公式；低雷诺数 Re ≪ 1 的层流与宽广液体', 'C. 泊肃叶公式；高速湍流', 'D. 牛顿黏性定律；仅适用于水'],
          answer: 1,
          explain: '落球法基于斯托克斯公式 f = 6πηrv，严格要求层流（Re ≪ 1）、小球很小、无限宽广液体（有限容器须器壁修正）。'
        }
      },
      {
        id: 'exp-02',
        numStr: '02',
        expNo: '实验二',
        shortLabel: '气体比热容比',
        bookRef: '实验 1-10 · 课本 P67—70',
        title: '气体比热容比的测量',
        goal: '掌握振动法（气体弹簧法）绝热前提、自由度与 γ 关系、公式等价变形及测值偏小原因',
        points: [
          { tags: ['必考', '公式'], html: '<strong>定义与自由度关系</strong>：<code>γ = Cp / Cv</code>；因 <code>Cp = Cv + R</code>，任何气体的 <code>γ > 1</code>。由能量均分定理 <code>γ = (f + 2) / f</code>：单原子 <code>f=3, γ≈1.67</code>；双原子（空气）<code>f=5, γ=7/5=1.40</code>；多原子（水蒸气/CO₂）<code>f=6, γ=1.33</code>。' },
          { tags: ['必考'], html: '<strong>振动法（气体弹簧）原理</strong>：小钢球封堵竖直玻璃管内气体，偏离平衡时体积变化引起<strong>管内外压强差</strong>，形成回复力作简谐振动。' },
          { tags: ['必考', '红线'], html: '<strong>绝热前提（核心考点！）</strong>：小球必须<strong>振动足够快</strong>，使气体来不及与外界换热，近似为<strong>绝热过程</strong>（<code>pV^γ = 常量</code>）；若周期太长（振动过慢），过程趋近<strong>等温过程</strong>，相当于把 γ 换成 1，测得 γ 偏小甚至公式失效！' },
          { tags: ['公式'], html: '<strong>核心公式等价形式</strong>：<code>γ = 4π²mV / (P·A²T²) = 4mV / (T²·p·r⁴) = 64mV / (T²·p·d⁴)</code>（代入 <code>A = πr² = πd²/4</code> 后 π² 恰好约去！）。需测小球质量 m、截面积 A（或管径 d）、绝对压强 p 与振动周期 T。' },
          { tags: ['误差'], html: '<strong>大气压与水蒸气影响</strong>：γ 是理想气体固有性质，与大气压无关，但公式中的 p 是<strong>绝对压强（大气压+附加压强）</strong>，必须用实验前后实测大气压均值；混入水蒸气（三原子 γ=1.33）会使混合气体等效 γ 比干空气 1.40 偏小。' }
        ],
        tableTitle: '常见气体自由度与比热容比 γ 理论值速查',
        table: {
          headers: ['气体类型', '典型气体', '自由度 f', '理论值 γ = (f+2)/f'],
          rows: [
            ['<strong>单原子分子</strong>', 'He、Ne、Ar', '<code>f = 3</code>', '<code>5/3 ≈ 1.67</code>'],
            ['<strong>双原子分子</strong>', 'N₂、O₂、H₂、干空气', '<code>f = 5</code>', '<code>7/5 = 1.40</code>（必背！）'],
            ['<strong>多原子分子</strong>', 'H₂O(g)、CO₂、CH₄', '<code>f = 6</code>', '<code>4/3 ≈ 1.33</code>']
          ]
        },
        formulaTitle: '实验二 振动法推导与等价公式（注意 π² 约去！）',
        formulaCard: `【绝热过程】 p·V^γ = 常量  ⇒  dp = −γ(p/V)·dV = −γ(p/V)·A·x
【回复力】   F = A·dp = −(γpA²/V)·x = −k·x   （气体弹簧！）
【简谐周期】 T = 2π√(m/k) = 2π√(mV / (γpA²))
【用截面积 A】 γ = 4π²mV / (p·A²·T²) = 4π²mV·f² / (p·A²)
【代入 A = πr² = πd²/4（π² 约去）】
  γ = 4mV / (T²·p·r⁴) = 64mV / (T²·p·d⁴)
  // 题库提醒：课本常写 4mV/(T²pr⁴)，r⁴/d⁴ 是四次方，管径测量极敏感！`,
        callout: {
          type: 'amber',
          title: '为什么实测 γ 一般比 1.40 偏小？',
          text: '三大主因记住直接写：① 过程非严格绝热，实际介于等温（γ=1）与绝热（γ=1.40）之间；② 小球与管壁摩擦阻尼与漏气使振动周期 T 变长，由 <code>γ ∝ 1/T²</code> 知 γ 偏小；③ 空气中混有水蒸气（γ=1.33）拉低等效比热容比。'
        },
        practice: {
          q: '【单选】用振动法测空气比热容比 γ 时，若小球振动周期很长（振动很慢），测量结果会（ ）。',
          options: ['A. 更加准确', 'B. 明显偏大', 'C. 明显偏小（趋近于 1），公式失效', 'D. 完全不受影响'],
          answer: 2,
          explain: '振动过慢时气体有足够时间与外界热交换，过程由绝热趋近等温（γ有效=1），测得值明显偏小，绝热公式不再适用。'
        }
      },
      {
        id: 'exp-03',
        numStr: '03',
        expNo: '实验三',
        shortLabel: '重力加速度测定',
        bookRef: '实验 1-7 · 课本 P57—60',
        title: '重力加速度的测定',
        goal: '掌握单摆法误差等分配与仪器配套、倾斜气轨抵消阻力法、自由落体全程法与双光电门差值法对比',
        points: [
          { tags: ['必考', '公式'], html: '<strong>单摆法公式与摆长</strong>：小角度（<strong>θ < 5°</strong>，满足 <code>sinθ ≈ θ</code>）下 <code>T = 2π√(l/g)</code> ⇒ <code>g = 4π²l / T²</code>。摆长 <code>l = 摆线长 + 小球半径</code>（悬点到球心）。' },
          { tags: ['必考'], html: '<strong>累积放大法 & 误差等分配</strong>：测连续 50 个周期总时间再除以 50，属于<strong>时间（累积）放大法</strong>，减小计时随机误差。要求 <code>u(g)/g < 0.5%</code> 时，按等分配 <code>u(l)/l = 2u(T)/T = 0.5%/√2 ≈ 0.35%</code>，即 <code>u(T)/T ≈ 0.18%</code>。' },
          { tags: ['必考', '操作'], html: '<strong>倾斜气轨法</strong>：垫块高 h、支撑脚距 L，无阻力时 <code>a = gh/L</code>，与滑块初始位置和初速度<strong>无关</strong>。因阻力始终与运动反向：上滑减速 <code>a上 = gh/L + f/m</code> > 下滑加速 <code>a下 = gh/L − f/m</code>，取平均 <code>(a上+a下)/2 = gh/L</code> 抵消阻力！' },
          { tags: ['操作'], html: '<strong>气轨调平判据</strong>：静态调平看滑块在导轨上<strong>基本静止</strong>；动态调平看滑块通过两光电门时间（速度）<strong>近似相等</strong>，且必须在<strong>不同速度下</strong>检验（不能仅凭一次相等，防倾斜重力分力恰与阻力抵消！）。' },
          { tags: ['必备', '误差'], html: '<strong>自由落体两法对比（课本思考题）</strong>：全程法（式 1-7-1，<code>h = ½gt²</code>）原理简单但起点临界位置难调准且受电磁铁剩磁延迟影响；<strong>双光电门差值法（式 1-7-6）</strong>利用两段距离与时间之差，<strong>消除了起点判定与剩磁系统误差</strong>，但测量量增多、误差合成更复杂。' }
        ],
        tableTitle: '测重力加速度三种方法与仪器配套速查',
        table: {
          headers: ['测量方法', '核心公式', '核心误差控制手段'],
          rows: [
            ['<strong>单摆法</strong>', '<code>g = 4π²l / T²</code>', '摆角 < 5°；测 50 周期（累积放大）；l 含球半径'],
            ['<strong>倾斜气轨法</strong>', '<code>a = gh/L</code>，<code>g = (a上+a下)L/(2h)</code>', '静+动态（多速度）调平；上下滑平均抵消空气阻力'],
            ['<strong>自由落体法</strong>', '全程 <code>h=½gt²</code> / 逐差 <code>Δs=gτ²</code>', '双光电门差值法消除起点判定与电磁铁剩磁系统误差']
          ]
        },
        formulaTitle: '实验三 误差等分配与仪器配套计算（高频大题）',
        formulaCard: `【单摆公式】 g = 4π²l / T²
【相对不确定度】 u(g)/g = √[ (u(l)/l)² + (2·u(T)/T)² ]
【等分配原则（要求 u(g)/g ≤ 0.5%）】
  令 u(l)/l = 2·u(T)/T = 0.5% / √2 ≈ 0.35%
  ① 摆长 l（1 mm 米尺）：l ≥ 1 mm / 0.35% ≈ 0.29 m （取 l ≈ 1 m 足够）
  ② 周期 T（0.1 s 停表，T ≈ 2 s）：u(T)/T ≤ 0.18%
     需累积周期数 n ≥ 0.1 / (2 × 0.0018) ≈ 28 ⇒ 实测取 n ≥ 50 周期！`,
        callout: {
          type: 'teal',
          title: '放大法总结（填空常考！）',
          text: '测 n 个周期总时间属于<strong>时间（累积）放大法</strong>；螺旋测微计属于<strong>机械（螺旋）放大法</strong>；下节的光杠杆属于<strong>光学放大法</strong>。所有放大测量的共同目的都是：<strong>减小测量的相对误差</strong>！'
        },
        practice: {
          q: '【单选】在倾斜气轨上测重力加速度时，滑块上滑减速加速度 a₂ 与下滑加速加速度 a₁ 的大小关系是（ ）。',
          options: ['A. a₁ > a₂', 'B. a₂ > a₁，取平均可消除阻力影响', 'C. a₁ = a₂ 恒成立', 'D. 两者大小无固定规律'],
          answer: 1,
          explain: '阻力方向恒与运动方向相反：下滑时 a₁ = gh/L − f/m，上滑减速时阻力与重力分力同向，a₂ = gh/L + f/m，故 a₂ > a₁，取平均即抵消 f/m。'
        }
      },
      {
        id: 'exp-04',
        numStr: '04',
        expNo: '实验四',
        shortLabel: '金属丝杨氏模量',
        bookRef: '实验 1-8 · 课本 P61—64',
        title: '测定金属丝的杨氏模量',
        goal: '掌握光杠杆放大倍数 2D/b 与杨氏模量推导、四大长度仪器配套、预加砝码与隔半逐差法',
        points: [
          { tags: ['必考', '公式'], html: '<strong>光杠杆原理与放大倍数</strong>：钢丝伸长 <code>ΔL</code> 使反射镜转过 <code>θ ≈ ΔL/b</code>，反射光线转过 <strong><code>2θ</code></strong>，望远镜标尺读数变化 <code>δn ≈ 2Dθ</code>，故<strong>放大倍数 <code>K = δn/ΔL = 2D/b</code></strong>（属于<strong>光学放大法</strong>）。' },
          { tags: ['必考', '公式'], html: '<strong>杨氏模量测量公式</strong>：由 <code>E = (F/S)/(ΔL/L)</code>、<code>S = πd²/4</code>、<code>ΔL = b·δn/(2D)</code> 联立得 <strong><code>E = 8FLD / (πd²b·δn)</code></strong>。' },
          { tags: ['必考', '操作'], html: '<strong>四大长度仪器配套（按量级选！）</strong>：镜尺距 D（~1.5 m）用<strong>米尺/钢卷尺</strong>；丝长 L（~0.9 m）用<strong>米尺</strong>；光杠杆镜脚长 b（~7 cm）用<strong>游标卡尺</strong>；钢丝直径 d（~0.5 mm）用<strong>螺旋测微器（千分尺）</strong>在<strong>不同位置/方位多次测量</strong>。' },
          { tags: ['必考', '操作'], html: '<strong>预加 1~2 kg 砝码 & 单向增减重</strong>：预加砝码是为了<strong>拉直钢丝、消除弯曲与夹头松动</strong>（依据差分原理，不影响斜率结果）；加减砝码要<strong>轻拿轻放、逐次进行、不能中途反向</strong>；增重和减重各测一次取平均是为了减小<strong>弹性滞后效应</strong>带来的系统误差。' },
          { tags: ['误差'], html: '<strong>隔半逐差法（课本式 1-8-7）</strong>：相邻两项逐差平均时中间数据全部抵消，只剩首尾两数；隔 <code>(n+1)/2</code> 项逐差让全部数据均被利用，显著减小随机误差，还能检验数据线性度。' }
        ],
        tableTitle: '杨氏模量实验 4 种测量仪器与误差占比',
        table: {
          headers: ['待测量', '典型量级', '选用仪器', '对 u(E)/E 的贡献'],
          rows: [
            ['<strong>钢丝直径 d</strong>', '约 0.5 mm', '<strong>螺旋测微器（千分尺）</strong>', '<code>2u(d)/d</code> —— <strong>最大误差来源！</strong>'],
            ['<strong>标尺读数差 δn</strong>', '厘米级', '望远镜 + 竖直标尺', '<code>u(δn)/δn</code> —— 其次较大'],
            ['<strong>镜脚长 b</strong>', '约 7 cm', '<strong>游标卡尺</strong>', '<code>u(b)/b</code> —— 其次较大'],
            ['<strong>丝长 L / 镜尺距 D</strong>', '0.9 m / 1.5 m', '<strong>米尺 / 钢卷尺</strong>', '量值大，相对误差较小']
          ]
        },
        formulaTitle: '实验四 光杠杆放大与杨氏模量完整推导',
        formulaCard: `【定义式】 E = (F/S) / (ΔL/L) = FL / (S·ΔL) ， 截面积 S = πd²/4
【光杠杆】 镜面转角 θ ≈ ΔL/b  ⇒  反射光转角 2θ  ⇒  δn ≈ 2Dθ = (2D/b)·ΔL
【放大倍数】 K = δn / ΔL = 2D / b   （提高灵敏度：增大 D、减小 b）
【测量公式】 E = 8FLD / (πd²·b·δn)
【不确定度】 u(E)/E = √[(u(F)/F)²+(u(L)/L)²+(u(D)/D)²+(2u(d)/d)²+(u(b)/b)²+(u(δn)/δn)²]`,
        callout: {
          type: 'red',
          title: '高频判断陷阱！',
          text: '① <code>b=10.0 cm, D=100.0 cm</code> 时放大倍数 <code>K = 2D/b = 20</code>（不是 10！千万别漏乘 2）。② 预加 1 kg 砝码是为了<strong>拉直钢丝消除弯曲与夹头间隙</strong>，不是为了“增大伸长量”！③ 前几组读数增量异常偏大，就是因为钢丝没提前拉直。'
        },
        practice: {
          q: '【单选】用拉伸法测金属丝杨氏模量时，增重和减重各测一次读数再取平均，主要是为了减小（ ）。',
          options: ['A. 读数视差', 'B. 金属丝弹性形变的滞后效应带来的系统误差', 'C. 千分尺零点误差', 'D. 砝码质量随机误差'],
          answer: 1,
          explain: '金属丝在加载与卸载过程中存在弹性滞后效应，正反向路径不重合，单向增重与单向减重各测一遍取平均可抵消该系统误差。'
        }
      }
    ]
  },

  // ==========================================================================
  // 第 2 模块 · 电磁学实验（实验五 ~ 实验八）
  // ==========================================================================
  {
    id: 'unit-elec',
    num: 'UNIT 02',
    shortTitle: '电磁学实验',
    title: '第二模块 · 电磁学实验（实验五 ~ 实验八）',
    summary: '掌握电学仪器误差限与万用表、示波器波形与李萨如图、惠斯通单/双臂电桥测电阻及电表改装与校准。',
    sections: [
      {
        id: 'exp-05',
        numStr: '05',
        expNo: '实验五',
        shortLabel: '电学实验基本知识',
        bookRef: '实验 1-13 · 课本 P75—87',
        title: '电学实验基本知识',
        goal: '掌握仪器误差限（按量程 vs 按读数）、滑线变阻器两种接法、万用表欧姆挡与伏安法内外接原则',
        points: [
          { tags: ['必考', '公式'], html: '<strong>仪器误差限 Δins 三大公式（死记！）</strong>：① 准确度等级 a 的电压/电流表：<strong><code>Δins = a% × 量程</code></strong>（不是读数！）；② 电阻箱、电桥、电势差计：<strong><code>Δins ≈ a% × 读数</code></strong>；③ 米尺、千分尺：<code>Δins ≈ a（最小分度值）</code>。' },
          { tags: ['必考'], html: '<strong>电表选挡原则</strong>：因绝对误差限由量程固定，为使相对误差最小，应在不超量程前提下让指针尽量接近满量程（<strong>超过量程 2/3 为宜</strong>）。选用直流电表主要考虑<strong>量程</strong>和<strong>准确度等级</strong>（或内阻）。' },
          { tags: ['必考', '操作'], html: '<strong>滑线变阻器两种接法</strong>：① <strong>限流接法</strong>（串联入电路，通电前滑片置阻值最大处，省电但电压不能调零）；② <strong>分压接法</strong>（作电位器，输出电压 <code>0~E</code> 连续可调，通电前滑片置输出为零处）。' },
          { tags: ['必考', '操作'], html: '<strong>指针万用表欧姆挡铁律</strong>：① <strong>黑表笔接表内电池正极</strong>（测二极管阻值小时黑表笔端为正极）；② 每次换挡必须重新短接欧姆调零；③ 被测电阻必须断电悬空，双手勿同触表笔；④ <strong>严禁测表头内阻</strong>（毫安级电流烧毁微安表头）与<strong>电源内阻</strong>（带电损表）。' },
          { tags: ['必考'], html: '<strong>电阻箱低阻接头 & 伏安法内外接</strong>：电阻箱“0 / 0.9 / 9.9 / 99999.9”接头用于<strong>减小小阻值时的接触电阻与接线电阻</strong>。伏安法：<code>Rx ≫ RA</code>（大电阻，电流表变化明显）用<strong>内接法</strong>（测值偏大 <code>Rx+RA</code>）；<code>Rx ≪ RV</code>（小电阻，电压表变化明显）用<strong>外接法</strong>（测值偏小）。' }
        ],
        tableTitle: '500 型万用表选挡 & 内阻速查（0.5 级，20 kΩ/V）',
        table: {
          headers: ['待测电压', '最佳量程挡', '允许误差 Δ = 0.5%×量程', '相对误差', '表内阻 = 量程×20kΩ/V'],
          rows: [
            ['<code>2 V</code>', '2.5 V 挡', '0.0125 V', '<code>0.63%</code>', '50 kΩ'],
            ['<code>5 V</code>', '10 V 挡', '0.05 V', '<code>1.0%</code>', '200 kΩ'],
            ['<code>30 V</code>', '50 V 挡', '0.25 V', '<code>0.83%</code>', '<strong>1 MΩ</strong>'],
            ['<code>150 V</code>', '250 V 挡', '1.25 V', '<code>0.83%</code>', '<strong>5 MΩ</strong>'],
            ['<code>300 V</code>', '500 V 挡', '2.5 V', '<code>0.83%</code>', '10 MΩ']
          ]
        },
        formulaTitle: '实验五 误差限与内外接判定速算卡',
        formulaCard: `【指针电表】 Δins = a% × 量程     ⇒ 相对误差 = Δins / 读数 （读数 > 2/3 量程最佳）
【电阻箱】   Δins ≈ a% × 读数     ⇒ 相对误差 ≈ a% （如 0.1 级读 256.0 Ω ⇒ ±0.3 Ω）
【伏安法】   内接法：R测 = Rx + RA （偏大，适用于 Rx ≫ RA 或 电流表读数变化明显）
            外接法：R测 = Rx·RV / (Rx + RV) （偏小，适用于 Rx ≪ RV 或 电压表变化明显）
【黑匣子判别】欧姆挡正反各测一次：阻值相同=电阻；一小一大=二极管（阻小时黑表笔=正极）`,
        callout: {
          type: 'red',
          title: '电路安全操作六步口诀',
          text: '① 先估算选量程（>2/3）；② 变阻器置安全位（限流最大、分压为零）；③ 断电接线、检查无误再通电；④ 通电先点试看偏转；⑤ 不超额定值；⑥ 测完先断电、变阻器复位再拆线。机械调零须调表盖调零螺丝，严禁手拨指针！'
        },
        practice: {
          q: '【单选】用一只 0.5 级、量程 3 V 的指针式电压表测得 0.6 V 电压，其仪器误差限与相对不确定度分别是（ ）。',
          options: ['A. 0.003 V；0.5%', 'B. 0.015 V；2.5%', 'C. 0.015 V；0.5%', 'D. 0.03 V；5.0%'],
          answer: 1,
          explain: '指针电表按量程算基本误差：Δins = 0.5% × 3 V = 0.015 V；相对不确定度 = 0.015 / 0.6 = 2.5%（所以读数太靠量程下端相对误差很大！）。'
        }
      },
      {
        id: 'exp-06',
        numStr: '06',
        expNo: '实验六',
        shortLabel: '示波器的使用',
        bookRef: '实验 1-15 · 课本 P91—96',
        title: '示波器的使用',
        goal: '掌握示波管三大组成、锯齿波扫描与波形稳定同步条件、电压/周期读数计算及李萨如图测频',
        points: [
          { tags: ['必考'], html: '<strong>示波管三大组成</strong>：<strong>电子枪</strong>（发射、加速、聚焦电子束，栅极控亮度）、<strong>偏转系统</strong>（X、Y 两对偏转板使电子束按电压成正比偏转）、<strong>荧光屏</strong>（涂荧光粉显轨迹）。' },
          { tags: ['必考', '公式'], html: '<strong>波形显示与同步条件</strong>：Y 轴加被测正弦信号，X 轴加<strong>锯齿波（扫描）电压</strong>。稳定不动的条件：<strong><code>Tx = n·Ty</code></strong>（扫描周期为信号周期整数倍，即 <code>f扫描 = fy / n</code>，屏上显示 n 个完整周期）。' },
          { tags: ['必考', '操作'], html: '<strong>故障排查速查</strong>：看不见亮点→亮度太暗/XY位移偏出屏/未预热/扫描慢；一条竖直亮线→<strong>Y 轴有信号、X 轴未加扫描</strong>；幅度超屏→调 <strong>Y 轴衰减（V/div）</strong>；波形左右移动→扫描不同步，调<strong>触发电平</strong>与扫描微调。' },
          { tags: ['必考', '公式'], html: '<strong>电压与周期读数计算</strong>：峰—峰值 <code>Upp = K(V/div) × 峰峰格数</code>；正弦有效值 <strong><code>U = Upp / (2√2)</code></strong>；周期 <code>T = Q(ms/div) × 一周期格数</code>；频率 <code>f = 1 / T</code>。' },
          { tags: ['必考', '公式'], html: '<strong>李萨如图形测频率</strong>：必须<strong>关闭内部 X 轴扫描（X-Y 方式）</strong>，X、Y 两轴均输入正弦信号！稳定条件：两信号<strong>频率成简单整数比且相位稳定</strong>（调触发无效！）。公式：<strong><code>fy / fx = Nx / Ny</code></strong>（Nx 为水平切线切点数，Ny 为竖直切线切点数）。' }
        ],
        tableTitle: '示波器常见屏幕现象与调节对策速查',
        table: {
          headers: ['荧光屏现象', '物理原因', '正确调节方法'],
          rows: [
            ['<strong>一条竖直亮线</strong>', 'Y 轴有输入，X 轴未加扫描电压', '将 X 轴切回扫描挡并选合适扫描速度'],
            ['<strong>波形上下超屏</strong>', 'Y 轴灵敏度太高（V/div 太小）', '增大 Y 轴衰减（调大 V/div 挡位）'],
            ['<strong>波形左右漂移</strong>', '扫描与信号不同步（<code>Tx ≠ nTy</code>）', '选对触发源，调<strong>触发电平</strong>与扫描微调'],
            ['<strong>被拉开一小段 / 挤成亮带</strong>', '<code>Tx ≪ Ty</code>（扫太快）/ <code>Tx ≫ Ty</code>（扫太慢）', '调大 / 调小扫描时间因数（ms/div）'],
            ['<strong>李萨如图缓慢翻滚</strong>', '频率比非严格整数比或相位不稳', '微调信号源频率（<strong>调触发系统无效！</strong>）']
          ]
        },
        formulaTitle: '实验六 波形同步、有效值与李萨如图公式',
        formulaCard: `【稳定显示 n 个周期】 Tx = n·Ty  ⇔  f扫描 = fy / n
  // 例：400 Hz 信号显示 2 个周期 ⇒ f扫描 = 400/2 = 200 Hz
【正弦电压有效值】   Upp = K · H(div)  ⇒  U = Um/√2 = Upp / (2√2)
【周期与频率】       T = Q · L(div)    ⇒  f = 1 / T
【李萨如图测频】     fy / fx = Nx / Ny   （X-Y 模式，关闭扫描，两轴均接正弦波！）
  // Nx = 水平直线与图形的最大切点数，Ny = 竖直直线切点数`,
        callout: {
          type: 'indigo',
          title: '李萨如图必防两坑！',
          text: '① 李萨如图<strong>不能</strong>输入锯齿波扫描，必须关闭 X 扫描、两轴都接正弦波！② 记忆切点比例：<strong>水平切点 Nx 对应纵轴 fy</strong>（图形上下摆动一次撞一次水平线），故 <code>fy/fx = Nx/Ny</code>！'
        },
        practice: {
          q: '【单选】用李萨如图形测频率，X 轴接 50 Hz 标准正弦信号，图形与水平直线有 1 个切点、与竖直直线有 2 个切点，则 Y 轴信号频率为（ ）。',
          options: ['A. 100 Hz', 'B. 50 Hz', 'C. 25 Hz', 'D. 12.5 Hz'],
          answer: 2,
          explain: '由 fy / fx = Nx / Ny（Nx 为水平线切点数 = 1，Ny 为竖直线切点数 = 2），得 fy = 50 × 1 / 2 = 25 Hz。'
        }
      },
      {
        id: 'exp-07',
        numStr: '07',
        expNo: '实验七',
        shortLabel: '电桥法测量电阻',
        bookRef: '实验 1-20 · 课本 P115—117',
        title: '电桥法测量电阻',
        goal: '掌握惠斯通电桥平衡条件、比率臂 4 位有效数字原则、先 B 后 G 次序、灵敏度与双臂电桥消导线电阻',
        points: [
          { tags: ['必考', '公式'], html: '<strong>惠斯通电桥平衡条件</strong>：检流计指零（对角线等电位）时，<strong>对臂电阻乘积相等</strong> <code>R1·R0 = R2·Rx</code> ⇒ <strong><code>Rx = (R1/R2)·R0 = K·R0</code></strong>。平衡位置与<strong>电源电压波动及极性均无关</strong>（但电压过低会降低灵敏度）。' },
          { tags: ['必考', '操作'], html: '<strong>QJ23 箱式电桥比率臂 K 选择原则</strong>：使比较臂 R₀ <strong>用满全部 4 位读数盘</strong>（最多可达 4 位有效数字，精度最高）。如测约 500 Ω 应选 <code>K = 0.1</code>（使 R₀ ≈ 5000）。' },
          { tags: ['必考', '红线'], html: '<strong>B/G 按钮操作次序 & 阻尼键</strong>：接通时<strong>先按 B（电源）后按 G（检流计）</strong>，断开时<strong>先松 G 后松 B</strong>（防止含电感元件暂态电流与自感电动势冲击检流计），且间断跃按 G。测完按下“短路（阻尼）”键保护检流计线圈。' },
          { tags: ['必考', '误差'], html: '<strong>交换桥臂法 & 灵敏度</strong>：滑线/组装电桥交换 Rx 与 R₀ 测两次取几何平均 <strong><code>Rx = √(R0·R0′)</code></strong>，可消除滑线不均匀/比率臂误差。电桥灵敏度 <code>S = Δn / (ΔR/R)</code>，<strong>等臂（R1 = R2）时灵敏度最高</strong>。' },
          { tags: ['必考'], html: '<strong>双臂（开尔文）电桥测低阻（< 1 Ω）</strong>：单臂电桥测低阻时导线电阻与接触电阻（10⁻²~10⁻³ Ω）不可忽略；双臂电桥采用<strong>四端接法</strong>（电流端入大电流、电位端接高阻桥臂）+ 跨接双桥臂满足 <code>R1/R2 = R1′/R2′</code>，彻底消除接线与接触电阻影响！' }
        ],
        tableTitle: '电桥异常现象诊断 & 提高精度措施',
        table: {
          headers: ['实验现象 / 问题', '可能原因', '解决 / 提高精度方法'],
          rows: [
            ['<strong>指针始终不偏转</strong>', '电源回路不通，或检流计支路断路', '检查电源开关、导线与检流计通路'],
            ['<strong>调 R₀ 指针始终偏一侧</strong>', '某桥臂断路 / 比率选错 / Rx 超量程 / 接线错', '查各桥臂通断，重选比率臂 K'],
            ['<strong>测低电阻（< 1 Ω）不准</strong>', '导线电阻与接触电阻不可忽略', '改用<strong>双臂（开尔文）电桥</strong>（四端接法）'],
            ['<strong>提高单臂电桥精度</strong>', '桥臂误差、灵敏度有限、热电势', '用满 4 位读数盘 + 等臂配置 + 交换法 + 正反电源平均']
          ]
        },
        formulaTitle: '实验七 平衡公式、交换法与双臂电桥原理',
        formulaCard: `【单臂电桥平衡】 R1 / R2 = Rx / R0  ⇒  Rx = (R1/R2)·R0 = K·R0
【比率选择技巧】 例：Rx ≈ 500 Ω ⇒ 选 K = 0.1，R0 ≈ 5000（用满 4 位有效数字！）
【交换桥臂法】   Rx = √(R0 · R0′)   // 消除比率臂不准 / 滑线不均匀系统误差
【电桥灵敏度】   S = Δn / (ΔR / R)  // 等臂 R1 = R2 时灵敏度最高
【操作铁律】     接通：先按 B 后按 G  |  断开：先松 G 后松 B  （防自感冲击）
【双臂电桥】     四端接法 + 保持 R1/R2 = R1′/R2′ ⇒ 消除导线电阻与接触电阻 r`,
        callout: {
          type: 'teal',
          title: '电桥的实际工程应用（课后思考题）',
          text: '① 铂电阻温度计；② 应变式传感器（电子秤、压力计、人体秤、汽车衡）；③ 热敏电阻测温；④ 交流电桥测电容、电感及损耗。考试问举例答出 3 个即满分！'
        },
        practice: {
          q: '【单选】用 QJ23 型箱式电桥测电阻，接通与断开电路的正确操作次序是（ ）。',
          options: ['A. 接通先 G 后 B，断开先 B 后 G', 'B. 接通先 B 后 G，断开先 G 后 B', 'C. B、G 同时按下同时松开', 'D. 先按哪个没有区别'],
          answer: 1,
          explain: '接通先按电源 B 后按检流计 G，断开先松 G 后松 B，目的是防止通断瞬间电路自感电动势冲击损坏检流计。'
        }
      },
      {
        id: 'exp-08',
        numStr: '08',
        expNo: '实验八',
        shortLabel: '电表改装和校准',
        bookRef: '实验 1-14 · 课本 P88—90',
        title: '电表的改装和校准',
        goal: '掌握半偏法测表头内阻、分流 Rs 与分压 Rv 改装计算、校准曲线定级及满偏偏差反推附加电阻',
        points: [
          { tags: ['必考', '公式'], html: '<strong>改装公式（必考计算！）</strong>：已知表头满偏电流 <code>Ig</code>、内阻 <code>Rg</code>：① 改装量程 I 电流表，<strong>并联分流电阻 <code>Rs = Ig·Rg / (I − Ig)</code></strong>；② 改装量程 U 电压表，<strong>串联分压电阻 <code>Rv = U / Ig − Rg</code></strong>。' },
          { tags: ['必考', '操作'], html: '<strong>半偏法测表头内阻 Rg</strong>：表头不允许用伏安法或欧姆表直测！先串联限流变阻器使表头满偏（Ig），再在表头两端并联电阻箱调至指针半偏（Ig/2），近似得 <code>Rg ≈ R箱</code>。注意：测内阻时变阻器起<strong>限流</strong>作用，校准时起<strong>分压</strong>作用！' },
          { tags: ['必考'], html: '<strong>校准原则与校准曲线</strong>：改装后的电表<strong>必须经过校准（定级）</strong>才能使用；标准表等级应比改装表<strong>至少高 2 个等级</strong>（如 1.5 级至少用 0.5 或 0.2 级）；校准点取<strong>改装表整刻度为确定值</strong>（均匀取 5~11 点，且上升/下降各测一次取平均消除变差）。' },
          { tags: ['必考', '红线'], html: '<strong>校准曲线与等级误区</strong>：横坐标 = <strong>改装表读数</strong>，纵坐标 = <strong>修正值（标准表读数 − 改装表读数）</strong>。<strong>改装不能提高准确度等级</strong>；<strong>校准可减小系统误差，但不能完全消除误差</strong>（随机误差与残余系统误差仍在）。' },
          { tags: ['必考', '误差'], html: '<strong>满偏偏差反推 Rs / Rp（课后思考题！）</strong>：标准表满刻度时，① <strong>电流表</strong>：改装表未满偏→表头分得电流小→<code>Rs</code> 分流太多→<strong>Rs 偏小</strong>，应调大；超满偏则 Rs 偏大。② <strong>电压表</strong>：改装表未满偏→回路电流小→<strong>Rp 太大</strong>，应调小；超满偏则 Rp 偏小。' }
        ],
        tableTitle: '电流表改装 vs 电压表改装对比速查',
        table: {
          headers: ['对比项', '改装毫安表（电流表）', '改装伏特表（电压表）'],
          rows: [
            ['<strong>附加电阻接法</strong>', '<strong>并联</strong>小阻值分流电阻 <code>Rs</code>', '<strong>串联</strong>大阻值分压电阻 <code>Rv (Rp)</code>'],
            ['<strong>计算公式</strong>', '<code>Rs = Ig·Rg / (I − Ig)</code>', '<code>Rv = U / Ig − Rg</code>'],
            ['<strong>校准回路接法</strong>', '改装表与标准电流表<strong>串联</strong>', '改装表与标准电压表<strong>并联</strong>'],
            ['<strong>标准满偏但改装未满</strong>', '<code>Rs</code> 偏小（分走太多电流）→ 调大 Rs', '<code>Rv</code> 偏大（限流太强）→ 调小 Rv']
          ]
        },
        formulaTitle: '实验八 改装计算与双量程电压表抽头接法',
        formulaCard: `【改装电流表】 并联 Rs = Ig·Rg / (I − Ig)
  // 例：Ig=100 μA, Rg=1.0 kΩ 改 15 mA ⇒ Rs = 0.1 / 0.0149 ≈ 6.7 Ω
【改装电压表】 串联 Rv = U / Ig − Rg
  // 例：Ig=100 μA, Rg=1.0 kΩ 改 20 V ⇒ Rv = 200 kΩ − 1 kΩ = 199 kΩ
【双量程电压表（抽头串联）】
  先串 R1 = U1/Ig − Rg 引出 U1 挡；再串 R2 = (U2 − U1)/Ig 引出 U2 挡
【校准曲线】   横轴：改装表读数 | 纵轴：修正值 Δ = 标准表读数 − 改装表读数`,
        callout: {
          type: 'amber',
          title: '上升/下降双向测量的意义',
          text: '指针电表因轴承摩擦与磁滞存在<strong>变差</strong>（同一电量下上升与下降读数不同）。校准时逐点上升、下降各读一次取平均，可有效消除变差影响；且必须以<strong>改装表整刻度为基准</strong>逐点调电流/电压！'
        },
        practice: {
          q: '【单选】校准改装电流表时，当标准毫安表已达满刻度，而改装表指针尚未到达满刻度，说明分流电阻 Rs（ ）。',
          options: ['A. 阻值偏小，分流过多，应调大 Rs', 'B. 阻值偏大，分流不足，应调小 Rs', 'C. 阻值正好合适', 'D. 串联了分压电阻'],
          answer: 0,
          explain: '标准表满刻度说明总电流已到量程 I，改装表未满偏说明流过表头的电流偏小，即并联的 Rs 分走了太多电流，故 Rs 偏小，应调大 Rs。'
        }
      }
    ]
  },

  // ==========================================================================
  // 第 3 模块 · 光学实验（实验九 ~ 实验十二）
  // ==========================================================================
  {
    id: 'unit-opt',
    num: 'UNIT 03',
    shortTitle: '光学实验',
    title: '第三模块 · 光学实验（实验九 ~ 实验十二）',
    summary: '覆盖薄透镜成像与共轭法测焦距、分光计各半调节与三棱镜顶角、牛顿环等厚干涉及单缝夫琅禾费衍射。',
    sections: [
      {
        id: 'exp-09',
        numStr: '09',
        expNo: '实验九',
        shortLabel: '薄透镜成像测焦距',
        bookRef: '实验 1-23 · 课本 P128—131',
        title: '薄透镜成像及其焦距的测量',
        goal: '掌握高斯公式、自准法与共轭法（D > 4f）、不触摸判别凹凸透镜及共轴等高“大像追小像”调节',
        points: [
          { tags: ['必考', '公式'], html: '<strong>三种测凸透镜焦距法</strong>：① <strong>物距像距法</strong>：<code>1/u + 1/v = 1/f</code> ⇒ <code>f = uv/(u+v)</code>；② <strong>自准法（平面镜法）</strong>：物在焦平面经平面镜反射成<strong>等大倒立实像</strong>（平面镜略倾斜只偏像位，<strong>不影响焦距值</strong>）；③ <strong>共轭法（两次成像/位移法）</strong>：固定物像屏距 <strong><code>D > 4f</code></strong>，得 <strong><code>f = (D² − d²) / (4D)</code></strong>。' },
          { tags: ['必考'], html: '<strong>共轭法优点 & D 略大于 4f 原因</strong>：<code>D</code> 和 <code>d</code> 均为两端点位置之差，与透镜光心具体位置无关，<strong>彻底消除了光心位置不准带来的系统误差</strong>！若 <code>D = 4f</code> 只成一次像无法测 d；若 D 过大则放大像过大景深大、缩小像过暗难判清晰，故取<strong>略大于 4f</strong>。' },
          { tags: ['必考', '操作'], html: '<strong>满足近轴条件 & 共轴等高调节</strong>：先目测粗调等高共轴，再用二次成像<strong>“大像追小像”法</strong>细调（使放大像与缩小像中心重合即共轴），并用光阑限制光束口径。' },
          { tags: ['操作'], html: '<strong>不触摸判别凸/凹透镜</strong>：① <strong>观察法</strong>：对远处物体，凸透镜可成倒立缩小实像，凹透镜只能成正立缩小虚像；② <strong>移动法</strong>：左右移透镜，像<strong>反向</strong>移动是凸透镜，<strong>同向</strong>移动是凹透镜。' },
          { tags: ['必备', '误差'], html: '<strong>毛玻璃作用 & 凹透镜误差大原因</strong>：光源与物屏间加毛玻璃形成均匀漫射光（不可用灯丝直接当物）。凹透镜只能成虚像，须借助凸透镜（物距像距虚物法或自准法）间接测，因两次成像判读、光心难定、共轴不完善及像差导致误差较大。' }
        ],
        tableTitle: '薄透镜焦距 3 种测量方法对比速查',
        table: {
          headers: ['方法', '公式', '核心条件', '突出特点'],
          rows: [
            ['<strong>物距像距法</strong>', '<code>f = uv / (u+v)</code>', '<code>u > f</code> 成实像', '需测光心位置，有光心系统误差'],
            ['<strong>自准法</strong>', '<code>f = u</code>（等大倒立实像）', '透镜后放平面镜', '快捷直观；平面镜微倾不影响焦距'],
            ['<strong>共轭法</strong>', '<code>f = (D² − d²) / (4D)</code>', '<strong><code>D > 4f</code></strong>（略大于 4f）', '<strong>消除光心位置误差</strong>，精度高！']
          ]
        },
        formulaTitle: '实验九 高斯公式、共轭法与不确定度传播',
        formulaCard: `【高斯公式】 1/u + 1/v = 1/f  ⇒  f = uv / (u + v)
【共轭法】   D > 4f 时两共轭位置间距 d ⇒ f = (D² − d²) / (4D)
【物距像距法不确定度传播（高频计算！）】
  ∂f/∂u = v² / (u+v)²  ，  ∂f/∂v = u² / (u+v)²
  u(f) = √[ (∂f/∂u · u(u))² + (∂f/∂v · u(v))² ]
  // 调焦 ≠ 变焦：照相机/望远镜调焦只改变像距，不改变焦距！`,
        callout: {
          type: 'amber',
          title: '两个必防概念陷阱！',
          text: '① 照相机、显微镜、望远镜的<strong>调焦</strong>是在改变镜头到像面的距离（像距），并<strong>没有</strong>改变焦距（变焦镜头才改焦距）。② 自准法中平面镜略微倾斜只使像斑偏移，<strong>不影响</strong>测得的焦距数值！'
        },
        practice: {
          q: '【单选】用共轭法（位移法）测凸透镜焦距的突出优点是（ ）。',
          options: ['A. 不需要调节共轴等高', 'B. 可以在 D < 4f 时测量', 'C. 消除了因透镜光心位置不准引起的系统误差', 'D. 可以直接测量单个凹透镜焦距'],
          answer: 2,
          explain: '共轭法公式 f = (D²−d²)/(4D) 中 D 和 d 都是两个位置读数之差，与透镜光心在镜框中的确切位置无关，避免了光心误差。'
        }
      },
      {
        id: 'exp-10',
        numStr: '10',
        expNo: '实验十',
        shortLabel: '分光计测三棱镜顶角',
        bookRef: '实验 1-24 · 课本 P132—136',
        title: '用分光计测三棱镜顶角',
        goal: '掌握分光计组成与调节三要求、各半调节法原理、双游标消偏心差及自准法/反射法测顶角公式',
        points: [
          { tags: ['必考'], html: '<strong>分光计组成 & 调节三要求</strong>：由<strong>平行光管、自准直望远镜、载物台、刻度圆盘（含双游标）</strong>组成（不含显微镜！）。三要求：① 望远镜接收平行光且光轴⊥中心转轴；② 平行光管发平行光且光轴⊥中心转轴；③ 载物台法线⊥中心转轴。顺序：<strong>先调望远镜，再调平行光管</strong>！' },
          { tags: ['必考', '操作'], html: '<strong>无视差调焦（视差法）</strong>：先调目镜看清叉丝→接通照明转载物台找亮十字→伸缩目镜筒（物镜调焦）使十字像清晰→上下晃眼检查，若十字像与叉丝<strong>无相对移动（无视差）</strong>，说明像与叉丝同在物镜焦平面上。' },
          { tags: ['必考', '操作'], html: '<strong>各半调节法（核心大题！）</strong>：平面镜亮十字像偏离上十字线距离 h 时，先用<strong>载物台调平螺丝调一半（h/2）</strong>，再用<strong>望远镜俯仰螺丝调另一半</strong>，载物台转 180° 后两面反复调！原因：偏离包含载物台与光轴两部分倾角，只调一面转 180° 后另一面会加倍偏离。' },
          { tags: ['必考', '红线'], html: '<strong>双游标的作用（必考判断！）</strong>：刻度盘相差 180° 设置两个游标同时读数取平均，是为了<strong>消除偏心差</strong>（游标盘与刻度盘圆心不重合），<strong>不是</strong>为了消除视差！' },
          { tags: ['必考', '公式'], html: '<strong>测三棱镜顶角 A 两法 & 最小偏向角</strong>：① <strong>自准法</strong>：望远镜先后对准两光学面反射亮十字，夹角 φ = |φ₂−φ₁|，<strong><code>A = 180° − φ</code></strong>；② <strong>反射法</strong>：平行光对准顶角反射成两束，两读数差 φ，<strong><code>A = φ / 2</code></strong>。最小偏向角测折射率：<code>n = sin[(A+δmin)/2] / sin(A/2)</code>（入射角=出射角，谱线折回点）。' }
        ],
        tableTitle: '分光计调节顺序与测角公式速查',
        table: {
          headers: ['项目', '核心操作 / 公式', '易错辨析'],
          rows: [
            ['<strong>调节顺序</strong>', '目镜看叉丝 → 自准焦无穷远 → 各半调垂直 → 调平行光管', '必须以已调好的望远镜为基准调平行光管'],
            ['<strong>双游标读数</strong>', '相差 180° 两游标读数取平均', '消除<strong>偏心差</strong>（不是视差！）'],
            ['<strong>自准法测顶角</strong>', '<code>A = 180° − φ</code>（两法线夹角与顶角互补）', '别与反射法的 φ/2 混用！'],
            ['<strong>反射法测顶角</strong>', '<code>A = φ / 2</code>（两反射光夹角为 2A）', '平行光管对准顶角棱'],
            ['<strong>狭缝宽度</strong>', '太宽→谱线模糊分辨率降；太窄→光太弱看不清', '宽度适中即可']
          ]
        },
        formulaTitle: '实验十 分光计测顶角与折射率核心公式',
        formulaCard: `【读数消偏心差】 Δφ = [ |φ1′−φ1| + |φ2′−φ2| ] / 2   （双游标相差 180°）
【自准法测顶角】 A = 180° − φ   （φ 为两光学面法线反射亮十字的角距离）
【反射法测顶角】 A = φ / 2      （φ 为平行光经两光学面反射光束的夹角）
【最小偏向角法】 n = sin[(A + δmin)/2] / sin(A/2)
  // 判据：缓慢转载物台，谱线移动到某位置后“折回反转”，折回点即 δmin！`,
        callout: {
          type: 'red',
          title: '分光计三大高频扣分点！',
          text: '① 问“双游标消什么差”→ 必答<strong>偏心差</strong>（绝对不是视差！）。② 调望远镜垂直转轴时<strong>只调平面镜一面不行</strong>，必须转 180° 用<strong>各半调节法</strong>让两面都重合！③ 区分自准法 <code>A = 180° − φ</code> 与反射法 <code>A = φ/2</code>。'
        },
        practice: {
          q: '【单选】分光计刻度圆盘上设置相差 180° 的两个游标，其主要目的是消除（ ）。',
          options: ['A. 读数视差', 'B. 刻度盘与游标盘中心不重合引起的偏心差', 'C. 透镜色差', 'D. 望远镜放大倍数误差'],
          answer: 1,
          explain: '双游标读数取平均可使偏心引起的一正一负误差抵消，从而消除偏心差；消除视差则靠调目镜和物镜使像与叉丝重合。'
        }
      },
      {
        id: 'exp-11',
        numStr: '11',
        expNo: '实验十一',
        shortLabel: '等厚干涉牛顿环',
        bookRef: '实验 1-28 · 课本 P155—158',
        title: '等厚干涉——牛顿环',
        goal: '掌握等厚干涉内疏外密原因、平方差法消中心形变误差、读数显微镜防回程差及充液变密规律',
        points: [
          { tags: ['必考'], html: '<strong>等厚干涉与条纹分布</strong>：牛顿环是平凸透镜与平板玻璃间空气膜的<strong>等厚干涉</strong>同心圆环；因空气膜厚度 <code>e = r² / (2R)</code> 随半径平方增长，相邻条纹间距 <code>Δr = √(Rλ)(√(k+1)−√k)</code> 减小，故<strong>从中心向外越来越密（内疏外密）</strong>，中心级次低（0 级暗斑）、边缘级次高（与迈克尔逊等倾环正好相反！）。' },
          { tags: ['必考', '公式'], html: '<strong>暗环半径与平方差公式</strong>：第 k 级暗环 <code>rk² = kRλ</code>（含半波损失）；实际测量采用<strong>直径平方差公式</strong>：<strong><code>R = (Dm² − Dn²) / [4(m − n)λ]</code></strong>，钠黄光公认波长 <strong><code>λ = 589.3 nm</code></strong>。' },
          { tags: ['必考', '误差'], html: '<strong>为什么用平方差而不用 rk²/(kλ)？</strong>：接触处有形变和灰尘，中心是模糊暗斑而非理想点，绝对级次 k 难以确定；取 <code>Dm² − Dn²</code> 后中心形变附加常数作差消去，且只需数级差 <code>m − n</code>！' },
          { tags: ['必考', '操作'], html: '<strong>读数显微镜操作铁律</strong>：① 测微鼓轮必须<strong>单方向转动</strong>，避免丝杆螺母间隙引起的<strong>回程差（空程误差）</strong>；② 竖直叉丝始终与环纹同一侧相切（左外切则右内切）；③ 调焦必须<strong>自下而上</strong>防压碎镜片；④ 移测显微镜测得的是<strong>实际直径</strong>，改变放大倍数<strong>不影响</strong>测量结果！' },
          { tags: ['必考'], html: '<strong>充液与劈尖夹角规律</strong>：充入折射率 n 液体后 <code>rk² = kRλ / n</code>，同级半径变小，<strong>环纹变密（向中心收缩）</strong>，可测折射率 <code>n = D空² / D液²</code>。劈尖等厚条纹间距 <code>Δl = λ / (2θ)</code>，夹角越大条纹越密。' }
        ],
        tableTitle: '牛顿环核心考点与易混对比',
        table: {
          headers: ['对比 / 操作项', '正确结论', '常见错误陷阱'],
          rows: [
            ['<strong>级次分布</strong>', '牛顿环（等厚）：<strong>中心低、边缘高</strong>', '误与迈克尔逊等倾环（中心高边缘低）混淆'],
            ['<strong>充入折射率 n 液体</strong>', '<code>rk² = kRλ/n</code> → 环纹<strong>变密收缩</strong>', '误以为环纹变疏'],
            ['<strong>改变显微镜放大倍数</strong>', '<strong>不影响</strong>测得直径（位移由丝杆读出）', '误以为测得的是放大像直径'],
            ['<strong>环级选取</strong>', '选中间级次（如 n > 10, m−n > 10）+ 逐差法', '低级太粗变形、高级太密难分'],
            ['<strong>常用单色光波长</strong>', '钠黄光 <code>589.3 nm</code>；He-Ne <code>632.8 nm</code>；汞绿 <code>546.1 nm</code>', '牢记钠黄光 589.3 nm！']
          ]
        },
        formulaTitle: '实验十一 牛顿环等厚干涉核心公式组',
        formulaCard: `【空气膜厚度】 e ≈ r² / (2R)   |   光程差 δ = 2ne + λ/2 （反射半波损失）
【暗环条件】   rk² = k·R·λ / n （空气中 n=1 ⇒ rk² = kRλ）
【曲率半径 R】 R = (Dm² − Dn²) / [4(m − n)λ]   // 消去中心暗斑与绝对级次误差！
【测单色波长】 λ = (Dm² − Dn²) / [4(m − n)R]   // 钠黄光 λ = 589.3 nm
【测液体折射率】 n = (D空)² / (D液)²   |   【劈尖条纹间距】 Δl = λ / (2θ)`,
        callout: {
          type: 'teal',
          title: '读数显微镜“实际直径”原理解析',
          text: '显微镜的光学放大仅把环纹放大便于叉丝精确对准，真正的长度读数来自<strong>载物台/镜筒随测微丝杆实际移动的距离</strong>（鼓轮刻度直接读出），因此改变物镜放大倍数只影响对准方便程度，<strong>完全不影响测量结果</strong>！'
        },
        practice: {
          q: '【单选】若在牛顿环装置的平凸透镜与平板玻璃之间充满折射率为 n 的透明液体，干涉环纹将（ ）。',
          options: ['A. 向外扩张变疏', 'B. 向中心收缩变密', 'C. 位置和疏密不变', 'D. 条纹完全消失'],
          answer: 1,
          explain: '充液后光程差中空气波长等效变为 λ/n，暗环半径满足 rk² = kRλ/n，同级环半径缩小为原来的 1/√n，环纹向中心收缩变密。'
        }
      },
      {
        id: 'exp-12',
        numStr: '12',
        expNo: '实验十二',
        shortLabel: '单缝夫琅禾费衍射',
        bookRef: '实验 1-30 · 课本 P166—169',
        title: '单缝衍射',
        goal: '掌握夫琅禾费衍射远场条件、暗纹公式与中央明纹 2 倍宽、缝宽/媒质/白光/斜入射对图样的影响',
        points: [
          { tags: ['必考', '公式'], html: '<strong>夫琅禾费衍射条件与暗纹公式</strong>：入射光与衍射光均为平行光的<strong>远场衍射</strong>（本实验不用透镜，故单缝离光源 1.5~2 m 近似平行光）。暗纹条件：<strong><code>a·sinφ = kλ（k = ±1, ±2, …）</code></strong>；小角近似得缝宽 <strong><code>a = kλL / xk</code></strong>。' },
          { tags: ['必考', '公式'], html: '<strong>中央明纹 2 倍宽 & 光强分布</strong>：中央明纹介于 ±1 级暗纹之间，全角宽 <strong><code>2λ/a</code></strong>，线宽 <strong><code>Δx₀ = 2λf/a</code></strong>，是其他各级明纹宽度（<code>λf/a</code>）的 <strong>2 倍</strong>！中央明纹集中绝大部分能量（一级明纹仅约中央的 4.7%，绝非光强相等！）。' },
          { tags: ['必考'], html: '<strong>缝宽 a 的影响与选取矛盾</strong>：缝越窄，条纹越<strong>宽</strong>越疏、衍射越明显，但光强越<strong>弱</strong>且暗纹边界模糊难对准；缝越宽，条纹越密越亮直至 <code>a ≫ λ</code> 衍射消失（直线传播）。故应选疏密适中（中央明纹毫米级）且亮度足够的缝宽。' },
          { tags: ['必考'], html: '<strong>白光 & 透明媒质影响</strong>：白光入射时，中央零级重合呈<strong>白色明纹</strong>，两侧对称分布<strong>内紫外红</strong>的彩色条纹（紫光 λ 小在内、红光 λ 大在外），高级次互相重叠。若单缝至屏间充满折射率 n 媒质，波长变为 <code>λ/n</code>，图样整体<strong>向中心收缩变窄</strong>为 1/n。' },
          { tags: ['必考', '操作'], html: '<strong>平移单缝 vs 斜入射（高频考题！）</strong>：① 将单缝在自身平面内垂直于缝长平移，夫琅禾费衍射图样位置<strong>不变</strong>（仅取决于平行光/透镜方向）；② 光源<strong>斜入射</strong>时图样整体平移不再关于原中心对称，暗纹条件变为 <code>a(sinφ − sin i) = kλ</code>，须测两侧对称级次之差消误差！' }
        ],
        tableTitle: '单缝衍射各条件变化对图样的影响速查',
        table: {
          headers: ['条件变化', '图样变化结果', '核心依据'],
          rows: [
            ['<strong>单缝调窄（a 减小）</strong>', '条纹变宽变疏，中央明纹变宽，光强变弱', '<code>Δx₀ = 2λL/a</code>，通光量减小'],
            ['<strong>缝宽远大于波长（a ≫ λ）</strong>', '条纹极密直至衍射消失，光沿直线传播', '<code>2λL/a → 0</code>'],
            ['<strong>换用白光（复合光）</strong>', '中央白色明纹 + 两侧<strong>内紫外红</strong>彩带', '同级衍射角 <code>φ ∝ λ</code>（紫小红外）'],
            ['<strong>充满折射率 n 媒质</strong>', '条纹整体向中心<strong>收缩变窄</strong>为 1/n', '媒质中 <code>λ′ = λ / n</code>'],
            ['<strong>自身平面平移单缝</strong>', '衍射图样位置<strong>不变</strong>', '远场衍射位置仅由光束方向决定'],
            ['<strong>激光斜入射（入射角 i）</strong>', '图样整体平移，左右不对称', '<code>a(sinφ − sin i) = kλ</code>，用两侧差消除']
          ]
        },
        formulaTitle: '实验十二 单缝夫琅禾费衍射核心公式',
        formulaCard: `【暗纹条件】     a·sinφ = k·λ   （k = ±1, ±2, …）
【中央明纹】     全角宽 = 2λ/a  |  线宽 Δx0 = 2λL/a （其他明纹 Δx = λL/a）
【测缝宽/波长】  a = kλL / xk = 2λL / Δx0   ⇔   λ = a·Δx0 / (2L)
【充折射率 n】   λ′ = λ / n   ⇒  所有条纹宽度缩小为原来的 1/n
【斜入射修正】   a(sinφ − sin i) = kλ   // 测对称级次间距 Δx = x(+k) − x(−k) 消系统误差`,
        callout: {
          type: 'indigo',
          title: '激光作单缝衍射光源的三大优点',
          text: '激光具有<strong>单色性好、方向性（准直性）好、亮度高</strong>三大特点，无需复杂准直即可直接观察清晰的夫琅禾费衍射图样！'
        },
        practice: {
          q: '【单选】用白光作光源观察单缝夫琅禾费衍射，屏幕上看到的图样是（ ）。',
          options: ['A. 黑白相间的等宽直条纹', 'B. 中央白色明纹，两侧对称分布内紫外红的彩色条纹', 'C. 中央彩色条纹，两侧黑白条纹', 'D. 中央白色明纹，两侧内红外紫的彩色条纹'],
          answer: 1,
          explain: '中央零级各色光都加强呈白色；两侧同级次中紫光波长短衍射角小在内侧，红光波长长衍射角大在外侧，即“内紫外红”。'
        }
      }
    ]
  }
];
