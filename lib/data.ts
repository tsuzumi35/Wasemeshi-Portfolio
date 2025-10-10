export type Restaurant = {
  id: number
  name: string
  address: string
  genre: string
  distance: number
  walkTime: number
  rating: number
  bookmarks: number
  lunch: { min: number; max: number }
  dinner: { min: number; max: number }
  closedDay: string
  images: string[]
  subGenres?: string[]
  conditions?: string[]
}

export const sampleRestaurants: Restaurant[] = [
  {
    id: 1,
    name: "らーめん太郎",
    address: "東京都新宿区西早稲田１丁目",
    genre: "麺類",
    distance: 150,
    walkTime: 2,
    rating: 4.2,
    bookmarks: 128,
    lunch: { min: 800, max: 1200 },
    dinner: { min: 1000, max: 1500 },
    closedDay: "月曜日",
    images: ["/ramen-shop-exterior.jpg", "/ramen-tonkotsu-bowl.jpg", "/ramen-shop-exterior.jpg"],
    subGenres: ["ラーメン"],
    conditions: ["takeout"],
  },
  {
    id: 2,
    name: "カフェ・ド・早稲田",
    address: "東京都新宿区西早稲田２丁目",
    genre: "カフェ",
    distance: 220,
    walkTime: 3,
    rating: 4.5,
    bookmarks: 95,
    lunch: { min: 1000, max: 1800 },
    dinner: { min: 1200, max: 2500 },
    closedDay: "火曜日",
    images: ["/cozy-cafe-interior.png", "/cozy-cafe-interior.png", "/cozy-cafe-interior.png"],
    subGenres: ["カフェ", "コーヒーショップ"],
    conditions: ["charging", "wifi"],
  },
  {
    id: 3,
    name: "定食屋まる",
    address: "東京都新宿区戸塚町１丁目",
    genre: "日本食",
    distance: 380,
    walkTime: 5,
    rating: 4.0,
    bookmarks: 67,
    lunch: { min: 700, max: 1200 },
    dinner: { min: 900, max: 1800 },
    closedDay: "日曜日",
    images: [
      "/japanese-teishoku-restaurant.jpg",
      "/japanese-teishoku-restaurant.jpg",
      "/japanese-teishoku-restaurant.jpg",
    ],
    subGenres: ["定食"],
    conditions: ["takeout"],
  },
  {
    id: 4,
    name: "イタリアン・ベラ",
    address: "東京都新宿区高田馬場１丁目",
    genre: "フレンチ・イタリアン",
    distance: 300,
    walkTime: 4,
    rating: 4.3,
    bookmarks: 156,
    lunch: { min: 1500, max: 2500 },
    dinner: { min: 2500, max: 4000 },
    closedDay: "水曜日",
    images: ["/italian-restaurant-pasta.png", "/italian-restaurant-pasta.png", "/italian-restaurant-pasta.png"],
    subGenres: ["イタリアン"],
    conditions: ["wifi"],
  },
]
