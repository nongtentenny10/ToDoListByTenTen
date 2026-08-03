import React, { useState } from 'react';
import { 
  Settings, Palette, Type, Calendar, Tag, Database, Plus, Trash2, Edit3, 
  Download, Upload, RefreshCw, Smile, Layout, Check, Sparkles, Image as ImageIcon, Target 
} from 'lucide-react';
import { usePlanner } from '../../context/PlannerContext';
import { Category, Status, Priority, CustomMenuPage, CustomPageType } from '../../types/planner';
import { EmojiPickerModal } from '../EmojiPickerModal';

export const SettingsView: React.FC = () => {
  const { 
    settings, updateSettings, addCustomEmoji, deleteCustomEmoji, 
    exportDataJSON, importDataJSON, resetToDefaultData, syncStatus, currentUser 
  } = usePlanner();

  const [activeSection, setActiveSection] = useState<
    'general' | 'theme' | 'fonts' | 'calendar' | 'taxonomy' | 'emojis' | 'backup'
  >('general');

  // General Web Title & Custom Page state
  const [webTitleInput, setWebTitleInput] = useState(settings.webTitle);
  const [sidebarSubtitleInput, setSidebarSubtitleInput] = useState(settings.sidebarSubtitle || 'Sleek Workspace');
  const [newPageTitle, setNewPageTitle] = useState('');
  const [newPageIcon, setNewPageIcon] = useState('📄');
  const [newPageType, setNewPageType] = useState<CustomPageType>('notes');

  // Taxonomy Modal / Inline States
  const [newCatName, setNewCatName] = useState('');
  const [newCatIcon, setNewCatIcon] = useState('👤');
  const [newCatColor, setNewCatColor] = useState('#3B82F6');

  const [newStatName, setNewStatName] = useState('');
  const [newStatColor, setNewStatColor] = useState('#3B82F6');

  const [newPrioName, setNewPrioName] = useState('');
  const [newPrioColor, setNewPrioColor] = useState('#EF4444');

  // Emoji Picker
  const [isEmojiPickerOpen, setIsEmojiPickerOpen] = useState(false);
  const [emojiTarget, setEmojiTarget] = useState<'cat' | 'page'>('cat');

  // Save General
  const handleSaveGeneral = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({ 
      webTitle: webTitleInput,
      sidebarSubtitle: sidebarSubtitleInput 
    });
    alert('บันทึกข้อมูลชื่อเว็บและส่วน Sidebar เรียบร้อยแล้ว!');
  };

  // Upload Logo from Settings
  const handleSettingsLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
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

  // Add Custom Page
  const handleAddCustomPage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPageTitle.trim()) return;
    const newPage: CustomMenuPage = {
      id: `page-${Date.now()}`,
      title: newPageTitle.trim(),
      icon: newPageIcon || (newPageType === 'vocabulary' ? '📚' : newPageType === 'todo' ? '✅' : '📝'),
      visible: true,
      type: newPageType,
      content: newPageType === 'notes' ? 'พิมพ์เนื้อหาหรือโน้ตของคุณที่นี่...' : '',
      todoItems: newPageType === 'todo' ? [
        { id: `ctd-${Date.now()}-1`, text: 'ตัวอย่างสิ่งที่ต้องทำ', completed: false }
      ] : [],
      vocabItems: newPageType === 'vocabulary' ? [
        { id: `vcb-${Date.now()}-1`, word: 'Vocabulary', meaning: 'คลังคำศัพท์', category: 'ทั่วไป', example: 'Record your new vocabulary words here.', learned: false }
      ] : [],
    };
    updateSettings({
      customPages: [...(settings.customPages || []), newPage],
    });
    setNewPageTitle('');
  };

  const handleToggleCustomPage = (id: string) => {
    updateSettings({
      customPages: settings.customPages.map((p) =>
        p.id === id ? { ...p, visible: !p.visible } : p
      ),
    });
  };

  const handleDeleteCustomPage = (id: string) => {
    updateSettings({
      customPages: settings.customPages.filter((p) => p.id !== id),
    });
  };

  // Taxonomy Handlers
  const handleAddCategory = () => {
    if (!newCatName.trim()) return;
    const newCat: Category = {
      id: `cat-${Date.now()}`,
      name: newCatName.trim(),
      icon: newCatIcon,
      color: newCatColor,
    };
    updateSettings({ categories: [...settings.categories, newCat] });
    setNewCatName('');
  };

  const handleDeleteCategory = (id: string) => {
    updateSettings({ categories: settings.categories.filter((c) => c.id !== id) });
  };

  const handleAddStatus = () => {
    if (!newStatName.trim()) return;
    const newStat: Status = {
      id: `st-${Date.now()}`,
      name: newStatName.trim(),
      color: newStatColor,
    };
    updateSettings({ statuses: [...settings.statuses, newStat] });
    setNewStatName('');
  };

  const handleDeleteStatus = (id: string) => {
    updateSettings({ statuses: settings.statuses.filter((s) => s.id !== id) });
  };

  const handleAddPriority = () => {
    if (!newPrioName.trim()) return;
    const newPrio: Priority = {
      id: `pr-${Date.now()}`,
      name: newPrioName.trim(),
      color: newPrioColor,
    };
    updateSettings({ priorities: [...settings.priorities, newPrio] });
    setNewPrioName('');
  };

  const handleDeletePriority = (id: string) => {
    updateSettings({ priorities: settings.priorities.filter((p) => p.id !== id) });
  };

  // Handle JSON Import File
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (content) {
        const success = importDataJSON(content);
        if (success) {
          alert('นำเข้าข้อมูลเรียบร้อยแล้ว!');
        } else {
          alert('เกิดข้อผิดพลาด ไฟล์สำรองข้อมูลไม่ถูกต้อง');
        }
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-slate-900 tracking-tight">การตั้งค่าหลังบ้าน (Settings)</h2>
        <p className="text-sm text-slate-500">จัดการชื่อเว็บ ธีมสี ตัวอักษร ปฏิทิน หมวดหมู่ อิโมจิ และสำรองข้อมูล</p>
      </div>

      {/* Settings Navigation Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none border-b border-slate-200">
        {[
          { id: 'general', label: 'ทั่วไป/หน้าเมนู', icon: Layout },
          { id: 'theme', label: 'ธีมและสีระบบ', icon: Palette },
          { id: 'fonts', label: 'ตัวอักษร (Fonts)', icon: Type },
          { id: 'calendar', label: 'วันที่และปฏิทิน', icon: Calendar },
          { id: 'taxonomy', label: 'หมวดหมู่/สถานะ', icon: Tag },
          { id: 'emojis', label: 'จัดการอิโมจิ', icon: Smile },
          { id: 'backup', label: 'ดาต้าเบส/สำรองข้อมูล', icon: Database },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeSection === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveSection(tab.id as any)}
              className={`px-4 py-2.5 rounded-2xl text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap ${
                isActive
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-200'
                  : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200/80'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* SECTION 1: General & Custom Menu */}
      {activeSection === 'general' && (
        <div className="space-y-6">
          {/* Main Web Title & Sidebar Logo Form */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-5">
            <h3 className="text-base font-bold text-slate-900 border-b pb-2">ชื่อหลักของเว็บไซต์ และแบรนด์ Sidebar (Title & Workspace Logo)</h3>
            
            {/* Logo Image Upload Box */}
            <div className="p-4 bg-slate-50 border border-slate-200/80 rounded-2xl space-y-3">
              <label className="block text-xs font-bold text-slate-800">โลโก้ประจําเว็บไซต์ / Sidebar Logo (อัปโหลดรูปภาพ)</label>
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-indigo-600 text-white flex items-center justify-center overflow-hidden border border-slate-300 shadow-sm shrink-0">
                  {settings.sidebarLogoUrl ? (
                    <img src={settings.sidebarLogoUrl} alt="Sidebar Logo" className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-xl font-extrabold">{settings.webTitle ? settings.webTitle.charAt(0).toUpperCase() : 'P'}</span>
                  )}
                </div>

                <div className="space-y-1.5 flex-1">
                  <div className="flex items-center gap-2">
                    <label className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl cursor-pointer transition-colors inline-flex items-center gap-1.5 shadow-2xs">
                      <Upload className="w-3.5 h-3.5" />
                      <span>อัปโหลดรูปภาพโลโก้</span>
                      <input type="file" accept="image/*" onChange={handleSettingsLogoUpload} className="hidden" />
                    </label>

                    {settings.sidebarLogoUrl && (
                      <button
                        type="button"
                        onClick={() => updateSettings({ sidebarLogoUrl: '' })}
                        className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold rounded-xl border border-rose-200 transition-colors inline-flex items-center gap-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>ลบรูปภาพ</span>
                      </button>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-500">รองรับไฟล์ PNG, JPG, GIF หรือ WebP ขนาดไม่เกิน 2MB (เปลี่ยนแทนตัวอักษร P)</p>
                </div>
              </div>
            </div>

            <form onSubmit={handleSaveGeneral} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">ชื่อเว็บ / แบรนด์หลัก (Title)</label>
                  <input
                    type="text"
                    value={webTitleInput}
                    onChange={(e) => setWebTitleInput(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                    placeholder="เช่น Planner & To-Do List"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">ข้อความส่วนรองใต้โลโก้ Sidebar (Workspace Subtitle)</label>
                  <input
                    type="text"
                    value={sidebarSubtitleInput}
                    onChange={(e) => setSidebarSubtitleInput(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                    placeholder="เช่น Sleek Workspace"
                  />
                  <p className="text-[11px] text-slate-400 mt-1">แทนที่คำว่า Sleek Workspace ที่เมนูด้านซ้าย</p>
                </div>
              </div>

              <button
                type="submit"
                className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-sm transition-all"
              >
                บันทึกการตั้งค่าชื่อและแบรนด์
              </button>
            </form>
          </div>

          {/* Add Custom Pages / Nav items */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-5">
            <div>
              <h3 className="text-base font-bold text-slate-900 border-b pb-2">เพิ่ม/แก้ไข หน้าเมนูหลักเพิ่มเติม (Custom Pages)</h3>
              <p className="text-xs text-slate-500 mt-1">
                สร้างหน้าเมนูเฉพาะตามต้องการ สามารถเลือกประเภทหน้าเป็น สมุดจดบันทึก, เช็กลิสต์ To-Do หรือ คลังคำศัพท์และประโยค
              </p>
            </div>

            <form onSubmit={handleAddCustomPage} className="space-y-3 bg-slate-50 p-4 rounded-2xl border border-slate-200/80">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setEmojiTarget('page');
                    setIsEmojiPickerOpen(true);
                  }}
                  className="p-2.5 bg-white hover:bg-slate-100 rounded-xl text-xl border border-slate-200 shadow-xs shrink-0"
                  title="คลิกเพื่อเปลี่ยนไอคอน"
                >
                  {newPageIcon}
                </button>
                <input
                  type="text"
                  placeholder="กรอกชื่อหน้าเมนูใหม่..."
                  value={newPageTitle}
                  onChange={(e) => setNewPageTitle(e.target.value)}
                  className="flex-1 px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>

              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-xs font-bold text-slate-700 mr-1">ประเภทหน้า:</span>
                  {[
                    { id: 'notes', label: '📝 สมุดจดบันทึก' },
                    { id: 'todo', label: '✅ เช็กลิสต์ To-Do' },
                    { id: 'vocabulary', label: '📚 คลังคำศัพท์/ประโยค' },
                  ].map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => {
                        setNewPageType(t.id as CustomPageType);
                        if (newPageIcon === '📄') {
                          if (t.id === 'notes') setNewPageIcon('📝');
                          if (t.id === 'todo') setNewPageIcon('✅');
                          if (t.id === 'vocabulary') setNewPageIcon('📚');
                        }
                      }}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                        newPageType === t.id
                          ? 'bg-indigo-600 text-white shadow-xs'
                          : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>

                <button
                  type="submit"
                  className="w-full sm:w-auto px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-sm flex items-center justify-center gap-1.5 shrink-0 transition-transform active:scale-95"
                >
                  <Plus className="w-4 h-4" />
                  <span>สร้างหน้าเมนูนี้</span>
                </button>
              </div>
            </form>

            <div className="space-y-2 pt-2">
              <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">รายการหน้าเมนูหลักเพิ่มเติมที่มีอยู่ในระบบ</h4>
              {settings.customPages && settings.customPages.map((page) => (
                <div key={page.id} className="p-3 bg-slate-50 rounded-2xl border border-slate-200/80 flex items-center justify-between gap-3 flex-wrap sm:flex-nowrap">
                  <div className="flex items-center gap-2.5">
                    <span className="text-2xl">{page.icon}</span>
                    <div>
                      <span className="text-xs font-bold text-slate-800 block">{page.title}</span>
                      <span className="text-[10px] font-semibold text-slate-500 bg-white px-2 py-0.5 rounded-md border border-slate-200 inline-block mt-0.5">
                        {page.type === 'vocabulary'
                          ? '📚 คลังคำศัพท์'
                          : page.type === 'todo'
                          ? '✅ To-Do List'
                          : '📝 สมุดบันทึก'}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <select
                      value={page.type || 'notes'}
                      onChange={(e) => {
                        const updatedType = e.target.value as CustomPageType;
                        const updatedPages = settings.customPages.map((p) =>
                          p.id === page.id ? { ...p, type: updatedType } : p
                        );
                        updateSettings({ customPages: updatedPages });
                      }}
                      className="px-2.5 py-1 text-xs font-semibold bg-white border border-slate-200 rounded-lg text-slate-700"
                    >
                      <option value="notes">สมุดบันทึก</option>
                      <option value="todo">To-Do List</option>
                      <option value="vocabulary">คลังคำศัพท์</option>
                    </select>

                    <button
                      type="button"
                      onClick={() => handleToggleCustomPage(page.id)}
                      className={`px-2.5 py-1 text-[11px] font-semibold rounded-lg transition-colors ${
                        page.visible ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      {page.visible ? 'แสดงบน Sidebar' : 'ซ่อน'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteCustomPage(page.id)}
                      className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                      title="ลบหน้า"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SECTION 2: Theme Settings */}
      {activeSection === 'theme' && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-8 animate-in fade-in duration-200">
          <div>
            <h3 className="text-lg font-extrabold text-slate-900 tracking-tight">ปรับแต่งสีและธีมของระบบ (Comprehensive Theme Engine)</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              คุณสามารถเลือกลองธีมสำเร็จรูป หรือปรับเปลี่ยนสีของแถบเมนู พื้นหลัง การ์ดสรุปงานแต่ละส่วน ได้อย่างอิสระ 100%
            </p>
          </div>

          {/* Preset Theme Palettes */}
          <div className="space-y-3 pt-2 border-t border-slate-100">
            <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-indigo-600" />
              <span>ชุดสีธีมสำเร็จรูป (One-Click Preset Palettes)</span>
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2.5">
              {[
                {
                  id: 'indigo',
                  name: 'Indigo Modern',
                  desc: 'เรียบหรู ทันสมัย',
                  colors: ['#4F46E5', '#F8FAFC', '#FFFFFF', '#FEF3C7'],
                  theme: {
                    primaryColor: '#4F46E5',
                    secondaryColor: '#6366F1',
                    accentColor: '#F59E0B',
                    bgColor: '#F8FAFC',
                    headerBg: '#FFFFFF',
                    sidebarBg: '#FFFFFF',
                    cardBgColor: '#FFFFFF',
                    textColor: '#0F172A',
                    borderColor: '#E2E8F0',
                    totalTasksCardBg: '#F8FAFC',
                    totalTasksCardText: '#0F172A',
                    dueTodayCardBg: '#FEF3C7',
                    dueTodayCardText: '#92400E',
                    completedCardBg: '#D1FAE5',
                    completedCardText: '#065F46',
                    progressCardBg: '#EEF2FF',
                    progressCardText: '#3730A3',
                    footerBg: '#FFFFFF',
                  },
                },
                {
                  id: 'minimal',
                  name: 'Minimal Light',
                  desc: 'คลีน สบายตา',
                  colors: ['#18181B', '#FAFAFA', '#FFFFFF', '#F4F4F5'],
                  theme: {
                    primaryColor: '#18181B',
                    secondaryColor: '#3F3F46',
                    accentColor: '#0EA5E9',
                    bgColor: '#FAFAFA',
                    headerBg: '#FFFFFF',
                    sidebarBg: '#FFFFFF',
                    cardBgColor: '#FFFFFF',
                    textColor: '#18181B',
                    borderColor: '#E4E4E7',
                    totalTasksCardBg: '#F4F4F5',
                    totalTasksCardText: '#18181B',
                    dueTodayCardBg: '#FEF3C7',
                    dueTodayCardText: '#92400E',
                    completedCardBg: '#E4E4E7',
                    completedCardText: '#18181B',
                    progressCardBg: '#F4F4F5',
                    progressCardText: '#18181B',
                    footerBg: '#FFFFFF',
                  },
                },
                {
                  id: 'dark',
                  name: 'Dark Luxury',
                  desc: 'โหมดมืด หรูหรา',
                  colors: ['#6366F1', '#0F172A', '#1E293B', '#451A03'],
                  theme: {
                    primaryColor: '#6366F1',
                    secondaryColor: '#818CF8',
                    accentColor: '#F59E0B',
                    bgColor: '#0F172A',
                    headerBg: '#1E293B',
                    sidebarBg: '#1E293B',
                    cardBgColor: '#1E293B',
                    textColor: '#F8FAFC',
                    borderColor: '#334155',
                    totalTasksCardBg: '#334155',
                    totalTasksCardText: '#F8FAFC',
                    dueTodayCardBg: '#78350F',
                    dueTodayCardText: '#FEF3C7',
                    completedCardBg: '#064E3B',
                    completedCardText: '#D1FAE5',
                    progressCardBg: '#312E81',
                    progressCardText: '#E0E7FF',
                    footerBg: '#1E293B',
                  },
                },
                {
                  id: 'emerald',
                  name: 'Fresh Mint',
                  desc: 'สดชื่น สบายใจ',
                  colors: ['#059669', '#F0FDF4', '#FFFFFF', '#ECFDF5'],
                  theme: {
                    primaryColor: '#059669',
                    secondaryColor: '#10B981',
                    accentColor: '#F59E0B',
                    bgColor: '#F0FDF4',
                    headerBg: '#FFFFFF',
                    sidebarBg: '#FFFFFF',
                    cardBgColor: '#FFFFFF',
                    textColor: '#064E3B',
                    borderColor: '#A7F3D0',
                    totalTasksCardBg: '#ECFDF5',
                    totalTasksCardText: '#065F46',
                    dueTodayCardBg: '#FEF3C7',
                    dueTodayCardText: '#92400E',
                    completedCardBg: '#D1FAE5',
                    completedCardText: '#065F46',
                    progressCardBg: '#E0E7FF',
                    progressCardText: '#3730A3',
                    footerBg: '#FFFFFF',
                  },
                },
                {
                  id: 'sunset',
                  name: 'Sunset Rose',
                  desc: 'อบอุ่น มีสไตล์',
                  colors: ['#E11D48', '#FFF7ED', '#FFFFFF', '#FFEDD5'],
                  theme: {
                    primaryColor: '#E11D48',
                    secondaryColor: '#F43F5E',
                    accentColor: '#F97316',
                    bgColor: '#FFF7ED',
                    headerBg: '#FFFFFF',
                    sidebarBg: '#FFFFFF',
                    cardBgColor: '#FFFFFF',
                    textColor: '#881337',
                    borderColor: '#FECDD3',
                    totalTasksCardBg: '#FFEDD5',
                    totalTasksCardText: '#9A3412',
                    dueTodayCardBg: '#FEE2E2',
                    dueTodayCardText: '#991B1B',
                    completedCardBg: '#DCFCE7',
                    completedCardText: '#166534',
                    progressCardBg: '#F3E8FF',
                    progressCardText: '#6B21A8',
                    footerBg: '#FFFFFF',
                  },
                },
                {
                  id: 'cyber',
                  name: 'Cyber Cyan',
                  desc: 'ล้ำสมัย ดุดัน',
                  colors: ['#06B6D4', '#090D16', '#111827', '#1F2937'],
                  theme: {
                    primaryColor: '#06B6D4',
                    secondaryColor: '#38BDF8',
                    accentColor: '#F43F5E',
                    bgColor: '#090D16',
                    headerBg: '#111827',
                    sidebarBg: '#111827',
                    cardBgColor: '#111827',
                    textColor: '#F3F4F6',
                    borderColor: '#1F2937',
                    totalTasksCardBg: '#1F2937',
                    totalTasksCardText: '#F3F4F6',
                    dueTodayCardBg: '#78350F',
                    dueTodayCardText: '#FEF3C7',
                    completedCardBg: '#064E3B',
                    completedCardText: '#A7F3D0',
                    progressCardBg: '#1E3A8A',
                    progressCardText: '#BFDBFE',
                    footerBg: '#111827',
                  },
                },
              ].map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => updateSettings({ theme: { ...settings.theme, ...preset.theme } as any })}
                  className="p-3 bg-slate-50 border border-slate-200 rounded-2xl hover:bg-slate-100 hover:border-slate-300 transition-all text-left flex flex-col justify-between space-y-2 group"
                >
                  <div>
                    <span className="text-xs font-bold text-slate-800 block">{preset.name}</span>
                    <span className="text-[10px] text-slate-400 block">{preset.desc}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    {preset.colors.map((c, idx) => (
                      <span
                        key={idx}
                        className="w-4 h-4 rounded-full border border-black/10 inline-block shadow-xs"
                        style={{ backgroundColor: c }}
                      ></span>
                    ))}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Section 1: Main Structure Colors */}
          <div className="space-y-4 pt-4 border-t border-slate-100">
            <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
              1. ปรับแต่งสีโครงสร้างหลัก (Main Interface Layout)
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">สีพื้นหลังเว็บ (Page BG)</label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={settings.theme.bgColor || '#F8FAFC'}
                    onChange={(e) => updateSettings({ theme: { bgColor: e.target.value } as any })}
                    className="w-9 h-9 rounded-xl border p-0.5 cursor-pointer"
                  />
                  <input
                    type="text"
                    value={settings.theme.bgColor || '#F8FAFC'}
                    onChange={(e) => updateSettings({ theme: { bgColor: e.target.value } as any })}
                    className="w-full px-2.5 py-1.5 bg-slate-50 border rounded-xl text-xs font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">สีแถบด้านบน (Header BG)</label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={settings.theme.headerBg || '#FFFFFF'}
                    onChange={(e) => updateSettings({ theme: { headerBg: e.target.value } as any })}
                    className="w-9 h-9 rounded-xl border p-0.5 cursor-pointer"
                  />
                  <input
                    type="text"
                    value={settings.theme.headerBg || '#FFFFFF'}
                    onChange={(e) => updateSettings({ theme: { headerBg: e.target.value } as any })}
                    className="w-full px-2.5 py-1.5 bg-slate-50 border rounded-xl text-xs font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">สีเมนูด้านข้าง (Sidebar BG)</label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={settings.theme.sidebarBg || '#FFFFFF'}
                    onChange={(e) => updateSettings({ theme: { sidebarBg: e.target.value } as any })}
                    className="w-9 h-9 rounded-xl border p-0.5 cursor-pointer"
                  />
                  <input
                    type="text"
                    value={settings.theme.sidebarBg || '#FFFFFF'}
                    onChange={(e) => updateSettings({ theme: { sidebarBg: e.target.value } as any })}
                    className="w-full px-2.5 py-1.5 bg-slate-50 border rounded-xl text-xs font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">สีพื้นหลังการ์ดหลัก (Main Card BG)</label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={settings.theme.cardBgColor || '#FFFFFF'}
                    onChange={(e) => updateSettings({ theme: { cardBgColor: e.target.value } as any })}
                    className="w-9 h-9 rounded-xl border p-0.5 cursor-pointer"
                  />
                  <input
                    type="text"
                    value={settings.theme.cardBgColor || '#FFFFFF'}
                    onChange={(e) => updateSettings({ theme: { cardBgColor: e.target.value } as any })}
                    className="w-full px-2.5 py-1.5 bg-slate-50 border rounded-xl text-xs font-mono"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Section 2: Top Task Summary Stat Cards Customization */}
          <div className="space-y-4 pt-4 border-t border-slate-100">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                2. ปรับแต่งสีการ์ดสรุปงานแถบด้านบน (Top Summary Stat Cards & Borders)
              </h4>
              <span className="text-[11px] text-slate-500">สามารถปรับสีพื้นหลัง สีตัวอักษร สีกรอบ และลบสีกรอบได้</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
              {/* Total Tasks Card */}
              <div 
                style={{
                  backgroundColor: settings.theme.totalTasksCardBg || '#F8FAFC',
                  color: settings.theme.totalTasksCardText || '#0F172A',
                  borderColor: settings.theme.totalTasksCardBorder && settings.theme.totalTasksCardBorder !== 'transparent' ? settings.theme.totalTasksCardBorder : 'transparent',
                }}
                className="p-3.5 border rounded-2xl space-y-2.5 transition-all shadow-2xs"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold block">1. งานทั้งหมด (Total Tasks)</span>
                  {settings.theme.totalTasksCardBorder && settings.theme.totalTasksCardBorder !== 'transparent' ? (
                    <span className="text-[9px] px-1.5 py-0.5 rounded font-bold bg-black/10">มีสีกรอบ</span>
                  ) : (
                    <span className="text-[9px] px-1.5 py-0.5 rounded font-bold bg-black/5 opacity-60">ไม่มีกรอบ</span>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[10px] opacity-80 mb-1 font-semibold">สีพื้นหลัง</label>
                    <input
                      type="color"
                      value={settings.theme.totalTasksCardBg || '#F8FAFC'}
                      onChange={(e) => updateSettings({ theme: { totalTasksCardBg: e.target.value } as any })}
                      className="w-full h-7 rounded-lg border border-black/10 p-0.5 cursor-pointer"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] opacity-80 mb-1 font-semibold">สีตัวอักษร</label>
                    <input
                      type="color"
                      value={settings.theme.totalTasksCardText || '#0F172A'}
                      onChange={(e) => updateSettings({ theme: { totalTasksCardText: e.target.value } as any })}
                      className="w-full h-7 rounded-lg border border-black/10 p-0.5 cursor-pointer"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-[10px] opacity-80 font-semibold">สีกรอบ (Border)</label>
                    {settings.theme.totalTasksCardBorder && settings.theme.totalTasksCardBorder !== 'transparent' && (
                      <button
                        type="button"
                        onClick={() => updateSettings({ theme: { totalTasksCardBorder: 'transparent' } as any })}
                        className="text-[10px] text-rose-600 hover:text-rose-800 font-bold underline"
                      >
                        ลบสีกรอบ
                      </button>
                    )}
                  </div>
                  <input
                    type="color"
                    value={settings.theme.totalTasksCardBorder && settings.theme.totalTasksCardBorder !== 'transparent' ? settings.theme.totalTasksCardBorder : '#CBD5E1'}
                    onChange={(e) => updateSettings({ theme: { totalTasksCardBorder: e.target.value } as any })}
                    className="w-full h-7 rounded-lg border border-black/10 p-0.5 cursor-pointer"
                  />
                </div>
              </div>

              {/* Due Today Card */}
              <div 
                style={{
                  backgroundColor: settings.theme.dueTodayCardBg || '#FEF3C7',
                  color: settings.theme.dueTodayCardText || '#92400E',
                  borderColor: settings.theme.dueTodayCardBorder && settings.theme.dueTodayCardBorder !== 'transparent' ? settings.theme.dueTodayCardBorder : 'transparent',
                }}
                className="p-3.5 border rounded-2xl space-y-2.5 transition-all shadow-2xs"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold block">2. ครบกำหนดวันนี้ (Due Today)</span>
                  {settings.theme.dueTodayCardBorder && settings.theme.dueTodayCardBorder !== 'transparent' ? (
                    <span className="text-[9px] px-1.5 py-0.5 rounded font-bold bg-black/10">มีสีกรอบ</span>
                  ) : (
                    <span className="text-[9px] px-1.5 py-0.5 rounded font-bold bg-black/5 opacity-60">ไม่มีกรอบ</span>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[10px] opacity-80 mb-1 font-semibold">สีพื้นหลัง</label>
                    <input
                      type="color"
                      value={settings.theme.dueTodayCardBg || '#FEF3C7'}
                      onChange={(e) => updateSettings({ theme: { dueTodayCardBg: e.target.value } as any })}
                      className="w-full h-7 rounded-lg border border-black/10 p-0.5 cursor-pointer"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] opacity-80 mb-1 font-semibold">สีตัวอักษร</label>
                    <input
                      type="color"
                      value={settings.theme.dueTodayCardText || '#92400E'}
                      onChange={(e) => updateSettings({ theme: { dueTodayCardText: e.target.value } as any })}
                      className="w-full h-7 rounded-lg border border-black/10 p-0.5 cursor-pointer"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-[10px] opacity-80 font-semibold">สีกรอบ (Border)</label>
                    {settings.theme.dueTodayCardBorder && settings.theme.dueTodayCardBorder !== 'transparent' && (
                      <button
                        type="button"
                        onClick={() => updateSettings({ theme: { dueTodayCardBorder: 'transparent' } as any })}
                        className="text-[10px] text-rose-600 hover:text-rose-800 font-bold underline"
                      >
                        ลบสีกรอบ
                      </button>
                    )}
                  </div>
                  <input
                    type="color"
                    value={settings.theme.dueTodayCardBorder && settings.theme.dueTodayCardBorder !== 'transparent' ? settings.theme.dueTodayCardBorder : '#FDE68A'}
                    onChange={(e) => updateSettings({ theme: { dueTodayCardBorder: e.target.value } as any })}
                    className="w-full h-7 rounded-lg border border-black/10 p-0.5 cursor-pointer"
                  />
                </div>
              </div>

              {/* Completed Card */}
              <div 
                style={{
                  backgroundColor: settings.theme.completedCardBg || '#D1FAE5',
                  color: settings.theme.completedCardText || '#065F46',
                  borderColor: settings.theme.completedCardBorder && settings.theme.completedCardBorder !== 'transparent' ? settings.theme.completedCardBorder : 'transparent',
                }}
                className="p-3.5 border rounded-2xl space-y-2.5 transition-all shadow-2xs"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold block">3. ทำเสร็จแล้ว (Completed)</span>
                  {settings.theme.completedCardBorder && settings.theme.completedCardBorder !== 'transparent' ? (
                    <span className="text-[9px] px-1.5 py-0.5 rounded font-bold bg-black/10">มีสีกรอบ</span>
                  ) : (
                    <span className="text-[9px] px-1.5 py-0.5 rounded font-bold bg-black/5 opacity-60">ไม่มีกรอบ</span>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[10px] opacity-80 mb-1 font-semibold">สีพื้นหลัง</label>
                    <input
                      type="color"
                      value={settings.theme.completedCardBg || '#D1FAE5'}
                      onChange={(e) => updateSettings({ theme: { completedCardBg: e.target.value } as any })}
                      className="w-full h-7 rounded-lg border border-black/10 p-0.5 cursor-pointer"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] opacity-80 mb-1 font-semibold">สีตัวอักษร</label>
                    <input
                      type="color"
                      value={settings.theme.completedCardText || '#065F46'}
                      onChange={(e) => updateSettings({ theme: { completedCardText: e.target.value } as any })}
                      className="w-full h-7 rounded-lg border border-black/10 p-0.5 cursor-pointer"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-[10px] opacity-80 font-semibold">สีกรอบ (Border)</label>
                    {settings.theme.completedCardBorder && settings.theme.completedCardBorder !== 'transparent' && (
                      <button
                        type="button"
                        onClick={() => updateSettings({ theme: { completedCardBorder: 'transparent' } as any })}
                        className="text-[10px] text-rose-600 hover:text-rose-800 font-bold underline"
                      >
                        ลบสีกรอบ
                      </button>
                    )}
                  </div>
                  <input
                    type="color"
                    value={settings.theme.completedCardBorder && settings.theme.completedCardBorder !== 'transparent' ? settings.theme.completedCardBorder : '#A7F3D0'}
                    onChange={(e) => updateSettings({ theme: { completedCardBorder: e.target.value } as any })}
                    className="w-full h-7 rounded-lg border border-black/10 p-0.5 cursor-pointer"
                  />
                </div>
              </div>

              {/* Progress Card */}
              <div 
                style={{
                  backgroundColor: settings.theme.progressCardBg || '#EEF2FF',
                  color: settings.theme.progressCardText || '#3730A3',
                  borderColor: settings.theme.progressCardBorder && settings.theme.progressCardBorder !== 'transparent' ? settings.theme.progressCardBorder : 'transparent',
                }}
                className="p-3.5 border rounded-2xl space-y-2.5 transition-all shadow-2xs"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold block">4. กำลังทำ (Progress)</span>
                  {settings.theme.progressCardBorder && settings.theme.progressCardBorder !== 'transparent' ? (
                    <span className="text-[9px] px-1.5 py-0.5 rounded font-bold bg-black/10">มีสีกรอบ</span>
                  ) : (
                    <span className="text-[9px] px-1.5 py-0.5 rounded font-bold bg-black/5 opacity-60">ไม่มีกรอบ</span>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[10px] opacity-80 mb-1 font-semibold">สีพื้นหลัง</label>
                    <input
                      type="color"
                      value={settings.theme.progressCardBg || '#EEF2FF'}
                      onChange={(e) => updateSettings({ theme: { progressCardBg: e.target.value } as any })}
                      className="w-full h-7 rounded-lg border border-black/10 p-0.5 cursor-pointer"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] opacity-80 mb-1 font-semibold">สีตัวอักษร</label>
                    <input
                      type="color"
                      value={settings.theme.progressCardText || '#3730A3'}
                      onChange={(e) => updateSettings({ theme: { progressCardText: e.target.value } as any })}
                      className="w-full h-7 rounded-lg border border-black/10 p-0.5 cursor-pointer"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-[10px] opacity-80 font-semibold">สีกรอบ (Border)</label>
                    {settings.theme.progressCardBorder && settings.theme.progressCardBorder !== 'transparent' && (
                      <button
                        type="button"
                        onClick={() => updateSettings({ theme: { progressCardBorder: 'transparent' } as any })}
                        className="text-[10px] text-rose-600 hover:text-rose-800 font-bold underline"
                      >
                        ลบสีกรอบ
                      </button>
                    )}
                  </div>
                  <input
                    type="color"
                    value={settings.theme.progressCardBorder && settings.theme.progressCardBorder !== 'transparent' ? settings.theme.progressCardBorder : '#C7D2FE'}
                    onChange={(e) => updateSettings({ theme: { progressCardBorder: e.target.value } as any })}
                    className="w-full h-7 rounded-lg border border-black/10 p-0.5 cursor-pointer"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Section 3: Primary, Accent, Text & Border Tones */}
          <div className="space-y-4 pt-4 border-t border-slate-100">
            <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
              3. ปรับแต่งโทนสีหลัก ไฮไลท์ และขอบมุม (Brand Colors & Border Radius)
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">สีปุ่ม/โลโก้หลัก (Primary Color)</label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={settings.theme.primaryColor}
                    onChange={(e) => updateSettings({ theme: { primaryColor: e.target.value } as any })}
                    className="w-9 h-9 rounded-xl border p-0.5 cursor-pointer"
                  />
                  <input
                    type="text"
                    value={settings.theme.primaryColor}
                    onChange={(e) => updateSettings({ theme: { primaryColor: e.target.value } as any })}
                    className="w-full px-2.5 py-1.5 bg-slate-50 border rounded-xl text-xs font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">สีเน้นย้ำ (Accent Color)</label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={settings.theme.accentColor}
                    onChange={(e) => updateSettings({ theme: { accentColor: e.target.value } as any })}
                    className="w-9 h-9 rounded-xl border p-0.5 cursor-pointer"
                  />
                  <input
                    type="text"
                    value={settings.theme.accentColor}
                    onChange={(e) => updateSettings({ theme: { accentColor: e.target.value } as any })}
                    className="w-full px-2.5 py-1.5 bg-slate-50 border rounded-xl text-xs font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">สีกรอบแถบด้านล่าง (Footer BG)</label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={settings.theme.footerBg || '#FFFFFF'}
                    onChange={(e) => updateSettings({ theme: { footerBg: e.target.value } as any })}
                    className="w-9 h-9 rounded-xl border p-0.5 cursor-pointer"
                  />
                  <input
                    type="text"
                    value={settings.theme.footerBg || '#FFFFFF'}
                    onChange={(e) => updateSettings({ theme: { footerBg: e.target.value } as any })}
                    className="w-full px-2.5 py-1.5 bg-slate-50 border rounded-xl text-xs font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">ความโค้งมนของขอบมุม (Border Radius)</label>
                <select
                  value={settings.theme.borderRadius}
                  onChange={(e) => updateSettings({ theme: { borderRadius: e.target.value } as any })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
                >
                  <option value="rounded-lg">โค้งปกติ (rounded-lg)</option>
                  <option value="rounded-xl">โค้งละมุน (rounded-xl)</option>
                  <option value="rounded-2xl">โค้งทันสมัย (rounded-2xl)</option>
                  <option value="rounded-3xl">โค้งมนพิเศษ (rounded-3xl)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Background Image URL */}
          <div className="pt-4 border-t border-slate-100">
            <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1.5">
              <ImageIcon className="w-4 h-4 text-indigo-600" />
              <span>ภาพพื้นหลังเว็บไซต์ (Background Image URL)</span>
            </label>
            <input
              type="text"
              placeholder="https://images.unsplash.com/... หรือใส่ว่างไว้ถ้าต้องการใช้สีพื้นหลังแบบเรียบ"
              value={settings.theme.bgImageUrl || ''}
              onChange={(e) => updateSettings({ theme: { bgImageUrl: e.target.value } as any })}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono"
            />
          </div>
        </div>
      )}

      {/* SECTION 3: Font Family & Font Size */}
      {activeSection === 'fonts' && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-6">
          <h3 className="text-base font-bold text-slate-900 border-b pb-2">รูปแบบและขนาดตัวอักษร (Fonts)</h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-2">เลือกฟอนต์หลัก (Font Family)</label>
              <div className="space-y-2">
                {[
                  { name: 'Prompt', desc: 'ยอดนิยม อ่านง่าย สไตล์โมเดิร์น' },
                  { name: 'Kanit', desc: 'ขอบมน ร่วมสมัย ชัดเจน' },
                  { name: 'Sarabun', desc: 'ทางการ เรียบร้อย สะอาดตา' },
                  { name: 'Chakra Petch', desc: 'สไตล์เทค โมเดิร์น ล้ำสมัย' },
                  { name: 'Inter', desc: 'Standard Minimalist Font' },
                ].map((font) => (
                  <button
                    key={font.name}
                    type="button"
                    onClick={() => updateSettings({ fontFamily: font.name as any })}
                    className={`w-full p-3 rounded-xl border text-left flex items-center justify-between transition-all ${
                      settings.fontFamily === font.name
                        ? 'border-2 border-indigo-600 bg-indigo-50/50'
                        : 'border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <div>
                      <p className="font-bold text-sm text-slate-800" style={{ fontFamily: font.name }}>
                        {font.name} (ตัวอย่างข้อความ)
                      </p>
                      <p className="text-[11px] text-slate-500">{font.desc}</p>
                    </div>
                    {settings.fontFamily === font.name && <Check className="w-5 h-5 text-indigo-600" />}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-2">ขนาดตัวอักษร (Font Size)</label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'sm', label: 'ขนาดเล็ก (Small)' },
                  { id: 'md', label: 'ขนาดปกติ (Medium)' },
                  { id: 'lg', label: 'ขนาดใหญ่ (Large)' },
                ].map((size) => (
                  <button
                    key={size.id}
                    type="button"
                    onClick={() => updateSettings({ fontSize: size.id as any })}
                    className={`p-3 rounded-xl border text-xs font-bold transition-all ${
                      settings.fontSize === size.id
                        ? 'bg-indigo-600 text-white border-indigo-600'
                        : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {size.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SECTION 4: Calendar & Date Settings */}
      {activeSection === 'calendar' && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-6">
          <div className="border-b pb-2">
            <h3 className="text-base font-bold text-slate-900">ตั้งค่าวันที่และปฏิทิน (Date & Calendar Settings)</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              ปรับแต่งสีของทุกส่วนในปฏิทินได้อย่างอิสระ ทั้งแถบวัน, พื้นหลังวันที่, วันที่ถูกเลือก, วันปัจจุบัน และสีปฏิทินเช็กอินเป้าหมาย
            </p>
          </div>

          {/* AD vs BE Format */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-slate-700">รูปแบบแสดงปี (Year Format)</label>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => updateSettings({ dateFormat: 'AD' })}
                className={`px-4 py-2 rounded-xl border text-xs font-bold transition-all ${
                  settings.dateFormat === 'AD'
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                ค.ศ. (Christian Era e.g. 2026)
              </button>
              <button
                type="button"
                onClick={() => updateSettings({ dateFormat: 'BE' })}
                className={`px-4 py-2 rounded-xl border text-xs font-bold transition-all ${
                  settings.dateFormat === 'BE'
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                พ.ศ. (Buddhist Era e.g. 2569)
              </button>
            </div>
          </div>

          {/* Data Sources on Calendar */}
          <div className="space-y-2 pt-3 border-t border-slate-100">
            <label className="block text-xs font-bold text-slate-700">รายการที่จะนำมาแสดงในหน้าปฏิทินรวม</label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <label className="flex items-center gap-2.5 p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 cursor-pointer hover:bg-slate-100/80">
                <input
                  type="checkbox"
                  checked={settings.calendar.sources.todo}
                  onChange={(e) =>
                    updateSettings({
                      calendar: {
                        ...settings.calendar,
                        sources: { ...settings.calendar.sources, todo: e.target.checked },
                      },
                    })
                  }
                  className="rounded text-indigo-600 focus:ring-indigo-500 w-4 h-4"
                />
                <span>สิ่งต้องทำ (To-Do List)</span>
              </label>

              <label className="flex items-center gap-2.5 p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 cursor-pointer hover:bg-slate-100/80">
                <input
                  type="checkbox"
                  checked={settings.calendar.sources.projects}
                  onChange={(e) =>
                    updateSettings({
                      calendar: {
                        ...settings.calendar,
                        sources: { ...settings.calendar.sources, projects: e.target.checked },
                      },
                    })
                  }
                  className="rounded text-indigo-600 focus:ring-indigo-500 w-4 h-4"
                />
                <span>ย่อยโปรเจกต์ (Projects)</span>
              </label>

              <label className="flex items-center gap-2.5 p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 cursor-pointer hover:bg-slate-100/80">
                <input
                  type="checkbox"
                  checked={settings.calendar.sources.goals}
                  onChange={(e) =>
                    updateSettings({
                      calendar: {
                        ...settings.calendar,
                        sources: { ...settings.calendar.sources, goals: e.target.checked },
                      },
                    })
                  }
                  className="rounded text-indigo-600 focus:ring-indigo-500 w-4 h-4"
                />
                <span>เช็กอินเป้าหมาย (Goals)</span>
              </label>
            </div>
          </div>

          {/* Section: Calendar Parts Color Customization */}
          <div className="space-y-4 pt-4 border-t border-slate-100">
            <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-indigo-600" />
              <span>ปรับแต่งสีส่วนต่างๆ ของปฏิทิน (Calendar Parts Colors)</span>
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
              {/* 1. Month Header Bar */}
              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800 block">1. แถบเดือนหลัก (Month Header)</span>
                  <div
                    className="px-2 py-0.5 rounded text-[10px] font-bold border"
                    style={{
                      backgroundColor: settings.calendar.headerBg || '#4F46E5',
                      color: settings.calendar.headerTextColor || '#FFFFFF',
                      borderColor: settings.calendar.headerBg || '#4F46E5',
                    }}
                  >
                    ตัวอย่าง
                  </div>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">สีพื้นหลังแถบเดือน</label>
                  <input
                    type="color"
                    value={settings.calendar.headerBg || '#4F46E5'}
                    onChange={(e) =>
                      updateSettings({ calendar: { ...settings.calendar, headerBg: e.target.value } })
                    }
                    className="w-full h-8 rounded-lg border p-0.5 cursor-pointer"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">สีข้อความแถบเดือน</label>
                  <input
                    type="color"
                    value={settings.calendar.headerTextColor || '#FFFFFF'}
                    onChange={(e) =>
                      updateSettings({ calendar: { ...settings.calendar, headerTextColor: e.target.value } })
                    }
                    className="w-full h-8 rounded-lg border p-0.5 cursor-pointer"
                  />
                </div>
              </div>

              {/* 2. Weekday Header Bar */}
              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800 block">2. แถบวัน (จันทร์-อาทิตย์)</span>
                  <div
                    className="px-2 py-0.5 rounded text-[10px] font-bold border"
                    style={{
                      backgroundColor: settings.calendar.weekHeaderBg || '#F8FAFC',
                      color: settings.calendar.weekHeaderTextColor || '#475569',
                      borderColor: settings.calendar.borderColor || '#E2E8F0',
                    }}
                  >
                    จ อ พ
                  </div>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">สีพื้นหลังแถบวัน</label>
                  <input
                    type="color"
                    value={settings.calendar.weekHeaderBg || '#F8FAFC'}
                    onChange={(e) =>
                      updateSettings({ calendar: { ...settings.calendar, weekHeaderBg: e.target.value } })
                    }
                    className="w-full h-8 rounded-lg border p-0.5 cursor-pointer"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">สีข้อความแถบวัน</label>
                  <input
                    type="color"
                    value={settings.calendar.weekHeaderTextColor || '#475569'}
                    onChange={(e) =>
                      updateSettings({ calendar: { ...settings.calendar, weekHeaderTextColor: e.target.value } })
                    }
                    className="w-full h-8 rounded-lg border p-0.5 cursor-pointer"
                  />
                </div>
              </div>

              {/* 3. Regular Date Cells */}
              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800 block">3. พื้นหลังและตัวเลขอิสระ</span>
                  <div
                    className="w-7 h-6 rounded flex items-center justify-center text-[10px] font-bold border"
                    style={{
                      backgroundColor: settings.calendar.cellBg || '#FFFFFF',
                      color: settings.calendar.cellTextColor || '#1E293B',
                      borderColor: settings.calendar.borderColor || '#E2E8F0',
                    }}
                  >
                    15
                  </div>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">สีพื้นหลังวันที่ทั่วไป</label>
                  <input
                    type="color"
                    value={settings.calendar.cellBg || '#FFFFFF'}
                    onChange={(e) =>
                      updateSettings({ calendar: { ...settings.calendar, cellBg: e.target.value } })
                    }
                    className="w-full h-8 rounded-lg border p-0.5 cursor-pointer"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">สีตัวอักษรวันที่ทั่วไป</label>
                  <input
                    type="color"
                    value={settings.calendar.cellTextColor || '#1E293B'}
                    onChange={(e) =>
                      updateSettings({ calendar: { ...settings.calendar, cellTextColor: e.target.value } })
                    }
                    className="w-full h-8 rounded-lg border p-0.5 cursor-pointer"
                  />
                </div>
              </div>

              {/* 4. Selected Date Cell */}
              <div className="p-3.5 bg-indigo-50/60 border border-indigo-200/80 rounded-2xl space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-indigo-900 block">4. วันที่ถูกเลือก (Selected Date)</span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() =>
                        updateSettings({
                          calendar: {
                            ...settings.calendar,
                            selectedDayBg: settings.calendar.selectedDayBg === 'transparent' ? '#4F46E5' : '#4F46E5',
                          },
                        })
                      }
                      className={`px-2 py-0.5 rounded text-[10px] font-bold transition-all ${
                        settings.calendar.selectedDayBg !== 'transparent'
                          ? 'bg-indigo-600 text-white shadow-xs'
                          : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                      }`}
                    >
                      🎨 มีสี
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateSettings({
                          calendar: {
                            ...settings.calendar,
                            selectedDayBg: 'transparent',
                          },
                        })
                      }
                      className={`px-2 py-0.5 rounded text-[10px] font-bold transition-all ${
                        settings.calendar.selectedDayBg === 'transparent'
                          ? 'bg-indigo-600 text-white shadow-xs'
                          : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                      }`}
                    >
                      🚫 ไม่มีสี
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">สีพื้นหลังวันที่ถูกเลือก</label>
                  {settings.calendar.selectedDayBg === 'transparent' ? (
                    <div className="w-full h-8 rounded-lg border border-dashed border-slate-300 bg-slate-100/70 text-slate-500 text-xs font-semibold flex items-center justify-center gap-1.5">
                      <span>🚫 ไม่มีสีพื้นหลัง (โปร่งใส)</span>
                    </div>
                  ) : (
                    <input
                      type="color"
                      value={settings.calendar.selectedDayBg || '#4F46E5'}
                      onChange={(e) =>
                        updateSettings({ calendar: { ...settings.calendar, selectedDayBg: e.target.value } })
                      }
                      className="w-full h-8 rounded-lg border p-0.5 cursor-pointer"
                    />
                  )}
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">สีข้อความวันที่ถูกเลือก</label>
                  <input
                    type="color"
                    value={
                      settings.calendar.selectedDayBg === 'transparent'
                        ? settings.calendar.selectedDayTextColor || settings.calendar.cellTextColor || '#1E293B'
                        : settings.calendar.selectedDayTextColor || '#FFFFFF'
                    }
                    onChange={(e) =>
                      updateSettings({ calendar: { ...settings.calendar, selectedDayTextColor: e.target.value } })
                    }
                    className="w-full h-8 rounded-lg border p-0.5 cursor-pointer"
                  />
                </div>
              </div>

              {/* 5. Today Highlight */}
              <div className="p-3.5 bg-emerald-50/60 border border-emerald-200/80 rounded-2xl space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-emerald-900 block">5. วันปัจจุบัน (Today Highlight)</span>
                  <div
                    className="w-7 h-6 rounded flex items-center justify-center text-[10px] font-bold border-2"
                    style={{
                      backgroundColor: settings.calendar.todayBg || '#EEF2FF',
                      color: settings.calendar.todayTextColor || '#4338CA',
                      borderColor: settings.calendar.todayBorderColor || '#6366F1',
                    }}
                  >
                    วันนี้
                  </div>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">สีพื้นหลังวันปัจจุบัน</label>
                  <input
                    type="color"
                    value={settings.calendar.todayBg || '#EEF2FF'}
                    onChange={(e) =>
                      updateSettings({ calendar: { ...settings.calendar, todayBg: e.target.value } })
                    }
                    className="w-full h-8 rounded-lg border p-0.5 cursor-pointer"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">สีข้อความ/ตัวเลขวันปัจจุบัน</label>
                  <input
                    type="color"
                    value={settings.calendar.todayTextColor || '#4338CA'}
                    onChange={(e) =>
                      updateSettings({ calendar: { ...settings.calendar, todayTextColor: e.target.value } })
                    }
                    className="w-full h-8 rounded-lg border p-0.5 cursor-pointer"
                  />
                </div>
              </div>

              {/* 6. Today Border & Accent */}
              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800 block">6. สีกรอบวันปัจจุบัน & กรอบรวม</span>
                  <div
                    className="w-7 h-6 rounded flex items-center justify-center text-[10px] font-bold border-2"
                    style={{
                      backgroundColor: '#FFFFFF',
                      color: '#475569',
                      borderColor: settings.calendar.todayBorderColor || '#6366F1',
                    }}
                  >
                    กรอบ
                  </div>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">สีกรอบเน้นวันปัจจุบัน</label>
                  <input
                    type="color"
                    value={settings.calendar.todayBorderColor || '#6366F1'}
                    onChange={(e) =>
                      updateSettings({ calendar: { ...settings.calendar, todayBorderColor: e.target.value } })
                    }
                    className="w-full h-8 rounded-lg border p-0.5 cursor-pointer"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">สีกรอบตารางปฏิทิน</label>
                  <input
                    type="color"
                    value={settings.calendar.borderColor || '#E2E8F0'}
                    onChange={(e) =>
                      updateSettings({ calendar: { ...settings.calendar, borderColor: e.target.value } })
                    }
                    className="w-full h-8 rounded-lg border p-0.5 cursor-pointer"
                  />
                </div>
              </div>

              {/* 7. Calendar Container Background & Main Text */}
              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl space-y-2 col-span-1 sm:col-span-2">
                <span className="text-xs font-bold text-slate-800 block">7. โครงสร้างตัวกล่องปฏิทิน (Container)</span>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">สีพื้นหลังกล่องปฏิทิน</label>
                    <input
                      type="color"
                      value={settings.calendar.calendarBg || '#FFFFFF'}
                      onChange={(e) =>
                        updateSettings({ calendar: { ...settings.calendar, calendarBg: e.target.value } })
                      }
                      className="w-full h-8 rounded-lg border p-0.5 cursor-pointer"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">สีข้อความหลักทั่วไป</label>
                    <input
                      type="color"
                      value={settings.calendar.textColor || '#1E293B'}
                      onChange={(e) =>
                        updateSettings({ calendar: { ...settings.calendar, textColor: e.target.value } })
                      }
                      className="w-full h-8 rounded-lg border p-0.5 cursor-pointer"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Section: Goals Check-in Calendar Customization */}
          <div className="space-y-4 pt-4 border-t border-slate-100">
            <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
              <Target className="w-4 h-4 text-emerald-600" />
              <span>ปรับสีของปฏิทินเช็กอินเป้าหมาย (Goals Check-in Calendar Color)</span>
            </h4>

            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/80 space-y-3">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-bold text-slate-800">โหมดการใช้สีในปฏิทินเช็กอินเป้าหมาย</p>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    เลือกได้ว่าจะใช้สีธีมตามสีของแต่ละเป้าหมาย หรือกำหนดสีเช็กอินคงที่ด้วยตนเอง
                  </p>
                </div>

                <div className="flex items-center gap-2 bg-white p-1 rounded-xl border border-slate-200 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      updateSettings({
                        calendar: { ...settings.calendar, goalsCheckInColorMode: 'goalTheme' },
                      })
                    }
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                      (settings.calendar.goalsCheckInColorMode || 'goalTheme') === 'goalTheme'
                        ? 'bg-emerald-600 text-white shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    🎯 ตามธีมเป้าหมาย
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      updateSettings({
                        calendar: { ...settings.calendar, goalsCheckInColorMode: 'custom' },
                      })
                    }
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                      settings.calendar.goalsCheckInColorMode === 'custom'
                        ? 'bg-indigo-600 text-white shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    🎨 กำหนดสีเอง
                  </button>
                </div>
              </div>

              {settings.calendar.goalsCheckInColorMode === 'custom' && (
                <div className="pt-2 border-t border-slate-200/60 flex items-center gap-3">
                  <label className="text-xs font-bold text-slate-700 shrink-0">
                    เลือกสีเช็กอินเป้าหมายแบบกำหนดเอง:
                  </label>
                  <input
                    type="color"
                    value={settings.calendar.goalsCheckInCustomColor || '#10B981'}
                    onChange={(e) =>
                      updateSettings({
                        calendar: { ...settings.calendar, goalsCheckInCustomColor: e.target.value },
                      })
                    }
                    className="w-10 h-8 rounded-lg border p-0.5 cursor-pointer"
                  />
                  <span className="text-xs font-mono font-bold text-slate-600">
                    {settings.calendar.goalsCheckInCustomColor || '#10B981'}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Live Preview Box */}
          <div className="space-y-2 pt-4 border-t border-slate-100">
            <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
              ตัวอย่างการแสดงผลปฏิทินที่ตั้งค่าไว้ (Live Calendar Preview)
            </h4>

            <div
              className="p-4 rounded-2xl border space-y-3 transition-all"
              style={{
                backgroundColor: settings.calendar.calendarBg || '#FFFFFF',
                borderColor: settings.calendar.borderColor || '#E2E8F0',
                color: settings.calendar.textColor || '#1E293B',
              }}
            >
              {/* Header Preview */}
              <div
                className="p-3 rounded-xl flex items-center justify-between text-xs font-bold"
                style={{
                  backgroundColor: settings.calendar.headerBg || '#4F46E5',
                  color: settings.calendar.headerTextColor || '#FFFFFF',
                }}
              >
                <span>สิงหาคม 2026</span>
                <span className="text-[10px] opacity-80">แถบเดือนหลัก</span>
              </div>

              {/* Days Header Bar Preview */}
              <div
                className="grid grid-cols-7 text-center font-bold text-[11px] py-1.5 rounded-lg border"
                style={{
                  backgroundColor: settings.calendar.weekHeaderBg || '#F8FAFC',
                  color: settings.calendar.weekHeaderTextColor || '#475569',
                  borderColor: settings.calendar.borderColor || '#E2E8F0',
                }}
              >
                <div>อา</div>
                <div>จ</div>
                <div>อ</div>
                <div>พ</div>
                <div>พฤ</div>
                <div>ศ</div>
                <div>ส</div>
              </div>

              {/* Sample Cells Grid */}
              <div className="grid grid-cols-7 gap-1.5 text-center text-xs">
                {/* Regular */}
                <div
                  className="p-2 rounded-lg border font-semibold flex flex-col items-center justify-center min-h-[45px]"
                  style={{
                    backgroundColor: settings.calendar.cellBg || '#FFFFFF',
                    color: settings.calendar.cellTextColor || '#1E293B',
                    borderColor: settings.calendar.borderColor || '#E2E8F0',
                  }}
                >
                  <span>1</span>
                  <span className="text-[9px] opacity-60">ปกติ</span>
                </div>

                {/* Selected */}
                <div
                  className={`p-2 rounded-lg border font-bold flex flex-col items-center justify-center min-h-[45px] shadow-xs ${
                    settings.calendar.selectedDayBg === 'transparent' ? 'ring-2 ring-indigo-500' : ''
                  }`}
                  style={{
                    backgroundColor:
                      settings.calendar.selectedDayBg === 'transparent'
                        ? settings.calendar.cellBg || '#FFFFFF'
                        : settings.calendar.selectedDayBg || '#4F46E5',
                    color:
                      settings.calendar.selectedDayBg === 'transparent'
                        ? settings.calendar.selectedDayTextColor || settings.calendar.cellTextColor || '#1E293B'
                        : settings.calendar.selectedDayTextColor || '#FFFFFF',
                    borderColor:
                      settings.calendar.selectedDayBg === 'transparent'
                        ? settings.calendar.borderColor || '#E2E8F0'
                        : settings.calendar.selectedDayBg || '#4F46E5',
                  }}
                >
                  <span>2</span>
                  <span className="text-[9px]">ที่เลือก</span>
                </div>

                {/* Today */}
                <div
                  className="p-2 rounded-lg border-2 font-black flex flex-col items-center justify-center min-h-[45px]"
                  style={{
                    backgroundColor: settings.calendar.todayBg || '#EEF2FF',
                    color: settings.calendar.todayTextColor || '#4338CA',
                    borderColor: settings.calendar.todayBorderColor || '#6366F1',
                  }}
                >
                  <span>3</span>
                  <span className="text-[9px]">วันนี้</span>
                </div>

                {/* Goal Check-in Preview */}
                <div
                  className="p-2 rounded-lg border font-bold flex flex-col items-center justify-center min-h-[45px]"
                  style={{
                    backgroundColor:
                      settings.calendar.goalsCheckInColorMode === 'custom'
                        ? `${settings.calendar.goalsCheckInCustomColor || '#10B981'}20`
                        : '#D1FAE5',
                    color:
                      settings.calendar.goalsCheckInColorMode === 'custom'
                        ? settings.calendar.goalsCheckInCustomColor || '#10B981'
                        : '#047857',
                    borderColor:
                      settings.calendar.goalsCheckInColorMode === 'custom'
                        ? settings.calendar.goalsCheckInCustomColor || '#10B981'
                        : '#10B981',
                  }}
                >
                  <span>4</span>
                  <span className="text-[9px]">เช็กอิน</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SECTION 5: Taxonomy (Categories, Statuses, Priorities) */}
      {activeSection === 'taxonomy' && (
        <div className="space-y-6">
          {/* Categories */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
            <h3 className="text-base font-bold text-slate-900 border-b pb-2">หมวดหมู่งาน (Categories)</h3>

            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={() => {
                  setEmojiTarget('cat');
                  setIsEmojiPickerOpen(true);
                }}
                className="p-2 bg-slate-100 border rounded-xl text-xl"
              >
                {newCatIcon}
              </button>
              <input
                type="text"
                placeholder="ชื่อหมวดหมู่..."
                value={newCatName}
                onChange={(e) => setNewCatName(e.target.value)}
                className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
              />
              <input
                type="color"
                value={newCatColor}
                onChange={(e) => setNewCatColor(e.target.value)}
                className="w-9 h-9 rounded-xl border p-0.5 cursor-pointer"
              />
              <button
                type="button"
                onClick={handleAddCategory}
                className="px-3.5 py-2 bg-indigo-600 text-white text-xs font-semibold rounded-xl"
              >
                เพิ่มหมวดหมู่
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-2">
              {settings.categories.map((c) => (
                <div key={c.id} className="p-2.5 rounded-xl border flex items-center justify-between" style={{ backgroundColor: `${c.color}10`, borderColor: `${c.color}30` }}>
                  <div className="flex items-center gap-2">
                    <span>{c.icon}</span>
                    <span className="text-xs font-bold" style={{ color: c.color }}>{c.name}</span>
                  </div>
                  <button onClick={() => handleDeleteCategory(c.id)} className="text-red-500 hover:bg-white p-1 rounded">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Statuses */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
            <h3 className="text-base font-bold text-slate-900 border-b pb-2">สถานะงาน (Statuses)</h3>

            <div className="flex items-center gap-2 flex-wrap">
              <input
                type="text"
                placeholder="ชื่อสถานะ..."
                value={newStatName}
                onChange={(e) => setNewStatName(e.target.value)}
                className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
              />
              <input
                type="color"
                value={newStatColor}
                onChange={(e) => setNewStatColor(e.target.value)}
                className="w-9 h-9 rounded-xl border p-0.5 cursor-pointer"
              />
              <button
                type="button"
                onClick={handleAddStatus}
                className="px-3.5 py-2 bg-indigo-600 text-white text-xs font-semibold rounded-xl"
              >
                เพิ่มสถานะ
              </button>
            </div>

            <div className="flex items-center gap-2 flex-wrap pt-2">
              {settings.statuses.map((s) => (
                <div key={s.id} className="px-3 py-1.5 rounded-xl border flex items-center gap-2" style={{ backgroundColor: `${s.color}15`, borderColor: `${s.color}30`, color: s.color }}>
                  <span className="text-xs font-bold">{s.name}</span>
                  <button onClick={() => handleDeleteStatus(s.id)} className="hover:text-red-600">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Priorities */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
            <h3 className="text-base font-bold text-slate-900 border-b pb-2">ระดับความสำคัญ (Priorities)</h3>

            <div className="flex items-center gap-2 flex-wrap">
              <input
                type="text"
                placeholder="ชื่อความสำคัญ..."
                value={newPrioName}
                onChange={(e) => setNewPrioName(e.target.value)}
                className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
              />
              <input
                type="color"
                value={newPrioColor}
                onChange={(e) => setNewPrioColor(e.target.value)}
                className="w-9 h-9 rounded-xl border p-0.5 cursor-pointer"
              />
              <button
                type="button"
                onClick={handleAddPriority}
                className="px-3.5 py-2 bg-indigo-600 text-white text-xs font-semibold rounded-xl"
              >
                เพิ่มความสำคัญ
              </button>
            </div>

            <div className="flex items-center gap-2 flex-wrap pt-2">
              {settings.priorities.map((p) => (
                <div key={p.id} className="px-3 py-1.5 rounded-xl border flex items-center gap-2" style={{ backgroundColor: `${p.color}15`, borderColor: `${p.color}30`, color: p.color }}>
                  <span className="text-xs font-bold">{p.name}</span>
                  <button onClick={() => handleDeletePriority(p.id)} className="hover:text-red-600">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SECTION 6: Emojis Management */}
      {activeSection === 'emojis' && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
          <h3 className="text-base font-bold text-slate-900 border-b pb-2">จัดการคลังอิโมจิในระบบ (Emoji Library)</h3>

          <div className="grid grid-cols-6 sm:grid-cols-10 gap-2 max-h-80 overflow-y-auto p-2 border border-slate-100 rounded-2xl">
            {settings.emojis.map((emoji) => (
              <div key={emoji} className="relative group p-2 text-2xl text-center bg-slate-50 rounded-xl border border-slate-200/60">
                <span>{emoji}</span>
                <button
                  type="button"
                  onClick={() => deleteCustomEmoji(emoji)}
                  className="absolute -top-1 -right-1 p-0.5 bg-red-600 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>

          <button
            onClick={() => {
              const input = prompt('ใส่อิโมจิใหม่ที่ต้องการเพิ่ม (เช่น 🥑, 🎨, ✈️):');
              if (input) addCustomEmoji(input.trim());
            }}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-xl shadow-sm flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>เพิ่มอิโมจิใหม่</span>
          </button>
        </div>
      )}

      {/* SECTION 7: Backup & Database */}
      {activeSection === 'backup' && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-6">
          <h3 className="text-base font-bold text-slate-900 border-b pb-2">ระบบฐานข้อมูลและการส่งออก (Database & Backup)</h3>

          <div className="space-y-3">
            <p className="text-xs text-slate-600">
              สถานะการซิงค์ข้อมูล: <strong className="text-indigo-600">{syncStatus}</strong> ({currentUser ? `ผู้ใช้: ${currentUser.email}` : 'ไม่ได้เข้าสู่ระบบ Google - ข้อมูลเซฟในเครื่อง'})
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={exportDataJSON}
                className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-sm flex items-center gap-2"
              >
                <Download className="w-4 h-4" />
                <span>ส่งออกข้อมูลเป็นไฟล์ JSON</span>
              </button>

              <label className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl cursor-pointer flex items-center gap-2">
                <Upload className="w-4 h-4 text-indigo-600" />
                <span>นำเข้าไฟล์สำรองข้อมูล (Import Backup)</span>
                <input type="file" accept=".json" onChange={handleFileUpload} className="hidden" />
              </label>

              <button
                type="button"
                onClick={resetToDefaultData}
                className="px-4 py-2.5 bg-red-50 hover:bg-red-100 text-red-600 text-xs font-bold rounded-xl flex items-center gap-2"
              >
                <RefreshCw className="w-4 h-4" />
                <span>รีเซ็ตข้อมูลเป็นค่าเริ่มต้น</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Emoji Modal Helper */}
      <EmojiPickerModal
        isOpen={isEmojiPickerOpen}
        onClose={() => setIsEmojiPickerOpen(false)}
        onSelectEmoji={(selected) => {
          if (emojiTarget === 'cat') setNewCatIcon(selected);
          if (emojiTarget === 'page') setNewPageIcon(selected);
        }}
      />
    </div>
  );
};
