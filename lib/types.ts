export interface Restaurant {
  id: string;
  name: string;
  genreMain: string;
  genreSub: string;
  area: string;
  lunchMinPrice?: number;
  lunchMaxPrice?: number;
  dinnerMinPrice?: number;
  dinnerMaxPrice?: number;
  businessHours: string;
  holiday: string;
  paymentMethods: string[];
  hasOutlet: boolean;
  hasTakeout: boolean;
  hasWifi: boolean;
  slug: string;
  imageUrl: string;
  priceRangeLunchStr: string;
  priceRangeNightStr: string;
  featuredMenus: { name: string; price: number }[];
  keywords?: string[];
  rating?: number;
  lat?: number;
  lng?: number;
}

export interface Comment {
  id: string;
  restaurantId: string;
  userId: string;
  content: string;
  createdAt: Date;
  userName: string;
  seatStatus?: 'available' | 'few' | 'full';
  queueStatus?: 'none' | 'short' | 'medium' | 'long';
}
