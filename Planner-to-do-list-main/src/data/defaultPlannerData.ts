import { AppSettings, Task, Goal, Project, WeeklyPlannerEntry } from '../types/planner';

export const defaultThemeSettings = {
  primaryColor: '#4F46E5', // Indigo
  secondaryColor: '#6366F1',
  accentColor: '#F59E0B',
  bgColor: '#F8FAFC',
  headerBg: '#FFFFFF',
  sidebarBg: '#FFFFFF',
  cardBgColor: '#FFFFFF',
  textColor: '#0F172A',
  borderColor: '#E2E8F0',
  
  // Stat summary cards
  totalTasksCardBg: '#F8FAFC',
  totalTasksCardText: '#0F172A',
  totalTasksCardBorder: '#E2E8F0',
  dueTodayCardBg: '#FEF3C7',
  dueTodayCardText: '#92400E',
  dueTodayCardBorder: '#FDE68A',
  completedCardBg: '#D1FAE5',
  completedCardText: '#065F46',
  completedCardBorder: '#A7F3D0',
  progressCardBg: '#EEF2FF',
  progressCardText: '#3730A3',
  progressCardBorder: '#C7D2FE',

  // View sections & cards
  todoHeaderBg: '#FFFFFF',
  calendarHeaderBg: '#FFFFFF',
  goalsHeaderBg: '#FFFFFF',
  projectsHeaderBg: '#FFFFFF',
  weeklyHeaderBg: '#FFFFFF',
  footerBg: '#FFFFFF',

  borderRadius: 'rounded-2xl' as const,
  bgImageUrl: '',
};

export const defaultSettings: AppSettings = {
  webTitle: 'Planner & To-Do List',
  sidebarSubtitle: 'Sleek Workspace',
  sidebarLogoUrl: '',
  fontFamily: 'Prompt',
  fontSize: 'md',
  dateFormat: 'AD',
  theme: defaultThemeSettings,
  calendar: {
    headerBg: '#4F46E5',
    headerTextColor: '#FFFFFF',
    borderColor: '#E2E8F0',
    textColor: '#1E293B',
    calendarBg: '#FFFFFF',
    weekHeaderBg: '#F8FAFC',
    weekHeaderTextColor: '#475569',
    cellBg: '#FFFFFF',
    cellTextColor: '#1E293B',
    selectedDayBg: '#4F46E5',
    selectedDayTextColor: '#FFFFFF',
    todayBg: '#EEF2FF',
    todayTextColor: '#4338CA',
    todayBorderColor: '#6366F1',
    goalsCheckInColorMode: 'goalTheme',
    goalsCheckInCustomColor: '#10B981',
    sources: {
      todo: true,
      projects: true,
      goals: true,
    },
  },
  categories: [
    { id: 'cat-1', name: 'Personal (ส่วนตัว)', icon: '👤', color: '#3B82F6' },
    { id: 'cat-2', name: 'Work (งาน)', icon: '💼', color: '#10B981' },
    { id: 'cat-3', name: 'Health (สุขภาพ)', icon: '🏥', color: '#EC4899' },
    { id: 'cat-4', name: 'Finance (การเงิน)', icon: '💰', color: '#F59E0B' },
    { id: 'cat-5', name: 'Education (การเรียน)', icon: '📚', color: '#8B5CF6' },
  ],
  statuses: [
    { id: 'st-1', name: 'Not Started (ยังไม่เริ่ม)', color: '#6B7280' },
    { id: 'st-2', name: 'In Progress (กำลังทำ)', color: '#3B82F6' },
    { id: 'st-3', name: 'Done (เสร็จสิ้น)', color: '#10B981' },
  ],
  priorities: [
    { id: 'pr-1', name: 'High (ด่วนมาก)', color: '#EF4444' },
    { id: 'pr-2', name: 'Medium (ปานกลาง)', color: '#F59E0B' },
    { id: 'pr-3', name: 'Low (ปกติ)', color: '#10B981' },
  ],
  emojis: [
    '📌', '📝', '🎯', '🚀', '💡', '💼', '🎓', '🏋️‍♂️', '🍎', '🎨', 
    '✈️', '🛒', '☕', '🌟', '🔑', '⏰', '📅', '📱', '🎧', '💻', 
    '🎁', '🏆', '❤️', '🧘‍♀️', '🥗', '💧', '☀️', '🌧️', '😊', '🥳'
  ],
  customPages: [
    { id: 'page-notes', title: 'สมุดบันทึกพิเศษ', icon: '📖', visible: true, content: 'ยินดีต้อนรับสู่พื้นที่บันทึกเพิ่มเติม คุณสามารถเขียนไอเดียหรือข้อความสำคัญได้ที่นี่' }
  ],
};

const getTodayStr = (offsetDays = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().split('T')[0];
};

export const defaultTasks: Task[] = [
  {
    id: 'task-1',
    title: 'ส่งรายงานสรุปยอดขายประจำไตรมาส',
    emoji: '💼',
    categoryId: 'cat-2',
    priorityId: 'pr-1',
    statusId: 'st-2',
    startDate: getTodayStr(-1),
    dueDate: getTodayStr(0),
    note: 'ต้องรวมข้อมูลยอดขายจากทีมการตลาดและฝ่ายบริการลูกค้าด้วย',
    completed: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'task-2',
    title: 'ออกกำลังกายคาดิโอ 30 นาที',
    emoji: '🏋️‍♂️',
    categoryId: 'cat-3',
    priorityId: 'pr-2',
    statusId: 'st-3',
    startDate: getTodayStr(0),
    dueDate: getTodayStr(0),
    note: 'วิ่งลู่วิ่งไฟฟ้า + ยืดกล้ามเนื้อหลังออกกำลังกาย',
    completed: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'task-3',
    title: 'ซื้อของเข้าบ้านประจำสัปดาห์',
    emoji: '🛒',
    categoryId: 'cat-1',
    priorityId: 'pr-3',
    statusId: 'st-1',
    startDate: getTodayStr(0),
    dueDate: getTodayStr(2),
    note: 'ซื้อนม ผลไม้สด ข้าวสาร และผลิตภัณฑ์ทำความสะอาด',
    completed: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'task-4',
    title: 'อ่านหนังสือคอร์สพัฒนาตนเอง Chapter 4',
    emoji: '📚',
    categoryId: 'cat-5',
    priorityId: 'pr-2',
    statusId: 'st-2',
    startDate: getTodayStr(-2),
    dueDate: getTodayStr(1),
    note: 'จดสรุป Key Takeaways ลงในสมุดบันทึก',
    completed: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
];

export const defaultGoals: Goal[] = [
  {
    id: 'goal-1',
    title: 'ดื่มน้ำวันละ 8 แก้วต่อเนื่อง 30 วัน',
    icon: '💧',
    color: '#3B82F6',
    startDate: getTodayStr(-5),
    endDate: getTodayStr(25),
    note: 'เพื่อสุขภาพที่ดี ผิวพรรณสดใส และสร้างระบบภูมิคุ้มกันที่ดี',
    checkIns: {
      [getTodayStr(-5)]: true,
      [getTodayStr(-4)]: true,
      [getTodayStr(-3)]: true,
      [getTodayStr(-2)]: true,
      [getTodayStr(-1)]: true,
      [getTodayStr(0)]: true,
    },
  },
  {
    id: 'goal-2',
    title: 'ฝึกสมาธิ/Mindfulness วันละ 10 นาที',
    icon: '🧘‍♀️',
    color: '#8B5CF6',
    startDate: getTodayStr(-2),
    endDate: getTodayStr(14),
    note: 'ฝึกควบคุมลมหายใจก่อนนอนหรือตอนเช้า',
    checkIns: {
      [getTodayStr(-2)]: true,
      [getTodayStr(-1)]: true,
      [getTodayStr(0)]: true,
    },
  }
];

export const defaultProjects: Project[] = [
  {
    id: 'proj-1',
    name: 'ปรับปรุงดีไซน์เว็บไซต์บริษัทใหม่ (Website Redesign)',
    icon: '🚀',
    color: '#6366F1',
    startDate: getTodayStr(-10),
    endDate: getTodayStr(20),
    note: 'โปรเจกต์ปรับโฉมแบรนด์ดิ้งและประสบการณ์ผู้ใช้ (UX/UI) บนระบบดิจิทัล',
    items: [
      {
        id: 'pi-1',
        title: 'ทำ Wireframe และ UI Prototype ใน Figma',
        startDate: getTodayStr(-10),
        targetDueDate: getTodayStr(-2),
        statusId: 'st-3',
        completed: true,
      },
      {
        id: 'pi-2',
        title: 'พัฒนาระบบ Front-end ด้วย React & Tailwind CSS',
        startDate: getTodayStr(-1),
        targetDueDate: getTodayStr(7),
        statusId: 'st-2',
        completed: false,
      },
      {
        id: 'pi-3',
        title: 'เชื่อมต่อ API และทดสอบระบบการส่งข้อมูลแบบ Realtime',
        startDate: getTodayStr(5),
        targetDueDate: getTodayStr(15),
        statusId: 'st-1',
        completed: false,
      },
    ],
  },
];

export const defaultWeeklyEntries: Record<string, WeeklyPlannerEntry> = {
  [getTodayStr(0)]: {
    date: getTodayStr(0),
    mood: { emoji: '😊', label: 'มีความสุข (Happy)' },
    weather: { emoji: '☀️', label: 'แดดจัด (Sunny)' },
    waterGlasses: 6,
    meals: {
      breakfast: 'โจ๊กหมูใส่ไข่ + กาแฟดำ',
      lunch: 'ข้าวอกไก่ผัดพริกไทยดำ + สลัดผัก',
      dinner: 'สเต็กปลาแซลมอนย่าง',
      snack: 'แอปเปิ้ลเขียว 1 ลูก',
    },
    note: 'วันนี้ทำงานสำเร็จไปหลายรายการ รู้สึกมีพลังและสดชื่นมาก ได้ออกกำลังกายช่วงเย็น!',
    photos: [],
  },
};
