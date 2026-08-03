import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  AppSettings, Task, Goal, Project, ProjectItem, WeeklyPlannerEntry, ActiveTab 
} from '../types/planner';
import { 
  defaultSettings, defaultThemeSettings, defaultTasks, defaultGoals, defaultProjects, defaultWeeklyEntries 
} from '../data/defaultPlannerData';
import { 
  auth, googleProvider, signInWithPopup, firebaseSignOut, onAuthStateChanged, User, 
  saveUserDataToFirestore, loadUserDataFromFirestore 
} from '../lib/firebase';

interface PlannerContextType {
  currentUser: User | null;
  authLoading: boolean;
  isDemoUser: boolean;
  signInWithGoogle: () => Promise<void>;
  loginAsDemo: () => void;
  logout: () => Promise<void>;
  
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  
  settings: AppSettings;
  updateSettings: (newSettings: Partial<AppSettings>) => void;
  
  tasks: Task[];
  addTask: (task: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateTask: (id: string, updated: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  toggleTaskComplete: (id: string) => void;
  
  goals: Goal[];
  addGoal: (goal: Omit<Goal, 'id' | 'checkIns'>) => void;
  updateGoal: (id: string, updated: Partial<Goal>) => void;
  deleteGoal: (id: string) => void;
  toggleGoalCheckIn: (goalId: string, dateStr: string) => void;
  
  projects: Project[];
  addProject: (project: Omit<Project, 'id' | 'items'>) => void;
  updateProject: (id: string, updated: Partial<Project>) => void;
  deleteProject: (id: string) => void;
  addProjectItem: (projectId: string, item: Omit<ProjectItem, 'id'>) => void;
  updateProjectItem: (projectId: string, itemId: string, updated: Partial<ProjectItem>) => void;
  deleteProjectItem: (projectId: string, itemId: string) => void;
  toggleProjectItemComplete: (projectId: string, itemId: string) => void;
  
  weeklyEntries: Record<string, WeeklyPlannerEntry>;
  saveWeeklyEntry: (entry: WeeklyPlannerEntry) => void;
  
  // Custom Emoji Helpers
  addCustomEmoji: (emoji: string) => void;
  deleteCustomEmoji: (emoji: string) => void;

  // Import / Export
  exportDataJSON: () => void;
  importDataJSON: (jsonString: string) => boolean;
  resetToDefaultData: () => void;

  syncStatus: 'synced' | 'syncing' | 'offline' | 'error';
}

const PlannerContext = createContext<PlannerContextType | undefined>(undefined);

const LOCAL_STORAGE_KEY = 'planner_app_data_v1';

export const PlannerProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [isDemoUser, setIsDemoUser] = useState(false);
  const [syncStatus, setSyncStatus] = useState<'synced' | 'syncing' | 'offline' | 'error'>('synced');
  
  const [activeTab, setActiveTab] = useState<ActiveTab>('todo');
  
  const [settings, setSettings] = useState<AppSettings>(() => {
    const saved = localStorage.getItem(`${LOCAL_STORAGE_KEY}_settings`);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return {
          ...defaultSettings,
          ...parsed,
          theme: { ...defaultThemeSettings, ...(parsed.theme || {}) },
          calendar: { ...defaultSettings.calendar, ...(parsed.calendar || {}) },
        };
      } catch (e) {
        return defaultSettings;
      }
    }
    return defaultSettings;
  });
  
  const [tasks, setTasks] = useState<Task[]>(() => {
    const saved = localStorage.getItem(`${LOCAL_STORAGE_KEY}_tasks`);
    return saved ? JSON.parse(saved) : defaultTasks;
  });

  const [goals, setGoals] = useState<Goal[]>(() => {
    const saved = localStorage.getItem(`${LOCAL_STORAGE_KEY}_goals`);
    return saved ? JSON.parse(saved) : defaultGoals;
  });

  const [projects, setProjects] = useState<Project[]>(() => {
    const saved = localStorage.getItem(`${LOCAL_STORAGE_KEY}_projects`);
    return saved ? JSON.parse(saved) : defaultProjects;
  });

  const [weeklyEntries, setWeeklyEntries] = useState<Record<string, WeeklyPlannerEntry>>(() => {
    const saved = localStorage.getItem(`${LOCAL_STORAGE_KEY}_weekly`);
    return saved ? JSON.parse(saved) : defaultWeeklyEntries;
  });

  // Listen to Auth State
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      setAuthLoading(false);
      if (user) {
        setIsDemoUser(false);
        setSyncStatus('syncing');
        // Fetch User Data from Firestore
        const cloudData = await loadUserDataFromFirestore(user.uid);
        if (cloudData) {
          if (cloudData.settings) {
            setSettings({
              ...defaultSettings,
              ...cloudData.settings,
              theme: { ...defaultThemeSettings, ...(cloudData.settings.theme || {}) },
              calendar: { ...defaultSettings.calendar, ...(cloudData.settings.calendar || {}) },
            });
          }
          if (cloudData.tasks) setTasks(cloudData.tasks);
          if (cloudData.goals) setGoals(cloudData.goals);
          if (cloudData.projects) setProjects(cloudData.projects);
          if (cloudData.weeklyEntries) setWeeklyEntries(cloudData.weeklyEntries);
          setSyncStatus('synced');
        } else {
          // Push initial local data to Firestore for new cloud user
          await saveUserDataToFirestore(user.uid, {
            settings,
            tasks,
            goals,
            projects,
            weeklyEntries,
          });
          setSyncStatus('synced');
        }
      } else {
        setSyncStatus('offline');
      }
    });

    return () => unsubscribe();
  }, []);

  // Sync to LocalStorage & Firestore when data changes
  useEffect(() => {
    localStorage.setItem(`${LOCAL_STORAGE_KEY}_settings`, JSON.stringify(settings));
    localStorage.setItem(`${LOCAL_STORAGE_KEY}_tasks`, JSON.stringify(tasks));
    localStorage.setItem(`${LOCAL_STORAGE_KEY}_goals`, JSON.stringify(goals));
    localStorage.setItem(`${LOCAL_STORAGE_KEY}_projects`, JSON.stringify(projects));
    localStorage.setItem(`${LOCAL_STORAGE_KEY}_weekly`, JSON.stringify(weeklyEntries));

    if (currentUser) {
      setSyncStatus('syncing');
      const timer = setTimeout(async () => {
        const success = await saveUserDataToFirestore(currentUser.uid, {
          settings,
          tasks,
          goals,
          projects,
          weeklyEntries,
        });
        setSyncStatus(success ? 'synced' : 'error');
      }, 800);

      return () => clearTimeout(timer);
    }
  }, [settings, tasks, goals, projects, weeklyEntries, currentUser]);

  // Auth Methods
  const signInWithGoogle = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error: any) {
      console.error('Google Sign-In Error:', error);
      alert(`การเข้าสู่ระบบ Google ล้มเหลว: ${error.message || 'โปรดลองอีกครั้ง'}`);
    }
  };

  const loginAsDemo = () => {
    setIsDemoUser(true);
  };

  const logout = async () => {
    if (currentUser) {
      await firebaseSignOut(auth);
    }
    setIsDemoUser(false);
  };

  // Settings
  const updateSettings = (newSettings: Partial<AppSettings>) => {
    setSettings((prev) => ({
      ...prev,
      ...newSettings,
      theme: newSettings.theme ? { ...prev.theme, ...newSettings.theme } : prev.theme,
      calendar: newSettings.calendar ? { ...prev.calendar, ...newSettings.calendar } : prev.calendar,
    }));
  };

  // Custom Emoji Helpers
  const addCustomEmoji = (emoji: string) => {
    if (!emoji || settings.emojis.includes(emoji)) return;
    updateSettings({
      emojis: [...settings.emojis, emoji],
    });
  };

  const deleteCustomEmoji = (emoji: string) => {
    updateSettings({
      emojis: settings.emojis.filter((e) => e !== emoji),
    });
  };

  // Tasks
  const addTask = (taskData: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newTask: Task = {
      ...taskData,
      id: `task-${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setTasks((prev) => [newTask, ...prev]);
  };

  const updateTask = (id: string, updated: Partial<Task>) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, ...updated, updatedAt: new Date().toISOString() } : t))
    );
  };

  const deleteTask = (id: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
  };

  const toggleTaskComplete = (id: string) => {
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id === id) {
          const newCompleted = !t.completed;
          // Find 'Done' status ID if available
          const doneStatus = settings.statuses.find(s => s.name.toLowerCase().includes('done') || s.name.includes('เสร็จ'));
          const notStartedStatus = settings.statuses.find(s => s.name.toLowerCase().includes('not') || s.name.includes('ยังไม่'));
          const newStatusId = newCompleted ? (doneStatus?.id || t.statusId) : (notStartedStatus?.id || t.statusId);
          
          return {
            ...t,
            completed: newCompleted,
            statusId: newStatusId,
            updatedAt: new Date().toISOString(),
          };
        }
        return t;
      })
    );
  };

  // Goals
  const addGoal = (goalData: Omit<Goal, 'id' | 'checkIns'>) => {
    const newGoal: Goal = {
      ...goalData,
      id: `goal-${Date.now()}`,
      checkIns: {},
    };
    setGoals((prev) => [newGoal, ...prev]);
  };

  const updateGoal = (id: string, updated: Partial<Goal>) => {
    setGoals((prev) => prev.map((g) => (g.id === id ? { ...g, ...updated } : g)));
  };

  const deleteGoal = (id: string) => {
    setGoals((prev) => prev.filter((g) => g.id !== id));
  };

  const toggleGoalCheckIn = (goalId: string, dateStr: string) => {
    setGoals((prev) =>
      prev.map((g) => {
        if (g.id === goalId) {
          const currentCheckIns = { ...g.checkIns };
          if (currentCheckIns[dateStr]) {
            delete currentCheckIns[dateStr];
          } else {
            currentCheckIns[dateStr] = true;
          }
          return { ...g, checkIns: currentCheckIns };
        }
        return g;
      })
    );
  };

  // Projects
  const addProject = (projData: Omit<Project, 'id' | 'items'>) => {
    const newProject: Project = {
      ...projData,
      id: `proj-${Date.now()}`,
      items: [],
    };
    setProjects((prev) => [newProject, ...prev]);
  };

  const updateProject = (id: string, updated: Partial<Project>) => {
    setProjects((prev) => prev.map((p) => (p.id === id ? { ...p, ...updated } : p)));
  };

  const deleteProject = (id: string) => {
    setProjects((prev) => prev.filter((p) => p.id !== id));
  };

  const addProjectItem = (projectId: string, itemData: Omit<ProjectItem, 'id'>) => {
    const newItem: ProjectItem = {
      ...itemData,
      id: `pi-${Date.now()}`,
    };
    setProjects((prev) =>
      prev.map((p) => (p.id === projectId ? { ...p, items: [...p.items, newItem] } : p))
    );
  };

  const updateProjectItem = (projectId: string, itemId: string, updated: Partial<ProjectItem>) => {
    setProjects((prev) =>
      prev.map((p) => {
        if (p.id === projectId) {
          return {
            ...p,
            items: p.items.map((item) => (item.id === itemId ? { ...item, ...updated } : item)),
          };
        }
        return p;
      })
    );
  };

  const deleteProjectItem = (projectId: string, itemId: string) => {
    setProjects((prev) =>
      prev.map((p) => {
        if (p.id === projectId) {
          return {
            ...p,
            items: p.items.filter((item) => item.id !== itemId),
          };
        }
        return p;
      })
    );
  };

  const toggleProjectItemComplete = (projectId: string, itemId: string) => {
    const doneStatus = settings.statuses.find(s => s.name.toLowerCase().includes('done') || s.name.includes('เสร็จ'));
    const notStartedStatus = settings.statuses.find(s => s.name.toLowerCase().includes('not') || s.name.includes('ยังไม่'));

    setProjects((prev) =>
      prev.map((p) => {
        if (p.id === projectId) {
          return {
            ...p,
            items: p.items.map((item) => {
              if (item.id === itemId) {
                const newCompleted = !item.completed;
                return {
                  ...item,
                  completed: newCompleted,
                  statusId: newCompleted ? (doneStatus?.id || item.statusId) : (notStartedStatus?.id || item.statusId)
                };
              }
              return item;
            }),
          };
        }
        return p;
      })
    );
  };

  // Weekly Planner
  const saveWeeklyEntry = (entry: WeeklyPlannerEntry) => {
    setWeeklyEntries((prev) => ({
      ...prev,
      [entry.date]: entry,
    }));
  };

  // Import / Export
  const exportDataJSON = () => {
    const data = {
      exportDate: new Date().toISOString(),
      settings,
      tasks,
      goals,
      projects,
      weeklyEntries,
    };
    const jsonStr = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `planner_backup_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const importDataJSON = (jsonString: string): boolean => {
    try {
      const data = JSON.parse(jsonString);
      if (data.settings) setSettings(data.settings);
      if (data.tasks) setTasks(data.tasks);
      if (data.goals) setGoals(data.goals);
      if (data.projects) setProjects(data.projects);
      if (data.weeklyEntries) setWeeklyEntries(data.weeklyEntries);
      return true;
    } catch (e) {
      console.error('Failed to parse JSON backup:', e);
      return false;
    }
  };

  const resetToDefaultData = () => {
    if (window.confirm('คุณแน่ใจหรือไม่ว่าต้องการรีเซ็ตข้อมูลทั้งหมดกลับเป็นค่าเริ่มต้น?')) {
      setSettings(defaultSettings);
      setTasks(defaultTasks);
      setGoals(defaultGoals);
      setProjects(defaultProjects);
      setWeeklyEntries(defaultWeeklyEntries);
    }
  };

  return (
    <PlannerContext.Provider
      value={{
        currentUser,
        authLoading,
        isDemoUser,
        signInWithGoogle,
        loginAsDemo,
        logout,
        activeTab,
        setActiveTab,
        settings,
        updateSettings,
        tasks,
        addTask,
        updateTask,
        deleteTask,
        toggleTaskComplete,
        goals,
        addGoal,
        updateGoal,
        deleteGoal,
        toggleGoalCheckIn,
        projects,
        addProject,
        updateProject,
        deleteProject,
        addProjectItem,
        updateProjectItem,
        deleteProjectItem,
        toggleProjectItemComplete,
        weeklyEntries,
        saveWeeklyEntry,
        addCustomEmoji,
        deleteCustomEmoji,
        exportDataJSON,
        importDataJSON,
        resetToDefaultData,
        syncStatus,
      }}
    >
      {children}
    </PlannerContext.Provider>
  );
};

export const usePlanner = () => {
  const context = useContext(PlannerContext);
  if (!context) {
    throw new Error('usePlanner must be used within a PlannerProvider');
  }
  return context;
};
