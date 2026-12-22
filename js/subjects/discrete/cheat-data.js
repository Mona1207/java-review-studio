// ============================================================================
// subjects/discrete/cheat-data.js — 离散数学（屈婉玲第2版）考前 10 分钟急救卡
// ============================================================================
export const CHEAT_META = {
  kicker: 'LAST 10 MINUTES · DISCRETE MATH (2ND ED)',
  title: '离散数学 · 考前 10 分钟急救卡',
  desc: '浓缩屈婉玲《离散数学（第2版）》全 6 篇 19 章最高频定理、计算口诀与防坑红线，支持打印另存 PDF。'
};

export const CHEAT_CARDS = [
  ['1. 数理逻辑红线（第 1 ~ 5 章）', 'tag-red', '必考计算', [
    '<strong>蕴含铁律</strong>：<code>p → q</code> 唯独 <code>1 → 0</code> 为假；“只有 p 才 q”写 <strong><code>q → p</code></strong>；<code>p → q ⇔ ¬p ∨ q</code>。',
    '<strong>主范式秒算</strong>：极小项 <code>mᵢ</code>（合取，1取原）、极大项 <code>Mᵢ</code>（析取，1取反）；<code>∑</code> 与 <code>∏</code> 下标在 <code>0..2ⁿ−1</code> <strong>互补</strong>！',
    '<strong>完备集</strong>：<code>{¬,∧}</code>、<code>{¬,∨}</code>、<code>{¬,→}</code>、<code>{↑}</code>、<code>{↓}</code>；<code>{∧,∨}</code> 与 <code>{→,↔}</code> <strong>不是</strong>完备集。',
    '<strong>一阶逻辑</strong>：<strong>∀ 配 →、∃ 配 ∧</strong>；<strong>∀ 只分 ∧、∃ 只分 ∨</strong>；量词在 <code>→</code> <strong>前件</strong>提出必翻转；推理永远<strong>先 EI 后 UI</strong>！'
  ]],
  ['2. 集合论与二元关系（第 6 ~ 8 章）', 'tag-indigo', '大题核心', [
    '<strong>集合与容斥</strong>：<code>|P(A)| = 2ⁿ</code>，<code>P(∅) = {∅}</code>；<code>A⊕A = ∅</code>；容斥奇加偶减，同时整除务必用 <strong><code>lcm</code></strong>！',
    '<strong>关系 5 性质</strong>：自反=对角线全 1；反自反=全 0；对称=矩阵对称；反对称=非对角线不互 1（对角线随意！）；传递=<code>M² ≤ M</code>。',
    '<strong>闭包与等价</strong>：最小等价关系 = <strong><code>tsr(R)</code></strong>（绝不能用 st！）；<code>I_A</code> 与 <code>∅</code> 同具对称和反对称；等价类对应集合划分。',
    '<strong>哈斯图 & 函数</strong>：四元在 B 内，四界在全集 A；函数数 <code>nᵐ</code>；复合反推<strong>“单看内、满看外”</strong>；<code>N,Z,Q</code> 可数，<code>R</code> 不可数。'
  ]],
  ['3. 代数系统、群、格与布尔代数（第 9 ~ 11 章）', 'tag-amber', '高频选择', [
    '<strong>代数楼梯</strong>：闭 → +结(半群) → +幺(独异点) → +逆(群) → +换(阿贝尔群)；结合保逆元唯一；<code>|S|≥2 ⇒ e ≠ θ</code>。',
    '<strong>拉格朗日定理</strong>：有限群 <code>|H|</code> 必整除 <code>|G|</code>；素数阶群必为循环群；循环群 <code>Zₙ</code> 有 <strong><code>φ(n)</code></strong> 个生成元，元素阶 <code>|k| = n/gcd(n,k)</code>。',
    '<strong>分配格判定</strong>：不含与<strong>钻石格 M₅</strong> 或<strong>五角格 N₅</strong> 同构的子格；分配格补元至多 1 个。',
    '<strong>布尔代数</strong>：有补分配格；有限布尔代数元素数必为 <strong><code>2ⁿ</code></strong>；整除格 <code>Dₙ</code> 是布尔代数 ⇔ <strong>n 无平方素因子</strong>！'
  ]],
  ['4. 组合计数与递推方程（第 12 ~ 13 章）', 'tag-teal', '计算必背', [
    '<strong>经典计数</strong>：圆排列 <code>(n−1)!</code>；多重集排列 <code>n!/(n₁!…nₖ!)</code>；不定方程非负解 <strong><code>C(n+r−1, r)</code></strong>，正整数解 <code>C(r−1, n−1)</code>。',
    '<strong>常系数线性递推</strong>：两异根 <code>Aq₁ⁿ + Bq₂ⁿ</code>；<strong>二重根</strong> <code>(A + Bn)qⁿ</code>；非齐次撞 k 重根特解乘 <code>nᵏ</code>！',
    '<strong>高频数列</strong>：卡特兰数 <strong><code>Cₙ = C(2n,n)/(n+1)</code></strong>（<code>1,1,2,5,14,42</code>）；错排 <code>D₁=0, D₂=1, D₃=2, D₄=9, D₅=44</code>。'
  ]],
  ['5. 图论、欧拉/哈密顿与树（第 14 ~ 16 章）', 'tag-red', '压轴必考', [
    '<strong>握手定理</strong>：无向 <code>∑d(v) = 2m</code>（奇度点必偶数个）；有向 <code>∑d⁺ = ∑d⁻ = m</code>；<code>Aˡ</code> 算长度为 l 的通路数。',
    '<strong>欧拉 vs 哈密顿</strong>：无向欧拉=连通且 0 奇度点（半欧 2 奇）；有向欧拉=<code>d⁺=d⁻</code>；证非 H 图用 <strong><code>p(G−V₁) > |V₁|</code></strong>！',
    '<strong>树与森林</strong>：无向树 <code>m = n − 1</code>（森林 <code>m = n − k</code>）；<code>n ≥ 2</code> 至少 2 叶；正则 r 叉树 <code>t = (r−1)i + 1</code>。',
    '<strong>最小生成树 & 哈夫曼</strong>：Kruskal 从小到大避圈选 <code>n−1</code> 边；哈夫曼每次合最小两权，<code>WPL = ∑wᵢlᵢ = 非叶节点权和</code>！'
  ]],
  ['6. 平面图、匹配着色与初等数论（第 17 ~ 19 章）', 'tag-indigo', '稳拿满分', [
    '<strong>平面图欧拉公式</strong>：连通 <strong><code>n − m + r = 2</code></strong>（k 分支 <code>= k + 1</code>）；简单平面图 <code>m ≤ 3n − 6</code>（无三角形 <code>m ≤ 2n − 4</code>），必有 <code>δ ≤ 5</code>；禁图 <strong><code>K₅, K₃,₃</code></strong>！',
    '<strong>匹配与着色</strong>：无孤立点 <code>α₀+β₀ = n</code>、<code>α₁+β₁ = n</code>；二部图 ⇔ 无奇圈 ⇔ <code>χ = 2</code>；平面图 <code>χ ≤ 4</code>；Hall 条件 <code>|N(S)| ≥ |S|</code>。',
    '<strong>同余与 RSA</strong>：<code>ax≡b(mod m)</code> 有解 ⇔ <code>gcd(a,m) | b</code>；<code>φ(n) = n∏(1−1/pᵢ)</code>；费马 <code>a^(p−1) ≡ 1 (mod p)</code>；RSA <code>e·d ≡ 1 (mod φ(n))</code>。'
  ]]
];
