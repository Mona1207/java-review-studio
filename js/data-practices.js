// ============================================================================
// data-practices.js — 每小节新增 2 道精选不同考法课后题（配合原 1 题 = 每节 3 考法）
// 精选自 4 份高校 Java 期末真题与练习题库，严格去重、逐题校验答案与代码正确性
// ============================================================================

export const EXTRA_PRACTICES = {
  '1.1': [
    {
      q: '【单选】在控制台编译并运行 Hello.java，正确的命令顺序与生成的字节码后缀是（ ）。',
      options: [
        'A. java Hello.java → javac Hello.class（生成 .exe）',
        'B. javac Hello.java → java Hello（生成 .class）',
        'C. javac Hello → java Hello.class（生成 .class）',
        'D. compile Hello.java → run Hello（生成 .jar）'
      ],
      answer: 1,
      explain: '开发运行三步：编辑 .java → javac Hello.java 编译生成 .class 字节码 → java Hello 由 JVM 解释运行（绝不加 .class）。'
    },
    {
      q: '【判断】Java 提供垃圾回收（GC）机制自动回收无用对象，程序无需使用 free 释放内存，且无法由程序员精确指定回收时间点。',
      options: ['对 ✓', '错 ✗'],
      answer: 0,
      explain: 'Java 没有 C/C++ 的 free/delete；GC 由 JVM 自动调度，即使调用 System.gc() 也只是“建议”而非强制立即回收。'
    }
  ],

  '1.2': [
    {
      q: '【单选】下列选项中，属于 Java 合法标识符的是（ ）。',
      options: ['A. 3number', 'B. super', 'C. Te1_num', 'D. false'],
      answer: 2,
      explain: '3number 数字开头非法，super 是关键字，false 是字面量；Te1_num 仅含字母、数字和下划线且字母开头，合法。'
    },
    {
      q: '【单选】在下列面向对象概念中，Java 相比 C++ 只保留了（ ）。',
      options: ['A. 指针', 'B. 运算符重载', 'C. 结构和联合', 'D. 方法重载'],
      answer: 3,
      explain: 'Java 为保证安全性与简洁性，取消了 C++ 的指针、运算符重载、struct/union 与类多继承，保留了方法重载（Overload）。'
    }
  ],

  '1.3': [
    {
      q: '【单选】Java 中 char 类型采用 Unicode 编码，一个中文字符和一个英文字符占用的内存空间分别是（ ）。',
      options: ['A. 2 字节、1 字节', 'B. 2 字节、2 字节', 'C. 4 字节、1 字节', 'D. 4 字节、2 字节'],
      answer: 1,
      explain: 'Java 的 char 固定占 2 字节（16 位 Unicode），因此无论是中文字符还是英文字符都统一占 2 字节。'
    },
    {
      q: '【单选】下列基本类型变量定义中，能够顺利通过编译的是（ ）。',
      options: ['A. float f = 3.14;', 'B. byte b = 128;', 'C. boolean flag = 1;', 'D. float f = 3.14f;'],
      answer: 3,
      explain: '小数默认 double，赋给 float 必须加后缀 f/F；byte 上限为 127；boolean 只能取 true/false，不能用 0/1。'
    }
  ],

  '1.4': [
    {
      q: '【单选】设 int x = 1, y = 2, z = 3;，则执行表达式 y += z-- / ++x; 后，y 的值是（ ）。',
      options: ['A. 3', 'B. 3.5', 'C. 4', 'D. 5'],
      answer: 0,
      explain: '++x 先自增得 2；z-- 先取原值 3 参与运算（再变 2）；整数除法 3 / 2 == 1；y += 1 即 y = 2 + 1 = 3。'
    },
    {
      q: '【单选】执行 double s = sc.nextDouble(); 后，若紧接着要读取一整行评语 sc.nextLine()，正确做法是（ ）。',
      options: [
        'A. 直接写 String note = sc.nextLine(); 即可',
        'B. 中间先补一句 sc.nextLine(); 吃掉残留回车符',
        'C. 改用 sc.nextInt() 读取评语',
        'D. 必须重新 new Scanner(System.in)'
      ],
      answer: 1,
      explain: 'nextDouble()/nextInt() 只读数字，把回车 \\n 留在缓冲区；紧跟的 nextLine() 会瞬间读到空串，必须先补一句 sc.nextLine() 清掉回车。'
    }
  ],

  '1.5': [
    {
      q: '【单选】阅读下面代码（注意每个 case 均未写 break），执行后 k 的值是（ ）。',
      code: `int i = 10, j = 18, k = 30;
switch (j - i) {
    case 8:  k++;
    case 9:  k += 2;
    case 10: k += 3;
    default: k /= j;
}`,
      options: ['A. 31', 'B. 3', 'C. 2', 'D. 36'],
      answer: 2,
      explain: 'j - i = 8 命中 case 8，由于无 break 一路穿透：k=30→31→33→36→36/18=2。'
    },
    {
      q: '【单选】执行下面循环语句后，k 的值是（ ）。',
      code: `int m = 3, n = 6, k = 0;
while ((m++) < (--n)) ++k;`,
      options: ['A. 0', 'B. 1', 'C. 2', 'D. 3'],
      answer: 1,
      explain: '第 1 轮：m++ 取 3（后变 4），--n 先变 5，3 < 5 成立，k 变为 1；第 2 轮：m++ 取 4（后变 5），--n 先变 4，4 < 4 不成立结束。故 k=1。'
    }
  ],

  '2.1': [
    {
      q: '【单选】关于 Java 中的 void 与 main() 方法，下列说法正确的是（ ）。',
      options: [
        'A. void 表示方法体必须为空',
        'B. 一个 Java 类中可以没有 main() 方法',
        'C. main() 方法的头定义可以根据需要随意修改',
        'D. 所有对象都必须在 main() 方法中创建'
      ],
      answer: 1,
      explain: 'void 表示方法没有返回值（不是方法体为空）；只有程序入口主类才需要标准签名的 main()，普通实体类（如 Student）可以没有 main()。'
    },
    {
      q: '【单选】执行下面程序后，输出的结果是（ ）。',
      code: `static void change(int[] a, int v) {
    a[0] = 99;
    v = 99;
}
public static void main(String[] args) {
    int[] arr = {1, 2};
    int x = 1;
    change(arr, x);
    System.out.println(arr[0] + " " + x);
}`,
      options: ['A. 1 1', 'B. 99 99', 'C. 99 1', 'D. 1 99'],
      answer: 2,
      explain: '数组传引用地址，修改 a[0] 会同步改动原数组 arr[0]=99；基本类型 x 按值传递，修改形参 v 不影响实参 x=1。'
    }
  ],

  '2.2': [
    {
      q: '【单选】运行下面程序，输出的结果是（ ）。',
      code: `public class Demo {
    static int[] arr = new int[5];
    public static void main(String[] args) {
        System.out.println(arr[0]);
    }
}`,
      options: ['A. 编译错误', 'B. 运行时抛出空指针异常', 'C. 0', 'D. null'],
      answer: 2,
      explain: 'new int[5] 会把所有 int 元素自动默认初始化为 0（boolean 默认 false，引用类型默认 null），因此 arr[0] 输出 0。'
    },
    {
      q: '【单选】阅读下面代码，注意 if 判断的是下标 i 还是元素值，输出结果是（ ）。',
      code: `int[] a = {10, 20, 30, 40, 50, 60, 70};
int s = 0;
for (int i = 0; i < a.length; i++)
    if (i % 2 == 1) s += a[i];
System.out.println(s);`,
      options: ['A. 0', 'B. 120', 'C. 160', 'D. 280'],
      answer: 1,
      explain: 'i % 2 == 1 挑出下标为 1、3、5 的元素：a[1]=20、a[3]=40、a[5]=60，相加得 120。'
    }
  ],

  '2.3': [
    {
      q: '【单选】执行下面不规则二维数组遍历代码，输出结果是（ ）。',
      code: `int[][] b = {{1, 1, 1}, {2, 2}, {3}};
int sum = 0;
for (int i = 0; i < b.length; i++)
    for (int j = 0; j < b[i].length; j++)
        sum += b[i][j];
System.out.println(sum);`,
      options: ['A. 6', 'B. 9', 'C. 10', 'D. 运行越界报错'],
      answer: 2,
      explain: 'Java 二维数组每行长度可不同，用 b[i].length 控制列数绝不越界；总和为 (1+1+1) + (2+2) + 3 = 10。'
    },
    {
      q: '【单选】要把一个 rows 行 cols 列的矩阵 m 转置存入新矩阵 t，正确的定义与赋值是（ ）。',
      options: [
        'A. new int[rows][cols] 与 t[j][i] = m[i][j]',
        'B. new int[cols][rows] 与 t[j][i] = m[i][j]',
        'C. new int[cols][rows] 与 t[i][j] = m[i][j]',
        'D. new int[rows][cols] 与 t[i][j] = m[j][i]'
      ],
      answer: 1,
      explain: '行列互换后维度变为 [cols][rows]，原矩阵第 i 行第 j 列搬到新矩阵第 j 行第 i 列：t[j][i] = m[i][j]。'
    }
  ],

  '3.1': [
    {
      q: '【单选】设类 X 中有成员变量 int a，下列类 X 的构造方法中定义**不正确**的是（ ）。',
      options: [
        'A. X(int m) { a = m; }',
        'B. void X(int m) { a = m; }',
        'C. public X() { a = 0; }',
        'D. X(int m, int n) { a = m + n; }'
      ],
      answer: 1,
      explain: '构造方法必须与类名同名且**严禁写任何返回类型（包括 void）**；加上 void 就变成了普通成员方法。'
    },
    {
      q: '【单选】关于关键字 this 和 super，下列说法正确的是（ ）。',
      options: [
        'A. 都可以用在 main() 方法中',
        'B. 都不能用在 main() 或其他 static 静态方法中',
        'C. 二者含义完全相同',
        'D. this 只能在构造方法里使用'
      ],
      answer: 1,
      explain: 'static 方法属于类本身、不依赖对象实例，因此禁用 this（当前对象）与 super（父类对象引用）。'
    }
  ],

  '3.2': [
    {
      q: '【单选】下列修饰符中，定义顶层类（外部类）类头时可以使用的是（ ）。',
      options: ['A. private', 'B. static', 'C. abstract', 'D. protected'],
      answer: 2,
      explain: '顶层类权限只能是 public 或默认（包可见），不能用 private/protected/static；非权限修饰符可用 abstract 或 final。'
    },
    {
      q: '【单选】阅读下面代码，关于 main() 的运行结果正确的是（ ）。',
      code: `class A {
    private int v;
    public A(int v) { this.v = v; }
    boolean isEqualTo(A other) {
        return this.v == other.v;
    }
}
// main: System.out.println(new A(2).isEqualTo(new A(3)));`,
      options: ['A. 编译报错，不能访问 other.v', 'B. true', 'C. false', 'D. 运行时异常'],
      answer: 2,
      explain: '高频误区！private 限制在“类级别”而非“对象级别”，在类 A 内部的方法中完全可以访问同类另一个对象 other 的 private 成员；2==3 为 false。'
    }
  ],

  '3.3': [
    {
      q: '【单选】为 AB 类定义一个无参、无返回值的方法 method，使外部可直接通过类名 AB.method() 调用，方法头应写为（ ）。',
      options: [
        'A. static void method()',
        'B. public void method()',
        'C. final void method()',
        'D. abstract void method()'
      ],
      answer: 0,
      explain: '类方法必须用 static 修饰才能无需创建对象、直接以“类名.方法名()”调用。'
    },
    {
      q: '【单选】下列哪个修饰符修饰父类后，该父类**不允许**被其他类继承（ ）。',
      options: ['A. abstract', 'B. static', 'C. protected', 'D. final'],
      answer: 3,
      explain: 'final 修饰类 = 最终类（如 String），不可被继承；final 修饰方法不可重写；final 修饰变量不可再赋值。'
    }
  ],

  '4.1': [
    {
      q: '【单选】运行下面程序，输出的结果是（ ）。',
      code: `class Animal {
    Animal() { System.out.print("Animal "); }
}
class Dog extends Animal {
    Dog() { System.out.print("Dog"); }
}
// main: new Dog();`,
      options: ['A. Dog', 'B. Dog Animal', 'C. Animal Dog', 'D. 编译错误'],
      answer: 2,
      explain: '子类构造方法第一行会隐式自动调用 super() 执行父类无参构造，因此严格“先父后子”，输出 Animal Dog。'
    },
    {
      q: '【单选】关于下面代码中父子类同名成员变量 a，输出的结果是（ ）。',
      code: `class Father {
    int a = 100;
    void dec() { a--; }
}
class Son extends Father {
    int a = 0;
    int getFatherA() { return super.a; }
}
// main: Son y = new Son(); y.dec(); System.out.println(y.a + "," + y.getFatherA());`,
      options: ['A. 0,99', 'B. -1,100', 'C. 99,99', 'D. 0,100'],
      answer: 0,
      explain: 'y.dec() 继承自 Father，修改的是父类的 a（100→99）；子类自己的 y.a 仍为 0，super.a 为 99。'
    }
  ],

  '4.2': [
    {
      q: '【单选】已知 Dog 继承 Animal 且重写了 speak() 方法，执行 Animal a = new Dog(); a.speak(); 时会调用（ ）。',
      options: [
        'A. Animal 的 speak()',
        'B. Dog 的 speak()',
        'C. 两个都调用',
        'D. 编译错误，父类引用不能指向子类对象'
      ],
      answer: 1,
      explain: '多态动态绑定口诀“编译看左边，运行看右边”：编译检查 Animal 有无 speak()，运行执行实际对象 Dog 的重写版本。'
    },
    {
      q: '【单选】子类重写父类中用 public 修饰的方法时，子类方法的访问权限修饰符必须为（ ）。',
      options: ['A. private', 'B. 默认（不写）', 'C. protected', 'D. public'],
      answer: 3,
      explain: '重写遵循“两同两小一大”：子类方法访问权限不能小于父类，父类为 public 时子类也必须是 public。'
    }
  ],

  '4.3': [
    {
      q: '【判断】拥有 abstract 方法的类一定是抽象类，但抽象类中可以没有任何 abstract 方法。',
      options: ['对 ✓', '错 ✗'],
      answer: 0,
      explain: '正确！有抽象方法就必须把类标为 abstract；反过来抽象类可以全是普通方法（目的仅是禁止直接 new 实例化）。'
    },
    {
      q: '【单选】使用 interface 声明一个顶层接口时，下列哪个访问控制符是合法的（ ）。',
      options: ['A. private', 'B. protected', 'C. private protected', 'D. public'],
      answer: 3,
      explain: '顶层接口与顶层类一样，只允许使用 public 或默认（不写）访问权限，绝不能用 private 或 protected。'
    }
  ],

  '5.1': [
    {
      q: '【单选】执行下面代码段，输出结果是（ ）。',
      code: `String s1 = new String("abc");
String s2 = new String("abc");
System.out.println(s1.equals(s2) + " " + (s1 == s2));`,
      options: ['A. true true', 'B. true false', 'C. false true', 'D. false false'],
      answer: 1,
      explain: 'equals() 比较字符内容（相同→true）；两次 new 在堆中创建了两个不同对象，== 比较地址（不同→false）。'
    },
    {
      q: '【单选】执行下面代码段，控制台输出的结果是（ ）。',
      code: `String s1 = "aaa";
s1.concat("bbb");
System.out.println(s1);`,
      options: ['A. aaa', 'B. aaabbb', 'C. bbbaaa', 'D. bbb'],
      answer: 0,
      explain: '经典陷阱！String 不可变，s1.concat("bbb") 返回新串但没有重新赋给 s1，原 s1 依然是 "aaa"！'
    }
  ],

  '5.2': [
    {
      q: '【单选】执行 Integer num = new Integer(9); boolean b = num instanceof Object; 后，b 的值是（ ）。',
      options: ['A. 9', 'B. true', 'C. 1', 'D. false'],
      answer: 1,
      explain: 'Integer 是引用类型的包装类，所有类最终都继承自 Object，因此 instanceof Object 恒为 true。'
    },
    {
      q: '【单选】程序执行 int x = Integer.parseInt("exit"); 时，会发生什么情况（ ）。',
      options: [
        'A. x 被赋值为 0',
        'B. 编译报错',
        'C. 运行时抛出 NumberFormatException 异常',
        'D. 返回字符串长度 4'
      ],
      answer: 2,
      explain: 'Integer.parseInt() 只能解析合法整数字符串，传入非数字串 "exit" 会在运行时抛出 NumberFormatException。'
    }
  ],

  '5.3': [
    {
      q: '【单选】以下方法中，**不属于**迭代器（Iterator）接口所定义的是（ ）。',
      options: ['A. hasNext()', 'B. next()', 'C. remove()', 'D. nextElement()'],
      answer: 3,
      explain: 'Iterator 接口核心三件套：hasNext()、next()、remove()；nextElement() 是旧版 Enumeration 的方法。'
    },
    {
      q: '【单选】要在 Map 中按“键（Key）的自然顺序”有序遍历元素，以及要构建链表结构的 List，应分别选用（ ）。',
      options: [
        'A. HashMap 与 ArrayList',
        'B. TreeMap 与 LinkedList',
        'C. Hashtable 与 HashSet',
        'D. TreeSet 与 ArrayList'
      ],
      answer: 1,
      explain: 'TreeMap 按键排序（对应 Set 里的 TreeSet），LinkedList 底层为双向链表（ArrayList 为动态数组）。'
    }
  ],

  '6.1': [
    {
      q: '【判断】Throwable 类有两个直接子类 Error 和 Exception，前者通常表示系统严重错误，后者供应用程序捕获处理。',
      options: ['对 ✓', '错 ✗'],
      answer: 0,
      explain: 'Throwable 是异常体系顶层父类：Error（如内存溢出）通常不捕获，Exception 分为受检异常与 RuntimeException。'
    },
    {
      q: '【单选】读写文本文件过程中，编译器强制要求必须处理的受检异常是（ ）。',
      options: ['A. NullPointerException', 'B. IOException', 'C. ArithmeticException', 'D. ArrayIndexOutOfBoundsException'],
      answer: 1,
      explain: 'IOException 是典型的受检异常（编译期强制 try-catch 或 throws）；其余三项均属 RuntimeException 运行时异常。'
    }
  ],

  '6.2': [
    {
      q: '【判断】当 try 块对应多个 catch 块且异常类存在父子继承关系时，必须把子类异常写在前面、父类异常写在后面。',
      options: ['对 ✓', '错 ✗'],
      answer: 0,
      explain: '若把父类（如 Exception）放前面，会截胡所有异常，后面的子类 catch 永远无法到达，编译器直接报错。'
    },
    {
      q: '【单选】阅读下面异常跨方法传播代码，最终输出顺序是（ ）。',
      code: `static void m() {
    try {
        throw new NullPointerException();
    } catch (ArithmeticException e) {
        System.out.print("D");
    } finally {
        System.out.print("E");
    }
    System.out.print("F");
}
// main: try { m(); } catch (Exception e) { System.out.print("A"); } finally { System.out.print("B"); }`,
      options: ['A. D E F B', 'B. E F A B', 'C. E A B', 'D. A B'],
      answer: 2,
      explain: '经典神题！内层 catch 类型不匹配，但仍先执行内层 finally（输出 E），随后跳过 F 将异常抛给 main 被捕获（输出 A），最后执行外层 finally（输出 B）！'
    }
  ],

  '7.1': [
    {
      q: '【单选】创建一个名为 MyPackage 的包语句是 package MyPackage;，它必须放在源文件的（ ）。',
      options: [
        'A. import 语句之后',
        'B. 源文件有效代码的第一句',
        'C. public 类的内部',
        'D. 任意位置均可'
      ],
      answer: 1,
      explain: '源文件结构铁律：package（第一句）→ import → class/interface 定义。'
    },
    {
      q: '【单选】在 java.io.File 类中，判断文件/目录是否存在以及获取文件字节大小的方法分别是（ ）。',
      options: [
        'A. exist() 与 size()',
        'B. exists() 与 length()',
        'C. fileExists() 与 getSize()',
        'D. isFile() 与 getLength()'
      ],
      answer: 1,
      explain: 'File 类高频 API：exists()（注意带 s！）判断是否存在，length() 返回文件字节数（long）。'
    }
  ],

  '7.2': [
    {
      q: '【单选】Java 字符流传输数据的基本单位，以及用于刷新清空输出流缓冲区的方法分别是（ ）。',
      options: [
        'A. 1 个字节 与 close()',
        'B. 16 位 Unicode 字符 与 flush()',
        'C. 8 位字符 与 release()',
        'D. 1 比特 与 clear()'
      ],
      answer: 1,
      explain: '字节流按 1 字节（8 位）传输，字符流按 16 位 Unicode 字符传输；flush() 强制刷出缓冲区数据，close() 负责关闭流。'
    },
    {
      q: '【单选】下列关于 BufferedReader 构造方法的声明中，正确的是（ ）。',
      options: [
        'A. BufferedReader(Reader in)',
        'B. BufferedReader(File f)',
        'C. BufferedReader(InputStream in)',
        'D. BufferedReader(String encoding, File f)'
      ],
      answer: 0,
      explain: 'BufferedReader 是字符缓冲包装流，构造参数必须是 Reader（如 FileReader 或 InputStreamReader(System.in)）。'
    }
  ],

  '8.1': [
    {
      q: '【单选】关于 Java 多线程，启动新线程必须调用的方法以及 main 主线程的类别分别是（ ）。',
      options: [
        'A. run() 与 守护线程',
        'B. start() 与 用户线程',
        'C. start() 与 守护线程',
        'D. init() 与 用户线程'
      ],
      answer: 1,
      explain: '只有 start() 才会向 JVM 申请新线程并回调 run()；主线程属于用户线程（非守护线程）。'
    },
    {
      q: '【判断】多个线程共享同一份临界资源且互相持有锁又等待对方释放时，容易产生死锁；使用 synchronized 可实现线程互斥访问。',
      options: ['对 ✓', '错 ✗'],
      answer: 0,
      explain: '资源竞争是死锁产生的重要前提；synchronized 关键字为代码块或方法加对象互斥锁，保障共享数据安全。'
    }
  ],

  '8.2': [
    {
      q: '【单选】下列 AWT / Swing 界面元素中，**不属于**容器（不能用来容纳其他组件）的是（ ）。',
      options: ['A. JFrame', 'B. JPanel', 'C. JScrollPane', 'D. JButton'],
      answer: 3,
      explain: 'JFrame（顶层窗体）、JPanel（面板）、JScrollPane（带滚动条的视区容器）和 Dialog 都是容器；JButton/JTextField/Canvas 不是容器。'
    },
    {
      q: '【单选】捕获复选框（JCheckBox）选中状态变化的监听接口，以及给按钮注册动作监听的方法分别是（ ）。',
      options: [
        'A. ActionListener 与 addListener()',
        'B. ItemListener 与 addActionListener()',
        'C. MouseListener 与 addAction()',
        'D. KeyListener 与 addItemListener()'
      ],
      answer: 1,
      explain: '复选框/下拉框选项变化对应 ItemListener（ItemEvent）；给按钮绑定点击事件必须调用 btn.addActionListener(listener)。'
    }
  ]
};
