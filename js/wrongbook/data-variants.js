// 33 道同考点变式巩固题（对应 q01–q33，换类名/数字/陷阱，防止死背答案）

export const VARIANTS = {
  q01: {
    title: '【变式】基本类型值传递 vs 数组引用传递',
    prompt: '阅读下列变式程序，写出完整的输出结果：',
    code: `public class ReadVariant1 {
    static void boost(int x, int[] box) {
        x *= 3;
        box[1] -= 4;
        System.out.println("inside: x=" + x + ", box[1]=" + box[1]);
    }
    public static void main(String[] args) {
        int x = 4;
        int[] data = {10, 25, 30};
        boost(x, data);
        System.out.println("after: x=" + x + ", data[1]=" + data[1]);
    }
}`,
    fields: [
      { id: 'f1', label: '第一行 inside: x =', answers: ['12'], placeholder: '填数字' },
      { id: 'f2', label: '第一行 inside: box[1] =', answers: ['21'], placeholder: '填数字' },
      { id: 'f3', label: '第二行 after: x =', answers: ['4'], placeholder: '填数字' },
      { id: 'f4', label: '第二行 after: data[1] =', answers: ['21'], placeholder: '填数字' },
    ],
    answerText: '第一行 inside: x=12, box[1]=21 ；第二行 after: x=4, data[1]=21',
    explanation: 'x=4 按值传递，方法内翻 3 倍变为 12 不影响 main 中的 x=4；数组传地址，修改 box[1] 同步修改堆中 data[1] 为 21。',
  },
  q02: {
    title: '【变式】常量池字面量 vs new String 判等',
    prompt: '执行下列代码段后，输出的结果是（ ）。',
    code: `String a = "java";
String b = "java";
String c = new String("java");
System.out.println((a == b) + " " + (a == c) + " " + a.equals(c));`,
    options: [
      { key: 'A', text: 'true false true' },
      { key: 'B', text: 'false false true' },
      { key: 'C', text: 'true true true' },
      { key: 'D', text: 'false true false' },
    ],
    answer: 'A',
    answerText: 'A',
    explanation: '字面量 a 与 b 共用常量池同一地址（a == b 为 true）；c 用 new 分配了堆中新地址（a == c 为 false）；equals 比较内容为 true。',
  },
  q03: {
    title: '【变式】Arrays.sort 字符串字典序排序',
    prompt: '执行下列代码段后，输出的结果是（ ）。',
    code: `String[] kw = {"void", "byte", "try", "char"};
java.util.Arrays.sort(kw);
System.out.println(kw[0] + " " + kw[kw.length - 1]);`,
    options: [
      { key: 'A', text: 'try void' },
      { key: 'B', text: 'byte void' },
      { key: 'C', text: 'byte char' },
      { key: 'D', text: 'char void' },
    ],
    answer: 'B',
    answerText: 'B',
    explanation: '按首字母字典序排完为 {"byte", "char", "try", "void"}，首尾元素分别是 byte 和 void。',
  },
  q04: {
    title: '【变式】基本类型、后缀与引用类型',
    prompt: '关于 Java 基本数据类型与引用数据类型，下列说法正确的有（ ）。',
    options: [
      { key: 'A', text: 'Java 的 8 种基本数据类型不包含 String' },
      { key: 'B', text: 'long big = 10000000000L; 超出 int 范围的整数字面量需加 L/l 后缀' },
      { key: 'C', text: 'double d = 2.5; float f = d; 可以自动类型转换不报错' },
      { key: 'D', text: '接口、数组和枚举都属于引用数据类型' },
      { key: 'E', text: 'boolean 对应的包装类是 Boolean，位于 java.lang 包中' },
    ],
    answer: ['A', 'B', 'D', 'E'],
    answerText: 'ABDE',
    explanation: 'C 错：double 精度高于 float，不能自动转换，必须强制类型转换 (float) d。',
  },
  q05: {
    title: '【变式】成员变量默认初始化判断',
    prompt: '类体中声明但未显式赋值的 int count; 成员变量，创建对象后直接打印不会报错，输出为 0。（ ）',
    answer: 'T',
    answerText: '√（正确）',
    explanation: '注意审题！这次问的是“类体中的成员变量”，成员变量有默认值 0，只有方法体里的局部变量才没有默认值。',
  },
  q06: {
    title: '【变式】默认（包访问）权限范围',
    prompt: '类的成员不写任何访问修饰符（默认权限）时，以下哪些类可以访问它（ ）。',
    options: [
      { key: 'A', text: '仅本类内部' },
      { key: 'B', text: '本类以及同一包中的类' },
      { key: 'C', text: '本类、同一包中的类以及不同包的子类' },
      { key: 'D', text: '任意包中的任何类' },
    ],
    answer: 'B',
    answerText: 'B',
    explanation: '默认权限（package-private）仅限本类和同包访问；不同包的子类需要 protected 才能访问。',
  },
  q07: {
    title: '【变式】重载与重写综合辨析',
    prompt: '关于方法重载与方法重写，下列说法正确的有（ ）。',
    options: [
      { key: 'A', text: 'void f(int a, String b) 与 void f(String b, int a) 构成合法重载' },
      { key: 'B', text: '子类将父类 protected void show() 重写为默认权限 void show() 是合法的' },
      { key: 'C', text: '被 final 修饰的方法不能被子类重写' },
      { key: 'D', text: 'int calc(int x) 与 double calc(int x) 仅返回值不同，不能构成重载且编译报错' },
      { key: 'E', text: '子类可以重写父类的 static 方法以实现运行时多态' },
    ],
    answer: ['A', 'C', 'D'],
    answerText: 'ACD',
    explanation: 'B 错：protected 降级为默认权限编译报错；E 错：static 方法不可重写。',
  },
  q08: {
    title: '【变式】static 与 final 关键字规则',
    prompt: '关于 static 和 final 关键字，下列说法正确的有（ ）。',
    options: [
      { key: 'A', text: '普通实例方法中可以直接访问本类的 static 变量和 static 方法' },
      { key: 'B', text: '静态方法中可以使用 super 调用父类的实例方法' },
      { key: 'C', text: '被 final 修饰的基本类型变量赋值后不能再修改其值' },
      { key: 'D', text: '静态变量随类加载分配，所有对象共享同一份内存' },
      { key: 'E', text: 'final abstract class Base {} 是合法的类定义' },
    ],
    answer: ['A', 'C', 'D'],
    answerText: 'ACD',
    explanation: 'B 错：静态方法中严禁使用 this 和 super；E 错：final 与 abstract 互斥。',
  },
  q09: {
    title: '【变式】顶层类不允许使用的修饰符',
    prompt: '在 Java 中，下列哪个修饰符【不能】用于修饰顶层类，但可用于修饰内部类（ ）。',
    options: [
      { key: 'A', text: 'public' },
      { key: 'B', text: 'final' },
      { key: 'C', text: 'abstract' },
      { key: 'D', text: 'static' },
    ],
    answer: 'D',
    answerText: 'D',
    explanation: '顶层类只允许 public、默认、abstract、final；static 不能修饰顶层类。',
  },
  q10: {
    title: '【变式】构造方法规则多选',
    prompt: '关于 Java 构造方法，下列说法正确的有（ ）。',
    options: [
      { key: 'A', text: '如果类没有显式写任何构造方法，编译器会自动提供一个无参构造方法' },
      { key: 'B', text: '一旦定义了有参构造方法，编译器就不再自动提供默认无参构造方法' },
      { key: 'C', text: '在子类构造方法中使用 super(...) 必须写在第一行' },
      { key: 'D', text: '构造方法前面可以加上 void 表示没有返回值' },
      { key: 'E', text: '子类会自动继承父类的全部构造方法' },
    ],
    answer: ['A', 'B', 'C'],
    answerText: 'ABC',
    explanation: 'D 错：加上 void 就变成了普通方法；E 错：构造方法永不可继承。',
  },
  q11: {
    title: '【变式】接口多继承语法反向判断',
    prompt: '声明 interface FlySwim extends Flyable, Swimmable {} 会导致编译错误，因为 extends 后面只能写一个父接口。（ ）',
    answer: 'F',
    answerText: '×（错误）',
    explanation: '接口与接口之间支持 extends 多继承，该声明完全合法，不会报错！',
  },
  q12: {
    title: '【变式】抽象类与接口区别默背自查',
    prompt: '请不看教材，默写出抽象类与接口在“继承/实现、构造方法、成员变量、成员方法、设计语义”五个维度的区别：',
    rubric: [
      '继承与实现：单继承抽象类 vs 多实现接口（接口间可多继承）',
      '构造方法：抽象类有构造方法（super 调用） vs 接口无构造方法',
      '成员变量：抽象类权限任意普通变量 vs 接口默认 public static final 常量且必初始化',
      '成员方法：抽象类可含普通+抽象方法 vs 接口默认 public abstract（JDK8+ 有 default/static）',
      '设计语义：抽象类 is-a 模板 vs 接口 can-do 行为规范',
    ],
    answerText: '对照 5 项踩分清单核对，全部答出即满分。',
    explanation: '这道 5 分简答题押题命中率极高，务必背熟 5 句话。',
  },
  q13: {
    title: '【变式】实现 PayStrategy 接口填空',
    prompt: '请将下列接口实现与多态实例化代码补充完整：',
    templateLines: [
      'interface PayStrategy {',
      '    void pay(double amount);',
      '}',
      'class CardPay {{b1}} PayStrategy {',
      '    @Override',
      '    {{b2}} void pay(double amount) {',
      '        System.out.println("刷卡支付：" + amount);',
      '    }',
      '}',
      'PayStrategy ps = {{b3}};',
    ],
    blanks: [
      { id: 'b1', label: '(1)', answers: ['implements'], placeholder: '关键字' },
      { id: 'b2', label: '(2)', answers: ['public'], placeholder: '必写权限' },
      { id: 'b3', label: '(3)', answers: ['new CardPay()'], placeholder: '实例化' },
    ],
    wordBank: ['implements', 'extends', 'public', 'new CardPay()', 'new PayStrategy()'],
    answerText: '(1) implements   (2) public   (3) new CardPay()',
    explanation: '类实现接口用 implements，重写接口方法必须显式加 public，接口不能直接 new。',
  },
  q14: {
    title: '【变式】抽象方法合法声明识别',
    prompt: '下列语句中，在抽象类内能够合法声明抽象方法的是（ ）。',
    options: [
      { key: 'A', text: 'public abstract static void run();' },
      { key: 'B', text: 'protected abstract int compute(int n);' },
      { key: 'C', text: 'public abstract final void show();' },
      { key: 'D', text: 'public abstract double getVal() { return 0; }' },
    ],
    answer: 'B',
    answerText: 'B',
    explanation: 'abstract 不能与 private / static / final 共存，也不能带 {} 方法体；protected abstract 是合法的！',
  },
  q15: {
    title: '【变式】向下转型调用子类特有方法判断',
    prompt: '已知 class Car extends Vehicle 且 Car 新增了方法 openTrunk()。对于 Vehicle v = new Car();，执行 ((Car) v).openTrunk(); 可以编译通过并正常运行。（ ）',
    answer: 'T',
    answerText: '√（正确）',
    explanation: 'v 实际指向 Car 实例，经过向下强转 (Car) v 后即可合法调用子类特有方法。',
  },
  q16: {
    title: '【变式】多态动态绑定与属性无多态性（Instrument / Piano）',
    prompt: '阅读下列程序，写出输出并判断注释行的编译结果：',
    code: `class Instrument {
    String kind = "Base";
    void play() { System.out.println("Instrument"); }
}
class Piano extends Instrument {
    String kind = "Keys";
    @Override void play() { System.out.println("Piano"); }
    void pedal() { System.out.println("Pedal"); }
}
public class MusicTest {
    public static void main(String[] args) {
        Instrument ins = new Piano();
        System.out.println(ins.kind);
        ins.play();
        // ins.pedal();
    }
}`,
    fields: [
      { id: 'f1', label: '第一行 ins.kind 输出：', answers: ['Base'], placeholder: 'Base 或 Keys' },
      { id: 'f2', label: '第二行 ins.play() 输出：', answers: ['Piano'], placeholder: 'Instrument 或 Piano' },
    ],
    extraChoice: {
      label: '取消 ins.pedal(); 注释能否编译通过：',
      options: [
        { key: 'A', text: '不能编译通过：声明类型 Instrument 中没有 pedal() 方法' },
        { key: 'B', text: '能编译通过，输出 Pedal' },
      ],
      answer: 'A',
    },
    answerText: '输出 Base 和 Piano；ins.pedal() 不能编译通过。',
    explanation: '属性看左边（Base），方法编译看左运行看右（Piano），子类特有方法不强转直接编译报错。',
  },
  q17: {
    title: '【变式】抽象类继承、接口实现与实例化改错（Machine / Robot）',
    prompt: '下列程序存在 3 处编译错误，请选择每处的正确修改：',
    codeLines: [
      'abstract class Machine { abstract void work(); }',
      'interface Chargeable { void charge(); }',
      'class Robot implements Chargeable extends Machine {',
      '    void work() { System.out.println("工作中"); }',
      '    void charge() { System.out.println("充电中"); }',
      '}',
      'public class RobotTest {',
      '    public static void main(String[] args) {',
      '        Machine m = new Machine();',
      '        m.work();',
      '    }',
      '}',
    ],
    bugs: [
      {
        label: '第 1 处错误（第 3 行）：',
        options: [
          'class Robot extends Machine implements Chargeable {',
          'class Robot extends Chargeable implements Machine {',
          'class Robot implements Machine, Chargeable {',
        ],
        answer: 0,
      },
      {
        label: '第 2 处错误（第 5 行）：',
        options: [
          'private void charge() { System.out.println("充电中"); }',
          'public void charge() { System.out.println("充电中"); }',
          'default void charge() { System.out.println("充电中"); }',
        ],
        answer: 1,
      },
      {
        label: '第 3 处错误（第 9 行）：',
        options: [
          'Machine m = new Chargeable();',
          'Machine m = new Robot();',
          'Robot m = new Machine();',
        ],
        answer: 1,
      },
    ],
    answerText: '① extends Machine implements Chargeable ；② public void charge() ；③ Machine m = new Robot();',
    explanation: '三处经典连环坑：先 extends 后 implements；接口重写必加 public；抽象类不可 new。',
  },
  q18: {
    title: '【变式】抽象类 + 接口 + 多态数组遍历（Employee / BonusEligible）',
    prompt: '补全抽象类 Employee、接口 BonusEligible 及 Engineer 子类与多态数组遍历的 5 处核心代码：',
    templateLines: [
      'abstract class Employee { {{b1}} }',
      'interface BonusEligible { void grantBonus(); }',
      'class Engineer {{b2}} {',
      '    @Override double salary() { return 12000; }',
      '    @Override {{b3}} void grantBonus() { System.out.println("发放奖金"); }',
      '}',
      '// main 遍历 Employee[] list:',
      'for (Employee e : list) {',
      '    System.out.println(e.salary());',
      '    if ({{b4}}) { {{b5}}; }',
      '}',
    ],
    blanks: [
      { id: 'b1', label: '抽象方法', answers: ['abstract double salary();'], placeholder: 'abstract double salary();' },
      { id: 'b2', label: '继承实现', answers: ['extends Employee implements BonusEligible'], placeholder: '先 extends 后 implements' },
      { id: 'b3', label: '接口权限', answers: ['public'], placeholder: 'public' },
      { id: 'b4', label: '类型判断', answers: ['e instanceof BonusEligible'], placeholder: 'e instanceof BonusEligible' },
      { id: 'b5', label: '强转调用', answers: ['((BonusEligible) e).grantBonus()', '((BonusEligible)e).grantBonus()'], placeholder: '((BonusEligible) e).grantBonus()' },
    ],
    wordBank: ['abstract double salary();', 'extends Employee implements BonusEligible', 'public', 'e instanceof BonusEligible', '((BonusEligible) e).grantBonus()'],
    fullCode: `abstract class Employee { abstract double salary(); }
interface BonusEligible { void grantBonus(); }
class Engineer extends Employee implements BonusEligible {
    @Override double salary() { return 12000; }
    @Override public void grantBonus() { System.out.println("发放奖金"); }
}
public class EmpPolyApp {
    public static void main(String[] args) {
        Employee[] list = { new Engineer() };
        for (Employee e : list) {
            System.out.println(e.salary());
            if (e instanceof BonusEligible) {
                ((BonusEligible) e).grantBonus();
            }
        }
    }
}`,
    rubric: [
      '抽象方法定义正确',
      '先 extends 后 implements 且接口方法加 public',
      'instanceof + 向下转型调用接口方法',
    ],
    answerText: 'abstract double salary(); / extends Employee implements BonusEligible / public / e instanceof BonusEligible / ((BonusEligible) e).grantBonus()',
    explanation: '完全复刻卷二八.2 综合编程题的核心骨架。',
  },
  q19: {
    title: '【变式】Throwable 异常体系多选',
    prompt: '关于 Java 异常体系与处理规则，下列说法正确的有（ ）。',
    options: [
      { key: 'A', text: 'Throwable 有两个直接子类：Error 和 Exception' },
      { key: 'B', text: 'RuntimeException 及其子类属于非受检异常（可不强制捕获）' },
      { key: 'C', text: 'try 块后面可以既没有 catch 也没有 finally' },
      { key: 'D', text: '存在继承关系的多个 catch 块，子类异常必须写在父类异常之前' },
      { key: 'E', text: 'finally 块中的代码在异常未捕获向外抛出前仍会执行' },
    ],
    answer: ['A', 'B', 'D', 'E'],
    answerText: 'ABDE',
    explanation: 'C 错：try 块不能单独存在，必须搭配至少一个 catch 或 finally。',
  },
  q20: {
    title: '【变式】嵌套 try-catch-finally（内层成功捕获变体）',
    prompt: '注意这次 boom() 抛出的是 ArithmeticException！写出程序依次打印的 5 个字母：',
    code: `public class DropVariant {
    public static void main(String[] args) {
        try {
            step();
            System.out.println("M");
        } catch (Exception e) {
            System.out.println("A");
        } finally {
            System.out.println("B");
        }
    }
    static void step() {
        try {
            boom();
            System.out.println("C");
        } catch (ArithmeticException e) {
            System.out.println("D");
        } finally {
            System.out.println("E");
        }
        System.out.println("F");
    }
    static void boom() { throw new ArithmeticException(); }
}`,
    fields: [
      { id: 'f1', label: '第 1 行：', answers: ['D'], placeholder: '字母' },
      { id: 'f2', label: '第 2 行：', answers: ['E'], placeholder: '字母' },
      { id: 'f3', label: '第 3 行：', answers: ['F'], placeholder: '字母' },
      { id: 'f4', label: '第 4 行：', answers: ['M'], placeholder: '字母' },
      { id: 'f5', label: '第 5 行：', answers: ['B'], placeholder: '字母' },
    ],
    answerText: '依次输出 D、E、F、M、B',
    explanation: '内层 catch(ArithmeticException) 成功捕获异常输出 D → 执行内层 finally 输出 E → 异常已消化，继续正常执行 F 和 M → 不进外层 catch A → 执行外层 finally 输出 B！',
  },
  q21: {
    title: '【变式】throw new 与 EOFException / IOException 顺序改错',
    prompt: '下列程序存在 2 处编译错误，请选择正确的修改方式：',
    codeLines: [
      'import java.io.*;',
      'public class IoCatchFix {',
      '    static void verify(int v) {',
      '        if (v < 0) { throw IllegalArgumentException; }',
      '    }',
      '    public static void main(String[] args) {',
      '        try { throw new EOFException(); }',
      '        catch (IOException e) { System.out.println("IO"); }',
      '        catch (EOFException e) { System.out.println("EOF"); }',
      '    }',
      '}',
    ],
    bugs: [
      {
        label: '第 1 处错误（第 4 行）：',
        options: [
          'if (v < 0) { throw new IllegalArgumentException("不能为负"); }',
          'if (v < 0) { throws IllegalArgumentException; }',
          'if (v < 0) { new throw IllegalArgumentException(); }',
        ],
        answer: 0,
      },
      {
        label: '第 2 处错误（第 8–9 行）：',
        options: [
          '保持不变，IOException 在前更通用',
          '将 catch (EOFException e) 移到 catch (IOException e) 之前',
          '删掉 catch (IOException e)',
        ],
        answer: 1,
      },
    ],
    answerText: '① throw new IllegalArgumentException(...) ；② catch (EOFException e) 移到 catch (IOException e) 之前。',
    explanation: 'throw 必须抛出对象实例；EOFException 是 IOException 的子类，必须先捕子类再捕父类。',
  },
  q22: {
    title: '【变式】自定义受检异常：年龄校验 InvalidAgeException',
    prompt: '补全自定义受检异常 InvalidAgeException 与年龄校验（0~150 合法）模板：',
    templateLines: [
      'class InvalidAgeException {{b1}} {',
      '    public InvalidAgeException(String msg) { {{b2}}; }',
      '}',
      'public class AgeCheckApp {',
      '    public static void checkAge(int age) {{b3}} {',
      '        if (age < 0 || age > 150) {',
      '            {{b4}}("非法年龄：" + age);',
      '        }',
      '    }',
      '    public static void main(String[] args) {',
      '        try { checkAge(-5); }',
      '        catch (InvalidAgeException e) { System.out.println({{b5}}); }',
      '        finally { System.out.println("结束"); }',
      '    }',
      '}',
    ],
    blanks: [
      { id: 'b1', label: '继承受检', answers: ['extends Exception'], placeholder: 'extends Exception' },
      { id: 'b2', label: '父类构造', answers: ['super(msg)'], placeholder: 'super(msg)' },
      { id: 'b3', label: '方法头声明', answers: ['throws InvalidAgeException'], placeholder: 'throws ...' },
      { id: 'b4', label: '方法内抛出', answers: ['throw new InvalidAgeException'], placeholder: 'throw new ...' },
      { id: 'b5', label: '读取信息', answers: ['e.getMessage()'], placeholder: 'e.getMessage()' },
    ],
    wordBank: ['extends Exception', 'super(msg)', 'throws InvalidAgeException', 'throw new InvalidAgeException', 'e.getMessage()'],
    fullCode: `class InvalidAgeException extends Exception {
    public InvalidAgeException(String msg) { super(msg); }
}
public class AgeCheckApp {
    public static void checkAge(int age) throws InvalidAgeException {
        if (age < 0 || age > 150) {
            throw new InvalidAgeException("非法年龄：" + age);
        }
        System.out.println("年龄合法：" + age);
    }
    public static void main(String[] args) {
        try { checkAge(-5); }
        catch (InvalidAgeException e) { System.out.println(e.getMessage()); }
        finally { System.out.println("结束"); }
    }
}`,
    rubric: ['继承 Exception 与 super(msg)', 'throws 与 throw new', 'try-catch-finally 与 e.getMessage()'],
    answerText: 'extends Exception / super(msg) / throws InvalidAgeException / throw new InvalidAgeException / e.getMessage()',
    explanation: '自定义受检异常通用考场模板，换题干不换骨架。',
  },
  q23: {
    title: '【变式】JPanel 默认布局判断',
    prompt: 'JPanel 和 Panel 容器的默认布局管理器是 FlowLayout，而 JFrame 默认是 BorderLayout。（ ）',
    answer: 'T',
    answerText: '√（正确）',
    explanation: '窗口（Frame/JFrame/Dialog）默认 BorderLayout；面板（Panel/JPanel/Applet）默认 FlowLayout。',
  },
  q24: {
    title: '【变式】按钮点击 JButton 监听接口',
    prompt: '在 Swing 中，单击按钮（JButton）或在文本框中按回车时，要捕获该动作事件应实现的监听接口是（ ）。',
    options: [
      { key: 'A', text: 'ActionListener' },
      { key: 'B', text: 'ItemListener' },
      { key: 'C', text: 'WindowListener' },
      { key: 'D', text: 'KeyListener' },
    ],
    answer: 'A',
    answerText: 'A',
    explanation: '区分清楚：按钮/文本框回车 → ActionListener；复选框/单选框/下拉框选项改变 → ItemListener。',
  },
  q25: {
    title: '【变式】HashMap 与 Hashtable 反向辨析',
    prompt: '关于 Java 集合框架，下列说法正确的有（ ）。',
    options: [
      { key: 'A', text: 'HashMap 允许一个 null 键和多个 null 值' },
      { key: 'B', text: 'Hashtable 存入 null 键或 null 值会抛出 NullPointerException' },
      { key: 'C', text: 'Map 集合中键（Key）唯一，值（Value）可以重复' },
      { key: 'D', text: 'HashMap 是线程安全的，而 Hashtable 是非线程安全的' },
      { key: 'E', text: 'TreeSet 不允许保存重复元素且会按自然顺序或比较器排序' },
    ],
    answer: ['A', 'B', 'C', 'E'],
    answerText: 'ABCE',
    explanation: 'D 把线程安全性说反了：Hashtable 线程安全，HashMap 非线程安全。',
  },
  q26: {
    title: '【变式】多线程与 run()/start() 辨析',
    prompt: '关于 Java 多线程，下列说法正确的有（ ）。',
    options: [
      { key: 'A', text: '类已经继承了其他父类时，应优先通过 implements Runnable 创建线程任务' },
      { key: 'B', text: '直接调用线程对象的 run() 方法不会开启新线程，只是普通方法调用' },
      { key: 'C', text: 'synchronized 可用于保证多线程访问共享数据时的同步互斥' },
      { key: 'D', text: '死亡状态的线程可以再次调用 start() 复活运行' },
    ],
    answer: ['A', 'B', 'C'],
    answerText: 'ABC',
    explanation: 'D 错：死亡线程不可再次 start()，否则抛出 IllegalThreadStateException。',
  },
  q27: {
    title: '【变式】start() 进入就绪态表述判断',
    prompt: '调用线程的 start() 方法后，该线程会进入就绪（Runnable）状态，等待操作系统/JVM 线程调度器分配 CPU 时间片后再执行 run()。（ ）',
    answer: 'T',
    answerText: '√（正确）',
    explanation: '该表述准确无误，选 √。',
  },
  q28: {
    title: '【变式】Runnable 启动子线程改错（DownloadTask）',
    prompt: '下列代码存在 2 处编译错误，请选择每处的正确修改：',
    codeLines: [
      'class DownloadTask implements Runnable {',
      '    void run() { System.out.println("开始下载"); }',
      '}',
      'public class Downloader {',
      '    public static void main(String[] args) {',
      '        Runnable job = new DownloadTask();',
      '        job.start();',
      '    }',
      '}',
    ],
    bugs: [
      {
        label: '第 1 处错误（第 2 行）：',
        options: [
          'public void run() { System.out.println("开始下载"); }',
          'private void run() { System.out.println("开始下载"); }',
          'void run() throws Exception { System.out.println("开始下载"); }',
        ],
        answer: 0,
      },
      {
        label: '第 2 处错误（第 7 行）：',
        options: [
          'job.run();',
          'new Thread(job).start();',
          'new Runnable(job).start();',
        ],
        answer: 1,
      },
    ],
    answerText: '① public void run() ；② new Thread(job).start();',
    explanation: 'Runnable 接口重写 run() 必加 public，启动子线程必须 new Thread(job).start()。',
  },
  q29: {
    title: '【变式】BufferedReader 读取 config.txt',
    prompt: '使用 try-with-resources 按行读取 config.txt（注意变量名为 reader 和 row）：',
    templateLines: [
      'try (BufferedReader reader = new BufferedReader({{b1}})) {',
      '    String row;',
      '    while ({{b2}}) {',
      '        System.out.println(row);',
      '    }',
      '}',
    ],
    blanks: [
      { id: 'b1', label: '(1)', answers: ['new FileReader("config.txt")'], placeholder: '文件字符流' },
      { id: 'b2', label: '(2)', answers: ['(row = reader.readLine()) != null', '(row=reader.readLine())!=null'], placeholder: '判空循环条件' },
    ],
    wordBank: ['new FileReader("config.txt")', '(row = reader.readLine()) != null', '(row = reader.readLine()) != -1'],
    answerText: '(1) new FileReader("config.txt")   (2) (row = reader.readLine()) != null',
    explanation: '注意审清变量名是 row 与 reader，字符行流末尾判断仍是 != null。',
  },
  q30: {
    title: '【变式】文件 I/O 五铁律排坑多选',
    prompt: '关于 Java 文件 I/O 流，下列说法正确的有（注意其中 1 项被篡改！）（ ）。',
    options: [
      { key: 'A', text: 'FileInputStream.read() 读到末尾返回 -1' },
      { key: 'B', text: 'BufferedReader.readLine() 读到末尾返回 -1' },
      { key: 'C', text: 'BufferedWriter 写完后调用 close() 会自动刷新缓冲区' },
      { key: 'D', text: 'EOFException 是 IOException 的子类，捕获时必须写在 IOException 之前' },
      { key: 'E', text: 'java.nio.file.Files.readAllLines(...) 可一次性将文本按行读入 List<String>' },
    ],
    answer: ['A', 'C', 'D', 'E'],
    answerText: 'ACDE（B 错！）',
    explanation: 'B 是典型陷阱：BufferedReader.readLine() 末尾返回 null，不是 -1！',
  },
  q31: {
    title: '【变式】DataInputStream 读 double 与字节流复制',
    prompt: '已知写入顺序为 dos.writeDouble(9.5); dos.writeUTF("ok");，补全下列代码片段：',
    templateLines: [
      'double score = {{b1}};',
      'String msg = dis.readUTF();',
      '',
      '// 逐字节复制（流名为 in 和 out，变量名为 b）',
      'int b;',
      'while ({{b2}}) { out.write(b); }',
    ],
    blanks: [
      { id: 'b1', label: '(1)', answers: ['dis.readDouble()'], placeholder: '读取 double' },
      { id: 'b2', label: '(2)', answers: ['(b = in.read()) != -1', '(b=in.read())!=-1'], placeholder: '字节流判 -1' },
    ],
    wordBank: ['dis.readDouble()', 'dis.readInt()', '(b = in.read()) != -1', '(b = in.read()) != null'],
    answerText: '(1) dis.readDouble()   (2) (b = in.read()) != -1',
    explanation: 'writeDouble 对应 readDouble()；字节流 read() 末尾判断永远是 != -1。',
  },
  q32: {
    title: '【变式】键盘循环写入 diary.txt',
    prompt: '从键盘循环读取每行文本写入 diary.txt，输入 "exit"（忽略大小写）退出并在 finally 安全关流，补全 5 处核心骨架：',
    templateLines: [
      'Scanner sc = new Scanner(System.in);',
      '{{b1}}',
      'try {',
      '    bw = {{b2}};',
      '    while (true) {',
      '        String s = sc.nextLine();',
      '        if ({{b3}}) break;',
      '        bw.write(s);',
      '        {{b4}}',
      '    }',
      '} catch (IOException e) { System.out.println(e.getMessage()); }',
      'finally { try { {{b5}} } catch (IOException e) {} sc.close(); }',
    ],
    blanks: [
      { id: 'b1', label: 'try 外声明', answers: ['BufferedWriter bw = null;'], placeholder: 'BufferedWriter bw = null;' },
      { id: 'b2', label: '包装写流', answers: ['new BufferedWriter(new FileWriter("diary.txt"))'], placeholder: 'diary.txt' },
      { id: 'b3', label: '退出条件', answers: ['"exit".equalsIgnoreCase(s)', 's.equalsIgnoreCase("exit")'], placeholder: '忽略大小写判 exit' },
      { id: 'b4', label: '换行', answers: ['bw.newLine();'], placeholder: 'bw.newLine();' },
      { id: 'b5', label: '判空关流', answers: ['if (bw != null) bw.close();', 'if(bw!=null)bw.close();'], placeholder: 'if (bw != null) bw.close();' },
    ],
    wordBank: ['BufferedWriter bw = null;', 'new BufferedWriter(new FileWriter("diary.txt"))', '"exit".equalsIgnoreCase(s)', 'bw.newLine();', 'if (bw != null) bw.close();'],
    fullCode: `import java.io.*;
import java.util.Scanner;
public class DiaryWriterApp {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        BufferedWriter bw = null;
        try {
            bw = new BufferedWriter(new FileWriter("diary.txt"));
            while (true) {
                String s = sc.nextLine();
                if ("exit".equalsIgnoreCase(s)) break;
                bw.write(s);
                bw.newLine();
            }
        } catch (IOException e) {
            System.out.println("写入失败：" + e.getMessage());
        } finally {
            try { if (bw != null) bw.close(); } catch (IOException e) {}
            sc.close();
        }
    }
}`,
    rubric: ['try 外声明 bw = null', 'BufferedWriter 包装 FileWriter', 'equalsIgnoreCase + write/newLine', 'finally 判空关流'],
    answerText: 'BufferedWriter bw = null; / new BufferedWriter(new FileWriter("diary.txt")) / "exit".equalsIgnoreCase(s) / bw.newLine(); / if (bw != null) bw.close();',
    explanation: '同款写文件模板，只改文件名与退出词，考场默写毫无压力。',
  },
  q33: {
    title: '【变式】哨兵循环统计温度（-999 退出，合法范围 -50~60）',
    prompt: '循环输入温度 double t，输入 -999 结束，超出 -50~60 视为非法值跳过；若无有效温度输出 "无有效数据"，补全四道铁律：',
    templateLines: [
      'while (true) {',
      '    double t = sc.nextDouble();',
      '    {{b1}} // 先判哨兵退出！',
      '    {{b2}} // 再过滤非法区间',
      '    if ({{b3}}) { max = min = t; }',
      '    else { if (t > max) max = t; if (t < min) min = t; }',
      '    sum += t; count++;',
      '}',
      'if ({{b4}}) System.out.println("无有效数据");',
    ],
    blanks: [
      { id: 'b1', label: '先判退出', answers: ['if (t == -999) break;'], placeholder: 'if (t == -999) break;' },
      { id: 'b2', label: '过滤非法', answers: ['if (t < -50 || t > 60) continue;'], placeholder: 'if (t < -50 || t > 60) continue;' },
      { id: 'b3', label: '首值初始化', answers: ['count == 0'], placeholder: 'count == 0' },
      { id: 'b4', label: '防除以0', answers: ['count == 0'], placeholder: 'count == 0' },
    ],
    wordBank: ['if (t == -999) break;', 'if (t < -50 || t > 60) continue;', 'count == 0'],
    fullCode: `import java.util.Scanner;
public class TempStatsApp {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        double sum = 0, max = 0, min = 0;
        int count = 0;
        while (true) {
            double t = sc.nextDouble();
            if (t == -999) break;
            if (t < -50 || t > 60) continue;
            if (count == 0) max = min = t;
            else { if (t > max) max = t; if (t < min) min = t; }
            sum += t;
            count++;
        }
        if (count == 0) System.out.println("无有效数据");
        else System.out.printf("个数=%d, 最高=%.1f, 最低=%.1f, 均值=%.2f%n", count, max, min, sum / count);
        sc.close();
    }
}`,
    rubric: ['先判 -999 退出，再判 <-50 || >60 跳过', '首个有效值 count == 0 初始化 max/min', '结束判 count == 0 防除以 0'],
    answerText: 'if (t == -999) break; / if (t < -50 || t > 60) continue; / count == 0 / count == 0',
    explanation: '-999 落在合法区间外（<-50），如果先过滤非法值就会把 -999 continue 跳过导致死循环！',
  },
};
