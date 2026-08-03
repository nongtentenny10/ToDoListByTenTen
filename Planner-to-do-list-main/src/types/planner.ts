export interface Category {
  id: string;
  name: string;
  icon: string;
  color: string;
}

export interface Status {
  id: string;
  name: string;
  color: string;
}

export interface Priority {
  id: string;
  name: string;
  color: string;
}

export interface Task {
  id: string;
  title: string;
  emoji: string;
  color?: string;
  categoryId: string;
  priorityId: string;
  statusId: string;
  startDate: string;
  dueDate: string;
  note: string;
  completed: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Goal {
  id: string;
  title: string;
  icon: string;
  color: string;
  startDate: string;
  endDate: string;
  note: string;
  checkIns: Record<string, boolean>; // e.g. { "2026-08-02": true }
}

export interface ProjectItem {
  id: string;
  title: string;
  startDate: string;
  targetDueDate: string;
  statusId: string;
  completed: boolean;
}

export interface Project {
  id: string;
  name: string;
  icon: string;
  color: string;
  startDate: string;
  endDate: string;
  note: string;
  items: ProjectItem[];
}

export interface WeeklyPlannerEntry {
  date: string; // "YYYY-MM-DD"
  mood: {
    emoji: string;
    label: string;
  };
  weather: {
    emoji: string;
    label: string;
  };
  waterGlasses: number;
  meals: {
    breakfast: string;
    lunch: string;
    dinner: string;
    snack: string;
  };
  note: string;
  photos: string[];
}

export interface CalendarSettings {
  headerBg: string;
  headerTextColor?: string;
  borderColor: string;
  textColor: string;
  calendarBg: string;
  weekHeaderBg?: string;
  weekHeaderTextColor?: string;
  cellBg: string;
  cellTextColor?: string;
  selectedDayBg?: string;
  selectedDayTextColor?: string;
  todayBg: string;
  todayTextColor?: string;
  todayBorderColor?: string;
  goalsCheckInColorMode?: 'goalTheme' | 'custom';
  goalsCheckInCustomColor?: string;
  sources: {
    todo: boolean;
    projects: boolean;
    goals: boolean;
  };
}

export interface ThemeSettings {
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  bgColor: string;             // Page overall background
  headerBg: string;            // Header bar background
  sidebarBg: string;           // Sidebar background
  cardBgColor: string;         // Main view content card background
  textColor: string;
  borderColor: string;
  
  // Stat summary cards custom colors
  totalTasksCardBg: string;
  totalTasksCardText: string;
  totalTasksCardBorder?: string;
  dueTodayCardBg: string;
  dueTodayCardText: string;
  dueTodayCardBorder?: string;
  completedCardBg: string;
  completedCardText: string;
  completedCardBorder?: string;
  progressCardBg: string;
  progressCardText: string;
  progressCardBorder?: string;

  // View sections & cards custom colors
  todoHeaderBg: string;
  calendarHeaderBg: string;
  goalsHeaderBg: string;
  projectsHeaderBg: string;
  weeklyHeaderBg: string;
  footerBg: string;

  borderRadius: 'rounded-lg' | 'rounded-xl' | 'rounded-2xl' | 'rounded-3xl';
  bgImageUrl: string;
}

export type CustomPageType = 'notes' | 'todo' | 'vocabulary';

export interface CustomTodoItem {
  id: string;
  text: string;
  completed: boolean;
  createdAt?: string;
}

export interface VocabItem {
  id: string;
  word: string;
  meaning: string;
  category?: string;
  example?: string;
  learned?: boolean;
  createdAt?: string;
}

export interface CustomMenuPage {
  id: string;
  title: string;
  icon: string;
  visible: boolean;
  type?: CustomPageType;
  content?: string;
  todoItems?: CustomTodoItem[];
  vocabItems?: VocabItem[];
}

export interface AppSettings {
  webTitle: string;
  sidebarSubtitle?: string;
  sidebarLogoUrl?: string;
  fontFamily: 'Prompt' | 'Kanit' | 'Sarabun' | 'Inter' | 'Chakra Petch';
  fontSize: 'sm' | 'md' | 'lg';
  dateFormat: 'AD' | 'BE';
  theme: ThemeSettings;
  calendar: CalendarSettings;
  categories: Category[];
  statuses: Status[];
  priorities: Priority[];
  emojis: string[];
  customPages: CustomMenuPage[];
}

export type ActiveTab = 'todo' | 'calendar' | 'goals' | 'projects' | 'weekly' | 'settings' | string;
