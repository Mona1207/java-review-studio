// 6 Core Modules & Exam Cheat-Sheet Metadata from 山西大学《Java程序设计》三套押题卷个人错题本

export const MODULES = [
  {
    id: 'M1',
    name: '一、基础语法与 String',
    short: '基础语法与 String',
    priority: 'easy',
    priorityLabel: '易错',
    weakness: '值传递、String 判等、局部变量默认值',
    coords: '卷一 四.1；卷二 一.7；卷三 一.4、二.1、三.3',
  },
  {
    id: 'M2',
    name: '二、OOP 修饰符与构造',
    short: 'OOP 修饰符与构造',
    priority: 'must',
    priorityLabel: '必考',
    weakness: 'protected、static/this、重载、构造不继承',
    coords: '卷一 一.7、二.2、二.3；卷二 一.5；卷三 二.2',
  },
  {
    id: 'M3',
    name: '三、抽象类、接口与多态',
    short: '抽象类、接口与多态',
    priority: 'high',
    priorityLabel: '高危复错',
    weakness: '接口漏 public、多态看左看右、抽象类禁 new',
    coords: '卷一 三.6、五.1、七.2；卷二 一.6、八.2；卷三 三.5、四.1、六.1',
  },
  {
    id: 'M4',
    name: '四、异常处理机制',
    short: '异常处理机制',
    priority: 'must',
    priorityLabel: '必考',
    weakness: 'Throwable 根类、嵌套传播、throw new、自定义异常',
    coords: '卷一 二.4；卷二 四.2、六.2；卷三 八.1',
  },
  {
    id: 'M5',
    name: '五、集合、多线程与 Swing',
    short: '集合、多线程与 Swing',
    priority: 'easy',
    priorityLabel: '易错',
    weakness: 'HashMap/Hashtable、Runnable 启动、默认布局',
    coords: '卷二 三.10；卷三 一.10、二.3、二.4、三.8、六.2',
  },
  {
    id: 'M6',
    name: '六、文件 I/O 与循环编程',
    short: '文件 I/O 与循环编程',
    priority: 'high',
    priorityLabel: '高危复错',
    weakness: '字节流 -1 / 字符流 null、BufferedWriter、哨兵循环',
    coords: '卷一 八.2；卷二 七.2；卷三 二.5、七.2、八.2',
  },
];

export const PAPERS = [
  { id: 0, label: '全部试卷' },
  { id: 1, label: '卷一' },
  { id: 2, label: '卷二' },
  { id: 3, label: '卷三' },
];

export const TOP3_RULES = [
  {
    title: '实现接口方法必加 public',
    where: '卷一七.2、卷二八.2、卷三六.1 / 六.2 连考 4 次',
    detail: '接口方法默认 public abstract，实现类重写时权限不能降级，漏写 public 会降级为默认包权限直接编译报错。',
  },
  {
    title: '多态口诀：编译看左、运行看右；属性全看左',
    where: '卷二八.2、卷三三.5 / 四.1',
    detail: '成员方法编译看左边声明类型、运行看右边实际对象；成员变量无多态性，编译运行都看左边；调用子类或接口特有方法必须先向下强转。',
  },
  {
    title: 'I/O 末尾判断：字节流 -1 / 字符行流 null',
    where: '卷二七.2、卷三二.5 / 七.2',
    detail: '字节输入流 fis.read() 读到文件末尾返回 -1；缓冲字符流 br.readLine() 读到文件末尾返回 null；写文件缓冲流必须 flush() 或 close()。',
  },
];

export function getModuleById(id) {
  return MODULES.find((m) => m.id === id);
}
