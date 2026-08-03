import React from 'react';
import { PlannerProvider, usePlanner } from './context/PlannerContext';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { TodoView } from './components/views/TodoView';
import { CalendarView } from './components/views/CalendarView';
import { GoalsView } from './components/views/GoalsView';
import { ProjectsView } from './components/views/ProjectsView';
import { WeeklyPlannerView } from './components/views/WeeklyPlannerView';
import { SettingsView } from './components/views/SettingsView';
import { CustomPageView } from './components/views/CustomPageView';

const AppContent: React.FC = () => {
  const { activeTab, settings, tasks, projects, syncStatus } = usePlanner();

  // Calculate high-level stats for top header stat bar
  const totalTasks = tasks.length;
  const todayStr = new Date().toISOString().split('T')[0];
  const dueTodayTasks = tasks.filter((t) => t.dueDate === todayStr).length;
  const completedTasks = tasks.filter((t) => t.completed).length;
  const progressPercent = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
  const highPriorityCount = tasks.filter((t) => !t.completed && t.priorityId?.includes('high')).length;

  // Apply font family dynamically
  const fontStyle = {
    fontFamily: `${settings.fontFamily}, sans-serif`,
  };

  // Custom page renderer if activeTab is a custom menu page
  const customPage = settings.customPages?.find((p) => p.id === activeTab);

  return (
    <div
      style={{
        ...fontStyle,
        backgroundColor: settings.theme.bgColor || '#f8fafc',
        color: settings.theme.textColor || '#0f172a',
      }}
      className="min-h-screen font-sans transition-colors duration-300 flex flex-col justify-between"
    >
      <div>
        {/* Optional Custom Background Image Overlay */}
        {settings.theme.bgImageUrl && (
          <div
            className="fixed inset-0 z-0 bg-cover bg-center opacity-10 pointer-events-none"
            style={{ backgroundImage: `url(${settings.theme.bgImageUrl})` }}
          ></div>
        )}

        {/* Top Header Bar */}
        <Header />

        {/* Header Stat Bar (Fully Customizable Colors) */}
        <div className="max-w-7xl mx-auto px-3 sm:px-6 pt-5">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
            {/* Total Tasks */}
            <div
              style={{
                backgroundColor: settings.theme.totalTasksCardBg || '#F8FAFC',
                color: settings.theme.totalTasksCardText || '#0F172A',
                borderColor: `${settings.theme.borderColor || '#E2E8F0'}80`,
              }}
              className="p-4 rounded-2xl border shadow-xs transition-colors"
            >
              <p className="text-[11px] uppercase font-bold tracking-wider mb-1 opacity-70">Total Tasks</p>
              <p className="text-2xl font-black">{totalTasks}</p>
            </div>

            {/* Due Today */}
            <div
              style={{
                backgroundColor: settings.theme.dueTodayCardBg || '#FEF3C7',
                color: settings.theme.dueTodayCardText || '#92400E',
                borderColor: `${settings.theme.borderColor || '#E2E8F0'}80`,
              }}
              className="p-4 rounded-2xl border shadow-xs transition-colors"
            >
              <p className="text-[11px] uppercase font-bold tracking-wider mb-1 opacity-70">Due Today</p>
              <div className="flex items-center gap-2">
                <p className="text-2xl font-black">{dueTodayTasks}</p>
                {dueTodayTasks > 0 && (
                  <span className="text-[10px] bg-white/40 px-2 py-0.5 rounded-md font-bold">
                    Urgent
                  </span>
                )}
              </div>
            </div>

            {/* Completed */}
            <div
              style={{
                backgroundColor: settings.theme.completedCardBg || '#D1FAE5',
                color: settings.theme.completedCardText || '#065F46',
                borderColor: `${settings.theme.borderColor || '#E2E8F0'}80`,
              }}
              className="p-4 rounded-2xl border shadow-xs transition-colors"
            >
              <p className="text-[11px] uppercase font-bold tracking-wider mb-1 opacity-70">Completed</p>
              <p className="text-2xl font-black">{completedTasks}</p>
            </div>

            {/* Progress */}
            <div
              style={{
                backgroundColor: settings.theme.progressCardBg || '#EEF2FF',
                color: settings.theme.progressCardText || '#3730A3',
                borderColor: `${settings.theme.borderColor || '#E2E8F0'}80`,
              }}
              className="p-4 rounded-2xl border shadow-xs transition-colors"
            >
              <p className="text-[11px] uppercase font-bold tracking-wider mb-1 opacity-70">Progress</p>
              <div className="flex items-center gap-3">
                <p className="text-2xl font-black">{progressPercent}%</p>
                <div className="flex-1 h-2 bg-black/10 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{ width: `${progressPercent}%`, backgroundColor: settings.theme.primaryColor || '#4F46E5' }}
                  ></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Main Container Layout */}
        <div className="max-w-7xl w-full mx-auto p-3 sm:p-6 flex flex-col md:flex-row gap-6 relative z-10">
          {/* Navigation Sidebar */}
          <Sidebar />

          {/* Dynamic Main View Area */}
          <main
            style={{
              backgroundColor: settings.theme.cardBgColor || '#FFFFFF',
              borderColor: settings.theme.borderColor || '#E2E8F0',
            }}
            className={`flex-1 min-w-0 p-4 sm:p-6 ${settings.theme.borderRadius || 'rounded-3xl'} border shadow-sm transition-colors`}
          >
            {activeTab === 'todo' && <TodoView />}
            {activeTab === 'calendar' && <CalendarView />}
            {activeTab === 'goals' && <GoalsView />}
            {activeTab === 'projects' && <ProjectsView />}
            {activeTab === 'weekly' && <WeeklyPlannerView />}
            {activeTab === 'settings' && <SettingsView />}

            {/* Custom Page View */}
            {customPage && <CustomPageView page={customPage} />}
          </main>
        </div>
      </div>

      {/* Bottom Mini-Calendar & Status Strip Footer */}
      <footer
        style={{
          backgroundColor: settings.theme.footerBg || '#FFFFFF',
          borderColor: settings.theme.borderColor || '#E2E8F0',
        }}
        className="border-t px-6 py-4 mt-8 transition-colors"
      >
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs font-medium text-slate-500">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 bg-red-500 rounded-full inline-block"></span>
              <span>High Priority Tasks ({highPriorityCount})</span>
            </div>
            <div className="flex items-center gap-2">
              <span
                style={{ backgroundColor: settings.theme.primaryColor || '#4F46E5' }}
                className="w-2.5 h-2.5 rounded-full inline-block"
              ></span>
              <span>Active Projects ({projects.length})</span>
            </div>
          </div>
          <p className="text-slate-400 italic">
            Cloud Sync Status:{' '}
            <strong style={{ color: settings.theme.primaryColor || '#4F46E5' }} className="not-italic">
              {syncStatus.toUpperCase()}
            </strong>{' '}
            ({settings.webTitle || 'Planner Pro'})
          </p>
        </div>
      </footer>
    </div>
  );
};

export default function App() {
  return (
    <PlannerProvider>
      <AppContent />
    </PlannerProvider>
  );
}

