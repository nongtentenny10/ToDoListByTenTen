import React, { useState } from 'react';
import { 
  Target, Plus, Edit3, Trash2, CheckCircle2, Calendar as CalendarIcon, 
  ChevronLeft, ChevronRight, AlertCircle, Award, Palette, ChevronDown, ChevronUp, X 
} from 'lucide-react';
import { usePlanner } from '../../context/PlannerContext';
import { Goal } from '../../types/planner';
import { EmojiPickerModal } from '../EmojiPickerModal';

export const GoalsView: React.FC = () => {
  const { goals, addGoal, updateGoal, deleteGoal, toggleGoalCheckIn, settings, updateSettings } = usePlanner();

  // Selected goal for detailed check-in calendar view
  const [selectedGoalId, setSelectedGoalId] = useState<string | null>(goals[0]?.id || null);

  // Toggle color mode dropdown selector
  const [isColorSelectorOpen, setIsColorSelectorOpen] = useState(false);

  // Modal State for Add / Edit Goal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState<Goal | null>(null);

  // Form State
  const [formTitle, setFormTitle] = useState('');
  const [formIcon, setFormIcon] = useState('🎯');
  const [formColor, setFormColor] = useState('#3B82F6');
  const [formStartDate, setFormStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [formEndDate, setFormEndDate] = useState(
    new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
  );
  const [formNote, setFormNote] = useState('');

  // Emoji Picker
  const [isEmojiPickerOpen, setIsEmojiPickerOpen] = useState(false);

  // Current calendar month view for checking in
  const [calendarMonthDate, setCalendarMonthDate] = useState(new Date());

  const activeGoal = goals.find((g) => g.id === selectedGoalId) || goals[0];

  const handleOpenAddModal = () => {
    setEditingGoal(null);
    setFormTitle('');
    setFormIcon('🎯');
    setFormColor('#3B82F6');
    setFormStartDate(new Date().toISOString().split('T')[0]);
    setFormEndDate(
      new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
    );
    setFormNote('');
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (goal: Goal) => {
    setEditingGoal(goal);
    setFormTitle(goal.title);
    setFormIcon(goal.icon || '🎯');
    setFormColor(goal.color || '#3B82F6');
    setFormStartDate(goal.startDate);
    setFormEndDate(goal.endDate);
    setFormNote(goal.note);
    setIsModalOpen(true);
  };

  const handleSaveGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim()) return;

    if (editingGoal) {
      updateGoal(editingGoal.id, {
        title: formTitle.trim(),
        icon: formIcon,
        color: formColor,
        startDate: formStartDate,
        endDate: formEndDate,
        note: formNote,
      });
    } else {
      addGoal({
        title: formTitle.trim(),
        icon: formIcon,
        color: formColor,
        startDate: formStartDate,
        endDate: formEndDate,
        note: formNote,
      });
    }

    setIsModalOpen(false);
  };

  // Calendar Check-in Calculation for Active Goal
  const year = calendarMonthDate.getFullYear();
  const month = calendarMonthDate.getMonth();
  const firstDayOfMonth = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const calendarDays = [];
  for (let i = 0; i < firstDayOfMonth; i++) calendarDays.push(null);
  for (let day = 1; day <= daysInMonth; day++) calendarDays.push(day);

  const monthNamesTH = [
    'มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
    'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'
  ];

  // Helper to calculate active goal progress
  const calculateGoalProgress = (goal: Goal) => {
    const start = new Date(goal.startDate).getTime();
    const end = new Date(goal.endDate).getTime();
    const totalDays = Math.max(1, Math.round((end - start) / (1000 * 60 * 60 * 24)) + 1);
    const checkedCount = Object.keys(goal.checkIns || {}).filter(
      (d) => d >= goal.startDate && d <= goal.endDate
    ).length;
    const percentage = Math.min(100, Math.round((checkedCount / totalDays) * 100));
    return { totalDays, checkedCount, percentage };
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">เป้าหมายและการเช็กอิน (Goals Tracker)</h2>
          <p className="text-sm text-slate-500">กำหนดช่วงเวลาเป้าหมาย และกดเช็กอินตามวันที่กำหนด</p>
        </div>

        <button
          onClick={handleOpenAddModal}
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-2xl shadow-md shadow-indigo-200 flex items-center gap-2 transition-all active:scale-95"
        >
          <Plus className="w-4 h-4" />
          <span>เพิ่มเป้าหมายใหม่</span>
        </button>
      </div>

      {/* Main Content Layout: Left Goals List, Right Goal Calendar Check-in */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Goals List Cards */}
        <div className="lg:col-span-5 space-y-3">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider px-1">
            รายการเป้าหมายทั้งหมด ({goals.length})
          </h3>

          {goals.length === 0 ? (
            <div className="bg-white p-8 text-center rounded-2xl border border-dashed border-slate-200 space-y-2">
              <Target className="w-8 h-8 text-slate-300 mx-auto" />
              <p className="text-sm font-semibold text-slate-600">ยังไม่มีเป้าหมาย</p>
              <p className="text-xs text-slate-400">กดปุ่ม "เพิ่มเป้าหมายใหม่" เพื่อสร้างเป้าหมายแรกของคุณ</p>
            </div>
          ) : (
            goals.map((goal) => {
              const { totalDays, checkedCount, percentage } = calculateGoalProgress(goal);
              const isSelected = activeGoal && activeGoal.id === goal.id;

              return (
                <div
                  key={goal.id}
                  onClick={() => setSelectedGoalId(goal.id)}
                  className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                    isSelected
                      ? 'bg-white border-2 border-indigo-600 shadow-md ring-2 ring-indigo-500/10'
                      : 'bg-white border-slate-200/80 hover:border-indigo-300 hover:shadow-sm'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2.5">
                      <span className="text-2xl p-2 rounded-xl bg-slate-50 border border-slate-100">{goal.icon}</span>
                      <div>
                        <h4 className="font-bold text-sm text-slate-800">{goal.title}</h4>
                        <p className="text-[11px] text-slate-400">
                          {goal.startDate} ถึง {goal.endDate}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleOpenEditModal(goal);
                        }}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-slate-100"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteGoal(goal.id);
                        }}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-slate-100"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="space-y-1 mt-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-600">
                        เช็กอินไปแล้ว {checkedCount} / {totalDays} วัน
                      </span>
                      <span className="font-bold text-indigo-600">{percentage}%</span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full transition-all duration-300 rounded-full"
                        style={{
                          width: `${percentage}%`,
                          backgroundColor: goal.color || '#3B82F6',
                        }}
                      ></div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Right Column: Goal Check-in Calendar */}
        <div className="lg:col-span-7 space-y-4">
          {activeGoal ? (() => {
            const checkInColorMode = settings.calendar?.goalsCheckInColorMode || 'goalTheme';
            const checkInColor =
              checkInColorMode === 'custom' && settings.calendar?.goalsCheckInCustomColor
                ? settings.calendar.goalsCheckInCustomColor
                : activeGoal.color || '#3B82F6';

            return (
              <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
                {/* Header Info of Selected Goal */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-3">
                    <span className="text-3xl p-2 bg-slate-50 border rounded-2xl">{activeGoal.icon}</span>
                    <div>
                      <h3 className="text-lg font-bold text-slate-900">{activeGoal.title}</h3>
                      <p className="text-xs text-slate-500 flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full border border-black/10" style={{ backgroundColor: checkInColor }}></span>
                        <span>ช่วงเวลา: {activeGoal.startDate} ถึง {activeGoal.endDate}</span>
                      </p>
                    </div>
                  </div>

                  {/* Compact Hide/Show Toggle Button for Check-in Color Mode */}
                  <div className="relative shrink-0">
                    <button
                      type="button"
                      onClick={() => setIsColorSelectorOpen(!isColorSelectorOpen)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all flex items-center gap-2 ${
                        isColorSelectorOpen
                          ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                          : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200 shadow-2xs'
                      }`}
                      title="คลิกเพื่อปรับโหมดและสีเช็กอิน"
                    >
                      <Palette className="w-3.5 h-3.5" />
                      <span>สีเช็กอิน:</span>
                      <span
                        className="w-3 h-3 rounded-full border border-black/10 shrink-0"
                        style={{ backgroundColor: checkInColor }}
                      />
                      <span className="text-[11px] font-medium hidden sm:inline">
                        {checkInColorMode === 'goalTheme' ? 'สีเป้าหมาย' : 'สีที่กำหนดเอง'}
                      </span>
                      {isColorSelectorOpen ? (
                        <ChevronUp className="w-3.5 h-3.5 ml-0.5 opacity-80" />
                      ) : (
                        <ChevronDown className="w-3.5 h-3.5 ml-0.5 opacity-80" />
                      )}
                    </button>

                    {/* Popover Color Selector Box */}
                    {isColorSelectorOpen && (
                      <div className="absolute right-0 top-full mt-2 w-72 sm:w-80 bg-white p-3.5 rounded-2xl border border-slate-200 shadow-xl z-30 space-y-3 animate-in fade-in duration-200">
                        <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                          <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                            <Palette className="w-3.5 h-3.5 text-indigo-600" />
                            <span>ปรับแต่งโหมดสีเช็กอิน</span>
                          </span>
                          <button
                            type="button"
                            onClick={() => setIsColorSelectorOpen(false)}
                            className="text-slate-400 hover:text-slate-600 p-0.5 rounded-lg hover:bg-slate-100"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {/* Mode Selector Buttons */}
                        <div className="space-y-1.5">
                          <span className="text-[11px] font-semibold text-slate-500 block">เลือกโหมดสี:</span>
                          <div className="grid grid-cols-2 gap-1.5 bg-slate-50 p-1 rounded-xl border border-slate-200/80">
                            <button
                              type="button"
                              onClick={() =>
                                updateSettings({
                                  calendar: { ...settings.calendar, goalsCheckInColorMode: 'goalTheme' },
                                })
                              }
                              className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all text-center flex items-center justify-center gap-1 ${
                                checkInColorMode === 'goalTheme'
                                  ? 'bg-indigo-600 text-white shadow-xs'
                                  : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
                              }`}
                            >
                              🎯 สีธีมเป้าหมาย
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                updateSettings({
                                  calendar: { ...settings.calendar, goalsCheckInColorMode: 'custom' },
                                })
                              }
                              className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all text-center flex items-center justify-center gap-1 ${
                                checkInColorMode === 'custom'
                                  ? 'bg-emerald-600 text-white shadow-xs'
                                  : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
                              }`}
                            >
                              🎨 สีที่กำหนดเอง
                            </button>
                          </div>
                        </div>

                        {/* Custom Color Palette (Visible when 'custom' mode) */}
                        {checkInColorMode === 'custom' && (
                          <div className="space-y-1.5 pt-2 border-t border-slate-100">
                            <span className="text-[11px] font-semibold text-slate-600 block">จานสีเช็กอิน:</span>
                            <div className="flex items-center gap-1.5 flex-wrap">
                              {['#10B981', '#3B82F6', '#8B5CF6', '#EC4899', '#F59E0B', '#EF4444', '#14B8A6', '#6366F1'].map((c) => (
                                <button
                                  key={c}
                                  type="button"
                                  onClick={() =>
                                    updateSettings({
                                      calendar: { ...settings.calendar, goalsCheckInCustomColor: c },
                                    })
                                  }
                                  className={`w-6 h-6 rounded-full border-2 transition-all ${
                                    (settings.calendar?.goalsCheckInCustomColor || '#10B981') === c
                                      ? 'scale-110 border-slate-900 shadow-xs'
                                      : 'border-white hover:scale-105'
                                  }`}
                                  style={{ backgroundColor: c }}
                                  title={c}
                                />
                              ))}
                              <div className="flex items-center gap-1 pl-1 border-l border-slate-200">
                                <input
                                  type="color"
                                  value={settings.calendar?.goalsCheckInCustomColor || '#10B981'}
                                  onChange={(e) =>
                                    updateSettings({
                                      calendar: { ...settings.calendar, goalsCheckInCustomColor: e.target.value },
                                    })
                                  }
                                  className="w-6 h-6 p-0 border-0 rounded cursor-pointer bg-transparent"
                                  title="เลือกสีเองด้วย Color Picker"
                                />
                              </div>
                            </div>
                          </div>
                        )}

                        {/* Live Preview Bar */}
                        <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-[10px] text-slate-500 font-medium">
                          <span>
                            {checkInColorMode === 'goalTheme'
                              ? `✨ สีเป้าหมาย (${activeGoal.color || '#3B82F6'})`
                              : `🎨 สีเช็กอินแบบกำหนดเอง`}
                          </span>
                          <div className="flex items-center gap-1.5 font-bold px-2 py-0.5 rounded bg-slate-50 border border-slate-200 text-slate-700">
                            <span>ตัวอย่าง:</span>
                            <span
                              className="w-2.5 h-2.5 rounded-full border border-black/10 inline-block"
                              style={{ backgroundColor: checkInColor }}
                            />
                            <span className="font-mono text-[9px]" style={{ color: checkInColor }}>{checkInColor}</span>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Notice Banner */}
                <div className="bg-amber-50/70 border border-amber-200/60 p-3 rounded-xl text-xs text-amber-800 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>
                    หมายเหตุ: ช่องวันที่<strong>สีเทา</strong>อยู่นอกช่วงเวลาเป้าหมายจะไม่สามารถกดเช็กอินได้ สามารถกดเช็กอินได้เฉพาะวันที่สีขาวในกำหนดเวลาเท่านั้น!
                  </span>
                </div>

                {/* Month Navigator */}
                <div className="flex items-center justify-between pt-1">
                  <button
                    onClick={() => setCalendarMonthDate(new Date(year, month - 1, 1))}
                    className="p-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 transition-colors"
                  >
                    <ChevronLeft className="w-4 h-4 text-slate-700" />
                  </button>
                  <h4 className="font-bold text-slate-800 text-sm">
                    ปฏิทินเช็กอิน: {monthNamesTH[month]} {settings.dateFormat === 'BE' ? year + 543 : year}
                  </h4>
                  <button
                    onClick={() => setCalendarMonthDate(new Date(year, month + 1, 1))}
                    className="p-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 transition-colors"
                  >
                    <ChevronRight className="w-4 h-4 text-slate-700" />
                  </button>
                </div>

                {/* Calendar Grid */}
                <div className="border border-slate-200 rounded-2xl overflow-hidden">
                  {/* Header */}
                  <div
                    className="grid grid-cols-7 text-center font-bold text-xs py-2.5 border-b border-slate-200"
                    style={{
                      backgroundColor: `${checkInColor}12`,
                      color: checkInColor,
                    }}
                  >
                    <div className="text-red-500">อา</div>
                    <div>จ</div>
                    <div>อ</div>
                    <div>พ</div>
                    <div>พฤ</div>
                    <div>ศ</div>
                    <div className="text-indigo-600">ส</div>
                  </div>

                  {/* Day Cells */}
                  <div className="grid grid-cols-7 auto-rows-fr">
                    {calendarDays.map((dayNum, idx) => {
                      if (dayNum === null) {
                        return <div key={`empty-${idx}`} className="h-14 bg-slate-50/50 border-b border-r border-slate-100"></div>;
                      }

                      const mStr = String(month + 1).padStart(2, '0');
                      const dStr = String(dayNum).padStart(2, '0');
                      const dateStr = `${year}-${mStr}-${dStr}`;

                      // Check if dateStr is inside [startDate, endDate]
                      const isWithinRange = dateStr >= activeGoal.startDate && dateStr <= activeGoal.endDate;
                      const isChecked = activeGoal.checkIns && activeGoal.checkIns[dateStr];

                      return (
                        <button
                          key={`cell-${dateStr}`}
                          type="button"
                          disabled={!isWithinRange}
                          onClick={() => {
                            if (isWithinRange) {
                              toggleGoalCheckIn(activeGoal.id, dateStr);
                            }
                          }}
                          className={`h-14 border-b border-r border-slate-100 p-1 flex flex-col items-center justify-between transition-all relative ${
                            !isWithinRange
                              ? 'bg-slate-100/80 text-slate-300 cursor-not-allowed'
                              : isChecked
                              ? 'font-bold cursor-pointer'
                              : 'bg-white text-slate-700 hover:bg-slate-50 cursor-pointer'
                          }`}
                          style={
                            isChecked && isWithinRange
                              ? {
                                  backgroundColor: `${checkInColor}18`,
                                  color: checkInColor,
                                }
                              : undefined
                          }
                        >
                          <span className="text-xs font-semibold self-start pl-1">{dayNum}</span>

                          {isWithinRange ? (
                            isChecked ? (
                              <CheckCircle2
                                className="w-5 h-5 mb-1 animate-in zoom-in-50 duration-150"
                                style={{ color: checkInColor }}
                              />
                            ) : (
                              <span className="text-[10px] text-slate-400 mb-1 hover:text-indigo-600 font-medium">
                                กดเช็ก
                              </span>
                            )
                          ) : (
                            <span className="text-[9px] text-slate-400 mb-1">ไม่อยู่ในเป้า</span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })() : (
            <div className="bg-white p-12 text-center rounded-2xl border border-slate-200">
              <p className="text-slate-500 font-semibold">เลือกเป้าหมายทางซ้ายมือเพื่อดูปฏิทินเช็กอิน</p>
            </div>
          )}
        </div>
      </div>

      {/* Add / Edit Goal Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6 border border-slate-100 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-lg font-bold text-slate-800">
                {editingGoal ? 'แก้ไขเป้าหมาย' : 'สร้างเป้าหมายใหม่'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-sm font-semibold"
              >
                ปิด
              </button>
            </div>

            <form onSubmit={handleSaveGoal} className="space-y-4">
              {/* Title & Icon */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">ชื่อเป้าหมาย (Goal Title)</label>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsEmojiPickerOpen(true)}
                    className="p-2.5 bg-slate-100 hover:bg-indigo-50 border border-slate-200 rounded-xl text-2xl shrink-0"
                  >
                    {formIcon}
                  </button>
                  <input
                    type="text"
                    required
                    placeholder="เช่น ดื่มน้ำวันละ 8 แก้ว, ออกกำลังกาย..."
                    value={formTitle}
                    onChange={(e) => setFormTitle(e.target.value)}
                    className="flex-1 px-3.5 py-2.5 bg-slate-50 rounded-xl border border-slate-200 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>
              </div>

              {/* Color Picker */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">สีของเป้าหมาย (Theme Color)</label>
                <div className="flex items-center gap-2">
                  {['#3B82F6', '#10B981', '#EC4899', '#8B5CF6', '#F59E0B', '#EF4444', '#6B7280'].map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setFormColor(c)}
                      className={`w-8 h-8 rounded-full border-2 transition-transform ${
                        formColor === c ? 'scale-110 border-slate-800 ring-2 ring-indigo-500/20' : 'border-transparent'
                      }`}
                      style={{ backgroundColor: c }}
                    ></button>
                  ))}
                  <input
                    type="color"
                    value={formColor}
                    onChange={(e) => setFormColor(e.target.value)}
                    className="w-8 h-8 rounded-lg cursor-pointer border border-slate-200 p-0.5"
                  />
                </div>
              </div>

              {/* Date Range */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">วันเริ่มเป้าหมาย</label>
                  <input
                    type="date"
                    required
                    value={formStartDate}
                    onChange={(e) => setFormStartDate(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">วันสิ้นสุดเป้าหมาย</label>
                  <input
                    type="date"
                    required
                    value={formEndDate}
                    onChange={(e) => setFormEndDate(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>
              </div>

              {/* Note */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">รายละเอียด / แรงบันดาลใจ</label>
                <textarea
                  rows={2}
                  placeholder="เหตุผลหรือหมายเหตุเกี่ยวกับเป้าหมายนี้..."
                  value={formNote}
                  onChange={(e) => setFormNote(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>

              {/* Buttons */}
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-xl shadow-sm transition-all"
                >
                  บันทึกเป้าหมาย
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Emoji Modal Selector */}
      <EmojiPickerModal
        isOpen={isEmojiPickerOpen}
        onClose={() => setIsEmojiPickerOpen(false)}
        onSelectEmoji={(selected) => setFormIcon(selected)}
      />
    </div>
  );
};
