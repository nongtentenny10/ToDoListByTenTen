import React from 'react';
import { LogIn, LogOut, Cloud, CloudOff, RefreshCw, Sparkles } from 'lucide-react';
import { usePlanner } from '../context/PlannerContext';

export const Header: React.FC = () => {
  const { 
    currentUser, authLoading, isDemoUser, signInWithGoogle, loginAsDemo, logout, 
    settings, syncStatus 
  } = usePlanner();

  // Format today's date according to AD/BE settings
  const formatTodayDate = () => {
    const d = new Date();
    const dayName = d.toLocaleDateString('th-TH', { weekday: 'long' });
    const dayNum = d.getDate();
    const monthName = d.toLocaleDateString('th-TH', { month: 'long' });
    let year = d.getFullYear();
    if (settings.dateFormat === 'BE') {
      year += 543;
    }
    return `${dayName}ที่ ${dayNum} ${monthName} ${year}`;
  };

  return (
    <header
      style={{
        backgroundColor: settings.theme.headerBg || '#FFFFFF',
        borderColor: `${settings.theme.borderColor || '#E2E8F0'}80`,
      }}
      className="sticky top-0 z-30 backdrop-blur-md border-b px-4 py-3.5 sm:px-6 transition-colors"
    >
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        {/* Brand & Web Title */}
        <div className="flex items-center gap-3">
          <div
            style={{ backgroundColor: settings.theme.primaryColor || '#4F46E5' }}
            className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-extrabold text-lg shadow-md shrink-0"
          >
            <Sparkles className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
              {settings.webTitle || 'Planner Pro'}
            </h1>
            <p className="text-xs font-medium text-slate-500 flex items-center gap-1.5">
              <span>{formatTodayDate()}</span>
              <span className="inline-block w-1 h-1 rounded-full bg-slate-300"></span>
              <span style={{ color: settings.theme.primaryColor || '#4F46E5' }} className="font-semibold">
                {settings.dateFormat === 'BE' ? 'พ.ศ.' : 'ค.ศ.'}
              </span>
            </p>
          </div>
        </div>

        {/* Sync Status & User Profile */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Cloud Sync Status Badge */}
          <div className="hidden sm:flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-slate-50 text-slate-600 border border-slate-200/80">
            {syncStatus === 'synced' && (
              <>
                <Cloud className="w-3.5 h-3.5 text-emerald-500" />
                <span>Firebase Synced</span>
              </>
            )}
            {syncStatus === 'syncing' && (
              <>
                <RefreshCw className="w-3.5 h-3.5 text-indigo-500 animate-spin" />
                <span>กำลังบันทึก...</span>
              </>
            )}
            {syncStatus === 'offline' && (
              <>
                <CloudOff className="w-3.5 h-3.5 text-amber-500" />
                <span>บันทึกในเครื่อง</span>
              </>
            )}
          </div>

          {/* User Section */}
          {authLoading ? (
            <div className="w-9 h-9 rounded-xl bg-slate-200 animate-pulse"></div>
          ) : currentUser ? (
            <div className="flex items-center gap-2 bg-indigo-50/80 p-1.5 pl-3 rounded-xl border border-indigo-100">
              <div className="text-xs text-left hidden md:block">
                <p className="font-bold text-slate-800 leading-none">{currentUser.displayName || 'ผู้ใช้งาน'}</p>
                <p className="text-[10px] text-slate-500 leading-tight truncate max-w-[120px]">{currentUser.email}</p>
              </div>
              {currentUser.photoURL ? (
                <img
                  src={currentUser.photoURL}
                  alt={currentUser.displayName || 'User'}
                  className="w-8 h-8 rounded-lg border border-indigo-300 object-cover"
                />
              ) : (
                <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center font-bold text-xs">
                  {currentUser.displayName ? currentUser.displayName[0] : 'U'}
                </div>
              )}
              <button
                onClick={logout}
                title="ออกจากระบบ"
                className="p-1.5 rounded-lg hover:bg-white text-slate-500 hover:text-red-600 transition-colors"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : isDemoUser ? (
            <div className="flex items-center gap-2 bg-amber-50 p-1.5 pl-3 rounded-xl border border-amber-200">
              <span className="text-xs font-semibold text-amber-800">โหมดทดลองใช้</span>
              <button
                onClick={logout}
                className="p-1.5 rounded-lg hover:bg-white text-amber-700 hover:text-red-600 transition-colors"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <button
                onClick={signInWithGoogle}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-xl shadow-sm flex items-center gap-1.5 transition-all active:scale-95"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>เข้าสู่ระบบ Gmail</span>
              </button>
              <button
                onClick={loginAsDemo}
                className="hidden sm:flex px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl transition-colors"
              >
                ลองใช้งาน
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

