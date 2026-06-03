import type { Label } from '../types';
import { generateId } from './id';

export const DEFAULT_LABELS: Label[] = [
  { id: generateId(), name: 'Urgent',       color: '#EF4444', isDefault: true },
  { id: generateId(), name: 'Today',        color: '#22C55E', isDefault: true },
  { id: generateId(), name: 'Tomorrow',     color: '#3B82F6', isDefault: true },
  { id: generateId(), name: 'Nice to Have', color: '#F59E0B', isDefault: true },
  { id: generateId(), name: 'Blocked',      color: '#991B1B', isDefault: true },
  { id: generateId(), name: 'Review',       color: '#7C5CFC', isDefault: true },
  { id: generateId(), name: 'Legal',        color: '#0D9488', isDefault: true },
  { id: generateId(), name: 'Done',         color: '#6B7280', isDefault: true },
];

/** 12 preset colors for custom label creation */
export const LABEL_COLOR_PRESETS = [
  '#EF4444', '#F97316', '#F59E0B', '#EAB308',
  '#22C55E', '#14B8A6', '#3B82F6', '#6366F1',
  '#7C5CFC', '#EC4899', '#8B5CF6', '#6B7280',
];
