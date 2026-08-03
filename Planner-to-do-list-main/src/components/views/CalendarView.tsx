import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, CheckSquare, Target, FolderKanban, Settings, X, Check } from 'lucide-react';
import { usePlanner } from '../../context/PlannerContext';

export const CalendarView: React.FC = () => {
  const { tasks, projects, goals, settings, setActiveTab, toggleTaskComplete } = usePlanner();

  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDateStr, setSelectedDateStr] = useState<string | null>(new Date().toISOString().split('T')[0]);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth(); // 0 - 11

  const formatYearStr = (y: number) => {
    return settings.dateFormat === 'BE' ? `${y + 543} (พ.ศ.)` : `${y}`;
  };

  const monthNamesTH = [
    'มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
    'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'
  ];

  const prevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  const goToToday = () => {
    const today = new Date();
    setCurrentDate(today);
    setSelectedDateStr(today.toISOString().split('T')[0]);
  };

  // Calendar Grid Calculation
  const firstDayOfMonth = new Date(year, month, 1).getDay(); // 0 = Sun
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const calendarConfig = settings.calendar;

  // Build Day Cells
  const calendarDays = [];
  // Empty padding cells before first day
  for (let i = 0; i < firstDayOfMonth; i++) {
    calendarDays.push(null);
  }
  // Days of month
  for (let day = 1; day <= daysInMonth; day++) {
    calendarDays.push(day);
  }

  const todayStr = new Date().toISOString().split('T')[0];

  // Helper to format date string YYYY-MM-DD
  const getDateStr = (dayNum: number) => {
    const mStr = String(month + 1).padStart(2, '0');
    const dStr = String(dayNum).padStart(2, '0');
    return `${year}-${mStr}-${dStr}`;
  };

  // Selected Date Details
  const selectedDateTasks = selectedDateStr && calendarConfig.sources.todo
    ? tasks.filter((t) => selectedDateStr >= t.startDate && selectedDateStr <= t.dueDate)
    : [];

  const selectedDateProjectItems = selectedDateStr && calendarConfig.sources.projects
    ? projects.flatMap((p) =>
        p.items
          .filter((item) => selectedDateStr >= item.startDate && selectedDateStr <= item.targetDueDate)
          .map((item) => ({ ...item, projName: p.name, projColor: p.color }))
      )
    : [];

  const selectedDateGoalCheckIns = selectedDateStr && calendarConfig.sources.goals
    ? goals.filter((g) => g.checkIns && g.checkIns[selectedDateStr])
    : [];

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Top Controls & Month Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">ปฏิทินรวมกิจกรรม (Calendar View)</h2>
          <p className="text-sm text-slate-500">แสดงรายการงาน โปรเจกต์ และการเช็กอินเป้าหมายประจำวัน</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('settings')}
            className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-2xl flex items-center gap-1.5 transition-colors"
          >
            <Settings className="w-3.5 h-3.5 text-indigo-600" />
            <span>ปรับแต่งสีปฏิทิน</span>
          </button>
          <button
            onClick={goToToday}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-2xl shadow-sm transition-all"
          >
            ไปยังวันนี้
          </button>
        </div>
      </div>

      {/* Month Navigator Header */}
      <div 
        className="p-4 rounded-2xl flex items-center justify-between shadow-sm transition-all"
        style={{
          backgroundColor: calendarConfig.headerBg || '#4F46E5',
          color: calendarConfig.headerTextColor || '#FFFFFF'
        }}
      >
        <button
          onClick={prevMonth}
          className="p-2 rounded-xl bg-white/10 hover:bg-white/20 transition-colors"
          style={{ color: calendarConfig.headerTextColor || '#FFFFFF' }}
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <h3 className="text-xl font-bold tracking-wide">
          {monthNamesTH[month]} {formatYearStr(year)}
        </h3>

        <button
          onClick={nextMonth}
          className="p-2 rounded-xl bg-white/10 hover:bg-white/20 transition-colors"
          style={{ color: calendarConfig.headerTextColor || '#FFFFFF' }}
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      {/* Source Legend Indicators */}
      <div className="flex items-center gap-4 text-xs font-semibold text-slate-600 flex-wrap bg-white p-3 rounded-2xl border border-slate-200/80">
        <span className="text-slate-400">แสดงข้อมูลจาก:</span>
        {calendarConfig.sources.todo && (
          <span className="flex items-center gap-1.5 text-indigo-600">
            <span className="w-2.5 h-2.5 rounded-full bg-indigo-500"></span>
            <span>สิ่งต้องทำ (Tasks)</span>
          </span>
        )}
        {calendarConfig.sources.projects && (
          <span className="flex items-center gap-1.5 text-amber-600">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
            <span>โปรเจกต์ (Projects)</span>
          </span>
        )}
        {calendarConfig.sources.goals && (
          <span className="flex items-center gap-1.5 text-emerald-600">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
            <span>เป้าหมายเช็กอิน (Goals)</span>
          </span>
        )}
      </div>

      {/* Calendar Grid Container */}
      <div
        className="rounded-2xl border overflow-hidden shadow-sm transition-all"
        style={{
          backgroundColor: calendarConfig.calendarBg || '#FFFFFF',
          borderColor: calendarConfig.borderColor || '#E2E8F0',
          color: calendarConfig.textColor || '#1E293B',
        }}
      >
        {/* Day Names Bar */}
        <div 
          className="grid grid-cols-7 border-b text-center font-bold text-xs py-3"
          style={{ 
            backgroundColor: calendarConfig.weekHeaderBg || '#F8FAFC',
            color: calendarConfig.weekHeaderTextColor || '#475569',
            borderColor: calendarConfig.borderColor || '#E2E8F0',
          }}
        >
          <div className="text-red-500">อาทิตย์</div>
          <div>จันทร์</div>
          <div>อังคาร</div>
          <div>พุธ</div>
          <div>พฤหัสบดี</div>
          <div>ศุกร์</div>
          <div className="text-indigo-600">เสาร์</div>
        </div>

        {/* Days Cells Grid */}
        <div className="grid grid-cols-7 auto-rows-fr">
          {calendarDays.map((dayNum, idx) => {
            if (dayNum === null) {
              return (
                <div
                  key={`empty-${idx}`}
                  className="min-h-[110px] p-2 border-b border-r bg-slate-50/30"
                  style={{ borderColor: calendarConfig.borderColor || '#E2E8F0' }}
                ></div>
              );
            }

            const dateStr = getDateStr(dayNum);
            const isToday = dateStr === todayStr;
            const isSelected = dateStr === selectedDateStr;

            // Collect items for this date
            const dayTasks = calendarConfig.sources.todo
              ? tasks.filter((t) => dateStr >= t.startDate && dateStr <= t.dueDate)
              : [];

            const dayProjectItems = calendarConfig.sources.projects
              ? projects.flatMap((p) =>
                  p.items
                    .filter((item) => dateStr >= item.startDate && dateStr <= item.targetDueDate)
                    .map((item) => ({ ...item, projName: p.name, projColor: p.color }))
                )
              : [];

            const dayGoalCheckIns = calendarConfig.sources.goals
              ? goals.filter((g) => g.checkIns && g.checkIns[dateStr])
              : [];

            // Determine Background & Text colors
            let cellBgColor = calendarConfig.cellBg || '#FFFFFF';
            let cellTextColor = calendarConfig.cellTextColor || '#1E293B';
            let cellBorderColor = calendarConfig.borderColor || '#E2E8F0';

            const isTransparentSelected =
              isSelected &&
              (calendarConfig.selectedDayBg === 'transparent' || calendarConfig.selectedDayBg === 'none');

            if (isSelected) {
              if (isTransparentSelected) {
                // If today is also selected, keep today background or normal cell background, but keep text readable
                cellBgColor = isToday ? calendarConfig.todayBg || '#EEF2FF' : calendarConfig.cellBg || '#FFFFFF';
                cellTextColor =
                  calendarConfig.selectedDayTextColor ||
                  (isToday ? calendarConfig.todayTextColor || '#4338CA' : calendarConfig.cellTextColor || '#1E293B');
                cellBorderColor = isToday ? calendarConfig.todayBorderColor || '#6366F1' : calendarConfig.borderColor || '#E2E8F0';
              } else {
                cellBgColor = calendarConfig.selectedDayBg || '#4F46E5';
                cellTextColor = calendarConfig.selectedDayTextColor || '#FFFFFF';
                cellBorderColor = calendarConfig.selectedDayBg || '#4F46E5';
              }
            } else if (isToday) {
              cellBgColor = calendarConfig.todayBg || '#EEF2FF';
              cellTextColor = calendarConfig.todayTextColor || '#4338CA';
              cellBorderColor = calendarConfig.todayBorderColor || '#6366F1';
            }

            return (
              <div
                key={`day-${dayNum}`}
                onClick={() => setSelectedDateStr(dateStr)}
                className={`min-h-[110px] p-2 border-b border-r cursor-pointer transition-all flex flex-col justify-between group ${
                  isSelected ? 'ring-2 ring-indigo-500 ring-offset-1 z-10' : ''
                }`}
                style={{
                  borderColor: cellBorderColor,
                  backgroundColor: cellBgColor,
                  color: cellTextColor,
                }}
              >
                {/* Day Header Number */}
                <div className="flex items-center justify-between mb-1">
                  <span
                    className={`text-xs font-bold px-1.5 py-0.5 rounded-full flex items-center justify-center transition-transform group-hover:scale-110 ${
                      isSelected && !isTransparentSelected
                        ? 'bg-white/20 font-black'
                        : isToday
                        ? 'bg-indigo-600 text-white shadow-xs font-black'
                        : ''
                    }`}
                  >
                    {dayNum}
                  </span>
                  {isToday && (!isSelected || isTransparentSelected) && (
                    <span className="text-[9px] font-bold tracking-tight text-indigo-600 bg-indigo-100/80 px-1 py-0.2 rounded">
                      วันนี้
                    </span>
                  )}
                </div>

                {/* Items Container */}
                <div className="space-y-1 overflow-y-auto max-h-[85px] scrollbar-none flex-1">
                  {/* Tasks */}
                  {dayTasks.map((task) => (
                    <div
                      key={`t-${task.id}`}
                      className={`text-[10px] font-medium px-1.5 py-0.5 rounded-lg flex items-center gap-1 border truncate ${
                        isSelected && !isTransparentSelected
                          ? 'bg-white/20 text-white border-white/30'
                          : task.completed
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200 line-through'
                          : 'bg-indigo-50 text-indigo-700 border-indigo-200'
                      }`}
                      title={`${task.emoji} ${task.title}`}
                    >
                      <span className="shrink-0">{task.emoji || '📌'}</span>
                      <span className="truncate">{task.title}</span>
                    </div>
                  ))}

                  {/* Project items */}
                  {dayProjectItems.map((pi) => (
                    <div
                      key={`p-${pi.id}`}
                      className={`text-[10px] font-medium px-1.5 py-0.5 rounded-lg flex items-center gap-1 border truncate ${
                        isSelected && !isTransparentSelected
                          ? 'bg-white/20 text-white border-white/30'
                          : pi.completed
                          ? 'bg-slate-100 text-slate-500 line-through'
                          : 'bg-amber-50 text-amber-800 border-amber-200'
                      }`}
                      title={`โปรเจกต์: ${pi.title}`}
                    >
                      <FolderKanban className="w-2.5 h-2.5 shrink-0" />
                      <span className="truncate">{pi.title}</span>
                    </div>
                  ))}

                  {/* Goal checkins */}
                  {dayGoalCheckIns.map((goal) => (
                    <div
                      key={`g-${goal.id}`}
                      className={`text-[10px] font-medium px-1.5 py-0.5 rounded-lg border flex items-center gap-1 truncate ${
                        isSelected && !isTransparentSelected
                          ? 'bg-white/20 text-white border-white/30'
                          : 'bg-emerald-100 text-emerald-800 border-emerald-200'
                      }`}
                      title={`เป้าหมายเช็กอิน: ${goal.title}`}
                    >
                      <span>{goal.icon}</span>
                      <span className="truncate">{goal.title}</span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Selected Date Detail Drawer / Panel */}
      {selectedDateStr && (
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-200">
          <div className="flex items-center justify-between border-b pb-3">
            <div className="flex items-center gap-2">
              <CalendarIcon className="w-5 h-5 text-indigo-600" />
              <h3 className="text-base font-bold text-slate-800">
                รายละเอียดวันที่ {selectedDateStr}
              </h3>
            </div>
            <button
              onClick={() => setSelectedDateStr(null)}
              className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Tasks Section */}
            <div className="space-y-2 p-3 bg-slate-50/70 border border-slate-200/80 rounded-xl">
              <h4 className="text-xs font-bold text-indigo-900 flex items-center gap-1.5">
                <CheckSquare className="w-4 h-4 text-indigo-600" />
                <span>สิ่งที่ต้องทำ ({selectedDateTasks.length})</span>
              </h4>
              {selectedDateTasks.length === 0 ? (
                <p className="text-xs text-slate-400 italic">ไม่มีรายการในวันนี้</p>
              ) : (
                <div className="space-y-1.5">
                  {selectedDateTasks.map((t) => (
                    <div
                      key={t.id}
                      onClick={() => toggleTaskComplete(t.id)}
                      className="p-2 bg-white rounded-lg border border-slate-200 text-xs flex items-center justify-between cursor-pointer hover:border-indigo-300"
                    >
                      <div className="flex items-center gap-2 truncate">
                        <span>{t.emoji || '📌'}</span>
                        <span className={t.completed ? 'line-through text-slate-400' : 'font-medium text-slate-800'}>
                          {t.title}
                        </span>
                      </div>
                      <div className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 ${t.completed ? 'bg-indigo-600 text-white border-indigo-600' : 'border-slate-300'}`}>
                        {t.completed && <Check className="w-3 h-3" />}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Project Tasks */}
            <div className="space-y-2 p-3 bg-slate-50/70 border border-slate-200/80 rounded-xl">
              <h4 className="text-xs font-bold text-amber-900 flex items-center gap-1.5">
                <FolderKanban className="w-4 h-4 text-amber-600" />
                <span>งานย่อยโปรเจกต์ ({selectedDateProjectItems.length})</span>
              </h4>
              {selectedDateProjectItems.length === 0 ? (
                <p className="text-xs text-slate-400 italic">ไม่มีรายการโปรเจกต์ในวันนี้</p>
              ) : (
                <div className="space-y-1.5">
                  {selectedDateProjectItems.map((pi) => (
                    <div key={pi.id} className="p-2 bg-white rounded-lg border border-slate-200 text-xs flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: pi.projColor || '#F59E0B' }}></span>
                      <div className="truncate">
                        <p className="font-medium text-slate-800 truncate">{pi.title}</p>
                        <p className="text-[10px] text-slate-400 truncate">โปรเจกต์: {pi.projName}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Goal Check-ins */}
            <div className="space-y-2 p-3 bg-slate-50/70 border border-slate-200/80 rounded-xl">
              <h4 className="text-xs font-bold text-emerald-900 flex items-center gap-1.5">
                <Target className="w-4 h-4 text-emerald-600" />
                <span>เป้าหมายที่เช็กอินแล้ว ({selectedDateGoalCheckIns.length})</span>
              </h4>
              {selectedDateGoalCheckIns.length === 0 ? (
                <p className="text-xs text-slate-400 italic">ยังไม่มีการเช็กอินเป้าหมายในวันนี้</p>
              ) : (
                <div className="space-y-1.5">
                  {selectedDateGoalCheckIns.map((g) => (
                    <div key={g.id} className="p-2 bg-white rounded-lg border border-slate-200 text-xs flex items-center gap-2">
                      <span>{g.icon}</span>
                      <div className="truncate">
                        <p className="font-medium text-slate-800 truncate">{g.title}</p>
                        <p className="text-[10px] text-emerald-600 font-semibold">เช็กอินสำเร็จ ✨</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
