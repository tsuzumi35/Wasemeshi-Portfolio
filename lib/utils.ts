import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const formatPriceRange = (
  minPrice?: number | null,
  maxPrice?: number | null
) => {
  if ((!minPrice || minPrice === 0) && (!maxPrice || maxPrice === 0)) {
    return "-";
  }
  if (!minPrice || minPrice === 0) {
    return `〜${maxPrice?.toLocaleString()}円`;
  }
  if (!maxPrice) {
    return `${minPrice?.toLocaleString()}円〜`;
  }
  return `${minPrice?.toLocaleString()}〜${maxPrice?.toLocaleString()}円`;
};
