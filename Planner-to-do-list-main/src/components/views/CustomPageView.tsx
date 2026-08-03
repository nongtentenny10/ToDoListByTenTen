import React, { useState } from 'react';
import {
  CustomMenuPage,
  CustomPageType,
  CustomTodoItem,
  VocabItem,
} from '../../types/planner';
import { usePlanner } from '../../context/PlannerContext';
import {
  FileText,
  CheckSquare,
  BookOpen,
  Plus,
  Trash2,
  Check,
  Volume2,
  Search,
  Filter,
  Save,
  Copy,
  Sparkles,
  Edit2,
  ListTodo,
} from 'lucide-react';

interface CustomPageViewProps {
  page: CustomMenuPage;
}

export const CustomPageView: React.FC<CustomPageViewProps> = ({ page }) => {
  const { settings, updateSettings } = usePlanner();

  // Selected Type fallback
  const pageType: CustomPageType = page.type || 'notes';

  // State for Notes Mode
  const [noteContent, setNoteContent] = useState<string>(page.content || '');
  const [saveStatus, setSaveStatus] = useState<string>('');

  // State for To-Do Mode
  const [newTodoText, setNewTodoText] = useState<string>('');
  const [todoFilter, setTodoFilter] = useState<'all' | 'active' | 'completed'>('all');

  // State for Vocabulary Mode
  const [newWord, setNewWord] = useState<string>('');
  const [newMeaning, setNewMeaning] = useState<string>('');
  const [newCategory, setNewCategory] = useState<string>('คำศัพท์ทั่วไป');
  const [newExample, setNewExample] = useState<string>('');
  const [vocabSearch, setVocabSearch] = useState<string>('');
  const [vocabCategoryFilter, setVocabCategoryFilter] = useState<string>('all');
  const [vocabStatusFilter, setVocabStatusFilter] = useState<'all' | 'unlearned' | 'learned'>('all');

  // Helper to update current custom page in settings
  const updateCurrentPage = (updatedFields: Partial<CustomMenuPage>) => {
    const updatedCustomPages = (settings.customPages || []).map((p) => {
      if (p.id === page.id) {
        return { ...p, ...updatedFields };
      }
      return p;
    });
    updateSettings({ customPages: updatedCustomPages });
  };

  // Change Page Type on the fly
  const handleTypeChange = (newType: CustomPageType) => {
    updateCurrentPage({ type: newType });
  };

  // ==================== 1. NOTES HANDLERS ====================
  const handleSaveNote = () => {
    updateCurrentPage({ content: noteContent });
    setSaveStatus('บันทึกเรียบร้อย!');
    setTimeout(() => setSaveStatus(''), 2500);
  };

  const handleCopyNote = () => {
    navigator.clipboard.writeText(noteContent);
    setSaveStatus('คัดลอกข้อความแล้ว!');
    setTimeout(() => setSaveStatus(''), 2500);
  };

  // ==================== 2. TO-DO HANDLERS ====================
  const handleAddTodo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTodoText.trim()) return;
    const newItem: CustomTodoItem = {
      id: `ctd-${Date.now()}`,
      text: newTodoText.trim(),
      completed: false,
      createdAt: new Date().toISOString(),
    };
    const currentItems = page.todoItems || [];
    updateCurrentPage({ todoItems: [newItem, ...currentItems] });
    setNewTodoText('');
  };

  const handleToggleTodo = (id: string) => {
    const currentItems = page.todoItems || [];
    const updated = currentItems.map((item) =>
      item.id === id ? { ...item, completed: !item.completed } : item
    );
    updateCurrentPage({ todoItems: updated });
  };

  const handleDeleteTodo = (id: string) => {
    const currentItems = page.todoItems || [];
    const updated = currentItems.filter((item) => item.id !== id);
    updateCurrentPage({ todoItems: updated });
  };

  const handleClearCompletedTodo = () => {
    const currentItems = page.todoItems || [];
    const updated = currentItems.filter((item) => !item.completed);
    updateCurrentPage({ todoItems: updated });
  };

  // ==================== 3. VOCABULARY HANDLERS ====================
  const handleAddVocab = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWord.trim() || !newMeaning.trim()) return;

    const newVocab: VocabItem = {
      id: `vcb-${Date.now()}`,
      word: newWord.trim(),
      meaning: newMeaning.trim(),
      category: newCategory.trim() || 'คำศัพท์ทั่วไป',
      example: newExample.trim(),
      learned: false,
      createdAt: new Date().toISOString(),
    };

    const currentVocab = page.vocabItems || [];
    updateCurrentPage({ vocabItems: [newVocab, ...currentVocab] });

    setNewWord('');
    setNewMeaning('');
    setNewExample('');
  };

  const handleToggleVocabLearned = (id: string) => {
    const currentVocab = page.vocabItems || [];
    const updated = currentVocab.map((v) =>
      v.id === id ? { ...v, learned: !v.learned } : v
    );
    updateCurrentPage({ vocabItems: updated });
  };

  const handleDeleteVocab = (id: string) => {
    const currentVocab = page.vocabItems || [];
    const updated = currentVocab.filter((v) => v.id !== id);
    updateCurrentPage({ vocabItems: updated });
  };

  const handleSpeak = (text: string) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'en-US';
      window.speechSynthesis.speak(utterance);
    }
  };

  // Derived To-Do Calculations
  const todoList = page.todoItems || [];
  const completedTodoCount = todoList.filter((t) => t.completed).length;
  const filteredTodos = todoList.filter((t) => {
    if (todoFilter === 'active') return !t.completed;
    if (todoFilter === 'completed') return t.completed;
    return true;
  });

  // Derived Vocab Calculations
  const vocabList = page.vocabItems || [];
  const learnedVocabCount = vocabList.filter((v) => v.learned).length;

  const categoriesSet = Array.from(
    new Set(vocabList.map((v) => v.category || 'คำศัพท์ทั่วไป'))
  );

  const filteredVocabs = vocabList.filter((v) => {
    const matchesSearch =
      v.word.toLowerCase().includes(vocabSearch.toLowerCase()) ||
      v.meaning.toLowerCase().includes(vocabSearch.toLowerCase()) ||
      (v.example && v.example.toLowerCase().includes(vocabSearch.toLowerCase()));

    const matchesCat =
      vocabCategoryFilter === 'all' || v.category === vocabCategoryFilter;

    const matchesStatus =
      vocabStatusFilter === 'all' ||
      (vocabStatusFilter === 'learned' && v.learned) ||
      (vocabStatusFilter === 'unlearned' && !v.learned);

    return matchesSearch && matchesCat && matchesStatus;
  });

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header Bar of Custom Page */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200/80 pb-4">
        <div className="flex items-center gap-3">
          <div
            style={{ backgroundColor: `${settings.theme.primaryColor || '#4F46E5'}15` }}
            className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl border border-indigo-100 shadow-xs shrink-0"
          >
            {page.icon || '📄'}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-2xl font-black text-slate-900 tracking-tight">
                {page.title}
              </h2>
            </div>
            <p className="text-xs font-medium text-slate-500 mt-0.5">
              {pageType === 'notes' && 'สมุดจดบันทึกเนื้อหา ไอเดีย และรายละเอียดอิสระ'}
              {pageType === 'todo' && 'รายการเช็กลิสต์และสิ่งที่ต้องทำประจำหน้านี้'}
              {pageType === 'vocabulary' && 'คลังบันทึกคำศัพท์ ประโยค และสำนวนน่ารู้'}
            </p>
          </div>
        </div>

        {/* Page Type Switcher Buttons */}
        <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-2xl border border-slate-200/80 shrink-0">
          <button
            type="button"
            onClick={() => handleTypeChange('notes')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              pageType === 'notes'
                ? 'bg-white text-indigo-700 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>สมุดบันทึก</span>
          </button>

          <button
            type="button"
            onClick={() => handleTypeChange('todo')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              pageType === 'todo'
                ? 'bg-white text-indigo-700 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <CheckSquare className="w-3.5 h-3.5" />
            <span>To-Do List</span>
          </button>

          <button
            type="button"
            onClick={() => handleTypeChange('vocabulary')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              pageType === 'vocabulary'
                ? 'bg-white text-indigo-700 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>คลังคำศัพท์</span>
          </button>
        </div>
      </div>

      {/* ========================================================= */}
      {/* 1. TYPE = NOTES (Rich Text Notebook Editor) */}
      {/* ========================================================= */}
      {pageType === 'notes' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-2 flex-wrap bg-slate-50 p-3 rounded-2xl border border-slate-200/80">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-700">เครื่องมือด่วน:</span>
              <button
                type="button"
                onClick={() => setNoteContent((prev) => prev + '\n\n📌 หัวข้อสำคัญ:\n- ')}
                className="px-2.5 py-1 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 transition-colors"
              >
                + เพิ่มหัวข้อ
              </button>
              <button
                type="button"
                onClick={() => setNoteContent((prev) => prev + '\n\n✅ สิ่งที่ต้องทำ:\n[ ] ')}
                className="px-2.5 py-1 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 transition-colors"
              >
                + เพิ่มเช็กลิสต์
              </button>
              <button
                type="button"
                onClick={() =>
                  setNoteContent((prev) => prev + `\n\n📅 บันทึกวันที่ ${new Date().toLocaleDateString('th-TH')}:\n`)
                }
                className="px-2.5 py-1 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 transition-colors"
              >
                + ใส่วันที่
              </button>
            </div>

            <div className="flex items-center gap-2">
              {saveStatus && (
                <span className="text-xs font-bold text-emerald-600 animate-pulse bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">
                  {saveStatus}
                </span>
              )}
              <button
                type="button"
                onClick={handleCopyNote}
                className="px-3 py-1.5 bg-white hover:bg-slate-100 text-slate-700 text-xs font-bold rounded-xl border border-slate-200 flex items-center gap-1.5 transition-colors"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>คัดลอก</span>
              </button>
              <button
                type="button"
                onClick={handleSaveNote}
                style={{ backgroundColor: settings.theme.primaryColor || '#4F46E5' }}
                className="px-4 py-1.5 text-white text-xs font-bold rounded-xl shadow-sm flex items-center gap-1.5 transition-transform active:scale-95"
              >
                <Save className="w-3.5 h-3.5" />
                <span>บันทึกโน้ต</span>
              </button>
            </div>
          </div>

          <div className="relative">
            <textarea
              value={noteContent}
              onChange={(e) => {
                setNoteContent(e.target.value);
                updateCurrentPage({ content: e.target.value });
              }}
              placeholder="พิมพ์เนื้อหาบันทึก ข้อความ หรือไอเดียของคุณที่นี่... (ระบบจะบันทึกอัตโนมัติ)"
              rows={16}
              className="w-full p-4 sm:p-5 bg-white border border-slate-200 rounded-2xl text-slate-800 text-sm leading-relaxed font-sans focus:outline-none focus:ring-2 focus:ring-indigo-500/20 shadow-xs resize-y min-h-[360px]"
            />
          </div>

          <div className="flex items-center justify-between text-xs text-slate-400 px-2 font-medium">
            <span>
              จำนวนอักขระ: {noteContent.length} ตัวอักษร | จำนวนคำ: {noteContent.trim() ? noteContent.trim().split(/\s+/).length : 0} คำ
            </span>
            <span>มีผลทันที และซิงค์ลงฐานข้อมูล</span>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* 2. TYPE = TO-DO LIST (Custom Checklist) */}
      {/* ========================================================= */}
      {pageType === 'todo' && (
        <div className="space-y-6">
          {/* Progress Banner */}
          <div className="bg-gradient-to-r from-indigo-50 via-slate-50 to-indigo-50 p-4 rounded-2xl border border-indigo-100/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-indigo-900">
                ความคืบหน้างานในหน้านี้
              </p>
              <p className="text-lg font-black text-slate-800 mt-0.5">
                ทำเสร็จ {completedTodoCount} จาก {todoList.length} รายการ (
                {todoList.length > 0 ? Math.round((completedTodoCount / todoList.length) * 100) : 0}%)
              </p>
            </div>
            <div className="w-full sm:w-48 h-3 bg-indigo-200/60 rounded-full overflow-hidden">
              <div
                className="h-full bg-indigo-600 rounded-full transition-all duration-500"
                style={{
                  width: `${todoList.length > 0 ? (completedTodoCount / todoList.length) * 100 : 0}%`,
                  backgroundColor: settings.theme.primaryColor || '#4F46E5',
                }}
              ></div>
            </div>
          </div>

          {/* Add Todo Form */}
          <form onSubmit={handleAddTodo} className="flex items-center gap-2">
            <input
              type="text"
              placeholder="พิมพ์สิ่งที่คุณต้องทำ แล้วกด Enter..."
              value={newTodoText}
              onChange={(e) => setNewTodoText(e.target.value)}
              className="flex-1 px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
            <button
              type="submit"
              style={{ backgroundColor: settings.theme.primaryColor || '#4F46E5' }}
              className="px-5 py-3 text-white text-xs font-bold rounded-2xl shadow-sm flex items-center gap-1.5 shrink-0 transition-transform active:scale-95"
            >
              <Plus className="w-4 h-4" />
              <span>เพิ่มรายการ</span>
            </button>
          </form>

          {/* Filters & Actions Bar */}
          <div className="flex items-center justify-between gap-2 flex-wrap border-b border-slate-100 pb-3">
            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
              <button
                type="button"
                onClick={() => setTodoFilter('all')}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                  todoFilter === 'all' ? 'bg-white text-slate-800 shadow-xs' : 'text-slate-500'
                }`}
              >
                ทั้งหมด ({todoList.length})
              </button>
              <button
                type="button"
                onClick={() => setTodoFilter('active')}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                  todoFilter === 'active' ? 'bg-white text-slate-800 shadow-xs' : 'text-slate-500'
                }`}
              >
                ยังไม่เสร็จ ({todoList.length - completedTodoCount})
              </button>
              <button
                type="button"
                onClick={() => setTodoFilter('completed')}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                  todoFilter === 'completed' ? 'bg-white text-slate-800 shadow-xs' : 'text-slate-500'
                }`}
              >
                เสร็จแล้ว ({completedTodoCount})
              </button>
            </div>

            {completedTodoCount > 0 && (
              <button
                type="button"
                onClick={handleClearCompletedTodo}
                className="text-xs font-semibold text-red-600 hover:text-red-700 px-3 py-1 bg-red-50 hover:bg-red-100 rounded-lg transition-colors"
              >
                ลบสิ่งที่ทำเสร็จแล้ว ({completedTodoCount})
              </button>
            )}
          </div>

          {/* To-Do Items List */}
          {filteredTodos.length === 0 ? (
            <div className="text-center py-12 border-2 border-dashed border-slate-200 rounded-3xl bg-slate-50/50">
              <ListTodo className="w-10 h-10 text-slate-300 mx-auto mb-2" />
              <p className="text-sm font-bold text-slate-600">ยังไม่มีรายการสิ่งที่ต้องทำในหมวดนี้</p>
              <p className="text-xs text-slate-400 mt-1">
                กรอกข้อความในช่องด้านบนแล้วกด "เพิ่มรายการ" เพื่อเริ่มต้นใช้งาน
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {filteredTodos.map((item) => (
                <div
                  key={item.id}
                  className={`p-3.5 sm:p-4 rounded-2xl border transition-all flex items-center justify-between gap-3 group ${
                    item.completed
                      ? 'bg-slate-50/70 border-slate-200 text-slate-400 line-through'
                      : 'bg-white border-slate-200/90 text-slate-800 shadow-xs hover:border-indigo-200'
                  }`}
                >
                  <label className="flex items-center gap-3 cursor-pointer min-w-0 flex-1">
                    <input
                      type="checkbox"
                      checked={item.completed}
                      onChange={() => handleToggleTodo(item.id)}
                      className="w-5 h-5 rounded-lg text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                    />
                    <span className="text-sm font-semibold truncate">{item.text}</span>
                  </label>

                  <button
                    type="button"
                    onClick={() => handleDeleteTodo(item.id)}
                    className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors opacity-0 group-hover:opacity-100"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ========================================================= */}
      {/* 3. TYPE = VOCABULARY & PHRASE VAULT */}
      {/* ========================================================= */}
      {pageType === 'vocabulary' && (
        <div className="space-y-6">
          {/* Top Vocab Stat Header */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div className="bg-indigo-50/80 p-4 rounded-2xl border border-indigo-100">
              <p className="text-[11px] font-bold uppercase tracking-wider text-indigo-700">คำศัพท์ทั้งหมด</p>
              <p className="text-2xl font-black text-indigo-900 mt-0.5">{vocabList.length} คำ</p>
            </div>
            <div className="bg-emerald-50/80 p-4 rounded-2xl border border-emerald-100">
              <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">เรียนรู้/จำได้แล้ว</p>
              <p className="text-2xl font-black text-emerald-900 mt-0.5">{learnedVocabCount} คำ</p>
            </div>
            <div className="col-span-2 sm:col-span-1 bg-amber-50/80 p-4 rounded-2xl border border-amber-100">
              <p className="text-[11px] font-bold uppercase tracking-wider text-amber-700">ต้องทบทวนเพิ่ม</p>
              <p className="text-2xl font-black text-amber-900 mt-0.5">
                {vocabList.length - learnedVocabCount} คำ
              </p>
            </div>
          </div>

          {/* Form to Add New Vocab */}
          <div className="bg-slate-50 p-4 sm:p-5 rounded-3xl border border-slate-200/80 space-y-3">
            <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
              <Plus className="w-4 h-4 text-indigo-600" />
              <span>เพิ่มคำศัพท์ หรือประโยคใหม่</span>
            </h3>

            <form onSubmit={handleAddVocab} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    คำศัพท์ / ประโยค <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Resilience, Break a leg"
                    value={newWord}
                    onChange={(e) => setNewWord(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    คำแปล / ความหมาย <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    placeholder="ความหมายภาษาไทย..."
                    value={newMeaning}
                    onChange={(e) => setNewMeaning(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">หมวดหมู่ / ชนิดคำ</label>
                  <input
                    type="text"
                    placeholder="e.g. Noun, Verb, สำนวน, ธุรกิจ"
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-semibold"
                  />
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-3">
                <input
                  type="text"
                  placeholder="ประโยคตัวอย่าง (Example sentence)..."
                  value={newExample}
                  onChange={(e) => setNewExample(e.target.value)}
                  className="w-full flex-1 px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-medium"
                />
                <button
                  type="submit"
                  style={{ backgroundColor: settings.theme.primaryColor || '#4F46E5' }}
                  className="w-full sm:w-auto px-5 py-2 text-white text-xs font-bold rounded-xl shadow-sm flex items-center justify-center gap-1.5 shrink-0 transition-transform active:scale-95"
                >
                  <Plus className="w-4 h-4" />
                  <span>บันทึกศัพท์</span>
                </button>
              </div>
            </form>
          </div>

          {/* Search & Filter Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {/* Search */}
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="ค้นหาคำศัพท์ คำแปล..."
                value={vocabSearch}
                onChange={(e) => setVocabSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
              />
            </div>

            {/* Category Filter */}
            <select
              value={vocabCategoryFilter}
              onChange={(e) => setVocabCategoryFilter(e.target.value)}
              className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700"
            >
              <option value="all">ทุกหมวดหมู่ ({vocabList.length})</option>
              {categoriesSet.map((cat) => (
                <option key={cat} value={cat}>
                  หมวด: {cat}
                </option>
              ))}
            </select>

            {/* Status Filter */}
            <select
              value={vocabStatusFilter}
              onChange={(e) => setVocabStatusFilter(e.target.value as any)}
              className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700"
            >
              <option value="all">สถานะทั้งหมด</option>
              <option value="unlearned">ยังจำไม่ได้ / ต้องทบทวน</option>
              <option value="learned">จำได้แล้ว (Learned)</option>
            </select>
          </div>

          {/* Vocab Cards List */}
          {filteredVocabs.length === 0 ? (
            <div className="text-center py-12 border-2 border-dashed border-slate-200 rounded-3xl bg-slate-50/50">
              <BookOpen className="w-10 h-10 text-slate-300 mx-auto mb-2" />
              <p className="text-sm font-bold text-slate-600">ยังไม่มีคำศัพท์ในรายการนี้</p>
              <p className="text-xs text-slate-400 mt-1">
                กรอกคำศัพท์และความหมายลงในฟอร์มด้านบนเพื่อเริ่มสร้างคลังคำศัพท์ของคุณ
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {filteredVocabs.map((vocab) => (
                <div
                  key={vocab.id}
                  className={`p-4 rounded-2xl border transition-all flex flex-col justify-between space-y-3 relative group ${
                    vocab.learned
                      ? 'bg-emerald-50/40 border-emerald-200/80'
                      : 'bg-white border-slate-200/80 shadow-xs hover:border-indigo-200'
                  }`}
                >
                  <div className="space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-base font-extrabold text-slate-900 tracking-tight">
                          {vocab.word}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleSpeak(vocab.word)}
                          title="ฟังเสียงอ่าน"
                          className="p-1 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                        >
                          <Volume2 className="w-4 h-4" />
                        </button>
                      </div>

                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 border border-slate-200 shrink-0">
                        {vocab.category || 'ทั่วไป'}
                      </span>
                    </div>

                    <p className="text-xs font-bold text-slate-700">{vocab.meaning}</p>

                    {vocab.example && (
                      <p className="text-xs text-slate-500 italic bg-slate-50 p-2 rounded-xl border border-slate-100">
                        "{vocab.example}"
                      </p>
                    )}
                  </div>

                  {/* Actions footer */}
                  <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => handleToggleVocabLearned(vocab.id)}
                      className={`px-3 py-1 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                        vocab.learned
                          ? 'bg-emerald-600 text-white shadow-xs'
                          : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
                      }`}
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>{vocab.learned ? 'จำได้แล้ว' : 'ยังจำไม่ได้'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDeleteVocab(vocab.id)}
                      className="p-1 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
