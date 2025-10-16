import { db } from './firebase';
import { collection, getDocs, QueryDocumentSnapshot, DocumentData } from 'firebase/firestore';
import { Restaurant } from './types';

export async function getRestaurants(): Promise<Restaurant[]> {
  const querySnapshot = await getDocs(collection(db, "restaurants"));
  const restaurants = querySnapshot.docs.map((doc: QueryDocumentSnapshot<DocumentData>) => {
    const data = doc.data();
    return {
      id: doc.id,
      name: data.name || '',
      mainGenre: data.mainGenre || '',
      subGenre: data.subGenre || '',
      area: data.area || '',
      lunchMinPrice: data.lunchMinPrice,
      lunchMaxPrice: data.lunchMaxPrice,
      dinnerMinPrice: data.dinnerMinPrice,
      dinnerMaxPrice: data.dinnerMaxPrice,
      businessHours: data.businessHours || '',
      regularHoliday: data.regularHoliday || '',
      paymentMethods: data.paymentMethods || [],
      powerOutlet: data.powerOutlet || false,
      takeout: data.takeout || false,
      freeWifi: data.freeWifi || false,
      slug: data.slug || '',
      imageUrl: data.imageUrl || '/placeholder.jpg', // プレースホルダー画像
    } as Restaurant;
  });
  return restaurants;
}

