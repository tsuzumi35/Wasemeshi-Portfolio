export interface Restaurant {
  id: string;
  name: string;
  area?: string;
  businessHours?: string;
  genreMain?: string;
  genreSub?: string;
  hasOutlet?: boolean;
  hasTakeout?: boolean;
  hasWifi?: boolean;
  holiday?: string;
  paymentMethods?: string[];
  lunchMaxPrice?: number;
  dinnerMaxPrice?: number;
  lunchMinPrice?: number;
  dinnerMinPrice?: number;
  priceRangeLunchStr?: string;
  priceRangeNightStr?: string;
  slug?: string;
  featuredMenus?: { name: string; price: number; description: string }[];
  imageUrl?: string;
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
