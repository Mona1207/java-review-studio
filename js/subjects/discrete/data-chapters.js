// ============================================================================
// subjects/discrete/data-chapters.js
// 严格对应《离散数学（第2版）》（屈婉玲、耿素云、张立昂，高等教育出版社，ISBN 978-7-04-041908-5）
// 全书 6 大部分 × 19 章完整知识点、章节小结、可视化图解、经典例题与课后重点
// ============================================================================

export const CHAPTERS = [
  // ==========================================================================
  // 第 1 部分 · 数理逻辑（第 1 ~ 5 章）
  // ==========================================================================
  {
    id: 'dm-part-1',
    num: '第 1 篇',
    shortTitle: '数理逻辑',
    title: '第 1 部分 · 数理逻辑（第 1 ~ 5 章）',
    sections: [
      {
        id: 'dm-1', numStr: '01', shortLabel: '命题与赋值',
        title: '第 1 章 命题逻辑的基本概念',
        subSections: '1.1 命题与联结词 · 1.2 命题公式及其赋值',
        goal: '辨别命题与悖论，吃透 5 大联结词真值与蕴含陷阱，掌握真值表与公式 3 分类。',
        points: [
          { tags: ['必考'], html: '<strong>命题定义（1.1）</strong>：能判断真假的<strong>陈述句</strong>（唯一真值 0 或 1）。疑问句、祈使句、感叹句、含自由变量的开语句（如 <code>x + 1 > 3</code>）以及<strong>悖论</strong>（“我正在说谎”）均不是命题；但客观真值暂未证实的陈述句（如“2050年元旦下雪”）是命题！' },
          { tags: ['必考'], html: '<strong>5 大联结词优先级</strong>：<code>¬</code> &gt; <code>∧</code> &gt; <code>∨</code> &gt; <code>→</code> &gt; <code>↔</code>。其中最易错的是<strong>蕴含 p → q</strong>：<strong>只有“前真后假（1 → 0）”时为假</strong>，其余皆真（假前件推出任何结论都为真，称为“善意推定”）。' },
          { tags: ['必考'], html: '<strong>自然语言符号化坑点</strong>：“只要 p 就 q”、“如果 p 则 q”、“p 仅当 q”均写为 <code>p → q</code>；“<strong>只有 p 才 q</strong>”、“除非 p 否则 ¬q”均写为 <code>q → p</code>（p 是必要条件放右边！）。' },
          { tags: ['必备'], html: '<strong>合式公式与赋值（1.2）</strong>：含 n 个命题变项的公式共有 <code>2ⁿ</code> 组赋值；按真值分为<strong>重言式（永真式）</strong>、<strong>矛盾式（永假式）</strong>与<strong>可满足式</strong>（非矛盾式，包含重言式！）。' }
        ],
        tableTitle: '5 大逻辑联结词真值速查表（矩阵）',
        tableMatrix: true,
        table: {
          headers: ['p', 'q', '¬p', 'p∧q', 'p∨q', 'p→q', 'p↔q'],
          rows: [
            ['0', '0', '1', '0', '0', '<strong>1</strong>', '1'],
            ['0', '1', '1', '0', '1', '<strong>1</strong>', '0'],
            ['1', '0', '0', '0', '1', '<strong style="color:var(--coral-text)">0</strong>', '0'],
            ['1', '1', '0', '1', '1', '<strong>1</strong>', '1']
          ]
        },
        formulaTitle: '课本经典例题 · 命题符号化 & 重言式判定',
        formulaCard: `【例 1.1】“只有努力学习(p)，才能考好(q)” ⇒ q → p  // 只有…才…：前件放右边！
【例 1.2】“除非你去(p)，否则我不去(¬q)” ⇒ ¬p → ¬q ⇔ q → p
【例 1.3】判断 (p → q) ↔ (¬q → ¬p) 的类型：
  遍历 4 组赋值 (00,01,10,11)，左右真值恒相等 ⇒ 永真式（重言式）！
【章节小结】命题=可判真假陈述句；记住 1→0 唯一为假；n 变项有 2ⁿ 行真值表。`,
        callout: { type: 'amber', title: '第 1 章小结 · 考场必背红线', text: '“可满足式”包括<strong>重言式</strong>和<strong>非重言可满足式</strong>！判断公式是否矛盾，只需看是否存在至少一组<strong>成真赋值</strong>。' },
        practice: {
          q: '（课本习题 1 经典）将命题“只有不下雨（p），我才去公园（q）”正确符号化为（ ）。',
          options: ['A. p → q', 'B. q → p', 'C. ¬p → q', 'D. p ↔ q'],
          answer: 1,
          explain: '“只有 p 才 q”中 p 是 q 的必要条件（若去了公园 q，必然没下雨 p），故符号化为 q → p。'
        }
      },
      {
        id: 'dm-2', numStr: '02', shortLabel: '等值与范式',
        title: '第 2 章 命题逻辑等值演算',
        subSections: '2.1 等值式 · 2.2 析取/合取范式 · 2.3 联结词完备集 · 2.4 可满足性与消解法',
        goal: '熟背核心等值律，10 秒互求主析取范式（PDNF）与主合取范式（PCNF），秒判完备集。',
        points: [
          { tags: ['必考'], html: '<strong>核心等值式（2.1）</strong>：蕴含等值式 <code>p → q ⇔ ¬p ∨ q</code>；等价等值式 <code>p ↔ q ⇔ (p→q)∧(q→p)</code>；德摩根律 <code>¬(p∨q) ⇔ ¬p∧¬q</code>；吸收律 <code>p∨(p∧q) ⇔ p</code>；分配律 <code>p∨(q∧r) ⇔ (p∨q)∧(p∨r)</code>。' },
          { tags: ['必考'], html: '<strong>极小项 mᵢ 与极大项 Mᵢ（2.2）</strong>：n 个变项按字典序排，极小项（合取式）中<strong>原变项取 1、否定取 0</strong>；极大项（析取式）中<strong>原变项取 0、否定取 1</strong>！如 3 变项：<code>m₅(101) = p∧¬q∧r</code>，<code>M₅(101) = ¬p∨q∨¬r</code>。' },
          { tags: ['必考'], html: '<strong>主范式互补秒杀</strong>：任何公式的主析取范式（成真赋值下标集合）与主合取范式（成假赋值下标集合）下标<strong>恰好互补</strong>（并集为 <code>{0,1,…,2ⁿ−1}</code>）！重言式主析取含全部 <code>2ⁿ</code> 个极小项、主合取为 1（空）。' },
          { tags: ['必备'], html: '<strong>联结词完备集（2.3）与消解（2.4）</strong>：常见最小完备集：<code>{¬, ∧}</code>、<code>{¬, ∨}</code>、<code>{¬, →}</code>、单元素完备集 <strong><code>{↑}</code>（与非）</strong>、<strong><code>{↓}</code>（或非）</strong>。<code>{∧, ∨}</code> 与 <code>{→, ↔}</code> 都不是完备集（全取 1 时无法生成 0）。' }
        ],
        tableTitle: '2 变项极小项 mᵢ 与极大项 Mᵢ 对照表',
        table: {
          headers: ['编号 i (二进制)', '赋值 (p, q)', '极小项 mᵢ（仅此处为 1）', '极大项 Mᵢ（仅此处为 0）'],
          rows: [
            ['<code>0 (00)</code>', '(0, 0)', '<code>¬p ∧ ¬q</code>', '<code>p ∨ q</code>'],
            ['<code>1 (01)</code>', '(0, 1)', '<code>¬p ∧ q</code>', '<code>p ∨ ¬q</code>'],
            ['<code>2 (10)</code>', '(1, 0)', '<code>p ∧ ¬q</code>', '<code>¬p ∨ q</code>'],
            ['<code>3 (11)</code>', '(1, 1)', '<code>p ∧ q</code>', '<code>¬p ∨ ¬q</code>']
          ]
        },
        formulaTitle: '课本经典例题 · 求 (p → q) ∧ r 的主析取与主合取范式',
        formulaCard: `【步骤 1】消去 →： (p → q) ∧ r ⇔ (¬p ∨ q) ∧ r ⇔ (¬p ∧ r) ∨ (q ∧ r)
【步骤 2】补齐缺项变项（利用 A ⇔ A∧(x∨¬x)）：
  ¬p ∧ r ⇔ ¬p ∧ (q ∨ ¬q) ∧ r ⇔ (¬p∧¬q∧r) ∨ (¬p∧q∧r) = m₁ ∨ m₃
  q ∧ r  ⇔ (p ∨ ¬p) ∧ q ∧ r ⇔ (¬p∧q∧r) ∨ (p∧q∧r)   = m₃ ∨ m₇
【步骤 3】去重排序得主析取范式（PDNF）：
  ∑(1, 3, 7) = m₁ ∨ m₃ ∨ m₇
【步骤 4】取 0..7 补集瞬间得主合取范式（PCNF）：
  ∏(0, 2, 4, 5, 6) = M₀ ∧ M₂ ∧ M₄ ∧ M₅ ∧ M₆`,
        callout: { type: 'teal', title: '第 2 章小结 · 期末必考计算大题', text: '求主范式永远有两条路：① 等值演算补项；② 直接列真值表读出成真行下标得 <code>∑(...)</code>，剩下下标就是 <code>∏(...)</code>！考试先算主析取再取补集写主合取，零失误。' },
        practice: {
          q: '（课本经典）已知 2 变项公式 A 的主析取范式为 m₁ ∨ m₃，则 A 的主合取范式为（ ）。',
          options: ['A. M₁ ∧ M₃', 'B. M₀ ∧ M₂', 'C. M₀ ∨ M₂', 'D. M₁ ∨ M₃'],
          answer: 1,
          explain: '2 变项全集下标为 {0,1,2,3}，成真赋值为 {1,3}，故成假赋值为补集 {0,2}，主合取范式为 M₀ ∧ M₂。'
        }
      },
      {
        id: 'dm-3', numStr: '03', shortLabel: '自然推理 P',
        title: '第 3 章 命题逻辑的推理理论',
        subSections: '3.1 推理的形式结构 · 3.2 自然推理系统 P · 3.3 消解证明法',
        goal: '掌握推理有效的判定条件，熟练运用自然推理系统 P 的直接证法、附加前提（CP）与归谬法。',
        points: [
          { tags: ['必考'], html: '<strong>推理有效充要条件（3.1）</strong>：前提 <code>A₁, A₂, …, Aₖ</code> 推出结论 B 有效（记作 <code>A₁∧…∧Aₖ ⇒ B</code>）⇔ 蕴含式 <strong><code>(A₁∧…∧Aₖ) → B</code> 是重言式</strong>。' },
          { tags: ['必考'], html: '<strong>自然推理系统 P 三大法宝（3.2）</strong>：① <strong>直接证明法</strong>（用假言推理 MP、拒取式 MT、析取三段论 DS、假言三段论 HS）；② <strong>附加前提证明法（CP 规则）</strong>（结论是 <code>C → D</code> 时，把 C 当新前提只需证 D！）；③ <strong>归谬法（反证法）</strong>（把 <code>¬B</code> 加入前提推出矛盾 <code>R ∧ ¬R</code>）。' },
          { tags: ['必备'], html: '<strong>消解证明法（3.3）</strong>：将所有前提和<strong>结论的否定 ¬B</strong> 都化为合取范式写成子句集，反复用互补文字消解 <code>(L∨C₁), (¬L∨C₂) ⇒ C₁∨C₂</code>，只要推出<strong>空子句 □</strong> 即证推理有效！' }
        ],
        tableTitle: '自然推理系统 P 高频 6 条推理定律',
        table: {
          headers: ['规则名', '推理形式', '大白话速记'],
          rows: [
            ['<strong>假言推理 (MP)</strong>', '<code>(p→q) ∧ p ⇒ q</code>', '条件成立，结论必真'],
            ['<strong>拒取式 (MT)</strong>', '<code>(p→q) ∧ ¬q ⇒ ¬p</code>', '结论假了，条件必假'],
            ['<strong>析取三段论 (DS)</strong>', '<code>(p∨q) ∧ ¬p ⇒ q</code>', '二选一排掉一个，剩另一个'],
            ['<strong>假言三段论 (HS)</strong>', '<code>(p→q) ∧ (q→r) ⇒ p→r</code>', '逻辑多米诺传递链'],
            ['<strong>化简 / 附加</strong>', '<code>p∧q ⇒ p</code>；<code>p ⇒ p∨q</code>', '合取可拆，析取可随便加'],
            ['<strong>CP 附加前提</strong>', '证 <code>Γ ⊢ C→D</code> ⇔ 证 <code>Γ,C ⊢ D</code>', '结论带箭头，前件拖进前提！']
          ]
        },
        formulaTitle: '课本经典例题 · 用 CP 规则证明前提 p→(q→r), ¬s∨p, q 推出 s→r',
        formulaCard: `前提：p → (q → r)，¬s ∨ p，q    结论：s → r
① s             附加前提引入（CP 规则：把结论前件 s 拖进来！）
② ¬s ∨ p        前提引入
③ p             ①② 析取三段论（由 s 与 ¬s∨p 得 p）
④ p → (q → r)   前提引入
⑤ q → r         ③④ 假言推理（MP）
⑥ q             前提引入
⑦ r             ⑤⑥ 假言推理（MP）
⑧ s → r         ①⑦ CP 规则，证毕！`,
        callout: { type: 'indigo', title: '第 3 章小结 · 选证法诀窍', text: '结论形如 <code>A → B</code> → 首选 <strong>CP 附加前提法</strong>；结论是单个字母或否定，或前提里全是析取/蕴含不好直推 → 果断上<strong>归谬法</strong>（加 ¬结论 推矛盾）！' },
        practice: {
          q: '（课本重点）在自然推理系统 P 中，欲证明前提集 Γ 能有效推出结论 (p → q)，使用附加前提证明法（CP 规则）应（ ）。',
          options: [
            'A. 把 ¬(p → q) 加入前提，推导矛盾',
            'B. 把 p 作为附加前提加入 Γ，只需推导出 q',
            'C. 把 q 作为附加前提加入 Γ，只需推导出 p',
            'D. 把 ¬p 加入前提，推导 ¬q'
          ],
          answer: 1,
          explain: 'CP 规则核心：证明 Γ ⊢ p → q 等价于将结论前件 p 纳入前提，证明 Γ ∪ {p} ⊢ q。'
        }
      },
      {
        id: 'dm-4', numStr: '04', shortLabel: '一阶谓词概念',
        title: '第 4 章 一阶逻辑基本概念',
        subSections: '4.1 一阶逻辑命题符号化 · 4.2 一阶逻辑公式及其解释',
        goal: '牢记“全称配蕴含、存在配合取”铁律，精准区分约束变元与自由变元，会算有限域解释真值。',
        points: [
          { tags: ['必考'], html: '<strong>一阶逻辑符号化黄金铁律（4.1）</strong>：涉及特性谓词 <code>F(x)</code> 时，<strong>全称量词 ∀x 后面配蕴含 →</strong>（“所有 F 都是 G”：<code>∀x(F(x) → G(x))</code>）；<strong>存在量词 ∃x 后面配合取 ∧</strong>（“有的 F 是 G”：<code>∃x(F(x) ∧ G(x))</code>）！配反直接 0 分！' },
          { tags: ['必考'], html: '<strong>约束出现 vs 自由出现（4.2）</strong>：在量词 <code>∀x</code> 或 <code>∃x</code> 辖域内的 x 为<strong>约束出现</strong>，否则为<strong>自由出现</strong>；不含任何自由出现个体变项的公式叫<strong>闭式</strong>（给定解释后就有确定真值）。' },
          { tags: ['必考'], html: '<strong>有限个体域消去量词</strong>：若个体域 <code>D = {a, b}</code>，则 <code>∀x A(x) ⇔ A(a) ∧ A(b)</code>（全都要真），<code>∃x A(x) ⇔ A(a) ∨ A(b)</code>（至少一个真）。' },
          { tags: ['必备'], html: '<strong>公式三分类</strong>：在一切解释下均为真 = <strong>逻辑有效式（永真式）</strong>；一切解释下均为假 = <strong>矛盾式</strong>；至少一个解释下为真 = <strong>可满足式</strong>。注意：<code>∀x∃y L(x,y)</code> 与 <code>∃y∀x L(x,y)</code> <strong>不等值</strong>（后者更强！）。' }
        ],
        tableTitle: '四大直言命题一阶逻辑符号化模板',
        table: {
          headers: ['中文句型', '一阶符号化公式', '高频踩坑警示'],
          rows: [
            ['所有 S 都是 P', '<code>∀x(S(x) → P(x))</code>', '绝不能写 <code>∀x(S(x)∧P(x))</code>（意为宇宙万物都是 S）'],
            ['有的 S 是 P', '<code>∃x(S(x) ∧ P(x))</code>', '绝不能写 <code>∃x(S(x)→P(x))</code>（只要有非 S 就恒真）'],
            ['没有 S 是 P', '<code>∀x(S(x) → ¬P(x))</code>', '等价于 <code>¬∃x(S(x) ∧ P(x))</code>'],
            ['并非所有 S 都是 P', '<code>∃x(S(x) ∧ ¬P(x))</code>', '即“有的 S 不是 P”，切勿写成 <code>∀x(S→¬P)</code>']
          ]
        },
        formulaTitle: '课本经典例题 · 多元量词顺序与有限域求真值',
        formulaCard: `【例 4.1】“每个人都喜欢某个人” vs “存在一个人，所有人都喜欢他”：
  ∀x(P(x) → ∃y(P(y) ∧ L(x,y)))   // 每个人喜欢的 y 可以不同
  ∃y(P(y) ∧ ∀x(P(x) → L(x,y)))   // 同一个万人迷 y（严格更强！）
【例 4.2】个体域 D={1, 2}，F(1)=1, F(2)=0, G(1)=0, G(2)=1：
  ∀x(F(x) ∨ G(x)) ⇔ (F(1)∨G(1)) ∧ (F(2)∨G(2)) = (1∨0) ∧ (0∨1) = 1`,
        callout: { type: 'red', title: '第 4 章小结 · 避开头号失分点', text: '全总个体域下务必写上特性谓词 <code>M(x)</code>，且紧记 <strong>∀ 配 →、∃ 配 ∧</strong>；同一变元在一个公式里可以同时既有自由出现又有约束出现（此时必须用换名规则区分）。' },
        practice: {
          q: '（课本习题 4 经典）设 M(x)：x 是人，C(x)：x 聪明，在全总个体域中，“并非所有人都聪明”的正确符号化为（ ）。',
          options: [
            'A. ∀x(M(x) → ¬C(x))',
            'B. ¬∀x(M(x) ∧ C(x))',
            'C. ∃x(M(x) ∧ ¬C(x))',
            'D. ∃x(M(x) → ¬C(x))'
          ],
          answer: 2,
          explain: '¬∀x(M(x)→C(x)) ⇔ ∃x¬(¬M(x)∨C(x)) ⇔ ∃x(M(x) ∧ ¬C(x))，即“存在一些人不聪明”。'
        }
      },
      {
        id: 'dm-5', numStr: '05', shortLabel: '一阶演算推理',
        title: '第 5 章 一阶逻辑等值演算与推理',
        subSections: '5.1 一阶等值式与置换规则 · 5.2 前束范式 · 5.3 一阶逻辑推理理论',
        goal: '掌握量词否定/分配/辖域收缩等值式，熟练化前束范式，避开 UI/UG/EI/EG 四条规则的全部禁区。',
        points: [
          { tags: ['必考'], html: '<strong>量词否定等值式（5.1）</strong>：<code>¬∀x A(x) ⇔ ∃x ¬A(x)</code>；<code>¬∃x A(x) ⇔ ∀x ¬A(x)</code>（否定穿量词，量词要翻转！）。' },
          { tags: ['必考'], html: '<strong>量词分配铁律（期末头号陷阱！）</strong>：<strong>∀ 只对 ∧ 分配</strong>（<code>∀x(A∧B) ⇔ ∀xA ∧ ∀xB</code>），不对 ∨ 分配！<strong>∃ 只对 ∨ 分配</strong>（<code>∃x(A∨B) ⇔ ∃xA ∨ ∃xB</code>），不对 ∧ 分配！' },
          { tags: ['必考'], html: '<strong>前束范式（5.2）</strong>：形如 <code>Q₁x₁ Q₂x₂ … Qₖxₖ B</code>，所有量词全移到最前面、前面无否定、辖域一直延伸到末尾。若移出的量词在 <code>→</code> 前件中（如 <code>∀x A(x) → B</code>），拖出到前面时量词要<strong>翻转</strong>为 <code>∃x(A(x) → B)</code>！' },
          { tags: ['必考'], html: '<strong>一阶推理四规则 UI/UG/EI/EG（5.3）</strong>：<strong>先用 EI（存在指定，取全新常量 c）再用 UI（全称指定，可用同一 c）</strong>！绝不能反序（若先 UI 取 c 再 EI 取同一个 c 会犯“张冠李戴”致命错误）！' }
        ],
        tableTitle: '量词辖域收缩与扩张（设 B 中不含自由变元 x）',
        table: {
          headers: ['原公式', '量词移到最前（前束化）', '是否翻转量词'],
          rows: [
            ['<code>∀x A(x) ∨ B</code> / <code>∧ B</code>', '<code>∀x(A(x) ∨ B)</code> / <code>∧ B</code>', '不翻转'],
            ['<code>B → ∀x A(x)</code>（后件）', '<code>∀x(B → A(x))</code>', '不翻转'],
            ['<code>∀x A(x) → B</code>（<strong>前件!</strong>）', '<code>∃x(A(x) → B)</code>', '<strong>必须翻转 ∀→∃</strong>'],
            ['<code>∃x A(x) → B</code>（<strong>前件!</strong>）', '<code>∀x(A(x) → B)</code>', '<strong>必须翻转 ∃→∀</strong>']
          ]
        },
        formulaTitle: '课本经典例题 · 化前束范式 & 一阶推理先 EI 后 UI',
        formulaCard: `【前束范式例】化 ∀x F(x) → ∃x G(x) 为前束范式：
  ① 换名防冲突：∀x F(x) → ∃y G(y)
  ② 前件 ∀x 提出来翻转，后件 ∃y 提出来不变：
     ⇔ ∃x ∃y (F(x) → G(y))   // 注意前束范式不唯一，也可写 ∃y∃x(...)
【推理铁律】前提 ∀x(F(x)→G(x)), ∃x F(x) 推出 ∃x G(x)：
  ① ∃x F(x)            前提引入
  ② F(c)               ① EI（先消存在，选新常量 c！）
  ③ ∀x(F(x)→G(x))      前提引入
  ④ F(c) → G(c)        ③ UI（再用同一个 c！）
  ⑤ G(c)               ②④ MP
  ⑥ ∃x G(x)            ⑤ EG，证毕！`,
        callout: { type: 'amber', title: '第 5 章小结 · 两大必考陷阱', text: '① 量词在 <code>→</code> <strong>前件</strong>中提出必须翻转（因为 <code>A→B ⇔ ¬A∨B</code> 藏着否定号！）；② 一阶推理永远 <strong>先 EI 后 UI</strong>！' },
        practice: {
          q: '（课本重点）下列一阶逻辑公式中，一定是等值式（永真等价）的是（ ）。',
          options: [
            'A. ∀x(A(x) ∨ B(x)) ⇔ ∀x A(x) ∨ ∀x B(x)',
            'B. ∃x(A(x) ∧ B(x)) ⇔ ∃x A(x) ∧ ∃x B(x)',
            'C. ∀x(A(x) ∧ B(x)) ⇔ ∀x A(x) ∧ ∀x B(x)',
            'D. ∀x A(x) → B ⇔ ∀x(A(x) → B)（B 不含 x）'
          ],
          answer: 2,
          explain: '∀ 只对 ∧ 分配，∃ 只对 ∨ 分配；D 错在 ∀x 位于蕴含前件，提出后必须翻转为 ∃x(A(x)→B)。'
        }
      }
    ]
  },

  // ==========================================================================
  // 第 2 部分 · 集合论（第 6 ~ 8 章）
  // ==========================================================================
  {
    id: 'dm-part-2',
    num: '第 2 篇',
    shortTitle: '集合论',
    title: '第 2 部分 · 集合论（第 6 ~ 8 章）',
    sections: [
      {
        id: 'dm-6', numStr: '06', shortLabel: '集合与容斥',
        title: '第 6 章 集合代数',
        subSections: '6.1 集合的基本概念 · 6.2 集合的运算 · 6.3 有穷集的计数 · 6.4 集合恒等式',
        goal: '分清 ∈ 与 ⊆ 及幂集 P(∅)，掌握对称差 ⊕ 运算规律，熟练运用容斥原理计数。',
        points: [
          { tags: ['必考'], html: '<strong>属于 ∈ vs 包含 ⊆ 与幂集（6.1）</strong>：<code>∅</code> 是任何集合的子集（<code>∅ ⊆ A</code>），但未必是元素！n 元集 A 的幂集 <code>P(A)</code> 共有 <strong><code>2ⁿ</code></strong> 个元素。必考易错：<code>P(∅) = {∅}</code>（1 元），<code>P(P(∅)) = {∅, {∅}}</code>（2 元）！' },
          { tags: ['必考'], html: '<strong>五大集合运算与对称差 ⊕（6.2）</strong>：<code>A ⊕ B = (A − B) ∪ (B − A) = (A ∪ B) − (A ∩ B)</code>。对称差满足交换律、结合律、<code>A ⊕ ∅ = A</code>、<strong><code>A ⊕ A = ∅</code></strong>，且若 <code>A ⊕ B = A ⊕ C</code> 可直接消去得 <code>B = C</code>！' },
          { tags: ['必考'], html: '<strong>容斥原理（包含排斥原理，6.3）</strong>：三集合公式 <code>|A∪B∪C| = |A|+|B|+|C| − |A∩B| − |A∩C| − |B∩C| + |A∩B∩C|</code>（奇加偶减！），求“都不满足”用全集 <code>|S| − |A∪B∪C|</code>。' },
          { tags: ['必备'], html: '<strong>集合恒等式（6.4）</strong>：与命题等值式一一对应（<code>∪↔∨, ∩↔∧, ~↔¬, E↔1, ∅↔0</code>），特别注意相对补 <code>A − B = A ∩ ~B</code>，以及 <code>A ⊆ B ⇔ A∩B=A ⇔ A∪B=B ⇔ A−B=∅</code>。' }
        ],
        tableTitle: '集合运算与逻辑联结词对应速查',
        table: {
          headers: ['集合运算', '定义方式', '关键性质 / 考场提醒'],
          rows: [
            ['<strong>幂集 P(A)</strong>', '<code>{x | x ⊆ A}</code>', '<code>|P(A)| = 2^|A|</code>；<code>P(∅) = {∅} ≠ ∅</code>'],
            ['<strong>相对补 A − B</strong>', '<code>{x | x∈A ∧ x∉B}</code>', '等价于 <code>A ∩ ~B</code>；不满足交换律'],
            ['<strong>对称差 A ⊕ B</strong>', '<code>(A−B) ∪ (B−A)</code>', '<code>A⊕A = ∅</code>，<code>A⊕∅ = A</code>，满足消去律'],
            ['<strong>广义并/交</strong>', '<code>⋃A</code> / <code>⋂A</code>', '剥掉最外层括号：<code>⋃{{1,2},{2,3}} = {1,2,3}</code>']
          ]
        },
        formulaTitle: '课本经典例题 · 容斥原理求 1~1000 中不能被 5,6,8 整除的个数',
        formulaCard: `设 S = {1..1000}，A/B/C 分别为能被 5 / 6 / 8 整除的数：
  |A| = ⌊1000/5⌋ = 200，|B| = ⌊1000/6⌋ = 166，|C| = ⌊1000/8⌋ = 125
  |A∩B| = ⌊1000/lcm(5,6)⌋ = ⌊1000/30⌋ = 33
  |A∩C| = ⌊1000/40⌋ = 25，|B∩C| = ⌊1000/24⌋ = 41   // 注意 lcm(6,8)=24 不是 48！
  |A∩B∩C| = ⌊1000/lcm(5,6,8)⌋ = ⌊1000/120⌋ = 8
  |A∪B∪C| = 200+166+125 − (33+25+41) + 8 = 400
  不能被 5,6,8 整除的个数 = 1000 − 400 = 600！`,
        callout: { type: 'teal', title: '第 6 章小结 · 两大必踩坑', text: '① 算 <code>|B∩C|</code> 时一定要取<strong>最小公倍数 lcm(6,8)=24</strong>，千万别直接 6×8=48！② 区分 <code>∅ ∈ {∅}</code>（真）与 <code>∅ ⊆ {∅}</code>（也真），而 <code>{∅} ∈ {∅}</code> 为假！' },
        practice: {
          q: '（课本习题 6 经典）设 A = {a, {a}}，则幂集 P(A) 中共有几个元素，且下列哪个表述为真？（ ）',
          options: [
            'A. 2 个；{a} ⊆ P(A)',
            'B. 4 个；{{a}} ∈ P(A)',
            'C. 4 个；a ∈ P(A)',
            'D. 3 个；∅ ∈ A'
          ],
          answer: 1,
          explain: '|A|=2，故 |P(A)|=2²=4，P(A)={∅, {a}, {{a}}, {a,{a}}}，因此 {{a}} 是 P(A) 的一个元素。'
        }
      },
      {
        id: 'dm-7', numStr: '07', shortLabel: '关系与哈斯图',
        title: '第 7 章 二元关系',
        subSections: '7.1 笛卡儿积 · 7.2-7.3 关系运算 · 7.4 性质 · 7.5 闭包 · 7.6 等价与划分 · 7.7 偏序',
        goal: '本章是全书核心重镇！吃透 5 大性质判定、Warshall 闭包、等价类与第二类 Stirling 数、偏序哈斯图 8 特殊元素。',
        points: [
          { tags: ['必考'], html: '<strong>笛卡儿积与关系数（7.1–7.2）</strong>：<code>|A×B| = |A|·|B|</code>；A 上二元关系是 <code>A×A</code> 的子集，若 <code>|A|=n</code>，A 上共有 <strong><code>2^(n²)</code></strong> 个不同二元关系！' },
          { tags: ['必考'], html: '<strong>复合顺序提醒（7.3）</strong>：屈婉玲教材采用<strong>右复合</strong> <code>F◦G = {&lt;x,z&gt; | ∃y(&lt;x,y&gt;∈G ∧ &lt;y,z&gt;∈F)}</code>（先走右边的 G，再走左边的 F，与函数复合一致！）。注意矩阵乘法 <code>M(F◦G) = M(G)·M(F)</code>（布尔积）。' },
          { tags: ['必考'], html: '<strong>五大性质矩阵秒看（7.4）</strong>：<strong>自反</strong>=主对角线全 1；<strong>反自反</strong>=主对角线全 0；<strong>对称</strong>=矩阵对称；<strong>反对称</strong>=对角线外对称位不同时为 1（主对角线随意！）；<strong>传递</strong>=<code>M² ≤ M</code>（凡有 2 步路必有 1 步直达）。' },
          { tags: ['必考'], html: '<strong>三大闭包与 Warshall（7.5）</strong>：<code>r(R) = R∪I_A</code>；<code>s(R) = R∪R⁻¹</code>；<code>t(R) = R∪R²∪…∪Rⁿ</code>（Warshall 算法按中转点 k=1..n 逐列扫 1 逐行做逻辑或，<code>O(n³)</code> 秒出传递闭包）。注意 <code>tsr(R)</code> 是包含 R 的最小等价关系！' },
          { tags: ['必考'], html: '<strong>等价关系与偏序（7.6–7.7）</strong>：<strong>等价关系</strong> = 自反 + 对称 + 传递，与集合的<strong>划分</strong>一一对应（商集 <code>A/R</code>）；<strong>偏序关系 ≼</strong> = 自反 + <strong>反对称</strong> + 传递，用<strong>哈斯图</strong>（消自环、消传递边、由下到上画）直观表示。' }
        ],
        diagramTitle: '图解：整除偏序 ⟨D₁₂, |⟩ 的哈斯图与 8 特殊元素',
        diagramHtml: `<div class="dm-svg-card">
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
          </svg>
        </div>`,
        tableTitle: '哈斯图 8 个特殊元素速分口诀（子集 B ⊆ A）',
        table: {
          headers: ['概念', '在 B 内部还是全集 A 找', '直观判定方法'],
          rows: [
            ['<strong>极大元 / 极小元</strong>', '只在 <strong>B 内部</strong>找', 'B 中头顶没人 / 脚底没人（可多个）'],
            ['<strong>最大元 / 最小元</strong>', '只在 <strong>B 内部</strong>找', 'B 的唯一老大/老小，能管住 B 中所有人（至多 1 个）'],
            ['<strong>上界 / 下界</strong>', '在全集 <strong>A</strong> 中找', '管得住 B 中所有人的所有祖先 / 被所有人管住的后代'],
            ['<strong>上确界 / 下确界</strong>', '在全集 <strong>A</strong> 中找', '最小的上界（LUB）/ 最大的下界（GLB），未必在 B 内']
          ]
        },
        formulaTitle: '课本经典例题 · 关系性质判定 & 闭包顺序陷阱',
        formulaCard: `【例 7.1】空关系 ∅（非空集 A 上）：
  不自反、反自反、对称、反对称、传递！（注意：对称与反对称可以同时成立！）
【例 7.2】恒等关系 I_A：
  自反、对称、反对称、传递（既是等价关系，又是偏序关系！）
【例 7.3】闭包合成顺序：
  ts(R) ⊇ st(R)！// 先对称再传递（ts）一定保持对称且传递；先传递再对称（st）可能破坏传递性！`,
        callout: { type: 'red', title: '第 7 章小结 · 期末头号压轴章', text: '去「百宝箱 → 实验室」玩一玩<strong>二元关系矩阵仪</strong>和<strong>哈斯图探险仪</strong>，手点 2 分钟胜过死背半小时！' },
        practice: {
          q: '（课本习题 7 经典）设 A = {1, 2, 3, 4, 6, 12}，偏序关系为整除关系 |，子集 B = {2, 3, 6}，则 B 的最大元与下确界（GLB）分别是（ ）。',
          options: ['A. 最大元 6，下确界 1', 'B. 无最大元，下确界 1', 'C. 最大元 6，无下确界', 'D. 最大元 12，下确界 2'],
          answer: 0,
          explain: '在 B={2,3,6} 内，2|6 且 3|6 且 6|6，故 6 是 B 的最大元；B 在全集 A 中的公共因子只有 1，故下界={1}，最大下界 GLB=1（不在 B 内也完全合法！）。'
        }
      },
      {
        id: 'dm-8', numStr: '08', shortLabel: '函数与基数',
        title: '第 8 章 函数',
        subSections: '8.1 函数的定义与性质 · 8.2 复合与反函数 · 8.3 双射与基数 · 8.4 电话系统实例',
        goal: '掌握单射/满射/双射与函数计数公式，吃透复合函数性质传递方向，分清可数集 ℵ₀ 与连续统 ℵ。',
        points: [
          { tags: ['必考'], html: '<strong>函数定义与计数（8.1）</strong>：f: A→B 要求 A 中每个元素都有<strong>唯一</strong>像。若 <code>|A|=m, |B|=n</code>，则共有 <strong><code>nᵐ</code></strong> 个不同函数（记作 <code>Bᴬ</code>）；若 <code>m ≤ n</code>，单射有 <strong><code>P(n,m) = n!/(n−m)!</code></strong> 个；<code>m = n</code> 时双射有 <strong><code>n!</code></strong> 个。' },
          { tags: ['必考'], html: '<strong>复合函数性质传递（8.2 超级高频！）</strong>：设 <code>g◦f</code>（先 f 后 g）：① f,g 均单/满/双射 ⇒ <code>g◦f</code> 必单/满/双射；② <strong>反推必背</strong>：若 <code>g◦f</code> 是单射 ⇒ <strong>先走的 f 必单射</strong>；若 <code>g◦f</code> 是满射 ⇒ <strong>后走的 g 必满射</strong>！（“单看内，满看外”！）' },
          { tags: ['必考'], html: '<strong>反函数存在条件</strong>：函数 f: A→B 存在反函数 <code>f⁻¹</code>（也是函数）⇔ f 是<strong>双射</strong>（既是单射又是满射），且 <code>(g◦f)⁻¹ = f⁻¹ ◦ g⁻¹</code>（脱鞋脱袜倒序！）。' },
          { tags: ['必备'], html: '<strong>集合基数（8.3）</strong>：与自然数集 N 等势的叫<strong>可数无限集</strong>（基数 <code>ℵ₀</code>）：<code>N, Z, Q, N×N</code> 都是可数的！实数集 <code>R</code> 和 <code>(0,1)</code> 不可数（基数 <code>ℵ = 2^ℵ₀</code>，康托尔对角线法证明）。任何集合 <code>|A| &lt; |P(A)|</code>（康托尔定理）。' }
        ],
        tableTitle: '单射、满射、双射对比与复合口诀',
        table: {
          headers: ['性质', '通俗含义（一夫一妻比喻）', '复合反推（若 g◦f 具备）'],
          rows: [
            ['<strong>单射 (Injective)</strong>', '不同输入绝不撞车（一箭一靶）', '<code>g◦f</code> 单射 ⇒ <strong>f 必单射</strong>（单看内）'],
            ['<strong>满射 (Surjective)</strong>', '目标集 B 里没人落单（全覆盖）', '<code>g◦f</code> 满射 ⇒ <strong>g 必满射</strong>（满看外）'],
            ['<strong>双射 (Bijective)</strong>', '单射 + 满射（完美一一配对）', '唯一有反函数 <code>f⁻¹</code> 的条件！']
          ]
        },
        formulaTitle: '课本经典例题 · 复合函数单满射反推 & 构造双射',
        formulaCard: `【例 8.1】|A| = 3, |B| = 2，从 A 到 B 有多少个满射？
  总函数 2³ = 8 个，减去全映到 b₁（1个）和全映到 b₂（1个）⇒ 满射 = 8 − 2 = 6 个！
【例 8.2】构造 N → Z 的双射（证明整数集 Z 可数）：
  f(n) = n/2（n 为偶数），f(n) = −(n+1)/2（n 为奇数）
  映射：0→0, 1→−1, 2→1, 3→−2, 4→2 … 完美一一对应！`,
        callout: { type: 'indigo', title: '第 8 章小结 · 6 字秒杀口诀', text: '复合反推牢记 <strong>“单看内，满看外”</strong>（<code>g◦f</code> 单则内层 f 单，<code>g◦f</code> 满则外层 g 满）；记准 <code>N, Z, Q</code> 同势可数，<code>R</code> 不可数！' },
        practice: {
          q: '（课本习题 8 经典）设 f: A→B，g: B→C，若复合函数 g◦f 是满射，则必有（ ）。',
          options: ['A. f 是满射', 'B. g 是满射', 'C. f 是单射', 'D. g 是单射'],
          answer: 1,
          explain: '口诀“单看内，满看外”：g◦f 把 A 经过 f 再经 g 铺满整个 C，那么外层 g 的值域必定覆盖整个 C，故 g 必满射（f 未必满射）。'
        }
      }
    ]
  },

  // ==========================================================================
  // 第 3 部分 · 代数结构（第 9 ~ 11 章）
  // ==========================================================================
  {
    id: 'dm-part-3',
    num: '第 3 篇',
    shortTitle: '代数结构',
    title: '第 3 部分 · 代数结构（第 9 ~ 11 章）',
    sections: [
      {
        id: 'dm-9', numStr: '09', shortLabel: '代数系统',
        title: '第 9 章 代数系统',
        subSections: '9.1 二元运算及其性质 · 9.2 代数系统 · 9.3 同态与同构',
        goal: '从运算表秒读封闭/交换/幂等/单位元/零元/逆元，掌握特异元素唯一性定理与同态核概念。',
        points: [
          { tags: ['必考'], html: '<strong>二元运算性质（9.1）</strong>：封闭性（运算结果仍在 S 内）、交换律、结合律、幂等律（<code>x∗x=x</code>）、分配律、吸收律（<code>x∗(x◦y)=x</code>）。在运算表中：<strong>主对角线等于表头 = 幂等</strong>；<strong>关于主对角线对称 = 交换</strong>！' },
          { tags: ['必考'], html: '<strong>四大特异元素</strong>：<strong>单位元 e</strong>（表里与表头完全相同的那一行和列，至多 1 个）；<strong>零元 θ</strong>（全行全列都是 θ，至多 1 个）；<strong>逆元 y</strong>（<code>x∗y=y∗x=e</code>，若运算<strong>可结合</strong>则每个元素逆元唯一！）；<strong>可消去元</strong>。' },
          { tags: ['必备'], html: '<strong>同态与同构（9.3）</strong>：函数 <code>f: V₁→V₂</code> 保持运算 <code>f(x∗y) = f(x)◦f(y)</code> 称为<strong>同态</strong>；f 为单射/满射/双射分别称单同态/满同态/<strong>同构（V₁ ≅ V₂）</strong>。同构的两个代数系统代数性质完全相同（如 <code>⟨R,+⟩ ≅ ⟨R⁺,×⟩</code>，靠 <code>f(x)=eˣ</code>！）。' }
        ],
        tableTitle: '由运算表秒查特异元素与运算律',
        table: {
          headers: ['目标性质/元素', '在 Cayley 运算表中的肉眼特征'],
          rows: [
            ['<strong>交换律</strong>', '整个运算表关于主对角线左右完全对称'],
            ['<strong>幂等律</strong>', '主对角线上的元素依次与行/列表头完全一致'],
            ['<strong>单位元 e</strong>', 'e 所在的行和列与最外层表头一模一样'],
            ['<strong>零元 θ</strong>', 'θ 所在的行和列全部都是 θ'],
            ['<strong>x 的逆元</strong>', '在 x 所在行和列中找到单位元 e，其对称坐标即为逆元']
          ]
        },
        formulaTitle: '课本经典例题 · ⟨Z, ∗⟩ 定义 x ∗ y = x + y − 3',
        formulaCard: `【1. 单位元 e】 x ∗ e = x + e − 3 = x ⇒ e = 3
【2. 逆元 x⁻¹】 x ∗ y = x + y − 3 = e = 3 ⇒ y = 6 − x（每个整数都有唯一逆元！）
【3. 零元 θ】  x ∗ θ = x + θ − 3 = θ ⇒ x = 3（不恒成立），故无零元！
【4. 结合律】  (x∗y)∗z = (x+y−3)+z−3 = x+y+z−6 = x∗(y∗z) 成立！`,
        callout: { type: 'amber', title: '第 9 章小结 · 唯一性定理必记', text: '若集合 S 至少有 2 个元素，单位元 e 与零元 θ 必不相等；运算满足<strong>结合律</strong>时，元素的左逆必等于右逆且逆元唯一！' },
        practice: {
          q: '（课本习题 9 经典）在实数集 R 上定义二元运算 x ∗ y = x + y + xy，则该运算的单位元 e 和零元 θ 分别是（ ）。',
          options: ['A. e = 0, θ = −1', 'B. e = 1, θ = 0', 'C. e = 0, 无零元', 'D. e = −1, θ = 0'],
          answer: 0,
          explain: 'x + e + xe = x ⇒ e(1+x)=0 ⇒ e=0；x + θ + xθ = θ ⇒ x(1+θ)=0 对所有 x 成立 ⇒ θ = −1。'
        }
      },
      {
        id: 'dm-10', numStr: '10', shortLabel: '群、子群与环',
        title: '第 10 章 群与环',
        subSections: '10.1 群的定义及性质 · 10.2 子群与陪集分解 · 10.3 循环群与置换群 · 10.4 环与域',
        goal: '掌握半群→独异点→群层级，会算元素阶与循环群生成元个数 φ(n)，精通拉格朗日定理。',
        points: [
          { tags: ['必考'], html: '<strong>代数层级楼梯（10.1）</strong>：封闭 = 广群 → +结合 = <strong>半群</strong> → +单位元 = <strong>独异点（含幺半群）</strong> → +人人有逆元 = <strong>群 G</strong> → +交换 = <strong>阿贝尔群（交换群）</strong>。群中满足消去律、无零元（|G|>1）、唯一幂等元就是单位元 e！' },
          { tags: ['必考'], html: '<strong>拉格朗日定理（10.2 必考王炸！）</strong>：若 H 是有限群 G 的子群，则 <strong><code>|H|</code> 必整除 <code>|G|</code></strong>（<code>|G| = |H|·[G:H]</code>）！推论：① 群中任意元素 a 的阶 <code>|a|</code> 必整除 <code>|G|</code>；② <strong>素数阶群必为循环群</strong>，且只有两个平凡子群 <code>{e}</code> 和 <code>G</code>！' },
          { tags: ['必考'], html: '<strong>循环群生成元计数（10.3）</strong>：n 阶循环群 <code>Zₙ = ⟨{0,1,…,n−1}, ⊕ₙ⟩</code> 的生成元恰为与 n 互素的数，共有 <strong><code>φ(n)</code></strong> 个！任意 d | n 时，<code>Zₙ</code> 有且仅有<strong>唯一一个 d 阶子群</strong>；无限循环群 <code>⟨Z,+⟩</code> 只有 2 个生成元（<code>1</code> 和 <code>−1</code>）。' },
          { tags: ['必备'], html: '<strong>环与域（10.4）</strong>：环 <code>⟨R,+,·⟩</code> 要求 <code>⟨R,+⟩</code> 是阿贝尔群、<code>⟨R,·⟩</code> 是半群、乘法对加法可分配。若非零元对乘法还构成阿贝尔群且无零因子，就是<strong>域</strong>（如 Q, R, C, <code>Zₚ</code> 当 p 为素数！）。' }
        ],
        tableTitle: '常见代数结构满足公理一览',
        table: {
          headers: ['结构', '封闭 + 结合', '单位元 e', '每个元素有逆元', '经典例子'],
          rows: [
            ['<strong>半群</strong>', '✓', '不一定', '不一定', '<code>⟨Z⁺, +⟩</code>'],
            ['<strong>独异点</strong>', '✓', '✓', '不一定', '<code>⟨N, +⟩</code>、<code>⟨P(A), ∪⟩</code>'],
            ['<strong>群 G</strong>', '✓', '✓', '✓', '<code>⟨Zₙ, ⊕ₙ⟩</code>、<code>S₃</code>'],
            ['<strong>循环群</strong>', '✓', '✓', '✓（由单元素生成）', '<code>⟨Z, +⟩</code>、素数阶群 <code>Zₚ</code>']
          ]
        },
        formulaTitle: '课本经典例题 · 模 12 加法群 Z₁₂ 的生成元与全部子群',
        formulaCard: `【1. Z₁₂ = {0,1,…,11} 的生成元】找与 12 互素的数：
  1, 5, 7, 11，共 φ(12) = 12×(1−1/2)×(1−1/3) = 4 个！
【2. 元素 4 的阶】 4→8→0，3 步归零 ⇒ |4| = 12 / gcd(12, 4) = 3！
【3. 全部子群】12 的正因子有 1, 2, 3, 4, 6, 12（共 6 个子群）：
  1阶:{0}, 2阶:{0,6}, 3阶:{0,4,8}, 4阶:{0,3,6,9}, 6阶:{0,2,4,6,8,10}, 12阶:Z₁₂`,
        callout: { type: 'red', title: '第 10 章小结 · 必考公式与逆命题陷阱', text: '<code>|aᵏ| = n / gcd(n, k)</code>！注意拉格朗日定理的<strong>逆命题不成立</strong>（如 12 阶交错群 A₄ 没有 6 阶子群），但对<strong>循环群</strong>逆命题成立！' },
        practice: {
          q: '（课本习题 10 经典）在模 10 加法群 ⟨Z₁₀, ⊕₁₀⟩ 中，生成元共有多少个，且元素 6 的阶是多少？（ ）',
          options: ['A. 4 个；阶为 5', 'B. 4 个；阶为 10', 'C. 5 个；阶为 5', 'D. 2 个；阶为 2'],
          answer: 0,
          explain: '与 10 互素的数有 1,3,7,9 共 φ(10)=4 个生成元；|6| = 10 / gcd(10, 6) = 10 / 2 = 5（6→2→8→4→0）。'
        }
      },
      {
        id: 'dm-11', numStr: '11', shortLabel: '格与布尔代数',
        title: '第 11 章 格与布尔代数',
        subSections: '11.1 格的定义与性质 · 11.2 分配格、有补格与布尔代数',
        goal: '用哈斯图秒判偏序集是否为格/分配格（不含 M₅, N₅）/有补格/布尔代数，熟记有限布尔代数 2ⁿ 定理。',
        points: [
          { tags: ['必考'], html: '<strong>格的定义（11.1）</strong>：偏序集 <code>⟨L, ≼⟩</code> 中<strong>任意两元素都有最小上界（a∨b）和最大下界（a∧b）</strong>即称为格！等价代数定义：<code>∨</code> 和 <code>∧</code> 满足交换律、结合律、<strong>吸收律</strong>（自动推出幂等律！）。' },
          { tags: ['必考'], html: '<strong>分配格判定（11.2 钻石与五角！）</strong>：格 L 是分配格 ⇔ L 不含与<strong>钻石格 M₅</strong> 或 <strong>五角格 N₅</strong> 同构的子格！重要结论：分配格中任意元素的补元如果存在，必<strong>唯一</strong>！' },
          { tags: ['必考'], html: '<strong>布尔代数 = 有补分配格</strong>：同时是有界格（有 0 和 1）、有补格（人人有补元）且是分配格。<strong>有限布尔代数表示定理</strong>：任何有限布尔代数必同构于某集合的幂集格 <code>⟨P(S), ⊆⟩</code>，元素个数必为 <strong><code>2ⁿ</code></strong>！' },
          { tags: ['必考'], html: '<strong>整除格 Dₙ 什么时候是布尔代数？</strong>：<code>⟨Dₙ, |⟩</code> 永远是分配格；它是布尔代数 ⇔ <strong>n 不含任何平方素因子</strong>（即 n 是若干不同素数的乘积，如 D₆=2×3, D₃₀=2×3×5 是布尔代数；D₁₂=2²×3 不是！）。' }
        ],
        diagramTitle: '图解：破坏分配律的两大“罪魁祸首” M₅（钻石格）与 N₅（五角格）',
        diagramHtml: `<div class="dm-svg-card">
          <svg viewBox="0 0 360 170" role="img" aria-label="钻石格M5与五角格N5">
            <rect width="360" height="170" rx="14" fill="#18252E"/>
            <!-- M5 Diamond -->
            <text x="92" y="22" text-anchor="middle" fill="#FFD84D" font-size="12" font-weight="800">钻石格 M₅（非分配）</text>
            <line x1="92" y1="38" x2="42" y2="85" stroke="#5CCBFF" stroke-width="2.2"/>
            <line x1="92" y1="38" x2="92" y2="85" stroke="#5CCBFF" stroke-width="2.2"/>
            <line x1="92" y1="38" x2="142" y2="85" stroke="#5CCBFF" stroke-width="2.2"/>
            <line x1="42" y1="85" x2="92" y2="134" stroke="#5CCBFF" stroke-width="2.2"/>
            <line x1="92" y1="85" x2="92" y2="134" stroke="#5CCBFF" stroke-width="2.2"/>
            <line x1="142" y1="85" x2="92" y2="134" stroke="#5CCBFF" stroke-width="2.2"/>
            <circle cx="92" cy="38" r="8" fill="#FFC800"/><circle cx="42" cy="85" r="8" fill="#1CB0F6"/><circle cx="92" cy="85" r="8" fill="#1CB0F6"/><circle cx="142" cy="85" r="8" fill="#1CB0F6"/><circle cx="92" cy="134" r="8" fill="#FF4B4B"/>
            <text x="92" y="158" text-anchor="middle" fill="#C9DAE4" font-size="10.5">a 有两个补元 b, c（不唯一）</text>
            <!-- Divider -->
            <line x1="184" y1="24" x2="184" y2="152" stroke="#2C3F4A" stroke-dasharray="4 4"/>
            <!-- N5 Pentagon -->
            <text x="272" y="22" text-anchor="middle" fill="#FF8E8E" font-size="12" font-weight="800">五角格 N₅（非分配）</text>
            <line x1="272" y1="38" x2="226" y2="85" stroke="#FF7A7A" stroke-width="2.2"/>
            <line x1="272" y1="38" x2="316" y2="66" stroke="#FF7A7A" stroke-width="2.2"/>
            <line x1="316" y1="66" x2="316" y2="106" stroke="#FF7A7A" stroke-width="2.2"/>
            <line x1="226" y1="85" x2="272" y2="134" stroke="#FF7A7A" stroke-width="2.2"/>
            <line x1="316" y1="106" x2="272" y2="134" stroke="#FF7A7A" stroke-width="2.2"/>
            <circle cx="272" cy="38" r="8" fill="#FFC800"/><circle cx="226" cy="85" r="8" fill="#58CC02"/><circle cx="316" cy="66" r="8" fill="#58CC02"/><circle cx="316" cy="106" r="8" fill="#58CC02"/><circle cx="272" cy="134" r="8" fill="#FF4B4B"/>
            <text x="272" y="158" text-anchor="middle" fill="#C9DAE4" font-size="10.5">一边 1 节点、一边 2 节点</text>
          </svg>
        </div>`,
        formulaTitle: '课本经典例题 · 判定 D₁₂ 与 D₃₀ 是否为布尔代数',
        formulaCard: `【D₁₂ = {1,2,3,4,6,12}】：12 = 2²×3 含平方因子 2²，且 |D₁₂|=6 不是 2ⁿ！
  元素 2 的补元需满足 gcd(2,y)=1 且 lcm(2,y)=12，不存在这样的 y ⇒ 不是有补格，非布尔代数！
【D₃₀ = {1,2,3,5,6,10,15,30}】：30 = 2×3×5 无平方因子，|D₃₀| = 8 = 2³！
  每个元素 x 的唯一补元为 30/x（如 2′=15, 6′=5）⇒ 经典 8 元布尔代数！`,
        callout: { type: 'teal', title: '第 11 章小结 · 布尔代数秒判三步', text: '① 看元素个数是不是 <code>2ⁿ</code>（不是立刻否决！如 6 元、10 元绝不是布尔代数）；② 若是 <code>Dₙ</code> 直接分解质因数看有无平方因子；③ 哈斯图看是否含 M₅ 或 N₅！' },
        practice: {
          q: '（课本习题 11 经典）下列整除偏序格 ⟨Dₙ, |⟩ 中，构成布尔代数的是（ ）。',
          options: ['A. D₈', 'B. D₁₂', 'C. D₁₈', 'D. D₃₀'],
          answer: 3,
          explain: 'Dₙ 是布尔代数当且仅当 n 不含平方素因子：8=2³、12=2²·3、18=2·3² 都含平方因子；只有 30=2×3×5 无平方因子（|D₃₀|=8=2³）。'
        }
      }
    ]
  },

  // ==========================================================================
  // 第 4 部分 · 组合数学（第 12 ~ 13 章）
  // ==========================================================================
  {
    id: 'dm-part-4',
    num: '第 4 篇',
    shortTitle: '组合数学',
    title: '第 4 部分 · 组合数学（第 12 ~ 13 章）',
    sections: [
      {
        id: 'dm-12', numStr: '12', shortLabel: '排列组合计数',
        title: '第 12 章 基本的组合计数公式',
        subSections: '12.1 加法与乘法法则 · 12.2 排列与组合 · 12.3 二项式定理 · 12.4 多项式定理',
        goal: '吃透 4 类基本计数模型（含圆排列、多重集排列与不定方程非负整数解），熟用二项式/多项式定理与鸽巢原理。',
        points: [
          { tags: ['必考'], html: '<strong>四大核心计数公式（12.1–12.2）</strong>：线排列 <code>P(n,r) = n!/(n−r)!</code>；<strong>圆排列</strong> <code>P(n,r)/r</code>（n 人围圆桌 = <code>(n−1)!</code>）；组合 <code>C(n,r)</code>；<strong>可重组合（隔板法）</strong>：从 n 类里可重复选 r 个（等价于 <code>x₁+…+xₙ = r</code> 的非负整数解个数）= <strong><code>C(n + r − 1, r)</code></strong>！' },
          { tags: ['必考'], html: '<strong>多重集全排列</strong>：含 k 类元素各 <code>n₁, n₂, …, nₖ</code> 个（总和 n），全排列数为 <strong><code>n! / (n₁! n₂! … nₖ!)</code></strong>（多项式系数）。' },
          { tags: ['必备'], html: '<strong>二项式恒等式（12.3）</strong>：帕斯卡公式 <code>C(n,k)=C(n−1,k)+C(n−1,k−1)</code>；<code>∑C(n,k) = 2ⁿ</code>；交错和 <code>∑(−1)ᵏC(n,k) = 0</code>；范德蒙德恒等式 <code>∑C(m,k)C(n,r−k) = C(m+n,r)</code>。' },
          { tags: ['必备'], html: '<strong>鸽巢原理（抽屉原理）</strong>：把 N 件物品放入 k 个抽屉，至少有一个抽屉包含不少于 <strong><code>⌈N/k⌉</code></strong> 件物品。' }
        ],
        tableTitle: '期末高频 5 类组合计数模型速查',
        table: {
          headers: ['题目场景', '标准公式', '经典例值'],
          rows: [
            ['n 人围圆桌坐', '<code>(n − 1)!</code>', '5 人围圆桌 = 4! = 24'],
            ['多重集全排列', '<code>n! / (n₁!…nₖ!)</code>', 'MISSISSIPPI 排法 = 11!/(4!4!2!1!)'],
            ['不定方程非负整数解', '<code>C(n + r − 1, r)</code>', '<code>x₁+x₂+x₃=6</code> 非负解 = C(8,6) = 28'],
            ['不定方程正整数解', '<code>C(r − 1, n − 1)</code>', '<code>x₁+x₂+x₃=6</code> 正整数解 = C(5,2) = 10'],
            ['多项式展开项系数', '<code>n! / (n₁!…nₖ!)</code>', '<code>(x+y+z)⁵</code> 中 <code>x²y²z</code> 系数 = 30']
          ]
        },
        formulaTitle: '课本经典例题 · 隔板法求带下界约束的整数解',
        formulaCard: `【例 12.1】求 x₁ + x₂ + x₃ = 10，满足 x₁ ≥ 1, x₂ ≥ 2, x₃ ≥ 0 的整数解个数：
  令 y₁ = x₁ − 1 ≥ 0，y₂ = x₂ − 2 ≥ 0，y₃ = x₃ ≥ 0
  化为非负整数解方程：y₁ + y₂ + y₃ = 10 − 1 − 2 = 7
  套可重组合公式：C(3 + 7 − 1, 7) = C(9, 7) = C(9, 2) = 36！`,
        callout: { type: 'amber', title: '第 12 章小结 · 换元法一招吃遍不定方程', text: '遇到 <code>xᵢ ≥ aᵢ</code> 先换元 <code>yᵢ = xᵢ − aᵢ ≥ 0</code> 扣掉下界再套 <code>C(n+r−1, r)</code>；遇到上界限制（如 <code>x₁ ≤ 5</code>）则配合容斥原理减掉违约项！' },
        practice: {
          q: '（课本习题 12 经典）方程 x₁ + x₂ + x₃ + x₄ = 7 的非负整数解共有（ ）组。',
          options: ['A. C(10, 3) = 120', 'B. C(6, 3) = 20', 'C. C(11, 4) = 330', 'D. 4⁷'],
          answer: 0,
          explain: 'n = 4 个变量、总和 r = 7 的非负整数解个数 = C(n + r − 1, r) = C(4 + 7 − 1, 7) = C(10, 3) = 120。'
        }
      },
      {
        id: 'dm-13', numStr: '13', shortLabel: '递推与生成函数',
        title: '第 13 章 递推方程与生成函数',
        subSections: '13.1-13.3 递推方程解法 · 13.4-13.5 生成函数 · 13.6 Catalan 与 Stirling 数',
        goal: '掌握常系数线性递推的特征根解法（含重根与非齐次特解），了解生成函数与卡特兰数/斯特林数。',
        points: [
          { tags: ['必考'], html: '<strong>常系数线性齐次递推（13.2 必考大题！）</strong>：对 <code>aₙ + c₁aₙ₋₁ + c₂aₙ₋₂ = 0</code>，列特征方程 <code>x² + c₁x + c₂ = 0</code>：① 两相异根 <code>q₁, q₂</code> ⇒ <code>aₙ = A·q₁ⁿ + B·q₂ⁿ</code>；② <strong>二重根 q</strong> ⇒ <strong><code>aₙ = (A + B·n)·qⁿ</code></strong>（千万别漏 <code>n</code>！）。' },
          { tags: ['必考'], html: '<strong>非齐次特解设法</strong>：<code>通解 = 齐次通解 + 特解</code>。右端为 <code>c·sⁿ</code> 时设 <code>aₙ* = d·sⁿ</code>；若 s 恰好是 k 重特征根，则必须乘上 <strong><code>nᵏ</code></strong>（如 <code>d·n·sⁿ</code>）！' },
          { tags: ['必备'], html: '<strong>常用普通生成函数（13.4）</strong>：<code>1/(1−x) = ∑xⁿ</code>；<code>1/(1−ax) = ∑aⁿxⁿ</code>；<code>1/(1−x)ᵏ = ∑C(k+n−1, n)xⁿ</code>。指数生成函数 <code>eˣ = ∑xⁿ/n!</code> 专解<strong>多重集排列</strong>计数！' },
          { tags: ['必备'], html: '<strong>Catalan 数与第二类 Stirling 数（13.6）</strong>：卡特兰数 <strong><code>Cₙ = C(2n, n) / (n + 1)</code></strong>（前几项 <code>1, 1, 2, 5, 14, 42</code>，对应合法括号序列、栈出栈序、二叉树形态数！）；第二类 Stirling 数 <code>S(n, k)</code> 表示 n 元集分成 k 个非空无序块的划分数（也即等价关系计数基石！）。' }
        ],
        tableTitle: '经典离散数列前几项速记表',
        table: {
          headers: ['数列', '核心公式', '前 6 项数值'],
          rows: [
            ['<strong>斐波那契 Fₙ</strong>', '<code>Fₙ = Fₙ₋₁ + Fₙ₋₂</code>', '<code>1, 1, 2, 3, 5, 8</code>'],
            ['<strong>错排数 Dₙ</strong>', '<code>Dₙ = (n−1)(Dₙ₋₁ + Dₙ₋₂)</code>', '<code>D₁=0, D₂=1, D₃=2, D₄=9, D₅=44</code>'],
            ['<strong>卡特兰数 Cₙ</strong>', '<code>C(2n, n) / (n + 1)</code>', '<code>C₀=1, C₁=1, C₂=2, C₃=5, C₄=14, C₅=42</code>'],
            ['<strong>汉诺塔 Hₙ</strong>', '<code>Hₙ = 2Hₙ₋₁ + 1 = 2ⁿ − 1</code>', '<code>1, 3, 7, 15, 31, 63</code>']
          ]
        },
        formulaTitle: '课本经典例题 · 解重根递推方程 aₙ − 4aₙ₋₁ + 4aₙ₋₂ = 0 (a₀=1, a₁=6)',
        formulaCard: `【步骤 1】写特征方程：x² − 4x + 4 = (x − 2)² = 0 ⇒ 二重根 q = 2
【步骤 2】设重根通解：aₙ = (A + B·n)·2ⁿ
【步骤 3】代初值定系数：
  n = 0：A·2⁰ = 1 ⇒ A = 1
  n = 1：(1 + B)·2¹ = 6 ⇒ B = 2
【步骤 4】得唯一解：aₙ = (1 + 2n)·2ⁿ（验算 a₂ = 5×4 = 20 = 4×6−4×1 ✓）`,
        callout: { type: 'indigo', title: '第 13 章小结 · 验算一步绝不丢分', text: '求出递推通项后，务必手算 <code>a₂</code> 代入原递推式和通项比对！记住 <strong>Catalan 数 = C(2n,n)/(n+1)</strong> 与<strong>错排 D₄=9, D₅=44</strong> 在选择填空里极其高频！' },
        practice: {
          q: '（课本习题 13 经典）4 对合法圆括号 “()” 共有多少种不同的合法匹配方式？（等价于 4 个节点的不同形态二叉树个数）（ ）',
          options: ['A. 5', 'B. 14', 'C. 24', 'D. 42'],
          answer: 1,
          explain: '第 4 个卡特兰数 C₄ = C(8, 4) / (4 + 1) = 70 / 5 = 14。'
        }
      }
    ]
  },

  // ==========================================================================
  // 第 5 部分 · 图论（第 14 ~ 18 章）
  // ==========================================================================
  {
    id: 'dm-part-5',
    num: '第 5 篇',
    shortTitle: '图论',
    title: '第 5 部分 · 图论（第 14 ~ 18 章）',
    sections: [
      {
        id: 'dm-14', numStr: '14', shortLabel: '图与矩阵',
        title: '第 14 章 图的基本概念',
        subSections: '14.1 图 · 14.2 通路与回路 · 14.3 连通性 · 14.4 图的矩阵表示 · 14.5 图的运算',
        goal: '秒用握手定理与奇度顶点偶数推论，区分有向图三类连通，掌握邻接矩阵 Aˡ 算通路数。',
        points: [
          { tags: ['必考'], html: '<strong>握手定理（14.1 图论第一神定理！）</strong>：无向图中 <strong><code>∑d(v) = 2m</code></strong>；有向图中 <strong><code>∑d⁺(v) = ∑d⁻(v) = m</code></strong>。必考推论：任何图中<strong>度数为奇数的顶点必为偶数个</strong>！' },
          { tags: ['必考'], html: '<strong>可图化判定</strong>：非负整数序列能画成简单图（无环无平行边）的必要条件：① 总和为偶数；② 最大度数 <code>Δ ≤ n − 1</code>；精确判定用 Havel-Hakimi 算法。完全图 <code>Kₙ</code> 有 <strong><code>n(n−1)/2</code></strong> 条边。' },
          { tags: ['必考'], html: '<strong>通路/回路与连通性（14.2–14.3）</strong>：边不重 = <strong>简单通路（迹）</strong>；点不重 = <strong>初级通路（路径）</strong>。有向图强弱阶梯：<strong>强连通</strong>（互达）⇒ <strong>单向连通</strong>（至少单方向达）⇒ <strong>弱连通</strong>（底图连通）。' },
          { tags: ['必考'], html: '<strong>图的矩阵表示（14.4）</strong>：邻接矩阵 <code>A</code> 的 l 次幂 <strong><code>Aˡ</code> 中 <code>(i, j)</code> 元素恰好等于从 vᵢ 到 vⱼ 长度为 l 的通路条数</strong>！对角线元素 <code>(i,i)</code> 是长度为 l 的回路条数。可达矩阵 <code>P</code> 可由 <code>I ∨ A ∨ A² ∨ … ∨ Aⁿ⁻¹</code> 求得。' }
        ],
        tableTitle: '无向图与有向图核心不变量对照',
        table: {
          headers: ['概念', '无向图', '有向图'],
          rows: [
            ['<strong>握手定理</strong>', '<code>∑d(v) = 2m</code>', '<code>∑d⁺(v) = ∑d⁻(v) = m</code>'],
            ['<strong>完全图边数</strong>', '<code>Kₙ</code>：<code>n(n−1)/2</code>', '有向完全图：<code>n(n−1)</code>'],
            ['<strong>关联矩阵 M</strong>', '列和恒为 2（环计 2）', '每列一个 +1、一个 −1，列和为 0'],
            ['<strong>强/弱连通</strong>', '仅分连通与非连通', '强连通 ⊂ 单向连通 ⊂ 弱连通']
          ]
        },
        formulaTitle: '课本经典例题 · 握手定理方程求未知顶点数',
        formulaCard: `【例 14.1】无向图 G 有 16 条边，3 个 4 度顶点，4 个 3 度顶点，其余顶点度数均小于 3，问 G 至少有多少个顶点？
  由握手定理：∑d(v) = 2m = 32
  已知 7 个顶点度数和 = 3×4 + 4×3 = 24，还差 32 − 24 = 8 度！
  要使顶点数最少，让其余顶点尽量取最大允许度数 2：至少需 8 / 2 = 4 个 2 度点！
  故总顶点数至少为 7 + 4 = 11 个！`,
        callout: { type: 'teal', title: '第 14 章小结 · 必考计算套路', text: '凡题目给边数 m 和各度数个数 → 立刻列 <code>∑d(v) = 2m</code> 方程！问“至少几个点”让未知点取最大可能度数，问“至多几个点”让未知点取最小可能度数！' },
        practice: {
          q: '（课本习题 14 经典）下列非负整数序列中，不能成为任何无向简单图的度数序列的是（ ）。',
          options: ['A. (3, 3, 2, 2, 2)', 'B. (4, 3, 3, 2, 2)', 'C. (5, 3, 3, 2, 1)', 'D. (2, 2, 2, 2)'],
          answer: 2,
          explain: 'C 中共 5 个顶点，简单图任何顶点最大度数不超过 n−1 = 4，不可能出现度数为 5 的顶点！'
        }
      },
      {
        id: 'dm-15', numStr: '15', shortLabel: '欧拉与哈密顿',
        title: '第 15 章 欧拉图与哈密顿图',
        subSections: '15.1 欧拉图 · 15.2 哈密顿图 · 15.3 最短路、中国邮递员与货郎担',
        goal: '秒分“过每条边一次（欧拉）”与“过每个点一次（哈密顿）”，熟记各自充要/充分/必要条件。',
        points: [
          { tags: ['必考'], html: '<strong>欧拉图充要条件（15.1 一笔画！）</strong>：无向连通图是<strong>欧拉图</strong>（有欧拉回路）⇔ <strong>所有顶点度数都是偶数（0 个奇度点）</strong>；是<strong>半欧拉图</strong>（有欧拉通路无回路）⇔ 恰有 <strong>2 个奇度顶点</strong>！' },
          { tags: ['必考'], html: '<strong>有向欧拉图充要条件</strong>：有向连通图是欧拉图 ⇔ <strong>每个顶点入度等于出度（d⁻ = d⁺）</strong>；半欧拉图 ⇔ 恰有一点出度比入度大 1（起点），一点入度比出度大 1（终点），其余相等。' },
          { tags: ['必考'], html: '<strong>哈密顿图判定（15.2 走遍所有城市！）</strong>：<strong>必要条件</strong>：删去任意非空点集 <code>V₁</code> 后，剩余连通分支数 <strong><code>p(G − V₁) ≤ |V₁|</code></strong>（常用来<strong>证明非哈密顿图</strong>！）；<strong>充分条件（Ore / Dirac）</strong>：<code>n ≥ 3</code> 时若任意不相邻两点 <code>d(u)+d(v) ≥ n</code>（或所有点 <code>d(v) ≥ n/2</code>），则必为哈密顿图！' },
          { tags: ['必备'], html: '<strong>三大经典应用（15.3）</strong>：<strong>最短路</strong>（Dijkstra 算法，非负权）；<strong>中国邮递员问题</strong>（添最少重复边把奇度点两两配对变成欧拉图）；<strong>货郎担问题 TSP</strong>（求带权最小哈密顿回路，NP 难）。' }
        ],
        tableTitle: '欧拉图 vs 哈密顿图终极对照表',
        table: {
          headers: ['对比维度', '欧拉图（一笔画走边）', '哈密顿图（旅游走点）'],
          rows: [
            ['<strong>核心目标</strong>', '经过每条<strong>边</strong>恰一次', '经过每个<strong>顶点</strong>恰一次'],
            ['<strong>充要条件</strong>', '<strong>有！</strong>连通且无奇度点（0 奇）', '<strong>无简单充要条件</strong>（NP 难）'],
            ['<strong>经典反例/例子</strong>', '<code>K₅</code> 是欧拉图，<code>K₄</code> 不是', '<code>Kₙ (n≥3)</code> 都是哈密顿图；彼得森图非 H 图'],
            ['<strong>典型应用</strong>', '中国邮递员问题 / 扫雪车路线', '货郎担问题 (TSP) / 快递访客']
          ]
        },
        formulaTitle: '课本经典例题 · 用 p(G−V₁) > |V₁| 证明图非哈密顿图',
        formulaCard: `【证明套路】已知二部图 K_{2,3}（左边 2 个点 V₁，右边 3 个点 V₂）：
  取 V₁ = 左部 2 个顶点（|V₁| = 2）
  删去 V₁ 后，右部 3 个点全成孤立点，连通分支数 p(G − V₁) = 3 > 2 = |V₁|！
  违反哈密顿图必要条件 ⇒ K_{2,3} 必不是哈密顿图！（推论：K_{r,s} 是 H 图 ⇔ r = s ≥ 2）`,
        callout: { type: 'amber', title: '第 15 章小结 · 避开概念混淆', text: '欧拉图与哈密顿图<strong>互不蕴含</strong>！例：<code>K₄</code> 是哈密顿图但不是欧拉图（4 个 3 度点）；两个三角形共一个顶点的“蝴蝶结图”是欧拉图但不是哈密顿图（删中间 1 点拆成 2 支）！' },
        practice: {
          q: '（课本习题 15 经典）下列完全二部图 K_{r,s} 中，既是欧拉图又是哈密顿图的是（ ）。',
          options: ['A. K_{2,3}', 'B. K_{3,3}', 'C. K_{4,4}', 'D. K_{2,4}'],
          answer: 2,
          explain: '欧拉图要求 r, s 均为偶数；哈密顿图要求 r = s ≥ 2。两者同时满足必为 r = s ≥ 2 且为偶数，故 K_{4,4}！'
        }
      },
      {
        id: 'dm-16', numStr: '16', shortLabel: '树与哈夫曼',
        title: '第 16 章 树',
        subSections: '16.1 无向树及其性质 · 16.2 生成树 · 16.3 根树及其应用',
        goal: '牢记树 m = n − 1 及其 6 条等价刻画，精通 Kruskal 最小生成树与哈夫曼最优二元树编码。',
        points: [
          { tags: ['必考'], html: '<strong>无向树 6 等价定义（16.1）</strong>：连通无回路 ⇔ 连通且 <strong><code>m = n − 1</code></strong> ⇔ 无回路且 <code>m = n − 1</code> ⇔ 任两点间有<strong>唯一初级通路</strong> ⇔ 每条边都是桥 ⇔ 加任一边得唯一回路。若森林有 k 棵树，则 <strong><code>m = n − k</code></strong>！' },
          { tags: ['必考'], html: '<strong>非平凡树树叶公式</strong>：任何 <code>n ≥ 2</code> 的树至少有 2 片树叶（度为 1）。结合握手定理 <code>∑d(v) = 2(n−1)</code>，常考“已知几个 3 度点、几个 4 度点，求树叶个数 x”！' },
          { tags: ['必考'], html: '<strong>最小生成树（16.2）</strong>：<strong>Kruskal 避圈法</strong>（按边权从小到大依次选边，不构成回路就保留，选满 <code>n−1</code> 条边停）与 Prim 加点法。' },
          { tags: ['必考'], html: '<strong>最优二元树 / 哈夫曼树（16.3 压轴大题！）</strong>：每次选<strong>权值最小的两个节点</strong>合并成新节点（权为两者之和），重复直至合成 1 棵树。带权路径长度 <strong><code>WPL = ∑ wᵢ · lᵢ</code></strong>（也等于所有<strong>非叶分支节点权值之和</strong>！），左 0 右 1 即得最优<strong>前缀码</strong>。' }
        ],
        diagramTitle: '图解：权集 {2, 3, 5, 7} 的哈夫曼树与前缀编码',
        diagramHtml: `<div class="dm-svg-card">
          <svg viewBox="0 0 360 190" role="img" aria-label="哈夫曼树示例">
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
          </svg>
        </div>`,
        formulaTitle: '课本经典例题 · 握手定理算树叶数 + 正则 r 叉树关系',
        formulaCard: `【例 16.1】一棵树有 2 个 4 度点、1 个 3 度点、2 个 2 度点，其余全是树叶，求树叶数 x：
  顶点数 n = 2 + 1 + 2 + x = 5 + x，边数 m = n − 1 = 4 + x
  握手定理：2×4 + 1×3 + 2×2 + x×1 = 2(4 + x)
  15 + x = 8 + 2x ⇒ x = 7 片树叶！
【例 16.2】正则 r 叉树（每个分支点恰有 r 个儿子）有 i 个分支点、t 片树叶：
  总节点数 = i + t，边数 = r·i = (i + t) − 1 ⇒ t = (r − 1)i + 1！（二元正则树 t = i + 1）`,
        callout: { type: 'teal', title: '第 16 章小结 · WPL 快捷验算神技', text: '哈夫曼树的 <code>WPL</code> 既等于 <code>∑(叶权 × 深度)</code>，也恰好等于<strong>所有圆圈分支节点权值之和</strong>（上图 <code>5+10+17=32</code>）！去「百宝箱 → 哈夫曼树构建器」亲手练几组！' },
        practice: {
          q: '（课本习题 16 经典）一棵无向树有 3 个 3 度顶点、2 个 2 度顶点，其余全是树叶（1 度顶点），则该树共有（ ）片树叶。',
          options: ['A. 3', 'B. 4', 'C. 5', 'D. 6'],
          answer: 2,
          explain: '设树叶有 x 片，n = 5 + x，∑d = 3×3 + 2×2 + x = 13 + x = 2(n−1) = 8 + 2x ⇒ x = 5。'
        }
      },
      {
        id: 'dm-17', numStr: '17', shortLabel: '平面图与欧拉公式',
        title: '第 17 章 平面图',
        subSections: '17.1 平面图基本概念 · 17.2 欧拉公式 · 17.3 平面图判断 · 17.4 对偶图',
        goal: '熟背欧拉公式 n−m+r=2 及边数上界 m ≤ 3n−6 / 2n−4，会用反证法证 K₅、K₃,₃ 非平面并求对偶图。',
        points: [
          { tags: ['必考'], html: '<strong>面的次数之和（17.1）</strong>：平面图把平面分成若干有限面和 1 个无限面，所有面的边界长（次数）之和等于 <strong><code>∑deg(Rᵢ) = 2m</code></strong>（桥对同一面算 2 次！）。' },
          { tags: ['必考'], html: '<strong>欧拉公式（17.2 必考黄金公式！）</strong>：连通平面图满足 <strong><code>n − m + r = 2</code></strong>（r 为面数，含外部无限面！）；若有 k 个连通分支，则 <strong><code>n − m + r = k + 1</code></strong>！' },
          { tags: ['必考'], html: '<strong>两大边数上界推论</strong>：对 <code>n ≥ 3</code> 的简单连通平面图：① 必有 <strong><code>m ≤ 3n − 6</code></strong>（每个面至少 3 条边，故 <code>3r ≤ 2m</code>）；② 若还<strong>不含三角形</strong>（围长 ≥ 4，如二部图），必有 <strong><code>m ≤ 2n − 4</code></strong>（<code>4r ≤ 2m</code>）！推论：简单平面图必有顶点度数 <code>δ(G) ≤ 5</code>！' },
          { tags: ['必考'], html: '<strong>库拉托夫斯基定理（17.3）与对偶图（17.4）</strong>：图 G 是平面图 ⇔ G 不含与 <strong><code>K₅</code> 或 <code>K₃,₃</code></strong> 同胚的子图！对偶图 <code>G*</code> 中：点变面、面变点、边不变（<code>n*=r, m*=m, r*=n</code>），且对偶图一定是连通平面图！' }
        ],
        tableTitle: '证明 K₅ 与 K₃,₃ 非平面图的标准反证对比',
        table: {
          headers: ['非平面图', '顶点数 n / 边数 m', '所用不等式', '矛盾结论'],
          rows: [
            ['<strong>K₅</strong>', '<code>n = 5, m = 10</code>', '<code>m ≤ 3n − 6 = 9</code>', '<code>10 ≤ 9</code> 矛盾 ⇒ 非平面！'],
            ['<strong>K₃,₃</strong>', '<code>n = 6, m = 9</code>', '无三角形：<code>m ≤ 2n − 4 = 8</code>', '<code>9 ≤ 8</code> 矛盾 ⇒ 非平面！']
          ]
        },
        formulaTitle: '课本经典例题 · 欧拉公式算面数 & 已知正则度求顶点数',
        formulaCard: `【例 17.1】连通平面图有 6 个顶点、每个顶点度数均为 3，求面数 r：
  由握手定理：2m = 6×3 = 18 ⇒ m = 9
  由欧拉公式：r = 2 − n + m = 2 − 6 + 9 = 5 个面（含 1 个外部无限面）！
【例 17.2】简单平面图有 10 个顶点、15 条边、2 个连通分支，求面数 r：
  推广欧拉公式：n − m + r = k + 1 ⇒ 10 − 15 + r = 2 + 1 ⇒ r = 8！`,
        callout: { type: 'red', title: '第 17 章小结 · 别漏掉 k 个连通分支！', text: '非连通平面图用 <code>n − m + r = k + 1</code>；简单平面图证非平面记住两个不等式：有三角形用 <code>3n − 6</code>，无三角形（二部图）用 <code>2n − 4</code>！' },
        practice: {
          q: '（课本习题 17 经典）设 G 是有 8 个顶点、12 条边的连通简单平面图，且每个面的次数均为 k，则面数 r 和 k 分别是（ ）。',
          options: ['A. r = 6, k = 4', 'B. r = 6, k = 3', 'C. r = 4, k = 6', 'D. r = 5, k = 4'],
          answer: 0,
          explain: '欧拉公式 r = 2 − 8 + 12 = 6；由面次数之和 r·k = 2m = 24 ⇒ k = 24 / 6 = 4（正是正方体 Q₃！）。'
        }
      },
      {
        id: 'dm-18', numStr: '18', shortLabel: '匹配与着色',
        title: '第 18 章 支配集、覆盖集、独立集、匹配与着色',
        subSections: '18.1 支配/点覆盖/点独立 · 18.2 边覆盖/匹配 · 18.3 二部图匹配 · 18.4-18.6 点/边着色',
        goal: '理清五大集对偶关系与 Gallai 恒等式，掌握二部图 Hall 婚姻定理、四色定理与经典图色数 χ(G)。',
        points: [
          { tags: ['必考'], html: '<strong>点覆盖 α₀ 与点独立 β₀ 互补（18.1）</strong>：无孤立点图中，V* 是点独立集（两两不相邻）⇔ <code>V − V*</code> 是点覆盖集（每条边至少有一端在内），因此 <strong><code>α₀ + β₀ = n</code></strong>！' },
          { tags: ['必考'], html: '<strong>边覆盖 α₁ 与最大匹配 β₁（18.2 Gallai 定理）</strong>：无孤立点图中，<strong><code>α₁ + β₁ = n</code></strong>（最小边覆盖数 + 最大匹配数 = 顶点数！）。且对二部图还有 König 定理：最大匹配数 = 最小点覆盖数（<code>β₁ = α₀</code>）。' },
          { tags: ['必考'], html: '<strong>二部图判定与 Hall 定理（18.3）</strong>：图 G 是二部图 ⇔ <strong>不含奇数长度的回路</strong>！二部图 <code>⟨V₁, V₂, E⟩</code> 存在 V₁ 到 V₂ 的完备匹配 ⇔ <strong>Hall 婚姻条件</strong>：对任意 <code>S ⊆ V₁</code> 都有 <strong><code>|N(S)| ≥ |S|</code></strong>（充分条件：t 条件）。' },
          { tags: ['必考'], html: '<strong>图着色与四色定理（18.4–18.6）</strong>：点色数 <code>χ(G)</code> 是相邻点不同色所需最少颜色数：<code>χ(Kₙ) = n</code>；偶圈 <code>χ(C₂ₖ) = 2</code>；奇圈 <code>χ(C₂ₖ₊₁) = 3</code>；非平凡树 <code>χ(T) = 2</code>；二部图（至少一边）<code>χ = 2</code>；任何平面图 <strong><code>χ(G) ≤ 4</code></strong>（四色定理）！边色数 Vizing 定理：<code>Δ ≤ χ′(G) ≤ Δ + 1</code>。' }
        ],
        tableTitle: '经典图点色数 χ(G) 一眼秒背表',
        table: {
          headers: ['图类型', '点色数 χ(G)', '原因记忆'],
          rows: [
            ['<strong>零图 Nₙ</strong>（无边）', '<code>1</code>', '没有相邻点，1 色全涂'],
            ['<strong>非平凡树 / 偶圈 / 二部图</strong>', '<code>2</code>', '无奇圈，黑白双色即可'],
            ['<strong>奇圈 C₂ₖ₊₁</strong>（如 C₅）', '<code>3</code>', '奇数个点首尾相撞需第 3 色'],
            ['<strong>完全图 Kₙ</strong>', '<code>n</code>', '两两相邻，各用 1 色'],
            ['<strong>任意平面图</strong>', '<code>≤ 4</code>', '著名四色定理（五色定理较易证）']
          ]
        },
        formulaTitle: '课本经典例题 · 轮图 Wₙ 的点色数 & 二部图完备匹配',
        formulaCard: `【例 18.1】轮图 Wₙ（中心 1 点连外圈 n−1 个点）：
  中心点与外圈所有点相邻，独占 1 种颜色！
  外圈是 C_{n-1}：若 n−1 为偶（n 奇）需 2 色 ⇒ χ(Wₙ) = 3；
  若 n−1 为奇（n 偶）需 3 色 ⇒ χ(Wₙ) = 4！
【例 18.2】3 个男生 A,B,C 与 3 个女生，A 仅认识 g₁，B 仅认识 g₁：
  取 S = {A, B}，|N(S)| = |{g₁}| = 1 < 2 = |S| ⇒ 违背 Hall 条件，无完备匹配！`,
        callout: { type: 'indigo', title: '第 18 章小结 · 两条加起来等于 n 的铁律', text: '无孤立点图记住两条 <strong>= n</strong>：<code>点覆盖 α₀ + 点独立 β₀ = n</code>，<code>边覆盖 α₁ + 匹配 β₁ = n</code>！二部图等价于“无奇圈”也等价于“2-可着色”！' },
        practice: {
          q: '（课本习题 18 经典）关于简单无向图 G，下列叙述错误的是（ ）。',
          options: [
            'A. G 是二部图当且仅当 G 中不含奇长度回路',
            'B. 任何非平凡树（n ≥ 2）的点色数均为 2',
            'C. 任何平面图都能用不超过 4 种颜色正常点着色',
            'D. 长度为 5 的圈 C₅ 的点色数为 2'
          ],
          answer: 3,
          explain: 'C₅ 是奇数长度圈，不是二部图，至少需要 3 种颜色才能正常点着色（χ(C₅) = 3）。'
        }
      }
    ]
  },

  // ==========================================================================
  // 第 6 部分 · 初等数论（第 19 章）
  // ==========================================================================
  {
    id: 'dm-part-6',
    num: '第 6 篇',
    shortTitle: '初等数论',
    title: '第 6 部分 · 初等数论（第 19 章）',
    sections: [
      {
        id: 'dm-19', numStr: '19', shortLabel: '同余与 RSA',
        title: '第 19 章 初等数论',
        subSections: '19.1 素数 · 19.2 gcd/lcm · 19.3 同余 · 19.4 一次同余方程 · 19.5 欧拉与费马定理 · 19.6 RSA 应用',
        goal: '掌握扩展欧几里得求模逆元、中国剩余定理（CRT）、欧拉函数 φ(n)、费马小定理与 RSA 加解密原理。',
        points: [
          { tags: ['必考'], html: '<strong>最大公约数与 Bézout 等式（19.1–19.2）</strong>：欧几里得辗转相除法 <code>gcd(a,b) = gcd(b, a mod b)</code>；存在整数 s, t 使 <code>sa + tb = gcd(a,b)</code>；且恒有 <strong><code>gcd(a,b) · lcm(a,b) = a·b</code></strong>。' },
          { tags: ['必考'], html: '<strong>同余与一次同余方程（19.3–19.4）</strong>：<code>ax ≡ b (mod m)</code> 有解 ⇔ <strong><code>d = gcd(a,m)</code> 整除 b</strong>（有解时恰有 d 个模 m 不同余解）。当 <code>gcd(a,m) = 1</code> 时存在唯一模逆元 <code>a⁻¹ mod m</code>。模数两两互素的一次同余方程组由<strong>中国剩余定理（孙子定理 CRT）</strong>给出唯一解！' },
          { tags: ['必考'], html: '<strong>欧拉函数 φ(n)、欧拉定理与费马小定理（19.5）</strong>：若 <code>n = p₁^k₁…pᵣ^kᵣ</code>，则 <strong><code>φ(n) = n·∏(1 − 1/pᵢ)</code></strong>（当 p, q 为不同素数时 <code>φ(pq) = (p−1)(q−1)</code>）。<strong>欧拉定理</strong>：<code>gcd(a,m)=1 ⇒ a^φ(m) ≡ 1 (mod m)</code>；特例<strong>费马小定理</strong>：素数 p 不整除 a ⇒ <strong><code>a^(p−1) ≡ 1 (mod p)</code></strong>！' },
          { tags: ['必备'], html: '<strong>RSA 公钥密码（19.6）</strong>：选大素数 p, q → 算 <code>n = pq</code>，<code>φ(n) = (p−1)(q−1)</code> → 选与 <code>φ(n)</code> 互素的公钥 e → 求模逆元 <code>d ≡ e⁻¹ (mod φ(n))</code> 为私钥 → 加密 <code>C = Mᵉ mod n</code>，解密 <code>M = Cᵈ mod n</code>！' }
        ],
        tableTitle: '初等数论期末 4 大必考公式速查',
        table: {
          headers: ['定理 / 算法', '核心公式', '典型用途'],
          rows: [
            ['<strong>扩展欧几里得</strong>', '<code>sa + tb = gcd(a, b)</code>', '求 <code>a</code> 模 <code>m</code> 的乘法逆元 <code>s</code>'],
            ['<strong>欧拉函数 φ(n)</strong>', '<code>n·∏(1 − 1/pᵢ)</code>', '求 <code>Zₙ</code> 生成元个数与 RSA <code>φ(pq)</code>'],
            ['<strong>费马小定理</strong>', '<code>a^(p−1) ≡ 1 (mod p)</code>', '秒算高次幂取模（如 <code>2¹⁰⁰ mod 11</code>）'],
            ['<strong>中国剩余定理</strong>', '<code>x ≡ ∑ bᵢ Mᵢ Mᵢ⁻¹ (mod M)</code>', '“物不知数”：韩信点兵解同余方程组']
          ]
        },
        formulaTitle: '课本经典例题 · 费马小定理秒算高次幂 & 求模逆元',
        formulaCard: `【例 19.1】求 3²⁰² mod 11：
  11 是素数且 gcd(3, 11) = 1，由费马小定理 3¹⁰ ≡ 1 (mod 11)
  202 = 10 × 20 + 2 ⇒ 3²⁰² = (3¹⁰)²⁰ · 3² ≡ 1²⁰ · 9 = 9 (mod 11)！
【例 19.2】求 7 模 26 的乘法逆元（即解 7x ≡ 1 (mod 26)）：
  26 = 3×7 + 5，7 = 1×5 + 2，5 = 2×2 + 1
  回代：1 = 5 − 2×2 = 5 − 2(7−5) = 3×5 − 2×7 = 3(26−3×7) − 2×7 = 3×26 − 11×7
  得 −11 ≡ 15 (mod 26)，验算 7×15 = 105 = 4×26 + 1 ✓！`,
        callout: { type: 'teal', title: '第 19 章小结 · 去 RSA 小工坊亲手加密！', text: '同余方程、欧拉函数、高次幂取模和 RSA 是一套完整闭环——去「百宝箱 → 扩展欧几里得与 RSA 工坊」动手演练一遍就能彻底融会贯通！' },
        practice: {
          q: '（课本习题 19 经典）利用费马小定理计算 2¹⁰⁰ mod 11 的余数为（ ）。',
          options: ['A. 1', 'B. 2', 'C. 4', 'D. 8'],
          answer: 0,
          explain: '11 为素数且 gcd(2,11)=1，由费马小定理 2¹⁰ ≡ 1 (mod 11)，故 2¹⁰⁰ = (2¹⁰)¹⁰ ≡ 1¹⁰ = 1 (mod 11)。'
        }
      }
    ]
  }
];
