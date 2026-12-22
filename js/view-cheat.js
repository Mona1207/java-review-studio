// ============================================================================
// view-cheat.js — 考前 10 分钟急救卡（可打印）
// ============================================================================
const CARDS = [
  ['1. 语法与基本类型红线', 'tag-red', '选择必考', [
    '<code>javac A.java</code> 编译出所有类的 <code>.class</code>；<code>java A</code> 运行<strong>绝不加 .class</strong>。',
    '最多 1 个 <code>public</code> 类且与文件名同名；无 <code>free/delete</code>；<code>goto/const</code> 是保留关键字；<code>sizeof/String/true/null/main/Public</code> <strong>不是</strong>关键字。',
    '<code>byte</code> 1B（<strong>-128~127</strong>）；<code>float</code> 赋值加 <code>f</code>；<code>long</code> 超范围加 <code>L</code>；<code>boolean</code> 禁转 0/1。',
    '负数取模符号随被除数：<code>-10 % -3 == -1</code>；整数除法截断 <code>7 / 2 == 3</code>，小数写 <code>7 / 2.0</code>。',
    '自动提升：<code>byte/short/char → int → long → float → double</code>。'
  ]],
  ['2. 长度三兄弟 & 输入输出陷阱', 'tag-indigo', '填空必背', [
    '<strong>数组</strong> <code>arr.length</code>（无括号）；<strong>String</strong> <code>s.length()</code>（有括号）；<strong>集合</strong> <code>list.size()</code>（有括号）。',
    '命令行 <code>java App a bb c</code>：<code>args</code> 不含类名，<code>args.length == 3</code>，<code>args[1] == "bb"</code>。',
    '<code>sc.nextDouble()</code> 后若接 <code>sc.nextLine()</code>，中间必须补一句 <code>sc.nextLine();</code> 吃掉回车！',
    '<code>printf</code>：<code>%s</code> 字符串、<code>%.2f</code> 两位小数、<code>%d</code> 整数、<code>%n</code> 换行。',
    '<code>do-while</code> 至少执行 1 次；<code>break</code> 跳出整循环，<code>continue</code> 只跳本轮。'
  ]],
  ['3. 面向对象、权限与多态铁律', 'tag-red', '大题核心', [
    '<code>Person p2 = p1;</code> 仅复制引用地址，不建新对象；基本类型按值传递不改原值。',
    '构造方法与类名同名、<strong>严禁写 void</strong>；手写有参构造后默认无参构造消失。',
    '权限阶梯：<code>private &lt; 默认 &lt; protected（同包+不同包子类）&lt; public</code>；顶层类/接口只允许 <code>public</code> 或默认。',
    '<code>static</code> 块加载时执行 1 次；<code>static</code> 内禁用 <code>this/super</code>；<code>final</code> 方法可重载不可重写。',
    '构造链先父后子；多态口诀：<strong>编译看左边，运行看右边</strong>；实现接口方法必须加 <code>public</code>！'
  ]],
  ['4. String、包装类与集合速查', 'tag-amber', '阅读高频', [
    '<code>==</code> 比地址，<code>equals()</code> 比内容；<code>s.concat("x")</code> 不改原串必须重新赋值。',
    '<code>substring(s, e)</code> <strong>左闭右开</strong> <code>[s, e)</code>；<code>StringBuffer</code> 线程安全，<code>StringBuilder</code> 最快。',
    '包装类全在 <code>java.lang</code>：仅 <code>int→Integer</code>、<code>char→Character</code> 变长；解析用 <code>Integer.parseInt</code> / <code>Double.parseDouble</code>。',
    '<code>TreeSet</code> 自动去重 + 自然升序；<code>Hashtable</code> 线程安全禁 null；<code>HashMap</code> 允许 null。'
  ]],
  ['5. 异常、标准包与文件 I/O', 'tag-teal', '必背套路', [
    '语法/编译错<strong>不属于</strong>异常；受检异常（<code>IOException/EOFException/InterruptedException</code>）必须 <code>try-catch</code> 或 <code>throws</code>。',
    '<code>throws</code> 放方法头声明类型，<code>throw</code> 放方法体抛对象；多 <code>catch</code> 先子类后父类；<code>finally</code> 必执行。',
    '<code>java.lang.*</code> 自动导入；Socket 网络编程在 <strong><code>java.net.*</code></strong>！',
    '追加写：<code>new FileOutputStream("a.txt", true)</code>；随机读写：<code>new RandomAccessFile("1.txt", "rw")</code>。',
    '结束标志：字节流 <code>read() == -1</code>；缓冲字符流 <code>readLine() == null</code>；数据流读写严格同序同型。'
  ]],
  ['6. 多线程、Swing 与交卷 30 秒检查', 'tag-indigo', '稳拿满分', [
    '推荐 <code>implements Runnable</code>；<strong>只有 <code>start()</code> 开新线程</strong>，<code>run()</code> 只是普通调用；<code>synchronized</code> 加互斥锁。',
    '<code>JFrame / Frame</code> 默认 <strong>BorderLayout</strong>；<code>Panel / JPanel</code> 默认 <strong>FlowLayout</strong>；按钮点击监听 <strong><code>ActionListener</code></strong>。',
    '<strong>高频手写公式</strong>：最值 <code>max = arr[0]</code>；转置 <code>new int[cols][rows]</code> + <code>t[j][i] = m[i][j]</code>；素数 <code>n &lt; 2</code> + <code>i*i &lt;= n</code>；辗转相除 <code>while(b!=0){t=a%b;a=b;b=t;}</code>。',
    '<strong>交卷检查</strong>：① 构造没写 void？② 接口重写加 public？③ 数组循环没写 <code>&lt;=</code>？④ 关流了？'
  ]]
];

export function renderCheat(main) {
  main.innerHTML = `
  <div class="view-fade cheat">
    <section class="page-banner cheat-banner">
      <div class="banner-kicker">LAST 10 MINUTES</div>
      <h1>考前 10 分钟急救卡</h1>
      <p class="banner-desc">把失分率最高的公式、速查表与交卷检查浓缩成 6 张卡，可打印或另存为 PDF。</p>
      <div class="banner-actions"><button type="button" class="btn banner-btn-light" id="print-cheat-btn">打印 / 另存为 PDF</button></div>
    </section>
    <div class="cheat-masonry">
      ${CARDS.map(([title, cls, tag, items]) => `
        <section class="card cheat-card">
          <h3><span>${title}</span><span class="tag ${cls}">${tag}</span></h3>
          <ul class="cheat-list">${items.map(i => `<li>${i}</li>`).join('')}</ul>
        </section>`).join('')}
    </div>
  </div>`;
  main.querySelector('#print-cheat-btn').addEventListener('click', () => window.print());
}
