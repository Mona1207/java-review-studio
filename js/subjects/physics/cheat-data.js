// ============================================================================
// subjects/physics/cheat-data.js — 大学物理实验考前 10 分钟急救卡数据
// ============================================================================
export const CHEAT_META = {
  kicker: 'LAST 10 MINUTES · 12 EXPERIMENTS',
  title: '大学物理实验 · 考前 10 分钟急救卡',
  desc: '把 12 个必考实验失分率最高的公式、仪器精度、操作红线与误差分析浓缩成 6 张卡，支持直接打印或另存 PDF。'
};

export const CHEAT_CARDS = [
  ['1. 力学与热学四大核心公式（实验一~四）', 'tag-red', '必考公式', [
    '<strong>落球法测黏滞系数</strong>：斯托克斯阻力 <code>f = 6πηrv</code>；理想 <code>η = d²(ρ−ρ₀)g/(18v)</code>；有限容器修正 <code>(1+2.4d/D)(1+3.3d/2h)</code>；适用条件：<strong>Re ≪ 1（层流）</strong>、宽广透明液体。',
    '<strong>气体比热容比</strong>：<code>γ = Cp/Cv = (f+2)/f &gt; 1</code>；单原子 <code>1.67</code>、双原子空气 <strong><code>1.40</code></strong>、多原子水蒸气 <code>1.33</code>；振动法 <code>γ = 4π²mV/(pA²T²) = 4mV/(T²pr⁴) = 64mV/(T²pd⁴)</code>，必须<strong>振动快（绝热）</strong>，慢了趋近等温偏小！',
    '<strong>重力加速度</strong>：单摆 <code>g = 4π²l/T²</code>（摆角 &lt; 5°，<code>l = 线长+球半径</code>，测 50 周期）；等分配 <code>u(g)/g &lt; 0.5%</code> ⇒ <code>u(l)/l = 2u(T)/T ≈ 0.35%</code>。倾斜气轨 <code>a上 = gh/L+f/m &gt; a下 = gh/L−f/m</code>，取平均消阻力。',
    '<strong>杨氏模量</strong>：光杠杆放大倍数 <strong><code>K = 2D/b</code></strong>（别漏 2！）；<code>E = 8FLD/(πd²b·δn)</code>；预加 1~2 kg 砝码拉直钢丝；增减重平均消<strong>弹性滞后</strong>；隔半逐差防中间项抵消。'
  ]],
  ['2. 仪器配套、放大法与误差红线', 'tag-indigo', '填空高频', [
    '<strong>杨氏模量四把尺</strong>：<code>D(~1.5m)</code> 钢卷尺/米尺；<code>L(~0.9m)</code> 米尺；<code>b(~7cm)</code> <strong>游标卡尺</strong>；<code>d(~0.5mm)</code> <strong>螺旋测微器</strong>（多处测，<code>d²</code> 是最大误差源！）。',
    '<strong>三大放大法</strong>：测 n 周期 = <strong>时间(累积)放大</strong>；千分尺 = <strong>机械(螺旋)放大</strong>；光杠杆 = <strong>光学放大</strong>。共同目的：<strong>减小测量的相对误差</strong>。',
    '<strong>系统误差 vs 随机误差</strong>：多次结果接近但固定偏离公认值 = <strong>系统误差</strong>；多球同称、测 50 周期、隔半逐差 = 减小<strong>随机误差</strong>；上下滑平均、增减重平均、交换桥臂、双游标、共轭法、牛顿环平方差 = 消除<strong>系统误差</strong>。',
    '<strong>自由落体两法</strong>：全程法受起点判定与电磁铁剩磁延迟影响大；<strong>双光电门差值法（式 1-7-6）</strong>直接消除起点与剩磁系统误差。'
  ]],
  ['3. 电学误差限、万用表与伏安法（实验五）', 'tag-red', '计算必背', [
    '<strong>误差限 Δins 三公式</strong>：指针电表 <strong><code>a% × 量程</code></strong>（不是读数！）；电阻箱/电桥/电势差计 <strong><code>a% × 读数</code></strong>；米尺/千分尺 <code>最小分度值 a</code>。',
    '<strong>选挡 &amp; 内阻</strong>：读数尽量接近满量程（<strong>2/3 以上</strong>）。500 型万用表（0.5 级，20 kΩ/V）：测 2V 选 2.5V(0.63%)、测 30V 选 50V(内阻 1 MΩ)、测 150V 选 250V(内阻 5 MΩ)。',
    '<strong>欧姆挡铁律</strong>：<strong>黑表笔接表内电池正极</strong>（测二极管阻小时黑表笔=正极）；换挡必重调零；断电悬空测；<strong>严禁测表头内阻</strong>（烧表头）与<strong>带电电源内阻</strong>（损表）。',
    '<strong>滑线变阻器 &amp; 伏安法</strong>：限流起始置最大、分压起始置零；<code>Rx ≫ RA</code>（电流表变明显）用<strong>内接</strong>（偏大 <code>Rx+RA</code>）；<code>Rx ≪ RV</code>（电压表变明显）用<strong>外接</strong>（偏小）。'
  ]],
  ['4. 示波器、电桥与电表改装（实验六~八）', 'tag-amber', '大题核心', [
    '<strong>示波器</strong>：电子枪+偏转系统+荧光屏；X 加锯齿波，稳定 <strong><code>Tx = n·Ty</code></strong>（<code>f扫=fy/n</code>）；正弦有效值 <strong><code>U = Upp/(2√2)</code></strong>；竖直亮线=X未扫描；幅度超屏调 Y 衰减；波形移调触发电平；李萨如图必关扫描（X-Y 输两正弦），<strong><code>fy/fx = Nx/Ny</code></strong>（调触发无效！）。',
    '<strong>惠斯通电桥</strong>：<code>Rx = (R1/R2)R0 = K·R0</code>；选比率 K 使 R₀ <strong>用满四位盘</strong>（500 Ω 选 0.1）；<strong>接通先 B 后 G，断开先 G 后 B</strong>；等臂灵敏度最高；交换桥臂 <code>Rx=√(R0·R0′)</code>；测低阻（&lt;1 Ω）改用<strong>双臂（开尔文）四端法</strong>消导线接触电阻。',
    '<strong>电表改装</strong>：半偏法测内阻（变阻器<strong>限流</strong>）；校准时变阻器<strong>分压</strong>；电流表并联 <strong><code>Rs = Ig·Rg/(I−Ig)</code></strong>；电压表串联 <strong><code>Rv = U/Ig − Rg</code></strong>。',
    '<strong>校准铁律</strong>：标准表高 ≥ 2 级，以<strong>改装表整刻度</strong>为确定值，上升/下降各测消变差；改装不提级、校准不消零；标准满偏改装未满 ⇒ <strong>电流表 Rs 偏小（调大），电压表 Rp 偏大（调小）</strong>！'
  ]],
  ['5. 几何光学：薄透镜与分光计（实验九~十）', 'tag-teal', '操作必背', [
    '<strong>薄透镜焦距</strong>：物像距法 <code>f = uv/(u+v)</code>（<code>∂f/∂u = v²/(u+v)²</code>）；自准法成等大倒立实像（<strong>平面镜微倾不改 f</strong>）；共轭法 <strong><code>D 略大于 4f</code></strong>，<strong><code>f = (D²−d²)/(4D)</code></strong>，<strong>消除光心误差</strong>。',
    '<strong>光具座细节</strong>：共轴细调用<strong>“大像追小像”</strong>；加毛玻璃均匀照明；调焦只改像距不改焦距；不触摸判别：远物凸倒实/凹正虚，移透镜凸反向/凹同向。',
    '<strong>分光计调节</strong>：顺序<strong>先调望远镜，再调平行光管</strong>；视差法晃眼看十字像与叉丝无相对移动；<strong>各半调节法</strong>（载物台调一半、望远镜调一半，转 180° 两面反复）。',
    '<strong>分光计读数与测角</strong>：相差 180° <strong>双游标消除偏心差</strong>（绝不是视差！）；<strong>自准法 <code>A = 180° − φ</code></strong>；<strong>反射法 <code>A = φ/2</code></strong>；最小偏向角 <code>n = sin[(A+δmin)/2]/sin(A/2)</code>（谱线折回点）。'
  ]],
  ['6. 波动光学：牛顿环、单缝与交卷检查（实验十一~十二）', 'tag-indigo', '稳拿满分', [
    '<strong>牛顿环（等厚干涉）</strong>：内疏外密同心圆，<strong>中心级次低、边缘高</strong>（与迈克尔逊相反！）；<code>R = (Dm²−Dn²)/[4(m−n)λ]</code> 消中心形变与级次误差；钠黄光 <strong><code>589.3 nm</code></strong>；鼓轮<strong>单向转防回程差</strong>；换放大倍数<strong>不影响直径</strong>；充液 <code>rk²=kRλ/n</code> 环纹<strong>收缩变密</strong>，<code>n=D空²/D液²</code>。',
    '<strong>单缝夫琅禾费衍射</strong>：暗纹 <strong><code>a·sinφ = kλ</code></strong>（非半波！）；中央明纹最亮最宽 <strong><code>Δx₀ = 2λf/a</code></strong>（其他 2 倍，一级光强仅 4.7%）；缝窄纹宽光弱；<code>a ≫ λ</code> 直线传播；白光中央白、两侧<strong>内紫外红</strong>；充媒质收缩为 1/n；单缝平移图样<strong>不动</strong>；斜入射 <code>a(sinφ−sin i)=kλ</code> 整体平移。',
    '<strong>交卷 30 秒必查</strong>：① 单位统一（μA→10⁻⁶A、mA→10⁻³A、mm→10⁻³m）？② 结果写了 <code>(均值 ± 不确定度) 单位</code> 且末位对齐？③ 区分了偏心差/视差、自准法/反射法、按量程/按读数？'
  ]]
];
