// ============================================================================
// 第一篇：核心知识逐节精讲（融合《Java 复习宝典》全 8 章 23 节 + 期末高分拓展）
// ============================================================================

export const CHAPTERS = [
  {
    id: 'ch1',
    num: 'CHAPTER 01',
    shortTitle: '运行机制与基础语法',
    title: '第一章 · Java 运行机制、基础语法与流程控制',
    summary: '夯实 JDK 编译运行原理、全部 50 个关键字与陷阱、8 种基本数据类型、运算符优先级与循环基础算法。',
    tags: ['javac/java 与 .class', '50 个关键字', '8 种基本类型', '流程控制'],
    sections: [
      {
        id: '1.1',
        title: '1.1 JDK 编译运行、.class 字节码与垃圾回收（GC）',
        goal: '掌握编译运行命令、源文件与 .class 对应关系及 GC 自动回收特点',
        points: [
          { tags: ['必备'], html: '<strong>编译命令</strong>：使用 <code>javac Hello.java</code> 将源代码编译为平台无关的字节码文件 <code>Hello.class</code>。' },
          { tags: ['必备'], html: '<strong>运行命令</strong>：使用 <code>java Hello</code> 启动 JVM 解释执行字节码（<strong>末尾绝不能加 .class</strong>）。' },
          { tags: [], html: '<strong>多类与 .class 数量</strong>：一个 <code>.java</code> 源文件中定义了几个类，编译后就生成几个对应的 <code>.class</code> 文件。' },
          { tags: ['必考'], html: '<strong>public 类命名规则</strong>：一个源文件最多只能有一个 <code>public</code> 类，且文件名必须与该类名完全一致（区分大小写）。' },
          { tags: ['必备'], html: '<strong>环境变量作用</strong>：<code>PATH</code> 定位 <code>javac/java</code> 可执行命令；<code>CLASSPATH</code> 指示 JVM 查找 <code>.class</code> 文件的路径。' },
          { tags: [], html: '<strong>垃圾回收（GC）</strong>：Java 用 <code>new</code> 创建对象，<strong>无 <code>free / delete</code> 关键字</strong>；GC 自动回收，无法指定精确回收时间（<code>System.gc()</code> 也只是“建议”回收）。' }
        ],
        codeTitle: '单文件定义多类时的命名与编译产物',
        code: `// 文件名必须保存为 PublicDemo.java（与唯一的 public 类同名）
class Helper { }               // 编译后生成 Helper.class
public class PublicDemo {      // 编译后生成 PublicDemo.class
    public static void main(String[] args) {
        System.out.println("共生成 2 个 .class 文件");
    }
}`,
        callout: {
          type: 'amber',
          title: '易错避坑 & JDK / JRE / JVM 关系拓展',
          text: '① 一个 Java 类中可以没有 main() 方法（能正常编译，只是不能直接作为程序入口运行）。② 包含关系：JDK（开发工具包，含 javac） ⊃ JRE（运行环境） ⊃ JVM（Java 虚拟机，负责“一次编译，到处运行”）。'
        },
        practice: {
          q: '【单选】源文件包含 class A{} 和 public class B{ public static void main(String[] args){} }，保存名及编译产物是（ ）。',
          options: ['A. A.java，生成 B.class', 'B. B.java，生成 A.class 和 B.class', 'C. B.java，只生成 B.class', 'D. A.java，编译失败'],
          answer: 1,
          explain: '文件名必须与唯一的 public 类 B 同名（B.java）；源文件定义了 A、B 两个类，故生成 A.class 和 B.class 两个字节码文件。'
        }
      },
      {
        id: '1.2',
        title: '1.2 标识符规则与 Java 全部 50 个关键字',
        goal: '牢记合法标识符 4 条规则，分清 50 个关键字（含 goto/const）与非关键字陷阱',
        points: [
          { tags: ['必备'], html: '<strong>合法组成</strong>：只能由字母（含中文/Unicode 字母）、数字、下划线 <code>_</code>、美元符 <code>$</code> 组成，且<strong>不能以数字开头</strong>。' },
          { tags: ['必考'], html: '<strong>禁用冲突</strong>：不能与关键字或字面量（<code>true</code>、<code>false</code>、<code>null</code>）重名；Java 关键字<strong>全部小写</strong>（所以 <code>Public</code> 不是关键字）。' },
          { tags: ['拓展'], html: '<strong>驼峰命名规范</strong>：类名大驼峰（<code>StudentInfo</code>）、变量与方法小驼峰（<code>maxScore</code>）、常量全大写下划线（<code>MAX_VALUE</code>）。' }
        ],
        tableTitle: 'Java 全部 50 个关键字完整分类表（必考陷阱对照）',
        table: {
          headers: ['分类', '全部关键字（共 50 个）', '易考重点标注'],
          rows: [
            ['访问权限 (3)', '<code>public</code>、<code>protected</code>、<code>private</code>', '必备·必考 四权限可见范围（另有默认不写）'],
            ['类与继承 (11)', '<code>class</code>、<code>interface</code>、<code>abstract</code>、<code>extends</code>、<code>implements</code>、<code>enum</code>、<code>new</code>、<code>package</code>、<code>import</code>、<code>this</code>、<code>super</code>', '必考 单继承、多实现、this/super 禁用在 static 中'],
            ['修饰符 (7)', '<code>static</code>、<code>final</code>、<code>synchronized</code>、<code>volatile</code>、<code>transient</code>、<code>native</code>、<code>strictfp</code>', '必考 static 类成员、final、synchronized 锁'],
            ['类型/返回 (9)', '<code>byte</code>、<code>short</code>、<code>int</code>、<code>long</code>、<code>float</code>、<code>double</code>、<code>char</code>、<code>boolean</code>、<code>void</code>', '必考 byte -128~127、构造不能写 void'],
            ['流程控制 (12)', '<code>if</code>、<code>else</code>、<code>switch</code>、<code>case</code>、<code>default</code>、<code>for</code>、<code>while</code>、<code>do</code>、<code>break</code>、<code>continue</code>、<code>return</code>、<code>instanceof</code>', '必考 do-while 至少 1 次、instanceof 判类型'],
            ['异常处理 (5)', '<code>try</code>、<code>catch</code>、<code>finally</code>、<code>throw</code>、<code>throws</code>', '必考 throw vs throws、finally 必执行'],
            ['断言/保留 (3)', '<code>assert</code>、<code>goto</code>、<code>const</code>', '必备·必考 goto 与 const 是保留关键字！'],
            ['非关键字陷阱', '<code>true</code>、<code>false</code>、<code>null</code>；<code>sizeof</code>、<code>String</code>、<code>System</code>、<code>main</code>、<code>Public</code>、<code>free</code>', '必考 问“不是关键字”优先找 sizeof / String / main']
          ]
        },
        practice: {
          q: '【单选】下列选项中，不是 Java 关键字的是（ ）。',
          options: ['A. goto', 'B. const', 'C. sizeof', 'D. super'],
          answer: 2,
          explain: 'goto 和 const 是 Java 保留关键字，super 是关键字；sizeof 是 C/C++ 运算符，不是 Java 关键字。'
        }
      },
      {
        id: '1.3',
        title: '1.3 Java 全部 8 种基本数据类型与字面量后缀',
        goal: '熟记 8 种基本类型的字节数、取值范围（尤其 byte）、数组默认值及 L/f 后缀',
        points: [
          { tags: ['必备'], html: '<strong>四大类 8 种</strong>：整数（<code>byte/short/int/long</code>）、浮点（<code>float/double</code>）、字符（<code>char</code>）、布尔（<code>boolean</code>）。注意：<code>String</code> 是引用类型，不是基本类型！' },
          { tags: ['必备'], html: '<strong>字面量默认</strong>：整数默认 <code>int</code>（超范围必须加 <code>L</code>）；小数默认 <code>double</code>（赋给 <code>float</code> 必须加 <code>f/F</code>）。' },
          { tags: ['必考'], html: '<strong>布尔独立性</strong>：<code>boolean</code> 仅取 <code>true / false</code>，严禁与整数 <code>0 / 1</code> 互转（<code>if (1)</code> 在 Java 中编译报错！）。' }
        ],
        tableTitle: 'Java 全部 8 种基本数据类型完整速查表',
        table: {
          headers: ['类型', '字节 / 位', '取值范围', '默认值', '易考后缀与要点'],
          rows: [
            ['<code>byte</code>', '1B / 8位', '<strong>-128 ~ 127</strong> (-2⁷ ~ 2⁷-1)', '<code>0</code>', '必考 最高频取值范围考点'],
            ['<code>short</code>', '2B / 16位', '-32768 ~ 32767', '<code>0</code>', '运算时自动提升为 int'],
            ['<code>int</code>', '4B / 32位', '-2³¹ ~ 2³¹-1（约 ±21亿）', '<code>0</code>', '必备 整数字面量默认类型'],
            ['<code>long</code>', '8B / 64位', '-2⁶³ ~ 2⁶³-1', '<code>0L</code>', '超大整数末尾必须加 L'],
            ['<code>float</code>', '4B / 32位', '单精度浮点（约 7 位有效）', '<code>0.0f</code>', '必考 赋小数必须加 f'],
            ['<code>double</code>', '8B / 64位', '双精度浮点（约 15 位有效）', '<code>0.0</code>', '必备 小数字面量默认类型'],
            ['<code>char</code>', '2B / 16位', '0 ~ 65535（无符号 Unicode）', "<code>'\\u0000'</code>", '单引号包裹单字符，可存 1 个汉字'],
            ['<code>boolean</code>', '逻辑 1 位', '仅 <code>true / false</code>', '<code>false</code>', '必考 不能与 0/1 互转']
          ]
        },
        codeTitle: '基本类型字面量、赋值与溢出陷阱',
        code: `int _price = 100;             // 合法标识符：下划线开头
byte b = 127;                 // 合法：最大 127，写 128 编译报错
// byte b2 = b + 1;           // 编译报错！b+1 自动提升为 int，需强转 (byte)(b+1)
b += 1;                       // 复合赋值 += 自带隐式强转！结果溢出回绕为 -128
long big = 10000000000L;      // 超出 int 范围末尾必须加 L
float f = 3.14f;              // 赋给 float 必须加 f
char ch = '中';               // Java 用 2 字节 Unicode，可直接存一个汉字`,
        practice: {
          q: '【单选】在 Java 中，byte 类型的取值范围是（ ）。',
          options: ['A. -127 ~ 128', 'B. -128 ~ 127', 'C. -32768 ~ 32767', 'D. 0 ~ 255'],
          answer: 1,
          explain: 'byte 占 1 字节（8 位）有符号补码，范围为 -2^7 到 2^7-1，即 -128 ~ 127。'
        }
      },
      {
        id: '1.4',
        title: '1.4 运算符优先级、自动类型提升、Scanner 与 printf',
        goal: '攻克混合运算类型提升、整数除法截断、负数取模符号及输入输出细节',
        points: [
          { tags: ['必备'], html: '<strong>自动类型提升链</strong>：<code>byte / short / char → int → long → float → double</code>。' },
          { tags: ['必考'], html: '<strong>强转优先级</strong>：强转符 <code>(short)</code> 优先级高于 <code>/</code> 和 <code>*</code>，故 <code>(short) x / y * 2</code> 中强转仅作用于 <code>x</code>，与 <code>double y</code> 运算后整体仍为 <code>double</code>。' },
          { tags: ['必考'], html: '<strong>整数除法与向上取整</strong>：<code>7 / 2 == 3</code>（小数截断），需小数写 <code>7 / 2.0</code>；按小时向上取整用 <code>(minutes + 59) / 60</code>。' },
          { tags: ['必考'], html: '<strong>负数取模规则</strong>：余数符号<strong>只与被除数（左边）相同</strong>，例如 <code>-10 % -3 == -1</code>、<code>-10 % 3 == -1</code>、<code>10 % -3 == 1</code>。' },
          { tags: ['必考'], html: '<strong>短路运算符</strong>：<code>&&</code> 左假右不执行；<code>||</code> 左真右不执行（防空指针经典写法：<code>s != null && s.length() > 0</code>）。' },
          { tags: ['拓展'], html: '<strong>前自增 vs 后自增</strong>：<code>++i</code> 先加再用；<code>i++</code> 先用后加。例如 <code>int i=5; int a = i++;</code> 后 <code>a=5, i=6</code>。' }
        ],
        codeTitle: '类型提升、负数取模与 printf 格式化输出',
        code: `static double method(byte x, double y) {
    return (short) x / y * 2;     // (short) 仅作用于 x，整体升为 double
}
public static void main(String[] args) {
    System.out.println(-10 % -3); // 输出 -1（符号随被除数 -10）
    System.out.println(7 / 2);    // 输出 3（整数除法截断）
    System.out.println(7 / 2.0);  // 输出 3.5（浮点除法）
    System.out.printf("费用: %.2f 元%n", (61 + 59) / 60 * 5.0);
}`,
        callout: {
          type: 'red',
          title: '考场高危陷阱：Scanner 残留回车符',
          text: 'Scanner 先调 nextInt() / nextDouble() 再调 nextLine() 时，nextDouble() 会把回车符 \\n 留在输入缓冲区，必须额外补一句 sc.nextLine(); 吃掉回车！可去【互动实验室 → Scanner 缓冲区显微镜】亲自体验。'
        },
        practice: {
          q: '【单选】方法 ReturnType method(byte x, double y) { return (short) x / y * 2; } 的返回类型应为（ ）。',
          options: ['A. byte', 'B. short', 'C. int', 'D. double'],
          answer: 3,
          explain: '(short) 仅作用于 x，随后与 double 类型的 y 做除法运算，整体自动提升为 double。'
        }
      },
      {
        id: '1.5',
        title: '1.5 选择结构与循环结构（含高频基础算法）',
        goal: '区分三种循环执行次数、break/continue 差异，掌握拆位反转与素数判定模板',
        points: [
          { tags: ['必考'], html: '<strong>if-else 顺序铁律</strong>：多分支判定（如三角形类型）必须<strong>先拦非法输入，再判更严格条件（等边在等腰前）</strong>，否则会被宽泛分支提前截走。' },
          { tags: ['必备'], html: '<strong>switch 防穿透</strong>：每个 <code>case</code> 分支末尾通常加 <code>break;</code>；JDK 7+ 支持 <code>byte/short/int/char/String/enum</code>（<strong>不支持 long/float/double/boolean</strong>）。' },
          { tags: ['必备'], html: '<strong>三种循环区别</strong>：<code>for / while</code> 先判断后执行（可能 0 次）；<code>do-while</code> 先执行后判断，<strong>至少执行 1 次</strong>（注意末尾分号 <code>while(...);</code>）。' },
          { tags: ['必备'], html: '<strong>break vs continue</strong>：<code>break</code> 彻底跳出当前整个循环；<code>continue</code> 只跳过本轮剩余语句，直接进入下一轮。' }
        ],
        codeTitle: '拆位反转（回文数）、素数判定与 1~100 随机数',
        code: `int n = 12321, temp = n, rev = 0;
while (temp > 0) {
    rev = rev * 10 + temp % 10;   // % 10 取末位
    temp /= 10;                   // / 10 去末位
}
boolean isPalindrome = (rev == n); // true（回文数）

boolean isPrime = (n >= 2);        // 0 和 1 都不是素数！
for (int i = 2; i * i <= n; i++) {
    if (n % i == 0) { isPrime = false; break; }
}
int target = new java.util.Random().nextInt(100) + 1; // [0,99]+1 => 1~100`,
        practice: {
          q: '【单选】不论循环条件是否成立，下列哪种循环体至少执行一次（ ）。',
          options: ['A. while', 'B. do-while', 'C. for', 'D. for-each'],
          answer: 1,
          explain: 'do-while 先执行一次循环体，再判断 while 条件，因此不论条件真假都至少执行 1 次。'
        }
      }
    ]
  },
  {
    id: 'ch2',
    num: 'CHAPTER 02',
    shortTitle: '方法设计与数组操作',
    title: '第二章 · 方法设计与数组操作',
    summary: '掌握方法重载与基本类型值传递机制，区分数组/字符串/集合长度三兄弟，精通二维数组转置与经典排序查找算法。',
    tags: ['值传递机制', '方法重载 Overload', '长度三兄弟', '矩阵转置与排序'],
    sections: [
      {
        id: '2.1',
        title: '2.1 方法定义、return、值传递与方法重载',
        goal: '彻底理解基本类型按值传递为何不改外部实参，以及方法重载的判定条件',
        points: [
          { tags: [], html: '<strong>return 规则</strong>：<code>void</code> 方法可不写 <code>return</code>（可用 <code>return;</code> 提前结束）；同一方法不同分支内可写多条 <code>return</code>；可返回基本类型、对象或数组。' },
          { tags: ['必考'], html: '<strong>基本类型值传递</strong>：传递 <code>int / double</code> 等基本类型时仅拷贝数值副本，<strong>方法内修改形参绝不会影响外部实参原值</strong>！' },
          { tags: ['必考'], html: '<strong>引用类型参数</strong>：传递的是引用的地址副本——在方法内修改数组元素 <code>arr[0] = 9</code> 或对象属性外部可见；但如果仅让形参重新指向新对象 <code>arr = new int[3]</code>，外部引用不变。' },
          { tags: ['必考'], html: '<strong>方法重载（Overload）</strong>：发生在<strong>同一个类中</strong>，方法名相同、<strong>参数列表必须不同（个数 / 类型 / 顺序）</strong>，与返回值类型、修饰符无关！' }
        ],
        codeTitle: '值传递机制与方法重载示例',
        code: `public class PassByValueDemo {
    static void calculate(int j) {         // 形参 j 是数值拷贝副本
        for (int i = 0; i < 10; i++) j++;
        System.out.println("方法内 j = " + j); // 输出 20
    }
    static int add(int a, int b) { return a + b; }          // 重载 1
    static double add(double a, double b) { return a + b; } // 重载 2

    public static void main(String[] args) {
        int j = 10;
        calculate(j);
        System.out.println("main 中 j = " + j); // 仍输出 10！（值传递）
    }
}`,
        practice: {
          q: '【单选】关于 return 语句，下列说法正确的是（ ）。',
          options: ['A. 只能让方法返回数值', 'B. 所有方法都必须含有 return', 'C. 方法中可以有多句 return', 'D. 不能用来返回对象'],
          answer: 2,
          explain: '不同分支可写多句 return；void 方法可不写 return；return 可返回任意基本类型、对象或数组。'
        }
      },
      {
        id: '2.2',
        title: '2.2 一维数组、默认初始化、长度区分与命令行参数',
        goal: '牢记数组默认值、下标越界异常、length/length()/size() 区别与 args[] 规则',
        points: [
          { tags: [], html: '<strong>声明与下标</strong>：<code>int[] a = new int[5];</code>（声明时左边中括号内绝不写长度）；合法下标 <code>0 ~ a.length - 1</code>，越界抛 <code>ArrayIndexOutOfBoundsException</code>。' },
          { tags: ['必备'], html: '<strong>默认初始化</strong>：<code>new</code> 出的数组自动赋默认值——整数 <code>0</code>、小数 <code>0.0</code>、布尔 <code>false</code>、字符 <code>\'\\u0000\'</code>、引用/字符串 <code>null</code>。' },
          { tags: ['必考', '必备'], html: '<strong>命令行参数 <code>args[]</code></strong>：执行 <code>java Test aaa bb c</code> 时，<code>args</code> <strong>不含类名 Test</strong>，为 <code>{"aaa", "bb", "c"}</code>，长度是 3。' }
        ],
        tableTitle: '长度 / 元素个数获取方式全对比（★ 必考防混三兄弟）',
        table: {
          headers: ['对象类型', '获取方式', '有无括号', '示例代码'],
          rows: [
            ['数组（一维/二维）', '<code>.length</code>（属性）', '<strong>无括号</strong>', '<code>arr.length</code>、<code>b[i].length</code>'],
            ['字符串（String）', '<code>.length()</code>（方法）', '<strong>有括号</strong>', '<code>s.length()</code>、<code>args[1].length()</code>'],
            ['集合（List/Set/Map）', '<code>.size()</code>（方法）', '<strong>有括号</strong>', '<code>list.size()</code>、<code>set.size()</code>、<code>map.size()</code>']
          ]
        },
        codeTitle: '数组默认初始化与打擂台求最值（负数数组不翻车）',
        code: `public class ArrayDemo {
    static int[] arr = new int[5]; // 默认全为 0
    public static void main(String[] args) {
        int[] x = {-12, -5, -38, -7};
        int max = x[0];            // 铁律：用 x[0] 初始化，严禁写 max = 0
        for (int i = 1; i < x.length; i++) {
            if (x[i] > max) max = x[i];
        }
        System.out.println("max = " + max); // 输出 -5
    }
}`,
        practice: {
          q: '【单选】命令行键入 java Test aaa bb c，执行 int k1 = args.length; int k2 = args[1].length(); 后 k1 和 k2 分别是（ ）。',
          options: ['A. 3 和 2', 'B. 4 和 2', 'C. 3 和 3', 'D. 1 和 2'],
          answer: 0,
          explain: 'args 不含类名，共有 3 个元素（k1=3）；下标 1 是 "bb"，调用 length() 得 2（k2=2）。'
        }
      },
      {
        id: '2.3',
        title: '2.3 二维数组、矩阵转置、数组排序与查找（含拓展）',
        goal: '掌握不规则二维数组长度写法、矩阵转置下标互换规律，以及 Arrays.sort / 冒泡 / 选择 / 二分查找',
        points: [
          { tags: [], html: '<strong>不规则二维数组</strong>：Java 二维数组是“数组的数组”，每行长度可不同；行数 <code>b.length</code>，第 <code>i</code> 行列数 <code>b[i].length</code>。' },
          { tags: ['必备'], html: '<strong>矩阵转置核心公式</strong>：<code>rows × cols</code> 转置为 <code>cols × rows</code>，新数组写 <code>new int[cols][rows]</code>，赋值 <code>t[j][i] = m[i][j]</code>。' },
          { tags: ['必备'], html: '<strong>库函数排序</strong>：<code>Arrays.sort(x);</code> 默认升序；打印一维数组用 <code>Arrays.toString(x)</code>。' },
          { tags: ['拓展'], html: '<strong>手写排序与二分查找</strong>：期末大题常考手写<strong>冒泡排序</strong>（相邻比较沉底）、<strong>选择排序</strong>（每轮找最小下标 <code>minIdx</code> 交换）和有序数组的<strong>二分查找</strong>（<code>O(log n)</code>）。' }
        ],
        codeTitle: '不规则二维数组、矩阵转置与手写冒泡/二分查找（拓展）',
        code: `// 1. 不规则二维数组求和
int[][] b = {{1, 1, 1}, {2, 2}, {3}};
int sum = 0;
for (int i = 0; i < b.length; i++)
    for (int j = 0; j < b[i].length; j++) sum += b[i][j]; // 10

// 2. 冒泡排序（升序）
for (int i = 0; i < arr.length - 1; i++) {
    for (int j = 0; j < arr.length - 1 - i; j++) {
        if (arr[j] > arr[j + 1]) {
            int tmp = arr[j]; arr[j] = arr[j + 1]; arr[j + 1] = tmp;
        }
    }
}

// 3. 二分查找（前提：arr 已按升序排列）
static int binarySearch(int[] arr, int target) {
    int left = 0, right = arr.length - 1;
    while (left <= right) {
        int mid = left + (right - left) / 2;
        if (arr[mid] == target) return mid;
        else if (arr[mid] < target) left = mid + 1;
        else right = mid - 1;
    }
    return -1;
}`,
        practice: {
          q: '【单选】执行 int[] x = {12, 35, 8, 7, 2}; Arrays.sort(x); 后 x[1] 的值是（ ）。',
          options: ['A. 2', 'B. 7', 'C. 8', 'D. 12'],
          answer: 1,
          explain: 'Arrays.sort(x) 默认按升序排列为 {2, 7, 8, 12, 35}，下标 1 的元素为 7。'
        }
      }
    ]
  },
  {
    id: 'ch3',
    num: 'CHAPTER 03',
    shortTitle: '面向对象基础与封装',
    title: '第三章 · 面向对象基础（类、对象、封装与 static / final）',
    summary: '理解对象引用赋值的内存本质，精通构造方法 4 条铁律、this 关键字、四种访问权限矩阵以及 static 与 final 的核心约束。',
    tags: ['引用赋值本质', '构造方法与 this', '四权限矩阵', 'static 与 final'],
    sections: [
      {
        id: '3.1',
        title: '3.1 对象引用赋值、构造方法与 this 关键字',
        goal: '辨析对象引用赋值本质，熟记构造方法 4 条铁律与 this 的 3 大核心用法',
        points: [
          { tags: ['必考'], html: '<strong>引用赋值本质</strong>：执行 <code>Person p2 = p1;</code> <strong>不创建新对象</strong>，仅复制堆内存地址，两者指向堆中同一个对象（改 <code>p2</code> 属性，<code>p1</code> 同步变）。' },
          { tags: ['必考'], html: '<strong>构造方法铁律</strong>：与类名完全同名；<strong>不能写任何返回类型（连 void 也不行！）</strong>；在 <code>new</code> 时自动调用，支持重载。' },
          { tags: ['必考', '必备'], html: '<strong>默认构造方法</strong>：未手写任何构造时，编译器赠送无参构造；<strong>一旦手写了有参构造，默认无参构造即消失</strong>（需手动补写）。' },
          { tags: ['必考'], html: '<strong><code>this</code> 三大用法</strong>：① <code>this.name = name;</code> 区分重名；② <code>this(...);</code> 构造首行互调（必须放第一行）；③ <code>return this;</code> 链式调用。' }
        ],
        codeTitle: '构造方法与 return this 链式调用',
        code: `public class Leaf {
    private int i = 0;
    public Leaf() { }            // 无参构造（严禁写 void！）
    Leaf increment() {
        i++;
        return this;             // 返回当前对象本身，支持链式调用
    }
    void print() { System.out.println("i = " + i); }
    public static void main(String[] args) {
        new Leaf().increment().increment().increment().print(); // 输出 i = 3
    }
}`,
        callout: {
          type: 'red',
          title: '静态禁区',
          text: 'main() 是 static 静态方法，任何 static 方法内部都严禁使用 this 和 super！'
        },
        practice: {
          q: '【判断】在 Java 中，执行 Person p2 = p1; 会在内存中复制出一个属性完全相同的新对象。',
          options: ['正确（√）', '错误（×）'],
          answer: 1,
          explain: '错误（×）。对象赋值仅复制引用地址，p1 和 p2 指向堆中的同一个对象，并没有创建新对象。'
        }
      },
      {
        id: '3.2',
        title: '3.2 封装与四种访问权限修饰符（完整矩阵表）',
        goal: '牢记四种访问权限的可见范围（重点 protected）以及顶层类/接口的修饰符限制',
        points: [
          { tags: [], html: '<strong>封装原则</strong>：成员变量设为 <code>private</code> 防止外部非法篡改，对外提供 <code>public</code> 的 getter/setter 或业务方法校验数据。' },
          { tags: ['必考', '必备'], html: '<strong>权限由严到宽</strong>：<code>private &lt; 默认（包权限）&lt; protected &lt; public</code>。' },
          { tags: ['必考', '必备'], html: '<strong>顶层类与接口限制</strong>：只能使用 <code>public</code> 或默认（不写），<strong>绝对不能用 <code>private / protected</code></strong> 修饰顶层类！' },
          { tags: ['必考'], html: '<strong>非权限修饰符</strong>：<code>static</code>、<code>final</code>、<code>abstract</code> 均<strong>不属于</strong>访问权限修饰符。' }
        ],
        tableTitle: '四种访问权限修饰符可见范围完整矩阵（★ 必考）',
        table: {
          headers: ['修饰符', '本类内部', '同包其他类', '不同包子类', '不同包非子类', '易考标注'],
          rows: [
            ['<code>private</code>', '√', '×', '×', '×', '仅本类可见（封装属性）'],
            ['<strong>默认（不写）</strong>', '√', '√', '×', '×', '必备 包访问权限'],
            ['<code>protected</code>', '√', '√', '<strong>√</strong>', '×', '必考 同包 + 不同包子类'],
            ['<code>public</code>', '√', '√', '√', '√', '全局所有类可见']
          ]
        },
        practice: {
          q: '【单选】关于 protected 修饰的成员变量，以下哪些类可以访问（ ）。',
          options: ['A. 仅本类内部', 'B. 同包中的类以及不同包的子类', 'C. 仅同包中的类', 'D. 任何类'],
          answer: 1,
          explain: 'protected 对本类、同包所有类以及不同包的子类均可见。'
        }
      },
      {
        id: '3.3',
        title: '3.3 static 与 final 关键字全解析',
        goal: '掌握 static 类成员与代码块加载顺序、静态访问禁区，以及 final 三大修饰效果',
        points: [
          { tags: ['必考'], html: '<strong>static 类成员</strong>：属于类本身，所有对象共享一份，可直接用 <code>类名.成员</code> 访问（无需 new 对象）。' },
          { tags: ['必考'], html: '<strong>static 静态代码块</strong>：<code>static { ... }</code> 在类首次加载到内存时自动执行且<strong>只执行一次</strong>（优先于 main 和构造方法）。' },
          { tags: ['必考', '必备'], html: '<strong>static 方法铁律</strong>：静态方法内不能用 <code>this / super</code>，也不能直接访问非静态成员（须先 <code>new</code> 对象）。' },
          { tags: ['必考'], html: '<strong>final 三大作用</strong>：① 修饰类 → 不可继承（如 <code>String</code>）；② 修饰方法 → <strong>不可重写（Override），但可在本类重载（Overload）</strong>；③ 修饰变量 → 常量不可重新赋值。' }
        ],
        codeTitle: 'static 加载时机、静态访问限制与 final 方法重载',
        code: `public class StaticFinalDemo {
    static int count = 1;       // 类变量（所有对象共享）
    int instanceVar = 10;       // 非静态实例变量
    static {
        count += 5;
        System.out.println("Static:" + count); // 类加载先输出 Static:6
    }
    final void show() { }       // final 方法禁止子类重写
    final void show(int x) { }  // 允许在本类合法重载！

    public static void main(String[] args) {
        // System.out.println(instanceVar); // 编译错！static 不能直访非静态
        System.out.println(StaticFinalDemo.count);
    }
}`,
        practice: {
          q: '【判断】用 final 修饰的方法既不能被子类重写，也不能在同一个类中被重载。',
          options: ['正确（√）', '错误（×）'],
          answer: 1,
          explain: '错误（×）。final 方法禁止被子类重写（Override），但允许在本类中改变参数列表进行重载（Overload）。'
        }
      }
    ]
  },
  {
    id: 'ch4',
    num: 'CHAPTER 04',
    shortTitle: '继承、多态、抽象与接口',
    title: '第四章 · 继承、多态、抽象类与接口',
    summary: '厘清单继承与 super 构造链执行顺序，精通方法重写与重载 6 项对比、多态动态绑定以及抽象类与接口的完整差异。',
    tags: ['super 构造链', 'Override vs Overload', '多态动态绑定', '抽象类 vs 接口'],
    sections: [
      {
        id: '4.1',
        title: '4.1 单继承、super 构造链与变量隐藏',
        goal: '看懂多层继承中 super() 逐层向上初始化顺序以及子类同名变量的隐藏现象',
        points: [
          { tags: ['必备'], html: '<strong>单继承原则</strong>：Java 类只允许单继承（<code>extends</code> 后只能写一个父类）；<code>Object</code> 是所有类的根父类。' },
          { tags: ['必考'], html: '<strong>继承范围</strong>：子类继承父类的非私有（非 <code>private</code>）属性和方法，<strong>不继承父类构造方法</strong>。' },
          { tags: ['必考', '必备'], html: '<strong>构造链（先父后子）</strong>：创建子类对象必先执行父类构造；子类构造首行未写 <code>super(...)</code> 时编译器自动补无参 <code>super();</code>（若父类无无参构造则编译报错！）。' },
          { tags: ['必考', '必备'], html: '<strong>变量隐藏</strong>：子类定义与父类同名成员变量时，默认访问子类自己的变量；访问父类成员需写 <code>super.变量</code>。' }
        ],
        codeTitle: 'super 构造链与同名变量隐藏（程序阅读高频原型）',
        code: `class SuperClass {
    int a, b;
    SuperClass(int aa, int bb) { a = aa; b = bb; }
}
class SubClass extends SuperClass {
    int c;
    SubClass(int aa, int bb, int cc) { super(aa, bb); c = cc; }
}
class SubSubClass extends SubClass {
    int a; // 隐藏了父类 SuperClass 的 a
    SubSubClass(int aa, int bb, int cc) {
        super(aa, bb, cc);  // 先初始化父类 a=10, b=20, c=30
        a = aa + bb + cc;   // 给子类自己的 a 赋值 60
    }
    void show() { System.out.println("a=" + a + ", b=" + b + ", c=" + c); }
} // 输出：a=60, b=20, c=30`,
        practice: {
          q: '【单选】关于 Java 继承与接口的叙述，正确的是（ ）。',
          options: ['A. 类只允许单一继承，但可同时实现多个接口', 'B. 一个类只能实现一个接口', 'C. 接口之间不能有继承关系', 'D. 类可以同时继承多个父类'],
          answer: 0,
          explain: 'Java 类单继承、接口多实现，且接口间可通过 extends 多继承。'
        }
      },
      {
        id: '4.2',
        title: '4.2 方法重写（Override）vs 方法重载（Overload）与多态',
        goal: '牢记重写与重载 6 项核心对比，掌握父类引用指向子类对象的多态遍历写法',
        points: [
          { tags: ['必考', '必备'], html: '<strong>多态三前提</strong>：① 继承或实现接口；② 子类重写父类方法；③ 父类/接口引用指向子类对象（向上转型）。' },
          { tags: ['必考'], html: '<strong>动态绑定口诀</strong>：<strong>编译看左边</strong>（父类必须有该方法声明），<strong>运行看右边</strong>（实际执行子类重写后的实现）。注意：成员变量没有多态，编译运行都看左边！' },
          { tags: ['拓展'], html: '<strong>向下转型安全校验</strong>：把父类引用强转回子类前，先用 <code>if (s instanceof Circle)</code> 判断，防止抛 <code>ClassCastException</code>。' }
        ],
        tableTitle: '方法重载（Overload）vs 方法重写（Override）完整对比表（★ 简答必考）',
        table: {
          headers: ['比较维度', '方法重载（Overload）', '方法重写 / 覆盖（Override）'],
          rows: [
            ['发生位置', '同一个类中', '父子类之间（继承/实现关系）'],
            ['方法名与参数', '同名，<strong>参数列表必须不同</strong>', '同名，<strong>参数列表必须完全相同</strong>'],
            ['返回值', '无要求（不能仅凭返回值区分）', '相同（或其子类型，协变返回）'],
            ['访问权限', '无要求', '子类权限<strong>不能比父类更严格</strong>（≥）'],
            ['抛出异常', '无要求', '子类抛出的受检异常范围不能更宽'],
            ['特殊限制', '<code>final</code> 方法可重载', '<code>final / private / static</code> 不可重写']
          ]
        },
        codeTitle: '父类数组多态遍历',
        code: `abstract class Shape { abstract double area(); }
class Circle extends Shape {
    double r; Circle(double r) { this.r = r; }
    double area() { return Math.PI * r * r; }
}
class Rect extends Shape {
    double w, h; Rect(double w, double h) { this.w = w; this.h = h; }
    double area() { return w * h; }
}
// Shape[] arr = { new Circle(2), new Rect(3, 4) };
// for (Shape s : arr) System.out.println(s.area()); // 多态动态绑定`,
        practice: {
          q: '【单选】关于覆盖（重写）与重载的关系，正确的是（ ）。',
          options: ['A. 覆盖发生在父子类之间，重载可发生在同一个类中', 'B. 覆盖可以不同名，重载必须同名', 'C. final 方法可被覆盖，不能被重载', 'D. 覆盖与重载是同一回事'],
          answer: 0,
          explain: '重写（覆盖）发生于父子类且同名同参，重载发生在同一类且参数列表不同；final 方法不可重写但可重载。'
        }
      },
      {
        id: '4.3',
        title: '4.3 抽象类（abstract）与接口（interface）完整对比',
        goal: '掌握抽象方法无方法体、类先 extends 后 implements、接口实现方法必须加 public',
        points: [
          { tags: ['必考', '必备'], html: '<strong>抽象方法与抽象类</strong>：抽象方法无 <code>{}</code> 方法体（以分号结尾）；有抽象方法的类必须是抽象类；<strong>抽象类不能 new，但可以不含抽象方法</strong>。' },
          { tags: ['必考', '必备'], html: '<strong>实现接口铁律</strong>：类<strong>先 extends 后 implements</strong>；非抽象类必须实现接口<strong>全部</strong>抽象方法，且修饰符<strong>必须写 <code>public</code></strong>（否则权限降级编译报错）。' }
        ],
        tableTitle: '抽象类（abstract class）vs 接口（interface）完整对比表（★ 简答必考）',
        table: {
          headers: ['比较维度', '抽象类（abstract class）', '接口（interface）'],
          rows: [
            ['关键字与关系', '类用 <code>extends</code>，只能单继承', '类用 <code>implements</code>，可多实现；接口间可多继承'],
            ['构造方法', '<strong>有构造方法</strong>（供子类 <code>super()</code> 调用）', '<strong>没有构造方法</strong>'],
            ['成员变量', '可以是普通变量或常量', '必备 默认全部是 <code>public static final</code> 常量'],
            ['成员方法', '可有普通方法和抽象方法', '必备 默认 <code>public abstract</code>（JDK 8+ 可含 <code>default/static</code>）'],
            ['设计意义', '抽取公共状态与默认实现（is-a）', '定义行为契约，策略模式解耦（like-a / can-do）']
          ]
        },
        codeTitle: '同时继承抽象类并实现接口',
        code: `abstract class Bird { abstract void sound(); }
interface Swimmable { void swim(); } // 默认 public abstract

public class Duck extends Bird implements Swimmable {
    void sound() { System.out.println("嘎嘎"); }
    public void swim() { System.out.println("鸭子游泳"); } // 必须写 public！
}`,
        practice: {
          q: '【判断】一个非抽象类使用 implements 实现某个接口时，只需实现自己需要的方法即可。',
          options: ['正确（√）', '错误（×）'],
          answer: 1,
          explain: '错误（×）。非抽象类必须实现接口中的全部抽象方法，否则该类也必须声明为 abstract。'
        }
      }
    ]
  },
  {
    id: 'ch5',
    num: 'CHAPTER 05',
    shortTitle: '常用核心类与集合框架',
    title: '第五章 · 常用核心类与集合框架',
    summary: '吃透 String 不可变性与 StringBuilder/StringBuffer 区别、8 种包装类数值解析，以及 List/Set/Map/Iterator 与对象排序。',
    tags: ['String 不可变性', '8 种包装类', 'List/Set/Map', 'Comparable 拓展'],
    sections: [
      {
        id: '5.1',
        title: '5.1 String 不可变性、全部高频方法与 StringBuffer / StringBuilder',
        goal: '吃透 equals 与 ==、concat 不可变陷阱、substring 左闭右开规律及可变字符串三者对比',
        points: [
          { tags: ['必考', '必备'], html: '<strong><code>equals()</code> vs <code>==</code></strong>：<code>==</code> 比内存地址（两次 <code>new String("abc")</code> 为 <code>false</code>）；<code>equals()</code> 比字符内容（为 <code>true</code>）。' },
          { tags: ['必考', '必备'], html: '<strong>不可变性（高危易错）</strong>：<code>s1.concat("SE")</code> 返回新串，不重新赋值则 <code>s1</code> 原值不变！' },
          { tags: ['拓展'], html: '<strong>三剑客对比</strong>：<code>String</code> 不可变（少量操作）；<code>StringBuffer</code> 可变、<strong>线程安全</strong>（synchronized，默认容量 16）；<code>StringBuilder</code> 可变、<strong>非线程安全但单线程最快</strong>。' }
        ],
        tableTitle: 'String 高频常用方法完整速查表',
        table: {
          headers: ['方法签名', '功能说明', '易考示例与注意点'],
          rows: [
            ['<code>equals(Object s)</code>', '比较字符串内容是否相同', '必考 区分大小写；忽略大小写用 <code>equalsIgnoreCase()</code>'],
            ['<code>length()</code>', '返回字符个数（有括号）', '必考 勿与数组 <code>.length</code> 混淆'],
            ['<code>charAt(int i)</code>', '获取下标 i 处的字符', '必考 下标从 0 开始'],
            ['<code>indexOf(String str)</code>', '首次出现下标（无则 -1）', '必考 <code>indexOf("#", n + 1)</code> 往后找下一个'],
            ['<code>substring(int s, int e)</code>', '截取子串 <code>[s, e)</code>', '必考 <strong>左闭右开</strong>（含 s 不含 e，长度 e-s）'],
            ['<code>concat(String str)</code>', '拼接并返回新字符串', '必考 不改原对象，须 <code>s = s.concat(...)</code>'],
            ['<code>contains / split / trim / replace</code>', '包含 / 切分 / 去空白 / 替换', '均返回新值，不改原串']
          ]
        },
        codeTitle: 'String 不可变性、equals/== 与 substring 左闭右开',
        code: `String s1 = new String("Java"), s2 = new String("Java");
s1.concat("SE"); // 未接收返回值，s1 依然是 "Java"
System.out.println(s1 + " " + s1.equals(s2) + " " + (s1 == s2)); // Java true false

String s = "2026#Java#Final";
int i = s.indexOf("#"), j = s.indexOf("#", i + 1); // i=4, j=9
System.out.println(s.substring(i + 1, j));         // 截 [5, 9) -> "Java"`,
        practice: {
          q: '【单选】执行 String s = "2026#Java#Final"; int i = s.indexOf("#"); int j = s.indexOf("#", i+1); System.out.println(s.substring(i+1, j)); 输出（ ）。',
          options: ['A. 2026', 'B. Java', 'C. #Java#', 'D. Final'],
          answer: 1,
          explain: 'i=4，j=9，substring(5, 9) 左闭右开截取下标 5~8 的 4 个字符，即 "Java"。'
        }
      },
      {
        id: '5.2',
        title: '5.2 8 种基本类型包装类全表与字符串解析',
        goal: '牢记 Integer 与 Character 特殊命名，分清 parseInt/parseDouble 数学加法与字符串拼接',
        points: [
          { tags: [], html: '<strong>包装类位置</strong>：全部在 <code>java.lang</code> 包，无需 <code>import</code>，均继承自 <code>Object</code>（<code>instanceof Object</code> 恒为 <code>true</code>）。' },
          { tags: ['必备'], html: '<strong>特殊命名</strong>：仅 <code>int → Integer</code>、<code>char → Character</code> 名字变长，其余 6 种均为首字母大写。' },
          { tags: ['必备'], html: '<strong>字符串转数值</strong>：<code>Integer.parseInt(s)</code>、<code>Double.parseDouble(s)</code>；非法格式抛 <code>NumberFormatException</code>。' },
          { tags: ['拓展'], html: '<strong>自动装箱与拆箱（JDK 5+）</strong>：<code>Integer a = 100;</code>（自动装箱调用 <code>Integer.valueOf(100)</code>）；<code>int b = a;</code>（自动拆箱）。注意 <code>-128~127</code> 存在缓存池，比较包装类数值一律用 <code>equals()</code>！' }
        ],
        tableTitle: '8 种基本类型与包装类完整对照表',
        table: {
          headers: ['基本类型', '包装类', '字符串转基本类型方法', '易考标注'],
          rows: [
            ['<code>int</code>', '<strong>Integer</strong>', '<code>Integer.parseInt(s)</code>', '必考 名字特殊 + 考场最高频'],
            ['<code>double</code>', '<strong>Double</strong>', '<code>Double.parseDouble(s)</code>', '必考 解析后做数学加法而非拼接'],
            ['<code>char</code>', '<strong>Character</strong>', '<code>s.charAt(0)</code>', '必考 名字特殊'],
            ['<code>byte / short / long</code>', 'Byte / Short / Long', '<code>Byte.parseByte(s)</code> 等', '首字母大写'],
            ['<code>float / boolean</code>', 'Float / Boolean', '<code>Float.parseFloat(s)</code> 等', '首字母大写']
          ]
        },
        codeTitle: '包装类数值解析 vs 字符串拼接',
        code: `String s1 = "0.5", s2 = "12";
double x = Double.parseDouble(s1); // 0.5
int y = Integer.parseInt(s2);      // 12
System.out.println(x + y);         // 数值相加 -> 12.5
System.out.println(s1 + s2);       // 字符串拼接 -> "0.512"`,
        practice: {
          q: '【单选】执行 String s1 = "0.5", s2 = "12"; double x = Double.parseDouble(s1); int y = Integer.parseInt(s2); System.out.println(x + y); 输出（ ）。',
          options: ['A. 12.5', 'B. 0.512', 'C. 12', 'D. "12.5"'],
          answer: 0,
          explain: '解析为数值后执行浮点加法 0.5 + 12 = 12.5。'
        }
      },
      {
        id: '5.3',
        title: '5.3 集合框架完整对照表：List、Set、Map、Iterator 与排序（含拓展）',
        goal: '区分 ArrayList / HashSet / TreeSet / HashMap / Hashtable 特点，掌握 Map 遍历与对象排序',
        points: [
          { tags: ['必备'], html: '<strong>Collection 核心方法</strong>：<code>add()</code>、<code>remove()</code>、<code>size()</code>、<code>iterator()</code>（<strong>没有 <code>length()</code>！</strong>）。' },
          { tags: ['必备'], html: '<strong>Iterator 安全遍历</strong>：用 <code>hasNext()</code>、<code>next()</code>、<code>remove()</code> 遍历并安全删除（在 for-each 中直接 <code>list.remove()</code> 会抛 <code>ConcurrentModificationException</code>）。' },
          { tags: ['拓展'], html: '<strong>Map 常用遍历</strong>：推荐 <code>for (Map.Entry&lt;K,V&gt; e : map.entrySet())</code> 同时拿 key 和 value，或 <code>map.keySet()</code>。' },
          { tags: ['拓展'], html: '<strong>Collections.sort & 比较器</strong>：自然排序实现 <code>Comparable&lt;T&gt;</code> 重写 <code>compareTo</code>；临时定制排序传入 <code>Comparator&lt;T&gt;</code>（支持 Lambda <code>(a,b) -&gt; b.score - a.score</code>）。' }
        ],
        tableTitle: 'Java 集合框架核心实现类完整对照表（★ 必考）',
        table: {
          headers: ['实现类', '父接口', '重复性', '顺序与线程特点', '易考标注'],
          rows: [
            ['<code>ArrayList</code>', 'List', '允许重复', '按插入顺序，支持 <code>get(i)</code>', '数组底层，随机查询快'],
            ['<code>LinkedList</code>', 'List', '允许重复', '按插入顺序，双向链表', '头尾增删快'],
            ['<code>HashSet</code>', 'Set', '<strong>自动去重</strong>', '无序（不保证插入顺序）', '哈希表底层，查重快'],
            ['<code>TreeSet</code>', 'Set', '<strong>自动去重</strong>', '<strong>自动按自然顺序升序</strong>', '必考 判断+程序阅读高频'],
            ['<code>HashMap</code>', 'Map', 'Key 唯一', '无序，<strong>允许 null 键值</strong>', '最常用键值对映射'],
            ['<code>LinkedHashMap</code>', 'Map', 'Key 唯一', '保持插入顺序', '去重且保序场景'],
            ['<code>Hashtable</code>', 'Map', 'Key 唯一', '<strong>线程安全，不允许 null</strong>', '必考 put/get 考题']
          ]
        },
        codeTitle: 'TreeSet 去重升序、Hashtable 与 HashMap 遍历（拓展）',
        code: `Set<Integer> set = new TreeSet<>();
set.add(10); set.add(5); set.add(15); set.add(5);
System.out.println("size = " + set.size()); // 3（自动去重）
for (Integer n : set) System.out.print(n + " "); // 5 10 15（自动升序）

Map<String, Integer> map = new HashMap<>();
map.put("Java", 95);
map.put("OS", 88);
for (Map.Entry<String, Integer> entry : map.entrySet()) {
    System.out.println(entry.getKey() + " => " + entry.getValue());
}`,
        practice: {
          q: '【单选】下列哪个方法不是 Collection 接口中声明的方法（ ）。',
          options: ['A. add(Object obj)', 'B. remove(Object obj)', 'C. length()', 'D. iterator()'],
          answer: 2,
          explain: 'Collection 接口获取元素个数的方法是 size()，没有 length()。'
        }
      }
    ]
  },
  {
    id: 'ch6',
    num: 'CHAPTER 06',
    shortTitle: '异常处理机制',
    title: '第六章 · 异常处理机制',
    summary: '分清受检异常与运行时异常全清单，熟练追踪 try-catch-finally 执行顺序、多 catch 排序与 throw/throws 区别。',
    tags: ['受检 vs 运行时', 'try-catch-finally', '多 catch 顺序', '自定义异常'],
    sections: [
      {
        id: '6.1',
        title: '6.1 异常本质与常见异常全清单（受检 vs 运行时）',
        goal: '分清受检异常（必须处理）与运行时异常，牢记语法与编译错误不属于异常',
        points: [
          { tags: [], html: '<strong>异常定义</strong>：仅指程序<strong>运行期间</strong>发生的非正常情况，封装为 <code>Throwable</code> 子类对象。' },
          { tags: ['必考'], html: '<strong>易错排除</strong>：<strong>语法错误和编译错误都不属于异常！</strong>' },
          { tags: ['必考'], html: '<strong>Error vs Exception</strong>：<code>Error</code> 是 JVM 严重错误（如 <code>OutOfMemoryError</code>，程序无法处理）；<code>Exception</code> 是程序可捕获处理的异常。' }
        ],
        tableTitle: '期末高频异常完整分类速查表',
        table: {
          headers: ['异常类别', '常见异常类名', '典型触发场景', '编译期要求'],
          rows: [
            ['受检异常', '<code>IOException</code>', '必考 文件读写失败、流操作异常', '必须 try-catch 或 throws'],
            ['受检异常', '<code>EOFException</code>', '二进制流读到文件末尾或截断（IOException 子类）', '必须处理或声明抛出'],
            ['受检异常', '<code>InterruptedException</code>', '必备·必考 <code>Thread.sleep()</code> 被中断', '必须处理或声明抛出'],
            ['受检异常', '<code>ClassNotFoundException</code>', '动态加载类找不到对应 .class', '必须处理或声明抛出'],
            ['运行时异常', '<code>ArithmeticException</code>', '必考 整数除以 0（如 <code>10 / 0</code>）', '编译期不强制捕获'],
            ['运行时异常', '<code>ArrayIndexOutOfBoundsException</code>', '必考 数组下标越界（&lt;0 或 ≥length）', '编译期不强制捕获'],
            ['运行时异常', '<code>NullPointerException</code>', '对 <code>null</code> 引用调用方法或属性', '编译期不强制捕获'],
            ['运行时异常', '<code>NumberFormatException</code>', '<code>Integer.parseInt("abc")</code> 失败', '编译期不强制捕获'],
            ['运行时异常', '<code>ClassCastException / IllegalArgumentException</code>', '强转失败 / 传入非法参数', '编译期不强制捕获']
          ]
        },
        practice: {
          q: '【判断】Java 中的异常包含程序中的语法错误和编译错误。',
          options: ['正确（√）', '错误（×）'],
          answer: 1,
          explain: '错误（×）。异常仅指程序运行阶段发生的非正常事件；语法和编译错误在编译期就被发现，不属于异常。'
        }
      },
      {
        id: '6.2',
        title: '6.2 try-catch-finally 执行顺序、throw vs throws 与自定义异常',
        goal: '准确追踪 try-catch-finally 输出路径，写对自定义受检异常、多 catch 顺序与 try-with-resources',
        points: [
          { tags: ['必考', '必备'], html: '<strong>异常跳转</strong>：<code>try</code> 中某行抛异常后，<code>try</code> 内后续语句立刻跳过，直接进入第一个匹配的 <code>catch</code>。' },
          { tags: ['必考'], html: '<strong><code>finally</code> 必执行</strong>：无论是否抛异常（甚至 try/catch 中有 return！），<code>finally</code> 块都会执行（仅 <code>System.exit(0)</code> 除外）。' },
          { tags: ['必考', '必备'], html: '<strong>多 catch 顺序</strong>：存在父子类关系时，<strong>必须先写子类异常，后写父类异常</strong>，否则编译报错“异常已被捕获”。' },
          { tags: ['必考', '必备'], html: '<strong><code>throws</code> vs <code>throw</code></strong>：<code>throws</code> 写在<strong>方法头</strong>声明可能抛出的异常类名；<code>throw</code> 写在<strong>方法体内</strong>手动抛出具体异常对象（<code>throw new ...</code>）。' },
          { tags: ['拓展'], html: '<strong><code>try-with-resources</code>（JDK 7+）</strong>：<code>try (BufferedReader br = ...)</code> 中实现 <code>AutoCloseable</code> 的资源会在块结束时自动调用 <code>close()</code>，比手写 finally 更安全简洁。' }
        ],
        codeTitle: 'try-catch-finally 执行顺序与多 catch 排序',
        code: `public class TryDemo {
    public static void main(String[] args) {
        try {
            int x = 10 / 0;               // 1. 抛 ArithmeticException
            System.out.println("A");      // 2. 跳过不执行
        } catch (ArithmeticException e) { // 子类异常在前
            System.out.println("B");      // 3. 捕获输出 B
        } catch (Exception e) {           // 父类异常在后
            System.out.println("Other");
        } finally {
            System.out.println("C");      // 4. 必定执行输出 C
        }
        System.out.println("D");          // 5. 继续执行输出 D
    }
} // 最终输出：B C D`,
        practice: {
          q: '【单选】对于已经被定义过可能抛出受检异常的语句，编程时（ ）。',
          options: ['A. 必须用 try/catch 处理，或用 throws 抛出', 'B. 只能使用 try/catch 处理', 'C. 可以置之不理', 'D. 只需写 finally 即可'],
          answer: 0,
          explain: '受检异常（Checked Exception）编译期强制要求在 try/catch 捕获和 throws 声明抛出之间二选一。'
        }
      }
    ]
  },
  {
    id: 'ch7',
    num: 'CHAPTER 07',
    shortTitle: '文件 I/O 流与常用标准包',
    title: '第七章 · 文件 I/O 流与常用标准包',
    summary: '牢记 Java 7 大常考标准包与 File 类路径转义，精通字节流、字符流、数据流和随机流分类及必考读写套路。',
    tags: ['7 大标准包', 'File 路径转义', '字节/字符/数据流', '追加写入 true'],
    sections: [
      {
        id: '7.1',
        title: '7.1 Java 全部常考标准包与 File 类路径操作',
        goal: '准确区分 java.io 与 java.net 等标准包用途，熟记 File 常用方法与路径转义',
        points: [
          { tags: ['必备'], html: '<strong>默认自动导入包</strong>：<code>java.lang.*</code> 由编译器自动导入，其余包均需手动 <code>import</code>。' },
          { tags: ['必考'], html: '<strong>File 类高频方法</strong>：<code>exists()</code> 判存在、<code>length()</code> 取字节大小、<code>mkdirs()</code> 创建多级目录、<code>isFile()</code>/<code>isDirectory()</code>。' },
          { tags: [], html: '<strong>Windows 路径转义</strong>：字符串中反斜杠必须双写，如 <code>"c:\\\\my\\\\1.txt"</code>（或直接用正斜杠 <code>"c:/my/1.txt"</code>）。' }
        ],
        tableTitle: 'Java 全部常考标准包速查表',
        table: {
          headers: ['包名', '核心用途', '代表类 / 易考标注'],
          rows: [
            ['<code>java.lang.*</code>', '必备 核心基础类（<strong>默认自动导入</strong>）', 'Object、String、System、Math、Thread、8 种包装类'],
            ['<code>java.util.*</code>', '集合框架与工具类', 'Scanner、Random、Arrays、ArrayList、TreeSet、HashMap'],
            ['<code>java.io.*</code>', '传统文件与输入输出流', 'File、FileInputStream、BufferedReader、DataInputStream、RandomAccessFile'],
            ['<code>java.nio.file.*</code>', '现代文件读写工具（NIO）', 'Path、Paths、Files、StandardOpenOption'],
            ['<code>java.net.*</code>', '必备 网络通信编程', 'Socket、ServerSocket、URL（必考：勿错选 java.io！）'],
            ['<code>java.awt.* / javax.swing.*</code>', '图形界面与事件监听', 'Frame/JFrame、BorderLayout、FlowLayout、ActionListener'],
            ['<code>java.sql.*</code>', '数据库连接（JDBC）', 'Connection、Statement、ResultSet']
          ]
        },
        practice: {
          q: '【单选】下面哪个 import 命令为编写网络通信（Socket 等）程序提供类库（ ）。',
          options: ['A. import java.io.*;', 'B. import java.util.*;', 'C. import java.awt.*;', 'D. import java.net.*;'],
          answer: 3,
          explain: '网络通信类库（Socket / ServerSocket / URL）全部在 java.net 包中，java.io 是文件输入输出流。'
        }
      },
      {
        id: '7.2',
        title: '7.2 文件 I/O 流分类速查与读写代码套路',
        goal: '分清字节流/字符流/数据流/随机流，背熟逐字节复制与键盘按行写入文件两大套路',
        points: [
          { tags: ['必考', '必备'], html: '<strong>追加写入模式</strong>：<code>new FileOutputStream("test.txt", true)</code> 第二个参数 <code>true</code> 表示末尾追加不覆盖（<code>FileWriter("a.txt", true)</code> 同理）。' },
          { tags: ['必备'], html: '<strong>流结束标志必背</strong>：字节流 <code>read()</code> 末尾返回 <code>-1</code>；字符缓冲流 <code>readLine()</code> 末尾返回 <code>null</code>。' },
          { tags: [], html: '<strong>刷新与关闭</strong>：字符输出流写入后应调用 <code>flush()</code> 或 <code>close()</code>，确保缓冲区数据落盘。' }
        ],
        tableTitle: 'Java 文件 I/O 流完整分类速查表',
        table: {
          headers: ['流类别', '基类后缀', '单位', '高频具体类', '易考要点'],
          rows: [
            ['字节流', 'InputStream / OutputStream', '8 位字节', '<code>FileInputStream / FileOutputStream</code>', '必考 逐字节复制、<code>true</code> 追加'],
            ['字符流', 'Reader / Writer', '16 位字符', '<code>BufferedReader / BufferedWriter / FileWriter</code>', '必备 <code>readLine()</code>、<code>flush/close</code>'],
            ['数据流', 'DataInput / OutputStream', '基本类型', '包装文件字节流使用', '读写严格同序同型，截断抛 <code>EOFException</code>'],
            ['随机流', 'RandomAccessFile', '任意位置', '<code>new RandomAccessFile("1.txt", "rw")</code>', '必备 <code>"rw"</code> 既可读又可写']
          ]
        },
        codeTitle: '字节流复制与键盘按行写文本文件两大必考套路',
        code: `import java.io.*;
// 1. 逐字节复制 file1.txt -> file2.txt
FileInputStream fis = new FileInputStream("file1.txt");
FileOutputStream fos = new FileOutputStream("file2.txt");
int c;
while ((c = fis.read()) != -1) { fos.write(c); }
fis.close(); fos.close();

// 2. 键盘按行读取写入 notes.txt，输入空行结束
BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
BufferedWriter bw = new BufferedWriter(new FileWriter("notes.txt"));
String s;
while ((s = br.readLine()) != null && s.length() > 0) {
    bw.write(s);
    bw.newLine();
}
bw.close();`,
        practice: {
          q: '【单选】当前目录无 test.txt，将 new FileOutputStream("test.txt", true) 写入 "ABC" 的程序连续运行 3 次，文件内容为（ ）。',
          options: ['A. ABC', 'B. ABCABC', 'C. ABCABCABC', 'D. 运行报错'],
          answer: 2,
          explain: '第二个参数 true 表示末尾追加模式，连续运行 3 次会依次追加写入 3 次 ABC，最终内容为 ABCABCABC。'
        }
      }
    ]
  },
  {
    id: 'ch8',
    num: 'CHAPTER 08',
    shortTitle: '多线程与 Swing 图形界面',
    title: '第八章 · 多线程基础与 Swing / AWT 图形界面',
    summary: '掌握线程两种创建方式、start() vs run()、synchronized 互斥锁与 sleep/wait 区别，熟记 AWT/Swing 默认布局与事件监听。',
    tags: ['implements Runnable', 'start() vs run()', 'synchronized 锁', 'BorderLayout / ActionListener'],
    sections: [
      {
        id: '8.1',
        title: '8.1 多线程创建方式、生命周期状态与同步机制（含拓展）',
        goal: '牢记 Runnable 创建启动写法、start() vs run() 区别、休眠中断异常与 synchronized / wait vs sleep',
        points: [
          { tags: ['必考', '必备'], html: '<strong>两种创建方式</strong>：① 继承 <code>Thread</code> 重写 <code>run()</code>；② 实现 <code>Runnable</code> 重写 <code>run()</code> 再传给 <code>new Thread(task)</code>（<strong>推荐</strong>：避免单继承限制，便于多线程共享同一任务对象数据）。' },
          { tags: ['必考'], html: '<strong><code>start()</code> vs <code>run()</code></strong>：只有 <code>start()</code> 会真正启动新线程进入就绪态由 JVM 调度并发执行；直接调 <code>run()</code> 只是普通同步方法调用，不会开新线程！' },
          { tags: ['必考'], html: '<strong>线程同步</strong>：使用 <code>synchronized</code> 关键字修饰方法或代码块 <code>synchronized (lock) { ... }</code> 加互斥锁，保证多线程操作共享变量安全。' },
          { tags: ['拓展'], html: '<strong><code>sleep()</code> vs <code>wait()</code></strong>：<code>Thread.sleep(ms)</code> 休眠指定时间<strong>不释放对象锁</strong>；<code>Object.wait()</code> 必须在同步块内调用，<strong>会释放锁</strong>，需 <code>notify()/notifyAll()</code> 唤醒。两者被中断均抛受检异常 <code>InterruptedException</code>。' }
        ],
        tableTitle: '多线程生命周期 5 大状态与高频方法速查表',
        table: {
          headers: ['状态 / 方法', '含义与触发条件', '易考标注'],
          rows: [
            ['新建 → 就绪', '<code>new Thread()</code> 创建；调用 <code>t.start()</code> 进入就绪态', '必考 调 start() 后不一定立刻执行，需等 CPU 调度'],
            ['运行 → 阻塞', '获 CPU 执行 <code>run()</code>；调用 <code>sleep() / wait() / join()</code> 进入阻塞', '必考 <code>sleep()</code> 被中断抛 <code>InterruptedException</code>'],
            ['死亡（终止）', '<code>run()</code> 执行完毕或异常退出', '必备 死亡后的线程<strong>不可再次调用 <code>start()</code></strong>'],
            ['<code>synchronized</code>', '对象互斥锁（可修饰方法或代码块）', '必考 实现线程同步的关键字']
          ]
        },
        codeTitle: '实现 Runnable 接口并启动线程',
        code: `class MyTask implements Runnable {
    public void run() { System.out.println("子线程运行中..."); }
}
public class ThreadDemo {
    public static void main(String[] args) {
        Thread t = new Thread(new MyTask());
        t.start(); // 必须调 start() 启动新线程，不能调 t.run()
    }
}`,
        practice: {
          q: '【单选】当处于休眠状态的线程被另一线程调用 interrupt() 中断时，抛出的异常是（ ）。',
          options: ['A. IOException', 'B. RuntimeException', 'C. InterruptedException', 'D. NullPointerException'],
          answer: 2,
          explain: 'sleep() / wait() / join() 期间被 interrupt() 中断会抛出受检异常 InterruptedException。'
        }
      },
      {
        id: '8.2',
        title: '8.2 AWT / Swing 容器、布局管理器与事件监听全表',
        goal: '牢记屏幕坐标原点、两大容器默认布局管理器以及按钮动作监听接口 ActionListener',
        points: [
          { tags: [], html: '<strong>屏幕坐标系</strong>：以像素为单位，原点 <code>(0, 0)</code> 位于容器<strong>左上角</strong>（向右为 X 正，向下为 Y 正）。' },
          { tags: ['必备'], html: '<strong>Swing 命名特征</strong>：位于 <code>javax.swing</code> 包，组件名大多以大写 <code>J</code> 开头（<code>JFrame/JButton/JScrollPane/JTextField</code>）；匿名内部类或 Lambda 非常适合做事件监听器。' }
        ],
        tableTitle: 'AWT / Swing 容器默认布局管理器与事件监听完整速查表',
        table: {
          headers: ['分类', '类名 / 接口名', '默认规则 / 对应事件', '易考标注'],
          rows: [
            ['顶层窗口容器', '<code>Frame / JFrame / Dialog</code>', '必备 默认 <strong>BorderLayout</strong>（东南西北中）', '必考 底部 <code>f.add(b, "South")</code>'],
            ['面板容器', '<code>Panel / JPanel / Applet</code>', '必备 默认 <strong>FlowLayout</strong>（流式布局）', '必备·必考 面板默认布局高频'],
            ['网格布局', '<code>GridLayout(rows, cols)</code>', '按指定行列均匀划分等大网格', '如 <code>GridLayout(2, 3)</code>'],
            ['动作事件监听', '<code>ActionListener</code> (<code>actionPerformed</code>)', '按钮点击、文本框回车、菜单项', '必备·必考 <code>btn.addActionListener(...)</code>'],
            ['选项/键鼠监听', '<code>ItemListener / MouseListener / KeyListener</code>', '单选复选下拉 / 鼠标 / 键盘', '对应 ItemEvent / MouseEvent / KeyEvent']
          ]
        },
        codeTitle: 'JFrame 边界布局 + ActionListener 按钮点击事件',
        code: `import javax.swing.*;
import java.awt.event.*;

JFrame f = new JFrame("演示窗口");  // 默认 BorderLayout
JButton btn = new JButton("确定");
btn.addActionListener(new ActionListener() {
    public void actionPerformed(ActionEvent e) {
        System.out.println("按钮被点击了！");
    }
});
f.add(btn, "South");                // 添加到窗口底部`,
        practice: {
          q: '【单选】在 Swing/AWT 中，JFrame 的默认布局管理器及处理按钮点击事件的接口分别是（ ）。',
          options: ['A. FlowLayout / ItemListener', 'B. BorderLayout / ActionListener', 'C. GridLayout / ActionListener', 'D. BorderLayout / MouseListener'],
          answer: 1,
          explain: 'JFrame / Frame 默认 BorderLayout；按钮点击事件由 ActionListener 接口（actionPerformed 方法）处理。'
        }
      }
    ]
  }
];
