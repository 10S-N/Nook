export type RentRange = { label: string; max: number };

/** Rent budget choices shown as ranges. `max` is the ceiling stored on the profile. */
export const RENT_RANGES: RentRange[] = [
  { label: 'Under $800 / mo', max: 800 },
  { label: '$800 – $1,000 / mo', max: 1000 },
  { label: '$1,000 – $1,200 / mo', max: 1200 },
  { label: '$1,200 – $1,400 / mo', max: 1400 },
  { label: 'Over $1,400 / mo', max: 2000 },
];

const lastRange = RENT_RANGES[RENT_RANGES.length - 1];

export function rentRangeForBudget(budget: number): RentRange {
  return RENT_RANGES.find((range) => budget <= range.max) ?? lastRange;
}

export function rentRangeMaxForBudget(budget: number): number {
  return rentRangeForBudget(budget).max;
}

export function rentRangeLabel(budget: number): string {
  return rentRangeForBudget(budget).label;
}
