import React, { useState, useRef } from 'react';
import { 
  CheckSquare, Calendar, Target, FolderKanban, BookOpen, Settings, LayoutGrid, LogOut,
  Upload, Edit3, Check, X, Camera, Image as ImageIcon, Trash2
} from 'lucide-react';
import { usePlanner } from '../context/PlannerContext';
import { ActiveTab } from '../types/planner';

export const Sidebar: React.FC = () => {
  const { 
    activeTab, setActiveTab, settings, updateSettings, tasks, goals, projects, 
    currentUser, logout, isDemoUser 
  } = usePlanner();

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Subtitle inline edit state
  const [isEditingSubtitle, setIsEditingSubtitle] = useState(false);
  const [subtitleInput, setSubtitleInput] = useState(settings.sidebarSubtitle || 'Sleek Workspace');

  // Handle Logo Upload
  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        alert('กรุณาเลือกรูปภาพขนาดไม่เกิน 2MB');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        updateSettings({ sidebarLogoUrl: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveLogo = (e: React.MouseEvent) => {
    e.stopPropagation();
    updateSettings({ sidebarLogoUrl: '' });
  };

  const handleSaveSubtitle = () => {
    updateSettings({ sidebarSubtitle: subtitleInput.trim() || 'Sleek Workspace' });
    setIsEditingSubtitle(false);
  };

  // Compute pending count badges
  const pendingTasks = tasks.filter((t) => !t.completed).length;
  const activeProjects = projects.length;
  const activeGoals = goals.length;

  const mainTabs = [
    {
      id: 'todo',
      label: 'สิ่งที่ต้องทำ (To-Do)',
      icon: CheckSquare,
      badge: pendingTasks > 0 ? pendingTasks : null,
      badgeColor: 'bg-indigo-100 text-indigo-700',
    },
    {
      id: 'calendar',
      label: 'ปฏิทิน (Calendar)',
      icon: Calendar,
      badge: null,
      badgeColor: '',
    },
    {
      id: 'goals',
      label: 'เป้าหมาย (Goals)',
      icon: Target,
      badge: activeGoals > 0 ? activeGoals : null,
      badgeColor: 'bg-emerald-100 text-emerald-700',
    },
    {
      id: 'projects',
      label: 'โปรเจกต์ (Projects)',
      icon: FolderKanban,
      badge: activeProjects > 0 ? activeProjects : null,
      badgeColor: 'bg-amber-100 text-amber-700',
    },
    {
      id: 'weekly',
      label: 'Weekly Planner',
      icon: BookOpen,
      badge: null,
      badgeColor: '',
    },
    {
      id: 'settings',
      label: 'การตั้งค่า (Settings)',
      icon: Settings,
      badge: null,
      badgeColor: '',
    },
  ];

  return (
    <aside
      style={{
        backgroundColor: settings.theme.sidebarBg || '#FFFFFF',
        borderColor: `${settings.theme.borderColor || '#E2E8F0'}80`,
      }}
      className={`w-full md:w-64 border ${settings.theme.borderRadius || 'rounded-3xl'} p-5 flex flex-col justify-between gap-6 shadow-sm transition-colors`}
    >
      {/* Brand & Navigation */}
      <div className="space-y-6">
        {/* Hidden File Input for Logo Upload */}
        <input 
          type="file" 
          ref={fileInputRef} 
          onChange={handleLogoUpload} 
          accept="image/*" 
          className="hidden" 
        />

        {/* Sidebar Brand Header */}
        <div className="flex items-center gap-3 pb-2 border-b border-slate-100 group">
          {/* Logo Box with Hover Upload Overlay */}
          <div
            onClick={() => fileInputRef.current?.click()}
            title="คลิกเพื่ออัปโหลดโลโก้ใหม่"
            className="relative w-10 h-10 rounded-xl cursor-pointer overflow-hidden shadow-md shrink-0 transition-transform hover:scale-105 group/logo"
          >
            {settings.sidebarLogoUrl ? (
              <img 
                src={settings.sidebarLogoUrl} 
                alt="Logo" 
                className="w-full h-full object-cover rounded-xl"
              />
            ) : (
              <div
                style={{ backgroundColor: settings.theme.primaryColor || '#4F46E5' }}
                className="w-full h-full rounded-xl flex items-center justify-center text-white text-lg font-extrabold"
              >
                {settings.webTitle ? settings.webTitle.charAt(0).toUpperCase() : 'P'}
              </div>
            )}

            {/* Hover Camera Icon Overlay */}
            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover/logo:opacity-100 transition-opacity flex items-center justify-center text-white">
              <Camera className="w-4 h-4" />
            </div>

            {/* Remove Logo Quick Button */}
            {settings.sidebarLogoUrl && (
              <button
                type="button"
                onClick={handleRemoveLogo}
                title="ลบโลโก้และใช้รูปตั้งต้น"
                className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full p-0.5 opacity-0 group-hover/logo:opacity-100 transition-opacity shadow-xs hover:bg-red-600"
              >
                <X className="w-2.5 h-2.5" />
              </button>
            )}
          </div>

          {/* Title & Editable Subtitle */}
          <div className="overflow-hidden flex-1 min-w-0">
            <span className="text-lg font-bold tracking-tight text-slate-900 block truncate">
              {settings.webTitle || 'Planner Pro'}
            </span>

            {isEditingSubtitle ? (
              <div className="flex items-center gap-1 mt-0.5">
                <input
                  type="text"
                  value={subtitleInput}
                  onChange={(e) => setSubtitleInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSaveSubtitle()}
                  autoFocus
                  className="w-full px-1.5 py-0.5 text-[10px] border border-indigo-400 rounded bg-indigo-50/50 font-medium text-slate-800 focus:outline-none"
                  placeholder="เช่น Sleek Workspace"
                />
                <button
                  type="button"
                  onClick={handleSaveSubtitle}
                  className="p-1 bg-indigo-600 text-white rounded hover:bg-indigo-700 text-xs shrink-0"
                  title="บันทึก"
                >
                  <Check className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  onClick={() => setIsEditingSubtitle(false)}
                  className="p-1 bg-slate-200 text-slate-600 rounded hover:bg-slate-300 text-xs shrink-0"
                  title="ยกเลิก"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-1 group/sub">
                <span className="text-[10px] text-slate-400 font-medium block uppercase tracking-wider truncate">
                  {settings.sidebarSubtitle || 'Sleek Workspace'}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setSubtitleInput(settings.sidebarSubtitle || 'Sleek Workspace');
                    setIsEditingSubtitle(true);
                  }}
                  title="แก้ไขข้อความ Workspace"
                  className="opacity-0 group-hover/sub:opacity-100 text-slate-400 hover:text-indigo-600 transition-opacity p-0.5"
                >
                  <Edit3 className="w-2.5 h-2.5" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="space-y-1.5 w-full flex md:flex-col overflow-x-auto md:overflow-x-visible pb-2 md:pb-0 scrollbar-none">
          <div className="hidden md:block text-[11px] font-bold text-slate-400 uppercase tracking-wider px-3 mb-2">
            เมนูหลัก (Navigation)
          </div>

          {mainTabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;

            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as ActiveTab)}
                style={
                  isActive
                    ? { backgroundColor: settings.theme.primaryColor || '#4F46E5', color: '#FFFFFF' }
                    : {}
                }
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-xs sm:text-sm font-semibold transition-all whitespace-nowrap md:whitespace-normal ${
                  isActive
                    ? 'shadow-md scale-[1.01]'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-500'}`} />
                <span className="flex-1 text-left">{tab.label}</span>
                {tab.badge !== null && (
                  <span
                    className={`px-2 py-0.5 text-[10px] font-bold rounded-full ${
                      isActive ? 'bg-white/20 text-white' : tab.badgeColor
                    }`}
                  >
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}

          {/* Custom Pages */}
          {settings.customPages && settings.customPages.filter((p) => p.visible).length > 0 && (
            <div className="pt-3 border-t border-slate-100 mt-2 hidden md:block">
              <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider px-3 mb-2">
                หน้าพิเศษ (Custom Pages)
              </div>
              {settings.customPages
                .filter((p) => p.visible)
                .map((page) => {
                  const isActive = activeTab === page.id;
                  return (
                    <button
                      key={page.id}
                      onClick={() => setActiveTab(page.id)}
                      style={
                        isActive
                          ? { backgroundColor: settings.theme.primaryColor || '#4F46E5', color: '#FFFFFF' }
                          : {}
                      }
                      className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all w-full ${
                        isActive
                          ? 'shadow-md'
                          : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                      }`}
                    >
                      <span className="text-base">{page.icon || '📄'}</span>
                      <span className="flex-1 text-left truncate">{page.title}</span>
                    </button>
                  );
                })}
            </div>
          )}
        </nav>
      </div>

      {/* User Profile Card at Sidebar Bottom */}
      <div className="hidden md:block pt-2">
        <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            {currentUser?.photoURL ? (
              <img
                src={currentUser.photoURL}
                alt="Profile"
                className="w-9 h-9 rounded-xl border border-slate-200 object-cover shrink-0"
              />
            ) : (
              <div className="w-9 h-9 bg-white border border-slate-200 rounded-xl flex items-center justify-center text-xs font-bold text-indigo-600 shrink-0">
                {currentUser?.displayName ? currentUser.displayName[0] : isDemoUser ? 'D' : 'G'}
              </div>
            )}
            <div className="overflow-hidden min-w-0">
              <p className="text-xs font-bold text-slate-800 truncate">
                {currentUser?.displayName || (isDemoUser ? 'Demo User' : 'Guest Account')}
              </p>
              <p className="text-[10px] text-slate-400 truncate">
                {currentUser?.email || (isDemoUser ? 'demo@planner.app' : 'local-storage')}
              </p>
            </div>
          </div>
          {(currentUser || isDemoUser) && (
            <button
              onClick={logout}
              title="Log out"
              className="p-1.5 hover:bg-white rounded-lg text-slate-400 hover:text-red-500 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </aside>
  );
};

