// ============================================================================
// 考前必背专题：5 大编程题万能骨架（3 套原书黄金模板 + 2 套高频拓展模板）
// 支持精读模式 + 关键挖空默写检查模式
// ============================================================================

export const CODING_TEMPLATES = [
  {
    id: 'tpl-01',
    num: '模板 01',
    title: '类封装 + 对象数组遍历找最值',
    source: '《复习宝典》核心模板',
    usage: '定义学生/图书/商品类，创建对象数组，遍历求最高分、平均分或条件筛选',
    checklist: [
      '成员变量全部加 private，对外提供 getter 方法',
      '构造方法与类名完全同名，绝不写 void',
      '打擂台初始擂主必须是 arr[0]（不能用 null 或 0）',
      '比较条件用 arr[i].getScore() > maxStu.getScore()'
    ],
    code: `class Student {
    private String name;
    private double score;
    public Student(String name, double score) { // 1. 带参构造
        this.name = name;
        this.score = score;
    }
    public double getScore() { return score; }  // 2. getter 取值
    public void show() { System.out.println(name + " : " + score); }
}

public class StudentMaxApp {
    public static void main(String[] args) {
        Student[] arr = {                       // 3. 创建对象数组
            new Student("张三", 88.5),
            new Student("李四", 95.0),
            new Student("王五", 79.0)
        };
        Student maxStu = arr[0];                // 4. 打擂台找最值
        for (int i = 1; i < arr.length; i++) {
            if (arr[i].getScore() > maxStu.getScore()) {
                maxStu = arr[i];
            }
        }
        maxStu.show();                          // 5. 输出结果
    }
}`,
    blanks: [
      { target: 'private String name;', answer: 'private String name;', hint: '私有封装姓名属性' },
      { target: 'this.name = name;', answer: 'this.name = name;', hint: 'this 区分重名参数' },
      { target: 'Student maxStu = arr[0];', answer: 'Student maxStu = arr[0];', hint: 'arr[0] 站上擂台' },
      { target: 'arr[i].getScore() > maxStu.getScore()', answer: 'arr[i].getScore() > maxStu.getScore()', hint: '通过 getter 比较分数' }
    ]
  },
  {
    id: 'tpl-02',
    num: '模板 02',
    title: '抽象类 + 接口 + 父类数组多态遍历',
    source: '《复习宝典》核心模板',
    usage: '定义抽象父类与行为接口，多个子类继承实现，用父类数组多态循环调用',
    checklist: [
      '抽象方法没有 {} 方法体，以分号结尾',
      '类必须先 extends 抽象类，后 implements 接口',
      '实现接口方法必须加 public，否则权限降级编译报错',
      '父类数组 Shape[] 装子类对象，循环调 s.area() 触发动态绑定'
    ],
    code: `abstract class Shape { abstract double area(); }  // 1. 抽象父类+抽象方法
interface Printable { void printInfo(); }         // 2. 接口默认 public abstract

class Circle extends Shape implements Printable { // 3. 先 extends 后 implements
    private double r;
    public Circle(double r) { this.r = r; }
    double area() { return Math.PI * r * r; }
    public void printInfo() { System.out.printf("圆面积: %.2f%n", area()); } // 4. 接口实现必加 public
}

class Rectangle extends Shape implements Printable {
    private double w, h;
    public Rectangle(double w, double h) { this.w = w; this.h = h; }
    double area() { return w * h; }
    public void printInfo() { System.out.printf("矩形面积: %.2f%n", area()); }
}

public class ShapePolyApp {
    public static void main(String[] args) {
        Shape[] shapes = { new Circle(2.0), new Rectangle(3.0, 4.0) }; // 5. 父类数组装子类对象
        for (Shape s : shapes) {
            System.out.printf("面积 = %.2f%n", s.area()); // 6. 多态动态绑定
        }
    }
}`,
    blanks: [
      { target: 'abstract double area();', answer: 'abstract double area();', hint: '抽象方法声明（无方法体）' },
      { target: 'extends Shape implements Printable', answer: 'extends Shape implements Printable', hint: '先继承后实现' },
      { target: 'public void printInfo()', answer: 'public void printInfo()', hint: '实现接口方法必加 public' },
      { target: 'Shape[] shapes = { new Circle(2.0), new Rectangle(3.0, 4.0) };', answer: 'Shape[] shapes = { new Circle(2.0), new Rectangle(3.0, 4.0) };', hint: '父类数组装子类对象' }
    ]
  },
  {
    id: 'tpl-03',
    num: '模板 03',
    title: '键盘循环读取 + BufferedWriter 写文件 + 安全关流',
    source: '《复习宝典》核心模板',
    usage: '控制台循环输入记录，遇 quit 退出，逐行写入文本文件并在 finally 安全关流',
    checklist: [
      '别忘导包 import java.io.*; 和 import java.util.Scanner;',
      '退出判断用 "quit".equalsIgnoreCase(line) 避免空指针与大小写差异',
      '每写完一行调用 bw.newLine() 跨平台换行',
      'finally 块内先判 bw != null 再 try { bw.close(); }'
    ],
    code: `import java.io.*;
import java.util.Scanner;

public class ScoreWriterApp {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        BufferedWriter bw = null;
        try {
            bw = new BufferedWriter(new FileWriter("scores.txt")); // 1. 开流
            while (true) {
                String line = sc.nextLine();
                if ("quit".equalsIgnoreCase(line)) break;          // 2. 退出
                bw.write(line);                                    // 3. 写行
                bw.newLine();                                      // 4. 换行
            }
            System.out.println("写入完成！");
        } catch (IOException e) {
            System.out.println("写入出错: " + e.getMessage());
        } finally {                                                // 5. 关流
            try { if (bw != null) bw.close(); } catch (IOException e) {}
        }
    }
}`,
    blanks: [
      { target: 'new BufferedWriter(new FileWriter("scores.txt"))', answer: 'new BufferedWriter(new FileWriter("scores.txt"))', hint: '包装字符缓冲输出流' },
      { target: '"quit".equalsIgnoreCase(line)', answer: '"quit".equalsIgnoreCase(line)', hint: '忽略大小写判断 quit' },
      { target: 'bw.newLine();', answer: 'bw.newLine();', hint: '写入换行符' },
      { target: 'if (bw != null) bw.close();', answer: 'if (bw != null) bw.close();', hint: '非空安全关流' }
    ]
  },
  {
    id: 'tpl-04',
    num: '模板 04',
    title: '【新增】自定义受检异常 + 合法性校验闭环',
    source: '手绘批注版 + 编程题 3 提炼',
    usage: '自定义业务异常类（成绩/年龄/楼层非法），方法内 throw、方法头 throws、main 中 try-catch',
    checklist: [
      '继承 Exception 才是受检异常（必须处理）',
      '构造方法内调 super(msg) 保存错误信息',
      '方法头用 throws + 异常类名；方法体用 throw new + 异常对象',
      'catch 中通过 e.getMessage() 取出提示文字'
    ],
    code: `class InvalidScoreException extends Exception {   // 1. 继承受检异常父类
    public InvalidScoreException(String msg) {
        super(msg);                                 // 2. 把提示交给父类保存
    }
}

public class ScoreCheckApp {
    static void checkScore(double score) throws InvalidScoreException { // 3. 方法头声明 throws
        if (score < 0 || score > 100) {
            throw new InvalidScoreException("非法成绩: " + score);       // 4. 方法体手动 throw
        }
        System.out.println("成绩合法: " + score);
    }

    public static void main(String[] args) {
        try {
            checkScore(92.0);
            checkScore(120.0);
        } catch (InvalidScoreException e) {         // 5. 捕获并打印异常信息
            System.out.println("捕获异常: " + e.getMessage());
        }
    }
}`,
    blanks: [
      { target: 'extends Exception', answer: 'extends Exception', hint: '继承受检异常父类' },
      { target: 'super(msg);', answer: 'super(msg);', hint: '交给父类构造方法保存' },
      { target: 'throws InvalidScoreException', answer: 'throws InvalidScoreException', hint: '方法头声明抛出' },
      { target: 'throw new InvalidScoreException("非法成绩: " + score);', answer: 'throw new InvalidScoreException("非法成绩: " + score);', hint: '方法体手动抛异常对象' }
    ]
  },
  {
    id: 'tpl-05',
    num: '模板 05',
    title: '【新增】Runnable 多线程并发 + synchronized 互斥锁',
    source: '第八章拓展必背模板',
    usage: '编写两个及以上并发窗口共享资源（卖票/银行取款），防止线程安全问题',
    checklist: [
      '优先 implements Runnable，避免单继承限制且便于共享成员变量',
      '对共享变量判断与修改放进 synchronized (this) 同步块',
      'Thread.sleep(...) 必须捕获 InterruptedException',
      '启动线程必须调用 t.start()，绝不能写 t.run()'
    ],
    code: `class TicketWindow implements Runnable {            // 1. 实现 Runnable 共享余票
    private int tickets = 10;

    @Override
    public void run() {
        while (true) {
            synchronized (this) {                   // 2. 加锁防止超卖/重票
                if (tickets <= 0) break;
                System.out.println(Thread.currentThread().getName() + " 售出第 " + tickets-- + " 张");
            }
            try { Thread.sleep(20); } catch (InterruptedException e) {} // 3. 休眠须捕获中断异常
        }
    }
}

public class TicketApp {
    public static void main(String[] args) {
        TicketWindow task = new TicketWindow();     // 4. 多个线程共用同一个任务对象
        new Thread(task, "窗口1").start();          // 5. 必须调 start() 启动线程
        new Thread(task, "窗口2").start();
    }
}`,
    blanks: [
      { target: 'implements Runnable', answer: 'implements Runnable', hint: '实现 Runnable 接口' },
      { target: 'synchronized (this)', answer: 'synchronized (this)', hint: '加互斥同步锁' },
      { target: 'InterruptedException', answer: 'InterruptedException', hint: '休眠被中断抛出的受检异常' },
      { target: 'new Thread(task, "窗口1").start();', answer: 'new Thread(task, "窗口1").start();', hint: '用 start() 启动新线程' }
    ]
  }
];
