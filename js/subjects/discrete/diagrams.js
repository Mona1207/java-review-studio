// ============================================================================
// subjects/discrete/diagrams.js — 离散数学核心图形可视化 SVG 图库
// 供 10 个核心章节精讲 + 28+ 道真题/随堂题「图解解析」共用
// ============================================================================

const wrap = (svg) => `<div class="dm-svg-card">${svg}</div>`;

// 1. 集合对称差 A⊕B 与二圆容斥文氏图
export const SVG_VENN_OPS = wrap(`
<svg viewBox="0 0 360 175" role="img" aria-label="集合对称差与文氏图">
  <rect width="360" height="175" rx="14" fill="#18252E"/>
  <!-- Left: A ⊕ B -->
  <text x="92" y="22" text-anchor="middle" fill="#FFD84D" font-size="11.5" font-weight="800">对称差 A ⊕ B（只属其一）</text>
  <circle cx="70" cy="86" r="42" fill="#1CB0F6" fill-opacity="0.38" stroke="#5CCBFF" stroke-width="2.2"/>
  <circle cx="114" cy="86" r="42" fill="#58CC02" fill-opacity="0.38" stroke="#8BE9B5" stroke-width="2.2"/>
  <!-- Darken center lens to visually show A∩B excluded -->
  <path d="M92,50 A42,42 0 0,1 92,122 A42,42 0 0,1 92,50 Z" fill="#18252E" stroke="#FFC800" stroke-width="1.6" stroke-dasharray="4 3"/>
  <text x="53" y="90" text-anchor="middle" fill="#FFF" font-size="12" font-weight="900">A−B</text>
  <text x="92" y="90" text-anchor="middle" fill="#FFD84D" font-size="10" font-weight="800">抠掉</text>
  <text x="131" y="90" text-anchor="middle" fill="#FFF" font-size="12" font-weight="900">B−A</text>
  <text x="92" y="152" text-anchor="middle" fill="#C9DAE4" font-size="10">A⊕B = (A∪B) − (A∩B)，支持消去律！</text>
  <!-- Divider -->
  <line x1="184" y1="22" x2="184" y2="156" stroke="#2C3F4A" stroke-dasharray="4 4"/>
  <!-- Right: 2-Set Inclusion-Exclusion (1..100 div by 2 or 3) -->
  <text x="272" y="22" text-anchor="middle" fill="#8BE9B5" font-size="11.5" font-weight="800">容斥图解：1..100 被2或3整除</text>
  <circle cx="248" cy="86" r="40" fill="#1CB0F6" fill-opacity="0.25" stroke="#5CCBFF" stroke-width="2.2"/>
  <circle cx="294" cy="86" r="40" fill="#FFC800" fill-opacity="0.22" stroke="#FFD84D" stroke-width="2.2"/>
  <text x="231" y="82" text-anchor="middle" fill="#FFF" font-size="12" font-weight="900">34</text>
  <text x="231" y="97" text-anchor="middle" fill="#9FDDFC" font-size="9.5">仅2倍</text>
  <text x="271" y="82" text-anchor="middle" fill="#FFD84D" font-size="12" font-weight="900">16</text>
  <text x="271" y="97" text-anchor="middle" fill="#FFD84D" font-size="9.5">6倍数</text>
  <text x="311" y="82" text-anchor="middle" fill="#FFF" font-size="12" font-weight="900">17</text>
  <text x="311" y="97" text-anchor="middle" fill="#FFE88A" font-size="9.5">仅3倍</text>
  <text x="272" y="152" text-anchor="middle" fill="#C9DAE4" font-size="10">50 + 33 − 16 = 67（16 被重算减1次）</text>
</svg>`);

// 2. 三圆容斥原理精确分块图（1..300 不能被 2, 3, 5 整除）
export const SVG_VENN_300 = wrap(`
<svg viewBox="0 0 360 198" role="img" aria-label="三圆容斥原理图解 1到300">
  <rect width="360" height="198" rx="14" fill="#18252E"/>
  <rect x="14" y="14" width="332" height="170" rx="12" fill="#121D24" stroke="#3C5361" stroke-width="1.6"/>
  <text x="26" y="34" fill="#FFD84D" font-size="11" font-weight="800">全集 U = {1..300}（共 300 个）</text>
  <!-- 3 Circles -->
  <circle cx="148" cy="84" r="46" fill="#1CB0F6" fill-opacity="0.24" stroke="#5CCBFF" stroke-width="2"/>
  <circle cx="206" cy="84" r="46" fill="#58CC02" fill-opacity="0.24" stroke="#8BE9B5" stroke-width="2"/>
  <circle cx="177" cy="128" r="46" fill="#FFC800" fill-opacity="0.20" stroke="#FFD84D" stroke-width="2"/>
  <!-- Circle titles -->
  <text x="84" y="62" fill="#5CCBFF" font-size="10.5" font-weight="800">A: 2的倍数</text>
  <text x="84" y="76" fill="#9BB4C4" font-size="9.5">|A|=150</text>
  <text x="258" y="62" fill="#8BE9B5" font-size="10.5" font-weight="800">B: 3的倍数</text>
  <text x="258" y="76" fill="#9BB4C4" font-size="9.5">|B|=100</text>
  <text x="236" y="160" fill="#FFD84D" font-size="10.5" font-weight="800">C: 5的倍数 (|C|=60)</text>
  <!-- Exact Region Numbers -->
  <text x="130" y="76" text-anchor="middle" fill="#FFF" font-size="12" font-weight="900">80</text>
  <text x="224" y="76" text-anchor="middle" fill="#FFF" font-size="12" font-weight="900">40</text>
  <text x="177" y="156" text-anchor="middle" fill="#FFF" font-size="12" font-weight="900">20</text>
  <text x="177" y="72" text-anchor="middle" fill="#C2F88E" font-size="11.5" font-weight="800">40</text>
  <text x="150" y="116" text-anchor="middle" fill="#FFE88A" font-size="11.5" font-weight="800">20</text>
  <text x="204" y="116" text-anchor="middle" fill="#FFE88A" font-size="11.5" font-weight="800">10</text>
  <circle cx="177" cy="99" r="13" fill="#FF4B4B"/>
  <text x="177" y="103" text-anchor="middle" fill="#FFF" font-size="11" font-weight="900">10</text>
  <!-- Outside Answer Badge -->
  <rect x="24" y="138" width="102" height="36" rx="9" fill="#58CC02" fill-opacity="0.22" stroke="#58CC02" stroke-width="1.6"/>
  <text x="75" y="154" text-anchor="middle" fill="#8BE9B5" font-size="10" font-weight="800">三圆之外（所求）</text>
  <text x="75" y="168" text-anchor="middle" fill="#FFF" font-size="11.5" font-weight="900">300 − 220 = 80</text>
</svg>`);

// 2b. 三圆容斥原理精确分块图（1..1000 不能被 5, 6, 8 整除，直击 lcm(6,8)=24）
export const SVG_VENN_1000 = wrap(`
<svg viewBox="0 0 360 198" role="img" aria-label="三圆容斥原理图解 1到1000 不能被5 6 8整除">
  <rect width="360" height="198" rx="14" fill="#18252E"/>
  <rect x="14" y="14" width="332" height="170" rx="12" fill="#121D24" stroke="#3C5361" stroke-width="1.6"/>
  <text x="26" y="34" fill="#FFD84D" font-size="11" font-weight="800">全集 U = {1..1000} · 易错点 lcm(6,8) = 24</text>
  <circle cx="148" cy="84" r="46" fill="#1CB0F6" fill-opacity="0.24" stroke="#5CCBFF" stroke-width="2"/>
  <circle cx="206" cy="84" r="46" fill="#58CC02" fill-opacity="0.24" stroke="#8BE9B5" stroke-width="2"/>
  <circle cx="177" cy="128" r="46" fill="#FFC800" fill-opacity="0.20" stroke="#FFD84D" stroke-width="2"/>
  <text x="80" y="62" fill="#5CCBFF" font-size="10.5" font-weight="800">A: 5的倍数</text>
  <text x="80" y="76" fill="#9BB4C4" font-size="9.5">|A|=200</text>
  <text x="256" y="62" fill="#8BE9B5" font-size="10.5" font-weight="800">B: 6的倍数</text>
  <text x="256" y="76" fill="#9BB4C4" font-size="9.5">|B|=166</text>
  <text x="234" y="160" fill="#FFD84D" font-size="10.5" font-weight="800">C: 8的倍数 (|C|=125)</text>
  <text x="128" y="76" text-anchor="middle" fill="#FFF" font-size="11.5" font-weight="900">150</text>
  <text x="225" y="76" text-anchor="middle" fill="#FFF" font-size="11.5" font-weight="900">100</text>
  <text x="177" y="156" text-anchor="middle" fill="#FFF" font-size="11.5" font-weight="900">67</text>
  <text x="177" y="72" text-anchor="middle" fill="#C2F88E" font-size="11" font-weight="800">25</text>
  <text x="150" y="116" text-anchor="middle" fill="#FFE88A" font-size="11" font-weight="800">17</text>
  <text x="204" y="116" text-anchor="middle" fill="#FFE88A" font-size="11" font-weight="800">33</text>
  <circle cx="177" cy="99" r="13" fill="#FF4B4B"/>
  <text x="177" y="103" text-anchor="middle" fill="#FFF" font-size="11" font-weight="900">8</text>
  <rect x="24" y="138" width="106" height="36" rx="9" fill="#58CC02" fill-opacity="0.22" stroke="#58CC02" stroke-width="1.6"/>
  <text x="77" y="154" text-anchor="middle" fill="#8BE9B5" font-size="10" font-weight="800">三圆之外（所求）</text>
  <text x="77" y="168" text-anchor="middle" fill="#FFF" font-size="11" font-weight="900">1000 − 400 = 600</text>
</svg>`);

// 3. 单射 / 满射 / 双射 箭头映射三图对比
export const SVG_FUNC_MAPS = wrap(`
<svg viewBox="0 0 360 172" role="img" aria-label="单射满射双射箭头对比图">
  <rect width="360" height="172" rx="14" fill="#18252E"/>
  <defs>
    <marker id="fn-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 1L10 5L0 9z" fill="#5CCBFF"/></marker>
    <marker id="fn-ok" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 1L10 5L0 9z" fill="#8BE9B5"/></marker>
    <marker id="fn-gold" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 1L10 5L0 9z" fill="#FFD84D"/></marker>
  </defs>
  <!-- Panel 1: Injection -->
  <text x="60" y="21" text-anchor="middle" fill="#5CCBFF" font-size="11" font-weight="800">单射 (一对一)</text>
  <ellipse cx="32" cy="88" rx="17" ry="44" fill="#1E313E" stroke="#5CCBFF" stroke-width="1.6"/>
  <ellipse cx="88" cy="88" rx="17" ry="48" fill="#1E313E" stroke="#5CCBFF" stroke-width="1.6"/>
  <circle cx="32" cy="70" r="4" fill="#FFF"/><circle cx="32" cy="106" r="4" fill="#FFF"/>
  <circle cx="88" cy="60" r="4" fill="#8BE9B5"/><circle cx="88" cy="88" r="4" fill="#8BE9B5"/><circle cx="88" cy="116" r="4" fill="#6B8496"/>
  <line x1="37" y1="70" x2="81" y2="61" stroke="#5CCBFF" stroke-width="2" marker-end="url(#fn-arr)"/>
  <line x1="37" y1="106" x2="81" y2="90" stroke="#5CCBFF" stroke-width="2" marker-end="url(#fn-arr)"/>
  <text x="60" y="154" text-anchor="middle" fill="#C9DAE4" font-size="9.5">右可空 · 不撞车</text>
  <line x1="120" y1="22" x2="120" y2="156" stroke="#2C3F4A" stroke-dasharray="3 3"/>
  <!-- Panel 2: Surjection -->
  <text x="180" y="21" text-anchor="middle" fill="#8BE9B5" font-size="11" font-weight="800">满射 (右全覆盖)</text>
  <ellipse cx="152" cy="88" rx="17" ry="48" fill="#1E313E" stroke="#58CC02" stroke-width="1.6"/>
  <ellipse cx="208" cy="88" rx="17" ry="42" fill="#1E313E" stroke="#58CC02" stroke-width="1.6"/>
  <circle cx="152" cy="60" r="4" fill="#FFF"/><circle cx="152" cy="88" r="4" fill="#FFF"/><circle cx="152" cy="116" r="4" fill="#FFF"/>
  <circle cx="208" cy="72" r="4" fill="#8BE9B5"/><circle cx="208" cy="106" r="4" fill="#8BE9B5"/>
  <line x1="157" y1="60" x2="201" y2="71" stroke="#8BE9B5" stroke-width="2" marker-end="url(#fn-ok)"/>
  <line x1="157" y1="88" x2="201" y2="74" stroke="#8BE9B5" stroke-width="2" marker-end="url(#fn-ok)"/>
  <line x1="157" y1="116" x2="201" y2="107" stroke="#8BE9B5" stroke-width="2" marker-end="url(#fn-ok)"/>
  <text x="180" y="154" text-anchor="middle" fill="#C9DAE4" font-size="9.5">右无空 · 可撞车</text>
  <line x1="240" y1="22" x2="240" y2="156" stroke="#2C3F4A" stroke-dasharray="3 3"/>
  <!-- Panel 3: Bijection -->
  <text x="300" y="21" text-anchor="middle" fill="#FFD84D" font-size="11" font-weight="800">双射 (可逆配对)</text>
  <ellipse cx="272" cy="88" rx="17" ry="46" fill="#1E313E" stroke="#FFC800" stroke-width="1.6"/>
  <ellipse cx="328" cy="88" rx="17" ry="46" fill="#1E313E" stroke="#FFC800" stroke-width="1.6"/>
  <circle cx="272" cy="62" r="4" fill="#FFF"/><circle cx="272" cy="88" r="4" fill="#FFF"/><circle cx="272" cy="114" r="4" fill="#FFF"/>
  <circle cx="328" cy="62" r="4" fill="#FFD84D"/><circle cx="328" cy="88" r="4" fill="#FFD84D"/><circle cx="328" cy="114" r="4" fill="#FFD84D"/>
  <line x1="277" y1="62" x2="321" y2="86" stroke="#FFD84D" stroke-width="2" marker-end="url(#fn-gold)"/>
  <line x1="277" y1="88" x2="321" y2="64" stroke="#FFD84D" stroke-width="2" marker-end="url(#fn-gold)"/>
  <line x1="277" y1="114" x2="321" y2="114" stroke="#FFD84D" stroke-width="2" marker-end="url(#fn-gold)"/>
  <text x="300" y="154" text-anchor="middle" fill="#FFD84D" font-size="9.5">单+满 · 共 n! 个</text>
</svg>`);

// 4. 复合函数 g◦f 满射反例图解（g 必满射，f 未必满射）
export const SVG_FUNC_COMP = wrap(`
<svg viewBox="0 0 360 156" role="img" aria-label="复合函数 g复合f 满射反例图解">
  <rect width="360" height="156" rx="14" fill="#18252E"/>
  <defs><marker id="fc-a" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 1L10 5L0 9z" fill="#5CCBFF"/></marker></defs>
  <text x="180" y="20" text-anchor="middle" fill="#FFD84D" font-size="11.5" font-weight="800">复合链 A —f→ B —g→ C：外层 g 必满，内层 f 可不满！</text>
  <ellipse cx="64" cy="84" rx="26" ry="38" fill="#1E313E" stroke="#5CCBFF" stroke-width="2"/>
  <ellipse cx="180" cy="84" rx="28" ry="44" fill="#1E313E" stroke="#8BE9B5" stroke-width="2"/>
  <ellipse cx="296" cy="84" rx="26" ry="38" fill="#1E313E" stroke="#FFD84D" stroke-width="2"/>
  <text x="64" y="39" text-anchor="middle" fill="#5CCBFF" font-size="11" font-weight="800">A={1}</text>
  <text x="180" y="34" text-anchor="middle" fill="#8BE9B5" font-size="11" font-weight="800">B={a, b}</text>
  <text x="296" y="39" text-anchor="middle" fill="#FFD84D" font-size="11" font-weight="800">C={x}</text>
  <circle cx="64" cy="84" r="11" fill="#1CB0F6"/><text x="64" y="88" text-anchor="middle" fill="#FFF" font-size="11" font-weight="900">1</text>
  <circle cx="180" cy="66" r="11" fill="#58CC02"/><text x="180" y="70" text-anchor="middle" fill="#FFF" font-size="11" font-weight="900">a</text>
  <circle cx="180" cy="104" r="11" fill="#FF4B4B"/><text x="180" y="108" text-anchor="middle" fill="#FFF" font-size="11" font-weight="900">b</text>
  <circle cx="296" cy="84" r="11" fill="#FFC800"/><text x="296" y="88" text-anchor="middle" fill="#18252E" font-size="11" font-weight="900">x</text>
  <line x1="77" y1="81" x2="165" y2="68" stroke="#5CCBFF" stroke-width="2.4" marker-end="url(#fc-a)"/>
  <line x1="193" y1="68" x2="281" y2="81" stroke="#5CCBFF" stroke-width="2.4" marker-end="url(#fc-a)"/>
  <line x1="193" y1="102" x2="281" y2="87" stroke="#8BE9B5" stroke-width="2" stroke-dasharray="4 3" marker-end="url(#fc-a)"/>
  <text x="122" y="64" text-anchor="middle" fill="#5CCBFF" font-size="11" font-weight="800">f</text>
  <text x="238" y="64" text-anchor="middle" fill="#8BE9B5" font-size="11" font-weight="800">g</text>
  <text x="180" y="144" text-anchor="middle" fill="#C9DAE4" font-size="10">点 b 无原像 ⇒ f 不满射，但 (g◦f)(1)=x 仍是满射！</text>
</svg>`);

// 5. 关系有向图与 Warshall 传递闭包 t(R) 可达性可视化
export const SVG_REL_CLOSURE = wrap(`
<svg viewBox="0 0 360 176" role="img" aria-label="二元关系有向图与传递闭包可视化">
  <rect width="360" height="176" rx="14" fill="#18252E"/>
  <defs>
    <marker id="rc-b" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto"><path d="M0 1L10 5L0 9z" fill="#5CCBFF"/></marker>
    <marker id="rc-y" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto"><path d="M0 1L10 5L0 9z" fill="#FFD84D"/></marker>
  </defs>
  <text x="180" y="20" text-anchor="middle" fill="#FFD84D" font-size="11" font-weight="800">关系图可达性一眼算 t(R)：实线=原边，虚线=闭包新增可达边</text>
  <!-- Cycle {2,3,4} highlight halo -->
  <ellipse cx="236" cy="96" rx="84" ry="54" fill="#58CC02" fill-opacity="0.1" stroke="#58CC02" stroke-width="1.5" stroke-dasharray="5 4"/>
  <text x="236" y="144" text-anchor="middle" fill="#8BE9B5" font-size="9.5" font-weight="800">{2,3,4} 成环 → 彼此全互达 3×3=9 对</text>
  <!-- Original edges: 1->2, 2->3, 3->4, 4->2 -->
  <line x1="76" y1="92" x2="156" y2="92" stroke="#5CCBFF" stroke-width="2.6" marker-end="url(#rc-b)"/>
  <line x1="186" y1="83" x2="262" y2="59" stroke="#5CCBFF" stroke-width="2.6" marker-end="url(#rc-b)"/>
  <line x1="278" y1="71" x2="278" y2="108" stroke="#5CCBFF" stroke-width="2.6" marker-end="url(#rc-b)"/>
  <line x1="262" y1="120" x2="188" y2="100" stroke="#5CCBFF" stroke-width="2.6" marker-end="url(#rc-b)"/>
  <!-- Transitive closure shortcuts from 1 to 3,4 -->
  <path d="M68,78 Q160,26 263,49" fill="none" stroke="#FFD84D" stroke-width="1.8" stroke-dasharray="4 3" marker-end="url(#rc-y)"/>
  <path d="M68,106 Q160,152 263,129" fill="none" stroke="#FFD84D" stroke-width="1.8" stroke-dasharray="4 3" marker-end="url(#rc-y)"/>
  <!-- Self loops on 2,3,4 in t(R) -->
  <circle cx="172" cy="70" r="10" fill="none" stroke="#FFD84D" stroke-width="1.5" stroke-dasharray="3 2"/>
  <circle cx="295" cy="48" r="10" fill="none" stroke="#FFD84D" stroke-width="1.5" stroke-dasharray="3 2"/>
  <circle cx="295" cy="128" r="10" fill="none" stroke="#FFD84D" stroke-width="1.5" stroke-dasharray="3 2"/>
  <!-- Nodes -->
  <circle cx="60" cy="92" r="15" fill="#1CB0F6" stroke="#FFF" stroke-width="2"/><text x="60" y="97" text-anchor="middle" fill="#FFF" font-weight="900" font-size="13">1</text>
  <circle cx="172" cy="92" r="15" fill="#58CC02" stroke="#FFF" stroke-width="2"/><text x="172" y="97" text-anchor="middle" fill="#FFF" font-weight="900" font-size="13">2</text>
  <circle cx="278" cy="56" r="15" fill="#58CC02" stroke="#FFF" stroke-width="2"/><text x="278" y="61" text-anchor="middle" fill="#FFF" font-weight="900" font-size="13">3</text>
  <circle cx="278" cy="122" r="15" fill="#58CC02" stroke="#FFF" stroke-width="2"/><text x="278" y="127" text-anchor="middle" fill="#FFF" font-weight="900" font-size="13">4</text>
  <text x="66" y="156" text-anchor="middle" fill="#FFD84D" font-size="9.5" font-weight="800">1→{2,3,4} 共3对（无自环）</text>
  <text x="242" y="166" text-anchor="middle" fill="#C9DAE4" font-size="9.5">总计 t(R) = 3 + 9 = 12 对 ✓</text>
</svg>`);

// 6. D₁₂ 哈斯图（经典 6 元素整除偏序）
export const SVG_HASSE_D12 = wrap(`
<svg viewBox="0 0 360 210" role="img" aria-label="D12整除关系哈斯图">
  <rect width="360" height="210" rx="14" fill="#18252E"/>
  <line x1="180" y1="36" x2="118" y2="86" stroke="#5CCBFF" stroke-width="2.5"/>
  <line x1="180" y1="36" x2="242" y2="86" stroke="#5CCBFF" stroke-width="2.5"/>
  <line x1="118" y1="86" x2="118" y2="136" stroke="#5CCBFF" stroke-width="2.5"/>
  <line x1="242" y1="86" x2="118" y2="136" stroke="#5CCBFF" stroke-width="2.5"/>
  <line x1="242" y1="86" x2="242" y2="136" stroke="#5CCBFF" stroke-width="2.5"/>
  <line x1="118" y1="136" x2="180" y2="178" stroke="#5CCBFF" stroke-width="2.5"/>
  <line x1="242" y1="136" x2="180" y2="178" stroke="#5CCBFF" stroke-width="2.5"/>
  <circle cx="180" cy="36" r="16" fill="#FFC800"/><text x="180" y="41" text-anchor="middle" fill="#18252E" font-weight="900" font-size="13">12</text>
  <circle cx="118" cy="86" r="15" fill="#1CB0F6"/><text x="118" y="91" text-anchor="middle" fill="#FFF" font-weight="900" font-size="13">4</text>
  <circle cx="242" cy="86" r="15" fill="#1CB0F6"/><text x="242" y="91" text-anchor="middle" fill="#FFF" font-weight="900" font-size="13">6</text>
  <circle cx="118" cy="136" r="15" fill="#58CC02"/><text x="118" y="141" text-anchor="middle" fill="#FFF" font-weight="900" font-size="13">2</text>
  <circle cx="242" cy="136" r="15" fill="#58CC02"/><text x="242" y="141" text-anchor="middle" fill="#FFF" font-weight="900" font-size="13">3</text>
  <circle cx="180" cy="178" r="16" fill="#FF4B4B"/><text x="180" y="183" text-anchor="middle" fill="#FFF" font-weight="900" font-size="13">1</text>
  <text x="270" y="40" fill="#FFD84D" font-size="10.5" font-weight="700">最大/极大: 12</text>
  <text x="270" y="182" fill="#FF8E8E" font-size="10.5" font-weight="700">最小/极小: 1</text>
  <text x="12" y="106" fill="#8BE9B5" font-size="10.5" font-weight="700">子集 B={2,3}:</text>
  <text x="12" y="124" fill="#C9DAE4" font-size="10">上界={6,12}</text>
  <text x="12" y="140" fill="#C9DAE4" font-size="10">LUB=6 · GLB=1</text>
</svg>`);

// 7. D₂₄ 哈斯图（8 元但非布尔代数 + B={2,4,6} 8 特殊元素图解）
export const SVG_HASSE_D24 = wrap(`
<svg viewBox="0 0 360 212" role="img" aria-label="D24哈斯图与子集B特殊元素图解">
  <rect width="360" height="212" rx="14" fill="#18252E"/>
  <!-- Edges of D24: 1-2, 1-3, 2-4, 2-6, 3-6, 4-8, 4-12, 6-12, 8-24, 12-24 -->
  <line x1="186" y1="28" x2="128" y2="68" stroke="#5CCBFF" stroke-width="2.2"/>
  <line x1="186" y1="28" x2="236" y2="68" stroke="#5CCBFF" stroke-width="2.2"/>
  <line x1="128" y1="68" x2="128" y2="112" stroke="#5CCBFF" stroke-width="2.2"/>
  <line x1="236" y1="68" x2="128" y2="112" stroke="#5CCBFF" stroke-width="2.2"/>
  <line x1="236" y1="68" x2="236" y2="112" stroke="#5CCBFF" stroke-width="2.2"/>
  <line x1="128" y1="112" x2="128" y2="152" stroke="#5CCBFF" stroke-width="2.2"/>
  <line x1="236" y1="112" x2="128" y2="152" stroke="#5CCBFF" stroke-width="2.2"/>
  <line x1="236" y1="112" x2="236" y2="152" stroke="#5CCBFF" stroke-width="2.2"/>
  <line x1="128" y1="152" x2="186" y2="188" stroke="#5CCBFF" stroke-width="2.2"/>
  <line x1="236" y1="152" x2="186" y2="188" stroke="#5CCBFF" stroke-width="2.2"/>
  <!-- Nodes (B={2,4,6} in green, LUB=12 gold ring) -->
  <circle cx="186" cy="28" r="14" fill="#3C5361" stroke="#5CCBFF" stroke-width="2"/><text x="186" y="33" text-anchor="middle" fill="#FFF" font-weight="900" font-size="11.5">24</text>
  <circle cx="128" cy="68" r="14" fill="#3C5361" stroke="#5CCBFF" stroke-width="2"/><text x="128" y="73" text-anchor="middle" fill="#FFF" font-weight="900" font-size="11.5">8</text>
  <circle cx="236" cy="68" r="14" fill="#FFC800"/><text x="236" y="73" text-anchor="middle" fill="#18252E" font-weight="900" font-size="11.5">12</text>
  <circle cx="128" cy="112" r="14" fill="#58CC02" stroke="#FFF" stroke-width="2"/><text x="128" y="117" text-anchor="middle" fill="#FFF" font-weight="900" font-size="11.5">4</text>
  <circle cx="236" cy="112" r="14" fill="#58CC02" stroke="#FFF" stroke-width="2"/><text x="236" y="117" text-anchor="middle" fill="#FFF" font-weight="900" font-size="11.5">6</text>
  <circle cx="128" cy="152" r="14" fill="#58CC02" stroke="#FFF" stroke-width="2"/><text x="128" y="157" text-anchor="middle" fill="#FFF" font-weight="900" font-size="11.5">2</text>
  <circle cx="236" cy="152" r="14" fill="#3C5361" stroke="#5CCBFF" stroke-width="2"/><text x="236" y="157" text-anchor="middle" fill="#FFF" font-weight="900" font-size="11.5">3</text>
  <circle cx="186" cy="188" r="14" fill="#FF4B4B"/><text x="186" y="193" text-anchor="middle" fill="#FFF" font-weight="900" font-size="11.5">1</text>
  <!-- Annotations -->
  <text x="12" y="34" fill="#FFD84D" font-size="10" font-weight="800">⟨D₂₄, |⟩ (8元)</text>
  <text x="12" y="50" fill="#FF8E8E" font-size="9.5">24=2³×3 含平方因子</text>
  <text x="12" y="64" fill="#FF8E8E" font-size="9.5">2 无补元 ⇒ 非布尔!</text>
  <text x="12" y="110" fill="#8BE9B5" font-size="10" font-weight="800">绿点 B={2,4,6}</text>
  <text x="12" y="126" fill="#C9DAE4" font-size="9.5">极大={4,6} 无最大</text>
  <text x="12" y="142" fill="#C9DAE4" font-size="9.5">最小=极小=GLB=2</text>
  <text x="262" y="72" fill="#FFD84D" font-size="10" font-weight="800">← LUB=12</text>
  <text x="262" y="32" fill="#C9DAE4" font-size="9.5">上界={12,24}</text>
</svg>`);

// 8. D₃₀ 8 元布尔代数三维立方体哈斯图（对角互补 x' = 30/x）
export const SVG_HASSE_D30 = wrap(`
<svg viewBox="0 0 360 198" role="img" aria-label="D30 布尔代数立方体哈斯图">
  <rect width="360" height="198" rx="14" fill="#18252E"/>
  <!-- Cube edges of D30 = {1, 2,3,5, 6,10,15, 30} -->
  <line x1="168" y1="28" x2="96" y2="74" stroke="#5CCBFF" stroke-width="2"/>
  <line x1="168" y1="28" x2="168" y2="74" stroke="#5CCBFF" stroke-width="2"/>
  <line x1="168" y1="28" x2="240" y2="74" stroke="#5CCBFF" stroke-width="2"/>
  <line x1="96" y1="74" x2="96" y2="124" stroke="#5CCBFF" stroke-width="2"/>
  <line x1="96" y1="74" x2="168" y2="124" stroke="#5CCBFF" stroke-width="2"/>
  <line x1="168" y1="74" x2="96" y2="124" stroke="#5CCBFF" stroke-width="2"/>
  <line x1="168" y1="74" x2="240" y2="124" stroke="#5CCBFF" stroke-width="2"/>
  <line x1="240" y1="74" x2="168" y2="124" stroke="#5CCBFF" stroke-width="2"/>
  <line x1="240" y1="74" x2="240" y2="124" stroke="#5CCBFF" stroke-width="2"/>
  <line x1="96" y1="124" x2="168" y2="170" stroke="#5CCBFF" stroke-width="2"/>
  <line x1="168" y1="124" x2="168" y2="170" stroke="#5CCBFF" stroke-width="2"/>
  <line x1="240" y1="124" x2="168" y2="170" stroke="#5CCBFF" stroke-width="2"/>
  <!-- Highlight complement pair 6 <-> 5 -->
  <line x1="96" y1="74" x2="240" y2="124" stroke="#FFC800" stroke-width="2.6" stroke-dasharray="5 3"/>
  <!-- Nodes -->
  <circle cx="168" cy="28" r="14" fill="#FFC800"/><text x="168" y="33" text-anchor="middle" fill="#18252E" font-weight="900" font-size="11.5">30</text>
  <circle cx="96" cy="74" r="14" fill="#FF4B4B" stroke="#FFD84D" stroke-width="2.5"/><text x="96" y="79" text-anchor="middle" fill="#FFF" font-weight="900" font-size="12">6</text>
  <circle cx="168" cy="74" r="13" fill="#1CB0F6"/><text x="168" y="78" text-anchor="middle" fill="#FFF" font-weight="900" font-size="11">10</text>
  <circle cx="240" cy="74" r="13" fill="#1CB0F6"/><text x="240" y="78" text-anchor="middle" fill="#FFF" font-weight="900" font-size="11">15</text>
  <circle cx="96" cy="124" r="13" fill="#58CC02"/><text x="96" y="128" text-anchor="middle" fill="#FFF" font-weight="900" font-size="11.5">2</text>
  <circle cx="168" cy="124" r="13" fill="#58CC02"/><text x="168" y="128" text-anchor="middle" fill="#FFF" font-weight="900" font-size="11.5">3</text>
  <circle cx="240" cy="124" r="14" fill="#FF4B4B" stroke="#FFD84D" stroke-width="2.5"/><text x="240" y="129" text-anchor="middle" fill="#FFF" font-weight="900" font-size="12">5</text>
  <circle cx="168" cy="170" r="14" fill="#3C5361" stroke="#FF7A7A" stroke-width="2"/><text x="168" y="175" text-anchor="middle" fill="#FFF" font-weight="900" font-size="12">1</text>
  <!-- Labels -->
  <text x="266" y="66" fill="#FFD84D" font-size="10.5" font-weight="800">30=2×3×5</text>
  <text x="266" y="82" fill="#8BE9B5" font-size="9.5">三维立方体</text>
  <text x="266" y="102" fill="#FFC0C0" font-size="10" font-weight="800">补元 = 30/x</text>
  <text x="266" y="118" fill="#FFD84D" font-size="10">6 的补元 = 5</text>
  <text x="266" y="134" fill="#C9DAE4" font-size="9.5">lcm=30, gcd=1</text>
</svg>`);

// 9. 循环群时钟圆环 + 拉格朗日陪集划分图（Z₆ & Z₁₈ 直观理解）
export const SVG_GROUP_COSET = wrap(`
<svg viewBox="0 0 360 176" role="img" aria-label="循环群与陪集划分示意图">
  <rect width="360" height="176" rx="14" fill="#18252E"/>
  <!-- Left: Z6 Clock -->
  <text x="88" y="21" text-anchor="middle" fill="#FFD84D" font-size="11" font-weight="800">循环群 ⟨Z₆, ⊕₆⟩ 模6时钟</text>
  <circle cx="88" cy="96" r="50" fill="none" stroke="#3C5361" stroke-width="2" stroke-dasharray="4 3"/>
  <!-- Coset pairs chords -->
  <line x1="88" y1="46" x2="88" y2="146" stroke="#58CC02" stroke-width="2.4"/>
  <line x1="131" y1="71" x2="45" y2="121" stroke="#1CB0F6" stroke-width="2.4"/>
  <line x1="131" y1="121" x2="45" y2="71" stroke="#FFC800" stroke-width="2.4"/>
  <!-- 6 Clock Nodes -->
  <circle cx="88" cy="46" r="12" fill="#58CC02"/><text x="88" y="50" text-anchor="middle" fill="#FFF" font-size="11" font-weight="900">0</text>
  <circle cx="131" cy="71" r="12" fill="#1CB0F6"/><text x="131" y="75" text-anchor="middle" fill="#FFF" font-size="11" font-weight="900">1</text>
  <circle cx="131" cy="121" r="12" fill="#FFC800"/><text x="131" y="125" text-anchor="middle" fill="#18252E" font-size="11" font-weight="900">2</text>
  <circle cx="88" cy="146" r="12" fill="#58CC02"/><text x="88" y="150" text-anchor="middle" fill="#FFF" font-size="11" font-weight="900">3</text>
  <circle cx="45" cy="121" r="12" fill="#1CB0F6"/><text x="45" y="125" text-anchor="middle" fill="#FFF" font-size="11" font-weight="900">4</text>
  <circle cx="45" cy="71" r="12" fill="#FFC800"/><text x="45" y="75" text-anchor="middle" fill="#18252E" font-size="11" font-weight="900">5</text>
  <text x="88" y="170" text-anchor="middle" fill="#9BB4C4" font-size="9.5">生成元={1,5} · |2|=3 · |3|=2</text>
  <!-- Divider -->
  <line x1="176" y1="20" x2="176" y2="162" stroke="#2C3F4A" stroke-dasharray="4 4"/>
  <!-- Right: Lagrange Coset Blocks -->
  <text x="268" y="21" text-anchor="middle" fill="#8BE9B5" font-size="11" font-weight="800">拉格朗日定理：等大陪集切蛋糕</text>
  <rect x="192" y="38" width="152" height="30" rx="9" fill="#58CC02" fill-opacity="0.22" stroke="#58CC02" stroke-width="1.8"/>
  <text x="268" y="57" text-anchor="middle" fill="#8BE9B5" font-size="11" font-weight="800">0⊕H = {0, 3}（子群 H）</text>
  <rect x="192" y="78" width="152" height="30" rx="9" fill="#1CB0F6" fill-opacity="0.22" stroke="#1CB0F6" stroke-width="1.8"/>
  <text x="268" y="97" text-anchor="middle" fill="#5CCBFF" font-size="11" font-weight="800">1⊕H = {1, 4}（左陪集）</text>
  <rect x="192" y="118" width="152" height="30" rx="9" fill="#FFC800" fill-opacity="0.2" stroke="#FFC800" stroke-width="1.8"/>
  <text x="268" y="137" text-anchor="middle" fill="#FFD84D" font-size="11" font-weight="800">2⊕H = {2, 5}（左陪集）</text>
  <text x="268" y="166" text-anchor="middle" fill="#C9DAE4" font-size="9.5">互不相交、每块等大 ⇒ |H| 必整除 |G|</text>
</svg>`);

// 10. 钻石格 M₅ 与 五角格 N₅（非分配禁用子格）
export const SVG_LATTICE_M5_N5 = wrap(`
<svg viewBox="0 0 360 170" role="img" aria-label="钻石格M5与五角格N5">
  <rect width="360" height="170" rx="14" fill="#18252E"/>
  <text x="92" y="22" text-anchor="middle" fill="#FFD84D" font-size="12" font-weight="800">钻石格 M₅（非分配）</text>
  <line x1="92" y1="38" x2="42" y2="85" stroke="#5CCBFF" stroke-width="2.2"/>
  <line x1="92" y1="38" x2="92" y2="85" stroke="#5CCBFF" stroke-width="2.2"/>
  <line x1="92" y1="38" x2="142" y2="85" stroke="#5CCBFF" stroke-width="2.2"/>
  <line x1="42" y1="85" x2="92" y2="134" stroke="#5CCBFF" stroke-width="2.2"/>
  <line x1="92" y1="85" x2="92" y2="134" stroke="#5CCBFF" stroke-width="2.2"/>
  <line x1="142" y1="85" x2="92" y2="134" stroke="#5CCBFF" stroke-width="2.2"/>
  <circle cx="92" cy="38" r="8" fill="#FFC800"/><circle cx="42" cy="85" r="8" fill="#1CB0F6"/><circle cx="92" cy="85" r="8" fill="#1CB0F6"/><circle cx="142" cy="85" r="8" fill="#1CB0F6"/><circle cx="92" cy="134" r="8" fill="#FF4B4B"/>
  <text x="92" y="158" text-anchor="middle" fill="#C9DAE4" font-size="10.5">a 有两个补元 b, c（补元不唯一）</text>
  <line x1="184" y1="24" x2="184" y2="152" stroke="#2C3F4A" stroke-dasharray="4 4"/>
  <text x="272" y="22" text-anchor="middle" fill="#FF8E8E" font-size="12" font-weight="800">五角格 N₅（非分配）</text>
  <line x1="272" y1="38" x2="226" y2="85" stroke="#FF7A7A" stroke-width="2.2"/>
  <line x1="272" y1="38" x2="316" y2="66" stroke="#FF7A7A" stroke-width="2.2"/>
  <line x1="316" y1="66" x2="316" y2="106" stroke="#FF7A7A" stroke-width="2.2"/>
  <line x1="226" y1="85" x2="272" y2="134" stroke="#FF7A7A" stroke-width="2.2"/>
  <line x1="316" y1="106" x2="272" y2="134" stroke="#FF7A7A" stroke-width="2.2"/>
  <circle cx="272" cy="38" r="8" fill="#FFC800"/><circle cx="226" cy="85" r="8" fill="#58CC02"/><circle cx="316" cy="66" r="8" fill="#58CC02"/><circle cx="316" cy="106" r="8" fill="#58CC02"/><circle cx="272" cy="134" r="8" fill="#FF4B4B"/>
  <text x="272" y="158" text-anchor="middle" fill="#C9DAE4" font-size="10.5">一边 1 节点、一边 2 节点</text>
</svg>`);

// 11. 图论基础：割点/桥 + K₆ 拉姆齐 R(3,3)=6 鸽巢着色图解
export const SVG_GRAPH_RAMSEY = wrap(`
<svg viewBox="0 0 360 176" role="img" aria-label="割点桥与K6拉姆齐定理图解">
  <rect width="360" height="176" rx="14" fill="#18252E"/>
  <!-- Left: Bridge & Cut Vertex -->
  <text x="86" y="21" text-anchor="middle" fill="#5CCBFF" font-size="11" font-weight="800">割点、桥与握手定理</text>
  <line x1="28" y1="62" x2="28" y2="116" stroke="#5CCBFF" stroke-width="2.2"/>
  <line x1="28" y1="62" x2="72" y2="89" stroke="#5CCBFF" stroke-width="2.2"/>
  <line x1="28" y1="116" x2="72" y2="89" stroke="#5CCBFF" stroke-width="2.2"/>
  <line x1="72" y1="89" x2="118" y2="89" stroke="#FF4B4B" stroke-width="3" stroke-dasharray="5 3"/>
  <line x1="118" y1="89" x2="152" y2="62" stroke="#5CCBFF" stroke-width="2.2"/>
  <line x1="118" y1="89" x2="152" y2="116" stroke="#5CCBFF" stroke-width="2.2"/>
  <line x1="152" y1="62" x2="152" y2="116" stroke="#5CCBFF" stroke-width="2.2"/>
  <circle cx="28" cy="62" r="10" fill="#1CB0F6"/><text x="28" y="66" text-anchor="middle" fill="#FFF" font-size="9.5" font-weight="900">2</text>
  <circle cx="28" cy="116" r="10" fill="#1CB0F6"/><text x="28" y="120" text-anchor="middle" fill="#FFF" font-size="9.5" font-weight="900">2</text>
  <circle cx="72" cy="89" r="11" fill="#FFC800"/><text x="72" y="93" text-anchor="middle" fill="#18252E" font-size="10" font-weight="900">3</text>
  <circle cx="118" cy="89" r="11" fill="#FFC800"/><text x="118" y="93" text-anchor="middle" fill="#18252E" font-size="10" font-weight="900">3</text>
  <circle cx="152" cy="62" r="10" fill="#1CB0F6"/><text x="152" y="66" text-anchor="middle" fill="#FFF" font-size="9.5" font-weight="900">2</text>
  <circle cx="152" cy="116" r="10" fill="#1CB0F6"/><text x="152" y="120" text-anchor="middle" fill="#FFF" font-size="9.5" font-weight="900">2</text>
  <text x="95" y="79" text-anchor="middle" fill="#FF8E8E" font-size="9.5" font-weight="800">桥</text>
  <text x="95" y="146" text-anchor="middle" fill="#FFD84D" font-size="9.5">黄点=割点 · 奇度点必偶数个</text>
  <text x="95" y="162" text-anchor="middle" fill="#C9DAE4" font-size="9.5">∑d = 14 = 2×7 条边 ✓</text>
  <line x1="180" y1="20" x2="180" y2="162" stroke="#2C3F4A" stroke-dasharray="4 4"/>
  <!-- Right: Ramsey R(3,3)=6 -->
  <text x="270" y="21" text-anchor="middle" fill="#FFD84D" font-size="11" font-weight="800">拉姆齐 R(3,3)=6 鸽巢证明</text>
  <line x1="270" y1="46" x2="216" y2="112" stroke="#FF4B4B" stroke-width="2.5"/>
  <line x1="270" y1="46" x2="270" y2="118" stroke="#FF4B4B" stroke-width="2.5"/>
  <line x1="270" y1="46" x2="324" y2="112" stroke="#FF4B4B" stroke-width="2.5"/>
  <line x1="216" y1="112" x2="270" y2="118" stroke="#1CB0F6" stroke-width="2.2" stroke-dasharray="4 3"/>
  <line x1="270" y1="118" x2="324" y2="112" stroke="#1CB0F6" stroke-width="2.2" stroke-dasharray="4 3"/>
  <path d="M216,112 Q270,144 324,112" fill="none" stroke="#1CB0F6" stroke-width="2.2" stroke-dasharray="4 3"/>
  <circle cx="270" cy="46" r="12" fill="#FFC800"/><text x="270" y="50" text-anchor="middle" fill="#18252E" font-size="11" font-weight="900">v</text>
  <circle cx="216" cy="112" r="11" fill="#58CC02"/><text x="216" y="116" text-anchor="middle" fill="#FFF" font-size="10" font-weight="900">u₁</text>
  <circle cx="270" cy="118" r="11" fill="#58CC02"/><text x="270" y="122" text-anchor="middle" fill="#FFF" font-size="10" font-weight="900">u₂</text>
  <circle cx="324" cy="112" r="11" fill="#58CC02"/><text x="324" y="116" text-anchor="middle" fill="#FFF" font-size="10" font-weight="900">u₃</text>
  <text x="270" y="150" text-anchor="middle" fill="#FF8E8E" font-size="9.5">5条边至少3条同红 → 连 u₁,u₂,u₃</text>
  <text x="270" y="164" text-anchor="middle" fill="#C9DAE4" font-size="9.5">底边有红成红△，全蓝成蓝△！</text>
</svg>`);

// 12. 欧拉图 vs 哈密顿图经典反例（蝴蝶结图 & C₆ 六元圈）
export const SVG_EULER_HAMILTON = wrap(`
<svg viewBox="0 0 360 174" role="img" aria-label="欧拉图蝴蝶结与哈密顿图C6对比">
  <rect width="360" height="174" rx="14" fill="#18252E"/>
  <!-- Left: Bow-tie graph -->
  <text x="90" y="21" text-anchor="middle" fill="#8BE9B5" font-size="11" font-weight="800">蝴蝶结：✓欧拉 · ×哈密顿</text>
  <line x1="34" y1="54" x2="34" y2="114" stroke="#5CCBFF" stroke-width="2.4"/>
  <line x1="34" y1="54" x2="90" y2="84" stroke="#5CCBFF" stroke-width="2.4"/>
  <line x1="34" y1="114" x2="90" y2="84" stroke="#5CCBFF" stroke-width="2.4"/>
  <line x1="90" y1="84" x2="146" y2="54" stroke="#5CCBFF" stroke-width="2.4"/>
  <line x1="90" y1="84" x2="146" y2="114" stroke="#5CCBFF" stroke-width="2.4"/>
  <line x1="146" y1="54" x2="146" y2="114" stroke="#5CCBFF" stroke-width="2.4"/>
  <circle cx="34" cy="54" r="11" fill="#58CC02"/><text x="34" y="58" text-anchor="middle" fill="#FFF" font-size="10" font-weight="900">2</text>
  <circle cx="34" cy="114" r="11" fill="#58CC02"/><text x="34" y="118" text-anchor="middle" fill="#FFF" font-size="10" font-weight="900">2</text>
  <circle cx="90" cy="84" r="13" fill="#FF4B4B" stroke="#FFD84D" stroke-width="2"/><text x="90" y="88" text-anchor="middle" fill="#FFF" font-size="11" font-weight="900">4</text>
  <circle cx="146" cy="54" r="11" fill="#58CC02"/><text x="146" y="58" text-anchor="middle" fill="#FFF" font-size="10" font-weight="900">2</text>
  <circle cx="146" cy="114" r="11" fill="#58CC02"/><text x="146" y="118" text-anchor="middle" fill="#FFF" font-size="10" font-weight="900">2</text>
  <text x="90" y="142" text-anchor="middle" fill="#8BE9B5" font-size="9.5">全偶度 (2,2,4,2,2) ⇒ 一笔画回路</text>
  <text x="90" y="158" text-anchor="middle" fill="#FF8E8E" font-size="9.5">删红割点裂2块 ⇒ p(G−v)=2&gt;1</text>
  <line x1="182" y1="20" x2="182" y2="160" stroke="#2C3F4A" stroke-dasharray="4 4"/>
  <!-- Right: C6 cycle (fails Dirac d=2<3, still Hamilton!) -->
  <text x="272" y="21" text-anchor="middle" fill="#FFD84D" font-size="11" font-weight="800">六元圈 C₆：Dirac 仅充分!</text>
  <polygon points="272,44 312,64 312,104 272,124 232,104 232,64" fill="none" stroke="#FFC800" stroke-width="2.6"/>
  <circle cx="272" cy="44" r="9" fill="#1CB0F6"/><circle cx="312" cy="64" r="9" fill="#1CB0F6"/>
  <circle cx="312" cy="104" r="9" fill="#1CB0F6"/><circle cx="272" cy="124" r="9" fill="#1CB0F6"/>
  <circle cx="232" cy="104" r="9" fill="#1CB0F6"/><circle cx="232" cy="64" r="9" fill="#1CB0F6"/>
  <text x="272" y="88" text-anchor="middle" fill="#FFD84D" font-size="11" font-weight="900">d = 2 &lt; 3</text>
  <text x="272" y="144" text-anchor="middle" fill="#8BE9B5" font-size="9.5">虽不满足 Dirac (d≥n/2=3)</text>
  <text x="272" y="160" text-anchor="middle" fill="#C9DAE4" font-size="9.5">本身就是哈密顿圈！</text>
</svg>`);

// 13. 哈夫曼树 4 叶 {2,3,5,7}（WPL=32）
export const SVG_HUFFMAN_4 = wrap(`
<svg viewBox="0 0 360 190" role="img" aria-label="哈夫曼树示例 WPL=32">
  <rect width="360" height="190" rx="14" fill="#18252E"/>
  <line x1="180" y1="30" x2="115" y2="75" stroke="#5CCBFF" stroke-width="2.4"/><text x="138" y="48" fill="#8BE9B5" font-size="11" font-weight="800">0</text>
  <line x1="180" y1="30" x2="245" y2="75" stroke="#5CCBFF" stroke-width="2.4"/><text x="220" y="48" fill="#FFD84D" font-size="11" font-weight="800">1</text>
  <line x1="245" y1="75" x2="195" y2="120" stroke="#5CCBFF" stroke-width="2.4"/><text x="210" y="95" fill="#8BE9B5" font-size="11" font-weight="800">0</text>
  <line x1="245" y1="75" x2="295" y2="120" stroke="#5CCBFF" stroke-width="2.4"/><text x="278" y="95" fill="#FFD84D" font-size="11" font-weight="800">1</text>
  <line x1="195" y1="120" x2="158" y2="162" stroke="#5CCBFF" stroke-width="2.4"/><text x="168" y="142" fill="#8BE9B5" font-size="11" font-weight="800">0</text>
  <line x1="195" y1="120" x2="232" y2="162" stroke="#5CCBFF" stroke-width="2.4"/><text x="222" y="142" fill="#FFD84D" font-size="11" font-weight="800">1</text>
  <circle cx="180" cy="30" r="14" fill="#3C5361" stroke="#5CCBFF" stroke-width="2"/><text x="180" y="34" text-anchor="middle" fill="#FFF" font-size="11" font-weight="800">17</text>
  <circle cx="115" cy="75" r="15" fill="#58CC02"/><text x="115" y="79" text-anchor="middle" fill="#FFF" font-size="12" font-weight="900">7</text>
  <circle cx="245" cy="75" r="14" fill="#3C5361" stroke="#5CCBFF" stroke-width="2"/><text x="245" y="79" text-anchor="middle" fill="#FFF" font-size="11" font-weight="800">10</text>
  <circle cx="195" cy="120" r="14" fill="#3C5361" stroke="#5CCBFF" stroke-width="2"/><text x="195" y="124" text-anchor="middle" fill="#FFF" font-size="11" font-weight="800">5</text>
  <circle cx="295" cy="120" r="15" fill="#58CC02"/><text x="295" y="124" text-anchor="middle" fill="#FFF" font-size="12" font-weight="900">5</text>
  <circle cx="158" cy="162" r="15" fill="#FFC800"/><text x="158" y="166" text-anchor="middle" fill="#18252E" font-size="12" font-weight="900">2</text>
  <circle cx="232" cy="162" r="15" fill="#FFC800"/><text x="232" y="166" text-anchor="middle" fill="#18252E" font-size="12" font-weight="900">3</text>
  <text x="14" y="112" fill="#FFD84D" font-size="11" font-weight="800">WPL = 5+10+17 = 32</text>
  <text x="14" y="132" fill="#C9DAE4" font-size="10.5">7: 0 ｜ 5: 11</text>
  <text x="14" y="148" fill="#C9DAE4" font-size="10.5">2: 100 ｜ 3: 101</text>
</svg>`);

// 14. 哈夫曼树 6 叶 {3,5,6,8,12,16}（WPL=122，压轴大题 dshort-14 专用图解）
export const SVG_HUFFMAN_6 = wrap(`
<svg viewBox="0 0 360 212" role="img" aria-label="6叶哈夫曼树 WPL=122">
  <rect width="360" height="212" rx="14" fill="#18252E"/>
  <!-- Tree edges: 50->(20,30); 20->(12,8); 30->(16,14); 14->(6,8*); 8*->(3,5) -->
  <line x1="168" y1="26" x2="88" y2="68" stroke="#5CCBFF" stroke-width="2.2"/><text x="118" y="42" fill="#8BE9B5" font-size="10" font-weight="800">0</text>
  <line x1="168" y1="26" x2="246" y2="68" stroke="#5CCBFF" stroke-width="2.2"/><text x="218" y="42" fill="#FFD84D" font-size="10" font-weight="800">1</text>
  <line x1="88" y1="68" x2="48" y2="112" stroke="#5CCBFF" stroke-width="2.2"/><text x="60" y="88" fill="#8BE9B5" font-size="10" font-weight="800">0</text>
  <line x1="88" y1="68" x2="128" y2="112" stroke="#5CCBFF" stroke-width="2.2"/><text x="115" y="88" fill="#FFD84D" font-size="10" font-weight="800">1</text>
  <line x1="246" y1="68" x2="202" y2="112" stroke="#5CCBFF" stroke-width="2.2"/><text x="215" y="88" fill="#8BE9B5" font-size="10" font-weight="800">0</text>
  <line x1="246" y1="68" x2="290" y2="112" stroke="#5CCBFF" stroke-width="2.2"/><text x="276" y="88" fill="#FFD84D" font-size="10" font-weight="800">1</text>
  <line x1="290" y1="112" x2="256" y2="152" stroke="#5CCBFF" stroke-width="2.2"/><text x="266" y="130" fill="#8BE9B5" font-size="10" font-weight="800">0</text>
  <line x1="290" y1="112" x2="322" y2="152" stroke="#5CCBFF" stroke-width="2.2"/><text x="312" y="130" fill="#FFD84D" font-size="10" font-weight="800">1</text>
  <line x1="322" y1="152" x2="296" y2="188" stroke="#5CCBFF" stroke-width="2.2"/><text x="301" y="170" fill="#8BE9B5" font-size="10" font-weight="800">0</text>
  <line x1="322" y1="152" x2="342" y2="188" stroke="#5CCBFF" stroke-width="2.2"/><text x="339" y="170" fill="#FFD84D" font-size="10" font-weight="800">1</text>
  <!-- Branch nodes -->
  <circle cx="168" cy="26" r="13" fill="#3C5361" stroke="#5CCBFF" stroke-width="2"/><text x="168" y="30" text-anchor="middle" fill="#FFF" font-size="11" font-weight="800">50</text>
  <circle cx="88" cy="68" r="13" fill="#3C5361" stroke="#5CCBFF" stroke-width="2"/><text x="88" y="72" text-anchor="middle" fill="#FFF" font-size="11" font-weight="800">20</text>
  <circle cx="246" cy="68" r="13" fill="#3C5361" stroke="#5CCBFF" stroke-width="2"/><text x="246" y="72" text-anchor="middle" fill="#FFF" font-size="11" font-weight="800">30</text>
  <circle cx="290" cy="112" r="13" fill="#3C5361" stroke="#5CCBFF" stroke-width="2"/><text x="290" y="116" text-anchor="middle" fill="#FFF" font-size="11" font-weight="800">14</text>
  <circle cx="322" cy="152" r="12" fill="#3C5361" stroke="#5CCBFF" stroke-width="2"/><text x="322" y="156" text-anchor="middle" fill="#FFF" font-size="10.5" font-weight="800">8</text>
  <!-- Leaves -->
  <circle cx="48" cy="112" r="13" fill="#58CC02"/><text x="48" y="116" text-anchor="middle" fill="#FFF" font-size="11" font-weight="900">12</text>
  <circle cx="128" cy="112" r="13" fill="#58CC02"/><text x="128" y="116" text-anchor="middle" fill="#FFF" font-size="11" font-weight="900">8</text>
  <circle cx="202" cy="112" r="13" fill="#58CC02"/><text x="202" y="116" text-anchor="middle" fill="#FFF" font-size="11" font-weight="900">16</text>
  <circle cx="256" cy="152" r="13" fill="#1CB0F6"/><text x="256" y="156" text-anchor="middle" fill="#FFF" font-size="11" font-weight="900">6</text>
  <circle cx="296" cy="188" r="12" fill="#FFC800"/><text x="296" y="192" text-anchor="middle" fill="#18252E" font-size="11" font-weight="900">3</text>
  <circle cx="342" cy="188" r="12" fill="#FFC800"/><text x="342" y="192" text-anchor="middle" fill="#18252E" font-size="11" font-weight="900">5</text>
  <!-- Summary -->
  <text x="14" y="160" fill="#FFD84D" font-size="10.5" font-weight="800">非叶和 = 8+14+20+30+50 = 122</text>
  <text x="14" y="178" fill="#8BE9B5" font-size="9.5">12:00 · 8:01 · 16:10</text>
  <text x="14" y="194" fill="#C9DAE4" font-size="9.5">6:110 · 3:1110 · 5:1111</text>
</svg>`);

// 15. 平面图三巨头：K₄ 拉直平面嵌入 vs 禁图 K₅ 与 K₃,₃
export const SVG_PLANAR_TRIO = wrap(`
<svg viewBox="0 0 360 176" role="img" aria-label="K4平面嵌入与非平面禁图K5和K3,3">
  <rect width="360" height="176" rx="14" fill="#18252E"/>
  <!-- Panel 1: K4 planar -->
  <text x="58" y="20" text-anchor="middle" fill="#8BE9B5" font-size="10.5" font-weight="800">K₄ ✓平面图</text>
  <polygon points="58,40 20,122 96,122" fill="none" stroke="#8BE9B5" stroke-width="2.2"/>
  <line x1="58" y1="40" x2="58" y2="92" stroke="#8BE9B5" stroke-width="2.2"/>
  <line x1="20" y1="122" x2="58" y2="92" stroke="#8BE9B5" stroke-width="2.2"/>
  <line x1="96" y1="122" x2="58" y2="92" stroke="#8BE9B5" stroke-width="2.2"/>
  <circle cx="58" cy="40" r="6" fill="#58CC02"/><circle cx="20" cy="122" r="6" fill="#58CC02"/>
  <circle cx="96" cy="122" r="6" fill="#58CC02"/><circle cx="58" cy="92" r="6" fill="#FFD84D"/>
  <text x="58" y="144" text-anchor="middle" fill="#8BE9B5" font-size="9.5">3内面+1外面=4面</text>
  <text x="58" y="159" text-anchor="middle" fill="#C9DAE4" font-size="9">4−6+4 = 2 ✓</text>
  <line x1="118" y1="20" x2="118" y2="162" stroke="#2C3F4A" stroke-dasharray="3 3"/>
  <!-- Panel 2: K5 -->
  <text x="180" y="20" text-anchor="middle" fill="#FF8E8E" font-size="10.5" font-weight="800">K₅ ×非平面</text>
  <polygon points="180,42 218,69 204,114 156,114 142,69" fill="none" stroke="#FF7A7A" stroke-width="1.9"/>
  <line x1="180" y1="42" x2="204" y2="114" stroke="#FF7A7A" stroke-width="1.6"/>
  <line x1="180" y1="42" x2="156" y2="114" stroke="#FF7A7A" stroke-width="1.6"/>
  <line x1="218" y1="69" x2="156" y2="114" stroke="#FF7A7A" stroke-width="1.6"/>
  <line x1="218" y1="69" x2="142" y2="69" stroke="#FF7A7A" stroke-width="1.6"/>
  <line x1="204" y1="114" x2="142" y2="69" stroke="#FF7A7A" stroke-width="1.6"/>
  <circle cx="180" cy="42" r="5.5" fill="#FF4B4B"/><circle cx="218" cy="69" r="5.5" fill="#FF4B4B"/>
  <circle cx="204" cy="114" r="5.5" fill="#FF4B4B"/><circle cx="156" cy="114" r="5.5" fill="#FF4B4B"/>
  <circle cx="142" cy="69" r="5.5" fill="#FF4B4B"/>
  <text x="180" y="144" text-anchor="middle" fill="#FF8E8E" font-size="9.5">m=10 &gt; 3n−6=9</text>
  <text x="180" y="159" text-anchor="middle" fill="#C9DAE4" font-size="9">库拉托夫斯基禁图1</text>
  <line x1="242" y1="20" x2="242" y2="162" stroke="#2C3F4A" stroke-dasharray="3 3"/>
  <!-- Panel 3: K3,3 -->
  <text x="302" y="20" text-anchor="middle" fill="#FFD84D" font-size="10.5" font-weight="800">K₃,₃ ×非平面</text>
  <line x1="266" y1="54" x2="266" y2="114" stroke="#5CCBFF" stroke-width="1.6"/>
  <line x1="266" y1="54" x2="302" y2="114" stroke="#5CCBFF" stroke-width="1.6"/>
  <line x1="266" y1="54" x2="338" y2="114" stroke="#5CCBFF" stroke-width="1.6"/>
  <line x1="302" y1="54" x2="266" y2="114" stroke="#5CCBFF" stroke-width="1.6"/>
  <line x1="302" y1="54" x2="302" y2="114" stroke="#5CCBFF" stroke-width="1.6"/>
  <line x1="302" y1="54" x2="338" y2="114" stroke="#5CCBFF" stroke-width="1.6"/>
  <line x1="338" y1="54" x2="266" y2="114" stroke="#5CCBFF" stroke-width="1.6"/>
  <line x1="338" y1="54" x2="302" y2="114" stroke="#5CCBFF" stroke-width="1.6"/>
  <line x1="338" y1="54" x2="338" y2="114" stroke="#5CCBFF" stroke-width="1.6"/>
  <circle cx="266" cy="54" r="6" fill="#FF4B4B"/><circle cx="302" cy="54" r="6" fill="#FF4B4B"/><circle cx="338" cy="54" r="6" fill="#FF4B4B"/>
  <circle cx="266" cy="114" r="6" fill="#1CB0F6"/><circle cx="302" cy="114" r="6" fill="#1CB0F6"/><circle cx="338" cy="114" r="6" fill="#1CB0F6"/>
  <text x="302" y="144" text-anchor="middle" fill="#FFD84D" font-size="9.5">无△: m=9 &gt; 2n−4=8</text>
  <text x="302" y="159" text-anchor="middle" fill="#C9DAE4" font-size="9">库拉托夫斯基禁图2</text>
</svg>`);

// 16. 二部图 2-着色判定 + 课程冲突图 3-着色 & 覆盖/独立互补图
export const SVG_BIPARTITE_COLOR = wrap(`
<svg viewBox="0 0 360 176" role="img" aria-label="二部图无奇圈与排考3着色图解">
  <rect width="360" height="176" rx="14" fill="#18252E"/>
  <!-- Left: Bipartite C4 vs Odd cycle C3 -->
  <text x="86" y="20" text-anchor="middle" fill="#8BE9B5" font-size="10.5" font-weight="800">偶圈可2色 · 奇圈必撞色</text>
  <rect x="26" y="44" width="52" height="52" fill="none" stroke="#5CCBFF" stroke-width="2.2"/>
  <circle cx="26" cy="44" r="8" fill="#58CC02"/><circle cx="78" cy="44" r="8" fill="#1CB0F6"/>
  <circle cx="78" cy="96" r="8" fill="#58CC02"/><circle cx="26" cy="96" r="8" fill="#1CB0F6"/>
  <text x="52" y="118" text-anchor="middle" fill="#8BE9B5" font-size="9.5">C₄: χ=2 ✓二部</text>
  <polygon points="134,44 108,96 160,96" fill="none" stroke="#FF7A7A" stroke-width="2.2"/>
  <circle cx="134" cy="44" r="8" fill="#58CC02"/><circle cx="108" cy="96" r="8" fill="#1CB0F6"/><circle cx="160" cy="96" r="8" fill="#FFC800"/>
  <text x="134" y="118" text-anchor="middle" fill="#FF8E8E" font-size="9.5">C₃: χ=3 ×非二部</text>
  <text x="90" y="152" text-anchor="middle" fill="#C9DAE4" font-size="9.5">二部图 ⇔ 不含任何奇数长度回路</text>
  <line x1="184" y1="20" x2="184" y2="162" stroke="#2C3F4A" stroke-dasharray="4 4"/>
  <!-- Right: 4-Course Conflict Graph (K4 - C1C4) 3-Coloring -->
  <text x="272" y="20" text-anchor="middle" fill="#FFD84D" font-size="10.5" font-weight="800">排考冲突图 (K₄缺边) 3-着色</text>
  <line x1="224" y1="84" x2="272" y2="46" stroke="#5CCBFF" stroke-width="2.2"/>
  <line x1="224" y1="84" x2="272" y2="122" stroke="#5CCBFF" stroke-width="2.2"/>
  <line x1="272" y1="46" x2="272" y2="122" stroke="#5CCBFF" stroke-width="2.2"/>
  <line x1="272" y1="46" x2="320" y2="84" stroke="#5CCBFF" stroke-width="2.2"/>
  <line x1="272" y1="122" x2="320" y2="84" stroke="#5CCBFF" stroke-width="2.2"/>
  <circle cx="224" cy="84" r="13" fill="#58CC02"/><text x="224" y="88" text-anchor="middle" fill="#FFF" font-size="10.5" font-weight="900">C₁</text>
  <circle cx="272" cy="46" r="13" fill="#1CB0F6"/><text x="272" y="50" text-anchor="middle" fill="#FFF" font-size="10.5" font-weight="900">C₂</text>
  <circle cx="272" cy="122" r="13" fill="#FFC800"/><text x="272" y="126" text-anchor="middle" fill="#18252E" font-size="10.5" font-weight="900">C₃</text>
  <circle cx="320" cy="84" r="13" fill="#58CC02"/><text x="320" y="88" text-anchor="middle" fill="#FFF" font-size="10.5" font-weight="900">C₄</text>
  <text x="272" y="148" text-anchor="middle" fill="#8BE9B5" font-size="9.5">独立集 {C₁,C₄} 同色(时段1)</text>
  <text x="272" y="163" text-anchor="middle" fill="#C9DAE4" font-size="9.5">含△ ⇒ χ=3 · α₀(2)+β₀(2)=4</text>
</svg>`);

// 17. 前缀码二叉树判定图（合法叶码 vs 非法内节点碰撞）
export const SVG_PREFIX_TREE = wrap(`
<svg viewBox="0 0 360 156" role="img" aria-label="前缀码二叉树合法与冲突对比">
  <rect width="360" height="156" rx="14" fill="#18252E"/>
  <!-- Left: Valid prefix tree -->
  <text x="90" y="20" text-anchor="middle" fill="#8BE9B5" font-size="10.5" font-weight="800">✓ 合法前缀码（全在树叶）</text>
  <line x1="90" y1="38" x2="48" y2="78" stroke="#5CCBFF" stroke-width="2.2"/><text x="62" y="55" fill="#8BE9B5" font-size="10">0</text>
  <line x1="90" y1="38" x2="132" y2="78" stroke="#5CCBFF" stroke-width="2.2"/><text x="118" y="55" fill="#FFD84D" font-size="10">1</text>
  <line x1="132" y1="78" x2="106" y2="118" stroke="#5CCBFF" stroke-width="2.2"/><text x="111" y="99" fill="#8BE9B5" font-size="10">0</text>
  <line x1="132" y1="78" x2="158" y2="118" stroke="#5CCBFF" stroke-width="2.2"/><text x="152" y="99" fill="#FFD84D" font-size="10">1</text>
  <circle cx="90" cy="38" r="8" fill="#3C5361"/>
  <circle cx="48" cy="78" r="13" fill="#58CC02"/><text x="48" y="82" text-anchor="middle" fill="#FFF" font-size="10" font-weight="900">0</text>
  <circle cx="132" cy="78" r="8" fill="#3C5361"/>
  <circle cx="106" cy="118" r="13" fill="#58CC02"/><text x="106" y="122" text-anchor="middle" fill="#FFF" font-size="10" font-weight="900">10</text>
  <circle cx="158" cy="118" r="13" fill="#58CC02"/><text x="158" y="122" text-anchor="middle" fill="#FFF" font-size="10" font-weight="900">11</text>
  <text x="90" y="146" text-anchor="middle" fill="#C9DAE4" font-size="9.5">任何码字都不是别的码字前缀</text>
  <line x1="184" y1="20" x2="184" y2="146" stroke="#2C3F4A" stroke-dasharray="4 4"/>
  <!-- Right: Invalid prefix tree -->
  <text x="272" y="20" text-anchor="middle" fill="#FF8E8E" font-size="10.5" font-weight="800">✗ 非法前缀码（0 与 01 撞车）</text>
  <line x1="272" y1="38" x2="236" y2="78" stroke="#FF7A7A" stroke-width="2.4"/><text x="246" y="55" fill="#FF8E8E" font-size="10">0</text>
  <line x1="272" y1="38" x2="312" y2="78" stroke="#5CCBFF" stroke-width="2.2"/><text x="299" y="55" fill="#FFD84D" font-size="10">1</text>
  <line x1="236" y1="78" x2="262" y2="118" stroke="#FF4B4B" stroke-width="2.6"/><text x="256" y="99" fill="#FF8E8E" font-size="10">1</text>
  <circle cx="272" cy="38" r="8" fill="#3C5361"/>
  <circle cx="236" cy="78" r="13" fill="#FF4B4B" stroke="#FFD84D" stroke-width="2"/><text x="236" y="82" text-anchor="middle" fill="#FFF" font-size="10" font-weight="900">0!</text>
  <circle cx="312" cy="78" r="13" fill="#58CC02"/><text x="312" y="82" text-anchor="middle" fill="#FFF" font-size="10" font-weight="900">1</text>
  <circle cx="262" cy="118" r="13" fill="#FF4B4B"/><text x="262" y="122" text-anchor="middle" fill="#FFF" font-size="10" font-weight="900">01</text>
  <text x="272" y="146" text-anchor="middle" fill="#FF8E8E" font-size="9.5">码字 0 占了 01 的祖先节点 ⇒ 解码歧义</text>
</svg>`);
