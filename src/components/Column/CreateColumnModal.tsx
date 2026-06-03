import React, { useState } from 'react';
import { Button } from '../shared/Button';
import { Modal } from '../shared/Modal';
import { LABEL_COLOR_PRESETS } from '../../utils/labels';

interface CreateColumnModalProps {
  open: boolean;
  onClose: () => void;
  onCreate: (name: string, color: string) => void;
}

export function CreateColumnModal({ open, onClose, onCreate }: CreateColumnModalProps) {
  const [name, setName] = useState('');
  const [color, setColor] = useState(LABEL_COLOR_PRESETS[0]);

  const handleCreate = () => {
    if (!name.trim()) return;
    onCreate(name.trim(), color);
    setName('');
    setColor(LABEL_COLOR_PRESETS[0]);
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title="New Column" size="sm">
      <div className="px-5 py-4 space-y-5">
        <div>
          <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1.5 block">
            Column Name
          </label>
          <input
            autoFocus
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Needs Review"
            maxLength={30}
            className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 outline-none focus:border-violet-500 focus:bg-white dark:focus:bg-slate-900 transition-colors shadow-sm"
            onKeyDown={(e) => { if (e.key === 'Enter') handleCreate(); }}
          />
        </div>
        <div>
          <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-2 block">
            Color
          </label>
          <div className="flex gap-2 flex-wrap bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-2.5 rounded-xl shadow-sm">
            {LABEL_COLOR_PRESETS.map((c) => (
              <button
                key={c}
                onClick={() => setColor(c)}
                className={`w-6 h-6 rounded-full transition-transform ${
                  color === c ? 'scale-125 ring-2 ring-white dark:ring-slate-900 shadow-md' : 'hover:scale-110'
                }`}
                style={{ backgroundColor: c }}
                aria-label={`Select color ${c}`}
              />
            ))}
          </div>
        </div>
      </div>
      <div className="px-5 py-4 border-t border-slate-100 dark:border-slate-800 flex gap-3 justify-end bg-slate-50 dark:bg-slate-900/50 rounded-b-2xl">
        <Button variant="ghost" onClick={onClose}>Cancel</Button>
        <Button variant="primary" onClick={handleCreate} disabled={!name.trim()}>Create Column</Button>
      </div>
    </Modal>
  );
}
