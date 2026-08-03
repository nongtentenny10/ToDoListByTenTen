import React, { useState } from 'react';
import { 
  FolderKanban, Plus, Edit3, Trash2, CheckCircle2, Circle, Calendar as CalendarIcon, 
  ChevronDown, ChevronRight, Check, ListTodo 
} from 'lucide-react';
import { usePlanner } from '../../context/PlannerContext';
import { Project, ProjectItem } from '../../types/planner';
import { EmojiPickerModal } from '../EmojiPickerModal';

export const ProjectsView: React.FC = () => {
  const { 
    projects, addProject, updateProject, deleteProject, 
    addProjectItem, updateProjectItem, deleteProjectItem, toggleProjectItemComplete, 
    settings 
  } = usePlanner();

  // Active Project for Detail & Items Management
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(projects[0]?.id || null);

  // Project Modal State
  const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);

  // Form State Project
  const [projName, setProjName] = useState('');
  const [projIcon, setProjIcon] = useState('🚀');
  const [projColor, setProjColor] = useState('#6366F1');
  const [projStartDate, setProjStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [projEndDate, setProjEndDate] = useState(
    new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
  );
  const [projNote, setProjNote] = useState('');

  // Item Modal State
  const [isItemModalOpen, setIsItemModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<ProjectItem | null>(null);

  // Form State Item
  const [itemTitle, setItemTitle] = useState('');
  const [itemStartDate, setItemStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [itemTargetDueDate, setItemTargetDueDate] = useState(new Date().toISOString().split('T')[0]);
  const [itemStatusId, setItemStatusId] = useState(settings.statuses[0]?.id || '');

  // Emoji Picker
  const [isEmojiPickerOpen, setIsEmojiPickerOpen] = useState(false);

  const activeProject = projects.find((p) => p.id === selectedProjectId) || projects[0];

  const handleOpenAddProject = () => {
    setEditingProject(null);
    setProjName('');
    setProjIcon('🚀');
    setProjColor('#6366F1');
    setProjStartDate(new Date().toISOString().split('T')[0]);
    setProjEndDate(
      new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
    );
    setProjNote('');
    setIsProjectModalOpen(true);
  };

  const handleOpenEditProject = (p: Project) => {
    setEditingProject(p);
    setProjName(p.name);
    setProjIcon(p.icon || '🚀');
    setProjColor(p.color || '#6366F1');
    setProjStartDate(p.startDate);
    setProjEndDate(p.endDate);
    setProjNote(p.note);
    setIsProjectModalOpen(true);
  };

  const handleSaveProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!projName.trim()) return;

    if (editingProject) {
      updateProject(editingProject.id, {
        name: projName.trim(),
        icon: projIcon,
        color: projColor,
        startDate: projStartDate,
        endDate: projEndDate,
        note: projNote,
      });
    } else {
      addProject({
        name: projName.trim(),
        icon: projIcon,
        color: projColor,
        startDate: projStartDate,
        endDate: projEndDate,
        note: projNote,
      });
    }

    setIsProjectModalOpen(false);
  };

  const handleOpenAddItem = () => {
    setEditingItem(null);
    setItemTitle('');
    setItemStartDate(new Date().toISOString().split('T')[0]);
    setItemTargetDueDate(new Date().toISOString().split('T')[0]);
    setItemStatusId(settings.statuses[0]?.id || '');
    setIsItemModalOpen(true);
  };

  const handleOpenEditItem = (item: ProjectItem) => {
    setEditingItem(item);
    setItemTitle(item.title);
    setItemStartDate(item.startDate);
    setItemTargetDueDate(item.targetDueDate);
    setItemStatusId(item.statusId);
    setIsItemModalOpen(true);
  };

  const handleSaveItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!itemTitle.trim() || !activeProject) return;

    if (editingItem) {
      updateProjectItem(activeProject.id, editingItem.id, {
        title: itemTitle.trim(),
        startDate: itemStartDate,
        targetDueDate: itemTargetDueDate,
        statusId: itemStatusId,
      });
    } else {
      addProjectItem(activeProject.id, {
        title: itemTitle.trim(),
        startDate: itemStartDate,
        targetDueDate: itemTargetDueDate,
        statusId: itemStatusId,
        completed: false,
      });
    }

    setIsItemModalOpen(false);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">การจัดการโปรเจกต์ (Project Planner)</h2>
          <p className="text-sm text-slate-500">รวมศูนย์การทำงาน กำหนดเช็กลิสต์ย่อย พร้อมวันเริ่มและวันคาดว่าจะเสร็จ</p>
        </div>

        <button
          onClick={handleOpenAddProject}
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-2xl shadow-md shadow-indigo-200 flex items-center gap-2 transition-all active:scale-95"
        >
          <Plus className="w-4 h-4" />
          <span>เพิ่มโปรเจกต์ใหม่</span>
        </button>
      </div>

      {/* Grid Layout: Left Projects List, Right Project Checklists */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Projects Cards */}
        <div className="lg:col-span-5 space-y-3">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider px-1">
            โปรเจกต์ทั้งหมด ({projects.length})
          </h3>

          {projects.length === 0 ? (
            <div className="bg-white p-8 text-center rounded-2xl border border-dashed border-slate-200 space-y-2">
              <FolderKanban className="w-8 h-8 text-slate-300 mx-auto" />
              <p className="text-sm font-semibold text-slate-600">ยังไม่มีโปรเจกต์</p>
              <p className="text-xs text-slate-400">สร้างโปรเจกต์แรกเพื่อเริ่มต้นการทำงาน</p>
            </div>
          ) : (
            projects.map((p) => {
              const isSelected = activeProject && activeProject.id === p.id;
              const totalItems = p.items.length;
              const completedCount = p.items.filter((i) => i.completed).length;
              const pct = totalItems > 0 ? Math.round((completedCount / totalItems) * 100) : 0;

              return (
                <div
                  key={p.id}
                  onClick={() => setSelectedProjectId(p.id)}
                  className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                    isSelected
                      ? 'bg-white border-2 border-indigo-600 shadow-md ring-2 ring-indigo-500/10'
                      : 'bg-white border-slate-200/80 hover:border-indigo-300 hover:shadow-sm'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2.5">
                      <span className="text-2xl p-2 rounded-xl bg-slate-50 border border-slate-100">{p.icon}</span>
                      <div>
                        <h4 className="font-bold text-sm text-slate-800">{p.name}</h4>
                        <p className="text-[11px] text-slate-400">
                          {p.startDate} ถึง {p.endDate}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleOpenEditProject(p);
                        }}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-slate-100"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteProject(p.id);
                        }}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-slate-100"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Progress */}
                  <div className="space-y-1 mt-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-500 font-medium">
                        รายการย่อยสำเร็จ {completedCount} / {totalItems}
                      </span>
                      <span className="font-bold text-indigo-600">{pct}%</span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${pct}%`,
                          backgroundColor: p.color || '#6366F1',
                        }}
                      ></div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Right Active Project Items Checklists */}
        <div className="lg:col-span-7 space-y-4">
          {activeProject ? (
            <div
              className="bg-white p-5 rounded-2xl border shadow-sm space-y-4"
              style={{ borderColor: `${activeProject.color || '#6366F1'}40` }}
            >
              <div className="flex items-start justify-between pb-3 border-b border-slate-100 gap-3">
                <div className="flex items-center gap-3">
                  <span
                    className="text-3xl p-2 rounded-2xl border"
                    style={{
                      backgroundColor: `${activeProject.color || '#6366F1'}15`,
                      borderColor: `${activeProject.color || '#6366F1'}35`,
                    }}
                  >
                    {activeProject.icon}
                  </span>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-lg font-bold text-slate-900">{activeProject.name}</h3>
                      <span
                        className="w-3 h-3 rounded-full border border-black/10 shrink-0"
                        style={{ backgroundColor: activeProject.color || '#6366F1' }}
                        title={`สีธีมโปรเจกต์: ${activeProject.color}`}
                      />
                    </div>
                    <p className="text-xs text-slate-500">
                      ช่วงเวลาโปรเจกต์: {activeProject.startDate} ถึง {activeProject.endDate}
                    </p>
                    {activeProject.note && (
                      <p className="text-xs text-slate-500 mt-1 italic">{activeProject.note}</p>
                    )}
                  </div>
                </div>

                <button
                  onClick={handleOpenAddItem}
                  style={{ backgroundColor: activeProject.color || '#6366F1' }}
                  className="px-3.5 py-1.5 text-white text-xs font-semibold rounded-xl flex items-center gap-1.5 transition-all shadow-sm shrink-0 hover:brightness-110 active:scale-95"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>เพิ่มรายการย่อย</span>
                </button>
              </div>

              {/* Sub-tasks Checklists */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold uppercase tracking-wider flex items-center gap-1.5" style={{ color: activeProject.color || '#6366F1' }}>
                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: activeProject.color || '#6366F1' }}></span>
                    <span>เช็กลิสต์สิ่งที่ต้องทำในโปรเจกต์ ({activeProject.items.length})</span>
                  </h4>
                  <span className="text-[11px] font-medium text-slate-400">
                    ธีมสีโปรเจกต์
                  </span>
                </div>

                {activeProject.items.length === 0 ? (
                  <div className="bg-slate-50/60 p-8 text-center rounded-2xl border border-dashed border-slate-200 space-y-2">
                    <ListTodo className="w-6 h-6 text-slate-300 mx-auto" />
                    <p className="text-xs font-semibold text-slate-600">ยังไม่มีรายการย่อยในโปรเจกต์นี้</p>
                    <p className="text-[11px] text-slate-400">กดปุ่ม "เพิ่มรายการย่อย" เพื่อเริ่มแบ่งงาน</p>
                  </div>
                ) : (
                  activeProject.items.map((item) => {
                    const status = settings.statuses.find((s) => s.id === item.statusId);
                    const projColor = activeProject.color || '#6366F1';

                    return (
                      <div
                        key={item.id}
                        className={`p-3.5 rounded-xl border transition-all flex items-center justify-between gap-3 ${
                          item.completed
                            ? 'bg-slate-50/60 border-slate-100 opacity-60'
                            : 'bg-white shadow-2xs hover:shadow-xs'
                        }`}
                        style={
                          !item.completed
                            ? {
                                borderLeftWidth: '4px',
                                borderLeftColor: projColor,
                                backgroundColor: `${projColor}06`,
                                borderColor: `${projColor}25`,
                              }
                            : undefined
                        }
                      >
                        <div className="flex items-center gap-3 flex-1 min-w-0">
                          {/* Complete Checkbox */}
                          <button
                            onClick={() => toggleProjectItemComplete(activeProject.id, item.id)}
                            className="w-5 h-5 rounded-md border flex items-center justify-center transition-all shrink-0"
                            style={
                              item.completed
                                ? { backgroundColor: projColor, borderColor: projColor, color: '#FFFFFF' }
                                : { borderColor: `${projColor}80`, backgroundColor: '#FFFFFF' }
                            }
                          >
                            {item.completed && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                          </button>

                          <div className="min-w-0 flex-1">
                            <p
                              className={`text-xs font-semibold ${
                                item.completed ? 'line-through text-slate-400' : 'text-slate-800'
                              }`}
                            >
                              {item.title}
                            </p>

                            <div className="flex items-center gap-2 mt-1 text-[11px] text-slate-400 flex-wrap">
                              <span>เริ่ม: {item.startDate}</span>
                              <span>•</span>
                              <span>คาดว่าจะเสร็จ: {item.targetDueDate}</span>
                              {status && (
                                <span
                                  className="px-1.5 py-0.5 rounded text-[10px] font-medium ml-1"
                                  style={{
                                    backgroundColor: `${status.color}15`,
                                    color: status.color,
                                  }}
                                >
                                  {status.name}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            onClick={() => handleOpenEditItem(item)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-slate-100"
                            title="แก้ไข"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => deleteProjectItem(activeProject.id, item.id)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-slate-100"
                            title="ลบ"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          ) : (
            <div className="bg-white p-12 text-center rounded-2xl border border-slate-200">
              <p className="text-slate-500 font-semibold">เลือกโปรเจกต์ทางซ้ายมือเพื่อดูเช็กลิสต์งาน</p>
            </div>
          )}
        </div>
      </div>

      {/* Add / Edit Project Modal */}
      {isProjectModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6 border border-slate-100 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-lg font-bold text-slate-800">
                {editingProject ? 'แก้ไขโปรเจกต์' : 'สร้างโปรเจกต์ใหม่'}
              </h3>
              <button
                onClick={() => setIsProjectModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-sm font-semibold"
              >
                ปิด
              </button>
            </div>

            <form onSubmit={handleSaveProject} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">ชื่อโปรเจกต์ (Project Name)</label>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsEmojiPickerOpen(true)}
                    className="p-2.5 bg-slate-100 hover:bg-indigo-50 border border-slate-200 rounded-xl text-2xl shrink-0"
                  >
                    {projIcon}
                  </button>
                  <input
                    type="text"
                    required
                    placeholder="เช่น ออกแบบเว็บไซต์บริษัท, แคมเปญการตลาด..."
                    value={projName}
                    onChange={(e) => setProjName(e.target.value)}
                    className="flex-1 px-3.5 py-2.5 bg-slate-50 rounded-xl border border-slate-200 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">สีประจำโปรเจกต์</label>
                <div className="flex items-center gap-2">
                  {['#6366F1', '#10B981', '#F59E0B', '#EC4899', '#3B82F6', '#8B5CF6', '#EF4444'].map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setProjColor(c)}
                      className={`w-8 h-8 rounded-full border-2 transition-transform ${
                        projColor === c ? 'scale-110 border-slate-800 ring-2 ring-indigo-500/20' : 'border-transparent'
                      }`}
                      style={{ backgroundColor: c }}
                    ></button>
                  ))}
                  <input
                    type="color"
                    value={projColor}
                    onChange={(e) => setProjColor(e.target.value)}
                    className="w-8 h-8 rounded-lg cursor-pointer border border-slate-200 p-0.5"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">วันเริ่มโปรเจกต์</label>
                  <input
                    type="date"
                    required
                    value={projStartDate}
                    onChange={(e) => setProjStartDate(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">วันสิ้นสุดโปรเจกต์</label>
                  <input
                    type="date"
                    required
                    value={projEndDate}
                    onChange={(e) => setProjEndDate(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">หมายเหตุโปรเจกต์</label>
                <textarea
                  rows={2}
                  placeholder="รายละเอียดวัตถุประสงค์ หรือสรุปโปรเจกต์..."
                  value={projNote}
                  onChange={(e) => setProjNote(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsProjectModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-xl shadow-sm transition-all"
                >
                  บันทึกโปรเจกต์
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add / Edit Project Item Modal */}
      {isItemModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6 border border-slate-100 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-lg font-bold text-slate-800">
                {editingItem ? 'แก้ไขรายการย่อย' : 'เพิ่มรายการย่อยใหม่'}
              </h3>
              <button
                onClick={() => setIsItemModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-sm font-semibold"
              >
                ปิด
              </button>
            </div>

            <form onSubmit={handleSaveItem} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">ชื่อรายการสิ่งที่ต้องทำ</label>
                <input
                  type="text"
                  required
                  placeholder="เช่น ทำ Wireframe ใน Figma, ทดสอบระบบ..."
                  value={itemTitle}
                  onChange={(e) => setItemTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 rounded-xl border border-slate-200 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">วันที่เริ่มทำ</label>
                  <input
                    type="date"
                    required
                    value={itemStartDate}
                    onChange={(e) => setItemStartDate(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">วันที่คาดว่าจะเสร็จสิ้น</label>
                  <input
                    type="date"
                    required
                    value={itemTargetDueDate}
                    onChange={(e) => setItemTargetDueDate(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">สถานะ</label>
                <select
                  value={itemStatusId}
                  onChange={(e) => setItemStatusId(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                >
                  {settings.statuses.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsItemModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-xl shadow-sm transition-all"
                >
                  บันทึกรายการ
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Emoji Selector */}
      <EmojiPickerModal
        isOpen={isEmojiPickerOpen}
        onClose={() => setIsEmojiPickerOpen(false)}
        onSelectEmoji={(selected) => setProjIcon(selected)}
      />
    </div>
  );
};
