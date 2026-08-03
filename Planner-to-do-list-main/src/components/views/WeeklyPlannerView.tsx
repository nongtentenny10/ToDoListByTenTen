import React, { useState } from 'react';
import { 
  BookOpen, Calendar as CalendarIcon, GlassWater, Smile, Sun, Utensils, Image as ImageIcon, 
  ChevronLeft, ChevronRight, BarChart2, Plus, Trash2, Upload, Sparkles, FileText, Layers, LayoutGrid
} from 'lucide-react';
import { usePlanner } from '../../context/PlannerContext';
import { WeeklyPlannerEntry } from '../../types/planner';

const defaultMoodOptions = [
  { emoji: '😊', label: 'มีความสุข (Happy)' },
  { emoji: '🥳', label: 'ตื่นเต้น/สนุก (Excited)' },
  { emoji: '😌', label: 'ผ่อนคลาย (Relaxed)' },
  { emoji: '😴', label: 'เหนื่อยล้า (Tired)' },
  { emoji: '😤', label: 'เครียด/หงุดหงิด (Stressed)' },
  { emoji: '🥺', label: 'เหงา/ซึม (Sad)' },
];

const defaultWeatherOptions = [
  { emoji: '☀️', label: 'แดดจัด (Sunny)' },
  { emoji: '⛅', label: 'มีเมฆมาก (Partly Cloudy)' },
  { emoji: '🌧️', label: 'ฝนตก (Rainy)' },
  { emoji: '⛈️', label: 'พายุฝน (Thunderstorm)' },
  { emoji: '❄️', label: 'อากาศเย็น (Cool)' },
  { emoji: '💨', label: 'ลมแรง (Windy)' },
];

export const WeeklyPlannerView: React.FC = () => {
  const { weeklyEntries, saveWeeklyEntry, settings } = usePlanner();

  // Active Selected Date
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);

  // Monthly Overview Modal State
  const [isOverviewOpen, setIsOverviewOpen] = useState(false);

  // View mode for Weekly Daily strip: 'detailed' (full 6 items) or 'compact'
  const [weeklyViewMode, setWeeklyViewMode] = useState<'detailed' | 'compact'>('detailed');

  // Current Entry State for selected date
  const entry: WeeklyPlannerEntry = weeklyEntries[selectedDate] || {
    date: selectedDate,
    mood: defaultMoodOptions[0],
    weather: defaultWeatherOptions[0],
    waterGlasses: 4,
    meals: { breakfast: '', lunch: '', dinner: '', snack: '' },
    note: '',
    photos: [],
  };

  // Date Navigator Helpers
  const shiftDate = (days: number) => {
    const d = new Date(selectedDate);
    d.setDate(d.getDate() + days);
    setSelectedDate(d.toISOString().split('T')[0]);
  };

  // Format Display Date
  const formatDisplayDate = (dateStr: string) => {
    const d = new Date(dateStr);
    const dayName = d.toLocaleDateString('th-TH', { weekday: 'long' });
    const dayNum = d.getDate();
    const monthName = d.toLocaleDateString('th-TH', { month: 'long' });
    let year = d.getFullYear();
    if (settings.dateFormat === 'BE') year += 543;
    return `${dayName}ที่ ${dayNum} ${monthName} ${year}`;
  };

  // Handlers for modifying current entry
  const updateEntry = (partial: Partial<WeeklyPlannerEntry>) => {
    const currentMeals = entry.meals || { breakfast: '', lunch: '', dinner: '', snack: '' };
    saveWeeklyEntry({
      ...entry,
      ...partial,
      meals: partial.meals ? { ...currentMeals, ...partial.meals } : currentMeals,
    });
  };

  // Handle Photo Upload (Convert file to base64)
  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const file = files[0];
    const reader = new FileReader();
    reader.onload = (event) => {
      const base64 = event.target?.result as string;
      if (base64) {
        updateEntry({
          photos: [...(entry.photos || []), base64],
        });
      }
    };
    reader.readAsDataURL(file);
  };

  const removePhoto = (index: number) => {
    const updated = [...(entry.photos || [])];
    updated.splice(index, 1);
    updateEntry({ photos: updated });
  };

  // 7-Day Week Calculation for Weekly Daily Strip
  const getWeekDays = (currentDateStr: string) => {
    const d = new Date(currentDateStr);
    const dayOfWeek = d.getDay(); // 0 = Sun
    const sun = new Date(d);
    sun.setDate(d.getDate() - dayOfWeek);

    const week = [];
    for (let i = 0; i < 7; i++) {
      const day = new Date(sun);
      day.setDate(sun.getDate() + i);
      const dateStr = day.toISOString().split('T')[0];
      week.push({
        dateStr,
        dayNumber: day.getDate(),
        dayNameEn: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][i],
        dayNameTh: ['อา.', 'จ.', 'อ.', 'พ.', 'พฤ.', 'ศ.', 'ส.'][i],
        isToday: dateStr === new Date().toISOString().split('T')[0],
        isSelected: dateStr === currentDateStr,
        entry: weeklyEntries[dateStr],
      });
    }
    return week;
  };

  const weekDays = getWeekDays(selectedDate);

  // Monthly Overview Stats
  const currentMonthEntries: WeeklyPlannerEntry[] = (Object.values(weeklyEntries) as WeeklyPlannerEntry[]).filter(
    (e: WeeklyPlannerEntry) => e.date && e.date.substring(0, 7) === selectedDate.substring(0, 7)
  );

  const totalMonthlyWater = currentMonthEntries.reduce((acc, curr) => acc + (curr.waterGlasses || 0), 0);

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Weekly & Daily Planner</h2>
            <span className="px-3 py-1 bg-indigo-600 text-white text-xs font-black rounded-full shadow-xs tracking-wide">
              Weekly daily
            </span>
          </div>
          <p className="text-sm text-slate-500 mt-1">
            เลือกวันจากแถบ Weekly daily หรือเลือกวันที่เพื่อบันทึกข้อมูลประจำวัน (ระบบบันทึกให้อัตโนมัติ)
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsOverviewOpen(true)}
          className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-2xl flex items-center gap-2 transition-colors shrink-0"
        >
          <BarChart2 className="w-4 h-4 text-indigo-600" />
          <span>ดูสรุปประจำเดือน</span>
        </button>
      </div>

      {/* 7-Day Weekly Daily Interactive Overview */}
      <div className="bg-white p-4.5 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-slate-800 font-bold text-sm">
            <CalendarIcon className="w-4.5 h-4.5 text-indigo-600" />
            <span>Weekly daily (แสดงผลรายสัปดาห์)</span>
            <span className="text-xs font-normal text-slate-500 hidden md:inline">
              • สรุป 6 หมวด (อารมณ์, สภาพอากาศ, ดื่มน้ำ, มื้ออาหาร, บันทึก, รูปภาพ)
            </span>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {/* View Mode Switcher */}
            <div className="flex items-center bg-slate-100 p-0.5 rounded-xl border border-slate-200/70">
              <button
                type="button"
                onClick={() => setWeeklyViewMode('detailed')}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold flex items-center gap-1 transition-all ${
                  weeklyViewMode === 'detailed'
                    ? 'bg-white text-indigo-700 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
                title="แสดงผลครบ 6 หมวด"
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>แสดง 6 หมวด</span>
              </button>
              <button
                type="button"
                onClick={() => setWeeklyViewMode('compact')}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold flex items-center gap-1 transition-all ${
                  weeklyViewMode === 'compact'
                    ? 'bg-white text-indigo-700 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
                title="แสดงแบบย่อ"
              >
                <Layers className="w-3.5 h-3.5" />
                <span>แบบย่อ</span>
              </button>
            </div>

            {/* Week Navigators */}
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => shiftDate(-7)}
                className="p-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors text-xs font-semibold flex items-center gap-1"
                title="สัปดาห์ก่อนหน้า"
              >
                <ChevronLeft className="w-4 h-4" />
                <span className="hidden sm:inline">สัปดาห์ก่อน</span>
              </button>
              <button
                type="button"
                onClick={() => setSelectedDate(new Date().toISOString().split('T')[0])}
                className="px-3 py-1 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold transition-colors border border-indigo-200/60"
              >
                วันนี้
              </button>
              <button
                type="button"
                onClick={() => shiftDate(7)}
                className="p-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors text-xs font-semibold flex items-center gap-1"
                title="สัปดาห์ถัดไป"
              >
                <span className="hidden sm:inline">สัปดาห์ถัดไป</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* 7 Days Grid: Detailed or Compact */}
        {weeklyViewMode === 'detailed' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
            {weekDays.map((day) => {
              const mood = day.entry?.mood;
              const weather = day.entry?.weather;
              const water = day.entry?.waterGlasses || 0;

              const mealList: string[] = [];
              if (day.entry?.meals?.breakfast?.trim()) mealList.push('เช้า');
              if (day.entry?.meals?.lunch?.trim()) mealList.push('เที่ยง');
              if (day.entry?.meals?.dinner?.trim()) mealList.push('เย็น');
              if (day.entry?.meals?.snack?.trim()) mealList.push('ว่าง');

              const noteText = day.entry?.note?.trim() || '';
              const photosList = day.entry?.photos || [];

              return (
                <div
                  key={day.dateStr}
                  onClick={() => setSelectedDate(day.dateStr)}
                  className={`p-3 rounded-2xl border text-left cursor-pointer transition-all flex flex-col justify-between gap-2.5 relative ${
                    day.isSelected
                      ? 'bg-indigo-50/70 border-indigo-500 ring-2 ring-indigo-500/20 shadow-md scale-[1.01]'
                      : day.isToday
                      ? 'bg-amber-50/30 border-amber-300/80 hover:border-indigo-400 hover:bg-indigo-50/30'
                      : 'bg-slate-50/60 border-slate-200/80 hover:border-slate-300 hover:bg-white'
                  }`}
                >
                  {/* Day Header */}
                  <div className="flex items-center justify-between border-b border-slate-200/60 pb-2">
                    <div>
                      <span className={`text-[10px] font-bold uppercase block ${day.isSelected ? 'text-indigo-600' : 'text-slate-500'}`}>
                        {day.dayNameEn} ({day.dayNameTh})
                      </span>
                      <span className="text-lg font-black text-slate-900 leading-none">
                        {day.dayNumber}
                      </span>
                    </div>

                    <div className="flex flex-col items-end gap-1">
                      {day.isToday && (
                        <span className="px-1.5 py-0.5 text-[8px] font-black uppercase rounded-full bg-indigo-600 text-white shadow-2xs">
                          Today
                        </span>
                      )}
                      {day.isSelected && !day.isToday && (
                        <span className="px-1.5 py-0.5 text-[8px] font-bold rounded-full bg-indigo-100 text-indigo-700">
                          เลือกอยู่
                        </span>
                      )}
                    </div>
                  </div>

                  {/* 6 Categories Preview */}
                  <div className="space-y-1.5 text-[11px] flex-1">
                    {/* 1. อารมณ์ (Mood) */}
                    <div className="flex items-center gap-1.5 text-slate-700" title={mood?.label || 'ไม่ได้บันทึกอารมณ์'}>
                      <Smile className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                      <span className="font-semibold text-slate-400 text-[10px]">อารมณ์:</span>
                      <span className="font-bold truncate text-slate-800">
                        {mood ? `${mood.emoji} ${mood.label.split(' ')[0]}` : <span className="text-slate-400 font-normal">—</span>}
                      </span>
                    </div>

                    {/* 2. สภาพอากาศ (Weather) */}
                    <div className="flex items-center gap-1.5 text-slate-700" title={weather?.label || 'ไม่ได้บันทึกสภาพอากาศ'}>
                      <Sun className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                      <span className="font-semibold text-slate-400 text-[10px]">อากาศ:</span>
                      <span className="font-bold truncate text-slate-800">
                        {weather ? `${weather.emoji} ${weather.label.split(' ')[0]}` : <span className="text-slate-400 font-normal">—</span>}
                      </span>
                    </div>

                    {/* 3. การดื่มน้ำ (Water Intake) */}
                    <div className="flex items-center gap-1.5 text-slate-700">
                      <GlassWater className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                      <span className="font-semibold text-slate-400 text-[10px]">ดื่มน้ำ:</span>
                      <span className={`font-bold ${water > 0 ? 'text-blue-600' : 'text-slate-400 font-normal'}`}>
                        💧 {water}/8 แก้ว
                      </span>
                    </div>

                    {/* 4. มื้ออาหาร (Meals) */}
                    <div className="flex items-start gap-1.5 text-slate-700">
                      <Utensils className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                      <div className="min-w-0 flex-1">
                        <span className="font-semibold text-slate-400 text-[10px]">มื้ออาหาร: </span>
                        {mealList.length > 0 ? (
                          <span className="font-bold text-emerald-700 text-[10px]">
                            {mealList.length} มื้อ ({mealList.join(',')})
                          </span>
                        ) : (
                          <span className="text-slate-400 text-[10px]">0 มื้อ</span>
                        )}
                      </div>
                    </div>

                    {/* 5. ข้อความบันทึกประจำวัน (Diary Note) */}
                    <div className="flex items-start gap-1.5 text-slate-700">
                      <FileText className="w-3.5 h-3.5 text-purple-500 shrink-0 mt-0.5" />
                      <div className="min-w-0 flex-1">
                        <span className="font-semibold text-slate-400 text-[10px]">บันทึก: </span>
                        {noteText ? (
                          <p className="font-medium text-slate-800 text-[10px] line-clamp-2 italic bg-white/90 p-1 rounded border border-slate-200/60 mt-0.5 leading-snug">
                            "{noteText}"
                          </p>
                        ) : (
                          <span className="text-slate-400 text-[10px]">ไม่มี</span>
                        )}
                      </div>
                    </div>

                    {/* 6. รูปภาพฉบับย่อ (Mini Photos) */}
                    <div className="flex items-start gap-1.5 text-slate-700 pt-1.5 border-t border-slate-200/50">
                      <ImageIcon className="w-3.5 h-3.5 text-rose-500 shrink-0 mt-0.5" />
                      <div className="min-w-0 flex-1">
                        <span className="font-semibold text-slate-400 text-[10px]">รูปภาพ: </span>
                        {photosList.length > 0 ? (
                          <div className="flex items-center gap-1 mt-0.5">
                            {photosList.slice(0, 3).map((imgUrl, i) => (
                              <img
                                key={i}
                                src={imgUrl}
                                alt="mini preview"
                                className="w-5 h-5 object-cover rounded border border-slate-300 shadow-2xs shrink-0"
                              />
                            ))}
                            {photosList.length > 3 && (
                              <span className="text-[9px] font-bold text-slate-500">+{photosList.length - 3}</span>
                            )}
                          </div>
                        ) : (
                          <span className="text-slate-400 text-[10px]">ไม่มีรูป</span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* Compact Strip View */
          <div className="grid grid-cols-7 gap-1.5 sm:gap-2.5">
            {weekDays.map((day) => {
              const hasData =
                day.entry &&
                (day.entry.mood ||
                  day.entry.weather ||
                  (day.entry.waterGlasses && day.entry.waterGlasses > 0) ||
                  day.entry.note ||
                  (day.entry.photos && day.entry.photos.length > 0));

              return (
                <button
                  key={day.dateStr}
                  type="button"
                  onClick={() => setSelectedDate(day.dateStr)}
                  className={`p-2 sm:p-3 rounded-2xl border text-center transition-all flex flex-col items-center justify-between gap-1 min-h-[76px] sm:min-h-[88px] relative ${
                    day.isSelected
                      ? 'bg-indigo-600 text-white border-indigo-600 shadow-md ring-2 ring-indigo-600/20 scale-[1.02]'
                      : day.isToday
                      ? 'bg-indigo-50/70 border-indigo-300 text-slate-900 hover:bg-indigo-100/70'
                      : 'bg-slate-50/70 border-slate-200/80 text-slate-800 hover:bg-slate-100'
                  }`}
                >
                  {/* Today Badge */}
                  {day.isToday && (
                    <span
                      className={`absolute -top-2 px-1.5 py-0.2 text-[8px] font-black uppercase rounded-full tracking-wider ${
                        day.isSelected ? 'bg-white text-indigo-700 shadow-2xs' : 'bg-indigo-600 text-white'
                      }`}
                    >
                      Today
                    </span>
                  )}

                  <span
                    className={`text-[10px] sm:text-xs font-bold uppercase ${
                      day.isSelected ? 'text-indigo-100' : 'text-slate-500'
                    }`}
                  >
                    {day.dayNameEn} ({day.dayNameTh})
                  </span>

                  <span
                    className={`text-base sm:text-lg font-black leading-none ${
                      day.isSelected ? 'text-white' : 'text-slate-900'
                    }`}
                  >
                    {day.dayNumber}
                  </span>

                  {/* Day Summary Indicator */}
                  <div className="flex items-center justify-center gap-1 text-[11px] min-h-[18px]">
                    {day.entry?.mood?.emoji ? (
                      <span title={day.entry.mood.label}>{day.entry.mood.emoji}</span>
                    ) : day.entry?.weather?.emoji ? (
                      <span title={day.entry.weather.label}>{day.entry.weather.emoji}</span>
                    ) : hasData ? (
                      <span className={`w-1.5 h-1.5 rounded-full ${day.isSelected ? 'bg-white' : 'bg-indigo-500'}`} />
                    ) : (
                      <span className="opacity-0">•</span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Date Navigation Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex items-center justify-between gap-3">
        <button
          onClick={() => shiftDate(-1)}
          className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors flex items-center gap-1 text-xs font-semibold"
        >
          <ChevronLeft className="w-4 h-4" />
          <span className="hidden sm:inline">วันก่อนหน้า</span>
        </button>

        <div className="flex items-center gap-2">
          <CalendarIcon className="w-5 h-5 text-indigo-600" />
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 cursor-pointer"
          />
          <span className="hidden md:inline text-xs font-semibold text-slate-500">
            ({formatDisplayDate(selectedDate)})
          </span>
        </div>

        <button
          onClick={() => shiftDate(1)}
          className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors flex items-center gap-1 text-xs font-semibold"
        >
          <span className="hidden sm:inline">วันถัดไป</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Planner Card Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Mood, Weather, Water */}
        <div className="lg:col-span-5 space-y-4">
          {/* Mood Section */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm space-y-3">
            <div className="flex items-center gap-2 text-slate-800 font-bold text-sm">
              <Smile className="w-4 h-4 text-amber-500" />
              <h3>สติกเกอร์อารมณ์ประจำวัน (Mood)</h3>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {defaultMoodOptions.map((m) => {
                const isSelected = entry.mood?.emoji === m.emoji;
                return (
                  <button
                    key={m.emoji}
                    type="button"
                    onClick={() => updateEntry({ mood: m })}
                    className={`p-2.5 rounded-2xl border flex flex-col items-center justify-center gap-1 transition-all ${
                      isSelected
                        ? 'bg-amber-50 border-amber-400 ring-2 ring-amber-400/20 scale-105'
                        : 'bg-slate-50 border-slate-200/60 hover:bg-slate-100'
                    }`}
                  >
                    <span className="text-2xl">{m.emoji}</span>
                    <span className="text-[10px] font-semibold text-slate-700 text-center line-clamp-1">
                      {m.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Weather Section */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm space-y-3">
            <div className="flex items-center gap-2 text-slate-800 font-bold text-sm">
              <Sun className="w-4 h-4 text-indigo-500" />
              <h3>สติกเกอร์สภาพอากาศ (Weather)</h3>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {defaultWeatherOptions.map((w) => {
                const isSelected = entry.weather?.emoji === w.emoji;
                return (
                  <button
                    key={w.emoji}
                    type="button"
                    onClick={() => updateEntry({ weather: w })}
                    className={`p-2.5 rounded-2xl border flex flex-col items-center justify-center gap-1 transition-all ${
                      isSelected
                        ? 'bg-indigo-50 border-indigo-400 ring-2 ring-indigo-400/20 scale-105'
                        : 'bg-slate-50 border-slate-200/60 hover:bg-slate-100'
                    }`}
                  >
                    <span className="text-2xl">{w.emoji}</span>
                    <span className="text-[10px] font-semibold text-slate-700 text-center line-clamp-1">
                      {w.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Water Intake Tracker */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-slate-800 font-bold text-sm">
                <GlassWater className="w-4 h-4 text-blue-500" />
                <h3>บันทึกการดื่มน้ำ (Water Intake)</h3>
              </div>
              <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-full">
                {entry.waterGlasses || 0} แก้ว
              </span>
            </div>

            {/* Glass Icons Grid */}
            <div className="flex items-center gap-2 flex-wrap py-2">
              {Array.from({ length: 8 }).map((_, idx) => {
                const isDrunk = idx < (entry.waterGlasses || 0);
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => updateEntry({ waterGlasses: isDrunk && idx + 1 === entry.waterGlasses ? idx : idx + 1 })}
                    className={`w-9 h-10 rounded-xl border flex items-center justify-center text-lg transition-all ${
                      isDrunk
                        ? 'bg-blue-500 text-white border-blue-500 scale-105 shadow-sm'
                        : 'bg-slate-50 text-slate-300 border-slate-200 hover:border-blue-300'
                    }`}
                    title={`แก้วที่ ${idx + 1}`}
                  >
                    🥛
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between pt-1">
              <button
                type="button"
                onClick={() => updateEntry({ waterGlasses: Math.max(0, (entry.waterGlasses || 0) - 1) })}
                className="px-3 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg"
              >
                - ลด 1 แก้ว
              </button>
              <button
                type="button"
                onClick={() => updateEntry({ waterGlasses: (entry.waterGlasses || 0) + 1 })}
                className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg shadow-sm"
              >
                + ดื่มน้ำ 1 แก้ว
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Meals, Notes, Photos */}
        <div className="lg:col-span-7 space-y-4">
          {/* Meals Logger */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm space-y-3">
            <div className="flex items-center gap-2 text-slate-800 font-bold text-sm">
              <Utensils className="w-4 h-4 text-emerald-500" />
              <h3>บันทึกมื้ออาหาร (Meals Journal)</h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">🌅 มื้อเช้า (Breakfast)</label>
                <input
                  type="text"
                  placeholder="เช่น โจ๊กหมู, กาแฟดำ..."
                  value={entry.meals?.breakfast || ''}
                  onChange={(e) => updateEntry({ meals: { ...entry.meals, breakfast: e.target.value } })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">☀️ มื้อเที่ยง (Lunch)</label>
                <input
                  type="text"
                  placeholder="เช่น ข้าวผัดกะเพรา, สลัด..."
                  value={entry.meals?.lunch || ''}
                  onChange={(e) => updateEntry({ meals: { ...entry.meals, lunch: e.target.value } })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">🌙 มื้อเย็น (Dinner)</label>
                <input
                  type="text"
                  placeholder="เช่น สเต็กปลา, สุกี้..."
                  value={entry.meals?.dinner || ''}
                  onChange={(e) => updateEntry({ meals: { ...entry.meals, dinner: e.target.value } })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">🍪 อาหารว่าง/ของหวาน (Snack)</label>
                <input
                  type="text"
                  placeholder="เช่น ผลไม้สด, ชาเขียว..."
                  value={entry.meals?.snack || ''}
                  onChange={(e) => updateEntry({ meals: { ...entry.meals, snack: e.target.value } })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>
            </div>
          </div>

          {/* Daily Journal / Notes */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm space-y-3">
            <div className="flex items-center gap-2 text-slate-800 font-bold text-sm">
              <BookOpen className="w-4 h-4 text-purple-500" />
              <h3>ข้อความบันทึกประจำวัน / กิจกรรมที่ทำ (Daily Diary)</h3>
            </div>

            <textarea
              rows={4}
              placeholder="เขียนบันทึกเรื่องราว กิจกรรม หรือความคิดดีๆ ในวันนี้..."
              value={entry.note || ''}
              onChange={(e) => updateEntry({ note: e.target.value })}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 leading-relaxed"
            />
          </div>

          {/* Photos Upload & Preview */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-slate-800 font-bold text-sm">
                <ImageIcon className="w-4 h-4 text-indigo-500" />
                <h3>แนบรูปภาพประจำวัน (Photos)</h3>
              </div>

              <label className="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-600 text-xs font-semibold rounded-xl cursor-pointer flex items-center gap-1.5 transition-colors">
                <Upload className="w-3.5 h-3.5" />
                <span>อัปโหลดรูปภาพ</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  className="hidden"
                />
              </label>
            </div>

            {/* Photos Preview */}
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
              {entry.photos && entry.photos.length > 0 ? (
                entry.photos.map((imgUrl, i) => (
                  <div key={i} className="relative group rounded-xl overflow-hidden aspect-square border border-slate-200">
                    <img src={imgUrl} alt={`Photo ${i}`} className="w-full h-full object-cover" />
                    <button
                      onClick={() => removePhoto(i)}
                      className="absolute top-1 right-1 p-1 bg-red-600 text-white rounded-lg opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))
              ) : (
                <div className="col-span-full bg-slate-50 p-6 rounded-xl border border-dashed border-slate-200 text-center text-xs text-slate-400">
                  ยังไม่ได้แนบรูปภาพสำหรับวันนี้
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Monthly Overview Modal */}
      {isOverviewOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg p-6 border border-slate-100 space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-indigo-600" />
                <span>สรุปภาพรวมประจำเดือน ({selectedDate.substring(0, 7)})</span>
              </h3>
              <button
                onClick={() => setIsOverviewOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-sm font-semibold"
              >
                ปิด
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-blue-50 p-3.5 rounded-2xl border border-blue-100 text-center">
                  <span className="text-blue-600 font-bold block">ดื่มน้ำรวมทั้งเดือน</span>
                  <span className="text-2xl font-extrabold text-blue-900">{totalMonthlyWater} แก้ว</span>
                </div>
                <div className="bg-indigo-50 p-3.5 rounded-2xl border border-indigo-100 text-center">
                  <span className="text-indigo-600 font-bold block">บันทึกทั้งหมด</span>
                  <span className="text-2xl font-extrabold text-indigo-900">{currentMonthEntries.length} วัน</span>
                </div>
              </div>

              <div className="space-y-2">
                <h4 className="font-bold text-slate-700">รายการบันทึกทั้งหมดในเดือนนี้:</h4>
                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {currentMonthEntries.map((e) => (
                    <div key={e.date} className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between">
                      <div>
                        <span className="font-bold text-slate-800">{e.date}</span>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          อารมณ์: {e.mood?.emoji} {e.mood?.label} • ดื่มน้ำ: {e.waterGlasses} แก้ว
                        </p>
                      </div>
                      <button
                        onClick={() => {
                          setSelectedDate(e.date);
                          setIsOverviewOpen(false);
                        }}
                        className="px-2.5 py-1 bg-white border border-slate-200 text-indigo-600 rounded-lg text-[11px] font-semibold"
                      >
                        ดูรายละเอียด
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
