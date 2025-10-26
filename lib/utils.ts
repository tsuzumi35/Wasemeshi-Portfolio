import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPriceRange(min: number | null, max: number | null): string {
  if (min === null && max === null) return "価格情報なし"
  if (min === 0 && max === null) return "価格情報なし"
  const minPrice = min !== null && min > 0 ? `${min.toLocaleString()}円` : ""
  const maxPrice = max !== null ? `${max.toLocaleString()}円` : ""

  if (minPrice && maxPrice) {
    if (minPrice === maxPrice) return minPrice
    return `${minPrice}〜${maxPrice}`
  }
  if (minPrice) return `${minPrice}〜`
  if (maxPrice) return `〜${maxPrice}`
  return "価格情報なし"
}

export function formatYen(value: number): string {
  return `${value.toLocaleString()}円`
}

