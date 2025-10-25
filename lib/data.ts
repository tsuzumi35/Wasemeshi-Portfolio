import { db } from './firebase';
import { collection, getDocs, QueryDocumentSnapshot, DocumentData } from 'firebase/firestore';
import { Restaurant } from './types';

export async function getRestaurants(query?: string): Promise<Restaurant[]> {
  const querySnapshot = await getDocs(collection(db, "restaurants"));
  let restaurants = querySnapshot.docs.map((doc: QueryDocumentSnapshot<DocumentData>) => {
    const data = doc.data();
    return {
      id: doc.id,
      name: data.name || '',
      genreMain: data.genre_main || '',
      genreSub: data.genre_sub || '',
      area: data.area || '',
      lunchMinPrice: data.price_min_lunch,
      lunchMaxPrice: data.price_max_lunch,
      dinnerMinPrice: data.price_min_night,
      dinnerMaxPrice: data.price_max_night,
      businessHours: data.businessHours || '',
      holiday: data.holiday || '',
      paymentMethods: data.payment_methods || [],
      hasOutlet: data.has_outlet || false,
      hasTakeout: data.has_takeout || false,
      hasWifi: data.has_wifi || false,
      slug: data.slug || '',
      imageUrl: data.imageUrl || '/placeholder.jpg', // プレースホルダー画像
      priceRangeLunchStr: data.price_range_lunch_str || '',
      priceRangeNightStr: data.price_range_night_str || '',
      featuredMenus: data.featured_menus || [],
      keywords: data.keywords || [],
      rating: data.rating,
    } as Restaurant;
  });

  if (query) {
    const lowercasedQuery = query.toLowerCase();
    restaurants = restaurants.filter(restaurant => {
      return (
        restaurant.name.toLowerCase().includes(lowercasedQuery) ||
        restaurant.genreMain.toLowerCase().includes(lowercasedQuery) ||
        restaurant.genreSub.toLowerCase().includes(lowercasedQuery) ||
        (restaurant.keywords && restaurant.keywords.some(keyword => keyword.toLowerCase().includes(lowercasedQuery)))
      );
    });
  }

  return restaurants;
}

