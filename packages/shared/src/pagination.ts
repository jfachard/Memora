export const PAGINATION = {
  dueDefaultLimit: 100,
  dueMaxLimit: 500,
  cardsDefaultLimit: 200,
  cardsMaxLimit: 500,
} as const;

export function clampLimit(
  value: number | undefined,
  fallback: number,
  max: number,
): number {
  if (value === undefined || Number.isNaN(value)) return fallback;
  return Math.min(Math.max(1, Math.floor(value)), max);
}

export function clampOffset(value: number | undefined): number {
  if (value === undefined || Number.isNaN(value)) return 0;
  return Math.max(0, Math.floor(value));
}

export function paginate<T>(
  items: T[],
  limit: number,
  offset: number,
): {
  items: T[];
  total: number;
  limit: number;
  offset: number;
  has_more: boolean;
} {
  const total = items.length;
  const sliced = items.slice(offset, offset + limit);
  return {
    items: sliced,
    total,
    limit,
    offset,
    has_more: offset + sliced.length < total,
  };
}
