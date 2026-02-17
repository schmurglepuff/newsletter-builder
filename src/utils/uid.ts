import { nanoid } from 'nanoid';

export function uid(): string {
  return nanoid(10);
}
