// 全部 33 道押题卷个人错题原题（100% 还原自《山西大学_Java程序设计_三套押题卷个人错题本.pdf》）
// kind: 'single' | 'multi' | 'judge' | 'read' | 'fill' | 'fix' | 'short' | 'code'

export const QUESTIONS = [
  // ===================== 一、基础语法、数据类型与 String（5 题） =====================
  {
    id: 'q01',
    num: 1,
    moduleId: 'M1',
    paper: 1,
    coord: '卷一 · 四.1',
    qType: '程序阅读 5 分',
    priority: 'easy',
    mistake: '第二空答错',
    title: '基本类型值传递 vs 数组引用传递',
    kind: 'read',
    prompt: '阅读下列程序，写出完整的输出结果：',
    code: `public class ReadTest1 {
    static void addTen(int j, int[] arr) {
        j += 10;
        arr[0] += 10;
        System.out.println("inside: j=" + j + ", arr[0]=" + arr[0]);
    }
    public static void main(String[] args) {
        int j = 5;
        int[] nums = {10, 20, 30};
        addTen(j, nums);
        System.out.println("after: j=" + j + ", nums[0]=" + nums[0]);
    }
}`,
    fields: [
      { id: 'f1', label: '第一行 inside: j =', answers: ['15'], placeholder: '填数字' },
      { id: 'f2', label: '第一行 inside: arr[0] =', answers: ['20'], placeholder: '填数字' },
      { id: 'f3', label: '第二行 after: j =', answers: ['5'], placeholder: '填数字' },
      { id: 'f4', label: '第二行 after: nums[0] =', answers: ['20'], placeholder: '填数字' },
    ],
    answerText: '第一行 inside: j=15, arr[0]=20 ；第二行 after: j=5, nums[0]=20',
    explanation: 'int 是基本类型，按值传递（传复印件），方法内将形参 j 改为 15 不影响 main 中的 j=5；数组是引用类型（传地址），方法内修改 arr[0] 改的就是堆里同一个数组对象，因此外部 nums[0] 同步变为 20。',
  },
  {
    id: 'q02',
    num: 2,
    moduleId: 'M1',
    paper: 2,
    coord: '卷二 · 一.7',
    qType: '单选 2 分',
    priority: 'easy',
    mistake: '概念混淆',
    title: 'String 的 equals() 与 == 判等',
    kind: 'single',
    prompt: '下列代码段执行后，输出的结果是（ ）。',
    code: `String s1 = new String("abc");
String s2 = new String("abc");
boolean b1 = s1.equals(s2);
boolean b2 = (s1 == s2);
System.out.println(b1 + " " + b2);`,
    options: [
      { key: 'A', text: 'true false' },
      { key: 'B', text: 'false true' },
      { key: 'C', text: 'true true' },
      { key: 'D', text: 'false false' },
    ],
    answer: 'A',
    answerText: 'A',
    explanation: 'String 重写了 equals() 用于比较字符内容（均为 "abc"，得 true）；== 比较内存地址，两次 new 在堆中分配了两个不同对象，地址不同，得 false。',
  },
  {
    id: 'q03',
    num: 3,
    moduleId: 'M1',
    paper: 3,
    coord: '卷三 · 一.4',
    qType: '单选 2 分',
    priority: 'easy',
    mistake: '排序规则误判',
    title: 'Arrays.sort 对字符串数组按字典序排序',
    kind: 'single',
    prompt: '执行下列代码段后，输出的结果是（ ）。',
    code: `String[] str = {"size", "abs", "length", "class"};
java.util.Arrays.sort(str);
System.out.println(str[0] + " " + str[0].length());`,
    options: [
      { key: 'A', text: 'size 4' },
      { key: 'B', text: 'abs 3' },
      { key: 'C', text: 'class 5' },
      { key: 'D', text: 'length 6' },
    ],
    answer: 'B',
    answerText: 'B',
    explanation: 'Arrays.sort() 对字符串默认按字典序（首字母 a→z）升序排列，排完为 {"abs", "class", "length", "size"}，故 str[0] 为 "abs"，长度为 3。',
  },
  {
    id: 'q04',
    num: 4,
    moduleId: 'M1',
    paper: 3,
    coord: '卷三 · 二.1',
    qType: '多选 3 分',
    priority: 'easy',
    mistake: '漏选 D',
    title: '基本数据类型与引用数据类型区分',
    kind: 'multi',
    prompt: '关于 Java 基本数据类型与包装类，下列说法正确的有（ ）。',
    options: [
      { key: 'A', text: 'int 对应的包装类是 Integer，char 对应的包装类是 Character' },
      { key: 'B', text: '8 种基本类型包装类全部位于 java.lang 包中' },
      { key: 'C', text: 'float f = 3.14; 在 Java 中可以直接编译通过，无需加 f 后缀' },
      { key: 'D', text: 'String 和数组都属于引用数据类型' },
      { key: 'E', text: '将高类型强制转换为低类型（如 double 转 int）可能会导致精度损失' },
    ],
    answer: ['A', 'B', 'D', 'E'],
    answerText: 'ABDE',
    explanation: 'Java 仅有 8 种基本数据类型（byte/short/int/long/float/double/char/boolean），除此之外的类（含 String）、接口、数组、枚举全部是引用数据类型（D 正确）。C 错在 3.14 默认是 double，赋给 float 必须写 3.14f。',
  },
  {
    id: 'q05',
    num: 5,
    moduleId: 'M1',
    paper: 3,
    coord: '卷三 · 三.3',
    qType: '判断 1 分',
    priority: 'easy',
    mistake: '与成员变量混淆',
    title: '局部变量没有默认值',
    kind: 'judge',
    prompt: '在方法内部定义的局部变量如果没有赋值，系统会自动为其初始化为 0 或 null。（ ）',
    answer: 'F',
    answerText: '×（错误）',
    explanation: '只有类中的成员变量有默认值；方法体内的局部变量没有默认值，使用前必须显式赋值，否则编译报错。',
  },

  // ===================== 二、OOP 修饰符、构造与重载规则（5 题） =====================
  {
    id: 'q06',
    num: 6,
    moduleId: 'M2',
    paper: 1,
    coord: '卷一 · 一.7',
    qType: '单选 2 分',
    priority: 'must',
    mistake: '权限范围记混',
    title: 'protected 访问权限范围',
    kind: 'single',
    prompt: '关于成员访问修饰符 protected，以下哪些类可以访问被它修饰的成员（ ）。',
    options: [
      { key: 'A', text: '仅本类内部' },
      { key: 'B', text: '仅同一包中的类' },
      { key: 'C', text: '本类、同一包中的类以及不同包的子类' },
      { key: 'D', text: '任意包中的任何类' },
    ],
    answer: 'C',
    answerText: 'C',
    explanation: '权限由严到宽：private（本类）< 默认（本类+同包）< protected（本类+同包+不同包子类）< public（全部）。',
  },
  {
    id: 'q07',
    num: 7,
    moduleId: 'M2',
    paper: 1,
    coord: '卷一 · 二.2',
    qType: '多选 3 分',
    priority: 'must',
    mistake: '多选 B',
    title: '方法重载（Overload）与方法重写（Override）',
    kind: 'multi',
    prompt: '关于方法重载（Overload）与方法重写（Override），下列说法正确的有（ ）。',
    options: [
      { key: 'A', text: '方法重载发生在同一个类中，要求方法名相同且参数列表不同' },
      { key: 'B', text: '仅改变返回值类型即可构成方法重载' },
      { key: 'C', text: '方法重写发生在父子类之间，要求方法名和参数列表与父类相同' },
      { key: 'D', text: '子类重写父类方法时，访问权限不能比父类更严格' },
      { key: 'E', text: 'private 和 static 方法都可以被子类重写' },
    ],
    answer: ['A', 'C', 'D'],
    answerText: 'ACD',
    explanation: 'B 错：重载只看方法名相同 + 参数列表不同（个数/类型/顺序），与返回值无关（调用时若不接收返回值，编译器无法区分）。E 错：private、static、final 方法均不可重写。',
  },
  {
    id: 'q08',
    num: 8,
    moduleId: 'M2',
    paper: 1,
    coord: '卷一 · 二.3',
    qType: '多选 3 分',
    priority: 'must',
    mistake: '少选 A、多选 C',
    title: 'static 共享机制与 this 禁区',
    kind: 'multi',
    prompt: '关于 static 和 final 关键字，下列说法正确的有（ ）。',
    options: [
      { key: 'A', text: '被 static 修饰的成员变量为类变量，被该类所有对象共享' },
      { key: 'B', text: '静态方法可以直接通过“类名.方法名()”调用' },
      { key: 'C', text: '静态方法中可以使用 this 访问当前对象的实例变量' },
      { key: 'D', text: '被 final 修饰的类不能被继承' },
      { key: 'E', text: 'abstract 和 final 可以同时修饰同一个类' },
    ],
    answer: ['A', 'B', 'D'],
    answerText: 'ABD',
    explanation: 'A 对：static 类变量像“全班共用一块黑板”，所有对象共享同一份内存。C 错：static 方法可通过类名直接调用，此时可能根本没有创建任何对象，因此严禁使用 this 和 super。E 错：abstract（必须被继承）与 final（禁止被继承）互斥。',
  },
  {
    id: 'q09',
    num: 9,
    moduleId: 'M2',
    paper: 2,
    coord: '卷二 · 一.5',
    qType: '单选 2 分',
    priority: 'must',
    mistake: '顶层类修饰符限制不熟',
    title: '顶层类类头合法修饰符',
    kind: 'single',
    prompt: '在 Java 中，定义一个顶层类的类头时，允许使用的修饰符是（ ）。',
    options: [
      { key: 'A', text: 'private' },
      { key: 'B', text: 'protected' },
      { key: 'C', text: 'static' },
      { key: 'D', text: 'abstract' },
    ],
    answer: 'D',
    answerText: 'D',
    explanation: '顶层类只能用 public、默认（不写）、abstract、final 修饰；private、protected、static 只能用于类成员或内部类。',
  },
  {
    id: 'q10',
    num: 10,
    moduleId: 'M2',
    paper: 3,
    coord: '卷三 · 二.2',
    qType: '多选 3 分',
    priority: 'must',
    mistake: '漏选 D、多选 E',
    title: '构造方法不可继承与匿名对象',
    kind: 'multi',
    prompt: '关于类与对象、构造方法及成员变量，下列说法正确的有（ ）。',
    options: [
      { key: 'A', text: '成员变量未显式初始化时有默认值，局部变量使用前必须显式初始化' },
      { key: 'B', text: '一个类可以定义多个参数列表不同的构造方法（构造方法重载）' },
      { key: 'C', text: '构造方法可以被声明为 private 或 public，但不能写返回类型' },
      { key: 'D', text: '匿名对象（如 new Circle().display()）没有对应的引用变量名' },
      { key: 'E', text: '子类会自动继承父类的构造方法' },
    ],
    answer: ['A', 'B', 'C', 'D'],
    answerText: 'ABCD',
    explanation: 'D 对：直接 new 出来调用一次方法、未赋给任何变量的对象就是匿名对象。E 错：子类永远不会继承父类的构造方法，只能在子类构造方法第一行通过 super(...) 调用父类构造。',
  },

  // ===================== 三、抽象类、接口与多态（8 题 · 最高频重灾区） =====================
  {
    id: 'q11',
    num: 11,
    moduleId: 'M3',
    paper: 1,
    coord: '卷一 · 三.6',
    qType: '判断 1 分',
    priority: 'high',
    mistake: '单继承规则一刀切',
    title: '接口之间支持 extends 多继承',
    kind: 'judge',
    prompt: 'Java 中的类只支持单继承，但接口之间可以通过 extends 实现多继承。（ ）',
    answer: 'T',
    answerText: '√（正确）',
    explanation: '类与类用 extends（单继承）；类与接口用 implements（多实现）；接口与接口用 extends（多继承），如 interface C extends A, B {} 合法。',
  },
  {
    id: 'q12',
    num: 12,
    moduleId: 'M3',
    paper: 1,
    coord: '卷一 · 五.1',
    qType: '简答 5 分',
    priority: 'high',
    mistake: '踩分点不完整',
    title: '抽象类（abstract class）与接口（interface）的主要区别',
    kind: 'short',
    prompt: '简述 Java 中抽象类（abstract class）和接口（interface）的主要区别。（5 分）',
    rubric: [
      '继承与实现：类只能 extends 单继承一个抽象类，但可 implements 多实现接口（接口间也可 extends 多继承）。（1 分）',
      '构造方法：抽象类可以有构造方法（供子类 super() 调用）；接口没有构造方法。（1 分）',
      '成员变量：抽象类可有普通变量，权限任意；接口变量默认全是 public static final 常量且必须初始化。（1 分）',
      '成员方法：抽象类可含普通方法和抽象方法；接口方法默认是 public abstract（JDK 8+ 允许 default / static 方法）。（1 分）',
      '设计语义：抽象类表达“一般与特殊（is-a）”公共模板；接口表达“行为规范（can-do）”。（1 分）',
    ],
    answerText: '考场 5 句踩分背诵版（每点 1 分）：继承与实现 / 构造方法 / 成员变量 / 成员方法 / 设计语义',
    explanation: '记忆口诀“继构变方语”：先背这 5 个维度标题，再逐句写出抽象类与接口的对应对比，稳拿满分 5 分。',
  },
  {
    id: 'q13',
    num: 13,
    moduleId: 'M3',
    paper: 1,
    coord: '卷一 · 七.2',
    qType: '程序填空 2 分',
    priority: 'high',
    mistake: '漏写 public',
    title: '实现接口方法必须显式声明 public',
    kind: 'fill',
    prompt: '下列程序演示接口定义、类实现接口以及接口多态调用，请将横线处补充完整（重点看第 (4) 空）：',
    templateLines: [
      'interface DispatchStrategy {',
      '    String choose(int floor);',
      '}',
      'class NearestStrategy {{b1}} DispatchStrategy {',
      '    @Override',
      '    {{b2}} String choose(int floor) {',
      '        return "最近分配 -> " + floor;',
      '    }',
      '}',
      '// 调用示例：',
      'DispatchStrategy strategy = {{b3}};',
    ],
    blanks: [
      { id: 'b1', label: '(3)', answers: ['implements'], placeholder: '填空 (3)' },
      { id: 'b2', label: '(4)', answers: ['public'], placeholder: '填空 (4)' },
      { id: 'b3', label: '(5)', answers: ['new NearestStrategy()'], placeholder: '填空 (5)' },
    ],
    wordBank: ['implements', 'extends', 'public', 'protected', 'new NearestStrategy()', 'new DispatchStrategy()'],
    answerText: '(3) implements    (4) public    (5) new NearestStrategy()',
    explanation: '接口中方法默认是 public abstract，实现类重写时若不写修饰符会降级为默认包权限，直接编译报错，因此第 (4) 空必须填 public。',
  },
  {
    id: 'q14',
    num: 14,
    moduleId: 'M3',
    paper: 2,
    coord: '卷二 · 一.6',
    qType: '单选 2 分',
    priority: 'high',
    mistake: '抽象方法格式不牢',
    title: '公共抽象方法的合法声明',
    kind: 'single',
    prompt: '下列语句中，能够正确将方法声明为公共抽象方法的是（ ）。',
    options: [
      { key: 'A', text: 'public abstract void method() {}' },
      { key: 'B', text: 'public abstract method();' },
      { key: 'C', text: 'public abstract void method();' },
      { key: 'D', text: 'abstract private void method();' },
    ],
    answer: 'C',
    answerText: 'C',
    explanation: '抽象方法三铁律：必须有返回类型（B 缺 void 错）；不能有 {} 方法体而应以分号结尾（A 错）；不能用 private（D 错，私有方法无法被子类重写）。',
  },
  {
    id: 'q15',
    num: 15,
    moduleId: 'M3',
    paper: 3,
    coord: '卷三 · 三.5',
    qType: '判断 1 分',
    priority: 'high',
    mistake: '多态调用规则混淆',
    title: '父类引用无法直接调用子类特有方法',
    kind: 'judge',
    prompt: '通过父类引用指向子类对象时（Parent p = new Child();），不经强制转换无法直接调用子类新增的特有方法。（ ）',
    answer: 'T',
    answerText: '√（正确）',
    explanation: '方法调用遵循“编译看左边”，Parent 中没有子类新增方法，编译器直接报错；必须先向下转型 ((Child) p).childMethod() 才能调用。',
  },
  {
    id: 'q16',
    num: 16,
    moduleId: 'M3',
    paper: 3,
    coord: '卷三 · 四.1',
    qType: '程序阅读 5 分',
    priority: 'high',
    mistake: '不清楚报错原因',
    title: '多态动态绑定与属性无多态性',
    kind: 'read',
    prompt: '阅读下列程序，写出完整的输出结果，并说明语句 p.bark() 若取消注释能否编译通过及其原因：',
    code: `class Animal {
    String tag = "Animal";
    void speak() { System.out.println("Animal speaks"); }
}
class Dog extends Animal {
    String tag = "Dog";
    @Override void speak() { System.out.println("Dog barks"); }
    void bark() { System.out.println("Woof!"); }
}
public class PolyReadTest {
    public static void main(String[] args) {
        Animal p = new Dog();
        System.out.println(p.tag);
        p.speak();
        // p.bark(); // 取消注释能否编译通过？为什么？
    }
}`,
    fields: [
      { id: 'f1', label: '第一行 System.out.println(p.tag) 输出：', answers: ['Animal'], placeholder: 'Animal 或 Dog' },
      { id: 'f2', label: '第二行 p.speak() 输出：', answers: ['Dog barks'], placeholder: '完整输出文本' },
    ],
    extraChoice: {
      label: '取消 p.bark(); 注释能否编译通过及其原因：',
      options: [
        { key: 'A', text: '不能编译通过：编译看左边，声明类型 Animal 中没有定义 bark() 方法' },
        { key: 'B', text: '能编译通过，运行时输出 Woof!' },
        { key: 'C', text: '能编译通过，运行时抛出 ClassCastException' },
      ],
      answer: 'A',
    },
    answerText: '输出 Animal 和 Dog barks ；取消 p.bark(); 注释不能编译通过（Animal 类没有定义 bark()）。',
    explanation: '① 成员方法编译看左边、运行看右边：p 声明类型是 Animal，编译时检查 Animal 类没有定义 bark() 方法，直接报编译错误；而 speak() 在 Animal 中存在，运行时执行子类 Dog 重写的版本。② 成员变量无多态性（编译运行都看左边），故 p.tag 输出 Animal。',
  },
  {
    id: 'q17',
    num: 17,
    moduleId: 'M3',
    paper: 3,
    coord: '卷三 · 六.1',
    qType: '程序改错 5 分',
    priority: 'high',
    mistake: '第二、三处错误未看懂',
    title: '抽象类继承、接口实现顺序与权限',
    kind: 'fix',
    prompt: '下列程序存在 3 处编译错误，请指出错误并选择正确改法：',
    codeLines: [
      'abstract class Bird { abstract void sound(); }',
      'interface Swimmable { void swim(); }',
      'class Duck implements Swimmable extends Bird {',
      '    void sound() { System.out.println("嘎嘎"); }',
      '    void swim() { System.out.println("鸭子游泳"); }',
      '}',
      'public class OopFixTest {',
      '    public static void main(String[] args) {',
      '        Bird b = new Bird();',
      '        b.sound();',
      '    }',
      '}',
    ],
    bugs: [
      {
        label: '第 1 处错误（第 3 行）：',
        options: [
          'class Duck extends Bird implements Swimmable {',
          'class Duck implements Bird extends Swimmable {',
          'abstract class Duck implements Swimmable extends Bird {',
        ],
        answer: 0,
      },
      {
        label: '第 2 处错误（第 5 行）：',
        options: [
          'protected void swim() { System.out.println("鸭子游泳"); }',
          'public void swim() { System.out.println("鸭子游泳"); }',
          'static void swim() { System.out.println("鸭子游泳"); }',
        ],
        answer: 1,
      },
      {
        label: '第 3 处错误（第 9 行）：',
        options: [
          'Bird b = new Swimmable();',
          'Bird b = new Duck();',
          'Duck b = new Bird();',
        ],
        answer: 1,
      },
    ],
    answerText: '① class Duck extends Bird implements Swimmable ；② public void swim() ；③ Bird b = new Duck();',
    explanation: '错误 1：必须先 extends 后 implements。错误 2：Swimmable 接口的 swim() 默认是 public，Duck 漏写 public 导致权限降级报错（而 Bird.sound() 本身是默认权限，不降级）。错误 3：Bird 是抽象类，不能直接 new Bird()，必须用具体子类 new Duck() 实例化。',
  },
  {
    id: 'q18',
    num: 18,
    moduleId: 'M3',
    paper: 2,
    coord: '卷二 · 八.2',
    qType: '编程题 8 分',
    priority: 'high',
    mistake: '不会综合编写',
    title: '抽象类 + 接口 + 父类数组多态遍历',
    kind: 'code',
    prompt: '定义抽象类 Shape（抽象方法 double area()）和接口 Printable（抽象方法 void printInfo()）；定义子类 Circle（半径 r，π 取 3.14）和 Rectangle（宽 w、高 h）继承 Shape 并实现 Printable；在 main 中用 Shape[] 存放半径 2.0 的圆和 3.0×4.0 的矩形，循环遍历多态输出面积及信息。',
    templateLines: [
      'abstract class Shape { {{b1}} }',
      'interface Printable { void printInfo(); }',
      '',
      'class Circle {{b2}} {',
      '    private double r;',
      '    public Circle(double r) { this.r = r; }',
      '    @Override double area() { return 3.14 * r * r; }',
      '    @Override {{b3}} void printInfo() {',
      '        System.out.printf("圆（半径=%.1f）面积：%.2f%n", r, area());',
      '    }',
      '}',
      '// main 中多态遍历：',
      'Shape[] shapes = { new Circle(2.0), new Rectangle(3.0, 4.0) };',
      'for (Shape s : shapes) {',
      '    System.out.printf("面积=%.2f%n", s.area());',
      '    if ({{b4}}) {',
      '        {{b5}};',
      '    }',
      '}',
    ],
    blanks: [
      { id: 'b1', label: '抽象方法', answers: ['abstract double area();'], placeholder: 'abstract double area();' },
      { id: 'b2', label: '继承与实现', answers: ['extends Shape implements Printable'], placeholder: '先 extends 后 implements' },
      { id: 'b3', label: '接口权限', answers: ['public'], placeholder: '必写 public' },
      { id: 'b4', label: '类型校验', answers: ['s instanceof Printable'], placeholder: 'instanceof 判断' },
      { id: 'b5', label: '强转调用', answers: ['((Printable) s).printInfo()', '((Printable)s).printInfo()'], placeholder: '向下转型调 printInfo()' },
    ],
    wordBank: [
      'abstract double area();',
      'extends Shape implements Printable',
      'public',
      's instanceof Printable',
      '((Printable) s).printInfo()',
    ],
    fullCode: `abstract class Shape { abstract double area(); }
interface Printable { void printInfo(); }

class Circle extends Shape implements Printable {
    private double r;
    public Circle(double r) { this.r = r; }
    @Override double area() { return 3.14 * r * r; }
    @Override public void printInfo() { // 接口方法必须加 public
        System.out.printf("圆（半径=%.1f）面积：%.2f%n", r, area());
    }
}
class Rectangle extends Shape implements Printable {
    private double w, h;
    public Rectangle(double w, double h) { this.w = w; this.h = h; }
    @Override double area() { return w * h; }
    @Override public void printInfo() {
        System.out.printf("矩形（%.1f×%.1f）面积：%.2f%n", w, h, area());
    }
}
public class ShapePolyApp {
    public static void main(String[] args) {
        Shape[] shapes = { new Circle(2.0), new Rectangle(3.0, 4.0) };
        for (Shape s : shapes) {
            System.out.printf("面积=%.2f%n", s.area());
            if (s instanceof Printable) {
                ((Printable) s).printInfo(); // Shape 无 printInfo，需向下转型
            }
        }
    }
}`,
    rubric: [
      '抽象类 Shape 与接口 Printable 正确定义（2 分）',
      '子类 Circle / Rectangle 先 extends 后 implements，且重写接口方法加 public（3 分）',
      'Shape[] 数组多态遍历 + instanceof 校验与向下转型调用 printInfo()（3 分）',
    ],
    answerText: '见下方完整参考代码与 3 项踩分点（共 8 分）。',
    explanation: '重点避坑：接口方法 printInfo() 必须加 public；遍历 Shape[] 时因 Shape 中未声明 printInfo()，必须向下强转 ((Printable) s).printInfo()。',
  },

  // ===================== 四、异常处理机制（4 题） =====================
  {
    id: 'q19',
    num: 19,
    moduleId: 'M4',
    paper: 1,
    coord: '卷一 · 二.4',
    qType: '多选 3 分',
    priority: 'must',
    mistake: '少选 A',
    title: '异常顶层根类 Throwable 与处理规则',
    kind: 'multi',
    prompt: '关于 Java 异常处理机制，下列说法正确的有（ ）。',
    options: [
      { key: 'A', text: '所有异常类的顶层根类是 Throwable' },
      { key: 'B', text: 'try 块后面可以没有 catch 块，但必须紧跟 finally 块' },
      { key: 'C', text: 'throw 用在方法体内部，用于手动抛出一个具体的异常对象' },
      { key: 'D', text: 'throws 用在方法头声明中，用于声明该方法可能抛出的异常类型' },
      { key: 'E', text: '存在继承关系的多个 catch 块中，父类异常必须写在子类异常前面' },
    ],
    answer: ['A', 'B', 'C', 'D'],
    answerText: 'ABCD',
    explanation: '异常继承树最顶层是 Throwable，其下才分为 Error 和 Exception（不要把 Exception 当成最顶层）。E 错在顺序说反，子类异常必须写在父类异常前面。',
  },
  {
    id: 'q20',
    num: 20,
    moduleId: 'M4',
    paper: 2,
    coord: '卷二 · 四.2',
    qType: '程序阅读 5 分',
    priority: 'must',
    mistake: '不会追踪传播路径',
    title: '嵌套 try-catch-finally 异常传播流程',
    kind: 'read',
    prompt: '阅读下列程序，写出完整的输出结果（按输出先后顺序列出字母，如 E A B）：',
    code: `public class ExceptionFlowTest {
    public static void main(String[] args) {
        try {
            method();
            System.out.println("M");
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
    static void wrench() { throw new NullPointerException(); }
}`,
    fields: [
      { id: 'f1', label: '第 1 行输出：', answers: ['E'], placeholder: '单个字母' },
      { id: 'f2', label: '第 2 行输出：', answers: ['A'], placeholder: '单个字母' },
      { id: 'f3', label: '第 3 行输出：', answers: ['B'], placeholder: '单个字母' },
    ],
    answerText: '依次分三行输出 E、A、B',
    explanation: 'wrench() 抛出 NullPointerException → 跳过 C → 内层 catch(ArithmeticException) 接不住（跳过 D）→ 离开方法前强制执行内层 finally 输出 E → 异常未处理继续向外抛（跳过 F 和 M）→ 被 main 的 catch(Exception) 捕获输出 A → 最后执行外层 finally 输出 B。',
  },
  {
    id: 'q21',
    num: 21,
    moduleId: 'M4',
    paper: 2,
    coord: '卷二 · 六.2',
    qType: '程序改错 5 分',
    priority: 'must',
    mistake: '语法与顺序未掌握',
    title: 'throw 抛出对象与多 catch 排序铁律',
    kind: 'fix',
    prompt: '下列程序存在 2 处编译错误，请指出错误原因并选择正确改正方案：',
    codeLines: [
      'public class CatchBugFix {',
      '    static void check(int x) {',
      '        if (x == 0) { throw ArithmeticException; }',
      '        System.out.println(100 / x);',
      '    }',
      '    public static void main(String[] args) {',
      '        try { check(0); }',
      '        catch (Exception e) { System.out.println("捕获通用异常"); }',
      '        catch (ArithmeticException e) { System.out.println("捕获算术异常"); }',
      '    }',
      '}',
    ],
    bugs: [
      {
        label: '第 1 处错误（第 3 行）：',
        options: [
          'if (x == 0) { throws new ArithmeticException("除数不能为0"); }',
          'if (x == 0) { throw new ArithmeticException("除数不能为0"); }',
          'if (x == 0) { throw ArithmeticException(); }',
        ],
        answer: 1,
      },
      {
        label: '第 2 处错误（第 8–9 行）：',
        options: [
          '将 catch (ArithmeticException e) 移至 catch (Exception e) 之前',
          '删去 catch (ArithmeticException e) 并改为 finally',
          '将 catch (Exception e) 改为 catch (Throwable e) 放在最前',
        ],
        answer: 0,
      },
    ],
    answerText: '① throw new ArithmeticException("除数不能为0"); ；② 将 catch (ArithmeticException e) 移至 catch (Exception e) 之前。',
    explanation: '① throw 后必须跟异常对象实例（new 出来），不能直接写类名；② 父类 Exception 写在子类前会导致子类异常永远不可达，编译报错，必须先子类、后父类。',
  },
  {
    id: 'q22',
    num: 22,
    moduleId: 'M4',
    paper: 3,
    coord: '卷三 · 八.1',
    qType: '编程题 7 分',
    priority: 'must',
    mistake: '模板未背熟',
    title: '自定义受检异常与成绩校验',
    kind: 'code',
    prompt: '自定义受检异常 InvalidScoreException 继承 Exception（接收 String msg 并调用 super(msg)）；编写静态方法 checkScore(double score) throws InvalidScoreException，若不在 0~100 则抛出提示 "非法成绩：" + score，否则输出 "成绩合法：" + score；在 main 中用 try-catch-finally 依次调用 92.0 和 120.0，捕获打印 e.getMessage()，finally 输出 "校验流程结束"。',
    templateLines: [
      'class InvalidScoreException {{b1}} {',
      '    public InvalidScoreException(String msg) { {{b2}}; }',
      '}',
      'public class ScoreCheckApp {',
      '    public static void checkScore(double score) {{b3}} {',
      '        if (score < 0 || score > 100) {',
      '            {{b4}}("非法成绩：" + score);',
      '        }',
      '        System.out.println("成绩合法：" + score);',
      '    }',
      '    public static void main(String[] args) {',
      '        try { checkScore(92.0); checkScore(120.0); }',
      '        catch (InvalidScoreException e) { System.out.println("捕获异常：" + {{b5}}); }',
      '        finally { System.out.println("校验流程结束"); }',
      '    }',
      '}',
    ],
    blanks: [
      { id: 'b1', label: '继承受检异常', answers: ['extends Exception'], placeholder: 'extends Exception' },
      { id: 'b2', label: '构造传参', answers: ['super(msg)'], placeholder: 'super(msg)' },
      { id: 'b3', label: '方法头声明', answers: ['throws InvalidScoreException'], placeholder: 'throws ...' },
      { id: 'b4', label: '方法内抛出', answers: ['throw new InvalidScoreException'], placeholder: 'throw new ...' },
      { id: 'b5', label: '获取消息', answers: ['e.getMessage()'], placeholder: 'e.getMessage()' },
    ],
    wordBank: ['extends Exception', 'super(msg)', 'throws InvalidScoreException', 'throw new InvalidScoreException', 'e.getMessage()'],
    fullCode: `class InvalidScoreException extends Exception {
    public InvalidScoreException(String msg) { super(msg); }
}

public class ScoreCheckApp {
    public static void checkScore(double score) throws InvalidScoreException {
        if (score < 0 || score > 100) {
            throw new InvalidScoreException("非法成绩：" + score);
        }
        System.out.println("成绩合法：" + score);
    }

    public static void main(String[] args) {
        try {
            checkScore(92.0);
            checkScore(120.0);
        } catch (InvalidScoreException e) {
            System.out.println("捕获异常：" + e.getMessage());
        } finally {
            System.out.println("校验流程结束");
        }
    }
}`,
    rubric: [
      '继承 Exception 与构造方法调用 super(msg)（2 分）',
      '方法头 throws 与方法内 throw new 抛出实例（2.5 分）',
      'main 中 try-catch-finally 结构与 e.getMessage() 打印（2.5 分）',
    ],
    answerText: '见下方完整参考代码与 3 项踩分点（共 7 分）。',
    explanation: '受检异常必须继承 Exception（不是 RuntimeException），构造器首行调用 super(msg) 保存错误提示；方法头用 throws，方法内用 throw new。',
  },

  // ===================== 五、集合、多线程与 Swing GUI（6 题） =====================
  {
    id: 'q23',
    num: 23,
    moduleId: 'M5',
    paper: 2,
    coord: '卷二 · 三.10',
    qType: '判断 1 分',
    priority: 'easy',
    mistake: '默认布局记反',
    title: 'Frame / JFrame 的默认布局管理器',
    kind: 'judge',
    prompt: 'Frame 和 JFrame 容器的默认布局管理器都是 FlowLayout。（ ）',
    answer: 'F',
    answerText: '×（错误）',
    explanation: '顶层窗口（Frame / JFrame / Dialog）默认是 BorderLayout（边界布局）；面板（Panel / JPanel / Applet）默认才是 FlowLayout（流式布局）。',
  },
  {
    id: 'q24',
    num: 24,
    moduleId: 'M5',
    paper: 3,
    coord: '卷三 · 一.10',
    qType: '单选 2 分',
    priority: 'easy',
    mistake: '监听器记混',
    title: '复选框 JCheckBox 状态改变监听接口',
    kind: 'single',
    prompt: '在复选框（JCheckBox）中单击选中或取消某个选项时，要捕获该选项状态改变事件，必须实现的监听接口是（ ）。',
    options: [
      { key: 'A', text: 'ActionListener' },
      { key: 'B', text: 'MouseListener' },
      { key: 'C', text: 'KeyListener' },
      { key: 'D', text: 'ItemListener' },
    ],
    answer: 'D',
    answerText: 'D',
    explanation: '按钮点击、文本框回车用 ActionListener；复选框（JCheckBox）、单选框、下拉框的选项状态变化用 ItemListener（产生 ItemEvent）。',
  },
  {
    id: 'q25',
    num: 25,
    moduleId: 'M5',
    paper: 3,
    coord: '卷三 · 二.3',
    qType: '多选 3 分',
    priority: 'easy',
    mistake: '漏选 C、D',
    title: 'HashMap 与 Hashtable 的核心对比',
    kind: 'multi',
    prompt: '关于 Java 集合框架中的 List、Set 与 Map，下列说法正确的有（ ）。',
    options: [
      { key: 'A', text: 'ArrayList 底层基于数组，查询快；LinkedList 底层基于链表，增删快' },
      { key: 'B', text: 'HashSet 和 TreeSet 都不允许保存重复元素' },
      { key: 'C', text: 'HashMap 允许 null 键和 null 值，是非线程安全的' },
      { key: 'D', text: 'Hashtable 是线程安全的，且不允许存储 null 键或 null 值' },
      { key: 'E', text: 'Map 集合中键（Key）可以重复，值（Value）必须唯一' },
    ],
    answer: ['A', 'B', 'C', 'D'],
    answerText: 'ABCD',
    explanation: '速记：HashMap 自由快（允许 null，非线程安全）；Hashtable 严谨慢（禁 null，线程安全）。E 说反了，Map 是 Key 唯一、Value 可重复。',
  },
  {
    id: 'q26',
    num: 26,
    moduleId: 'M5',
    paper: 3,
    coord: '卷三 · 二.4',
    qType: '多选 3 分',
    priority: 'easy',
    mistake: '漏选 B',
    title: '多线程机制与 Runnable 优势',
    kind: 'multi',
    prompt: '关于 Java 多线程机制，下列说法正确的有（ ）。',
    options: [
      { key: 'A', text: '线程的生命周期包括新建、就绪、运行、阻塞和死亡五种状态' },
      { key: 'B', text: '实现 Runnable 接口相比继承 Thread 类可以避免 Java 单继承的局限性' },
      { key: 'C', text: 'synchronized 关键字可用于修饰方法或代码块，实现线程同步互斥' },
      { key: 'D', text: '当多个线程互相等待对方释放所持有的锁资源时，可能发生死锁' },
      { key: 'E', text: '一个已经执行完毕进入死亡状态的线程，可以通过再次调用 start() 重新启动' },
    ],
    answer: ['A', 'B', 'C', 'D'],
    answerText: 'ABCD',
    explanation: 'B 对：类继承 Thread 后不能再继承其他父类，而 implements Runnable 后仍可 extends 其他类。E 错：死亡线程不可再次 start()。',
  },
  {
    id: 'q27',
    num: 27,
    moduleId: 'M5',
    paper: 3,
    coord: '卷三 · 三.8',
    qType: '判断 1 分',
    priority: 'easy',
    mistake: '误解 start() 时机',
    title: 'start() 使线程进入就绪态而非立即执行',
    kind: 'judge',
    prompt: '调用线程对象的 start() 方法后，该线程会立刻抢占 CPU 并马上开始执行 run() 中的代码。（ ）',
    answer: 'F',
    answerText: '×（错误）',
    explanation: 'start() 只是让线程进入就绪（Runnable）状态排队，具体何时执行由操作系统/JVM 线程调度器决定，不一定立刻执行。',
  },
  {
    id: 'q28',
    num: 28,
    moduleId: 'M5',
    paper: 3,
    coord: '卷三 · 六.2',
    qType: '程序改错 5 分',
    priority: 'easy',
    mistake: '不会修改',
    title: '通过 Runnable 接口启动子线程的两大坑',
    kind: 'fix',
    prompt: '下列程序尝试通过实现 Runnable 接口启动一个子线程，但存在 2 处错误，请指出并选择正确改正方式：',
    codeLines: [
      'class PrintTask implements Runnable {',
      '    void run() { System.out.println("子线程运行中"); }',
      '}',
      'public class ThreadFixTest {',
      '    public static void main(String[] args) {',
      '        PrintTask task = new PrintTask();',
      '        task.start();',
      '    }',
      '}',
    ],
    bugs: [
      {
        label: '第 1 处错误（第 2 行）：',
        options: [
          'public void run() { System.out.println("子线程运行中"); }',
          'protected void run() { System.out.println("子线程运行中"); }',
          'static void run() { System.out.println("子线程运行中"); }',
        ],
        answer: 0,
      },
      {
        label: '第 2 处错误（第 7 行）：',
        options: [
          'task.run();',
          'new Thread(task).start();',
          'Thread.start(task);',
        ],
        answer: 1,
      },
    ],
    answerText: '① void run() 改为 public void run() ；② task.start(); 改为 new Thread(task).start();',
    explanation: '① Runnable 是接口，重写 run() 必须加 public 防权限降级；② Runnable 接口没有 start() 方法，必须把任务对象传入 new Thread(task) 再调用 start()。',
  },

  // ===================== 六、文件 I/O 流与综合循环编程（5 题） =====================
  {
    id: 'q29',
    num: 29,
    moduleId: 'M6',
    paper: 2,
    coord: '卷二 · 七.2',
    qType: '程序填空 4 分',
    priority: 'high',
    mistake: 'I/O 写法不熟',
    title: 'BufferedReader 按行读取文本文件',
    kind: 'fill',
    prompt: '使用 try-with-resources 和字符缓冲流按行读取文本文件 level1.txt 并输出到控制台：',
    templateLines: [
      'import java.io.*;',
      'public class ReadTextDemo {',
      '    public static void main(String[] args) throws IOException {',
      '        try (BufferedReader br = new BufferedReader({{b1}})) {',
      '            String line;',
      '            while ({{b2}}) {',
      '                System.out.println(line);',
      '            }',
      '        }',
      '    }',
      '}',
    ],
    blanks: [
      { id: 'b1', label: '(4)', answers: ['new FileReader("level1.txt")'], placeholder: '填空 (4)' },
      { id: 'b2', label: '(5)', answers: ['(line = br.readLine()) != null', '(line=br.readLine())!=null'], placeholder: '填空 (5)' },
    ],
    wordBank: ['new FileReader("level1.txt")', 'new FileInputStream("level1.txt")', '(line = br.readLine()) != null', '(line = br.readLine()) != -1'],
    answerText: '(4) new FileReader("level1.txt")    (5) (line = br.readLine()) != null',
    explanation: '按行读文本文件固定两句：缓冲流包装文件字符流 new FileReader("文件名")；循环条件给 line = br.readLine() 加括号并判 != null。',
  },
  {
    id: 'q30',
    num: 30,
    moduleId: 'M6',
    paper: 3,
    coord: '卷三 · 二.5',
    qType: '多选 3 分',
    priority: 'high',
    mistake: 'I/O 知识点盲区',
    title: '文件操作与 I/O 流五大铁律',
    kind: 'multi',
    prompt: '关于 Java 文件操作与 I/O 流，下列说法正确的有（ ）。',
    options: [
      { key: 'A', text: '使用字节输入流 FileInputStream 的 read() 方法读到文件末尾时返回 -1' },
      { key: 'B', text: '使用字符缓冲流 BufferedReader 的 readLine() 方法读到文件末尾时返回 null' },
      { key: 'C', text: 'BufferedWriter 写入数据后应调用 flush() 或 close()，否则缓冲区数据可能丢失' },
      { key: 'D', text: '使用 DataInputStream 读取被截断的二进制文件时会抛出 EOFException，捕获时应放在 IOException 之前' },
      { key: 'E', text: 'java.nio.file.Files.readAllLines(...) 可以将文本文件一次性按行读入 List<String>' },
    ],
    answer: ['A', 'B', 'C', 'D', 'E'],
    answerText: 'ABCDE（全选）',
    explanation: '五项均为文件 I/O 必背原话，重点区分：字节流末尾 -1 vs 字符行流末尾 null；EOFException 是 IOException 子类，捕获必须在前。',
  },
  {
    id: 'q31',
    num: 31,
    moduleId: 'M6',
    paper: 3,
    coord: '卷三 · 七.2',
    qType: '程序填空 4 分',
    priority: 'high',
    mistake: '流方法未记住',
    title: '二进制数据流读取与字节流复制',
    kind: 'fill',
    prompt: '下列代码片段分别完成二进制数据流读取与字节流文件复制，请补充完整：',
    templateLines: [
      '// 片段 A：已知写入顺序为 dos.writeInt(2); dos.writeUTF("level2");',
      'int level = dis.readInt();',
      'String name = {{b1}};',
      '',
      '// 片段 B：逐字节复制 file1.dat 到 file2.dat',
      'int c;',
      'while ({{b2}}) {',
      '    fos.write(c);',
      '}',
    ],
    blanks: [
      { id: 'b1', label: '(4)', answers: ['dis.readUTF()'], placeholder: '填空 (4)' },
      { id: 'b2', label: '(5)', answers: ['(c = fis.read()) != -1', '(c=fis.read())!=-1'], placeholder: '填空 (5)' },
    ],
    wordBank: ['dis.readUTF()', 'dis.readLine()', '(c = fis.read()) != -1', '(c = fis.read()) != null'],
    answerText: '(4) dis.readUTF()    (5) (c = fis.read()) != -1',
    explanation: 'DataInputStream 读取顺序和类型必须与 DataOutputStream 写入完全一致（writeUTF 对应 readUTF()）；字节流读到末尾返回 -1。',
  },
  {
    id: 'q32',
    num: 32,
    moduleId: 'M6',
    paper: 3,
    coord: '卷三 · 八.2',
    qType: '编程题 8 分',
    priority: 'high',
    mistake: '写文件骨架未背熟',
    title: '键盘循环读取并写入 notes.txt',
    kind: 'code',
    prompt: '从键盘循环读取用户输入的每一行文本，输入 "quit"（忽略大小写）时退出；使用 BufferedWriter 包装 FileWriter 写入 notes.txt（每条占一行）；使用 try-catch-finally 捕获 IOException 并在 finally 安全关流。',
    templateLines: [
      'import java.io.*;',
      'import java.util.Scanner;',
      'public class NotesWriterApp {',
      '    public static void main(String[] args) {',
      '        Scanner sc = new Scanner(System.in);',
      '        {{b1}} // 必须声明在 try 外，finally 才能访问',
      '        try {',
      '            bw = {{b2}};',
      '            while (true) {',
      '                String line = sc.nextLine();',
      '                if ({{b3}}) break;',
      '                bw.write(line);',
      '                {{b4}} // 写完一行必须换行',
      '            }',
      '        } catch (IOException e) {',
      '            System.out.println("写入失败：" + e.getMessage());',
      '        } finally {',
      '            try { {{b5}} } catch (IOException e) {}',
      '            sc.close();',
      '        }',
      '    }',
      '}',
    ],
    blanks: [
      { id: 'b1', label: 'try 外声明', answers: ['BufferedWriter bw = null;'], placeholder: 'BufferedWriter bw = null;' },
      { id: 'b2', label: '创建缓冲流', answers: ['new BufferedWriter(new FileWriter("notes.txt"))'], placeholder: 'new BufferedWriter(...)' },
      { id: 'b3', label: '退出条件', answers: ['"quit".equalsIgnoreCase(line)', 'line.equalsIgnoreCase("quit")'], placeholder: '忽略大小写判 quit' },
      { id: 'b4', label: '写入换行', answers: ['bw.newLine();'], placeholder: 'bw.newLine();' },
      { id: 'b5', label: '判空关流', answers: ['if (bw != null) bw.close();', 'if(bw!=null)bw.close();'], placeholder: 'if (bw != null) bw.close();' },
    ],
    wordBank: ['BufferedWriter bw = null;', 'new BufferedWriter(new FileWriter("notes.txt"))', '"quit".equalsIgnoreCase(line)', 'bw.newLine();', 'if (bw != null) bw.close();'],
    fullCode: `import java.io.*;
import java.util.Scanner;

public class NotesWriterApp {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        BufferedWriter bw = null; // 必须声明在 try 外，finally 才能访问
        try {
            bw = new BufferedWriter(new FileWriter("notes.txt"));
            while (true) {
                String line = sc.nextLine();
                if ("quit".equalsIgnoreCase(line)) break;
                bw.write(line);
                bw.newLine(); // 写完一行必须换行
            }
        } catch (IOException e) {
            System.out.println("写入失败：" + e.getMessage());
        } finally {
            try { if (bw != null) bw.close(); } catch (IOException e) {}
            sc.close();
        }
    }
}`,
    rubric: [
      '导包 java.io.* 与 java.util.Scanner（1 分）',
      'BufferedWriter 包装 FileWriter("notes.txt")（2 分）',
      'quit 忽略大小写退出 + write(line) 与 newLine()（2.5 分）',
      'try-catch 捕获 IOException + finally 判空安全关流（2.5 分）',
    ],
    answerText: '见下方完整参考代码与 4 项踩分点（共 8 分）。',
    explanation: '重点避坑：bw 必须声明在 try 外并初始化为 null；每写一行必须调 bw.newLine()；判字符串相等必须用 equalsIgnoreCase 而非 ==。',
  },
  {
    id: 'q33',
    num: 33,
    moduleId: 'M6',
    paper: 1,
    coord: '卷一 · 八.2',
    qType: '编程题 8 分',
    priority: 'high',
    mistake: '分支顺序与最值初始化易错',
    title: '哨兵循环统计学生成绩',
    kind: 'code',
    prompt: '从键盘循环输入学生成绩（double 类型），输入 -1 时结束；小于 0 或大于 100 视为非法数据跳过不统计。结束后若无有效成绩输出 "无有效成绩"；否则输出有效个数、最高分、最低分及保留两位小数的平均分。',
    templateLines: [
      'while (true) {',
      '    double score = sc.nextDouble();',
      '    {{b1}} // 铁律1：先判退出 -1！',
      '    {{b2}} // 铁律2：再过滤非法值',
      '    if ({{b3}}) { // 铁律3：首个有效值初始化最值',
      '        max = min = score;',
      '    } else {',
      '        if (score > max) max = score;',
      '        if (score < min) min = score;',
      '    }',
      '    sum += score;',
      '    count++;',
      '}',
      'if ({{b4}}) { // 铁律4：防除以 0',
      '    System.out.println("无有效成绩");',
      '}',
    ],
    blanks: [
      { id: 'b1', label: '铁律1（先判退出）', answers: ['if (score == -1) break;'], placeholder: 'if (score == -1) break;' },
      { id: 'b2', label: '铁律2（再过滤非法）', answers: ['if (score < 0 || score > 100) continue;'], placeholder: 'if (score < 0 || score > 100) continue;' },
      { id: 'b3', label: '铁律3（首个有效值）', answers: ['count == 0'], placeholder: 'count == 0' },
      { id: 'b4', label: '铁律4（防除以0）', answers: ['count == 0'], placeholder: 'count == 0' },
    ],
    wordBank: ['if (score == -1) break;', 'if (score < 0 || score > 100) continue;', 'count == 0', 'sum == 0'],
    fullCode: `import java.util.Scanner;

public class ScoreStatsApp {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        double sum = 0, max = 0, min = 0;
        int count = 0;

        while (true) {
            double score = sc.nextDouble();
            if (score == -1) break;                  // 铁律1：先判退出 -1！
            if (score < 0 || score > 100) continue;  // 铁律2：再过滤非法值
            if (count == 0) {                        // 铁律3：首个有效值初始化最值
                max = min = score;
            } else {
                if (score > max) max = score;
                if (score < min) min = score;
            }
            sum += score;
            count++;
        }

        if (count == 0) {                            // 铁律4：防除以 0
            System.out.println("无有效成绩");
        } else {
            System.out.println("有效人数：" + count);
            System.out.println("最高分：" + max);
            System.out.println("最低分：" + min);
            System.out.printf("平均分：%.2f%n", sum / count);
        }
        sc.close();
    }
}`,
    rubric: [
      '先判断 score == -1 break，再判断 score < 0 || score > 100 continue（防死循环）',
      '首次有效成绩（count == 0）初始化 max = min = score',
      '循环结束后先判 count == 0 输出 "无有效成绩"（防除以 0），否则格式化输出 %.2f',
    ],
    answerText: '见下方完整参考代码与四大避坑铁律（共 8 分）。',
    explanation: '避坑点：如果把 score < 0 写在 score == -1 前面，输入 -1 会被当成非法值 continue 跳过，直接变成死循环！',
  },
];

export function getQuestionById(id) {
  return QUESTIONS.find((q) => q.id === id);
}
