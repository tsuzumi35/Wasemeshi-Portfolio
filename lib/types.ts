export interface Restaurant {
  id: string;
  name: string;
  mainGenre: string;
  subGenre: string;
  area: string;
  lunchMinPrice?: number;
  lunchMaxPrice?: number;
  dinnerMinPrice?: number;
  dinnerMaxPrice?: number;
  businessHours: string;
  regularHoliday: string;
  paymentMethods: string[];
  powerOutlet: boolean;
  takeout: boolean;
  freeWifi: boolean;
  slug: string;
  imageUrl?: string; // 画像URL用のフィールドを追加
}
