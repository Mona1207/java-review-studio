// ============================================================================
// 每小节的“深入层”：口诀 / 通俗讲解 / 易错对照 / 闭卷回想（2 题）
// 展示方式：口诀常驻一行，通俗讲解为短卡片，易错对照默认折叠，回想题在「自测」页签
// ============================================================================

export const DEEP = {
  '1.1': {
    mnemonic: '编译 javac，运行 java；public 类名 = 文件名；几个类就几个 .class。',
    explain: 'Java 是“先翻译、后执行”：javac 把 .java 源码翻译成 JVM 能懂的字节码 .class，java 命令再让 JVM 解释运行。字节码与平台无关，所以同一个 .class 在 Windows、Linux 都能跑——这就是“一次编译，到处运行”。',
    pitfalls: [
      { bad: 'java Hello.class', good: 'java Hello', note: '运行时给的是类名，不是文件名' },
      { bad: 'public class B 保存成 A.java', good: '必须保存成 B.java', note: 'public 类名与文件名完全一致（含大小写）' }
    ],
    recall: [
      { q: 'javac 与 java 分别做什么？运行时能不能加 .class？', a: 'javac 把 .java 编译成 .class 字节码；java 启动 JVM 运行类。运行时只写类名，不能加 .class。' },
      { q: '一个源文件里有 3 个类（其中 1 个是 public），文件名和 .class 数量是？', a: '文件名必须与 public 类同名；编译后生成 3 个 .class 文件。' }
    ]
  },
  '1.2': {
    mnemonic: '字母数字下划线 $，数字不开头；关键字全小写，goto / const 是保留字。',
    explain: '标识符就是给类、变量、方法起的名字。关键字是“系统占用的名字”，共 50 个且全部小写，所以 Public、String、main 都不是关键字；true / false / null 是字面量，同样不能当名字。goto 与 const 虽然没有功能，但仍被保留。',
    pitfalls: [
      { bad: 'int 2count = 1;', good: 'int count2 = 1;', note: '标识符不能以数字开头' },
      { bad: '认为 sizeof 是 Java 关键字', good: 'sizeof 是 C/C++ 的，Java 没有', note: '“不是关键字”题优先找 sizeof / String / main' }
    ],
    recall: [
      { q: '合法标识符的规则有哪几条？', a: '由字母、数字、_、$ 组成；不能以数字开头；不能与关键字 / true / false / null 重名；区分大小写。' },
      { q: 'goto、const、sizeof、true 哪些是 Java 关键字？', a: 'goto、const 是保留关键字；sizeof 不是；true 是字面量，不算关键字。' }
    ]
  },
  '1.3': {
    mnemonic: 'byte 一字节 -128~127；整数默认 int，小数默认 double；float 加 f，long 加 L。',
    explain: '8 种基本类型像 8 种尺寸的盒子：byte 1B、short 2B、int 4B、long 8B；float 4B、double 8B；char 2B；boolean 只有 true / false。字面量 3.14 默认是 double 盒子，要放进更小的 float 盒子必须显式写成 3.14f。byte 是 8 位补码，所以范围是 -2⁷ ~ 2⁷-1。',
    pitfalls: [
      { bad: 'float f = 3.14;', good: 'float f = 3.14f;', note: '小数默认 double，不能直接给 float' },
      { bad: 'byte b = 128;', good: 'byte b = 127;', note: '超出 -128~127 编译报错' }
    ],
    recall: [
      { q: 'byte、short、int、long 各占几字节？byte 的取值范围？', a: '1、2、4、8 字节；byte 为 -128 ~ 127。' },
      { q: 'boolean 能否与 0/1 互转？成员变量默认值？', a: '不能互转，只取 true / false；默认值 false。' }
    ]
  },
  '1.4': {
    mnemonic: '小转大自动，大转小强转；负数取模跟左边；整数除法砍小数；&& || 会短路。',
    explain: '混合运算时，小类型会“向上提升”到较大类型再计算（byte/short/char → int → long → float → double）。整数除法只保留商，所以 7/2 = 3。取模的符号只看被除数：-10 % 3 = -1。&& 左边为假、|| 左边为真时，右边根本不会执行，常用来防空指针。',
    pitfalls: [
      { bad: 'double r = 7 / 2;  // 以为是 3.5', good: 'double r = 7 / 2.0;  // 3.5', note: '两边都是整数就是整数除法，先砍小数再赋值' },
      { bad: 'if (s.length() > 0 && s != null)', good: 'if (s != null && s.length() > 0)', note: '短路顺序：先判空，再调用方法' }
    ],
    recall: [
      { q: '-10 % 3 与 -10 % -3 的结果？7 / 2 与 7 / 2.0？', a: '两个取模都是 -1（符号随被除数）；7/2 = 3，7/2.0 = 3.5。' },
      { q: '(short) x / y * 2（x 是 byte，y 是 double）的结果类型？', a: 'double：强转只作用于 x，再与 double 运算，整体提升为 double。' }
    ]
  },
  '1.5': {
    mnemonic: 'do-while 至少一次；break 出循环，continue 跳本轮；拆位：%10 取、/10 去。',
    explain: 'for / while 是“先检查再干活”，条件一开始为假就一次都不执行；do-while 是“先干活再检查”，所以至少执行一次。break 直接结束整个循环，continue 只跳过本轮剩余语句。拆位算法靠 n % 10 取个位、n /= 10 去掉个位。',
    pitfalls: [
      { bad: 'switch 的 case 末尾忘写 break', good: '每个 case 末尾加 break;', note: '否则会“穿透”继续执行下一个 case' },
      { bad: '素数判断把 1 当素数', good: '先写 if (n < 2) return false;', note: '0、1 都不是素数' }
    ],
    recall: [
      { q: '三种循环中谁至少执行一次？break 与 continue 的区别？', a: 'do-while；break 跳出整个循环，continue 只结束本轮、进入下一轮。' },
      { q: '写出“拆位反转”的核心两行。', a: 'rev = rev * 10 + n % 10;   n /= 10;' }
    ]
  },
  '2.1': {
    mnemonic: '基本类型传副本，改了不回家；重载：同类同名，参数不同。',
    explain: '调用方法时，基本类型传的是“复印件”，方法里怎么改都不影响原变量。数组 / 对象传的是“地址的复印件”：通过它修改内容，外面看得见；但让形参指向新对象，外面不变。重载靠参数个数 / 类型 / 顺序区分，与返回值无关。',
    pitfalls: [
      { bad: 'void f(int a){ a++; }  // 以为外部 a 也加了', good: '基本类型形参只是副本', note: '要改就 return 新值' },
      { bad: 'int f(int a) 与 double f(int a) 当作重载', good: '必须改变参数列表', note: '只有返回值不同不构成重载' }
    ],
    recall: [
      { q: '基本类型参数传递会改变实参吗？数组呢？', a: '基本类型不会；数组 / 对象传引用副本，修改其元素 / 属性外部可见。' },
      { q: '方法重载的判定条件？', a: '同一个类，方法名相同，参数个数 / 类型 / 顺序不同；与返回值、权限无关。' }
    ]
  },
  '2.2': {
    mnemonic: '数组 .length 无括号，String .length() 有括号，集合 .size()；下标 0 到 length-1。',
    explain: '数组创建后长度固定，new 出来会自动赋默认值（数字 0、布尔 false、引用 null）。下标从 0 到 length-1，越界抛 ArrayIndexOutOfBoundsException。命令行参数 args 只包含类名之后的内容。',
    pitfalls: [
      { bad: 'for (i = 0; i <= arr.length; i++)', good: 'for (i = 0; i < arr.length; i++)', note: '用 <= 会越界' },
      { bad: 'int max = 0;  // 全是负数的数组', good: 'int max = arr[0];', note: '擂主必须取数组里的元素' }
    ],
    recall: [
      { q: '数组、字符串、集合取长度的写法？', a: 'arr.length；s.length()；list.size()。' },
      { q: 'java Test aaa bb c 中 args.length 与 args[1]？', a: '3 和 "bb"（args 不含类名）。' }
    ]
  },
  '2.3': {
    mnemonic: '转置开 [cols][rows]，搬家 t[j][i] = m[i][j]；排序 Arrays.sort，二分要先有序。',
    explain: '二维数组是“数组的数组”：m.length 是行数，m[i].length 是第 i 行的列数，所以每行长度可以不同。转置就是把 (i,j) 的数搬到 (j,i)，所以新数组要把行列反过来开。二分查找每次砍掉一半，前提是数组已经有序。',
    pitfalls: [
      { bad: 'new int[rows][cols] 作转置数组', good: 'new int[cols][rows]', note: '行列要对调' },
      { bad: '对无序数组直接二分查找', good: '先 Arrays.sort 再二分', note: '二分依赖有序' }
    ],
    recall: [
      { q: '2×3 矩阵转置的两句关键代码？', a: 'int[][] t = new int[cols][rows];   t[j][i] = m[i][j];' },
      { q: 'Arrays.sort 默认什么顺序？不规则二维数组第 i 行列数怎么取？', a: '默认升序；第 i 行列数是 b[i].length。' }
    ]
  },
  '3.1': {
    mnemonic: '对象赋值传地址；构造同名不写 void；this 三用：区分、互调、返回自己。',
    explain: 'Person p2 = p1 只是让两个“遥控器”（引用）指向同一台“电视”（对象），并没有复制电视。构造方法在 new 时自动调用，名字必须和类名一致，且没有返回类型。手写了有参构造后，系统不再赠送无参构造。',
    pitfalls: [
      { bad: 'public void Person() { ... }', good: 'public Person() { ... }', note: '写了 void 就变成普通方法，不是构造方法' },
      { bad: 'static 方法里写 this.name', good: 'static 中不能用 this / super', note: '静态方法不属于某个对象' }
    ],
    recall: [
      { q: 'Person p2 = p1; 会复制出新对象吗？', a: '不会，只复制引用，p1 与 p2 指向同一个对象。' },
      { q: 'this 的三大用法？', a: 'this.属性 区分重名；this(...) 在构造首行调用其他构造；return this 支持链式调用。' }
    ]
  },
  '3.2': {
    mnemonic: '私默保公：private 本类，默认同包，protected 同包 + 子类，public 全局。',
    explain: '权限由严到宽：private < 默认 < protected < public。每升一级多开放一个范围：默认比 private 多“同包”，protected 再多“不同包的子类”，public 再多“其他所有类”。封装就是把属性设成 private，通过 public 方法受控访问。',
    pitfalls: [
      { bad: 'private class A {}  // 顶层类', good: 'public class A 或 class A', note: '顶层类只能是 public 或默认' },
      { bad: '把 final / static 当权限修饰符', good: '权限修饰符只有 4 种', note: 'final / static / abstract 与权限无关' }
    ],
    recall: [
      { q: 'protected 的可见范围？', a: '本类、同包所有类、不同包的子类。' },
      { q: '顶层类允许哪些访问修饰符？', a: '只能是 public 或默认（不写）。' }
    ]
  },
  '3.3': {
    mnemonic: 'static 属类不属对象，静态块只跑一次；final：类不继承、方法不重写、变量不改。',
    explain: 'static 成员属于“类这张图纸”，所有对象共享一份，可用类名直接访问。静态代码块在类第一次加载时执行一次，早于 main。static 方法里没有“当前对象”，所以不能用 this，也不能直接访问非静态成员。final 方法不能被子类重写，但在本类中仍然可以重载。',
    pitfalls: [
      { bad: 'static void f(){ System.out.println(instanceVar); }', good: '先 new 对象，再 obj.instanceVar', note: '静态方法不能直接访问非静态成员' },
      { bad: '认为 final 方法连重载都不行', good: 'final 方法可重载、不可重写', note: '经典判断题' }
    ],
    recall: [
      { q: '静态代码块何时执行、执行几次？', a: '类首次加载时执行，只执行一次，先于 main 和构造方法。' },
      { q: 'final 修饰类、方法、变量分别表示什么？', a: '类不可被继承；方法不可被重写（可重载）；变量为常量，不可再赋值。' }
    ]
  },
  '4.1': {
    mnemonic: '类单继承、接口多实现；创建子类先父后子；同名变量看类型。',
    explain: '子类继承父类的非 private 成员，但不继承构造方法。创建子类对象时，必须先把父类那一部分造好，所以子类构造首行默认有 super()。若父类只有有参构造，子类必须用 super(参数) 显式调用，否则编译报错。子类同名变量会“隐藏”父类变量，访问父类的要写 super.变量。',
    pitfalls: [
      { bad: 'class B extends A, C', good: 'class B extends A implements C', note: '类只能单继承' },
      { bad: '父类只有 A(int x)，子类构造不写 super(...)', good: 'SubB(){ super(10); }', note: '默认的 super() 找不到无参构造会编译报错' }
    ],
    recall: [
      { q: 'new 子类对象时，构造方法的执行顺序？', a: '先执行父类构造，再执行子类构造（子类首行默认 super();）。' },
      { q: '怎样访问被子类隐藏的父类同名变量？', a: '使用 super.变量名。' }
    ]
  },
  '4.2': {
    mnemonic: '重载同类参不同，重写父子名参同；多态：编译看左，运行看右。',
    explain: '重载是“同一个类里同名不同参”，编译时就确定调用哪个；重写是“子类改写父类的方法”，运行时看真正的对象类型决定调用谁——这就是多态。成员变量没有多态，永远看左边（引用类型）。向下转型前最好先用 instanceof 检查。',
    pitfalls: [
      { bad: '子类重写时把 public 改成 protected', good: '权限不能比父类更严格', note: '只能相同或更宽' },
      { bad: 'Parent p = new Child(); p.childOnly();', good: '((Child) p).childOnly();', note: '编译看左边：父类没有该方法就报错' }
    ],
    recall: [
      { q: '重载与重写的区别（位置、参数、权限）？', a: '重载：同类、参数列表不同、权限无要求；重写：父子类、方法名和参数都相同、子类权限不能更严格。' },
      { q: '多态的三个前提与口诀？', a: '继承 / 实现 + 重写 + 父类引用指向子类对象；编译看左边，运行看右边。' }
    ]
  },
  '4.3': {
    mnemonic: '抽象类有构造，接口没构造；先 extends 后 implements；实现接口方法必加 public。',
    explain: '抽象类像“半成品模板”：可以有成员变量、构造方法和已实现的方法，但不能 new。接口像“能力合同”：只规定做什么，变量默认是常量，方法默认 public abstract。类单继承抽象类，可同时实现多个接口；非抽象类必须实现全部抽象方法。',
    pitfalls: [
      { bad: 'void swim(){ }  // 实现接口方法', good: 'public void swim(){ }', note: '接口方法是 public，实现时权限不能降低' },
      { bad: 'new Shape()  // Shape 是抽象类', good: 'new Circle()  // 用子类创建', note: '抽象类 / 接口不能直接实例化' }
    ],
    recall: [
      { q: '抽象类与接口的 3 个主要区别？', a: '单继承 vs 多实现；抽象类有构造方法、接口没有；接口变量默认 public static final、方法默认 public abstract。' },
      { q: '非抽象类实现接口要满足什么？', a: '实现接口的全部抽象方法，且方法必须加 public。' }
    ]
  },
  '5.1': {
    mnemonic: '== 比地址，equals 比内容；String 不可变，concat 要接收；substring 左闭右开。',
    explain: 'String 对象一旦创建就不能改，所有“修改”方法（concat、replace、trim……）都返回新字符串，原串不变。== 比较的是两个引用是否指向同一个对象；new 出来的两个相同内容的字符串地址不同，所以 == 为 false，equals 才比较内容。',
    pitfalls: [
      { bad: 's.concat("x");  // 以为 s 变了', good: 's = s.concat("x");', note: '不接收返回值等于白做' },
      { bad: 's.substring(1, 3)  // 以为含下标 3', good: '截取 [1, 3)，长度为 2', note: '左闭右开' }
    ],
    recall: [
      { q: 'new String("a") == new String("a") 与 equals 的结果？', a: '== 为 false（地址不同），equals 为 true（内容相同）。' },
      { q: '"2026#Java#Final" 中 substring(5, 9) 的结果？', a: '"Java"（取下标 5~8）。' }
    ]
  },
  '5.2': {
    mnemonic: '包装类在 lang，int→Integer、char→Character；先 parse 再相加，别拼接。',
    explain: '包装类把基本类型“装进对象”，才能放进集合、调用方法。字符串转数字用 parseXxx，格式不对抛 NumberFormatException。拿到的是字符串时，直接 + 是拼接，必须先 parse 再做数学运算。-128~127 的 Integer 有缓存，比较数值一律用 equals。',
    pitfalls: [
      { bad: '"0.5" + "12"  // 以为是 12.5', good: 'Double.parseDouble("0.5") + Integer.parseInt("12")', note: '字符串相加是拼接' },
      { bad: 'Integer a = 200, b = 200; a == b', good: 'a.equals(b)', note: '超出缓存范围 == 为 false' }
    ],
    recall: [
      { q: '哪两个包装类的名字比较特殊？', a: 'int → Integer，char → Character。' },
      { q: 'Integer.parseInt("abc") 会怎样？', a: '抛出 NumberFormatException（运行时异常）。' }
    ]
  },
  '5.3': {
    mnemonic: 'List 可重复有顺序，Set 去重，TreeSet 自动升序；Map 键唯一，Hashtable 禁 null。',
    explain: 'List 像排队：能重复、按存入顺序。Set 像集合：不能重复，HashSet 无序，TreeSet 自动排序。Map 是“键 - 值”：键唯一。Collection 家族取个数用 size()（没有 length）。遍历时删除元素要用 Iterator.remove()，否则会抛并发修改异常。',
    pitfalls: [
      { bad: 'list.length()', good: 'list.size()', note: '集合没有 length' },
      { bad: 'for-each 里直接 list.remove(x)', good: '用 Iterator 的 it.remove()', note: '否则 ConcurrentModificationException' }
    ],
    recall: [
      { q: '向 TreeSet 依次加入 10, 5, 15, 5，size 与遍历结果？', a: 'size = 3；遍历输出 5 10 15（去重并升序）。' },
      { q: 'HashMap 与 Hashtable 的区别？', a: 'HashMap 非线程安全、允许 null 键值；Hashtable 线程安全、不允许 null。' }
    ]
  },
  '6.1': {
    mnemonic: '异常是运行期的事；Error 不处理，受检必须处理；除零 / 越界 / 空指针是运行时异常。',
    explain: '异常是程序运行过程中出的“意外”，语法错误和编译错误在编译阶段就报了，不叫异常。受检异常（如 IOException）编译器强制你 try-catch 或 throws；运行时异常（如除零、数组越界、空指针）不强制处理，但一旦出现就会中断程序。',
    pitfalls: [
      { bad: '认为编译错误也是异常', good: '异常只发生在运行期', note: '判断题常考' },
      { bad: '受检异常不处理也能编译通过', good: '必须 try-catch 或 throws', note: 'IOException、InterruptedException 都是受检异常' }
    ],
    recall: [
      { q: '举 3 个运行时异常和 2 个受检异常。', a: '运行时：ArithmeticException、ArrayIndexOutOfBoundsException、NullPointerException；受检：IOException、InterruptedException。' },
      { q: 'Error 与 Exception 的区别？', a: 'Error 是 JVM 严重错误（如内存溢出），一般不处理；Exception 是程序可以捕获处理的异常。' }
    ]
  },
  '6.2': {
    mnemonic: 'try 抛了就跳 catch，finally 必执行；多 catch 先小后大；throws 在头，throw 在体。',
    explain: 'try 里某一行一旦出异常，后面的语句立刻作废，直接跳到匹配的 catch。finally 无论有没有异常都会执行，常用来关闭资源。多个 catch 从上到下匹配，所以子类异常必须放在父类异常前面。throws 写在方法头说明“可能抛”，throw 写在方法体里真的“抛出去”。',
    pitfalls: [
      { bad: 'catch (Exception e) 写在 catch (IOException e) 之前', good: '子类在前，父类在后', note: '否则编译报“异常已被捕获”' },
      { bad: 'throws new MyEx("x");', good: 'throw new MyEx("x");', note: 'throw 抛对象，throws 声明类型' }
    ],
    recall: [
      { q: 'try 中 10/0，后面有 catch(ArithmeticException)、finally，执行顺序？', a: 'try 内异常后的语句跳过 → 执行 catch → 再执行 finally → 继续后面的语句。' },
      { q: 'throw 与 throws 的区别？', a: 'throws 在方法头声明异常类型；throw 在方法体内抛出具体的异常对象。' }
    ]
  },
  '7.1': {
    mnemonic: 'java.lang 自动导入；网络 java.net，文件 java.io；Windows 路径要双反斜杠。',
    explain: '包就是类的“文件夹”。java.lang 里是最基础的类（String、Math、Thread……），不用 import。文件流在 java.io，网络 Socket 在 java.net，集合与 Scanner 在 java.util，图形界面在 awt / swing。File 类只描述路径，不负责读写内容。',
    pitfalls: [
      { bad: '"c:\\my\\1.txt"（Java 源码里只写单个反斜杠）', good: '"c:\\\\my\\\\1.txt" 或 "c:/my/1.txt"', note: '反斜杠是转义符，要写两个' },
      { bad: 'import java.io.*; 做 Socket 编程', good: 'import java.net.*;', note: '网络类在 java.net' }
    ],
    recall: [
      { q: '哪个包不需要 import？Socket 在哪个包？', a: 'java.lang 自动导入；Socket 在 java.net。' },
      { q: 'File 类常用的 3 个方法？', a: 'exists() 判断是否存在、length() 字节大小、mkdirs() 创建多级目录。' }
    ]
  },
  '7.2': {
    mnemonic: '字节流 -1，字符流 null；追加传 true；数据流同序同型；用完要关流。',
    explain: '字节流（InputStream / OutputStream）按字节处理任何文件；字符流（Reader / Writer）按字符处理文本，BufferedReader 能整行读取。字节流 read() 读到末尾返回 -1，readLine() 读到末尾返回 null。FileOutputStream 第二个参数为 true 表示追加，否则默认覆盖。数据流读写的顺序和类型必须完全一致。',
    pitfalls: [
      { bad: 'while (br.readLine() != -1)', good: 'while ((s = br.readLine()) != null)', note: 'readLine 的结束标志是 null' },
      { bad: '写完 BufferedWriter 不 close / flush', good: 'bw.close();', note: '缓冲区里的数据可能没有写进磁盘' }
    ],
    recall: [
      { q: 'read() 与 readLine() 读到末尾分别返回什么？', a: 'read() 返回 -1；readLine() 返回 null。' },
      { q: '如何让 FileOutputStream 追加写入而不是覆盖？', a: 'new FileOutputStream("a.txt", true)，第二个参数传 true。' }
    ]
  },
  '8.1': {
    mnemonic: '推荐 Runnable；只有 start() 才开新线程；sleep 抱锁、wait 放锁；共享数据加 synchronized。',
    explain: '线程是程序里同时运行的“多条流水线”。start() 让线程进入就绪态，由 CPU 调度并发执行；直接调 run() 只是在当前线程里的普通方法调用。多个线程同时改同一份数据会出现“超卖”之类的问题，用 synchronized 给临界区加互斥锁，同一时刻只允许一个线程进入。',
    pitfalls: [
      { bad: 't.run();', good: 't.start();', note: 'run() 不会开启新线程' },
      { bad: '线程结束后再次 t.start()', good: '重新 new 一个 Thread', note: '死亡状态的线程不能再次启动' }
    ],
    recall: [
      { q: '线程的两种创建方式？为什么推荐 Runnable？', a: '继承 Thread，或实现 Runnable；Runnable 避免单继承限制，也便于多个线程共享同一个任务对象。' },
      { q: 'sleep() 与 wait() 对对象锁有什么区别？', a: 'sleep 不释放对象锁；wait 会释放锁（需在同步块中调用，靠 notify 唤醒）。' }
    ]
  },
  '8.2': {
    mnemonic: 'JFrame 默认 BorderLayout，Panel 默认 FlowLayout；按钮用 ActionListener；J 开头是 Swing。',
    explain: '窗口（Frame / JFrame）默认把组件按“东南西北中”摆放（BorderLayout），面板（Panel / JPanel）默认从左到右流式排列（FlowLayout）。事件模型是“给组件登记监听器”：按钮点击由 ActionListener 的 actionPerformed 处理。屏幕坐标原点在左上角，向右 x 增大、向下 y 增大。',
    pitfalls: [
      { bad: '认为 JFrame 默认是 FlowLayout', good: 'JFrame 默认 BorderLayout', note: 'Panel 才是 FlowLayout' },
      { bad: 'btn.addMouseListener(...) 处理按钮点击', good: 'btn.addActionListener(...)', note: '按钮动作事件用 ActionListener' }
    ],
    recall: [
      { q: 'JFrame 与 JPanel 的默认布局管理器？', a: 'JFrame：BorderLayout；JPanel：FlowLayout。' },
      { q: '按钮点击事件如何监听？', a: 'btn.addActionListener(监听器)，并重写 actionPerformed(ActionEvent e)。' }
    ]
  }
};
