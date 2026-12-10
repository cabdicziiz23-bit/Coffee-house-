import { ProductCategory } from '../types';

export const ID_PATTERN = /^[a-zA-Z0-9_-]+$/;

export const PRODUCT_CATEGORIES: ProductCategory[] = [
  'espresso',
  'cappuccino',
  'latte',
  'mocha',
  'iced-coffee',
  'tea',
  'snacks-desserts',
];

export function sanitizeId(input: string): string {
  const cleaned = input.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 128);
  return cleaned || `item_${Date.now()}`;
}

export function clampString(value: string, maxLength: number, fallback = ''): string {
  const trimmed = (value ?? '').trim();
  if (!trimmed) return fallback;
  return trimmed.slice(0, maxLength);
}

export function clampNumber(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, Number(value.toFixed(2))));
}

export function formatCurrency(amount: number): string {
  return `$${amount.toFixed(2)}`;
}

export function formatTimestamp(ts: unknown, lang: 'en' | 'so'): string {
  if (!ts) return lang === 'so' ? 'Hadda' : 'Just now';
  let date: Date | null = null;
  if (typeof ts === 'object' && ts !== null && 'toDate' in ts && typeof (ts as { toDate: () => Date }).toDate === 'function') {
    date = (ts as { toDate: () => Date }).toDate();
  } else if (ts instanceof Date) {
    date = ts;
  } else if (typeof ts === 'number' || typeof ts === 'string') {
    date = new Date(ts);
  }
  if (!date || Number.isNaN(date.getTime())) {
    return lang === 'so' ? 'Hadda' : 'Just now';
  }
  return date.toLocaleString(lang === 'so' ? 'so-SO' : 'en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}
