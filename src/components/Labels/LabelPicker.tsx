import React, { useState } from 'react';
import { useSettingsStore } from '../../store/settingsStore';
import { LabelPill } from './LabelPill';
import { LABEL_COLOR_PRESETS } from '../../utils/labels';
import { Check, Plus, X } from '@phosphor-icons/react';

interface LabelPickerProps {
  selectedIds: string[];
  onChange: (ids: string[]) => void;
}

export function LabelPicker({ selectedIds, onChange }: LabelPickerProps) {
  const { labels, createLabel, deleteLabel } = useSettingsStore();
  const [isCreating, setIsCreating] = useState(false);
  const [newName, setNewName] = useState('');
  const [newColor, setNewColor] = useState(LABEL_COLOR_PRESETS[0]);

  const toggle = (id: string) => {
    if (selectedIds.includes(id)) {
      onChange(selectedIds.filter((x) => x !== id));
    } else {
      onChange([...selectedIds, id]);
    }
  };

  const handleCreate = async () => {
    if (!newName.trim()) return;
    const newLabel = await createLabel(newName.trim(), newColor);
    onChange([...selectedIds, newLabel.id]);
    setNewName('');
    setIsCreating(false);
  };

  return (
    <div className="space-y-3">
      {/* List */}
      <div className="flex flex-wrap gap-2">
        {labels.map((label) => {
          const selected = selectedIds.includes(label.id);
          return (
            <button
              key={label.id}
              onClick={() => toggle(label.id)}
              className={`
                group flex items-center gap-2 px-2.5 py-1.5 rounded-lg border transition-all text-xs font-medium
                ${selected
                  ? 'border-violet-500 bg-violet-50 dark:bg-violet-900/20 text-violet-700 dark:text-violet-300'
                  : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600'
                }
              `}
            >
              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: label.color }} />
              {label.name}
              {selected && <Check size={12} className="text-violet-500" weight="bold" />}
              
              {!label.isDefault && (
                <span
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteLabel(label.id);
                    onChange(selectedIds.filter((id) => id !== label.id));
                  }}
                  className="hidden group-hover:flex ml-1 p-0.5 rounded text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20"
                >
                  <X size={12} weight="bold" />
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Create New */}
      {isCreating ? (
        <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700 space-y-3">
          <div className="flex items-center gap-2">
            <input
              autoFocus
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Label name..."
              className="flex-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-600 rounded-lg px-2.5 py-1.5 text-xs text-slate-800 dark:text-slate-200 outline-none focus:border-violet-400"
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleCreate();
                if (e.key === 'Escape') setIsCreating(false);
              }}
            />
          </div>
          <div className="flex gap-1.5 flex-wrap">
            {LABEL_COLOR_PRESETS.map((c) => (
              <button
                key={c}
                onClick={() => setNewColor(c)}
                className={`w-5 h-5 rounded-full transition-transform ${newColor === c ? 'scale-125 ring-2 ring-white dark:ring-slate-900 shadow-md' : 'hover:scale-110'}`}
                style={{ backgroundColor: c }}
              />
            ))}
          </div>
          <div className="flex justify-end gap-2 pt-1 border-t border-slate-200 dark:border-slate-700">
            <button onClick={() => setIsCreating(false)} className="px-2 py-1 text-[10px] font-semibold text-slate-500 hover:text-slate-700 dark:hover:text-slate-300">
              CANCEL
            </button>
            <button onClick={handleCreate} disabled={!newName.trim()} className="px-2 py-1 text-[10px] font-semibold text-violet-600 disabled:opacity-50">
              CREATE
            </button>
          </div>
        </div>
      ) : (
        <button
          onClick={() => setIsCreating(true)}
          className="flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-violet-600 transition-colors"
        >
          <Plus size={12} weight="bold" /> Create new label
        </button>
      )}
    </div>
  );
}
