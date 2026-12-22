// ============================================================================
// 实战题库：完整收录《Java 复习宝典》全部 54 题 + 12 道实验手绘版与拓展精选 = 66 题
// 另含 32 张高能记忆闪卡
// ============================================================================

export const QUIZ_QUESTIONS = [
  // -------------------- 一、判断题 (15 原题 + 3 拓展 = 18 题) --------------------
  { id: 'tf-01', type: 'tf', ch: '第1章', q: '一个 .java 源文件中定义几个类，编译后就生成几个对应的 .class 字节码文件。', answer: true, explain: '每个类（包括非 public 类）编译后都会单独生成一个同名的 .class 字节码文件。' },
  { id: 'tf-02', type: 'tf', ch: '第1章', q: 'Java 中使用 free 关键字释放无用对象，且垃圾回收器可在指定时间点精确回收内存。', answer: false, explain: 'Java 无 free/delete 关键字，GC 自动管理内存，且无法指定精确回收时间。' },
  { id: 'tf-03', type: 'tf', ch: '第3章', q: '构造方法名必须与类名相同，且返回类型必须声明为 void。', answer: false, explain: '构造方法绝对不能写任何返回类型，连 void 也不能写！' },
  { id: 'tf-04', type: 'tf', ch: '第3章', q: '在 Java 中，执行 b = a; 对两个对象赋值时，相当于复制出了一个属性相同的新对象。', answer: false, explain: '对象赋值仅复制引用地址，a 和 b 指向堆中的同一个对象。' },
  { id: 'tf-05', type: 'tf', ch: '第1章', q: 'Java 中 byte 类型的取值范围是 -128 ~ 127，boolean 类型不能与 0 / 1 互转。', answer: true, explain: 'byte 占 1 字节有符号补码（-2^7 ~ 2^7-1），boolean 独立于整型。' },
  { id: 'tf-06', type: 'tf', ch: '第3章', q: '用 final 修饰的方法既不能被子类重写，也不能在同一个类中被重载。', answer: false, explain: 'final 方法不可重写（Override），但允许在本类中改变参数列表进行重载（Overload）。' },
  { id: 'tf-07', type: 'tf', ch: '第4章', q: '拥有 abstract 方法的类一定是抽象类，但抽象类中可以没有 abstract 方法。', answer: true, explain: '抽象类允许只包含普通方法（不能被 new 实例化）。' },
  { id: 'tf-08', type: 'tf', ch: '第4章', q: '非抽象类使用 implements 实现某个接口时，只需实现自己需要的方法即可。', answer: false, explain: '非抽象类必须实现接口中的全部抽象方法，否则该类自身也必须声明为 abstract。' },
  { id: 'tf-09', type: 'tf', ch: '第3章', q: '关键字 this 和 super 都不能用在 main() 或其他 static 静态方法中。', answer: true, explain: 'static 方法属于类本身而不依赖具体对象实例，因此禁用 this 和 super。' },
  { id: 'tf-10', type: 'tf', ch: '第5章', q: 'String 是不可变字符序列，执行 s.concat("abc") 不会改变原变量 s 的内容。', answer: true, explain: 'concat() 返回拼接后的新 String 对象，必须写 s = s.concat("abc") 才会改变 s。' },
  { id: 'tf-11', type: 'tf', ch: '第5章', q: 'TreeSet 集合中不允许存放重复元素，并且遍历时会按自然顺序自动升序排列。', answer: true, explain: 'TreeSet 兼具 Set 去重与红黑树自然排序特性。' },
  { id: 'tf-12', type: 'tf', ch: '第6章', q: 'Java 中的异常包含程序中的语法错误和编译错误。', answer: false, explain: '异常仅指程序运行期发生的非正常事件，不含语法错误和编译错误。' },
  { id: 'tf-13', type: 'tf', ch: '第6章', q: '多个 catch 块存在父子类异常关系时，应将子类异常写在前面，父类异常写在后面。', answer: true, explain: 'catch 从上到下匹配，先小（子类）后大（父类），写反会编译报错。' },
  { id: 'tf-14', type: 'tf', ch: '第7章', q: 'FileOutputStream("test.txt", true) 中的 true 表示以追加模式在文件末尾写入数据。', answer: true, explain: '第二个参数 true 开启追加模式，不覆盖原文件内容。' },
  { id: 'tf-15', type: 'tf', ch: '第8章', q: '调用线程对象的 run() 方法与调用 start() 方法都能启动一个全新的并发线程。', answer: false, explain: '只有 start() 会启动新线程；直接调 run() 只是普通方法调用，仍在当前线程执行。' },
  // 拓展判断题
  { id: 'tf-16', type: 'tf', ch: '实验拓展', q: '【实验高频】创建对象数组 Book[] books = new Book[3]; 后，即可直接安全调用 books[0].getTitle()。', answer: false, explain: '只执行 new Book[3] 时数组里的 3 个格子全是 null，直接调用会抛 NullPointerException，必须逐个 new Book(...)！' },
  { id: 'tf-17', type: 'tf', ch: '实验拓展', q: '【实验高频】接口不能直接 new 实例化（如 new DispatchStrategy()），但可以作为引用变量的类型指向其实现类对象。', answer: true, explain: '接口不能 new，但可以声明接口类型引用指向实现类对象，实现多态动态绑定。' },
  { id: 'tf-18', type: 'tf', ch: '实验拓展', q: '【拓展】Thread.sleep(1000) 在休眠期间会自动释放当前线程持有的 synchronized 对象锁。', answer: false, explain: 'sleep() 抱着锁睡觉（不释放锁）；只有 Object.wait() 才会释放对象锁。' },
  { id: 'tf-19', type: 'tf', ch: '第1章', q: 'Java 的 char 类型采用 Unicode 编码，无论中文字符还是英文字符都统一占用 2 字节内存空间。', answer: true, explain: 'char 固定为 16 位（2 字节）无符号 Unicode 字符，取值 0 ~ 65535。' },
  { id: 'tf-20', type: 'tf', ch: '第3章', q: '在类 A 的成员方法中，可以直接访问参数传入的另一个同类对象 anotherA 的 private 成员变量。', answer: true, explain: 'private 的封装边界是“类”而非“单个实例对象”，类内部方法可以直接访问同类其他对象的 private 字段。' },
  { id: 'tf-21', type: 'tf', ch: '第7章', q: '如果 Java 源文件声明了 package 语句，则它必须写在所有 import 语句和类定义之前的第一行有效代码位置。', answer: true, explain: 'Java 源文件固定顺序：package 语句（第一句）→ import 语句 → 类/接口声明。' },
  { id: 'tf-22', type: 'tf', ch: '第8章', q: 'AWT 中的画布（Canvas）是一种可容纳多个按钮组件的容器，且 Swing 组件类名全部以字母 "S" 开头。', answer: false, explain: '两处皆错：Canvas 是普通绘图组件而非容器；Swing 轻量级组件类名大多以字母 "J" 开头（如 JFrame、JButton）。' },
  { id: 'tf-23', type: 'tf', ch: '第1章', q: '一个 .java 源文件中可以没有 public 类；如果包含 public 类，则源文件名必须与该 public 类的类名完全一致。', answer: true, explain: '源文件最多只能有 1 个 public 顶层类，有则必须与文件名严格同名（含大小写）；若全是默认权限类则文件名可自定。' },
  { id: 'tf-24', type: 'tf', ch: '第1章', q: '在 Java 中，break 语句既可用于 switch 也可用于循环，而 continue 语句只能用于循环且仅结束本轮迭代。', answer: true, explain: 'break 用于跳出整个 switch 或当前层循环；continue 只能用于循环结构，跳过本轮剩余语句直接进入下一轮。' },
  { id: 'tf-25', type: 'tf', ch: '第2章', q: '使用增强 for 循环（for (int x : arr)）遍历基本类型数组时，在循环体中修改变量 x 会同步修改原数组中的对应元素。', answer: false, explain: '增强 for 循环中 x 只是当前数组元素的值拷贝，修改 x 不会改变原数组 arr；要修改元素必须用普通下标 for 循环。' },
  { id: 'tf-26', type: 'tf', ch: '第2章', q: 'Java 数组一旦通过 new 创建完成，其长度（length）就固定不可改变，且同一数组只能存放相同类型（或兼容子类型）的元素。', answer: true, explain: '数组是定长连续内存结构，创建后 length 不可动态扩容（需要动态扩容请用 ArrayList）。' },
  { id: 'tf-27', type: 'tf', ch: '第3章', q: '在方法中定义的局部变量与类的成员变量一样，若未显式赋初值，系统都会自动赋予默认值（如 int 默认为 0）。', answer: false, explain: '只有类的成员变量有系统默认值；方法内的局部变量没有默认值，使用前必须显式初始化，否则直接编译报错。' },
  { id: 'tf-28', type: 'tf', ch: '第3章', q: '在 Java 中，abstract 和 final 两个修饰符不能同时用来修饰同一个类或同一个方法。', answer: true, explain: '语义直接互斥：abstract 要求必须被继承或重写，而 final 禁止被继承或重写，同时使用必编译报错。' },
  { id: 'tf-29', type: 'tf', ch: '第3章', q: '使用 final 修饰引用变量（如 final int[] a = {1, 2};）后，不仅不能让 a 重新指向新数组，连数组内部元素 a[0] 也不能修改。', answer: false, explain: 'final 修饰引用变量只锁死引用地址本身（不能再 a = new int[3]），但指向对象/数组内部的内容（如 a[0] = 99）仍然可以修改。' },
  { id: 'tf-30', type: 'tf', ch: '第4章', q: '如果定义一个类时没有显式使用 extends 指定父类，则该类默认直接继承 java.lang.Object 类。', answer: true, explain: 'Object 是 Java 类层次结构的唯一根类，所有未显式声明父类的类都默认继承 Object。' },
  { id: 'tf-31', type: 'tf', ch: '第4章', q: '子类会完整继承父类的构造方法，因此可以直接把父类的构造方法名当作子类构造方法来创建子类对象。', answer: false, explain: '构造方法不能被子类继承，子类只能通过构造方法第一行的 super(...) 来调用父类构造方法完成初始化。' },
  { id: 'tf-32', type: 'tf', ch: '第4章', q: '子类中声明了一个与父类 private 方法同名同参的方法，这属于合法的方法重写（Override），可以触发运行时多态。', answer: false, explain: '父类的 private 方法对子类不可见，子类写同名方法只是定义了一个全新的独立方法，不是重写，也不会触发多态。' },
  { id: 'tf-33', type: 'tf', ch: '第5章', q: '在 Java 集合框架中，Map 接口继承自 Collection 接口，因此可以直接使用 Collection 的 add() 方法添加键值对。', answer: false, explain: 'Collection（单列集合：List/Set）与 Map（双列键值对集合）是平级的两大顶层接口，Map 不继承 Collection，添加元素用 put(k, v)。' },
  { id: 'tf-34', type: 'tf', ch: '第6章', q: '只要程序运行中某个方法抛出了异常，即使调用方使用 try-catch 捕获了它，整个 Java 程序也会立刻强制中止。', answer: false, explain: '抛出的异常若被合适的 catch 块捕获处理，程序会从 try-catch 之后继续正常执行，只有未捕获的异常传播到主线程顶层才会导致线程中止。' },
  { id: 'tf-35', type: 'tf', ch: '第7章', q: '字符流（Reader/Writer）和转换流（InputStreamReader/OutputStreamWriter）可以用来直接安全地复制图片、音频等二进制文件而不会损坏数据。', answer: false, explain: '字符流会按字符集编码解码字节，遇到非法字符序列会替换为占位符导致二进制数据永久损坏；图片/视频/音频等必须使用字节流（InputStream/OutputStream）。' },
  { id: 'tf-36', type: 'tf', ch: '第8章', q: '一个线程执行完毕进入终止（TERMINATED）状态后，可以再次对其调用 start() 方法重新启动执行。', answer: false, explain: '线程生命周期不可逆，对已启动过或已终止的同一 Thread 对象再次调用 start() 会直接抛出 IllegalThreadStateException。' },

  // -------------------- 二、单项选择题 (20 原题 + 6 拓展 = 26 题) --------------------
  { id: 'mc-01', type: 'mc', ch: '第1章', q: '下列选项中，属于 Java 合法标识符的是（ ）。', options: ['A. super', 'B. 2count', 'C. $total_1', 'D. false'], answer: 2, explain: 'super 是关键字，2count 数字开头，false 是字面量；$total_1 由 $、字母、下划线、数字组成且非数字开头，合法。' },
  { id: 'mc-02', type: 'mc', ch: '第1章', q: '下列哪一项不是 Java 关键字（ ）。', options: ['A. const', 'B. goto', 'C. sizeof', 'D. volatile'], answer: 2, explain: 'const、goto 是保留关键字，volatile 是关键字；sizeof 是 C/C++ 运算符，不是 Java 关键字。' },
  { id: 'mc-03', type: 'mc', ch: '第1章', q: '方法 ReturnType f(byte x, double y) { return (short) x / y * 2; } 的返回类型应为（ ）。', options: ['A. byte', 'B. short', 'C. int', 'D. double'], answer: 3, explain: '(short) 优先级高于 /，仅作用于 x；与 double y 运算后整体自动提升为 double。' },
  { id: 'mc-04', type: 'mc', ch: '第1章', q: '执行 int x = -3, y = -10; System.out.println(y % x); 输出结果是（ ）。', options: ['A. -1', 'B. 1', 'C. -3', 'D. 3'], answer: 0, explain: 'Java 负数取模余数符号只随被除数（左边 y=-10），-10 % -3 = -1。' },
  { id: 'mc-05', type: 'mc', ch: '第1章', q: '不论循环条件是否成立，下列哪种循环体至少执行一次（ ）。', options: ['A. while', 'B. do-while', 'C. for', 'D. for-each'], answer: 1, explain: 'do-while 先执行循环体后判断条件，至少执行 1 次。' },
  { id: 'mc-06', type: 'mc', ch: '第5章', q: '已知 String s = "story";，下面哪个语句是不合法的（ ）。', options: ['A. s += "books";', 'B. s = s + 100;', 'C. int len = s.length;', 'D. String t = s + "abc";'], answer: 2, explain: 'String 获取长度必须调用方法 s.length()（带括号），不能写成数组属性 s.length。' },
  { id: 'mc-07', type: 'mc', ch: '第2章', q: '在命令行运行 java App hello java ok，则 args.length 与 args[1].length() 分别是（ ）。', options: ['A. 3 和 4', 'B. 4 和 5', 'C. 3 和 5', 'D. 4 和 4'], answer: 0, explain: 'args 不含类名，为 {"hello", "java", "ok"}，长度 3；args[1] 是 "java" 长度 4。' },
  {
    id: 'mc-08', type: 'mc', ch: '第2章',
    q: '关于以下程序说法正确的是（ ）。',
    code: `public class Demo {
    static int[] arr = new int[5];
    public static void main(String[] args) { System.out.println(arr[4]); }
}`,
    options: ['A. 编译错误', 'B. 数组下标越界', 'C. 输出 0', 'D. 输出 null'],
    answer: 2, explain: 'int 数组 new 出来默认初始化全为 0，合法下标 0~4，arr[4] 为 0。'
  },
  { id: 'mc-09', type: 'mc', ch: '第3章', q: '关于 protected 修饰的成员变量，以下哪些类可以访问（ ）。', options: ['A. 仅本类内部', 'B. 同包中的类以及不同包的子类', 'C. 仅同包中的类', 'D. 任何类'], answer: 1, explain: 'protected 对本类、同包所有类以及不同包的子类均可见。' },
  { id: 'mc-10', type: 'mc', ch: '第3章', q: '若需要定义一个类变量或类方法，应使用的修饰符是（ ）。', options: ['A. final', 'B. static', 'C. protected', 'D. abstract'], answer: 1, explain: 'static 修饰的成员属于类本身，所有实例共享。' },
  { id: 'mc-11', type: 'mc', ch: '第4章', q: '关于 Java 继承与接口的叙述，正确的是（ ）。', options: ['A. 类只允许单继承，但可同时实现多个接口', 'B. 一个类只能实现一个接口', 'C. 接口之间不能继承', 'D. 顶层接口可用 private 修饰'], answer: 0, explain: 'Java 类单继承、多实现，接口间可多继承，顶层接口仅能 public 或默认。' },
  {
    id: 'mc-12', type: 'mc', ch: '第5章',
    q: '下列代码段执行后的输出结果为（ ）。',
    code: `String s = "2026#Java#Final#Exam";
int i = s.indexOf("#"), j = s.indexOf("#", i + 1);
System.out.println(s.substring(i + 1, j));`,
    options: ['A. 2026', 'B. Java', 'C. #Java#', 'D. Final'],
    answer: 1, explain: 'i=4, j=9，substring(5, 9) 左闭右开截取下标 5~8，得 "Java"。'
  },
  { id: 'mc-13', type: 'mc', ch: '第5章', q: '执行 String s1="0.5", s2="12"; System.out.println(Double.parseDouble(s1) + Integer.parseInt(s2)); 输出（ ）。', options: ['A. 12.5', 'B. 0.512', 'C. 12', 'D. 编译报错'], answer: 0, explain: '先解析为数值再做浮点加法 0.5 + 12 = 12.5。' },
  { id: 'mc-14', type: 'mc', ch: '第5章', q: '执行 Integer num = new Integer(10); boolean b = num instanceof Object; 后，b 为（ ）。', options: ['A. true', 'B. false', 'C. 10', 'D. 编译报错'], answer: 0, explain: 'Object 是所有类的总父类，包装类 Integer 是 Object 子类，返回 true。' },
  { id: 'mc-15', type: 'mc', ch: '第5章', q: '下列哪个方法不是 Collection 接口中声明的方法（ ）。', options: ['A. add(Object obj)', 'B. remove(Object obj)', 'C. length()', 'D. iterator()'], answer: 2, explain: 'Collection 获取元素个数的方法是 size()，没有 length()。' },
  { id: 'mc-16', type: 'mc', ch: '第6章', q: '对于已声明可能抛出受检异常（如 IOException）的语句，编程时（ ）。', options: ['A. 必须用 try/catch 捕获或用 throws 抛出', 'B. 只能使用 try/catch 捕获', 'C. 可以忽略不处理', 'D. 只需添加 finally 块'], answer: 0, explain: '受检异常编译期强制要求在捕获（try/catch）或声明抛出（throws）中二选一。' },
  { id: 'mc-17', type: 'mc', ch: '第7章', q: '下面哪个 import 命令为编写网络通信（Socket 等）程序提供类库（ ）。', options: ['A. import java.io.*;', 'B. import java.util.*;', 'C. import java.awt.*;', 'D. import java.net.*;'], answer: 3, explain: '网络通信类库（Socket / ServerSocket / URL）在 java.net 包中。' },
  { id: 'mc-18', type: 'mc', ch: '第7章', q: 'new RandomAccessFile("1.txt", "rw") 的功能是（ ）。', options: ['A. 仅读取 1.txt', 'B. 仅写入 1.txt', 'C. 对 1.txt 既可读又可写', 'D. 删除 1.txt'], answer: 2, explain: '"rw" 模式表示同时支持随机读取与写入。' },
  { id: 'mc-19', type: 'mc', ch: '第8章', q: '当休眠中的线程被另一线程调用 interrupt() 中断时，会抛出（ ）。', options: ['A. IOException', 'B. EOFException', 'C. InterruptedException', 'D. IllegalStateException'], answer: 2, explain: 'Thread.sleep() / wait() / join() 期间被中断抛出受检异常 InterruptedException。' },
  { id: 'mc-20', type: 'mc', ch: '第8章', q: '在 Swing/AWT 中，JFrame 与 Panel 的默认布局管理器分别是（ ）。', options: ['A. FlowLayout / BorderLayout', 'B. BorderLayout / FlowLayout', 'C. GridLayout / FlowLayout', 'D. BorderLayout / GridLayout'], answer: 1, explain: 'JFrame/Frame/Dialog 默认 BorderLayout；Panel/JPanel/Applet 默认 FlowLayout。' },
  // 拓展单选题（来自手绘批注版高频陷阱 & 进阶知识点）
  {
    id: 'mc-21', type: 'mc', ch: '实验拓展',
    q: '【实验1陷阱】若先调用 double x = sc.nextDouble(); 后未补 sc.nextLine(); 直接调用 String note = sc.nextLine();，输入 90↵ 后 note 的值是（ ）。',
    options: ['A. "90"', 'B. ""（空字符串）', 'C. null', 'D. 抛出 InputMismatchException'],
    answer: 1, explain: 'nextDouble() 只取走数字 90，把回车 \\n 留在缓冲区；紧接着的 nextLine() 立刻读到 \\n 并返回空串 ""！'
  },
  {
    id: 'mc-22', type: 'mc', ch: '实验拓展',
    q: '【实验1陷阱】在三角形分类 if-else 链中，若把“判断等腰 (a==b || a==c || b==c)”写在“判断等边 (a==b && b==c)”之前，输入 (3, 3, 3) 会输出（ ）。',
    options: ['A. 等边三角形', 'B. 等腰三角形', 'C. 普通三角形', 'D. 编译错误'],
    answer: 1, explain: '(3,3,3) 也满足 a==b，会先命中前面的等腰分支并立刻结束整个 if-else 链！'
  },
  {
    id: 'mc-23', type: 'mc', ch: '实验拓展',
    q: '【实验3陷阱】若求数组 {-12, -5, -38, -7} 的最大值时误把初值写成了 int max = 0;，最终求得的 max 是（ ）。',
    options: ['A. -5', 'B. -38', 'C. 0', 'D. -12'],
    answer: 2, explain: '全负数数组中所有元素都小于 0，0 从头到尾赢到底，导致错算成 0！正确初值必须是 arr[0]。'
  },
  {
    id: 'mc-24', type: 'mc', ch: '实验拓展',
    q: '【实验6高频】用 DataOutputStream 依次写入 writeInt(2)、writeInt(18)、writeUTF("level2")，读取时若先调 readUTF() 会怎样？（ ）',
    options: ['A. 自动识别字符串返回 "level2"', 'B. 跳过前两个整数后正常返回', 'C. 读错字节导致乱码或抛异常', 'D. 编译阶段直接报错'],
    answer: 2, explain: '二进制数据流没有任何分隔符，读写必须严格镜像同序同型，顺序写反会按错误字节长度解析导致乱码或抛异常。'
  },
  {
    id: 'mc-25', type: 'mc', ch: '实验拓展',
    q: '【实验6高频】字符缓冲流 BufferedReader.readLine() 与字节流 FileInputStream.read() 读到文件末尾的返回值分别是（ ）。',
    options: ['A. -1 和 null', 'B. null 和 -1', 'C. "" 和 0', 'D. false 和 -1'],
    answer: 1, explain: '必背对照：readLine() 末尾返回 null；字节流 read() 末尾返回 -1！'
  },
  {
    id: 'mc-26', type: 'mc', ch: '实验拓展',
    q: '【拓展】以下关于 String、StringBuffer、StringBuilder 的叙述正确的是（ ）。',
    options: ['A. 三者都是不可变字符串', 'B. StringBuilder 线程安全但速度最慢', 'C. StringBuffer 线程安全，StringBuilder 单线程下速度最快', 'D. StringBuffer 没有默认容量'],
    answer: 2, explain: 'String 不可变；StringBuffer 可变且方法带 synchronized（线程安全，默认容量 16）；StringBuilder 可变非线程安全但最快。'
  },
  {
    id: 'mc-27', type: 'mc', ch: '第1章',
    q: '在下列编程概念中，Java 相比 C++ 仅保留了（ ）。',
    options: ['A. 运算符重载', 'B. 结构和联合', 'C. 指针', 'D. 方法重载'],
    answer: 3, explain: 'Java 取消了指针、运算符重载和 struct/union，保留了同一个类中的方法重载（Overload）。'
  },
  {
    id: 'mc-28', type: 'mc', ch: '第1章',
    q: '设 int x = 1, y = 2, z = 3;，则执行表达式 y += z-- / ++x; 后，y 的值为（ ）。',
    options: ['A. 3', 'B. 3.5', 'C. 4', 'D. 5'],
    answer: 0, explain: '++x 先自增为 2；z-- 先取 3 参与运算；整数除法 3 / 2 = 1；y += 1 得 3。'
  },
  {
    id: 'mc-29', type: 'mc', ch: '第1章',
    q: '下面 switch 语句中每个分支都未写 break，执行后 k 的值是（ ）。',
    code: `int i = 10, j = 18, k = 30;
switch (j - i) {
    case 8:  k++;
    case 9:  k += 2;
    case 10: k += 3;
    default: k /= j;
}`,
    options: ['A. 31', 'B. 3', 'C. 2', 'D. 36'],
    answer: 2, explain: 'j - i == 8 命中 case 8，随后穿透全部后续分支：k = 30 → 31 → 33 → 36 → 36 / 18 = 2。'
  },
  {
    id: 'mc-30', type: 'mc', ch: '第1章',
    q: '下列循环语句执行结束后，k 的值是（ ）。',
    code: `int m = 3, n = 6, k = 0;
while ((m++) < (--n)) ++k;`,
    options: ['A. 0', 'B. 1', 'C. 2', 'D. 3'],
    answer: 1, explain: '第 1 轮判断 3 < 5（m变4, n变5）成立，k=1；第 2 轮判断 4 < 4（m变5, n变4）不成立退出，故 k=1。'
  },
  {
    id: 'mc-31', type: 'mc', ch: '第2章',
    q: '阅读下面数组循环（注意 if 判断的是下标 i），最终输出的结果是（ ）。',
    code: `int[] a = {10, 20, 30, 40, 50, 60, 70};
int s = 0;
for (int i = 0; i < a.length; i++)
    if (i % 2 == 1) s += a[i];
System.out.println(s);`,
    options: ['A. 0', 'B. 120', 'C. 160', 'D. 280'],
    answer: 1, explain: 'i % 2 == 1 累加奇数下标元素 a[1]+a[3]+a[5] = 20+40+60 = 120。'
  },
  {
    id: 'mc-32', type: 'mc', ch: '第3章',
    q: '下列修饰符中，定义顶层类（外部类）类头时唯一合法的是（ ）。',
    options: ['A. private', 'B. static', 'C. abstract', 'D. protected'],
    answer: 2, explain: '顶层类仅允许 public / 默认、abstract / final；private、protected、static 均不能修饰顶层类。'
  },
  {
    id: 'mc-33', type: 'mc', ch: '第5章',
    q: '以下方法中，不属于迭代器（Iterator）接口所定义的是（ ）。',
    options: ['A. hasNext()', 'B. next()', 'C. remove()', 'D. nextElement()'],
    answer: 3, explain: 'Iterator 只定义了 hasNext()、next()、remove()（以及 Java 8 的 forEachRemaining）；nextElement() 属于 Enumeration。'
  },
  {
    id: 'mc-34', type: 'mc', ch: '第5章',
    q: '要使用链表结构保存元素，以及需要按 Key 自然顺序遍历 Map 时，分别应选用（ ）。',
    options: ['A. ArrayList 与 HashMap', 'B. LinkedList 与 TreeMap', 'C. HashSet 与 Hashtable', 'D. Vector 与 HashMap'],
    answer: 1, explain: 'LinkedList 底层为双向链表；TreeMap 基于红黑树可按键的自然顺序升序遍历。'
  },
  {
    id: 'mc-35', type: 'mc', ch: '第7章',
    q: '关于 java.io.File 类与字符流，下列叙述完全正确的是（ ）。',
    options: [
      'A. File.exist() 判存在，字符流按 1 字节传输',
      'B. File.exists() 判存在，File.length() 获取字节大小，字符流按 16 位 Unicode 传输，flush() 刷新缓冲区',
      'C. File.size() 获取字节大小，release() 刷新流',
      'D. File.length() 返回字符行数，close() 不关闭底层资源'
    ],
    answer: 1, explain: '记住四个精准方法名与概念：File.exists()、File.length()、字符流 16 位 Unicode、flush() 刷新输出流。'
  },
  {
    id: 'mc-36', type: 'mc', ch: '第7章',
    q: '下列对 BufferedReader 构造方法的声明中，正确的是（ ）。',
    options: ['A. BufferedReader(Reader in)', 'B. BufferedReader(File f)', 'C. BufferedReader(InputStream in)', 'D. BufferedReader(String path)'],
    answer: 0, explain: 'BufferedReader 接收 Reader 字符流对象；若要包装字节流 System.in，须先经转换流 new InputStreamReader(System.in)。'
  },
  {
    id: 'mc-37', type: 'mc', ch: '第8章',
    q: 'Java 应用程序启动后，执行 main() 方法的主线程属于（ ）。',
    options: ['A. 守护线程', 'B. 后台清理线程', 'C. 用户线程', 'D. 异步回调线程'],
    answer: 2, explain: 'Java 线程分为用户线程与守护线程（如 GC 线程），main 主线程属于用户线程。'
  },
  {
    id: 'mc-38', type: 'mc', ch: '第8章',
    q: '在 Swing 中，监听复选框（JCheckBox）选项变化需实现的接口，以及给按钮绑定点击监听的方法分别是（ ）。',
    options: [
      'A. ActionListener 与 addListener()',
      'B. ItemListener 与 addActionListener()',
      'C. MouseMotionListener 与 addClick()',
      'D. KeyListener 与 addItemListener()'
    ],
    answer: 1, explain: '复选框/下拉选项状态变化由 ItemListener 处理；按钮点击监听用 button.addActionListener(listener) 注册。'
  },
  {
    id: 'mc-39', type: 'mc', ch: '第1章',
    q: '执行 System.out.println(4 + 8 + "Java" + 4 + 8); 后的输出结果是（ ）。',
    options: ['A. 12Java12', 'B. 48Java48', 'C. 12Java48', 'D. 48Java12'],
    answer: 2, explain: '+ 运算符从左向右结合：先算算术加法 4 + 8 = 12；遇到 "Java" 后变为字符串拼接得 "12Java"，后续 + 4 + 8 全按字符串拼接得 "12Java48"。'
  },
  {
    id: 'mc-40', type: 'mc', ch: '第1章',
    q: '执行下面包含短路逻辑运算符 && 的代码后，输出的结果是（ ）。',
    code: `int x = 1, y = 1;
if (x == 2 && ++y > 1) {
    x = 10;
}
System.out.println(x + "," + y);`,
    options: ['A. 1,1', 'B. 1,2', 'C. 10,2', 'D. 10,1'],
    answer: 0, explain: '&& 是短路与：左侧 x == 2 为 false，右侧 ++y > 1 直接短路跳过不执行，因此 x 和 y 都保持为 1。'
  },
  {
    id: 'mc-41', type: 'mc', ch: '第1章',
    q: '执行下面位移运算与三元运算符代码后，输出的结果是（ ）。',
    code: `int x = 1 << 3;
int y = (x > 10) ? x : (x >> 1);
System.out.println(x + "," + y);`,
    options: ['A. 3,1', 'B. 8,4', 'C. 8,8', 'D. 6,3'],
    answer: 1, explain: '1 << 3 表示左移 3 位（1 × 2³ = 8）；x > 10 为 false，取右侧 x >> 1（右移 1 位即 8 / 2 = 4），故输出 8,4。'
  },
  {
    id: 'mc-42', type: 'mc', ch: '第1章',
    q: '下列关于 Java 基本数据类型赋值与自动类型提升的语句中，能够正常编译通过的是（ ）。',
    options: [
      'A. float f = 3.14;',
      'B. byte b = 128;',
      'C. short s = 1; s = s + 1;',
      'D. char c = \'A\'; int n = c;'
    ],
    answer: 3, explain: 'A 错（3.14 默认 double，需 3.14f）；B 错（byte 最大 127）；C 错（s + 1 提升为 int 无法直接赋回 short）；D 对（char 可自动隐式转为 int，n 为 65）。'
  },
  {
    id: 'mc-43', type: 'mc', ch: '第2章',
    q: '在同一个类中声明以下哪一组方法会导致编译报错（不能构成合法的方法重载 Overload）（ ）。',
    options: [
      'A. void f(int a) 与 void f(int a, int b)',
      'B. void f(int a) 与 void f(double a)',
      'C. int f(int a) 与 double f(int a)',
      'D. void f(int a, double b) 与 void f(double a, int b)'
    ],
    answer: 2, explain: '方法重载要求方法名相同且参数列表（个数、类型或顺序）必须不同；仅返回值类型不同（int vs double）不能构成重载，编译报错。'
  },
  {
    id: 'mc-44', type: 'mc', ch: '第2章',
    q: '下列关于 Java 一维数组与二维数组的声明和初始化写法中，合法且不会编译报错的是（ ）。',
    options: [
      'A. int[5] a = new int[5];',
      'B. int[] a = new int[3]{1, 2, 3};',
      'C. int[][] a = new int[][3];',
      'D. int[][] a = new int[3][];'
    ],
    answer: 3, explain: 'A 错（声明引用时中括号不能写长度）；B 错（静态初始化不能同时写长度 3）；C 错（二维数组必须先指定行数）；D 合法（允许只定行数、每行列数单独分配）。'
  },
  {
    id: 'mc-45', type: 'mc', ch: '第3章',
    q: '阅读下面包含 static 静态变量的程序，运行后的输出结果是（ ）。',
    code: `class Counter {
    static int n = 0;
    Counter() { n++; }
}
public class Demo {
    public static void main(String[] args) {
        new Counter();
        new Counter();
        Counter c = new Counter();
        System.out.println(c.n);
    }
}`,
    options: ['A. 0', 'B. 1', 'C. 2', 'D. 3'],
    answer: 3, explain: 'static 静态变量属于类而非单个实例，被所有 Counter 对象共享。共执行 3 次构造方法，n 累加为 3。'
  },
  {
    id: 'mc-46', type: 'mc', ch: '第3章',
    q: '若在 Student 类中显式编写了带参构造方法 public Student(String name)，但未手写无参构造方法，则在外部执行 new Student() 时会（ ）。',
    options: [
      'A. 编译通过，name 自动初始化为 null',
      'B. 编译报错，因为编译器不再提供默认无参构造方法',
      'C. 运行时抛出 NullPointerException',
      'D. 编译通过，自动调用 Object 的无参构造代替'
    ],
    answer: 1, explain: '只有在类中完全没有定义任何构造方法时，编译器才自动补送默认无参构造方法；一旦手写了带参构造，默认无参构造即失效。'
  },
  {
    id: 'mc-47', type: 'mc', ch: '第4章',
    q: '关于 Java 引用类型的向上转型与向下转型，下列叙述正确的是（ ）。',
    options: [
      'A. 父类引用指向子类对象需要强制类型转换',
      'B. 向下转型时若实际对象类型不匹配，会在运行时抛出 ClassCastException，应先用 instanceof 判断',
      'C. 向上转型后，通过父类引用可以直接调用子类新增的独有方法',
      'D. 任意两个无继承关系的类之间都可以强制互相转型'
    ],
    answer: 1, explain: '向上转型自动完成但不能直接调子类新增方法；向下转型需强转，类型不符抛 ClassCastException，规范做法是先用 instanceof 检查。'
  },
  {
    id: 'mc-48', type: 'mc', ch: '第4章',
    q: '在 Java 接口（interface）中，声明成员变量 int MAX = 100; 时编译器自动补全的修饰符，以及接口之间的继承规则分别是（ ）。',
    options: [
      'A. private static final；单继承',
      'B. public static final；支持多继承（extends 多个父接口）',
      'C. protected final；不支持继承',
      'D. public volatile；仅支持单继承'
    ],
    answer: 1, explain: '接口中的字段默认都是 public static final 静态常量；与类的单继承不同，接口可以 extends 多个父接口（多继承）。'
  },
  {
    id: 'mc-49', type: 'mc', ch: '第4章',
    q: '当一个抽象类（abstract class）使用 implements 实现某个接口时，下列说法正确的是（ ）。',
    options: [
      'A. 抽象类不能实现接口，编译报错',
      'B. 抽象类必须立刻实现接口中的所有抽象方法',
      'C. 抽象类可以只实现部分方法甚至一个都不实现，剩余抽象方法留给非抽象子类去实现',
      'D. 抽象类实现接口后就不再是抽象类，可以直接 new 实例化'
    ],
    answer: 2, explain: '抽象类本身允许包含抽象方法，因此它实现接口时可以部分实现或暂不实现，交给继承它的具体子类兜底实现。'
  },
  {
    id: 'mc-50', type: 'mc', ch: '第5章',
    q: '执行下面关于 String 常量池与编译期常量折叠的代码，输出结果是（ ）。',
    code: `String s1 = "ab";
String s2 = "a" + "b";
String p = "a";
String s3 = p + "b";
System.out.println((s1 == s2) + " " + (s1 == s3));`,
    options: ['A. true true', 'B. true false', 'C. false true', 'D. false false'],
    answer: 1, explain: '"a" + "b" 两边都是字面量，编译期直接折叠为常量池中的 "ab"，故 s1 == s2 为 true；含变量 p 的拼接在运行期由 StringBuilder 在堆上创建新对象，故 s1 == s3 为 false。'
  },
  {
    id: 'mc-51', type: 'mc', ch: '第5章',
    q: '执行下面关于 Integer 自动装箱缓存池的代码，输出结果是（ ）。',
    code: `Integer a = 127, b = 127;
Integer c = 128, d = 128;
System.out.println((a == b) + " " + (c == d));`,
    options: ['A. true true', 'B. false false', 'C. true false', 'D. false true'],
    answer: 2, explain: 'Integer.valueOf() 默认缓存 -128 ~ 127 之间的对象，因此 127 复用同一对象（a == b 为 true）；128 超出缓存区间会各自 new 新对象（c == d 为 false），比较包装类数值务必用 equals()！'
  },
  {
    id: 'mc-52', type: 'mc', ch: '第5章',
    q: '关于 HashMap 与 HashSet 的底层特性，下列叙述正确的是（ ）。',
    options: [
      'A. HashMap 调用 put() 放入重复 Key 时会直接忽略新值、保留旧值',
      'B. HashSet 底层基于红黑树实现，遍历时自动按大小升序输出',
      'C. HashMap 放入重复 Key 时会用新 Value 覆盖旧 Value；HashSet 底层基于哈希表，遍历不保证插入顺序',
      'D. HashMap 和 HashSet 都允许重复元素且支持按数字下标 get(0) 随机访问'
    ],
    answer: 2, explain: 'HashMap 的 Key 唯一，重复 put 会覆盖旧 Value；HashSet 底层基于 HashMap（哈希表），无序去重（红黑树排序的是 TreeSet）。'
  },
  {
    id: 'mc-53', type: 'mc', ch: '第5章',
    q: '想用 ArrayList 存放整数时泛型应写成（ ），且对 list 调用 remove(2) 与 remove(Integer.valueOf(2)) 的区别是（ ）。',
    options: [
      'A. ArrayList<int>；两者效果完全相同',
      'B. ArrayList<Integer>；前者按索引下标 2 删除，后者按元素值 2 删除',
      'C. ArrayList<Integer>；前者按元素值 2 删除，后者按索引下标 2 删除',
      'D. ArrayList<Number>；两者都会删除列表中所有的 2'
    ],
    answer: 1, explain: 'Java 泛型不支持基本类型 int，必须用包装类 Integer；List 重载了 remove(int index) 与 remove(Object o)，传 int 2 按下标删，传 Integer 对象按值删。'
  },
  {
    id: 'mc-54', type: 'mc', ch: '第6章',
    q: '阅读下面高校期末经典代码，调用 test() 方法最终返回的字符串是（ ）。',
    code: `static String test() {
    try {
        return "Hello";
    } finally {
        return "World";
    }
}`,
    options: ['A. "Hello"', 'B. "World"', 'C. "HelloWorld"', 'D. 编译报错'],
    answer: 1, explain: 'try 中的 return 准备返回前必定先执行 finally；由于 finally 块中也写了 return "World"，它会直接覆盖掉 try 的返回值。'
  },
  {
    id: 'mc-55', type: 'mc', ch: '第6章',
    q: '下列异常类中，全部属于非受检运行时异常（RuntimeException 及其子类）的一组是（ ）。',
    options: [
      'A. IOException、SQLException、FileNotFoundException',
      'B. NullPointerException、ArithmeticException、ArrayIndexOutOfBoundsException、ClassCastException',
      'C. InterruptedException、NullPointerException、EOFException',
      'D. OutOfMemoryError、StackOverflowError、IOException'
    ],
    answer: 1, explain: '空指针、除零、数组越界、类型强转异常均为 RuntimeException 子类（非受检）；IOException/InterruptedException 是受检异常；Error 是系统错误。'
  },
  {
    id: 'mc-56', type: 'mc', ch: '第6章',
    q: '关于 try-catch-finally 语句块组合的语法规则，以下哪一种写法是编译报错的（ ）。',
    options: [
      'A. try { ... } catch (Exception e) { ... }',
      'B. try { ... } finally { ... }',
      'C. try { ... } catch (IOException e) { ... } catch (Exception e) { ... } finally { ... }',
      'D. 只有单独的 try { ... } 块，既不写 catch 也不写 finally'
    ],
    answer: 3, explain: 'try 块后面必须紧跟至少一个 catch 块或一个 finally 块（try-finally 无 catch 是合法的），绝不能单独存在孤立的 try 块。'
  },
  {
    id: 'mc-57', type: 'mc', ch: '第7章',
    q: '在 Java I/O 体系中，字节流与字符流各自的顶层抽象父类分别是（ ）。',
    options: [
      'A. FileInputStream / FileOutputStream；FileReader / FileWriter',
      'B. InputStream / OutputStream；Reader / Writer',
      'C. ByteStream / CharStream；BufferedReader / BufferedWriter',
      'D. DataInputStream / DataOutputStream；Scanner / PrintWriter'
    ],
    answer: 1, explain: 'Java I/O 四大顶层抽象基类：字节流为 InputStream / OutputStream，字符流为 Reader / Writer。'
  },
  {
    id: 'mc-58', type: 'mc', ch: '第7章',
    q: '使用 ObjectOutputStream 将一个 Java 对象序列化保存到文件时，该类必须实现（ ），且不想被序列化的敏感字段应使用（ ）修饰。',
    options: [
      'A. Cloneable；volatile',
      'B. Comparable；static final',
      'C. java.io.Serializable；transient',
      'D. Runnable；abstract'
    ],
    answer: 2, explain: '对象序列化必须实现标记接口 Serializable（否则抛 NotSerializableException）；不参与序列化的字段用 transient 修饰。'
  },
  {
    id: 'mc-59', type: 'mc', ch: '第7章',
    q: 'Java 标准输入对象 System.in 的声明类型，以及用 BufferedInputStream 包装 FileInputStream 的核心目的分别是（ ）。',
    options: [
      'A. Reader；实现对象序列化',
      'B. InputStream；利用内存缓冲区减少底层系统 I/O 次数，显著提升读写效率',
      'C. Scanner；自动识别中文 UTF-8 编码',
      'D. OutputStream；防止文件被并发删除'
    ],
    answer: 1, explain: 'System.in 是标准字节输入流（InputStream）；缓冲流通过一次性批量读入内存缓冲区，大幅减少磁盘系统调用次数。'
  },
  {
    id: 'mc-60', type: 'mc', ch: '第8章',
    q: '在 Java 多线程等待/唤醒机制中，调用对象的 wait() 或 notify() 方法必须满足的前提，以及 wait() 执行后的锁行为是（ ）。',
    options: [
      'A. 可在任意位置调用；wait() 不释放对象锁',
      'B. 必须在 synchronized 同步代码块或同步方法内调用；wait() 会立刻释放当前持有的对象锁',
      'C. 只能在 main 主线程中调用；wait() 会直接终止线程',
      'D. 必须先调用 Thread.sleep()；wait() 会锁定整个 JVM'
    ],
    answer: 1, explain: 'wait()/notify() 必须在已持有该对象监视器锁（synchronized 内）时调用，否则抛 IllegalMonitorStateException；wait() 会释放锁让其他线程进入临界区。'
  },
  {
    id: 'mc-61', type: 'mc', ch: '第8章',
    q: '一个处于 RUNNABLE 状态的线程执行到 synchronized 同步块时，若对象锁正被另一线程持有，该线程将转入（ ）状态。',
    options: ['A. NEW', 'B. BLOCKED', 'C. TERMINATED', 'D. TIMED_WAITING'],
    answer: 1, explain: '竞争 synchronized 监视器锁失败时，线程进入 BLOCKED（阻塞）状态等待获取锁；拿到锁后重新回到 RUNNABLE。'
  },
  {
    id: 'mc-62', type: 'mc', ch: '第8章',
    q: '在 Swing 布局管理中，将面板设为 new GridLayout(2, 3) 放入 6 个按钮，以及向默认 BorderLayout 的 JFrame 添加组件却不指定方位时，效果分别是（ ）。',
    options: [
      'A. 按 2 列 3 行自适应大小排列；默认添加到 NORTH 顶部',
      'B. 排成 2 行 3 列大小完全相等的网格；默认添加到 BorderLayout.CENTER 中央区域',
      'C. 横向排成 1 行 6 列；直接编译报错',
      'D. 按钮重叠在同一位置；默认添加到 SOUTH 底部'
    ],
    answer: 1, explain: 'GridLayout(rows, cols) 将容器划分为 rows 行 cols 列等大网格；BorderLayout 未指定方向参数时默认放入 CENTER。'
  },

  // -------------------- 三、程序阅读题 (6 原题 + 1 拓展 = 7 题) --------------------
  {
    id: 'read-01', type: 'read', ch: '第4章',
    q: '写出下面程序的运行结果（考察 super 构造链与变量隐藏）。',
    code: `public class InheritTest {
    public static void main(String[] args) {
        SubSubClass x = new SubSubClass(10, 20, 30);
        x.show();
    }
}
class SuperClass {
    int a, b;
    SuperClass(int aa, int bb) { a = aa; b = bb; }
}
class SubClass extends SuperClass {
    int c;
    SubClass(int aa, int bb, int cc) { super(aa, bb); c = cc; }
}
class SubSubClass extends SubClass {
    int a;
    SubSubClass(int aa, int bb, int cc) { super(aa, bb, cc); a = aa + bb + cc; }
    void show() { System.out.println("a=" + a + "\\nb=" + b + "\\nc=" + c); }
}`,
    answerText: 'a=60\nb=20\nc=30',
    explain: 'super 构造链依次初始化父类 a=10、b=20、c=30；SubSubClass 自己的成员变量 a 隐藏了父类的 a，并赋值为 10+20+30=60。'
  },
  {
    id: 'read-02', type: 'read', ch: '第2章',
    q: '写出下面程序的运行结果（考察基本类型值传递）。',
    code: `public class PassTest {
    public static void main(String[] args) {
        int j = 10;
        System.out.println("before: " + j);
        addTen(j);
        System.out.println("after: " + j);
    }
    static void addTen(int j) {
        j += 10;
        System.out.println("inside: " + j);
    }
}`,
    answerText: 'before: 10\ninside: 20\nafter: 10',
    explain: 'int 为基本类型按值传递，addTen 内部修改的是形参副本，main 中的 j 依然保持 10。'
  },
  {
    id: 'read-03', type: 'read', ch: '第3/5章',
    q: '写出下面程序的运行结果（考察 static 代码块与 String 不可变性）。',
    code: `public class StaticAndString {
    static int n = 2;
    static { n *= 3; System.out.println("S:" + n); }
    public static void main(String[] args) {
        String s1 = "Java", s2 = new String("Java");
        s1.concat("SE");
        System.out.println(s1 + " " + s1.equals(s2) + " " + (s1 == s2));
    }
}`,
    answerText: 'S:6\nJava true false',
    explain: '类加载时先执行静态代码块输出 S:6；String 不可变，s1.concat("SE") 未赋值故 s1 仍为 "Java"；equals 比内容为 true，== 比地址为 false。'
  },
  {
    id: 'read-04', type: 'read', ch: '第5/6章',
    q: '写出下面程序的运行结果（考察 try-catch-finally 与 TreeSet）。',
    code: `import java.util.*;
public class ExAndSet {
    public static void main(String[] args) {
        Set<Integer> set = new TreeSet<>();
        int[] arr = {8, 3, 8, 1};
        try {
            for (int i = 0; i <= arr.length; i++) set.add(arr[i]);
        } catch (ArrayIndexOutOfBoundsException e) {
            System.out.println("越界已捕获");
        } finally {
            System.out.println(set);
        }
    }
}`,
    answerText: '越界已捕获\n[1, 3, 8]',
    explain: 'i=0..3 时依次将 8,3,8,1 加入 TreeSet（自动去重并升序为 [1, 3, 8]）；i=4 越界触发 catch，最后执行 finally 打印 [1, 3, 8]。'
  },
  {
    id: 'read-05', type: 'read', ch: '第2章',
    q: '写出下面程序的运行结果（考察不规则二维数组遍历）。',
    code: `public class MatrixSum {
    public static void main(String[] args) {
        int[][] b = {{1, 1, 1}, {2, 2}, {3}};
        int sum = 0;
        for (int i = 0; i < b.length; i++)
            for (int j = 0; j < b[i].length; j++) sum += b[i][j];
        System.out.println("sum=" + sum);
    }
}`,
    answerText: 'sum=10',
    explain: '三行元素之和分别为 3、4、3，总和为 10。'
  },
  {
    id: 'read-06', type: 'read', ch: '第7章',
    q: '阅读下面程序，用一句话概括其完整功能（考察文本字符流 I/O）。',
    code: `import java.io.*;
public class SaveLines {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        BufferedWriter bw = new BufferedWriter(new FileWriter("notes.txt"));
        String s;
        while ((s = br.readLine()) != null && s.length() > 0) {
            bw.write(s); bw.newLine();
        }
        bw.close();
    }
}`,
    answerText: '从键盘循环读取字符串并逐行写入当前目录下的 notes.txt 文件中，直到输入空行或流结束时关闭保存。',
    explain: '得分关键词：键盘输入 System.in、逐行读取 readLine()、写入 notes.txt、空行结束 s.length() > 0、关闭流 close()。'
  },
  {
    id: 'read-07', type: 'read', ch: '实验拓展',
    q: '【实验拓展】写出下面程序的运行结果（考察接口多态动态绑定与 gcd）。',
    code: `interface Op { int calc(int a, int b); }
class GcdOp implements Op {
    public int calc(int a, int b) {
        while (b != 0) { int t = a % b; a = b; b = t; }
        return a;
    }
}
public class PolyGcd {
    public static void main(String[] args) {
        Op op = new GcdOp();
        System.out.println(op.calc(18, 24));
    }
}`,
    answerText: '6',
    explain: '接口引用 op 指向 GcdOp 实例，动态绑定执行辗转相除：18%24=18 → 24%18=6 → 18%6=0，返回最大公约数 6。'
  },
  {
    id: 'read-08', type: 'read', ch: '第6章',
    q: '写出下面程序的运行结果（考察异常跨方法传播与内层 finally 执行顺序）。',
    code: `public class TestEx {
    public static void main(String[] args) {
        try {
            method();
        } catch (Exception e) {
            System.out.println("A");
        } finally {
            System.out.println("B");
        }
    }
    static void method() {
        try {
            wrench();
            System.out.println("C");
        } catch (ArithmeticException e) {
            System.out.println("D");
        } finally {
            System.out.println("E");
        }
        System.out.println("F");
    }
    static void wrench() {
        throw new NullPointerException();
    }
}`,
    answerText: 'E\nA\nB',
    explain: 'wrench() 抛出 NullPointerException，跳过 C；内层 catch(ArithmeticException) 不匹配，但内层 finally 必先执行输出 E，并跳过 F 继续向上抛出；main 的 catch(Exception) 捕获输出 A，最后外层 finally 输出 B。'
  },
  {
    id: 'read-09', type: 'read', ch: '第2章',
    q: '写出下面程序的运行结果（考察数组引用参数传递修改原数组）。',
    code: `public class ArrayPassTest {
    public static void main(String[] args) {
        int[] a = {0, 0, 0, 0, 0, 0};
        calculate(a, a[5]);
        System.out.println("a[0] = " + a[0]);
        System.out.println("a[5] = " + a[5]);
    }
    static int calculate(int[] x, int y) {
        for (int i = 1; i < x.length; i++)
            if (y < x.length)
                x[i] = x[i - 1] + 1;
        return x[0];
    }
}`,
    answerText: 'a[0] = 0\na[5] = 5',
    explain: '传入时 y = a[5] = 0 < 6 恒成立；x 与 a 指向同一数组对象，循环依次把 x[1..5] 赋值为 1,2,3,4,5，x[0] 始终为 0。'
  },
  {
    id: 'read-10', type: 'read', ch: '第2章',
    q: '写出下面递归程序的运行结果（考察方法递归求阶乘）。',
    code: `public class RecTest {
    static int f(int n) {
        if (n <= 1) return 1;
        return n * f(n - 1);
    }
    public static void main(String[] args) {
        System.out.println(f(4) + f(3));
    }
}`,
    answerText: '30',
    explain: 'f(n) 计算 n 的阶乘：f(4) = 4×3×2×1 = 24，f(3) = 3×2×1 = 6，相加输出 30。'
  },
  {
    id: 'read-11', type: 'read', ch: '第4章',
    q: '写出下面程序的运行结果（考察“成员变量看左边，成员方法看右边”的多态经典陷阱）。',
    code: `class Base {
    int x = 10;
    int get() { return x; }
}
class Sub extends Base {
    int x = 20;
    int get() { return x; }
}
public class PolyFieldTest {
    public static void main(String[] args) {
        Base b = new Sub();
        System.out.println(b.x + "," + b.get());
    }
}`,
    answerText: '10,20',
    explain: '成员变量没有多态，编译期直接按引用类型 Base 绑定，故 b.x = 10；成员方法有多态，运行期动态绑定到实际对象 Sub 的 get()，返回 Sub 的 x = 20。'
  },
  {
    id: 'read-12', type: 'read', ch: '第5章',
    q: '写出下面字符串处理程序的运行结果（考察 trim、substring 左闭右开与 indexOf）。',
    code: `public class StrApiTest {
    public static void main(String[] args) {
        String s = "  JavaSE2026  ".trim();
        System.out.println(s.substring(4, 6) + "-" + s.indexOf('2'));
    }
}`,
    answerText: 'SE-6',
    explain: 'trim() 去掉首尾空格得 "JavaSE2026"（下标 0..9）；substring(4, 6) 取下标 4 和 5 即 "SE"（左闭右开不含 6）；字符 \'2\' 首次出现在下标 6，故输出 SE-6。'
  },
  {
    id: 'read-13', type: 'read', ch: '第6章',
    q: '写出下面程序的运行结果（考察 try 中 return 基本类型后，finally 修改局部变量是否影响返回值）。',
    code: `public class FinallyRetTest {
    static int calc() {
        int x = 1;
        try {
            return x;
        } finally {
            x = 2;
        }
    }
    public static void main(String[] args) {
        System.out.println(calc());
    }
}`,
    answerText: '1',
    explain: '执行到 return x 时，JVM 会先把基本类型值 1 保存到返回临时槽中，再去执行 finally 把局部变量 x 改为 2；由于 finally 中没有 return 语句，最终返回的是之前暂存的 1。'
  },

  // -------------------- 四、程序填空题 (4 原题 + 1 拓展 = 5 题) --------------------
  {
    id: 'fill-01', type: 'fill', ch: '第2章',
    q: '补全矩阵转置程序，将 3 行 4 列的 matrix 转置为 4 行 3 列的 transposed。',
    code: `int rows = 3, cols = 4;
int[][] matrix = {{1,2,3,4}, {5,6,7,8}, {9,10,11,12}};
int[][] transposed = new int[__(1)__][__(2)__];
for (int i = 0; i < rows; i++)
    for (int j = 0; j < cols; j++)
        transposed[j][i] = __(3)__;`,
    blanks: [
      { label: '(1)', answers: ['cols'] },
      { label: '(2)', answers: ['rows'] },
      { label: '(3)', answers: ['matrix[i][j]'] }
    ],
    explain: '转置后行列互换，新数组开 new int[cols][rows]，原 matrix[i][j] 放入 transposed[j][i]。'
  },
  {
    id: 'fill-02', type: 'fill', ch: '第3章',
    q: '补全程序，使链式调用 x.increment().increment().print() 输出 i = 2。',
    code: `public class Leaf {
    private int i = 0;
    Leaf increment() { i++; return __(1)__; }
    void print() { System.out.println("i = " + i); }
    public static void main(String[] args) {
        Leaf x = __(2)__;
        x.increment().increment().print();
    }
}`,
    blanks: [
      { label: '(1)', answers: ['this'] },
      { label: '(2)', answers: ['new Leaf()'] }
    ],
    explain: '返回当前对象本身用 return this;；创建 Leaf 实例用 new Leaf()。'
  },
  {
    id: 'fill-03', type: 'fill', ch: '第4章',
    q: '补全程序，使 Duck 类继承抽象类 Bird 并实现接口 Swimmable。',
    code: `abstract class Bird { abstract void sound(); }
interface Swimmable { void swim(); }
public class Duck __(1)__ Bird __(2)__ Swimmable {
    void sound() { System.out.println("嘎嘎"); }
    __(3)__ { System.out.println("鸭子游泳"); }
}`,
    blanks: [
      { label: '(1)', answers: ['extends'] },
      { label: '(2)', answers: ['implements'] },
      { label: '(3)', answers: ['public void swim()'] }
    ],
    explain: '类先 extends 父类后 implements 接口；实现接口方法必须加 public。'
  },
  {
    id: 'fill-04', type: 'fill', ch: '第7/8章',
    q: '补全字节流文件复制与多线程启动片段。',
    code: `// 1. 字节流循环读取（file1.txt -> file2.txt）
int c;
while (__(1)__) { fos.write(c); }
// 2. 实现 Runnable 接口并启动线程
class Job __(2)__ { public void run() { System.out.println("Run"); } }
Thread t = new Thread(new Job()); __(3)__;`,
    blanks: [
      { label: '(1)', answers: ['(c = fis.read()) != -1', '(c=fis.read())!=-1'] },
      { label: '(2)', answers: ['implements Runnable'] },
      { label: '(3)', answers: ['t.start()'] }
    ],
    explain: '字节流读到末尾返回 -1；实现线程接口用 implements Runnable 并调用 t.start() 启动。'
  },
  {
    id: 'fill-05', type: 'fill', ch: '实验拓展',
    q: '【实验2高频】补全判断整数 n 是否为素数与反转整数的核心空缺。',
    code: `static boolean isPrime(int n) {
    if (__(1)__) return false;
    for (int i = 2; __(2)__; i++) {
        if (n % i == 0) return false;
    }
    return true;
}
static int reverse(int n) {
    int rev = 0;
    while (n > 0) {
        rev = __(3)__;
        n /= 10;
    }
    return rev;
}`,
    blanks: [
      { label: '(1)', answers: ['n < 2', 'n<2', 'n <= 1', 'n<=1'] },
      { label: '(2)', answers: ['i * i <= n', 'i*i<=n', 'i <= Math.sqrt(n)'] },
      { label: '(3)', answers: ['rev * 10 + n % 10', 'rev*10+n%10'] }
    ],
    explain: '0 和 1 不是素数（n < 2）；试除到 √n（i * i <= n）；反转拼接公式 rev = rev * 10 + n % 10。'
  },
  {
    id: 'fill-06', type: 'fill', ch: '第2章',
    q: '补全下面选择排序程序，将数组 a 按从小到大升序排列并输出 5 6 7 8 9。',
    code: `int[] a = {5, 9, 6, 8, 7};
for (int i = 0; i < __(1)__; i++) {
    int k = i;
    for (int j = i + 1; j < a.length; j++) {
        if (__(2)__) k = j;
    }
    int temp = a[i];
    a[i] = a[k];
    __(3)__;
}`,
    blanks: [
      { label: '(1)', answers: ['a.length - 1', 'a.length-1'] },
      { label: '(2)', answers: ['a[j] < a[k]', 'a[j]<a[k]'] },
      { label: '(3)', answers: ['a[k] = temp', 'a[k]=temp'] }
    ],
    explain: '选择排序每轮在 [i, n-1] 中找最小元素下标 k（a[j] < a[k]），然后与 a[i] 交换；外层循环只需跑 n-1 轮（a.length - 1）。'
  },
  {
    id: 'fill-07', type: 'fill', ch: '第5章',
    q: '补全使用 HashMap 统计字符串数组中各单词出现次数的程序。',
    code: `String[] words = {"java", "oop", "java", "io"};
Map<String, Integer> map = new __(1)__<>();
for (String w : words) {
    map.put(w, map.__(2)__(w, 0) + 1);
}
for (Map.Entry<String, Integer> e : map.__(3)__()) {
    System.out.println(e.getKey() + "=" + e.getValue());
}`,
    blanks: [
      { label: '(1)', answers: ['HashMap', 'HashMap<String, Integer>', 'HashMap<String,Integer>'] },
      { label: '(2)', answers: ['getOrDefault'] },
      { label: '(3)', answers: ['entrySet'] }
    ],
    explain: 'HashMap 词频统计黄金三连：new HashMap<>() 创建容器，getOrDefault(w, 0) + 1 累加计数，entrySet() 遍历键值对。'
  },
  {
    id: 'fill-08', type: 'fill', ch: '第6章',
    q: '补全下面异常声明、手动抛出与捕获处理的完整片段。',
    code: `static void divide(int a, int b) __(1)__ IllegalArgumentException {
    if (b == 0) {
        __(2)__ new IllegalArgumentException("除数不能为 0");
    }
    System.out.println(a / b);
}
public static void main(String[] args) {
    try {
        divide(10, 0);
    } __(3)__ (IllegalArgumentException e) {
        System.out.println(e.getMessage());
    }
}`,
    blanks: [
      { label: '(1)', answers: ['throws'] },
      { label: '(2)', answers: ['throw'] },
      { label: '(3)', answers: ['catch'] }
    ],
    explain: '方法头声明用 throws，方法体抛出实例用 throw，调用端配合 try 用 catch 捕获。'
  },
  {
    id: 'fill-09', type: 'fill', ch: '第7章',
    q: '补全使用 BufferedReader 逐行读取文本文件并统计总行数的程序（try-with-resources 自动关流）。',
    code: `try (BufferedReader br = new BufferedReader(new __(1)__("note.txt"))) {
    String line;
    int lines = 0;
    while ((line = br.__(2)__()) != __(3)__) {
        lines++;
    }
    System.out.println("总行数: " + lines);
} catch (IOException e) {
    e.printStackTrace();
}`,
    blanks: [
      { label: '(1)', answers: ['FileReader'] },
      { label: '(2)', answers: ['readLine'] },
      { label: '(3)', answers: ['null'] }
    ],
    explain: 'BufferedReader 包装字符输入流 FileReader，通过 br.readLine() 逐行读取，读到文件末尾返回 null。'
  },
  {
    id: 'fill-10', type: 'fill', ch: '第8章',
    q: '补全 Swing 按钮点击事件监听器类与绑定监听的语句。',
    code: `class ClickHandler __(1)__ ActionListener {
    private int count = 0;
    @Override
    public void __(2)__(ActionEvent e) {
        count++;
        System.out.println("点击次数: " + count);
    }
}
// 将监听器注册到按钮 btn：
btn.__(3)__(new ClickHandler());`,
    blanks: [
      { label: '(1)', answers: ['implements'] },
      { label: '(2)', answers: ['actionPerformed'] },
      { label: '(3)', answers: ['addActionListener'] }
    ],
    explain: 'Swing 事件委托模型三步：实现 ActionListener 接口 → 重写 actionPerformed(ActionEvent e) → 调用 btn.addActionListener(...) 注册。'
  },

  // -------------------- 五、简答题 (5 原题 + 1 拓展 = 6 题) --------------------
  {
    id: 'short-01', type: 'short', ch: '第4章',
    q: '简述 Java 中方法重载（Overload）与方法重写（Override）的主要区别。',
    answerText: '1. 位置：重载在同一个类中；重写在父子类之间。\n2. 参数：重载方法名相同、参数列表必须不同（个数/类型/顺序）；重写方法名和参数列表必须完全相同。\n3. 返回值与权限：重载与返回值、权限无关；重写返回值相同（或其子类型），且子类访问权限不能比父类更严格；final/private/static 不可重写。',
    explain: '考场建议按“位置、参数、返回值与权限”分 3 点作答，条理清晰必拿满分。'
  },
  {
    id: 'short-02', type: 'short', ch: '第5章',
    q: '简述 Java 中 == 运算符与 equals() 方法在比较字符串时的区别。',
    answerText: '== 比较两个字符串引用指向的内存地址是否相同（两次 new 出的同内容字符串返回 false）；equals() 比较两个字符串的字符内容是否完全相同（内容一致返回 true）。',
    explain: '可顺带补充：忽略大小写比较内容用 equalsIgnoreCase()。'
  },
  {
    id: 'short-03', type: 'short', ch: '第4章',
    q: '简述抽象类（abstract class）与接口（interface）的主要区别。',
    answerText: '1. 继承实现：类只能单继承抽象类（extends），但可多实现接口（implements），且接口之间可多继承。\n2. 构造与成员：抽象类可以有构造方法和普通字段/方法；接口没有构造方法，成员变量默认 public static final，抽象方法默认 public abstract（JDK 8+ 可含 default/static 方法）。',
    explain: '抓住“单继承 vs 多实现”、“构造方法”、“成员默认修饰符”三大得分点。'
  },
  {
    id: 'short-04', type: 'short', ch: '第3章',
    q: '简述 Java 四个访问权限修饰符（public、protected、默认、private）的可见范围。',
    answerText: 'private：仅本类内部可见；\n默认（包权限）：本类与同包其他类可见；\nprotected：本类、同包其他类以及不同包的子类可见；\npublic：所有类均可见。',
    explain: '由严到宽顺序：private < 默认 < protected < public。'
  },
  {
    id: 'short-05', type: 'short', ch: '第6/8章',
    q: '简述异常中 throw 与 throws 的区别，以及多线程中 start() 与直接调用 run() 的区别。',
    answerText: '1. throws 写在方法头声明可能抛出的异常类型；throw 写在方法体内手动抛出具体异常对象。\n2. start() 启动新线程进入就绪态由 JVM 调度并发执行；直接调用 run() 仅在当前线程按普通方法顺序执行，不会创建新线程。',
    explain: '两个高频对比题常合并出现在简答题中，务必准确区分位置与语义。'
  },
  {
    id: 'short-06', type: 'short', ch: '第5/8章',
    q: '【拓展】简述 ArrayList 与 HashSet、TreeSet 的区别，以及 HashMap 与 Hashtable 的区别。',
    answerText: '1. ArrayList 允许重复且按插入顺序存储（支持下标 get）；HashSet 自动去重且无序；TreeSet 自动去重并按自然顺序升序排列。\n2. HashMap 非线程安全、性能高，允许 null 键和 null 值；Hashtable 线程安全，不允许 null 键或 null 值。',
    explain: '集合高频简答题，记住“重复性、有序性、线程安全与 null 限制”。'
  },
  {
    id: 'short-07', type: 'short', ch: '第1/3章',
    q: '简述面向对象编程的三大核心特征（封装、继承、多态）及其在 Java 中的体现。',
    answerText: '1. 封装：隐藏对象内部实现细节（private 私有化成员变量），仅对外暴露受控的 public getter/setter 与业务方法，提高安全性与可维护性。\n2. 继承：子类通过 extends 复用父类的非私有属性与方法，并在其基础上扩展新功能，建立类层次关系（Java 类仅支持单继承）。\n3. 多态：同一父类或接口引用指向不同子类实例，在运行时根据实际对象类型动态绑定并执行对应重写方法，提升代码扩展性。',
    explain: '高校 Java 期末出镜率第一的简答题，按“概念 + Java 语法体现 + 作用”三层作答最易拿满分。'
  },
  {
    id: 'short-08', type: 'short', ch: '第8章',
    q: '简述 Java 线程的生命周期状态，以及 Thread.sleep() 与 Object.wait() 的主要区别。',
    answerText: '1. 线程 6 种状态：NEW（新建）→ RUNNABLE（就绪/运行）→ BLOCKED（阻塞等待锁）/ WAITING（无限期等待）/ TIMED_WAITING（限时等待）→ TERMINATED（终止）。\n2. sleep() 与 wait() 区别：\n  ① 所属类：sleep 是 Thread 静态方法；wait 是 Object 实例方法。\n  ② 锁释放：sleep 休眠期间不释放对象锁；wait 会释放当前持有的对象锁。\n  ③ 使用条件：sleep 可随处调用；wait 必须在 synchronized 同步块/方法内调用，通常需 notify()/notifyAll() 唤醒。',
    explain: '第 8 章最高频简答，重点踩分点是“锁是否释放”和“是否必须在 synchronized 中”。'
  },

  // -------------------- 六、独立编程题 (4 原题 = 4 题) --------------------
  {
    id: 'code-01', type: 'code', ch: '第3/4章',
    q: '编程题 1（类封装与对象数组）：定义 Student 类，包含私有属性 name 和 score、带参构造方法、getScore() 与 show() 方法；在 main 中创建 3 名学生的对象数组，遍历找出最高分学生并调用 show() 输出。',
    answerText: `class Student {
    private String name;
    private double score;
    public Student(String name, double score) { this.name = name; this.score = score; }
    public double getScore() { return score; }
    public void show() { System.out.println(name + " : " + score); }
}
public class Prog1 {
    public static void main(String[] args) {
        Student[] arr = {
            new Student("张三", 88.5),
            new Student("李四", 95.0),
            new Student("王五", 79.0)
        };
        Student maxStu = arr[0];
        for (int i = 1; i < arr.length; i++)
            if (arr[i].getScore() > maxStu.getScore()) maxStu = arr[i];
        maxStu.show();
    }
}`,
    explain: '直接套用【万能骨架 · 模板 01】，检查 private 属性、构造无 void、maxStu = arr[0]。'
  },
  {
    id: 'code-02', type: 'code', ch: '第4章',
    q: '编程题 2（抽象类、接口与多态）：定义抽象类 Shape（含抽象方法 double area()）和接口 Printable（含 void printInfo()）；定义子类 Circle（半径 r）和 Rectangle（宽 w、高 h）继承 Shape 并实现 Printable；在 main 中用 Shape[] 数组保存两个对象并循环输出面积。',
    answerText: `abstract class Shape { abstract double area(); }
interface Printable { void printInfo(); }
class Circle extends Shape implements Printable {
    private double r;
    public Circle(double r) { this.r = r; }
    double area() { return Math.PI * r * r; }
    public void printInfo() { System.out.printf("圆面积: %.2f%n", area()); }
}
class Rectangle extends Shape implements Printable {
    private double w, h;
    public Rectangle(double w, double h) { this.w = w; this.h = h; }
    double area() { return w * h; }
    public void printInfo() { System.out.printf("矩形面积: %.2f%n", area()); }
}
public class Prog2 {
    public static void main(String[] args) {
        Shape[] arr = { new Circle(2.0), new Rectangle(3.0, 4.0) };
        for (Shape s : arr) System.out.printf("面积 = %.2f%n", s.area());
    }
}`,
    explain: '套用【万能骨架 · 模板 02】，注意 printInfo() 必须加 public！'
  },
  {
    id: 'code-03', type: 'code', ch: '第6章',
    q: '编程题 3（自定义异常与校验）：自定义受检异常 InvalidScoreException extends Exception；编写静态方法 checkScore(double score) throws InvalidScoreException，若成绩不在 [0, 100] 则抛出该异常；在 main 中用 try-catch 分别测试 92.0 和 120.0 并打印结果。',
    answerText: `class InvalidScoreException extends Exception {
    public InvalidScoreException(String msg) { super(msg); }
}
public class Prog3 {
    static void checkScore(double score) throws InvalidScoreException {
        if (score < 0 || score > 100) throw new InvalidScoreException("非法成绩: " + score);
        System.out.println("成绩合法: " + score);
    }
    public static void main(String[] args) {
        try {
            checkScore(92.0);
            checkScore(120.0);
        } catch (InvalidScoreException e) {
            System.out.println("捕获异常: " + e.getMessage());
        }
    }
}`,
    explain: '套用【万能骨架 · 模板 04】，注意 throws 在方法头、throw new 在方法体。'
  },
  {
    id: 'code-04', type: 'code', ch: '第7章',
    q: '编程题 4（文件 I/O 写入与安全关流）：从键盘循环读取用户输入的每一行文本，当输入 quit（忽略大小写）时退出循环；通过 BufferedWriter 将输入内容逐行写入 notes.txt，并用 try-catch-finally 捕获 IOException 且在 finally 中安全关闭流。',
    answerText: `import java.io.*;
import java.util.Scanner;
public class Prog4 {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        BufferedWriter bw = null;
        try {
            bw = new BufferedWriter(new FileWriter("notes.txt"));
            while (true) {
                String line = sc.nextLine();
                if ("quit".equalsIgnoreCase(line)) break;
                bw.write(line);
                bw.newLine();
            }
            System.out.println("写入完成！");
        } catch (IOException e) {
            System.out.println("写入失败: " + e.getMessage());
        } finally {
            try { if (bw != null) bw.close(); } catch (IOException e) {}
        }
    }
}`,
    explain: '套用【万能骨架 · 模板 03】，finally 中判空关闭流是最关键得分点。'
  },
  {
    id: 'code-05', type: 'code', ch: '第5/7章',
    q: '编程题 5（字符串遍历与字符统计）：从键盘读取用户输入的一行字符串，分别统计并输出其中英文字母、数字字符以及其他字符的个数。',
    answerText: `import java.util.Scanner;
public class Prog5 {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        System.out.print("请输入一行字符：");
        String str = sc.nextLine();
        int nLetter = 0, nDigit = 0, nOther = 0;
        for (int i = 0; i < str.length(); i++) {
            char c = str.charAt(i);
            if (c >= '0' && c <= '9') {
                nDigit++;
            } else if ((c >= 'a' && c <= 'z') || (c >= 'A' && c <= 'Z')) {
                nLetter++;
            } else {
                nOther++;
            }
        }
        System.out.println("字母：" + nLetter + "，数字：" + nDigit + "，其他：" + nOther);
    }
}`,
    explain: '高频期末编程题：用 str.length() 和 str.charAt(i) 逐字符判断 ASCII 区间（也可用 Character.isDigit / isLetter）。'
  },
  {
    id: 'code-06', type: 'code', ch: '第2章',
    q: '编程题 6（冒泡排序与矩阵对角线）：编写静态方法 bubbleSort(int[] a) 对一维整型数组升序排序；再在 main 中计算 3×3 整型矩阵主对角线元素之和并输出。',
    answerText: `import java.util.Arrays;
public class Prog6 {
    static void bubbleSort(int[] a) {
        for (int i = 0; i < a.length - 1; i++) {
            for (int j = 0; j < a.length - 1 - i; j++) {
                if (a[j] > a[j + 1]) {
                    int t = a[j]; a[j] = a[j + 1]; a[j + 1] = t;
                }
            }
        }
    }
    public static void main(String[] args) {
        int[] arr = {42, 17, 9, 28, 5};
        bubbleSort(arr);
        System.out.println("排序后: " + Arrays.toString(arr));
        int[][] m = {{1, 2, 3}, {4, 5, 6}, {7, 8, 9}};
        int diagSum = 0;
        for (int i = 0; i < m.length; i++) diagSum += m[i][i];
        System.out.println("主对角线之和: " + diagSum);
    }
}`,
    explain: '高校期末数组必考组合：冒泡排序外层跑 n-1 趟、内层 j < n - 1 - i；方阵主对角线满足行标等于列标 m[i][i]。'
  },
  {
    id: 'code-07', type: 'code', ch: '第8章',
    q: '编程题 7（多线程同步售票）：实现 Runnable 接口模拟 2 个售票窗口共同售卖 10 张票，要求使用 synchronized 同步代码块保证线程安全，不出现重票或负数票。',
    answerText: `class TicketTask implements Runnable {
    private int tickets = 10;
    @Override
    public void run() {
        while (true) {
            synchronized (this) {
                if (tickets <= 0) break;
                System.out.println(Thread.currentThread().getName() + " 售出第 " + tickets-- + " 张");
            }
            try { Thread.sleep(10); } catch (InterruptedException e) {}
        }
    }
}
public class Prog7 {
    public static void main(String[] args) {
        TicketTask task = new TicketTask();
        new Thread(task, "窗口A").start();
        new Thread(task, "窗口B").start();
    }
}`,
    explain: '经典多线程压轴编程题：同一个 Runnable 实例传给两个 Thread 实现余票共享；判断与 tickets-- 必须同处 synchronized(this) 内，且用 start() 启动线程。'
  }
];

// ============================================================================
// 32 张考前高频记忆闪卡（3D 翻转速记）
// ============================================================================
export const FLASHCARDS = [
  { tag: '第1章', q: 'javac 与 java 命令有什么区别？运行命令能加 .class 吗？', a: 'javac Hello.java 编译生成字节码 Hello.class；java Hello 启动 JVM 运行，末尾绝对不能加 .class！' },
  { tag: '第1章', q: '一个 .java 源文件中定义了 3 个类，编译后生成几个 .class？文件名怎么定？', a: '生成 3 个 .class 文件；最多只能有 1 个 public 类，且文件名必须与该 public 类完全一致。' },
  { tag: '第1章', q: 'goto、const、sizeof、String、true 哪些是 Java 关键字？', a: 'goto 和 const 是保留关键字；sizeof（C++）、String（类名）、true（字面量）都不是 Java 关键字！' },
  { tag: '第1章', q: 'byte、char、float、double 的字节数和必背陷阱是什么？', a: 'byte 1B（-128~127）；char 2B（0~65535 Unicode）；float 4B（赋值必加 f）；double 8B（小数默认类型）。' },
  { tag: '第1章', q: '-10 % -3 和 -10 % 3 和 7 / 2 分别等于多少？', a: '负数取模符号只随被除数（左边）：-10 % -3 = -1，-10 % 3 = -1；整数除法截断：7 / 2 = 3（要小数写 7 / 2.0）。' },
  { tag: '实验1', q: '为什么 sc.nextDouble() 之后要多写一句 sc.nextLine()？', a: 'nextDouble() 只读数字，把回车 \\n 留在缓冲区；不吃掉回车，后面的 nextLine() 会立刻读到空串 ""！' },
  { tag: '实验1', q: 'sc.next() 和 sc.nextLine() 有什么区别？', a: 'sc.next() 遇到空格/回车就停（输 "Li Ming" 只读 "Li"）；sc.nextLine() 遇到回车才停，能读含空格的整行。' },
  { tag: '第1章', q: 'while、for、do-while 三种循环最核心的执行次数区别？', a: 'while 和 for 先判断后执行（可能 0 次）；do-while 先执行后判断，至少执行 1 次！' },
  { tag: '实验2', q: '拆位算法（各位和、逆序数）和素数判定的黄金模板是什么？', a: '拆位：while(n>0){ rev=rev*10+n%10; n/=10; }；素数：先 if(n<2) return false; 再 for(int i=2; i*i<=n; i++)。' },
  { tag: '第2章', q: '长度三兄弟：数组、String、集合怎么取长度？', a: '数组：arr.length（无括号属性）；字符串：s.length()（有括号方法）；集合：list.size()（有括号方法）。' },
  { tag: '第2章', q: '命令行执行 java Test aaa bb c，args.length 和 args[1] 分别是什么？', a: 'args 不含类名！args = {"aaa", "bb", "c"}，所以 args.length = 3，args[1] = "bb"。' },
  { tag: '第2章', q: '基本类型参数传递（值传递）会改变外部实参吗？', a: '绝对不会！基本类型只传数值副本，方法内 j++ 不影响 main 中的原变量。' },
  { tag: '实验3', q: '为什么数组找最大值必须写 int max = arr[0]; 而不能写 max = 0;？', a: '如果数组全是负数（如 {-12, -5, -38}），写 max=0 会导致最终错误得出 max=0！' },
  { tag: '实验3', q: 'm 行 n 列矩阵转置的核心两行代码是什么？', a: 'int[][] t = new int[cols][rows]; 以及内层循环 t[j][i] = m[i][j];（行号列号对调）。' },
  { tag: '第3章', q: '执行 Person p2 = p1; 会创建新对象吗？', a: '不会！只是复制了堆内存地址，p1 和 p2 指向同一个对象，改 p2 属性 p1 也会变。' },
  { tag: '第3章', q: '构造方法的 4 条铁律是什么？', a: '① 与类名完全同名；② 不能写任何返回类型（连 void 也不行）；③ new 时自动调用；④ 手写有参构造后，默认无参构造消失！' },
  { tag: '第3章', q: '四种访问权限修饰符从严到宽及 protected 的可见范围？', a: 'private < 默认 < protected < public。protected：本类 + 同包所有类 + 不同包的子类可见！' },
  { tag: '第3章', q: '顶层类和顶层接口可以使用哪些访问权限修饰符？', a: '只能用 public 或默认（不写）！绝对不能用 private 或 protected 修饰顶层类/接口。' },
  { tag: '第3章', q: 'final 修饰类、方法、变量分别有什么作用？final 方法能重载吗？', a: '修饰类不可继承；修饰方法不可重写（Override），但可以在本类重载（Overload）！修饰变量为常量不可改。' },
  { tag: '第3章', q: 'static 静态方法和静态代码块有什么必考铁律？', a: '静态代码块在类首次加载时自动执行且仅一次；static 方法内严禁使用 this / super，不能直访非静态成员。' },
  { tag: '第4章', q: '子类创建对象时，父类和子类的构造方法谁先执行？', a: '先父后子！子类构造首行默认隐含 super();，沿继承链先初始化父类再初始化子类。' },
  { tag: '第4章', q: '多态动态绑定的 8 字口诀是什么？', a: '编译看左边（父类/接口必须有该方法声明），运行看右边（实际执行子类重写的方法实现）。' },
  { tag: '第4章', q: '抽象类与接口最核心的 3 点区别？', a: '① 类单继承抽象类，可多实现接口；② 抽象类有构造方法，接口无构造；③ 接口属性默认 public static final，方法默认 public abstract。' },
  { tag: '实验5', q: '实现类重写接口方法时，为什么经常编译报错？', a: '接口方法默认是 public abstract，实现类重写时漏写 public 会变成包权限（权限降级），直接编译报错！' },
  { tag: '第5章', q: 'String 的 == 和 equals()、concat() 不可变、substring(s, e) 陷阱？', a: '== 比地址，equals 比内容；s.concat("x") 不改原串必须重新赋值；substring(s, e) 左闭右开 [s, e)。' },
  { tag: '第5章', q: '8 种基本类型包装类中，哪两个类名最特殊？字符串转 int/double 用什么？', a: 'int → Integer，char → Character（其余首字母大写）。转数值用 Integer.parseInt(s)、Double.parseDouble(s)。' },
  { tag: '第5章', q: 'TreeSet 与 Hashtable 的必考特性是什么？', a: 'TreeSet 自动去重 + 自动按自然顺序升序；Hashtable 线程安全且不允许 null 键值（HashMap 允许 null）。' },
  { tag: '第6章', q: '语法错误和编译错误属于 Java 异常吗？Error 和 Exception 区别？', a: '不属于！异常仅指运行期错误。Error 是 JVM 严重错误（不可捕获处理），Exception 是程序可捕获处理的异常。' },
  { tag: '第6章', q: 'throw 和 throws 区别？多 catch 顺序铁律？', a: 'throws 在方法头声明异常类名；throw 在方法体手动抛 new 异常对象。多 catch 必须子类在前、父类在后（如 EOFException 在 IOException 前）。' },
  { tag: '第7章', q: '网络编程（Socket）在哪个包？字节流和字符流读到末尾分别返回什么？', a: 'Socket 在 java.net.*（不是 java.io！）。字节流 read() 末尾返回 -1，字符缓冲流 readLine() 末尾返回 null。' },
  { tag: '第8章', q: '线程 start() 与 run() 区别？sleep() 被中断抛什么异常？', a: 'start() 开启新线程进入就绪态并发执行，run() 只是普通方法调用。sleep() 被 interrupt() 中断抛受检异常 InterruptedException。' },
  { tag: '第8章', q: 'JFrame/Frame 和 Panel/JPanel 的默认布局管理器？按钮点击监听接口？', a: 'JFrame/Frame 默认 BorderLayout（东南西北中）；Panel/JPanel 默认 FlowLayout（流式布局）；按钮监听用 ActionListener (actionPerformed)。' }
];
