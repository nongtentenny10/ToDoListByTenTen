import React, { useState } from 'react';
import { 
  Plus, Search, Filter, CheckCircle2, Clock, AlertCircle, FileText, Calendar as CalendarIcon, 
  Trash2, Edit3, Smile, Tag, ChevronRight, Check, CheckSquare, LayoutGrid, BarChart2,
  PieChart, Layers, Sliders, Activity, Sparkles, SlidersHorizontal, Palette, RotateCcw, X
} from 'lucide-react';
import { usePlanner } from '../../context/PlannerContext';
import { Task } from '../../types/planner';
import { EmojiPickerModal } from '../EmojiPickerModal';

export const TodoView: React.FC = () => {
  const { 
    tasks, addTask, updateTask, deleteTask, toggleTaskComplete, settings, updateSettings, setActiveTab 
  } = usePlanner();

  // Summary layout format state ('grid' | 'bar' | 'bento' | 'pills' | 'minimal')
  const [summaryStyle, setSummaryStyle] = useState<'grid' | 'bar' | 'bento' | 'pills' | 'minimal'>(() => {
    return (localStorage.getItem('todo_summary_style') as any) || 'grid';
  });

  // Toggle inline color customization panel
  const [showColorPicker, setShowColorPicker] = useState(false);

  const handleStyleChange = (style: 'grid' | 'bar' | 'bento' | 'pills' | 'minimal') => {
    setSummaryStyle(style);
    localStorage.setItem('todo_summary_style', style);
  };

  // Search & Filter state
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [selectedPriority, setSelectedPriority] = useState<string>('all');

  // Modal State for Add / Edit
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  // Form State
  const [formTitle, setFormTitle] = useState('');
  const [formEmoji, setFormEmoji] = useState('📌');
  const [formColor, setFormColor] = useState('#3B82F6');
  const [formCategoryId, setFormCategoryId] = useState(settings.categories[0]?.id || '');
  const [formPriorityId, setFormPriorityId] = useState(settings.priorities[0]?.id || '');
  const [formStatusId, setFormStatusId] = useState(settings.statuses[0]?.id || '');
  const [formStartDate, setFormStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [formDueDate, setFormDueDate] = useState(new Date().toISOString().split('T')[0]);
  const [formNote, setFormNote] = useState('');

  // Emoji Picker State
  const [isEmojiPickerOpen, setIsEmojiPickerOpen] = useState(false);

  // Detail Modal State
  const [viewingTask, setViewingTask] = useState<Task | null>(null);

  // Calculate Summary Metrics
  const totalTasks = tasks.length;
  const todayStr = new Date().toISOString().split('T')[0];
  const dueTodayTasks = tasks.filter((t) => t.dueDate === todayStr).length;
  const completedTasks = tasks.filter((t) => t.completed).length;
  
  // % In Progress
  const inProgressStatus = settings.statuses.find(
    (s) => s.name.toLowerCase().includes('progress') || s.name.includes('กำลัง')
  );
  const inProgressCount = tasks.filter(
    (t) => !t.completed && (t.statusId === inProgressStatus?.id || t.statusId !== settings.statuses[0]?.id)
  ).length;
  const inProgressPercentage = totalTasks > 0 ? Math.round((inProgressCount / totalTasks) * 100) : 0;

  // Filter Tasks
  const filteredTasks = tasks.filter((t) => {
    const matchesSearch = t.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          t.note.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || t.categoryId === selectedCategory;
    const matchesStatus = selectedStatus === 'all' || t.statusId === selectedStatus;
    const matchesPriority = selectedPriority === 'all' || t.priorityId === selectedPriority;
    return matchesSearch && matchesCategory && matchesStatus && matchesPriority;
  });

  const handleOpenAddModal = () => {
    setEditingTask(null);
    setFormTitle('');
    setFormEmoji('📌');
    setFormColor('#3B82F6');
    setFormCategoryId(settings.categories[0]?.id || '');
    setFormPriorityId(settings.priorities[0]?.id || '');
    setFormStatusId(settings.statuses[0]?.id || '');
    setFormStartDate(new Date().toISOString().split('T')[0]);
    setFormDueDate(new Date().toISOString().split('T')[0]);
    setFormNote('');
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (task: Task) => {
    setEditingTask(task);
    setFormTitle(task.title);
    setFormEmoji(task.emoji || '📌');
    setFormColor(task.color || '#3B82F6');
    setFormCategoryId(task.categoryId);
    setFormPriorityId(task.priorityId);
    setFormStatusId(task.statusId);
    setFormStartDate(task.startDate);
    setFormDueDate(task.dueDate);
    setFormNote(task.note);
    setIsModalOpen(true);
  };

  const handleSaveTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim()) return;

    if (editingTask) {
      updateTask(editingTask.id, {
        title: formTitle.trim(),
        emoji: formEmoji,
        color: formColor,
        categoryId: formCategoryId,
        priorityId: formPriorityId,
        statusId: formStatusId,
        startDate: formStartDate,
        dueDate: formDueDate,
        note: formNote,
      });
    } else {
      addTask({
        title: formTitle.trim(),
        emoji: formEmoji,
        color: formColor,
        categoryId: formCategoryId,
        priorityId: formPriorityId,
        statusId: formStatusId,
        startDate: formStartDate,
        dueDate: formDueDate,
        note: formNote,
        completed: false,
      });
    }

    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Top Header & Summary Dashboard Cards */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">รายการสิ่งที่ต้องทำ (To-Do List)</h2>
          <p className="text-sm text-slate-500">บริหารจัดการงานประจำวัน หมวดหมู่ และระดับความสำคัญ</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('calendar')}
            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-semibold rounded-2xl flex items-center gap-2 transition-colors"
          >
            <CalendarIcon className="w-4 h-4" style={{ color: settings.theme.primaryColor || '#4F46E5' }} />
            <span>ดูในปฏิทิน</span>
          </button>
          <button
            onClick={handleOpenAddModal}
            style={{ backgroundColor: settings.theme.primaryColor || '#4F46E5' }}
            className="px-4 py-2 text-white text-sm font-semibold rounded-2xl shadow-md flex items-center gap-2 transition-all active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span>สร้างงานใหม่</span>
          </button>
        </div>
      </div>

      {/* Summary Header & Format Switcher */}
      <div className="bg-white p-3.5 sm:p-4 rounded-2xl border border-slate-200/80 shadow-xs space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-indigo-600" />
            <h3 className="text-sm font-bold text-slate-800">สรุปข้อมูลรายการสิ่งที่ต้องทำ</h3>
            <span className="text-xs text-slate-400 font-normal hidden md:inline">• เลือกรูปแบบการแสดงผลที่คุณชอบได้</span>
          </div>

          {/* Format Selector Pills & Color Customizer Button */}
          <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
            <button
              type="button"
              onClick={() => setShowColorPicker(!showColorPicker)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all border shrink-0 ${
                showColorPicker
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                  : 'bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border-indigo-200'
              }`}
            >
              <Palette className="w-3.5 h-3.5" />
              <span>ปรับสีส่วนสรุป</span>
            </button>

            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200/60 overflow-x-auto scrollbar-none">
              <button
                type="button"
                onClick={() => handleStyleChange('grid')}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all shrink-0 ${
                  summaryStyle === 'grid'
                    ? 'bg-white text-indigo-700 shadow-2xs ring-1 ring-slate-200'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>การ์ด 4 ช่อง</span>
              </button>
              <button
                type="button"
                onClick={() => handleStyleChange('bar')}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all shrink-0 ${
                  summaryStyle === 'bar'
                    ? 'bg-white text-indigo-700 shadow-2xs ring-1 ring-slate-200'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <BarChart2 className="w-3.5 h-3.5" />
                <span>แถบ Progress</span>
              </button>
              <button
                type="button"
                onClick={() => handleStyleChange('bento')}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all shrink-0 ${
                  summaryStyle === 'bento'
                    ? 'bg-white text-indigo-700 shadow-2xs ring-1 ring-slate-200'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <PieChart className="w-3.5 h-3.5" />
                <span>เบนโตะ Grid</span>
              </button>
              <button
                type="button"
                onClick={() => handleStyleChange('pills')}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all shrink-0 ${
                  summaryStyle === 'pills'
                    ? 'bg-white text-indigo-700 shadow-2xs ring-1 ring-slate-200'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Tag className="w-3.5 h-3.5" />
                <span>เม็ดแคปซูล</span>
              </button>
              <button
                type="button"
                onClick={() => handleStyleChange('minimal')}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all shrink-0 ${
                  summaryStyle === 'minimal'
                    ? 'bg-white text-indigo-700 shadow-2xs ring-1 ring-slate-200'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>มินิมอล</span>
              </button>
            </div>
          </div>
        </div>

        {/* Inline Quick Summary Colors Customizer Panel */}
        {showColorPicker && (
          <div className="p-4 bg-indigo-50/60 border border-indigo-200/80 rounded-2xl space-y-3 animate-in fade-in duration-200">
            <div className="flex items-center justify-between pb-2 border-b border-indigo-200/60">
              <div className="flex items-center gap-2">
                <Palette className="w-4 h-4 text-indigo-600" />
                <h4 className="text-xs font-bold text-indigo-950 uppercase tracking-wider">
                  ปรับแต่งสีสรุปผลอย่างอิสระ (Summary Card Colors & Borders)
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setShowColorPicker(false)}
                className="text-indigo-400 hover:text-indigo-700 p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
              {/* Total Tasks Color Box */}
              <div className="p-2.5 bg-white border border-slate-200 rounded-xl space-y-2 text-xs">
                <span className="font-bold text-slate-800 block border-b pb-1">1. งานทั้งหมด</span>
                <div className="grid grid-cols-2 gap-1.5">
                  <div>
                    <span className="text-[10px] text-slate-500 block mb-0.5">สีพื้นหลัง</span>
                    <input
                      type="color"
                      value={settings.theme.totalTasksCardBg || '#F8FAFC'}
                      onChange={(e) => updateSettings({ theme: { totalTasksCardBg: e.target.value } as any })}
                      className="w-full h-6 rounded border p-0.5 cursor-pointer"
                    />
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 block mb-0.5">สีตัวอักษร</span>
                    <input
                      type="color"
                      value={settings.theme.totalTasksCardText || '#0F172A'}
                      onChange={(e) => updateSettings({ theme: { totalTasksCardText: e.target.value } as any })}
                      className="w-full h-6 rounded border p-0.5 cursor-pointer"
                    />
                  </div>
                </div>
                <div>
                  <div className="flex items-center justify-between mb-0.5">
                    <span className="text-[10px] text-slate-500">สีกรอบ</span>
                    {settings.theme.totalTasksCardBorder && settings.theme.totalTasksCardBorder !== 'transparent' && (
                      <button
                        type="button"
                        onClick={() => updateSettings({ theme: { totalTasksCardBorder: 'transparent' } as any })}
                        className="text-[9px] text-rose-600 hover:underline font-bold"
                      >
                        ลบสีกรอบ
                      </button>
                    )}
                  </div>
                  <input
                    type="color"
                    value={settings.theme.totalTasksCardBorder && settings.theme.totalTasksCardBorder !== 'transparent' ? settings.theme.totalTasksCardBorder : '#CBD5E1'}
                    onChange={(e) => updateSettings({ theme: { totalTasksCardBorder: e.target.value } as any })}
                    className="w-full h-6 rounded border p-0.5 cursor-pointer"
                  />
                </div>
              </div>

              {/* Due Today Color Box */}
              <div className="p-2.5 bg-white border border-slate-200 rounded-xl space-y-2 text-xs">
                <span className="font-bold text-amber-900 block border-b pb-1">2. ครบกำหนดวันนี้</span>
                <div className="grid grid-cols-2 gap-1.5">
                  <div>
                    <span className="text-[10px] text-slate-500 block mb-0.5">สีพื้นหลัง</span>
                    <input
                      type="color"
                      value={settings.theme.dueTodayCardBg || '#FEF3C7'}
                      onChange={(e) => updateSettings({ theme: { dueTodayCardBg: e.target.value } as any })}
                      className="w-full h-6 rounded border p-0.5 cursor-pointer"
                    />
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 block mb-0.5">สีตัวอักษร</span>
                    <input
                      type="color"
                      value={settings.theme.dueTodayCardText || '#92400E'}
                      onChange={(e) => updateSettings({ theme: { dueTodayCardText: e.target.value } as any })}
                      className="w-full h-6 rounded border p-0.5 cursor-pointer"
                    />
                  </div>
                </div>
                <div>
                  <div className="flex items-center justify-between mb-0.5">
                    <span className="text-[10px] text-slate-500">สีกรอบ</span>
                    {settings.theme.dueTodayCardBorder && settings.theme.dueTodayCardBorder !== 'transparent' && (
                      <button
                        type="button"
                        onClick={() => updateSettings({ theme: { dueTodayCardBorder: 'transparent' } as any })}
                        className="text-[9px] text-rose-600 hover:underline font-bold"
                      >
                        ลบสีกรอบ
                      </button>
                    )}
                  </div>
                  <input
                    type="color"
                    value={settings.theme.dueTodayCardBorder && settings.theme.dueTodayCardBorder !== 'transparent' ? settings.theme.dueTodayCardBorder : '#FDE68A'}
                    onChange={(e) => updateSettings({ theme: { dueTodayCardBorder: e.target.value } as any })}
                    className="w-full h-6 rounded border p-0.5 cursor-pointer"
                  />
                </div>
              </div>

              {/* Completed Color Box */}
              <div className="p-2.5 bg-white border border-slate-200 rounded-xl space-y-2 text-xs">
                <span className="font-bold text-emerald-900 block border-b pb-1">3. ทำเสร็จแล้ว</span>
                <div className="grid grid-cols-2 gap-1.5">
                  <div>
                    <span className="text-[10px] text-slate-500 block mb-0.5">สีพื้นหลัง</span>
                    <input
                      type="color"
                      value={settings.theme.completedCardBg || '#D1FAE5'}
                      onChange={(e) => updateSettings({ theme: { completedCardBg: e.target.value } as any })}
                      className="w-full h-6 rounded border p-0.5 cursor-pointer"
                    />
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 block mb-0.5">สีตัวอักษร</span>
                    <input
                      type="color"
                      value={settings.theme.completedCardText || '#065F46'}
                      onChange={(e) => updateSettings({ theme: { completedCardText: e.target.value } as any })}
                      className="w-full h-6 rounded border p-0.5 cursor-pointer"
                    />
                  </div>
                </div>
                <div>
                  <div className="flex items-center justify-between mb-0.5">
                    <span className="text-[10px] text-slate-500">สีกรอบ</span>
                    {settings.theme.completedCardBorder && settings.theme.completedCardBorder !== 'transparent' && (
                      <button
                        type="button"
                        onClick={() => updateSettings({ theme: { completedCardBorder: 'transparent' } as any })}
                        className="text-[9px] text-rose-600 hover:underline font-bold"
                      >
                        ลบสีกรอบ
                      </button>
                    )}
                  </div>
                  <input
                    type="color"
                    value={settings.theme.completedCardBorder && settings.theme.completedCardBorder !== 'transparent' ? settings.theme.completedCardBorder : '#A7F3D0'}
                    onChange={(e) => updateSettings({ theme: { completedCardBorder: e.target.value } as any })}
                    className="w-full h-6 rounded border p-0.5 cursor-pointer"
                  />
                </div>
              </div>

              {/* Progress Color Box */}
              <div className="p-2.5 bg-white border border-slate-200 rounded-xl space-y-2 text-xs">
                <span className="font-bold text-indigo-900 block border-b pb-1">4. กำลังทำ</span>
                <div className="grid grid-cols-2 gap-1.5">
                  <div>
                    <span className="text-[10px] text-slate-500 block mb-0.5">สีพื้นหลัง</span>
                    <input
                      type="color"
                      value={settings.theme.progressCardBg || '#EEF2FF'}
                      onChange={(e) => updateSettings({ theme: { progressCardBg: e.target.value } as any })}
                      className="w-full h-6 rounded border p-0.5 cursor-pointer"
                    />
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 block mb-0.5">สีตัวอักษร</span>
                    <input
                      type="color"
                      value={settings.theme.progressCardText || '#3730A3'}
                      onChange={(e) => updateSettings({ theme: { progressCardText: e.target.value } as any })}
                      className="w-full h-6 rounded border p-0.5 cursor-pointer"
                    />
                  </div>
                </div>
                <div>
                  <div className="flex items-center justify-between mb-0.5">
                    <span className="text-[10px] text-slate-500">สีกรอบ</span>
                    {settings.theme.progressCardBorder && settings.theme.progressCardBorder !== 'transparent' && (
                      <button
                        type="button"
                        onClick={() => updateSettings({ theme: { progressCardBorder: 'transparent' } as any })}
                        className="text-[9px] text-rose-600 hover:underline font-bold"
                      >
                        ลบสีกรอบ
                      </button>
                    )}
                  </div>
                  <input
                    type="color"
                    value={settings.theme.progressCardBorder && settings.theme.progressCardBorder !== 'transparent' ? settings.theme.progressCardBorder : '#C7D2FE'}
                    onChange={(e) => updateSettings({ theme: { progressCardBorder: e.target.value } as any })}
                    className="w-full h-6 rounded border p-0.5 cursor-pointer"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Dynamic Summary Content Render */}
        {summaryStyle === 'grid' && (
          /* Format 1: 4 Modern Grid Cards */
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {/* Card 1: งานทั้งหมด */}
            <div
              style={{
                backgroundColor: settings.theme.totalTasksCardBg || '#F8FAFC',
                color: settings.theme.totalTasksCardText || '#0F172A',
                borderColor: settings.theme.totalTasksCardBorder && settings.theme.totalTasksCardBorder !== 'transparent' ? settings.theme.totalTasksCardBorder : 'transparent',
              }}
              className="p-4 rounded-2xl border shadow-xs transition-colors hover:shadow-md"
            >
              <div className="flex items-center justify-between mb-2 opacity-80">
                <span className="text-xs font-semibold uppercase tracking-wider">งานทั้งหมด</span>
                <div className="p-2 bg-black/5 rounded-xl">
                  <FileText className="w-4 h-4" />
                </div>
              </div>
              <div className="text-2xl font-bold">{totalTasks}</div>
              <p className="text-[11px] opacity-70 mt-1">รายการสะสมในระบบ</p>
            </div>

            {/* Card 2: งานที่ครบกำหนดวันนี้ */}
            <div
              style={{
                backgroundColor: settings.theme.dueTodayCardBg || '#FEF3C7',
                color: settings.theme.dueTodayCardText || '#92400E',
                borderColor: settings.theme.dueTodayCardBorder && settings.theme.dueTodayCardBorder !== 'transparent' ? settings.theme.dueTodayCardBorder : 'transparent',
              }}
              className="p-4 rounded-2xl border shadow-xs transition-colors hover:shadow-md"
            >
              <div className="flex items-center justify-between mb-2 opacity-80">
                <span className="text-xs font-semibold uppercase tracking-wider">ครบกำหนดวันนี้</span>
                <div className="p-2 bg-black/5 rounded-xl">
                  <AlertCircle className="w-4 h-4" />
                </div>
              </div>
              <div className="text-2xl font-bold">{dueTodayTasks}</div>
              <p className="text-[11px] font-medium mt-1 opacity-90">ต้องส่ง/ทำในวันนี้</p>
            </div>

            {/* Card 3: ทำเสร็จแล้ว */}
            <div
              style={{
                backgroundColor: settings.theme.completedCardBg || '#D1FAE5',
                color: settings.theme.completedCardText || '#065F46',
                borderColor: settings.theme.completedCardBorder && settings.theme.completedCardBorder !== 'transparent' ? settings.theme.completedCardBorder : 'transparent',
              }}
              className="p-4 rounded-2xl border shadow-xs transition-colors hover:shadow-md"
            >
              <div className="flex items-center justify-between mb-2 opacity-80">
                <span className="text-xs font-semibold uppercase tracking-wider">ทำเสร็จแล้ว</span>
                <div className="p-2 bg-black/5 rounded-xl">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
              </div>
              <div className="text-2xl font-bold">{completedTasks}</div>
              <p className="text-[11px] font-medium mt-1 opacity-90">
                {totalTasks > 0 ? `${Math.round((completedTasks / totalTasks) * 100)}% สำเร็จแล้ว` : '0%'}
              </p>
            </div>

            {/* Card 4: กำลังทำ % */}
            <div
              style={{
                backgroundColor: settings.theme.progressCardBg || '#EEF2FF',
                color: settings.theme.progressCardText || '#3730A3',
                borderColor: settings.theme.progressCardBorder && settings.theme.progressCardBorder !== 'transparent' ? settings.theme.progressCardBorder : 'transparent',
              }}
              className="p-4 rounded-2xl border shadow-xs transition-colors hover:shadow-md"
            >
              <div className="flex items-center justify-between mb-2 opacity-80">
                <span className="text-xs font-semibold uppercase tracking-wider">กำลังทำ</span>
                <div className="p-2 bg-black/5 rounded-xl">
                  <Clock className="w-4 h-4" />
                </div>
              </div>
              <div className="text-2xl font-bold">{inProgressPercentage}%</div>
              <p className="text-[11px] font-medium mt-1 opacity-90">{inProgressCount} งานระหว่างดำเนินการ</p>
            </div>
          </div>
        )}

        {summaryStyle === 'bar' && (
          /* Format 2: Progress Gauge Banner Bar */
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/90 space-y-3">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-indigo-600 text-white flex items-center justify-center font-black text-lg shadow-sm shrink-0">
                  {totalTasks > 0 ? `${Math.round((completedTasks / totalTasks) * 100)}%` : '0%'}
                </div>
                <div>
                  <h4 className="font-bold text-slate-800 text-sm">ความคืบหน้ารวมทั้งหมด</h4>
                  <p className="text-xs text-slate-500">
                    ทำเสร็จแล้ว {completedTasks} จาก {totalTasks} งาน ({inProgressCount} งานกำลังทำอยู่)
                  </p>
                </div>
              </div>

              {/* Stat Chips */}
              <div className="flex items-center gap-2 flex-wrap">
                <div className="px-3 py-1.5 bg-white rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-slate-400" />
                  <span>ทั้งหมด: <strong className="text-slate-900">{totalTasks}</strong></span>
                </div>
                <div className="px-3 py-1.5 bg-amber-50 rounded-xl border border-amber-200 text-xs font-semibold text-amber-800 flex items-center gap-1.5">
                  <AlertCircle className="w-3.5 h-3.5 text-amber-600" />
                  <span>วันนี้: <strong className="text-amber-900">{dueTodayTasks}</strong></span>
                </div>
                <div className="px-3 py-1.5 bg-emerald-50 rounded-xl border border-emerald-200 text-xs font-semibold text-emerald-800 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>เสร็จ: <strong className="text-emerald-900">{completedTasks}</strong></span>
                </div>
                <div className="px-3 py-1.5 bg-indigo-50 rounded-xl border border-indigo-200 text-xs font-semibold text-indigo-800 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-indigo-600" />
                  <span>กำลังทำ: <strong className="text-indigo-900">{inProgressPercentage}%</strong></span>
                </div>
              </div>
            </div>

            {/* Visual Progress Line */}
            <div className="w-full bg-slate-200 rounded-full h-3 overflow-hidden flex">
              <div
                style={{ width: `${totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0}%` }}
                className="bg-emerald-500 h-full transition-all duration-500"
                title="เสร็จแล้ว"
              />
              <div
                style={{ width: `${totalTasks > 0 ? (inProgressCount / totalTasks) * 100 : 0}%` }}
                className="bg-indigo-500 h-full transition-all duration-500"
                title="กำลังทำ"
              />
            </div>
          </div>
        )}

        {summaryStyle === 'bento' && (
          /* Format 3: Bento Box Grid Layout */
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {/* Bento Main Gauge Box */}
            <div className="p-4 bg-gradient-to-br from-indigo-900 to-slate-900 text-white rounded-2xl shadow-sm flex flex-col justify-between space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-indigo-200 uppercase tracking-wide">ความคืบหน้ารวม</span>
                <Sparkles className="w-4 h-4 text-amber-400" />
              </div>
              <div className="flex items-end justify-between">
                <div>
                  <div className="text-3xl font-black text-white">
                    {totalTasks > 0 ? `${Math.round((completedTasks / totalTasks) * 100)}%` : '0%'}
                  </div>
                  <p className="text-[11px] text-indigo-200 mt-0.5">
                    {completedTasks} จาก {totalTasks} งานเสร็จสมบูรณ์
                  </p>
                </div>
                <div className="w-12 h-12 rounded-full border-4 border-indigo-400/40 border-t-indigo-400 flex items-center justify-center font-bold text-xs">
                  {completedTasks}/{totalTasks}
                </div>
              </div>
              <div className="w-full bg-indigo-950/80 rounded-full h-2 overflow-hidden">
                <div
                  style={{ width: `${totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0}%` }}
                  className="bg-emerald-400 h-full rounded-full transition-all duration-500"
                />
              </div>
            </div>

            {/* Bento Right Stats Subgrid (Spans 2 cols) */}
            <div className="md:col-span-2 grid grid-cols-3 gap-3">
              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl flex flex-col justify-between">
                <div className="flex items-center justify-between text-slate-500">
                  <span className="text-[11px] font-bold">ทั้งหมด</span>
                  <FileText className="w-4 h-4 text-slate-400" />
                </div>
                <div className="text-2xl font-black text-slate-800 mt-2">{totalTasks}</div>
                <span className="text-[10px] text-slate-500">รายการงานสะสม</span>
              </div>

              <div className="p-3.5 bg-amber-50/70 border border-amber-200/80 rounded-2xl flex flex-col justify-between">
                <div className="flex items-center justify-between text-amber-700">
                  <span className="text-[11px] font-bold">ครบกำหนดวันนี้</span>
                  <AlertCircle className="w-4 h-4 text-amber-500" />
                </div>
                <div className="text-2xl font-black text-amber-900 mt-2">{dueTodayTasks}</div>
                <span className="text-[10px] text-amber-700 font-medium">ต้องส่งภายในวันนี้</span>
              </div>

              <div className="p-3.5 bg-emerald-50/70 border border-emerald-200/80 rounded-2xl flex flex-col justify-between">
                <div className="flex items-center justify-between text-emerald-700">
                  <span className="text-[11px] font-bold">สำเร็จแล้ว</span>
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                </div>
                <div className="text-2xl font-black text-emerald-900 mt-2">{completedTasks}</div>
                <span className="text-[10px] text-emerald-700 font-medium">ทำเสร็จเรียบร้อย</span>
              </div>
            </div>
          </div>
        )}

        {summaryStyle === 'pills' && (
          /* Format 4: Pill Badges Chips Row */
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
            <div className="flex-1 min-w-[140px] p-3 bg-slate-100 rounded-2xl border border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-white rounded-xl text-slate-600 shadow-2xs">
                  <FileText className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-500 uppercase block">งานทั้งหมด</span>
                  <span className="text-base font-black text-slate-900">{totalTasks} งาน</span>
                </div>
              </div>
            </div>

            <div className="flex-1 min-w-[140px] p-3 bg-amber-50 rounded-2xl border border-amber-200/80 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-amber-100 text-amber-700 rounded-xl shadow-2xs">
                  <AlertCircle className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-[10px] font-bold text-amber-700 uppercase block">ครบวันนี้</span>
                  <span className="text-base font-black text-amber-900">{dueTodayTasks} งาน</span>
                </div>
              </div>
            </div>

            <div className="flex-1 min-w-[140px] p-3 bg-emerald-50 rounded-2xl border border-emerald-200/80 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-emerald-100 text-emerald-700 rounded-xl shadow-2xs">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-[10px] font-bold text-emerald-700 uppercase block">ทำเสร็จแล้ว</span>
                  <span className="text-base font-black text-emerald-900">{completedTasks} งาน</span>
                </div>
              </div>
            </div>

            <div className="flex-1 min-w-[140px] p-3 bg-indigo-50 rounded-2xl border border-indigo-200/80 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-indigo-100 text-indigo-700 rounded-xl shadow-2xs">
                  <Clock className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-[10px] font-bold text-indigo-700 uppercase block">กำลังทำ</span>
                  <span className="text-base font-black text-indigo-900">{inProgressPercentage}%</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {summaryStyle === 'minimal' && (
          /* Format 5: Minimalist Stat Bar */
          <div className="py-2.5 px-4 bg-slate-50 rounded-2xl border border-slate-200/80 flex items-center justify-between flex-wrap gap-3 text-xs">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-slate-400" />
              <span className="text-slate-500 font-medium">งานทั้งหมด:</span>
              <span className="font-bold text-slate-800">{totalTasks}</span>
            </div>

            <div className="hidden sm:block text-slate-300">|</div>

            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
              <span className="text-slate-500 font-medium">ครบกำหนดวันนี้:</span>
              <span className="font-bold text-amber-700">{dueTodayTasks}</span>
            </div>

            <div className="hidden sm:block text-slate-300">|</div>

            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
              <span className="text-slate-500 font-medium">ทำเสร็จแล้ว:</span>
              <span className="font-bold text-emerald-700">{completedTasks}</span>
            </div>

            <div className="hidden sm:block text-slate-300">|</div>

            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-indigo-500" />
              <span className="text-slate-500 font-medium">อัตราความสำเร็จ:</span>
              <span className="font-bold text-indigo-700">
                {totalTasks > 0 ? `${Math.round((completedTasks / totalTasks) * 100)}%` : '0%'}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Filter & Search Toolbar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm space-y-3">
        <div className="flex flex-col md:flex-row items-center gap-3">
          {/* Search Input */}
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="ค้นหางาน หรือหมายเหตุ..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-slate-50 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
            />
          </div>

          {/* Filter Dropdowns */}
          <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
            {/* Filter Category */}
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            >
              <option value="all">หมวดหมู่ทั้งหมด</option>
              {settings.categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.icon} {c.name}
                </option>
              ))}
            </select>

            {/* Filter Priority */}
            <select
              value={selectedPriority}
              onChange={(e) => setSelectedPriority(e.target.value)}
              className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            >
              <option value="all">ความสำคัญทั้งหมด</option>
              {settings.priorities.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>

            {/* Filter Status */}
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            >
              <option value="all">สถานะทั้งหมด</option>
              {settings.statuses.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Task List */}
      <div className="space-y-3">
        {filteredTasks.length === 0 ? (
          <div className="bg-white p-12 text-center rounded-2xl border border-dashed border-slate-200 space-y-3">
            <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mx-auto text-slate-400">
              <CheckSquare className="w-6 h-6" />
            </div>
            <p className="text-slate-600 font-semibold">ไม่พบรายการงานตามเงื่อนไขที่เลือก</p>
            <p className="text-xs text-slate-400">ลองปรับการค้นหาหรือกดปุ่ม "สร้างงานใหม่"</p>
          </div>
        ) : (
          filteredTasks.map((task) => {
            const category = settings.categories.find((c) => c.id === task.categoryId);
            const priority = settings.priorities.find((p) => p.id === task.priorityId);
            const status = settings.statuses.find((s) => s.id === task.statusId);

            return (
              <div
                key={task.id}
                className={`bg-white p-4 rounded-2xl border transition-all duration-200 shadow-sm hover:shadow flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 ${
                  task.completed ? 'border-slate-100 opacity-75 bg-slate-50/50' : 'border-slate-200/80 hover:border-indigo-300'
                }`}
                style={
                  task.color && !task.completed
                    ? {
                        borderLeftWidth: '5px',
                        borderLeftColor: task.color,
                        backgroundColor: `${task.color}04`,
                      }
                    : undefined
                }
              >
                <div className="flex items-start gap-3 flex-1 min-w-0">
                  {/* Complete Checkbox */}
                  <button
                    onClick={() => toggleTaskComplete(task.id)}
                    className={`mt-0.5 w-6 h-6 rounded-lg border flex items-center justify-center transition-all shrink-0 ${
                      task.completed
                        ? 'bg-emerald-500 border-emerald-500 text-white'
                        : 'border-slate-300 hover:border-indigo-500 bg-white'
                    }`}
                    style={
                      task.color && !task.completed
                        ? { borderColor: `${task.color}80` }
                        : undefined
                    }
                  >
                    {task.completed && <Check className="w-4 h-4 stroke-[3]" />}
                  </button>

                  {/* Title & Info */}
                  <div className="space-y-1.5 min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xl leading-none">{task.emoji || '📌'}</span>
                      <h3
                        onClick={() => setViewingTask(task)}
                        className={`font-semibold text-sm cursor-pointer hover:text-indigo-600 transition-colors ${
                          task.completed ? 'line-through text-slate-400' : 'text-slate-800'
                        }`}
                      >
                        {task.title}
                      </h3>
                      {task.color && (
                        <span
                          className="w-2.5 h-2.5 rounded-full border border-black/10 shrink-0"
                          style={{ backgroundColor: task.color }}
                          title={`สีรายการ: ${task.color}`}
                        />
                      )}
                    </div>

                    <div className="flex items-center gap-2 flex-wrap text-xs text-slate-500">
                      {/* Task Color Badge */}
                      {task.color && (
                        <span
                          className="px-2 py-0.5 rounded-full text-[10px] font-bold flex items-center gap-1 border"
                          style={{
                            backgroundColor: `${task.color}15`,
                            color: task.color,
                            borderColor: `${task.color}35`,
                          }}
                        >
                          <span className="w-2 h-2 rounded-full" style={{ backgroundColor: task.color }}></span>
                          <span>สีรายการ</span>
                        </span>
                      )}

                      {/* Category Badge */}
                      {category && (
                        <span
                          className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold flex items-center gap-1 border"
                          style={{
                            backgroundColor: `${category.color}15`,
                            color: category.color,
                            borderColor: `${category.color}30`,
                          }}
                        >
                          <span>{category.icon}</span>
                          <span>{category.name}</span>
                        </span>
                      )}

                      {/* Priority Badge */}
                      {priority && (
                        <span
                          className="px-2 py-0.5 rounded-md text-[11px] font-semibold"
                          style={{
                            backgroundColor: `${priority.color}15`,
                            color: priority.color,
                          }}
                        >
                          {priority.name}
                        </span>
                      )}

                      {/* Status Badge */}
                      {status && (
                        <span
                          className="px-2 py-0.5 rounded-md text-[11px] font-medium"
                          style={{
                            backgroundColor: `${status.color}15`,
                            color: status.color,
                          }}
                        >
                          {status.name}
                        </span>
                      )}

                      {/* Dates */}
                      <span className="text-[11px] text-slate-400 flex items-center gap-1 ml-auto sm:ml-0">
                        <CalendarIcon className="w-3 h-3" />
                        <span>{task.startDate} ถึง {task.dueDate}</span>
                      </span>
                    </div>

                    {task.note && (
                      <p className="text-xs text-slate-500 line-clamp-1 italic bg-slate-50 p-1.5 rounded-lg border border-slate-100">
                        "{task.note}"
                      </p>
                    )}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-1 self-end sm:self-center shrink-0">
                  <button
                    onClick={() => handleOpenEditModal(task)}
                    className="p-2 rounded-xl text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                    title="แก้ไข"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => deleteTask(task.id)}
                    className="p-2 rounded-xl text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                    title="ลบ"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Add / Edit Task Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg p-6 border border-slate-100 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-lg font-bold text-slate-800">
                {editingTask ? 'แก้ไขงาน' : 'สร้างงานใหม่'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-sm font-semibold"
              >
                ปิด
              </button>
            </div>

            <form onSubmit={handleSaveTask} className="space-y-4">
              {/* Title & Emoji Selector */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">ชื่องาน (Task Title)</label>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsEmojiPickerOpen(true)}
                    className="p-2.5 bg-slate-100 hover:bg-indigo-50 border border-slate-200 rounded-xl text-2xl flex items-center justify-center transition-colors shrink-0"
                    title="เลือกอิโมจิ"
                  >
                    {formEmoji}
                  </button>
                  <input
                    type="text"
                    required
                    placeholder="เช่น ส่งรายงานสรุปประจำสัปดาห์..."
                    value={formTitle}
                    onChange={(e) => setFormTitle(e.target.value)}
                    className="flex-1 px-3.5 py-2.5 bg-slate-50 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 font-medium"
                  />
                </div>
              </div>

              {/* Task Color Selector */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center justify-between">
                  <span>กำหนดสีของรายการ (Task Theme Color)</span>
                  <span className="font-mono text-[11px] text-slate-400">{formColor}</span>
                </label>
                <div className="flex items-center gap-2 flex-wrap bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                  {['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899', '#14B8A6', '#6366F1', '#64748B'].map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setFormColor(c)}
                      className={`w-7 h-7 rounded-full border-2 transition-transform ${
                        formColor === c ? 'scale-110 border-slate-900 shadow-xs' : 'border-white hover:scale-105'
                      }`}
                      style={{ backgroundColor: c }}
                    />
                  ))}
                  <div className="flex items-center gap-1.5 ml-auto pl-2 border-l border-slate-200">
                    <span className="text-[10px] text-slate-400">กำหนดเอง:</span>
                    <input
                      type="color"
                      value={formColor}
                      onChange={(e) => setFormColor(e.target.value)}
                      className="w-7 h-7 p-0 border-0 rounded cursor-pointer bg-transparent"
                    />
                  </div>
                </div>
              </div>

              {/* Category & Priority */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">หมวดหมู่ (Category)</label>
                  <select
                    value={formCategoryId}
                    onChange={(e) => setFormCategoryId(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  >
                    {settings.categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.icon} {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">ระดับความสำคัญ (Priority)</label>
                  <select
                    value={formPriorityId}
                    onChange={(e) => setFormPriorityId(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  >
                    {settings.priorities.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Status */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">สถานะ (Status)</label>
                <select
                  value={formStatusId}
                  onChange={(e) => setFormStatusId(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                >
                  {settings.statuses.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Start & Due Date */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">วันเริ่มงาน (Start Date)</label>
                  <input
                    type="date"
                    required
                    value={formStartDate}
                    onChange={(e) => setFormStartDate(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">วันสิ้นสุด (Due Date)</label>
                  <input
                    type="date"
                    required
                    value={formDueDate}
                    onChange={(e) => setFormDueDate(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>
              </div>

              {/* Note */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">หมายเหตุ / รายละเอียดงาน (Notes)</label>
                <textarea
                  rows={3}
                  placeholder="รายละเอียดเพิ่มเติม หรือข้อความเตือนความจำ..."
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
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl transition-colors"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-xl shadow-sm transition-all active:scale-95"
                >
                  บันทึกงาน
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
        onSelectEmoji={(selected) => setFormEmoji(selected)}
      />

      {/* Viewing Detail Modal */}
      {viewingTask && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6 border border-slate-100 space-y-4">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <span className="text-3xl">{viewingTask.emoji || '📌'}</span>
                <div>
                  <h3 className="text-base font-bold text-slate-900">{viewingTask.title}</h3>
                  <p className="text-xs text-slate-400">
                    {viewingTask.startDate} ถึง {viewingTask.dueDate}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setViewingTask(null)}
                className="text-slate-400 hover:text-slate-600 text-sm font-semibold"
              >
                ปิด
              </button>
            </div>

            {viewingTask.note && (
              <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-100 text-xs text-slate-700 space-y-1">
                <p className="font-semibold text-slate-500">หมายเหตุ:</p>
                <p className="whitespace-pre-wrap">{viewingTask.note}</p>
              </div>
            )}

            <div className="flex items-center justify-between pt-2">
              <button
                onClick={() => {
                  toggleTaskComplete(viewingTask.id);
                  setViewingTask(null);
                }}
                className={`px-4 py-2 text-xs font-semibold rounded-xl flex items-center gap-2 ${
                  viewingTask.completed ? 'bg-amber-100 text-amber-800' : 'bg-emerald-600 text-white'
                }`}
              >
                {viewingTask.completed ? 'เปลี่ยนเป็นยังไม่เสร็จ' : 'ทํามาร์กทำเสร็จแล้ว'}
              </button>
              <button
                onClick={() => {
                  handleOpenEditModal(viewingTask);
                  setViewingTask(null);
                }}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl"
              >
                แก้ไขข้อมูล
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
