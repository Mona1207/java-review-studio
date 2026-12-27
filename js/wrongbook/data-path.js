// 6 Duolingo-Style Units & Stepping-Stone Lessons covering all 33 original questions + 33 variants

export const PATH_UNITS = [
  {
    id: 'U1',
    moduleId: 'M1',
    unitNum: 1,
    title: 'Unit 1 · 基础语法与 String',
    subtitle: '值传递、String 判等、字典序排序与局部变量规则',
    color: '#00B8A9',
    shadow: '#008F83',
    lessons: [
      { id: 'u1-l1', title: '值传递与 String 判等', icon: '★', bank: 'original', qIds: ['q01', 'q02', 'q03'], offset: 'offset-center' },
      { id: 'u1-l2', title: '基本类型与局部变量', icon: '⚡', bank: 'original', qIds: ['q04', 'q05'], offset: 'offset-mid-l' },
      { id: 'u1-v1', title: 'Unit 1 变式巩固宝箱', icon: '🏆', bank: 'variant', qIds: ['q01', 'q02', 'q03', 'q04', 'q05'], offset: 'offset-left', isChest: true },
    ],
  },
  {
    id: 'U2',
    moduleId: 'M2',
    unitNum: 2,
    title: 'Unit 2 · OOP 修饰符与构造',
    subtitle: 'protected 权限、static/this 禁区、重载重写与构造不继承',
    color: '#1CB0F6',
    shadow: '#1899D6',
    lessons: [
      { id: 'u2-l1', title: '权限范围与重载重写', icon: '🔑', bank: 'original', qIds: ['q06', 'q07', 'q08'], offset: 'offset-mid-l' },
      { id: 'u2-l2', title: '顶层类与构造方法', icon: '🧱', bank: 'original', qIds: ['q09', 'q10'], offset: 'offset-center' },
      { id: 'u2-v1', title: 'Unit 2 变式巩固宝箱', icon: '🏆', bank: 'variant', qIds: ['q06', 'q07', 'q08', 'q09', 'q10'], offset: 'offset-mid-r', isChest: true },
    ],
  },
  {
    id: 'U3',
    moduleId: 'M3',
    unitNum: 3,
    title: 'Unit 3 · 抽象类、接口与多态（高危）',
    subtitle: '接口必加 public、多态编译看左运行看右、抽象类禁 new',
    color: '#FF4B4B',
    shadow: '#EA2B2B',
    lessons: [
      { id: 'u3-l1', title: '抽象类与接口核心区别', icon: '🔥', bank: 'original', qIds: ['q11', 'q12', 'q13'], offset: 'offset-right' },
      { id: 'u3-l2', title: '多态动态绑定与属性规则', icon: '🪞', bank: 'original', qIds: ['q14', 'q15', 'q16'], offset: 'offset-mid-r' },
      { id: 'u3-l3', title: '接口改错与多态编程大题', icon: '💻', bank: 'original', qIds: ['q17', 'q18'], offset: 'offset-center' },
      { id: 'u3-v1', title: 'Unit 3 高危变式总攻', icon: '🏆', bank: 'variant', qIds: ['q11', 'q12', 'q13', 'q14', 'q15', 'q16', 'q17', 'q18'], offset: 'offset-mid-l', isChest: true },
    ],
  },
  {
    id: 'U4',
    moduleId: 'M4',
    unitNum: 4,
    title: 'Unit 4 · 异常处理机制',
    subtitle: 'Throwable 根类、嵌套传播、throw new 与自定义受检异常',
    color: '#FF9600',
    shadow: '#E07B00',
    lessons: [
      { id: 'u4-l1', title: 'Throwable 与嵌套传播', icon: '⚠', bank: 'original', qIds: ['q19', 'q20'], offset: 'offset-left' },
      { id: 'u4-l2', title: '改错排序与自定义异常', icon: '🛠', bank: 'original', qIds: ['q21', 'q22'], offset: 'offset-mid-l' },
      { id: 'u4-v1', title: 'Unit 4 变式巩固宝箱', icon: '🏆', bank: 'variant', qIds: ['q19', 'q20', 'q21', 'q22'], offset: 'offset-center', isChest: true },
    ],
  },
  {
    id: 'U5',
    moduleId: 'M5',
    unitNum: 5,
    title: 'Unit 5 · 集合、多线程与 Swing',
    subtitle: 'HashMap/Hashtable、Runnable 两大坑与默认布局监听',
    color: '#58CC02',
    shadow: '#46A302',
    lessons: [
      { id: 'u5-l1', title: 'Swing 布局监听与集合', icon: '🎛', bank: 'original', qIds: ['q23', 'q24', 'q25'], offset: 'offset-mid-r' },
      { id: 'u5-l2', title: '多线程与 Runnable 改错', icon: '⚙', bank: 'original', qIds: ['q26', 'q27', 'q28'], offset: 'offset-right' },
      { id: 'u5-v1', title: 'Unit 5 变式巩固宝箱', icon: '🏆', bank: 'variant', qIds: ['q23', 'q24', 'q25', 'q26', 'q27', 'q28'], offset: 'offset-mid-r', isChest: true },
    ],
  },
  {
    id: 'U6',
    moduleId: 'M6',
    unitNum: 6,
    title: 'Unit 6 · 文件 I/O 与循环编程（高危）',
    subtitle: '字节流 -1 / 字符行流 null、BufferedWriter 与哨兵循环',
    color: '#E5A400',
    shadow: '#C48A00',
    lessons: [
      { id: 'u6-l1', title: '字符流 null 与字节流 -1', icon: '📂', bank: 'original', qIds: ['q29', 'q30', 'q31'], offset: 'offset-center' },
      { id: 'u6-l2', title: '写文件骨架与哨兵循环', icon: '⌨', bank: 'original', qIds: ['q32', 'q33'], offset: 'offset-mid-l' },
      { id: 'u6-v1', title: 'Unit 6 高危变式终极考', icon: '👑', bank: 'variant', qIds: ['q29', 'q30', 'q31', 'q32', 'q33'], offset: 'offset-center', isChest: true },
    ],
  },
];

export function getAllLessons() {
  return PATH_UNITS.flatMap((u) => u.lessons.map((l) => ({ ...l, unit: u })));
}
