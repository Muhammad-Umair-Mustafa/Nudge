import React from 'react';
import { X } from '@phosphor-icons/react';

interface LabelPillProps {
  name: string;
  color: string;
  size?: 'xs' | 'sm';
  onRemove?: () => void;
}

// Helper to determine text color based on background luminance
function getContrastColor(hexcolor: string) {
  const r = parseInt(hexcolor.slice(1, 3), 16);
  const g = parseInt(hexcolor.slice(3, 5), 16);
  const b = parseInt(hexcolor.slice(5, 7), 16);
  const yiq = (r * 299 + g * 587 + b * 114) / 1000;
  return yiq >= 128 ? '#1E293B' : '#FFFFFF'; // slate-800 or white
}

export function LabelPill({ name, color, size = 'sm', onRemove }: LabelPillProps) {
  const textColor = getContrastColor(color);

  return (
    <span
      className={`
        inline-flex items-center gap-1 font-medium rounded-full
        ${size === 'xs' ? 'px-1.5 py-0.5 text-[9px] leading-tight tracking-wide' : 'px-2 py-0.5 text-[10px] uppercase tracking-widest'}
      `}
      style={{
        backgroundColor: color,
        color: textColor,
      }}
    >
      {name}
      {onRemove && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onRemove();
          }}
          className="hover:bg-black/20 rounded-full p-0.5 transition-colors -mr-1"
          aria-label={`Remove label ${name}`}
        >
          <X size={10} weight="bold" />
        </button>
      )}
    </span>
  );
}
