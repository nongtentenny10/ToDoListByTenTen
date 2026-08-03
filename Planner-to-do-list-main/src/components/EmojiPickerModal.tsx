import React, { useState } from 'react';
import { X, Plus, Smile } from 'lucide-react';
import { usePlanner } from '../context/PlannerContext';

interface EmojiPickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectEmoji: (emoji: string) => void;
}

export const EmojiPickerModal: React.FC<EmojiPickerModalProps> = ({ isOpen, onClose, onSelectEmoji }) => {
  const { settings, addCustomEmoji } = usePlanner();
  const [customInput, setCustomInput] = useState('');

  if (!isOpen) return null;

  const handleAddCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (customInput.trim()) {
      addCustomEmoji(customInput.trim());
      onSelectEmoji(customInput.trim());
      setCustomInput('');
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-5 border border-slate-100 flex flex-col max-h-[85vh]">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <Smile className="w-5 h-5 text-indigo-600" />
            <h3 className="text-lg font-bold text-slate-800">เลือกอิโมจิ (Emoji Selector)</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Emoji Grid */}
        <div className="py-4 overflow-y-auto flex-1 grid grid-cols-6 gap-2 sm:grid-cols-8">
          {settings.emojis.map((emoji, index) => (
            <button
              key={`${emoji}-${index}`}
              type="button"
              onClick={() => {
                onSelectEmoji(emoji);
                onClose();
              }}
              className="text-2xl p-2.5 rounded-xl hover:bg-indigo-50 hover:scale-110 active:scale-95 transition-all text-center flex items-center justify-center border border-transparent hover:border-indigo-100"
            >
              {emoji}
            </button>
          ))}
        </div>

        {/* Add Custom Emoji Input */}
        <form onSubmit={handleAddCustom} className="pt-3 border-t border-slate-100 flex items-center gap-2">
          <input
            type="text"
            placeholder="ใส่อิโมจิใหม่ เช่น ✨, 🍉"
            value={customInput}
            onChange={(e) => setCustomInput(e.target.value)}
            className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
          />
          <button
            type="submit"
            disabled={!customInput.trim()}
            className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-sm font-medium rounded-xl flex items-center gap-1.5 transition-colors shadow-sm"
          >
            <Plus className="w-4 h-4" />
            เพิ่ม
          </button>
        </form>
      </div>
    </div>
  );
};
