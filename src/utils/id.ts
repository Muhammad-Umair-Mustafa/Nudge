import { nanoid } from 'nanoid';

/** Generate a compact unique ID */
export function generateId(): string {
  return nanoid(12);
}
